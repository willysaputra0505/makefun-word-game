// Forge state: one game is 8 rounds. Each round the player forges one word
// from its syllable tiles, in order, on the anvil. A wrong tile costs a spark
// and melts that tile away, then the rack shatters and re-deals, so the player
// cannot brute-force by elimination. Three sparks per round; lose them all and
// the word is lost. A streak of clean forges multiplies the score.

import { WORDS, DECOYS } from './words.js';

export const ROUNDS_PER_GAME = 8;
export const SPARKS_PER_ROUND = 3;
export const DECOYS_PER_ROUND = 2;

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickDecoys(answer, count) {
  const pool = shuffle(DECOYS.filter((d) => !answer.includes(d)));
  return pool.slice(0, count);
}

export function newGame() {
  const picked = shuffle(WORDS).slice(0, ROUNDS_PER_GAME);
  return {
    phase: 'title', // title | playing | roundClear | gameOver
    round: 0,
    rounds: picked,
    score: 0,
    streak: 0,
    bestStreak: 0,
    forged: 0,
    lost: 0,
    roundState: null,
    message: '',
    messageKind: '',
  };
}

export function startRound(game) {
  const entry = game.rounds[game.round];
  const answer = entry.syllables;
  const tiles = shuffle([...answer, ...pickDecoys(answer, DECOYS_PER_ROUND)]).map(
    (text, i) => ({ id: i, text, used: false, melted: false }),
  );
  game.roundState = {
    entry,
    tiles,
    placed: [], // tile ids, in forge order
    sparks: SPARKS_PER_ROUND,
    hintUsed: false,
    wrongPicks: 0,
  };
  game.phase = 'playing';
  game.message = 'Forge the word the clue describes.';
  game.messageKind = 'info';
}

export function placedWord(game) {
  if (!game.roundState) return '';
  return game.roundState.placed
    .map((id) => game.roundState.tiles.find((t) => t.id === id).text)
    .join('');
}

export function nextSyllable(game) {
  if (!game.roundState) return '';
  return game.roundState.entry.syllables[game.roundState.placed.length] ?? '';
}

// The heart of the forge: tap a tile to lay it on the anvil.
export function tapTile(game, tileId) {
  const rs = game.roundState;
  if (!rs || game.phase !== 'playing') return;
  const tile = rs.tiles.find((t) => t.id === tileId);
  if (!tile || tile.used || tile.melted) return;

  const expected = nextSyllable(game);
  if (tile.text === expected) {
    tile.used = true;
    rs.placed.push(tile.id);
    if (rs.placed.length === rs.entry.syllables.length) {
      clearRound(game);
    } else {
      game.message = `"${tile.text}" fits! ${rs.entry.syllables.length - rs.placed.length} syllable${rs.entry.syllables.length - rs.placed.length === 1 ? '' : 's'} to go.`;
      game.messageKind = 'good';
    }
  } else if (rs.entry.syllables.includes(tile.text)) {
    // Right syllable, wrong place: it bounces back to the rack and is never
    // melted, so the word always stays finishable. It still costs a spark,
    // and the rack shatters and re-deals.
    rs.sparks -= 1;
    rs.wrongPicks += 1;
    rs.tiles = shuffle(rs.tiles);
    if (rs.sparks <= 0) {
      loseRound(game);
    } else {
      game.message = `"${tile.text}" belongs in this word — but not yet. The next syllable is "${expected}". ${rs.sparks} spark${rs.sparks === 1 ? '' : 's'} left.`;
      game.messageKind = 'bad';
    }
  } else {
    // Wrong tile: it melts off the rack, a spark is lost, and the rack
    // shatters and re-deals so the player must remember, not guess.
    tile.melted = true;
    rs.sparks -= 1;
    rs.wrongPicks += 1;
    rs.tiles = shuffle(rs.tiles);
    if (rs.sparks <= 0) {
      loseRound(game);
    } else {
      game.message = `"${tile.text}" does not belong here — it melts away! The rack shatters and re-deals. ${rs.sparks} spark${rs.sparks === 1 ? '' : 's'} left.`;
      game.messageKind = 'bad';
    }
  }
}

export function unplaceLast(game) {
  const rs = game.roundState;
  if (!rs || game.phase !== 'playing' || rs.placed.length === 0) return;
  const lastId = rs.placed.pop();
  rs.tiles.find((t) => t.id === lastId).used = false;
  game.message = 'Tile lifted back to the rack.';
  game.messageKind = 'info';
}

// Quench: reveal the next syllable, at a price — the streak resets.
export function useHint(game) {
  const rs = game.roundState;
  if (!rs || game.phase !== 'playing' || rs.hintUsed) return;
  rs.hintUsed = true;
  game.streak = 0;
  game.message = `Quench! The next syllable is "${nextSyllable(game)}" — but your streak cools to zero.`;
  game.messageKind = 'info';
}

function clearRound(game) {
  const rs = game.roundState;
  const clean = rs.wrongPicks === 0;
  const roundScore = 100 + rs.sparks * 25 + (clean ? 50 : 0);
  const multiplier = 1 + Math.min(game.streak, 4) * 0.25;
  const gained = Math.round(roundScore * multiplier);
  game.score += gained;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.forged += 1;
  game.phase = 'roundClear';
  game.message = `Forged! ${rs.entry.word} — +${gained} points${clean ? ' (flawless forge!)' : ''}.`;
  game.messageKind = 'good';
  game.lastGain = gained;
}

function loseRound(game) {
  const rs = game.roundState;
  game.streak = 0;
  game.lost += 1;
  game.phase = 'roundClear';
  game.message = `The anvil cools… the word was ${rs.entry.word}. No points this round.`;
  game.messageKind = 'bad';
  game.lastGain = 0;
}

export function nextRound(game) {
  game.round += 1;
  if (game.round >= ROUNDS_PER_GAME) {
    game.phase = 'gameOver';
    game.message = '';
  } else {
    startRound(game);
  }
}

export function rankTitle(score) {
  if (score >= 1400) return 'Master Smith';
  if (score >= 1100) return 'Journeyman Smith';
  if (score >= 800) return 'Apprentice Smith';
  return 'Spark Tender';
}

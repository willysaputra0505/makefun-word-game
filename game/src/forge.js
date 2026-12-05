// Forge state v2: one game is 8 rounds. Rounds 1, 2, 4, 5, 7, 8 forge a single
// word from its syllable tiles, in order, on the anvil. Rounds 3 and 6 are
// ALLOY rounds: two words that share one syllable — the shared tile is forged
// once and lands on both anvils. A wrong tile costs a spark and melts that
// tile away, then the rack shatters and re-deals, so the player cannot
// brute-force by elimination. Three sparks per round; lose them all and the
// word is lost. A streak of clean forges multiplies the score, and clean
// forges build HEAT: at full heat the anvil goes MOLTEN and the next round
// pays double.

import { WORDS, ALLOYS, DECOYS } from './words.js';

export const ROUNDS_PER_GAME = 8;
export const SPARKS_PER_ROUND = 3;
export const DECOYS_PER_ROUND = 2;
export const MAX_HEAT = 3;
export const ALLOY_ROUNDS = [2, 5]; // 0-based: round 3 and round 6

// Seeded RNG (mulberry32) so a screenshot seed replays the same game: the
// demo shots use it, and a player without a seed gets a fresh random game.
export function makeRng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return function rng() {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  const rand = rng ?? Math.random;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickDecoys(answer, count, rng) {
  const pool = shuffle(DECOYS.filter((d) => !answer.includes(d)), rng);
  return pool.slice(0, count);
}

export function newGame(seed) {
  const rng = seed === undefined ? Math.random : makeRng(seed);
  const picked = shuffle(WORDS, rng).slice(0, ROUNDS_PER_GAME - ALLOY_ROUNDS.length);
  const alloys = shuffle(ALLOYS, rng).slice(0, ALLOY_ROUNDS.length);
  // Keep alloy words out of the single rounds of the same game.
  const alloyWords = new Set();
  for (const p of alloys) { alloyWords.add(p.a.word); alloyWords.add(p.b.word); }
  const singles = picked.filter((w) => !alloyWords.has(w.word));
  // Top up from the words not yet used if an alloy word collided.
  const used = new Set(singles.map((w) => w.word));
  for (const w of shuffle(WORDS, rng)) {
    if (singles.length >= ROUNDS_PER_GAME - ALLOY_ROUNDS.length) break;
    if (!used.has(w.word) && !alloyWords.has(w.word)) { singles.push(w); used.add(w.word); }
  }
  let si = 0;
  let ai = 0;
  const rounds = [];
  for (let i = 0; i < ROUNDS_PER_GAME; i++) {
    if (ALLOY_ROUNDS.includes(i)) rounds.push({ kind: 'alloy', pair: alloys[ai++] });
    else rounds.push({ kind: 'single', entry: singles[si++] });
  }
  return {
    phase: 'title', // title | playing | roundClear | gameOver
    round: 0,
    rounds,
    score: 0,
    streak: 0,
    bestStreak: 0,
    forged: 0,
    lost: 0,
    heat: 0,
    molten: false, // armed: this round pays double
    bestHeat: 0,
    roundState: null,
    message: '',
    messageKind: '',
    lastGain: 0,
    lastBreakdown: '',
    rng,
  };
}

export function roundKind(game) {
  return game.rounds[game.round].kind;
}

export function startRound(game) {
  const plan = game.rounds[game.round];
  const rng = game.rng;
  if (plan.kind === 'alloy') {
    const { a, b, shared } = plan.pair;
    // The shared syllable appears once on the rack and serves both words.
    const answerSyllables = [...a.syllables, ...b.syllables.slice(1)];
    const tiles = shuffle([...answerSyllables, ...pickDecoys(answerSyllables, DECOYS_PER_ROUND, rng)], rng).map(
      (text, i) => ({ id: i, text, used: false, melted: false }),
    );
    game.roundState = {
      kind: 'alloy',
      pair: plan.pair,
      tiles,
      placedA: [], // tile ids, in forge order for word A
      placedB: [], // tile ids, in forge order for word B (shared tile included)
      sparks: SPARKS_PER_ROUND,
      hintUsed: false,
      wrongPicks: 0,
    };
    game.message = `Alloy round! Forge ${a.word.length}-letter ${a.word} and ${b.word.length}-letter ${b.word} — one tile, “${shared}”, links them.`;
  } else {
    const entry = plan.entry;
    const answer = entry.syllables;
    const tiles = shuffle([...answer, ...pickDecoys(answer, DECOYS_PER_ROUND, rng)], rng).map(
      (text, i) => ({ id: i, text, used: false, melted: false }),
    );
    game.roundState = {
      kind: 'single',
      entry,
      tiles,
      placed: [], // tile ids, in forge order
      sparks: SPARKS_PER_ROUND,
      hintUsed: false,
      wrongPicks: 0,
    };
    game.message = 'Forge the word the clue describes.';
  }
  game.phase = 'playing';
  game.messageKind = 'info';
}

// Which word of an alloy round is being forged now: A until A is complete,
// then B. B's first syllable is the shared tile, already placed with A.
export function alloyCurrentWord(game) {
  const rs = game.roundState;
  if (!rs || rs.kind !== 'alloy') return null;
  return rs.placedA.length < rs.pair.a.syllables.length ? 'a' : 'b';
}

export function placedWord(game) {
  const rs = game.roundState;
  if (!rs) return '';
  if (rs.kind === 'alloy') {
    const a = rs.placedA.map((id) => rs.tiles.find((t) => t.id === id).text).join('');
    const b = rs.placedB.map((id) => rs.tiles.find((t) => t.id === id).text).join('');
    return `${a} · ${b}`;
  }
  return rs.placed.map((id) => rs.tiles.find((t) => t.id === id).text).join('');
}

export function nextSyllable(game) {
  const rs = game.roundState;
  if (!rs) return '';
  if (rs.kind === 'alloy') {
    const w = alloyCurrentWord(game);
    if (w === 'a') return rs.pair.a.syllables[rs.placedA.length] ?? '';
    // B's first syllable is the shared tile, placed when A finished.
    const bSyll = rs.pair.b.syllables;
    const idx = rs.placedB.length;
    return bSyll[idx] ?? '';
  }
  return rs.entry.syllables[rs.placed.length] ?? '';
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
    if (rs.kind === 'alloy') {
      const w = alloyCurrentWord(game);
      if (w === 'a') {
        rs.placedA.push(tile.id);
        // The shared tile lands on both anvils at once.
        if (tile.text === rs.pair.shared) rs.placedB.push(tile.id);
      } else {
        rs.placedB.push(tile.id);
      }
      const aDone = rs.placedA.length === rs.pair.a.syllables.length;
      const bDone = rs.placedB.length === rs.pair.b.syllables.length;
      if (aDone && bDone) { clearRound(game); return; }
      const left = (rs.pair.a.syllables.length - rs.placedA.length)
        + (rs.pair.b.syllables.length - rs.placedB.length);
      game.message = `"${tile.text}" fits! ${left} syllable${left === 1 ? '' : 's'} to go on this alloy.`;
      game.messageKind = 'good';
    } else {
      rs.placed.push(tile.id);
      if (rs.placed.length === rs.entry.syllables.length) {
        clearRound(game);
      } else {
        game.message = `"${tile.text}" fits! ${rs.entry.syllables.length - rs.placed.length} syllable${rs.entry.syllables.length - rs.placed.length === 1 ? '' : 's'} to go.`;
        game.messageKind = 'good';
      }
    }
  } else if (allAnswerSyllables(game).includes(tile.text)) {
    // Right syllable, wrong place: it bounces back to the rack and is never
    // melted, so the word always stays finishable. It still costs a spark,
    // cools the heat, and the rack shatters and re-deals.
    coolForge(game);
    rs.sparks -= 1;
    rs.wrongPicks += 1;
    rs.tiles = shuffle(rs.tiles, game.rng);
    if (rs.sparks <= 0) {
      loseRound(game);
    } else {
      game.message = `"${tile.text}" belongs in this word — but not yet. The next syllable is "${expected}". ${rs.sparks} spark${rs.sparks === 1 ? '' : 's'} left.`;
      game.messageKind = 'bad';
    }
  } else {
    // Wrong tile: it melts off the rack, a spark is lost, the heat cools, and
    // the rack shatters and re-deals so the player must remember, not guess.
    tile.melted = true;
    coolForge(game);
    rs.sparks -= 1;
    rs.wrongPicks += 1;
    rs.tiles = shuffle(rs.tiles, game.rng);
    if (rs.sparks <= 0) {
      loseRound(game);
    } else {
      game.message = `"${tile.text}" does not belong here — it melts away! The rack shatters and re-deals. ${rs.sparks} spark${rs.sparks === 1 ? '' : 's'} left.`;
      game.messageKind = 'bad';
    }
  }
}

function allAnswerSyllables(game) {
  const rs = game.roundState;
  if (rs.kind === 'alloy') {
    return [...rs.pair.a.syllables, ...rs.pair.b.syllables.slice(1)];
  }
  return rs.entry.syllables;
}

// Any mistake cools the forge: heat and the molten bonus are lost.
function coolForge(game) {
  game.heat = 0;
  game.molten = false;
}

export function unplaceLast(game) {
  const rs = game.roundState;
  if (!rs || game.phase !== 'playing') return;
  if (rs.kind === 'alloy') {
    const w = alloyCurrentWord(game);
    if (w === 'b' && rs.placedB.length > 1) {
      // B's first slot is the shared tile: never lift it alone.
      const lastId = rs.placedB.pop();
      rs.tiles.find((t) => t.id === lastId).used = false;
    } else if (w === 'a' && rs.placedA.length > 0) {
      const lastId = rs.placedA.pop();
      rs.tiles.find((t) => t.id === lastId).used = false;
    } else {
      return;
    }
  } else if (rs.placed.length > 0) {
    const lastId = rs.placed.pop();
    rs.tiles.find((t) => t.id === lastId).used = false;
  } else {
    return;
  }
  game.message = 'Tile lifted back to the rack.';
  game.messageKind = 'info';
}

// Quench: reveal the next syllable, at a price — the streak and the heat cool.
export function useHint(game) {
  const rs = game.roundState;
  if (!rs || game.phase !== 'playing' || rs.hintUsed) return;
  rs.hintUsed = true;
  game.streak = 0;
  game.heat = 0;
  game.molten = false;
  game.message = `Quench! The next syllable is "${nextSyllable(game)}" — but your streak and heat cool to zero.`;
  game.messageKind = 'info';
}

function clearRound(game) {
  const rs = game.roundState;
  const clean = rs.wrongPicks === 0;
  const isAlloy = rs.kind === 'alloy';
  const base = isAlloy ? 200 : 100;
  const sparkBonus = rs.sparks * 25;
  const cleanBonus = clean ? (isAlloy ? 100 : 50) : 0;
  const streakMult = 1 + Math.min(game.streak, 4) * 0.25;
  const moltenMult = game.molten ? 2 : 1;
  const gained = Math.round((base + sparkBonus + cleanBonus) * streakMult * moltenMult);
  game.score += gained;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.forged += 1;
  game.rounds[game.round].outcome = 'forged';
  if (clean) {
    game.heat = Math.min(game.heat + 1, MAX_HEAT);
    game.bestHeat = Math.max(game.bestHeat, game.heat);
    if (game.heat >= MAX_HEAT) game.molten = true;
  }
  const wasMolten = moltenMult === 2;
  if (wasMolten) { game.molten = false; game.heat = 0; }
  game.phase = 'roundClear';
  const names = isAlloy ? `${rs.pair.a.word} + ${rs.pair.b.word}` : rs.entry.word;
  game.message = `${isAlloy ? 'Alloy forged!' : 'Forged!'} ${names} — +${gained} points${clean ? ' (flawless forge!)' : ''}${wasMolten ? ' — MOLTEN ×2!' : ''}.`;
  game.messageKind = 'good';
  game.lastGain = gained;
  game.lastBreakdown = `${base} base + ${sparkBonus} sparks${cleanBonus ? ` + ${cleanBonus} flawless` : ''}${streakMult > 1 ? ` ×${streakMult.toFixed(2).replace(/\.?0+$/, '')} streak` : ''}${wasMolten ? ' ×2 MOLTEN' : ''}`;
}

function loseRound(game) {
  const rs = game.roundState;
  game.streak = 0;
  game.heat = 0;
  game.molten = false;
  game.lost += 1;
  game.rounds[game.round].outcome = 'lost';
  game.phase = 'roundClear';
  const names = rs.kind === 'alloy' ? `${rs.pair.a.word} + ${rs.pair.b.word}` : rs.entry.word;
  game.message = `The anvil cools… the word was ${names}. No points this round.`;
  game.messageKind = 'bad';
  game.lastGain = 0;
  game.lastBreakdown = '';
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
  if (score >= 3000) return 'Master Smith';
  if (score >= 2200) return 'Journeyman Smith';
  if (score >= 1500) return 'Apprentice Smith';
  return 'Spark Tender';
}

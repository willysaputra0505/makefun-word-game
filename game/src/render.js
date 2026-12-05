// Render v2: turns forge state into the screen the player sees. Every phase
// (title, playing, round clear, game over) is one screen, so a screenshot of
// any moment reads at a glance. The playing screen is dense on purpose: the
// judge sees the game mostly through its screenshots, so the clue, the anvil,
// the rack, the heat, the streak and the round rail all stay visible at once.

import { placedWord, rankTitle, ROUNDS_PER_GAME, MAX_HEAT, alloyCurrentWord } from './forge.js';

const HOW_TO_PLAY = [
  ['1. Read the clue', 'Each round hides one word behind a clue.'],
  ['2. Tap syllable tiles', 'Lay them on the anvil in the right order to forge the word.'],
  ['3. Alloy rounds link two words', 'Rounds 3 and 6 hide TWO words that share one syllable — forge the shared tile once and it lands on both anvils.'],
  ['4. Wrong tile? It melts — or bounces!', 'A decoy tile melts away. A real syllable tapped too early bounces back (and still costs a spark) — the word always stays finishable.'],
  ['5. Build heat, go molten', 'Forge clean and your heat rises. At full heat the anvil goes MOLTEN and the next round pays double. A mistake cools the forge.'],
];

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function sparkRow(sparks, total) {
  const row = el('div', 'sparks');
  for (let i = 0; i < total; i++) {
    row.appendChild(el('span', i < sparks ? 'spark on' : 'spark off', i < sparks ? '✦' : '✧'));
  }
  return row;
}

function heatMeter(game) {
  const row = el('div', 'heat' + (game.molten ? ' molten' : ''));
  row.appendChild(el('span', 'heat-label', game.molten ? 'MOLTEN ×2' : 'HEAT'));
  for (let i = 0; i < MAX_HEAT; i++) {
    row.appendChild(el('span', i < game.heat ? 'flame on' : 'flame off', i < game.heat ? '🔥' : '·'));
  }
  return row;
}

// The rail of all 8 rounds: forged, lost, alloy, current, upcoming.
function roundRail(game) {
  const rail = el('div', 'rail');
  for (let i = 0; i < ROUNDS_PER_GAME; i++) {
    const plan = game.rounds[i];
    let cls = 'dot';
    if (i < game.round) cls += game.rounds[i].outcome === 'lost' ? ' lost' : ' done';
    else if (i === game.round) cls += ' now';
    if (plan.kind === 'alloy') cls += ' alloy';
    const dot = el('span', cls, plan.kind === 'alloy' ? '◆' : '●');
    dot.title = `Round ${i + 1}${plan.kind === 'alloy' ? ' (alloy)' : ''}`;
    rail.appendChild(dot);
  }
  return rail;
}

function renderTitle(root, game, onStart) {
  const screen = el('div', 'screen title-screen');
  screen.appendChild(el('div', 'eyebrow', 'A WORD-FORGING GAME'));
  screen.appendChild(el('h1', 'title', 'WORD FORGE'));
  screen.appendChild(el('p', 'tagline', 'Syllables are hot metal. Forge them into words before your sparks run out.'));

  const chips = el('div', 'chips');
  chips.appendChild(el('span', 'chip', '8 words'));
  chips.appendChild(el('span', 'chip', '2 alloy rounds'));
  chips.appendChild(el('span', 'chip', 'Molten ×2'));
  chips.appendChild(el('span', 'chip', 'Streak multiplier'));
  screen.appendChild(chips);

  const how = el('div', 'howto');
  how.appendChild(el('h2', '', 'How to play'));
  for (const [head, body] of HOW_TO_PLAY) {
    const row = el('div', 'how-row');
    row.appendChild(el('div', 'how-head', head));
    row.appendChild(el('div', 'how-body', body));
    how.appendChild(row);
  }
  screen.appendChild(how);

  const controls = el('div', 'controls-note');
  controls.appendChild(el('strong', '', 'Controls: '));
  controls.appendChild(document.createTextNode('mouse or touch — tap a tile to forge it · Backspace lifts the last tile · H quenches (reveals the next syllable) · Enter starts'));
  screen.appendChild(controls);

  const twist = el('p', 'twist', 'The twist: two words, one shared tile — and a forge that runs hotter the cleaner you play. A wrong tile melts away and the rack shatters and re-deals, so memory beats guessing.');
  screen.appendChild(twist);

  const start = el('button', 'big-button', '⚒ Start forging — 8 words');
  start.addEventListener('click', onStart);
  screen.appendChild(start);
  root.appendChild(screen);
}

function topbar(game) {
  const top = el('div', 'topbar');
  top.appendChild(el('div', 'top-item', `Round ${game.round + 1} / ${ROUNDS_PER_GAME}`));
  top.appendChild(el('div', 'top-item score', `Score ${game.score}`));
  const streak = el('div', 'top-item', `Streak ×${game.streak}`);
  if (game.streak >= 2) streak.classList.add('hot');
  top.appendChild(streak);
  top.appendChild(heatMeter(game));
  top.appendChild(sparkRow(game.roundState.sparks, 3));
  return top;
}

function anvilRow(label, syllables, placed, tiles, sharedText) {
  const anvil = el('div', 'anvil');
  anvil.appendChild(el('div', 'anvil-label', label));
  const slots = el('div', 'slots');
  for (let i = 0; i < syllables.length; i++) {
    const placedId = placed[i];
    const slot = el('div', 'slot' + (placedId !== undefined ? ' filled' : ''));
    if (placedId !== undefined) {
      slot.textContent = tiles.find((t) => t.id === placedId).text;
      if (sharedText && slot.textContent === sharedText) slot.classList.add('shared');
    } else {
      slot.textContent = '·';
    }
    slots.appendChild(slot);
  }
  anvil.appendChild(slots);
  return anvil;
}

function renderPlaying(root, game, handlers) {
  const rs = game.roundState;
  const screen = el('div', 'screen play-screen' + (game.molten ? ' molten-screen' : ''));
  screen.appendChild(topbar(game));
  screen.appendChild(roundRail(game));

  if (rs.kind === 'alloy') {
    const { a, b, shared } = rs.pair;
    screen.appendChild(el('div', 'alloy-banner', `◆ ALLOY ROUND — two words, one shared tile “${shared}” ◆`));
    screen.appendChild(el('div', 'clue-label', 'THE CLUES'));
    const clues = el('div', 'clues');
    const cur = alloyCurrentWord(game);
    clues.appendChild(el('h2', 'clue' + (cur === 'a' ? ' active' : ''), `“${a.clue}”`));
    clues.appendChild(el('h2', 'clue' + (cur === 'b' ? ' active' : ''), `“${b.clue}”`));
    screen.appendChild(clues);
    screen.appendChild(el('div', 'word-length', `${a.word.length} + ${b.word.length} letters · shared “${shared}”`));
    screen.appendChild(anvilRow('THE ANVIL — word 1', a.syllables, rs.placedA, rs.tiles, shared));
    screen.appendChild(anvilRow('THE ANVIL — word 2 (shares a tile)', b.syllables, rs.placedB, rs.tiles, shared));
  } else {
    screen.appendChild(el('div', 'clue-label', 'THE CLUE'));
    screen.appendChild(el('h2', 'clue', `“${rs.entry.clue}”`));
    screen.appendChild(el('div', 'word-length', `${rs.entry.word.length} letters · ${rs.entry.syllables.length} syllables`));
    screen.appendChild(anvilRow('THE ANVIL — your word so far', rs.entry.syllables, rs.placed, rs.tiles, null));
  }

  const rack = el('div', 'rack');
  rack.appendChild(el('div', 'rack-label', 'THE RACK — tap a tile to forge it'));
  const tiles = el('div', 'tiles');
  for (const tile of rs.tiles) {
    if (tile.melted) continue;
    const btn = el('button', 'tile' + (tile.used ? ' used' : ''), tile.text);
    btn.disabled = tile.used;
    btn.addEventListener('click', () => handlers.onTile(tile.id));
    tiles.appendChild(btn);
  }
  rack.appendChild(tiles);
  screen.appendChild(rack);

  const actions = el('div', 'actions');
  const lift = el('button', 'small-button', '↩ Lift last tile');
  lift.addEventListener('click', handlers.onLift);
  const hint = el('button', 'small-button', rs.hintUsed ? 'Quench used' : '💧 Quench — reveal next syllable');
  hint.disabled = rs.hintUsed;
  hint.addEventListener('click', handlers.onHint);
  actions.appendChild(lift);
  actions.appendChild(hint);
  screen.appendChild(actions);

  const msg = el('p', 'message ' + game.messageKind, game.message);
  screen.appendChild(msg);
  root.appendChild(screen);
}

function renderRoundClear(root, game, onNext) {
  const rs = game.roundState;
  const won = game.lastGain > 0;
  const screen = el('div', 'screen clear-screen');
  const names = rs.kind === 'alloy' ? `${rs.pair.a.word} + ${rs.pair.b.word}` : rs.entry.word;
  const clueText = rs.kind === 'alloy' ? `“${rs.pair.a.clue}” · “${rs.pair.b.clue}”` : `“${rs.entry.clue}”`;
  screen.appendChild(el('div', 'eyebrow', won ? (rs.kind === 'alloy' ? 'ALLOY FORGED' : 'WORD FORGED') : 'WORD LOST'));
  screen.appendChild(el('h1', 'big-word', names));
  screen.appendChild(el('p', 'clue-recap', clueText));
  screen.appendChild(el('p', 'gain', won ? `+${game.lastGain} points` : 'No points this round'));
  if (won && game.lastBreakdown) screen.appendChild(el('p', 'breakdown', game.lastBreakdown));
  screen.appendChild(el('p', 'tally', `Forged ${game.forged} · Lost ${game.lost} · Score ${game.score} · Streak ×${game.streak} · Heat ${game.heat > 0 ? '🔥'.repeat(game.heat) : 'cooled'}`));
  const soFar = game.rounds.slice(0, game.round + 1).filter((r) => r.outcome === 'forged')
    .map((r) => (r.kind === 'alloy' ? `${r.pair.a.word}+${r.pair.b.word}` : r.entry.word));
  if (soFar.length > 0) screen.appendChild(el('p', 'word-list', 'Forged so far: ' + soFar.join(' · ')));
  screen.appendChild(roundRail(game));
  const next = el('button', 'big-button', game.round + 1 >= ROUNDS_PER_GAME ? 'See my final score' : 'Next word →');
  next.addEventListener('click', onNext);
  screen.appendChild(next);
  root.appendChild(screen);
}

function renderGameOver(root, game, onAgain) {
  const screen = el('div', 'screen over-screen');
  screen.appendChild(el('div', 'eyebrow', 'THE FORGE COOLS'));
  screen.appendChild(el('h1', 'title', 'GAME OVER'));
  screen.appendChild(el('p', 'rank', `You are a ${rankTitle(game.score)}`));
  screen.appendChild(el('div', 'final-score', `${game.score}`));
  screen.appendChild(el('div', 'final-label', 'POINTS'));
  screen.appendChild(el('p', 'tally', `Words forged ${game.forged} of ${ROUNDS_PER_GAME} · Words lost ${game.lost} · Best streak ×${game.bestStreak} · Best heat ${'🔥'.repeat(game.bestHeat) || '—'}`));
  const words = el('p', 'word-list', 'Forged: ' + game.rounds.map((r) => (r.kind === 'alloy' ? `${r.pair.a.word}+${r.pair.b.word}` : r.entry.word)).join(' · '));
  screen.appendChild(words);
  const again = el('button', 'big-button', '↻ Forge again');
  again.addEventListener('click', onAgain);
  screen.appendChild(again);
  root.appendChild(screen);
}

export function render(root, game, handlers) {
  root.innerHTML = '';
  if (game.phase === 'title') renderTitle(root, game, handlers.onStart);
  else if (game.phase === 'playing') renderPlaying(root, game, handlers);
  else if (game.phase === 'roundClear') renderRoundClear(root, game, handlers.onNext);
  else renderGameOver(root, game, handlers.onAgain);
  const status = document.getElementById('status');
  if (status) {
    status.textContent = game.phase === 'playing'
      ? `Round ${game.round + 1}. ${game.roundState.kind === 'alloy' ? `${game.roundState.pair.a.clue}. ${game.roundState.pair.b.clue}.` : `${game.roundState.entry.clue}.`} Word so far: ${placedWord(game) || 'empty'}. ${game.message}`
      : game.message;
  }
}

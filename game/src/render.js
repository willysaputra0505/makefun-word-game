// Render: turns forge state into the screen the player sees. Every phase
// (title, playing, round clear, game over) is one screen, so a screenshot of
// any moment reads at a glance.

import { placedWord, rankTitle, ROUNDS_PER_GAME } from './forge.js';

const HOW_TO_PLAY = [
  ['1. Read the clue', 'Each round hides one word behind a clue.'],
  ['2. Tap syllable tiles', 'Lay them on the anvil in the right order to forge the word.'],
  ['3. Wrong tile? It melts — or bounces!', 'A decoy tile melts away. A real syllable tapped too early bounces back (and still costs a spark) — the word always stays finishable.'],
  ['4. Keep your streak', 'Forge words without a wrong tile and your points multiply.'],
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

function renderTitle(root, game, onStart) {
  const screen = el('div', 'screen title-screen');
  screen.appendChild(el('div', 'eyebrow', 'A WORD-FORGING GAME'));
  screen.appendChild(el('h1', 'title', 'WORD FORGE'));
  screen.appendChild(el('p', 'tagline', 'Syllables are hot metal. Forge them into words before your sparks run out.'));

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

  const twist = el('p', 'twist', 'The twist: a wrong tile melts away and the rack shatters and re-deals, so memory beats guessing — and a syllable tapped too early bounces back instead of melting.');
  screen.appendChild(twist);

  const start = el('button', 'big-button', '⚒ Start forging — 8 words');
  start.addEventListener('click', onStart);
  screen.appendChild(start);
  root.appendChild(screen);
}

function renderPlaying(root, game, handlers) {
  const rs = game.roundState;
  const screen = el('div', 'screen play-screen');

  const top = el('div', 'topbar');
  top.appendChild(el('div', 'top-item', `Round ${game.round + 1} / ${ROUNDS_PER_GAME}`));
  top.appendChild(el('div', 'top-item score', `Score ${game.score}`));
  const streak = el('div', 'top-item', `Streak ×${game.streak}`);
  if (game.streak >= 2) streak.classList.add('hot');
  top.appendChild(streak);
  top.appendChild(sparkRow(rs.sparks, 3));
  screen.appendChild(top);

  screen.appendChild(el('div', 'clue-label', 'THE CLUE'));
  screen.appendChild(el('h2', 'clue', `“${rs.entry.clue}”`));
  screen.appendChild(el('div', 'word-length', `${rs.entry.word.length} letters · ${rs.entry.syllables.length} syllables`));

  const anvil = el('div', 'anvil');
  anvil.appendChild(el('div', 'anvil-label', 'THE ANVIL — your word so far'));
  const slots = el('div', 'slots');
  for (let i = 0; i < rs.entry.syllables.length; i++) {
    const placed = rs.placed[i];
    const slot = el('div', 'slot' + (placed !== undefined ? ' filled' : ''));
    slot.textContent = placed !== undefined
      ? rs.tiles.find((t) => t.id === placed).text
      : '·';
    slots.appendChild(slot);
  }
  anvil.appendChild(slots);
  screen.appendChild(anvil);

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
  screen.appendChild(el('div', 'eyebrow', won ? 'WORD FORGED' : 'WORD LOST'));
  screen.appendChild(el('h1', 'big-word', rs.entry.word));
  screen.appendChild(el('p', 'clue-recap', `“${rs.entry.clue}”`));
  screen.appendChild(el('p', 'gain', won ? `+${game.lastGain} points` : 'No points this round'));
  screen.appendChild(el('p', 'tally', `Forged ${game.forged} · Lost ${game.lost} · Score ${game.score} · Streak ×${game.streak}`));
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
  screen.appendChild(el('p', 'tally', `Words forged ${game.forged} of ${ROUNDS_PER_GAME} · Words lost ${game.lost} · Best streak ×${game.bestStreak}`));
  const words = el('p', 'word-list', 'Forged: ' + game.rounds.filter((_, i) => i < game.round || game.round >= ROUNDS_PER_GAME).map((r) => r.word).join(' · '));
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
      ? `Round ${game.round + 1}. ${game.roundState.entry.clue}. Word so far: ${placedWord(game) || 'empty'}. ${game.message}`
      : game.message;
  }
}

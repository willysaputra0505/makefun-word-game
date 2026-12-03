// Bootstrap: wires the forge to the page, keyboard included, and the demo
// shots the maker uses for screenshots (?shot=start|play|clear|end renders
// that moment of a real game, using the same code a player runs).

import { newGame, startRound, tapTile, unplaceLast, useHint, nextRound } from './forge.js';
import { render } from './render.js';

const root = document.getElementById('app');
let game = newGame();

function draw() {
  render(root, game, {
    onStart: () => { startRound(game); draw(); },
    onTile: (id) => { tapTile(game, id); draw(); },
    onLift: () => { unplaceLast(game); draw(); },
    onHint: () => { useHint(game); draw(); },
    onNext: () => { nextRound(game); draw(); },
    onAgain: () => { game = newGame(); draw(); },
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && game.phase === 'title') { startRound(game); draw(); }
  else if (event.key === 'Enter' && game.phase === 'roundClear') { nextRound(game); draw(); }
  else if (event.key === 'Enter' && game.phase === 'gameOver') { game = newGame(); draw(); }
  else if (game.phase === 'playing' && event.key === 'Backspace') { unplaceLast(game); draw(); }
  else if (game.phase === 'playing' && (event.key === 'h' || event.key === 'H')) { useHint(game); draw(); }
});

// Demo shots: drive the same state machine to a chosen moment so a
// screenshot shows the real game, not a mock-up.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'play' || shot === 'clear' || shot === 'end') {
  startRound(game);
  // Forge the first syllable correctly, then pick a wrong tile on purpose so
  // the feedback line and the melted-tile rack are visible.
  const rs = game.roundState;
  const first = rs.tiles.find((t) => t.text === rs.entry.syllables[0]);
  tapTile(game, first.id);
  const wrong = rs.tiles.find((t) => !t.used && !t.melted && !rs.entry.syllables.includes(t.text));
  if (wrong) tapTile(game, wrong.id);
  if (shot === 'clear' || shot === 'end') {
    // Finish the word correctly to reach the round-clear screen.
    while (game.phase === 'playing') {
      const next = game.roundState.tiles.find(
        (t) => !t.used && !t.melted && t.text === game.roundState.entry.syllables[game.roundState.placed.length],
      );
      if (!next) break;
      tapTile(game, next.id);
    }
  }
  if (shot === 'end') {
    // Play out the remaining rounds flawlessly for the final screen.
    while (game.phase !== 'gameOver') {
      if (game.phase === 'roundClear') { nextRound(game); continue; }
      const rs2 = game.roundState;
      const next = rs2.tiles.find(
        (t) => !t.used && !t.melted && t.text === rs2.entry.syllables[rs2.placed.length],
      );
      if (!next) break;
      tapTile(game, next.id);
    }
  }
}

draw();

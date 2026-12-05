// Bootstrap v2: wires the forge to the page, keyboard included, and the demo
// shots the maker uses for screenshots (?shot=play|clear|title|end renders
// that moment of a real game, using the same code a player runs). A ?seed=N
// query replays the same game, so a screenshot seed is reproducible.

import { newGame, startRound, tapTile, unplaceLast, useHint, nextRound, nextSyllable } from './forge.js';
import { render } from './render.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const root = document.getElementById('app');
let game = newGame(seedParam === null ? undefined : Number(seedParam));

function draw() {
  render(root, game, {
    onStart: () => { startRound(game); draw(); },
    onTile: (id) => { tapTile(game, id); draw(); },
    onLift: () => { unplaceLast(game); draw(); },
    onHint: () => { useHint(game); draw(); },
    onNext: () => { nextRound(game); draw(); },
    onAgain: () => { game = newGame(seedParam === null ? undefined : Number(seedParam)); draw(); },
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && game.phase === 'title') { startRound(game); draw(); }
  else if (event.key === 'Enter' && game.phase === 'roundClear') { nextRound(game); draw(); }
  else if (event.key === 'Enter' && game.phase === 'gameOver') { game = newGame(seedParam === null ? undefined : Number(seedParam)); draw(); }
  else if (game.phase === 'playing' && event.key === 'Backspace') { unplaceLast(game); draw(); }
  else if (game.phase === 'playing' && (event.key === 'h' || event.key === 'H')) { useHint(game); draw(); }
});

// Forge the current round cleanly, one correct tile at a time. Works for
// single and alloy rounds: the shared tile is already placed when word B
// starts, so nextSyllable skips it on its own.
function forgeRoundCleanly() {
  let guard = 0;
  while (game.phase === 'playing' && guard++ < 20) {
    const want = nextSyllable(game);
    const tile = game.roundState.tiles.find(
      (t) => !t.used && !t.melted && t.text === want,
    );
    if (!tile) break;
    tapTile(game, tile.id);
  }
}

// Demo shots: drive the same state machine to a chosen moment so a
// screenshot shows the real game, not a mock-up.
const shot = params.get('shot');
if (shot === 'play') {
  // Two clean rounds build heat 2 and a streak; round 3 is the alloy round.
  // Forge only the first syllable of its first word, so the cover shows the
  // alloy mid-forge: two clues, two anvils, heat, streak and score all live.
  startRound(game);
  forgeRoundCleanly();
  nextRound(game);
  forgeRoundCleanly();
  nextRound(game);
  const want = nextSyllable(game);
  const first = game.roundState.tiles.find((t) => !t.used && !t.melted && t.text === want);
  if (first) tapTile(game, first.id);
} else if (shot === 'clear') {
  // Three clean rounds arm MOLTEN; the fourth round forges cleanly at ×2, so
  // the clear screen shows the molten payoff and its breakdown.
  startRound(game);
  forgeRoundCleanly();
  nextRound(game);
  forgeRoundCleanly();
  nextRound(game);
  forgeRoundCleanly();
  nextRound(game);
  forgeRoundCleanly();
} else if (shot === 'end') {
  // Play the whole game flawlessly for the final screen.
  startRound(game);
  let guard = 0;
  while (game.phase !== 'gameOver' && guard++ < 40) {
    if (game.phase === 'roundClear') { nextRound(game); continue; }
    forgeRoundCleanly();
  }
}

draw();

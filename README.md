# Word Forge

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/willysaputra0505/makefun-word-game/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/willysaputra0505/makefun-word-game/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Word Forge** is a small, original word game that runs in a desktop browser from static files — no install, no network.

## The game

Syllables are hot metal. Each round hides one word behind a clue; you forge it by tapping syllable tiles onto the anvil in the right order. Eight words per game, three sparks per word, and a streak that multiplies your points.

**The twist — two of them:** rounds 3 and 6 are **alloy rounds**: two words that share one syllable. Forge the shared tile once and it lands on both anvils. And clean forges build **heat**: at full heat the anvil goes **molten** and the next round pays double — a mistake cools the forge. A wrong tile melts away and the rack shatters and re-deals, so memory beats guessing. A real syllable tapped too early bounces back instead of melting, so the word always stays finishable.

## How to play

1. Read the clue — each round hides one word behind it.
2. Tap syllable tiles to lay them on the anvil in the right order.
3. Alloy rounds hide two words linked by one shared tile — forge it once, it fills both words.
4. Wrong tile? It melts, you lose a spark and your heat, and the rack reshuffles.
5. Forge clean to build heat: three clean forges in a row make the anvil molten, and the next round pays double. Forge words without a wrong tile to build a streak and multiply points.

**Controls:** mouse or touch — tap a tile to forge it · Backspace lifts the last tile · H quenches (reveals the next syllable) · Enter starts / continues.

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome.

## Files

- `game/` — the game itself: `index.html`, `style.css`, `src/words.js` (49-word bank + 6 alloy pairs), `src/forge.js` (rules, heat/molten, alloy rounds, scoring), `src/render.js` (screens), `src/main.js` (bootstrap, input, and the `?shot=` demo moments used for screenshots)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game in the browser
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged

An entry in the [make.fun "Build a Word Game People Want to Play" competition](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

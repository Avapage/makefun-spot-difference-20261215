# Twin Lanterns: The Mirrored Market

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Avapage/makefun-spot-difference-20261215/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Avapage/makefun-spot-difference-20261215/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Bounty: https://make.fun/c/best-spot-the-difference-game-20261215-0400

A spot-the-difference game in three hand-painted scenes. Every picture is
drawn with canvas paths at play time and every sound is a WebAudio
oscillator, so the game ships no image files, no audio files, no libraries
and makes no network requests. It plays offline in a desktop browser from
its own static files.

## The scenes

Each scene shows an original painting beside its twin. The twin carries
exactly seven quiet changes, and a counter always says how many remain.

1. **The Mirrored Market**: a lantern-lit night market under a crescent
   moon, with striped stalls, bunting, a fountain, market-goers, crates of
   jars and a cat that may or may not be sitting where it should.
2. **Harbor at Dawn**: a lighthouse sweeping its beam over a sailboat at
   anchor, a keeper's cottage, gulls, buoys and a pier with barrels and a
   fisher mending nets.
3. **The Glass Garden**: a ribbed glasshouse with a star finial, a tiered
   fountain, flower beds, a birdhouse, a brass telescope and butterflies.

## How to play

Serve the game folder with any static server, or run `node serve.ts` and
open http://localhost:8080.

- Click either picture where the twins disagree. A glowing ring marks each
  difference you find on both pictures, and the counter drops.
- Correct finds score 150 points plus a streak bonus that grows with
  consecutive finds. A wrong guess costs 50 points and 5 seconds, shakes
  the picture and resets your streak. Clicking an already ringed
  difference is free.
- You have 3 hints per scene. A hint makes a lantern glow around one
  remaining difference for 75 points.
- Finish a scene for a time bonus and a summary card, then move on to the
  next scene with your score carried over.
- Keys: arrow keys move the brass cursor, Tab swaps picture, Enter or
  Space marks, H hint, R restart, M mute, 1 to 3 pick a scene.

## How it is built

- `game/index.html` plus ES modules under `game/src/`: `scenes.js` paints
  the three scenes deterministically from fixed seeds (so the twins differ
  only where they should), `paint.js` holds the shared brushwork,
  `audio.js` synthesizes the chimes, and `main.js` runs the game.
- `main.ts` (Node 22) copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
  Outside the grader: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `screenshots/` holds four real renders of the game, staged reproducibly
  with query parameters such as `?shot=1&level=0&found=3`.

## License

MIT. See LICENSE.

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jekpotnihye/twin-windows-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jekpotnihye/twin-windows-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Bounty: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

# The Twin Windows

A spot-the-difference game. Two framed pictures of the same place hang
side by side — and seven details differ between them. Click a difference
in either picture to ring it in both, before your three hearts run out.

## Scenes

1. **Dusk Street** — a lane at lamp-lighting time: a cat in a scarf, a
   tower clock, a bakery sign, a string of lanterns.
2. **Harbor Morning** — first light over the boats: sails, a lighthouse,
   gulls, a buoy, crates on the dock.
3. **Greenhouse Noon** — sunshine under glass: a sunflower, a butterfly,
   a watering can, tulips in a row.

Every scene is painted procedurally on canvas from one scene model, so a
difference is data, not a second hand-drawn picture. Difference kinds mix
colour changes, missing and extra objects, flipped signs, clock and gauge
readings, count changes, lit-vs-dark windows and pattern changes.

## How to play

- **Mouse** — the magnifier lens follows the pointer over either picture;
  click to mark a difference. Found differences ring in both pictures and
  are named in the found-list along the bottom.
- **Keyboard** — arrow keys move the reticle (crossing the gap switches
  pictures), `Enter` marks, `H` spends a hint, `R` restarts the level,
  `N` goes to the next level, `1`/`2`/`3` choose a level, `M` mutes.
- Three mistakes end the level, and each wrong click also costs ten
  seconds. Three hints per level pulse one unfound spot in both pictures.
  Finish quickly and carefully to earn three stars.

Sound is synthesised with WebAudio — a soft chime for a find, a low thud
for a mistake. There are no image, font or audio files and no network
requests: everything is drawn by the code under `game/src/`.

## Run it

Serve `game/` with any static file server, or from this directory:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes the dossier; outside the grader, `MAKEFUN_OUTPUT_DIR` stands in
for `/output`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` — config, level/difference
  data, three scene painters, game rules, rendering, input, audio and
  screenshot presets, all plain ES modules.
- `screenshots/` — four 1280×480 renders of the game itself.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `shots.json` — the screenshot presets (`?shot=cover|harbor|hint|complete`).

MIT licensed; see `LICENSE`.

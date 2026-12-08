# Wildhaven: art wiring check

Proof that owner pictures of the wrong size fit their slots. `python3 games-src/scripts/art-wiring-check.py wildhaven` makes a temp git worktree,
drops a dummy for **every one of the 311 slots** into `assets-inbox/wildhaven/` (cycling 1024x1024, a very wide 2000x400, a very tall 400x1600 and a
1400x1000 picture with big transparent padding; cut-out slots on flat green #00FF00), runs `ingest-assets.py`, builds the game and opens its scenes
in WebKit (iPhone 15, the real Safari engine) and Chromium (phone 393x852, PC 1366x768) with `games-src/scripts/art-wiring.js`.
A scene fails on a stretched `<img>` or svg `<image>`, a picture outside its parent box with no clipping ancestor, a `100% 100%` background picture,
a page wider than the screen, or any page error. `--before` runs the same scenes without dummies. The real repo is never changed.

## Result (8 Dec 2026)

| Run | Scenes passing | Engines | Scenes |
|---|---|---|---|
| before | 33 of 33 | chromium-pc, chromium-phone, webkit-iphone | 11 scenes |
| after | 33 of 33 | chromium-pc, chromium-phone, webkit-iphone | 11 scenes |

## Fixes

- `scripts/ingest-assets.py`: a full-picture slot (animal, card, backdrop) delivered with transparent padding is cropped to its painted part before the centre crop, so padding never ends up as an empty band.
- `scripts/next-wave.py`: art-pack cards keep their transparency flag, so cut-out slots (buildings, icons, walker) are keyed from the green background instead of being saved as opaque squares.
- No overflow found: every slot already has its own fit/position in `asset-slots.json` (animals `cover 50% 40%` in round tokens, buildings `contain` anchored at the bottom of their hexes, tiles repeated per hex).

## Screenshots (before = today's art, after = a dummy in every slot)

In `proof/art-wiring/sel/` (webp, iPhone WebKit and PC Chromium):

- `proof/art-wiring/sel/wh-board-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wh-board-chromium-pc-before.webp`
- `proof/art-wiring/sel/wh-animal-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wh-animal-chromium-pc-before.webp`
- `proof/art-wiring/sel/wh-build-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wh-build-chromium-pc-before.webp`
- `proof/art-wiring/sel/wh-jstart-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wh-jstart-chromium-pc-before.webp`
- `proof/art-wiring/sel/wh-board-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wh-board-chromium-pc-after.webp`
- `proof/art-wiring/sel/wh-animal-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wh-animal-chromium-pc-after.webp`
- `proof/art-wiring/sel/wh-build-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wh-build-chromium-pc-after.webp`
- `proof/art-wiring/sel/wh-jstart-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wh-jstart-chromium-pc-after.webp`

Full-size shots and the per-scene json are written to `proof/art-wiring/` by each run (not committed).

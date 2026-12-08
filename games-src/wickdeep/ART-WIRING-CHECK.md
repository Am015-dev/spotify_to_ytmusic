# Wickdeep: art wiring check

Proof that owner pictures of the wrong size fit their slots. `python3 games-src/scripts/art-wiring-check.py wickdeep` makes a temp git worktree,
drops a dummy for **every one of the 174 slots** into `assets-inbox/wickdeep/` (cycling 1024x1024, a very wide 2000x400, a very tall 400x1600 and a
1400x1000 picture with big transparent padding; cut-out slots on flat green #00FF00), runs `ingest-assets.py`, builds the game and opens its scenes
in WebKit (iPhone 15, the real Safari engine) and Chromium (phone 393x852, PC 1366x768) with `games-src/scripts/art-wiring.js`.
A scene fails on a stretched `<img>` or svg `<image>`, a picture outside its parent box with no clipping ancestor, a `100% 100%` background picture,
a page wider than the screen, or any page error. `--before` runs the same scenes without dummies. The real repo is never changed.

## Result (8 Dec 2026)

| Run | Scenes passing | Engines | Scenes |
|---|---|---|---|
| before | 27 of 27 | chromium-pc, chromium-phone, webkit-iphone | 9 scenes |
| after | 27 of 27 | chromium-pc, chromium-phone, webkit-iphone | 9 scenes |

## Fixes

- `src/ui1.js` (token loader): board tokens cropped a fixed 84x84 window out of an assumed 128 px picture, so any bigger owner picture showed only its top-left corner. The crop now scales with the picture's real size.
- `src/style.css`: the PC desk backdrop used `background-size: 100% 100%` and stretched any desk picture of another aspect (the check failed 7 PC scenes); now `cover`.
- `build.py`: new `art/own/` slot folder. Each file replaces the borrowed picture of its id (heroes, summons, monsters, bosses, props, floor, items, elements, conditions, card art, desk, map, title and result backdrops); a missing file keeps today's picture.

## Screenshots (before = today's art, after = a dummy in every slot)

In `proof/art-wiring/sel/` (webp, iPhone WebKit and PC Chromium):

- `proof/art-wiring/sel/wd-board-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wd-board-chromium-pc-before.webp`
- `proof/art-wiring/sel/wd-card-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wd-card-chromium-pc-before.webp`
- `proof/art-wiring/sel/wd-town-webkit-iphone-before.webp`
- `proof/art-wiring/sel/wd-town-chromium-pc-before.webp`
- `proof/art-wiring/sel/menu-webkit-iphone-before.webp`
- `proof/art-wiring/sel/menu-chromium-pc-before.webp`
- `proof/art-wiring/sel/wd-board-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wd-board-chromium-pc-after.webp`
- `proof/art-wiring/sel/wd-card-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wd-card-chromium-pc-after.webp`
- `proof/art-wiring/sel/wd-town-webkit-iphone-after.webp`
- `proof/art-wiring/sel/wd-town-chromium-pc-after.webp`
- `proof/art-wiring/sel/menu-webkit-iphone-after.webp`
- `proof/art-wiring/sel/menu-chromium-pc-after.webp`

Full-size shots and the per-scene json are written to `proof/art-wiring/` by each run (not committed).

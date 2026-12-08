# Basileia: art wiring check

Proof that owner pictures of the wrong size fit their slots. `python3 games-src/scripts/art-wiring-check.py gloamwar` makes a temp git worktree,
drops a dummy for **every one of the 174 slots** into `assets-inbox/gloamwar/` (cycling 1024x1024, a very wide 2000x400, a very tall 400x1600 and a
1400x1000 picture with big transparent padding; cut-out slots on flat green #00FF00), runs `ingest-assets.py`, builds the game and opens its scenes
in WebKit (iPhone 15, the real Safari engine) and Chromium (phone 393x852, PC 1366x768) with `games-src/scripts/art-wiring.js`.
A scene fails on a stretched `<img>` or svg `<image>`, a picture outside its parent box with no clipping ancestor, a `100% 100%` background picture,
a page wider than the screen, or any page error. `--before` runs the same scenes without dummies. The real repo is never changed.

## Result (8 Dec 2026)

| Run | Scenes passing | Engines | Scenes |
|---|---|---|---|
| before | 24 of 24 | chromium-pc, chromium-phone, webkit-iphone | 8 scenes |
| after | 24 of 24 | chromium-pc, chromium-phone, webkit-iphone | 8 scenes |

## Fixes

- `build.py`: card slot hook. A file `src/art/cards/own-<card id>.webp` (written by ingest from `card-<id>.png`) replaces the borrowed picture of that card; the 96 cards had no owner route before.
- `scripts/ingest-assets.py`: slots can name a `target`, so story art goes to `src/art/story/`, table/terrain to `src/art/`, cards to `src/art/cards/` (the build embeds those), figures to `games/gloamwar/media/`.
- No overflow found: figures and buildings are fitted into fixed boxes by `src/table.js` (anchored at the feet), backdrops and portraits use `cover`, card pictures use `background-size: cover`.

## Screenshots (before = today's art, after = a dummy in every slot)

In `proof/art-wiring/sel/` (webp, iPhone WebKit and PC Chromium):

- `proof/art-wiring/sel/gw-table-webkit-iphone-before.webp`
- `proof/art-wiring/sel/gw-table-chromium-pc-before.webp`
- `proof/art-wiring/sel/gw-card-webkit-iphone-before.webp`
- `proof/art-wiring/sel/gw-card-chromium-pc-before.webp`
- `proof/art-wiring/sel/gw-story-beat-webkit-iphone-before.webp`
- `proof/art-wiring/sel/gw-story-beat-chromium-pc-before.webp`
- `proof/art-wiring/sel/gw-opening-webkit-iphone-before.webp`
- `proof/art-wiring/sel/gw-opening-chromium-pc-before.webp`
- `proof/art-wiring/sel/gw-table-webkit-iphone-after.webp`
- `proof/art-wiring/sel/gw-table-chromium-pc-after.webp`
- `proof/art-wiring/sel/gw-card-webkit-iphone-after.webp`
- `proof/art-wiring/sel/gw-card-chromium-pc-after.webp`
- `proof/art-wiring/sel/gw-story-beat-webkit-iphone-after.webp`
- `proof/art-wiring/sel/gw-story-beat-chromium-pc-after.webp`
- `proof/art-wiring/sel/gw-opening-webkit-iphone-after.webp`
- `proof/art-wiring/sel/gw-opening-chromium-pc-after.webp`

Full-size shots and the per-scene json are written to `proof/art-wiring/` by each run (not committed).

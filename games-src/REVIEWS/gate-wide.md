# gate-wide: large PC + real flow (ranked by failures)

Run 2026-12-22 19:50 UTC, `node games-src/scripts/gate-wide.js stitchwise`. Sizes 2048x1146, 1638x917, 1920x1080, 2560x1440; flow at 2048x1146 from the real title (no ?scn), 12 GXDEV_ACT actions; lessons via GXST.
Columns: fill (<55% content), dead (empty band >25%), distort (aspect off >8%), contrast (pixel-sampled <4.5:1 / <3:1 large, plus axe), covered (control or die/card/token hidden at its centre, incl. mid-game), overlap (>12px between controls), btnside (primary button side/order changes), flow (title->play->12 actions), tut (lesson pointer missing/offscreen/covered). Screens: games-src/.staging/gate-wide/<slug>-2048.png (not committed).

| # | game | fill | dead | distort | contrast | covered | overlap | btnside | flow | tut | total | fill % (2048/1638/1920/2560) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | stitchwise | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **0** | 100/100/100/100 |

## Findings per game (first 4 per check)

### stitchwise (0)

- notes: play: "PlayThe full game, again"; then: "Play the easy computerGe"; no GXST lessons

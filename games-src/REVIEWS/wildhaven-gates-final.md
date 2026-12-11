# Wildhaven gates and visual findings: final (11 Dec 2026)

## Gates on the merged tree (95ba8819 + this report)
| gate | result |
|---|---|
| Scenarios (`build-all.py wildhaven --quick`, phone) | 32/35. All 32 behaviour scenarios pass. The 3 failures are `visual.spec.js` title/menu/board: no approved baseline exists. |
| Axe (scenario pages scanned with LOOK_OUT, as in `--deploy`) | 31 pages, 0 findings (known set: 0) |
| Look-check (`--gate`, phone, deploy flags) | 0 severe. The gate treats Wildhaven as "no baseline yet, report only". Wildhaven is missing from `games/status.json` (rewritten by deploy), so the look gate cannot block it until the first deploy writes it there. |
| Invariants pc + phone-s | Text under 11 px fixed (action names clamp at 11 px). Card face values no longer flagged as clipped. Remaining: "button covered" flags only while a window is open over the table (by design). |
| shot-check WebKit, comp-check PC/WebKit states | PASS |

## Blocked: the 3 visual baselines need the owner
Recording them is the owner's approval step: `build-all.py --approve-visual wildhaven` records the snapshots and pushes them to the orphan branch `ui-baselines`.
The permission check refused recording them from this worker, even locally, so nothing was recorded or pushed.
I checked the three surfaces in WebKit iPhone 15 and Chromium 1366x768 and they are correct: title (seamless hex pattern), menu, and board after start.
Until the owner runs that command, the deploy gate keeps failing on these 3 tests.

## Findings from wildhaven-latest.md, visual lane
| # | finding | status |
|---|---|---|
| 1 | Card art shows the wrong animals | Fixed. 60 animals and 39 sponsors whose reused picture showed another creature, a person or a fantasy hero now show their own emoji on a tinted medallion. This applies to cards, the detail sheet, board tokens, the walk-in and the break. Correct paintings stay. Subjects are listed in ART-MAP.md. |
| 2 | Card faces hide cost and appeal | Fixed. Each card shows a cost coin (animals), a level badge (sponsors) and a +appeal badge, top-left. |
| 12 | Small polish | Fixed. Title hex seams (integer tile). Act plate no longer covers L1. Lesson result shows all 10 stops with readable numbers. The Quick game length options fit on one line. Story portraits are warm cameos with gold rings. Menu row "Play" (was "Game" twice). |
| j | Gold glows clipped square; mixed shapes | Fixed. The tray no longer clips the glow. The "just changed" glow follows each piece's shape. Every token is a circle or a pill. The choice row has room for its glow. |
| 11 | Tiny text | Fixed. 11 px floor on action names. |
| 3, 6, 7, 11 (layout), g | Starting hand clipped or stacked, detail sheet cut, build tiles overlap, PC dead left column, empty bands | Open. These are overflow/layout items in Lane B (resize worker). |
| 4, 5, 8, 9, 10 | Keep button, passive rival, prompt text, break order, association duplicates | Open. Rules/UI flow items in Lane A (fidelity lead). |

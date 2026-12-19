# Strict review: Meadowfold and Via Tessera (2026-12-19 15:14 UTC)

Review only, no game code changed. Builds: `python3 build.py` in each game dir, served with `python3 -m http.server`, Chromium
(`/opt/pw-browsers/chromium`). Phone = 390x763 and 375x553 with touch and `touchscreen.tap`; PC = 1366x768 with mouse clicks.
Screenshot names below are from the reviewer's scratchpad (`mf-*`, `vt-*`), not committed.

| Game | md5 | What was played |
|---|---|---|
| Meadowfold | `db2d635c…` | Title > Learn to play > lesson 1 (take a pocket, 3 greys, 3 stars) > Play now > 2 own turns + the rival's turn on each size > How to play > Menu > end screen (computer vs computer fast-forward, `newGame({humans:0})`) on all 3 sizes. 0 page errors; one 404 console resource on every load. |
| Via Tessera | `637f45dc…` | Title > Learn to play > lesson 1 (Trader, 3 stars) > Play vs computer > 2 own turns (Trader + buy tools, Governor produce; Builder on 375 and PC) + rival turns > ? button > end screen via `?scn=vt-result` (AI plays to the end, not played by hand). 0 errors. |

## Verdicts
- **Meadowfold: FAIL** (layout 5, challenge 6, motion 6, consistency 6; overall 6.7).
- **Via Tessera: FAIL** (layout 4, understand 6, consistency 6; overall 6.8).

## Scores (1-10, bar = 7 on every row)

| Row | Meadowfold | Evidence | Via Tessera | Evidence |
|---|---|---|---|---|
| understand | 7 | Lesson is hands-on: tap a pocket, legal hexes glow, one line ("Mountain: stack up to 3, beside another."), stars after (`mf-p-l3`, `mf-p-l5`). Rival turn ends with "Rival +0." and no word on what it did (`mf-p-g4`). | 6 | Glowing card, "Pick a card to play", rival recap "Rival +7: Builder, house in Aquila..." (`vt-p-t2a`) are good. But the map is too small to read on phone, and the lesson panel hides the trade sheet's first row and its Undo/Trade bar (`vt-p-l4`). In game the top "?" opened the lesson list, not rules (`vt-p-help`). |
| decisions | 7 | Real pocket + card + habitat choices, both board sides, previews ("Needs 3 tokens", "Fits now"). | 8 | Full card economy: 7 actions, trade, produce vs taxes, patrons; every turn is a real choice. |
| challenge | 6 | Computer vs computer ends 88-98 / 81-105 / 95-109, so Normal is solid, but the rival's turn is a 1-second flash with empty-looking valley at first (`mf-p-g2-ai`); no felt pressure. | 7 | Normal AI built 2 houses on turn 1 and led 18-11 after one round (`vt-p-t2d`); report shows 17-23 seat balance. |
| rules | 8 | 120 tokens, 32 animals, 10 spirits, both sides, stacking rules all present; rules sheet is clear (`mf-p-rules`). | 8 | Cards, market, storehouse, governor tile, laurel, 6 patrons, 30 city tokens; end table per patron (`vt-s-end`). |
| stability | 8 | No page errors in ~6 runs; one unexplained 404 console error per load. | 8 | 0 errors in ~8 runs. End screen only reached via scenario. |
| looks | 7 | Clean paper look, readable tokens and card art on PC (`mf-pc-g1`); flat and empty-looking board early. | 7 | The mosaic map is beautiful zoomed in on PC (`vt-pc-g2`); on phone it is a 300x190 thumbnail in a dark void (`vt-p-t2a`). |
| layout | 5 | 375x553: board only ~150 px wide under 150 px-tall cards (`mf-s-g1`, `mf-s-ai`); the Totals rail button overlaps the bottom bar ("al's turn" cut). 390: left rail icons sit over the board's left column (`mf-p-l5`). Lesson panel covers the score bar and card titles (`mf-p-l2`). | 4 | 390x763: map ~300x190 with ~150 px dead dark space above and below (`vt-p-g0`). 375x553: map ~210x150, cities untappable (`vt-s-g1`). Hand fan cut at both screen edges. End panel's "Title" button cut by the 553 bottom edge and a "Test: Result" label overlaps it (`vt-s-end`). "Rival: Builder" pill overlaps the "Playing..." pill (`vt-p-g1`). |
| motion | 6 | Rival ring highlights, score pills ("+1 trees: tree 1 tall", `mf-pc-ai`), but the rival's whole turn plays in about a second on its own valley view. | 7 | Camera follows the rival, "+house" tags pop in place (`vt-p-g1`), card lifts on select. |
| pc | 7 | Real wide layout: cards left, big board, rail right (`mf-pc-g1`). 33 text items at 13 px on PC (card score tracks), under the 16 px floor. | 7 | Big zoomed map, hand fan centred (`vt-pc-g2`); the hand covers cities along the map's bottom edge; end table readable (`vt-pc-end`). |
| consistency | 6 | Menu tabs are squeezed circles; "Accessibility" spills out of its chip (`mf-p-menu`). Rules sheet: the lessons button pokes through at the top right, cut to 28 px (`mf-p-rules`). End table shows a "Spirit 0/0" row with spirits off (`mf-p-end`). | 6 | Two "?" buttons with different jobs; orange "Lessons" pill differs from the round top-bar buttons and sits on map labels; Owl row values are shifted a column left of the other rows (`vt-s-end`, `vt-pc-end`). |
| **avg** | gameplay 7.2, visual 6.2, **overall 6.7** | | gameplay 7.4, visual 6.2, **overall 6.8** | |

## Meadowfold: top 5 defects
1. **Small phone board is tiny.** At 375x553 the valley is ~150 px wide and the cards take more height than the board (`mf-s-g1`). The board is the game; it needs >= 60% of the width. Where: the play layout CSS in `meadowfold/src/skin.css` (phone portrait rules).
2. **Totals rail button overlaps the bottom bar** at 375x553 and cuts the instruction line ("al's turn: blue rings...", `mf-s-ai`). The left rail also covers the board's first hex column at 390 (`mf-p-l5`). Where: left rail positioning in `skin.css`.
3. **Lesson panel covers the score bar and the card titles** for the whole lesson (`mf-p-l2`, `mf-p-l3`); UI-BAR rule 10 wants the guide next to its target. Where: `tutor.js` / lessons panel placement.
4. **The rival's turn is invisible.** About 1 s on its own valley, then "Rival +0." with no say of what it took or placed (`mf-p-g2-ai`, `mf-p-g4`). Where: rival turn pacing / recap in `ui.js`.
5. **Menu and sheet polish:** tab chips overflow ("Accessibility"), lesson button cut through the rules sheet header, 13 px card track numbers on PC, Spirit row shown with spirits off, one 404 per load. Where: `skin.css` menu tabs, end table in `ui.js`.

## Via Tessera: top 5 defects
1. **Phone map is a thumbnail.** 300x190 at 390x763 and 210x150 at 375x553 with dead dark space above and below; city tokens and labels cannot be read or tapped without zooming (`vt-p-g0`, `vt-s-g1`). Default phone zoom should fill the free height. Where: map fit/zoom in `via-tessera/src/ui1.js`-`ui4.js` (owner of the camera) and `style.css`.
2. **Lesson panel hides the controls it teaches.** On the Trader step it covers the trade sheet's first row (brick) and the Undo/Trade bar (`vt-p-l4`); on step 1 it covers the map. Where: lessons panel position in `lessons.js` / `style.css`.
3. **End screen cut at 375x553:** "Title" runs off the bottom edge and the "Test: Result" label overlaps (the label is from the scenario run, but the cut is not). Owl row values sit a column left (`vt-s-end`). Where: result panel in the UI file that owns `showResult`.
4. **Overlapping pills and buttons:** "Rival: Builder" over "Playing..." (`vt-p-g1`); orange "Lessons" pill over map labels; the hand fan is cut at both screen edges on phones. Where: top status pills and hand layout in `style.css`.
5. **Two "?" buttons, neither opens the rules in game:** the top-bar "?" opened the lesson list (`vt-p-help`); "How to play" is only on the title. Where: top bar wiring in the UI files.

## Not tested
WebKit/Safari, tablet and wide sizes, hot-seat, online, solo (Meadowfold), Hard level, a full game played by hand on either title (ends reached by computer play).

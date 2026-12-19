# Sunglaze: independent review (2026-12-19 16:20 UTC)

Build: `python3 build.py` in games-src/azul/game/src, md5 f0fad10d4e99c25e66308b36f0ddb837, served with the live media folder.
Played with real Playwright taps at 390x763, 375x553, 360x640 (Chromium, touch) and 1366x768: title, menu, rules drawer, Lessons
(picker + lesson 1 + Hint), quick game vs the AI (two full rounds with the AI turn, then a random-tap run to the result card).
DOM measurements for board size, covered controls, tap targets, text sizes. 3 images read. No page errors at any size.

## Verdict: FAIL (layout 5; challenge, motion, pc, consistency 6; bar is 7 on every row)

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | One-line coach under the board ("Your turn: tap a colour", "Tap a glowing rack", "x2" count chip, red crosses on shut racks). Rules drawer is short and plain. Lesson card hides the target (see layout). |
| decisions | 7 | Real choices each pick: rack vs floor, denial ("Denial pays off"), which rack to fill; banners explain consequences ("You forced 1 tile to Tamsin's floor: -3"). |
| challenge | 6 | Random taps lose (1 vs 14, 23 vs 30, Tamsin wins every run), so the AI is not a pushover. Default level is Easy and no skilled-vs-Hard play was run, so no proof the top levels bite. |
| rules | 8 | Full rules drawer (4487 chars), 9 one-rule lessons, result card breaks down wall tiles, rows, columns, colour sets, floor. Scoring matched across all runs. |
| stability | 8 | Full games to the result card at 4 sizes, zero JS errors, no dead ends. Not 9 because a result at 375x553 needed ~170 s of real play and taps are blocked by banners. |
| looks | 8 | Painted workshop table, mosaic tiles, portraits, clear row/wall art, readable end card. Banners are big (40px) but styled. |
| layout | 5 | 375x553: board is 208px of 553 (38%), kiln tiles 40x40 (< 44), rival strip collapsed to 0x0, "Round 1" banner sits over the middle pool. 360x640: tiles 40px, board 245px. Lesson 1 card (y 4..100, 155 high after Hint) covers the target kiln f0 (4 tiles at 375x553, 2 at 390x763; 11 tiles after Hint at 375x553). Lessons picker card is off-centre at 390 (x 8, w 320, 62px right gap). |
| motion | 6 | After my pick on PC, "You forced 1 tile..." / "You blocked Tamsin's rack 4!" banners queue back to back; Playwright's tap on a kiln tile was blocked for 10+ s by the banner text. Final scoring animation delays the result card several seconds after `G.over`. |
| pc | 6 | Real wide layout (rival board left, table centre, my racks right, 702px board). But the lesson/coach text and chips are 14-15px at 1366 ("Most stars win" 14, "-1" 15, "Denial pays off" 14; rule is 16), and the 40px banner covers the centre kilns. |
| consistency | 6 | Lessons picker and lesson card (gxst) use their own frame and placement versus the board UI; picker not centred; lesson hint text expands the card over the board while the board uses a bubble-free one-line coach. |

gameplay 7.2, visual 6.2, overall 6.7.

## Top 5 defects

1. Lesson card covers the thing it teaches (UI-BAR rule 10): lesson 1 card is a top banner over the upper-left kiln that holds the three reds; "Hint" grows it to 155px and covers 2 kilns at 390x763 and 11 tiles at 375x553, so the target cannot be tapped until the card is minimised (`.gxst-play`, `.gxst-hint`).
2. Phone-small board too small: at 375x553 the table is 208px high, kiln tiles 40px, rival strip hidden; at 360x640 tiles are 40px. Rows are 44px, tiles are not. Give the table more height and keep tiles >= 44px.
3. Event banners block taps: `.bf-ban` (40px text, queued "You forced..." then "You blocked...") intercepts clicks on the kilns for 10+ s on PC, and "Round N" covers the middle pool on 375x553. Make banners `pointer-events:none`, shorter, one at a time.
4. PC text under 16px: 14-15px for "Most stars win", penalty numbers, "Denial pays off" and coach text at 1366x768; centre banner is 40px and covers the board.
5. Polish/consistency: lessons picker off-centre at 390 (x 8, w 320); result card appears only after the whole final-scoring animation (several seconds after the game is over); no skip.

Screenshots: reviewer scratchpad (title390, lift/res/end shots; only 3 read).

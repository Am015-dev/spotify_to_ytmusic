# Perch & Plume and Tidewake: independent first-pass review (2026-12-19)

Method: `python3 build.py` per game, Chromium (Playwright), phone 390x763 / 375x553 / 360x640 and PC 1366x768. Numbers from
`page.evaluate` (button boxes, font sizes, scroll widths); at most 3 screenshots per game. Bar is 7 on every column.
Perch & Plume pictures only load when `media/` sits next to the html (build.py lists only existing media), so it was
served from a scratch folder with a symlink to `games/perch-and-plume/media`.

## Perch & Plume (build md5 ce1882e382e9b7fa5dcd2555dfeb94b7)

### Verdict: FAIL (looks 6, layout 6, motion 6, consistency 6, challenge 6; bar is 7)

Played: title, Quick game setup, starting-hand pick, turn 1 (Draw birds, take from tray), the AI turn (Fern), turn 2 start,
Lesson 1 of 22, rules panel, `?scn=pp-result` end screen. No page errors at any size; no horizontal scroll at any size.

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | Starting hand has a Goal box and "We picked a good start". Turn dock says "Round 1 of 4, 8 actions left, Goal: ...", marks one action "Best", and gives feedback ("Good: fills your hand for next turn."). |
| decisions | 7 | Four actions each turn, row-space trades, bird costs, bonus card, round goals; "Best" tag shows there is a right answer to find. |
| challenge | 6 | Easy/Normal/Hard exist, but the "Best" tag plus coaching line hands the answer to a beginner; end scenario 72 v 46 shows no pressure. Not shown that a plan beats tag-following. |
| rules | 7 | Rules panel is complete (row yields, trades, power timing), 22 lessons. But lesson 1 is a label map with a Next button, which is a pointless tap (UI-BAR 11). |
| stability | 8 | Hand pick, 2 turns, AI turn with captions ("Fern uses the wetland: +1 card"), lessons, end scenario all ran; 0 JS errors, no stuck states. |
| looks | 6 | Painted rows and bird cards read well when media loads. Hand pick at 390 shows the "Keep these" button floating over the 5th card; lesson 1 draws 17 white label pills over the board. |
| layout | 6 | 375x553: board ~330px of 553 (60%), good. But 15 targets under 44px there (action buttons 87x40, hand chips 172x40, You/Fern chips 30px high). Lesson 1: 17 label buttons 28px high cover the goal banner and rows. |
| motion | 6 | AI turn announces each step and says "Tap to skip" (good). "Your move is finishing." and the AI caption overlap the dock for ~1s; no feedback seen when a food token moves. Short test, so not scored higher. |
| pc | 7 | 1366x768: real layout (rows left, dock right, hand carousel with arrows), 0 text under 16px, all targets >= 44px. |
| consistency | 6 | Mixed button styles in the dock (cream, green, gold "Best" outline); lesson card is dark green but "Next" is a white outline button; title has four buttons with three different sizes of type (15/20/16.5px). |

gameplay 7.0, visual 6.2, overall 6.6.

### Top 5 defects

1. Lesson 1 "The screen" is a label map: 17 floating pills (28px high) over the board and goal banner, and the only action is Next (lessons overlay, phone 390x763).
2. Phone-small tap targets: dock action buttons 87x40 and hand chips 172x40, You/Fern score chips 30px high at 375x553 (dock).
3. Starting-hand screen: "Keep these" floats over the 5th card; needs a scroll to see the last bird (390x763, hand pick).
4. "Best" tag on the action buttons hands the answer; challenge falls to following the tag (turn dock).
5. Title: four stacked buttons with three type sizes (15, 20.25, 16.5px) and no single primary (title).

## Tidewake

(see below)

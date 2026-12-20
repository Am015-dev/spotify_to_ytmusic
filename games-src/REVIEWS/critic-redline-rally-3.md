# G3 vision critic, third pass: Redline Rally (staging build, not deployed)
Shots: title, Shift step (turn 1) and React step (turn ~6, rivals in view) at 2048x1146; title and React / later Boost step (lap 2) at 390x763. Chromium, driven by real clicks. PNGs not kept.
Judged against UI-BAR.md and critique 2 (commit 39f11643 moved the dashboard/standings into a strip under the board and cut the phone dock under 40%).
Not measured: DOM tap-target sizes, exact font sizes (eyeballed). The late desktop mid-game frame was not re-read; desktop findings use the Shift and React shots.

## Scores (1-10), critique 2 -> now
| row | before | now |
|---|--:|--:|
| layout | 7 | 8 |
| legibility | 7 | 7 |
| clarity of state | 7 | 8 |
| feel | 7 | 7 |
| phone | 7 | 8 |

## Critique 2 defects
| # | what | status |
|--|--|--|
| 1 | Desktop title card cut at right edge, buttons flush | NOT FIXED (frame border still runs off the right edge; Play and the option buttons end ~8px from x=2048) |
| 2 | Desktop title lopsided, empty bottom-left | NOT FIXED (title left, menu right, bottom-left third empty) |
| N1 | Leaderboard/dashboard hide rivals and corner signs on desktop | FIXED (strip under the board; track, cars and signs unobstructed in the React shot) |
| N2 | Phone dock ~55% of screen | FIXED (React dock ~37%, board ~350px high) |
| N3 | Phone speed/gear box and minimap cover lanes and sign | PARTLY FIXED (speed box moved to the strip; minimap still top-right over the track and, in the lap 2 shot, over scenery next to the lanes) |
| N4 | Suggested-boost box cramped, 4 lines of ~14px | PARTLY FIXED (3 lines, larger on phone; desktop box still small, ~14px, tucked at the far right of the bar) |
| N5 | Hand and Go! spread over 2048px | NOT FIXED (desktop Shift step: gear tiles far left, hand centre, Go!/Suggest far right; React step: "You play", card and boost buttons float mid-bar with ~600px dead space either side) |
| N6 | Gear tiles cryptic ("3 -1 heat") | NOT FIXED (same four tiles, dashed "4" still reads as disabled) |
| N7 | "Your move" pill and dock say the same | NOT FIXED (pill on board plus "You play" in dock; also "You 2nd of 5 . Pia leads by 12" repeats the Place chip) |
| 8 | Step tabs look dead | PARTLY FIXED (active tab now orange with an underline; the rest are still small grey words ~14px, no button shape) |

## New defects
| # | shot | what | sev | likely area |
|--|--|--|--|--|
| M1 | desktop mid | Standings strip is 5 equal columns with the rival name far from its "L1" and G chip: the row "3 You . . . L1" has ~200px gaps, and ~1/3 of the strip is empty on the right. Rows are unequal in meaning (G1 chip plus six heat dots) and unlabelled. | med | standings strip layout |
| M2 | desktop | Strip heights jump: board loses ~40px when the React panel opens (board bottom moved from y=863 to y=906 between steps), so the camera shifts under the player. | low | dock/board resize between steps |
| M3 | phone | Standings are not visible at all on phone; only "Place 3/5 v" chip. A first-time player cannot see the rivals' lap or heat without tapping. Acceptable but worth one more line. | low | phone strip |
| M4 | phone | The corner signs (4, 5) with "in 3 / in 9" are the strongest state cue; good. But "Clean: 3 in a 4" float text sits on the track edge at ~13px and overlaps the corner sign 4 in the React shot. | low | float text placement |
| M5 | phone mid | Board is only about 350px high; in the lap 2 shot just 2 lane rows, one rival, and the car is hard against the left. | low | phone camera |
| M6 | desktop title | Tagline ("Brake and keep your heat...") is ~28px grey-blue on dark, lower contrast than the other text. | low | title |

## Top 3
1. Desktop title still cut at the right edge and lopsided (critiques 1, 2, 3).
2. Desktop bottom bar spreads hand, gear and action across 2048px; the eye jumps ~1000px between them.
3. Standings strip is spread too wide (name far from lap and heat); gear tile copy still cryptic.

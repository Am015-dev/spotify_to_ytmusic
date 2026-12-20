# G3 vision critic, second pass: Redline Rally (staging build, not deployed)
Shots: title, Goal modal, Play step (hand of 7) and React/Discard steps at 2048x1146 and 390x763, Chromium, driven by real clicks (random card picks, 2 to 6 turns, Lap 1/2).
Judged against UI-BAR.md and critique 1 (critic-redline-rally.md). PNGs not kept (over 200 KB each).
Not measured this pass: DOM tap-target sizes and exact font sizes (eyeballed from shots only).

## Scores (1-10), critique 1 -> now
| row | before | now |
|---|--:|--:|
| layout | 5 | 7 |
| legibility | 6 | 7 |
| clarity of state | 7 | 7 |
| feel | 7 | 7 |
| phone | 7 | 7 |

## Critique 1 defects
| # | what | status |
|--|--|--|
| 1 | Desktop title card runs off right edge, buttons flush at x=2040 | NOT FIXED (frame border still cut at the right edge, Play button ends 8px from it) |
| 2 | Desktop title lopsided, dead areas | NOT FIXED (title left, buttons right, empty bottom-left third) |
| 3 | "Sound on" narrower than siblings | FIXED (three equal buttons, desktop and phone) |
| 4 | Board only ~74% wide, green side bands | FIXED (track now spans the full width) |
| 5 | Hand cards small, labels touching edges | PARTLY FIXED (cards ~85px wide, labels fit with room; still small for 2048 and spread over a mostly empty bar) |
| 6 | Raised Discard cards poke above dock | FIXED |
| 7 | Leaderboard / dashboard sit on board corners, ~15px text, "G2 / L1" unexplained | NOT FIXED (see N1) |
| 8 | Step tabs look like buttons, not tappable, dim | NOT FIXED (still small grey words with a thin underline) |
| 9 | Phone camera too tight, ~5 spaces | PARTLY FIXED (about 8 spaces and the next corner sign visible; rivals still off screen; minimap bigger but covers a corner sign) |
| 10 | Phone top-bar numbers unlabelled | FIXED ("Lap 1/2", "Place 1/5" now labelled, no overlap with "Your move") |
| 11 | Same discard event told 3 times | MOSTLY FIXED (one line "Tap cards to throw away" plus "Keep all"); "You 5th of 5" still repeats the Place pill |
| 12 | Stale "Round 1" header; stress "random" text tiny | PARTLY FIXED (header now "Lap 1/2 · Deck 8 · Discard 3"; phone stress "random" label still ~11px) |
| 13 | Phone title empty bottom third | NOT FIXED (low, fine otherwise) |
| 14 | #scoreL under 44px tall | NOT CHECKED |

## New defects
| # | shot | what | sev | likely area |
|--|--|--|--|--|
| N1 | desktop mid | Bottom-right leaderboard sits on the track: in the React shot it hides a rival car and a corner sign; bottom-left speed/gear/corner box hides another corner sign and the "4" under it (UI-BAR 9). Dashboard text ~15px. | high | race.js leaderboard/dashboard placement |
| N2 | phone mid (React/Discard) | Dock takes ~55% of the screen, board only ~330px high. In React the dock is mostly empty space around one card, while the board is the thing to look at. | med | dock height on phone |
| N3 | phone mid | Speed/gear/corner box covers the second row of lanes and the car's neighbours; minimap overlaps corner sign "6". | med | phone overlays |
| N4 | desktop React | "Suggested" boost box has 4 lines of ~14px text in a small box; the "No boost" label is smaller than the sentence above it. | med | react panel CSS |
| N5 | desktop mid | Hand and Go! are spread over 2048px with large empty gaps (gear box far left of the hand, Go! far right); the eye has to jump 1000px between hand and action. | med | bottom bar layout |
| N6 | desktop mid | Gear tiles "1 card / 2 cards / 3 -1 heat / 4 4 cards" are cryptic to a first-time player; the dashed "4" tile reads as disabled. | low | gear picker copy |
| N7 | desktop mid | "Your move" pill (top) and "You play" (dock) say the same thing. | low | top pill / dock |

## Top 3
1. Desktop title card still cut off at the right edge and lopsided (critique 1 #1, #2).
2. Leaderboard and dashboard hide track corners, rivals and signs on desktop; step tabs still look dead.
3. Phone dock is too tall for the board; overlays cover the lanes.

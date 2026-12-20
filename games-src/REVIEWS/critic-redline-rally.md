# G3 vision critic: Redline Rally (staging build, not deployed)
Shots: title + mid-game (about 4 played turns, Lap 1/2, driven by real clicks) at 2048x1146 and 390x763, Chromium. Judged against UI-BAR.md.
Only the phone mid-game PNG is kept (187 KB); the other three are over 200 KB and omitted: critic-redline-rally-phone-mid.png.
Note: the play-through stopped on the Discard step on both sizes, so the mid shots show that step. Race-start Goal modal looked fine.

## Scores (1-10)
| row | score |
|---|--:|
| layout | 5 |
| legibility | 6 |
| clarity of state | 7 |
| feel | 7 |
| phone | 7 |

## Defects
| # | shot | what | sev | likely area |
|--|--|--|--|--|
| 1 | desktop-title | Title card frame runs off the right screen edge; the button column ends flush at x=2040, no 16px inset (UI-BAR 2, 9). | high | title CSS, head.html |
| 2 | desktop-title | Layout lopsided: title+tagline left, buttons right, large dead areas under the tagline and under the buttons; not a real wide layout (UI-BAR 8). | med | head.html title block |
| 3 | desktop-title | "Sound on" is squeezed narrower than its siblings in the bottom row; inconsistent button sizes (UI-BAR 3). | low | #sndT / .row |
| 4 | desktop-mid | Board is ~74% of width: wide green dead bands left and right of the track; the track map does not use the 2048 width (UI-BAR 8). | high | ui.js canvas fit, #cvw |
| 5 | desktop-mid | Hand cards are small (~70px wide) in a 2048px bar; "random" / "move 4" labels touch the card edges ("random" nearly clipped); big empty areas in the bottom bar. | high | race.js hand/panel CSS |
| 6 | desktop-mid | Selected/raised cards in the Discard step poke above the dock top edge and touch the board (clip risk). | med | hand CSS |
| 7 | desktop-mid | Leaderboard (bottom right) and speed/gear/corner dashboard (bottom left) sit on top of the board corners; rows use ~15px text (below 16px rule) and unexplained "G2 / L1" codes. | med | race.js leaderboard |
| 8 | desktop-mid | Step tabs "Shift Play Move React Discard" look like buttons but are not tappable; dim and unclear; the left dock stacks three small text blocks (UI-BAR 6). | med | ui.js dock |
| 9 | phone-mid | Camera is zoomed so far that only ~5 spaces show; the next corner and rivals are not visible, so the player cannot judge speed vs corner. Minimap is tiny. | med | ui.js camera/zoom |
| 10 | phone-mid | Top bar pills show only "1/2" and "4/5"; the words Lap and Place are hidden, so the numbers are unlabelled. "Your move" pill overlaps the board and nearly touches the Place pill. | med | head.html phone CSS |
| 11 | phone-mid | Same event said twice: dock line "Throw away 2, then draw back to 7", the "Discard step" label, and the "Discard 2" button; "You 4th of 5" repeats the Place pill (UI-BAR 5). | med | ui.js dock text |
| 12 | phone-mid | Dock header says "Round 1 · Lap 1/2" after several turns; looks wrong/stale. Stress cards "? random" have tiny text (<13px) and discard choice has only a faint border as feedback. | med | ui.js dock, card CSS |
| 13 | phone-title | Fine overall (good inset, one big Play, readable). Bottom third of the screen is empty and "Sound on" is again narrower than its siblings. | low | title CSS |
| 14 | phone (DOM) | One 388x28 element (#scoreL) measured as a tap target under 44px high. | low | race.js |

## Top 3
1. Desktop title card and buttons run off the right edge, no inset.
2. Desktop mid-game wastes width (green side bands) while the hand cards stay small with tight labels.
3. Phone: only 5 spaces visible, top-bar numbers unlabelled, duplicated discard text.

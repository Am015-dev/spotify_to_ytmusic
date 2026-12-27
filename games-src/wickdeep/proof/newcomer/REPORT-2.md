# Wickdeep, second newcomer test, 27 Dec (phone 402x724, touch)

Live page, same bytes as `games/wickdeep`. Played blind, before reading any source, rules or old report. About 17 minutes: the three "First game" rooms (all won), then The Causeway with 2 heroes into round 2 (not finished). Most taps were decided from a screenshot; some known sequences (pick two cards, Go) were tapped in one go. No console error. No code changed.

## Faults, worst first
| # | Where | What I saw | Smallest repair | Picture |
|--:|---|---|---|---|
| 1 | Warnings and short notices | "No foe in reach: the attack would be lost..." and "Unpicked Tallow Bash" are drawn over the instruction line. With the see-through warning, neither text can be read | Solid background, and show the notice in place of the instruction | 1 |
| 2 | Luck card result | The result box runs under the message bar: "2 - 1 = 1 damage" is cut in half | Lift the box by the height of the bar | 2 |
| 3 | Title screen | The gold, lit button is "Play"; "First game: learn while you play" is dim below it. A newcomer lands in the full game | On a first visit, give First game the gold | |
| 4 | Hint button | It sits on top of the message strip and hides the start of the line ("...ow Wight 10: Stuck...") | Keep it above the strip | 1, right |
| 5 | Foe panel (tap a foe) | Text is faded and cut under the Go and Close buttons, with nothing that says to scroll | Let the panel take the hand's full height, buttons after the text | 2, right |
| 6 | First game, room 1, round 2 | "Mire Rat: walks 4, then hits for 0". It then walks up and does 0 damage. I did not know why a foe would hit for 0 | "walks 4; its hit does no harm this round" | |
| 7 | An attack that does more than printed | "Attack 3", then "Mire Rat 8 loses 5 HP". The line does not say where 5 came from (other hits do write "2 x 2 = 4") | Use the same sum in every such line: "3 + 2 = 5" | |
| 8 | Fanned hand, 4 cards | The cards overlap and cut each other's words ("Move 2 1 dama") | Wrap card lines inside the visible part | |

Where I did not know what to do: nowhere in the practice rooms. In the full game the stray tap on a foe swapped my hand for its panel, and "Close" got me back.

## Old faults (`REPORT.md` here)
| Old # | State |
|---|---|
| 1, 4, 5, 7, 8, 9, 12, 13 | **Gone**, seen in play |
| 3 | **Gone** on the phone; laptop not checked |
| 6 | Titles are whole now; card body text is still cut in the fanned hand (8 above) |
| 16 | **Sister Wren still shows as a warrior with a shield and spear** on story card 3, although `newcomer-fix/REPORT.md` says she is a lantern. Causeway still among ice mountains (left on purpose) |
| 2 | Not checked: the practice-pay note is in the code, I did not scroll to it or finish an adventure |
| 10, 11, 14, 15 | Not checked (laptop, or not met) |

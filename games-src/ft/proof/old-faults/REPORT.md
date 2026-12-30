# Sands of Qamar: old faults, looked at on the live page (30 Dec)

Live page = `games/sands-of-qamar/index.html` byte for byte (cmp), so the pictures and checks were run on that file, served locally. Nothing in the game was changed.

## His sentences
| He said (22 Dec) | Now | By which check |
|---|---|---|
| "djinns ... not accessible" / "djinns are not shown" | gone | laptop: all djinn cards on the table; phone: portraits on the table, one touch shows 3 of 3 with name, points, power (pictures 3, 5); `sq-board`, `sq-zoom` pass on phone and pc |
| "market ... not accessible" | gone | laptop: 9 of 9 goods on the table; phone: one touch, 9 of 9 (pictures 3, 6); `sq-board` passes |
| "bids not accessible" | gone | the bid path is on the table at both sizes, 9 of 9 places (pictures 2, 3, 7); `sq-board` touch on the path passes |
| "very unreadable left menu" (same day, not in style-gate) | gone | laptop left column: lowest measured text contrast 5.16, no game text under 14 px (picture 3) |
| "very staged and complex" (same day, not in style-gate) | not judged | a matter of play, only the owner can say; the big button still opens "Stage 1 of 4" (picture 4) |

1.6 (readable): no text under 4.5:1 found and none cut. The only low numbers from the code were the two deck counters (white on a card picture, which the code cannot see); measured on the pixels their median is 11.6:1 and 8.5:1.

## Seen, not one of his sentences, not changed
- Phone, "Bids" sheet during a bid: the bid path is there twice (sheet and tray), and most of the sheet is empty (picture 7).
- Laptop, rival's turn: the summoned djinn flies over another djinn's picture (picture 8). Caught in mid-move; whether it ever stays there was not checked.

Checks run: `scenarios.spec.js` for `sq-board`, `sq-zoom`, `sq-uibar`, `sq-jstart` on phone and pc, 8 of 8 passed. phone-s, the full test set and `measure-laws.js` not run: nothing changed. More than 8 screenshots were taken while looking; these 8 are kept.

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd read |
| 2 | yes | his sentences looked at first, table above |
| 3 | does not apply | nothing changed; last numbers in ft/laws.json (commit 3c4745ab), not re-measured |
| 4 | yes | counts and contrast measured; no change to measure again |
| 5 | does not apply | no repair made |
| 6 | yes | turbo.js; phone 402x874 with touch and iPhone name; scene checks 12 s |
| 7 | does not apply | one round |
| 8 | yes | this report |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |

## PICTURES
- 1-title-phone.jpg | title, empty browser | nothing wrong found
- 2-play-phone.jpg | Play, first screen, phone | nothing covered or cut; djinns, market, bids each have their button
- 3-play-pc.jpg | Play, first screen, laptop | nothing covered; bid path, market and djinns all on the table
- 4-first-phone.jpg | big button, stage 1 card | text clear; the board behind is dimmed, no text of the card is
- 5-djinns-phone.jpg | djinns after one touch | nothing wrong found
- 6-market-phone.jpg | market after one touch | nothing wrong found
- 7-bids-phone.jpg | bids after one touch | path shown twice, sheet mostly empty
- 8-rival-turn-pc.jpg | rival's turn, laptop | flying djinn lies over another djinn's picture for that moment

# Sunglaze: played as a stranger (22 to 23 Dec 2026, branch at b756845c)

How: own build, real clicks at 2048x1146 and real touches at 402x724, a picture after every step, the published rule text open beside it.
Played: big lit button (Journey, stop 1) to its end on both sizes; Quick game for two rounds (laptop) and into the third (phone), the same rules as the finished stop; box "Doubling Side" for two rounds; lesson list and lesson 1 opened.
Most turns were clicked by a small helper that follows my plan (fill racks exactly, keep tiles side by side). Speed is not judged, my machine is slow.
**The branch was dead when I started:** commit b8bfbbe9 (23:21) left out one backtick in art.js, the page stayed blue and empty. 7a869b1b repaired it.
A build that does not start passed `--no-check` and reached the branch. A one-second "does the title have a Play button" test would have caught it.

## Faults, worst first
| Rank | Fault | Picture |
|---|---|---|
| annoys | **"Quick game" does not start the real game.** It first asks for "an order", an extra goal with +5 to +11 points that the box does not have. The real game is the last, palest button: "Play without orders" | sunglaze-2 |
| annoys | **What the rival did is gone after about a second**, then "Your turn: tap a colour" takes its place. On the phone her board is folded away too, so her tiles fly off to nowhere | sunglaze-5 |
| annoys | Laptop: the line and the kilns are up to 1020 px apart (law 1 allows 700) | sunglaze-3 |
| annoys | "Nothing fits: tap any tile", and the only tile carries a red cross. The cross says no, the line says yes | sunglaze-4 |
| annoys | Two messages lie on top of each other over the floor line ("No r… 1 to floor −1 … floor"). Neither can be read | sunglaze-1 |
| annoys | 15 taps before my first tile: Journey, Begin, Play, Play on Easy, then 11 times "Go on". The dashes promise 7 pages, then a second scene brings 4 more | |
| annoys | "Change" > "More options" on the laptop: the whole page shrinks to about two thirds, its frame is cut off at the top and bottom | sunglaze-6 |
| small | "Tap a glowing rack": rack 5 can be tapped but never glows, its wooden frame hides the light. Only rack 5 has such a frame | sunglaze-3 |
| small | The round is scored in two or three seconds, both boards at once, and the next round starts by itself | |
| small | The sign "Round 1" lies over the kilns while the rival already makes the first move | |
| small | Story: a flat cartoon boy beside two realistic portraits, on a smeared photo-like room; the old woman's scarf is cut off flat | sunglaze-7 |

## 1. When I did not know what to do next
- Order page: is this the game, or an extra? It should say: "Play" (real rules) big, and small below: "with a secret goal".
- "Nothing fits: tap any tile" with a red cross. Should say: "No rack takes white. Tap it: it falls on the floor (−1)", tile lit, no cross.
- Options: "Odd Pair", "Gold Kilns", "Mixed Kiln", "Big Kiln", "Doubling Side", "Bonus Side" are bare names. Each needs one line, for example "Doubling Side: five spaces count twice".
- Box game, first turn: my wall is blank, the floor numbers are different (−1 0 −1 −2 −1 −2 −3), nothing says so. Should say once: "New wall: you choose the space. ×2 counts double."
- Box game, "Tap a glowing wall space": which tile am I placing? Should say: "Place your blue tile".

## 2. Where the eye had to jump
Laptop, one move: line (1556,313) > tile in the left kiln (543,436) > rack 3 (1450,580): **1020 px, then 918 px**. From the right kiln: 630 and 493 px, fine.
Phone: line (201,411) > top kiln (177,128) > rack 5 (100,639): 284 and 517 px (limit 362). The usual move is 200 to 440.
The line stands over my board, but the first thing to touch is in the kilns. It should stand between them, or move to where I must touch.

## 3. Where a move was no real choice
- The last tile that fits nowhere: two touches (tile, floor) with one possibility. It came in three of the first three rounds on the laptop.
- Every rack shows "+0", "+1", "−2" before I choose. "+1" also stands on racks this move cannot fill, so it promises a point I do not get this round.
- Otherwise the choices are real: I could spoil the rival's rack on purpose and the game noticed ("You blocked Tamsin's rack 5!"). That is the best moment of the game.
- Easy is very easy: I won 68 to 5 on the phone.

## 4. Differences from the rules
- "Orders" (extra goals for both players) are ours and are the default of Quick game. The box has no such thing.
- Everything else I could check is right: take one colour, rest to the middle, first taker gets the token and −1, overflow to the floor, 1/1/2/2/2/3/3, never below 0, row 2, column 7, colour 10, end after a full row. I added up one result by hand: 4 + 69 − 5 = 68, right.
- Doubling Side: not compared, I had no rule text of that box. Not checked: 3 and 4 players, the other boxes.

## 5. Cut off, covered, ugly, other style
See the table: covered messages, cut frame of the options page, mixed picture styles in the story. Also: the lesson list is a plain grey-brown window from another program, on the phone it is thrown into a corner over the title.

## 6. Would I play a second game?
Yes, against a stronger rival: taking the pile she needs is fun and I can see that it hurts her, but only if I start the real game and can read what she did.

Pictures: player-shots/sunglaze-1 to -7.

# Newcomer test of Meadowfold, 27 Dec

**Result:** a good first game: I always knew the next tap, and nothing froze. What hurts: the instruction itself is cut on the phone near the end, the rival's cards are cut on the laptop, and one line about echoes teaches the rule wrongly. No console error. No code was changed.

**How:** build of today, real taps at 402x724, real clicks at 2048x1085. First game: phone (won 79 to 76), laptop (lost 73 to 85). First game with ?look=3d: phone (lost 80 to 99), laptop (won 89 to 75). Normal game with all five extras: phone on side A (won 94 to 78), laptop on side C (lost 61 to 95). A script picked the moves with the game's own planner and tapped them; I read pictures, texts and log.

## Faults, worst first
| # | Where and how to get there | What happens | What I expected | Picture |
|--:|---|---|---|---|
| 1 | Phone, last turns ("~2 turns left" shows): place your last token so that an animal can move in. | **The instruction is cut above and below:** "The duck can move in: tap a yellow hex. It scores and stays. End turn leaves it out." needs 66 px, the box has 56. This is the moment that matters most. | Shorter text, or the turn counter elsewhere. | 1 (left: set up by a call; right: met in play, 3D) |
| 2 | Laptop, the rival holds four cards. | **All four are cut:** the fourth loses its points, the spirit loses its bonus text, the points of the others stand outside their cards. Above them 200 px are empty. | Whole cards. Part 3 tells you to look at them. | 2 |
| 3 | Extras on, the first echo card in the row. | **Wrong rule:** "New: echo cards. 5 points beside an animal." An echo pays 5 only on the **same hex** as an animal; in the next hex it pays 2. The rules page says it right (boxes-rules.js:41), ui.js:502 does not. | "5 points on the same hex as an animal." | |
| 4 | Any red token, from the first turn. | "Place a building on a yellow hex. Also on grey, trunk or red. 3 colours around: 5." **Nothing says that one red token alone is no building and pays nothing.** You only learn it by tapping the hex afterwards. | "Pays only on top of grey, trunk or red." | |
| 5 | Phone, the rival holds two or more cards. | The points on the rival's cards disappear. | At least the next number. | 5 |
| 6 | Game options. | Laptop: the list is cut in the middle of "Board side" although the card has room, and the box switches lie below without a sign. Phone: Board side and all boxes are out of sight. | Room used, or a clear sign that more follows. | 3 |
| 7 | End of the first game. | "Now you know every rule of the base box." Spirit cards and valley side B are in the base box and never came up. The phone game even ended in part 3 of 4. | "Now you can play a whole game." | |
| 8 | Extras on, first screen on the phone. | "Choose your spirit" covers everything before you have seen the valley. "Settle it for its bonus" does not say that the drawn habitat must be built first. | One line: build this habitat, then the bonus counts. | |
| 9 | A spirit can move in, e.g. Night Wing. | "**The wing** can move in": the line takes the last word of the name. | "The Night Wing can move in." | |
| 10 | Laptop, animals to invite. | Rill Dragonfly, Hedge Hedgehog, Sett Badger, Wheat Mantis: the habitat picture lies on the name. | No overlap. | 2 |
| 11 | Laptop, whole table. | The table fills about two thirds of the width and height, with small print, and wood all around. From the third card on, "What pays" loses its explanations. | A bigger table; explanations stay. | 4 |
| 12 | Menu, Restart, during the first game. | The game is gone at one tap, without a question. | Ask first. | |
| 13 | Menu open during the rival's turn. | The rival plays on behind it and its "+2" floats over the menu. | A pause. | |
| 14 | Hint while a token waits to be placed. | "Invite the glowing animal", no reason, although the line says "Place water". On the phone it covers the part title. | A hint for the token, or why the animal comes first. | |

## With ?look=3d
Same course, same taps, all land where they should; two whole games without an error. The landscape is clear and pretty. An animal hides the ground it stands on, so on the phone you can no longer see if it lives on water or a field. The rival's valley on the phone gets crowded late in the game (picture 5). Cards and pockets still show flat signs, so a newcomer must learn that the leaf sign is the bush on the board.

## Compared with content/*.json
Habitat, home and points of all base, x1 and x3 cards, the 10 refuge stacks and the echo homes are equal, by a script. It compares which pieces a habitat needs, not their angle. Spirit bonuses read side by side: equal. Only fault: the echo line, number 3.

## Not tested
The journey, the six lessons, solo, pass and play, sides B and D, Hard, more than one rival.

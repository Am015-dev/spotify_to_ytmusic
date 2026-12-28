# clockwork-cadets: what is in, what is missing (made by scripts/coverage.py)

### The box (2016, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| What Play starts: mission 1 on the printed map, 5 health (Easy 7), 4 suits, double draft | 1 | 1 | in | BOOK |
| Command cards, 12 kinds x 6, 3 levels each | 72 | 72 | in | PHOTO |
| Damage cards, 20 kinds | 49 | 49 | in | PHOTO |
| King's orders, 12 kinds x 2 | 24 | 24 | in | PHOTO |
| Orders of his empty slots | 4 | 4 | in | PHOTO |
| Plans, 10 a cadet | 40 | 40 | in | PHOTO |
| Overdrives | 4 | 4 | in | PHOTO |
| Cadets with a line of 6 slots | 4 | 4 | in | PHOTO |
| Board tile faces | 10 | 10 | in | PHOTO |
| Practice yard and missions, set-up, special rules, win and loss | 11 | 11 | in | BOOK |
| Printed easier version of each mission | 10 | 10 | in | BOOK |
| Rune die, number die | 2 | 2 | in | PHOTO |
| Beetles | 100 | 100 | in | LIST |
| Glass, heart, school, slag wall, king | 5 | 5 | in | PHOTO |
| Last envelope after mission 10 | 1 | 0 | not public: Named at the end of mission 10. Not in the seven workshop mods looked at, the rule books or the fan answers. Not offered. | BOOK |
| Damage cards by a public web list | 55 | 49 | not public: The list says 55 without naming them; the photos show 49 in 20 kinds. We play the 49 that can be seen. | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Draft of 5, 4 taken |  | in | rules-test.js: draft: 5 cards shown, 4 picked in turn, the rest discarded |
| Draft with 3 or 2 cadets |  | in | rules-test.js: draft with 3 or 2 cadets: still 4 cards, the first picks again |
| Double draft in round 1 |  | in | rules-test.js: first draft is double: 10 shown, 2 each, also with fewer cadets |
| Sand glass and cards by chance |  | in | rules-test.js: sand glass runs out: everybody left gets a card by chance |
| When the sand glass is used |  | in | rules-test.js: sand glass: off in the yard, in mission 1 only when the heart left the school, and never if the players do not want it |
| Programme: stack, 4th card, override |  | in | rules-test.js: programme: new, stack of one element, 4th card pushes the lowest out, other element clears the slot |
| Damaged slots take no card |  | in | rules-test.js: no card into a damaged slot |
| Scrap |  | in | rules-test.js: scrap coal or steel: repair 1; spark or cam: swap 2 whole slots, one may be empty; or nothing |
| Lines 1 to 6 |  | in | rules-test.js: the line runs from slot 1 to 6, empty slots are skipped, faults are done again |
| First player moves on |  | in | rules-test.js: first player moves on by one each round |
| Shoving |  | in | rules-test.js: shoving a suit, also two in a row; not over the edge |
| Towing |  | in | rules-test.js: towing: needs 2 moves left, brings the other one space, facing kept |
| Oil |  | in | rules-test.js: oil: on in the same direction until off it; then the rest of the move |
| Repair pad |  | in | rules-test.js: repair pad: stepping on it repairs 1, twice when left and entered again |
| Rocks, spikes, lava |  | in | rules-test.js: rocks stop; spikes cost 1 damage and end the move; lava stops and costs 1 |
| Rune gates |  | in | rules-test.js: rune gate: shut while the rune is on, open after a step on its colour, on again after passing; own colour always passes; beetles pass |
| Trampling |  | in | rules-test.js: walking off the board does nothing; beetles are trampled and count |
| Faults, glitches, system |  | in | rules-test.js: damage: slot fault works at once, then covers a rolled slot; the old one goes |
| What each damage card does |  | in | rules-test.js: damage: what each card does |
| Beetles attack 4 sides |  | in | rules-test.js: beetles hurt suits on 4 sides, with a Cracked Shell on 8; one damage each |
| Gears |  | in | rules-test.js: gears: 5 kills one gear, 15 at most |
| Plans wake with gears |  | in | rules-test.js: plans sleep until their gears are there |
| Which plans a mission allows |  | in | rules-test.js: missions 1 and 2 bring 1 and 2 plans, later ones let you choose 2 |
| Overdrive |  | in | rules-test.js: overdrive at 15 gears, one for each cadet, before the line |
| King: rune shields |  | in | rules-test.js: king: rune shield stops its colour; a hit costs 1 and brings it back |
| King: empty slots |  | in | rules-test.js: king, empty slots: touch, face, slant, walk |
| King: 12 orders |  | in | rules-test.js: king: his 12 orders at level 1 and 2 |
| King: new order, three cards |  | in | rules-test.js: king: draws 2, the team slots 1 by its colour; 3 cards in a slot end the game when done |
| Practice yard |  | in | rules-test.js: mission 0: a whole game shows the boom, one fault each and 7 beetles |
| Mission 1 beetles |  | in | rules-test.js: mission 1: beetles walk 1 to the heart, sideways first, nearest first, else stay |
| Mission 1 win |  | in | rules-test.js: mission 1: the heart on the pad wins at once |
| Mission 1 loss |  | in | rules-test.js: mission 1: suits are hurt first, then the heart, 1 for each beetle beside it; at 0 lost |
| Mission 2 carrying |  | in | rules-test.js: mission 2: carry one piece, drop it when hurt, a beetle may stand on it |
| Mission 2 lanes |  | in | rules-test.js: mission 2: beetles walk in lanes; a beetle in the school costs 1 and is no kill |
| Mission 2 steps |  | in | rules-test.js: mission 2: three steps worse |
| Mission 3 |  | in | rules-test.js: mission 3: beetles walk by the die, new ones on that colour; 0 health wins |
| Mission 4 beetles |  | in | rules-test.js: mission 4: beetles 3 down (easy 2), oil carries them, a full new row; one at the bottom loses |
| Mission 4 steps and win |  | in | rules-test.js: mission 4: second and third tile bring 2 and 3 rows, for good; all in the top row win |
| Mission 5 pads |  | in | rules-test.js: mission 5: pads in order, the heart mends up to 5, the third wins |
| Mission 5 slag |  | in | rules-test.js: mission 5: the slag shoves, 1 damage a space, suits first, then the heart; covered beetles count; pads make it faster next round |
| Mission 5 loss and start of the slag |  | in | rules-test.js: mission 5: the slag over a pad still needed loses; it starts in round 3, on easy with the second pad |
| Mission 6 |  | in | rules-test.js: mission 6: 0 health takes one of his top cards and he is whole; the door opens with 4 broken and all in the top row |
| Mission 7 delivery |  | in | rules-test.js: mission 7: starts carrying; a free rune of the zone locks the piece and its gates for good; beetles never appear there |
| Mission 7 beetles |  | in | rules-test.js: mission 7: beetles walk 2 round the rocks; in the zone they cost 1 and are no kill; a locked colour also spawns |
| Mission 8 runes |  | in | rules-test.js: mission 8: runes under the suits are off, the others on (also with 2 cadets) |
| Mission 8 heart |  | in | rules-test.js: mission 8: the heart passes gates, loses 1 on lava, mends on a pad, wins on the marked pad; red or yellow costs 1 |
| Mission 9 |  | in | rules-test.js: mission 9: the slag from round 1 (easy 3); a shoved suit loses; all in the top row win at once |
| Mission 10 |  | in | rules-test.js: mission 10: nothing hurts him before all 4 glass hearts are broken; all on pads take a card out |

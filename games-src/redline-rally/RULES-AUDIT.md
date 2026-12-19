# Redline Rally: rules audit (19 Dec 2026)

Every rule of RULES-CHECKLIST.md, the automated check that plays it out, and the result. Re-run:
`node logic-test.js` (engine in src/), `python3 build.py && node logic-test.js --built redline-rally.html` (the BUILT page's engine),
`node rules-live.js` (built page, real taps on gear, cards and Go; reads G before and after).
Each logic-test check builds an exact state, acts through the engine (resolveNext / boostChoice / slipChoice / discardChoice), and compares the state after.

Fixed in this audit: Easy rivals held their gear 97% of rounds and sat in gear 1 all race (R76, ai.js lift 0.97 -> 0.25; the test fails on the old code);
Championship and Weather were built but listed as "not built" and untested (now R64, R65); starting upgrades setup made explicit and tested (R77).
Result: src 77/77, built 77/77, live 8/8.

| Rule | Text | Check | Result |
|---|---|---|---|
| 1 | [CORE] Each car's deck: 12 speed cards, three each of 1, 2, 3, 4. | logic-test R1 | PASS |
| 2 | [CORE] The deck also holds 3 stress cards. | logic-test R2 | PASS |
| 3 | [CORE] The engine starts with 6 heat; no heat card is in deck, hand or discard at the start. | logic-test R3 + rules-live | PASS |
| 4 | [CORE] Everyone draws a hand of 7. | logic-test R4 + rules-live | PASS |
| 5 | [CORE] Every car starts in gear 1. | logic-test R5 + rules-live | PASS |
| 6 | [CORE] 2 to 6 cars; a space holds at most 2 cars. | logic-test R6 | PASS |
| 7 | [CORE] Grid: the pole car is in front; at most 2 cars per row. | logic-test R7 | PASS |
| 7b | [CORE]  Starting upgrades On: each deck also holds the 3 basic upgrade cards Speed 0, Speed 5 and 1 Heat card, as in  | logic-test R77 | PASS |
| 8 | [CORE] You may stay in your gear or move one gear up or down for free. | logic-test R8 + rules-live | PASS |
| 9 | [CORE] Moving two gears costs 1 heat, paid from the engine to the discard pile. | logic-test R9 | PASS |
| 10 | [CORE] A two-gear shift is not allowed with an empty engine. | logic-test R10 | PASS |
| 11 | [CORE] Gears run 1 to 4 only; no shift of 3, no gear 0 or 5. | logic-test R11 | PASS |
| 12 | [CORE] Gear N means you play exactly N cards. | logic-test R12 + rules-live | PASS |
| 13 | [CORE] Heat cards cannot be played. | logic-test R13 + rules-live | PASS |
| 14 | [CORE] Played cards go to the discard pile. | logic-test R14 | PASS |
| 15 | [CORE] Speed = the sum of the played speed cards. | logic-test R15 + rules-live | PASS |
| 16 | [CORE] A stress card: flip the deck until a speed card shows; its value counts; the flipped cards go to the discard p | logic-test R16 | PASS |
| 17 | [CORE] If the deck runs out while flipping, the discard pile is shuffled into a new deck. | logic-test R17 | PASS |
| 18b | [CORE] Boost is decided in the react step, after the cards are revealed. | logic-test R74 | PASS |
| 18 | [CORE] Boost costs 1 heat and needs at least 1 heat in the engine. | logic-test R18 | PASS |
| 19 | [CORE] Boost: flip until a speed card shows and add its value to the speed. | logic-test R19 | PASS |
| 20 | [CORE] The boost value counts as speed for corner checks. | logic-test R20 | PASS |
| 21 | [CORE] Cards played this turn are not shuffled back into the deck while flipping for boost. | logic-test R21 | PASS |
| 22 | [CORE] Gear 1: move up to 3 heat cards from hand back into the engine. | logic-test R22 | PASS |
| 23 | [CORE] Gear 2: move 1 heat card from hand to the engine. | logic-test R23 + rules-live | PASS |
| 24 | [CORE] Gears 3 and 4: no cooldown. | logic-test R24 | PASS |
| 25 | [CORE] Cooldown only takes heat cards out of the hand. | logic-test R25 | PASS |
| 26 | [CORE] The last car to move gets +1 speed. It is optional: the car skips it when it would cost more corner heat. | logic-test R26 | PASS |
| 27 | [CORE] The last car to move gets +1 cooldown, also in gears 3 and 4. | logic-test R27 | PASS |
| 28 | [CORE] With fewer than 5 cars only the last car gets it; with 5 or more, the last two. | logic-test R28 | PASS |
| 29 | [CORE] The adrenaline +1 counts as speed for corner checks. | logic-test R29 | PASS |
| 30 | [CORE] Cars that are not last get nothing. | logic-test R30 | PASS |
| 31 | [CORE] Ending directly behind another car offers 2 more spaces. | logic-test R31 | PASS |
| 32 | [CORE] Ending in the same space as another car offers it too. | logic-test R32 | PASS |
| 33 | [CORE] No offer when no car is on the same or the next space. | logic-test R33 | PASS |
| 34 | [CORE] It is optional; declining leaves the car where it landed. | logic-test R34 | PASS |
| 35 | [CORE] Taking it moves exactly 2 spaces. | logic-test R35 | PASS |
| 36 | [CORE] It does not add to speed for corners. | logic-test R36 | PASS |
| 37 | [CORE] It cannot carry a car across the finish line. | logic-test R37 | PASS |
| 38 | [CORE] A space never holds more than 2 cars after slipstream. | logic-test R38 | PASS |
| 39 | [CORE] A car moves its speed in spaces. | logic-test R39 + rules-live | PASS |
| 40 | [CORE] If the target space is full the car stops on the first free space behind it. | logic-test R40 | PASS |
| 41 | [CORE] Cars resolve leader first, last car last. | logic-test R41 | PASS |
| 42 | [CORE] Speed at or under the corner limit costs nothing. | logic-test R42 | PASS |
| 43 | [CORE] Speed over the limit: pay heat equal to the excess. | logic-test R43 | PASS |
| 44 | [CORE] Crossing several corners in one move: each is paid separately with the same speed. | logic-test R44 | PASS |
| 45 | [CORE] Paying exactly all the engine's heat is allowed. | logic-test R45 | PASS |
| 46 | [CORE] Not enough heat: spin out. The car stops on the first free space behind the corner line. | logic-test R46 | PASS |
| 47 | [CORE] Spin out puts the car in gear 1. | logic-test R47 | PASS |
| 48 | [CORE] Spin out in gear 1 or 2: 1 stress card goes to the hand. | logic-test R48 | PASS |
| 49 | [CORE] Spin out in gear 3 or 4: 2 stress cards go to the hand. | logic-test R49 | PASS |
| 50 | [CORE] Spin out pays all the heat left in the engine. | logic-test R50 | PASS |
| 51 | [CORE] Corners are ignored once the car is past the finish line. | logic-test R51 | PASS |
| 52 | [CORE] A corner crossed by slipstream still counts and uses the speed without the +2. | logic-test R52 | PASS |
| 53 | [CORE] After moving, draw back to 7 cards. | logic-test R53 + rules-live | PASS |
| 54 | [CORE] Right after moving you may discard non-heat, non-stress cards. | logic-test R54 | PASS |
| 55 | [CORE] Heat and stress cards cannot be discarded this way. | logic-test R55 | PASS |
| 56 | [CORE] Empty deck: the discard pile is shuffled to make a new deck. | logic-test R56 | PASS |
| 57 | [CORE] Too few playable cards for the gear: play what you have, heat cards from the hand fill the rest and go to the  | logic-test R57 | PASS |
| 58 | [CORE] The finish line is crossed after laps x track length spaces. | logic-test R58 | PASS |
| 59 | [CORE] A car that has finished does not play again. | logic-test R59 | PASS |
| 60 | [CORE] The race goes on until every car has finished. When no human is still racing, the computer cars run out the ra | logic-test R60 | PASS |
| 61 | [CORE] Several cars finishing in the same round: the one furthest past the line wins, then second furthest, and so on | logic-test R61 | PASS |
| 62 | [CORE] While the race runs, cars still racing rank behind the finishers by distance. | logic-test R62 | PASS |
| 63 | [CORE] Equal distance: the car that arrived first on that space ranks higher [EXT tie rule]. | logic-test R63 | PASS |
| 64 | [EXT] Championship. House values. | logic-test R64 | PASS |
| 65 | [EXT] Weather: Rain = corner limits -1, never below 2; Heatwave = 1 engine heat starts in the discard; Tailwind = sl | logic-test R65 | PASS |
| 66 | [EXT] Legends: automated cars with no hand or heat; each turn a Legend plays the next card of its pace deck, brakes  | logic-test R66 | PASS |
| 67 | [EXT] Garage upgrades: a face-up market of 6 from a pile of 2 copies of each of the 6 upgrade types; the back of the | logic-test R67 | PASS |
| 68 | [CORE] Finishers leave the track at the end of the round they cross: they no longer fill a space or offer slipstream. | logic-test R68 | PASS |
| 69 | [CORE] Simultaneous planning: every car shifts and commits its cards face down at the same time, before any car moves | logic-test R69 | PASS |
| 70 | [CORE] Boost is a react choice after a car's own cards are revealed, for computer cars too. | logic-test R70 | PASS |
| 76 | [CORE] Computer cars shift gears like players; an Easy rival may hold its gear some rounds but never sits in gear 1 f | logic-test R76 | PASS |

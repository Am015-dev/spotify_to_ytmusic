# Final Approach: expansion rules (written before any code)

Own words. Player count stays exactly 2 in every box; win, scoring and turn order stay as in the base game unless a row says otherwise.
Sources: printed rule sheets and flight cards as published (BOOK, PHOTO). Years are approximate for x1. Airports P1-P7 and Q1-Q10 are placeholders until named.
Each box gets its own switch, on by default ("Base box only" is one tap). Full item list and states: `coverage.json`.

## x1 Postcard airports (2023-2024): 7 airports, 14 flights
| Base rule | Kind | Change |
|---|---|---|
| Base flight uses a strip from the box | adds | adds 7 airport strips and 14 flights built from base modules |
| Wind is a tail wind | replaces | head wind: the wind ring is set up upside down (P4) |
| Start at 6000 ft with a reroll token | exception | P7 red starts at 5000 ft, so no starting reroll and one round less |
| Engines are mandatory and move the plane | replaces | P5: engine spaces blocked, each player rolls 4 and plays 3, track and altitude each advance 1 at the end of every round, icy-runway brakes used |

Strip spaces (airport included): P1 7, P2 8, P3 8, P4 8, P5 7, P6 6, P7 6. Planes, traffic and turn marks are read space by space from the publisher's printable sheet (22 Dec): `game/src/boxes.js`.
P4 and P5 also appear as Q10 and Q5 in x3: P4 has other planes there (one more at the airport and one space before it), P5 looks the same where it is visible.

- Flight x1 P1 (yellow): ice; ability cards 2
- Flight x1 P1 (black): fuel + ice; ability cards 1
- Flight x1 P2 (yellow): leak; ability cards 2
- Flight x1 P2 (black): real time + leak; ability cards 1
- Flight x1 P3 (yellow): wind + trainee; ability cards 0
- Flight x1 P3 (red): fuel + wind + trainee; ability cards 0
- Flight x1 P4 (red): head wind + ice; ability cards 1
- Flight x1 P4 (black): head wind + ice + fuel + trainee; ability cards 0
- Flight x1 P5 (yellow): ice; engines unusable; ability cards 2
- Flight x1 P5 (black): ice; engines unusable; ability cards 1
- Flight x1 P6 (green): leak; ability cards 0
- Flight x1 P6 (red): fuel; ability cards 1
- Flight x1 P7 (yellow): wind; ability cards 0
- Flight x1 P7 (red): wind, start at 5000; ability cards 2

## x2 Return visits (2024): 4 flights on box strips
| Base rule | Kind | Change |
|---|---|---|
| A flight fixes strip, altitude side, modules and ability count | adds | box strips are reused with other modules and altitude side |
| Planes are only those printed on the strip | adds | set-up may add planes to named spaces |
| Altitude starts at 6000 | exception | one flight starts at 5000 (no starting reroll) |

- Flight x2 Port Alder (red): ice + trainee; ability cards 1
- Flight x2 Foxmere (red): no module; 1 extra plane on space 1; start at 5000; ability cards 1
- Flight x2 Castlemoor (red): fuel + wind; extra plane on spaces 1 and 2; ability cards 1
- Flight x2 Grand Crossing (black): fuel; ability cards 1

## x3 Rough Air (2024): 10 airports, 20 flights
| Base rule | Kind | Change |
|---|---|---|
| Base panel only | adds | set-up with alarms: alarm board beside the panel, the 6 tokens shuffled face down |
| Every action space is usable | exception | alarm symbol on the current space at round start: flip one token; that action is off until reset; a die put on it does nothing |
| A die goes on a panel space | adds | a die of the right colour and number on an open alarm token removes token and die for the round; the action works again |
| No token left to flip | exception | nothing happens |
| Landing conditions | exception | active alarms do not stop a landing |
| Concentration makes coffee | exception | with the concentration alarm no new coffee; held coffee still usable |
| Strategy talk before every round | removes | total trust: if its symbol is on the current space at round end, the next round has no talk, just roll |
| Standard altitude track | replaces | track A, B, C or D replaces it; its symbols switch turbulence or bad visibility on for that round |
| Dice stay as rolled | adds | turbulence: after every die placed on an action, reroll all your remaining dice |
| All 4 dice are rolled at once | replaces | bad visibility: roll only 2, keep 2 aside; after each of your next two placements roll one aside die into your hand, the other keeps its value; never more than 2 to choose from |
| Turbulence and bad visibility separately | combination | both in one round: the 2-dice rule, and each time a new die comes in, roll both held dice |
| Start at 6000 with a reroll token | removes | start at 5000: no starting reroll, one round less |
| Axis and engines are both mandatory | removes | engines out: two face-down tokens block the engine spaces; engines no longer mandatory |
| All 4 dice are placed | exception | engines out: roll 4, place only 3 |
| The engine total moves the plane | replaces | engines out: approach and altitude tracks each advance 1 at the end of every round |
| Normal brakes | replaces | engines out flights use the icy-runway brake board as an emergency brake |
| Gear is deployed to land | removes | stuck gear: 3 face-down tokens block the gear spaces, blue marker stays at 5, gear is not a landing condition, brakes used as normal |
| All alarm tokens are in play | combination | stuck gear: only the two blue-die tokens and the concentration token; other 3 out |
| Tail wind | replaces | head wind: wind module turned the other way, arrows down |
| Planes on the approach strip | replaces | one airport uses penguin tokens instead of plane tokens (same rules) |
| The box flights | adds | 20 new flights on 10 new airports: green 3, yellow 6, red 6, black 5 |
| Rounds with symbols on altitude tracks A to D, and their reroll rows | replaces | which rounds carry turbulence / bad visibility |
| Approach strip contents of the 10 new airports | adds | planes, traffic icons, turns, alarm and total trust symbols |

Alarm reset dice: flaps blue 4, co-pilot radio blue 6, concentration 1 (either), landing gear orange 3, pilot radio orange 5, brakes orange 2.

- Flight x3 Q1 (green): turbulence/visibility track B + fuel; ability cards 1
- Flight x3 Q2 (green): alarms; ability cards 1
- Flight x3 Q3 (green): altitude track A; ability cards 1
- Flight x3 Q4 (yellow): no module icon (total trust is a strip symbol); ability cards 2
- Flight x3 Q5 (yellow): own rule (engines out) + ice; ability cards 2
- Flight x3 Q6 (yellow): own rule (gear stuck) + alarms + fuel; ability cards 1
- Flight x3 Q7 (yellow): track B + start 5000 + trainee; ability cards 0
- Flight x3 Q8 (yellow): track A + leak; ability cards 2
- Flight x3 Q9 (yellow): start 5000 + trainee; ability cards 1
- Flight x3 Q7 (red): track D + start 5000 + fuel + trainee; ability cards 0
- Flight x3 Q2 (red): track C + alarms; ability cards 2
- Flight x3 Q6 (red): own rule + alarms + fuel + wind; ability cards 1
- Flight x3 Q8 (red): track C + leak + real time; ability cards 1
- Flight x3 Q10 (red): own rule (head wind, penguins) + wind + ice; ability cards 1
- Flight x3 Q3 (red): track C + wind; ability cards 1
- Flight x3 Q1 (black): track D + alarms + wind + trainee; ability cards 0
- Flight x3 Q9 (black): start 5000 + fuel + real time; ability cards 1
- Flight x3 Q5 (black): own rule (engines out) + ice; ability cards 1
- Flight x3 Q4 (black): alarms; ability cards 2
- Flight x3 Q10 (black): own rule + fuel + head wind + ice + trainee; ability cards 0

## Combinations
- Any base module can sit on an x1-x3 flight; the flight card says which.
- Turbulence + bad visibility, alarms + concentration, stuck gear + alarms: rows above.
- Start at 5000 combines with trainee, fuel, real time and the lettered tracks as listed per flight.
- The books give no rule for mixing boxes beyond the flight cards.

## What is public for x3, and what is ours (22 Dec)
| Thing | Read from pictures | Ours, because the rest is hidden behind other pieces |
|---|---|---|
| Altitude tracks | A complete (bad visibility at 4000, 3000, 2000, 1000; rerolls at 6000 and 2000); three rows of B, C or D: 5000 turbulence, 3000 both, 2000 bad visibility with a reroll | the other rows of B, C, D |
| Strips Q6 yellow, Q7 yellow, Q7 red | complete | nothing |
| Strips Q1 green, Q2 green, Q3 green, Q4 yellow, Q9 yellow, Q10 red | airport end, flags and tabs as far as visible | the hidden spaces |
| Strips Q5 (both), Q8 yellow | visible end equals the x1 strip of the same airport | rest taken from the x1 strip |
| Strips Q1 black, Q2 red, Q3 red, Q4 black, Q6 red, Q8 red, Q9 black, Q10 black | nothing (back sides) | the whole side |

Our rulings where the book is silent: a die on an alarm token counts as a placed die for turbulence and bad visibility; trainee tokens and the cross-check die cannot reset an alarm;
with both weathers nothing is rolled again once no waiting die is left; a flight with penguins has 6 tokens instead of 12.

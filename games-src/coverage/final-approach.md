# final-approach: what is in, what is missing (made by scripts/coverage.py)

### The base game (2023, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Control panel | 1 | 1 | in: test: rules-test.js colours / values | BOOK |
| Pilot dice (blue) | 4 | 4 | in: test: rules-test.js setup | BOOK |
| Co-pilot dice (orange) | 4 | 4 | in: test: rules-test.js setup | BOOK |
| Player screens (hidden dice) | 2 | 2 | in: test: rules-test.js hidden information; hidden-test.js | BOOK |
| Axis disc | 1 | 1 | in: test: rules-test.js axis | BOOK |
| Aerodynamics markers | 2 | 2 | in: test: rules-test.js engines | BOOK |
| Brake marker | 1 | 1 | in: test: rules-test.js brakes | BOOK |
| Switches (3 gear, 4 flaps, 3 brakes) | 10 | 10 | in: test: rules-test.js landing gear / flaps / brakes | BOOK |
| Coffee tokens | 3 | 3 | in: test: rules-test.js concentration | BOOK |
| Reroll tokens (2 basic + 1 module) | 3 | 3 | in: test: rules-test.js reroll: mastery (3 in total) | LIST |
| Plane tokens | 12 | 12 | in: test: rules-test.js traffic: no plane left | BOOK |
| Traffic die | 1 | 1 | in: test: rules-test.js traffic: dice results | LIST |
| Altitude track, two sides | 1 | 1 | in: test: rules-test.js altitude | LIST |
| Approach strips (11 double-sided; 21 flight sides) | 11 | 11 | in: test: rules-test.js track shapes and totals | LIST |
| Strip sides compared space by space with printed pictures (pad-g, bwr-y) | 2 | 2 | in: every plane, traffic icon and corridor tab is equal | PHOTO |
| Strip sides compared as far as the pictures show them (gcx-g, plm-r, cas-g, sea-r) | 4 | 4 | in: only part of each side is visible in public pictures; every visible space is equal | PHOTO |
| Strip sides with no public picture | 15 | 15 | not public: numbers come from a second-hand digital copy; searched: both rule books, publisher pictures, print sheets, reviews. No contradiction found in the six sides that could be compared | LIST |
| Flight booklets (rules pages) | 2 | 1 | ours: replaced by in-game help cards, coach and tutorial in our own words | BOOK |
| Record of flights landed (tick on the scenario) | 1 | 1 | in: tick in the flight picker; test: boxes-tap.js (won base flight and won box flight, kept apart, after a reload) | BOOK |
| Module: fuel track and marker (start 20) | 1 | 1 | in: test: rules-test.js fuel watch | BOOK |
| Module: fuel leak (uses the fuel track, space blocked) | 1 | 1 | in: test: rules-test.js fuel leak | BOOK |
| Module: tail wind dial and marker | 1 | 1 | in: test: rules-test.js wind (3 tests) | BOOK |
| Module: trainee board | 1 | 1 | in: test: rules-test.js trainee | BOOK |
| Trainee tokens (values 1 to 6) | 6 | 6 | in: test: rules-test.js trainee: six tokens | LIST |
| Module: icy-runway brake board (columns 2,3,4,5) | 1 | 1 | in: test: rules-test.js icy runway (3 tests) | BOOK |
| Module: real-time timer, 60 s (no component) | 1 | 1 | in: test: rules-test.js against the clock | BOOK |
| Approach effect: traffic die icons | 1 | 1 | in: test: rules-test.js traffic | BOOK |
| Approach effect: corridor turns | 1 | 1 | in: test: rules-test.js tabs | BOOK |
| Ability card: Second Look (first player rerolls one die each round) | 1 | 1 | in: test: rules-test.js second look | BOOK |
| Ability card: Flip Side (once per game, turn a die over) | 1 | 1 | in: test: rules-test.js flip side | BOOK |
| Ability card: Twin Thrust (equal engine dice give a reroll) | 1 | 1 | in: test: rules-test.js twin thrust / steady hands | BOOK |
| Ability card: Steady Hands (equal axis dice give a coffee) | 1 | 1 | in: test: rules-test.js twin thrust / steady hands | BOOK |
| Ability card: Cross-Check (gear + flaps die: roll traffic die as extra die) | 1 | 1 | in: test: rules-test.js cross-check | BOOK |
| Ability card: Hand-Over (swap one die each, once a round) | 1 | 1 | in: test: rules-test.js hand-over | BOOK |
| Flight g1 Port Alder (green): modules none; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight g2 Foxmere (green): modules none; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight g3 Seabright (green): modules none; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight g4 Lake Orrin (green): modules fuel; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight g5 Grand Crossing (green): modules trainee; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight g6 Castlemoor (green): modules fuel; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y1 Foxmere (yellow): modules trainee; ability cards 0 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y2 Bowlrock (yellow): modules fuel; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y3 Palmreach (yellow): modules wind; ability cards 1 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y4 Frostmere (yellow): modules ice; ability cards 1 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y5 Castlemoor (yellow): modules leak; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y6 Twin Spires (yellow): modules fuel; ability cards 1 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight y7 Grand Crossing (yellow): modules leak; ability cards 1 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight r1 Cloudspire (red): modules fuel + real time; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight r2 Seabright (red): modules fuel + trainee; ability cards 1 | 1 | 1 | in: corrected by the publisher from the second printing on: fuel module added, one plane less at the airport (ours: 1). The first printing of the flight card shows trainee only. test: boxes-test.js | FORUM |
| Flight r3 Palmreach (red): modules wind + leak; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight r4 Lake Orrin (red): modules leak + ice; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight r5 Bowlrock (red): modules fuel + wind; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight b1 Frostmere (black): modules wind + ice; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight b2 Twin Spires (black): modules fuel + real time; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |
| Flight b3 Cloudspire (black): modules fuel + real time; ability cards 2 | 1 | 1 | in: test: rules-test.js data: module and ability counts | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: axis level, switches unset, blue marker 4/5, orange 8/9, brake left of 2, altitude 6000, traffic planes placed per space |  | in | rules-test.js: setup: starter airport numbers |
| Two players, Pilot blue, Co-pilot orange, win or lose together |  | in | rules-test.js: setup / colours |
| Before each round talk strategy, never dice values; silent after rolling |  | ours: talk is a list of preset phrases (online and computer play) | rules-test.js: briefing: preset phrases |
| Both roll 4 dice behind screens |  | in | rules-test.js: setup: dice are rolled only when both crew are ready |
| Reroll token on the altitude row goes to supply; spend any time, each player rerolls any unplaced dice once |  | in | rules-test.js: reroll (4 tests) |
| Alternate one die at a time; first player given by the altitude row |  | in | rules-test.js: turns |
| Colour and number limits of each space; one die per space |  | in | rules-test.js: colours / values / refusals |
| Axis and engines mandatory every round, else loss |  | in | rules-test.js: axis: both axis and both engine dice |
| Axis turns by the difference toward the higher die, never resets |  | in | rules-test.js: axis (2 tests) |
| Axis reaching the X (3) is a spin: loss |  | in | rules-test.js: axis: a total tilt of 3 |
| Engines: below blue 0, between 1, above orange 2 spaces |  | in | rules-test.js: engines: 0 / 1 / 2 spaces |
| Leaving a space with planes is a collision (arriving is not) |  | in | rules-test.js: approach: leaving a space |
| Advancing past the airport is an overshoot |  | in | rules-test.js: approach: moving past the airport |
| Radio: pilot 1 space, co-pilot 2; die value counts from current space, remove one plane; no plane no effect |  | in | rules-test.js: radio (2 tests) |
| Landing gear: pilot, 1/2 3/4 5/6 any order; blue marker +1 first time only |  | in | rules-test.js: landing gear |
| Flaps: co-pilot, 1/2 2/3 4/5 5/6 in order; orange marker +1 |  | in | rules-test.js: flaps |
| Concentration: any die, gain coffee, maximum 3 |  | in | rules-test.js: concentration |
| Coffee: +1 or -1 per token, stays 1..6, either player, tokens carry over |  | in | rules-test.js: coffee (2 tests) |
| Brakes: pilot, exactly 2 then 4 then 6; marker moves; matter only in last round |  | in | rules-test.js: brakes |
| End of round: altitude down one, dice back, 7 rounds |  | in | rules-test.js: altitude / end of round |
| Airport reached early: holding pattern, engines must advance 0 |  | in | rules-test.js: approach: overshoot; reaching it early |
| Last altitude row without being at the airport: crash |  | in | rules-test.js: end of round: crash short |
| Last round: engine total compared with brakes when the second engine die lands; brakes at least 2 |  | in: we accept speed equal to the last brake number (marker stands past it) | rules-test.js: final round (3 tests) |
| Win: no planes on track, all gear and flaps green, axis level, speed below brake marker |  | in | rules-test.js: landing: all of A/B/C/D |
| Choose a flight; use its strip, its modules, and the given number of ability cards chosen freely |  | in | rules-test.js: ability cards in newGame; data |
| Traffic die: roll once per icon on the current space at round start; plane placed that many spaces ahead (own = 1), clamped to the airport; no roll for spaces flown through; none if supply empty |  | in | rules-test.js: traffic (2 tests) |
| Turns: leaving a marked space needs the axis in a shown position (both spaces of a double step); not checked at 0 |  | in | rules-test.js: tabs (2 tests) |
| Fuel: start 20, a die on the space burns its value, unused round burns 6, running out loses (also in last round) |  | in | rules-test.js: fuel watch |
| Fuel leak: no fuel space; burn engine difference + 1 |  | in | rules-test.js: fuel leak |
| Wind: modifier added to engine total every round; after the axis step the marker turns as far as the axis is off level |  | in: printed ring values and start not compared with the component | rules-test.js: wind (3 tests) |
| Trainee: die of own colour, value different from next token; token placed like a die (not on concentration, no coffee); all six before the end |  | in | rules-test.js: trainee (3 tests) |
| Icy runway: both spaces of the next column with that number in one round; lone die lost; marker past 5 needed; speed below marker |  | in | rules-test.js: icy runway (3 tests) |
| Real time: 60 s from rolling; unplaced dice ignored; missing axis/engine loses |  | in: our timer pauses on hand-over screens and computer turns | rules-test.js: against the clock |
| Ability Second Look, Flip Side, Twin Thrust, Steady Hands, Cross-Check, Hand-Over effects |  | in | rules-test.js: six ability tests |
| A die with no legal space (books silent) |  | ours: our ruling: thrown away as the turn | rules-test.js: no legal place |
| Player count: exactly 2; no solo mode in the box |  | ours: we add a computer crew mate (easy, normal, hard), pass-the-device and online play | logic-test.js |

### Postcard Airports (2023, off by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Printable promo airport strips (double-sided) | 7 | 7 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P1 (yellow): ice; ability cards 2 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P1 (black): fuel + ice; ability cards 1 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P2 (yellow): leak; ability cards 2 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P2 (black): real time + leak; ability cards 1 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P3 (yellow): wind + trainee; ability cards 0 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P3 (red): fuel + wind + trainee; ability cards 0 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P4 (red): head wind + ice; ability cards 1 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P4 (black): head wind + ice + fuel + trainee; ability cards 0 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P5 (yellow): ice; engines unusable; ability cards 2 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P5 (black): ice; engines unusable; ability cards 1 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P6 (green): leak; ability cards 0 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P6 (red): fuel; ability cards 1 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P7 (yellow): wind; ability cards 0 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |
| Flight x1 P7 (red): wind, start at 5000; ability cards 2 | 1 | 1 | in: read space by space from the printable sheet; test: boxes-test.js | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base flight uses a strip from the box | adds: adds 7 airport strips and 14 flights built from base modules | in | boxes-test.js x1: 7 airports, 14 flights |
| Wind is a tail wind | replaces: head wind: the wind ring is set up upside down (P4) | in | boxes-test.js x1 head wind |
| Start at 6000 ft with a reroll token | exception: P7 red starts at 5000 ft, so no starting reroll and one round less | in | boxes-test.js x1 start at 5000 |
| Engines are mandatory and move the plane | replaces: P5: engine spaces blocked, each player rolls 4 and plays 3, track and altitude each advance 1 at the end of every round, icy-runway brakes used | in | boxes-test.js x1 engines out (4 tests) |

### Return Visits (2024, off by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Remix flights on box strips | 4 | 4 | in: test: boxes-test.js x2: four flights | PHOTO |
| Flight x2 Port Alder (red): ice + trainee; ability cards 1 | 1 | 1 | in: test: boxes-test.js x2: four flights | PHOTO |
| Flight x2 Foxmere (red): no module; 1 extra plane on space 1; start at 5000; ability cards 1 | 1 | 1 | in: test: boxes-test.js x2: four flights | PHOTO |
| Flight x2 Castlemoor (red): fuel + wind; extra plane on spaces 1 and 2; ability cards 1 | 1 | 1 | in: test: boxes-test.js x2: four flights | PHOTO |
| Flight x2 Grand Crossing (black): fuel; ability cards 1 | 1 | 1 | in: test: boxes-test.js x2: four flights | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| A flight fixes strip, altitude side, modules and ability count | adds: box strips are reused with other modules and altitude side | in | boxes-test.js x2: four flights |
| Planes are only those printed on the strip | adds: set-up may add planes to named spaces | in | boxes-test.js x2: extra planes |
| Altitude starts at 6000 | exception: one flight starts at 5000 (no starting reroll) | in | boxes-test.js x2: a start at 5000 feet |

### Rough Air (2024, off by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Approach strips (double-sided) | 10 | 10 | ours: 10 double-sided strips are in. 3 sides are read complete from public pictures, 6 as far as visible, 2 equal the x1 strip of the same airport; the hidden spaces and the other sides are our own design, because no public picture shows them (list in EXPANSION-RULES.md). test: boxes-test.js x3: the strips | BOOK |
| Altitude tracks A to D (2 double-sided strips) | 2 | 2 | ours: track A is complete from a picture; of B, C and D three rows are pictured in the book, the other rows are ours: not public. test: boxes-test.js | BOOK |
| Alarm board | 1 | 1 | in: test: boxes-tap.js x3cg | BOOK |
| Alarm token: flaps (reset with a blue 4) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Alarm token: co-pilot radio (reset with a blue 6) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Alarm token: concentration (reset with a 1, either colour) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Alarm token: landing gear (reset with an orange 3) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Alarm token: brakes (reset with an orange 2) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Alarm token: pilot radio (reset with an orange 5) | 1 | 1 | in: test: boxes-test.js x3 alarms: the right number and colour | BOOK |
| Penguin tokens (stand in for planes) | 6 | 6 | in: test: boxes-test.js x3 head wind and penguins | BOOK |
| Spare switches | 2 | 2 | ours: spare parts for lost switches: nothing gets lost on a screen | BOOK |
| New special ability cards | 0 | 0 | in: none in this box; the base six are reused | BOOK |
| Module: alarms | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: turbulence | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: bad visibility | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: turbulence + bad visibility together | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: total trust | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: engines out (glide) | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: landing gear stuck | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: head wind | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: penguins on the strip | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Module: start at 5000 ft | 1 | 1 | in: test: boxes-test.js x3 | PHOTO |
| Flight x3 Q1 (green): turbulence/visibility track B + fuel; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q2 (green): alarms; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q3 (green): altitude track A; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q4 (yellow): no module icon (total trust is a strip symbol); ability cards 2 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q5 (yellow): own rule (engines out) + ice; ability cards 2 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip taken from the x1 strip of the same airport. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q6 (yellow): own rule (gear stuck) + alarms + fuel; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip read complete from a picture. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q7 (yellow): track B + start 5000 + trainee; ability cards 0 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip read complete from a picture. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q8 (yellow): track A + leak; ability cards 2 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip taken from the x1 strip of the same airport. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q9 (yellow): start 5000 + trainee; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q7 (red): track D + start 5000 + fuel + trainee; ability cards 0 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip read complete from a picture. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q2 (red): track C + alarms; ability cards 2 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q6 (red): own rule + alarms + fuel + wind; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q8 (red): track C + leak + real time; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q10 (red): own rule (head wind, penguins) + wind + ice; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip as far as visible, hidden spaces ours. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q3 (red): track C + wind; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q1 (black): track D + alarms + wind + trainee; ability cards 0 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q9 (black): start 5000 + fuel + real time; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q5 (black): own rule (engines out) + ice; ability cards 1 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip taken from the x1 strip of the same airport. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q4 (black): alarms; ability cards 2 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |
| Flight x3 Q10 (black): own rule + fuel + head wind + ice + trainee; ability cards 0 | 1 | 1 | in: card (modules, abilities, colour) as printed; strip side is our own design, not public. test: boxes-test.js x3: 20 flights | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base panel only | adds: set-up with alarms: alarm board beside the panel, the 6 tokens shuffled face down | in | boxes-test.js x3 alarms: six tokens |
| Every action space is usable | exception: alarm symbol on the current space at round start: flip one token; that action is off until reset; a die put on it does nothing | in | boxes-test.js x3 alarms: a bell on my space + a die on a stopped system |
| A die goes on a panel space | adds: a die of the right colour and number on an open alarm token removes token and die for the round; the action works again | in | boxes-test.js x3 alarms: the right number and colour |
| No token left to flip | exception: nothing happens | in | boxes-test.js x3 alarms: a bell on my space |
| Landing conditions | exception: active alarms do not stop a landing | in | boxes-test.js x3 alarms: an open alarm does not stop a landing |
| Concentration makes coffee | exception: with the concentration alarm no new coffee; held coffee still usable | in | boxes-test.js x3 alarms + concentration |
| Strategy talk before every round | removes: total trust: if its symbol is on the current space at round end, the next round has no talk, just roll | in | boxes-test.js x3 total trust |
| Standard altitude track | replaces: track A, B, C or D replaces it; its symbols switch turbulence or bad visibility on for that round | in | boxes-test.js x3 lettered altitude tracks |
| Dice stay as rolled | adds: turbulence: after every die placed on an action, reroll all your remaining dice | in | boxes-test.js x3 turbulence |
| All 4 dice are rolled at once | replaces: bad visibility: roll only 2, keep 2 aside; after each of your next two placements roll one aside die into your hand, the other keeps its value; never more than 2 to choose from | in | boxes-test.js x3 bad visibility |
| Turbulence and bad visibility separately | combination: both in one round: the 2-dice rule, and each time a new die comes in, roll both held dice | in | boxes-test.js x3 both together |
| Start at 6000 with a reroll token | removes: start at 5000: no starting reroll, one round less | in | boxes-test.js x3 start at 5000 |
| Axis and engines are both mandatory | removes: engines out: two face-down tokens block the engine spaces; engines no longer mandatory | in | boxes-test.js x3 engines out |
| All 4 dice are placed | exception: engines out: roll 4, place only 3 | in | boxes-test.js x3 engines out |
| The engine total moves the plane | replaces: engines out: approach and altitude tracks each advance 1 at the end of every round | in | boxes-test.js x3 engines out |
| Normal brakes | replaces: engines out flights use the icy-runway brake board as an emergency brake | in | boxes-test.js x3 engines out |
| Gear is deployed to land | removes: stuck gear: 3 face-down tokens block the gear spaces, blue marker stays at 5, gear is not a landing condition, brakes used as normal | in | boxes-test.js x3 stuck gear |
| All alarm tokens are in play | combination: stuck gear: only the two blue-die tokens and the concentration token; other 3 out | in | boxes-test.js x3 stuck gear + alarms |
| Tail wind | replaces: head wind: wind module turned the other way, arrows down | in | boxes-test.js x3 head wind and penguins |
| Planes on the approach strip | replaces: one airport uses penguin tokens instead of plane tokens (same rules) | in | boxes-test.js x3 head wind and penguins |
| The box flights | adds: 20 new flights on 10 new airports: green 3, yellow 6, red 6, black 5 | in | boxes-test.js x3: 20 flights |
| Rounds with symbols on altitude tracks A to D, and their reroll rows | replaces: which rounds carry turbulence / bad visibility | ours: A and three rows of B to D as pictured; the other rows are ours, because no public picture shows them (searched: rules PDF, publisher pictures, reviews) | boxes-test.js x3: the strips and the altitude track |
| Approach strip contents of the 10 new airports | adds: planes, traffic icons, turns, alarm and total trust symbols | ours: 3 sides complete, 6 in part, 2 from x1; the rest is ours, because no public picture shows it (searched: rules PDF, publisher pictures, reviews) | boxes-test.js x3: the strips |

# Playbot report

Run 2026-12-19 UTC on local builds of origin d565cde0 (game workers' later edits not included). gloamwar, redline-rally, shipwreck-isle: 200 random moves for (a)-(c), up to 40 strategy games, cap 400 bot moves, 420 s budget each. The other 28 games: no RULES-CHECKLIST.json yet, so they use generic winner/score guesses, 6 strategy games, cap 300, 45 s budget: treat their (d) and no-winner columns as LOW CONFIDENCE until each gets a playbot config; forced %, move errors, stalls and page exceptions are real. redline-rally and shipwreck-isle spent the whole budget on (a)-(c) (about 2 min per full game in the browser), so (d) did not run for them: they need a longer run (--budget 3600).

Checks per game: (a) bot turns with <=1 legal choice (limit 20%), (b) stalls, move errors, page exceptions, reached a winner, (c) RULES-CHECKLIST.json predicates, (d) greedy (1-ply lookahead on score) vs random on paired seeds: greedy better in >=65% of pairs, leader changes, winner varies. NO-STRATEGY = greedy==random, the leader never changed, or the same winner every game.

## Ranking (most failures first)

| # | game | fails | forced % | zero % | moves / finished | greedy>random | NO-STRATEGY | failures |
|---|---|---|---|---|---|---|---|---|
| 1 | gloamwar | 8 | 0 | 0 | 200 / 0 | 0% (0-0-21 of 21; wins g0/r0) | YES | b: 28 stall(s); b: 692 accepted move(s) changed nothing; b: 2 move error(s); b: 552 page exception(s); b: no game reached a winner within 400 bot moves; c: 1 rule(s) fail; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 2 | emberclimb | 5 | 19 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 7 stall(s); b: 4 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 3 | eternal-decks | 5 | 1 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 15 stall(s); b: 5 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 4 | meadowfold | 5 | 15 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 11 stall(s); b: 187 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 5 | onyx-atelier | 5 | 3 | 0 | 200 / 0 | 0% (0-1-2 of 3; wins g0/r1) | YES | b: 3 stall(s); b: 237 move error(s); b: 1 page exception(s); d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 6 | rampart-and-vine | 5 | 0 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 25 stall(s); b: 213 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 7 | short-fuse | 5 | 0 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 34 stall(s); b: 207 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 8 | tidewake | 5 | 0 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 21 stall(s); b: 262 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 9 | twin-thrones | 5 | 3 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 8 stall(s); b: 6 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 10 | vinegrave | 5 | 0 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 31 stall(s); b: 220 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 11 | wildmark | 5 | 0 | 0 | 200 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 33 stall(s); b: 142 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 12 | cauldron-fair | 4 | 23 | 0 | 35 / 0 | - | - | a: 23% turns forced (>20%); b: 5 stall(s); b: no game reached a winner within 300 bot moves; d: no strategy games played |
| 13 | deep-signal | 4 | 26 | 0 | 200 / 9 | 0% (0-0-3 of 3; wins g0/r0) | YES | a: 26% turns forced (>20%); b: 75 move error(s); d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 14 | doorkick-dungeon | 4 | 0 | 0 | 13 / 1 | 0% (0-0-1 of 1; wins g0/r0) | YES | b: 3 stall(s); b: 3 accepted move(s) changed nothing; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 15 | sands-of-qamar | 4 | 0 | 0 | 200 / 0 | 100% (3-0-0 of 3; wins g0/r0) | YES | b: 30 stall(s); b: 228 move error(s); b: no game reached a winner within 300 bot moves; d: NO-STRATEGY |
| 16 | shipwreck-isle | 4 | 8 | 0 | 38 / 0 | - | - | b: 1 stall(s); b: 11 move error(s); b: no game reached a winner within 400 bot moves; d: no strategy games played |
| 17 | thornbound | 4 | 0 | 0 | 50 / 0 | 0% (0-0-3 of 3; wins g0/r0) | YES | b: 56 stall(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 18 | via-tessera | 4 | 15 | 0 | 200 / 0 | 100% (3-0-0 of 3; wins g0/r0) | YES | b: 24 stall(s); b: 206 move error(s); b: no game reached a winner within 300 bot moves; d: NO-STRATEGY |
| 19 | wickdeep | 4 | - | - | 0 / 0 | - | - | a: bot never got a legal move; b: 1 move error(s); b: no game reached a winner within 300 bot moves; d: no strategy games played |
| 20 | wildhaven | 4 | 13 | 0 | 200 / 0 | 0% (0-0-1 of 1; wins g0/r0) | YES | b: 2 move error(s); b: no game reached a winner within 300 bot moves; d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 21 | kaiten-kitchen | 3 | 7 | 0 | 14 / 0 | - | - | b: 1 stall(s); b: no game reached a winner within 300 bot moves; d: no strategy games played |
| 22 | nebula-aces | 3 | 11 | 0 | 27 / 0 | - | - | b: 2 stall(s); b: no game reached a winner within 300 bot moves; d: no strategy games played |
| 23 | perch-and-plume | 3 | 27 | 0 | 200 / 1 | 0% (0-1-2 of 3; wins g2/r3) | YES | a: 27% turns forced (>20%); d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 24 | stitchwise | 3 | 29 | 0 | 200 / 4 | 0% (0-0-2 of 2; wins g0/r0) | YES | a: 29% turns forced (>20%); d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 25 | vale-of-banners | 3 | 27 | 0 | 200 / 1 | 100% (1-0-0 of 1; wins g0/r0) | YES | a: 27% turns forced (>20%); b: 3 page exception(s); d: NO-STRATEGY |
| 26 | crown-city-smash | 2 | 13 | 0 | 8 / 0 | - | - | b: no game reached a winner within 300 bot moves; d: no strategy games played |
| 27 | final-approach | 2 | 15 | 0 | 200 / 10 | 0% (0-0-2 of 2; wins g0/r0) | YES | d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 28 | lantern-dive | 2 | 17 | 0 | 200 / 8 | 0% (0-0-3 of 3; wins g3/r3) | YES | d: greedy beats random 0% (<65); d: NO-STRATEGY |
| 29 | sunglaze | 2 | 5 | 0 | 200 / 3 | 33% (1-1-1 of 3; wins g0/r0) | YES | d: greedy beats random 33% (<65); d: NO-STRATEGY |
| 30 | hollowbough | 1 | 7 | 0 | 200 / 2 | 50% (1-0-1 of 2; wins g1/r0) | no | d: greedy beats random 50% (<65) |
| 31 | redline-rally | 1 | 0 | 0 | 144 / 4 | - | - | d: no strategy games played |

## gloamwar

- strategy: 21 pairs (21 games, 21 unfinished); greedy better 0, random better 0, ties 21; winners seen: -; games with a leader change: 0
- seed 1000 move 17: every legal move failed (dead end)
- seed 1001 move 9: every legal move failed (dead end)
- seed 1002 move 16: every legal move failed (dead end)
- seed 1008 move 2: no such legal move
- seed 5011 move 40: no such legal move
- TypeError: Cannot read properties of undefined (reading 'push')
    at performPend (http://127.0.0.1:38185/gloamwar/?dev=1:5188:69)
    at performMove (http://1
- TypeError: Cannot read properties of undefined (reading 'push')
    at performPend (http://127.0.0.1:38185/gloamwar/?dev=1:5188:69)
    at performMove (http://1
- TypeError: Cannot read properties of undefined (reading 'push')
    at performPend (http://127.0.0.1:38185/gloamwar/?dev=1:5188:69)
    at performMove (http://1

| rule | text | applied | fail | result |
|---|---|---|---|---|
| stack-limit-dawn | A region holds at most 10 Dawn army units (regulars + elites; leaders do not count) | 199 | 0 | pass |
| stack-limit-gloam | A region holds at most 10 Gloam army units (regulars + elites; leaders do not count) | 199 | 0 | pass |
| unit-conservation | Every nation's units per type (regular, elite, leader) are conserved across map + reserve + casualties | 199 | 0 | pass |
| taint-range | Taint stays between 0 and 12 | 199 | 0 | pass |
| road-range | The Ashen Road counter stays between -1 (not entered) and 5 | 199 | 0 | pass |
| hand-limit | No hand exceeds 6 cards unless a discard question is pending | 199 | 3 | FAIL {"t":"guide","c":"kestrel"} |
| card-conservation | Cards are neither created nor lost: the set of card ids in decks, hands, table and discard is constant | 199 | 0 | pass |
| one-die-per-action | One move uses at most one action die (same turn) | 196 | 0 | pass |
| lamp-once-per-turn | A side uses at most one Lamp per turn | 199 | 0 | pass |
| lamps-not-created | Lamps are never created: the total Lamp count never rises | 199 | 0 | pass |
| sleeping-not-at-war | A sleeping nation cannot reach At War (step 0) | 199 | 0 | pass |
| politics-one-way | Political steps only move toward war, never back | 199 | 0 | pass |
| awake-stays-awake | An awake nation never falls asleep again | 199 | 0 | pass |
| hunt-allocation | Hunt allocation is between 0 and the number of companions in the company | 7 | 0 | pass |
| no-negative-units | No negative unit counts on the map or in reserve | 199 | 0 | pass |
| casualties-permanent | Casualties never come back from the dead pile | 199 | 0 | pass |
| turn-monotonic | The turn counter never goes back | 199 | 0 | pass |
| win-is-final | Once a side has won, the result never changes | 0 | 0 | not exercised |
| win-ends-play | No move is accepted after the game is won | 0 | 0 | not exercised |
| hunt-box-nonnegative | Hunt-box dice counts are never negative | 199 | 0 | pass |

## emberclimb

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 85 moves
- seed 5000: no legal move and no progress after 117 moves
- seed 5000: no legal move and no progress after 4 moves
- seed 5000 move 4: no such legal move
- seed 5001 move 5: no such legal move
- seed 5002 move 5: no such legal move

## eternal-decks

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 22 moves
- seed 1001: no legal move and no progress after 20 moves
- seed 1002: no legal move and no progress after 19 moves
- seed 5000 move 3: no such legal move
- seed 5000 move 5: no such legal move
- seed 5001 move 3: no such legal move

## meadowfold

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 33: every legal move failed (dead end)
- seed 1001 move 11: every legal move failed (dead end)
- seed 1002 move 47: every legal move failed (dead end)
- seed 1000 move 24: move refused (AI turn or busy)
- seed 1000 move 25: move refused (AI turn or busy)
- seed 1000 move 26: move refused (AI turn or busy)

## onyx-atelier

- strategy: 3 pairs (6 games, 3 unfinished); greedy better 0, random better 1, ties 2; winners seen: 0; games with a leader change: 0
- seed 5000 move 157: every legal move failed (dead end)
- seed 5001 move 34: every legal move failed (dead end)
- seed 5002 move 46: every legal move failed (dead end)
- seed 5000 move 1: illegal move {"t":"take","cells":[21,22,23]}
- seed 5000 move 2: illegal move {"t":"take","cells":[19,24]}
- seed 5000 move 3: illegal move {"t":"take","cells":[1,6]}
- illegal move {"t":"take","cells":[23,24]}

## rampart-and-vine

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 18: every legal move failed (dead end)
- seed 1001 move 12: every legal move failed (dead end)
- seed 1002 move 8: every legal move failed (dead end)
- seed 1000 move 3: AI to move (wait)
- seed 1000 move 4: AI to move (wait)
- seed 1000 move 5: AI to move (wait)

## short-fuse

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 7: every legal move failed (dead end)
- seed 1001 move 7: every legal move failed (dead end)
- seed 1002 move 7: every legal move failed (dead end)
- seed 1000 move 2: not a human seat
- seed 1000 move 3: not a human seat
- seed 1000 move 4: not a human seat

## tidewake

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 13: every legal move failed (dead end)
- seed 1001 move 14: every legal move failed (dead end)
- seed 1002 move 9: every legal move failed (dead end)
- seed 1000 move 4: move rejected
- seed 1000 move 5: move rejected
- seed 1000 move 6: move rejected

## twin-thrones

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 70 moves
- seed 1001: no legal move and no progress after 70 moves
- seed 5000: no legal move and no progress after 69 moves
- seed 5000 move 10: no such legal move
- seed 5000 move 21: no such legal move
- seed 5001 move 13: no such legal move

## vinegrave

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 7: every legal move failed (dead end)
- seed 1001 move 8: every legal move failed (dead end)
- seed 1002 move 7: every legal move failed (dead end)
- seed 1000 move 2: rival is to move; wait for it
- seed 1000 move 3: rival is to move; wait for it
- seed 1000 move 4: rival is to move; wait for it

## wildmark

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000 move 8: every legal move failed (dead end)
- seed 1001 move 7: every legal move failed (dead end)
- seed 1002 move 7: every legal move failed (dead end)
- seed 1000 move 4: rival is to move; wait for it
- seed 1000 move 5: rival is to move; wait for it
- seed 1000 move 6: rival is to move; wait for it

## cauldron-fair

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 3 moves
- seed 1001: no legal move and no progress after 5 moves
- seed 1002: no legal move and no progress after 9 moves

## deep-signal

- strategy: 3 pairs (6 games, 0 unfinished); greedy better 0, random better 0, ties 3; winners seen: null; games with a leader change: 0
- seed 1000 move 5: move refused
- seed 1000 move 9: move refused
- seed 1001 move 6: move refused

## doorkick-dungeon

- strategy: 1 pairs (2 games, 2 unfinished); greedy better 0, random better 0, ties 1; winners seen: -; games with a leader change: 0
- seed 1001: no legal move and no progress after 8 moves
- seed 1002: no legal move and no progress after 0 moves
- seed 5000: no legal move and no progress after 23 moves

## sands-of-qamar

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 3, random better 0, ties 0; winners seen: -; games with a leader change: 0
- seed 1000 move 7: every legal move failed (dead end)
- seed 1001 move 6: every legal move failed (dead end)
- seed 1002 move 14: every legal move failed (dead end)
- seed 1000 move 1: AI to move (wait)
- seed 1000 move 2: AI to move (wait)
- seed 1000 move 3: AI to move (wait)

## shipwreck-isle

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0
- decisions answered by clicking buttons (not exposed through GXDEV_ACT legal/move): 44 (Skip x4, Start day ▶ x31, Continue ▶ x7, Keep the roll x1, Keep itThe card goes int x1)
- seed 1000: no legal move and no progress after 20 moves
- seed 1000 move 1: not enough resources: it needs 1 fur and you have 3 wood, 0 fur free
- seed 1000 move 4: not enough resources: it needs 1 fur and you have 3 wood, 0 fur free
- seed 1000 move 5: not enough resources: it needs 1 fur and you have 3 wood, 0 fur free

| rule | text | applied | fail | result |
|---|---|---|---|---|
| placement-free | Placing a pawn costs no resources (actions resolve later) | 27 | 0 | pass |
| placement-same-round | Placing a pawn does not advance the round | 27 | 0 | pass |
| plan-phase-only | Pawns are placed only in the planning phase | 27 | 0 | pass |
| pawn-once | A pawn is placed on one action per round | 27 | 0 | pass |
| pawn-lands | The placed pawn is on the chosen action afterwards | 27 | 0 | pass |
| living-pawn | Only a living character's pawns are placed | 27 | 0 | pass |
| morale-range | Morale stays between -3 and +3 | 27 | 0 | pass |
| no-negative-wounds | Wounds are never negative | 27 | 0 | pass |
| no-negative-resources | Food and wood are never negative | 27 | 0 | pass |
| rounds-fixed | The scenario length never changes | 27 | 0 | pass |
| weapon-nonnegative | Weapon level is never negative | 27 | 0 | pass |
| roof-pal-max | Roof and palisade are at most 4 | 27 | 0 | pass |
| explore-unexplored | Explore only targets an unexplored island place | 13 | 0 | pass |
| shelter-once | A shelter is built once | 2 | 0 | pass |
| invention-not-owned | An invention already built cannot be built again | 5 | 0 | pass |
| hunt-needs-beast | Hunting needs a beast card in the hunting deck | 0 | 0 | not exercised |
| camp-stays | Placing a pawn never moves the camp | 27 | 0 | pass |
| tiles-not-drawn | Placing a pawn draws no island tiles | 27 | 0 | pass |
| death-ends-game | A dead character ends the game | 0 | 0 | not exercised |
| over-no-moves | No pawn is placed after the game is over | 0 | 0 | not exercised |

## thornbound

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 0, random better 0, ties 3; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 1 moves
- seed 1001: no legal move and no progress after 1 moves
- seed 1002: no legal move and no progress after 1 moves

## via-tessera

- strategy: 3 pairs (6 games, 6 unfinished); greedy better 3, random better 0, ties 0; winners seen: -; games with a leader change: 0
- seed 1000 move 10: every legal move failed (dead end)
- seed 1001 move 13: every legal move failed (dead end)
- seed 1002 move 9: every legal move failed (dead end)
- seed 1000 move 4: AI to move (wait)
- seed 1000 move 5: AI to move (wait)
- seed 1000 move 6: AI to move (wait)

## wickdeep

- runner: page.evaluate: Error: no game running

## wildhaven

- strategy: 1 pairs (2 games, 2 unfinished); greedy better 0, random better 0, ties 1; winners seen: -; games with a leader change: 0
- seed 1000 move 124: no such legal move
- seed 1000 move 149: no such legal move

## kaiten-kitchen

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 10 moves

## nebula-aces

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0
- seed 1000: no legal move and no progress after 10 moves
- seed 1001: no legal move and no progress after 10 moves

## perch-and-plume

- strategy: 3 pairs (6 games, 1 unfinished); greedy better 0, random better 1, ties 2; winners seen: 0; games with a leader change: 0

## stitchwise

- strategy: 2 pairs (4 games, 1 unfinished); greedy better 0, random better 0, ties 2; winners seen: null; games with a leader change: 0

## vale-of-banners

- strategy: 1 pairs (2 games, 1 unfinished); greedy better 1, random better 0, ties 0; winners seen: 1; games with a leader change: 1
- TypeError: Cannot read properties of undefined (reading 'name')
    at showResult (http://127.0.0.1:45547/vale-of-banners/?dev=1:5421:341)
    at showResult (ht
- TypeError: Cannot read properties of undefined (reading 'name')
    at showResult (http://127.0.0.1:45547/vale-of-banners/?dev=1:5421:341)
    at showResult (ht
- TypeError: Cannot read properties of undefined (reading 'name')
    at showResult (http://127.0.0.1:45547/vale-of-banners/?dev=1:5421:341)
    at showResult (ht

## crown-city-smash

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0

## final-approach

- strategy: 2 pairs (4 games, 1 unfinished); greedy better 0, random better 0, ties 2; winners seen: null; games with a leader change: 0

## lantern-dive

- strategy: 3 pairs (6 games, 0 unfinished); greedy better 0, random better 0, ties 3; winners seen: 0; games with a leader change: 0

## sunglaze

- strategy: 3 pairs (6 games, 0 unfinished); greedy better 1, random better 1, ties 1; winners seen: Tamsin, Coral; games with a leader change: 5

## hollowbough

- strategy: 2 pairs (4 games, 2 unfinished); greedy better 1, random better 0, ties 1; winners seen: 1, 0; games with a leader change: 1

## redline-rally

- strategy: 0 pairs (0 games, 0 unfinished); greedy better 0, random better 0, ties 0; winners seen: -; games with a leader change: 0
- decisions answered by clicking buttons (not exposed through GXDEV_ACT legal/move): 205 (No boost x17, Keep all x136, Boost -1 heat (spins you x29, Boost -1 heat (risky) x23)

| rule | text | applied | fail | result |
|---|---|---|---|---|
| gear-range | Gear is 1 to 4 | 144 | 0 | pass |
| shift-max-2 | A car shifts at most 2 gears per round | 144 | 0 | pass |
| double-shift-heat | Shifting 2 gears costs 1 heat, so it needs a heat card in the engine | 144 | 0 | pass |
| cards-equal-gear | Play as many cards as the gear (fewer only if the hand has no other playable cards) | 144 | 0 | pass |
| heat-not-playable | Heat cards cannot be played as speed cards | 144 | 0 | pass |
| boost-costs-heat | Boost and a double shift are paid from the engine; the plan never costs more heat than the engine holds | 144 | 0 | pass |
| hand-size | The hand holds at most 7 cards when planning | 144 | 0 | pass |
| plan-phase-only | Plans are made only in the planning phase | 144 | 0 | pass |
| plan-once | A car plans once per round | 144 | 0 | pass |
| finished-no-plan | A finished car does not plan | 144 | 0 | pass |
| engine-nonnegative | Engine heat is never negative | 144 | 0 | pass |
| no-reversing | Cars never move backwards | 144 | 0 | pass |
| two-per-space | At most 2 racing cars share a space | 144 | 0 | pass |
| played-from-hand | Played cards come from the hand | 144 | 0 | pass |
| card-conservation | Planning neither creates nor destroys the car's cards | 144 | 0 | pass |
| round-monotonic | The round counter never goes back | 144 | 0 | pass |
| laps-fixed | The number of laps never changes during a race | 144 | 0 | pass |
| over-is-final | Once the race is over it stays over | 0 | 0 | not exercised |
| rank-complete | A finished race ranks every car | 0 | 0 | not exercised |

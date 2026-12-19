# Playbot report

Run 2026-12-19T23:31 UTC; 200 random moves per game for (a)-(c), 40 games for (d), cap 400 bot moves per game, 240 s budget per game.

Checks per game: (a) bot turns with <=1 legal choice (limit 20%), (b) stalls, move errors, page exceptions, reached a winner, (c) RULES-CHECKLIST.json predicates, (d) greedy (1-ply lookahead on score) vs random on paired seeds: greedy better in >=65% of pairs, leader changes, winner varies. NO-STRATEGY = greedy==random, the leader never changed, or the same winner every game.

## Ranking (most failures first)

| # | game | fails | forced % | zero % | moves / finished | greedy>random | NO-STRATEGY | failures |
|---|---|---|---|---|---|---|---|---|
| 1 | shipwreck-isle | 0 | 17 | 0 | 200 / 2 | 67% (2-1-0 of 3; wins g1/r0) | no | PASS |

## shipwreck-isle

- strategy: 3 pairs (6 games, 2 unfinished); greedy better 2, random better 1, ties 0; winners seen: island-lost, island-won; games with a leader change: 0
- decisions answered by clicking buttons (not exposed through GXDEV_ACT legal/move): 86 (Start day ▶ x86)

| rule | text | applied | fail | result |
|---|---|---|---|---|
| placement-free | Placing a pawn costs no resources (actions resolve later) | 109 | 0 | pass |
| placement-same-round | Placing a pawn does not advance the round | 109 | 0 | pass |
| plan-phase-only | Pawns are placed only in the planning phase | 109 | 0 | pass |
| pawn-once | A pawn is placed on one action per round | 109 | 0 | pass |
| pawn-lands | The placed pawn is on the chosen action afterwards | 109 | 0 | pass |
| living-pawn | Only a living character's pawns are placed | 109 | 0 | pass |
| morale-range | Morale stays between -3 and +3 | 200 | 0 | pass |
| no-negative-wounds | Wounds are never negative | 200 | 0 | pass |
| no-negative-resources | Food and wood are never negative | 200 | 0 | pass |
| rounds-fixed | The scenario length never changes | 200 | 0 | pass |
| weapon-nonnegative | Weapon level is never negative | 200 | 0 | pass |
| roof-pal-range | Roof and palisade are never negative (no upper limit: checklist I5) | 200 | 0 | pass |
| explore-unexplored | Explore only targets an unexplored island place | 33 | 0 | pass |
| shelter-once | A shelter is built once | 4 | 0 | pass |
| invention-not-owned | An invention already built cannot be built again | 22 | 0 | pass |
| hunt-needs-beast | Hunting needs a beast card in the hunting deck | 0 | 0 | not exercised |
| camp-stays | Placing a pawn never moves the camp | 109 | 0 | pass |
| tiles-not-drawn | Placing a pawn draws no island tiles | 109 | 0 | pass |
| death-ends-game | A dead character ends the game | 2 | 0 | pass |
| over-no-moves | No pawn is placed after the game is over | 0 | 0 | not exercised |

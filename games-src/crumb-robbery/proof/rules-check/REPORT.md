# Crumb Robbery: rules and boxes, 30 Dec

**Not passed. No expansion is built. Train pictures exist for 4 cars only.**

Style page (quick.md): "also include any expansion" still there (none built). No journey, no tutorial: still there (other workers). "Not the cab style": not looked at.

## Wrong in the live game
| Fault | Now (sources, not published) |
|---|---|
| Only 2 and 4 seats are offered; 3, 5, 6 are missing (no train pictures) | still: 5 and 6 missing, 3 only with two raccoons each |
| Two seats ride 4 cars; printed: 3 | engine right, page still 4 (no 3-car picture) |
| Two raccoons each was forced into expert play | repaired |
| No "choose one card, then draw six" each round | repaired |
| No cover after a Pop | repaired |
| No Top Popper with two raccoons each | repaired |
| Teams were any two raccoons; start car not chosen | repaired |
| Hush's pair could hide only Hush's card | repaired |
| Three seats with two raccoons each did not exist | added |
| Too few tickets threw the whole pile away | repaired |
| Fined bag left the game; printed: on the roof | repaired |
| Expert: drawn corks and tickets vanished at round start | repaired; keeping one is in the engine, not on the page |

## Paragraphs of the rule book
| Paragraph (our words) | Engine (`engine.js`) | Player sees and touches | Same? |
|---|---|---|---|
| Set-up, loot per car, Inspector, tickets | newGame | title, table | yes, except cars above |
| 5 rounds, round card, turn signs | startRound | line, "This round" | yes |
| Six cards; lay one or draw three | act, plan | cards, Draw | yes |
| First laid runs first, must run | run | pile, run cards | yes |
| Dash, Climb, Grab, Pop, Shove, Whistle | options, apply | lit places and faces | yes |
| Inspector: roof and ticket, not enough = nobody | meet, ticket | flee, ticket | yes |
| Six powers | options, legal, deal | "Lay hidden", faces | yes |
| Eight events | event | "This round", table | yes |
| End, prize, ties | score | result table | yes |
| Two each | newGame, act, score | New game, choose, Skip | yes, except 3 cars |
| Expert play | take, act keep | keep screen | keeping a dead card: no |
Our own choice, kept: station cards always in (printed: advanced rules).

## Checks
- `node rules-test.js`: 85 passed, 0 failed (13 new ones were red first).
- `node sim.js 200`: all seat numbers, with "3two" and expert, 0 errors. All expansions together: none built.
- Balance, 104 games, Normal: random 0 % (2 seats, 3 two each, 4 seats); a normal player against normal 50 %, 31 %, 23 %.
- Scenes, phone and phone-s: 10 of 10 pass. `build-all.py --quick` still says FAIL: it has no stored title, menu and board pictures to compare.
- `coverage.py`: accepts the file. Base box has 3 rows "part", so "0 missing or part" is NOT met.
- The code worker returned "OK" with no file changed; the edits were made by hand.
- Skill i-have-adhd was not loaded: the tool refused it.

## Boxes
Counted in `coverage.json`, all `missing`: x1, x2 (big), x3 to x8 (one raccoon run by the game, six packs), x9 (second train). x10 (small promos, anniversary box): not read.
Smallest to build next: x3. It needs no new figure.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | no | i-have-adhd refused; others loaded |
| 2 owner's words first | yes | boxes counted; journey and tutorial are other workers' |
| 3 four laws | yes | scenes: each new step has a line saying what to do; balance numbers below |
| 4 measure, change, measure | yes | red tests, then green |
| 5 no trick repair | yes | rules changed in engine.js |
| 6 tests at machine speed | yes | no game played on the page |
| 7 loops | does not apply | one round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no look work |
| 10 camera first | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat colour | does not apply | no new pieces |
| 13 references | does not apply | no look work |
| 14 weight of movement | does not apply | no movement work |
| 15 every button answers | yes | scenes cr-two-pick, cr-two-cover: tap changes the engine |

## PICTURES
1-choose-a-card.png | two seats, round start | nothing wrong seen; eleven cards in two rows
2-two-seats-hand.png | first plan | seven narrow cards, faces cover the card art
3-cover-or-skip.png | after my Pop | "Order: Pop" sits tight beside Skip
4-new-game-three.png | New game, 3 seats | two button rows touched (repaired after the picture)
5-three-seats-two-each.png | six raccoons | raccoons crowd the two last cars; "You" tag covers a neighbour's head

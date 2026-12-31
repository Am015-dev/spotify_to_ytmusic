# Crumb Robbery round two: less at once, and what will happen to me, 31 Dec

Owner, 31 Dec: "let's improve the current ones for now which are unfinished". His law: "no eye flying, no gamer being lost on what to do next". Branch `job/crumb-clear-2`. Not online, nothing in `games/`. Second and last round.

## Faults first
- **Not passed: the judge.** One fresh judge, pictures after the last repair: clear 5, pull 6, look 6; 7 wanted. Last round: 6, 6, 8. Other judge, so the drop is not proof of a worse game, and not proof of a better one.
- Judge, worst first: (1) "Lit: Grab takes, Dash moves." reads like a note, no goal, no preview of where Dash goes; (2) "250 or more", "3x 250 to 500", bare "500" and "1000" are riddles; (3) raccoons and loot tiny, rivals look alike; (4) laptop: train a thin strip, much empty ground, small cards; (5) "may hit you" gives no cost or way out, "Upshot" cannot be matched to a figure; (6) Extras, result and lost panels look like web forms beside the train; (7) a 6250 to 250 win after one hit feels unearned (built scene); (8) "stink arrow", "See them", "base box" unexplained.
- The plans line stands only about 2 s (0.45 s plus 0.42 s a card), then my turn's line replaces it. Not repaired.
- "Nothing aims at you." and "may hit you" look at where everybody stands now and at face-up plans only. A rival who moves first, or a face-down plan, can still hit me.
- Law 2's stranger check (10 pictures) was not done again: `laws.json` has no `right` for the new pictures. Needed before publishing.
- The lost-stop picture is the built scene (250 against 7300). "One more bag would have done it" is checked by the scene, not seen in a picture.
- "Skip this stop", "Easier game" and "Map" still stand beside "Try again" after two losses.
- Full scene run: 8 of 489 (phone) and 9 of 326 (laptop) red. One cause was mine (the price now waits for a touch; scene changed). The others were time-outs under load: run again, 2 stayed red at 2048x1146 with two at once, and both passed twice run alone (`cr-catch`, `x2-lost`). The whole run was not repeated.
- Velvet now always wears the seventh raccoon's picture (also at stop 14).
- The law tool now plays at pace 8 (`scripts/laws-map.json`).
- No real phone. impeccable was loaded, its context script was not run.

## Before and after
| What | Before | After |
|---|---|---|
| First turn of a first game | notes over the cards, price window open | two lit, a fact under each picture, four dim and silent; price on a touch of the loot |
| Rivals' plans | "Plans: Hush climb, Ledger grab, Dimple pop." | "Dimple may hit you: a Pop from the next car." or "Nothing aims at you." |
| Lost stop | "You came second with 250 crumbs" | one thing to do and why |
| Prize | "You hit most often (1): 1000 extra." | "Your corks hit rivals the most (1 hit), so you get 1000 extra." |
| Extras | counts of parts | what changes for you, on the line the list shows |
| Phone, longest touch (limit 362) | 363 px (car choice after a touch below) | 305 px: such cars are offered below too |
| Laptop law run | stopped after 8 touches | 35 touches |
| Velvet | Kickback's picture on the Extras page | a picture no other raccoon at her table has |

## Checks
- New and changed scenes (`clear*`): green at 390x763, 402x724, 375x553, 1366x768, 2048x1146; new ones red on the old code.
- Full scene run once: see faults.
- rules-test 85 passed, 0 failed. laws-test 40: random 0 of 40 on Normal and Easy, empty 1 %.
- Law tool: phone 35 touches, median 172 px, 0 far; laptop 35 touches, median 334 px, 0 far; 0 silent at both.

## The 15 rules
| Rule | | Proof |
|---|---|---|
| 1 skills first | yes | impeccable, karpathy-guidelines, ponytail loaded; i-have-adhd opened |
| 2 owner's words first | yes | first lines |
| 3 four laws | no | law 2 stranger check not redone |
| 4 measure, change, measure | yes | 363 to 305 px; new scenes red, then green |
| 5 no trick repair | yes | no rule or rival changed |
| 6 tests at machine speed | yes | scenes, rules, law tool; no game played through by hand |
| 7 loops | yes | second round, stopped |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | no 3D change |
| 10 camera first | does not apply | camera unchanged |
| 11 twelve passes | does not apply | train pictures unchanged |
| 12 no flat colour | does not apply | no new surface |
| 13 references | does not apply | none used |
| 14 weight of movement | does not apply | no movement changed |
| 15 every button answers | yes | scenes clear2-first (loot touch), clear2-near |

## PICTURES
pics/first.jpg | first turn, phone | line reads like a note; prices are riddles
pics/plans.jpg | rivals laid plans | no cost and no way out named
pics/near.jpg | where the shoved rival lands | the name is hard to match to a figure
pics/result.jpg | I won | far ahead, feels unearned
pics/lost.jpg | a lost stop | hopeless gap in the built scene
pics/extras.jpg | the extras | looks like a form
pics/laptop.jpg | first turn, laptop | train small, much empty ground

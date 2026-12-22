# Basileia: from a correct table to a strategy game (22 Dec 2026)

## What I found when I played it (full game, laptop, Normal)
Two rounds in full, the third up to its first march. Every tap written down:
| Tap | How often | Decision or errand? |
|---|---|---|
| "Roll your dice" | 3 | errand |
| Best aim, then the place or button it named | 8 x 2 | errand: I read the order and carried it out |
| Tap to let a rival move go on | 17 | errand; I never knew why he did it |
| Which card in a battle, or none | 2 | decision, but no odds were shown |
| Who bears the corruption | 1 | **decision, the first one I felt** |
| Which deck to draw from; which card to discard | 2 | small decision |
| "How many march?" when the army guards a gate | 1 | decision |
About 40 taps, 6 decisions. After two rounds: 0 points against 0, relic 3 of 11 steps.

Computer against computer, 24 full games: **18 ended because our own turn limit of 10 ran out**, 4 by an early win of the Empire, 2 at the Furnace. The rival
never got past 5 of 10 points. So nobody can lose to him: no threat, no tension. That is the root; new buttons alone would not cure it.

## What players love in the original (two reviews read in full or in part; two strategy articles could not be opened)
| They say | On our table |
|---|---|
| A race: the dark side needs points, the small party needs time; ignore it and it walks in | Both races on the rim, in reach from round one; the rival really marches for 10 points |
| Every step makes the next one easier to find; a blind tile from the bag; wound, companion or guide | The chance stands on the relic before I walk, I draw the tile, three answers with their price |
| Dice eaten by the hunt leave him few for war | His dice lie open, the ones that hunt are missing from his row |
| A handful behind walls holds against all odds | Siege odds on the wall, my roll, press on or fall back |
| Cards turn the tide when played at the right moment | Cards light up when they fit, with what they do now |
| Complaint: 3 to 4 hours, long setup | A short war that starts in the middle |

## The design
**1. The situation, then plans.** After the roll the map shows what threatens (red arrows with odds). Below lie two or three plans, never ranked:
| Plan | Drawn on the map | Card says |
|---|---|---|
| Slip the relic on | the relic and its road | steps gained, chance to be found, Envoy dice needed |
| Hold <city> | arrow from the army that can help | falls 60 in 100 now, 25 after; which dice |
| Strike <city> | arrow and wall | points, odds, losses; which dice |
| Wake <nation> | its capital and first target | steps from war, what it could then attack |
Touching a plan draws it and lifts its dice; touching a drawn place does that step at once. Any die and any piece can still be used freely, and
plans can be changed between two dice. "Best aim" is deleted. A small Hint button gives advice only when asked.

**2. The rival has a plan.** One of three each round, printed beside his dice: *hunt the relic*, *besiege <front>*, *raid <coast>*. He picks the one that wins
soonest, spends his dice on it, and changes it when I make it too dear; then, and at a fallen city or a found relic, he says one sentence. His armies that
can strike next show an arrow and the odds. The computer player is rewritten for the free war: it marches on targets instead of shuffling.
(The chapters keep the old player, their difficulty was tuned with it.)

**3. The journey.** Tap the relic: hunt dice roll. Found: the bag lies on the table, I tap it, the tile turns over. Then who bears it: the relic (corruption x to y),
the guide (named, what I lose), or a hero by lot. One tap each.

**4. Battles.** One large scene: both armies, walls, odds, my cards that fit. I throw. Dice rest, figures fall. Then press on or call off, stand or fall
back behind the walls, each with the odds from here. A taken city changes its flag, its colour and the points at once.

**5. Cards.** Large in my hand. Lit = playable now with a die I still have. Played cards turn over in the middle of the table.

**6. Taps.** One tap rolls. The lamp: tap a face, the least useful die turns, undo gives it back; no on/off without effect. Rival moves flow by themselves
and stop at most once per turn (4.5). Undo until something was revealed.

**7. Short war (default).** Starts in the middle: nations at war, first cities lost, the relic halfway, some corruption, heroes at their posts. No turn limit; same
rules, same goals. The rules page says that this start is ours. The first game leads into it; the long war stays beside it.

**8. The end.** Five lines from what really happened, what decided it, then "Again, another start".

## Measures (engine, computer players, Normal; `node tools/war-sim.js --war gold|west|road`, 155 to 200 games per number, about 50 s a run)
| Empire wins with | The Golden City besieged | The west burns | The last miles | Goal |
|---|---|---|---|---|
| Relic first | 64% | 54% | 38% | 35 to 65 |
| Defend and strike | 38% | 45% | 52% | 35 to 65 |
| Mixed | 51% | 51% | 59% | 35 to 65 |
| Following the hint blindly | 53% | 55% | 56% | at most 65 |
| Lead changes per war, average | 3.0 to 3.9 | 2.1 to 2.3 | 1.9 to 2.7 | 2 or more |
| Rounds, middle (10 to 90%) | 6 to 10 (3-18) | 6 to 9 (3-18) | 5 to 10 (3-21) | |

- An error of about 7 points either way belongs to each percentage. Share of wars with two or more lead changes in smaller runs (56 to 96 games): 75 to 93% (gold), 52 to 76% (west);
  "The last miles" was not measured this way after its last change.
- A typical die: in 6 of 8 positions two or more different kinds of action ended within 10 points of the best (`--choices`, only 24 games per action, so a rough number).
- Time: one round took about 85 s on the table at normal speed plus about 20 taps, with an automatic player. With 5 s of thought per tap that is 3 minutes a round,
  about 30 minutes for a middle war. No person has timed it; one war in ten goes past 18 rounds.
- Levels, the same ordinary Empire player against the three rivals, all starts mixed: he wins 83% on Easy (284 games), 56% on Normal (284), 42% on Hard (93, about 10 points
  either way). Only the rival's play differs: Easy is careless, Hard tries his two best moves on a copy on a third of his turns, without seeing your cards.
- The long war is NOT balanced: relic first 54%, the other plans 23 to 33%, and most games still end at round 10. It starts slower by nature; tune it only if he plays it.

## Played by hand after the build
One whole war at the laptop size, 8 rounds: every choice mine up to the middle of round 5, then a script carried out my plan. Round 3: 4 of 4 points, one die from winning; the rival took a city back with his last die. Round 8: lost one step from the
Furnace with corruption 10. One whole war at the phone size, plan chosen first and then carried out by a script: lost at step 10 of 11, corruption 11. Would I start another? Yes.

## Left as it was, on purpose
- The chapters and the first game's stages keep the old computer player and, in the chapters, the scripted luck in the very first battle. In both wars every die is honest.
- "Hold" plans speak of winning the field battle. A stronghold's garrison may still fall back behind its walls.

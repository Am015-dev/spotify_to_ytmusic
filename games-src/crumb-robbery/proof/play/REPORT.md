# The Great Crumb Robbery, played by newcomers (CRUMB-4): NOT PASSED, LAUGH 4 of 10 (29 Dec, 05:36 to 06:36 UTC)
1. **Still wrong:** no mark reaches 7. Eight fresh players played by touch, picture by picture. They smile once a game, not once a round. Faces are too small to read, a shove is still a small move, planning still feels like guessing.
2. **After the last player, seen by nobody but me:** rivals' deeds told instead of ordered ("Dimple grabs a cherry", no more "Watch Dimple grab"), headline in rounds 4 and 5 of the first game (it was missing there, my fault), the stolen Cake Tin as a mishap, prices on the tins, changing punchlines, free car 4 on the short phone.
3. **Not checked:** a person, a real iPhone, real speed, movement as a film (the players saw frozen frames), the sounds by ear (only measured: not silent, not clipped).

| who played what | plan | chaos | laugh | play on |
|---|---|---|---|---|
| three on the old state, whole game | 5, 5, 5 | 4, 6, 4 | 2, 4, 3 | 4, 5, 5 |
| three on the first repair (one whole game with rounds 3 to 5 half blind, two broken off in rounds 3 and 4) | 5, 4, 5 | 5, 6, 5 | 3, 4, 4 | 5, 5, 5 |
| two on the second repair, whole game | 6, 5 | 6, 6 | 4, 4 | 5, 5 |

Few players and marks of whole numbers: chaos and laugh rose by about 1, the rest is within chance.

| named by the players | ticked / open | proof |
|---|---|---|
| nobody says who spoiled my plan | ticked | `src/mishap.js` follows who took, shoved, left: "Grab nothing: Ledger was faster!"; the culprit laughs; 3-air.jpg |
| the great mishap passes by | ticked, barely | one a round, close-up, sad horn, headline with a punchline; 60 games: 5 of 240 rounds without one |
| everything takes the same 2.5 s | ticked by number, players still say so | `qa/pace.cjs`, same game before and after: routine 1.3 to 1.7 s, now 1.0 to 1.4; losing loot or fleeing 2.2 to 2.7 s, now 2.9 to 3.1; a run 47 to 59 s, now 38 to 55 |
| rivals' plans are too quick to remember | OPEN | the pile stands as a row of tiles; five of five: too small, order and owner hard to read |
| "second plan right away", "keep this plan" | ticked, the last wording unseen | "Pick plan 2 of 4", "Pick plans 2 and 3 of 4" |
| the cat only shows a label | ticked | "Tickets, please!", "You again!", the hat flies; the only smile of one of the last two |
| missing swings, empty hands | OPEN | they fall over, search left and right; players still ask for it, too small |
| cork prize comes from nowhere | ticked | corks counted after rounds 2 and 3 and at the end |
| dead cards are invisible | ticked, barely | small grey stack; "two icons, unclear total" |
| the whistle hint sends the cat towards me | ticked | the hint comes only when he is one car away or nearer |
| sacks in car 3 look like loot | OPEN | belongs to the traced set |

**Checked by code on the last build:** whole first game on 402x874 and 375x553, two seats, page test all ok, hunt.cjs seed 3 no fault, no sentence of the mishaps over 7 words. One build earlier: laptop 1366x768 whole game, four seats normal, hunt seed 2. Rules, rivals and random play not run again: engine.js and ai.js are unchanged.
**Found on the way:** the page offers only 2 or 4 raccoons, not 3, 5 or 6 (their lit train pictures are missing).

## PICTURES
1-cat.jpg | caught, on the roof, caught again | the bubble covers Upshot's name; half the close-up is sky
2-plan.jpg | my last plan, one dead card | 17 tiles, my place in the order must be searched
3-air.jpg | a rival grabs what is gone | the one who laughs is too small to see
4-loss.jpg | shoved, cherry lost | the lost cherry is hidden beside Upshot; no face shows anger
5-headline.jpg | end of round 2 | long window, four things at once
6-paper.jpg | a normal game, end of the round | the scene above does not show what the paper tells
7-end.jpg | result | the winner does not celebrate, only icons

## RULES
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy, ponytail, i-have-adhd read; fun-game-design read in part |
| 2 | yes | the job's words first: plan, chaos, laugh; same phone 402x874 |
| 3 | yes | page test: wrong touches are answered; random play not run again, rules unchanged |
| 4 | yes | qa/pace.cjs on the old and the new page, same game |
| 5 | yes | causes are read from the events of the rules, nothing is staged |
| 6 | no | whole games 38 to 98 s, some over a minute; no iPhone name in the browser |
| 7 | yes | after two rounds with little gain the rhythm was changed, not the words again |
| 8 | yes | NOT PASSED in the title |
| 9 | does not apply | the job says look only where it hinders; light not touched |
| 10 | does not apply | no look round |
| 11 | does not apply | no look round |
| 12 | does not apply | no look round; flat bubbles and tiles are signs, not things |
| 13 | does not apply | no pictures of other games used |
| 14 | no | joints on springs, not recorded movement; no strip of 8 judged |
| 15 | yes | cards answer at once; new sounds measured in qa/sound-test.cjs |

# The turn, drawn before code (22 Dec 2026, second drawing: "gamers do not understand what they have to do on their turn")

One table, no tabs, nothing hidden behind a button. The dice are the turn.

```
LAPTOP 2048x1085                                                  PHONE 402x724
+ bar: scores, bulb, rules, menu ---------------------------+    + bar: scores, bulb, rules, menu +
| season track                                       | side |    | whose turn, season, "Plan"     |
|   STALLS 1  2  3  4  5  6 in one row               | rival|    | STALLS 1 2 3 4 5 6 $, my die's |
| workers |        the one line         | silver     |      |    |   stall opens large            |
| crates  | storage | MY DICE | End turn | back lane | plan |    | workers crates silver End turn |
|         |      MY ESTATE               | 2 x 2     | race |    | the one line                   |
|         |  hexes as large as the hand  | (bought   | pts  |    | storage            MY DICE     |
|         |  reaches                     | by silver)|      |    | MY ESTATE                      |
+---------------------------------------------------+-------+    +--------------------------------+
```
(23 Dec: the hand lies between the stalls and the estate, law 1. A phone lying down: stalls, hand, estate from left to right.
`tools/reach-test.js` measures every pair one move can touch and that nothing overlaps at five sizes.)

| I do | The table answers |
|---|---|
| nothing yet | both dice breathe; the line says what is at stake, never which move is best |
| touch a die | it rises; its stall, the spaces with its number where a stored tile fits, crates of its number and the workers pile light up, everything else goes quiet |
| touch - or + on the die | one worker goes onto the die, the number changes, the lights follow |
| touch a lit thing | the die does it and turns over |
| touch my silver | the back lane lights up |
| build a castle, hall, barge ... | the chain: a gold free die, or the stalls that may give a tile, light up at once; "Chain 2", "Chain 3" |
| both dice turned over | End turn |

Rival: his dice lie open and mark the stalls they can reach; a small banner marks the tile he would take if I leave it. His turn is played on
his own table (laptop: his estate at the side, phone: his estate comes to the middle), one move after the other.

First game: src/first.js. One whole real game for two against the easy neighbour (changed 22 Dec, playbook 2.3): five seasons of five rounds, every tile, crate,
worker, the back lane, the colour race and the neighbour's estate from the first second. Only the first roll is kind: it can close a field at once. The first
line is the aim, with everything that gives points ringed in gold. Season 1 explains take, build, close a field; season 2 the keep and the workers; season 3 crates,
barge, animals, back lane, lore. The back lane, crates and workers are a little quieter in season 1 and say what they are when touched. "I know this" only stops
the explaining. The seasons 4 and 5 are played without tips, then the normal result. The ten one-rule lessons are in Rules > Practise one rule.

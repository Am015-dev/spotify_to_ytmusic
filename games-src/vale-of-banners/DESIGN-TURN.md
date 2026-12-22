# The turn, drawn before code (22 Dec 2026, second drawing: "gamers do not understand what they have to do on their turn")

One table, no tabs, nothing hidden behind a button. The dice are the turn.

```
LAPTOP 2048x1085                                                   PHONE 402x724
+ bar: scores, bulb, rules, menu ------------------------------+   + bar: scores, bulb, rules, menu +
| season track: Spring o o . . . +10 | Summer +8 | ...  | side |   | whose turn, season, "Plan"     |
| MARKET 2x3 stalls |  MY ESTATE                         | rival|   | MARKET one row: 1 2 3 4 5 6 $  |
| each: number,     |  big numbers only where I can      | his  |   | the stall of my die opens      |
| my dice mark,     |  reach; a tag on each field I can  | dice,|   | MY ESTATE                      |
| rival dice mark,  |  start: 2/5 +25                    | tiles|   |                                |
| two tiles, crates |                                    | PLAN |   | storage 3, crates              |
| back lane         |                                    | race |   | one line                       |
+--------------------------------------------------------+ goals|   | DICE  silver workers  End turn |
| MY DICE (large, - and +) | one line, storage | crates, | pts  |   +--------------------------------+
|                          |                   | silver, workers, End turn                      |
```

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

First game: src/first.js. Three short seasons of one game (take, build, close a field; castle and workers; goods, barge, animals), then the full
game. The ten one-rule lessons are in Rules > Practise one rule.

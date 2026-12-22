# Meadowfold journey: 20 games along a valley path

The normal game is untouched. The journey is new files on top: `src/journey-data.js` (stops, goals, setup), `src/journey.js` + `src/journey.css`
(map, cards, results, rewards, album), `journey-sim.js` (measures difficulty). `engine.js` and `ai.js` got optional settings (pockets, animals,
rival skill, taste, goal) that only the journey passes; without them every move is the same as before.

## One page
```
 TITLE                      MAP (a valley, bottom to top on a phone,      STOP CARD                      GAME (the normal table)
 [Learn to play]            left to right on a laptop)                    Stop 6, Willow River           You 23  Hazel 19
 [Play now] [Journey   ]        Crown Forest     o16..(20 boss)           HAZEL'S FORD                   Goal: beat Hazel        <- one strip, tap = the card
            [stop 6/20 ]        Stone Hills      o11..(15 boss)           rival block, strength 2 of 5   cards, valley, pockets as always
                                Willow River     >6< glows, name + Play   Goal  Have the most points          |
                                Clover Meadow    1..5 done: the rival's   New   A better rival...             v
                                                 animal lives there,      3 flowers: what earns each     RESULT
                            path walked = solid  1-3 flowers bloom        [Play this stop]               won or not, why (where points came from),
                            path ahead = dotted  [Album] [My table]                                      flowers, what is unlocked -> [Use it now] [On to stop 7]
                                                                                                         lost: one tip, [Try again] [Easier game]
```
- One flower = reached the goal with the easier game, two = at full strength, three = at full strength with the stop's score. Any stop can be replayed.
- A stop opens when the one before it has a flower. An easier game counts, so nobody is stuck.
- Rewards lie on the table in every game: token sets (7, 13, 20), board woods (5, 10, 15, 20), card backs (2, 8, 11, 16). The album keeps every animal you housed.
- No points shop, no timers, no daily tricks.
- House rules (not in the real rules) are named on the card: 3 pockets (stop 9), chosen animals (stops 2 and 12).
- Saved twice (`mf_journey` and a backup), a journey game in progress has its own save, so it never overwrites a normal game.

## Measured difficulty (22 Dec, `journey-sim.js`, 200 games per stop and level; easier retry 100 games)
The computer plays the player's seat at that level, always starts, and is pulled toward the stop's goal the way the Hint is.
With 200 games a number can be off by about 7 points either way, so neighbours that differ by less are equal.

| Stop | New | Easy | Normal | Strong | Easier retry, easy player |
|---|---|---|---|---|---|
| 1 The First Gate | A full game against a gentle rival. | 99% | **100%** | 100% | 99% |
| 2 Small Homes | House rule: only animals with small homes, 4 tokens at most. | 95% | **97%** | 100% | 97% |
| 3 Island Side | The other side of the board: water splits land into islands. | 84% | **95%** | 96% | 98% |
| 4 The Long Brook | A goal instead of winning. Only your river counts here. | 60% | **86%** | 82% | 65% |
| 5 Barley's Farm | A boss with a taste: Barley loves yellow fields. | 62% | **84%** | 88% | 99% |
| 6 Hazel's Ford | A better rival: Hazel wastes few tokens. | 48% | **81%** | 82% | 97% |
| 7 Three at the Table | Two rivals at once. | 47% | **79%** | 85% | 96% |
| 8 Full House | A new goal: winning does not matter, full homes do. | 44% | **71%** | 78% | 47% |
| 9 Three Pockets | House rule: 3 pockets on the table, not 5. | 53% | **63%** | 68% | 99% |
| 10 Brook's Dam | A boss with a taste: Brook loves long rivers. | 26% | **60%** | 64% | 57% |
| 11 Spirit Night | Spirit cards: each player keeps one for a bonus. | 24% | **64%** | 67% | 55% |
| 12 Grand Homes | House rule: only animals with big homes, 4 tokens or more. | 24% | **62%** | 76% | 68% |
| 13 Tall Stones | Hazel again, but winning is not enough: two tall mountains too. | 18% | **60%** | 59% | 76% |
| 14 Alone in the Hills | No rival. Solo rules: 3 pockets, 3 cards, unused pockets go away. | 25% | **48%** | 51% | 77% |
| 15 Granny Tor | A boss with a taste: Tor loves mountains. | 20% | **44%** | 62% | 65% |
| 16 Juno's Glade | A strong rival: Juno looks at every spot. | 22% | **48%** | 56% | 67% |
| 17 A Bit of Everything | No weak spots: every kind of point must be there. | 10% | **42%** | 56% | 66% |
| 18 The Narrow Pass | A small lead is not enough: win by 6 points or more. | 10% | **38%** | 41% | 61% |
| 19 Three Islands | Island side again: win, and make 3 islands. | 8% | **41%** | 40% | 46% |
| 20 The Warden | The last boss: Elda is the best player here, and loves animals. | 11% | **34%** | 38% | 62% |

Third flower: about what the best fifth of the normal player's games reach.
A rival's `skill` works in steps (at .25, .5, .75 and .83 it drops a mistake), so small changes can jump: measure again after any change.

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
- House rules (not in the real rules) are named on the card: 3 pockets (stop 8), chosen animals (stops 2 and 12).
- Saved twice (`mf_journey` and a backup), a journey game in progress has its own save, so it never overwrites a normal game.

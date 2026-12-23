# Wickdeep: laws 1 to 3 repaired (23 Dec 2026, measured on 0c1d3742)

| | Before (e687eea8) | After | Limit |
|---|---|---|---|
| Eye, laptop: median / jumps over 700 px | 445 / 11 | **287 / 2** (longest 826) | 350 / 0 |
| Eye, phone: median / jumps over 362 px | 347 / 28 | **187 / 1** (longest 455) | 181 / 0 |
| Waits without a clear order or a lit thing | 44 of 74 | **0 of 81** | 0 |
| Stranger, ten pictures | 9 | 8 (read before the last repairs) | 10 |
| Random wins, Normal / Easy | 0 / 0 % | 0 / 0 % | 10 / 20 % |
| Always the hint, first adventure, Normal | 100 % | **35 %** | 60 % |
| Turns with one move only | 16.8 % | 16.8 % | 25 % |

## Causes and what changed
1. **The line stood away from the answer.** Phone: it was at the top, now right above my hand. Laptop: what is answered on the board (tile, foe) is asked on the board, with its buttons and my modifier card, on the side of the map where my heroes begin. Card questions stay over the cards.
2. **Tiles and cards were lit at the same time** when steps were left over. Now one after the other: "walk on, or stop here", then the card.
3. **Reports stood where the order belongs** ("At 90. Likely before you: Saltknife."). The order is there now ("pick 1 card"); who acts when is in the row of heads, which moves with every card I pick. The cards I may pick glow.
4. **The hint was the test parties' planner** (it plays the round ahead). Now it says a plan anybody could say: the two earliest cards, the nearest foe. The planner stays in the tests (`src/plan.js`).

## The road: can a player who plans win it?
- The "1 %" came from the simple quick player. The planner never sees a face-down card. It had won 1 to 8 and nine of the ten hard ones (`../publish/wickdeep-balance.md`); **16, Three Waves, was never won**.
- 10, 11, 12, 14, 18, 20, 21 were only proven by an old player that knew the decks. Played again by the planner on Easier, 3 heroes, 3 games each: 1, 1, 3, 2, 0, 3, 3 won. 18 needs four heroes: 2 of 5 (two heroes 0 of 5).
- 16: its goal is not public. Ours was "beat all three waves"; three floor plans gave 0 of 20 on Easier, the cards run out in the third wave. Now ours is **"beat two waves, then hold the last for two rounds"**. Foes, numbers and waves are the published ones, untouched. Planner: Easier **7 of 12**, Normal **1 of 6**.
- So all 25 have been won by a planning party. Only on Easier so far: 9, 13, 15, 23, 25 (at Normal 0 of 21 each, 23 Dec morning; not played again, nothing in them changed).

## Checked
All rule tests pass (one new: the last wave of 16). Real taps to the end, first adventure: phone won in round 6, laptop won in round 7, nothing untappable, no page error.

## Still red
- **Law 1:** the step from the tile where a hero stops to the card for his next half (once per size), and one far foe on the laptop. The board and the hand are two halves of the table; closing this would mean moving the table. The phone median is 6 px over; the run before, with the same places on the phone, gave 179 / 0.
- **Law 2:** the stranger stumbled over two pictures of the game playing by itself (a card still glowed, a splash said "Your turn") and saw a raised card cover the line. All three repaired; no second stranger has looked.

![laptop](pics/wickdeep-fix-laptop.jpg) ![phone](pics/wickdeep-fix-phone.jpg)

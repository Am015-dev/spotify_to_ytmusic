# Wildhaven: laws 1 to 3, repaired (23 Dec 2026)
Two causes: the order stood far from the hand and the map, and card windows had no order and their buttons at the top.
- **Laptop:** order, pen tiles and buttons lie over my hand, under the map; for actions, tasks and the market right under the five action cards. **Both sizes:** a card window ends in its order ("Keep Forest Boa, or close") and two buttons. Only the thing the order names glows. "Pick an action", not "Pick a card".
- **Normal** plays better (deeper look-ahead). The journey keeps the old strength (level `story`).

| | before | after |
|---|---|---|
| laptop: median / far jumps | 758 px / 37 | **143 px / 0** |
| phone: median / far jumps | 207 px / 6, stopped after 17 touches | **137 px / 1**, 35 touches |
| waits without an order | 7 of 54 | **0 of 70** |
| stranger | 9 of 10 | 9 of 10 |
| random Normal / Easy, always the hint, one move only | 0 / 0, 67.5, 22.5 % | 0 / 0, **50**, 21.9 % |

Pictures: pics/wildhaven-fix-laptop.jpg, pics/wildhaven-fix-phone.jpg.
**Still red:** phone, 1 jump of 411 px (limit 362), from a tile to a space at the top of the map; 0 to 1 a run, depends on the random taps. Stranger 9: "Skip to my turn" competed with "Tap to go on" before my hand; taken away on the laptop afterwards, not shown to a third reader.
**About the measuring:** the game has no move hint, "always the hint" is the Hard computer player. laws-map.json now counts confirm buttons as buttons, reads the order in card windows and the break panel, and ends a move when the next decision begins (another kind of step or another player).
**Tests:** rules 773/773, rules-text, kept-tiles, challenge pass. Red before and after, not touched: table-22dec (title text of the extras), lesson 3 and 5 pointers, scenarios wh-board and wh-seats at 1366; table-check stops on a function that no longer exists.

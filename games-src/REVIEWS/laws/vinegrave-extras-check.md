# Vinegrave: extras, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the public rule texts of the leaders box, the second story box, the night and day box, and the base box.

1. **Rows checked:** set-up, pieces and counts, turn, scoring, end, ties and player numbers of every box: new finds, leaders, red moon, ape stairs, fire mountain, more finds with encounters, more leaders, water stairs, root caves, new pieces, night, day, goals, fierce crew. Not compared again with its book: the second story (its own 94 rules pass).
2. **Wrong and repaired, rules (7), each red in `extras-check-test.js` before:**
   - The scholar's shelf stayed empty after an altar took its artifacts. A case compass now fills it once.
   - Root caves: the reporter's notebook one step above could not buy the tile its step sells.
   - The Mad Needle on the night island did not give the camp's dark effect.
   - Parcel Post and Casting Net did not work for items gained by an effect.
   - Researching a temple tile did not meet the magnifier goal.
   - Day temple, equal points: the first in the temple decided. Now research plus temple tiles decide; still equal is a tie.
   - The Rambler's card picked the paying snack by itself. Now it asks.
3. **Wrong and repaired, page:** the rules book spoke of boxes that were off; pages, lines and headings follow the mix now, also one climb of a pair. "All cards" listed every box; it lists what is on the table. A note said the day temple's ruins cost 2 compasses more; the book and the engine say 2 coins.
4. **Wrong and open:**
   - A trip paid by an effect takes the cheapest snack without asking.
   - Quick gate: 7 of 11. Three ask for reference pictures that are not in the repo. `vg-board` fails, and in a second run also `menu` and `vg-overcome`: the prompt line wraps under "Your turn.", and in `vg-board` a rival's last move hides the plan notes. The branch before this check fails the same scenarios; the live build passes them. For the owner of the table layout.
5. **Open questions, not changed:** Do day tiles count for the magnifier goal? We say no. How the crew moves at the top of the day climb, and its arrows, are ours: no public text found.
6. **Mixes played:** 1,224 games, 198,865 moves, 59 ties, 1 to 4 players: none, all, each alone, every pair, 100 random mixes with 2 games each; points and winner counted again by hand, nothing left of a box that is off. 0 faults (`extras-check-mix.js`).
7. **Real taps** (`extras-check-ui.js`), 402x724 and 2048x1085, 21 mixes: about 1,540 checks a size, 0 faults. Two touches from the title to the switches; each remembered off and on after a reload; a running game keeps its boxes; hint, rules, card list and score sheet follow the mix. Whole games by touch with every box and with ape stairs, both sizes: ok.
8. **Pictures:** `pics/vinegrave-extras-check.jpg`.

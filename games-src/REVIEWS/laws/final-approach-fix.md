# Final Approach: laws 1 to 3 (23 Dec)

First the shared tool: `laws-map.json` has an entry now, so `measure-laws.js` plays the game and names every touch. "Before" is that tool on the code I started from, not the old numbers of the game's own test (52 / 549, 49 / 102).

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 21 / 649 px | **0 / 295 px** | 0 / 350 |
| Phone 402x724: far jumps / median | 10 / 163 px | **0 / 121 px** | 0 / 181 |
| Silent waits | 50 of 82 | **0 of 71** | 0 |
| Stranger | not asked on this tool's pictures | **10 of 10** (second stranger) | 10 |
| Random Normal / Easy, always the hint | 0 / 0 / 21 % (old test) | 0 / 0 / 27.5 % | 10 / 20 / 60 |
| One move only | 6 % (old test) | 13 % | 25 |

**Causes and changes**
1. My dice lay in the bottom left corner, the order and its buttons in a bar below everything. My dice now lie between my own spaces, the order right above them, its buttons and the coffee plus and minus beside them. On wide screens the panel is at most 1400 px wide. The bar below keeps only round and checklist. As co-pilot it is mirrored.
2. The line gave advice ("Your 4: engines, or coffee."). It is an order now: "Tap one of your dice.", "Put your 5 on a lit space." The advice shows only with Hints on; "What should I do?" is unchanged.
3. The first stranger failed three warnings. They now say where to tap, and go away with the die (one stayed on during Ravi's turn).

**How it was counted:** the hint is what "What should I do?" rings. Spaces that would lose the flight do not glow; the tool touches them too and names them. No rule, rival or hint was changed.

**Pictures:** pics/final-approach-lawsfix-laptop.jpg, pics/final-approach-lawsfix-phone.jpg

**Checks:** sweep, first flight, journey, rules, logic, boxes, clarity, aim, touch and extras tests pass. `tutor-test.js` checked that the coach line is never on the board; it now checks that it never covers a space, die or button. The last wording and small-screen changes came after these runs; after them only the laws and 4 scenarios were run again.

**Red before my work**
- Scenarios: 29 of 72 were red here and the same 29 in the live build; 4 of them (board and buttons, small phone and tablet) are green now, the others were not run again.
- `boxes-tap.js` on the phone cannot pick an add-on flight; same in the live build.
- `lay.js`, `px-test.js` and `click.js` stop at the title: they wait for buttons that are not on it. Not compared with the live build. `lay-phone.js` also stops, after reporting small text, small partner dice and a covered Continue button; not compared either.

**Still open:** phone on its side: "What should I do?" is squeezed beside the coffee buttons. The owner has not seen the new place of the dice. Nothing deployed.

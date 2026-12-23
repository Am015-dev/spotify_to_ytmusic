# Onyx Atelier: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the published rule book of the box (8 pages, on the publisher's site) and that of the base game.

1. **Rows checked:** 24 of 24 of The Glassworks: set-up, counts, glass in every way of taking, the fourth action, 13 kinds of workshop card, 8 patrons, limits, end of the game. Own test: `test/extras-check.js`, 14 checks with numbers typed in from the book.
2. **Wrong and repaired:** nothing in the game. One test (`test/table-ui.js`) looked for the "End turn" button before its window was open and called it a fault; it waits now.
3. **Wrong and open:** nothing known.
4. **Open questions:**
   - Do jewel bonuses lower the cost of a workshop card? The new book says "pay its cost in tokens", the base book "each bonus decreases the cost of future card purchases". Ours: yes.
   - The printed cost of most workshop cards is not in the book. Ours come from one public list.
   - Two extra turns at once: the book is silent. Ours: one.
5. **Mixes played:** there is one switch, so two mixes: 100 games of random legal moves each = 200 games, 40,000 moves. After every move tokens, Favours, kept jewels, the 10-token limit and the goals counted by my own code. Without the box not one word or piece of it is in the game. The 12 recorded base games replay the same.
6. **In the page, by taps, 402x724 and 2048x1085** (`test/extras-check-ui.js`): the switch is on the title itself (one touch), on, off, kept after a reload; a running game keeps its box when the switch is turned and the page loaded again; table, rules book and result follow. Two whole games by taps with the hint, one at each size, without a fault. A script tapped, not a person.

Pictures: `pics/onyx-atelier-extras-check.jpg` (looked at).

# Twin Thrones: extras, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the two published leaflets, the publisher's FAQ and errata page (nobody had read it before), a public helper program for the game alone.

1. **Rows checked:** 60 rows marked in coverage.json, and the rule changes in EXPANSION-RULES.md: set-up, counts, age sizes, token places, 16 gods, 5 shrines, 16 plots, 16 edicts, halls, war, ties, 5 leaders, 12 decision cards, and the rules for both big boxes together. Own test: `extras-check-test.js` (13 checks with numbers typed in from the books).
2. **Wrong and repaired (3), each with a test:**
   - The Sweeper threw the token on a card away. The publisher's erratum gives it to the player. The rules page said it wrong too.
   - "Place a piece" could not be declined. The FAQ says placing is never a must. There is a "Done" button now.
   - When a plot took the last card of an age, the wrong player chose who starts the next age.
   Three old checks expected the first two faults; they now expect the published rule.
3. **Wrong and open:** nothing known.
4. **Open questions (no clear public answer, not changed):**
   - Do the shields of an unmade or wrecked wonder stay? First leaflet and a publisher's answer of 2020: yes. Later errata: the word shields is gone from the list. Ours: they stay.
   - A step back of the pawn after losing the war edict: does it use a war marker, does it cost coins by Siege Craft? Ours: yes.
   - The green or blue swap plot: the French FAQ says move a piece, the English one says place. Ours: move.
   - The build cost of World Fair and the exact words of The Echo are not public.
5. **Mixes played:** 128 (none, each alone, every pair, all on, alone with its three cards, 100 random), 2 games each of random legal moves = 256 games, 22,000 moves. After every move: all cards, tokens, pieces and wonders counted, score added up a second time, nothing of a box that is off. No fault. Undoing the repairs turns the test red.
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`): Extras, then the switch: two touches for all six. On, off, kept after a reload, a running game keeps its boxes. Words on the table and in the rules book, and the parts of the score, follow six mixes. Three whole games by taps with the hint (all on; gods; Assembly with the Torch) end at three sizes. A script tapped, not a person.

Pictures: `pics/twin-thrones-extras-check.jpg` (looked at).

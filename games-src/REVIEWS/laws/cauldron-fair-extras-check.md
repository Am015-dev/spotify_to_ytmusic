# Cauldron Fair: independent check of the extras (23 Dec 2026)

Sources read by the checker: two published English prints of the box behind the Hedge Aunts, the publisher's print of the box behind the Night Distillers with its pictures enlarged, a fan summary.

- **Rows checked:** all rule rows of x2 (12 aunts, pennies, bowls, 14 book pages with prices, fifth maker) and x3 (essence, 8 patients, all 80 glasses against the pictures, 4 bell books, day 9), and x2 with x3.
- **Wrong and repaired, engine:**
  1. A cover of "the next 4 chips" ended with the first chip in the bowl; it now runs on.
  2. The chip of the draw-5 fortune card, and red chips added after the stop, were stacked on a full pot; they now go into the bowl and score there.
  3. A chip in the bowl could start the next day (green book 5); only chips in the pot can.
  4. The aunt who gives 2 coins a ruby could not be used after an explosion once the points were taken; the second print allows it, with these coins alone.
- **Wrong and repaired, page:** rules pages of aunts, distillers and tubes stood there with the boxes off; "Chips and cards" listed both boxes always, gave the chip numbers of the base box in every mix and kept the books of an earlier game. All follow the mix now (216 / 367 / 397 chips).
- **Wrong and open:** nothing against a public rule.
- **Open questions:** green book 5 with two green chips at the end (first print: one chip in all, as ours; second print: one for each); blue book 6 "no gaps" (first print only); do colours in the bowl count for the colour aunt.
- **Mixes played:** all 8 on/off mixes of aunts, distillers and tubes (48 games) and 100 random mixes x 2 games for each of 2, 3, 4 and 5 makers = 848 games, 234,701 moves, chips counted after every move against a list of its own: 0 wrong. All 12 aunts and 8 patients met. The base game is move for move the same (60 games).
- **Page, by taps at 402x724 and 2048x1085:** 36 checks (both switches stand on the title, reload, running game both ways, nothing left behind while off).
- **Off, with a good reason:** Night Distillers, because the words of 17 of its 20 fortune cards are not public; everything else of it works and has its switch. "All extras" leaves it off, the line says "Not finished yet". The Exchange Rack is not built: its numbers are not public.
- Tests: `cauldron-fair/extras-check-test.js`, `x2-test.js` (4 new), `extras-page-test.js`. Picture: `cauldron-fair-extras-check.jpg`.
- **Quick gate:** 7 of 13; three miss their reference pictures, three failed in the same way before this check: `menu` (journey text under a button), `cf-art` (two pictures not painted), `cf-start` (it expects 2 to 4 makers, the title now offers 5).

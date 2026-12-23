# Sunglaze: independent check of the extras (23 Dec 2026)

Sources read by the checker: the published sheets of the odd kilns with the doubling chips, of the glass boards (with both board pictures) and of the edition with the gold kilns; a page with the full text of the prism tiles.

- **Rows checked:** prism tiles 9, odd kilns and chips 7, glass boards 8 (all 10 printed spaces against the pictures), gold kilns 8. Every rule of these sheets is in the engine as printed.
- **Not checked against a source:** the two festival kilns (2026): no public sheet found today. The engine follows our own notes on them; they are not marked in coverage.json.
- **Wrong and repaired (hint only):** (1) no hint while left-overs wait on the sharing kiln: it now names the kiln. (2) The help pictures showed the floor and bonus numbers of the base box on the glass boards. (3) "The rest slide to the middle" was said with special kilns too. (4) The hint on the wall never spoke of a ×2 chip that may be used.
- **Wrong and open:** nothing against a public rule.
- **Open questions:** the glass boards' floor numbers are not in the text of the sheet (ours come from two players' reviews); which kiln acts first when gold kilns meet; may the Sun token lie on the spare kiln; a chip on a prism; a printed colour set elsewhere in its row; which tile overflows when prisms and a colour are taken together (ours: prisms first).
- **Mixes played:** all 40 mixes of wall (4), kilns (5) and prisms (2), and 100 random mixes x 2 games for each of 2, 3 and 4 players = 640 games, 56,959 takes; kilns, racks, walls, floors, points and winner kept in a second set of books: 2,408,401 checks, 0 wrong.
- **Page, by taps at 402x724 and 2048x1085:** 46 checks (all switches in the set-up one tap from the title, reload, three mixes, running game, nothing left behind in the base box).
- **Off, with a good reason:** gold, mixed and big kiln (one special kiln set at a time, the set-up says so); glass boards (a board side, chosen under Wall and part of "Surprise me").
- **Small, not repaired:** on the phone the switches lie one scroll below the top of the set-up.
- Tests: `azul/game/sim/extras-check.test.js`, `azul/game/extras-page-test.js`. Picture: `sunglaze-extras-check.jpg`.
- **Quick gate:** 14 of 19; three miss their reference pictures, two failed in the same way before this check: `menu` (one line in a foreign font), `sg-board` (a line of 9 words, "nothing fits" line).

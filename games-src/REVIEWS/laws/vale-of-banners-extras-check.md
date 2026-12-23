# Vale of Banners: extras, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the public text of the collected rule book of 2019 (every box up to the crests), the three separate leaflets (road, team, alone) and 45 answered rule questions, some by the designer. The newest box (orchard, paper steward) has no public text we could open: checked only against our own notes.

1. **Rows checked:** all rows of EXPANSION-RULES.md for x1 to x11 against the book: pieces, set-up by player number, turn, points, ties, season end, 18 crests, the team and the solo rules, forbidden pairs. Own test: `vale-of-banners/test/extras-check-test.js` (27 checks with numbers typed in, a second count of points, crates, tiles and crests after every move).
2. **Wrong and repaired (7), each with a test; the first six are red with the old code:**
   - Team estate with crests: the lore of "Borrowed Books" was lost as soon as the partner moved.
   - "Borrowed Books": the player to borrow from had to be named at once. The book says at any time. Now "Choose later" and a button "Borrow lore".
   - Alone, a barge with "Twin Moorings" and two empty neighbour stalls: the other crates stayed. They leave the game.
   - Alone with "Harbour Lord": the crates of the chosen kind had left the game before they could be taken.
   - Alone: the field scored before the tile. The designer's answer: the tile first, then its field (this decides whether the target is met in time).
   - Last tie-break: "Front Bench" (always on top of the stack) was not looked at.
   - Team estate without crests: the last count still had a crest entry. Also a line of 13 words after a big sale (limit 12).
3. **Wrong and open:**
   - "Alone on my estate" has none of the published solo rules (target, free actions), and nobody ever fills it (hint 0 %). The designer says the solo rules fit any estate. Advice: give this choice the rules of the river land, or take it out.
   - The river land starts at target 30; the book starts at 50 and names 45 "much easier". It is a choice on the page, but the first choice is not the book's.
4. **Open questions (no clear public answer, not changed):** may two pale halls stand in one quarter (ours: no, like every building)? Does a hoist count for two lore tiles (most players: no; ours: no)? Orchard and paper steward: the exact text.
5. **Mixes played:** 702 tables (none, each alone, each with its small choices, every pair, all, 100 random mixes for 1, 2, 3 and 4 players), 2 games each of random legal moves = 1,404 games, about 370,000 moves. No fault, nothing left of a box that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`test/extras-check-ui.js`, 498 checks): title, Play, Add-ons: two touches, then the switch. All ten on and off, kept after a reload, a running game keeps its mix. Rules book, table, hint line and score sheet follow ten mixes. Whole games by taps with the hint: everything on (both sizes), river land with crests, team estate with crests, three players with crests. A script tapped, not a person.
7. **Finished but off:** "Keep ties", "Lay it yourself", "Fewer fruits" (free choices of the books); crests and orchard beside the paper steward (balance, the page says so). Good reasons. The third-collection estates are not public.

Pictures: `pics/vale-of-banners-extras-check.jpg` (looked at).
- Gate: `prepush-gate.sh` shows 25 for this game, the same as before this check (its script stops in the journey's opening pictures).

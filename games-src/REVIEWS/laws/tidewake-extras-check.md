# Tidewake: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the public rule texts of the base box and of its expansion, sentence by sentence beside the engine.

1. **Rows checked:** all 37 rows of EXPANSION-RULES.md (cannon, gate, wave, maelstrom, and what they do together), and the leviathan rules they lean on. Own test: `tidewake/extras-check-test.js` (tiles and pieces counted after every move; wave speed, path and strength; the maelstrom moves only on calm rolls; cannon range; who may use what to escape; the right winner).
2. **Wrong and repaired (1 in the engine, 5 on the page; red before):**
   - A game without leviathans still had 5 cannons in the pile that can never fire, and promised a wave and a maelstrom that never came. Now these three rest there, say why, and come back with the leviathans.
   - Rule pages of pieces that are off stood in the book, four other pages named them. The book follows the mix now.
   - The switch said the gate works "once". It stays all game.
   - The book said a rescue gate goes beside the junk. It lies at the bow; beside it only if there is no room.
   - The book let the cannon shoot only beside the front square; beside the junk's own tile is allowed too.
3. **Wrong and open:** nothing found.
4. **Open questions (not changed):**
   - The wave rolls onto a junk that is not on turn. Must it roll when its own turn starts there? The book can be read both ways; ours rolls only if it is on turn or sails there.
   - A wave drawn at the set-up has no player who placed it. Ours moves it before the last captain's turn.
   - Two junks forced onto one wake: may the gate save one? Ours says no.
   - The book prints a second extra, one promo tile that re-rolls a die. It is not built (noted in EXPANSION-RULES.md).
5. **Mixes played:** 1,112 tables (none, each alone, all pairs, all, 100 random draws, for 1 to 8 players, with teams, both solo games, calm sea and no leviathans), 2 games each of random legal moves = 2,224 games, 75,926 moves. No fault, nothing left of a piece that is off. Builders' tests: 42 of 42, 96 of 96, journey 618 checks.
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`, 374 checks; 86 fail in the old page): Play, then the switch: two touches. All four off and on, kept after a reload, a running game keeps its pieces. Book, hint and table follow eight mixes. The gate shows 0. `ui-play-test.js` plays one whole story game; its quick game ends when the junk sinks and counts that as a failure, before these changes too.
7. **Finished but off:** nothing. All four are on from the first visit.

Pictures: `pics/tidewake-extras-check.jpg` (looked at).

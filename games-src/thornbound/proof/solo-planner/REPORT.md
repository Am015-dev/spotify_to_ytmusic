# Thornbound: the solo game against the Bramble (27 Dec)
1. **Wins, the same 30 games (standard opponent, all four factions in turn):** before 0 of 30 (Influence 10.3 to 32.9), after 16 of 30 (18.3 to 18.8). Mild opponent "Practice Hedge": 8 of 30 before, 29 of 30 after (4 worlds a decision).
2. **Rules:** one game read step by step against SOLO-RULES.md and the solo facts in content/: no rule fault found. Clash Strength of 60 more games recomputed from the printed numbers: 862 of 959 equal; the other 97 are card removals, moves, halving or added cards going by the size of the difference; five of them looked up in the log, all explained. No printed number and no rule changed.
3. **Cause:** the computer player and the hint looked at neither the card backs of the Bramble, nor its open wish, nor its growing Council tokens. One plain misplay fixed: with the copying Kingdom Card it revealed one more Thorn against itself.
4. **Change (game/src/ai.js):** in the solo and the allied game every answer is played to the end of the Round in several possible worlds; the best average wins. The hint uses it too. Games with computer rivals, and computer seats, play as before.
5. **Fair:** it never uses a hidden card: 137 decisions asked again with the hidden cards mixed gave the same answer (new test in game/solo-ai-test.js).
6. **Speed in the page:** 0.15 s to think, at most 0.19 s a hint on a phone slowed 4 times; asking again is instant.
7. **Tests:** the solo tests, rules-test and x-check-test pass; solo-page-test plays a whole game in the page without an error. guard.py ok. No picture: nothing drawn has changed.
8. **Limits:** the 16 of 30 are with 8 worlds a decision, a slow phone manages fewer and may win less. In Node the plain player answers unless `samples` is given.

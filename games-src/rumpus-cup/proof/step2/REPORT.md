# Rumpus Cup, step 2: the playable game
1. Playable from the title to the champion: my turn between matches, the match on the 3D stage, the cup (standings, plan, other rafts), final, champion. Play = you and 7 rivals, Normal, seven rounds and a final. Not published; games/rumpus-cup is not committed.
2. Laws (measure-laws.js): eye laptop 35 touches, 0 far, median 165 px; phone 0 far, median 112 px. 70 waits, 0 silent. Random play wins 0 of 40 on Normal and on Easy; Normal's own thinking in my seat 6 of 40 (15 %). Missing: a stranger's look at the ten pictures (step 4). How it was counted: each card taken is one move; the round page, the result card and the questions in a match count as windows.
3. Whole cups by real taps, each reloaded once in the middle of a match and back at the same event: phone 402x724 and laptop 1366x768 in 3D, 2048x1085 drawn; also 1, 2, 3 and 5 decks. No page errors. phone.jpg, laptop.jpg.
4. All 89 cards are readable as slabs at the five sizes, whole effect, 13 px or more (tools/cards-fit.js). Five test scenes pass at three sizes. Rules 135 tests, the told match equals the engine in 716 matches (tale-test.js).
5. Rivals choose in a second thread: no stop over 50 ms in the page, also with seven on Hard (software browser here, not a phone).
6. Seven teams with a clay face, a coach, one line and two favourite sets. Favourites decide only between cards of about equal worth: champion share 54 % against 50 % without, in 100 cups (+-10), so no change of strength.
7. Pictures of figures, coaches and places are baked from look/ (tools/bake.js, 104 files, 1.7 MB); run it again when a figure or the set changes. The 3D file is 0.9 MB and comes later; without 3D the same match plays as moving stills.
8. Undo goes back to the last new cards, not further: a pile that was opened or a swap has shown hidden cards (playbook 3.6). The brief said "until To the raft".
9. Found and repaired on the way: rounds played without me when no match had a question; the result known before the match; the button covered after a win; the shared menu styles broke the laptop page (tests now use the registered build: tools/stage.sh).
10. build.py puts three small seams into look/film.js for this page and stops when that file changes there. The first match of a session starts with a stop of about 0.7 s here (the set is built); not measured on a real phone.
11. Not good yet: a match at 1x takes 1 to 2 minutes, a whole cup at 1x is long. 2x and "To the end" are there; the owner should say what is right.
12. Not good yet: on a full bench the figures cover each other in 3D and drawn; on low phones the drawn scoreboard hides behind the rival's strip.
13. Not good yet: the line in the match says what happened in plain numbers; the figures' own funny lines of the stage are not shown.
14. Not good yet: rules pages 3, 5, 8 and 10 scroll at 375x553. The five test scenes ran through scn-run.js, because the test package for the usual command is not installed here.
15. Left free: staged first game, journey, "Practise one rule". No person has played it yet; whether it is fun is open.

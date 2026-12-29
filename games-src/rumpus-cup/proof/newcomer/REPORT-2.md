# Rumpus Cup, 29 Dec: second list of the newcomers. NOT PASSED
**Page renewed:** `games/test/rumpus-lamp/`. Three fresh judges by pictures; marks (what to do / why won or lost / go on), 7 needed: 7 5 6, 6 6 5, then after repairs 7 5 6. "Why won or lost" did not get better.

1. **Still wrong:** round 4 counts as taken away, the sentence why I won is not believed, families are lit but not explained. List: `OPEN.md`.
2. **Not tested:** no person, no real phone. The judges saw chosen steps, not the moving game. Not shown to any judge: the two last sentences (marked *).
3. The first two judges saw a team that changed by itself: partly my picture tool, which put four games together. The third saw one whole game (`tools/newcomer.js <dir> 402x874 all`).

line of the old list | state
2 last repairs shown to fresh judges | Hedgehog's question understood by 3 of 3; "add up" by 3 of 3; the tip after equal teams was in no picture, only counted (24 of 413 matches)
3 stage 2 teaches two things | done: at most five names after stage 1, one star is the goal of stage 2, seats are first named in stage 3; not named again. Who swaps or takes two different stars still gets a seventh name in stage 2
4 stage 3 a trap | done: "just a try: too many lose" *, "You lost this try. It cost nothing"; fair for 3 of 3
5 families | half: my own members stand in light with their names, the panel says whose; the word is not explained
6 round 4 | half: its new and thrown out cards in the window, always won, six names kept; still "taken from me" 3 of 3
7 "won it" only claimed | half: whom it knocked off, from the events; convinces in stage 1, not later
8 names while a card is open, "too many" tiny | done: names under the lit ones, "2 too many: you choose who goes" large above the shelf
9 asking card not seen | done: in the yellow bar, both answers say which card is next and which last
10 cup sign for two things | half: fans have a face of their own
11 title line | done: "Pick the team that holds the raft."
1 my own hand | switch `?hand=1`, OFF by default; same cards, same shuffle, 8 cards turned by hand, 40 s both ways

4. **Found on the way:** "I know this" played two rounds instead of one when nobody asked a question in the match: repaired. The line under the raft still told the old sum while the next card stood there: it names the new card now. While throwing out, "with this one" stood over the count without it: repaired. The last page did not say who took the cup *: repaired.
5. **Rules, numbers, computer players** untouched. In the first game the order of the cards of stages 1 and 2 and the shuffle of round 4 are chosen, nothing else. Title line and texts of the first game also reach the Classic look at its next build. The live game is not touched.
6. **Checks on the page:** first-test 402x874, 1366x768, 375x553; play-test, journey-test, practise-test 402x874; hunt (493 presses); rules-test 138; touch-check 17 questions; new `tools/proof-check.js`: 2751 sentences "it knocked off" against the events. No faults.

## PICTURES
list-2/1-stage2-window.jpg | window of stage 2, before and after | after: "where" is still three places in one sentence
list-2/2-lost-try.jpg | lost by the seventh name, before and after | after: the goal is told a second time, long window
list-2/3-family.jpg | a card that counts the Shore, two phones | "and 1 more" instead of the third name; names 12 px
list-2/4-stage4-window.jpg | window of stage 4, before and after | after: my star card is gone without my doing
list-2/5-why-won.jpg | a match won, stage 1 before, stage 3 after | after: two reasons for one win
list-2/6-question.jpg | Hedgehog asks, before and after | after: its own rule stands there again as an answer, long
list-2/7-standings.jpg | standings before the final, before and after | after: title bar in three lines, lower half empty
list-2/8-hand-off-on.jpg | above by itself, below by my own hand | below: my seats are not counted anywhere, the deck stands far right

## Rules
rule | yes / no / does not apply | proof
1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not read
2 | yes | the old list in its order; same phone 402x874, before and after beside each other
3 | no | the four laws were not measured again; "what next" asked of three judges
4 | yes | stage skip, sums and sentences measured by names of the team and by events before and after
5 | yes | no rule changed; what is prepared is named in 5
6 | yes | 402x874, 402x760, 402x670, 375x553, 1366x768; most runs under a minute, first-test 64 to 69 s; not under the iPhone's own name
7 | yes | round 4 and the sentence of the win get another way in OPEN.md, not other words
8 | yes | "NOT PASSED" in the title
9 | does not apply | no look work
10 | does not apply | no look work
11 | does not apply | no look work
12 | does not apply | figures and table unchanged
13 | does not apply | no real game used
14 | does not apply | no movement changed
15 | yes | qa/hunt.cjs green, 493 presses, every button answers

# Rumpus Cup, 29 Dec: fourth list of the newcomers. NOT PASSED
**Page renewed:** `games/test/rumpus-lamp/`. Three fresh judges by pictures of rounds 4 to the final; marks (what to do / why won or lost / go on), 7 needed: 6 6 7, then 6 6 6, then 6 7 7. "What to do" never reached 7. What is left: `OPEN.md`.

1. **Still wrong:** the price of a pile is read in two ways, nobody knows what a star brings, a match with two reasons tells the wrong one first.
2. **Not tested:** no person, no real phone, not the iPhone's own name. Judges saw chosen steps, not the moving game. The last four repairs (OPEN 6) and the window of the seventh name were seen by no judge.

line of the old list | state
2 the two piles | each pile shows two cards that may lie in it, why they suit, and who has to go. Third judge: "yes, both real", first and second: weak in round 4, real in round 6. Which cards suit is found by trial matches: 577 of 612 are better than the mean of their pile (`tools/suits-check.js`, other matches than the choice). The first rule, by hand, was right in only 73 %, "helps" and "fits" no better than a coin: thrown out
4, 5 rounds 6, 7, final | shown to all three. Final: own picture, "the winner gets the cup" (it said trophy), cup only there. All sums of the standings were worked out right by 3 of 3
3 "2 or 3 fans" | trophies lie face down (purple "?") and turn over when won or at the end; understood by 3 of 3, two "had to work it out". My place is told as "second or third" while it is open
6 unseen cards | the rival's new cards lie there as backs, the rest opens by a touch; understood as a guess
9 free try | gone. The seventh name falls into the water once, in a window; no way to the raft with seven names in lesson 3
10 "Stage" | "Lesson 2 of 4"
7 families | the family is named only when a card counts it, on a plate with its edge; the coloured edges elsewhere stay unexplained
8 "held off" | "2 in the water", "stood firm 2×"; no judge saw these tiles
11 | "Trombone beats those lying down", "Swap these 5"; the rest open
1 my own hand | untouched, switch OFF

3. **Found on the way:** the champion's window said "nobody pushed you off" after a lost round: repaired. "Average" of the rival's deck did not fit the figures shown: out. Attackers are named in the sum ("Moth 3 + Captain 4 = 7").
4. **Rules, numbers, computer players** untouched. In the first game the two shown cards of round 4 are laid into their piles; later rounds are real chance ("may"). `src/` also reaches the Classic look at its next build (lesson words, no lost try, one sentence of a loss). The live game is not touched.
5. **Checks on the final page:** first-test 402x874, 375x553, 1366x768; play-test, journey-test, practise-test; hunt 796 presses; proof-check 180 wins, 233 losses; tale-test; first-wins stages 1 to 3 won 117 of 117, final reached 34 of 40 as before. New: `tools/list4-shots.js`, `tools/suits-check.js`. Classic look: first-test 402x874 and play-test 1366x768 green.

## PICTURES
list-4/1-piles.jpg | round 4, before and after | after: "one must go" twice, one or two in all? The shown cards have no names
list-4/2-touched.jpg | a card touched in round 5, before and after | after: only two of six beaten figures are seen
list-4/3-seventh.jpg | lesson 3, seven names | the row has no seats drawn, only a plank
list-4/4-match-lost.jpg | round 6 lost, before and after (another match) | after: four blocks of text; Diva blamed though she won 3 fans
list-4/5-before-final.jpg | standings before the final, before and after | after: lowest quarter empty, a long rival name breaks
list-4/6-in-the-final.jpg | in the final, before and after | after: the sum in the strip breaks before its last number
list-4/7-final-won.jpg | final won, before and after | after: the sign over the window is an empty black board
list-4/8-small-phone.jpg | 375x553, piles and a loss | the figures on the piles are 34 px small, the last line touches the edge

## Rules
rule | yes / no / does not apply | proof
1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; of fun-game-design the first half
2 | yes | the list in the order of the brief; 402x874, before and after side by side
3 | no | the four laws were not measured again; "what next" asked of three judges
4 | yes | shown cards 73 % before, 94 % after, by the same check
5 | yes | no rule changed; the laid cards are named in 4
6 | no | 402x874, 375x553, 1366x768 by code; first-test takes 67 s; not under the iPhone's own name
7 | yes | the red price line, named twice, was replaced by a price on each card; the free try went out
8 | yes | "NOT PASSED" in the title
9 | does not apply | no look work
10 | does not apply | no look work
11 | does not apply | no look work
12 | does not apply | figures and table unchanged
13 | does not apply | no real game used
14 | does not apply | no movement of the match changed
15 | yes | qa/hunt.cjs green, 796 presses

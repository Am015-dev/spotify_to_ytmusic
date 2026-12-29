# Rumpus Cup, 29 Dec: 200 cups by three robots, and list 5. NOT PASSED: thinking wins 27 % of the cups on Normal (45 wanted), a judge's "go on" is 6
**Page renewed:** `games/test/rumpus-lamp/`. No rule, number or rival changed. What is left: `OPEN.md`.

1. **Thinking misses the mark on Normal** (the level the game starts with): 27 %, on Easy 54 %. A better robot (judges a new card together with the name that leaves for it) comes to 32 %, no sure difference. Cause: eight teams (an even share is 12.5 %), and 30 % of the matches go to the weaker deck by the shuffle alone. No fault in the rules found: 0 errors in 1400 cups, all cards counted at the end of each. Not made easier: the rivals of Normal are the game's own choice, the owner decides.
2. **Families:** none above 60 % at a table with a thinking player (Normal: kitchen 53 the best). With a random player at the table shore 63 and weather 62 on Normal, orchestra 61 on Easy: everybody gets free wins from seat 0. Shore 66 and 71 % on Easy are 35 decks each: too few to say. Toy Box is the weakest (38 to 53 %).
3. **Judges:** two fresh ones by pictures: 7 7 6 and 7 7 6 (what to do / why won or lost / go on). The last repairs (first line of the final, "one match short of the cup") came after the second judge, seen by none.

200 cups each, 8 teams, rivals with their favourites (`node tools/cup-table.js 200 normal`; full print in `../cups/`)
robot in my seat | cups, Normal | final | matches | cups, Easy | final | matches | wanted
random (any legal touch) | 0 % | 0 % | 2 % | 0 % | 0 % | 2 % | at most 3: yes
greedy (highest number, latest pile) | 7 % (+-3.5) | 10 % | 40 % | 20.5 % (+-5.6) | 29 % | 55 % | -
thinking (the Hard player) | 27 % (+-6.2) | 45 % | 59 % | 54 % (+-6.9) | 76 % | 73 % | at least 45: Easy yes, Normal NO
one step further | 32.5 % (+-6.5) | 46 % | 58 % | - | - | - | -

What decides a match (tables with the thinking player, Normal, 5600 matches; share of matches in which the winner had more of it, 50 = says nothing)
what | winner had more
cards of a name they already have | 62 %
strongest card | 59 %
number of cards | 58 %
mean strength | 56 %
fewer names; trophies before | 55 %
who starts | 52 %
helpers on the bench | 47 %
the deck as a whole (same two decks 40 times) | the stronger deck wins 70 %; the weaker one had won 35 %
how it ends | bench full 61 %, no card left 39 %

line of the old list | state
5 two reasons | the deciding one is the first sentence ("You had no card left: that loses the match."), the blow with its sum the second. By code: 180 wins, 233 losses, 0 wrong. Both judges named it at once; both still see a second reason in the box "You could have picked"
6 rival's row | "beats 6 of the 9 seen", "4 fall" under "4 more". Number read right by 2 of 2, but "I had to do a sum"
7 final | sign over the bench has its word again; "What counts now ?" (2 of 2: "help, a guess"); 10 cards against 7 looked unfair to both: the first line of the final now says both numbers and what they mean
2 price of a pile | each shown card names who would leave, "+" where I keep two, "or" where I keep one, "×2" where two cards go. Both added it up right (2, 0, 1); a total is not written
3 stars | "Even in a loss the ★ of Diva pays: +3 fans". Both knew where the fans come from; one asks what triggers it
9 | the shown cards have names. Names on my bench still 15 px; the standings before the final untouched
8 | in the standings always "by ★"

**Not tested:** no person, no real phone, not the iPhone's own name. The live game is not touched; `src/` also reaches the Classic look at its next build (first sentence of a result).
**Checks:** on the final page: first-test 375x553, play-test 1366x768, proof-check, hunt 356 presses, played cups at 402x874, 375x553, 1366x768. Before the last two sentences: first-test and play-test 402x874, journey-test, practise-test, tale-test. All green. rules-test not run: engine unchanged.

## PICTURES
../cups/1-price.jpg | round 6, two piles, before and after | after: no total; "may find" beside a firm "goes"
../cups/2-fall.jpg | a card touched in round 5 | the two lying figures overlap, 2 + 4 must be added
../cups/3-lost.jpg | round 6 lost, before and after | after: still four blocks of text; two different matches
../cups/4-final-start.jpg | first moment of the final | the line covers two rows in small letters and stays 2.3 s
../cups/5-final-lost.jpg | final lost | four zeros, only one figure is named, no names under the figures
../cups/6-small-phone.jpg | 375x553, two piles | the last line of the rival's window is cut, figures 30 px
../cups/7-laptop.jpg | standings at 1366x768 | lower left quarter empty

## Rules
rule | yes / no / does not apply | proof
1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read
2 | yes | order of the brief: cups first, then 5, 6, 7, 2, 3, 9
3 | no | of the four laws only "random loses" measured (0 of 400 cups)
4 | yes | cup-table.js before any change; no change to the rules followed
5 | yes | the missed 45 % is reported, not tuned away
6 | no | the cup tables take 106 to 339 s (200 cups each are asked for), first-test 70 s; not under the iPhone's own name
7 | yes | price by pile and price by card had failed: now the name that leaves
8 | yes | "NOT PASSED" in the title
9 | does not apply | no look work
10 | does not apply | no look work
11 | does not apply | no look work
12 | does not apply | figures and table unchanged
13 | does not apply | no real game used
14 | does not apply | no movement changed
15 | yes | qa/hunt.cjs green, 356 presses

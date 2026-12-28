# The Great Crumb Robbery, step 1
1. Holds: engine and 6 cars with their loot, 18 bags, 6 cherries, 2 tins, 17 round cards, 6 raccoons with powers, 60 plan cards, 36 corks, 13 tickets. All rule-bearing parts found. Play starts: you and 3 rivals.
2. Sources: rule book, two independent sets of card photos, script text (read only), written summaries. Round cards and car loot agree everywhere. The split of bag values comes from one set; its total matches the book.
3. Printed variants in: expert play (switch, off) and two seats with pairs. Extra boxes: counted only, nothing built. The 10 scenery pieces have no rule.
4. Our readings where sources are silent or differ: five, listed at the end of rules-notes.md.
5. Tests: rules-test.js 75, 0 failed. A fresh reader compared book, notes and tests: no rule error; the test gaps named are closed.
6. Soundness: 1800 random games, 200 at each of 2 to 6 seats and expert play at 3 to 6: 0 errors, no endless game, every piece counted after every touch.
7. Random player among 3 Normal: 1 win in 200 (0.5 %). Among 3 Easy: 1 %. Against Normal at 2, 3, 6 seats: 0 of 200 each; expert play, 4 seats: 0.5 %.
8. Careful player (our Hard) among 3 Normal: 31.2 % of 600 (+-3.7), chance is 25 %. At 2 seats 57 % (+-6.9, chance 50, so not yet proven better); at 6 seats 23 % (+-5.8, chance 17). No printed number changed.
9. Hard is only a little better than Normal: the game has much luck. No person has played yet.
10. Rivals get only their seat's view (tested by swapping hidden cards). Time per choice here: Normal 10 ms, Hard 40 ms at most.
11. Length with 4 seats: about 118 touches for the whole table. 15 % of plan cards come to nothing.
12. Events: every step says who, what and why ("nobody here to shove"), also spared, pushed, fled, sent away empty.
13. Open: the page should show the reason beside the raccoon; a person should judge whether Easy is easy enough.

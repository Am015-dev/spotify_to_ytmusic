# Journey: open
1. Only two expansions have a stop: Velvet (x3, stop 14) and The Inspector Plays (x2, stop 20). x1 and x7 became playable on the page at the very end of this job and have none yet; x4, x5 have rules only; x6, x8, x9 are missing. To add one: `setup.boxes` in `campaign.json`, one line in the story, `node journey-sim.js tune 200 <stop>`, `trim`.
2. Nobody has played a stop: difficulty is measured with a computer newcomer, not a person.
3. Random taps still reach the goal of stops 1 to 4 in 13 to 17 % ("first or second" is a wide goal).
4. Easy is only 4 to 10 points above Medium where Medium is already over 80 (stop 3: 10, stop 4: 9).
5. Lamps and cakes buy nothing (judge). No market was built: the brief did not ask for one.
6. The game table, not the journey (judge): five small signs above the line are not explained, "You" covers my own raccoon, faces cover the Pop card, "250 to 500" is not explained. The tutorial and train workers own these files.
7. "Go on" after two losses reads like "next" (shared kit word); dark bands above and below the map at 2048x1146 (shared kit fits the picture).
8. The page closed on the result window, before "Go on": that win is not counted.
9. Two seats ride the four-car train in the journey (printed: three cars). Its stops are tuned on it; change `long` in `src/journey-rules.js` and tune again.

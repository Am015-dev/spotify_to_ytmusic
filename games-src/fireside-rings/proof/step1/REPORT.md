# Fireside Rings, step 1: rules, physics, rivals (no page)
1. In the box: board, hole, 8 pegs, 3 circles, 2 x 12 discs, no cards. Play starts house rules: 2 players, 12 discs each, difference counts, first to 100.
2. Complete: every rule of the rule sheet and of the match rules, 2 and 4 players, 70 tests (`node rules-test.js`). Offered besides Play: match rules, race to 9, youth, middle rule off or strict.
3. Switched off and named in coverage.json: stick play, the 12-shot tie-break, one regional house rule.
4. Physics: fixed 1 ms steps, no library, seeded; a quarter step gives the same table in 299 of 300 shots. Knocks agree with a player's study of 250 filmed shots. Table of shots: rules-notes.md.
5. Not found in public: friction, bounce of pegs and wall, line width. Set by us; looked in federation standards, championship page, maker pages, workshop mods, web search. The spin of discs is left out.
6. 900 whole games: no error, no endless game (SIM.md). Random flicks win 0 of 100 on Easy and 0 of 100 on Normal; flicks straight at the middle with random force also 0.
7. Open 20s: Easy 11 %, Normal 34 %, Hard 61 %. Published: casual 20 to 50 %, lower amateurs 35 %, top players 65 %.
8. A game Normal against Normal: 8 rounds, 192 shots, longest 360. Match rules: 4 rounds, 68 shots. Thinking time at most 0.3 s here; phone not measured.
9. Second reading by a fresh helper: 11 points, 9 repaired, 1 wrong (race to 9 stands in the standards), 1 for the page: in pairs the beginning pair picks who starts.
10. Input ready in `input.js`: slide along the line, drag back, flick; the aim line shows direction only. Not tried with a real finger.
Open: (a) Normal beat Easy 50 of 50 and Hard beat Normal 50 of 50: a person may need a level in between. (b) 192 shots to 100 may be long on a phone; match rules are a third of it. (c) The feel of the friction needs a person who knows the board.

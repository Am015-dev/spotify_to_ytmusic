# Lantern Dive: the newcomer faults, 27 Dec
1 fixed: 16a/16b is the named, gold-framed dive. 2 fixed: warning on the job card, "dive is lost" line when forced, computers avoid the pair (0 in 180 deals of dive 32); no rule or legal move changed. 3 fixed: the tutorial end card names the 4th diver, take or pass, flare, signal. 4 fixed: the flare prompt says what it does and costs.
5 fixed: drawn colour card in the top bar and on the goal card. 6 fixed: murky bubble says what is lost; narcosis says why there is no Signal. 7 fixed: token reads "Signal". 8 fixed: "Everyone else passed, this one is yours." 9 fixed: goal card states the dive's rule. 10 fixed: list says "clock off: ...". 11 fixed: six short names; total jobs show the table's number.
12 fixed: step 3 says tap Dag's picture; "lead" and "trick" explained. 13 fixed, all three: title line, "failed" waits for the last card, signal word sits on the card.
Tests: newcomer-test.js, logic 206/206, rules 130/130, hidden, journey words, tutor, rulestep, lessons, guard all pass. Scenarios (boxes, menu, board, help, end): 20 pass, 10 fail with the same errors on the untouched build.
Not checked: real phone, online, hot-seat, a whole dive by hand. The warning ignores the Captain's barred jobs.
Pictures: phone-1/2.jpg, laptop-1/2.jpg.

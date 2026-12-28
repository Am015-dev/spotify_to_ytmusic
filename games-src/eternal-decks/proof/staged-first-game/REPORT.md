# Eternal Decks (Nine Sleepers): the first game in 4 stages, now won by taps (28 Dec)
Stage 4 won at the first try, 200 games each (`first-sim.js`; "sensible" is a scripted learner who follows only what the table says, no person):
| Learner | before (80, 110, 20 games) | from stages 1 to 3 | after "I know this" | aim |
|---|---|---|---|---|
| follows the hint | 74 % | 94 % | 94 % | about 85 % |
| sensible, no hint | 45 % | 69 % | 68 % | 65 to 70 % |
| random legal taps | 0 % | 1 % | 0 % | under 10 % |
The hint is easier than the aim. The sensible row was repeated after the last change of stage 3 (138 of 201 = 69 %); the other rows were not. Before, 8 of 110 sensible learners could never leave a stage; now none.
Changed, first game only: Wren knows the order of the cards and allows for a beginner (Wren's sheet says so); new line "leave the row's last space to Wren"; stage 3 lasts at least 3 turns of mine. Choosing kinder deals gave nothing and is not in. No rule, card or price changed.
A loss names the last move that could have saved us; "Try again from that turn" goes back there, the better move ringed. A sensible learner wins 35 of 62 of those second tries.
Real taps, animation on: won at 402x724, 402x670, 1366x768, and once lost, tried again, won (`first-stages-test.js`; strips here, one fixed deal). 36 scenario checks and 238 rule checks pass.
Two helpers (pictures only) could say the aim, a turn, the Stars and why we lose. Repaired after the first: how we lose, who gets a Gem, which cards are neighbours; after the second: who gets the 8 cards (not asked again).
Weak: which cards pay a Gem, the crown, "Used" and the curse signs still need a touch on them. The look back is under 1 s here, stops after 5 s, not timed on a phone.

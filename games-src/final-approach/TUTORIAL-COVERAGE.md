# What the first flight teaches (Final Approach, 22 Dec 2026)

A real flight of four rounds (from 3000 ft, one plane on space 3), played freely: any legal move, no forced tap, Undo, "Try this round again" after a loss.
Data: `game/tut-plan.js` (kind dice, which controls open in which round). Code: `game/src/ui12.js`. Tests: `node game/tutor-test.js` (real taps, both owner
sizes), `node game/tut-sim.js` (an easy computer pilot must land at least 80%).

| Round | Open | Said once, when it first matters |
|---|---|---|
| 1 | Axis, Engines, Radio, Coffee | who you are and the goal, Axis, Engines total, Radio, Coffee |
| 2 | + Landing gear, Flaps | gear values, flaps are Ravi's job, the reroll token, spending coffee |
| 3 | + Brakes | order 2, 4, 6 and what they limit |
| 4 | the landing | the Engines total must not be higher than the brakes |

A closed control stays on the panel and says in which round it opens. Which of these lines appear depends on what the player does first.
Not taught here: traffic die, corridor tabs, fuel, wind, trainee, icy runway, clock, ability cards (story stops and Rules).

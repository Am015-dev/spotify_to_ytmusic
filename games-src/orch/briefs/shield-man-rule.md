# [NIGHTRUN] SHIELD MAN: random pressing no longer beats him
BINDING, read first: games-src/orch/WORKER-PLAYBOOK.md and games-src/styles/street-fight.md. Then Skills karpathy-guidelines, ponytail (full), i-have-adhd, fun-game-design. Model: SONNET.
Owner, 28 Dec: "I can win without clicking anything"; 29 Dec: "Start both workers" (about 5 dollars; stop there).
Measured 29 Dec on the live page and on the sources (`nightrun/qa/shield-read.cjs`, 6 fights each): new player 6 of 6, holder (GUARD held) 6 of 6, idle 0 of 6, RANDOM PRESSING 6 OF 6. Law 3: random taps lose.
Repo branch alex/brave-carson-rbpmlk. Start: `cd games-src && npm ci --ignore-scripts`. Find the rule with `scripts/find.sh` (his fight stands in the street fights part of `nightrun/parts`). Another worker has the enemy ships (`avenue-game.js`, `avenue-parts.js`, `avenue-events.js`, `actor-act.js`, `parts/enemies/*`): do not touch those. NEVER write into `games/`. Trial build: first lines of `orch/check/round.sh`.
## 1. The rule
First find out by code WHY random wins: which press opens him, how often by luck, what a wrong press costs. Then repair the rule, not the robot: he opens to a guard raised IN his warning (window about .35 s for a new player, shown by his dip), a press at the wrong moment costs time or hull, blows on the closed shield do nothing and throw me back. The three blows after which he opens for one who let go too early may stay only if random cannot collect them. He is announced as now; no new text on the screen beyond the one line there is.
Wanted, 20 fights each, normal: new player at least 17 of 20, one who holds GUARD at most 14 of 20 or clearly slower, random at most 4 of 20, idle 0.
## 2. One small thing in the picture
Kai's right forearm turns 137.9 degrees in one picture at 7.33 s in a punch (`qa/foot-bones.js`, before 53.1; REPORT-6 fault 3): find the switch in `nightrun/film/avenue-street-cast.js` and take the jump out. Nothing else in the bodies.
## Done when
Numbers above; `hunt-foot.cjs` green with SEED 99 and 7; the good street robot arrives as before (12 of 12), random and walking only 0 of 10; foot-bones not worse, that picture under 60 degrees; `orch/play-judge.cjs` foot green with seeds 1, 2, 3.
One round. Push after each of the two. Report `nightrun/proof/live/REPORT-shield-rule.md`: faults first, table of the 15 rules, `## PICTURES`. No attribution, no model names, commit author as in the branch. Never ask, never wait. Last act: 5 lines to the session that started you.

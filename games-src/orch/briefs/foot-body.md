# [NIGHTRUN] FOOT-BODY: the people on foot move like bodies, not like macaroni
BINDING, read first: games-src/orch/WORKER-PLAYBOOK.md and games-src/styles/street-fight.md. Then Skills karpathy-guidelines, ponytail (full), i-have-adhd, fun-game-design. Model: OPUS (failed twice).
Owner, 29 Dec 14:2x his time, on the live game: "The on foot is horrible they move like macaroni". Same words on 28 and 29 Dec ("spaghetti"); two rounds did not end it (`nightrun/proof/move/REPORT.md`, `REPORT-3.md`, `OPEN.md`: read, do not repeat them).
Repo branch alex/brave-carson-rbpmlk. Start: `cd games-src && npm ci --ignore-scripts`. Your files: `nightrun/film/avenue-street-cast.js`, `street-rag.js`, `street-motion-data.js`, `street-blow-data.js`, `qa/foot-*.js`. Another worker has the flight (`avenue-game.js`, `actor-*`): do not touch those. NEVER write into `games/`; the coordinator publishes. Trial build outside games/: see the first lines of `orch/check/round.sh`.

## Measured on the live version, 29 Dec 12:26 (qa/foot-bones.js, qa/foot-side.js)
1. Punch: Kai's arm jumps up to 176 degrees between two pictures (16 ms); 872 bones turn too far, nearly all in punchR/punchL. `blowAt()` and `free=...||bl` in manPose let the arm leave every speed limit, and the draw-back stands complete in the first picture.
2. Run: trunk leans 24 to 28 degrees all the time, hip goes 82 to 95 cm up and down each step (13 cm; a runner about 6 to 8). Turn: lean 25 to -40 degrees in .3 s, one leg 1 m stretched out.
3. Feet: up to 24 cm off the ground in punches (69 pictures) and in the shield man's wind-up (70); the shield man's standing foot slides up to 40 cm.
4. Ankles turn 234 times about themselves, shoulders 143, in punches and aiming.
## The way (not the old way with other numbers)
Too many layers are ADDED on one pose (lean, surge, springs, recorded blow, hand target). First show each layer alone in one strip. Then: one recorded clip owns the whole body for run, stop, turn, punch and being struck; layers may only aim and keep feet on the ground. Every joint has a top speed, also in a blow. Feet are fixed to the ground first, hips follow. If the recorded clips we have are not enough, take free ones (CC0, MIT or the CMU data already used; SOURCES).
## Done when (all by code, on the trial build, both the hero and all foes)
- foot-bones: no line red for arms, shoulders, feet on the ground; bone turns over 60 degrees a picture: 0; standing foot slides under 3 cm; trunk lean in an even run 8 to 14 degrees, hip up and down at most 8 cm.
- A strip of 8 pictures from the SIDE and from the game's camera for run, turn, punch, struck, shield man. One fresh judge, question only: "do these bodies have bones and weight, what bends wrongly, where?" No fault named twice.
- `qa/hunt-foot.cjs` green with SEED 99 and 7; the good robot arrives as often as before; random and idle not more often.
Two rounds, then stop. Push sources (explicit paths, fetch and merge first, no force). Report: `nightrun/proof/move/REPORT-4.md`, faults first, table of the 15 rules, `## PICTURES`. No attribution, no model names, commit author as in the branch. Never ask, never wait. Last act: one message of 5 lines to the session that started you.

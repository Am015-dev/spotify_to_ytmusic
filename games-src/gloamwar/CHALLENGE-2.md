# Basileia challenge pass 2 (8 Dec 2026): WIP handoff

Stopped by owner order at 14:30 UTC before the final 30-game table, the gates and the deploy. Nothing deployed.

## Done (committed, chapter-only rules; base rules untouched: rules-test 110/110, camp-test 60 OK, names-test OK)
- Why random won (random bot, 8-10 games/chapter): almost every three-path win was "raise the nations", with nations pushed
  to war by the rival's own attacks; hold goals won by doing nothing; take targets fell on turn 1; taint/kill reached passively.
- `goal.env` (war goals and rally paths): N steps must be your own envoys/cards, and only a step on the first listed nation
  not yet at war counts (ordered). Act 1 50%, act 2 60%, act 3 70% of the steps needed at the deal (c47: 5).
- `goal.gar` (hold goals and hold paths): that many of your soldiers in each place at the limit (c02 1, act 1 2, acts 2-3 3, c19 4).
- `goal.t` (relic walk paths, c12): safe walk, corruption at most t (act 1 9, else 8); relic paths lengthened (+2 act 1,
  x1.5 later, capped at 1.3 steps a turn); the Watch hunts one die harder while a relic path is open (Normal/Hard).
- `goal.occ` (c34, c45 clear): your army must stand there.
- Garrisons on turn-1 take targets (c04 c07 c10 c14 c22 c23 c28 c32 c35 c36 c51 c54 c57 c58); c23 takes both; taint/kill
  targets raised (c13 4, c41 10/lim 8, c31 3/lim 8); c11 safe n5 + walk 4.
- AI: player-AI hunts +2 in G-side taint/kill chapters; rival Relic-bearer avoids a big hunt there (Normal/Hard); goal values
  see env/gar/t/occ. Same rules and information for both sides.
- Turn limits re-tuned (tune.js n=8 cap=4; fixed a merge bug); applied raises where competent needed room, cuts only on
  chapters without hold goals (hold-path picks are unreliable in the tuner).
- `challenge-test.js` samples c05 c10 ... c60 (12 chapters, random 6 + lit 4 games). NOT yet run on the new data, NOT in build-all.
- bench.js strategy bots `s_relic`, `s_walls`, `s_rally`.

## Measured (8 games/bot/chapter, data as of step 4, i.e. BEFORE steps 5-6)
random 10% (46/480; was 37%), lit 29% (139/480; was 53%), competent 38% (183/480; was 61%); random lost before the limit 22%;
chapters meeting every target 18/60 (was 1/60). Remaining failures then: random c11 c13 c19 c23 c25 c31 c35 c41 c45 c47 c54
(steps 5-6 target most of these, unmeasured); lit high on relic-rush and take chapters (c01 c08 c12 c13 c15 c22 c23 c35 c39
c43 c49 c51); competent too low on c02 c05 c07 c08 c10 c20 c22 c25 c28 c30 c55 c57.

## Not done
Final 30-game table; expert vs competent (step 6); three-strategy check (step 8); gates (monkey, scenarios, blind, gauntlet,
chapters-test needs a built page); build-all entry for challenge-test; HOURS.md re-estimate; deploy.

## Next
1. `node bench.js` (or scratch why.js) random/lit/competent 30 games on all chapters with the current data, 4 shards (~1 h CPU).
2. Fix leftovers: taint chapters c13/c25 (passive corruption; consider counting only hunt-found corruption), lit relic rush
   (raise goal.t strictness or n per chapter), competent-low chapters (raise limits or ease garrisons).
3. Run challenge-test.js; when it passes add it to the gloamwar list in scripts/build-all.py; then gates and deploy.

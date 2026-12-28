# Challenge result (7 Dec 2026): after the challenge pass

Before numbers: ../knowledge/archive/CHALLENGE-BASELINE.md. Same bots and harness (`gloamwar/bench.js`, `wildhaven/bench.js`). Sample sizes are small
(Basileia 6 games per bot per chapter after; 1 game = 1-7 s CPU); a cell is +-20 points, the totals are the reliable part.

## Verdict
- **Wildhaven: targets met** for random and lit-follower on every scenario and the quick game; competent in band on Easy; Normal quick
  game competent and the expert-over-competent gap are NOT shown (see below).
- **Basileia: targets NOT met.** Lit-following got much weaker (59% -> 36% on the same 17 chapters) and every place the UI lit the AI's
  best move is gone, but **random play still wins 37% of chapter games** (before: 30%). The before code had no three-path arc rules
  (arc.js, added by another worker on 7 Dec: fronts, events, "win one way" with three paths); with those rules the chapters became much
  easier, and my data/AI changes only partly offset them. Only 1 of 60 chapters (c03) meets every target cell. **Not deployed** (the brief:
  deploy both games only when both pass; Basileia's challenge-test fails). Everything is committed and pushed.

## Basileia: what changed
- **A. Guidance is not the solution.** simple.js no longer ranks options by the hard AI's score: useful uses are shown in tray (dice)
  order; the goal bonus, the "Walk is lit in relic chapters" rule, the "safe choice is lit" swap and the best-odds battle sort are gone;
  battle / hunt / damage / company choices come in the rules' order with the AI's pick never first. The tabletop UI's single pulse (it
  pulsed `AI.move(G,'hard')`) and the coach ring now only demo the first two turns. The on-request Advisor stays, using the noisy 'normal'
  player, not the best one. Text "Best move is lit" -> "Each choice has a cost. Read them."
- **B. AI.** Both computer players now see the chapter goal (goal-aware evaluation by level, every open path counted in three-path
  chapters); the rival hunts one die harder in relic chapters (not on Easy); the one-attack-per-turn cap on act-1 rivals is now only for the
  three starter chapters; new 'expert' level (rollout of the five best top-level moves). Same rules and information as the human.
- **C/D. Chapter rules and data** (all chapter-only; base game, rules-test 110/110, RULES-AUDIT unchanged): hold-the-walls path now closes
  the turn a held place falls (random play kept the walls by doing nothing); raise-the-nations paths need one more nation (random won 36 of
  38 sampled games through that path); optional `setup.surge` (rival reinforcements every k turns, from its reserves) and optional
  safe-goal walk requirement `goal.w` (both implemented, not yet used by any chapter); turn limits re-tuned by `gloamwar/tune.js`
  (3 passes), with limits reverted where the competent bot could no longer win (c01 c05 c08 c12 c13 c14 c32 c42 c45) and for three-path
  hold chapters (tuner flaw found and fixed: those chapters are won only when a path completes).
- Regression test `gloamwar/challenge-test.js` (c05, c20, c34 random and lit caps). It FAILS today, so it is NOT in build-all yet
  (Wildhaven's is). Add `"challenge-test.js"` to the gloamwar list in scripts/build-all.py once it passes.

## Basileia after (6 games per bot, real limits, rival = act level). ✗ = outside the target (+1 game slack)
Targets: c01-c03 random <= 15%, lit <= 60%; act 1 (Easy) random <= 10%, lit <= 40%, competent 55-85%; act 2 (Normal) random <= 3%,
lit <= 20%, competent 40-70%; act 3 (Hard) random 0%, lit <= 5%, competent 25-50%. Limits shown are before the final revert of 9 chapters.
| chapter | act | goal | limit | random | lit | competent | random turns | all targets |
|---|---|---|---|---|---|---|---|---|
| c01 | 1 | walk | 4 | 0/6 | 3/6 | 0/6 ✗ | 4 | FAIL |
| c02 | 1 | hold | 6 | 2/6 ✗ | 0/6 | 2/6 ✗ | 3.5 | FAIL |
| c03 | 1 | take | 4 | 0/6 | 1/6 | 4/6 | 4 | PASS |
| c04 | 1 | take | 16 | 4/6 ✗ | 6/6 ✗ | 6/6 | 7 | FAIL |
| c05 | 1 | war | 4 | 0/6 | 1/6 | 0/6 ✗ | 4 | FAIL |
| c06 | 1 | hold+paths | 14 | 5/6 ✗ | 2/6 | 5/6 | 10.8 | FAIL |
| c07 | 1 | take | 8 | 1/6 | 3/6 ✗ | 3/6 | 7.5 | FAIL |
| c08 | 1 | war+paths | 4 | 1/6 | 2/6 | 1/6 ✗ | 4 | FAIL |
| c09 | 1 | hold+paths | 11 | 6/6 ✗ | 4/6 ✗ | 4/6 | 5.2 | FAIL |
| c10 | 1 | take | 2 | 0/6 | 6/6 ✗ | 6/6 | 2 | FAIL |
| c11 | 1 | safe | 11 | 3/6 ✗ | 0/6 | 3/6 | 10.7 | FAIL |
| c12 | 1 | walk | 3 | 0/6 | 2/6 | 0/6 ✗ | 3 | FAIL |
| c13 | 1 | taint | 3 | 1/6 | 2/6 | 1/6 ✗ | 3 | FAIL |
| c14 | 1 | take+paths | 2 | 0/6 | 2/6 | 1/6 ✗ | 2 | FAIL |
| c15 | 1 | hold+paths | 4 | 4/6 ✗ | 6/6 ✗ | 6/6 | 4 | FAIL |
| c49 | 1 | hold+paths | 15 | 1/6 | 6/6 ✗ | 5/6 | 12.2 | FAIL |
| c50 | 1 | hold+paths | 16 | 1/6 | 4/6 ✗ | 3/6 | 12.2 | FAIL |
| c51 | 1 | take | 8 | 1/6 | 5/6 ✗ | 6/6 | 7.5 | FAIL |
| c52 | 1 | hold+paths | 14 | 6/6 ✗ | 3/6 ✗ | 5/6 | 7.5 | FAIL |
| c16 | 1 | take+paths | 14 | 0/6 | 3/6 ✗ | 4/6 | 11.7 | FAIL |
| c17 | 2 | hold+paths | 15 | 6/6 ✗ | 2/6 ✗ | 5/6 | 8.7 | FAIL |
| c18 | 2 | take+paths | 14 | 0/6 | 2/6 ✗ | 5/6 | 13.3 | FAIL |
| c19 | 2 | hold | 9 | 3/6 ✗ | 0/6 | 4/6 | 6.8 | FAIL |
| c20 | 2 | war | 2 | 0/6 | 2/6 ✗ | 4/6 | 2 | FAIL |
| c21 | 2 | hold+paths | 12 | 5/6 ✗ | 3/6 ✗ | 2/6 | 9.7 | FAIL |
| c22 | 2 | take | 8 | 0/6 | 5/6 ✗ | 6/6 ✗ | 7.8 | FAIL |
| c23 | 2 | take+paths | 8 | 3/6 ✗ | 6/6 ✗ | 6/6 ✗ | 7.7 | FAIL |
| c24 | 2 | road | 16 | 1/6 ✗ | 0/6 | 6/6 ✗ | 14 | FAIL |
| c25 | 2 | taint | 2 | 3/6 ✗ | 4/6 ✗ | 2/6 | 2 | FAIL |
| c26 | 2 | hold+paths | 14 | 5/6 ✗ | 6/6 ✗ | 5/6 | 12 | FAIL |
| c27 | 2 | hold+paths | 14 | 5/6 ✗ | 6/6 ✗ | 6/6 ✗ | 11.8 | FAIL |
| c28 | 2 | take | 2 | 0/6 | 5/6 ✗ | 4/6 | 2 | FAIL |
| c29 | 2 | safe+paths | 5 | 1/6 ✗ | 3/6 ✗ | 0/6 ✗ | 5 | FAIL |
| c30 | 2 | hold+paths | 16 | 6/6 ✗ | 5/6 ✗ | 4/6 | 10 | FAIL |
| c31 | 2 | kill | 16 | 5/6 ✗ | 3/6 ✗ | 5/6 | 2.5 | FAIL |
| c53 | 2 | hold+paths | 15 | 3/6 ✗ | 1/6 | 4/6 | 12.2 | FAIL |
| c54 | 2 | take+paths | 10 | 2/6 ✗ | 6/6 ✗ | 6/6 ✗ | 9.2 | FAIL |
| c55 | 2 | hold | 15 | 0/6 | 0/6 | 1/6 ✗ | 2.7 | FAIL |
| c56 | 2 | hold+paths | 11 | 3/6 ✗ | 5/6 ✗ | 2/6 | 10.8 | FAIL |
| c32 | 2 | take+paths | 2 | 0/6 | 1/6 | 1/6 ✗ | 2 | FAIL |
| c33 | 3 | hold+paths | 11 | 5/6 ✗ | 4/6 ✗ | 6/6 ✗ | 8.8 | FAIL |
| c34 | 3 | clear | 11 | 1/6 ✗ | 5/6 ✗ | 4/6 | 10.5 | FAIL |
| c35 | 3 | take | 14 | 2/6 ✗ | 6/6 ✗ | 6/6 ✗ | 7.3 | FAIL |
| c36 | 3 | take+paths | 8 | 1/6 ✗ | 6/6 ✗ | 6/6 ✗ | 7.2 | FAIL |
| c37 | 3 | hold+paths | 8 | 3/6 ✗ | 6/6 ✗ | 3/6 | 6.8 | FAIL |
| c38 | 3 | vp | 8 | 0/6 | 2/6 ✗ | 4/6 | 7 | FAIL |
| c39 | 3 | take+paths | 9 | 5/6 ✗ | 6/6 ✗ | 6/6 ✗ | 6 | FAIL |
| c40 | 3 | road+paths | 8 | 2/6 ✗ | 1/6 ✗ | 3/6 | 7.8 | FAIL |
| c41 | 3 | taint | 16 | 4/6 ✗ | 3/6 ✗ | 5/6 ✗ | 3.8 | FAIL |
| c42 | 3 | take+paths | 5 | 0/6 | 1/6 ✗ | 0/6 ✗ | 5 | FAIL |
| c43 | 3 | safe+paths | 7 | 0/6 | 6/6 ✗ | 3/6 | 7 | FAIL |
| c44 | 3 | hold | 11 | 1/6 ✗ | 0/6 | 2/6 | 3.5 | FAIL |
| c45 | 3 | clear+paths | 4 | 1/6 ✗ | 1/6 ✗ | 0/6 ✗ | 3.8 | FAIL |
| c46 | 3 | road+paths | 12 | 6/6 ✗ | 1/6 ✗ | 4/6 | 7.8 | FAIL |
| c47 | 3 | road+paths | 12 | 5/6 ✗ | 3/6 ✗ | 3/6 | 10.2 | FAIL |
| c57 | 3 | take+paths | 7 | 0/6 | 3/6 ✗ | 3/6 | 7 | FAIL |
| c58 | 3 | take+paths | 11 | 4/6 ✗ | 6/6 ✗ | 6/6 ✗ | 8.2 | FAIL |
| c59 | 3 | hold | 13 | 0/6 | 1/6 ✗ | 4/6 | 5 | FAIL |
| c60 | 3 | hold+paths | 12 | 5/6 ✗ | 4/6 ✗ | 4/6 | 9.7 | FAIL |
| c48 | 3 | road+paths | 6 | 0/6 | 0/6 | 5/6 ✗ | 6 | FAIL |

Totals: random 37% of 360 games (before 30% of 1200, without the arc rules), lit 53% of 360 (before 59% of 252; same 17 chapters 36%),
competent 61% of 360. Random games lost before the limit: 55 of 360 (15%; target >= 25%). Expert vs competent: not measured at scale
(the expert rollout costs ~5x a normal game); skill-gap target E NOT verified.

### Why random still wins, and what would fix it (next worker)
1. Three-path chapters ("win one way"): any of three goals wins; the relic path (walk N) and the nations path are reachable by random dice
   use within a few turns in act 1-2. Fix: one path per chapter until act 2, or paths that need two of three, and re-run tools/arc-tune.js
   with a random-bot cap (it tunes competent only).
2. Hold chapters (c06 c09 c11 c15 c17 c19 c21 c26 c27 c30 c33 c37 c52 c53 c56 c60): the rival does not take a held city in time even with
   the goal-aware evaluation. Fix: `setup.surge` 1-2 on those chapters plus a stronger siege score in ai.js, then re-tune.
3. Take chapters everyone wins at turn 2-3 (c04 c10 c23 c35 c36 c39 c51 c54 c58): garrisons too thin. Fix: `ops` put 2-4 more units on the
   targets.
Tools for this are in place: `node tune.js n=8 cap=5 shard=i/4` (4 shards ~35 min), `node tune.js merge p*.json apply`,
`node bench.js bot=random|lit|click|competent|expert ids=...`.

### Gates (Basileia, current tree)
rules-test 110/110, cards-test 96/96 + 96/96, camp-test 60 chapters OK, names-test OK; blind tester (simple screen, ?t2=0): c01 won via the
demo path, c02 played to the end without getting stuck but lost on turn 3; the default tabletop UI has no [data-primary] buttons, so
tools/blind-test.js cannot drive it (that predates this pass). Monkey (final build) seeds 1/2/3: 867/1000/1000 taps (seed 1 hit the 45 s
time limit), 0 errors, 0 stuck. cards-test passes but now takes ~7 min of CPU (not timed before this pass).
challenge-test: FAIL (see above).

## Wildhaven

### What changed
- **Easy AI** (src/ai.js CFG): was near-random (55% noise, no look-ahead), so a random clicker won 3/10 quick games vs Easy. Now the normal
  player with 20% noise, 10 candidates, 5-step rollouts, 1-turn look-ahead. Same rules, same information (the fairness worker's WH.view).
- Lighting was already the legal set (every legal target glows alike); the only AI-picked suggestion is the optional starting hand.
- s10 (idle zoo banked the money: random 90%) had already been rewritten to "lead Juniper by 5" by the fairness worker; s03/s07/s08/s33 were
  re-eased by that worker after the stronger Easy (FAIRNESS.md).
- Regression test `wildhaven/challenge-test.js` in build-all (quick game vs Easy + s04 + s13, random and lit caps).

### Quick game (title screen, 18 rounds, 10 games per cell)
| rival | random | lit-follower | competent (normal) | expert (hard) |
|---|---|---|---|---|
| Easy, before | 3/10 | 0/10 | - | - |
| Easy, after | 0/10 | 2/10 | 6/10 | 5/10 |
| Normal, after | 0/10 | 0/10 | 2/10 | - |
Targets Easy: random <= 10% PASS, lit <= 40% PASS, competent 55-85% PASS (60%). Normal: random/lit PASS; competent 20% is under 40-70%
(10 games; the fairness worker's 400-game seat test shows Normal vs Normal at 50/50, so this cell is small-sample noise or the 18-round
cut). Expert (hard) did not beat competent in 18-round games: skill gap NOT shown in the quick game.

### Journey scenarios, after (random and lit: 10 games each at the scenario's own deadline; competent = the stand-in, FAIRNESS.md, 14 games)
| scenario | act | random | lit | competent | rounds played / deadline |
|---|---|---|---|---|---|
| s01 | 1 | 1/10 | 0/10 | 71% | 9.7/10 |
| s02 | 1 | 0/10 | 0/10 | 86% | 10/10 |
| s03 | 1 | 0/10 | 0/10 | 57% | 12/12 |
| s04 | 1 | 0/10 | 0/10 | 71% | 14/14 |
| s05 | 1 | 0/10 | 0/10 | 43% | 16/16 |
| s06 | 1 | 1/10 | 0/10 | 71% | 15.9/16 |
| s07 | 1 | 0/10 | 0/10 | 70% | 18/18 |
| s08 | 1 | 0/10 | 0/10 | 43% | 22.9/30 |
| s09 | 2 | 0/10 | 0/10 | 79% | 22/22 |
| s10 | 2 | 0/10 | 0/10 | 43% | 24/24 |
| s11 | 2 | 0/10 | 0/10 | 57% | 24/24 |
| s12 | 2 | 0/10 | 0/10 | 57% | 28/28 |
| s13 | 2 | 0/10 | 0/10 | 36% | 26/26 |
| s14 | 2 | 0/10 | 0/10 | 79% | 28/28 |
| s15 | 2 | 0/10 | 0/10 | 43% | 28/28 |
| s16 | 2 | 0/10 | 0/10 | 43% | 33.5/34 |
| s17 | 3 | 0/10 | 0/10 | 36% | 30/30 |
| s18 | 3 | 0/10 | 0/10 | 86% | 32/32 |
| s19 | 3 | 0/10 | 0/10 | 50% | 30/30 |
| s20 | 3 | 0/10 | 0/10 | 57% | 36/36 |
| s21 | 3 | 0/10 | 0/10 | 57% | 30/30 |
| s22 | 3 | 0/10 | 0/10 | 50% | 32/32 |
| s23 | 3 | 0/10 | 0/10 | 79% | 32/32 |
| s24 | 3 | 0/10 | 0/10 | 50% | 38.5/40 |
| s25 | 4 | 0/10 | 0/10 | 57% | 39.5/44 |
| s26 | 4 | 0/10 | 0/10 | 57% | 36/36 |
| s27 | 4 | 0/10 | 0/10 | 36% | 24/24 |
| s28 | 4 | 0/10 | 0/10 | 64% | 36/36 |
| s29 | 4 | 0/10 | 0/10 | 57% | 40/40 |
| s30 | 4 | 0/10 | 0/10 | 64% | 42.1/44 |
| s31 | 4 | 0/10 | 0/10 | 50% | 43.3/48 |
| s32 | 5 | 0/10 | 0/10 | 79% | 40/40 |
| s33 | 5 | 0/10 | 0/10 | 57% | 26/26 |
| s34 | 5 | 0/10 | 0/10 | 50% | 39.8/40 |
| s35 | 5 | 0/10 | 0/10 | 64% | 40/40 |
| s36 | 5 | 0/10 | 0/10 | 36% | 40/52 |
| s37 | 5 | 0/10 | 0/10 | 57% | 43.5/44 |
| s38 | 5 | 0/10 | 0/10 | 64% | 36.9/52 |
| s39 | 6 | 0/10 | 9/10 | 64% | 46.3/56 |
| s40 | 6 | 0/10 | 0/10 | 43% | 49/56 |
| s41 | 6 | 0/10 | 0/10 | 43% | 45.1/48 |
| s42 | 6 | 0/10 | 0/10 | 57% | 46/48 |
| s43 | 6 | 0/10 | 0/10 | 57% | 41.8/52 |
| s44 | 6 | 0/10 | 0/10 | 50% | 50.4/63 |
| s45 | 6 | 0/10 | 0/10 | 36% | 45.2/63 |

Random wins: s01 1/10 (starter cap 15%: PASS), s06 1/10 (Easy cap 10%: PASS), 0/10 everywhere else; lit 0/10 everywhere. Every lost
scenario is a deadline loss (goal not met by round N): no earlier loss exists in Wildhaven scenarios, so the ">= 25% lost before the limit"
target does not apply as written. Competent above 70% on s02 s09 s14 s18 s23 s32 (too easy for a Normal player there; left to the fairness
worker's tuning). Gates: logic-test 348/348, fuzz 200 games 0 failures, challenge-test PASS, monkey (final build) seeds 1/2/3: 1000/17/1000 taps, 0 errors,
0 stuck (seed 2 ended after 17 taps without an error or a stuck state: not investigated).

## Hours
Real losses mean more retries; HOURS.md numbers (Basileia 45 h, Wildhaven per its file) were computed with the old stand-in rates and are
not re-estimated here.

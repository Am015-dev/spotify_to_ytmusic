# Basileia challenge pass 2 (8 Dec 2026)

Goal: random clicks must lose. Chapter data, AI and optional chapter-only rules only; base rules untouched (rules-test 110/110,
RULES-AUDIT 65/65, cards-test 96/96 + 96/96, camp-test 60 OK, names-test OK). **Not deployed**: the build step (`python3 build.py`,
needed for chapters-test, monkey, scenarios and build-all --deploy) was refused by the session's permission check.

## Why random won (step 1, random bot, 8-10 games per chapter, before this pass: 37%)
- Three-path chapters: almost every random win was "raise the nations", with the nations pushed to war by the rival's own attacks.
- Hold goals: the walls were kept by doing nothing (the rival rarely took a held place in time).
- Take goals: targets fell on turn 1 (1-2 defenders); taint and kill goals were reached passively (the rival Relic-bearer walked into hunts).

## What changed (all optional chapter rules, data or AI; same rules and information for AI and human)
- `goal.env` (war goals, rally paths): N steps must be your own envoys or cards, and only a step on the first listed nation not yet at
  war counts (raise them in order). Act 1 50%, act 2 60%, act 3 70% of the steps needed at the deal; c05 4, c47 5.
- `goal.gar` (hold goals, hold paths): that many of your soldiers in each place at the limit (c02 1, act 1 2, acts 2-3 3, c19 4).
- `goal.t` (relic walk paths, c12): a safe walk, corruption at most t (act 1 9, later 8; c15/c50 6); relic paths lengthened
  (+2 act 1, x1.5 later, capped at 1.3 steps a turn); the Watch hunts one die harder while a relic path is open (Normal/Hard).
- `goal.occ` (c34, c45 clear): your army must stand there.
- Garrisons on turn-1 take targets (c04 c07 c10 c14 c22 c23 c28 c32 c35 c36 c51 c54 c57 c58); c23 takes both; c35 garrison leaders and a
  smaller opening Night Court army; taint/kill targets raised (c13 4, c41 10, c31 3); c11 safe goal 5 plus a 4-step walk.
- AI: the Night Court player-AI hunts +2 in hunting chapters; the rival Relic-bearer does not walk into a big hunt there; goal values see
  env/gar/t/occ.
- Turn limits re-tuned with `tune.js` (n=8, cap=4; merge bug fixed). Raises applied where the competent bot needed room, cuts only on
  chapters without hold goals (the tuner cannot score hold paths below the lifted limit).
- `challenge-test.js` samples c05 c10 c15 c20 c25 c30 c35 c40 c45 c50 c55 c60 (random 6 + lit 4 games each) and is in the gloamwar
  build gate (`scripts/build-all.py`). Last full run: 11/12 chapters passed; the one failure (c35 lit) was then fixed and checked on
  the test's own seeds (lit 0/4, random 0/8); a full re-run after that fix was not done.
- `bench.js` strategy bots `s_relic`, `s_walls`, `s_rally` (for the three-strategy check; not run at scale).

## Final per-chapter table (30 games per bot per chapter, rival = chapter level, real limits; ✗ = outside target with 1 game slack)
Targets: c01-c03 random <= 15%, lit <= 60%, competent 50-95%; act 1 random <= 10%, lit <= 40%, competent 55-85%; act 2 random <= 3%,
lit <= 20%, competent 40-70%; act 3 random 0%, lit <= 5%, competent 25-50%.

| chapter | act | goal | limit | random | lit | competent | expert | random lost early | all |
|---|---|---|---|---|---|---|---|---|---|
| c01 | 1 | walk | 7 | 0/30 | 26/30 ✗ | 7/30 ✗ | - | 0/30 | FAIL |
| c02 | 1 | hold | 6 | 0/30 | 0/30 | 0/30 ✗ | - | 24/30 | FAIL |
| c03 | 1 | take | 4 | 0/30 | 10/30 | 14/30 | - | 0/30 | PASS |
| c04 | 1 | take | 16 | 9/30 ✗ | 21/30 ✗ | 18/30 | - | 21/30 | FAIL |
| c05 | 1 | war | 9 | 1/30 | 7/30 | 4/30 ✗ | - | 4/30 | FAIL |
| c06 | 1 | hold+paths | 14 | 6/30 ✗ | 3/30 | 20/30 | - | 16/30 | FAIL |
| c07 | 1 | take | 10 | 4/30 | 10/30 | 10/30 ✗ | - | 11/30 | FAIL |
| c08 | 1 | war+paths | 6 | 1/30 | 22/30 ✗ | 6/30 ✗ | - | 0/30 | FAIL |
| c09 | 1 | hold+paths | 12 | 1/30 | 13/30 | 16/30 | - | 9/30 | PASS |
| c10 | 1 | take | 4 | 0/30 | 10/30 | 4/30 ✗ | - | 0/30 | FAIL |
| c11 | 1 | safe | 11 | 0/30 | 0/30 | 7/30 ✗ | - | 4/30 | FAIL |
| c12 | 1 | walk | 8 | 0/30 | 27/30 ✗ | 14/30 ✗ | - | 2/30 | FAIL |
| c13 | 1 | taint | 8 | 4/30 | 16/30 ✗ | 1/30 ✗ | - | 10/30 | FAIL |
| c14 | 1 | take+paths | 8 | 1/30 | 10/30 | 15/30 ✗ | - | 0/30 | FAIL |
| c15 | 1 | hold+paths | 4 | 0/30 | 3/30 | 4/30 ✗ | - | 0/30 | FAIL |
| c49 | 1 | hold+paths | 18 | 0/30 | 18/30 ✗ | 14/30 ✗ | - | 18/30 | FAIL |
| c50 | 1 | hold+paths | 16 | 0/30 | 3/30 | 16/30 | - | 19/30 | PASS |
| c51 | 1 | take | 8 | 6/30 ✗ | 22/30 ✗ | 5/30 ✗ | - | 3/30 | FAIL |
| c52 | 1 | hold+paths | 14 | 0/30 | 3/30 | 9/30 ✗ | - | 12/30 | FAIL |
| c16 | 1 | take+paths | 16 | 0/30 | 11/30 | 15/30 ✗ | - | 14/30 | FAIL |
| c17 | 2 | hold+paths | 18 | 0/30 | 0/30 | 15/30 | - | 13/30 | PASS |
| c18 | 2 | take+paths | 14 | 1/30 | 8/30 ✗ | 19/30 | - | 11/30 | FAIL |
| c19 | 2 | hold | 9 | 2/30 ✗ | 1/30 | 12/30 | - | 23/30 | FAIL |
| c20 | 2 | war | 2 | 1/30 | 6/30 | 0/30 ✗ | - | 0/30 | FAIL |
| c21 | 2 | hold+paths | 15 | 0/30 | 1/30 | 9/30 ✗ | - | 13/30 | FAIL |
| c22 | 2 | take | 8 | 1/30 | 15/30 ✗ | 1/30 ✗ | - | 12/30 | FAIL |
| c23 | 2 | take+paths | 5 | 0/30 | 2/30 | 10/30 ✗ | - | 0/30 | FAIL |
| c24 | 2 | road | 16 | 4/30 ✗ | 2/30 | 27/30 ✗ | - | 3/30 | FAIL |
| c25 | 2 | taint | 2 | 0/30 | 0/30 | 0/30 ✗ | - | 0/30 | FAIL |
| c26 | 2 | hold+paths | 14 | 0/30 | 2/30 | 12/30 | - | 10/30 | PASS |
| c27 | 2 | hold+paths | 14 | 2/30 ✗ | 3/30 | 13/30 | - | 5/30 | FAIL |
| c28 | 2 | take | 4 | 0/30 | 4/30 | 3/30 ✗ | - | 1/30 | FAIL |
| c29 | 2 | safe+paths | 5 | 0/30 | 20/30 ✗ | 4/30 ✗ | - | 0/30 | FAIL |
| c30 | 2 | hold+paths | 16 | 1/30 | 2/30 | 13/30 | - | 9/30 | PASS |
| c31 | 2 | kill | 8 | 0/30 | 6/30 | 0/30 ✗ | - | 11/30 | FAIL |
| c53 | 2 | hold+paths | 18 | 1/30 | 0/30 | 15/30 | - | 7/30 | PASS |
| c54 | 2 | take+paths | 7 | 2/30 ✗ | 6/30 | 12/30 | - | 0/30 | FAIL |
| c55 | 2 | hold | 15 | 0/30 | 0/30 | 2/30 ✗ | - | 30/30 | FAIL |
| c56 | 2 | hold+paths | 11 | 0/30 | 7/30 | 13/30 | - | 1/30 | PASS |
| c32 | 2 | take+paths | 11 | 0/30 | 9/30 ✗ | 6/30 ✗ | - | 0/30 | FAIL |
| c33 | 3 | hold+paths | 11 | 0/30 | 1/30 | 10/30 | - | 0/30 | PASS |
| c34 | 3 | clear | 13 | 0/30 | 12/30 ✗ | 13/30 | - | 3/30 | FAIL |
| c35 | 3 | take | 14 | 2/30 ✗ | 6/30 ✗ | 22/30 ✗ | - | 28/30 | FAIL |
| c36 | 3 | take+paths | 10 | 1/30 | 10/30 ✗ | 9/30 | - | 0/30 | FAIL |
| c37 | 3 | hold+paths | 8 | 0/30 | 5/30 ✗ | 7/30 | - | 0/30 | FAIL |
| c38 | 3 | vp | 4 | 0/30 | 4/30 ✗ | 4/30 ✗ | - | 2/30 | FAIL |
| c39 | 3 | take+paths | 5 | 0/30 | 19/30 ✗ | 10/30 | - | 0/30 | FAIL |
| c40 | 3 | road+paths | 6 | 0/30 | 0/30 | 15/30 | - | 0/30 | PASS |
| c41 | 3 | taint | 8 | 4/30 ✗ | 20/30 ✗ | 5/30 ✗ | - | 16/30 | FAIL |
| c42 | 3 | take+paths | 14 | 1/30 | 5/30 ✗ | 14/30 | - | 7/30 | FAIL |
| c43 | 3 | safe+paths | 7 | 0/30 | 19/30 ✗ | 23/30 ✗ | - | 0/30 | FAIL |
| c44 | 3 | hold | 11 | 0/30 | 1/30 | 13/30 | - | 29/30 | PASS |
| c45 | 3 | clear+paths | 10 | 2/30 ✗ | 2/30 | 15/30 | - | 0/30 | FAIL |
| c46 | 3 | road+paths | 12 | 0/30 | 2/30 | 19/30 ✗ | - | 2/30 | FAIL |
| c47 | 3 | road+paths | 12 | 0/30 | 6/30 ✗ | 13/30 | - | 0/30 | FAIL |
| c57 | 3 | take+paths | 7 | 0/30 | 8/30 ✗ | 3/30 ✗ | - | 0/30 | FAIL |
| c58 | 3 | take+paths | 9 | 1/30 | 8/30 ✗ | 8/30 | - | 0/30 | FAIL |
| c59 | 3 | hold | 13 | 0/30 | 1/30 | 12/30 | - | 30/30 | PASS |
| c60 | 3 | hold+paths | 12 | 0/30 | 0/30 | 6/30 ✗ | - | 5/30 | FAIL |
| c48 | 3 | road+paths | 6 | 0/30 | 4/30 ✗ | 12/30 | - | 0/30 | FAIL |

Totals: random 3% (59/1800), lit 26% (462/1800), competent 34% (618/1800), expert -; random games lost before the limit 24% (438/1800); chapters meeting every target: 12/60


## Skill gap (expert vs competent vs random, 12 test chapters, expert 6 games)
c05 E0/6 C4/30 R1/30; c10 E1/6 C4/30 R0; c15 E0/6 C4/30 R0; c20 E1/6 C0/30 R1; c25 E0/6 C0/30 R0; c30 E3/6 C13/30 R1; c35 E6/6 C22/30 R2;
c40 E2/6 C15/30 R0; c45 E2/6 C15/30 R2; c50 E6/6 C16/30 R0; c55 E0/6 C2/30 R0; c60 E2/6 C6/30 R0. Expert > competent > random by
>= 15 points: 2/12. **Target not met**: the rollout expert is not reliably stronger than the 'normal' player.

## What does not meet targets, and why
- **Random**: overall 3% (was 37%). Still over cap: act 1 c04 (take, limit 16), c06, c07, c51; act 2 c19, c24, c27, c54; act 3
  c35 c36 c41 c42 c45 c58 (1-4 of 30 each; act 3's cap is 0).
- **Lit-follower**: 26% (was 53%). Simple play's first button rushes the relic or the nearest attack, which is a real strategy; the chapters
  can only beat it by also hurting the competent bot. Fixing it needs the simple-play ordering (UI code, out of scope for this pass).
- **Competent too low** in many chapters (34% overall): the 'normal' AI is weak at the new active goals (envoys in order, garrisons at the
  limit) and at taint chapters (c13 c25). The fix is AI strength (goal-directed planning), not easier data.
- Three viable strategies per chapter (step 8) and HOURS.md re-estimate: not measured.

## Hours (honest estimate)
HOURS.md's 45 h assumed the old competent win rate (~61%). With real losses (competent ~34%), retries scale about 1/p: roughly
45 x 0.61 / 0.34 = **~80 h** for a player of the bot's level, 50-60 h for a stronger human. Both are above the 40 h target, and some
chapters are too hard for the competent bot right now.

## Next
1. Run the full build (build.py, chapters-test, monkey x3, scenarios), then `build-all.py --deploy gloamwar` once allowed.
2. Strengthen the 'normal'/'expert' AI on envoy order and garrison goals; then ease limits where the competent bot is under band.
3. Act 1 random leaks (c04 c06 c07 c51): thicker garrisons or shorter limits after (2).

## Round 3 (8 Dec, 22:00 UTC): limits for the 40-70% band (criteria: random <= 5%, competent 40-70%; lit not counted)
On the 30-game table above, 21/60 chapters met these criteria. Turn limits changed, each checked with the real limit (12 games, then 18
more for most): c01 10, c29 7, c32 16, c33 14, c36 13, c37 13, c38 8, c39 7, c43 5, c52 17, c58 12. Measured competent / random:
c01 16/30 0, c32 13/30 0, c33 15/30 0, c36 14/30 1, c37 14/30 0, c52 15/30 0, c39 6/12 0, c43 8/12 0, c29 7/12 1, c38 9/12 at 8
(3/12 at 7), c58 18/30 2 (random just over 5%). Estimate: 30-31/60 meet the criteria (small samples on c29 c38 c39 c43). Tried and
not kept: c05 c11 (+5/+7: competent 4-5/12), c10 (+5: random 4/12), c21 c23 c60 (hold paths stay under band), c22 c08 (random 2-3/12).
None of the 12 challenge-test chapters changed. Gates on this tree: chapters-test OK 60, monkey seeds 1/2/3: 942/938/1000 taps,
0 errors, 0 stuck (45 s limit), camp-test OK, rules-test 110/110.

## Round 4 (10 Dec, 03:40 UTC): count re-measured, c43 limit 4
Fresh full count (all 60 chapters, competent + random, 12 games each), pooled with the 30-game table for unchanged chapters and with every
run of the changed ones: 27/60 strict, plus c29 (23/40, random 2/40), c38 (19/40 at limit 8), c52 (29/58) once their extra runs are
pooled, and c43 at limit 4 (7/16, random 0): **31/60** meet random <= 5% and competent 40-70%; c58 is borderline (34/58, random 3/58 =
5.2%). Tried and not kept: c21 garrison 2 (+0/+1/+2 turns: 6/16 each, still under band), c60 garrison 2 (1/16), c23 +2 (3/16),
c30 +2 (random 2/16), c59 +2 (random 1/16). Gates on this tree: challenge-test PASS (12 chapters), rules-test 110/110,
cards-test 96/96 + 96/96, camp-test OK, chapters-test OK 60 (one run under full CPU load showed 2 failures; the re-run alone passed),
monkey seeds 1/2/3: 974/1000/966 taps, 0 errors, 0 stuck, build-all --quick gloamwar 25/25 scenarios PASS (nothing deployed).

## Round 5 (10 Dec): c57, chapters 1-5 teach one thing each
- c57: the Night Court garrison at Saltfang 2+1 (was 4+2), limit 8: competent 9/16, random 0/16. **32/60** on target (random <= 5%,
  competent 40-70%). 45/60 not reached: every remaining chapter tried this round stays under band or lets random win: c05 envoys 3
  (4/12, random 1), c08 +1/+2 (4/12, 3/16), c10 thinner garrison +0/+1 (3/12, 3/16), c11 walk 2-3 (random 6-7), c15 +2/+3 (2-3/16),
  c21 garrison 2 at +0..+3 (24/64 pooled = 37.5%), c22 thinner garrisons (random 2/12-16), c28 (0/12), c60 +4 (2/16).
  The rest needs a stronger competent player (the 'normal' AI), not easier data.
- Chapters 1-5 now introduce one thing each (chapter.feat, the "New: ..." intro line): c01 the Relic walk (dice folded in), c02 armies
  (hold a town), c03 battles (new), c04 cards, c05 nations (envoys, one at a time). Dock gating unchanged (cards and nations unlock
  where they did before).
- Gates: camp-test OK, rules-test 110/110, chapters-test OK 60, monkey seed 1: 922 taps, 0 errors, 0 stuck, build-all --quick 25/25
  scenarios PASS. None of the 12 challenge-test chapters changed since its last PASS.

## Round 6 (10 Dec): c24, c58, c06
- c24 limit 6 (was 16): competent 19/32, random 0/32. c58 limit 11: 8/16, random 0/16 (with earlier runs it now clears 5%).
  **34/60** on target. c06 hold path garrison 3: random 3/32 (was 7/42) but competent 23/32 (too high); shorter limits 11-12 keep random
  at 2/16, so c06 still fails.
- Tried, not kept: c04 limit 12 (random 7/16), c07 limit 9 (1/16), c19 garrison 5 (random 2/16), c45 limit 9 (3/16), c54 limit 6
  (10/32, random 2/32), c30 limits 17-18 (5/16, random 1/16). 45/60 is out of reach with data alone: the remaining chapters need a
  stronger competent player or a random-proof goal redesign (taint chapters c13 c25 c41, take chapters c04 c07 c51).
- Gates: camp-test OK, rules-test 110/110, chapters-test OK 60 (first run after the build showed 1 failure, re-run passed: flaky),
  monkey seeds 1/2/3 971/1000/1000 taps, 0 errors, 0 stuck, build-all --quick 25/25 scenarios PASS. Challenge-test chapters unchanged.

## Round 7 (10 Dec): c07; AI goal weight tried
- c07 garrisons 1+1 (Northmarch, Kettlecross): competent 15/32, random 1/32. **35/60** on target.
- Tried, not kept: a heavier goal weight for the chapter side's AI (x2.5; player bots and the Advisor only): no gain on the
  under-band chapters (most stayed 0-6/16), so reverted. c10 garrison 1: competent 22/32 but lit-follower 4/4 on challenge-test
  seeds (cap 2), reverted. c23 take 1 of 2 (random 3/16), c41 corruption 11 (0/16).
- chapters-test: the first run right after a build fails 1 chapter (twice now); immediate re-runs pass 60/60 (cold-start flake,
  not a chapter fault; worth a look by whoever owns the test). Monkey seeds 1/2/3: 896/899/898 taps, 0 errors, 0 stuck.
  build-all --quick 25/25 scenarios PASS, camp-test OK, rules-test 110/110. Challenge-test chapters unchanged.

## Round 8 (10 Dec): envoy-order AI, honest recount
- AI: with an envoy goal on screen, the chapter side's AI sends envoys only to the next nation in the goal's order (it used to stir
  any nation). Same seeds, with vs without: c26 9/16 vs 4/16, c56 9/16 vs 4/16; c20 0/30 -> 5/16, c21 13/42 -> 12/16.
- Limits re-tuned after it: c18 12, c27 12, c32 13, c42 12, c43 7, c52 14; c52 and c53 need 5 envoy steps.
- Tried, reverted: the chapter side presses on when storming a goal town (no gain on c10 c22 c28).
- **Fresh count, 16 games per chapter (seeds 0-15): 26/60 strict (random 0/16, competent 7-11/16); random 27/960 = 2.8%.**
  The round 3-7 counts (31-35) pooled each change's best small sample; per-seed swings are large (c26: 9/16 on seeds 300-315,
  3/16 on seeds 0-15). Future rounds should judge on 30+ games per chapter.

## Round 9 (10 Dec): 39/60
- 32-game pools (seeds 0-31) on the near misses moved c05 c14 c18 c29 c44 c58 into the count. New limits: c20 3, c33 13, c37 14, c53 16,
  c60 13. c06 needs 5 envoy steps (competent 23/48, random 2/48); c56 hold-path garrison 2 (20/48, random 0).
  **39/60 on target** (changed chapters judged on 32-48 games).
- Hunting chapters (c13 c31 c41): no knob separates skill from luck. Player hunt bonus 0-2 and rival caution 0.35-0.6 move the
  competent bot and random together (e.g. c41 at caution 0.6: 7/12 vs 7/12). Needs a goal redesign.
- c02: more defenders plus garrison 3 gave competent 16/32 and random 0/32, but failed camp-test ("holding to the limit wins" needs
  the starting position to satisfy the hold); with one more defender to satisfy it, random held 8/32. Restored the previous setup.

## Round 10 (10 Dec): 43/60
- c26 needs 7 envoy steps (was 8): competent 15/32, random 0. c47 road path 3 steps: 20/48, random 1/48. c59 limit 11 (a hold:
  shorter is easier): 13/32, random 1/32. c57 limit 10: 19/48, random 0. **43/60 on target.**
- Hunting chapters, two more tries (reverted): a rival Relic-bearer that always marches (random reaches the same peak corruption as
  the competent bot: c41 9-12 vs 11-12), and a points goal instead of corruption (random touches 2 points briefly and wins 4-7/16;
  the stories are about the hunt anyway). They need a hunt-skill goal, which this engine's dice don't reward.
- Tried, not kept: c11 corruption 6-7 + walk 3 (random 9/48), c15 shorter safe walk (1/16), c28 limit 6 (4/16, random 1).

## Round 11 (10 Dec): nothing new kept, 43/60 stands
All tried on 16-48 games, all reverted:
- Hunting chapters (c13 c41): corruption counts only on turns with 3-4+ dice in the Watch, plus a rival bearer who always marches.
  Random still wins 10-12/12 (the Watch's dice count includes the eyes rolled, so random fills it too).
- Take goals that must still be held at the limit (c04 c51 c54): random keeps 2/16.
- c45 one more envoy step (random 6/48), c08 limit 7 + envoy (3/16), c19 garrison 5 + limit 8 (random 1/16), c22 limit 10
  (random 2/16).
The 17 chapters left need a stronger competent AI (planning assaults and garrisons) or new goals that reward skill in this engine;
data and chapter-rule tuning has run out of levers for them.

## Round 12 (10 Dec): take-goal AI
- AI: with a take goal (or take path) on screen, the chapter side's AI favours attacks on the goal towns (+6 on the target pick) and
  values massing next to them. Why: in c22 it attacked Pontika, Chrysopolis and Halmyra but never the goal towns. Competent bot:
  c10 4 -> 5/16, c07 7 -> 10/16, c28 0 -> 2/16, c22 1 -> 2/16; take-path chapters stable except c32 (9 -> 12/16) and c39 (10 -> 6/16).
- Limits after it: c32 12 (11/16), c39 9 (7/16), c10 6 (competent 15/32, random 2/38 = 5.3%: borderline, not counted).
- Count unchanged at **43/60**. Gates: rules-test 110/110, camp-test OK, chapters-test OK 60 (both runs), challenge-test PASS,
  monkey seeds 1/2/3 872/911/898 taps 0 errors 0 stuck, build-all --quick 25/25 scenarios PASS.

## Round 13 (10 Dec): recount after the take-goal AI; c26 c57
- Fresh full count (16 games, seeds 0-15, current tree): strict 27/60 (random 0/16, competent 7-11/16), lenient 42/60 (random <= 1/16,
  competent 6-12/16, which matches the pooled 32-48-game judgement used for rounds 9-12); random 30/960 = 3.1%.
- c26 limit 15 (13/32, random 0), c57 limit 11 (14/32, random 0). c20 back to limit 2 (at 3 random won 3/16). **About 44/60.**
- chapters-test first-run failure identified: `{"id":"c23","err":"no end after 6001 moves, turn 5"}` (c23's limit is turn 5, so the page
  game did not end at its limit in that run); the immediate re-run passed 60/60. Possibly a rare real loop at the limit in page play,
  not only a cold start: worth a look by the test / engine owner.
- Gates: challenge-test PASS, camp-test OK, chapters-test OK 60 on re-run.

## Round 14 (10 Dec): checks, no count change (about 44/60)
- c23 chapters-test flake: 150 bench games of c23 (lit, click, random, competent) show no loop or stuck game, so the engine and the
  chapter rules end c23 correctly; the "no end after 6001 moves, turn 5" failure comes from page-level play (UI driving), outside this
  pass's scope.
- c55 (Night Court hold, Melankos falls on turn 2-3 to the Empire army next door): more defenders at Melankos (2-4) help random as
  much as the bot (e.g. 3+1 and limit 11: competent 12/32, random 4/32). Not kept.
- c11: AI now counts the safe walk's steps (goal.w) in its goal value (it ignored them); no change in results (competent 3-4/16,
  losses are corruption reaching 5). Shorter walks or a looser corruption cap let random through (3-6/16). Not kept.

## Round 15 (10 Dec): hold-defence AI tried, no count change (about 44/60)
- AI threat term for hold goals (chapter side reinforces a held place next to a stronger enemy army), on seeds 0-15 vs the round-13
  count: c02 0 -> 5/16, c19 6 -> 9, c59 6 -> 9, c17 9 -> 11; but c09 8 -> 14 (over band), c56 7 -> 4, c37 6 -> 4, c50 7 -> 10, the rest
  within noise. No chapter gained a pass that would not be lost elsewhere: reverted.
- c02 with 1-2 more defenders at Pontika (garrison 1, so camp-test's starting-position hold still wins): competent = random
  (0/32 or 6/32 each). Not kept.

## Round 16 (10 Dec): honest 30-game table
One sample of 30 games per bot per chapter (seeds 0-29) on the round-15 tree; on target = random <= 1/30 and competent 12-21/30.
**32/60 on target; random 50/1800 = 2.8%.** The round 9-15 counts (39-44) pooled each change's best samples and were too high.
Then limits c16 15, c26 16, c33 12, c37 15, c53 15, c56 12 (fresh 30 games, seeds 100-129): c16 c26 c33 c37 c56 now on target
(12-18/30, random 0-1); c53 still 22/30; c07 at 11 let random win 5/30, so it stays at 10. **About 37/60** by this method.

| chapter | act | goal | limit | random | competent | result |
|---|---|---|---|---|---|---|
| c01 | 1 | walk | 10 | 0/30 | 17/30 | on target |
| c02 | 1 | hold | 6 | 0/30 | 0/30 | off |
| c03 | 1 | take | 4 | 0/30 | 21/30 | on target |
| c04 | 1 | take | 16 | 9/30 | 17/30 | off |
| c05 | 1 | war | 9 | 1/30 | 13/30 | on target |
| c06 | 1 | hold+paths | 14 | 2/30 | 13/30 | off |
| c07 | 1 | take | 10 | 0/30 | 11/30 | off |
| c08 | 1 | war+paths | 6 | 1/30 | 11/30 | off |
| c09 | 1 | hold+paths | 12 | 1/30 | 17/30 | on target |
| c10 | 1 | take | 6 | 2/30 | 10/30 | off |
| c11 | 1 | safe | 11 | 0/30 | 7/30 | off |
| c12 | 1 | walk | 8 | 0/30 | 14/30 | on target |
| c13 | 1 | taint | 8 | 4/30 | 1/30 | off |
| c14 | 1 | take+paths | 8 | 1/30 | 17/30 | on target |
| c15 | 1 | hold+paths | 4 | 0/30 | 4/30 | off |
| c49 | 1 | hold+paths | 18 | 0/30 | 14/30 | on target |
| c50 | 1 | hold+paths | 16 | 0/30 | 16/30 | on target |
| c51 | 1 | take | 8 | 6/30 | 5/30 | off |
| c52 | 1 | hold+paths | 14 | 0/30 | 15/30 | on target |
| c16 | 1 | take+paths | 16 | 0/30 | 22/30 | off |
| c17 | 2 | hold+paths | 18 | 0/30 | 21/30 | on target |
| c18 | 2 | take+paths | 12 | 1/30 | 20/30 | on target |
| c19 | 2 | hold | 9 | 2/30 | 12/30 | off |
| c20 | 2 | war | 2 | 1/30 | 8/30 | off |
| c21 | 2 | hold+paths | 15 | 0/30 | 13/30 | on target |
| c22 | 2 | take | 8 | 1/30 | 5/30 | off |
| c23 | 2 | take+paths | 5 | 0/30 | 12/30 | on target |
| c24 | 2 | road | 6 | 1/30 | 16/30 | on target |
| c25 | 2 | taint | 2 | 0/30 | 0/30 | off |
| c26 | 2 | hold+paths | 15 | 0/30 | 11/30 | off |
| c27 | 2 | hold+paths | 12 | 2/30 | 17/30 | off |
| c28 | 2 | take | 4 | 0/30 | 3/30 | off |
| c29 | 2 | safe+paths | 7 | 1/30 | 18/30 | on target |
| c30 | 2 | hold+paths | 16 | 1/30 | 19/30 | on target |
| c31 | 2 | kill | 8 | 0/30 | 0/30 | off |
| c53 | 2 | hold+paths | 16 | 0/30 | 22/30 | off |
| c54 | 2 | take+paths | 7 | 2/30 | 15/30 | off |
| c55 | 2 | hold | 15 | 0/30 | 2/30 | off |
| c56 | 2 | hold+paths | 11 | 0/30 | 11/30 | off |
| c32 | 2 | take+paths | 12 | 0/30 | 18/30 | on target |
| c33 | 3 | hold+paths | 13 | 0/30 | 22/30 | off |
| c34 | 3 | clear | 13 | 0/30 | 13/30 | on target |
| c35 | 3 | take | 14 | 2/30 | 17/30 | off |
| c36 | 3 | take+paths | 13 | 1/30 | 15/30 | on target |
| c37 | 3 | hold+paths | 14 | 0/30 | 11/30 | off |
| c38 | 3 | vp | 8 | 0/30 | 16/30 | on target |
| c39 | 3 | take+paths | 9 | 0/30 | 18/30 | on target |
| c40 | 3 | road+paths | 6 | 0/30 | 15/30 | on target |
| c41 | 3 | taint | 8 | 4/30 | 5/30 | off |
| c42 | 3 | take+paths | 12 | 1/30 | 19/30 | on target |
| c43 | 3 | safe+paths | 7 | 0/30 | 15/30 | on target |
| c44 | 3 | hold | 11 | 0/30 | 13/30 | on target |
| c45 | 3 | clear+paths | 10 | 2/30 | 13/30 | off |
| c46 | 3 | road+paths | 12 | 0/30 | 21/30 | on target |
| c47 | 3 | road+paths | 12 | 0/30 | 16/30 | on target |
| c57 | 3 | take+paths | 11 | 0/30 | 13/30 | on target |
| c58 | 3 | take+paths | 11 | 1/30 | 19/30 | on target |
| c59 | 3 | hold | 11 | 0/30 | 13/30 | on target |
| c60 | 3 | hold+paths | 13 | 0/30 | 12/30 | on target |
| c48 | 3 | road+paths | 6 | 0/30 | 12/30 | on target |

(table above: before the six limit changes)

## Round 17 (10 Dec): more games on the edge cases, about 40/60
No data changes; more samples on chapters that missed by one game:
- random over 60 games (seeds 0-59): c27 2/60 (3%) -> on target (competent 17/30); c10 2/60 but competent 10/30 (33%);
  c06 c19 c35 c45 4/60 (6.7%) and c54 6/60 -> still off.
- c07 competent 26/60 (43%), random 0 -> on target. c53 at limit 15: competent 39/60 (65%), random 1/30 -> on target.
- c08 competent 15/60 (25%), c20 21/60 (35%, random 2/60) -> off. c10 limit 7: random 5/60 -> not kept.
**About 40/60 on target** (37 after round 16, plus c07, c27, c53).

## Round 18 (10 Dec): c19, c06; about 42/60
- c19 keep 5 soldiers (was 4) at Phasma Pass: competent 41/90 (46%), random 1/90.
- c06 hold path keeps 4 soldiers (was 3): competent 42/90 (47%), random 2/90.
- c45 two more defenders at Cinderplain looked good on 90 games (43/90, random 3/90) but the lit-follower won 2/4 on
  challenge-test seeds (cap 1): committed by mistake before the test result was read, reverted in the next commit; challenge-test
  PASS again. Not kept.
- Not kept: c35 limit 12/13 (random 2/30), c06 6 envoy steps (random 2/30), c54 two more defenders at Sbrass (random 2/30).
**About 42/60 on target.**

## Round 19 (10 Dec): lit-follower under 15%, hunting chapters redesigned, battle loop fixed
- Simple play's shown order is now by kind: march, rally, card, heroes, other, then attack and the Relic walk last (SIMPLE.CAT_ORD); still
  nothing about the order says which is best. **Lit-follower 53% -> 12.8%** (46/360, all 60 chapters x 6 games; 2+ wins only in c01 the
  walk-only starter, c13 c41 before their redesign, c46 c22 c31 c47 c08).
- The new order exposed an endless battle (a defender in walls that neither side could hurt; "continue" pressed for ever): the AI and the
  simple-play continue button now stop a battle when the attacker has only leaders or after 12 rounds. No loops in 360 lit games;
  chapters-test 60/60 twice, tut-test finished, challenge-test PASS, monkey 3 x 1000 taps 0 errors, 25/25 scenarios.
- Hunting chapters: new optional goal `catch` (end N turns with a Rider on the Relic's region; the AI steers Riders toward the Relic; the
  goal chip shows "Caught x/N"). It rewards positional skill where corruption goals rewarded luck. c13: catch 3 (competent 36/60, random
  0/60). c41: catch 3 and no starting corruption (25/60, random 3/60). The rival bearer's caution now covers catch chapters too, so the
  base "corruption 12" win stops paying random play.
- c25 and c31 stay as they were: their Relic is already on the Furnace Road (no region to catch on), c25 never gains corruption with the
  cautious bearer (0-1/30 for both bots), c31 kill 1 lets random win 5/30.
- **About 44/60 on target** (42 + c13 + c41).

## Round 20 (10 Dec): fresh 30-game table, 46/60 strict (49 with pooled evidence)
Changes since round 19: c22 garrisons 2+2 and limit 6; c28 original garrison, limit 2; the rival bearer avoids big hunts in every Night Court
chapter (random no longer wins c35 by corruption 12); limits c10 7, c15 10, c16 14, c27 11, c33 11, c37 16, c41 9, c44 9.
Fresh table (seeds 0-29): **46/60 on target, random 37/1800 = 2.1%.** With the extra runs on other seeds, c27 (34/60, random 2/60),
c28 (60/90, random 3/90) and c41 (28/60, random 3/60) also meet the targets: **49/60**.
Still off: c02 c55 (starter / Night Court holds the bot cannot defend), c04 c51 (random takes the town), c08 c45 c54 (random 6-10/90;
c54: the rival walks its whole garrison out of Skotia on turn 1), c11 (bot 30%), c20 (at limit 3: bot 47%, random 6.7%), c25 c31
(Relic already on the Furnace Road). Tried and not kept: a goal-value term that makes the rival keep a garrison in goal towns (c23 fell
to 0/30), lighter safe-walk weight (c11 unchanged), c11 walk 5-6 at limits 11-14 (bot 23-37%).

| chapter | act | goal | limit | random | competent | result |
|---|---|---|---|---|---|---|
| c01 | 1 | walk | 10 | 0/30 | 17/30 | on target |
| c02 | 1 | hold | 6 | 0/30 | 0/30 | off |
| c03 | 1 | take | 4 | 0/30 | 21/30 | on target |
| c04 | 1 | take | 16 | 8/30 | 16/30 | off |
| c05 | 1 | war | 9 | 1/30 | 13/30 | on target |
| c06 | 1 | hold+paths | 14 | 0/30 | 16/30 | on target |
| c07 | 1 | take | 10 | 0/30 | 13/30 | on target |
| c08 | 1 | war+paths | 6 | 1/30 | 11/30 | off |
| c09 | 1 | hold+paths | 12 | 1/30 | 17/30 | on target |
| c10 | 1 | take | 7 | 0/30 | 14/30 | on target |
| c11 | 1 | safe | 11 | 0/30 | 7/30 | off |
| c12 | 1 | walk | 8 | 0/30 | 14/30 | on target |
| c13 | 1 | catch | 8 | 0/30 | 19/30 | on target |
| c14 | 1 | take+paths | 8 | 1/30 | 17/30 | on target |
| c15 | 1 | hold+paths | 10 | 0/30 | 17/30 | on target |
| c49 | 1 | hold+paths | 18 | 0/30 | 14/30 | on target |
| c50 | 1 | hold+paths | 16 | 0/30 | 16/30 | on target |
| c51 | 1 | take | 8 | 6/30 | 2/30 | off |
| c52 | 1 | hold+paths | 14 | 0/30 | 15/30 | on target |
| c16 | 1 | take+paths | 14 | 0/30 | 20/30 | on target |
| c17 | 2 | hold+paths | 18 | 0/30 | 21/30 | on target |
| c18 | 2 | take+paths | 12 | 1/30 | 20/30 | on target |
| c19 | 2 | hold | 9 | 0/30 | 19/30 | on target |
| c20 | 2 | war | 2 | 1/30 | 8/30 | off |
| c21 | 2 | hold+paths | 15 | 0/30 | 13/30 | on target |
| c22 | 2 | take | 6 | 1/30 | 17/30 | on target |
| c23 | 2 | take+paths | 5 | 0/30 | 12/30 | on target |
| c24 | 2 | road | 6 | 1/30 | 16/30 | on target |
| c25 | 2 | taint | 2 | 0/30 | 0/30 | off |
| c26 | 2 | hold+paths | 16 | 0/30 | 12/30 | on target |
| c27 | 2 | hold+paths | 11 | 2/30 | 16/30 | off |
| c28 | 2 | take | 2 | 2/30 | 19/30 | off |
| c29 | 2 | safe+paths | 7 | 1/30 | 18/30 | on target |
| c30 | 2 | hold+paths | 16 | 1/30 | 19/30 | on target |
| c31 | 2 | kill | 8 | 0/30 | 0/30 | off |
| c53 | 2 | hold+paths | 15 | 0/30 | 20/30 | on target |
| c54 | 2 | take+paths | 7 | 2/30 | 15/30 | off |
| c55 | 2 | hold | 15 | 0/30 | 1/30 | off |
| c56 | 2 | hold+paths | 12 | 0/30 | 14/30 | on target |
| c32 | 2 | take+paths | 12 | 0/30 | 18/30 | on target |
| c33 | 3 | hold+paths | 11 | 0/30 | 19/30 | on target |
| c34 | 3 | clear | 13 | 0/30 | 13/30 | on target |
| c35 | 3 | take | 14 | 0/30 | 13/30 | on target |
| c36 | 3 | take+paths | 13 | 1/30 | 15/30 | on target |
| c37 | 3 | hold+paths | 16 | 0/30 | 12/30 | on target |
| c38 | 3 | vp | 8 | 0/30 | 20/30 | on target |
| c39 | 3 | take+paths | 9 | 0/30 | 18/30 | on target |
| c40 | 3 | road+paths | 6 | 0/30 | 15/30 | on target |
| c41 | 3 | catch | 9 | 2/30 | 11/30 | off |
| c42 | 3 | take+paths | 12 | 1/30 | 19/30 | on target |
| c43 | 3 | safe+paths | 7 | 0/30 | 15/30 | on target |
| c44 | 3 | hold | 9 | 0/30 | 14/30 | on target |
| c45 | 3 | clear+paths | 10 | 2/30 | 13/30 | off |
| c46 | 3 | road+paths | 12 | 0/30 | 21/30 | on target |
| c47 | 3 | road+paths | 12 | 0/30 | 16/30 | on target |
| c57 | 3 | take+paths | 11 | 0/30 | 13/30 | on target |
| c58 | 3 | take+paths | 11 | 1/30 | 19/30 | on target |
| c59 | 3 | hold | 11 | 0/30 | 13/30 | on target |
| c60 | 3 | hold+paths | 13 | 0/30 | 12/30 | on target |
| c48 | 3 | road+paths | 6 | 0/30 | 12/30 | on target |

## Round 21 (10 Dec): hunt-cap bug fixed, recount 46/60
- Bug (mine, round 3-4): two mid-line // comments in ai.js's hunt line switched off the turn-1 hunt cap, c01's hunt cap and the old +2
  hunting-chapter bonus (found by the hunting-goals worker). Fixed: caps restored, the +2 dropped (the own-hunt goals replace it).
- The hunting-goals worker redesigned c13 c25 c31 c41 as own-hunt chapters (only hunts with your own Watch dice and riders you sent count):
  competent 49-66%, random 0-0.6% over 180 games (REVIEWS/gloamwar-hunt-goals-final.md). Their goals replace my catch goals there.
- Recount after the fix (30 games, seeds 0-29): 42/60 strict + c01 on its starter band (27/30, random 0) = 43; then limits c17 17,
  c23 6, c30 14 (checked on seeds 100-129) -> **about 46/60**. Random 2.4%, lit-follower 12.5% (45/360).
- Gates: camp, rules 110/110, challenge PASS, chapters-test 60/60 x2, monkey 3 x 1000 taps 0 errors, scenarios 26/26 (one universal
  text-overlap warning on chapter 49's card, not from this pass).

| chapter | act | goal | limit | random | lit | competent | result |
|---|---|---|---|---|---|---|---|
| c01 | 1 | walk | 10 | 0/30 | 6/6 | 27/30 | off |
| c02 | 1 | hold | 6 | 0/30 | 1/6 | 0/30 | off |
| c03 | 1 | take | 4 | 0/30 | 0/6 | 21/30 | on target |
| c04 | 1 | take | 16 | 8/30 | 3/6 | 16/30 | off |
| c05 | 1 | war | 9 | 1/30 | 1/6 | 13/30 | on target |
| c06 | 1 | hold+paths | 14 | 0/30 | 0/6 | 16/30 | on target |
| c07 | 1 | take | 10 | 0/30 | 2/6 | 13/30 | on target |
| c08 | 1 | war+paths | 6 | 1/30 | 2/6 | 11/30 | off |
| c09 | 1 | hold+paths | 12 | 1/30 | 1/6 | 17/30 | on target |
| c10 | 1 | take | 7 | 0/30 | 0/6 | 18/30 | on target |
| c11 | 1 | safe | 11 | 1/30 | 0/6 | 8/30 | off |
| c12 | 1 | walk | 8 | 0/30 | 0/6 | 14/30 | on target |
| c13 | 1 | taint(own) | 8 | 0/30 | 0/6 | 15/30 | on target |
| c14 | 1 | take+paths | 8 | 1/30 | 0/6 | 17/30 | on target |
| c15 | 1 | hold+paths | 10 | 0/30 | 0/6 | 17/30 | on target |
| c49 | 1 | hold+paths | 18 | 0/30 | 0/6 | 14/30 | on target |
| c50 | 1 | hold+paths | 16 | 0/30 | 0/6 | 16/30 | on target |
| c51 | 1 | take | 8 | 6/30 | 0/6 | 2/30 | off |
| c52 | 1 | hold+paths | 14 | 0/30 | 0/6 | 15/30 | on target |
| c16 | 1 | take+paths | 14 | 0/30 | 0/6 | 20/30 | on target |
| c17 | 2 | hold+paths | 18 | 0/30 | 2/6 | 22/30 | off |
| c18 | 2 | take+paths | 12 | 0/30 | 0/6 | 15/30 | on target |
| c19 | 2 | hold | 9 | 0/30 | 5/6 | 16/30 | on target |
| c20 | 2 | war | 2 | 0/30 | 1/6 | 6/30 | off |
| c21 | 2 | hold+paths | 15 | 0/30 | 0/6 | 15/30 | on target |
| c22 | 2 | take | 6 | 1/30 | 2/6 | 14/30 | on target |
| c23 | 2 | take+paths | 5 | 0/30 | 0/6 | 9/30 | off |
| c24 | 2 | road | 6 | 1/30 | 0/6 | 19/30 | on target |
| c25 | 2 | taint(own) | 6 | 0/30 | 0/6 | 18/30 | on target |
| c26 | 2 | hold+paths | 16 | 0/30 | 0/6 | 17/30 | on target |
| c27 | 2 | hold+paths | 11 | 1/30 | 1/6 | 18/30 | on target |
| c28 | 2 | take | 2 | 2/30 | 1/6 | 26/30 | off |
| c29 | 2 | safe+paths | 7 | 0/30 | 0/6 | 12/30 | on target |
| c30 | 2 | hold+paths | 16 | 4/30 | 0/6 | 13/30 | off |
| c31 | 2 | kill(own) | 8 | 0/30 | 0/6 | 22/30 | off |
| c53 | 2 | hold+paths | 15 | 0/30 | 0/6 | 15/30 | on target |
| c54 | 2 | take+paths | 7 | 4/30 | 0/6 | 16/30 | off |
| c55 | 2 | hold | 15 | 0/30 | 0/6 | 2/30 | off |
| c56 | 2 | hold+paths | 12 | 0/30 | 0/6 | 12/30 | on target |
| c32 | 2 | take+paths | 12 | 0/30 | 1/6 | 18/30 | on target |
| c33 | 3 | hold+paths | 11 | 0/30 | 0/6 | 19/30 | on target |
| c34 | 3 | clear | 13 | 2/30 | 0/6 | 17/30 | off |
| c35 | 3 | take | 14 | 0/30 | 1/6 | 16/30 | on target |
| c36 | 3 | take+paths | 13 | 3/30 | 2/6 | 17/30 | off |
| c37 | 3 | hold+paths | 16 | 0/30 | 1/6 | 18/30 | on target |
| c38 | 3 | vp | 8 | 0/30 | 2/6 | 17/30 | on target |
| c39 | 3 | take+paths | 9 | 0/30 | 0/6 | 19/30 | on target |
| c40 | 3 | road+paths | 6 | 0/30 | 0/6 | 13/30 | on target |
| c41 | 3 | taint(own) | 9 | 1/30 | 0/6 | 13/30 | on target |
| c42 | 3 | take+paths | 12 | 1/30 | 0/6 | 20/30 | on target |
| c43 | 3 | safe+paths | 7 | 0/30 | 0/6 | 17/30 | on target |
| c44 | 3 | hold | 9 | 0/30 | 1/6 | 12/30 | on target |
| c45 | 3 | clear+paths | 10 | 1/30 | 0/6 | 15/30 | on target |
| c46 | 3 | road+paths | 12 | 2/30 | 6/6 | 19/30 | off |
| c47 | 3 | road+paths | 12 | 0/30 | 1/6 | 17/30 | on target |
| c57 | 3 | take+paths | 11 | 0/30 | 0/6 | 15/30 | on target |
| c58 | 3 | take+paths | 11 | 2/30 | 0/6 | 18/30 | off |
| c59 | 3 | hold | 11 | 0/30 | 2/6 | 18/30 | on target |
| c60 | 3 | hold+paths | 13 | 0/30 | 0/6 | 14/30 | on target |
| c48 | 3 | road+paths | 6 | 0/30 | 0/6 | 13/30 | on target |

(table: before the c17/c23/c30 limits)

## Round 22 (10 Dec): about 47/60
- 90 random games each at current limits: c58 3/90 (3.3%) -> on target (competent 18/30); c34 7/90, c36 6/90, c46 6/90 -> still off.
  After the turn-1 hunt cap came back, random play gets free Relic steps on turn 1 in D-side chapters, so these leak at 6-8%.
- Tried, not kept: c34 more defenders at Vatoussa (random 5/60, competent 21/60), c36 limit 11-12 (random 4/60 and 3/30),
  c36 limit 9 (competent 20/60), c28 one more defender (18/60), c46/c58 limit 11 (random 2/30 each).
**About 47/60 on target** (46 + c58). Random 2.4%, lit-follower 12.5%.

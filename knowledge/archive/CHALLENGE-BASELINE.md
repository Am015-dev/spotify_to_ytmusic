# Challenge baseline (7 Dec 2026, before the challenge pass)

Owner: "Random clicks can win both games; not challenging at all." This file measures it. Code measured: commit 4c4805b4 (frozen copy),
played headless at machine speed with the real engines and AIs (`gloamwar/bench.js`, `wildhaven/bench.js`). Rival = the chapter's own level.

## Bots
- **random**: uniformly random legal move at every decision, sub-choices included (Basileia) / unlocked legal moves (Wildhaven).
- **click**: Basileia only: a random tap among the buttons simple play shows; everything the page auto-plays is auto-played (= what a
  random clicker in the real page does).
- **lit**: always the lit / primary button (Basileia: first simple-play button; the page auto-plays the rest). Wildhaven: the suggested
  starting hand, then the first lit option.
- **competent**: the 'normal' AI as the player (the stand-in the campaigns were balanced with). **expert** (after only): new 'expert'
  rollout AI (Basileia), 'hard' AI (Wildhaven).

## Sample sizes (honest)
200 games per cell was not affordable: one Basileia chapter game costs 1-7 s of CPU and the box has 4 cores (60 chapters x 5 bots x 200
= 60,000 games, about 50 CPU hours). Measured instead: random 20 games on every chapter/scenario; lit/click/competent 20 games on c01-c09,
then 12-20 games on 11 representative chapters (each act, all three bosses); Wildhaven 20 games per scenario (random all 45; lit and
competent s01-s22/23). Each cell is +-10-20 points; read the pattern, not single cells.

## Basileia (slug gloamwar), win rate of the player bot at the chapter's own limit
Act 1 rival easy, act 2 normal, act 3 hard (the campaign has no separate difficulty switch; the act is the difficulty).
| chapter | random | click | lit | competent 
|---|---|---|---|---
| c01 | 0% (0/20) | 85% (17/20) | 60% (12/20) | 75% (15/20) 
| c02 | 15% (3/20) | 45% (9/20) | 65% (13/20) | 35% (7/20) 
| c03 | 0% (0/20) | 15% (3/20) | 50% (10/20) | 30% (6/20) 
| c04 | 50% (10/20) | 60% (12/20) | 25% (5/20) | 80% (16/20) 
| c05 | 50% (10/20) | 65% (13/20) | 75% (15/20) | 60% (12/20) 
| c06 | 45% (9/20) | 35% (7/20) | 65% (13/20) | 50% (10/20) 
| c07 | 10% (2/20) | 58% (7/12) | 25% (3/12) | 45% (9/20) 
| c08 | 55% (11/20) | - | - | 55% (11/20) 
| c09 | 35% (7/20) | - | - | 70% (14/20) 
| c10 | 20% (4/20) | 75% (9/12) | 100% (12/12) | 90% (18/20) 
| c11 | 100% (20/20) | - | - | - 
| c12 | 0% (0/20) | - | - | - 
| c13 | 55% (11/20) | - | - | - 
| c14 | 0% (0/20) | - | - | - 
| c15 | 15% (3/20) | - | - | - 
| c16 | 5% (1/20) | 17% (2/12) | 17% (2/12) | 50% (10/20) 
| c17 | 20% (4/20) | 25% (3/12) | 67% (8/12) | 45% (9/20) 
| c18 | 0% (0/20) | - | - | - 
| c19 | 35% (7/20) | - | - | - 
| c20 | 70% (14/20) | 92% (11/12) | 92% (11/12) | 70% (14/20) 
| c21 | 35% (7/20) | - | - | - 
| c22 | 25% (5/20) | - | - | - 
| c23 | 50% (10/20) | - | - | - 
| c24 | 5% (1/20) | 92% (11/12) | 83% (10/12) | 80% (16/20) 
| c25 | 65% (13/20) | - | - | - 
| c26 | 20% (4/20) | - | - | - 
| c27 | 25% (5/20) | - | - | - 
| c28 | 35% (7/20) | 25% (3/12) | 58% (7/12) | 40% (8/20) 
| c29 | 100% (20/20) | - | - | - 
| c30 | 20% (4/20) | - | - | - 
| c31 | 75% (15/20) | - | - | - 
| c32 | 0% (0/20) | 33% (4/12) | 83% (10/12) | 65% (13/20) 
| c33 | 55% (11/20) | - | - | - 
| c34 | 30% (6/20) | - | - | - 
| c35 | 50% (10/20) | - | - | - 
| c36 | 30% (6/20) | - | - | - 
| c37 | 25% (5/20) | - | - | - 
| c38 | 20% (4/20) | 42% (5/12) | 83% (10/12) | 45% (9/20) 
| c39 | 0% (0/20) | - | - | - 
| c40 | 0% (0/20) | - | - | - 
| c41 | 70% (14/20) | - | - | - 
| c44 | - | 42% (5/12) | 33% (4/12) | 50% (10/20) 
| c48 | - | 50% (6/12) | 33% (4/12) | 50% (10/20) 
| c49 | 10% (2/20) | - | - | - 
| c50 | 0% (0/20) | - | - | - 
| c51 | 25% (5/20) | - | - | - 
| c52 | 10% (2/20) | - | - | - 
| c53 | 55% (11/20) | - | - | - 
| c54 | 30% (6/20) | - | - | - 
| c55 | 5% (1/20) | - | - | - 
| c56 | 40% (8/20) | - | - | - 

What it shows:
- **The lit button plays the game for you.** simple.js ranked every option by the hard AI's own score (plus a goal bonus that lit the goal
  move, and a rule that lit Walk in every relic chapter while the Watch finds it 50% or less) and the coach ringed `AI.move(G,'hard')`.
  Every follow-up (target, march, muster, battle) was auto-played by the hard AI. Lit-follower: c10 12/12, c20 11/12, c05 75%.
- **Random clicks win.** A random tap among the three shown buttons still picks among the AI's top 3 (click 85% c01, 65% c05, 58% c07).
  Even uniformly random legal play wins many chapters: c11 20/20 (keep danger low 4 turns: the rival never pressed), c04/c05 50%,
  c08 55%, c13 55%, c21 35%, c53 55%.
- **Why**: the rival ignored the chapter goal (its evaluation had no idea which regions/nations/steps the chapter was about), act 1 rivals
  were capped at one attack per turn (c01-c20), hold/safe chapters were won by doing nothing, war chapters by rolling Muster dice.

## Wildhaven, scenarios (journey), win rate of the player bot at the scenario's own goal and deadline
| chapter | click | lit | competent 
|---|---|---|---
| s01 | - | 0% (0/20) | 20% (4/20) 
| s02 | - | 0% (0/20) | 80% (16/20) 
| s03 | - | 0% (0/20) | 35% (7/20) 
| s04 | - | 0% (0/20) | 75% (15/20) 
| s05 | - | 0% (0/20) | 70% (14/20) 
| s06 | - | 0% (0/20) | 90% (18/20) 
| s07 | - | 0% (0/20) | 30% (6/20) 
| s08 | - | 0% (0/20) | 40% (8/20) 
| s09 | - | 0% (0/20) | 25% (5/20) 
| s10 | - | 60% (12/20) | 60% (12/20) 
| s11 | - | 0% (0/20) | 60% (12/20) 
| s12 | - | 0% (0/20) | 70% (14/20) 
| s13 | - | 0% (0/20) | 30% (6/20) 
| s14 | - | 0% (0/20) | 80% (16/20) 
| s15 | - | 0% (0/20) | 35% (7/20) 
| s16 | - | 0% (0/20) | 35% (7/20) 
| s17 | - | 0% (0/20) | 10% (2/20) 
| s18 | - | 0% (0/20) | 75% (15/20) 
| s19 | - | 0% (0/20) | 35% (7/20) 
| s20 | - | 0% (0/20) | 60% (12/20) 
| s21 | - | 0% (0/20) | 70% (14/20) 
| s22 | - | 0% (0/20) | 30% (6/20) 
| s23 | - | - | 15% (3/20) 
| s24 | - | - | - 
| s25 | - | - | - 
| s26 | - | - | - 
| s27 | - | - | - 
| s28 | - | - | - 
| s29 | - | - | - 
| s30 | - | - | - 
| s31 | - | - | - 
| s32 | - | - | - 
| s33 | - | - | - 
| s34 | - | - | - 
| s35 | - | - | - 
| s36 | - | - | - 
| s37 | - | - | - 
| s38 | - | - | - 
| s39 | - | - | - 
| s40 | - | - | - 
| s41 | - | - | - 
| s42 | - | - | - 
| s43 | - | - | - 
| s44 | - | - | - 
| s45 | - | - | - 

Quick game (title screen, you vs 1 rival, 18 rounds), 10 games each: vs **Easy** random 3/10, lit 0/10 (old Easy noise 0.55, no look-ahead:
close to random itself).

What it shows:
- Journey scenarios mostly already punished random play (0% on 39 of 45 scenarios), because their goals are self-goals with deadlines.
  Leaks: s10 random 90% / lit 60% (an idle zoo banked the money: goal rewritten by the fairness worker since), s04-s06 random 10-15%.
- **The quick game vs Easy was the leak**: random clicks won 30% because the Easy AI played nearly at random.
- Losses: every lost journey game is a deadline loss (goal not met by round N); there is no earlier loss in Wildhaven scenarios.

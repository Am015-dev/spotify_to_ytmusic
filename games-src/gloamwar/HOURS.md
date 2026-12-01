# The Long Night: play-time estimate

Source: `camp-sim.js` batches, 20 AI-vs-AI games per chapter at the chapter's own turn limit (your side 'normal',
the rival at the act's level). Numbers are stored per chapter in campaign.json `bal`.

## Formula
minutes per chapter = tries x decisions x seconds per decision / 60 + intro
- decisions = the player side's moves per attempt in the sims (moves with more than one legal choice; a game stops at
  its win, its loss or the limit), averaged over the games that logged them.
- seconds per decision = 10 s (newcomer, 8-12 s; this is a heavy war game with map taps and battle choices).
- tries = 1 / win rate (expected attempts until a win).
- intro = 25 s of story lines and the goal sheet.
- optional: replaying half the chapters once for stars = 0.5 x decisions x 10 s each.

## Result
| | minutes |
|---|---|
| Act 1 (16 chapters) | 356 |
| Act 2 (16 chapters) | 597 |
| Act 3 (16 chapters) | 388 |
| Main path | 1341 (22.3 h) |
| Optional star replays | 378 (6.3 h) |
| Total | about 28.6 h |

At 12 s per decision the total is about 34 h; at 8 s about 23 h.

**Honest gap: the target is 40+ hours; the sim says about 29.** The short chapters are the Ashen Road and taint ones
(c25, c31, c40, c41, c43, c46-c48: 15-19 decisions, the game is decided in 1-3 turns). Levers, not yet done:
start those chapters lower on the road (more steps to climb) with a matching higher limit, add 8-10 more mid-length
army chapters (100+ decisions each, about 30 min), or raise the short limits where the win rate allows.
Upgrades (renown) make chapters easier than this table, so they lower the retry time.

## Per chapter
| id | act | side | goal | limit | win % | games | decisions | tries | minutes |
|---|---|---|---|---|---|---|---|---|---|
| c01 | 1 | D | walk | 5 | 85 | 20 | 36 | 1.18 | 7.5 |
| c02 | 1 | D | hold | 8 | 65 | 20 | 76 | 1.54 | 19.9 |
| c03 | 1 | D | take | 5 | 80 | 20 | 34 | 1.25 | 7.6 |
| c04 | 1 | G | take | 16 | 80 | 20 | 76 | 1.25 | 16.3 |
| c05 | 1 | D | war | 2 | 85 | 20 | 16 | 1.18 | 3.5 |
| c06 | 1 | D | hold | 14 | 55 | 20 | 139 | 1.82 | 42.5 |
| c07 | 1 | G | take | 14 | 40 | 20 | 161 | 2.50 | 67.3 |
| c08 | 1 | D | war | 6 | 60 | 20 | 52 | 1.67 | 14.8 |
| c09 | 1 | D | hold | 14 | 60 | 20 | 141 | 1.67 | 39.7 |
| c10 | 1 | G | take | 12 | 80 | 20 | 32 | 1.25 | 7.0 |
| c11 | 1 | D | safe | 4 | 70 | 20 | 41 | 1.43 | 10.1 |
| c12 | 1 | D | walk | 7 | 60 | 20 | 69 | 1.67 | 19.7 |
| c13 | 1 | G | taint | 8 | 70 | 20 | 48 | 1.43 | 11.7 |
| c14 | 1 | D | take | 8 | 85 | 20 | 55 | 1.18 | 11.1 |
| c15 | 1 | D | hold | 5 | 40 | 20 | 30 | 2.50 | 12.7 |
| c16 | 1 | D | take | 13 | 40 | 20 | 154 | 2.50 | 64.6 |
| c17 | 2 | D | hold | 16 | 65 | 20 | 154 | 1.54 | 40.0 |
| c18 | 2 | D | take | 14 | 55 | 20 | 116 | 1.82 | 35.7 |
| c19 | 2 | G | hold | 11 | 70 | 20 | 102 | 1.43 | 24.6 |
| c20 | 2 | D | war | 5 | 60 | 20 | 39 | 1.67 | 11.3 |
| c21 | 2 | D | hold | 16 | 40 | 20 | 519 | 2.50 | 216.5 |
| c22 | 2 | G | take | 16 | 65 | 20 | 127 | 1.54 | 33.0 |
| c23 | 2 | D | take | 16 | 55 | 20 | 140 | 1.82 | 43.0 |
| c24 | 2 | D | road | 16 | 85 | 20 | 44 | 1.18 | 9.0 |
| c25 | 2 | G | taint | 16 | 75 | 20 | 15 | 1.33 | 3.8 |
| c26 | 2 | D | hold | 14 | 50 | 20 | 103 | 2.00 | 34.7 |
| c27 | 2 | D | clear | 3 | 75 | 20 | 23 | 1.33 | 5.6 |
| c28 | 2 | G | take | 9 | 55 | 20 | 99 | 1.82 | 30.3 |
| c29 | 2 | D | safe | 5 | 45 | 20 | 40 | 2.22 | 15.3 |
| c30 | 2 | D | hold | 16 | 55 | 20 | 193 | 1.82 | 59.0 |
| c31 | 2 | G | kill | 16 | 85 | 20 | 15 | 1.18 | 3.4 |
| c32 | 2 | D | take | 14 | 65 | 20 | 121 | 1.54 | 31.5 |
| c33 | 3 | D | hold | 11 | 45 | 20 | 82 | 2.22 | 30.8 |
| c34 | 3 | D | clear | 11 | 80 | 20 | 65 | 1.25 | 13.9 |
| c35 | 3 | G | take | 14 | 60 | 20 | 95 | 1.67 | 26.7 |
| c36 | 3 | D | take | 16 | 75 | 20 | 142 | 1.33 | 32.0 |
| c37 | 3 | D | hold | 16 | 35 | 20 | 74 | 2.86 | 35.8 |
| c38 | 3 | G | vp | 16 | 85 | 20 | 140 | 1.18 | 27.9 |
| c39 | 3 | D | take | 14 | 65 | 20 | 129 | 1.54 | 33.6 |
| c40 | 3 | D | road | 10 | 60 | 20 | 18 | 1.67 | 5.3 |
| c41 | 3 | G | taint | 14 | 70 | 20 | 16 | 1.43 | 4.3 |
| c42 | 3 | D | take | 14 | 55 | 20 | 120 | 1.82 | 36.8 |
| c43 | 3 | D | safe | 16 | 70 | 20 | 19 | 1.43 | 4.9 |
| c44 | 3 | G | hold | 8 | 65 | 20 | 93 | 1.54 | 24.3 |
| c45 | 3 | D | clear | 10 | 80 | 20 | 460 | 1.25 | 96.2 |
| c46 | 3 | D | road | 10 | 60 | 20 | 15 | 1.67 | 4.4 |
| c47 | 3 | D | road | 10 | 55 | 20 | 15 | 1.82 | 4.8 |
| c48 | 3 | D | road | 12 | 50 | 20 | 17 | 2.00 | 6.0 |

# Nebula Aces: the first battle tuned (not published)
Changed: one rival ship in data.js FIRST_GAME (Nightjar out, a Brute patrol pilot in, listed after Drill). Ship of the player, rival care (easy), start positions, rules and normal levels unchanged.
Bench: node bench-first-battle.js 200 (game page, split over 4 processors; learner = hint/Auto/★ every turn, random = any legal move).
Before: learner 60.0%, random 0.0%; learner rounds p10/median/p90 = 6/12/20, 49% in 6-12. After: learner 72.5%, random 0.0%; 5/10/17, 55% in 6-12.
Still short of the aim: about 45% of battles fall outside 6-12 rounds (the median is inside).
Taught first moves: hint code unchanged (never a rock or the edge while a safe move exists). Tap script proof/staged-first-game/play.js at 402x724 and 1366x768: OK.

# Crown City Smash staged first game
- Stages: Dice and Downtown; Claws and hearts; New cards; The full game. Was there: stage windows, "I know this", resume. Added: opening cards (25 words or less), stage names on the bar line that stays, hearts and energy on closing cards, final line on the win screen, title "First game: learn in 4 stages".
- Added rules, said once: energy buys the three cards; Downtown means no healing and every rival claw hits you.
- play.js: all stages by real taps, 402x724, 1366x768 and flat: 7 cards when the game reaches stage 4 (5 if won in stage 3), 0 errors; first-test.js passes (now 3 rule texts a stage allowed, was 2).
- Helper (pictures only): "Reach 20 stars first or be the last alive. A turn: roll, keep, reroll twice, SMASH, buy, End turn. Downtown gives stars but no healing."
- Repaired after the helper: the win screen claimed stage 4 done when the game ended in stage 3. A fast player can win before stage 4.
- Still weak, in the normal game, not touched: old banner carries into a new game and covers popup titles; some popups cut off the second button (worst: "Let it go"); "Worth now" can omit stars.

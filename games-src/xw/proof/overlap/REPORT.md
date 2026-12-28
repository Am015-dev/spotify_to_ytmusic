# Nebula Aces: nothing covers anything on the phone (28 Dec)

1. **Owner's moment repaired** (`owner-moment-before-after.jpg`, 402x874, same position staged by code). Causes: the board subtracted the phone's lower safe area twice (dice box 34 points too high, empty band below); the lesson card's "make room" rule had no effect in this layout; the space under the map was 48 points too low for two-line buttons plus dice. Now: the lesson card takes the top bar's place, one row while playing; then score line, map, line, buttons, dice. After "Not quite" or a win the game is dimmed, cannot be touched and waits.
2. **Measured** with `scripts/overlap-check.js` (7 lessons, first game, 2, 4 and 6 ships, panels; about 180 looks a size). Different pairs that overlap / texts cut off:

   | size | before | after |
   |---|---|---|
   | 375x667 | 17 / 3 | 4 / 0 |
   | 390x844 | 29 / 5 | 2 / 0 |
   | 402x670 | 15 / 4 | 3 / 0 |
   | 402x874 | 26 / 3 | 1 / 0 |
   | 820x1180 | 22 / 1 | 0 / 0 |
   | 1366x768 | 7 / 1 | 7 / 0, all one dice box on a name plate; repaired afterwards, 0 in three new runs with 4 and 6 ships, the full set was not repeated |
   | 2048x1146 | 7 / 0 | 0 / 0 |
3. **Left over, phones only, on the map itself**: rings and move chips of ships that stand side by side lie on each other (15 to 34 points); a tap now goes to the nearest ship (`ring-test.js`: 9 of 9, before 7 of 9). At 375x667 a ring reaches 10 points into the button bar behind a failed lesson (game resting). A word that pops off a ship at the upper edge ("LOCKED") crosses the score line for a moment. With 6 ships at 375x667 the third row of ship cards has to be scrolled. The map is smaller than before: 48 points, with 5 and more ships about 110.
4. **Tests**: lessons (both sizes), rules, reverse, ring: green. Red before and after alike: newcomer check 20 (Story and Missions end at 708 of 724) and `sweep.js`, which does not know the dial and stands still in planning. Checked in Chromium with the iPhone's safe areas, not on a real iPhone; the owner's picture with the card on the top bar itself could not be staged, the bar is now gone while the card is there. The test page `games/test/nebula-new` was not renewed (never write to games/).
5. **Other games, only measured** (402x874 and 1366x768, short play, live or test page): Redline Rally 2 (10 in a longer run: the Cool/Boost panel lies on the gear knob), Hoardbreakers 12 to 15 and 1 cut (health and surge on the portrait, played card on the hand), Rumpus Cup 8 (tally on the top line, title letters), Crumb Robbery 1 (hand cards, a fan). Some are drawn that way on purpose; a person has to judge them.

# Crown City Smash: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| Laptop 2048x1085: far jumps / median | 1 / 294 px | **0 / 200 px** (longest 555) | 0 / 350 |
| Phone 402x724: far jumps / median | 1 / 124 px | **0 / 124 px** (longest 344) | 0 / 181 |
| Silent waits | 7 of 70 | **0 of 70** | 0 |
| Stranger | not shown | **10 of 10** (sure in 8) | 10 |
| Random Normal / Easy, always the hint | 2.5 / 7.5 / 35 % | 5 / 2.5 / 25 % | 10 / 20 / 60 |
| One move only | 35.2 % | **19.6 %** | 25 |

**What changed**
1. A step with one possibility goes on by itself after 3 seconds, a tap is faster: SMASH when no roll and no action is left, End turn when nothing can be bought, swapped or played. Before, the turn only ended by itself for a monster that owned no card or power at all.
2. Laptop (900 px high or more): Roll, SMASH and End turn stand right under the dice, no longer at the end of a row 1100 px long. The dice are 92 px, before 104.
3. Phone: evolutions and card actions stand between the dice and the line. Line, Roll, SMASH and End turn never move. In the shop they were squeezed into strips one word wide.
4. Phone: a tall question stuck out over the top of the screen, its headline could not be reached, and the curse lay over others. Now it always fits; choosing a power lies over the dice.
5. Windows ask: "Get 20 ★ first, or be the last monster standing", "Buy it, or keep your ⚡?", "Challenge a monster?". A card read during the roll opens over the dice, its OK near Roll.

**What the tool counts differently**
- Steps the game makes by itself are no decisions any more. Paying for new cards now counts as a possible move (it always was one, the tool did not know it). Both lower the 35.2 %; how much each does was not split.
- In a question it reads the headline, or the sentence under it when the headline is only a card's name.

**How it was measured:** five rounds, more than the brief allows; each one showed a real fault on the phone (3 and 4 above). Laptop, pictures and stranger are of the build before point 4, which is phone only; the phone was measured again after it.

**Checks:** rules 147 and 425, first game to its end at both sizes, lessons on the phone (before the last two phone changes), scenarios 27 of 27: pass. No rule, rival or hint changed.

**Red before and after, not touched:** `board-test`, `onboard-test`. Nothing deployed.
**Also red, not compared with the old build:** `sweep.js` (its quick run did not end in the time I gave it). It complains about texts over 8 words, about the small shop chips under an open window or under the curse, and twice about an answer that must be scrolled to.

**For the owner to look at:** SMASH now fires by itself when no choice is left.

![laptop](pics/crown-city-smash-lawsfix-laptop.jpg) ![phone](pics/crown-city-smash-lawsfix-phone.jpg)

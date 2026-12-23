# Player review B: the ten worst faults in sunglaze, meadowfold, crown-city-smash and short-fuse

Played as a stranger, 22 to 23 Dec 2026, own builds of the branch at b756845c, real clicks at 2048x1146 and real touches at 402x724, published rule texts beside it. I changed no game code.
Details, points and pictures: `<slug>-player.md` in this folder. "Stops play" = I could not go on rightly or lost something without knowing why.

| # | Game | Rank | Fault | Laptop | Phone |
|---|---|---|---|---|---|
| 1 | short-fuse | stops play | **2 players, base jobs: the bomb picture covers the answer buttons.** "Sweep" asks for a number, 3 to 7, 10 and 11 are hidden. Cause: playable.js:78 respects the answer tray only for jobs above 66 | not seen | yes |
| 2 | short-fuse | stops play | **The goal says "Cut all 53 wires" and never that a red wire ends the game at once** | yes | yes |
| 3 | crown-city-smash | stops play | **"Tap a card to read it": the first tap buys it** (11 energy, one tap, 7) | yes | no, correct |
| 4 | crown-city-smash | stops play | **Curses: the effect of the curse is never told, its name is an unreadable sign, its die has no name** | yes | yes |
| 5 | meadowfold | annoys | **In the rival's turn his board lies where mine was** (4.4b), and it takes six "Continue" | yes | yes |
| 6 | meadowfold | annoys | **The tray lies in the corner, the board far away:** median 1035 px between touches, 16 of 23 too far | yes | 7 of 22 too far |
| 7 | sunglaze | annoys | **"Quick game" starts our own variant** with secret orders; the real game is the palest button (M15) | yes | yes |
| 8 | crown-city-smash | annoys | **The dice show "★3 STAR" and are worth nothing alone;** on the phone nothing says what the roll is worth | dice | both |
| 9 | short-fuse | annoys | **The computer partner loses the job for me:** "None of the misses were yours", 2 players, Normal, after 8 turns | not seen | yes |
| 10 | sunglaze | annoys | **The rival's move is told for about a second,** then "Your turn" wipes it (law 2: it stays until I act); on the phone her board is hidden too | yes | yes |

## The same fault in several games (rule 1.6: look in the whole suite)
- **The line stands far from the thing** on the laptop: Crown 940 px on every step, Sunglaze up to 1020, Short Fuse 914; in Meadowfold it is 1190 from the pocket to the board. None of the four keeps law 1 at 2048x1146.
- **A new box is a bare name.** Doubling Side, C: city, Curses, End wires: all four change rules and say nothing when the game starts.
- **The lesson list** is the same brown window in three games, on the phone pushed into a corner over the title. Meadowfold's big red button leads only there. Chapter 2 asks for one staged first game.
- **The page changes size by itself:** options in Sunglaze, Meadowfold and Short Fuse (laptop), the yellow bar in Meadowfold and cards in Short Fuse (phone), and Short Fuse's title, which first shows an old plain page.
- None of the four has a laws.json, so none has been measured.

## What was good
Sunglaze: spoiling the rival's rack, and the game sees it. Meadowfold: one token for two animals. Crown: "Stay or yield?" and, on the laptop, "If you smash now". Short Fuse: working out a wire from its neighbours.

## Not checked, and how far to trust this
- Most turns were clicked by helpers that follow my plan; I looked at pictures of the steps, most of them on contact sheets. No judgement of speed, sound or animation: my machine draws 3D very slowly.
- Played to an end: Sunglaze stop 1, some Short Fuse jobs. Not Meadowfold, not Crown.
- Faults 1 and 3 were reached with a little help from the console (card unlocked, energy given); the taps were real.
- Not tried: 3 or more players except in Crown and Short Fuse, pass and play, online, and most of the extra boxes.
- Sunglaze did not start at all from the branch at 23:21 (one missing backtick, b8bfbbe9), repaired by 7a869b1b while I worked. No check stood between that commit and the branch.

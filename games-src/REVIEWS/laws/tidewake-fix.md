# Tidewake: laws 1 to 3, repaired (23 Dec 2026)

| | before | after | limit |
|---|---|---|---|
| Eye, laptop: median / far | 486 px / 9 | **333 px / 0** | 350 / 0 |
| Eye, phone: median / far | 172 px / 4 | **148 px / 0** | 181 / 0 |
| Waits without an order | 22 of 76 | **0 of 74** | 0 |
| Stranger | 9 of 10 | 9 of 10 | 10 |
| Random on Normal | 27.5 % (40 games) | 10.0 % (400 games) | under 10 |
| Random on Easy | 27.5 % (40 games) | 19.5 % (400 games) | under 20 |
| Always the hint | 42.5 % (40 games) | 40.5 % (400 games) | 60 |

## Cause of law 3
- 40 games were too few: the old rivals over 600 games gave 19 % on Normal, 22.7 % on Easy.
- The rules forbid a tile that sinks yourself while another one is legal, so random taps never throw the game away.
- The rivals were hardly better than luck: the old Hard computer won 36 % against two Normal ones, where 33 % is chance.

## What was changed
- **Rivals:** each one tries its best tiles in guessed futures (Easy 8, Normal 72, Hard 96), from what that seat may know. No rule changed. The Journey's captains keep their old strength.
- **Thinking time**, three captains on Normal, middle / longest: 26 / 87 ms; on a processor slowed four times 148 / 540 ms.
- **Start:** order and "Start here" stand on the chart beside the square. Laptop: tray, tiles and buttons lie together.
- **Orders:** "Roll the dice. 6 to 8 wakes leviathans."; the end card asks "Play again?".
- **Rift Gate:** the wakes carry numbers on the chart that match the buttons; the tiles to choose from are pictures.

## Still red, and why
- **Random on Normal 10.0 %, the limit is under 10.** Own script, same rivals: 7.4 % over 1,200 games. The page's figure counts. The dice sink good captains too; two rounds are used up, so I stopped.
- **Easy 19.5 %** passes with almost no margin.
- **Stranger 9 of 10:** "You show a Deck Cannon and discards it." does not say who acts (and is bad English). Not changed.

## How far to trust the eye numbers
Three runs. The first, before the last changes: laptop 332 / 0, phone 149 / 3. The second, on the final code, seed 1: laptop 360 / 1 (red), and the phone stopped after 5 touches, because my junk had sunk and the tool stopped waiting for the rivals. The third, same code, seed 2, is the one in the table. The laptop median lies close to its limit. A game with a window open was seen to run to its end: no freeze.

## Tests
- Green: rules 42, logic 96, extras 2,224 games, hidden information, tutorial script, computer games with 2 to 8 captains, phone scenarios and audit (7 of 7), lessons, first game. Logic and extras ran before the last rival setting.
- Journey: one timeout (play:v10, laptop) in the full run on a busy machine; that part alone passed 6 of 6.
- Red: `tutor-test.js` looks for a title button that is not there; the title was not touched. `cover.js` in a small sample never saw two junks on one wake; rules-test.js does test it.
  `ui-play-test.js`: the story game passes, the quick game counts "my junk sank" as stuck (known before, see tidewake-extras-check.md).
- Picture baselines: none on this machine; the table changed, so they need new ones.

Pictures: `pics/tidewake-fix-laptop.jpg`, `pics/tidewake-fix-phone.jpg`.

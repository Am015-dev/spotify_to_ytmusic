# Short Fuse: first look by a newcomer, 27 Dec

**Job 1 teaches itself: won first time on phone and laptop, no console error, no stuck game.** The faults start when something goes wrong or an extra box is in play. Worst first.

1. **The loss screen says "None of the misses were yours" when the last miss was yours.** Get there: job 69, two crew misses, then your own Twin Probe misses. "3 misses", and only Teal and Plum are blamed. A miss that ends the job is never written down (`game/src/engine.js:336` returns before `afterMiss`). It also never says what the last wire was. Expected: "Your 5 was wrong". Picture 1.
2. **Job 66, bonus: four buttons with the same words, "Swap the action card E with..."** You cannot tell them apart. The other half of the choice is cut off. In the same job "Where to?" offers "Move up" and shows no map. Expected: "E with K", and the map. Picture 2, left and middle.
3. **Job 68: a wrong reason for losing.** Turn the fuse back past its start: the page says "The fuse ran out", the opposite. Other reasons stop in mid-sentence: "the crew made no progress for", "nobody is left to point at", "a crew member had no legal" (`overWhy` in tbl.js keeps 6 words). I fed it the engine's reasons to read these; I did not lose a game each way.
4. **Jobs 69 and 70: a number the sheet forbids is dead.** Get there: tap a crew wire, then a 1 while no 1 is open. Nothing happens and nothing is said. Expected: "1 is not linked yet". Picture 3, right.
5. **Phone: the name bubble stays on top of the job card, the menu and the log** and hides the lines under it. Get there: tap a crewmate's name, then Job, Menu or Log. It says "Twin Probe: a once-per-job tool", not what the tool does. Picture 3, left and middle.
6. **Job 68, "Tick which box?"** No word says that a red -1 burns a step and a green +1 gives one back when the pair is full. The cup in 69 and 70 glows and is not explained on the table either.
7. **"You" with the wrong verb, all the time in the extra jobs:** "You ticks 11", "You links 1 and 11", "You takes a break cup", "You puts a heart", "You moves the heart". The log: "you is the foreman", "you places an opening token".
8. **You hold all four of a number (green scissors) and the first turn says "tap a crew wire you can guess".** The cut without risk is not named. Only the bulb says it.
9. Phone, job 38: with two probes the buttons cover your own name and wire count, and the tag "not 10" covers the 11 it hangs on. Picture 2, right.
10. After 2 misses the win says "not a scorch mark", and below it "Clean job needs at most 1 miss".
11. "Now tap your number to say it": the number you think the other wire has. I had to think twice.
12. Locked gear shows only "2x5" and a lock, no name. I took it for a sum until I tapped it.
13. Teal "uses Sticky Note" or "Equal Tag": the line does not say which wire or number.
14. Laptop: crew wires and the number track are small while two thirds of the table is empty.
15. "At most 2 miss". The star means foreman and clean job on the same card. The start screen says "With 3 extras" for job 1, where they change nothing.

## Can it be won?
Three computers at Normal, engine only, no taps, 19 to 104 games per job, so a rough guide: job 1 100 %, 2 94 %, 3 86 %, 4 89 %, 8 84 %, 67 79 %, 71 90 %, **68 54 %, 69 59 %, 70 60 %**. In job 67 Plum cut a red on turn 8, no miss before it: the game was over through no act of mine.

## Right
- content/base.json against the game: wires, reds, yellows, two-player lines and cards left out agree for all 66 jobs; all 18 gear cards agree in unlock number and effect text. The three sheets (68 to 70) match x2.json box by box.
- "Teal's token says 2", "it is between the 1 and the 4": the crew's reasons are clear.

## Played
Real taps; after the first turns by hand a program tapped what the game's own adviser would do, with the game clock sped up.
| Run | Size | Result |
|---|---|---|
| Job 1 | both | won, won |
| Jobs 4, 10 (end wires), 67, 68, 70 | phone | won, lost, lost, lost, won |
| Jobs 8 (live ends), 69, 71 | laptop | won, lost, won |
| 16 other jobs, 9 to 66 | both | 7 won, 7 lost, 38 and 59 not finished (my program: no flipped wires, out of time) |
| Careless player, jobs 2, 3, 70 | both | lost by the fuse, as it should be |

Not done: the 10 lessons (list opened only), Journey, online, 11 kit jobs and the crowd job (not in the game).

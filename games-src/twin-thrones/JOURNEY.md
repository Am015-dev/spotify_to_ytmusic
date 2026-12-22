# Twin Thrones: the journey "One Behind"

**The question, first minute:** the book stands at 149 to 150. We are one behind. How did that happen, and can I turn it in the last twenty lines?
**The truth:** nobody ever counted. Every ruler of both cities has been told "you are one behind", for three hundred years, and so both built the finest
cities in the world. A third city was once told that it had won. It stopped building that evening. Only its king is still there.
**What changes:** I set out to win the count. In the end Seren and I both ask the scribe to go on writing "one behind".

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, ruler of the Blue Hill | to be ahead, once | hates being second | short, hot-headed |
| Ione, scribe | that both cities live | has lied for forty years, and is proud of her handwriting | in numbers, very exact, until she runs out of them |
| Seren, queen of the Red River | to beat you, not the count | cannot take help | in lists: "First. Second." At the end she has no second |
| Pell, apprentice (the funny one) | a crown, any crown | counts to eleven, then "many" | proud and wrong. Becomes the new scribe: the count is safe with him |
| Vael, king of the Quiet City | one more game | cannot lose on purpose | slow, polite, in the past tense |
On the road: Orrin (quarry, gruff), Maro (sells flags), Brannoc (gate, everything is forbidden), General Kest (shouts), Sevra (sage, answers with questions).

## Early and late
- Opening: Pell may not touch the book. Stop 14: he counts its pages, "eleven, many". Stop 15: they are empty. Ending: he keeps it.
- Maro (3) has flags "WE ARE AHEAD" that nobody ever needed. Stop 12: he has the same flags in red.
- Stop 5: only seven wonders fit in the valley, one is always left out. Stop 19: Seren and I raise the eighth.
- Twist 1, after stop 10 (half way): Kest shouts that the RIVER is one behind. Twist 2, after stop 15: the book is empty. Stop 18: Ione plays, and tells why.

## Stops (every game: published cards, wonders and scoring; an own rule holds for both)
| Stop, id | Rival, way of playing | The one new thing (rule) |
|---|---|---|
| **1 The Blue Hill** | | |
| 1 c1 | Pell, anything | four wonders lie ready for each |
| 2 c2 | Orrin, wonders | choose the wonders in turn (published set-up) |
| 3 n1 | Maro, trade | both start with 12 coins |
| 4 n2 | Seren, blue cards | all cards lie face up |
| 5 c3 boss | Orrin, wonders first | only seven of the eight wonders are ever raised |
| **2 The Long Road** | | |
| 6 c4 | Maro, trade | both start with 3 coins |
| 7 n3 | Brannoc, war | loot costs 4 and 8 coins |
| 8 n4 | Seren, blue cards | a sale brings 2 coins more |
| 9 c5 | Pell, war | goal: win with the war pawn on your side |
| 10 c6 boss | Kest, war | nine steps end the game at once |
| **3 The Red River** | | |
| 11 c7 | Kest, war | every card is face down until it is free |
| 12 n5 | Maro, trade | only four wonders fit |
| 13 n6 | Seren, blue cards | the Code of Law is always among the bonuses |
| 14 n7 | Pell, science | Age I and Age II swap their shapes |
| 15 c8 boss | Sevra, science | six symbols end the game at once |
| **4 The Quiet City** | | |
| 16 c9 | Kest, war | both start with no coins |
| 17 n8 | Orrin, wonders | every age has the shape of Age III |
| 18 n9 | Ione, everything | no sudden end: it is counted to the last card |
| 19 n10 | Seren, everything | all eight wonders may be raised |
| 20 c10 boss | Vael, takes the way you leave open | nothing: the plain game, the best player |

## What grows
Both cities. Every stop won puts a building on my hill AND one on the river: the map shows what the duel is for. After a boss I choose one of two monuments;
the other one goes to Seren. Nothing of it changes a game. No market: here it would be a list of numbers.

## Difficulty
Only how well the rival plays (`opponent.skill`, one number per level). Nobody starts ahead. Table below, made by `node journey-sim.js`.
| Stop | easy | medium | hard | lost by points, war, science (medium) |
|---|---|---|---|---|
| 1 The First Line | 95 | 84 | 67 | 48, 16, 0 |
| 2 Orrin's Quarry | 97 | 77 | 65 | 84, 6, 1 |
| 3 Flags for Sale | 96 | 80 | 68 | 73, 5, 2 |
| 4 The Bridge | 95 | 75 | 65 | 97, 3, 0 |
| 5 Seven Places | 87 | 70 | 57 | 111, 8, 3 |
| 6 The Toll | 89 | 74 | 61 | 98, 8, 0 |
| 7 The Clean Gate | 85 | 68 | 56 | 104, 24, 0 |
| 8 Rain at the Inn | 83 | 66 | 57 | 127, 6, 2 |
| 9 Sergeant Pell | 80 | 67 | 50 | 128, 1, 5 |
| 10 Nine Steps | 70 | 60 | 47 | 122, 36, 1 |
| 11 Two Cows at Night | 80 | 68 | 46 | 106, 24, 0 |
| 12 The Same Flag in Red | 77 | 59 | 47 | 151, 10, 2 |
| 13 It Is Thursday | 72 | 58 | 41 | 162, 7, 1 |
| 14 Eleven, Many | 74 | 61 | 46 | 143, 5, 8 |
| 15 The Key | 69 | 52 | 38 | 167, 2, 22 |
| 16 The White Spot | 71 | 56 | 44 | 136, 40, 2 |
| 17 Stairs in the Air | 68 | 55 | 36 | 169, 8, 2 |
| 18 One Honest Number | 60 | 46 | 32 | 217, 0, 0 |
| 19 The Eighth Wonder | 63 | 45 | 32 | 200, 16, 3 |
| 20 The Man Who Won | 57 | 43 | 22 | 210, 16, 1 |

400 games a cell, 22 Dec. Aim on Medium: region 1 about 85 to 70, last boss 40, neighbours within 10. `journey-sim.js grid` measures a stop at several skills.

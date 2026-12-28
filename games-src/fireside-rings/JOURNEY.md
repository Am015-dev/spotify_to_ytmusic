# Fireside Rings: first game and journey (step 3)
Rules come only from `engine.js`; nothing here adds one. Words are ours. A stage or a puzzle is a POSITION (discs on the board, discs left, 20s) handed to the engine.

## A. First game: one evening against Korbin, 4 stages (`src/first.js`, key `fireside-rings-first-v1`)
Bar, always seen: "Stage 1 of 4: Your first shot", with the button "I know this" (goes to the next stage). The stage is kept on reload and opens again with its card.
Table: match rules (`tour`), I am red, Korbin blue. The same table goes on from stage to stage where the position allows it.
**Any fair shot moves on. Three misses in a row: an easier position with one line why.** After that the easier position stays until a fair shot. Discs left never run out in stages 1 to 3 (refilled to 8).

| Stage | Opening card (goal) | What happens | Easier position after 3 misses | Closing card (what I learned, with my numbers) |
|---|---|---|---|---|
| 1 Your first shot | "Get a disc into the inner circle, or into the hole. Slide it along the line, pull back, let go." | Empty board, I shoot until one shot is fair. Line: "Reach the inner circle." | Three red discs stand behind the hole as a cushion: a hard shot stops against them. "Three red discs stand behind the hole now. They stop a hard shot." | Where my disc lies and its points. Worth: hole 20, inner circle 15, middle ring 10, outer ring 5. On a line: the lower number. |
| 2 Hit the blue disc | "A blue disc lies on the board. Now you must hit one. Miss, and your disc goes out." | Korbin shoots first (a shot that leaves a blue disc in plain sight). Then I must hit it. Line: "Hit a blue disc." | "Korbin moves his disc closer, straight ahead of you." Blue at (0,-190) | Hit: everything stays where it stops. Miss: my shot goes out, and every red disc it moved. No blue disc on the board: the inner circle again. |
| 3 Out, in, and hidden | "Three shots: knock a blue disc off, shoot for the hole, hide behind a peg." | 3a "Knock the blue disc off the board. Pull far back." 3b empty board: "Shoot for the hole: 20." 3c "Hit softly, and stop behind a peg." then Korbin answers, and his way is shown | each with an easier position | Off the board = no points for them. In the hole = 20, the disc goes into my bowl, nobody can take it back. Behind a peg = hard to hit. |
| 4 A whole short round | "Six discs each. Korbin begins, so the last shot is yours. Most points on the table take the round." | A real round: `youth`, 1 round, Korbin leads, rival level `learn`. Level = one more round, as printed. | none, it is a real round | The count row by row and who takes it, one sentence why. Then "Play the match" and "Once more". |

Target: with careful but clumsy pulls the learner wins stage 4 in 65 to 75 of 100 games (`tools/clumsy.js`).

## The pull, in every game until three shots are made (`fireside-rings-pulls`)
A ghost hand at my disc pulls back along the way of the pull and lets go; a pill beside it says "Pull back, let go". It is there as long as nobody touches, and gone the moment the finger goes down. If the finger lets go without a shot, it comes back.

## B. The journey: "The Twelfth Disc", 10 evenings, 3 regions
**Question:** the box holds eleven red discs. Tilo has a letter: "To the one who has the twelfth disc." Who has it?
**Truth:** Old Jost. Sixty winters ago he and Anna stopped a game at 95 to 95, and she went down the pass before the last shot. He took one disc, so that nobody could finish the game. The letter is hers: "It is still my turn. I come up with the first sledge."
**People.** Tilo, brings the post: quick, proud of every delivery, cannot bear an undelivered letter; shoots fast and hard. Korbin, the woodcutter: says little, carved half of the discs, offended that nobody asks him for a twelfth; straight and heavy. Vroni, herds the goats: dry, funny, blames the goats; loves the pegs.
Resi, keeps the inn: warm, bossy, knows more than she says; careful, protects what she has. Old Jost, knows every peg: tells stories that stop too early; sees every angle.
By day I ask at one place on the road, in the evening its people sit down by the fire. **What grows:** every place I have been to lights its windows; at the end the whole road is lit for the sledge.

| # | id | Region | Place, title | Against | Played (printed way) | Medium: a careful beginner wins |
|---|---|---|---|---|---|---|
| 1 | c1 | The Valley Road | The post hut, "The Letter" | Tilo | short (`youth`) | about 80 % |
| 2 | c2 | | The sawmill, "Last Disc" | Korbin | 3 shot puzzles | 77 |
| 3 | c3 | | The snow gate, "The Gate Shuts" (boss) | Korbin | match (`tour`) | 72 |
| 4 | c4 | The Shut Pass | The goat shed, "Goats Do Not Cheat" | Vroni | short, strict: wholly inside the circle | 68 |
| 5 | c5 | | The frozen lake, "Two and Two" | Korbin and Tilo, my partner Vroni | pairs, match | 65 |
| 6 | c6 | | The bell tower, "Behind the Pegs" | Vroni | 3 shot puzzles | 60 |
| 7 | c7 | | The broken bridge, "Express" (boss) | Tilo | race to 9 | 55 |
| 8 | c8 | The Long Night | The inn cellar, "House Custom" | Resi | match without the rule of the inner circle | 51 |
| 9 | c9 | | The attic, "Sixty Winters" | Jost | 3 shot puzzles | 47 |
| 10 | c10 | | The fireside, "The Twelfth Disc" (boss) | Jost | to 100, 12 discs each (`home`) | 42 |

Easy about 15 points up, Hard about 15 down. Difficulty = only how steady the rival's hand is (`FireAI.level(s)`, s from 0 to 4) and, for puzzles, the number of tries.
**A shot puzzle** is the last disc of a real round: the others have shot, I have one red disc left, and the count stands against me. Win the round with this disc = solved. The engine counts. Three positions, a number of tries for all three together.
Marks: candles (3). The game of an evening is kept when I leave it (own save, the quick game's save stays).

## Measured (`node tools/journey-sim.js 40`; 28 to 160 evenings a cell; careful / clumsy hand, in %)
The target column above is a beginner between the two hands, so the mean counts. The hands are in `tools/clumsy.js`: they miss the pull by 2.5 and 3.5 px (careful) or 5 and 6 px (clumsy), one standard deviation, on a phone.

| # | Easy | Medium | mean | Hard |
|---|---|---|---|---|
| 1 | 100 / 75 | 100 / 55 | 77 | 83 / 38 |
| 2 | 99 / 76 | 94 / 49 | 72 | 76 / 25 |
| 3 | 100 / 78 | 95 / 48 | 72 | 88 / 23 |
| 4 | 98 / 57 | 95 / 50 | 73 | 75 / 25 |
| 5 | 86 / 71 | 79 / 46 | 63 | 54 / 32 |
| 6 | 96 / 61 | 89 / 43 | 66 | 58 / 21 |
| 7 | 100 / 50 | 95 / 18 | 57 | 75 / 13 |
| 8 | 93 / 63 | 88 / 30 | 59 | 65 / 18 |
| 9 | 83 / 41 | 65 / 29 | 47 | 53 / 21 |
| 10 | 100 / 25 | 79 / 7 | 43 | 61 / 0 |

A clumsy hand hardly wins the last evening on Medium; for it there is Easy, and after two losses "Easier game" or "Go on".

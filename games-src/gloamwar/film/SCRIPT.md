# Basileia: the tutorial film (script)

For somebody who has never seen the game. Watched once, muted. After it he knows: the two ways to win, the two ways to lose, that dice are actions and the sides
take turns, what each face does, the hunt, one battle, and which button to press. Filmed from the Empire's side in the taught first game, which is the real war with
all its rules (FIRST-GAME.md), so nothing here is a special rule. The words are the ones on the buttons.

`node games-src/gloamwar/film/make-film.js [phone|laptop|both] --out=<dir> [--look=3d] [--stills] [--build=<dir>]` records it again. The lines live in `scenes.js`;
a line over 12 words stops the recorder. The war is fixed (seed 864): round 1 is played by real taps, rounds 2, 5 and 10 are positions of the same war,
played on by the game's own computer players against the Easy rival. If the rules or the computer player change and the war goes another way, the recorder stops and says
so: then pick another number in `FILM.war(85)` (needs a win at the Furnace whose last tile costs corruption, and a find with a number tile).

| # | One idea | What the picture shows | Lines | Source |
|--:|---|---|---|---|
| 1 | The aim | Title, tap First game, the aim page: each line ringed | You are the Empire. Win: bring the relic to the Furnace. / Or win: hold 4 points of his cities. / You lose at 12 corruption, or when he holds 10 points. | `TN.aim`, rules pages victory, victory-court |
| 2 | The table | A blue army, a red army, the relic and its dots | Blue is yours, red is his. The relic follows the dots. | map |
| 3 | Dice are actions, in turns | Tap Roll your dice; my four dice, his five | Roll your dice: each die is one action. / You use one die, then the Night Court uses one. | page turn |
| 4 | Envoy, and the hunt | Relic, slip with the odds, Walk one step, his two dice miss | Envoy: the relic walks, or a hero moves. / The dice in his hunt box roll. A 6 finds it. / Not found! Each further step this round is riskier. | pages dice, watch |
| 5 | Any, Levy, nations at war | Call Golden City: 2 steps from war to 1 | Any: the face you need, here a Levy. / Levy: call a nation towards war, or raise troops. / Only nations at war may attack. Golden City is at peace. | pages dice-more, nations |
| 6 | Legion, and why this move is good | Three troops march from Chrysopolis to Porthmos, one stays | Legion: use it as Levy, or march, or attack. / Only two troops guard Porthmos. Five hold it better. | pages dice, armies-march |
| 7 | Decree | The die and the cards | Decree: draw a card, or play one you hold. | page cards |
| 8 | His turn, a battle | Round 2: he attacks just there. Throw, 3 hits against 1, lose a foot soldier | He attacks! One die per troop, five at most. / You hit on 5 or 6. You choose who takes his hit. / Porthmos held. His attack brought Golden City to war. | pages battle, battle-after, nations |
| 9 | Found | Round 5: his die finds the relic, tile 3 | Found! This tile adds 3 corruption. | page watch-found |
| 10 | The end | Round 10: corruption 9 of 12, last step, tile 2, Victory | Last step. Here every step draws a tile. / Now 11 of 12. Just enough! / The relic reached the Furnace: you win! | page relic-road |
| 11 | What the full war adds, and go | Title: Play the full war, the three rivals, then First game | The full war adds nine extras and stronger rivals. / Now you: tap First game. | `seats.js` |

Left out on purpose, the first game says it when it first matters: lamps, sieges and walls (inside a city he needs a 6 in the first round: the label under his dice shows it),
strategoi, champions, heroes who fall for the relic, hiding and resting, passing. The film has no March die: the Empire's dice have none, Legion marches.

Picture rules: everything but the thing meant is dimmed and stands still while a line is read (1 s plus 0.35 s a word at least); his first move is seen at normal speed, his later ones
four times as fast; a jump in time closes calmly and names the round.
One line of style is laid over the game: the two buttons of the slip wrap under its text (`body.slipat #twActs`), because on 2ad948109 they are squeezed beside it on a wide screen. Take it out when the game is mended.

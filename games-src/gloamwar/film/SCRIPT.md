# Basileia: the two tutorial films (script, version 3)

For somebody who has never seen the game, watched once, muted, at most 130 s each. Part 1 "Your first round", part 2 "The Watch, battle, victory". Filmed from the Empire's side in the
taught first game, which is the real war with all its rules (FIRST-GAME.md). The words are the ones on the buttons, or plain words explained by the picture.

`node games-src/gloamwar/film/make-film.js [phone|laptop|both] [--part=1|2] --out=<dir> [--look=3d] [--stills] [--build=<dir>]` records them again. The lines live in `scenes.js`;
a line over 12 words stops the recorder.

**The war** (`war.js`, seed 209467). Part 1 is round 1 by real taps on the page. Part 2 opens at positions reached by real moves after exactly that first round, the game's own computer player
playing on for both sides. They come from four ways the same war can go on: the fight (608), the empty stronghold (14), found and seen (71), the end (634); round, step and corruption never go back
from one scene to the next. If a change of the rules or the computer player makes a card between scenes untrue, the recorder stops and says so. Then look for other numbers with `node find-war.js`.

**The camera** takes a part of the picture larger (`zoom` in a line of `scenes.js`); the page itself never moves, so every tap is a real one. A zoomed picture is not dimmed.
The laptop is filmed in its normal look, the relief; `--look=flat` gives the flat table. On a machine without a graphics card the laptop takes 10 to 15 minutes a part.

## Part 1: Your first round
| # | Lines, in order (card = full picture between scenes) |
|--:|---|
| 1 | Win: relic to the Furnace, or 4 city points. / Lose: 12 corruption, or 10 points for him. |
| 2 | Blue is yours, red is his. / Shield: troops. Yellow: riders in armour. / His cities score for you. / The relic walks this road: 15 steps. |
| 3 | Roll your dice: each die is one action. / card: What your dice can do: Envoy, Levy, Legion, Decree, Any |
| 4 | His Watch: a 6 on this die finds it. / Now he uses one die. |
| 5 | Upper half: used now. Lower half: in battle. / One troop, one card. Hero Kosmas adds another. |
| 6 | Any: here used as Levy. / Golden City sleeps. At peace it may not attack. / A hero, card or attack wakes it. / One more step: at war. Then it may attack. |
| 7 | Legion: guard a weak town beside a big red army. / Leave one to hold the town. |
| 8 | card: Round 2: dice back, two new cards / Lamp: change one die a round. Then he gets it. |
| 9 | Stuck? Tap A plan? |

## Part 2: The Watch, battle, victory
| # | Lines, in order (card = full picture between scenes) |
|--:|---|
| 1 | card: The Watch, battle, victory / card: Round 2: he attacks Porthmos / Each side throws one die per troop, five at most. / Play a card: he throws 3 dice at most. / You hit with 5 or 6. Walls: he needs a 6. / You choose who pays: a foot soldier, or a rider. / He lost 2, you lost 1. He goes home. |
| 2 | card: Round 4: his stronghold Phasma Pass stands empty / No guards here: just march in. / A stronghold: 2 points. You need 4. |
| 3 | card: Round 6: relic at step 8, corruption 2 / Relic +4: it walked 4 steps unseen. / Second step: 5 or 6 finds it. New round: 6 again. / Found! Draw a tile: it says how much it hurts. / Who pays: the relic, or a hero, gone for good? / He saw it! Place it: gold keeps every step. / Seen, it cannot walk. An Envoy die hides it again. |
| 4 | card: Round 13: relic one step away, corruption 4 / Last road: here every step draws a tile. / It costs 3. Below 12 you are safe. |
| 5 | card: Now you / Tap First game. Good luck! |

Rules behind the lines: a sleeping nation stops one step short of war until a hero, a card, an attack or the relic wakes it; the next step then brings it to war, and only then it may attack. The played card gives
one card, Kosmas beside the relic adds one after a Decree die. "Walls: he needs a 6" holds for the first round of a fight at a city and always at a stronghold's walls. When a tile shows the relic it is set down
within the steps it walked; places that keep the whole way are gold. Shown it cannot walk until an Envoy die hides it. Left out, the first game says it when it matters: sieges, champions, resting, passing.

The game's own stage cards (Stage 1 of 4: Walk the relic, and so on) are tapped through where they come: after his first answer and after the call of Golden City.

Picture rules: what is not meant is dimmed or left out by the camera; the picture stands still while a line is read (at least 1 s plus 0.42 s a word); a line goes away when the finger presses;
his first move is shown at normal speed, his later ones four times as fast; a jump in time closes calmly and the card names the round.

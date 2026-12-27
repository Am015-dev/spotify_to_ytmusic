# Basileia: the two tutorial films (script, version 2)

For somebody who has never seen the game, watched once, muted, at most 130 s each. Part 1 "Your first round", part 2 "The Watch, battle, victory". Filmed from the Empire's side in the
taught first game, which is the real war with all its rules (FIRST-GAME.md). The words are the ones on the buttons, or plain words explained by the picture.

`node games-src/gloamwar/film/make-film.js [phone|laptop|both] [--part=1|2] --out=<dir> [--look=3d] [--stills] [--build=<dir>]` records them again. The lines live in `scenes.js`;
a line over 12 words stops the recorder.

**The war** (`war.js`, seed 209467). Part 1 is round 1 by real taps on the page. Part 2 opens at positions reached by real moves after exactly that first round, the game's own computer player
playing on for both sides. They come from three ways the same war can go on: the fight (608), the hunt (19), the city and the end (634, one war, so the story on the last page fits).
The cards between the scenes state round, step, corruption and heroes; if a change of the rules or the computer player makes one of them untrue, the recorder stops and says so.
Then look for other numbers with `node find-war.js` (a held attack on Porthmos, a find on the second step, an empty Court stronghold taken, a win at the Furnace).

## Part 1: Your first round
| # | One idea | Lines |
|--:|---|---|
| 1 | The aim | You are the Empire. Win: bring the relic to the Furnace. / Or win: hold 4 points of the Night Court's cities. / He wins at 12 corruption, or with 10 points of yours. |
| 2 | The table | Blue is yours, red is his. / Shield: troops. Yellow: how many ride in armour. / The relic walks this road: 15 steps. |
| 3 | Dice are actions | Roll your dice: each die is one action. |
| 4 | Envoy, the Watch, his turn | Envoy: walk the relic, or move a hero. / His Watch box: a 6 on this die finds the relic. / Now he uses one of his dice. |
| 5 | Decree: a card played, cards drawn | Decree: play a card, or draw one. / One more troop, and two new cards. |
| 6 | Any, Levy, nations | Any: use it as the face you need. / Golden City sleeps. Nations at peace may not attack. / One step from war. A hero or attack must wake it. |
| 7 | Legion: a march | Legion: march, attack, or use as Levy. / Guard a weak town beside a big red army. |
| 8 | New round, the Lamp | card: Round 2: dice back, two new cards / The Lamp changes one die a round, then he gets it. |
| 9 | Help | Stuck? Tap A plan? |

## Part 2: The Watch, battle, victory
| # | One idea | Lines |
|--:|---|---|
| 1 | A battle | card: Round 2: he attacks Porthmos, the town you guarded / Each side throws one die per troop, five at most. / You hit with 5 or 6. Behind walls: he needs a 6. / You choose who pays: a foot soldier, or a rider. / He lost 3, you lost 1. He goes home. |
| 2 | Found: who pays? | card: Two rounds later: relic at step 4, corruption 0, six heroes left / Second step this round: now a 5 or 6 finds it. / Every new round begins at 6 again. / Found! Draw a tile: it says how much it hurts. / Who pays: the relic, or a hero? / The relic paid: corruption is 3 now. |
| 3 | Taking a city | card: Four rounds later: Thanatra, his stronghold, stands empty / Thanatra is empty: march in. Guards you must beat first. / A stronghold is worth 2: half of the 4 you need. |
| 4 | The end | card: Five rounds later: relic one step away, corruption 4, five heroes left / Last road: here every step draws a tile. / It costs 3. Below 12 you are safe. / The relic is in the Furnace: you win! |
| 5 | Go | Leave the extras for later. / Tap First game. Good luck! |

Two new cards in part 1: the card gives one, Kosmas beside the relic gives one more after a Decree die. "Behind walls he needs a 6" holds for the first round of a fight at a city or fortification
and always at a stronghold's walls. Left out, the first game says it when it matters: sieges, champions, hiding and resting, passing, the Wraiths' second roll.

Picture rules: everything but the thing meant is dimmed and stands still while a line is read (at least 1 s plus 0.42 s a word); a line about a number comes after the counter has moved;
his first move is shown at normal speed, his later ones four times as fast; a jump in time closes calmly and a full card says where things stand.

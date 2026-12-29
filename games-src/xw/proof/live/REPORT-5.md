# NEBULA-4, 29 Dec 07:06 to 07:50: NOT PASSED (first game, phone: what to do 7, why 5, what happened 6, go on 5; small battle, laptop: 7 5 5 6). Test page renewed: games/test/nebula-new/
1. **The aim mark DID change what a player of the normal game gets.** Computer against computer is the same to the millimetre (77 of 77 seeds, old and new code), rules and rivals untouched. But one who flies only by the mark wins 27.5 % (120 games; 34 % before touching moves lost the mark), with the old mark 19 %. One who follows Auto wins 40 % (60 games), random taps 0. So the mark helps more than before, less than Auto. "No change" is not proven.
2. **Half of the rounds of the first game are still without a shot: 55 % (53 before).** Tried and left out: both sides start 15 cm nearer (`close`): only 48 %, wins 53 against 58. Not worth a changed start.
3. **The blast is still "half sticker"** (judge, laptop): better body, still a flat patch with a hard edge over the ship.
4. **Not judged again:** all repairs made after the two judges (table, second part) are checked by code only.
5. **Not run:** online, missions by hand, a real phone, other moods. `tutor-test.js` is red, equally red on the page before this round.

## Balance (bench-first-battle.js; wins, rounds without my shot)
| Game | follows Auto | follows the mark | random |
|---|---|---|---|
| First game, before (160) | 86 %, 38 % | 58 %, 53 % | 1.9 % |
| First game, final mark (160) | 85 %, 38 % | 55 %, 55 % | 1.9 % |
| Normal game, old mark (120) | | 19 % | |
| Normal game, mark of NEBULA-3 (120) | 40 % (60 games) | 34 % | 0 % (60) |
| Normal game, final mark (120) | not touched by the mark | 27.5 % | |
| New small battle 2 against 2 (80) | 94 % | 58 % | not run |

With 120 games one number is good to about 4 points. In the normal game the "without a shot" number means nothing (several ships shoot in a round).

## The list
| Line | Done | Proof |
|---|---|---|
| 17 | no | see 2 |
| 18 | small battle of two known ships a side behind the end card of the first game | newcomer-test `count`; judge: still too many new words |
| 19 | every ship of a side has its own number, the same on ship and card | normal-laptop.jpg |
| 20 | a line from each Shoot sign to its ship | target-before-after.jpg; ships close together still cover each other |
| 21 | a word under each place; no sheet over the ship | free-action-before-after.jpg |
| 22 | "far: +1 for them", "rock between: +1" on the sign, before the choice | target-before-after.jpg |
| 23 | the end place follows the finger over the grid; arrows stay the pilot's (owner's rule of 22 Dec) | judge: still mirrored for him |
| 24 | no Skip in the first game; Tutorial at the foot of the title for newcomers | |
| 25 | stage 1 takes its action by itself and says so afterwards | newcomer-test `count` |
| 26 | a nose on every ring | judge: seen, except under a name tag |
| 27 | 634 px, limit 692 | newcomer-test 20, was red |
| 28 | the line counts the cases, diamonds show them, touching is told, touching moves lose the mark | newcomer-test `count` |
| 29 | stressed: no mark on a white move | by code |
| 12 | only the rim, fainter before a ship or a rock | ghost-before-after.jpg |
| 14 | bolts leave the drawn barrels (they came from under the nose when the ship changed size), fire at each mouth, trails die to the gun | guns.jpg |
| 4 | body from an own gas solver (`blender/fire.py`; the one in bpy 5.3.1 stops with an error); `?fire=0` = before | not passed |

## Repaired after the judges
"Hardly any risk" left out the rival's hard turns: now counted. "No shot at Sentry" was a guess told as a fact. No gold mark at all: the first game shows a star on the move that gets nearer. A move into a place where rocks block everything after it says "Trap". "Every move hits a rock" now shows which one leads out. A lost ship that still fires (equal skill) says why.

## Checks (final code)
hunt green; lessons phone and laptop pass; rules, logic 126, cards, box-x25 pass; newcomer-test: full run 35 of 37, the two briefing lines (12) red beside another test, green alone, as before; film-act 28 of 28 and ring 9 of 9 before the last changes of text. After the full run only the wording of two lines changed (`words,count,dial` again green).

## PICTURES
nebula-4/move-before-after.jpg | choosing a move, phone | "13 of 14" does not say of what; only the first game explains the diamonds
nebula-4/target-before-after.jpg | three targets, phone | two rivals still half on each other
nebula-4/free-action-before-after.jpg | gift of a free action, phone | the word Boost touches the rim of its key, the round line says Plan
nebula-4/normal-laptop.jpg | first move of the normal game, eight ships | both sides count from 1; New line names a class nobody knows
nebula-4/ghost-before-after.jpg | flight that ends beside a rock, phone | name tag on my own hull
nebula-4/guns.jpg | volley, phone and laptop | phone: the moment shows no mouth fire
nebula-4/blast-before-after-laptop.jpg | end of a ship, four moments | first moment too white, last two leave leaf-like scraps

## The 15 rules
| Rule | yes / no | Proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened again |
| 2 | does not apply | the job names a list, no picture of the owner |
| 3 | yes | random taps win 1.9 % and 0 %; every step has a main button |
| 4 | yes | same seeds with old and new mark; pictures of the same moment |
| 5 | yes | guns: the place was wrong, not the glow too small; risk line: the count was wrong |
| 6 | no | balance runs take 1 to 4 minutes, 60 games were too few; phone emulated only |
| 7 | yes | blast: other way (worked-out body); nearer start measured and left out |
| 8 | yes | NOT PASSED in the first line |
| 9 | no | only blast and guns touched the look; the method file was not opened again |
| 10 | does not apply | no new model |
| 11 | no | passes not gone through, only blast and shots changed |
| 12 | no | the blast still reads flat |
| 13 | does not apply | no reference picture used |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no new button that acts in the battle |

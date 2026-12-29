# NEBULA-5, 29 Dec 07:55 to 09:03: NOT PASSED (first game, phone: what to do 7, why 5, what happened 6, go on 4; small battle, phone: 8 4 5 5). Test page renewed: games/test/nebula-new/
0. **RULES FAULT FOUND, NOT REPAIRED (rules were to stay): a bump is never taken back.** Drill bumps Cadet, Cadet flies on, and neither can shoot the other for the whole round, though nothing touches any more (`G.touch`, engine.js 175 and 312). Seen twice in the judge's small battle, both times a rival lost its shot. It is in the live game too and touches the balance of every battle. One line when a ship ends its move: drop the pairs of `G.touch` that name it and no longer overlap; then all balance runs again. Until then the words say "Bumped Cadet this round: no shot" (they said "Touching").
1. **The first game is nearly won by itself now:** one who does what the screen says wins 94 % (86 % before), one who follows Auto 95 % (89 %); random taps 0.6 %. The judge: "did not feel earned", and the last rival with 1 hull left was missed for rounds. Fewer empty rounds were bought with less danger.
2. **Neither judge reached an end** (round 12 and round 6, tap limits). The small battle is too easy as well: no rival did any damage. All repairs made after them are checked by code only.
3. **The old number of line 17 (55 % without a shot) measured a player who ignores the star** that the first game shows when there is no gold mark. One who follows it had 38 %; now 22 %. The judge had a shot in 9 of 11 rounds (3 of 7 in NEBULA-3).
4. **Not proven:** framing at once when a ship is cut by the edge (the robot saw no cut ship before nor after); the picture that grows with the fight was seen in one kill only.
5. **Not run:** online, missions by hand, a real phone, other moods. `tutor-test.js` is dead (`OPEN.md` 39).

## Balance (bench-first-battle.js, wins | rounds without my shot)
| Game | follows Auto | follows the screen (mark, else star) | random |
|---|---|---|---|
| First game, before (80) | 89 %, 36 % | 86 %, 38 % | 1.9 % (160, NEBULA-4) |
| First game, now (160) | 95 %, 20 % | 94 %, 22 % | 0.6 %, 92 % |
| Small battle 2 against 2, now (60) | 100 % (94 % in NEBULA-4) | 98 % (58 % in NEBULA-4, other pilot) | 0 % |
| Normal game (60) | 40 % (NEBULA-4) | 42 % (27.5 % with four marks, other pilot: it took any move without a mark) | not run |

The bench needs half the time (a rock's outline is worked out once); the same seeds give the same games. The rules, dice and ships are untouched; the rivals look a round ahead only in the first game. The one mark and the star are for the player.

## The list
| Line | Done | Proof |
|---|---|---|
| 17 | star and rivals of the first game look one round ahead (`naStar`, `NAK`, first.js) | table; judge 9 of 11 |
| 31 | one gold mark: best chance less the risk, a nearly broken rival first; Auto says the same | move-before-after.jpg |
| 32 | gold diamond inside the line, in every game | move-before-after.jpg |
| 33 | "takes a second hop: Boost / Roll" | text only, not seen by a judge |
| 34 | why Lock is missing; "locked: reroll misses" on the Shoot sign; a rival's lock says what it does | target-lock-before-after.jpg |
| 35 | the misses are picked already: one tap instead of three to five | reroll-before-after.jpg |
| 36 | rock and its hull in the stage card, "skill 0 (was 4)", "+1 evade" beside the dice, stress and evade of a rival told once | by code; crit damage still not explained |
| 37 | the card of a lost ship waits for the blast | by code |
| 38 | five new words told once each in the small battle, the line about turret and missiles left out there | small-battle-first-word.jpg |
| 4 | rim of folds, cools from outside, ends at a hull that stands in it, straight-edged panels | blast-before-after-laptop.jpg |
| 15 | the fight grows when the dice tray goes | see 4 above |
| 13 | the two see-through rocks of the high view fade out near by; haze on stone 62 to 28 % | blast-before-after-laptop.jpg |
| 7 | the same 60 flights with and without: a neighbour cut in 35.1 % and 14.9 % of the moments; better 23, worse 6, equal 31; three times the weight brings nothing | `node proof/near-cut.js` |

Page: 5.27 MiB (5.26 before).

## Judges
| Who | Marks | Repaired after it |
|---|---|---|
| first game, phone | 7 5 6 4 | "!" has its key again and nothing runs under Set; "No rival can shoot you" is whole; "bump" for "touch"; one diamond; +1 evade; rival's lock; stacked range numbers; frame of a cut ship; stress and evade |
| small battle, phone, from its start (45 taps, round 6, no end; my side unhurt) | 8 4 5 5 | "Bumped" for "Touching"; the star when there is no mark, also here; the reroll says that an eye misses without Focus. Left open: `OPEN.md` 40 to 43 |

## Checks (final code)
rules, logic 126, hunt, lessons on the phone pass; the published page played by robot from the title to the end (lost in round 6), no error, nothing missing. **Red: newcomer-test 12 (briefing of h1 or m6), 36 of 37:** three times in the full run, never alone (4 of 4, old page 4 of 4); the box is measured while it still swings in. film-act 28 of 28 before the last changes of text and framing. Lessons on the laptop and cards not run again. One commit in between broke nothing online: the framing inside lessons (red once) was taken out before the page was renewed.

## PICTURES
nebula-5/move-before-after.jpg | choosing a move, phone | the Sentry's name lies on its own ring
nebula-5/target-lock-before-after.jpg | two targets, one locked, phone | black holes among the rocks: only in this staged scene, cause not looked for
nebula-5/reroll-before-after.jpg | reroll with a lock, phone | the upper edge of the dice touches the rim of the tray
nebula-5/small-battle-first-word.jpg | start of the small battle, phone | the word lay over the briefing (now it waits for it)
nebula-5/hit-with-tray.jpg | hit with dice, phone, judge's game | 4 dodge dice, card says 3, no reason (now "+1 evade")
nebula-5/blast-before-after-laptop.jpg | end of a ship, two moments | right side of the dark cloud stands upright

## The 15 rules
| Rule | yes / no | Proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read |
| 2 | does not apply | the job names a list, no picture of the owner |
| 3 | yes | random taps win 0.6 % and 0 %; one mark, one star |
| 4 | yes | cause of 17 counted first (231 of 285 empty rounds had no mark); same seeds, same flights |
| 5 | no | the rivals of the first game fly to help a beginner, as in NEBULA-3 |
| 6 | no | 160 games take 1 to 2 minutes, two tests 60 to 80 s; phone emulated only |
| 7 | yes | 17: looking ahead instead of a nearer start; blast: rim and hulls instead of other numbers |
| 8 | yes | NOT PASSED in the first line |
| 9 | no | only blast, rocks and one camera touched the look; the method file was not opened again |
| 10 | does not apply | no new model but the torn panel |
| 11 | no | passes not gone through |
| 12 | yes | panels with thickness, ribs and hull plate picture instead of leaves |
| 13 | does not apply | no reference picture used |
| 14 | does not apply | no movement changed |
| 15 | yes | Reroll: picked dice are lit at once, reroll-before-after.jpg |

# NR-GUNS-3, flight of ?shot=1, 29 Dec: weapons NOT PASSED (last judge 6 5 6, 7 is needed); clear rates set, by robot only
Source files only. Open points: `OPEN-guns.md`. Tools: `qa/weapons-shots.js` (repaired), `qa/guns.cjs`, `humanbot.js`.

## Faults first
1. **Hits are still weak: 5 of 10.** The foe is pushed and loses plates by code, but at 80 m the judges do not see a knock-back in stills. Nobody saw it move.
2. **Six judges, marks told apart / strikes / look: 5 3 5, 6 4 5, 6 5 6, 7 5 6, 7 5 6, 6 5 6.** The last two rounds brought nothing in total: more of the same tuning does not help. All six named 16 of 16 weapons rightly (four rounds before: at most 8 for certain), but beat cannon and gravity well stayed a guess in the last one.
3. Stage 3 is cleared by every robot in 100 % (wanted by `bite.js`: 60 to 85 %), stage 11 by the strong ship less often (67 %) than by the middle one (100 %); 12 flights a cell, chance alone is about 12 points.
4. My scratch build wrote four files of the shield man into `games/mainhattan-nightrun/scan/` through a folder link. They were exact copies of `film/scan/data`, put back from git, never committed.
5. Robot flies 960 x 540, no phone, no person. The rules of rockets, disc, helper drone, mines and fan changed: the levels were measured again (below), the pit stop and garage upgrades were not.

## Causes found (each repaired where it arises)
| what one saw | cause | now |
|---|---|---|
| fan "tiny and few", only one rocket, splinters missing | `render/diet.js` hid every second ordinary shot of mine: it hit and was never drawn | in the new view every shot is drawn |
| fan "bars", "an X" | tails pointed along the field, but the street shows a unit ahead 2.7 times as long | every shot points along the way one sees; the outer pair flies 1.7 times as wide |
| homing rockets do not home | the lock looks 300 units far and 40 degrees wide, rockets that part flew past everything | own search for this weapon, same price in damage |
| beat cannon "a violet ball" | its rings were filled discs seen from behind and lay over the shell | rings of light, steel shell, pink |
| thin oval ring at mine, shell, well | `actor-weapons.js` draws G.rings | off beside `avenue-arms.js`; shell and well have their own blast |
| disc never bounces | below level 6 it always flew straight at the foe | it goes to the foe off a wall, left and right in turn |
| no hit seen for rail, wave, drone, disc | a blow without an ending shot was booked on the nose guns | the weapon says so itself (`e.dw`) |
| test pictures without hits | `weapons-shots.js` refilled the hull before two of three pictures | only after a picture |

Also: a mine lies .4 s before the foe's nose; the helper drone flies beside my wing and aims itself; frost is mist and shards, no second laser; the rail is one thick white shot with recoil; every weapon pushes its foe.

## Clear rates, Normal, robot that sees late, 12 flights a cell
| stage | plain: before > now | middle | strong |
|---|---|---|---|
| 3 (10 flights) | 100 > 100 % | 100 > 100 % | 100 > 100 % |
| 7 | 75 > 50 % | 100 > 83 % | 100 > 100 % |
| 9 | 100 > 75 % | 92 > 100 % | 100 > 92 % |
| 10 | 100 > 92 % | 83 > 92 % | 100 > 92 % |
| 11 | 100 > 75 % | 92 > 100 % | 92 > 67 % |

"Before" = with the four new events of NR-FOES-4, 16 flights in stage 3, 12 elsewhere. Without those events the plain ship cleared stage 7 in 19 %: the events give hull back. Wanted (my decision, nobody said a number): plain 50 to 80 %, middle and strong 80 to 100 % from stage 7 on. Knobs in `parts/weapons/guns.js`: `BASE` .5 (how much pressure the plain ship gets, grows from stage 1 to 7), `LULL` 2.2 s. BASE .8 gave the plain ship 19 % in stage 7, so it is a sharp knob.

## Seconds to break a foe, level 1 > 3 > 10
| weapon | drone | turret | gunship |
|---|---|---|---|
| rockets | 1.63 > 1.37 > .75 | 3.70 > 2.95 > 1.62 | 6.02 > 4.71 > 2.69 |
| disc | 1.48 > 1.38 > .72 | 3.32 > 2.72 > 1.45 | 5.52 > 4.28 > 2.43 |
| mines | 1.38 > .86 > .55 | 2.72 > 1.72 > .82 | 4.18 > 2.68 > 1.35 |
| fan | 2.01 > 1.55 > .82 | 3.38 > 2.72 > 1.48 | 5.35 > 4.28 > 2.52 |
| helper drone | 1.97 > 1.55 > 1.12 | 3.22 > 2.72 > 1.48 | 5.35 > 4.18 > 2.28 |

Fan against a turret at my side, level 1: 7.50 > 3.38 s.

## Tests
`guns-answer` 9 of 9. `forms-test` green (build before the last two lines). `events-test`: red once ("bad hand, transport won"), then green on the same build; red in the build before my work too: its dice. `volley-test` red before (7 of 36 hits without touching) and after (2 of 31). `weapon-test`: 6 lines of damage a second red before and after; "one weapon alone clears stage 1" red 3 times before, 5 times after, other weapons each time; not run again on the last build.

## PICTURES
guns3-weapons-1.jpg | eight weapons at level 1, one second in four pictures, letters shuffled: A drone, B wave, C arc, D storm, E laser, F shell, G rockets, H flame | D: two of four pictures empty; C: the leap to the second foe is tiny; H: two white cones like an exhaust
guns3-weapons-2.jpg | the others: I beat, J well, K fan, L mine, M blades, N frost, O rail, P disc | J: spokes read as a blast, not a pull; M: thin propellers; O: loading hardly seen; I: rings hide the shell

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened |
| 2 | no | the owner's words from the briefs; his picture not opened |
| 3 | no | doing nothing and random taps not measured |
| 4 | yes | same robot and dice before and after; table of clear rates |
| 5 | yes | causes table; rockets curve because they are homing rockets, and pay for it |
| 6 | no | weapons at 402x874, iPhone name; robot at 960 x 540; some grids over a minute |
| 7 | yes | fan named three times: other way (true angle), named right since; stopped after two rounds without a better mark |
| 8 | yes | faults first, NOT PASSED in the title |
| 9 | no | the example was not opened |
| 10 | does not apply | no new scene |
| 11 | does not apply | no new surfaces of the world |
| 12 | no | frost, wave and rings are plain light |
| 13 | does not apply | no references used |
| 14 | no | four pictures a second judged, nobody saw it move |
| 15 | yes | qa/guns-answer.cjs, 9 of 9 |

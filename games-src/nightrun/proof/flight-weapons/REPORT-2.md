# Weapons and pick-ups in the flight, round 2, 29 Dec: NOT PASSED
Pictures: r2-flight.jpg (the owner's picture, before, now), r2-weapons.jpg (16 weapons, level 1 and 10, 402x874), r2-laptop.jpg (1366x768), r2-first-sheet.jpg. Numbers: TABLE-2.md. All with `?look=new&street=new&sky=avenue&film=0&shot=1`.

## Faults first
1. **The look failed four times. Last judge 3 3 2 3, 7 was needed.** Judge 1: 5 5 4 5, judge 2: 5 4 5 5, judge 3: 3 3 2 3, judge 4: 3 3 2 3 (4 had the owner's new scale of 01:02 and a real game beside ours; 3 read the page that already had it). Ours was picked out as home made at once. Judges 1 and 2 are void by that scale.
2. **What the judges still name:** a hit has no weight and sits beside the wing, not on the hull; effects look drawn on top (ice, storm lines, sight of the rockets); blades, mines, well and flame cover my nose and the foe; enemy shots lie in my own line of fire; the same two nose shots under every weapon (dimmed, not gone); pick-ups are three shapes that explain nothing; shell and rockets are as yellow as the taxis.
3. **Judge 4 saw a broken build.** Two merges brought other surfaces with the numbers 6 and 7, so my guns were drawn as flat paint. Found after the judging by switching terms off one by one, repaired (numbers 26 to 29). **The repaired guns were seen by me only, by no judge;** I do not claim a better mark.
4. **Some levels are weaker than before**, because the steps are even now: blades 3, well 6, beat cannon 6, storm 6 (TABLE-2.md). FAN GUN and FROST gain almost nothing on a foe straight ahead (old measurement: 51 > 52 and 23.1 > 22.8 of the whole ship, level 1 > 10): their extra shots fly past it. Not in this job, not repaired.
5. **Old test weapon-test.js is red, before (9 lines) and after (11).** Six lines are the same in both: its own measuring gives the ship 500008 damage a second. The "clears stage 1" lines are others in each run (2 before, 5 after), its dice are not fixed; I did not prove that they are chance.
6. **Not checked:** a real phone, movement (stills only), sound by ear, speed on a phone, bosses, other ships, two weapons at once, the pick-ups alone (seen only in the flight pictures).

## The five points of the job
| point | state | proof |
|---|---|---|
| 1 my shots | each weapon has its own colour, length and glow, none red or pink; long bolts with a hot head instead of white figures. Judges: flame and the shell can still be taken for fire or foe | r2-flight.jpg, r2-weapons.jpg |
| 2 level seen without words | four strangers named the higher level in 16 of 16 pairs each, left and right shuffled, no words in the picture. Rail at rest only by the row of lamps on the wings (judges 1 to 4) | r2-weapons.jpg |
| 3 disc | breaks before my nose; flown past me in 20 s: 114 > 0 | TABLE-2.md |
| 4 power | eight weapons within 7 % of their card at levels 1, 3, 6, 10 (beat cannon and rail 10 % off at levels 4 and 5); 504 flights before and 504 after: cleared 93 > 93, 26 > 29, 22 > 28, 63 > 62 %, hits a minute the same | TABLE-2.md |
| 5 EMP | rule and picture not touched | - |

Also changed: TWIN GUN is now called FAN GUN (it shows six barrels). The stand of the pictures was changed between the rounds: one foe instead of two for the weapons of short reach, nearer foes for the lightning.

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design was NOT loaded |
| 2 | yes | the owner's picture stands first in r2-flight.jpg, same place and size; the thin pale shots were repaired first |
| 3 | yes | level seen in 16 of 16; no rule for doing nothing was touched; hits a minute unchanged, TABLE-2.md |
| 4 | yes | TABLE-2.md, same stand and dice before and after; the flat guns found by switching (point 3 above) |
| 5 | yes | power is changed in the rule (parts/enemies/scale.js `lk`), the disc in parts/qa-hooks/g.js, not in the picture |
| 6 | no | by code, 402x874, iPhone name; but the flights took up to 3 minutes and the 32 pictures were made again after each change |
| 7 | yes | stopped at 4 rounds; round 2 changed the guns' material, round 3 the way a bolt is drawn, not only numbers |
| 8 | yes | faults first, NOT PASSED in the title |
| 9 | yes | bolts and beam cannon of the space example read (its materials and guns.jpg), own code in film/avenue-arms.js |
| 10 | no | camera and size belong to other workers; outline of the guns, then light, then surface; the example lay beside ours for the judges, not in every sheet of mine |
| 11 | no | the twelve passes were not switched one by one for the weapons; table below says what is seen |
| 12 | no | guns have plates, seams and a slit of light; ice, storm lines and the crystals are still one colour without wear |
| 13 | yes | real games (F4, F5) were used only as the picture beside ours for judge 4 |
| 14 | no | judged from stills and pairs of moments, no strips of 8 pictures |
| 15 | no | each pick-up changes a number (RUN.md, round 1); not measured again, sound not heard |

## The twelve passes, on my weapons only
| pass | seen / not seen | where |
|---|---|---|
| 1 | seen | film curve of the street, not mine |
| 2 | seen | plates of the barrels, r2-laptop.jpg fan gun 10 |
| 3 | not seen | no bumps on guns, only drawn seams |
| 4 | not seen | one shine for all metal |
| 5 | not seen | no dark corner where a gun meets the wing |
| 6 | not seen | guns throw no shadow on the wing |
| 7 | not seen | ice lets no light through |
| 8 | not seen | not checked for my shots |
| 9 | does not apply | no water below the surface |
| 10 | seen | weak edge in the weapon's colour |
| 11 | not seen | my shots do not fade with distance |
| 12 | seen | bolts, slits, muzzle, r2-weapons.jpg |

## Next (for the coordinator)
Not a fifth round of numbers. One weapon only, the FAN GUN: real modelled guns with shadow on the wing, and hits that land on the foe's hull (that needs the foe worker's hull points). `games/` untouched, nothing published.

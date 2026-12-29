# HOARD-2 (29 Dec): test page renewed. NOT PASSED: two fresh judges give 3 and 3 on the scale for looks (last round 2, 3, 3)
1. **Look 3, unchanged by the scale.** Both name the same: smooth toy figures on real rock, no shadow that holds them to the floor, too many lit spaces, figures under panels on the laptop. "Card, portrait and board are one maker" went from 3 to 6; "real rock" 4. The rest is numbered in `OPEN.md`.
2. **Not all figures are new.** Modelled: the five heroes, the ten kinds of monster and Chief Skrit of the first box. The other villains and all later boxes are still paper. Worn things no longer show on the five heroes.
3. **Dearer.** Dearest picture in the robot games: 65 drawings and 397,000 triangles on the phone, 80 and 457,000 on the laptop; the budget in FILM-LOOK.md says 120,000. 14 MB of files, each figure about 0.9 MB, fetched when it comes. No real phone was tried.
4. **Two faults found and repaired:** the board went to sleep in the middle of a movement when one picture took over 0.7 s (viper lay on its back for good, phone size; could hit a real phone at the first picture); wounded monsters were split like paper, upper half black.
5. **Blank cards on the software machine:** pictures come late while the torches burn (laptop size up to 60 s, phone 18 s); cutting itself takes 2 to 3 s in all. Not measured on a real card.

Page: `games/test/hoardbreakers-new/`, the short link shows it; `?fig=0` shows the paper pictures again, `?real=0` all paper. The live game is not touched. How it is made: `blender/figures.py` (all by numbers after our own drawings), `make.py`, `pack.py`; rock: one CC0 scan, `scan/SOURCES.md`. New in the game: `src/scan2d.js`, `src/scan3d.js`; hooks in paper, fold3d, figures3d, real3d, cave3d, dungeon3d, act3d. If a picture file does not come, the old drawing stands in.

| judge | know what to do | tell apart | world makes sense | play on | scale | one maker | real rock |
|---|---|---|---|---|---|---|---|
| round 1 | 4 | 4 | 4 | 4 | 3 | 6 | 4 |
| round 2 | 5 | 4 | 4 | 5 | 3 | 6 | 4 |

Two judge rounds, not three: the hour was over. Tests: whole first games by robot on phone, first screen to the end, random moves lose (five of five), no page error, no missing file; movement test 10 of 10; drawing test (every picture of every box, old look): 18,253 pictures, all fine. Rules files unchanged, their tests not run again.

## PICTURES
- before-after-2.jpg | first turn, phone and laptop, before and after | board hovers over the ground; phone: upper third empty; every space lit
- r2-phone.jpg | title, crowd with the chief, loss | title and end scene are still quilted cloth; Anselm and the chief overlap, two hearts on one figure
- r2-laptop.jpg | a blow, late in the game | the die covers Anselm's staff; the chief stands under his own card; pink prisoner is flat; light spot on Anselm's face
- r2-lineup.jpg | all ten kinds of monster and two heroes at once | brute too dark, fiend's rim too hard, eyes are beads

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd: first part read; fun-game-design not read (no rule or play changed) |
| 2 | yes | the last report's first fault (smooth clay figures, square lumps) taken first, same turn: `before-after-2.jpg` |
| 3 | no | "always clear what next" gets 4 and 5; rules help untouched, OPEN 1 |
| 4 | yes | inside-out pieces counted (20 of 32 in the viper), triangles without colour 60 % to 0 % on the collar; ground no longer drawn twice (547,000 to 397,000) |
| 5 | yes | sleep repaired in the loop that decides it, black halves where the tearing is decided |
| 6 | yes | `round2.js`, `lineup.js`: 402x874, touch, iPhone name; most runs under a minute, phone game with three pictures up to 80 s on this machine |
| 7 | yes | other way than last round: modelled figures and a scan instead of lit drawings; stopped after two rounds with the same mark |
| 8 | yes | first line |
| 9 | no | the example's source was not opened; 18-code-only.md not read this time |
| 10 | no | outline and light first, then surfaces; the example's picture was not beside ours, only one real game's |
| 11 | no | `?pass=N` still works on rock and figures in the code, but the passes were not looked at one by one |
| 12 | no | title, bell, cart and prisoner are still flat paper |
| 13 | yes | one real game's picture shown to the judges only, outside the repo |
| 14 | no | movement is the old one on the new figures; no strips of 8 judged |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes (second judge; not switched one by one)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | weak: warm torches, cold cave |
| 2 noise | seen | stone, cloth, hide |
| 3 bumps | seen | rock, scales, fur collar |
| 4 rough and shiny apart | seen | weak: axe against cloth |
| 5 dark gaps | seen | weak: between beard strands, belt |
| 6 shadows | seen | weak: figures hardly throw one |
| 7 light through thin things | not seen | judge: missing |
| 8 mirror | not seen | judge: missing; wet hollows only shimmer |
| 9 light in the water | seen | weak: river |
| 10 cold edge | seen | weak, right side of the figures |
| 11 mist | seen | weak, behind the board |
| 12 glow of fire | seen | torches, staff, fiend's cracks |

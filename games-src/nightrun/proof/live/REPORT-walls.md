# Nightrun live, PART NR-WALLS: NOT PASSED as a look (last judge: street in play 5, surfaces from near 5, seeing foes and threats 3; 7 is needed)
The new street is playable: `?look=new&street=new&sky=live` (add `&film=0` for the finest step). Own ship, foes, shots, pick-ups, rules. Without the switch the old avenue stays, and no file of the street is loaded. Source files only; nothing was built into games/.
Pictures: `play-old-new.jpg` (left the old avenue; middle and right the new street in play, another run), `play-laptop.jpg`, `near-before.jpg` and `near-after.jpg`.

1. **Faults that stay, worst first.** Foes are small thin dark shapes far away; judges cannot say what threatens them (3 of 10, three judges). Wrecks look like flat black paper. The same bridge, towers and signs come back every 240 m. Awnings: "cloth, stiff". Reflections on the pavement fit no lamp one can see. All open lines word for word: `OPEN.md`.
   **Speed:** the new street is about 2.5 times as heavy as the old avenue: 365 against 145 ms a picture at the lightest step, drawn in software at 640x360. The game goes back to the classic look above 400 ms, so a weak device may never show the new street.
2. **Not measured:** no real phone, no graphics card, no frame rate, no person's hand. The three judges saw stills without the reference pictures beside them, so the scale's comparison of three was not made. The last repairs (darker bridge windows, sign pictures, softer road patches) came after the third judge: nobody independent has seen them.
3. **play-judge stays red** in every run, as in the old avenue: hulls over each other; stage 4 also first danger and warning time. These are rules of the flight, not of the street.

## The list
| fault | state | proof |
|---|---|---|
| 9 street playable behind `?sky=live` | ticked | pushed after 9 minutes; `qa/live-test.js`: one robot flight of stage 1 until the ship is lost (about 74 s of play) has the same score, foes and hull every 10 s and the same last step as in the old avenue |
| 1 fronts cannot be named from the ship | ticked for brick; the pale and dark fronts open | judge 1 "masonry, kind cannot tell" on the phone, judges 2 and 3 "brick" in all play pictures. Light that runs along the wall, brick courses |
| 2 bottom third of the road dark | ticked | darkest quarter of that part, 0 to 255: 48 -> 57 after the first repair; no judge names a dark road in play |
| 3 blur turns grain into streaks | ticked | judges 1 and 2 named it, judge 3 no longer. Cause: a second blur of the film pass lay over the first |
| 4 awnings look like wood | ticked | no judge says wood; "striped cloth", but "stiff": that word is open |
| 5 shutters flicker | ticked by judges, weak by number | "ribbed metal", blue and brown lines gone. Step between two eyes 4 cm apart, against the brightness: .126 -> .108 to .118 only; film grain is in it |
| 6 roof signs too flat | ticked | frame, bulbs, holders; no judge names it |
| 7 pale L gap at the doors | ticked | closed, near-before.jpg and near-after.jpg; no judge names it |
| 8 texture memory 224 MB, under 100 | ticked | surfaces: laptop 87 MB, phone 40 MB. ALL textures of the live game at 402x874, one point each: 98 MB (old avenue 45). A real phone has more points, so its picture buffers are larger; laptop total not measured |

## Numbers
At most 113 calls (limit 150) and 253,000 triangles (limit 300,000) at the four measured steps, 0 graphics errors, all four steps. The places in the baked light did not move: 12,414 pieces, same check sum before and after, so no new bake is needed.

## For others
`live/game.js` is the bridge, first script of the page. `live/traffic.js` holds the cars for game and test page. In the game there are no flying cars and no cables, because foes fly there; a foe behind a bridge is drawn in front of it on purpose, so that nothing hides a danger. `qa/live-near.js <folder>` takes the near pictures with numbers. `DPR=2` in play-judge gives sharper pictures.

## PICTURES
- play-old-new.jpg | old avenue, then new street, moving and in a fight | foes at the upper middle too small and dark; wreck like paper in the middle one
- play-laptop.jpg | laptop, wreck falling, four foes at the bridge | multiplier over the NOODLES sign, top left
- near-before.jpg | shutter, door, front, roof before | blue and brown lines, pale gap, awning like planks
- near-after.jpg | the same four places after | ghost letters behind ALL NIGHT; pavement reflection without a lamp; bin a plain box

## The 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | no | karpathy, ponytail, i-have-adhd read; fun-game-design not loaded, no rule of play was changed |
| 2 | yes | number 9 first, then the list from the top; same places before and after |
| 3 | no | "always clear what next" fails: seeing threats 3 of 10; the rules themselves are unchanged |
| 4 | yes | qa/live-near.js before and after; blur traced to the film pass |
| 5 | no | one trick on purpose: foes are drawn in front of bridges |
| 6 | yes | live-test.js under a minute, 402x874, touch, iPhone name |
| 7 | yes | shutters: numbers failed once, then slats by formula; awnings: shading failed, then real shape |
| 8 | yes | faults first, not passed |
| 9 | no | 18-code-only.md and the example not opened; the MATERIAL rule was followed |
| 10 | no | reference pictures not set beside ours in this round |
| 11 | no | the twelve passes were not switched again; table below says so |
| 12 | no | bin, shop goods and far towers are still plain |
| 13 | does not apply | no picture of a game used |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes
Not switched again in this round. "seen" is taken from REPORT-blender.md, the street before these repairs.
| pass | answer | proof |
|---|---|---|
| 1 | seen | REPORT-blender.md |
| 2 | seen | REPORT-blender.md |
| 3 | not seen | "not seen" there; the new light along the walls hangs on this pass, not switched |
| 4 | seen | REPORT-blender.md |
| 5 | seen | REPORT-blender.md |
| 6 | not seen | REPORT-blender.md |
| 7 | not seen | not built |
| 8 | seen | REPORT-blender.md |
| 9 | not seen | no water to look into |
| 10 | seen | REPORT-blender.md; in the game the ship has its own shader |
| 11 | seen | REPORT-blender.md |
| 12 | seen | REPORT-blender.md |

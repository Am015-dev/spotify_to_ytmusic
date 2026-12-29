# Open after NR-GUNS-2 (29 Dec): what | tried | next way
1. OPEN **The game is easy for everybody again since the 10 s events** (c492418c): the plain ship clears stage 7 in 77 % and stage 11 in 75 % of the flights, before that step 0 and 0 %. The strong ship clears 98 to 100 %, with my rule and without it | not mine, not touched | decide the wanted clear rate, then LULL and KEEP in `parts/weapons/guns.js` and WAY in `forms.js`
2. OPEN MINE LAYER: "no mine is visible, only a flash inside a thin oval ring" (judges 1 to 4) | larger, steel body, blinking light, ground circles removed | the thin ring comes from `G.rings` (boom in `g.js`), drawn by another file: switch it off for mine and shell; let the mine lie .4 s before it blasts
3. OPEN HOMING ROCKETS: "brackets read as a lock-on mark" (judge 4) | larger, white body, four fins | from behind one sees only the tail: two rockets that part to the sides and curve in
4. OPEN BEAT CANNON: "a plain dark ball, same violet as the well" (judges 1 to 4) | hot core, steel shell, warm lamp: the ball stayed violet both times, cause not found | find who draws the ball (`avenue-arms.js` case 'beat' switched off: is it still there?)
5. OPEN FAN GUN: "tiny and few, no fan shape" | 1.4 times as thick, grows with distance | more tracers, wider angle; touches the rule
6. OPEN BURST SHELL: "one or two yellow specks" | splinters larger, flash | 8 drawn splinters in all directions, not only those that count
7. OPEN BOUNCE DISC: no bounce seen | larger | trail with the bend; judge it in movement
8. OPEN RAIL SNIPER: thin, one picture of four | 2.4 times as thick | stays .5 s, recoil, shock at the foe
9. OPEN hits: "a small glow on a far, tiny foe with its own yellow lights", the foe hardly reacts | impacts 1.7 times as large | the foe must jerk and lose plates for every weapon, today only for the fan gun
10. OPEN shield is lines with corners, not glass; foes "flat orange cut-outs"; busy traffic brighter than the shots | nothing | NR-FOES, NR-LIVE
11. OPEN steps under 20 %: one garage level of a weapon (about 9 to 10 % by the formula), laser 1-3 against a gunship 18 %, mines 6-10 against a turret 0 % (against a gunship 30 %), rail 1-3 against a drone 0 %, Homing (17 % on two foes), Wingman Drone (17 % on a turret, 21 % on a drone)
12. OPEN Ricochet and Overdrive: worth not measured (they need an edge, a full gauge)
13. OPEN FLAME does not reach the back row, on purpose: strongest near by, one has to fly close. Nobody asked the owner
14. OPEN red before and after my work: `qa/volley-test.js` (also with `&guns=0`), `abil-test.js` 2 lines, `weapon-test.js` 6 lines of damage a second
15. OPEN not checked: real phone, movement, sound, laptop drawing, two weapons at once, Hard, doing nothing and random taps

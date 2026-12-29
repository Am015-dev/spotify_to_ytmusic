# Open after people round 8 (NR-MEN-6): the other men. Marks of the second judge: tell apart 4, next move 4, stand out 6, bodies 3, overall 4; needed 7
Ticked in round 8: gunmen lost in the street; bat man moves like the knife man; every weapon pointed at the camera and was not seen; grey, red and orange jackets on one kind; bat and pistol like a light tube.
A. **Colours "look tinted, painted" (both judges like the OLD cloth better, the new one is better to play).** Tried: less pure (.92 to .84 to .76). Next way: not the number: colour only on the jacket's worn parts (dirt, wet, seams in the map of each man, wear.py), trousers and boots stay.
B. **"Three reds are one kind; the long coat promises a boss."** They are one kind by the rules. Next way: a rule of his own for the coat, or give him the jacket's outline.
C. **Gunman waits with the pistol up: "not aiming at me", "off hand grips nothing".** Tried: pistol straight up (read as a blade), then slanted (pistol, SMG or club?). Next way: both hands closed on the grip (hands of the scan are one fixed fist), pistol half lowered with its side to the camera.
D. **Knife seen as a "pale sliver" while he walks, clear only when it goes up.** Judge 1 called the bright one pasted, judge 2 the dark one thin. Next way: broader blade, same darkness.
E. **Red line starts on the ground away from the feet and ends before or behind me; a struck gunman keeps his line and glows red; barrel and line do not agree.** Rules and marks of the street (fights.js, avenue-street.js), not touched here.
F. **"PUNCH HIM" while the bat man is half outside the right edge** (forced state, 2.2 m; not seen in play). Camera.
G. **Marker stands between two men or over the van.** It is laid out so that it covers nobody; pin it to the head.
H. **Red glow behind the head in the blow: "pasted".** Sprites of danger, avenue-street.js. Next way: only the eyes and the weapon.
I. **Wide stiff legs, same stance.** Next way: recorded standing (free licence), as the falls have now.
J. **Black and white specks round a struck man:** "broken pixels". Older than this round. Cause not looked for.
K. **A faint dark cloud on the dim sky behind a man who stands alone (12 s).** The price of 15; `AVST.flag=0` or `?flag=0` switches the darkening off.
L. **Boss:** worked out body slides up to 6 m to the houses while Kai goes on punching (dice 99, 162 to 164 s); the picture holds him near, so he jumps when he gets up. Found by number, not seen.
**Tools:** `film/scan/seen.js` (OUT=<folder> gives the picture of the same moment), `qa/men-states.cjs` (each man walking, winding up, striking), `film/scan/dye.py`.

# Shield man, hair, clothes: open after people round 7 (NR-MEN-5); words of three fresh judges; what was tried; the next way. Marks 4, needed 7
Ticked in round 7: .27 s stand before the blow (now .8 s); thrown .3 to 1.8 m across the road in the blow (now .05 to .11 m); hip up 8 cm (now 3 at most); wind-up that never played (its length was read as 0); shield man dragged 2.8 m after the thrown Kai and snapped back; Kai without any reaction on his guard; dark disc on the gunman's crown; plates and cloth one colour.
**Shield man**
1. **"Nearly the same pose" at 1.10 and 1.60 s, "he is waiting".** Tried: deep coil ("he kneels, is he hiding?", movement 2), standing coil with the weight behind (4). Next way: not the pose; let the coil still move until the blow (shield drawn back in the last .25 s), or a recorded clip of a shoulder charge.
2. **"He stands upright with the shield flat, holds up a window" at the contact (1.86).** Kai's guard answers in the same picture that opens him: he goes to s_open at once. Next way: hold the ram pose .08 s after a blocked blow before he is thrown open.
3. **Without the guard: Kai's arm and leg overlap the shield, "he seems to lunge into it".** He stands in his shooting stance when it lands. Next way: chest and head back in the FIRST picture (RAMK key 0, avenue-street.js), more distance at the contact.
4. **On his guard Kai "barely gives" though he is driven .9 m back.** Next way: knees and elbows bend in the first .1 s, one real catching step.
5. **Thrown open: "legs narrow and upright, a puppet".** Next way: one planted step back for s_open.
6. **Head lost in the red glow (1.74).** Next way: less red on helmet and visor while he drives.
7. **Shield "a clear pane with a thin wire frame"**, streaks and lighter rim did not settle it. Next way: rim twice as thick, pane with a second face behind it (thickness), in wear-guard.py.
8. **"Legs are smooth tubes, clay".** Next way: folds and straps in the normal map of his trousers.
9. **Hand on the rim** (old 3): up to 3.4 cm by number in the coil, fingers not closed further. Not touched.
10. **Foot shadows "weak, blurry".** A dark edge as the sole points is in for everybody; on the dark road nobody sees it. Next way: the boot lighter than the road, not the shadow darker.
**Hair, clothes**
11. **Hair 2: "black cap with a hard seam" (second gunman), "helmet with a cut hairline" (bat man, gunman).** The skull has the cards' colour now. Next way: map of their own (512) for the cards, loose strands at the hairline. Not done.
12. **Scarf 2: "stiff cape", "rigid cuff, neck gap below".** Simulated cloth is in (blind pair: slightly better, "invisible at game distance"). It is tied tightly, else it tore. Next way: longer cloth in two turns with a knot, thickness at the edge.
13. **Second gunman: scarf end glows pink in the lamp (48 s, near).** Next way: limit of brightness for red cloth.
14. **Bat man: collar "a plain tube".** Not touched.
15. DONE in round 8 (street darkened behind each foe, not the men lit more): see REPORT-people-8. Left under 25: man on the container 22, a struck man in lamp smoke 22.
**From before, not touched:** faces "waxy"; second gunman's near twin; white crumbs at outlines; gunman's second hand; dark blob at the shin.
**Tools:** `qa/ram-way.cjs` (way, stand, sideways, hip, feet, Kai, by number, 10 s), `qa/ram-shots.cjs` (pictures of the same run, two runs at once at most), `film/scan/ram-strip.js`. Gunman in the picture with the good robot: 20 to 23 s, 35 to 42 s, three at 48.4 s.
**Trap:** AVST.near under about 1.9 m of picture height cuts through the head.

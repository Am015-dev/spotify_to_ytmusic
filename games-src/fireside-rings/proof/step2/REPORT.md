# Fireside Rings, step 2: the table
1. Playable: Play starts the match (4 rounds, 8 discs each) against a regular of the inn. To 100, race to 9, short, pairs, the three inner-circle rules, five regulars, four levels and "Practise shots" are choices.
2. Laws (`tools/laws.js`): eye: laptop median 279 px, farthest 512; phone 143 and 215; no far jump. 34 waits, 0 without a verb line and a lit disc. Random flicks win 0 of 40 on Normal and on Easy.
   Law 2 is still open: no stranger has seen ten pictures (step 4). The shared measuring tool only taps, so this game measures itself with real pulls.
3. Level Fair: Fair beats Easy 154 of 200, Normal beats Fair 154 of 200 (`node sim.js ladder`). For that Easy shoots a little better than in step 1 and Normal a little worse; Hard beats Normal 196 of 200.
4. Three whole games by real drags, no page error, the numbers on the table equal the engine's after every shot: phone 402x724 3D, laptop 1366x768 3D, phone 402x670 drawn (`tools/game-test.js`). Rules tests 70 of 70.
5. 3D: at most 50 draw calls and 58,000 triangles; 0 draws at rest (`tools/rest.js`); one lazy file of 680 KB. All ways back to the drawn look pass (`scripts/look3d-ways.js`): no chip, no WebGL, file missing or late, context lost, too slow.
6. Found by the drags and repaired: far out on the start line a pull was read as a slide; the direction now counts from where the disc lies.
7. Pictures: 15 moments each at 402x724, 402x670, 2048x1085 and 1366x768. The tables were set up by games of the computer; every shot on them is a drag.
8. Beside Hoardbreakers and Crown City Smash (seen by me, not by a critic): room, people and board hold up; repaired: grey-looking blue discs, faces out of the picture, a mug under my points.
9. Not checked: a real finger, a real phone's speed (here a processor drew the pictures), the sound by ear, Safari. The flick's gain (`touch.js`) is a guess; the pull is what the tests used.
10. Not good yet: in pairs on the phone the two rivals at the sides show only their hand; the count covers the lower half of the board on the phone.
11. Free for step 3: `#slots` on the title for First game and Journey. No Hint, no Undo, by order.

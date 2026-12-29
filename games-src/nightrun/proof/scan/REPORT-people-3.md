# Part NR-MEN, people round 3, 29 Dec 02:54 to 04:21: NOT PASSED (four fresh hard judges, every mark 2 or 3 of 10, needed 7)
1. **Faults first.** All four judges picked ours at once as the home made one, so 3 is the ceiling. Worst in their words: faces are masks (2), the kick is a twitch (2 to 3), red gunmen are copies, clothes glow evenly, far feet without shadow. Word for word with the next way: `OPEN.md`. **No judge has seen the very last state** (middle kick, lighter orange, half the flash, light bodies near on the phone).
2. **A step back for the phone:** only Kai and the nearest standing foe are drawn with all points, the others with 1 400 to 1 600 triangles; before, all within 9 m. The fallen are left out of the mirror in the wet road.
3. **Red and not mine:** `qa/people-same-rules.js`: "cb is not a function" in the classic look. It passed at 03:19, fails since the merges after 03:22, also with my files taken out.
4. **My mistake, undone:** one comparison build wrote through a link into games/mainhattan-nightrun/live (11 files). Seen in git status, put back, never committed or pushed.

| fault | ticked / open | proof |
|---|---|---|
| 1 Kai a mannequin when he shoots | open | bent knees, foot back, pistol clear of the body, flash lights him and the road: people-3-shoot.jpg; judges 2 to 3: first an arm hinge, then too little, then a twitch; the middle value is unseen |
| 2 bat man a lump with a pale blob | ticked | scan with cap, jacket, spotted trousers; no judge named a lump or blob again, one called him "orange jacket, thug"; median +64 |
| 3 gunman and shield man at a glance, +25 | open | gunman median +32 (was +17), but only 6 of 9 at 25 or more; shield man median +23 (was +2), 2 of 6 |
| 4 feet weak on the ground | open | Kai has a dark place under each sole; judges still miss it under far foes |
| 5 faces do not move | ticked for moving, open for look | brows, lids, lips and jaw move by blow, aim and hurt: people-3-faces.jpg; one judge wrote "fixed open mouth"; mark for faces 2 |
| 6 under 260 000 triangles in every moment | ticked for the phone | two dice, 784 moments each over 130 s: most 254 545 and 255 991; a third 252 688 shortly before. First state of today: 417 414. Laptop most 388 129 at 03:19 (limit 600 000), not counted again |

**How +25 was measured:** the same moment with and without foes, head and shoulders where the head really is (before: where a standing head would be, so old and new numbers are not quite the same measure). Gunman, bat man and knife man in 14 moments before the last change of the pane; shield man in 6 moments after it. Knife man there only +24 in 3 moments, in the shield man's 6 moments +55. Kai's flash or lamps of cars behind a foe push it under 25.
**Made:** `wear.py` WHO has grunt, gunner, guard; `wear-gear.py` their gear; `wear-far.py` (Blender) a light body; `convert.py` packs two face movements into each point; `scan.js` moves the face, edge light, dirt; stance and kick in `avenue-street.js` and `avenue-street-cast.js`; the dark under the sole in `street-real-glsl.js`.
**Checks:** `film/scan/people-check.js` 4 of 4 on the final state (same dice, same street for 130 s with and without the scans). No real phone, no graphics card, no speed known. To load: 4.3 MB for five men (before 1.5 MB for two). games/ not touched by any commit of mine; nothing built or published there.
Sources: `film/scan/data/SOURCES.md` (library men MIT, gear ours).

## PICTURES
people-3-shoot.jpg | phone, one shot, four pictures .03 s apart | the kick lifts hood and pack, the legs hardly answer; front leg hidden behind the rear one
people-3-phone.jpg | phone, four moments: shield man and bat man, two gunmen, after a win twice | shield man hidden behind his pane (pane darker here than now); grey jacket of the left gunman looks torn; no foe in the last two
people-3-laptop.jpg | laptop, Kai fires at the shield at arm's length | pane burns out white (it is a little brighter still now); bat man's cap not readable
people-3-faces.jpg | Blender, three faces with effort, not the game | cap a plain dome, collar of the bat man juts out (repaired since)

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | first part of karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of play touched |
| 2 | yes | the owner's sheets of bat man, gunman and shield man looked at before the bodies were made; same street, same phone |
| 3 | no | seeing foes measured above, shield man still under the limit; random taps not tested, no rule changed |
| 4 | yes | triangles, seeing and rules measured before and after |
| 5 | yes | pale knees were a colour given in the wrong scale, white specks missing directions of points: both repaired at the cause |
| 6 | no | by code, phone 402x874 with the iPhone's name; the first picture of a page takes 40 to 55 s here, several runs over a minute |
| 7 | yes | kick: three ways, then OPEN.md names a recorded clip instead of a fourth number |
| 8 | yes | NOT PASSED in the title, faults in line 1 |
| 9 | no | 18-code-only.md not read again: people are scans since 02:05 |
| 10 | no | the reference stood beside ours for the judges only |
| 11 | no | passes not switched one by one again; table below from round 2, pass 10 changed since |
| 12 | no | shield man's plates still read as smooth plastic |
| 13 | yes | reference pictures outside the repository, only for the judges |
| 14 | no | steps recorded, but stance and kick are posed by numbers; judged by strips of 4, not 8 |
| 15 | does not apply | no button or pick-up touched |

Passes on the people, phone, 12 s (numbers of round 2, not measured again).

| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | 34.4 round Kai |
| 2 | seen | 2.2 round Kai |
| 3 | seen | 4.1 round Kai |
| 4 | seen | 5.9 round Kai |
| 5 | seen | 5.3; now also the dark under the soles |
| 6 | not seen | 0.4 round Kai |
| 7 | not seen | 0.1 round Kai |
| 8 | seen | 1.2 on him, 3.9 whole picture |
| 9 | not seen | 0.3 round Kai |
| 10 | not seen | 0.7 then; edge light made stronger, not measured again |
| 11 | seen | 4.5 round Kai |
| 12 | seen | 10.1 round Kai |

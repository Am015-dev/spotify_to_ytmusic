# Sands of Qamar in 3D, second round: the critic's points

The way out is the one the brief offered: **today's painted tile stays the ground**, with today's own ring, fading, sign and number. Only people, camels, tents, palms and palaces are 3D and stand between the painted land and the ring. The 3D tile plates, brown frames and toy buildings are gone. Still `?look=3d`, off by default.

| Critic's point | Now |
|---|---|
| 1. Which tile to lift | **Fixed.** Today's gold ring, 4 px instead of 3, drawn in front of the people. Tiles that cannot be lifted: today's pale land, and their people fade to half (today a quarter). |
| 2. Fading in the later steps | **Fixed.** Same rule in every step; only the tile you stand on and the next tiles keep their colour. |
| 3. The land | **Fixed.** The painted floors are back in full; no object stands in for them. |
| 4. Camels | **Fixed.** A new camel cut out of wood, all in the owner's colour, light line round it, on a plate with the owner's rim; never faded, as today. The model camel was a brown blur at 25 px and is no longer used on the board. |
| 5. Palms and palaces | **Fixed, one weak spot.** One large model on a light plate, never faded; two or more get today's plate with picture and number. Judged also on a made-up position with palms on every oasis. With a camel and people on the same phone tile part of the model is still covered. |
| 6. Rival's way as a false hint | **Fixed.** It is drawn in the rival's marking colour and is gone when I choose a tile. My own way stays gold. |
| 7. Gain sign over the kind | **Fixed.** It sits at the lower edge and covers feet, not the sign or number. |
| Missing on the journey map and in the result window | **Not done.** Outside this task (only the 3D files). |

**Kept:** the walking people and the arrows. The number for people of one colour now shows from three up; two stand side by side and can be seen.

**My own scores, not an audit** (today / 3D before / 3D now): readable 7 / 5 / 8; beautiful 8 / 6 / 8; feels like a game 7 / 7 / 8; clear next step 9 / 4 / 9; fits the style 8 / 6 / 8. A stranger has not judged it: the independent critic should look again before it is switched on.

**Pictures** (`round2/`, left to right: today, 3D before, 3D now; same saved position in each): phone 402x724 and laptop 2048x1085 at the critic's moments. The critic's exact game could not be found again (its seed is not written down), so these are the same moments of another game with all extras. `phone-four-players.jpg` is 3D now only. Film: `round2/sands-3d.mp4`, 28 seconds, one turn of mine and the rival's.

**Cost:** 20 to 28 draw calls (before 35 to 43 on the same positions) and 66,000 to 94,000 triangles in the positions measured; 81,500 with four players in round 5. The extreme table of the first report was not measured again. Download 28 KB, 12 KB packed (before 32 and 14).

**Tests:** a whole 2-player base game with 3D and without on phone and laptop, 36 turns each, 0 page errors, no covered tile, same board and score at the end (91:160). 82 taps on tiles and on who stays were real taps; the 79 other choices (bids, buying, ending) went through the page's own move function, with shortened waits. Missing file, no WebGL, lost context and leaving fall back to today's table; reduced motion is recognised. Today's look: all 10 pictures (5 moments, both sizes) have 0 different pixels before and after. guard.py ok.

**Hook lines:** none changed. Files: `src/board3d.js`, `src/people3d.js` and the built `games/sands-of-qamar/models/board3d.js`.

**Not good yet:** on the phone the people left behind on the tile I stand on are small; the camel is a flat cut-out. **Not tested:** a real phone (software drawing only), online play, a phone held sideways, 3 or 5 players beyond one picture of 4.

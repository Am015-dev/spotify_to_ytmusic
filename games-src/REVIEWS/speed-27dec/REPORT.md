# Speed of the 32 board games, 27 Dec (measured, nothing changed in the games)

**Do first:** move `rowArtInit()` in `perch-and-plume/src/table.js:107` to after the title shows. A test copy without it: title answers at 11.4 s instead of 18.2 / 21.3 s (one run).

## How it was measured
- Phone 402x724, processor slowed 4x, 4G (9 Mbit/s down, 150 ms), text gzipped as the live site does. Headless Chromium with a software graphics chip: 3D games look worse here than on a real phone.
- Two values "a / b" = two runs (the five worst, plus Stitchwise). Runs differ by up to about 3 s; treat small gaps as ties.
- Order: title time + first-move time + longest rival block.
- "Tap to first move" includes every screen tapped through ("Taps"), with about 0.6 s of script pause per extra tap. ≈ = no glowing target found, so the moment is when no button was left to tap.
- Longest block = longest long task during scripted play (mostly random legal taps). "Rival turns" = not within 400 ms after a tap, so it includes animation. ≤ = 5-minute figure that may include a page load after a restart. 3-minute re-runs replaced it for 18 games.
- Memory = renderer + graphics process after 5 minutes (JS heap in brackets). Desktop figure, so compare games, do not read it as phone memory.
- Weak play coverage (few taps or many restarts): Twin Thrones, Emberclimb, Ochre Horizon, Wildhaven, Onyx Atelier.
- Other workers republished games while this ran. Load times are mostly of builds at `f80b8405`; the blocking re-runs are of later builds.

## Table, worst first
| # | Game | Page KB (gzip / raw) | Loaded before title KB | Title answers, s | Tap to first move, s | Taps | Longest block, rival turns, ms | Longest block after own tap, ms | Memory MB (JS heap) |
|--|--|--|--|--|--|--|--|--|--|
| 1 | perch-and-plume | 483 / 1532 | 483 | 18.2 / 21.3 | 4.7 / 6.8 | 2 | 205 | 253 | 586 (10) |
| 2 | hollowbough | 2695 / 4716 | 4082 | 4.7 / 5.2 | 8.1 / 5.8 | 3 | 1177 | 1362 | 523 (9) |
| 3 | crown-city-smash | 864 / 2519 | 2685 | 7.6 / 7.9 | 4.4 / 4.0 ≈ | 3 | 242 | 254 | 815 (13) |
| 4 | gloamwar | 1596 / 3667 | 1596 | 4.4 / 4.8 | 5.4 / 6.8 ≈ | 2 | 917 | 934 | 709 (7) |
| 5 | doorkick-dungeon | 1984 / 3664 | 2753 | 3.2 / 3.2 | 7.6 / 5.1 ≈ | 6 | 628 | 579 | 520 (7) |
| 6 | nebula-aces | 1042 / 3027 | 1921 | 5.5 | 4.2 ≈ | 2 | 359 | 615 | 713 (14) |
| 7 | stitchwise | 324 / 916 | 324 | 6.0 / 6.0 | 4.1 / 3.7 | 3 | 102 | 129 | 430 (3) |
| 8 | thornbound | 1856 / 3420 | 3058 | 3.2 | 4.6 | 2 | 618 | 532 | 597 (8) |
| 9 | sunglaze | 874 / 2178 | 1622 | 2.3 | 5.3 | 1 | ≤250 | 184 | 516 (6) |
| 10 | rampart-and-vine | 771 / 2437 | 1017 | 1.7 | 1.8 | 2 | 3874 | 4572 | 702 (10) |
| 11 | wildhaven | 589 / 1859 | 589 | 1.3 | 4.9 ≈ | 2 | 929 | 796 | 370 (3) |
| 12 | lantern-dive | 932 / 2439 | 1525 | 2.6 | 3.3 | 3 | 357 | 248 | 801 (11) |
| 13 | wickdeep | 2052 / 3675 | 2052 | 3.5 | 1.9 ≈ | 3 | 83 | 179 | 409 (5) |
| 14 | vale-of-banners | 331 / 979 | 795 | 0.7 | 4.2 ≈ | 1 | ≤104 | 223 | 357 (2) |
| 15 | short-fuse | 1444 / 3113 | 2718 | 3.2 | 1.5 | 2 | 171 | 200 | 627 (7) |
| 16 | final-approach | 1359 / 2962 | 1685 | 2.9 | 1.2 ≈ | 1 | 589 | 420 | 526 (8) |
| 17 | vinegrave | 477 / 1415 | 477 | 2.0 | 2.6 | 3 | 120 | 274 | 383 (6) |
| 18 | wildmark | 333 / 984 | 1094 | 0.8 | 3.6 ≈ | 2 | ≤98 | 208 | 334 (2) |
| 19 | cauldron-fair | 1217 / 2860 | 1780 | 2.4 | 2.0 ≈ | 2 | none seen | 90 | 465 (8) |
| 20 | hoardbreakers | 644 / 1837 | 644 | 2.5 | 1.2 | 1 | 530 | 453 | 780 (6) |
| 21 | onyx-atelier | 314 / 800 | 314 | 1.5 | 2.4 | 2 | ≤227 | 411 | 340 (2) |
| 22 | shipwreck-isle | 911 / 2179 | 1078 | 2.3 | 1.6 | 2 | ≤145 | 133 | 541 (5) |
| 23 | kaiten-kitchen | 1413 / 2999 | 1968 | 2.5 | 1.4 ≈ | 1 | 102 | 141 | 537 (7) |
| 24 | tidewake | 843 / 2201 | 1243 | 1.5 | 2.3 ≈ | 3 | ≤125 | 164 | 535 (5) |
| 25 | redline-rally | 334 / 909 | 334 | 2.2 | 1.6 ≈ | 1 | 120 | 110 | 550 (4) |
| 26 | sands-of-qamar | 567 / 1610 | 1172 | 2.0 | 1.0 ≈ | 1 | ≤132 | 316 | 463 (5) |
| 27 | via-tessera | 366 / 961 | 366 | 2.2 | 0.8 | 1 | none seen | 80 | 355 (3) |
| 28 | ochre-horizon | 396 / 1146 | 396 | 0.9 | 1.4 ≈ | 2 | ≤76 | 267 | 344 (3) |
| 29 | meadowfold | 317 / 856 | 317 | 0.9 | 0.6 | 1 | 383 | 249 | 346 (3) |
| 30 | eternal-decks | 355 / 914 | 958 | 1.2 | 0.4 | 1 | ≤121 | 139 | 333 (2) |
| 31 | twin-thrones | 337 / 1019 | 522 | 1.0 | 0.6 ≈ | 1 | ≤66 | 125 | 384 (2) |
| 32 | emberclimb | 370 / 1123 | 562 | 0.8 | 0.5 ≈ | 1 | none seen | 96 | 423 (3) |

## Ten worst: cause and smallest fix
Paths are under `games-src/`. "Measured" = a profile, trace or test copy showed it. "Guess" = read from sizes or code only. 4G moves about 1.1 MB per second.

1. **Perch & Plume** (measured): `perch-and-plume/src/table.js:107` `rowArtInit` draws three 1700 px landscapes and encodes them before the title. Fix: run it after the title, or ship three picture files. Even without it one 5.4 s block remains, cause not found (guess: drawing the SVG title art; the page also holds 56,000 elements during play).
2. **Hollowbough**: 4 MB before the title; 206 pictures are inside the page (2.8 of 4.7 MB). Fix: move them to `media/` files loaded when first shown (`hollowbough/game/build.py:14`). Blocks in play (measured as top game code, not proven to be the single 1.2 s one): `shell/gx-scenario-tutor.js:47` `qCheck`, re-run every 700 ms (`hollowbough/game/src/lessons.js:137` `recheck`), and `hollowbough/game/src/ui11.js:122` `hlpMarks`. Fix: re-check only on resize and screen change.
3. **Crown City Smash** (measured): the graphics read-back was 4.3 s of 7.1 s in an unslowed trace; `kot/three3d.js:752` draws 3D monster portraits and encodes them. Fix: ship the portraits as pictures, or draw them after the title, one per frame.
4. **Basileia** (measured): `gloamwar/src/paper.js:81` `run` paints the art in the phone and reads the canvas back every few shapes. This is the first-move wait and the 0.9 s blocks. Fix: ship the painted pictures as files; if not, paint only the first screen's pictures first.
5. **Doorkick Dungeon** (guess): 2.75 MB before the title, 1.6 MB of the page is pictures inside it (`munch/build.py:12`): move to files. First move takes 6 taps through intro screens: merge them. `munch/gfx.js:47` also encodes backgrounds on the phone (seen in the profile, small).
6. **Nebula Aces** (measured): graphics read-back 2.1 s of 4.7 s unslowed; `xw/three3d.js:558` `portrait` renders dice and ships to pictures. Fix: ship them as pictures, or draw after the title.
7. **Stitchwise** (measured): `stitchwise/src/cloth.js` `finish`, `thread` and `toUrl` (line 223, `toDataURL`) paint all the cloth in the phone. Fix: use `toBlob` and paint only what the screen shows; or ship the textures as files.
8. **Thornbound Throne** (guess): 3 MB before the title, 1.5 MB of it art inside the page (`thornbound/game/build.py:12`), decoded again at start. Fix: move to files. Its 0.6 s blocks: not traced.
9. **Sunglaze** (guess): 5.3 s after one tap. The top game code in that stretch is the 3D sprite bake, `shell/gx-glbsprite.js:30`. Fix: ship the plate and tile sprites as pictures.
10. **Rampart & Vine** (measured): the worst freeze of all, 3.9 to 4.6 s. `carc/game/src/models3d.js:19` `m3Bake` renders every follower in every colour with `toDataURL` in one go, again when the full models arrive. Fix: one sprite per frame with `toBlob`; this is the smallest fix on the list after Perch.

Next in line: **Wildhaven**, 0.9 s blocks; profile points at forced layout through `narrow()` in `wildhaven/src/table.js:40`.

## Run it again
`node measure.js load <game>...` and `node measure.js play <game>...` in this folder (after `npm install` in `games-src`).

# HUD scorecard (live site, measured, not edited)

Measured 2026-12-01T05:57Z. Phone 402x874 touch with safe-area 62/34; PC 1366x768 mouse. Three screens per size: start, first in-game screen after Play (+ tutorial dismiss), one more tap.
Score = (overlaps phone+pc)*3 + small text + tiny targets + top band px/20 + clutter (max container panels with text). Higher = sloppier.

| slug | overlaps phone/pc | band top px | small text | tiny targets | scroll | errors | clutter | score | notes |
|---|---|---|---|---|---|---|---|---|---|
| tidewake | 56/0 | 0 | 0 | 202 | - | 0 | 6 | 376 | div.opip.pickable"1L" x div.opip.pickable"1R" 6x22 |
| lantern-dive | 0/12 | 179 | 0 | 0 | - | 0 | 32 | 77 | button.lcell"25. The Ligh" x button.sbtn.big"Lessons" 154x11 |
| hollowbough | 18/1 | 13 | 0 | 0 | - | 0 | 7 | 64.7 | button.tile.t-basic"Berry Patch1" x button.tile.t-basic"Dewberry Noo" 12x84 |
| doorkick-dungeon | 0/3 | 624 | 4 | 0 | - | 0 | 5 | 49.2 | button.card.door"Halflingrace" x button.card.door"ThiefclassBa" 4x135 |
| gloamwar | 0/0 | 692 | 0 | 0 | - | 0 | 6 | 40.6 | - |
| nebula-aces | 0/0 | 297 | 15 | 0 | - | 0 | 7 | 36.9 | phone: NO play button; tapped target / pc: NO play button; tapped target |
| twin-thrones | 0/0 | 218 | 0 | 8 | - | 0 | 12 | 30.9 | - |
| vinegrave | 0/0 | 454 | 0 | 0 | - | 0 | 6 | 28.7 | - |
| onyx-atelier | 0/0 | 127 | 0 | 12 | - | 0 | 7 | 25.4 | - |
| ochre-horizon | 4/0 | 0 | 0 | 0 | - | 0 | 11 | 23 | button.cpc.pickable"Moonrise Boa" x button#mCorpGo.btn.pickable"ConfirmOpen " 344x50 |
| rampart-and-vine | 0/0 | 273 | 0 | 0 | - | 0 | 8 | 21.7 | - |
| redline-rally | 0/0 | 251 | 0 | 0 | - | 0 | 9 | 21.6 | - |
| vale-of-banners | 0/0 | 278 | 0 | 0 | - | 0 | 6 | 19.9 | - |
| via-tessera | 0/0 | 236 | 0 | 0 | - | 0 | 8 | 19.8 | - |
| meadowfold | 0/0 | 270 | 0 | 0 | - | 0 | 6 | 19.5 | - |
| crown-city-smash | 0/0 | 288 | 0 | 0 | - | 0 | 5 | 19.4 | - |
| sunglaze | 3/0 | 0 | 0 | 0 | - | 0 | 10 | 19 | span.bf-pl"Middle" x i.bf-t"" 9x18 |
| shipwreck-isle | 0/0 | 267 | 0 | 0 | - | 0 | 5 | 18.4 | - |
| sands-of-qamar | 0/0 | 254 | 0 | 0 | - | 0 | 5 | 17.7 | - |
| stitchwise | 0/0 | 184 | 0 | 0 | - | 0 | 5 | 14.2 | - |
| kaiten-kitchen | 0/0 | 162 | 0 | 0 | - | 0 | 5 | 13.1 | - |
| perch-and-plume | 0/0 | 30 | 0 | 0 | - | 0 | 10 | 11.5 | - |
| wildmark | 0/0 | 8 | 0 | 0 | - | 0 | 8 | 8.4 | phone: NO play button; tapped target / pc: NO play button; tapped target |
| short-fuse | 0/0 | 0 | 0 | 0 | - | 0 | 8 | 8 | - |
| wickdeep | 0/0 | 0 | 0 | 0 | - | 0 | 6 | 6 | - |
| emberclimb | 0/0 | 18 | 0 | 0 | - | 0 | 5 | 5.9 | - |
| cauldron-fair | 0/0 | 29 | 0 | 0 | - | 0 | 4 | 5.5 | - |
| final-approach | 0/0 | 3 | 0 | 0 | - | 0 | 5 | 5.2 | phone: NO play button; tapped target / pc: NO play button; tapped target |
| thornbound | 0/0 | 0 | 0 | 0 | - | 0 | 5 | 5 | - |

- Games with 0 overlaps on all 6 screens: 23 of 29.
- Six worst: tidewake 376, lantern-dive 77, hollowbough 64.7, doorkick-dungeon 49.2, gloamwar 40.6, nebula-aces 36.9.
- Already clean (0 overlaps on all screens, lowest score first; "clean" here means overlap-free only): thornbound, final-approach, cauldron-fair, emberclimb, wickdeep, short-fuse, wildmark, perch-and-plume, kaiten-kitchen, stitchwise, sands-of-qamar, shipwreck-isle, crown-city-smash, meadowfold, via-tessera, vale-of-banners, redline-rally, rampart-and-vine, onyx-atelier, vinegrave, twin-thrones, nebula-aces, gloamwar.
Notes on the measure: "band top px" is 0 for games whose first element sits under the phone safe area; big values (gloamwar 692, doorkick-dungeon 624, vinegrave 454) are mostly art or a start-card with content pushed down, not overlap. "tiny targets" on tidewake (202) are board cells, not a layout bug. "NO play button" means the start screen had no Play-like label; the scorecard tapped the biggest target instead. Tutorial dismiss did not register on tidewake (its "Got it" card is still on the in-game shot).

## Screenshot reads (6 worst, phone or PC shot)

- tidewake (phone, in-game): tutorial card "Got it" still covers the board, and the bottom 60% of the screen is empty below a small bar.
- lantern-dive (PC, in-game): the "Set up the dive" grid runs into a full-width gold "Lessons" bar that cuts the last row of cards, and the start buttons are squeezed to the bottom edge.
- hollowbough (phone, in-game): the bottom action bar and the hand cards overlap the board tiles, and the "Mixed Glade" label is covered by the worker marker.
- doorkick-dungeon (phone, start): clean art, but the title card and two buttons are jammed against the bottom edge with no gap.
- gloamwar (phone, in-game): the info chips and the "?" and menu buttons sit on top of the map, and the turn banner overlaps the Shieldkeep label.
- nebula-aces (PC, start card): the start modal is a tall card with four stacked buttons and an empty stretched "More options" bar, so it reads as a form, not a game screen.

Screenshots: /tmp/sc/<slug>-<phone|pc>-<start|ingame|tap2>.png. Raw JSON: /tmp/sc/results.json.

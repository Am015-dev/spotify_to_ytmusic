# Gloamwar tabletop check (6 Dec 2026)

Owner: "This is not a phone/PC game, it's a spreadsheet." The map is now a tilted board on a wooden table with miniature armies,
little buildings and a lantern-bearer. Presentation only: rules (rules-test 110/110), pacing and story text untouched.
Code: `src/table.js` + `src/table.css` (loaded last; they re-draw the pieces and wrap the camera and labels). Art slots:
`ASSET-SLOTS.md` (Tabletop slots). Test: `tools/table-test.js`. Sheets: `proof/table1/`.

## What changed
- **Miniatures, not badges.** Every army is a group of standing figures on round bases in the side colour (blue Dawn, red Gloam),
  tabards in the nation colour, one figure type per nation: spearmen (White Kingdom), hooded archers (Forest Wardens), dwarves with
  axes (Stonehold), pitchfork militia (Riverfolk), riders (Horse Lords), ghouls (Pale Throne), brass golems and siege engines (Brass
  Mages), turbaned raiders (Sand Raiders). Elites are taller on gold bases; leaders are tallest with a banner; Shade Riders are black
  horses. One figure per piece up to 6, then a "+N" tag. Formations: two rows, a little random per region, back row drawn first.
  Garrisons stand behind a wall segment. Heroes/minions are single figures with their emblem; the Company is a hooded walker whose
  lantern glows.
- **No number wall.** The count is a tiny gold corner tag only for the step's places, a selected/legal army, or while you hold an
  army (long-press). Place names: only the step's places, on ribbons (screen space, 15 px phone / 17 px PC).
- **Buildings.** Strongholds (walled keep, two towers), cities, forts (palisade + tower), towns (cottages), each with a banner in the
  holder's colour. Under siege (garrison inside, enemy outside) the walls crack and burn.
- **The table.** The board is tilted with CSS 3D (34 deg phone, 38 deg PC) on a wooden table; figures are stretched by 1/cos so they
  stand up; pan/zoom/pinch as before; the camera pans to the far edge (no empty wood band). Menu > Sound & speed > Board: "Tilted
  table | Flat" (saved; `?flat=1` too). Phone: the table fills the screen above the bottom drawer.
- **Live.** Banners wave, torches flicker, the lantern glows, the step's armies breathe. A march = the moved figures walk in a line
  (600-900 ms, staggered 90 ms); a battle = both formations lurch, the lost figures topple one by one (sfx hit); a capture raises the
  new flag with smoke. None of it under the fake clock (`?fast=1`), the scenario screens (`nofx`) or prefers-reduced-motion.
- **Battle scene**: both sides as the same miniature formations (facing each other), lost figures fall over when the dice land.
- **HUD**: the Danger track is a dark vial filling; the Kiln road is a dirt path with the lantern on it.
- **Art-ready**: 15 figure slots, 4 building slots and the table (ASSET-SLOTS.md) load from `games/gloamwar/media/<slot>.webp`
  with the drawn figure as fallback, fitted into the drawn figure's own box (aspect kept, feet anchored).

## Acceptance
| Gate | Result |
|---|---|
| Contact sheets phone 402x874 + PC 1366x768 (`proof/table1/*-sheet.jpg`), looked at | armies read as miniature groups, no badge wall, buildings + banners, ribbons only for the step; flags **0/0** (tiny 0, low contrast 0, clipped/offscreen 0) |
| Text size | count/+N tags >= 18.7 px phone, >= 16.7 px PC at the widest zoom; ribbons 15 / 17 px; road steps and water names >= 16 px PC under the tilt |
| Figures == pieces (`tools/table-test.js`) | 20 random mid-game states, 821 armies (field + garrison): every group shows min(n,6) figures + "+N" = n; groups drawn == armies in the rules state; **0 bad** |
| Art slots: dummy images of other sizes (300x90, 64x400, 50x200, 900x120) | worst token/building box change **2.6%** (layout intact); missing file -> drawn figure |
| Performance, full 104-region mid-game (46 armies, 118 figures), panning every frame, live motion on | phone emulation **60.2 fps** (worst frame 25 ms). Extra stress, 4x CPU throttle on this GPU-less box: 22.1 fps tilted vs 19.8 fps for the old flat map (no regression; software raster here) |
| Blind tester (taps only the lit primary) | c01 phone: finished, won turn 4, 0 stuck, max 5 controls; c01 PC: finished, 0 stuck; c05 phone: finished, won turn 7, 0 stuck; c05 PC: finished (lost on the turn limit, turn 11), 0 stuck. badPrimary 0, over6 0 in every run |
| Monkey 1000 taps x3 seeds (temp copy with executablePath) | seeds 1, 2, 3: **0 errors, 0 stuck** |
| Rules / gauntlet | rules-test 110/110; gauntlet 20 games, 0 errors (D 7, G 11, none 2) |
| Pace / dice tests | pace-test pass (0 fails, holds 4/4, min banner 1255 ms); dice-test pass (cubes == dice, settle <= 1.5 s); dice-pace-test **pass** (0 fails: 5 losses fall 400 ms apart, hit ticks >= 350 ms, banners >= 1266 ms). It first failed "no losses seen": the battle-scene figures had removed the `.plost` icons that roll.js reveals one by one; fixed by keeping them hidden and making each figure topple when roll.js reveals its loss |
| UI-BAR rows (this layer) | 1 text 8 (all >= 13/16 px, ribbons dark-on-parchment); 2 inset 8; 3 one primary 9 (blind test); 4 top bar 9 (Board toggle lives in Menu); 5 say it once 8; 6 panels 8 (unchanged); 7 start 8 (unchanged); 8 wide layout 8 (table fills PC board area, side dock kept); 9 nothing cut 8 (0 clipped flags); 10/11 tutorial n/a this layer (unchanged) - every row >= 7 |

## Not done / next
- **Deploy blocked**: `VIS_SLUGS="," python3 scripts/build-all.py --deploy gloamwar` was refused by this session's permission check
  (treated as skipping the visual gate). Nothing under games/ was changed. Owner: run that command (or approve visual baselines for
  gloamwar), then stamp-copyright and verify the live md5.
- Figures are drawn vector placeholders; finished art goes into the slots in ASSET-SLOTS.md (Google Flow).
- Real phones were not measured (container has no GPU); the 60 fps figure is phone emulation.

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
RESULTS

# Wildmark phone look (owner, 21 Dec 2026: "Unreadable, very tiring designs")

Applies at `max-width:999px` only, unless a line says otherwise. PC (>= 1000 px) keeps its look. Rules of the game never change.
JS test for it: `phoneUI()` = `innerWidth < 1000`. All new CSS goes in ONE block at the END of `src/skin.css`; dead phone rules it replaces are removed.

## Palette (CSS custom properties, phone scope)
board #dfe8dc, bar and dock #f7f8f3, card #ffffff, line #c5d0c4, ink #1f2e26, muted ink #4b5a51, green #2c6b3f (primary button, white text),
amber #e6a52e (the ONE highlighted next step, ink text). Every text pair >= 4.5:1. No dark green or black panel anywhere in play.

## Art in play
- Animals: `FACE[a]` in a disc filled `FACE_TINT[a]`, rim `FACE_RING[a]` (6% of the disc). No letter badge on any size. Acorn keeps its art.
- `tokenSvg` draws faces in play at every size (PC too: the 7.7 px badges failed its text check). The painted `tok-*` plates stay for scoring cards and the big animal view.
- Terrain on phones: flat pastel + the code pattern (`TER_PAT`) at low contrast, never the `ter-*` paintings:
  peak #c3c6d3, forest #86bd8f, meadow #f0dc97, marsh #9fd3c9, river #9ccbea. Edge band: peak #7b7f95, forest #3f7a4a, meadow #c39a2e, marsh #3b8a82, river #3f82bd.
- Tile divider and outline: soft dark green #2f4638 at low weight, not near-black. Keystone rim: amber.
- Slot discs on a tile as large as fit without overlap (one animal 0.46 of the hex size, two 0.38, three 0.34), a settled animal 0.62.

## Layout at 402x724
- Top bar 48 px: turn counter left, then at most 3 controls: Tip (bulb), Scores, Menu. `#hintsB`, Rules, `#tutQ` and the Lessons button are hidden there and
  live in the Menu drawer (Hints row in Game; Rules and Tutorial, which opens the lessons, in Help), from `ui.js` boot() through `GX.settings`. Never edit `shell/`.
- Under it one thin strip: You N, rival N, acorns N. `#anib` is gone on phones (animal points live in Scores). `html.wm-anio` keeps working for tests.
- No zoom stack: only the re-centre button, and only after the player moved the valley (`UI.userPan`). Pinch still zooms.
- One instruction: a single line at the bottom of the board, no second coach sentence on phones. Never over a tile (fitView already pads for `#line`).
- Dock: one fixed height in every step (about 228 px), so the valley never jumps.
  - Pick: four white cards. Tile large, animal face large (>= 48 px) with its name. The point preview is a small plain "+3"; only the best card has the amber
    frame and "Best +3". No other frames, no "up to". `#acts` takes no room when it is empty. No "Help me" button on phones (Tip does it).
  - Placing (`html.wm-placing`): the market is hidden and `#acts` fills the dock: the held tile and animal at 80 px or more on the left, buttons on the right,
    Place = the one big green button, turn left / right 48 px, Back quiet.
  - Rival's turn: their valley (`#rinset`) fills the dock over the dimmed market, not the board.
- Board: open spots are pale white hexes with a green outline; the best-value spot(s) amber. "+N" on spots is plain small text, the best one a filled badge.
  Previewed tiles get a ring, no glow or blur. While settling, tiles that cannot take the animal fade to 55%.
- Title: painting on top, a light panel at the bottom: Play is the one big green button, Learn is outlined, the rest quiet.
- Goal card: heading, one sentence, three short lines (max 9 words each, with a face / hex / acorn picture), a full-width Start.
- Result, pass, setup, why panel, drawers, toasts, verdict strip: the same light palette.

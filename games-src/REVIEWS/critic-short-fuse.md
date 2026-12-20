# Short Fuse critic (G3 vision, 2026-12-20, build of origin efc4d3bb + media/ from games/short-fuse)
Shots at 2048x1146 and 390x763: title, job card, setup board, decision (tap wire, "Twin Probe"/cancel row), mid-turn, help card, end card.
Scores: layout 7, legibility 7, clarity of state 7, feel 8, phone 7. No HIGH. Pass bar met (every row >= 7, no HIGH); 4 MED to fix before the next polish.

## Defects
- MED phone title (390): the crew chip "5" ends at x=374 while the panel ends at ~370, so it pokes out (UI-BAR 9). Fix: `.st-set` row `flex-wrap:wrap; gap:8px`, chips `min-width:0; flex:1 1 0` (or 44px chips).
- MED phone title: the "Normal" label overflows its blue chip (text wider than the chip). Fix: give the selected chip `padding:0 10px; min-width:max-content` instead of a fixed inner box.
- MED title (both sizes): the third top-bar button (hint bulb) renders as an empty box with no icon when there is no board. Fix: hide it on the title, or draw the bulb icon in the title state.
- MED board (both sizes): the instruction is said twice, "Say 1: tap the crew wire that matches." in the olive strip and "Now tap the crew wire that matches." under it (UI-BAR 5). Fix: drop the olive strip text, or the line beneath; keep one (<= 8 words).
- LOW phone board: Stand 2 sits flush on the bottom edge (tiles end ~y=759 of 763) and the "Twin Probe"/x buttons next to the "You" chip are ~12px text. Fix: 12px bottom inset for #mine and 13px on those two buttons.
- LOW phone title: no hierarchy gap between the blurb card (dark) and Play; fine, but the crew panel is dense. No action.
- LOW pc (2048): title column is ~1000px centred (art fills the field, so acceptable); the end card is 650px wide and 590px tall; the crew panels have ~100px of empty band above and below the wire rows. Fix if time: crew wire height x1.2 on >= 1800px.
- LOW lesson: the help card is a centred modal over the board (readable, 16px+ ink on cream, Back/Next/dots clear) but is not next to a target (UI-BAR 10). I did not catch a pointer-tip bubble in sf-board with tips on, so that part is unverified.

## Good
- Painted table, rope fuse and 24-wire counter read at once; seat panels, crew wires named Teal/Plum and the Go contrast now fill 2048 (no dead 50% bands).
- Phone decision moment: all options (wire row, Twin Probe, cancel) fully visible; glowing wires make the legal taps obvious.
- End card: art, DEFUSED!, per-lesson chips, 3 buttons with one primary; legible at both sizes.
- No page errors across all runs; a full game (15 steps) reached Defused at both sizes.

## Caveat
The staged build has no media/ folder (the build writes only index.html), so art 404s unless copied; I copied games/short-fuse/media and music into the staging dir. The deploy path should do the same.

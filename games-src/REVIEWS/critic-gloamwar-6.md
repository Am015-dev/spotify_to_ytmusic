# G3 vision critic, pass 6: gloamwar (staging build after aca4d5d5, not deployed)
Shots: title at 2048x1146 and 390x763; ?scn=gw-table (turn start, dice rolled, actions list), gw-card (a hand card lifted), gw-company (relic walk) at both sizes. No page errors. PNGs omitted.
Caveat: the scenarios show a lifted card, but no hand row was visible on either size in any shot; the hand strip itself is UNCHECKED. A plain "Play" click flow was not reachable (title only has Start/Chapters/?), so no free-play shots.

## Critique-5 defects
- D1 desktop board narrow portrait frame: PARTLY FIXED. Board is now ~900px of 2048 (44%), centred between two columns; still a portrait slab, not the hero.
- D2 empty side slabs: PARTLY FIXED. gw-table is full. But gw-company (relic walk) leaves the whole right column below the one line (~900px) as bare wood, and the left "Your dice faces" card has ~100px gaps between rows and 150px empty below the header. NOT FIXED in that state.
- M1 six-paragraph cheat sheet: NOT FIXED on desktop. "How a turn goes" is still shown in gw-table (it vanishes in the relic-walk state, so it's inconsistent).
- M2 14-line log: FIXED. Left column shows "Last events" with 3 lines and a "more" button.
- M3 step told 3 times: PARTLY FIXED. Desktop: step strip + "Your turn: 4 of 4 dice left" (fine). Phone: pill ("Actions") + banner, no chip; OK.
- N4 phone instruction far from hero: FIXED. The line is now a banner directly under the top HUD ("Your turn: 4 of 4 dice left", "Tap the relic to walk, or a city to rest"), close to the map.
- N5 step strip floats like a popup: FIXED on desktop (now a bar under the buttons). Phone is a compact pill.
- Title phone clipping: FIXED. Flags, volcano and title all fit at 390; desktop title is clean and the art is unclipped.
- N1 phone tray low contrast: NOT FIXED. "Your dice come back here" is pale pink on maroon, ~13px+, readable but low-contrast; and it is a 60px-tall empty bar.
- M4 undo icon dim: NOT FIXED (still lower contrast than the other three icons).
- M5 phone HUD labels: PARTLY FIXED. "CORRUPT 0/12" is cleaner but still tight and only ~13px.
- M6 map not the hero on wide: PARTLY FIXED (see D1).
- D3/D6 hero marker and phone full-map view: still FIXED in gw-table. In gw-company the camera zooms so far in on the desktop that the "?" marker and hero head are cut off at the top of the map frame (see new N1).

## New defects
- N1 HIGH, desktop (relic walk): camera zoomed ~3x on the hero, map frame cuts the "?" marker, the relic head and half the highlighted regions; the right column is empty. A first-timer sees a giant yellow hex cluster and a one-line instruction in a vast empty panel.
- N2 MED, both: no visible hand. Cards come only when lifted (Zoe's Call card); there is no row of cards the player can see, so the player cannot tell they have a hand or what "Play Ambush at the Ford" refers to until it is listed as an action.
- N3 MED, desktop: the card art is a grainy portrait with a ~200px empty parchment gap in the middle of the card between the flavour text and the ability line; the card text is slightly rotated (looks tilted). The ability line "Levy to Me With a companion: +2 strategos re-rolls" is the only mechanical text and is small and cramped (~14px at 2048).
- N4 LOW, desktop: the dice-faces card at left has ~140px gaps between rows and large dead space; doubling as a legend, it should be tighter or contain more.
- N5 LOW, phone: the action list is a horizontal strip showing ~1.5 actions ("Raise tr…" cut off); user has to know to swipe. A visible scroll hint or two-row layout would help.
- N6 LOW, both: dice tray in gw-table is a wide, short maroon bar with four dice in the middle and ~350px of empty maroon each side on desktop.
- N7 LOW, desktop: the 6 step icons (Recover / Embassy / Watch / Roll / Actions / Victory) are the same size and spacing as the three icon buttons above; the active "Actions" is only a gold underline plus gold disc, so it reads OK, but the six labels are 14px (below the 16px rule).

## Scores (1-10)
- layout 6 (full state is good, relic-walk state leaves a dead right column and over-zoomed map)
- legibility 7
- clarity of state 7 (one line near the hero, step pill is clear)
- feel 7
- phone 7 (title fixed, banner near map, whole map in view; action strip cut and tray low contrast)

Top 3: (1) relic-walk state: don't zoom so far on desktop and fill or hide the empty right column; (2) show the hand as a visible row of cards (it never appears unless lifted); (3) remove or collapse "How a turn goes" and tighten the dice-faces panel.

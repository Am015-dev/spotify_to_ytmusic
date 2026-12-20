# G3 vision critic 2: shipwreck-isle (staging build, no ?dev=1, real clicks)

Shots: desktop 2048x1146 title + game start + day 2 event choice; phone 390x763 title + game start + day 4 plan. All by real Playwright clicks (Play, Play anyway, Continue, Plan it, Start day). No dev hook, so the map is the real 3D map.
Limits: desktop run stopped at the day-2 "Collapse at Camp" choice (my driver did not know those buttons), so desktop mid-game = day 2. Phone reached day 4 (6 Start-day clicks, only 3 turned into days: see N2). Build needed `npm install three --no-save`.

## Blank board: not a dev-hook artefact?
It WAS the dev hook (GXDEV_FAST skips 3D). In a real run the island renders: sand, water, palms, camp, unexplored dark hexes, explored green tiles with names (Mountains, Hills, River, Plains). Critique-1 defect 8 is closed.

## Critique 1 defects
1. Desktop title card left-aligned, small title: FIXED. Card is centred, title ~60px small-caps, big Play button. (Card is still only ~47% of the width on a flat teal backdrop.)
2. Play button / mixed button styles: PARTLY FIXED. Play is now the one big primary. "More ways to play" bar, "Learn" card, "Story chapters" card and "Play online" (nested box, lower top edge) are still four styles, misaligned.
3. Quick-game segmented rows differ, no art on title: NOT FIXED. Players 1-4 still 54px squares vs wide chips; no atmosphere art on the title.
4. Phone: Bug tab covers "Stranded Friend": FIXED (no tab on title or in game).
5. Phone title long scroll, "Play online" cut, ragged chips: NOT FIXED. Still cut at the bottom edge, scenario chips still wrap onto two rows.
6. Phone sub-13px text: NOT FIXED. "Short, one tap at a time, no reading" ~12px on the Learn card.
7. Dock too dense: MOSTLY FIXED. Dock is now banner, pawns, Plan it / Start day, job tabs, 3 cards, collapsed "Camp status". Phone has no dock tabs at all. Still more than rule 6 (job tabs + cards repeat the board).
8. Blank board: FIXED (see above).
9. Dashed empty slots / jargon / repeated card: PARTLY FIXED. Dashed slots gone. "1 pawn: 83% dice", "2: sure" still have no legend. The Explore cards still repeat the glowing places on the map.
10. Icon-only HUD, duplicate tent icon: NOT FIXED. Sun/bulb/stack/heart numbers still ~14px with no words except "eat 2". Tent icon is still both a HUD pill (red) and a top-right button.
11. Bug tab / small pawn names: Bug tab FIXED; pawn names still 12-14px, "Hammer and Nails" wraps to 2 lines.
12. Phone sheet cannot inspect/plan: PARTLY FIXED. The glowing rings on the map are the targets and the line says "Carpenter: tap a glowing place". Clear. Jobs and chances are not visible on phone, so the player picks blind.
13. Info "i" button low contrast: NOT FIXED (unchanged, low).
14. Phone board chips tiny and in a void: PARTLY FIXED. The void is gone, but labels/numbers are ~11-12px and collide with rings at day 4 (see N5).
15. Other player/AI not shown: NOT FIXED.

## New defects
N1. high, flow, rule 11: five (phone) to six (desktop) "Continue" taps with only the banner "A NEW DAY / Chapter 1: Marooned" before the first plan, then 3 more Continues after every Start day. No visible content or lesson on the screens I saw; reads as tap-to-advance.
N2. high, phone/desktop dock: "Start day" is a grey, flat button that looks disabled, and clicking it while no pawn is placed does nothing I could see (6 clicks, still day 1/12). It must say why ("Place 2 more pawns") or auto-place on tap.
N3. med, desktop choice screen: "Which one suffers? Roof -1 / Palisade -1": two bare cards (~50px) with no explanation of what roof or palisade do, then ~800px of empty parchment below. The event itself is a small tan box ("Event: Collapse at Camp", 13px) pinned top-left on the map under the HUD, not next to anything (rule 10).
N4. med, rule 1 desktop: job-card detail text, tab sub-labels ("0 jobs"), "Camp status" and the pawn names are 12-14px at 2048 wide; the rule is >= 16px at >= 1024.
N5. med, phone map: at day 4 the "+1" bubbles stack and overlap the Camp label, and name labels (Mountains, Plains, River) run into the glow rings. Number plus "?" badges are ~11px.
N6. med, pawns: two Carpenters and two Cooks look identical except for a tiny "2" badge; nothing says what the badge means.
N7. low, phone sheet: on Continue screens the ~240px parchment sheet is empty above the Auto / Continue / Skip row.
N8. low, desktop: unexplored hexes are near-black slabs filling about 70% of the board. Heavy and oppressive next to the bright explored tiles; they could be lighter fog with a clear "?".
N9. low, "Plan it" (wand icon) does not say it auto-plans.

## Scores (1-10)
- Layout: desktop 6, phone 7
- Legibility: 6 (HUD icon-only, text under 16px on desktop)
- Clarity of state: 6 (turn banner and "tap a glowing place" are good; silent Start day, jargon, tap-through intro hurt)
- Feel: 7 (real island and tiles look good; title is still flat)
- Phone: 6

Verdict: better than critique 1 (title card, Bug tab, dock and sheet are real wins) but not >= 7 on every row; no visual deploy. Biggest remaining wins: explain or auto-place on the greyed Start day, cut the pre-day-1 Continue taps, unify the title's four secondary buttons, label the HUD, bring desktop text to 16px.

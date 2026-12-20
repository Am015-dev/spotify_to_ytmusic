# G3 vision critic: gloamwar (staging build, not deployed)
Shots: title + mid-game (6 random legal moves via ?dev=1 hook, still in turn 1 "act" phase) at 2048x1146 and 390x763.
Only critic-gloamwar-title-phone.png is attached (<200KB); the other three are 0.5-3.7 MB and omitted.

## Defects
1. mid-desk: the whole right dock below the dice tray is empty (~800px of bare wood). UI-BAR 6 (no tall empty panels) and 8 (real wide layout). Spec says dock shows turn, one line, main action, last 3 events: no event list visible. HIGH. Area: side dock layout (src/sheets.js / look.css).
2. mid-desk: the board is cropped by the dock and bottom edge; the tilted-table frame cuts the map at right and bottom, and the large board is not fully visible, so the player cannot see all regions. UI-BAR 9. HIGH. Area: camera/mapview.js fit.
3. mid-desk and mid-phone: dice in the tray are blank white tiles with no pips before the roll; it is only readable via the text "tap the tray" (no glow/arrow on the tray itself). Weak affordance. MED. Area: dice.js / roll.js.
4. mid-desk: the step strip (icons with dashes) is tiny (~14px glyphs), low contrast, and meaning unclear; "You · Roll 4/6" is a 292x19 chip with ~13px text. UI-BAR 1 wants >=16px at wide. MED. Area: pace.js / turn chip (t2turn).
5. mid-desk: the top meters (RELIC ROAD / CORRUPTION / GOAL) are ~14px text hugging the top edge, flush to the edge (no 16px inset), and sit away from the dock. UI-BAR 1, 2. MED. Area: t2road/t2corr/t2goal.
6. mid-desk and mid-phone: tap targets under 44px: t2road/t2corr/t2goal 28px high on desktop, 24px on phone; t2turn 32px; menu tabs Game/Sound/Speed/Help etc. 41px. LOW-MED (these meters are not all buttons). Area: look.css.
7. mid-desk: the "?" quest marker above the hero and the hero itself are small against the huge map (hero well under 20% of board height, UI-BAR 8); lots of near-identical figures make "which one is mine" unclear. HIGH for a first-time player. Area: map.js piece scale/highlight.
8. mid-phone: board is dense, small figures (~20px); instruction line "Roll your dice: tap the tray" is fine (5 words), but there is no label for whose turn it is on phone (the "You" chip from desktop is gone). MED. Area: phone HUD.
9. mid-phone: top bar has 4 round buttons plus a dice-step pill that is cramped; step icons unlabelled. The red "Bug" tab sits over the left board edge (dev only, ?dev=1; not a live defect). LOW.
10. title-desk: composition OK, but the title block is top-centered and the Start/Chapters buttons plus tagline leave the bottom half art-only; the 2 button row is 320px each, adequate. Tagline body text ~19px light on dark: fine. LOW: dead band left/right of centre column; "?" and menu icons at the very top-right flush to edge (12px). Area: title layout.
11. title-phone: the sun/volcano art is cut off at the right and overlaps behind the Start/Chapters panel region; the blue flag is cut by the left edge. Text contrast fine. LOW. Area: title art.
12. title: no Continue row (OK, no save), no "Quick game" segmented controls (UI-BAR 7), the setup choices are hidden behind Start. LOW (by design?).

## Evidence for what works
- Title desk/phone: one big primary button, clear title, no overlap, buttons 320x52 and text legible (checked by DOM sizes). Console errors: none on all four runs.

## Scores (1-10)
- layout 5
- legibility 6
- clarity of state 5
- feel 7
- phone 6

Top 3: (1) empty right dock on desktop; (2) board cropped / hero too small to find on wide; (3) blank dice tray with weak affordance and tiny step strip.
Caveat: mid-game was reached with random legal moves via the dev hook, so the state is early turn 1 and event log/last-3-events had nothing to show yet; defect 1 may be partly because no events existed.

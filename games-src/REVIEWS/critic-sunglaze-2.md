# Sunglaze visual critic 2 (21 Dec 2026): FAIL

| Row | Score |
|---|---|
| Layout | 5 |
| Legibility | 6 |
| Clarity | 3 |
| Feel | 6 |
| Phone | 5 |

Pass needs every row 7+ and no HIGH. 3 HIGH open.

Method: staged build served over http at 390x763 and 2048x1146, real taps and clicks: title, a full game, end card, lessons 1, 2, 4, 5 and 7.
The staging folder has no `media/`, so media came from `games/sunglaze/` (without it the title shows 10 broken portraits).
PNGs are in `games-src/REVIEWS/critic-sunglaze-2/`.

## HIGH
1. **"Nothing fits: tap any tile" shows on every turn where a colour must be picked**, including move 1 on an empty board and lesson 1. It is false and it is the one instruction line.
   PNG: phone-first-turn.png, wide-mid.png, wide-lesson1.png.
   Cause: `azul/game/src/ui9.js:407` looks for `.bf-t[role=button]:not(.nofit)`, but `bfTableHTML` renders tiles with `role="img"` (measured: 0 role=button tiles, 0 nofit tiles).
   Fix: `allBad = BF.tbl && !BF.tbl.querySelector('.bf-t[data-k]:not(.sun):not(.nofit)')`. Add a check: at sg-board the line reads "Your turn: tap a colour".
2. **Phone lessons: the round "Lessons" button covers the first two floor spaces**, the thing lesson 7 "The floor" is about (the broken tiles are hidden under it).
   PNG: phone-lesson-floor.png.
   Fix: under `html.sg-tut` on phone, remove this pill (the card already has minimise and close) or dock it in the top bar. It must not overlap `.bf-me`.
3. **Wide lessons: the lesson card is a small box in the bottom-right corner, far from its target, with 14px text** (goal, Hint, Restart) and a 15px title. UI-BAR 1 and 10.
   PNG: wide-lesson1.png, wide-lesson-floor.png.
   Fix: at >=1024px set the card to about 360px wide with 17px text, and place it beside the target (kiln column or your board) with an arrow. The Sunglaze override goes in `extra.css`.

## MED
4. Carved tray round rack 5 spills over rack 4 and the floor and reads as a loose object on top (phone-first-turn.png). Fix in `skin.css:26`: `inset:-4px -5px -3px` and border-width 5px top and bottom, or add an 8px gap above and below row 5.
5. Lesson result card covers the middle tray while its text says "the blue slid to the middle" (phone-lesson-result.png). Fix: dock the result card over your board (bottom) when the evidence is in the kilns.
6. Wide play screen: the kiln column is a flat navy slab with about 200px empty above and below, while phone has the painted workshop table (wide-mid.png). Fix: give `.bf-table` the same table art and let the kiln ring use the full height.
7. Wide rival board: blank pastel squares with no tile symbols, hard to tell colour slots apart (wide-mid.png). Fix: draw the same faded tile glyphs as your wall, at 50% opacity or more.
8. Title has a 10-portrait rival roster, which UI-BAR 7 forbids (phone-title.png, wide-title.png). The name "Tamsin" floats alone at the right edge. Fix: one "Rival: Tamsin" row that opens the roster under More options.
9. Round-end banner covers the whole table in two huge lines, "You forced 1 tile to Tamsin's floor" (seen in a first run without media; no PNG kept). Fix: cap at 22px, one line or two short ones, placed by the rival chip.

## LOW
10. Lesson picker cuts item 9 at its bottom edge (phone title, then Learn by playing). Tighten row height to 60px.
11. Wide end card text is about 13px on a 2048 screen (wide-end.png). Set 16px minimum and a 560px card.
12. Phone status line overlaps the table's bottom edge and the hint bulb is very faint over the art (phone-first-turn.png).

## Other shots
Decision moment: phone-decision.png, wide-decision.png (all racks and the floor fully visible on phone). End state: phone-end.png, wide-end.png.

## What works
Tiles are distinct by colour and symbol. Picking a tile gives a clear "x1 Tap a glowing rack" with +points on the wall. The phone end card is excellent: scores, reason and one tip. All 5 workshops and your whole board fit on the phone.

# G3 vision critic, pass 3: gloamwar (staging build of 86e40b5e, not deployed)
Shots: title + mid-game (turn 7 after 6 random legal turns through validMoves/performMove, event log has entries) at 2048x1146 and 390x763.
PNGs omitted (over 200KB). No page errors. Caveat: the hook skips the tutorial, so the "Tap your relic" bubble and a "discard" prompt show together on desktop.
A first run of 10 random turns ended in a chapter win, so the shots were redone at turn 7.

## Critique-2 defects
1. Empty right dock / dark block under it: PARTLY FIXED. One wood panel, no dark slab; dock lists last events, hand and "Your dice faces". At turn start (turn 1) it is still ~800px of plain wood below a tiny "Last events" box.
2. Board cropped by dock/bottom: FIXED on PC. The whole board frame is visible with nothing under the dock. But see N1.
3. Blank dice tray: PARTLY FIXED. Phone says "Your dice come back here". On desktop the tray is a thin strip (~40px) of dim, tiny dice glyphs, hard to read as dice.
4. Tiny step strip / turn chip: FIXED on desktop (labelled Recover/Embassy/Watch/Roll/Actions/Victory, "You . Embassy 2/6"). NOT FIXED on phone: 5 step icons in a pill, unlabelled, ~14px.
5. Top meters flush to edge: FIXED. Meters sit inside the wood bar with a clear left inset.
6. Tap targets under 44px: PARTLY. Round top buttons are ~46px (ok); phone step pill and the "Skip guide" button (~36px tall) are under 44.
7. Hero too small: FIXED (still large, glow and "?" marker).
8. Phone no whose-turn label: FIXED ("You . Embassy 2/6" chip, top-left).
9. Phone top bar cramped: PARTLY FIXED. 4 round buttons plus step pill fit; icons still unlabelled.
10. Title desktop: unchanged, good (one gold Start, Chapters secondary, quote-free tagline).
11. Title phone art cut at edges: NOT FIXED. Blue flag clipped at left, volcano and smoke clipped at right; red Bug tab covers the left edge (dev only).
12. No quick-game row: unchanged, by design.
N1 hand cards clipped at right edge: FIXED. Two columns, all 8 cards fully inside the dock.
N2 dark empty rectangle in dock: FIXED (but see new D2).
N3 phone bubble covering the hero: FIXED. Bubble sits below the hero and does not hide it.
N4 discard prompt wrapping: FIXED. One line at 18px.
N5 Bug tab: unchanged, dev only.

## New defects
- D1 HIGH, desktop layout: the board is a tall 830px-wide portrait frame at the left-centre; ~420px dead wood left of it and ~420px between it and the dock (about 45% of the 2048 canvas). It reads as a phone layout stretched, not a real wide layout (UI-BAR 8, gate-wide fill).
- D2 MED, desktop dock: at turn start the dock is a short action line and a small "Last events" box floating mid-panel, with ~700px of empty wood below it; mid-turn there is a ~90px gap between the hand and "Your dice faces".
- D3 MED, desktop: the hero's "?" marker and head are cut by the board's top edge and sit behind the frame; the coach bubble floats to the right of the hero with no arrow touching the target (UI-BAR 10).
- D4 MED, desktop: coach says "Tap your relic to begin the turn" while the dock says "discard one glowing card"; two instructions at once (UI-BAR 5). Probably only with the dev hook, but the coach copy is stale on the discard step (fixer listed this).
- D5 LOW, phone: coach bubble's left edge is touched by the Bug tab; a very large gold region highlight washes out the hero.
- D6 LOW, phone: the map is zoomed so far that only the hero's neighbourhood shows; no sense of the whole board at turn start.
- D7 LOW, desktop: dice-face list text is 16px but the step labels and "Last events" header are ~14-15px (UI-BAR 1 wants 16px at >=1024).

## Scores (1-10)
- layout 6
- legibility 7
- clarity of state 6
- feel 7
- phone 7

Top 3: (1) wide screens use only about half of the canvas, with dead wood either side of the board; (2) the dock is half empty at turn start; (3) phone title art clipped and step icons unlabelled.

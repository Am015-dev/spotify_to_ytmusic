# G3 vision critic, pass 5: gloamwar (staging build of 076fb427, not deployed)
Shots: title + mid-game (turn 10, 14 log entries, AI-played via the dev hook) at 2048x1146 and 390x763. PNGs omitted. No page errors.
Caveat: the hook starts a turn with no dice and no hand dealt on screen, so the new roll tray in action and the hand (desktop cards, phone scroll) were NOT seen in use; rows on those are UNCHECKED.

## Critique-4 defects
- D1 desktop board a ~870px portrait frame (40% of width): NOT FIXED (side columns now hold text, board still narrow).
- D2 empty gaps in side columns: PARTLY FIXED. Left column fills with a 14-line log, but ~230px empty below it; right column still has a ~470px empty wood slab between the step strip and the new "How a turn goes" sheet.
- D3 hero "?" cut by board top: FIXED (marker and hero head fully inside the frame, desktop and phone).
- D4 coach vs dock instructions: UNCHECKED (hook skips the tutorial); dock shows one line ("Tap the relic to start this turn"), good.
- D6 phone map zoomed on the hero only: FIXED. The whole map is in view on 390x763, hero, road and goal all visible.
- D7 desktop small text: PARTLY FIXED. Log, dice faces and cheat sheet are ~16px. Card text could not be seen (no hand).
- Title phone clipping: NOT FIXED. Blue flag cut at the left edge, volcano rim, lava and smoke cut at the right; desktop title is clean.
- N1 dice tray nearly invisible (desktop): UNCHECKED/likely OK. No tray visible at turn start; the right slab is where it would go. Phone tray now a big maroon bar, but its text "Your dice come back here" is dim tan on maroon, low contrast (NOT FIXED).
- N2 hand grid 5 cards, odd one centred: UNCHECKED (no hand in shot).
- N3 phone hand clipped at both edges: UNCHECKED (hand scroll not in shot).
- N4 phone instruction far from hero: NOT FIXED. "Tap the relic to start this turn" sits under the map, ~900px from the hero, with ~100px dead wood above it.
- N5 desktop step strip floats like a popup: NOT FIXED (cream box, two rows of 3, centred in the column).
- N6 HUD labels crammed at board top: PARTLY FIXED. Readable (~16px) and aligned, but still flush against the frame top.
- N7 dev Bug tab: not seen this time.

## New defects
- M1 MED, desktop: "How a turn goes" is a six-paragraph block of text always on screen; UI-BAR 5/6 (no step lists to read, side docks show only whose turn, the one line, the main action, last 3 events). Useful to a first-timer, but it should collapse after the first turn or live in Rules.
- M2 MED, desktop: log shows 14 events at once while UI-BAR 6 says last 3; it reads as a wall, and the dock "Turn 10" header is the only grouping.
- M3 MED, both: the active step is told 3 times on phone (step pill "Embassy", chip "You . Embassy 2/6", highlighted word in the pill dots) and twice on desktop (strip + "You . Embassy 2/6"). UI-BAR 5 say once.
- M4 LOW, desktop: top-right undo icon is nearly invisible (dim on wood) beside three bright icon buttons; icon buttons float in the column with no bar behind them.
- M5 LOW, phone: HUD strip labels (ROAD / CORRUPT / GOAL) are 13px, tight, and "CORRUPT" has a clipped-looking truncation of the word; counts are fine.
- M6 LOW, desktop: wide 2048 layout is still three text-heavy columns around a small map; the map is not the hero of the screen (UI-BAR 8).

## Scores (1-10)
- layout 6 (map frame now whole on phone and fits; desktop empty slab and narrow board hold it down)
- legibility 7
- clarity of state 7 (one line is clear, but the step is repeated and the instruction is far from the hero on phone)
- feel 7
- phone 6 (map fixed, title art still clipped, instruction far from hero, hand/tray not judged)

Top 3: (1) fill or remove the empty right slab on desktop and make the board bigger; (2) phone title art clipped at both edges and instruction line far from the hero; (3) say the step once, and collapse the cheat sheet and the 14-line log.

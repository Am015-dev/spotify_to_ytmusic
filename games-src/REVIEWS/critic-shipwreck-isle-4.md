# G3 vision critic 4: shipwreck-isle (staging build after 2aad8af5 + 27f22bd7, real clicks, no dev hook)

Shots: desktop 2048x1146 title, Learn prompt, plan (before + after Plan it), day-1 start, day-2 "Lightning Strike" event, day-3 "Battered Camp" choice. Phone 390x763 title, plan (before + after Plan it), day-2 "Starving Beasts" event, day-4 "Cliff Fall" choice. All by real mouse clicks.
Limit: my driver does not know every card, so each run stopped at the first choice card (desktop day 3, phone day 4). I did not see a night heal prompt this time: nobody was wounded, so it did not appear (good, see M1).

## Taps, title to first planned day
Play (1) -> "New here?" prompt, Play anyway (2) -> Continue "A new day" (3) -> Continue (4, intro scene) -> Plan it (5) -> Start day (6). Day 1 is running after **6 taps**; the plan is visible after 5. Critique 3 counted 4-5, so the second Continue is back or was missed then. Both Continues teach nothing (rule 11): MED.
One full day afterwards: Start day -> result "Start day 2" -> Continue (event card) -> Plan it -> Start day -> Continue -> Start day 3 = about 6 taps per day (critique 3: about 8). The night heal prompt did not appear.

## Critique 3 defects
N3 bare event choice cards / empty dock: PARTLY FIXED. Desktop day-3 dock now has titled cards ("Lose half the roof") and a filled dock (camp status, day strip, castaways), no empty parchment. But each card's sub-text is a stray "o." (empty description, looks like a bug), so the choice has no stated cost. The event name is still a small tan box top-left, 1,500 px from the cards (rule 10): NOT FIXED.
N4 desktop text under 16px: FIXED. HUD, dock lines and chips read about 16px. Pawn "?" badges on the board are still about 12px.
N5 phone badges: FIXED on the board (no overlaps). Badge text still small: low.
N6 identical pawns: FIXED. Pawns have number chips and the plan names each pawn's job under it ("Carpenter 2 / Camp").
N8 fog slabs: PARTLY FIXED. Softer blue-grey with texture, but still about 70% of the board as flat identical slabs. Black debris is now small and quiet (M3 FIXED).
N9 "Plan it": label unchanged, "Plan ready. Check it, then start." explains it: low, accepted.
M1 night heal when nobody is hurt: FIXED (not shown). Taps per day: PARTLY FIXED.
M4 desktop dock empty: FIXED. M5 title card flat teal backdrop, no art, 47% width: NOT FIXED (low).
M6 pawn rings unlinked: PARTLY FIXED. Plan screen shows coloured dots in the "Explore ●● sure" bubbles and job names in the dock.
Title secondary buttons: FIXED on desktop (bar "More ways to play" + three equal cards). Phone title: NOT FIXED (see N2).

## New defects
N1. med, clarity: after the first Continue the HUD shows red "Food 0 / Wood 0" while the camp card says Food 3 / Wood 3; the plan screen then shows 3 and 3. A first-time player thinks they start starving.
N2. med, phone title: below the Play card the "More ways to play" bar is a bare label with nothing under it, so Learn, Story and Online are not reachable or visible at 390x763. Scenario chips still wrap to two rows.
N3. med, legibility: the old-style zero draws as a letter "o" ("Food o eat 2", "Wood o", "o jobs", "o." under the choice cards). Zero food reads as the word "o".
N4. med, layout: the event name box (top-left, "Event: Lightning Strike") sits on top of board hexes on desktop. On phone it is half hidden under the HUD ("Event: Cliff Fall" cut by the second HUD row) and overlaps the hex labels.
N5. med, flow: two Continue taps with no lesson before the first plan (rule 11). The "New here?" prompt after Play is a third non-decision tap before the board.
N6. low, phone: the "Wood 1 / new land / -1 / -3" bubbles float over the top-right edge of the board and the "new land" ghost text sits behind the HUD.
N7. low, phone: choice cards are 2 columns with an orphan third card, short place names only ("Mountains.") with no hint which one hurts less.
N8. low, desktop: hint "Carpenter: tap a glowing place" is in the dock header, far from the glowing hexes (rule 10).

## Scores (1-10)
- Layout: desktop 7, phone 7
- Legibility: 6 (the "o" for zero, tiny badges)
- Clarity of state: 6 (HUD 0 vs camp 3 on day 1; "o." costs)
- Feel: 7
- Phone: 6 (title hides the secondary actions; event box clipped)

Verdict: clear progress (dock, text size, pawns, fewer taps). Rows at 7 or above: layout, feel. Legibility (zero glyph), clarity of state (day-1 HUD zero, empty choice descriptions) and phone (title, event box) are below 7. No visual deploy yet. Fix order: lining numerals / zero, the "o." card text, the Food/Wood 0 flash, phone title "More ways to play", event box position, then drop the second Continue.

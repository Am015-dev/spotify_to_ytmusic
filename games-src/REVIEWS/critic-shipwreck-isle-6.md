# G3 vision critic 6: shipwreck-isle (staging build after fffabf1f, real clicks)

Shots: desktop 2048x1146 title, plan (before + after Plan it), day-1 "Adventure: Hidden Cave" choice, day-3 "Use Moonshine in this weather?" choice. Phone 390x763 title, plan, day-2 "Adventure: Heroic Effort" choice. All by real mouse/touch clicks from the title (Play, Play anyway, Plan it, Start day, Skip), no dev hook. The "damage" event card from critique 5 (Battered Camp / roof or palisade) did not come up in my two days, so I judge the new event-name/consequence lines on the Adventure and weather cards only.

## Critique 5 defects
- N1 choice screen never says what happened: FIXED. Desktop header reads "YOUR CHOICE / Adventure: Hidden Cave"; phone "Adventure: Heroic Effort". The name is on the choice itself.
- N2 options with no visible difference: PARTLY FIXED. Hidden Cave: "Leave it - Discard the card." vs "Draw 3 mystery cards - Only 2 treasures, 1 trap or creature take effect." Heroic Effort: "Leave it" vs "Gain 2 wood; the acting character gets an arm injury." These are real trade-offs. But the second line is cut with an ellipsis on both sizes ("(the card goes...", "(the card...") and a small "It matters later." line is vague. Not verified on the damage card.
- N3 starvation only a colour: FIXED (phone). Food chip turns red with a "starve tonight" badge, plus a red bar "Food 1, the camp eats 2: someone starves tonight." above the cards. Clear.
- N4 desktop dock narrow / no highlight on camp: NOT FIXED (low). Dock is 21% wide, board still mostly flat blue-grey slabs with "?" chips.
- N5 phone choice sheet empty parchment: FIXED. The sheet is now full, and in fact too full: the second card is cut at the bottom edge at 390x763 (see new N1).
- N6 phone hex labels tight/clipped: PARTLY FIXED. "Hills / Camp / Mountains" no longer clip, but still sit close together right of centre (low).
- N7 jargon log line about the "?" marker: NOT SEEN (log now shows plain lines such as "Found: Grubs"). Treat as fixed.
- N8 phone title secondary cards unequal: NOT FIXED (low). "New here? Learn in 5 minutes" is still a 4-line tall card next to two short ones. Play is clearly the primary though.
- Fog slabs / flat title backdrop: NOT FIXED (low/med, unchanged). Desktop title card is 47% wide with a large empty dark surround.

## New defects
N1. med, phone: on the Heroic Effort choice the second card is clipped by the screen bottom; the player must know to scroll to see whether there is a third option. The red starvation bar plus long header uses the space.
N2. med, desktop weather choice (day 3, "Use Moonshine in this weather?"): the "No" card has an empty body, three cards say only "3 determination." with no explanation of what determination buys, and the two small cards "Insulate / waiting" and "Lay a Boardwalk / strikes at next dawn" are in a different, smaller style with jargon. First-timer cannot tell what "Ignore 1 rain cloud" does or why snow is on screen.
N3. low, both: the card sub-line is truncated with "..." (rule 9, text must not be cut).
N4. low, desktop plan: a "No shelter" red chip sits in the top bar and the plan screen has the glowing-hex hint twice (bubble on board and dock header), rule 5.
N5. low, desktop: weather note panel sits at the top-left of the board over the hexes with a pale blue fill unlike every other panel (one more style).
N6. low, phone plan: "Place 4 more pawns" is the primary button but the first pawn is already selected and told to tap a glowing place; the instruction is said twice (dock header and button).

## Scores (1-10)
- Layout: desktop 7, phone 6 (clipped second card on the choice sheet)
- Legibility: 7
- Clarity of state: 7 (event name on every choice, real trade-off text, explicit "starve tonight"; weather choice still opaque)
- Feel: 7
- Phone: 6 (clipped card, unequal title cards)

Verdict: clarity of state rises to 7: the card name, consequence line and starvation warning from fffabf1f all work. Rows at 7: layout (desktop), legibility, clarity, feel. Phone drops to 6 because the choice sheet no longer fits and truncated sub-lines show on every size. Fix order: (1) make the phone choice sheet scroll-free (shorter sub-lines, no clipped card), (2) write plain consequence text for the weather/moonshine choice and give it the same card style, (3) remove "..." truncation. No visual deploy until phone is back at 7.

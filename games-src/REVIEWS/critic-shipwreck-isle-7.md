# G3 vision critic 7: shipwreck-isle (staging build after 016ebe39)

Shots (staging build, http, no deploy): desktop 2048x1146 and phone 390x763 of title, plan board, damage event card ("Battered Camp", roof or palisade) and a 3-option weather choice ("Use Moonshine in this weather?"). The damage card and weather sheet were reached with the in-page hooks (G.camp set, drawEvent + run, ask), not by playing to them, so the header of the weather sheet still reads "Battered Camp" from the forced event; that is a test artefact, not scored. The "Adventure:" choice from critic 6 was not re-shot; its fix (phone sheet fits) is judged on the damage card and the weather card.

## Scores (1-10)
- Layout: desktop 7, phone 6
- Legibility: 7
- Clarity of state: 7
- Feel: 7
- Phone: 6

Pass bar (every row >= 7, no HIGH): NOT MET. Phone row is 6.

## Defects
- MED, phone: the 3-option weather choice (snow in the weather) puts "No" and "Ignore 1 rain cloud" side by side and "Turn 1 snow cloud into rain" on a second row whose body ("Rain is milder than snow...") is cut off by the screen bottom. Two-column grid is the cause; the 2-option cards (damage) stack and fit fine.
- LOW, phone title: "New here? Learn in 5 minutes" is still a 4-line card with a sub-line, next to two short cards that sit at different heights (Play online is raised). Not equal.
- LOW, desktop and phone board: the island is still flat blue-grey slabs with "?" chips; plan screen is legible but dull. Unchanged.
- LOW, desktop title: card is 47% wide with a large empty dark surround. Unchanged.
- LOW, desktop plan: a "No shelter" red chip in the top bar is shown on day 1 before anyone could build; fine as a warning but alarming at the start.

## Critic 6 open items
- Clipped second card on phone choice sheet: FIXED for 2-option sheets (damage card, both cards fully visible with a "Safer pick" badge). NOT fixed for 3 options (new MED above).
- Unequal title cards: NOT FIXED on phone (low). Equal on desktop.
- Opaque weather choice: FIXED. Every card now has a plain line ("One rain cloud does no harm tonight. Costs 3 determination."); "No" says "Keep the weather as it is." No truncation with "..." seen.
- Narrow desktop dock: FIXED. The choice cards now fill the dock width with room (about 20 percent of the screen but cards are roomy and readable).
- Damage event card: reached. Name chip "BATTERED CAMP", question "Which one takes the damage?", both options show the number change ("Roof 4 to 2") and the consequence. Clear on desktop and phone.

## Verdict
One fix from PASS: make the 3-option sheet stack in one column or shrink to fit on phone (both rows must be visible without scrolling), then equalise the three phone title cards. Do not deploy visually until phone is back at 7.

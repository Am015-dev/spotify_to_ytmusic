# G3 vision critic 5: shipwreck-isle (staging build after 20d08753 + 08fe2f7f, real clicks)

Shots: desktop 2048x1146 title, plan (before + after Plan it), day-2 "Battered Camp" choice ("Which one takes the damage?"). Phone 390x763 title, plan, day-3 "Which one suffers?" choice. All by real mouse clicks, no dev hook.

## Taps, title to first planned day
Play (1) -> "New here?" prompt, Play anyway (2) -> **plan screen is up**. Plan it (3) -> Start day (4) = day 1 running after **4 taps** (critique 4: 6). The day-1 intro Continue is gone, so no non-decision tap is left except the "New here?" prompt (low, it is a real choice).
First choice card: desktop at day 2, after Plan it, Start day, Skip (about 8 taps in all, the day runs on its own). Phone: day 3 after 2 days of Plan it / Start day / Skip = about 3 taps per day. Good.

## Critique 4 defects
- N1 HUD Food 0 / Wood 0 on day 1: FIXED. HUD shows Food 3 eat 2, Wood 3 from the first frame.
- N2 phone title "More ways to play" empty: FIXED. Learn, Story and Online are visible at 390x763. The three cards are unequal in width and height (Learn is a tall 4-line card, the other two short): low, still looks unfinished.
- N3 old-style zero drawn as "o": FIXED. HUD and dock show lining numerals ("Food 0 eat 2", "0 Food", "0 resolve"). The 0 is a narrow oval, a bit close to a letter O at 13px in the camp panel, but readable.
- N4 event name box over hexes: FIXED. No box on desktop or phone. But the event name now lives only in the LATEST log (desktop) and nowhere on the phone choice screen, see new N1.
- N5 two Continues before the plan: FIXED (zero Continues). "New here?" prompt stays: low.
- N6 phone "new land" bubbles over the board edge: FIXED/not seen. The plan screen is clean: pulsing rings on the hexes, no floating text.
- N7 phone choice cards: PARTLY FIXED. Now 2 stacked full-width cards with a sentence ("Your roof loses 1."), no orphan third card. Still no hint which one hurts less.
- N8 hint far from glowing hexes: FIXED on desktop. A dark pill "Carpenter: tap a glowing place" sits on the board at the bottom (rule 10 ok). The dock header still repeats it (rule 5: said twice, low).
- Old "o." card text: FIXED. Desktop cards say "Costs nothing now." (numeric cost line present). Phone says "Your roof loses 1.".
- M5 title card flat teal backdrop, no art: NOT FIXED (low). Desktop title card is 47% wide, big dead dark band around it.
- Fog slabs: NOT FIXED (low/med). About 70% of the board is still identical flat blue-grey slabs with "?" chips; on desktop they are huge and empty.

## New defects
N1. med, clarity: the choice screen never says what happened. Desktop: "Which one takes the damage?" with two cards, the event name "Battered Camp" is only in the small LATEST list lower in the dock. Phone: "Which one suffers?" with no event title at all. A first-timer does not know what is being damaged or why.
N2. med, clarity: both desktop options say "Costs nothing now." and the phone ones are "-1" each; a choice with no visible difference is not a decision. Needs a consequence line ("roof protects from rain").
N3. med, clarity: Food 0 on day 2 (eat 2) is flagged red in the HUD, good, but nothing on the choice screen says the camp will starve tonight. Warning is a colour only.
N4. low, desktop: dock is 21% of width; the main board shows big empty slabs while the choice sits in a narrow column at the top right (the choice is 1,500 px from the hexes, fine since it is global, but no highlight on camp where roof/palisade live).
N5. low, phone: the choice sheet is a tall empty parchment under two cards (bottom 40% of the screen is blank, rule 6).
N6. low, phone: hex labels (Mountains, Hills, River, Camp) sit tight against each other near the top-right and "Camp" is clipped at the screen edge.
N7. low, desktop: log line `A "?" marker goes on the gather action.` is jargon without context.
N8. low, title: "New here? Learn in 5 minutes" in the phone row wraps over 4 lines and is the tallest card; Play button is not prominent versus the three secondary cards on phone.

## Scores (1-10)
- Layout: desktop 7, phone 7
- Legibility: 7 (zero fixed, text readable, small chips still ~12px)
- Clarity of state: 6 (HUD fixed, but choice cards give no event name, no consequence, no starvation warning)
- Feel: 7
- Phone: 7 (title fixed, plan screen fine; choice sheet is empty and bare)

Verdict: 4 of 5 critique-4 high/med defects fixed; flow is now 4 taps to day 1. Rows at 7: layout, legibility, feel, phone. Clarity of state stays at 6 because of the choice card content (event name, real difference between options, starvation warning). Fix order: add the event title and a one-line consequence to every choice card; show "Starve tonight" next to the red Food chip; trim the empty phone choice panel; polish the unequal secondary cards on the phone title. No visual deploy yet until clarity reaches 7.

# G3 vision critic 3: shipwreck-isle (staging build after 575f50a8, real clicks, no dev hook)

Shots: desktop 2048x1146 title + day-1 event choice + day-2 event choice; phone 390x763 title + planning screen + day-2 event choice + night choice. Real Playwright clicks.
Limits: my driver only knew button labels and "Leave it"; desktop stopped at the day-2 "Flash Flood: Choose one" card, phone reached the day-2 night choice (16 taps in all). I did not see a desktop planning dock this run, and no true "~6 turns" shot. Scores below rest on what I saw.

## Taps from title to first planned day
Play (1) -> Play anyway (2, the Learn prompt) -> Continue (3, one intro scene) -> Plan it (4, auto-plans, shows "Start day") -> Start day (5). Seen from first screen to first planned day: **3 taps** (Play, Play anyway, Continue) then Plan it = day-1 plan ready on tap 4. Critique 2 had 5-6 Continues plus a dead Start day. Big win.
Day 1 shows on the phone: "YOUR TURN: PLAN THE DAY / Plan ready. Check it, then start." and the Start day button says "Place 4 more pawns" before a plan exists, then "Start day".

## Critique 2 defects
N1 pre-day Continue taps: FIXED (1 intro tap). After Start day there are still 2-3 Continue/Skip taps per day (adventure result, then next scene): MED, see M1.
N2 Start day looks disabled / silent: FIXED. It says "Place 4 more pawns", and Plan it fills the board.
N3 event choice bare cards + empty parchment, event box not next to anything: PARTLY FIXED. Phone choice cards have a title and a sentence ("Gain 2 wood. The card goes into the event deck..."). Desktop day-2 "Flash Flood" still shows four bare one-line chips ("lose an item", "weapon -1", "palisade -1", "everyone 1 wound") with no explanation, ~800px of empty parchment below, and the event name in a small tan box top-left under the HUD, far from the cards (rule 10).
N4 desktop text under 16px: PARTLY FIXED. HUD and chips are bigger, but the choice-card sub-text ("Discard the card.") and "Camp status" read ~14px at 2048 wide.
N5 phone "+1" bubbles stacking on labels: PARTLY FIXED. Day-2 phone board is clean (numbers, "?" badges and names no longer overlap), badge text is still ~12px.
N6 identical pawns with "2" badge: NOT FIXED (phone dock pawns "Carpenter" / "Carpenter 2" differ only by a small superscript).
N7 empty phone sheet on Continue screens: not re-checked (Continue now fewer).
N8 near-black fog slabs: PARTLY FIXED. Desktop slabs are now mid grey-teal, lighter, but still ~70% of the board, flat, with dark debris; they read as stone slabs rather than fog.
N9 "Plan it" does not say it auto-plans: NOT FIXED label, but the line "Plan ready. Check it, then start." explains the result: low.
Critique-1 leftovers: title secondary buttons still four styles (desktop: bar "More ways to play" with no frame, Learn card, Story chapters, "Play online with friends" in a nested box with a lower top edge): NOT FIXED, med. Phone title still cut at the bottom ("Play online with friends" cut mid-box) and scenario chips wrap to two rows: NOT FIXED, med. "Short, one tap at a time, no reading" now ~13px: FIXED-ish. HUD labelled with words (Day / Food eat 2 / Wood / Life / Shelter): FIXED. Duplicate tent pill vs button: FIXED (pill is "Shelter", the tent is only the Camp button).

## New defects
M1. med, flow: after the first day the loop is Start day -> Continue -> adventure card ("Leave it" / "Gain 2 wood") -> Continue -> night choice ("Done for tonight / Flask of Rum / Home Remedy") -> Continue. About 8 taps per day on phone; the night heal prompt appears on day 2 while all life is 12-13 (nothing wounded), a pointless decision (rule 11).
M2. med, phone: the "Night: treat the wounded? (1 food left over..." line is cut with an ellipsis; the choice cards sit in a floating sheet with ~120px empty below.
M3. med, desktop: unexplored hexes carry black random debris marks that look like dirt/glitches; the "?" badges are tiny (~12px) in the hex corner.
M4. low, desktop: the right dock is about 400px wide with 700px empty below the choices (rule 6).
M5. low, title desktop: card still ~47% of the width on a flat teal backdrop, no art.
M6. low, desktop: the pawn rings are hard to link to pawns (blue/red circles on the camp, no names near them).

## Scores (1-10)
- Layout: desktop 6 (title card fine, event screen mostly empty dock), phone 7
- Legibility: 6 (HUD good now, choice sub-text and badges small on desktop)
- Clarity of state: 7 (plan banner, Start day wording, labelled HUD, glowing places read well)
- Feel: 7
- Phone: 7 (gameplay screens; title is still cut and chips wrap)

Verdict: clear progress (3-tap start, Start day explains itself, HUD in words). Not yet >= 7 on desktop layout and legibility: fix the bare event choice cards and the empty dock, the title's four secondary-button styles and the phone title cut-off. Cut the Continue taps after Start day and skip the night heal prompt when nobody is wounded. No visual deploy yet.

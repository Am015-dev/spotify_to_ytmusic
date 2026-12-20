# G3 vision critic 8: shipwreck-isle (staging build after a3e603ad)

## Scores (1-10)
- Layout: desktop 8, phone 7
- Legibility: 7
- Clarity of state: 7
- Feel: 7
- Phone: 7

Pass bar (every row >= 7, no HIGH): MET. No HIGH defects.

Shots (staging build over http, no deploy): desktop 2048x1146 and phone 390x763 of title, start board, 2-option damage card ("Battered Camp"), and the 3-option weather sheet ("Use Moonshine in this weather?"). The weather sheet and damage card were reached with in-page hooks (G.q set via ask, drawEvent + run), so the weather header still reads "Battered Camp" from the forced event; test artefact, not scored. A 4-option "Flash Flood" sheet was tried as the extra event but would not render through the hooks (the dock stayed on "The castaways are working"), so it is NOT judged; weather is the extra sheet.

## Round 7 defects
- MED, 3-option weather sheet clipped on phone: FIXED. All three cards stack in one column ("No", "Ignore 1 rain cloud", "Turn 1 snow cloud into rain"), each body line fully visible, ~45% of the screen spare below.
- LOW, unequal phone title cards: FIXED. The three bottom cards (Learn, Story, Play online) are now the same height and baseline on phone.
- LOW, flat blue-grey "?" board: NOT FIXED (unchanged, plan screen still dull).
- LOW, desktop title card 47% wide with a big dark surround: NOT FIXED (unchanged, but title and cards are clean).
- LOW, "No shelter" red chip on day 1: NOT FIXED (unchanged).

## New defects
- MED, phone 3-option sheet: the sheet takes about 70% of the screen and pushes the island map to a thin strip under the top bar, so the player cannot see the board while deciding. Fix: on phone cap the sheet at 55% of the height and let the option list scroll inside it, or collapse the resource chips to one row while a sheet is open.
- LOW, desktop: the choice cards stay in the narrow right dock (about 20% width) while the map has a large empty area; fine and readable, but the "Safer pick" badge is small (about 11px). Fix: raise the badge to 12px.

## Verdict
PASS on the five rows. Both round-7 blockers are fixed. Remaining work is polish: board art flatness and the phone sheet hiding the map. The 4-option event sheet was not verified.

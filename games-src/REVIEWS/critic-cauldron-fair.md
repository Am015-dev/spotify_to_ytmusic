# Cauldron Fair: G3 vision critic

Scores (1-10): layout 7, legibility 7, clarity of state 7, feel 8, phone 7. Pass bar (every row >= 7, no HIGH): PASS, with MED fixes below.

Shots: 2048x1146 and 390x763, Chromium, http, build from build-all --no-check. Title, board (?scn=cf-board), day report (?scn=cf-zoom), stalls (stop, wait ~4s), lesson 1 start/mid/result (?lessons=1), end screen.
Caveat: the end screen was forced (phase over set by hand), so its D1-D9 columns read 0; layout only, not a real result. The "Test:" tag bottom-left is the scenario overlay, not the game.

## Defects
- MED (phone board) The ring packs two numbers into every outer cell (e.g. "9 / 25") on a 390px ring; the small number is ~10px and ambiguous. Fix: at <=420px width hide the outer small numbers (or draw only the next 3 scoring spaces big) and keep one number per cell.
- MED (phone board) A ~100px empty cream band sits between the "Your turn" line and the white-chip meter, and the Odo card overlaps the top of the ring. Fix: give the ring that band (scale ring up ~12%) and move the rival card into the top bar row.
- MED (PC lessons) Lesson picker rows and stars are 13.3px, header/body 15px, debrief rule text ~14px grey; below the 16px bar at >=1024. Fix: 16px rows, 16px debrief, rule text in ink colour not grey.
- MED (PC day report) Points card is pinned to the bottom edge ~600px away from the two cauldrons, with a large empty brown field between. Fix: centre it under the cauldron panels (or put points beside each cauldron).
- MED (PC stalls) Stalls use only the middle 55% of width, lower half of the screen is empty, the instruction line is a full-width bar far from the stalls. Fix: scale stall cards ~1.3x and move the one-line hint under the stall grid.
- LOW (phone shop) The tutorial ghost finger covers "Start day 2". Fix: offset the hand to the button's top edge, or hide once the player has bought.
- LOW (PC lesson result) Coach card sits at the top while the result sits mid-screen; acceptable, but the card's Retry/Next buttons are 13px text. Fix: 16px buttons.
- LOW (PC title) Title "Cauldron Fair" ~17px beside the logo is small against the hero art; tagline 15px. Fix: title ~40px, tagline 18px as on phone.
- LOW (phone lessons) Picker overlays the title and covers the top of the first row's header; list is cut at row 7 with no scroll cue. Fix: add a fade or "8 lessons" count.

## Good
Title art is strong, one clear Lessons/Play hierarchy; Stop/Draw buttons are large and the risk meter reads at once; shop shows price, power and locked days clearly; lesson debrief states the one lesson and gives Retry/Next; end sheet names the winner, table fits at 390 with 16px+ text.

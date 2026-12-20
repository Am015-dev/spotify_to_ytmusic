# G3 vision critic, pass 7: gloamwar (staging build after 4613901d, not deployed)
Shots: title, ?scn=gw-table, gw-company (relic walk), gw-card at 2048x1146 and 390x763 (DPR 2). No page errors. PNGs omitted. Title has only Start/Chapters, so scenarios were used for in-game states.

## Critique-6 defects
- N1 HIGH relic-walk camera over-zoomed (desktop): PARTLY FIXED. The "?" marker and hero head are now inside the frame, but the camera still sits ~3x on the hero: a giant yellow hex cluster, the board is a cropped slice with no sense of the whole map. Phone is the same (fine there, the frame is full width).
- Right column empty in relic walk: NOT FIXED. Right column below the one line is ~900px of bare wood, with only "How a turn goes" (open, 6 long paragraphs) at the top. Left column is also half empty below the dice-faces card.
- N2 no visible hand: FIXED. A "Hand: 2 cards" row with Zoe's Call / Ambush at the Ford chips shows in both sizes. (Chips are small on desktop, ~14px text; phone row text is fine.)
- N3 card face: PARTLY FIXED. Gap and rotation are gone and the ability line is readable on desktop. But the art is a blurry, dark portrait of a man for "Zoe ... she" (wrong and low quality), and on phone the ability text is cut off at the card bottom ("+2 strategos re-" clipped).
- N4 dice-faces gaps: FIXED. Rows are tighter (~68px pitch); left column still ends 450px short.
- N5 phone action list cut: NOT FIXED. In table state the action list is not shown at all; it is a horizontal strip squeezed beside the hand row ("Choose an acti.. swipe") and hidden. A first-timer sees dice and a hand but no way to see actions.
- N6 dice tray bar: PARTLY FIXED. Desktop tray is now a compact capsule with the dice; phone tray is fine in table state. Phone tray in relic walk is a 60px bar saying "Your dice come back here" (still low contrast pink on maroon, still dead space).
- N7 step label size: NOT FIXED on desktop (~14px labels).
- M1 "How a turn goes": NOT FIXED. Collapsed in table state, but auto-open and long in the relic-walk state (inconsistent, a six-paragraph cheat sheet).
- M4 undo icon: FIXED (equal weight now). Title phone/desktop: still FIXED.

## New defects
- N1 MED phone (card): the close X (red disc) sits over the undo button in the top bar and covers half of it.
- N2 MED both: dice "Recover" row reads "ECCX ... MXCCAMC" in the log ("Dice: Empire ECCX · Night Court MXCCAMC · hunt 1") and the small die-icon strips above the dice (7 red icons + watch box) carry no label; a first-timer cannot tell what they are.
- N3 LOW desktop: hand chips and action sub-lines are 14px, under the 16px rule.
- N4 LOW desktop: relic-walk instruction ("Tap the relic to walk, or a city to rest") is in the right column ~1000px from the hero it points at (rule 10); phone banner is close to the map (fine).
- N5 LOW phone: top-HUD labels still tight ("CORRUPT" with its bar); readable.

## Scores (1-10)
- layout 6 (table state is full and good; relic walk leaves a dead right column and over-zoomed map)
- legibility 7
- clarity of state 7
- feel 7
- phone 6 (actions hidden in a swipe strip, card text clipped, X covers undo)

Top 3: (1) relic-walk state: zoom out to show the road ahead, and hide "How a turn goes" or keep it collapsed; (2) phone: show the action list as a visible row/sheet instead of a swipe strip, fix the card clipping and the X over undo; (3) replace the card portrait (wrong gender, blurry).

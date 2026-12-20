# G3 vision critic: perch-and-plume (staging build after a72474ec, not deployed)
Shots at 2048x1146 and 390x763: title, quick-game setup, keep screen, action choice (real flow), ?scn=pp-board (mid-game), pp-play (pick a bird), die-pick decision, lessons 1 and 5 of the tutorial (the coach moments), ?scn=pp-result (end). No page errors. Staging has no media/ folder, so I linked the live one for the shots (broken-image boxes otherwise).

## Scores (1-10)
- layout 5 (desktop title and setup are a 360-520px column on a 2048px page, half the screen empty; board and result are good)
- legibility 6 (phone board labels ~10-11px, lesson map labels sit on top of what they name)
- clarity of state 7 (action tiles, Best badge, round goal, "8 actions left" read well)
- feel 6 (painted row backdrops fight the slots; end screen is pleasant but sparse)
- phone 6 (all four actions fully visible; hand is cut at the bottom edge; lesson card parks at the top, far from its target)
Pass bar (every row >= 7, no HIGH): NOT MET.

## Defects
- H1 HIGH, desktop title: content is one 360px column with 90px bird thumbnails; the lower 50% of the page is bare sky (the background crop shows only cloud). Fix: at >= 1200px wide put the title block left and a row of 3 large bird cards (>= 220px wide, natural aspect) right or below, or scale the whole column by 1.5x; crop the background to the landscape half (background-position: center bottom).
- H2 HIGH, desktop setup: panel is 520px wide, but "Start the year" and "Back" stretch 1930px across the page (a ~70px tall bar), and everything below y=620 is empty. Fix: give the buttons the same max-width as the panel and centre them (or put them inside the panel); enlarge the panel to ~720px on wide screens.
- M1 MED, phone lesson card (lesson 5, and likely every lesson): the card sits at the top and covers the hint buttons' row, scores, feeder and bird tray, while the glowing "Play a bird" target is at the bottom. Breaks UI-BAR rule 10 (bubble next to its target). Fix: dock the card on the side with room (above the action sheet when the target is in it) and keep it <= 130px tall.
- M2 MED, desktop lesson 1 (screen map): the labels cover what they name ("Birdfeeder" hides the food dice, "Scores" hides the "board" link, "Deck" strikes through "Deck 105", "Hints" overlaps the Hints button text), and the leader lines cross the whole board. Fix: place labels in empty margins only; shorten leader lines to end at the element edge; draw no line longer than ~250px.
- M3 MED, phone hand: cards are cut by the bottom edge in the action state (names visible, art cropped) and the third bird needs a swipe with only a faded edge as hint. Fix: reserve the hand row height in the sheet so one full card row fits, or add a "3 birds >" chip.
- M4 MED, phone board text: slot labels (+1 food, +2 eggs), cost badges and the row names are about 10-11px. Rule 1 asks for >= 13px. Fix: raise the row-label and "+N" font to 13px and drop the "free" ribbon size to match.
- M5 MED, desktop board: the painted row backdrops (forest, wheat field, sea) are full-strength behind empty slots, so slot cost badges and dashed edges compete with brush strokes (worst in wetland). Fix: dim the backdrop to ~35% and put a flat dark tint under empty slots, keep art full-strength only on filled slots.
- L1 LOW, desktop: "Best" badge on the top-right action tile is clipped by the tile edge in pp-board. Fix: add 8px top margin to the tile grid or draw the badge inside the tile.
- L2 LOW, desktop result: the end card is a small centred column on a huge painting; the portrait avatar is a random painting with no tie to the game. Fix: add each player's best three birds as a row under the totals and use bird art in the avatar slot.
- L3 LOW, phone setup: ~170px empty band under the buttons; fine, but the Back button could be a text link to cut height.
- L4 LOW, lessons 2-4 (screen, how to win, rounds, one action) are read-and-Next steps with no target; UI-BAR rule 11 says merge or delete them.

## Not seen
A coach bubble did not appear in the normal Quick game flow (Hints start off), so the lesson check used the 22-lesson tutorial (lessons 1 and 5 only). The mid-game decision on phone was the 4-action sheet and the die-pick prompt; both fully visible.

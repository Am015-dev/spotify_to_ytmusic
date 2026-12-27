# Newcomer test of Perch and Plume, 27 Dec 2026

**Fix 1 to 4 first: they spoil the first five minutes.** No code was changed. Build tested: 5977f619.

- **Played by taps, phone 402x724 and laptop 2048x1085:** the first game to its end (phone 71:69, laptop 76:68) and one normal game with all five boxes to its end (phone, with the pair map, 139:96; laptop, without it, 106:121). Also the start of story stop 1 and page 1 of How to play.
- **Console and page errors: none. No game got stuck.**
- **Effects:** both odd/even goals in `content/x6.json` say the same as the engine; the odd one was seen counting right (4 and 3 birds). The three base rival cards in `content/x3.json` match `AUTO_CARDS`. Its duet rival card is not in the engine. The final sums I added up are right. No wrong effect was seen, but the content files cover only these few cards.
- **Limits:** I played the opening turns by hand at real speed. After that a script tapped the real buttons with moves picked by the game's own computer player, animations 4 to 8 times faster. In the first game it also asked for a plan on most turns, so some notes may have been hidden. Solo, 3 or more players, pass-the-device and the rest of the story were not played.

## The ten worst

| # | Where, and how to get there | What happened | What I expected | Smallest change |
|--|--|--|--|--|
| 1 | Both. First turn, touch a die in the feeder. [Picture 1](1-why-text.jpg) | The "why not" bubble has cream text on cream, and half of it is off the phone. It says "The forest row takes food", but nobody can read it. All "why not" bubbles use this style. | A readable reason | `src/table.css:122` `.nopefx`: add `color:var(--ink)` (or the game's dark text colour) and `transform:none`. The old rule in `src/head.html:316` still sets both. |
| 2 | Both rules, seen on the phone. First turn, touch Grassland. [Picture 2, left](2-lesson.jpg) | The row glows as a good choice. The line says "No nest has room for an egg: pick another row", yet the big yellow button is "Use the grassland". Touching it spends the turn for nothing. | No glow and no yellow button | While no nest has room, do not light the row, and make the button plain: "Use it anyway". |
| 3 | Phone. First turn, "A plan?". [Picture 2, middle](2-lesson.jpg) | It says draw cards, although all three birds can be played, one of them for 5 points. The reason ("a fuller hand gives you better birds") does not say why to wait. The same sentence came back on turns 11 and 15 with a playable bird in hand. | The lesson starts with playing a bird | In the first game, while a bird can be played on a free space, plan that bird. |
| 4 | Phone. First game, first screen. [Picture 2, right](2-lesson.jpg) | "Six ways:" but only 1, 2, 5 and 6 are shown. Round goals (3) and the bonus card (4) are missing, and the Total row is cut. | Six ways | `src/coach.js` `aimTags`: on the phone put 3 on the Goals tab and 4 on the bonus card, which is on screen. |
| 5 | Phone. Starting hand, in the full game and story stop 1. [Picture 3, left](3-choose.jpg) | I must choose "Birds with a cavity nest" or "room for 2 eggs or fewer", but these cards show no nest and no egg number. The laptop shows both. | The facts the choice needs | Put the nest and egg badge on the phone cards of `showKeep`. |
| 6 | Laptop, all boxes: use a row with Tidal Falcon. [Picture 4](4-powers.jpg), [Picture 3, right](3-choose.jpg) | "Tuck which card?" lights 3 of 6 cards. The rule is wings under 65 cm, but no card, nor the card in full, shows its wings. All "too big" and "caught it (28 cm)" results are luck to a newcomer. | Wing size on the card | Add "Wings 33 cm" to the card in full, and "under 65 cm" to the question. |
| 7 | Both, all boxes: end of the game. [Picture 5](5-result.jpg) | "Details" is squeezed to no height behind "Play again", so the score cannot be explained. On the laptop the last row of the table touches the buttons. | Details as in the first game | Let the result page scroll, with room under it for the buttons. |
| 8 | Phone, base mats: the wetland spaces with a trade. [Picture 6, left](6-phone-table.jpg) | They show only "→+1". The price, an egg, is drawn 0 pixels wide. Forest and grassland show theirs. | Egg →+1 | `src/table.css:164`: give `.gt .egi svg` a size like the other icons. |
| 9 | Phone, all boxes: take birds by a power (Nimble Brolga, "draw 2 cards"). [Picture 6, middle](6-phone-table.jpg) | The "Birds" tab is gone while the next question waits (seen twice), so I cannot look at the birds for sale. | The tab stays | `src/flow.js:39`: do not add `gone` when the thing that flies starts from a tab. |
| 10 | Phone, pair map: Goals tab, and each round end. [Picture 6, right](6-phone-table.jpg) | The goals show "2:2" but not what they pay. Then +2 each, +3 each, +4 each, and +5 to 0. It never says that only the leader scores. | The points before the round ends | Add "+2", "+3", "+4", "+5" to the four lines and "only the leader scores" once. |

## Also unclear

**Lessons and first game**
- Phone hand: only two cards fit and nothing shows that there are more. The third bird of the first deal is never seen unless you swipe. Let the next card peek in, or write "3 birds".
- Phone hand cards leave out the habitat name and "Row used:" / "When played:". "Everyone gains 1 fish" does not say when.
- Velvet Kinglet on turn 2 (laptop): played for its gift, then "no second bird to play". Say so before the button is touched.
- "You play Willow Grebe: 8 points", then "You made 7 points". The egg that paid is not named. Say "8 points, 1 egg paid".
- The star marks every bird in the first deal, because the bonus card counts any bird with an egg. It tells nothing there.
- Harbour Grackle asks "tuck a hand card for 1 point?" but also lays 1 egg. The question hides half the gain.
- Brook Osprey: "everyone gets one too". One what? Say "1 fish".
- Goals and bonus cards say "cavity", a power text can say "hole". Use one word.
- A tie at a round goal gives fewer points than "most" promises, with no word why. Say "tie: shared".
- The note in `src/coach.js` says the first goal is birds in the forest. The game deals "Cavity nests with an egg", which is harder to explain first.
- Laptop, first screen: the tags for ways 3 and 4 cover the goal points and the bonus card text they point at.

**All boxes**
- The hummingbirds come with no lesson before the first choice. "A hummingbird action: for which row?" and "One step up: which token?" arrive on turn 1 (laptop); the note about them came on turn 5.
- The table opens at -15 points. The reason is one sentence on the page before and is not on the table.
- Laptop mat: "new dice" and "new birds" do not show that they cost 1 food. The phone shows the food but only the word "new".
- Red rings mean "you may touch this" on one card and "this food is missing" on another. Use another colour for missing food.
- Umber Larch Lapwing: "A hunter? Lay 1 egg here." Nothing marks which birds are hunters.
- "Matching Nests: a pair 1, all three 3", then "1 point each". The second line contradicts the first.
- Rust Flycatcher reports "looks for one". One what, and did it find it?
- The pair map's signs (<50, 50+, a bird's head) are not explained beside it.

**Pages and small texts**
- Set-up page: "Start the year" and "Back" float over the choices and hide the boxes, on both sizes.
- "All extras" leaves the pair map off.
- "caught a fish!." has two end marks.

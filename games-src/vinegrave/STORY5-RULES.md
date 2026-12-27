# The second story (box x5): what is built

Six chapters for one player, or two together, against a rival crew. Read page by page from the public story book, the twelve chapter cards and the path sheet (22 Dec 2026). Names and texts are ours. Engine: `src/tale.js`; screens: `src/boxes-s5.js`; tests: `tale-test.js` (94 rules, `--md` prints them).
Start: Rivals and island > More for the table > The second story. Off by default; nothing of it runs in another game. It is not the journey and does not touch it.

## For every chapter
Set up for two (one more than play). No camp space closed. Crew with all five action tiles on the bold side. I start odd rounds, the crew even ones. 2 coins at the start. Any of the ten leaders, any of three levels, chosen again for each chapter.
New items, artifacts and helpers of this box stay out until earned; its guardians and idols are in; its places are not used.
Three tasks a chapter: the card on top of the deck, and a sign (`?` = free choice). In chapter 6 points instead (3, 4, 5).
Chapter score = mine minus the crew's. A loss: play it again, or accept it (-10, and a penalty in the next chapter).
Signs are marked on eight paths (heart 9, mask 6, paw 8, drop 7, feather 8, hat 5, stone 7, gold 9 places; seven crossings that count for both; 14 plot points, each a card under the deck of the next chapter).
End: heart + 2 x mask, or feather + paw + hat, or gold + stone + drop, the highest; total up to 19, 59, 99 or more: twelve endings, and one for a lost last chapter.

## Chapters (goal; what is new)
1. Near shore. Beat the guardian on the right stone of step 6 (3 tablets). Fog from step 2: a Boot for each find pushes it one step. Wreck in place of the compass camp, 4 uses. Eight meetings. No extras. Crew: no Discover, a second (calm) Buy an item.
2. Far shore, 4 rounds. Temple before the crew. An item that costs 3 on every place. A beaten guardian pays for a step. Other gifts on steps 1 to 5. Crew: Hunt becomes a calm Climb, in round 4 the bold Climb is last.
3. Near shore. Three tunnels (2, 2, 3 guardians) and the temple. Tiles bar steps 3, 5, 7. Crew starts with an 11 tile.
4. Far shore. Water to steps 1, 2, 4, 5, 7. Magnifier and professor to the temple. Camps gone after round 2, two hills open. Crew: no Hunt, its climb takes all items.
5. Far shore, water stairs. The convoy moves after each of the crew's four dig tiles along 13 places; a stall card above its column, or a guardian gift beside it, sends it back.
6. Far shore, root caves. Two rites: an idol on step 3 before the fourth fear tile, an idol on step 5 before the last tile. Nine guardians; after the first rite three of them bar step 3 at a time. No temple tiles.

## Read this way (the book leaves it open, or two pages differ)
- Chapter 5: the chapter page says "otherwise you win after round 5"; the chapter card also asks for the magnifier in the temple. We follow the chapter page.
- Chapter 4: step 3 shows no points for the notebook, so it scores 0 there.
- Chapter 6: the sign of each meeting is on the back of the card, which is not public. Each front picture fits exactly one sign; we matched them that way.
- Chapter 5, stall columns: our stall runs from items to artifacts, the printed one the other way, so column 1 is our last place. The card that counts is marked "Convoy".

## Two players together
Two people on one screen, or you and a computer partner (plays at Hard strength, starts on the Easy rules of a chapter). Its own story sheet, beside the one for one player.
Engine: `src/coop.js` (turn order, message birds, shared meetings, task cards, doubled tasks) and the `two` lines of `src/tale.js`; screens: `src/boxes-duo.js`; tests: `tale2-test.js` (28 rules, `--fuzz 6`, `--play 4 easy`). Facts and rulings: content/x5-two-player.json.

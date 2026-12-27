# First look by a new player: the parts of 27 Dec

Build of 27 Dec (75c8b749). Phone 402x724, laptop 2048x1085, 1 easy rival, base box plus the parts named. 18 games by taps on the page: walled capital 5, wheel 5, market city 2, map 5 (Coast to Coast 3, Low Coast, Two Lands), toll houses with the arcade 1. Toll houses, arcade, fair tiles or a village rule ran beside the others too.
A script did the tapping (random or the computer's square), I read the pictures. Two games ran to the final count, the others were stopped after 2 to 4 minutes. No console error, no failed file, no dead end.

"Seen" = on the screen. "Code" = read in the source, not seen in play.

| # | Fault | How to get there | Expected | Picture |
|---|---|---|---|---|
| 1 | **Plague: empty white circles in place of my followers.** You cannot see whom you send home. The picture `xpSvg('meeple')` holds only a shadow. Seen, phone and laptop. Code: the same empty picture is used for "Farmer" at the end of the capital (bf.js:329), for "Add one" of the field signs (exp-ui.js:566) and in two rows of the rules (rules.js:173, 175). | Wheel of luck, play until the hog stops on Plague | My red figures in the circles | 1 |
| 2 | **The rival builds a toll house, the game says "Cobalt keeps the followers back."** Seen, phone and laptop; the diary has it right. `toll`, `arc` and `arcr` are missing in the list in show.js:27, so (code) an answer to an arcade swap gets the same wrong words. After my two swaps no words said yes or no. | Toll houses, watch the rival's turns | "Cobalt puts a toll house." / "Cobalt agrees to the swap." | 1 |
| 3 | **A follower put on the wheel: "Crown. You takes the outlaw."** That box was off. Wheel and crown box share the event name `crown` (engine-exp2.js:333, show.js:59). Also wrong grammar. | Wheel of luck, follower step, wheel button, tap 3 or 6 | "You put a follower on Luck." | 2 |
| 4 | **Toll income and village cost both read "finished feature, 0 tiles".** Seen: "You +3: finished feature, 0 tiles" and "You −2: finished feature, 0 tiles". `scoreCap` (bf.js:84) knows neither `toll` nor `vil`. | Toll house at a road with travellers, finish it; or map with "2 points", tile on a village | "You +3: toll, 1 group of travellers"; "You −2: a village" | 1 |
| 5 | **Wheel tiles show no wheel mark.** 19 tiles move the hog 1, 2 or 3 sectors, but nothing on them says so, in the hand, on the map or on the box page. `whl` is never drawn. The content (x15.json) has the sign. | Wheel of luck, any tile named "wheel mark" | A small wheel with 1, 2 or 3 on the tile | 2 |
| 6 | **Big map on the laptop sits in the bottom corner.** Half the table is empty, while the map runs under the side panel, the hint bar and the tray. Squares are 35 px. | Country map, Coast to Coast, Map markers, laptop, first turns | The map in the middle, as large as the free table | 3 |
| 7 | **The enlarged new tile hides what you must tap (laptop).** a) "Toll here" sits on the corner of the new tile, its crossroads is hidden below. b) Near the lower edge the follower spot is half behind the hint bar. | a) market city + toll houses; b) wheel + toll houses, tile at the bottom of the map | The crossroads visible; the tile above the bar | 4 |
| 8 | **Arrow pills ("2 more") cover the spots they stand beside (phone).** Two rivals in the arcade swap, one toll spot, one hidden tile to look at. | Arcade, "Swap with whom?"; toll house on a wide map; Coast to Coast, "Look" | Pills only over free ground | 5 |
| 9 | **Big map on the phone opens with squares of 30 px**, also the yellow ones to tap. Text rule elsewhere is 44. Later turns zoom to about 54. | Coast to Coast, phone, first turn | Start near one start village | 5 |
| 10 | **Capital: my spot shows the overseer, not my figure,** and nothing says what a quarter does or why only one is offered (I had only the abbot left). "Put a follower inside, or not" gives no reason to do it. | Walled capital, finish something that pays only the rival | My figure; "Castle: helps in towns", "Minster: priories" | 4 |
| 11 | Village rules: no sign on the yellow square that it is a village, so −2 comes as a surprise. With markers the grey chip covers the little house as well. The rules page lists all three rules and does not say which one is on. The free tile says "Extra turn!" without "village". | Map with a village rule | "Village −2" on the square | |
| 12 | Arcade: the button "Town bonus" is not explained, and you may choose only once. | Lay the arcade | "Open towns count as finished at the end" | |
| 13 | Coast to Coast is not named in the marker rules. They speak of "Eastern Plains and Western Range"; a new player does not know these are the same map. | How to play, "Map markers, maps 4 to 11" | The name in that line | |
| 14 | Wheel: the rules say "crown space", the wheel shows blank white discs. The numbers 3 and 6 have no words. The hog stands on the word "Luck". | Wheel of luck, wheel button | A crown on the disc; "3 when the hog stops here" | 2 |
| 15 | Extras page: a second start box switches the first off without a word (capital, wheel, market city, map). | Switch on the capital, then the map | "The capital is off: only one start" | |
| 16 | Wagon, mint and book points come without words or a picture, only in the diary. Code (engine-exp2.js:452-454), not seen. | Market city, follower in a trade | "You +4: books" | |
| 17 | Laptop: spots to tap are 36 px. Names in the capital, the market city and on the wheel shrink with the map and cannot be read on the phone after some ten tiles. | Any of the three | 44 px; names hidden or kept large | 5 |
| 18 | The card "Your follower: scores when..." stays 5 seconds over the buttons (Town bonus, Back, yellow squares). | Tap an own follower, then go on | Gone with the next step | |
| 19 | Box pages: the same rules again on every tile card (the ten maps: 78,000 letters). On the phone the tile picture stands in the middle of a card longer than the screen. | Boxes and cards, Country maps or Wheel of luck | Rules once at the top, picture at the top | |
| 20 | Two names for one box: "Fair-city markets" and "The market city"; "City festival promo" and "City festival". Extras is a 400 px strip on the laptop. Labels for screen readers: "Swap him: You’s follower", "Put a abbot". | Boxes and cards against Extras | One name each | |
| 21 | A first start has 42 extras on. That is a lot for somebody who has never played. Perhaps wanted. | Open the game for the first time | A question or fewer boxes | |

## Compared with content/*.json
- Same: wheel (order of sectors, crown spaces, outer edges), market city (order of trades, edges of the four double tiles), toll tiles (sides, travellers), fair tiles, two uses of the arcade, village costs.
- To decide: wheel tax. EXPANSION-RULES.md says 1 per follower plus 1 per banner; the game and its rules page count (followers + banners) for each follower. x15.json and x5.json hold no rule texts, so I cannot say which is printed.

## Not reached
Sending a follower out of the castle, smithy or minster; market farmers at the end of the capital; the rival laying the arcade (my answer to a swap); the town bonus at the final count; the end of a map game.

# Cauldron Fair: the first game in 4 stages (27 Dec, not published)
One real game of 4 days against easy Odo, base box, real rules. Code: src/stages.js, src/stages.css; test: stages-test.js. Pictures: phone.jpg, laptop.jpg.
Stages: 1 Draw and stop (day 1), 2 Buy chips (shop + day 2), 3 Rubies and flask (shop + day 3), 4 The last day (last shop, day 4, points row by row, "Play the full game").
Arranged: my first chips on day 1, the bought chips early on day 2, the four fortune cards. Undo is free; own save, the normal saved game is not touched; "I know this" really plays the rest of the stage.
Fresh helper (pictures only, phone), in their words: "Most points at the end. Draw chips one by one, stop when you like, whites over 7 explode. Coins buy up to two chips for later days. 2 rubies move your start or refill the flask. On the last day 5 coins = 1 point."
They won 15 to 11, then played 3 days of the full game with a plan. Alone? Yes for draw, stop and shop; unsure of the cost of an explosion and of chip powers.
Repaired once after that (not shown to a second helper): the cost of an explosion, cut chip text in the shop, the empty flask, the ruby-space points, which space pays, the rubies counted last.
Tests: stages-test phone, laptop, skip and reckless pass; phone flat passed before the repair. 24 of 24 scenarios (start, boxes, board, UI) and guard pass.
lessons-test phone: "the card did not follow the drag", the same without this change.
Still weak: chip powers are only told on a tap; "Place none" lies where Draw was; the rat badge covers the coins/points key; stalls move when the ruby box appears; short fortune texts ("even boomed").

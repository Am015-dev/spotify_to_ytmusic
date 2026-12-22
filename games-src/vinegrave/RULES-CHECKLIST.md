# Vinegrave rules checklist

Every rule of the published rulebook (its name is deliberately not written), numbered. Each id has one headless assertion in `logic-test.js`
against the real engine; the expected numbers are the published ones. `node logic-test.js --md > RULES-CHECKLIST.md` writes this list.
The cards, places, guardians, idols and extras are compared one by one in `card-test.js`.


## A. Setup

- **A1** Each deck: 2 Dread, 2 letters (coin), 2 notes (compass); one letter and one note show a Jeep, the others a Boat; Dread shows a Boot.
- **A2** Opening hand of 5 cards, 1 card stays in the deck.
- **A3** Starting goods by turn order: 2 coins | 1 coin 1 compass | 2 coins 1 compass | 1 coin 2 compasses.
- **A3b** Who starts is chosen by the table; the starting goods go by turn order from there.
- **A4** Each player has 2 explorers.
- **A5** Magnifier and notebook start below the climb; no helper yet.
- **A6** 5 open camps, 8 hidden ruins, 4 hidden deep ruins.
- **A7** An idol lies face up on every hidden place, a second one face down on the deep ones: 16 idols.
- **A8** Second space of a camp: none with 2 players, two with 3, all five with 4.
- **A9** Card row in round 1: 5 items and 1 artifact.
- **A10** 12 helpers in three stacks of 4, silver side up.
- **A11** Temple tiles: six stacks (11, 6, 6, 2, 2, 2), each as high as there are players.
- **A12** 18 extras for the first: one per player waits in the temple, one on most stones; step 7 only with 3 or more, two stones only with 4 players.
- **A11b** 24 temple tiles in the box: six stacks of one per player, with 4 players all are used.
- **A13** Component counts: 40 items, 35 artifacts, 19 Dread, 15 guardians, 10 ruin tiles, 6 deep ruin tiles.
- **A14** The Dread supply holds what the starting decks do not use.

## B. Turns and rounds

- **B1** One main action, then the next player.
- **B2** Any number of free actions before the main action: they do not end the turn.
- **B3** A turn cannot consist of free actions alone: you then do a main action or pass.
- **B4** Passing ends your round; the others go on, also several turns in a row.
- **B5** The round ends when all have passed: explorers come home, helpers wake.
- **B6** The start marker moves one seat each round.
- **B7** 5 rounds, then scoring.
- **B8** You draw up to 5 cards at the start of a round.
- **B9** Cards left when you pass: each one is kept or goes to the play area, as you choose.
- **B10** The play area is shuffled and goes under the deck; a card bought this round lies above it.
- **B11** The deck is never shuffled inside a round: when it is empty you draw nothing.
- **B12** Card row by round: items 5 4 3 2 1, artifacts 1 2 3 4 5.
- **B13** At the end of a round the item and the artifact beside the moon marker leave the game.
- **B14** After a purchase the row slides towards the marker and a card of the same kind comes in at the far end.

## C. Dig and travel

- **C1** Camps: 2 coins, 2 compasses, 2 tablets, 1 arrowhead, and a jewel for a used-up card; each costs a Boot.
- **C2** The jewel camp: use up one more hand card for the jewel, or leave it.
- **C3** A Boot is paid by any sign, a Jeep or a Boat by itself or a Plane, a Plane only by a Plane.
- **C4** 2 coins hire a Plane at any time; 1 coin does not.
- **C5** Two signs: two cards, or one card that shows two signs.
- **C6** You may pay with a better sign and choose the cards yourself; a wrong choice is refused.
- **C7** An occupied space is closed for the round.
- **C8** A second space costs two Boots and may be taken by the same player.
- **C9** With both explorers out you cannot dig or discover.
- **C10** Signs that were made ready are lost at the end of the turn.

## D. Discover

- **D1** A ruin costs 3 compasses, a deep one 6, plus the trip.
- **D2** Order: pay, idol and its gift, the place and its goods, then the guardian wakes.
- **D3** A deep ruin gives two idols; only the face-up one gives its gift.
- **D4** A found place is open to all from the next visit, for the trip alone, also beside its guardian.

## E. Guardians and Dread

- **E1** You beat a guardian where your explorer stands, as your main action: 5 points and it lies in front of you.
- **E2** Not where only a rival stands, and not without its price.
- **E3** Some guardians also cost a trip sign.
- **E4** Its gift works once, as a free action; some gifts are a trip sign for this turn.
- **E5** It stays worth 5 points when the gift is used.
- **E6** Coming home from a place with a guardian: one Dread card per explorer, also when a rival woke it.
- **E7** No Dread when the guardian was beaten.
- **E8** A Dread card is -1 point, has no effect, and pays one Boot.
- **E9b** 10 fear tiles in the box; when they are gone, nothing more is taken.
- **E9** When the supply is empty you take a fear tile worth -2 instead.

## F. Idols and shrines

- **F1** An idol is 3 points, in a shrine or not.
- **F2** Empty shrines score 1, 2, 3 and 4; they fill from the left.
- **F3** Setting an idol is free and gives one of five: a jewel for a coin, an arrowhead, 2 tablets, a coin and a compass, or a card.
- **F4** Four shrines, each used once; several idols in one turn are fine.

## G. Buy a card

- **G1** An item costs coins and goes under your deck.
- **G2** An artifact costs compasses and works at once, without its tablet.
- **G3** Not without the price.
- **G4** Prices 1 to 4, points 1 to 3; every artifact shows a Plane.
- **G5** When a stack is empty its cards are no longer replaced.

## H. Play a card

- **H1** Letters and notes are free actions; a card without the free sign is your main action.
- **H2** An artifact from your hand costs 1 tablet and is always a main action.
- **H3** Exile takes a card from the hand or the play area for good; Dread returns to the supply.
- **H4** A fear tile can be exiled in place of a card.
- **H5** Use up a card: it goes to the play area without effect, then you get the reward.
- **H6** A card that exiles itself leaves the game.
- **H7** Pick two of four: two different ones.
- **H8** Relocate: an explorer on the board moves to a free place without a trip and uses it.
- **H8b** An effect with two parts works as far as it can: the gold polisher brings his compass also when there is nothing to change.
- **H9** Use the goods of places without going there, also when a rival stands there.
- **H10** Beat a guardian for nothing: only where you stand (the trap: also where nobody stands).
- **H11** Buy cheaper: the price never drops below nothing.

## I. The climb

- **I1** You pay the bridge you cross. Prices, step by step.
- **I2** You only reach stones joined to yours: from the right stone of step 1 only the right one of step 2.
- **I3** The notebook never passes the magnifier; the same step is fine.
- **I4** The magnifier gets a coin on step 1, a compass on steps 2, 3, 4, 5 and 7, a card on step 6.
- **I13** The notebook on steps 5 to 7: 3 compasses, an artifact for nothing, a guardian beaten for nothing. Its points: 0, 1, 2, 4, 6, 8, 10.
- **A15** Travel signs of the ruins on the first side: Jeep, Jeep, Boat, Boat twice; deep ruins two Jeeps or two Boats.
- **I5** The notebook hires a helper on steps 1 and 2 and trains one to gold on steps 3 and 4.
- **I6** Only the first marker on a stone takes its extra; the step effect is for everyone, after the price is paid.
- **I7** Temple by order of arrival: 23, 21, 20, 19 points.
- **I8** On arrival you choose one of the extras waiting there.
- **I9** The notebook cannot enter the temple.
- **I10** In the temple a research action buys a tile: 2 points for a coin and 2 tablets, for a jewel, or for a compass and an arrowhead; 6 for two of these side by side; 11 for all three.
- **I11** A tile leaves its stack; an empty stack sells nothing.
- **I12** Research at a discount counts for steps and for temple tiles.

## L. Helpers

- **L1** A helper works once a round as a free action, then rests.
- **L2** The buyer is the exception: using him is your main action (1 cheaper, trained 2).
- **L3** A trip sign can pay a helper: a Boot for an arrowhead.
- **L4** Coin or Plane: a helper can bring trip signs for this turn.
- **L5** At most two helpers.
- **L6** A card can use a waiting helper without taking it.

## J. Scoring

- **J1** Both markers score their last step.
- **J2** Total = climb + temple tiles + idols + empty shrines + guardians + cards - Dread.
- **J3** Goods left over score nothing.
- **J4** Most points win.
- **J5** Tie: first in the temple, then the higher climb, then it stays a tie.
- **J6** After round 5 explorers still come home and take their Dread before the count.

## K. Alone against the rival crew

- **K1** You are second: 1 coin and 1 compass, and the crew starts every round.
- **K2** 10 tiles a round: 5 that block a place by its goods, 5 that act.
- **K3** It plays one tile after each of your main actions, and all the rest after you pass.
- **K4** Level 0 to 5 = how many of its five acting tiles are the bold ones; easy, normal and hard are 0, 2 and 5.
- **K6** The arrow on the back of the next tile settles every tie: left for coin, tablet, jewel, both buying tiles, Discover and the calm Climb; right for compass, arrowhead, both Hunts and the bold Climb.
- **K7** After the last tile, the first used tile of the round shows the arrow.
- **K8** Dig: a free place that gives its goods, the higher row first, then the arrow; if none is free, nothing.
- **K9** Discover, calm: ruins in rounds 1 to 3, a deep ruin in 4, nothing in 5; a guardian wakes in 1 and 3.
- **K10** Discover, bold: ruins in rounds 1 to 3, deep ruins in 4 and 5; a guardian wakes in 2 and 4.
- **K11** Among hidden ruins the lower row comes first, then the arrow picks the end of that row.
- **K12** Its idols: 3 points for each new face-up one, 2 for a double and for every face-down one.
- **K13** Hunt: a guardian where its explorer stands, the higher row first; 5 points. None there: it climbs, without taking a helper.
- **K14** Climb: one step, the bridge by the arrow; the extra on that stone leaves, and the top helper of the highest stack.
- **K15** In the temple it takes a tile of 6 points instead, left or right by the arrow, and none when both are gone.
- **K16** Calm Climb and Hunt rest in round 5; the bold ones do not.
- **K17** Buy: the calm tile takes the card worth least, the bold one the card worth most; ties by the arrow; the row fills up again.
- **K18** It never takes Dread, and its explorers go home when the round ends.
- **K5** It scores its marker, temple tiles, guardians, cards and idols (a double idol 2), never Dread.

## N. The second side of the board

- **N1** Travel signs of its ruins: Jeep, Jeep, Boat, Boat, Jeep, two Boots, Plane, Boat; deep: two Jeeps, Boot and Plane, Jeep and Boat, two Boats.
- **N2** Prices of its climb, step by step.
- **N3** Its points: magnifier 1, 2, 3, 4, 5, 10, 15, then the temple; notebook 0, 3, 4, 5, 8, 12, 15.
- **N4** Step 4 costs an idol that is not in a shrine; it leaves the game with its 3 points.
- **N5** There the magnifier rescues a helper from a stack of one per player: silver, tired, the others stay in order.
- **N6** Steps 6 and 7 give the magnifier a Dread card in the play area; the notebook draws a card and gets a jewel.
- **N7** On step 7 each marker picks one of 2 extras (3 with 3 or 4 players); only that one goes.
- **N8** Its temple tiles: a compass and 2 tablets | a jewel | a coin and an arrowhead.

## P. Cards that look at a stack

- **P1** An item for 3 less: the top card of the item stack can be bought too, also when nothing in the row can.
- **P2** The same for artifacts; if you refuse, the card stays on the stack.
- **P3** Look at the top 3 of your deck, keep one, put one back on top, the rest is played without effect.
- **P4** Draw one or two cards from the bottom of your deck: of two you keep one, the other is played without effect.
- **P5** The item beside the moon marker is dropped, then you take any dropped item for nothing, under your deck.
- **P6** The next hidden ruin of the stack gives its goods and goes to the bottom; no guardian, no idol.
- **P7** The same with a deep ruin, for a compass.

TOTAL 134

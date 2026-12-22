# vinegrave: what is in, what is missing (made by scripts/coverage.py)

### The base game (2020, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Island board, two printed sides (near shore, far shore) | 2 | 2 | in: test logic-test.js A15, N1 | BOOK |
| Player colours / boards | 4 | 4 | in: test logic-test.js A3, A4 | BOOK |
| Explorer figures (2 per colour) | 8 | 8 | in: test logic-test.js A4 | BOOK |
| Research markers (magnifier and notebook per colour) | 8 | 8 | in: test logic-test.js A5 | BOOK |
| Starting cards per player: 2 coin, 2 compass, 2 Dread | 6 | 6 | in: test logic-test.js A1 | BOOK |
| Item cards | 40 | 40 | in: test card-test.js i01-i40 | LIST |
| Artifact cards | 35 | 35 | in: test card-test.js a01-a35 | LIST |
| Dread cards | 19 | 19 | in: test logic-test.js A13 | BOOK |
| Guardian tiles | 15 | 15 | in: test card-test.js g01-g15 | LIST |
| Ruin tiles (level 1) | 10 | 10 | in: test card-test.js r01-r10 | LIST |
| Deep ruin tiles (level 2) | 6 | 6 | in: test card-test.js d01-d06 | LIST |
| Printed camp sites | 5 | 5 | in: test logic-test.js C1 | BOOK |
| Idol tiles | 16 | 16 | in: test logic-test.js A7 | BOOK |
| Helper tiles (silver and gold side) | 12 | 12 | in: test logic-test.js A10 | LIST |
| Research bonus tiles | 18 | 18 | in: test logic-test.js A12 | BOOK |
| Temple tiles (2, 6 and 11 points) | 24 | 24 | part: stacks tested (A11); total of 24 = six stacks of up to 4, no test of the total | BOOK |
| Camp blocking tiles | 5 | 5 | ours: the program closes the spaces itself (test A8), no tiles to see | BOOK |
| Fear tiles (-2) for an empty Dread deck | 10 | None | part: unlimited in code; the box has 10, the book calls them a rare reserve (test E9) | BOOK |
| Rival action tiles (5 camp tiles, 5 pairs calm/bold) | 15 | 15 | part: 10 card ids with a bold flag; which tiles rest in round 5, and the discover/guardian details, are partly our reading | BOOK |
| Coin, compass, tablet, arrowhead, jewel tokens | 91 | None | ours: counted numbers on screen, unlimited; the book says tokens are not meant to be limited | BOOK |
| Moon marker | 1 | 1 | part: round and row behaviour tested (B12-B14); no separate test of the object | BOOK |
| Start player marker | 1 | 1 | part: marker passing tested (B6); no test of the object | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Each deck: 2 Dread, 2 letters (coin), 2 notes (compass); one letter and one note show a Jeep, the others a Boat; Dread shows a Boot. |  | in | logic-test.js A1 |
| Opening hand of 5 cards, 1 card stays in the deck. |  | in | logic-test.js A2 |
| Starting goods by turn order: 2 coins | 1 coin 1 compass | 2 coins 1 compass | 1 coin 2 compasses. |  | in | logic-test.js A3 |
| Each player has 2 explorers. |  | in | logic-test.js A4 |
| Magnifier and notebook start below the climb; no helper yet. |  | in | logic-test.js A5 |
| 5 open camps, 8 hidden ruins, 4 hidden deep ruins. |  | in | logic-test.js A6 |
| An idol lies face up on every hidden place, a second one face down on the deep ones: 16 idols. |  | in | logic-test.js A7 |
| Second space of a camp: none with 2 players, two with 3, all five with 4. |  | in | logic-test.js A8 |
| Card row in round 1: 5 items and 1 artifact. |  | in | logic-test.js A9 |
| 12 helpers in three stacks of 4, silver side up. |  | in | logic-test.js A10 |
| Temple tiles: six stacks (11, 6, 6, 2, 2, 2), each as high as there are players. |  | in | logic-test.js A11 |
| 18 extras for the first: one per player waits in the temple, one on most stones; step 7 only with 3 or more, two stones only with 4 players. |  | in | logic-test.js A12 |
| Component counts: 40 items, 35 artifacts, 19 Dread, 15 guardians, 10 ruin tiles, 6 deep ruin tiles. |  | in | logic-test.js A13 |
| The Dread supply holds what the starting decks do not use. |  | in | logic-test.js A14 |
| One main action, then the next player. |  | in | logic-test.js B1 |
| Any number of free actions before the main action: they do not end the turn. |  | in | logic-test.js B2 |
| A turn cannot consist of free actions alone: you then do a main action or pass. |  | in | logic-test.js B3 |
| Passing ends your round; the others go on, also several turns in a row. |  | in | logic-test.js B4 |
| The round ends when all have passed: explorers come home, helpers wake. |  | in | logic-test.js B5 |
| The start marker moves one seat each round. |  | in | logic-test.js B6 |
| 5 rounds, then scoring. |  | in | logic-test.js B7 |
| You draw up to 5 cards at the start of a round. |  | in | logic-test.js B8 |
| Cards left when you pass: each one is kept or goes to the play area, as you choose. |  | in | logic-test.js B9 |
| The play area is shuffled and goes under the deck; a card bought this round lies above it. |  | in | logic-test.js B10 |
| The deck is never shuffled inside a round: when it is empty you draw nothing. |  | in | logic-test.js B11 |
| Card row by round: items 5 4 3 2 1, artifacts 1 2 3 4 5. |  | in | logic-test.js B12 |
| At the end of a round the item and the artifact beside the moon marker leave the game. |  | in | logic-test.js B13 |
| After a purchase the row slides towards the marker and a card of the same kind comes in at the far end. |  | in | logic-test.js B14 |
| Camps: 2 coins, 2 compasses, 2 tablets, 1 arrowhead, and a jewel for a used-up card; each costs a Boot. |  | in | logic-test.js C1 |
| The jewel camp: use up one more hand card for the jewel, or leave it. |  | in | logic-test.js C2 |
| A Boot is paid by any sign, a Jeep or a Boat by itself or a Plane, a Plane only by a Plane. |  | in | logic-test.js C3 |
| 2 coins hire a Plane at any time; 1 coin does not. |  | in | logic-test.js C4 |
| Two signs: two cards, or one card that shows two signs. |  | in | logic-test.js C5 |
| You may pay with a better sign and choose the cards yourself; a wrong choice is refused. |  | in | logic-test.js C6 |
| An occupied space is closed for the round. |  | in | logic-test.js C7 |
| A second space costs two Boots and may be taken by the same player. |  | in | logic-test.js C8 |
| With both explorers out you cannot dig or discover. |  | in | logic-test.js C9 |
| Signs that were made ready are lost at the end of the turn. |  | in | logic-test.js C10 |
| A ruin costs 3 compasses, a deep one 6, plus the trip. |  | in | logic-test.js D1 |
| Order: pay, idol and its gift, the place and its goods, then the guardian wakes. |  | in | logic-test.js D2 |
| A deep ruin gives two idols; only the face-up one gives its gift. |  | in | logic-test.js D3 |
| A found place is open to all from the next visit, for the trip alone, also beside its guardian. |  | in | logic-test.js D4 |
| You beat a guardian where your explorer stands, as your main action: 5 points and it lies in front of you. |  | in | logic-test.js E1 |
| Not where only a rival stands, and not without its price. |  | in | logic-test.js E2 |
| Some guardians also cost a trip sign. |  | in | logic-test.js E3 |
| Its gift works once, as a free action; some gifts are a trip sign for this turn. |  | in | logic-test.js E4 |
| It stays worth 5 points when the gift is used. |  | in | logic-test.js E5 |
| Coming home from a place with a guardian: one Dread card per explorer, also when a rival woke it. |  | in | logic-test.js E6 |
| No Dread when the guardian was beaten. |  | in | logic-test.js E7 |
| A Dread card is -1 point, has no effect, and pays one Boot. |  | in | logic-test.js E8 |
| When the supply is empty you take a fear tile worth -2 instead. |  | in | logic-test.js E9 |
| An idol is 3 points, in a shrine or not. |  | in | logic-test.js F1 |
| Empty shrines score 1, 2, 3 and 4; they fill from the left. |  | in | logic-test.js F2 |
| Setting an idol is free and gives one of five: a jewel for a coin, an arrowhead, 2 tablets, a coin and a compass, or a card. |  | in | logic-test.js F3 |
| Four shrines, each used once; several idols in one turn are fine. |  | in | logic-test.js F4 |
| An item costs coins and goes under your deck. |  | in | logic-test.js G1 |
| An artifact costs compasses and works at once, without its tablet. |  | in | logic-test.js G2 |
| Not without the price. |  | in | logic-test.js G3 |
| Prices 1 to 4, points 1 to 3; every artifact shows a Plane. |  | in | logic-test.js G4 |
| When a stack is empty its cards are no longer replaced. |  | in | logic-test.js G5 |
| Letters and notes are free actions; a card without the free sign is your main action. |  | in | logic-test.js H1 |
| An artifact from your hand costs 1 tablet and is always a main action. |  | in | logic-test.js H2 |
| Exile takes a card from the hand or the play area for good; Dread returns to the supply. |  | in | logic-test.js H3 |
| A fear tile can be exiled in place of a card. |  | in | logic-test.js H4 |
| Use up a card: it goes to the play area without effect, then you get the reward. |  | in | logic-test.js H5 |
| A card that exiles itself leaves the game. |  | in | logic-test.js H6 |
| Pick two of four: two different ones. |  | in | logic-test.js H7 |
| Relocate: an explorer on the board moves to a free place without a trip and uses it. |  | in | logic-test.js H8 |
| Use the goods of places without going there, also when a rival stands there. |  | in | logic-test.js H9 |
| Beat a guardian for nothing: only where you stand (the trap: also where nobody stands). |  | in | logic-test.js H10 |
| Buy cheaper: the price never drops below nothing. |  | in | logic-test.js H11 |
| You pay the bridge you cross. Prices, step by step. |  | in | logic-test.js I1 |
| You only reach stones joined to yours: from the right stone of step 1 only the right one of step 2. |  | in | logic-test.js I2 |
| The notebook never passes the magnifier; the same step is fine. |  | in | logic-test.js I3 |
| The magnifier gets a coin on step 1, a compass on steps 2, 3, 4, 5 and 7, a card on step 6. |  | in | logic-test.js I4 |
| The notebook on steps 5 to 7: 3 compasses, an artifact for nothing, a guardian beaten for nothing. Its points: 0, 1, 2, 4, 6, 8, 10. |  | in | logic-test.js I13 |
| Travel signs of the ruins on the first side: Jeep, Jeep, Boat, Boat twice; deep ruins two Jeeps or two Boats. |  | in | logic-test.js A15 |
| The notebook hires a helper on steps 1 and 2 and trains one to gold on steps 3 and 4. |  | in | logic-test.js I5 |
| Only the first marker on a stone takes its extra; the step effect is for everyone, after the price is paid. |  | in | logic-test.js I6 |
| Temple by order of arrival: 23, 21, 20, 19 points. |  | in | logic-test.js I7 |
| On arrival you choose one of the extras waiting there. |  | in | logic-test.js I8 |
| The notebook cannot enter the temple. |  | in | logic-test.js I9 |
| In the temple a research action buys a tile: 2 points for a coin and 2 tablets, for a jewel, or for a compass and an arrowhead; 6 for two of these side by side; 11 for all three. |  | in | logic-test.js I10 |
| A tile leaves its stack; an empty stack sells nothing. |  | in | logic-test.js I11 |
| Research at a discount counts for steps and for temple tiles. |  | in | logic-test.js I12 |
| A helper works once a round as a free action, then rests. |  | in | logic-test.js L1 |
| The buyer is the exception: using him is your main action (1 cheaper, trained 2). |  | in | logic-test.js L2 |
| A trip sign can pay a helper: a Boot for an arrowhead. |  | in | logic-test.js L3 |
| Coin or Plane: a helper can bring trip signs for this turn. |  | in | logic-test.js L4 |
| At most two helpers. |  | in | logic-test.js L5 |
| A card can use a waiting helper without taking it. |  | in | logic-test.js L6 |
| Both markers score their last step. |  | in | logic-test.js J1 |
| Total = climb + temple tiles + idols + empty shrines + guardians + cards - Dread. |  | in | logic-test.js J2 |
| Goods left over score nothing. |  | in | logic-test.js J3 |
| Most points win. |  | in | logic-test.js J4 |
| Tie: first in the temple, then the higher climb, then it stays a tie. |  | in | logic-test.js J5 |
| After round 5 explorers still come home and take their Dread before the count. |  | in | logic-test.js J6 |
| You are second: 1 coin and 1 compass, and the crew starts every round. |  | in | logic-test.js K1 |
| 10 tiles a round: 5 that block a place by its goods, 5 that act. |  | part: tile behaviour partly our reading | logic-test.js K2 |
| It plays one tile after each of your main actions, and all the rest after you pass. |  | in | logic-test.js K3 |
| Level = how many of its five acting tiles are the bold ones: 0, 2 or 5. |  | part: the book has bold levels 0 to 5, we offer 0, 2 and 5 | logic-test.js K4 |
| It scores its marker, temple tiles, guardians, cards and idols (a double idol 2), never Dread. |  | in | logic-test.js K5 |
| Travel signs of its ruins: Jeep, Jeep, Boat, Boat, Jeep, two Boots, Plane, Boat; deep: two Jeeps, Boot and Plane, Jeep and Boat, two Boats. |  | in | logic-test.js N1 |
| Prices of its climb, step by step. |  | in | logic-test.js N2 |
| Its points: magnifier 1, 2, 3, 4, 5, 10, 15, then the temple; notebook 0, 3, 4, 5, 8, 12, 15. |  | in | logic-test.js N3 |
| Step 4 costs an idol that is not in a shrine; it leaves the game with its 3 points. |  | in | logic-test.js N4 |
| There the magnifier rescues a helper from a stack of one per player: silver, tired, the others stay in order. |  | in | logic-test.js N5 |
| Steps 6 and 7 give the magnifier a Dread card in the play area; the notebook draws a card and gets a jewel. |  | in | logic-test.js N6 |
| On step 7 each marker picks one of 2 extras (3 with 3 or 4 players); only that one goes. |  | in | logic-test.js N7 |
| Its temple tiles: a compass and 2 tablets | a jewel | a coin and an arrowhead. |  | in | logic-test.js N8 |
| An item for 3 less: the top card of the item stack can be bought too, also when nothing in the row can. |  | in | logic-test.js P1 |
| The same for artifacts; if you refuse, the card stays on the stack. |  | in | logic-test.js P2 |
| Look at the top 3 of your deck, keep one, put one back on top, the rest is played without effect. |  | in | logic-test.js P3 |
| Draw one or two cards from the bottom of your deck: of two you keep one, the other is played without effect. |  | in | logic-test.js P4 |
| The item beside the moon marker is dropped, then you take any dropped item for nothing, under your deck. |  | in | logic-test.js P5 |
| The next hidden ruin of the stack gives its goods and goes to the bottom; no guardian, no idol. |  | in | logic-test.js P6 |
| The same with a deep ruin, for a compass. |  | in | logic-test.js P7 |
| Set-up: the start player is chosen by the table (who last travelled somewhere new) |  | ours: the human in seat 1 always starts round 1 |  |
| Alone: the decision arrow on the next rival tile picks left or right in every tie |  | part: we draw the side at random |  |
| Alone: rival Dig prefers the higher row |  | part: built in rivalTurn; no own test |  |
| Alone: rival Discover narrows to one row first (bottom row for deep ruins), then the arrow; level and guardian are shown on the tile; round-5 symbol means no action |  | part: levels and guardian rounds are our schedule |  |
| Alone: rival Research takes the bonus tile and the top helper of the highest stack; past the temple it takes a 6-point tile |  | part: built in rivalTurn; no own test; on the far shore it also takes a waiting lost explorer |  |
| Alone: rival Overcome with no guarded ruin of its own researches instead, taking no helper |  | part: built; no own test |  |
| Alone: rival buys the lowest value card (calm) or highest (bold) |  | part: built; no own test |  |
| Alone: rival idols 3 points each different face-up one, 2 for repeats and face-down ones |  | part: built; no own test |  |
| Player counts 1 to 4 (alone against the rival crew, or 2 to 4) |  | part: all offered on the title; seats and camp blocking tested (A8), no whole-game test listed per count |  |

### The lost scholar (free solo story) (2021, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Solo story chapters | 4 | 0 | missing | BOOK |
| Story cards and tiles to print | None | 0 | not public: count not found: the official address now redirects to the publisher shop page; a file-share copy did not load; web search gave only the chapter count | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One solo game, no chapters | adds: four chapters played in order, each with its own set-up, goal and special rules | missing |  |
| Chapter set-ups and goals | replaces: not public: see the note | not public: searched the official campaign address, publisher page, file-share copy, web search; its content was rebuilt as the six-chapter story of x5 |  |

### Three extra cards of 2021 (2021, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Extra card A (first crowdfunding extra) | 1 | 0 | not public: type, price, points, signs and function not found; searched publisher rule page for extra cards, four publisher shop pages, web search; the hobby database refused access (403) | LIST |
| Extra card B (second crowdfunding extra): a relic that can copy a rival card effect | 1 | 0 | not public: only that one sentence is public; type, price, points, signs not found; searched publisher rule page for extra cards, four publisher shop pages, web search; the hobby database refused access (403) | FORUM |
| Extra card C (autumn 2021 fair extra) | 1 | 0 | not public: type, price, points, signs and function not found; searched publisher rule page for extra cards, four publisher shop pages, web search; the hobby database refused access (403) | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Market decks as in the box | adds: each extra card is shuffled into its deck (item or artifact) | not public: how to add them is not written on the pages read |  |

### Two solo add-ons: crew goals and fierce crew (2021, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Crew goal cards | 5 | 0 | missing | BOOK |
| Fierce rival tiles (one per action kind) | 5 | 0 | missing: also in the x7 box | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Rival has no goals | adds: each round, before your first turn, 3 of 5 goals are laid face up; a goal the rival already met is swapped | missing |  |
| Rival score | adds: first to meet a goal: you flip it and nothing happens; the rival flips it and takes a 2-point temple tile. Six spare 2-point tiles; three of them change into one 6-point tile when they run out | missing |  |
| Goals | adds: buy an item; buy an artifact; discover a ruin; move the magnifier; have many figures on the board (rival 3, you 2). Free actions count; one turn can meet several | missing |  |
| 3 goals per round | adds: options: 2 or 4 goals; or the first goal is worth 4 | missing |  |
| Calm or bold rival tiles only | replaces: each pair may now be calm, bold or fierce: +1 per bold, +2 per fierce, difficulty 0 to 10 | missing |  |
| Rival has one marker | adds: rival also gets a notebook | missing |  |
| Fierce research | replaces: in round 5 the magnifier moves twice (can take two temple tiles) | missing |  |
| Fierce guardian tile | replaces: after beating a guardian (or researching when none) the rival also moves its notebook, never above the magnifier; the notebook takes bonus tiles and scores | missing |  |
| Fierce buy | replaces: one tile buys two cards of the shown type: highest and lowest value | missing |  |
| Fierce discover | replaces: if that tile is in the game, every rival idol is worth 1 more (4 face up, 3 in the repeat stack) | missing |  |
| The two add-ons | combination: may be used alone or together; with both, the notebook does not count for the magnifier goal | missing |  |

### Leaders and two temples (2021, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Item cards | 18 | 0 | missing: functions not public | BOOK |
| Artifact cards | 12 | 0 | missing: functions not public | BOOK |
| Ruin tiles level 1 | 5 | 0 | missing: rewards not public | BOOK |
| Deep ruin tiles level 2 | 3 | 0 | missing: rewards not public | BOOK |
| Guardian tiles | 5 | 0 | missing: prices and gifts not public | BOOK |
| Idol tiles (4 spare; needed for the ember track) | 4 | 0 | missing: gifts not public | BOOK |
| Helper tiles | 3 | 0 | missing: skills not public | BOOK |
| New card details of this box | 46 | 0 | not public: function of each new card, ruin, guardian, idol and helper is not in the rule book text; searched rule book and web; the hobby database refused access (403) | BOOK |
| Replacement artifact and replacement digging helper (used with leaders) | 2 | 0 | missing | BOOK |
| Research overlay board with two new tracks (mimic, ember) | 1 | 0 | missing | BOOK |
| Leader boards | 6 | 0 | missing | BOOK |
| Leader starting cards | 24 | 0 | missing | BOOK |
| Extra figure (marshal) | 1 | 0 | missing | BOOK |
| Bird marker (hawker) | 1 | 0 | missing | BOOK |
| Case tile (scholar) | 1 | 0 | missing | BOOK |
| Snack tokens (rambler) | 3 | 0 | missing | BOOK |
| Random leader tokens | 6 | 0 | missing | BOOK |
| Camp tent tiles | 4 | 0 | missing | BOOK |
| Second moon marker (variant) | 1 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up of helpers: 3 stacks of 4 | replaces: stacks of 5; far shore: 4, 4 and one of 3 to 5 | missing |  |
| All idols used up in set-up | adds: 4 spare idols (used by the ember track, else boxed) | missing |  |
| New cards and tiles | adds: are mixed into the base decks at once; no other rule change | missing |  |
| One digging helper and one key artifact as printed | replaces: with leaders both are swapped for their new printings | missing |  |
| Same deck and board for all | replaces: each player takes a leader (pick freely or draw); own board and 4 starting cards plus the usual 2 Dread; any colour; turn order and starting goods as usual | missing |  |
| 4 idol slots, filled from the left, five gifts | replaces: leader slots have a blue kind with one extra gift per leader (only in blue slots); slots may be used in any order; the five old gifts work in every slot | missing |  |
| Marshal: set-up | exception: 3 figures. Empty-slot values 1,2,3,4; blue gift: coin-or-compass side shows compass plus Plane sign | missing |  |
| Marshal: camp action | adds: main action once a round: put a free figure on the camp space and use the silver side of a helper still in supply; that figure counts for nothing else and cannot be moved; home at round end | missing |  |
| Marshal: cards | replaces: coin card (car sign); trip card: a compass, or pay 1 coin for two Plane signs (car or plane sign as printed); radio card (free): 1 figure placed coin, 2 coin or compass, 3 coin or compass or tablet, none = cannot be played; hidden-dread card: -2 points, no effect, when exiled gain a Dread card to play area and a compass | missing |  |
| Hawker: bird track | adds: bird marker starts on the first space and moves 1 at the start of every round, also round 1; also by 2 starting cards, the blue gift (compass + bird), or instead of a guardian gift; stays at the last space | missing |  |
| Hawker: calling the bird back | adds: any turn take the reward of its space or any earlier one, bird goes to start; early rewards are free actions; the two ruin rewards (use any found level 1 / level 2 ruin, even occupied) are main actions; not reset at round end; from the last reward choose any of the first three | missing |  |
| Hawker: cards | replaces: coin card; compass or bird +1; bond card (free) by guardians beaten: 0 coin, 1+ coin or exile, 3+ coin or exile or third option (bird and coin); tracking: compass, and if you discover this turn draw 2 guardians keep 1, other to the bottom | missing |  |
| Patron: set-up | exception: coins on rounds II to V of the row; a delivery card starts in hand, then draw 4 | missing |  |
| Patron: income | adds: at the start of rounds II-V after drawing, take that round's coin | missing |  |
| Patron: delivery card | exception: when you buy or gain an item it goes to your hand; never in the deck; back in hand at each round start even from exile | missing |  |
| Patron: cards | replaces: coin, and may exile the leftmost item of the row and refill; compass, or 2 coins to 1 jewel; resource card by items in play area: 0 coin, 1+ coin or compass, 3+ any of three (the third shown on the card: a discounted buy) | missing |  |
| Scholar: own artifact shelf | adds: 3 artifacts from the deck face up beside the board; any artifact buy may take from the row or the shelf | missing |  |
| Scholar: shelf refill | adds: first time the shelf is empty: 1 compass to the case and 3 new artifacts; only once | missing |  |
| Scholar: case | adds: case compasses only buy artifacts; case tablets only pay the use-from-hand price of an artifact; round II, IV give a compass, III, V a tablet to the case | missing |  |
| Scholar: cards | replaces: coin; compass or case-resource/exile option; compass and may swap a shelf artifact with a row one; language card by artifacts in play area (not shelf): 0 coin, 1 coin or case compass, 2+ all three | missing |  |
| Rambler: one figure | replaces: only 1 figure and 3 snack tokens: 2 on the board, the third arrives in round III | missing |  |
| Rambler: reuse | exception: spend a snack to send the placed figure to another ruin: pay the snack price (none, 1 coin or 1 compass) and the usual trip; the left site keeps the snack; you may never return there; others ignore it; leaving a guarded site this way gives no Dread; snacks come back at round end; not used for relocate effects | missing |  |
| Rambler: cards | replaces: coin; compass or (snack on card) use a ruin; coin or (snack on card) tablet plus the gift of an idol on an undiscovered site; scouting: compass, and on discovery draw 2 ruin tiles keep 1, other to the bottom | missing |  |
| Seer: extra Dread | adds: after every draw-up add a Dread card to hand (6 cards); skipped if the deck is empty | missing |  |
| Exiled Dread returns to the supply | replaces: the Seer keeps exiled Dread (also fear tiles) in a ritual pile: no minus points | missing |  |
| Seer: rituals | adds: return 2 Dread: coin and compass; 3: buy an artifact 3 compasses cheaper; 4: beat your guardian for free. Ritual via card effect or blue gift is a main action, not free | missing |  |
| Seer: 4 idol slots | exception: 5 slots with values 1,2,2,3,4; the first and the blue 2 give a Dread card when used (an exile gift may remove it at once) | missing |  |
| Seer: cards | replaces: four cards, each with a travel/compass or coin side, an exile side, or exile-this-card to perform a ritual (only if the pile can pay); the fourth also lets a discovery this turn swap the idol gift for an exile | missing |  |
| Temple of the near or far board | replaces: mimic track overlay, either board side (far side advised): all bonus tiles are secret stacks (one per player), chooser picks one; a second from the same stack is possible by the notebook | missing |  |
| Research track | replaces: mimic: one space holds a face-up artifact of price exactly 3 compasses (redraw until found); only the magnifier goes there, may use it free when arriving; notebook takes the other path even above; nobody can buy it; its row rewards include: use a supply helper then put it under its stack; new silver helper or upgrade; use any found level 1 ruin; refresh two helpers | missing |  |
| Temple reachable only at the top | adds: new tracks: one row below the temple you may research-buy a 6 or 2 tile, two rows below a 2 tile; 11 only from the temple | missing |  |
| Research costs are goods | adds: some steps also cost travel signs | missing |  |
| Track | adds: ember: a face-down guardian bars a row; revealed when any magnifier reaches it; nobody passes until beaten; a research marker there counts as a figure (pay as main action, or card effects; not guardian-moving effects); round end: 1 Dread per own marker beside it unbeaten | missing |  |
| Track | replaces: ember rewards: use any empty level 1 ruin then destroy it and its guardian and put a spare idol there (rediscoverable); one row gives 2 Dread; one gives coin or compass; some idol costs; temple arrival points 28, 26, 25, 24 | missing |  |
| Mimic and ember track numbers | replaces: row prices, row points and tile places are printed only as pictures (book p.19-20): transcribe before building; ember picture is readable, mimic board is not shown large | not public: rule book pictures; web search |  |
| At round end exile 1 item and 1 artifact beside the moon marker | replaces: variant second marker: exile 2 and 2 | missing |  |
| Alone: rival idols | adds: a new idol kind counts 3 for the rival too | missing |  |
| Alone: ember track | exception: rival does not reveal the guardian; its Overcome tile beats the temple guardian first of all; its research passes it | missing |  |
| With or without | combination: leaders and new tracks can be used separately; new tracks are harder and meant for leaders; near/far tracks with leaders are easier | missing |  |
| Card effects on other cards | exception: notes: lens card gives 2 of 3 options after 5 rows; first-aid card: cards looked at must be handled before free actions; camera card reaches the whole row of level 1 ruins; net card applies to all items for the rest of the round; belt card options in any order; splitting rod may exile the card it discarded | missing |  |

### The second story and two more temples (2023, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Item cards | 21 | 0 | missing: functions mostly not public | BOOK |
| Artifact cards | 13 | 0 | missing: functions mostly not public | BOOK |
| Guardian tiles | 3 | 0 | missing: two are birds used in story chapter 1 | BOOK |
| Helper tiles | 4 | 0 | missing | BOOK |
| Idol tiles | 8 | 0 | missing | BOOK |
| Ruin tiles level 1 that draw encounter cards | 4 | 0 | missing | BOOK |
| Deep ruin tile that draws an encounter card | 1 | 0 | missing | BOOK |
| Research overlay board with two tracks (cascade, root) | 1 | 0 | missing | BOOK |
| Waterfall tiles (cascade prices) | 2 | 0 | missing | BOOK |
| Encounter cards (6 story decks: 10, 10, 8, 10, 10, 8) | 56 | 0 | missing | BOOK |
| Function of the new cards, helpers, idols, guardians and encounters | None | 0 | not public: rule book and story book give names and a few notes only; web search found no list; the hobby database refused access (403) | BOOK |
| Leader boards (reporter, tinkerer) | 2 | 0 | missing | BOOK |
| Leader starting cards | 8 | 0 | missing | BOOK |
| Monkey helper of the tinkerer | 1 | 0 | missing | BOOK |
| Gold cogs | 8 | 0 | missing | BOOK |
| Newspaper tiles | 4 | 0 | missing | BOOK |
| Article tokens | 15 | 0 | missing | BOOK |
| Random leader tokens | 2 | 0 | missing | BOOK |
| Story: message birds | 2 | 0 | missing | BOOK |
| Story: chapter overview cards (solo and two-player) | 12 | 0 | missing | BOOK |
| Story: rival figures in red | 4 | 0 | missing | BOOK |
| Story: score sheet pad | 1 | 0 | missing | BOOK |
| Story: fog / tide tile | 1 | 0 | missing | BOOK |
| Story: track reward overlay tiles | None | 0 | not public: shown in the component picture without a number; chapters 2 and 4 use one each | BOOK |
| Story: achievement cards (3 per chapter, among the new cards) | 18 | 0 | missing | BOOK |
| Story: reward cards from the story paths (counted in the story texts, among the new cards) | 14 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| New cards and tiles | adds: for a standard game mix all into the base decks (1 to 4 players); they stay usable for the story | missing |  |
| Ruin stacks | adds: 5 new ruin tiles make you draw from an encounter deck: choose the left effect now or keep the card for the right effect (free action if marked, else your main action), then discard; story marks have no effect in a standard game; chapter 6 cards are story only | missing |  |
| New idols | adds: mixed with the old ones; needed for the root track; one gift: take a 2-point temple tile free (nothing if none) | missing |  |
| Leaders | adds: two more leaders, combinable with x4 leaders; without x4 two simple leaders (panner: base deck with a pan and a hat card; walker: with boots and a watch card, base board) fill 3 to 4 players | missing |  |
| Notebook never above the magnifier | exception: Reporter: may be one row higher; notebook starts on top | missing |  |
| Reporter: articles | adds: one article token under each level 1 and deep ruin space; 2 (two players: 3) feature articles on the board; write = free action: pay one of the site trip signs while standing there; feature articles only by the investigate card | missing |  |
| Reporter: newspapers | adds: draw 2 of 4 tiles, random side; spend a written article on an action (free or main as marked), each once; rows fill top down; a full row of 4 articles opens a blue idol slot (values 2,3,4) | missing |  |
| Reporter: cards | replaces: coin and may move a top supply helper under its stack; reporting by written articles: 0-1 coin, 2+ coin or tablet, 5+ coin and tablet; a compass card; investigate: compass and may pay a sign to write a feature. Blue gift: tablet and Plane sign | missing |  |
| Tinkerer: wheel | adds: wheel with 4 fixed silver cogs and 4 empty gold places; silver turn = rotate 90 degrees, pick 1 of the 2 silver effects on the right; gold turn = rotate, then if the right gold place is filled use that gold cog or both neighbouring silver ones, else one silver | missing |  |
| Tinkerer: gold cogs | adds: 8 cogs in 4 pairs; 3 pairs on rounds I, III, V (pick 1, place in any empty place, box the other), 1 pair for the teamwork card | missing |  |
| Tinkerer: monkey helper | exception: joins at round III; may make 3 helpers; refreshable but never exchanged or dropped | missing |  |
| Tinkerer: cards | replaces: tinkering by gold cogs: 1 coin; 2 adds silver turn; 3+ adds gold turn; other 3 cards include a teamwork card that adds a spare cog; blue gift: coin, compass, silver turn (values 1,2,3,4) | missing |  |
| Draw from the top | adds: new effect: draw from the bottom of your deck | missing |  |
| Cascade track | adds: shortcut bridge straight to the temple, paid with an unused idol | missing |  |
| Cascade track | adds: one level 1 ruin tile per player lies face down on a hidden space: only the magnifier goes there, looks, uses one, puts it under the stack; notebook goes around (may pass it); solo: rival discards the top one | missing |  |
| Cascade track | replaces: two waterfall tiles cover two prices; each time the space above is researched the tile slides, changing the price; temple arrival 20, 18, 17, 16 | missing |  |
| Root track | adds: two stacks of 1 idol per player face down; a notebook arriving picks one, gains gift and idol | missing |  |
| Root track | adds: two idol chambers: a magnifier arriving may put an unused idol on a free slot for its reward, else loses the chance; extra temple-tile rows before the top; one price exiles an artifact; rewards include refresh a used guardian, use an undiscovered idol gift, discounted item then bottom draw; arrival 27, 25, 24, 23 | missing |  |
| Cascade and root numbers | replaces: row prices and row points printed only as pictures (book p.11-12), readable: transcribe before building | not public: text of the book has no numbers |  |
| Alone: rival idols | adds: 3 for the first of a kind, 2 for repeats, also kinds not on its board | missing |  |
| Card notes | exception: diary card: 2 of 3 options after 3 notebook rows; statuette card: look through deck, keep up to 2 non-Dread, rest to play area; loupe and feather cards collect goods until the marker moves; helmet card removes Dread only from ruin tiles | missing |  |
| Standard solo game | adds: story: 6 chapters for 1 or 2 co-op players, in order; a chapter may be replayed alone | missing |  |
| Story set-up | replaces: set up for one more player than real; no camps blocked; red rival with the base solo stack; you choose order so the rival is last in round I, start marker passes normally; any leader, any level (student / normal / expert per chapter) | missing |  |
| Story: two players | adds: each may send 1 good a round by message bird (free for both); two players may have different difficulty | missing |  |
| Story: achievements and paths | adds: 3 achievement cards per chapter go on top of your deck when earned; story marks from encounters and achievements are filled on 3 paths; reaching a point gives a card at the bottom of the next chapter deck | missing |  |
| Story: score and loss | adds: chapter score = your score (two players: average) minus rival; a loss may be replayed or accepted (-10 and a penalty next chapter); campaign total picks 1 of 12 endings by path and score bands <=19, 20-59, 60-99, 100+ | missing |  |
| Chapter 1 (near side) | replaces: crash ruin replaces the compass camp until 4 (two: 7) activations; encounters on the level 1 ruins and four outer deep ruins; no research bonus tiles; guardian on row 6 (two: 2) bars the climb; fog tile covers from row 2, moves 1 row per 1 (two: 2) discovered ruins as a free action; rival never discovers, buys an extra item; goal: beat the bird guardian(s) | missing |  |
| Chapter 2 (far side) | replaces: each ruin space has a face-up item of set price gained on discovery (rival too); 1 (two: 2) new helpers on the rescue space; row rewards overlaid with encounter draws; may discard a guardian instead of a research price; 4 rounds; goal: temple before the rival | missing |  |
| Chapter 3 (near side) | replaces: 3 (two: 6) tunnel ruins with 2, 2, 3 face-down guardians, usable bottom up; 2-point tiles bar three rows and are removed from below for one of the top prices; rival starts with an 11 tile and skips guarded tunnels; goal: clear tunnels and reach temple | missing |  |
| Chapter 4 (far side) | replaces: no starting goods, 1 idol and 1 helper; notebook starts row 3; tide rises each round (rows 1, 2, 4, 5, below temple) and a magnifier under it loses; ruins flood after round II; rescue figure moved by research actions; rival takes all row items instead of researching; goal: survive with magnifier and rescued scholar in temple | missing |  |
| Chapter 5 (far side, cascade) | replaces: rival supply truck moves on each rival dig and loses the game at the end of its path; buying a card in its column or spending a guardian gift on its site pushes it back; rival keeps encounters for 3 points; goal: hold out 5 rounds | missing |  |
| Chapter 6 (far side, root) | replaces: no temple tiles; usurper moves down the track; 9 (two: 18) guardians in its pile; new guardians on found ruins rounds II, III; two ceremonies in the idol chambers: place 1 (two: 2) idols before its 4th fear tile and again before its last action; goal: stop both | missing |  |

### Extra card of 2024 (2024, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Extra card D (2024 fair extra): retrieves a placed explorer | 1 | 0 | not public: price, points, signs, type and exact function not found; searched publisher rule page for extra cards, four publisher shop pages, web search; the hobby database refused access (403) | FORUM |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Market decks as in the box | adds: shuffled into its deck | not public: not written on the pages read |  |

### Night and day temples (2025, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Double-sided island board (night temple / day temple), larger | 1 | 0 | missing | BOOK |
| Ruin tiles level 1 | 2 | 0 | missing: rewards not public | BOOK |
| Deep ruin tiles level 2 | 2 | 0 | missing: rewards not public | BOOK |
| Guardian tiles | 4 | 0 | missing: prices and gifts not public | BOOK |
| Helper tiles | 8 | 0 | missing: skills not public | BOOK |
| Idol tiles | 10 | 0 | missing: gifts not public | BOOK |
| Day temple tiles (1, 5, 10 points) | 24 | 0 | missing | BOOK |
| Research bonus tiles | 6 | 0 | missing | BOOK |
| Lantern markers | 4 | 0 | missing | BOOK |
| Dark tablets | 28 | 0 | missing | BOOK |
| Solo rival tiles (2 temple tiles, 5 fierce from x3) | 7 | 0 | missing | BOOK |
| Crew goal cards (from x3) | 5 | 0 | missing | BOOK |
| Card dividers | 4 | 0 | missing: storage only | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base island board | replaces: replaced by the new board; old board stays in the box; new tracks are not to be used with x4 or x5 track overlays; made for leaders, hard without | missing |  |
| Night: tablets | adds: 1 dark tablet per player on each dark supply space | missing |  |
| Gaining a tablet | adds: dark tablet from the leftmost filled space, else a normal one; works as a tablet; spent ones refill right to left | missing |  |
| Night: four ruins with a dark effect | adds: after digging, relocating or discovering there with a figure you may take it (not on remote activation) | missing |  |
| Night: altars | adds: 5 altar places for artifacts; main action: with a dark tablet and a marker above the altar, pay the tablet under it: empty altar takes a row (or scholar shelf) artifact, may use it at once; filled altar uses its artifact; max 3 per player per altar | missing |  |
| Night scoring | adds: unused dark tablets return; the rightmost empty supply space sets the minus points per tablet on altars; most tablets on an altar (ties all) get its printed points | missing |  |
| Night supply values | adds: the points per supply space and per altar are printed on the board only | not public: rule book example shows -3/-4 and 2/3 only |  |
| Temple tiles as in the box | replaces: day: own tile set and lanterns; tiles and face-down idols at the top and on the track (some spaces only with 3 or 4 players) | missing |  |
| One idol on deep ruins face up and one down | exception: day: second-row level 1 ruins also start with 1 up and 1 down idol and cost 2 compasses more | missing |  |
| All new idols usable | removes: day: two x5 idol kinds are removed | missing |  |
| Day: secret passages | adds: 6 one-use passages: research with the magnifier pays in, gives the tile or idol, the magnifier stays; a lantern starts at the bottom; later move lantern or notebook (lantern has its own row rewards); notebook up to the higher of both; reporter may go one above either; only one passage per player | missing |  |
| Day: buying tiles | replaces: a marker on a tile space may research-buy it; top: from row 5 a 1-point tile or idol, row 7 also 5-point, row 9 any; the notebook-only card buys nothing | missing |  |
| Day: tile power | adds: two day tiles make an extra idol slot (five normal gifts only, no minus points) | missing |  |
| Temple arrival and rows | replaces: day scores the magnifier, notebook and lantern positions; tie: research plus tile points; row numbers on the board only | missing |  |
| Day and night numbers | replaces: all track prices and points are on the board; not in the rule book text | not public: rule book mirror, publisher page |  |
| Solo night | adds: one extra rival tile (11 in all): invoke the highest filled altar and/or put a row artifact (arrow) on the lowest empty altar below its magnifier; no minus points but majority points; 2-player set-up | missing |  |
| Solo day | adds: one extra rival tile: takes the lowest temple tile on the track (1: then magnifier +1; 5: take; 10: first marks it and moves 2, later takes); enters a passage when arrow and position allow and then moves a lantern | missing |  |
| Solo add-ons of x3 | combination: in this box; with the day temple, spare base tiles are needed for goal rewards; rambler snacks count as figures | missing |  |
| With x4 / x5 | combination: leaders and new cards combine; track overlays do not (at own risk); Scholar may use the shelf on altars | missing |  |

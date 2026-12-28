# eternal-decks: what is in, what is missing (made by scripts/coverage.py)

### Base box: common rules and stage A (2025, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Sleepers of the three first families | 12 | 12 | in | BOOK |
| Cards in their decks | 96 | 96 | in | BOOK |
| Starting cards | 20 | 20 | in | BOOK |
| Row cards, common | 11 | 11 | in: Ten different row rules and a second Any card (the bonus of the top row). The Mirror row card is counted under stage C. The printed box lists 16 row cards: these 11, the 4 ghost rows and the Mirror row. | BOOK |
| River Prisms | 3 | 3 | in | BOOK |
| Last Light card | 1 | 1 | in | BOOK |
| Signal stones | 8 | 8 | in | BOOK |
| Gem recipes | 8 | 8 | in | BOOK |
| Stars | 6 | 6 | in | BOOK |
| Favors | 3 | 3 | in | BOOK |
| Player counts | 3 | 3 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| R1 Cards come in five colours (red, blue, green, yellow, purple), numbers 1-9; two-colour cards are red/green or blue/yellow. |  | in | rules-test.js R1 |
| R2 Each player has a 5-card Starting Deck: 1-5 in their own colour; shuffle it, draw 3 as the hand, the other 2 are the face-down Player Deck. |  | in | rules-test.js R2 |
| R3 Each player has 2 Signal stones. |  | in | rules-test.js R3 |
| R4 Two players: each also shuffles a second colour's Starting Deck, removes 3 unseen and puts the other 2 under their Player Deck (7 cards). |  | in | rules-test.js R4 |
| R5 Three players: 6 Gems. The recipes "any two" and "any three" are not in the game. |  | in | rules-test.js R5 |
| R6 Each of the 3 rows has 7 spaces. Three sleeping Sleepers stand at the right end, so lap 1 has 4 open spaces, then 5, 6 and 7 as Sleepers leave. |  | in | rules-test.js R6 |
| R7 Beginner rows: top = Summit (each number higher than the last), middle = Hollow (each lower), bottom = Hearth (no order), the same on all four laps. Other levels: see L1-L4. |  | in | rules-test.js R7 |
| R8 The River Bonus pile holds 3 River Prisms on top of the Last Light card. |  | in | rules-test.js R8 |
| R9 3 Favor tokens, 8 Gems (one per recipe), 6 Stars on the board. |  | in | rules-test.js R9 |
| R10 Each Sleeper's deck is 8 cards: 1 ability card + 7 number or Prism cards (Night Count: no ability card, 6 numbers + 2 Prisms; Pale Lantern and Rattlebones: 6 numbers + 1 Prism). The deck is shuffled at setup and not again when it  |  | in | rules-test.js R10 |
| R11 Turns go clockwise from the starting player. |  | in | rules-test.js R11 |
| R12 On your turn you take exactly ONE action: play a card (to the Field, to the River, or use an ability card), make a Gem, or give a card. No passing. |  | in | rules-test.js R12 |
| R13 After the action, draw from your own Player Deck until you hold 3 cards. With 3 or more you draw none and discard none; an empty deck means you keep fewer. |  | in | rules-test.js R13 |
| R14 You lose together if the player whose turn it is cannot take an action (no cards in hand). |  | in | rules-test.js R14 |
| R15 Stars reaching 4 wins at once; if a win and a loss happen on the same turn, the win counts. |  | in | rules-test.js R15 |
| R16 A number card goes into the leftmost empty space of one row; no gaps, no moving cards later. At most one Field card per turn. |  | in | rules-test.js R16 |
| R17 Next to each other in a row, two cards may not share a colour or a number. Only same-row neighbours count. |  | in | rules-test.js R17 |
| R18 Summit: higher than the previous number. Hollow: lower. Hearth: any order. |  | in | rules-test.js R18 |
| R19 A two-colour card is not a wild card: you choose its left/right orientation as you place it and it is fixed; the touching edge colours must differ. |  | in | rules-test.js R19 |
| R20 A Prism card may always be played on an open row (unless the no-Prism curse is active), next to anything, also after a 9 on the Up row or a 1 on the Down row, any number of times. Afterwards it stands for whatever number and colou |  | in | rules-test.js R20 |
| R21 An active curse stops matching cards from going to the Field (they can still go to the River or into a Gem). |  | in | rules-test.js R21 |
| R22 Filling the last open space of a row (the one next to the Sleepers) wakes ONE Sleeper of that row; the player who placed the card picks which. |  | in | rules-test.js R22 |
| R23 That Sleeper goes to the next space of the Waking line; its 8 cards go under the same player's Player Deck (never split). |  | in | rules-test.js R23 |
| R24 The row's cards go to the discard pile (a Hearth bonus card leaves the game); the other Sleepers shift right, so the next lap has one more space (4, 5, 6, then 7). |  | in | rules-test.js R24 |
| R25 The woken Sleeper's curse is active from now until a Gem covers it. |  | in | rules-test.js R25 |
| R26 Filling a row on its 4th lap (no Sleepers left) gives a bonus and closes the row. Its cards STAY on the table; no more cards may be added. Top row: the player at once puts the Hearth bonus card into the next space of another open  |  | in | rules-test.js R26 |
| R27 Any card may go to the River; no placement rules apply there. |  | in | rules-test.js R27 |
| R28 When the River reaches 5 cards, the active player takes the top River Prism into hand, then all River cards go to the discard pile. If no River Prism is left, the Last Light is taken and you lose together. |  | in | rules-test.js R28 |
| R29 Make a Gem: put hand cards that fit one unused recipe into the River and give the Gem to a woken Sleeper without one (your choice). Not allowed if no such Sleeper exists. |  | in | rules-test.js R29 |
| R30 Recipes, each used once: any 2 cards; any 3 cards; 3 of one colour; 3 of different colours; one 1 or 9; a pair (same number); three of a kind; one each of 1, 5 and 9 (this one also gives a Star). |  | in | rules-test.js R30 |
| R31 In a recipe a two-colour card counts as one colour of your choice; a Prism counts as any colour and number; ability cards count only toward "any" recipes. |  | in | rules-test.js R31 |
| R32 Gem cards entering the River can trigger the River Bonus (5 or more). |  | in | rules-test.js R32 |
| R33 Spend a Favor token to give any card from your hand to another player, face down. No Favor left = no giving. |  | in | rules-test.js R33 |
| R34 An ability card is played to the discard pile and its power happens; or it may go to the River with no power. |  | in | rules-test.js R34 |
| R35 Summit Sleeper ability cards (Ashwing, Saltsinger, Hollow Crown) go on the Crown stand; the third one there gives a Star. |  | in | rules-test.js R35 |
| R36 Pale Lantern: everyone shows their hand until the end of the turn. |  | in | rules-test.js R36 |
| R37 Rattlebones: get back one spent Favor token. |  | in | rules-test.js R37 |
| R38 Brewmother: make any unused Gem without spending cards (not the 1-5-9 recipe). |  | in | rules-test.js R38 |
| R39 Mirrorveil: put a Prism card from the discard pile back on the River Bonus pile. |  | in | rules-test.js R39 |
| R40 Mazehorn: swap it with any card on the Field, also in a closed row, but never the Hearth bonus card; it counts as a Prism there and the swapped card goes to your hand. In the hand it is a power card, so the no-Prism curse does not |  | in | rules-test.js R40 |
| R41 Deepcoil: take any two cards from the River into your hand, one when only one lies there. |  | in | rules-test.js R41 |
| R42 A Gem given to the 1st, 2nd or 3rd woken Sleeper: Star. |  | in | rules-test.js R42 |
| R43 A Gem given to the 4th, 5th or 6th woken Sleeper: Star. |  | in | rules-test.js R43 |
| R44 The 9th Sleeper wakes: Star. |  | in | rules-test.js R44 |
| R45 The 1-5-9 Gem: Star. |  | in | rules-test.js R45 |
| R46 Hearth row filled on its 4th lap: Star. |  | in | rules-test.js R46 |
| R47 Third Summit ability card on the Crown stand: Star. |  | in | rules-test.js R47 |
| R48 You may never say the number or colour of a card in your hand. Signal stones are put on a row or the River at any time, for free, to show where you want to play next. |  | in | rules-test.js R48 |
| F1 Foxglove (Summit family): curse no 9s. Its power card is a crown piece like the other three (R35). |  | in | rules-test.js F1 |
| F2 Night Count (Hollow family): curse no purple cards. No power card: its 8 cards are 6 numbers and 2 Prisms. |  | in | rules-test.js F2 |
| F3 Dustwrap (Hearth family): curse no yellow cards and no blue/yellow cards. Power: draw 3 cards from the top of any players' decks, in any mix, into your hand (fewer only when all decks together hold fewer). |  | in | rules-test.js F3 |
| F4 Outside Beginner, one of the four in each family is left out at random at setup. |  | in | rules-test.js F4 |
| L1 Beginner: fixed rows Up, Down, Any and the fixed nine Sleepers. |  | in | rules-test.js L1 |
| L2 Standard: top Up, middle Down on all laps. The bottom row has a face-down stack of four row cards in random order: Apart, Ring, Edges, Odd. The top one is face up; when the row wakes a Sleeper the next one turns up, one per lap. |  | in | rules-test.js L2 |
| L3 Expert: top Up on all laps. Middle and bottom rows each have a stack of four, dealt at random from these eight: Down, Apart, Ring, Edges, Odd, Even, Stairs, Low Ring. |  | in | rules-test.js L3 |
| L4 The row cards. R17 (neighbours share no colour and no number) and R19 always apply too. A Prism fits any of them. |  | in | rules-test.js L4 |

### Base box: levels, Keys and stage B (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Ghost row cards | 4 | 4 | in | BOOK |
| Purple Star cards | 9 | 9 | in | BOOK |
| Keys | 4 | 4 | in | BOOK |
| Stage card Gem | 1 | 1 | in | BOOK |
| Levels (Beginner, Standard, Expert, Pro) | 4 | 4 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| N1 Skull card `{k:'s', c:[colour]}`. Blank Skull `{k:'w'}`. Doorkeeper power card `{k:'dk', dk:'pair'|'trip'|'shuffle'|'idle'}`. Heart card `{k:'ab', ab:'heart'}`. |  | in | rules-test.js N1 |
| N2 Bright decks (8 cards each, S = skull of the first colour): wind `Sr Sr Sr 1r 3b 6b 6g 9g`; ruff `Sb Sb Sb 2b 2g 3g 8y 9y`; lamp `Sg Sg Sg 4g 4r 5r 6y 7y`; ember `Sy Sy Sy 3y 3b 5b 6r 9r`. No power cards. |  | in | rules-test.js N2 |
| N3 Drift deck: 40 cards, 1-9 in red, blue, green, yellow and 4 Prisms. Shuffled at set-up; every Drift Sleeper in the game gets 8 unseen cards; the rest leaves the game. |  | in | rules-test.js N3 |
| N4 Doorkeeper deck: first half = skull red, blue, green, yellow, `pair`, `shuffle`, and with exactly 3 players 2 x `idle`; second half = skull red, blue, green, yellow, purple, purple, `trip`, `shuffle`. Each half shuffled, first hal |  | in | rules-test.js N4 |
| N6 Doorkeeper starting cards: purple 1-5. A player may take them as starting deck once stage F was won (option `dkdeck`). |  | in | rules-test.js N6 |
| N5 Purple Star cards 1-9 (stages B, C). Blank Skulls 4 (stage D). |  | in | rules-test.js N5 |
| T1 stack4 = apart, ring, edges, odd shuffled. stack8 = down, apart, ring, edges, odd, even, stairs, lowring shuffled, 4 on the middle and 4 on the bottom row. stack9n = up, down, apart, ring, edges, odd, even, stairs, free: 4 + 4, on |  | in | rules-test.js T1 |
| T2 In every row of a family one of its four is left out at random, except: Stage A Beginner keeps its fixed nine; the Ghost Quarter top row uses all four. |  | in | rules-test.js T2 |
| T3 Pro: the River pile holds purple 1, 5 and 9 in place of the 3 River Prisms ( |  | in | rules-test.js T3 |
| T4 Drift Sleepers have no lasting curse, so they need no Gem. They still take a place on the Waking line, and a Gem may be put on them (a Star source can be reached that way). |  | in | rules-test.js T4 |
| T5 Where a Bright Sleeper is awake in stages C and E, its help works too, and skulls follow D5-D12 (no damage). |  | in | rules-test.js T5 |
| K1 Win with 4 Keys (stage A: 4 Stars). A win beats a loss in the same turn (R15). |  | in | rules-test.js K1 |
| K2 Five Stars: Gem on Sleeper 1-3, Gem on 4-6, the 9th on the Waking line, the 1-5-9 Gem, bottom row filled a 4th time. The Crown stand is not used. |  | in | rules-test.js K2 |
| K3 Each Star gives the player whose turn it is a Star Bonus (per stage). A Summit power card goes to the used pile and gives the Star Bonus too, without a Star. |  | in | rules-test.js K3 |
| B1 Top row: the four Hollow Sleepers (lantern, bones, brew, count), each with a Key. The fourth lies on the bonus space, so the laps are 4, 5, 6 and 7 spaces. No Any card bonus for the top row. |  | in | rules-test.js B1 |
| B2 The four Ghost rules `keep mist thorn fair` in a shuffled stack on the top row, next one on each waking. |  | in | rules-test.js B2 |
| B3 keep: higher each time, one colour. mist: all the same number, never the same colour side by side. thorn: one colour, neighbours at least 3 apart. Purple stands in for the row's colour and does not set it; purple next to purple is |  | in | rules-test.js B3 |
| B4 While fair is face up every player may play one or TWO cards on their turn, to rows and/or the River (2 on rows, 2 in the River, or 1 and 1). What they trigger (waking, River) happens after both. After a 5th River card no 6th may  |  | in | rules-test.js B4 |
| B5 A woken Hollow Sleeper goes on the Stage card with its Key; the one that lay there moves to the Waking line, curse on again, and the Stage card Gem goes back. |  | in | rules-test.js B5 |
| B6 The Stage card has its own Gem: one 4, or any two cards. No other recipe can cover the Sleeper there. |  | in | rules-test.js B6 |
| B7 Star Bonus: any one of the purple Star cards still there. |  | in | rules-test.js B7 |
| B8 The 4th Key wins. |  | in | rules-test.js B8 |

### Base box: stage C (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Mirror row card | 1 | 1 | in | BOOK |
| Puzzle cards | 16 | 16 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| C1 `mirror` row on all 4 laps: the numbers read the same from both ends. With w spaces to fill in this lap, space i (from 0) and space w-1-i carry the same number; with an even w the two middle cards are equal and that is allowed; no |  | in | rules-test.js C1 |
| C2 Puzzles, 16 cards, 4 of each level. `.` = free. Rows top / middle / bottom: |  | in | rules-test.js C2 |
| C3 Two stacks, each one random card per level, level 1 on top; both top cards face up. |  | in | rules-test.js C3 |
| C4 A puzzle is made when cards lying on the rows show its colours in exactly that shape, not turned: columns next to each other, rows next to each other. A shape two rows high may lie on top+middle or middle+bottom. |  | in | rules-test.js C4 |
| C5 It counts only right after the card that finishes it was played (from hand, or a Mazehorn swap, or the Any card), so check only shapes that contain that space. It is checked before a waking. |  | in | rules-test.js C5 |
| C6 A two-colour card shows either colour whichever way it lies. A Prism, a Mazehorn and the Any card show any colour. An uncovered skull shows nothing. |  | in | rules-test.js C6 |
| C7 A made puzzle gives the Key of its level; both cards of that level leave; the next two turn up. Four Keys win. |  | in | rules-test.js C7 |
| C8 Star Bonus as B7. |  | in | rules-test.js C8 |

### Base box: stage D (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Bright Sleepers | 4 | 4 | in | BOOK |
| Cards in their decks | 32 | 32 | in | BOOK |
| Doorkeeper cards | 16 | 16 | in | BOOK |
| Blank Skulls | 4 | 4 | in | BOOK |
| Second Last Light card | 1 | 1 | in | BOOK |
| Doorkeeper stones (strength, reminder) | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| D1 Top row up on all laps, three Bright Sleepers. Red begins. |  | in | rules-test.js D1 |
| D2 Strength 20. Keys at 15, 10, 5 and 0: the first Key needs 5 damage, then 10, 15, 20. After each Key the strength is 20 again and damage left over is lost. |  | in | rules-test.js D2 |
| D3 A number card laid on a skull does its number as damage. A Prism, Mazehorn or Any card does none. |  | in | rules-test.js D3 |
| D4 The Doorkeeper acts after every player had one turn (2 players: two turns each). It turns up its top card. Skull: first row of top, middle, bottom where a player could play it by the rules and curses, else the used pile. `pair` /  |  | in | rules-test.js D4 |
| D5 A skull goes on a row like a number card: leftmost free space, not beside its own colour (skull or number), curses count (its colour), Ring rules count. Numbers do not matter for it: also right of a 9 on up and right of a 1 on dow |  | in | rules-test.js D5 |
| D6 On a skull may go: a number card with its colour (two-colour: either), any Prism, the Any card. Always the leftmost open skull of the row first. |  | in | rules-test.js D6 |
| D7 As long as a row has an open skull no number card, Prism or Any card may go to the right of it. |  | in | rules-test.js D7 |
| D8 The covering card obeys the row rule and the curses, as if it were played in that space (compare with the cards left of it; number not equal to its left neighbour; ring over the whole row). Its touching colours are checked only wh |  | in | rules-test.js D8 |
| D9 A skull never wakes a Sleeper and never wins a 4th lap bonus. A full row does that when its last open skull is covered; the covering player counts as the one who filled it. |  | in | rules-test.js D9 |
| D10 A skull cannot go into the River or a Gem. It can be given away for a Favor. A player whose hand has no legal move loses for all. |  | in | rules-test.js D10 |
| D11 Mazehorn swaps with an open skull, or with the card on top of a skull (the skull stays below). |  | in | rules-test.js D11 |
| D12 Star Bonus: a Blank Skull while there are any. It can only be laid on an open coloured skull anywhere on the rows; then a number card of ANY colour may cover it and do damage. |  | in | rules-test.js D12 |
| D13 Bright help while awake without a Gem: wind = one or two cards a turn, exactly as B4; ruff = up to two cards of the same colour side by side, in every row, never three; lamp = everybody refills to 4; ember = up to two equal number |  | in | rules-test.js D13 |
| D14 A Gem ends the help, so nobody has to give one; but it still counts for Stars. |  | in | rules-test.js D14 |

### Base box: stage E (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Drift Sleepers | 4 | 4 | in | BOOK |
| Drift deck cards | 40 | 40 | in | BOOK |
| Task cards | 16 | 16 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| E1 Top row up, three Drift Sleepers. Red begins. |  | in | rules-test.js E1 |
| E2 Drift Sleepers act once, when they wake: snow = every player loses the top card of their deck; eye = two cards leave the rows, last card of the top row first, then rightwards to left, then middle, then bottom, not the row it woke  |  | in | rules-test.js E2 |
| E3 No talk and no Signal stones at first. Star 1: stones may be used. Star 2: all Task cards lie open. Stars 3, 4, 5 and every Summit power card: all hands are shown until the end of the turn. |  | in | rules-test.js E3 |
| E4 Task cards: each player gets the start task of their colour, one of `6 7 8 9`, one of the eight general ones. Hidden from the others until Star 2. With 4 players the four general ones left leave the game; with 2 or 3 they are the  |  | in | rules-test.js E4 |
| E5 Start task: at the moment the 3rd or the 4th Star comes you hold a 1-5 of your colour (two-colour counts, Prism not). Number task: you play that number on a row before the 3rd Star. |  | in | rules-test.js E5 |
| E6 General tasks: `star` x2 you win a Star (not by a Summit power); `gem3` x2 you make the col3, dif3 or trip Gem (Brewmother counts); `late` you give a Gem to the 7th, 8th or 9th Sleeper (or wake clay there and it takes a Gem); `col |  | in | rules-test.js E6 |
| E7 A done task moves your Key one step; two steps bring it home. 4 players: your third task then leaves. 3 players: you keep it and draw one from the task pile, once per player; later tasks move the Key of the colour nobody plays; wh |  | in | rules-test.js E7 |

### Base box: stage F (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| The Old Wyrm | 1 | 1 | in | BOOK |
| Own places | 4 | 4 | in | BOOK |
| Key Bonus things (2 own cards, Any card, Prism) | 4 | 4 | in | BOOK |
| River recipes | 7 | 7 | in | BOOK |
| Hand recipes | 3 | 3 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| F1s Top row up on all laps. Nine row cards (down, apart, ring, edges, odd, even, stairs, lowring, mirror) shuffled: 4 for the middle row, 4 for the bottom row, 1 out. Under the bottom four lie the four shuffled Ghost rules. |  | in | rules-test.js F1s |
| F2s One Summit, one Hollow, one Hearth Sleeper in each row, three of each family at random. |  | in | rules-test.js F2s |
| F3s Each player starts with a Bright deck of 8 in place of the starting deck (red wind, blue ruff, green lamp, yellow ember); its help is only for that player. The colours are the players' own choice (option `bright`); two players get |  | in | rules-test.js F3s |
| F4s Gems from the hand: any3, trip, 1-5-9 (no Star for it). All three made: a Key. |  | in | rules-test.js F4s |
| F5s Gems from the River: when it holds 5 or more, before it is cleared, pick at most one of these that five of its cards make: `rv1` red blue green yellow + any; `rv2` red blue green yellow purple; `rv3` Prism, skull, red, blue + any; |  | in | rules-test.js F5s |
| F6s Skulls may go into the River only once the River Prism of the Key Bonus lies there. |  | in | rules-test.js F6s |
| F7s Own place: whoever wakes a Sleeper may take it to their own place in place of the Waking line, once (2 players: twice, own colour first). Its curse then hits only them (snow still hits all). One of their stones lies on the stone c |  | in | rules-test.js F7s |
| F8s The Doorkeeper stone counts for one colour of choice. All four colours covered: a Key (3 players need the Doorkeeper stone). |  | in | rules-test.js F8s |
| F9s Four Stars (Gem 1-3, Gem 4-6, 9th on the Waking line, the River Star, the Egg Star: five to win) give a Key. |  | in | rules-test.js F9s |
| F10s Star Bonus: any of the 8 second-half Doorkeeper cards. `trip` as a power card makes the trip Gem for any Sleeper without one; `shuffle` mixes all hands and deals from the next player on. |  | in | rules-test.js F10s |
| F11s Bottom row filled a 4th time: first the Egg Star with its bonus card, then the 7 cards of the row (top cards only; Any card and covered skulls to the used pile) and that bonus card are shuffled and go under the player's deck. The  |  | in | rules-test.js F11s |
| F12s Each of the first three Keys gives one Key Bonus of choice: `kprism` a Prism that lies in the River for good and turns F6s on; `kheart` a power card that brings back all Favors; `kfree` the Any card on any open row at once; `krive |  | in | rules-test.js F12s |
| F13s The fourth Key wins. |  | in | rules-test.js F13s |

### Base box: Dusk versions of A to E (2025, stage choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dusk stages | 5 | 5 | in | BOOK |
| Doorkeeper attack card and four-sided die | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| P1 A+: no Stars for Gems (four Stars are left, all needed). River pile empty, one River Prism in the used pile. Mirrorveil is always in. |  | in | rules-test.js P1 |
| P2 B+: the Doorkeeper acts as in D4 with its deck, but has no strength. fair: whoever plays to a row or the River must play two; whoever cannot and has no other action loses for all. |  | in | rules-test.js P2 |
| P3 C+: both puzzles of a level must lie on the rows at once, the left card left of the right card (they may share cards), without Prisms, Mazehorn or Any card. |  | in | rules-test.js P3 |
| P4 D+: Keys at 10, 5, 0, 0 (10, 15, 20, 20 damage), one per colour in the order red, blue, green, yellow. Only the player of that colour can take it (unused colours: anyone at 3; at 2 each player has both start colours). Someone else |  | in | rules-test.js P4 |
| P5 E+: one stone each, only on rows or the River, after Star 1. Stars 2 and 3: all Favors come back. Star 4: hands open. Summit power: one Favor back. No Prisms in the Drift deck. `late` and `hold` are out. Your number and general ta |  | in | rules-test.js P5 |

### Base box: Practice, Solo, story, titles (2025, mode choice): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Clay Sleepers | 3 | 3 | in | BOOK |
| Doorkeeper starting cards (purple 1-5, reward after the last stage) | 5 | 5 | in | BOOK |
| Record sheets (story, titles) | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| M1 Practice (stage A): wake all nine. No Stars, no power cards, no Gem action, giving is free, rows close after lap 3. Bottom row: Clay One, Two, Three with 8 Drift cards each; waking one puts its Gem on a woken Sleeper of choice (no |  | in | rules-test.js M1 |
| M2 Solo: one person plays three seats, all hands open, 3 player set-up. First seat refills to 3, the others to 2. Each seat has two stones; a stone is a free draw of one card for that seat, at any time, once each. "Show hands" become |  | in | rules-test.js M2 |
| M3 Solo story: stages A to E in a row with three Clay seats (red Clay One, green Clay Two, yellow Clay Three), all refill to 3, no Brewmother in the box. |  | in: Starting steps and prices as on the printed record sheet (content/base-modes.json) | rules-test.js M3 |
| M4 Titles and achievements: personal gifts and limits, goals for all, a tick sheet. |  | in | rules-test.js M4 |

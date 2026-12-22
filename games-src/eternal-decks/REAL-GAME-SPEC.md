# Nine Sleepers: the real cooperative card game, Stage A (rule by rule)

Every rule is tagged. **STATED(x)** = a public source says it; **DESIGNED** = the sources are silent, so we chose it to fit the stated rules.
Checked again 22 Dec 2026 against the coordinator's reading of the published rulebook (CO), the rulebook summary (RB) and its rulings page (PUB = publisher or designer ruling, COM = players only). A rule is never bent for balance: the levels (L1-L4) and the labelled Gentle option (L5) set the difficulty.
Sources: HTP = the how-to-play page, FAQ = the rules FAQ page (both on boardgamearchive.com), RB = the public rulebook summary on rulespal.com.
The official rulebook files on the board game database were blocked (HTTP 403). All names below are ours; no rulebook text, card text, icons or art are copied.
Each rule id (R1...) has a unit test with the same id in `rules-test.js`.

## Our names
| Thing | Our name | Thing | Our name |
|---|---|---|---|
| Eternal | Sleeper | Jewel | Gem |
| Rare card | Prism card | River Rare card | River Prism |
| Game Over card | Last Light | Heart | Favor token |
| Communication Disc | Signal stone | Stage Card Area | Crown stand |
| Ascending row | Up row | Descending row | Down row |
| Free row | Any row | Revival Area | Waking line |

Three families of four. Curse in brackets; * = the fourth one, never in a Beginner game.
Summit family: Ashwing [no 1s], Saltsinger [no 4s], Hollow Crown [no 6s], *Foxglove [no 9s].
Hollow family: Pale Lantern [no 5s or 7s], Rattlebones [no 2s or 8s], Brewmother [no Prism cards], *Night Count [no purple; no power card].
Hearth family: Mirrorveil [no red, no red/green], Mazehorn [no blue, no blue/yellow], Deepcoil [no green, no red/green], *Dustwrap [no yellow, no blue/yellow].

## Components and setup
- R1 Cards come in five colours (red, blue, green, yellow, purple), numbers 1-9; two-colour cards are red/green or blue/yellow. STATED(RB)
- R2 Each player has a 5-card Starting Deck: 1-5 in their own colour; shuffle it, draw 3 as the hand, the other 2 are the face-down Player Deck. STATED(HTP: 5 cards, 3 drawn; RB: 1-5 in player colour)
- R3 Each player has 2 Signal stones. STATED(HTP)
- R4 Two players: each also shuffles a second colour's Starting Deck, removes 3 unseen and puts the other 2 under their Player Deck (7 cards). STATED(RB)
- R5 Three players: 6 Gems. The recipes "any two" and "any three" are not in the game. STATED(CO, RB: 6 Gems) (the 3 player card in the rule book shows these six)
- R6 Each of the 3 rows has 7 spaces. Three sleeping Eternals stand at the right end, so lap 1 has 4 open spaces, then 5, 6 and 7 as Eternals leave. STATED(CO, RB)
- R7 Beginner rows: top = Summit (each number higher than the last), middle = Hollow (each lower), bottom = Hearth (no order), the same on all four laps. Other levels: see L1-L4. STATED(HTP, RB, CO)
- R8 The River Bonus pile holds 3 River Prisms on top of the Last Light card. STATED(RB)
- R9 3 Favor tokens, 8 Gems (one per recipe), 6 Stars on the board. STATED(RB)
- R10 Each Eternal's deck is 8 cards: 1 ability card + 7 number or Prism cards (Night Count: no ability card, 6 numbers + 2 Prisms; Pale Lantern and Rattlebones: 6 numbers + 1 Prism). The deck is shuffled at setup and not again when it is won. Its name, curse, power and the list of its 8 cards are public BEFORE it wakes; their order is not. STATED(CO, RB: shuffled at setup). Numbers and colours of all 12 decks: PUBLISHED, read from the rulebook pictures on the publisher's product page (gamemarket.jp/game/184921, pictures dated Dec 2024; curse pages 11-12 show the cards). All 12 curses there match ours. Later printings changed some colours (the page says so for the 4th edition); not compared.

## The turn
- R11 Turns go clockwise from the starting player. STATED(HTP)
- R12 On your turn you take exactly ONE action: play a card (to the Field, to the River, or use an ability card), make a Gem, or give a card. No passing. STATED(HTP, RB)
- R13 After the action, draw from your own Player Deck until you hold 3 cards. With 3 or more you draw none and discard none; an empty deck means you keep fewer. STATED(RB)
- R14 You lose together if the player whose turn it is cannot take an action (no cards in hand). STATED(HTP, RB)
- R15 Stars reaching 4 wins at once; if a win and a loss happen on the same turn, the win counts. STATED(RB)

## Placing on the Field
- R16 A number card goes into the leftmost empty space of one row; no gaps, no moving cards later. At most one Field card per turn. STATED(HTP, FAQ)
- R17 Next to each other in a row, two cards may not share a colour or a number. Only same-row neighbours count. STATED(HTP, FAQ)
- R18 Summit: higher than the previous number. Hollow: lower. Hearth: any order. STATED(HTP)
- R19 A two-colour card is not a wild card: you choose its left/right orientation as you place it and it is fixed; the touching edge colours must differ. STATED(HTP, FAQ)
- R20 A Prism card may always be played on an open row (unless the no-Prism curse is active), next to anything, also after a 9 on the Up row or a 1 on the Down row, any number of times. Afterwards it stands for whatever number and colour the row needs: the next card may touch any colour, and its number only has to leave a legal number for each Prism before it. Up row: first Prism, then 2 or higher; 7, Prism, then 9. Down row: first Prism, then 8 or lower. Any row: anything. STATED(RB: counts as any number, first-Prism example; PUB: the Prism must have a legal number in its row); reading that ruling as "fits between its neighbours" is DESIGNED
- R21 An active curse stops matching cards from going to the Field (they can still go to the River or into a Gem). STATED(HTP, RB)

## Waking an Eternal (revival)
- R22 Filling the last open space of a row (the one next to the Eternals) wakes ONE Eternal of that row; the player who placed the card picks which. STATED(HTP, RB)
- R23 That Eternal goes to the next space of the Waking line; its 8 cards go under the same player's Player Deck (never split). STATED(HTP, RB)
- R24 The row's cards go to the discard pile (a Hearth bonus card leaves the game); the other Eternals shift right, so the next lap has one more space (4, 5, 6, then 7). STATED(RB, CO)
- R25 The woken Eternal's curse is active from now until a Gem covers it. STATED(HTP, RB)
- R26 Filling a row on its 4th lap (no Eternals left) gives a bonus and closes the row. Its cards STAY on the table; no more cards may be added. Top row: the player at once puts the Hearth bonus card into the next space of another open row; it counts as a Prism there and the rest of that lap follows the Any row rule (the next lap goes back to the row's own rule). Middle row: all Favor tokens come back. Bottom row: gain a Star. STATED(RB, CO); that the bonus card takes a space and can fill the row, which then wakes a Sleeper or closes as usual, is DESIGNED (strongly implied)

## The River
- R27 Any card may go to the River; no placement rules apply there. STATED(HTP, FAQ)
- R28 When the River reaches 5 cards, the active player takes the top River Prism into hand, then all River cards go to the discard pile. If no River Prism is left, the Last Light is taken and you lose together. STATED(HTP, RB)

## Gems
- R29 Make a Gem: put hand cards that fit one unused recipe into the River and give the Gem to a woken Eternal without one (your choice). Not allowed if no such Eternal exists. STATED(HTP, RB)
- R30 Recipes, each used once: any 2 cards; any 3 cards; 3 of one colour; 3 of different colours; one 1 or 9; a pair (same number); three of a kind; one each of 1, 5 and 9 (this one also gives a Star). STATED(RB)
- R31 In a recipe a two-colour card counts as one colour of your choice; a Prism counts as any colour and number; ability cards count only toward "any" recipes. STATED(FAQ, RB)
- R32 Gem cards entering the River can trigger the River Bonus (5 or more). STATED(HTP, RB)

## Giving a card
- R33 Spend a Favor token to give any card from your hand to another player, face down. No Favor left = no giving. STATED(RB); HTP says giving is limited

## Ability cards
- R34 An ability card is played to the discard pile and its power happens; or it may go to the River with no power. STATED(FAQ, RB)
- R35 Summit Eternal ability cards (Ashwing, Saltsinger, Hollow Crown) go on the Crown stand; the third one there gives a Star. STATED(RB)
- R36 Pale Lantern: everyone shows their hand until the end of the turn. STATED(RB). On screen the teammates' hands stay face up through the next player's turn so you can read them. DESIGNED (digital timing)
- R37 Rattlebones: get back one spent Favor token. STATED(RB)
- R38 Brewmother: make any unused Gem without spending cards (not the 1-5-9 recipe). STATED(RB)
- R39 Mirrorveil: put a Prism card from the discard pile back on the River Bonus pile. STATED(RB)
- R40 Mazehorn: swap it with any card on the Field, also in a closed row, but never the Hearth bonus card; it counts as a Prism there and the swapped card goes to your hand. In the hand it is a power card, so the no-Prism curse does not stop the swap. STATED(RB, PUB); the new place is not checked against the row rule. DESIGNED
- R41 Deepcoil: take any two cards from the River into your hand, one when only one lies there. STATED(BOOK, 4th edition)

## Stars (Stage A: gain 4 of 6)
- R42 A Gem given to the 1st, 2nd or 3rd woken Eternal: Star. STATED(RB)
- R43 A Gem given to the 4th, 5th or 6th woken Eternal: Star. STATED(RB)
- R44 The 9th Eternal wakes: Star. STATED(RB)
- R45 The 1-5-9 Gem: Star. STATED(RB)
- R46 Hearth row filled on its 4th lap: Star. STATED(RB)
- R47 Third Summit ability card on the Crown stand: Star. STATED(RB)

## Signal stones and talk
- R48 You may never say the number or colour of a card in your hand. Signal stones are put on a row or the River at any time, for free, to show where you want to play next. STATED(HTP, FAQ, RB). In this version: AI teammates place a stone where they plan to play and avoid taking a row a teammate has signalled unless they finish it. DESIGNED (AI behaviour)

## The fourth family members
- F1 Foxglove (Summit family): curse no 9s. Its power card is a crown piece like the other three (R35). STATED(CO, RB)
- F2 Night Count (Hollow family): curse no purple cards. No power card: its 8 cards are 6 numbers and 2 Prisms. STATED(CO, RB); cards PUBLISHED (R10)
- F3 Dustwrap (Hearth family): curse no yellow cards and no blue/yellow cards. Power: draw 3 cards from the top of any players' decks, in any mix, into your hand (fewer only when all decks together hold fewer). STATED(CO, RB)
- F4 Outside Beginner, one of the four in each family is left out at random at setup. STATED(CO, RB)

## Levels (engine option `level`: 'beginner' | 'standard' | 'expert')
- L1 Beginner: fixed rows Up, Down, Any and the fixed nine Sleepers. STATED(CO, RB)
- L2 Standard: top Up, middle Down on all laps. The bottom row has a face-down stack of four row cards in random order: Apart, Ring, Edges, Odd. The top one is face up; when the row wakes a Sleeper the next one turns up, one per lap. STATED(CO, RB)
- L3 Expert: top Up on all laps. Middle and bottom rows each have a stack of four, dealt at random from these eight: Down, Apart, Ring, Edges, Odd, Even, Stairs, Low Ring. STATED(CO, RB)
- L4 The row cards. R17 (neighbours share no colour and no number) and R19 always apply too. A Prism fits any of them.
  - Apart (`apart`): numbers one step from each other may not be neighbours (4 next to 5). STATED(CO, RB)
  - Ring (`ring`): colours follow red, blue, green, yellow, red... Any start. Purple, a Prism or a two-colour card (either of its colours) can stand in for a step, and the ring moves on past it. A card is legal if some start of the ring fits the whole row. STATED(CO, RB)
  - Edges (`edges`): only 1, 2, 3, 4, 8, 9. STATED(CO, RB)
  - Odd (`odd`): only 1, 3, 5, 7, 9. STATED(CO, RB)
  - Even (`even`): only 2, 4, 6, 8. STATED(RB)
  - Stairs (`stairs`): neighbours must be exactly one step apart, up or down; 9 and 1 are not neighbours. With Prisms between, there must be a legal number for each Prism. STATED(RB)
  - Low Ring (`lowring`): the Ring rule, and only numbers 1 to 5. STATED(RB)
- L5 Gentle (option `gentle: true`, our own help, always labelled "Gentle: rows are one space shorter", never the default outside the first game and early journey nights): 6 spaces per row, so laps of 3, 4, 5, 6. Everything else is unchanged. DESIGNED

## Balance (node rules-test.js)
The rules are not tuned to these numbers. Random play must lose; the rest is reported. AI team = every seat looks ahead (bot.js teamMove). 100 games per cell, so about +/-10 points; `node rules-test.js` repeats it with 16.
| AI team wins | 2 players | 3 | 4 | random play (200) |
|---|---|---|---|---|
| Gentle Beginner | 93% | 94% | 78% | 0% |
| Beginner | 72% | 48% | 30% | 0% |
| Standard | 48% | 15% | 7% | 0% |
| Expert | 24% | 1% | 1% | 0% |
Before 22 Dec (rows one space short, 7 Gems for three players, invented prism rule): 60% / 55% / 67% on the only level.

## Stages B to F, Dusk versions, Pro, Practice, Solo
See STAGES.md (from the free rule book, 4th edition).

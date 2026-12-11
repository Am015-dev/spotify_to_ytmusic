# Eternal Decks: the real cooperative card game, Stage A (rule by rule)

Every rule is tagged. **STATED(x)** = a public source says it; **DESIGNED** = the sources are silent, so we chose it to fit the stated rules.
Sources: HTP = the how-to-play page, FAQ = the rules FAQ page (both on boardgamearchive.com), RB = the public rulebook summary on rulespal.com.
The official rulebook files on the board game database were blocked (HTTP 403). All names below are ours; no rulebook text, card text, icons or art are copied.
Each rule id (R1...) has a unit test with the same id in `rules-test.js`.

## Our names
| Thing | Our name | Thing | Our name |
|---|---|---|---|
| Eternal | Eternal (kept: the shelf title) | Jewel | Gem |
| Rare card | Prism card | River Rare card | River Prism |
| Game Over card | Last Light | Heart | Favor token |
| Communication Disc | Signal stone | Stage Card Area | Crown stand |
| Ascending row | Summit row | Descending row | Hollow row |
| Free row | Hearth row | Revival Area | Waking line |

Eternals of Stage A (curse in brackets): Summit row: Ashwing [no 1s], Saltsinger [no 4s], Hollow Crown [no 6s].
Hollow row: Pale Lantern [no 5s or 7s], Rattlebones [no 2s or 8s], Brewmother [no Prism cards].
Hearth row: Mirrorveil [no red, no red/green], Mazehorn [no blue, no blue/yellow], Deepcoil [no green, no red/green].

## Components and setup
- R1 Cards come in five colours (red, blue, green, yellow, purple), numbers 1-9; two-colour cards are red/green or blue/yellow. STATED(RB)
- R2 Each player has a 5-card Starting Deck: 1-5 in their own colour; shuffle it, draw 3 as the hand, the other 2 are the face-down Player Deck. STATED(HTP: 5 cards, 3 drawn; RB: 1-5 in player colour)
- R3 Each player has 2 Signal stones. STATED(HTP)
- R4 Two players: each also shuffles a second colour's Starting Deck, removes 3 unseen and puts the other 2 under their Player Deck (7 cards). STATED(RB)
- R5 Three players: the 3-player Gem card replaces the "any two" and "any three" recipes with one "any one card" recipe (7 Gems instead of 8; fewer cards spent). DESIGNED (RB only says Gems are fewer and decks run out less often)
- R6 The Field has 3 rows of 6 spaces. Three sleeping Eternals stand at the right end of each row, so lap 1 has 3 open spaces, then 4, 5 and 6 as Eternals leave. DESIGNED (RB: Eternals at the row end shift right after a waking; 9 Eternals, 4 laps per row; the space count is not given. 9 spaces made every bot team lose 100%; 6 gives the balance below)
- R7 Stage A rows: top = Summit (each number higher than the last), middle = Hollow (each lower), bottom = Hearth (no order). Row rules never change in Stage A. STATED(HTP, RB beginner setup)
- R8 The River Bonus pile holds 3 River Prisms on top of the Last Light card. STATED(RB)
- R9 3 Favor tokens, 8 Gems (one per recipe), 6 Stars on the board. STATED(RB)
- R10 Each Eternal's deck is 8 cards: 1 ability card + 7 number cards. Across the 9 decks the 63 number cards hold numbers 6-9 nine times each and 1-5 about five times each, 18 of them two-colour; colours are spread evenly; purple only appears here. DESIGNED (RB: 8-card decks, most contain an ability card)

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
- R20 A Prism card ignores all placement rules when played, may sit next to another Prism, and never blocks the next card. The next number card is compared with the last number card before the Prisms. STATED(RB: "counts as whatever is needed"); the "compare with last number" detail is DESIGNED
- R21 An active curse stops matching cards from going to the Field (they can still go to the River or into a Gem). STATED(HTP, RB)

## Waking an Eternal (revival)
- R22 Filling the last open space of a row (the one next to the Eternals) wakes ONE Eternal of that row; the player who placed the card picks which. STATED(HTP, RB)
- R23 That Eternal goes to the next space of the Waking line; its 8 cards go under the same player's Player Deck (never split). STATED(HTP, RB)
- R24 The row's cards go to the discard pile; the other Eternals shift right, so the next lap has one more space (3, 4, 5, then 6). STATED(RB: discard + shift); lap lengths follow from R6 (DESIGNED)
- R25 The woken Eternal's curse is active from now until a Gem covers it. STATED(HTP, RB)
- R26 Filling a row on its 4th lap (no Eternals left) gives a bonus and closes the row (no more cards there): Summit: the Hearth bonus card turns another open row into a Hearth row; Hollow: all Favor tokens come back; Hearth: gain a Star. STATED(RB)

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
- R40 Mazehorn: swap it with a card on the Field; it counts as a Prism there and the swapped card goes to your hand. STATED(RB: swap, counts as Rare); "card goes to your hand" is DESIGNED
- R41 Deepcoil: take up to two cards from the River into your hand. STATED(RB)

## Stars (Stage A: gain 4 of 6)
- R42 A Gem given to the 1st, 2nd or 3rd woken Eternal: Star. STATED(RB)
- R43 A Gem given to the 4th, 5th or 6th woken Eternal: Star. STATED(RB)
- R44 The 9th Eternal wakes: Star. STATED(RB)
- R45 The 1-5-9 Gem: Star. STATED(RB)
- R46 Hearth row filled on its 4th lap: Star. STATED(RB)
- R47 Third Summit ability card on the Crown stand: Star. STATED(RB)

## Signal stones and talk
- R48 You may never say the number or colour of a card in your hand. Signal stones are put on a row or the River at any time, for free, to show where you want to play next. STATED(HTP, FAQ, RB). In this version: AI teammates place a stone where they plan to play and avoid taking a row a teammate has signalled unless they finish it. DESIGNED (AI behaviour)

## Balance (node rules-test.js, Stage A)
| players | random play | habits bot | in-game AI team |
|---|---|---|---|
| 2 | 0% (200) | 72% (200) | 72% (200, habits) |
| 3 | 0% (200) | 55% (200) | 57% (200, habits) |
| 4 | 0% (200) | 34% (200) | 60% (30, lookahead) |
The in-game teammates use habits at 2-3 players and a hidden-information lookahead at 4 (they reshuffle every card they cannot see before each try).

## Stages B-F
Not built yet (owner order: only after Stage A is verified). RB: they use 4 Keys instead of Stars, different row cards and objectives.

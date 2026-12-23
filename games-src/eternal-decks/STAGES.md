# Nine Sleepers: the later stages and modes (B to F, B+ to E+, Pro, Practice, Solo)

Source of every line: BOOK = the publisher's free rule book, 4th edition (June 2026), text and pictures, read 22 Dec 2026. FORUM = a published answer of the designer. DESIGNED = the book is silent, our choice, reason given.
Stage A and all common rules: REAL-GAME-SPEC.md (R1-R48, F1-F4, L1-L5). A stage keeps them unless a line here changes them. Every rule id has a test with the same id in `rules-test.js`. Names, words and pictures are ours.

## Our names
Stage A Nine Sleepers, B Ghost Quarter, C Mirror Maze, D The Doorkeeper, E The Hush, F The Old Egg. A `+` stage is the "Dusk" version (B+ = Ghost Quarter at Dusk).
Bright family (stage D): Windmane `wind`, Sunruff `ruff`, Lampcurl `lamp`, Embertail `ember`. Drift family (stage E): Snowmaul `snow`, Lone Eye `eye`, Pondshell `pond`, Claybound `clay`.
Clay One, Two, Three `c1 c2 c3` (Practice, Solo). The Old Wyrm `wyrm` (stage F). Skull card, Blank Skull, Doorkeeper card, Drift deck, Task card.

## New cards
- N1 Skull card `{k:'s', c:[colour]}`. Blank Skull `{k:'w'}`. Doorkeeper power card `{k:'dk', dk:'pair'|'trip'|'shuffle'|'idle'}`. Heart card `{k:'ab', ab:'heart'}`.
- N2 Bright decks (8 cards each, S = skull of the first colour): wind `Sr Sr Sr 1r 3b 6b 6g 9g`; ruff `Sb Sb Sb 2b 2g 3g 8y 9y`; lamp `Sg Sg Sg 4g 4r 5r 6y 7y`; ember `Sy Sy Sy 3y 3b 5b 6r 9r`. No power cards. BOOK
- N3 Drift deck: 40 cards, 1-9 in red, blue, green, yellow and 4 Prisms. Shuffled at set-up; every Drift Sleeper in the game gets 8 unseen cards; the rest leaves the game. BOOK
- N4 Doorkeeper deck: first half = skull red, blue, green, yellow, `pair`, `shuffle`, and with exactly 3 players 2 x `idle`; second half = skull red, blue, green, yellow, purple, purple, `trip`, `shuffle`. Each half shuffled, first half on top. BOOK
- N6 Doorkeeper starting cards: purple 1-5. A player may take them as starting deck once stage F was won (option `dkdeck`). BOOK
- N5 Purple Star cards 1-9 (stages B, C). Blank Skulls 4 (stage D). BOOK

## Set-up table (option `level`: beginner, standard, expert, pro). Families A Summit, B Hollow, C Hearth, D Bright, E Drift
| Stage | Top row (all levels) | Beginner middle / bottom | Standard | Expert | Pro |
|---|---|---|---|---|---|
| A | up, A | down B / free C | down B / stack4 C | stack8 B / C | stack8 C / E |
| B | Ghost stack, all four B | down C / free A | down C / stack4 A | stack8 C / A | stack8 A / E |
| C | mirror, C | free A / stack of up, down, apart, ring B | stack9n A / B | stack9x A / E | stack9x D / E |
| D | up, D | down B / free C | down B / stack4 C | stack8 B / C | stack8 C / E |
| E | up, E | down B / free C | down B / stack4 C | stack8 B / C | stack8 B / D |
- T1 stack4 = apart, ring, edges, odd shuffled. stack8 = down, apart, ring, edges, odd, even, stairs, lowring shuffled, 4 on the middle and 4 on the bottom row. stack9n = up, down, apart, ring, edges, odd, even, stairs, free: 4 + 4, one leaves the game unseen. stack9x = the same with lowring in place of free. BOOK
- T2 In every row of a family one of its four is left out at random, except: Stage A Beginner keeps its fixed nine; the Ghost Quarter top row uses all four. BOOK
- T3 Pro: the River pile holds purple 1, 5 and 9 in place of the 3 River Prisms (DESIGNED: shuffled, the top one face up; the book gives no order); those three are then not among the purple Star cards; the 4 Prisms leave the Drift deck; Mirrorveil's power may put back a purple number card instead of a Prism. BOOK
- T4 Drift Sleepers have no lasting curse, so they need no Gem. They still take a place on the Waking line, and a Gem may be put on them (a Star source can be reached that way). BOOK, the Gem part DESIGNED (the book lets a Gem go to "any" woken one without a Gem)
- T5 Where a Bright Sleeper is awake in stages C and E, its help works too, and skulls follow D5-D12 (no damage).

## All stages from B on
- K1 Win with 4 Keys (stage A: 4 Stars). A win beats a loss in the same turn (R15). BOOK
- K2 Five Stars: Gem on Sleeper 1-3, Gem on 4-6, the 9th on the Waking line, the 1-5-9 Gem, bottom row filled a 4th time. The Crown stand is not used. BOOK
- K3 Each Star gives the player whose turn it is a Star Bonus (per stage). A Summit power card goes to the used pile and gives the Star Bonus too, without a Star. BOOK

## Stage B, Ghost Quarter
- B1 Top row: the four Hollow Sleepers (lantern, bones, brew, count), each with a Key. The fourth lies on the bonus space, so the laps are 4, 5, 6 and 7 spaces. No Any card bonus for the top row. BOOK (picture)
- B2 The four Ghost rules `keep mist thorn fair` in a shuffled stack on the top row, next one on each waking. BOOK
- B3 keep: higher each time, one colour. mist: all the same number, never the same colour side by side. thorn: one colour, neighbours at least 3 apart. Purple stands in for the row's colour and does not set it; purple next to purple is allowed on keep and thorn. fair: the Any row rule. BOOK
- B4 While fair is face up every player may play one or TWO cards on their turn, to rows and/or the River (2 on rows, 2 in the River, or 1 and 1). What they trigger (waking, River) happens after both. After a 5th River card no 6th may be played. BOOK
- B5 A woken Hollow Sleeper goes on the Stage card with its Key; the one that lay there moves to the Waking line, curse on again, and the Stage card Gem goes back. BOOK
- B6 The Stage card has its own Gem: one 4, or any two cards. No other recipe can cover the Sleeper there. BOOK
- B7 Star Bonus: any one of the purple Star cards still there. BOOK
- B8 The 4th Key wins. BOOK

## Stage C, Mirror Maze
- C1 `mirror` row on all 4 laps: the numbers read the same from both ends. With w spaces to fill in this lap, space i (from 0) and space w-1-i carry the same number; with an even w the two middle cards are equal and that is allowed; no equal neighbours elsewhere is required by the row; the same colour never side by side. A Prism stands for any number. BOOK
- C2 Puzzles, 16 cards, 4 of each level. `.` = free. Rows top / middle / bottom:
  L1 `r/r/r` `b/b/b` `g/g/g` `y/y/y`. L2 (middle and bottom row or top and middle row, see C4) `g./pr` `y./pb` `r./pg` `b./py`.
  L3 `rg/gr` `br/rb` `yb/by` `gy/yg`. L4 `b.p/.g./p.y` `prp/..r/..p` `.yg/b.b/ry.` `y.b/gpg/.r.`. BOOK (picture)
- C3 Two stacks, each one random card per level, level 1 on top; both top cards face up. BOOK
- C4 A puzzle is made when cards lying on the rows show its colours in exactly that shape, not turned: columns next to each other, rows next to each other. A shape two rows high may lie on top+middle or middle+bottom. BOOK
- C5 It counts only right after the card that finishes it was played (from hand, or a Mazehorn swap, or the Any card), so check only shapes that contain that space. It is checked before a waking. BOOK. We check by ourselves, nobody has to call it out (DESIGNED: a screen can do that).
- C6 A two-colour card shows either colour whichever way it lies. A Prism, a Mazehorn and the Any card show any colour. An uncovered skull shows nothing. BOOK
- C7 A made puzzle gives the Key of its level; both cards of that level leave; the next two turn up. Four Keys win. BOOK. One card can finish only a puzzle that was face up when it was played (DESIGNED).
- C8 Star Bonus as B7.

## Stage D, The Doorkeeper
- D1 Top row up on all laps, three Bright Sleepers. Red begins. BOOK
- D2 Strength 20. Keys at 15, 10, 5 and 0: the first Key needs 5 damage, then 10, 15, 20. After each Key the strength is 20 again and damage left over is lost. BOOK
- D3 A number card laid on a skull does its number as damage. A Prism, Mazehorn or Any card does none. BOOK
- D4 The Doorkeeper acts after every player had one turn (2 players: two turns each). It turns up its top card. Skull: first row of top, middle, bottom where a player could play it by the rules and curses, else the used pile. `pair` / `trip`: that Gem, if unused, goes to the first Sleeper on the Waking line without one; if there is none nothing happens; a Star from it gives its bonus to the next player. `shuffle`: all hands are mixed and dealt out one by one from the starting player. `idle`: nothing. If its deck is empty when it must act, everybody loses. BOOK
- D5 A skull goes on a row like a number card: leftmost free space, not beside its own colour (skull or number), curses count (its colour), Ring rules count. Numbers do not matter for it: also right of a 9 on up and right of a 1 on down, also right of another skull. BOOK. On odd, even, edges, stairs, apart, mirror it is allowed (DESIGNED: it has no number).
- D6 On a skull may go: a number card with its colour (two-colour: either), any Prism, the Any card. Always the leftmost open skull of the row first. BOOK
- D7 As long as a row has an open skull no number card, Prism or Any card may go to the right of it. BOOK
- D8 The covering card obeys the row rule and the curses, as if it were played in that space (compare with the cards left of it; number not equal to its left neighbour; ring over the whole row). Its touching colours are checked only where they are not the skull's own colour. BOOK (examples), the rest DESIGNED
- D9 A skull never wakes a Sleeper and never wins a 4th lap bonus. A full row does that when its last open skull is covered; the covering player counts as the one who filled it. BOOK, FORUM
- D10 A skull cannot go into the River or a Gem. It can be given away for a Favor. A player whose hand has no legal move loses for all. BOOK
- D11 Mazehorn swaps with an open skull, or with the card on top of a skull (the skull stays below). BOOK
- D12 Star Bonus: a Blank Skull while there are any. It can only be laid on an open coloured skull anywhere on the rows; then a number card of ANY colour may cover it and do damage. BOOK
- D13 Bright help while awake without a Gem: wind = one or two cards a turn, exactly as B4; ruff = up to two cards of the same colour side by side, in every row, never three; lamp = everybody refills to 4; ember = up to two equal numbers side by side, never three. Row rules still hold (no equal numbers on up, down, stairs, keep, thorn; the ring order stays, but two purples may touch). BOOK
- D14 A Gem ends the help, so nobody has to give one; but it still counts for Stars. BOOK

## Stage E, The Hush
- E1 Top row up, three Drift Sleepers. Red begins. BOOK
- E2 Drift Sleepers act once, when they wake: snow = every player loses the top card of their deck; eye = two cards leave the rows, last card of the top row first, then rightwards to left, then middle, then bottom, not the row it woke in (Any card and skulls too; a cover and its skull are two cards); pond = one River Prism leaves the pile; clay = takes the Gem of the first Sleeper on the Waking line that has one, that curse is on again, and the Gem lies on clay. BOOK
- E3 No talk and no Signal stones at first. Star 1: stones may be used. Star 2: all Task cards lie open. Stars 3, 4, 5 and every Summit power card: all hands are shown until the end of the turn. BOOK
- E4 Task cards: each player gets the start task of their colour, one of `6 7 8 9`, one of the eight general ones. Hidden from the others until Star 2. With 4 players the four general ones left leave the game; with 2 or 3 they are the task pile. BOOK
- E5 Start task: at the moment the 3rd or the 4th Star comes you hold a 1-5 of your colour (two-colour counts, Prism not). Number task: you play that number on a row before the 3rd Star. BOOK
- E6 General tasks: `star` x2 you win a Star (not by a Summit power); `gem3` x2 you make the col3, dif3 or trip Gem (Brewmother counts); `late` you give a Gem to the 7th, 8th or 9th Sleeper (or wake clay there and it takes a Gem); `column` you play the last of three cards of one colour in one column, one on each row (Prisms etc. stand in); `hold` you hold a Prism when the 2nd or the 4th Star comes; `twin` you play a Prism right beside a Prism on its left. BOOK
- E7 A done task moves your Key one step; two steps bring it home. 4 players: your third task then leaves. 3 players: you keep it and draw one from the task pile, once per player; later tasks move the Key of the colour nobody plays; when that is home, players with their own Key home discard the rest. 2 players: you draw one after every done task while the pile lasts; own Key first, then the unused ones. Four Keys home win. BOOK. Which unused Key first: the lower colour (DESIGNED, no effect).

## Stage F, The Old Egg (one level)
- F1s Top row up on all laps. Nine row cards (down, apart, ring, edges, odd, even, stairs, lowring, mirror) shuffled: 4 for the middle row, 4 for the bottom row, 1 out. Under the bottom four lie the four shuffled Ghost rules. BOOK
- F2s One Summit, one Hollow, one Hearth Sleeper in each row, three of each family at random. BOOK
- F3s Each player starts with a Bright deck of 8 in place of the starting deck (red wind, blue ruff, green lamp, yellow ember); its help is only for that player. The colours are the players' own choice (option `bright`); two players get green and yellow by default, measured as the strongest pair. 2 players: nothing of the second colour but its stone and its second own place. BOOK
- F4s Gems from the hand: any3, trip, 1-5-9 (no Star for it). All three made: a Key. BOOK
- F5s Gems from the River: when it holds 5 or more, before it is cleared, pick at most one of these that five of its cards make: `rv1` red blue green yellow + any; `rv2` red blue green yellow purple; `rv3` Prism, skull, red, blue + any; `rv4` Prism, skull, green, yellow + any; `rkey` five cards of 5 or 7: a Key; `rstar` two green 3 and three 8: a Star; `rdisc` Prism, purple skull, two purple, any: the Doorkeeper stone. Prisms stand in for any card but a skull; skulls count as their colour. The four Gems go to a Sleeper without one. Each once. The normal River bonus follows. BOOK
- F6s Skulls may go into the River only once the River Prism of the Key Bonus lies there. BOOK
- F7s Own place: whoever wakes a Sleeper may take it to their own place in place of the Waking line, once (2 players: twice, own colour first). Its curse then hits only them (snow still hits all). One of their stones lies on the stone card. A Gem may go there, it wins no Star. BOOK
- F8s The Doorkeeper stone counts for one colour of choice. All four colours covered: a Key (3 players need the Doorkeeper stone). BOOK
- F9s Four Stars (Gem 1-3, Gem 4-6, 9th on the Waking line, the River Star, the Egg Star: five to win) give a Key. BOOK
- F10s Star Bonus: any of the 8 second-half Doorkeeper cards. `trip` as a power card makes the trip Gem for any Sleeper without one; `shuffle` mixes all hands and deals from the next player on. BOOK
- F11s Bottom row filled a 4th time: first the Egg Star with its bonus card, then the 7 cards of the row (top cards only; Any card and covered skulls to the used pile) and that bonus card are shuffled and go under the player's deck. The Old Wyrm lies on the Last Light: an empty River pile no longer loses. The four Drift Sleepers with 8 Drift cards each come to the bottom row (laps 4, 5, 6, 7) with the Ghost rules. BOOK
- F12s Each of the first three Keys gives one Key Bonus of choice: `kprism` a Prism that lies in the River for good and turns F6s on; `kheart` a power card that brings back all Favors; `kfree` the Any card on any open row at once; `kriver` a Prism on the River pile. BOOK
- F13s The fourth Key wins. BOOK

## Dusk versions (Beginner table; option `plus`)
- P1 A+: no Stars for Gems (four Stars are left, all needed). River pile empty, one River Prism in the used pile. Mirrorveil is always in. BOOK
- P2 B+: the Doorkeeper acts as in D4 with its deck, but has no strength. fair: whoever plays to a row or the River must play two; whoever cannot and has no other action loses for all. BOOK
- P3 C+: both puzzles of a level must lie on the rows at once, the left card left of the right card (they may share cards), without Prisms, Mazehorn or Any card. BOOK
- P4 D+: Keys at 10, 5, 0, 0 (10, 15, 20, 20 damage), one per colour in the order red, blue, green, yellow. Only the player of that colour can take it (unused colours: anyone at 3; at 2 each player has both start colours). Someone else stops one short. Too much damage costs the taker that many cards from the deck; the last Key needs exact damage, else one short. Each Key: roll 1-4: snow, eye, pond, clay (Gem leaves the game). BOOK
- P5 E+: one stone each, only on rows or the River, after Star 1. Stars 2 and 3: all Favors come back. Star 4: hands open. Summit power: one Favor back. No Prisms in the Drift deck. `late` and `hold` are out. Your number and general tasks are done by the player BEFORE you. Win: four Keys home first, then the 4th Star while everyone holds a 1-5 of their colour; the 4th Star too early or without that loses. BOOK

## Other modes
- M1 Practice (stage A): wake all nine. No Stars, no power cards, no Gem action, giving is free, rows close after lap 3. Bottom row: Clay One, Two, Three with 8 Drift cards each; waking one puts its Gem on a woken Sleeper of choice (none: it is lost). BOOK
- M2 Solo: one person plays three seats, all hands open, 3 player set-up. First seat refills to 3, the others to 2. Each seat has two stones; a stone is a free draw of one card for that seat, at any time, once each. "Show hands" becomes "every seat draws one". In E all tasks are open and a draw from the task pile is a choice. In F the seats refill to 3 (lamp 4), one stone is a draw of 2, the other is for F7s. BOOK
- M3 Solo story: stages A to E in a row with three Clay seats (red Clay One, green Clay Two, yellow Clay Three), all refill to 3, no Brewmother in the box. BOOK
- M4 Titles and achievements: personal gifts and limits, goals for all, a tick sheet. BOOK

### M3 in detail
- Every stage also needs all six Gems made and given to six Sleepers before it counts as won. Stones are used in the own turn only, before the refill; one use each per stage.
- After a stage: 1 point per Star (at most 4), per Favor left (at most 2), per River Prism left on the pile or in a hand (at most 2); -1 for a lost try, a second loss gives 0 and goes on. Stars are also growth points; what is left of them after stage E counts up to 15. Stored cards count 2 points each (a Prism stored in C or D 3 or 2 more), at most 15 per seat. Sheet of 100; 60 is a success.
- Fourth action, once per stage and seat: store one number card or Prism under the seat (all stored cards of a seat show the same number). A card stored in A or B opens one of three special gifts; one stored in E gives a Gem of its own.
- Clay One: draw 1; grows to draw 2, draw from the Drift deck, give a card, play a card past all curses. Gifts: store on other seats; red is any colour in Gems; red is any number in Gems; four cards make any Gem.
- Clay Two: draw 2; grows to give a card, give any number of cards, past all curses, take a River card, hand over a stone. Gifts: green 1 5 9 given without a Favor; two blue starting cards more; one blue stone more.
- Clay Three: draw 2 from the Drift deck; grows to give a card, past all curses, discard the last card of a row, a hand card face down as a Prism (2 stones). Gifts: yellow past all curses; refill to 4 (2 stones); choose the Sleepers at set-up.
- Stage B: the Brewmother place holds only her power card with a Key; free once the other three woke; used once in C to E, it also brings the Stage card Gem. Stage C Expert takes B Sleepers in place of E. Stage D: at 4 Keys without six Gems the Doorkeeper stops acting. Stage E: no start tasks, two tasks per seat, all nine Sleepers need Gems (six, three stored ones, hers).
- Prices of the growth steps (engine `GROW`): the first step of each seat is free, "draw 2" costs 1 and "Drift deck" 2 (BOOK, its example); the others are DESIGNED, because the sheet's marks are lost in every public text: give 1, many 1, past curses 2, River card 2, last card 1, face down 2, hand over a stone 1, store on other seats 1. Clay One has four special powers in the book's list; three are gifts, "store on other seats" is grown (DESIGNED reading).
- A stone is used before the action. The book also allows it between action and refill; that would ask for one more tap in every turn (DESIGNED).
- After a lost try the grown steps stay, Stars of that try and cards stored in it are given back (steps: BOOK, the rest DESIGNED). The level is chosen at the start (the book names none).
- Chapter D: with four Keys but Gems missing the Doorkeeper rests, and more damage does nothing. Chapter E: when all nine have a Gem the last recipe may go to the Cat. BOOK
### M4 in detail
- Gifts for one player: start with 8 Drift cards; power cards may go face down as Prisms; refill to 4; red is any colour and number in Gems; blue 2 4 6 8 may go face down as Prisms; green odd cards given without a Favor; yellow past all curses; giving without Favors. Limits: no Prisms on the rows; own powers do nothing; no Favors; refill to 2; no talking.
- On the screen: 15 titles for the person (engine `TITLES`), 19 goals (`GOALS`). Five Stars, six Stars, two Stars less and the busy Fair change the game and are chosen before it; all others tick by themselves (`goalsWon`). "Without talking" means without a hint (C), without stones and hints (E). DESIGNED
- Face down as a Prism: tap the picked card once more. In chapter A crowns cannot lie face down. BOOK
- Goals: A one player wins four Stars, a 5th, all six; or win with two Stars taken out. B one player takes all Keys; top row without Prisms; all three 4th laps; Dusk Fair. C one player; Pro; silent; no stand-ins. D one player; no 8 or 9; four exact hits; every player their own colour. E Pro; no stones; all start tasks. Ticks for decks won, recipes, decks in one stage (3 to 5), hand size (4 to 9), stages by level.

## Win rates (Beginner, 23 Dec 2026)
All seats played by the teammates, 100 games a cell (about +/-10 points; the gentle row 48 games, +/-14). Random play: 0 % in 200 games in every cell. No rule and no card was changed. Aim: 25 to 60 %.
| Chapter | 2 players | 3 | 4 | before |
|---|---|---|---|---|
| B | 30% | 50% | 43% | 25 / 6 / 0 |
| C | 45% | 31% | 47% | 56 / 38 / 38 |
| D | 62% | 31% | 42% | 50 / 25 / 13 |
| E | 53% | 45% | 42% | 69 / 19 / 6 |
| F, published rows | 5% | 2% | 8% | 0 / 0 / 0 |
| F, gentle rows (our own help, chosen under "Chapter and level") | 38% | 23% | 38% | - |
How they plan (`src/bot.js`): the habits of B to F are number tables (`TUNE`) found by `tune.js` in self-play, one for each chapter and player count where the plain ones were weak; then a look-ahead (`plan`) tries the best moves on the same shuffles of the cards nobody can see and drops weak ones early. 10 to 75 ms a move in B to E, about 300 ms in F; the page stops thinking after 700 ms. Chapter A keeps its old habits (test `golden`).
Chapter F by the published rows stays far under the aim. The team wins three Keys in most games with two players; the fourth, four Stars, needs the Egg AND a second hard Star and the cards run out first. Tried without effect: longer look-ahead, other values for the Stars, own habits for the end game, learning from the look-ahead's own choices, other Bright Sleepers for two.

## Expansions and promos
None with rules. Looked 22 Dec 2026: the publisher's product page and shared folder, three web searches, the designer's answer that no expansion is planned (FORUM). Sold extras change only the look: shiny pictures of the 24 Sleepers, wooden pieces, stickers.

## Where a chapter could enter the Journey (not changed here)
B after night 3, C after night 5, D after night 7, E and F after the last night; Dusk versions as repeat nights.

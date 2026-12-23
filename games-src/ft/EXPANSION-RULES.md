# Sands of Qamar: what each expansion changes (read before coding)

Rows and states: `coverage.json`. Sources: publisher booklets and summary sheets (BOOK, PHOTO), listings (LIST). Words are ours.
All four are on by default in Play ("Base box only" is one tap); with all boxes off the game plays as the base game.

## The faults of the count: all fixed 22 Dec

Cities scored once; printed points (Jawhar 6, San'a 6, Hafiz 9, Amir 6, Majlis +5 each); 6 points for an unused cutpurse; cutpurses sent right after the tribe action, rivals choose, clockwise from the sender's left; rug and pipe as printed; mountains above and left of each Workshop.
Tests: `rules-ext-test.js` (one per row), `boxes-sim.js` (40 computer games per box), `boxes-shot.js` (a whole game per box by real taps).

## x1: promo djinns (2014 on)

| Ours | Points | Power |
|---|---|---|
| Amir | 6 | 1 gold when you take Advisors, 2 when a rival does |
| Majlis | not found | at the end each of your djinns, this one included, is worth 5 more |
| Dukkan | 0 | when a rival ends a move on a market tile, take the top goods card of the pile |

The third card's year is not confirmed. A promo goods-card set only replaces the Mystic cards (same function): nothing to build.

## x2: the Crafters (2015)

- **Adds:** 3 Workshops (blue, 5), 2 four-gold markets (red, 10), 1 Chasm, 15 Crafters, a tent per player, 6 mountains, 18 items, 2 new djinns, 2 replaced djinns.
- **Set-up:** 10 random base tiles + the 6 new tiles = a shuffled 4 x 4 centre; the other 20 around it: 6 x 6. Mountains go on the two edges printed on each Workshop: above and left (picture in the booklet). A closed-in tile means set up again. Nobody on the Chasm.
- **Mountains** block walking only, not Shadow range, Mason area or tent area.
- **Tent:** place it instead of a camel, every time you claim a tile (walk, Shadow, djinn, blade, red cutpurse). It is a camel in every way. It scores its tile + 1 per red tile around it, itself included. The end needs all camels AND the tent.
- **Crafter action:** keep the Crafters, draw that many items, keep 1 face down, discard the rest face up.
- **End scoring:** 3 per Crafter if no rival has more, else 2. Shadows may remove Crafters (board or a rival's).
- **Workshop (optional):** 1 Crafter or 2 Mystics: top item of the pile.
- **Four-gold market (optional):** any 1 card of the row; refill at clean-up.
- **Items:** precious 6 x 5 points, 3 x 7, 2 x 9. Magic, one each, any time in your turn, one per turn, then discarded:

| Magic item | Function |
|---|---|
| blade | remove 2 people from one tile; claim it if emptied and unowned |
| lamp | take a face-up djinn or the top of the deck |
| pipe | choose a tile; move up to 5 people from neighbour tiles onto it; no claims |
| rug | the last person may go to any tile but that of the second to last drop; colour rule stays; ignores mountains |
| ring | take any one item from the discards |
| charm | move one of your camels to any tile without a camel |
| horn | refill the row to 9, then order it as you like |

- **Djinns (all 6 points):** new: +3 per precious item; +2 per Crafter. Replaced: protection now covers Advisors, Sages, Crafters; the Shadow-keeper takes a removed Trader's card from the front of the row, a Mason's gold, a Crafter plus the top item, an Advisor or Sage.
- **Pipe:** people are moved, so mountains stop it (the note on mountains exempts only Shadows, Masons and the tent; the rug has its own exception).

## x3: the Cutpurses (2015, mini)

- **Adds:** 6 cutpurse cards (6 points each), 1 djinn (9 points: cutpurses of others do not affect you).
- **Set-up:** djinn into the deck; shuffle the cutpurses, 1 face up. Without the Crafters remove the purple one.
- **Get:** instead of a djinn at a Shrine, same price. Not usable the turn you buy it.
- **Use:** after a tribe action of its colour; then the card leaves the game.
- **Clean-up:** if no cutpurse is face up, turn one up.
- **Not djinns:** djinn effects do not touch them. A rival short of something gives what they can.

| Colour | Every rival | You |
|---|---|---|
| gold | discards 1 Advisor | keep 1 of them |
| white | discards 1 djinn of their choice | keep 1 |
| green | discards 2 goods cards of their choice | take 2 |
| red | takes back a camel from a tile of their choice | put your camel on 1 of those tiles |
| blue | discards 1 palm or palace from a tile they hold | place 1 of them on any tile you hold |
| purple | discards 1 item face up | take 1, face down |

## x4: Wonder Cities (2017)

- **Adds:** 3 blue + 2 red cities (5), the Great Lake, 15 people (3 per base colour), fifth player (8 camels, tent, marker), 5-player tracks, 22 wish cards, 2 djinns, 42 five-gold coins.
- **Set-up without the Crafters:** 36 tiles, 6 x 6; remove the 3 Crafter wish cards.
- **With the Crafters:** 36 base-and-city tiles, draw 14, add the 6 Crafter tiles: 4 x 5 centre, the other 22 around: 6 x 7; all 22 wish cards.
- **Both:** nobody on the lake (or Chasm); set up again if a tile is cut off. 1 wish card face up on each city.
- **Five players** (needs a box that adds tiles): track 18 12 8 5 5 3 3 1 1 0 0 0. On 1, 3, 5 the later bidder pushes the earlier one up and plays first.
- **Lake:** impassable; palms and palaces on the 8 tiles around it score double.
- **City:** end a move there, take its card if any. Empty cities get a card at clean-up.
- **Wish card:** if met, reveal and take the gold at once; else hold it and reveal when met. Held cards at the end: nothing.
- **City score:** 5 / 20 / 45 / 80 / 125 in all.

| Wish card (number) | Gold |
|---|---|
| own 2 wheat / 2 fish / 2 pottery (3 cards; shown, not discarded) | 10 |
| hold a Bazaar Stall and a Grand Bazaar | 15 |
| at least 2 palaces on your tiles | 10 |
| at least 2 palms on your tiles | 10 |
| hold 3 touching tiles in a straight line, across or down | 15 |
| hold one of the 4 corner tiles | 10 |
| 2 other wish cards already fulfilled | 10 |
| at least 3 djinns | 15 |
| reveal on a Mason action worth 15 gold or more | 15 |
| own 4 Advisors (counted again: 4 figures, set out evenly) | 10 |
| own 3 Sages | 10 |
| hold 2 Shrines | 15 |
| Crafters: hold a Workshop | 10 |
| Crafters: own 3 precious items, any mix (shown, kept) | 15 |
| reveal when your Shadows remove: yellow, white, green (3 cards) | 5 |
| the same, red | 10 |
| the same, blue | not public (ours 5) |
| the same, Crafter (Crafters card) | not public (ours 5) |

- **Djinns:** push djinn, 5 points: 1 gold when you push a rival's marker, 2 when a rival pushes yours; works with every player count. Wish djinn, 6 points: 1 gold per wish card you take, 2 per card a rival takes.

## Two boxes together

- Crafters + Wonder Cities: 6 x 7 set-up above; tent counts for "hold" wishes (it is a camel).
- Crafters + Cutpurses: purple cutpurse in.
- Not in any text found: whether a removal turned into "keep it" (Sirra) fulfils a Shadow wish card. Ours: it does (the card text calls it a removal); it is on the rules page.

## Searched and not found

Gold of the blue and Crafter Shadow wish cards; points printed on Majlis. Looked in: booklets (English, French), summary sheets, fan and shop pages, web search. One fan wiki refused the request and one file host dropped the connection; neither was tried another way.

## Checked by a second reader against the three published booklets (23 Dec 2026)
- A tile claimed by a Shadow or a djinn always got a camel; the booklet lets the player choose the tent every time. Repaired.
- The rules book and "Cards and pieces" showed every box, on or off. They follow the mix now.
- **Open:** may the pipe bring people over a mountain? The booklet says mountains only affect "Meeple movement", and names an exception for the rug alone. Ours: no.
- **Open:** Dafa with three markers on 0: ours pays for each rival marker that moves up.

# The Great Crumb Robbery: the rules in our words
Raccoons rob a night train on a model railway. Five rounds. In each, everybody first lays plan cards on one shared pile, then the pile runs card by card, and the train no longer looks the way you thought. Most crumbs win.
Sources: rule book, card photos from two independent sets, script text (read, never run), two written summaries.

## Set-up
- Seats 3 to 6: the engine plus one car per seat, any cars in any order (we draw them by lot). Each car starts with the loot in `content/train.json`; bags lie face down.
- Engine: the Inspector and one Cake Tin. The second tin waits beside the train.
- Each seat: one raccoon, 10 plan cards (Dash 2, Climb 2, Pop 2, Grab 2, Shove 1, Whistle 1), 6 corks, one bag of 250. Only the owner may look into a bag.
- 13 tickets lie ready: hits that come from the Inspector or an event.
- Rounds: 4 of the 7 cards for this number of seats (2-4 or 5-6), then 1 of the 3 stations. A round card is turned up when its round starts.
- First seat by lot. Seats 1, 3, 5 in turn order start inside the last car, seats 2, 4, 6 inside the one before it.

## Planning
- Everybody shuffles and draws 6 cards. The round card shows the turns. On a turn you lay one plan card on the pile, or draw 3 cards.
- Open: face up. Tunnel: face down. Double: each seat takes two goes in a row (lay or draw, any mix). Reverse: the other way round, still from the first seat.
- Corks and tickets in your hand cannot be laid; they only take up room.
- Cards not laid go back to your own cards.

## Running
First card laid runs first. A plan must be carried out if it can be, even when it hurts. If it cannot, nothing happens.
- **Dash**: inside 1 car; on a roof 1, 2 or 3 cars. The engine counts as a car. Standing still is not allowed.
- **Climb**: inside to roof, roof to inside, same car.
- **Grab**: one piece of your choice from your spot. Inside and roof of a car are two spots.
- **Pop**: give one of your corks to a raccoon elsewhere. Inside: only inside a neighbouring car. On a roof: any distance along the roofs, but in each direction only the nearest roof with somebody on it; if several stand there, you choose. No corks left: nothing happens.
- **Shove**: a raccoon in your spot. You pick the kind of loot it drops (a bag unseen); that lands in your spot. Then you move it one car, same level. No loot: it still moves.
- **Whistle**: the Inspector goes one car, either way. He never climbs.
- **Inspector**: whoever is inside the same car, however that came about, goes to its roof and gets a ticket.
- Cork and ticket cards go into the target's own cards for the rest of the game.
- Nobody leaves the train; a push past either end does nothing.
- More tickets needed at once than are left: nobody gets one; the pile stays.

## After the run
The event of the round card, if it has one (`content/rounds.json`). Then all cards are shuffled back and the next seat is first.

## Raccoons
Hush: first turn of a round may be face down; not later. Ledger: 7 cards at the start of a round. Dimple: not a target of Pop or Shove while another raccoon could be. Quickpaw: may keep a bag knocked loose by a shove. Upshot: also pops the other level of the same car. Kickback: a popped raccoon slides one car on, away from the shot.

## End
Bags, cherries, tins and the driver's tip count. Fewest own corks left = Top Popper, 1000; everybody tied gets the full 1000. Tie on crumbs: fewest hits taken (corks and tickets). Still tied: shared win.

## Expert play (printed variant, `expert: true`)
- Own discard pile, open to its owner at any time. Cards that have run go there. Hits land on top of the draw pile.
- Start of a round: fill the hand up to 6 (Ledger 7). Drawn hits stay in the hand while planning.
- After planning: keep any cards you like, discard the rest.
- Draw pile empty: shuffle the discard pile into a new one.

## Two raccoons each (printed; 2 or 3 seats)
Cars: 3 for two seats, 4 for three, plus the engine; round cards 2-4. Each pair: one of Hush, Ledger, Dimple with one of the others. Each seat one deck of 11 (Dash, Climb, Pop, Grab, Shove once per raccoon, one Whistle). Each raccoon has its own corks, loot and bag of 250, one of the pair in each of the two last cars; the seat chooses which.
Every round: before shuffling, choose one card into the hand, then draw 6 (7 in all; 8 with Ledger).
Cover: after a Pop on an open turn, one card of the other raccoon may follow at once (never Whistle).
Hush's team may lay its first card face down, whosever it is (then no cover).
Top Popper: the seat whose two raccoons together gave the most corks to others; corks on the partner do not count. Expert play is a free choice here too.

## Our reading where the sources are silent or differ
1. The one who shoves picks what falls (rule book, one summary); another summary lets the shoved one pick.
2. A bag lost to the Fine lies on the roof of that car (printed). It is the last thing that happens.
3. Two raccoons each: the first raccoon of a pair owns the Whistle (one copy, either would do).
4. One shove or pop with Dimple and her partner in reach: the partner counts as "somebody else".
5. The driver's tip is counted as crumbs, not as a bag; nothing can touch it after the last round.

# Spec: three and four players (rules engine only, no page)

New file src/party.js (globals, prefix MP), loaded after effects.js in load.js (both lists), build.py SRC and src/body.html. Small hooks in engine.js, combat.js, effects.js. Without `o.mp` nothing changes: byte-identical games.

## State
`newGame({mp: 3 or 4})` -> `G.mp = { n, lead: {D:'D1', G:'G1'}, step: 0, seat, own: {cardId: seat}, last: null, cap: {} }`.
Seats, four players: D1 holds au and gr; D2 holds va, hl, df; G1 holds pt, the marshal and the voice; G2 holds cv, sh and vael. Three players: D1 holds the whole Empire, G1 and G2 as before.
`mpSeatOf(G, nation or champion)`, `mpSeats(G, side)`, `mpOther(G, side)` (the seat of the side that is not leading; with one seat: that seat).

## The round
- From round 2 on the leading player changes on every side that has two players.
- Cards, side with two players: round 1 each player draws one card from each of the two decks (4 cards for the side). Later each player draws ONE card from a deck of his choice:
  pend `{h:'mpdraw', side, d:{seat, back}}`, moves `{t:'mpdraw', d:'DC'}` for decks that are not empty (both empty: no question). Leading player first. A side with one player draws as always.
- `G.hand[side]` stays one array for the side; `G.mp.own[card]` says whose card it is. Every card drawn by an action, a guide, a champion or an effect belongs to the seat that acts (the leading seat for tiles). A card leaves `own` when it leaves the hand.
- Hand limit 4 for each player of a side with two players, 6 for the single one. The discard question names the seat (`d.seat`) and offers only his cards; the pend stays until every seat is within its limit.
- After drawing (not in round 1's extra draws, but also in round 1 once): swap. pend `{h:'mpswap', side, d:{a:null, back}}`: the leading player answers `{t:'swap', c: card or null}` with one of his cards, then the other player the same; both named a card: they change owners. If one says null, nothing happens (and the second is not asked when the first said null). Card names are never logged.
- Relic phase: the leading Empire player. Watch dice: the leading Court player. Watch tiles, their damage, `reveal`, `tileq` of the Empire, new guide: the leading Empire player; `tileq` of the Court: the leading Court player.
- Actions: the order of seats is D other, G other, D lead, G lead, again and again (three players: D1, G other, D1, G lead). A side without dice is skipped, the other side goes on with its two seats in turn. Passing uses up the turn of that seat only.
- One Lamp a round for each SIDE.

## Who may do what
`mpFilter(G, moves)` is applied to the result of validMoves; `seatToAct(G)` returns the seat for every state (with a pend: d.seat, else by the rules here, else G.mp.seat, or the leading seat when the side is not the acting one).
- Levy: a nation steps or raises troops only by its own seat; riders only by G1; champions only by their seat. The step through a companion's gift (`mv.h`) is free for any Empire seat.
- Any seat of the Empire moves, hides the relic, sends heroes, moves heroes. Any Court seat moves riders and champions. The gift of vael only G2, of the voice only G1.
- Armies: a region with units of both seats is a mixed army. Its leader is the seat with more units, on a tie more elites, on a tie the leading seat (`mpHolds(G, k, rid)`, k = 'A' or 'IN'). Only he attacks with it, sorties, plays its battle cards, chooses its losses, retreats, moves in.
  He may march with any part, but not so that he no longer leads the part that acts. The other seat may march his own units out of the region (only units of his nations, with an army die or, with a leader of his among them, a hero die), nothing else.
- Cards: a seat plays only his own cards, also in battle. `mpCard(id)` = the only seat that may use the event half, or null: it is derived from the effects: collect every nation (`nat`, nations of `home`, of `at` when the op raises troops there) and every named champion (`minion:..` in pre, `c` in ops). All of them one seat: that seat; otherwise null.
  Card ops that move or attack with armies follow the army rules above for the seat that plays.
- A region with more than 10 units: the seats take off one unit each in turn, the other seat first.
- Elites lead: while vael is in play the elites of cv AND of sh lead (march with a hero die, leadership in battle). Today only cv; sh only with G.mp.

## Three players: the single Empire player
Two actions in a row (his own, the Court's between them do not count) never on the same nation: `G.mp.last = {nats: [...], rid}` after his action. Raising or stepping nation n is barred when last.nats has n. An army of ONE nation n may not act when last.nats is exactly [n].
A mixed army may act unless it is the same army (last.rid is where it stands now). Relic, heroes, cards that touch no army and drawing set last to null.

## Who of the winners has won
`mpWinner(G)` after G.win. Capture notes the seat that led the capturing army in `G.mp.cap[rid]` (cleared when the place is won back). Court: for each seat points of places it captured and still holds, minus points of its own places lost; higher wins.
Empire: the seat that lost fewer points of its own places. Equal: both. Three players and the Empire wins: D1.

## Computer players
AI.move(G) and all question answers must work for every seat through the filtered moves (AI code reads G.hand[side]: use only own cards where it counts them).

## checkInvariants
Hands: each seat within its limit when no question is open; every card in a hand has an owner of that side; `own` holds nothing else.

## Tests: party-test.js, style of heroes-test.js
One line for every sentence above; 12 computer games with mp 4 and 12 with mp 3 (at most 6000 moves each) with checkInvariants empty after every move and a result of mpWinner; base games unchanged.

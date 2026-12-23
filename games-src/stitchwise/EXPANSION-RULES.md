# Expansion rules to build (stitchwise)

Own words. Full state of each rule is in coverage.json.

## x1: The button box (cosmetic promo) (2014)

Pieces: Blue button tokens replacing the card ones (50); Black leather patches (3); Grey leather patches (2); Spool of thread (1).

- replaces: Components of the base game -> swapped for nicer pieces; no rule changes [ours: use not stated beyond replacing tokens]

## x2: The small ribbon card (promo) (2017)

Pieces: Five-by-five bonus card (1).

- adds: Special tile for the first 7x7 -> adds a second card: the first player to fill a 5x5 area takes it
- exception: Offer: three patches clockwise of the marker -> the card holder chooses from the first four, for the rest of the game
- adds: Cover rule for the 7x7 -> same for 5x5: squares filled outside the area do not matter
- exception: Score: the 7x7 tile gives 7 -> the 5x5 card gives no points
- combination: Who gets it -> first player only; 7x7 tile unchanged, one player can hold both

## x3: The paper rival (solo cards) (2018)

Pieces: Solo opponent cards (24); Plain deck (nothing on the backs) (12); Planning deck (budget shown on the backs) (12); Difficulty levels (5); Choice filters on the cards (4); Budget, filter order and income printed on each of the 24 cards (24).

- replaces: Two players -> one person plays against a card-driven opponent
- exception: Each player gets a board and 5 buttons -> the opponent gets no board and no starting buttons
- adds: Set-up -> pick one deck of 12, shuffle, discard 2 unseen
- adds: Set-up: difficulty -> a button marker goes 1, 9, 12, 15 or 18 spaces before the last space (levels 1 to 5)
- replaces: Start player -> the person always starts
- replaces: Turn: buy a patch for its price -> the opponent reveals a card; its number is a budget for this turn; it never pays real buttons
- exception: Turn: advance when you cannot or will not buy -> it advances only when it can afford none of the three; advancing gives it no per-space buttons; income marks still count
- replaces: Turn: free choice -> exactly one affordable patch: it takes it
- replaces: Turn: free choice -> several affordable: apply the three filters of the card top to bottom until one remains; skip a filter that would leave none
- adds: Filter: time -> keep patches whose time does not put it past your token
- adds: Filter: buttons -> keep the patches with the most button icons
- adds: Filter: size -> keep the patches with the most squares
- adds: Filter: distance -> keep the patch furthest from the marker
- replaces: Turn: place the patch -> it places nothing; it keeps two piles, with and without button icons; marker and token move as normal
- adds: Card after use -> discarded; turn order as in the base game
- replaces: Income: one button per icon -> on passing an income mark it takes the number in the bottom corner of the current card (0 to 5)
- adds: Empty deck -> shuffle the discards, including the two set-up cards, into a new deck (the book does not put two aside again)
- replaces: 7x7 tile to the first full square -> it takes the tile when its token reaches or passes the marker, unless you filled 7x7 first; then remove the marker
- replaces: Its score: tile -> all levels: 7 if it holds the tile
- replaces: Its score: level 1 -> nothing else
- replaces: Its score: level 2 -> plus 1 per button it holds
- replaces: Its score: level 3 -> plus 1 per button held and 1 per patch with icons
- replaces: Its score: level 4 -> plus 1 per button held and 1 per icon on its patches
- replaces: Its score: level 5 -> plus 1 per button held, 1 per patch with icons and 1 per icon
- exception: Win and tie -> you win with more points; tie as in the base game
- exception: Leather patches taken by the opponent -> not public [ours: it takes them off the track like any player and scores nothing; the book does not mention them]
- combination: With the five-by-five card -> the solo rules give it no board, so it cannot earn the card; nothing is published for the pair [ours: searched the card sheet and the solo rule book]

## Built (22 Dec 2026)
x2 and x3 are in, each with its own switch under Play: x2 on by default, x3 (another way to play, alone) off until chosen. Rules: `src/engine.js` (`G.five`), `src/solo.js` (`G.solo`); table: `src/extras.js`, `src/extras.css`. x1 is not built (looks only) and not offered.

## For the builder (how it was planned)
- Order of work: x2, then x3. x1 is looks only (optional).
- x2 touches the offer (first 3 becomes first 4 for the holder), a new 5x5 check beside swBonus, no score change. The computer players must value the fourth patch.
- x2: the sheet does not say what happens if both fill 5x5 in one move: impossible, only one player places at a time.
- x3 card functions: budget (number), ordered list of three filters out of time / icons / size / distance, income 0 to 5. Card values are not public: we would have to write our own 2 x 12 cards and say so on the rules page.
- x3 marker spaces on the 53-space board: levels 1 to 5 at 52, 44, 41, 38, 35 (53 minus 1, 9, 12, 15, 18).
- x3 turn: budget test, then 0 affordable = advance; 1 = take; more = filters. The patch must not be tested for fitting, it has no board.
- x2 with x3: nothing published; the opponent has no board, so only the person can earn the 5x5 card.

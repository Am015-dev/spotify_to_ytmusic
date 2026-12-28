# Whisperwood: the rules in our words
A creature has its lair on exactly one hex of the wood. Every keeper holds one true clue about it; only all clues together point to the lair. Who searches the lair first wins.
Sources: public rule summary checked against the rule book ("BOOK"), the publisher's one-page sheet for two ("SHEET"). Tiles, clue wording and puzzles are our own work, see the last part.

## What Play starts
Plain wood, 3 keepers (you and 2 rivals, Easy the first time, then the level chosen last), a new puzzle, two opening refusals each, then turn by turn until the lair is found.

## Set-up
1. Six tiles of 18 hexes lie 2 across and 3 down: 108 hexes. Order is free, each tile may be turned half round.
2. Landmarks of two kinds, lantern and cairn. Plain wood: one of each in amber, teal and plum (6). Deep wood: also in coal (8).
3. Every keeper gets one secret clue and the markers of one colour: yes markers and no markers. No two keepers hold the same clue.
4. Opening: from the first keeper on, clockwise, one no marker each on a hex where the own clue rules the creature out; twice round. Then the first keeper has the first turn.

## Rules that always hold
- Every marker is true. Markers stay for good.
- A hex with a no marker is closed: no question, no search, no marker of anybody. So a hex has at most one no.
- A keeper has at most one marker of a colour on a hex. Yes markers of several keepers may share a hex. Hexes with landmarks may be used.
- Steps are counted from hex to hex; the thing itself is 0 steps away.

## A turn: one of two things
**Ask.** Choose an open hex and one other keeper who has no marker there yet: can it be here? He puts a yes marker or a no marker there. After a no the asker pays: one no marker of his own on another hex where his clue rules it out. One may ask about a hex one knows to be wrong (bluff).
**Search.** Choose an open hex that your own clue allows. Put your yes marker there; if one of yours is there already, a yes marker goes on another hex your clue allows. Then the others answer clockwise; who already has a yes there is passed over. The first no ends the search, and you pay as after a question. No no at all: you have found the lair and won.
The turn passes to the left.

## Clues: 6 families
| Family | Plain wood | Deep wood adds |
|---|---|---|
| on one of two kinds of land | 10 | the "not" of each |
| at most 1 step from one kind of land | 5 | the "not" of each |
| at most 1 step from the ground of either beast | 1 | the "not" |
| at most 2 steps from a kind of landmark | 2 | the "not" of each |
| at most 2 steps from the ground of one beast | 2 | the "not" of each |
| at most 3 steps from a colour of landmark (either kind) | 3 | coal, and the "not" of each |
Plain 23, deep 48.

## Two keepers
Set up as for four: four clues, each keeper has two clues and two colours. Opening: two no markers each, of either colour.
- Asked, both clues allow the hex: a yes of both colours. Exactly one is against: a no of that colour. Both are against: he chooses one colour for the no and does not say that he chose.
- A search needs both own clues. A yes of mine that already lies there goes to another allowed hex instead, one for each such colour.
- The price after a no: one no marker of either colour.

## Hint for a stuck table
All keepers agree (with 4 or 5 one may refuse): the table learns what kind of clue nobody holds.

## Our reading where the sources are silent
- No hex left for a marker one must place: it falls away.
- Two keepers: the asked one already has a yes of one colour on the hex: his other colour answers there, and if it is a yes the first colour puts one elsewhere (the sheet says this for the searcher and that it is always one no or two yes).
- Hint: the engine names one family that nobody holds, once a game.
- Repairing a wrong marker is not needed: the engine lets nobody place a false one.

## Ours, not the printed one
- The six tiles: own layouts; same size and number, five kinds of land, two kinds of beast ground.
- No printed set-up cards: `puzzle.js` makes the wood and the clues. Promise: exactly one hex fits all clues, without any one clue more than one hex is left, no clue twice, only clues of the chosen game. Clue mix: a family is drawn first, then a clue in it, no family more than twice. The printed cards were not copied or counted, so their mix is not compared.

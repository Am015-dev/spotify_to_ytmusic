# Expansion rules to build (tidewake)

Own words. Full state of each rule is in coverage.json.

## x1: Deepwater Perils (2013)

Pieces: Rift gate tile (1); Rogue wave tile (in the leviathan pile) (1); Rogue wave marker tile for the board edge (1); Maelstrom tile (1); Deck cannon tiles (5); Arrows on the wave and maelstrom tiles (2).

- adds: Base set-up -> each of the pieces is optional and may be used alone
- adds: Wake deck -> the gate is shuffled in
- exception: Turn: place a wake tile -> the gate may be played instead, on the square ahead, replacing nothing
- exception: Elimination -> the holder may play the gate to escape, also out of turn; holds 2 tiles until own turn ends [ours: square for an out-of-turn gate is our choice (free neighbour); the book says wake-tile placement]
- adds: Ships on the gate square -> move one at a time in play order, active player last, then leviathans
- adds: Where a ship lands -> two dice give the square, as when placing a leviathan [ours: ours rerolls a square with a leviathan or the gate, or an empty one if you hold no tile]
- adds: Landing on an empty square -> the player places a tile from hand, picks wake and direction, sails to its end
- adds: Landing on a tile -> pick wake and direction, sail to its end
- exception: Shared wake, same direction -> not allowed on arrival either; opposite direction is fine [ours: no test]
- adds: Sailing into the gate later -> carried through instead of being lost [ours: ours stops after two passes in one move, our guard against a loop]
- exception: Leviathans entering the gate -> the active player rolls a new square; the gate stays all game
- adds: Leviathan pile -> the wave tile is shuffled in; may appear at set-up
- adds: Placing the wave -> placed like a leviathan, spun at random; arrow 2 shows travel direction; does not count toward the minimum of 3
- adds: Wave row -> its square and all squares left and right of its facing
- adds: Strength -> 2 when placed, 3 in the second and third rounds on the board, 4 from the fourth on
- adds: Active ship in the row -> roll one die, at least the strength, or the ship capsizes; also at strength 2 when the wave appears on it [ours: no roll when the wave appears on the active ship]
- adds: Ship pushed into or through the row by another tile -> rolls at once
- adds: Wave movement -> one square once per round, before the placing player takes their next turn
- adds: Wave against tiles -> passes over tiles, leviathans and pieces; only ships are hurt; ships may end on its square
- exception: Wave leaving the board -> both wave tiles leave the game, not back to the pile
- adds: Leviathan pile -> the maelstrom is shuffled in, placed like a leviathan, not counted toward 3
- adds: Calm roll (no 6, 7 or 8) -> the maelstrom moves one square by one die
- adds: Maelstrom die -> faces 1 to 4 are directions, 5 and 6 keep it still
- replaces: Maelstrom entering a square -> tile and ships leave the game (not recycled), leviathan removed
- exception: Leviathan entering the maelstrom -> removed from the board
- adds: Maelstrom off the board -> out of the game
- adds: Wake deck -> 5 cannons are shuffled in
- exception: Drawing -> a drawn cannon may be kept, or shown, discarded from the game and replaced
- exception: Hand of 3 -> at most 2 cannons
- exception: Turn: place a wake tile -> a cannon may instead destroy a leviathan next to your wake [ours: ours reads this as next to the ship current tile or the square ahead]
- exception: Leviathan would sink a ship -> its owner may fire a cannon at any time, also out of turn; holds 2 tiles until own turn ends
- replaces: Used cannon and leviathan -> cannon leaves the game; leviathan goes to the bottom of its pile and counts against the minimum of 3
- combination: Gate with maelstrom or wave on one square -> all may share it; the gate still works, ships leave before meeting them; only ships and leviathans use the gate [ours: wrong for the maelstrom: ours throws it through the gate like a leviathan; no test]
- combination: Wave and maelstrom -> neither counts toward the minimum of 3 leviathans
- combination: Cannon against wave or maelstrom -> cannons hit leviathans only [ours: built; no test]
- combination: Cannon and gate both in hand -> either may save a ship [ours: no test]
- combination: Solo with cannons and gate -> a published solo variant adds both [ours: switches can be on in solo; no preset, no test; details not public]

## For the builder (x1 is built; these are the open points)
- Wave that appears on the active ship: roll at strength 2 at once.
- Maelstrom moving onto the gate: it should share the square, not be thrown through; the gate still carries ships off before they meet it.
- Out-of-turn gate: check the placement square against wake-tile placement rules.
- Edge marker for the wave: a second piece on the board edge ahead of the wave, showing the same strength.
- Missing tests: same-direction arrival, gate with maelstrom and with wave, cannon against wave or maelstrom, cannon and gate both in hand.
- Stale doc: RULES-CHECKLIST.md still says the board is 6x6; the game is 7x7.

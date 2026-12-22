# Perch & Plume: what the first game teaches, and when

The first game is one whole real game (4 rounds, 8 + 7 + 6 + 5 turns) from 0 points against an easy rival, on the full table, every move free (`src/coach.js`).
Only the deal is fixed (seed 41): three birds for three places, two of them playable at once; the first goal is birds in the forest.

1. **Aim first:** "Most points after 4 rounds wins", with the six sources of points tagged on the things they come from. One touch: Start.
2. **Then a note only when a thing matters for the first time**, beside that thing, at most 12 words, at most two in a turn; it never takes a touch and goes at the next one.
3. **"A plan?"** gives one plan for this turn with its reason, when asked. After 9 quiet seconds the first game points at that button once.

| what | when | where the note stands |
|---|---|---|
| a cube is a turn, how many | first turn | my cubes |
| the first free space says what I get | first row touched | that space |
| the lifted food pays / where missing food comes from | first bird touched | my food / the forest row |
| which die to take | first food | feeder |
| face-up birds or the deck | first card | deck |
| nests hold a limited number of eggs | first egg | a nest |
| the trade on every second space, may be refused | first trade | the line |
| the rival plays by the same rules | second turn | the rival's mat |
| a row used again: its birds work again | after the first such bird | row head |
| birds further right cost eggs | first row with a bird and no eggs | the price strip |
| the star: counts for my bonus card | first such bird | that card |
| the round goal and its points | four turns before a round ends | goal board |
| one cube less each round | round 2 | my cubes |
| a second bird as a gift | first time | my hand |

Not told by a note, but seen when it happens and written in How to play: ties, the re-throw of the feeder, powers between turns, hunts, the end count.
Proof: `node tests/table-play.js pc|ph first`; with `LOG=1` and speed 1 it prints every line and note with its second.

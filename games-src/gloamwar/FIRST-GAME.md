# Basileia: the first game (22 Dec 2026, second version)

**It is the real war.** The button "First game" starts the published set-up on the whole board, with all dice, cards, nations, heroes and rules,
as the Empire against the Easy rival. Nothing is hidden, locked, shortened or thrown again. (The first version had three small stages with
taken-away pieces. The owner wants the real board game; Playbook 2.3.) "Play the full war" stands beside it, "Short war" and "Chapters" are extras.

What the first game adds (`src/first.js`):
- One line under the question at my edge when a rule first matters, at most two a round (three in round 1, the first is the aim). Each is said once and stays
  until something happens. At most 12 words. The board, the dice and the buttons never wait for it.
- At the start of each round: what the last round changed ("Last round: relic 2 steps, corruption up 1. He took 1 point.").
- After 8 seconds without a move the Hint button turns gold. No text, nothing blocked.
- Undo is free as in every war, as long as nothing was rolled or drawn.
- When it has been played to its end, "Play the full war" becomes the big button.

Order of the lines: how I win, what a turn is, then when they first matter: relic found, walking, armies, raising, cards, the Any die,
corruption, siege, champions, his points, the last road.

Checks: `WAR=first node tools/table-play.js 2048x1146 <folder> 30 5 D` plays it by tapping what is lit; `node tools/fit-check.js` checks the sizes.

# The full game's table (22 Dec 2026, `src/desk.js`, `src/desk.css`). Owner status: please retest.

**The real table.** Two players sit across one very wide painted map. On it: armies as figures, cities, the relic's figure, the road to the
furnace. In front of each side: its action dice. Beside the map: the hunt box with the dice that search the relic, the heroes who travel with
it, a track on which every nation creeps towards war, the tracks for the relic and its corruption. In each hand: cards from two decks.
What a player does with his hands: picks up a die, moves figures with it, lays the die in the box, plays a card.

**Ours.** Far edge = the rival's dice and cards, the hunt box, relic road, corruption, city points. Middle = the map. My edge = my dice, the one
line, at most four choices, my cards, both decks, my heroes, the nations' road to war.
- One set of map data, laid two ways (`layBoard` in mapview.js): wide on a wide screen (Empire left, Furnace right, sea along my edge), upright
  on a phone, where one front shows and the small map opens the whole board.
- Both edges have a fixed height, so the map never changes size during a turn.
- Tap a die, its places light up, tap one. One kind of thing is lit at a time, so a tap means one thing. The Any die first becomes a face.
- A choice that is a place is made on the map, never in a list. Seen relic: gold keeps all steps, the others say what they lose.
- Only an attack asks once ("Attack X? Wins 53 times in 100"). Everything that rolled nothing and drew nothing can be undone.
- "Best aim" is the highest-scored order of the engine's own weighing, with its number or reason. A tap on it lifts that die.
- The rival moves by himself and rests about 2 to 5 s by length of the text; what he changed stays ringed until my move; "Show again".
  Menu > Speed: Calm, Fast, Wait for my tap.
- Pieces: 1 to 3 figures by size of the army, the shield or diamond counts all troops, the gold disc the cataphracts among them, a pennant = a leader.
- Cards without a picture of the owner show a scene built from the game's own pieces (`src/cardart.js`); `own-<card id>.webp` replaces it.

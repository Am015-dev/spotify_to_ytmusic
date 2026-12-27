# Basileia: the first game (22 Dec 2026, second version)

**It is the real war.** The button "First game" starts the published set-up on the whole board, with all dice, cards, nations, heroes and rules,
as the Empire against the Easy rival. Nothing is hidden, locked, shortened or thrown again. (The first version had three small stages with
taken-away pieces. The owner wants the real board game; Playbook 2.3.) "Play the full war" stands beside it, "Short war" and "Chapters" are extras.

It is played as the side chosen on the title. What the first game adds (`src/first.js`, `src/turn.js`):
- Before the first die: the aim. Both ways to win for me and both for him, drawn on a small map (`TN.aim`, also at the start of every other war).
- One line on paper at my edge when a thing first matters, and a gold ring round the thing itself (hunt box, dice, relic, road to war, cards, lamps). Each is said once
  and stays until something happens. The board, the dice and the buttons never wait for it. The Night Court has its own lines.
- From round 2 on, or when nothing new has to be said: one plan for this round in words. "A plan?" says it at any time, rings the places and marks the die.
- After 8 seconds without a move the plan button turns gold. Undo is free as in every war, as long as nothing was rolled or drawn.
- When it has been played to its end, "Play the full war" becomes the big button. The seven lessons (Menu > Lessons) are played on the same table; lesson 1 is the walk of the relic.

**Four visible stages (27 Dec, `src/stages.js`, `src/stages.css`).** Same war, same rules, same dice. The strip at my edge starts with "Stage 1 of 4: Walk the relic"
(then Call a nation, March and fight, Win the war; the Night Court begins with Look for the relic). Each stage opens and closes with one card: the die it is about, my goal,
then what happened with my numbers. A stage ends when its goal is met, at the latest 1 or 2 rounds later. "I know this" skips it, a touch on the strip reads it again, the title goes on
at the same stage. State in `G.first` (stage, card, b = the table as the stage began), so the saved war carries it. Check: `node tools/stages-test.js <stage folder> [pictures]`.

Order of the lines: how I win, what a turn is, then when they first matter: relic found, walking, armies, raising, cards, the Any die,
corruption, siege, champions, his points, the last road.

Checks: `WAR=first node tools/table-play.js 2048x1146 <folder> 30 5 D` plays it by tapping what is lit; `node tools/fit-check.js` checks the sizes,
`node tools/text-size.js` every text and every pair of names, `node tools/war-taps.js 402x724 D 5 600` plays one whole war by real taps, `node tools/reach.js` whether a finger reaches every place.

# The full game's table (22 Dec 2026, `src/desk.js`, `src/desk.css`). Owner status: please retest.

**The real table.** Two players sit across one very wide painted map. On it: armies as figures, cities, the relic's figure, the road to the
furnace. In front of each side: its action dice. Beside the map: the hunt box with the dice that search the relic, the heroes who travel with
it, a track on which every nation creeps towards war, the tracks for the relic and its corruption. In each hand: cards from two decks.
What a player does with his hands: picks up a die, moves figures with it, lays the die in the box, plays a card.

**Ours.** Far edge = the rival's dice and cards, the hunt box, relic road, corruption, city points. Middle = the map. My edge = my dice, the one
line, my cards, both decks, my heroes, the nations' road to war.
- One set of map data, laid two ways (`layBoard` in mapview.js): wide on a wide screen (Empire left, Furnace right, sea along my edge), upright
  on a phone, where one front shows and the small map opens the whole board.
- Both edges have a fixed height, so the map never changes size during a turn.
- The turn by touch (`src/turn.js`): take a die and everything it can do is lit at once, or touch the piece itself and the right die comes up. A place with several uses shows them
  as pictures beside it. A slip then says what happens and what it costs; the gold button, or the same thing again, does it. A piece that cannot move says why in one line.
- The strip at my edge shows the six phases of a round: Cards, Relic, Hunt, Roll, Actions, Victory. The victory check and the new cards are seen at each new round.
- A choice that is a place is made on the map, never in a list. Seen relic: gold keeps all steps, the others say what they lose.
- Everything that rolled nothing and drew nothing can be undone.
- The rival moves by himself and rests about 2 to 5 s by length of the text; what he changed stays ringed until my move; "Show again".
  Menu > Speed: Calm, Fast, Wait for my tap.
- Pieces: 1 to 3 figures by size of the army, the shield or diamond counts all troops, the gold disc the cataphracts among them, a pennant = a leader.
- Cards without a picture of the owner show a scene built from the game's own pieces (`src/cardart.js`); `own-<card id>.webp` replaces it.

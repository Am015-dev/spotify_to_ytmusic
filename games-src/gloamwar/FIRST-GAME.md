# Basileia: the first game (22 Dec 2026)

One story in four stages, real rules, easy to say aloud. Owner status: please retest.

**In 10 seconds:** "I am the Empire. My relic must get to Hydrea, 4 steps away. Now: walk on, or hide until tomorrow."

| Stage | You must | Each turn you choose | New on the table | Lost when |
|---|---|---|---|---|
| 1 The relic | carry it 4 steps, Lychnia to Hydrea, in 3 days | walk now (odds shown) or hide until tomorrow | one road, the relic, 2 Watch dice, corruption | corruption 4, or 3 days gone |
| 2 The armies | hold Hydrea for 3 turns against one raider army | which army marches, or strike first | armies, battles, raiders | Hydrea falls |
| 3 The dilemma | carry it 4 more steps, Hydrea to Argyra, in 4 turns while Hydrea holds | an Envoy die walks the relic OR leads an army; a Legion die only marches | rolled dice, the rival's Eye | corruption 6, Hydrea falls, or 4 turns gone |
| 4 The war | the short war with all rules: relic to the Furnace, or 4 city points | everything | cards, nations, heroes, lamps, sieges, whole map | corruption 12, or 10 rival points |

Rules of the screen
- Not taught = not on the table: no track, die face, nation, card or tab before its stage.
- At most 3 suggested orders, all others one tap away. Each order is a sentence with its purpose and its price
  ("March from Sideros to Hydrea. 5 defenders instead of 3, against 6 raiders"). No order is marked as the right one.
- One sentence with its reason per new rule, when it first matters. No "tap to go on" bubbles.
- Rival: one move per tap. A stage ends with what happened and why.

How the stages hide without faking (`src/stages.js`)
- Pieces are taken off the board, card decks stay in the box, each side has fewer dice. Every move is a legal engine move; every hunt, tile
  and battle is the real roll.
- A die that lands on a face not taught yet is rolled again (stage 1: Envoy only, stage 2: Legion only, stage 3: Envoy, Legion, Any).
- Stage limits differ from the full game and are said on screen: corruption 4 / 6 instead of 12, and a turn limit.
- Left out until stage 4: walls and sieges, a companion taking a wound, resting in a city, marching two armies with one die.
- Stage 2 also ends when the raiders are destroyed: nothing would be left to decide.

Won and lost (`node tools/stage-sim.js`, real engine, rival on Normal)
| Stage | Sensible play | Relic first, always | Armies only | Do nothing | Random orders | Decisions with a second good option |
|---|---|---|---|---|---|---|
| 1 (300 games) | 78% | 54% | 0% | 0% | 58% | 35 of 40 |
| 2 (80 games) | 90% | (no relic here) | 90% | 8% | 3% | 16 of 18 (the orders shown on screen) |
| 3 (40 games) | 88% | 68% | 0% | 0% | 0% | 11 of 11 (one game) |

"Second good option" = another order within 15 points of the best one's win chance, 24 to 30 games played out per order. It also counts turns
where everything still wins, so it is an upper limit. Stage 4 is the short war (STRATEGY-DESIGN.md has its numbers).

Checks: `node tools/first-play.js` plays the stages by tapping the screen, `node tools/fit-check.js` checks both his sizes and 1366x768.
Open one stage directly: `?stage=1` to `?stage=4`.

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
  Menu > Speed: Calm, Fast, Wait for my tap. The first game's stages always wait for a tap.
- Pieces: 1 to 3 figures by size of the army, the shield or diamond counts all troops, the gold disc the cataphracts among them, a pennant = a leader.
- Cards without a picture of the owner show a scene built from the game's own pieces (`src/cardart.js`); `own-<card id>.webp` replaces it.

# Ochre Horizon: rules, checked against the published game (22 Dec 2026)

Sources: a public rules summary (goals, prizes, projects, payment, drafting, solo, end of game) and a public card list whose 208 cards were
counted by type, tag, price, points and requirement. No text was copied. Tests: `node game/rules-test.js` (one per row or more).

| Rule | Real | Ours before | Now |
|---|---|---|---|
| Five goals | rating 35; 3 cities; 3 greeneries; 8 building tags; 16 cards in hand | five inventions of our own | the real five, our names (High Standing, City Founder, Green Hand, Mason, Forward Thinker) |
| Goal price | 8 credits, 5 points, one owner, 3 of 5 | same | same |
| Five prizes | most tiles; credit production; science tags; heat; steel + titanium | five inventions of our own | the real five, our names (Landholder, Treasurer, Scholar, Stoker, Quarry Master) |
| Prize price, points | 8 / 14 / 20, 3 of 5; first 5, second 2, ties in full, shared first leaves no second, 2 players: no second | 2 players only | all of it, 2 to 5 players |
| Standard projects | sell cards 1 each; power 11; comet 14; ocean 18; greenery 23; city 25 with +1 credit production | same | same |
| Payment | steel 2 (building), titanium 3 (space), I choose the mix, no change given; heat only with a card that allows it | chosen by the game | I choose with - and +; a sensible mix is set to begin with |
| "Any player" loses production | the player who plays it chooses; the full amount; may be oneself; if nobody can, the card cannot be played | always the rival, text wrong | I choose, me included; the line names who lost what |
| Remove cubes | up to the amount, from one other player | always the only rival | I choose among those who hold some |
| Drafting | take 1 of 4, pass on, direction changes each generation, then buy at 3 each; not in generation 1 | a hidden switch | a visible choice before each game, right direction |
| Players | 1 to 5 | 2 | 1 to 5; first player moves on clockwise |
| Solo | rating 14, 2 neutral cities with a greenery beside each, no goals or prizes, 14 generations, won only with a finished planet; losses may hit a neutral company | missing | built |
| Start | 2 companies, 10 cards at 3 each, no starting production (company cards in play), beginner company 42 credits and 10 free cards | same | same |
| Card count and kinds | 208: 112 one-time, 59 lasting, 37 events; 35 with an action | 118 / 48 / 42; 27 with an action | 112 / 59 / 37; 35 |
| Tags (cards) | building 68, space 44, science 33, power 27, plant 25, earth 23, microbe 17, jovian 12, city 12, animal 11 | up to 13 off | within 3 of each (data/validate.js) |
| Average price | 12.05 | 14.25 | 12.35 |
| Card that cannot place its tile | cannot be played | played, tile lost | cannot be played |
| Last greenery, all players | after the last production everybody in turn order may turn 8 plants into a greenery, as often as they can | two players | all players |
| Full tie | shared win | the human won | shared win |
| Oceans, temperature, oxygen, bonuses at -24, -20, 0 and 8 %, tile rules, 2 credits per ocean beside | | same | same |

## What is different on purpose
- Card designs, names and pictures are our own: the kinds, tags, prices and effect families match, the single cards do not.
- The map has our own bonus layout and names; same shape, 12 sea spaces, 4 volcanoes, one reserved city site, two cities off the planet.
- The comet and ocean projects are not offered when their track is full (the real game lets you waste the money).
- 12 companies plus the beginner one, all our own powers.

## Not built (say so on the rules page)
- Expansions, other maps, card sets of later boxes.
- The game without company cards where everybody starts with 1 production of each kind.

## How every sentence is kept true
Card sentences are rendered from the effect data (data/mix_patch.py); `rules-test.js` reads each sentence, plays the card and compares.

# Ochre Horizon: rules, checked against the published game (22 Dec 2026)

Sources: a public rules summary (goals, prizes, projects, payment, drafting, solo, end of game) and a public card list whose 208 cards were
counted by type, tag, price, points and requirement. No text was copied. Tests: `node game/rules-test.js` (one per row or more).

| Rule | Real | Ours before | Now |
|---|---|---|---|
| What Play starts | the full game, 1 to 5 players, base map, real set-up and length | same, but on a map with bonuses of our own | the full game on the base layout; "First game" beside it says it is staged (4 stages) |
| Map | 61 spaces, 12 sea, 4 volcano, one reserved city; bonuses fixed per space | 22 of 61 spaces and 5 of 12 sea spaces differed | the layout written out in REVIEWS/suite-22dec/PLAY-STARTS.md, names of places our own |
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
| Card count and kinds | 208: 112 one-time, 59 lasting, 37 events; 35 with an action | 118 / 48 / 42; 27 with an action | same |
| Every card and company: price, tags, requirement, effect, points | published | 1 of 208 cards | 208 of 208 and 13 of 13 (data/compare.js) |
| Average price | 12.05 | 14.25 | 12.05 |
| Card that cannot place its tile | cannot be played | played, tile lost | cannot be played |
| Last greenery, all players | after the last production everybody in turn order may turn 8 plants into a greenery, as often as they can | two players | all players |
| Full tie | shared win | the human won | shared win |
| Oceans, temperature, oxygen, bonuses at -24, -20, 0 and 8 %, tile rules, 2 credits per ocean beside | | same | same |

## What is different on purpose
- Names, wording and pictures of cards, companies and places are our own. Their function is the published one.
- The comet and ocean projects are not offered when their track is full (the real game lets you waste the money).

## The deck (22 Dec, second round: the published functions)
- All 208 project cards, the 12 companies and the beginner one have the published price, tags, requirement, kind, effect, points, start money,
  start production and power. `node data/compare.js` compares each with `data/published.json` and prints 221 of 221.
- Where the published facts come from: a public code repository of the base set with its corporate cards. Price, kind, tags, requirement, points and
  most effects were taken from it by script. For about 65 cards whose effect is written there as code, the fact was read from the printed description by hand.
- Counts by themselves: 112 one-time, 59 lasting, 37 events, 35 with an action, average price 12.05: the published totals, exactly.
- Data source: `data/deck.py` (one line per card). The picture belongs to the id; each function was given to the picture that fits it best.

## Not verified
- The map, space by space: a public search confirmed the reserved city and the steel, titanium and card bonuses in general, but gave no picture or
  row-by-row description. The layout is taken from PLAY-STARTS.md as written.

## Extra boxes
- Built, each behind its own switch: x2 to x7 (EXPANSION-RULES.md, coverage.json, tests in game/boxes-test.js). Not built: x1, x8 to x11.
- Data: data/ext.py writes ext.json, game/gen-data.py makes one game/src/data-<box>.js for each box.

## How every sentence is kept true
Card sentences are rendered from the effect data (data/deck.py); `rules-test.js` reads each sentence, plays the card and compares.

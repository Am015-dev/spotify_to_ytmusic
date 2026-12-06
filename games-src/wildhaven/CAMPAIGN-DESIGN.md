# Wildhaven journey: The Wildhaven Journey (45 scenarios, 6 acts)

You are the new director of Wildhaven Park. Each scenario is a normal game of Wildhaven (same rules, same cards) with a
special start, a goal, a round limit and 1-3 stars. Nothing in the engine changes: every scenario is a set of setup
parameters (`campaign.json` `setup`), executed by `src/scenarios.js` (`WH_SCEN`). Three lesson chapters (c1-c3, the existing
tutorials) come first; scenarios s01-s45 follow, each opening when the one before is beaten.

## Files
- `campaign.json`: cast, acts, features, perks, choices, 3 lesson chapters + 45 scenarios (story lines, setup, goal tests, stars, easier mode, measured `bal`).
- `src/scenarios.js`: `WH_SCEN.setup(id, perks, flags, {easier, seed})` -> `{opts, tweak(G)}` (or `start(...)` -> ready G),
  `goal(G, id)` -> `{done, lost, stars, got[3], progressText, m}`, `filter(G, moves)` (feature unlock), `metrics(G)`.
- `camp-sim.js` (stand-in AI plays every scenario, tunes goals, writes `HOURS.md`), `camp-test.js` (checks), `HOURS.md`.

## Story
Wildhaven is a small park on a river. Warden Ada trained you and hands you the keys. Pip, the young keeper, carries planks and
asks questions. Doctor Marrow keeps the animals well. Chair Quill runs the zoo association and rewards good names. Mr Fenn is a
patron with deep pockets and a soft heart. Professor Lark wants animals for her students. Captain Sorrel runs the savanna
partner zoo and tells you about the wider world. The villain is Juniper, director of Crestmoor Zoo across the river, with her
deputy Ferris: proud, quick, and set on buying Wildhaven's land. She is a rival seat in nearly every scenario and the boss of
each act (a head start and her own words).
- Act 1 Opening Day (s01-s08): fences, first animals, cards, the association, a first ribbon against Juniper.
- Act 2 The Busy Season (s09-s16): sponsors, the break, rubble, conservation, a tight purse, partner zoos, Crestmoor's visit.
- Act 3 Roots and Wings (s17-s24): universities, many kinds, reptiles, final scoring cards, upgrades, birds, small animals, the lab race.
- Act 4 The Rival Offers (s25-s31): two rivals, big cats, a solo inspection, continents, donor night, ten points ahead, the buyout bid.
- Act 5 Hard Winter (s32-s38): little money and room, solo marsh, the ball, apes, a race to the top, open range, the Blizzard Cup.
- Act 6 Wildhaven Rising (s39-s45): fill the map, the gala, water and rock gardens, Crestmoor's last offer, Open Day, Juniper's Zoo.

## Choices that matter (5, each a flag that changes the setup of the next scenarios; both branches are balance-tested)
| after | choice | a | b |
|---|---|---|---|
| s08 | Juniper's loan | +8 money in s09-s16, Juniper starts s16 3 appeal ahead | Quill backs you: +1 reputation in s09-s16 |
| s16 | Mr Fenn's cub | keep 5 of 8 opening cards in s17-s24 | +4 appeal in s17-s24 |
| s24 | Professor Lark | +1 helper awake in s25-s38 | +10 money in s25-s38 |
| s31 | the flood | +4 appeal and 1 X-token in s32-s40 | +10 money in s32-s40 |
| s38 | Juniper's truce | +3 appeal in s41-s45 | +8 money, Juniper +3 appeal in s41-s45 |

## Setup parameters (all in `chapter.setup`, merged with `ifs` and the perks)
`np` players (1 = solo), `rival` tiers (easy or normal), `rnames`, `map` A-D, `rmap` (the rival's map), `money`, `appeal`, `cons`, `rep`, `x`,
`helpers`, `slots` (action card order), `up` (upgraded cards), `keep` (cards kept of 8), `hand` (promised opening animals by cost, size, kind),
`blocked` (old walls on map A), `pre` (a built enclosure), `ff` (a shared head start in points: 3/4 appeal, 1/4 conservation, used to shorten
win-the-game scenarios), `rb` (rival head start), `edge` (a balance knob: +n gives you 2n appeal and 3n money, -n gives them to the rival).
Twists shown to the player: rubble, purse, head start, promised cards, pre-built enclosure, rival map, solo.

## Goals, stars, limits
A goal is a list of tests on `WH_SCEN.metrics(G)` (enclosures, animals, homes with animals, appeal, conservation, projects supported,
sponsors, partner zoos, universities, reputation, kinds, continents, birds/predators/primates/reptiles, small/large animals,
upgraded cards, map spaces covered, money, research/water/rock icons, breaks, `won`, `margin`). It is checked at every turn
start of the player's seat and at game end; reaching it ends the scenario at once (the stars are read at that moment).
Win-the-game goals are judged when the game ends. Every scenario has a round limit (your own turns): missing it is a loss.
Stars: 1 = the goal; 2 = faster (rounds) or a bigger margin; 3 = a second measure (money kept, appeal, animals, margin...).
The star values and goal sizes are tuned by `camp-sim.js` so the AI stand-in wins 35-85% of attempts (see HOURS.md).
After 2 losses the page may offer `easier`: the rival plays `easy`, you get a head start (edge +2) and 4 more rounds, 2 stars max.

## Progressive unlock (`feat` on a chapter; `WH_SCEN.feats(id)` lists what is open; `filter(G, moves)` hides the rest)
s01 Animals + Build (s01-s03 use only these) -> s04 Cards -> s06 Association (reputation) -> s09 Sponsors -> s10 the break (explained) ->
s12 conservation projects (and donations) -> s14 partner zoos -> s17 universities -> s20 final scoring cards -> s21 upgrades.
The filter only removes moves of locked action cards and locked Association tasks from the player's seat; the rival plays everything.

## Zoo charter (perks bought with stars; 3 stars per scenario, 135 in all; every perk is a setup parameter)
| perk | levels (stars) | effect |
|---|---|---|
| Small loan | 3, 4, 6 | +5 starting money each level |
| Early fame | 4, 6, 8 | +2 starting appeal each level |
| Eager hands | 8 | keep 5 of the 8 opening cards |
| Friendly press | 6 | start at reputation 2 |
| Sturdy tools | 10 | Build card starts upgraded |
| Keeper school | 14 | Animals card starts upgraded |
| Second helper | 12 | one more helper awake |
| Good order | 5 | Animals starts in slot 3 |
| Spare tokens | 4, 6 | 1 then 2 X-tokens |
All together cost 100 stars; a full run earns up to 135. Balance is simulated with no perks (the hard case).

## Unlocks (cosmetic)
Titles after each act boss (Head Keeper, Rising Director, Zoo Director, Park Owner, Cup Holder, Wildhaven Champion); a feature card the first time a feature opens.

# Basileia: rules notes (redone 22 Dec 2026)

Basileia copies the rules, numbers and board structure of a published two-player war game (second edition). Names, pictures and
sentences are our own; the 96 cards and the heroes do what the published ones do (CARDS.md). The rule-by-rule list with page numbers is **REAL-GAME-DIFF.md**; how the parts talk to each other is **INTERFACE.md**.

## Sources
1. The published rule book, 48 pages: read as text page by page; its board picture (p. 12-13) and set-up table (p. 16-17) looked at enlarged.
2. A review photo of the whole board and a shop photo of its south-east quarter (public pages).
3. An annotated example game (public PDF): names many marches, distances, tiles and entry conditions. The marches are checks in `tools/board-test.js`.
4. The public question-and-answer list, the publisher's strategy page, and a statistics page of games between people.
No code repository was read.

## Published / before / now
| Thing | Published | Ours until 21 Dec | Ours now | Source |
|---|---|---|---|---|
| Regions | 105 | 104, own geography | 105, each at its printed place | 1, 2 |
| Borders | printed | invented | traced: `tools/borders.json` -> `node tools/genmap.js` -> `src/map.js` | 1, 2, 3 |
| Mountain walls, rivers, coast | printed | a few | all, drawn from the data | 1, 2 |
| Nations, towns, cities, strongholds, 2 fortifications | printed | right numbers, own places | right places | 1 |
| Relic's start to the gates | 10 steps, then 5 | 9 and 5 | 10 and 5 | 1, 3 |
| Units per region, reserves | table | same numbers | same numbers, right neighbours | 1 |
| Splitting an army | any part | three sizes | any figure stays by touch | 1 p. 27 |
| Rearguard | yes | no | yes | 1 p. 28 |
| Losses | by nation and kind | kind only | nation and kind | 1 p. 30 |
| Moving in after a battle | all or part | all | all or part | 1 p. 31 |
| More than 10, more than 5 behind walls | owner chooses, back to the reserve | automatic | owner chooses | 1 p. 26, 31 |
| Cards that raise troops inside a siege | allowed | not possible | possible | 1 p. 27 |
| Heroes in groups, best level counts | yes | partly | any group | 1 p. 24, 39 |
| Riders beside an Empire army | yes | not possible | yes | 1 p. 8, 24 |
| Champions' entry | on their cards | own conditions | printed ones | 1 p. 25, 3, 4 |
| Guide among equals | the player names him | automatic | question | 1 p. 37 |
| Reveal mark on the Eye tiles | yes | no | yes | 3, 4 |
| First game | full game | three small stages | the full war against the Easy rival | 1 |

## Not certain
- `kellcrag` - `coldstead`: the border lies under a printed box. Ours: not neighbours.
- `grimmere` - `haredowns`: a sliver between two mountains. Ours: not neighbours.
- `umbermere`: whether it touches the sea (matters only for "coastal" cards). Ours: it does.
- One fan page counts 104 regions, the board picture shows 105.
- The mix of the 16 standard Watch tiles by number (4 Eyes, 3x3, 3x2, 3x1 ... see `HUNT_STD`): only the Eyes and the reveal marks are confirmed.
- The hierophant's entry condition comes from the example game only.

## Cards and heroes: published, before, now (22 Dec 2026)
| What | Published | Before | Now | Source |
|---|---|---|---|---|
| Functions of the 96 cards | 4 decks of 24 | 12 had a published function, 84 were inventions | 96 published functions | full text list of the special edition, checked against the second edition's rule book and questions and answers where they speak |
| Types in the strategy decks | Empire side 8 army, 16 muster; other side 11 army, 13 muster | 12 and 12 in both | 8 and 16; 11 and 13 | same list |
| Battle halves | initiative 0 to 7, own conditions, own moment in the round | initiative 1 to 9, ours | published | same list |
| Cards that stay on the table | 14 | 9 | 14 (4 + 3 + 5 + 2) | same list |
| Watch tiles from cards | 4 + 4 with their own numbers | our numbers | published | list and rule book |
| Companions, two upgrades, last guide, minions | levels, leadership, guide gift, own gift, entry | levels right, gifts ours | published | one-page overview of the second edition, rule book |

Not verified: no public list of the second edition itself with all card texts was found, so single words may differ from it. Where a card names a place, the region with the same role on our board stands in (table `AT` in src/cards.js).

## Balance: 22 Dec 2026, `node tools/balance.js` (whole wars on the real board with the published cards, computer against computer)
| Empire | Court | Wars | Empire wins | How the wars end |
|---|---|---|---|---|
| Normal | Normal | 210 | 48 % | corruption 33 %, Empire points 26 %, Furnace 22 %, Court points 19 % |
| always the Hint | Normal | 120 | 49 % | the same four |
| random | Normal | 40 | 0 % | Court points |
| Normal | random | 30 | 87 % | a random Court won 4 of 30, always by corruption |
| Normal | Easy (= the first game) | 40 | 58 % | |
| Short war: Golden City / the west burns / the last miles | Normal | 60 / 40 / 60 | 48 / 43 / 52 % | 9, 8 and 6 rounds |

- Length: middle 15 rounds, eight of ten wars last 10 to 21. The statistics page gives about 10 rounds for games between people and 49 to 51 % for the
  Empire: **ours are about five rounds longer**, because the computer breaks sieges off earlier than people do.
- What was tuned: only the computer player (`WAR.W` in ai.js) and the relic's corruption at the start of two short wars (our own extra). No rule and no
  number of the game was changed.

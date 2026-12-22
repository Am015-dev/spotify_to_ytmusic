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

## Balance: 22 Dec 2026, `node tools/balance.js` (whole wars, computer against computer, every number from the final player)
| Empire | Court | Wars | Empire wins | Ends |
|---|---|---|---|---|
| Normal | Normal | 200 | 56 % | Furnace 50 %, corruption 40 %, Empire points 6 %, Court points 4 % |
| always the Hint | Normal | 180 | 58 % | Furnace, corruption, Empire points 13 %, Court points 2 % |
| random | Normal | 70 | 0 % | Court points |
| Normal | random | 24 | 96 % | Empire points |
| Normal | Easy (= the first game) | 30 | 83 % | |
| Short war: Golden City / west / last miles | Normal | 36 each | 56 / 50 / 39 % (the last start was then eased by one corruption) | all four endings; 8, 8 and 6 rounds |

- Length: middle 13 rounds, eight of ten wars last 10 to 17. The statistics page gives about 10 rounds for games between people and 49 to 51 % for the Empire.
- **Weak spot:** in the full war the Court seldom wins by points (4 % of all wars); between people that is the commonest ending. It stands at 5 of
  10 points on average when the relic decides. In the short wars it wins by points in up to 28 %.
- Random rows and the Easy row were played with nearly the same player (one weight changed by a tenth afterwards).
- What was tuned: only the computer player (`WAR.W` in ai.js: a step of the relic is worth more, the Court presses one front, both press when they have
  over half of their points, heroes die earlier to spare the relic). No rule and no number of the game was changed.

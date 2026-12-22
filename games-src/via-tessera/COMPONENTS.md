# Via Tessera: components

Every component of the original game (2 to 5 players), its count and effect, mapped to our names. Counts are asserted by `rules-test.js`.

## Cards

| our card | role | patron | count | where | cost (goods) | effect |
|---|---|---|--:|---|---|---|
| Herald | Herald | Shield | 1 | start, each player | none | Take your played cards back |
| Builder | Builder | Eagle | 1 | start, each player | none | Move carts and ships, then build houses |
| Governor | Governor | Sickle | 2 | start, each player | none | A region produces, or collect taxes |
| Trader | Trader | Wing | 1 | start, each player | none | take 3 coins, trade 2 kinds |
| Envoy | Envoy | Eagle | 1 | start, each player | none | Copy the rival’s last card |
| Patron | Patron | Hearth | 1 | start, each player | none | Buy up to 2 cards from the market |
| Builder | Builder | Eagle | 1 | market deck I | 1 tools | Move carts and ships, then build houses |
| Governor | Governor | Sickle | 1 | market deck I | 1 wine | A region produces, or collect taxes |
| Trader | Trader | Wing | 1 | market deck I | 1 wine | take 5 coins, trade 2 kinds |
| Settler | Settler | Shield | 1 | market deck I | 1 grain | New carts or ships, or take coins |
| Envoy | Envoy | Sickle | 1 | market deck I | 1 tools | Copy the rival’s last card |
| Potter | maker (brick) | Owl | 1 | market deck I | 1 grain | your brick houses make 1 each; Owl 3 pts per such house |
| Reaper | maker (grain) | Owl | 1 | market deck I | 1 grain + 1 brick | your grain houses make 1 each; Owl 3 pts per such house |
| Tinker | maker (tools) | Owl | 1 | market deck I | 1 tools + 1 brick | your tools houses make 1 each; Owl 3 pts per such house |
| Builder | Builder | Eagle | 1 | market deck II | 1 tools | Move carts and ships, then build houses |
| Governor | Governor | Sickle | 1 | market deck II | 1 wine | A region produces, or collect taxes |
| Trader | Trader | Wing | 1 | market deck II | 1 wine | take 5 coins, trade 2 kinds |
| Settler | Settler | Shield | 1 | market deck II | 1 grain | New carts or ships, or take coins |
| Censor | Censor | Eagle | 1 | market deck II | 1 cloth | Buy 1 card at its printed price |
| Presser | maker (wine) | Owl | 1 | market deck II | 1 wine + 1 brick | your wine houses make 1 each; Owl 4 pts per such house |
| Dyer | maker (cloth) | Owl | 1 | market deck II | 1 cloth + 1 brick | your cloth houses make 1 each; Owl 5 pts per such house |
| Builder, Governor, Trader, Settler, Censor | as in decks I and II | - | 5 | market deck III (3+ players) | as in decks I and II | the same |
| Envoy | Envoy | Sickle | 1 | market deck III (3+ players) | 1 grain | Copy a rival's last card |
| Builder, Governor, Settler, Censor | as above | - | 4 | market deck IV (4+ players) | as above | the same |
| Envoy | Envoy | Wing | 1 | market deck IV (4+ players) | 1 tools | Copy a rival's last card |
| Governor, Trader, Censor | as above | - | 3 | market deck V (5 players) | as above | the same |
| Envoy | Envoy | Shield | 1 | market deck V (5 players) | 1 grain | Copy a rival's last card |
| Laurel | game-end card | - | 1 | to whoever ends the game | - | 7 points |
| Grand Governor | tile | - | 1 | starts with the last player | - | doubles a Governor bonus good, then passes; wins ties |

Totals: 35 starting cards, 30 market cards (8 / 7 / 6 / 5 / 4).

## Large map (3 to 5 players)

- 12 regions, 30 cities (letters A 7, B 8, C 10, D 5) + the capital Caput; 44 roads and 35 sea lanes (Caput: 3 roads, 3 lanes). Each line holds one colonist.

| region | cities (letter) |
|---|---|
| I Caledra | Iscadun (A), Thamesa (A) |
| II Aurenia | Sequana (B), Garumna (B), Saltara (B) |
| III Iberra | Brigo (B), Tagora (B), Turia (B) |
| IV Silvana | Rhenum (A), Danuvia (A) |
| V Latria | Alpina (D), Aquila (D), Trinacra (D) |
| VI Numara | Byrsa (B), Rusica (B) |
| VII Carpia | Somesa (A), Savana (A), Pontica (A) |
| VIII Thessia | Illyra (D), Glaucis (D) |
| IX Syrtica | Leptara (C), Silphia (C) |
| X Anatra | Halysa (C), Pamphyla (C), Bosphora (C) |
| XI Levantia | Orontes (C), Murex (C) |
| XII Nilora | Pharia (C), Nilopolis (C), Rosaria (C) |

## Small map (2 players; a choice for 3 and 4)

- 11 regions, 25 cities (letters A 7, B 8, C 10) + the capital Caput; 40 roads and 22 sea lanes.

| region | cities (letter) |
|---|---|
| I Verenza | Verana, Akeila, Patava (A) |
| II Montara | Comara, Segura (A) |
| III Ligara | Genara, Nicora (A) |
| IV Emmora | Bonora, Ravella (B) |
| V Toscara | Florana, Cosara (B) |
| VI Corvina | Alerra, Olbara (B) |
| VII Umbrola | Ankora, Spolara, Hadrana (C) |
| VIII Campara | Casina, Napora (B) |
| IX Apulara | Lucena, Brundia (C) |
| X Lucara | Potena, Crotora (C) |
| XI Sikela | Messara, Panorra, Siracca (C) |

## Tokens and pieces

| component | count | notes |
|---|--:|---|
| city tokens | 30 | by letter: A 7 (brick, brick, food, food, tool, wine, cloth); B 8 (brick, brick, food, food, tool, tool, wine, cloth); C 10 (brick, brick, brick, food, food, tool, tool, wine, wine, cloth); D 5 (brick, food, tool, wine, cloth) [A, B, C read from a photo; D unverified] |
| region bonus markers | 12 in play (11 on the small map) | good side = region's best good; coin side brick 2, grain 2, tools 2, wine 1, cloth 1 [grain, tools, cloth seen on photos; brick, wine inferred] |
| houses | 15 per player | |
| carts (land colonists) | 3 per player | 1 starts in Caput |
| ships (sea colonists) | 3 per player | 1 starts in Caput |
| storehouse | 12 spaces per player | goods and waiting colonists |
| goods | unlimited | brick 3, grain 4, tools 5, wine 6, cloth 7 coins |
| coins | unlimited | start 5 / 6 / 7 / 8 / 9 in turn order |

## Patrons (scoring)

| patron | scores |
|---|---|
| Hearth | 1 point per 10 coins of wealth (goods count at price), once per card showing it |
| Eagle | 1 point per house outside brick cities, once per card showing it |
| Sickle | 1 point per region with your house, once per card showing it |
| Wing | 2 points per kind of good your cities make, once per card showing it |
| Shield | 2 points per cart or ship on the map, once per card showing it |
| Owl | Points per house in cities of the card’s good, once per card showing it |

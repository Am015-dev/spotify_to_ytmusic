# wildhaven: what is in, what is missing (made by scripts/coverage.py)

### The base game (2021, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Predator animal cards (401-425): cost, size, printed gain, category, continent, rock/water | 25 | 25 | in: test: logic-test.js R146-R170 | PHOTO |
| Grazer animal cards: cost, size, printed gain, category, continent, rock/water | 25 | 25 | in: test: logic-test.js R171-R195 | PHOTO |
| Primate animal cards: cost, size, printed gain, category, continent, rock/water | 18 | 18 | in: test: logic-test.js R196-R213 | PHOTO |
| Reptile animal cards | 25 | 25 | in | PHOTO |
| Bird animal cards: cost, size, printed gain, category, continent, rock/water | 25 | 25 | in: test: logic-test.js R239-R263 | PHOTO |
| Petting animal cards (519-528) | 10 | 10 | in | PHOTO |
| Animal cards: play conditions and ability numbers | 128 | 128 | in | PHOTO |
| Sponsors 201-209 research | 9 | 9 | in | PHOTO |
| Sponsors 210-214 continent scouts | 5 | 5 | in | PHOTO |
| Sponsors 215-230 staff and pledges | 16 | 16 | in | PHOTO |
| Sponsors 231-235 patronages | 5 | 5 | in | PHOTO |
| Sponsors 236-240 experts | 5 | 5 | in: test: logic-test.js R274-R337 | PHOTO |
| Sponsors 241-242 water and rock staff | 2 | 2 | in | PHOTO |
| Sponsors 243-253 unique buildings | 11 | 11 | in | PHOTO |
| Sponsors 254-264 | 11 | 11 | in | PHOTO |
| Base conservation projects (101-112) | 12 | 12 | in: test: logic-test.js R338-R349 | PHOTO |
| Release projects (113-122) | 10 | 10 | in | PHOTO |
| Breeding projects (123-127) | 5 | 5 | in | PHOTO |
| Other zoo-deck projects (128-132) | 5 | 5 | in | PHOTO |
| Final scoring cards (001-011) | 11 | 11 | in: test: logic-test.js R370-R380 | PHOTO |
| Action cards (5 types, 2 sides, 4 colours) | 20 | 20 | in: test: logic-test.js R22-R70 | BOOK |
| Universities: kinds (4 tiles each) | 3 | 3 | in: test: logic-test.js R381-R383 | BOOK |
| Partner zoos: continents (4 tiles each) | 5 | 5 | in: test: logic-test.js R384-R388 | BOOK |
| Bonus tiles (9, 4 per game) | 9 | 9 | in | PHOTO |
| Zoo maps for first games (A and 0) | 2 | 2 | in | PHOTO |
| Advanced zoo maps (1-8) | 8 | 8 | in: test: logic-test.js R113-R145 | PHOTO |
| Game board, association board (tracks, display, break, donations) | 2 | 2 | in: test: logic-test.js R71-R89 | BOOK |
| Standard enclosures (sizes 1-5) | 90 | 90 | ours: digital supply without limit; the book allows substitutes when tiles run out | BOOK |
| Special enclosures (petting yard, reptile house, aviary; 4 each) | 12 | 12 | in: test: logic-test.js R130 | BOOK |
| Kiosk / pavilion tiles | 34 | 34 | ours: digital supply without limit | BOOK |
| Unique buildings | 15 | 15 | in | PHOTO |
| X-tokens, double, sting and squeeze tokens (20 + 8 + 8 + 8) | 44 | 44 | ours: kept as counters without supply limit | BOOK |
| Break token | 1 | 1 | in: test: logic-test.js R11 | BOOK |
| Per player: 3 counters, 4 workers, 25 tokens | 32 | 32 | in: test: logic-test.js R10 | BOOK |
| Money (pieces; editions differ 55 or 70) | 70 | 70 | ours: a number on the board, no pieces | BOOK |
| Solo tile | 1 | 1 | in: test: logic-test.js R109 | BOOK |
| Aids: rule book, glossary, icon overview | 3 | 3 | ours: our own rules window, words list and card texts | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Every player starts with 25 money. |  | in | logic-test.js R1 |
| Starting appeal follows turn order: 0, 1, 2, 3. |  | in | logic-test.js R2 |
| Conservation starts at 0 and reputation on its first space (1). |  | in | logic-test.js R3 |
| Each player draws 8 zoo cards and keeps 4. |  | in | logic-test.js R4 |
| Each player keeps 2 final scoring cards. |  | in | logic-test.js R5 |
| The display holds 6 face-up cards once hands are chosen. |  | in | logic-test.js R6 |
| 3 base conservation projects are dealt (4 with 4 players). |  | in | logic-test.js R7 |
| 2 players: the left level of the left base project, the middle level of the middle one and the right level of the right one are blocked. |  | in | logic-test.js R8 |
| The Animals card starts in slot 1; the other four are shuffled into slots 2-5. |  | in | logic-test.js R9 |
| Each player starts with 1 active helper (association worker); 3 more are asleep. |  | in | logic-test.js R10 |
| The break track is 9 / 12 / 15 spaces long for 2 / 3 / 4 players. |  | in | logic-test.js R11 |
| Beginner map: a printed kiosk and an empty size-3 enclosure are already in the zoo. |  | in | logic-test.js R12 |
| 4 bonus tiles are in play: 2 beside conservation space 5 and 2 beside space 8. |  | in | logic-test.js R13 |
| The zoo deck has 212 cards (128 animals, 64 sponsors, 20 conservation projects). |  | in | logic-test.js R14 |
| After an action the used card goes to slot 1 and the cards left of its old slot shift one slot right. |  | in | logic-test.js R15 |
| Each X-token spent adds 1 strength. |  | in | logic-test.js R16 |
| X-token action: take 1 X-token and move any card to slot 1. |  | in | logic-test.js R17 |
| The X-token action is not allowed while holding 5 X-tokens. |  | in | logic-test.js R18 |
| A player holds at most 5 X-tokens. |  | in | logic-test.js R19 |
| You may not do nothing: an Animals action with no playable animal is not offered. |  | in | logic-test.js R20 |
| An upgraded card works on its upgraded side only from your next action. |  | in | logic-test.js R21 |
| Cards side I by strength 1-5: draw 1,1,2,2,3 and discard 1,0,1,0,1. |  | in | logic-test.js R22 |
| Cards side II by strength 1-5: draw 1,2,2,3,4 and discard 0,1,0,1,1. |  | in | logic-test.js R23 |
| The Cards action first moves the break marker 2 spaces. |  | in | logic-test.js R24 |
| Side I may snap a display card only at strength 5. |  | in | logic-test.js R25 |
| Side II may snap from strength 3. |  | in | logic-test.js R26 |
| Side II may take display cards within reputation range while drawing. |  | in | logic-test.js R27 |
| Animals played per action: side I 0,1,1,1,2 and side II 1,1,2,2,2 for strength 1-5. |  | in | logic-test.js R28 |
| Playing an animal pays its cost, fills an empty enclosure and adds its appeal. |  | in | logic-test.js R29 |
| An animal needs a standard enclosure at least as big as its size. |  | in | logic-test.js R30 |
| Rock/water needs count distinct adjacent rock/water spaces of the enclosure. |  | in | logic-test.js R31 |
| A standard enclosure holds one animal: once occupied it is no longer a home. |  | in | logic-test.js R32 |
| Petting-yard animals never go into standard enclosures. |  | in | logic-test.js R33 |
| A reptile house holds reptile tokens up to 5. |  | in | logic-test.js R34 |
| Animals II requirement: the animal needs an upgraded Animals card. |  | in | logic-test.js R35 |
| Each partner zoo lowers an animal's cost by 3 per matching continent icon. |  | in | logic-test.js R36 |
| Side II may play animals from the display within reputation range for extra money equal to the folder number. |  | in | logic-test.js R37 |
| Side II at strength 5 may first gain 1 reputation. |  | in | logic-test.js R38 |
| Interactive abilities hit only zoos with at least 5 appeal. |  | in | logic-test.js R39 |
| A building costs 2 money per space. |  | in | logic-test.js R40 |
| Side I builds exactly 1 building of size up to the strength. |  | in | logic-test.js R41 |
| Side II builds several different buildings with total size up to the strength. |  | in | logic-test.js R42 |
| A new building must share an edge with an existing building. |  | in | logic-test.js R43 |
| Your first building must cover at least one border space. |  | in | logic-test.js R44 |
| Buildings never cover rock or water spaces. |  | in | logic-test.js R45 |
| Spaces marked II can be covered only after upgrading Build. |  | in | logic-test.js R46 |
| Kiosks must be at least 3 spaces apart. |  | in | logic-test.js R47 |
| A pavilion gives 1 appeal when built. |  | in | logic-test.js R48 |
| Covering a placement-bonus space gives its bonus at once. |  | in | logic-test.js R49 |
| Covering every buildable space gives 7 appeal at once. |  | in | logic-test.js R50 |
| Only one petting yard per zoo. |  | in | logic-test.js R51 |
| Reptile house and big bird aviary need Build side II. |  | in | logic-test.js R52 |
| A size-5 building is the largest; strength above 5 does not allow bigger buildings. |  | in | logic-test.js R53 |
| Task values: reputation 2, partner zoo 3, university 4, conservation project 5. |  | in | logic-test.js R54 |
| Reputation task: +2 reputation. |  | in | logic-test.js R55 |
| Side I performs exactly one task. |  | in | logic-test.js R56 |
| A second worker of yours on the same task needs 2 workers. |  | in | logic-test.js R57 |
| A 3rd and 4th partner zoo need Association side II. |  | in | logic-test.js R58 |
| Side II: after at least one task you may make one donation: pay, gain 1 conservation. |  | in | logic-test.js R59 |
| Donation costs rise 2, 5, 5, 7, 7, 10, 10, then 12 each. |  | in | logic-test.js R60 |
| 2 players: the left donation column is blocked, so donations cost 2, 5, 7, 10, then 12. |  | in | logic-test.js R61 |
| Supporting a project gives its conservation and moves a left-edge token, gaining the bonus it uncovered. |  | in | logic-test.js R62 |
| A player supports each project at most once. |  | in | logic-test.js R63 |
| Played projects above the board are capped at the player count (2 for 2 players); the oldest is discarded. |  | in | logic-test.js R64 |
| Releasing an animal: lose its appeal first, then gain conservation; its enclosure empties. |  | in | logic-test.js R65 |
| Side I plays one sponsor with level up to the strength. |  | in | logic-test.js R66 |
| Side II plays sponsors with total level up to strength + 1. |  | in | logic-test.js R67 |
| Break option side I: move the break marker X spaces and take X money. |  | in | logic-test.js R68 |
| Break option side II: take 2X money. |  | in | logic-test.js R69 |
| Sponsors II requirement needs the upgraded Sponsors card. |  | in | logic-test.js R70 |
| Appeal income table: appeal 0 -> 5, 5 -> 10, 7 -> 11, 15 -> 15, 50 -> 25, 113 -> 37. |  | in | logic-test.js R71 |
| Conservation space 2: upgrade an action card or wake a helper. |  | in | logic-test.js R72 |
| Conservation spaces 5 and 8: 5 money or one of the bonus tiles there. |  | in | logic-test.js R73 |
| The first player to reach 10 conservation makes everyone drop one final scoring card. |  | in | logic-test.js R74 |
| Reputation stops at 9 until the Cards card is upgraded. |  | in | logic-test.js R75 |
| Reputation above 15 turns into appeal. |  | in | logic-test.js R76 |
| Reputation 5 gives an upgrade, reputation 8 wakes a helper. |  | in | logic-test.js R77 |
| Appeal stops at 113 and conservation at 41. |  | in | logic-test.js R78 |
| Reputation range: reputation 1, 2-3, 4-6, 7-9, 10-12, 13-15 reach folders 1 to 6. |  | in | logic-test.js R768 |
| The break happens after the turn of the player who filled the track; that player gains 1 X-token. |  | in | logic-test.js R80 |
| Break step 1: discard down to 3 cards (5 with the hand-limit university). |  | in | logic-test.js R81 |
| Break: all helpers come back. |  | in | logic-test.js R82 |
| Break: display folders 1 and 2 are discarded and the rest slide down. |  | in | logic-test.js R83 |
| Kiosk income: 1 money per adjacent building except empty standard enclosures and kiosks. |  | in | logic-test.js R84 |
| Break: Double, Sting and Squeeze tokens return to the supply. |  | in | logic-test.js R85 |
| Kiosk income: an empty special enclosure next to a kiosk still pays 1 money (only empty standard enclosures do not). |  | in | logic-test.js R86 |
| 2 players: the left level of the first base project, the middle of the second and the right of the third are blocked. |  | in | logic-test.js R87 |
| Side I Association: one task and no donation (the donation is on the upgraded side). |  | in | logic-test.js R88 |
| Break income: appeal income plus kiosk income. |  | in | logic-test.js R89 |
| Double token: the next time you use that card you may do the action twice. |  | in | logic-test.js R90 |
| Sting X: every zoo with more appeal gets a token on its cards in the X lowest slots; a second one on the same card is discarded. |  | in | logic-test.js R91 |
| Sting token: the strength stays; using the card discards the token and costs nothing. |  | in | logic-test.js R92 |
| Sting token: a turn that discards none while one still lies there costs 2 money. |  | in | logic-test.js R93 |
| Squeeze: a zoo ahead on appeal and on conservation gets a token on its cards in slots 4 and 5, ahead on one track only on slot 5. |  | in | logic-test.js R94 |
| Squeeze token: 2 strength less, X-tokens still help, then it is discarded. |  | in | logic-test.js R95 |
| Swipe and Trance hit the zoo with the highest appeal; nothing happens if that is yours or it has less than 5. |  | in | logic-test.js R96 |
| Trance: X-tokens may be added, and the used card goes to slot 1 of its owner. |  | in | logic-test.js R97 |
| The red appeal condition of a sponsor is a maximum: playable up to 25 appeal, not above. |  | in | logic-test.js R98 |
| Using a card with a Sting token for the X-token action discards the token. |  | in | logic-test.js R99 |
| Score = appeal + 2 per conservation up to 10 + 3 per conservation above 10 - 114. |  | in | logic-test.js R100 |
| Game end at the end of your own turn when your counters meet: every other player takes one more turn. |  | in | logic-test.js R101 |
| After the last turns the game is scored and over. |  | in | logic-test.js R102 |
| Game end triggered in a break: everyone, the triggering player too, takes one more turn. |  | in | logic-test.js R103 |
| Tie on score: most supported conservation projects wins. |  | in | logic-test.js R104 |
| If nobody reached 10 conservation, each player scores only one of the two final scoring cards. |  | in | logic-test.js R105 |
| A final scoring card gives at most 4 conservation. |  | in | logic-test.js R106 |
| Solo: start with 20 appeal (10 or 0 for the harder levels). |  | in | logic-test.js R107 |
| Solo: break-track moves do nothing but their money still comes. |  | in | logic-test.js R108 |
| Solo: the game lasts 27 turns (rounds of 7, 6, 5, 4, 3, 2) with a break after each of the first five rounds. |  | in | logic-test.js R109 |
| Solo: each break covers the lowest open donation space. |  | in | logic-test.js R110 |
| Solo: you win with a score of 0 or more. |  | in | logic-test.js R111 |
| Second partner zoo and second university each give an upgrade; the third partner zoo wakes a helper. |  | in | logic-test.js R112 |
| Lookout map: +2 appeal when an enclosure next to the tower is filled. |  | in | logic-test.js R113 |
| Open-range map: standard enclosures next to the open area count 2 spaces larger. |  | in | logic-test.js R114 |
| 10 zoo maps: 2 beginner maps without a power and 8 advanced maps, each with its own. |  | in | logic-test.js R115 |
| Every zoo map: one connected building area, all bonus spaces on it, 7 left-edge bonuses. |  | in | logic-test.js R116 |
| Tower and garden kitchen count as rock spaces, open areas as water. |  | in | logic-test.js R117 |
| An uncovered left-edge income space pays at once and again in every break (5 money). |  | in | logic-test.js R118 |
| Every zoo map has 9 columns of 6 or 7 spaces: 58 in all. |  | in | logic-test.js R119 |
| Beginner map: 12 placement bonuses, 7 rock, 9 water and 2 locked spaces, as printed in the rule book. |  | in | logic-test.js R120 |
| Left edge of every map: a card from the display, a size 2 pen and 5 money pay at once and in every break; 12 money and 3 X-tokens pay once. |  | in | logic-test.js R121 |
| Left edge: the size 2 pen is free, and the display card is any of the six. |  | in | logic-test.js R122 |
| Left edge once: 12 money, 3 X-tokens, a university (dock map), a partner zoo (patron map). |  | in | logic-test.js R123 |
| Sponsor bonus: play a hand sponsor for money equal to its level, the Sponsors card does not move. |  | in | logic-test.js R124 |
| Quick Wit bonus space: after the action is finished any action card may go to slot 1. |  | in | logic-test.js R125 |
| Study map left edge: two action cards may go to slot 1, at once and in every break. |  | in | logic-test.js R126 |
| Lake map left edge: another action after this one. |  | in | logic-test.js R127 |
| Bonuses on the 4th partner zoo, the 3rd university and the last helper add up to 3 conservation on every special map. |  | in | logic-test.js R128 |
| 4th partner zoo, 3rd university and last helper pay where the map prints it. |  | in | logic-test.js R129 |
| Petting yard, reptile house and aviary have the printed outlines. |  | in | logic-test.js R130 |
| Both beginner maps have a conservation space on the left edge: 1 at once and 1 in every break. |  | in | logic-test.js R131 |
| Lake map: the 11 spaces around the lake, and only they, pay back 2 money each, once. |  | in | logic-test.js R132 |
| Trade dock: no sale before a building stands next to the dock. |  | in | logic-test.js R133 |
| Trade dock: once per own turn 1 hand card for 3 money, before or during the action. |  | in | logic-test.js R134 |
| Trade dock: last chance after the action when a break follows, never during the break. |  | in | logic-test.js R135 |
| Garden kitchen: 1 money in the break per space next to it that has a building, empty pens too. |  | in | logic-test.js R136 |
| Garden kitchen map: the left edge gives a free reptile house or aviary without the Build upgrade. |  | in | logic-test.js R137 |
| Study house: once connected, an animal may miss 1 condition (also the upgraded Animals card), not 2. |  | in | logic-test.js R138 |
| Study house: sponsors get no help. |  | in | logic-test.js R139 |
| Kiosk lane: covering a kiosk space lets you place a free kiosk; the choice is yours. |  | in | logic-test.js R140 |
| Kiosk lane: with all three kiosk spaces covered every kiosk pays 1 more in the break. |  | in | logic-test.js R141 |
| Kiosk lane map: the left edge tucks up to 2 hand cards for 2 appeal each, at once and in every break. |  | in | logic-test.js R142 |
| Patron heights: a building on a patron space turns deck cards over until a sponsor shows; the others are discarded. |  | in | logic-test.js R143 |
| Patron heights: patron spaces are no placement bonus (Dig Site ignores them). |  | in | logic-test.js R144 |
| Patron heights: with all three covered every sponsor counts 1 level lower, also when you pay for it. |  | in | logic-test.js R145 |
| Solo and friendly play: the sting ability becomes "gain X-tokens" (1 or 2) |  | in | logic-test.js R751 |
| Solo and friendly play: the squeeze ability becomes "one action card to slot 1" |  | in | logic-test.js R756 |
| Solo and friendly play: the stealing ability becomes "draw 1 or 2 deck cards" |  | in | logic-test.js R752 |
| Solo and friendly play: the trance ability becomes "take one other action" |  | in | logic-test.js R757 |
| Solo: the "more categories than your right neighbour" final card is replaced by another draw |  | in | logic-test.js R763 |
| Groups that dislike attacks may use the solo effects instead (option) |  | in | logic-test.js R762 |
| Solo challenge: 3 games in a row, used cards, offered maps and tiles leave the box, total score 0 or more |  | in | logic-test.js R764 |
| Advanced maps may also be laid out (players + 1) and picked in reverse turn order |  | in | logic-test.js R773 |
| Suggested starting decks for a first game |  | ours: ours suggests a hand picked by the computer player |  |
| A new reptile house or aviary takes in fitting animals, once, each by choice; the smallest fitting enclosure empties |  | in | logic-test.js R765 |
| A released animal in a special enclosure gives its token spaces back |  | in | logic-test.js R766 |
| The display is refilled only after the whole turn |  | in | logic-test.js R767 |
| An animal's partner-zoo condition asks for a zoo of its own continent; a sponsor's for any |  | in | logic-test.js R741 |
| Bonus action from a card: used like a turn (X-tokens, double token), then that card goes to slot 1; no X-token action instead |  | in | logic-test.js R744 |
| Double token on the X-token action: 2 X-tokens |  | in | logic-test.js R745 |
| Final cards: only the drop at 10 conservation (or at the end) removes one; every other one kept scores |  | in | logic-test.js R749 |
| A base project played from the hand lies above the board: it can be pushed off, and any-icon tokens do not work on it |  | in | logic-test.js R748 |
| Empty-space sponsor: every group of 6 connected spaces counts for itself |  | in | logic-test.js R732 |
| Several rivals tie for the highest appeal (or conservation): the attacker chooses which one is hit |  | in | logic-test.js R770 |
| Double token: the second action may be declined, the token is spent either way |  | in | logic-test.js R769 |

### Ravine Maps (2022, on by default (New maps): our two own maps, now with landings and shelters): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Zoo map 9 (five lands) | 1 | 1 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Ferry Steps, own layout and own power | FORUM |
| Zoo map 10 (rescue post) | 1 | 1 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Old Quarry, own layout and own power | FORUM |
| Spaces, terrain and left edge of maps 9 and 10 | 2 | 2 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. own spaces and edges | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Advanced maps: dealt 2, keep 1 | adds: maps 9 and 10 join the pool | ours: our two maps join the choice when "New maps" is on | tests/sea-test.js M1 |
| No zones on a map | adds: map 9: a marker per continent zone, a reward for the first matching animal, all five: +1 conservation | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Ferry Steps: five landings, one per continent, each with its own reward for the first animal at home there; all five: 1 conservation | tests/plots-test.js R1 R2 |
| Zone rewards | combination: a left-edge project bonus completes one zone; a reptile house or aquarium across two zones counts twice | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. a project marker opens one landing of your choice; a home across two landings counts for both | tests/plots-test.js R2 |
| Cards are in the zoo only when played | exception: map 10: 3 dig bonuses; a dug-out animal slid under the map counts for its top icons only and cannot be released | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Old Quarry: a shelter space; an animal from the hand or the display goes under the map, only its icons count, no release. No card is drawn for a hand card | tests/plots-test.js R3 |

### Sea Wing (2023, on by default (Sea Wing)): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Sea animal cards 529-554 | 26 | 16 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 16 own sea animals | PHOTO |
| Land animal cards 555-560 | 6 | 6 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. 6 own shore animals (herb, hunter, primate, bear, bird, farm friend) with own values | PHOTO |
| New sponsor cards 265-280 | 16 | 5 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 5 own sponsors | PHOTO |
| New base project 133 | 1 | 1 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. own base project | PHOTO |
| New management-plan projects 134-139 | 6 | 1 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. one own return project instead | PHOTO |
| New final scoring cards 012-017 | 6 | 2 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 2 own final cards | PHOTO |
| Replacement final cards | 7 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. no second printing: our base finals count sea animals as one more kind (tests/plots-test.js S29) | BOOK |
| Replacement sponsor cards | 8 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. no second printing: our base sponsors count sea animals as one more kind | BOOK |
| Replacement projects 101, 102, 131 | 3 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. no second printing: the base projects count sea animals as one more kind (tests/plots-test.js S29) | BOOK |
| Alternate action cards (4 per action) | 20 | 10 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 10 own twists, 2 per action | BOOK |
| Replacement standard action cards | 20 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. no second printing: tanks stand on the same Build card | BOOK |
| Small aquariums | 4 | 4 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. own size, room and outline | BOOK |
| Large aquariums | 4 | 4 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. own size, room and outline | BOOK |
| Unique buildings | 4 | 1 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. one own building, the tunnel | BOOK |
| Kiosk / pavilion tiles | 3 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. digital supply without limit | BOOK |
| Animal universities and the generic tile | 7 | 6 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 6 own schools, no generic tile | BOOK |
| New bonus tiles | 6 | 6 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. 6 own tiles: 2 act at once, 4 are kept | BOOK |
| Replacement bonus tile | 1 | 1 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the sponsor tile is kept and used on a later turn | BOOK |
| Replacement association board | 1 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the animal school lies on the same board | BOOK |
| Solo tile (35 / 45) | 1 | 0 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. no tile: the limit rises by itself | BOOK |
| Alternate counters per colour | 3 | 0 | missing: Out by decision: only a second look of the wooden counters; on a screen each zoo already has its own colour | BOOK |
| Animal-shaped project tokens per colour | 7 | 0 | missing: Out by decision: only a second look of the project cubes; the board shows who supported what in his colour | BOOK |
| Outlines of aquariums and unique buildings, university bonuses | 6 | 3 | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. own outlines and bonuses | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base cards 001, 003, 005, 008-011, 101, 102, 131, 207, 208, 225-227, 250, 261, 262 | replaces: leave the box; new printings with "different" categories/continents, some re-powered | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the base cards stay; sea animals are one more kind for every one of them | tests/plots-test.js S29 |
| Base action cards and association board | replaces: replaced by new-layout versions and a new board | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the same cards and board carry the tanks and the school | tests/sea-test.js S4 S12 |
| Sponsor-for-money bonus tile is used at once | replaces: new printing may be kept and used later | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. kept until a turn of yours | tests/plots-test.js S31 S33 |
| Set-up: action cards | adds: draft 2 alternates from 3 with passing; two different action types; redraw rule for three of a kind | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. 4 twists dealt, 2 kept for different cards; no passing | tests/sea-test.js S3 |
| Set-up: solo action cards | exception: draw 3, keep 2 of different types | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. the same in solo | tests/sea-test.js S3 |
| Set-up: bonus tiles | adds: one extra random tile at reputation 15 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. one of the 15 tiles lies at reputation 15 | tests/plots-test.js S31 S36 |
| Reputation beyond 15 is appeal | exception: with the tile there you may take it instead of the 1 appeal | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the tile or 1 appeal, when you reach 15 and each time you gain more | tests/plots-test.js S36 |
| Seven categories | adds: sea animals are an eighth category | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared.  | tests/sea-test.js S26 |
| Special enclosures: petting, reptile, aviary | adds: small (2) and large (5) aquarium, next to water, each a water icon, one each, buildable with Build I | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared.  | tests/sea-test.js S4 S5 S6 |
| One animal, one home | adds: tokens of one sea animal may be split over both aquariums, never aquarium and reptile house | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. one animal lives in one tank, never split | tests/sea-test.js S6 |
| Rock/water need of an animal | adds: applies to every aquarium holding its tokens | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. only tanks and pens beside water | tests/sea-test.js S7 |
| Enclosure size decides where an animal fits | exception: a red size means aquarium only (still counts as small/large) | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. most sea animals live only in a tank | tests/sea-test.js S6 |
| New special enclosure takes animals in | exception: only the first aquarium, once; the second takes none; reptiles may move back with a later reptile house | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared.  | tests/sea-test.js S10 |
| Release returns enclosure spaces | adds: choose which kind of special enclosure gives the tokens back | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared.  | tests/sea-test.js S11 |
| Refill of the display | exception: a wave card pushes out folder 1 and refills again; not at set-up | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. 5 sea animals carry the tide mark | tests/plots-test.js S30 |
| Each ability fires once for its own card | adds: playing a reef animal fires the reef effects of all reef animals in the zoo | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. the newest first, no choice of order | tests/sea-test.js S8 S9 |
| Take a university from the board | adds: animal university only while the generic tile is there, one per player, one per break | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. one school lies out, the next at each break; one per zoo | tests/sea-test.js S12 S13 |
| University gives its printed bonus | adds: animal university: its animal icon, 1 research, search the deck for a card with that icon | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared.  | tests/sea-test.js S13 |
| Action powers are the same for everyone | replaces: 2 of your 5 cards have their own bonus or numbers | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. own twists | tests/sea-test.js S14 to S23 |
| Bonus tiles act at once | adds: grey tiles are kept and used when wanted | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. five kinds are kept: helper back, 2 conditions, any icon, card to slot 1, sponsor for money | tests/plots-test.js S33 S34 S35 |
| "At most 25 appeal" sponsors in solo | exception: at starting appeal 10 or 20 they read 35 or 45 (also without this box) | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. 25 plus the appeal you start with: 45, on Hard 35; only in a game with this box, the base box stays as it was | tests/plots-test.js S37 |
| Player counters and tokens | replaces: animal-shaped project tokens and new counters, no rule change | missing: Out by decision: a second look of the pieces, no rule changes |  |
| Turn order, end, final score, player counts | combination: unchanged | ours: Our own design by decision (22 Dec): the published cards, values and layouts are not copied, only the general rule idea is shared. unchanged | tests/sea-test.js S27 |
| Map boxes used together with this one | combination: all maps stay usable; on map 9 a two-zone aquarium counts twice | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. all 17 maps play with this box; a tank across two landings counts for both | tests/plots-test.js R2, tests/extras-check.js 16 mixes |

### Five Plots (2024, on by default (Five Plots)): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Zoo maps 11-14 and tournament map 15 | 5 | 5 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. 5 own maps, each with its own power | FORUM |
| Spaces, left edges and exact numbers of maps 11-15 | 5 | 5 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. own spaces, edges and numbers; those of the published boards are not public (searched shop texts and hobby blogs) | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Advanced maps: dealt 2, keep 1 | adds: five more maps join the pool | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. five more maps join the deal, the shared row and the choice | tests/plots-test.js P1 |
| Hand limit applies to all hand cards | exception: map 11: up to 3 stored cards do not count, cannot be stolen, pay 2 money each break | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Hollow Caves: a cave with a building beside it opens a shelf, 3 at most; stored cards are outside the limit, safe from thieves, pay 1 money each break | tests/plots-test.js P2 P3 P4 |
| Strength is the slot number | replaces: map 12: covered numbers raise strengths (up to 3 on slots 1-2, 6 on slots 4-5) | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Wind-up Works: each covered gear makes one more slot 1 stronger, slot 1 first, 3 gears | tests/plots-test.js P5 |
| Build from the border | replaces: map 13: start at a centre enclosure; full segments pay now and every break | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Drawing Table: start on the star in the middle; a full garden pays 4 appeal, and 2 money now and every break | tests/plots-test.js P6 P7 |
| Sponsors need the Sponsors action | exception: map 14: bonuses search for sponsors and play one free | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Lantern Green: a lantern finds the next sponsor, free to play at once | tests/plots-test.js P8 |
| Strength is raised only with X-tokens | adds: map 15: after the top project reward, discard a card to raise it | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Show Ring: from the first supported project on, 1 hand card a turn for 1 strength | tests/plots-test.js P9 |

### Guest Cards (2024, on by default (Guests)): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo petting animal | 1 | 1 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Speckled Hen | LIST |
| Promo person sponsor | 1 | 1 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. School Trip | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Zoo deck of 212 cards | adds: the 2 cards are shuffled in (214) | ours: with our building card 3 cards join: 215 | tests/sea-test.js G1 |
| Petting animal: +3 appeal per petting icon | adds: this one gives 2 more when the petting yard touches water | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. the hen draws a card | tests/sea-test.js G2 |
| No trigger on person sponsors | adds: each one played anywhere pays 2 money and 1 appeal; 5 in your zoo: 1 conservation at the end | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. School Trip pays per animal kind and each break | tests/sea-test.js G3 |

### Game Hall (2026, on by default (Guests)): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo unique building tile and its card | 2 | 2 | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. Merry-Go-Round, its card and building; the published function is not public | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 15 unique buildings | adds: one more building; function not public | ours: Our own design by decision (22 Dec): the published boards and cards are not copied. end: 1 conservation when 4 other buildings touch it | tests/sea-test.js G4 |

### Redrawn Maps (2026, nothing public to build): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rebalanced zoo maps printed with a 2026 accessory set | None | 0 | not public: number of boards not stated; searched the web | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Printed zoo maps | replaces: some are redrawn for balance; which and how: not public | not public: searched the web |  |

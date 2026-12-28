# ochre-horizon: what is in, what is missing (made by scripts/coverage.py)

### The base game (2016, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Project cards, all | 208 | 208 | in: price, tags, requirement, effect, points: data/compare.js (run by rules-test.js) | LIST |
| One-time (green) cards | 112 | 112 | in: rules-test.js: 112 automated / 59 active / 37 events | LIST |
| Lasting (blue) cards | 59 | 59 | in: rules-test.js: 112 automated / 59 active / 37 events | LIST |
| Event (red) cards | 37 | 37 | in: rules-test.js: 112 automated / 59 active / 37 events | LIST |
| Blue cards with an action | 35 | 35 | in: rules-test.js: 35 cards with an action | LIST |
| Cards of the corporate block inside the 208 | 71 | 71 | in: data/compare.js (run by rules-test.js); cannot be switched off, see the rules | LIST |
| Companies | 12 | 12 | in: data/compare.js (run by rules-test.js) | LIST |
| Beginner company (book: 5 identical cards, one a player) | 1 | 1 | in: rules-test.js: 12 corporations + 1 beginner | BOOK |
| Game board: map spaces | 61 | 61 | in: rules-test.js: 61 map spaces; all spaces and bonuses compared with LIST on 22 Dec | LIST |
| Sea-only spaces | 12 | 12 | in: rules-test.js: 12 ocean spaces | BOOK |
| Volcano spaces, reserved city site, off-planet city spaces | 7 | 7 | in: rules-test.js: 4 named volcanic spaces, 1 reserved, 2 off-map | BOOK |
| Goals on the board | 5 | 5 | in: rules-test.js: milestones: rating 35, 3 cities | BOOK |
| Prizes on the board | 5 | 5 | in: rules-test.js: awards: tiles, credit production | BOOK |
| Sea tiles | 9 | 9 | in: rules-test.js: ocean max 9 | BOOK |
| City/greenery tiles | 60 | 0 | ours: drawn on screen, no limit | BOOK |
| Special tiles, each its own picture | 11 | 11 | in | BOOK |
| Player boards | 5 | 5 | ours: screen mats; production and stock as published; no separate test of the picture | BOOK |
| Player marker colours | 5 | 5 | ours: digital markers | BOOK |
| Resource cubes (200) and the 3 big track markers | 203 | 0 | ours: digital numbers and tracks | BOOK |
| Reference cards | 8 | 0 | ours: replaced by the rules page and the coach | BOOK |
| First-player marker | 1 | 1 | ours: shown on screen | BOOK |
| Standard projects (6, incl. selling cards) | 6 | 6 | in: rules-test.js: standard project costs; sell cards | BOOK |
| Tags (building space power science jovian earth plant microbe animal city event) | 11 | 11 | in: data/compare.js (run by rules-test.js) | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 10 cards each, keep any at 3 each; company gives money and powers |  | in | rules-test.js: setup: cards cost 3 each |
| Set-up: 2 companies dealt, beginner gets 10 cards free |  | in | rules-test.js: setup: each player offered 2 corps |
| Rating starts 20, no production in the extended game |  | in | rules-test.js: setup: rating starts at 20 |
| Temperature -30, oxygen 0, no seas |  | in | rules-test.js: globals start |
| Generation 1 has no research and no order change |  | in | rules-test.js: after production: research with 4 cards each |
| First player moves on clockwise each generation |  | in | rules-test.js: turn order runs clockwise |
| Research: draw 4, buy any at 3, rest discarded; no hand limit |  | in | rules-test.js: research: buying costs 3 each |
| Action phase: 1 or 2 actions, pass = out for the generation |  | in | rules-test.js: a passed player is skipped |
| Card requirements (min and max, tags, production, tiles) |  | in | rules-test.js: requirements block play; max requirement |
| Steel 2 on building, titanium 3 on space, no change given |  | in | rules-test.js: payment: my own mix |
| Event cards turn face down: their tags stop counting |  | in | rules-test.js: event tags do not count |
| Blue card action once a generation |  | in | rules-test.js: card action once per round |
| Standard projects 11/14/18/23/25, city gives 1 mc production, selling 1 each |  | in | rules-test.js: standard project costs |
| 8 plants -> greenery; 8 heat -> temperature |  | in | rules-test.js: 8 heat -> +1 temperature; 8 plants |
| Production: energy to heat, mc = production + rating |  | in | rules-test.js: production: energy becomes heat |
| Credit production may go to -5, no other below 0 |  | in | effects-test.js: production, stock, attacks checks; rules-test.js: negative production needs the production |
| Each track step gives +1 rating to whoever raised it |  | in | rules-test.js: comet strike raises temp |
| Full track: no more rating, the card may still be played |  | in | rules-test.js: maxed global: a card that raises it |
| Track bonuses: -24 and -20 heat production, 0 sea, 8 % oxygen temperature |  | in | rules-test.js: temp bonus; oxygen bonus |
| Sea only on sea spaces, max 9, owned by nobody |  | in | rules-test.js: oceans only on ocean spaces |
| City never beside a city (reserved site excepted) |  | in | rules-test.js: cities never next to cities |
| Greenery beside own tiles if possible, else anywhere; raises oxygen |  | in | rules-test.js: greenery next to your own tile |
| Placement bonus and 2 mc per neighbouring sea |  | in | rules-test.js: placement bonus paid; each adjacent ocean |
| Reserved and off-planet spaces only by their card |  | in | rules-test.js: reserved and off-map spaces |
| A card that cannot place its tile cannot be played |  | in | effects-test.js: reserved site, the two places off the map |
| Decrease any production: somebody (maybe me) loses the full amount, else unplayable |  | in | rules-test.js: production cut: nobody has it |
| Remove resources from any player: all, part or nothing, any one player |  | in | effects-test.js: removing cubes is up to me; a production loss cannot be declined |
| Protected resources cannot be taken |  | in | effects-test.js: protected plants, animals and microbes stay |
| Goals: 8 mc, need it now, one owner, 3 in the game, 5 points |  | in | rules-test.js: milestone: 8 credits |
| Prizes: 8/14/20, 3 in the game, 5 and 2 points, ties in full, no second at 2 players |  | in | rules-test.js: award with 3 players |
| Game ends after the generation in which all three are full; production still happens |  | in | rules-test.js: end: all globals maxed |
| After the end each may still turn plants into greenery, in turn order |  | in | rules-test.js: end: all globals maxed -> final greenery |
| Score: rating, goals, prizes, 1 per greenery, 1 per greenery beside own city, cards |  | in | rules-test.js: scoring: greenery 1 each |
| Tie: most mc (full tie shared) |  | in | rules-test.js: tie-break: most credits |
| Players 1 to 5 |  | in | rules-test.js: 20 random games with 5 player(s) |
| Variant draft: take 1 of 4, direction alternates, not in generation 1 |  | in | rules-test.js: draft: even generations pass |
| Variant standard game: no corporate block (137 cards, 10 companies), 1 production of all six |  | in | rules-test.js: simple start: 137 cards, 10 companies |
| Solo: rating 14, 14 generations, no goals or prizes, win = planet finished |  | in | rules-test.js: solo: 14 generations exactly |
| Solo: 2 neutral cities + greeneries placed by the cost numbers of 4 revealed cards |  | in | rules-test.js: solo towns: the prices of four cards count the spaces |
| Solo: a neutral opponent takes attacks and can be stolen from |  | in | effects-test.js: solo: attacks hit a neutral company |
| Solo: last greenery after generation 14 does not raise oxygen |  | in | rules-test.js: solo: a greenery after the last harvest does not raise oxygen |

### Extra cards (2016, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Extra project cards (3 of them replace base cards and bring a tile) | 74 | 74 | in | LIST |
| Extra opener cards | 11 | 11 | in | LIST |
| Extra companies | 10 | 10 | in: a closed company is set aside; in the book it lies with the played events | LIST |
| Tiles for the 3 replacement cards | 3 | 3 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Card pool | adds: the extra cards are shuffled in; openers only with x4 | in | boxes-more-test.js x1: they are shuffled in |
| Three base cards | replaces: replaced by versions that put a tile on the map | in | boxes-more-test.js x1: three base cards make room for versions with a tile |

### Two more maps (2017, on by default (its maps are in the choice of the map)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Map boards | 2 | 2 | in | BOOK |
| Goals (5 per map) | 10 | 10 | in | BOOK |
| Prizes (5 per map) | 10 | 10 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base board, goals and prizes | replaces: one of the new maps with its own five goals and five prizes | in | boxes-test.js x2: loading and taking back a move brings the right map |
| Volcano and reserved-city cards | exception: no restriction on a map without those spaces | in | boxes-test.js x2: a map without volcanoes or kept site |
| Placement bonuses | adds: heat bonuses; a pole space costs 6 mc and gives a free sea | in | boxes-test.js x2: the pole: 6 credits for a sea; heat spaces give heat |
| Prize order | exception: the highest-rating prize is scored before the others | in | boxes-test.js x2: the rating prize looks at the rating alone |

### The sister planet (2017, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Project cards | 49 | 49 | in | BOOK |
| Companies | 5 | 5 | in | BOOK |
| Sister board with track and 4 city spaces | 1 | 1 | in | BOOK |
| Track marker | 1 | 1 | in | BOOK |
| Extra goal and prize tile | 2 | 2 | in | BOOK |
| Extra standard project | 1 | 1 | in | BOOK |
| New resource (floater) and tag | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Three planet tracks | adds: a fourth track 0-30 % (2 % steps), +1 rating a step, bonus card at 8 %, rating at 16 % | in | boxes-test.js x3: fourth track: 15 steps of 2 % |
| End of game | exception: the fourth track does not end the game | in | boxes-test.js x3: it does not end the game with rivals |
| Standard projects | adds: 15 mc raises the new track | in | boxes-test.js x3: fourth track (project air) |
| 5 goals, 5 prizes, 3 of each | adds: a sixth goal (7 floaters) and prize (most new tags), still 3 | in | boxes-test.js x3: a sixth goal and prize, still three of each |
| Requirement changers | adds: also change the new track's requirements | in | boxes-test.js x3: cards that shift requirements |
| Turn order: production then next generation | adds: solar phase: end check, then the first player raises one track or places a sea for nobody | in | boxes-test.js x3: government step |
| Solo goal | replaces: all four tracks must be full | in | boxes-test.js x3: alone it must be full too |
| Variants | adds: skip the government step; deal one new company each | in | boxes-test.js x3: the variant without the government step; one new company for each |

### Head start (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Opener cards | 35 | 35 | in | BOOK |
| Project cards | 7 | 7 | in | BOOK |
| Companies | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: 4 openers dealt, keep 2 free, played after companies in player order | in | boxes-test.js x4: set-up: 4 openers dealt, 2 kept free |
| Wild tag | adds: chosen when used; nothing when played, not for prizes or scoring | in | boxes-test.js x4: wild tag |
| Solo 14 generations | replaces: 12 generations with openers | in | boxes-test.js x4: solo: 12 generations |
| Solo goal | adds: variant: reach rating 63; extra project 16 mc = 1 rating | in | boxes-test.js x4: solo: the other aim is a rating of 63 |
| Use without openers | adds: projects and companies may be used alone | in | boxes-test.js x4: projects and companies without the openers |

### Moon outposts (2018, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Project cards | 49 | 49 | in | BOOK |
| Companies | 5 | 5 | in | BOOK |
| Outpost tiles | 11 | 11 | in | BOOK |
| Trade fleets | 8 | 8 | in | BOOK |
| Track markers | 8 | 8 | in | BOOK |
| Fleet and reference tiles | 2 | 2 | in | BOOK |
| Settle standard project | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: players+2 outpost tiles (5 at 2 players), marker on step 2, one fleet each | in | boxes-test.js x5: set-up: 5 tiles for two |
| Closed tiles | adds: three tiles open only when a card can hold their resource | in | boxes-test.js x5: a closed tile opens |
| Standard projects | adds: settle for 17 mc; 3 per tile, 1 per player | in | boxes-test.js x5: settle: 17 credits, one each, three in all |
| Actions | adds: trade: 9 mc or 3 energy or 3 titanium; one fleet per tile; settlers get bonuses; marker drops | in | boxes-test.js x5: a trade costs 9 credits; every settler is paid once for each cube |
| After production | adds: solar phase: fleets return, markers +1 | in | boxes-test.js x5: after the harvest the ships come home |
| Solo | exception: mc production -2; draw 4 tiles keep 3 | in | boxes-test.js x5: alone: credit production -2, four tiles, one goes back |

### The council (2019, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Event cards | 31 | 31 | in | BOOK |
| Project cards | 16 | 16 | in | BOOK |
| Companies | 5 | 5 | in | BOOK |
| Parties and policy tiles | 6 | 6 | in | BOOK |
| Neutral delegates | 14 | 14 | in | BOOK |
| Player delegates | 35 | 35 | in | BOOK |
| Council board and event board | 2 | 2 | in | BOOK |
| Dominance marker | 1 | 1 | in | BOOK |
| Rating-goal replacement tile | 1 | 1 | in | BOOK |
| Reference cards | 2 | 0 | ours: replaced by the rules book pages and the texts in the council window | BOOK |
| Promo event cards (need x3 and x5) | 5 | 5 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: lobby and reserve delegates, neutral chairman, coming and distant events, first ruling party | in | boxes-test.js x6: set-up: 7 delegates each |
| Goal: rating 35 | replaces: rating 26 | in | boxes-test.js x6: the rating goal needs 26, only that one |
| Actions | adds: lobby a delegate: free from the lobby once, else 5 mc | in | boxes-test.js x6: a delegate: free from the lobby once, then 5 |
| Leader, dominance, chairman | adds: strictly more delegates takes the post | in | boxes-test.js x6: leader and strongest party change only for strictly more |
| Influence | adds: 0-3, changes event results; event counts capped at 5 | in | boxes-test.js x6: influence 0 to 3 |
| Ruling policy | adds: each party has an effect or action during action phase | in | boxes-test.js x6: policy tests (six parties) |
| Party requirements | adds: card needs that party ruling or 2 delegates of mine there | in | boxes-test.js x6: party cards |
| Rating | adds: everyone loses 1 rating each generation | in | boxes-test.js x6: council step |
| After production | adds: council step: rating loss, event, new government and bonus, event cards move | in | boxes-test.js x6: council step; government, ships and council in one turn |
| First-player placements by events | exception: give no bonus or rating | in | boxes-test.js x6: event v01 sea; event v35 warmer |
| Full track | exception: events cannot lower or raise it | in | boxes-test.js x6: a full track is left alone by events |
| Scoring | adds: each leader and the chairman 1 point; no council step in the last generation | in | boxes-test.js x6: no council after the last harvest; each party led |
| Solo | exception: some events and one bonus have solo forms; choose normal or rating-63 goal | in | boxes-test.js x6: alone: vote for builders 5 and 10 |

### Head start, second helping (2024, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Opener cards | 25 | 25 | in | BOOK |
| Project cards | 24 | 24 | in | LIST |
| Companies | 5 | 5 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Needs x4 | adds: only with the openers | in | boxes-test.js x7: it brings the first box along |
| Openers | exception: may have actions and effects, never count as blue cards | in | boxes-test.js x7: openers with actions are never blue cards |
| Card needs other boxes | adds: leave out or discard and redraw | in | boxes-test.js x7: cards of a box that is not in play stay out |
| Opener that cannot be done | adds: discard for 15 mc | in | boxes-test.js x7: an opener that cannot be carried out: 15 credits |
| Variant longer start | adds: 3 companies and 6 openers | in | boxes-test.js x7: wide choice: 3 companies and 6 openers |

### The wide plain and the north sea (2024, on by default (its maps are in the choice of the map)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Map boards | 2 | 2 | in | BOOK |
| Goals | 10 | 10 | in: the goal for seven delegates lies there only with the council; what the book does without it was not found | BOOK |
| Prizes | 10 | 10 | in | BOOK |
| Extra sea tiles | 2 | 2 | in: tiles never run out here | BOOK |
| Extra city/greenery tiles | 13 | 13 | in: tiles never run out here | BOOK |
| Standard project tile | 1 | 0 | not public: searched the public rule text, card lists, six workshop mods and an open card database: nothing says what is printed on it. The always-for-sale list shows every project with its price | BOOK |
| Longer sister-planet board | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Planet tracks | replaces: wide plain: 11 seas, temperature to 14, oxygen to 18, sister to 33 | in | boxes-more-test.js x8: longer tracks |
| Track bonuses | replaces: wide plain: plant at -12, card at 7 %, temperature at 11 %, outpost at 16, rating at 22 | in | boxes-more-test.js x8: gifts of the temperature; gifts of the oxygen; gifts of Zohra |
| Board, goals, prizes | replaces: own spaces, five goals, five prizes per map | in | boxes-more-test.js x8: five goals and five prizes each |
| Placement bonuses | adds: delegate, energy, any-resource, paid temperature step | in | boxes-more-test.js x8: spaces with energy, any resource and delegates; the thin ice |
| Volcano and reserved cards | exception: no reserved city; own volcano spaces | in | boxes-more-test.js x8: volcano cards go on the map's own volcanoes |

### The north flats and the southern heights (2024, on by default (its maps are in the choice of the map)): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Map boards | 2 | 2 | in | BOOK |
| Goals | 10 | 10 | in: three outposts and three worlds only with those boxes; what the book does without them was not found | BOOK |
| Prizes | 10 | 10 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Board, goals, prizes | replaces: own spaces, five goals, five prizes per map | in | boxes-more-test.js x9: their goals and prizes |
| Placement bonuses | adds: 2 cards on two sites; an outpost for 5 mc | in | boxes-more-test.js x9: two spaces of the flats give two cards; the radio hill |
| Volcano and reserved cards | exception: flats: no restriction; heights: own volcanoes | in | boxes-more-test.js x9: volcano cards: any land on the flats |

### Goals and prizes box (2024, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Goal tiles | 35 | 35 | in | BOOK |
| Prize tiles | 35 | 35 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The map's goals and prizes | replaces: 5 and 5 chosen or drawn before dealing | in: which tiles the leaflet calls look-alikes is not public: that list is ours | boxes-more-test.js x10: five and five are drawn; or I choose them |
| With x3 | combination: its goal and prize are still added | in | boxes-more-test.js x10: with the sister planet its goal and its prize are added |

### The lone rival (2024, a way to play: alone, aim "The lone rival"): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Rival boards (per map) | 6 | 6 | in: the board of the first map was checked against a picture in the rule leaflet; the five others and the Zohra track come from one public card list | LIST |
| Rival bonus cards | 32 | 32 | in: seven of the 32 are the same card for other maps: one card with a list per prize here | LIST |
| Rival company cards | 46 | 46 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Solo goal and neutral opponent | replaces: a card-driven rival you must outscore | in | boxes-more-test.js x11: set-up: like a game for two, no 14 generations |
| Rival turn | adds: action deck from unbought cards and bonus cards; tag tracks, no card text, no production | in | boxes-more-test.js x11: it turns one card a turn; a project moves the track of each of its tags; no harvest for it |
| End | replaces: loss at generation 20 (18 with openers); rival scores its mc at a falling rate | in | boxes-more-test.js x11: generation 20 (18 with head starts): you lose; credits for a point at the end; last gardens |
| Difficulty | adds: four levels | in: a fifth level, Gentle, is ours: easy with one project less each generation | boxes-more-test.js x11: an event counts as a tag ... easy level; the easy level takes 5 off; hard: pays 8 for a goal; brutal: four projects |
| With x3, x4, x5, x6, x7 | combination: each has set-up changes for the rival (rating 10 with the council, no government step with the sister planet) | in: on the wide plain it uses the board of the first map (no board was published). You cannot take what lies in its outpost store | boxes-more-test.js x11: sister planet; head starts; outposts; the council |

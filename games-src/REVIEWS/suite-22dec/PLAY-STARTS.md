# What does Play start? (22 Dec 2026, read only, rule 3.5c)

How: all games built from the current source in a scratch copy, opened with an empty browser at 1366 x 768, Play and first game pressed, the saved game read;
then the start code and the published rules (public rule summaries, one public code copy of a board). Paths are inside `games-src/`.
**REAL** = published board, length, set-up and order of the turn. **SHORTENED** = real rules, cut in a way the book does not know.
**INVENTED DEFAULT** = the main button starts something of ours. Worst first. The pages under `games/` are older than the source for most games: this is the source.

## A. The main button does not start the real game
| Game | Play starts | The box says | Decided at a real table, not here | Verdict | Smallest fix |
|---|---|---|---|---|---|
| wildhaven | Play opens the Journey: scenario 1 is alone, "2 enclosures and 9 appeal in 10 rounds", chosen hand, features locked, no rival. The real game stands beside it as "Quick game" | one full game against 1-3 rivals or the solo game, dealt two maps, keep one, until the tracks meet | everything the scenario locks; map and rivals | INVENTED DEFAULT (same mistake as Redline) | `wildhaven/src/play.js:838` `return WHJ.open()` -> `return quickWin()` (853, already right: full length, two maps dealt); Journey keeps its own tile |
| gloamwar | Start = 3 small stages of ours (few armies, no cards, fewer dice), then a "short war" that begins in the middle, Easy, armies and nations placed by us. "Long war" appears only after the stages and is ended by us after turn 10 | the opening set-up of the book, all nations asleep, both sides from turn 1, no end but the victory conditions | the whole opening: waking nations, first muster, first steps of the relic; how an army is split (3 sizes offered) and which nation loses the figure | INVENTED DEFAULT | `gloamwar/src/first.js:128-130`: main button = `startWar(null)`, short war = the named extra, both shown from the first visit; `gloamwar/src/engine.js:190`: no turn limit when `G.war` is null (`TURN_LIMIT`, `data.js:56`); say so in `rules-notes.md` |
| shipwreck-isle | scenario 1, 2 castaways plus helper, but on "easy": NO weather dice in 12 days, mountains near the top of the land pile, weak animals first, dog, 4 starting items, two fewer book cards. "Normal" and "hard" keep the arranged piles too, weather only from day 10 / 8 | rain die on days 4-6, three dice on days 7-12; all piles shuffled; 2 starting items, no dog with 2 players. Easier by the book = dog, 3 or 4 items (our notes add: fewer book cards) | roof and wood against the weather lose their point; the search for mountains is decided | INVENTED DEFAULT. The real one hides as the 4th choice "full rules", and even that has dog and 4 items | `rc/ui.js:67` `items:2, dog:false, diff:'real'`; `rc/ui.js:91-95`: "easy" = the book's three helps with shuffled piles and real weather (drop `kindDeal` for Marooned), rename the choices |
| thornbound | first game: 4 rounds, 2 players, extras added round by round; Quick game also 4 rounds and Easy until one game is finished (saved mark `tb_fin`). Six places pay 2/0/0/3/1/1 | 5 rounds is the standard, also for a first game (4 = short, 6 = long); places pay 1/1/1/2/1/1 | the four factions' cards and all 51 market cards are ours, so nothing learned at a table applies; optional advanced set-up not offered | INVENTED DEFAULT (cards, places); length SHORTENED | step 1: `thornbound/game/src/ui7.js:184` and `ui1.js:165` `'short'` -> `'standard'`; step 2: `thornbound/cards.json:1208-1260` influence 1/1/1/2/1/1, move 3 / draw 3 cards at the last two places, rebuild; step 3 (large): the published card effects |
| wickdeep | Start = three rooms of ours (2 rats, 1 wight, 3 rats; one hero, 6 cards), then our scenario 1 with two heroes we chose | the book teaches inside its first five scenarios, first with 6 simple cards per hero; each player picks a hero, one alone picks two | which heroes (the picker is reached only after the lesson from the menu); order when two monster kinds tie | INVENTED DEFAULT; hero cards and 25 scenarios are ours as well | `wickdeep/src/ui3.js:29` and `ui5.js:28`: `newCamp(['warden','ringer'])` -> `showParty()`; teach in scenario 1 with 6 cards per hero (rooms stay under "Learn to play": `ui5.js:53` drops the detour) |
| ochre-horizon | real length, companies, 10 cards, five goals and prizes; but on a map whose spaces are ours: 22 of 61 differ from the printed one, 5 of 12 sea spaces lie elsewhere, the reserved city is in another row | the printed base map | where to build: the plant belt, the two double steel spaces, the sea beside the volcanoes | INVENTED DEFAULT (map bonuses; the 208 cards and 12 companies are ours too, same mix) | `ochre-horizon/game/src/map.js:5-15` ROWS = the printed layout, own names, listed below |
| sunglaze | the lit button is the Journey (stop 1 = normal rules, stop 2 on pays rows differently). Quick game first asks for an "order": an extra goal worth 7-11 points, the rival has one too | no such goals: rows, columns, colours, floor | nothing taken away; a scoring rule is added | INVENTED DEFAULT (house rule on; "Play without orders" is the small button) | `azul/game/src/ui.js:192` `case 'start'`: `beginGame()` instead of `jyOrders()`; orders as a choice under Change (`journey-ui.js:45-51`); light Quick game (`journey-ui.js:42-43`) |
| hoardbreakers | both buttons play the one adventure we wrote ("The Stolen Bell", chief with 4 hit points for 2 heroes). Turn, tiles, monsters, encounters and counts are real | 13 adventures; the book's first ones | which adventure; ties for "closest hero" | INVENTED DEFAULT (the adventure; not a shorter game: 13 tiles) | `hoardbreakers/src/data.js:206`: a second entry built on the first published adventure (goal in our words, chief at 6 hit points), picked in `table.js:221` |
| nebula-aces | "First duel", and it stays the default for every later Play: one ace with torpedoes against two fighters, one of them an ace, six asteroids; both sides start 15 cm further in than the rules allow | the book's plain set-up is the same three ships, but no upgrades, a middling pilot and a squad pilot, start within range 1 of the edge; asteroids optional. Regular game: 100 points a side | squad choice, until "Core ships" is touched | SHORTENED (three ships are published; pilots, torpedoes and the pushed start are ours) | `xw/data.js:62` squads `[kael]` against `[nightjar, slate]`, no upgrades; `xw/ui.js:286` `close:false`, no asteroids; after one finished game set `UI.size='std'` (`xw/ui.js:4`) |

Printed layout for ochre-horizon, in the letters of `map.js` (V volcano, O sea, R reserved city, S steel, T titanium, P plant, C card):
```
SS O:SS -  O:C O | - V:S - - - O:CC | V:C - - - - - S | V:PT P P P PP P P O:PP | V:PP PP R:PP O:PP O:PP O:PP PP PP PP
P PP P P P O:P O:P O:P | - - - - - P - | SS - C C - T | S SS - - O:TT
```

## B. Play is REAL, but the lit "First game" is shorter than the book allows
3.5c wants the published board and length in the first game, chapter 2 of the playbook wants stages. Each of these goes on to the real game; the coordinator has to say which rule wins.
| Game | Play starts (REAL) | First game starts | The box says | Verdict of the first game | Smallest fix |
|---|---|---|---|---|---|
| vale-of-banners | estate 1, 5 seasons of 5 rounds, 1 rival (gentle), printed stall colours | 3 seasons of 3 rounds, chosen tiles, no silver and no workers at the start, first dice set | same estate 1, but 25 rounds and all tiles | SHORTENED | `vale-of-banners/src/first.js:9` `LAST = 5, ROUNDS = 5`, stage 3 kinds from season 3 on |
| twin-thrones | 20 cards an age, wonders drafted, all three wins | three small pyramids of 10, 12 and 14 cards, no wonders at first, 7 coins given in stage 3 | 20 cards an age; the book deals four fixed wonders each for a first game | SHORTENED | `twin-thrones/src/first.js:9-18`: the three printed layouts, wonders dealt from the start |
| final-approach | first published airport as we have it, 7 rounds, 2 pilots | 4 rounds, 4-space track, controls open one by one | first flight = the starter airport, 7 rounds | SHORTENED | `final-approach/game/src/ui12.js` `tutStart()`: scenario `'tt'` -> `'g1'` with the same coach lines |
| kaiten-kitchen | 3 rounds, 9 cards, 2 rivals | 2 players, three rounds with hands picked by us (6 cards in round 1), then a full game | 10 cards with 2 players, shuffled deck | SHORTENED | `kaiten/game/src/first.js:25` real deals of 10, keep the lines |
| tidewake | 3 captains, leviathans as printed, 7 x 7 squares | stages 1-2 without leviathans, then placed ones; stage 4 is the normal game | leviathans from the start | SHORTENED | `tidewake/game/first.js:12` `noMon = false` from stage 1 (or keep: 9 tiles only) |
| eternal-decks | 4 seats, Beginner, the published rows and nine sleepers | one row and my deck alone, the other parts and one partner come in stages 2-4 of the same game | 2-4 players, all three rows | SHORTENED | `eternal-decks/src/first.js` stage 1: lay all three rows, light one |
| vinegrave | 5 rounds, 1 rival, printed first side | the same 5 rounds; hidden places from round 2, stall from round 3 | everything from round 1 | SHORTENED (little) | `vinegrave/src/ui4.js:9` `g.gate = 3` |

`ochre-horizon`'s first game is full length with a chosen deal, projects from generation 2, goals and prizes from generation 4: the gate is `ochre-horizon/game/src/first.js` last block (`OH.validMoves`).

## C. REAL
| Game | Play starts | Not decided by the player, or not as printed | Small fix |
|---|---|---|---|
| perch-and-plume | 2 players, 4 rounds, 8/7/6/5 turns, 170 birds, 26 bonus cards | food and eggs you pay are picked for you: a real choice at a table (`perch-and-plume/src/screens.js:138` says so). Each bird is our own design | ask when more than one payment fits: the list exists, `engine.js:711` |
| emberclimb | 1 hero, 3 acts, real numbers, blessing, solo gold and die. 211 of 285 cards published, 63 with a number of ours | blessings (18 of 20), events (28 of 50) and the maps of acts 2 and 3 are ours; orbs aim by themselves | orbs: ask for the target |
| doorkick-dungeon | 3 heroes to level 10, all 5 expansion sets on (owner's order), a dungeon card on the table | trading items is missing: a rule players use a lot; order of run-away rolls automatic (`munch/RULES-CHECK.md`, "Kept") | build a trade; offer "base set only" in one tap |
| lantern-dive | 4 divers; the logbook opens on dive 3 | dives 1 and 2 are skipped by us; "Descent" and its boss rules are ours, a named extra | `lantern-dive/game/src/ui5.js:83` return 1 |
| vinegrave | see B | effects of the 75 cards, helpers' 12th, some step prices are ours (`vinegrave/rules-notes.md`, "Still ours") | read them from a real set |
| crown-city-smash | 4 monsters, 20 stars, base cards; extras on the start card | dice order is asked only when it matters; last-moment saves used automatically | none |
| cauldron-fair | 2 makers, 9 days, book set 1, plain pots; test tubes one tap away | last-day points or coins after an explosion automatic (always the better one) | none |
| rampart-and-vine | 2 players, 72 tiles, abbot; river and expansions one tap | first asks "New here?" | none |
| sands-of-qamar | 2 players, normal rival, 30 tiles, two markers each | nothing found; expansions off, one tap | none |
| hollowbough | full game against 1 rival, 15 spaces, 8 cards in the meadow | nothing found | none |
| via-tessera | 2 players on the small published map, two Governors in hand | map lines read from pictures | none |
| short-fuse | job 1 of 66 with 3 crew, 24 wires: the book's own first job | ours: four rounds without progress end a job (`short-fuse/game/src/engine.js`, checkStuck) | none |
| wildmark | 2 players, 20 turns, one of four cards drawn for each animal | which animals live on which tile is ours | copy one real set |
| meadowfold | 2 players, side A, easy rival; side B and spirit cards one tap | nothing found | none |
| onyx-atelier | full duel, 25 tokens, 67 cards, three ways to win | nothing found | none |
| stitchwise | full track of 53, 33 patches, 9 x 9 | nothing found | none |
| vale-of-banners, twin-thrones, final-approach, kaiten-kitchen, tidewake, eternal-decks | see B | last wonder of each four goes to its owner by itself (no choice); tidewake's expansions off, one tap | none |

## Not verified
- shipwreck-isle: weather days, starting items, dog and shuffled land were read in a public rule summary; the two fewer book cards on easy come from our own notes only.
- thornbound: standard 5 rounds confirmed in a public summary; the printed values of the places come from our own `rules-notes.md:99-105`, only one of them was seen again.
- nebula-aces: the plain set-up is from the rule book summary; the separate quick-start booklet was not readable.
- gloamwar: a rule book with no turn limit is what every source describes, none says it in so many words; no published short game was found, one alternative set-up exists in an expansion.
- twin-thrones' fixed first-game wonders, hoardbreakers' first adventure, wildhaven's and vale's first-game advice: from memory or earlier audits.
- Not compared one by one: printed symbols of the airports, tasks of the dives, card texts of any game, the numbers in the sleepers' decks (ours, no source lists them).
- Only the start and first screen were played here, at laptop size; no game was played to its end.

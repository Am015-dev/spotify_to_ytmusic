# Rules audit B (22 Dec): 14 games against the real published rules

Read from engine code and data, not from our checklists. "Player" column: how much a regular player of the real game misses it (core / some / small).

| Verdict (worst first) | Games |
|---|---|
| Not the real game | thornbound, emberclimb |
| Rules right, content cut or invented | perch-and-plume, vale-of-banners, redline-rally (advanced half), shipwreck-isle (2 scenarios), wildhaven (maps) |
| Small gaps | wickdeep, lantern-dive, nebula-aces |
| Faithful | crown-city-smash, kaiten-kitchen, tidewake, final-approach |

## kaiten-kitchen (games-src/kaiten/game): FAITHFUL
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 108 cards: 14 pair, 14 trio, 14 stack, 12/8/6 rolls with 2/3/1 icons, 10/5/5 nigiri, 10 dessert, 6 tripler, 4 double-pick | same, src/data.js:9-21 | none |
| Hands 10/9/8/7 for 2/3/4/5; 3 rounds; pass left | same, data.js:7, engine.js:187 | none |
| Most / second rolls 6 / 3, ties split, no second after a tie for first; dessert +6 / -6, no loss with 2 players; tie goes to more desserts | same, engine.js:40-66, 239 | none |
| Printed variant: pass right in round 2 | missing (engine always passes one way, engine.js:187) | small / one switch "change direction each round" |
| Printed 2-player variant: a third, dummy hand; each turn one player draws from it and gives it a card | missing | small / option for 2 players |
| - | Head starts for a rival (extra desserts, extra points, a roll icon) exist only in the story, engine.js:98, 236 | small / breaks PLAYBOOK 3.10; drop them |

## vale-of-banners (games-src/vale-of-banners): SMALL GAPS, one of them felt by every experienced player (the 26 lore tiles)
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 164 hex tiles 16/12/26/56/28/26, 40 black-backed; 42 goods; 5 x 5 rounds; stalls 2/3/4, centre 4/6/8; centre tile 2 silver once per turn | same, src/data.js:98-115, engine.js:71-86, 151 | none |
| Region 1/3/6/10/15/21/28/36, season bonus 10/8/6/4/2, colour bonus 5-2 / 6-3 / 7-4, sale = players x goods + 1 silver, 8 buildings, end scoring, track order | same, data.js:16-18, engine.js:255-318 | none |
| 26 fixed yellow tiles. Missing: ship takes goods from TWO stalls; silver may buy from ANY stall; end-game 3 per KIND of goods sold; end-game points per colour bonus owned; free +-1 split by tile type (buildings / ships+animals / castles+mines+yellow); "4 workers instead of 2" | Different set, data.js:40-67. Invented instead: +2 points per barge, +1 silver per barge, +1 point per sale tile, +1 point per mine, 4th storage space, centre stall for 1 silver, free +-1 on EVERY placement | core / replace the invented ones by the real effects (own names, own words); 6-7 new effect keys |
| End-game building tiles: 4 points per building of the kind | 3 points, data.js:57-64, engine.js:324 | some / 3 -> 4 |
| Each stall space has a printed tile colour (2-player: the "2" spaces; stall 6 has a castle in seasons 1, 3, 5, a mine in 2, 4), so every season offers a known mix | all stalls draw at random from one pile, engine.js:82-83: a season can come without castles or ships | core for planning / colour per stall space, draw per colour; exact print still to be read from a board photo |
| 9 different estates (four players may choose; no. 1 is the first-game board) | one map for everybody, data.js:7-10 | some / add 3-4 more layouts, choice before the game |
| Start castle: the middle space (6) on board no. 1 | middle space is a 5 on our own map | small |
| - | The rules page still says "a fourth kind of goods is lost" and "all tiles come from one pile" (ui.js:951); the engine leaves the goods on the stall and has a separate black-backed pile | small / correct two lines |
Not verified: animals per tile, the exact black-backed split, points per bonus tile (source says 2).

## tidewake (games-src/tidewake/game): FAITHFUL
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 56 path tiles, hand 3, 2-8 ships, 10 monsters, 6/5/4 at start, 7x7 board with numbers 1-6, monsters move on 6-7-8, die 6 = new monster, minimum 3, swap bonus after sinking somebody | same, src/engine.js:111-226, src/data.js:6, 35 | none |
| Expansion: 1 portal, 1 wave, 1 whirlpool, 5 cannons, each optional; solo and team variants | all built and selectable (ui4.js:140); OFF by default | small / fine for the base game |
| Monsters' arrow layouts are printed per tile | our own guess (PLAN.md) | small |
| Which 21 of the 35 path patterns are doubled | our own spread | small |
| - | "Calm sea" (3 monsters at the start) is a house option, off by default, ui4.js:140-146 | small / list on the rules page |

## redline-rally (games-src/redline-rally): basic race FAITHFUL; the advanced half of the box is thin and invented: SMALL GAPS for a first game, big ones for a regular
Compared with the publisher's basic rule book (PDF read in full).
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 12 speed + 0, 5, heat start cards + 3 stress, 6 heat, hand 7, gears, two-gear shift 1 heat, cooldown 3/1/0/0, adrenaline last 1 / last 2 at 5+ cars, slipstream 2 and never over the line, spin-out, stall, finish order | same, src/engine.js:8-60, 200-330, data.js:33-49 | none |
| React symbols in ANY order after the car has moved | cooldown always runs first and by itself, then boost, then adrenaline, engine.js:228-262 | small / harmless in the basic game; needed as soon as real garage cards come |
| 4 circuits in the box, 2 laps typical, 60-70+ spaces, printed heat / stress count per circuit | 3 circuits of 48 / 56 / 64 spaces (data.js:14-29); default 1 lap and 2 rivals (play.js:3), so a race is about a third of the real one | some / 4th circuit, longer laps, 2 laps as "full race" |
| Garage: 3 rounds of face-up drafting from a large deck of upgrade cards (about ten part families with several strengths, symbols such as refresh, reduce stress, slipstream boost, salvage, direct play), replacing the 3 start cards | menu offers "pick 3" from 6 own card types all open to everybody, 4 copies each (data.js:33-40, title.js:24, 46-52); the start cards stay in. A face-up garage exists in the engine (garageSetup, engine.js:52) but no screen ever calls it | core for regulars / real part families, real draft, take the start cards out |
| Weather token + a road-condition token per corner / sector | 4 own weathers (data.js:51-56); no road conditions at all | some / add tokens on corners |
| Automated rivals: one shared card flipped per round, they move relative to the next corner | own pace decks (data.js:64); engine only: `legends` is not offered in any menu | some / build the real rule or delete it; also fills the grid to 6 cars |
| Championship: seasons of 3-4 races, each with an event card, sponsor cards earned at the event and press corner, new upgrades between races | 3 races, points only (data.js:58); upgrades are forced off (title.js:71) | core for regulars / events, sponsors, garage between races |
| Up to 6 cars | menu goes to 4 rivals = 5 cars (title.js:23) | small / add 5 |
| - | `discardOptional` before planning (engine.js:151) is not in the real rules; no screen uses it | small / delete |
Not verified: advanced booklet counts and point table (the PDF host refused the download; that part is from memory).

## final-approach (games-src/final-approach/game): FAITHFUL
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 7 rounds, 4 dice each, axis + engines mandatory, 3 gear, 4 flaps in order, brakes 2-4-6, 3 radio spaces, 3 coffee, rerolls, 12 planes, speed against the brakes when the second engine die lands | same, src/data.js:14-29, src/engine.js:96-330 | none |
| 11 airports, 21 scenarios in 4 difficulty colours | 11 and 21 (6 / 7 / 5 / 3), data.js:62-122 | none |
| Modules traffic, turns, fuel, leak, wind, trainee, ice, real time; 6 ability cards | all there, data.js:124-141 | none |
| Free talk before the dice, silence after | fixed list of phrases, at most 3 (engine.js SAYS) | small / with a computer partner unavoidable |
Not verified: the printed plane, traffic and corridor symbols of each airport strip (only the number of airports and scenarios was confirmed online).

## crown-city-smash (games-src/kot): FAITHFUL
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 66-card base deck (every keep and discard card, two copies of the 7-cost extra-die and of the lose-5-stars card), costs and effects | all there, data.js:4-68, 100 | none |
| 6 monsters, 10 hearts, 3 rolls, sets, city +1 / +2, no healing with dice in the city, yield, second city space with 5-6 and closed at 4, 2 energy sweep, 20 stars or last standing | same, engine.js:86-110, 146, 279-400, 470-502, 622 | none |
| Power expansion: 8 evolutions per monster, pick 1 of 2 with three hearts | there, OFF by default behind Options (ui.js:118-135) | some / say so on the start screen: "8 secret powers per monster: on / off" |
| Mind-steal add-on (24 cards, 3 monsters), costumes, tower, menace tiles, curses | there, OFF by default behind Options | some / same line; the owner "misses cards" because they sit in a closed drawer |
| Printed 2-player variant: 1 energy instead of 1 star for entering, energy instead of 2 stars for starting there | missing, enterCity and startEffects do not look at the player count | small / option shown when 2 monsters are chosen |
| Dice may be resolved in any order | automatic (hearts before claws), a menu switch "Ask" exists, engine.js:324 | small |
| Reactions to losses inside another effect are chosen by the player | the computer picks them for the human in start / end-of-turn losses (rules-notes, "Automatic choices") | small / ask |
Not verified: evolution texts one by one against the printed cards.

## nebula-aces (games-src/xw): FAITHFUL to the 1st edition core set and its first three waves
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| Core pilots, costs, dials, 33-card damage deck (7 + 13 x 2), dice faces, range bonuses, order by skill, stress, bumping, asteroids | same, data.js:6-60, engine.js | none |
| Waves 1-3: 10 ship classes, 57 pilots, 57 upgrades, ion, bombs, big bases, turret and rear arcs | there, exp.js; all three waves are OFF until Options (ui.js:4, 179) | some / one tap on the start screen "all ships" |
| A third faction and waves 4+ | not built, but the third faction is listed in the faction picker as a dead choice (data.js:3, ui.js:175) | small / remove it from the list |
| 3 scenario missions of the core set (escort, chase, satellite style, with own win conditions) | missing (rules-notes "Not in this version") | some / build the three |
| Free placement: any spot in the start zone, any facing, asteroids anywhere legal | 9 spots, always facing the enemy; 25 grid spots for asteroids; barrel roll slides in 5 steps (rules-notes G5, Setup) | some / free drag + turn |
| Several players per side | 1 against 1 only | small |
| Owner's choice for damage from asteroids, bombs, fire | computer decides (rules-notes, "still interpreted") | small |

## lantern-dive (games-src/lantern-dive/game): FAITHFUL rules, 8 of 32 mission numbers are guesses
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 40 cards, 96 task cards with 3 difficulties, exact draw to the mission number, captain, one signal each, distress pass in one direction, helper hand for 2 players, 32 missions, endless mode after 32 | same, src/data.js:27-130, engine.js:182-280, 449-512 | none |
| Mission numbers in the printed log book | missions 4, 8, 12, 14, 15, 21, 23, 27 carry `guess:1` (data.js:141-164); mission 21 repeats the rule of mission 20 (no two more 1s), which looks like a filled-in guess too | some / type them in from a real log book |
| Unlucky, even impossible task pairs stay in and are part of the game (only the listed trump cases are redealt) | the draw silently rejects sets that clash between two players (conflict / splitOK, engine.js:213-277) | small / keep, and say it on the rules page |
| Talk rules: nothing about cards, but the group may talk about who takes what in "open briefing" missions | computer partners do not talk | small |
Not verified: the wording and numbers of all 96 tasks against the cards (the publisher's PDF was not reachable; the log book is not online as text).

## perch-and-plume (games-src/perch-and-plume): SMALL GAPS in the rules, BIG CUT in the cards
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 8/7/6/5 turns, 4 actions, row yields, egg cost 0/1/1/2/2, two food for one, reroll when all dice match, powers right to left, tray reset, 4 goals, scoring | same, src/engine.js:8-18, 94-120, 143-198 | none |
| 170 bird cards | 120 (src/data.js, "the brief's size") | core / +50 birds, using the missing powers below |
| About 50 kinds of bird power. Missing: move to another habitat when rightmost, repeat another brown power in the row, copy a neighbour's power, everybody takes one die starting with a player of your choice, the player with the fewest birds in a row gains, trade one food for another, egg for one or two foods, pay a food to tuck two cards, draw N+1 and pass on, draw 2 and discard 1 later, everybody lays on a nest type and you one more, lay on ANY bird, gain one of two foods | 27 kinds, most of them "gain 1 / lay 1 / tuck 1" (engine.js:287-320); 47 birds share four plain powers | core / add these powers: they are the interaction and the engine tricks |
| 26 bonus cards | 18 (data.js). Missing among others: birds with eggs, fewest-habitat times 2, cards in hand, omnivores, single-food eaters, and the four "name" cards (body part, place, person, colour) | some / +8 |
| Nest bonus cards count birds with that nest (tiers 4 / 7) | 1 point per bird with that nest AND an egg | small |
| 16 round goals (8 double tiles) | 12; "eggs IN bowl / cavity / ground / platform nests" are missing | some / +4 |
| Blue goal board (1 point per item, max 5), recommended for a friendly first game | in the engine (goalSide, engine.js:59, 185) but no screen passes it (flow.js:377) | some / start option |
Not verified: the real bird list one by one; our birds have own names, own values.

## wildhaven (games-src/wildhaven): FAITHFUL rules and card counts, SMALL GAPS in the maps
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 128 animals, 64 sponsors, 32 projects (12 base), 11 final cards; five action cards, break 9/12/15, tracks, association, donations, release, end trigger, final score, solo of 27 turns | same counts and rules, src/data.js, src/engine.js:238-262 (compared with the 2022 rule book in REAL-GAME-DIFF.md; I re-checked setup and the strength tables) | none |
| 8 advanced zoo maps with their own ability (each player is dealt 2, keeps 1) + 2 basic ones | 4 maps (A, B, C, D), 2 with an ability (data.js `maps`) | some / +6 maps |
| Choosing a map before the game | the normal game always uses map A for everybody: play.js:820 `map: o.map \|\| 'A'`, the Quick game window (play.js:796-806) has no map choice. B, C, D never appear in it | core for regulars / map row in the window, "deal 2, keep 1" |
| Printed texts of about 20 sponsors and 5 breeding projects | own reading, tagged HOUSE in RULES-CHECKLIST.md 244-327 | some / check against real cards |
| Snake tokens (sting, squeeze): exact effect | tagged UNVERIFIED | small |
| - | 18-round short game is a house variant, off by default and labelled | none |

## emberclimb (games-src/emberclimb): the turn rules are right, the content is about a third of the box: NOT THE REAL GAME for somebody who owns it
| Real rule or count | Ours (file:line) | Missed / fix |
|---|---|---|
| Energy 3, draw 5, cap 6 energy / 20 block / 3 weak / 3 vulnerable, one die per round, rows, weak and vulnerable cancel, die-driven foes, shop, rest or upgrade, boss relics | same, src/engine.js:73-170, rules-notes.md R01-R23 | none |
| 381 player cards in the box; each hero has a big reward deck plus a rare deck | 110 cards in all (src/data.js): 21 reward cards + 3-4 starters per hero (9 common, 7-8 uncommon, 4 rare), 5 neutral, 9 junk | core / the deck-building part is thin after one climb: +40-50 cards per hero, all from the real board edition |
| Card values printed on the board cards | converted from the video game by a formula, then multiplied by 8 (data.js tt(), rules-notes "UNCHECKED") | core / use board values; show 1, 2, 3 as on the table, not 8, 16, 24 |
| 58 relics, many of them fire on the round die ("on a 1-2 ...") | 19 relics, only one touches a die (data.js:192-212) | core / +39, die relics first: they are the board game's own idea |
| 29 potions | 9 | some / +20 |
| 4 heroes at once (1-4 players) | at most 2: `slice(0, 2)`, engine.js:74 | core for co-op / 3 and 4 rows |
| Start: a blessing card (a small red reward, then one of the blue options), solo also 2 gold and the solo die relic | one invented "First Ember" event with 4 gifts (engine.js `bless`); 4 coins at the start for everybody; no solo die relic | some / blessing cards + solo relic |
| Act 2 and act 3 have own encounter, elite, event decks and 3 bosses each | act 2: 3 foes + 1 elite, act 3: 2 foes + 1 elite, the rest re-used from act 1; act 2 and 3 end with act 1's bosses (data.js:185-190) | core / own bosses and foes per act |
| One encounter card per player | acts 2-4 use mixed groups of 1-3 foes whatever the party (data.js:185-189) | some / one card per hero |
| Fixed act maps with shuffled room tokens | random web of 4 columns x 9 floors (engine.js:105) | small |
| Card reward: 3 commons / uncommons; a rare only through a special ticket card in that deck or a rare reward | elite gives 1 rare + 2 always (rules-notes R16) | some / ticket cards in the deck |
| Unlocks after each game; 13 ascension levels; act 4 through three keys; transform | ascension 1-6 with own content (engine.js:78) and never offered by any screen; act 4 open from the start, no keys; no transform | some |
| - | The normal game starts as a 1-act climb (ui.js:309) on "Gentle" (ui.js:320): double hit points, 3 healing potions, rest heals 12 instead of 3 (data.js GENTLE, engine.js:89, 302). A new player never meets the real numbers until the first win | core / start on the real numbers; make the easy mode a named choice |
| - | Invented cards with a die in the text (Wild Swing, Lucky Pick, Static Jolt, Roll With It, Berserk Roll) | some / replace by real ones |
Not verified: per-card texts of the board edition (only the total is online); exact number of foes per act.

## wickdeep (games-src/wickdeep): FAITHFUL engine, own content; SMALL GAPS
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| Two cards a turn, lead initiative, top + bottom, lost / persistent, short and long rest, negate damage by losing cards, exhaustion, elements, 9 conditions + bless, 20-card modifier decks, focus and movement of monsters, doors, traps, loot, XP, scenario level | there; their own independent list says 312 of 320 rules (FIDELITY.md, truth-coverage.md); I spot-checked data.js and the deferred list | none |
| 4 heroes with hand sizes 10/10/9/11, 25 scenarios, 16 monster types (13 + 3 bosses) | 4 + 2 unlockable, 25 scenarios, 20 types + 4 bosses (data.js D.HERO, D.MON, D.BOSS) | none |
| The real hero cards, items, monsters | all cards, numbers and scenarios are ours; most hero cards read "attack N / move N" with one extra (data.js:21-60) | some / give each hero the signature trick of the original class (returning thrown weapon, chain pull, mind control of foes, destroying obstacles), today not one of the four has such a loop |
| 52 item cards | 42 | small / +10 |
| 32 battle goals | 10 (data.js D.GOAL) | some / +22: with 10 they repeat after five missions |
| 22 event cards | 12 (town.js EVENTS) | small / +10 |
| Prosperity, retirement, personal quests, enhancements, temple | not in the smaller box we adapt; taken from its bigger sister | none / say so on the rules page |
| Players choose the order when two monster types tie; removing a lasting card early; start penalties; pressure plates; charged items | deferred (truth-coverage.md) | small |
Not verified: the real hero cards one by one.

## shipwreck-isle (games-src/rc): FAITHFUL rules and decks, one third of the scenarios missing
| Real rule or count | Ours | Missed / fix |
|---|---|---|
| 73 event cards, 90 adventure, 52 mystery, 16 beasts, 11 island tiles, 30 inventions, 8 starting items, 12 dice, 4 characters + helper + dog | same numbers in rules-notes.md; the data files hold 72 event, 84 adventure, 51 mystery designs plus doubles (cards-ev.js, cards-adv.js) | none |
| Event, morale, production, actions in fixed order, weather, night, threats, determination, wounds | same, phases.js, day.js | none |
| 6 scenarios in the box (7 with the bonus one) | 4: numbers 1, 2, 3 and 6 (rules-notes "not included yet") | core for regulars / 4 (volcano, own map) and 5 (villages to fight); the bonus one only without its licensed theme |
| Range of exploring and gathering: 1st edition 2 tiles | same | none |
| Build wound die 4 of 6 or 2 of 6 | 4 of 6, sources disagree | small / check on the real die |
| - | The computer partner wins 0-10 % (rules-notes table): "Suggest" is weak advice in a hard game | some (not a rule) |
Not verified: texts of the roughly 200 cards against print; scenario sheets.

## thornbound (games-src/thornbound/game): the round is right, almost every card and place is INVENTED: NOT THE REAL GAME
Our own rules-notes.md (sections 5-9) holds the published values; cards.json was rewritten in November (`confidence: "own design"` / "new design, own text and numbers") and the engine plays cards.json.
| Real rule or count | Ours (file) | Missed / fix |
|---|---|---|
| 4 / 5 / 6 rounds, yearly draw, attrition, secret bids, take / steal (strictly higher) / return, 2 card spaces, heralds, one hidden card per region, last player orders the clashes, day / night steps, ties fought again, herald reward 1 + steal 1, govern, journey, winter, tie-break, 1 point per 2 lore when the site is empty | same, src/engine.js:203, 240, 337, 457, 756 | none |
| 14 basic cards per faction, strengths 0,0,1,2,3,4,5,5,5,6,7,8,9,10 | same strengths | none |
| 51 kingdom cards, each with its own printed power | 51 cards, all with powers of our own (cards.json kingdom_cards, every one "own design") | core / rebuild from the published cards, own names and words |
| 4 factions: 5 site cards, 4 tactics, 1 favour action each, the whole asymmetry of the game | all 36 cards and tiles are "new design" (cards.json factions) | core / same |
| Six places: five give 1 influence + their text, one gives 2 | 2 / 0 / 0 / 3 / 1 / 1 (cards.json map.locations): the favour and the journey place give nothing now, the plain one 3 instead of 2; the deck place moves 2 cards instead of 3, the discard place draws 2 instead of 3 | core / put the printed values back |
| Council 1: cash in as many votes as you like | at most 3 (engine.js:464) | some / remove the cap |
| Council 2: 4 of your markers claim a place | 5 (engine.js:685) | some / 4 |
| Council 3: supporters back = your votes, 1 more when you lead | "at least 2", no bonus for the lead (cards.json councils) | some / as printed |
| Advanced setup (mulligan, keep 1 of 5 kingdom cards) | in the engine (engine.js:161-173) but no screen offers it; the rules page says it does not exist (ui5.js:158) | some / switch in the new-game options |
| Solo mode against an automatic rival | an ordinary computer seat as a duel (engine.js:140); rules page: "no solo mode" | some / real solo rules were never obtained |
| Recommended length 5 rounds | a newcomer gets 4 rounds, 2 players, Easy (ui7.js:183) | small |
The rules checklist passes because it tests our own card texts, exactly the mistake described in PLAYBOOK 3.5.
Not verified: the printed powers themselves card by card (not in the repo any more; rules-notes keeps only the frame).

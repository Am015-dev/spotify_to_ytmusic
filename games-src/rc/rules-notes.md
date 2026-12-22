# Shipwreck Isle: rules notes

Shipwreck Isle is a single-file browser adaptation of the co-operative survival board game it is based on (original publisher, 2012).

- The rules, numbers and card effects follow the base game.
- Every name, all card text and all art are original.
- The card text you see in the game is generated from each card's effect data, so it always matches what the engine does.

## What is included

| Part | Count | Notes |
|---|---|---|
| Event cards | 73 physical (72 designs) + 3 wreckage | 39 with a book icon, 34 with an adventure icon. Each has an event half, a threat action and a threat effect. |
| Adventure cards | 90 (30 build, 30 gather, 30 explore) | Includes the "decide" cards and the cards whose second half is shuffled into the event deck. |
| Mystery cards | 52 (25 treasure, 14 trap, 13 creature) | Kept cards, stop-drawing cards and event halves are all handled. |
| Beasts | 16 | Strength, weapon loss, food, fur and special text. |
| Island tiles | 11 | Terrain, sources, beast and totem icons, discovery count, natural shelter. |
| Inventions | 30 | 9 starting, 17 normal, 4 personal. Plus 8 scenario items. |
| Starting items | 8 | Shared, 2 uses each. |
| Discovery tokens | 22 | Plus 4 scenario finds for each scenario. |
| Dice | 12 | Wound, success and adventure dice for build, gather and explore, plus rain, winter and hungry animals. |
| Characters | 4 + Friday + dog | Carpenter, Cook, Explorer, Soldier: life tracks, morale arrows, 4 skills each and personal inventions. |

The in-game **Cards** button lists every card, token, tile and scenario, with search. The Game Night Shelf reference page lists them too.

## Scenarios

These four are implemented, with the numbers from their sheets:

| Scenario | What it needs |
|---|---|
| 1 Marooned | Fire plus a 15-wood signal pile, one stage per round, in rounds 10–12. |
| 2 The Hexed Isle | Five crosses on different tiles. Fog from the book icon. The totems are a temple, an altar and hideouts. |
| 3 Stranded Friend | Build a Rescue Raft and row out to rescue Ada, then build the Lifeboat. Ada takes 2 wounds a night until she is rescued, then joins the camp and can only rest. |
| 6 Settlers | Shelter, then roof, palisade and weapon at 1 or more, plus all 9 dealt inventions. Children arrive in rounds 7, 9 and 11. The book icon is bad crops. Totems are wasteland. The Reclaim action removes a black marker. |

These scenarios are not included yet:
- **4:** it needs its own map, with lava destroying spaces.
- **5:** it needs village fights on tiles.
- **7:** it is a licensed-IP bonus sheet.

## Round flow (as implemented)

1. **Event** (from round 2). If an adventure or mystery card was shuffled in, resolve its event half and draw again. Otherwise:
   - apply the icon (book effect, or a "?" marker on build, gather or explore);
   - apply the event effect;
   - slide the card into the right threat slot. A card pushed off the left slot fires its threat effect.
2. **Morale.** The first player gains or loses determination (−3…+2; at +3, choose 2 determination or a heal). Each point that can't be paid is a wound. Solo gets morale +1 first. Diary and Drums add determination.
3. **Production** from the camp tile's unused sources, plus these extras:
   - Snare, Corral and Hatchet;
   - the Shortcut;
   - the Pit roll.
4. **Actions.** Plan every character pawn, then resolve in this order: threats, hunting, building, gathering, exploring, scenario actions, arranging the camp, resting.
   - **Pawns:** one fewer than a sure success rolls the dice.
   - **Distance:** gathering and exploring two tiles from camp need +1 pawn. Slow-work markers and fog add +1 pawn each.
   - **Timing:** gains arrive after all actions. Fallen Tree and Grubs are traded in at the end of the phase.
5. **Weather:**
   - roll the scenario's dice plus any cloud markers;
   - apply the item and card effects: Furnace, Blankets, Clothes, Big Leaves and Moonshine;
   - heating: 1 wood per snow cloud;
   - clouds above the roof ruin 1 food and 1 wood each;
   - hungry animals;
   - storm.

   Anything that can't be paid costs every castaway 1 wound per missing unit.
6. **Night:**
   - eat 1 food each; whoever doesn't eat takes 2 wounds, and the players choose who;
   - optional healing (Pot, Fireplace, Rum, Cask, Brandy, Wild Vegetables, Home Remedy);
   - optional camp move;
   - 1 wound each without shelter;
   - nights out in the wild;
   - fever and poison;
   - food spoils (not with the Cellar or Boxes);
   - the first player passes on.

## How the game tells the day

- **Story scenes:** the engine records a scene at every moment of the day: dawn, events, threats, morning, each action with its dice, adventures, mysteries, fights, weather and night.
  - The page plays them back one at a time, as journal pages over the island.
  - The island and the resource bar show that moment, not the end of the day. The camera flies to where it happens.
  - Choices appear inside the scene that caused them.
- **Story text:** every event, adventure, mystery, beast, scenario day and character has original journal text, in `flavor.js`. The rules text on each card is still generated from its effects.
- **Planning:**
  - *Today's priorities* names what matters now (food for tonight, shelter, weather, a threat about to strike, the next step toward the goal, a hurt castaway), with a one-tap *Do it*.
  - *Your plan* lists each job with its pawns and odds.
  - *Add a job* groups everything else into categories.
- **Tiles:** every tile has a label with its terrain, sources and camp. Reachable unexplored spaces are marked ❔.
- **First game:** four tips walk you through day 1.

## Interpretations where the sources disagree or are silent

These were researched from the 1st-edition English rulebook, card scans and fan implementations. The official FAQ and the 2nd-edition rulebook could not be downloaded.

- **Build wound die:** 4 wound faces out of 6. Two sources say 4 and one says 2.
- **Camp move with a built shelter:** roof and palisade are halved and **rounded down** (rulebook wording). Without a built shelter they drop to 0.
- **Gather and explore range:** up to 2 tiles from camp, with +1 pawn when 2 away (1st-edition limit).
- **Marooned weather:** the rain die starts in round 4 (scenario sheet). One fan app starts it in round 5.
- **"Discard invention cards":** taken from the top of the invention deck.
- **Wreckage:** "Food Crates" always starts on the right threat slot. The random-wreckage variant is not offered.
- **Soldier:** skill costs Tracker 2, Fortify 2, Battle Rage 3, Drive the Game 4. The rulebook advises against the Soldier with 1-2 players; the engine allows it (open rule A16 in `RULES-CHECKLIST.md`).
- **Hungry-animals fight (strength 3):** every castaway takes the shortfall, as the rulebook's unfulfilled-demand note says.
- **Settlers weather:** the "−N food" icons are read as discarding N food in the weather phase.
- **Stranded Friend:** a "?" on the rescue roll is a wound, not an adventure, as the raft card shows.
- **Skills:**
  - Rerolls, Battle Rage and Moonshine are offered when they apply.
  - The other skills are used from the Camp tab while planning.
  - Home Remedy can also be used at night.
- **Starting items:** usable while planning. The pistol is offered in fights, the rum at night and the prayer book when arranging the camp.

## What Play starts (gate A, 22 Dec 2026)

Published = read again on 22 Dec in two public rule summaries (a fan rules site and an interactive rules app); the PDF rule books could not be read as text.

| Point | Published | Ours before | Ours now |
|---|---|---|---|
| Scenario, days | 1, 12 days | same | same |
| Weather | rain die on days 4-6, all three dice on days 7-12 | no dice at all ("easy" was the default) | as published |
| Starting items | 2 of 8, shuffled | 4 | 2 |
| Land, beasts, event cards | shuffled | mountains second in the pile, weak animals first | shuffled |
| 1 castaway | Friday and the dog, morale +1 each morning | same | same |
| 2 castaways | Friday, no dog | Friday and the dog, also in "full rules" | Friday, no dog |
| 3 or 4 | neither | dog on "easy" | neither |
| First wreckage | the food crates, right-hand slot | same | same |
| Book cards in the event deck | half of the days (6 of 12) | 4 on "easy" | 6 |
| Easier, by the book | dog, Friday, 3 or 4 items, kinder card mix | mixed with our own arranged piles | "With help" |
| Kinder card mix in scenario 1 | MORE book cards, because the book icon does nothing there | fewer (the wrong way round) | 8 of 12; "Hard" 4 of 12 |

Not verified: the die faces, and what the starting beach produces (no readable page states them).

## The modes and their win rates

Marooned, Carpenter and Cook, `MODE=<key> node gauntlet.js 50 marooned`. "Careless" = the greedy planner with its values scrambled (`RAND=1`).

| Name on the title | Key | Changes | Computer partner | Careless |
|---|---|---|---|---|
| By the book (Play) | standard | nothing | about 11% (21 of 190) | 2% |
| With help | easy | rule book: Friday, dog, 4 items, kinder cards | 40% (20 of 50) | 3% |
| Late storms | late | ours: With help + weather dice only from day 7, mountains early, weak animals first, 3 food and 3 wood | 73% (29 of 40) | 11% |
| Gentle island | kind | ours: Late storms + no weather dice | 100% (50 of 50) | 88% |
| Hard | hard | rule book: 1 item, harsher cards | 8% (5 of 60) | not measured |

Late storms and Gentle island exist for Marooned only.

## Computer castaways

- **Planning:** a greedy planner builds up to 32 plans that lean different ways (tools, hunt, roof, wood, new land, food). Each is played on to the next dawn 6 times on reshuffled hidden decks; the best average is kept.
- **Marooned** has its own job values (AIWM) and its own judge of a dawn (DAWN in `ai.js`): the chance to win, learned from about 12,000 simulated games.
- **Before and after, by the book:** 0 of 60 before, about 11% after. Only the partner changed, no rule.
- **The hint** (three plans, only when asked): "Long view" is the partner's plan with pawns and pile only, no items or skills. Always following it wins 2 to 3% by the book, so it is advice and not a solution.
- **Other scenarios:** no better than before (0 of 30 each for 2, 3 and 6). There the partner is a helper, not a benchmark.

## Tests

| Test | What it does | Result |
|---|---|---|
| `gauntlet.js` | Headless AI games in every scenario | 0 errors, 0 invariant breaks |
| `force.js` | Forces every event, adventure and mystery card's effects in 12 game states | 2,520 runs, 0 failures |
| `logic-test.js` | One headless assertion per numbered rule in `RULES-CHECKLIST.md`, against the real engine (forced dice, exact results). Run `node logic-test.js`. | 273 of 274 pass; A16 (no Soldier with 1-2 players) is open, see below |
| `rules-test.js` | 24 rule scenarios, including the rulebook's own weather example, hunger, spoilage, pawn needs, costs, threat slides, morale, camp moves, personal inventions, Friday, the signal pile, every scenario's win and loss, solo morale, hunting, save/load | 24 pass |
| `click.js` | A random clicker plays the real page in jsdom (2D map fallback), through the start screen, priorities, job categories, every story scene type and every choice | 0 errors in 6 games |
| `watch.js` | All-computer game with the story on auto-play, to the end | 0 errors |
| Playwright screenshots | Desktop and phone, including the 3D diorama with fog, crosses, pawns and camp | Checked visually |

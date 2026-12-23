# shipwreck-isle: what is in, what is missing (made by scripts/coverage.py)

### The base game (2012, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Event cards with a book sign | 39 | 39 | in | PHOTO |
| Event cards with an adventure sign | 34 | 34 | in | PHOTO |
| Wreckage cards | 3 | 3 | in | PHOTO |
| Adventure cards: build | 30 | 30 | in | LIST |
| Adventure cards: gather | 30 | 30 | in | LIST |
| Adventure cards: explore | 30 | 30 | in | LIST |
| Mystery cards: treasures | 26 | 26 | in | LIST |
| Mystery cards: traps | 13 | 13 | in | LIST |
| Mystery cards: creatures | 13 | 13 | in | LIST |
| Animal cards | 16 | 16 | in | PHOTO |
| Starting item cards | 8 | 8 | in | PHOTO |
| Invention cards: starting | 9 | 9 | in | PHOTO |
| Invention cards: random | 17 | 17 | in | PHOTO |
| Invention cards: own invention of a castaway | 4 | 4 | in | PHOTO |
| Inventions printed on the six scenario sheets | 12 | 12 | in | PHOTO |
| Island tiles, with the volcano side of one | 11 | 11 | in | PHOTO |
| Island spaces on the board | 10 | 10 | in | BOOK |
| Finds with a fixed effect | 18 | 18 | in | BOOK |
| Finds whose effect the scenario gives | 4 | 4 | in | PHOTO |
| Castaway sheets | 4 | 4 | in | PHOTO |
| Friday and the dog | 2 | 2 | in | PHOTO |
| Action dice | 9 | 9 | in | PHOTO |
| Weather dice | 3 | 3 | in | PHOTO |
| Scenarios (without the licensed one) | 6 | 6 | in | PHOTO |
| Card for tidying the camp with four castaways | 1 | 1 | in | PHOTO |
| Special wound marks: head, arm, belly, leg | 4 | 4 | in | BOOK |
| Weather marks, one of each kind | 3 | 3 | in | BOOK |
| Adventure marks, one for each job | 3 | 3 | in | BOOK |
| Scenario sheet 7, a licensed film story | 1 | 0 | ours: Not built: the sheet belongs to a film licence. Its rules are known; a version with our own giant beast could be made if the owner wants it. | PHOTO |
| Two portrait sides of each castaway sheet | 8 | 4 | ours: The two sides play the same. We show one portrait for each castaway. | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: 9 starting and 5 random inventions, own inventions beside their castaway |  | in | logic-test.js A7 |
| Set-up: event deck, half of the rounds from each pile |  | in | logic-test.js A10 |
| Set-up: 2 starting items of 8, two uses each |  | in | logic-test.js A9 |
| Set-up: food crates on the right threat space |  | in | logic-test.js A11 |
| Set-up: camp tile on the left end of the middle row, the other tiles in one pile |  | in | logic-test.js A5, PB43 |
| Six phases in order; no event in the first round |  | in | logic-test.js B1 |
| Event: icon first, then the effect, then the card goes to the threat row |  | in | logic-test.js B2, B3, B4 |
| Event: a card pushed off the row strikes |  | in | logic-test.js B6 |
| Event: adventure or mystery card from the deck: lower half, then draw again |  | in | logic-test.js B7 |
| Event: what cannot be paid hurts everyone |  | in | logic-test.js PB11 |
| Fights in the event phase hurt the first player only |  | in | logic-test.js B2 |
| Morale: gain or lose determination, choice at the top |  | in | logic-test.js C1 to C7 |
| Production of the camp tile, with +1 marks |  | in | logic-test.js D1, PB31 |
| Production: shortcut, its source is used for the day |  | in | logic-test.js D5, PB32 |
| Production halved: half of the total, our choice |  | in | logic-test.js PB30 |
| Two pawns each, all must be used; helpers cannot lead |  | in | logic-test.js E1, E11 |
| One pawn throws three dice, two are sure |  | in | logic-test.js E5, M1 |
| Far places: 1 more pawn for each place crossed, no limit |  | in | logic-test.js E6, E7, E9 |
| Things needed for a job must be there when planning |  | in | logic-test.js E13, E14 |
| Items gained in a round work from the next |  | in | logic-test.js F5, F6, I15 |
| Marks on an action space count for the first job of that kind |  | in | logic-test.js PB15 |
| Marks that come during the work count from the next round |  | in | logic-test.js PB16 |
| Slow and danger marks on a place, also on the camp |  | in | logic-test.js H8, PB44 |
| One mark of each kind on a space |  | in | logic-test.js PB14 |
| Order: threat, hunt, build, gather, explore, tidy, rest |  | in | logic-test.js F1 |
| Who leads the job takes gain and harm |  | in | logic-test.js PB10 |
| Threat jobs and wreckage with 1 or 2 pawns |  | in | logic-test.js G1 to G7 |
| Hunt and combat, step by step |  | in | logic-test.js H1 to H7 |
| Temporary weapon helpers, also against the animals die |  | in | logic-test.js PB29 |
| Shelter, roof, palisade, weapon: cost by number of players |  | in | logic-test.js I1 to I9 |
| Roof and palisade need a shelter, also when a card gives them |  | in | logic-test.js I4, PB13 |
| Inventions: land, items, resources; an item lost loses its effect |  | in | logic-test.js I10 to I35, PB53 |
| Gather: +1 marks, sack and basket |  | in | logic-test.js J1 to J6, I27, I28 |
| Explore: land, animal, totem, finds in this order |  | in | logic-test.js K1 to K6, H9 |
| Mystery cards: search until a wanted kind comes; stop after any card |  | in | logic-test.js PB3, PB4 |
| Treasures arrive at the end of the actions; trapdoor |  | in | logic-test.js PB5, PB6 |
| Night in the wild: own food, own finds, no weather, back at dawn |  | in | logic-test.js PB17, PB18, PB19 |
| Tidy the camp; the choice with four castaways |  | in | logic-test.js L1, L2 |
| Rest |  | in | logic-test.js L4 |
| Weather: heating, clouds over the roof, animals, storm |  | in | logic-test.js N1 to N18 |
| Night: eat, heal, move, shelter, food spoils, next first player |  | in | logic-test.js O1 to O18 |
| Moving the camp: halves rounded up, natural shelter lost, marks move |  | in | logic-test.js O7, O8, O9, O10 |
| What cannot be paid is wounds; whoever can pay must pay |  | in | logic-test.js P4, PB12, PB49 |
| Discarding invention cards: we choose from the board, back into the deck |  | in | logic-test.js PB8, PB9 |
| The castaways and their 16 skills |  | in | logic-test.js P5 to P16, PB55 |
| One castaway for each strong treasure in a round |  | in | logic-test.js PB7, PB28 |
| Two players: Friday joins; the soldier is only advised against |  | in | logic-test.js A14, A16 |
| Friday: own pawn, no event or weather harm, 1 wound for an adventure, rerolls, mystery cards, rest |  | in | logic-test.js Q1 to Q9, PB20, PB21, PB22, PB23 |
| Solo: Friday and the dog, morale +1 each morning, cost of two players, always first |  | in | logic-test.js A13, A17, C8, O17 |
| Three and four players without helpers |  | in | logic-test.js A15 |
| Easier and harder game by the book |  | in | logic-test.js A15 marooned, A15 hexed |
| Variant: random wreckage card |  | in | logic-test.js PB57 |
| Scenario 1: pile stage by stage, win on days 10 to 12 at once |  | in | logic-test.js V1 to V8, PB36, PB37 |
| Scenario 2: fog, five crosses to the end of the round, totems |  | in | logic-test.js V9 to V20, V14 |
| Scenario 3: rescue, storm on the book sign, four totems |  | in | logic-test.js V21 to V28, PB38 |
| Scenario 4: lava, ash, shrines, new lands, boat |  | in | logic-test.js W1 to W23, PB39 |
| Scenario 5: villages, fort, raids |  | in | logic-test.js Y1 to Y26, PB40 |
| Scenario 6: nine inventions, children, bad crops, wasteland, reclaim |  | in | logic-test.js V29 to V40, V35, PB41, PB42 |
| Points of the scenario sheets |  | in | logic-test.js PB58 |
| Finds, items, skills and treasures can be used at almost any time, also to meet a sudden demand |  | in | logic-test.js PB60, P15, R4, R5 |
| Jobs of one kind are done in the order we like |  | in | logic-test.js PB61 |
| Saving 1 wood (carpenter) when planning or when the job is resolved |  | in | logic-test.js P5, PB62 |

### The Survey Ship (2013, on by default (mornings, Missionary); crew helpers off, they make it easier; campaign not finished, not offered): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Morning cards for every island | 14 | 14 | in | PHOTO |
| Mystery tokens | 6 | 6 | in | BOOK |
| Crew cards | 5 | 5 | in | PHOTO |
| The Missionary, a castaway for every island | 1 | 1 | in | PHOTO |
| Sack and basket tokens | 2 | 2 | in: our board shows who uses them without a token | BOOK |
| The Naturalist, castaway of the campaign (2 sides) | 1 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Morning cards of the Naturalist | 6 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Plant cards | 7 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Cages, chests and red numbers | 13 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | BOOK |
| Ship board (2 sides) and 6 part tiles | 7 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Barrels, big trees, oars and protection tokens | 16 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | BOOK |
| Tools of the sea that turn into threats | 6 | 0 | missing: threat sides read, the building costs of the tool sides are not in the open pictures | PHOTO |
| Risk cards at sea | 3 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Encounters at sea (11 kinds) | 16 | 0 | missing: the 11 kinds are known, how many of each is not public | PHOTO |
| Islets, turn token, ship pawn, six-sided die | 6 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | BOOK |
| Tribe table | 1 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Disease cards | 5 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Beach cards (4 pairs and 1) | 9 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Cabin board | 1 | 0 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows | PHOTO |
| Linked scenarios | 5 | 0 | missing: the winning conditions stand on a page of the campaign book that no public source shows; searched the rule book, open pictures and two web searches on 22 Dec 2026 | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| A morning card with a ? puts a surprise on a job | adds: Fourteen more cards; some put a mystery token on Explore, on Gather or on a land instead | in | logic-test.js X1-1 to 11, 14, 15 |
| After a job, only the surprise die brings a card | adds: A mystery token there: after the job, whatever its result, one mystery card of that kind | in | logic-test.js X1-12, 13 |
| Friday and the dog are the helpers | adds: Up to 2 / 1 / 0 crew cards for easy / standard / hard; they do not count as players | in | logic-test.js X1-20 to 25 |
| Four castaways to choose from | adds: A fifth, the Missionary; his first morale mark raises morale; not advised alone | in | logic-test.js X1-30 |
| Food spoils at night | exception: The Missionary may keep all food fresh for one night (2 determination) | in | logic-test.js X1-31 |
| Determination cannot be shared | exception: The Missionary (1 determination) lets one castaway give any number to another | in | logic-test.js X1-32 |
| A threat card is dealt with by a job | exception: The Missionary (3 determination) discards one without its action or effect | in | logic-test.js X1-33 |
| A ? on the die brings an adventure card | exception: The Missionary (2 determination) stops it before the card is drawn | in | logic-test.js X1-34 |
| Work far away needs 1 pawn more for each land walked over | exception: The Horse makes every land count as next to the camp | in | logic-test.js X1-21 |
| One scenario is one game | adds: Five scenarios in a row, same castaways, a lost one is played again | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Who plays | adds: The Naturalist always plays too: 1 pawn, eats, sleeps, collects; not counted for costs or for the number of players | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| How we win | replaces: Goal of each of the five scenarios | not public: the winning conditions stand on a page of the campaign book that no public source shows; searched the rule book, open pictures and two web searches on 22 Dec 2026 |  |
| A win is a win | adds: Knowledge points for plants, beasts, sets and fossils; bonus table for the next scenario; 0 to 15 points end the campaign | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 1: jobs | adds: Catch rare beasts, gather fossils, find plants, place chests; a book card fills a set when all three kinds of source are under chests | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 1: a beast lair on new land | adds: The hunting card as always, and a rare beast on the land | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 2: set-up | replaces: Goes on from the end of scenario 1: a storm takes roof, palisade, tokens, treasures and half of the tools, then the ship comes and heals | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 2: jobs | adds: Six ship parts, small or best repair; barrels, big trees, searching for beasts | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 3: the island | replaces: No island: 12 sea places, a ship that sails 1 place each night in the direction it looks | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 3: the jobs | replaces: Only Tidy and Rest stay as they are; hunt, build, gather and explore are replaced by jobs of the ship | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 3: weather | replaces: Two ship dice a day damage two of six parts; damage beyond the last space sinks the ship | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 3: fighting | replaces: Three wound dice minus the weapon, then the weapon drops by 1 | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 3: food spoils | removes: Nothing spoils at sea | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 4: a day | adds: Tribes move each morning; ideas can be bought; at night the camp moves, we trade, give gifts and the tribes react | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 4: the animal die | replaces: Lowers the mood of one tribe instead of hurting us | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 5: weather | replaces: A six-sided die with six troubles; a herb stops it | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 5: morning cards | adds: A disease works at once and another card is drawn | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Scenario 5: the finds of the campaign | replaces: Lose their worth and must be healed, restored or fed again by the Naturalist | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Campaign only in a row | adds: Each scenario alone, with a table of set-up values for easy, normal and hard | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |
| Together with the Driftwood Box | combination: The trait of the Moaner cannot be used in this campaign | missing: not built: the campaign can only be played with the goals of its five scenarios, and those stand on a page no public source shows |  |

### The Whispering Dark (2019, not finished yet, not offered): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Castaways as cards, with a helper side | 9 | 0 | missing | BOOK |
| Surprise cards | 60 | 0 | missing | BOOK |
| Madness cards | 27 | 0 | missing | BOOK |
| Morning cards of the horror mode | 48 | 0 | missing | BOOK |
| Morning cards of the campaign | 34 | 0 | missing | BOOK |
| Mystery cards (curse, spell, magic beast, clue) | 24 | 0 | missing | BOOK |
| Cultist cards | 10 | 0 | missing | BOOK |
| Condition cards | 8 | 0 | missing | BOOK |
| Equipment cards | 17 | 0 | missing | BOOK |
| Wreck cards | 3 | 0 | missing | BOOK |
| Native cards | 2 | 0 | missing | BOOK |
| Local guide (2 sides) | 1 | 0 | missing | BOOK |
| New ideas | 3 | 0 | missing | BOOK |
| Lair cards | 5 | 0 | missing | BOOK |
| Convict cards | 9 | 0 | missing | BOOK |
| New lands (2 sides) | 10 | 0 | missing | BOOK |
| Die stickers | 5 | 0 | missing | BOOK |
| Tokens: madness, breakdown, delusion, stone, danger, determination, torch, amulet, paint, numbers, finds | 70 | 0 | missing | BOOK |
| Linked scenarios of the campaign | 5 | 0 | missing | BOOK |
| Single scenarios | 2 | 0 | missing | BOOK |
| Diary of the campaign | 1 | 0 | missing | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Together with other expansions | combination: The book advises against it | missing |  |
| Life | adds: Sanity beside it, with its own track; its mark brings a breakdown at night | missing |  |
| If anyone dies, all lose | replaces: Go on with one of the helpers; the game is lost only when no helper is left; a death costs 2 morale | missing |  |
| Losing all sanity | adds: The three madness cards of that castaway go into the surprise piles for good | missing |  |
| Night | adds: A breakdown takes 2 resources or tokens before supper, else everyone loses sanity | missing |  |
| Weapon | adds: A second, magic weapon; magic fights cost sanity instead of life | missing |  |
| The hunting grounds | adds: Cultists hide among the beasts; 3 pawns may scout: draw 2, choose 1 | missing |  |
| Food, wood and fur | adds: Stone: from mountains in the horror mode, a building material | missing |  |
| Three kinds of mystery cards | adds: Seven kinds | missing |  |
| Wound dice | adds: One side costs 1 sanity; white paint stops it; one side of the animal die is a magic beast | missing |  |
| Fish and birds give food | exception: In the campaign only after we have learned to set traps for them | missing |  |
| A surprise pile with a madness token | adds: Whoever takes that job loses 1 sanity, dice or not | missing |  |
| A castaway with a delusion token | adds: Loses sanity faster: each loss counts more | missing |  |
| Conditions | adds: At most one card each, with a lasting harm | missing |  |
| No morning card on day 1 | replaces: In the campaign there is one, but not in its first scenario | missing |  |
| Friday comes with 1 or 2 castaways | replaces: The local guide with 1, 2 or 3; alone he comes back after 2 days | missing |  |
| One scenario is one game | adds: Five scenarios; life, sanity, things and levels are carried over; a new event pile each time | missing |  |
| The morning pile | replaces: Horror mode: half of the days (rounded up) from the book cards and half from the others, all new cards | missing |  |
| The surprise cards of the base box | removes: Not used in campaign and horror mode | missing |  |

### The Driftwood Box (2020, on by default; the one crew member and the hunting dog off, they make it easier): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| More finds (two sets) | 13 | 13 | in | PHOTO |
| More animals | 7 | 7 | in | PHOTO |
| Stories on the hunt | 14 | 14 | in | PHOTO |
| More morning cards | 7 | 7 | in | PHOTO |
| More mystery cards | 12 | 12 | in | PHOTO |
| Hunting dog | 1 | 1 | in | PHOTO |
| Crew cards, choose one | 6 | 6 | in | PHOTO |
| Beach search cards | 9 | 9 | in | PHOTO |
| Traits | 10 | 10 | in | PHOTO |
| Secret traits | 9 | 9 | in | PHOTO |
| Glass ideas | 9 | 9 | in | PHOTO |
| Herb garden and pen | 2 | 2 | in | PHOTO |
| Shelter upgrades | 4 | 4 | in | PHOTO |
| Spyglasses to break | 3 | 3 | in | BOOK |
| Volcano trail | 1 | 1 | in | BOOK |
| The Gamer, a castaway | 1 | 1 | in | PHOTO |
| The Sailor, a castaway | 1 | 1 | in | PHOTO |
| Scenarios | 5 | 5 | in | PHOTO |
| Blank cards to write on | 9 | 0 | ours: no rules; a computer game has nothing to write on | BOOK |
| Coloured food pieces | 16 | 0 | ours: only another look: both kinds count as food | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The piles of the base box | adds: Each part of the box can be mixed in alone or together with the others | in | logic-test.js X3-2, 3 |
| A game without the box | exception: Nothing of it is in any pile | in | logic-test.js X3-1 |
| A hunt meets an animal | adds: A story can lie between the animals; whoever hunts does what it says | in | logic-test.js X3-20 to 33 |
| Cards that ask for an animal | exception: Skip the stories and take the next animal | in | logic-test.js X3-35 |
| A story that takes from empty hunting grounds | exception: Takes from the animal pile instead | in | logic-test.js X3-34 |
| Hunted animals have the printed strength | exception: After the Dancing Beast each hunted animal is 1 stronger to the end | in | logic-test.js X3-31 |
| Animals: a line under the numbers | adds: Shell, candles, eggs, last of its kind, sickness, treasure | in | logic-test.js X3-11 to 16 |
| Rest and Tidy are open every day | exception: Noisy birds close Tidy for a day, maggots close Rest for the days after | in | logic-test.js X3-40, 60 |
| A skill can be used once a day | exception: Weak legs switch off 2 or 3 skills of each castaway for a day | in | logic-test.js X3-41 |
| Camp wood can be used at once | exception: Soaked wood: only after the work | in | logic-test.js X3-44 |
| A trap must be faced | exception: The oil lamp stops one, two times | in | logic-test.js X3-51 |
| Special jobs come from the scenario | adds: The chart marks the next new land: one exploring job there, up to 3 treasures, one try | in | logic-test.js X3-52, 53 |
| The dice decide | exception: Bandage: the wound does not count. Grog: the job succeeds, without 2 determination | in | logic-test.js X3-70, 82 |
| Totems are printed on lands | exception: The tiny totem with the Shovel counts as one more next to the camp | in | logic-test.js X3-80, 81 |
| The roof stays | exception: The old sail lifts it by 2 for one day | in | logic-test.js X3-74 |
| The dog helps hunt and explore | replaces: The hunting dog only hunts: weapon +1 and 1 wound less; use only one of the dogs | in | logic-test.js X3-137 |
| Helpers | adds: One crew card, whatever the number of players; Artist and Old Cook work like Friday but need a shelter | in | logic-test.js X3-130 to 132, 136 |
| A starting item has 2 uses | exception: 4 with the Quartermaster | in | logic-test.js X3-135 |
| The hunting grounds lie face down | exception: Face up with the Tribesman | in | logic-test.js X3-138 |
| Healing never changes morale | exception: With the Sawbones healing over a mark gives morale +1 | in | logic-test.js X3-134 |
| Gathering gives what the source shows | adds: On the beach (land 8) once a day a beach card instead | in | logic-test.js X3-120 to 122 |
| All castaways follow the same rules | adds: One trait each at random: something harder and something easier | in | logic-test.js X3-150 to 161 |
| Everything is open | adds: One secret trait each, shown only when it is over; may be used together with traits | in | logic-test.js X3-170 to 178 |
| Set-up: 9 fixed ideas and 5 drawn | replaces: Glass is a tenth fixed idea, the other eight go into the pile before 5 are drawn | in | logic-test.js X3-100, 101 |
| Glass spear | exception: Weapon +3; the first loss of exactly 1 weapon turns it back to an idea and costs 3 instead | in | logic-test.js X3-104 |
| Herbs and birds | adds: After gathering on plains a herb garden heals 1 every third morning; birds may go into the pen: with two, 1 food each morning | in | logic-test.js X3-115, 116 |
| A shelter is a shelter | adds: One upgrade by the land of the camp, a build job; lost when the camp moves to another kind of land | in | logic-test.js X3-110 to 112 |
| Determination comes from work and rest | adds: A spyglass, once each: 5 determination | in | logic-test.js X3-126 |
| The smoking mountain: the crater is closed | exception: On days 1 to 3 once a day an exploring job up the volcano, three rewards, each once | in | logic-test.js X3-125 |
| Scenario: The Cage Thieves | adds: 3 hurt animals, cages, river closed, gathering takes 1 more pawn, own totems, finds, tools and weather | in | logic-test.js X3-180 to 193 |
| Scenario: Yesterday and Today | adds: Odd days in the past, even days in the present: other plants, finds and book card; poison; the cure | in | logic-test.js X3-194 to 202 |
| Scenario: The Clock and the Crocodile | adds: 6 days, no skills, a gather job gives 2, luring, spears, the spell, one random totem each | in | logic-test.js X3-203 to 214 |
| Scenario: The Old Captain’s Chart | adds: Digging, 32 cards of finds, 8 letters over several games, animals attack instead of being hunted, gold to leave | in | logic-test.js X3-220 to 232 |
| Scenario: The Missing Surgeon | adds: Five old camps, a story of 30 pages and 16 endings, rain hurts people, ideas must be thought up | in | logic-test.js X3-240 to 278 |

### The Thick Logbook (2024, not public, not offered): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Stories of the book | 0 | 0 | not public: a book of scenarios sold on its own; no public rule text or card list found, only shop texts; not taken from scans | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The base rules | adds: Not public which of them the book changes | not public: searched on 22 Dec 2026: shop pages and announcements only |  |

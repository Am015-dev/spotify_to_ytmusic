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

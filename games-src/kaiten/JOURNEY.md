# Kaiten Kitchen: the journey "Who Took the Bite?"

Words `journey-story.json` · stops `campaign.json` · map and my restaurant `game/src/place.js` · people and things `game/src/figures.js` · hooks `game/src/ui9.js`

**The question:** I open a restaurant with one stool and put my first dish on the town's belt. It comes back with one bite gone and a note: "Nearly." Nearly what, and who says so?
**The truth:** old Mr Ume at the top of the hill wrote "Nearly cried. Please come up." Suzu's parsley knife in the tunnel cuts all paper after the first word. One bite, because he is 84
and the belt is fast. For forty years the whole town was ashamed of the kindest thing anybody wrote about it, and cooked better and better because of it.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| Mina (you) | to know who wrote it | takes everything personally | short questions |
| Pip (the funny one) | to eat one of everything | says what he thinks | only about food |
| Auntie Suzu | the belt to run | never admits a mistake | "It saves on ..." |
| Kofi | to be on time | never waits for the end of a sentence | in headlines |
| Odile | respect, and a word from Taro | proud | "dear" |
| Taro (changes) | to be left alone, he thinks | counts instead of talking | numbers; at the end a speech |
| Mr Ume | company | slow with the ends of his sentences | with a pause in the wrong place |

## Laid out early, paid back late
Everything on paper arrives cut after the first words: Suzu's list "Three" (2), Kofi's paper "Mayor falls" (3), Taro's card "Never" (9), the Golden Plate's "Eat" (15).
The table that is laid every night (12) is Mr Ume's: he is always too slow to arrive before closing.
Twist 1, stop 10: everybody in town has the same note. Twist 2, stop 16: every note is only a beginning, and the knife is Suzu's.

## Regions
1 Lantern Street, late sun · 2 The Harbour, sunset · 3 The Night Market · 4 The Hill, first light. The road is the belt. My restaurant stands at its start and gets one thing per stop won.

## The stops
Win rates in %, 200 games per stop and level (300 give the same within 3), `node game/campsim.js 200`. The player is a sensible beginner: a good pick in 7 of 10 turns, a quick greedy one in the other 3.
| Stop | Title | Rival | The one new thing | My restaurant gets | Easy | Medium | Hard |
|---|---|---|---|---|---|---|---|
| 1 | The First Suspect | Pip | Take one plate, pass the rest on. Three rounds. | A crate: your second seat | 96 | 85 | 72 |
| 2 | A List of Three | Auntie Suzu | Three Fish Slices make 10 points. One or two make nothing. | A curtain for your door | 95 | 83 | 61 |
| 3 | Mayor Falls | Kofi, 3 at the table | The roll race: most roll icons score 6, second most 3. | The old bus bell | 97 | 80 | 66 |
| 4 | Angry Ice Cream | Pip | Fire Paste triples the next nigiri you put on it. | A red lantern | 89 | 81 | 68 |
| 5 boss | Race Day | Kofi | Today the roll race pays 10 and 5, for everybody. | A bus bench | 86 | 70 | 58 |
| 6 | The Duty of Dessert | Odile, 3 at the table | At the end the most Custard Cups score 6, the fewest lose 6. | A cake stand | 93 | 79 | 70 |
| 7 | Low Tide | Kofi, 3 at the table | In round 2 the hands go the other way. | A net with glass floats | 87 | 76 | 66 |
| 8 | The Man Who Counts | Taro | No extras: you, Taro and a clean belt. | An abacus | 89 | 72 | 60 |
| 9 | Kindly Tell That Man | Odile, 4 at the table | Four at the table, eight plates each. | Lamps from the quay | 80 | 71 | 51 |
| 10 boss | Double Dessert | Odile | Today the most Custard Cups score 12, for everybody. | A cake counter | 78 | 67 | 49 |
| 11 | Better Notes | Kofi, 3 at the table | Kofi goes for every roll. Decide whether to race him. | A string of flags | 81 | 64 | 45 |
| 12 | The Empty Table | Odile | You both also serve a third table. It counts for rolls and custard. | A table with a cloth | 77 | 60 | 50 |
| 13 | Five at One Table | Taro, 5 at the table | Five at the table, seven plates each. A hand comes back once. | A longer belt | 76 | 59 | 46 |
| 14 | It Saves on Scissors | Auntie Suzu | Twin Sticks: on a later turn, take two plates at once. | A good teapot | 71 | 59 | 43 |
| 15 boss | The Golden Plate | Taro | Taro plays better than anybody so far. | The Golden Plate | 69 | 55 | 37 |
| 16 | Half a Hat | Auntie Suzu, 4 at the table | The knife takes one plate off every hand: seven each. | A pot of parsley | 68 | 53 | 45 |
| 17 | The Rest of Never | Odile, 3 at the table | Two rivals who both go for the custard. | A flower box | 66 | 52 | 41 |
| 18 | Uphill in Reverse | Kofi, 4 at the table | All day the hands go the other way. | A bus lamp | 67 | 50 | 42 |
| 19 | One Seat | Taro, 4 at the table | All three play their best game yet. | A proper roof | 62 | 47 | 37 |
| 20 boss | The Counter | Mr Ume | Here the Sun Nigiri counts 4, for everybody. | A name over your door | 61 | 41 | 28 |

Printed rules: 2 to 5 diners, hands the other way in round 2 (7), the third table (12). Own rules, for everybody at the table: rolls 10 and 5 (5), custard 12 (10), one plate fewer (16),
the other way all day (18), Sun Nigiri 4 (20). Nobody starts ahead. The level only changes how often a rival picks well (`setup.skill`: -1 any plate, 0 greedy, 1 good, 2 looks ahead).
No market: the gifts are the reward. After two losses the stop offers an easier game. Old saves: the ids c1 to c15 are the same, so place, chopsticks and prizes stay; five stops are new behind them.

## Extra sets
x1 (Dipping Bowls) is not in the journey. It could come in after stop 16 (the second twist), as a new bowl on the belt.

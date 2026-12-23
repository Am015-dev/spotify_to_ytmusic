# Rampart & Vine: the journey "The Lamp of Vinemoor"

Words `journey-story.json`, stops `campaign.json`, map `game/src/place.js`, wiring `game/src/camp.js`, simulation `campsim.js`.

## The question
**Every night a lamp burns in the empty tower. Who lights it, and who is it for?** Tamsin says nobody lives there. Everybody else tells me something different.

**The truth.** Forty years ago the surveyor read the map and called: the river is coming, everybody out by morning. All Vinemoor left in one night, in the middle
of breakfast. No water ever came: she had held the map upside down. The surveyor is Old Tamsin, my own guide. The man I took for the thief, the Sable Baron,
stayed. He kept every deed in a box so that nobody could sell the valley, wrote to her once a year ("It was upside down. Come home.") and lit the lamp so that she
would find the way. The letters never arrived: Hob has been sitting on the box all this time.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| Garnet (you) | a home, and the answer | asks too much, too loud | short questions |
| Old Tamsin | to put it right without saying what she did | cannot admit a mistake | in rules: "Turn it until it fits" |
| Hob the Carter (the funny one) | land for his carts | never delivers anything | measures all things in carts |
| Isolde, the Baron's envoy (changes) | every list ticked off | has never sat down with anyone | in lists: "One. Two." At the end she loses count and likes it |
| The Sable Baron | the surveyor back | must have the last word, in writing | as if every sentence were a letter |

With them: Wren (walls), Mabry (slept through the night everybody left), Brother Quill (three words at a time), Ferro (the river), Dulcie (forty unpaid breakfasts),
Reeve Ostrand (the toll book), Corvin (the steward who wants to sell the valley, and his raven).

Laid out early, paid back late: the map she holds the wrong way up in the opening (stop 13), Hob's box (stop 15), "turn it until it fits" (the rule of stop 13: no turning),
the lamp oil (stops 9, 11), Mabry asleep in the field like every farmer (stops 3, 16).
Twist 1, stop 8: nobody was driven out, they ran from a flood that never came. Twist 2, stop 13: it was Tamsin who called it.

## The place
The valley is laid out of the game's own tiles. At first only the first fence lies there; every stop won lays its piece of the valley and the people move in.
Laptop left to right, phone bottom to top. My piece is Garnet as a wooden stand-up figure. All figures are cut out of the existing portraits.

## The stops
Sixteen real games on the published rules. "Own rule" holds for everybody and is said on the card. Rivals differ by how well they play, nobody starts ahead.
"Bag" = tiles in the whole game, so a stop takes 10 to 25 minutes.

| Stop | Id | Title | Rival | Sets | Bag | The one new thing | Rival's way |
|---|---|---|---|---|---|---|---|
| **1 The Empty Fields** | | | | | | | |
| 1 | c1 | The First Fence | Hob | base | 36 | lay and claim (own rule: no farmers yet) | careless |
| 2 | c2 | Walls of Clay | Wren | base | 40 | banners (no farmers yet) | towns |
| 3 | c3 | The Long Field | Mabry | base | 44 | farmers | fields |
| 4 boss | c4 | The Quiet Brother | Quill | base, abbots | 50 | the abbot and the gardens | priories and gardens |
| **2 The Riverlands** | | | | | | | |
| 5 | c5 | The Ferry | Ferro | + river | 50 | the river | roads |
| 6 | n1 | A Full Boat | Ferro and Hob | river, abbots | 54 | three at the table | |
| 7 | c6 | Forty Breakfasts | Dulcie | taverns | 56 | taverns and basilicas (own rule: no champion yet) | taverns and big towns |
| 8 boss | c7 | The Toll Bridge | Ostrand | river, taverns | 64 | the champion counts as two | spoils my roads and towns |
| **3 The Market Road** | | | | | | | |
| 9 | n2 | Market Morning | Wren | merchants | 60 | goods (own rule: no mason, no hog yet) | towns with goods |
| 10 | n3 | Hog and Mason | Mabry | merchants | 60 | the mason and the hog | fields |
| 11 | c8 | The Envoy's List | Isolde | base, abbots | 56 | own rule: the next tile lies open for both | exact |
| 12 boss | c9 | The Auction | Corvin | taverns, merchants | 68 | he closes towns for the goods, also mine | goods |
| **4 The Dark Hill** | | | | | | | |
| 13 | n4 | Upside Down | Tamsin | base, abbots | 50 | own rule: no tile may be turned | exact |
| 14 | n5 | Four Chairs | Dulcie, Ferro, Wren | river, taverns | 64 | four at the table | |
| 15 | n6 | Forty Letters | Hob and Isolde | all | 72 | every set at once | |
| 16 boss | c10 | The Lamp | The Baron | all | 84 | he scores last: count his farmers | lies in the fields |

Old saves: the ten old chapters keep their ids and their place in the order, so everything won stays won. New stops that lie before the last chapter somebody had won count as walked.

## What grows
The valley itself: tiles, houses, vines and neighbours at every stop won. Prizes as before (tables, tile backs). No market: with nothing to buy but numbers it would be a list.

## Win rates
`node campsim.js 120 all medium beginner` (also easy, hard; player `normal` = a practised player). 120 to 200 games a cell, so a cell is right within about 4 points.
The beginner takes the good plan every second turn, otherwise one of the eight best looking places, and never thinks of farmers by himself. No errors, no stuck game.
A rival's strength is a number from 0 to 200 (`opponent.skill` in `campaign.json`: Easy, Medium, Hard): how often he plays a turn well. "Easier game" after two losses takes 25 off.

| Stop | Easy | Medium | Hard | Practised player, Medium |
|---|---|---|---|---|
| 1 The First Fence | 84 % | 80 % | 59 % | 98 % |
| 2 Walls of Clay | 95 % | 83 % | 73 % | 97 % |
| 3 The Long Field | 98 % | 75 % | 55 % | 98 % |
| 4 The Quiet Brother | 92 % | 72 % | 56 % | 98 % |
| 5 The Ferry | 88 % | 77 % | 56 % | 99 % |
| 6 A Full Boat | 87 % | 74 % | 57 % | 96 % |
| 7 Forty Breakfasts | 79 % | 68 % | 48 % | 98 % |
| 8 The Toll Bridge | 82 % | 62 % | 46 % | 99 % |
| 9 Market Morning | 76 % | 65 % | 44 % | 94 % |
| 10 Hog and Mason | 74 % | 63 % | 41 % | 94 % |
| 11 The Envoy's List | 78 % | 58 % | 40 % | 92 % |
| 12 The Auction | 69 % | 55 % | 43 % | 94 % |
| 13 Upside Down | 61 % | 48 % | 35 % | 89 % |
| 14 Four Chairs | 63 % | 48 % | 32 % | 92 % |
| 15 Forty Letters | 63 % | 44 % | 28 % | 90 % |
| 16 The Lamp | 55 % | 38 % | 23 % | 88 % |

The last column was measured before stop 12 got a little gentler. A practised player wins nearly always on Medium and belongs on Hard.

## Where the extras could come in (a note only, the journey stays as it is)
Taverns, merchants, abbots and the first river are in it already. The others, by the one new thing they teach and the person they fit:

| Stop | Extra | Why there |
|---|---|---|
| 3 The Long Field | field signs, crop signs, hills and flocks | fields are the lesson; Mabry has sheep |
| 4 The Quiet Brother | shrines, great abbeys, famous abbeys, city festival | a second kind of priory for Quill |
| 5 The Ferry, 6 A Full Boat | ferries, second and third river, tunnels | Ferro's water and roads |
| 7 Forty Breakfasts | fruit trees, gifts | something to bring to Dulcie's table |
| 8 The Toll Bridge | robbers, bridges and keeps, crown and outlaw | Ostrand counts roads and towns |
| 9 Market Morning | the market city, the fair and the sling, the circus | a market day needs a fair |
| 10 Hog and Mason | granaries and carts, houses, gold | building work |
| 11 The Envoy's List | royal messages, lookouts, wind roses | lists and orders |
| 12 The Auction | the bazaar, wagers | bidding and betting with Corvin |
| 13 Upside Down | mage and witch, gliders, sprite and gate | the world stands on its head |
| 14 Four Chairs | the wheel of luck, risings | more fun with four at the table |
| 15 Forty Letters | the school, the walled capital | big shared places late in the valley |
| 16 The Lamp | the wyrm, towers and prisoners, the fever, sieges | the last danger before the lamp |

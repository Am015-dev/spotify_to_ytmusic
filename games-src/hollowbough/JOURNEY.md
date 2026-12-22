# Hollowbough: the journey "The Missing City"

Words `journey-story.json`, stops `campaign.json`, rivals and own rules `game/src/journey-rules.js`, simulation `game/campsim.js`.

## The question
**I fell asleep in a city of forty houses. I woke up in an empty meadow. Who took the city?** Everybody in the valley looks guilty, and nobody wants to talk about it.

**The truth.** Everybody took it, and they did it for me. I am a dormouse: I sleep all winter, and a dormouse that gets cold does not wake up at all. The winter was
sixty-one nights of ice and the wood ran out. So all forty animals moved into one room of the great tree, put my bed beside the only stove and burned the city, house by house.
They agreed that I must never know. I said it myself in my first sentence: "What a night! Warm as toast."

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the dormouse (changes) | my city back | sleep through everything that matters | bright and curious, falls asleep in mid-sentence; at the end stays awake a whole winter |
| Bramble, hedgehog (the funny one) | to be liked | cannot keep a secret or leave a doorknob alone | denies first, then tells |
| Thistle the Regent, hare | order | decides for others and never says why | "We"; at stop 15 the first "I", in the ending the first "please" |
| Old Grimbeard, badger | peace and quiet | tells nobody that he cares | three words at a time, "Off my hill." |
| Hazel, squirrel, carries the post | everybody to be happy | runs away when it gets awkward | fast, "Must run!"; at stop 14 stays for the first time |

With them: Fern, rabbit (speaks in numbers, does not do why), Quill, porcupine (keeps the book, only writes what is true). The animals are those of the painted portraits.

Laid out early, paid back late: "warm as toast" (opening, r4, ending) · the doorknob, black on one side (1, r3) · "ash. In the grass!" (1, 8) · the last door (4) ·
the page stuck with jam (5, 12) · carts in full, out empty (5, 8) · "not enough" (7, r4) · sixty-one nights (9, r4) · the snoring (10, 11, ending) · my own birthday (r5).
Twist 1, stop 8: there was no thief, all of them burned the city together. Twist 2, stop 12: they burned it to keep me alive.
What it changes: from stop 13 I no longer look for a city, I build one that holds, so that nobody has to burn a house for anybody.

## The stops
Sixteen whole games on the published rules (15 to 25 minutes each). Own rules hold for everybody and are said on the card. No seat starts ahead. Rivals differ only in how well
they judge and in what they like to build. Old Grimbeard is the published solo opponent on his three published levels.

| Stop | Id | Title | Rivals | The one new thing | Own rule for all | Rival's way |
|---|---|---|---|---|---|---|
| **1 The Spring Meadow** | | | | | | |
| 1 | c1 | Who Took the City? | Bramble | workers and cards | | goods |
| 2 | c2 | Parsley in the Chimney | Fern | free lodgers | | plain |
| 3 | c3 | Breakfast for Everybody | Hazel | green cards | start with a Bramble Allotment | green cards |
| 4 boss | c4 | The Door on the Hill | Old Grimbeard, Grumpy | a rival with a die | | the published solo rival |
| **2 The Summer Boughs** | | | | | | |
| 5 | c5 | The Sticky Page | Quill | goals | | goals |
| 6 | n1 | Three at the Fence | Bramble, Fern | three at the table | | goods |
| 7 | c6 | So Many Stumps | Fern | thin woods | two clearings | green cards |
| 8 boss | c7 | The Regent's Cellar | Thistle | a boss who saves up | | purple cards |
| **3 The Autumn Wood** | | | | | | |
| 9 | c8 | Soup and Silence | Fern | the Long Road | start with 2 berries | green cards |
| 10 | n2 | The Open Inn | Hazel | visiting | start with a Lantern Rest | plain |
| 11 | c9 | Sixty-One Nights | Old Grimbeard, Gruff | special goals count against me | | solo rival |
| 12 boss | n3 | Page Forty | Quill | a boss who hunts goals | | goals |
| **4 The Winter Hill** | | | | | | |
| 13 | n4 | First Snow | Bramble | a shared pantry | start with 1 of each good | goods |
| 14 | n5 | Full House | Hazel, Fern, Bramble | four at the table | | plain |
| 15 | c10 | The Regent's Order | Thistle, Quill | two good rivals | start with 8 cards | purple cards |
| 16 boss | n6 | The Long Night | Old Grimbeard, Gruff (Hard: Ghastly) | coming close is no longer enough | special goals nobody reaches count for nobody | solo rival |

## Reward
The map is one great tree. Every stop won puts a house with a lit window into it, so the city comes back while I travel. After each boss I choose what hangs in the tree
(looks only, nobody starts ahead). The old prizes (card backs, tables, titles) stay. No market: it would be a list of numbers here.
Old saves: the ids c1 to c10 stay, so what was won stays won; new stops before the furthest old win count as passed.

## Old Grimbeard and the goal
His three levels are the published ones and nothing is taken from him. A sensible beginner scores 40 points against his 51 (Grumpy) or 62 (Gruff), so at stops 4 and 11 the goal is to
come close, and the goal follows the level of the journey. At the last stop open special goals count for nobody, and there I really have to end ahead of him.

| Stop | Easy | Medium | Hard |
|---|---|---|---|
| 4, Grumpy | at most 20 behind | at most 15 behind | at most 11 behind |
| 11, Gruff | at most 26 behind | at most 23 behind | at most 18 behind |
| 16 | ahead of Grumpy | ahead of Gruff | ahead of Ghastly |

## Win rates
`node game/campsim.js`, 150 to 300 games per number (4 to 5 points either way). My seat is a sensible beginner: the suggestions, loosely followed.

| Stop | Easy | Medium | Hard |
|---|---|---|---|
| 1 | 93 % | 83 % | 62 % |
| 2 | 95 % | 80 % | 67 % |
| 3 | 87 % | 74 % | 60 % |
| 4 boss | 84 % | 68 % | 50 % |
| 5 | 83 % | 73 % | 52 % |
| 6 | 82 % | 67 % | 46 % |
| 7 | 85 % | 61 % | 47 % |
| 8 boss | 77 % | 61 % | 48 % |
| 9 | 69 % | 56 % | 42 % |
| 10 | 67 % | 58 % | 44 % |
| 11 | 70 % | 58 % | 37 % |
| 12 boss | 69 % | 56 % | 38 % |
| 13 | 70 % | 57 % | 39 % |
| 14 | 57 % | 45 % | 27 % |
| 15 | 59 % | 38 % | 21 % |
| 16 boss | 49 % | 41 % | 29 % |

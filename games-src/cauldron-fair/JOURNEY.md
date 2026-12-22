# Cauldron Fair: the journey "The One That Worked"

Words `journey-story.json`, stops `campaign.json`, people and things `src/folk.js`, map `src/place.js`, backdrops `src/scenes.js`, wiring `src/ui8.js`.
Tests `journey-test.js`, `journey-words-test.js`, `journey-rules-test.js`. Win rates `journey-sim.js`. Pictures `journey-shots.js`.

**The question, first minute:** three hundred years of cures from this fair, and exactly one of them worked, nine years ago. What was in that bottle? I have it. It is empty.
**The truth:** the floor. Four pots burst that night and Granny Hask swept everything up. The bottle reached the sick woman empty, because the rat had drunk it.
She got well because four quacks sat at her bed and argued until sunrise. She was no longer alone, and she laughed.
**What changes:** I looked for a recipe. The Duke does not need one either: his castle is silent. We quarrel in his kitchen, and he falls asleep in the middle of it.
And the floor really was a cure: the rat is eleven and has never sneezed.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, new at the fair (changes) | one honest cure | cannot stop: "one more" | short, eager; the last line is "One more... No. Enough." |
| Granny Hask, warden | a quiet fair | never answers straight | dry, about sweeping |
| Odo (the funny one) | a sale | no price is ever true, until stop 19 | in prices that fall |
| Wynne | that all are well | too polite to tell | through Gerald, who is moss |
| Madame Vesper | that nobody asks | has hidden for nine years how lonely she was | cold and exact; in the end the loudest |
With them: Tamsin (foresees what has just happened), Mirabel (deaf from her own pots, SHOUTS), the Duke (whispers, yawns), the Doctor (the rat).

## Early and late
- The rat is eleven (opening), shiny (11), "delicious, back then" (14), hic (r4), "he drank it!" (ending).
- Hask's broom (opening, r2), the stamp under the bottle (9), "who had the broom?" (10), the floor (r3).
- "It was a lovely night. Terrible!" (8), five cups in the hut (12), they argued until sunrise (18), "we just shouted" (19).
- Twist 1, after stop 10: the cure was the floor. Twist 2, after stop 15: Vesper was ill, and the bottle came empty.

## Stops
Every game is the published game over nine days. A book is a published page of effects; one new page per stop, the other colours keep book 1 (stops 16 and 19 use one page
met before). An own rule holds for everybody and is said on the card. Nobody starts ahead.
| Stop, id | Rival | The one new thing |
|---|---|---|
| **1 Bramblemere Fair** | | |
| 1 c1 | Wynne | the plain game; day 1 is Lucky Seven |
| 2 c2 | Odo | own rule: everybody starts with 4 rubies |
| 3 n1 | Wynne | green book 2, gifts |
| 4 n2 | Tamsin | own rule: only fortune cards that last all day |
| 5 c3 boss | Odo | red book 2, side pocket |
| **2 Market Street** | | |
| 6 c4 | Tamsin | blue book 2, cover |
| 7 n3 | Mirabel | red book 3, pushed by a white; goal: win, at most 3 explosions |
| 8 c5 | Odo, Wynne | three pots, black moths against both neighbours |
| 9 n4 | Odo | yellow book 2, double step; goal: win and buy 8 chips |
| 10 c6 boss | Tamsin | blue book 4, points on ruby spaces |
| **3 The Swamp** | | |
| 11 c7 | Mirabel | yellow book 3, a roomier pot |
| 12 n5 | Wynne | green book 4, a ruby moves the droplet |
| 13 c8 | Hask | own rule: two more Fizzpods in every bag |
| 14 n6 | The Doctor | own rule: every even day brings a rat card |
| 15 n7 boss | Mirabel | red book 4, white 1s move 2 |
| **4 The Castle Kitchen** | | |
| 16 c9 | Odo, Tamsin, Mirabel | four pots |
| 17 n8 | The Duke | the published other side of the pot: test tubes |
| 18 n9 | Wynne | purple book 2, hand in for something better |
| 19 n10 | Odo | own rule: everything costs 1 coin less |
| 20 c10 boss | Vesper | green book 3, whites at exactly 7 |

Not used here, only in the quick game: purple books 3 and 4. Expansions are not built (rules-notes.md).

## What grows
My wagon on the map: one bottle for every stop won, the Golden Ladle on the roof at the end. "My wagon" also holds the choice of bag and table cloth (prizes of stops 2, 8, 13
and 16, looks only). No market: tools for coins would be a list of numbers here, and the game has its own shop every day.

## How the rivals differ
`opponent.skill` = one number for Easy, Medium, Hard: 0 to 50 mixes a careless player with the easy computer, 50 to 100 easy with normal, 100 to 150 normal with one that looks
three chips ahead. On top each has a way (`STYLES` in `src/ai.js`): Odo draws one too many and buys yellow, Wynne stops early and buys green, Tamsin buys blue, Mirabel
goes to the brim and buys red, Hask and the rat buy orange, the Duke is careful and buys purple. They see no more than I do. "Easier game" takes 25 off.

## Win rates
A sensible beginner (draws while the risk is 30 % or less, buys like the easy computer). `node journey-sim.js 400`.

| Stop | easy | medium | hard | points me : best rival (medium) |
|---|---|---|---|---|
| 1 First Bubbles | 94 | 81 | 72 | 42 : 35 |
| 2 Genuine Rubies | 91 | 80 | 55 | 47 : 40 |
| 3 Gerald's Cousins | 85 | 77 | 64 | 42 : 36 |
| 4 Weather All Day | 92 | 81 | 59 | 37 : 31 |
| 5 What Is in My Pocket? | 85 | 76 | 56 | 43 : 37 |
| 6 Under a Feather | 82 | 73 | 51 | 42 : 37 |
| 7 What? | 80 | 68 | 58 | 43 : 37 |
| 8 Three at One Pump | 81 | 66 | 48 | 43 : 40 |
| 9 Twice the Root | 68 | 63 | 43 | 43 : 36 |
| 10 The Seer's Wager | 71 | 62 | 41 | 45 : 42 |
| 11 Room for Eight | 80 | 68 | 42 | 44 : 40 |
| 12 Uncle Drip | 79 | 62 | 47 | 42 : 39 |
| 13 The Floor | 74 | 57 | 40 | 40 : 38 |
| 14 The Doctor Is In | 76 | 51 | 40 | 42 : 42 |
| 15 The Biggest Bang | 78 | 56 | 38 | 43 : 42 |
| 16 Too Many Cooks | 66 | 54 | 34 | 44 : 43 |
| 17 Twelve Glasses | 67 | 51 | 31 | 43 : 43 |
| 18 Behind the Curtains | 65 | 49 | 21 | 42 : 43 |
| 19 The Honest Price | 63 | 45 | 29 | 47 : 48 |
| 20 The Golden Ladle | 55 | 42 | 34 | 43 : 45 |
400 games a cell, 108 s

## Where the added boxes could come in (nothing built, the journey is unchanged)
- **The Hedge Aunts:** after stop 10 (the Seer's Wager), when all four base books of a colour are known. First only the three aunts (one new thing), the bowls when a pot can be full (stop 15), book sets 5 and 6 and the Moonbell on a road of their own after stop 20. Vesper already sits at stops of the journey, so the fifth maker needs no new person.
- **The Night Distillers:** only after stop 20, one patient per stop, eight stops. Goose Stare first (prizes at once), the Lost Thread and The Jitters last (they ask for planning).

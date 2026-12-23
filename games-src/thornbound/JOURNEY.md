# The Thornbound Throne: the journey "The Warm Egg"

Words `journey-story.json`, stops `campaign.json`, tables and own rules `game/src/journey-rules.js`, simulation `game/campsim.js`,
map `game/src/place.js`, people `game/src/folk.js`, backdrops `game/src/scenes.js`, wiring `game/src/ui9.js`. Tests: `game/journey-test.js`, `story-test.js`, `journey-play.js`.

## The question
**The king got up in the middle of breakfast and walked out. Why?** The egg cup is still warm, his boots are still here, and he had not left that chair in eleven years.

**The truth.** Every "yes" given in the king's name grew a thorn round his throne, until he could not get up. He never said one of them: Steward Halvard wrote all 406
promises and signed for him, because he cannot say no. That morning a new egg carrier came in and said: "Good morning, here is your egg, I need nothing." It was the first
person in eleven years who wanted nothing. For one minute every thorn let go. That was me, and I said it in the third line of the opening.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the egg carrier (changes) | to find the king | promises everybody everything | short and polite, "I promise!"; at stop 14 the first "No." |
| Tamsin of the Gate (the funny one, comes along) | to see what is behind the hill | cannot keep a secret | denies things nobody asked about |
| Steward Halvard | peace and order | cannot say no | in paragraphs and forms; in the end "No, no, no!" |
| Sable of the Mask | to be looked at | never leaves the stage | in stage directions |
| The Hierophant (the king) | to be left alone | walked away from the mess | slow and friendly, about trees and mushrooms |

With them: Captain Rook (small change), Brother Fennick (tells the time in meals; he ate the egg), Marshal Ida (early for everything), Mother Quill (files people),
Prior Orlen (has seen nothing), Old Ysolde (the guide of the first lesson).

Laid out early, paid back late: "I need nothing" (opening, ending) · the warm cup and Fennick's "leg" (opening, 3, 10) · the boots (opening, 9) · "away from yes" (2, r3) ·
the curly Y (5, 8) · Tamsin's nine pairs of socks (6, 11) · my own promises (opening, 4, 6, r3, 10, 12: the six thorns on my coat in r4, 14).
Twist 1, stop 8: the king never promised anything, Halvard wrote it all. Twist 2, stop 13: the Hierophant with the antlers is the king.
What it changes: the courts do not fight for the throne, they fight about who must not sit on it (stop 15).

## The stops
Sixteen real games on the published rules and cards. I lead the Reedfolk, at stop 10 the Salt Crown; courts I have won over can be led later (see Reward). Own rules hold for
everybody and are said on the card. No seat starts ahead. Rivals differ only in how well they judge. Short = 4 rounds, standard = 5, extended = 6, all published.

| Stop | Id | Title | Rivals | Rounds | The one new thing | Rival's way |
|---|---|---|---|---|---|---|
| **1 The Reed Mere** | | | | | | |
| 1 | c1 | The Warm Egg | Tamsin | 4 | Clashes | careless |
| 2 | c2 | The Ferry Toll | Rook | 4 | the Herald | plain |
| 3 | c3 | Supper on the Road | Fennick | 4 | bids and road cards | bids high |
| 4 boss | c4 | The Wall of Shields | Ida | 4 | Supporters | all Supporters early |
| **2 The White Keep** | | | | | | |
| 5 | c5 | A Card for Everything | Quill | 5 | Lore (own rule: everybody starts with 2) | gathers Lore |
| 6 | n1 | The Kitchen Council | Tamsin | 5 | Councils | votes |
| 7 | c6 | One Gate, Two Owners | Ida, Rook | 4 | three at the table | plain |
| 8 boss | c7 | Paragraph Nine | Halvard | 5 | a rival who cashes in Councils | votes |
| **3 The Ember Wood** | | | | | | |
| 9 | c8 | Whose Favour | Rook | 5 | the Favour | plain |
| 10 | n2 | Borrowed Colours | Fennick | 5 | I lead the Salt Crown | bids high |
| 11 | n3 | The Lost Three | Ida | 5 | the Lost Pile (own rule: 3 of 5 Supporters start there) | Supporters early |
| 12 boss | n6 | The Masked Heir | Sable | 5 | a bluffer | bluffs |
| **4 The Thorn Heart** | | | | | | |
| 13 | c9 | The Man Who Must Not Look | Orlen | 5 | the published advanced set-up | plain |
| 14 | n4 | Sit Down, Please | Halvard, Quill | 5 | two good rivals, no suggestions | votes |
| 15 | n5 | All the Courts | Ida, Sable, Orlen | 5 | four at the table (own rule: everybody starts with 3 Influence) | plain |
| 16 boss | c10 | Good Morning | The Hierophant | 6 | six rounds | gathers Lore |

The published solo opponent is not in our notes (rules-notes.md 13: only fragments of his decks), so it is not built. Every stop is against computer players on the normal rules.

## Reward
Every stop won turns one thorn on the throne into a rose; the throne stands on the map. Stops 8, 12 and 13 bring their court along (Salt Crown, Ember Guild, Hollow Synod): from then on I choose which court I lead
(each has other cards and another Favour, none is simply better). Stop 10 is fixed.
Old saves: the ids c1 to c10 stay, so what was won stays won; the six new stops that lie before the furthest old win count as passed.

## Win rates
`node game/campsim.js`, 100 to 200 games per number, played by a sensible beginner (the suggestions, loosely followed), leading the Reedfolk (stop 10: the Salt Crown).
Chance alone gives about 5 to 7 points up or down at 100 games.

| Stop | Easy | Medium | Hard |
|---|---|---|---|
| 1 | 89 % | 83 % | 71 % |
| 2 | 94 % | 82 % | 63 % |
| 3 | 89 % | 74 % | 56 % |
| 4 | 86 % | 72 % | 57 % |
| 5 | 86 % | 71 % | 57 % |
| 6 | 81 % | 63 % | 51 % |
| 7 | 78 % | 68 % | 53 % |
| 8 | 71 % | 58 % | 34 % |
| 9 | 77 % | 64 % | 40 % |
| 10 | 72 % | 64 % | 40 % |
| 11 | 69 % | 55 % | 40 % |
| 12 | 71 % | 52 % | 33 % |
| 13 | 76 % | 53 % | 40 % |
| 14 | 62 % | 46 % | 35 % |
| 15 | 69 % | 48 % | 34 % |
| 16 | 57 % | 39 % | 32 % |

Easy and Hard change only how well the rivals judge. On Hard the rivals of the later stops think ahead in a part of their moves.
Not measured: the same stops with another court of mine.

## Where new material could come in (not built into the journey: it stays as it is)
| Part | Best stop | Why there |
|---|---|---|
| Solo opponent (the Bramble) | a side stop after 16, "The Hedge That Won" | nobody at the table; the Thorn Heart grows back when the king stays away |
| The Night Map | 6 The Kitchen Council | first stop where the player knows all six Locations; the kitchen at night |
| Strange Kingdom Cards (5) | 10 Borrowed Colours | the player already bids well; a new deck is the surprise |
| The Sky Ferry | 7 One Gate, Two Owners | two owners quarrel about the gate, the third way goes over it |
| Great Creatures | 11 The Lost Three | few Supporters, so a second Herald helps |
| The Walking Market | 3 Supper on the Road, on a second visit only | more road cards; too much for the first visit |
| The Leaning Light | 12 The Masked Heir | hidden charms suit a stop about bluffing |
| The Long Table | 14 Sit Down, Please | three at a table who have to talk |

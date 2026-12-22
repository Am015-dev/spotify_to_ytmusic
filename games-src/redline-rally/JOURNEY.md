# Redline Rally: the journey "The Yellow Cup"

A touring year in the red car: 14 races on the four published circuits, four countries, four bosses. Every race is the published game or a published module
(garage, weather, road signs, season event). No rule of our own, no head start for anybody. The old nine races keep their ids c1 to c9 (an old save stands where it stood), n1 to n5 are new.

## The question
**Who writes the notes?** Before the first race a note lies on my seat. It tells me exactly what I need today. No name, only the ring of a cup, with a nick in it.
**What I think:** somebody wants me to win. **Half way (stop 7):** everybody gets notes. Mine is not special, and Juno's says how to beat me.
**Four fifths (stop 11):** the cup with the nick is Bex's, the champion who has never lost. She tells the whole field how to beat her.
**The end (stop 14):** she never wanted me to win. She wanted somebody to be there. She has come home first forty times, and each time the road behind her was empty
and the party was over before the second car came. The last note is mine, for her.
**What is told happens in the rule:** the note of a stop IS the new rule of that stop. Before stop 14 there is no note: nothing new, I drive alone.

## The five (portraits exist for all but Mara, who has a code-drawn face)
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, a parcel courier | to know who writes | believes everything on paper | quick, in questions |
| Coach Mara, owner of the red car | to sell it for a good price | expects the worst | dry: "If it rattles, it is still there" |
| Dax Orrin, the funny one | to be left alone | counts people, all of them too many | grumbles in numbers; in the end one is missing |
| Kit Marlow, who changes | to be the special one | vain | polished, "naturally"; from stop 10 without it |
| Bex Hollis, the champion | not to be alone at the finish | too proud to say it | three words at a time, always with a yellow cup |

Guests: Juno Vega (never on time), Pia Rask (always right behind somebody), Oto Lind (sleepy, warm, slow).
Laid early, paid late: the cup in Bex's hand at stop 3; Mara drinks coffee too (false trail); Dax sneaks round my car at stop 6 (he steals my sandwich);
"The road behind me is always empty", said as a boast at stop 3, is the answer at stop 14.

## What grows
The stands. An empty tour has 3 spectators at stop 1; close races bring more, on the map every finished stop has a fuller stand, the last one 10,000. Dax counts them.
And the workbench: prize money (4, 3, 2, 1 for place 1, 2, 3, later; also for a lost race) buys published garage cards at 3 each from Mara's shelf. From stop 5 on each driver
has exactly 3 parts in the car; I choose my 3 from what I own (Mara gives the first three), rivals draw 3 at random. More to choose from, never more in the car.

## How the rivals drive (choice only, same rules, same cards)
Kit saves heat and never risks a corner. Juno brakes late. Dax keeps away from other cars. Pia ends her move behind somebody. Oto shifts down early and cools. Bex boosts when she can.

## The stops (laps chosen for under 20 minutes)
| | Id | Circuit x laps, rivals | Rival | Goal | New, as the note says it |
|---|---|---|---|---|---|
| 1 | c1 | Canyon x1, 1 | Juno | win | gear = cards you play |
| 2 | c2 | Canyon x1, 3 | Pia | top 2 | slipstream |
| 3 | c3 | Canyon x2, 3 | **Dax, boss** | in front of Dax | the last car gets help |
| 4 | c4 | Foxmoor x1, 3 | Oto | top 2 | the fast bend, gear 4 |
| 5 | c5 | Foxmoor x1, 3 | Kit | top 2 | three parts in the car |
| 6 | c6 | Foxmoor x2, 3 | Juno | top 2 | weather |
| 7 | c7 | Foxmoor x2, 4 | **Pia, boss** | in front of Pia | five cars: the last two get help |
| 8 | c8 | Riviera x1, 3 | Oto | top 2 | road signs |
| 9 | c9 | Riviera x2, 3 | Dax | top 2 | the garage draft |
| 10 | n1 | Riviera x2, 3 | **Kit, boss** | in front of Kit | advanced parts on the shelf |
| 11 | n2 | Lagoon x2, 3, event e3 | Juno | top 2 | sponsors and the press corner |
| 12 | n3 | Lagoon x2, 5 | Pia | top 3 | the full grid |
| 13 | n4 | Lagoon x3, 3, weather and signs | Kit | top 2 | everything at once |
| 14 | n5 | Lagoon x3, 4 | **Bex, boss** | win | no note |

Difficulty is only how well the rivals plan: a mix of easy, normal and hard drivers per stop and level (`setup.mix`, first letter = the rival of the stop).
After two losses "Easier game" makes every driver one step gentler. Old rules of the journey (tighter corners, 4 heat) are gone.

## Win rates
Careful beginner = `sense` in sim-race.js. Table: see the end, written by `node sim-race.js journey`.

# Kestrel at Nine: the journey of Final Approach

Words `journey-story.json`, stops `campaign.json`, difficulty `game/journey-rules.js` (measured with `game/journey-sim.js`), map `game/src/place.js`.

## The question
**Whose voice is on the old radio every night at nine, and why does the Chief want it off?**
**The truth:** it is a cockpit tape, thirty-one years old. Chief Voss and Aurel Kade opened this route as one crew, Kestrel One. Before the last landing, at
Cloudspire, she said "I could do this without you", and he got out. He became the keeper of Cloudspire and plays the tape every night so that she hears it. She made
the rule that nobody talks once the dice are rolled, because she had once said too much. The famous list of eight pilots is not a list of the best: it is eight people
who climbed up to ask him down again. The ninth line is hers.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| Ines, you | to fly the whole route | never says that she needs anybody; she changes | short, dry |
| Ravi, your co-pilot | the left seat, and you in the other one | hides things to be nice | jokes, bets in coffees |
| Inspector Pell | to close the route | afraid of flying; the funny one | in form numbers |
| Chief Voss | that nobody asks | changes the subject | "Fuel?" |
| Kade | the one who threw him out | too proud to come down | counts, says no |
With them a tower at every stop: Molly, Nell, Teo, Orla, Dex, Gunnar, Finn, Mags, Tess, Sol.

## Regions and stops (the 21 published landings in their published order)
| | Landing, tower | New | Own rule, for both seats | What happens |
|---|---|---|---|---|
| **1** | **Home Waters** | | | |
| 1 | First Light, Molly | every control | all dice open | a strange voice says well done |
| 2 | Lights on the River, Nell | hidden dice | | nobody has used that channel for 30 years |
| 3 | The Long Left Turn, Teo | corridor tabs | | "You always turn late" |
| 4 | Eyes on the Gauge, Orla | fuel | | who starts every talk with "Fuel?" |
| 5 | The Nervous Trainee, Dex | the trainee is Pell | | Pell presses six things |
| 6 boss | Hours in the Logbook, Voss | crew cards | a tilt of 2 ends the flight | the last page of the logbook is torn out |
| **2** | **The Weather Belt** | | | |
| 7 | Fog and Holding Patterns, Nell | planes from round 1 | | Ravi hides a letter |
| 8 | Down Into the Bowl, Gunnar | five steep spaces | | a soup, one beard ago |
| 9 | The Silent Tower, the voice | tail wind | | a note, 31 years old |
| 10 | Fresh Snow, Finn | ice | | **twist: it is a tape** |
| 11 | A Quiet Alarm, Mags | fuel leak | | a tape has two microphones |
| 12 | Between the Storms, Tess | tabs and fuel | | the other voice is Voss |
| 13 boss | Holiday Rush, Dex | the right seat | Ravi is Pilot, you are Co-pilot | Ravi's test flight; you say the sentence |
| **3** | **The High Passes** | | | |
| 14 | The Foothills, Kade | the clock | no planning before the roll: you two are not speaking | eight names, the ninth is taken |
| 15 | Blossom Skies, Teo | trainee, tabs, fuel | | "They sound like us" |
| 16 | Storm Tail, Sol | wind and leak | | he found a stone, and had a question |
| 17 | Frozen Runway, Orla | ice and leak | | **twist: Kade plays it, for her** |
| 18 boss | Drop to the Left, Gunnar | wind, fuel, bowl | the plane starts tilted one step | how the tape ends; you take your sentence back |
| **4** | **The Edge of the Map** | | | |
| 19 | Whiteout, Finn | wind and ice | | the Chief is on board |
| 20 | Lightning Alley, Tess | five tabs in a row | | "Fuel?" - "Full." |
| 21 boss | Only Eight Pilots, Kade | a tab at full tilt | the Chief's rule is off: all dice open; Ravi has the left seat | the ninth name |

What is told is in the rule: the silence after the roll is the Chief's, the quarrel takes away the planning, the last flight gives both back.

## What grows
**The tape:** every landing adds a piece. The Tape button on the map plays them as one talk; the other microphone joins at stop 12.
**The hangar:** a landing earns 3 miles (5 at a boss), a lost flight 1. Miles buy three paint jobs and three pieces of kit; one piece of kit flies along, and each gives something and
takes something.

## Difficulty
The published airports get harder by themselves. The journey evens them out with **help from the ground**, said on the stop card and lying open on the table: coffees, rerolls, planes sent
away, wheels, flaps and brakes already set, brake columns swept of ice (never all four). Easy gets more, Hard less. Ravi flies equally well on all three. After two losses there is an
easier try, and the way on is open.

Landings out of 100 flights, no kit on board. You = the computer's first choice without looking ahead (a sensible beginner), Ravi as the game plays him. `node game/journey-sim.js 100`.

| Stop | Easy | Medium | Hard | | Stop | Easy | Medium | Hard |
|---|---|---|---|---|---|---|---|---|
| 1 First Light | 97 | 85 | 80 | | 12 Between the Storms | 81 | 58 | 43 |
| 2 Lights on the River | 94 | 84 | 64 | | 13 Holiday Rush, boss | 75 | 57 | 47 |
| 3 The Long Left Turn | 88 | 80 | 69 | | 14 The Foothills | 74 | 56 | 42 |
| 4 Eyes on the Gauge | 94 | 74 | 52 | | 15 Blossom Skies | 72 | 50 | 44 |
| 5 The Nervous Trainee | 88 | 76 | 61 | | 16 Storm Tail | 67 | 48 | 37 |
| 6 Hours in the Logbook, boss | 92 | 73 | 61 | | 17 Frozen Runway | 67 | 54 | 40 |
| 7 Fog and Holding Patterns | 76 | 65 | 54 | | 18 Drop to the Left, boss | 70 | 51 | 32 |
| 8 Down Into the Bowl | 81 | 62 | 45 | | 19 Whiteout | 58 | 41 | 18 |
| 9 The Silent Tower | 82 | 66 | 38 | | 20 Lightning Alley | 61 | 47 | 31 |
| 10 Fresh Snow | 86 | 59 | 54 | | 21 Only Eight Pilots, boss | 53 | 43 | 30 |
| 11 A Quiet Alarm | 80 | 67 | 42 | | | | | |

100 flights can be off by about 10 points either way. Stop 1 is 85 here and 79 to 81 with other dice.
Kit, 80 flights at stops 3 and 12 (without: 80 and 58): flask 85 and 66, dice cup 73 and 63, springy wheels 88 and 64.

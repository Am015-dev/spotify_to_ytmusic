# Nebula Aces: the journey "The Crown Rift Run"

20 stops, 4 regions, 4 bosses. Status: built, tested, measured (table below). Not deployed.

## The question
**What is in the crate that hums, and why does the whole Armada want it?**
Kael is hired to guard one crate. Nobody will say what is in it. Everybody shoots at it, and nobody ever hits it.

**The truth.** It is a harbour lamp. Ten years ago it stood at the far mouth of the Crown Rift and showed the Armada's ships the way home through the storm.
Marshal Brecken had it stolen to win one battle. Since then no Armada ship can get back through. The blockade was never keeping us out: they are stuck on our side.
Castigan will not believe a gift from the people who took it. He follows only a pilot who beats him. So the last battle is fought to be allowed to give something back.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| Kael Varro (you) | one quiet job | says yes before asking what it is | short, dry questions |
| Marshal Brecken | the crate through the Rift, at last | cannot say "I was wrong" | orders, always numbered. At stop 16 she loses count |
| Quill Marren, courier | to deliver every parcel, ever | believes the label, not her eyes | like a delivery form |
| Slate, raider (the funny one) | home for supper; his mother has kept it warm for ten years | brags, then panics | in superlatives, then very small |
| "Knifepoint" (the one who changes) | one honest duel | thinks trust is for slow pilots | in distances: "Range 1." |
| Lord Castigan | all four hundred home, himself last | trusts nobody | cold and exact, counts the days |

## Laid out early, paid back late
- The crate hums louder the nearer it gets to the Rift (stops 1, 6, 11, 16).
- The Armada never hits the crate, only the ships around it. Quill calls it luck (stop 4); Knifepoint is insulted (stop 5).
- Slate asks at every meeting what time it is at home.
- Brecken's orders jump from two to four (stop 3): the missing one is "do not open it".
- **Twist 1, stop 10:** the crate breaks open. No weapon. A lamp.
- **Twist 2, stop 16:** Brecken stole it herself. The enemy only wants to go home.

## The stops
Ids c1 to c10 are the old chapters and keep their saves; n1 to n10 are new. **Published** = a mission of the core rules (`rules-notes.md`).
Rivals get no extra shields, tokens or dice at any stop: the old boss bonuses at c7 and c10 go.

| # | Id | Stop | One new thing | Goal | Rival |
|---|---|---|---|---|---|
| | | **1 The Home Lanes** (nebula and our station) | | | |
| 1 | c1 | First Sortie | the dial, open space | destroy 1 drone | a drill pilot |
| 2 | c2 | Range Practice | range 1 gives a die | destroy 2 drones | Slate |
| 3 | c3 | Rocks and Locks | asteroids, lock and torpedo | destroy the patrol | Onyx patrol |
| 4 | n1 | The Envoy | **Published:** win by escort, Protect | shuttle off the far edge | Slate and a drone |
| 5 | c4 | The Knife at the Gate, boss | the core duel | win the duel | "Knifepoint", dives for range 1 |
| | | **2 The Ashfall Belt** (asteroids) | | | |
| 6 | c5 | Bomber Intercept | a tough, slow target | destroy the bomber and escort | Hammer Lead |
| 7 | n2 | Two of Us | a wingman, order of pilot skill | win 2 against 3 | "Nightjar" |
| 8 | n3 | Broken Drive | **Published:** survive, then run | leave from round 5 on | "Knifepoint" and "Nightjar" |
| 9 | c6 | Ambush at Veil Station | a pilot who blocks focus and rerolls | destroy all four | "Hex" |
| 10 | c7 | The Red Streak, boss | stress as a tool | destroy the interceptors | Sorin Vael, flies red on purpose |
| | | **3 The Wreck Field** (dead ships) | | | |
| 11 | c9 | Courier Run | one ship must live | win with Quill flying | "Wailer" |
| 12 | n4 | Old Iron | turrets that shoot all round | destroy the wing | Varn Kessik |
| 13 | n5 | Silent Relay | **Published:** stop the data thieves | destroy every raider | Onyx and Slate |
| 14 | n6 | The Longhaul | a big ship of your own | destroy the hunters | Bounty Tracker |
| 15 | c8 | Toll at the Rift, boss | fire from front and rear | destroy the gunship | Kira Scald, waits and covers both ways |
| | | **4 The Crown Rift** (the storm, the enemy's home) | | | |
| 16 | n7 | What Brecken Took | Keel strike fighters | win 3 against 5 | Captain Joren |
| 17 | n8 | The Envoy Again | **Published,** the 100-point version | shuttle off the far edge | Tarn Vessor |
| 18 | n9 | Four Hundred | the full 100-point battle | destroy the squadron | ready squadron, 7 light fighters |
| 19 | n10 | One Honest Duel | one ship each, 17 points each | win the duel | "Knifepoint", asks for it |
| 20 | c10 | The Way Home, boss | two actions a turn | destroy the wing | Lord Castigan |

## What grows
The **hangar**: a dock drawn on the map beside my ship. Every stop leaves something in it (a ship, a pilot, a painted nose, Slate's mother's soup pot). It is empty at stop 1 and full
at stop 20, half of it in Armada colours. No coin market: buying upgrades would change the measured battles and be a list of numbers.
No choice of wingman: it would change the measured battles.

## Levels
Easy / Medium / Hard moves only how well the rivals plan: two steps down or up (`journeyLvl` in `ai.js`). One step moved the win rate by about 8 points only.
Win rates with the computer at Normal in my seat, 40 games a cell (chance alone moves a cell by about 8 points), `node journey-sim.js 40 all medium`:

| # | Id | Stop | Easy | Medium | Hard | Rounds |
|---|---|---|---|---|---|---|
| 1 | c1 | First Sortie | 93 | 85 | 90 | 7 |
| 2 | c2 | Range Practice | 95 | 78 | 40 | 11 |
| 3 | c3 | Rocks and Locks | 95 | 85 | 65 | 12 |
| 4 | n1 | The Envoy | 75 | 70 | 55 | 8 |
| 5 | c4 | The Knife at the Gate, boss | 90 | 65 | 55 | 12 |
| 6 | c5 | Bomber Intercept | 88 | 78 | 80 | 9 |
| 7 | n2 | Two of Us | 93 | 73 | 58 | 10 |
| 8 | n3 | Broken Drive | 88 | 73 | 65 | 5 |
| 9 | c6 | Ambush at Veil Station | 83 | 70 | 53 | 13 |
| 10 | c7 | The Red Streak, boss | 88 | 75 | 85 | 5 |
| 11 | c9 | Courier Run | 63 | 60 | 73 | 11 |
| 12 | n4 | Old Iron | 75 | 53 | 53 | 11 |
| 13 | n5 | Silent Relay | 63 | 65 | 58 | 8 |
| 14 | n6 | The Longhaul | 70 | 65 | 35 | 11 |
| 15 | c8 | Toll at the Rift, boss | 78 | 65 | 78 | 10 |
| 16 | n7 | What Brecken Took | 63 | 58 | 55 | 10 |
| 17 | n8 | The Envoy Again | 80 | 55 | 40 | 7 |
| 18 | n9 | Four Hundred | 75 | 50 | 38 | 10 |
| 19 | n10 | One Honest Duel | 73 | 43 | 43 | 9 |
| 20 | c10 | The Way Home, boss | 80 | 45 | 38 | 13 |
| | | **mean** | **80** | **66** | **58** | |

- Medium: region 1 65 to 85 %, last boss 45 %. Neighbours over 10 points apart: 5 to 6 (13) and 10 to 11 (15).
- Easy is 15 points above Medium on average. **Hard is only 8 below, the aim of 15 is missed**: the best planner is hardly better than a good one, and some stops come out easier than on Medium.
- The set-up was checked on the real page: the computer in my seat won 34 of 40 at stop 10 and 26 of 40 at stop 5.
- Missions: with the printed squadrons the shuttle and the relay were lost too often, and weaker rivals did not help. Stops 4, 13 and 17 fly chosen squadrons; the cards of 4 and 13 say how they differ.

## Files
`campaign.json` stops, `journey-story.json` all words, `place.js` map and backdrops, `journey.js` pods, things and hooks, `journey.css` colours.
Tests: `journey-test.js` (four screens), `journey-play.js` (whole stops by taps), `journey-sim.js` (win rates). Pictures: `proof/journey/sheet.jpg`.

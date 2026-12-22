# New parts for the table (full rules, 22 Dec 2026)
The engine for all of this is on the branch and tested; no screen shows it yet. This is the list for the drawing. The basic race is unchanged and stays the default first game.
Everything below is read from `src/data.js` (UPG, SYMBOLS, WEATHERS, ROADS, LEGEND_CARDS, EVENTS): draw from the data, do not copy texts into the drawing code.

## Start a race
`newGame({...})` with any of these options gives a full race (`G.full` is true). Without them it is the basic race.
| Option | Values | Shown as a choice on the race screen |
|---|---|---|
| garage | 'regular' 'advanced' 'all' 'deal' | Garage: regular (34 cards), advanced (62), all 96, or 3 random cards. The 0, 5 and heat start cards stay out |
| weather | true, or an id | Weather: on, off |
| road | true | Road signs: on, off (always together with weather in a season) |
| legends, legTop | 1 to 5, 0 to 2 | Automated rivals; legTop = +1 or +2 speed for harder ones. Cars together at most 6 |
| track | canyon moor riviera lagoon (full length), sunline hairpin harbour (short) | Circuit. Leave `laps` out: the circuit knows its own (2, lagoon 3) |
| n, humans, diff | n = drivers with cards, 2 to 6 (1 is enough with automated rivals) | the menu stops at 4 rivals today; the engine takes 5 |
On the four full circuits of a full race the grid stands BEHIND the start line: `car.pos` starts at -1, -2, -3. TK.space(p) draws that already; "lap" must read 1 there.

## Order of a full turn, and every question
The engine stops with `G.pend` and returns events for the moves. `slipChoice(G, yes)` answers any question like a computer driver (for tests and "decide for me").
| When | G.pend | What the player may tap | Answer |
|---|---|---|---|
| before the race | `G.drafting`, `garageTurn(G)` = whose pick, `G.garage.market` = cards on the table, `.round` of `.rounds` | one card of the market. Order: 1st and 3rd round from the back of the grid, 2nd from the front | `garagePick(G, car, id)` |
| season, last car on the grid only | `G.garage.swap` | one of its own cards AND one leftover, or "Keep my cards" | `garageSwap(G, car, own, leftover)`, or `(G, car, null)` |
| after the reveal, a brake card lies there | t 'value', id, vals, speed so far | one of the speeds | `fullValue(G, v)` |
| after the car moved | t 'react', opts, end, speed | any option in ANY order; the car moves on at once when speed is added. "Done" only when `end` is true (a must is still open otherwise) | `fullDo(G, id, arg)`, `fullDo(G, 'end')` |
| next to or behind a car | t 'slip', opts [{n, L}] | how far: 2, or longer with symbols; L = the space he lands on; or stay | `fullSlip(G, n)`, `fullSlip(G, 0)` |
| after the corners | t 'disc' (as today) | cards that may go; garage and sponsor cards may, heat and stress never | `discardChoice` |
| a come-back card was played | t 'back', cards | which of them go on top of the deck (then they are in the next hand) | `fullBack(G, cards)` |
A wrong answer returns a word ('must', 'heat', 'card', 'react', 'turn', 'pick'), a right one the events.

Reaction options (`opts[].id`): `ok` false = shown, but not possible yet (cool first, then pay).
| id | Button text | n | must |
|---|---|---|---|
| heat | Pay n heat | cost of the cards played | yes |
| scrap | Scrap n | top cards of my deck go to the discard, shown | yes |
| cool | Cool n | gear + cards + last place + cold zone | |
| calm | Drop n stress | | |
| dig | Salvage up to n | opens my discard pile; arg = places in it | |
| boost | Boost, 1 heat / Free boost (n = 0) | flips one card | |
| adr | Last car: +1 speed | | |
| gas | Full gas: +n | n = flips so far this turn, so it is best kept for last (do not say so on the button) | |
| now | Play the card itself, from the hand | j = place in the hand = arg | |
For the preview while planning: `cardsRange(G, car, cards)` gives lowest and highest speed and the sum of every symbol; `cornersIn` already counts the road signs (limit, over).

## New events to animate
value {id, v, speed}; payheat {n}; scrap {cards}; calm {n}; dig {cards}; gas {add, speed}; now {cards, speed}; back {cards}; sponsor {n, why: 'press' or 'event'}; legcard {card}; boost has free; slip has n;
play cards may have lost: 1 (could not be paid: thrown away, a flip instead) and flips; play has way 'corner' 'line' 'top' for an automated rival. **move comes several times a turn** (reveal, boost, last-car bonus, quick card).

## Symbols (a tap on any card explains each one it has: `symText(field, n, true)`)
| Field | Name | Short, on the card | On a tap | Must |
|---|---|---|---|---|
| plus | Flip | +# speed card(s) from the deck. | Flip your deck until a speed card shows. Add it. The number says how often. | yes |
| heat | Pay heat | Pay # heat. | Pay # heat. | yes |
| scrap | Scrap | Scrap #. | Top # card(s) of your deck go to your discard. | yes |
| lim | Corner limit | Corner limits #. | Corner limits change by # for you this turn. | yes |
| once | One use | One use. | Leaves the race when played. | yes |
| cool | Cool down | Cool #. | Up to # heat from your hand go back to your engine. |  |
| slip | Long slipstream | Slipstream +#. | Your slipstream may go # further. |  |
| calm | Calm down | Drop # stress. | Throw away up to # stress from your hand. |  |
| back | Come back | Comes back. | May go back on top of your deck after the turn. |  |
| dig | Salvage | Salvage #. | Pick up to # cards from your discard. Shuffle them into your deck. |  |
| now | Quick play | Quick play. | May also be played from your hand after you moved. |  |
| gas | Full gas | Full gas. | +1 speed for every flip you made this turn. All or nothing. |  |

## Garage cards: 48 kinds, two of each. Card string 'u:' + id (the heat card g17 becomes a plain 'H')
Every family needs its own part picture and colour; advanced cards need a small mark. Two values = show both ("1 or 3"). "ours" = number not public, made in the same kind.
| id | Family | Text on the card | Set | |
|---|---|---|---|---|
| g1 | Four-Wheel Drive | Speed 4. +1 speed card from the deck. | regular |  |
| g2 | Four-Wheel Drive | +3 speed cards from the deck. | regular |  |
| g3 | Four-Wheel Drive | +1 speed card from the deck. Cool 3. | regular |  |
| g4 | Body | Speed 3. Drop 2 stress. | regular |  |
| g5 | Body | Speed 5. Drop 1 stress. | regular |  |
| g6 | Body | Speed 1. Drop 3 stress. | regular | ours |
| g7 | Brakes | Speed 1, 2, 3 or 4. Pay 1 heat. | regular |  |
| g8 | Brakes | Speed 1 or 3. | regular |  |
| g9 | Brakes | Speed 2 or 4. | regular |  |
| g10 | Brakes | Speed 1 or 5. | regular |  |
| g11 | Cooling | Speed 6. Pay 1 heat. Cool 1. | regular |  |
| g12 | Cooling | Speed 1. Cool 2. | regular |  |
| g13 | Cooling | Speed 3. Cool 1. | regular |  |
| g14 | Revs | Speed 1. Slipstream +2. | regular |  |
| g15 | Revs | Speed 2. Slipstream +1. | regular | ours |
| g16 | Revs | Speed 3. Slipstream +1. | regular | ours |
| g17 | Spare Heat | Works like any heat card. It starts in your deck. | regular |  |
| g18 | Body | Speed 6. Pay 1 heat. Drop 3 stress. | advanced |  |
| g19 | Body | Speed 2. Scrap 2. Cool 1. Drop 1 stress. | advanced |  |
| g20 | Body | Speed 2. Slipstream +1. Drop 1 stress. | advanced |  |
| g21 | Cooling | Speed 4. Scrap 2. Cool 1. | advanced |  |
| g22 | Race Fuel | Speed 2. Salvage 2. | advanced |  |
| g23 | Race Fuel | +1 speed card from the deck. Cool 1. Salvage 2. | advanced |  |
| g24 | Quick Pedal | Speed 1. Scrap 1. Quick play. | advanced |  |
| g25 | Quick Pedal | Speed 2. Scrap 2. Quick play. | advanced |  |
| g26 | Quick Pedal | Speed 3. Scrap 3. Quick play. | advanced |  |
| g27 | Quick Pedal | Speed 4. Pay 1 heat. Cool 1. Quick play. | advanced |  |
| g28 | Quick Pedal | Speed 1. Scrap 5. Quick play. Full gas. | advanced |  |
| g29 | Revs | +1 speed card from the deck. Slipstream +1. | advanced | ours |
| g30 | Revs | Speed 1. Pay 1 heat. Slipstream +3. | advanced |  |
| g31 | Revs | Speed 1 or 2. Slipstream +1. | advanced |  |
| g32 | Suspension | Speed 3. Scrap 1. Comes back. | advanced | ours |
| g33 | Suspension | Speed 2. Cool 1. Comes back. | advanced |  |
| g34 | Suspension | Speed 4. Comes back. | advanced |  |
| g35 | Suspension | Speed 1. Slipstream +1. Comes back. | advanced |  |
| g36 | Tyres | Speed 1. Scrap 2. Corner limits +1. | advanced |  |
| g37 | Tyres | Speed 2. Scrap 2. Corner limits +1. | advanced |  |
| g38 | Tyres | Speed 2. Corner limits -1. Cool 3. | advanced |  |
| g39 | Tyres | Speed 3. Corner limits -1. Cool 2. | advanced |  |
| g40 | Tyres | +2 speed cards from the deck. Corner limits +2. | advanced |  |
| g41 | Tyres | Speed 4. Corner limits -1. Cool 1. | advanced | ours |
| g42 | Turbo | Speed 7. Pay 2 heat. Cool 3. | advanced |  |
| g43 | Turbo | Speed 8. Pay 1 heat. Scrap 6. | advanced |  |
| g44 | Wings | Speed 4. Pay 1 heat. Scrap 2. Corner limits +2. | advanced |  |
| g45 | Wings | Speed 3. Pay 1 heat. Scrap 2. Corner limits +2. | advanced |  |
| g46 | Wings | Speed 6. Pay 2 heat. Corner limits +3. | advanced |  |
| g47 | Four-Wheel Drive | +1 speed card from the deck. Full gas. | advanced |  |
| g48 | Four-Wheel Drive | +2 speed cards from the deck. Scrap 1. | advanced | ours |

Shown: in the market before the race, in my hand, on the table when played, in my car's card list (tap a car: its garage cards, open to all). A season adds one card per race.

## Sponsor cards: 5 kinds, 7 of each, one use (they leave the race when played)
| id | Firm | Text |
|---|---|---|
| s1 | Piston & Pine | Speed 1. One use. Slipstream +2. |
| s2 | Gull Airfoils | Speed 3. Corner limits +1. One use. |
| s3 | Stopwell Brakes | Speed 1, 2, 3 or 4. One use. |
| s4 | Frostline | Speed 4. One use. Cool 2. |
| s5 | Bigbore Motors | Speed 6. One use. |

Shown: in the hand with a gold edge. New ones fly in from the press corner or the event card. `car.stats.spon` counts them.

## Weather: one token beside the track for the whole race (`G.weather`)
| id | Name | At the start | In a weather zone |
|---|---|---|---|
| snow | Cold Snap | Everyone starts with 1 heat less. | Cool 1 more here. |
| storm | Downpour | Everyone gets 1 extra stress card. | Slipstream from here may go 2 further. |
| rain | Drizzle | 3 of your heat cards start in your deck. | Cool 1 more here. |
| fog | Fog | Everyone starts with 1 heat more. | No slipstream may start here. |
| cloud | Overcast | Everyone has 1 stress card less. | No cooling here. |
| sun | Blazing Sun | 3 of your heat cards start in your discard. | Slipstream from here may go 2 further. |

## Road signs: one per corner (`G.roads[corner space] = id`), drawn before the garage
A corner sign stands at the corner and changes the number on its board; a sector sign colours every space from its corner to the next one (`zoneAt(G, space)`).
| id | Name | Kind | Text |
|---|---|---|---|
| high | Fresh Asphalt | corner | Corner limit 1 higher. |
| low | Loose Gravel | corner | Corner limit 1 lower. |
| over | Oil | corner | Too fast here costs 1 heat more. |
| slip | Open Straight | sector | Slipstream from here may go 1 further. |
| boost | Free Boost | sector | A boost here costs no heat. |
| sky | Weather Zone | sector | The weather counts in this part. |

## Automated rivals
One shared card per round (`LEGEND_CARDS[G.leg.card]`, one cell per car colour: number 0-3 and top speed). Show it face up when the first of them moves.
On the track: a thin line `legs[k]` spaces before each corner (TRACKDEFS.legs, else LEGEND_LINE) and the numbers 0 to 3 on the last four spaces before it.
Rule in one line: past the line = corner limit + number; before the line = top speed, or stop on the numbered space. No cards, no heat, no slipstream: their mat is only a name and a helmet.

## Season (`seasonNew` -> for each race `seasonRace` -> `seasonAward(ch, G)` -> `seasonTable`, `seasonOver`; then `seasonNext(ch, season, {car: card to keep})`)
ch is plain JSON: save it as rr_champ (an old save has no `full`: throw it away). Choices: season 1, 2, 3 or 'own' (four circuits, chance order), garage set, drivers, automated rivals.
Screens: season start (the races as a row), event card before each race, one garage pick, the swap, race, points 9 6 4 3 2 1 with the table, final table, keep one card.
| id | Season, race | Circuit | Event | Text | Sponsor cards at the start | Press at corner | |
|---|---|---|---|---|---|---|---|
| e1 | 1, 1 | Foxmoor Park | Grandstand Opening | The first three cars to finish lap 1 get a sponsor card. | 2 | 1 | published |
| e2 | 1, 2 | Red Canyon | Record Attempt | The first car to reach speed 15 in one turn gets 2 sponsor cards. | 1 | 4 | ours |
| e3 | 1, 3 | Lagoon Straight | Drivers on Strike | One lap less. The winner gets 2 extra points. | 1 | 2 | rule published, setup ours |
| e4 | 2, 1 | Lagoon Straight | Bigger Engines | Everyone has 1 heat more in the engine. | 1 | 3 | rule published, setup ours |
| e5 | 2, 2 | Foxmoor Park | Press Day | The press waits at two corners. | 1 | 2 and 5 | ours |
| e6 | 2, 3 | Riviera Coast | Long Night in the Garage | Everyone picks 2 garage cards before this race. | 1 | 3 | ours |
| e7 | 3, 1 | Red Canyon | A New Main Sponsor | Everyone starts with 3 sponsor cards. | 3 | 1 | rule published, setup ours |
| e8 | 3, 2 | Foxmoor Park | Live on the Radio | Everyone holds 8 cards instead of 7. | 1 | 4 | ours |
| e9 | 3, 3 | Riviera Coast | Safety First | 2 heat less, 1 stress card less, and a hand of 6. | 1 | 2 | rule published, setup ours |
| e10 | 3, 4 | Lagoon Straight | The Final Show | The first car to finish each lap but the last gets a sponsor card. | 2 | 1 | ours |

Press corner (`G.press` = corner spaces): reporters stand there. Tap: "Cross this corner by slipstream, or 2 or more above its limit: get a sponsor card. Not if you spin."

## Pictures needed (none yet, none reused silently)
12 garage families, 5 sponsor cards, 6 weather tokens, 6 road signs, reporters, 10 event cards, back of the rivals' card, helmet. Each gets its own empty slot in assets.json when its screen is drawn.

## When the screens are wired, delete the old house versions (only the old menu still uses them)
data.js: the six cards coolant to tuned, UPG_IDS, DRAFT_PICKS, UPG_COPIES, WEATHER, WX_IDS, CHAMP_TRACKS. engine.js: draftPick, aiDraft, draftDone, champNew to champOver, the wx and upg options. title.js: "Garage cards", "Weather",
champStart, champResult, runDraft, and the lines under "Our own additions". Tests R64 and the weather and championship lines of rules-test.js go with them.

# Redline Rally: rules as built (own words)

Each round everybody chooses gear and cards at the same time, face down; then the cars resolve from the leader back to last. The page calls commitRivals(G) before I may choose, so rivals are fixed before they could see my cards.

- Deck: 12 speed cards (1-4, three each) + 3 stress cards. Engine: 6 heat. Hand 7. Heat paid goes engine -> discard (it returns through the reshuffle and clogs the hand; heat cards cannot be played).
- Gear 1-4 = cards played. Shift one free, two for 1 heat. Start in gear 1.
- Speed = sum of cards (+ boost). Stress card: flip the deck until a speed card shows, use it (flipped others to discard).
- Boost (once a round): 1 heat, flip until a speed card, add it.
- Cooldown: gear 1 returns up to 3 heat cards from hand to engine, gear 2 returns 1.
- At the back: the last car (the last two when 5 or more started) may add +1 speed and cools 1 more. No distance condition. A human is asked for the speed; it counts at corners.
- Corners: a speed limit; each point of speed over the limit costs 1 heat from the engine (per corner crossed). Not enough heat = spin out: stop behind the corner line, gear 1, +1 stress card in hand.
- Slipstream: ending next to, or directly behind, another car lets you move 2 more spaces. Not counted as speed. (Human is asked, shown the extra heat it would cost.)
- No slipstream over the finish line. 0, 5 and Heat cards turned up by a Stress card or a boost are discarded; only 1 to 4 count.
- A space holds 2 cars; a full target space moves you back to the first free space.
- Race: 1-3 laps; the round in which anyone crosses the line is finished, then ranking by distance (ties: who arrived first).

## Rules cross-check (round 2, W336)
Checked against the official rulebook as I know it (from memory, no rulebook text was available in this session). VERIFIED = matches; CHANGED = fixed (old -> new); UNSURE = could not be confirmed from memory, left as built, listed for the owner to check against the printed rulebook. Nothing was invented.

| # | Number / rule as built | Result |
|---|---|---|
| 1 | Starting deck: 12 speed cards (1-4, three each) + 3 stress cards | VERIFIED |
| 2 | Engine starts with 6 heat | VERIFIED |
| 3 | Hand size 7, refill after each move, reshuffle the discard when the deck is empty | VERIFIED |
| 4 | Gear 1-4 = number of cards played; start in gear 1 | VERIFIED |
| 5 | Shift one gear free, two gears for 1 heat (heat goes to the discard pile) | VERIFIED |
| 6 | Speed = sum of the cards played (+ boost card) | VERIFIED |
| 7 | Stress card: flip the deck until a speed card shows, use its value, flipped others to discard | VERIFIED |
| 8 | Boost once a round: pay 1 heat, flip until a speed card, add it | VERIFIED |
| 9 | Heat cards cannot be played; paid heat goes engine -> discard and returns through the reshuffle | VERIFIED |
| 10 | Cooldown: gear 1 returns up to 3 heat cards from hand, gear 2 returns 1, gears 3-4 none | VERIFIED |
| 11 | Corner: each point of speed over the limit costs 1 heat, per corner crossed | VERIFIED |
| 12 | Not enough heat in the engine = spin out, stop behind the corner line, gear 1 | VERIFIED (gear 1, stop behind the line) |
| 13 | Spin-out penalty: +1 stress card in hand | UNSURE (kept 1; the rulebook may give a different number of stress cards or put them in the discard) |
| 14 | Slipstream: ending next to or directly behind a car lets you move 2 more spaces, optional, not counted as speed | VERIFIED (2 spaces, optional, not speed) |
| 15 | Adrenaline: with 3+ cars, the last car (2+ spaces behind the leader) gets +1 move and +1 cooldown, not counted as speed | UNSURE (the "2+ spaces behind" condition and the 3-car minimum are the builder's; kept) |
| 16 | A space holds 2 cars; a full target moves you back to the first free space | VERIFIED |
| 17 | Round order: all plan together, cars resolve leader first; the round where anyone crosses the line is finished, ranked by distance, ties by who arrived first | VERIFIED |
| 18 | Race length 1-3 laps (the player's choice) | UNSURE (lap count per track in the printed game may differ; this is a setting here, not a rule, so kept) |

Result: 0 numbers changed, 15 verified, 3 unsure (rows 13, 15 and 18). The data and engine are unchanged for these rows; rules-test.js still passes (240 games, 0 invariant failures).

## Upgrades mode (round 2, own design, default off; replaced in the engine on 22 Dec by the garage below, goes when the new screens are wired)
Setup screen "Upgrades: Off / On". On: before the race each human drafts 3 upgrade cards one at a time from a shared pool (4 copies of each of 6), then the computer drivers pick 3 each. The picks are shuffled into that driver's deck; an upgrade is played like a speed card (it counts toward the gear's card count) and adds its own bonus. The six cards (names and numbers are this game's own): Coolant Line (speed 1, cools 2 more heat), Pit Crew (speed 0, cools 3), Grip Tyres (speed 2, corner limits +1 this move), Big Brakes (speed 1, limits +2), Rocket Pack (speed 5, adds a stress card to your discard), Tuned Engine (speed 3, cools 1). The count of upgrade cards per driver is checked as an invariant. Upgrades are not part of the official numbers above.

## Left out
Online play; the tournament variant (gear chosen after the cards) and the expansions.

## W424 additions (house values, see RULES-COVERAGE.md)
- Starting upgrades: every car's deck adds a Brake card (speed 0), a Burst card (speed 5) and 1 heat card (18 cards). Not speed cards for a stress flip.
- Cooldown happens in the React step (after the cards are played), then boost.
- Weather (optional): Dry; Rain = corner limits -1, never below 2; Heatwave = 1 engine heat starts in the discard; Tailwind = slipstream 3.
- Championship: Sunline, Hairpin Hill, Harbour Ring (new track); points 9-6-4-3-2-1; ties: more wins, then the better last race.

## W496 rules check (against the printed rulebook text)
- CHANGED: adrenaline +1 is speed and counts at corners; optional (skipped when it would cost more heat). Was: +1 space, ignored at corners.
- CHANGED: the race runs until every car has finished; finishers leave the track at the end of their round. Was: stop after the first finisher's round.
- CHANGED to CORE: too few playable cards = fill with heat from the hand (to the discard), no move, gear 1, skip cooldown and boost (already built that way).
- VERIFIED: spin out pays all engine heat, 1 stress (gear 1-2) or 2 (gear 3-4), gear 1, back behind the corner; slipstream 2, not speed, never across the line; boost once, 1 heat, counts at corners; cooldown 3/1/0/0.
- CHANGED (round 2): boost is asked in the react step after the reveal; the discard step comes right after moving, before drawing back to 7. No known rule differences left in the base game.

## R9 re-review fix (W496 round 4): discard and boost restored to the published wording
Quoted from the published rulebook (read online, 12 Nov 2026):
- Boost (React step): "Regardless of which gear you are in you may pay 1 Heat (see p. 7) to boost once per turn."
  The React step comes after Reveal and Move, so the choice is made after your cards are shown.
- Discard (step 8): "You may discard cards from your hand if you do not want to save them for future rounds."
  "You can never choose to discard Stress or Heat cards (even the Upgrade ones)."
As built now:
- Boost: no planning toggle. After the reveal you are asked every turn you hold 1+ engine heat (the only legal limit):
  "No boost" / "Boost -1 heat" (marked "risky" when a big flip could spin you, "spins you" when any flip would). R19: no countdown;
  the question waits for a tap, and it is asked even when a flip would spin you (a legal choice). The line says "flip to the next
  speed card" (the rule flips until a speed card shows). With Hints on, Boost is marked "Suggested" when it is the better play.
- Discard: offered every round after moving, whenever the hand holds a card that may go. Nothing is pre-selected; Heat and
  Stress cannot be picked. R19: no countdown; "Keep all" or "Discard n" is always a tap.
- Tutorial teaches both exactly as raced (discard any non-Heat, non-Stress card; boost question after the reveal).
- Logic tests R73 (discard offered every round, a 3 may go), R74 (boost asked after the reveal only with heat), R75 (UI has no gate/toggle).

Round 2 (orchestrator): countdowns are now 1.5 s and a tap anywhere outside the panel takes the default (touching the panel stops it).
Boost is not asked when even the smallest flip (1) would spin you (no real choice). Discard is asked only when a card may go.

## Check of 22 Dec 2026 (table redesign)
| Rule | Was | Now | Test |
|---|---|---|---|
| Rivals choose before they see mine | committed when I pressed Go | committed before I choose (commitRivals) | R78 to R80, table-test |
| Bonus for being last: +1 speed is optional | taken by itself | I am asked; cooling 1 more stays automatic (never a disadvantage) | R81 to R83 |
| Bonus goes to the last car, the last two from 5 cars, no distance condition | right in the engine, wrong in this file | file corrected; nobody gets it when alone on the track | logic-test |
| Stress and boost flips count 1 to 4 only | right | unchanged | logic-test |
| No slipstream over the finish line | right | unchanged | logic-test |
| Too few playable cards: no move, gear 1 | right, matches a public summary | unchanged | logic-test |
Read in public summaries: too few cards, gear steps, boost once a turn. NOT found in one that day, taken from the brief: the bonus for being last, the flips, the finish line.
Differences left: Stress and Heat supply is unlimited, tracks are our own, weather, garage cards and championship points use house values.
In the first game a part leaves out the rules it has not told yet (first.js); part 4 is the full race.

## Gate A, 22 Dec 2026: the advanced half of the box
Source kinds. BOOK = the publisher's own advanced rule booklet and basic rule booklet, both read in full, pictures included. LIST = component lists and player pages, read only through a search engine's
summaries (the pages themselves refused an automated reader). PAGE = a public article read directly. SUM = follows from the others. "Ours" = made by us, marked in the data (pub 0, or the comment beside it).
| Published | Ours before | Ours now | Source |
|---|---|---|---|
| Garage: 3 rounds of open drafting, one card per driver + 3; back to front, front to back, back to front; leftovers away; start cards stay out | pick 3 of 6 own kinds, start cards stayed in | as published | BOOK |
| 34 regular + 62 advanced cards | 24 | 34 + 62 | BOOK |
| 48 numbered kinds, two of each; 1-17 regular, 18-48 advanced | 6 kinds, 4 of each | same | LIST |
| 12 families: four-wheel drive, body, brakes, cooling, revs, spare heat, fuel, pedal, suspension, tyres, turbo, wings | none | all 12 | BOOK |
| Numbers on the 48 kinds | - | 41 read, 7 ours: 6, 15, 16, 29, 32, 41, 48 | 12 seen in BOOK pictures; the rest LIST, PAGE |
| 12 symbols: flip, pay heat, scrap, corner limit, cool, slipstream, drop stress, come back, salvage, quick play, full gas, one use; which are musts; a card that cannot be paid is replaced by a flip | cool, limit, stress | all 12 | BOOK |
| Reactions in any order after the car has moved | cooling, boost, bonus in a fixed order | any order in every race with a new part; the basic race keeps its order (no difference in result there) | BOOK |
| 6 weather tokens: car setup + effect in weather zones | 4 own weathers | 6, as published | BOOK effects, LIST pairs, SUM (one page said "1 stress less" for the cold token; the booklet has six different setups for six tokens and an article says "1 heat less": taken) |
| 12 road signs, one drawn per corner, six kinds; corner or sector | none | as published; two of each kind is ours | BOOK |
| Automated rivals: one shared card, line before each corner, limit + number or top speed, never over two corners, no slipstream, count for the last-place bonus | own pace decks | as published | BOOK |
| 10 rival cards | - | 2 as printed, 8 ours from the same two number rows | BOOK |
| 4 circuits: 69, 63, 60, 54 spaces; 2, 2, 2, 3 laps; limits 7 3 3 2 / 10 6 5 4 3 / 5 2 4 3 4 / 5 2 3 | 48, 56, 64 | the same four, own names and drawings; the three short ones stay | BOOK (first), LIST |
| Spaces between the corners | - | first circuit counted on the printed board (12, 21, 16, 8, 12; rival lines 10, 6, 6, 5 before the corners); the other three ours | BOOK |
| Season: 10 events in seasons of 3, 3 and 4 races, circuit order | 3 races, points only | as published | BOOK, LIST |
| Event rules | none | 6 published (e1 e3 e4 e7 e9, and that e2 is a speed record); e2's exact rule, e5 e6 e8 e10 ours. Setup numbers published for e1 only. Which race e3 and e9 belong to is our reading | BOOK, LIST |
| One new garage card per race, last on the grid may swap, grid by points, unused sponsor cards stay, one card kept for the next season | none | as published | BOOK |
| 35 sponsor cards, 5 kinds, 7 of each, one use; press corner | none | as published, firms ours | BOOK, LIST |
| Points 9 6 4 3 2 1; level: better place in the last race | same points, wins first | as published (in the season; the old championship until it is replaced) | BOOK |
| 37 stress cards in the box | unlimited | 37 in every race with a new part; unlimited in the basic race | LIST, PAGE |
| Up to 6 cars | 5 in the menu | engine 6; menu when the screens are wired | BOOK |
| Start cards 0, 5 and one heat | same, called house values | confirmed | BOOK, PAGE |
Not verified: the 7 kinds above, copies per road sign, 8 rival cards, corner spacing of three circuits, five event rules, and the corner limit order of the 63-space circuit (taken as listed).
Reading of our own where the booklet is silent: an automated rival uses the corner limit with its road sign; it takes one of the three places of event e1 but no card.

Tests: full-test.js (published rules, each kind in 3 games, whole races and seasons), golden-test.js (60 basic races, unchanged event for event). Run of 22 Dec: 960 races, 0 stuck, 0 broken counts.
Rounds until the last car is home: 69 spaces 23.6 (18-38), 63: 21.5 (15-36), 60: 24.8 (20-38), 54 x 3: 29.8 (21-56), season race about 20 (14-31).
Hard drivers against automated rivals, 3 against 3, 48 races: about 50 % each. Mixed drivers against them: the rivals win 340 where 167 would be fair, so easy and normal drivers are weaker than they are. Random taps: 0 of 64.

# Nine Sleepers: the journey, "The Long Night" (18 stops through a sleeping house)

The quick game and the first game are unchanged. The journey is one painted house by night, cut open: garden, ground floor, upper floor, attic, roof. You walk it from the gate to the moon.

**The question (first minute):** it is ten in the morning and still dark. The moon has not gone home. Why does he keep the morning away?
**What everybody thinks:** the Long Dark is a thief who steals the morning. **The house rule:** when nine Sleepers are awake, it is morning. So we wake them.
**The truth:** he cannot fall asleep. Wren says good night at every door, every evening. Last night she left out the tenth, the roof, because the ladder was dark, folded that name over on
her list and said it was a cocoa stain. The other half of the rule stood under the fold: when nine are awake **and the tenth is asleep**, it is morning. Nobody has to be beaten, somebody has to be tucked in.

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | to know why | asks what nobody likes to hear | short questions |
| Wren, with the candle | to have done her round | is afraid of the dark and does not say so. In the end she climbs the ladder | careful, exact |
| Rattlebones (the funny one) | company | loses parts of himself | cheerful, always a step beside it |
| The Ebb | somebody to play with | takes things instead of asking | sulks |
| The Long Dark | a good night of his own | says "go away" when he means "stay" | cross; sad once the truth is out |

Every room has its own Sleeper, cross in his own way before the stop and kind after it.

## Laid out early, paid back late
- Wren's list with the folded end (opening, end of the garden, stop 16). "It is a cocoa stain."
- "Somebody tucked me in so nicely" (stop 1), a round smiling face (2), thumping on the roof (4, 7), two good blankets gone (10), a lullaby every night (11), a book on falling asleep on loan to the roof (12).
- "The candle is shaking. I am only holding it." (15)

**Twist 1, half way (after stop 9):** everybody we woke is asleep again, tucked in up to the chin. The thief is the one who does it. **Twist 2, after stop 16:** ten hooks for ten mugs; the fold on the list.

## The stops
<!-- stops -->
<!-- /stops -->

## What grows
A won stop puts the light on in its room, its Sleeper sits up there and stays up, and up to three mugs of cocoa stand under it. After stop 18 the whole picture turns to morning and the moon sleeps on the roof.
Tables and card backs are won at the same nights as before. No market: a list of numbers would only stand in the way of the story.

## How hard, and how it is measured
Percent of games won by the computer team: every seat looks ahead, nobody sees hidden cards. `node journey-sim.js 30 stops`, 30 games per stop and level, so a number can be off by about 9 to 15.
This team plays better than somebody new to the game; a person will win less often. How much less, no test can say.
- The teammates play equally well on every level. Levels, players, rows and chapters are the published ones. Our own helps hold for the whole table and stand on the card:
  Gentle rows (one space shorter), more or fewer River Prisms, fewer Favors (never more than three: when Favors come back the rules set them to three).
- After two losses: Easier game (two River Prisms more, shorter rows except in the Mirror Maze, all three Favors; two mugs at most) or Go on.
- Left out: the Dusk versions (won by the team in 0 to 4 of 100 games here) and chapter F, The Old Egg. Both stay under "Chapter and level".

## Files
`campaign.json` stops · `journey-story.json` every word · `src/journey.js` hooks · `src/journey-levels.js` Easy and Hard · `src/journey-map.js` where everything is on the map.
Pictures, painted once into `games/eternal-decks/media/jr-*.webp` with the brushes of `storybook.js`: `node make-journey.js [all|figs|arms|rooms|things|map|name]` from `src/journey-figures.js` (people),
`src/journey-place.js` (rooms, things), `src/journey-house.js` (the house). A stop moved in `journey-map.js` needs `make-journey.js map`.
Tests: `journey-test.js` (taps, 4 sizes, every line), `tap-play.js j1,j9,j18` (whole games by touch from the title), `journey-sim.js`. Read the story: `?story=all`, one moment `?story=c3:won`.
Old saves: the nine old nights keep their ids and prizes; new stops before the furthest old night count as done.

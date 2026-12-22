# Crown City Smash: the journey "This Way to the Crown"

**The question, first minute:** a voice says "This way to the Crown, please!", and I fall out of the sky. Whose voice is it, and where is my crown?
**The truth:** it is a train announcement. Crown is a stop. Clampede, the night train on Line 8, has not been able to brake for sixty years; it shouts the name of the stop at nine every night, and whoever
follows the voice falls out at full speed.
**What changes:** I came as a king. So did everybody else. We are passengers who got off badly, and in the end nobody wants to go home: they buy monthly tickets.

## People
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the monster you chose | your crown | sure that you were meant | short, a little hurt |
| Dot Inkwell, reporter | a front page | writes first, asks later; every page needs a correction | in headlines |
| Shroomhulk | to lie down | does | in yawns |
| Squidrik; he is the one who changes | that somebody shakes one of eight arms | sends everybody away | sulky, counts arms |
| Boltbox | the parcel desk | buys things in the meantime | "QUERY:" |
| Baron Magmaw | to be king | brought his own crown, to be on the safe side | "The Baron" |
| Voltusk (the loud one) | EVERYTHING | no idea what | IN CAPITALS |
| Glacyx | to be met at the station | waits, and does not leave | slowly, politely |
| Bramblebat | your roll | is so sorry | "Excuse me" |
| Cortexa | to have known it | says it was her, because nobody else did | in your thoughts, wrongly |
| Clampede, the train | to stop | cannot | in announcements |

## Early and late
- "This way" sent Boltbox to the parcel desk (3); at stop 18 it finds the desk, and works there.
- Nine o'clock: a new monster every night (after 5), the lights (7), the blackout (12), the signs of the crowd (14), the ticket (after 16), the train goes home at nine (end).
- The ground shakes from below, in a straight line (9). The "curse" is a sign: do not lean out (13). The meteors have handles and a label: to Crown (15).
- Potato (opening, 1), the lamp (3, 12), the Baron's own crown (5, end), Squidrik's arms (2, 17, end).
- Twist 1 after stop 10 (half way): every monster heard the same words. Twist 2 after stop 16 (four fifths): Cortexa only guessed, and a ticket falls out of the portal.

## Stops: `campaign.json` (rule, goal, rivals), `journey-story.json` (every word)
The published game with one new thing per stop; its extra sets come in one at a time (evolutions 6, the Harbor with five monsters 8, Brainjack 11, curses 13, the Spire 16). A stop's own rule holds for EVERYBODY at the table.
**Changed on 22 Dec, playbook 3.10 (nobody starts ahead):** the stars, energy and missing hearts that some seats started with are gone from every stop. The four perks (Portal Spark, Fan Club, Iron Hide, Crown Claw)
were strength; they are trophies now, and old saves keep them. One-sided rules became rules for all: 5 (3 energy each), 16 (2 Brainjack tokens each), 17 (7 hearts each), 19 (the fewest stars gain one), 20 (everybody heals).
Two things stay with the rival, and the card says so: Squidrik already sits in Downtown (8), and Glacyx does not leave it (10); that is its way of playing. Goals a sensible beginner could miss without
noticing are softer: 3 (one power card), 8 (any win), 9 (2 hearts left), 15 (any win); the old goals are extra crowns. Stops 13 and 19 have three monsters, not four.

## What grows
The road fills: every rival you beat stays on the map and is your neighbour. And Dot's album, "Front pages": one page for every stop won, each a little wrong; the newest one lies on the result card.
No market: it would be a list of numbers. The choice is the monster you travel as.

## Difficulty, measured
Only how well the rivals play: `opponent.skill`, one number per level (0 loosely, 1 with care, 2 thinks ahead; 0.4 = in 4 of 10 turns with care, else loosely). `campaign.js` picks it turn by turn. The easier game after two losses is 0.7 lower.
The "normal" computer sits in for a sensible beginner; it does not know the goal on the card. WINTABLE
| Stop | Easy | Medium | Hard |
|---|---|---|---|
ROWS
A cell can be off by about 4 points. On Easy the rivals of stops 3 and 6 to 9 already play as loosely as they can.

## Files
`campaign.js` rules of progress and the map's hooks. `place.js` the city. `stage-city.js` the figures, things and backdrops of the scenes. `campsim.js` the simulation. Tests: `journey-test.js` (map, cards, every line of every scene),
`STOP=c7 node game-walk.js 402 724` (one stop by taps from the map to its result card). Older notes on single levers: `CAMPAIGN-DESIGN.md`.

# The Crumb Line: the journey of Crumb Robbery
**Question:** every night a train full of cake goes up the line, every morning it comes back empty. Who eats it?
**Truth:** the Inspector bakes it. On the night train nobody ever comes, only robbers. Every ticket he wrote was an invitation, "Table for seven, after the last stop"; nobody read the back.
**Place:** a toy railway through a house at night: The Rug, Book Hills, Under the Sofa, The Kitchen. It ends at a cloth with seven plates.
**What grows:** each stop won lights its lamps on the line and puts one thing on that cloth. The button at the top counts it and shows the table.

| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You (Quickpaw) | to know | curious, then stays for the cake | short |
| Ledger | a sum that comes out | counts instead of looking | bookkeeping |
| Upshot (the funny one) | to be quiet, once | cannot | CAPITALS |
| Hush (changes) | peace | says one word a night, in the end a whole sentence | one word |
| Dimple | to keep the secret | cannot lie | gives it away |
| Kickback | to be first | looks afterwards | boasts |
| The Inspector | company | has to catch you first | politely |

Turns: stop 10 (somebody packs for exactly six), stop 14 (the back of the ticket), stop 15 (Dimple tells who bakes), the end.

## Stops
Published rules everywhere. A stop chooses the round cards, cars and raccoons that are normally drawn by lot; the same table for everybody.
| Region | New, one thing a stop | Boss and his way (it only takes choices away from him) |
|---|---|---|
| 1 The Rug, base game | order of plans, tunnels, corks, the cat's roof | Kickback: first plan is Pop, if he can. So move first |
| 2 Book Hills, another raccoon each stop | Hush, Dimple, Upshot, Kickback | Ledger: grabs first, never climbs. So send the cat, or wait above |
| 3 Under the Sofa, two raccoons each | pairs, cover, three pairs, the dark | Dimple and Upshot: always draw on the first turn. So be quick |
| 4 The Kitchen, expert play | choose what to keep, Ledger's seven cards, pairs, six raccoons | the Inspector: every rival blows the Whistle for him as soon as he can |

Stops 18 and 19 have a second table (`long` in `campaign.json`): five and six seats with five and six cars. The page takes it by itself when the pictures of those trains are in the build (`CR_SEATS`); until then the short table stands.
**No expansion is in the journey: none can be played yet.** When a box is offered, it gets one stop in regions 3 and 4 (`setup.boxes`, handed to `newGame`).

## Difficulty
Rivals differ only by `skill`, 0 to 10 (`src/journey-rules.js`, `dial`): how often they lay a random card and how many futures they think through. No extra cards, no look into hidden ones. The level of the journey picks one of three numbers a stop.
Measured with a **sensible newcomer**, a computer player of skill 7 (thinks through 4 futures, one card in six at random). It does not know the goal, so stops that ask for corks or few useless cards are a little easier for a person. No human has been measured.

TABLE

Tools: `node journey-sim.js` (table), `tune`, `trim`, `random`. Tuned on other deals than measured. Words `journey-story.json`, map `journey-map/` (place.js, render.py, pack.py), tests `node journey-test.js`.

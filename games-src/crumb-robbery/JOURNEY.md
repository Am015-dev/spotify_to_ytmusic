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
| 3 Under the Sofa, two raccoons each | pairs, cover, three pairs, Velvet (expansion x3) | Dimple and Upshot: always draw on the first turn. So be quick |
| 4 The Kitchen, expert play | choose what to keep, Ledger's seven cards, pairs, six raccoons | the Inspector sits at the table himself (expansion x2): Catch as soon as he can. So keep one car away |

Stops 18 and 19 have a second table (`long` in `campaign.json`): five and six seats with five and six cars. The page takes it by itself when the pictures of those trains are in the build (`CR_SEATS`); until then the short table stands.
Expansions, one stop each: Velvet the charmer (x3) at stop 14, The Inspector Plays (x2) at stop 20. The others cannot be played yet; when a box is offered it gets a stop by `setup.boxes`, then `tune` and `trim`.

## Difficulty
Rivals differ only by `skill`, 0 to 10 (`src/journey-rules.js`, `dial`): how often they lay a random card and how many futures they think through. No extra cards, no look into hidden ones. The level of the journey picks one of three numbers a stop.
Measured with a **sensible newcomer**, a computer player of skill 7 (thinks through 4 futures, one card in six at random). It does not know the goal, so stops that ask for corks or few useless cards are a little easier for a person. No human has been measured.

Goal reached, %. Medium 400 games a cell (plus or minus 5), Easy, Hard and the longer trains 200 (plus or minus 7), stops 14 and 20 300. Measured again on 30 Dec, 200 games a cell: 1 to 4 (new goals) and 11, 12, 14, 15, 18 (two seats now ride the printed three cars).

| Stop | Easy | Medium | Hard |
|---|---|---|---|
| 1 Carpet Halt | 94 | 83 | 75 |
| 2 The Fringe | 87 | 75 | 70 |
| 3 Slipper Crossing | 91 | 83 | 65 |
| 4 Lamp Post Lane | 87 | 74 | 60 |
| 5 Kickback's Corner | 90 | 71 | 53 |
| 6 Paperback Pass | 86 | 74 | 60 |
| 7 Dictionary Drop | 71 | 59 | 38 |
| 8 Atlas Bridge | 78 | 58 | 48 |
| 9 Comic Canyon | 77 | 65 | 52 |
| 10 The Ledger | 74 | 61 | 43 |
| 11 Under the Sofa | 79 | 67 | 48 |
| 12 Dust Tunnel | 76 | 54 | 41 |
| 13 Spring Junction | 73 | 61 | 51 |
| 14 Lost Sock Siding | 65 | 60 | 41 |
| 15 Two of a Kind | 69 | 54 | 42 |
| 16 Kitchen Sill | 66 | 54 | 39 |
| 17 Sugar Heights | 65 | 46 | 38 |
| 18 Teapot Tunnel | 64 | 52 | 35 |
| 19 Cooling Rack | 63 | 45 | 29 |
| 20 The Last Train | 63 | 42 | 24 |
| 18, longer train (5 seats) | 63 | 53 | 27 |
| 19, longer train (6 seats) | 68 | 45 | 30 |

Random taps on Medium: stops 1 to 4 6, 7, 7, 6 % (600 games each; 13 to 17 % before the goals asked for crumbs), stops 11 to 18 with two seats 1 to 7 % (300 games), the rest 13 % at most (40 games).

Tools: `node journey-sim.js` (table), `tune`, `trim`, `random`. Tuned on other deals than measured. Words `journey-story.json`, map `journey-map/` (place.js, render.py, pack.py), tests `node journey-test.js`.

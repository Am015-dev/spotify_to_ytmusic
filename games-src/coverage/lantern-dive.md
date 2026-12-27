# lantern-dive: what is in, what is missing (made by scripts/coverage.py)

### The base game (2021, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Colour cards: 4 colours, values 1-9 | 36 | 36 | in: test: logic-test.js R1-2 | BOOK |
| Lantern trump cards 1-4 | 4 | 4 | in: test: logic-test.js R3-4 | BOOK |
| Job cards with three difficulty numbers (3 / 4 / 5 divers) | 96 | 96 | in: test: logic-test.js R23, 111-206; the 96 numbers and functions come from two community tables, not from printed cards | BOOK |
| Job cards: trick-count comparisons with others or the Commander | 6 | 6 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: one trick by its values or total | 7 | 7 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win with, or win a value with, a given value | 7 | 7 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win named cards | 15 | 15 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win a number of one value | 7 | 7 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win a number of cards of a colour | 6 | 6 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win no card of a colour | 5 | 5 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: one of every colour, or a whole colour | 2 | 2 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win certain Lanterns or a Lantern count | 5 | 5 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win no Lantern | 1 | 1 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win a card using a Lantern | 2 | 2 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: never lead some colours | 2 | 2 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win none of a value | 5 | 5 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: none of the first tricks | 3 | 3 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: win no trick | 1 | 1 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: tricks in a row | 5 | 5 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: first / last trick positions | 7 | 7 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: exact number of tricks | 3 | 3 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: predict the trick count | 2 | 2 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: equal numbers of two colours | 3 | 3 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Job cards: more of one colour than another | 2 | 2 | in: test: logic-test.js R111-206; group size from community tables | LIST |
| Dives in the logbook | 32 | 32 | in: test: logic-test.js R108; dive numbers from a mission sheet and a retailer text, which differ on dive 3 (3 or 4; we use 3) | BOOK |
| Large reminder cards | 5 | 5 | in: test: rules-test.js reminder card; book-test.js | BOOK |
| Sonar signal tokens | 5 | 5 | in: test: game/rules-test.js: ping: one per diver per dive | BOOK |
| Distress flare token | 1 | 1 | in: test: logic-test.js R45-52 | BOOK |
| Commander token | 1 | 1 | in: test: logic-test.js R11 (function; the drawn token itself is not tested) | BOOK |
| Logbook (team, attempts, flare mark per dive) | 1 | 1 | in: test: book-test.js logbook | BOOK |
| Rule book | 1 | 1 | ours: our own rules page and first-dive lessons, own words | BOOK |
| Two-diver drone: double row, 7 face-up over 7 face-down | 14 | 14 | in: test: logic-test.js R15-16 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: all 40 cards are dealt as evenly as possible; 3 divers get 14/13/13 and one card is never played |  | in | logic-test.js R5-10 |
| 4 divers play 10 tricks, 5 divers play 8 |  | in | logic-test.js R6-9 |
| The holder of Lantern 4 is the Commander for this attempt and leads the first trick |  | in | logic-test.js R11-12 |
| Hands are secret |  | in | logic-test.js R14 |
| Jobs are drawn until the numbers for the team size add up exactly; a card that would overshoot is skipped |  | in | logic-test.js R22, 24 |
| Commander picks a job first, then clockwise, one each turn until all are taken |  | in | logic-test.js R26-27 |
| Passing only with fewer jobs than divers, and every job is taken within one round |  | in | logic-test.js R28-29 |
| The Commander may not take the three jobs that compare with the Commander |  | in | logic-test.js R30 |
| Jobs two different divers could never both do are replaced by another of the same difficulty |  | in | logic-test.js R39 |
| Some Lantern jobs can be impossible in a deal: deal again, no attempt counted |  | in | logic-test.js R40-41 |
| Leader plays any card; clockwise; everyone follows the led suit if able, else plays anything |  | in | logic-test.js R72-75, 78 |
| Lanterns are a suit of their own: not played on a colour lead while holding the colour; a Lantern lead must be followed |  | in | logic-test.js R76-77 |
| Highest card of the led colour wins; a Lantern beats every colour; highest Lantern wins |  | in | logic-test.js R79-82 |
| Nobody is forced to win |  | in | logic-test.js R83 |
| The winner takes the trick and leads the next |  | in | logic-test.js R84-85 |
| A job is done when met and unable to fail; the dive is won when all are done |  | in | logic-test.js R90, 93-94 |
| A job that can no longer be done loses the attempt at once |  | in | logic-test.js R91 |
| Only the owner of a job can complete it |  | in | logic-test.js R92 |
| After a failure deal again; keep the same jobs or draw new ones |  | in | logic-test.js R42, 95 |
| No signalling until the jobs are taken |  | in | logic-test.js R53 |
| Signal one colour card that is your highest, lowest or only one; Lanterns never |  | in | logic-test.js R54-55 |
| Token at top = highest, middle = only, bottom = lowest |  | in | logic-test.js R56 |
| One signal per diver per attempt; the card stays in hand, face up |  | in | logic-test.js R57-58, 61 |
| Signal before any trick, never during one |  | in | logic-test.js R59-60, 65-66 |
| Distress flare: after jobs are taken and before any signal, optional, a team decision |  | in | logic-test.js R45-46 |
| Flare: all pass one card the same way (left or right) or none; Lanterns never passed |  | in | logic-test.js R47-50 |
| Flare stays on until the dive is won, may be used at each new attempt, adds one attempt in the logbook |  | in | logic-test.js R51-52 |
| Murky water: show the card without a token mark |  | in | logic-test.js R62 |
| Deep narcosis: two tokens fewer than divers, shared; one diver may take several |  | in | logic-test.js R63-64 |
| Unknown waters: a random colour card decides 1-3 normal, 4-6 murky, 7-9 narcosis; a Lantern is redrawn |  | in | logic-test.js R68 |
| Real-time dives: the clock starts after the jobs are taken; time out loses |  | in | logic-test.js R97 |
| Without a clock the real-time dives use their alternative rule |  | in | logic-test.js R98 |
| One-volunteer dives (14-16): asked clockwise, yes or no only, the yes takes every job |  | in | logic-test.js R36 |
| Two-volunteer dive (26): the two share all jobs, at least one each |  | in | logic-test.js R37 |
| Open briefing: talk about jobs, never about cards; one diver may take all |  | in | logic-test.js R38 |
| Two divers: Lantern 4 set aside, 14 cards to the drone, Lantern 4 shuffled back, 13 each |  | in | logic-test.js R15-16 |
| Two divers: the drone is a third team member (3-diver numbers); the Commander takes its jobs and plays its cards alone |  | in | logic-test.js R17-19, 21 |
| Two divers: a face-down drone card turns up only after its cover was played, after the trick |  | in | logic-test.js R20 |
| Dive 6: the team agrees on one diver for all jobs |  | in | logic-test.js R35 |
| Dives 10 and 13: Commander keeps all jobs or hands all to a willing diver; then signal before trick 1 |  | in | logic-test.js R33-34, 70 |
| Dive 19: Commander takes the hardest job first |  | in | logic-test.js R31 |
| Dive 25: Commander takes no job |  | in | logic-test.js R32 |
| Dive 8: nobody may win two more 9s than another |  | in | logic-test.js R99-100 |
| Dive 21: the same limit for 1s |  | in | logic-test.js R101 |
| Dive 12: no trick is led with Coral or a Lantern |  | in | logic-test.js R102-103 |
| Dive 23: the first winner always has more tricks than anyone; no signal before trick 2 |  | in | logic-test.js R71, 104 |
| Dive 27: the Sunstar 5 is the very last card played |  | in | logic-test.js R105-106 |
| Dive 32: four fixed jobs |  | in | logic-test.js R25 |
| Prediction jobs: state the number before the first trick, openly or secretly |  | in | logic-test.js R43-44 |
| Endless challenge after dive 32: difficulty 18, one higher after each win |  | in | logic-test.js R107 |
| Player counts 2 to 5; no published solo mode |  | in | logic-test.js R5-7, 15 |
| Only the last won trick may be looked at |  | in | book-test.js last trick |
| Missions may be played out of order |  | in | book-test.js dive picking |
| Used job cards are reshuffled only when the job deck runs out |  | in | rules-test.js job deck |
| A failure nobody could have avoided is not counted: swap jobs or deal again |  | in: free when it is proven with open cards that no sharing of the jobs and no order of play could win; what the search cannot finish counts. An unused flare is not held against the crew (ours) | rules-test.js unavoidable (4), avoidable |
| No talk or hints about your cards outside the signals |  | ours: a table rule: computer divers use only public knowledge; people are on their honour |  |
| Two divers: the players choose where the third member sits |  | in: chosen on the setup screen beside Team size | rules-test.js: two divers choose the drone's seat |
| Two divers: flare passing and number of shared narcosis tokens |  | not public: rule book does not say; we swap between the two divers and use one token |  |

### Stand-in Commander dives (2021, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Promo sheet (one card) | 1 | 1 | in: as a switch and a rules page; test: book-test.js | BOOK |
| Extra dives, played between dives 16 and 17 or alone | 2 | 2 | in: test: rules-test.js x1 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The logbook has 32 dives | adds: two more dives sit between 16 and 17 (dive 16a and 16b); each may also be played on its own | in | book-test.js logbook order |
| The holder of Lantern 4 is the Commander | replaces: 16a only: the holder of Lantern 1 is the Commander; if that diver holds all four Lanterns, deal again | in | rules-test.js x1 16a Lantern 1 |
| Dives are solved by job cards | replaces: 16a: no job cards; the Commander must win exactly 2 tricks, and those may hold no 7, 8 or 9 | in | rules-test.js x1 16a exactly 2 tricks |
| A dive is over when it is won | adds: 16a: after a success play it again, now with exactly 3 tricks (same limit); the dive has these two stages | in | rules-test.js x1 16a then 3 |
| The overall difficulty is fixed by the dive | replaces: 16b: the difficulty total equals the number of tricks: 13 with 3 divers, 10 with 4, 8 with 5 | in | rules-test.js x1 16b total |
| Job cards are read and done | replaces: 16b: jobs stay face down; only their difficulty number counts, the fronts are ignored | in | rules-test.js x1 16b face down |
| A diver wins when the jobs are met | replaces: 16b: each diver must win exactly as many tricks as the sum of the numbers on the cards they took (cards 2 and 4 = 6 tricks) | in | rules-test.js x1 16b sum |
| Jobs are taken Commander first, clockwise, with passing when allowed | exception: 16b: unchanged | in | rules-test.js x1 16b passing |
| Signalling, flare, set-up, player counts | exception: no change is printed on the sheet: normal rules | in | rules-test.js x1 signals and flare |
| A diver with no job has no condition | exception: 16b: a diver with no job must win no trick | ours: follows from the totals but is not printed | rules-test.js x1 16b a diver with no job |
| Two divers use the 3-diver numbers | exception: two divers: 13, the 3-diver numbers, the drone as third member; in 16a the drone never gets Lantern 1 | ours: sheet shows only 3, 4 and 5 divers | rules-test.js x1 16b total |

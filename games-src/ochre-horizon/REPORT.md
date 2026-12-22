# Ochre Horizon: rebuild of 22 Dec 2026 (gate by gate)

Replaces the older report. RULES-AUDIT, RULES-DIFF, BALANCE, STORY-DESIGN, COLDPLAY and the pictures of November in proof/ describe the old build.

## A. The real game: yes, with the gaps named
Table "real / ours / now" in rules-notes.md. Built: the real five goals and prizes by function, 1 to 5 players, solo, drafting as a visible choice, my own payment mix,
I choose who loses production (myself too), second places, shared win. Deck: 112 / 59 / 37, 35 cards with an action, tags and price bands of the published set.
Every sentence is rendered from the effect; a test reads each sentence, plays the card and compares. rules-test.js: 77 of 77.
Card designs, map bonuses and companies are our own. No expansions, no other maps. No independent person has checked the table: the same worker wrote it.

## B. Worth playing: numbers yes, one person's opinion
| Measure (gauntlet.js) | Limit | Now |
|---|---|---|
| random play against Normal | under 10 % | 0 % of 80 |
| always the hint against Normal | under 60 % | 50 % of 80 (55 and 48 % in earlier runs) |
| six plans, best to worst | 15 points | 41 to 51 %, 10 points |
| cities per seat | was 0 to 3 a game in all | about 4, 78 % of seats have 3 or more |
| cards played, generations | | about 24 cards, 14 generations |
| Easy / Hard against Normal | | about 1 in 8 (Easy, 60 games) / 56 % |
80 to 130 games each: plus or minus about 10 points.

**Laptop, full game by hand** (Normal, drafting). Plan: income, then cities with gardens. Won 94 to 89 in 14 generations; cities decided it (10 to 4). Best turn: sold
3 plants for exactly the credits needed to claim Mason. From generation 9 I bought no cards and only used projects, so the end was partly routine.
**Phone, first game by hand** (Easy). Plan: steel and building tags, then seas and gardens. Lost: 95 all, the rival had one credit more. The rival took the space I wanted, cut 3 of
my credit production and overtook me for Landholder. Easy was too strong for a beginner and is weaker since then.
Would I play again? Yes: both games were open until the last tile, and I would try science next.

## C. A place, not a form: yes for the most part
Every card and company has its own drawn picture (221 scenes from 149 motifs, src/pics.js). Open hand, mat with pegs and cubes, my cards in rows with a marker that turns, rivals across.
Squint test: planet, sun, landscape and hand read as a place. The points and goals signs on the left of the laptop are still dark wooden blocks.

## D. A stranger learns it: built, not tried by a stranger
One real game in four stages (src/first.js), free choice, each rule said once when it matters, an idea after 10 seconds. The ten puzzles and the story puzzles are deleted, so there is
no "Practise one rule" list (playbook 2.10).

## E. It works
e2e.js plays whole games with real taps: 1 to 5 players on the phone, 1 to 3 on the laptop, and the first game at both sizes. The scenario checks pass at 4 sizes (24 of 24). gate-wide: 0 failures.
Rival's move rests 1.5 s, planet never changes size, same title three times, Continue works.

## Not done, not looked at
- scripts/prepush-gate.sh stops at guard.py because of a file of another game over 120 KB. gate-wide was run directly on the staged page instead.
- The computer reaches the solo goal in about 1 of 20 games or less; whether a person can is not known.
- Safari on a real iPhone, sound by ear, landscape phone (it asks to turn the phone).

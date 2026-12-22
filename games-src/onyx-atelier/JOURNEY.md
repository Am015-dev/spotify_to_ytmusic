# Onyx Atelier: the journey "The Locked Box"

Words `journey-story.json`, stops `campaign.json`, scenery `src/place.js`, win rates `journey-sim.js`. The quick game is unchanged.

## The question
**What is in the box?** Mistress Odile gives me a locked box for the Guild Master at the palace. "A lid, four sides and a lock."
**The truth:** a plain pebble. The Guild throne has one short leg and has wobbled for thirty years. Odile is the Guild Master. She asked every apprentice for a
stone to put under it; each looked inside, lost the pebble or threw it away, was ashamed and never came home. Any pebble from the road would have done.
And mine is not the one from the box: Pip dropped that one into the harbour.

- Twist 1 (after stop 10): the box comes open, and it is only a pebble. Twist 2 (after stop 15): every rival on this road once carried the same box.
- Laid out early: "a girl in a hurry had one" (2), do not take it over a bridge (6), swapped for a dance (7), an old bit of string (10), the pebble was washed (11), it
  has a stripe (12), "I must tell you something about the pebble" (19).

## The people
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | to be a master | cannot leave a lid alone | short and blunt |
| Pip, the funny one | to be somebody | cannot keep a secret | in threes, the third is food |
| Mistress Odile | her apprentices back | tells half the truth | dry |
| Corwin Thale, the one who changes | crowns and order | hides behind rules | in numbered rules, until he says "I was afraid" |
| Saffi Vane | to get there first | never stays | without the first word |
| Lady Verena | to be loved at court | gives things away | "darling" |
| Bastien Coil | to lose nothing | cannot let go | about his things |
| Marta Flint | good digging | deaf from hammers | IN CAPITALS, whispers once |

## What grows
An empty master's chain. Every loser pays with a stone: 20 stones, seen on the map and in "My chain". At the end the full chain is what makes me a master.
There is no market: the only things to sell here would be strength (unfair) or a list of colours. Card backs are won and chosen beside the chain.

## The stops
Own rules hold for both sides. Difficulty is only how well the rival plays (`opponent.skill`).

| # | Id | Stop | Rival | The one new thing |
|--:|---|---|---|---|
| 1 | c1 | The Mine Gate | Pip Larkin | Take 1 to 3 gems that touch in a line, then buy a jewel. |
| 2 | c2 | The Lamp Room | Marta Flint | Both start with a Ring. A jewel makes its own colour cheaper. |
| 3 | c3 | The Gold Seam | Pip Larkin | Take a gold coin to keep a jewel for later. |
| 4 | n1 | The Short Shift | Marta Flint | A short game: both of you need less to win. |
| 5 | c4 | The Deep Vein (boss) | Marta Flint | A rival with a plan: 10 points on one colour win the game. |
| 6 | c5 | The Fast Cart | Saffi Vane | Powers: some jewels do a trick once, when you buy them. |
| 7 | n2 | A Favour for a Favour | Lady Verena | Both start with a Favour: it takes any one gem before your move. |
| 8 | c6 | Tea with the Duchess | Pip Larkin | Both start with a Ring with 1 crown. At 3 crowns you choose a patron. |
| 9 | c7 | Full Drawers | Bastien Coil | Nobody can keep a jewel here, so nobody gets gold. |
| 10 | c8 | The Hoarder (boss) | Bastien Coil | A rival who keeps what you need. Buy it before he can. |
| 11 | n3 | Low Tide | Saffi Vane | Only 9 gems lie on the board. Refill brings the rest, and gives your rival a Favour. |
| 12 | c9 | Customs | Corwin Thale | Nobody may hold more than 8 gems at the end of a turn. |
| 13 | n4 | Seasick | Lady Verena | No patrons today. Crowns only count towards 10. |
| 14 | c10 | The Gold Fare | Saffi Vane | Both start with a gold coin. It pays for any gem, pearls too. |
| 15 | n5 | Rule Six (boss) | Corwin Thale | A rival who counts only crowns. Ten of them win. |
| 16 | n6 | One Colour at Court | Lady Verena | One colour is enough today, for both of you. |
| 17 | c11 | The Palace Guard | Corwin Thale | No points today: both of you race for crowns. |
| 18 | n7 | The Cloakroom | Bastien Coil | Each of you can keep only 1 jewel at a time. |
| 19 | n8 | The Last Evening | Pip Larkin | No new rule: Pip has learned from you. |
| 20 | c12 | The Guild Throne (boss) | The Guild Master | A rival who can win in all three ways. Watch every counter. |

"Go on" after two losses leaves a gap in the chain; a later win still brings the stone. An old save of the 12-stop story keeps its place, seals and card backs: the new
stops before its place count as done.

## How hard
`node journey-sim.js 120`: a sensible beginner (skill 0.55: sees the good plans and a rival about to win, but two turns in five plays a so-so plan) against the rival's
skill. 120 games per number (240 at stops 2, 4, 10, 11, 16 and 17), so each is right within about 9 (6) points; the script's limits leave 2 points for that. Aim on Medium: from 82 % at stop 1 to 40 % at stop 20; Easy 15 up, Hard 15 down.

| # | Stop | Easy | Medium | Hard | Turns (both) |
|--:|---|--:|--:|--:|--:|
| 1 | The Mine Gate | 94 % | 75 % | 64 % | 60 |
| 2 | The Lamp Room | 90 % | 80 % | 66 % | 53 |
| 3 | The Gold Seam | 90 % | 83 % | 63 % | 59 |
| 4 | The Short Shift | 91 % | 77 % | 64 % | 42 |
| 5 | The Deep Vein | 87 % | 70 % | 61 % | 59 |
| 6 | The Fast Cart | 85 % | 72 % | 64 % | 59 |
| 7 | A Favour for a Favour | 84 % | 72 % | 51 % | 61 |
| 8 | Tea with the Duchess | 79 % | 65 % | 50 % | 53 |
| 9 | Full Drawers | 79 % | 60 % | 47 % | 64 |
| 10 | The Hoarder | 81 % | 62 % | 40 % | 60 |
| 11 | Low Tide | 70 % | 56 % | 44 % | 59 |
| 12 | Customs | 72 % | 55 % | 39 % | 61 |
| 13 | Seasick | 69 % | 60 % | 43 % | 66 |
| 14 | The Gold Fare | 74 % | 56 % | 40 % | 58 |
| 15 | Rule Six | 63 % | 47 % | 36 % | 59 |
| 16 | One Colour at Court | 66 % | 51 % | 39 % | 55 |
| 17 | The Palace Guard | 56 % | 43 % | 30 % | 75 |
| 18 | The Cloakroom | 61 % | 42 % | 29 % | 60 |
| 19 | The Last Evening | 57 % | 43 % | 33 % | 60 |
| 20 | The Guild Throne | 53 % | 38 % | 20 % | 60 |

# Meadowfold journey: "Eleven Rooms", 20 games up a valley

The normal game is untouched. The journey is files on top: `src/journey-data.js` (stops, goals, strengths), `src/journey-art.js` (animals, things, homes, backdrops, all drawn),
`src/journey.js` + `.css` (map, cards, results, rewards, album), `journey-story.json` (all words, on `shell/gx-story.js`), `journey-sim.js` (measures difficulty).
`engine.js` and `ai.js` have settings (pockets, animals, rival skill, taste, goal) that only the journey passes; without them every move is the same as before.

**The question, first minute:** all the houses of the valley went in one night. Where did Pip's go, with its eleven rooms?
**The truth:** nothing was stolen. Elda, the Warden, carried twenty houses up the hill, away from the flood. Nineteen are fetched. The last one is a teapot with a chip, and Pip
says "not mine", because Pip has told everybody that it was a palace. Elda is ashamed of the chip, Pip made it, in March, with a nut.
**What changes:** I look for a thief and find a rescuer; what kept Pip from home was Pip's own story. "One room. And a very big garden."

| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, a badger who builds valleys | houses in an empty valley | believes people | dry and kind |
| Pip, a mouse with a door (funny, and the one who changes) | home | makes it bigger every time: 11, 14, 16, 22, 30 rooms | grandly |
| Hazel, squirrel | what is owed | counts friends in nuts | in lists; later gives a nut away |
| Flint, goat | to sit down | eats the evidence | three words at a time |
| Juno, fox, the forest office | order | answers only what is asked | "Nobody asked." |
| Elda, deer, the Warden | that the last house goes home | cannot say what she did wrong | quietly |
On the road: Barley the rooster (SHOUTS, has a terrible draught), Brook the beaver (sucks his teeth, "Tuesday"), Granny Tor the ram (mixes up the days).

Early and late: water runs downhill (4), the houses went up (**twist 1**, before 11). Barley's draught (5) is Pip's door (the end). "Mind the spout" in a dream (14). One umbrella in
Hazel's list (6), handed over by Tor (15). "Found: one small..." and the rest eaten (11). **Twist 2** after 16: one teapot is left, "not mine". 18: Pip is gone, the door is not.
What is told is the rule: small homes (2), islands (3, 19), one long river (4), everybody needs a roof (8), three pockets in a dry spell (9), big neighbours (12), two peaks to
see from (13), alone while they sleep (14), something of everything (17), hurry, by six (18).

## The map
One valley that climbs in three steps: Clover Meadow, Willow River (the dam with the lake behind it), Stone Hills, Crown Forest with the oak hall. Laptop: one screen, the road bends
twice. Phone: bottom to top. Every stop won puts a home beside the road, the last one is the teapot. You and Pip stand at the next stop. Scenery is thrown on the land and kept only
where it covers no road, stop, sign or water (`land()` in `journey.js`).
Easy, Medium, Hard are for the whole journey and can be changed at any time. After two losses at a stop: easier game, or "Go on".
No coins: they would be a list of numbers here. What grows is the valley, the album and the things on your table.

- One flower = reached the goal with the easier game, two = on your level, three = with the stop's score as well. Any stop can be replayed.
- A stop opens when the one before it has a flower or was left behind. An easier game counts, so nobody is stuck.
- Rewards lie on the table in every game: token sets (7, 13, 20), board woods (5, 10, 15, 20), card backs (2, 8, 11, 16). The album keeps every animal you housed.
- No points shop, no timers, no daily tricks.
- House rules (not in the real rules) are named on the card: 3 pockets (stop 9), chosen animals (stops 2 and 12). Goals instead of winning: stops 4, 8, 13, 14, 19.
- Saved twice (`mf_journey` and a backup), a journey game in progress has its own save, so it never overwrites a normal game.

## Measured difficulty (23 Dec, `journey-sim.js`, 200 games per stop and level)
A simulated sensible beginner plays the player's seat: it sees good moves, but often takes the second best one, and is pulled toward the stop's goal the way the Hint is. It always
starts. With 200 games a number can be off by about 7 points either way. Only the rivals' strength (`s`) and the goals (`n`) change with the level; nobody starts ahead.

| Stop | New | Easy | Medium | Hard |
|---|---|---|---|---|
| 1 The First Gate | A full game against a gentle rival. | 96% | **90%** | 79% |
| 2 Small Homes | House rule: only animals with small homes, 4 tokens at most. | 93% | **85%** | 62% |
| 3 Island Side | Island side: each island is worth 5. Your empty valley is one island, so you both start with 5. | 91% | **81%** | 61% |
| 4 The Long Brook | A goal instead of winning. Only your river counts here. | 95% | **78%** | 56% |
| 5 Barley's Farm (boss) | A boss with a taste: Barley loves yellow fields. | 91% | **75%** | 59% |
| 6 Hazel's Ford | A better rival: Hazel wastes few tokens. | 93% | **79%** | 66% |
| 7 Three at the Table | Two rivals at once. | 93% | **80%** | 48% |
| 8 Full House | A new goal: winning does not matter, full homes do. | 89% | **79%** | 54% |
| 9 Three Pockets | House rule: 3 pockets on the table, not 5. | 88% | **74%** | 54% |
| 10 Brook's Dam (boss) | A boss with a taste: Brook loves long rivers. | 82% | **62%** | 48% |
| 11 Spirit Night | Spirit cards: each player keeps one for a bonus. | 88% | **63%** | 56% |
| 12 Grand Homes | House rule: only animals with big homes, 4 tokens or more. | 86% | **64%** | 49% |
| 13 Tall Stones | A goal instead of winning: tall mountains, 3 tokens high. | 84% | **55%** | 61% |
| 14 Alone in the Hills | No rival. Solo rules: 3 pockets, 3 cards, unused pockets go away. | 73% | **63%** | 42% |
| 15 Granny Tor (boss) | A boss with a taste: Tor loves mountains. | 75% | **56%** | 35% |
| 16 Juno's Glade | A strong rival: Juno looks at every spot. | 73% | **52%** | 43% |
| 17 A Bit of Everything | No weak spots: points from many kinds of land. | 80% | **47%** | 29% |
| 18 The Narrow Pass | A small lead is not enough. | 74% | **47%** | 30% |
| 19 Rain on the Islands | Island side again, and a goal instead of winning: islands. | 69% | **41%** | 44% |
| 20 The Warden (boss) | The last boss: Elda is the best player here, and loves animals. | 64% | **45%** | 28% |

Stops 13 and 19 are about as hard on Hard as on Medium: their goal is a small whole number, and one more is out of a beginner's reach. The easier game at the stops with a goal and
at the bosses: 67 to 93 % on Medium (60 games each).
A rival's strength is smooth: `ai.js` rounds the "drops a mistake" step by chance for journey seats only. Before that .72 gave 70 % and .80 gave 48 %.
Third flower: about what the best fifth of a good player's games reach.

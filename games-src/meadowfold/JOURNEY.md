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
- House rules (not in the real rules) are named on the card: 3 pockets (stop 9), chosen animals (stops 2 and 12).
- Saved twice (`mf_journey` and a backup), a journey game in progress has its own save, so it never overwrites a normal game.

## Measured difficulty
Being measured with `journey-sim.js`; the table follows.

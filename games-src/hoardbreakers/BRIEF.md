# Hoardbreakers: a co-op dungeon adventure (started 22 Dec, owner: "start the building, stick to the playbook")

One to five heroes go under a mountain. The dungeon is laid tile by tile as they explore, monsters step out of the dark, a d20 decides every blow,
and at the bottom sleeps a red dragon on its hoard. Everybody wins or loses together. The owner plays alone or with somebody on the sofa.

`../PLAYBOOK-MISTAKES.md` wins over everything here. The rules that decide this game: 2 (staged first game), 3.0, 3.3, 3.5, 3.5b, 3.12, 4.0, 4.1b, 4.5, 4.6,
4.7 to 4.14. Copy the solutions of meadowfold (calm table), crown-city-smash (journey map, richness of drawing), twin-thrones (staged first game).

## The real table (what a player sees and does with his hands)
- The dungeon in the middle: a start tile, then square tiles of 4 x 4 spaces joined edge to edge, growing in all directions; walls, pillars, a bone pile or
  mushroom mark where the monster appears, and an arrow in black or white.
- A figure for my hero, figures for monsters (three of each kind) and villains, the great dragon on a base of 2 x 2 or larger.
- In front of me: my hero card (armour, hit points, speed, surge value), my power cards (at will, once a day, utility; used ones lie face down), my treasures,
  the monster cards I drew and now control, hit point tokens, conditions.
- Beside the board: the tile stack, the decks for encounters, monsters and treasures with their discards, the shared healing surges, the pile of beaten
  monsters that is our experience, the d20.
- Hands: move the figure, throw the d20 at a monster, flip a power, pull a tile and lay it at the edge, draw the monster that stands on it, run the monsters by
  the small orders on their card, draw an encounter with a groan.

## The turn (public rules; compare with the published rule book and write every difference into rules-notes.md)
1. Hero: move and attack, attack and move, or move twice.
2. Exploration: standing at an open edge, I draw the next tile, lay it with its arrow towards my tile, and put a monster on its mark; I now control that monster.
3. Villain: no new tile, or a tile with a black arrow = one encounter card. Then the villain acts, then each monster I control, by the first order on its card
   that fits. A monster kind held by two players acts on both turns.
Hits: d20 + bonus against the armour class. Beaten monsters give a treasure (one per turn) and lie in our experience pile. 5 experience cancel an encounter;
5 experience with a natural 20 make a hero level 2. A hero at 0 hit points uses a healing surge at the start of his turn; two surges for all; none left = lost.

## Parts and shared ids (data.js and art.js use exactly these)
- Heroes: `cleric`, `fighter`, `paladin`, `rogue`, `wizard` (own names, faces and voices; different build, age and temper).
- Monsters, three figures each: `newt` (small lizard trapper), `archer` (tusked archer), `brute` (tusked club swinger), `cultist` (hooded dragon worshipper),
  `digger` (deep dwarf guard), `jelly` (floating, tentacles), `murmur` (slime of many mouths), `fiend` (ember soldier with a blade), `bear`, `viper`.
- Villains: `dragon` (the great red one), `chief`, `captain`, `ogre`, `witch`, `statue`, `shade` (a living shadow). Seven in all; no known creature of a brand.
- Tiles: start tile plus 40, `t01` to `t40`, plus named chambers. Decks: encounters, monsters, treasures, powers: the published number and mix of kinds
  (we learned today that "included" means counted against the published set). Card texts, names and numbers that are not public are ours: say so.
- Never a brand's names, creatures or art; no original game's, publisher's or designer's name anywhere in the repo.

## Files
`hoardbreakers/src/`: `data.js` (ids, numbers, texts), `engine.js` (node-safe, one JSON state, no drawing), `ai.js` (companion heroes), `table.js` + `table.css` (the
screen), `first.js` (staged first game), `scn.js`, `dev.js` (GXDEV_ACT as in the other games), `art.js` (all drawing). `build.py` as in vinegrave; register the slug
`hoardbreakers` in scripts/build-all.py. NOT on the shelf (games/index.html) and no files under games/ until the owner says yes.

`art.js` gives SVG strings with a transparent ground, all in one style and light:
`HBART.hero(id, pose)`, `HBART.monster(id, pose)`, `HBART.villain(id, pose)` (standing figures on a base, feet at the bottom centre; poses `stand`, `strike`, `hurt`,
`down`), `HBART.face(id)` (portrait), `HBART.tile(t)` (one tile seen from above at a slight angle, from its data: exits, walls, pillars, mark, arrow),
`HBART.card(kind, id)` (picture of a card), `HBART.back(kind)`, `HBART.d20(n)`, `HBART.token(id)`, `HBART.world()` (the cave around the board), `HBART.title()`.
An owner's picture `art/<id>.webp` wins over the drawing when it exists.

## Order of work
1. Slice (first thing the owner sees): one hero of mine plus one companion, first adventure, staged first game, both of his sizes, rich as the journey map.
2. All five heroes, all decks, level 2, two to five heroes, all tiles and villains.
3. The adventures as one journey on a drawn map of the mountain (3.9 to 3.11): easy to hard, a story in two sentences per stop, the dragon at the end.
The measure of fun: every turn has a question worth thinking about (explore and wake something, or stay and be ambushed? spend the daily now?), every d20 is a
small drama, and after a loss I want to go in again. Win rate of sensible play: easy 75 %, normal 55 %, hard 35 %, simulated.

# Emberclimb: art bible of the tavern look

Owner, 22 Dec 2026: "something more to fit on table of a taverna, the tokens should be like items of a taverna table warriors would play with, stones, leafs etc."
**The heroes sit in a tavern in the evening and play their own adventure on the table.** Owner 22 Dec: "Tavern look, yes". It is the only look: the older one and its styles are deleted, there is no switch. Pictures: `proof/tavern/` (sheet2 = every screen at both of his sizes).
See it: `?scn=ec-tav-fight`, `?scn=ec-tav-map`, or play.

## One thing for each meaning (published token, its number, our thing)
The same thing on the table, in a foe's plan, in explanations. No two are alike in shape and colour. Every one says its name and what it does when touched.

| Token of the game | Limit in the box | Thing | Shape, colour |
|---|---|---|---|
| Health, 1 | hero 9 or 10, foe up to 9 beside the tens | red berry, for heroes in a row of hollows cut into the wood | small ball with a stalk, red |
| Health, 10 | foes only | little apple with a leaf | larger, red and yellow |
| Energy | 6 | glowing ember in an iron dish; spent = grey ash coal | broken lump, orange / grey |
| Block | 20 | half a walnut shell with a nail boss | wrinkled dome, light brown |
| Strength | 8 | two horseshoe nails | thin, iron |
| Weak | 3 | wilted leaf | flat, curled, ochre |
| Vulnerable | 3 | acorn with a crack | egg in a cup, shiny brown |
| Poison | 30 | cap of a green mushroom, white dots | dome on a stem, green |
| Shiv | 5 | fishbone | comb, bone white |
| Miracle | 5 | blue glass bead with a hole | clear ball, blue |
| Orbs: Lightning / Frost / Dark | one of each kind a slot | amber / clear quartz / sloe | flat yellow / tall pale blue / round black-violet |
| Stance: Wrath / Calm | 1 | red pepper / sprig of lavender | long red / violet spikes |
| Cube of the Clear Spring | 2 | thimble cup of spring water | cup, blue surface |
| Spikes | - | burr | ball of hooks, green brown |
| Gold | - | bent copper coins with a crown | flat discs, copper |
| The die | 1 for everybody | carved bone die | cube, bone, six real faces |
| A foe attacks | - | flint arrowhead | grey triangle |
| A foe waits | - | feather | long, light |
| Every number | - | slice of a birch branch | white disc, bark rim, dark figure |
| Rooms: fight, elite, rest, shop, event, chest, boss | 12 rows and the boss | grey, dark red jagged, orange, long blue, white, ochre, large black stone, each with its painted sign | - |

Health also stands as a number on the wood, never only as berries. Whose turn: a white chalk circle under the figure. Who can be hit or is acting: a red one. Nothing glows but fire.

## How it is made
- `tools/tavern/` is the workshop: every picture is our own model, built by script and photographed under one light (Blender as a Python module, `pip install bpy`; nothing downloaded, nothing traced).
  `kit.py` materials, knife, light, camera; `tokens.py` found things, papers, cards, hide, stones; `figures.py` and `foes.py` the carved people; `relics.py` relics and potions; `scene.py` table and hearth; `flat.py` what is burned, chalked or brushed;
  `pack.py` PNG to webp under 120 KB; `run.sh` all of it. One picture again: `FAST=1 python render.py fig out gnawer`.
- Pictures lie in `games/emberclimb/media/tav-<name>.webp`. A figure is named after its id (`tav-gnawer`). All 4 heroes, 64 foes, 83 relics and 22 potions have one. Card pictures, the four portraits and nine event paintings stay paintings, toned to the paper; the other events show things from this table (EVT in tavern.js).
- `src/tavern.js` (in the closure of ui.js) lays the table, `src/tavern.css` is the only style sheet of the game. Rules, texts, ids and gestures are those of ui.js.
- `node tools/tavern/look-test.js` plays it with real taps at four sizes and measures the first draw (limit 150 ms).

## The screens
| Screen | What lies there |
|---|---|
| Title, setup | the heroes stand along my edge of the table, some foes face them; a chalk circle round the chosen ones |
| Map | the tower in charcoal on a nailed hide, a stone for each room, the figures walk |
| Fight | one row per hero, his foes on the right; my edge: iron dish with embers, both piles, the die, the red board that ends my turn; pouch, bottles and coins on the left |
| Reward | the beaten lie on their side; new cards beside my heroes |
| Shop | the pedlar has spread his red cloth; each ware has a paper with its price |
| Campfire | we have turned round to the hearth of the tavern, the dog too |
| Event | the storyteller's slip, his picture, the answers cut into boards |
| Boss | he steps on the table alone, large, with his name on a board  |
| Victory, defeat | who won stands, who lost lies |

Little room on a phone (three or four rows, or several foes to a row): the figure stands beside a short slab, health is the number and one berry.

## Rules
- One candle, on the left. Shadows fall to the right, also under tokens and cards. Table and things are warm; only the shadow side is a little blue.
- The middle of the table is calm: wood, a few crumbs, old rings. Mugs, bread, pipe, dog and gauntlet stay at the edges.
- Figures are whittled, not modelled: flat cuts, paint worn off to the wood, a slice of a branch under the feet. Heroes have a thread of their colour round it, foes bare bark.
  Add something from the kitchen: thimble, spoon, fork, pot lid, fishbone, cork, feather, nail.
- Heroes look right, foes left. A foe is known by its outline first. Test: 60 px, still the rat.
- Text stands on wood, paper or birch, dark on light, 16 px and more (14 for labels under the piles on a phone). No box, no panel, no glow, no text on the bare table except the short labels at my edge.
- Cards: rag paper, dog ears, a painted edge (attack red, skill blue green, power ochre, curse violet, status grey), the cost burned into the corner, the picture brushed on with a ragged edge. One card back for all.
- Size on the owner's laptop (last block of tavern.css, from 1701 x 881 on): title buttons 28 px, hero figures 372 px wide, cards to choose from 25 to 35 % of the height, nothing under 18 px.
- One line says what to do now. It stands right above my hand (on the map under the hide) and never moves.
- A choice is laid ON the table: `onTable()` brings the wood with it, nothing is darkened. Small choices are one slip (`.few`) that leaves the foes' plans in view. "Who gets it?" is answered by touching the figure.
- An explanation is a slip beside the thing (`besides()`), not in the middle. The first time a token lies there it says once by itself what it is.
- The owner's card pictures stay wired; they are only toned to the paper.

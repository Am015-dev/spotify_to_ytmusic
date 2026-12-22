# Basileia: art bible

**Paper craft with the wit of a comic book** (owner, 22 Dec: "maybe a more paper craft style to feel like the board game but with a comic relief, maybe like a comics pin-up").
A war table somebody built from cut and folded card. Shown with `?look=paper` until the owner has said yes; without it the drawn table appears.
Proof: `proof/paper/` (sheet.jpg = old beside new). The prompts of the older painted look stand in `ART-MAP.md` and `ASSET-SLOTS.md`.

## How it is made
- `src/paper.js` the scissors: pens (`P` straight cuts, `B` soft cuts, `E` disc, `L` strip, `D` path, `G` moved and turned, `Zm` scaled, `M` mirrored), the glue, and the drawer:
  `PC.def(name, drawing, size)` once, `PC.img(name, ...)` wherever it is shown. What the screen asks for is cut first, the rest in the pauses, 12 ms at a time.
- `src/paper-folk.js` the peoples. `src/paper-land.js` trees, mountains, cities, sea. `src/paper-map.js` the board. `src/paper-battle.js` the field, my hand, the comic page.
  `src/paper-page.js` title, victory, defeat and the cut letters. `src/paper-lead.js` thirteen leaders, their faces and posters. `src/paper-cards.js` card pictures. `src/paper.css` the rest.
- Marks on a piece: `h` height over the piece behind (0 = printed flat), `f` a fold (right side in the shade), `t` torn edge, `a` opacity.
- table.js, land.js and battle.js ask `window.PC` at the top of the function that owns the thing (`PC.figure plaque stand city land scenery fight palm backdrop theEnd leader leaders face whenCut`). Where a piece stands, what is written on it
  and every rule stays with them. No layer file that re-defines their functions: guard.py refuses it, rightly.

## Rules
- No outline, ever. A thing is seen by its edge, its shadow and the colour behind it. One lamp, upper left, warm; also a figure that is turned round is lit from there (`bm-`, `p-m` pictures).
- The ground is calm: pale sheets, one per people, a coloured strip where a side's land ends. Scenery stands only where no piece and no name will ever stand (`busy` in paper-map.js).
  Two groups a region at most. If the board looks full, take scenery away, never information.
- Every people is one shape before it is a colour. Test: fill it black, look at 60 px.
  Monk = bell with a frying pan. Smith = block under a hammer. City guard = disc under a plume. Farmer = hat with a hen. Thrakan = a horse with an opinion. Courtier = a parasol (he fears the sun).
  Lamp cultist = cone with a lamp on it. Corsair = belly and sabre. Lamp Wraith = a bat on threads. The relic = a tired mule, a monk who pulls, a boy who pushes.
- Every people builds its own way: gold domes, white walls with green cones, grey towers with a chimney, thatch and a windmill, brown halls and a yurt, teal onions, black walls with red spires, a tower with a lamp.
- Stand of a piece: blue card = Empire, wine red = Night Court, gold = relic. Shield, diamond and ticket keep their shapes from table.js.

## Cards and leaders
- A card scene is one line of words in `cardart.js` (`night|b:fort 60 104 1.5 #3f6b3a|f:archer 130 110 1.6`). paper-cards.js builds the same line as a stage of card: change the line, both looks follow.
- One style (owner, 22 Dec): in the paper look all 96 cards are scenes of card, also the 30 that had a painted picture (`PAPER` in cardart.js, by card id). The paintings stay in `?look=old`;
  `src/art/cards/own-<card id>.webp` still wins in every look. A picture that is not cut yet is a plain sheet, a medal shows its sign: never empty, never the old drawing.
- A leader has one shape and one joke; name and power are read from `CHARS`. A tap on the face in the hero window opens the poster. The jokes stand in `WHO`.

## The comic
- People are funny without a word: posture, size of a hat, what they carry. They never look at the player for applause.
- A big moment is one page: two halves torn by a jagged white gap, speed lines, one figure a side in a proud pose, fully dressed, behind it the army **in its true number**, a sound word of cut letters, one dry line of 12 words at most.
- The line is true (numbers, who attacks, walls or field). The threat stays real: no enemy is stupid, only vain.
- The page never hides information: place, odds and troop numbers lie above it. It goes by a tap, by itself after 3.2 s, and at once when dice lie on the ground or a question is asked.
- Speed lines are uneven strips of the ground's own colour. Never even red and white rays round a disc.
- A city or stronghold that falls and the relic when it is found get one page each (`PC.moment`, asked from `playEvents` in table.js): who, what, one dry line. Gone by a tap or after 2.6 s, 1.3 s when I must tap the map next.
- One page for one place in one round, also when the odds are only looked at.
- No text in pictures except the sound word (letters `AB` in paper-battle.js). No emoji, no photo, no other brand's look.

## Drawer (`PC.C`)
ivory cream sand kraft wood bark / red wine rose orange gold butter / green pine moss teal mint / lapis navy sky purple plum night lilac / skin tan brown grey iron steel. Land: `PC.GROUND`. Only lamp, fire and gold are bright.

## Measures
A figure is 256 x 276 with its feet at 114,248 (others say so: `ax`, `ay`, `w`, `h`), shown at .26. A city is 240 x 256, ground at 240. Bitmaps are cut at the size they are shown.
Measured 22 Dec in a browser without graphics card: everything cut 2.5 to 5 s after the title appears, then war and battle paint about 30 ms after the game's own work, at both sizes.

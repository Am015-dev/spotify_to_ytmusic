# Hoardbreakers: art bible

## Three directions
### A. Lantern theatre
Cut paper figures on sticks, black silhouettes with small lit windows of colour, layers of card behind one another.
Light comes from behind; the cave is a row of paper arches. Two or three colours a scene. Joints are visible pins.
Strong mood, cheap to draw, very clear outlines. But the faces are lost, all monsters turn into the same black,
and the board seen from above does not fit a stage seen from the front.
### B. Old map ink
Brown pen lines with hatching on parchment, a wash of one colour per kind, figures like the drollery in a book margin.
The dungeon is a plan that draws itself as we walk. Charming on a card, elegant on the laptop.
But at 60 px hatching becomes grey dust, there is no light and no dark, and a cream page is once more a document, not a place.
### C. Painted lead by torchlight (chosen)
The figures are the toys of the real game: chunky, hand painted, big heads, big hands, far too big weapons, each on a turned base.
Everything is lit by one torch at the upper left against a deep cold cave: warm on the left, plum in the shade.
Three flat tones per shape (light, colour, shade) and one thick plum outline. Every hero is a joke you understand without words.
It is the boldest: strong colour, strong shapes, comedy, and it stays readable at 60 px because the outline and the silhouette do the work.

## Rules of C
- Line: plum `#2a1830`, never black; 4 units on a 200 x 240 figure, round joins. Inner lines 2.5. No thin decoration that vanishes at 60 px.
- Shapes: about two and a half heads tall. One big idea per figure: Sefa the hat, Berta the axe, Anselm the moustache, Fitch the hood, Isaude the bun with its steel pin. Test it as a black shadow first.
- Light: from the upper left, always, also when a figure is turned round. Light tone leans to `#ffd9a0`, shade to `#2b1a52`. No blur, no glow for its own sake.
- Only fire, magic and gold may shine. If everything shines, nothing does.
- Cave: cold and dark, `#151a36` to `#2f4668`, mushrooms teal `#5fd0c0`. Tiles: warm stone `#9a8a94` when lit, `#575478` when dark.
- Warm accents: torch `#ffb347`, gold `#f2b632`, dragon red `#c9302c`.
- Heroes: cream and teal (cleric), red (fighter), blue steel (paladin), green (rogue), violet (wizard). The rim of the base has the hero's colour.
- Monsters look left, heroes look right. Monster bases have a dark rim with one, two or three studs for the three figures of a kind.
- Standing: feet on the middle of the base, `HBART.box(id)` gives size and anchor. A weapon may reach over the edge of the box.
- Poses: stand (temper), strike (leaning in, the weapon far forward), hurt (leaning back, eyes shut), down (flat on the base, crosses for eyes). Never blood.
- Floor from straight above, walls with a front we can see: exact joins, and the figures still stand up.
- Our own creatures: tusked folk are boar people, the slime has mouths and no eyes, the floating one is a lantern jellyfish. No brand's look.
- No text in pictures, no emoji, no photo.

## Tile data
t = {id, exits:'NESW' (any of), walls:[[x,y]] solid spaces, pillars:[[x,y]], mark:[x,y], markKind:'bones'|'mushroom', arrow:'white'|'black', dir:'S', feat:[[kind,x,y]],
name, room, theme, start, rot:0..3 quarter turns clockwise (walls keep facing us, so never turn a tile with CSS), lit:false}; x and y run 0..3 from the top left.
feat: water lava pit bridge door chest runes rubble mushroom bones gold fire crystal barrel crate spikes egg books altar throne cage cauldron coffin statue rail cart stairs carpet pillar
room (or a word of it in name): hoard throne altar forge books kitchen crypt garden cell lake mine statue   theme: stone moss mine crypt cult crystal ember

## The table
What lies at my edge (large hero, pack, shield, bowl, shelf, fog) is in `src/art2.js`, drawn with the pen of `art.js` (`HBART.pen`). Large pictures take a finer line (`iw`).
On a tile a figure is good at .8 to .9 space for 100 units of its width; weapons reach over the box (overflow is visible, do not clip).
A power needs its hero in the id ('cleric-heal') or as kind. Give each card of a deck its own pic and no two are alike.

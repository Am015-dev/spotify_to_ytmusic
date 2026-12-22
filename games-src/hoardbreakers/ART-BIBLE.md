# Hoardbreakers: art bible

**Paper craft** (owner, 22 Dec: "very ugly designs. maybe more paper craft style?"). A pop-up book somebody built with love: everything is cut from
coloured card, folded, glued and stood up on a tab. The owner said yes on 22 Dec, 18:02; it is the only look. Pictures of it: `proof/paper/`.

## How it is made
- `src/paper.js` is the pair of scissors. It reads a drawing (svg text made with `src/pen.js`) and builds it once as a bitmap: each filled shape is one piece of card
  with a hand-cut edge, grain, a light rim to the lamp, a shadow on what lies behind it.
- One file a subject, each under 120 KB: `pen` (how a shape is written, small parts), `things` (what lies about, treasures, die), `heroes`, `monsters` (with the
  villains), `pack` (my edge: large hero, pack, shield, bowl), `mountain` (map, places, fates), `tiles` (with torch, rim, things on a tile), `cards` (with backs and tokens),
  `scenes` (title, camp, cave, ledge), `road` (altar, Red Gate, villagers, tokens, the thirteen places of the road, boons, market). A file names what it borrows in its first line. `node art-test.js` draws every picture of the game once.
- A new card gets a line in `ENC` or `POWER` of cards.js: its picture shows what its name says, and no two of a deck are alike.
- A shape can carry marks: `data-h` height over the piece behind, `data-f` a fold (its right side lies in the shade), `data-t` torn edge, `data-k` corrugated
  card, `data-g` printed flat, `data-s="0"` keep the colour. Helpers: `p` straight cuts, `b` soft cuts, `e` disc, `f` fold, `up` height, `brad` paper fastener,
  `tab` the foot, `limb`, `rod`, `dots` eyes.

## Rules
- No outline, ever. A thing is seen by its edge, its shadow and the colour behind it. If it needs a line, it needs another piece.
- Straight snips. 5 to 25 pieces a figure, big ones first. One or two folds down the middle do the modelling; no painted shading.
- Every figure is one shape before it is a colour: Berta a block, Anselm a bell with a moustache, Isaude a tower, Fitch two ears, Sefa a cone under a cone.
  Test: fill it black, look at 60 px.
- Faces: two punched dots, folded nose, glued cheeks, a cut mouth. No white cartoon eyes, no pupils that look sideways. Hurt = > <, down = x x.
- Feet stand on a folded tab in the hero's colour; monsters on a plum tab with one, two or three punched holes. Joints are brass fasteners.
- One lamp over the desk, upper left, warm. All shadows fall to the lower right, also on a figure that is turned round. Height is honest: what is nearer casts further.
- Only lamp, fire, magic and gold are bright. Fire is three layers of orange, yellow and white tissue; glow only round real lights.
- Paper drawer (`HBPA.c`): night, blue, plum, violet for the cave; cream and kraft for signs, cards, wood; red, orange, gold, teal, green for people and things.
  A scene uses six to eight of them. No new colour without a reason.
- Cave and camp are tunnel books: sheets with a ragged hole behind one another, the light right at the back, the nearest the darkest. Snow and rock are torn, wood is
  corrugated card, stars, bats and the jellyfish hang on threads.
- Interface: cream notes with fasteners, kraft tags, gold buttons with a fold. Text stands on plain card, dark on light.
- Movement: figures tip from side to side, fold up out of the floor, hop, fall flat; cards flip; torches flicker. Nothing stretches or melts.
- Our own creatures: tusked folk are boar people, the slime has mouths and no eyes, the floating one is a lantern jellyfish. No brand's look. No text in pictures,
  no emoji, no photo.

## Measures
A figure is 200 x 240, feet at 100,210, hands and heads where `HB2.wears` expects them; monsters are drawn looking right and turned by `monster()`.
Dragon 480 x 420. Bitmaps are cut at the size they are shown (`Z` in paper.js). What is on the screen is cut first, the rest in the pauses.

## Tile data
t = {id, exits:'NESW' (any of), walls:[[x,y]] solid spaces, pillars:[[x,y]], mark:[x,y], markKind:'bones'|'mushroom', arrow:'white'|'black', dir:'S', feat:[[kind,x,y]],
name, room, theme, start, rot:0..3 quarter turns clockwise (walls keep facing us, so never turn a tile with CSS), lit:false}; x and y run 0..3 from the top left.
feat: water lava pit bridge door chest runes rubble mushroom bones gold fire crystal barrel crate spikes egg books altar throne cage cauldron coffin statue rail cart stairs carpet pillar
room (or a word of it in name): hoard throne altar forge books kitchen crypt garden cell lake mine statue   theme: stone moss mine crypt cult crystal ember

## The table
What lies at my edge (large hero, pack, shield, bowl, shelf, fog) is in `src/pack.js` and `src/scenes.js`.
On a tile a figure is good at .8 to .9 space for 100 units of its width; weapons reach over the box (overflow is visible, do not clip).


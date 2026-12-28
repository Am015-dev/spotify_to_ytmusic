# Dome Sweet Dome: the table (contracts for everybody who builds a part)
Done and NOT to be changed: `engine.js`, `ai.js`, `content/cards.json`, `rules-notes.md`, `look/*`. We build on `look/tin.js`, `look/toys.js`, `look/set.js` as they are (global `DS`), and take code from `look/film.js`.
Page = one html file built by `build.py` into `games/test/dome-sweet-dome/index.html`, next to it `three.min.js` and `toys.webp`. Nowhere else.
Style of code: plain browser JS, no modules, no dependency, one IIFE per file with one global, short comments. Words: no model names, no names of a published game.

## 1. What the player sees
A snow globe on a desk is my colony. Rivals' small globes stand on the shelf. One shared deck, the Agenda, turns a card for everybody; then everybody answers. Most people left wins.
One screen, never scrolls, nothing moves away. Four fixed places: rivals (top), card of the moment (left), my globe with the big number STILL WITH US, and MY HAND: line, choices, plans, always in the same place.

## 2. Layout: `DSDLayout(W, H)` in src/layout.js, pure, returns px rects used by css and by the 3D
```
{ tall, U,                                  // U = 1 at 402 and at 1366; bigger screens scale up
  rivals: [{x, foot, hi}],                  // x = centre, foot = y of the shelf, hi = height of a rival globe with its foot; as many as rivals (1 to 4)
  globe: {cx, cy, px},                      // centre of the glass, px per world unit (glass radius = 3 units; the brass foot ends 3.0 units below the centre, seen from a bit above)
  card: {x, y, w, h}, goods: {x, y, w, h}, line: {x, y, w, h}, panel: {x, y, w, h}, menu: {x, y, w, h} }
```
Phone (W < 900), made for 402x670, must also work at 375x553 and 402x874:
- rivals: shelf foot at y 100, hi 92, centres at .13, .39, .65 W (3 rivals); menu button 44x44 at the right top corner.
- card: x 8, y 118, w 104, h 146. Under it the Agenda pile with its count.
- globe: px = about 45, cx = W - 3.15 * px - 4, cy so that the glass top is at y 108. Glass and foot together about 290 high.
- from the bottom up: panel (height 178, 8 px margin), line (38 px), goods (40 px). Higher phones: the globe grows, then the plates.
Laptop (W >= 900), made for 1366x768, scaled up for 2048x1085:
- card: x 28, y 190, w 200, h 280. globe: cx = .385 W, as large as the height allows (foot 20 px above the lower edge).
- right column from .625 W to W - 28: rivals on the shelf at the top (hi 170, foot at y 185), below goods, line, panel down to the lower edge. Menu button right top.

## 3. The 3D table: `DSDStage` in src/stage.js (from look/film.js: renderer, room light, lens, bake, folk, robot, dust, wheels; no script of its own, it does what it is told)
```
DSDStage.start(canvas, layout, names) -> true or false (no WebGL: the game goes on without it)
.resize(layout)   .stop()  gives the graphics context back   .calm(bool) reduced motion: things just change, no waddling
.show({people, total, b: [{c, id, cr}], rivals: [{total, b: [id]}]})   put everything there at once, no motion
.play(step) -> Promise, resolves when it is seen. Times are divided by .speed (1, 2, 4)
   {k:'arrive', n, c}  n people come out of building c (or of the rocket) and find a place     {k:'leave', n}  n people float up under the glass and wave, then fade
   {k:'build', c, id}  the toy drops, lands with weight and dust, wheels turn by the total       {k:'raze', c}  lid open, shakes, it is folded flat and gone; its people stand outside
   {k:'crate', c, n}   n crates (n < 0: away) at building c                                      {k:'total', n}  my number wheels
   {k:'rival', i, total, b}  that small globe                                                    {k:'mood', m}  'mad' robot has red eyes and hits a dome; 'wave'; 'shake' the globe shakes, dust veils; 'dark' lights out 1 s; 'dinner' everybody hops with the soup
.light([c])  a warm ring on the moon under these buildings, [] = none      .at(c) -> {x, y} on the screen      .hit(x, y) -> c or null (nearest building within 34 px)
.stat {fps, calls, tris, level}
```
- Buildings stand on slots that never hide each other: back row, middle row, sides. up to 5: scale .8; up to 9: .62; up to 14: .5; then .42. People stand in front and in the gaps, never inside a building, never under the plate. More than 25 outside: scale .85. The robot stands at the right front, scale .8, and is out of the way.
- Crates: small `DS.toys.crate` boxes piled at the building's right front corner, up to 4 seen; more = the pile stays and the number is told by the page.
- Kept picture with depth (bake) is drawn again only when buildings, crates or rivals change. While something moves: 24 pictures a second. At rest: at most 8 a second, and 0 when `calm`. Hidden page: 0. ONE context, ONE requestAnimationFrame loop. Pixel ratio at most 2 and at most 2.6 million pixels.
- Steps down by itself: when 30 moving pictures in a row take on average more than 45 ms, pixel ratio 1.5, then 1, then .75, then rest at 2 a second. Never up again in the same visit.

## 4. The 45 toys: `DS.toys.B[id]` in src/toys45.js. Each is one `sheet` (tin.js), stands on y = 0, front to +z, at most 1.5 wide, 1.1 deep, 2.3 high, up to 1,500 triangles
ONE big idea on top, known at 60 px in one colour. Bodies differ: dome, box with a pitched roof, barrel, tower, shed, hangar. Folded edges, tabs, rivets. Colours of DESIGN.md; no orange (that is the robot). Use the existing `soup`, `green`, `rocket`, `dome` as models of quality.
swapshop two big arrows in a circle over a striped stall | viewinn tall inn with a huge pair of binoculars | cradles dome with a rocking cradle | spareparts ward with a giant red cross made of two spanners | turnips field box with one giant turnip | bigear a radio dish shaped like an ear | compost open bin with a heap and a small spade | thinkshed shed with a big light bulb | soup the canteen of toys.js | sandpit box of sand with a digger scoop | sunroof flat hall with a big smiling sun | arrivals hangar with a suitcase and the rocket's nose | drawer a chest of drawers, one open, papers out | stargazer observatory dome with a brass telescope | deepshaft pit tower with a wheel | postoffice red post box with a letter in its mouth | crawlways three pipes with round hatches | hummer a ringed machine with a brass tuning fork | cratehall hall with a crane and a crate on the hook | tinquarry stepped quarry with an ingot pile | hamsters house with a hamster wheel | panicroom safe with a big wheel door | dock platform with a forklift fork and a crate | hole a rock with a dark round hole and a ladder | flasks three glass bulbs with coloured drink | copybooth booth with three equal colonist heads | towerblock five storeys of windows | huts three small houses on a slope | seconddome a dome on a dome | fluff a vacuum cleaner with a hose | banner a big flag on two poles with a smile | rustworks factory with a cog wheel | batteries two giant batteries | sparkwheel a spinning wheel with zigzag sparks | rockclub guitar on a small stage | glassgardens the `green` house with three glass bells | shredder box with paper strips hanging out | gaswell a flask shaped tank with a flame | windowbox house front with flower boxes | cabbages rows of cabbages | stove small stove with a bent chimney | echo two horns facing each other | brickoven round oven with an arched mouth | garagelab garage door half open, beaker on the roof | belt a conveyor belt with three parcels

## 5. Pictures for the page: `toys.webp`, made by `tools/bake.js` (Playwright, once, kept in media/)
Cells of 256 px, transparent, soft shadow under the toy, light as in the look, 10 in a row, order in `media/toys.json` = {id: [col, row]}: the 45 buildings, then `robot` calm and `robot-mad`, then icons `coin`, `meal` (soup bowl), `crate`, `plan` (rolled blue paper), `person` (red colonist waving), `leave` (colonist with paper parachute), `agenda` (card back with the smile), `favour` (a bow), `rule` (small sign post), `idea` (light bulb).

## 6. Flow: `DSDGame` in src/game.js
S = {G, level, names, log, stage, shown}. `shown` is the state on the table; it follows the events, never the engine's final state: `apply(event)` in src/show.js changes it. After the queue is empty `shown` must equal the engine (test hook `DSDGame.same()`).
Loop: drain events -> play them -> over? result. Am I asked (seat 0)? show the question. Else the rivals who are asked choose one after the other (`DSDAi.choose(DSDEngine.view(G, s), level, seed)`, Hard in a worker made from the pure scripts, as rumpus-cup/src/brain.js does) -> again. I always answer before the rivals of the same card.
Save after every answer (localStorage `dsd-save`), one save. Reload = same moment.
Showing events: `flip` = the card appears big in front of my globe for 1.4 s, then flies to its place at the left and stays readable (tap = big again). My changes: number flies from the cause to its goods chip or wheel, one after the other, .5 s each, equal ones added up. Rivals: all at the same time, one short tag under each small globe that stays until the next card ("Dig +6", "Built Big Ear", "-5"). A card that does nothing for me passes in under 1.6 s. A tap on an empty place hurries: everything waiting is shown at once.
The line: dry voice of DESIGN.md 15. When I must act it is always the instruction with a verb and the thing.

## 7. My hand: src/hand.js. One picture for every question
Goods strip: coins, meals, plans, crates as icon and number; people outside / in buildings under the number wheels.
PANEL has two rows: upper row = big buttons, lower row = plates. A plate = small tin card: cost (coin, upper left), people (upper right), picture, name. Lit = can be chosen, dim = cannot; a dim one says why when touched ("Costs 8. You have 4."). More plates than fit: the row slides sideways.
First touch on a plate lifts it and opens its DETAIL directly above the plates (over line and buttons): name, whole text, cost, people, and the one red button that does it ("Build for 5"). Second touch on the plate = the button. Touching elsewhere puts it back. Buildings can also be touched in the globe.
| Question | Line | What is lit |
|---|---|---|
| work | Your Shift: build a plan or do one thing. | buttons Dig, Grow, Stock up, Study, each with what I would really get now ("+6 coins"); plans I can pay = Build. Answer for a plan: act build, then, if still asked, build with that plan |
| build | Build which plan? | plans; "No" when allowed |
| discard / foreman / pass | Throw away one plan. / One plan goes on the board. It must be built first. / Pass one plan to {left neighbour}. | plans |
| place | Where does the crate go? | my buildings |
| losecrate | One crate must go. From where? | buildings with crates |
| move | Move a crate from where? then: To where? | buildings in two steps, "No" when allowed |
| raze | {n} must leave, only {people} outside. Which building goes? | my buildings, each with "+{people} out" |
| may | {cost} for {gain}? made from the steps, e.g. "Spend 2 meals for 4 coins?" | yes button or the things to spend; "No, thanks" |
| pick | Choose one. | buttons, words from the steps |
| order | What happens first? | buttons with the names |
| favour | Add which favour? It comes back every round. | five buttons |
| mix | Pay {n}: coins or meals? | one button per mix, at most 5 seen, others by - and + |
| echo / again | Repeat which building? | buildings |
| sell | Sell a crate for 2 coins? | buildings with crates, "Enough" |
| piler | {n} would leave. Each crate saves 2. | buildings with crates, "Let them go" |
| oops | Oops. A crate from the Spare Parts Ward saves all 3. | the building, "Let them go" |
| mince | Coins into meals, one for one. How many? | - number + and "Pay {n}" |
| bury | Hide a plan, or dig them up for 8 coins each? | plans, "Dig up {n}", "No" |
| window | Use the Drawer before this card? | drawer button, "Go on" |
Whenever `{a:'drawer'}` is legal: small button "Drawer: draw 1" at the right end of the goods strip.

## 8. Around the game: src/title.js
Title in the scene: DOME SWEET DOME on a tin plate, "Keep the most people. Any way you can.", ONE big button (First game, later Play), Continue when there is a save, New game (seats 1 to 5, rivals Easy / Normal / Hard, house rules simple or by lot, alone: long game), Cards (all 121 designs, by kind, with count), Rules (from rules-notes.md, own page inside, short), Settings (sound, speed 1x 2x, less motion, 3D table on/off).
Menu in the game: Go on, Rules, Cards, Settings, Start again, Leave. A rival's globe touched: their buildings, coins, meals, plans, people.
Result: who won in one sentence, all seats with people as globes in order, what cost me the most people ("The Wobble took 12."), what filled my dome, buttons Again and Menu.

## 9. First game in four stages: src/guide.js. ONE real game with all its rules, three Easy rivals, simple house rules, fixed good seed; nothing is hidden
1 "Fill the dome": three Shifts first. Aim: 42 people. 2 "Dinner is served": the first Uh-Oh. Aim: lose nobody at Dinner Time. 3 "Help arrives": the first helper. Aim: still 40 after it. 4 "Last one standing": to the end. Aim: win.
Before a stage a tin card with its aim (one sentence, one button), after it what happened (reached or not, why, one sentence); not reached: "Try again" or "Go on". In play one bubble at the lit thing, only when something is met for the first time (coins, meals, crates, an ability, the Agenda growing, losing a building), at most 14 words, never a tap just to go on. No bubble names the best move.

## 10. Limits
Phone text at least 15 px, laptop 16 px. Touch targets at least 44 px. Contrast AA. Fonts: litho for names and numbers, tape for sentences (look/*.woff2, inlined). Red tape for the line only. No emoji.

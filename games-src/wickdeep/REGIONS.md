# Regions, objects, surprises: the data contract (engine: src/regions.js, maps: src/scen.js)

DOM-free file `src/regions.js` (loads after stats/heroes2, before engine.js) sets `window.WDR` and `WDD.REGION`. engine.js calls it through small one-line hooks.
A scenario without `reg`, and the opening rooms 101-103, behave exactly as before.

## Scenario fields
- `reg: 'wax'` region id. `water: 0, rise: 2` chapel. `crumble: 2` void. `ev: [...]` surprises.
- A legend letter may also be an object or a special floor, besides monsters:
  `{ob:'candle', lit:1}` `{ob:'lever', link:'g1'}` `{ob:'gate', id:'g1'}` `{ob:'barrel'}` `{ob:'shelf'}` `{ob:'bell'}` `{ob:'cage', at:4, m:'hound'}` `{ob:'altar'}`
  `{ob:'note', id:'n01'}` `{ob:'plank'}` `{lo:1}` (floor that floods at water level 1..3) `{cur:0..5}` (current, index of E.DIRS) `{hi:1}` (ledge) `{t:'pit'}` `{web:1}` `{mark:'z'}`.
  Any legend entry may carry `if:'flag'` or `ifnot:'flag'`: story choice, from `newScenario(id, party, {flags:{...}})`; when it does not hold the hex is plain floor.
- Hex state: `h.ob = {t:'candle', lit:3, ...}`, `h.lo`, `h.cur`, `h.hi`, `h.web`, `h.mark`, `h.t === 'pit'`. All JSON.

## Objects. Move `{t:'use', k}`: a hero, on their own turn, at the `first`/`second` question, next to the object, once per turn, free.
| Object | Blocks | Use |
|---|---|---|
| candle | yes | unlit only: lights it, burns 4 round ends (`lit:99` never goes out) |
| lever | yes | toggles every gate with id = link; `water:-1` lowers the water one level; `flip:1` turns the current around |
| gate | walk and sight while shut | not usable by hand; opens by lever or surprise |
| barrel | yes | rolls straight away from the hero, up to 4 hexes. First figure hit: 3 damage. Then it is rubble. Over a pit it is gone |
| shelf | walk and sight | falls away from the hero: figure behind it takes 3, both hexes become rubble |
| bell | yes | every foe within 2 is stunned; one more foe comes at the end of this round; silent for 3 rounds |
| cage | yes | opened by a hero: the hound fights for that hero (summon `cagehound`). Left alone: at the end of round `at` it breaks out as a foe |
| altar | yes | once per game: every hero within 3 heals 3 |
| note | no | read when a hero stops on it or walks over it: event `note` |
| plank | no | bridge over a pit; a hero next to it may cut it: becomes a pit, whoever stands on it falls |
Fall (pushed, carried or cut into a pit): a normal foe is gone (kill, credited), an elite, boss, hero or ally takes 4 and stays at the edge.

## Region rules (`WDD.REGION[id] = {n, rule, look}`; `rule` is one sentence of at most 16 words shown to the player)
| id | Name | Rule |
|---|---|---|
| wax | Wax cellar | Near a lit candle your hits do 1 more. In the dark, their hits do. |
| salt | Salt stair | The floor is steep: every push goes one hex further. |
| foundry | Bell foundry | Strike a bell: foes beside it are stunned, but another one hears it. |
| chapel | Flooded chapel | The water rises every second round. Wading costs 2 and hurts 1. |
| locks | Tide steps | At the end of each round the current carries you 2 hexes. |
| loom | Loom hollow | Stop in a web and you are stuck. A lit candle burns webs away. |
| ink | Ink library | Nobody sees further than 3 hexes. Shelves can be pushed over. |
| kennel | Kennels | Open a cage first and the hound is yours. Wait and it is theirs. |
| market | Market of silence | They sleep. Three blows make enough noise to wake the nearest. |
| belfry | Belfry | Push them over the edge. From a ledge, thrown and shot hits do 1 more. |
| void | The Unlit | The floor falls away at the edges. Candle light holds it. |
Near a candle = within 2 hexes of a lit one. Drowned types (monk nun thrall hush ooze crab) and flyers do not mind water or current. Sleepers do not act,
take 2 more from the first hit, and wake when hurt. Crumbling never takes a hex with a figure, never cuts the floor in two, stops at 24 hexes.

## Goals besides the old ones: `light` (n candles lit at the same time), `hunt` (the foe whose legend entry has `prey:1` is beaten), `free` (n cages opened by heroes)
`E.goal(G)` returns `G.goal || D.SCEN[G.sc].goal`; a surprise may change `G.goal`.

## Surprises: `ev: [{on:'round'|'door'|'kills'|'chest'|'obj'|'use'|'bosshp', n:2, say:'Wren: ...', do:[...]}]`, each fires once
`do` items: `['spawn','rat','e','z']` on (or nearest free hex to) mark z, `['gate','g1']` toggles, `['water',1]`, `['snuff']` all candles but lit:99 go out, `['wake']`,
`['goal',{t,n,text}]`, `['pit','z']` the marked hexes fall in, `['rubble','z']`, `['flip']`, `['ally','hobb','z']`, `['heal',3]`. `bosshp` n = percent.
The page: `look.js` draws, `place.js` explains, speaks and lets you use things, `journey.js` is the map, `well.js` the Old Well.
Hexes that a coming `pit` or `rubble` will hit show cracks from the first round (`WDR.cracked`): a surprise may cost, it never hits out of the blue.
Events for the page: `use{id,k,o}` `roll{path}` `fall{id,k}` `water{n}` `carry{id,path}` `snuff{ks}` `light{k}` `crumble{ks}` `wake{id}` `note{id,n}` `gate{ks,open}` `burst{k}` `web{id}` `twist{i,say}`.

# Basileia: interface between the board (map, rules, computer player) and the cards and heroes (22 Dec 2026)

Two workers, one engine. This file is the contract; whoever changes a line here says so in the commit. The new map and the moved battle functions lie on `origin/saved/gloamwar-*` until a full game runs on them, then on the shared branch.

| Owner | Files |
|---|---|
| Board worker | `src/map.js`, `tools/borders.json`, `tools/genmap.js`, `src/engine.js`, `src/combat.js`, `src/ai.js`, in `src/data.js`: NATIONS, SETUP, REINF, FACES, HUNT_STD, VP, WARS |
| Cards and heroes worker | `src/cards.js`, `src/effects.js`, in `src/data.js`: CHARS and HUNT_SPECIAL, in `src/names.js`: cast |

## 1. The board is the published one
105 regions, same neighbours, same mountain walls, same settlements, same start positions; only the names and the drawing are ours. Ids of regions that stood in `SETUP`
before keep their meaning, so a card that named one of them still points at the right place. The other ids were dealt out anew: **look a place up by its neighbours in the table
below, never by an id from an old card.** One new id: `seabreach`. No settlement any more: `northmarch`. `coldmoor` is now the Throne's city in the far north, `khazmar` is a town,
`lampfield` and `mossdale` are towns of the capital, `nabbrook` is a town of the horsemen, `crossing` belongs to no nation (it is a fortification outside the border).
Unset places a card may need: the great wood where the lamplighter can return = `whisperwood`; the land of the last road = `cinderplain`; the two gates = `blackgate` (north) and `wraithpass` (west).

- Nations: Empire (side `D`) `gr df au hl va`; Night Court (side `G`) `pt cv sh`. `REG[id].nat` is null outside every nation.
- Kinds: `REG[id].set` = `strong` (2 points) | `city` (1) | `town` | `fort` (not a settlement: never captured, no recruiting) | null.
- `REG[id].coast` = 1 on the great western and southern sea. `REG[id].adj` = neighbours over an open border. A mountain wall is simply missing from `adj`.

## 2. State a card may read
`G.A[rid][nat] = [regulars, elites, leaders]` army outside walls, `G.IN[rid]` the besieged inside, `G.R[nat]` reserves, `G.dead[nat]` out of the game, `G.ctl[rid]` who took it,
`G.C[char]` = `'F'` (with the relic) | region id | `'out'` | `'dead'`, `G.pol[nat] = {s: steps to war (0 = At War), a: active}`,
`G.F = {loc, prog, hid, taint, road (-1 = not on the last road), guide, declared}`, `G.hb = {g: court dice, d: empire dice}` hunt box, `G.pool / drawn / specIn` hunt tiles,
`G.hand`, `G.deck`, `G.table` (cards that stay), `G.lamps`. No functions in `G`; it must survive JSON.

## 3. Engine calls a card or hero may use (names and arguments stay)
- Look: `armyAt(G,rid,side)` units outside walls; `anyAt` the same, lone riders included; `inAt(G,rid)` besieged; `units(a)`, `leaders(a)`, `natsIn(a)`, `armiesOf(G,side)`, `charsAt(G,rid,side)`,
  `controller(G,rid)`, `ownerSide(rid)`, `isSettle(rid)`, `atWar(G,nat)`, `companions(G)`, `guideOf(G)`, `isOnMap(G,c)`, `dist(from,max,okThrough)`, `adj(rid)`, `vpOf(G,side)`.
- Change: `drawCard(G,side,deck)` then `handLimit(G,side)`; `wake(G,nat,why)`; `polStep(G,nat,n,why)` (why `'dip'` = a levy die); `recruit(G,rid,'r'|'e'|'l',nat)`; `moveArmy(G,side,from,to,u)`;
  `companyMove(G,true)` (a card moves the relic: its die does not go to the hunt box); `revealCompany(G)`; `drawTile(G)` + `resolveTile(G,tile,'card',0)`; `addSpecial(G,key)`;
  `separate(G,[chars],to)`; `moveChar(G,c,to)`; `killChar(G,c,why)`; `startBattle(G,side,from,to,u,{lead,evt,back,sortie})` (u = who attacks, null = everybody of a nation at war);
  `takeHits(G,army,n)`; `capture(G,rid,side)`; after removing units `clean(G,rid)` and `releaseSiege(G,rid)`; `fixGuide(G)`; `checkRingWin(G)`; `log`, `ev`.
- Ask: put `G.pend = {h, side, d:{..., back: G.pend}}`; `endPend(G)` goes back. Kinds already there: `amove attack recruit sep charmove nzmove battle damage reveal discard effect`.
- Never move a unit by hand between `G.A` entries: `moveArmy` also counts the stacking limit, wakes nations, captures and opens or lifts sieges.

## 4. What the engine calls in effects.js (you own them, keep the names)
`cardPre(G,side,card)`, `playCard(G,side,cid,face)`, `runEffects(G)`, `effectMoves(G)`, `effectMove(G,mv)`, `tableHas(G,key)`, `tableDrop(G,key)`, `tableEndOfTurn(G)`, `tableHuntMods(G,tile,dmg)`,
and for battles, moved there from combat.js:
- `combatOK(G,B,side,cid)`: may this card be played for its battle half now.
- `cardOps(G,B)` -> `{att:M, def:M}`, `M = {plus: added to my dice, lplus: added to my re-rolls only, minus: taken off the foe's own dice, dice, lead, shield, hit, nolead, reroll, stop, siege,
  pre: n dice thrown before the round, post: n dice thrown after the losses, max: most dice I may throw}`; a missing field counts as 0.
- `charMods(G,B,side)` -> `{dice, lead, shield, hit}`: what heroes and minions there add (their leadership `CHARS[c].ld` is already counted by combat.js).
`B = {as, ds: sides; from, to; siege, sortie; round; cards:{att,def}; rear: units the attacker left out}`; `bArmies(G,B)` -> `{att, def}`; `bChars(G,B,side)` -> heroes in the battle.

## 4b. Added by the cards worker (22 Dec, 18:50 UTC): the battle round and the hooks the published cards need
The published battle halves ask questions in the middle of a round (who falls, how many hits you take yourself, retreat before the throw), so numbers in `M` are not enough.
**effects.js therefore runs the whole round**; `cardOps` and `charMods` are not needed. combat.js keeps start, field or walls, card choice, casualties, retreat, storming on, advance, end.
- combat.js `resolveRound(G,B)` becomes one line: `cbRound(G,B)`. It goes from "both cards are down" to `afterCas(G,B)`, writes `B.last` in the same form as today and sends the `round` event.
- `casualties(G,B)`: when all losses are taken call `cbNext(G,B)` if `B.r` is set, else `afterCas(G,B)`. (Cards make losses before and after the throw.)
- `battleMoves` / `battleMove`: stage `'cbq'` = a question of a card; moves `{t:'cbq', v, w}` (w = words for the button) from `cbMoves(G,B)`, answered by `cbAnswer(G,B,mv)`.
- `startBattle(..., o)` copies into `B`: `o.rounds` (a siege lasts that many rounds without a cataphract stepping down), `o.nod` (no Empire battle card in round 1 unless a companion is there),
  `o.less` (the Court rolls that many dice less, at least 1), `o.toEnd` (the attacker cannot stop). `B.rear` stays yours; `cbRound` counts the attackers with `attackers in battle = army - B.rear`, same form `{nat:[r,e,l]}`.
- engine.js, small hooks I put in myself (each marked `card hook`): watch tiles go through `askTile` / `damageMoves` / `damageMove` in effects.js (cards and guides may answer a tile), `barred(G,side,to)` in
  `canEnter` and `attackTargets`, `wake(G,n,why,src)`, `dieActions` for hero gifts and for ending a card on the table, `tableCheck(G)` after every move.

## 5. Entry of heroes and minions
Conditions live in engine.js `minionOK(G,c)` and `heroOK(G,c)` (by the published cards); what they can do afterwards is yours. Ids stay:
companions `orrin kestrel darian sylwen brokk pell hobb`, upgrades `queen kindled`, last guide `wretch`, minions `vael marshal voice`.

## 6. Regions
Written by `node tools/interface.js`. Place = percent from the left and from the top, "sea" = coast.
<!-- regions -->
| id | name | nation | kind | start r/e/l | place x,y % | open borders to |
|---|---|---|---|---|---|---|
| `brinemouth` | Halmyra | au | city | 1/0/0 | 55,88 sea | mossdale lampfield crossing mallowwick |
| `citadel` | Chrysopolis | au | strong | 3/1/1 | 64,79 | marrowmere mossdale crossing |
| `seawatch` | Pharion | au | strong | 3/0/0 | 42,88 sea | lampfield teaselwick oxendale |
| `lampfield` | Kerostasi | au | town |  | 49,79 sea | brinemouth seawatch teaselwick |
| `mossdale` | Vryonas | au | town |  | 58,83 | citadel brinemouth crossing |
| `marrowmere` | Marmaros | au | - |  | 60,70 | emberholt nabbrook citadel crossing ashfen flintbarrow |
| `oxendale` | Boukolia | au | - |  | 29,80 sea | teaselwick seawatch duskhollow |
| `teaselwick` | Ktenari | au | - |  | 38,78 | lampfield seawatch oxendale |
| `corvel` | Pyrgion | cv | strong | 4/1/0 | 35,61 | fords ravenreach |
| `nbrass` | Melankos | cv | town | 1/0/0 | 30,47 | hollowdeep briarreach larkridge barleycombe rowanfield sbrass |
| `sbrass` | Skotia | cv | town | 1/0/0 | 31,54 | rowanfield nbrass gorsebrook ravenreach |
| `ravenreach` | Korax | cv | - |  | 25,63 | sbrass corvel fords yarrowdale gorsebrook |
| `hammerdeep` | Sideros | df | strong | 1/2/1 | 76,7 | cinderwold brightwater ironreach |
| `ironreach` | Chalkeia | df | town | 1/0/0 | 90,9 | hammerdeep brightwater heronmarsh ironwold |
| `westdelve` | Dytika | df | town | 1/0/0 | 7,17 | kellcrag umbermere aldertor sailhaven |
| `kellcrag` | Kelionas | df | - |  | 8,7 sea | westdelve umbermere |
| `lanternvale` | Lychnia | gr | strong | 0/2/1 | 38,14 | ottercrag pikefen |
| `oakthrone` | Dendropolis | gr | strong | 1/1/1 | 67,20 | tansytor rookwold ashhollow cinderwold brightwater |
| `sailhaven` | Limanos | gr | strong | 1/1/1 | 5,24 sea | birchmarsh westdelve aldertor willowholt |
| `silverbough` | Argyra | gr | strong | 1/2/1 | 43,42 | quarryglen fernlea |
| `brightwater` | Hydrea | hl | city | 1/0/1 | 76,22 | tansytor oakthrone cinderwold hammerdeep ironreach heronmarsh oxenbrook |
| `thistledown` | Akanthi | hl | city | 1/0/0 | 13,23 | aldertor umbermere wrenhollow thornholt stagheath |
| `ferrystone` | Pontika | hl | town | 1/0/0 | 50,8 | haredowns ashhollow rookwold tansytor frostdowns drakeford |
| `kettlecross` | Lebetos | hl | town | 1/0/0 | 22,18 | wrenhollow northmarch wetherbarrow larkridge |
| `frostdowns` | Pagonia | hl | - |  | 56,27 | ferrystone drakeford bramwash glimwash badgermarsh tansytor |
| `northmarch` | Boreon | hl | - | 0/1/0 | 18,12 | wrenhollow umbermere coldstead redheath wetherbarrow kettlecross |
| `tansytor` | Vounos | hl | - |  | 61,24 | ferrystone frostdowns badgermarsh hazelbarrow oxenbrook brightwater oakthrone rookwold |
| `wrenhollow` | Kalyva | hl | - |  | 18,24 | thistledown thornholt barleycombe larkridge kettlecross northmarch umbermere |
| `coldmoor` | Psychra | pt | city |  | 20,3 | coldstead redheath bleakmoor |
| `blackgate` | Mavropyle | pt | strong | 5/0/1 | 82,71 | cinderplain charglen |
| `cragmaw` | Spilia | pt | strong | 2/0/0 | 37,4 | bleakmoor haredowns |
| `gallowmere` | Thanatra | pt | strong | 5/1/1 | 62,45 | belllea hollinfen emberwaste hazelbarrow badgermarsh glimwash mirelea |
| `hollowdeep` | Koilada | pt | strong | 2/0/0 | 41,33 | quarryglen nbrass briarreach |
| `spire` | Nyktos | pt | strong | 4/1/1 | 91,71 | cinderplain |
| `wraithpass` | Phasma Pass | pt | strong | 5/0/1 | 81,79 | cairncombe coppertor cinderplain |
| `ashfields` | Tephra | pt | town | 2/0/0 | 87,88 | cinderplain |
| `bleakmoor` | Erimos | pt | - |  | 28,3 | coldmoor redheath cragmaw |
| `cinderplain` | Spodion | pt | - | 3/0/0 | 88,84 | ashfields wraithpass blackgate spire |
| `emberwaste` | Kaustra | pt | - |  | 70,43 | hollinfen hobstead oxenbrook hazelbarrow gallowmere |
| `dunesreach` | Ammoudia | sh | city | 3/1/0 | 84,96 | khazmar saltreach |
| `saltfang` | Halikarna | sh | strong | 3/0/0 | 56,98 sea | khazmar mallowwick |
| `khazmar` | Zarmeia | sh | town | 3/1/0 | 77,97 | scorchford saltreach dunesreach saltfang mallowwick |
| `redsand` | Erythra | sh | town | 3/1/0 | 96,58 | sootcombe seabreach ironwold |
| `steppegate` | Kampania | sh | town | 2/0/0 | 91,31 | heronmarsh ironwold heronmoor dunridge |
| `ironwold` | Molybos | sh | - |  | 96,22 | heronmarsh ironreach steppegate redsand |
| `saltreach` | Salina | sh | - |  | 97,90 | khazmar dunesreach |
| `hallowmead` | Agrinia | va | city | 1/1/0 | 49,72 | windmere nabbrook |
| `fords` | Diavata | va | fort | 2/0/1 | 31,68 | whisperwood corvel ravenreach yarrowdale shieldkeep windmere |
| `shieldkeep` | Aspida | va | strong | 1/0/0 | 37,71 | fords windmere |
| `nabbrook` | Potamia | va | town |  | 54,68 | emberholt windmere hallowmead marrowmere |
| `windmere` | Anemoupoli | va | town |  | 46,65 | emberholt whisperwood fords shieldkeep hallowmead nabbrook |
| `emberholt` | Dadion | va | - |  | 53,60 | fernlea belllea flintbarrow marrowmere nabbrook windmere whisperwood |
| `crossing` | Porthmos | - | fort | 2/0/0 | 65,86 | marrowmere citadel mossdale brinemouth mallowwick coppertor cairncombe ashfen |
| `aldertor` | Klethra | - | - |  | 7,39 | westdelve sailhaven stagheath thistledown umbermere |
| `ashfen` | Elodes | - | - |  | 68,68 | marrowmere crossing cairncombe flintbarrow kestlestead |
| `ashhollow` | Thymari | - | - |  | 59,7 | ferrystone rookwold oakthrone cinderwold |
| `badgermarsh` | Telmatia | - | - |  | 63,31 | gallowmere glimwash frostdowns tansytor hazelbarrow |
| `barleycombe` | Krithi | - | - |  | 20,41 | thornholt wrenhollow larkridge nbrass rowanfield lindenfield stagheath |
| `belllea` | Kodonia | - | - |  | 62,53 | fernlea emberholt flintbarrow hollinfen mirelea gallowmere |
| `birchmarsh` | Semyda | - | - |  | 3,17 sea | sailhaven |
| `bramwash` | Vrysoula | - | - |  | 47,29 | drakeford frostdowns glimwash quarryglen |
| `briarreach` | Rhodakion | - | - |  | 32,39 | ottercrag pikefen hollowdeep nbrass larkridge |
| `cairncombe` | Lithos | - | - |  | 74,71 | crossing ashfen kestlestead charglen coppertor wraithpass |
| `charglen` | Kapnikon | - | - |  | 83,62 | cairncombe blackgate sootcombe nettlemoor kestlestead |
| `cinderwold` | Sapropolis | - | - |  | 68,5 | ashhollow oakthrone brightwater hammerdeep |
| `coldstead` | Chionia | - | - |  | 14,3 sea | northmarch umbermere coldmoor redheath |
| `coppertor` | Orichal | - | - |  | 75,84 | mallowwick scorchford crossing cairncombe wraithpass |
| `drakeford` | Drakontion | - | - |  | 50,23 | grimmere haredowns ferrystone frostdowns bramwash |
| `dunridge` | Rachi | - | - |  | 86,42 | seabreach steppegate heronmoor hobstead |
| `duskhollow` | Hespera | - | - |  | 15,85 sea | oxendale yarrowdale |
| `fernlea` | Pteris | - | - |  | 48,51 | quarryglen silverbough whisperwood mirelea belllea emberholt |
| `flintbarrow` | Pyritis | - | - |  | 62,61 | emberholt marrowmere ashfen kestlestead hollinfen belllea |
| `glimwash` | Glaukos | - | - |  | 57,36 | bramwash quarryglen gallowmere mirelea badgermarsh frostdowns |
| `gorsebrook` | Spartos | - | - |  | 18,61 sea | lindenfield rowanfield sbrass ravenreach yarrowdale |
| `grimmere` | Zofera | - | - |  | 45,20 | sorrelcrag drakeford |
| `haredowns` | Lagovouni | - | - |  | 44,11 | drakeford cragmaw ferrystone |
| `hazelbarrow` | Karydia | - | - |  | 69,34 | emberwaste gallowmere tansytor oxenbrook badgermarsh |
| `heronmarsh` | Erodia | - | - |  | 83,26 | brightwater oxenbrook heronmoor steppegate ironwold ironreach |
| `heronmoor` | Geranos | - | - |  | 83,34 | heronmarsh steppegate dunridge hobstead oxenbrook |
| `hobstead` | Artopoli | - | - |  | 78,43 | seabreach nettlemoor hollinfen emberwaste dunridge heronmoor oxenbrook |
| `hollinfen` | Prinari | - | - |  | 72,51 | nettlemoor kestlestead flintbarrow belllea gallowmere emberwaste hobstead |
| `kestlestead` | Kastron | - | - |  | 73,59 | ashfen cairncombe charglen nettlemoor hollinfen flintbarrow |
| `larkridge` | Korydalla | - | - |  | 26,28 | wrenhollow kettlecross wetherbarrow ottercrag briarreach nbrass barleycombe |
| `lindenfield` | Filyra | - | - |  | 13,50 sea | barleycombe stagheath gorsebrook rowanfield |
| `mallowwick` | Molocha | - | - |  | 65,92 sea | brinemouth crossing coppertor scorchford khazmar saltfang |
| `mirelea` | Vourko | - | - |  | 54,44 | quarryglen fernlea belllea glimwash gallowmere |
| `nettlemoor` | Knesia | - | - |  | 80,54 | charglen sootcombe seabreach hobstead hollinfen kestlestead |
| `ottercrag` | Enydra | - | - |  | 32,17 | redheath wetherbarrow larkridge briarreach pikefen lanternvale |
| `oxenbrook` | Tavrokampos | - | - |  | 75,31 | emberwaste tansytor brightwater heronmarsh heronmoor hobstead hazelbarrow |
| `pikefen` | Loutra | - | - |  | 35,25 | ottercrag lanternvale sorrelcrag briarreach |
| `quarryglen` | Latomia | - | - |  | 48,37 | bramwash hollowdeep glimwash mirelea silverbough fernlea |
| `redheath` | Kokkina | - | - |  | 28,11 | northmarch coldstead coldmoor bleakmoor ottercrag wetherbarrow |
| `rookwold` | Kalamos | - | - |  | 59,16 | ferrystone tansytor oakthrone ashhollow |
| `rowanfield` | Sorbia | - | - |  | 23,51 | barleycombe lindenfield gorsebrook nbrass sbrass |
| `scorchford` | Flogera | - | - |  | 73,92 | mallowwick coppertor khazmar |
| `seabreach` | Asteria | - | - |  | 86,52 | sootcombe redsand dunridge hobstead nettlemoor |
| `sootcombe` | Aithali | - | - |  | 89,62 | charglen nettlemoor seabreach redsand |
| `sorrelcrag` | Oxala | - | - |  | 39,21 | pikefen grimmere |
| `stagheath` | Elafonisi | - | - |  | 12,38 sea | willowholt aldertor thistledown thornholt barleycombe lindenfield |
| `thornholt` | Vatoussa | - | - |  | 18,33 | thistledown stagheath wrenhollow barleycombe |
| `umbermere` | Ombria | - | - |  | 12,17 sea | kellcrag westdelve aldertor thistledown wrenhollow northmarch coldstead |
| `wetherbarrow` | Kriokastro | - | - |  | 27,16 | northmarch kettlecross redheath ottercrag larkridge |
| `whisperwood` | Psithyra | - | - |  | 42,56 | fernlea emberholt windmere fords |
| `willowholt` | Itea | - | - |  | 4,44 sea | sailhaven stagheath |
| `yarrowdale` | Milopotamos | - | - |  | 20,71 sea | ravenreach gorsebrook fords duskhollow |
<!-- /regions -->

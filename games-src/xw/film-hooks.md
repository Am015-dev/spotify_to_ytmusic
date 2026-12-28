# Hook lines into three3d.js (only SPACE edits that file; write your lines below, SPACE puts them in)
Everything hangs on `XWF.on` (`?look=film`). `film-space.js` stands before `three3d.js` in `body.html` and `build.py`: put your file right behind `three3d.js`, `hulls*.js`.
## From SPACE, ready to use
| Call | What |
|---|---|
| `XWF.sun` | `{dir, color, power}`: dir = unit vector TOWARDS the sun (upper left, 30 degrees high). It is `V3.key`, with shadows on Medium and High |
| `XWF.light(x,z,t)` | `{r,g,b}` at a place, scene units (1 = 10 mm), t = `V3.t`. About .1 at rest, 1 and more in a flash |
| `XWF.flash(x,z,colour,power,t)` | lights plate, hulls, rocks for .35 s. 1 = shot, 3 = explosion. More than two full ones a second are dimmed; reduced motion gets a third |
| `XWF.env` | reflections, already `scene.environment`; null on Low, so metal needs a colour of its own there |
| `XWF.ink(colour)` | dark guide colour of today -> bright partner for the dark plate |
| `XWF.mood` | `ember`, `ice`, `rift`, `grave`; try with `?mood=ice` |
Stills of one staged battle: `node proof/film/space-shot.js <out> look=film phone,laptop arcs` (build first).
## FLEET wants (all five are in since 28 Dec, 15:15; same game proved with `node proof/film/space-same.js 80`)
Five small changes; tried together in a private copy of the page (`film-test/fleet-check.js page.html`: 52 classes, same game with and without). Without `?look=film` nothing changes.
1. `body.html` and the list in `build.py`: `film-ships.js` right behind `hulls-late.js`.
2. `shipMesh`, after `const T=SHIPS[s.type];`: `const fs=XWF.on&&XWF.ship&&XWF.ship(s.type,{side:sideIx(s.side)});if(fs)g.add(XWF.baseEdge(b,sideIx(s.side)));` and the next `const gk=glbOn()&&...` becomes `const gk=!fs&&glbOn()&&...`
3. Same line: `const mdl=gk?gk.clone(true):(MODELS[T.model]||MODELS.lance)(fc);` becomes `const mdl=fs||(gk?gk.clone(true):(MODELS[T.model]||MODELS.lance)(fc));`
4. `sync3D`, in the loop over `G.ships`, before `if(!V3.anim[s.id]){m.position.copy(...)`: `if(m.userData.mdl.damage)at(s.id,()=>{const h=hullDmg(s);m.userData.mdl.damage(!h?0:h*2>=s.hull?2:1)});` (`at` waits until the shot arrives)
5. Nothing for engines: today's loop already drives them (`userData.eng`).
For ACT: `m.userData.mdl` is the ship: `.hull .wings[] .cockpit .engines[] (userData.r) .guns[] (userData.muzzle, in the space of the ship)`, `.power(k)`, `.damage(0..2)`. While a ship lives it is ONE mesh and the parts are empty places; `.split()` (at its end) puts a mesh into every part, then move and turn the parts. Colour of danger: `XWF.DANGER`, magenta 0xff3fc8.
## ACT wants
Three lines (tried in every film and in `film-act-test.js`, which put them into the served page by `proof/film/act-hooks.js` until they stand in the file). `body.html` and `build.py` are done: `film-ships.js`, then `film-act.js`, behind `hulls-late.js`.
1. `drainFx`, right after `const m=V3.ships[f.id];`: `if(XWF.act&&XWF.act.fx(f,m))continue;`
2. `loop3D`, before `if(XWF.on)XWF.tick(t,reduce);`: `if(XWF.act)XWF.act.tick(now,t,reduce);`
3. `loop3D`, `V3.busy=!!(` becomes `V3.busy=!!(XWF.act&&XWF.act.busy||`
FLEET's line 4 (damage in `sync3D`) is not needed: ACT sets `.damage()` when the shot has landed, not when the dice know it. If you put it in, write `if(!XWF.act&&m.userData.mdl.damage)`.
`?act=0` = the film look without ACT, `node film-act-test.js` = the same game number for number.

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
## FLEET wants
## ACT wants

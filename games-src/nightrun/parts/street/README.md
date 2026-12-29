# parts/street

Build-order parts (`build.py` finds them by name, order is in `build.py`). Files:

- `foot.js`: on-foot street stage engine
- `footart.js`: ON-FOOT ART: window.FA (the street stage's pictures). Inert
- `footen.js`: on-foot street stage enemies + boss library (W3). Pure data
- `footq.js`: on-foot quality: sprites preloaded before the run starts, no old mock graphics, one fixed size 
- `footstage.js`: the finished on-foot stage (7 sections, Warden gate)
- `purefoot.js`: the street drawn with the owner's art only (W217, flag purefoot, ?purefoot=0 = old)
- `way-new.js`: `?street=new`: goal, distance, one use per action, pacing by place, arrival (robots: qa/street-way.js)
- `room.js`: 21 m of road for the rules on the 3D street: walk in, threat, wait, walk up slowly, hold .8 s, strike, back
- `fights.js`: every section its own fight (kiosk, van as cover, container, dark, pair, stair), sections saved; `?fights=0` = off (test: qa/fights.cjs)
- `streetlook.js`: on-foot street look on phones: one world scale, portrait layout, 3-layer parallax, clip-safe po
- Film look (Settings > Look): `purefoot.js` asks `FILMST.back` (../../film/street-game.js) for the 3D street instead of the painted one; false = the painted one. Test: qa/film-street-test.js, pictures: qa/film-street-shots.js

Hook homes defined here (`hookable`): none.
Hook layers registered here (`HOOK.name(prev=>...)` / `DRAW.extra`): none.

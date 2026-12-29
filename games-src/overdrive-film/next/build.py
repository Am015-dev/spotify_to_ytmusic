#!/usr/bin/env python3
"""Overdrive, test version in the film look. READS the game as it was before the look (../vendor/original/index.html) and puts next/*.js,
in the order of their names, at the end of its module script: same scope, so a function of the game can be replaced (`updateCam = ...`) or wrapped.
Result: games-src/.staging/overdrive-next/ (not in the repo). `publish.py` (coordinator only) puts it live. Serve that folder; `?film=0` = the game as it is.
usage: python3 games-src/overdrive-film/next/build.py [only-these-files ...]"""
import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent; SRC = HERE.parents[1]; LIVE = SRC.parent / 'games/mainhattan-overdrive'; OUT = SRC / '.staging/overdrive-next'
ORIG = HERE.parent / 'vendor/original/index.html'   # the game of 19 Dec: always built from here, the live page already contains next/*.js since 28 Dec
page = ORIG.read_text(encoding='utf8'); BUD = 'bud=lowGfx?3.4e6:2.8e6'; assert page.count(BUD) == 1; page = page.replace(BUD, 'bud=window.__BUD||(lowGfx?3.4e6:2.8e6)');   # points of a picture: 60-frames.js allows more on a strong graphics card
PH = "if(lowGfx)pr=Math.min(pr,SET.q==='low'?1:2);RZ.n++;"; assert page.count(PH) == 1; page = page.replace(PH, PH.replace('RZ.n++;', 'if(window.__PR)pr=Math.min(devicePixelRatio||1,window.__PR,Math.sqrt(3.4e6/(w*h)));RZ.n++;'))   # phones: 60-frames.js sets the pixel ratio
NIL = "'data:,'"; assert page.count(NIL) == 3; page = page.replace(NIL, "'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='")   # an empty item picture: a real 1 x 1 clear one, the old text made every browser report "not loaded data:,"
# the events of the city were made for flat ground: on a hill the coins lay up to 138 m under it, the ball 8 m, and nothing could be picked up above 4 to 6 m
for a, b in (("g.position.set(x,0,z);RO.grp.add(g);ch.objs.push({x,z,", "g.position.set(x,groundY(x,z),z);RO.grp.add(g);ch.objs.push({gy:g.position.y,x,z,"),
             ("<4&&RO.y<4){o.done=true", "<4&&RO.y-o.gy<4){o.done=true"), ("+ch.objs.length);debris(V3(o.x,2,o.z)", "+ch.objs.length);debris(V3(o.x,o.gy+2,o.z)"),
             ("g.position.set(x,2.2,z);RO.grp.add(g);", "const gy=groundY(x,z);g.position.set(x,gy+2.2,z);RO.grp.add(g);"), ("bm.position.y=20;g", "bm.position.y=gy+20;g"),
             ("<5&&RO.y<6){o.done=true", "<5&&RO.y-(o.m.position.y-2.2)<6){o.done=true"), ("ball.position.set(s0[0],4,s0[1])", "ball.position.set(s0[0],groundY(s0[0],s0[1])+4,s0[1])"),
             ("b.m.position.set(b.x,4,b.z)", "b.m.position.set(b.x,groundY(b.x,b.z)+4,b.z)"), ("d<7.5&&RO.y<6&&", "d<7.5&&RO.y-groundY(b.x,b.z)<6&&")):
    assert page.count(a) == 1, a; page = page.replace(a, b)
# the city race said its own name twice, and its way in a line too long for a phone; the ways stand on the signs at the road
for a, b in (("C.kind==='quick'?'QUICK RACE · ':", "C.kind==='quick'?'':"), ("who+' · 2 ROUTES'+(C.off?' · PARK CUT':'')+(C.water?' · RIVER BOAT':'')+' · GRAB THE ? BRICKS'", "who+' · GRAB THE ? BRICKS'")):
    assert page.count(a) == 1, a; page = page.replace(a, b)
start = page.rindex('<script type="module">'); end = page.index('</script>', start)
files = [f for f in sorted(HERE.glob('*.js')) if not sys.argv[1:] or f.name in sys.argv[1:]]
code = ''.join(f"\n/* {f.name} */\nif(FILM.on)try{{\n{f.read_text(encoding='utf8')}\n}}catch(e){{console.error('film {f.name}',e)}}\n" for f in files)
assert '</script' not in code
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'index.html').write_text(page[:end] + "\nconst FILM=window.FILM={on:new URLSearchParams(location.search).get('film')!=='0'};" + code + page[end:], encoding='utf8')
for f in LIVE.iterdir():
    if f.name != 'index.html' and not (OUT / f.name).exists(): (OUT / f.name).symlink_to(f)
print('built', OUT, [f.name for f in files])

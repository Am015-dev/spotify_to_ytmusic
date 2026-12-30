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
             ("add('crate',x+1.1,z,rnd()*6,2.2)", "add('crate',x+1.1,z,rnd()*6,groundY(x+1.1,z)+2.2)"), ("add('awning',x,z,Math.atan2(-nx,-nz),2.6)", "add('awning',x,z,Math.atan2(-nx,-nz),groundY(x,z)+2.6)"),
             # a passer-by put somewhere else kept the height of the old place for up to 48 pictures (33 m in the air); the height was asked every 8th picture only, over the river's edge he walked on air
             ("p.t=R();p.dir=1;p.side=R()<.5?-1:1;p.jy=0;p.jv=0;p.spin=0}\nconst _pB", "p.t=R();p.dir=1;p.side=R()<.5?-1:1;p.jy=0;p.jv=0;p.spin=0;p.jx=p.jz=0;p.yc=0;p.y=(RO.y||0)+40}\nconst _pB"),
             ("if(!p.yc||(i+HUB.fr)%8===0){p.y=groundAt(x,z,(p.y||0)+3)", "{p.y=groundAt(x,z,(p.y||0)+3)"), ("if(TUNE.lvLod&&d>90&&p.jy<=0", "if(TUNE.lvLod&&d>90&&p.yc&&p.jy<=0"), ("p.y=Math.max(0,p.y)}p.yc=1", "}p.yc=1"),   # and on the bank below height 0 he stood in the air
             # a boat under a bridge was lifted onto the bridge
             ("b.gy=groundAt(b.x,b.z,40)", "b.gy=groundAt(b.x,b.z,-99)"),
             # birds over the river stood on air at height 0: such a place is none
             ("return{x,z,y:Math.max(0,groundAt(x,z,(RO.y||0)+20))}}\nconst LV_PF", "const y=groundAt(x,z,(RO.y||0)+20);if(y<-1)return null;return{x,z,y:Math.max(0,y)}}\nconst LV_PF"),
             ("b.y=F.gull?s.y+rr(26,40):Math.max(0,groundAt(b.x,b.z,s.y+3))", "if(!F.gull&&groundAt(b.x,b.z,s.y+3)<-1){b.x=s.x;b.z=s.z}b.y=F.gull?s.y+rr(26,40):Math.max(0,groundAt(b.x,b.z,s.y+3))"),
             # the green strip between two ways lay flat on the asphalt and began out of nowhere: a rim of pale stones round it, closed at both ends
             ("quad(MP,[e[0],e[1]-.2,e[2]],e,f,[f[0],f[1]-.2,f[2]]);for(let k=0;k<6;k++)MC.push(.85,.83,.8)}nm++;", "quad(MP,[e[0],e[1]-.2,e[2]],[e[0],e[1]+.07,e[2]],[f[0],f[1]+.07,f[2]],[f[0],f[1]-.2,f[2]]);const s=e===a?-1:1,n=.26*s,g=nm%2?.60:.68;quad(MP,[e[0],e[1]+.07,e[2]],[e[0]-p.tz*n,e[1]+.07,e[2]+p.tx*n],[f[0]-o.tz*n,f[1]+.07,f[2]+o.tx*n],[f[0],f[1]+.07,f[2]]);for(let k=0;k<12;k++)MC.push(g,g*.97,g*.92)}"
              "{const cap=(l,r,t,y)=>{const u=[t.tx*y,t.tz*y],h=.07;quad(MP,[l[0],l[1]+h,l[2]],[r[0],r[1]+h,r[2]],[r[0]+u[0],r[1]+h,r[2]+u[1]],[l[0]+u[0],l[1]+h,l[2]+u[1]]);quad(MP,[l[0]+u[0],l[1]+h,l[2]+u[1]],[r[0]+u[0],r[1]+h,r[2]+u[1]],[r[0]+u[0],r[1]-.2,r[2]+u[1]],[l[0]+u[0],l[1]-.2,l[2]+u[1]]);for(let k=0;k<12;k++)MC.push(.64,.62,.58)};const e=CV.mk;if(!(e&&e[0]===S&&e[1]===i)){if(e)cap(e[2],e[3],e[4],.3);cap(a,b,p,-.3)}CV.mk=[S,i+2,d,c,o]}nm++;"),
             # pigeons on the ground asked once, when they came; the hill under them may be laid later
             ("*dt*.8;y=b.y;fl=.05}", "*dt*.8;if((LV.fr+b.k)%20===0)b.y=groundAt(b.x,b.z,b.y+2);y=b.y;fl=.05}"),
             # a car guessed its height for 1.5 m of way and stood .4 m over the top of a steep street: now asked every .5 m (the question itself is 2.6 times quicker, 08-ground.js)
             ("const HT_GD=1.5;", "const HT_GD=.5;"), ("c.fsb===c.b&&ex*ex+ez*ez<2.25", "c.fsb===c.b&&ex*ex+ez*ez<.25"),
             # what flies about when something of a mission breaks starts and lands on the ground there, not at height 0
             ("debris(V3(o.x,2,o.z),V3(0,8,0)", "debris(V3(o.x,groundY(o.x,o.z)+2,o.z),V3(0,8,0)"), ("debris(V3(S.x,4,S.z)", "debris(V3(S.x,groundY(S.x,S.z)+4,S.z)"), ("debris(V3(o.x,1.5,o.z)", "debris(V3(o.x,groundY(o.x,o.z)+1.5,o.z)"),
             ("debris(V3(S.x,2+k*3,S.z)", "debris(V3(S.x,groundY(S.x,S.z)+2+k*3,S.z)"),
             ("b.m.position.set(b.x,4,b.z)", "b.m.position.set(b.x,groundY(b.x,b.z)+4,b.z)"), ("d<7.5&&RO.y<6&&", "d<7.5&&RO.y-groundY(b.x,b.z)<6&&")):
    assert page.count(a) == 1, a; page = page.replace(a, b)
# the city race said its own name twice, and its way in a line too long for a phone; the ways stand on the signs at the road
for a, b in (("C.kind==='quick'?'QUICK RACE · ':", "C.kind==='quick'?'':"), ("who+' · 2 ROUTES'+(C.off?' · PARK CUT':'')+(C.water?' · RIVER BOAT':'')+' · GRAB THE ? BRICKS'", "who+' · GRAB THE ? BRICKS'")):
    assert page.count(a) == 1, a; page = page.replace(a, b)
# eight cars went three times a picture through all their parts to find the bricks and the wheels: the list is kept until a car gets other parts. (65-cull.js leaves out hidden parts in its own way: then that one)
i = page.index("const _crD=new THREE.Vector3(),_crF=mkF()"); j = page.index("}}catch(e){}})(posShip);", i); part = page[i:j]; assert part.count("ud.m.traverse(") == 3
page = page[:i] + "const SP_parts=ud=>{const h=ud.m;if(h.__carWalk)return{forEach:f=>h.traverse(f)};let c=ud.spParts;const V=ud.gbV,n=V?Object.keys(V).length:0;if(!c||c.h!==h||c.a!==ud.gbM||c.k!==ud.gbM.length||c.V!==V||c.n!==n||c.c!==h.children.length){c=ud.spParts={h,a:ud.gbM,k:ud.gbM.length,V,n,c:h.children.length,L:[]};h.traverse(o=>{if(o.isMesh&&(o.userData.gb||o.userData.r))c.L.push(o)})}return c.L};\n" + part.replace("ud.m.traverse(", "SP_parts(ud).forEach(") + page[j:]
# figures too tall are looked for in the whole scene: four times a second instead of fifteen
# the rule "two cards at most" was asked again whenever a card moved (the arrow turns in every picture): now when one comes, goes or changes its kind, and every 150 ms as before
for a, b in (("QA8_step(1/4)", "QA8_step(1/15)"), ("for(const t of ART8.ims)t.instanceMatrix.needsUpdate=true}", "for(const t of ART8.ims)if(t.count){const a=t.instanceMatrix;a.clearUpdateRanges();a.addUpdateRange(0,t.count*16);a.needsUpdate=true}}"), ("mo=new MutationObserver(gov)", "mo=new MutationObserver(L=>{const D=s=>(/display:[^;]*/.exec(s||'')||[''])[0];if(L.some(r=>{const n=r.target.getAttribute(r.attributeName);return r.attributeName==='style'?D(n)!==D(r.oldValue):n!==r.oldValue}))gov()})"), ("attributes:true,attributeFilter:['hidden','style','class']})}\n  document.body", "attributes:true,attributeOldValue:true,attributeFilter:['hidden','style','class']})}\n  document.body")):
    assert page.count(a) == 1, a; page = page.replace(a, b)
PL = "(p.type==='boost'?5:4)"; assert page.count(PL) == 1; page = page.replace(PL, "(p.nar||(p.type==='boost'?5:4))")   # the plates of a short cut are narrow: 47-tricks.js
PM = 'new THREE.PlaneGeometry(9,16)'; assert page.count(PM) == 1; page = page.replace(PM, 'new THREE.PlaneGeometry(p.nar?p.nar*2:9,16)')
IS = 'R15_ISL=6,R15_CW=22,'; assert page.count(IS) == 1; page = page.replace(IS, 'R15_ISL=4,R15_CW=16,')   # side roads began 24 m and ended 28 m beside the main road: at 270 km/h nobody got in or out without the wall
NJ = 'for(let d=-40;d<=R15_LEN+40&&!bad;d+=10){const s=s0+d;'; assert page.count(NJ) == 1; page = page.replace(NJ, 'for(let d=60;d<=280&&!bad;d+=10)if(jumpAt(td,s0-d))bad=true;' + NJ)   # who lands from a jump right before a side road cannot steer into it
ND = 'else if(y>R15_dvq(q)){a=HALF+R15_ISL+1.5*g;'; assert page.count(ND) == 1; page = page.replace(ND, 'else if(y>Math.min(R15_dvq(q),HALF+.8+9*g)){a=lerp(HALF+.8,HALF+R15_ISL+1.5,g);')   # who has left the road when the island begins is in the side road: its pointed end leads him in
# one height of the ground for everything: 08-ground.js answers instead of the smooth formula
GY = "const groundY=(x,z)=>{groundYs(x,z);return _G[0]};"; assert page.count(GY) == 1; page = page.replace(GY, "const GROUND={f:null,top:(x,z)=>groundY(x,z)};const groundY=(x,z)=>{if(GROUND.f)return GROUND.f(x,z);groundYs(x,z);return _G[0]};")
# what a mission puts on a road that runs over a bridge stands on the bridge (a delivery lay in the river, 15.9 m under it): 08-ground.js, GROUND.top
lines = page.split('\n'); inside = [i for i, l in enumerate(lines) if l.startswith(('function qFlag(', 'function qvFig(', 'function qvPlace('))]
inside += range(next(i for i, l in enumerate(lines) if l.startswith('function qvStart(')), next(i for i, l in enumerate(lines) if l.startswith('function qvAssist(')))
c0 = next(i for i, l in enumerate(lines) if l.startswith('function chStart(')); inside += range(c0, next(i for i, l in enumerate(lines) if l.startswith('function mapIcon(')))
assert sum(lines[i].count('groundY(') for i in set(inside)) > 25
for i in set(inside): lines[i] = lines[i].replace('groundY(', 'GROUND.top(')
page = '\n'.join(lines)
start = page.rindex('<script type="module">'); end = page.index('</script>', start)
files = [f for f in sorted(HERE.glob('*.js')) if not sys.argv[1:] or f.name in sys.argv[1:]]
code = ''.join(f"\n/* {f.name} */\nif(FILM.on)try{{\n{f.read_text(encoding='utf8')}\n}}catch(e){{console.error('film {f.name}',e)}}\n" for f in files)
assert '</script' not in code
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'index.html').write_text(page[:end] + "\nconst FILM=window.FILM={on:new URLSearchParams(location.search).get('film')!=='0'};" + code + page[end:], encoding='utf8')
for f in LIVE.iterdir():
    if f.name != 'index.html' and not (OUT / f.name).exists(): (OUT / f.name).symlink_to(f)
print('built', OUT, [f.name for f in files])

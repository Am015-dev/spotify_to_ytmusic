# Builds tidewake.html (the playable game, one self-contained file) and x.js (all our scripts, for node --check).
# The kit (../kit/kit.js) is never edited: KIT_PATCHES are string replaces applied to the COPY inlined here (each warns if its anchor is gone).
import re,os,sys,json
D=os.path.dirname(os.path.abspath(__file__))
SP=os.path.abspath(os.path.join(D,'..','..'))
def rd(p):return open(p,encoding='utf-8').read()
GLB_BLOCK=r'''
/* ---- GLB junk + leviathan (full-detail files on desktop, -lite files on phones and Low; the 2D board keeps its drawings, the 2D leviathan gets the thumbnail). Preloaded from models/*.glb, cloned per use. ---- */
var GLBK = { ok: false, p: null, junk: null, lev: null };
function glbVarK() {
  var ph = false; try { ph = Math.min(innerWidth, innerHeight) < 600 || (matchMedia('(pointer:coarse)').matches && Math.max(innerWidth, innerHeight) < 1200); } catch (e) {}
  return K.q === 'low' || ph ? '-lite' : '';
}
function glbLoadK() {
  if (!global.GXGLB) return; var v = glbVarK(); if (GLBK.v === v && GLBK.p) return;
  var first = !GLBK.p; GLBK.v = v; GLBK.ok = false; if (!first) try { GXGLB.dispose(); } catch (e) {}
  var me = GLBK.p = Promise.all([GXGLB.load('models/junk' + v + '.glb'), GXGLB.load('models/leviathan' + v + '.glb')]).then(function (r) {
    if (GLBK.p !== me) return;
    GLBK.junk = GXGLB.prep(r[0], { len: .76, ground: true, env: .8 }); GLBK.lev = GXGLB.prep(r[1], { h: .58, ground: true, env: .8 }); glbLight(GLBK.junk, .3); glbLight(GLBK.lev, .75); GLBK.ok = true; glbRefresh();
  }).catch(function () { if (GLBK.p === me) GLBK.p = null; });
}
// the painted models are dark from straight above: let their own picture glow a little so they read on the board
function glbLight(o, k) { o.traverse(function (m) { if (m.isMesh && m.material) { var t = m.material; if (t.map) { t.emissiveMap = t.map; t.emissive = new THREE.Color('#ffffff'); } t.emissiveIntensity = t.map ? k : 0; t.needsUpdate = true; } }); }
function glbRefresh() {
  if (!K.on || !GLBK.ok) return;
  Object.keys(S.ships).forEach(function (k) { var s = S.ships[k]; if (!s.g) return; var vis = s.g.visible; K.gShips.remove(s.g); if (s.wake) { K.gShips.remove(s.wake); s.wake.geometry.dispose(); } if (s.ring) K.gShips.remove(s.ring); s.g = null; buildShip3D(s); s.g.visible = vis; });
  Object.keys(S.levs).forEach(function (k) { var L = S.levs[k]; if (!L.group) return; var vis = L.group.visible, p = L.group.position.clone(); K.gMisc.remove(L.group); L.group = buildLevCreature(L); L.group.position.copy(p); L.group.scale.setScalar(1.55); L.group.visible = vis; K.gMisc.add(L.group); if (L.mesh) L.mesh.group = L.group; });
  K.dirty = true;
}
function glbDressShip(s, g, col) {
  g.children.forEach(function (c) { c.visible = false; });
  var m = GLBK.junk.clone(true); m.scale.multiplyScalar(.94); g.add(m);
  var h = GLBK.junk.userData.size.y, flag = new THREE.Mesh(new THREE.PlaneGeometry(.1, .05, 4, 1), new THREE.MeshStandardMaterial({ color: col.sail, side: THREE.DoubleSide, roughness: .8, emissive: col.sail, emissiveIntensity: .3 }));
  flag.position.set(-.06, h + .035, 0); g.add(flag); s.flag = flag; s.sails.length = 0;
  var pole = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .07, 5), new THREE.MeshStandardMaterial({ color: '#5a3b22' })); pole.position.set(-.01, h, 0); g.add(pole);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(.31, .33, .03, 40), new THREE.MeshStandardMaterial({ color: col.sail, emissive: col.sail, emissiveIntensity: .35, roughness: .55 })); base.position.y = .0; g.add(base);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .014, 6, 40), new THREE.MeshStandardMaterial({ color: '#fff2cf', emissive: '#fff2cf', emissiveIntensity: .3, roughness: .5 })); ring.rotation.x = Math.PI / 2; ring.position.y = .016; g.add(ring);
}
function glbDressLev(L, g) {
  g.children.forEach(function (c) { c.visible = false; });
  var hold = new THREE.Group(); hold.add(GLBK.lev.clone(true)); g.add(hold); L.glb = hold; hold.position.y = -.02;
}
function updLevGLB(L, t) {
  var h = L.glb, r = Math.max(.02, L.rise); h.scale.set(.6 + .4 * r, r, .6 + .4 * r); h.scale.multiplyScalar(1 + .1 * L.roar); h.rotation.y = Math.sin(t * .5 + L.ph) * .2 + L.a0; h.position.y = -.34 * (1 - r) - .02;
}
'''
KIT_PATCHES=[
 # painted expansion pictures (media/exp-x1-*.webp, shell list gxExp): a flat painted piece instead of the drawn one, only when the file is there
 ("TWKit.riftGate = function (c, r, on, o) {", "function expFace(g, name, y, s) { var u = global.gxExp && global.gxExp(name); if (!u) return; g.children.forEach(function (k) { k.visible = false; }); var t = new THREE.TextureLoader().load(u); if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; var m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); }\nTWKit.riftGate = function (c, r, on, o) {"),
 ("G_.g = g; G_.up = up; G_.disc = disc; G_.runes = runes; G_.glow = glow; K.gMisc.add(g);", "G_.g = g; G_.up = up; G_.disc = disc; G_.runes = runes; G_.glow = glow; K.gMisc.add(g); expFace(g, 'tile-rift', .03, .92);"),
 ("M_.g = g; M_.mat = mat;", "M_.g = g; M_.mat = mat; expFace(g, 'tile-maelstrom', .03, .94);"),
 ("W.g = g; W.m = m;", "W.g = g; W.m = m; expFace(g, 'tile-rogue', .04, .96);"),
 ("M0.g = g; M0.glow = glow;", "M0.g = g; M0.glow = glow; expFace(g, 'marker-rogue', .06, .56);"),
 ("  gate: function (c, r, on, G_) {", "  exp2d: function (id, cx, cy, w, name) { var u = global.gxExp && global.gxExp(name); if (!u) return false; el('g', { 'data-id': id, 'pointer-events': 'none' }, R2.gSpecial, '<image href=\"' + u + '\" x=\"' + (cx - w / 2) + '\" y=\"' + (cy - w / 2) + '\" width=\"' + w + '\" height=\"' + w + '\"/>'); return true; },\n  gate: function (c, r, on, G_) {"),
 ("var p = G_.pal || ['#9b5cff', '#35e0ff'], cx = c - 2.5, cy = r - 2.5;", "if (R2.exp2d(id, c - 2.5, r - 2.5, .92, 'tile-rift')) return; var p = G_.pal || ['#9b5cff', '#35e0ff'], cx = c - 2.5, cy = r - 2.5;"),
 ("if (!on) return; var cx = c - 2.5, cy = r - 2.5; el('g', { 'data-id': id, 'pointer-events': 'none' }, R2.gSpecial, '<circle cx=\"' + cx + '\" cy=\"' + cy + '\" r=\".44\"", "if (!on) return; var cx = c - 2.5, cy = r - 2.5; if (R2.exp2d(id, cx, cy, .94, 'tile-maelstrom')) return; el('g', { 'data-id': id, 'pointer-events': 'none' }, R2.gSpecial, '<circle cx=\"' + cx + '\" cy=\"' + cy + '\" r=\".44\""),
 ("var ox = c - G, oy = r - G; el('g'", "var ox = c - G, oy = r - G; if (R2.exp2d(id, ox + .5, oy + .5, .96, 'tile-rogue')) return; el('g'"),
 ("right: [G + .85, index - 3.5] }[edge]; el('g', { 'data-id': 'rogue'", "right: [G + .85, index - 3.5] }[edge]; if (R2.exp2d('rogue', p[0], p[1], .56, 'marker-rogue')) return; el('g', { 'data-id': 'rogue'"),
 ("family=IM+Fell+English+SC&family=Cormorant+Garamond:wght@500;700&display=swap","family=IM+Fell+English+SC&display=swap"),
 ("Promise.all([document.fonts.load(\"32px 'IM Fell English SC'\"), document.fonts.load(\"700 32px 'Cormorant Garamond'\")])","document.fonts.load(\"32px 'IM Fell English SC'\")"),
 # 1. route the render loop through PerfHUD (frame timing + idle saver)
 ("function raf(fn) { return (global.requestAnimationFrame ||","function raf(fn) { return ((global.PerfHUD && global.PerfHUD.raf) || global.requestAnimationFrame ||"),
 # 2. PerfHUD owns the automatic step-down (the kit's own watchdog would fight it)
 ("if (K.pref === 'auto' && fr.hist.length >= 60)","if (!global.PerfHUD && K.pref === 'auto' && fr.hist.length >= 60)"),
 # 3. pixel ratio through PerfHUD's cap
 ("r.setPixelRatio(Math.min(global.devicePixelRatio || 1, c.dpr));","r.setPixelRatio(global.PerfHUD ? PerfHUD.pixelRatio(Math.min(global.devicePixelRatio || 1, c.dpr)) : Math.min(global.devicePixelRatio || 1, c.dpr));"),
 # 4. Auto = Low on a software GPU (the game sets TW_SOFTGPU before init)
 ("function autoQ() { var small = false;","function autoQ() { if (global.TW_SOFTGPU) return 'low'; var small = false;"),
 # 5. apply-only quality (PerfHUD's auto / test changes must not be saved)
 ("TWKit.getQuality = function () {","TWKit._applyQ = function (q) { if (K.on && GFX[q]) applyQ(q); };\nTWKit.getQuality = function () {"),
 # 6. FRAMING: the whole board (frame, edge numbers, ships on the start marks and the raised creatures) must fit; the default region cropped the sides and the top row
 ("var x0 = -HALF - .12, x1 = HALF + .12, z0 = -HALF - .08, z1 = HALF + .1;","var x0 = -HALF - (global.TW_PADX || .55), x1 = HALF + (global.TW_PADX || .55), z0 = -HALF - (global.TW_PADT || 1.0), z1 = HALF + (global.TW_PADB || .5);"),

 # 8. the painted board as a picture for the Boxes and cards page
 ("function boardTex() {","TWKit.paintBoard = paintBoard;\nfunction boardTex() {"),
 # printed board numbers: die 1-6 names columns 2,3,4,4,5,6 and rows likewise from the bottom
 ("for (var n = 1; n <= 6; n++) { var u = n - 3.5; medal(u, -G - .42, n); medal(u, G + .42, n); medal(-G - .42, u, n); medal(G + .42, u, n); }",
  "[[-2, '1'], [-1, '2'], [0, '3·4'], [1, '5'], [2, '6']].forEach(function (q) { medal(q[0], -G - .42, q[1]); medal(q[0], G + .42, q[1]); medal(-G - .42, -q[0], q[1]); medal(G + .42, -q[0], q[1]); });"),
 # blue or gold arrows, as printed on the leviathan tiles
 ("x.fillStyle = C.gold; x.fill(); x.strokeStyle = C.ink; x.lineWidth = w * .008; x.stroke(); x.restore();", "x.fillStyle = a.g === 0 ? '#5b93e8' : C.gold; x.fill(); x.strokeStyle = C.ink; x.lineWidth = w * .008; x.stroke(); x.restore();"),
 # 7. GLB junk and leviathan (see the GLB block): loader + helpers
 ("var hullG = null;",GLB_BLOCK+"var hullG = null;"),
 ("g.traverse(function (o) { if (o.isMesh) { o.castShadow = q.shadows; } });\n  s.g = g;","if (GLBK.ok) glbDressShip(s, g, col);\n  g.traverse(function (o) { if (o.isMesh) { o.castShadow = q.shadows; } });\n  s.g = g;"),
 ("g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });\n  return g;\n}\nfunction levPoint","if (GLBK.ok) glbDressLev(L, g); else L.glb = null;\n  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });\n  return g;\n}\nfunction levPoint"),
 ("if (!L.group || !L.group.visible) return; var tube = L.tube;","if (!L.group || !L.group.visible) return; if (L.glb) return updLevGLB(L, t); var tube = L.tube;"),
 ("function applyQ(q, first) {\n  K.q = q;","function applyQ(q, first) {\n  K.q = q; glbLoadK();"),
 # 9. painted sea (tile-water-a..d, one per square) and compass rose, when media/ has loaded them before the board is painted (TW_ART, loaded in the page head); the drawn sea is the fallback
 ("x.fillStyle = g; x.fillRect(0, 0, S_, S_);\n  // ink-wash blotches","x.fillStyle = g; x.fillRect(0, 0, S_, S_);\n  if (global.TW_ART && TW_ART.water) for (var wr = 0; wr < 6; wr++) for (var wc = 0; wc < 6; wc++) x.drawImage(TW_ART.water[(wr * 2 + wc * 3) % 4], X(wc - G), X(wr - G), pu + 1, pu + 1);\n  x.fillStyle = 'rgba(9,42,62,.66)'; x.fillRect(0, 0, S_, S_);\n  // ink-wash blotches"),
 ("function compass(x, cx, cy, R, a) {\n  x.save();","function compass(x, cx, cy, R, a) {\n  if (global.TW_ART && TW_ART.compass) { x.save(); x.globalAlpha = a; x.drawImage(TW_ART.compass, cx - R * 1.08, cy - R * 1.08, R * 2.16, R * 2.16); x.restore(); return; }\n  x.save();"),
 # 10. leviathan tiles are red on the board, in 2D and on the reference cards (danger = red everywhere, sea tiles = teal)
 ("g.addColorStop(0, '#1a4a58'); g.addColorStop(.6, '#0e2f3d'); g.addColorStop(1, '#061821');","g.addColorStop(0, '#b8453a'); g.addColorStop(.6, '#8e2a26'); g.addColorStop(1, '#5e1717');"),
 ("R() < .5 ? '40,140,150' : '5,20,30'","R() < .5 ? '210,90,60' : '50,8,8'"),
]
kit=rd(os.path.join(SP,'tidewake','kit','kit.js'))
miss=[a for a,_ in KIT_PATCHES if a not in kit]
if miss:print('WARNING kit patch anchors not found:',miss,file=sys.stderr)
for a,z in KIT_PATCHES:kit=kit.replace(a,z)
# BOARD 7x7 (the published board): the kit is drawn for 6x6; widen it here (G = grid half-size, centres at c - 3, edge numbers 1-6 over columns/rows 1-6)
def _b7(k):
  n0=k
  k=k.replace('var G = 3, M = 1.45','var G = 3.5, M = 1.45').replace('cells: 6,','cells: 7,').replace('6 by 6 squares','7 by 7 squares').replace('rrShape(9.6, 9.6,','rrShape(10.6, 10.6,')
  k=re.sub(r'(\w) - 2\.5\b',r'\1 - 3',k)
  k=k.replace('index - 3.5','index - 4').replace('var u = n - 3.5','var u = n - 4')
  for v in ['r','c','e','rr','cc','r2','c2','wr','wc']:k=re.sub(r'\b%s < 6\b'%v,'%s < 7'%v,k)
  k=k.replace('if (c === 5 && (p === 2 || p === 3))','if (c === 6 && (p === 2 || p === 3))').replace('if (r === 5 && (p === 4 || p === 5))','if (r === 6 && (p === 4 || p === 5))').replace('if (c && c < 5 && r && r < 5) continue;','if (c && c < 6 && r && r < 6) continue;')
  # a tap in the frame just outside the chart picks the nearest edge square (the start-mark pop-up then offers that square's marks as big buttons)
  k=k.replace("  var cc = Math.floor(x + G), rr = Math.floor(z + G);\n","  var cc = Math.floor(x + G), rr = Math.floor(z + G);\n  if ((cc < 0 || cc > 6 || rr < 0 || rr > 6) && Math.abs(x) < G + 1 && Math.abs(z) < G + 1) { cc = Math.max(0, Math.min(6, cc)); rr = Math.max(0, Math.min(6, rr)); }\n")
  k=k.replace('l <= 6;','l <= 7;').replace('c + dc < 6','c + dc < 7').replace('r + dr < 6','r + dr < 7')
  return k
kit=_b7(kit)
# ui.js is the join of ui1..ui5.js (kept in parts for editing)
open(os.path.join(D,'ui.js'),'w',encoding='utf-8').write(''.join(rd(os.path.join(D,'ui%d.js'%i)) for i in range(1,11) if i!=8)+rd(os.path.join(D,'pages.js'))+rd(os.path.join(D,'journey.js'))+rd(os.path.join(D,'first.js')))
T=os.path.join(SP,'node_modules','three','build','three.min.js')
SRC={'gx-boxes.js':os.path.join(SP,'shell','gx-boxes.js'),'gx-rules.js':os.path.join(SP,'shell','gx-rules.js'),'rules.js':os.path.join(D,'rules.js'),'gx-scenario.js': os.path.join(SP, 'shell', 'gx-scenario.js'), 'scn.js': os.path.join(D,'scn.js'), 'shell.js':os.path.join(SP,'shell','shell.js'),'gx-viewport.js':os.path.join(SP,'shell','gx-viewport.js'),'gx-skin.js':os.path.join(SP,'shell','gx-skin.js'),'gx-help.js':os.path.join(SP,'shell','gx-help.js'),'gx-glb.js':os.path.join(SP,'shell','gx-glb.js'),'gx-tutor.js':os.path.join(SP,'shell','gx-tutor.js'),'gx-scenario-tutor.js':os.path.join(SP,'shell','gx-scenario-tutor.js'),'perfhud.js':os.path.join(SP,'perf','perfhud.js'),
     'gameaudio.js':os.path.join(SP,'audio','gameaudio.js'),'audio-data.js':os.path.join(SP,'tidewake','audio','audio-data.js'),
     'gx-journey.js':os.path.join(SP,'shell','gx-journey.js'),'gx-story.js':os.path.join(SP,'shell','gx-story.js'),'journey-story.json':os.path.join(SP,'tidewake','journey-story.json'),
     'data.js':os.path.join(D,'src','data.js'),'engine.js':os.path.join(D,'src','engine.js'),'ai.js':os.path.join(D,'src','ai.js'),'voyages.js':os.path.join(D,'src','voyages.js'),'tutscript.js':os.path.join(D,'src','tutscript.js'),'netstrip.js':os.path.join(D,'src','netstrip.js'),
     'trystero.min.js':os.path.join(SP,'net','trystero.min.js'),'netroom.js':os.path.join(SP,'net','netroom.js'),'gx-music.js':os.path.join(SP,'shell','gx-music.js'),'media.js':os.path.join(D,'media.js'),
     'px.js':os.path.join(SP,'tidewake','fx','px.js'),'rain.js':os.path.join(SP,'tidewake','fx','rain.js'),'spray.js':os.path.join(SP,'tidewake','fx','spray.js'),'fx.js':os.path.join(SP,'tidewake','fx','fx.js')}
ORDER = ['gx-scenario.js', 'scn.js', 'shell.js','gx-viewport.js','gx-skin.js','gx-help.js','gx-tutor.js','gx-scenario-tutor.js','gx-music.js','perfhud.js','trystero.min.js','netroom.js','three.min.js','gx-glb.js','kit.js','data.js','chart.js','engine.js','ai.js','voyages.js','tutscript.js','netstrip.js','gx-journey.js','gx-story.js','journey-story.json','place.js','texts.js','gameaudio.js','audio-data.js','sound.js','net.js','px.js','rain.js','spray.js','fx.js','ui.js','media.js','lessons.js','gx-rules.js','rules.js','gx-boxes.js','boxpage.js']
TW_LOADER="""<script>/* painted sea + compass for the board paint (kit patch 9): TW_ART.water is set only when all four tiles loaded */
window.TW_ART={};(function(){function ld(f,cb){var i=new Image();i.onload=function(){cb(i)};i.src='media/'+f+'.webp'}
var W=[],n=0;['a','b','c','d'].forEach(function(k,j){ld('tile-water-'+k,function(i){W[j]=i;if(++n===4)TW_ART.water=W})});ld('compass-rose',function(i){TW_ART.compass=i})})();</script>"""
# the text face is inlined, so it is there offline and on the first paint
import base64
FONTS=''.join("@font-face{font-family:'Alegreya Sans';font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(w,base64.b64encode(open(os.path.join(SP,'shell','fonts','alegreya-sans-%s.woff2'%f),'rb').read()).decode()) for w,f in (('400 599','400'),('600 900','700')))
h=rd(os.path.join(D,'head.html')).replace('/*SHELL_CSS*/',rd(os.path.join(SP,'shell','shell.css'))).replace('</head>','<style>\n'+rd(os.path.join(SP,'shell','gx-help.css'))+'\n'+rd(os.path.join(SP,'shell','gx-tutor.css'))+'\n'+rd(os.path.join(SP,'shell','gx-scenario-tutor.css'))+'\n'+rd(os.path.join(SP,'shell','gx-skin.css'))+rd(os.path.join(SP,'shell','gx-journey.css'))+'\n'+rd(os.path.join(SP,'shell','gx-story.css'))+'\n'+FONTS+rd(os.path.join(D,'look.css'))+rd(os.path.join(SP,'shell','gx-rules.css'))+rd(os.path.join(SP,'shell','gx-boxes.css'))+rd(os.path.join(D,'boxpage.css'))+'\n</style>\n'+TW_LOADER+'</head>',1)
body=rd(os.path.join(D,'body.html')).replace('<!--CREDITS-->',rd(os.path.join(SP,'tidewake','audio','credits.html')))
for f in ORDER:
    tag=f'<script src="{f}"></script>';assert tag in body,f
    if f=='three.min.js':
        t=rd(T);src='!'+t[t.index('),')+2:]
        src=src.replace('console.warn(\'Scripts "build/three.js" and "build/three.min.js" are deprecated','void(\'Scripts "build/three.js" and "build/three.min.js" are deprecated',1)
    elif f=='kit.js':src=kit
    else:src=rd(SRC.get(f,os.path.join(D,f)))
    if f.endswith('.json'):src='window.JSTORY='+json.dumps(json.loads(src),ensure_ascii=False,separators=(',',':'))+';'
    if f=='fx.js' and os.environ.get('TW_FX_ON')=='1':src=src.replace("on: q === '1'","on: q !== '0'")   # gate/test builds only: effects on without ?fx=1
    src=src.replace('</script','<\\/script')
    body=body.replace(tag,'<script>\n'+src+'\n</script>')
# 3D is the normal look, fetched through GXL3: the shared decision (shell/gx-look3d.js) and look3d.js in one script; the lazy file (the pieces and the sea, three.js is in the page already) is written to games/tidewake/models/, which goes out with the page; its address carries its hash
sea=rd(os.path.join(D,'craft3d.js'))+'\n;\n'+rd(os.path.join(D,'sea3d.js'))
M3=os.path.join(SP,'..','games','tidewake','models');os.makedirs(M3,exist_ok=True);open(os.path.join(M3,'sea3d.js'),'w',encoding='utf-8').write(sea)
body=body.replace('</body>','<script>\n'+rd(os.path.join(SP,'shell','gx-look3d.js'))+'\n'+rd(os.path.join(D,'look3d.js')).replace('@V@',__import__('hashlib').md5(sea.encode('utf-8')).hexdigest()[:8])+'\n</script>\n</body>',1)
body=body.replace('</body>','<script>\n'+rd(os.path.join(D,'src','dev.js'))+'\n</script>\n<script>\n'+rd(os.path.join(SP,'shell','gx-devreport.js'))+'\n</script>\n</body>',1)   # dev bug notes: inert unless ?dev=1
out=h+body
out=out.replace('__GX_BUILD_MD5__',__import__('hashlib').md5(out.encode('utf-8')).hexdigest())
open(os.path.join(D,'tidewake.html'),'w',encoding='utf-8').write(out)
js='\n'.join(x for x in re.findall(r'<script>(.*?)</script>',out,re.S) if not x.startswith('\n!'))
open(os.path.join(D,'x.js'),'w',encoding='utf-8').write(js)
print('tidewake.html',len(out.encode('utf-8')),'bytes')

// ===================== bomb3d.js: the bomb on the table in 3D (?look=3d) =====================
// Drawing only. The page keeps its own layout, taps, texts and names; this file reads where every wire, lamp and mat stands in the page and
// puts a real one exactly there: the level z = 0 of the machine is the page itself, one unit is one pixel, and the eye looks from the player's side.
// standing loop = a wire that is still in; two sprung ends and a slate plate = cut; bright slot = I may point at it, gold = it answers the choice that is open.
(function () { 'use strict';
var T = window.THREE, B3 = window.BOMB3D = { on: false, dead: false, calls: 0, tris: 0, frames: 0 };
if (!T) return;
var tb = document.getElementById('tb'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
var R, cv, cam, scene, root, sun, W = 0, H = 0, D = 0, EX = 0, EY = 0, crew3, mine3, body, dial, lamps, bits, tongs, flash, bombM, sty, mo, ro;
var wires = {}, game = '', dirty = 0, raf = 0, sigBody = '', sigDial = '', left = null, turnA = null, turnB = 0, turnT = -1e9, shakeT = -1e9, shx = 0, sparksL = [], last = 0, aimed = null, own = [];
var INK = 0x15121f, COL = { back: 0xe58a34, b: 0x3d8df5, y: 0xffc61a, r: 0xe5382a, e: 0x9a5bd6 };
var now = function () { return performance.now(); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
var back = function (t) { t = clamp(t, 0, 1) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; }, soft = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };

// ---------- shapes ----------
function rrect(w, h, r) { var s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
// a rounded slab, its foot at z = 0
function slab(w, h, d, r, bev, seg) { bev = bev || 0; var g = new T.ExtrudeGeometry(rrect(w - 2 * bev, h - 2 * bev, r), { depth: Math.max(.001, d - 2 * bev), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: seg || 4 }); g.translate(0, 0, bev); return g; }
function frame(w, h, t, r, d) { var s = rrect(w, h, r); s.holes.push(rrect(w - 2 * t, h - 2 * t, Math.max(1, r - t))); return d ? new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }) : new T.ShapeGeometry(s, 5); }
function tube(pts, r, n) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), n || 16, r, 8, false); }
var ramp;
// the casing's paint: brush strokes, scuffs and plate seams in the painted table's manner
function paint() { var c = document.createElement('canvas'), n = 512; c.width = c.height = n; var g = c.getContext('2d'), s = 7, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; g.fillStyle = '#576287'; g.fillRect(0, 0, n, n);
  for (var i = 0; i < 150; i++) { var x = rnd() * n, y = rnd() * n, l = 40 + rnd() * 150; g.strokeStyle = rnd() < .5 ? 'rgba(140,156,200,.05)' : 'rgba(22,24,48,.05)'; g.lineCap = 'round'; g.lineWidth = 14 + rnd() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + rnd() * 20 - 10, x + l, y + rnd() * 24 - 12); g.stroke(); }
  for (i = 0; i < 9; i++) { x = rnd() * n; y = rnd() * n; l = 6 + rnd() * 26; g.strokeStyle = 'rgba(21,18,31,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * (.2 + rnd() * .5)); g.stroke(); g.strokeStyle = 'rgba(190,204,240,.5)'; g.beginPath(); g.moveTo(x + 1, y + 2); g.lineTo(x + l + 1, y - l * .3 + 2); g.stroke(); }
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / n, 1 / n); return t; }
function toon(c, o) { return new T.MeshToonMaterial(Object.assign({ color: c, gradientMap: ramp }, o || {})); }
function flat(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: c }, o || {})); }

// ---------- a bank: every wire of the crew, or every wire of mine, in a few instanced draws ----------
var M4, Q, V3, S3, C1, E3;
function Bank(clip) { this.p = {}; this.g = new T.Group(); var me = this, o = clip ? { clippingPlanes: clip } : {};
  var add = function (k, geo, mat, cast, recv) { var m = new T.InstancedMesh(geo, mat, 90); m.count = 0; m.frustumCulled = false; m.castShadow = !!cast; m.receiveShadow = !!recv; m.setColorAt(0, C1.set(0xffffff)); me.g.add(m); me.p[k] = m; };
  var ink = function () { return flat(INK, Object.assign({ side: T.BackSide }, o)); };
  var loop = [[0, -.41, .04], [.03, -.385, .2], [.085, -.2, .35], [.085, .1, .38], [.03, .335, .26], [0, .41, .04]], lo = [[0, 0, .02], [.02, .03, .15], [.14, .07, .2], [.31, .045, .22]], hi = [[0, 0, .02], [-.02, -.02, .15], [-.14, -.05, .2], [-.31, -.03, .22]];
  add('slot', new T.ShapeGeometry(rrect(.97, .97, .11), 4), flat(0xffffff, o), 0, 0);
  add('shade', new T.ShapeGeometry(rrect(.87, .87, .08), 4), toon(0xffffff, o), 0, 1);
  add('sock', slab(.56, .13, .2, .04, .025, 2), toon(0xffffff, o), 1, 1); add('sockO', slab(.64, .185, .2, .05, .02, 2), ink());
  add('loop', tube(loop, .105, 18), toon(0xffffff, o), 1, 0); add('loopO', tube(loop, .15, 14), ink());
  add('lo', tube(lo, .078, 8), toon(0xffffff, o), 1, 0); add('loO', tube(lo, .115, 8), ink()); add('hi', tube(hi, .078, 8), toon(0xffffff, o), 1, 0); add('hiO', tube(hi, .115, 8), ink());
  add('tip', new T.SphereGeometry(.062, 8, 6), toon(0xffd9a0, o), 0, 0);
  add('tag', slab(1, 1, .1, .13, .03), toon(0xffffff, o), 1, 0); add('tagO', slab(1.07, 1.09, .08, .15, .02), flat(0xffffff, Object.assign({ side: T.BackSide }, o))); add('face', new T.ShapeGeometry(rrect(.87, .84, .08), 4), flat(0xffffff, o)); }
Bank.prototype.reset = function () { for (var k in this.p) this.p[k].count = 0; };
Bank.prototype.put = function (k, x, y, z, sx, sy, sz, c, rz) { var m = this.p[k], i = m.count++; if (i >= 90) { m.count = 90; return; } Q.setFromEuler(E3.set(0, 0, rz || 0)); M4.compose(V3.set(x, y, z), Q, S3.set(sx, sy, sz)); m.setMatrixAt(i, M4); m.setColorAt(i, C1.set(c == null ? 0xffffff : c)); };
Bank.prototype.done = function () { for (var k in this.p) { var m = this.p[k]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };

// where a thing must stand at height z so that the eye sees it at the page's point x, y
function px(x, z) { return x + (EX - x) * z / D; }
function py(y, z) { var Y = -y; return Y + (EY - Y) * z / D; }

// ---------- one wire ----------
function drawWire(b, w, t) { var s = Math.min(w.w, w.h), x = w.x, y = -w.y, h = w.h, c, k = w.cutT == null ? 1 : (t - w.cutT) / 1000, cut = w.cut && k > .13, live = !cut, wc = live && w.was ? w.was : w;
  c = COL[wc.c]; var rim = w.sel ? 0xffd34d : w.ring ? w.ring : w.lit === 2 ? 0xffd34d : w.lit ? 0xfff1c9 : 0x10131f, up = w.sel ? s * .1 : 0;
  b.put('slot', x, y, .3, w.w, h, 1, rim); b.put('shade', x, y, .6, w.w, h, 1, cut ? 0x39424a : w.lit || w.sel ? 0x46549f : 0x2a3158);
  var sk = cut ? 0x5b646e : 0xd39a3c, sz = s, dy = h * .43; [-1, 1].forEach(function (q) { b.put('sock', x, y + q * dy, .6, sz, sz, sz, sk); b.put('sockO', x, y + q * dy, .4, sz, sz, sz); });
  if (live) { var dim = w.dull ? .68 : 1; C1.set(c).multiplyScalar(dim); var cc = C1.getHex(), zz = s * (w.sel ? 1.18 : 1); b.put('loop', x, y, 0, s, h, zz, cc); b.put('loopO', x, y, 0, s, h, zz); }
  else { var a = calm ? 1 : back((k - .13) / .5), q1 = -1.1 * (1 - a), d1 = C1.set(c).multiplyScalar(.62).getHex(), by = h * .43;
    b.put('lo', x, y - by, 0, s, s, s, d1, -q1); b.put('loO', x, y - by, 0, s, s, s, null, -q1); b.put('hi', x, y + by, 0, s, s, s, d1, -q1); b.put('hiO', x, y + by, 0, s, s, s, null, -q1);
    var cs = Math.cos(-q1), sn = Math.sin(-q1), tp = function (lx, ly, lz, oy) { b.put('tip', x + (lx * cs - ly * sn) * s, y + oy + (lx * sn + ly * cs) * s, lz * s, s, s, s); }; tp(.32, .045, .22, -by); tp(-.32, -.03, .22, by); }
  if (wc.known) { var th = h * (w.small ? .86 : .7), tw = w.w * .84, z = cut ? s * .02 : s * .42 + up; if (cut) { b.put('tag', px(x, z), py(-y, z), z, tw * .82, h * .58, s, 0x4b565f); } else { var X = px(x, z + s * .1), Y = py(-y, z + s * .1); var g = w.lit === 2 || w.sel; b.put('tagO', X, Y, z - s * .03, tw * (g ? 1.07 : 1), th * (g ? 1.1 : 1), s, g ? 0xffd34d : INK); b.put('tag', X, Y, z, tw, th, s, w.dull ? C1.set(c).multiplyScalar(.6).getHex() : c); b.put('face', X, Y, z + s * .13, tw, th, 1, w.dull ? 0xcfc7b4 : 0xfffaf0); } } }

// ---------- what the page shows now ----------
function readPage() { var o = tb.getBoundingClientRect(), t = now(), g = G ? G.seed + ':' + G.mission + ':' + (UI.gameN || 0) : '', fresh = g !== game, pick = tb.classList.contains('pick'), seen = {}; game = g; aimed = null; var ox = o.left + shx, cl = document.getElementById('crew').getBoundingClientRect();
  if (fresh) { wires = {}; left = null; }
  crewClip[0].constant = 0; setClip(cl.top - o.top, cl.bottom - o.top);
  tb.querySelectorAll('#crew .tile,#mine .tile').forEach(function (e) { var r = e.getBoundingClientRect(), u = e.dataset.u, L = e.classList, has = function (k) { return L.contains(k); }, w = wires[u], first = !w; if (!r.width) return; if (first) w = wires[u] = {};
    seen[u] = 1; w.x = r.left - ox + r.width / 2; w.y = r.top - o.top + r.height / 2; w.w = r.width; w.h = r.height; w.mine = has('mine'); var cut = has('cut');
    if (cut && !w.cut) { w.cutT = first || fresh || calm || !ANIM ? null : t; w.was = w.cutT == null ? null : { known: w.known, c: w.c }; } w.known = has('known'); w.e = e; if (w.cutT != null && t - w.cutT < 520) L.add('b3cut'); if (!cut) w.cutT = null; w.cut = cut; w.c = has('r') ? 'r' : has('y') ? 'y' : has('e') ? 'e' : w.known ? 'b' : 'back'; w.small = !!e.querySelector('small');
    var cmp = !!e.closest('.cmp'), glow = has('glow'); w.sel = has('sel') || has('aim'); w.lit = cut || cmp || !glow ? 0 : pick ? 2 : w.mine && has('g-val') ? 0 : 1; if (has('g-solo') && !pick && !tb.classList.contains('learn')) w.lit = 0;
    w.dull = !cut && pick && !glow && !w.sel;
    w.ring = has('hring') ? 0x9fe0ff : has('npick') ? 0xfff3c4 : has('chg') ? e.style.getPropertyValue('--cg') || 0xffd34d : has('just') ? 0xffd34d : has('g-solo') && tb.classList.contains('learn') ? 0x56c46c : 0;
    if (w.cutT === t) { snip(w, t); spray(w.x, w.y, 9, 0xffe066, 130); } else if (w.sel && !w.mine && !cut) aimed = w; });
  for (var u in wires) if (!seen[u]) delete wires[u];
  buildBody(o, ox); readDial(o, ox, t); readLamps(o, ox); }
var crewClip = [], clipY = [0, 0];
// what the crew's rolling area hides is hidden here too: two planes through the eye and the area's upper and lower edge
function setClip(a, b) { clipY = [a, b]; var e = new T.Vector3(EX, EY, D), f = function (pl, y, s) { var n = new T.Vector3(1, 0, 0).cross(new T.Vector3(0, -y - EY, -D)).normalize().multiplyScalar(s); pl.setFromNormalAndCoplanarPoint(n, e); }; f(crewClip[0], a - 14, -1); f(crewClip[1], b, 1);
  [[crewClip[0], b], [crewClip[1], a]].forEach(function (q) { if (q[0].distanceToPoint(new T.Vector3(EX, -(a + b) / 2, 0)) < 0) q[0].negate(); }); }

// ---------- the machine's body: one casing, a head with the dial and the lamps, a tray for every player ----------
function mesh(g, m, x, y, z, cast) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = !!cast; o.receiveShadow = true; return o; }
function wipe(g) { while (g.children.length) { var c = g.children[0]; g.remove(c); c.traverse(function (e) { if (e.isInstancedMesh) e.dispose(); if (e.geometry) e.geometry.dispose(); if (e.material && !e.material.keep) e.material.dispose(); }); } }
function buildBody(o, ox) { var box = function (e) { var r = e.getBoundingClientRect(); return { l: r.left - ox, t: r.top - o.top, w: r.width, h: r.height, r: r.right - ox, b: r.bottom - o.top }; };
  var sg = [].map.call(tb.querySelectorAll('#crew .sg'), function (e) { var b = box(e); b.c = getComputedStyle(e).getPropertyValue('--sc').trim() || '#888'; b.cur = e.classList.contains('cur'); b.cmp = e.classList.contains('cmp'); return b; }), me = tb.querySelector('#mine .sg.me'), st = box(document.getElementById('strip')), cr = box(document.getElementById('crew'));
  if (me) { me = Object.assign(box(me), { c: getComputedStyle(me).getPropertyValue('--sc').trim(), cur: me.classList.contains('cur') }); }
  var sig = JSON.stringify([sg, me, st, W, H]); if (sig === sigBody) return; sigBody = sig; wipe(body); own.length = 0; if (!sg.length) return;
  var l = Math.min.apply(0, sg.map(function (b) { return b.l; })) - 12, r = Math.max.apply(0, sg.map(function (b) { return b.r; })) + 12, b = Math.min(cr.b + 2, Math.max.apply(0, sg.map(function (b) { return b.b; })) + 14), wide = W >= 900, fu = tb.querySelector('#fuse'), tr = tb.querySelector('#track .trk') || tb.querySelector('#cutc'); if (!wide) { l = -6; r = W + 6; } else { l = Math.min(l, box(fu).l - 24); r = Math.max(r, box(tr).r + 24); }
  var steel = toon(0xffffff, { map: B3.paint }), deep = toon(0x232a47), brass = toon(0xd9a441), dark = flat(INK), cx = (l + r) / 2, w = r - l, h = b + 8;
  // the casing, its ink line and the riveted head
  body.add(mesh(slab(w + 7, h + 7, 60, 25, 0, 6), dark, cx, -(b - 8) / 2, -68)); body.add(mesh(slab(w, h, 62, 22, 5, 6), steel, cx, -(b - 8) / 2, -66, 1));
  body.add(mesh(slab(w - 14, st.h - 8, 4, 14, 1.5, 6), deep, cx, -(st.t + st.h / 2), -4, 0));
  var rv = new T.InstancedMesh(new T.SphereGeometry(4.2, 10, 6), brass, 40), n = 0, put = function (x, y) { rv.setMatrixAt(n++, M4.makeTranslation(x, -y, -3)); }; rv.receiveShadow = rv.castShadow = true;
  if (wide) { for (var i = 0; i < 5; i++) { put(l + 11, st.b + 14 + (b - st.b - 28) * i / 4); put(r - 11, st.b + 14 + (b - st.b - 28) * i / 4); } } rv.count = n; body.add(rv);
  if (wide && l > 46) sticks(l, r, b);
  sg.concat(me ? [me] : []).forEach(function (s) { var c = new T.Color(s.c), y = -(s.t + s.h / 2), x = s.l + s.w / 2, m = s === me; if (!s.cur) c.lerp(new T.Color(0x232a47), .55);
    var cl = m ? {} : { clippingPlanes: crewClip };
    if (m) { body.add(mesh(slab(s.w + 6, s.h + 6, 40, 15, 0, 6), dark, x, y, -48)); body.add(mesh(slab(s.w, s.h, 40, 12, 4, 6), steel, x, y, -42, 1)); }
    body.add(mesh(new T.ShapeGeometry(rrect(s.w - 4, s.h - 4, 9), 4), toon(0x1b2140, cl), x, y, -.6)); body.add(mesh(frame(s.w, s.h, s.cur ? 4 : 3, 11, s.cmp ? 3 : 6), toon(c.getHex(), cl), x, y, -1, 1)); });
  // the free quarter of a table for four: the charge itself, the owner's bomb
  bombM = null; var g = document.getElementById('crew'), q = sg[sg.length - 1]; if (g.classList.contains('two') && sg.length % 2 && q.w > 240 && q.h > 90) charge(q.r + (q.l - sg[0].l < 4 ? 10 : 0) + q.w / 2, q.t + q.h / 2, Math.min(q.h * 1.05, 230));
  else { var ge = tb.querySelector('#gear'), t0 = ge ? Math.max(st.b, box(ge).b) : st.b, t1 = Math.min.apply(0, sg.map(function (b) { return b.t; })); if (t1 - t0 > 104) charge(cx, (t0 + t1) / 2 + 3, Math.min(t1 - t0 - 14, 230)); } }
// red sticks of the charge strapped to both sides of the casing, half behind it
function sticks(l, r, b) { var red = toon(0xc8372c), cap = toon(0xf0d9a8), len = Math.min(250, b * .5), G1 = new T.CylinderGeometry(17, 17, len, 16), G2 = new T.CylinderGeometry(19, 19, len + 5, 16), G3 = new T.CylinderGeometry(17.6, 17.6, 16, 16), ink = flat(INK, { side: T.BackSide }), y = -b * .56;
  var A = new T.InstancedMesh(G1, red, 4), O = new T.InstancedMesh(G2, ink, 4), S = new T.InstancedMesh(G3, cap, 8), n = 0, k = 0; [[l - 12, -34, 0], [l - 36, -44, -12], [r + 12, -34, 0], [r + 36, -44, -12]].forEach(function (p) { M4.makeTranslation(p[0], y + p[2], p[1]); A.setMatrixAt(n, M4); O.setMatrixAt(n++, M4); [-.3, .3].forEach(function (f) { S.setMatrixAt(k++, M4.makeTranslation(p[0], y + p[2] + f * len, p[1])); }); });
  A.castShadow = A.receiveShadow = S.receiveShadow = true; body.add(O, A, S); }
var bombP = null;
function charge(x, y, s) { body.add(mesh(new T.CylinderGeometry(s * .5, s * .54, 10, 36).rotateX(Math.PI / 2), toon(0x3a4470), x, -y, 0, 1), mesh(new T.CylinderGeometry(s * .43, s * .43, 11, 36).rotateX(Math.PI / 2), toon(0x1b2140), x, -y, .5));
  if (!window.GXGLB) return; var tk = sigBody; bombP = bombP || GXGLB.load('models/bomb-lite.glb').catch(function () { return null; }); bombP.then(function (src) { if (!src || !B3.on || tk !== sigBody) return; var m = GXGLB.prep(src, { h: 1, yaw: 0, env: .8 }), g = new T.Group(); m.traverse(function (e) { if (e.isMesh) { e.castShadow = true; } if (e.material) e.material.keep = 1; });
    g.add(m); g.scale.setScalar(s * .98); g.rotation.x = .5; g.updateMatrixWorld(true); var c = new T.Box3().setFromObject(g).getCenter(new T.Vector3()), z = s * .4; g.position.set(px(x, z) - c.x, py(y, z) - c.y, z - c.z); bombM = g; body.add(g); R.shadowMap.needsUpdate = true; wake(); }); }

// ---------- the detonator dial: one mark a step, the knob turns towards the red burst ----------
function readDial(o, ox, t) { var f = tb.querySelector('#fuse .fz'), e = document.getElementById('fuse'); dial.visible = !!f; if (!f) { sigDial = ''; return; }
  var r = e.getBoundingClientRect(), s = Math.min(r.width, r.height), n = +f.dataset.tot, v = +f.dataset.left, ang = function (i) { return (225 - 270 * (n - i) / n) * Math.PI / 180; }, sig = [n, v, s].join(); dial.position.set(r.left - ox + r.width / 2, -(r.top - o.top + r.height / 2), 0);
  if (left != null && v !== left && !calm && ANIM) { turnA = knobA(t); turnT = t; if (v < left) { shakeT = t; spray(dial.position.x, -dial.position.y, 16, 0xff8a3a, 170); } } else if (left == null || calm) turnT = -1e9; left = v; turnB = ang(v);
  if (sig === sigDial) return; sigDial = sig; wipe(dial); var u = s / 2, add = function (g, m, z, c) { var q = mesh(g, m, 0, 0, z, c); dial.add(q); return q; }, disc = function (r, d) { return new T.CylinderGeometry(r, r, d, 40).rotateX(Math.PI / 2); };
  add(disc(u, 9), flat(INK), 1); add(new T.TorusGeometry(u * .93, u * .07, 8, 40), toon(0xd9a441), 6, 1); add(disc(u * .9, 9), toon(0x12162a), 2);
  for (var i = n; i > 0; i--) { var a = ang(i), b = ang(i - 1), gap = Math.min(.09, (a - b) * .16), sh = new T.Shape(); sh.absarc(0, 0, u * .84, b + gap, a - gap, false); sh.absarc(0, 0, u * .6, a - gap, b + gap, true); var on = i <= v; add(new T.ShapeGeometry(sh, 8), flat(!on ? 0x39405c : i === 1 ? 0xff4b33 : i <= Math.ceil(n / 2) ? 0xffc02e : 0x57d06a), 7); }
  var star = new T.Shape(), z = ang(0) - .42; for (i = 0; i < 16; i++) { var q = i * Math.PI / 8, k = u * (i % 2 ? .08 : .17); star[i ? 'lineTo' : 'moveTo'](Math.cos(z) * u * .72 + Math.cos(q) * k, Math.sin(z) * u * .72 + Math.sin(q) * k); } add(new T.ShapeGeometry(star), flat(0xff4b33), 7.2);
  var kn = dial.knob = new T.Group(), teeth = new T.Shape(); for (i = 0; i <= 48; i++) { q = i * Math.PI / 24; k = u * (i % 4 < 2 ? .54 : .49); teeth[i ? 'lineTo' : 'moveTo'](Math.cos(q) * k, Math.sin(q) * k); }
  var ptr = new T.Shape(); ptr.moveTo(u * .44, u * .26); ptr.lineTo(u * .86, 0); ptr.lineTo(u * .44, -u * .26); var kz = u * .13;
  kn.add(mesh(new T.ExtrudeGeometry(teeth, { depth: kz, bevelEnabled: false }), toon(0x8d97b8), 0, 0, 8, 1), mesh(new T.ExtrudeGeometry(ptr, { depth: 3, bevelEnabled: false }), flat(0xffffff), 0, 0, 8 + kz * .6, 1), mesh(new T.CircleGeometry(u * .44, 32), flat(0x12162a), 0, 0, 11.2 + kz * .6)); dial.add(kn);
  e.style.setProperty('--nx', ((kz * .6 + 11.2) * (dial.position.x - EX) / D).toFixed(1) + 'px'); e.style.setProperty('--ny', ((kz * .6 + 11.2) * (EY - dial.position.y) / D).toFixed(1) + 'px'); }
function knobA(t) { var k = (t - turnT) / 750; return k >= 1 || turnA == null ? turnB : turnA + (turnB - turnA) * back(k); }
// ---------- twelve lamps: a finished number burns green ----------
function readLamps(o, ox) { var L = tb.querySelectorAll('#track .cn12'), p = lamps.p, g = 0; p.forEach(function (m) { m.count = 0; });
  L.forEach(function (e, i) { var r = e.getBoundingClientRect(), s = r.height / 2, x = r.left - ox + r.width / 2, y = -(r.top - o.top + r.height / 2), on = e.classList.contains('done'); Q.identity(); var put = function (m, k, z, c) { M4.compose(V3.set(x, y, z), Q, S3.set(s * k, s * k, s * k)); m.setMatrixAt(i, M4); m.setColorAt(i, C1.set(c)); m.count = i + 1; };
    put(p[0], 1.16, 0, on ? 0xd9a441 : 0x8d7440); put(p[1], .95, 1, on ? 0x2fae4c : 0x3b4468); put(p[2], on ? 1.62 : .001, .4, 0x2fe066); if (on) g++; });
  p.forEach(function (m) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor && (m.instanceColor.needsUpdate = true); }); if (lamps.n != null && g > lamps.n && !calm && ANIM) { var d = tb.querySelectorAll('#track .cn12.done'); d.length && L.forEach(function (e, i) { if (e.classList.contains('done') && !lamps.was[i]) { var r = e.getBoundingClientRect(); spray(r.left - ox + r.width / 2, r.top - o.top + r.height / 2, 8, 0x8cf06a, 90); } }); } lamps.n = g; lamps.was = [].map.call(L, function (e) { return e.classList.contains('done'); }); }

// ---------- pliers: they open over the wire I chose, close on a cut ----------
function makeTongs() { var g = new T.Group(); g.jaw = [1, -1].map(function (q) { var h = new T.Group(), s = new T.Shape(); s.moveTo(-.02 * q, -.02); s.lineTo(-.02 * q, .3); s.quadraticCurveTo(.05 * q, .36, .1 * q, .26); s.quadraticCurveTo(.17 * q, .1, .13 * q, 0); s.quadraticCurveTo(.1 * q, -.09, .02 * q, -.09);
    var o = { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: 6 }, a = mesh(new T.ExtrudeGeometry(s, o), toon(0xb9c2d4, { side: T.DoubleSide }), 0, 0, 0, 1), O = mesh(new T.ExtrudeGeometry(s, Object.assign({}, o, { bevelSize: .035, bevelThickness: .03 })), flat(INK, { side: T.BackSide })); if (q < 0) O.material.side = T.FrontSide; if (q < 0) O.visible = false;
    var pts = [[-.03 * q, -.04, .035], [-.1 * q, -.2, .035], [-.13 * q, -.45, .035], [-.08 * q, -.75, .035]]; h.add(a, O, mesh(tube(pts, .055, 12), toon(0xf2b600), 0, 0, 0, 1), mesh(tube(pts, .08, 12), flat(INK, { side: T.BackSide }))); g.add(h); return h; });
  g.add(mesh(new T.CylinderGeometry(.05, .05, .13, 14).rotateX(Math.PI / 2), toon(0xd9a441), 0, 0, .05)); g.visible = false; return g; }
function snip(w, t) { var g = tongs.filter(function (q) { return !q.job; })[0]; if (g) g.job = { w: w, t: t }; }
function drawTongs(t) { var live = false; tongs.forEach(function (g, i) { var j = g.job, k = j ? (t - j.t) / 1000 : 0, w = aimed; if (j && k > .75) { g.job = j = null; } if (j) w = j.w; else if (i) w = null; var p = w && { x: w.x, y: w.y, s: clamp(w.h * 1.45, 68, 150) }; g.visible = !!p; if (!p) return; if (j) live = true;
    var open = j ? (k < .13 ? .3 * (1 - soft(k / .13)) : k < .42 ? 0 : .3 * soft((k - .42) / .2)) : .3, away = j ? soft((k - .5) / .25) : 0, z = p.s * .46; g.scale.setScalar(p.s * (1 - away * .25)); g.rotation.set(-.35, 0, .62); var a = p.s * .27; g.position.set(px(p.x, z) + a * Math.sin(.62) + away * p.s * .5, py(p.y, z) - a * Math.cos(.62) - away * p.s * .5, z); g.jaw[0].rotation.z = -open; g.jaw[1].rotation.z = open; }); return live; }

// ---------- sparks ----------
function spray(x, y, n, c, v) { if (calm || !ANIM) return; for (var i = 0; i < n && sparksL.length < 120; i++) { var a = Math.random() * 6.283, q = v * (.4 + Math.random() * .8); sparksL.push({ x: x, y: -y, z: 14, vx: Math.cos(a) * q, vy: Math.sin(a) * q + v * .35, vz: v * (.3 + Math.random()), t: .35 + Math.random() * .4, l: 0, c: c }); } wake(); }
function drawSparks(dt) { bits.count = 0; sparksL = sparksL.filter(function (p) { p.l += dt; if (p.l > p.t) return false; p.vy -= 520 * dt; p.vz -= 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(2, p.z + p.vz * dt); var i = bits.count++, k = 1 - p.l / p.t; Q.setFromEuler(E3.set(0, 0, Math.atan2(p.vy, p.vx))); M4.compose(V3.set(p.x, p.y, p.z), Q, S3.set(6 + 6 * k, 1.2 + 2.4 * k, 2)); bits.setMatrixAt(i, M4); bits.setColorAt(i, C1.set(p.c)); return true; }); bits.visible = bits.count > 0; bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true; return sparksL.length > 0; }

// ---------- one picture; nothing is drawn while nothing moves ----------
function wake() { if (!raf && B3.on) { last = now(); raf = requestAnimationFrame(tick); } }
function touch() { dirty = 1; wake(); }
function tick() { raf = 0; if (!B3.on) return; try { turn(); } catch (e) { console.error(e); B3.dead = true; end(); } }   // anything wrong in here: today's table comes back
function turn() { if (!shown()) { end(); return; } var t = now(), dt = clamp((t - last) / 1000, 0, .05), more = false; last = t;
  if (dirty) { dirty = 0; if (W !== tb.clientWidth || H !== tb.clientHeight) size(); readPage(); R.shadowMap.needsUpdate = true; }
  crew3.reset(); mine3.reset(); for (var u in wires) { var w = wires[u]; drawWire(w.mine ? mine3 : crew3, w, t); if (w.cutT != null) { if (t - w.cutT > 520) w.e.classList.remove('b3cut'); if (t - w.cutT < 700) more = true; else w.cutT = w.was = null; } } crew3.done(); mine3.done();
  if (drawTongs(t)) more = true; if (drawSparks(dt)) more = true; if (dial.knob) { dial.knob.rotation.z = knobA(t); if (t - turnT < 750) more = true; }
  // a wrong cut shudders the machine and what is written on it, never the eye
  var k = Math.max(0, t - shakeT) / 550, s = k < 1 ? Math.sin(k * 40) * 4 * (1 - k) * (1 - k) : 0; if (k < 1) more = true; if (s !== shx) { shx = s; root.position.x = s; tb.style.setProperty('--shx', s.toFixed(2) + 'px'); }
  if (more) R.shadowMap.needsUpdate = true; if (B3.hold) B3.want = 1; else B3.draw(); if ((more || dirty) && !raf) raf = requestAnimationFrame(tick); }
B3.draw = function () { if (!R) return; R.render(scene, cam); B3.calls = R.info.render.calls; B3.tris = R.info.render.triangles; B3.frames++; };   // a film with a stepped clock holds the drawing and asks for single pictures
function size() { W = tb.clientWidth; H = tb.clientHeight; D = Math.max(2.4 * H, 1.7 * W); EX = W / 2; EY = -H / 2 - .46 * D; sigBody = sigDial = ''; R.setPixelRatio(clamp(devicePixelRatio || 1, 1.5, 2)); R.setSize(W, H, false);
  var n = D * .5, f = D * 1.4, k = n / D; cam.position.set(EX, EY, D); cam.near = n; cam.far = f; cam.projectionMatrix.makePerspective((0 - EX) * k, (W - EX) * k, (0 - EY) * k, (-H - EY) * k, n, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
  sun.position.set(W * .5 - 330, -H * .5 + 420, 1200); sun.target.position.set(W * .5, -H * .5, 0); var q = Math.max(W, H) * .62, c = sun.shadow.camera; c.left = -W * .62; c.right = W * .62; c.top = H * .62; c.bottom = -H * .62; c.near = 100; c.far = 2600; c.updateProjectionMatrix(); }
function shown() { var s = document.getElementById('start'); return !!G && UI.started && tb.offsetWidth > 50 && !(s && !s.hidden && s.offsetWidth); }

// ---------- begin and end ----------
var CSS = 'html.look3d #tb{isolation:isolate}#bomb3{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}'
 + 'html.look3d #tb :is(#strip,#felt,#mine){translate:var(--shx,0) 0}html.look3d #tb #strip{background:none;height:56px;justify-content:center;gap:14px;padding:2px 8px}'
 + 'html.look3d #tb #fuse{flex:0 0 52px;width:52px;min-width:52px;height:52px;position:relative;top:3px}html.look3d #tb .fz>*{display:none}html.look3d #tb .fz{position:absolute;inset:0;height:auto;display:block;animation:none!important}html.look3d #tb .fz::after{inset:0;width:auto;height:auto;display:grid;place-items:center;font-size:24px;line-height:1;transform:translate(var(--nx,0),var(--ny,0))}html.look3d #tb .fz.danger::after{color:#ffb9ab}'
 + 'html.look3d #tb #track .trk{counter-reset:n;grid-template-columns:repeat(6,25px);grid-auto-rows:25px;gap:2px 7px}html.look3d #tb #track .cn12{counter-increment:n;width:25px!important;height:25px!important;line-height:25px!important;border-radius:50%;padding:0;background:none!important;border:0;font-size:16px!important;font-weight:800;animation:none!important}html.look3d #tb #track .cn12.cn12.done.done{font-size:0!important}html.look3d #tb #track .cn12.done::before{content:counter(n);font-size:17px;color:#fff;text-shadow:0 0 3px #0a3315,0 1px 2px #0a3315}'
 + 'html.look3d #tb .sg,html.look3d #tb #mine .sg.me{background:none!important;border-color:transparent!important;box-shadow:none!important}html.look3d #tb .stand::before,html.look3d #tb .sg::before,html.look3d #tb .sg::after{display:none!important}'
 + 'html.look3d #tb .tile{background:none!important;border-color:transparent!important;box-shadow:none!important;outline:none!important;transform:none!important;filter:none!important;animation:none!important;opacity:1!important;transition:none!important;translate:none!important}html.look3d #tb .tile::before,html.look3d #tb .tile::after,html.look3d #tb .tile .wr{display:none!important}'
 + 'html.look3d #tb .tile .f{position:absolute;inset:0;display:grid;place-items:center;padding:0!important;font-size:calc(min(var(--tw),var(--th))*.68)!important;transform:none!important;text-shadow:none}html.look3d #tb .tile.flip .f{transform:rotate(180deg)!important}html.look3d #tb .tile.known:has(small) .f{bottom:34%;font-size:calc(min(var(--tw),var(--th))*.46)!important}html.look3d #tb .tile.cut .f{color:#fff}html.look3d #tb .tile.cut:not(:has(small)) .f{font-size:calc(min(var(--tw),var(--th))*.54)!important}html.look3d #tb .tile small{bottom:15%!important}'
 + 'html.look3d #tb .tile.b3cut .f{opacity:0!important}html.look3d #tb .tile.sel.mine .f{top:-6px}'
 + 'html.look3d .tile.dragc{background:#fffaf0!important;border:3px solid #3d8df5!important;border-radius:8px;box-shadow:0 14px 20px rgba(0,0,0,.55)!important;display:grid;place-items:center;font:800 28px/1 var(--fb);color:#1d1712}html.look3d .tile.dragc .wr{display:none}'
 + '@media (min-width:900px){html.look3d #tb #strip{height:66px;gap:22px}html.look3d #tb #fuse{flex-basis:62px;width:62px;height:62px}html.look3d #tb .fz::after{font-size:27px}html.look3d #tb #track .trk{grid-template-columns:repeat(12,36px);grid-auto-rows:36px;gap:9px}html.look3d #tb #track .cn12{width:36px!important;height:36px!important;line-height:36px!important;font-size:19px!important}html.look3d #tb #track .cn12.done::before{font-size:20px}html.look3d #tb #cutc .cc,html.look3d #tb #cutc .cc b{font-size:22px!important}html.look3d #tb #cutc .cc::after{font-size:16px}}'
 + '@media (min-width:900px) and (max-width:1499px){html.look3d #tb :is(#crew,#mine){width:min(100%,1120px);margin:0 auto;box-sizing:border-box}html.look3d #tb #say{width:min(100% - 12px,1108px);margin:4px auto;box-sizing:border-box}}'
 + '@media (min-width:1500px) and (min-height:850px){html.look3d #tb #strip{height:74px;gap:28px}html.look3d #tb #fuse{flex-basis:70px;width:70px;height:70px}html.look3d #tb .fz::after{font-size:30px}html.look3d #tb #track .trk{grid-template-columns:repeat(12,42px);grid-auto-rows:42px;gap:12px}html.look3d #tb #track .cn12{width:42px!important;height:42px!important;line-height:42px!important;font-size:22px!important}html.look3d #tb #track .cn12.done::before{font-size:26px}html.look3d #tb #cutc .cc,html.look3d #tb #cutc .cc b{font-size:28px!important}html.look3d #tb #cutc .cc::after{font-size:18px}}'
 + 'html.look3d #tb #gear{padding-top:3px}html.look3d #tb .sg:not(.cmp) .tile.back:not(:has(.nte)) .coin:not(.coin + .coin){--cs:max(32px,calc(var(--tw)*.46));min-width:var(--cs);height:var(--cs);font-size:max(18px,calc(var(--tw)*.27))!important;line-height:calc(var(--cs) - 5px)}html.look3d #midc{display:none!important}@media (min-width:900px){html.look3d #tb #spop{height:calc(100% - 8px);max-height:64px}}html.look3d.short #tb #strip{height:46px}html.look3d.short #tb #fuse{flex-basis:42px;width:42px;min-width:42px;height:42px}html.look3d.short #tb .fz{height:auto}html.look3d.short #tb .fz::after{font-size:20px}html.look3d.short #tb #track .trk{grid-template-columns:repeat(6,21px);grid-auto-rows:21px;gap:0 7px}html.look3d.short #tb #track .cn12{width:21px!important;height:21px!important;line-height:21px!important;font-size:14px!important}html.look3d.short #tb #track .cn12.done::before{font-size:14px}';
function begin() { if (B3.on || B3.dead || !shown()) return;
  cv = document.createElement('canvas'); cv.id = 'bomb3'; cv.setAttribute('aria-hidden', 'true');
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { B3.dead = true; return; }
  M4 = new T.Matrix4(); Q = new T.Quaternion(); V3 = new T.Vector3(); S3 = new T.Vector3(); C1 = new T.Color(); E3 = new T.Euler(); crewClip = [new T.Plane(), new T.Plane()];
  ramp = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  R.outputColorSpace = T.SRGBColorSpace; R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true;
  var mine = cv; cv.addEventListener('webglcontextlost', function () { if (B3.on && cv === mine) { B3.dead = true; end(); } });
  scene = new T.Scene(); cam = new T.PerspectiveCamera(); cam.matrixAutoUpdate = true; root = new T.Group(); scene.add(root); scene.add(new T.HemisphereLight(0xffffff, 0xb9b4d8, 1.5)); sun = new T.DirectionalLight(0xfff4de, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = 1.2; sun.shadow.radius = 3; scene.add(sun, sun.target);
  crew3 = new Bank(crewClip); mine3 = new Bank(); body = new T.Group(); dial = new T.Group(); lamps = new T.Group(); lamps.n = null;
  var glow = new Uint8Array(64 * 64 * 4); for (var i = 0; i < 4096; i++) { var d = Math.hypot(i % 64 - 31.5, (i >> 6) - 31.5) / 32, a = Math.pow(clamp(1 - d, 0, 1), 1.6) * 210; glow.set([255, 255, 255, a], i * 4); } B3.glow = new T.DataTexture(glow, 64, 64); B3.glow.magFilter = T.LinearFilter; B3.glow.needsUpdate = true; B3.paint = paint();
  lamps.p = [new T.InstancedMesh(new T.CylinderGeometry(1, 1.06, .3, 28).rotateX(Math.PI / 2), toon(0xffffff), 12), new T.InstancedMesh(new T.SphereGeometry(1, 22, 8, 0, 6.284, 0, 1.571).rotateX(Math.PI / 2).scale(1, 1, .42), toon(0xffffff), 12), new T.InstancedMesh(new T.PlaneGeometry(2, 2), flat(0xffffff, { map: B3.glow, transparent: true, depthWrite: false }), 12)]; lamps.p.forEach(function (m) { m.frustumCulled = false; lamps.add(m); }); lamps.p[0].castShadow = true;
  bits = new T.InstancedMesh(new T.OctahedronGeometry(.5), flat(0xffffff), 120); bits.frustumCulled = false; tongs = [makeTongs(), makeTongs()]; root.add(body, crew3.g, mine3.g, dial, lamps, bits, tongs[0], tongs[1]);
  sty = document.createElement('style'); sty.textContent = CSS; document.head.appendChild(sty); document.documentElement.classList.add('look3d'); tb.insertBefore(cv, tb.firstChild); W = H = 0; wires = {}; game = ''; B3.on = true; layoutTable();
  mo = new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) if (l[i].target !== tb || l[i].attributeName !== 'style') { touch(); return; } }); mo.observe(tb, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); ro = new ResizeObserver(touch); ro.observe(tb); document.getElementById('crew').addEventListener('scroll', touch, { passive: true }); touch(); }
function end() { if (!B3.on) return; B3.on = false; cancelAnimationFrame(raf); raf = 0; mo.disconnect(); ro.disconnect(); document.getElementById('crew').removeEventListener('scroll', touch); wipe(root); ramp.dispose(); B3.glow.dispose(); B3.paint.dispose(); sun.shadow.map && sun.shadow.map.dispose(); R.dispose(); if (!B3.dead) R.forceContextLoss(); cv.remove(); sty.remove(); document.documentElement.classList.remove('look3d'); tb.style.removeProperty('--shx'); shx = 0; shakeT = turnT = -1e9; sparksL = []; sigBody = sigDial = ''; bombM = null; R = scene = root = null; if (G && UI.started) try { layoutTable(); } catch (e) { } }
B3.end = end; B3.begin = begin;

// ---------- the page's own hooks: after its table is drawn; its flat sparks and pliers give way to the real ones ----------
var o1 = renderTable; renderTable = function () { var r = o1.apply(this, arguments); if (!B3.on) begin(); else touch(); return r; };
var o2 = sparks; sparks = function (el, n, c) { if (!B3.on) return o2.apply(this, arguments); if (!el || el.classList.contains('spark')) return; var r = el.getBoundingClientRect(), b = tb.getBoundingClientRect(); if (r.width) spray(r.left - b.left + r.width / 2, r.top - b.top + r.height / 2, n, new T.Color(c || '#ffc928').getHex(), 130); };
var o3 = sprite3; sprite3 = function (n, k) { if (B3.on && k !== 'bb') return; return o3.apply(this, arguments); };
var o4 = showStart; showStart = function () { var r = o4.apply(this, arguments); if (B3.on && !shown()) end(); return r; };
if (G && UI.started && UI.V) begin();
})();

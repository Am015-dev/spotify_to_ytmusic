/* The shelf of finished jewels in 3D (3D look, after tray3d.js): a brass and glass case, one bay for each colour, because ten points in one colour win.
   On a wide table it stands in both mats; on a phone it stands in the panel behind "You" and "Rival". Rings, brooches and tiaras are real gold with the
   same cut stones as the tray; the points of each colour stand on the front edge of its bay as flat text. It reads G.pl[p].cards and never changes them. */
(function () { 'use strict'; if (!window.O3) return;
var O3 = window.O3, T = O3.T, BAYS = ['w', 'u', 'g', 'r', 'k', ''], SW = 1.16, RAD = Math.PI / 180, PITCH = 30 * RAD;
var scene, cam, gold = {}, gems = {}, box, glass, floor, back, posts, walls, lining, views = [], mx = new T.Matrix4(), loc = new T.Matrix4(), qt = new T.Quaternion(), ps = new T.Vector3(), sc = new T.Vector3(), eu = new T.Euler(), v3 = new T.Vector3(), aspect = 0, high = 0;
var css = document.createElement('style'); css.textContent = [
  '.case3{display:block;width:100%;pointer-events:none}',
  '.l3 #app.wide:not(.x2) .ps.has3 .pips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;width:100%;flex:none}.l3 #app.wide:not(.x2) .ps.has3 .tot>b{display:inline}.l3 #app.wide.x2 .ps.has3 .pips{display:none}.l3 #app.wide .ps.has3 .cols{flex:0 0 var(--c3h)!important;height:var(--c3h);grid-template-rows:1fr 1fr!important}.l3 #app.wide:not(.x2) .ps.has3 .tot{grid-column:4;grid-row:2;flex-direction:column;flex-wrap:nowrap;gap:0;line-height:1}',
  '.l3 #app.wide .ps.has3 .col{min-height:0!important;align-content:center}.l3 #app.wide.wide .ps.has3 .case3{flex:1 1 0;min-height:0;height:0}',
  '.modal .case3{height:168px;margin:6px 0 2px}'].join('\n');

// ---------- the three kinds of jewel, in gold; where their stones sit
function joined(L) { var P = [], N = []; L.forEach(function (g) { g = g.index ? g.toNonIndexed() : g; P = P.concat(Array.from(g.attributes.position.array)); N = N.concat(Array.from(g.attributes.normal.array)); g.dispose(); }); var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; }
function ringGold() { var a = new T.TorusGeometry(.21, .036, 10, 40); a.scale(1, 1, 1.5); a.translate(0, .23, 0); var L = [a], i; var c = new T.CylinderGeometry(.13, .07, .08, 20); c.translate(0, .465, 0); L.push(c); for (i = 0; i < 4; i++) { var p = new T.CylinderGeometry(.014, .018, .14, 6); p.translate(Math.cos(i * 1.571 + .785) * .125, .52, Math.sin(i * 1.571 + .785) * .125); L.push(p); } return joined(L); }
function broochGold() { var L = [], a = new T.TorusGeometry(.27, .035, 10, 44), i; a.scale(1.18, .92, 1); L.push(a); var d = new T.CylinderGeometry(.25, .25, .03, 36); d.rotateX(Math.PI / 2); d.scale(1.18, .92, 1); d.translate(0, 0, -.02); L.push(d); for (i = 0; i < 16; i++) { var b = new T.SphereGeometry(.04, 8, 6); b.translate(Math.cos(i * Math.PI / 8) * .355, Math.sin(i * Math.PI / 8) * .28, 0); L.push(b); } var g = joined(L); g.rotateX(-28 * RAD); g.translate(0, .31, 0); return g; }
function tiaraGold() { var L = [], i, R = .4, H = [.16, .26, .4, .26, .16]; for (i = 0; i < 2; i++) { var a = new T.TorusGeometry(R, .026, 8, 40, Math.PI * 1.1); a.rotateX(Math.PI / 2); a.rotateY(-.05 * Math.PI); a.scale(1, 1, .8); a.translate(0, .05 + i * .1, 0); L.push(a); }
  H.forEach(function (h, i) { var t = (.5 + (i - 2) * .19) * Math.PI, x = Math.cos(t) * R, z = Math.sin(t) * R * .8, c = new T.ConeGeometry(.07, h, 4); c.scale(1, 1, .5); c.rotateY(Math.PI / 2 - t); c.translate(x, .15 + h / 2, z); L.push(c); var b = new T.SphereGeometry(.036, 10, 8); b.translate(x, .17 + h, z); L.push(b); }); return joined(L); }
var SEATS = { 1: { p: [0, .54, 0], s: .42, a: 25 }, 2: { p: [0, .325, .035], s: .62, a: 62 }, 3: { p: [0, .27, .345], s: .4, a: 68 } };

function buildCase() {
  scene = new T.Scene(); O3.scenes = [scene]; cam = new T.PerspectiveCamera(9, 1, 1, 60); O3.sunFor(scene, 5);
  var m = new T.MeshStandardMaterial({ color: 0xffc64a, metalness: 1, roughness: .24, envMap: O3.env, envMapIntensity: 1.2 }), g = { 1: ringGold(), 2: broochGold(), 3: tiaraGold() }, k;
  for (k in g) { gold[k] = new T.InstancedMesh(g[k], m, 40); gold[k].castShadow = true; gold[k].frustumCulled = false; scene.add(gold[k]); }
  ['w', 'u', 'g', 'r', 'k', 'p'].forEach(function (c) { gems[c] = O3.crowd(c, 40); scene.add(gems[c]); });
  var cloth = new T.MeshLambertMaterial({ map: O3.suede([4, 1]) }); floor = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), cloth, 3); floor.receiveShadow = floor.castShadow = true; scene.add(floor);
  walls = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ map: O3.wood([1, 1]), roughness: .45, envMap: O3.env, envMapIntensity: .5 }), 9); walls.castShadow = walls.receiveShadow = true; scene.add(walls);
  lining = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), 12); lining.receiveShadow = true; lining.frustumCulled = false; scene.add(lining);
  posts = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, 4); scene.add(posts);
  var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 128; [[60, 70, .3], [150, 16, .2], [330, 110, .22]].forEach(function (s) { x.fillStyle = 'rgba(255,255,255,' + s[2] + ')'; x.beginPath(); x.moveTo(s[0] + 60, 0); x.lineTo(s[0] + 60 + s[1], 0); x.lineTo(s[0] + s[1] - 20, 128); x.lineTo(s[0] - 20, 128); x.fill(); });
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; glass = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .5, depthWrite: false })); glass.renderOrder = 5; scene.add(glass); }
function setBox(m, i, x, y, z, w, h, d) { m.setMatrixAt(i, mx.compose(ps.set(x, y, z), qt.identity(), sc.set(w, h, d))); }
/* the case is always as wide as its six bays; a taller window gives deeper steps */
function shapeCase(a) { if (Math.abs(a - aspect) < .01) return; aspect = a; var w = 6 * SW, W = w + .34, view = W * 1.015 / a, i, dep = Math.min(2.4, Math.max(1.5, view * .8)); high = dep;
  setBox(floor, 0, 0, -.1, dep * .25, w, .2, dep * .5); setBox(floor, 1, 0, .2, -dep * .25, w, .8, dep * .5); setBox(floor, 2, 0, .75, -dep * .5 - .03, w, 1.7, .06); floor.instanceMatrix.needsUpdate = true;
  setBox(walls, 0, -w / 2 - .08, .12, 0, .16, .66, dep + .3); setBox(walls, 1, w / 2 + .08, .12, 0, .16, .66, dep + .3); setBox(walls, 2, 0, -.04, dep / 2 + .1, W, .4, .18); setBox(walls, 3, 0, .72, -dep / 2 - .14, W, 1.76, .16); walls.instanceMatrix.needsUpdate = true;
  // a sloping lid: brass from the back wall down to the front edge, nothing in front of the jewels
  var zb = -dep / 2 - .14, zf = dep / 2 + .1, yb = 1.62, yf = .2, run = Math.hypot(zf - zb, yb - yf), tilt = Math.atan2(yb - yf, zf - zb); setBox(posts, 0, 0, yf - .015, zf, W, .05, .2); setBox(posts, 1, 0, yb, zb, W, .05, .2);
  for (i = 0; i < 2; i++) posts.setMatrixAt(2 + i, mx.compose(ps.set((i - .5) * (W - .08), (yb + yf) / 2, (zb + zf) / 2), qt.setFromEuler(eu.set(tilt, 0, 0)), sc.set(.06, .05, run))); posts.instanceMatrix.needsUpdate = true;
  var dist = W / a / 2 / Math.tan(cam.fov / 2 * RAD); dist = Math.max(dist, W * 1.03 / a / 2 / Math.tan(cam.fov / 2 * RAD)) + dep * .42; cam.aspect = a; cam.position.set(0, dist * Math.sin(PITCH) + .5, dist * Math.cos(PITCH)); cam.lookAt(0, .5, 0); cam.near = Math.max(.5, dist - 6); cam.far = dist + 6; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  glass.scale.set(w, run, 1); glass.position.set(0, (yb + yf) / 2, (zb + zf) / 2); glass.rotation.x = tilt - Math.PI / 2; }

// a bay is as wide as the jewels in it need, an empty one is narrow, so what is there is seen large; every bay is lined in the colour it collects
function colsOf(n) { return n < 3 ? 1 : Math.ceil(n / 2); }   // side by side in a bay; two steps
var LINING = [0xdfeaf4, 0x8fb0f2, 0x8fd3ae, 0xf09aa5, 0x8d8b98, 0xf0e2c4], bays = [], tone = new T.Color();
function shapeBays(n) { var sum = 0, x = -3 * SW; n = n.map(function (k) { return k ? Math.max(1.2, colsOf(k)) : .6; }); n.forEach(function (k) { sum += k; }); bays = n.map(function (k, i) { var w = k / sum * 6 * SW, b = { x: x + w / 2, w: w }; x += w; if (i < 5) setBox(walls, 4 + i, x, .16, 0, .035, .9, high);
    [0, 1].forEach(function (s) { setBox(lining, i * 2 + s, b.x, s ? .61 : .01, (s ? -.25 : .25) * high, w - .08, .02, high * .5 - .06); lining.setColorAt(i * 2 + s, tone.set(LINING[i])); }); return b; }); walls.instanceMatrix.needsUpdate = lining.instanceMatrix.needsUpdate = lining.instanceColor.needsUpdate = true; }
// ---------- laying the jewels out: one alone stands large; more share the two steps. [x in parts of the bay, step]
function spotOf(i, n) { if (n === 1) return [0, 0]; if (n === 2) return i ? [.14, 0] : [-.14, 1]; var per = colsOf(n), up = i < per, c = up ? per : n - per, j = up ? i : i - per; return [((j + .5) - c / 2) / per * .94, up ? 1 : 0]; }
function drawOne(v, t) {
  var P = OA_TEST.U.G.pl[v.p], E = OA_TEST.E, w = v.c.clientWidth, h = v.c.clientHeight, k, busy = false, tags = [], r = O3.ratio; if (!w || !h) return false;
  if (v.c.width !== Math.round(w * r) || v.c.height !== Math.round(h * r)) { v.c.width = Math.round(w * r); v.c.height = Math.round(h * r); } shapeCase(w / h);
  var key = P.cards.join() + '|' + JSON.stringify(P.att) + v.c.width + 'x' + v.c.height; if (key === v.key && !v.busy) return false; if (!v.seen || v.G !== OA_TEST.U.G) { v.seen = {}; P.cards.forEach(function (id) { v.seen[id] = -1e9; }); v.G = OA_TEST.U.G; }
  for (k in gold) gold[k].count = 0; for (k in gems) gems[k].count = 0;
  shapeBays(BAYS.map(function (b) { return P.cards.filter(function (id) { return (E.colourOf(P, id) || '') === b; }).length; }));
  BAYS.forEach(function (b, bi) { var sum = 0, l = P.cards.filter(function (id) { return (E.colourOf(P, id) || '') === b; }).sort(function (x, y) { return E.card(y).lvl - E.card(x).lvl || y - x; });
    l.forEach(function (id, i) { var c = E.card(id), s = spotOf(i, l.length), at = SEATS[c.lvl], big = Math.min(l.length === 1 ? 1.6 : 1.3, bays[bi].w / colsOf(l.length) / .8); if (c.lvl === 3) big *= .86; if (v.seen[id] === undefined) v.seen[id] = O3.quiet ? -1e9 : t; var q = Math.min(1, (t - v.seen[id]) / 700), e = 1 - Math.pow(1 - q, 3); if (q < 1) busy = true;
      var x = bays[bi].x + s[0] * bays[bi].w, y = s[1] ? .6 : 0, z = s[1] ? -high * .27 : high * .2; mx.compose(ps.set(x, y + (1 - e) * .9, z), qt.setFromEuler(eu.set(0, (1 - e) * 2.4, 0)), sc.setScalar(big)); var g = gold[c.lvl]; g.setMatrixAt(g.count++, mx);
      loc.compose(ps.fromArray(at.p), qt.setFromEuler(eu.set(at.a * RAD, 0, 0)), sc.setScalar(at.s)); gems[b || 'p'].put(loc.premultiply(mx), 1, .35);
      if (q > .6) sum += c.pts || 0; });
    if (sum) { v3.set(bays[bi].x, .02, high / 2 + .19).project(cam); tags.push([(v3.x + 1) / 2 * v.c.width, (1 - v3.y) / 2 * v.c.height, sum]); } });   // one number for each colour: ten in one colour win, and no jewel is covered
  for (k in gold) { gold[k].visible = gold[k].count > 0; gold[k].instanceMatrix.needsUpdate = true; } for (k in gems) gems[k].done();
  var x = v.c.getContext('2d'); O3.shoot(scene, cam, v.c.width, v.c.height, x); O3.caseInfo = [O3.R.info.render.calls, O3.R.info.render.triangles];
  // points: the same dark disc and pale figure as on the cards
  var d = Math.max(10, Math.min(13, w / 30)) * r; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 ' + Math.round(d * 1.55) + 'px "Alegreya Sans"'; tags.forEach(function (q) { x.fillStyle = '#2a1c10'; x.beginPath(); x.arc(q[0], q[1], d, 0, 7); x.fill(); x.lineWidth = r; x.strokeStyle = '#fff6e4'; x.stroke(); x.fillStyle = '#fff6e4'; x.fillText(q[2], q[0], q[1] + d * .06); });
  v.key = key; v.busy = busy; return busy; }
O3.drawCase = function (t) { var b = false; views.forEach(function (v) { if (v.c.isConnected && OA_TEST.U.G && drawOne(v, t)) b = true; }); return b; };

// ---------- where it stands
var mats = [], eye, eye2;
function caseCanvas(p) { var c = document.createElement('canvas'), n = OA_TEST.U.G ? OA_TEST.U.G.pl[p].cards.length : 0; c.className = 'case3'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Glass case: ' + n + ' finished jewel' + (n === 1 ? '' : 's')); return c; }
function stand() { mats.forEach(function (v) { var el = document.querySelector(v.p ? '#rival' : '#me'), app = document.querySelector('#app'), top = el.querySelector('.top'); if (!top) return; var free = el.clientHeight - top.offsetHeight - 44, cols = app.classList.contains('big') ? 178 : 132, ok = app.classList.contains('wide') && !app.classList.contains('x2') && free - cols >= 84;
    el.classList.toggle('has3', ok); if (ok) { if (free - cols > 210) cols = free - 210; el.style.setProperty('--c3h', cols + 'px'); if (v.c.parentNode !== el) el.appendChild(v.c); } else if (v.c.parentNode) v.c.remove(); }); O3.wake(); }
/* the panel of a player opened: the case stands under "Jewels owned" */
function inPanel() { var h = document.querySelector('.modal [data-case]'); views = mats.slice(); if (!h || document.querySelector('.modal .case3')) { if (h) views.push(h.v3); return; } var v = h.v3 = { p: +h.dataset.case, c: caseCanvas(+h.dataset.case) }; h.after(v.c); views.push(v); O3.wake(); }
O3.startCase = function () { document.head.appendChild(css); buildCase(); mats = [0, 1].map(function (p) { return { p: p, c: caseCanvas(p) }; }); views = mats.slice(); eye = new MutationObserver(stand); ['#me', '#rival'].forEach(function (s) { eye.observe(document.querySelector(s), { childList: true }); }); eye.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] }); eye2 = new MutationObserver(inPanel); eye2.observe(document.body, { childList: true, subtree: false }); if (document.fonts) document.fonts.ready.then(function () { views.forEach(function (v) { v.key = ''; }); O3.wake(); }); stand(); };
O3.endCase = function () { eye.disconnect(); eye2.disconnect(); views.forEach(function (v) { v.c.remove(); }); [].forEach.call(document.querySelectorAll('.has3'), function (e) { e.classList.remove('has3'); }); css.remove(); };
O3.start();
})();

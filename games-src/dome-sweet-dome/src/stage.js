/* Dome Sweet Dome: the 3D table (global DSDStage, TABLE.md 3). Taken from look/film.js; it does what it is told.
   The still set and the buildings are kept as a picture with its depth; only what moves is drawn. */
var DSDStage = (function (DS) { 'use strict';
  if (!DS) return { on: false, stat: {}, start: function () { return false; }, resize: function () {}, stop: function () {}, calm: function () {}, show: function () {}, light: function () {}, at: function () { return null; }, hit: function () { return null; }, play: function () { return Promise.resolve(); } };
  var T = DS.T, K = DS.col, toys = DS.toys, set = DS.set, PI = Math.PI, GY = set.GY;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, soft = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); }, span = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  function back(u) { var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  var TINTS = [K.RED, '#46b3ad', K.SUN, '#5b9be0', '#f2efe6'], RIM = [K.RED, K.TEAL, K.SUN, '#4f8fd0'], FALL = ['dome', 'soup', 'green', 'rocket'];
  var ROBOT = [1.8, 1.55], ROCK = [0, -1.2], MAXMEN = 40, DRAWN = MAXMEN * 2, STEPS = [2, 1.5, 1, .75, .75];
  /* rows of slots: [scale, [z, height of the tin step, [x...]], ...] from the back */
  var TIERS = [
    { n: 1, s: 1.08, rows: [[-.7, 0, [0]]] },
    { n: 2, s: 1.08, rows: [[-1.05, 0, [-.95, .65]]] },
    { n: 3, s: 1.02, rows: [[-.7, 0, [0]], [-1.35, 0, [-1.45]], [-1.65, 0, [1.3]]] },
    { n: 4, s: .98, rows: [[-1.6, 0, [-.55, 1.45]], [-.3, 0, [-1.55, .55]]] },
    { n: 5, s: .8, rows: [[-1.55, 0, [0, -1.42, 1.42]], [-.1, 0, [-.76, .72]]] },
    { n: 7, s: .76, rows: [[-1.6, .5, [-.55, .55, -1.62, 1.62]], [-.25, 0, [0, -1.12, 1.12]]] },
    { n: 9, s: .66, rows: [[-1.75, .8, [-.5, .5, -1.5, 1.5]], [-.55, .26, [0, -1, 1, -1.95, 1.95]]] },
    { n: 14, s: .5, rows: [[-1.85, 1.0, [-.4, .4, -1.2, 1.2]], [-1.0, .48, [0, -.85, .85, -1.7, 1.7]], [-.1, 0, [0, -.85, .85, -1.7, 1.7]]] },
    { n: 99, s: .42, rows: [[-1.85, .86, [-.33, .33, -.99, .99, -1.65, 1.65]], [-1.12, .58, [0, -.67, .67, -1.34, 1.34, -2, 2]], [-.38, .3, [0, -.67, .67, -1.34, 1.34, -2, 2]], [.38, 0, [0, -.67, .67, -1.34, 1.34, -2, 2]]] }];
  /* the dune under the back rows: flat where a row stands, a soft slope between, fading out before the glass */
  function dune(t, x, z) {
    var R = t.rows, h = R[0][1], i; for (i = 0; i < R.length; i++) { var from = R[i][0] + .15, to = i + 1 < R.length ? R[i + 1][0] - .2 : from + .75, next = i + 1 < R.length ? R[i + 1][1] : 0; if (z > from) h = mix(R[i][1], next, soft(span(z, from, to))); }
    return h * (1 - soft(span(Math.hypot(x, z), 2.4, 2.74)));
  }
  TIERS.forEach(function (t) { t.slots = []; t.rows.forEach(function (r) { r[2].forEach(function (x) { t.slots.push({ x: x, z: r[0], h: dune(t, x, r[0]) }); }); }); });

  var api, r, cv, S, M, cam, key, place, sheetQ, kept = null, m = {}, Lay, names = [], W, H, pr = 1, level = 0, calm = false, raf = 0, next = 0, lastT = 0, gaps = [], times = [], dirty = true, stale = true, envTex = null, dead = true;
  var st = { people: 0, total: 0, b: [], rivals: [] }, hold = {}, tier = TIERS[0], steps = null, men = [], lit = [], anims = [], seq = 0, F = {}, shown = { total: 0, rv: [] };
  var stat = { frames: 0, fps: 0, calls: 0, tris: 0, level: 0 };

  /* ---- renderer, lights, the room that the tin mirrors (film.js) ---- */
  function env() {
    var s = new T.Scene(), b = function (c, x, y, z, w, h, d) { var q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); q.position.set(x, y, z); s.add(q); return q; }; b('#8f9c94', 0, 0, 0, 20, 12, 20); b('#7a5638', 0, -5.6, 0, 19, .3, 19); var w = b('#fff', -9, 2.4, 3, .2, 5, 5); w.material.color.setRGB(9, 8.6, 7.8); w = b('#fff', -4, 5.8, 5, 6, .2, 3); w.material.color.setRGB(5, 5, 5); w = b('#fff', 9, 1, 4, .2, 3, 1.4); w.material.color.setRGB(3, 3.4, 4);
    var p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); s.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }
  function lights(s, x) { key = new T.DirectionalLight('#fff1d6', 2.5); key.position.set(-7, 11, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); var c = key.shadow.camera; c.left = -x; c.right = x; c.top = 8; c.bottom = -8; c.near = 1; c.far = 34; key.shadow.bias = -.0006; key.shadow.normalBias = .025; key.shadow.radius = 3; s.add(key, new T.HemisphereLight('#e4f0ff', '#c79a78', 1.25)); }
  function size() {
    W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
    pr = Math.min(STEPS[level], 2, Math.max(1, devicePixelRatio || 1), Math.sqrt(2.6e6 / (W * H))); if (level > 2) pr = Math.min(pr, .75);
    r.setPixelRatio(pr); r.setSize(W, H, false);
  }
  function lens() {   // as lens() in film.js, the globe where the layout puts it
    var G = Lay.globe, pitch = .31, fov = 24; cam = new T.PerspectiveCamera(fov, W / H, 1, 80); var dist = Math.hypot(H / G.px / 2 / Math.tan(fov * PI / 360), 3);
    cam.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, W / 2 - G.cx, H / 2 - G.cy, W, H); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    var v = new T.Vector3(); return function (x, y, z) { v.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position); return v.clone().multiplyScalar((z - cam.position.z) / v.z).add(cam.position); };
  }
  function free(o) {   // everything but the one tin material
    o.traverse(function (c) { if (c.geometry) c.geometry.dispose(); var a = c.material; if (a && a !== DS.mat()) { if (a.map && a.map !== DS.mat().map) a.map.dispose(); if (a.alphaMap) a.alphaMap.dispose(); a.dispose(); } });
  }
  var still = function (o) { o.traverse(function (c) { c.castShadow = false; }); return o; };

  /* ---- toys, slots, the tin steps ---- */
  function toyId(id) { if (toys.B[id] && id !== 'lid') return id; var h = 0, s = String(id); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return FALL[h % 4]; }
  function toy(id) {   // normalised to about 1.5 wide, centred, on y = 0
    var k = toyId(id), g = new T.Group(), a = toys.make(k), box; a.geometry.computeBoundingBox(); box = a.geometry.boundingBox; var w = box.max.x - box.min.x, h = box.max.y - box.min.y, d = box.max.z - box.min.z, n = Math.min(1.5 / w, 1.8 / h, 1.3 / d);
    a.position.set(-(box.max.x + box.min.x) / 2, -box.min.y, -(box.max.z + box.min.z) / 2); var inner = new T.Group(); inner.add(a); inner.scale.setScalar(n); g.add(inner); g.userData = { h: h * n, w: w * n, d: d * n, at: a.position, inner: inner, kind: k };
    if (k === 'dome') { var l = toys.make('lid'); l.rotation.order = 'YXZ'; l.position.fromArray(toys.HINGE).add(a.position); inner.add(l); g.userData.lid = l; }
    return g;
  }
  var crateAt = [[0, 0, 0], [-.42, 0, .04], [-.2, .29, .01], [.01, 0, -.4]];
  function crateMesh(i, k) { var c = toys.crate(DS.sheet()).mesh(), p = crateAt[i]; c.scale.setScalar(.46 * k); c.position.set((.74 + p[0] * .74) * k, p[1] * .74 * k, (.6 + p[2] * .74) * k); c.rotation.y = [-.25, .2, -.05, .5][i]; return c; }
  function crateK() { return Math.max(.55, tier.s / .8); }
  function crateY(i) { return crateAt[i][1] * .74 * crateK(); }
  function holder(b, slot) {
    var g = new T.Group(), t = toy(b.id), k = tier.s; t.scale.setScalar(k); g.add(t); g.position.set(slot.x, GY + slot.h - .02, slot.z); g.rotation.y = -slot.x * .13;
    var u = t.userData, h = { g: g, t: t, slot: slot, id: b.id, cr: b.cr || 0, s: k, hi: u.h * k, crates: [], live: 0, ghost: false };
    for (var i = 0; i < Math.min(4, h.cr); i++) { var c = crateMesh(i, crateK()); g.add(c); h.crates.push(c); }
    return h;
  }
  function park(h) { var p = h.live || h.ghost ? M : place.g; if (h.g.parent !== p) p.add(h.g); h.g.traverse(function (c) { if (c.isMesh) c.castShadow = !(h.live || h.ghost); }); stale = true; }
  function drop(c) { var h = hold[c]; if (!h) return; h.g.parent && h.g.parent.remove(h.g); free(h.g); delete hold[c]; stale = true; }
  function live(h, d) { h.live = Math.max(0, h.live + d); park(h); }
  function sync() {   // the buildings as the state says; a building keeps its slot while the tier stays
    var want = {}, t = TIERS.filter(function (x) { return st.b.length <= x.n; })[0] || TIERS[TIERS.length - 1], moved = t !== tier; st.b.forEach(function (b) { want[b.c] = b; });
    Object.keys(hold).forEach(function (c) { var h = hold[c]; if (!want[c] && !h.ghost) drop(c); }); tier = t;
    var used = []; if (!moved) Object.keys(hold).forEach(function (c) { used[hold[c].i] = 1; });
    st.b.slice(0, tier.slots.length).forEach(function (b) {
      var h = hold[b.c], i = h && !moved ? h.i : 0; if (h && !moved && h.id === b.id && h.cr === (b.cr || 0)) return;
      if (!(h && !moved)) { while (used[i]) i++; used[i] = 1; }
      var lv = h ? h.live : 0; drop(b.c); h = hold[b.c] = holder(b, tier.slots[i] || tier.slots[0]); h.i = i; h.live = lv; park(h);
    });
    terraces();
  }
  function terraces() {   // a dune of the same moon stuff, with rocks and small craters
    var k = tier.n + ''; if (steps && steps.userData.k === k) return; if (steps) { steps.parent.remove(steps); steps.geometry.dispose(); steps = null; }
    if (!tier.rows.some(function (r) { return r[1]; })) return;
    var s = DS.sheet().as('matt'), n = 40, mm = 30, id = [], i, j, t = tier, light = new T.Color('#d9d0e0'), dark = new T.Color('#8a7cac'), h = function (x, z) { return set.height(x, z) + dune(t, x, z) - .012 + (dune(t, x, z) > .02 ? .012 + .012 * Math.sin(x * 5 + z * 3) : 0); };
    for (j = 0; j <= mm; j++) for (i = 0; i <= n; i++) { var x = -2.75 + 5.5 * i / n, z = -2.75 + 3.9 * j / mm, rad = Math.hypot(x, z); if (rad > 2.76) { x *= 2.76 / rad; z *= 2.76 / rad; }
      var e = .04, nx = h(x - e, z) - h(x + e, z), nz = h(x, z - e) - h(x, z + e), slope = Math.hypot(nx, nz) / (2 * e); id.push(s.v(x, h(x, z), z, nx, 2 * e, nz, (i * 6 / n) % 1, (j * 4 / mm) % 1, 'clean', new T.Color('#b3a7cb').lerp(slope > .25 ? dark : light, clamp(slope > .25 ? slope * .4 : .12 + .14 * Math.sin(x * 4) * Math.sin(z * 5), 0, 1)))); }
    for (j = 0; j < mm; j++) for (i = 0; i < n; i++) { var A = id[j * (n + 1) + i], B = A + 1, C = A + n + 1; s.i.push(A, C, B, B, C, C + 1); }
    for (i = 0; i < 34; i++) { var q = (i * .61803) % 1, w = (i * .75488) % 1, rx = -2.2 + 4.4 * q, rz = -2.1 + 2.6 * w; if (Math.hypot(rx, rz) > 2.45) continue; s.at(rx, h(rx, rz) + .012, rz, 0, q * 6, 0, [1, .68, 1]).ball(.035 + ((i * .5698) % 1) * .06, { segs: 6, rows: 3, cell: 'clean', col: i % 3 ? '#a598bf' : '#8f81ad' }); }
    [[-1.3, -1.15, .2], [.5, -1.2, .15], [1.55, -.95, .18], [-.3, -.2, .13], [-2.0, -.4, .14]].forEach(function (c) { var y = h(c[0], c[1]), tx = (h(c[0] + .1, c[1]) - h(c[0] - .1, c[1])) / .2, tz = (h(c[0], c[1] + .1) - h(c[0], c[1] - .1)) / .2; s.at(c[0], y + .02, c[1], -Math.atan(tz), 0, Math.atan(tx)).turn([[c[2] * 1.3, -.01], [c[2], .05], [c[2] * .72, .012], [0, .006]], { segs: 14, cell: 'clean', cols: ['#b3a7cb', '#c6bdda', '#978ab6', '#8d80ad'] }); });
    s.at(); steps = s.mesh(); steps.userData = { k: k }; place.g.add(steps); stale = true;
  }
  function ground(x, z) { return set.height(x, z) + (steps ? dune(tier, x, z) : 0); }

  /* ---- colonists outside: each has a place, a tint ---- */
  function blocked(x, z) {
    if (Math.hypot(x, z) > 2.42 || Math.hypot(x - ROBOT[0], (z - ROBOT[1]) * .9) < .7) return true;
    return Object.keys(hold).some(function (c) { var s = hold[c].slot, k = tier.s; return Math.abs(x - s.x) < .7 * k + .08 && z - s.z < .55 * k + .34 && z - s.z > -.8 * k; });
  }
  var cand = (function () { var a = [], i, j; for (i = 0; i < 26; i++) for (j = 0; j < 22; j++) { var h = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1, x = -2.5 + i * .2 + (j % 2) * .1 + (h - .5) * .08, z = -1.3 + j * .175 + ((h * 7) % 1 - .5) * .07; if (z <= 2.3) a.push({ x: x, z: z, w: z * .55 + ((h * 13) % 1) * 1.5 }); } return a.sort(function (p, q) { return q.w - p.w; }); })();
  function spot(taken) {
    for (var d = .37; d > 0; d -= .06) for (var i = 0; i < cand.length; i++) { var c = cand[i]; if (!blocked(c.x, c.z) && !taken.some(function (t) { return Math.hypot(t.x - c.x, t.z - c.z) < d; })) return c; }
    return { x: 0, z: 2 };
  }
  function man(taken) { var c = spot(taken), n = seq++; return { x: c.x, z: c.z, tint: n % 5, ph: n * 2.3, face: .45 * Math.sin(n * 4.1), from: null }; }
  function crowd() {   // as many as the state says (40 drawn); nobody inside a building
    var want = clamp(st.people | 0, 0, MAXMEN), ok = [], moved = []; men.length = Math.min(men.length, want);
    men.forEach(function (p) { if (blocked(p.x, p.z)) moved.push(p); else ok.push(p); });
    moved.forEach(function (p) { p.from = [p.x, p.z]; var c = spot(ok); p.x = c.x; p.z = c.z; ok.push(p); });
    while (men.length < want) { var q = man(ok); ok.push(q); men.push(q); }
    return moved;
  }

  /* ---- rivals: the globe of set.js, with any name ---- */
  function rival(i) {
    var g = new T.Group(), s = DS.sheet();
    s.box(1.9, 1.02, 1.3, { cell: 'clean', col: RIM[i % 4], e: .09 }).as('brass').at(0, 1, 0).turn([[.86, 0], [.86, .1], [.78, .16]], { segs: 24, cell: 'brass' }); s.as('matt').at(0, 1.42, 0, 0, 0, 0, [1, .28, 1]).ball(.95, { segs: 18, rows: 4, from: 0, cell: 'clean', col: '#b9add0' }); g.add(s.as('tin').at().mesh());
    var bk = new T.Mesh(new T.SphereGeometry(1.03, 20, 12, PI, PI), new T.MeshStandardMaterial({ color: '#2c4f94', roughness: .5, side: T.BackSide })); bk.position.y = 1.86; g.add(bk); var gl = set.glass(1.06); gl.position.y = 1.86; g.add(gl);
    var n = new T.Mesh(new T.PlaneGeometry(.82, .42), new T.MeshBasicMaterial({ transparent: true, map: set.canvas(256, 132, function (c) { c.fillStyle = i % 4 === 2 ? '#2a2433' : '#fff3d0'; c.font = '900 112px litho'; c.textAlign = 'center'; c.fillText(String(names[i] || '').toUpperCase(), 128, 108, 250); }) })); n.position.set(-.47, .5, .665); g.add(n);
    var w = wheels(.9, .8); w.position.set(.43, .51, .665); g.add(w); var inner = new T.Group(); g.add(inner); return { g: g, wheels: w, inner: inner, sig: null };
  }
  /* number wheels as in set.js (not exported there): the one the set made is cloned */
  function wheels(w, h) { var a = place.wheels.material.clone(); a.uniforms.strip.value = place.wheels.material.uniforms.strip.value; return new T.Mesh(new T.PlaneGeometry(w, h), a); }
  function rivalToys(i) {
    var v = place.rv[i], ids = ((st.rivals[i] || {}).b || []).slice(-3), sig = ids.join(); if (!v || v.sig === sig) return; v.sig = sig; free(v.inner); v.inner.clear();
    var P = [[[0, -.05]], [[-.4, .12], [.42, -.18]], [[-.58, .18], [0, -.42], [.58, .18]]][ids.length - 1];
    ids.forEach(function (id, j) { var t = toy(id), u = t.userData, k = [.72, .6, .48][ids.length - 1], y = 1.6 - .06 * Math.abs(P[j][0]);
      while (Math.hypot(Math.abs(P[j][0]) + u.w * k / 2, Math.max(0, y + u.h * k - 1.86), Math.abs(P[j][1]) + u.d * k / 4) > .98 && k > .2) k *= .94;   // the whole toy stays under the glass (radius 1.06 about y 1.86)
      t.scale.setScalar(k); t.position.set(P[j][0], y, P[j][1]); t.rotation.y = -P[j][0] * .2; v.inner.add(still(t)); });
    stale = true;
  }

  /* ---- the scene ---- */
  function build() {
    if (S) { free(S); if (key.shadow.map) key.shadow.map.dispose(); } hold = {}; steps = null; anims.length && finishAll();
    var at = lens(), U = Lay.U || 1, rv = Lay.rivals || [];
    if (rv.length !== names.length && window.DSDLayout) rv = window.DSDLayout(W, H, names.length).rivals;
    S = new T.Scene(); lights(S, 12); M = new T.Group(); S.add(M);
    var first = rv[0] ? [rv[0].x, rv[0].foot, rv[0].hi] : [W / 2, Lay.tall ? 100 : 185 * U, 90 * U];
    place = set.build({ tall: Lay.tall, at: at, rivals: [first] }); var dummy = place.rivals[0].parent; S.add(place.g); place.g.remove(dummy); free(dummy);
    place.g.children[0].scale.set(1.5, 1.8, 1); place.g.children[1].scale.set(1.4, 1.4, 1);   // set.js desk and wall: past every edge of every screen
    if (!Lay.tall) clearRight(place.g);
    var Z = -5.4; stat.rivals = names.length; place.rv = names.map(function (n, i) { var q = rv[i], v = rival(i), p = at(q.x, q.foot, Z), top = at(q.x, q.foot - q.hi, Z); v.g.scale.setScalar((top.y - p.y) / 2.93); v.g.position.set(p.x, p.y, Z); place.g.add(v.g); return v; });
    m.robot = toys.robot(); m.robot.g.scale.setScalar(.8); M.add(still(m.robot.g));
    var sh = DS.sheet(), h = DS.sheet(); toys.body(sh); toys.hand(h); m.folk = new T.InstancedMesh(sh.geo(), DS.mat(), DRAWN); m.arms = new T.InstancedMesh(h.geo(), DS.mat(), DRAWN * 2); [m.folk, m.arms].forEach(function (x) { x.frustumCulled = false; x.receiveShadow = true; x.setColorAt(0, new T.Color()); M.add(x); });
    m.chute = still(toys.parachute(DS.sheet()).mesh()); m.chute.matrixAutoUpdate = false; M.add(m.chute);
    m.blob = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#2b2050', transparent: true, depthWrite: false, opacity: .55, alphaMap: set.canvas(64, 64, function (g) { var q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#999'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, 1) }), DRAWN + 8); m.blob.frustumCulled = false; m.blob.renderOrder = 1; M.add(m.blob);
    var P = new T.BufferGeometry(); P.setAttribute('position', new T.BufferAttribute(new Float32Array(300 * 3), 3)); P.setAttribute('a', new T.BufferAttribute(new Float32Array(300), 1)); m.dust = new T.Points(P, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { k: { value: Lay.globe.px * .085 * pr } }, vertexShader: 'attribute float a; varying float A; uniform float k; void main() { A = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = k * (.6 + .4 * fract(position.x * 7.)); }', fragmentShader: 'varying float A; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .98, .94, A * (1. - smoothstep(.3, .5, d))); }' })); m.dust.frustumCulled = false; m.dust.renderOrder = 3; M.add(m.dust);
    m.ring = []; m.glass = set.glass(set.R, 1); M.add(m.glass);
    m.night = new T.Mesh(new T.SphereGeometry(2.98, 48, 32, 0, 6.2832, 0, 2.08), new T.MeshBasicMaterial({ color: '#0a0d24', transparent: true, opacity: 0, depthWrite: false, depthTest: false })); m.night.renderOrder = 4; m.night.visible = false; M.add(m.night);
    [place.wheels].concat(place.rv.map(function (v) { return v.wheels; })).forEach(function (w) { w.parent.updateWorldMatrix(true, false); w.updateWorldMatrix(true, false); var g = w.matrixWorld.clone(); M.add(w); w.matrix.copy(g); w.matrixAutoUpdate = false; });
    sheetQ = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { lit: { value: null }, far: { value: null } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D lit, far; void main() { ivec2 q = ivec2(gl_FragCoord.xy); gl_FragColor = vec4(texelFetch(lit, q, 0).rgb, 1.); gl_FragDepth = texelFetch(far, q, 0).r; }', depthFunc: T.AlwaysDepth, toneMapped: false })); sheetQ.frustumCulled = false; sheetQ.renderOrder = -9; S.add(sheetQ);
    tier = TIERS[0]; sync(); place.rv.forEach(function (v, i) { rivalToys(i); }); men = []; seq = 0; crowd(); rings(); stale = dirty = true;
  }
  function clearRight(g) {   // the player's cards lie at the right: the box of spare people, pencil and bolts of set.js go
    g.children.slice().forEach(function (o) {
      if (!o.isMesh) return; if (o.position.x > 4.5 && o.position.y < -1) { g.remove(o); o.geometry.dispose(); return; }
      var G = o.geometry; if (G.type !== 'BufferGeometry') return; G.computeBoundingBox(); var box = G.boundingBox; if (!(box.min.x < -4 && box.max.x > 5 && box.max.y < 1)) return;
      var p = G.attributes.position, ix = G.index.array, keep = []; for (var i = 0; i < ix.length; i += 3) if (p.getX(ix[i]) < 3.4 && p.getX(ix[i + 1]) < 3.4 && p.getX(ix[i + 2]) < 3.4) keep.push(ix[i], ix[i + 1], ix[i + 2]); G.setIndex(keep);
    });
  }
  function unkeep() { if (kept) { kept.lit.dispose(); kept.depth.depthTexture.dispose(); kept.depth.dispose(); kept = null; } }
  function bake() {
    stale = false; var z = r.getDrawingBufferSize(new T.Vector2()); M.visible = false; sheetQ.visible = false; unkeep();
    r.shadowMap.needsUpdate = true; r.render(S, cam); var lt = new T.FramebufferTexture(z.x, z.y); lt.minFilter = lt.magFilter = T.LinearFilter; r.copyFramebufferToTexture(new T.Vector2(), lt); var d = new T.WebGLRenderTarget(z.x, z.y); d.depthTexture = new T.DepthTexture(z.x, z.y, T.UnsignedIntType); r.setRenderTarget(d); r.render(S, cam); r.setRenderTarget(null);
    kept = { lit: lt, depth: d }; sheetQ.material.uniforms.lit.value = lt; sheetQ.material.uniforms.far.value = d.depthTexture; m.glass.material.uniforms.kept.value = lt; m.glass.material.uniforms.px.value.copy(z); M.visible = true; sheetQ.visible = true;
  }
  function rings() {
    m.ring.forEach(function (o) { M.remove(o); o.geometry.dispose(); o.material.dispose(); }); m.ring = [];
    lit.forEach(function (c) { var h = hold[c]; if (!h) return; var R = .86 * tier.s + .08, o = new T.Mesh(new T.RingGeometry(R * .62, R * 1.12, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffc23d', transparent: true, opacity: .92, depthWrite: false, toneMapped: false })); o.position.set(h.g.position.x, GY + h.slot.h + .06, h.g.position.z); o.scale.z = .82; o.renderOrder = 2; M.add(o); m.ring.push(o); });
    dirty = true;
  }

  /* ---- one picture ---- */
  var X = new T.Matrix4(), Y = new T.Matrix4(), QQ = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), V1 = new T.Vector3(), CO = new T.Color();
  function mat(x, y, z, rx, ry, rz, k) { return X.compose(V.set(x, y, z), QQ.setFromEuler(E.set(rx, ry, rz, 'YXZ')), V1.setScalar(k)); }
  function wheel(w, n, hot) { n = clamp(n, 0, 99); w.material.uniforms.d.value.set(Math.floor(n / 10) + Math.max(0, n % 10 - 9), n % 10); w.material.uniforms.flash.value = hot; }
  function robot(t) {
    var R0 = m.robot, p = F.robot || {}, x = p.x === undefined ? ROBOT[0] : p.x, z = p.z === undefined ? ROBOT[1] : p.z, w = p.walk ? Math.sin(t * 13) : 0, mad = p.mad, hit = p.hit || 0, wave = p.wave || 0;
    R0.g.position.set(x, ground(x, z) + .03 + Math.abs(w) * .05, z); R0.g.rotation.set(0, p.face === undefined ? -.55 : p.face, w * .09); R0.feet[0].position.set(-.21, Math.max(0, w) * .13, w * .12); R0.feet[1].position.set(.21, Math.max(0, -w) * .13, -w * .12);
    R0.arms[0].rotation.set(p.walk ? -w * .6 : mad ? -.6 : -.12 - wave * 2.6, 0, wave * (.3 * Math.sin(t * 9) - .3)); R0.arms[1].rotation.set(hit ? -.12 - hit : p.walk ? w * .6 : mad ? -.6 : -.12, 0, 0);
    R0.head.rotation.set(0, calm ? 0 : .12 * Math.sin(t * .9), mad ? .09 * Math.sin(t * 21) : 0); R0.key.rotation.z = calm ? 0 : -t * (mad ? 9 : .9);
    R0.eyes.forEach(function (e, i) { e.scale.setScalar(mad ? (i ? 1.5 : 1.12) : 1); e.material.color.set(mad ? '#ff4a35' : '#fff'); e.material.emissive.set(mad ? '#8a0d02' : '#20524a'); });
  }
  function frame(now) {
    var t = now / 1000, small = st.people > 25 ? .85 : 1, i;
    F = { robot: null, total: null, rv: [], puffs: [], veil: 0, night: 0, all: null, thump: null, extra: [], chute: null }; men.forEach(function (p) { p.p = null; });
    anims.slice().forEach(function (a) { var u = (now - a.t0) / 1000 * api.speed; if (u >= a.dur) done(a); else if (a.u) a.u(Math.max(0, u)); });
    if (stale) bake();
    robot(t);
    var n = 0, k = 0, b = 0; m.chute.visible = false;
    var blob = function (x, z, y, s) { var g = ground(x, z); s *= clamp(1 - (y - g) * .7, 0, 1); if (s > .05 && b < DRAWN + 8) m.blob.setMatrixAt(b++, mat(x + .07 * s, g + .035, z + .02, 0, 0, 0, s)); };
    var one = function (f, floor) {   // [x, y, z, face, lean, k, left arm, right arm, tint]
      if (n >= DRAWN) return; Y.copy(mat(f[0], f[1], f[2], 0, f[3], f[4], f[5])); m.folk.setMatrixAt(n, Y); CO.set(TINTS[f[8]]); m.folk.setColorAt(n, CO); n++; if (floor) blob(f[0], f[2], f[1], .5 * small);
      for (var j = 0; j < 2; j++) { var s = j ? 1 : -1; mat(s * .1, .19, 0, 0, 0, s * f[6 + j], 1); X.premultiply(Y); m.arms.setMatrixAt(k, X); m.arms.setColorAt(k++, CO); }
    };
    men.forEach(function (p, i) {
      if (p.p) { if (p.p.length) one(p.p, p.floor); return; }
      var s = calm ? p.ph : t * .9 + p.ph, walk = calm ? 0 : Math.max(0, Math.sin(s * .8)), x = p.x + (calm ? 0 : .05 * Math.sin(s * .5)), z = p.z + (calm ? 0 : .03 * Math.cos(s * .5)), hop = Math.abs(Math.sin(t * 9 + i)) * .025 * walk, l = .15, q = .15;
      if (!calm && i % 11 === 4 && Math.sin(t * .8 + i) > .5) q = 2.4 + .4 * Math.sin(t * 9);
      if (F.thump && Math.hypot(x - F.thump[0], z - F.thump[1]) < 1.7) hop += .22 * F.thump[2];
      if (F.all) { var h = F.all(i); hop += h[0]; if (h[1]) l = q = h[1]; }
      one([x, ground(x, z) + hop, z, p.face + (calm ? 0 : .3 * Math.sin(s * .5 + 1)), .07 * Math.sin(t * 9 + i) * walk, small, l, q, p.tint], true);
    });
    F.extra.forEach(function (f) { one(f, false); });
    if (F.chute) { m.chute.visible = true; m.chute.matrix.copy(mat(F.chute[0], F.chute[1], F.chute[2], 0, F.chute[3], F.chute[4], F.chute[5])); }
    m.folk.count = n; m.arms.count = k; blob(m.robot.g.position.x + .1, m.robot.g.position.z, m.robot.g.position.y, 1.15);
    Object.keys(hold).forEach(function (c) { var h = hold[c]; if (h.live) blob(h.g.position.x, h.g.position.z + .15, h.g.position.y, 2.4 * h.s); });
    m.blob.count = b; [m.folk, m.arms, m.blob].forEach(function (x) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; });
    /* moon dust: a few always float; shaken, all of it */
    var P = m.dust.geometry.attributes.position, A = m.dust.geometry.attributes.a, up = F.veil, td = calm ? 0 : t;
    for (i = 0; i < 300; i++) { var h1 = (i * .61803) % 1, h2 = (i * .75488) % 1, h3 = (i * .5698) % 1;
      if (i < 230) { var ang = h1 * 6.283 + td * .06 + up * 3 * h3, rad = 2.5 * Math.sqrt(h2), yy = mix(-1, 2.4, (h3 - td * .03 + 9999) % 1), lim = Math.sqrt(Math.max(.1, 7.6 - yy * yy)); rad = Math.min(rad, lim); P.setXYZ(i, Math.sin(ang) * rad, yy, Math.cos(ang) * rad); A.setX(i, .95 * clamp(up * 1.6 - h2 * .4, i % 9 ? 0 : .5, 1)); }
      else { var p = F.puffs[i < 265 ? 0 : 1]; if (!p) { A.setX(i, 0); continue; } var u = p[3], an = h1 * 6.283, ra = p[4] * (.75 + out(u) * (.35 + h2 * .5)); P.setXYZ(i, p[0] + Math.sin(an) * ra, p[1] + .1 + h3 * (p[5] || .7) * 4 * u * (1 - u), p[2] + Math.cos(an) * ra * .8); A.setX(i, u > 0 && u < 1 ? 1 - u : 0); } }
    P.needsUpdate = A.needsUpdate = true; var G = m.glass.material.uniforms; G.veil.value = F.veil * .75; G.turn.value = t % 100;
    m.night.visible = F.night > .01; m.night.material.opacity = F.night * .82;
    var tot = F.total || [shown.total, 0]; wheel(place.wheels, tot[0], tot[1]);
    place.rv.forEach(function (v, i) { var q = F.rv[i] || [shown.rv[i] || 0, 0]; wheel(v.wheels, q[0], q[1]); });
    r.info.reset(); r.render(S, cam); stat.frames++; stat.calls = r.info.render.calls; stat.tris = r.info.render.triangles; dirty = false;
  }

  /* ---- the loop: 30 while something moves, 8 at rest, 0 when calm or hidden ---- */
  function loop(now) {
    raf = requestAnimationFrame(loop); while (times[0] < now - 1000) times.shift(); stat.fps = times.length; if (!api.on || document.hidden) { lastT = 0; return; }
    var moving = anims.length > 0, rest = calm ? 0 : level > 3 ? 2 : 8;
    if (!moving && !rest && !dirty && !stale) { lastT = 0; return; }
    var gap = 1000 / (moving ? 30 : rest || 8); if (!dirty && now < next - 4 && next - now < 600) return;
    next = Math.max(next + gap, now + gap - 17); frame(now);
    times.push(now); stat.fps = times.length;
    if (moving && lastT && now - lastT < 1500) { gaps.push(now - lastT); if (gaps.length >= 30) { var avg = gaps.reduce(function (a, b) { return a + b; }) / gaps.length; gaps = []; if (avg > 45 && level < 4) { level++; stat.level = level; if (level < 4) { size(); if (m.dust) m.dust.material.uniforms.k.value = Lay.globe.px * .085 * pr; stale = true; } } } } else if (!moving) gaps = [];
    lastT = moving ? now : 0;
  }

  /* ---- steps ---- */
  function done(a) { var i = anims.indexOf(a); if (i < 0) return; anims.splice(i, 1); if (a.end) a.end(); dirty = true; a.ok(); }
  function finishAll() { while (anims.length) done(anims[0]); }
  function run(dur, u, end) { return new Promise(function (ok) { anims.push({ t0: performance.now(), dur: dur, u: u, end: end, ok: ok }); next = 0; }); }
  function door(c) {
    var h = hold[c] || Object.keys(hold).map(function (k) { return hold[k]; }).filter(function (h) { return h.t.userData.kind === 'rocket'; })[0];
    return h ? [h.slot.x, h.slot.z + .5 * h.s] : ROCK;
  }
  function hop(p, fx, fz, u, high) {   // one colonist on the way to his place
    var x = mix(fx, p.x, soft(u)), z = mix(fz, p.z, soft(u)); p.floor = true;
    p.p = [x, ground(x, z) + Math.abs(Math.sin(u * 3 * PI)) * high, z, u < 1 ? clamp(Math.atan2(p.x - fx, p.z - fz + .01), -1.2, 1.2) : p.face, .12 * Math.sin(u * 30) * (1 - u), (st.people > 25 ? .85 : 1) * Math.min(1, .3 + u * 5), .2 + Math.sin(u * PI), .2 + Math.sin(u * PI), p.tint];
  }
  function shuffle(list) {   // those in the way of a new building step aside
    if (list.length) run(.6, function (t) { list.forEach(function (p) { if (p.from) hop(p, p.from[0], p.from[1], clamp(t / .6, 0, 1), .15); }); }, function () { list.forEach(function (p) { p.from = null; }); });
  }
  function roll(a, b, slot, d) { var down = b < a; return run(d, function (t) { var u = t / d, v = [mix(a, b, soft(clamp(u * 1.35, 0, 1))), down ? 1 - span(u, .6, 1) : 0]; if (slot < 0) F.total = v; else F.rv[slot] = v; }); }
  function setTotal(n) { var a = shown.total; shown.total = n; st.total = n; return roll(a, n, -1, .7); }
  var find = function (c) { return st.b.filter(function (b) { return b.c === c; })[0]; };
  var STEP = {
    arrive: function (s) {
      var n = s.n | 0, had = men.length; st.people += n; crowd(); var fresh = men.slice(had), d = door(s.c), gap = Math.min(.14, .65 / Math.max(1, fresh.length));
      fresh.forEach(function (p) { p.p = []; });
      return run(fresh.length ? .72 + gap * (fresh.length - 1) : .3, function (t) { fresh.forEach(function (p, i) { var u = (t - i * gap) / .7; if (u < 0) p.p = []; else hop(p, d[0], d[1], Math.min(1, u), .24); }); });
    },
    leave: function (s) {
      var n = Math.min(s.n | 0, st.people), k = Math.min(n, men.length), gone = men.splice(men.length - k, k); st.people -= n; crowd();
      var gap = Math.min(.1, .25 / Math.max(1, k));
      return run(1.15 + gap * Math.max(0, k - 1), function (t) {
        gone.forEach(function (p, i) { var u = clamp((t - i * gap) / .85, 0, 1), tt = t - i * gap, gx = ((i * .618) % 1 - .5) * 3, gz = .2 + (i * .755) % 1 * .9, roof = Math.sqrt(Math.max(.5, 8.3 - gx * gx - gz * gz)) - .65 - (i % 3) * .2, e = soft(u), x = mix(p.x, gx, e) + .12 * Math.sin(u * 9 + i) * (1 - u), z = mix(p.z, gz, e), y = mix(ground(p.x, p.z), roof, e), k = 1.05 * (1 - span(tt, .9, 1.15));
          if (k <= .02) return; var f = [x, y, z, clamp(-x * .25, -.4, .4), (i % 2 ? 1 : -1) * (.3 * Math.sin(u * 5 + i) * (1 - u) + .1), k, .9, u > .5 ? 2.5 + .5 * Math.sin(t * 14 + i) : 2.6, p.tint]; F.extra.push(f); if (i === 0) F.chute = f; });
      });
    },
    build: function (s) {
      var old = find(s.c); if (old) st.b.splice(st.b.indexOf(old), 1); drop(s.c); st.b.push({ c: s.c, id: s.id, cr: 0 }); sync(); var h = hold[s.c], aside = crowd(); rings();
      if (!h) return run(.1); live(h, 1); shuffle(aside); if (s.total !== undefined) setTotal(s.total);
      var y = h.g.position.y, at = h.slot, near = Object.keys(hold).filter(function (c) { var o = hold[c]; return o !== h && !o.ghost && Math.hypot(o.slot.x - at.x, o.slot.z - at.z) < 2.3 * h.s + .4; }).map(function (c) { return { h: hold[c], y: hold[c].g.position.y }; });
      near.forEach(function (o) { live(o.h, 1); });
      var LAND = .44, ring = new T.Mesh(new T.RingGeometry(.6, 1, 40).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#fff0cc', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); ring.position.set(at.x, GY + at.h + .09, at.z + .1); ring.renderOrder = 2; M.add(ring);
      return run(1.1, function (t) {
        var g = hold[s.c] || h, d = span(t, 0, LAND), flat = t < LAND ? 0 : t < LAND + .08 ? 1 : Math.exp(-(t - LAND - .08) * 9) * Math.cos((t - LAND - .08) * 24), stretch = t < LAND ? .16 * d : 0;
        g.g.position.y = y + 2.4 * (1 - d * d); g.t.scale.set(g.s * (1 + .3 * flat - stretch * .5), g.s * (1 - .36 * flat + stretch), g.s * (1 + .3 * flat - stretch * .5));
        var u = span(t, LAND, LAND + .55); ring.scale.setScalar(g.s * (.7 + 1.1 * out(u))); ring.material.opacity = u > 0 ? .85 * (1 - u) : 0;
        F.puffs.push([at.x, GY + at.h, at.z + .1, u, 1.15 * g.s, .25], [at.x, GY + at.h, at.z + .1, u * .9, .8 * g.s, .6]);
        var j = span(t, LAND + .02, LAND + .34), jump = Math.sin(j * PI); near.forEach(function (o) { o.h.g.position.y = o.y + .16 * jump; }); F.thump = [at.x, at.z, jump];
      }, function () { M.remove(ring); ring.geometry.dispose(); ring.material.dispose(); near.forEach(function (o) { o.h.g.position.y = o.y; if (o.h.g.parent) live(o.h, -1); }); var g = hold[s.c]; if (!g) return; g.g.position.y = y; g.t.scale.setScalar(g.s); live(g, -1); });
    },
    raze: function (s) {
      var h = hold[s.c], b = find(s.c); if (b) st.b.splice(st.b.indexOf(b), 1); if (!h) return run(.1);
      h.ghost = true; park(h); var gid = 'gone' + (seq++), y = h.g.position.y; hold[gid] = h; delete hold[s.c]; rings();
      return run(1.35, function (t) {
        var l = h.t.userData.lid; if (l) l.rotation.x = -1.3 * back(span(t, .02, .3)); var sh = t < .7 ? Math.sin(t * 60) * .05 * Math.min(1, t * 4) : 0, f = soft(span(t, .65, 1.0));
        h.g.position.x = h.slot.x + sh; h.t.scale.set(h.s * (1 + .15 * f), h.s * Math.max(.04, 1 - f), h.s * (1 + .15 * f)); h.g.rotation.z = sh; var k = 1 - soft(span(t, 1.05, 1.3)); h.g.scale.setScalar(Math.max(.001, k)); h.g.position.y = y;
        F.puffs.push([h.slot.x, GY + h.slot.h, h.slot.z, span(t, .75, 1.35), 1.2 * h.s]);
      }, function () { if (hold[gid]) { h.ghost = false; drop(gid); } sync(); crowd(); rings(); });
    },
    crate: function (s) {
      var b = find(s.c), h = hold[s.c]; if (!b || !h) return run(.1); var was = b.cr || 0; b.cr = Math.max(0, was + (s.n | 0)); sync(); h = hold[s.c]; live(h, 1);
      var seen = Math.min(4, h.cr), before = Math.min(4, was), goes = [], i; for (i = seen; i < before; i++) { var c = crateMesh(i, crateK()); c.castShadow = false; h.g.add(c); goes.push(c); }
      var came = h.crates.slice(before);
      return run(.75, function (t) {
        came.forEach(function (c, i) { var d = span(t, i * .07, .4 + i * .07); c.visible = d > 0; c.position.y = crateY(before + i) + 1.6 * (1 - d * d); });
        goes.forEach(function (c, i) { var u = span(t, i * .07, .6 + i * .07); c.position.y = crateY(seen + i) + 1.7 * u * u; c.scale.setScalar(.46 * crateK() * (1 - .9 * u)); });
        if (came.length) F.puffs.push([h.g.position.x + .7 * crateK(), GY + h.slot.h, h.slot.z + .65 * crateK(), span(t, .38, .75), .4]);
      }, function () { goes.forEach(function (c) { c.parent && c.parent.remove(c); c.geometry.dispose(); }); came.forEach(function (c, i) { c.visible = true; c.position.y = crateY(before + i); }); if (hold[s.c] === h) live(h, -1); });
    },
    total: function (s) { return setTotal(s.n | 0); },
    rival: function (s) {
      var q = st.rivals[s.i] || (st.rivals[s.i] = { total: 0, b: [] }); if (s.total !== undefined) q.total = s.total; if (s.b) q.b = s.b.slice(); if (!place.rv[s.i]) return run(.1);
      rivalToys(s.i); var a = shown.rv[s.i] || 0; shown.rv[s.i] = q.total; return roll(a, q.total, s.i, .7);
    },
    mood: function (s) {
      var k = s.m;
      if (k === 'shake') return run(1.4, function (t) { F.veil = soft(span(t, 0, .35)) * (1 - soft(span(t, .6, 1.4))); F.all = function (i) { return [Math.abs(Math.sin(t * 9 + i)) * .12 * (1 - t / 1.4), 2.4]; }; });
      if (k === 'dark') return run(1, function (t) { F.night = span(t, 0, .12) * (1 - span(t, .82, 1)); });
      if (k === 'wave') return run(1.2, function (t) { var u = span(t, 0, .2) * (1 - span(t, 1, 1.2)); F.robot = { wave: u }; F.all = function (i) { return [0, i % 3 === 2 ? 0 : 2.5 + .45 * Math.sin(t * 11 + i)]; }; });
      if (k === 'dinner') return run(1.3, function (t) { F.all = function (i) { return [Math.abs(Math.sin(t * 7 + i * .4)) * .2 * (1 - span(t, 1, 1.3)), 2.5]; }; });
      /* mad: red eyes, walks to a dome and hits it */
      var all = Object.keys(hold).filter(function (c) { return !hold[c].ghost; }), c = all.filter(function (c) { return hold[c].t.userData.kind === 'dome'; })[0] || all[all.length - 1], h = hold[c];
      if (!h) return run(1.2, function (t) { F.robot = { mad: true }; });
      live(h, 1); var crack = null, l = h.t.userData.lid; if (l) { crack = still(toys.crack()); crack.position.copy(h.t.userData.at); h.t.userData.inner.add(crack); }
      var tx = clamp(h.slot.x + .62, -1.6, 1.9), tz = h.slot.z + 1.15 * h.s + .2, face = Math.atan2(h.slot.x - tx, h.slot.z - tz);
      return run(1.4, function (t) {
        var go = soft(span(t, .05, .5)) - soft(span(t, 1.0, 1.4)), walk = t > .05 && t < .5 || t > 1.0, wind = soft(span(t, .45, .7)) * (1 - span(t, .72, .8)), hit = 1.5 * wind + (t > .72 && t < 1 ? 1.25 : 0);
        F.robot = { x: mix(ROBOT[0], tx, go), z: mix(ROBOT[1], tz, go), face: mix(-.55, face, go), walk: walk, mad: true, hit: hit + (t > .45 && t < .72 ? wind * 1.3 : 0) };
        var bang = span(t, .76, 1.0), lift = t < .76 ? 0 : back(span(t, .76, .98)) * (1 - span(t, 1.15, 1.4)); if (l) { l.rotation.x = -1.1 * lift; crack.visible = t > .76; }
        h.g.rotation.z = t > .76 ? .09 * Math.sin(t * 50) * (1 - bang) : 0; F.puffs.push([h.slot.x + .2, GY + h.slot.h, h.slot.z + .3, span(t, .76, 1.35), 1.1 * h.s]);
      }, function () { if (l) l.rotation.x = 0; if (crack) { crack.parent.remove(crack); crack.geometry.dispose(); } h.g.rotation.z = 0; if (hold[c] === h) live(h, -1); });
    }
  };

  /* ---- outside ---- */
  function copy(s) { return { people: s.people | 0, total: s.total | 0, b: (s.b || []).map(function (b) { return { c: b.c, id: b.id, cr: b.cr | 0 }; }), rivals: (s.rivals || []).map(function (q) { return { total: q.total | 0, b: (q.b || []).slice() }; }) }; }
  function apply() { if (dead || !place) return; sync(); place.rv.forEach(function (v, i) { rivalToys(i); }); shown.total = st.total; shown.rv = st.rivals.map(function (q) { return q.total; }); crowd(); rings(); dirty = true; next = 0; }
  function hidden() { if (document.hidden) finishAll(); else dirty = true; }
  function boot() {
    r = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    envTex = env(); if (!DS.mat()) DS.material(envTex); else DS.mat().envMap = envTex;
    size(); dead = false; S = null; anims.length = 0; build(); apply(); api.on = true; next = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); if (api.changed) api.changed();
  }
  function lost(e) { e.preventDefault(); if (dead) return; api.on = false; finishAll(); unkeep(); if (api.changed) api.changed(); }
  function restored() {
    if (dead) { if (cv.dsdWake) { cv.dsdWake = false; try { boot(); } catch (e) { api.on = false; } } return; }
    envTex.dispose(); envTex = env(); DS.mat().envMap = envTex; DS.mat().needsUpdate = true; kept = null; api.on = true; stale = dirty = true; if (api.changed) api.changed();
  }
  api = {
    on: false, speed: 1, stat: stat,
    start: function (canvas, layout, list) {
      if (!dead) api.stop(); cv = canvas; Lay = layout; names = (list || []).slice(0, 4);
      if (!cv.dsdHooked) { cv.dsdHooked = true; cv.addEventListener('webglcontextlost', lost); cv.addEventListener('webglcontextrestored', restored); }
      document.addEventListener('visibilitychange', hidden);
      if (cv.dsdLose) { var x = cv.dsdLose; cv.dsdLose = null; cv.dsdWake = true; x.restoreContext(); return true; }   // the context we gave back comes again
      try { boot(); return true; } catch (e) { api.on = false; dead = true; if (window.console) console.warn('3D table off: ' + e.message); return false; }
    },
    resize: function (layout, list) { Lay = layout; if (list) names = list.slice(0, 4); if (dead || !api.on) return; finishAll(); size(); build(); apply(); },
    stop: function () {
      if (dead) return; finishAll(); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', hidden); api.on = false; dead = true; unkeep(); free(S); if (key.shadow.map) key.shadow.map.dispose(); envTex.dispose(); hold = {}; men = []; S = place = null; steps = null;
      var x = r.getContext().getExtension('WEBGL_lose_context'); r.dispose(); if (x) { cv.dsdLose = x; x.loseContext(); }
    },
    calm: function (v) { calm = !!v; if (calm) finishAll(); dirty = true; next = 0; },
    show: function (s) { finishAll(); st = copy(s); men.length = 0; seq = 0; if (!dead && place) { Object.keys(hold).forEach(drop); } apply(); },
    play: function (s) {
      if (dead || !place || !STEP[s.k]) return Promise.resolve();
      var p = STEP[s.k](s); dirty = true; if (document.hidden || calm || !api.on) finishAll(); return p;
    },
    light: function (list) { lit = (list || []).slice(); if (!dead && place) rings(); },
    at: function (c) {
      var h = hold[c]; if (!h || !cam) return null; var v = new T.Vector3(h.slot.x, GY + h.slot.h + Math.min(h.hi, 1.2) * .5, h.slot.z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
    },
    hit: function (x, y) {
      var best = null, d = 34; st.b.forEach(function (b) { var p = api.at(b.c); if (!p) return; var q = Math.hypot(p.x - x, p.y - y); if (q <= d) { d = q; best = b.c; } }); return best;
    }
  };
  return api;
})(typeof DS !== 'undefined' ? DS : null);

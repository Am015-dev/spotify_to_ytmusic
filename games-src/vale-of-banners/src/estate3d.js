/* My estate as land in the river, in 3D (the normal look). Drawing only: ui.js calls show() with what lies on the table and never asks for a rule.
   The spaces stay the page's own buttons with their own numbers and tags; at() tells ui.js where each one lies in this view, so touching, dragging,
   the lit thing, the lessons and the tests work as before. The camera stands still. A picture is drawn only when something has changed. */
var EST3 = (function () { if (window.GXL3 && !GXL3.may()) return null;
  var R3 = 1.7320508, TOP = .14, WET = -.13, SEA = -.34, PI = Math.PI, HP = VBM3.Heap;
  var X = { r: null, cells: {}, geos: {}, anims: [], fit: null, fitKey: '', key: '', dead: false, zoomT: 0, wait: {} };
  var SEAC = '#2f7ba4', DRY = { castle: '#2f6b3f', mine: '#7b7f86', know: '#e8c840', bld: '#cda274', pas: '#7fbf45', ship: '#4f8fd2' };
  var calm = function () { return UI.fast || matchMedia('(prefers-reduced-motion:reduce)').matches; };
  var blend = function (a, b, k) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); };
  var hash = function (i) { var s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- the view: a mild perspective, as steep as gives the highest rows (every space as easy to touch as can be), the whole estate always in it ---------- */
  function spot(c) { return [R3 * (c.q + c.r / 2 - (c.cx || 0)), 1.5 * c.r]; }
  function look(e, D, x, y, z) { var s = Math.sin(e), c = Math.cos(e), py = y - D * s, pz = z - D * c, d = -s * py - c * pz; return [x / d, (c * py - s * pz) / d, d]; }
  function fitTo(mp, W, H) {
    var k0 = mp.no + '/' + mp.box + '/' + W + '/' + H; if (X.fitKey === k0) return X.fit; X.fitKey = k0; X.key = '';
    var P = []; mp.CELLS.forEach(function (c) { var q = spot(c); [-1, 1].forEach(function (s) { P.push([q[0] + s * .95, 0, q[1] - .5], [q[0] + s * .95, 0, q[1] + .5]); }); P.push([q[0], 0, q[1] + 1.12], [q[0], c.col === 'castle' ? 1.2 : .8, q[1] - .1]); });
    var D = 30, best = null; for (var deg = 62; deg >= 46; deg--) {
      var e = deg * PI / 180, b = [9, -9, 9, -9]; P.forEach(function (p) { var v = look(e, D, p[0], p[1], p[2]); b[0] = Math.min(b[0], v[0]); b[1] = Math.max(b[1], v[0]); b[2] = Math.min(b[2], v[1]); b[3] = Math.max(b[3], v[1]); });
      var side = 7, up = 5, low = 9, kw = (W - 2 * side) / (b[1] - b[0]), kh = (H - up - low) / (b[3] - b[2]), k = Math.min(kw, kh); if (!best || k * Math.sin(e) > best.k * Math.sin(best.e) + .01) best = { e: e, D: D, k: k, cx: W / 2 - k * (b[0] + b[1]) / 2, cy: up + (H - up - low) / 2 + k * (b[2] + b[3]) / 2, W: W, H: H };
    }
    var a = pix(best, 0, 0, 0), h = pix(best, 1, 0, 0), v = pix(best, 0, 0, 1); best.s = h[0] - a[0]; best.flat = (v[1] - a[1]) / best.s; return X.fit = best;
  }
  function pix(f, x, y, z) { var v = look(f.e, f.D, x, y, z); return [f.cx + f.k * v[0], f.cy - f.k * v[1], v[2]]; }
  function ground(f, px, py, y) { var u = (px - f.cx) / f.k, v = (f.cy - py) / f.k, s = Math.sin(f.e), c = Math.cos(f.e), dy = -s + v * c, dz = -c - v * s, t = (y - f.D * s) / dy; return [u * t, f.D * c + dz * t]; }

  /* ---------- the land: rebuilt as one piece whenever a space changes its state ---------- */
  function hexa(o, x, z, y0, y1, r, col) { o.cyl(r, r, y1 - y0, 6, col, x, y0, z); }
  function edge(o, ax, az, bx, bz, y, w, h, col) { var dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); o.box(l, h, w, col, (ax + bx) / 2, y, (az + bz) / 2, -Math.atan2(dz, dx)); o.cyl(w / 2, w / 2, h, 8, col, bx, y, bz); o.cyl(w / 2, w / 2, h, 8, col, ax, y, az); }
  function landOf(st) {
    var o = new HP(), mp = st.mp, by = {}; mp.CELLS.forEach(function (c) { by[c.q + ',' + c.r] = c; });
    mp.CELLS.forEach(function (c) {
      var q = spot(c), t = st.p.estate[c.i], wet = c.col === 'ship' && (!t || t.t === 'ship'), lit = st.glow[c.i], col = DRY[c.col], near = c.nb.some(function (n) { return st.p.estate[n]; });
      if (t) col = t.t === 'way' ? '#f3ede0' : t.t === 'wild' ? '#8fbf5a' : col;
      else if (lit) col = blend(col, '#ffffff', .22); else if (st.hand) col = blend(col, '#4f5358', .5); else col = blend(col, '#a59f92', near ? .24 : .5);
      hexa(o, q[0], q[1], SEA - .3, wet ? WET : 0, 1, blend(col, wet ? '#123a5c' : '#5a4630', t ? .12 : .1)); if (!wet) hexa(o, q[0], q[1], SEA - .3, SEA + .16, 1.09, '#d9c48c');
      if (t && !wet) { o.cyl(.965, .925, TOP, 6, col, q[0], 0, q[1]); } else hexa(o, q[0], q[1], wet ? WET : 0, (wet ? WET : 0) + .015, .955, col);
      if (wet) [[-.42, -.18], [.4, .32], [.12, -.6]].forEach(function (w, i) { o.box(.26, .012, .045, blend(col, '#ffffff', .4), q[0] + w[0] + hash(c.i + i) * .1, WET + .016, q[1] + w[1]); });
      if (!t) VBM3.mark(o, c.col, q[0], wet ? WET : 0, q[1], blend(col, c.col === 'castle' || c.col === 'mine' || wet ? '#f4ead2' : '#4a3218', .42));
      if (lit) for (var k = 0; k < 6; k++) { var a = k * PI / 3, b = a + PI / 3, y = wet ? WET : 0; edge(o, q[0] + Math.sin(a) * .8, q[1] + Math.cos(a) * .8, q[0] + Math.sin(b) * .8, q[1] + Math.cos(b) * .8, y, .17, .05, '#ffffff'); edge(o, q[0] + Math.sin(a) * .8, q[1] + Math.cos(a) * .8, q[0] + Math.sin(b) * .8, q[1] + Math.cos(b) * .8, y + .03, .1, .05, '#e2500f'); }
    });
    /* the border of every field: a low cream wall, gold when the field is full */
    mp.CELLS.forEach(function (c) {
      var q = spot(c), full = st.full[c.reg]; DIRS.forEach(function (d, k) {
        var n = by[(c.q + d[0]) + ',' + (c.r + d[1])]; if (n && n.reg === c.reg || n && st.full[n.reg] && !full || n && !!st.full[n.reg] === full && n.i < c.i) return;
        var a = (k * 60 - 30) * PI / 180, b = (k * 60 + 30) * PI / 180, A = [q[0] + Math.cos(a), q[1] + Math.sin(a)], B = [q[0] + Math.cos(b), q[1] + Math.sin(b)];
        edge(o, A[0], A[1], B[0], B[1], -.16, .2, .19, '#3a2a16'); edge(o, A[0], A[1], B[0], B[1], 0, full ? .15 : .115, full ? .1 : .075, full ? '#ffcf2e' : '#fbf1d8');
      });
    }); return o;
  }

  /* ---------- the river and its banks: they only fill the corners the estate leaves free ---------- */
  function shore(f, mp) {
    var o = new HP(), at = mp.CELLS.map(spot), far = function (x, z) { return Math.min.apply(null, at.map(function (q) { return Math.hypot(q[0] - x, q[1] - z); })); }, W = f.W, H = f.H, i;
    o.box(90, .1, 90, SEAC, 0, SEA - .1, 0); at.forEach(function (q) { hexa(o, q[0], q[1], SEA - .05, SEA + .012, 1.36, '#4d9cc0'); }); at.forEach(function (q) { hexa(o, q[0], q[1], SEA - .05, SEA + .02, 1.2, '#86c3d6'); });
    var tree = function (x, z, s) { o.cyl(.05 * s, .04 * s, .2 * s, 5, '#6b3a22', x, SEA + .1, z); o.cyl(.3 * s, .09 * s, .42 * s, 7, '#2a7d49', x, SEA + .26 * s, z); o.cyl(.23 * s, 0, .44 * s, 7, '#359356', x, SEA + .56 * s, z); };
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (p, k) {
      var g = ground(f, p[0], p[1], SEA), r = Math.min(4.6, far(g[0], g[1]) - 1.75); if (r < .8) return; o.cyl(r + .16, r + .12, .09, 22, '#e2cf98', g[0], SEA, g[1]); o.cyl(r, r - .08, .17, 22, '#86ab4e', g[0], SEA, g[1]); o.cyl(r * .72, r * .7, .2, 18, '#94ba57', g[0], SEA, g[1]);
      for (i = 0; i < 26; i++) { var a = hash(i + k * 40) * 6.283, d = Math.sqrt(hash(i * 3 + k * 17)) * (r - .3), x = g[0] + Math.cos(a) * d, z = g[1] + Math.sin(a) * d; if (k > 1 && i % 3) o.ball(.1 + hash(i) * .06, i % 2 ? '#7a9c45' : '#a3c566', x, SEA + .2, z, 1, .7, 1); else tree(x, z, .8 + hash(i * 7) * .5); }
    });
    for (i = 0; i < 60; i++) { var g = ground(f, hash(i) * W, hash(i + 99) * H, SEA); if (far(g[0], g[1]) > 1.75) o.box(.34 + hash(i + 5) * .4, .012, .045, '#67acca', g[0], SEA, g[1]); }
    return o;
  }

  /* ---------- moving things: each a function of its own time 0..1 ---------- */
  function run(ms, f, late) { if (calm()) { f(1); X.dirty = true; wake(); return; } X.anims.push({ t: performance.now() + (late || 0), ms: ms, f: f }); f(0); wake(); }
  function wake() { if (!X.raf && X.r) X.raf = requestAnimationFrame(beat); }
  function beat(now) { X.raf = 0; if (!X.r || !X.cv.isConnected) { X.anims.forEach(function (a) { a.f(1); }); X.anims = []; X.dirty = true; return; } X.anims = X.anims.filter(function (a) { var k = Math.min(1, (now - a.t) / a.ms); if (k >= 0) a.f(k); return k < 1; }); if (X.anims.length) X.dirty = true; if (X.dirty || moved()) draw(); if (X.anims.length || now < X.zoomT) wake(); }
  function moved() { var el = document.getElementById('esin'), t = el ? el.style.transform + getComputedStyle(el).transform : ''; return t !== X.seen; }
  var over = function (k) { var c = 1.9; k -= 1; return 1 + (c + 1) * k * k * k + c * k * k; };
  function rise(m, late) { run(430, function (k) { m.visible = true; var s = over(k); m.scale.set(.8 + .2 * k, Math.max(.05, s), .8 + .2 * k); }, late); }
  function jump(m, h, late) { if (!m) return; run(320, function (k) { m.position.y = m.userData.y + Math.sin(k * PI) * h; }, late); }

  function drop(k) { X.dirty = true; var m = X.cells[k]; if (m) { X.scene.remove(m); delete X.cells[k]; } }
  function mesh(o, cast) { X.dirty = true; var m = new THREE.Mesh(o.geo ? o.geo() : o, X.mat); m.castShadow = cast; m.receiveShadow = true; X.scene.add(m); return m; }
  function flagOf(st, reg) {   /* a field that is full flies my banner, on its border so that nothing is hidden */
    var MC = st.mp.CELLS, list = st.mp.REGIONS[reg].cells.map(function (c) { return MC[c]; }), z = Math.min.apply(null, list.map(function (c) { return c.r; })), c = list.filter(function (c) { return c.r === z; }).sort(function (a, b) { return b.q - a.q; })[0], q = spot(c), o = new HP(), col = VB.SEATCOL[st.who];
    o.cyl(.09, .07, .1, 8, '#ffcf2e', 0, 0, 0); o.cyl(.035, .03, 1.12, 6, '#5d3418', 0, 0, 0); o.ball(.06, '#ffcf2e', 0, 1.15, 0); var y = -.5, wx = Math.cos(y), wz = -Math.sin(y), F = function (u, h) { return [.03 + u * wx, h, u * wz]; };   /* the cloth is turned to the sun */
    o.tri(F(0, 1.04), F(.46, 1.04), F(0, .62), col); o.tri(F(.46, 1.04), F(.46, .62), F(.23, .74), col); o.tri(F(.46, 1.04), F(.23, .74), F(0, .62), col); o.box(.46, .05, .03, '#ffe27a', .03 + .23 * wx, 1.0, .23 * wz + .01, y);
    var m = mesh(o, true); m.position.set(q[0] + R3 / 2 - .02, .06, q[1] - .46); return m;
  }

  function open3() {
    var cv = document.createElement('canvas'), r; cv.id = 'est3d'; cv.setAttribute('aria-hidden', 'true');
    try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); } catch (e) { X.dead = true; return false; }
    cv.addEventListener('webglcontextlost', function () { if (X.r !== r) return; if (window.GXL3) GXL3.lost(); X.dead = true; free(); UI.redraw(); });
    X.r = r; X.cv = cv; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor(SEAC); X.scene = new THREE.Scene(); X.cam = new THREE.PerspectiveCamera(20, 1, 8, 70); X.mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    var sun = X.sun = new THREE.DirectionalLight('#fff3da', 2.35); sun.position.set(-9, 14, 4.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; var c = sun.shadow.camera; c.left = c.bottom = -10; c.right = c.top = 10; c.near = 2; c.far = 34; X.scene.add(sun, new THREE.HemisphereLight('#f4f8ff', '#b59a78', 1.55)); return true;
  }
  function free() {
    if (!X.r) return; cancelAnimationFrame(X.raf); X.raf = 0; X.scene.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); Object.keys(X.geos).forEach(function (k) { X.geos[k].dispose(); }); X.mat.dispose(); X.sun.shadow.dispose && X.sun.shadow.dispose(); X.r.dispose(); if (!X.dead) X.r.forceContextLoss(); X.cv.remove();
    X.r = X.cv = X.scene = X.land = X.shore = null; X.cells = {}; X.geos = {}; X.small = null; X.anims = []; X.wait = {}; X.size = X.key = X.fitKey = X.whoKey = ''; X.flags = {}; var es = document.getElementById('es'); if (es) es.classList.remove('est3');
  }

  function draw() {
    var f = X.fit, z = 1, x = 0, y = 0, el = document.getElementById('esin'), t = el && getComputedStyle(el).transform; if (t && t !== 'none') { var q = new DOMMatrix(t); z = q.a; x = q.e; y = q.f; }
    X.seen = el ? el.style.transform + t : ''; X.r.shadowMap.needsUpdate = X.dirty; X.dirty = false; shoot(f, z, x, y); if (window.GXL3) GXL3.frame();
  }
  function shoot(f, z, x, y) {
    var c = X.cam, W = f.W, H = f.H; c.fov = 2 * Math.atan(H / 2 / f.k) * 180 / PI; c.aspect = W / H; c.position.set(0, f.D * Math.sin(f.e), f.D * Math.cos(f.e)); c.lookAt(0, 0, 0); c.setViewOffset(W * z, H * z, (W / 2 - f.cx) * z - x, (H / 2 - f.cy) * z - y, W, H); X.r.render(X.scene, c);
  }

  /* ---------- a small picture of any estate in the same 3D: the rival's beside my table, mine in the result window ---------- */
  function small(p, mp, W, H, who) {
    if (!X.r) return null; var key = JSON.stringify([mp.no, mp.box, W, H, who, p.estate]), S = X.small || (X.small = {}), got = S[key]; if (got) return got; if (Object.keys(S).length > 5) X.small = S = {};
    var was = [X.fit, X.fitKey, X.key], f = fitTo(mp, W, H), hid = X.scene.children.filter(function (m) { return m.isMesh && m.visible; }), n = X.scene.children.length, pr = 2, own;
    X.fit = was[0]; X.fitKey = was[1]; X.key = was[2]; hid.forEach(function (m) { m.visible = false; });
    var st = { p: p, mp: mp, who: who, glow: {}, hand: false, full: mp.REGIONS.map(function (r) { return r.cells.every(function (c) { return p.estate[c]; }); }) }; mesh(shore(f, mp), true); mesh(landOf(st), true); st.full.forEach(function (v, r) { if (v) flagOf(st, r); }); own = X.scene.children.slice(n);
    mp.CELLS.forEach(function (c) { var t = p.estate[c.i], q = spot(c), wet; if (!t) return; wet = c.col === 'ship' && t.t === 'ship'; mesh(shape(t), true).position.set(q[0], wet ? WET : TOP, q[1]); });
    X.r.setPixelRatio(pr); X.r.setSize(W, H); X.r.shadowMap.needsUpdate = true; shoot(f, 1, 0, 0); var cv = document.createElement('canvas'); cv.className = 'mini3'; cv.width = X.cv.width; cv.height = X.cv.height; cv.style.cssText = 'width:' + W + 'px;height:' + H + 'px'; cv.getContext('2d').drawImage(X.cv, 0, 0);
    X.scene.children.slice(n).forEach(function (m) { X.scene.remove(m); }); own.forEach(function (m) { m.geometry.dispose(); }); hid.forEach(function (m) { m.visible = true; });
    if (X.size) { var z = X.size.split('/'); X.r.setPixelRatio(+z[2]); X.r.setSize(+z[0], +z[1]); } X.dirty = true; if (X.st) draw();
    return S[key] = { s: f.s, cv: cv, at: function (c) { var q = spot(c), v = pix(f, q[0], c.col === 'ship' ? WET : 0, q[1]); return { x: v[0], y: v[1], i: c.i }; },
      put: function (es) { es.classList.add('est3'); es.style.setProperty('--hex', Math.round(f.s * R3) + 'px'); es.style.setProperty('--k3', f.flat.toFixed(3)); es.insertBefore(cv, es.firstChild); signs(es, mp, p); } };
  }
  function shape(t) { var k = VBM3.key(t), o; if (!X.geos[k]) { o = new HP(); VBM3.tile(o, t); X.geos[k] = o.geo(); } return X.geos[k]; }
  function signs(es, mp, p) { mp.CELLS.forEach(function (c) { var t = p.estate[c.i], g = t && VBM3.tag(t); if (g) es.querySelector('[data-ci="' + c.i + '"]').appendChild(h('span.ltag', { text: g })); }); }   /* the number of a lore rule, as on its picture */

  if (window.GXL3) GXL3.run(function () { free(); X.dead = true; UI.redraw(); }, function () { return !!(UI.busy || X.anims.length); });
  return {
    small: small, finished: function (W) { var p = G && G.P[0], m, q; if (!X.r || p.stew || !this.ok(p)) return null; m = VB.mapOf(p); q = small(p, m, W, Math.round(W * .7), 0); return q && h('div.fin3', {}, [q.cv]); },
    ok: function (p) { var m = VB.mapOf(p); return !X.dead && !p.stew && !m.river && !m.links; },   /* the river land of the solo game keeps its flat drawing */
    fit: function (mp, W, H) { return fitTo(mp, W, H); },
    at: function (c) { var q = spot(c), v = pix(X.fit, q[0], c.col === 'ship' ? WET : 0, q[1]); return { x: v[0], y: v[1], i: c.i }; },
    show: function (es, p, mp, W, H, who, glow) {
      if (!X.r && !open3()) { UI.redraw(); return; } var f = X.fit, st = { p: p, mp: mp, who: who, glow: glow, hand: document.body.classList.contains('inhand'), full: mp.REGIONS.map(function (r) { return r.cells.every(function (c) { return p.estate[c]; }); }) }, whoKey = who + '/' + X.fitKey + '/' + G.seed0;
      var pr = Math.max(1.5, Math.min(2, devicePixelRatio || 1)); if (X.size !== W + '/' + H + '/' + pr) { X.size = W + '/' + H + '/' + pr; X.r.setPixelRatio(pr); X.r.setSize(W, H); X.dirty = true; }
      es.classList.add('est3'); es.classList.toggle('small', f.s * R3 < 62); es.insertBefore(X.cv, es.firstChild); es.style.setProperty('--hex', Math.round(f.s * R3) + 'px'); es.style.setProperty('--k3', f.flat.toFixed(3));
      var fresh = X.whoKey !== whoKey; X.st = st; if (fresh) { X.anims = []; X.wait = {}; X.whoKey = whoKey; Object.keys(X.cells).forEach(drop); Object.keys(X.flags || {}).forEach(function (k) { X.scene.remove(X.flags[k]); X.flags[k].geometry.dispose(); }); X.flags = {}; if (X.shore) { X.scene.remove(X.shore); X.shore.geometry.dispose(); } X.shore = mesh(shore(f, mp), true); X.key = ''; }
      if (!UI.busy) X.wait = {};
      /* the things: one mesh a tile, the same shape is shared */
      mp.CELLS.forEach(function (c) {
        var t = p.estate[c.i], m = X.cells[c.i], k = t && VBM3.key(t); if (m && (!t || m.userData.k !== k)) { drop(c.i); m = null; } if (!t || m) return;
        var q = spot(c), wet = c.col === 'ship' && t.t === 'ship'; m = X.cells[c.i] = mesh(shape(t), true); m.userData = { k: k, y: wet ? WET : TOP }; m.position.set(q[0], m.userData.y, q[1]); m.rotation.y = wet ? (hash(c.i) - .5) * .5 : 0;
        if (!fresh && UI.busy && !UI.fast) { m.visible = false; X.wait[c.i] = 1; }
      });
      mp.CELLS.forEach(function (c) { var m = X.cells[c.i]; if (m && !X.wait[c.i] && !m.visible) { m.visible = true; X.dirty = true; } });
      var held = {}; Object.keys(X.wait).forEach(function (c) { held[mp.CELLS[c].reg] = 1; }); st.full = st.full.map(function (v, r) { return v && !held[r]; }); paint();
      signs(es, mp, p);
      wake();
    },
    land: function (ev) { var m = X.st && X.r && ev.p === X.st.who && X.cells[ev.cell]; if (!m) return; delete X.wait[ev.cell]; X.st.full[X.st.mp.CELLS[ev.cell].reg] = false; paint(); rise(m); },
    hop: function (s, c) { if (X.r && X.st && s === X.st.who) jump(X.cells[c], .34); },
    done: function (s, ci) {   /* a field is full: its things jump one after the other, the wall turns gold, the banner goes up */
      if (!X.r || !X.st || s !== X.st.who) return; var mp = X.st.mp, reg = mp.CELLS[ci].reg, list = mp.REGIONS[reg].cells; list.forEach(function (c, k) { jump(X.cells[c], .4, k * 70); }); X.st.full[reg] = true; paint(true); var m = X.flags[reg]; if (m) run(620, function (k) { m.scale.set(1, Math.max(.02, over(k)), 1); m.visible = k > 0; }, list.length * 70);
      if (calm()) return; var n = 26, q = spot(mp.CELLS[ci]), g = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .02, .09), new THREE.MeshBasicMaterial(), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(); g.frustumCulled = false; for (var i = 0; i < n; i++) g.setColorAt(i, new THREE.Color(['#ffcf2e', '#fff6d8', VB.SEATCOL[s]][i % 3])); X.scene.add(g);
      run(1000, function (k) { if (k >= 1) { X.scene && X.scene.remove(g); g.geometry.dispose(); g.material.dispose(); g.dispose(); return; } for (var i = 0; i < n; i++) { var a = hash(i) * 6.283, w = .7 + hash(i + 50) * 1.5; v.set(q[0] + Math.cos(a) * w * k, .4 + (3.1 + hash(i + 9)) * k - 3.3 * k * k, q[1] + Math.sin(a) * w * k); one.setScalar(k > .8 ? (1 - k) * 5 : 1); g.setMatrixAt(i, M.compose(v, Q.setFromEuler(E.set(k * 9 + i, k * 7, i)), one)); } g.instanceMatrix.needsUpdate = true; }, 120);
    },
    under: function (s, ci) {   /* where the words about a full field stand: below it (or above it at the window's foot), so that the field itself is seen */
      if (!X.r || !X.st || s !== X.st.who || ci == null) return null; var b = X.cv.getBoundingClientRect(), mp = X.st.mp, R = mp.REGIONS[mp.CELLS[ci].reg].cells.map(function (c) { return document.getElementById('ec-' + c).getBoundingClientRect(); }), lo = Math.max.apply(null, R.map(function (r) { return r.bottom; })), hi = Math.min.apply(null, R.map(function (r) { return r.top; })), l = Math.min.apply(null, R.map(function (r) { return r.left; })), w = Math.max.apply(null, R.map(function (r) { return r.right; })) - l;
      return { left: l, width: w, top: (lo + 66 < b.bottom ? lo + 14 : hi - X.fit.s * 1.1 - 50) + 26 };
    },
    zoom: function (ms) { if (!X.r || !X.st) return; X.zoomT = performance.now() + (ms || 0); wake(); },
    free: free, lose: function () { X.r && X.r.forceContextLoss(); }, on: function () { return !!X.r; },
    stats: function () { var i = X.r.info; return { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, deg: Math.round(X.fit.e * 180 / PI), hex: X.fit.s * R3, flat: X.fit.flat }; }
  };

  function paint(show) {
    var st = X.st, key = st.mp.CELLS.map(function (c) { var t = st.p.estate[c.i]; return (t && !X.wait[c.i] ? t.t[0] : '-') + (st.glow[c.i] ? 'L' : ''); }).join('') + (st.hand ? 'h' : '') + st.full.join(''); if (key === X.key) return; X.key = key;
    var es = {}, q; for (q in st.p.estate) if (!X.wait[q]) es[q] = st.p.estate[q]; if (X.land) { X.scene.remove(X.land); X.land.geometry.dispose(); } X.land = mesh(landOf({ p: { estate: es }, mp: st.mp, glow: st.glow, hand: st.hand, full: st.full }), true);
    st.full.forEach(function (v, r) { var m = X.flags[r]; if (v && !m) X.flags[r] = flagOf(st, r); if (!v && m) { X.scene.remove(m); m.geometry.dispose(); delete X.flags[r]; } });
  }
})();

/* cloth3d.js: the materials of ?look=3d (joined into models/quilt3d.js by build.py, fetched only on demand): cloth with thickness and hems,
   running stitches, buttons, spool, pincushion, needle, pins, scissors. Colours and prints come from cloth.js, so every patch stays the one of the page.
   All cloth is measured in squares of the quilt: x to the right, z towards the player, y up. */
(function () { 'use strict';
var T = THREE, K = CLOTH, C = K.C, Q = window.Q3K = {};
var col3 = Q.col3 = function (c, k) { var o = new T.Color(c); if (k) o.multiplyScalar(k); return [o.r, o.g, o.b]; };
var hash3 = function (x, y, s) { var v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
var fold3 = Q.fold3 = function (x, y, s) { var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return ((hash3(a, b, s) * (1 - f) + hash3(a + 1, b, s) * f) * (1 - g) + (hash3(a, b + 1, s) * (1 - f) + hash3(a + 1, b + 1, s) * f) * g) * 2 - 1; };

// ---------- a bag of triangles that becomes one geometry
function Bag3() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
Bag3.prototype.v = function (x, y, z, nx, ny, nz, u, v, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u || 0, v || 0); c = c || [1, 1, 1]; this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; };
Bag3.prototype.add = function (geo, c, m) { // a three geometry in one colour, moved by a matrix
  var g = geo.clone(); if (m) g.applyMatrix4(m); var p = g.attributes.position, n = g.attributes.normal, k = this.p.length / 3, j; for (j = 0; j < p.count; j++) this.v(p.getX(j), p.getY(j), p.getZ(j), n.getX(j), n.getY(j), n.getZ(j), 0, 0, c);
  if (g.index) for (j = 0; j < g.index.count; j++) this.i.push(k + g.index.getX(j)); else for (j = 0; j < p.count; j++) this.i.push(k + j); g.dispose(); geo.dispose(); return this; };
Bag3.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; };
Q.Bag3 = Bag3;
var mat3 = Q.mat3 = function (x, y, z, rx, ry, rz, sx, sy, sz) { return new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz)); };

// ---------- the shape of a patch: rounded corners, a hem that turns down, soft filling, slow folds
var INS = .02, RAD = .1, FINE = [0, .02, .045, .085, .15, .3, .5, .7, .85, .915, .955, .98, 1], ROUGH = [0, .03, .09, .25, .5, .75, .91, .97, 1];
function setOf(cells) { var S = {}; cells.forEach(function (c) { S[c[0] + ',' + c[1]] = 1; }); return S; }
function inside3(S, cx, cy, fx, fy) { // how far a point of a square lies inside the (rounded) edge of its patch
  var has = function (a, b) { return S[(cx + a) + ',' + (cy + b)]; }, dx = 9, dy = 9, l = !has(-1, 0), r = !has(1, 0), t = !has(0, -1), b = !has(0, 1), d = 9;
  if (l) dx = fx; if (r) dx = Math.min(dx, 1 - fx); if (t) dy = fy; if (b) dy = Math.min(dy, 1 - fy); d = Math.min(dx, dy) - INS;
  [[l, t, fx, fy], [r, t, 1 - fx, fy], [l, b, fx, 1 - fy], [r, b, 1 - fx, 1 - fy]].forEach(function (q, i) { var z = INS + RAD; if (q[0] && q[1]) { if (q[2] < z && q[3] < z) d = Math.min(d, RAD - Math.hypot(z - q[2], z - q[3])); } else if (!q[0] && !q[1] && !has(i % 2 ? 1 : -1, i > 1 ? 1 : -1)) d = Math.min(d, Math.hypot(q[2], q[3]) - INS); });
  return d;
}
function high3(S, cx, cy, fx, fy, seed) {
  var d = inside3(S, cx, cy, fx, fy); if (d <= 0) return -.07 + Math.max(-.05, d); var a = Math.min(1, d / .085), x = cx + fx, y = cy + fy, q = Math.min(fx, 1 - fx), w = Math.min(fy, 1 - fy);
  return .1 * Math.sqrt(1 - (1 - a) * (1 - a)) - .02 * Math.exp(-Math.pow((d - .075) / .03, 2)) + .1 * (1 - Math.exp(-d / .22)) - .014 * (Math.exp(-q * q / .004) + Math.exp(-w * w / .004)) * a + .034 * fold3(x * 1.15, y * 1.15, seed) * Math.min(1, d / .25);
}
Q.high3 = function (S, x, y, seed) { var cx = Math.floor(x), cy = Math.floor(y); if (!S[cx + ',' + cy]) return 0; return high3(S, cx, cy, x - cx, y - cy, seed); };
/* the cloth of some squares, into a bag. o: w h = size of its picture in squares, dx dy = moves it, y = lies at, rough = fewer triangles */
Q.sheet3 = function (bag, cells, seed, o) {
  var S = setOf(cells), L = o.rough ? ROUGH : FINE, n = L.length, e = .008;
  cells.forEach(function (c) { var k = bag.p.length / 3, i, j; for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var fx = L[i], fy = L[j], h = high3(S, c[0], c[1], fx, fy, seed), x0 = Math.max(0, fx - e), x1 = Math.min(1, fx + e), y0 = Math.max(0, fy - e), y1 = Math.min(1, fy + e), nx = -(high3(S, c[0], c[1], x1, fy, seed) - high3(S, c[0], c[1], x0, fy, seed)) / (x1 - x0), nz = -(high3(S, c[0], c[1], fx, y1, seed) - high3(S, c[0], c[1], fx, y0, seed)) / (y1 - y0), l = Math.hypot(nx, 1, nz), x = c[0] + fx, y = c[1] + fy;
      bag.v(x + (o.dx || 0), h + (o.y || 0), y + (o.dy || 0), nx / l, 1 / l, nz / l, x / o.w, 1 - y / o.h); }
    for (j = 0; j < n - 1; j++) for (i = 0; i < n - 1; i++) { var a = k + j * n + i; bag.i.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } });
};

// ---------- the seam: where the stitches of a patch go, in the order of the needle: [x, y, direction]
Q.seam3 = function (cells, inset, step) {
  var out = []; K.loops(cells).forEach(function (L) { var P = L.map(function (v) { return [v.x + (-v.d[1] - v.f[1]) * inset, v.y + (v.d[0] + v.f[0]) * inset]; });
    P.forEach(function (a, i) { var b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (var j = 0; j < n; j++) { var f = (j + .5) / n; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t]); } }); });
  return out;
};

// ---------- pictures: the cloth itself (colour, print, weave) and its relief. list = [{at: squares, o: cloth, turn, x, y}]
Q.paint3 = function (w, h, u, list, base) {
  var c = K.cv(w * u, h * u), b = K.cv(w * u, h * u), g = c.getContext('2d'), r = b.getContext('2d'), clip = function (q, at) { q.beginPath(); at.forEach(function (s) { q.rect(s[0] * u - .5, s[1] * u - .5, u + 1, u + 1); }); q.clip(); };
  if (base) { K.lay(g, c.width, c.height, { c: base, m: 'cotton', u: u }); K.lay(r, c.width, c.height, { c: '#808080', m: 'cotton', u: u }); g.save(); g.scale(u, u);
    for (var i = 0; i <= 9; i++) for (var j = 0; j < 9; j++) for (var k = 0; k < 4; k++) { var a = j + .055 + k * .25; K.stitch(g, a, i, a + .14, i, '#b08a5c', .03); K.stitch(g, i, a, i, a + .14, '#b08a5c', .03); } g.restore();
    g.save(); g.shadowColor = 'rgba(70,40,20,.6)'; g.shadowBlur = u * .16; g.shadowOffsetX = 9999; g.fillStyle = '#000'; list.forEach(function (p) { p.at.forEach(function (s) { g.fillRect(s[0] * u - 9999, s[1] * u, u, u); }); }); g.restore(); }
  list.forEach(function (p) {
    g.save(); clip(g, p.at); K.lay(g, c.width, c.height, Object.assign({}, p.o, { u: u, turn: p.turn }), p.x * u, p.y * u); g.restore();
    r.save(); clip(r, p.at); K.lay(r, c.width, c.height, { c: '#808080', m: p.o.m, u: u, turn: p.turn }, p.x * u, p.y * u); r.scale(u, u); // the thread pulls the cloth down, small puckers run off the seam
    K.loops(p.at).forEach(function (l) { var d = new Path2D(K.ring(l, .08, .05)); [[.1, .2], [.05, .35]].forEach(function (s) { r.lineWidth = s[0]; r.strokeStyle = 'rgba(0,0,0,' + s[1] + ')'; r.stroke(d); }); });
    r.lineCap = 'round'; Q.seam3(p.at, .16, .2).forEach(function (s, n) { var q = .07 + .05 * hash3(n, 3, 1), X = -Math.sin(s[2]), Y = Math.cos(s[2]); r.lineWidth = .05; r.strokeStyle = n % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.18)'; r.beginPath(); r.moveTo(s[0] - X * q, s[1] - Y * q); r.lineTo(s[0] + X * q, s[1] + Y * q); r.stroke(); }); r.restore(); });
  return [c, b];
};
Q.tex3 = function (c, srgb, rep) { var t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
Q.tile3 = function (o, u) { var c = K.cv(u, u); K.lay(c.getContext('2d'), u, u, Object.assign({ u: u }, o)); return c; };

// ---------- things
Q.stitchGeo3 = function () { return new T.SphereGeometry(.5, 5, 3); };   // long side = x
Q.buttonGeo3 = function () { // radius 1, lies on y = 0: a raised rim, a dish, four holes, a cross of thread; the colour comes from the instance, the thread keeps its cream
  var b = new Bag3(), one = [1, 1, 1], pts = [[.0, .2], [.58, .2], [.68, .3], [.82, .36], [.93, .3], [1, .17], [.97, 0]].map(function (p) { return new T.Vector2(p[0], p[1]); }).reverse();
  b.add(new T.LatheGeometry(pts, 20), one); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (h) { b.add(new T.CircleGeometry(.14, 8), [.1, .07, .06], mat3(h[0] * .26, .207, h[1] * .26, -Math.PI / 2)); });
  [Math.PI / 4, -Math.PI / 4].forEach(function (a, i) { b.add(new T.SphereGeometry(.5, 8, 5), [1.2, 2, 10], mat3(0, .22 + i * .03, 0, 0, a, 0, .86, .15, .16)); }); return b.geo();
};
Q.spoolGeo3 = function (thread) { // lies on its side, so it can roll along the tape; axis = z, radius 1
  var b = new Bag3(), wood = col3('#d9a066'), dark = col3('#8a5a34'), th = col3(thread), hi = col3(thread, 1.35), i, ax = Math.PI / 2;
  [-1, 1].forEach(function (s) { b.add(new T.CylinderGeometry(1, 1, .2, 24), wood, mat3(0, 0, s * .98, ax)); b.add(new T.CylinderGeometry(.86, .72, .16, 20), wood, mat3(0, 0, s * .82, s * ax)); b.add(new T.CylinderGeometry(.26, .26, .02, 12), dark, mat3(0, 0, s * 1.085, ax)); });
  for (i = 0; i < 10; i++) b.add(new T.TorusGeometry(.68, .1, 5, 20), i % 2 ? th : hi, mat3(0, 0, -.68 + i * .151, 0, .05)); b.add(new T.CylinderGeometry(.68, .68, 1.5, 16, 1, true), th, mat3(0, 0, 0, ax)); return b.geo();
};
Q.cushionGeo3 = function (c) { // a tomato of cloth, stuffed and tied, with pins in it; radius 1, stands on y = 0
  var b = new Bag3(), g = new T.SphereGeometry(1, 32, 16), p = g.attributes.position, i; for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = 1 - .13 * Math.pow(Math.abs(Math.cos(a * 3)), 14) * Math.hypot(x, z); p.setXYZ(i, x * r, (y * .66 - .16 * Math.exp(-(x * x + z * z) * 9) * (y > 0 ? 1 : 0)) + .64, z * r); } g.computeVertexNormals(); b.add(g, col3(c, 1.1));
  for (i = 0; i < 6; i++) { var t = i * Math.PI / 3; b.add(new T.SphereGeometry(.5, 8, 5), col3('#6d8a3f'), mat3(Math.cos(t) * .27, 1.17, Math.sin(t) * .27, 0, -t, -.22, .62, .09, .26)); }
  [[.55, .2, '#f6e3b0'], [-.4, .5, '#7fb7d6'], [-.35, -.5, '#fdf6e4']].forEach(function (q) { b.add(new T.CylinderGeometry(.03, .03, .6, 5), [.75, .75, .78], mat3(q[0] * 1.1, 1.25, q[1] * 1.1, q[1] * .5, 0, -q[0] * .5)); b.add(new T.SphereGeometry(.12, 10, 8), col3(q[2]), mat3(q[0] * 1.27, 1.56, q[1] * 1.27)); }); return b.geo();
};
Q.pinGeo3 = function () { var b = new Bag3(); b.add(new T.CylinderGeometry(.018, .012, .62, 6), [.8, .8, .84], mat3(0, .05, 0, 0, 0, Math.PI / 2 + .1)); b.add(new T.SphereGeometry(.075, 12, 8), col3('#b9473c', 1.2), mat3(-.33, .09, 0)); return b.geo(); };
Q.needleGeo3 = function () { var b = new Bag3(), m = [.86, .87, .92]; b.add(new T.CylinderGeometry(.028, .003, .95, 8), m, mat3(0, 0, 0, 0, 0, Math.PI / 2)); b.add(new T.SphereGeometry(.5, 8, 6), m, mat3(-.5, 0, 0, 0, 0, 0, .2, .05, .085)); return b.geo(); };   // the point looks along +x
Q.thimbleBag3 = function (b, m) { var s = col3('#aab2bd'), pts = [[1, 0], [1.06, .06], [1, .16], [.93, .3], [.8, 1.25], [.66, 1.55], [.35, 1.68], [0, 1.7]].map(function (p) { return new T.Vector2(p[0], p[1]); }), i, j; b.add(new T.LatheGeometry(pts, 24), s, m); b.add(new T.TorusGeometry(1.01, .08, 6, 28), col3('#e0ae4a'), m.clone().multiply(mat3(0, .12, 0, Math.PI / 2)));
  for (j = 0; j < 4; j++) for (i = 0; i < 14; i++) { var a = (i + j % 2 / 2) / 14 * Math.PI * 2, y = .5 + j * .22, r = .965 - y * .13; b.add(new T.SphereGeometry(.05, 5, 4), col3('#6f7884'), m.clone().multiply(mat3(Math.cos(a) * r, y, Math.sin(a) * r))); } };
Q.scissorsBag3 = function (b, m) { // open a little; the pivot is the middle, 1 = half the length of a blade
  var steel = col3('#c3c9d1'), red = col3('#c4553a'), st = { depth: .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 1, curveSegments: 6 };
  [-1, 1].forEach(function (s) { var k = m.clone().multiply(mat3(0, s > 0 ? .1 : .02, 0, -Math.PI / 2, 0, s * .27)), h = new T.Shape(); h.moveTo(-.09, -.12); h.lineTo(.09, -.12); h.quadraticCurveTo(.15, .9, -.02 * s, 1.75); h.quadraticCurveTo(-.13, .8, -.09, -.12); b.add(new T.ExtrudeGeometry(h, st), steel, k);
    b.add(new T.CylinderGeometry(.075, .09, .62, 10), red, k.clone().multiply(mat3(s * .08, -.4, .03, 0, 0, s * .3))); b.add(new T.TorusGeometry(.33, .085, 8, 26), red, k.clone().multiply(mat3(s * .26, -.98, .03, 0, 0, 0, .86, 1.12, 1))); }); b.add(new T.CylinderGeometry(.1, .1, .08, 14), col3('#e0ae4a'), m.clone().multiply(mat3(0, .22, 0))); };
Q.flowerBag3 = function (b, m, c, n) { for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; b.add(new T.SphereGeometry(.5, 12, 6), col3(c, i % 2 ? 1 : .94), m.clone().multiply(mat3(Math.cos(a) * .52, .09, Math.sin(a) * .52, 0, -a, .16, .82, .17, .6))); } b.add(new T.SphereGeometry(.24, 14, 8), col3('#e9b24a'), m.clone().multiply(mat3(0, .15, 0, 0, 0, 0, 1, .6, 1)));
  [[.9, 2.2], [1.2, 2.75]].forEach(function (l) { b.add(new T.SphereGeometry(.5, 10, 5), col3('#7f9143'), m.clone().multiply(mat3(Math.cos(l[1]) * l[0], .04, Math.sin(l[1]) * l[0], 0, -l[1] - .3, 0, .95, .09, .34))); }); };
// the light of a window with four panes, thrown over the table
Q.window3 = function (X, Y) { var c = K.cv(80, 80), g = c.getContext('2d'), o = K.cv(320, 320), q = o.getContext('2d'); g.fillStyle = '#c3beb6'; g.fillRect(0, 0, 80, 80); g.fillStyle = '#fff'; [[4, X - 2], [X + 2, 76]].forEach(function (a) { [[4, Y - 2], [Y + 2, 76]].forEach(function (b) { g.fillRect(a[0], b[0], a[1] - a[0], b[1] - b[0]); }); }); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 320, 320); return o; };
})();

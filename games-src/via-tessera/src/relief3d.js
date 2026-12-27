/* relief3d: the shapes of the 3D map (?look=3d): the land as raised tesserae, roads, lanes, towns, houses, wagons, ships, trees and fields.
   Only geometry: map units (980 x 600) on the ground, height up. map3d.js puts it on the table. */
(function () { 'use strict';
var T = THREE, CELL = 6, NX = 164, NY = 100, LAND = 7;
var RGB = {}, rgb = function (h) { return RGB[h] || (RGB[h] = (function (c) { return [c.r, c.g, c.b]; })(new T.Color(h))); };
var mul = function (c, f) { return [c[0] * f, c[1] * f, c[2] * f]; };
var rnd = function (i, j, k) { var h = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- a small kit: solids with one colour a face, all in one mesh ----------
function Kit() { this.p = []; this.n = []; this.c = []; this.at(0, 0, 0, 0, 1); }
Kit.prototype = {
  at: function (x, y, h, yaw, s) { this.x = x; this.y = y; this.h = h; this.a = Math.cos(yaw || 0); this.b = Math.sin(yaw || 0); this.s = s || 1; return this; },
  v: function (q) { var s = this.s; this.p.push(this.x + (q[0] * this.a + q[2] * this.b) * s, this.h + q[1] * s, this.y + (q[2] * this.a - q[0] * this.b) * s); },
  tri: function (a, b, c, col) {
    var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; col = typeof col === 'string' ? rgb(col) : col;
    this.v(a); this.v(b); this.v(c); for (var i = 0; i < 3; i++) { this.n.push((n[0] * this.a + n[2] * this.b) / l, n[1] / l, (n[2] * this.a - n[0] * this.b) / l); this.c.push(col[0], col[1], col[2]); }
  },
  quad: function (a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); },
  // a box on the ground plan (x, z), from height y0 up
  box: function (x, y0, z, w, h, d, col, top) {
    var l = x - w / 2, r = x + w / 2, f = z + d / 2, k = z - d / 2, t = y0 + h;
    this.quad([l, y0, f], [r, y0, f], [r, t, f], [l, t, f], col); this.quad([r, y0, f], [r, y0, k], [r, t, k], [r, t, f], col); this.quad([r, y0, k], [l, y0, k], [l, t, k], [r, t, k], col); this.quad([l, y0, k], [l, y0, f], [l, t, f], [l, t, k], col); this.quad([l, t, f], [r, t, f], [r, t, k], [l, t, k], top || col);
  },
  // a gable roof whose front looks at the player
  roof: function (x, y0, z, w, h, d, col, gable) {
    var l = x - w / 2, r = x + w / 2, f = z + d / 2, k = z - d / 2, t = y0 + h;
    this.quad([l, y0, f], [x, t, f], [x, t, k], [l, y0, k], col); this.quad([r, y0, k], [x, t, k], [x, t, f], [r, y0, f], col); this.tri([l, y0, f], [r, y0, f], [x, t, f], gable || col); this.tri([r, y0, k], [l, y0, k], [x, t, k], gable || col);
  },
  // a roof whose long side looks at the player
  long: function (x, y0, z, w, h, d, col, gable) {
    var l = x - w / 2, r = x + w / 2, f = z + d / 2, k = z - d / 2, t = y0 + h;
    this.quad([l, y0, f], [r, y0, f], [r, t, z], [l, t, z], col); this.quad([r, y0, k], [l, y0, k], [l, t, z], [r, t, z], col); this.tri([r, y0, f], [r, y0, k], [r, t, z], gable || col); this.tri([l, y0, k], [l, y0, f], [l, t, z], gable || col);
  },
  // a round thing: radius r0 below, r1 above
  round: function (x, y0, z, r0, r1, h, n, col, top) {
    for (var i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = [x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], B = [x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0], C = [x + Math.cos(b) * r1, y0 + h, z + Math.sin(b) * r1], E = [x + Math.cos(a) * r1, y0 + h, z + Math.sin(a) * r1]; if (h) { if (r1) this.quad(B, A, E, C, col); else this.tri(B, A, E, col); } if (r1) this.tri([x, y0 + h, z], C, E, top || col); }
  },
  // a wheel standing along x
  wheel: function (x, y, z, r, w, col, hub) {
    var n = 10; for (var i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = function (t, q, s) { return [x + Math.cos(t) * q, y + Math.sin(t) * q, z + s]; }; this.quad(P(a, r, w), P(a, r, -w), P(b, r, -w), P(b, r, w), col); this.quad(P(a, r * .66, w), P(a, r, w), P(b, r, w), P(b, r * .66, w), col); this.tri(P(0, 0, w), P(a, r * .66, w), P(b, r * .66, w), i % 2 ? hub : col); }
  },
  geo: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; }
};

// ---------- lines on the map ----------
function bend(g, t) { var u = 1 - t; return { x: u * u * g.A.x + 2 * u * t * g.cx + t * t * g.B.x, y: u * u * g.A.y + 2 * u * t * g.cy + t * t * g.B.y }; }
// points along a line, about `step` units apart
function trail(g, step, t0, t1) {
  t0 = t0 == null ? 0 : t0; t1 = t1 == null ? 1 : t1; var n = 48, all = [], L = 0, out = [], i, q = null;
  for (i = 0; i <= n; i++) { var p = bend(g, t0 + (t1 - t0) * i / n); if (q) L += Math.hypot(p.x - q.x, p.y - q.y); p.l = L; all.push(p); q = p; }
  var m = Math.max(1, Math.round(L / step)), k = 0;
  for (i = 0; i <= m; i++) { var w = L * i / m; while (k < n - 1 && all[k + 1].l < w) k++; var a = all[k], b = all[k + 1], f = b.l > a.l ? (w - a.l) / (b.l - a.l) : 0; out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }); }
  return out;
}
function side(P, i) { var a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / l, (b.x - a.x) / l]; }
function ribbon(k, P, w, h, col, skirt) {
  for (var i = 0; i < P.length - 1; i++) {
    var a = P[i], b = P[i + 1], s = side(P, i), t = side(P, i + 1), ha = typeof h === 'function' ? h(a) : h, hb = typeof h === 'function' ? h(b) : h, c = typeof col === 'function' ? col(i) : col;
    var A = [a.x + s[0] * w, ha, a.y + s[1] * w], B = [a.x - s[0] * w, ha, a.y - s[1] * w], C = [b.x - t[0] * w, hb, b.y - t[1] * w], E = [b.x + t[0] * w, hb, b.y + t[1] * w];
    k.quad(A, E, C, B, c); if (skirt) { k.quad([A[0], -1, A[2]], [E[0], -1, E[2]], E, A, skirt); k.quad([C[0], -1, C[2]], [B[0], -1, B[2]], B, C, skirt); }
  }
}

// ---------- the land ----------
// what is land and which region: read from the finished mosaic itself, so the relief always fits the picture
function Ground(D, GEO, PPOS, LPOS, px, W) {
  var g = this, i, j, SEA = [[156, 196, 210], [195, 221, 228]]; g.sea = new Uint8Array(NX * NY); g.hgt = new Float32Array(NX * NY); g.reg = new Int8Array(NX * NY).fill(-1);
  var isSea = function (x, y) { var r = 0, gg = 0, b = 0, n = 0; for (var a = 3; a < 9; a += 2) for (var c = 3; c < 9; c += 2) { var o = ((y * 12 + c) * W + x * 12 + a) * 4; r += px[o]; gg += px[o + 1]; b += px[o + 2]; n++; } r /= n; gg /= n; b /= n; return SEA.some(function (s) { return Math.abs(r - s[0]) + Math.abs(gg - s[1]) + Math.abs(b - s[2]) < 24; }); };
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var ii = Math.max(2, Math.min(160, i)), jj = Math.max(2, Math.min(97, j)); g.sea[j * NX + i] = isSea(ii, jj) ? 1 : 0; }
  var cs = D.CITIES.filter(function (c) { return c.p; }), pid = {}; D.PROVS.forEach(function (p, n) { pid[p.id] = n; });
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) if (!g.sea[j * NX + i]) { var bd = 95 * 95, x = i * 6 + 3, y = j * 6 + 3; cs.forEach(function (c) { var d = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y); if (d < bd) { bd = d; g.reg[j * NX + i] = pid[c.p]; } }); }
  // how much free ground lies around a point: hills, woods and fields keep clear of everything one reads or taps
  var pts = []; D.CITIES.forEach(function (c) { var cap = isCap(c); pts.push([c.x, c.y, cap ? 40 : 34]); if (cap) pts.push([c.x - 55, c.y, 34], [c.x + 55, c.y, 34]); else if (!c.water) pts.push([c.x - 22, c.y - 28, 24], [c.x + 22, c.y - 28, 24]); var l = LPOS[c.id]; if (l && l.b) for (var u = l.b[0]; u <= l.b[2]; u += 14) pts.push([u, l.y, 15]); });
  D.PROVS.forEach(function (p) { var q = PPOS[p.id], w = plaqueW(p) / 2; for (var u = -w; u <= w; u += 14) pts.push([q.x + u, q.y, 23]); });
  D.ROUTES.forEach(function (r) { var q = GEO[r.id]; pts.push([q.mx, q.my, 27]); trail(q, 12).forEach(function (p) { pts.push([p.x, p.y, 10]); }); });
  g.free = function (x, y) { var m = Math.min(x - 14, y - 14, 966 - x, 586 - y); if (D.M.TRACK || D.M.SEAS) m = Math.min(m, 452 - y); for (var n = 0; n < pts.length && m > 0; n++) { var q = pts[n], d = Math.hypot(q[0] - x, q[1] - y) - q[2]; if (d < m) m = d; } return m; };
  var shore = function (i, j) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { var a = i + d[0], b = j + d[1]; return a >= 0 && b >= 0 && a < NX && b < NY && g.sea[b * NX + a]; }); };
  for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
    var o = j * NX + i, f; if (i < 2 || j < 2 || i > 161 || j > 97) { g.hgt[o] = 9; continue; } if (g.sea[o]) continue;
    g.hgt[o] = shore(i, j) ? 4 : LAND; f = g.free(i * 6 + 3, j * 6 + 3);
    if (f > 7 && g.hgt[o] === LAND) { var hill = Math.min(34, (f - 5) * (g.reg[o] < 0 ? 1.25 : .7)) * (.72 + .28 * Math.sin(i * .9 + 2 * Math.sin(j * .6))); g.hgt[o] += Math.max(0, Math.round(hill / 3.5) * 3.5); }
  }
}
Ground.prototype = {
  at: function (x, y) { return this.hgt[Math.max(0, Math.min(NY - 1, y / 6 | 0)) * NX + Math.max(0, Math.min(NX - 1, x / 6 | 0))]; },
  // every land stone is a raised block; blocks of one height in a row are one face
  geo: function () {
    var g = this, p = [], n = [], c = [], u = [], hue = function (h, r) { return h > 27 ? [1.5, 1.52, 1.6] : h > 17 ? [.82 + r * .1, .78 + r * .1, .76 + r * .1] : h > LAND ? [.9 + r * .08, .9 + r * .08, .84 + r * .08] : [1, 1, 1]; };
    var face = function (q, nn, col, uv) { [0, 1, 2, 0, 2, 3].forEach(function (k) { p.push(q[k][0], q[k][1], q[k][2]); n.push(nn[0], nn[1], nn[2]); c.push(col[0], col[1], col[2]); var a = uv || [q[k][0], q[k][2]]; u.push(a[0] / 980, 1 - a[1] / 600); }); };
    for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) {
      var h = g.hgt[j * NX + i]; if (!h) continue;
      var x = i * 6, y = j * 6, X = Math.min(980, x + 6), m = i, mid = [Math.min(977, x + 3), y + 3];
      if (h <= LAND) { if (!i || g.hgt[j * NX + i - 1] !== h) { while (m + 1 < NX && g.hgt[j * NX + m + 1] === h) m++; var e = Math.min(980, m * 6 + 6); face([[x, h, y + 6], [e, h, y + 6], [e, h, y], [x, h, y]], [0, 1, 0], [1, 1, 1]); } }
      else face([[x, h, y + 6], [X, h, y + 6], [X, h, y], [x, h, y]], [0, 1, 0], hue(h, rnd(i, j, 3)));
      var nb = function (a, b) { return a < 0 || b < 0 || a >= NX || b >= NY ? -12 : g.hgt[b * NX + a]; }, w, k = h > LAND + 1 && h !== 9 ? hue(h, .3).map(function (v) { return v * .86; }) : [.93, .86, .76];
      if ((w = nb(i, j + 1)) < h) face([[x, w, y + 6], [X, w, y + 6], [X, h, y + 6], [x, h, y + 6]], [0, 0, 1], k, mid);
      if ((w = nb(i + 1, j)) < h) face([[X, w, y + 6], [X, w, y], [X, h, y], [X, h, y + 6]], [1, 0, 0], k, mid);
      if ((w = nb(i - 1, j)) < h) face([[x, w, y], [x, w, y + 6], [x, h, y + 6], [x, h, y]], [-1, 0, 0], k, mid);
      if ((w = nb(i, j - 1)) < h && w < 0) face([[X, w, y], [x, w, y], [x, h, y], [X, h, y]], [0, 0, -1], k, mid);
    }
    var o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); o.setAttribute('color', new T.Float32BufferAttribute(c, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return o;
  }
};

// ---------- what never changes in a game: roads, lanes, woods, fields ----------
function scenery(D, GEO, gr, goodOf) {
  var k = new Kit(), river = function (r) { return r.t === 'sea' && (D.M.rivers || r.rv); }, over = function (p) { return Math.max(gr.at(p.x, p.y), .2) + .5; };
  D.ROUTES.forEach(function (r, n) { if (!river(r)) return; ribbon(k, trail(GEO[r.id], 8), 6.5, over, function (i) { return mul(rgb('#6fb0cb'), .95 + .1 * rnd(i, n, 4)); }); });
  D.ROUTES.forEach(function (r, n) {
    var g = GEO[r.id], P = trail(g, 7);
    if (r.t === 'land') { ribbon(k, P, 5, LAND + .7, '#7a4f2d', '#8a6a48'); ribbon(k, P, 3.3, LAND + 1, function (i) { return mul(rgb(i % 2 ? '#f7ebcf' : '#e9d5ab'), .95 + .1 * rnd(i, n, 2)); }); return; }
    P = trail(g, 5); for (var i = 1; i < P.length - 1; i += 2) ribbon(k, [P[i], P[i + 1]], 1.5, function (p) { return over(p) + .5; }, r.pass ? '#a8451f' : '#184a6b');
  });
  D.CITIES.forEach(function (c) { if (c.sea) ribbon(k, [c, VT.CITY[c.sea]], .9, function (p) { return over(p) + .3; }, '#2f6f92'); if (c.water) c.adj.forEach(function (o) { if (c.id > o) return; var q = VT.CITY[o], b = SEABEND[c.id + '-' + o], g = { A: c, B: q, cx: b ? b[0] : (c.x + q.x) / 2, cy: b ? b[1] : (c.y + q.y) / 2 }, P = trail(g, 5); for (var i = 1; i < P.length - 1; i += 2) ribbon(k, [P[i], P[i + 1]], 1.5, function (p) { return over(p) + .5; }, '#184a6b'); }); });
  // free ground: near a town the work of that town, further out woods
  var put = 0;
  for (var y = 20; y < 590; y += 11) for (var x = 18; x < 970; x += 12) {
    var a = x + rnd(x, y, 1) * 8, b = y + rnd(x, y, 2) * 7, h = gr.at(a, b), f = gr.free(a, b); if (h !== LAND && !(h > LAND && h < 15) || f < 1 || put > 330) continue;
    var near = null, bd = 78; D.CITIES.forEach(function (c) { if (!goodOf(c.id)) return; var d = Math.hypot(c.x - a, c.y - b); if (d < bd) { bd = d; near = goodOf(c.id); } });
    if (gr.at(a + 5, b) !== h || gr.at(a - 5, b) !== h) continue;
    put++; k.at(a, b, h, rnd(x, y, 5) * .6 - .3, .9 + rnd(x, y, 6) * .35);
    if (near && h === LAND) work(k, near); else if (rnd(x, y, 7) < .72) tree(k, rnd(x, y, 8));
  }
  k.at(0, 0, 0); return k.geo();
}
function tree(k, r) { k.box(0, 0, 0, 1.2, 3, 1.2, '#6b4a2e'); if (r < .55) { k.round(0, 2, 0, 2.6, 0, 11, 6, '#4f7a45'); } else { k.round(0, 2.5, 0, 2.4, 3.8, 2.4, 6, '#6d9150'); k.round(0, 4.9, 0, 3.8, 1.6, 2.6, 6, '#7da05b', '#8fb068'); } }
function work(k, g) {
  var i, j;
  if (g === 'food') for (i = -1; i < 2; i++) k.box(0, 0, i * 3, 11, 2.2, 2, '#d9a52e', '#f2c94c');
  else if (g === 'wine') for (i = -1; i < 2; i++) { k.box(0, 0, i * 3.2, 11, 2.6, 1.2, '#4f7a3c', '#6c9a4c'); for (j = -1; j < 2; j++) k.box(j * 3.6, 1.2, i * 3.2 + .8, 1.4, 1.3, .8, '#7c2f6b'); }
  else if (g === 'brick') { k.box(-1, 0, 0, 9, 2.4, 5, '#a8451f', '#c4603a'); k.box(-1, 2.4, 0, 6, 2.2, 3.6, '#b95230', '#cf7049'); }
  else if (g === 'tool') { k.round(-2, 0, 0, 4, 1.4, 5, 5, '#77848e', '#93a0aa'); k.round(3, 0, 1.6, 2.6, .8, 3, 5, '#667480', '#8794a0'); }
  else if (g === 'cloth') for (i = 0; i < 2; i++) { k.box(i * 7 - 3.5, 1.3, i * 3 - 1.5, 4.4, 2.8, 2.6, '#fffaf0'); k.box(i * 7 - .8, 2, i * 3 - 1.5, 1.5, 1.7, 1.5, '#3b3027'); k.box(i * 7 - 3.5, 0, i * 3 - 1.5, 3, 1.3, 1.4, '#3b3027'); }
  else tree(k, .3);
}

// ---------- towns ----------
var STONE = ['#f4e8d0', '#ead8b8', '#f8efdd'], TILE = ['#c98560', '#b9744f', '#d49a72'];
function cottage(k, x, z, w, h, r, long) { k.box(x, 0, z, w, h, w * .8, STONE[r % 3]); k[long ? 'long' : 'roof'](x, h, z, w + 1.6, w * .42, w * .8 + 1.6, TILE[r % 3], STONE[(r + 1) % 3]); k.box(x, 0, z + w * .4, w * .24, h * .6, .5, '#6b4a2e'); }
// a town: a paved square with a rim in the colour of its good; more cottages behind it the more houses stand there
function town(k, c, good, n, many) {
  k.at(c.x, c.y, 0); k.round(0, -1, 0, 25, 25, LAND + 1.8, 28, mul(rgb(good), .6), good); k.round(0, LAND + .8, 0, 20.5, 20.5, .7, 28, '#8a7355', '#f3e6c9');
  k.at(c.x, c.y, LAND + 1.4); var r = c.id.length + c.n.charCodeAt(1), S = many ? [[-10, -15], [10, -15], [-19, -4], [19, -5]] : [[0, -20], [-10, -14], [10, -15], [-19, -4], [19, -5]];
  S.slice(0, Math.min(S.length, 2 + n)).forEach(function (p, i) { cottage(k, p[0], p[1], 8 + (r + i) % 3, 7 + (r * i) % 4, r + i, (r + i) % 2); });
}
function capital(k, c) {
  k.at(c.x, c.y, 0); k.round(0, -1, 0, 35, 35, LAND + 2, 32, '#b98a2a', '#e2b44f'); k.round(0, LAND + 1, 0, 30, 30, 1, 32, '#8a7355', '#f7eedb');
  k.at(c.x, c.y, LAND + 2); if (c.sail) { k.box(0, 0, 4, 40, 2, 6, '#8a5a34'); }
  k.box(0, 0, -5, 38, 2, 24, '#d9c7a2', '#efe2c6'); k.box(0, 2, -5, 34, 1.6, 20, '#e4d5b4', '#f6ecd6'); k.box(0, 3.6, -8, 24, 13, 11, '#d8c49b');
  for (var i = 0; i < 6; i++) k.round(-13.5 + i * 5.4, 3.6, 3, 1.5, 1.25, 13, 8, '#fffaf0'); k.box(0, 16.6, -4, 33, 2.4, 18, '#efe0be'); k.roof(0, 19, -4, 35, 8.5, 20, '#b4532c', '#f7ecd2'); k.round(0, 21.5, 6.05, 2.3, 2.3, .01, 10, '#e2b44f');
  [[-22, 8], [22, 8]].forEach(function (p, j) { cottage(k, p[0], p[1], 8, 6, j, 1); }); [[-23, -8], [23, -8]].forEach(function (p) { k.round(p[0], 0, p[1], 2.4, 0, 15, 7, '#4f7a45'); });
}
function fort(k, c) { k.at(c.x, c.y, 0); k.box(0, -1, 0, 42, LAND + 2, 38, '#9a8a72', '#cbbb9d'); k.at(c.x, c.y, LAND); k.box(0, 0, -6, 34, 26, 22, '#6d6152', '#574c3f'); [-15, -5, 5, 15].forEach(function (x) { k.box(x, 26, 3, 6, 5, 4, '#7d7060'); k.box(x, 26, -15, 6, 5, 4, '#7d7060'); }); [-16, 16].forEach(function (x) { k.box(x, 26, -6, 3, 5, 10, '#7d7060'); }); }
function gateway(k, c) { k.at(c.x, c.y, LAND); k.box(-11, 0, 0, 8, 18, 9, '#cbb894', '#e9dabb'); k.box(11, 0, 0, 8, 18, 9, '#cbb894', '#e9dabb'); k.box(0, 14, 0, 16, 7, 8, '#bda982', '#e9dabb'); [-12, -4, 4, 12].forEach(function (x) { k.box(x, 18 + (Math.abs(x) < 6 ? 3 : 0), 0, 4, 3, 8, '#d9c8a4'); }); }
function volcano(k, x, y, n) { k.at(x, y, LAND, 0, .75); var hot = n > 3, c = hot ? '#4a2a22' : '#7a685a'; k.round(0, 0, 0, 27, 15, 13, 11, c); k.round(0, 13, 0, 15, 7, 11, 11, mul(rgb(c), 1.12), hot ? '#ff7a2a' : n > 1 ? '#c25a2c' : '#4a3d35'); if (hot) [-.5, .7, 1.6].forEach(function (a) { var s = Math.sin(a), q = Math.cos(a); k.quad([s * 28, .4, q * 28], [s * 28 + 6 * q, .4, q * 28 - 6 * s], [s * 7.4 + 3 * q, 24.3, q * 7.4 - 3 * s], [s * 7.4, 24.3, q * 7.4], '#ff6a1f'); }); if (n > 1) [[0, 30, 6], [5, 38, 7], [-1, 47, 8]].slice(0, n).forEach(function (p) { k.round(p[0], p[1] - 4, 0, p[2] * .6, p[2], 4, 7, '#8b8178', '#a59b90'); k.round(p[0], p[1], 0, p[2], p[2] * .4, 4, 7, '#a59b90', '#bdb4a9'); }); }

// ---------- the wooden pieces, one shape for every seat ----------
var PIECE = {
  house: function (k, c, d) {
    k.box(0, 0, 0, 25, 1.6, 20, '#fff4dc'); k.box(0, 1.6, 0, 22, 13, 17, d, c); k.box(0, 14.6, 0, 27, 1.4, 21, '#fff4dc'); k.roof(0, 16, 0, 28, 13, 22, c, c); k.box(0, 1.6, 8.6, 6, 9, .6, '#fff4dc'); k.box(-7.4, 6, 8.6, 3.4, 4.4, .6, '#fff4dc'); k.box(7.4, 6, 8.6, 3.4, 4.4, .6, '#fff4dc'); k.box(8, 18, -4, 4, 10, 4, d, '#2b2018');
  },
  cart: function (k, c, d) {   // it drives towards +x: an ox in front, an arched cover in the colour of the seat
    var i, a, b, n = 7, P = function (t, x) { return [x, 9.5 + Math.sin(t) * 12, -Math.cos(t) * 7.6]; };
    k.box(-5, 6.4, 0, 25, 4, 14, d, '#d8b98a'); k.box(-5, 10.4, 0, 26, 1.2, 15.4, '#fff4dc');
    for (i = 0; i < n; i++) { a = i / n * Math.PI; b = (i + 1) / n * Math.PI; k.quad(P(b, -17), P(b, 7), P(a, 7), P(a, -17), c); k.tri([7, 9.5, 0], P(a, 7), P(b, 7), '#fff4dc'); k.tri([-17, 9.5, 0], P(b, -17), P(a, -17), d); }
    for (i = 0; i < n; i++) { a = i / n * Math.PI; b = (i + 1) / n * Math.PI; var U = function (t, x) { var q = P(t, x); return [x, 9.5 + (q[1] - 9.5) * 1.05, q[2] * 1.05]; }; k.quad(U(b, -6.4), U(b, -3.8), U(a, -3.8), U(a, -6.4), '#fff4dc'); }
    [-13, 3].forEach(function (x) { k.wheel(x, 5.6, 7.6, 5.6, 1.1, '#3a2417', '#e8c890'); k.wheel(x, 5.6, -7.6, 5.6, 1.1, '#3a2417', '#e8c890'); });
    k.box(9, 6.6, 0, 8, 1.2, 1.4, '#5a3a22'); k.box(16.5, 4.6, 0, 10, 7, 6, '#f1e3c8', '#fff8ea'); k.box(22.6, 8, 0, 4.4, 4.6, 4.2, '#e2cfac', '#fff8ea'); k.box(23, 12.2, 2.6, 1, 2.6, 1, '#3a2417'); k.box(23, 12.2, -2.6, 1, 2.6, 1, '#3a2417'); [[13, 2], [20, 2], [13, -2], [20, -2]].forEach(function (p) { k.box(p[0], 0, p[1], 1.8, 4.8, 1.8, '#cdb68f'); });
  },
  ship: function (k, c, d) {   // it sails towards +x: a hull with a high stem, one big sail
    var S = [[-18, 13, 2], [-13, 8.6, 6], [-4, 7, 7.4], [6, 7, 6.8], [14, 9.4, 3.6], [20, 15, .4]], i, q;
    for (i = 0; i < 5; i++) { var a = S[i], b = S[i + 1]; for (q = -1; q < 2; q += 2) { var A = [a[0], a[1], a[2] * q], B = [b[0], b[1], b[2] * q], a1 = [a[0], a[1] - 2.6, a[2] * q * .95], b1 = [b[0], b[1] - 2.6, b[2] * q * .95], a2 = [a[0] * .86, -.5, a[2] * .5 * q], b2 = [b[0] * .86, -.5, b[2] * .5 * q]; if (q > 0) { k.quad(a1, b1, B, A, '#fff4dc'); k.quad(a2, b2, b1, a1, d); } else { k.quad(b1, a1, A, B, '#fff4dc'); k.quad(b2, a2, a1, b1, d); } } k.quad([a[0], a[1] - 2.2, a[2]], [b[0], b[1] - 2.2, b[2]], [b[0], b[1] - 2.2, -b[2]], [a[0], a[1] - 2.2, -a[2]], '#c79a63'); }
    // mast and sail lean away from the player: seen from above the sail keeps its full height
    var tip = function (x, h) { return [x, 6 + h, 2 - h * .5]; }; k.quad(tip(-2, 0), tip(0, 0), tip(0, 35), tip(-2, 35), '#5a3a22');
    var X = function (u, v) { var q = tip(-1 + (u - .5) * (31 - v * 7), 6 + v * 23 + (1 - v) * 3 * Math.pow(2 * u - 1, 2)); q[2] += Math.sin(v * Math.PI) * 4 + 1; return q; }; for (i = 0; i < 5; i++) for (q = 0; q < 4; q++) k.quad(X(i / 5, q / 4), X((i + 1) / 5, q / 4), X((i + 1) / 5, (q + 1) / 4), X(i / 5, (q + 1) / 4), i === 2 ? '#fff4dc' : c);
    var Y = [X(-.03, 1), X(1.03, 1)]; k.quad(Y[0], Y[1], [Y[1][0], Y[1][1] + 1.6, Y[1][2] - 1], [Y[0][0], Y[0][1] + 1.6, Y[0][2] - 1], '#5a3a22'); k.tri(tip(0, 30.5), tip(9, 32.5), tip(0, 34.5), c);
  }
};
function piece(kind, c, d) { var k = new Kit(); PIECE[kind](k, c, d); return k.geo(); }
window.RELIEF = { Kit: Kit, Ground: Ground, scenery: scenery, trail: trail, bend: bend, ribbon: ribbon, town: town, capital: capital, fort: fort, gateway: gateway, volcano: volcano, piece: piece, LAND: LAND, NX: NX, NY: NY, rnd: rnd };
})();

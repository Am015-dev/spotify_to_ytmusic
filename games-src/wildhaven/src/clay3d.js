/* Wildhaven in 3D, part 1: the clay (global WH3): small shapes in the flat warm colours of the picture book, joined into one mesh each, and from
   them everything that stands on the zoo map: ground, rock, trees, fences, kiosks, pavilions, houses, the special buildings of the sponsors.
   One unit = one unit of the drawn map (render.js); x to the right, z towards the player, y up. Drawing only: nothing here knows a rule. */
var WH3 = (function (T) { 'use strict';
  T.ColorManagement.enabled = false;   // a colour on the model is the colour of the drawing
  var unit = {}, HR = 23, HH = HR * Math.sqrt(3), DEG = Math.PI / 180;
  function solid(k) {
    if (unit[k]) return unit[k]; var g, m = k.split('_'), n = +m[1] || 10;
    if (m[0] === 'box') { g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); }
    else if (m[0] === 'cyl') { g = new T.CylinderGeometry(m[2] == null ? 1 : +m[2], 1, 1, n); g.translate(0, .5, 0); }
    else if (m[0] === 'ball') g = new T.SphereGeometry(1, n, Math.max(5, Math.round(n * .7)));
    else if (m[0] === 'dome') g = new T.SphereGeometry(1, n, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    else g = new T.IcosahedronGeometry(1, 1);
    if (g.index) g = g.toNonIndexed(); return (unit[k] = g);
  }
  function rand(n) { n = (n * 7919 + 13) % 2147483647 || 1; return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function tone(c, k) { var x = new T.Color(c); return k < 0 ? x.lerp(new T.Color('#4b2450'), -k) : x.lerp(new T.Color('#ffffff'), k); }
  function hexes(I, cells) { return cells.map(function (k) { var c = I.cells[k]; return { k: k, x: HR + c.c * (HR * 1.5), z: (c.c & 1 ? HH / 2 : HH) + c.r * HH }; }); }   // the very sums of render.js: ties in the order of the spaces fall the same way
  // the outlines of a group of spaces: closed rings of corners, the inside always on the same hand
  function rings3(cs) {
    var ed = {}, out = [], key = function (p) { return Math.round(p[0] + .25) + '/' + Math.round(p[1] + .25); };
    cs.forEach(function (c) { for (var i = 0; i < 6; i++) { var a = [c.x + HR * Math.cos(60 * i * DEG), c.z + HR * Math.sin(60 * i * DEG)], b = [c.x + HR * Math.cos(60 * (i + 1) * DEG), c.z + HR * Math.sin(60 * (i + 1) * DEG)], back = key(b) + '|' + key(a); if (ed[back]) delete ed[back]; else ed[key(a) + '|' + key(b)] = [a, b]; } });
    var from = {}; Object.keys(ed).forEach(function (k) { from[k.split('|')[0]] = k; });
    Object.keys(ed).forEach(function (k) { if (!ed[k]) return; var ring = [], at = k; while (at && ed[at]) { ring.push(ed[at][0]); var nx = at.split('|')[1]; ed[at] = null; at = from[nx]; } out.push(ring); });
    return out;
  }
  function inset(ring, d) {
    var n = ring.length; return ring.map(function (p, i) { var a = ring[(i + n - 1) % n], b = ring[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      var n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], q = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * q, p[1] + (n1[1] + n2[1]) * q]; });
  }
  function areaOf(ring) { var s = 0; ring.forEach(function (p, i) { var q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s / 2; }

  function Clay() { this.p = []; this.n = []; this.c = []; this.m = new T.Matrix4(); }
  var M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), V2 = new T.Vector3(), NM = new T.Matrix3(), COL = new T.Color(), UP = new T.Vector3(0, 1, 0);
  Clay.prototype = {
    at: function (x, y, z, ry, k) { this.m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(k || 1, k || 1, k || 1)); return this; },
    put: function (g, col, wob) {   // g placed by M inside m
      M.premultiply(this.m); NM.getNormalMatrix(M); COL.set(col); var a = g.attributes.position.array, b = g.attributes.normal.array;
      for (var i = 0; i < a.length; i += 3) { V.set(a[i], a[i + 1], a[i + 2]); if (wob) V.multiplyScalar(1 + wob * Math.sin(a[i] * 5.1 + a[i + 1] * 7.3 + a[i + 2] * 9.7 + wob * 99)); V.applyMatrix4(M); this.p.push(V.x, V.y, V.z); V.set(b[i], b[i + 1], b[i + 2]).applyMatrix3(NM).normalize(); this.n.push(V.x, V.y, V.z); this.c.push(COL.r, COL.g, COL.b); }
      if (wob) { var P = this.p, N = this.n; for (var j = P.length - a.length; j < P.length; j += 9) { V.set(P[j + 3] - P[j], P[j + 4] - P[j + 1], P[j + 5] - P[j + 2]); V2.set(P[j + 6] - P[j], P[j + 7] - P[j + 1], P[j + 8] - P[j + 2]); V.cross(V2).normalize(); for (var q = 0; q < 9; q += 3) { N[j + q] = V.x; N[j + q + 1] = V.y; N[j + q + 2] = V.z; } } }
      return this; },
    set: function (x, y, z, sx, sy, sz, ry, rx, rz) { M.compose(V.set(x, y, z), Q.setFromEuler(EU.set(rx || 0, ry || 0, rz || 0)), V2.set(sx, sy, sz)); },
    box: function (x, y, z, w, h, d, col, ry, rx, rz) { this.set(x, y, z, w, h, d, ry, rx, rz); return this.put(solid('box'), col); },
    cyl: function (x, y, z, r, h, col, top, n) { this.set(x, y, z, r, h, r); return this.put(solid('cyl_' + (n || 10) + '_' + (top == null ? 1 : top)), col); },
    ball: function (x, y, z, r, col, ry, rz, n) { this.set(x, y, z, r, ry || r, rz || r); return this.put(solid('ball_' + (n || 10)), col); },
    dome: function (x, y, z, r, h, col, n) { this.set(x, y, z, r, h, r); return this.put(solid('dome_' + (n || 12)), col); },
    stone: function (x, y, z, r, h, col, ry) { this.set(x, y, z, r, h, r * .82, ry); return this.put(solid('ico'), col, .09); },
    beam: function (a, b, r, col, n) { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); var l = V.length(); Q.setFromUnitVectors(UP, V.normalize()); M.compose(V2.set(a[0], a[1], a[2]), Q, V.set(r, l, r)); return this.put(solid('cyl_' + (n || 5) + '_1'), col); },
    tri: function (a, b, c, col) { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); V2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); V.cross(V2).normalize(); var s = this; COL.set(col); NM.getNormalMatrix(this.m); var N = V.clone().applyMatrix3(NM).normalize(); [a, b, c].forEach(function (q) { V2.set(q[0], q[1], q[2]).applyMatrix4(s.m); s.p.push(V2.x, V2.y, V2.z); s.n.push(N.x, N.y, N.z); s.c.push(COL.r, COL.g, COL.b); }); return this; },
    quad: function (a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); },
    // a flat piece of ground with the outline of a ring: walls, one soft edge, the top; holes = rings cut out of it
    slab: function (ring, y0, y1, top, side, ch, holes) {
      var s = this, r1 = ch ? inset(ring, ch) : ring, n = ring.length;
      var wall = function (r, a, b, ra) { r.forEach(function (p, i) { var q = r[(i + 1) % r.length], p2 = (ra || r)[i], q2 = (ra || r)[(i + 1) % r.length]; s.quad([p[0], a, p[1]], [p2[0], b, p2[1]], [q2[0], b, q2[1]], [q[0], a, q[1]], side); }); };
      wall(ring, y0, y1 - (ch || 0)); if (ch) { var sd = side; side = tone(top, .22); wall(ring, y1 - ch, y1, r1); side = sd; }
      (holes || []).forEach(function (h) { wall(h.slice().reverse(), y0, y1); });
      var v2 = function (p) { return new T.Vector2(p[0], p[1]); }, all = r1.concat.apply(r1, holes || []);
      T.ShapeUtils.triangulateShape(r1.map(v2), (holes || []).map(function (h) { return h.map(v2); })).forEach(function (f) { var a = all[f[0]], b = all[f[1]], c = all[f[2]], w = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (w > 0) { var t = b; b = c; c = t; } s.tri([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], top); });
      return s; },
    // a ribbon along a ring, flat on the ground
    ribbon: function (ring, w, y, col) { var o = inset(ring, w), s = this; ring.forEach(function (p, i) { var j = (i + 1) % ring.length; s.quad([p[0], y, p[1]], [o[i][0], y, o[i][1]], [o[j][0], y, o[j][1]], [ring[j][0], y, ring[j][1]], col); }); return s; },
    geo: function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; },
    // ---- things made of these
    tree: function (x, y, z, k, c) { c = c || '#7fb85f'; return this.cyl(x, y, z, 1.5 * k, 8 * k, '#9a6f4c', .8, 6).ball(x, y + 12 * k, z, 6.6 * k, c).ball(x - 3.6 * k, y + 9.5 * k, z + 1.6 * k, 4.4 * k, tone(c, .12)).ball(x + 3.8 * k, y + 9.6 * k, z + 1 * k, 4 * k, c); },
    pine: function (x, y, z, k, c) { c = c || '#4f9468'; return this.cyl(x, y, z, 1.2 * k, 4 * k, '#8a6244', 1, 6).cyl(x, y + 3 * k, z, 6 * k, 8 * k, c, 0, 8).cyl(x, y + 7.5 * k, z, 4.6 * k, 7 * k, tone(c, .1), 0, 8).cyl(x, y + 12 * k, z, 3.2 * k, 6 * k, tone(c, .2), 0, 8); },
    palm: function (x, y, z, k) { this.beam([x, y, z], [x + 1.6 * k, y + 12 * k, z], .9 * k, '#b08558'); for (var i = 0; i < 6; i++) { var a = i * 1.047 + .3, cx = x + 1.6 * k, X = Math.cos(a), Z = Math.sin(a), t = y + 12.4 * k; this.quad([cx, t, z], [cx + X * 4 * k - Z * 1.5 * k, t + 1.6 * k, z + Z * 4 * k + X * 1.5 * k], [cx + X * 8.4 * k, t - 2 * k, z + Z * 8.4 * k], [cx + X * 4 * k + Z * 1.5 * k, t + 1.6 * k, z + Z * 4 * k - X * 1.5 * k], i % 2 ? '#6fae5a' : '#83c26b'); } return this; },
    bush: function (x, y, z, r, c) { return this.ball(x, y + r * .5, z, r, c || '#6fa552', r * .85, 0, 8); },
    tuft: function (x, y, z, c) { for (var i = -1; i < 2; i++) this.tri([x + i * 1.1 - .55, y, z], [x + i * 1.1 + .55, y, z], [x + i * 2.1, y + 3.4 - Math.abs(i), z - .6], c); return this; },
    flower: function (x, y, z, c) { return this.cyl(x, y, z, .25, 1.6, '#6fa552', 1, 4).ball(x, y + 1.8, z, 1.05, c, .7, 0, 6).ball(x, y + 2.3, z, .5, '#f7c63c', 0, 0, 5); },
    pool: function (x, y, z, rx, rz, c) { this.set(x, y, z, rx + 1.4, .5, rz + 1.4); this.put(solid('cyl_18_1'), '#e6cd93'); this.set(x, y + .12, z, rx, .5, rz); return this.put(solid('cyl_18_1'), c || '#86cbe8'); },
    fence: function (ring, y, post, rail, h, gap) { var s = this; ring.forEach(function (p, i) { var q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), n = Math.max(2, Math.round(l / (gap || 5))), a = Math.atan2(-dz, dx);
      for (var j = 0; j < n; j++) s.box(p[0] + dx * j / n, y, p[1] + dz * j / n, 1.5, h, 1.5, post, a);
      [.36, .76].forEach(function (t) { s.box((p[0] + q[0]) / 2, y + h * t - .5, (p[1] + q[1]) / 2, l, 1.15, .8, rail, a); }); }); return s; },
    // a house with a roof of four slopes: walls w x d, roof h2 over walls h
    house: function (x, y, z, w, h, d, wall, roof, h2, door) { var X = w / 2 + 1.6, Z = d / 2 + 1.6, t = y + h + h2, rx = Math.max(0, w / 2 - d * .34), a = [x - X, y + h, z - Z], b = [x + X, y + h, z - Z], c = [x + X, y + h, z + Z], e = [x - X, y + h, z + Z], f = [x - rx, t, z], g = [x + rx, t, z], dk = tone(roof, -.1);
      this.box(x, y, z, w, h, d, wall).quad(e, c, g, f, roof).quad(b, a, f, g, dk).tri(a, e, f, dk).tri(c, b, g, dk).quad(a, b, c, e, tone(roof, -.3));
      if (door !== 0) this.box(x + (door || 0), y, z + d / 2, w * .2, h * .66, .7, '#a5785a'); return this; },
    awning: function (x, y, z, w, d, c) { for (var i = 0; i < 5; i++) { var a = x - w / 2 + w * i / 5, b = a + w / 5, k = i % 2 ? '#fffaf0' : c; this.quad([a, y, z + d], [b, y, z + d], [b, y + 4.4, z - d * .2], [a, y + 4.4, z - d * .2], k).quad([a, y - 2, z + d], [b, y - 2, z + d], [b, y, z + d], [a, y, z + d], k).quad([b, y, z - d], [a, y, z - d], [a, y + 4.4, z - d * .2], [b, y + 4.4, z - d * .2], tone(k, -.1)); } return this; }
  };
  return { T: T, Clay: Clay, HR: HR, rand: rand, tone: tone, hexes: hexes, rings: rings3, inset: inset, area: areaOf };
})(THREE);

/* What stands on the spaces of one building. c = clay for the solid parts, g = clay for glass, s = list of drawn figures [stem, x, y, z, height, flip].
   cs = its spaces, the most central first (as in render.js); free = the spaces without the main picture */
WH3.model = function (type, I, cells, o) { 'use strict';
  var C = WH3.Clay, tone = WH3.tone, c = new C(), g = new C(), s = [], cs = WH3.hexes(I, cells), enc = /^enc/.test(type), W = '#fffaf0', x = 0, z = 0, r = WH3.rand((cs[0].x * 7 + cs[0].z * 3) | 0);
  cs.forEach(function (q) { x += q.x; z += q.z; }); x /= cs.length; z /= cs.length;   // summed as in render.js, so an animal stands on the same space in both looks
  cs.sort(function (a, b) { return Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z) || a.k.localeCompare(b.k); });
  var GR = { earth: ['#cbe39b', '#a5c974'], wet: ['#b9e0a4', '#86b86c'], gravel: ['#e3dad2', '#b4a79f'], sand: ['#fbe3b0', '#cdb070'], straw: ['#fbe08f', '#c9a54c'], net: ['#cdebc0', '#93c07f'], paving: ['#fbeccb', '#ecd3a2'], ice: ['#e4f1f8', '#bcd9e8'], rubble: ['#d3c8c4', '#b5a9b1'] };
  var alias = { s281: 's652', s271: 's246', s274: 's652', s278: 's247', s279: 's256', s250w: 's250' }[type] || type, KIND = { reptile: 'sand', aviary: 'net', petting: 'straw', kiosk: 'paving', pavilion: 'paving', tank2: 'wet', tank5: 'wet', s243: 'sand', s244: 'ice', s245: 'paving', s246: 'net', s247: 'gravel', s248: 'net', s249: 'net', s250: 'sand', s251: 'ice', s252: 'sand', s253: 'straw', s254: 'paving', s255: 'sand', s256: 'paving', s257: 'paving', s603: 'paving', s652: 'paving' };
  var near = function (t) { return cells.some(function (k) { return I.nb[k].some(function (n) { return WH.MAP.isT(I.cells[n].t, t); }); }); }, kind = o.blocked ? 'rubble' : KIND[alias] || (near('W') ? 'wet' : near('R') ? 'gravel' : 'earth'), ground = GR[kind], Y = 2.6;
  var ring = WH3.rings(cs)[0], edge = WH3.inset(ring, 1.7);
  c.slab(edge, -.5, Y, ground[0], tone(ground[1], .05), .7);
  if (o.blocked) { cs.forEach(function (q) { c.stone(q.x - 5, Y + 1.5, q.z + 2, 7, 5, '#a99ca6', r() * 6).stone(q.x + 6, Y + 1, q.z - 3, 6, 6, '#c4b9c0', r() * 6).stone(q.x + 3, Y, q.z + 8, 4, 3, '#b5a9b1', r() * 6); }); return { c: c, g: g, s: s, cs: cs, y: Y, ring: ring }; }
  var openWork = /^(kiosk|pavilion|s254|s255|s256|s257|s246|s603|s652|s245)$/.test(alias);
  if (openWork) c.ribbon(WH3.inset(ring, .4), 3, Y + .15, '#e8a06c'), c.ribbon(WH3.inset(ring, 3.4), 1.2, Y + .15, '#fff3dc'), edge = WH3.inset(ring, 6.4), edge.forEach(function (p, i) { if (i % 2 && alias !== 's246') c.bush(p[0], Y, p[1], 1.7, '#6fa552'); });
  else if (enc) c.fence(WH3.inset(ring, 3), Y, '#b9824f', '#d9a468', 6.6);
  else c.fence(WH3.inset(ring, 3), Y, '#fff6e6', '#f3dcb8', 5.6);
  var sp = function (stem, X, y, Zz, h, flip) { s.push([stem, X, y, Zz, h, flip ? 1 : 0]); };
  var grow = function (q, n) {   // what a bare space of a pen is lived in with: a tree, a log, a pond (the same three as on the flat map)
    if (kind === 'ice') { c.stone(q.x, Y + 1, q.z, 9, 5, '#dcf0f8', n).stone(q.x + 7, Y, q.z + 4, 5, 4, '#ffffff', n); return; }
    if (kind === 'sand') { c.cyl(q.x + 2, Y, q.z - 3, 1.9, 11, '#76b070', .8, 8).ball(q.x + 2, Y + 11, q.z - 3, 1.7, '#76b070').beam([q.x + 2, Y + 5, q.z - 3], [q.x + 6, Y + 6, q.z - 3], 1.1, '#76b070').beam([q.x + 6, Y + 6, q.z - 3], [q.x + 6, Y + 9.5, q.z - 3], 1.1, '#76b070').stone(q.x - 6, Y + 1, q.z + 3, 5, 3.6, '#d9b98a', n); return; }
    if (n % 3 === 0) c.tree(q.x, Y, q.z - 1, 1.05, '#7fb85f'); else if (n % 3 === 1) { c.beam([q.x - 10, Y + 2.4, q.z + 1], [q.x + 9, Y + 2.4, q.z + 3], 2.6, '#b97f52', 9).cyl(q.x + 9.2, Y + 2.4, q.z + 3, .1, .1, '#f0d3a8').ball(q.x + 9.1, Y + 2.4, q.z + 3.05, .7, '#f0d3a8', 2.1, 2.1).bush(q.x - 6, Y, q.z - 7, 3.4); }
    else c.pool(q.x, Y, q.z + 1, 10, 6.4).tuft(q.x - 10, Y, q.z - 3, '#6fa552').tuft(q.x + 9, Y, q.z + 6, '#6fa552'); };
  if (enc) cs.forEach(function (q) { for (var i = 0; i < 3; i++) { var a = r() * 6.28, d = 8 + r() * 7; c.tuft(q.x + Math.cos(a) * d, Y, q.z + Math.sin(a) * d * .8, ground[1]); } });
  var an = o.an || [], slots = cs.slice(), q = cs[0], X = q.x, Z = q.z, main = !enc && an.length < cs.length;
  if (main && !enc) {
    slots.shift(); var K = 1.16; c.at(X, Y, Z, 0, K); g.at(X, Y, Z, 0, K);
    if (alias === 'kiosk') { c.box(0, 0, 0, 19, 7.6, 11, '#fbeed6').box(0, 7.6, -4.6, 19, 6, 1.6, '#fbeed6').box(0, 7.6, -3, 15, 5, .8, '#8a5f45').box(0, 7.2, 5, 21, 1.3, 4, '#c99a6c').box(-9, 7.6, 4.6, 1.3, 7, 1.3, W).box(9, 7.6, 4.6, 1.3, 7, 1.3, W).ball(-4, 10.6, 5.4, 1.9, '#ee7a9c').cyl(-4, 8.5, 5.4, .3, 2, '#f0c078', 4, 7).ball(3, 10, 5.4, 2, '#7cc96a').awning(0, 14.6, 0, 23, 8, '#e2684c'); }
    else if (alias === 'pavilion') {   // a small bandstand at the back of its space, benches in front: the frame and the paving stay in sight
      c.cyl(0, 0, -2, 10, 1.4, '#e3cba4', 1, 16); for (var i = 0; i < 6; i++) c.cyl(Math.cos(i * 1.047 + .52) * 8, 1.4, Math.sin(i * 1.047 + .52) * 8 - 2, .9, 6.6, W, 1, 8);
      for (i = 0; i < 12; i++) { var a0 = i * .5236, a1 = a0 + .5236, w = i % 2 ? '#fff3cf' : '#3f9f66', p = function (a, R, y) { return [Math.cos(a) * R, y, Math.sin(a) * R - 2]; }; c.quad(p(a1, 10.4, 7.6), p(a0, 10.4, 7.6), p(a0, 6, 11.6), p(a1, 6, 11.6), w).tri(p(a1, 6, 11.6), p(a0, 6, 11.6), [0, 13.4, -2], w); }
      c.cyl(0, 7.2, -2, 10.4, .5, '#3a8a58', 1, 12).cyl(0, 13, -2, .5, 2.2, '#a5785a').ball(0, 15.6, -2, 1.3, '#f7c23c'); [-7, 7].forEach(function (d) { c.box(d, 0, 10.4, 7, 2, 2.6, '#c98a5c').box(d, 2, 11.8, 7, 2, .7, '#a5785a'); }); }
    else if (alias === 'petting') {   // the red barn: red walls, red roof, white boards, larger than every stall
      c.at(X, Y, Z - 2, 0, 1.36); c.house(0, 0, -2, 19, 9.5, 12, '#d8432f', '#e8604a', 6, 0).box(0, 15.2, -2, 12.4, 1, 1.3, W); [-1, 1].forEach(function (d) { c.box(d * 9.3, 0, 4.2, 1.3, 9.5, .6, W); }); c.box(0, 8.8, 4.3, 19.6, 1.2, .7, W)
        .box(0, 0, 4.3, 9, 7.6, .6, W).box(0, .6, 4.7, 7.6, 6.4, .4, '#b8331f').box(-3.4, .7, 5, 1.1, 9, .3, W, 0, 0, -.86).box(3.4, .7, 5, 1.1, 9, .3, W, 0, 0, .86).cyl(12.4, 0, -4, 2.7, 13, '#e6e1dc').dome(12.4, 13, -4, 2.9, 2.8, '#e8604a').box(-10.6, 0, 6.4, 5, 3, 3.6, '#f0c75c', .3); }
    else if (alias === 'reptile') { c.cyl(0, 0, 0, 17, 1.6, '#e3cba4', 1, 18).palm(-6, 1, -1, 1).palm(5, 1, -4, .9).ball(4, 3, 4, 4.4, '#6fae5a', 3.6).ball(-5, 3, 6, 3.6, '#8fcb74', 3).cyl(0, 15.6, 0, 3, 1.4, W, .7, 10); g.dome(0, 1.6, 0, 16, 15, '#bfe6e3', 18); for (i = 0; i < 8; i++) rib(c, i * .785, 16.2, 15.2, 1.6, .45, W); hoop(c, 16.2, 1.8, .6, W); hoop(c, 13.9, 9.2, .4, W); }
    else if (alias === 'aviary') { c.cyl(0, 0, 0, 18, 1.4, '#c98a5c', 1, 18).tree(3, 1, -3, 1.25).beam([-10, 8, 4], [4, 10, -2], .8, '#a5785a'); sp('c-508', -5, 10, 4, 12); sp('c-513', 9, 2, 8, 9, 1); for (i = 0; i < 12; i++) { var A = i * .5236; c.beam([Math.cos(A) * 17, 1, Math.sin(A) * 17], [Math.cos(A) * 17, 11, Math.sin(A) * 17], .5, '#d9a24c'); rib(c, A, 17, 13, 11, .45, '#d9a24c'); } hoop(c, 17, 11, .6, '#d9a24c'); hoop(c, 17, 5.6, .4, '#d9a24c'); c.ball(0, 25, 0, 2, '#e2684c'); }
    else if (/^(tank|s245)/.test(alias)) { var big = alias !== 'tank2', w2 = big ? 30 : 22, h = big ? 17 : 12; c.box(0, 0, 0, w2 + 3, 2, 15, '#8a9ac0').box(0, 2, -6, w2, h, 1.4, '#b9e6f1').box(0, 2, -4, w2 - 1, 1.4, 9, '#f0dcae').box(0, h + 2, 0, w2 + 3, 1.8, 15, '#8a9ac0'); [-1, 1].forEach(function (d) { c.box(d * (w2 / 2 + .6), 2, 0, 1.4, h, 14, '#8a9ac0'); }); g.box(0, 2, 0, w2, h, 11, '#8fd9ea'); for (i = 0; i < 3; i++) c.beam([w2 * .3 - i * 5, 3, -3 + i], [w2 * .3 - i * 5 + 1.4, 8 + i * 2, -3 + i], .7, '#5fae74'); sp('c-fish', -w2 * .22, 6, 1, 6.4); if (big) { sp('c-fish', w2 * .2, 11, 2, 4.6, 1); c.awning(0, h + 3.4, 1, w2 + 2, 7, '#4a90c2'); } }
    else if (alias === 's243') { c.stone(0, 0, 0, 15, 11, '#dca86c', 1).ball(-7, 4.6, 9.4, 2.6, '#8a5a40', 3).ball(6, 4, 9.8, 2.4, '#8a5a40', 2.6); sp('c-meerkat', -5, 8, 6, 14); sp('c-meerkat', 6, 9, 5, 16, 1); }
    else if (alias === 's244') { c.pool(0, 0, 2, 15, 10, '#8fd4e6').stone(-3, 1, -3, 9, 5, '#ffffff', 2).stone(8, 1, 1, 6, 3.6, '#dcf0f8', 1); sp('c-penguin', -4, 5, 2, 17); sp('c-penguin', 8, 3, 6, 12, 1); }
    else if (alias === 's246') { c.house(0, 0, -2, 15, 9, 10, '#fbeed6', '#dd5a44', 5, 3); }
    else if (alias === 's247') { c.stone(-4, 1, -2, 12, 13, '#c9a08a', 1).stone(8, 1, 2, 8, 8, '#d8b39c', 3); sp('c-457', -2, 11, 5, 20); }
    else if (alias === 's248') { c.tree(0, 0, -3, 1.6, '#8fcb74').beam([-9, 9, 0], [9, 11, 0], .8, '#9a6f4c'); sp('c-467', -5, 9, 1.4, 11); }
    else if (alias === 's249') { c.cyl(0, 0, 0, 2.4, 9, '#a5785a', 1, 8).house(0, 9, 0, 15, 10, 11, '#d9a86c', '#8a5f45', 7, 0).ball(0, 14, 5.4, 4.2, '#5b3f38', 4.2, .8); sp('c-513', 0, 10, 7, 9.5); c.tree(-13, 0, -5, .9); }
    else if (alias === 's250') { c.pool(0, 0, 0, 16, 11).palm(-12, 0, -8, 1.1).stone(11, 1, -8, 5, 5, '#c4b9c0', 1); sp('c-seaturtle', 0, .8, 3, 14); }
    else if (alias === 's251') { c.stone(-3, 1, -4, 13, 11, '#dcf0f8', 1).stone(9, 1, -2, 7, 8, '#ffffff', 2); sp('c-polar', 0, 0, 9, 20); }
    else if (alias === 's252') { c.stone(-7, 1, -4, 9, 9, '#c9a08a', 1).tuft(9, 0, -3, '#c9a54c'); sp('c-hyena', 2, 0, 7, 21); }
    else if (alias === 's253') { c.house(0, 0, -5, 20, 11, 10, '#c98a5c', '#5f9f6a', 7, 0).box(0, 0, .2, 12, 8.6, .5, '#6b4a40'); sp('c-okapi', 2, 0, 8, 20); }
    else if (alias === 's254') { c.house(0, 0, -1, 22, 10, 12, '#ffe3a8', '#e2684c', 7, 0).box(0, 14, -1, 5, 7, 5, '#ffe3a8').cyl(0, 21, -1, 4.4, 5, '#e2684c', 0, 4).ball(0, 17.4, 1.6, 1.5, '#f7c23c'); [-7, 7].forEach(function (d) { c.box(d, 3.6, 5.1, 4, 4, .4, '#8fd9ea'); }); }
    else if (alias === 's255') { [-10, 10].forEach(function (d) { c.box(d, 0, 0, 2, 17, 2, '#a5785a'); }); c.box(0, 16, 0, 24, 2, 2.4, '#c99a6c'); for (i = -2; i < 3; i++) c.beam([i * 3.6, 0, 1.6], [i * 3.6, 16, 0], .45, '#e9b96c'); for (i = 1; i < 5; i++) c.beam([-9, i * 3.3, 1.2 - i * .2], [9, i * 3.3, 1.2 - i * .2], .4, '#e9b96c'); }
    else if (alias === 's256') { c.pool(-3, 0, 3, 13, 8).box(9, 0, -7, 1.4, 14, 1.4, '#f2a63c').box(14, 0, -7, 1.4, 14, 1.4, '#f2a63c').box(11.5, 13.4, -7, 9, 1.4, 5, '#f2a63c'); [[11, 14.6, -5], [6, 9, -2], [1, 4.4, 0], [-4, 2, 2]].reduce(function (a, b) { c.beam(a, b, 1.9, '#4ab0d9', 8); return b; }); }
    else if (alias === 's257') { [-11, 11].forEach(function (d) { c.box(d, 0, 0, 5, 15, 5, '#f3dcb0').box(d, 15, 0, 7, 2, 7, '#e2684c').cyl(d, 17, 0, 4, 5, '#5f9f6a', 0, 4); }); c.beam([-9, 15, 0], [0, 20, 0], 1.5, '#b98558').beam([0, 20, 0], [9, 15, 0], 1.5, '#b98558').ball(0, 18.6, 1, 4, W, 4, 1.2); }
    else if (alias === 's603') { [-7, 0, 7].forEach(function (d) { for (i = 0; i < 8; i++) { var a2 = i * .393, b2 = a2 + .393; c.beam([Math.cos(a2) * 12, Math.sin(a2) * 13, d], [Math.cos(b2) * 12, Math.sin(b2) * 13, d], .8, W); } }); for (i = 0; i < 8; i++) { var u = i * .393, v = u + .393; g.quad([Math.cos(u) * 12, Math.sin(u) * 13, 7], [Math.cos(v) * 12, Math.sin(v) * 13, 7], [Math.cos(v) * 12, Math.sin(v) * 13, -7], [Math.cos(u) * 12, Math.sin(u) * 13, -7], '#8fd9ea'); } c.box(0, 0, 0, 14, .8, 15, '#e3cba4'); sp('c-609', 0, 12, 7, 9); }
    else if (alias === 's652') {   // the carousel: a purple hat on a mast, its three animals ride outside the rim where they are seen
      c.cyl(0, 0, 0, 15, 1.6, '#e3cba4', 1, 18).cyl(0, 1.6, -4, 1.6, 9, '#c98a5c'); for (i = 0; i < 12; i++) { var c0 = i * .5236, c1 = c0 + .5236, cw = i % 2 ? W : '#8a78c4', v3 = function (a, R, y) { return [Math.cos(a) * R, y, Math.sin(a) * R * .86 - 5]; }; c.tri(v3(c1, 10, 10), v3(c0, 10, 10), [0, 15.4, -5], cw).quad(v3(c1, 10, 8.4), v3(c0, 10, 8.4), v3(c0, 10, 10), v3(c1, 10, 10), cw); }
      [[-9.6, 5.4], [9.6, 5.4], [0, 9]].forEach(function (d, j) { c.cyl(d[0], 1.6, d[1], .45, 9, '#f7c23c', 1, 6); sp(['c-521', 'c-426', 'c-523'][j], d[0], 1.8, d[1] + .6, 10, j & 1); }); c.ball(0, 16.4, -5, 1.4, '#f7c23c'); }
    else c.house(0, 0, 0, 17, 10, 12, W, '#e2684c', 7, 0);
    c.at(0, 0, 0); g.at(0, 0, 0); s.forEach(function (v) { v[1] = X + v[1] * K; v[2] = Y + v[2] * K; v[3] = Z + v[3] * K; v[4] *= K; });
  }
  if (alias === 's246') { var line = cs.slice().sort(function (a, b) { return a.x - b.x; }), t0 = [line[0].x, Y + 27, line[0].z], t1 = [line[line.length - 1].x, Y + 27, line[line.length - 1].z]; line.forEach(function (d, j) { if (j && j < line.length - 1 && d.k !== q.k) c.tree(d.x + 7, Y, d.z + 6, .7); else c.box(d.x - (d.k === q.k ? 12 : 0), Y, d.z, 2, 27, 2, '#6b5468').box(d.x - (d.k === q.k ? 12 : 0), Y + 26, d.z, 2, 1.6, 7, '#6b5468'); }); c.beam(t0, t1, .45, '#6b5468'); o.cable = [t0, t1]; }
  return { c: c, g: g, s: s, cs: cs, slots: slots, grow: grow, y: Y, ring: ring, enc: enc, main: main, cable: o.cable };
  function rib(k, a, R, h, y0, w, col) { for (var j = 0, pr; j < 6; j++) { var e = j / 5 * Math.PI / 2, p2 = [Math.cos(a) * R * Math.cos(e), y0 + h * Math.sin(e), Math.sin(a) * R * Math.cos(e)]; if (pr) k.beam(pr, p2, w, col); pr = p2; } }
  function hoop(k, R, y, w, col) { for (var j = 0; j < 16; j++) { var e = j * .3927; k.beam([Math.cos(e) * R, y, Math.sin(e) * R], [Math.cos(e + .3927) * R, y, Math.sin(e + .3927) * R], w, col); } }
};

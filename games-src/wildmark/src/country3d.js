/* ?look=3d, part 1: the country itself. land3(env, hot) turns a valley into triangles: ground with banks and tile edges, and what stands on it.
   Where two edges match, the land grows over the seam (one mountain, one wood, one stream); where they do not, it stays back from the edge.
   hot = the cell being placed: its own piles, so it can turn and settle. Units are those of the flat map (SZ = 40). Reads WM, never writes. */
var COUNTRY3 = (function () {
  var GROUND = { peak: '#b3b7c6', forest: '#7db784', meadow: '#efd488', marsh: '#8fcabd', river: '#6db3e2' }, LEVEL = { peak: 3.4, forest: 1.4, meadow: 1, marsh: -.8, river: -3 }, BOTTOM = -9, EARTH = '#9a7448', SAND = '#c9b58c', INK = '#2f4638';
  var C = new THREE.Color(), A60 = Math.PI / 3;
  function hash(a, b, c) { var t = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return t - Math.floor(t); }
  function blend(a, b, t) { return '#' + C.set(a).lerp(new THREE.Color(b), t).getHexString(); }
  function Pile() {   // flat-shaded triangles; ox, oz = where this pile's own middle lies; wash = how far the colours fade to paper
    var o = this; o.p = []; o.n = []; o.c = []; o.ox = o.oz = 0; o.wash = 0;
    o.tri = function (a, b, c, f, alpha) {
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      C.set(o.wash ? blend(f, '#efe3c4', o.wash) : f); [a, b, c].forEach(function (q) { o.p.push(q[0] - o.ox, q[1], q[2] - o.oz); o.n.push(x / l, y / l, z / l); o.c.push(C.r, C.g, C.b, alpha == null ? 1 : alpha); });
    };
    o.quad = function (a, b, c, d, f, alpha) { o.tri(a, b, c, f, alpha); o.tri(a, c, d, f, alpha); };
    o.strip = function (a, b, y, w, f, alpha) { var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; o.quad([a[0] - nx, y, a[1] - nz], [a[0] + nx, y, a[1] + nz], [b[0] + nx, y, b[1] + nz], [b[0] - nx, y, b[1] - nz], f, alpha); };
    o.disc = function (x, z, y, r, f, n, sq) { for (var i = 0; i < n; i++) { var a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; o.tri([x, y, z], [x + r * Math.cos(b), y, z + r * Math.sin(b) * (sq || 1)], [x + r * Math.cos(a), y, z + r * Math.sin(a) * (sq || 1)], f); } };
    o.cone = function (x, z, y0, y1, r0, r1, f, n, turn) { for (var i = 0; i < n; i++) { var a = (turn || 0) + i / n * 2 * Math.PI, b = a + 2 * Math.PI / n, A = [x + r0 * Math.cos(a), y0, z + r0 * Math.sin(a)], B = [x + r0 * Math.cos(b), y0, z + r0 * Math.sin(b)]; if (r1) { var D = [x + r1 * Math.cos(a), y1, z + r1 * Math.sin(a)], E = [x + r1 * Math.cos(b), y1, z + r1 * Math.sin(b)]; o.quad(A, D, E, B, f); } else o.tri(A, [x, y1, z], B, f); } };
    o.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 4)); return g; };
  }

  // ---------- what stands on the land
  function mountain(o, x, z, y, r, h, s) {   // rock with facets, a darker foot and a white top with a ragged edge
    var n = 7, R = [[1, 0], [.66, .38], [.4, .62]].map(function (q, k) { var L = []; for (var i = 0; i < n; i++) { var a = (i + s) / n * 2 * Math.PI, j = .84 + .32 * hash(s, i, k); L.push([x + Math.cos(a) * r * q[0] * j, y + h * (q[1] + (k ? (hash(s, i, k + 5) - .5) * .16 : 0)), z + Math.sin(a) * r * q[0] * j]); } return L; }), top = [x + (hash(s, 1, 9) - .5) * r * .2, y + h, z];
    for (var i = 0; i < n; i++) { var j = (i + 1) % n, d = hash(s, i, 3) * .16; o.quad(R[0][i], R[1][i], R[1][j], R[0][j], blend('#a0a5bb', '#6b7088', d + .1)); o.quad(R[1][i], R[2][i], R[2][j], R[1][j], blend('#b9becf', '#7d829b', d)); o.tri(R[2][i], top, R[2][j], '#fbfbff'); }
  }
  function pine(o, x, z, y, k, s) { var g = blend('#2f7443', '#5a9d5b', hash(s, 2, 2)), t = s * 2.1; o.cone(x, z, y, y + 3 * k, 1.1 * k, 1.1 * k, '#6b4a2a', 4, t); o.cone(x, z, y + 2.4 * k, y + 11 * k, 5.4 * k, 0, blend(g, '#17402a', .22), 6, t); o.cone(x, z, y + 7 * k, y + 16 * k, 4 * k, 0, g, 6, t + .5); }
  function corn(o, x, z, y, s) { for (var i = 0; i < 3; i++) { var a = s * 7 + i * 2.1, dx = Math.cos(a) * 1.9, dz = Math.sin(a) * 1.9, h = 5 + hash(s, i, 4) * 3; o.cone(x + dx, z + dz, y, y + h, .5, .9, '#e3bf5c', 3, a); o.cone(x + dx, z + dz, y + h, y + h + 3.4, 1.4, 0, '#d99f33', 3, a); } }
  function bale(o, x, z, y, a) { var c = Math.cos(a), s = Math.sin(a), n = 9, P = function (t, w) { return [x + c * w - s * Math.cos(t) * 6, y + 5.6 + Math.sin(t) * 6, z + s * w + c * Math.cos(t) * 6]; }; for (var i = 0; i < n; i++) { var t = i / n * 2 * Math.PI, u = (i + 1) / n * 2 * Math.PI; o.quad(P(t, -5), P(u, -5), P(u, 5), P(t, 5), i % 2 ? '#f0c65c' : '#e2b448'); [-5, 5].forEach(function (w) { o.tri(P(t, w), P(u, w), [x + c * w, y + 5.6, z + s * w], i % 2 ? '#f3d987' : '#e7c668'); }); } }
  function reed(o, x, z, y, s) { for (var i = 0; i < 4; i++) { var a = s * 5 + i * 1.7, q = 1 + hash(s, i, 1) * 2, dx = Math.cos(a) * q, dz = Math.sin(a) * q, h = 8 + hash(s, i, 6) * 6; o.cone(x + dx, z + dz, y, y + h, .55, .4, '#2f7a5a', 3, a); if (i % 2) o.cone(x + dx, z + dz, y + h, y + h + 4.4, 1, .8, '#74482a', 4, a); } }
  function flower(o, x, z, y, s) { var f = ['#fffaf0', '#e2762b', '#d8576b', '#fffaf0'][Math.floor(hash(s, 3, 3) * 4)]; o.cone(x, z, y, y + 2.4, .3, .3, '#5b8a3c', 3); o.cone(x, z, y + 2.4, y + 3.6, .5, 1.5, f, 5); o.disc(x, z, y + 3.6, 1.5, f, 5); }
  function ripple(o, x, z, y, a, l) { var c = Math.cos(a), s = Math.sin(a), p = null; for (var i = 0; i <= 6; i++) { var t = (i / 6 - .5) * l, w = Math.sin(i / 6 * 2 * Math.PI) * 1.5, q = [x + c * t - s * w, z + s * t + c * w]; if (p) o.strip(p, q, y, 1.1, '#dff1fc'); p = q; } }
  function pool(o, x, z, y, r) { o.disc(x, z, y + .15, r + 1.2, '#cfeae0', 12, .8); o.disc(x, z, y + .3, r, '#3f9790', 12, .8); }
  function stone(o, x, z, y, r, s) { o.cone(x, z, y, y + r * .9, r, r * .5, '#a9aebb', 5, s); o.disc(x, z, y + r * .9, r * .5, '#c6cad4', 5); }

  /* one side of a tile: sector d (0 = east, then counter-clockwise) of the hex round (cx, cz). at(r, a) = a point of it, a = -1..1 from corner to corner.
     join = the land goes on over this edge, mine = this tile draws what stands on the seam */
  function grow(o, t, cx, cz, d, join, mine, s) {
    var y = LEVEL[t], at = function (r, a) { var w = d * A60 + a * A60 / 2, q = r / Math.cos(a * A60 / 2); return [cx + Math.cos(w) * q, cz - Math.sin(w) * q]; }, h = function (i, k) { return hash(s, i, k || 0); }, e = join ? 35 : 29, p, i;
    var put = function (f, r, a) { p = at(r, a); f.apply(null, [o, p[0], p[1], y].concat([].slice.call(arguments, 3))); };
    if (t === 'peak') { if (join) { if (mine) put(mountain, 34.6, 0, 16, 37, s); put(mountain, 27, h(1) < .5 ? .62 : -.62, 7, 13, s + 1); } else { put(mountain, 25, -.05, 9, 22, s); put(mountain, 28, .66, 5, 9, s + 1); } }
    if (t === 'forest') { [[31, -.72], [24, -.45], [30, -.2], [25, .15], [31, .35], [27, .7]].forEach(function (q, i) { put(pine, q[0] - (join ? 0 : 3) + h(i) * 2, q[1] + (h(i, 1) - .5) * .16, .8 + h(i, 2) * .4, s + i); }); if (join && mine) [-.6, -.12, .4].forEach(function (a, i) { put(pine, 34.6, a, 1.1 + h(i, 5) * .35, s + 9 + i); }); }
    if (t === 'meadow') { for (i = 0; i < 6; i++) put(corn, 23 + (i % 2) * (join ? 8 : 6), -.62 + Math.floor(i / 2) * .62 + (h(i) - .5) * .1, s + i); put(flower, 24, -.32, s); put(flower, 29, .3, s + 2); if (join && mine) put(bale, 34.6, h(3) - .5, h(4) * 3); }
    if (t === 'marsh') { if (join) { if (mine) put(pool, 34.6, 0, 8.5); } else put(pool, 26, .1, 5); [[25, -.6], [30, .62], [e - 4, -.3]].forEach(function (q, i) { put(reed, q[0], q[1], s + i); }); }
    if (t === 'river') { put(ripple2, 22, -.3, d); put(ripple2, 28, .3, d); if (join) { if (mine) put(ripple2, 34.6, 0, d); } else { put(stone, 30, -.55, 2.6, s); put(stone, 31, .4, 1.8, s + 1); } }
  }
  function ripple2(o, x, z, y, d) { ripple(o, x, z, y + .3, .1 + (d % 3) * .16, 11); }

  function rim(o, x, z, r, y, w, f, parts) {   // a hexagon round (x, z); parts = pieces of each side, from 0 to 1
    for (var i = 0; i < 6; i++) { var a = (i - .5) * A60, b = a + A60, A = [x + Math.cos(a) * r, z - Math.sin(a) * r], B = [x + Math.cos(b) * r, z - Math.sin(b) * r]; (parts || [[-.03, 1.03]]).forEach(function (t) { o.strip([A[0] + (B[0] - A[0]) * t[0], A[1] + (B[1] - A[1]) * t[0]], [A[0] + (B[0] - A[0]) * t[1], A[1] + (B[1] - A[1]) * t[1]], y, w, f); }); }
  }

  // env = cells as in G, hot = the cell on its own piles, faded(c) = lay this tile back
  function land3(env, hot, faded) {
    var P = { still: new Pile(), tall: new Pile(), lines: new Pile(), hot: new Pile(), hotTall: new Pile(), hotLines: new Pile() }, R = SZ, hp = hot && pix(hot); if (hp) [P.hot, P.hotTall, P.hotLines].forEach(function (o) { o.ox = hp[0]; o.oz = hp[1]; });
    Object.keys(env).forEach(function (c) {
      var x = env[c], p = pix(c), cx = p[0], cz = p[1], nb = WM.nb(c), g = c === hot ? P.hot : P.still, T = nb.map(function (n, d) { return WM.edgeT(x, d); }), q = WM.pk(c), fade = faded(c) ? .5 : 0, seed = q[0] * 13 + q[1] * 29;
      var K = [0, 1, 2, 3, 4, 5].map(function (d) { var a = (d - .5) * A60; return [cx + Math.cos(a) * R, cz - Math.sin(a) * R]; });   // K[d], K[d + 1] = the two corners of side d
      var rays = K.map(function (k, d) { var t0 = T[(d + 5) % 6], t1 = T[d], L = [[cx, cz]], n = t0 === t1 ? 1 : 6; for (var i = 1; i < n; i++) { var u = i / n, w = Math.sin(u * Math.PI * 2 + seed) * 1.4 * Math.sin(u * Math.PI), dx = (k[0] - cx) / R, dz = (k[1] - cz) / R; L.push([cx + dx * R * u - dz * w, cz + dz * R * u + dx * w]); } L.push(k); return L; });   // where two lands meet inside a tile the border winds
      g.wash = fade;
      var ln = c === hot ? P.hotLines : P.lines; ln.wash = fade;   // read at a glance, over trees and hills, under the animals: a white line where two lands meet inside a tile, a full gold rim on a keystone
      rays.forEach(function (L, d) { if (T[(d + 5) % 6] !== T[d]) [[4.2, '#4a5a44', 4], [2.4, '#fbfcf4', 4.1]].forEach(function (q) { for (var i = 1; i < L.length; i++) ln.strip(L[i - 1], L[i], q[2], q[0], q[1]); }); });
      if (x.key) [[37, 5.6, '#7d5410', 4.2], [37, 3.8, '#f2b130', 4.3]].forEach(function (q) { rim(ln, cx, cz, q[0], q[3], q[1], q[2]); });
      T.forEach(function (t, d) {
        var y = LEVEL[t], a = rays[d], b = rays[(d + 1) % 6], m = [cx + Math.cos(d * A60) * 20, cz - Math.sin(d * A60) * 20], ring = a.concat(b.slice(1).reverse()), n = env[nb[d]], tn = n ? WM.edgeT(n, (d + 3) % 6) : null, col = GROUND[t];
        ring.forEach(function (v, i) { var w = ring[(i + 1) % ring.length]; g.tri([m[0], y, m[1]], [v[0], y, v[1]], [w[0], y, w[1]], col); });
        [[a, T[(d + 5) % 6]], [b, T[(d + 1) % 6]]].forEach(function (s) { if (s[1] === t) return; var low = LEVEL[s[1]]; for (var i = 1; i < s[0].length; i++) { var u = s[0][i - 1], v = s[0][i]; if (low < y) g.quad([u[0], y, u[1]], [v[0], y, v[1]], [v[0], low, v[1]], [u[0], low, u[1]], blend(t === 'meadow' ? SAND : terCol(t), '#5e4527', .25)); if (low < y) g.strip(u, v, y + .15, 1.6, terCol(t)); } });
        var k0 = K[d], k1 = K[(d + 1) % 6], foot = n ? LEVEL[tn] : BOTTOM; if (!n || foot < y) g.quad([k0[0], y, k0[1]], [k1[0], y, k1[1]], [k1[0], foot, k1[1]], [k0[0], foot, k0[1]], n ? blend(terCol(t), '#5e4527', .3) : EARTH);
        if (tn === t) { if (c < nb[d] || nb[d] === hot) g.strip(k0, k1, y + .2, .9, blend(col, INK, .22)); } else { g.strip([k0[0] + (cx - k0[0]) * .03, k0[1] + (cz - k0[1]) * .03], [k1[0] + (cx - k1[0]) * .03, k1[1] + (cz - k1[1]) * .03], y + .25, 2.2, terCol(t)); }
        var seamHot = tn === t && nb[d] === hot, o = c === hot ? P.hotTall : P.tall; o.wash = fade; grow(o, t, cx, cz, d, tn === t, tn === t && !seamHot && (c === hot || c < nb[d]), Math.abs(seed * 7 + d * 3) + 1);
      });
    });
    return P;
  }
  return { land: land3, Pile: Pile, LEVEL: LEVEL, rim: rim, blend: blend };
})();

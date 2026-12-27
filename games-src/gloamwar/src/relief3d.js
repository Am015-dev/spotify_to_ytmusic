/* The things that stand on the relief map (?look=3d; joined behind three.js into models/war3d.js by build.py): mountains, woods, cities, the Furnace, all folded
   from flat faces in the colours of the card they replace. RELIEF3D.heap() collects triangles, RELIEF3D.ground() makes the height of the land from the borders.
   x, z = the map units of map.js, y = up. Drawing only. */
var RELIEF3D = (function () { 'use strict';
  var T = THREE, X = PC, C = X.C, mix = X.mix, lin = {}, col = function (h) { if (!lin[h]) { var k = new T.Color(h); lin[h] = [k.r, k.g, k.b]; } return lin[h]; };
  var TAU = Math.PI * 2, lt = function (c, t) { return mix(c, '#fff4da', t); }, dk = function (c, t) { return mix(c, '#1d1230', t); };
  function heap() {   /* flat faces with a colour; m = a point inside, the face looks away from it */
    var o = { p: [], n: [], c: [], ox: 0, oy: 0, oz: 0, k: 1 };
    o.at = function (x, y, z, k) { o.ox = x; o.oy = y; o.oz = z; o.k = k || 1; return o; };
    o.tri = function (a, b, c, f, m) {
      var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return;
      if (m ? n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0 : n[1] < 0) { l = -l; var t = b; b = c; c = t; } var q = col(f);
      [a, b, c].forEach(function (p) { o.p.push(o.ox + p[0] * o.k, o.oy + p[1] * o.k, o.oz + p[2] * o.k); o.n.push(n[0] / l, n[1] / l, n[2] / l); o.c.push(q[0], q[1], q[2]); });
    };
    o.quad = function (a, b, c, d, f, m) { o.tri(a, b, c, f, m); o.tri(a, c, d, f, m); };
    o.ring = function (x, z, y0, r0, y1, r1, n, f, turn, sq) {   /* one storey of a tower, a cone when r1 = 0 */
      var m = [x, (y0 + y1) / 2, z], P = function (i, y, r) { var a = i / n * TAU + (turn || 0); return [x + Math.cos(a) * r, y, z + Math.sin(a) * r * (sq || 1)]; };
      for (var i = 0; i < n; i++) { if (r1) o.quad(P(i, y0, r0), P(i + 1, y0, r0), P(i + 1, y1, r1), P(i, y1, r1), f, m); else o.tri(P(i, y0, r0), P(i + 1, y0, r0), [x, y1, z], f, m); }
    };
    o.lid = function (x, z, y, r, n, f, turn, sq) { for (var i = 0; i < n; i++) { var a = i / n * TAU + (turn || 0), b = (i + 1) / n * TAU + (turn || 0); o.tri([x, y, z], [x + Math.cos(a) * r, y, z + Math.sin(a) * r * (sq || 1)], [x + Math.cos(b) * r, y, z + Math.sin(b) * r * (sq || 1)], f); } };
    o.box = function (x0, x1, y0, y1, z0, z1, f, top) { var m = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; o.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], f, m); o.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], f, m); o.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], f, m); o.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], f, m); o.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], top || f, m); };
    o.gable = function (x0, x1, y0, h, z0, z1, f, wall) {   /* a roof with its ridge along z: the front shows the gable */
      var m = (x0 + x1) / 2, q = [m, y0, (z0 + z1) / 2]; o.quad([x0 - 2, y0 - 1, z0 - 1], [x0 - 2, y0 - 1, z1 + 2], [m, y0 + h, z1 + 2], [m, y0 + h, z0 - 1], f, q); o.quad([x1 + 2, y0 - 1, z0 - 1], [x1 + 2, y0 - 1, z1 + 2], [m, y0 + h, z1 + 2], [m, y0 + h, z0 - 1], dk(f, .12), q); o.tri([x0, y0, z1], [x1, y0, z1], [m, y0 + h - 1.6, z1], wall, q); var e = [m, y0 + h, z1 + 2], b = [m, y0 + h - 8, z1 + 2], p = [m, y0, z0]; o.quad([x0 - 3, y0 - 1, z1 + 2], e, b, [x0 - 3, y0 - 8, z1 + 2], f, p); o.quad([x1 + 3, y0 - 1, z1 + 2], e, b, [x1 + 3, y0 - 8, z1 + 2], dk(f, .12), p); };
    o.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); return g; };
    return o;
  }

  /* ---- the height of the land: every region is a sheet that swells a little between its borders, rivers and lakes lie lower. A border itself stays at 0, so it is where it was ---- */
  var RISE = 10, ZERO = .3;
  function ground(W, H, rel) {
    var w = Math.ceil(W / 2), h = Math.ceil(H / 2), c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }), path = function (p, q, open) { q.forEach(function (a, i) { if (i) p.lineTo(a[0], a[1]); else p.moveTo(a[0], a[1]); }); if (!open) p.closePath(); };
    var grey = function (v) { v = Math.round(Math.max(0, Math.min(1, v)) * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }, b = new Path2D(), r = new Path2D(), l = new Path2D(), i, n = 13, t;
    rel.regions.forEach(function (q) { path(b, q.poly); }); rel.rivers.forEach(function (q) { path(r, q, 1); }); rel.lakes.forEach(function (q) { path(l, q); }); path(b, rel.coast);
    g.scale(w / W, h / H); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    for (i = 0; i <= n; i++) { t = 1 - i / n; g.strokeStyle = grey(ZERO + (1 - ZERO) * Math.sin(t * Math.PI / 2)); g.lineWidth = 2 + 58 * t; g.stroke(b); }
    for (i = 0; i <= 6; i++) { t = 1 - i / 6; g.strokeStyle = g.fillStyle = grey(ZERO * t * t); g.lineWidth = 6 + 18 * t; g.stroke(r); g.lineWidth = 1 + 16 * t; g.stroke(l); } g.fillStyle = '#000'; g.fill(l);
    var d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h), z = new Float32Array(w * h), x, y, s; for (i = 0; i < w * h; i++) a[i] = d[i * 4] / 255;
    for (s = 0; s < 2; s++) { for (y = 0; y < h; y++) for (x = 0; x < w; x++) z[y * w + x] = (a[y * w + Math.max(0, x - 1)] + a[y * w + x] + a[y * w + Math.min(w - 1, x + 1)]) / 3; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = (z[Math.max(0, y - 1) * w + x] + z[y * w + x] + z[Math.min(h - 1, y + 1) * w + x]) / 3; }
    var N = new Uint8Array(w * h * 4), k = RISE / (1 - ZERO) / 4 * 1.5; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var gx = (a[y * w + Math.min(w - 1, x + 1)] - a[y * w + Math.max(0, x - 1)]) * k, gz = (a[Math.min(h - 1, y + 1) * w + x] - a[Math.max(0, y - 1) * w + x]) * k, u = 1 / Math.hypot(gx, 1, gz), j = ((h - 1 - y) * w + x) * 4; N[j] = 127.5 - gx * u * 127.5; N[j + 1] = 127.5 + u * 127.5; N[j + 2] = 127.5 - gz * u * 127.5; N[j + 3] = 255; }
    var nt = new T.DataTexture(N, w, h); nt.magFilter = T.LinearFilter; nt.minFilter = T.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
    return { normals: nt, at: function (px, pz) { var fx = Math.max(0, Math.min(w - 1.001, px / 2)), fz = Math.max(0, Math.min(h - 1.001, pz / 2)), ix = fx | 0, iz = fz | 0, dx = fx - ix, dz = fz - iz, q = iz * w + ix; return ((a[q] * (1 - dx) + a[q + 1] * dx) * (1 - dz) + (a[q + w] * (1 - dx) + a[q + w + 1] * dx) * dz - ZERO) / (1 - ZERO) * RISE; } };
  }

  /* ---- mountains: peaks with sharp folds, the snow lies where the paper was white ---- */
  function mount(o, x, y, z, k, dark, r, hot) {
    var P = dark ? ['#76506b', '#5d3f56', '#86607a'] : ['#b9aa9b', '#a4968a', '#c9bcab'], peak = function (cx, cz, R, H, f, snow) {
      var n = 7, tn = r() * 6, B = [], M = [], S = [], i, top = [cx + (r() - .5) * 5, H, cz + (r() - .5) * 4], m = [cx, H * .3, cz]; for (i = 0; i < n; i++) { var a = tn + i / n * TAU, j = .82 + r() * .36, q = i % 2 ? .4 : .6, s = .66 + (i % 2 ? -.05 : .08) + r() * .05; B.push([cx + Math.cos(a) * R * j, -3, cz + Math.sin(a) * R * j * .8]); M.push([cx + Math.cos(a) * R * q, H * (.4 + r() * .12), cz + Math.sin(a) * R * q * .8]); S.push([top[0] + (M[i][0] - top[0]) * (1 - s) * 1.7, H * s, top[2] + (M[i][2] - top[2]) * (1 - s) * 1.7]); }
      for (i = 0; i < n; i++) { var e = (i + 1) % n, c = i % 2 ? f : mix(f, P[1], .35); o.quad(B[i], B[e], M[e], M[i], c, m); o.quad(M[i], M[e], S[e], S[i], i % 2 ? lt(f, .1) : f, m); o.tri(S[i], S[e], top, snow ? i % 2 ? '#fffdf6' : '#e9e8ee' : c, m); }
      if (hot && dark) { var w = r() < .5 ? 2 : 3, e2 = Math.floor(r() * n); [0, w].forEach(function (d) { var i = (e2 + d) % n; if (M[i][2] < cz) return; hot.at(x, y, z, k); var g = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + .8, a[2] + (b[2] - a[2]) * t + .9]; }, a = g(top, S[i], .3), b = g(S[i], M[i], .5), c = g(M[i], B[i], .55); hot.tri(a, [b[0] - 1.7, b[1], b[2]], [b[0] + 1.7, b[1], b[2]], '#ffb23d'); hot.tri([b[0] - 1.7, b[1], b[2]], [b[0] + 1.7, b[1], b[2]], c, '#ff6a22'); }); } };
    o.at(x, y, z, k); peak(0, 0, 33, 62 + r() * 12, P[0], !dark); peak(20 + r() * 5, 7, 22, 35 + r() * 8, P[1], 0); peak(-21, 5 + r() * 5, 20, 30 + r() * 9, P[2], 0);
  }

  /* ---- what grows: one plant at 0,0, about 40 high ---- */
  var ball = function (o, x, y, z, R, ky, f) { var n = 7; o.ring(x, z, y - R * ky * .86, R * .5, y - R * ky * .1, R, n, dk(f, .12), .3); o.ring(x, z, y - R * ky * .1, R, y + R * ky * .62, R * .72, n, f, .3); o.ring(x, z, y + R * ky * .62, R * .72, y + R * ky, 0, n, lt(f, .16), .3); };
  var stick = function (o, x, z, y0, y1, w, f) { o.box(x - w, x + w, y0, y1, z - w, z + w, f); };
  var PLANT = {
    pine: function (o, f) { stick(o, 0, 0, -3, 8, 2, C.wood); [[5, 13, 24], [17, 10.5, 35], [28, 7.6, 47]].forEach(function (q, i) { o.ring(0, 0, q[0], q[1], q[2], 0, 7, lt(f, i * .1), i); }); },
    oak: function (o, f) { stick(o, 0, 0, -3, 14, 2.4, C.wood); ball(o, 0, 25, 0, 14, .92, f); },
    cyp: function (o, f) { o.ring(0, 0, -2, 4.5, 14, 7.6, 7, dk(f, .1)); o.ring(0, 0, 14, 7.6, 50, 0, 7, f); },
    palm: function (o) { stick(o, 0, 0, -3, 29, 1.8, C.kraft); for (var i = 0; i < 7; i++) { var a = i / 7 * TAU, c = Math.cos(a), s = Math.sin(a), q = [c * 11, 34, s * 11], e = [c * 21, 23, s * 21], f = i % 2 ? C.green : '#5c9a58'; o.tri([0, 30, 0], [q[0] - s * 4, q[1], q[2] + c * 4], [q[0] + s * 4, q[1], q[2] - c * 4], f); o.tri([q[0] - s * 4, q[1], q[2] + c * 4], [q[0] + s * 4, q[1], q[2] - c * 4], e, dk(f, .1)); } },
    dead: function (o) { var f = '#4a3659'; o.ring(0, 0, -2, 3, 34, 0, 5, f); [[1, .2, 13, 27], [-1, .4, 18, 31], [.3, -1, 9, 24]].forEach(function (q) { var a = [0, q[2], 0], e = [q[0] * 13, q[3], q[1] * 9]; o.tri([a[0], a[1] - 2, a[2]], [a[0], a[1] + 2, a[2]], e, lt(f, .08), [0, a[1], -4]); }); }
  };
  var WOOD = { pines: ['pine', '#4d7d5c', '#44745a', '#3f6e50'], pines2: ['pine', '#4d7d5c', '#3f6e50'], oaks: ['oak', '#8fae5c', '#7ba257', '#87a955'], oaks2: ['oak', '#c9a548', '#8fae5c'], cyps: ['cyp', '#5a8a5c', '#4c7c55', '#47754f'], palms: ['palm', 1, 1], deads: ['dead', 1, 1] };
  function grow(o, name, x, y, z, k, r) {
    var w = WOOD[name], i;
    if (w) { var n = w.length - 1, at = n === 3 ? [[-17, -9, .84], [17, -11, .9], [0, 5, 1.06]] : [[-13, -7, .84], [12, 4, 1]]; for (i = 0; i < n; i++) { o.at(x + at[i][0] * k + (r() - .5) * 4, y, z + at[i][1] * k + (r() - .5) * 4, k * at[i][2] * (.92 + r() * .16)); PLANT[w[0]](o, w[i + 1]); } return; }
    o.at(x, y, z - 14 * k, k);
    if (name === 'wheat') { var a = [-34, 1.5, 0], b = [2, 1.5, -15], c = [35, 1.5, 0], d = [0, 1.5, 15]; o.quad(a, b, c, d, C.gold); o.quad([-34, -5, 0], [0, -5, 15], d, a, C.kraft, [0, 0, 0]); o.quad([35, -5, 0], [0, -5, 15], d, c, C.kraft, [0, 0, 0]);
      for (i = 0; i < 4; i++) { var t = .16 + i * .22, u = [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t], v = [d[0] + (c[0] - d[0]) * t, 0, d[2] + (c[2] - d[2]) * t]; o.quad([u[0] - 2.4, 1.5, u[2] + 1], [v[0] - 2.4, 1.5, v[2] + 1], [v[0], 5, v[2]], [u[0], 5, u[2]], '#d9a02f'); o.quad([u[0] + 2.4, 1.5, u[2] - 1], [v[0] + 2.4, 1.5, v[2] - 1], [v[0], 5, v[2]], [u[0], 5, u[2]], '#f6cf63'); } o.ring(24, 9, 1, 7, 10, 5, 8, C.butter); o.ring(24, 9, 10, 6, 17, 0, 8, '#e9c260'); }
    else if (name === 'dunes') [[-18, 0, 24, 13], [16, 6, 20, 9]].forEach(function (q) { var m = [q[0], 0, q[1]], n = 9; for (var i = 0; i < n; i++) { var a = i / n * TAU, b = (i + 1) / n * TAU; o.tri([q[0] + Math.cos(a) * q[2], -2, q[1] + Math.sin(a) * q[2] * .5], [q[0] + Math.cos(b) * q[2], -2, q[1] + Math.sin(b) * q[2] * .5], [q[0] + 4, q[3], q[1] - 2], i < n / 2 ? '#eec482' : '#f7dca6', m); } });
    else if (name === 'tents') [[-15, -4, .8, C.red], [12, 4, 1.05, C.lapis]].forEach(function (q) { o.at(x + q[0] * k, y, z + (q[1] - 12) * k, k * q[2]); for (var i = 0; i < 8; i++) { var a = (i + .5) / 8 * TAU, b = (i + 1.5) / 8 * TAU; o.tri([Math.cos(a) * 18, -1, Math.sin(a) * 15], [Math.cos(b) * 18, -1, Math.sin(b) * 15], [0, 28, 0], i % 2 ? q[3] : C.ivory, [0, 0, 0]); } stick(o, 0, 0, 26, 34, .8, C.wood); });
    else if (name === 'stones') [[-7, 0, 10, 14, C.grey], [10, 4, 8, 9, '#b4adb4'], [1, 8, 5, 6, '#a49daa']].forEach(function (q, i) { o.ring(q[0], q[1], -2, q[2], q[3] * .6, q[2] * .74, 6, q[4], i); o.ring(q[0], q[1], q[3] * .6, q[2] * .74, q[3], 0, 6, lt(q[4], .2), i); });
  }

  /* ---- cities: walls, towers and roofs in the manner of each people (PC.WAY: wall, roof, trim, window, kind of roof). Drawn in the 240 units of the flat ones ---- */
  function cap(o, q, x, z, y, R, n) {
    var k = q[4], c = q[1], tn = n === 4 ? TAU / 8 : .2, i;
    if (k === 'dome' || k === 'onion') { var f = k === 'dome' ? [[0, 1.06], [.5, 1], [.86, .74], [1.1, .4], [1.22, 0]] : [[0, .72], [.42, 1.2], [.86, 1.02], [1.3, .44], [2, 0]]; o.ring(x, z, y - 3, R * 1.12, y + 1, R * 1.12, n * 2, q[2], tn); for (i = 1; i < f.length; i++) o.ring(x, z, y + f[i - 1][0] * R, f[i - 1][1] * R, y + f[i][0] * R, f[i][1] * R, 10, i > 2 ? lt(c, .28) : i > 1 ? lt(c, .12) : c, tn); y += f[4][0] * R - 1; o.ring(x, z, y, 1.4, y + 12, 1.1, 5, C.kraft); ball(o, x, y + 14, z, 3.6, 1, C.gold); }
    else if (k === 'flat') { o.ring(x, z, y - 2, R * 1.16, y + 4, R * 1.16, n, c, tn); o.lid(x, z, y + 4, R * 1.16, n, lt(c, .16), tn); for (i = 0; i < 6; i++) { var a = i / 6 * TAU + .3; o.box(x + Math.cos(a) * R - 3, x + Math.cos(a) * R + 3, y + 4, y + 11, z + Math.sin(a) * R - 3, z + Math.sin(a) * R + 3, c, lt(c, .2)); } }
    else if (k === 'step') { o.ring(x, z, y - 1, R * 1.2, y + 6, R * 1.05, n, c, tn); o.lid(x, z, y + 6, R * 1.05, n, lt(c, .16), tn); o.ring(x, z, y + 6, R * .74, y + 17, R * .5, n, lt(c, .1), tn); o.lid(x, z, y + 17, R * .5, n, C.gold, tn); }
    else o.ring(x, z, y - 2, R * 1.24, y + R * (k === 'spike' ? 3.3 : k === 'hall' ? 1.3 : 2.1), 0, 8, c, tn);
  }
  var tower = function (o, q, x, z, w, h, hot) { var R = w / 2, sq = q[4] === 'step' || q[4] === 'flat', n = sq ? 4 : 8, tn = sq ? TAU / 8 : .2, k = sq ? 1.3 : 1; o.ring(x, z, -4, R * k, h, R * .94 * k, n, q[0], tn); o.ring(x, z, h * .52, R * 1.06 * k, h * .52 + 4, R * 1.06 * k, n, q[2], tn); cap(o, q, x, z, h, R, n); for (var i = 0, y = h * .74; i < 2 && y > 20; i++, y -= h * .4) { var t = q[3][1] === 'f' ? hot : o; t.at(o.ox, o.oy, o.oz, o.k); t.box(x - 3, x + 3, y - 6, y + 6, z + R * k * .8, z + R * k * (sq ? .8 : 1.02) + 1.5, q[3]); } };
  var house = function (o, q, x, z, w, h, hot) { var k = q[4], f = k === 'dome' || k === 'onion' ? '#d0704a' : q[1]; o.box(x - w / 2, x + w / 2, -4, h, z - w * .5, z + w * .5, q[0]); o.gable(x - w / 2, x + w / 2, h, w * (k === 'spike' ? 1.4 : .66), z - w * .5, z + w * .5, f, q[0]); o.box(x - w * .12, x + w * .12, -2, h * .5, z + w * .5, z + w * .5 + 1.5, C.bark); var g = q[3][1] === 'f' ? hot : o; g.at(o.ox, o.oy, o.oz, o.k); [-.3, .3].forEach(function (d) { g.box(x + w * (d - .08), x + w * (d + .08), h * .6, h * .6 + w * .24, z + w * .5, z + w * .5 + 1.5, q[3]); }); };
  var wall = function (o, q, x0, x1, z0, z1, h, hot) {
    var f = q[4] === 'spike' ? dk(q[0], .1) : q[4] === 'dome' ? C.cream : lt(q[0], .1), t = 7, m = (x0 + x1) / 2, bit = function (a, b, c, d) { o.box(a, b, -5, h, c, d, f, lt(f, .3)); }, i, n, g = q[3][1] === 'f' ? hot : o;
    bit(x0, x1, z1 - t, z1); bit(x0, x1, z0, z0 + t); bit(x0, x0 + t, z0, z1); bit(x1 - t, x1, z0, z1); n = Math.round((x1 - x0) / 15); for (i = 0; i < n; i++) o.box(x0 + (i + .2) * (x1 - x0) / n, x0 + (i + .75) * (x1 - x0) / n, h, h + 7, z1 - t, z1, f, lt(f, .3)); n = Math.round((z1 - z0) / 17); for (i = 0; i < n; i++) [x0, x1 - t].forEach(function (x) { o.box(x, x + t, h, h + 7, z0 + (i + .2) * (z1 - z0) / n, z0 + (i + .75) * (z1 - z0) / n, f, lt(f, .3)); });
    o.box(m - 15, m + 15, -5, h + 11, z1 - t, z1 + 4, f, lt(f, .3)); g.at(o.ox, o.oy, o.oz, o.k); g.box(m - 8, m + 8, -4, h * .78, z1 + 4, z1 + 5, q[3][1] === 'f' ? C.orange : '#3a2418'); o.box(x0, m - 15, h * .42, h * .42 + 3.4, z1, z1 + 1, q[2]); o.box(m + 15, x1, h * .42, h * .42 + 3.4, z1, z1 + 1, q[2]);
  };
  function town(o, hot, set, nat, x, y, z, k) {   /* z = the front gate */
    var q = X.WAY[nat] || X.WAY.au, F = X.mix(nat === 'pt' ? '#3a2947' : nat === 'sh' ? '#e2ba7c' : C.sand, '#8a6a40', .12); o.at(x, y, z, k);
    if (set === 'strong') { o.lid(0, -36, .6, 104, 14, F, 0, .52); wall(o, q, -88, 88, -76, 0, 32, hot); tower(o, q, -86, -72, 32, 78, hot); tower(o, q, 86, -72, 32, 72, hot); house(o, q, -46, -30, 34, 38, hot); house(o, q, 48, -28, 32, 34, hot); tower(o, q, 0, -46, 52, 104, hot); tower(o, q, -86, -4, 32, 58, hot); tower(o, q, 86, -4, 32, 58, hot); if (nat === 'cv') { hot.at(x, y, z, k); hot.ring(0, -46, 108, 9, 122, 13, 7, C.gold); hot.ring(0, -46, 120, 11, 156, 0, 7, C.orange); } }
    else if (set === 'city') { o.lid(0, -28, .6, 96, 14, F, 0, .52); wall(o, q, -76, 76, -58, 0, 22, hot); house(o, q, -48, -26, 40, 50, hot); house(o, q, 50, -28, 40, 44, hot); tower(o, q, 2, -36, 42, 88, hot); }
    else if (set === 'fort') { o.lid(0, -28, .6, 86, 14, F, 0, .54); wall(o, q, -62, 62, -58, 0, 30, hot); tower(o, q, 0, -32, 56, 96, hot); }
    else { o.lid(0, -18, .6, 84, 12, F, 0, .5); house(o, q, -50, -22, 40, 34, hot); house(o, q, 50, -26, 40, 30, hot); house(o, q, 0, -8, 48, 52, hot); }
    if (nat === 'df') { o.ring(86, -46, -4, 12, 82, 9, 9, '#9a959e'); o.lid(86, -46, 82, 9, 9, '#4a4552'); o.ring(86, -46, 72, 10.4, 77, 10.4, 9, q[2]); ball(o, 89, 94, -46, 10, .8, '#fffaf0'); ball(o, 101, 107, -46, 13, .8, '#fffdf6'); }   /* the Smiths' chimney */
  }

  /* ---- the Furnace ---- */
  function furnace(o, hot, x, y, z, k, r) {
    o.at(x, y, z, k); hot.at(x, y, z, k); var n = 11, R = [[106, -4], [70, 44], [46, 92], [33, 136], [20, 124]], F = ['#5d3c50', '#6b4760', '#74506a', '#3a2030'], P = R.map(function (q, j) { var a = []; for (var i = 0; i < n; i++) { var t = i / n * TAU, w = q[0] * (.86 + (i % 2) * .2 + (j < 3 ? r() * .1 : 0)); a.push([Math.cos(t) * w, q[1] + (j === 3 ? (i % 2 ? 7 : -5) : 0), Math.sin(t) * w * .72 - 30]); } return a; });
    for (var j = 0; j < 4; j++) for (var i = 0; i < n; i++) { var e = (i + 1) % n; o.quad(P[j][i], P[j][e], P[j + 1][e], P[j + 1][i], j === 3 ? F[3] : i % 2 ? F[j] : dk(F[j], .14), j === 3 ? [0, 400, -30] : [0, 20, -30]); }
    hot.lid(0, -30, 126, 21, 9, '#ffb23d', 0, .72); [[2, .9], [3, 1], [4, .7]].forEach(function (q) { var i = q[0], w = 5; for (var j = 3; j > 0; j--) { var a = P[j][i], b = P[j - 1][i], t = j === 1 ? q[1] : 1; b = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; hot.quad([a[0] - w, a[1] + 1, a[2] + 2], [a[0] + w, a[1] + 1, a[2] + 2], [b[0] + (j === 1 ? 1 : w + 1), b[1] + 1, b[2] + 2.4], [b[0] - (j === 1 ? 1 : w + 1), b[1] + 1, b[2] + 2.4], j > 2 ? '#ffc64a' : j > 1 ? '#ff9130' : '#f2602a'); } });
  }
  return { heap: heap, ground: ground, mount: mount, grow: grow, town: town, furnace: furnace, WOOD: WOOD };
})();

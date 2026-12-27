/* The race seen from behind my car (?look=3d, first circuit, basic race). Drawing only: it reads G, UI.vis, MAP and LIVE and never writes a rule.
   Loaded on demand as models/race3d.js = three.js + scenery3d.js + this file (build.py). table.js and live.js hand over to it while ROAD3D.on.
   Camera: one rule for every moment. Behind my car, looking down my road, as low as it can while the next corner and its sign (and a rival
   who drives near me) stand in the free part of the screen. solve() finds that height, everything else is only easing towards it. */
var ROAD3D = { on: false, dead: false, moving: false, q: 0, stats: function () { return { calls: R3.calls, tris: R3.tris, ms: R3.ms, q: ROAD3D.q, geo: R3.r ? R3.r.info.memory.geometries : 0, tex: R3.r ? R3.r.info.memory.textures : 0 }; } };
var R3 = { r: null, cam: {}, cars: [], puffs: [], whole: 0, slow: 0 };
(function () {
  var TH = LAND.hairpin, V = 1.3, INK3 = '#2a2140', Y0 = 2.7;   /* V: cars stand a little taller than the flat ones; Y0: the ground the tyres touch */
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, turn = function (d) { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  var tk = function () { return T(G); }, at3 = function (p, lane) { var q = tk().space(p, 0), w = tk().space(p, 1); return { x: q.x + (w.x - q.x) * lane, z: q.y + (w.y - q.y) * lane, a: q.a }; };
  var flat = function (o) { return new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o || {})); };
  var paint = function (hex, o) { return new THREE.MeshBasicMaterial(Object.assign({ color: hex, side: THREE.DoubleSide, transparent: true, depthWrite: false }, o || {})); };

  /* ---------- the road, painted like the flat one: verge, edge, asphalt, rubber, kerbs, one bracket per space and lane ---------- */
  function bends(tk) { var n = 420, L = tk.L, cur = []; for (var i = 0; i < n; i++) cur.push(turn(tk.at(i / n * L + 70).a - tk.at(i / n * L - 70).a)); return function (arc) { var s = 0, b = Math.round(arc / L * n); for (var k = -9; k <= 9; k++) s += cur[((b + k) % n + n) % n]; return s / 19; }; }
  function ribbon(o, tk, s0, s1, a, b, y, f, step) {   /* a strip along the road from offset a to offset b (numbers or functions of the arc) */
    var n = Math.max(1, Math.ceil((s1 - s0) / (step || 9))), pt = function (s, w) { var q = tk.at(s), v = typeof w === 'function' ? w(s) : w; return [q.x - Math.sin(q.a) * v, y, q.y + Math.cos(q.a) * v]; };
    var p = pt(s0, a), q = pt(s0, b); for (var i = 1; i <= n; i++) { var s = s0 + (s1 - s0) * i / n, u = pt(s, a), v = pt(s, b); o.quad(p, u, v, q, typeof f === 'function' ? f(i) : f); p = u; q = v; }
  }
  function road(o, tk) {
    var L = tk.L, sg = tk.seg, i, r = rng(5), bend = R3.bend, ideal = function (s) { return 34 * Math.tanh(bend(s) * 2.4) - 20 * Math.tanh((bend(s - 190) + bend(s + 190)) * 1.4); }, by = function (d, w) { return function (s) { return ideal(s) + d + w; }; };
    ribbon(o, tk, 0, L, -92, 92, .5, TH.verge); ribbon(o, tk, 0, L, -70, 70, .9, '#fff2d6');
    for (i = 0; i < tk.N; i++) ribbon(o, tk, i * sg, (i + 1) * sg, -64, 64, 1.3, i % 2 ? TH.road : mix(TH.road, '#ffffff', .07));   /* every other space a shade lighter: they can be counted from far away */
    for (i = 0; i < 70; i++) { var s0 = r() * L, of = (r() - .5) * 100; ribbon(o, tk, s0, s0 + 30 + r() * 80, of, of + 4 + r() * 10, 1.5, mix(TH.road, TH.ink, .08 + r() * .06)); }
    ribbon(o, tk, 0, L, by(-20, 0), by(20, 0), 1.6, mix(TH.road, TH.ink, .13)); [-11, 11].forEach(function (d) { ribbon(o, tk, 0, L, by(d, -3), by(d, 3), 1.7, mix(TH.road, TH.ink, .26)); });
    var n = 300; for (i = 0; i < n; i++) { var s = i / n * L; if (Math.abs(bend(s)) > .22) [-1, 1].forEach(function (d) { if (turn(tk.at(s + 40).a - tk.at(s - 40).a) / 80 * 92 * d > 1) return; ribbon(o, tk, s, s + L / n, d * 60, d * 75, 2.4, i % 2 ? '#fff2d6' : '#dd3f28', 12); }); }
    for (i = 0; i < tk.N; i++) [-27, 27].forEach(function (w) { var e = (i + 1) * sg - 4; ribbon(o, tk, e - 5, e, w - 22, w + 22, 1.9, '#fff2d6'); [-22, 18].forEach(function (k) { ribbon(o, tk, e - 24, e, w + k, w + k + 4, 1.9, '#fff2d6'); }); });
    tk.list.forEach(function (k) { for (var m = 0; m < 8; m++) ribbon(o, tk, k.idx * sg - 9, k.idx * sg + 9, -64 + m * 16, -48 + m * 16, 2.1, m % 2 ? '#fff2d6' : '#dd3f28'); });
    for (i = 0; i < 10; i++) for (m = 0; m < 4; m++) ribbon(o, tk, -26 + m * 13, -13 + m * 13, -64 + i * 12.8, -51.2 + i * 12.8, 2.1, (i + m) % 2 ? '#fffaf0' : INK3);
    /* the arch over start and finish */
    var q = tk.at(0), fr = { x: q.x, z: q.y, a: q.a }; o.cast = true; [-88, 88].forEach(function (v) { o.box(fr, -7, 7, 0, 150, v - 7, v + 7, '#c93a25'); }); o.box(fr, -6, 6, 150, 194, -100, 100, '#fff2d6'); o.cast = false;
    [-1, 1].forEach(function (d) { for (var i = 0; i < 20; i++) for (var m = 0; m < 4; m++) o.quad(o.at(fr, d * 6.6, 150 + m * 11, -100 + i * 10), o.at(fr, d * 6.6, 150 + m * 11, -90 + i * 10), o.at(fr, d * 6.6, 161 + m * 11, -90 + i * 10), o.at(fr, d * 6.6, 161 + m * 11, -100 + i * 10), (i + m) % 2 ? INK3 : '#fffaf0'); });
  }

  /* ---------- a car: a smooth hull from the same outline as the flat one, and its own parts ---------- */
  function Shell() {   /* triangles with normals and colours, for things that turn in the light */
    var o = this, C = new THREE.Color(); o.p = []; o.n = []; o.c = [];
    o.v = function (p, n, f) { C.set(f); o.p.push(p[0], p[1], p[2]); o.n.push(n[0], n[1], n[2]); o.c.push(C.r, C.g, C.b); };
    o.tri = function (a, b, c, f, m) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, d = n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]) < 0; if (d) { l = -l; var t = b; b = c; c = t; } n = [n[0] / l, n[1] / l, n[2] / l]; o.v(a, n, f); o.v(b, n, f); o.v(c, n, f); };
    o.quad = function (a, b, c, d, f, m) { o.tri(a, b, c, f, m); o.tri(a, c, d, f, m); };
    var K0 = new Pile3(TH); ['box', 'cone', 'ball'].forEach(function (k) { o[k] = function () { var keep = [K0.tri, K0.quad]; K0.tri = o.tri; K0.quad = o.quad; K0[k].apply(K0, arguments); K0.tri = keep[0]; K0.quad = keep[1]; }; });
    o.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); return g; };
  }
  var F0 = { x: 0, z: 0, a: 0 }, ARC = [[-1, 0], [-1.02, .42], [-.84, .8], [-.42, 1], [.42, 1], [.84, .8], [1.02, .42], [1, 0]];
  function hullAt(T1, x) {   /* half width and height of the bodywork at x */
    var P = T1.prof, i = 1; while (i < P.length - 1 && P[i][0] < x) i++; var a = P[i - 1], b = P[i], t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1), e = t * t * (3 - 2 * t), w = a[1] + (b[1] - a[1]) * e, u = (x - P[0][0]) / (P[P.length - 1][0] - P[0][0]);
    return [Math.max(1.4, w), (T1.top * V - 3) * (u < .3 ? .72 + u * .93 : 1 - Math.pow((u - .3) / .7, 1.7) * .5)];
  }
  function hull(o, T1, hex, grow) {   /* grow > 0: the ink line round it */
    var x0 = T1.prof[0][0], x1 = T1.prof[T1.prof.length - 1][0], n = 14, R = [], low = 5, dark = mix(hex, '#2a1840', .5), mid = mix(hex, '#2a1840', .16);
    for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, h = hullAt(T1, x); R.push(ARC.map(function (q) { return [x, low + h[1] * q[1], h[0] * q[0]]; })); }
    var N = R.map(function (r, i) { return r.map(function (p, j) { var a = R[Math.max(0, i - 1)][j], b = R[Math.min(n, i + 1)][j], c = r[Math.max(0, j - 1)], d = r[Math.min(7, j + 1)], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], m = [u[2] * v[1] - u[1] * v[2], u[0] * v[2] - u[2] * v[0], u[1] * v[0] - u[0] * v[1]], l = Math.hypot(m[0], m[1], m[2]) || 1; if (m[1] * (p[1] - low - 4) + m[2] * p[2] < 0) l = -l; return [m[0] / l, m[1] / l, m[2] / l]; }); });
    var S3 = function (a, b, c) { var u = R[b[0]][b[1]], v = R[a[0]][a[1]], w = R[c[0]][c[1]], n = N[a[0]][a[1]], p = [u[0] - v[0], u[1] - v[1], u[2] - v[2]], q = [w[0] - v[0], w[1] - v[1], w[2] - v[2]], d = (p[1] * q[2] - p[2] * q[1]) * n[0] + (p[2] * q[0] - p[0] * q[2]) * n[1] + (p[0] * q[1] - p[1] * q[0]) * n[2]; (d < 0 ? [a, c, b] : [a, b, c]).forEach(function (k) { put(k[0], k[1]); }); };
    if (grow) R = R.map(function (r, i) { return r.map(function (p, j) { var m = N[i][j]; return [p[0] + m[0] * grow + (i ? i === n ? grow : 0 : -grow), p[1] + m[1] * grow - (j % 7 ? 0 : grow), p[2] + m[2] * grow]; }); });
    var F = function (j) { return grow ? INK3 : j === 0 || j === 7 ? dark : j === 1 || j === 6 ? mid : hex; }, put = function (i, j) { o.v(R[i][j], N[i][j], F(j)); };
    for (i = 0; i < n; i++) for (var j = 0; j < 7; j++) { S3([i, j], [i + 1, j], [i + 1, j + 1]); S3([i, j], [i + 1, j + 1], [i, j + 1]); }
    [0, n].forEach(function (i) { for (var j = 1; j < 7; j++) { var t = [R[i][0], R[i][j], R[i][j + 1]]; if (!i) t.reverse(); t.forEach(function (p) { o.v(p, [i ? 1 : -1, 0, 0], grow ? INK3 : mid); }); } });
  }
  function wheel(o, x, z, r, w) {   /* tyre, bright hub with spokes: one can see it turn */
    var n = 12, P = function (i, q, s) { var t = i / n * 6.2832; return [x + Math.cos(t) * q, Math.sin(t) * q, z + s * w / 2]; }, m = [x, 0, z];
    for (var i = 0; i < n; i++) { o.quad(P(i, r, -1), P(i + 1, r, -1), P(i + 1, r, 1), P(i, r, 1), i % 3 ? '#4b4060' : '#665a7c', m); [-1, 1].forEach(function (s) { o.quad(P(i, r, s), P(i + 1, r, s), P(i + 1, r * .6, s), P(i, r * .6, s), INK3, m); o.tri([x, 0, z + s * w / 2], P(i, r * .6, s), P(i + 1, r * .6, s), i % 3 ? '#dfe3e4' : '#8b8398', m); }); }
  }
  function carParts(col) {
    var i0 = col % TEAM.length, T1 = TEAM[i0], hex = COLS[i0].hex, o = new Shell(), top = function (x) { return 5 + hullAt(T1, x)[1]; }, x, W = T1.wheels || [-28, 28, Math.min(hullAt(T1, -28)[0], hullAt(T1, 28)[0]) - 1, 11], wr = W[3] * 1.08;
    hull(o, T1, hex, 0); var a0 = T1.prof[0][0] + 1, a1 = T1.prof[T1.prof.length - 1][0] - 1; for (i = 0; i < 12; i++) { x = a0 + (a1 - a0) * i / 12; var y = a0 + (a1 - a0) * (i + 1) / 12; o.quad([x, top(x) + .5, -2.8], [y, top(y) + .5, -2.8], [y, top(y) + .5, 2.8], [x, top(x) + .5, 2.8], T1.two, [x, 0, 0]); }
    if (T1.wheels) [W[0], W[1]].forEach(function (x) { o.box(F0, x - 1.6, x + 1.6, wr - 1.5, wr + 1.5, -W[2], W[2], '#7f888e'); });
    if (T1.pipes) [-1, 1].forEach(function (s) { o.box(F0, -36, 16, 11, 14.5, s * 15.5 - 1.8, s * 15.5 + 1.8, '#e4e6e6'); }); if (T1.grille) o.box(F0, a1 - 2, a1 + 2, 6, 6 + hullAt(T1, a1)[1] * .8, -8, 8, INK3), o.box(F0, a1 - 3, a1 + 1, 5, 8 + hullAt(T1, a1)[1] * .8, -9.5, 9.5, '#fff2d6');
    if (T1.blower) { var b = top(18); o.box(F0, 9, 29, b - 3, b + 7, -8, 8, '#c9ced0'); for (i = 0; i < 4; i++) o.box(F0, 11 + i * 5, 13.4 + i * 5, b + 7, b + 9, -6, 6, INK3); }
    var c = top(-9); if (T1.roof) { o.ball(-10, c - 3, 0, 17, '#bfe6ea', .72, 10); o.ball(-10, c + 1.5, 0, 15.4, hex, .68, 10); o.box(F0, -24, 4, c + 5, c + 12.2, -2.6, 2.6, T1.two); }
    else {
      o.cone(-10, c - 1, 0, 11.5, 2.4, 12, INK3, 10); o.cone(-12, c, 0, 7, 9, 8, mix(hex, '#2a1840', .45), 4.6); o.ball(-11.5, c + 14.5, 0, 7.6, T1.hel, 1, 10); o.box(F0, -6, -3.4, c + 11.5, c + 15.5, -5.6, 5.6, INK3); o.cone(-11.5, c + 15.4, 0, 7.9, 2.2, 10, hex, 7.5); o.box(F0, -19.6, -18.2, c + 11.2, c + 15, -3, 3, INK3);
      for (i = 0; i < 6; i++) { var t = -1.1 + i * .37, u = t + .37; o.quad([-8 + Math.cos(t) * 12, c - 1, Math.sin(t) * 10.5], [-8 + Math.cos(u) * 12, c - 1, Math.sin(u) * 10.5], [-10 + Math.cos(u) * 11, c + 8, Math.sin(u) * 9.6], [-10 + Math.cos(t) * 11, c + 8, Math.sin(t) * 9.6], i % 5 ? '#d6f0f0' : '#fffdf2', [-9, c, 0]); }
    }
    if (T1.fin) o.quad([-46, top(-44) - 2, 0], [-22, top(-24) - 1, 0], [-28, top(-28) + 14, 0], [-44, top(-44) + 17, 0], T1.two, [0, 0, 6]), o.quad([-46, top(-44) - 2, .4], [-22, top(-24) - 1, .4], [-28, top(-28) + 14, .4], [-44, top(-44) + 17, .4], hex, [0, 0, -6]);
    var tail = a0 - 1.5, tw = Math.max(5, hullAt(T1, a0 + 6)[0] - 2); o.box(F0, tail - 1, tail + 4, 7, 10, -tw, tw, '#c9ced0');
    var ink = new Shell(); hull(ink, T1, hex, 1.5); var rear = new Shell(), fr = new Shell(); [-1, 1].forEach(function (s) { wheel(rear, 0, s * W[2], wr, T1.wheels ? 11 : 9); }); wheel(fr, 0, 0, wr, T1.wheels ? 10 : 9);
    var sh = new Shell(); hull(sh, T1, hex, 0); [W[0], W[1]].forEach(function (x) { [-1, 1].forEach(function (s) { sh.box(F0, x - wr, x + wr, 0, wr * 1.8, s * W[2] - 5, s * W[2] + 5, hex); }); }); if (!T1.roof) sh.ball(-11, c + 13, 0, 8, hex, 1, 6); else sh.ball(-10, c, 0, 16, hex, .7, 7);
    return { body: o.geo(), ink: ink.geo(), rear: rear.geo(), front: fr.geo(), shade: sh.geo(), W: W, wr: wr, tail: tail, tw: tw, nx: T1.blower ? -30 : 24, ny: top(T1.blower ? -30 : 24) };
  }
  function noTex(t) { var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d'); c.fillStyle = INK3; c.beginPath(); c.arc(32, 32, 32, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(32, 32, 29, 0, 7); c.fill(); c.fillStyle = INK3; c.font = '700 42px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 32, 34); return tex(cv); }
  function tex(cv) { var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  function makeCar(col, ghosted) {
    var P = carParts(col), g = new THREE.Group(), lean = new THREE.Group(), M = ghosted ? new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .62 }) : R3.toon, add = function (geo, mat, to, x, y, z) { var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.renderOrder = 4; m.frustumCulled = false; to.add(m); return m; };
    g.add(lean); add(P.body, M, lean); if (!ghosted) add(P.ink, R3.inkM, lean); var c = { g: g, lean: lean, P: P, rear: add(P.rear, M, g, P.W[0], P.wr, 0), fl: add(P.front, M, g, P.W[1], P.wr, -P.W[2]), fr: add(P.front, M, g, P.W[1], P.wr, P.W[2]), roll: 0, spd: 0 };
    var n = add(new THREE.PlaneGeometry(17, 17), new THREE.MeshBasicMaterial({ map: noTex(TEAM[col % TEAM.length].no), transparent: true, opacity: ghosted ? .6 : 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), lean, P.nx, P.ny + 1.2, 0); n.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'YXZ'); n.rotation.set(-Math.PI / 2, -.09, -Math.PI / 2); n.renderOrder = 5;
    if (!ghosted) {
      c.shade = new THREE.Mesh(P.shade, R3.shadeM); c.shade.matrixAutoUpdate = false; c.shade.renderOrder = 2; c.shade.frustumCulled = false; R3.scene.add(c.shade);
      var b = new Pile3(TH); [-1, 1].forEach(function (s) { b.quad([P.tail - 1.6, 11, s * P.tw * .75 - 3.5], [P.tail - 1.6, 11, s * P.tw * .75 + 3.5], [P.tail - 1.6, 18, s * P.tw * .75 + 3.5], [P.tail - 1.6, 18, s * P.tw * .75 - 3.5], '#ff4a2a'); b.quad([P.tail - 2, 12.5, s * P.tw * .75 - 1.8], [P.tail - 2, 12.5, s * P.tw * .75 + 1.8], [P.tail - 2, 16.5, s * P.tw * .75 + 1.8], [P.tail - 2, 16.5, s * P.tw * .75 - 1.8], '#ffe08a'); b.disc(P.tail - 20, 0, s * P.tw * .7, 22, 9, '#ff6a4a', 0, 10); });
      c.brake = add(b.geo(), R3.glowM, lean); c.brake.visible = false; c.fire = add(R3.fireG, R3.flatM, lean, P.tail - 1, 11, 0); c.fire.visible = false; c.air = add(R3.airG, R3.airM, g, P.tail - 4, 0, 0); c.air.visible = false;
    }
    (ghosted ? R3.scene : R3.scene).add(g); return c;
  }

  /* ---------- signs: always turned to me, never smaller than a thumb ---------- */
  function signTex(kind, txt, blue) {
    var cv = document.createElement('canvas'); cv.width = 160; cv.height = 232; var c = cv.getContext('2d'); if (kind === 'flag') { c.fillStyle = '#4a2a3c'; c.fillRect(18, 10, 10, 222); c.fillStyle = INK3; c.fillRect(24, 8, 128, 92); for (var i = 0; i < 6; i++) for (var j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#fffaf0' : INK3; c.fillRect(28 + i * 20, 12 + j * 21, 20, 21); } return tex(cv); }
    c.fillStyle = INK3; c.fillRect(71, 140, 18, 92); c.fillStyle = '#fff2d6'; c.fillRect(74, 140, 12, 92); c.beginPath(); c.arc(80, 80, 78, 0, 7); c.fillStyle = INK3; c.fill(); c.beginPath(); c.arc(80, 80, 74, 0, 7); c.fillStyle = blue ? '#2f7be0' : '#dd3f28'; c.fill(); c.beginPath(); c.arc(80, 80, 55, 0, 7); c.fillStyle = '#fffaf0'; c.fill();
    c.fillStyle = INK3; c.font = '700 ' + (String(txt).length > 1 ? 76 : 96) + 'px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 80, 86); return tex(cv);
  }
  function drop(m) { if (!m) return; if (m.parent) m.parent.remove(m); m.traverse(function (e) { if (e.geometry && !e.geometry.keep) e.geometry.dispose(); if (e.material && !e.material.keep) { if (e.material.map) e.material.map.dispose(); e.material.dispose(); } }); }
  function setSigns() {
    R3.signs.forEach(function (s) { drop(s.m); }); R3.signs = []; var add = function (x, z, map, idx) { var m = new THREE.Sprite(new THREE.SpriteMaterial({ map: map, fog: false, alphaTest: .4 })); m.center.set(idx == null ? .13 : .5, 0); m.position.set(x, 0, z); m.renderOrder = 3; R3.scene.add(m); R3.signs.push({ m: m, x: x, z: z, idx: idx }); };
    tk().list.forEach(function (k) { var p = signXY(tk(), k); add(p.x, p.y / K, signTex('', climit(G, k.limit) + (roadAt(G, k.idx).lim || 0), inChic(G, k.idx)), k.idx); });
    drop(R3.flag); R3.flag = null; if (MAP.flagAt) { var q = tk().at(MAP.flagAt * tk().seg); add(q.x + Math.sin(q.a) * 90, q.y - Math.cos(q.a) * 90, signTex('flag')); var o = new Pile3(TH); for (var i = 0; i < 10; i++) for (var j = 0; j < 2; j++) ribbon(o, tk(), MAP.flagAt * tk().seg - 10 + j * 10, MAP.flagAt * tk().seg + j * 10, -64 + i * 12.8, -51.2 + i * 12.8, 2.2, (i + j) % 2 ? '#fffaf0' : INK3); R3.flag = new THREE.Mesh(o.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); R3.scene.add(R3.flag); }
  }

  /* ---------- build once per race, free everything at the end ---------- */
  function build() {
    var cv = document.createElement('canvas'), r; cv.id = 'road3d'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The road ahead');
    var soft = false; try { var g0 = document.createElement('canvas').getContext('webgl'), x0 = g0.getExtension('WEBGL_debug_renderer_info'); soft = !ROAD3D.pin && /swiftshader|llvmpipe|software|softpipe/i.test(String(g0.getParameter(x0 ? x0.UNMASKED_RENDERER_WEBGL : g0.RENDERER))); g0.getExtension('WEBGL_lose_context').loseContext(); } catch (e) { }   /* no graphics chip: no smoothing, plain pixels */
    if (!ROAD3D.pin || !ROAD3D.q) ROAD3D.q = full(); R3.low = full(); R3.n = 0;
    try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: !soft, stencil: true, powerPreference: 'high-performance' }); } catch (e) { ROAD3D.dead = true; return false; }
    cv.addEventListener('webglcontextlost', function () { if (R3.r !== r) return; ROAD3D.dead = true; stop(); buildMap(); }); cv.addEventListener('click', pick);
    $('#live').insertAdjacentElement('afterend', cv); var mini = document.createElement('canvas'); mini.id = 'mini3'; mini.setAttribute('aria-hidden', 'true'); $('#mapB').insertAdjacentElement('beforebegin', mini);
    R3.r = r; R3.cv = cv; R3.mini = mini; R3.miniT = 0; r.info.autoReset = true; r.setClearColor('#ffe9bd'); R3.scene = new THREE.Scene(); R3.scene.fog = new THREE.Fog('#f3e2c0', 1300, 9000); R3.camera = new THREE.PerspectiveCamera(50, 1, 24, 9800);
    R3.cam = {}; R3.whole = UI.whole ? 1 : 0; R3.puffs = []; R3.signs = []; R3.cars = []; R3.last = 0; R3.slow = 0; R3.ghost = null; R3.gk = ''; R3.bend = bends(tk());
    var step = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), 3, 1); step.minFilter = step.magFilter = THREE.NearestFilter; step.needsUpdate = true; R3.step = step;
    R3.toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: step }); R3.inkM = new THREE.MeshBasicMaterial({ color: INK3, side: THREE.BackSide }); R3.flatM = flat(); R3.flatM.keep = R3.toon.keep = R3.inkM.keep = true;
    R3.shadeM = paint(TH.ink, { opacity: .36, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp }); R3.glowM = flat({ transparent: true, opacity: .92, depthWrite: false }); R3.airM = flat({ transparent: true, opacity: .8, depthWrite: false }); R3.shadeM.keep = R3.glowM.keep = R3.airM.keep = true;
    var sun = new THREE.DirectionalLight('#fff1cf', 2.5); sun.position.set(LIGHT3[0], LIGHT3[1], LIGHT3[2]); R3.scene.add(sun, new THREE.HemisphereLight('#fff6e6', '#8a86b8', 1.35));
    var fire = new Pile3(TH); [['#ff7a2c', 5.6, 44], ['#ffd35a', 3.8, 28], ['#fffbe8', 2.2, 14]].forEach(function (q, k) { for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; fire.tri([-k * -.3, Math.sin(a) * q[1], Math.cos(a) * q[1]], [k * .3, Math.sin(b) * q[1], Math.cos(b) * q[1]], [-q[2], 0, 0], q[0]); } }); R3.fireG = fire.geo(); R3.fireG.keep = true;
    var air = new Pile3(TH); [[-22, 9], [-9, 24], [9, 26], [22, 11]].forEach(function (q) { for (var i = 0; i < 3; i++) { var x = -i * 52, w = 1.7 - i * .4, z = q[0] * (1 - i * .16), y = q[1]; air.quad([x, y, z - w], [x - 34, y, z * .9 - w * .5], [x - 34, y, z * .9 + w * .5], [x, y, z + w], '#ffffff'); air.quad([x, y - w, z], [x - 34, y - w * .5, z * .9], [x - 34, y + w * .5, z * .9], [x, y + w, z], '#ffffff'); } }); R3.airG = air.geo(); R3.airG.keep = true;
    /* land, road, people, shadows, sky */
    var o = new Pile3(TH), live = new Pile3(TH), sky = new Pile3(TH), t = tk(), sg = t.list.map(function (k) { var p = signXY(t, k); return { x: p.x, z: p.y / K }; }); road(o, t); R3.camera.aspect = 1; land3(o, live, t, TH, sg, sights()); sky3(sky);
    var still = function (m, k) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = k; R3.scene.add(m); return m; }; still(new THREE.Mesh(sky.geo(), flat({ fog: false, depthWrite: false })), .5);   /* behind everything, so it is painted after the land: only where it shows */
    var tiles = function (p, mat) { p.tiles(1200).forEach(function (g) { still(new THREE.Mesh(g, mat), 0).frustumCulled = true; }); }; tiles(o, flat({ side: THREE.FrontSide })); still(new THREE.Mesh(o.shadow(), R3.shadeM), 1);
    var lm = flat({ side: THREE.FrontSide }); R3.wave = { uT: { value: 0 }, uUp: { value: 0 } }; lm.onBeforeCompile = function (s) { s.uniforms.uT = R3.wave.uT; s.uniforms.uUp = R3.wave.uUp; s.vertexShader = 'attribute vec2 aw;uniform float uT;uniform float uUp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nif(aw.x>0.)transformed.y+=abs(sin(uT*8.+aw.y))*10.*uUp+max(0.,sin(uT*.9+aw.y*7.)-.9)*26.;else if(aw.x<0.){float k=-aw.x;transformed.y+=sin(uT*5.+aw.y-k*.16)*k*.13;transformed.z+=sin(uT*4.+aw.y-k*.12)*k*.3;}'); }; tiles(live, lm);
    var d = R3.dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .62, depthWrite: false }), 140); d.frustumCulled = false; d.renderOrder = 6; d.count = 0; d.setColorAt(0, new THREE.Color('#fff')); R3.scene.add(d);
    R3.ring = new THREE.Mesh(new THREE.RingGeometry(52, 59, 36), paint('#fffaf0', { opacity: .8 })); R3.ring.rotation.x = -Math.PI / 2; R3.ring.position.y = Y0 + .5; R3.ring.renderOrder = 3; R3.scene.add(R3.ring); R3.trails = new THREE.Group(); R3.scene.add(R3.trails); R3.path = null; R3.bars = new THREE.Group(); R3.scene.add(R3.bars);
    var mk = new Pile3(TH); mk.tri([0, 0, 0], [-15, 24, 0], [15, 24, 0], INK3); mk.tri([0, 5, .5], [-10, 21, .5], [10, 21, .5], COLS[G.cars[0].col].hex); R3.mark = new THREE.Mesh(mk.geo(), flat({ fog: false, depthTest: false })); R3.mark.renderOrder = 9; R3.scene.add(R3.mark); return true;
  }
  function stop() {
    if (!R3.r) { ROAD3D.on = false; return; } ROAD3D.on = false; $('#game').classList.remove('look3d', 'whole3'); R3.scene.traverse(function (e) { if (e.geometry) e.geometry.dispose(); if (e.material) { if (e.material.map) e.material.map.dispose(); e.material.dispose(); } if (e.isInstancedMesh) e.dispose(); });
    R3.fireG.dispose(); R3.airG.dispose(); R3.step.dispose(); var r = R3.r; R3.r = null; r.dispose(); if (!ROAD3D.dead) r.forceContextLoss(); R3.cv.remove(); R3.mini.remove(); R3.scene = R3.dust = R3.cars = R3.path = null; $('#mapB').textContent = UI.whole ? 'My car' : 'Whole track'; if (LIVE.cv) { $('#land')._t = null; }
  }
  ROAD3D.race = function () {   /* called whenever the table is built: a race on the first circuit is driven here, anything else on the flat table */
    if (ROAD3D.dead || !$('#title').hidden || G.track !== 'canyon' || G.full || G.leg) return stop(); if (!R3.r && !build()) return;
    ROAD3D.on = true; $('#game').classList.add('look3d'); if (R3.g0 !== G || !R3.cars.length) { R3.cars.forEach(function (c) { drop(c.g); drop(c.shade); }); R3.cars = G.cars.map(function (c) { return makeCar(c.col); }); drop(R3.ghost && R3.ghost.g); R3.ghost = makeCar(G.cars[0].col, true); R3.ghost.g.visible = false; R3.g0 = G; R3.cam = {}; R3.puffs = []; } setSigns(); ROAD3D.untrail(); ROAD3D.moving = true;
  };
  ROAD3D.size = function () { var c = R3.camera; R3.r.setPixelRatio(ROAD3D.q); R3.r.setSize(MAP.W, MAP.H, false); c.aspect = MAP.W / MAP.H; R3.cam.H = 0; ROAD3D.frame(0); };

  /* ---------- the camera ---------- */
  function solve(c, az, P, tan, asp, pts, lim, H0, H1) {   /* lowest height from which all pts lie inside lim (screen -1..1), car c at height lim.car on the screen */
    var be = Math.atan(-lim.car * tan), ca = Math.cos(az), sa = Math.sin(az), cp = Math.cos(P), sp = Math.sin(P), out = null;
    for (var H = H0; ; H *= 1.04) {
      H = Math.min(H, H1); var D = H / Math.tan(P + be), lo = -1e9, hi = 1e9, ok = true; for (var i = 0; i < pts.length; i++) {
        var q = pts[i], dx = q[0] - c.x, dz = q[1] - c.z, g = D + dx * ca + dz * sa, r = dz * ca - dx * sa, h = H - q[2], z = g * cp + h * sp, y = (g * sp - h * cp) / z / tan; if (z < 40 || y > (q[4] || lim.top) || y < lim.low) ok = false; if (z < 40) continue; var k = z * tan * asp; var sd = q[3] || lim.side; lo = Math.max(lo, r - k * (sd[1] || sd)); hi = Math.min(hi, r - k * (sd[1] ? sd[0] : -sd));
      } out = { H: H, D: D, s: lo > hi ? (lo + hi) / 2 : clamp(0, lo, hi), ok: ok && lo <= hi }; if (out.ok || H >= H1) return out;
    }
  }
  function frameFor(p, lane, extra, H1) {   /* where the camera wants to be for a car on space p: my road, the next corner with its sign, and extra points [x, z, height] */
    var wide = isWide(), h = MAP.H, tan = Math.tan((wide ? 21 : 27) / 57.2958), asp = MAP.W / h, y = function (px) { return 1 - 2 * px / h; }, low = wide ? 172 : MAP.pb + 8, lim = { top: y(wide ? 66 : MAP.pt + 16), low: y(h - (wide ? 60 : 14)), car: y(h - low - (wide ? 34 : 34)), side: wide ? 1 - 2 * MAP.px / MAP.W : .8 };
    var me = at3(p, lane), at = Math.round(p), end = total(G), nc = nextCorner(Math.max(at, 0) === at ? at : -1), d = nc ? nc.p - p : 8, seg = tk().seg;
    if (nc && at < 0) { nc = nextCorner(at); d = nc.p - p; } if (nc && nc.p > end) { d = end - p; nc = null; } if (p >= end - .01) return home(p, me, lim, tan, asp, y, wide, h);
    var goal = tk().at((p + d) * seg), k = nc && cornerAt(((nc.p % tk().N) + tk().N) % tk().N), sg = k && signXY(tk(), k), foot = null, pts = [[me.x, me.z, 0, wide ? .5 : .36]], dirs = 0, w = 0, dir = function (q, m) { dirs += m * turn(Math.atan2(q.z - me.z, q.x - me.x) - me.a); w += m; };
    [1, 2, 3, 4, 5].forEach(function (n) { var q = at3(p + n, .5); pts.push([q.x, q.z, 0]); }); dir(at3(p + 2.5, .5), 1); dir(at3(p + 5, .5), 1); dir({ x: goal.x, z: goal.y }, 1.6); pts.push([goal.x, goal.y, 0]); if (sg) pts.push(foot = [sg.x, sg.y / K, 0, 0, y(wide ? 196 : MAP.pt + 66)]);   /* the foot so low that the whole sign fits under the faces */
    var az = me.a + clamp(dirs / w, -1.05, 1.05), P = (wide ? 17 : 19) / 57.2958; pts = pts.concat(extra || []); var s = null, H0 = wide ? 150 : 128, look = [[P, 1]];
    /* a phone: flatter if that brings the camera nearer to my car, and the sign may stand in the free strip right of the rivals' faces */
    if (!wide) look.push([.28, 1.04], [.23, 1.1]); look.slice().forEach(function (l) { (foot && !wide && G.cars.length < 5 ? [0, 1] : [0]).forEach(function (strip) { if (foot) { foot[3] = strip ? [2 * 306 / MAP.W - 1 + .1, .86] : 0; foot[4] = y(MAP.pt + (strip ? 8 : 66)); if (wide) foot[4] = y(196); } var t = solve(me, az, l[0], tan, asp, pts, lim, H0, H1 || 760), far = Math.hypot(t.H, t.D) * l[1] * (t.ok ? 1 : 9); if (!s || far < s.far * (s.ok ? .97 : 1)) { s = t; s.far = far; P = l[0]; } }); });
    if (foot && !s.ok) { foot[3] = 0; foot[4] = y(wide ? 196 : MAP.pt + 66); P = (wide ? 17 : 19) / 57.2958; } if (!s.ok) { s = solve(me, az, P * 1.5, tan, asp, pts, lim, 165, 900); P *= 1.5; }
    return { me: me, az: az, P: P, H: s.H, s: s.s, ok: s.ok, lim: lim, tan: tan, asp: asp, y: y, wide: wide, h: h, goal: nc ? nc.p : end, see: pts };
  }
  function home(p, me, lim, tan, asp, y, wide, h) {   /* over the line: my car from the front, the arch and the stands behind it */
    var q = tk().at(0), az = Math.atan2(q.y - me.z, q.x - me.x), P = 15 / 57.2958, pts = [[me.x, me.z, 0, .4], [q.x, q.y, 170, .6]]; lim.car = y(h - (wide ? 260 : 95)); var s = solve(me, az, P, tan, asp, pts, lim, 90, 420); return { me: me, az: az, P: P, H: s.H, s: s.s, ok: s.ok, lim: lim, tan: tan, asp: asp, y: y, wide: wide, h: h, goal: -99, see: pts };
  }
  function eye(w, cam) { var D = cam.H / Math.tan(cam.P + Math.atan(-w.lim.car * w.tan)), ca = Math.cos(cam.az), sa = Math.sin(cam.az); return [w.me.x - ca * D - sa * cam.s, cam.H, w.me.z - sa * D + ca * cam.s]; }
  function sights() {   /* how high something may stand on every patch of land without getting between me and my road, for each space of the lap */
    var M = {}, C = 40, cap = function (x, z, h) { var k = Math.round(x / C) + ',' + Math.round(z / C); if (!(M[k] < h)) M[k] = h; }; for (var p = -4; p < tk().N; p++) { var w = frameFor(p, .5), e = eye(w, w); w.see.forEach(function (q) { var n = Math.ceil(Math.hypot(q[0] - e[0], q[1] - e[2]) / 25); for (var i = 0; i < n; i++) { var t = i / n; cap(e[0] + (q[0] - e[0]) * t, e[2] + (q[1] - e[2]) * t, e[1] * .84 + (q[2] - e[1] * .84) * t); } });
      for (var g = 0; g < 460; g += 30) for (var u = -g * .62 - 60; u <= g * .62 + 60; u += 30) cap(e[0] + Math.cos(w.az) * g - Math.sin(w.az) * u, e[2] + Math.sin(w.az) * g + Math.cos(w.az) * u, 48); }   /* and nothing tall right before the lens */
    return function (x, z, rad) { var m = 1e9, a = Math.round(x / C), b = Math.round(z / C), n = Math.ceil((rad || 0) / C); for (var i = -n; i <= n; i++) for (var j = -n; j <= n; j++) m = Math.min(m, M[(a + i) + ',' + (b + j)] || 1e9); return m; };
  }
  function aim(dt) {
    var v = UI.vis[UI.seat], cam = R3.cam, still = CALM && v.dest != null && cam.H, go = v.dest != null && !still, pts = [], gh; if (v.dest == null) { cam.p0 = v.p; cam.l0 = v.lane || 0; }
    if (MAP.ghost) { gh = at3(MAP.ghost.to, laneFor(MAP.ghost.i, MAP.ghost.to)); pts.push([gh.x, gh.z, 20]); } if (still) { gh = at3(v.dest, .5); pts.push([gh.x, gh.z, 20]); }
    var a = UI.act, near = null; if (a >= 0 && a !== UI.seat && UI.vis[a] && !UI.vis[a].gone) { var o = UI.vis[a], t = o.dest != null ? o.dest : o.p; if (Math.max(o.p, t) - v.p > -3.2 && Math.min(o.p, t) - v.p < 9) { near = at3(clamp(o.p, v.p - 3, v.p + 9), o.lane || 0); pts.push([near.x, near.z, 24]); if (o.dest != null) { t = at3(clamp(t, v.p - 3, v.p + 9), .5); pts.push([t.x, t.z, 24]); } } }
    var s = frameFor(still ? cam.p0 : v.p, still ? cam.l0 : v.lane || 0, pts, near ? 620 : 760), me = s.me, az = s.az, P = s.P, lim = s.lim, tan = s.tan, asp = s.asp, y = s.y, wide = s.wide, h = s.h; if (go) s.H = Math.max(135, s.H * .86);
    var cut = !cam.H || !dt || CALM, f = function (tau) { return cut ? 1 : 1 - Math.exp(-dt / tau); }; if (cut) { cam.az = az; cam.H = s.H; cam.s = s.s; cam.P = P; cam.f = 0; }
    else { cam.az += turn(az - cam.az) * f(.42); cam.H += (s.H - cam.H) * f(.5); cam.s += (s.s - cam.s) * f(.5); cam.P += (P - cam.P) * f(.5); cam.f += ((go ? 1 : 0) - cam.f) * f(.35); }
    var e = eye(s, cam), pitch = cam.P, yaw = cam.az, fov = 2 * Math.atan(tan) * 57.2958;
    /* the whole track: the same place seen from high up in the south */
    var want = UI.whole ? 1 : 0; $('#game').classList.toggle('whole3', !!want); R3.whole = cut || CALM ? want : clamp(R3.whole + (want ? 1 : -1) * dt / .8, 0, 1); var b = R3.whole * R3.whole * (3 - 2 * R3.whole);
    if (b > 0) { var A = { x: (MAP.box[0] + MAP.box[2]) / 2, z: MAP.box[3] / K }, Q = [], P2 = 1.02; for (var i = 0; i < tk().dense.length; i += 12) Q.push([tk().dense[i][0], tk().dense[i][1], 0]); R3.signs.forEach(function (g) { Q.push([g.x + 60, g.z, 150], [g.x - 60, g.z, 150]); }); Q.push([1437, 119, 260]); var z = solve(A, -Math.PI / 2, P2, tan, asp, Q, { top: y(wide ? 70 : MAP.pt + 14), low: -1, car: y(h - (wide ? 150 : 30)), side: wide ? lim.side : .93 }, 400, 5200), D2 = z.H / Math.tan(P2 + Math.atan(-y(h - (wide ? 150 : 30)) * tan)); e = [e[0] + (A.x + z.s - e[0]) * b, e[1] + (z.H - e[1]) * b, e[2] + (A.z + D2 - e[2]) * b]; pitch += (P2 - pitch) * b; yaw += turn(-Math.PI / 2 - yaw) * b; }
    var c = R3.camera; c.fov = fov * (1 + (CALM ? 0 : .07 * cam.f * (1 - b))); c.position.set(e[0], e[1], e[2]); c.lookAt(e[0] + Math.cos(yaw) * Math.cos(pitch), e[1] - Math.sin(pitch), e[2] + Math.sin(yaw) * Math.cos(pitch)); c.updateProjectionMatrix(); c.updateMatrixWorld(); R3.goal = s.goal; ROAD3D.fit = s.ok;
    ROAD3D.moving = Math.abs(turn(az - cam.az)) > .002 || Math.abs(s.H - cam.H) > .6 || Math.abs(s.s - cam.s) > .6 || R3.whole !== want;
  }
  var v3 = null; function onScreen(x, y, z) { v3 = v3 || new THREE.Vector3(); v3.set(x, y, z).applyMatrix4(R3.camera.matrixWorldInverse); var back = v3.z > -1, d = -v3.z; v3.applyMatrix4(R3.camera.projectionMatrix); return { x: (back ? -v3.x : v3.x) * MAP.W / 2 + MAP.W / 2, y: MAP.H / 2 - (back ? -1 : v3.y) * MAP.H / 2, d: d, back: back }; }

  /* ---------- what lies on the road for this choice: the way, the landing space, the corner line in green or red ---------- */
  function preview() {
    var g = MAP.ghost, bad = MAP.tags.filter(function (t) { return t.idx != null && /bad|good/.test(t.cls || ''); }), key = (g ? [g.i, g.from, g.to].join() : '') + '|' + bad.map(function (t) { return t.idx + t.cls; }).join(); if (key === R3.gk) return; R3.gk = key; drop(R3.path); R3.path = null; while (R3.bars.children.length) drop(R3.bars.children[0]);
    bad.forEach(function (t) { var o = new Pile3(TH), f = /bad/.test(t.cls) ? '#ff3b1f' : '#35c46f'; ribbon(o, tk(), t.idx * tk().seg - 15, t.idx * tk().seg + 15, -66, 66, 2.9, f); var m = new THREE.Mesh(o.geo(), flat({ transparent: true, opacity: .72, depthWrite: false })); m.renderOrder = 3; R3.bars.add(m); });
    R3.ghost.g.visible = !!g; if (!g) return; var ln = laneFor(g.i, g.to), s = tk().seg, w = ln ? 24 : -24, o = new Pile3(TH), spin = bad.some(function (t) { return /spin/.test(t.txt); }), f = spin ? '#ff6a4a' : '#ffe08a', a = (g.to + .02) * s, b = (g.to + 1 - .02) * s;
    for (var q = (g.from + 1.12) * s; q < (g.to - .1) * s; q += 30) ribbon(o, tk(), q, q + 13, w - 4, w + 4, 3, '#fffaf0'); ribbon(o, tk(), a, b, w - 30, w + 30, 3, f); [[a, a + 6, w - 30, w + 30], [b - 6, b, w - 30, w + 30], [a, b, w - 30, w - 24], [a, b, w + 24, w + 30]].forEach(function (z) { ribbon(o, tk(), z[0], z[1], z[2], z[3], 3.2, '#fffaf0'); });
    R3.path = new THREE.Mesh(o.geo(), flat({ transparent: true, opacity: .82, depthWrite: false })); R3.path.renderOrder = 3; R3.scene.add(R3.path); var e = at3(g.to, ln); R3.ghost.g.position.set(e.x, Y0, e.z); R3.ghost.g.rotation.y = -e.a; R3.ghost.g.scale.setScalar(.94);
  }
  ROAD3D.trail = function (i, a, b) { var o = new Pile3(TH), w = UI.vis[i].lane ? 24 : -24; ribbon(o, tk(), (a + .5) * tk().seg, (b + .5) * tk().seg, w - 4, w + 4, 2.3, COLS[G.cars[i].col].hex); var m = new THREE.Mesh(o.geo(), flat({ transparent: true, opacity: .55, depthWrite: false })); m.renderOrder = 1; R3.trails.add(m); };
  ROAD3D.untrail = function () { while (R3.trails.children.length) drop(R3.trails.children[0]); };

  /* ---------- smoke, dust, sparks: round puffs that grow and are gone ---------- */
  ROAD3D.puff = function (x, y, n, o) { o = o || {}; smoke(x, 20, y / K, Math.ceil(n / 2), { r: (o.r || 5) * .5, g: (o.g || 14) * .55, w: 26, c: o.c, d: .8 }); };
  function smoke(x, y, z, n, o) { if (noAnim() || CALM) return; for (var i = 0; i < n; i++) R3.puffs.push({ x: x + (Math.random() - .5) * (o.w || 12), y: y + Math.random() * 6, z: z + (Math.random() - .5) * (o.w || 12), vx: (o.vx || 0) + (Math.random() - .5) * 24, vy: 10 + Math.random() * 16, vz: (o.vz || 0) + (Math.random() - .5) * 24, r: (o.r || 5) * (.7 + Math.random() * .6), g: o.g || 16, t: 0, d: (o.d || 1) * (.8 + Math.random() * .4), c: o.c || '#fff6e6' }); if (R3.puffs.length > 140) R3.puffs.splice(0, R3.puffs.length - 140); }
  function puffs(dt) { var m = R3.dust, X = R3.mx = R3.mx || new THREE.Matrix4(), C = R3.cx = R3.cx || new THREE.Color(), k = 0; R3.puffs = R3.puffs.filter(function (p) { p.t += dt / p.d; return p.t < 1; }); R3.puffs.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.g * dt; var r = p.r * (p.t > .55 ? 1 - Math.pow((p.t - .55) / .45, 2) : 1); X.makeScale(r, r * .9, r); X.setPosition(p.x, p.y, p.z); m.setMatrixAt(k, X); m.setColorAt(k++, C.set(p.c)); }); m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }

  /* ---------- one frame ---------- */
  var SH = null;
  function drawCars(dt) {
    if (!SH) SH = new THREE.Matrix4().set(1, -LIGHT3[0] / LIGHT3[1], 0, 0, 0, 0, 0, SHADE3Y + .1, 0, -LIGHT3[2] / LIGHT3[1], 1, 0, 0, 0, 0, 1);
    var t = LIVE.t, V1 = UI.vis, big = 1 + R3.whole * (isWide() ? .3 : .8), s = tk().seg; V1.forEach(function (v, i) {
      var c = R3.cars[i]; if (!c) return; c.g.visible = c.shade.visible = !v.gone; if (v.gone) return; var q = at3(v.p, v.lane || 0), sp = v.spd || 0, bend = R3.bend((v.p + .5) * s), fast = Math.min(1, sp * 90), still = noAnim() || CALM;
      var acc = dt ? (sp - c.spd) / dt : 0; c.spd = sp; c.dive = (c.dive || 0) + (clamp(acc * 9, -1, 1) - (c.dive || 0)) * Math.min(1, dt * 9); c.tilt = (c.tilt || 0) + (clamp(bend, -1, 1) * fast - (c.tilt || 0)) * Math.min(1, dt * 7); if (still) c.dive = c.tilt = 0;
      c.g.position.set(q.x, Y0 + (still ? 0 : Math.abs(Math.sin(t * 34 + i)) * (sp ? .7 : .25)), q.z); c.g.rotation.y = -(q.a + (v.rot || 0) / 57.2958 + c.tilt * .1); c.g.scale.setScalar(.94 * big); c.lean.rotation.set(-c.tilt * .17, 0, c.dive * .05);
      var ro = -v.p * s / c.P.wr; c.rear.rotation.z = ro; var st = -clamp(bend * 1.1, -.5, .5) - (v.rot ? .4 : 0); [c.fl, c.fr].forEach(function (w) { w.rotation.set(0, st, ro, 'YXZ'); });
      c.g.updateMatrixWorld(true); c.shade.matrix.multiplyMatrices(SH, c.g.matrixWorld); c.shade.matrixWorldNeedsUpdate = true;
      var left = v.dest != null ? Math.abs(v.dest - v.p) : 9; c.brake.visible = !!(v.rot || sp > 0 && left < 1.6 && acc < 0); c.fire.visible = v.fire != null && t - v.fire < 2.4; if (c.fire.visible) c.fire.scale.set(.8 + Math.random() * .5, .9 + Math.random() * .25, .9 + Math.random() * .25);
      var tail = V1.some(function (o, j) { var d = v.p - o.p; return j !== i && !o.gone && o.p >= 0 && d > .5 && d < 1.6; }); c.air.visible = !!(v.slip || tail); if (c.air.visible) { c.air.position.x = c.P.tail - 4 - (still ? 0 : t * (v.slip ? 260 : 120) % 52); c.air.scale.set(v.slip ? 1.5 : sp ? .9 : .5, 1, 1); }
      if (!dt || CALM) return; var bx = q.x + Math.cos(q.a) * c.P.tail, bz = q.z + Math.sin(q.a) * c.P.tail, back = { vx: -Math.cos(q.a) * 40, vz: -Math.sin(q.a) * 40 };
      if (sp && Math.random() < dt * 26) smoke(bx, 6, bz, 1, Object.assign(back, { r: 3.5, g: 14, c: '#efe2dc', d: .6 })); if (sp && Math.abs(bend) > .3 && Math.random() < dt * 34) smoke(bx, 4, bz, 1, { r: 6, g: 26, c: '#e6c98e', d: .9, w: 34 }); if (v.rot && Math.random() < dt * 45) smoke(q.x, 3, q.z, 1, { r: 5, g: 17, w: 84, c: '#ffffff', d: .9 });   /* the spinning car stays visible in its smoke */
      if (!sp && Math.random() < dt * 1.2) smoke(bx, 6, bz, 1, { r: 1.2, g: 4, c: '#f1e6e2', d: .6 }); if (v.eng <= 1 && Math.random() < dt * 6) smoke(q.x + Math.cos(q.a) * 26, 26, q.z + Math.sin(q.a) * 26, 1, { r: 3, g: 12, c: '#ffffff', d: .9 });
    });
    var r = UI.vis[MAP.ring]; R3.ring.visible = !!(r && !r.gone && (UI.busy || R3.whole > .5)); if (R3.ring.visible) { q = R3.cars[MAP.ring].g.position; R3.ring.position.set(q.x, Y0 + .4, q.z); R3.ring.scale.setScalar(big * (1 + (CALM ? 0 : Math.sin(t * 4) * .04))); }
    var me = UI.vis[UI.seat], gh = MAP.ghost && R3.ghost.g.position; R3.mark.visible = !!(gh || R3.whole > .5 && !me.gone);   /* the arrow: here my car would stop; on the whole track also: this one is mine */
    if (R3.mark.visible) { q = gh || R3.cars[UI.seat].g.position; R3.mark.position.set(q.x, 46 * big + (CALM ? 0 : Math.abs(Math.sin(t * 3)) * 8), q.z); R3.mark.quaternion.copy(R3.camera.quaternion); R3.mark.scale.setScalar(Math.max(1, onScreen(q.x, 40, q.z).d * 2 * Math.tan(R3.camera.fov / 114.5916) * (isWide() ? 36 : 24) / MAP.H / 24)); }
  }
  function drawSigns() {
    var h = MAP.H, tan = Math.tan(R3.camera.fov / 114.5916), at = ((R3.goal % tk().N) + tk().N) % tk().N; R3.signs.forEach(function (g) { var p = onScreen(g.x, 0, g.z), next = g.idx === at || g.idx == null, px = isWide() ? next ? 74 : 40 : next ? 44 : 26, w = Math.max(74, p.d * 2 * tan * px / h) * (next && !CALM && MAP.tags.some(function (t) { return t.idx === g.idx && /bad|good/.test(t.cls || ''); }) ? 1.06 + Math.sin(LIVE.t * 6) * .06 : 1); w = Math.min(w, p.d * 2 * tan * (isWide() ? 118 : 60) / h); g.m.scale.set(w, w * 1.45, 1); g.top = w * 1.45; g.m.material.depthTest = !next; g.m.visible = next || p.d > R3.cam.H * 3.2 || R3.whole > .5;   /* a sign I have passed does not stand before the lens */ });
  }
  function miniMap() {
    var m = R3.mini, b = MAP.box, wd = isWide() ? 200 : 86, ht = Math.round(wd * (b[3] - b[1]) / K / (b[2] - b[0])), d = Math.min(2, window.devicePixelRatio || 1); if (m.width !== wd * d) { m.width = wd * d; m.height = ht * d; m.style.width = wd + 'px'; m.style.height = ht + 'px'; } var c = m.getContext('2d'), k = wd * d / (b[2] - b[0]), X = function (x) { return (x - b[0]) * k; }, Z = function (z) { return (z - b[1] / K) * k; };
    c.clearRect(0, 0, m.width, m.height); c.lineJoin = 'round'; [[INK3, 5.2], ['#fff6e2', 2.8]].forEach(function (q) { c.beginPath(); tk().dense.forEach(function (p, i) { if (i % 4) return; c[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1])); }); c.closePath(); c.strokeStyle = q[0]; c.lineWidth = q[1] * d * wd / 86; c.stroke(); }); tk().list.forEach(function (q) { var e = tk().at(q.idx * tk().seg); c.fillStyle = '#dd3f28'; c.beginPath(); c.arc(X(e.x), Z(e.y), 2.4 * d * wd / 100, 0, 7); c.fill(); });
    UI.vis.map(function (v, i) { return i; }).sort(function (a, b) { return (a === UI.seat) - (b === UI.seat); }).forEach(function (i) { var v = UI.vis[i]; if (v.gone) return; var q = at3(v.p, v.lane || 0), r = (i === UI.seat ? 5 : 3.8) * d * Math.sqrt(wd / 86); c.beginPath(); c.arc(X(q.x), Z(q.z), r, 0, 7); c.fillStyle = COLS[G.cars[i].col].hex; c.fill(); c.lineWidth = 1.6 * d; c.strokeStyle = i === UI.seat || i === UI.act ? '#ffffff' : INK3; c.stroke(); });
  }
  function full() { return Math.min(2, window.devicePixelRatio || 1); }
  function sharp(q) { if (q === ROAD3D.q || ROAD3D.pin) return; ROAD3D.q = q; R3.r.setPixelRatio(q); R3.r.setSize(MAP.W, MAP.H, false); }
  ROAD3D.frame = function (dt) {
    if (!ROAD3D.on || !G || !UI.vis[UI.seat]) return; var now = performance.now(), gap = now - R3.last; if (dt && R3.slow > 42 && !UI.busy && !ROAD3D.moving && gap < 160) return; R3.last = now;   /* a slow machine rests while I think */
    if (dt && (UI.busy || ROAD3D.moving)) { if (gap < 900) R3.slow = R3.slow * .85 + gap * .15; var min = Math.min(full(), isWide() ? 1 : 1.5); if (++R3.n > 12 && R3.slow > 42 && R3.low > min) { R3.low = Math.max(min, R3.low - .25); R3.n = 0; } sharp(R3.low); } else { R3.n = 0; if (dt) sharp(full()); }   /* too slow: fewer pixels while cars move, never coarse, and sharp again when I choose */
    aim(dt); drawCars(dt); preview(); drawSigns(); puffs(dt); if (R3.path) R3.path.material.opacity = CALM ? .82 : .72 + Math.sin(LIVE.t * 5) * .16; R3.wave.uT.value = LIVE.t; R3.wave.uUp.value = CALM ? 0 : LIVE.cheer;
    R3.r.render(R3.scene, R3.camera); R3.calls = R3.r.info.render.calls; R3.tris = R3.r.info.render.triangles; R3.ms = performance.now() - now; if (now - R3.miniT > 90 || !dt) { R3.miniT = now; miniMap(); } ROAD3D.tags();
  };

  /* ---------- the notes: at their sign or car, always inside the free part of the screen, never on my car ---------- */
  ROAD3D.tags = function () {
    var box = $('#tags'), list = UI.whole ? [] : MAP.tags, h = list.map(function (t) { return '<span class="tag ' + (t.cls || '') + '">' + esc(t.txt) + '</span>'; }).join(''); if (box._h !== h) { box.innerHTML = h; box._h = h; } if (!list.length) return;
    var w = isWide(), pad = w ? MAP.px : 6, top = w ? 62 : MAP.pt + 4, low = w ? 150 : 30, put = [$('#mapB'), R3.mini].filter(function (e) { return e.offsetWidth; }).map(function (e) { return { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight }; }), me = UI.vis[UI.seat]; if (!me.gone && list[0].idx != null) { var q = at3(me.p, me.lane || 0), c = onScreen(q.x, 14, q.z), k = 60 * MAP.H / 2 / Math.tan(R3.camera.fov / 114.5916) / c.d; put.push({ x: c.x - k * .7, y: c.y - k * .6, w: k * 1.4, h: k * 1.3 }); }
    if (R3.mark.visible) { q = R3.mark.position; c = onScreen(q.x, q.y, q.z); k = w ? 22 : 15; put.push({ x: c.x - k, y: c.y - k * 1.9, w: k * 2, h: k * 3, m: .25 }); }   /* rather over the arrow than over a car */
    R3.cars.concat(R3.ghost).forEach(function (o) { if (!o.g.visible) return; q = o.g.position; c = onScreen(q.x, 14, q.z); if (c.back) return; k = 50 * MAP.H / 2 / Math.tan(R3.camera.fov / 114.5916) / c.d; put.push({ x: c.x - k, y: c.y - k * .6, w: k * 2, h: k * 1.2 }); });
    list.forEach(function (t, n) {
      var e = box.children[n], ew = e.offsetWidth, eh = e.offsetHeight, sg = t.idx != null && R3.signs.filter(function (s) { return s.idx === t.idx; })[0], p = onScreen(t.x, sg ? sg.top : 58, t.y / K), z0 = null; if (sg && (!sg.m.visible || p.back || p.x < 0 || p.x > MAP.W || p.y > MAP.H * .8)) { sg = null; z0 = R3.cars[UI.act >= 0 ? UI.act : UI.seat].g.position; p = onScreen(z0.x, 58, z0.z); }   /* the sign is behind me already: the note stands at the car */
      var at = [[p.x - ew / 2, p.y - eh - 5]], x, y, least = 1e9;
      if (sg) { var m = onScreen(t.x, sg.top * .66, t.y / K), half = m.y - p.y + 4; put.push({ x: m.x - half, y: m.y - half, w: half * 2, h: half * 2, m: 3 }); at.push([m.x - half - ew - 7, m.y - eh / 2], [m.x + half + 7, m.y - eh / 2], [m.x - half - ew - 7, m.y + half - eh], [m.x + half + 7, m.y + half - eh], [m.x - ew / 2, m.y + half + 6]); } else at.push([p.x - ew / 2, p.y + 80]);
      at.forEach(function (q, k) { var u = clamp(q[0], pad, MAP.W - ew - pad), z = clamp(q[1], top, MAP.H - eh - low), hit = (k > 4 ? 400 : k) + Math.hypot(u - q[0], z - q[1]) * .5; put.forEach(function (r) { var a = Math.min(u + ew, r.x + r.w) - Math.max(u, r.x), b = Math.min(z + eh, r.y + r.h) - Math.max(z, r.y); if (a > 0 && b > 0) hit += (200 + a * b) * (r.m || 1); }); if (hit < least) { least = hit; x = u; y = z; } });   /* above, beside or below its sign: the first side where nothing lies */
      put.push({ x: x, y: y, w: ew, h: eh }); e.style.translate = Math.round(x) + 'px ' + Math.round(y) + 'px';
    });
  };
  function pick(e) {   /* a tap on a car or a sign says the same as on the flat table */
    if (UI.busy) return; var b = R3.cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = null, near = function (p, r, f) { var d = Math.hypot(p.x - x, p.y - y); if (!p.back && d < r && (!best || d < best.d)) best = { d: d, f: f }; };
    UI.vis.forEach(function (v, i) { if (v.gone) return; var q = at3(v.p, v.lane || 0); near(onScreen(q.x, 14, q.z), 44, function () { if (i !== UI.seat) rivalSheet(i); else say('This is your car.'); }); }); R3.signs.forEach(function (s) { near(onScreen(s.x, s.top * .7, s.z), 40, function () { if (s.idx != null) say('Corner limit ' + (climit(G, cornerAt(s.idx).limit) + (roadAt(G, s.idx).lim || 0)) + ': each point faster costs 1 heat.'); }); }); if (best) best.f();
  }
})();

/* What the rules lay on the road, for ?look=3d: water, gravel, tunnels, blue kerbs and the bridge of the added circuits; road signs, rivals' lines and weather of the full race.
   Drawing only: it reads TRACKDEFS, G.roads, G.leg, G.press and G.weather. ribbon(pile, circuit, from, to, a, b, height, colour, step) is the painter of road3d.js. */
function span3(tk, list, f) { (list || []).forEach(function (q) { f(q[0] * tk.seg, (q[1] + 1) * tk.seg, q); }); }
function stones3(o, tk, a, b, off, w, rib) {   /* loose gravel */
  var r = rng(17 + Math.round(a)), F = ['#7a4c26', '#e3bd84', '#d39a58', '#8f5f33']; rib(o, tk, a, b, off - w / 2, off + w / 2, 1.74, '#a8713c'); rib(o, tk, a + 5, b - 5, off - w / 2 + 6, off + w / 2 - 6, 1.76, '#c08a4e');
  for (var s = a; s < b - 6; s += 5) for (var i = 0; i < w / 34; i++) { var q = tk.at(s + r() * 5), v = off + (r() - .5) * (w - 10), k = 2 + r() * 3.4; o.disc(q.x - Math.sin(q.a) * v, 1.82, q.y + Math.cos(q.a) * v, k * 1.3, k, F[Math.floor(r() * 4)], r() * 3, 5); }
}
function circuit3(o, tk, th, rib, veil, kit) {   /* what belongs to the circuit itself. veil(pile, points, radius) = a thing that turns to glass when it stands between me and my car */
  var def = TRACKDEFS[tk.id], r = rng(5);
  span3(tk, def.flood, function (a, b) {   /* a sheet of water, brighter in the middle, with ripples */
    rib(o, tk, a, b, function (s) { return -60 + 4 * Math.sin(s / 23); }, function (s) { return 60 + 4 * Math.sin(s / 19); }, 1.78, '#2f7f9c'); rib(o, tk, a + 8, b - 8, function (s) { return -49 + 5 * Math.sin(s / 31); }, function (s) { return 47 + 5 * Math.sin(s / 27); }, 1.8, '#4fa9c4');
    for (var s = a + 10; s < b - 34; s += 9) { var w = (r() - .5) * 92; rib(o, tk, s, s + 14 + r() * 22, w, w + 2.6, 1.84, r() > .4 ? '#a9dfe8' : '#e9fbff', 7); }
  });
  if (def.gravel) { span3(tk, def.gravel.both, function (a, b) { stones3(o, tk, a, b, 0, 122, rib); }); span3(tk, def.gravel.out, function (a, b) { stones3(o, tk, a, b, 32, 60, rib); }); }
  (def.chic || []).forEach(function (q) { var a = (tk.list[q[0]].idx - 1) * tk.seg, b = (tk.list[q[1]].idx + 1) * tk.seg, n = Math.round((b - a) / 20); [-1, 1].forEach(function (d) { for (var i = 0; i < n; i++) rib(o, tk, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, d * 60, d * 76, 2.5, i % 2 ? '#fff2d6' : '#2f7be0', 12); }); });
  span3(tk, def.tunnel, function (a, b) {   /* the roof is taken off: dark road, lamps, low walls, rock rising outside, a stone gate at each end */
    rib(o, tk, a, b, -70, 70, 1.72, '#3a3450'); rib(o, tk, a, b, -62, 62, 1.74, '#2c2542'); for (var s = a + tk.seg / 2; s < b; s += tk.seg) { var q = tk.at(s); o.disc(q.x, 1.8, q.y, 46, 40, '#40375a', q.a, 14); o.disc(q.x, 1.82, q.y, 28, 24, '#544868', q.a, 12); }
    [-1, 1].forEach(function (d) {
      var P = function (s, v, y) { var q = tk.at(s); return [q.x - Math.sin(q.a) * v * d, y, q.y + Math.cos(q.a) * v * d]; }, out = function (s) { var w = 210; while (w > 96) { var p = P(s, w, 0); if (kit.away(p[0], p[2]) > w - 8) break; w -= 14; } return w; }, st = 26, h0, w0;
      for (var s = a; s < b - 1; s += st) { var e = Math.min(b, s + st), w1 = w0 || out(s), w2 = out(e), h1 = h0 || 24, h2 = e >= b - 1 ? 24 : 18 + r() * 14, m = P(s, 100, -40); w0 = w2; h0 = h2; o.quad(P(s, 72, 0), P(e, 72, 0), P(e, 72, 17), P(s, 72, 17), '#8d8598', P(s, 90, 5)); o.quad(P(s, 72, 17), P(e, 72, 17), P(e, 80, 17), P(s, 80, 17), '#b5adbd', m); var g1 = 80 + (w1 - 80) * .4, g2 = 80 + (w2 - 80) * .4; o.quad(P(s, 80, 17), P(e, 80, 17), P(e, g2, h2), P(s, g1, h1), mix(th.ink, '#8d94a8', .62), m); o.quad(P(s, g1, h1), P(e, g2, h2), P(e, w2, -1), P(s, w1, -1), mix(th.ink, '#7d8a80', .7), m); }
      for (s = a + tk.seg / 2; s < b; s += tk.seg) { var L0 = P(s, 70, 0); o.ball(L0[0], 22, L0[2], 5.5, '#ffe08a', 1, 6); }
    });
    [a, b].forEach(function (s, k) {   /* the gate: rough blocks, a round opening */
      var q = tk.at(s), fr = { x: q.x, z: q.y, a: q.a }, g = new Pile3(th), n = 9, i, P = function (u, i, R) { var t = i / n * Math.PI; return g.at(fr, u, Math.sin(t) * R * .92 + 8, -Math.cos(t) * R); }; g.cast = true; for (i = 0; i < n; i++) { var f = i % 2 ? '#c9b9a4' : '#a8967f', m = P(0, i + .5, 88); [-9, 9].forEach(function (u) { g.quad(P(u, i, 76), P(u, i + 1, 76), P(u, i + 1, 102), P(u, i, 102), f, g.at(fr, 0, m[1], 0)); }); g.quad(P(-9, i, 102), P(9, i, 102), P(9, i + 1, 102), P(-9, i + 1, 102), f, [q.x, 0, q.y]); g.quad(P(-9, i, 76), P(9, i, 76), P(9, i + 1, 76), P(-9, i + 1, 76), '#5d566c', [q.x, 300, q.y]); }
      [-1, 1].forEach(function (d) { g.box(fr, -10, 10, 0, 10, d > 0 ? 74 : -104, d > 0 ? 104 : -74, '#a8967f'); }); g.cast = false; veil(g, [[q.x, 88, q.y]], 104);
    });
  });
  if (def.over) {   /* the ramp and the bridge: walls to the ground, a deck in the middle, a parapet all the way */
    var L = tk.L, deck = new Pile3(th), up = function (s) { return lift3(tk, s); }; for (var s = -L / 3; s < L / 3; s += 14) { var y0 = up(s), y1 = up(s + 14); if (y0 < .5 && y1 < .5) continue; [-1, 1].forEach(function (d) {
      var P = function (s, v, y) { var q = tk.at(s); return [q.x - Math.sin(q.a) * v * d, y, q.y + Math.cos(q.a) * v * d]; }, mid = Math.min(y0, y1) > 60, pl = mid ? deck : o, m = P(s, 0, 0); pl.quad(P(s, 92, mid ? y0 - 13 : -1), P(s + 14, 92, mid ? y1 - 13 : -1), P(s + 14, 92, y1 + .5), P(s, 92, y0 + .5), '#c99a6a', m); pl.quad(P(s, 84, y0), P(s + 14, 84, y1), P(s + 14, 84, y1 + 12), P(s, 84, y0 + 12), '#ffe2ae', P(s, 100, y0)); pl.quad(P(s, 92, y0), P(s + 14, 92, y1), P(s + 14, 92, y1 + 12), P(s, 92, y0 + 12), '#e0b884', m); pl.quad(P(s, 84, y0 + 12), P(s + 14, 84, y1 + 12), P(s + 14, 92, y1 + 12), P(s, 92, y0 + 12), '#fff2d6', P(s, 88, y0));
      if (mid) { deck.cast = true; deck.fall(P(s, 0, y0), P(s + 14, 0, y1), P(s + 14, 92, y1)); deck.fall(P(s, 0, y0), P(s + 14, 92, y1), P(s, 92, y0)); deck.cast = false; } }); }
    return deck;
  }
}
function overwater3(o, tk, kit) {   /* where the road crosses water it runs on stone arches */
  if (window.FILM3) o.kind = 18;   /* worn stone at night */
  for (var s = 0; s < tk.L; s += 14) [-1, 1].forEach(function (d) {
    var P = function (s, v, y) { var q = tk.at(s); return [q.x - Math.sin(q.a) * v * d, y, q.y + Math.cos(q.a) * v * d]; }, w = P(s, 98, 0), c = P(s, 0, 0), m = P(s, 60, 0); if (kit.dry(w[0], w[2]) && kit.dry(c[0], c[2])) return; o.quad(P(s, 92, SEA3), P(s + 14, 92, SEA3), P(s + 14, 92, .5), P(s, 92, .5), '#c99a6a', m); if (Math.round(s / 14) % 3 < 2) o.quad(P(s, 92.6, SEA3), P(s + 14, 92.6, SEA3), P(s + 14, 92.6, -5), P(s, 92.6, -5), '#4a5670', m);
    o.quad(P(s, 82, 0), P(s + 14, 82, 0), P(s + 14, 82, 9), P(s, 82, 9), '#ffe2ae', P(s, 100, 0)); o.quad(P(s, 82, 9), P(s + 14, 82, 9), P(s + 14, 92, 9), P(s, 92, 9), '#fff2d6', m); o.quad(P(s, 92, 0), P(s + 14, 92, 0), P(s + 14, 92, 9), P(s, 92, 9), '#e0b884', m);
  }); o.kind = 0;
}

/* ---------- this race: road signs of the full race, the yellow lines of automated rivals ---------- */
var ROADCOL3 = { high: '#23694a', low: '#b3271a', over: '#2a2140', slip: '#1f7f8c', boost: '#23694a', sky: '#5a4a92' }, ROADTXT3 = { over: 'Oil', slip: 'Slip +1', boost: 'Free boost', sky: 'Weather' };
function roadTxt3(k) { var id = G.roads[k.idx]; return ROADTXT3[id] || climit(G, k.limit) + (id === 'high' ? '+1' : '-1'); }
function race3(o, tk, th, rib) {   /* the paint; returns the boards that stand beside a sector */
  var L = tk.list, boards = [], sg = tk.seg; if (!G.full) return boards; L.forEach(function (k, n) {
    var id = G.roads && G.roads[k.idx], nx = L[(n + 1) % L.length].idx + (n + 1 === L.length ? tk.N : 0), a = k.idx * sg, f = ROADCOL3[id];
    if (id && ROADS[id].sector) { for (var s = (k.idx + .2) * sg; s < (nx - .4) * sg; s += 42) [-1, 1].forEach(function (d) { rib(o, tk, s, s + 26, d * 78, d * 88, 2.52, f, 14); }); var q = tk.at((k.idx + (nx - k.idx) * .4) * sg), w = [104, -104].sort(function (u, v) { return bendAway3(tk, q, u) - bendAway3(tk, q, v); })[1]; boards.push({ x: q.x - Math.sin(q.a) * w, z: q.y + Math.cos(q.a) * w, txt: ROADTXT3[id], f: f, road: k.idx }); }
    if (id === 'low') stones3(o, tk, a - sg * .8, a + sg * .8, 47, 30, rib), stones3(o, tk, a - sg * .8, a + sg * .8, -47, 30, rib);
    if (id === 'high') rib(o, tk, a - sg * 1.4, a + sg * 1.4, -63, 63, 1.75, mix(th.road, '#1c1830', .5));
    if (id === 'over') { var r = rng(7 + n); for (var i = 0; i < 7; i++) { var e = tk.at(a + (r() - .5) * sg * 1.6), v = (r() - .5) * 92, z = 9 + r() * 15; o.disc(e.x - Math.sin(e.a) * v, 1.86 + i * .004, e.y + Math.cos(e.a) * v, z * 1.5, z, '#241a38', r() * 3, 12); o.disc(e.x - Math.sin(e.a) * v + 3, 1.9 + i * .004, e.y + Math.cos(e.a) * v - 2, z * .8, z * .45, ['#5a4a92', '#1f7f8c'][i % 2], r() * 3, 10); } }
    if (G.leg) { var ln = (k.idx - (TRACKDEFS[G.track].legs ? TRACKDEFS[G.track].legs[n] : LEGEND_LINE)) * sg; rib(o, tk, ln - 5, ln + 5, -64, 64, 2.2, '#ffd35a'); }
  }); return boards;
}
function bendAway3(tk, q, w) { var x = q.x - Math.sin(q.a) * w, z = q.y + Math.cos(q.a) * w, m = 1e9; for (var i = 0; i < tk.dense.length; i += 4) m = Math.min(m, Math.hypot(tk.dense[i][0] - x, tk.dense[i][1] - z)); return m; }
function digits3(tk) {   /* the rivals' numbers 0 to 3 before each corner, with their arrows: one picture, one mesh */
  if (!G.leg) return null; var cv = document.createElement('canvas'), c, P = [], U = [], n = 0; cv.width = 512; cv.height = 384; c = cv.getContext('2d'); c.font = '700 96px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.lineJoin = 'round';
  for (var d = 0; d < 4; d++) for (var a = 0; a < 3; a++) { var X = d * 128 + 64, Y = a * 128 + 78; c.strokeStyle = '#2a2140'; c.strokeText(d, X, Y); c.fillStyle = '#ffd35a'; c.fillText(d, X, Y); for (var j = 0; j < a; j++) { c.beginPath(); c.moveTo(X - 24, Y - 46 - j * 16); c.lineTo(X, Y - 62 - j * 16); c.lineTo(X + 24, Y - 46 - j * 16); c.strokeStyle = '#ffd35a'; c.stroke(); } }
  tk.list.forEach(function (k) { for (var d = 0; d < 4; d++) { var a = Math.min(2, aggrAt(G, k.idx - 1 - d)), s = (k.idx - .5 - d) * tk.seg, q = tk.at(s), y = 2.1 + lift3(tk, s), C = Math.cos(q.a), S = Math.sin(q.a), at = function (u, v) { return [q.x + C * u - S * v, y, q.y + S * u + C * v]; }, A = at(-21, -21), B = at(-21, 21), D = at(21, 21), E = at(21, -21), u0 = d / 4, v1 = 1 - a / 3, v0 = v1 - 1 / 3; [A, B, D, A, D, E].forEach(function (p) { P.push(p[0], p[1], p[2]); }); U.push(u0, v0, u0 + .25, v0, u0 + .25, v1, u0, v0, u0 + .25, v1, u0, v1); n++; } });
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return { g: g, cv: cv };
}

/* ---------- the weather of the full race: the light over everything, and what falls. [air colour, how much of it, fog colour, near, far, light on the cars] ---------- */
var AIR3 = { rain: ['#5f7294', .24, '#a9b7c6', 700, 5600, .8], storm: ['#3a4a72', .42, '#77869f', 500, 4600, .62], fog: ['#eef0ee', .3, '#e8ebe9', 260, 2300, .95], cloud: ['#5c6484', .26, '#c3c9d0', 1000, 7000, .82], snow: ['#eef5fc', .2, '#e6eef5', 800, 5600, 1], sun: ['#ffb63e', .15, '#ffdf9c', 1300, 9000, 1.12] };
function Sky3fall(kind) {   /* rain or snow in a box before the camera */
  var n = kind === 'snow' ? 150 : 170, A = new Float32Array(n * (kind === 'snow' ? 3 : 6)), g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(A, 3), m; at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', at); m = kind === 'snow' ? new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.8 * Math.min(2, window.devicePixelRatio || 1), sizeAttenuation: false, fog: false })) : new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#e6f1fa', transparent: true, opacity: .72, fog: false, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 8;
  m.fall = function (cam, t) { var e = cam.matrixWorld.elements, p = cam.position, h = Math.tan(cam.fov / 114.5916); for (var i = 0; i < n; i++) { var d = 130 + (i * 71.3 % 1) * 10 + i * 37 % 560, w = d * h * cam.aspect * 1.1, v = d * h * 1.1, sp = kind === 'snow' ? 70 : 760, x = ((i * .6180339 + (kind === 'snow' ? Math.sin(t * .8 + i) * .02 : t * .05)) % 1 * 2 - 1) * w, y = v - (i * 131.7 + t * sp) % (2 * v), at = function (o, x, y) { A[o] = p.x + e[0] * x + e[4] * y - e[8] * d; A[o + 1] = p.y + e[1] * x + e[5] * y - e[9] * d; A[o + 2] = p.z + e[2] * x + e[6] * y - e[10] * d; }; if (kind === 'snow') at(i * 3, x, y); else { at(i * 6, x, y); at(i * 6 + 3, x + d * .012, y + d * .06); } } m.geometry.attributes.position.needsUpdate = true; };
  return m;
}

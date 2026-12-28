/* Nightrun film look: richer models for the enemies whose first model was plainer than the owner's picture. Loaded after actor-models-fleet.js and actor-fleet-rich-data.js, before actor-fleet.js.
   The plates, seams and lamps are the owner's own: actor-fleet-test/rich-trace.py reads the areas between the ink lines of his picture (MODELS.TRACE); here they become plates with cut edges that
   lie in layers on a dark stepped body with real depth, plus round parts by hand (barrels, engines, guns). MODELS.PLAIN[type] = still plainer than the picture: the game keeps the owner's sprite. */
(function (MODELS, ACTORS) { 'use strict';
  var M = MODELS.M, X = MODELS.X, T = MODELS.TYPES, K0 = MODELS.KINDS, S = 1 / 210, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  MODELS.PLAIN = {}; ['gwalker', 'gtank', 'gturret', 'fk-crawler', 'minelayer', 'efdrone', 'fk-bait', 'ebomber', 'bomber', 'ecarrier', 'carrier', 'shielder', 'healer'].forEach(function (k) { MODELS.PLAIN[k] = 1; });
  var HOLD = { 'fk-bait': 1, bomber: 1, efdrone: 1 };   // after three rounds still not as good as his picture when large: his sprite stays, the model is here for the next try
  var PAINTS = ['METAL', 'NOZZLE', 'STEEL', 'P1', 'P2', 'P3', 'SLATE', 'HULL', 'CARGO', 'ORANGE'], LAMPS = ['G1', 'G2', 'G3', 'CRIM', 'AMBER'];   // METAL and NOZZLE wear rust and rain in the shader
  var at = function (s, i) { return A.indexOf(s[i]); }, two = function (s, i) { return at(s, i) * 64 + at(s, i + 1); };

  // corners of an area -> triangles (cuts ears off; areas are small)
  function ears(P) { var n = P.length, I = [], out = [], a = 0, i, g = 0; for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } for (i = 0; i < n; i++) I.push(a > 0 ? i : n - 1 - i);
    var cr = function (a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); };
    for (i = 0; I.length > 3 && g < 2 * I.length; ) { var m = I.length, ia = I[(i + m - 1) % m], ib = I[i % m], ic = I[(i + 1) % m], A = P[ia], B = P[ib], C = P[ic], ok = cr(A, B, C) > 0; for (var k = 0; ok && k < m; k++) { var j = I[k], q = P[j]; if (j !== ia && j !== ib && j !== ic && cr(A, B, q) > .5 && cr(B, C, q) > .5 && cr(C, A, q) > .5) ok = false; } if (ok) { out.push([ia, ib, ic]); I.splice(i % m, 1); g = 0; } else { i++; g++; } }
    if (I.length === 3) out.push(I); return out; }
  var unit = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

  // fewer corners for the play sizes: a corner that hardly leaves the line between its neighbours goes
  function thin(P, z, e) { for (var go = true; go && P.length > 3; ) { go = false; var n = P.length, w = e, at = -1; for (var i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.abs((b[0] - a[0]) * (P[i][1] - a[1]) - (b[1] - a[1]) * (P[i][0] - a[0])) / l; if (d < w) { w = d; at = i; } } if (at >= 0) { P.splice(at, 1); if (z) z.splice(at, 1); go = true; } } }

  function relief(K, name, o) { var R = MODELS.TRACE[name], cy = R.h / 2, lod = MODELS.far ? 0 : K.q > 1 ? 2 : 1, out = K.out, part = o.part || function () { return 0; };
    var tri = function (a, b, c, na, nb, nc, mat, p) { var x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), f = x * (na[0] + nb[0] + nc[0]) + y * (na[1] + nb[1] + nc[1]) + z * (na[2] + nb[2] + nc[2]) < 0;
      (f ? [[a, na], [c, nc], [b, nb]] : [[a, na], [b, nb], [c, nc]]).forEach(function (v) { out.push([v[0][0], v[0][1], v[0][2], v[1][0], v[1][1], v[1][2], mat, p, 1]); }); };
    var W = function (p, z) { return [(780 - p[0]) * S, (cy - p[1]) * S, z * S]; };
    // the wall around an area from height z0 to z1 (both a list or a number)
    var wall = function (P, z0, Q, z1, mat, pt, cut) { var ar = 0, n = P.length, i; for (i = 0; i < n; i++) ar += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; var sg = ar > 0 ? 1 : -1, zz = function (z, i) { return z.length ? z[i] : z; };
      for (i = 0; i < n; i++) { var j = (i + 1) % n, dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], l = Math.hypot(dx, dy) || 1, N = unit([-dy / l * sg, -(-dx / l * sg) * 1, cut || 0]), a = W(P[i], zz(z0, i)), b = W(P[j], zz(z0, j)), c = W(Q[j], zz(z1, j)), d = W(Q[i], zz(z1, i)); tri(a, b, c, N, N, N, mat, pt); tri(a, c, d, N, N, N, mat, pt); } };
    R.slabs.split(' ').forEach(function (s) { var z = at(s, 0) * 6 - 192, h = at(s, 1) * 3, l = +s[2], P = [], i; for (i = 3; i < s.length; i += 4) P.push([two(s, i) * 2, two(s, i + 2) * 2]); thin(P, null, [14, 9, 0][lod]); var E = ears(P), pt = part(P[0][0], P[0][1], l);
      (o.sym && z ? [z, -z] : [z]).forEach(function (z) { [1, -1].forEach(function (g) { E.forEach(function (e) { var N = [0, 0, -g]; tri(W(P[e[0]], -z - g * h), W(P[e[1]], -z - g * h), W(P[e[2]], -z - g * h), N, N, N, M.DARK, pt); }); }); wall(P, -z - h, P, -z + h, M.DARK, pt); }); });
    var Z0 = o.z || [0]; R.plates.split(' ').forEach(function (s) { var ty = +s[0], col = at(s, 1), l = +s[2], P = [], z = [], i, ar = 0, n; for (i = 3; i < s.length; i += 5) { P.push([two(s, i) * 2, two(s, i + 2) * 2]); z.push(at(s, i + 4) * 6 - 192); } n = P.length;
      for (i = 0; i < n; i++) ar += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; var sg = ar > 0 ? 1 : -1; ar = Math.abs(ar) / 2; if (ar < [[900, 2500, 300], [420, 1200, 160], [0, 0, 0]][lod][ty]) return; thin(P, z, [7, 4.5, 0][lod] * (ty === 2 ? .5 : 1)); n = P.length;
      var mat = M[ty === 2 ? LAMPS[col] : PAINTS[col]], E = ears(P), cx = 0, yy = 0, ins = ty ? 0 : Math.min(4, Math.sqrt(ar) * .07), base = Z0[l] || 0; P.forEach(function (p) { cx += p[0] / n; yy += p[1] / n; }); var pt = part(cx, yy, l), size = Math.sqrt(ar);
      var Q = P.map(function (p, i) { if (!ins) return p; var a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1, m = [-(u[1] / lu + v[1] / lv) * sg, (u[0] / lu + v[0] / lv) * sg], k = Math.hypot(m[0], m[1]) || 1; return [p[0] + m[0] / k * ins, p[1] + m[1] / k * ins]; });
      // g 1 = the side of the picture, -1 = the other side, only its big plates
      [1, -1].forEach(function (g) { if (g < 0 && (ty === 1 || ar < [6000, 5000, 700][lod] && ty < 2)) return; var f = function (v, d) { return g > 0 ? -v + d : o.sym ? v - d : -(2 * base - v) - d; }, zt = z.map(function (v) { return f(v, 0); }), zb = z.map(function (v) { return f(Math.max(base, v - 16), 0); }), zm = z.map(function (v) { return f(v, ins * .8); }), nx = 0, ny = 0, nz = 0;
        for (i = 0; i < n; i++) { var a = W(Q[i], zt[i]), b = W(Q[(i + 1) % n], zt[(i + 1) % n]); nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); } var N = unit([nx, ny, nz]); if (N[2] * -g < 0) N = N.map(function (v) { return -v; }); if (N[2] * -g < .5) N = unit([N[0], N[1], -g]);
        var NV = Q.map(function (p) { return unit([N[0] - (p[0] - cx) / size * .22, N[1] - (p[1] - yy) / size * .22, N[2]]); });
        E.forEach(function (e) { tri(W(Q[e[0]], zt[e[0]]), W(Q[e[1]], zt[e[1]]), W(Q[e[2]], zt[e[2]]), NV[e[0]], NV[e[1]], NV[e[2]], mat, pt); });
        if (!ty && ar > [16000, 6000, 0][lod]) { if (lod > 1 && ar > 500) { wall(P, zm, Q, zt, mat, pt, -g); wall(P, zb, P, zm, mat, pt); } else wall(P, zb, Q, zt, mat, pt, -g * .4); } }); }); }

  // his colours: the picture is already shaded, so the paint is a little lighter; pink belongs to the enemy shots, his pink lamps are violet here
  var colours = function (name, gain, tint, o) { var R = MODELS.TRACE[name], pal = {}, paint = function (c, g) { var y = c[0] * .25 + c[1] * .6 + c[2] * .15, l = gain * g * Math.pow(y, .84) / y; return c.map(function (v, k) { return Math.max(.004, y + (v - y) * 1.35) * l * tint[k]; }).concat(.25, 0); };
    R.pal.forEach(function (c, i) { pal[PAINTS[i]] = paint(c, 1); }); pal.DARK = paint(R.pal[0], .6);
    R.lit.forEach(function (c, i) { var m = Math.max(c[0], c[1], c[2]), l = c.map(function (v) { return Math.pow(v / m, 1.6) * 1.75; }); if (l[0] > .75 && l[2] > .6 && l[1] < l[2] * .75) l = [.95, .2, 2]; pal[LAMPS[i]] = l; }); return Object.assign(pal, o); };
  var use = function (type, m, f, t) { K0['rich-' + type] = f; MODELS.OLD = MODELS.OLD || {}; MODELS.OLD[type] = T[type]; T[type] = Object.assign({}, T[type], { m: 'rich-' + type }, t); if (!HOLD[type]) delete MODELS.PLAIN[type]; };
  var px = function (x, y, z, h) { return [(780 - x) * S, (h / 2 - y) * S, (z || 0) * S]; };

  // the gaps between plates hold back light, but they never go black: his picture shows machinery in them
  var fleet = MODELS.fleet, ready = {}, turn = 0, key = function (k, q) { return k + q + !!MODELS.far; }, make = function (k, q) { var m = fleet(k, q), v = m.v; for (var i = 8; i < v.length; i += 9) v[i] = .4 + .6 * v[i]; return m; };
  MODELS.fleet = function (k, q) { if (k.indexOf('rich-')) return fleet(k, q); var i = key(k, q), m = ready[i] || make(k, q); delete ready[i]; return m; };
  // built one by one while the page is idle, so that no enemy costs a stutter when it first comes in
  var ahead = function (q) { var my = ++turn, ks = Object.keys(T).filter(function (k) { return !T[k].m.indexOf('rich-') && !MODELS.PLAIN[k]; }); ready = {}; (function next() { requestIdleCallback(function () { if (my !== turn || !ks.length) return; var k = T[ks.shift()].m; if (!ready[key(k, q)]) ready[key(k, q)] = make(k, q); next(); }, { timeout: 4000 }); })(); };

  // 1 walker: near leg, far leg, trunk, arm gun and shoulder box are five bodies at their own depth
  use('gwalker', 'gwalker', function (K) { relief(K, 'gwalker', { z: [0, -95, 95, 70, 20], part: function (x, y, l) { return l === 0 ? (y > 640 ? 5 : x < 900 ? 0 : 6) : l === 1 ? (y > 1080 ? 7 : 1) : l === 2 ? (y > 1080 ? 8 : 2) : l; } });
    return { flames: [], lamps: [px(806, 570, 140, 1560).concat([.8, .3, 1.7, .5])], own: [px(806, 570, 260, 1560).concat([.5, .2, 1.2]), px(1130, 380, 260, 1560).concat([.1, .4, .45])] }; }, { baseP: 1.2, base: -.12, pal: colours('gwalker', 1.2, [.9, 1.12, .95]) });
  // 2 to 13: ships and domes, both sides alike. fl = where the flames leave [x, y, radius] and lp = lamps with a halo [x, y, z, colour], in pixels of the traced picture (1560 wide)
  var grid = function (h, w) { return function (x, y) { return Math.min(4, x / (w || 300) | 0) * 2 + (y > h / 2 ? 1 : 0); }; };
  var ship = function (type, name, o, t) { var h = MODELS.TRACE[name].h; use(type, name, function (K) { relief(K, name, { sym: 1, z: o.z, part: o.part || grid(h) }); if (o.more) o.more(K, h);
      return { flames: (o.fl || []).map(function (f) { return px(f[0], f[1], f[3] || 0, h).concat([f[2] || .2, o.fl.len || 1]); }), fcol: o.fcol, move: o.move, lamps: (o.lp || []).map(function (l) { return px(l[0], l[1], -l[2], h).concat(l[3], l[4] || .5); }), own: (o.own || []).map(function (l) { return px(l[0], l[1], -l[2], h).concat(l[3]); }) }; },
    Object.assign({ base: -.12, baseP: 1.2, pal: colours(name, (o.gain || .85) * 1.25, o.tint || [.95, 1.05, .97], o.pal) }, t)); };
  var disc = function (K, h, x, y, z, f) { [1, -1].forEach(function (s) { X.put(K, X.disc(px(x, y, z * s, h), s), f); }); };
  var teal = [.9, 1.12, .95], violet = [.8, .3, 1.8], cyan = [.1, .75, .95], amber = [1.6, .7, .12];

  ship('gtank', 'gtank', { tint: teal, fl: [[1415, 180, .2], [1415, 340, .2]], fcol: [.7, .45, 1.9], own: [[1480, 260, 0, [.5, .3, 1.4]], [800, 300, 300, [.3, .12, .9]]] }, {});
  ship('gturret', 'gturret', { tint: teal, part: function (x, y) { return y > 390 ? (x < 800 ? 0 : x < 1100 ? 1 : 2) : x < 400 ? 3 : x < 700 ? 4 : x < 1000 ? 5 : 6; },
    more: function (K, h) { disc(K, h, 1040, 263, 98, function () { X.ring(K.set(M.P2, 5), [0, .08, 0], 1, .3, .37, .16, 14); X.ring(K.set(M.NOZZLE, 5), [0, .1, 0], 1, .18, .27, .16, 14); X.cyl(K.set(M.DARK, 5), [0, .08, 0], 1, .1, .18, .18, 12); K.set(M.NOZZLE, 5).box([0, .14, 0], [.26, .05, .05], .01); }); },
    lp: [[870, 128, 100, [1.4, .3, .8], .35]], own: [[950, 500, 330, [.1, .5, .7]], [1050, 250, 330, [.4, .22, .1]]] }, {});
  ship('fk-crawler', 'crawler', { tint: [.95, 1.08, .8], gain: .95, z: [0, 95, 95, 95], part: function (x, y, l) { return l ? (l === 2 ? 3 : 2) : x < 330 ? 1 : x < 780 ? 0 : 4; }, fl: [[1245, 262, .13], [1250, 352, .1]], fcol: [.2, 1.6, .9],
    move: { 2: { m: 'swing', at: px(780, 440, 0, 681), ax: [0, 0, 1], r: 8, a: .1 }, 3: { m: 'swing', at: px(780, 440, 0, 681), ax: [0, 0, 1], r: 8, a: .1, p: Math.PI } }, lp: [[125, 412, 110, [.3, 1.7, .5], .4], [80, 350, 110, [1.8, .15, .1], .35], [1020, 330, 150, [.2, 1.5, 1.2], .5]], own: [[1020, 330, 330, [.1, .8, .6]], [100, 380, 260, [.7, .35, .15]], [830, 420, 340, [.1, .6, .5]]] }, {});
  ship('minelayer', 'minelayer', { gain: 1, tint: [1, 1.03, .7], fl: [[1392, 148, .2], [1392, 345, .2]], fcol: [.7, .8, 1.6], lp: [[380, 170, 110, [.2, 1.2, 1.3], .35], [105, 215, 60, [1.8, .7, .1], .35]], own: [[1450, 250, 0, [.4, .6, 1.2]], [1330, 250, 220, [.6, .25, .08]], [420, 160, 260, [.4, .2, .08]]] }, {});
  ship('efdrone', 'efdrone', { gain: .85, tint: [1, 1, 1], fl: [[1300, 400, .16], [1300, 490, .16]], fcol: [.3, 1.2, 1.7], lp: [[890, 160, 150, [.1, .7, 1.1], .8]], own: [[890, 150, 300, [.06, .5, .8]], [890, 400, 300, [.08, .5, .7]], [1400, 440, 0, [.2, .8, 1.1]]] }, {});
  ship('fk-bait', 'bait', { gain: .55, tint: [.72, .3, .36], fl: [[1145, 270, .18], [1145, 535, .18]], fcol: [.8, .4, 1.9], pal: { G1: [.55, .2, 1.9], G2: [.42, .14, 1.7], G3: [.7, .3, 2], CRIM: [.36, .12, 1.4], AMBER: [.6, .24, 1.9] }, lp: [[710, 400, 200, [.5, .2, 1.6], 1], [475, 215, 170, [.5, .2, 1.6], .5]], own: [[710, 400, 380, [.5, .2, 1.5]], [40, 400, 0, [.4, .16, 1.3]], [560, 780, 100, [.4, .16, 1.3]]] }, {});
  ship('ebomber', 'ebomber', { gain: .75, tint: [.95, 1.12, .82], fl: [[1290, 75, .2], [1290, 175, .2, 60], [1290, 345, .2, 60], [1290, 455, .2]], fcol: [.25, 1.1, 1.9], own: [[1400, 260, 0, [.3, .9, 1.7]], [760, 380, 300, [.08, .5, .6]], [300, 250, 260, [.3, .15, .7]]] }, {});
  ship('bomber', 'bomber', { gain: .9, tint: [1, 1, .95], fl: [[1420, 175, .17], [1390, 330, .17]], fcol: [1.8, .75, .12], lp: [[680, 385, 120, amber, .45]], own: [[680, 385, 300, [.7, .35, .06]], [1500, 260, 0, [1.2, .5, .1]], [840, 110, 240, [.5, .25, .05]]] }, {});
  var car = { gain: .78, tint: [.98, 1.08, .88], fl: [[1475, 270, .19], [1475, 435, .19]], fcol: [.8, .4, 1.9], lp: [[1040, 370, 120, cyan, .5]], own: [[930, 380, 300, [.08, .75, .75]], [1560, 350, 0, [.6, .3, 1.5]], [300, 320, 260, [.2, .15, .5]]] };
  ship('ecarrier', 'carrier', car, {});
  ship('carrier', 'carrier', Object.assign({}, car, { tint: [1.5, .82, .95], lp: [[1040, 370, 120, amber, .5]], own: [[930, 380, 300, [.9, .45, .1]], car.own[1], car.own[2]] }), {});
  ship('shielder', 'shielder', { gain: .85, tint: [.8, 1.05, .95], fl: [[1262, 145, .3], [1245, 435, .3]], fcol: [1.8, .75, .12], own: [[1400, 290, 0, [1.4, .65, .12]], [940, 300, 280, [.7, .35, .06]], [350, 310, 280, [.3, .12, .8]]] }, {});
  ship('healer', 'healer', { gain: .8, tint: [.88, 1.06, .92], fl: [[1412, 180, .17], [1412, 385, .17]], fcol: [.3, 1, 1.9], more: function (K, h) { disc(K, h, 774, 288, 112, function () { K.set(M.WHITE, 4).box([0, 0, 0], [.82, .09, .27], .03); K.box([0, 0, 0], [.27, .09, .82], .03); }); }, own: [[1500, 285, 0, [.25, .8, 1.5]], [774, 288, 330, [.25, .5, .4]], [130, 300, 200, [.2, .4, .35]]] }, {});

  // the phone gets the far version: small plates and paint are left out (they would be under a pixel)
  if (ACTORS) { var mk = ACTORS.make; ACTORS.make = function (gl, o) { MODELS.far = !!o.portrait; if (typeof requestIdleCallback === 'function') ahead(o.quality > 1 ? 2 : 1); return mk(gl, o); }; }
  if (typeof module !== 'undefined') module.exports = MODELS;
})(typeof document === 'undefined' ? (require('./actor-models-fleet.js'), global.MODELS = require('./actor-models.js'), require('./actor-fleet-rich-data.js'), MODELS) : MODELS, typeof ACTORS === 'undefined' ? null : ACTORS);

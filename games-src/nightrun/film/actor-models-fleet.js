/* Nightrun film look: the enemies of the flight as models by code, each after the owner's own picture (media/anim/ship-e*). Units metres, nose = +x, up = +y.
   MODELS.TYPES: the game's own type name -> { m: model, f: feel (dart = quick, drone = middle, gunship = heavy), base: how far the back turns to the viewer on the laptop,
   share: body length / picture width, len: play length on the laptop, pal: colours }. One hull colour a type; pink belongs to the enemy shots, so the owner's pink ones are wine and violet here. */
(function (MODELS) { 'use strict';
  var M = MODELS.M, K0 = MODELS.KINDS, bend = MODELS.bend, PI = Math.PI;
  Object.assign(M, { P1: 23, P2: 24, P3: 25, G1: 26, G2: 27, G3: 28, ICE: 29, WHITE: 30, SCAR: 31 });
  // [r, g, b, metal, panels], [glow]. The old three keep their numbers, in the owner's darker colours
  var PAINT = { 0: [.27, .21, .42, .6, 1], 1: [.03, .034, .06, .3, 1], 2: [.02, .03, .05, 0, 0], 3: [.2, .21, .25, .85, 0], 4: [.13, .11, .12, .9, 0], 9: [.85, .2, .012, .2, .7], 10: [.12, .1, .16, 0, 0], 11: [.03, .03, .036, 0, 0], 12: [.075, .13, .1, .3, 1], 14: [.06, .06, .065, .3, 0], 16: [.085, .12, .23, .35, 1], 18: [.03, .03, .03, 0, 0], 19: [.34, .25, .15, 0, .5], 20: [.02, .05, .07, 0, 0], 22: [.05, .05, .05, 0, 0], 29: [.2, .52, .66, 0, 0], 30: [.75, .8, .8, 0, 0], 31: [.03, .02, .02, 0, 0] },
    GLOW = { 5: [.12, 1.5, 2.1], 6: [.75, .25, 2.1], 7: [1.9, 2.6, 2.8], 8: [3, .12, .1], 13: [.12, .35, 3.2], 15: [2.1, .85, .12], 18: [.05, .3, .4], 20: [.04, .5, .72], 21: [2.2, .14, .12], 22: [0, 0, 0], 29: [.03, .3, .45] };
  MODELS.paint = function (D, leader) { var key = leader ? '_l' : '_p'; if (D[key]) return D[key]; var B = new Float32Array(128), E = new Float32Array(128), pal = Object.assign({}, D.pal, leader ? D.ldr : null), i, k; B.fill(.03);
    var put = function (i, c) { B.set([c[0], c[1], c[2], c[3] == null ? .3 : c[3]], i * 4); E[i * 4 + 3] = c[4] == null ? 1 : c[4]; }, lit = function (i, c) { E.set(c, i * 4); }; for (i in PAINT) put(+i, PAINT[i]); for (i in GLOW) lit(+i, GLOW[i]);
    for (k in pal) k[0] === 'G' || GLOW[M[k]] ? (B.set([.02, .02, .02, 0], M[k] * 4), lit(M[k], pal[k])) : put(M[k], pal[k]); return D[key] = { B: B, E: E }; };

  // model -> ready for the renderer: middle of the body at 0, 0, 0 (the game's x, y), parts that move
  MODELS.fleet = function (k, q) { var m = MODELS.build(k, q), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], v = m.v, i, j; for (i = 0; i < m.solid[1] * 9; i += 9) for (j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], v[i + j]); hi[j] = Math.max(hi[j], v[i + j]); }
    var c = lo.map(function (l, j) { return (l + hi[j]) / 2; }), sh = function (p) { return [p[0] - c[0], p[1] - c[1], p[2] - c[2]].concat(p.slice(3)); }; for (i = 0; i < v.length; i += 9) for (j = 0; j < 3; j++) v[i + j] -= c[j];
    m.len = hi[0] - lo[0]; m.box = hi.map(function (h, j) { return h - lo[j]; }); m.mid = c; m.flames = (m.flames || []).map(sh); m.lamps = (m.lamps || []).map(sh); m.C = m.C.map(sh); m.fcol = m.fcol || [1.6, .7, .15]; m.Cf = new Float32Array([].concat.apply([], m.C)); m.OP = new Float32Array(9); m.OC = new Float32Array(9); (m.own || []).map(sh).forEach(function (w, i) { m.OP.set(w.slice(0, 3), i * 3); m.OC.set(w.slice(3), i * 3); });
    m.J = new Float32Array(40); m.K = new Float32Array(40); m.A = new Float32Array(40); var mv = m.move || {}; for (i in mv) { var o = mv[i], at = o.at ? sh(o.at) : m.C[i]; m.J.set([at[0], at[1], at[2], { spin: 1, swing: 2, wave: 3 }[o.m] || 0], i * 4); m.K.set([o.r || 0, o.a || 0, o.p || 0, o.gone || 0], i * 4); m.A.set((o.ax || [0, 1, 0]).concat(o.k || 0), i * 4); } return m; };
  var od = K0.drone; K0.drone = function (K) { var r = od(K); r.move = { 1: { m: 'spin', at: [.25, 1.3, 0], r: 36 }, 2: { m: 'spin', at: [-1.75, 1.3, 0], r: 38 } }; return r; };

  // ---- small tools on top of the Kit
  var X = MODELS.X = { bend: bend,
    // turn and place everything that f builds
    put: function (K, map, f) { var o = K.map; K.map = o ? function (p) { return o(map(p)); } : map; f(); K.map = o; },
    disc: function (c, s) { return function (p) { return [c[0] + p[0], c[1] - p[2] * (s || 1), c[2] + p[1] * (s || 1)]; }; },   // axis y becomes axis z: a disc that looks sideways
    turn: function (c, ax, a) { var co = Math.cos(a), si = Math.sin(a), u = (ax + 1) % 3, v = (ax + 2) % 3; return function (p) { var q = p.slice(); q[u] = p[u] * co - p[v] * si; q[v] = p[u] * si + p[v] * co; return [q[0] + c[0], q[1] + c[1], q[2] + c[2]]; }; },
    cyl: function (K, at, axis, l, r0, r1, n) { return K.lathe([[-l / 2, .01], [-l / 2, r0 * .92], [-l / 2 + Math.min(.05, l * .2), r0], [l / 2 - Math.min(.05, l * .2), r1], [l / 2, r1 * .92], [l / 2, .01]], { at: at, axis: axis, crease: 40, caps: false }, n || 10); },
    ring: function (K, at, axis, r0, r1, h, n) { return K.lathe([[-h / 2, r0], [-h / 2, r1], [h / 2, r1], [h / 2, r0], [-h / 2, r0]], { at: at, axis: axis, crease: 30, caps: false }, n || 16); },
    spike: function (K, a, b, r) { return K.tube([a, b], [r, .012], 5); },
    // engine looking back: bell, hot inside; writes its flame
    jet: function (K, F, at, r, len, mat) { K.lathe([[.5, r * .8], [.42, r], [-.1, r * 1.1], [-.4, r * .92], [-.42, r * .76], [-.1, r * .7], [.05, .01]], { at: at, caps: false }, 10, [mat || M.METAL, mat || M.METAL, M.NOZZLE, M.HOT, M.HOT, M.HOT]); F.push([at[0] - .45, at[1], at[2], r * .85, len || 1.5]); },
    gun: function (K, a, l, r) { K.tube([a, [a[0] + l, a[1], a[2]]], r || .045, 5); K.tube([[a[0] + l * .82, a[1], a[2]], [a[0] + l, a[1], a[2]]], (r || .045) * 1.6, 5); },
    slats: function (K, n, c, s, step) { for (var i = 0; i < n; i++) K.box([c[0] + step[0] * i, c[1] + step[1] * i, c[2] + step[2] * i], s, .01); } };
  var box = function (K, m, p, c, s, r, f) { K.set(m, p).box(c, s, r == null ? .06 : r, f); }, line = function (K, m, P, r) { K.set(m).tube(P, r || .028, 4); };

  // ---- 1 charger: crimson blade in front, round drum with three engines behind
  K0.charger = function (K) { var q = K.q, F = [];
    K.set(M.P1, 0).loft([[-1.5, .52, .62, -.62, 3.2], [-.6, .55, .72, -.62, 3.4], [.5, .46, .62, -.62, 3], [1.6, .32, .3, -.66, 2.6], [2.7, .14, -.28, -.72, 2.2], [3.5, .02, -.72, -.78, 2]], 14 * q, 12 * q, { crease: 26, mat: function (x, v) { return [v > .55 && v < .95 ? M.P2 : M.P1, x > .6 ? 0 : 1]; } });
    K.set(M.P2, 2).lathe([[-1, .5], [-.95, 1], [-.5, 1.12], [.35, 1.08], [.75, .82], [.8, .5]], { at: [-2.1, 0, 0] }, 12); for (var i = 0; i < 8; i++) { var a = i / 8 * 2 * PI; box(K, i % 2 ? M.P1 : M.METAL, 2, [-2.1, Math.cos(a) * 1.1, Math.sin(a) * 1.1], [1.1, .3, .3], .07); }
    [.56, 0, -.56].forEach(function (y, i) { X.jet(K.set(M.NOZZLE, 3), F, [-3.3, y, 0], .3, 1.6); }); [.5, -.5].forEach(function (z) { X.jet(K.set(M.NOZZLE, 3), F, [-3.25, 0, z * 1.1], .24, 1.1); });
    K.both(function (s) { line(K.set(M.G1, 0), M.G1, [[3.2, -.58, .05 * s], [2.5, -.18, .1 * s], [1.6, .3, .12 * s]], .055); line(K.set(M.G1, 1), M.G1, [[1, -.3, .5 * s], [.3, -.3, .55 * s], [0, 0, .57 * s], [-.7, 0, .58 * s]], .032);
      X.put(K, X.disc([-.75, .12, .5 * s], s), function () { X.cyl(K.set(M.P2, 1), [0, .06, 0], 1, .2, .36, .36, 10); X.cyl(K.set(M.G1, 1), [0, .16, 0], 1, .08, .2, .2, 8); });
      box(K, M.P2, 1, [.55, .16, .44 * s], [1, .34, .18], .06); box(K, M.METAL, 1, [-.2, -.52, .42 * s], [1.4, .18, .2], .05); line(K.set(M.RUBBER, 1), M.RUBBER, bend([[-.2, .55, .4 * s], [-.8, .85, .42 * s], [-1.4, .6, .6 * s]], 5), .06);
      K.set(M.P1, 1).wing([-.2, .5, .3 * s], [-1.3, .55, .3 * s], [-.9, 1, .4 * s], [-1.5, 1, .4 * s], .14, .06, [0, 0, 1], 3 * q); });
    for (i = 0; i < 4; i++) box(K, M.P1, 0, [1.9 - i * .5, .3 + i * .13, 0], [.4, .16, .18], .04);
    return { flames: F, fcol: [2, .4, .16], lamps: [[-.75, .12, .75, 2, .25, .1, .5], [2.8, -.3, .2, 1.8, .2, .1, .6]], own: [[-3.4, 0, 0, 2.2, .4, .15], [2, 0, .5, .9, .1, .04], [-.7, .3, .9, .8, .1, .04]] }; };

  // ---- 2 turret: golden hexagon with a round hub, long forked barrel, one square ammunition box
  K0.turret = function (K) { var q = K.q, F = [], hex = function (r, h0, h1, m, p) { var R = r / Math.cos(PI / 6); K.set(m, p).grid(1, 6, function (u, v) { var a = (Math.round(v * 6) + .5) * PI / 3, k = 1; return [Math.cos(a) * R * k, h0 + (h1 - h0) * u, Math.sin(a) * R * k]; }, 10); };
    hex(1.42, -.42, .3, M.P1, 0); hex(1.22, .3, .42, M.P2, 0); hex(1.12, -.62, -.42, M.P2, 0); K.both(function (s) { [0, 1, 2].forEach(function (i) { var a = (i - 1) * PI / 3; box(K, M.METAL, 0, [Math.cos(PI / 2 * 0 + a) * 1.42 * (i === 1 ? 1 : 1), .05, Math.sin(a) * 1.42 + 0 * s], [.14, .5, .5], .04); }); });
    X.ring(K.set(M.P1, 1), [0, .52, 0], 1, .7, .98, .24, 18); X.ring(K.set(M.G1, 1), [0, .58, 0], 1, .58, .68, .16, 18); X.cyl(K.set(M.P2, 1), [0, .56, 0], 1, .3, .55, .5, 14); X.ring(K.set(M.G1, 1), [0, .72, 0], 1, .24, .34, .08, 12); K.set(M.LAMP, 1).ball([0, .72, 0], .15); for (var i = 0; i < 6; i++) { var a = i * PI / 3; box(K, M.METAL, 1, [Math.cos(a) * .84, .66, Math.sin(a) * .84], [.16, .08, .16], .02); }
    box(K, M.P1, 2, [1.6, .16, 0], [.6, .62, .74], .1); X.slats(K.set(M.P2, 2), 4, [1.45, .5, 0], [.06, .06, .5], [.13, 0, 0]); X.cyl(K.set(M.P2, 2), [2.1, .16, 0], 0, .5, .3, .24); X.cyl(K.set(M.P1, 2), [3.1, .16, 0], 0, 1.7, .17, .15); for (i = 0; i < 6; i++) X.cyl(K.set(M.METAL, 2), [2.5 + i * .22, .16, 0], 0, .08, .24, .24, 8); K.both(function (s) { box(K, M.P1, 2, [4.15, .16, .2 * s], [.75, .22, .13], .04); }); box(K, M.P2, 2, [3.85, .16, 0], [.2, .34, .5], .05); line(K, M.G1, [[2.4, .34, 0], [3.7, .34, 0]], .035);
    box(K, M.P1, 3, [-.95, .5, 1.05], [1.05, .62, 1.05], .16); [[-.23, -.23], [.23, -.23], [-.23, .23], [.23, .23]].forEach(function (c) { box(K, M.P2, 3, [-.95 + c[0], .82, 1.05 + c[1]], [.34, .08, .34], .04); }); line(K, M.G1, [[-.45, .82, .6], [-1.42, .82, .6], [-1.42, .82, 1.5]], .03);
    line(K.set(M.RUBBER, 0), M.RUBBER, bend([[-.6, .35, -.7], [-1.1, .7, -.8], [-1.5, .2, -.5]], 5), .07); line(K, M.RUBBER, bend([[.5, .35, -.9], [.2, .6, -1.25], [-.4, .1, -1.35]], 5), .06); line(K, M.G1, [[1.2, .44, .45], [.55, .44, 1.05], [-.5, .44, 1.05]], .03); line(K, M.G1, [[1.2, .44, -.45], [.55, .44, -1.05], [-.2, .44, -1.05]], .03);
    box(K, M.METAL, 0, [-1.55, 0, 0], [.4, .5, .7], .08); X.jet(K.set(M.NOZZLE, 0), F, [-1.95, 0, 0], .3, 1.4);
    return { flames: F, fcol: [1.8, .75, .12], lamps: [[0, .9, 0, 1.9, 1, .2, .9]], own: [[-2.2, 0, 0, 1.6, .7, .15], [0, 1.1, 0, 1.4, .75, .15], [2.6, .8, 0, .3, .16, .03]] }; };

  // ---- 3 gate: one pylon, the red lamp at its nose. It stands on end; the renderer turns the lamp to the gap
  K0.gate = function (K) { var F = []; box(K, M.P1, 0, [-2.6, 0, 0], [2.4, 1.05, 1.05], .1); box(K, M.P2, 1, [-.7, 0, 0], [1.6, .74, .74], .08); box(K, M.P1, 2, [1.1, 0, 0], [2.2, .96, .96], .1); box(K, M.P2, 3, [2.45, 0, 0], [.6, .7, .7], .08);
    K.both(function (s) { [1, 0].forEach(function (z) { var at = function (x, a, o) { return z ? [x, a, o * s] : [x, o * s, a]; };
      line(K.set(M.G1, 2), M.G1, [at(2.1, .3, .49), at(1.5, .3, .49), at(1.2, 0, .49), at(.2, 0, .49)], .04); line(K.set(M.G2, 1), M.G2, [at(.05, .25, .39), at(-1.4, .25, .39)], .04); line(K.set(M.G3, 0), M.G3, [at(-1.5, -.2, .54), at(-2.2, -.2, .54), at(-2.5, .1, .54), at(-3.6, .1, .54)], .04); box(K, M.METAL, 0, at(-3, -.32, .53), z ? [.9, .26, .1] : [.9, .1, .26], .03); box(K, M.P2, 2, at(1.4, -.3, .5), z ? [.9, .24, .12] : [.9, .12, .24], .03); }); line(K.set(M.RUBBER, 1), M.RUBBER, [[.2, -.42 * s, .3], [-1.6, -.42 * s, .3]], .06); });
    [-3.7, -1.45, .02, 2.15].forEach(function (x) { box(K, M.METAL, x < -1 ? 0 : x < 1 ? 1 : 2, [x, 0, 0], [.14, 1.12 - (x > 0 ? .1 : 0), 1.12 - (x > 0 ? .1 : 0)], .04); }); X.ring(K.set(M.METAL, 3), [2.8, 0, 0], 0, .2, .4, .12, 10); K.set(M.CRIM, 3).ball([3.05, 0, 0], .32, 1.2);
    return { flames: F, lamps: [[3.1, 0, 0, 2.6, .25, .15, 1.5]], own: [[3.5, 0, 0, 2.4, .2, .1], [0, .9, 0, .25, .3, .3], [-2.5, .9, 0, .2, .1, .4]] }; };

  // ---- 4 flank: a long thin needle with an X of swept wings
  K0.flank = function (K) { var q = K.q, F = [];
    K.set(M.P1, 0).loft([[-2.6, .3, .3, -.3, 3], [-1.6, .4, .36, -.34, 3], [-.4, .36, .3, -.28, 2.6], [1.2, .24, .2, -.18, 2.4], [2.8, .12, .06, -.1, 2.2], [4.4, .015, -.05, -.07, 2]], 12 * q, 10 * q, { crease: 28, mat: function (x, v) { return [v > .55 && v < .95 ? M.P2 : M.P1, x > .8 ? 0 : 1]; } });
    K.both(function (s) { K.set(M.P1, s > 0 ? 2 : 3).wing([-.5, .2, .3 * s], [-1.9, .2, .3 * s], [-2.9, 1.05, 1.15 * s], [-3.5, 1.08, 1.2 * s], .16, .05, [0, .7, -.7 * s], 4 * q); K.set(M.P1, s > 0 ? 4 : 5).wing([-.4, -.15, .3 * s], [-1.8, -.18, .3 * s], [-2.8, -1.1, 1.1 * s], [-3.4, -1.14, 1.15 * s], .16, .05, [0, .7, .7 * s], 4 * q);
      line(K.set(M.G1, s > 0 ? 2 : 3), M.G1, [[-.7, .3, .36 * s], [-2.8, 1.12, 1.1 * s]], .03); line(K.set(M.G1, s > 0 ? 4 : 5), M.G1, [[-.6, -.26, .36 * s], [-2.7, -1.14, 1.06 * s]], .03);
      box(K, M.P2, 1, [-.7, .02, .44 * s], [1.3, .34, .3], .08); box(K, M.PANE, 1, [-.55, .06, .61 * s], [.6, .16, .05], .02); line(K.set(M.G1, 0), M.G1, [[3.6, -.02, .06 * s], [2, .04, .19 * s], [.8, .06, .29 * s]], .024); X.gun(K.set(M.METAL, 1), [.1, -.34, .22 * s], 1.7, .035); });
    box(K, M.P2, 1, [-1.1, .38, 0], [1.1, .22, .3], .07); K.set(M.GLASS, 1).loft([[-.4, .02, .32, .2, 2], [0, .17, .46, .2, 2.2], [.9, .04, .24, .16, 2]], 6, 8, {}); K.both(function (s) { X.jet(K.set(M.NOZZLE, 1), F, [-2.85, .1 * s, .26 * s], .2, 1.5); });
    return { flames: F, fcol: [.2, 1.5, 1.7], lamps: [[-.55, .06, .7, .1, .7, .9, .4]], own: [[-3, 0, 0, .3, 1.8, 2], [-.5, .3, .8, .1, .6, .8], [2.4, .4, 0, .04, .2, .25]] }; };

  // ---- 5 swarm: a small flat spear, two swallow tails
  K0.swarm = function (K) { var q = K.q, F = []; K.set(M.P1, 0).loft([[-1.7, .42, .2, -.2, 3], [-.8, .62, .26, -.22, 2.6], [.6, .42, .2, -.16, 2.3], [2.9, .02, .01, -.02, 2]], 7 * q, 10 * q, { crease: 24 });
    K.both(function (s) { K.set(M.P1, s > 0 ? 1 : 2).wing([-.5, .04, .45 * s], [-1.4, .04, .4 * s], [-1.6, .05, 1.15 * s], [-2.2, .05, 1.2 * s], .16, .06, null, 3 * q); line(K, M.G1, [[-.75, .14, .55 * s], [-1.65, .1, 1.1 * s]], .035); line(K.set(M.G1, 0), M.G1, [[2.2, .08, .06 * s], [.9, .22, .24 * s], [.5, .28, .12 * s], [-.3, .3, .14 * s]], .035); });
    box(K, M.P2, 3, [-1.15, .26, 0], [.9, .22, .5], .06); box(K, M.G2, 3, [-1.1, .4, 0], [.42, .05, .2], .02); X.jet(K.set(M.NOZZLE, 3), F, [-1.95, 0, 0], .28, 1.3); return { flames: F, fcol: [.9, .35, 2], lamps: [[-1.1, .5, 0, .7, .3, 1.6, .5]], own: [[-2.2, 0, 0, .8, .3, 1.8], [-1.1, .8, 0, .4, .16, 1], [1, .6, 0, .16, .08, .4]] }; };

  // ---- 6 mine: a round dark disc with orange spikes all round, a snout and two engines
  K0.mine = function (K) { var F = [], i, a; K.set(M.P1, 0).lathe([[-.42, .3], [-.4, 1], [-.16, 1.48], [.12, 1.5], [.34, 1.1], [.4, .62], [.3, .55], [.3, .01]], { at: [0, 0, 0], axis: 1, crease: 28 }, 18); X.ring(K.set(M.P2, 0), [0, .3, 0], 1, 1.12, 1.22, .16, 18);
    for (i = 0; i < 12; i++) { a = (i + .5) / 12 * 2 * PI; var c = Math.cos(a), s = Math.sin(a), l = i % 3 === 1 ? 2.45 : 2.1; X.cyl(K.set(M.METAL, 1), [c * 1.5, 0, s * 1.5], 1, .26, .17, .17, 6); X.spike(K.set(M.P3, 1), [c * 1.5, 0, s * 1.5], [c * l, 0, s * l], .15); }
    for (i = 0; i < 4; i++) { a = i * PI / 2 + PI / 2; X.put(K, X.turn([0, 0, 0], 1, a), function () { box(K, M.P2, 0, [.86, .42, 0], [.36, .12, .52], .03); [-.16, 0, .16].forEach(function (z) { box(K, i === 1 || i === 2 ? M.G1 : M.METAL, 0, [.86, .49, z], [.24, .05, .1], .015); }); }); }
    X.ring(K.set(M.P2, 0), [0, .42, 0], 1, .34, .52, .14, 14); K.set(M.G1, 0).ball([0, .4, 0], .32, 1); K.set(M.P1, 2).loft([[1.1, .42, .3, -.26, 3], [1.9, .3, .22, -.2, 3], [2.5, .1, .06, -.1, 2.4]], 4, 10, { crease: 30 }); K.both(function (s) { X.gun(K.set(M.METAL, 2), [2.1, 0, .2 * s], .75, .035); X.ring(K, [1.55, .28, .02], 1, .1, .2, .08, 8); X.cyl(K.set(M.P2, 3), [-1.7, 0, .46 * s], 0, .6, .3, .3, 10); X.jet(K.set(M.NOZZLE, 3), F, [-2.15, 0, .46 * s], .24, 1); });
    return { flames: F, fcol: [1.8, .75, .12], move: { 1: { m: 'spin', at: [0, 0, 0], r: .5 } }, lamps: [[0, .7, 0, 2, .9, .15, .9]], own: [[0, .95, 0, 1.8, .8, .12], [-2.3, 0, 0, 1.4, .6, .12], [1.4, .9, 0, .3, .13, .02]] }; };

  // ---- 7 shielder: a thick horseshoe ram in front, tubes and two big engines behind
  K0.shielder = function (K) { var F = []; box(K, M.P1, 1, [2.35, 0, 0], [1, .95, 2.1], .26); K.both(function (s) { X.put(K, X.turn([1.85, 0, 1.32 * s], 1, .62 * s), function () { box(K, M.P1, 1, [0, 0, 0], [1.5, .92, .72], .22); }); box(K, M.P1, 1, [.95, 0, 1.55 * s], [1.3, .86, .62], .2); line(K.set(M.G1, 1), M.G1, [[1.75, .44, .5 * s], [1.6, .44, .95 * s], [.5, .46, 1.35 * s]], .045); line(K, M.G1, [[1.7, -.1, 1.8 * s], [.4, -.1, 1.9 * s]], .04);
      box(K, M.P2, 0, [-.7, .02, 1.12 * s], [1.9, .7, .8], .12); X.slats(K.set(M.METAL, 0), 6, [-1.3, .4, 1.15 * s], [.12, .1, .62], [.24, 0, 0]); X.cyl(K.set(M.P1, 2), [-1.7, .1, .84 * s], 0, 1.5, .55, .62, 12); X.ring(K.set(M.G2, 2), [-1.25, .1, .84 * s], 0, .55, .68, .2, 12); X.jet(K.set(M.NOZZLE, 2), F, [-2.75, .1, .84 * s], .5, 1.7); box(K, M.G2, 0, [-.2, .4, .62 * s], [.5, .06, .1], .02); });
    K.set(M.P2, 0).loft([[-2.4, .5, .5, -.42, 3], [-1, .75, .55, -.45, 3.4], [1.9, .8, .4, -.4, 3.4]], 4, 12, { crease: 30 }); X.cyl(K.set(M.P1, 3), [.35, .52, 0], 0, 1.1, .34, .4, 10); X.cyl(K.set(M.METAL, 3), [1.15, .52, 0], 0, .7, .15, .15, 8); X.ring(K.set(M.G1, 3), [.95, .52, 0], 0, .16, .3, .08, 10); box(K, M.P1, 3, [-.6, .66, 0], [.7, .3, .7], .08); box(K, M.PANE, 3, [-.6, .83, 0], [.4, .05, .36], .02);
    return { flames: F, fcol: [1.8, .75, .12], lamps: [[-1.25, .75, .84, 1.6, .7, .1, .5], [-1.25, .75, -.84, 1.6, .7, .1, .5]], own: [[-3, .1, 0, 2, .85, .16], [1.2, .9, 0, .3, .15, .9], [-1.2, 1, 0, .8, .35, .06]] }; };

  // ---- 8 kamikaze: a cone, a red spiked ball in a ring, swept fins
  K0.kamikaze = function (K) { var q = K.q, F = [], i, a; K.set(M.P1, 0).lathe([[1.35, .62], [1.5, .66], [2, .5], [3.4, .02]], { at: [0, 0, 0], caps: false, crease: 24 }, 12); X.ring(K.set(M.METAL, 0), [1.45, 0, 0], 0, .5, .72, .14, 12); K.set(M.P1, 0).loft([[-.2, .7, .5, -.5, 3], [.9, .74, .5, -.5, 3], [1.5, .6, .42, -.42, 2.6]], 4, 12, { crease: 30 });
    X.ring(K.set(M.P1, 1), [-.4, 0, 0], 1, 1.06, 1.42, .62, 20); X.ring(K.set(M.METAL, 1), [-.4, .3, 0], 1, 1.1, 1.3, .1, 20); K.set(M.CRIM, 2).ball([-.4, .06, 0], .66, 1); X.cyl(K.set(M.P3, 2), [-.4, .12, 0], 1, .34, 1.06, 1.02, 16);
    for (i = 0; i < 12; i++) { a = i * PI / 6; var c = Math.cos(a), s = Math.sin(a); X.spike(K.set(M.P3, 1), [-.4 + c * 1.35, 0, s * 1.35], [-.4 + c * (i % 3 ? 1.75 : 2.05), 0, s * (i % 3 ? 1.75 : 2.05)], .13); if (i % 2) X.spike(K.set(M.CRIM, 2), [-.4 + c * .5, .3, s * .5], [-.4 + c * 1, .4, s * 1], .12); }
    K.both(function (s) { K.set(M.P1, s > 0 ? 3 : 4).wing([-1.5, 0, .4 * s], [-2.7, 0, .3 * s], [-2.8, .05, 1.85 * s], [-3.7, .05, 1.85 * s], .2, .07, null, 4 * q); line(K, M.G1, [[-1.75, .12, .55 * s], [-2.85, .1, 1.7 * s]], .035); box(K, M.P2, 5, [-2.2, 0, .32 * s], [1.6, .5, .4], .08); X.jet(K.set(M.NOZZLE, 5), F, [-3.15, 0, .38 * s], .24, 1.3); line(K.set(M.RUBBER, 0), M.RUBBER, bend([[1, .4, .6 * s], [.8, .5, 1.05 * s], [.4, .3, 1.15 * s]], 5), .08); box(K, M.G2, 0, [1.1, .48, .34 * s], [.4, .08, .14], .02); for (i = 0; i < 3; i++) X.spike(K.set(M.METAL, 0), [1.75 + i * .35, .1, (.55 - i * .13) * s], [1.6 + i * .35, .2, (.95 - i * .16) * s], .06); });
    K.set(M.P1, 5).wing([-1.7, .2, 0], [-2.8, .2, 0], [-2.9, .95, 0], [-3.5, .95, 0], .12, .05, [0, 0, 1], 3 * q); return { flames: F, fcol: [1.9, .55, .1], move: { 1: { m: 'spin', at: [-.4, 0, 0], r: 1.4 } }, lamps: [[-.4, .8, 0, 2.6, .2, .12, 1.4]], own: [[-.4, 1.2, 0, 2.6, .16, .1], [-3.2, 0, 0, 1.6, .5, .1], [1.6, 1, 0, .4, .05, .06]] }; };

  // ---- 9 splitter: two halves with the lightning that holds them together
  K0.splitter = function (K) { var q = K.q, F = []; K.both(function (s) { var p = s > 0 ? 0 : 1; K.set(M.P1, p).loft([[-2.7, .28, .34, -.34, 3], [-1.6, .42, .46, -.42, 3], [.4, .4, .42, -.38, 2.8], [1.9, .22, .22, -.24, 2.4], [2.9, .03, 0, -.04, 2]], 9 * q, 10 * q, { z: .72 * s, crease: 28, mat: function (x, v) { return [v > .55 && v < .95 ? M.P2 : M.P1, p]; } });
      box(K, M.P2, p, [-1.9, .2, .98 * s], [1.3, .5, .5], .1); K.set(M.P1, p).wing([-.9, .2, 1 * s], [-2.4, .2, 1 * s], [-2.2, .4, 1.62 * s], [-2.9, .4, 1.62 * s], .22, .08, null, 3 * q); X.cyl(K.set(M.METAL, p), [-2.85, .05, .8 * s], 0, .6, .24, .28, 10); K.set(M.HOT).ball([-3.1, .05, .8 * s], .16); line(K.set(M.G2, p), M.G2, [[1.6, .26, .62 * s], [.3, .46, .7 * s], [-1, .5, .72 * s]], .03); box(K, M.METAL, p, [-.2, .46, .8 * s], [.8, .1, .26], .03); box(K, M.P2, p, [-.6, 0, .36 * s], [3.2, .3, .14], .04); });
    X.gun(K.set(M.METAL, 0), [2, -.1, .75], 1.5, .04); X.gun(K.set(M.METAL, 1), [2, .1, -.75], .9, .04); K.set(M.G1, 2).tube(bend([[2.5, 0, 0], [1.6, .05, .08], [.8, 0, -.08], [0, .06, .09], [-.8, 0, -.09], [-1.7, .05, .06], [-3, 0, 0]], 14), .1, 5); K.set(M.G2, 2); [[1.2, .5], [.1, -.5], [-1.1, .5], [-1.8, -.5]].forEach(function (c) { K.tube(bend([[c[0], .06, 0], [c[0] - .15, .16, c[1] * .35], [c[0] + .1, .1, c[1] * .7], [c[0] - .1, .16, c[1]]], 5), .035, 4); });
    F.push([-2.7, 0, 0, .3, 1.5]); return { flames: F, fcol: [.8, .5, 2.2], move: { 2: { m: 'wave', at: [2.5, 0, 0], ax: [0, 0, 1], r: 17, a: .022, k: 3 } }, lamps: [[.8, .3, 0, .7, .4, 1.8, 1], [-1.2, .3, 0, .7, .4, 1.8, 1]], own: [[0, .1, 0, 1.1, .6, 2.6], [-2.2, .1, 0, 1, .5, 2.4], [1.6, .1, 0, .9, .5, 2]] }; };

  var dark = [.05, .055, .08, .4, 1];
  MODELS.TYPES = {
    drone: { m: 'drone', f: 'drone', base: 0, share: .86, len: 78, pal: { STEEL: [.07, .15, .105, .25, 1] }, ldr: { STEEL: [.62, .4, .06, .4, 1], CYAN: [2.2, 1.3, .2] } },
    'fk-diver': { m: 'dart', f: 'dart', base: .85, share: .9, len: 84, pal: {} },
    gunship: { m: 'gunship', f: 'gunship', base: 0, share: .92, len: 128, pal: { SLATE: [.13, .085, .27, .35, 1], CRIM: [.75, .25, 2.2] } },
    charger: { m: 'charger', f: 'dart', base: .12, share: .87, len: 80, pal: { P1: [.5, .02, .03, .25, 1], P2: [.13, .03, .045, .4, 1], G1: [3, .16, .08] } },
    turret: { m: 'turret', f: 'gunship', base: .85, share: .9, len: 84, pal: { P1: [.52, .27, .035, .45, 1], P2: [.12, .085, .04, .4, .6], G1: [2.4, 1.1, .12] } },
    flank: { m: 'flank', f: 'dart', base: .15, share: .91, len: 72, pal: { P1: [.02, .42, .5, .35, 1], P2: [.03, .1, .13, .4, 1], G1: [.1, 1.9, 2.1] } },
    swarm: { m: 'swarm', f: 'dart', base: .8, share: .9, len: 66, pal: { P1: [.24, .035, .5, .3, 1], P2: [.06, .04, .1, .4, .5], G1: [.75, .3, 2.4], G2: [.2, 1.4, 2] } },
    mine: { m: 'mine', f: 'drone', base: .95, share: .92, len: 66, pal: { P1: [.075, .09, .125, .4, 1], P2: [.03, .035, .05, .4, 0], P3: [.95, .27, .015, .2, 0], G1: [2.5, 1, .1] } },
    shielder: { m: 'shielder', f: 'gunship', base: .75, share: .89, len: 72, pal: { P1: [.015, .4, .42, .3, 1], P2: [.045, .06, .1, .4, 1], G1: [.75, .25, 2.2], G2: [2.4, .95, .1] } },
    kamikaze: { m: 'kamikaze', f: 'dart', base: .85, share: .9, len: 66, pal: { P1: [.07, .105, .16, .4, 1], P2: [.03, .04, .06, .4, 1], P3: [.75, .015, .02, .2, 0], CRIM: [3, .12, .08], G1: [.1, 1.2, 1.3], G2: [.8, .25, 2.1] } },
    splitter: { m: 'splitter', f: 'drone', base: .75, share: .9, len: 68, pal: { P1: [.25, .018, .13, .25, 1], P2: [.06, .03, .07, .4, 1], G1: [1.5, 1, 3], G2: [.6, .35, 2.4] } },
    gate: { m: 'gate', f: 'gunship', base: .4, share: 1, len: 150, still: 1, pal: { P1: [.03, .23, .23, .3, 1], P2: dark, G1: [.1, 1.6, 1.5], G2: [2.2, .8, .1], G3: [.8, .25, 2.1] } } };
  if (typeof module !== 'undefined') module.exports = MODELS;
})(typeof MODELS === 'undefined' ? require('./actor-models.js') : MODELS);

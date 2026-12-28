/* Nightrun film look: the actors as models by code (no files). Units metres, nose = +x, up = +y, right side = +z.
   MODELS.build(kind, q) -> {v: Float32Array (p3 n3 mat part ao), solid, glass: [first, count], C: part centres, tris}. q 1 = play, 2 = large still. */
var MODELS = (function (FILM) { 'use strict';
  var M = { HULL: 0, DARK: 1, GLASS: 2, METAL: 3, NOZZLE: 4, CYAN: 5, MAG: 6, LAMP: 7, RED: 8, ORANGE: 9, SUIT: 10, RUBBER: 11, STEEL: 12, BLUE: 13, BLADE: 14, AMBER: 15, SLATE: 16, DISC: 17, VISOR: 18, CARGO: 19, PANE: 20, CRIM: 21, HOT: 22 };
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, unit = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, sgp = function (v, e) { return Math.sign(v) * Math.pow(Math.abs(v), e); };
  function Kit(q) { this.q = q; this.out = []; this.mat = 0; this.part = 0; this.map = null; }
  Kit.prototype = {
    set: function (mat, part) { this.mat = mat; if (part != null) this.part = part; return this; },
    // closed or open grid of points; tris are turned outwards by the sign of the volume, normals soft up to the crease angle
    raw: function (tris, crease) { var self = this, map = this.map, cg = [0, 0, 0], n = 0, vol = 0, cr = Math.cos((crease || 40) * Math.PI / 180), at = {};
      if (map) tris = tris.map(function (t) { return [map(t[0]), map(t[1]), map(t[2]), t[3], t[4]]; });
      tris = tris.filter(function (t) { var c = cross(sub(t[1], t[0]), sub(t[2], t[0])); t.a = Math.hypot(c[0], c[1], c[2]); return t.a > 1e-7; });
      tris.forEach(function (t) { for (var k = 0; k < 3; k++) { cg[0] += t[k][0]; cg[1] += t[k][1]; cg[2] += t[k][2]; n++; } }); cg = cg.map(function (v) { return v / n; });
      tris.forEach(function (t) { vol += dot(sub(t[0], cg), cross(sub(t[1], cg), sub(t[2], cg))); });
      tris.forEach(function (t) { if (vol < 0) { var s = t[1]; t[1] = t[2]; t[2] = s; } t.n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))); t.k = [0, 1, 2].map(function (k) { return t[k].map(function (v) { return Math.round(v * 2000); }).join(); }); t.k.forEach(function (k) { (at[k] = at[k] || []).push(t); }); });
      tris.forEach(function (t) { for (var k = 0; k < 3; k++) { var s = [0, 0, 0]; at[t.k[k]].forEach(function (o) { if (dot(o.n, t.n) > cr) { s[0] += o.n[0] * o.a; s[1] += o.n[1] * o.a; s[2] += o.n[2] * o.a; } }); s = unit(s); self.out.push([t[k][0], t[k][1], t[k][2], s[0], s[1], s[2], t[3] != null ? t[3] : self.mat, t[4] != null ? t[4] : self.part, 1]); } }); return this; },
    grid: function (nu, nv, f, crease, mat, caps) { var P = [], t = [], i, j; for (i = 0; i <= nu; i++) { P[i] = []; for (j = 0; j <= nv; j++) P[i][j] = f(i / nu, j / nv); }
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var m = mat ? mat((i + .5) / nu, (j + .5) / nv) : [], a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1]; t.push([a, b, c, m[0], m[1]], [a, c, d, m[0], m[1]]); }
      if (caps !== false) [0, nu].forEach(function (i) { var c = [0, 0, 0], j; for (j = 0; j < nv; j++) c = c.map(function (v, k) { return v + P[i][j][k] / nv; }); var m = mat ? mat(i ? 1 : 0, .5) : []; for (j = 0; j < nv; j++) t.push(i ? [P[i][j], c, P[i][j + 1], m[0], m[1]] : [P[i][j], P[i][j + 1], c, m[0], m[1]]); });
      return this.raw(t, crease); },
    // body from rows [x, half width, top, bottom, squareness 2 = round .. 5 = box]
    loft: function (S, nu, nv, o) { o = o || {}; var col = function (k) { return S.map(function (s) { return [s[0], s[k]]; }); }, T = [1, 2, 3, 4].map(col), x0 = S[0][0], x1 = S[S.length - 1][0], self = this;
      this.sec = function (x) { return T.map(function (t) { return FILM.track(t, x); }); };
      this.skin = function (x, a, lift) { var s = self.sec(x), e = 2 / s[3], c = Math.cos(a), n = Math.sin(a), mid = (s[1] + s[2]) / 2, h = (s[1] - s[2]) / 2; return [x, mid + sgp(n, e) * (h + (lift || 0)), sgp(c, e) * (s[0] + (lift || 0)) + (o.z || 0)]; }; var skin = this.skin;
      return this.grid(nu, nv, function (u, v) { var x = x0 + (x1 - x0) * (o.even ? u : u); return skin(x, v * 2 * Math.PI + .0001); }, o.crease || 38, o.mat && function (u, v) { return o.mat(x0 + (x1 - x0) * u, v); }); },
    box: function (c, s, r, shape) { var t = [], n = [], cut = function (h) { return [-h, -h + Math.min(r, h * .9), h - Math.min(r, h * .9), h]; }, X = [cut(s[0] / 2), cut(s[1] / 2), cut(s[2] / 2)], f = function (i) { var p = [X[0][i[0]], X[1][i[1]], X[2][i[2]]], inr = [0, 1, 2].map(function (k) { return Math.max(X[k][1], Math.min(X[k][2], p[k])); }), d = sub(p, inr), l = Math.hypot(d[0], d[1], d[2]); if (l) p = inr.map(function (v, k) { return v + d[k] / l * Math.min(Math.abs(X[k][0] - X[k][1]), r); }); p = [p[0] + c[0], p[1] + c[1], p[2] + c[2]]; return shape ? shape(p) : p; };
      for (var ax = 0; ax < 3; ax++) for (var sd = 0; sd < 4; sd += 3) for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) { var g = function (u, v) { var i = [0, 0, 0]; i[ax] = sd; i[(ax + 1) % 3] = u; i[(ax + 2) % 3] = v; return f(i); }, A = g(a, b), B = g(a + 1, b), C = g(a + 1, b + 1), D = g(a, b + 1); if (sd) t.push([A, B, C], [A, C, D]); else t.push([A, C, B], [A, D, C]); }
      return this.raw(t, 52); },
    lathe: function (prof, o, sides, mat) { sides = Math.round((sides || 14) * (this.q > 1 ? 2 : 1)); var ax = o.axis || 0; return this.grid(prof.length - 1, sides, function (u, v) { var p = prof[Math.round(u * (prof.length - 1))], a = v * 2 * Math.PI, q = [Math.cos(a) * p[1], Math.sin(a) * p[1]]; return ax ? [o.at[0] + q[0], o.at[1] + p[0], o.at[2] + q[1]] : [o.at[0] + p[0], o.at[1] + q[0], o.at[2] + q[1]]; }, o.crease || 34, mat && function (u) { return [mat[Math.min(mat.length - 1, Math.floor(u * (prof.length - 1)))]]; }, o.caps); },
    ball: function (c, r, sq) { var p = []; for (var i = 0; i <= 8; i++) { var a = Math.PI * i / 8; p.push([-Math.cos(a) * r * (sq || 1), Math.max(1e-3, Math.sin(a) * r)]); } return this.lathe(p, { at: c, crease: 80 }, 10); },
    tube: function (P, r, n) { n = n || (this.q > 1 ? 8 : 5); return this.grid(P.length - 1, n, function (u, v) { var i = Math.round(u * (P.length - 1)), d = unit(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), s = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(s, d), a = v * 2 * Math.PI, R = r.length ? r[i] : r; return P[i].map(function (x, k) { return x + (s[k] * Math.cos(a) + w[k] * Math.sin(a)) * R; }); }, 70); },
    // flat wing: root and tip as [leading edge point, trailing edge point], thickness at root and tip
    wing: function (r0, r1, t0, t1, h0, h1, up, nu, mat) { up = up || [0, 1, 0]; var pr = [[0, 0], [.04, .55], [.16, .95], [.4, 1], [.72, .7], [1, .08], [.72, -.5], [.4, -.7], [.16, -.65], [.04, -.4], [0, 0]]; return this.grid(nu || 6 * this.q, 10, function (u, v) { var p = pr[Math.round(v * 10)], h = (h0 + (h1 - h0) * u) * p[1] / 2; return [0, 1, 2].map(function (k) { var a = r0[k] + (t0[k] - r0[k]) * u, b = r1[k] + (t1[k] - r1[k]) * u; return a + (b - a) * p[0] + up[k] * h; }); }, 30, mat); },
    both: function (f) { f.call(this, 1); f.call(this, -1); return this; } };
  var bend = function (P, n) { var o = []; for (var i = 0; i <= n; i++) { var u = i / n * (P.length - 1), a = Math.min(P.length - 2, Math.floor(u)), f = u - a, g = function (k) { return P[Math.max(0, Math.min(P.length - 1, k))]; }; o.push([0, 1, 2].map(function (k) { var p0 = g(a - 1)[k], p1 = g(a)[k], p2 = g(a + 1)[k], p3 = g(a + 2)[k]; return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); })); } return o; };
  var line = function (K, x0, x1, a, n, lift) { var P = []; for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, s = typeof a === 'function' ? a(i / n) : a; P.push(K.skin(x, s, lift || .012)); } return P; };
  var nozzle = function (K, at, r, part) { K.set(M.NOZZLE, part).lathe([[.55, r * .8], [.5, r * .98], [.1, r * 1.05], [.02, r * 1.14], [-.1, r * 1.14], [-.16, r * 1.02], [-.5, r * .86], [-.52, r * .76], [-.2, r * .72], [.05, r * .3], [.06, .01]], { at: at, caps: false }, 14, [M.NOZZLE, M.NOZZLE, M.NOZZLE, M.METAL, M.NOZZLE, M.NOZZLE, M.NOZZLE, M.HOT, M.HOT, M.HOT]);
    var n = K.q > 1 ? 18 : 9; for (var i = 0; i < n; i++) { var a = i / n * 2 * Math.PI, y = Math.cos(a), z = Math.sin(a); K.set(M.METAL).box([at[0] - .3, at[1] + y * r * .93, at[2] + z * r * .93], [.34, .03, .03], .008, null); } };

  var KINDS = {
    ship: function (K) { var q = K.q, hz = function (x) { return x > 2.1 ? 0 : x > -.4 ? 1 : x > -2.4 ? 2 : 3; };
      K.loft([[-4, .62, .46, -.36, 3.2], [-3.3, .86, .6, -.46, 3], [-2, 1.06, .72, -.54, 2.7], [-.4, 1.08, .7, -.56, 2.5], [1, .9, .54, -.5, 2.3], [2.3, .6, .27, -.42, 2.15], [3.5, .32, .02, -.34, 2.1], [4.4, .12, -.13, -.27, 2.2], [4.72, .035, -.19, -.23, 2.2]], 30 * q, 20 * q, { mat: function (x, v) { return [v > .56 && v < .94 ? M.DARK : M.HULL, hz(x)]; } }); var skin = K.skin, S = { skin: skin };
      // lit seams: cyan along the chine, violet on the shoulder with a jog (the painted ship's circuit lines)
      K.both(function (s) { var side = function (a) { return s > 0 ? a : Math.PI - a; };
        K.set(M.CYAN, 0).tube(line(S, 4.45, 2.1, side(.06), 14), .02); K.set(M.CYAN, 1).tube(line(S, 2.1, .95, side(.06), 6), .022);
        K.set(M.MAG, 0).tube(line(S, 3.9, 2.15, function (u) { return side(.62 + .16 * u); }, 10), .015);
        // canards
        K.set(M.HULL, 0).wing([2.75, -.12, .45 * s], [1.95, -.14, .55 * s], [2.05, -.2, 1.42 * s], [1.72, -.2, 1.42 * s], .09, .04);
        // main wing, swept and hanging a little like in the title picture
        K.set(M.HULL, s > 0 ? 4 : 5).wing([.35, .02, .9 * s], [-2.95, .02, .85 * s], [-2.35, -.46, 4.15 * s], [-3.75, -.46, 4.15 * s], .3, .09, null, 12 * q, function (u, v) { return [u > .52 && u < .62 ? M.DARK : v < .09 || v > .91 ? M.METAL : M.HULL]; });
        K.set(M.CYAN).tube([[.1, .085, 1.15 * s], [-1.08, -.13, 2.5 * s], [-2.2, -.36, 3.86 * s]], .021);
        K.set(M.DARK).box([-3.05, -.2, 2.55 * s], [.62, .07, 1.5], .02, function (p) { return [p[0] - Math.abs(p[2]) * .13 + .3, p[1] - (Math.abs(p[2]) - 2.55) * .15, p[2]]; });
        K.set(M.METAL).lathe([[1.05, .02], [.95, .07], [.5, .11], [-.7, .12], [-.95, .07], [-1, .02]], { at: [-2.95, -.47, 4.2 * s] }, 8); K.set(M.RED).ball([-1.86, -.47, 4.2 * s], .075); K.set(M.RED).ball([-3.98, -.47, 4.2 * s], .06);
        // engine nacelle with square mouth, slats, side window of light
        K.set(M.HULL, s > 0 ? 6 : 7).box([-1.75, .1, 1.18 * s], [3.7, .84, .78], .13, function (p) { var k = (p[0] + 3.6) / 3.7; return [p[0] + (p[1] - .1) * -.35 * k, p[1] - .05 * k, p[2] + .05 * s * k]; });
        K.set(M.DARK).box([.0, .06, 1.22 * s], [.42, .7, .64], .05, function (p) { return [p[0] - (p[1] - .06) * .35, p[1], p[2]]; });
        for (var i = 0; i < 5; i++) K.set(i === 2 ? M.CYAN : M.METAL).box([.2 - (i - 2) * -.05 * 0 - (i - 2) * .045, .06 + (i - 2) * .125, 1.22 * s], [.12, .035, .56], .012);
        K.set(M.PANE).box([-1.35, .2, 1.585 * s], [1.15, .2, .06], .03, function (p) { return [p[0] + (p[1] - .2) * .9, p[1], p[2]]; }); K.set(M.METAL).box([-1.35, .2, 1.565 * s], [1.36, .33, .06], .03, function (p) { return [p[0] + (p[1] - .2) * .9, p[1], p[2]]; });
        for (i = 0; i < 4; i++) K.set(M.DARK).box([-2.55 - i * .17, .12, 1.57 * s], [.08, .42, .07], .015, function (p) { return [p[0] + (p[1] - .1) * .4, p[1], p[2]]; });
        K.set(M.MAG).tube([[-.15, -.24, 1.6 * s], [-1.5, -.24, 1.585 * s], [-1.75, -.12, 1.585 * s], [-3.3, -.12, 1.575 * s]], .017);
        K.set(M.METAL).box([-3.62, .1, 1.18 * s], [.12, .92, .86], .05); nozzle(K, [-3.95, .1, 1.18 * s], .4, s > 0 ? 6 : 7);
        // cables between nacelle and spine
        K.set(M.RUBBER); [0, 1, 2].forEach(function (i) { K.tube(bend([[-2.1 - i * .3, .5, 1.02 * s], [-2.3 - i * .3, .78, .86 * s], [-2.5 - i * .3, .78, .55 * s]], 6), .032); });
        // twin fins
        K.set(M.HULL, 8).wing([-1.95, .5, .72 * s], [-3.75, .48, .74 * s], [-3.55, 1.78, 1.24 * s], [-4.2, 1.8, 1.25 * s], .15, .05, [0, .34 * -1, .94 * s], 5 * q); K.set(M.CYAN).tube([[-2.1, .62, .8 * s], [-3.5, 1.72, 1.24 * s]], .016); K.set(M.RED).ball([-4.12, 1.83, 1.26 * s], .045);
        // head lamp in a housing
        K.set(M.METAL, 1).box([2.18, -.12, .66 * s], [.62, .25, .2], .07, function (p) { return [p[0], p[1], p[2] - (p[0] - 2.18) * .27 * s]; }); K.set(M.LAMP).ball([2.4, -.12, .68 * s], .1);
        // nose guns
        K.set(M.METAL, 1).box([1.75, -.5, .42 * s], [.8, .16, .18], .04); K.tube([[2, -.5, .42 * s], [3.5, -.5, .4 * s]], .045); K.tube([[3.35, -.5, .4 * s], [3.72, -.5, .4 * s]], .066);
        // walkway plates, hatches, handles, hoses under the deck line
        K.set(M.DARK, 2).box([-.55, .685, .5 * s], [.7, .04, .34], .015); K.set(M.METAL).tube([[.95, .56, .52 * s], [.9, .63, .54 * s], [.55, .67, .57 * s], [.5, .61, .57 * s]], .014); });
      // spine with scoop and slats behind the glass
      K.set(M.HULL, 2).loft([[-3.7, .2, .62, .3, 3], [-2.6, .4, .92, .3, 3], [-1, .52, 1.12, .3, 3], [.05, .5, 1.16, .3, 2.6], [.3, .44, 1.1, .3, 2.4]], 12 * q, 14 * q, {}); var sp = { skin: K.skin };
      K.set(M.DARK).box([-.9, 1.16, 0], [.95, .17, .52], .06, function (p) { return [p[0], p[1] - (p[0] < -.9 ? (-.9 - p[0]) * .16 : 0), p[2]]; }); for (var i = 0; i < 4; i++) K.set(i % 2 ? M.METAL : M.DARK).box([-.43, 1.115 + i * .035, 0], [.06, .016, .42], .006); for (i = 0; i < 5; i++) K.set(M.METAL).box([-1.75 - i * .16, 1.045 - i * .035, 0], [.07, .06, .5 - i * .03], .015);
      K.both(function (s) { K.set(M.MAG, 2).tube(line(sp, .1, -3.3, s > 0 ? .75 : Math.PI - .75, 10), .016); });
      K.set(M.METAL, 8).tube([[-3.05, .8, .12], [-3.35, 1.75, .12]], .012); K.tube([[-2.8, .85, -.15], [-3.05, 1.45, -.15]], .01);
      // belly: parcel box with straps, small lift jets
      K.set(M.CARGO, 9).box([-1.1, -.72, 0], [1.9, .42, 1.1], .07); [-1.65, -.6].forEach(function (x) { K.set(M.RUBBER).box([x, -.72, 0], [.1, .45, 1.14], .03); }); K.set(M.AMBER).box([-.14, -.72, .3], [.03, .06, .3], .01);
      // cockpit: seat, pilot, panel; then the glass and its frame
      K.set(M.RUBBER, 1).box([.62, .72, 0], [.2, .72, .46], .07, function (p) { return [p[0] - (p[1] - .7) * .3, p[1], p[2]]; }); K.set(M.SUIT).box([.86, .62, 0], [.3, .4, .5], .12); K.set(M.HULL).ball([.88, .93, 0], .175, 1.08); K.set(M.VISOR).ball([.955, .925, 0], .14, 1); K.set(M.DARK).box([1.62, .56, 0], [.34, .2, .5], .05); K.set(M.CYAN).box([1.45, .65, 0], [.02, .07, .36], .005);
      K.both(function (s) { K.set(M.SUIT).tube([[.88, .74, .26 * s], [1.05, .58, .3 * s], [1.35, .6, .16 * s]], .06); });
      var can = [[.05, .46, 1.13, .3, 2.2], [.5, .52, 1.17, .3, 2.2], [1.1, .5, 1.08, .3, 2.2], [1.8, .4, .82, .22, 2.2], [2.45, .22, .46, .14, 2.2], [2.75, .05, .25, .1, 2.2]];
      K.set(M.GLASS, 1).loft(can, 14 * q, 16 * q, {}); var cs = { skin: K.skin };
      [.1, .62, 1.62].forEach(function (x, i) { var P = []; for (var k = 0; k <= 12; k++) P.push(cs.skin(x + (i === 2 ? Math.sin(k / 12 * Math.PI) * -.18 : 0), .12 + (Math.PI - .24) * k / 12, .012)); K.set(M.METAL).tube(P, i ? .026 : .04); });
      K.both(function (s) { K.set(M.METAL).tube(line(cs, .1, 2.72, s > 0 ? .3 : Math.PI - .3, 12, .008), .03); K.set(M.METAL).tube(line(cs, 1.6, 2.7, s > 0 ? 1.12 : Math.PI - 1.12, 7, .008), .02); });
      return { flames: [[-4.45, .1, 1.18, .34, 2.5], [-4.45, .1, -1.18, .34, 2.5]], fcol: [.25, .85, 1.25], lamps: [[2.5, -.12, .74, .5, 1.1, 1.3, .8], [2.5, -.12, -.74, .5, 1.1, 1.3, .8], [-1.86, -.47, 4.2, 1.5, .12, .1, .5], [-1.86, -.47, -4.2, 1.5, .12, .1, .5]], beam: [2.6, -.12, 0], muzzle: [3.8, -.5, 0], own: [[-4.6, .1, 0, .5, 1.5, 2.2], [2.7, .3, 0, .25, .6, .75], [-1.2, .5, 2.2, .1, .28, .4]], len: 9.1 }; },

    drone: function (K) { var q = K.q;
      K.loft([[-2.1, .38, .42, -.2, 3], [-1.4, .72, .72, -.62, 4], [0, .84, .8, -.8, 4.4], [.9, .74, .72, -.72, 4.2], [1.55, .5, .42, -.5, 3.6]], 12 * q, 16 * q, { crease: 32, mat: function (x, v) { return [v > .55 && v < .95 ? M.DARK : M.STEEL, x > .2 ? 0 : 3]; } });
      K.set(M.STEEL, 0).box([1.75, -.05, 0], [.62, .74, .84], .1); K.set(M.DARK).box([2.03, .02, 0], [.12, .56, .66], .04);
      K.both(function (s) { K.set(M.METAL, 0).lathe([[0, .16], [.12, .16], [.14, .11], [.06, .1], [.05, .01]], { at: [2.05, .05, .17 * s] }, 10); K.set(s > 0 ? M.AMBER : M.CYAN).ball([2.12, .05, .17 * s], .07);
        K.set(M.STEEL, s > 0 ? 4 : 5).box([-.2, -.05, .98 * s], [1.35, 1.06, .42], .11); K.set(M.DARK).box([.46, -.05, .98 * s], [.1, .86, .3], .03); for (var i = 0; i < 6; i++) K.set(M.METAL).box([.52, -.4 + i * .14, .98 * s], [.05, .04, .3], .01);
        K.set(M.AMBER).tube([[-.8, .22, 1.2 * s], [-.35, .22, 1.2 * s], [-.12, -.08, 1.2 * s], [.3, -.08, 1.2 * s]], .024); K.set(M.CYAN, 3).tube([[1.25, .5, .66 * s], [.5, .62, .8 * s], [.25, .66, .82 * s]], .024); K.set(M.CYAN, 0).tube([[1.45, -.36, .54 * s], [.9, -.6, .74 * s]], .02);
        K.set(M.RUBBER, 3); [0, 1, 2].forEach(function (i) { K.tube(bend([[-.75, -.35 - i * .1, .95 * s], [-1.2 - i * .1, -.85 - i * .06, .8 * s], [-1.6, -.5 + i * .1, .45 * s]], 8), .045); });
        K.set(M.METAL, 3).tube([[.9, -.74, .5 * s], [.85, -1.02, .56 * s], [-.9, -1.02, .56 * s], [-.95, -.74, .5 * s]], .04); });
      K.set(M.METAL, 0).ball([1.6, -.62, 0], .24); K.set(M.RED).ball([1.8, -.64, 0], .1);
      [[.25, 1, 1], [-1.75, .95, 2]].forEach(function (r) { K.set(M.METAL, 3).lathe([[-.35, .2], [0, .19], [.05, .1], [.4, .08]], { at: [r[0], .85, 0], axis: 1 }, 10); K.set(M.DARK, r[2]).ball([r[0], 1.3, 0], .13); for (var b = 0; b < 3; b++) { var a = b * 2.0944, c = Math.cos(a), s = Math.sin(a); K.map = function (p) { var x = p[0], z = p[2]; return [r[0] + x * c - z * s, p[1], x * s + z * c]; }; K.set(M.BLADE).box([.82, 1.3, 0], [1.4, .03, .2], .012, function (p) { return [p[0], p[1] + p[2] * .22, p[2]]; }); K.map = null; }
        K.set(M.DISC).lathe([[0, 1.55], [.012, 1.55], [.014, .001]], { at: [r[0], 1.3, 0], axis: 1, crease: 10 }, 18); });
      K.set(M.STEEL, 3).lathe([[.7, .2], [.5, .34], [-.5, .36], [-.7, .26]], { at: [-1.75, .55, 0], axis: 1 }, 12); K.set(M.DARK).lathe([[.7, .4], [0, .44], [-.5, .36], [-.55, .2]], { at: [-2.1, .1, 0] }, 12); nozzle(K, [-2.6, .05, 0], .27, 3);
      K.set(M.METAL, 3).box([-.35, .84, .3], [.26, .08, .22], .02); K.set(M.RED).box([-.35, .97, .3], [.17, .2, .17], .06); K.set(M.METAL).box([-.85, .84, .3], [.26, .08, .22], .02); K.set(M.BLUE).box([-.85, .97, .3], [.17, .2, .17], .06);
      return { flames: [[-2.95, .05, 0, .24, 1.3]], fcol: [1.5, .62, .16], lamps: [[-.35, 1, .3, 1.7, .1, .1, .7, 1], [-.85, 1, .3, .15, .3, 1.8, .7, 2], [2.2, .05, .17, 1, .5, .1, .3]], own: [[-2.9, .05, 0, 1.6, .6, .15], [-.35, 1.2, .3, .7, .05, .05], [-.85, 1.2, .3, .05, .12, .8]], len: 5.1 }; },

    dart: function (K) { var q = K.q;
      K.loft([[-2.3, .55, .3, -.28, 3], [-1.6, 1, .42, -.34, 2.6], [-.7, 1.02, .4, -.32, 2.2], [.8, .62, .28, -.24, 2], [2.3, .24, .08, -.1, 2], [3.2, .02, -.01, -.03, 2]], 16 * q, 14 * q, { crease: 26, mat: function (x) { return [M.SLATE, x > .6 ? 0 : 1]; } });
      K.both(function (s) { // orange blades along both edges, shoulders, engines
        K.set(M.ORANGE, s > 0 ? 2 : 3).wing([2.05, .02, .24 * s], [.2, .04, .7 * s], [-.45, 0, 1.42 * s], [-1.1, 0, 1.4 * s], .24, .16, null, 7 * q); K.set(M.CYAN).tube([[1.95, .1, .22 * s], [.6, .19, .66 * s], [-.6, .16, 1.2 * s]], .024);
        K.set(M.SLATE, s > 0 ? 4 : 5).wing([-.35, .05, .85 * s], [-2.15, .05, .8 * s], [-1.15, .02, 1.72 * s], [-2.05, .02, 1.66 * s], .4, .22, null, 5 * q); K.set(M.ORANGE).box([-1.95, .14, 1.28 * s], [.5, .2, .55], .05); K.set(M.MAG).tube([[-.8, .24, 1.05 * s], [-1.2, .24, 1.32 * s], [-1.7, .22, 1.32 * s]], .02);
        K.set(M.RUBBER, 1); [0, 1].forEach(function (i) { K.tube(bend([[-.55 - i * .25, .3, .8 * s], [-.75 - i * .25, .62, .62 * s], [-1.1 - i * .25, .55, .4 * s]], 6), .05); });
        nozzle(K, [-2.55, .04, .78 * s], .27, s > 0 ? 4 : 5); K.set(M.METAL, 1).wing([-1.5, .3, .5 * s], [-2.35, .28, .5 * s], [-2.2, .85, .66 * s], [-2.55, .85, .66 * s], .1, .04, [0, 0, 1], 3 * q); });
      K.set(M.ORANGE, 1).box([-.45, .43, 0], [1.1, .16, .42], .06, function (p) { return [p[0], p[1] - (p[0] + .45) * .09, p[2] * (1 - (p[0] + .45) * .4)]; }); for (var i = 0; i < 4; i++) K.set(M.CYAN).box([-.15 - i * .13, .5 - i * -.01, 0], [.05, .06, .22], .01);
      K.set(M.METAL, 1).box([-1.45, .46, 0], [.8, .2, .5], .06); K.set(M.DARK).box([.65, .29, 0], [.7, .07, .2], .03, function (p) { return [p[0], p[1] - (p[0] - .65) * .13, p[2]]; }); K.set(M.RED, 0).ball([1.35, .21, 0], .085);
      return { flames: [[-2.9, .04, .78, .22, 1.7], [-2.9, .04, -.78, .22, 1.7]], fcol: [1.6, .55, .12], lamps: [[1.35, .25, 0, 1.6, .15, .1, .45]], own: [[-3, .1, 0, 1.6, .55, .12], [1.35, .5, 0, .5, .05, .04], [-.4, .9, 0, .05, .16, .2]], len: 6 }; },

    gunship: function (K) { var q = K.q;
      K.loft([[-3.3, .95, .85, -.75, 4.5], [-1.9, 1.05, .95, -.85, 4.5], [-.2, .98, .92, -.85, 4], [1.6, .86, .78, -.7, 3.4], [2.9, .62, .42, -.6, 3.2], [3.7, .42, .02, -.55, 3.6]], 16 * q, 16 * q, { crease: 30, mat: function (x, v) { return [v > .55 && v < .95 ? M.DARK : M.SLATE, x > 1.4 ? 0 : x > -1.6 ? 1 : 2]; } });
      K.set(M.PANE, 0).box([2.55, .52, 0], [1.1, .28, .8], .07, function (p) { return [p[0], p[1] - (p[0] - 2.55) * .36, p[2] * (1 - (p[0] - 2.55) * .22)]; }); K.set(M.DARK).box([3.62, -.26, 0], [.36, .5, .74], .08);
      K.set(M.METAL, 2).lathe([[.22, 1.02], [.2, 1.2], [-.2, 1.2], [-.22, 1.02]], { at: [-1.75, .05, 0] }, 14); for (var i = 0; i < 10; i++) { var a = i / 10 * 6.283; K.set(M.DARK).box([-1.75, .05 + Math.cos(a) * 1.2, Math.sin(a) * 1.2], [.3, .09, .09], .02); }
      K.both(function (s) { K.set(M.SLATE, s > 0 ? 3 : 4).box([.15, -.02, 1.22 * s], [1.95, 1.36, .62], .16); K.set(M.DARK).box([.15, -.02, 1.5 * s], [1.3, .86, .14], .05); for (var i = 0; i < 5; i++) K.set(M.CRIM).box([-.32 + i * .235, -.02, 1.575 * s], [.09, .62, .04], .012); K.set(M.CRIM).tube([[1.1, .62, 1.24 * s], [1.1, -.66, 1.24 * s]], .03);
        K.set(M.CRIM, 0).tube([[3.5, -.02, .5 * s], [2.6, .1, .7 * s], [1.5, .12, .88 * s]], .03); K.set(M.CYAN, 0).tube([[3.45, .12, .4 * s], [2.6, .34, .62 * s]], .02); K.set(M.CRIM, 2).tube([[-2.2, .45, 1.06 * s], [-2.8, .45, 1.03 * s], [-3, .2, 1.02 * s], [-3.2, .2, 1 * s]], .028);
        K.set(M.PANE, 2).box([-2.6, -.12, 1.06 * s], [.7, .3, .08], .04);
        K.set(M.SLATE, 5).wing([-2.1, .85, .4 * s], [-3.5, .8, .4 * s], [-3.35, 1.95, .85 * s], [-4, 1.95, .85 * s], .2, .08, [0, 0, 1], 4 * q); K.set(M.SLATE, 5).wing([-2.2, -.75, .4 * s], [-3.4, -.7, .4 * s], [-3.3, -1.6, .75 * s], [-3.9, -1.6, .75 * s], .18, .08, [0, 0, 1], 4 * q);
        [.42, -.42].forEach(function (y) { nozzle(K, [-3.65, y + .03, .46 * s], .33, 2); });
        K.set(M.RUBBER, 2); [0, 1].forEach(function (i) { K.tube(bend([[-1.1, .75 - i * .1, 1 * s], [-1.5, 1.32, .85 * s], [-2, .9, .8 * s - i * .1]], 7), .06); }); });
      // chin gun: six barrels in a ring; top turret
      K.set(M.METAL, 6).ball([2.2, -.82, 0], .34); K.box([2.5, -.95, 0], [.8, .3, .32], .06); for (i = 0; i < 6; i++) { a = i / 6 * 6.283; K.tube([[2.8, -.95 + Math.cos(a) * .11, Math.sin(a) * .11], [4.25, -.95 + Math.cos(a) * .11, Math.sin(a) * .11]], .042); } K.lathe([[.06, .1], [.05, .18], [-.05, .18], [-.06, .1]], { at: [4.05, -.95, 0] }, 10);
      K.set(M.METAL, 1).lathe([[-.1, .5], [.08, .48], [.24, .3], [.26, .01]], { at: [.2, .95, 0], axis: 1 }, 12); K.box([.45, 1.1, 0], [.5, .2, .3], .05); K.tube([[.6, 1.12, .08], [1.6, 1.16, .08]], .04); K.tube([[.6, 1.12, -.08], [1.6, 1.16, -.08]], .04); K.set(M.DARK).box([-.75, .98, 0], [.8, .16, .9], .05); K.set(M.RED, 5).ball([-3.98, 1.98, .85], .06); K.ball([-3.98, 1.98, -.85], .06);
      return { flames: [[-4.05, .45, .46, .28, 1.5], [-4.05, -.39, .46, .28, 1.5], [-4.05, .45, -.46, .28, 1.5], [-4.05, -.39, -.46, .28, 1.5]], fcol: [1.5, .3, .22], lamps: [[-3.98, 2, .85, 1.6, .1, .1, .6], [3.8, -.2, 0, 1.4, .3, .15, .4]], muzzle: [4.3, -.95, 0], own: [[-4.2, 0, 0, 1.7, .4, .25], [.2, 0, 2, .75, .08, .14], [3, 1, 0, .06, .28, .32]], len: 8.2 }; } };

  // light that does not reach the corners: march short rays through a coarse grid of the model itself
  function occlude(out) { var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; out.forEach(function (v) { for (var k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], v[k]); hi[k] = Math.max(hi[k], v[k]); } }); var h = Math.max(.085, (hi[0] - lo[0]) / 110), D = lo.map(function (l, k) { return Math.ceil((hi[k] - l) / h) + 3; }), G = new Uint8Array(D[0] * D[1] * D[2]), id = function (x, y, z) { var a = (x - lo[0]) / h + 1 | 0, b = (y - lo[1]) / h + 1 | 0, c = (z - lo[2]) / h + 1 | 0; return a < 0 || b < 0 || c < 0 || a >= D[0] || b >= D[1] || c >= D[2] ? -1 : a + D[0] * (b + D[1] * c); };
    for (var i = 0; i < out.length; i += 3) { var A = out[i], B = out[i + 1], C = out[i + 2], m = A[6]; if (m === M.GLASS || m === M.DISC || m === M.BLADE) continue; var n = Math.ceil(Math.max(Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), Math.hypot(A[0] - C[0], A[1] - C[1], A[2] - C[2])) / h * 1.5) + 1; for (var a = 0; a <= n; a++) for (var b = 0; b <= n - a; b++) { var u = a / n, w = b / n, s = 1 - u - w; G[id(A[0] * s + B[0] * u + C[0] * w, A[1] * s + B[1] * u + C[1] * w, A[2] * s + B[2] * u + C[2] * w)] = 1; } }
    var dirs = [], N = 26; for (i = 0; i < N; i++) { var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), f = i * 2.39996; dirs.push([Math.cos(f) * r, y, Math.sin(f) * r]); } var memo = {};
    out.forEach(function (v) { var key = v.slice(0, 6).map(function (x) { return Math.round(x * 40); }).join(); if (memo[key] == null) { var sum = 0, hit = 0; dirs.forEach(function (d) { var c = d[0] * v[3] + d[1] * v[4] + d[2] * v[5]; if (c < .1) return; sum += c; for (var s = 0; s < 11; s++) { var t = h * (.9 + s), g = id(v[0] + v[3] * h * 1.7 + d[0] * t, v[1] + v[4] * h * 1.7 + d[1] * t, v[2] + v[5] * h * 1.7 + d[2] * t); if (g < 0) break; if (G[g]) { hit += c * (1 - s / 11); break; } } }); memo[key] = 1 - hit / (sum || 1); } v[8] = memo[key]; }); }

  function build(kind, q) { var K = new Kit(q || 1), info = KINDS[kind](K), out = K.out, C = [], n = [], i; occlude(out);
    var clear = [], solid = []; for (i = 0; i < out.length; i += 3) (out[i][6] === M.GLASS || out[i][6] === M.DISC ? clear : solid).push(out[i], out[i + 1], out[i + 2]);
    for (i = 0; i < Math.max(10, info.parts || 0); i++) { C[i] = [0, 0, 0]; n[i] = 0; } out.forEach(function (v) { for (var k = 0; k < 3; k++) C[v[7]][k] += v[k]; n[v[7]]++; }); C = C.map(function (c, i) { return c.map(function (v) { return v / (n[i] || 1); }); }); if (kind === 'drone') { C[1] = [.25, 1.3, 0]; C[2] = [-1.75, 1.3, 0]; }
    var all = solid.concat(clear), v = new Float32Array(all.length * 9); all.forEach(function (a, i) { v.set(a, i * 9); }); info.v = v; info.solid = [0, solid.length]; info.glass = [solid.length, clear.length]; info.C = C; info.tris = all.length / 3; return info; }
  return { M: M, build: build, KINDS: KINDS, bend: bend };   // KINDS: actor-models-fleet.js and actor-models-boss.js add theirs
})(typeof FILM === 'undefined' ? require('./actor-motion.js') : FILM);
if (typeof module !== 'undefined') module.exports = MODELS;

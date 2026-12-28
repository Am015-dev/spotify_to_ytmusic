/* Dome Sweet Dome: the printed tin toys of the buildings, DS.toys.B[id]. Needs tin.js and toys.js (soup is there already).
   Each is one sheet: stands on y = 0, front to +z, at most 1.5 wide, 1.1 deep, 2.3 high, one big idea on top. */
(function (DS) { 'use strict';
  var T = DS.T, K = DS.col, B = DS.toys.B, PI = Math.PI;
  var RED = K.RED, TEAL = K.TEAL, SUN = K.SUN, CREAM = K.CREAM, INK = K.INK, BLUE = '#3f7fc4', GREEN = '#4fa34c', LEAF = '#7cc866', LILAC = '#b9b2c9', ROCK = '#8f87a6', WOOD = '#b9875a', SOIL = '#7a5238', WHITE = '#fbf4e2', GREY = '#8197a5', SILVER = '#dbe6ec', BRICK = '#a94a3c';

  /* ---- small helpers ---- */
  function bx(s, x, y, z, w, h, d, col, cell, o) { o = o || {}; o.cell = cell || 'clean'; o.col = col; if (o.e === undefined) o.e = .025; if (o.under === undefined) o.under = 'clean'; return s.at(x, y, z, o.rx, o.ry, o.rz).box(w, h, d, o); }
  function cyl(s, x, y, z, r, h, col, o) { o = o || {}; var r2 = o.r2 === undefined ? r : o.r2; return s.at(x, y, z, o.rx, o.ry, o.rz).turn([[0, 0], [r, 0], [r, 0], [r2, h], [r2, h], [0, h]], { segs: o.segs || 14, rep: o.rep, cell: o.cell || 'clean', col: col }); }
  function lathe(s, x, y, z, prof, col, o) { o = o || {}; return s.at(x, y, z, o.rx, o.ry, o.rz, o.k).turn(prof, { segs: o.segs || 16, rep: o.rep, cell: o.cell || 'clean', col: col, cols: o.cols }); }
  function ball(s, x, y, z, r, col, o) { o = o || {}; return s.at(x, y, z, o.rx, o.ry, o.rz, o.k).ball(r, { segs: o.segs || 8, rows: o.rows || 5, cell: o.cell || 'clean', col: col }); }
  function pipe(s, pts, r, col, segs, cell) { return s.at().pipe(pts, r, { segs: segs || 6, cell: cell || 'clean', col: col }); }
  function arc(cx, cy, z, R, a0, a1, n, Ry) { var p = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([cx + R * Math.cos(a), cy + (Ry || R) * Math.sin(a), z]); } return p; }
  function ring(s, cx, cy, z, R, r, col, n, cell) { return pipe(s, arc(cx, cy, z, R, 0, 2 * PI, n || 20), r, col, 6, cell); }
  /* a flat printed shape, cut from sheet: outline in x, y, thickness d */
  function slab(s, x, y, z, pts, d, col, o) {
    o = o || {}; var P = pts.map(function (p) { return new T.Vector2(p[0], p[1]); }); if (T.ShapeUtils.isClockWise(P)) P.reverse(); s.at(x, y, z, o.rx, o.ry, o.rz);
    var xs = P.map(function (p) { return p.x; }), ys = P.map(function (p) { return p.y; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), W = Math.max.apply(0, xs) - x0 || 1, H = Math.max.apply(0, ys) - y0 || 1, tri = T.ShapeUtils.triangulateShape(P, []), cell = o.cell || 'clean';
    [1, -1].forEach(function (f) { var id = P.map(function (p) { return s.v(p.x, p.y, f * d / 2, 0, 0, f, (p.x - x0) / W, (p.y - y0) / H, cell, col); }); tri.forEach(function (t) { if (f > 0) s.i.push(id[t[0]], id[t[1]], id[t[2]]); else s.i.push(id[t[0]], id[t[2]], id[t[1]]); }); });
    P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; s.quad([p.x, p.y, d / 2], [p.x, p.y, -d / 2], [q.x, q.y, -d / 2], [q.x, q.y, d / 2], 'clean', o.edge || col); }); return s;
  }
  function tri(s, x, y, z, w, h, d, col, o) { return slab(s, x, y, z, [[-w / 2, 0], [w / 2, 0], [0, h]], d, col, o); }
  function plinth(s, w, d, col, h) { bx(s, 0, 0, 0, w, h || .1, d, col, 'clean'); [-1, 1].forEach(function (i) { bx(s, i * w * .3, 0, d / 2, .13, .04, .1, CREAM, 'clean', { e: 0 }); }); return (h || .1); }
  function roof(s, x, y, z, w, d, rh, col, gable) { var X = w / 2 + .06, Z = d / 2 + .06, A = [x - X, y, z + Z], Bb = [x + X, y, z + Z], C = [x + X, y + rh, z], D = [x - X, y + rh, z], E = [x - X, y, z - Z], F = [x + X, y, z - Z]; s.at(); s.as('satin'); s.both(A, Bb, C, D, 'plain', col).both(F, E, D, C, 'plain', col); s.as('tin'); [-1, 1].forEach(function (i) { tri(s, x + i * w / 2, y, z, d, rh - .02, .02, gable || CREAM, { ry: PI / 2 }); }); pipe(s, [D, C], .035, CREAM); return s; }
  function house(s, x, y, z, w, h, d, rh, col, roofCol, cell) { bx(s, x, y, z, w, h, d, col, 'clean', { front: cell || 'soupS', side: cell || 'soupS' }); return roof(s, x, y + h, z, w, d, rh, roofCol, col); }
  function windows(s, y, z, xs, w, h, col) { xs.forEach(function (x) { bx(s, x, y - .025, z - .005, w + .05, h + .05, .02, CREAM, 'clean', { e: 0 }); bx(s, x, y, z, w, h, .03, col || '#ffdf7e', 'clean', { e: 0 }); }); return s; }
  function head(s, x, y, z, r) { ball(s, x, y, z, r, '#fff', { cell: 'face', segs: 12, rows: 6 }); s.as('brass'); pipe(s, [[x + r * .4, y + r * .85, z], [x + r * .65, y + r * 1.35, z]], r * .07, '#fff', 4, 'brass'); s.as('tin'); return ball(s, x + r * .65, y + r * 1.4, z, r * .17, RED, { segs: 6, rows: 4 }); }
  function crate(s, x, y, z, w) { bx(s, x, y, z, w, w * .75, w * .8, '#fff', 'card', { edge: '#c99a5f' }); return bx(s, x, y + w * .3, z + w * .4, w * 1.02, w * .09, .02, RED, 'clean', { e: 0 }); }
  /* shrink a toy that has been built already (from vertex n on) */
  function shrink(s, n, k) { for (var i = n * 3; i < s.p.length; i += 3) { var v = [s.n[i] / k[0], s.n[i + 1] / k[1], s.n[i + 2] / k[2]], l = Math.hypot(v[0], v[1], v[2]) || 1; for (var j = 0; j < 3; j++) { s.p[i + j] *= k[j]; s.n[i + j] = v[j] / l; } } return s; }

  var soup = B.soup; B.soup = function (s) { var n = s.p.length / 3; soup(s); return shrink(s, n, [1, 1, .94]); };
  B.swapshop = function (s) {
    plinth(s, 1.45, .9, TEAL); bx(s, 0, .1, .02, 1.2, .5, .6, '#fff', 'stripe', { top: 'clean', topCol: CREAM });
    [-1, 1].forEach(function (i) { pipe(s, [[i * .58, .6, -.2], [i * .58, 1.02, -.2]], .045, CREAM); });
    s.at().both([-.7, .9, .36], [.7, .9, .36], [.64, 1.06, -.26], [-.64, 1.06, -.26], 'stripe'); pipe(s, [[0, 1.0, -.2], [0, 1.25, -.2]], .06, CREAM);
    var cy = 1.69, R = .43; [[0, TEAL], [PI, RED]].forEach(function (q) { pipe(s, arc(0, cy, -.1, R, q[0] + .45, q[0] + 2.55, 12), .1, q[1], 8); var a = q[0] + 2.55; slab(s, R * Math.cos(a), cy + R * Math.sin(a), -.1, [[-.25, 0], [.25, 0], [0, .42]], .18, q[1], { rz: a }); }); return s.at();
  };
  B.viewinn = function (s) {
    plinth(s, .95, .8, GREEN); house(s, 0, .1, 0, .7, .95, .56, .3, '#fff', RED); windows(s, .78, .285, [-.17, .17], .2, .18);
    var y = 1.82; pipe(s, [[0, 1.3, 0], [0, y, 0]], .07, INK);
    [-1, 1].forEach(function (i) { var ry = -.75, cx = i * .29 * Math.cos(ry), cz = -i * .29 * Math.sin(ry), prof = [[0, -.34], [.17, -.34], [.17, -.34], [.19, .02], [.19, .02], [.27, .1], [.27, .34], [.27, .34], [0, .34]]; s.at(cx, y, cz, PI / 2, ry).turn(prof, { segs: 14, cell: 'clean', cols: [INK, INK, TEAL, TEAL, SUN, SUN, SUN, CREAM, CREAM] }); cyl(s, cx + Math.sin(ry) * .34, y, cz + Math.cos(ry) * .34, .2, .03, '#23305c', { rx: PI / 2, ry: ry }); });
    bx(s, 0, y - .06, 0, .3, .14, .2, INK, 'clean', { ry: -.75 }); return s.at();
  };
  B.cradles = function (s) {
    lathe(s, 0, 0, 0, [[0, 0], [.55, 0], [.55, 0], [.55, .1], [.55, .1], [.5, .34], [.37, .52], [.18, .62], [0, .65]], '#fff', { cell: 'domeB', rep: 4, segs: 20 });
    pipe(s, [[0, .6, 0], [0, .86, 0]], .06, CREAM);
    [-.26, .26].forEach(function (z) { pipe(s, arc(0, 1.66, z, .84, -PI / 2 - .94, -PI / 2 + .94, 14), .07, RED); ball(s, -.68, 1.165, z, .1, RED); ball(s, .68, 1.165, z, .1, RED); });
    slab(s, 0, .9, 0, [[-.43, .46], [-.32, 0], [.32, 0], [.47, .46]], .56, SUN, { cell: 'plain' });
    slab(s, -.19, 1.36, 0, [[-.25, 0], [.2, 0], [.27, .26], [.22, .5], [.08, .66], [-.1, .66], [-.23, .52], [-.29, .26]], .58, TEAL);
    head(s, .24, 1.6, .04, .25); return s.at();
  };
  B.spareparts = function (s) {
    plinth(s, 1.45, .9, LILAC); bx(s, 0, .1, 0, 1.25, .62, .66, '#fff', 'domeB', { top: 'clean', topCol: CREAM });
    var head = function (cx, a0, a1) { return arc(cx, 0, 0, .23, a0, a1, 8).map(function (p) { return [p[0], p[1]]; }); }, sp = [[-.34, -.09], [.34, -.09]].concat(head(.47, PI + .55, 2 * PI - .42), [[.47, -.08], [.47, .08]], head(.47, .42, PI - .55), [[.34, .09], [-.34, .09]], head(-.47, .55, PI - .42), [[-.47, .08], [-.47, -.08]], head(-.47, PI + .42, 2 * PI - .55));
    slab(s, 0, 1.55, .0, sp, .18, RED); slab(s, 0, 1.55, .02, sp, .2, RED, { rz: PI / 2 }); cyl(s, 0, 1.55, .1, .08, .06, SILVER, { rx: PI / 2 }); pipe(s, [[0, .7, 0], [0, .95, 0]], .09, CREAM); return s.at();
  };
  B.turnips = function (s) {
    bx(s, 0, 0, 0, 1.45, .28, 1.0, WOOD, 'card'); for (var i = -2; i < 3; i++) pipe(s, [[i * .29, .28, -.46], [i * .29, .28, .46]], .07, SOIL);
    lathe(s, 0, .22, 0, [[0, 0], [.07, .06], [.16, .2], [.42, .34], [.56, .6], [.53, .88], [.36, 1.08], [.12, 1.16], [0, 1.17]], '#fff', { cols: [WHITE, WHITE, WHITE, WHITE, WHITE, '#a8508f', '#a8508f', '#a8508f', '#a8508f'], segs: 20 });
    var leaf = [[0, 0], [.13, .2], [.23, .45], [.18, .68], [0, .8], [-.18, .68], [-.23, .45], [-.13, .2]];
    [[.6, -.02, .04], [0, .08, -.04], [-.6, -.02, .04]].forEach(function (q, i) { slab(s, q[1], 1.33, q[2], leaf, .06, i === 1 ? LEAF : GREEN, { rz: q[0], cell: 'plain' }); }); return s.at();
  };
  B.bigear = function (s) {
    lathe(s, 0, 0, 0, [[0, 0], [.44, 0], [.44, 0], [.3, .7], [.3, .7], [0, .72]], '#fff', { cell: 'dome', rep: 4 }); pipe(s, [[0, .7, -.04], [0, 1.0, -.04]], .09, GREY);
    var ear = [[-.06, 0], [.2, .06], [.24, .34], [.42, .56], [.52, .86], [.46, 1.18], [.22, 1.38], [-.1, 1.42], [-.38, 1.26], [-.48, .98], [-.42, .7], [-.34, .5], [-.3, .18]];
    slab(s, 0, .86, 0, ear, .18, '#f2a98f', { cell: 'plain' });
    var rim = [[-.3, .52], [-.37, .98], [-.29, 1.17], [-.08, 1.31], [.18, 1.28], [.36, 1.11], [.41, .86], [.31, .6], [.14, .4], [.1, .2]].map(function (p) { return [p[0], p[1] + .86, .11]; }); pipe(s, rim, .06, '#c9685a');
    pipe(s, [[-.18, 1.72, .11], [-.14, 1.96, .11], [.06, 1.98, .11], [.18, 1.82, .11], [.02, 1.62, .11], [-.08, 1.42, .11]], .055, '#c9685a'); s.as('brass'); pipe(s, arc(-.34, .9, .05, .2, 0, 2 * PI, 16), .045, '#fff', 6, 'brass'); pipe(s, [[-.05, 1.45, .1], [-.02, 1.62, .5]], .02, '#fff', 5, 'brass'); ball(s, -.02, 1.62, .5, .08, '#fff', { cell: 'brass' }); s.as('tin'); return s.at();
  };
  B.compost = function (s) {
    plinth(s, 1.3, 1.0, GREEN, .06);
    [[0, .46, 1.0, .66], [0, -.34, 1.0, .66]].forEach(function (q) { for (var j = 0; j < 3; j++) bx(s, q[0], .08 + j * .23, q[1], q[2], q[1] > 0 && j === 2 ? .02 : .16, .06, WOOD, 'card'); });
    [-1, 1].forEach(function (i) { for (var j = 0; j < 3; j++) bx(s, i * .52, .08 + j * .23, .06, .06, .16, .82, WOOD, 'card'); [-.34, .46].forEach(function (z) { bx(s, i * .52, .06, z, .1, .76, .1, RED, 'clean'); }); });
    lathe(s, 0, .06, .06, [[.48, 0], [.48, .5], [.34, .8], [.2, .98], [0, 1.05]], SOIL, { cell: 'grain', segs: 11, k: [1, 1, .72] });
    [[-.25, .8, .3, GREEN], [.12, .96, .24, RED], [-.05, 1.1, .12, SUN], [.3, .75, .28, LEAF], [-.08, .72, .42, WHITE]].forEach(function (q, i) { ball(s, q[0], q[1], q[2], .09 + (i % 2) * .03, q[3], { segs: 7, rows: 4, k: [1.3, .7, 1] }); });
    pipe(s, [[.16, .9, .12], [.46, 1.95, .12]], .045, WOOD); pipe(s, [[.34, 1.98, .12], [.6, 1.9, .12]], .055, RED); slab(s, .16, .92, .12, [[-.2, .1], [.2, .1], [.2, -.18], [.1, -.34], [-.1, -.34], [-.2, -.18]], .08, SILVER, { rz: -.27, cell: 'steel' }); return s.at();
  };
  B.thinkshed = function (s) {
    plinth(s, 1.3, .9, LILAC); bx(s, 0, .1, 0, 1.05, .56, .66, '#fff', 'card', { edge: WOOD }); bx(s, .22, .1, .34, .28, .42, .03, TEAL, 'clean'); windows(s, .3, .34, [-.24], .26, .22);
    s.at().both([-.64, .66, .42], [.64, .66, .42], [.64, .84, -.4], [-.64, .84, -.4], 'band');
    s.as('brass'); cyl(s, 0, .72, 0, .19, .36, '#fff', { cell: 'brass' }); [.8, .9, 1.0].forEach(function (y) { pipe(s, arc(0, 0, 0, .2, 0, 2 * PI, 12).map(function (p) { return [p[0], y + p[0] * .1, p[1]]; }), .025, '#fff', 5, 'brass'); }); s.as('satin');
    lathe(s, 0, 1.06, 0, [[.17, 0], [.2, .14], [.36, .34], [.5, .58], [.52, .76], [.46, .98], [.3, 1.14], [0, 1.22]], '#ffd84a', { segs: 20 });
    pipe(s, [[-.1, 1.2, .2], [-.18, 1.66, .5], [-.06, 1.82, .5], [0, 1.66, .53], [.06, 1.82, .5], [.18, 1.66, .5], [.1, 1.2, .2]], .022, '#a9231c', 4); s.as('tin'); return s.at();
  };
  B.sandpit = function (s) {
    [[0, .46, 1.45, .12], [0, -.46, 1.45, .12], [-.66, 0, .13, .8], [.66, 0, .13, .8]].forEach(function (q, i) { bx(s, q[0], 0, q[1], q[2], .32, q[3], i < 2 ? TEAL : RED, 'plain'); });
    lathe(s, 0, .02, 0, [[0, 0], [.6, .1], [.6, .2], [.4, .3], [0, .46]], '#ecd08a', { cell: 'grain', segs: 12, k: [1, 1, .7] }); ball(s, .34, .33, .2, .12, '#ecd08a', { cell: 'grain', k: [1, .7, 1] });
    cyl(s, -.5, .3, -.25, .17, .2, SUN); pipe(s, [[-.5, .45, -.25], [-.45, 1.75, -.1], [-.3, 2.05, -.05], [-.08, 2.14, 0], [.2, 1.6, .05]], [.11, .1, .1, .09, .08], SUN, 8); ball(s, -.3, 2.03, -.05, .14, RED);
    slab(s, .26, 1.3, .06, [[-.34, .42], [.16, .36], [.34, .14], [.3, -.34], [.19, -.16], [.08, -.38], [-.03, -.18], [-.14, -.4], [-.24, -.18], [-.4, -.2], [-.46, .14]], .42, SUN, { cell: 'plain', edge: '#c98713', rz: -.15 });
    cyl(s, .1, 1.55, .06, .09, .06, RED, { rx: PI / 2 }); pipe(s, [[-.45, .6, -.2], [-.28, 1.85, -.08]], .035, SILVER); return s.at();
  };
  B.sunroof = function (s) {
    plinth(s, 1.45, .95, BLUE); bx(s, 0, .1, 0, 1.36, .48, .76, '#fff', 'soupS', { top: 'clean', topCol: SILVER }); windows(s, .26, .385, [-.45, -.15, .15, .45], .2, .2);
    var star = []; for (var i = 0; i < 24; i++) { var a = i / 24 * 2 * PI + PI / 2, r = i % 2 ? .53 : .73; star.push([Math.cos(a) * r, Math.sin(a) * r]); }
    slab(s, 0, 1.42, -.05, star, .14, SUN); pipe(s, [[0, .55, -.05], [0, .95, -.05]], .1, CREAM); cyl(s, 0, 1.42, -.02, .46, .1, '#ffd84a', { rx: PI / 2, segs: 22 });
    [-1, 1].forEach(function (i) { ball(s, i * .16, 1.55, .09, .065, INK, { k: [1, 1.4, .5] }); ball(s, i * .28, 1.35, .08, .075, '#ee8d72', { k: [1, 1, .35] }); }); pipe(s, arc(0, 1.43, .11, .22, PI + .35, 2 * PI - .35, 9), .038, INK); return s.at();
  };
  B.arrivals = function (s) {
    plinth(s, 1.45, 1.0, LILAC, .08); var half = arc(0, 0, 0, .7, 0, PI, 14, .66).map(function (p) { return [p[0], p[1]]; });
    slab(s, 0, .08, -.1, half, .7, TEAL, { cell: 'plain' }); [-.42, -.1, .24].forEach(function (z) { pipe(s, arc(0, .08, z, .71, 0, PI, 14, .67), .03, CREAM); }); slab(s, 0, .08, .26, half.map(function (p) { return [p[0] * .66, p[1] * .7]; }), .03, INK);
    bx(s, -.3, .72, .12, .72, .56, .32, RED, 'band', { e: .08, rz: .08 }); [-.5, -.12].forEach(function (x) { bx(s, x, .72, .12, .08, .57, .34, SUN, 'clean', { rz: .08 }); }); pipe(s, [[-.5, 1.24, .12], [-.48, 1.45, .12], [-.18, 1.47, .12], [-.14, 1.28, .12]], .045, INK);
    lathe(s, .36, .62, -.15, [[.28, 0], [.3, .5], [.28, .82]], '#fff', { cell: 'rocket', rep: 4 }); lathe(s, .36, 1.44, -.15, [[.3, 0], [.22, .38], [.1, .66], [0, .76]], RED); s.as('brass'); ball(s, .36, 2.22, -.15, .06, '#fff', { cell: 'brass' }); s.as('tin'); return s.at();
  };
  B.drawer = function (s) {
    [-1, 1].forEach(function (i) { [-.22, .2].forEach(function (z) { lathe(s, i * .38, 0, z, [[0, 0], [.04, 0], [.09, .16]], RED); }); });
    bx(s, 0, .15, -.05, .96, 1.3, .55, SUN, 'plain', { e: .05 }); bx(s, 0, 1.45, -.05, 1.08, .09, .64, WOOD, 'card');
    [.24, .63].forEach(function (y) { bx(s, 0, y, .235, .84, .33, .03, '#ffd27a', 'clean'); ball(s, 0, y + .17, .28, .065, RED); });
    bx(s, 0, 1.02, .4, .84, .3, .3, '#ffd27a', 'clean'); ball(s, 0, 1.15, .58, .065, RED);
    [[-.26, 1.28, .42, .35], [.04, 1.3, .38, -.05], [.28, 1.27, .44, -.4], [-.2, 1.52, -.05, .7], [.25, 1.55, -.1, -.3]].forEach(function (q, i) { slab(s, q[0], q[1], q[2], [[-.17, 0], [.17, 0], [.17, .46], [-.17, .46]], .02, '#fff', { rz: q[3], cell: 'paper' }); });
    slab(s, .06, 1.82, -.05, [[-.2, 0], [.2, -.04], [.24, .42], [-.16, .46]], .02, '#fff', { rz: .12, cell: 'paper' }); slab(s, .66, .1, .3, [[-.09, 0], [.09, 0], [.09, .24], [-.09, .24]], .02, '#fff', { rz: -1.2, cell: 'paper' }); return s.at();
  };
  B.stargazer = function (s) {
    lathe(s, -.12, 0, 0, [[0, 0], [.55, 0], [.55, 0], [.55, .1], [.55, .1], [.5, .11], [.5, .75], [.5, .75], [.56, .76], [.56, .83], [.56, .83], [0, .84]], '#fff', { cell: 'domeB', rep: 4, segs: 20 });
    lathe(s, -.12, .83, 0, [[.52, 0], [.48, .22], [.36, .4], [.18, .5], [0, .53]], BLUE, { segs: 20 }); bx(s, -.02, .98, .34, .22, .2, .2, INK, 'clean', { rz: -.6 });
    var tube = [[0, 0], [.11, 0], [.11, 0], [.12, .55], [.12, .55], [.16, .57], [.16, 1.14], [.16, 1.14], [.22, 1.16], [.22, 1.35], [.22, 1.35], [0, 1.35]]; s.as('brass'); lathe(s, -.14, 1.12, .12, tube, '#fff', { cell: 'brass', rz: -.72 }); s.as('tin'); ball(s, -.14, 1.12, .12, .13, RED);
    cyl(s, .74, 2.13, .12, .17, .03, '#23305c', { rz: -.72 }); bx(s, -.12, .1, .5, .24, .4, .04, RED, 'clean'); return s.at();
  };
  B.deepshaft = function (s) {
    plinth(s, 1.45, 1.0, ROCK, .08);
    [-1, 1].forEach(function (i) { [-.28, .28].forEach(function (z) { pipe(s, [[i * .56, .08, z * 1.4], [i * .18, 1.52, z * .5]], .06, RED); }); pipe(s, [[i * .46, .46, .34], [-i * .33, .98, .26]], .03, RED); pipe(s, [[i * .33, .96, .26], [-i * .2, 1.44, .17]], .028, RED); });
    bx(s, 0, 1.46, 0, .56, .1, .4, CREAM, 'clean'); ring(s, 0, 1.86, 0, .37, .065, INK, 22); for (var i = 0; i < 4; i++) { var a = i * PI / 4; pipe(s, [[-.36 * Math.cos(a), 1.86 - .36 * Math.sin(a), 0], [.36 * Math.cos(a), 1.86 + .36 * Math.sin(a), 0]], .028, SUN); } cyl(s, 0, 1.86, -.08, .09, .18, SUN, { rx: PI / 2 });
    pipe(s, [[.36, 1.86, 0], [.34, .7, .06]], .016, INK, 4); bx(s, .28, .5, .06, .26, .22, .22, SUN, 'band'); house(s, -.22, .08, .14, .46, .34, .4, .22, '#fff', TEAL); bx(s, .28, .08, .14, .36, .1, .36, INK, 'clean'); return s.at();
  };
  B.postoffice = function (s) {
    lathe(s, 0, 0, -.1, [[0, 0], [.52, 0], [.52, 0], [.52, .16], [.52, .16], [.44, .18], [.44, 1.56], [.44, 1.56], [.53, 1.58], [.53, 1.7], [.53, 1.7], [.44, 1.82], [.26, 1.94], [0, 1.98]], RED, { cell: 'plain', segs: 22 });
    ball(s, 0, 2.02, -.1, .09, RED); bx(s, 0, 1.2, .3, .62, .15, .1, INK, 'clean'); bx(s, 0, 1.35, .33, .7, .07, .14, '#a9231c', 'clean');
    var y = .72, z = .5; s.at(); var env = function (dz, pts, col) { slab(s, .12, .98, .4 + dz, pts, .03, col, { rz: -.28, rx: .12 }); };
    env(0, [[-.42, -.27], [.42, -.27], [.42, .27], [-.42, .27]], WHITE); env(.025, [[-.42, .27], [0, -.04], [.42, .27]], '#d9c79a'); env(.05, arc(0, -.02, 0, .085, 0, 2 * PI, 10).map(function (p) { return [p[0], p[1]]; }).slice(0, 10), TEAL);
    bx(s, 0, .5, .35, .4, .2, .02, CREAM, 'clean'); return s.at();
  };
  B.crawlways = function (s) {
    plinth(s, 1.45, 1.0, ROCK, .1);
    function tube(x, z, h, dx, col, open) { var end = [x + dx * .5, h + .08, z + .34]; pipe(s, [[x, .08, z], [x, h * .7, z], [x + dx * .12, h * .96, z + .06], [x + dx * .34, h + .08, z + .18], end], .2, col, 10, 'steel'); var yaw = dx * .45; cyl(s, end[0], end[1], end[2] - .03, .25, .09, CREAM, { rx: PI / 2, ry: yaw }); cyl(s, end[0] + Math.sin(yaw) * .06, end[1], end[2] + .03, .18, .04, open ? INK : RED, { rx: PI / 2, ry: yaw }); if (!open) ring(s, end[0] + Math.sin(yaw) * .1, end[1], end[2] + .11, .1, .025, SUN, 12); pipe(s, arc(0, 0, 0, .21, 0, 2 * PI, 12).map(function (p) { return [x + p[0], .4, z + p[1]]; }), .035, INK); }
    tube(-.4, .0, .9, -.3, SILVER, false); tube(0, -.25, 1.76, .15, '#9fd6d0', false); tube(.34, .02, 1.22, .34, SILVER, true); return s.at();
  };
  B.hummer = function (s) {
    lathe(s, 0, 0, 0, [[0, 0], [.55, 0], [.55, 0], [.4, .12], [.4, .12], [.34, .2], [.34, .76], [.34, .76], [.18, .88], [0, .9]], '#fff', { cell: 'rocket', rep: 4 });
    [[.28, .5, TEAL], [.5, .46, SUN], [.72, .42, RED]].forEach(function (q) { pipe(s, arc(0, 0, 0, q[1], 0, 2 * PI, 22).map(function (p) { return [p[0], q[0], p[1]]; }), .055, q[2]); });
    s.as('brass'); pipe(s, [[0, .85, 0], [0, 1.3, 0]], .08, '#fff', 8, 'brass'); ball(s, 0, 1.0, 0, .13, '#fff', { cell: 'brass' });
    pipe(s, [[-.26, 2.22, 0], [-.26, 1.55, 0], [-.2, 1.36, 0], [0, 1.28, 0], [.2, 1.36, 0], [.26, 1.55, 0], [.26, 2.22, 0]], .085, '#fff', 8, 'brass'); [-.26, .26].forEach(function (x) { ball(s, x, 2.22, 0, .085, '#fff', { cell: 'brass' }); }); s.as('tin');
    [-1, 1].forEach(function (i) { pipe(s, arc(i * .26, 1.9, 0, .2, i > 0 ? -.6 : PI - .6, i > 0 ? .6 : PI + .6, 6), .025, TEAL, 4); }); return s.at();
  };
  B.cratehall = function (s) {
    plinth(s, 1.45, 1.0, SUN, .08); bx(s, -.25, .08, -.05, .85, .5, .7, '#fff', 'stripe', { top: 'clean', topCol: CREAM }); bx(s, -.25, .58, -.05, .93, .08, .78, TEAL, 'clean'); bx(s, -.25, .08, .31, .36, .36, .03, INK, 'clean');
    pipe(s, [[-.55, .6, -.15], [-.55, 2.2, -.15]], .075, RED); pipe(s, [[-.7, 2.12, -.15], [.6, 2.12, -.15]], .065, RED); pipe(s, [[-.55, 1.7, -.15], [-.1, 2.1, -.15]], .035, RED); bx(s, -.68, 1.96, -.15, .16, .2, .2, INK, 'clean'); ball(s, .55, 2.12, -.15, .1, SUN);
    pipe(s, [[.48, 2.1, -.15], [.48, 1.52, .08]], .018, INK, 4); [-1, 1].forEach(function (i) { pipe(s, [[.48, 1.52, .08], [.48 + i * .22, 1.36, .08]], .016, INK, 4); }); crate(s, .48, 1.0, .08, .48); return s.at();
  };
  B.tinquarry = function (s) {
    plinth(s, 1.45, 1.05, WOOD, .08);
    [[1.3, .42, .3, -.3, '#8f87a6'], [.96, .42, .66, -.34, '#a59dba'], [.6, .42, 1.02, -.38, '#c6c0d4']].forEach(function (q) { bx(s, -.72 + q[0] / 2, q[2] - .22, q[3], q[0], q[1] - .05, .4, q[4], 'grain', { e: .07 }); });
    var ing = [[-.23, 0], [.23, 0], [.16, .21], [-.16, .21]]; [[-.36, .08], [.14, .08], [.62 - .12, .08], [-.11, .31], [.39 - .12, .31], [.08, .54]].forEach(function (q, i) { s.as('steel'); slab(s, q[0], q[1], .24, ing, .46, i % 2 ? '#fff' : '#e8f2ff', { edge: '#ffffff' }); s.as('tin'); slab(s, q[0], q[1] + .08, .475, [[-.1, 0], [.1, 0], [.09, .055], [-.09, .055]], .01, TEAL); });
    pipe(s, [[-.5, .9, -.34], [-.3, 2.1, -.3]], .045, WOOD); pipe(s, [[-.68, 1.76, -.3], [-.52, 2.04, -.3], [-.3, 2.12, -.3], [-.06, 1.96, -.3], [.04, 1.66, -.3]], [.02, .06, .08, .06, .02], RED); return s.at();
  };
  B.hamsters = function (s) {
    plinth(s, 1.45, .9, LEAF, .08); house(s, 0, .08, -.05, 1.0, .44, .64, .3, '#fff', RED); bx(s, 0, .08, .28, .22, .3, .03, INK, 'clean');
    var cy = 1.55, R = .6; [-.15, .15].forEach(function (z) { ring(s, 0, cy, z, R, .05, SUN, 20); }); for (var i = 0; i < 12; i++) { var a = i * PI / 6; pipe(s, [[R * Math.cos(a), cy + R * Math.sin(a), -.15], [R * Math.cos(a), cy + R * Math.sin(a), .15]], .025, SILVER, 4); }
    [0, 1, 2].forEach(function (i) { var a = PI / 2 + i * 2 * PI / 3; pipe(s, [[0, cy, -.17], [R * Math.cos(a), cy + R * Math.sin(a), -.17]], .022, TEAL, 4); }); [-1, 1].forEach(function (i) { pipe(s, [[i * .55, .5, -.2], [0, cy, -.2]], .05, TEAL); });
    var br = '#c58a55'; ball(s, -.06, 1.2, 0, .24, br, { k: [1.15, 1, .8] }); ball(s, .2, 1.36, .03, .17, br); ball(s, .24, 1.28, .12, .09, WHITE); [.1, .27].forEach(function (x) { ball(s, x, 1.52, .02, .065, '#ee8d72'); }); ball(s, .24, 1.4, .18, .03, INK); ball(s, .34, 1.32, .18, .035, '#d8483a'); return s.at();
  };
  B.panicroom = function (s) {
    [-1, 1].forEach(function (i) { bx(s, i * .36, 0, -.08, .22, .12, .6, INK, 'clean'); }); bx(s, 0, .1, -.12, 1.02, .94, .62, '#7fc4bd', 'steel', { e: .07 });
    var cy = 1.22; cyl(s, 0, cy, .16, .62, .16, SILVER, { rx: PI / 2, segs: 24, cell: 'steel' }); cyl(s, 0, cy, .31, .5, .05, TEAL, { rx: PI / 2, segs: 24 });
    for (var k = 0; k < 10; k++) { var b = k / 10 * 2 * PI; ball(s, .56 * Math.cos(b), cy + .56 * Math.sin(b), .32, .04, CREAM, { segs: 6, rows: 4 }); }
    ring(s, 0, cy, .43, .47, .06, SUN, 16); for (var i = 0; i < 4; i++) { var a = i * PI / 4 + .12, c = Math.cos(a) * .68, d = Math.sin(a) * .68; pipe(s, [[-c, cy - d, .43], [c, cy + d, .43]], .04, SUN); ball(s, c, cy + d, .43, .085, RED, { segs: 6, rows: 4 }); ball(s, -c, cy - d, .43, .085, RED, { segs: 6, rows: 4 }); } cyl(s, 0, cy, .34, .12, .16, RED, { rx: PI / 2 });
    [.55, .9].forEach(function (y) { cyl(s, -.53, y - .1, .2, .06, .2, INK); }); return s.at();
  };
  B.dock = function (s) {
    bx(s, 0, 0, 0, 1.45, .3, 1.0, '#fff', 'band'); bx(s, 0, .3, 0, 1.45, .03, 1.0, GREY, 'clean'); for (var i = 0; i < 6; i++) bx(s, -.6 + i * .24, .1, .505, .12, .2, .01, i % 2 ? INK : SUN, 'clean', { e: 0 });
    cyl(s, -.5, .48, .08, .16, .14, INK, { rx: PI / 2 }); cyl(s, -.5, .48, .22, .07, .04, SILVER, { rx: PI / 2 }); bx(s, -.45, .48, -.08, .5, .42, .46, SUN, 'band', { e: .07 }); bx(s, -.55, .9, -.08, .3, .4, .4, SUN, 'clean');
    [-.28, .12].forEach(function (z) { pipe(s, [[-.14, .34, z], [-.14, 2.22, z]], .045, INK); pipe(s, [[-.14, 1.18, z], [.68, 1.18, z]], .045, SILVER); }); pipe(s, [[-.14, 2.2, -.28], [-.14, 2.2, .12]], .045, INK);
    crate(s, .36, 1.22, -.08, .62); return s.at();
  };
  B.hole = function (s) {
    var n = s.p.length / 3; lathe(s, 0, 0, -.08, [[0, 0], [.72, 0], [.7, .42], [.55, .9], [.36, 1.14], [0, 1.24]], ROCK, { cell: 'grain', segs: 11 });
    for (var i = n * 3; i < s.p.length; i += 3) { var x = s.p[i], y = s.p[i + 1], z = s.p[i + 2] + .08, k = 1 + .1 * Math.sin(x * 9 + y * 5) * Math.cos(z * 7 - y * 6); s.p[i] = x * k; s.p[i + 1] = Math.max(0, y * k); s.p[i + 2] = z * k * .68 - .08; }
    ball(s, -.52, .24, .25, .24, '#a59dba', { cell: 'grain', segs: 7, rows: 4 });
    cyl(s, .05, .55, .34, .4, .1, CREAM, { rx: PI / 2 - .12, segs: 20 }); cyl(s, .05, .55, .39, .32, .08, '#1d1830', { rx: PI / 2 - .12, segs: 20 });
    [-.17, .17].forEach(function (x) { pipe(s, [[x + .0, .42, .5], [x + .24, 2.24, .02]], .042, SUN); }); for (var j = 1; j < 9; j++) { var u = j / 9.3, y2 = .42 + 1.82 * u, z2 = .5 - .48 * u; pipe(s, [[-.17 + .24 * u, y2, z2], [.17 + .24 * u, y2, z2]], .03, SUN, 5); } return s.at();
  };
  B.flasks = function (s) {
    plinth(s, 1.45, .8, WOOD, .12);
    function flask(x, z, r, neck, col) { var y = .12 + r; s.as('satin'); ball(s, x, y, z, r, '#e4f4f0', { segs: 14, rows: 7 }); lathe(s, x, y, z, [[0, -r * 1.01], [r * .7, -r * .72], [r * .99, -r * .2], [r * 1.015, r * .14], [r * .9, r * .45], [0, r * .45]], col, { segs: 14 }); cyl(s, x, y + r * .9, z, r * .24, neck, '#e4f4f0'); cyl(s, x, y + r * .9 + neck, z, r * .34, .06, CREAM); s.as('tin'); return y + r * .9 + neck + .06; }
    var a = flask(-.47, .1, .26, .32, RED), b = flask(.02, -.12, .42, .78, TEAL), c = flask(.5, .12, .24, .66, SUN);
    s.as('steel'); pipe(s, [[-.47, a, .1], [-.47, a + .2, .1], [-.28, a + .34, .0], [-.04, a + .2, -.1]], .032, '#fff'); pipe(s, [[.02, b, -.12], [.14, b + .14, -.08], [.4, b + .06, .06], [.5, c, .12]], .032, '#fff'); s.as('tin');
    [[.0, .95, .34, .06], [.08, 1.14, .24, .045], [.52, 1.28, .14, .05]].forEach(function (q) { ball(s, q[0], q[1], q[2], q[3], WHITE); }); return s.at();
  };
  B.copybooth = function (s) {
    plinth(s, 1.5, .8, INK, .08); bx(s, 0, .08, 0, 1.46, .74, .56, '#fff', 'soupS', { top: 'clean', topCol: CREAM });
    [-1, 0, 1].forEach(function (i) { var x = i * .49; bx(s, x, .14, .29, .36, .6, .03, TEAL, 'clean'); bx(s, x, .42, .31, .24, .24, .02, '#ffdf7e', 'clean'); });
    bx(s, 0, .82, 0, 1.5, .09, .62, RED, 'clean'); [-1, 0, 1].forEach(function (i) { var x = i * .49; lathe(s, x, .91, 0, [[.14, 0], [.19, .06], [.17, .22], [.1, .32]], TEAL); ball(s, x, 1.11, .17, .035, SUN); head(s, x, 1.47, 0, .25); }); return s.at();
  };
  B.towerblock = function (s) {
    plinth(s, 1.15, .9, GREEN, .08); var y = .08;
    for (var i = 0; i < 5; i++) { bx(s, 0, y, 0, .76, .34, .56, i % 2 ? '#9fd6d0' : CREAM, 'plain'); windows(s, y + .08, .29, [-.23, 0, .23], .15, .2, i === 3 ? '#23305c' : '#ffdf7e'); [-.14, .14].forEach(function (z) { bx(s, .385, y + .08, z, .02, .2, .15, '#23305c', 'clean', { e: 0 }); }); y += .34; bx(s, 0, y, 0, .92, .055, .7, RED, 'clean'); y += .055; }
    cyl(s, -.15, y, 0, .2, .2, SILVER, { cell: 'steel' }); lathe(s, -.15, y + .2, 0, [[.24, 0], [0, .12]], RED); pipe(s, [[.22, y, 0], [.22, 2.28, 0]], .018, INK, 4); return s.at();
  };
  B.huts = function (s) {
    slab(s, 0, 0, -.1, [[-.74, 0], [.74, 0], [.74, 1.16], [.3, 1.1], [.14, .68], [-.24, .62], [-.36, .24], [-.74, .18]], .66, '#7fae63', { cell: 'grain', edge: '#5d8f4c' });
    [[-.52, .2, RED, CREAM], [-.02, .63, TEAL, SUN], [.48, 1.12, SUN, WHITE]].forEach(function (q, i) { var x = q[0], y = q[1]; bx(s, x, y, .02, .36, .38, .4, q[3], 'plain'); roof(s, x, y + .38, .02, .36, .4, .34, i === 2 ? RED : q[2], q[3]); bx(s, x - .07, y, .23, .11, .22, .02, INK, 'clean', { e: 0 }); windows(s, y + .15, .23, [x + .09], .09, .1); bx(s, x + .11, y + .5, -.05, .08, .3, .08, BRICK, 'clean'); });
    pipe(s, [[-.66, .18, .26], [-.34, .26, .28], [-.2, .62, .28], [.14, .7, .28], [.3, 1.1, .28]], .025, CREAM); return s.at();
  };
  B.seconddome = function (s) {
    var n = s.p.length / 3; B.dome(s); shrink(s, n, [.72, .9, .55]);
    cyl(s, 0, .84, 0, .34, .16, SUN, { segs: 18 }); n = s.p.length / 3; lathe(s, 0, 1.0, 0, [[0, 0], [.52, 0], [.52, 0], [.52, .08], [.52, .08], [.48, .1]], '#fff', { cell: 'band', rep: 4, segs: 20 });
    var p = []; for (var i = 0; i <= 6; i++) { var a = i / 6 * PI / 2; p.push([Math.max(0, .46 * Math.cos(a)), .1 + .66 * Math.sin(a)]); } lathe(s, 0, 1.0, 0, p, '#fff', { cell: 'dome', rep: 4, segs: 20 });
    s.as('brass'); pipe(s, [[0, 1.75, 0], [0, 2.24, 0]], .022, '#fff', 5, 'brass'); ball(s, 0, 2.26, 0, .055, '#fff', { cell: 'brass' }); s.as('tin'); s.at().both([0, 1.95, 0], [.36, 1.95, .02], [.36, 2.19, .02], [0, 2.19, 0], 'flag'); return s.at();
  };
  B.fluff = function (s) {
    [-1, 1].forEach(function (i) { cyl(s, -.28, .2, i * .34, .2, .1, INK, { rx: PI / 2 * i }); cyl(s, -.28, .2, i * .44, .08, .03, SUN, { rx: PI / 2 * i }); });
    s.at(-.68, .46, 0, 0, 0, -PI / 2).turn([[0, 0], [.22, .02], [.34, .16], [.36, .7], [.36, .7], [.28, .84], [0, .9]], { segs: 18, rep: 3, cell: 'rocket' }); ball(s, -.3, .84, 0, .13, RED);
    pipe(s, [[.18, .48, 0], [.5, .62, 0], [.55, 1.05, 0], [.2, 1.35, 0], [-.3, 1.45, 0], [-.5, 1.8, 0], [-.22, 2.12, 0], [.2, 2.12, 0], [.46, 1.85, 0], [.48, 1.6, .02]], .095, GREY, 8);
    slab(s, .48, 1.2, .04, [[-.26, 0], [.26, 0], [.2, .2], [.09, .28], [.08, .46], [-.08, .46], [-.09, .28], [-.2, .2]], .26, RED); bx(s, .48, 1.16, .04, .5, .05, .28, INK, 'clean');
    [[.3, 1.0, .2], [.7, .92, .1], [.55, .1, .3]].forEach(function (q, i) { ball(s, q[0], q[1], q[2], .08 - i * .008, LILAC, { cell: 'grain', segs: 7, rows: 4 }); }); bx(s, .5, 0, .2, .3, .04, .2, LILAC, 'grain'); return s.at();
  };
  B.banner = function (s) {
    plinth(s, 1.45, .6, TEAL, .12);
    [-.64, .64].forEach(function (x) { pipe(s, [[x, .1, 0], [x, 2.2, 0]], .045, WOOD); s.as('brass'); ball(s, x, 2.22, 0, .085, '#fff', { cell: 'brass' }); s.as('tin'); cyl(s, x, .12, 0, .12, .1, CREAM); });
    slab(s, 0, 0, .04, [[-.6, 2.1], [-.6, .86], [-.3, 1.04], [0, .82], [.3, 1.04], [.6, .86], [.6, 2.1]], .03, RED); s.at().quad([-.48, 1.08, .062], [.48, 1.08, .062], [.48, 2.04, .062], [-.48, 2.04, .062], 'flag').quad([.48, 1.08, .018], [-.48, 1.08, .018], [-.48, 2.04, .018], [.48, 2.04, .018], 'flag'); pipe(s, [[-.64, 2.1, .04], [.64, 2.1, .04]], .035, SUN); return s.at();
  };
  function cog(s, x, y, z, r, R, n, d, col) { var p = []; for (var i = 0; i < n; i++) [[0, R], [.34, R], [.5, r], [.84, r]].forEach(function (q) { var a = (i + q[0]) / n * 2 * PI; p.push([Math.cos(a) * q[1], Math.sin(a) * q[1]]); }); return slab(s, x, y, z, p, d, col, { cell: 'plain' }); }
  B.rustworks = function (s) {
    plinth(s, 1.45, 1.0, INK, .08); bx(s, 0, .08, -.05, 1.3, .5, .64, '#c9b59a', 'plain'); windows(s, .2, .275, [-.4, 0, .4], .24, .22);
    [-.43, 0, .43].forEach(function (x) { slab(s, x, .58, -.05, [[-.21, 0], [.21, 0], [.21, .26]], .64, TEAL); }); cyl(s, -.55, .6, -.28, .1, 1.0, BRICK, { cell: 'band' }); cyl(s, -.55, 1.6, -.28, .13, .09, INK);
    cog(s, .08, 1.54, .04, .54, .7, 10, .2, '#a95a44'); cyl(s, .08, 1.54, .12, .34, .05, CREAM, { rx: PI / 2, segs: 20 }); cyl(s, .08, 1.54, .15, .16, .08, INK, { rx: PI / 2 }); for (var i = 0; i < 5; i++) { var a = i * 1.257; ball(s, .08 + .26 * Math.cos(a), 1.54 + .26 * Math.sin(a), .18, .045, SUN, { segs: 6, rows: 4 }); } return s.at();
  };
  B.batteries = function (s) {
    plinth(s, 1.45, .85, GREY, .14);
    [[-.42, TEAL, .84], [.4, RED, 1]].forEach(function (q) { var x = q[0]; lathe(s, x, .14, 0, [[0, 0], [.29, 0], [.29, 0], [.29, 1.25], [.29, 1.25], [.29, 1.68], [.29, 1.68], [.25, 1.74], [.12, 1.76], [.12, 1.76], [.12, 1.96], [.12, 1.96], [0, 1.98]], '#fff', { k: [1, q[2], 1], segs: 18, cols: [q[1], q[1], q[1], q[1], SUN, SUN, SUN, SILVER, SILVER, SILVER, SILVER, SILVER, SILVER] }); bx(s, x, .68, .285, .28, .075, .03, WHITE, 'clean', { e: 0 }); if (x > 0) bx(s, x, .58, .285, .075, .28, .03, WHITE, 'clean', { e: 0 }); });
    pipe(s, [[-.42, 1.78, 0], [-.3, 1.98, .02], [-.02, 1.6, .2], [.24, 2.24, .02], [.4, 2.1, 0]], .035, INK); return s.at();
  };
  B.sparkwheel = function (s) {
    plinth(s, 1.45, .8, WOOD, .1); var cx = -.12, cy = 1.12, R = .58;
    [-1, 1].forEach(function (i) { [-.2, .2].forEach(function (z) { pipe(s, [[cx + i * .45, .1, z], [cx, cy, z * .6]], .055, TEAL); }); });
    ring(s, cx, cy, 0, R, .075, RED, 26); for (var i = 0; i < 5; i++) { var a = i * PI / 5; pipe(s, [[cx - R * Math.cos(a), cy - R * Math.sin(a), 0], [cx + R * Math.cos(a), cy + R * Math.sin(a), 0]], .028, CREAM, 5); } cyl(s, cx, cy, -.16, .11, .32, SUN, { rx: PI / 2 });
    var bolt = [[-.07, 0], [.1, .22], [.01, .22], [.14, .52], [-.16, .18], [-.05, .18]];
    [[.36, 1.48, -.75], [.1, 1.74, -.2], [-.34, 1.72, .25], [.4, 1.02, -.55]].forEach(function (q, i) { slab(s, q[0], q[1], .06, bolt, .08, SUN, { rz: q[2] }); }); return s.at();
  };
  B.rockclub = function (s) {
    bx(s, 0, 0, 0, 1.45, .3, 1.0, '#fff', 'stripe', { top: 'clean', topCol: WOOD }); bx(s, -.55, .3, -.2, .3, .42, .3, INK, 'clean'); cyl(s, -.55, .5, -.06, .1, .04, GREY, { rx: PI / 2 });
    var g = [[0, 0], [.3, .04], [.44, .22], [.42, .46], [.24, .62], [.3, .8], [.28, .96], [.13, 1.04], [-.13, 1.04], [-.28, .96], [-.3, .8], [-.24, .62], [-.42, .46], [-.44, .22], [-.3, .04]], rz = -.22, c = Math.cos(rz), d = Math.sin(rz), at = function (x, y, z) { return [.02 + x * c - y * d, .3 + x * d + y * c, z]; };
    slab(s, .02, .3, .05, g, .2, RED, { rz: rz }); var p = at(0, .4, .16); cyl(s, p[0], p[1], .14, .14, .04, INK, { rx: PI / 2 }); p = at(0, .16, .17); bx(s, p[0], p[1], .17, .3, .07, .03, CREAM, 'clean', { rz: rz });
    pipe(s, [at(0, .95, .1), at(0, 1.62, .1)], .065, WOOD); slab(s, at(0, 1.58, .1)[0], at(0, 1.58, .1)[1], .1, [[-.09, 0], [.09, 0], [.17, .34], [-.12, .3]], .1, INK, { rz: rz });
    [-1, 1].forEach(function (i) { [1.7, 1.84].forEach(function (y) { var q = at(i * .19, y, .1); ball(s, q[0], q[1], q[2], .05, SILVER, { segs: 6, rows: 4 }); }); }); [-.04, .04].forEach(function (x) { pipe(s, [at(x, .2, .2), at(x, 1.62, .18)], .009, CREAM, 3); }); return s.at();
  };
  B.glassgardens = function (s) {
    plinth(s, 1.45, .95, '#3b7d43', .1); bx(s, 0, .1, 0, 1.42, .44, .72, '#fff', 'panes', { top: 'clean', topCol: CREAM });
    [[-.5, .19, .56], [0, .25, 1.24], [.5, .19, .84]].forEach(function (q) { var x = q[0], r = q[1], h = q[2]; cyl(s, x, .54, 0, r * 1.16, .08, WOOD); s.as('satin'); lathe(s, x, .62, 0, [[r, 0], [r, h * .62], [r * .88, h * .82], [r * .55, h * .97], [0, h]], '#cfeee8', { segs: 14 }); pipe(s, [[x - r * .55, .75, r * .86], [x - r * .72, .62 + h * .6, r * .72], [x - r * .4, .62 + h * .85, r * .6]], .022, '#ffffff', 4); ball(s, x, .62 + h + .06, 0, .075, SUN); s.as('tin'); ball(s, x, .8, r * .9, r * .55, LEAF, { segs: 7, rows: 4, k: [1, 1, .4] }); pipe(s, arc(0, 0, 0, r * 1.02, 0, 2 * PI, 14).map(function (p) { return [x + p[0], .64, p[1]]; }), .03, CREAM, 4); });
    return s.at();
  };
  B.shredder = function (s) {
    [-1, 1].forEach(function (i) { [-.25, .2].forEach(function (z) { pipe(s, [[i * .5, 0, z], [i * .5, .9, z]], .05, INK); }); });
    bx(s, 0, .86, -.02, 1.2, .62, .66, '#fff', 'steel', { e: .08 }); bx(s, 0, 1.48, -.02, .98, .05, .24, INK, 'clean'); windows(s, 1.14, .32, [.36], .2, .18, '#ffdf7e'); ball(s, -.42, 1.24, .32, .07, RED); bx(s, 0, .9, .31, .9, .09, .03, INK, 'clean');
    for (var i = 0; i < 7; i++) { var x = -.39 + i * .13, h = [.8, .62, .9, .7, .86, .58, .76][i]; pipe(s, [[x, .93, .34], [x + .02, .93 - h * .4, .42 + (i % 2) * .05], [x - .03 + (i % 3) * .03, .93 - h * .72, .36], [x + .04, .93 - h, .44]], .034, i % 3 === 2 ? '#d9e4ff' : WHITE, 4); }
    slab(s, 0, 1.5, -.02, [[-.38, 0], [.38, 0], [.38, .72], [.2, .72], [.12, .8], [-.38, .76]], .03, '#fff', { cell: 'paper', rz: .04 }); return s.at();
  };
  function flame(s, x, y, z, k) { var f = [[0, 0], [.22, .08], [.3, .26], [.22, .44], [.24, .6], [.1, .5], [.04, .8], [-.1, .56], [-.2, .62], [-.3, .3], [-.22, .08]].map(function (p) { return [p[0] * k, p[1] * k]; }); slab(s, x, y, z, f, .1, RED); return slab(s, x, y + .03 * k, z, f.map(function (p) { return [p[0] * .6, p[1] * .62]; }), .16, SUN); }
  B.gaswell = function (s) {
    plinth(s, 1.3, 1.0, ROCK, .08); [-1, 1].forEach(function (i) { [-.28, .28].forEach(function (z) { pipe(s, [[i * .5, .06, z], [i * .3, .5, z * .7]], .06, INK); }); });
    lathe(s, 0, .22, 0, [[0, 0], [.34, .04], [.54, .26], [.55, .48], [.44, .72], [.2, .9], [.13, 1.0], [.13, 1.3], [.13, 1.3], [.2, 1.32], [.2, 1.42], [.2, 1.42], [0, 1.42]], '#fff', { cell: 'rocket', rep: 4, segs: 20 });
    pipe(s, arc(0, 0, 0, .55, 0, 2 * PI, 22).map(function (p) { return [p[0], .62, p[1]]; }), .045, RED); flame(s, 0, 1.64, 0, .85); ring(s, .58, .62, .0, .12, .035, SUN, 10); pipe(s, [[.5, .62, .0], [.58, .62, .0], [.6, .06, .05]], .045, SILVER); return s.at();
  };
  function flower(s, x, y, z, r, col) { var p = []; for (var i = 0; i < 10; i++) { var a = i * PI / 5 + .3, k = i % 2 ? r * .8 : r * 1.65; p.push([Math.cos(a) * k, Math.sin(a) * k]); } slab(s, x, y, z, p, .04, col); return ball(s, x, y, z + .02, r * .55, col === SUN ? RED : SUN, { segs: 5, rows: 3 }); }
  B.windowbox = function (s) {
    plinth(s, 1.45, .8, GREEN, .08); slab(s, 0, .08, -.1, [[-.65, 0], [.65, 0], [.65, 1.3], [.36, 1.3], [.36, 1.52], [0, 1.78], [-.36, 1.52], [-.36, 1.3], [-.65, 1.3]], .3, '#9fd6d0', { cell: 'plain', edge: TEAL });
    function box(x, y, cols) { windows(s, y + .12, .065, [x], .3, .3); bx(s, x, y, .17, .48, .16, .22, RED, 'band'); cols.forEach(function (c, i) { var fx = x - .15 + i * .15; ball(s, fx, y + .18, .22, .075, GREEN, { segs: 5, rows: 3 }); flower(s, fx, y + .26 + (i % 2) * .06, .25, .045, c); }); }
    box(-.34, .2, [WHITE, SUN, '#e8799a']); box(.34, .2, [SUN, '#e8799a', WHITE]); box(-.34, .82, ['#e8799a', WHITE, SUN]); box(.34, .82, [WHITE, SUN, '#e8799a']);
    [[-.5, 1.84, .11, '#e8799a'], [0, 2.1, .13, SUN], [.5, 1.82, .11, RED]].forEach(function (q) { pipe(s, [[q[0] * .9, 1.35, -.1], [q[0], q[1], -.08]], .03, GREEN, 4); flower(s, q[0], q[1], -.06, q[2], q[3]); ball(s, q[0] * .95 + .1, 1.6, -.08, .11, LEAF, { segs: 5, rows: 3, k: [1.2, .5, .5] }); }); return s.at();
  };
  function cabbage(s, x, y, z, r) { ball(s, x, y + r * .8, z, r * .74, '#a9df8e', { segs: 7, rows: 4 }); for (var i = 0; i < 4; i++) { var a = i * PI / 2 + x * 3; ball(s, x + Math.sin(a) * r * .55, y + r * .6, z + Math.cos(a) * r * .55, r * .68, i % 2 ? GREEN : '#63b757', { segs: 6, rows: 3, rx: .55 * Math.cos(a), rz: -.55 * Math.sin(a), k: [1, 1, .55] }); } }
  B.cabbages = function (s) {
    [[.3, .2], [0, .52], [-.3, .84]].forEach(function (q, j) { bx(s, 0, 0, q[0], 1.45, q[1], .34, WOOD, 'card'); bx(s, 0, q[1], q[0], 1.4, .04, .3, SOIL, 'grain'); [-.48, 0, .48].forEach(function (x, i) { cabbage(s, x + (j % 2 ? .06 : -.02), q[1] + .02, q[0], j === 2 && i === 1 ? .3 : .22); }); }); return s.at();
  };
  B.stove = function (s) {
    [-1, 1].forEach(function (i) { [-.24, .24].forEach(function (z) { pipe(s, [[i * .52, 0, z * 1.3], [i * .42, .34, z]], [.04, .085], INK); }); });
    bx(s, -.08, .3, 0, 1.04, .62, .66, '#6d7f92', 'steel', { e: .09 }); bx(s, -.08, .92, 0, 1.18, .08, .76, INK, 'clean');
    cyl(s, -.25, .6, .32, .23, .05, SILVER, { rx: PI / 2 }); cyl(s, -.25, .6, .35, .17, .04, '#ffd84a', { rx: PI / 2 }); [-.33, -.25, -.17].forEach(function (x) { pipe(s, [[x, .44, .41], [x, .76, .41]], .018, INK, 4); }); [.64, .46].forEach(function (y) { ball(s, .27, y, .34, .055, RED); });
    pipe(s, [[.2, .98, -.12], [.2, 1.45, -.12], [.28, 1.6, -.12], [.45, 1.66, -.12], [.54, 1.78, -.12], [.56, 2.1, -.12]], .13, INK, 10); [1.2, 1.9].forEach(function (y, i) { cyl(s, i ? .555 : .2, y, -.12, .155, .07, GREY); }); lathe(s, .56, 2.1, -.12, [[0, 0], [.22, .0], [.22, .0], [0, .14]], RED);
    lathe(s, -.34, 1.0, .06, [[0, 0], [.2, 0], [.26, .26], [.26, .26], [0, .28]], TEAL); ball(s, -.34, 1.32, .06, .055, SUN); pipe(s, [[-.14, 1.12, .06], [.0, 1.28, .06]], .035, TEAL); return s.at();
  };
  B.echo = function (s) {
    plinth(s, 1.45, .8, WOOD, .1);
    [-1, 1].forEach(function (i) { var col = i < 0 ? RED : TEAL; cyl(s, i * .55, .1, 0, .18, .1, INK); pipe(s, [[i * .55, .15, 0], [i * .66, .8, 0], [i * .68, 1.45, 0]], .06, INK);
      var prof = [[.07, 0], [.1, .17], [.19, .31], [.34, .41], [.58, .49]]; s.as('tin'); s.at(i * .68, 1.45, 0, 0, i * -.16, i * PI / 2).turn(prof, { segs: 14, cell: 'clean', col: col }); s.turn(prof.slice().reverse().map(function (p) { return [p[0] * .94, p[1]]; }), { segs: 14, cell: 'clean', col: CREAM });
      s.turn([[.565, .47], [.595, .49], [.565, .51]], { segs: 16, col: SUN, cell: 'clean' }); ball(s, i * .69, 1.45, 0, .09, SUN); });
    [[-.07, .1], [.0, .18], [.07, .1]].forEach(function (q) { pipe(s, [[q[0], 1.45 - q[1], .1], [q[0] * 1.3, 1.45, .14], [q[0], 1.45 + q[1], .1]], .018, INK, 4); }); return s.at();
  };
  B.brickoven = function (s) {
    plinth(s, 1.45, 1.05, ROCK, .14);
    var p = [[0, 0], [.68, 0], [.68, .3], [.62, .62], [.46, .9], [.24, 1.07], [0, 1.12]]; lathe(s, 0, .14, -.08, p, BRICK, { cell: 'grain', segs: 20, k: [1, 1, .72] });
    [[.68, .3], [.55, .76]].forEach(function (q) { pipe(s, arc(0, 0, 0, q[0] + .005, 0, 2 * PI, 22).map(function (v) { return [v[0], .14 + q[1], -.08 + v[1] * .72]; }), .017, CREAM, 4); });
    var mouth = [[-.34, 0], [.34, 0]].concat(arc(0, .26, 0, .34, 0, PI, 10).map(function (v) { return [v[0], v[1]]; })); slab(s, 0, .14, .42, mouth, .16, '#2a1a22');
    var ar = arc(0, .4, .52, .39, 0, PI, 12); pipe(s, [[.39, .14, .52]].concat(ar, [[-.39, .14, .52]]), .085, CREAM); flame(s, 0, .16, .5, .5);
    bx(s, .2, 1.1, -.2, .27, .9, .27, BRICK, 'band'); bx(s, .2, 2.0, -.2, .36, .1, .36, INK, 'clean'); [[.24, 2.16, .11], [.34, 2.27, .075]].forEach(function (q) { ball(s, q[0], q[1], -.2, q[2], WHITE, { cell: 'grain' }); });
    bx(s, 0, .1, .54, .9, .06, .1, WOOD, 'card'); return s.at();
  };
  B.garagelab = function (s) {
    plinth(s, 1.45, .9, LILAC, .06); bx(s, 0, .06, -.04, 1.36, .84, .7, '#fff', 'plain', { col: CREAM }); bx(s, 0, .9, -.04, 1.45, .1, .8, TEAL, 'clean');
    bx(s, 0, .06, .3, .98, .7, .03, '#1d1830', 'clean'); for (var i = 0; i < 4; i++) bx(s, 0, .42 + i * .095, .34, .98, .085, .06, i % 2 ? SILVER : GREY, 'clean'); bx(s, 0, .38, .36, .3, .05, .07, RED, 'clean'); ball(s, -.22, .2, .32, .09, SUN); [-.56, .56].forEach(function (x) { bx(s, x, .06, .32, .1, .76, .06, RED, 'clean'); });
    s.as('satin'); lathe(s, 0, 1.0, 0, [[0, 0], [.42, 0], [.42, 0], [.42, 1.16], [.42, 1.16], [.5, 1.26]], '#d5f0ec', { segs: 18 }); lathe(s, 0, 1.02, 0, [[0, 0], [.433, 0], [.433, .64], [.433, .64], [0, .64]], '#4fbf62', { segs: 18 }); s.as('tin');
    [.3, .5, .72, .94].forEach(function (y) { pipe(s, arc(0, 0, 0, .442, -.3, PI * .32, 5).map(function (v) { return [v[1], 1.0 + y, v[0]]; }), .02, INK, 4); }); pipe(s, [[-.1, 1.2, .2], [.62, 2.3, .1]], .045, RED); [[-.12, 2.1, .07], [.16, 1.84, .055], [-.2, 1.82, .04]].forEach(function (q) { ball(s, q[0], q[1], .35, q[2], '#8fe09a'); }); return s.at();
  };
  B.belt = function (s) {
    var tilt = .27, c = Math.cos(tilt), d = Math.sin(tilt), at = function (x, y, z) { return [x * c - y * d, .72 + x * d + y * c, z]; }, loop = arc(-.54, 0, 0, .17, PI / 2, PI * 1.5, 6).concat(arc(.54, 0, 0, .17, -PI / 2, PI / 2, 6)).map(function (v) { return [v[0], v[1]]; });
    slab(s, 0, .72, 0, loop, .62, '#4a4458', { rz: tilt, cell: 'plain' });
    [-.54, 0, .54].forEach(function (x) { var p = at(x, 0, -.33); cyl(s, p[0], p[1], p[2], .12, .68, SILVER, { rx: PI / 2 }); });
    [-.45, .45].forEach(function (x) { [-.26, .26].forEach(function (z) { var p = at(x, -.1, z); pipe(s, [[p[0] * 1.15, 0, z * 1.2], p], .05, RED); }); }); bx(s, -.52, 0, 0, .2, .05, .75, RED, 'clean'); bx(s, .52, 0, 0, .2, .05, .75, RED, 'clean');
    [[-.48, .36, '#fff', TEAL], [.02, .42, '#e9d0a8', RED], [.52, .34, '#fff', BLUE]].forEach(function (q) { var p = at(q[0], .165, 0), w = q[1]; bx(s, p[0], p[1], p[2], w, w * .95, w, q[2], 'card', { rz: tilt }); var m = at(q[0], .165, w / 2); bx(s, m[0], m[1], m[2], w * .16, w * .96, .02, q[3], 'clean', { rz: tilt }); var t = at(q[0], .165 + w * .96, 0); bx(s, t[0], t[1], t[2], w * .16, .02, w, q[3], 'clean', { rz: tilt }); [-1, 1].forEach(function (i) { var k = at(q[0] + i * .07, .2 + w * .96, 0); ball(s, k[0], k[1], k[2], .06, q[3], { segs: 6, rows: 4, k: [1.2, .7, .7] }); }); });
    return s.at();
  };
})(DS);

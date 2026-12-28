/* The Great Crumb Robbery look, part 3 (global CS): the hobby table. Everything here is drawn ONE time, blurred by its distance like a small lens would, and kept with its depth.
   tall = phone: the train climbs a papier-mache hill in three rows (engine and first wagon on top, tail at the bottom). Otherwise it stands in one line, engine left. */
var CS = (function (K, CC) { 'use strict';
  var T = K.T, L = 3.1, D = 1.5, FLOOR = .5, ROOF = 2.2, CREAM = '#fff0c9', BLACK = '#2a2c38', BRASS = '#e9b23c';
  var PLAN = {
    tall: { C: [[-1.72, 5, -4], [1.72, 5, -4], [1.72, 2.5, -2], [-1.72, 2.5, -2], [-1.72, 0, 0]], dir: [0, .3, 1], moon: [-1.55, 9.3, -7.5], mug: [2.9, 5.9, -11], hill: [2.55, -.5, -.35], fit: [[-3.5, 0, 1], [3.5, 0, 1], [-3.4, 9.55, -4], [3.4, 9.55, -4]] },
    wide: { C: [[-6.8, 0, 0], [-3.4, 0, 0], [0, 0, 0], [3.4, 0, 0], [6.8, 0, 0]], dir: [0, .2, 1], moon: [-6.6, 5.0, -6], mug: [6.3, -.9, -10], hill: [10.6, -.6, -.7], fit: [[-8.9, 0, 1], [9.5, 0, 1], [-8.5, 5.6, 0], [8.5, 5.6, 0]] }
  };
  var SKIN = [['#2d6b4f', '#c8402f'], ['#a8324a', '#5d2433'], ['#2b6ea6', '#23466e'], ['#cf7a2a', '#7d4420'], ['#5d8f3a', '#36582a']];   // tin: body, roof
  function place(P, car, up, slot) { var c = P.C[car]; return [c[0] + (car ? slot * .92 : .72 + slot * .5), c[1] + (up ? ROOF : FLOOR), c[2] + .28]; }
  function wagon(b, c, i, x0, x1) {   // open side to the front, like a doll's house; the cut edge is bare cream
    var X = c[0], Y = c[1], Z = c[2], w = x1 - x0, m = X + (x0 + x1) / 2, col = SKIN[i][0], rf = SKIN[i][1], s;
    b.stuff = 1; b.box(m, Y + .37, Z, w, .2, D, BLACK); b.box(m, Y + .47, Z, w + .06, .07, D + .08, col);
    for (s = -1; s < 2; s += 2) { [-.3, .3].forEach(function (o) { var x = m + s * (w / 2 - .62) + o * .9; b.can(x, Y + .23, Z + .62, .21, .21, .09, BLACK, { rx: 1.5708 }); b.ring(x, Y + .23, Z + .67, .17, .025, '#d9d3c4'); b.can(x, Y + .23, Z + .69, .05, .05, .05, BRASS, { rx: 1.5708, n: 8 }); }); }
    b.box(m, Y + 1.33, Z - D / 2, w, 1.62, .08, col); b.stuff = 6; b.box(m, Y + 1.33, Z - D / 2 + .06, w - .1, 1.56, .04, '#ffc268', { glow: .62 }); b.stuff = 4; b.box(m, Y + .515, Z, w - .1, .03, D - .1, '#b98148', { glow: .2 }); b.box(m, Y + .86, Z - D / 2 + .09, w - .12, .66, .03, i === 3 ? '#a8713c' : col, { glow: .1 });
    b.stuff = 1; for (s = -1; s < 2; s += 2) { var x = m + s * (w / 2 - .04); b.box(x, Y + 1.3, Z - .58, .08, 1.55, .3, col); b.box(x, Y + 1.3, Z + .68, .09, 1.6, .1, col); b.box(x, Y + 1.97, Z, .08, .24, D, col); b.stuff = 6; b.box(x, Y + 1.3, Z + .735, .1, 1.6, .02, CREAM, { lo: 1, glow: .25 }); b.stuff = 1; }
    b.box(m, Y + 2.06, Z + D / 2 - .03, w, .12, .06, CREAM, { glow: .25 }); b.box(m, Y + 2.13, Z, w + .2, .12, D + .2, rf); b.box(m, Y + 2.18, Z - .02, w * .96, .035, .5, '#8b8f9c');
    for (s = 0; s < 9; s++) b.box(m - w / 2 + .15 + s * (w - .3) / 8, Y + 2.14, Z + D / 2 + .1, .045, .045, .03, BRASS, { rz: .785, lo: 1 });
    return m;
  }
  function pane(b, x, y, z, w, h) { b.stuff = 4; b.box(x, y, z, w + .12, h + .12, .05, '#7a4a28', { glow: .1 }); b.stuff = 6; b.box(x, y, z + .02, w, h, .03, '#33508f', { glow: .5 }); b.ball(x + w * .2, y + h * .2, z + .04, .05, .05, .01, '#fff6cf', { lo: 1, glow: 1 }); b.stuff = 4; b.box(x, y, z + .045, .03, h, .02, '#7a4a28', { lo: 1 }); }
  function lampion(b, x, y, z) { b.stuff = 1; b.can(x, y, z, .05, .17, .13, BRASS); b.stuff = 6; b.ball(x, y - .08, z, .09, .07, .09, '#ffe9a8', { glow: 3 }); }
  function ladder(b, x, y, z) { b.stuff = 1; [-.13, .13].forEach(function (s) { b.can(x + s, y + 1.25, z, .022, .022, 1.95, '#f4d27a', { n: 6 }); }); for (var i = 0; i < 7; i++) b.can(x, y + .45 + i * .27, z, .02, .02, .26, '#f4d27a', { rz: 1.5708, n: 6 }); }
  function train(b, P) {
    var C = P.C, c = C[0], X = c[0], Y = c[1], Z = c[2], i, s, z;
    // engine: tin boiler, brass bands, cab with the strongbox
    wagon(b, c, 0, -.12, 1.55); b.stuff = 1; b.can(X - .78, Y + 1.02, Z, .5, .5, 1.4, SKIN[0][0], { rz: 1.5708, n: 24 }); [-1.4, -.85, -.3].forEach(function (x) { b.ring(X + x, Y + 1.02, Z, .5, .03, BRASS, { ry: 1.5708 }); }); b.can(X - 1.52, Y + 1.02, Z, .44, .47, .12, BLACK, { rz: 1.5708, n: 24 }); b.ball(X - 1.6, Y + 1.02, Z, .04, .2, .2, BRASS);
    b.can(X - 1.2, Y + 1.68, Z, .13, .11, .45, BLACK); b.can(X - 1.2, Y + 1.98, Z, .25, .14, .2, '#c8402f'); b.ball(X - .62, Y + 1.5, Z, .2, .24, .2, BRASS); b.can(X - .3, Y + 1.6, Z, .035, .035, .3, BRASS); b.box(X - .72, Y + .42, Z, 1.7, .16, 1.2, BLACK);
    [-1.2, -.52].forEach(function (x) { b.can(X + x, Y + .33, Z + .6, .31, .31, .1, '#c8402f', { rx: 1.5708, n: 22 }); b.ring(X + x, Y + .33, Z + .655, .27, .03, '#f0e6d0'); b.ball(X + x, Y + .33, Z + .67, .06, .06, .04, BRASS, { lo: 1 }); for (s = 0; s < 3; s++) b.box(X + x, Y + .33, Z + .65, .5, .035, .02, '#f0e6d0', { rz: s * 1.047, lo: 1 }); }); b.box(X - .86, Y + .3, Z + .73, .8, .06, .04, '#d8dbe4');
    for (i = 0; i < 5; i++) b.box(X - 1.72, Y + .2, Z - .5 + i * .25, .3, .05, .05, '#c8402f', { rz: .8, lo: 1 }); b.can(X - 1.5, Y + 1.62, Z, .1, .1, .14, BRASS, { rz: 1.5708 }); b.stuff = 6; b.ball(X - 1.59, Y + 1.62, Z, .05, .09, .09, '#fff0b8', { glow: 4 });
    [[-1.15, 2.32, .2], [-.95, 2.6, .27], [-.62, 2.88, .33]].forEach(function (p) { b.stuff = 5; b.lump(X + p[0], Y + p[1], Z - .1, p[2] * 1.15, p[2], p[2], '#f3f0ea', .18, 2, { glow: .12 }); });   // glued cotton wool
    b.stuff = 1; b.box(X + .75, Y + .86, Z - .42, .84, .66, .5, '#5b6274'); b.box(X + .75, Y + .9, Z - .15, .66, .46, .04, '#2c3040'); b.ring(X + 1.02, Y + .9, Z - .11, .08, .02, BRASS); b.stuff = 6; CC.cheese(b, X + .72, Y + 1.2, Z - .42, .72);
    // four wagons
    for (i = 1; i < 5; i++) {
      c = C[i]; X = c[0]; Y = c[1]; Z = c[2]; z = Z - .6; wagon(b, c, i, -L / 2, L / 2); lampion(b, X - .7, Y + 1.92, Z - .1); lampion(b, X + .7, Y + 1.92, Z - .1); ladder(b, X + 1.33, Y, Z + .88);
      if (i !== 3) { pane(b, X - .75, Y + 1.55, z - .02, .72, .5); pane(b, X + .75, Y + 1.55, z - .02, .72, .5); }
      if (i === 1) [-.95, .95].forEach(function (s) { b.stuff = 5; b.box(X + s, Y + .72, z + .1, .8, .26, .34, '#e0566c', { glow: .1 }); b.box(X + s, Y + .98, z - .01, .8, .4, .1, '#e0566c', { glow: .1 }); });
      if (i === 2) { b.stuff = 4; b.box(X, Y + .82, z + .12, 2.2, .1, .4, '#d9a05e', { glow: .1 }); [-.7, 0, .7].forEach(function (s, j) { b.stuff = 1; b.can(X + s, Y + 1.0, z + .12, .13, .13, .26, ['#ffe3a0', '#f6b7c8', '#bfe3e8'][j], { glow: .3 }); b.can(X + s, Y + 1.15, z + .12, .08, .14, .06, '#c8402f'); }); }
      if (i === 3) { b.stuff = 4; [[-1.05, .3, .56], [-.5, .24, .44], [-1.0, .82, .4], [1.02, .3, .54]].forEach(function (p) { b.box(X + p[0], Y + FLOOR + p[1], z + .16, p[2], p[2], p[2] * .8, '#d39a55', { glow: .12 }); b.box(X + p[0], Y + FLOOR + p[1], z + .16 + p[2] * .41, p[2] * .9, .06, .02, '#8a5a2c', { lo: 1, rz: .75 }); }); b.stuff = 6; CC.gem(b, X + .3, Y + 1.55, z, 1.1, '#ff5fa2'); b.stuff = 4; b.box(X + .3, Y + 1.5, z, .8, .06, .3, '#8a5a2c'); b.stuff = 6; CC.gem(b, X + .05, Y + 1.55, z, .8, '#59d0ff'); CC.gem(b, X + .56, Y + 1.55, z, .8, '#a6f06a'); }
      if (i === 4) { b.stuff = 1; b.can(X + 1.0, Y + .84, z + .16, .24, .27, .6, BLACK); b.can(X + 1.0, Y + 1.6, z + .1, .06, .06, .95, BLACK); b.stuff = 6; b.box(X + 1.0, Y + .8, z + .42, .22, .2, .03, '#ff9a3c', { glow: 3 }); b.stuff = 5; b.box(X - .85, Y + .74, z + .16, 1.1, .2, .42, '#6f8fd0', { glow: .1 }); b.box(X - 1.2, Y + .88, z + .16, .3, .14, .36, '#fff4da', { glow: .1 }); }
    }
    // couplings: big hook and link, as on toy wagons; around the bends a brass chain
    b.stuff = 1; for (i = 0; i < 4; i++) { var a = C[i], e = C[i + 1], flat = a[1] === e[1], q = Math.sign(e[0] - a[0]);
      if (flat) { b.box(a[0] + q * 1.72, a[1] + .36, a[2] + .2, .42, .07, .12, '#d8dbe4'); b.ring(a[0] + q * 1.72, a[1] + .36, a[2] + .3, .12, .035, BRASS); }
      else { var sx = Math.sign(a[0]), n = 11; for (s = 0; s <= n; s++) { var u = s / n; b.ring(a[0] + sx * (1.62 + .34 * Math.sin(u * 3.14)), a[1] + .36 + (e[1] - a[1]) * u, a[2] + .3 + (e[2] - a[2]) * u + .25 * Math.sin(u * 3.14), .13, .035, BRASS, { ry: s % 2 ? 1.4 : .2, sy: 1.35 }); } } }
  }
  function ground(b, P, tall) {
    var R = K.rand(41), C = P.C, prof = tall ? [[2.05, -.35], [1.95, 0], [1.2, .02], [-.95, 0], [-1.02, .5], [-1.12, 2.35], [-1.2, 2.5], [-2.95, 2.5], [-3.02, 3], [-3.12, 4.85], [-3.2, 5], [-5.2, 5], [-6.4, 5.5], [-8.5, 6.6], [-9, 4]] : [[2.75, -.35], [2.65, 0], [1.4, .02], [-1.6, 0], [-2.6, .15], [-4.2, .8], [-6, 1.25], [-7.4, 1.0], [-8, -1]];
    var pts = [], i, j, u, nx = 72, W = tall ? 9.5 : 13; for (i = 0; i < prof.length - 1; i++) { var a = prof[i], e = prof[i + 1], n = Math.max(1, Math.ceil(Math.hypot(a[0] - e[0], a[1] - e[1]) / .5)); for (j = 0; j < n; j++) { u = j / n; pts.push([a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u, Math.abs(e[1] - a[1]) > Math.abs(e[0] - a[0]) * 1.4]); } }
    var p = [], idx = [[], []], bump = function (x, z, f) { return Math.sin(x * 1.3 + z * 2.1) * Math.sin(x * .7 - z * 1.1) * f; };
    pts.forEach(function (q, r) { for (j = 0; j <= nx; j++) { var x = -W + 2 * W * j / nx, f = q[2] ? .2 : (q[0] < -5.4 || (!tall && q[0] < -2) ? .32 : 0); p.push(x, q[1] + bump(x, q[0], f ? f * .8 : .02), q[0] + (q[2] ? bump(x * 1.9, q[1] * 1.6, .16) : 0)); if (r < pts.length - 1 && j < nx) { var k = r * (nx + 1) + j; idx[q[2] ? 1 : 0].push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } } });
    idx.forEach(function (I, s) { if (!I.length) return; var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); b.stuff = s ? 2 : 3; b.add(g, 0, 0, 0, s ? '#9b8a78' : '#5fa03c'); });
    // the board it is all glued on, and the table under it
    var zf = prof[0][0]; b.stuff = 4; for (i = 0; i < 4; i++) b.box(0, -.12 - i * .13, zf - .1 + (i % 2) * .02, 2 * W, .125, .4, i % 2 ? '#8a5a30' : '#e0b074', { lo: 1 }); b.add(new T.PlaneGeometry(90, 70, 1, 1), 0, -.65, 12, '#8a5230', { rx: -1.5708 });
    // rails and sleepers
    C.forEach(function (c, k) { if (k && C[k - 1][1] === c[1]) return; b.stuff = 5; b.box(0, c[1] + .02, c[2], 2 * W, .08, 1.7, '#8d8578', { lo: 1 }); b.stuff = 4; for (i = -W; i < W; i += .42) b.box(i, c[1] + .07, c[2], .2, .06, 1.5, '#6b4128', { lo: 1, ry: (R() - .5) * .08 }); b.stuff = 1; [-.5, .56].forEach(function (z) { b.box(0, c[1] + .13, c[2] + z, 2 * W, .07, .06, '#c9ced8', { lo: 1 }); }); });
    // glued grass in tufts, a bit too much of it at the edges
    b.stuff = 3; for (i = 0; i < 260; i++) { var row = tall ? [0, 2.5, 5][i % 3] : 0, z = tall ? [.98, -1.08, -3.08][i % 3] + (i % 3 ? 0 : R() * .8) - .02 : (R() < .7 ? 1.05 + R() * 1.5 : -1.1 - R() * 1.4), x = (R() - .5) * (tall ? 10.5 : 21); for (j = 0; j < 3; j++) b.can(x + (R() - .5) * .16, row + .1, z + (R() - .5) * .1, .002, .035, .16 + R() * .16, ['#79b84a', '#4f8f35', '#a6bf4d'][j], { n: 3, open: 1, rz: (R() - .5) * .9, rx: (R() - .5) * .6 }); }
  }
  function tree(b, x, y, z, k, i) { b.stuff = 4; b.can(x, y + .3 * k, z, .05 * k, .09 * k, .7 * k, '#6b4128', { n: 7 }); b.stuff = 5; [[0, 1.05, 0, .55], [-.36, .8, .1, .36], [.36, .85, .05, .38], [.08, 1.45, 0, .36]].forEach(function (p) { b.lump(x + p[0] * k, y + p[1] * k, z + p[2] * k, p[3] * k, p[3] * .85 * k, p[3] * k, ['#4f9440', '#7aa83c', '#d08a35', '#3d7f4a'][i % 4], .2, 2); }); }
  function house(b, x, y, z, k, col, roof) { b.stuff = 6; b.box(x, y + .55 * k, z, 1.3 * k, 1.1 * k, .9 * k, col); var g = new T.Shape(); g.moveTo(-.82, 0); g.lineTo(.82, 0); g.lineTo(0, .72); g.closePath(); b.add(new T.ExtrudeGeometry(g, { depth: 1.1, bevelEnabled: false }), x, y + 1.08 * k, z - .55 * k, roof, { sx: k, sy: k, sz: k }); b.stuff = 6; [-.32, .32].forEach(function (s) { b.box(x + s * k, y + .62 * k, z + .46 * k, .3 * k, .36 * k, .03, '#ffd57a', { lo: 1, glow: 5 }); }); }
  function post(b, x, y, z) { b.stuff = 1; b.can(x, y + .75, z, .025, .045, 1.5, BLACK, { n: 8 }); b.can(x, y + 1.62, z, .03, .15, .1, BLACK, { n: 12 }); b.stuff = 6; b.ball(x, y + 1.52, z, .1, .1, .1, '#ffe2a0', { glow: 6 }); }
  function hobby(b, P, tall) {
    var m = P.moon, g = P.mug, h = P.hill, i;
    // the tunnel hill: strips of newspaper, brown paint that did not reach everywhere
    b.stuff = 2; if (tall) { b.lump(h[0] + .5, h[1], h[2] - .1, 2.1, 2.3, 1.5, '#a58c72', .07, 5); b.lump(h[0] + 1.5, h[1] + .4, h[2] + .5, 1.3, 1.7, 1.2, '#917a66', .1, 3); } else { b.lump(h[0] + .3, h[1], h[2], 2.7, 3.6, 2.3, '#a58c72', .08, 5); b.lump(h[0] + 1.4, h[1], h[2] + 1.4, 1.9, 2.3, 1.5, '#917a66', .1, 3); }
    var tx = tall ? .98 : 8.62, tz = tall ? .62 : .9, ry = -.75; b.stuff = 6; b.add(new T.CircleGeometry(1, 24), tx, .62, tz, '#17131f', { ry: ry, sx: .78, sy: 1.0 }); b.box(tx + .02, -.1, tz, 1.5, .9, .02, '#17131f', { ry: ry, lo: 1 }); b.stuff = 1; for (i = 0; i < 11; i++) { var a = i / 10 * 3.1416, px = Math.cos(a) * .86, py = Math.sin(a) * 1.08; b.stuff = 2; b.box(tx + px * Math.cos(ry), .62 + py, tz - px * Math.sin(ry) + .06, .27, .3, .22, i % 2 ? '#d8cbb4' : '#b9aa92', { ry: ry, rz: a - 1.57 }); }
    (tall ? [[3.2, 1.55, .7, .75, 1], [2.35, 1.85, -.1, .6, 0], [-3.3, 5.2, -6, 1.05, 0], [-1.6, 5.4, -6.6, 1.2, 3], [3.4, 5.2, -6, 1.2, 1], [.25, 5.4, -6.4, .9, 2], [-3.75, 0, 1.2, .7, 2]] : [[10, 2.7, -.4, .95, 0], [9.2, 2.4, -1, .7, 2], [-9.6, 0, -1.9, 1.5, 0], [-7.7, .3, -3.4, 1.7, 3], [-5.4, .7, -4.2, 1.5, 1], [-1.9, .7, -4, 1.6, 2], [1.7, .7, -4.2, 1.7, 0], [5.2, .5, -3.5, 1.6, 3], [7.6, .4, -3, 1.4, 1], [-9.4, 0, 1.9, .8, 1]]).forEach(function (t) { tree(b, t[0], t[1], t[2], t[3], t[4]); });
    (tall ? [[-2.5, 5.9, -7.6, 1.1, '#e8c79a', '#b5473a'], [1.7, 5.9, -7.6, 1.2, '#b9d0dc', '#5b6c94']] : [[-3.7, 1.1, -6, 1.5, '#e8c79a', '#b5473a'], [.2, 1.1, -6.2, 1.4, '#b9d0dc', '#5b6c94'], [3.6, 1.1, -5.8, 1.5, '#edb6a0', '#4f7d5b'], [-7.4, 1, -6.4, 1.5, '#d9d2ea', '#8a4c5b']]).forEach(function (q) { house.apply(null, [b].concat(q)); });
    (tall ? [[-3.62, 2.5, -1.15], [.1, 0, 1.05], [3.62, 5, -3.2], [-3.6, 5, -5.2], [.4, 5.1, -5.6]] : [[-8.75, 0, .95], [-5.1, 0, -1.4], [-1.7, 0, -1.4], [1.7, 0, -1.4], [5.1, 0, -1.4], [-6.2, .9, -5], [2, .9, -5], [6.4, .9, -5]]).forEach(function (q) { post(b, q[0], q[1], q[2]); });
    // the moon is a desk lamp
    var te = .8, dy = -Math.cos(te), dz = Math.sin(te); b.stuff = 1; b.can(m[0], m[1], m[2], .42, 1.2, 1.1, '#2fa79b', { rx: -te, n: 36, open: 1 }); b.can(m[0], m[1] - dy * .75, m[2] - dz * .75, .3, .42, .5, '#2fa79b', { rx: -te, n: 24 }); b.ring(m[0], m[1] + dy * .55, m[2] + dz * .55, 1.2, .07, '#d9efe9', { rx: 1.5708 - te, n: 40 });
    b.stuff = 6; b.add(new T.CircleGeometry(1.16, 40), m[0], m[1] + dy * .56, m[2] + dz * .56, '#fff0c4', { rx: 1.5708 - te, glow: 4 }); b.stuff = 1; b.tube([[m[0] - .1, m[1] + .8, m[2] - .7], [m[0] - 1.4, m[1] + 1.1, m[2] - .9], [m[0] - 3.6, m[1] - 1.8, m[2] - 1]], .13, '#2fa79b'); b.ball(m[0] - .1, m[1] + .85, m[2] - .7, .28, .28, .28, BRASS);
    // coffee mug and screwdriver, as big as houses
    b.stuff = 1; b.can(g[0], g[1] + 2.6, g[2], 2.15, 1.95, 5.2, '#e6483b', { n: 40 }); b.ring(g[0], g[1] + 5.2, g[2], 2.12, .1, '#fff4e0', { rx: 1.5708 }); b.can(g[0], g[1] + 1.4, g[2], 2.14, 2.1, .5, '#fff4e0', { n: 40 }); b.can(g[0], g[1] + 2.2, g[2], 2.17, 2.14, .25, '#fff4e0', { n: 40 }); b.ring(g[0] - 2.2, g[1] + 2.8, g[2] + .3, 1.15, .28, '#e6483b', { sy: 1.25 });
    var s = tall ? [-.35, 8.75, -9.5, .55] : [-2.6, 4.9, -8.5, .95]; b.can(s[0], s[1], s[2], .5 * s[3], .5 * s[3], 3 * s[3], '#ffb52e', { rz: 1.25, n: 10 }); b.can(s[0] + 1.9 * s[3] * .95, s[1] - 1.9 * s[3] * .315, s[2], .3 * s[3], .5 * s[3], .9 * s[3], '#d8402f', { rz: 1.25, n: 10 }); b.can(s[0] + 4 * s[3] * .95, s[1] - 4 * s[3] * .315, s[2], .13 * s[3], .13 * s[3], 3.8 * s[3], '#dfe5ee', { rz: 1.25, n: 10 });
    b.stuff = 6; b.add(new T.PlaneGeometry(80, 50), 0, 10, -17, '#35538c', { glow: .16 });
    for (i = 0; i < 26; i++) { var fx = -14 + i * 1.12, fy = (tall ? 11.6 : 5.9) - .9 * Math.abs(Math.sin(i * .36 + .3)); b.ball(fx, fy, -14, .11, .15, .11, ['#ffcf6a', '#ff8d6a', '#8fe0ff', '#c6f08a'][i % 4], { lo: 1, glow: 8 }); }   // a string of lamps on the wall
  }
  function build(tall, mat) { var P = tall ? PLAN.tall : PLAN.wide, b = new K.Kit(); ground(b, P, tall); train(b, P); hobby(b, P, tall); var m = new T.Mesh(b.geo(), mat); m.castShadow = m.receiveShadow = true; return { m: m, P: P }; }
  function lights(S, P, still, size) {   // the lamp from the upper left front, cool room, a blue edge from behind; the small lamps only light the still set
    var mid = P === PLAN.tall ? [0, 3, -2] : [0, 1, 0]; S.add(new T.HemisphereLight('#a9c0ff', '#6a5a55', still ? .62 : 1.5));
    var k = new T.SpotLight('#fff0d2', still ? 1.9 : 3.6, 0, .52, .7, 0); k.position.set(mid[0] - 9, mid[1] + 15, mid[2] + 18); k.target.position.fromArray(mid); k.castShadow = true; k.shadow.mapSize.set(size, size); k.shadow.camera.near = 10; k.shadow.camera.far = 45; k.shadow.bias = -.0008; k.shadow.normalBias = .03; k.shadow.radius = 4; S.add(k, k.target);
    var r = new T.DirectionalLight('#7fb0ff', still ? 1 : 1.8); r.position.set(5, 7, -9); S.add(r);
    if (still) P.C.forEach(function (c, i) { var p = new T.PointLight('#ffb45e', 5, 4.2, 1.6); p.position.set(c[0] + (i ? 0 : .7), c[1] + 1.6, c[2] + .35); S.add(p); });
  }
  return { PLAN: PLAN, L: L, FLOOR: FLOOR, ROOF: ROOF, place: place, build: build, lights: lights };
})(CK, CC);

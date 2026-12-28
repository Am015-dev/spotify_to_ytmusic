/* Rumpus Cup look, part 3: the little film set (global RCS): lake of rolled clay, raft, trees, back wall, lamp light. The village pond on cup day, made on a
   kitchen table: jetties of lolly sticks, a biscuit for a scoreboard, the cup on a cotton reel, broccoli between the trees, paper flags, buttons among the stones, a slice of lemon for a sun.
   tall = phone (my side in front, the rival's at the back), otherwise wide (mine left, the rival's right). */
var RCS = (function (RC) { 'use strict';
  var T = RC.T, WOOD = ['#b9783f', '#c98a4b', '#a96a35', '#d29a5c'], DARK = '#7a4722';
  var PLAN = {
    tall: { lake: [4.7, 6.6], my: [-.35, 4.0], his: [.5, -3.9], sum: [-2.5, -.6], board: [-1.85, -6.9, .75], dir: [0, .66, 1], splash: [[-2.2, 1.35], [2.05, -1.75]], wall: -11, in: [[-1, 9.4], [1.6, -8.6]] },
    wide: { lake: [10.2, 3.7], my: [-5.15, .1], his: [5.15, -.4], sum: [-2.25, 1.75], board: [0, -4.9, .5], dir: [0, .46, 1], splash: [[-2.35, 1.95], [2.35, 1.75]], wall: -9.5, in: [[-5.6, 6.6], [6.4, -6.2]] }
  };
  var STICK = ['#cf9c62', '#c18a4e', '#d8a970', '#b97f44'], TEAM = ['#d8321f', '#f7a90f', '#2fc3a4', '#d9d0f2', '#f7859c', '#fbeed0'];
  function plank(b, x, y, z, w, d, i) { b.ball(x, y, z, w / 2, .1, d / 2, WOOD[i % 4], { sq: .35, d: 4, dents: 3, rough: .03, rot: [0, (b.R() - .5) * .07, (b.R() - .5) * .03] }); }
  function jetty(b, X, Z, side) {   // side -1: mine, the bench at the left end; 1: the rival's, mirrored
    for (var i = 0; i < 9; i++) {   // lolly sticks, two of them licked
      var lx = X - 2.36 + i * .59, sw = (b.R() - .5) * .07, e = (b.R() - .5) * .12, y0 = .1 + b.R() * .02; b.roll([[lx - sw, y0, Z - .97 + e], [lx, y0, Z], [lx + sw, y0, Z + .97 + e]], .272, STICK[(i * 3 + (side > 0 ? 1 : 0)) % 4], { flat: .34, n: 18, m: 12, rough: .012 });
      if (i === (side > 0 ? 2 : 6) || i === (side > 0 ? 7 : 1)) b.roll([[lx - sw, y0 + .004, Z - .975 + e], [lx, y0 + .004, Z - .3 + e]], [.276, .25], i > 4 ? '#d9786a' : '#c98f4a', { flat: .345, n: 12, m: 12, rough: .02 });
    }
    [-2.3, 0, 2.3].forEach(function (x) { [-.85, .85].forEach(function (z) { b.roll([[X + x, -.7, Z + z], [X + x + .02, 0, Z + z], [X + x - .02, z < 0 ? .5 : .2, Z + z]], .13, DARK); }); });
    var col = side < 0 ? '#f6e6bd' : '#6b3a78', bx = X + side * 1.2, log = function (y, z, w, x) { b.roll([[x - w, y + .02, z], [x, y, z], [x + w, y + .02, z]], .17, col, { n: 16, m: 9, flat: .75 }); };   // two steps, three places on each
    log(.86, Z - .5, 1.45, bx); log(.88, Z - .74, 1.45, bx); log(.4, Z + .36, 1.45, bx - side * .25); log(.42, Z + .13, 1.45, bx - side * .25);
    [-1, 1].forEach(function (s) { b.roll([[bx + s * 1.15, .15, Z - .6], [bx + s * 1.15, .84, Z - .6]], .13, DARK); b.roll([[bx - side * .25 + s * 1.15, .1, Z + .26], [bx - side * .25 + s * 1.15, .38, Z + .26]], .13, DARK); });
  }
  function tree(b, x, z, k, kind) {   // no two alike: 0 broccoli, 1 a fir of pressed plates, 2 a poplar rolled from one long strip, 3 an apple tree of thumb dabs
    var R = b.R, lean = (R() - .5) * .3, i, a, n;
    if (kind === 0) {
      b.roll([[x, -.1, z], [x + lean * .3, .6 * k, z], [x + lean, 1.15 * k, z]], [.27 * k, .2 * k], '#a9c46a', { m: 9 }); for (i = 0; i < 5; i++) { a = i * 1.257 + R(); b.roll([[x + lean * .4, .7 * k, z], [x + lean + Math.cos(a) * .35 * k, 1.1 * k, z + Math.sin(a) * .3 * k], [x + lean + Math.cos(a) * .5 * k, 1.4 * k, z + Math.sin(a) * .4 * k]], [.13 * k, .1 * k], '#98b85c', { m: 6 }); }
      for (i = 0; i < 26; i++) { a = i * 2.4; var h = 1 - i / 26, q = Math.sqrt(1 - h * h) * (.72 + R() * .14), s = (.17 + R() * .13) * k; b.ball(x + lean + Math.cos(a) * q * k, (1.42 + h * .62 + R() * .1) * k, z + Math.sin(a) * q * k, s, s * .85, s, ['#4f7d34', '#5d8f3a', '#456f31', '#6a9c44'][i % 4], { d: 3, dents: 2, rough: .045 * k }); }
    } else if (kind === 1) {
      n = 3 + (R() * 3 | 0); b.roll([[x, -.1, z], [x + lean * .3, .8 * k, z]], [.16 * k, .13 * k], '#8a4f2a'); for (i = 0; i < n; i++) { var w = (.86 - i * .66 / n) * k * (.9 + R() * .2), y = (.68 + i * 1.75 / n) * k; b.ball(x + lean * y * .35 + (R() - .5) * .12, y, z, w, .24 * k + R() * .06, w * .95, ['#2c7040', '#37824a', '#2a6a45', '#44935a'][(i + n) % 4], { d: 4, dents: 6, rot: [(R() - .5) * .2, 0, (R() - .5) * .26] }); } b.ball(x + lean * .9 * k, 2.55 * k, z, .13 * k, .3 * k, .13 * k, '#44935a', { d: 3 });
    } else if (kind === 2) {
      var P = [], tall = 2.7 * k; for (i = 0; i <= 26; i++) { a = i * .95; var t = i / 26, rr = Math.sin(Math.min(1, t * 1.5 + .18) * 1.5708) * (1 - t) * .5 * k + .03; P.push([x + Math.cos(a) * rr + lean * t, .5 * k + t * tall, z + Math.sin(a) * rr]); } b.roll([[x, -.1, z], [x, .8 * k, z]], .11 * k, '#8a4f2a'); b.roll(P, [.23 * k, .1 * k], ['#7c9a3c', '#8fae48'], { n: 90, m: 7, rough: .03 }); b.ball(x + lean * .4, .5 * k + tall * .36, z, .4 * k, tall * .34, .4 * k, '#6d8b34', { d: 4 });
    } else {
      b.roll([[x, -.1, z], [x + lean * .4, .6 * k, z], [x + lean, 1.2 * k, z]], [.19 * k, .12 * k], '#7d4526'); b.roll([[x + lean * .5, .7 * k, z], [x + .5 * k, 1.3 * k, z + .1]], [.1 * k, .07 * k], '#7d4526');
      for (i = 0; i < 8; i++) { a = i * 2.2 + R(); q = (i ? .28 + R() * .3 : 0) * k; s = (.36 + R() * .2) * k; b.ball(x + lean + Math.cos(a) * q * 1.3, (1.5 + (i % 3 - 1) * .3 + R() * .2) * k, z + Math.sin(a) * q * .8, s * 1.1, s * .8, s, ['#7fae3c', '#94bf4b', '#6f9d38'][i % 3], { d: 5, dents: 7, rot: [R(), R(), R()] }); }
      for (i = 0; i < 5; i++) { a = .6 + i * .52; b.ball(x + lean + Math.cos(a) * .62 * k, (1.2 + (i % 3) * .3) * k, z + (.35 + Math.sin(a) * .2) * k, .085, .085, .085, '#d8452e', { d: 2 }); }
    }
  }
  function flags(b, p, n, no) {   // bunting: a string, and paper cut with blunt scissors
    b.roll(p, .022, '#efe2c4', { n: n * 3, m: 5, rough: .004 }); var c = new T.CatmullRomCurve3(p.map(function (q) { return new T.Vector3(q[0], q[1], q[2]); }));
    for (var i = 0; i < n; i++) { var q = c.getPointAt((i + .5) / n), w = .17 + b.R() * .03, h = .4 + b.R() * .06, t = (b.R() - .5) * .16, o = (b.R() - .5) * .18, A = [-w, .02, 0, w, .02 + t * .2, 0, w * .5 + t * .5, -h * .5, o * .6, -w * .5 + t * .5, -h * .5, o * .5, t, -h, o]; A = A.concat(A.map(function (v, j) { return j % 3 === 2 ? v - .02 : v; })).map(function (v, j) { return v + [q.x, q.y, q.z][j % 3]; }); b.add(A, [0, 3, 2, 0, 2, 1, 3, 4, 2, 5, 7, 8, 5, 6, 7, 8, 7, 9], TEAM[(i + no) % 6], 0); }
  }
  function house(b, x, z, k, wall, roof) {   // a matchbox with a folded roof; somebody is at home
    b.ball(x, .62 * k, z, .62 * k, .66 * k, .5 * k, wall, { sq: .22, d: 6, dents: 4 }); [-1, 1].forEach(function (s) { b.ball(x + s * .36 * k, 1.44 * k, z, .56 * k, .07 * k, .66 * k, roof, { sq: .3, d: 6, dents: 3, rot: [0, 0, -s * .78] }); }); b.ball(x + .34 * k, 1.75 * k, z - .1, .1 * k, .26 * k, .1 * k, '#b5654a', { sq: .4, d: 3 });
    b.ball(x - .2 * k, .82 * k, z + .5 * k, .16 * k, .18 * k, .05, '#ffe08a', { sq: .3, d: 3, dents: 0 }); b.ball(x + .22 * k, .42 * k, z + .5 * k, .14 * k, .32 * k, .05, '#7a4722', { sq: .3, d: 3 });
  }
  function cup(b, x, y, z, k) {   // the prize: gold clay on a reel of red thread
    b.roll([[x, y, z], [x, y + .5 * k, z], [x, y + .92 * k, z]], .3 * k, '#c8372b', { m: 14, n: 10, rough: .01 }); for (var i = 0; i < 7; i++) { var Q = [], h = y + (.2 + i * .088) * k; for (var j = 0; j < 9; j++) Q.push([x + Math.cos(j * .698) * .33 * k, h + j * .008, z + Math.sin(j * .698) * .33 * k]); b.roll(Q, .05 * k, i % 3 ? '#cf3d30' : '#b32d24', { closed: true, n: 20, m: 6, rough: .008 }); }
    [.08, .94].forEach(function (h) { b.ball(x, y + h * k, z, .47 * k, .09 * k, .47 * k, '#e2ba80', { sq: .45, d: 7, dents: 2 }); });
    var g = '#eeb42c', Y = y + 1.02 * k; b.ball(x, Y + .05 * k, z, .25 * k, .07 * k, .25 * k, g, { d: 4 }); b.roll([[x, Y, z], [x, Y + .32 * k, z]], .075 * k, g); b.ball(x, Y + .66 * k, z, .33 * k, .4 * k, .33 * k, g, { d: 6, dents: 5 }); b.ball(x, Y + .98 * k, z, .36 * k, .075 * k, .36 * k, '#ffd050', { d: 5 }); b.ball(x, Y + 1.03 * k, z, .27 * k, .05 * k, .27 * k, '#7d5413', { d: 4 });
    [-1, 1].forEach(function (s) { b.roll([[x + s * .28 * k, Y + .88 * k, z], [x + s * .58 * k, Y + .82 * k, z], [x + s * .52 * k, Y + .5 * k, z], [x + s * .24 * k, Y + .46 * k, z]], .055 * k, g, { n: 12 }); });
  }
  function build(tall, mat, wave) {
    var P = tall ? PLAN.tall : PLAN.wide, g = new T.Group(), b = new RC.Lump(77), w = new RC.Lump(5), rx = P.lake[0], rz = P.lake[1], R = RC.rand(12), i, j;
    // water: snakes of blue clay, laid side by side
    var BL = ['#2c74c4', '#3585d3', '#2768b4', '#4397dd', '#2f7ccb'];
    for (i = 0, j = -rz - .5; j < rz + .6; j += .37, i++) { var pts = [], q; for (q = -rx - .8; q <= rx + .8; q += .55) pts.push([q, -.33 + .05 * Math.sin(q * 1.9 + i * 2.1), j + .1 * Math.sin(q * 1.25 + i * .7) + .06 * Math.sin(q * 2.7 + i)]); w.roll(pts, .24, R() < .12 ? '#8fcdf0' : BL[(i * 3 + (R() * 2 | 0)) % 5], { n: Math.round(pts.length * 1.5), m: 6, rough: .05, row: i + 1 }); }
    g.water = w.mesh(wave, 1); g.water.castShadow = false; g.add(g.water);
    // ground: one pressed slab with a hole for the lake, thick soft rim
    var N = 80, M = 20, Q = [], I = [], S = Math.sign, pw = function (v) { return S(v) * Math.pow(Math.abs(v), .62); };
    for (i = 0; i <= M; i++) for (j = 0; j < N; j++) { var a = j / N * 6.2832, t = i / M, o = t < .3 ? t / .3 * .5 : .5 + Math.pow((t - .3) / .7, 1.7) * 12, x = pw(Math.cos(a)), z = pw(Math.sin(a)), wob = 1 + .035 * RC.noise(x * 2.4 + 5, z * 2.4, 1); Q.push(x * (rx * wob + o), t < .3 ? -.55 + .72 * Math.sin(t / .3 * 1.5708) : .17 + .1 * RC.noise(x * (rx + o) * .7, z * (rz + o) * .7, 3) + Math.max(0, o - 3) * .02, z * (rz * wob + o)); if (i < M) { var j1 = (j + 1) % N; I.push(i * N + j, i * N + j1, (i + 1) * N + j, i * N + j1, (i + 1) * N + j1, (i + 1) * N + j); } }
    b.add(Q, I, ['#8dbb4a', '#7fae43'], .05);
    for (i = 0; i < 26; i++) { var an = i / 26 * 6.283 + R() * .15, ex = pw(Math.cos(an)) * (rx + .25), ez = pw(Math.sin(an)) * (rz + .25), s = .13 + R() * .16; if (i % 6 === 4) { var tip = .5 + R() * .3, bc = ['#d8321f', '#3f7fd0', '#fbeed0', '#6b3a78'][i / 6 | 0]; b.ball(ex, .2, ez, .27, .27, .065, bc, { d: 6, dents: 0, rot: [-tip, 0, 0], rough: .008 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (h) { b.ball(ex + h[0] * .07, .2 + h[1] * .07 * Math.cos(tip) + .062 * Math.sin(tip), ez + .062 * Math.cos(tip) - h[1] * .07 * Math.sin(tip), .032, .032, .02, '#2b1d1a', { d: 2, rough: 0 }); }); }   // a button
      else b.ball(ex, .14, ez, s * 1.3, s * .8, s, ['#c9b79a', '#a99c8d', '#dccbb0'][i % 3], { d: 3, dents: 2 }); }
    // reeds and flowers
    for (i = 0; i < 9; i++) { var rx1 = (R() < .5 ? -1 : 1) * (rx - .1 + R() * .2), rz1 = (R() - .6) * rz * 1.5; for (j = 0; j < 3; j++) { var xx = rx1 + j * .13, h = .7 + R() * .5; b.roll([[xx, -.2, rz1 + j * .1], [xx + .03, h * .6, rz1 + j * .1], [xx + .08 * (j - 1), h, rz1 + j * .1]], [.05, .035], '#4b8a3a', { m: 5 }); b.roll([[xx + .08 * (j - 1), h, rz1 + j * .1], [xx + .1 * (j - 1), h + .28, rz1 + j * .1]], .075, '#7a4722', { m: 6 }); } }
    // raft: seven logs, two ropes
    for (i = 0; i < 7; i++) { var lz = -1.14 + i * .38; b.roll([[-1.72 + R() * .14, .02, lz], [0, .05, lz + .02], [1.72 - R() * .14, .02, lz]], .2, WOOD[(i * 3) % 4], { n: 16, m: 9, rough: .05 }); [-1, 1].forEach(function (s) { b.ball(s * 1.7, .02, lz, .05, .13, .13, '#ecc48c', { rough: .01, d: 2 }); }); }
    [-1.2, 1.2].forEach(function (x) { b.roll([[x, .02, -1.42], [x + .03, .25, -1.1], [x, .26, 0], [x - .03, .25, 1.1], [x, .02, 1.42]], .06, '#efd9a5', { n: 26 }); });
    jetty(b, P.my[0], P.my[1], -1); jetty(b, P.his[0], P.his[1], 1);
    // trees, hills, back wall with a sun and clouds
    (tall ? [[-4.6, -8.2, 1.25, 1], [3.5, -7.7, .95, 0], [4.9, -9.2, 1.35, 2], [-3.1, -9.4, 1.4, 3], [5.6, -4, 1, 3], [-5.7, -3.4, 1.1, 1], [5.7, 3, .9, 1]]
      : [[-9.4, -5.3, 1.25, 1], [-7.3, -6, 1.05, 3], [-4.5, -5.7, 1.15, 0], [-3.1, -7, .95, 2], [5.1, -6, 1.15, 3], [8.6, -5.7, 1.2, 1], [10.4, -4.9, 1.2, 0], [-11.8, -3.5, 1.2, 3], [12, -1.5, 1, 1], [6.5, -7.2, 1.05, 2]]).forEach(function (p) { tree(b, p[0], p[1], p[2], p[3]); });
    if (tall) { house(b, 1.25, -9.4, 1.15, '#f0d9b4', '#b8503a'); cup(b, 1.35, .15, -6.6, .82); flags(b, [[-.2, 2.95, -7], [1.5, 2.45, -7.1], [3.4, 2.75, -7.3], [5.2, 3.4, -7.6]], 11, 0); }
    else { house(b, -5.9, -7.3, 1.15, '#f0d9b4', '#b8503a'); house(b, 7.3, -7.4, 1.05, '#d8e0d0', '#7a5a86'); cup(b, 2.95, .15, -4.75, .84); flags(b, [[1.45, 2.75, -5], [4, 2.35, -5.3], [6.6, 2.4, -5.6], [9.6, 3, -5.7]], 15, 0); flags(b, [[-9.3, 3.05, -5.4], [-6.6, 2.4, -5.5], [-4, 2.3, -5.3], [-1.45, 2.75, -5]], 14, 3); }
    [[-7, -1.2, 5], [0, -1.6, 6.5], [8, -1.1, 5]].forEach(function (h, i) { b.ball(h[0], h[1], P.wall + 1.2, h[2], 3.4, 1.3, ['#5f9f56', '#74ad55', '#549250'][i], { d: 8, dents: 6 }); });
    var W = [], WI = [], nx = 40, ny = 16; for (i = 0; i <= ny; i++) for (j = 0; j <= nx; j++) { W.push(-20 + j, -1 + i * .75, P.wall + .1 * RC.noise(j * .5, i * .5, 2)); if (i < ny && j < nx) { var c = i * (nx + 1) + j; WI.push(c, c + 1, c + nx + 1, c + 1, c + nx + 2, c + nx + 1); } }
    b.add(W, WI, ['#f3a66b', '#f0b27c'], .12); var ux = tall ? 2.6 : 3.4, uy = tall ? 5 : 3.55, uz = P.wall + .3; b.ball(ux, uy, uz, .98, .98, .2, '#f4c22e', { d: 9 }); b.ball(ux, uy, uz + .1, .87, .87, .14, '#fff3cf', { d: 8, dents: 1 }); for (i = 0; i < 9; i++) { a = i * .698 + .2; b.ball(ux + Math.cos(a) * .47, uy + Math.sin(a) * .47, uz + .2, .32, .125, .07, '#ffdc55', { d: 4, dents: 0, rot: [0, 0, a] }); }   // half past lemon
    (tall ? [[-2.6, 5.2], [3.8, 3.7]] : [[-8.5, 4.3], [-1.5, 4.9], [9, 4.2]]).forEach(function (c) { [[-.8, 0, .5], [0, .22, .7], [.8, 0, .55], [.2, -.15, .5]].forEach(function (p) { b.ball(c[0] + p[0], c[1] + p[1], P.wall + .4, p[2], p[2] * .75, .3, '#fff0dc', { d: 4, dents: 3 }); }); });
    // scoreboard: posts, slab, two side marks
    var bx = P.board[0], bz = P.board[1], up = P.board[2]; [-1, 1].forEach(function (s) { b.roll([[bx + s * 1.1, 0, bz - .1], [bx + s * 1.1, 1, bz - .1], [bx + s * 1.08, 2.5 + up, bz - .1]], .13, DARK); });
    b.ball(bx, 1.75 + up, bz - .02, 1.66, .9, .13, ['#d79a4e', '#c98a40'], { sq: .3, d: 11, dents: 4 }); for (i = 0; i < 30; i++) { a = i / 30 * 6.283; var bu = Math.cos(a), bv = Math.sin(a), f = Math.pow(Math.pow(Math.abs(bu), 6) + Math.pow(Math.abs(bv), 6), -1 / 6); b.ball(bx + bu * f * 1.62, 1.75 + up + bv * f * .86, bz, .13, .13, .11, i % 4 ? '#cf9147' : '#bf7f38', { d: 3, dents: 0, rough: .02 }); }   // a butter biscuit with a chocolate middle
    b.ball(bx, 1.75 + up, bz + .07, 1.44, .7, .1, '#3d261e', { sq: .3, d: 9, dents: 5 });
    b.ball(bx, 1.88 + up, bz + .2, .07, .07, .05, '#fbeed0'); b.ball(bx, 1.58 + up, bz + .2, .07, .07, .05, '#fbeed0'); b.ball(bx - 1.17, 1.75 + up, bz + .17, .15, .15, .06, '#f6e6bd'); b.ball(bx + 1.17, 1.75 + up, bz + .17, .15, .15, .06, '#8a4c9b');
    if (!tall) {   // what the modeller left lying in front: a wooden tool, spare clay
      b.roll([[-6.6, .3, 5.0], [-5.6, .33, 4.7], [-4.5, .3, 4.5]], [.09, .13], '#d9a566', { n: 14 }); b.ball(-6.75, .3, 5.05, .3, .05, .13, '#ecc48c', { rot: [0, .28, 0], d: 4 });
      [[5.0, 4.7, .34, '#d8321f'], [5.62, 4.95, .27, '#f7a90f'], [5.55, 4.4, .22, '#2fc3a4'], [-7.4, 4.5, .3, '#f7859c']].forEach(function (p) { b.ball(p[0], .2 + p[2] * .8, p[1], p[2], p[2] * .9, p[2], p[3], { d: 5, dents: 4 }); });
      b.roll([[6.2, .27, 4.9], [6.7, .27, 4.55], [7.2, .27, 4.9], [7.7, .27, 4.6]], .11, '#4397dd', { n: 16 });
    }
    g.solid = b.mesh(mat); g.add(g.solid); g.plan = P; g.tall = tall; return g;
  }
  function lights(scene, tall, big) {
    // a lamp on an arm at the upper left, a dark room, and a window far behind: warm where the lamp looks, cool where it does not. The lake throws its blue and green back from below
    scene.background = new T.Color('#5a3a34'); var h = new T.HemisphereLight('#9fb6e6', '#5d8f94', .85); scene.add(h);
    var k = new T.SpotLight('#ffd29a', 7.6, 0, tall ? .56 : .6, 1, 0); k.position.set(-8.5, 14.5, 9.5); k.target.position.set(tall ? .2 : 0, 0, tall ? .4 : -.2); k.castShadow = true; k.shadow.mapSize.set(big, big); k.shadow.camera.near = 6; k.shadow.camera.far = 40; k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 4; scene.add(k, k.target);
    var r = new T.DirectionalLight('#8fb8ff', 1.5); r.position.set(6, 5, -9); scene.add(r); return k;
  }
  /* a crown of clay for the splash, five shapes swapped as a modeller would do: k 0 a swelling, 1 the wall goes up, 2 the crown with its drops leaving, 3 it bends outwards and falls, 4 a ring that runs away */
  function crown(b, k) {
    var ring = function (R, y, w, c) { var P = []; for (var i = 0; i < 14; i++) { var a = i * .4488; P.push([Math.cos(a) * R * (1 + .05 * Math.sin(i * 2.3)), y, Math.sin(a) * R]); } b.roll(P, w, c, { closed: true, n: 32, m: 7, flat: .8 }); }, H = [.3, .85, 1.35, .8, 0][k], out = [.06, .1, .26, .5, 0][k], R0 = [.5, .58, .64, .74, 1.2][k], n = 11, i;
    if (k === 0) { b.ball(0, .02, 0, .62, .34, .62, '#4397dd', { d: 7, dents: 6 }); b.ball(.05, .2, 0, .36, .22, .36, '#8fcdf0', { d: 5, dents: 4 }); }
    ring(R0, .04, k === 4 ? .11 : .16, '#a9dbf4'); if (k > 2) ring(R0 * 1.42, 0, .08, '#8fcdf0'); if (k === 4) { ring(R0 * .55, 0, .08, '#6fb9ee'); return b; }
    var P = [], I = [], M = 66, N = 8, j, peak = function (t) { var v = t * n % 1, k0 = (Math.floor(t * n) * 7 % 5) / 4; return (.42 + .2 * k0) + (.38 + .2 * k0) * Math.pow(Math.sin(v * 3.1416), 1.6); }, at = function (t, u, d) { var h = H * peak(t), e = R0 + out * u * u * (1 + peak(t)) + d * (1 - u * .8), y = k === 3 ? h * (1.5 * u - .75 * u * u) : h * u; return [Math.cos(t * 6.283) * e, y - .04, Math.sin(t * 6.283) * e]; };   // a wall of clay water, thin at the top, torn into points
    for (i = 0; i <= 2 * N; i++) for (j = 0; j < M; j++) { var o = i <= N; P.push.apply(P, at(j / M, (o ? i : 2 * N - i) / N, o ? .1 : -.1)); if (i < 2 * N) { var j1 = (j + 1) % M; I.push(i * M + j, (i + 1) * M + j, i * M + j1, i * M + j1, (i + 1) * M + j, (i + 1) * M + j1); } }
    b.add(P, I, ['#4a9fe2', '#86c8ef'], .035);
    for (i = 0; i < n; i++) { var t = (i + .5) / n, q = at(t, 1, 0), c = Math.cos(t * 6.283), s = Math.sin(t * 6.283), w = .085 + .03 * (i % 3); b.ball(q[0] + c * .03, q[1] + .03, q[2] + s * .03, w, w * 1.15, w, '#cbeafa', { d: 2 });
      if (k > 1 && i % 2 === 0) { var g = k === 2 ? .22 : .5; b.ball(q[0] + c * g, q[1] + (k === 2 ? .3 + .14 * (i % 3) : .05), q[2] + s * g, .09, .13, .09, '#8fcdf0', { d: 3 }); b.ball(q[0] + c * (g + .13), q[1] + (k === 2 ? .52 : .24), q[2] + s * g, .045, .055, .045, '#cbeafa', { d: 2 }); } }
    return b;
  }
  /* crumbs that jump off where one lump hits another, three shapes */
  function crumbs(b, k) { for (var i = 0; i < 11; i++) { var a = i * .571 + .3, q = (.32 + .34 * k) * (.7 + .5 * (i * 3 % 4) / 3), z = .07 * (1 - k * .2) * (.7 + (i % 3) * .3); b.ball(Math.cos(a) * q, Math.sin(a) * q - .12 * k * k, .12 * Math.sin(i * 2.1), z, z * .8, z, ['#fbeed0', '#f7a90f', '#fff6df'][i % 3], { d: 2 }); if (k < 2 && i % 2) b.roll([[Math.cos(a) * q * .55, Math.sin(a) * q * .55, 0], [Math.cos(a) * q * .95, Math.sin(a) * q * .95, 0]], [.03, .055], '#fbeed0', { m: 5, n: 5, rough: .01 }); } return b; }
  function drips(b) { [[-.35, .75, .42], [.3, .95, .45], [.05, .5, .52], [-.15, 1.15, .46], [.42, .45, .35]].forEach(function (p) { b.ball(p[0], p[1], p[2], .07, .12, .06, '#6fb9ee', { d: 3 }); b.ball(p[0], p[1] + .13, p[2] - .01, .03, .07, .03, '#6fb9ee', { d: 2 }); }); [[-.4, .06, .3, .3], [.1, .05, .5, .38], [.5, .05, .25, .22]].forEach(function (p) { b.ball(p[0], p[1], p[2], p[3], .04, p[3] * .6, '#4397dd', { d: 4 }); }); return b; }
  /* the loose things of the knocks, made when a knock first needs them */
  var LOOSE = {
    toast: function (b) { b.ball(0, 0, 0, .34, .3, .06, '#8a4a1c', { sq: .5 }); b.ball(0, 0, .03, .27, .23, .06, '#e9b768', { sq: .5 }); },
    tea: function (b) { b.roll([[0, 0, 0], [.17, .07, 0], [.34, -.2, .01], [.42, -.85, 0]], [.14, .2], ['#8a4517', '#b5662a'], { n: 14 }); b.ball(.2, .2, .02, .07, .08, .06, '#c47a35'); b.ball(.6, -.6, .06, .07, .09, .06, '#a55a22'); },
    puddle: function (b) { b.ball(0, 0, 0, .8, .05, .5, ['#a55a22', '#c47a35'], { d: 6 }); b.ball(.7, 0, .3, .24, .04, .18, '#a55a22'); b.ball(-.6, 0, -.35, .2, .04, .16, '#c47a35'); },
    lips: function (b) { b.roll([[-.2, .05, 0], [-.08, .13, .02], [0, .08, .03], [.08, .13, .02], [.2, .05, 0]], .065, '#e8455f', { n: 14 }); b.roll([[-.2, .03, 0], [0, -.1, .03], [.2, .03, 0]], .07, '#c92f4c', { n: 12 }); },
    plunger: function (b) { b.ball(-.1, 0, 0, .19, .27, .27, '#c22f2a', { sq: .8 }); b.roll([[-.25, 0, 0], [-.6, .02, 0], [-1, 0, 0]], .055, '#a8692f'); }
  };
  return { LOOSE: LOOSE, build: build, lights: lights, crown: crown, crumbs: crumbs, drips: drips, PLAN: PLAN };
})(RC);

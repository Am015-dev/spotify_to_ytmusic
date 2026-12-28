/* Rumpus Cup look, part 3: the little film set (global RCS): lake of rolled clay, raft, two jetties with benches, trees, scoreboard, back wall, lamp light.
   tall = phone (my side in front, the rival's at the back), otherwise wide (mine left, the rival's right). */
var RCS = (function (RC) { 'use strict';
  var T = RC.T, WOOD = ['#b9783f', '#c98a4b', '#a96a35', '#d29a5c'], DARK = '#7a4722';
  var PLAN = {
    tall: { lake: [4.7, 6.6], my: [-.35, 4.0], his: [.5, -3.9], sum: [-2.5, -.6], board: [-1.85, -6.9, .75], dir: [0, .66, 1], splash: [[-2.2, 1.35], [2.05, -1.75]], wall: -11, in: [[-1, 9.4], [1.6, -8.6]] },
    wide: { lake: [10.2, 3.7], my: [-5.15, .1], his: [5.15, -.4], sum: [-2.25, 1.75], board: [0, -4.9, .5], dir: [0, .46, 1], splash: [[-2.35, 1.95], [2.35, 1.75]], wall: -9.5, in: [[-5.6, 6.6], [6.4, -6.2]] }
  };
  function plank(b, x, y, z, w, d, i) { b.ball(x, y, z, w / 2, .1, d / 2, WOOD[i % 4], { sq: .35, d: 4, dents: 3, rough: .03, rot: [0, (b.R() - .5) * .07, (b.R() - .5) * .03] }); }
  function jetty(b, X, Z, side) {   // side -1: mine, the bench at the left end; 1: the rival's, mirrored
    for (var i = 0; i < 9; i++) plank(b, X - 2.36 + i * .59, .1, Z, .57, 1.9, i * 3 + (side > 0 ? 1 : 0));
    [-2.3, 0, 2.3].forEach(function (x) { [-.85, .85].forEach(function (z) { b.roll([[X + x, -.7, Z + z], [X + x + .02, 0, Z + z], [X + x - .02, z < 0 ? .5 : .2, Z + z]], .13, DARK); }); });
    var col = side < 0 ? '#f6e6bd' : '#6b3a78', bx = X + side * 1.2, log = function (y, z, w, x) { b.roll([[x - w, y + .02, z], [x, y, z], [x + w, y + .02, z]], .17, col, { n: 16, m: 9, flat: .75 }); };   // two steps, three places on each
    log(.86, Z - .5, 1.45, bx); log(.88, Z - .74, 1.45, bx); log(.4, Z + .36, 1.45, bx - side * .25); log(.42, Z + .13, 1.45, bx - side * .25);
    [-1, 1].forEach(function (s) { b.roll([[bx + s * 1.15, .15, Z - .6], [bx + s * 1.15, .84, Z - .6]], .13, DARK); b.roll([[bx - side * .25 + s * 1.15, .1, Z + .26], [bx - side * .25 + s * 1.15, .38, Z + .26]], .13, DARK); });
  }
  function tree(b, x, z, k, kind) {
    b.roll([[x, -.1, z], [x + .04, .5 * k, z], [x, 1 * k, z]], [.17 * k, .12 * k], '#8a4f2a');
    if (kind) { for (var i = 0; i < 4; i++) b.ball(x + (b.R() - .5) * .1, (.75 + i * .5) * k, z, (.82 - i * .19) * k, .33 * k, (.82 - i * .19) * k, ['#2f7d43', '#3b9150', '#2f7d43', '#4aa55b'][i], { d: 4, dents: 5 }); }
    else [[0, 1.5, 0, .75], [-.45, 1.15, .15, .5], [.5, 1.2, .1, .48], [.12, 2, .05, .46]].forEach(function (p, i) { b.ball(x + p[0] * k, p[1] * k, z + p[2] * k, p[3] * k, p[3] * .9 * k, p[3] * k, ['#6fae3a', '#5b9c35', '#84bd45', '#7ab53f'][i], { d: 4, dents: 6 }); });
  }
  function build(tall, mat, wave) {
    var P = tall ? PLAN.tall : PLAN.wide, g = new T.Group(), b = new RC.Lump(77), w = new RC.Lump(5), rx = P.lake[0], rz = P.lake[1], R = RC.rand(12), i, j;
    // water: snakes of blue clay, laid side by side
    var BL = ['#2c74c4', '#3585d3', '#2768b4', '#4397dd', '#2f7ccb'];
    for (i = 0, j = -rz - .5; j < rz + .6; j += .37, i++) { var pts = [], q; for (q = -rx - .8; q <= rx + .8; q += .55) pts.push([q, -.33 + .05 * Math.sin(q * 1.9 + i * 2.1), j + .1 * Math.sin(q * 1.25 + i * .7) + .06 * Math.sin(q * 2.7 + i)]); w.roll(pts, .24, R() < .12 ? '#8fcdf0' : BL[(i * 3 + (R() * 2 | 0)) % 5], { n: Math.round(pts.length * 1.5), m: 6, rough: .05, row: i + 1 }); }
    g.water = w.mesh(wave); g.water.castShadow = false; g.add(g.water);
    // ground: one pressed slab with a hole for the lake, thick soft rim
    var N = 80, M = 20, Q = [], I = [], S = Math.sign, pw = function (v) { return S(v) * Math.pow(Math.abs(v), .62); };
    for (i = 0; i <= M; i++) for (j = 0; j < N; j++) { var a = j / N * 6.2832, t = i / M, o = t < .3 ? t / .3 * .5 : .5 + Math.pow((t - .3) / .7, 1.7) * 12, x = pw(Math.cos(a)), z = pw(Math.sin(a)), wob = 1 + .035 * RC.noise(x * 2.4 + 5, z * 2.4, 1); Q.push(x * (rx * wob + o), t < .3 ? -.55 + .72 * Math.sin(t / .3 * 1.5708) : .17 + .1 * RC.noise(x * (rx + o) * .7, z * (rz + o) * .7, 3) + Math.max(0, o - 3) * .02, z * (rz * wob + o)); if (i < M) { var j1 = (j + 1) % N; I.push(i * N + j, i * N + j1, (i + 1) * N + j, i * N + j1, (i + 1) * N + j1, (i + 1) * N + j); } }
    b.add(Q, I, ['#8dbb4a', '#7fae43'], .05);
    for (i = 0; i < 26; i++) { var an = i / 26 * 6.283 + R() * .15, ex = pw(Math.cos(an)) * (rx + .25), ez = pw(Math.sin(an)) * (rz + .25), s = .13 + R() * .16; b.ball(ex, .14, ez, s * 1.3, s * .8, s, ['#c9b79a', '#a99c8d', '#dccbb0'][i % 3], { d: 3, dents: 2 }); }
    // reeds and flowers
    for (i = 0; i < 9; i++) { var rx1 = (R() < .5 ? -1 : 1) * (rx - .1 + R() * .2), rz1 = (R() - .6) * rz * 1.5; for (j = 0; j < 3; j++) { var xx = rx1 + j * .13, h = .7 + R() * .5; b.roll([[xx, -.2, rz1 + j * .1], [xx + .03, h * .6, rz1 + j * .1], [xx + .08 * (j - 1), h, rz1 + j * .1]], [.05, .035], '#4b8a3a', { m: 5 }); b.roll([[xx + .08 * (j - 1), h, rz1 + j * .1], [xx + .1 * (j - 1), h + .28, rz1 + j * .1]], .075, '#7a4722', { m: 6 }); } }
    // raft: seven logs, two ropes
    for (i = 0; i < 7; i++) { var lz = -1.14 + i * .38; b.roll([[-1.72 + R() * .14, .02, lz], [0, .05, lz + .02], [1.72 - R() * .14, .02, lz]], .2, WOOD[(i * 3) % 4], { n: 16, m: 9, rough: .05 }); [-1, 1].forEach(function (s) { b.ball(s * 1.7, .02, lz, .05, .13, .13, '#ecc48c', { rough: .01, d: 2 }); }); }
    [-1.2, 1.2].forEach(function (x) { b.roll([[x, .02, -1.42], [x + .03, .25, -1.1], [x, .26, 0], [x - .03, .25, 1.1], [x, .02, 1.42]], .06, '#efd9a5', { n: 26 }); });
    jetty(b, P.my[0], P.my[1], -1); jetty(b, P.his[0], P.his[1], 1);
    // trees, hills, back wall with a sun and clouds
    (tall ? [[-4.6, -8.2, 1.25, 1], [3.1, -7.9, 1.1, 0], [5, -8.8, 1.45, 1], [.9, -9, 1.2, 1], [-3.1, -9.4, 1.4, 0], [5.6, -4, 1, 0], [-5.7, -3.4, 1.1, 1], [5.7, 3, .9, 1]]
      : [[-9.4, -5.3, 1.25, 1], [-7.3, -5.9, 1.1, 0], [-4.6, -5.6, 1.3, 1], [-3.1, -6.6, 1, 0], [3.1, -6.2, 1.2, 0], [4.9, -5.6, 1.05, 1], [8.1, -5.8, 1.3, 0], [10.6, -4.8, 1.35, 1], [-11.8, -3.5, 1.2, 0], [12, -1.5, 1, 1]]).forEach(function (p) { tree(b, p[0], p[1], p[2], p[3]); });
    [[-7, -1.2, 5], [0, -1.6, 6.5], [8, -1.1, 5]].forEach(function (h, i) { b.ball(h[0], h[1], P.wall + 1.2, h[2], 3.4, 1.3, ['#5f9f56', '#74ad55', '#549250'][i], { d: 8, dents: 6 }); });
    var W = [], WI = [], nx = 40, ny = 16; for (i = 0; i <= ny; i++) for (j = 0; j <= nx; j++) { W.push(-20 + j, -1 + i * .75, P.wall + .1 * RC.noise(j * .5, i * .5, 2)); if (i < ny && j < nx) { var c = i * (nx + 1) + j; WI.push(c, c + 1, c + nx + 1, c + 1, c + nx + 2, c + nx + 1); } }
    b.add(W, WI, ['#f3a66b', '#f0b27c'], .12); b.ball(tall ? 2.6 : 2.5, tall ? 5 : 2.75, P.wall + .3, .95, .95, .3, '#ffd95c', { d: 9 });
    (tall ? [[-2.6, 5.2], [3.8, 3.7]] : [[-8.5, 4.3], [-1.5, 4.9], [9, 4.2]]).forEach(function (c) { [[-.8, 0, .5], [0, .22, .7], [.8, 0, .55], [.2, -.15, .5]].forEach(function (p) { b.ball(c[0] + p[0], c[1] + p[1], P.wall + .4, p[2], p[2] * .75, .3, '#fff0dc', { d: 4, dents: 3 }); }); });
    // scoreboard: posts, slab, two side marks
    var bx = P.board[0], bz = P.board[1], up = P.board[2]; [-1, 1].forEach(function (s) { b.roll([[bx + s * 1.1, 0, bz - .1], [bx + s * 1.1, 1, bz - .1], [bx + s * 1.08, 2.5 + up, bz - .1]], .13, DARK); });
    b.ball(bx, 1.75 + up, bz, 1.5, .72, .16, '#33403f', { sq: .3, d: 9, dents: 6 }); b.roll([[bx - 1.5, 1 + up, bz + .06], [bx, .98 + up, bz + .1], [bx + 1.5, 1 + up, bz + .06]], .1, '#d29a5c', { n: 14 }); b.roll([[bx - 1.5, 2.48 + up, bz + .06], [bx, 2.52 + up, bz + .1], [bx + 1.5, 2.48 + up, bz + .06]], .1, '#d29a5c', { n: 14 });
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
  /* a crown of clay for the splash: three sizes are swapped, as a modeller would do */
  function crown(b, k) { var R = [], i, a, n = 11; for (i = 0; i < 14; i++) { a = i * .4488; R.push([Math.cos(a) * (.62 + k * .12), .04, Math.sin(a) * (.62 + k * .12)]); } b.roll(R, .15, '#8fcdf0', { closed: true, n: 30, m: 8 }); for (i = 0; i < n; i++) { a = i / n * 6.283; var h = (.5 + .3 * (i % 2)) * (.45 + k * .75), c = Math.cos(a), s = Math.sin(a), o = .6 + k * .1; b.roll([[c * o, 0, s * o], [c * (o + .16), h * .65, s * (o + .16)], [c * (o + .5), h, s * (o + .5)]], [.21, .1], i % 3 ? '#4397dd' : '#8fcdf0', { m: 7 }); if (k > .3) b.ball(c * (o + .66), h + .1 + k * .2 * (i % 3), s * (o + .66), .1, .12, .1, '#cbeafa', { d: 3 }); } return b; }
  function drips(b) { [[-.35, .75, .42], [.3, .95, .45], [.05, .5, .52], [-.15, 1.15, .46], [.42, .45, .35]].forEach(function (p) { b.ball(p[0], p[1], p[2], .07, .12, .06, '#6fb9ee', { d: 3 }); b.ball(p[0], p[1] + .13, p[2] - .01, .03, .07, .03, '#6fb9ee', { d: 2 }); }); [[-.4, .06, .3, .3], [.1, .05, .5, .38], [.5, .05, .25, .22]].forEach(function (p) { b.ball(p[0], p[1], p[2], p[3], .04, p[3] * .6, '#4397dd', { d: 4 }); }); return b; }
  /* the loose things of the knocks, made when a knock first needs them */
  var LOOSE = {
    toast: function (b) { b.ball(0, 0, 0, .34, .3, .06, '#8a4a1c', { sq: .5 }); b.ball(0, 0, .03, .27, .23, .06, '#e9b768', { sq: .5 }); },
    tea: function (b) { b.roll([[0, 0, 0], [.17, .07, 0], [.34, -.2, .01], [.42, -.85, 0]], [.14, .2], ['#8a4517', '#b5662a'], { n: 14 }); b.ball(.2, .2, .02, .07, .08, .06, '#c47a35'); b.ball(.6, -.6, .06, .07, .09, .06, '#a55a22'); },
    puddle: function (b) { b.ball(0, 0, 0, .8, .05, .5, ['#a55a22', '#c47a35'], { d: 6 }); b.ball(.7, 0, .3, .24, .04, .18, '#a55a22'); b.ball(-.6, 0, -.35, .2, .04, .16, '#c47a35'); },
    lips: function (b) { b.roll([[-.2, .05, 0], [-.08, .13, .02], [0, .08, .03], [.08, .13, .02], [.2, .05, 0]], .065, '#e8455f', { n: 14 }); b.roll([[-.2, .03, 0], [0, -.1, .03], [.2, .03, 0]], .07, '#c92f4c', { n: 12 }); },
    plunger: function (b) { b.ball(-.1, 0, 0, .19, .27, .27, '#c22f2a', { sq: .8 }); b.roll([[-.25, 0, 0], [-.6, .02, 0], [-1, 0, 0]], .055, '#a8692f'); }
  };
  return { LOOSE: LOOSE, build: build, lights: lights, crown: crown, drips: drips, PLAN: PLAN };
})(RC);

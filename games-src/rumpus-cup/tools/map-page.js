// Runs in the page of bake-map.js: the lakes seen from above, everything placed by picture points (orthographic, so they are linear in x and z).
function MAPBAKE(A) { 'use strict';
  var T = RC.T, U = A.U, W = A.w, H = A.h, DIR = new T.Vector3(0, 1, .6).normalize(), F = DIR.y, UP = DIR.z, WOOD = ['#b9783f', '#c98a4b', '#a96a35', '#d29a5c'], DARK = '#7a4722';
  var BL = ['#2c74c4', '#3585d3', '#2768b4', '#4397dd', '#2f7ccb'], TEAM = ['#d8321f', '#2fc3a4', '#f7a90f', '#8a4c9b', '#b9d532', '#2c74c4', '#f7859c'];
  var R = RC.rand(31), b = new RC.Lump(77), w = new RC.Lump(5), gr = new RC.Lump(8), great = A.lakes[4];
  function G(px, py) { return [(px - W / 2) / U, (py - H / 2) / (U * F)]; }   // picture point -> ground point
  function at(px, py, y) { var g = G(px, py); return [g[0], y || 0, g[1]]; }
  function inLake(x, y, m) { return A.lakes.some(function (l) { return Math.pow((x - l[0]) / (l[2] + m), 2) + Math.pow((y - l[1]) / (l[3] + m), 2) < 1; }); }
  function toRoad(x, y) { var d = 1e9; A.way.forEach(function (q) { d = Math.min(d, Math.hypot(q[0] - x, q[1] - y)); }); return d; }
  var kept = [];   // [x, y, r] in picture units: taken ground
  A.stops.forEach(function (s) { kept.push([s[0], s[1], 42]); }); A.signs.forEach(function (s) { kept.push([s[0], s[1] - 14, 48]); }); kept.push([A.boss[0], A.boss[1] - 30, 55]);
  function free(x, y, r) { return !inLake(x, y, r + 8) && toRoad(x, y) > A.road + r && !kept.some(function (k) { return Math.hypot(k[0] - x, k[1] - y) < k[2] + r; }); }

  // ground: one pressed slab with a margin
  var M = 160, step = 14, nx = Math.ceil((W + 2 * M) / step), ny = Math.ceil((H + 2 * M) / step), Q = [], I = [], i, j;
  for (i = 0; i <= ny; i++) for (j = 0; j <= nx; j++) { var g = G(-M + j * step, -M + i * step); Q.push(g[0], -.12 + .16 * RC.noise(g[0] * .55, g[1] * .55, 3) + .05 * RC.noise(g[0] * 1.6, g[1] * 1.6, 7), g[1]); if (i < ny && j < nx) { var c = i * (nx + 1) + j; I.push(c, c + nx + 1, c + 1, c + 1, c + nx + 1, c + nx + 2); } }
  gr.add(Q, I, '#8dbb4a', .02);
  var cA = new T.Color('#8dbb4a'), cB = new T.Color('#6f9f3c'), cW = new T.Color('#c9c25a'), C = new T.Color();
  for (i = 0; i < gr.p.length; i += 3) { var x = gr.p[i], z = gr.p[i + 2], px = x * U + W / 2, py = z * U * F + H / 2, d = Math.hypot((px - great[0]) / (great[2] * 2.1), (py - great[1]) / (great[3] * 2)), n = RC.noise(x * .8 + 4, z * .8, 1) + .5 * RC.noise(x * 2.3, z * 2.3, 9);
    C.copy(cA).lerp(cB, Math.max(0, Math.min(1, n * 1.3 + .2))).lerp(cW, Math.max(0, Math.min(1, (1.35 - d) * 1.6)) * .9); gr.c[i] = C.r; gr.c[i + 1] = C.g; gr.c[i + 2] = C.b; }

  // lakes: snakes of blue clay side by side, a sand rim, small stones
  A.lakes.forEach(function (l, n) {
    var c = G(l[0], l[1]), a = l[2] / U, e = l[3] / (U * F), j, q, i = 0;
    b.ball(c[0], -.08, c[1], a, .12, e, '#2768b4', { d: 14, dents: 0, rough: .01 });
    for (j = -e + .2; j < e - .1; j += .34, i++) { var half = a * Math.sqrt(Math.max(0, 1 - j * j / (e * e))) - .12, pts = [], m = Math.max(3, Math.ceil(half * 2 / .55)); if (half < .2) continue; for (q = 0; q <= m; q++) { var xx = -half + 2 * half * q / m; pts.push([c[0] + xx, .03 + .035 * Math.sin(xx * 1.9 + i * 2.1), c[1] + j + .09 * Math.sin(xx * 1.25 + i * .7) * Math.sin(q / m * 3.14) + .05 * Math.sin(xx * 2.7 + i) * Math.sin(q / m * 3.14)]); } w.roll(pts, .22, R() < .1 ? '#8fcdf0' : BL[(i * 3 + (R() * 2 | 0)) % 5], { n: m * 3, m: 7, rough: .04 }); }
    var rim = []; for (q = 0; q < 40; q++) { var an = q / 40 * 6.2832, o = 1 + .02 * RC.noise(q * .7, n * 5, 2); rim.push([c[0] + Math.cos(an) * (a + .03) * o, .1, c[1] + Math.sin(an) * (e + .03) * o]); }
    b.roll(rim, .2, ['#dcc38a', '#cfb176'], { closed: true, n: 130, m: 9, rough: .04 });
    var st = Math.round((a + e) * 4.5); for (q = 0; q < st; q++) { var an2 = q / st * 6.283 + R() * .25, sx = c[0] + Math.cos(an2) * (a + .2), sz = c[1] + Math.sin(an2) * (e + .2), s = .07 + R() * .12; if (toRoad(sx * U + W / 2, sz * U * F + H / 2) > A.road + 6) b.ball(sx, .12, sz, s * 1.25, s * .8, s, ['#c9b79a', '#a99c8d', '#dccbb0'][q % 3], { d: 3, dents: 2 }); }
  });
  // rafts: a small one on every lake, the great one with bunting
  function raft(x, z, s, logs) { var i, lz; for (i = 0; i < logs; i++) { lz = z + (i - (logs - 1) / 2) * .34 * s; b.roll([[x - 1.1 * s + R() * .1, .3, lz], [x, .33, lz + .02], [x + 1.1 * s - R() * .1, .3, lz]], .18 * s, WOOD[(i * 3) % 4], { n: 14, m: 9, rough: .04 }); [-1, 1].forEach(function (k) { b.ball(x + k * 1.08 * s, .3, lz, .04, .11 * s, .11 * s, '#ecc48c', { d: 2, rough: .01 }); }); }
    [-.75, .75].forEach(function (k) { var h = logs * .17 * s; b.roll([[x + k * s, .3, z - h], [x + k * s, .52, z - h * .7], [x + k * s, .53, z], [x + k * s, .52, z + h * .7], [x + k * s, .3, z + h]], .055, '#efd9a5', { n: 20 }); }); }
  A.lakes.forEach(function (l, n) { var c = G(l[0], l[1]), a = l[2] / U; if (n < 4) raft(c[0] + (n % 2 ? -.15 : .15), c[1], Math.min(1, a * .42), 5); });
  (function () { var c = G(great[0], great[1]), s = Math.min(2, great[2] / U * .52), h = 1.9, side = s * 1.12; raft(c[0], c[1] + .35, s, 7);
    [-1, 1].forEach(function (k) { b.roll([[c[0] + k * side, .3, c[1] - .5], [c[0] + k * side * 1.02, h, c[1] - .5]], .11, DARK); b.ball(c[0] + k * side * 1.02, h + .12, c[1] - .5, .16, .16, .16, '#ffd95c'); });
    var pts = [], m = 10, q; for (q = 0; q <= m; q++) { var t = q / m; pts.push([c[0] - side + 2 * side * t, h - .05 - .55 * Math.sin(t * Math.PI), c[1] - .5]); } b.roll(pts, .045, '#efd9a5', { n: 30 });
    for (q = 1; q < m; q++) b.roll([[pts[q][0], pts[q][1], pts[q][2] + .04], [pts[q][0], pts[q][1] - .52, pts[q][2] + .06]], [.2, .02], TEAM[q % TEAM.length], { m: 8, flat: 1, rough: .01 }); })();
  // jetties: flat planks from the shore into the water, posts at both sides
  A.jetty.forEach(function (j) { var l = A.lakes[j[0]], an = j[1], c = G(l[0], l[1]), a = l[2] / U, e = l[3] / (U * F), ex = c[0] + Math.cos(an) * a, ez = c[1] + Math.sin(an) * e, dx = c[0] - ex, dz = c[1] - ez, L = Math.hypot(dx, dz), i; dx /= L; dz /= L;
    var turn = Math.atan2(dx, dz);
    for (i = -2; i < 5; i++) { b.ball(ex + dx * i * .25, .38, ez + dz * i * .25, .52, .08, .11, WOOD[(i + 4) % 4], { sq: .35, d: 4, dents: 2, rough: .02, rot: [0, turn, 0] }); kept.push([(ex + dx * i * .25) * U + W / 2, (ez + dz * i * .25) * U * F + H / 2, 28]); }
    [-2, 1, 4].forEach(function (i) { [-.56, .56].forEach(function (k) { var px = ex + dx * i * .25 + dz * k, pz = ez + dz * i * .25 - dx * k; b.roll([[px, 0, pz], [px, .66, pz]], .09, DARK); b.ball(px, .68, pz, .1, .06, .1, '#ecc48c', { d: 2 }); }); }); });
  // reeds at the reed lake, lily pads at the twins, ducks on the duck pond
  function reeds(l, n) { var c = G(l[0], l[1]), a = l[2] / U, e = l[3] / (U * F), i, j; for (i = 0; i < n; i++) { var an = R() * 6.283, x = c[0] + Math.cos(an) * a * .86, z = c[1] + Math.sin(an) * e * .86; for (j = 0; j < 3; j++) { var xx = x + j * .13, h = .6 + R() * .45; b.roll([[xx, 0, z + j * .07], [xx + .03, h * .6, z + j * .07], [xx + .08 * (j - 1), h, z + j * .07]], [.055, .035], '#3f7d33', { m: 5 }); b.roll([[xx + .08 * (j - 1), h, z + j * .07], [xx + .1 * (j - 1), h + .25, z + j * .07]], .075, '#7a4722', { m: 6 }); } } }
  reeds(A.lakes[1], 11); reeds(A.lakes[0], 3); reeds(great, 5);
  [2, 3].forEach(function (n) { var c = G(A.lakes[n][0], A.lakes[n][1]), a = A.lakes[n][2] / U, e = A.lakes[n][3] / (U * F); for (var i = 0; i < 6; i++) { var an = .5 + i * 1.07, x = c[0] + Math.cos(an) * a * .66, z = c[1] + Math.sin(an) * e * .66; b.ball(x, .28, z, .24, .05, .2, '#5b9c35', { d: 4 }); if (i % 2) b.ball(x + .05, .36, z, .09, .09, .09, i % 4 === 1 ? '#f7859c' : '#fff0dc', { d: 3 }); } });
  (function () { var c = G(A.lakes[0][0], A.lakes[0][1]); [[-1.45, .35, 1], [1.2, -.8, -1], [1.5, .35, -1]].forEach(function (d) { var x = c[0] + d[0], z = c[1] + d[1], s = d[2]; b.ball(x, .42, z, .34, .22, .24, '#ffd95c', { d: 5 }); b.ball(x + s * .24, .7, z, .17, .17, .17, '#ffd95c', { d: 4 }); b.ball(x + s * .43, .68, z, .11, .05, .08, '#e8801f', { d: 3 }); b.ball(x + s * .3, .76, z + .13, .035, .035, .035, '#1b1210', { d: 2, rough: 0 }); }); })();

  // a gable facing us: two tilted roof slabs, the ridge running back
  function gable(x, z, hw, wall, rise, d, roof, front) { var an = Math.atan2(rise, hw), len = Math.hypot(hw, rise), i;
    for (i = 0; i < 9; i++) { var t = i / 9, ww = hw * (1 - t) * .9; if (wall) b.roll([[x - ww, wall + rise * t, z + d - .04], [x + ww, wall + rise * t, z + d - .04]], rise / 14, front, { m: 7 }); else b.roll([[x - ww, rise * t + .06, z + d - .06], [x + ww, rise * t + .06, z + d - .06]], rise / 13, front, { m: 7 }); }
    [-1, 1].forEach(function (s) { b.ball(x + s * hw * .53, wall + rise * .5, z, len * .57, .09, d + .12, roof, { sq: .3, d: 9, dents: 4, rough: .02, rot: [0, 0, -s * an] }); });
    b.roll([[x, wall + rise + .07, z - d - .12], [x, wall + rise + .07, z + d + .14]], .1, '#8f2a1c'); }
  // boathouse with a red roof
  (function () { var g = G(A.house[0], A.house[1]), x = g[0], z = g[1]; kept.push([A.house[0], A.house[1] - 25, 55], [A.house[0], A.house[1] + 45, 50]);
    b.ball(x, .4, z, .78, .45, .6, '#e8c58c', { sq: .22, d: 9, dents: 4 }); gable(x, z, 1.02, .8, .72, .66, ['#d8432a', '#c23a22'], '#f0d5a2');
    b.ball(x - .2, .34, z + .66, .25, .38, .06, DARK, { sq: .4 }); b.ball(x + .42, .48, z + .64, .17, .17, .05, '#ffe08a', { sq: .35 }); b.ball(x, 1.14, z + .68, .15, .15, .05, '#ffe08a'); })();
  // scoreboard beside the great raft
  (function () { var g = G(A.board[0], A.board[1]), x = g[0], z = g[1]; kept.push([A.board[0], A.board[1] - 25, 48]);
    [-1, 1].forEach(function (s) { b.roll([[x + s * .75, 0, z - .1], [x + s * .75, 1.9, z - .1]], .11, DARK); });
    b.ball(x, 1.4, z, 1, .55, .13, '#33403f', { sq: .3, d: 9, dents: 4 }); [.9, 1.93].forEach(function (y) { b.roll([[x - 1, y, z + .08], [x + 1, y, z + .08]], .09, '#d29a5c'); });
    b.number(3, x - .5, 1.42, z + .2, .62, '#f6e6bd'); b.number(2, x + .5, 1.42, z + .2, .62, '#f7a90f'); b.ball(x, 1.55, z + .2, .07, .07, .05, '#fbeed0'); b.ball(x, 1.28, z + .2, .07, .07, .05, '#fbeed0'); })();
  // tents in team colours
  A.tents.forEach(function (t, i) { var g = G(t[0], t[1]), x = g[0], z = g[1], col = TEAM[i % 4]; kept.push([t[0], t[1] - 10, 36]);
    gable(x, z, .7, 0, .95, .52, col, '#fbeed0'); b.roll([[x, .02, z + .54], [x, .62, z + .5]], [.2, .03], '#3b2a22', { m: 7, rough: .005 });
    b.roll([[x, .95, z + .55], [x, 1.5, z + .55]], .04, DARK); b.ball(x + .18, 1.42, z + .55, .18, .11, .04, col, { d: 3 }); });
  // trees of both kinds, as in look/set.js
  function tree(b, x, z, k, kind) {
    b.roll([[x, -.1, z], [x + .04, .5 * k, z], [x, 1 * k, z]], [.17 * k, .12 * k], '#8a4f2a');
    if (kind) { for (var i = 0; i < 4; i++) b.ball(x + (b.R() - .5) * .1, (.75 + i * .5) * k, z, (.82 - i * .19) * k, .33 * k, (.82 - i * .19) * k, ['#2f7d43', '#3b9150', '#2f7d43', '#4aa55b'][i], { d: 4, dents: 5 }); }
    else [[0, 1.5, 0, .75], [-.45, 1.15, .15, .5], [.5, 1.2, .1, .48], [.12, 2, .05, .46]].forEach(function (p, i) { b.ball(x + p[0] * k, p[1] * k, z + p[2] * k, p[3] * k, p[3] * .9 * k, p[3] * k, ['#6fae3a', '#5b9c35', '#84bd45', '#7ab53f'][i], { d: 4, dents: 6 }); });
  }
  // trees: the roomiest places first, so they spread; the crown (higher up in the picture) stays off the road, the water and the plates too
  var trees = [], cand = [], want = 40, x2, y2;
  for (y2 = 10; y2 < H + 40; y2 += 22) for (x2 = -5; x2 < W + 10; x2 += 22) cand.push([x2 + (R() - .5) * 18, y2 + (R() - .5) * 18]);
  function treeOK(p) { var k = .72 + .48 * Math.max(0, Math.min(1, p[1] / H)), up = 1.35 * k * UP * U, r = .62 * k * U; return toRoad(p[0], p[1]) > 47 && free(p[0], p[1], 8) && free(p[0], p[1] - up, r * .7) && toRoad(p[0], p[1] - up) > A.road + r * .9 && toRoad(p[0], p[1] - up * 1.7) > A.road + 8; }
  cand = cand.filter(treeOK);
  while (trees.length < want && cand.length) {
    var best = null, bs = -1; cand.forEach(function (p) { var d = 1e9; trees.forEach(function (t) { d = Math.min(d, Math.hypot(p[0] - t[0], p[1] - t[1])); }); d = Math.min(d, 400) + R() * 26; if (d > bs) { bs = d; best = p; } });
    if (bs < 34) break; trees.push(best); cand = cand.filter(function (p) { return Math.hypot(p[0] - best[0], p[1] - best[1]) > 34; });
  }
  trees.forEach(function (p, i) { var g = G(p[0], p[1]); tree(b, g[0], g[1], .72 + .48 * Math.max(0, Math.min(1, p[1] / H)), i % 3 === 1 ? 1 : 0); kept.push([p[0], p[1] - 14, 26]); });
  // what fills the rest: bushes, rocks, flowers, grass
  var n = 0;
  for (y2 = 0; y2 < H + 30; y2 += 45) for (x2 = 0; x2 < W + 20; x2 += 45) {
    var px2 = x2 + (R() - .5) * 30, py2 = y2 + (R() - .5) * 30, r = R(), g2 = G(px2, py2), X = g2[0], Z = g2[1], k = n++, j2;
    if (!free(px2, py2, 15)) continue;
    if (r < .2) { [[0, .24, 0, .34], [-.34, .16, .1, .24], [.32, .17, .06, .25]].forEach(function (p) { b.ball(X + p[0], p[1], Z + p[2], p[3], p[3] * .85, p[3], ['#4f9038', '#5b9c35', '#3b8a45'][k % 3], { d: 3, dents: 4 }); }); if (k % 2) for (j2 = 0; j2 < 4; j2++) b.ball(X + (R() - .5) * .6, .46 + R() * .1, Z + R() * .3, .055, .055, .055, k % 4 === 1 ? '#d8321f' : '#fff0dc', { d: 2 }); }
    else if (r < .5) { var col = ['#fff0dc', '#ffd95c', '#f7859c', '#d9d0f2', '#f7a90f'][k % 5]; for (j2 = 0; j2 < 4; j2++) { var fx = X + (R() - .5) * .8, fz = Z + (R() - .5) * .7; b.roll([[fx, -.1, fz], [fx, .16, fz]], .03, '#4b8a3a', { m: 4 }); b.ball(fx, .2, fz, .11, .06, .11, col, { d: 2 }); b.ball(fx, .26, fz, .04, .035, .04, '#e8801f', { d: 1 }); } }
    else if (r < .62) { b.ball(X, .08, Z, .26, .19, .21, ['#c9b79a', '#a99c8d'][k % 2], { d: 3, dents: 3 }); b.ball(X + .3, .03, Z + .14, .13, .1, .12, '#dccbb0', { d: 3 }); }
    else if (r < .92) for (j2 = 0; j2 < 6; j2++) { var tx = X + (j2 - 2.5) * .09, tz = Z + (R() - .5) * .25; b.roll([[tx, -.1, tz], [tx + (j2 - 2.5) * .04, .2 + R() * .14, tz]], [.05, .015], ['#5b9c35', '#6fae3a', '#9cc653'][k % 3], { m: 4, rough: .005 }); }
  }

  var S = new T.Scene(), k = RCS.lights(S, false, 4096), span = Math.max(W / U, H / (U * F)), f = span / 20;
  k.position.set(-9 * f, 15 * f, 10 * f); k.target.position.set(0, 0, 0); k.angle = .68; k.penumbra = 1; k.intensity = 4.6; k.color.set('#ffd095');
  S.children.forEach(function (o) { if (o.isHemisphereLight) { o.color.set('#f4dcc8'); o.intensity = 1; } }); k.shadow.camera.near = 6; k.shadow.camera.far = 45 * f; k.shadow.camera.updateProjectionMatrix();
  // small warm lamps: a pool of light on each lake
  A.lakes.forEach(function (l) { var g = G(l[0], l[1]), p = new T.PointLight('#ffb050', 1, l[2] / U * 4.5, 1); p.position.set(g[0] - 1, 2.6, g[1] + .5); S.add(p); });
  var clay = RC.material(2.1, .5), ground = RC.material(1.6, .5), wave = RC.material(1.7, .54);
  var m1 = gr.mesh(ground); m1.castShadow = false; var m2 = w.mesh(wave); m2.castShadow = false; S.add(m1, m2, b.mesh(clay));
  var cam = new T.OrthographicCamera(-W / U / 2, W / U / 2, H / U / 2, -H / U / 2, 1, 300); cam.position.copy(DIR).multiplyScalar(100); cam.lookAt(0, 0, 0);
  var r3 = new T.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); r3.shadowMap.enabled = true; r3.shadowMap.type = T.PCFSoftShadowMap; r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = 1.12;
  r3.setPixelRatio(A.k); r3.setSize(W, H, false); r3.render(S, cam);
  return { pic: document.getElementById('c').toDataURL('image/webp', .8), trees: trees.length };
}

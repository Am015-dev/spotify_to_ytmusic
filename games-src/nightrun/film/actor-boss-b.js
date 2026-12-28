/* Nightrun film look: five bosses by code, each after the owner's own picture (media/spr-boss-<name>.webp): zentral-ice, messe-waechter, kronos, hoplite, talos.
   Load after actor-models-fleet.js; it only adds rows to MODELS.TYPES (the game's picture name, 'kronos', ...) and MODELS.KINDS. Every builder works in the pixels of the owner's picture, 100 px = 1 unit:
   x right, y down as in the picture, z = towards the viewer. Parts 0..9 are also the pieces it breaks into.
   Phases: `gone: 2` / `gone: 3` = the part that flies off when phase 2 / 3 starts, on the game's own plate places (BV.SLOTS: top middle, then left middle); a burning scar lies under it. */
(function (MODELS) { 'use strict';
  var M = MODELS.M, X = MODELS.X, bend = MODELS.bend, PI = Math.PI;

  // the drawing board: picture pixels -> model (the renderer looks at the model's -z side, nose = +x = left in the picture)
  function board(K, cx, cy) { var B = { M3: function (p) { return [-(p[0] - cx) / 100, (cy - p[1]) / 100, -(p[2] || 0)]; }, sx: 1, sy: 1 };
    K.map = function (p) { return [-p[0], p[1], -p[2]]; };
    var U = B.U = function (p) { return [(p[0] - cx) / 100 * B.sx, (cy - p[1]) / 100 * B.sy, p[2] || 0]; };
    B.at = function (x, y, z, rest) { return B.M3([x, y, z]).concat(rest || []); };
    // mirrored copies round the middle of the picture: f(1) as drawn, f(-1) the other side
    B.lr = function (f) { f(1); B.sx = -1; f(-1); B.sx = 1; }; B.ud = function (f) { f(1); B.sy = -1; f(-1); B.sy = 1; };
    // armour plate: outline in pixels, front at z, d deep, edge cut by b; face = other colour for the front
    B.plate = function (mat, part, pts, z, d, b, face) { var P = pts.map(function (p) { return U(p); }), n = P.length, ar = 0; b = b == null ? .06 : b; P.forEach(function (p, i) { var q = P[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }); var s = ar > 0 ? 1 : -1,
        I = P.map(function (p, i) { var a = P[(i + n - 1) % n], c = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - p[0], c[1] - p[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1, n1 = [-u[1] / lu * s, u[0] / lu * s], n2 = [-v[1] / lv * s, v[0] / lv * s], k = b / Math.max(.45, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k]; });
      K.set(mat, part).grid(3, n, function (u, v) { var r = Math.round(u * 3), j = Math.round(v * n) % n, q = r > 1 ? I[j] : P[j]; return [q[0], q[1], r === 0 ? z - d : r === 1 ? z - b : r === 2 ? z : z + 1e-3]; }, 18, face == null ? null : function (u) { return [u > .67 ? face : mat, part]; }); return B; };
    B.rect = function (mat, part, x0, y0, x1, y1, z, d, b) { var c = Math.min(8, Math.abs(x1 - x0) * .2, Math.abs(y1 - y0) * .2); return B.plate(mat, part, [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]], z, d, b); };
    B.line = function (mat, part, pts, z, r) { K.set(mat, part).tube(pts.map(function (p) { return U([p[0], p[1], p[2] == null ? z : p[2]]); }), r || .035, 4); return B; };
    B.hose = function (mat, part, pts, r, n) { K.set(mat, part).tube(bend(pts.map(U), n || 7), r, 6); return B; };
    B.limb = function (mat, part, a, b, r0, r1, n) { a = U(a); b = U(b); var at = function (k) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * k; }); }; K.set(mat, part).tube([a, at(.03), at(.06), at(.94), at(.97), b], [r0 * .8, r0 * .95, r0, r1, r1 * .95, r1 * .8], n || 10); return B; };
    // round things that look at the viewer: profile [height, radius] ...
    B.knob = function (mat, part, x, y, z, prof, n, mats) { var c = U([x, y, z]); K.set(mat, part); X.put(K, function (p) { return [c[0] + p[0], c[1] + p[2], c[2] + p[1]]; }, function () { K.lathe(prof, { at: [0, 0, 0], axis: 1, crease: 30, caps: false }, n || 14, mats); }); return B; };
    B.disc = function (mat, part, x, y, z, r, h, n) { return B.knob(mat, part, x, y, z, [[-h, r * .98], [-h * .2, r], [0, r * .9], [.001, .01]], n); };
    B.ring = function (mat, part, x, y, z, r0, r1, h, n) { return B.knob(mat, part, x, y, z, [[-h, r0], [-h, r1], [-h * .15, r1], [0, r1 - (r1 - r0) * .2], [0, r0 + (r1 - r0) * .2], [-h * .15, r0], [-h, r0]], n); };
    B.slats = function (part, x0, y0, x1, y1, n, z, up) { B.rect(M.RUBBER, part, x0, y0, x1, y1, z, .1, .02); for (var i = 0; i < n; i++) { var a = (i + .28) / n, c = (i + .72) / n; if (up) B.rect(M.METAL, part, x0 + 4, y0 + (y1 - y0) * a, x1 - 4, y0 + (y1 - y0) * c, z + .06, .06, .02); else B.rect(M.METAL, part, x0 + (x1 - x0) * a, y0 + 4, x0 + (x1 - x0) * c, y1 - 4, z + .06, .06, .02); } return B; };
    // what is under a lost plate: a dark burning hole with torn edges
    B.scar = function (part, x, y, w, h, z) { var P = [], i; for (i = 0; i < 11; i++) { var a = i / 11 * 2 * PI, k = i % 2 ? .72 : 1; P.push([x + Math.cos(a) * w * k, y + Math.sin(a) * h * k]); } B.plate(M.METAL, part, P.map(function (p) { return [x + (p[0] - x) * 1.12, y + (p[1] - y) * 1.12]; }), z - .02, .1, .03); return B.plate(M.SCAR, part, P, z, .1, .02); };
    return B; }
  // a block of ice, turned by its own seed
  function cube(K, B, part, x, y, z, s, sd) { var c = B.U([x, y, z]), a = sd * 2.4, e = .5 + .35 * Math.sin(sd * 5.1), h = s / 2, co = Math.cos(a * .35 - .3), si = Math.sin(a * .35 - .3), ce = Math.cos(e), se = Math.sin(e), cr = Math.cos(.5), sr = Math.sin(.5), k = .85 + .3 * Math.abs(Math.sin(sd * 3.3)), t = [], C = [];
    for (var i = 0; i < 8; i++) { var p = [i & 1 ? h : -h, i & 2 ? h * k : -h * k, i & 4 ? h : -h], q = [p[0] * ce + p[2] * se, p[1], -p[0] * se + p[2] * ce]; q = [q[0], q[1] * cr - q[2] * sr, q[1] * sr + q[2] * cr]; C.push([c[0] + q[0] * co - q[1] * si, c[1] + q[0] * si + q[1] * co, c[2] + q[2]]); }
    [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]].forEach(function (f) { t.push([C[f[0]], C[f[1]], C[f[2]]], [C[f[0]], C[f[2]], C[f[3]]]); }); K.set(M.WHITE, part).raw(t, 10);
    [[4, 5], [5, 7], [7, 6], [6, 4], [1, 5], [3, 7], [2, 6]].forEach(function (g) { K.set(M.CYAN, part).tube([C[g[0]], C[g[1]]], .012 + s * .012, 3); }); }

  // ---- stage 24, zentral-ice: a wide fortress, ice round a shining heart
  MODELS.KINDS['zentral-ice'] = function (K) { var B = board(K, 500, 460), P1 = M.P1, P2 = M.P2, P3 = M.P3, G1 = M.G1, G2 = M.G2, pt, sd = 1;
    B.plate(P2, 0, [[36, 300], [70, 236], [150, 190], [280, 140], [420, 126], [580, 126], [720, 140], [850, 190], [930, 236], [964, 300], [964, 620], [930, 684], [850, 730], [720, 780], [580, 794], [420, 794], [280, 780], [150, 730], [70, 684], [36, 620]], .1, 1.1, .12);
    B.ud(function (v) { B.lr(function (s) { pt = s > 0 ? 5 : 6;   // the four flanks
      B.plate(P1, pt, [[34, 290], [66, 236], [140, 232], [118, 300], [104, 388], [46, 398]], .5, 1.2, .08); B.plate(P2, pt, [[66, 305], [104, 288], [104, 372], [60, 380]], .62, .3, .05);
      B.plate(P1, pt, [[106, 384], [116, 310], [152, 238], [236, 256], [258, 302], [234, 350], [205, 384]], .85, .9, .08); B.plate(P3, pt, [[126, 338], [142, 288], [204, 288], [204, 336], [190, 352], [136, 352]], 1.02, .3, .06); B.plate(P1, pt, [[208, 292], [246, 302], [232, 348], [208, 350]], .98, .3, .05);
      B.line(G1, pt, [[106, 382], [114, 322], [150, 246], [234, 262], [250, 292]], .92, .04); B.line(G1, pt, [[60, 292], [84, 252]], .56, .034); B.line(G2, pt, [[52, 384], [100, 376]], .56, .03);
      [318, 342, 366].forEach(function (y) { B.rect(M.METAL, pt, 4, y - 10, 40, y + 10, .3, .7, .05); }); B.rect(P1, pt, 14, 306, 46, 378, .22, .7, .06);
      B.plate(P2, pt, [[146, 236], [160, 196], [262, 192], [264, 244], [240, 262]], .74, .9, .08); B.plate(P1, 0, [[262, 224], [276, 140], [412, 140], [416, 206], [392, 228]], .72, .9, .08); B.slats(0, 296, 158, 374, 194, 5, .78); B.line(G1, 0, [[290, 216], [388, 216], [412, 192], [412, 138]], .76, .036);
      B.rect(P1, pt, 44, 404, 126, 438, .55, .9, .05); B.line(G1, pt, [[62, 402], [124, 400]], .6, .03); B.rect(P2, pt, 118, 372, 184, 438, 1.05, .8, .06); B.slats(pt, 134, 378, 176, 408, 4, 1.09, true);
      B.plate(P2, 0, [[262, 250], [380, 236], [440, 260], [450, 330], [380, 392], [250, 380]], .5, .5, .08); B.line(G2, 0, [[270, 262], [380, 250], [430, 268]], .54, .03); B.hose(M.RUBBER, 0, [[236, 262, .7], [262, 240, 1], [300, 246, .6]], .06);
      B.plate(M.METAL, 0, [[398, 372], [440, 360], [452, 398], [424, 424], [396, 416]], 1.12, .8, .07); B.rect(M.METAL, 0, 476, 352, 524, 398, 1.22, .8, .06); });
      // towers over and under the core; the upper one is the plate that goes at phase 2
      pt = v > 0 ? 1 : 0; B.scar(0, 500, 186, 88, 60, .7); B.plate(P2, pt, [[418, 146], [470, 92], [530, 92], [582, 146], [582, 226], [540, 244], [460, 244], [418, 226]], .98, .28, .09); B.plate(P3, pt, [[440, 156], [560, 156], [546, 216], [454, 216]], 1.14, .3, .07); B.rect(M.METAL, pt, 468, 82, 532, 116, 1.14, .6, .07); B.rect(P2, pt, 478, 136, 522, 186, 1.24, .2, .06); B.line(G2, pt, [[430, 170], [436, 214], [462, 238]], 1.03, .035); B.line(G2, pt, [[570, 170], [564, 214], [538, 238]], 1.03, .035);
      B.plate(P1, 0, [[440, 300], [462, 246], [538, 246], [560, 300], [532, 284], [500, 266], [468, 284]], .84, .5, .05); B.line(G2, 0, [[448, 292], [470, 254], [530, 254], [552, 292]], .88, .035); });
    // the two claws that hold the core; the left one goes at phase 3
    B.scar(0, 282, 456, 92, 74, 1); B.scar(0, 340, 326, 62, 42, .56); B.scar(0, 336, 592, 58, 40, .56); B.lr(function (s) { pt = s > 0 ? 3 : 9; B.plate(P2, pt, [[196, 420], [226, 390], [336, 388], [354, 420], [354, 490], [336, 522], [226, 520], [196, 490]], 1.62, .7, .1); B.plate(P3, pt, [[234, 414], [318, 414], [318, 496], [234, 496]], 1.78, .3, .07); B.rect(P1, pt, 236, 392, 332, 408, 1.7, .2, .04); B.rect(P1, pt, 236, 502, 332, 518, 1.7, .2, .04); B.line(G1, pt, [[306, 404], [328, 428], [328, 482], [306, 506]], 1.72, .042); B.disc(M.METAL, pt, 246, 426, 1.82, .05, .06, 6); B.disc(M.METAL, pt, 246, 484, 1.82, .05, .06, 6);
      B.rect(M.METAL, 0, 168, 430, 214, 482, 1.2, .8, .07); B.plate(P2, 0, [[350, 424], [394, 392], [428, 424], [428, 488], [394, 520], [350, 488]], 1.26, .8, .09); B.line(G1, 0, [[362, 420], [396, 408], [400, 440]], 1.3, .026); B.line(G1, 0, [[362, 494], [396, 506], [400, 474]], 1.3, .026); B.rect(M.METAL, 0, 416, 436, 446, 478, 1.42, .8, .05); });
    B.lr(function (s) { pt = s > 0 ? 5 : 6; B.rect(P1, pt, 30, 432, 124, 488, .5, .9, .08); B.rect(P2, pt, 48, 442, 98, 478, .62, .3, .06); B.line(G1, pt, [[62, 460], [90, 460]], .66, .04); B.rect(P2, pt, 120, 442, 172, 478, .95, .8, .06); });
    // core: ring, plasma, lightning, heart
    B.ring(P2, 0, 500, 456, 1.14, .84, 1.16, .9, 20); B.ring(M.METAL, 0, 500, 456, 1.2, .8, .9, .3, 20); B.disc(M.G3, 4, 500, 456, .82, .84, .3, 20); for (var i = 0; i < 9; i++) { var a = i * .698 + .2, c = Math.cos(a), s = Math.sin(a); B.line(M.CYAN, 4, [[500 + c * 34, 456 + s * 30], [500 + c * 52 - s * 9, 456 + s * 50 + c * 9], [500 + c * 62 + s * 6, 456 + s * 62 - c * 6], [500 + c * 80, 456 + s * 78]], .9, .022); }
    B.plate(M.LAMP, 4, [[500, 500], [462, 462], [456, 440], [468, 424], [484, 422], [500, 436], [516, 422], [532, 424], [544, 440], [538, 462]], 1.14, .3, .1);
    // ice in two crescents, as in the picture
    [[394, 232, .5], [350, 262, .44], [298, 290, .5], [410, 284, .62], [385, 324, .66], [334, 316, .52], [286, 340, .4], [226, 380, .42], [274, 374, .4], [332, 376, .56], [442, 340, .4], [262, 172, .3], [228, 546, .42], [274, 548, .42], [332, 540, .6], [290, 584, .4], [344, 604, .72], [400, 652, .5], [450, 624, .52], [440, 580, .36], [384, 662, .3]].forEach(function (c) { B.lr(function (s) { cube(K, B, s > 0 ? 2 : 7, c[0], c[1], 1.25 + c[2] * .5, c[2] * 1.02, sd++); }); }); cube(K, B, 7, 500, 306, 1.7, .78, 3); cube(K, B, 7, 500, 616, 1.7, .8, 9);
    // guns and aerials on the edge
    var gun = function (x, y, dir, up) { B.rect(P2, 8, x - 45, y - 18 * up, x + 45, y + 26 * up, .5, .8, .08); B.rect(P1, 8, x - 24, y - 32 * up, x + 24, y - 14 * up, .4, .6, .06); [0, 14].forEach(function (o) { B.limb(M.METAL, 8, [x + dir * 30, y - 8 + o, .3], [x + dir * 116, y - 12 + o, .3], .055, .045, 6); B.limb(M.METAL, 8, [x + dir * 96, y - 11 + o, .3], [x + dir * 120, y - 12 + o, .3], .08, .08, 6); }); };
    gun(212, 170, -1, 1); gun(790, 172, 1, 1); gun(216, 736, -1, -1); gun(784, 736, 1, -1); gun(640, 112, 1, 1); B.plate(P1, 8, [[300, 142], [316, 100], [388, 100], [404, 142]], .5, .8, .08); B.rect(P2, 8, 334, 64, 354, 104, .4, .4, .06); B.rect(G1, 8, 336, 70, 344, 82, .43, .1, .02);
    B.line(M.METAL, 8, [[367, 100], [367, 4]], .2, .03); B.line(M.METAL, 8, [[380, 104], [380, 50]], .2, .02); B.line(M.METAL, 8, [[610, 100], [611, 38]], .2, .02); B.line(M.METAL, 8, [[607, 740], [607, 874]], .2, .034); B.line(M.METAL, 8, [[595, 740], [595, 846]], .2, .025); B.rect(P2, 8, 618, 770, 644, 826, .3, .4, .06);
    return { flames: [], own: [B.at(500, 456, 2.3, [.5, 2.6, 3.2]), B.at(500, 250, 2.2, [.1, .7, .9]), B.at(500, 650, 2.2, [.1, .7, .9])], lamps: [B.at(500, 456, 1.5, [.35, 1.5, 1.9, 2.2]), B.at(340, 78, .6, [.1, .8, 1, .5])],
      move: { 2: { m: 'swing', at: B.M3([500, 456, 1]), ax: [0, 0, 1], r: .7, a: .035, gone: 3 }, 7: { m: 'swing', at: B.M3([500, 456, 1]), ax: [0, 0, 1], r: .7, a: -.035 }, 4: { m: 'swing', ax: [0, 0, 1], r: 2.1, a: .12 }, 5: { m: 'swing', at: B.M3([260, 440, 0]), ax: [0, 1, 0], r: .9, a: .06 }, 6: { m: 'swing', at: B.M3([740, 440, 0]), ax: [0, 1, 0], r: .9, a: -.06 }, 1: { gone: 2 }, 3: { gone: 3 } } }; };

  Object.assign(MODELS.TYPES, {
    'zentral-ice': { m: 'zentral-ice', boss: 1, f: 'gunship', base: -.2, share: .914, len: 250, pal: { P1: [.15, .08, .36, .35, 1], P2: [.09, .1, .18, .4, 1], P3: [.27, .28, .36, .5, .6], METAL: [.12, .13, .17, .8, 0], G1: [.06, 1.1, 1.5], G2: [.42, .16, 1.5], G3: [.03, .55, .85], WHITE: [.035, .3, .46, 0, 0], CYAN: [.4, 1.35, 1.6] } } });
  if (typeof module !== 'undefined') module.exports = MODELS;
})(typeof MODELS === 'undefined' ? require('./actor-models-fleet.js') : MODELS);

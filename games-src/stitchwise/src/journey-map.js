// journey-map.js: the journey map and the quilt of thirty blocks, sewn from cloth (cloth.js). Browser: window.JYMAP. ES5, IIFE, no outlines on the map.
(function () {
  'use strict';
  var K = CLOTH, C = K.C;
  var FONT = 'system-ui, sans-serif';
  var CALICO = [{ c: '#f7eedb', m: 'cotton' }, { c: '#e9dcc0', m: 'cotton' }, { c: '#d6c19a', m: 'cotton' }];

  // five regions, four cloths each: {c colour, m material, p print, c2 print colour, c3 second print colour}
  var PAL = [
    [{ c: '#a3b48a', m: 'cotton', p: 'dots', c2: '#f1d68c' }, { c: '#f1d68c', m: 'linen' }, { c: '#7f9143', m: 'flannel', p: 'plaid', c2: '#f1d68c', c3: '#a3b48a' }, { c: '#b9c27e', m: 'cotton', p: 'leaves', c2: '#6c7f38' }],
    [{ c: '#b9473c', m: 'cotton', p: 'gingham', c2: '#f7eedb' }, { c: '#f7eedb', m: 'linen' }, { c: '#b9473c', m: 'linen', p: 'ticking', c2: '#f7eedb' }, { c: '#e9dcc0', m: 'cotton', p: 'dots', c2: '#b9473c' }],
    [{ c: '#4f739f', m: 'denim' }, { c: '#cf9a30', m: 'corduroy' }, { c: '#4f739f', m: 'cotton', p: 'pin', c2: '#f7eedb' }, { c: '#cf9a30', m: 'cotton', p: 'stars', c2: '#4f739f' }],
    [{ c: '#7b4869', m: 'cotton', p: 'bigdots', c2: '#efc0b2' }, { c: '#efc0b2', m: 'linen' }, { c: '#7b4869', m: 'knit' }, { c: '#efc0b2', m: 'cotton', p: 'argyle', c2: '#7b4869' }],
    [{ c: '#23706b', m: 'canvas' }, { c: '#e5a83e', m: 'felt' }, { c: '#23706b', m: 'cotton', p: 'clam', c2: '#e5a83e' }, { c: '#e5a83e', m: 'linen', p: 'diag', c2: '#23706b' }]
  ];
  var MAIN = ['#7f9143', '#b9473c', '#4f739f', '#7b4869', '#23706b'];

  // thirty blocks, 4 rows of 4 cells. a b c = full square of cloth a, b, c.
  // 0-B = half-square triangle: value v gives fill cloth floor(v/4) (0 a, 1 b, 2 c), turn v%4; the other half is the ground (b for fill a, a otherwise).
  var CODE = [
    ['aaaa', 'abba', 'abba', 'aaaa'], ['0123', '4567', '89AB', '0123'], ['abca', 'bcab', 'cabc', 'abca'], ['0000', '1111', '2222', '3333'],
    ['0a0a', 'a0a0', '0a0a', 'a0a0'], ['0101', '1010', '0101', '1010'], ['2332', '3223', '2332', '3223'], ['ccca', 'cbcb', 'ccca', 'bcbc'],
    ['aaab', 'aaab', 'bbbb', 'bbbb'], ['4567', '4567', '0123', '0123'], ['0c4c', 'c0c4', '4c0c', 'c4c0'], ['bbbb', 'b00b', 'b00b', 'bbbb'],
    ['aaaa', 'aAAa', 'aAAa', 'aaaa'], ['cbca', 'bcbc', 'cbca', 'bcbc'], ['0000', '0ccc', '0ccc', '0000'], ['8989', '9898', '8989', '9898'],
    ['1357', '2468', '0AB9', '1357'], ['aabb', 'aabb', 'bbaa', 'bbaa'], ['cccc', 'c00c', 'c00c', 'cccc'], ['0a1b', 'a2b3', '1c0a', 'b3a2'],
    ['abcb', 'bcba', 'cbab', 'babc'], ['0000', '4444', '8888', '0000'], ['ac0c', 'ca0c', '0c9a', 'c00a'], ['1111', '1aa1', '1aa1', '1111'],
    ['4a5a', 'a4a5', '5a4a', 'a5a4'], ['bbbb', 'bbaa', 'aabb', 'bbbb'], ['0303', '3030', '0303', '3030'], ['cccc', 'cbbc', 'cbbc', 'cccc'],
    ['3BA8', 'B38A', 'A8B3', '8A3B'], ['9ab4', '0123', '4567', 'A89B']
  ];

  function rect(x, y, w, h, rev) { // clockwise, or anticlockwise when rev (a hole in a ring)
    return rev ? 'M' + x + ' ' + y + 'V' + (y + h) + 'H' + (x + w) + 'V' + y + 'Z' : 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (y + h) + 'H' + x + 'Z';
  }
  function tri(cx, cy, q, e, t) { // half of the cell, corners t, t+1, t+2 (TL, TR, BR, BL), shrunk by the seam e
    var P = [[cx, cy], [cx + q, cy], [cx + q, cy + q], [cx, cy + q]], f = (q - 2 * e) / q, m = q / 2, s = '';
    for (var j = 0; j < 3; j++) { var p = P[(t + j) % 4]; s += (j ? 'L' : 'M') + (cx + m + (p[0] - cx - m) * f).toFixed(2) + ' ' + (cy + m + (p[1] - cy - m) * f).toFixed(2); }
    return s + 'Z';
  }
  function star(x, y, R) {
    var s = '';
    for (var i = 0; i < 10; i++) { var r = i % 2 ? R * .45 : R, a = -Math.PI / 2 + i * Math.PI / 5; s += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2); }
    return s + 'Z';
  }
  function cloths(r, i) { var p = PAL[r], n = p.length, off = i % n; return [p[off], p[(off + 1) % n], p[(off + 2) % n]]; }
  function lumOf(c) { var n = parseInt(c.slice(1), 16); return (n >> 16 & 255) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; }
  function outline(g, x, y, S, i) { // not walked: plain oat cloth, a chalk line with dashed corners, the number in cocoa
    var L = S * .16, T = g.getTransform(), k = Math.hypot(T.a, T.b) || 1;
    K.piece(g, rect(x, y, S, S), { c: C.oat, m: 'cotton', h: 1, e: 0, u: Math.max(20, S) * k / 4 });
    g.save();
    g.globalAlpha = .5; g.strokeStyle = C.cream; g.lineWidth = Math.max(1, S * .03); g.lineCap = 'round';
    g.strokeRect(x + 1, y + 1, S - 2, S - 2);
    g.setLineDash([Math.max(2, S * .08), Math.max(2, S * .06)]);
    [[x, y, 1, 1], [x + S, y, -1, 1], [x, y + S, 1, -1], [x + S, y + S, -1, -1]].forEach(function (c) {
      g.beginPath(); g.moveTo(c[0] + c[2] * L, c[1]); g.lineTo(c[0], c[1]); g.lineTo(c[0], c[1] + c[3] * L); g.stroke();
    });
    g.setLineDash([]);
    g.restore();
    if (S >= 28) {
      g.save(); g.fillStyle = '#6b4a36'; g.font = 'bold ' + Math.round(S * .36) + 'px ' + FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x + S / 2, y + S / 2 + 1); g.restore();
    }
  }
  // one block: state {won, walked, stars}; (x, y) top left, size S in css px; g already scaled to css px
  function block(g, i, x, y, size, state) {
    state = state || {};
    var S = size, won = !!state.won, walked = !!state.walked || won;
    if (!walked) { outline(g, x, y, S, i); return; }
    var r = Math.floor(i / 6), rows = CODE[i], q = S / 4, e = Math.max(.5, S * .012), T = g.getTransform();
    var k = Math.hypot(T.a, T.b) || 1, cl = won ? cloths(r, i) : CALICO, groups = [[], [], []];
    for (var row = 0; row < 4; row++) for (var col = 0; col < 4; col++) {
      var ch = rows[row].charAt(col), cx = x + col * q, cy = y + row * q;
      if (/[abc]/.test(ch)) groups['abc'.indexOf(ch)].push(rect(cx + e, cy + e, q - 2 * e, q - 2 * e));
      else { var v = parseInt(ch, 16), t = v % 4, gi = v >> 2, gr = [1, 0, 0][gi]; groups[gi].push(tri(cx, cy, q, e, t)); groups[gr].push(tri(cx, cy, q, e, (t + 2) % 4)); }
    }
    var light = cl.slice().sort(function (a, b) { return lumOf(b.c) - lumOf(a.c); })[0];
    K.piece(g, rect(x, y, S, S), { c: light.c, m: light.m, h: 0, e: 0, u: Math.max(20, S) * k / 4 }); // one lightest square under the cells: gaps close
    for (var j = 0; j < 3; j++) {
      if (!groups[j].length) continue;
      var o = { c: cl[j].c, m: cl[j].m, h: 1.6, u: Math.max(20, S) * k / 4 };
      if (cl[j].p) { o.p = cl[j].p; o.c2 = cl[j].c2; o.c3 = cl[j].c3; }
      K.piece(g, groups[j], o);
    }
    K.thread(g, rect(x + 2, y + 2, S - 4, S - 4), '#fbf3e0', Math.max(.8, S * .035), 4, 3);
    if (won && state.stars === 7) K.piece(g, star(x + S / 2, y + S / 2, S * .17), { c: C.saffron, m: 'felt', h: 2.2 });
  }
  // the whole quilt: 6 blocks wide, 5 high, block 1 at the bottom left; st = journey-core progress
  function quilt(canvas, st, w) {
    var bd = Math.max(5, Math.round(w * .02)), S = (w - 2 * bd - 25) / 6, H = 5 * S + 20 + 2 * bd;
    var dpr = Math.min(2, window.devicePixelRatio || 1), g;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = H + 'px';
    g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C.oat; g.fillRect(0, 0, w, H);
    K.piece(g, [rect(0, 0, w, H), rect(bd, bd, w - 2 * bd, H - 2 * bd, true)], { c: C.madder, m: 'cotton', h: 1.5, u: 60 * dpr });
    K.thread(g, rect(bd / 2, bd / 2, w - bd, H - bd), '#fbeed2', 1.1, 4, 3);
    var done = st && st.done ? st.done : {};
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) {
      var i = r * 6 + c, e = done[i];
      block(g, i, bd + c * (S + 5), bd + (4 - r) * (S + 5), S, e ? { won: e.w >= 0, walked: true, stars: e.s } : null);
    }
    return { width: w, height: H };
  }

  // ---------- the map: stops in world units (phone 400 x 1730, laptop 1600 x 895), ground sewn from cloth
  var SIZE_P = [400, 1730], SIZE_L = [1600, 895];
  var XY_P = [70, 1655, 175, 1640, 290, 1612, 322, 1530, 205, 1508, 92, 1452, 80, 1345, 185, 1318, 300, 1338, 330, 1258, 215, 1222, 100, 1160, 205, 1092, 318, 1060, 300, 975, 185, 948, 75, 915, 150, 838, 285, 800, 335, 715, 230, 690, 110, 672, 72, 590, 190, 535, 310, 490, 325, 405, 205, 385, 85, 362, 110, 272, 205, 190];
  var XY_L = [80, 640, 190, 600, 150, 730, 270, 800, 390, 745, 450, 640, 560, 720, 650, 800, 770, 770, 740, 660, 860, 620, 960, 700, 1080, 790, 1210, 800, 1330, 740, 1450, 790, 1500, 670, 1400, 560, 1270, 500, 1230, 390, 1120, 330, 1190, 220, 1060, 160, 930, 230, 800, 300, 690, 380, 560, 340, 430, 400, 300, 330, 310, 200];
  function size(wide) { return (wide ? SIZE_L : SIZE_P).slice(); }
  function spots(wide) {
    var XY = wide ? XY_L : XY_P, out = [];
    for (var i = 0; i < XY.length / 2; i++) out.push({ i: i, x: XY[2 * i], y: XY[2 * i + 1], boss: i % 6 === 5 });
    return out;
  }
  function cloud(x, y, r) { // three lobes on a flat base: a felt cloud, not an oval
    return 'M' + (x - r * 1.2) + ' ' + (y + r * .6) + 'a' + r * .5 + ' ' + r * .5 + ' 0 0 1 ' + r * .3 + ' ' + -r * .92 + 'a' + r * .8 + ' ' + r * .75 + ' 0 0 1 ' + r * 1.45 + ' ' + -r * .1 + 'a' + r * .55 + ' ' + r * .55 + ' 0 0 1 ' + r * .65 + ' ' + r * 1.02 + 'Z';
  }
  function ell(x, y, rx, ry) { return 'M' + (x - rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 1 0 ' + 2 * rx + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + -2 * rx + ' 0Z'; }
  function polyD(pts) { var s = ''; for (var k = 0; k < pts.length; k++) s += (k ? 'L' : 'M') + pts[k][0].toFixed(1) + ' ' + pts[k][1].toFixed(1); return s; }
  function waveP(x0, x1, y, amp, seed) { // a long smooth hilly hem: two or three waves over the width
    var n = Math.max(2, Math.round((x1 - x0) / 6)), out = [];
    for (var j = 0; j <= n; j++) { var t = j / n, x = x0 + (x1 - x0) * t; out.push([x, y + amp * (Math.sin(t * Math.PI * 2 * 2.5 + seed) * .7 + Math.sin(t * Math.PI * 2 * 1.2 + seed * 1.7) * .3)]); }
    return out;
  }
  function fieldD(F) { return polyD(waveP(F.x0, F.x1, F.top, F.amp, F.seed)) + 'L' + F.x1 + ' ' + F.bot + 'L' + F.x0 + ' ' + F.bot + 'Z'; }
  function catmull(P, seg) { // Catmull-Rom through points [x, y]
    var out = [], n = P.length;
    for (var i = 0; i < n - 1; i++) {
      var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
      for (var j = 0; j < seg; j++) {
        var t = j / seg, t2 = t * t, t3 = t2 * t, o = [];
        for (var a = 0; a < 2; a++) o.push(.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3));
        out.push(o);
      }
    }
    out.push(P[n - 1].slice());
    return out;
  }
  function bezierPts(flat, seg) { // cubic bezier chain: flat = [x0,y0, c1x,c1y, c2x,c2y, x1,y1, ...]
    var out = [];
    for (var k = 0; k + 6 < flat.length; k += 6) for (var j = 0; j <= seg; j++) {
      var t = j / seg, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      if (j === 0 && k) continue;
      out.push([a * flat[k] + b * flat[k + 2] + c * flat[k + 4] + d * flat[k + 6], a * flat[k + 1] + b * flat[k + 3] + c * flat[k + 5] + d * flat[k + 7]]);
    }
    return out;
  }
  function ripple(pts, amp) { // the running stitch of a river: wave across the ribbon
    var out = [];
    for (var k = 0; k < pts.length; k++) {
      var a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, o = amp * Math.sin(k * .55);
      out.push([pts[k][0] - dy / L * o, pts[k][1] + dx / L * o]);
    }
    return out;
  }
  function pairsOf(flat) { var out = []; for (var i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]); return out; }
  function stopsPts(wide, a, b) { var s = spots(wide), out = []; for (var i = a; i <= b; i++) out.push([s[i].x, s[i].y]); return out; }
  // phone fields from the top down (upper drawn first); laptop fields as listed
  // each field: top border y (wavy hem), bottom = next field's border; upper fields first
  var FIELDS_P = [
    { x0: 0, x1: 400, top: 120, bot: 560, c: '#7fae98', m: 'felt', amp: 18, seed: 1 },
    { x0: 0, x1: 400, top: 520, bot: 870, c: '#e6c3b2', m: 'cotton', amp: 18, seed: 2 },
    { x0: 0, x1: 400, top: 830, bot: 1155, c: '#8d9c58', m: 'corduroy', amp: 18, seed: 3 },
    { x0: 0, x1: 400, top: 1115, bot: 1440, c: '#ead9a8', m: 'linen', p: 'gingham', c2: '#f7eedb', amp: 18, seed: 4 },
    { x0: 0, x1: 400, top: 1400, bot: 1730, c: '#a3b48a', m: 'cotton', amp: 18, seed: 5 }
  ];
  // laptop hills, drawn in this order: each one a closed path (its hem is the top edge)
  var HILLS_L = [
    { b: [1230,40,380,570], d: 'M1240 110C1360 50 1480 80 1620 60V600H1240Z', c: '#b586a2', m: 'tweed' }, // moor
    { b: [-20,40,930,580], d: 'M-20 90C150 40 320 70 480 60C640 50 760 80 860 130C930 240 900 420 840 560C600 620 300 600 -20 590Z', c: '#7fae98', m: 'felt' }, // palace
    { b: [770,45,615,610], d: 'M800 120C900 60 1040 70 1160 60C1290 50 1360 130 1370 260C1380 400 1370 520 1300 620C1100 640 900 640 780 600C850 440 870 260 800 120Z', c: '#e6c3b2', m: 'cotton' }, // grand fair
    { b: [940,430,670,475], d: 'M1000 640C1080 540 1200 590 1290 520C1400 440 1500 500 1620 450V915H960C960 820 950 720 1000 640Z', c: '#8d9c58', m: 'corduroy' }, // long road
    { b: [430,535,640,370], d: 'M470 640C560 560 700 590 820 560C940 530 1030 590 1050 680C1070 780 1010 850 1040 915H490C520 820 430 740 470 640Z', c: '#ead9a8', m: 'linen', p: 'gingham', c2: '#f7eedb' }, // parish fair
    { b: [-20,500,600,405], d: 'M-20 540C120 480 260 530 380 540C480 550 540 620 530 720C520 800 560 860 540 915H-20Z', c: '#a3b48a', m: 'cotton' } // village
  ];
  function reachedOf(st) { var d = st && st.done || {}, n = 0; while (n < 30 && d[n]) n++; return Math.min(5, 1 + Math.floor(n / 6)); } // regions the way has come to
  function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  // the ground with its scenery, world units scaled by sc (device px per world unit); cached by draw()
  function buildGround(wide, sc, reached) {
    var S = wide ? SIZE_L : SIZE_P, c = canvasOf(S[0] * sc, S[1] * sc), g = c.getContext('2d');
    g.setTransform(sc, 0, 0, sc, 0, 0);
    var F = FIELDS_P, sky = wide ? [0, 0, 1600, 62] : [0, 0, 400, 150];
    K.piece(g, rect(sky[0], sky[1], sky[2], sky[3]), { c: '#b9d3dd', m: 'linen', h: 0, e: 0 });
    K.piece(g, wide ? [cloud(250, 28, 44), cloud(1100, 30, 52)] : [cloud(80, 60, 34), cloud(300, 40, 40)], { c: '#f7eedb', m: 'cotton', h: 2.5 });
    if (wide) {
      K.piece(g, rect(0, 60, 1600, 855), { c: '#a3b48a', m: 'cotton', h: 0, e: 0, u: 60 * sc }); // full sage base under the hills
      HILLS_L.forEach(function (hl) {
        var o = { c: hl.c, m: hl.m, h: 1.5 };
        if (hl.p) { o.p = hl.p; o.c2 = hl.c2; }
        crop(g, hl.b[0], hl.b[1], hl.b[2], hl.b[3], function (q) { K.piece(q, hl.d, o); });
        K.thread(g, hl.d, '#fbf3e0', 1.3, 6, 4, 6);
      });
    } else F.forEach(function (f) {
      var o = { c: f.c, m: f.m, h: 1.5 };
      if (f.p) { o.p = f.p; o.c2 = f.c2; }
      crop(g, 0, f.top - 26, 400, f.bot - f.top + 32, function (q) { K.piece(q, fieldD(f), o); });
      K.thread(g, polyD(waveP(f.x0, f.x1, f.top, f.amp, f.seed)), '#fbf3e0', 1.3, 6, 4);
    });
    if (!wide) {
      crop(g, 290, 885, 110, 165, function (q) { K.piece(q, fieldD({ x0: 300, x1: 400, top: 900, bot: 1040, amp: 6, seed: 7 }), { c: '#b586a2', m: 'tweed', h: 1.5 }); });
      crop(g, 120, 255, 160, 90, function (q) { K.piece(q, ell(200, 300, 70, 36), { c: '#c9a5bd', m: 'cotton', h: 1.2 }); });
    } else {
      crop(g, 400, 300, 320, 120, function (q) { K.piece(q, ell(560, 360, 150, 50), { c: '#c9a5bd', m: 'cotton', h: 1.2 }); });
    }
    // the street of the grand fair, under its stops
    K.piece(g, polyD(catmull(stopsPts(wide, 18, 23), 10)), { w: 24, c: '#a9b3bd', m: 'felt', h: 1.5 });
    // the river in the long road region
    var R = wide ? bezierPts([1080, 560, 1110, 640, 1060, 700, 1110, 760, 1150, 810, 1120, 860, 1150, 915], 10) : catmull(pairsOf([-10, 1062, 120, 1046, 260, 1024, 410, 998]), 8);
    K.piece(g, polyD(R), { w: 46, c: '#6f93b5', m: 'denim', h: 1.5 });
    K.thread(g, polyD(ripple(R, 9)), '#f7eedb', 1.6, 6, 5);
    return c;
  }
  // a cloth piece costs as much as its canvas is large: draw it on a canvas of its own size and lay that down
  function crop(g, x, y, w, h, f) { var k = g.getTransform().a, c = canvasOf(w * k, h * k), q = c.getContext('2d'); q.setTransform(k, 0, 0, k, -x * k, -y * k); f(q); g.drawImage(c, x, y, c.width / k, c.height / k); }
  var sprites = {};
  function sprite(g, key, x, y, r, f) { // a small round thing drawn once per scale around 0,0, then copied
    var k = g.getTransform().a, id = key + '@' + k.toFixed(3); if (!sprites[id]) { var c = canvasOf(2 * r * k, 2 * r * k), q = c.getContext('2d'); q.setTransform(k, 0, 0, k, r * k, r * k); f(q); sprites[id] = c; }
    g.drawImage(sprites[id], x - r, y - r, 2 * r, 2 * r);
  }
  var cache = null;
  function grow(ca, reached, canvas, again) { // opt.live: houses and trees come one after the other, 30 ms at a time, the map can be used at once
    clearTimeout(ca.tm); ca.tm = setTimeout(function () {
      if (ca !== cache || !canvas.isConnected) return; var t = performance.now(); while (ca.things.length && performance.now() - t < 30) JYSCENE.one(ca.c.getContext('2d'), ca.things.shift(), reached); again();
    }, 0);
  }
  // draws the map into canvas: opt = {w: css width, sew: 0..1 or null, dpr, live}; returns the css size
  function draw(canvas, wide, st, opt) {
    opt = opt || {};
    var S = size(wide), dpr = opt.dpr || Math.min(2, window.devicePixelRatio || 1), w = opt.w || S[0], s = w / S[0], H = S[1] * s;
    var reached = reachedOf(st), key = (wide ? 'L' : 'P') + ':' + w + ':' + dpr + ':' + reached;
    if (!cache || cache.key !== key) {
      cache = { key: key, c: buildGround(wide, s * dpr, reached), way: canvasOf(S[0] * s * dpr, S[1] * s * dpr), things: window.JYSCENE ? JYSCENE.list(wide) : [] };
      var wg = cache.way.getContext('2d'), all = []; wg.setTransform(s * dpr, 0, 0, s * dpr, 0, 0); sections(wide).forEach(function (q) { all = all.concat(q); }); K.piece(wg, polyD(all), { w: 16, c: C.cream, m: 'felt', h: 1.2 }); // the felt path under the whole way
    }
    if (!opt.live) while (cache.things.length) JYSCENE.one(cache.c.getContext('2d'), cache.things.shift(), reached);
    else if (cache.things.length) grow(cache, reached, canvas, function () { draw(canvas, wide, st, opt); });
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = H + 'px';
    var g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cache.c, 0, 0); g.drawImage(cache.way, 0, 0);
    g.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    var sp = spots(wide), walk = 0;
    while (walk < sp.length && st && st.done && st.done[walk]) walk++; // consecutive stops walked
    drawWay(g, wide, walk, opt.sew == null ? null : opt.sew);
    drawStops(g, wide, st, sp, walk);
    return { width: w, height: H };
  }

  // ---------- the sewn way: Catmull-Rom through the stops, one path per section
  var SEG = 10, needleC = null, bossC = {};
  function sections(wide) { // section k runs from stop k to stop k+1
    var P = stopsPts(wide, 0, spots(wide).length - 1), pts = catmull(P, SEG), out = [];
    for (var k = 0; k + 1 < P.length; k++) out.push(pts.slice(k * SEG, (k + 1) * SEG + 1));
    return out;
  }
  function drawWay(g, wide, walk, sew) {
    var secs = sections(wide), walked = [], ahead = [];
    secs.forEach(function (s, k) {
      if (k < walk - 1) walked.push(s);
      else if (k === walk - 1 && sew != null) { // the newest section, sewn only to the share sew
        var cut = Math.max(2, Math.round(s.length * Math.max(0, Math.min(1, sew)))); walked.push(s.slice(0, cut)); ahead.push(s.slice(cut - 1));
      } else ahead.push(s);
    });
    walked.forEach(function (s) {
      var d = polyD(s);
      g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(70,28,22,.32)'; g.lineWidth = 7; g.translate(.8, 1.4); g.stroke(new Path2D(d)); g.restore();
      K.thread(g, d, '#b9473c', 5, 13, 7);
    });
    if (ahead.length) { // part ahead: an unbroken tailor's chalk line
      var a = []; ahead.forEach(function (s) { a = a.concat(s); });
      g.save(); g.globalAlpha = .7; g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke(new Path2D(polyD(a))); g.restore();
    }
    if (walked.length) { // the needle lies along the way at the end of the sewn part, its thread tail loose
      var lw = walked[walked.length - 1], tip = lw[lw.length - 1], pv = lw[Math.max(0, lw.length - 4)], ang = Math.atan2(tip[1] - pv[1], tip[0] - pv[0]);
      if (!needleC) needleC = K.art('needle', 100, 100);
      g.save(); g.translate(tip[0], tip[1]); g.rotate(ang - Math.PI / 2); g.drawImage(needleC, -22, -22, 44, 44); g.restore();
    }
  }

  // ---------- stops: felt discs, numbers in ink or cream, stars earned, bosses as rival faces
  function popcount(b) { var n = 0; for (; b; b >>= 1) n += b & 1; return n; }
  function drawStops(g, wide, st, sp, walk) {
    var d = st && st.done || {}, next = walk < sp.length ? walk : -1, r = wide ? 24 : 21;
    sp.forEach(function (p) {
      var e = d[p.i], won = !!e && e.w >= 0, walked = !!e, rr = r, ink = C.ink, base = C.cream;
      if (p.i === next) { // next stop: radius 27, saffron rim 5 wide
        g.fillStyle = C.saffron; g.beginPath(); g.arc(p.x, p.y, 27, 0, Math.PI * 2); g.fill();
        g.fillStyle = C.cream; g.beginPath(); g.arc(p.x, p.y, 22, 0, Math.PI * 2); g.fill();
      }
      if (won) base = MAIN[Math.floor(p.i / 6)], ink = C.cream;
      else if (walked) base = C.sand;
      if (p.boss) { // the felt face of the rival with a small cream label below
        var nm = rivalOf(p.i);
        if (!bossC[nm]) bossC[nm] = K.art('doll:' + nm, 58, 58);
        g.drawImage(bossC[nm], p.x - 29, p.y - 29, 58, 58);
      } else {
        var rimC = won || walked ? '#fbf3e0' : '#8a5a3a';
        sprite(g, 'disc' + base + rr, p.x, p.y, rr + 6, function (q) { K.piece(q, ell(0, 0, rr, rr), { c: base, m: 'felt', h: 1.2, s: rimC, i: 3, sw: 1.2 }); });
      }
      g.save(); g.font = 'bold 17px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      var label = String(p.i + 1);
      if (p.boss) { var lw = g.measureText(label).width + 8; g.fillStyle = C.cream; g.fillRect(p.x - lw / 2, p.y + 33, lw, 20); g.fillStyle = C.ink; g.fillText(label, p.x, p.y + 43); }
      else { g.fillStyle = ink; g.fillText(label, p.x, p.y + 1); }
      g.restore();
      var ec = e ? popcount(e.s) : 0;
      for (var j = 0; j < ec; j++) sprite(g, 'star', p.x - (ec - 1) * 7.5 + j * 15, p.y + (p.boss ? 62 : r + 9), 11, function (q) { K.piece(q, star(0, 0, 7), { c: C.saffron, m: 'felt', h: 1.2, e: 1 }); });
    });
  }
  function rivalOf(i) { var J = window.JOURNEY, s = J && J.stops && J.stops[i]; return s && s.rival || 'tilly'; }

  window.JYMAP = { PAL: PAL, MAIN: MAIN, CODE: CODE, FONT: FONT, block: block, quilt: quilt, size: size, spots: spots, draw: draw };
})();

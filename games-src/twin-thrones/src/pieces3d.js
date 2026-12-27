/* Twin Thrones in 3D, the pieces: every building, wonder and soldier is cut from six-sided prisms, boxes and roofs like the pictures of the journey map (place.js).
   A piece is a plain list of triangles {p, n, c} in its own units (a plot is 1 wide, a wonder 2), so a whole city can be joined into one drawing. (FLAG: ?look=3d) */
var TT3P = (function () { 'use strict';
  var T = THREE, STONE = '#9a9fa8', SAND = '#dcc79c', WOOD = '#8a5a34', WALL = '#efe0bd', GOLD = '#f2b52c', LEAF = '#3a9a55', DOOR = '#5b3a26', GLASS = '#58c4e6', CREAM = '#fbf2dc';
  var KIND = { brown: '#a8703c', grey: '#9ca0a6', blue: '#3b78c9', green: '#2f8d50', yellow: '#e9b430', red: '#cc3a2c', purple: '#8250b3', senate: '#8f4aa5' }, cache = {};
  function tint3(c) { if (!cache[c]) { var q = new T.Color(c); cache[c] = [q.r, q.g, q.b]; } return cache[c]; }
  function newPiece() { return { p: [], n: [], c: [], o: [0, 0, 0, 1, 0] }; }
  // where the next shapes stand: x, y, z, size, turn
  function stand(S, x, y, z, k, a) { S.o = [x, y, z, k == null ? 1 : k, a || 0]; return S; }
  function tri3(S, a, b, c, col, f) {
    var o = S.o, s = Math.sin(o[4]), k = Math.cos(o[4]), q = [a, b, c].map(function (v) { return [o[0] + (v[0] * k + v[2] * s) * o[3], o[1] + v[1] * o[3], o[2] + (v[2] * k - v[0] * s) * o[3]]; });
    var u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], w = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-9) return; var t = tint3(col); f = f || 1;
    q.forEach(function (v) { S.p.push(v[0], v[1], v[2]); S.n.push(n[0] / l, n[1] / l, n[2] / l); S.c.push(t[0] * f, t[1] * f, t[2] * f); });
  }
  function quad3(S, a, b, c, d, col, f) { tri3(S, a, b, c, col, f); tri3(S, a, c, d, col, f); }
  // n sides, radius r below and q above (0 = a point), height h; m stretches it in depth
  function drum(S, n, x, y, z, r, q, h, col, a, m, flat) {
    a = a == null ? Math.PI / n : a; m = m || 1; var A = [], B = [], i;
    for (i = 0; i < n; i++) { var t = a + i * 2 * Math.PI / n, s = Math.sin(t), c = Math.cos(t) * m; A.push([x + s * r, y, z + c * r]); B.push([x + s * q, y + h, z + c * q]); }
    for (i = 0; i < n; i++) { var j = (i + 1) % n, f = flat ? 1 : .95 + .1 * ((i * 7 + 3) % 5) / 4; if (q > 0) quad3(S, A[i], A[j], B[j], B[i], col, f); else tri3(S, A[i], A[j], [x, y + h, z], col, f); }
    if (q > 0) for (i = 1; i < n - 1; i++) tri3(S, B[0], B[i], B[i + 1], col, 1.05);
  }
  function box3(S, x, y, z, w, h, d, col) { var a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    quad3(S, [a, y, f], [b, y, f], [b, t, f], [a, t, f], col); quad3(S, [b, y, e], [a, y, e], [a, t, e], [b, t, e], col); quad3(S, [b, y, f], [b, y, e], [b, t, e], [b, t, f], col, .92); quad3(S, [a, y, e], [a, y, f], [a, t, f], [a, t, e], col, 1.04); quad3(S, [a, t, f], [b, t, f], [b, t, e], [a, t, e], col, 1.06); }
  // a roof with its ridge from left to right (or front to back)
  function ridge(S, x, y, z, w, h, d, col, deep) { var a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h;
    if (deep) { quad3(S, [a, y, e], [a, y, f], [x, t, f], [x, t, e], col, 1.08); quad3(S, [b, y, f], [b, y, e], [x, t, e], [x, t, f], col, .86); tri3(S, [a, y, f], [b, y, f], [x, t, f], CREAM); tri3(S, [b, y, e], [a, y, e], [x, t, e], CREAM); }
    else { quad3(S, [a, y, f], [b, y, f], [b, t, z], [a, t, z], col, 1.04); quad3(S, [b, y, e], [a, y, e], [a, t, z], [b, t, z], col, .84); tri3(S, [b, y, f], [b, y, e], [b, t, z], CREAM, .9); tri3(S, [a, y, e], [a, y, f], [a, t, z], CREAM); } }
  function domed(S, x, y, z, r, col) { drum(S, 8, x, y, z, r, r * .86, r * .42, col); drum(S, 8, x, y + r * .42, z, r * .86, r * .48, r * .36, col); drum(S, 8, x, y + r * .78, z, r * .48, 0, r * .2, col); drum(S, 4, x, y + r * .92, z, r * .09, 0, r * .42, GOLD); }
  function fir(S, x, z, k, col) { col = col || LEAF; drum(S, 5, x, 0, z, .05 * k, .05 * k, .16 * k, WOOD); drum(S, 6, x, .12 * k, z, .22 * k, 0, .34 * k, col); drum(S, 6, x, .3 * k, z, .17 * k, 0, .32 * k, col, 0); }
  function boulder(S, x, z, k, col) { drum(S, 6, x, 0, z, .24 * k, .15 * k, .26 * k, col || STONE, x * 9, .85); }
  function pennant(S, x, y, z, h, col) { drum(S, 4, x, y, z, .022, .022, h, WOOD); quad3(S, [x, y + h * .62, z], [x + .26, y + h * .74, z], [x + .26, y + h * .9, z], [x, y + h, z], col); quad3(S, [x, y + h, z], [x + .26, y + h * .9, z], [x + .26, y + h * .74, z], [x, y + h * .62, z], col, .9); }
  function pillars(S, x, y, z, w, n, h, r) { for (var i = 0; i < n; i++) drum(S, 6, x - w / 2 + w * i / (n - 1), y, z, r, r * .86, h, CREAM); }
  function fort3(S, x, z, r, h, roof, st) { st = st || STONE; drum(S, 6, x, 0, z, r, r * .92, h, st); drum(S, 6, x, h, z, r * 1.18, r * 1.18, .1, st); if (roof) drum(S, 6, x, h + .1, z, r * 1.32, 0, r * 1.9, roof); else for (var i = 0; i < 6; i++) box3(S, x + Math.sin(i * 1.047) * r, h + .1, z + Math.cos(i * 1.047) * r, .1, .1, .1, st); box3(S, x, h * .5, z + r * .84, r * .34, h * .26, .04, '#3a3440'); }
  function cottage(S, x, z, w, h, d, roof, wall) { box3(S, x, 0, z, w, h, d, wall || WALL); ridge(S, x, h, z, w + .12, h * .8, d + .14, roof); box3(S, x - w * .16, 0, z + d / 2, w * .24, h * .66, .03, DOOR); box3(S, x + w * .24, h * .4, z + d / 2, w * .18, h * .3, .03, '#ffe09a'); }
  function temple(S, x, z, w, d, h, roof) { box3(S, x, 0, z, w + .14, .08, d + .14, STONE); box3(S, x, .08, z - .04, w * .72, h, d * .62, WALL); pillars(S, x, .08, z + d * .42, w * .86, w > .7 ? 4 : 3, h, .055); box3(S, x, h + .08, z, w + .06, .06, d + .04, CREAM); ridge(S, x, h + .14, z, w + .12, h * .5, d + .1, roof, true); }

  // ---------- one building for each kind of card; what it makes, or how strong it is, changes the shape
  var BUILD = {
    brown: function (S, c) {
      var g = c.prod ? Object.keys(c.prod)[0] : 'wood', two = c.prod && c.prod[g] > 1;
      if (g === 'wood') { [[-.2, 0], [.02, 0], [-.09, .13]].concat(two ? [[.24, 0], [.13, .13]] : []).forEach(function (q) { box3(S, q[0], q[1], .16, .17, .13, .5, '#b77a43'); box3(S, q[0], q[1] + .02, .415, .12, .09, .02, '#f1cf95'); }); fir(S, -.26, -.24, 1.15); fir(S, .16, -.28, 1.35); if (!two) fir(S, .33, .06, .8); }
      else if (g === 'clay') { drum(S, 7, -.1, 0, -.1, .3, .25, .26, '#c1623f'); drum(S, 7, -.1, .26, -.1, .25, .1, .22, '#cf7650'); drum(S, 6, -.1, .48, -.1, .1, .1, .12, '#8a4a34'); box3(S, -.1, 0, .16, .14, .16, .06, '#ffb14a'); [[.26, .2], [.28, -.08]].slice(0, two ? 2 : 1).forEach(function (q) { box3(S, q[0], 0, q[1], .26, .12, .2, '#d98056'); box3(S, q[0], .12, q[1], .17, .09, .17, '#c1623f'); }); }
      else { boulder(S, -.2, -.14, 1.35, '#a9aeb6'); boulder(S, .16, -.22, 1.05, '#8d929b'); box3(S, .2, 0, .2, .26, .2, .22, '#c3c7cd'); box3(S, -.14, 0, .26, .22, .16, .2, '#b2b6bd'); if (two) box3(S, .19, .2, .2, .2, .14, .18, '#d5d8dc'); }
    },
    grey: function (S, c) {
      if (c.prod && c.prod.glass) { drum(S, 7, -.1, 0, -.06, .27, .2, .28, '#c9b79a'); drum(S, 7, -.1, .28, -.06, .2, .08, .2, '#b59d7c'); box3(S, -.1, 0, .16, .14, .15, .08, '#ff9d3c'); [[.2, .22, .8], [.33, .02, 1.1], [.12, .32, .6]].forEach(function (q) { drum(S, 6, q[0], 0, q[1], .075 * q[2], .06 * q[2], .16 * q[2], GLASS); drum(S, 6, q[0], .16 * q[2], q[1], .03 * q[2], .03 * q[2], .08 * q[2], '#bff0ff'); }); }
      else { [-.3, .3].forEach(function (x) { box3(S, x, 0, 0, .05, .5, .05, WOOD); }); box3(S, 0, .46, 0, .7, .05, .05, WOOD); [-.19, 0, .19].forEach(function (x, i) { box3(S, x, .1, .03, .15, .36, .02, i % 2 ? '#f0dfa4' : '#fdf0c4'); }); [-.2, -.08, .04].forEach(function (x) { drum(S, 5, x, 0, .3, .03, .06, .22, '#7fae57'); }); drum(S, 6, .26, 0, .28, .07, .07, .2, '#f0dfa4'); }
    },
    blue: function (S, c) {
      var v = c.vp || 3, B = KIND.blue;
      if (v <= 3) { temple(S, 0, 0, .6, .56, .3, B); }
      else if (v <= 5) { temple(S, 0, -.02, .74, .62, .38, B); pennant(S, .4, 0, .34, .5, GOLD); }
      else { box3(S, 0, 0, 0, .84, .1, .74, STONE); box3(S, 0, .1, 0, .64, .34, .5, WALL); pillars(S, 0, .1, .3, .56, 4, .34, .045); box3(S, 0, .44, .04, .74, .06, .64, CREAM); domed(S, 0, .5, 0, .27, B); [-.36, .36].forEach(function (x) { drum(S, 6, x, .1, -.2, .09, .08, .5, WALL); drum(S, 6, x, .6, -.2, .13, 0, .24, B); }); }
    },
    green: function (S, c) {
      var G = KIND.green, big = (c.vp || 0) > 1; cottage(S, -.1, 0, .5, .32, .46, G); drum(S, 6, .26, 0, -.08, .15, .13, big ? .66 : .5, WALL); drum(S, 6, .26, big ? .66 : .5, -.08, .21, 0, .3, G);
      if (c.sci === 'globe') drum(S, 8, .26, 1, -.08, .1, .1, .14, GLASS); else drum(S, 5, .26, big ? .94 : .78, -.08, .05, 0, .12, GOLD);
      drum(S, 6, .24, 0, .26, .12, .12, .09, '#caa06a'); drum(S, 6, .24, .09, .26, .1, 0, .12, LEAF);
    },
    yellow: function (S, c) {
      var Y = KIND.yellow;
      if (c.price || c.perCol || c.perWonder) { cottage(S, -.04, -.08, .66, .32, .42, Y); [[-.28, .26], [.02, .3], [.28, .24]].forEach(function (q, i) { box3(S, q[0], 0, q[1], .17, .15, .15, i % 2 ? '#c98a4c' : WOOD); }); if (c.age === 3) pennant(S, .38, 0, -.2, .8, Y); }
      else { [-.3, .3].forEach(function (x) { [-.2, .22].forEach(function (z) { box3(S, x, 0, z, .05, .36, .05, WOOD); }); }); box3(S, 0, 0, .14, .56, .17, .16, '#b77a4c'); for (var i = 0; i < 5; i++) { var a = -.4 + i * .16, k = i % 2 ? CREAM : Y; quad3(S, [a, .33, .36], [a + .16, .33, .36], [a + .16, .55, -.04], [a, .55, -.04], k, 1.05); quad3(S, [a + .16, .36, -.32], [a, .36, -.32], [a, .55, -.04], [a + .16, .55, -.04], k, .86); } [[-.16, '#d2452f'], [.02, GOLD], [.18, LEAF]].forEach(function (q) { drum(S, 6, q[0], .17, .14, .07, .04, .07, q[1]); }); }
    },
    red: function (S, c) {
      var R = KIND.red, n = c.shields || 1;
      if (n === 1) { drum(S, 4, -.1, 0, -.04, .34, 0, .5, R, 0); box3(S, -.1, 0, .2, .1, .2, .06, '#4a2320'); for (var i = 0; i < 5; i++) drum(S, 5, .22 + (i > 2 ? .12 : 0), 0, -.3 + i * .15, .05, .03, .34, WOOD); pennant(S, -.38, 0, .28, .6, R); }
      else if (n === 2) { fort3(S, -.18, -.06, .2, .58, R); box3(S, .18, 0, -.06, .4, .32, .2, STONE); [.06, .2, .34].forEach(function (x) { box3(S, x, .32, -.06, .09, .09, .2, STONE); }); drum(S, 6, .2, .1, .07, .11, .11, .02, GOLD); }
      else { fort3(S, -.28, -.08, .17, .62, R); fort3(S, .28, -.08, .17, .62, R); box3(S, 0, 0, -.04, .46, .42, .24, STONE); box3(S, 0, 0, .09, .2, .28, .03, DOOR); [-.14, 0, .14].forEach(function (x) { box3(S, x, .42, -.04, .09, .1, .24, STONE); }); pennant(S, 0, .42, -.1, .55, R); }
    },
    purple: function (S) { var V = KIND.purple; box3(S, 0, 0, 0, .76, .08, .66, STONE); box3(S, 0, .08, -.02, .6, .42, .46, WALL); ridge(S, 0, .5, -.02, .74, .34, .6, V, true); box3(S, 0, .08, .22, .16, .28, .03, DOOR); [-.2, .2].forEach(function (x) { box3(S, x, .16, .22, .11, .3, .02, V); }); drum(S, 6, 0, .84, .1, .06, 0, .16, GOLD); pennant(S, .36, .08, .3, .7, V); },
    senate: function (S) { drum(S, 8, 0, 0, 0, .4, .4, .08, STONE); drum(S, 8, 0, .08, 0, .28, .28, .08, CREAM); drum(S, 6, 0, .16, 0, .12, .1, .2, KIND.senate); drum(S, 6, 0, .36, 0, .08, .06, .16, '#e9b48c'); pillars(S, 0, .08, -.26, .56, 4, .4, .04); }
  };
  function cardPiece(c, x, z, k) { var S = newPiece(), a = 0; stand(S, x, 0, z, k, a); drum(S, 6, 0, 0, 0, .56, .53, .05, KIND[c.col] || STONE, 0, .92); drum(S, 6, 0, .05, 0, .49, .48, .02, '#b9c25a', 0, .92); stand(S, x, .07 * k, z, k, a); (BUILD[c.col] || BUILD.purple)(S, c); return S; }

  // ---------- the wonders: each in three stages that rise one after the other (A the foot, B the body, C the crown)
  var WOND = {
    'bronze-titan': function (A, B, C) { [-.36, .36].forEach(function (x) { box3(A, x, 0, 0, .36, .34, .5, STONE); box3(A, x, .34, 0, .28, .1, .4, CREAM); drum(B, 6, x * .72, .4, 0, .12, .11, .62, '#c77f3a'); }); drum(B, 6, 0, .95, 0, .27, .34, .5, '#d38d44'); drum(C, 6, 0, 1.45, 0, .14, .13, .26, '#dc9a50'); drum(C, 6, 0, 1.68, 0, .17, 0, .2, GOLD); box3(C, .38, 1.2, 0, .12, .62, .12, '#c77f3a'); drum(C, 6, .38, 1.82, 0, .12, 0, .26, '#ff9d3c'); drum(C, 8, -.42, .95, .1, .22, .22, .06, GOLD); },
    'sky-tomb': function (A, B, C) { drum(A, 4, 0, 0, 0, 1.25, 1.12, .34, SAND); drum(A, 4, 0, .34, 0, 1, .88, .32, '#e6d3aa'); drum(B, 4, 0, .66, 0, .76, .64, .32, SAND); drum(B, 4, 0, .98, 0, .52, .4, .3, '#e6d3aa'); drum(C, 4, 0, 1.28, 0, .32, 0, .4, GOLD); box3(A, 0, 0, .84, .24, .34, .2, DOOR); },
    'moon-grove': function (A, B, C) { drum(A, 8, 0, 0, 0, .95, .92, .12, '#6fae6a'); [[-.7, .2], [.72, .1], [-.5, -.5], [.52, -.52]].forEach(function (q) { stand(B, B.o[0], .1 * B.o[3], B.o[2], B.o[3], 0); fir(B, q[0], q[1], 2.1, '#3f8f86'); }); stand(B, B.o[0], 0, B.o[2], B.o[3], 0); box3(B, 0, .12, .02, .84, .1, .74, CREAM); box3(B, 0, .22, -.04, .56, .44, .44, '#f4f1ea'); pillars(B, 0, .22, .3, .66, 4, .44, .055); ridge(C, 0, .66, .02, .9, .34, .82, '#8fa9c9', true); drum(C, 8, 0, .98, .1, .2, .2, .06, '#f4f7fb'); drum(C, 8, 0, 1.04, .1, .14, .1, .2, '#dfe8f3'); },
    'terraced-orchard': function (A, B, C) { box3(A, 0, 0, 0, 1.7, .36, 1.4, SAND); [-.7, -.35, 0, .35, .7].forEach(function (x) { fir2(A, x, .36, .52, .8); }); box3(B, 0, .36, -.16, 1.2, .38, .95, '#e6d3aa'); [-.45, -.15, .15, .45].forEach(function (x) { fir2(B, x, .74, .18, .8); }); box3(C, 0, .74, -.32, .72, .38, .5, SAND); [-.22, 0, .22].forEach(function (x) { fir2(C, x, 1.12, -.26, 1); }); box3(B, 0, .02, .5, .16, .74, .45, GLASS); },
    'archive-of-dust': function (A, B, C) { box3(A, 0, 0, 0, 1.7, .14, 1.2, STONE); box3(A, 0, .14, 0, 1.55, .08, 1.05, CREAM); box3(B, 0, .22, -.12, 1.3, .7, .7, WALL); pillars(B, 0, .22, .36, 1.4, 6, .7, .07); [-.4, 0, .4].forEach(function (x) { box3(B, x, .3, .24, .22, .46, .03, '#c98a4c'); }); box3(C, 0, .92, 0, 1.6, .1, 1.05, CREAM); ridge(C, 0, 1.02, 0, 1.66, .42, 1.1, KIND.green); drum(C, 6, 0, 1.4, .1, .09, 0, .3, GOLD); },
    'marble-barrow': function (A, B, C) { box3(A, 0, 0, 0, 1.4, .3, 1.2, '#e8e4da'); box3(A, 0, 0, .66, .4, .2, .2, CREAM); box3(B, 0, .3, 0, .9, .56, .8, '#f7f4ec'); pillars(B, 0, .3, .48, 1.05, 5, .56, .06); [-.58, .58].forEach(function (x) { drum(B, 6, x, .3, .4, .09, .05, .34, '#cfd4da'); }); box3(C, 0, .86, 0, 1.2, .08, 1.08, '#e8e4da'); drum(C, 4, 0, .94, 0, .78, .2, .5, '#dfe3e8'); box3(C, 0, 1.44, 0, .24, .16, .24, GOLD); },
    'stone-riddle': function (A, B, C) { box3(A, 0, 0, 0, 1.7, .12, 1.2, SAND); box3(A, -.42, .12, .1, 1, .2, .6, '#d9b978'); [-.06, .3].forEach(function (z) { box3(A, .5, .12, z, .74, .18, .18, '#d9b978'); }); box3(B, -.4, .3, .1, .9, .42, .52, '#e2c588'); drum(B, 6, .1, .3, .1, .34, .3, .56, '#d9b978'); drum(C, 6, .16, .84, .1, .22, .22, .36, '#eccf96'); drum(C, 4, .13, .76, .06, .42, .24, .5, KIND.blue, null, .8); drum(C, 6, .3, .86, .1, .17, .17, .32, '#f0d9a6'); drum(C, 4, .14, 1.26, .08, .2, .1, .1, GOLD); },
    'beacon-isle': function (A, B, C) { drum(A, 8, 0, 0, 0, .95, .92, .06, '#4fa9cc'); drum(A, 7, 0, .06, 0, .7, .52, .24, STONE); box3(A, 0, .3, 0, .66, .26, .66, SAND); drum(B, 6, 0, .56, 0, .28, .2, .8, CREAM); drum(B, 6, 0, .82, 0, .26, .245, .16, KIND.red); drum(C, 6, 0, 1.36, 0, .28, .28, .07, STONE); drum(C, 6, 0, 1.43, 0, .15, .15, .22, '#ffd65c'); drum(C, 6, 0, 1.65, 0, .25, 0, .26, '#e08a33'); },
    'grand-arena': function (A, B, C) { ring3(A, 0, .95, .72, .42, SAND, DOOR); drum(A, 12, 0, 0, 0, .7, .7, .04, '#f0d9a0'); ring3(B, .42, .9, .7, .36, '#e6d3aa', '#7a5a3c'); ring3(C, .78, .86, .72, .1, CREAM, null); for (var i = 0; i < 5; i++) { var a = 2.2 + i * .94; pennant(C, Math.sin(a) * .78, .88, Math.cos(a) * .72, .46, i % 2 ? GOLD : KIND.red); } },
    'thunder-idol': function (A, B, C) { box3(A, 0, 0, 0, 1.5, .16, 1.2, STONE); box3(A, 0, .16, -.1, .72, .36, .6, CREAM); box3(A, 0, .16, .34, .5, .16, .3, GOLD); pillars(A, 0, .16, -.48, 1.3, 5, 1, .07); box3(B, 0, .52, -.24, .6, .56, .24, '#e9d9b0'); drum(B, 6, 0, .52, -.02, .28, .24, .5, '#f0c95c'); drum(C, 6, 0, 1.02, -.02, .15, .14, .26, '#e9b48c'); drum(C, 6, 0, 1.24, -.02, .19, .08, .12, GOLD); box3(C, 0, 1.16, -.48, 1.46, .1, .3, CREAM); box3(C, .36, .9, .06, .08, .5, .08, '#fff3a0'); box3(C, .44, 1.34, .06, .08, .34, .08, '#fff3a0'); },
    'merchant-road': function (A, B, C) { box3(A, 0, 0, 0, 1.8, .06, .7, '#e4d3ad'); box3(A, -.5, 0, -.1, .3, .7, .5, SAND); box3(A, .5, 0, -.1, .3, .7, .5, SAND); [-.8, .8].forEach(function (x) { box3(A, x, .06, .3, .16, .2, .16, STONE); drum(B, 6, x, .26, .3, .08, .05, .34, '#d79a3a'); }); drum(B, 6, 0, .06, .3, .1, .08, .16, '#a8703c'); box3(B, 0, .7, -.1, 1.4, .28, .54, '#e6d3aa'); box3(C, 0, .98, -.1, 1.2, .1, .44, CREAM); ridge(C, 0, 1.08, -.1, 1.3, .3, .54, KIND.yellow); pennant(C, -.6, .98, -.1, .7, KIND.yellow); pennant(C, .6, .98, -.1, .7, KIND.yellow); },
    'sunken-harbor': function (A, B, C) { box3(A, 0, 0, 0, 1.8, .1, 1.3, SAND); box3(A, .06, .1, .1, 1.3, .02, .86, '#3f9fc4'); box3(A, -.74, .1, 0, .26, .2, 1.2, STONE); box3(B, .2, .12, .2, .5, .13, .22, WOOD); box3(B, .2, .25, .2, .03, .6, .03, DOOR); quad3(B, [.22, .36, .2], [.56, .42, .2], [.5, .74, .2], [.22, .84, .2], CREAM); cottage3(B, .1, -.46, .9, .4, .3, '#3a9ab0'); fort3(C, -.74, -.36, .17, 1.05, '#3a9ab0', CREAM); }
  };
  function fir2(S, x, y, z, k) { var o = S.o.slice(); S.o[1] += y * o[3]; fir(S, x, z, k, '#4fae5e'); S.o = o; }
  function cottage3(S, x, z, w, h, d, roof) { var o = S.o.slice(); S.o[1] += .1 * o[3]; cottage(S, x, z, w, h, d, roof); S.o = o; }
  function ring3(S, y, r, q, h, col, arch) { for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, b = a + Math.PI / 6, P = function (t, R, v) { return [Math.sin(t) * R, v, Math.cos(t) * R * .84]; }; quad3(S, P(a, r, y), P(b, r, y), P(b, r, y + h), P(a, r, y + h), col, i % 2 ? .98 : 1.04); quad3(S, P(b, q, y), P(a, q, y), P(a, q, y + h), P(b, q, y + h), col, .9); quad3(S, P(a, r, y + h), P(b, r, y + h), P(b, q, y + h), P(a, q, y + h), col, 1.08); if (arch) { var m = (a + b) / 2, e = .13; quad3(S, P(m - e, r + .01, y + .02), P(m + e, r + .01, y + .02), P(m + e, r + .01, y + h * .74), P(m - e, r + .01, y + h * .74), arch); } } }
  // the three stages of a wonder; one from an add-on box without a shape of its own becomes a hall with a tower
  function wonderPiece(id, x, z, k) { var L = [newPiece(), newPiece(), newPiece()], f = WOND[id.replace(/^w-/, '').replace(/-b$/, '')]; L.forEach(function (S) { stand(S, x, .06 * k, z, k); });
    if (f) f(L[0], L[1], L[2]); else { box3(L[0], 0, 0, 0, 1.5, .2, 1.2, STONE); box3(L[1], 0, .2, 0, 1, .6, .8, WALL); pillars(L[1], 0, .2, .46, 1.1, 5, .6, .06); ridge(L[2], 0, .8, 0, 1.2, .36, 1, KIND.senate, true); drum(L[2], 6, 0, 1.14, -.1, .2, .16, .5, CREAM); drum(L[2], 6, 0, 1.64, -.1, .26, 0, .34, GOLD); }
    plinth(L[0], x, z, k, 0); return L; }
  // the building place of a wonder: its poles say "still to come"; kind 2 = it can never be built any more
  function plinth(S, x, z, k, kind) { stand(S, x, 0, z, k); box3(S, 0, 0, 0, 1.92, .06, 1.5, kind === 2 ? '#8f9a63' : '#cfc3a4');
    if (kind === 1) { box3(S, 0, .06, 0, 1.2, .1, .9, '#b9ad8f'); [[-.62, .46], [.62, .46], [-.62, -.46], [.62, -.46]].forEach(function (q) { box3(S, q[0], .06, q[1], .06, .95, .06, WOOD); }); [.46, -.46].forEach(function (d) { [.42, .9].forEach(function (y) { box3(S, 0, y, d, 1.36, .05, .05, '#a8703c'); }); }); box3(S, 0, .9, 0, 1.3, .04, .9, '#c98f54'); box3(S, -.2, .16, .1, .3, .16, .24, '#dcd6c6'); }
    if (kind === 2) { box3(S, -.4, .06, .1, .36, .1, .3, '#a5a48c'); box3(S, .3, .06, -.2, .24, .08, .3, '#a5a48c'); } return S; }

  // ---------- the library: six tall windows, one for each different science symbol (cities3d.js puts the pictures in)
  function libraryPiece(x, z, k) { var S = newPiece(), i; stand(S, x, 0, z, k); box3(S, 0, 0, 0, 3.5, .3, 1.1, STONE); box3(S, 0, .3, 0, 3.4, .12, 1, CREAM); [.1, .2].forEach(function (y, n) { box3(S, 0, 0, .62 - n * .06, 1, .3 - y, .2, CREAM); }); box3(S, 0, .42, -.1, 3.2, .84, .66, '#2f6f49'); for (i = 0; i < 7; i++) drum(S, 6, -1.53 + i * .51, .42, .3, .05, .045, .84, CREAM); box3(S, 0, 1.26, .02, 3.36, .09, .9, CREAM); ridge(S, 0, 1.35, .02, 3.42, .4, .96, '#2f8d50'); [-1.64, 1.64].forEach(function (a) { drum(S, 6, a, 1.38, .02, .08, 0, .26, GOLD); }); return S; }

  // ---------- the road's two gates, the soldier, the field mark
  function gatePiece(x, side, col) { var S = newPiece(); stand(S, x, 0, 0); [-.95, .95].forEach(function (z) { drum(S, 6, 0, 0, z, .36, .33, 1.5, STONE); drum(S, 6, 0, 1.5, z, .43, .43, .14, STONE); drum(S, 6, 0, 1.64, z, .48, 0, .72, col); }); box3(S, 0, 1.02, 0, .4, .36, 1.7, STONE); [-.5, 0, .5].forEach(function (z) { box3(S, 0, 1.38, z, .42, .14, .24, STONE); }); pennant(S, 0, 1.38, -.02, .95, col); return S; }
  function soldierPiece(col) { var S = newPiece(); drum(S, 6, 0, 0, 0, .19, .12, .52, col); drum(S, 6, 0, .52, 0, .115, .11, .19, '#e9b48c'); drum(S, 6, 0, .67, 0, .14, 0, .2, '#d7dbe2'); drum(S, 6, .02, .2, .17, .15, .15, .04, GOLD); drum(S, 4, .2, 0, .04, .02, .02, 1.02, WOOD); drum(S, 4, .2, 1.02, .04, .05, 0, .16, '#eef1f5'); return S; }
  function frontPiece(col) { var S = newPiece(); drum(S, 6, 0, 0, 0, .2, .16, .12, CREAM); drum(S, 6, 0, .1, 0, .045, .04, 1.9, DOOR); quad3(S, [-.42, 1.2, .36], [.42, 1.2, .36], [.42, 1.86, .06], [-.42, 1.86, .06], col, 1.2); [1.26, 1.72].forEach(function (y) { quad3(S, [-.42, y, .345 - (y - 1.2) * .4545 + .02], [.42, y, .345 - (y - 1.2) * .4545 + .02], [.42, y + .08, .345 - (y - 1.12) * .4545 + .02], [-.42, y + .08, .345 - (y - 1.12) * .4545 + .02], GOLD, 1.15); }); quad3(S, [.42, 1.2, .35], [-.42, 1.2, .35], [-.42, 1.86, .05], [.42, 1.86, .05], col); box3(S, 0, 1.84, .02, .96, .07, .07, GOLD); drum(S, 5, 0, 1.96, 0, .1, 0, .2, GOLD); return S; }
  function join3(list) { var g = new T.BufferGeometry(), n = 0; list.forEach(function (S) { n += S.p.length; }); ['p', 'n', 'c'].forEach(function (k, i) { var a = new Float32Array(n), at = 0; list.forEach(function (S) { a.set(S[k], at); at += S[k].length; }); g.setAttribute(['position', 'normal', 'color'][i], new T.BufferAttribute(a, 3)); }); return g; }
  return { KIND: KIND, piece: newPiece, stand: stand, drum: drum, box: box3, quad: quad3, fir: fir, boulder: boulder, card: cardPiece, wonder: wonderPiece, plinth: plinth, library: libraryPiece, gate: gatePiece, soldier: soldierPiece, front: frontPiece, join: join3 };
})();

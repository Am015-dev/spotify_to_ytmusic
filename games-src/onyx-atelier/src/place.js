/* ===== The journey's place: the trade road from the mine to the palace, cut like a gemstone (every slope is a facet). Scenery only, no words.
   wide = laptop, left to right; tall = phone, bottom to top. clear() keeps road, stops, bosses and signs free. (FLAG: none) ===== */
var OPLACE = (function () {
  function n1(v) { return Math.round(v * 10) / 10; }
  function P(a, f, x) { return '<path d="M' + a.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z" fill="' + f + '"' + (x || '') + '/>'; }
  function S(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function R(x, y, w, h, f, r) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + f + '"' + (r ? ' rx="' + r + '"' : '') + '/>'; }
  function E(x, y, a, b, f) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(a) + '" ry="' + n1(b) + '" fill="' + f + '"/>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(c, d, t) { var a = hex(c), b = hex(d); return '#' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function dark(c, t) { return mix(c, '#2a1c10', t); }
  function lite(c, t) { return mix(c, '#fff8e6', t); }
  var SH = 'rgba(42,28,16,.2)', WOOD = '#8a5a30', GOLD = '#e0ad3c', CREAM = '#fbf1dc', GEM = { w: '#dbe8f4', u: '#2f63d6', g: '#14935c', r: '#d4243f', k: '#3c3c48', p: '#f6e4e0', o: '#e7b840' };

  /* ---- things: x = middle, y = where it stands, k = size ---- */
  function peak(x, y, w, h, c, snow) {   // a mountain with three faces and a cut top
    var a = x - w * .5, b = x + w * .5, m = x + w * .08, t = [x - w * .04, y - h], s = P([[a, y], t, [m, y + h * .06]], lite(c, .2)) + P([[m, y + h * .06], t, [b, y]], dark(c, .26)) + P([[a, y], [x - w * .27, y - h * .5], [x - w * .16, y + h * .02]], c) + P([[m, y + h * .06], [x + w * .2, y - h * .46], [b, y]], dark(c, .38));
    if (snow) s += P([t, [x - w * .165, y - h * .72], [x - w * .07, y - h * .66], [x - w * .01, y - h * .76], [x + w * .02, y - h * .7]], '#fdfaf2') + P([t, [x + w * .02, y - h * .7], [x + w * .07, y - h * .75], [x + w * .115, y - h * .7]], '#c9cfd6');
    return s;
  }
  function crystal(x, y, k, c) { return [[-13, 28, 8], [12, 34, 9], [0, 54, 11]].map(function (q) { var a = x + q[0] * k, h = q[1] * k, w = q[2] * k; return P([[a - w, y], [a - w, y - h * .72], [a, y - h], [a, y]], lite(c, .28)) + P([[a, y], [a, y - h], [a + w, y - h * .72], [a + w, y]], dark(c, .2)) + P([[a - w, y - h * .72], [a, y - h], [a, y - h * .62]], lite(c, .6)); }).join(''); }
  function pine(x, y, k, c) { c = c || '#2f7a58'; return E(x + 4 * k, y + 1, 15 * k, 4 * k, SH) + R(x - 2.5 * k, y - 9 * k, 5 * k, 9 * k, '#6b4423') + [[15, 8, 32], [11, 24, 46]].map(function (q) { return P([[x - q[0] * k, y - q[1] * k], [x, y - q[2] * k], [x + 2 * k, y - (q[1] - 3) * k]], lite(c, .2)) + P([[x + 2 * k, y - (q[1] - 3) * k], [x, y - q[2] * k], [x + q[0] * k, y - q[1] * k]], dark(c, .24)); }).join(''); }
  function tree(x, y, k, c) {   // a round crown, cut like a stone
    c = c || '#5f9a4c'; var r = 17 * k, cy = y - 27 * k, o = [], i; for (i = 0; i < 8; i++) o.push([x + Math.cos(i * .7854 + .39) * r, cy + Math.sin(i * .7854 + .39) * r]);
    var t = o.map(function (p) { return [x - 2 * k + (p[0] - x) * .5, cy - 2 * k + (p[1] - cy) * .5]; }), s = E(x + 4 * k, y + 1, 15 * k, 4.5 * k, SH) + R(x - 3 * k, y - 14 * k, 6 * k, 14 * k, '#6b4423') + P(o, c);
    for (i = 0; i < 8; i++) { var j = (i + 1) % 8, my = Math.sin(i * .7854 + .785); s += P([o[i], o[j], t[j], t[i]], my < -.3 ? lite(c, .34) : my > .3 ? dark(c, .28) : i < 2 || i > 6 ? dark(c, .12) : lite(c, .12)); } return s + P(t, lite(c, .16));
  }
  function win(x, y, w, h, on) { return R(x, y, w, h, on ? '#ffd873' : '#4a5a6a', w * .3); }
  function house(x, y, w, h, c, roof, o) {   // front, side, roof in two faces
    o = o || {}; var d = w * .42, e = d * .42, rh = w * .5, a = x - (w + d) / 2, s = E(x + 3, y + 1, w * .8, 7, SH);
    s += R(a, y - h, w, h, c) + P([[a + w, y], [a + w + d, y - e], [a + w + d, y - e - h], [a + w, y - h]], dark(c, .26)) + P([[a - 3, y - h], [a + w / 2, y - h - rh], [a + w + 3, y - h]], lite(c, .25)) + P([[a + w / 2, y - h - rh], [a + w / 2 + d, y - h - rh - e], [a + w + d + 4, y - e - h], [a + w + 3, y - h]], roof) + L('M' + (a - 4) + ' ' + (y - h + 1) + 'L' + (a + w / 2) + ' ' + (y - h - rh) + 'L' + (a + w + 3) + ' ' + (y - h + 1), dark(roof, .3), 3.4);
    s += R(a + w * .5 - w * .12, y - h * .5, w * .24, h * .5, dark(roof, .45), w * .1);
    if (h > 34) s += win(a + w * .16, y - h + 9, w * .2, 11, o.lit) + win(a + w * .64, y - h + 9, w * .2, 11, !o.lit);
    return s + E(a + w / 2, y - h - rh * .36, w * .08, w * .08, '#ffd873');
  }
  function stall(x, y, c, wares) {   // striped cloth over a table of things
    var w = 62, a = x - w / 2, s = E(x + 3, y + 1, 40, 7, SH) + R(a + 2, y - 44, 4, 44, WOOD) + R(a + w - 6, y - 44, 4, 44, WOOD) + R(a - 1, y - 19, w + 2, 19, '#a8703e', 2) + R(a - 1, y - 19, w + 2, 4, '#c98f55');
    for (var i = 0; i < 5; i++) s += E(a + 8 + i * 11.5, y - 22, 5, 4.4, wares[i % wares.length]);
    for (i = 0; i < 6; i++) s += S('M' + (a + 5 + i * 8.7) + ' ' + (y - 60) + 'h8.7l' + (i - 2 > 0 ? 3 : i < 3 ? -1 : 1) + ' 18a5 4 0 0 1 -10.6 0z', i % 2 ? CREAM : c);
    return s;
  }
  function lantern(x, y, k) { return E(x + 2, y + 1, 7 * k, 2.6 * k, SH) + L('M' + x + ' ' + y + 'v' + -34 * k, '#4a3420', 3.2 * k) + E(x, y - 40 * k, 13 * k, 13 * k, 'rgba(255,216,115,.32)') + P([[x - 5.5 * k, y - 34 * k], [x - 7 * k, y - 45 * k], [x + 7 * k, y - 45 * k], [x + 5.5 * k, y - 34 * k]], '#ffd873') + P([[x - 8 * k, y - 45 * k], [x, y - 52 * k], [x + 8 * k, y - 45 * k]], '#4a3420'); }
  function mine(x, y, k) {   // the timbered way into the mountain
    return P([[x - 62 * k, y], [x - 44 * k, y - 62 * k], [x - 6 * k, y - 88 * k], [x + 40 * k, y - 66 * k], [x + 66 * k, y]], '#7d6b66') + P([[x - 6 * k, y - 88 * k], [x + 40 * k, y - 66 * k], [x + 66 * k, y], [x + 34 * k, y]], '#5f4f4e') + S('M' + (x - 30 * k) + ' ' + y + 'v' + -34 * k + 'a30 26 0 0 1 ' + 60 * k + ' 0v' + 34 * k + 'z', '#2a1c10') + E(x, y - 4 * k, 20 * k, 9 * k, 'rgba(255,200,90,.35)') + R(x - 36 * k, y - 52 * k, 9 * k, 52 * k, WOOD) + R(x + 27 * k, y - 52 * k, 9 * k, 52 * k, dark(WOOD, .25)) + R(x - 42 * k, y - 60 * k, 84 * k, 10 * k, '#a8703e') + lantern(x - 48 * k, y, .8 * k) + lantern(x + 50 * k, y, .8 * k);
  }
  function headframe(x, y, k) { var a = function (v) { return x + v * k; }, b = function (v) { return y - v * k; }; return E(x + 6 * k, y + 1, 40 * k, 7 * k, SH) + L('M' + a(-26) + ' ' + b(0) + 'L' + a(-9) + ' ' + b(92) + 'M' + a(26) + ' ' + b(0) + 'L' + a(9) + ' ' + b(92) + 'M' + a(-21) + ' ' + b(26) + 'L' + a(14) + ' ' + b(62) + 'M' + a(21) + ' ' + b(26) + 'L' + a(-14) + ' ' + b(62), WOOD, 6 * k) + E(a(0), b(98), 17 * k, 17 * k, '#4a3420') + E(a(0), b(98), 12 * k, 12 * k, GOLD) + E(a(0), b(98), 4 * k, 4 * k, '#4a3420') + L('M' + a(0) + ' ' + b(82) + 'V' + b(20), '#4a3420', 2 * k) + R(a(-9), b(22), 18 * k, 16 * k, '#a8703e', 2) + R(a(-34), b(12), 68 * k, 12 * k, '#6f5648', 2); }
  function cart(x, y, k, cs) { return E(x, y + 2, 26 * k, 5 * k, SH) + cs.map(function (c, i) { var a = x + (-13 + i * 9) * k, b = y - (24 + (i % 2) * 5) * k; return P([[a - 6 * k, b], [a, b - 7 * k], [a + 6 * k, b], [a, b + 8 * k]], c) + P([[a - 6 * k, b], [a, b - 7 * k], [a, b]], lite(c, .5)); }).join('') + P([[x - 23 * k, y - 23 * k], [x + 23 * k, y - 23 * k], [x + 17 * k, y - 5 * k], [x - 17 * k, y - 5 * k]], '#6f5648') + R(x - 25 * k, y - 26 * k, 50 * k, 5 * k, '#a8703e', 2) + [-10, 10].map(function (v) { return E(x + v * k, y - 2 * k, 6 * k, 6 * k, '#2a1c10') + E(x + v * k, y - 2 * k, 2.4 * k, 2.4 * k, GOLD); }).join(''); }
  function fountain(x, y, k) { return E(x, y + 6 * k, 46 * k, 18 * k, '#b79a6b') + E(x, y, 46 * k, 18 * k, CREAM) + E(x, y, 38 * k, 13 * k, '#4f9cc4') + R(x - 5 * k, y - 30 * k, 10 * k, 30 * k, CREAM) + E(x, y - 30 * k, 18 * k, 6 * k, CREAM) + E(x, y - 32 * k, 14 * k, 4 * k, '#8fc8e0') + P([[x - 8 * k, y - 42 * k], [x, y - 54 * k], [x + 8 * k, y - 42 * k], [x, y - 33 * k]], '#14935c') + P([[x - 8 * k, y - 42 * k], [x, y - 54 * k], [x, y - 42 * k]], '#7fdcae'); }
  function ship(x, y, k, c) {   // three sails, each cut in two
    var a = function (v) { return x + v * k; }, b = function (v) { return y - v * k; }, sail = function (m, w, h0, h1) { return P([[a(m), b(h1)], [a(m), b(h0)], [a(m - w), b(h0)]], '#fffaf0') + P([[a(m), b(h1)], [a(m), b(h0)], [a(m + w * .8), b(h0)]], '#dccfae'); };
    return E(x, y + 5 * k, 62 * k, 9 * k, 'rgba(12,36,80,.28)') + L('M' + a(-20) + ' ' + b(12) + 'V' + b(76) + 'M' + a(16) + ' ' + b(12) + 'V' + b(92), '#4a3420', 3 * k) + sail(-20, 24, 24, 74) + sail(16, 28, 24, 90) + P([[a(16), b(92)], [a(34), b(98)], [a(16), b(104)]], c) + P([[a(-54), b(20)], [a(58), b(22)], [a(40), b(-4)], [a(-38), b(-4)]], WOOD) + P([[a(4), b(21)], [a(58), b(22)], [a(40), b(-4)], [a(4), b(-4)]], dark(WOOD, .24)) + L('M' + a(-54) + ' ' + b(20) + 'L' + a(58) + ' ' + b(22), c, 5 * k) + [-26, -8, 10, 28].map(function (v) { return E(a(v), b(9), 3 * k, 3 * k, '#ffd873'); }).join('');
  }
  function light(x, y, k) { var s = P([[x - 44 * k, y + 4 * k], [x - 28 * k, y - 14 * k], [x + 24 * k, y - 16 * k], [x + 46 * k, y + 2 * k], [x + 20 * k, y + 14 * k], [x - 22 * k, y + 14 * k]], '#8b7f7a') + P([[x + 4 * k, y - 15 * k], [x + 24 * k, y - 16 * k], [x + 46 * k, y + 2 * k], [x + 20 * k, y + 14 * k]], '#6a5f5c'); for (var i = 0; i < 4; i++) { var w = 19 - i * 2.4, v = w - 2.4, y0 = y - (8 + i * 24) * k; s += P([[x - w * k, y0], [x - v * k, y0 - 24 * k], [x + 2 * k, y0 - 24 * k], [x + 2 * k, y0]], i % 2 ? '#fffaf0' : '#c8402c') + P([[x + 2 * k, y0], [x + 2 * k, y0 - 24 * k], [x + v * k, y0 - 24 * k], [x + w * k, y0]], i % 2 ? '#dccfae' : '#8f2618'); } return s + E(x, y - 116 * k, 30 * k, 30 * k, 'rgba(255,216,115,.3)') + R(x - 14 * k, y - 109 * k, 28 * k, 5 * k, '#4a3420', 2) + R(x - 8 * k, y - 124 * k, 16 * k, 16 * k, '#ffd873') + P([[x - 13 * k, y - 124 * k], [x, y - 138 * k], [x + 13 * k, y - 124 * k]], '#c8402c'); }
  function crates(x, y, k) { return [[-15, 0, '#a8703e'], [13, 0, '#8a5a30'], [-1, 21, '#c08a4c']].map(function (q) { var a = x + q[0] * k, b = y - q[1] * k; return R(a - 13 * k, b - 21 * k, 22 * k, 21 * k, q[2]) + P([[a + 9 * k, b], [a + 16 * k, b - 4 * k], [a + 16 * k, b - 25 * k], [a + 9 * k, b - 21 * k]], dark(q[2], .3)) + P([[a - 13 * k, b - 21 * k], [a - 6 * k, b - 25 * k], [a + 16 * k, b - 25 * k], [a + 9 * k, b - 21 * k]], lite(q[2], .3)) + L('M' + (a - 10 * k) + ' ' + (b - 3 * k) + 'l' + 16 * k + ' ' + -15 * k, dark(q[2], .3), 2 * k); }).join(''); }
  function hedge(x, y, k) { return E(x + 3 * k, y + 1, 13 * k, 4 * k, SH) + P([[x - 11 * k, y], [x, y - 38 * k], [x + 2 * k, y + 2 * k]], '#4f9a68') + P([[x + 2 * k, y + 2 * k], [x, y - 38 * k], [x + 12 * k, y]], '#1f5c3c') + E(x, y - 41 * k, 5 * k, 5 * k, '#e0687a'); }
  function flag(x, y, k, c) { return L('M' + x + ' ' + y + 'v' + -52 * k, '#4a3420', 3 * k) + P([[x, y - 52 * k], [x + 26 * k, y - 46 * k], [x + 18 * k, y - 39 * k], [x + 26 * k, y - 32 * k], [x, y - 30 * k]], c) + E(x, y - 54 * k, 3.4 * k, 3.4 * k, GOLD); }
  function dome(x, y, w, h, c) {   // a roof cut like a stone
    var o = [[-.5, 0], [-.56, -.34], [-.34, -.72], [0, -1], [.34, -.72], [.56, -.34], [.5, 0]].map(function (p) { return [x + p[0] * w, y + p[1] * h]; });
    return P(o, c) + P([o[0], o[1], o[2], [x - w * .16, y]], lite(c, .16)) + P([o[2], o[3], [x, y - h * .5], [x - w * .16, y]], lite(c, .42)) + P([o[3], o[4], [x + w * .18, y], [x, y - h * .5]], dark(c, .14)) + P([o[4], o[5], o[6], [x + w * .18, y]], dark(c, .34)) + L('M' + x + ' ' + (y - h) + 'v' + -w * .22, GOLD, w * .06) + E(x, y - h - w * .25, w * .07, w * .07, GOLD);
  }
  function tower(x, y, w, h, c) { return R(x - w / 2, y - h, w, h, '#f7e7c4') + R(x + w * .12, y - h, w * .38, h, '#d3b98a') + R(x - w * .58, y - h - 5, w * 1.16, 8, GOLD, 2) + S('M' + (x - w * .16) + ' ' + (y - h * .42) + 'v' + -h * .2 + 'a' + w * .13 + ' ' + w * .16 + ' 0 0 1 ' + w * .26 + ' 0v' + h * .2 + 'z', '#5b4630') + dome(x, y - h - 4, w * 1.05, w * 1.05, c); }
  function palace(x, y, k) {
    var s = E(x, y + 4, 205 * k, 22 * k, SH); [[-150, 78, 40, '#d4243f'], [150, 78, 40, '#2f63d6'], [-92, 112, 46, '#2f63d6'], [92, 112, 46, '#14935c']].forEach(function (q) { s += tower(x + q[0] * k, y - 8 * k, q[2] * k, q[1] * k, q[3]); });
    s += R(x - 128 * k, y - 66 * k, 256 * k, 66 * k, '#f3dfb4') + R(x + 40 * k, y - 66 * k, 88 * k, 66 * k, '#dcc491') + R(x - 134 * k, y - 73 * k, 268 * k, 9 * k, GOLD, 2);
    for (var i = -3; i < 4; i++) if (i) s += S('M' + (x + (i * 33 - 8) * k) + ' ' + (y - 14 * k) + 'v' + -24 * k + 'a8 9 0 0 1 ' + 16 * k + ' 0v' + 24 * k + 'z', i % 2 ? '#7a4a2a' : '#ffd873');
    return s + tower(x, y, 74 * k, 122 * k, '#3c3c48') + S('M' + (x - 19 * k) + ' ' + y + 'v' + -36 * k + 'a19 20 0 0 1 ' + 38 * k + ' 0v' + 36 * k + 'z', '#2a1c10') + S('M' + (x - 13 * k) + ' ' + y + 'v' + -34 * k + 'a13 14 0 0 1 ' + 26 * k + ' 0v' + 34 * k + 'z', '#ffd873') + P([[x - 30 * k, y + 16 * k], [x - 21 * k, y], [x + 21 * k, y], [x + 30 * k, y + 16 * k]], CREAM) + L('M' + (x - 26 * k) + ' ' + (y + 8 * k) + 'H' + (x + 26 * k), '#d3b98a', 2 * k);
  }

  /* ---- the ground: a net of points, every triangle a facet lit from the top left ---- */
  function facets(x0, y0, x1, y1, step, seed, tone) {
    var r = rng(seed), nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step), p = [], s = '', i, j;
    for (j = 0; j <= ny; j++) { p.push([]); for (i = 0; i <= nx; i++) p[j].push([x0 + (i + (j % 2) * .5) * step + (r() - .5) * step * .55, y0 + j * step + (r() - .5) * step * .55, r()]); }
    var tri = function (a, b, c) { var l = ((b[2] - a[2]) * .6 + (c[2] - a[2]) * .4), t = tone((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3); if (!t) return; var q = l > 0 ? lite(t, Math.min(.2, l * .24)) : dark(t, Math.min(.13, -l * .16)); s += P([a, b, c], q, ' stroke="' + q + '" stroke-width=".8"'); };
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = p[j][i], b = p[j][i + 1], c = p[j + 1][i], d = p[j + 1][i + 1]; if (j % 2) { tri(a, b, d); tri(a, d, c); } else { tri(a, b, c); tri(b, d, c); } }
    return s;
  }
  /* ---- what must stay free ---- */
  function field(o) {
    var p = [o.start].concat(o.stops), pts = [], f = o.free;
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (var t = 0; t < 1; t += .05) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) + 3 * u * t * t * (c[k] - (d[k] - b[k]) / 6) + t * t * t * c[k]; })); } }
    var Z = o.stops.map(function (s) { return [s[0] - f * 1.2, s[1] - f * 1.3, s[0] + f * 1.2, s[1] + f * 1.35]; }).concat(Object.keys(o.boss).map(function (k) { var b = o.boss[k]; return [b[0] - b[2] * .42, b[1] - b[2], b[0] + b[2] * .42, b[1] + 8]; }), o.signs.map(function (s) { var w = o.wide ? 105 : 78; return [s[0] - w, s[1] - 46, s[0] + w, s[1] + 8]; }), o.keep || []);
    return { pts: pts, clear: function (x0, y0, x1, y1, m) { m = m == null ? o.pave : m; return !pts.some(function (q) { return q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m; }) && !Z.some(function (z) { return x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]; }); } };
  }
  function scatter(o, box, sx, sy, seed, make) {   // rows of places, far to near; make gives candidates [halfwidth, height, svg], the first that hides nothing stands there
    var r = rng(seed), out = [], n = 0; for (var y = box[1]; y <= box[3]; y += sy, n++) for (var x = box[0] + (n % 2) * sx * .5; x <= box[2]; x += sx) { var X = x + (r() - .5) * sx * .5, Y = y + (r() - .5) * sy * .4, L0 = make(X, Y, r(), r()) || []; for (var i = 0; i < L0.length; i++) if (o.f.clear(X - L0[i][0], Y - L0[i][1], X + L0[i][0], Y + 5) && !o.taken.some(function (t) { return X - L0[i][0] < t[2] && X + L0[i][0] > t[0] && Y > t[3] - 34 && Y < t[3] + L0[i][1] * .62; })) { out.push([Y, L0[i][2]]); o.taken.push([X - L0[i][0], Y - L0[i][1], X + L0[i][0], Y]); break; } }
    return out;
  }
  function paint(a) { return a.sort(function (p, q) { return p[0] - q[0]; }).map(function (p) { return '<g class="t3">' + p[1] + '</g>'; }).join(''); }   // t3: one thing each, for map3d.js
  function part(o, a, b) { return o.f.pts.slice(Math.round(a * 20), Math.round(b * 20) + 1).map(function (q, i) { return (i ? 'L' : 'M') + n1(q[0]) + ' ' + n1(q[1]); }).join(''); }
  function pier(o, a, b, w) {   // planks on posts along the road
    var d = part(o, a, b), s = L(d, '#4a2f18', w, ' transform="translate(0 15)"') + L(d, '#a8703e', w) + L(d, '#c08a4c', w - 9), q = o.f.pts.slice(Math.round(a * 20), Math.round(b * 20) + 1);
    q.forEach(function (p, i) { var n = q[i + 1]; if (!n) return; var dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1, h = w / 2 - 4; s += L('M' + n1(p[0] - dy / l * h) + ' ' + n1(p[1] + dx / l * h) + 'L' + n1(p[0] + dy / l * h) + ' ' + n1(p[1] - dx / l * h), '#8a5a30', 1.6); }); return s;
  }
  var ROOF = ['#b3452c', '#2f6f8f', '#7c2d4a', '#3f7a52', '#8a5a30'], WALL = ['#f7e7c4', '#efd2a2', '#e9c7b0', '#dfe3d0'], CLOTH = ['#c8402c', '#2f63d6', '#14935c', '#d08a1c'];
  function town(x, y, a, b) { var w = 34 + a * 14, h = 30 + b * 22; return [[w * .78, h + w * .8, house(x, y, w, h, WALL[Math.floor(a * 4)], ROOF[Math.floor(b * 5)], { lit: a > .5 })], a > .45 ? [36, 64, stall(x, y, CLOTH[Math.floor(b * 4)], [GEM.r, GEM.g, GEM.o, GEM.u])] : null, [17, 46, tree(x, y, 1, b > .5 ? '#7fa845' : '#5f9a4c')], [11, 32, tree(x, y, .65)]].filter(Boolean); }
  function shops(x, y, a, b) { return [[34, 58, stall(x, y, CLOTH[Math.floor(b * 4)], a > .5 ? [GEM.r, GEM.g, GEM.o, GEM.u] : ['#e08a3c', '#c8402c', '#7fa845'])], a > .4 ? [18, 24, crates(x, y, .62)] : [9, 50, lantern(x, y, .95)], [11, 32, tree(x, y, .65, '#7fa845')]]; }
  function bed(x, y, k, c) { return P([[x - 30 * k, y - 9 * k], [x, y - 20 * k], [x + 30 * k, y - 9 * k], [x, y + 3 * k]], '#b79a6b') + P([[x - 25 * k, y - 9 * k], [x, y - 18 * k], [x + 25 * k, y - 9 * k], [x, y]], '#4f8a4c') + [[-14, -9], [0, -14], [14, -9], [0, -4], [-7, -11.5], [7, -6.5], [7, -11.5], [-7, -6.5], [0, -9]].map(function (q, i) { return E(x + q[0] * k, y + q[1] * k - 2 * k, 3.6 * k, 3.6 * k, i % 3 ? c : '#fff3d2'); }).join(''); }
  function rocks(x, y, a, b) { return [a > .52 ? [20, 62, crystal(x, y, 1, [GEM.u, '#8a62b8', GEM.r, GEM.g][Math.floor(b * 4)])] : null, a > .3 ? [16, 50, pine(x, y, 1.05)] : [30, 40, peak(x, y, 60, 40, '#8f7d7a')], [11, 34, pine(x, y, .7)]].filter(Boolean); }
  function garden(x, y, a, b) { return [a < .42 ? [32, 22, bed(x, y, 1, ['#e0687a', '#8a62b8', '#f0b63c'][Math.floor(b * 3)])] : a > .5 ? [15, 50, hedge(x, y, 1.05)] : [18, 48, tree(x, y, 1, b > .5 ? '#e08a9a' : '#7fb06a')], [11, 34, hedge(x, y, .7)]]; }
  function chain(x, y, w, sag, r, got) {   // the master's chain, hung like a garland: a stone for every stop that is done
    var s = '', K = OCHAIN(), n = K.length, pt = function (i) { var t = i / (n - 1), u = 2 * t - 1; return [x + w * t, y + sag * (1 - u * u)]; }, a = [], i; for (i = 0; i < n; i++) a.push(pt(i));
    s += L('M' + a.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L'), '#7a5208', r * .5) + L('M' + a.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L'), '#f3cf6a', r * .22);
    K.forEach(function (k, i) { var p = a[i]; s += E(p[0], p[1], r * 1.18, r * 1.18, '#7a5208') + E(p[0], p[1], r, r, k.done ? '#f8dc82' : '#fff3d2'); s += k.done ? '<svg x="' + n1(p[0] - r * .86) + '" y="' + n1(p[1] - r * .86) + '" width="' + n1(r * 1.72) + '" height="' + n1(r * 1.72) + '" viewBox="0 0 40 40"><use href="#gm-' + k.gem + '"/></svg>' : E(p[0], p[1], r * .62, r * .62, '#d9c08a'); }); return s;
  }

  function build(o) { o.f = field(o); o.taken = []; var memo = null; o.under = function () { return (memo || (memo = o.draw(o))) + (o.hang ? o.hang() : ''); }; o.over = function () { return ''; }; return o; }
  function near(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }

  /* ================= laptop: 2048 x 1000 ================= */
  var wide = build({ wide: 1, w: 2048, h: 1000, u: 1.1, free: 46, pave: 32, bleed: '#4f8f62', start: [40, 930],
    stops: [[140, 835], [300, 745], [165, 610], [330, 500], [500, 585], [625, 720], [775, 835], [925, 725], [790, 590], [935, 465], [1095, 345], [1245, 455], [1120, 600], [1270, 730], [1425, 830], [1590, 720], [1755, 815], [1900, 690], [1730, 575], [1850, 440]],
    signs: [[395, 925], [640, 955], [1130, 975], [1640, 965]], boss: { 4: [585, 520, 140], 9: [835, 440, 140], 14: [1560, 903, 120], 19: [1965, 500, 150] }, keep: [[1560, 150, 2048, 390], [30, 380, 130, 520]],
    hang: function () { return chain(560, 38, 900, 46, 17); },
    draw: function (o) {
      var B = -720, Z = 2770, coast = function (y) { return 1030 + Math.sin(y / 90) * 26 - near(y, 700, 1000) * 30; }, isle = function (y) { return 1520 + Math.sin(y / 70 + 1) * 24 + near(y, 460, 0) * 60; };
      var s = facets(B, -640, Z + 100, 1760, 104, 7, function (x, y) { if (x > coast(y) && x < isle(y)) return null; if (x > coast(y) - 62 && x < isle(y) + 58) return '#e6d09a'; if (x >= isle(y)) return mix('#8fbf74', '#d9b46a', near(y, 620, 330) * .55); return mix(mix('#9a8a80', '#8d7a86', near(y, 700, 300)), '#7fae58', near(x + y * .12, 520, 760)); });
      s = facets(900, -640, 1680, 1760, 88, 21, function (x, y) { return mix('#3f86c0', '#2a62a8', near(y, 200, 900)); }) + s;
      s += '';
      var out = []; o.taken.push([215, 290, 280, 402], [392, 380, 452, 412], [610, 550, 710, 642]);
      // the mine: a wall of mountains behind, the way in, the lift
      [[-420, 300, 520, 330], [-120, 270, 420, 300], [120, 300, 400, 330], [390, 262, 360, 270], [-600, 560, 420, 260], [-260, 620, 380, 260], [610, 226, 280, 190]].forEach(function (m, i) { out.push([m[1], peak(m[0], m[1], m[2], m[3], i % 2 ? '#8d7f8f' : '#9c8c86', 1)]); });
      out.push([505, mine(80, 500, 1)], [402, headframe(245, 400, 1.05)], [420, cart(420, 408, 1, [GEM.r, GEM.w, GEM.u, GEM.g])]);
      out.push([360, peak(20, 362, 170, 120, '#8d7f8f')]);
      // the market: a square with a fountain, streets of houses, hills behind
      out.push([232, peak(820, 236, 330, 120, '#6f9f5e')], [226, peak(980, 238, 220, 90, '#7fae58')], [642, fountain(660, 610, .82)]);
      // the port: piers under the road, ships, a light
      s += pier(o, 10.25, 15.45, 84); out.push([250, light(1400, 250, 1)], [330, ship(1235, 318, 1, GEM.r)], [640, ship(1420, 600, 1.05, GEM.g)], [870, ship(1110, 850, .8, GEM.u)], [492, ship(1390, 440, .66, GEM.o)], [150, ship(1130, 175, .6, GEM.w)], [1040, ship(1390, 1050, .9, GEM.r)]);
      // the palace on its hill
      out.push([378, P([[1760, 372], [1840, 372], [1880, 430], [1822, 432]], '#e9d6a8') + palace(1800, 372, 1.05)], [420, flag(1590, 420, 1, GEM.r)], [421, flag(2040, 400, 1, GEM.u)], [180, peak(1640, 190, 240, 100, '#9dbb6a')], [170, peak(1990, 190, 300, 130, '#b9b06a')]);
      out = out.concat(scatter(o, [B, 410, 500, 1010], 74, 70, 5, function (x, y, a, b) { return x > 30 && x < 130 && y < 530 ? null : rocks(x, y, a, b); }), scatter(o, [560, 270, 985, 1010], 80, 70, 13, function (x, y, a, b) { return x > 590 && x < 730 && y > 560 && y < 680 ? null : town(x, y, a, b); }), scatter(o, [575, 300, 985, 1010], 58, 47, 17, shops), scatter(o, [1575, 430, Z, 1010], 66, 58, 31, garden));
      [[1185, 520], [1065, 700]].forEach(function (q) { if (o.f.clear(q[0] - 30, q[1] - 46, q[0] + 30, q[1] + 4, 14)) out.push([q[1], crates(q[0], q[1], .9)]); });
      return s + paint(out);
    } });

  /* ================= phone: 402 x 2700, bottom to top ================= */
  var TY = [2520, 2400, 2275, 2150, 2020, 1880, 1755, 1630, 1505, 1375, 1235, 1115, 990, 870, 750, 620, 495, 370, 255, 150], TX = [130, 285, 150, 290, 170, 95, 235, 320, 170, 95, 215, 320, 180, 85, 220, 310, 170, 90, 215, 130];
  var tall = build({ wide: 0, w: 402, h: 2700, u: 1, free: 40, pave: 24, bleed: '#9a8a80', start: [40, 2630], stops: TX.map(function (x, i) { return [x, TY[i]]; }),
    signs: [[290, 2610], [290, 1935], [300, 1310], [110, 690]], boss: { 4: [300, 2050, 118], 9: [235, 1430, 118], 14: [345, 812, 105], 19: [240, 175, 112] }, keep: [[170, -60, 402, 90]],
    draw: function (o) {
      var B = -300, Z = 702, wob = function (x) { return Math.sin(x / 60) * 14; };
      var s = facets(B, 640, Z, 1360, 74, 21, function (x, y) { return mix('#2a62a8', '#3f86c0', near(y, 1300, 700)); }) + facets(B, -600, Z, 3400, 78, 7, function (x, y) { if (y > 700 + wob(x) && y < 1290 + wob(x + 90)) return null; if (y > 650 + wob(x) && y < 1336 + wob(x + 90)) return '#e6d09a'; if (y < 760) return mix('#8fbf74', '#d9b46a', near(y, 420, 60) * .55); return mix('#7fae58', mix('#9a8a80', '#8d7a86', near(y, 2250, 2700)), near(y, 1880, 2060)); });
      o.taken.push([14, 2230, 84, 2345], [328, 2470, 378, 2504], [54, 1640, 126, 1706]); var out = [[2010, mine(60, 2160, .72)], [2330, headframe(48, 2345, .8)], [2478, cart(352, 2500, .8, [GEM.r, GEM.w, GEM.u, GEM.g])], [2255, peak(372, 2300, 150, 110, '#8d7f8f', 1)], [2070, peak(0, 2050, 170, 120, '#9c8c86', 1)], [2440, peak(20, 2480, 130, 90, '#9c8c86', 1)], [1690, fountain(90, 1690, .75)]];
      s += pier(o, 10.35, 15.4, 68);
      out.push([1190, light(60, 1190, .72)], [1060, ship(80, 1075, .72, GEM.r)], [925, ship(310, 940, .78, GEM.g)], [1235, ship(345, 1225, .6, GEM.o)], [800, ship(60, 790, .5, GEM.u)]);
      out.push([92, palace(292, 82, .58)], [420, flag(366, 420, .8, GEM.r)]);
      out = out.concat(scatter(o, [-20, 2090, 430, 2700], 60, 54, 5, function (x, y, a, b) { return (x < 110 && y > 2070 && y < 2200) || (x < 90 && y > 2220 && y < 2360) ? null : rocks(x, y, a, b); }), scatter(o, [-10, 1370, 430, 1990], 66, 62, 13, function (x, y, a, b) { return x < 140 && y > 1640 && y < 1760 ? null : town(x, y, a, b); }), scatter(o, [-10, 1380, 430, 1980], 52, 46, 17, shops), scatter(o, [-10, 130, 430, 690], 56, 50, 31, garden));
      return s + paint(out);
    } });
  return { wide: wide, tall: tall, chain: chain, facets: facets, things: { peak: peak, crystal: crystal, pine: pine, tree: tree, house: house, stall: stall, lantern: lantern, mine: mine, headframe: headframe, cart: cart, fountain: fountain, ship: ship, light: light, crates: crates, hedge: hedge, bed: bed, flag: flag, tower: tower, palace: palace } };
})();

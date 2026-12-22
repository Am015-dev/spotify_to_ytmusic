/* ===== The places of the story stage: atelier, mine, market, port, palace, throne (and straight, the throne at the end). back(name, w) -> what goes inside an svg of w x 400; the figures stand on the lowest fifth. Uses the things of place.js. (FLAG: none) ===== */
var OBACK = (function () {
  var T = OPLACE.things, F = OPLACE.facets, GOLD = '#e0ad3c', GEM = { w: '#dbe8f4', u: '#2f63d6', g: '#14935c', r: '#d4243f', o: '#e7b840' };
  function P(a, f) { return '<path d="M' + a.map(function (p) { return p.join(' '); }).join('L') + 'z" fill="' + f + '"/>'; }
  function R(x, y, w, h, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (r || 0) + '"/>'; }
  function E(x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function flat(c) { return function () { return c; }; }
  function ground(W, y, c, seed) { return R(0, y, W, 400 - y, c) + '<svg x="0" y="' + y + '" width="' + W + '" height="' + (400 - y) + '" viewBox="0 ' + y + ' ' + W + ' ' + (400 - y) + '">' + F(-60, y - 40, W + 90, 470, 74, seed, flat(c)) + '</svg>'; }
  function sky(W, a, seed, y) { return '<svg x="0" y="0" width="' + W + '" height="' + y + '" viewBox="0 0 ' + W + ' ' + y + '">' + F(-120, -120, W + 180, y + 120, 120, seed, flat(a)) + '</svg>'; }
  function rep(W, step, f) { var s = '', n = Math.ceil(W / step); for (var i = 0; i <= n; i++) s += f(i * step, i); return s; }
  function strings(W, y) { var cs = [GEM.r, GEM.o, GEM.g, GEM.u, '#fbf1dc'], s = ''; rep(W, 150, function (x) { s += L('M' + x + ' ' + y + 'Q' + (x + 75) + ' ' + (y + 44) + ' ' + (x + 150) + ' ' + y, '#4a3420', 2); for (var i = 1; i < 6; i++) { var t = i / 6, a = x + 150 * t, b = y + 88 * t * (1 - t); s += P([[a - 9, b], [a + 9, b], [a, b + 19]], cs[i - 1]); } return ''; }); return s; }
  var B = {
    atelier: function (W) {
      var c = W / 2, s = R(0, 0, W, 316, '#2c5a4b') + rep(W, 46, function (x, i) { return R(x, 0, 23, 316, i % 2 ? '#2a5547' : '#305f50'); }) + R(0, 226, W, 90, '#6b4423') + rep(W, 78, function (x) { return R(x + 6, 238, 66, 62, '#7a4f2a', 3) + R(x + 12, 244, 54, 50, '#6b4423', 2); }) + R(0, 222, W, 7, '#a8703e');
      s += R(c - 66, 34, 132, 134, '#4a2f18', 4) + '<svg x="' + (c - 58) + '" y="42" width="116" height="118" viewBox="0 0 116 118">' + F(-60, -60, 200, 200, 60, 4, flat('#a9d2e6')) + T.peak(30, 122, 120, 74, '#9c8c86', 1) + T.peak(92, 124, 110, 52, '#8d7f8f', 1) + '</svg>' + R(c - 3, 40, 6, 124, '#4a2f18') + R(c - 60, 96, 120, 6, '#4a2f18') + R(c - 74, 166, 148, 9, '#a8703e', 2);
      [[c - 200, 1], [c + 200, 2], [c - 380, 3], [c + 380, 4]].forEach(function (q) { s += R(q[0] - 58, 112, 116, 8, '#a8703e', 2) + R(q[0] - 58, 176, 116, 8, '#a8703e', 2); [-40, -14, 12, 38].forEach(function (d, i) { var g = ['w', 'u', 'g', 'r', 'k', 'o', 'p'][(i + q[1] * 2) % 7]; s += R(q[0] + d - 9, 88, 18, 24, '#cfe3e0', 4) + R(q[0] + d - 6, 83, 12, 6, '#8a5a30', 1) + OFIG.gem(g, q[0] + d, 101, 7) + (i % 2 ? R(q[0] + d - 8, 148, 9, 28, '#b3452c', 1) + R(q[0] + d + 2, 152, 8, 24, GOLD, 1) : OFIG.gem(g, q[0] + d, 165, 10)); }); });
      return s + ground(W, 316, '#a8703e', 3) + rep(W, 60, function (x) { return L('M' + x + ' 316L' + (x + (x - c) * .3) + ' 400', '#8a5a30', 2); }) + E(c, 366, Math.min(W * .42, 260), 24, '#8f2f35') + E(c, 366, Math.min(W * .38, 236), 19, '#b3454a');
    },
    mine: function (W) {
      var c = W / 2, s = sky(W, '#d9cfd6', 5, 330) + T.peak(c - 210, 320, 420, 270, '#9c8c86', 1) + T.peak(c + 230, 320, 460, 290, '#8d7f8f', 1) + T.peak(c, 324, 300, 190, '#a3948e', 1);
      return s + T.mine(c + 6, 318, 1.7) + (W > 520 ? T.headframe(c - 290, 318, 1.7) + T.headframe(c + 330, 318, 1.5) : '') + T.crystal(c - 152, 318, 1.5, '#8a62b8') + T.crystal(c + 158, 320, 1.6, GEM.g) + ground(W, 316, '#9a8a80', 8) + T.cart(c - 118, 342, 1.3, [GEM.r, GEM.w, GEM.u, GEM.g]) + (W > 520 ? T.pine(c - 390, 336, 2) + T.pine(c + 430, 336, 2.2) + T.crystal(c + 250, 340, 1.4, GEM.r) : '');
    },
    market: function (W) {
      var c = W / 2, s = sky(W, '#a9d2e6', 6, 330) + T.peak(c - 160, 316, 520, 150, '#7fae58') + T.peak(c + 260, 316, 520, 130, '#8fbf74');
      [[-400, 1], [-262, 2], [-92, 3], [92, 0], [262, 1], [400, 4]].forEach(function (q, i) { s += T.house(c + q[0], 318, 70, 92 + (i % 3) * 18, ['#f7e7c4', '#efd2a2', '#e9c7b0', '#dfe3d0'][i % 4], ['#b3452c', '#2f6f8f', '#7c2d4a', '#3f7a52', '#8a5a30'][q[1]], { lit: i % 2 }); });
      s += ground(W, 316, '#cfae78', 12) + T.stall(c - 175, 340, GEM.r, [GEM.r, GEM.g, GEM.o]) + T.stall(c + 175, 340, GEM.g, ['#e08a3c', '#c8402c', '#7fa845']) + T.fountain(c, 330, 1); if (W > 520) s += T.stall(c - 340, 342, GEM.u, [GEM.o, GEM.w, GEM.u]) + T.stall(c + 340, 342, '#d08a1c', [GEM.r, GEM.p || '#f6e4e0', GEM.g]); return s + strings(W, 40);
    },
    port: function (W) {
      var c = W / 2, s = sky(W, '#b9dcea', 9, 250) + '<svg x="0" y="236" width="' + W + '" height="94" viewBox="0 236 ' + W + ' 94">' + F(-60, 200, W + 90, 360, 60, 15, flat('#3a78b8')) + '</svg>';
      return s + T.light(c + 118, 246, 1.35) + T.ship(c - 86, 296, 2, GEM.r) + (W > 520 ? T.ship(c + 300, 290, 1.7, GEM.g) + T.ship(c - 340, 270, 1.3, GEM.o) : '') + R(0, 322, W, 78, '#a8703e') + rep(W, 44, function (x, i) { return R(x, 322, 42, 78, i % 2 ? '#b07a45' : '#a8703e') + R(x + 42, 322, 2, 78, '#7a4a26'); }) + R(0, 318, W, 8, '#c98f55') + rep(W, 176, function (x) { return R(x + 20, 296, 13, 34, '#6b4423', 2) + E(x + 26.5, 296, 8, 3.5, '#a8703e'); }) + T.crates(c + 150, 346, 1.4) + (W > 520 ? T.crates(c - 300, 346, 1.5) : '');
    },
    palace: function (W) {
      var c = W / 2, s = sky(W, '#f0dcae', 10, 330) + T.peak(c - 250, 316, 420, 120, '#b9b06a') + T.peak(c + 270, 316, 440, 130, '#9dbb6a') + T.palace(c, 306, Math.min(1.5, W / 300));
      return s + ground(W, 312, '#8fbf74', 14) + P([[c - 34, 312], [c + 34, 312], [c + 90, 400], [c - 90, 400]], '#e9d6a8') + T.hedge(c - 118, 342, 1.7) + T.hedge(c + 118, 342, 1.7) + (W > 520 ? T.bed(c - 230, 350, 1.8, '#e0687a') + T.bed(c + 230, 350, 1.8, '#8a62b8') + T.hedge(c - 330, 342, 1.9) + T.hedge(c + 330, 342, 1.9) + T.flag(c - 390, 330, 2.2, GEM.r) + T.flag(c + 390, 330, 2.2, GEM.u) : '');
    },
    throne: function (W, straight) {
      var c = W / 2, s = R(0, 0, W, 316, '#6b2a3c') + rep(W, 40, function (x, i) { return P([[x, 0], [x + 20, 0], [x + 20, 316], [x, 316]], i % 2 ? '#64273a' : '#712e42'); });
      for (var i = -4; i < 5; i++) s += P([[c, 60], [c + i * 130 - 26, -20], [c + i * 130 + 26, -20]], 'rgba(224,173,60,.22)');
      [-1, 1].forEach(function (q) { [Math.min(W * .4, 190), 340].forEach(function (d) { var x = c + q * d; s += R(x - 17, 30, 34, 290, '#f3dfb4') + R(x + 4, 30, 13, 290, '#d3b98a') + R(x - 24, 22, 48, 12, GOLD, 2) + R(x - 24, 306, 48, 14, GOLD, 2); }); });
      s += ground(W, 316, '#d3b98a', 16) + P([[c - 92, 316], [c + 92, 316], [c + 150, 400], [c - 150, 400]], '#1f4a7a') + P([[c - 80, 316], [c + 80, 316], [c + 132, 400], [c - 132, 400]], '#2a5f98');
      return s + '<g transform="rotate(' + (straight ? 0 : -2.4) + ' ' + c + ' 322)">' + P([[c - 58, 318], [c - 62, 118], [c - 36, 74], [c, 50], [c + 36, 74], [c + 62, 118], [c + 58, 318]], GOLD) + P([[c - 58, 318], [c - 62, 118], [c - 36, 74], [c, 50], [c, 84], [c - 42, 128], [c - 40, 318]], '#f6d982') + P([[c - 40, 250], [c - 42, 128], [c, 84], [c + 42, 128], [c + 40, 250]], '#1c1a22') + P([[c - 40, 250], [c - 42, 128], [c, 84], [c, 250]], '#33313d') + R(c - 70, 236, 140, 26, '#b3263b', 5) + R(c - 72, 200, 18, 62, '#b98420', 3) + R(c + 54, 200, 18, 62, '#8a6010', 3) + R(c - 62, 262, 14, 62, GOLD) + R(c + 48, 262, 14, straight ? 54 : 50, '#b98420') + (straight ? P([[c + 46, 320], [c + 50, 314], [c + 62, 314], [c + 66, 320]], '#aaa6a0') : '') + '</g>' + OFIG.gem('k', c, 72, 17) + OFIG.gem('r', c - 38, 100, 8) + OFIG.gem('u', c + 38, 100, 8);
    }
  };
  B.straight = function (W) { return B.throne(W, true); };   // with the pebble under the short leg
  return { back: function (n, w) { return B[n](w); } };
})();

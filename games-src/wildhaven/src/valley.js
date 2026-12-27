/* Wildhaven, the journey's place (global WH_PLACE, used by journey.js + shell/gx-journey.js): one drawn river valley with six regions along one road.
   Laptop: along the south bank to the right, over the bridge, back along the north bank. Phone: bottom to top. Scenery only, no words.
   Every piece stands on a baseline y; pieces that would hide the road, a stop, a person or a sign are left out by clear().
   The animals and people are the ones of the cards (toyworld.js). */
var WH_PLACE = (function () {
  'use strict';
  var n1 = function (v) { return Math.round(v * 10) / 10; };
  function S(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function P(a, f) { return S('M' + a.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z', f); }
  function R(x, y, w, h, f, r) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + f + '"' + (r ? ' rx="' + r + '"' : '') + '/>'; }
  function E(x, y, a, b, f, t) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(a) + '" ry="' + n1(b) + '" fill="' + f + '"' + (t ? ' transform="rotate(' + t + ' ' + n1(x) + ' ' + n1(y) + ')"' : '') + '/>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function at(x, y, k, f, s) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (k * (f || 1)).toFixed(2) + ' ' + k.toFixed(2) + ')">' + s + '</g>'; }
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  var SH = 'rgba(40,34,20,.18)', eye = function (x, y) { return E(x, y, 1.7, 1.9, '#241a12'); };

  /* ---- animals and people: the ones of the cards (toyworld.js), placed as pictures. n = card number or name, h = height, feet on (0,0) ---- */
  var HERD = { deer: [443, 92], tortoise: [471, 40], zebra: [429, 80], giraffe: [428, 122], elephant: [426, 78], lion: [402, 62], tiger: [407, 60], flamingo: [497, 92], penguin: ['penguin', 72], bear: ['polar', 62], owl: [512, 76], croc: [469, 38], ape: ['chimp', 72], goat: [519, 74], chameleon: [477, 40] };
  function still(stem, w, h) { return '<image href="' + WHART.url(stem) + '" x="' + n1(-w / 2) + '" y="' + n1(-h) + '" width="' + n1(w) + '" height="' + n1(h) + '"/>'; }
  var AN = {}; Object.keys(HERD).forEach(function (k) { AN[k] = function () { var b = WH_WORLD.box(HERD[k][0]), h = HERD[k][1]; return still('c-' + HERD[k][0], h * b[2] / b[3], h); }; });
  function animal(k) { var b = WH_WORLD.box(HERD[k][0]); return { src: WHART.url('c-' + HERD[k][0]), ar: b[2] / b[3] }; }
  function people(k) { return { src: WHART.url('w-' + (WH_WORLD.cast[k] ? k : 'pip')), ar: 96 / 138 }; }
  /* ---- things of the valley ---- */
  var tree = function (x, y, k, c) { c = c || '#85bb69'; return at(x, y, k, 1, E(4, 1, 17, 5, SH) + R(-3, -16, 6, 16, '#b17a47') + E(0, -30, 17, 18, c) + E(-6, -36, 9, 9, 'rgba(255,255,255,.2)') + E(7, -22, 9, 7, 'rgba(20,50,20,.16)')); };
  var pine = function (x, y, k, c, snow) { c = c || '#4da66c'; return at(x, y, k, 1, E(3, 1, 15, 4, SH) + R(-2.5, -10, 5, 10, '#a77142') + P([[-16, -8], [16, -8], [0, -32]], c) + P([[-12, -23], [12, -23], [0, -45]], c) + P([[-8, -37], [8, -37], [0, -56]], c) + (snow ? P([[-8, -37], [-3, -40], [1, -36], [5, -40], [8, -37], [0, -56]], '#fff') + P([[-12, -23], [-6, -27], [0, -23], [6, -27], [12, -23], [7, -32], [-7, -32]], '#f3f9fc') + P([[-16, -8], [-8, -12], [0, -8], [8, -12], [16, -8], [10, -17], [-10, -17]], '#e6f1f6') : '')); };
  var acacia = function (x, y, k) { return at(x, y, k, 1, E(6, 1, 24, 5, SH) + L('M0 0q-2 -18 3 -30M2 -24q-8 -10 -18 -12M3 -28q9 -8 18 -9', '#a77142', 4.5) + E(0, -46, 34, 9, '#a9be56') + E(-10, -51, 20, 7, '#b7c66e') + E(16, -41, 18, 6, '#a0ba43')); };
  var bush = function (x, y, k, c) { return at(x, y, k, 1, E(2, 1, 18, 4, SH) + E(-8, -7, 10, 9, c || '#74b85c') + E(7, -8, 11, 10, c || '#74b85c') + E(0, -12, 10, 9, c || '#87bd70') + [[-9, -9], [3, -14], [9, -6]].map(function (q, i) { return E(q[0], q[1], 1.9, 1.9, ['#ffdc64', '#fff', '#f78d8d'][i]); }).join('')); };
  var rock = function (x, y, k, snow) { return at(x, y, k, 1, E(3, 1, 24, 5, SH) + P([[-22, 0], [-16, -16], [-4, -23], [9, -19], [20, -7], [22, 0]], '#aca69b') + P([[-4, -23], [9, -19], [4, -8], [-8, -11]], '#c6bfb3') + (snow ? P([[-16, -16], [-4, -23], [9, -19], [12, -15], [2, -14], [-6, -17]], '#fff') : '')); };
  var flowers = function (x, y) { return [[0, 0, '#ffdc64'], [9, 4, '#fff'], [-8, 5, '#f79db3'], [4, 9, '#fff'], [15, 9, '#ffdc64']].map(function (q) { return L('M' + (x + q[0]) + ' ' + (y + q[1]) + 'v5', '#61b449', 1.5) + E(x + q[0], y + q[1], 2.6, 2.6, q[2]); }).join(''); };
  var reed = function (x, y) { return L('M' + x + ' ' + y + 'q-2 -12 -5 -18M' + (x + 4) + ' ' + y + 'v-22M' + (x + 8) + ' ' + y + 'q3 -10 6 -16', '#6fb052', 2.5) + E(x + 4, y - 24, 2.2, 5, '#a96d3a') + E(x - 5, y - 20, 2, 4.5, '#a96d3a'); };
  // a six-sided pen with a wooden fence, like the pens of the game, and somebody living in it
  function pen(x, y, r, g, who, k) {
    var b = r * .5, q = [[-r, 0], [-r / 2, -b], [r / 2, -b], [r, 0], [r / 2, b], [-r / 2, b]], line = function (a) { return a.map(function (p, i) { return (i ? 'L' : 'M') + n1(x + p[0]) + ' ' + n1(y + p[1]); }).join(''); };
    var posts = function (a) { var s = ''; for (var i = 0; i < a.length - 1; i++) for (var t = 0; t < 1; t += .34) s += R(x + a[i][0] + (a[i + 1][0] - a[i][0]) * t - 2, y + a[i][1] + (a[i + 1][1] - a[i][1]) * t - 13, 4, 15, '#a96d3a', 1); return s; };
    var rail = function (a) { return L(line(a), '#bc7f40', 3, ' transform="translate(0 -9)"') + L(line(a), '#bc7f40', 3, ' transform="translate(0 -3)"') + posts(a); };
    return E(x + 4, y + 5, r * 1.05, b * 1.05, SH) + P(q.map(function (p) { return [x + p[0], y + p[1]]; }), g) + rail([q[0], q[1], q[2], q[3]]) + (who ? at(x - 2, y + b * .34, k, 1, E(0, 0, 26, 5, SH) + AN[who]()) : '') + rail([q[3], q[4], q[5], q[0]]);
  }
  function box(x, y, w, h, d, c, dk, roof) { var e = d * .45; return E(x + w / 2 + d * .4, y + 1, w * .7 + d * .3, 7, SH) + P([[x + w, y], [x + w + d, y - e], [x + w + d, y - e - h], [x + w, y - h]], dk) + R(x, y - h, w, h, c) + (roof ? P([[x - 4, y - h], [x + w + 3, y - h], [x + w * .5, y - h - w * .42]], roof[0]) + P([[x + w + 3, y - h], [x + w + d + 3, y - h - e], [x + w * .5 + d, y - h - e - w * .42], [x + w * .5, y - h - w * .42]], roof[1]) : ''); }
  var hut = function (x, y, k, c, r) { return at(x, y, k, 1, box(-22, 0, 40, 28, 16, c || '#f4e6c6', '#d9c69c', r || ['#d1664f', '#c2462c']) + R(-8, -19, 11, 19, '#a06833', 2) + R(-19, -20, 8, 8, '#9ecfe6', 1) + R(8, -20, 8, 8, '#9ecfe6', 1)); };
  var kiosk = function (x, y, k, a) { a = a || '#d86954'; return at(x, y, k, 1, box(-17, 0, 32, 24, 10, '#f6ead0', '#e0cfa6') + R(-14, -17, 26, 9, '#886642', 1) + R(-19, -9, 37, 4, '#c68b4c', 1) + [0, 1, 2, 3, 4].map(function (i) { return S('M' + (-21 + i * 8) + ' -31h8v8a4 4 0 0 1 -8 0z', i % 2 ? '#fffaf0' : a); }).join('') + P([[-21, -31], [19, -31], [14, -39], [-16, -39]], a)); };
  var tent = function (x, y, k, a) { return at(x, y, k, 1, E(2, 1, 34, 6, SH) + P([[-30, 0], [30, 0], [24, -28], [-24, -28]], '#fff6e2') + [-24, -8, 8].map(function (v) { return P([[v, -28], [v + 8, -28], [v + 9, 0], [v - 2, 0]], a); }).join('') + P([[-28, -26], [28, -26], [0, -52]], a) + P([[-9, -26], [9, -26], [0, -52]], '#fff6e2') + L('M0 -52v-10', '#975e1e', 2) + P([[0, -62], [13, -58], [0, -54]], '#ffc13a')); };
  var glass = function (x, y, k) { return at(x, y, k, 1, E(4, 1, 48, 8, SH) + S('M-42 0v-26a42 40 0 0 1 84 0v26z', '#c8e7ec') + S('M-42 0v-26a42 40 0 0 1 30 -38v64z', '#d9eff2') + E(-20, -10, 11, 12, '#74b85c') + E(14, -13, 14, 15, '#61b449') + E(-2, -8, 9, 9, '#8cc274') + L('M-42 0v-26a42 40 0 0 1 84 0v26M-21 0v-60M0 0v-66M21 0v-60M-42 -26h84', '#73a6ad', 2.5) + R(-46, -4, 92, 6, '#d5c29b', 2) + R(-7, -20, 14, 20, '#f6efdc', 2)); };
  var aviary = function (x, y, k) { return at(x, y, k, 1, E(4, 1, 42, 7, SH) + S('M-36 0v-34q0 -34 36 -34t36 34v34z', 'rgba(255,255,255,.35)') + at(-6, -2, .52, 1, AN.owl()) + tree(19, -1, .8, '#74b85c') + L('M-36 0v-34q0 -34 36 -34t36 34v34M-24 0v-58M-12 0v-66M0 0v-68M12 0v-66M24 0v-58M-36 -20h72M-34 -42h68', '#9f885a', 1.7) + R(-39, -4, 78, 5, '#bc7f40', 1) + E(0, -70, 4, 4, '#edba54')); };
  var hall = function (x, y, k) { return at(x, y, k, 1, box(-40, 0, 76, 40, 20, '#f2ead6', '#d9ceb0') + P([[-46, -40], [42, -40], [-2, -66]], '#c4d3d8') + P([[-38, -42], [34, -42], [-2, -62]], '#f2ead6') + [-33, -19, -5, 9, 23].map(function (v) { return R(v, -36, 7, 34, '#fffaf0', 2); }).join('') + R(-46, -4, 90, 5, '#dfd3b3', 1) + E(-2, -50, 5, 5, '#80a6ba')); };
  var wheel = function (x, y, k) { var s = E(6, 1, 40, 7, SH) + L('M-26 0L0 -62L26 0', '#bc7631', 5) + '<circle cx="0" cy="-62" r="46" fill="none" stroke="#d7614c" stroke-width="4.5"/><circle cx="0" cy="-62" r="36" fill="none" stroke="#edba54" stroke-width="2.5"/>'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, c = Math.cos(a), q = Math.sin(a); s += L('M0 -62L' + n1(c * 46) + ' ' + n1(-62 + q * 46), '#b99765', 2) + S('M' + n1(c * 46 - 7) + ' ' + n1(-62 + q * 46) + 'h14l-2 11h-10z', ['#4ab85f', '#edba54', '#3789d2', '#d7614c'][i % 4]); } return at(x, y, k, 1, s + E(0, -62, 6, 6, '#975e1e')); };
  // the great gate of Wildhaven: the end of the road
  var gate = function (x, y, k) { return at(x, y, k, 1, E(6, 3, 104, 12, SH) + [-84, 60].map(function (v) { return box(v, 0, 26, 78, 12, '#ecdbb2', '#cbb687') + R(v - 4, -86, 38, 9, '#bc7f40', 2) + P([[v - 4, -86], [v + 34, -86], [v + 15, -110]], '#4ab85f') + L('M' + (v + 15) + ' -110v-16', '#975e1e', 2.5) + P([[v + 15, -126], [v + 35, -120], [v + 15, -113]], '#edba54'); }).join('') + L('M-62 -70Q2 -136 66 -70', '#a06833', 13) + L('M-62 -70Q2 -136 66 -70', '#ebcf9a', 5) + E(2, -108, 19, 17, '#4ab85f') + E(2, -108, 14, 12.5, '#fbf4e2') + E(2, -104, 5.5, 4.5, '#4ab85f') + E(-6, -109, 2.3, 3, '#4ab85f') + E(-1, -113, 2.3, 3, '#4ab85f') + E(5, -113, 2.3, 3, '#4ab85f') + E(10, -109, 2.3, 3, '#4ab85f')); };
  var manor = function (x, y, k) { return at(x, y, k, 1, box(-36, 0, 68, 46, 24, '#f1d9c9', '#d4af97', ['#ab3e5a', '#93304b']) + box(-54, 0, 22, 66, 10, '#f1d9c9', '#d4af97', ['#ab3e5a', '#93304b']) + [-26, -8, 10].map(function (v) { return R(v, -38, 10, 13, '#7396ad', 1); }).join('') + R(-9, -18, 13, 18, '#975e1e', 2) + R(-47, -52, 8, 11, '#7396ad', 1) + L('M-43 -76v-14', '#975e1e', 2) + P([[-43, -90], [-24, -84], [-43, -78]], '#d7614c')); };
  var peak = function (x, y, w, h) { return P([[x - w, y], [x - w * .2, y - h * .82], [x, y - h], [x + w * .3, y - h * .66], [x + w, y]], '#b6c8d6') + P([[x, y - h], [x + w * .3, y - h * .66], [x + w, y], [x + w * .1, y]], '#9fb5c5') + P([[x - w * .36, y - h * .66], [x - w * .2, y - h * .82], [x, y - h], [x + w * .3, y - h * .66], [x + w * .16, y - h * .56], [x + w * .04, y - h * .68], [x - w * .12, y - h * .54]], '#fff'); };
  var cloud = function (x, y, k) { return E(x, y, 46 * k, 14 * k, '#fff') + E(x - 20 * k, y - 9 * k, 20 * k, 14 * k, '#fff') + E(x + 12 * k, y - 13 * k, 26 * k, 18 * k, '#fff'); };
  var wave = function (x, y, c) { return L('M' + n1(x) + ' ' + n1(y) + 'q8 -6 16 0t16 0', c || '#b4e3f6', 2.8); };
  var boat = function (x, y, k) { return at(x, y, k, 1, E(0, 3, 32, 6, '#52a1c9') + P([[-30, -10], [32, -10], [20, 4], [-20, 4]], '#c78d63') + P([[0, -52], [0, -12], [22, -12]], '#fffaf0') + P([[-3, -44], [-3, -12], [-18, -12]], '#edba54')); };
  var snowman = function (x, y, k) { return at(x, y, k, 1, E(3, 1, 17, 4, 'rgba(60,90,120,.2)') + E(0, -11, 14, 12, '#fff') + E(0, -30, 10, 9.5, '#fff') + P([[2, -31], [15, -29], [2, -27]], '#f4ad48') + eye(-3, -33) + eye(4, -33) + R(-9, -42, 18, 4, '#5e466c', 1) + R(-6, -52, 12, 11, '#5e466c', 1) + L('M-9 -23q9 5 18 0', '#d7614c', 4)); };

  /* ---- the road, and what must stay free ---- */
  function field(o) {
    var p = [o.start].concat(o.stops), pts = [];
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
      for (var t = 0; t < 1; t += .05) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * c[k]; })); } }
    var fr = o.free, zones = o.stops.map(function (s) { return [s[0] - fr * 1.2, s[1] - fr * 1.7, s[0] + fr * 1.2, s[1] + fr * 1.35]; });
    Object.keys(o.boss).forEach(function (k) { var b = o.boss[k]; zones.push([b[0] - b[2] * .42, b[1] - b[2] * .95, b[0] + b[2] * .42, b[1] + 8]); });
    o.signs.forEach(function (s) { zones.push([s[0] - (o.wide ? 120 : 92), s[1] - 46, s[0] + (o.wide ? 120 : 92), s[1] + 6]); });
    return { pts: pts, clear: function (x0, y0, x1, y1, m) { m = m == null ? o.pave : m; return !pts.some(function (q) { return q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m; }) && !zones.some(function (z) { return x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]; }); } };
  }
  // piece = [half width, height, svg maker]; the first of the wishes that fits at (x, y) is taken; big ones block their ground
  function Scene(o) {
    var out = [], used = [];
    var wet = o.wet || [], free = function (x, y, w, h) { return !wet.some(function (q) { return y > q[0] && y - Math.min(h, 30) < q[1]; }) && y > (o.sky || -1e9) && o.f.clear(x - w, y - h, x + w, y + 7) && !used.some(function (u) { return x - w < u[2] && x + w > u[0] && y - Math.min(h, 34) < u[3] && y + 6 > u[1]; }); };
    var api = { put: function (x, y, q, k) { k = k || 1; var w = q[0] * k, h = q[1] * k; if (!free(x, y, w, h)) return false; used.push([x - w, y - Math.min(h, 34), x + w, y + 6]); out.push([y, q[2](x, y, k), Object.keys(Q).filter(function (n) { return Q[n] === q; })[0], x, k]); return true; },
      // around (x, y): try near places until it fits, so the big pieces of a region always appear
      near: function (x, y, q, k) { for (var r = 0; r < 130; r += 12) for (var a = 0; a < 10; a++) if (api.put(x + Math.cos(a * .628) * r * (o.wide ? 1.6 : 1), y + Math.sin(a * .628) * r * .8, q, k)) return true; return false; },
      fill: function (x0, y0, x1, y1, sx, sy, seed, wish) { var r = rng(seed), n = 0; for (var y = y0; y <= y1; y += sy, n++) for (var x = x0 + (n % 2) * sx * .5; x < x1; x += sx) { var X = x + (r() - .5) * sx * .55, Y = y + (r() - .5) * sy * .5, w = wish[Math.floor(r() * wish.length)], k = .78 + r() * .42; api.put(X, Y, w, k); } },
      svg: function () { var d = o.look3 && WH3.valley(out, o); if (d) return d; o.look3 = 0; return out.sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }).join(''); } };
    return api;
  }
  var one = function (k, w, h) { return [w, h, function (x, y, s) { return at(x, y, s, x % 2 > 1 ? -1 : 1, E(0, 0, w * .9, 5, SH) + AN[k]()); }]; };
  var Q = {
    tree: [17, 48, function (x, y, k) { return tree(x, y, k); }], tree2: [17, 48, function (x, y, k) { return tree(x, y, k, '#9bc975'); }], dark: [17, 48, function (x, y, k) { return tree(x, y, k, '#60ad5a'); }], autumn: [17, 48, function (x, y, k) { return tree(x, y, k, '#e7ad57'); }], blossom: [17, 48, function (x, y, k) { return tree(x, y, k, '#f5b4c7'); }],
    pine: [16, 56, function (x, y, k) { return pine(x, y, k); }], snowpine: [16, 56, function (x, y, k) { return pine(x, y, k, '#59a583', 1); }], acacia: [36, 60, function (x, y, k) { return acacia(x, y, k); }],
    bush: [18, 22, function (x, y, k) { return bush(x, y, k); }], dry: [18, 22, function (x, y, k) { return bush(x, y, k, '#c5b365'); }], rock: [22, 24, function (x, y, k) { return rock(x, y, k); }], snowrock: [22, 24, function (x, y, k) { return rock(x, y, k, 1); }],
    flowers: [14, 8, function (x, y) { return flowers(x, y - 8); }], hut: [30, 44, function (x, y, k) { return hut(x, y, k); }], hutb: [30, 44, function (x, y, k) { return hut(x, y, k, '#e3d3e6', ['#5a89b1', '#44739c']); }], huty: [30, 44, function (x, y, k) { return hut(x, y, k, '#fceab3', ['#4ab85f', '#3c9a51']); }],
    kiosk: [22, 40, function (x, y, k) { return kiosk(x, y, k); }], kioskb: [22, 40, function (x, y, k) { return kiosk(x, y, k, '#3789d2'); }], tentr: [32, 62, function (x, y, k) { return tent(x, y, k, '#d86954'); }], tentb: [32, 62, function (x, y, k) { return tent(x, y, k, '#35bfb2'); }],
    glass: [50, 68, glass], aviary: [42, 74, aviary], hall: [56, 68, hall], wheel: [52, 112, wheel], manor: [66, 92, manor], snowman: [17, 52, snowman],
    deer: one('deer', 34, 82), zebra: one('zebra', 38, 72), giraffe: one('giraffe', 34, 112), elephant: one('elephant', 44, 66), lion: one('lion', 40, 58), tiger: one('tiger', 40, 48), flamingo: one('flamingo', 24, 84), penguin: one('penguin', 19, 64), bear: one('bear', 40, 48), tortoise: one('tortoise', 34, 34), croc: one('croc', 54, 26), ape: one('ape', 30, 62), goat: one('goat', 30, 62),
    penDeer: [74, 96, function (x, y, k) { return pen(x, y - 36 * k, 72 * k, '#b9d987', 'deer', .62 * k); }], penGoat: [66, 88, function (x, y, k) { return pen(x, y - 32 * k, 64 * k, '#e3d498', 'goat', .66 * k); }], penTort: [66, 78, function (x, y, k) { return pen(x, y - 32 * k, 64 * k, '#dae09a', 'tortoise', .8 * k); }], penZebra: [76, 96, function (x, y, k) { return pen(x, y - 37 * k, 74 * k, '#e7d28d', 'zebra', .66 * k); }], penTiger: [76, 90, function (x, y, k) { return pen(x, y - 37 * k, 74 * k, '#a6cc7d', 'tiger', .72 * k); }], penBear: [80, 98, function (x, y, k) { return pen(x, y - 39 * k, 78 * k, '#dcecf3', 'bear', .74 * k); }], penEmpty: [58, 62, function (x, y, k) { return pen(x, y - 28 * k, 56 * k, '#c2de90'); }] };

  function build(o) { o.f = field(o); var m = null; o.under = function () { var d3 = !!(window.WH3 && WH3.valley); if (d3 && !o.look3) m = null; o.look3 = d3; return m || (m = o.draw(o)); };   // ?look=3d (valley3d.js): the same plan, the pieces as models
   o.over = function () { return ''; }; return o; }
  function mottle(o, x0, y0, x1, y1, c, seed, n) { var r = rng(seed), s = ''; for (var i = 0; i < n; i++) s += E(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 26 + r() * 60, 8 + r() * 14, c); return s; }

  /* ================= laptop: 2048 x 1000 ================= */
  var ws = [[150, 806], [312, 700], [474, 796], [640, 716], [806, 800], [986, 704], [1176, 792], [1520, 752], [1870, 742], [1870, 372], [1610, 306], [1270, 386], [950, 318], [566, 382], [262, 322]], bx = 1870;   // the road: four stops at the gate, three in the town, four over the river, two in the snow, two in the park
  var wide = build({ wide: 1, wet: [[488, 578]], sky: 176, w: 2048, h: 1000, free: 40, pave: 30, bleed: '#b8db8b', start: [30, 850], stops: ws,
    signs: [[400, 988], [1040, 988], [1700, 988], [1085, 74], [470, 74]],
    boss: { 3: [716, 690, 128], 6: [1254, 768, 128], 8: [1966, 726, 128], 10: [1610, 246, 118], 12: [950, 258, 118], 14: [168, 402, 136] },
    draw: function (o) {
      var B = -700, Z = 2748, s = R(B, -600, Z - B, 760, '#c7e9f7') + E(610, 42, 40, 40, '#ffe8ab') + cloud(300, 40, 1) + cloud(820, 70, .7) + cloud(1420, 44, .9) + cloud(1900, 80, .8), r = rng(5);
      // far hills and the winter mountains
      s += S('M-700 160q220 -70 420 -30t420 -20t380 16V240H-700z', '#b5daa3') + S('M1340 160q160 -46 330 -22t340 -14t740 20V260H1340z', '#ecda9b');
      [[760, 178, 150, 120], [930, 184, 190, 168], [1110, 184, 170, 134], [1270, 186, 180, 156], [1400, 180, 110, 90]].forEach(function (q) { s += peak(q[0], q[1], q[2], q[3]); });
      // the north bank: savanna, snow, garden
      s += R(B, 156, Z - B, 420, '#add884') + S('M1380 156H2748V560H1300q50 -90 30 -190q30 -110 50 -214z', '#f0d88d') + S('M700 156q240 -14 700 0q30 120 -20 210q24 110 -40 200H716q30 -120 -18 -200q-26 -110 2 -210z', '#eef6fa');
      s += mottle(o, 1400, 190, 2040, 470, '#e8cb7a', 11, 26) + mottle(o, 740, 190, 1320, 470, '#dcebf3', 13, 22) + mottle(o, -40, 180, 680, 470, '#a0cf78', 17, 26);
      // the south bank: meadow, town, forest
      s += R(B, 560, Z - B, 1400, '#b8db8b') + S('M716 560H1362q-34 110 8 200q34 110 -14 210q-30 90 0 200V1900H700V1170q34 -90 -4 -190q-40 -110 6 -210q38 -100 14 -210z', '#f5e3b5') + S('M1362 560H2748V1900H1356V1170q-30 -110 0 -200q48 -100 14 -210q-42 -90 -8 -200z', '#94c475');
      s += mottle(o, -40, 640, 660, 990, '#acd37f', 23, 30) + mottle(o, 740, 640, 1320, 990, '#eed9a4', 29, 24) + mottle(o, 1400, 640, 2040, 990, '#86bb68', 31, 30);
      // the river with its two banks; the road crosses it on a stone bridge at the right
      var bank = 'M-700 500q300 -34 620 -8q340 30 640 -6q330 -30 640 6q300 30 560 0q400 -20 990 0V566q-420 -10 -900 6q-340 24 -680 -4q-320 -26 -620 8q-340 26 -640 -2q-300 -20 -610 4z';
      s += S(bank, '#ab975f', ' transform="translate(0 10)"') + S(bank, '#dbc694', ' transform="translate(0 -5)"') + S(bank, '#74c0e3') + S('M688 486q230 14 342 2q170 -14 312 0q26 20 6 36q-26 18 -4 38q-170 -16 -344 -4q-150 12 -306 6q-22 -18 -2 -38q20 -20 -4 -40z', '#cfe9f5');
      for (var i = 0; i < 46; i++) { var wx = -20 + r() * 2080, wy = 506 + r() * 50; if (wx < 690 || wx > 1330) s += wave(wx, wy); }
      s += P([[720, 520], [790, 508], [850, 524], [800, 538], [735, 536]], '#fff') + P([[980, 512], [1060, 506], [1090, 522], [1010, 532]], '#fff') + P([[1180, 526], [1250, 514], [1300, 530], [1220, 542]], '#fff');
      var a = [bx + 2]; s += R(a[0] - 60, 470, 116, 116, '#a19a8d', 6) + R(a[0] - 60, 462, 116, 108, '#d9d0bf', 6) + E(a[0] - 2, 586, 38, 16, '#52a1c9') + [0, 1, 2, 3, 4].map(function (k) { return R(a[0] - 64, 466 + k * 24, 10, 15, '#c3baa7', 2) + R(a[0] + 50, 466 + k * 24, 10, 15, '#c3baa7', 2); }).join('');
      var c = Scene(o);
      // meadow: the first small zoo
      c.near(60, 640, Q.hut, 1.25); c.near(236, 640, Q.penDeer, 1.1); c.near(500, 640, Q.penGoat, 1.1); c.near(350, 900, Q.penTort, 1); c.near(674, 890, Q.penEmpty, .95); c.near(518, 760, Q.deer, .8); c.near(90, 960, Q.huty, 1.1);
      // town: stalls, tents, the crowds' square
      c.near(790, 640, Q.tentr, 1.15); c.near(920, 650, Q.kiosk, 1.15); c.near(1130, 640, Q.tentb, 1.15); c.near(820, 960, Q.kioskb, 1.15); c.near(1210, 960, Q.tentr, 1.1); c.near(986, 860, Q.tentb, .95); c.near(1142, 740, Q.kiosk, 1); c.near(1298, 850, Q.goat, .8); c.near(830, 740, Q.kioskb, .95); c.near(1290, 660, Q.hutb, 1.2); c.near(960, 960, Q.hut, 1.15); c.near(1320, 960, Q.huty, 1.15); c.near(730, 950, Q.hutb, 1.1);
      // forest: the college, the aviary, the glass house
      c.near(1450, 660, Q.hall, 1.15); c.near(1600, 640, Q.aviary, 1.15); c.near(1770, 650, Q.glass, 1.1); c.near(1440, 960, Q.aviary, 1); c.near(1820, 960, Q.penTiger, 1.05); c.near(1980, 960, Q.ape, .95); c.near(1609, 880, Q.hut, 1); c.near(1454, 750, Q.deer, .8); c.near(1766, 740, Q.tortoise, .9);
      // savanna, and the rival's manor
      c.near(1990, 250, Q.manor, 1.15); c.near(1800, 230, Q.giraffe, 1); c.near(1620, 230, Q.elephant, 1.1); c.near(1470, 236, Q.lion, 1); c.near(1830, 470, Q.penZebra, 1); c.near(1600, 468, Q.zebra, .95); c.near(1440, 466, Q.elephant, 1); c.near(1712, 466, Q.croc, .9); c.near(1515, 290, Q.lion, .85); c.near(1677, 350, Q.zebra, .85); c.near(1838, 300, Q.acacia, 1);
      // winter
      c.near(1290, 236, Q.penguin, 1); c.near(1200, 470, Q.bear, 1.05); c.near(1010, 236, Q.hutb, 1.1); c.near(860, 232, Q.snowman, 1.05); c.near(790, 466, Q.penBear, .95); c.near(1060, 470, Q.penguin, .95); c.near(1096, 472, Q.penguin, .8); c.near(1190, 270, Q.penguin, .75); c.near(867, 280, Q.snowpine, 1.1); c.near(1352, 350, Q.bear, .75);
      // the great park and its gate
      c.near(640, 240, Q.wheel, 1.15); c.near(480, 236, Q.glass, 1.05); c.near(330, 232, Q.aviary, 1.05); c.near(620, 470, Q.flamingo, .95); c.near(510, 468, Q.penTiger, .95); c.near(380, 470, Q.giraffe, .9); c.near(190, 230, Q.kiosk, 1.1); c.near(543, 280, Q.tentr, .8); c.near(705, 340, Q.kioskb, .9); c.near(390, 330, Q.lion, .75); c.near(270, 466, Q.elephant, .95);
      c.fill(-420, 630, 700, 1130, 62, 46, 41, [Q.tree, Q.tree2, Q.bush, Q.flowers, Q.flowers, Q.tree]); c.fill(720, 640, 1350, 1130, 60, 50, 43, [Q.bush, Q.tree2, Q.flowers, Q.hut, Q.autumn]); c.fill(1380, 620, 2460, 1130, 50, 40, 47, [Q.pine, Q.dark, Q.dark, Q.pine, Q.tree, Q.bush]);
      c.fill(1390, 200, 2460, 470, 74, 46, 53, [Q.acacia, Q.dry, Q.dry, Q.rock, Q.acacia]); c.fill(716, 206, 1340, 470, 54, 42, 59, [Q.snowpine, Q.snowpine, Q.snowrock, Q.snowpine]); c.fill(-420, 200, 680, 470, 56, 42, 61, [Q.blossom, Q.tree, Q.tree2, Q.bush, Q.flowers, Q.blossom]);
      for (i = 0; i < 26; i++) { var x = 20 + i * 78 + r() * 30; if (x < 690 || x > 1350) c.put(x, i % 2 ? 612 : 486, [12, 24, function (x, y) { return reed(x, y); }]); }
      s += boat(330, 540, .95) + boat(1560, 546, .8);
      s += c.svg(); return s + (o.look3 ? '' : gate(92, 260, .92));
    } });

  /* ================= phone: 402 wide, bottom to top ================= */
  var i, ts = [], TX = [120, 214, 300, 316, 246, 142, 86, 96, 182, 286, 322, 258], TH = 2720; for (i = 0; i < 15; i++) ts.push([TX[i % 12] + Math.round(10 * Math.sin(i * 2.1)), Math.round(TH - 200 - i * 160)]);
  function ty(i) { return ts[i][1]; }
  var REG = [0, 4, 7, 9, 11, 13], edge = REG.map(function (k) { return k ? Math.round((ty(k) + ty(k - 1)) / 2) : TH; });
  function side(i) { return ts[i][0] > 201 ? 78 : 324; }   // the free side beside a stop
  var tall = build({ wide: 0, wet: [edge[2], edge[3], edge[4]].map(function (y) { return [y - 34, y + 34]; }), w: 402, h: TH, free: 38, pave: 24, bleed: '#b8db8b', start: [40, TH - 90], stops: ts,
    signs: [[300, TH - 40]].concat([1, 2, 4, 5].map(function (k) { return [side(REG[k]) < 201 ? 110 : 292, ty(REG[k]) + 14]; })),
    boss: { 3: [side(3), ty(3) + 24, 122], 6: [side(6), ty(6) + 24, 122], 8: [side(8), ty(8) + 24, 122], 10: [side(10), ty(10) + 24, 122], 12: [side(12), ty(12) + 24, 122], 14: [side(14), ty(14) + 40, 130] },
    draw: function (o) {
      var B = -300, Z = 702, r = rng(9), G = ['#b8db8b', '#f5e3b5', '#94c475', '#f0d88d', '#eef6fa', '#add884'], M = ['#acd37f', '#eed9a4', '#86bb68', '#e8cb7a', '#dcebf3', '#a0cf78'], s = R(B, -400, Z - B, TH + 900, G[5]);
      for (var k = 5; k >= 0; k--) { var y0 = k < 5 ? edge[k + 1] : -400, y1 = k ? edge[k] : TH + 500; s += S('M' + B + ' ' + y0 + 'q130 -26 250 -6t250 0t250 -4t252 6V' + (y1 + 30) + 'H' + B + 'z', G[k]) + mottle(o, -20, y0 + 30, 420, Math.min(y1 - 20, TH), M[k], 71 + k, 22); }
      // rivers between town and forest, and between forest and savanna
      [[edge[2], 0], [edge[3], 0], [edge[4], 1]].forEach(function (q) { var y = q[0], w = 'M-300 ' + (y - 24) + 'q130 -20 260 0t240 2t260 -4t242 4V' + (y + 28) + 'q-120 14 -250 0t-250 2t-250 -2t-252 0z'; s += S(w, '#ab975f', ' transform="translate(0 7)"') + S(w, '#dbc694', ' transform="translate(0 -4)"') + S(w, q[1] ? '#cfe9f5' : '#74c0e3'); for (var i = 0; i < 9; i++) s += wave(-10 + r() * 400, y - 10 + r() * 26, q[1] ? '#fff' : null);
        var p = o.f.pts.filter(function (v) { return Math.abs(v[1] - y) < 34; }); if (p.length) { var x = p[Math.floor(p.length / 2)][0]; s += R(x - 44, y - 38, 88, 78, '#a19a8d', 5) + R(x - 44, y - 43, 88, 74, '#d9d0bf', 5) + [0, 1, 2].map(function (j) { return R(x - 48, y - 40 + j * 25, 8, 14, '#c3baa7', 2) + R(x + 40, y - 40 + j * 25, 8, 14, '#c3baa7', 2); }).join(''); } });
      s += [[60, edge[5] - 6, 90, 74], [190, edge[5] - 2, 110, 100], [330, edge[5] - 6, 100, 84]].map(function (q) { return peak(q[0], q[1] + 26, q[2], q[3]); }).join('');
      var c = Scene(o), W = [
        [[Q.hut, 1.1], [Q.penDeer, .92], [Q.penGoat, .92], [Q.huty, 1], [Q.penTort, .9], [Q.penEmpty, .9]],
        [[Q.tentr, 1], [Q.kiosk, 1.05], [Q.hutb, 1], [Q.tentb, 1], [Q.kioskb, 1.05], [Q.huty, 1], [Q.tentr, .9]],
        [[Q.hall, .95], [Q.aviary, .95], [Q.ape, .9], [Q.glass, .9], [Q.penTiger, .86], [Q.deer, .8]],
        [[Q.giraffe, .95], [Q.elephant, .95], [Q.manor, .9], [Q.lion, .9], [Q.penZebra, .86], [Q.croc, .8]],
        [[Q.penguin, .95], [Q.hutb, 1], [Q.bear, .9], [Q.snowman, 1], [Q.penBear, .86], [Q.penguin, .8]],
        [[Q.wheel, .95], [Q.glass, .9], [Q.flamingo, .9], [Q.penTiger, .84], [Q.aviary, .9], [Q.elephant, .85], [Q.giraffe, .8]]];
      W.forEach(function (w, k) { var a = REG[k], e = k < 5 ? REG[k + 1] : 15, n = e - a; w.forEach(function (q, j) { var i = a + Math.min(n - 1, Math.round((j + .4) * n / w.length)); c.near(side(i), ty(i) + 40, q[0], q[1]); }); });
      var F = [[Q.tree, Q.tree2, Q.bush, Q.flowers, Q.flowers], [Q.bush, Q.tree2, Q.flowers, Q.autumn], [Q.pine, Q.dark, Q.pine, Q.tree, Q.bush], [Q.acacia, Q.dry, Q.rock, Q.dry], [Q.snowpine, Q.snowpine, Q.snowrock], [Q.blossom, Q.tree, Q.bush, Q.flowers, Q.tree2]];
      F.forEach(function (w, k) { c.fill(-20, (k < 5 ? edge[k + 1] : 60) + 64, 430, (k ? edge[k] : TH + 40) - 44, 48, 40, 81 + k, w); });
      s += c.svg(); return s + (o.look3 ? '' : gate(201, 104, .8));
    } });
  return { wide: wide, tall: tall, animal: animal, people: people,
    kit: { S: S, P: P, R: R, E: E, L: L, at: at, rng: rng, SH: SH, tree: tree, pine: pine, acacia: acacia, bush: bush, rock: rock, flowers: flowers, reed: reed, hut: hut, kiosk: kiosk, tent: tent, glass: glass, hall: hall, wheel: wheel, gate: gate, manor: manor, peak: peak, cloud: cloud, wave: wave, boat: boat, snowman: snowman } };   // for the backdrops of the stage (stagezoo.js)
})();

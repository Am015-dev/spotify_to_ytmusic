// journey.js (window.JOURNEY): THE CAMPAIGN MAP AS ONE DRAWN PLACE. Wickdeep harbour at night, the marsh and its locks, Lantern Hill, and the black shore where it gets light.
// One table of stops makes two pictures: wide (laptop, 2048 x 1000, everything in view) and tall (phone, four acts from the bottom up). Every stop has its own
// landmark, roads come from the unlock edges, a tap opens a card: where, what kind of goal, how long, what opens it. Reads D.SCEN_LIST and WDS, edits nothing.
(function () {
  var W = window.WDS; if (!W) return;
  var AT = { 1: [1, .15, .64], 2: [1, .4, .77], 3: [1, .59, .62], 4: [1, .85, .47], 5: [1, .55, .92], 23: [1, .11, .9], 24: [1, .8, .82], 25: [1, .35, .46],
    6: [2, .13, .62], 7: [2, .36, .45], 8: [2, .36, .76], 9: [2, .12, .88], 10: [2, .6, .62], 11: [2, .87, .5], 26: [2, .48, .93], 27: [2, .08, .35], 28: [2, .72, .83],
    12: [3, .13, .4], 13: [3, .4, .26], 14: [3, .15, .72], 15: [3, .46, .73], 16: [3, .8, .54], 17: [3, .64, .92], 29: [3, .62, .4], 30: [3, .3, .55], 31: [3, .92, .74],
    18: [4, .13, .6], 19: [4, .36, .47], 20: [4, .63, .39], 21: [4, .87, .56], 22: [4, .12, .88], 32: [4, .47, .91], 33: [4, .5, .66], 34: [4, .76, .83] };
  // the road (the published 25, ids 301 to 325) uses the same land with its own stops; m = whose landmark stands there
  var EXTRA = AT, ROAD = { 301: [1, .15, .64], 302: [1, .35, .46], 303: [1, .59, .62], 304: [1, .85, .47], 305: [1, .8, .82], 320: [1, .42, .78], 323: [1, .11, .9], 306: [2, .13, .62], 307: [2, .36, .45], 308: [2, .36, .76], 309: [2, .6, .62], 310: [2, .87, .5], 321: [2, .72, .83], 322: [2, .12, .88],
    311: [3, .13, .4], 312: [3, .15, .72], 313: [3, .4, .26], 314: [3, .46, .73], 315: [3, .8, .54], 318: [3, .64, .92], 319: [3, .3, .55], 325: [3, .92, .74], 316: [4, .3, .5], 317: [4, .87, .56], 324: [4, .47, .91] },
    LM = { 301: 28, 302: 2, 303: 7, 304: 4, 305: 5, 320: 24, 323: 23, 306: 1, 307: 25, 308: 3, 309: 6, 310: 11, 321: 9, 322: 26, 311: 8, 312: 12, 313: 10, 314: 27, 315: 16, 318: 17, 319: 15, 325: 13, 316: 18, 317: 21, 324: 22 };
  var ACTS = { road: ['The Missing', 'The Engines', 'The Drains', 'The Water'] };
  function book() { return CAMP && CAMP.book || (CAMP && CAMP.road ? 'road' : 'extra'); }
  function turn() { AT = book() === 'road' ? ROAD : EXTRA; return AT; }
  function all() { return book() === 'road' ? D.PUB_LIST : D.SCEN_LIST; }
  var BAND = 780, O = '#1a1210', NIGHT = ['#20304a', '#263f52', '#3f5560', '#8c7a78'];
  function wide() { return innerWidth >= 900 && innerWidth > innerHeight * 1.15; }
  function size(w) { return w ? [2048, 1000] : [402, BAND * 4]; }
  function at(a, fx, fy, w) { return w ? [(a - 1) * 512 + fx * 512, fy * 1000] : [Math.max(62, 58 + (fy - .3) / .63 * 286), BAND * 4 - ((a - 1) * BAND + 26 + fx * (BAND - 50))]; }

  // ---- brushes: every piece is solid, has a lit left side, a dark right side and an outline ----
  function n(v) { return Math.round(v * 10) / 10; }
  function pt(a) { var s = 'M'; for (var i = 0; i < a.length; i += 2) s += (i ? 'L' : '') + n(a[i]) + ' ' + n(a[i + 1]); return s + 'z'; }
  function P(a, f, s) { return '<path d="' + (typeof a === 'string' ? a : pt(a)) + '" fill="' + f + '"' + (s === 0 ? '' : ' stroke="' + O + '" stroke-width="' + (s || 2.2) + '" stroke-linejoin="round"') + '/>'; }
  function B(x, y, w, h, f, s) { return P([x, y, x + w, y, x + w, y + h, x, y + h], f, s); }
  function E(x, y, a, b, f, s) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b) + '" fill="' + f + '"' + (s ? ' stroke="' + O + '" stroke-width="' + s + '"' : '') + '/>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function sh(x, y, a, b) { return E(x + 5, y + 2, a, b, 'rgba(8,8,16,.38)'); }
  function win(x, y, w, h, off) { return P([x, y + h, x, y + w * .5, x + w / 2, y, x + w, y + w * .5, x + w, y + h], off ? '#3b4456' : '#ffc864', 1.5) + (off ? '' : B(x + w * .16, y + h * .55, w * .3, h * .3, '#fff0b8', 0)); }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  // a house: front, dark gable side, crooked roof
  function house(x, y, w, h, c, roof, o) {
    o = o || {}; var d = w * .34, s = sh(x + d / 2, y, w * .85, 9), rh = o.rh || w * .55, t = o.t || 0;
    s += P([x + w / 2, y, x + w / 2 + d, y - 8, x + w / 2 + d + t, y - h - 8, x + w / 2 + t, y - h], mixd(c, .42)) + P([x - w / 2, y, x + w / 2, y, x + w / 2 + t, y - h, x - w / 2 + t, y - h], c);
    s += P([x + w / 2 + t + 5, y - h + 3, x + t, y - h - rh, x + d + t, y - h - rh - 8, x + w / 2 + d + t + 5, y - h - 5], mixd(roof, .35)) + P([x - w / 2 + t - 5, y - h + 3, x + t, y - h - rh, x + w / 2 + t + 5, y - h + 3], roof);
    for (var i = 1; i < 3; i++) s += L('M' + n(x + t - (w / 2) * i / 3) + ' ' + n(y - h - rh * (1 - i / 3)) + 'H' + n(x + t + (w / 2) * i / 3), mixd(roof, .3), 1.4);
    var k = Math.max(1, Math.round(w / 24)); for (i = 0; i < k; i++) s += win(x - w / 2 + (i + .5) * w / k - 5 + t * .5, y - h + 9, 10, 15, (o.dark || 0) > i);
    s += P([x - 6, y, x - 6, y - 17, x, y - 22, x + 6, y - 17, x + 6, y], '#4a2f1e', 1.6); if (o.ch) s += B(x + w * .16 + t, y - h - rh * .95, 9, rh * .55, '#6a4a40', 1.8) + smoke(x + w * .16 + t + 4, y - h - rh); return s;
  }
  function mixd(c, t) { var A = [1, 3, 5].map(function (i) { return Math.round(parseInt(c.substr(i, 2), 16) * (1 - t) + [14, 12, 28][(i - 1) / 2] * t).toString(16).padStart(2, '0'); }); return '#' + A.join(''); }
  function smoke(x, y) { return '<g class="jsmoke">' + E(x, y - 8, 6, 5, 'rgba(210,214,224,.5)') + E(x + 6, y - 20, 8, 6, 'rgba(210,214,224,.34)') + E(x + 15, y - 34, 10, 8, 'rgba(210,214,224,.2)') + '</g>'; }
  function lamp(x, y, on) { return sh(x, y, 7, 3) + L('M' + x + ' ' + y + 'v-34h9', O, 4.6) + L('M' + x + ' ' + y + 'v-34h9', '#6d6152', 2.4) + (on === false ? '' : E(x + 9, y - 24, 22, 20, 'rgba(255,196,92,.22)')) + P([x + 4, y - 31, x + 14, y - 31, x + 12, y - 18, x + 6, y - 18], on === false ? '#4a4a50' : '#ffd26e', 1.6); }
  function tree(x, y, k, c) { return sh(x, y, 13 * k, 5 * k) + B(x - 2.5 * k, y - 12 * k, 5 * k, 12 * k, '#4c3626', 1.6) + P('M' + n(x - 13 * k) + ' ' + n(y - 9 * k) + 'q' + n(-3 * k) + ' ' + n(-20 * k) + ' ' + n(12 * k) + ' ' + n(-39 * k) + 'q' + n(17 * k) + ' ' + n(18 * k) + ' ' + n(14 * k) + ' ' + n(39 * k) + 'q' + n(-13 * k) + ' ' + n(7 * k) + ' ' + n(-26 * k) + ' 0z', c || '#2f5348', 2) + L('M' + n(x - 5 * k) + ' ' + n(y - 16 * k) + 'q' + n(-1 * k) + ' ' + n(-10 * k) + ' ' + n(4 * k) + ' ' + n(-19 * k), 'rgba(200,230,200,.3)', 2.4 * k); }
  function reeds(x, y, k) { var s = ''; for (var i = 0; i < 6; i++) { var a = x + (i - 2.5) * 5 * k, h = (20 + (i * 7) % 13) * k; s += L('M' + n(a) + ' ' + y + 'q' + n(2 * k) + ' ' + n(-h / 2) + ' ' + n((i % 3 - 1) * 5 * k) + ' ' + n(-h), i % 2 ? '#7f9a5e' : '#5d7d54', 2.4 * k); if (i % 2) s += E(a + (i % 3 - 1) * 5 * k, y - h - 3 * k, 2.4 * k, 6 * k, '#6e4a2c', 1.2); } return s; }
  function boat(x, y, k, c, sail) { return E(x, y + 3 * k, 34 * k, 7 * k, 'rgba(10,16,30,.45)') + (sail ? L('M' + x + ' ' + (y - 8 * k) + 'v' + (-46 * k), O, 3.4) + P([x + 3 * k, y - 50 * k, x + 3 * k, y - 14 * k, x + 24 * k, y - 16 * k], '#d9cba8') : '') + P([x - 30 * k, y - 12 * k, x + 32 * k, y - 12 * k, x + 21 * k, y + 4 * k, x - 21 * k, y + 4 * k], c || '#7a4c30') + L('M' + n(x - 28 * k) + ' ' + n(y - 9 * k) + 'H' + n(x + 29 * k), '#c39a62', 2.4 * k) + (sail ? '' : lampS(x - 20 * k, y - 14 * k)); }
  function lampS(x, y) { return E(x, y - 9, 15, 13, 'rgba(255,196,92,.25)') + L('M' + x + ' ' + y + 'v-9', O, 3) + E(x, y - 10, 4, 5, '#ffd26e', 1.4); }
  function barrels(x, y) { return [[0, 0], [15, 2], [7, -14]].map(function (p) { return B(x + p[0] - 6, y + p[1] - 15, 13, 15, '#9a6636', 1.8) + L('M' + (x + p[0] - 6) + ' ' + (y + p[1] - 10) + 'h13M' + (x + p[0] - 6) + ' ' + (y + p[1] - 4) + 'h13', '#8c9298', 2); }).join(''); }
  function rock(x, y, k, c) { return P([x - 26 * k, y, x - 20 * k, y - 16 * k, x - 4 * k, y - 25 * k, x + 13 * k, y - 18 * k, x + 27 * k, y - 2 * k, x + 8 * k, y + 5 * k], c) + P([x - 20 * k, y - 16 * k, x - 4 * k, y - 25 * k, x + 2 * k, y - 11 * k, x - 12 * k, y - 5 * k], 'rgba(255,244,220,.2)', 0); }
  function grave(x, y, k) { return sh(x, y, 9 * k, 3) + P('M' + n(x - 7 * k) + ' ' + y + 'v' + n(-13 * k) + 'a' + n(7 * k) + ' ' + n(7 * k) + ' 0 0 1 ' + n(14 * k) + ' 0v' + n(13 * k) + 'z', '#8f9698', 1.8) + L('M' + n(x) + ' ' + n(y - 15 * k) + 'v' + n(9 * k) + 'm' + n(-3 * k) + ' ' + n(-6 * k) + 'h' + n(6 * k), '#5c6468', 1.8); }
  function arch(x, y, w, h, c) { return P('M' + n(x - w / 2) + ' ' + y + 'V' + n(y - h) + 'H' + n(x + w / 2) + 'V' + y + 'H' + n(x + w * .27) + 'V' + n(y - h * .45) + 'a' + n(w * .27) + ' ' + n(w * .27) + ' 0 0 0 ' + n(-w * .54) + ' 0V' + y + 'z', c); }
  function bellS(x, y, k, c) { return P('M' + n(x - 4 * k) + ' ' + n(y - 26 * k) + 'q' + n(-9 * k) + ' ' + n(5 * k) + ' ' + n(-9 * k) + ' ' + n(15 * k) + 'l' + n(-5 * k) + ' ' + n(9 * k) + 'h' + n(36 * k) + 'l' + n(-5 * k) + ' ' + n(-9 * k) + 'q0 ' + n(-10 * k) + ' ' + n(-9 * k) + ' ' + n(-15 * k) + 'z', c || '#cf9a3a') + E(x, y + 1 * k, 3.5 * k, 3.5 * k, '#6a4a1c', 1.4) + L('M' + n(x - 6 * k) + ' ' + n(y - 18 * k) + 'v' + n(9 * k), '#ffe6a4', 2.6 * k); }

  // ---- a landmark for every stop; (x, y) = the ground just behind the stop ----
  var MARK = {
    1: function (x, y) { return house(x - 14, y, 56, 40, '#a8744c', '#5c3440', { ch: 1, t: -3 }) + L('M' + (x + 17) + ' ' + (y - 34) + 'h20', O, 4) + B(x + 26, y - 33, 13, 20, '#f3e3b8', 1.8) + P('M' + (x + 32) + ' ' + (y - 42) + 'q8 8 0 12q-7 -4 0 -12z', '#f08a24', 1.4) + lamp(x + 48, y + 3); },
    2: function (x, y) { return P('M' + (x - 42) + ' ' + y + 'v-26q42 -34 84 0v26z', '#6f7480') + E(x, y - 11, 19, 16, '#10131f', 2.4) + L('M' + (x - 11) + ' ' + (y - 23) + 'v22m11 -25v27m11 -24v22', '#4c5560', 3) + P([x - 12, y + 1, x + 12, y + 1, x + 20, y + 11, x - 20, y + 11], '#3d7f8c', 1.6); },
    3: function (x, y) { var s = sh(x, y, 46, 9); for (var i = 0; i < 5; i++) s += B(x - 44 + i * 13, y - 10 - i * 9, 52 - i * 5, 10 + i * 9, i % 2 ? '#a9a498' : '#c0bbae', 1.8); return s + barrels(x + 27, y) + E(x - 32, y - 12, 7, 5, '#f4f2ea', 1.5); },
    4: function (x, y) { return house(x - 8, y, 78, 50, '#8a4f42', '#4a2a34', { rh: 26, dark: 0 }) + B(x - 40, y - 108, 16, 56, '#7a4438') + B(x - 44, y - 112, 24, 8, '#5c342e') + smoke(x - 32, y - 112) + [0, 1, 2, 3].map(function (i) { return B(x - 24 + i * 15, y - 62, 7, 8 + (i * 5) % 12, '#f1dfb0', 1.4); }).join(''); },
    5: function (x, y) { return house(x - 14, y, 60, 34, '#7d4a40', '#3c3440', { rh: 18, ch: 1 }) + L('M' + (x + 24) + ' ' + y + 'l7 -48h20l7 48', O, 7) + L('M' + (x + 24) + ' ' + y + 'l7 -48h20l7 48', '#8a6238', 4) + bellS(x + 41, y - 12, .85); },
    23: function (x, y) { return B(x - 46, y - 26, 92, 26, '#737b88') + [0, 1, 2, 3, 4, 5].map(function (i) { return B(x - 46 + i * 16, y - 34, 10, 9, '#8a929e', 1.8); }).join('') + B(x + 6, y - 66, 26, 66, '#838b98') + B(x + 3, y - 74, 32, 10, '#9aa2ae') + win(x + 14, y - 54, 10, 15) + lampS(x - 32, y - 34); },
    24: function (x, y) { return house(x - 10, y, 74, 32, '#80603e', '#54443a', { rh: 22, dark: 2 }) + barrels(x + 36, y + 3); },
    25: function (x, y) { return house(x, y, 40, 58, '#b08a5a', '#3e4a5c', { rh: 26, t: 4 }) + lamp(x - 31, y + 2); },
    6: function (x, y) { return house(x + 4, y, 48, 42, '#6f8f94', '#3a5560', { rh: 24, t: 6 }) + P([x - 34, y, x - 12, y, x - 8, y - 70, x - 26, y - 70], '#7d9ca0') + P([x - 30, y - 69, x - 17, y - 100, x - 4, y - 69], '#3a5560') + win(x - 25, y - 60, 11, 17, 1) + P('M' + (x - 50) + ' ' + (y - 10) + 'q14 -6 26 0t26 0t26 0t26 0v18h-104z', 'rgba(46,110,128,.88)', 0) + L('M' + (x - 46) + ' ' + (y - 9) + 'q13 -6 25 0t26 0t26 0', '#a8dbe0', 2.2); },
    7: function (x, y) { return gates(x, y); }, 8: function (x, y) { return gates(x, y) + lamp(x + 47, y + 3); },
    9: function (x, y) { return house(x, y, 82, 30, '#7c5c80', '#43304e', { rh: 26, dark: 1 }) + L('M' + (x - 40) + ' ' + (y - 34) + 'l-12 34m0 -24l16 8m-10 -20l18 14', '#e6e2ee', 1.8); },
    10: function (x, y) { return B(x - 34, y - 58, 68, 58, '#8b8494') + P([x - 40, y - 58, x, y - 92, x + 40, y - 58], '#514a60') + [-22, -5, 12].map(function (a) { return win(x + a, y - 48, 11, 26); }).join('') + smoke(x, y - 90); },
    11: function (x, y) { return E(x, y - 4, 54, 11, 'rgba(8,8,16,.4)') + L('M' + (x - 42) + ' ' + y + 'L' + (x - 24) + ' ' + (y - 92) + 'H' + (x + 24) + 'L' + (x + 42) + ' ' + y, O, 13) + L('M' + (x - 42) + ' ' + y + 'L' + (x - 24) + ' ' + (y - 92) + 'H' + (x + 24) + 'L' + (x + 42) + ' ' + y, '#7d5a38', 8) + bellS(x, y - 18, 2.2, '#c48b34') + E(x - 45, y - 14, 14, 14, '#77807f', 2.4) + E(x - 45, y - 14, 5, 5, '#3c4244', 1.6) + E(x + 45, y - 12, 12, 12, '#8f9896', 2.4); },
    26: function (x, y) { return L('M' + (x - 62) + ' ' + (y - 24) + 'q62 16 124 0', '#d8c79c', 2.4) + P([x - 36, y - 6, x + 36, y - 6, x + 30, y + 7, x - 30, y + 7], '#7d5836') + L('M' + (x - 26) + ' ' + (y - 6) + 'v-14h52v14', '#a47c4c', 3) + lampS(x + 26, y - 20); },
    27: function (x, y) { return house(x, y, 72, 36, '#8a9296', '#44506a', { rh: 24, dark: 3 }) + bellS(x + 2, y - 60, .55); },
    28: function (x, y) { return B(x - 40, y - 28, 80, 28, '#4a3c30') + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return L('M' + (x - 34 + i * 11) + ' ' + (y - 25) + 'v22', '#969a98', 3); }).join('') + B(x - 45, y - 36, 90, 9, '#6a543c') + E(x - 12, y - 14, 2.6, 2.6, '#ffd34a') + E(x - 3, y - 14, 2.6, 2.6, '#ffd34a'); },
    12: function (x, y) { return arch(x, y, 66, 62, '#8e8c82') + P([x - 38, y - 62, x + 38, y - 62, x + 30, y - 72, x - 30, y - 72], '#a8a69a') + tree(x + 47, y + 2, .9); },
    13: function (x, y) { return B(x - 26, y - 92, 52, 92, '#9a8a72') + B(x + 26, y - 86, 14, 86, '#5f564c') + P([x - 32, y - 92, x + 2, y - 128, x + 44, y - 88], '#4d6a5c') + [0, 1, 2].map(function (i) { return win(x - 17, y - 84 + i * 27, 12, 18, i === 1) + win(x + 5, y - 84 + i * 27, 12, 18); }).join(''); },
    14: function (x, y) { return [[-24, 0, 24], [22, 3, 21], [0, -20, 19]].map(function (p) { return E(x + p[0], y + p[1], p[2], p[2] * .5, '#8a8a88', 2.4) + E(x + p[0], y + p[1] - 2, p[2] * .72, p[2] * .34, '#14121f', 1.6) + E(x + p[0] - 5, y + p[1] - 4, 6, 1.8, '#5b5680'); }).join(''); },
    15: function (x, y) { return [-39, -13, 13, 39].map(function (a) { return arch(x + a, y, 27, 38, '#a09c90'); }).join('') + P([x - 58, y - 38, x + 58, y - 38, x + 50, y - 50, x - 50, y - 50], '#5c6a62') + P('M' + (x - 52) + ' ' + (y - 3) + 'q13 -5 26 0t26 0t26 0t26 0v7h-104z', 'rgba(46,110,128,.85)', 0); },
    16: function (x, y) { return rock(x - 40, y, 1.5, '#5d6660') + rock(x + 44, y, 1.4, '#535c58') + P('M' + (x - 34) + ' ' + y + 'v-58q34 -44 68 0v58z', '#8c8f8a') + P('M' + (x - 19) + ' ' + y + 'v-42q19 -26 38 0v42z', '#15131f') + E(x, y - 24, 11, 14, 'rgba(120,216,206,.35)') + L('M' + x + ' ' + (y - 104) + 'v25m-9 -16h18', '#c9ccc4', 5); },
    17: function (x, y) { return boat(x, y, 1.5, '#5f4230') + B(x - 17, y - 42, 42, 24, '#7a5a3c') + win(x - 6, y - 37, 9, 13); },
    29: function (x, y) { return grave(x - 28, y, 1.3) + grave(x, y - 7, 1.5) + grave(x + 27, y + 1, 1.2) + tree(x + 50, y, 1.1, '#2c4a40'); },
    30: function (x, y) { var s = rock(x + 10, y, 1.6, '#66705f'); for (var i = 0; i < 6; i++) s += B(x - 30 + i * 8, y - 6 - i * 9, 24, 7, '#aaa79a', 1.6); return s + lamp(x + 29, y - 42, false); },
    31: function (x, y) { return arch(x - 30, y, 34, 52, '#a39a88') + arch(x + 34, y, 34, 52, '#a39a88') + B(x - 50, y - 62, 40, 11, '#bab09c') + B(x + 14, y - 62, 40, 11, '#bab09c') + P([x - 10, y - 62, x - 2, y - 54, x - 10, y - 51], '#bab09c', 1.6) + L('M' + (x - 10) + ' ' + (y - 58) + 'h24', '#a5783f', 4); },
    18: function (x, y) { var s = ''; for (var i = 4; i >= 0; i--) s += P([x - 46 - i * 5, y - i * 9 + 8, x + 46 + i * 5, y - i * 9 + 8, x + 42 + i * 5, y - i * 9 - 2, x - 42 - i * 5, y - i * 9 - 2], i % 2 ? '#8a8790' : '#a19ea6', 1.8); return P('M' + (x - 72) + ' ' + (y - 34) + 'q18 -11 36 0t36 0t36 0t36 0v-16h-144z', '#11131f', 0) + s; },
    19: function (x, y) { return rock(x, y, 2.4, '#6e6068') + P('M' + (x - 22) + ' ' + (y - 2) + 'v-20q22 -26 44 0v20z', '#1b1420') + [-16, -5, 7, 17].map(function (a, i) { return P([x + a - 3.5, y - 32 + i % 2 * 3, x + a + 3.5, y - 32 + i % 2 * 3, x + a, y - 12 - i % 3 * 5], '#f1dfb0', 1.3); }).join('') + E(x, y - 8, 6, 8, '#ffc864'); },
    20: function (x, y) { return rock(x, y, 1.9, '#77707a') + B(x - 16, y - 96, 32, 60, '#a59b90') + arch(x, y - 94, 38, 34, '#b9afa2') + bellS(x, y - 100, .6) + P([x - 24, y - 127, x, y - 156, x + 24, y - 127], '#5a4250'); },
    21: function (x, y) { return E(x, y - 12, 74, 34, '#c9a878') + E(x, y - 12, 66, 29, '#3a2c3c') + E(x, y - 10, 55, 23, '#0a0810') + L('M' + (x - 64) + ' ' + (y - 16) + 'q10 -26 62 -26t66 22', '#ffd694', 3.4) + E(x - 12, y - 14, 3.2, 3.2, '#f6e6c0') + E(x + 11, y - 14, 3.2, 3.2, '#f6e6c0'); },
    22: function (x, y) { return [[-28, '#2f7470'], [6, '#a24a3c'], [38, '#2f7470']].map(function (p, i) { var a = x + p[0]; return L('M' + (a - 13) + ' ' + y + 'v-30m26 30v-30', '#5a4030', 3.4) + B(a - 15, y - 14, 30, 13, '#8a5c34', 1.8) + P([a - 19, y - 27, a - 12, y - 42, a + 12, y - 42, a + 19, y - 27], p[1]) + P([a - 6, y - 27, a - 4, y - 42, a + 4, y - 42, a + 6, y - 27], '#efe4c8', 1.4); }).join(''); },
    32: function (x, y) { return [-46, -23, 0, 23, 46].map(function (a, i) { return lamp(x + a, y + (i % 2) * 6, i % 2 ? true : undefined); }).join(''); },
    33: function (x, y) { return house(x, y, 58, 40, '#a0705c', '#54303c', { rh: 26, dark: 1 }) + [-20, 0, 20].map(function (a) { return P('M' + (x + a - 4) + ' ' + (y + 5) + 'v-11a4 4 0 0 1 8 0v11z', '#f3e0b0', 1.4); }).join(''); },
    34: function (x, y) { return house(x - 6, y, 54, 38, '#a8744c', '#5c3440', { ch: 1, t: 3 }) + L('M' + (x - 34) + ' ' + (y - 8) + 'h68M' + (x - 24) + ' ' + (y - 19) + 'l16 12m24 -13l-16 12', '#8a6238', 4) + lamp(x + 42, y + 3); }
  };
  function gates(x, y) { return P([x - 58, y - 14, x + 58, y - 14, x + 58, y + 8, x - 58, y + 8], '#2f6f80', 0) + L('M' + (x - 50) + ' ' + (y - 4) + 'q12 -5 24 0t24 0t24 0t24 0', '#9fd2d8', 2) + B(x - 48, y - 40, 14, 48, '#8f959c') + B(x + 34, y - 40, 14, 48, '#747b84') + P([x - 34, y - 32, x - 1, y - 24, x - 1, y + 7, x - 34, y + 3], '#80603c') + P([x + 34, y - 32, x + 1, y - 24, x + 1, y + 7, x + 34, y + 3], '#644a30') + L('M' + (x - 58) + ' ' + (y - 45) + 'L' + (x - 4) + ' ' + (y - 30) + 'M' + (x + 58) + ' ' + (y - 45) + 'L' + (x + 4) + ' ' + (y - 30), '#c9a66c', 5); }

  // ---- roads ----
  function road(a, b, i) { var dx = b[0] - a[0], dy = b[1] - a[1], q = (i % 2 ? .16 : -.16); return 'M' + n(a[0]) + ' ' + n(a[1]) + 'Q' + n((a[0] + b[0]) / 2 - dy * q) + ' ' + n((a[1] + b[1]) / 2 + dx * q) + ' ' + n(b[0]) + ' ' + n(b[1]); }
  function pts(a, b, i) { var dx = b[0] - a[0], dy = b[1] - a[1], q = (i % 2 ? .16 : -.16), c = [(a[0] + b[0]) / 2 - dy * q, (a[1] + b[1]) / 2 + dx * q], o = []; for (var t = 0; t <= 1; t += .1) o.push([(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]); return o; }
  function edges() { var out = []; all().forEach(function (s) { (s.unlock || []).forEach(function (t) { out.push([s.id, t]); }); Object.keys(s.unlockIf || {}).forEach(function (f) { s.unlockIf[f].forEach(function (t) { out.push([s.id, t]); }); }); }); return out.filter(function (e) { return AT[e[0]] && AT[e[1]]; }); }
  function pos(id, w) { var a = AT[id]; return at(a[0], a[1], a[2], w); }

  // ---- the picture (cached: only roads change with the save) ----
  var MEMO = {};
  function scenery(w) {
    var key = (w ? 'w' : 't') + book()[0]; if (MEMO[key]) return MEMO[key];
    var S = size(w), W0 = S[0], H = S[1], out = [], s = '', r = rng(41), X0 = -900, X1 = W0 + 900, Y0 = -700, Y1 = H + 700, ids = Object.keys(AT).filter(function (i) { return D.SCEN[i]; });
    var col = ['#5b5f5e', '#4a6a5c', '#5f7458', '#8a7f7c'], rim = ['#33394a', '#24434a', '#37493e', '#4a3f4e'];
    // sea first, then the four lands with ragged edges
    s += '<defs><linearGradient id="jsea" x1="0" y1="' + (w ? 0 : 1) + '" x2="' + (w ? 1 : 0) + '" y2="0"><stop offset="0" stop-color="#1d3552"/><stop offset=".45" stop-color="#25506a"/><stop offset=".78" stop-color="#2a3a50"/><stop offset="1" stop-color="#15121e"/></linearGradient><linearGradient id="jair" x1="0" y1="' + (w ? 0 : 1) + '" x2="' + (w ? 1 : 0) + '" y2="0"><stop offset="0" stop-color="#0d1430" stop-opacity=".42"/><stop offset=".5" stop-color="#12203c" stop-opacity=".2"/><stop offset=".8" stop-color="#ffb880" stop-opacity=".08"/><stop offset="1" stop-color="#ffbf80" stop-opacity=".24"/></linearGradient></defs>';
    s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" fill="url(#jsea)"/>';
    for (var i = 0; i < 90; i++) { var wx = X0 + r() * (X1 - X0), wy = Y0 + r() * (Y1 - Y0); s += L('M' + n(wx) + ' ' + n(wy) + 'q8 -5 16 0t16 0', 'rgba(160,205,216,.35)', 2, i % 6 ? '' : ' class="jglint"'); }
    for (var a = 1; a <= 4; a++) { var d = '', q = rng(a * 77 + 5), x0, x1, y0, y1, k, st;
      if (w) { x0 = (a - 1) * 512 - (a === 1 ? 900 : 34); x1 = a * 512 + (a === 4 ? 60 : 4); y0 = [330, 262, 170, 262][a - 1]; y1 = [1000, 985, 1000, 962][a - 1] + (a === 1 || a === 3 ? 700 : 0); st = 74; }
      else { x0 = a === 2 || a === 4 ? 6 : -700; x1 = a === 1 || a === 3 ? 1200 : 398; y1 = H - (a - 1) * BAND + (a === 1 ? 700 : 20); y0 = H - a * BAND + 10; st = 74; if (a === 2) { x0 = -700; } if (a === 4) { x1 = 1200; } }
      var top = [], bot = [], jag = function (v, m) { return v + (q() - .5) * m; }; for (k = x0; k <= x1; k += st) { top.push(jag(k, 20), jag(y0, 44)); } for (k = x1; k >= x0; k -= st) bot.push(jag(k, 20), jag(y1, 34));
      d = pt(top.concat([x1 + 10, (y0 + y1) / 2]).concat(bot)); s += '<path d="' + d + '" fill="' + rim[a - 1] + '" transform="translate(4 20)"/>' + P(d, col[a - 1], 2.6); 
      s += '<clipPath id="jc' + key + a + '"><path d="' + d + '"/></clipPath><g clip-path="url(#jc' + key + a + ')">' + ground(a, w, q, x0, y0, x1, y1) + '</g>'; }
    // what stands around: never on a road, a stop or a name plate
    var P0 = ids.map(function (id) { return pos(id, w); }), rp = []; edges().forEach(function (e, j) { rp = rp.concat(pts(pos(e[0], w), pos(e[1], w), j)); });
    var ok = function (x, y, m) { return P0.every(function (p) { return x < p[0] - (w ? 108 : 78) || x > p[0] + (w ? 108 : 78) || y < p[1] - (w ? 26 : 22) || y > p[1] + (w ? 104 : 88); }) && P0.every(function (p) { return Math.abs(x - p[0]) > (w ? 82 : 66) || y > p[1] + 80 || y < p[1] - (w ? 175 : 122); }) && rp.every(function (p) { return Math.abs(x - p[0]) > m || p[1] > y + 14 || p[1] < y - m * 1.35; }); };
    var step = w ? 58 : 46, HC = ['#8d6a50', '#7a6a74', '#9a7c58', '#6f7f80', '#a07060'], RC = ['#5c3440', '#3e4a5c', '#4d5a4c', '#54443a'];
    for (a = 1; a <= 4; a++) { var rx0 = w ? (a - 1) * 512 : -160, rx1 = w ? a * 512 : 560, ry0 = w ? [372, 300, 215, 300][a - 1] : H - a * BAND + 60, ry1 = w ? [1080, 960, 1080, 940][a - 1] : H - (a - 1) * BAND - 8 + (a === 1 ? 120 : 0); if (w && a === 1) rx0 = -420;
      for (var y = ry0; y < ry1; y += step * .82) for (var x = rx0 + r() * 20; x < rx1; x += step) { var px = x + (r() - .5) * 18, py = y + (r() - .5) * 14, z = r(), kk = w ? 1 : .8, z2 = r(); if (!ok(px, py, w ? 40 : 30)) continue;
        out.push([py, a === 1 ? (z < .62 ? house(px, py, 30 + z2 * 16, 24 + z * 26, HC[Math.floor(z2 * 5)], RC[Math.floor(z * 6) % 4], { t: (z2 - .5) * 8, ch: z2 > .72, dark: z2 < .4 ? 1 : 0 }) : z < .74 ? lamp(px, py) : z < .82 ? barrels(px, py) : z < .92 ? tree(px, py, .8) : '') :
          a === 2 ? (z < .46 ? reeds(px, py, kk) : z < .58 ? tree(px, py, .75, '#44614a') : z < .64 ? L('M' + n(px - 12) + ' ' + n(py) + 'v-13m12 14v-13m12 12v-13M' + n(px - 16) + ' ' + n(py - 8) + 'h32', '#6a4f34', 3.4) : z < .69 ? house(px, py, 30, 22, '#7a7466', '#48505a', { dark: 1 }) : '') :
          a === 3 ? (z < .55 ? tree(px, py, .8 + z2 * .5, z2 > .5 ? '#2f5348' : '#3b6350') : z < .68 ? rock(px, py, .5 + z2 * .3, '#6d766e') : z < .78 ? grave(px, py, .8) : z < .83 ? arch(px, py, 24, 32, '#8e8c82') : '') :
          (z < .42 ? rock(px, py, .5 + z2 * .6, z2 > .5 ? '#6e6670' : '#7d747a') : z < .5 ? lamp(px, py, z2 > .4) : z < .58 ? L('M' + n(px) + ' ' + n(py) + 'l3 -24m0 10l-9 -10m9 4l9 -9', '#40353c', 3.6) : '')]); } }
    ids.forEach(function (id) { var p = pos(id, w), kk = w ? 1 : .74, up = w ? 30 : 24; var mk = LM[id] || id; if (MARK[mk]) out.push([p[1] - up, '<g transform="translate(' + n(p[0]) + ' ' + n(p[1] - up) + ') scale(' + kk + ')">' + MARK[mk](0, 0) + '</g>']); });
    (w ? [[140, 250, 1.2, 1], [330, 215, .8, 1], [500, 160, .7], [730, 180, 1], [980, 205, .8, 1], [1720, 190, .9], [1930, 215, .7]] : []).forEach(function (b) { out.push([b[1], boat(b[0], b[1], b[2], b[3] ? '#6a4430' : '#54443e', b[3])]); });
    out.sort(function (p, q2) { return p[0] - q2[0]; });
    return (MEMO[key] = [s, out.map(function (o) { return o[1]; }).join('') + '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" fill="url(#jair)" pointer-events="none"/>']);
  }
  // paving, fields, terraces, wet sand
  function ground(a, w, q, x0, y0, x1, y1) {
    var s = '', i, x, y, lx = Math.max(x0, -300), hx = Math.min(x1, w ? 2300 : 700), hy = Math.min(y1, y0 + 1100);
    if (a === 1) for (i = 0; i < 150; i++) { x = lx + q() * (hx - lx); y = y0 + q() * (hy - y0); s += E(x, y, 8 + q() * 8, 4 + q() * 3, i % 3 ? 'rgba(138,142,138,.35)' : 'rgba(40,44,54,.3)'); }
    if (a === 2) { for (i = 0; i < 9; i++) { y = y0 + 40 + i * (hy - y0) / 9; s += L('M' + (lx - 20) + ' ' + n(y) + 'q80 ' + n(-30 + q() * 60) + ' 160 0t160 0t160 0t160 0', i % 2 ? '#35606a' : '#3d6e74', 14 + q() * 14) + L('M' + (lx - 20) + ' ' + n(y - 4) + 'q80 ' + n(-20) + ' 160 0t160 0t160 0', 'rgba(170,214,214,.35)', 2); } for (i = 0; i < 60; i++) s += E(lx + q() * (hx - lx), y0 + q() * (hy - y0), 14 + q() * 16, 5 + q() * 4, 'rgba(118,146,92,.35)'); }
    if (a === 3) for (i = 0; i < 6; i++) { y = y0 + 70 + i * (hy - y0) / 6.4; s += P('M' + (lx - 40) + ' ' + n(y) + 'q110 ' + n(-36 + q() * 26) + ' 230 0t230 0t230 0t230 0v' + 18 + 'q-120 16 -230 0t-230 0t-230 0t-230 0z', '#8d8a7a', 1.6) + '<path d="M' + (lx - 40) + ' ' + n(y + 18) + 'h1200v70h-1200z" fill="' + (i % 2 ? 'rgba(88,116,80,.55)' : 'rgba(70,96,72,.5)') + '"/>'; }
    if (a === 4) { for (i = 0; i < 90; i++) { x = lx + q() * (hx - lx); y = y0 + q() * (hy - y0); s += E(x, y, 5 + q() * 6, 3 + q() * 2, i % 2 ? 'rgba(190,178,170,.4)' : 'rgba(58,48,60,.4)'); } for (i = 0; i < 5; i++) s += L('M' + n(lx + q() * 300) + ' ' + n(y0 + 60 + i * (hy - y0) / 5) + 'q60 -22 120 0t120 6t120 -8', 'rgba(24,18,30,.35)', 9); }
    return s;
  }

  // ---- the screen ----
  function minsOf(s) { return s.mins || 30; }
  function build() {
    var w = wide(), S = size(w), sc = scenery(w), box = el('div', 'jm ' + (w ? 'wide' : 'tall')), id, svg, open = function (s) { return /open|done/.test(W.state(CAMP, s)); };
    var nx = CAMP.story && CAMP.story.next, list = all().filter(function (s) { return AT[s.id]; }), todo = list.filter(function (s) { return W.state(CAMP, s) === 'open'; }), main = todo.filter(function (s) { return !s.side; }), cur = nx && todo.some(function (s) { return s.id === +nx; }) ? +nx : (main[0] || todo[0] || {}).id;
    var rd = ''; edges().forEach(function (e, i) { var A = D.SCEN[e[0]], T = D.SCEN[e[1]], d = road(pos(e[0], w), pos(e[1], w), i), won = CAMP.done[e[0]], shut = W.state(CAMP, T) === 'locked'; rd += L(d, 'rgba(12,10,16,.55)', w ? 21 : 16) + L(d, shut ? '#4c4a4c' : won ? '#e0b45c' : '#8d8878', w ? 15 : 11) + L(d, shut ? '#33313a' : won ? '#fff0bc' : '#c2bca8', w ? 3.4 : 2.6, ' stroke-dasharray="' + (won ? '1 0' : w ? '7 13' : '5 10') + '"'); });
    svg = '<svg class="jsvg" viewBox="0 0 ' + S[0] + ' ' + S[1] + '" aria-hidden="true">' + sc[0] + rd + sc[1] + '</svg>'; box.innerHTML = svg;
    [1, 2, 3, 4].forEach(function (a) { var p = w ? [(a - 1) * 512 + 256, [300, 225, 82, 178][a - 1]] : [201, S[1] - a * BAND + 34], h = el('h3', 'jact', '<small>' + ['I', 'II', 'III', 'IV'][a - 1] + '</small> ' + esc((ACTS[book()] || [])[a - 1] || W.ACTS[a - 1].title)); h.style.cssText = 'left:' + p[0] / S[0] * 100 + '%;top:' + p[1] / S[1] * 100 + '%'; box.appendChild(h); });
    list.forEach(function (s) {
      var st = W.state(CAMP, s), p = pos(s.id, w), b = el('button', 'node pin' + (st === 'done' ? ' done' : st === 'open' ? ' open' : ' locked') + (st === 'locked' ? ' shut' : '') + (s.boss ? ' boss' : '') + (s.side ? ' side' : '') + (s.id === cur ? ' cur' : ''));
      b.type = 'button'; b.dataset.id = s.id; b.style.left = p[0] / S[0] * 100 + '%'; b.style.top = p[1] / S[1] * 100 + '%'; var img = st === 'done' ? 'node-done' : st !== 'open' ? 'node-locked' : s.boss ? 'node-boss' : 'node-open';
      b.setAttribute('aria-label', s.n + (st === 'done' ? ', won' : st === 'open' ? ', open' : ', closed. ' + W.opensBy(s))); b.innerHTML = '<span class="pcoin" style="background-image:url(' + WD_MAP[img] + ')"></span><span class="no" hidden>' + s.id + '</span><span class="pname">' + esc(s.n) + '</span>';
      b.addEventListener('click', function () { card(s, box); }); box.appendChild(b);
    });
    if (window.WDDELVE && book() !== 'road') { var dp = w ? [1040, 940] : [68, S[1] - BAND + 300], wl = el('button', 'node pin open delve'); wl.type = 'button'; wl.style.left = dp[0] / S[0] * 100 + '%'; wl.style.top = dp[1] / S[1] * 100 + '%'; wl.setAttribute('aria-label', 'The Old Well: a new dungeon every time'); wl.innerHTML = '<span class="wellp"><svg viewBox="-50 -78 100 100">' + E(0, 8, 42, 13, 'rgba(8,8,16,.4)') + P([-34, 4, -34, -20, 34, -20, 34, 4], '#8b909a') + L('M-20 -20v24M0 -20v24M20 -20v24M-34 -8h68', '#5a606c', 2) + E(0, -20, 34, 11, '#a7acb6', 2.4) + E(0, -20, 25, 7, '#0c0e18', 2) + L('M-30 -22v-36M30 -22v-36', '#7a5636', 5) + P([-40, -54, 0, -76, 40, -54], '#5c3440') + L('M0 -58v30', '#d8c79c', 2.2) + '</svg></span><span class="pname">The Old Well</span>'; wl.addEventListener('click', function () { WDDELVE.open(box); }); box.appendChild(wl); }
    return box;
  }
  function card(s, box) {
    var old = document.querySelector('.jcard'); if (old) old.remove(); var st = W.state(CAMP, s), c = el('div', 'jcard'), best = (CAMP.stars || {})[s.id] || 0; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', s.n);
    if ((s.reg || s.look) && window.WDLOOK) c.appendChild(WDLOOK.icon(s.reg || s.look, 160)); var no = s.pub && st !== 'locked' ? C.roadOpen(CAMP, s) : '';
    var t = el('div', 'jt', '<h3>' + esc(s.n) + '</h3><p class="jp">' + esc(s.place || '') + '</p><p><b>' + esc(s.kind || s.goal.text) + '</b> · about ' + minsOf(s) + ' minutes' + (st === 'done' ? ' · ' + best + ' of 3 stars' : '') + '</p><p class="jr">' + esc(no && st !== 'hidden' ? 'Not now: ' + no + '.' : st === 'open' || st === 'done' ? s.note || (D.REGION[s.reg] || {}).rule || '' : st === 'locked' ? 'Closed: ' + W.lockText(s) + '.' : W.opensBy(s) + '.') + '</p>'), r = el('div', 'jb');
    r.appendChild(btn('Close', '', function () { c.remove(); })); if ((st === 'open' || st === 'done') && !no) r.appendChild(btn(st === 'done' ? 'Play again' : 'Go', 'go', function () { showBrief(s.id); }, 'gobtn')); t.appendChild(r); c.appendChild(t); $('camp').appendChild(c);
    document.querySelectorAll('.jm .pin.sel').forEach(function (x) { x.classList.remove('sel'); }); var b = box.querySelector('.pin[data-id="' + s.id + '"]'); if (b) b.classList.add('sel');
  }
  window.JOURNEY = { draw: function () {   // called by the last step of showCamp (ui17): takes the place of the plain list
    var s = $('camp'); if (!s || !CAMP) return; var old = s.querySelectorAll('.chap, .sact, .nodes'); if (!old.length) { s.classList.remove('jmap'); return; }
    turn(); s.classList.add('jmap'); var m = build(), v = el('div', 'jview'); v.appendChild(m); s.insertBefore(v, old[0]); old.forEach(function (e) { e.remove(); });
    var hd = s.querySelector('.camphead'), pa = s.querySelector('.party'); if (hd && pa) { var tb = el('div', 'jtop'); s.insertBefore(tb, hd); tb.appendChild(hd); tb.appendChild(pa); }
    // everything else on this screen (town, quests, events) lives in one window behind the Town button; a waiting town event is its own card
    var rest = [].slice.call(s.children).filter(function (c) { return !/jtop|jview|jcard|tev/.test(c.className); });
    if (rest.length) { var tw = el('div', 'jtown'); tw.hidden = true; tw.setAttribute('role', 'dialog'); tw.setAttribute('aria-label', 'Town'); var inn = el('div', 'jtin'); rest.forEach(function (c) { inn.appendChild(c); }); inn.insertBefore(btn('Back to the map', 'go x', function () { tw.hidden = true; }, 'townclose'), inn.firstChild); tw.appendChild(inn); s.appendChild(tw); var bk = btn(book() === 'road' ? 'Extra adventures' : 'The road', '', function () { CAMP.book = book() === 'road' ? 'extra' : 'road'; C.save(CAMP); showCamp(); }, 'bookbtn'); if (hd) hd.insertBefore(bk, hd.querySelector('button')); var tg = btn('Town', '', function () { tw.hidden = !tw.hidden; }, 'townbtn'); if (hd) hd.insertBefore(tg, hd.querySelector('button')); }
    fit(m, v); setTimeout(function () { fit(m, v); var c = m.querySelector('.pin.cur') || m.querySelector('.pin.open'); if (c && m.classList.contains('tall')) v.scrollTop = Math.max(0, c.offsetTop - v.clientHeight * .55); }, 30);
  } };
  function fit(m, v) { var S = size(m.classList.contains('wide')); if (m.classList.contains('wide')) { var k = Math.min(v.clientWidth / S[0], v.clientHeight / S[1]); m.style.width = S[0] * k + 'px'; m.style.height = S[1] * k + 'px'; } else { var q = Math.min(1.5, v.clientWidth / S[0]); m.style.width = S[0] * q + 'px'; m.style.height = S[1] * q + 'px'; } }
  var was = wide(); addEventListener('resize', function () { var c = $('camp'), m = c && !c.hidden && c.querySelector('.jm'); if (!m) { was = wide(); return; } if (wide() !== was) { was = wide(); showCamp(); } else fit(m, c.querySelector('.jview')); });
})();

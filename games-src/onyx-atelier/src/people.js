/* ===== The people of the journey, drawn once for the map, the stop card and the story stage. A figure fills a box of 120 x 184, feet at y 180;
   the arms are separate (box 40 x 60, shoulder at 20,8) so that the stage can move them. (FLAG: none) ===== */
var OFIG = (function () {
  function P(a, f) { return '<path d="M' + a.join('L') + 'z" fill="' + f + '"/>'; }
  function S(d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; }
  function E(x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"/>'; }
  function R(x, y, w, h, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (r || 0) + '"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(c, d, t) { var a = hex(c), b = hex(d); return '#' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function dk(c, t) { return mix(c, '#20140c', t); }
  function lt(c, t) { return mix(c, '#fff8e6', t); }
  var GOLD = '#e0ad3c', INK = '#2a1c10';
  // w = half width of the hem, s = half width of the shoulders
  var WHO = {
    you: { sk: '#eec09a', hair: '#6b3f22', c: '#1f7a5a', w: 31, s: 21, leg: '#4a3420' }, pip: { sk: '#f3cfae', hair: '#d9702e', c: '#3f78b5', w: 27, s: 20, leg: '#8a5a30' },
    odile: { sk: '#eac3a4', hair: '#d9d5d2', c: '#2f2f3b', w: 36, s: 19, gown: 1 }, corwin: { sk: '#d9a273', hair: '#241c1c', c: '#27406e', w: 27, s: 25, leg: '#1d1a24' },
    saffi: { sk: '#8a5a3e', hair: '#2a1a18', c: '#c23a2c', w: 24, s: 21, leg: '#4a3a34' }, verena: { sk: '#f3dcc8', hair: '#f3eee6', c: '#7c4aa0', w: 45, s: 18, gown: 1 },
    bastien: { sk: '#e9b48c', hair: '#8d8378', c: '#6f7a3a', w: 39, s: 27, leg: '#3f3a26' }, marta: { sk: '#c98f63', hair: '#9c4a2a', c: '#8a5a30', w: 33, s: 30, leg: '#3a2c22' }, master: { sk: '#e0ad3c', hair: '#1c1a22', c: '#24222c', w: 42, s: 24, gown: 1 }
  };
  function coat(d, y0, y1) {   // four long facets, light from the left
    var s = d.s, w = d.w, c = d.c, m = 60; return P([[m - s, y0 + 6], [m - s + 9, y0], [m - 3, y0], [m - w * .3, y1 + 2], [m - w, y1]], c) + P([[m - s, y0 + 6], [m - s * .55, y0 + 18], [m - w * .72, y1], [m - w, y1]], lt(c, .2)) + P([[m - 3, y0], [m + s - 9, y0], [m + s, y0 + 6], [m + w, y1], [m - w * .3, y1 + 2]], dk(c, .13)) + P([[m + s, y0 + 6], [m + s * .5, y0 + 20], [m + w * .55, y1 + 1], [m + w, y1]], dk(c, .34));
  }
  function chain(y, k) { var s = L('M46 ' + y + 'Q60 ' + (y + 26 * k) + ' 74 ' + y, '#7a5208', 3.6) + L('M46 ' + y + 'Q60 ' + (y + 26 * k) + ' 74 ' + y, '#f3cf6a', 1.8); return s + P([[60, y + 9 * k], [65.5, y + 15 * k], [60, y + 23 * k], [54.5, y + 15 * k]], '#d4243f') + P([[60, y + 9 * k], [60, y + 15 * k], [54.5, y + 15 * k]], '#ff9aa6'); }
  function dress(who, d) {
    var s = '', g = d.gown, y1 = g ? 176 : 146;
    if (who === 'pip') s += P([[30, 92], [42, 84], [80, 84], [92, 94], [94, 134], [82, 142], [38, 142], [28, 132]], '#a8703e') + P([[30, 92], [42, 84], [44, 142], [38, 142], [28, 132]], '#c98f55') + R(84, 104, 15, 20, '#8a5a30', 4) + E(91, 100, 6, 5, '#e0ad3c');
    if (!g) s += [-1, 1].map(function (q) { var x = 60 + q * d.w * .42; return P([[x - 8, 138], [x + 8, 138], [x + 7, 172], [x - 7, 172]], q < 0 ? d.leg : dk(d.leg, .2)) + P([[x - 9, 170], [x + 7, 170], [x + (q < 0 ? 8 : 13), 180], [x - (q < 0 ? 13 : 8), 180]], INK); }).join('');
    s += coat(d, 86, y1);
    if (who === 'you') s += P([[46, 96], [74, 96], [82, 146], [38, 146]], '#a8703e') + P([[46, 96], [54, 96], [50, 146], [38, 146]], '#c98f55') + R(50, 118, 20, 13, '#8a5a30', 2) + L('M56 118v-7M62 118v-9', '#e6d5b2', 2.4) + chain(88, 1);
    if (who === 'pip') s += P([[42, 84], [78, 84], [74, 95], [60, 99], [46, 95]], '#f0b63c') + P([[50, 94], [60, 97], [54, 118], [45, 114]], '#e09a24') + R(33, 122, 14, 4, '#c98f55', 1);
    if (who === 'odile') s += P([[48, 86], [72, 86], [60, 108]], '#f4e8cf') + P([[60, 90], [65, 97], [60, 105], [55, 97]], '#14935c') + P([[60, 90], [60, 97], [55, 97]], '#7fdcae') + L('M25 172H95', GOLD, 4) + L('M40 124Q60 133 80 124', GOLD, 3) + L('M52 130V150', GOLD, 1.8) + E(52, 153, 5, 5, '#f4e8cf') + L('M52 158v0', GOLD, 3);
    if (who === 'corwin') s += L('M60 90V144', GOLD, 2) + [100, 112, 124].map(function (y) { return E(53, y, 2.7, 2.7, GOLD) + E(67, y, 2.7, 2.7, GOLD); }).join('') + P([[31, 88], [48, 84], [47, 93], [32, 96]], GOLD) + P([[89, 88], [72, 84], [73, 93], [88, 96]], '#b98420') + R(36, 131, 48, 6, '#1d1a24', 1) + R(55, 130, 10, 8, GOLD, 1) + P([[50, 85], [70, 85], [66, 94], [54, 94]], '#f4e8cf');
    if (who === 'saffi') s += P([[50, 86], [70, 86], [66, 146], [54, 146]], '#f4e8cf') + P([[44, 84], [76, 84], [70, 97], [60, 101], [50, 97]], '#e0ad3c') + R(35, 126, 50, 6, '#4a2f18', 1) + E(76, 134, 8, 7, '#a8703e');
    if (who === 'verena') s += P([[60, 112], [84, 176], [36, 176]], '#e7cdf0') + P([[60, 112], [60, 176], [36, 176]], '#f6e6fa') + [128, 144, 160].map(function (y, i) { return P([[60, y - 5], [60 + 7 + i, y], [60, y + 5], [60 - 7 - i, y]], '#e0687a'); }).join('') + E(60, 95, 0, 0, INK) + [47, 53, 60, 67, 73].map(function (x, i) { return E(x, 88 + [0, 4, 6, 4, 0][i], 3.4, 3.4, '#fffaf0'); }).join('') + L('M42 112H78', GOLD, 4);
    if (who === 'bastien') s += P([[52, 86], [68, 86], [70, 146], [50, 146]], '#e6d5b2') + [[31, 104], [31, 124], [74, 104], [74, 124]].map(function (q, i) { return R(q[0], q[1], 15, 13, dk(d.c, .22), 2) + R(q[0], q[1], 15, 4, lt(d.c, .2), 1) + (i % 2 ? L('M' + (q[0] + 5) + ' ' + q[1] + 'v-6', '#d4243f', 2.4) : E(q[0] + 9, q[1] - 1, 3.4, 3.4, GOLD)); }).join('') + E(60, 128, 7, 7, 'none') + '<circle cx="60" cy="126" r="7" fill="none" stroke="' + GOLD + '" stroke-width="2.4"/>' + L('M56 133v9M60 134v11M64 133v8', GOLD, 2.6);
    if (who === 'marta') s += P([[42, 88], [78, 88], [84, 146], [36, 146]], '#4a5a6a') + P([[42, 88], [51, 88], [48, 146], [36, 146]], '#6a7c8e') + L('M44 88L40 82M76 88L80 82', '#4a5a6a', 6) + E(46, 96, 3, 3, GOLD) + E(74, 96, 3, 3, GOLD) + R(50, 108, 20, 14, '#38454f', 2) + R(34, 128, 52, 6, '#2a1c10', 1);
    if (who === 'master') s += P([[60, 86], [70, 176], [50, 176]], '#3a3745') + L('M20 173H100', GOLD, 4) + chain(90, 1.5);
    return s;
  }
  function back(who, d) {   // hair and hat behind the head
    var h = d.hair;
    if (who === 'you') return P([[36, 46], [42, 26], [60, 19], [78, 26], [84, 46], [84, 70], [74, 78], [46, 78], [36, 70]], dk(h, .2));
    if (who === 'odile') return E(60, 19, 14, 12, h) + E(56, 16, 7, 6, lt(h, .5)) + L('M44 12L76 25', GOLD, 3) + E(43, 12, 4, 4, '#d4243f');
    if (who === 'saffi') return [[38, 1], [82, -1]].map(function (q) { return [60, 74, 88, 101].map(function (y, i) { return E(q[0] - q[1] * i * 1.5, y, 7 - i * .6, 9, i % 2 ? h : lt(h, .16)); }).join('') + E(q[0] - q[1] * 5, 111, 4, 4, GOLD); }).join('');
    if (who === 'verena') return S('M33 58C24 34 36 2 60 0C84 2 96 34 87 58C84 72 36 72 33 58z', h) + S('M33 58C24 34 36 2 60 0C50 14 44 36 46 62z', '#fff') + E(31, 66, 8, 8, h) + E(89, 66, 8, 8, dk(h, .12)) + E(32, 80, 6.5, 6.5, h) + E(88, 80, 6.5, 6.5, dk(h, .12));
    if (who === 'marta') return [[36, 1], [84, -1]].map(function (q) { return [66, 79, 92].map(function (y, i) { return E(q[0] - q[1] * i, y, 8 - i, 9, i % 2 ? dk(h, .18) : h); }).join('') + R(q[0] - 5 - q[1] * 2, 98, 9, 4, '#e0ad3c', 1); }).join('');
    if (who === 'master') return P([[60, 8], [86, 30], [92, 92], [28, 92], [34, 30]], d.c) + P([[60, 8], [34, 30], [28, 92], [44, 92]], lt(d.c, .18)) + P([[60, 8], [86, 30], [92, 92], [78, 92]], dk(d.c, .4));
    return '';
  }
  function front(who, d) {
    var h = d.hair;
    if (who === 'you') return P([[37, 52], [40, 30], [60, 21], [80, 30], [83, 52], [76, 42], [62, 36], [48, 40]], h) + P([[40, 30], [60, 21], [62, 36], [48, 40]], lt(h, .22));
    if (who === 'pip') return P([[37, 50], [32, 40], [41, 38], [38, 28], [50, 32], [60, 25], [66, 33], [78, 27], [78, 37], [88, 40], [82, 50], [74, 42], [60, 40], [46, 42]], h) + P([[38, 33], [44, 18], [62, 13], [79, 20], [83, 33], [60, 29]], '#3f78b5') + P([[38, 33], [44, 18], [62, 13], [60, 29]], '#6fa2d6') + P([[60, 28], [83, 32], [96, 39], [78, 39]], '#2a5585') + [[46, 62], [50, 65], [70, 65], [74, 62]].map(function (q) { return E(q[0], q[1], 1.2, 1.2, '#c97a4a'); }).join('');
    if (who === 'odile') return P([[38, 50], [42, 31], [60, 24], [78, 31], [82, 50], [70, 37], [60, 34], [50, 37]], h) + P([[42, 31], [60, 24], [60, 34], [50, 37], [38, 50]], lt(h, .6)) + '<g fill="none" stroke="' + GOLD + '" stroke-width="2"><circle cx="51" cy="54" r="7.4"/><circle cx="69" cy="54" r="7.4"/><path d="M58.400 53q1.600 -1.600 3.200 0"/></g>';
    if (who === 'corwin') return P([[36, 36], [40, 20], [60, 13], [80, 20], [84, 36], [60, 32]], '#27406e') + P([[36, 36], [40, 20], [60, 13], [60, 32]], '#456399') + L('M37 36Q60 28 83 36', GOLD, 4) + P([[38, 39], [60, 33], [82, 39], [78, 45], [60, 41], [42, 45]], '#1d1a24') + P([[60, 17], [65, 22], [60, 28], [55, 22]], '#e7f0fa') + P([[39, 56], [43, 66], [51, 69], [60, 66], [69, 69], [77, 66], [81, 56], [78, 76], [60, 86], [42, 76]], h) + P([[39, 56], [43, 66], [51, 69], [60, 86], [42, 76]], lt(h, .16));
    if (who === 'saffi') return P([[37, 44], [42, 27], [60, 20], [78, 27], [83, 44], [60, 36]], '#e0ad3c') + P([[37, 44], [42, 27], [60, 20], [60, 36]], '#f3cf6a') + P([[80, 36], [96, 30], [92, 42]], '#e0ad3c') + [[50, 29], [70, 29]].map(function (q) { return E(q[0], q[1], 9, 7.5, '#4a2f18') + E(q[0], q[1], 6.4, 5.2, '#8fc8e0') + E(q[0] - 2, q[1] - 1.500, 2, 1.500, '#fff'); }).join('');
    if (who === 'verena') return S('M38 48C40 30 80 30 82 48C72 38 48 38 38 48z', h) + P([[60, 4], [68, 13], [60, 24], [52, 13]], '#2f63d6') + P([[60, 4], [60, 13], [52, 13]], '#8fb0ff') + L('M42 22Q60 34 78 22', GOLD, 3) + E(74, 66, 1.500, 1.500, INK);
    if (who === 'bastien') return E(38, 48, 6, 9, h) + E(82, 48, 6, 9, dk(h, .15)) + L('M50 31q9 -5 17 -1', lt(d.sk, .5), 3) + S('M60 65C52 60 40 64 34 73C44 75 54 73 60 69C66 73 76 75 86 73C80 64 68 60 60 65z', h) + S('M60 65C52 60 40 64 34 73C44 75 54 73 60 69z', lt(h, .3));
    if (who === 'marta') return P([[35, 42], [38, 24], [60, 13], [82, 24], [85, 42], [60, 37]], '#e0ad3c') + P([[35, 42], [38, 24], [60, 13], [60, 37]], '#f6d982') + P([[82, 24], [85, 42], [72, 39], [70, 18]], '#b98420') + R(32, 39, 56, 5, '#8a6010', 2) + E(60, 27, 9, 9, '#4a3420') + E(60, 27, 6.5, 6.500, '#fff6cf') + S('M43 66q5 -3 8 1q-3 4 -8 -1z', 'rgba(42,28,16,.35)');
    if (who === 'master') return P([[43, 34], [60, 27], [77, 34], [79, 58], [70, 76], [60, 80], [50, 76], [41, 58]], GOLD) + P([[43, 34], [60, 27], [60, 80], [50, 76], [41, 58]], '#f6d982') + P([[45, 51], [57, 53], [55, 59], [47, 58]], INK) + P([[75, 51], [63, 53], [65, 59], [73, 58]], INK) + L('M53 70H67', '#7a5208', 2.4) + P([[60, 32], [65, 38], [60, 45], [55, 38]], '#d4243f');
    return '';
  }
  function face(who, d, m) {
    if (who === 'master') return '';
    var s = '', br = dk(d.hair === '#f3eee6' || d.hair === '#d9d5d2' ? '#9c948c' : d.hair, .15), low = who === 'corwin' || who === 'bastien', y = low ? 73 : 69;
    s += E(45.500, 64, 5, 3.400, 'rgba(214,72,62,.24)') + E(74.500, 64, 5, 3.400, 'rgba(214,72,62,.24)');
    s += [51, 69].map(function (x, i) { var q = i ? 1 : -1; if (m === 'laugh') return L('M' + (x - 4) + ' 55q4 -5 8 0', INK, 2.4); return E(x, 54, m === 'oh' ? 4.600 : 4, m === 'sly' || m === 'flat' ? 2.700 : m === 'oh' ? 5.400 : 4.800, '#fff') + E(x + (m === 'sly' ? 1.400 : 0), 54.600, 2.700, m === 'sly' || m === 'flat' ? 2.500 : 3.300, INK) + E(x - .9 + (m === 'sly' ? 1.400 : 0), 53.200, 1, 1, '#fff'); }).join('');
    var b = { oh: [44, 44], sad: [47.500, 43.500], cross: [44, 48.500], flat: [47, 47], sly: [44.500, 47.500], laugh: [45, 44] }[m] || [46.500, 45.500];   // outer, inner end of the brows
    s += L('M45.500 ' + b[0] + 'L56 ' + b[1], br, 2.600) + L('M74.500 ' + (m === 'sly' ? 43 : b[0]) + 'L64 ' + (m === 'sly' ? 43 : b[1]), br, 2.600) + L('M60 57l-1.500 4.500h3', dk(d.sk, .3), 1.700);
    var red = who === 'corwin' ? '#f0b9a0' : '#8f2a22', M = { oh: E(60, y + 1, 4.200, 5.200, '#5c1712'), sad: L('M53 ' + (y + 3) + 'Q60 ' + (y - 3) + ' 67 ' + (y + 3), red, 2.600), cross: L('M53 ' + (y + 2) + 'Q60 ' + (y - 2) + ' 67 ' + (y + 1), red, 2.800), flat: L('M54 ' + (y + 1) + 'H66', red, 2.600), sly: L('M54 ' + (y + 1) + 'Q62 ' + (y + 4) + ' 68 ' + (y - 3), red, 2.600), laugh: S('M51 ' + (y - 3) + 'H69Q67 ' + (y + 8) + ' 60 ' + (y + 8) + 'Q53 ' + (y + 8) + ' 51 ' + (y - 3) + 'z', '#5c1712') + S('M53 ' + (y - 3) + 'H67L66 ' + y + 'H54z', '#fff') };
    return s + (M[m] || L('M53 ' + (y - 1) + 'Q60 ' + (y + 6) + ' 67 ' + (y - 1), red, 2.600));
  }
  function head(d) { return P([[53, 74], [67, 74], [68, 90], [52, 90]], dk(d.sk, .18)) + P([[38, 46], [44, 32], [60, 26], [76, 32], [82, 46], [81, 62], [73, 76], [60, 82], [47, 76], [39, 62]], d.sk) + P([[76, 32], [82, 46], [81, 62], [73, 76], [60, 82], [70, 66], [74, 48]], dk(d.sk, .1)) + E(38, 57, 4, 6, d.sk) + E(82, 57, 4, 6, dk(d.sk, .12)); }
  function body(who, mood) { var d = WHO[who]; return back(who, d) + dress(who, d) + (who === 'master' ? '' : head(d)) + (who === 'corwin' ? front(who, d) + face(who, d, mood || '') : face(who, d, mood || '') + front(who, d)); }
  function arm(who) { var d = WHO[who], c = d.c; return P([[11, 6], [20, 2], [29, 6], [27, 40], [13, 40]], c) + P([[11, 6], [20, 2], [18, 40], [13, 40]], lt(c, .22)) + P([[29, 6], [27, 40], [22, 40], [24, 5]], dk(c, .3)) + (who === 'corwin' || who === 'verena' || who === 'odile' || who === 'master' ? R(12, 36, 16, 5, GOLD, 1) : R(12, 36, 16, 5, dk(c, .3), 1)) + E(20, 47, 6.500, 7.500, who === 'corwin' || who === 'verena' ? '#fffaf0' : who === 'marta' ? '#5a4632' : who === 'master' ? '#1c1a22' : d.sk); }
  function svg(inner, w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 3 + '" height="' + h * 3 + '">' + inner + '</svg>'; }
  function uri(s) { return 'data:image/svg+xml,' + encodeURIComponent(s); }
  // the whole figure with its arms down: for the map and the cards
  function whole(who, mood) { var d = WHO[who], a = arm(who), x = d.s; return svg('<g transform="translate(' + (60 - x - 14) + ' 84) rotate(12 20 8)">' + a + '</g><g transform="translate(' + (60 + x - 26) + ' 84) rotate(-12 20 8)">' + a + '</g>' + body(who, mood), 120, 184); }
  var memo = {};
  function pic(who, mood) { var k = who + (mood || ''); return memo[k] || (memo[k] = { src: uri(whole(who, mood)), ar: 120 / 184 }); }

  /* ---- things to hold: a box of 100 ---- */
  var cutG = { w: ['#e8f1f8', '#93aecb'], u: ['#5f8cf0', '#163a8a'], g: ['#3cb583', '#0a5235'], r: ['#ef5468', '#7c0f22'], k: ['#6a6a78', '#14141a'], p: ['#fbeeea', '#b98f8a'], o: ['#f8dc82', '#9a6b10'] };
  function gemS(k, x, y, r) { var c = cutG[k], o = [], t = [], i; if (k === 'p') return E(x, y, r * .86, r * .86, c[1]) + E(x - r * .05, y - r * .06, r * .76, r * .76, c[0]) + E(x - r * .28, y - r * .32, r * .2, r * .14, '#fff'); for (i = 0; i < 6; i++) { o.push([x + Math.cos(i * 1.0472) * r, y + Math.sin(i * 1.0472) * r]); t.push([x + Math.cos(i * 1.0472) * r * .52, y + Math.sin(i * 1.0472) * r * .52]); } return o.map(function (p, j) { var n = (j + 1) % 6; return P([p, o[n], t[n], t[j]].map(function (q) { return q.map(function (v) { return v.toFixed(1); }); }), [mix(c[0], c[1], .85), mix(c[0], c[1], 1), mix(c[0], c[1], .55), lt(c[0], .2), lt(c[0], .55), mix(c[0], c[1], .35)][j]); }).join('') + P(t.map(function (q) { return q.map(function (v) { return v.toFixed(1); }); }), mix(c[0], c[1], .3)) + P([[x - r * .3, y - r * .36], [x + r * .1, y - r * .36], [x - r * .36, y + r * .08]], 'rgba(255,255,255,.65)'); }
  function boxS(open) { var s = open ? P([[14, 40], [28, 12], [84, 12], [88, 40]], '#6b4423') + P([[20, 38], [31, 17], [80, 17], [83, 38]], '#b3263b') : ''; return s + P([[10, 42], [90, 42], [86, 88], [14, 88]], '#8a5a30') + P([[10, 42], [38, 42], [34, 88], [14, 88]], '#a8703e') + (open ? P([[14, 42], [86, 42], [78, 50], [22, 50]], '#5c0d1a') : P([[8, 28], [92, 28], [92, 46], [8, 46]], '#6b4423') + P([[8, 28], [92, 28], [88, 33], [12, 33]], '#a8703e')) + [16, 78].map(function (x) { return R(x, open ? 50 : 28, 7, open ? 38 : 60, GOLD, 1); }).join('') + R(41, 42, 18, 20, GOLD, 3) + E(50, 50, 3.400, 3.400, INK) + L('M50 51v6', INK, 3); }
  var THING = {
    box: function () { return boxS(0); }, boxopen: function () { return boxS(1); }, gem: function (k) { return gemS(k || 'r', 50, 50, 38); },
    pebble: function (stripe) { return P([[18, 60], [26, 38], [48, 27], [74, 34], [84, 56], [72, 74], [40, 77]], '#8f8b86') + P([[18, 60], [26, 38], [48, 27], [44, 52]], '#c4c0ba') + P([[48, 27], [74, 34], [62, 52], [44, 52]], '#aaa6a0') + P([[84, 56], [72, 74], [40, 77], [62, 52]], '#6d6964') + (stripe ? L('M30 66Q52 50 78 46', '#f4efe6', 5) : ''); },
    chain: function () { var s = ''; [[14, 22], [19, 44], [32, 63], [50, 72], [68, 63], [81, 44], [86, 22]].forEach(function (q, i, a) { if (i) s += L('M' + a[i - 1].join(' ') + 'L' + q.join(' '), GOLD, 4); }); return s + [[14, 22], [19, 44], [32, 63], [50, 72], [68, 63], [81, 44], [86, 22]].map(function (q) { return E(q[0], q[1], 9, 9, '#7a5208') + E(q[0], q[1], 7, 7, '#f8dc82') + E(q[0], q[1], 4, 4, '#a5741a'); }).join(''); },
    string: function () { return E(50, 52, 27, 24, '#c98f55') + [36, 46, 56, 66].map(function (y, i) { return L('M' + (27 + i) + ' ' + y + 'Q50 ' + (y - 14) + ' ' + (73 - i) + ' ' + y, i % 2 ? '#8a5a30' : '#f3dca0', 4); }).join('') + L('M70 68Q88 74 82 90', '#c98f55', 4); },
    scroll: function () { return P([[24, 14], [78, 14], [74, 78], [20, 78]], '#fffaf0') + E(51, 14, 28, 6, '#e6d5b2') + E(47, 80, 28, 7, '#e6d5b2') + L('M34 32H66M33 44H65M32 56H52', '#6b4c1a', 4) + E(64, 66, 10, 10, '#b3263b') + E(62, 64, 4, 4, '#e0687a'); },
    crown: function () { return P([[14, 78], [16, 30], [34, 52], [50, 18], [66, 52], [84, 30], [86, 78]], '#e0ad3c') + P([[14, 78], [16, 30], [34, 52], [50, 18], [50, 78]], '#f8dc82') + R(14, 74, 72, 12, '#a5741a', 2) + gemS('r', 50, 62, 9) + E(16, 29, 5, 5, '#d4243f') + E(50, 16, 5, 5, '#2f63d6') + E(84, 29, 5, 5, '#14935c'); },
    ring: function () { return '<circle cx="50" cy="62" r="24" fill="none" stroke="#a5741a" stroke-width="10"/><circle cx="50" cy="62" r="25" fill="none" stroke="#f8dc82" stroke-width="4"/>' + gemS('g', 50, 28, 18); },
    pie: function () { return E(50, 72, 42, 10, '#8a8f98') + P([[12, 60], [88, 60], [78, 76], [22, 76]], '#b9bec6') + S('M10 60Q50 14 90 60z', '#d9943e') + S('M10 60Q50 14 50 37L30 60z', '#f0b964') + L('M38 44l5 -8M50 42v-9M62 44l-5 -8', '#8a5a30', 4) + L('M38 22q-5 -7 0 -13M60 20q-5 -7 0 -13', '#fff', 3); },
    pick: function () { return L('M50 94L50 20', '#a8703e', 9) + S('M8 40Q50 -4 92 40Q50 20 8 40z', '#8a96a4') + S('M8 40Q50 -4 50 8L50 26Q28 26 8 40z', '#c4ced8'); }
  };
  function thing(t) { var a = t.split(':'); return svg(THING[a[0]](a[1]), 100, 100); }
  return { body: function (w, m) { return svg(body(w, m), 120, 184); }, arm: function (w) { return svg(arm(w), 40, 60); }, pic: pic, whole: whole, thing: thing, uri: uri, WHO: WHO, THING: THING, gem: gemS };
})();
if (typeof module !== 'undefined') module.exports = OFIG;

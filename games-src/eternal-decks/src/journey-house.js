// What make-journey.js paints beside the figures: the rooms as stages, the things to hold, and the whole house by night and in the morning, in two shapes.
var HOUSE = (function () {
  var P = PLACEART, T = P.T, GR = P.GR, k = STORY.k, pa = k.pa, S = k.S, L = k.L, E = k.E, g = k.g, star = k.star, box = P.box, ROOMW = 420, api = {}, CR = '#fdf4e0';
  P.HOLD.light = function () { return P.glow(50, 50, 40, .95, '#ffe08a') + P.glow(50, 50, 18, .8, '#fff6cf'); };
  api.jobs = function () {
    var J = []; Object.keys(P.R).forEach(function (r) { J.push({ g: 'rooms', n: 'r-' + r, box: [0, 0, ROOMW, 190], w: 1680, q: .74 }); });
    Object.keys(P.HOLD).forEach(function (t) { J.push({ g: 'things', n: 't-' + t, box: [-2, -4, 104, 108], w: 156, q: .82 }); });
    [['wide', 3178], ['tall', 1005]].forEach(function (m) { ['', '-day'].forEach(function (d) { J.unshift({ g: 'map', n: 'map-' + m[0] + d, box: JMAP[m[0]].box, w: m[1], q: .76 }); }); });
    return J;
  };
  api.paint = function (n) { var m = /^([rt])-(\w+)$/.exec(n); return m ? (m[1] === 'r' ? P.R[m[2]](ROOMW, true) : P.HOLD[m[2]]()) : map(/tall/.test(n) ? 'tall' : 'wide', /day/.test(n)); };

  // ---------------------------------------------------------------- the house, cut open
  var clips = 0;
  function room(id, r) {
    var w = r[1] - r[0], c = 'rm' + (++clips);
    return g('<clipPath id="' + c + '"><rect x="0" y="4" width="' + w + '" height="180"/></clipPath><g clip-path="url(#' + c + ')">' + (P.R[id] ? P.R[id](w) : well(w)) + '</g>', 'translate(' + r[0] + ' ' + (r[2] - 190) + ')') + box(r[0] - 4, r[2] - 7, w + 8, 9, '#c39a72', '#7c5a48') + box(r[0] - 4, r[2] - 190, 8, 190, CR, '#cbb39a') + box(r[1] - 4, r[2] - 190, 8, 190, CR, '#cbb39a');
  }
  function well(w) { return S('M-6 -6 H' + (w + 6) + ' V196 H-6Z', '#c9a58a', [[[w * .8, 120, w * .3, 80], '#94705f', .6]], P.many(Math.ceil(w / 17) + 1, function (i) { return L('M' + i * 17 + ' -6 V150', 5, '#dcbfa2', .5); })) + S('M-6 152 H' + (w + 6) + ' V198 H-6Z', '#a5714d', [[[w / 2, 198, w * .6, 14], '#6d4a34', .7]]) + T.frame(w * .56, 44, 34, 42, '#a5714d', S(E(w * .56 + 17, 66, 9, 11), '#8fb9c4', [])) + T.window(w * .16, 34, 30, 44); }
  function cubic(q, t) { var u = 1 - t; return [0, 1].map(function (i) { return u * u * u * q[0][i] + 3 * u * u * t * q[1][i] + 3 * u * t * t * q[2][i] + t * t * t * q[3][i]; }); }
  function segments(M) { return GXJ.segs([M.start].concat(M.stops)); }
  // where the way climbs from one floor to the next it has steps and a rail; they follow the same curve as the way
  function stairs(M) {
    var small = M.w < 500, w = small ? 56 : 76, o = '';
    segments(M).forEach(function (q, i) {
      if (i < 5 || i > 16 || q[0][1] - q[3][1] < 100) return; var p = [], t, last = 1e9, rl = [[], []], h = '';
      for (t = .04; t <= .97; t += .01) { var a = cubic(q, t); if (last - a[1] >= 15 && q[0][1] - a[1] > 4) { p.push(a); last = a[1]; } }
      p.forEach(function (a) { h += box(a[0] - w / 2, a[1] - 3, w, 13, '#d9b083', '#94694a'); });
      [-1, 1].forEach(function (s, j) { p.forEach(function (a, n) { var x = a[0] + s * (w / 2 + 1); if (n % 3 === 0 || n === p.length - 1) h += L('M' + x + ' ' + (a[1] + 4) + ' v-26', 3, CR, 1); rl[j].push(x + ' ' + (a[1] - 22)); }); h += L('M' + rl[j].join(' L'), 4, CR, 1); });
      o += h;
    });
    return o;
  }
  function road(M, from, to, base, edge) {   // the way itself, painted: sand in the garden, a red runner in the house
    var d = segments(M).slice(from, to).map(function (q, i) { return (i ? '' : 'M' + q[0].join(' ')) + 'C' + [q[1], q[2], q[3]].map(function (v) { return v.join(' '); }).join(' '); }).join(''), small = M.w < 500, w = from ? (small ? 17 : 23) : (small ? 25 : 38);
    return '<path d="' + d + '" fill="none" stroke="' + edge + '" stroke-width="' + (w + 5) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + base + '" stroke-width="' + w + '" stroke-linecap="round"/>' + L(d, w * .7, '#fff3d6', .2);
  }
  function bigsky(b, day, stars) {
    var x = b[0], y = b[1], w = b[2], h = b[3], o = day ? S('M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + -w + 'Z', '#f8d59c', [[[x + w * .5, y, w * 1.6, h * .14], '#9fcbe0', .45], [[x + w * .5, y, w * 1.5, h * .07], '#9fcbe0', .8], [[x + w * .7, y + h * .4, w * .5, 160], '#f3a98a', .6]]) :
      S('M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + -w + 'Z', '#3a4676', [[[x + w * .2, y + 40, w * .5, 150], '#27305c', .85], [[x + w * .6, y + h * .55, w * .6, 160], '#6a74a4', .7]]);
    if (!day) o += P.many(stars, function (i) { return star(x + (i * 389 + 51) % w, y + 10 + (i * 211) % (h * .62), 2.4 + i % 4); }); return o;
  }
  // the garden is painted by night; for the morning its colours are exchanged
  var DAY = { '#6a9268': '#8fbf72', '#3f6a54': '#5f8f55', '#4a6a72': '#a9c98a', '#33505c': '#7fa36a', '#4f7f6a': '#8fbf72', '#2f5a52': '#5f8f55', '#83ab86': '#c3dc92', '#5d8f72': '#97c47a', '#356354': '#5f8f55', '#8db58a': '#cbe29a', '#97b483': '#c3dc92', '#e6d9c4': '#fdf4e0', '#a99a94': '#cbb7a5', '#3f8f9f': '#6fc3cf', '#1f5f7c': '#3f8fa8', '#8f98c4': '#fff6e6', '#6a74a4': '#f3cdb0', '#3d4f86': '#a9d3e4', '#5a6a9a': '#c3b6d0', '#46587c': '#b59fc0', '#7a9a6a': '#a9cf7e' };
  function morning(s, day) { return day ? s.replace(/#[0-9a-f]{6}/g, function (c) { return DAY[c] || c; }) : s; }
  function map(name, day) {
    var M = JMAP[name], b = M.box, wide = name === 'wide', o = bigsky(b, day, wide ? 120 : 60), G = '', H = '', R = '', x0 = b[0] - 20, x1 = b[0] + b[2] + 20, i;
    var gy = wide ? 800 : 1500, bot = b[1] + b[3] + 20;
    // sky things
    if (wide) o += day ? P.glow(420, 470, 230, .9, '#fff3bd') + S(E(420, 490, 116), '#ffc94f', [[[456, 530, 70, 46], '#f0953c', .7]]) : P.bigmoon(1366, 92, 108);
    else o += day ? P.glow(70, 250, 90, .9, '#fff3bd') + S(E(70, 250, 44), '#ffc94f', [[[84, 266, 26, 18], '#f0953c', .7]]) : P.bigmoon(262, 168, 96);
    G += (wide ? [[90, 120, 1.7], [540, 250, 1.7], [1860, 60, 1.6], [-150, 300, 1.8], [2180, 260, 2], [300, 330, 1.5]] : [[70, 90, 1], [360, 60, .9], [130, 280, .8]]).map(function (c) { return P.cloud(c[0], c[1], c[2]); }).join('');
    // hills and garden
    if (wide) G += S('M' + x0 + ' 600 C-60 470 120 590 330 520 C520 460 640 600 800 590 L1960 700 C2060 640 2200 660 ' + x1 + ' 610 V' + bot + ' H' + x0 + 'Z', '#5a6a9a', [[[300, 600, 400, 50], '#46587c', .7], [[2200, 700, 200, 50], '#46587c', .7]]) + S('M' + x0 + ' 690 C60 610 260 700 470 640 C600 610 700 680 800 690 L1990 790 C2100 740 2240 770 ' + x1 + ' 740 V' + bot + ' H' + x0 + 'Z', '#4a6a72', [[[200, 730, 400, 40], '#33505c', .8]]);
    else G += S('M-20 1500 H422 V' + bot + ' H-20Z', '#4a6a72', []);
    var top = wide ? 'M' + x0 + ' 780 C100 716 300 760 520 736 C640 724 720 760 780 800 L1990 860 C2100 830 2240 850 ' + x1 + ' 830' : 'M-20 1566 H422';
    G += S(top + ' V' + bot + ' H' + x0 + 'Z', '#6a9268', wide ? [[[300, 1010, 700, 40], '#3f6a54', .8], [[1500, 1030, 900, 40], '#3f6a54', .8], [[240, 770, 300, 16], '#97b483', .7]] : [[[200, 1990, 260, 40], '#3f6a54', .8], [[330, 1740, 90, 40], '#97b483', .5]], P.many(wide ? 90 : 46, function (i) { return L('M' + (wide ? x0 + (i * 137) % (x1 - x0) : (i * 71) % 402) + ' ' + (wide ? 800 + (i * 53) % 300 : 1590 + (i * 97) % 390) + ' l3 -8 l3 8 l4 -7', 1.8, '#3f6a54', .8); }));
    var at = P.at, yard = wide ? T.tree(-120, 820, 2.3) + T.tree(20, 770, 1.5) + T.tree(706, 800, 1.9) + T.tree(2120, 880, 2.1) + T.tree(2290, 900, 1.6) + at(P.fence(0, 300, 0), -290, 846, 1.25) + at(P.fence(0, 90, 0), 156, 822, 1.25) + at(GR.gate(0, 0), 96, 850, 1.5) + at(GR.sunflowers(0, 0), 300, 766, 1.5) + at(GR.shed(0, 0), 462, 872, 1.5) + GR.pond(646, 896, 250) + T.lantern(196, 870, 70) + T.lantern(388, 768, 70) + T.lantern(560, 902, 70) + T.lantern(716, 806, 70) + T.bush(-40, 960, 1.4) + T.bush(560, 1000, 1.2) + T.bush(2060, 960, 1.1) + T.shroom(206, 950, 1.7) + T.shroom(240, 962, 1.1) + T.sheep(700, 976, 1.7) + T.sheep(330, 960, 1.6) + T.sheep(-160, 1010, 1.7) + T.flower(60, 1000, 44, '#e58d9a', 11) + T.flower(470, 1000, 40, '#f6efe2', 10) + T.bush(900, 990, .9) + T.bush(1500, 1000, 1.1) + T.flower(1090, 985, 34, '#f2b13a', 9) + T.flower(1700, 990, 34, '#e58d9a', 8) + T.sheep(1880, 985, 1.2)
      : T.tree(20, 1850, .9) + T.tree(388, 1770, .8) + T.tree(200, 1700, .62) + P.fence(-6, 52, 1880) + P.fence(134, 260, 1880) + GR.gate(92, 1880) + P.at(GR.sunflowers(0, 0), 300, 1812, .9) + P.at(GR.shed(0, 0), 100, 1718, .92) + GR.pond(286, 1688, 170) + T.lantern(160, 1928, 54) + T.lantern(356, 1862, 56) + T.lantern(40, 1750, 56) + T.lantern(372, 1648, 54) + T.bush(370, 1950, .8) + T.shroom(200, 1950, 1) + T.sheep(200, 1800, 1) + T.flower(30, 1960, 28, '#e58d9a', 7) + T.bush(176, 1620, .6);
    // the house: outer walls, rooms, stairs, roof
    var L0 = wide ? 750 : 4, L1 = wide ? 2010 : 398, base = wide ? 905 : 1560, eave = wide ? 525 : 420;
    H += box(L0 - 8, eave, L1 - L0 + 16, base - eave + 14, '#c9826a', '#8f4f44', P.many(wide ? 20 : 60, function (i) { var y = eave + 16 + i * 19; return L('M' + (L0 - 8) + ' ' + y + ' h14 M' + (L1 - 8) + ' ' + y + ' h16', 2, '#f0c0a0', .8); }));
    if (wide) R += S('M722 536 L800 322 C1000 250 1180 246 1380 246 C1600 246 1780 262 1956 322 L2038 536Z', '#a85464', [[[1900, 440, 90, 90], '#6d2f46', .8], [[1200, 262, 400, 16], '#d98a7a', .7]], P.tiles(700, 2060, 236, 540)) + box(712, 526, 1336, 14, '#d98a7a', '#8f4452') + P.chim(1800, 296, 1.15) + P.vane(1000, 268, 1.1) + T.lantern(1842, 330, 48);
    else R += S('M-6 424 L30 372 C120 316 280 316 372 350 L408 424Z', '#a85464', [[[330, 410, 90, 20], '#6d2f46', .8]], P.tiles(-10, 412, 312, 420)) + box(-8, 416, 418, 12, '#d98a7a', '#8f4452') + P.chim(160, 352, .8) + T.lantern(30, 420, 48);
    H = R + H;
    M.wells.forEach(function (r) { H += room('', r); }); Object.keys(M.rooms).forEach(function (id) { H += room(id, M.rooms[id]); });
    if (wide) H += box(L0 - 14, base, L1 - L0 + 28, 16, '#b9a08f', '#7c665a');
    else H += box(-6, base, 414, 14, '#b9a08f', '#7c665a');
    H += stairs(M);
    // inside the house it is still night at the windows by night, blue by day
    return o + morning(G + road(M, 0, 5, '#d9c39a', '#a98f6e') + yard, day) + morning(H, day) + road(M, 5, 16, '#b9566a', '#f3dca6') + road(M, 16, 18, '#c39a62', '#7c4f38');
  }
  return api;
})();

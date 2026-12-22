// ===================== place.js: the story's place, one drawn picture from the Larchwood over the saltmarsh to the high meadows (shell/gx-journey.js draws
// the road, the stops and the cards on it). Laptop: left to right; phone: bottom to top. Scenery only; pieces come from scenery.js. =====================
var PP_PLACE = (function () {
  var S = SCN, P = S.P, E = S.E, L = S.L, BIRD = { you: 'Bluebird', pip: 'Chickadee', ottilie: 'Hoopoe', mags: 'Pelican', tobias: 'Curlew', corvin: 'Raven', delphine: 'Osprey', barnaby: 'Eagle', flock: 'Starling' };
  // every traveller is a bird of the game, cut out of its plate
  var FIG = {};
  function figure(who) { if (window.COMIC) return { ar: 1.06, src: cutURL(playerBird(who)) }; return FIG[who] || (FIG[who] = { ar: 1.12, src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 93">' + S.wrap(birdKit(BIRD[who] || 'Bluebird', 'F', true)) + '</svg>') }); }
  function face(who) { if (window.COMIC) return '<img class="art toon" alt="" src="' + toonURL(playerBird(who)) + '">'; return '<svg viewBox="2 6 88 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-50" y="-50" width="200" height="200" fill="#eadfc2"/>' + S.wrap(birdKit(BIRD[who] || 'Bluebird', 'F', true)) + '</svg>'; }
  function field(o) {   // the road as points, and what must stay free of things that stand
    var p = [o.start].concat(o.stops), pts = [], i, t, u, k = function (q, a, b, c, d) { return u * u * u * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t * t * t * d[q]; };
    for (i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6]; for (t = 0; t < 1; t += .05) { u = 1 - t; pts.push([k(0, b, c1, c2, c), k(1, b, c1, c2, c)]); } }
    var z = o.stops.map(function (s) { return [s[0] - o.free, s[1] - o.free * 1.1, s[0] + o.free, s[1] + o.free * 1.1]; }).concat(Object.keys(o.boss).map(function (n) { var b = o.boss[n]; return [b[0] - b[2] * .55, b[1] - b[2] * .9, b[0] + b[2] * .55, b[1] + 8]; }), o.signs.map(function (s) { return [s[0] - (o.w > 1000 ? 170 : 100), s[1] - 46, s[0] + (o.w > 1000 ? 170 : 100), s[1] + 8]; }), o.keep || []);
    return { pts: pts, clear: function (x0, y0, x1, y1, m) { m = m == null ? o.pave : m; return !pts.some(function (q) { return q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m; }) && !z.some(function (r) { return x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1]; }); } };
  }
  function line(o, a, b) { return o.f.pts.slice(Math.round(a * 20), Math.round(b * 20) + 1).map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(''); }
  // far to near in rows: make(x, y, r, r2, r3) names a piece {w, h, s: function} or several to try; one that would hide something is left out
  function scatter(o, out, box, step, row, seed, make) {
    var r = S.rng(seed), n = 0, x, y;
    for (y = box[1]; y <= box[3]; y += row, n++) for (x = box[0] + (n % 2) * step * .5; x < box[2]; x += step) { var X = x + (r() - .5) * step * .5, Y = y + (r() - .5) * row * .4, a = r(), b = r(), c = r(); [].concat(make(X, Y, a, b, c) || []).some(function (q) { if (!o.f.clear(X - q.w / 2, Y - q.h, X + q.w / 2, Y + 5)) return false; out.push([Y, q.s(X, Y)]); return true; }); }
  }
  function paint(a) { return a.sort(function (p, q) { return p[0] - q[0]; }).map(function (p) { return p[1]; }).join(''); }
  function add(o, out, x, y, w, h, s) { if (o.f.clear(x - w / 2, y - h, x + w / 2, y + 4, 18)) out.push([y, s]); }
  function T(w, h, f) { return { w: w, h: h, s: f }; }
  var FL = ['#d9694a', '#f6efdc', '#7f8fc4', '#e0a03c'];
  function spring(k) { return function (x, y, a, b, c) { var z = k * (.85 + b * .4); return [a < .42 ? T(50 * z, 128 * z, function (X, Y) { return S.larch(X, Y, z, S.LARCH[Math.floor(c * 3)]); }) : a < .62 ? T(54 * z, 122 * z, function (X, Y) { return S.birch(X, Y, z, c > .5 ? '#c5d088' : '#aebf6c'); }) : a < .82 ? T(92 * z, 118 * z, function (X, Y) { return S.oak(X, Y, z, c > .6 ? '#e8c6bf' : c > .3 ? '#9db565' : '#b3bf6d', c < .3); }) : null, T(26, 26, function (X, Y) { return S.fern(X, Y, .85); }), T(12, 26, function (X, Y) { return c > .5 ? S.bell(X, Y, 1.1) : S.flower(X, Y, 1, FL[Math.floor(b * 4)]); })].filter(Boolean); }; }
  function marsh(k) { return function (x, y, a, b, c) { return [a < .34 ? T(44 * k, 74 * k, function (X, Y) { return S.reed(X, Y, k * (.8 + b * .4), 7); }) : a < .6 ? T(34, 12, function (X, Y) { return S.lily(X, Y, .9 + b * .5, c > .6); }) : T(34, 8, function (X, Y) { return S.ripple(X, Y, 1); })]; }; }
  function autumn(k) { return function (x, y, a, b, c) { var z = k * (.8 + b * .4); return [a < .26 ? T(92 * z, 118 * z, function (X, Y) { return S.oak(X, Y, z, S.AUT[Math.floor(c * 4)]); }) : a < .36 ? T(54 * z, 122 * z, function (X, Y) { return S.birch(X, Y, z, '#d8ab48'); }) : a < .46 ? T(50, 46, function (X, Y) { return S.hay(X, Y, .85 + b * .3); }) : a < .56 ? T(50, 26, function (X, Y) { return S.rock(X, Y, .7 + b * .6); }) : null, a < .85 ? T(44, 24, function (X, Y) { return S.heather(X, Y, .8 + b * .5); }) : null, T(20, 24, function (X, Y) { return S.tuft(X, Y, 1.2, '#8a6a24'); })].filter(Boolean); }; }
  // three real plates of the game, pinned to the page like the ones in a travel book
  function plate(x, y, w, rot, id, box) { var h = w * 1.25, c = 'pl' + id.replace(/\W/g, ''); return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' + P('M' + -w / 2 + ' ' + -h / 2 + 'H' + w / 2 + 'V' + h / 2 + 'H' + -w / 2 + 'Z', '#3b2c1c', 'opacity=".25" stroke="none" transform="translate(5 7)"') + P('M' + -w / 2 + ' ' + -h / 2 + 'H' + w / 2 + 'V' + h / 2 + 'H' + -w / 2 + 'Z', '#f8f0dc') + '<svg x="' + (-w / 2 + 6) + '" y="' + (-h / 2 + 6) + '" width="' + (w - 12) + '" height="' + (h - 12) + '" viewBox="' + box + '" preserveAspectRatio="xMidYMid slice">' + (window.COMIC ? '<g transform="scale(.5)">' + toonSVG(id).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>' : '<image href="media/bird-' + id + '.webp" width="100" height="100"/>') + '</svg>' + E(0, -h / 2 + 5, 5, 5, '#b5452c') + E(-1.5, -h / 2 + 3.5, 1.5, 1.5, '#f3c9b8', 'stroke="none"') + '</g>'; }
  function build(o) { var memo = null; o.f = field(o); o.under = function () { return memo || (memo = S.wrap(o.draw(o))); }; o.over = function () { return ''; }; return o; }

  /* ================= laptop: 2048 x 1000 ================= */
  var wide = build({ w: 2048, h: 1000, free: 48, pave: 30, bleed: '#dfe3c0', start: [30, 890],
    stops: [[190, 822], [402, 700], [548, 500], [742, 640], [905, 800], [1088, 690], [1246, 500], [1470, 650], [1650, 800], [1812, 560]],
    signs: [[330, 975], [985, 975], [1690, 975]], boss: { 2: [660, 462, 150], 6: [1372, 462, 150], 9: [1936, 516, 170] },
    keep: [[90, 420, 330, 610], [1540, 200, 1880, 470], [560, 150, 720, 260], [1170, 215, 1330, 400]],
    draw: function (o) {
      var out = [], s, i, r = S.rng(91), B = -700, Z = 2748;
      s = '<g stroke="none"><rect x="' + B + '" y="-700" width="' + (Z - B) + '" height="1000" fill="#e9e6cd"/>' + E(1010, 118, 210, 90, '#f6edcb') + '</g>' + E(1010, 122, 40, 40, '#fbf3d6') + S.cloud(420, 78, 1.3) + S.cloud(860, 60, 1) + S.cloud(1330, 96, 1.2) + S.cloud(-120, 110, 1.4) + S.cloud(2150, 80, 1.5) + S.flock(700, 120, 1.3) + S.flock(1180, 56, 1) + S.flock(1800, 70, 1.1);
      // far hills left and right, the sea between them
      s += '<g stroke="none"><rect x="560" y="222" width="860" height="900" fill="#a8cbc8"/></g>' + L('M560 222H1400', S.INK, 1.4) + S.hill('M-700 200Q-300 90 60 176T520 170Q640 168 750 224L620 240V420H-700Z', '#c3cfa6') + S.hill('M1290 222Q1420 120 1560 178T1840 92T2120 150T2748 110V460H1290Z', '#c9b9b4') + S.hill('M1780 124L1840 92L1900 128Q1870 122 1850 134Q1820 118 1780 124Z', '#f4efe4') + S.hill('M1296 262Q1500 178 1760 226T2748 196V520H1360Z', '#c7a27e');
      for (i = 0; i < 46; i++) s += S.ripple(640 + r() * 660, 236 + r() * 120, .8 + r() * .5);
      // the Larchwood: three rolling greens
      s += S.hill('M-700 268Q-200 210 200 262T560 250Q700 280 664 360Q610 420 664 500Q700 600 640 700Q590 780 650 880Q690 960 640 1700H-700Z', '#b9c987') + S.hill('M-700 420Q-200 360 180 414T560 420Q650 440 642 520Q600 600 628 700Q590 780 632 880Q672 960 610 1700H-700Z', '#aabe74') + S.hill('M-700 640Q-240 570 140 630T500 640Q600 660 596 740Q560 800 600 890Q640 970 580 1700H-700Z', '#9ab363');
      s += '<path d="M-60 520Q120 560 200 640T470 800T660 850" fill="none" stroke="' + S.INK + '" stroke-width="27"/><path d="M-60 520Q120 560 200 640T470 800T680 852" fill="none" stroke="#a8cbc8" stroke-width="23"/>' + L('M20 545q60 10 90 34M250 690q40 20 70 42M480 806q40 8 80 20', '#7fa9a8', 2);
      // mud islands in the marsh, and the boardwalk on its posts
      [[800, 420, 120, 26], [1010, 500, 130, 26], [900, 610, 90, 18], [760, 780, 80, 20], [1090, 850, 150, 32], [860, 940, 140, 26], [1230, 640, 70, 16], [1240, 260, 90, 22]].forEach(function (q) { s += E(q[0], q[1] + 7, q[2], q[3], '#8b7a52') + E(q[0], q[1], q[2], q[3], '#a9b56e'); });
      // the high meadows: ochre, russet, heather
      s += S.hill('M1326 300Q1500 236 1760 290T2748 268V1700H1290Q1240 1000 1290 900Q1240 800 1300 700Q1350 620 1300 520Q1270 400 1326 300Z', '#d9bd72') + S.hill('M1330 480Q1560 420 1800 474T2748 450V1700H1300Q1260 1000 1300 900Q1262 800 1316 700Q1366 600 1330 480Z', '#cda65a') + S.hill('M1322 720Q1560 650 1820 712T2748 690V1700H1320Q1280 1000 1312 900Q1282 800 1322 720Z', '#bf9150');
      s += S.wall(1420, 388, 150) + S.wall(1888, 420, 260) + S.wall(1380, 780, 130) + S.wall(1700, 700, 90) + S.wall(1870, 760, 300);
      var bw = line(o, 3.2, 7.55), q = o.f.pts.slice(64, 152); for (i = 0; i < q.length; i += 5) s += L('M' + (q[i][0] - 22) + ' ' + q[i][1] + 'v46M' + (q[i][0] + 22) + ' ' + q[i][1] + 'v46', '#5f4128', 5);
      s += '<path d="' + bw + '" fill="none" stroke="' + S.INK + '" stroke-width="72" stroke-linecap="butt"/><path d="' + bw + '" fill="none" stroke="#b08d5e" stroke-width="68" stroke-linecap="butt"/><path d="' + bw + '" fill="none" stroke="#6d4a2e" stroke-width="68" stroke-linecap="butt" stroke-dasharray="1.5 11"/>';
      // things that stand
      out.push([600, S.cabin(204, 598, 1.12)], [606, S.feeder(330, 606, 1.2)], [612, S.bird('Cardinal', 330, 548, 34)], [232, S.windmill(640, 252, .8)], [262, S.lighthouse(1240, 268, .92)], [560, S.hide(960, 508, .95)], [300, S.sail(930, 306, .8)], [340, S.sail(1100, 352, 1.05)], [452, S.punt(870, 470, 1)], [880, S.punt(700, 918, 1.1, '#5f7f78')], [445, S.hall(1716, 452, 1.02)]);
      add(o, out, 1460, 860, 150, 60, S.stones(1460, 862, 1)); add(o, out, 1950, 712, 90, 70, S.hut(1950, 716, 1.1)); out.push([1, S.balloon(1480, 170, .92)], [2, S.balloon(1660, 120, .5)]);
      add(o, out, 480, 860, 40, 26, S.stump(480, 862, 1.1) + S.bird('Woodcock', 482, 842, 58));
      [['Swan', 1010, 420, 86, 0], ['Stork', 806, 420, 104, 0], ['Spoonbill', 1084, 846, 92, 1], ['Avocet', 806, 780, 58, 0], ['Puffin', 1200, 262, 44, 1], ['Pintail', 760, 356, 56, 1], ['Loon', 1160, 590, 62, 0], ['Pheasant', 1560, 612, 92, 1], ['Grouse', 1380, 726, 66, 0], ['Partridge', 1760, 880, 62, 1], ['Falcon', 1888, 404, 54, 0], ['Cuckoo', 60, 712, 58, 1], ['Robin', 300, 812, 40, 0], ['Magpie', 450, 560, 56, 1], ['Turkey', 1560, 916, 84, 0]].forEach(function (b) { if (o.f.clear(b[1] - b[3] * .45, b[2] - b[3] * .8, b[1] + b[3] * .45, b[2], 34)) out.push([b[2], S.bird(b[0], b[1], b[2], b[3], b[4])]); });
      var land = function (x0, x1, f) { return function (x, y, a, b, c) { return x > x0(y) && x < x1(y) ? f(x, y, a, b, c) : null; }; }, any = function (v) { return function () { return v; }; };
      scatter(o, out, [B, 262, 640, 420], 52, 34, 17, land(any(B), any(600), spring(.72))); scatter(o, out, [B, 440, 600, 640], 74, 44, 29, land(any(B), any(596), spring(.95))); scatter(o, out, [B, 680, 590, 1300], 70, 48, 41, land(any(B), any(560), spring(1.12)));
      scatter(o, out, [680, 400, 1290, 1300], 56, 40, 53, marsh(1)); scatter(o, out, [660, 700, 1290, 1300], 90, 50, 71, function (x, y, a, b) { return T(44, 74, function (X, Y) { return S.reed(X, Y, .9 + b * .4, 8); }); });
      scatter(o, out, [1350, 330, Z, 470], 66, 36, 83, land(any(1350), any(Z), autumn(.62))); scatter(o, out, [1350, 500, Z, 700], 80, 46, 97, land(any(1360), any(Z), autumn(.85))); scatter(o, out, [1340, 740, Z, 1300], 80, 50, 113, land(any(1360), any(Z), autumn(1.02)));
      return s + paint(out) + plate(112, 316, 118, -7, 'briar-woodpecker', '0 10 60 78') + plate(1128, 128, 108, 5, 'wisp-heron', '4 0 56 70') + S.rose(812, 312, .9) + plate(1930, 262, 112, 6, 'copper-hawk', '10 0 56 70');
    } });

  /* ================= phone: 402 x 1640, bottom to top ================= */
  var tall = build({ w: 402, h: 1640, free: 34, pave: 22, bleed: '#c9a65a', start: [210, 1625],
    stops: [[112, 1500], [292, 1408], [136, 1258], [284, 1106], [108, 1004], [286, 884], [122, 742], [288, 590], [104, 482], [240, 316]],
    signs: [[300, 1560], [86, 1168], [90, 655]], boss: { 2: [246, 1240, 96], 6: [236, 726, 96], 9: [342, 300, 112] }, keep: [[250, 1262, 402, 1352], [120, 120, 300, 262]],
    draw: function (o) {
      var out = [], s, i, r = S.rng(47), B = -300, Z = 702;
      s = '<g stroke="none"><rect x="-300" y="-600" width="1002" height="900" fill="#e9e6cd"/></g>' + S.cloud(80, 60, .9) + S.cloud(330, 110, .8) + S.flock(190, 60, 1) + S.balloon(52, 200, .62) + E(330, 44, 22, 22, '#fbf3d6');
      s += S.hill('M-300 210Q-40 110 90 180T300 130T702 190V400H-300Z', '#c9b9b4') + S.hill('M-300 262Q40 200 210 246T702 236V900H-300Z', '#d9bd72') + S.hill('M-300 380Q60 330 240 376T702 360V900H-300Z', '#cda65a') + S.hill('M-300 540Q60 490 240 536T702 524V900H-300Z', '#bf9150');
      s += '<g stroke="none"><rect x="-300" y="690" width="1002" height="520" fill="#a8cbc8"/></g>' + S.hill('M-300 640Q80 620 200 664T702 640V690Q460 720 300 700T-300 716Z', '#bf9150');
      for (i = 0; i < 40; i++) s += S.ripple(-10 + r() * 400, 720 + r() * 450, .8 + r() * .4);
      [[330, 780, 60, 14], [60, 860, 70, 15], [200, 960, 60, 12], [340, 1010, 70, 15], [60, 1100, 80, 16]].forEach(function (q) { s += E(q[0], q[1] + 5, q[2], q[3], '#8b7a52') + E(q[0], q[1], q[2], q[3], '#a9b56e'); });
      s += S.hill('M-300 1196Q60 1160 220 1196T702 1184V2400H-300Z', '#b9c987') + S.hill('M-300 1330Q60 1290 230 1332T702 1316V2400H-300Z', '#aabe74') + S.hill('M-300 1470Q60 1430 240 1474T702 1460V2400H-300Z', '#9ab363');
      var bw = line(o, 3.5, 6.75), q = o.f.pts.slice(70, 135); for (i = 0; i < q.length; i += 5) s += L('M' + (q[i][0] - 15) + ' ' + q[i][1] + 'v30M' + (q[i][0] + 15) + ' ' + q[i][1] + 'v30', '#5f4128', 4);
      s += '<path d="' + bw + '" fill="none" stroke="' + S.INK + '" stroke-width="54" stroke-linecap="butt"/><path d="' + bw + '" fill="none" stroke="#b08d5e" stroke-width="50.5" stroke-linecap="butt"/><path d="' + bw + '" fill="none" stroke="#6d4a2e" stroke-width="50" stroke-linecap="butt" stroke-dasharray="1.5 9"/>';
      out.push([1346, S.cabin(330, 1346, .62)], [262, S.hall(222, 256, .62)], [860, S.hide(58, 858, .7)], [778, S.lighthouse(346, 780, .6)], [1000, S.punt(212, 1010, .62)], [940, S.sail(348, 944, .55)], [1098, S.windmill(40, 1098, .62)]);
      [['Stork', 346, 1008, 62, 0], ['Swan', 204, 822, 54, 0], ['Avocet', 206, 962, 38, 1], ['Pheasant', 196, 620, 54, 0], ['Woodcock', 40, 1384, 40, 1], ['Magpie', 214, 1330, 40, 0], ['Grouse', 330, 470, 42, 1], ['Falcon', 40, 330, 40, 0], ['Loon', 330, 836, 40, 0]].forEach(function (b) { if (o.f.clear(b[1] - b[3] * .45, b[2] - b[3] * .8, b[1] + b[3] * .45, b[2], 24)) out.push([b[2], S.bird(b[0], b[1], b[2], b[3], b[4])]); });
      add(o, out, 200, 430, 90, 40, S.stones(200, 432, .62)); add(o, out, 352, 540, 50, 40, S.hut(352, 542, .66)); s += S.wall(280, 412, 130, .8) + S.wall(-10, 566, 90, .8);
      scatter(o, out, [-20, 280, 420, 640], 46, 32, 83, autumn(.56)); scatter(o, out, [-20, 730, 420, 1180], 42, 30, 53, marsh(.7)); scatter(o, out, [-20, 1216, 420, 1680], 42, 32, 17, spring(.62));
      return s + paint(out);
    } });
  return { wide: wide, tall: tall, figure: figure, face: face, species: function (w) { return BIRD[w] || 'Bluebird'; }, me: function () { return figure('you'); }, markName: 'feather', extra: 'rival', done: 'A whole year, one full notebook.',
    mark: function (on) { return '<path d="M3 18C5 9 11 3 21 2C20 11 14 16 6 16.500Z" fill="' + (on ? '#c9562f' : '#ddd2bb') + '" stroke="' + (on ? '#7a2c14' : '#a99c80') + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 18.500L15 7" stroke="' + (on ? '#7a2c14' : '#a99c80') + '" stroke-width="1.4" fill="none"/>'; } };
})();

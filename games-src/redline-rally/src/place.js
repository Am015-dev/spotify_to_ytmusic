/* The journey's map: four countries in one drawn evening, painted with the parts of the circuits (Kit in world.js), so it is the same place as the race.
   Laptop: left to right on one screen. Phone: bottom to top. The stands at the stops fill up as races are done: that is what grows. No words here. */
var RR_PLACE = (function () {
  var LANDS = {
    canyon: { ink: '#33265a', sun: '#ffe7a6', shade: 'rgba(52,34,92,.32)', leaf: '#7f8f3c', leafL: '#b9b04c', g: ['#e39a5c', '#f0b26e', '#c9713f'] },
    moor: { ink: '#2c3a5e', sun: '#fff2bf', shade: 'rgba(38,54,110,.3)', leaf: '#4c9358', leafL: '#b3cc5c', shut: '#c93a25', g: ['#8fb552', '#a3c65c', '#6f9f4c'] },
    riviera: { ink: '#33265a', sun: '#ffe7a6', shade: 'rgba(52,34,92,.32)', leaf: '#4c8a4a', leafL: '#a9bd4c', shut: '#2f8a86', g: ['#e3c274', '#ecd092', '#b9b04c'] },
    lagoon: { ink: '#25304f', sun: '#fff3cf', shade: 'rgba(28,40,84,.32)', leaf: '#3f8a58', leafL: '#a9c45c', shut: '#25304f', g: ['#e9d3a0', '#f3e2b8', '#a9b866'] }
  };
  var NAMES = ['canyon', 'moor', 'riviera', 'lagoon'], cache = {};
  /* paints with a WORLD of its own: the race's people and flags stay as they are */
  function borrow(o, f) { var w = WORLD; WORLD = { x0: 0, y0: 0, w: o.w, h: o.h, flags: [], crowd: [], boats: [], glints: [], mills: [] }; try { return f(WORLD); } finally { WORLD = w; } }
  function people(c, W, full, r) {
    W.crowd.forEach(function (p) { if (r() > full) return; c.fillStyle = CROWD[p.c]; c.beginPath(); c.ellipse(p.x, p.y - 3, 3.7, 5, 0, 0, 7); c.fill(); c.fillStyle = ['#f6cfa6', '#a5673f', '#ffdcc0'][Math.floor(p.p) % 3]; c.beginPath(); c.arc(p.x + .6, p.y - 9.6, 2.9, 0, 7); c.fill(); });
    W.flags.forEach(function (f) { c.strokeStyle = '#33265a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x, f.y - 26); c.stroke(); c.fillStyle = f.c; c.beginPath(); c.moveTo(f.x, f.y - 26); c.quadraticCurveTo(f.x + 9, f.y - 30, f.x + 20, f.y - 24); c.lineTo(f.x + 20, f.y - 13); c.quadraticCurveTo(f.x + 9, f.y - 18, f.x, f.y - 14); c.fill(); });
  }
  function build(o) {
    var road = [o.start].concat(o.stops), pts = [];
    GXJ.segs(road).forEach(function (s) { for (var t = 0; t < 1; t += .04) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k]; })); } });
    var keep = o.stops.map(function (s) { return [s[0] - 50 * o.k, s[1] - 72 * o.k, s[0] + 50 * o.k, s[1] + 56 * o.k]; });
    Object.keys(o.boss).forEach(function (i) { var b = o.boss[i]; keep.push([b[0] - b[2] * .36, b[1] - b[2], b[0] + b[2] * .36, b[1] + 6]); });
    o.signs.forEach(function (s) { keep.push([s[0] - o.sw, s[1] - 44, s[0] + o.sw, s[1] + 6]); });
    function hit(x0, y0, x1, y1, m) { return pts.some(function (q) { return q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m; }) || keep.some(function (z) { return x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]; }); }
    /* a stand beside every stop: the nearest place that hides neither road, stop, boss nor sign */
    o.stands = o.stops.map(function (s) {
      var W = o.sz[0] + 30, H = 34 + o.sz[1] * 13 + 62, best = null;
      for (var dx = -260; dx <= 200; dx += 10) for (var dy = -200; dy <= 240; dy += 10) { var x = s[0] + dx, y = s[1] + dy, m = Math.abs(dx + W / 2) + Math.abs(dy - H / 2) * 1.15; if ((best && m >= best[2]) || x < o.edge || x + W > o.w - o.edge || y - H < o.top || y > o.h - 8 || hit(x - 10, y - H, x + W, y + 4, o.pave)) continue; best = [x, y, m]; }
      if (best) keep.push([best[0] - 14, best[1] - H, best[0] + W, best[1] + 8]); return best;
    });
    function kit(c, th) {
      var tk = { id: 'sunline', dense: [], list: [], seg: 30, at: function () { return { x: -9999, y: -9999, a: 0 }; } }, k = new Kit(c, tk, th);
      k.clear = function (x0, y0, x1, y1, m) { return !hit(x0, y0, x1, y1, m == null ? o.pave : m); }; k.busy = function (x0, y0, x1, y1) { keep.push([x0, y0, x1, y1]); }; return k;
    }
    function paper(f) { var B = o.pad, q = o.q, cv = document.createElement('canvas'); cv.width = (o.w + 2 * B[0]) * q; cv.height = (o.h + 2 * B[1]) * q; var c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, B[0] * q, B[1] * q); f(c); return '<image href="' + cv.toDataURL('image/webp', .92) + '" x="' + -B[0] + '" y="' + -B[1] + '" width="' + (o.w + 2 * B[0]) + '" height="' + (o.h + 2 * B[1]) + '"/>'; }
    function land() {
      if (cache[o.id]) return cache[o.id];
      return cache[o.id] = paper(function (c) { borrow(o, function (W) {
        o.draw(c, NAMES.map(function (n) { var k = kit(c, LANDS[n]); k.name = n; return k; }), hit);
        o.stands.forEach(function (s, i) { if (s) stand(kit(c, LANDS[NAMES[o.act[i]]]), s, i); });
        W.boats.forEach(function (b) { drawBoat(c, b, 0); });
      }); });
    }
    function stand(k, s, i) { k.stand4(s[0], s[1], o.sz[0], o.sz[1], ['#e2452b', '#1f8b97', '#f3b63f'][i % 3]); k.layShade(); k.stand(); }
    /* the people in the stands: more with every race that is done */
    function crowd(done) {
      return paper(function (c) { borrow(o, function (W) {
        var blank = document.createElement('canvas').getContext('2d'), r = rng(77);
        o.stands.forEach(function (s, i) {
          if (!s) return; W.crowd = []; W.flags = []; var k = kit(blank, LANDS.riviera); k.stand4(s[0], s[1], o.sz[0], o.sz[1], '#e2452b'); if (!done[i]) return;
          var full = .1 + .9 * Math.pow((i + 1) / o.stands.length, .85);
          people(c, W, full, r);
        });
      }); });
    }
    return { w: o.w, h: o.h, stops: o.stops, start: o.start, signs: o.signs, boss: o.boss, bleed: o.bleed, stands: o.stands,
      under: land, over: function () { return crowd(window.CAMPAIGN.chapters.map(function (c) { var s = GXC.progress().ch[c.id]; return !!(s && s.beaten); })); } };
  }

  /* ---------- parts only the map has ---------- */
  function mesa(k, x, y, w, h, f) { var d = w * .22, P = k.P; k.shBox(x, y, w, d, h); k.add(y, function () {
    P([[x - w * .08, y], [x + w * .06, y - h], [x + w * .9, y - h], [x + w * 1.04, y]], f); P([[x + w * .9, y - h], [x + w * .9 + d, y - h - d * .4], [x + w * 1.1 + d, y - d * .4], [x + w * 1.04, y]], k.lt(f, .42));
    P([[x + w * .06, y - h], [x + w * .9, y - h], [x + w * .9 + d, y - h - d * .4], [x + w * .06 + d, y - h - d * .4]], k.lt(f, .62));
    [.3, .56, .78].forEach(function (t, i) { P([[x - w * .08 * (1 - t) + w * .06 * t, y - h * t], [x + w * (1.04 - .14 * t), y - h * t], [x + w * (1.04 - .14 * t), y - h * t + 5], [x - w * .08 * (1 - t) + w * .06 * t, y - h * t + 5]], i % 2 ? k.lt(f, .25) : k.dk(f, .22)); }); }); }
  function cactus(k, x, y, s) { k.shDisc(x, y, 30 * s, 6 * s); k.add(y, function () { k.L([[x, y], [x, y - 32 * s]], '#4c7a46', 8 * s); k.L([[x, y - 12 * s], [x - 11 * s, y - 14 * s], [x - 11 * s, y - 24 * s]], '#4c7a46', 5.4 * s); k.L([[x, y - 17 * s], [x + 11 * s, y - 19 * s], [x + 11 * s, y - 29 * s]], '#6f9f4c', 5.4 * s); k.L([[x + 2.4 * s, y - 2], [x + 2.4 * s, y - 31 * s]], '#8fb552', 2 * s); }); }
  function sheep(k, x, y, s) { k.shDisc(x, y, 10 * s, 9 * s); k.add(y, function () { k.R(x - 6 * s, y - 5 * s, 2.4 * s, 6 * s, '#2c3a5e'); k.R(x + 4 * s, y - 5 * s, 2.4 * s, 6 * s, '#2c3a5e'); k.E(x, y - 9 * s, 11 * s, 7 * s, '#e6dfcc'); k.E(x + 2 * s, y - 11 * s, 8.6 * s, 5 * s, '#fffaf0'); k.E(x + 11 * s, y - 11 * s, 4 * s, 4.6 * s, '#2c3a5e'); }); }
  function mill(k, x, y, s) { k.shBox(x - 16 * s, y, 32 * s, 10, 80 * s); k.add(y, function () { k.P([[x - 20 * s, y], [x + 20 * s, y], [x + 12 * s, y - 70 * s], [x - 12 * s, y - 70 * s]], '#f7e3bd'); k.P([[x + 6 * s, y], [x + 20 * s, y], [x + 12 * s, y - 70 * s], [x + 4 * s, y - 70 * s]], '#fffaf0'); k.P([[x - 15 * s, y - 68 * s], [x + 15 * s, y - 68 * s], [x, y - 90 * s]], '#c93a25'); [0, 1, 2, 3].forEach(function (i) { var a = .5 + i * 1.571, u = [Math.cos(a), Math.sin(a)], c = [x, y - 68 * s]; k.L([c, [c[0] + u[0] * 46 * s, c[1] + u[1] * 46 * s]], '#6d4a3a', 3 * s); k.P([[c[0] + u[0] * 12 * s, c[1] + u[1] * 12 * s], [c[0] + u[0] * 46 * s, c[1] + u[1] * 46 * s], [c[0] + (u[0] * 46 - u[1] * 11) * s, c[1] + (u[1] * 46 + u[0] * 11) * s], [c[0] + (u[0] * 12 - u[1] * 11) * s, c[1] + (u[1] * 12 + u[0] * 11) * s]], '#fff2d6'); }); }); }
  function waves(k, x0, y0, x1, y1, n, seed) { var r = rng(seed); k.c.globalAlpha = .5; for (var i = 0; i < n; i++) { var x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); k.L([[x, y], [x + 9, y - 4], [x + 18, y], [x + 27, y - 4], [x + 36, y]], '#8fd6d0', 2.4); } k.c.globalAlpha = 1; }
  function patches(k, box, n, seed) { var r = rng(seed); k.c.globalAlpha = .45; for (var i = 0; i < n; i++) k.E(box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1]), 24 + r() * 60, 7 + r() * 16, k.th.g[r() > .5 ? 1 : 2]); k.c.globalAlpha = 1; }
  function home(k, h) { var W = k.name === 'lagoon' ? ['#b5523a', '#d9956a', '#f4cfa0', '#c9714a'] : ['#f9e2b8', '#eea27c', '#f3c062', '#fff0d2', '#e58767'], T = k.name === 'lagoon' ? ['#5d6478', '#7a3b2a'] : ['#cc4a2e', '#b83f2b', '#d8613a']; return function (x, y, r) { var w = 38 + r() * 24, H = h * (.7 + r() * .6), a = r(); if (k.clear(x - 4, y - H - 34, x + w + 24, y + 6)) k.house(x, y, w, H, 20, W[Math.floor(r() * W.length)], a > .88 ? 'flat' : T[Math.floor(r() * T.length)], r, r() > .75 ? 'awn' : r() > .5 ? 'chim' : ''); else if (k.clear(x, y - 40, x + 24, y + 4)) (r() > .5 ? k.cypress : k.tree)(x + 12, y, .7 + r() * .3); }; }
  function wood(k, make, gap) { return function (x, y, r) { if (r() > gap && k.clear(x - 16, y - 50, x + 20, y + 5)) make(x, y, r); }; }

  var ACT = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3];
  var wide = build({ id: 'wide', w: 2048, h: 1000, q: 1, k: 1.15, pave: 34, sw: 112, pad: [420, 260], bleed: '#e3c274', act: ACT, sz: [104, 3], edge: 10, top: 200, start: [40, 905],
    stops: [[172, 836], [356, 752], [226, 566], [446, 446], [634, 566], [560, 760], [776, 838], [958, 742], [1010, 520], [1206, 426], [1446, 470], [1452, 690], [1600, 818], [1800, 640]],
    signs: [[190, 976], [560, 976], [1040, 976], [1620, 976]], boss: { 2: [112, 610, 150], 6: [866, 940, 140], 9: [1206, 340, 150], 13: [1916, 690, 170] },
    draw: function (c, k, hit) {
      var cy = k[0], mo = k[1], ri = k[2], la = k[3], hz = 150, r = rng(5), x, i, B = -420, E1 = 2468;
      WORLD.x0 = B; WORLD.y0 = -260; WORLD.w = 2888; sky(cy, hz, '#2f8fa3', '#f6c37a', '#ffe39d', 1560);
      [[300, 40, 1.1], [820, 10, .9], [1250, 60, .9], [1880, 20, 1.2]].forEach(function (q) { cloud(cy, q[0], q[1], q[2], '#fff0cb'); cloud(cy, q[0] - 6, q[1] + 6, q[2] * .86, '#f9b27a'); });
      var g = c.createLinearGradient(0, hz, 0, 700); g.addColorStop(0, '#f0c987'); g.addColorStop(.1, '#5fb0a6'); g.addColorStop(.4, '#1f8b97'); g.addColorStop(1, '#14697f'); cy.R(B, hz, 2888, 1200, g);
      c.globalAlpha = .75; for (i = 0; i < 70; i++) { var y = hz + 3 + Math.pow(r(), 1.7) * 200; x = 1560 + (r() - .5) * (46 + (y - hz) * 1.2); cy.R(x, y, 14 + r() * 34, 2, '#ffe7a6'); } c.globalAlpha = 1;
      cy.S('M-420 152L-300 60L-120 70L-60 152ZM-20 152L30 40L240 34L300 152ZM280 152L330 92L470 88L520 152Z', '#d98a5e'); cy.S('M150 35L240 34L300 152H190ZM400 90L470 88L520 152H440Z', '#f3b57e'); mo.S('M430 154q120 -74 260 -40t240 -4t170 44z', '#8fb58a');
      /* the lands, west to east, each with a bright edge */
      var shore = function (d, side, top) { c.save(); c.translate(0, 13); cy.S(d, side); c.restore(); cy.S(d, top); cy.S(d, '#fff4d2', 4); };
      shore('M1250 1260V900q-30 -120 40 -190q-50 -150 20 -240q30 -110 170 -130q90 -40 190 -10q160 20 200 130q170 20 220 170q80 60 60 210q160 40 420 30V1260Z', '#7a5a46', la.th.g[0]);
      shore('M760 1260V300q90 -110 240 -90q110 -10 180 30q150 0 170 110q20 80 -20 170q50 130 -10 220q40 130 -20 210V1260Z', '#7a4c46', ri.th.g[0]);
      mo.S('M400 1260L330 700Q300 400 400 150H880Q960 260 900 420Q850 560 890 700Q940 840 850 1000V1260Z', mo.th.g[1]); mo.S('M400 150H880Q910 200 912 262Q660 220 372 268Q380 200 400 150Z', mo.th.g[0]);
      cy.S('M-420 150H430Q340 300 384 450Q440 560 410 690Q400 800 470 900T440 1260H-420Z', cy.th.g[1]); cy.S('M-420 150H430Q404 200 390 260Q100 210 -420 290Z', cy.th.g[0]);
      patches(cy, [-400, 260, 360, 1200], 40, 3); patches(mo, [450, 280, 830, 1200], 34, 4); patches(ri, [900, 560, 1220, 1200], 26, 6); patches(la, [1360, 560, 1720, 1200], 26, 7);
      /* moor: fields and a pond. lagoon: canals */
      [[450, 640, 90, 60, '#d9c04f'], [700, 420, 110, 56, '#e3cf68'], [690, 690, 70, 40, '#6f9f4c'], [480, 330, 130, 44, '#9cc05a'], [650, 960, 130, 50, '#d9c04f'], [420, 930, 90, 60, '#9cc05a']].forEach(function (f) { mo.rows(f[0], f[1], f[2], f[3], f[4]); });
      var pond = function (x, y, a, b) { la.E(x, y, a + 9, b + 6, '#fff4d2'); la.E(x, y, a, b, '#1f8b97'); la.E(x + a * .12, y - b * .15, a * .6, b * .5, '#5fb0a6'); }; pond(1530, 610, 74, 40); pond(1500, 900, 60, 30); pond(700, 330, 50, 18); pond(1740, 930, 70, 28);
      waves(cy, 1000, 230, 2300, 340, 26, 9); waves(cy, 1960, 380, 2440, 780, 24, 10);
      k.forEach(function (q) { q.layShade(); });
      /* canyon */
      [[-330, 330, 200, 120], [-90, 300, 170, 110], [120, 330, 130, 90], [-380, 560, 210, 130], [-260, 800, 190, 110], [10, 420, 110, 80], [-160, 1010, 180, 90], [20, 730, 70, 60], [300, 270, 74, 60]].forEach(function (m, i) { if (cy.clear(m[0], m[1] - m[3], m[0] + m[2] * 1.3, m[1] + 4, 20)) mesa(cy, m[0], m[1], m[2], m[3], i % 2 ? '#c9653c' : '#d8794a'); });
      cy.fill([[-420, 300], [380, 280], [370, 460], [420, 700], [440, 1180], [-420, 1180]], 78, 56, 12, wood(cy, function (x, y, r) { cactus(cy, x, y, .8 + r() * .5); }, .55));
      /* moor */
      [[806, 316, 1.15], [540, 262, .8], [470, 960, 1]].forEach(function (q) { if (mo.clear(q[0] - 40, q[1] - 100, q[0] + 40, q[1] + 4, 16)) { mill(mo, q[0], q[1], q[2]); mo.busy(q[0] - 44, q[1] - 110, q[0] + 44, q[1] + 8); } }); mo.fill([[420, 200], [880, 200], [880, 400], [860, 700], [900, 860], [850, 1180], [480, 1180], [420, 700]], 60, 44, 15, wood(mo, function (x, y, r) { r() > .72 ? sheep(mo, x, y, 1) : mo.tree(x, y, .75 + r() * .45, r() > .8 ? '#c9b23e' : null); }, .3));
      /* riviera: the town on the hill, palms on the shore */
      ri.fill([[900, 270], [1150, 280], [1300, 340], [1330, 470], [900, 470]], 52, 38, 31, home(ri, 46)); ri.fill([[1040, 560], [1300, 540], [1310, 700], [1290, 1160], [1000, 1160], [1040, 700]], 56, 42, 8, home(ri, 44));
      ri.fill([[900, 460], [1330, 460], [1300, 1180], [880, 1180]], 66, 48, 41, wood(ri, function (x, y, r) { ri.palm(x, y, .75 + r() * .25); }, .45));
      /* lagoon: warehouses, cranes, the lighthouse */
      la.lighthouse(2030, 470, 1.15); [[1580, 420, .8, 1], [1880, 850, .85, -1]].forEach(function (q) { if (la.clear(q[0] - 36, q[1] - 120, q[0] + 80, q[1] + 4, 10)) la.crane(q[0], q[1], q[2], q[3]); });
      la.fill([[1400, 380], [1660, 340], [1820, 470], [1820, 560], [1660, 560], [1400, 590]], 74, 48, 21, home(la, 42)); la.fill([[1330, 780], [1520, 720], [1560, 980], [1330, 980]], 70, 48, 22, home(la, 38)); la.fill([[1800, 780], [2040, 760], [2440, 900], [2440, 1180], [1330, 1180], [1330, 1000], [1800, 960]], 70, 48, 23, wood(la, function (x, y, r) { la.tree(x, y, .8 + r() * .4); }, .3));
      k.forEach(function (q) { q.layShade(); }); k.forEach(function (q) { q.stand(); });
      WORLD.boats.push({ k: 'sail', x: 1400, y: 240, s: 1 }, { k: 'steam', x: 1760, y: 236, s: 1, c: '#25304f' }, { k: 'yacht', x: 2050, y: 330, s: 1, c: '#e2452b' }, { k: 'sail', x: 2130, y: 570, s: 1.2 }, { k: 'row', x: 1536, y: 612, s: .9 });
    } });

  var TX = [250, 116, 214, 300, 150, 92, 236, 300, 150, 100, 262, 306, 150, 216], TY = TX.map(function (x, i) { return 1980 - i * 134; });
  var tall = build({ id: 'tall', w: 402, h: 2140, q: 2, k: .92, pave: 27, sw: 82, pad: [60, 60], bleed: '#e3c274', act: ACT, sz: [70, 2], edge: 4, top: 150, start: [90, 2080],
    stops: TX.map(function (x, i) { return [x, TY[i]]; }), signs: [[300, 2108], [92, 1640], [322, 1150], [92, 700]], boss: { 2: [334, 1742, 130], 6: [92, 1200, 126], 9: [214, 806, 126], 13: [334, 268, 140] },
    draw: function (c, k, hit) {
      var cy = k[0], mo = k[1], ri = k[2], la = k[3], hz = 96, r = rng(5), i, x;
      WORLD.x0 = -60; WORLD.y0 = -60; WORLD.w = 522; sky(cy, hz, '#2f8fa3', '#f6c37a', '#ffe39d', 90); cloud(cy, 250, 20, .7, '#fff0cb'); cloud(cy, 340, 48, .5, '#f9b27a');
      var g = c.createLinearGradient(0, hz, 0, 700); g.addColorStop(0, '#f0c987'); g.addColorStop(.1, '#5fb0a6'); g.addColorStop(.4, '#1f8b97'); g.addColorStop(1, '#14697f'); cy.R(-60, hz, 522, 1100, g);
      c.globalAlpha = .75; for (i = 0; i < 26; i++) { var y = hz + 3 + r() * 70; x = 90 + (r() - .5) * (30 + (y - hz)); cy.R(x, y, 10 + r() * 20, 2, '#ffe7a6'); } c.globalAlpha = 1;
      var shore = function (d, side, top) { c.save(); c.translate(0, 11); cy.S(d, side); c.restore(); cy.S(d, top); cy.S(d, '#fff4d2', 4); };
      waves(cy, -40, 130, 400, 180, 10, 9); waves(cy, -40, 690, 400, 770, 8, 10);
      shore('M-80 200q120 -40 240 -22q160 -20 320 30V690q-120 40 -240 20q-180 30 -320 -14Z', '#7a5a46', la.th.g[0]);
      shore('M-80 790q100 -36 220 -24q170 -24 340 20V1240H-80Z', '#7a4c46', ri.th.g[0]);
      mo.S('M-80 1130q140 -44 270 -14t290 -20V1700H-80Z', mo.th.g[1]); cy.S('M-80 1668q160 -40 290 -8t270 -14V2260H-80Z', cy.th.g[1]); cy.S('M-80 1668q160 -40 290 -8t270 -14v44q-160 -26 -300 6t-260 10Z', cy.th.g[0]);
      patches(la, [-40, 230, 440, 680], 20, 7); patches(ri, [-40, 820, 440, 1120], 16, 6); patches(mo, [-40, 1170, 440, 1660], 24, 4); patches(cy, [-40, 1720, 440, 2180], 22, 3);
      [[20, 1420, 60, 40, '#d9c04f'], [300, 1380, 80, 44, '#e3cf68'], [40, 1560, 90, 40, '#9cc05a'], [300, 1650, 80, 30, '#d9c04f']].forEach(function (f) { mo.rows(f[0], f[1], f[2], f[3], f[4]); });
      la.E(60, 470, 62, 26, '#fff4d2'); la.E(60, 470, 54, 21, '#1f8b97'); la.E(66, 466, 30, 10, '#5fb0a6');
      [[-40, 1800, 80, 70], [330, 1840, 90, 70], [-30, 2040, 90, 70], [20, 1930, 50, 44], [330, 2090, 70, 50]].forEach(function (m, i) { if (cy.clear(m[0], m[1] - m[3], m[0] + m[2] * 1.3, m[1] + 4, 12)) mesa(cy, m[0], m[1], m[2], m[3], i % 2 ? '#c9653c' : '#d8794a'); });
      cy.fill([[-40, 1720], [440, 1720], [440, 2180], [-40, 2180]], 54, 46, 12, wood(cy, function (x, y, r) { cactus(cy, x, y, .7 + r() * .4); }, .45));
      [[350, 1330, .8], [360, 1530, .8]].forEach(function (q) { if (mo.clear(q[0] - 34, q[1] - 80, q[0] + 34, q[1] + 4, 10)) { mill(mo, q[0], q[1], q[2]); mo.busy(q[0] - 36, q[1] - 86, q[0] + 36, q[1] + 6); } }); mo.fill([[-40, 1180], [440, 1170], [440, 1660], [-40, 1660]], 48, 38, 15, wood(mo, function (x, y, r) { r() > .75 ? sheep(mo, x, y, .9) : mo.tree(x, y, .65 + r() * .35, r() > .8 ? '#c9b23e' : null); }, .25));
      ri.fill([[-40, 850], [440, 840], [440, 1130], [-40, 1130]], 56, 44, 31, home(ri, 36)); ri.fill([[-40, 810], [440, 800], [440, 1130], [-40, 1130]], 50, 42, 41, wood(ri, function (x, y, r) { ri.palm(x, y, .62 + r() * .2); }, .5));
      la.lighthouse(30, 262, .8); la.fill([[-40, 280], [440, 270], [440, 660], [-40, 660]], 60, 46, 21, function (x, y, r) { if (Math.hypot((x - 50) / 90, (y - 470) / 50) > 1) (r() > .45 ? home(la, 32) : wood(la, function (x, y) { la.tree(x, y, .8); }, .1))(x, y, r); });
      k.forEach(function (q) { q.layShade(); }); k.forEach(function (q) { q.stand(); });
      WORLD.boats.push({ k: 'sail', x: 350, y: 150, s: .7 }, { k: 'yacht', x: 60, y: 748, s: .7, c: '#e2452b' }, { k: 'row', x: 60, y: 474, s: .7 });
    } });
  /* the place behind the actors: the paddock of a country. 600 units high, as wide as the stage; full = how many people sit in the stand */
  function paddock(name, full) {
    return function (g, w, h) {
      var W = Math.ceil(w * 600 / h), m = W / 2, th = LANDS[name], r = rng(8), i, x; g.save(); g.scale(h / 600, h / 600); borrow({ w: W, h: 600 }, function (Wd) {
        var k = new Kit(g, { id: 'sunline', dense: [], list: [], seg: 30, at: function () { return { x: -9999, y: -9999, a: 0 }; } }, th); k.name = name; k.clear = function () { return true; };
        sky(k, 300, '#4fa3b8', '#f6c37a', '#ffe39d', m + W * .24); cloud(k, m - W * .3, 70, 1.2, '#fff0cb'); cloud(k, m + W * .1, 40, .9, '#fff0cb');
        if (name === 'riviera' || name === 'lagoon') { k.R(0, 268, W, 100, '#1f8b97'); waves(k, 0, 280, W, 330, 14, 3); for (i = 0; i < 16; i++) k.R(m + W * .24 - 40 + r() * 70, 272 + r() * 50, 14 + r() * 20, 2.4, '#ffe7a6'); }
        else if (name === 'canyon') { k.S('M-20 310L' + W * .06 + ' 170H' + W * .24 + 'L' + W * .32 + ' 310ZM' + W * .5 + ' 310L' + W * .56 + ' 220H' + W * .7 + 'L' + W * .76 + ' 310Z', '#d98a5e'); k.S('M' + W * .19 + ' 170H' + W * .24 + 'L' + W * .32 + ' 310H' + W * .23 + 'ZM' + W * .67 + ' 220H' + W * .7 + 'L' + W * .76 + ' 310H' + W * .7 + 'Z', '#f3b57e'); }
        else { k.S('M0 310Q' + W * .2 + ' 200 ' + W * .45 + ' 270T' + W + ' 230V330H0Z', '#8fb58a'); }
        k.R(0, name === 'riviera' || name === 'lagoon' ? 326 : 296, W, 320, th.g[1]); patches(k, [0, 330, W, 420], 12, 5);
        for (x = 10 + r() * 30; x < W; x += 66 + r() * 40) { var y = 352 + r() * 14; if (name === 'canyon') { if (r() > .4) cactus(k, x, y, 1.3); } else if (name === 'moor') { r() > .7 ? sheep(k, x, y, 1.4) : k.tree(x, y, 1.2 + r() * .4); } else if (r() > .45) k.house(x, y, 50 + r() * 16, 40 + r() * 26, 20, name === 'lagoon' ? '#d9956a' : ['#f9e2b8', '#eea27c', '#f3c062'][i++ % 3], name === 'lagoon' ? '#5d6478' : '#cc4a2e', r, 'chim'); else if (name === 'riviera') k.palm(x, y, 1.2); else k.tree(x, y, 1.1); }
        if (name === 'moor' && W > 700) mill(k, W * .9, 366, 1.5); if (name === 'lagoon') k.lighthouse(W * .95, 366, 1.1);
        k.layShade(); k.stand();
        k.pits(m - W * .02 - 372 * (W < 760 ? .5 : 1), 424, W < 760 ? 3 : 6); k.stand4(m + (W < 760 ? 20 : 60), 424, W < 760 ? 150 : 330, 4, '#e2452b'); k.layShade(); k.stand();
        /* the paddock floor */
        k.R(0, 424, W, 190, '#8d8390'); k.R(0, 424, W, 7, '#fff2d6'); g.globalAlpha = .12; for (i = 0; i < 26; i++) k.E(r() * W, 440 + r() * 160, 40 + r() * 90, 5 + r() * 9, r() > .5 ? '#ffffff' : '#33265a'); g.globalAlpha = 1; for (x = -40; x < W; x += 190) k.P([[x + 60, 446], [x + 72, 446], [x + 22, 600], [x + 6, 600]], '#fff2d6');
        drawCar(g, 0, W < 760 ? m - 40 : m - 20, 474, .12, { k: 1.9, empty: 1 });   /* the red car, always there */
        Wd.crowd = Wd.crowd.filter(function (p) { return p.s === 1; }); people(g, Wd, full, r);
      }); g.restore();
    };
  }
  return { wide: wide, tall: tall, paddock: paddock };
})();

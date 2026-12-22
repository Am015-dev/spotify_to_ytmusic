/* Twin Thrones: the journey's place, one island of hexes like the title picture. Laptop left to right, phone bottom to top. Scenery only, no words. (FLAG: none)
   TT_PLACE.wide / .tall for shell/gx-journey.js; TT_PLACE.grown = {n: stops won, mon: [monument of mine per region]} is read each time the map is drawn. */
var TT_PLACE = (function () {
  var F = TT_FIG, dk = F.dk, lt = F.lt, mix = F.mix, BLUE = '#2f74c0', RED = '#c9372c', STONE = '#8d929b', SANDST = '#cdb48a';
  function r1(v) { return Math.round(v * 10) / 10; }
  function P(a, f) { return '<path d="M' + a.map(function (p) { return r1(p[0]) + ' ' + r1(p[1]); }).join('L') + 'z" fill="' + f + '"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function sh(x, y, a) { return '<ellipse cx="' + r1(x + a * .22) + '" cy="' + r1(y + 1) + '" rx="' + r1(a) + '" ry="' + r1(a * .36) + '" fill="#2a2410" opacity=".2"/>'; }
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }

  // ---------- things that stand: everything is a six-sided prism seen from the front, light from the left
  function prism(x, y, w, h, c) { var q = w * .27, e = w * .16; return P([[x - w, y - e], [x - q, y], [x - q, y - h], [x - w, y - h - e]], lt(c, .2)) + P([[x - q, y], [x + q + w * .1, y], [x + q + w * .1, y - h], [x - q, y - h]], c) + P([[x + q + w * .1, y], [x + w, y - e], [x + w, y - h - e], [x + q + w * .1, y - h]], dk(c, .26)); }
  function cone(x, y, w, h, c) { var q = w * .27, e = w * .16; return P([[x - w, y - e], [x - q, y], [x, y - h]], lt(c, .24)) + P([[x - q, y], [x + q + w * .1, y], [x, y - h]], c) + P([[x + q + w * .1, y], [x + w, y - e], [x, y - h]], dk(c, .3)); }
  function win(x, y, k, c) { return P([[x - 2 * k, y], [x + 2 * k, y], [x + 2 * k, y - 6 * k], [x, y - 8.5 * k], [x - 2 * k, y - 6 * k]], c || '#3a3440'); }
  function tower(x, y, k, h, roof, st) { st = st || STONE; return sh(x, y, 20 * k) + prism(x, y, 14 * k, h * k, st) + prism(x, y - h * k + 2 * k, 17 * k, 9 * k, dk(st, .08)) + win(x + k, y - h * .45 * k, k) + (roof ? cone(x, y - (h + 6) * k, 19 * k, 26 * k, roof) + L('M' + r1(x) + ' ' + r1(y - (h + 32) * k) + 'v' + r1(-9 * k), '#5a3a24', 1.6 * k) + P([[x, y - (h + 41) * k], [x + 11 * k, y - (h + 38) * k], [x, y - (h + 34) * k]], roof) : crown(x, y - (h + 7) * k, 17 * k, k, st)); }
  function crown(x, y, w, k, st) { return [-.86, -.3, .28, .82].map(function (f, i) { return P([[x + f * w - 3.4 * k, y + 2 * k], [x + f * w + 3.4 * k, y + 2 * k], [x + f * w + 3.4 * k, y - 6 * k], [x + f * w - 3.4 * k, y - 6 * k]], i < 2 ? lt(st, .1) : dk(st, .18)); }).join(''); }
  function house(x, y, k, roof, wall) { wall = wall || '#e2cfa6'; return sh(x, y, 19 * k) + P([[x - 15 * k, y - 4 * k], [x - 1 * k, y], [x - 1 * k, y - 16 * k], [x - 8 * k, y - 27 * k], [x - 15 * k, y - 19 * k]], wall) + P([[x - 1 * k, y], [x + 17 * k, y - 5 * k], [x + 17 * k, y - 20 * k], [x - 1 * k, y - 16 * k]], dk(wall, .24)) + P([[x - 1 * k, y - 14 * k], [x + 20 * k, y - 18 * k], [x + 11 * k, y - 32 * k], [x - 8 * k, y - 28 * k]], roof) + P([[x - 8 * k, y - 29 * k], [x - 8 * k, y - 25 * k], [x - 17 * k, y - 16 * k], [x - 17 * k, y - 20 * k]], dk(roof, .3)) + P([[x - 11 * k, y - 3 * k], [x - 5 * k, y - 1.2 * k], [x - 5 * k, y - 11 * k], [x - 11 * k, y - 12.5 * k]], '#6b4326') + P([[x + 5 * k, y - 8 * k], [x + 11 * k, y - 9.600 * k], [x + 11 * k, y - 14 * k], [x + 5 * k, y - 12.500 * k]], '#ffe09a'); }
  function castle(x, y, k, roof, st) { return tower(x - 27 * k, y - 9 * k, k * .8, 42, roof, st) + tower(x + 28 * k, y - 10 * k, k * .8, 38, roof, st) + tower(x, y - 14 * k, k * 1.15, 62, roof, st) + sh(x, y + 2 * k, 34 * k) + prism(x, y + 2 * k, 32 * k, 25 * k, st || STONE) + crown(x, y - 25 * k, 31 * k, k * 1.3, st || STONE) + win(x, y + 1 * k, 2.1 * k, '#6b4326'); }
  function tree(x, y, k, c) { c = c || '#2f9a5c'; return sh(x, y, 11 * k) + prism(x, y, 2.6 * k, 8 * k, '#7a4f2c') + cone(x, y - 6 * k, 13 * k, 20 * k, c) + cone(x, y - 15 * k, 10.5 * k, 17 * k, lt(c, .06)) + cone(x, y - 24 * k, 7.500 * k, 15 * k, lt(c, .12)); }
  function palm(x, y, k) { return sh(x, y, 9 * k) + L('M' + r1(x) + ' ' + r1(y) + 'l' + r1(3 * k) + ' ' + r1(-15 * k) + 'l' + r1(5 * k) + ' ' + r1(-13 * k), '#8a5a2b', 3.6 * k) + [[-20, 2], [-14, -10], [2, -15], [17, -7], [18, 6]].map(function (q, i) { var a = x + 8 * k, b = y - 28 * k; return P([[a, b], [a + q[0] * .5 * k - 2 * k, b + q[1] * .8 * k - 5 * k], [a + q[0] * k, b + q[1] * k + 3 * k]], i % 2 ? '#3f9a56' : '#2f8450'); }).join(''); }
  function rock(x, y, k, c) { c = c || '#9a9fa6'; return sh(x, y, 15 * k) + P([[x - 15 * k, y - 2 * k], [x - 10 * k, y - 15 * k], [x - 1 * k, y - 20 * k], [x - 3 * k, y]], lt(c, .2)) + P([[x - 1 * k, y - 20 * k], [x + 9 * k, y - 13 * k], [x + 15 * k, y - 2 * k], [x - 3 * k, y]], dk(c, .16)); }
  function peak(x, y, k, c, snow) { c = c || '#8f949c'; return P([[x - 42 * k, y], [x - 6 * k, y - 78 * k], [x + 4 * k, y - 40 * k], [x - 4 * k, y + 5 * k]], lt(c, .16)) + P([[x - 6 * k, y - 78 * k], [x + 42 * k, y - 2 * k], [x - 4 * k, y + 5 * k], [x + 4 * k, y - 40 * k]], dk(c, .2)) + (snow === 0 ? '' : P([[x - 6 * k, y - 78 * k], [x - 19 * k, y - 50 * k], [x - 9 * k, y - 54 * k], [x + .5 * k, y - 47 * k]], '#fffaf0') + P([[x - 6 * k, y - 78 * k], [x + .5 * k, y - 47 * k], [x + 7 * k, y - 53 * k], [x + 12 * k, y - 48 * k]], '#d9dde4')); }
  function tent(x, y, k, c) { return sh(x, y, 20 * k) + P([[x - 21 * k, y - 2 * k], [x - 3 * k, y - 28 * k], [x - 1 * k, y]], lt(c, .2)) + P([[x - 3 * k, y - 28 * k], [x + 21 * k, y - 5 * k], [x - 1 * k, y]], dk(c, .16)) + P([[x - 13 * k, y - 1.4 * k], [x - 4.500 * k, y - 19 * k], [x - 5 * k, y - .4 * k]], '#4a3023'); }
  function stall(x, y, k, c) { return sh(x, y, 20 * k) + [[-15, -4], [0, 0], [15, -5]].map(function (q) { return prism(x + q[0] * k, y + q[1] * k, 1.800 * k, 20 * k, '#7a4f2c'); }).join('') + P([[x - 15 * k, y - 8 * k], [x, y - 4 * k], [x, y - 11 * k], [x - 15 * k, y - 15 * k]], '#b77a4c') + P([[x, y - 4 * k], [x + 15 * k, y - 9 * k], [x + 15 * k, y - 16 * k], [x, y - 11 * k]], '#8a5a34') + P([[x - 20 * k, y - 21 * k], [x, y - 15 * k], [x - 2 * k, y - 35 * k]], lt(c, .16)) + P([[x, y - 15 * k], [x + 21 * k, y - 22 * k], [x - 2 * k, y - 35 * k]], dk(c, .14)) + P([[x - 11 * k, y - 18 * k], [x - 5 * k, y - 16.500 * k], [x - 2 * k, y - 35 * k]], '#fbf2dc'); }
  function flagpole(x, y, k, c) { return L('M' + r1(x) + ' ' + r1(y) + 'v' + r1(-34 * k), '#6b4326', 2.4 * k) + P([[x, y - 34 * k], [x + 20 * k, y - 29 * k], [x + 14 * k, y - 24 * k], [x + 20 * k, y - 18 * k], [x, y - 20 * k]], c); }
  function gate(x, y, k, c, st) { return tower(x - 27 * k, y, k * .85, 34, c, st) + P([[x - 20 * k, y - 34 * k], [x + 20 * k, y - 34 * k], [x + 20 * k, y - 20 * k], [x + 11 * k, y - 20 * k], [x, y - 27 * k], [x - 11 * k, y - 20 * k], [x - 20 * k, y - 20 * k]], dk(st || STONE, .1)) + tower(x + 27 * k, y, k * .85, 34, c, st); }
  function obelisk(x, y, k, c) { return sh(x, y, 13 * k) + prism(x, y, 12 * k, 7 * k, STONE) + P([[x - 7 * k, y - 8 * k], [x, y - 6 * k], [x, y - 62 * k], [x - 4 * k, y - 54 * k]], lt(c, .3)) + P([[x, y - 6 * k], [x + 8 * k, y - 9 * k], [x + 5 * k, y - 54 * k], [x, y - 62 * k]], dk(c, .12)); }
  function dome(x, y, k, c) { return sh(x, y, 26 * k) + prism(x, y, 24 * k, 17 * k, '#e6d9bc') + P([[x - 22 * k, y - 20 * k], [x - 7 * k, y - 16 * k], [x - 6 * k, y - 40 * k], [x - 17 * k, y - 35 * k]], lt(c, .24)) + P([[x - 7 * k, y - 16 * k], [x + 10 * k, y - 16 * k], [x + 6 * k, y - 40 * k], [x - 6 * k, y - 40 * k]], c) + P([[x + 10 * k, y - 16 * k], [x + 23 * k, y - 20 * k], [x + 17 * k, y - 35 * k], [x + 6 * k, y - 40 * k]], dk(c, .26)) + P([[x - 4 * k, y - 40 * k], [x + 4 * k, y - 40 * k], [x, y - 53 * k]], '#f2b52c') + win(x, y, 1.800 * k, '#6b4326'); }
  function garden(x, y, k) { return sh(x, y, 26 * k) + prism(x, y, 25 * k, 9 * k, '#cbb489') + prism(x, y - 11 * k, 17 * k, 9 * k, '#d8c39a') + tree(x - 16 * k, y - 11 * k, k * .5) + tree(x + 17 * k, y - 12 * k, k * .5) + prism(x, y - 21 * k, 8 * k, 5 * k, '#6fc0dd') + tree(x, y - 24 * k, k * .62, '#4fae5e'); }
  function statue(x, y, k) { return sh(x, y, 15 * k) + prism(x, y, 13 * k, 12 * k, STONE) + prism(x, y - 14 * k, 6 * k, 25 * k, '#d79a3a') + prism(x, y - 40 * k, 4 * k, 8 * k, '#e6ad4c') + L('M' + r1(x + 5 * k) + ' ' + r1(y - 34 * k) + 'l' + r1(9 * k) + ' ' + r1(-16 * k), '#c98a2c', 3.500 * k) + cone(x, y - 48 * k, 6 * k, 8 * k, '#f2b52c'); }
  // what the winning city left standing
  function ruin(x, y, k, h) { var c = SANDST; return sh(x, y, 18 * k) + P([[x - 14 * k, y - 2 * k], [x - 4 * k, y], [x - 4 * k, y - h * .8 * k], [x - 9 * k, y - h * k], [x - 14 * k, y - h * .7 * k]], lt(c, .24)) + P([[x - 4 * k, y], [x + 5 * k, y], [x + 5 * k, y - h * .5 * k], [x, y - h * .62 * k], [x - 4 * k, y - h * .8 * k]], c) + P([[x + 5 * k, y], [x + 14 * k, y - 2 * k], [x + 14 * k, y - h * .32 * k], [x + 5 * k, y - h * .5 * k]], dk(c, .22)); }
  function pillar(x, y, k, h) { return sh(x, y, 8 * k) + prism(x, y, 7 * k, 4 * k, SANDST) + prism(x, y - 4 * k, 4.500 * k, h * k, lt(SANDST, .2)) + (h > 24 ? prism(x, y - (h + 4) * k, 7 * k, 4 * k, SANDST) : ''); }
  function stairs(x, y, k) { var h = sh(x + 18 * k, y, 42 * k); for (var i = 0; i < 9; i++) { var a = x - 26 * k + i * 9 * k, t = 7 * k * (i + 1); h += P([[a, y - i * 1.2 * k], [a + 9 * k, y - (i + 1) * 1.2 * k], [a + 9 * k, y - t - i * 1.2 * k], [a, y - t - i * 1.2 * k]], i === 8 ? dk(SANDST, .06) : SANDST) + P([[a, y - t - i * 1.2 * k], [a + 9 * k, y - t - i * 1.2 * k], [a + 13 * k, y - t - 5 * k - i * 1.2 * k], [a + 4 * k, y - t - 5 * k - i * 1.2 * k]], lt(SANDST, .4)); } return h + P([[x + 55 * k, y - 10.800 * k], [x + 59 * k, y - 15 * k], [x + 59 * k, y - 79 * k], [x + 55 * k, y - 74 * k]], dk(SANDST, .3)); }
  function pyramid(x, y, k) { return sh(x, y, 46 * k) + P([[x - 46 * k, y - 5 * k], [x - 4 * k, y - 62 * k], [x + 3 * k, y + 6 * k]], lt(SANDST, .3)) + P([[x - 4 * k, y - 62 * k], [x + 46 * k, y - 7 * k], [x + 3 * k, y + 6 * k]], dk(SANDST, .16)); }
  function boat(x, y, k, c) { return P([[x - 20 * k, y - 7 * k], [x + 21 * k, y - 8 * k], [x + 13 * k, y + 3 * k], [x - 12 * k, y + 3 * k]], '#8a5a34') + P([[x - 20 * k, y - 7 * k], [x + 21 * k, y - 8 * k], [x + 19 * k, y - 5 * k], [x - 18 * k, y - 4 * k]], '#b77a4c') + L('M' + r1(x) + ' ' + r1(y - 7 * k) + 'v' + r1(-32 * k), '#5a3a24', 2.400 * k) + P([[x + 2 * k, y - 38 * k], [x + 18 * k, y - 28 * k], [x + 16 * k, y - 13 * k], [x + 2 * k, y - 11 * k]], c); }
  var MON = { obelisk: obelisk, garden: garden, dome: dome, statue: statue };

  // ---------- the ground: hexes, one path per tone; what has nothing in front of it shows its side
  var TONES = [['#a9b83c', '#b4c247', '#9fae36'], ['#c3b948', '#ccc254', '#b8ae40'], ['#a7b04c', '#b2ba58', '#9ca544'], ['#e3c27c', '#eacb88', '#d9b76f'], ['#c9bfa8', '#d3c9b2', '#beb49d']];
  function ground(o) {
    var R = o.hex, W = R * 1.732, K = .62, V = R * 1.5 * K, a = W / 2, b = R * K, top = {}, side = '', edge = '', shoal = {}, land = {}, r = rng(o.seed), H = 'l' + r1(a) + ' ' + r1(b / 2) + 'v' + r1(b) + 'l' + r1(-a) + ' ' + r1(b / 2) + 'l' + r1(-a) + ' ' + r1(-b / 2) + 'v' + r1(-b) + 'z';
    var nx = Math.ceil((o.w + 400) / W), ny = Math.ceil((o.h + 400) / V), at = function (i, j) { return [-200 + i * W + (j & 1 ? a : 0), -200 + j * V]; }, key = function (i, j) { return i + ',' + j; };
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var p = at(i, j), g = o.land(p[0], p[1]); if (g != null) land[key(i, j)] = g; }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      p = at(i, j); var m = 'M' + r1(p[0]) + ' ' + r1(p[1] - b), t = r(); g = land[key(i, j)];
      var dl = key(i - (j & 1 ? 0 : 1), j + 1), dr = key(i + (j & 1 ? 1 : 0), j + 1), ul = key(i - (j & 1 ? 0 : 1), j - 1), ur = key(i + (j & 1 ? 1 : 0), j - 1);
      if (g == null) { var near = [dl, dr, ul, ur, key(i - 1, j), key(i + 1, j)].some(function (k) { return land[k] != null; }); if (near || t > .93) { var c = near ? '#3f8fb4' : '#2a7098'; shoal[c] = (shoal[c] || '') + m + H; } continue; }
      c = TONES[g][t < .5 ? 0 : t < .78 ? 1 : 2]; top[c] = (top[c] || '') + m + H;
      if (land[dl] == null) side += 'M' + r1(p[0] - a) + ' ' + r1(p[1] + b / 2) + 'l' + r1(a) + ' ' + r1(b / 2) + 'v16l' + r1(-a) + ' ' + r1(-b / 2) + 'z';
      if (land[dr] == null) edge += 'M' + r1(p[0]) + ' ' + r1(p[1] + b) + 'l' + r1(a) + ' ' + r1(-b / 2) + 'v16l' + r1(-a) + ' ' + r1(b / 2) + 'z';
    }
    var paint = function (q, s) { return Object.keys(q).map(function (c) { return '<path d="' + q[c] + '" fill="' + c + '"' + (s ? ' stroke="' + dk(c, .1) + '" stroke-width="1.300"' : '') + '/>'; }).join(''); };
    return '<rect x="-900" y="-900" width="' + (o.w + 1800) + '" height="' + (o.h + 1800) + '" fill="' + o.bleed + '"/>' + paint(shoal) + '<path d="' + side + '" fill="#8a7a35"/><path d="' + edge + '" fill="#6d5f2b"/>' + paint(top, 1);
  }

  // ---------- what must stay free: the road, the stops, the bosses, the signs
  function field(o) {
    var p = [o.start].concat(o.stops), pts = [], z;
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (var t = 0; t < 1; t += .05) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) + 3 * u * t * t * (c[k] - (d[k] - b[k]) / 6) + t * t * t * c[k]; })); } }
    z = o.stops.map(function (s) { return [s[0] - o.free * 1.1, s[1] - o.free * 1.3, s[0] + o.free * 1.1, s[1] + o.free * 1.25]; }).concat(Object.keys(o.boss).map(function (k) { var b = o.boss[k]; return [b[0] - b[2] * .42, b[1] - b[2], b[0] + b[2] * .42, b[1] + 8]; }), o.signs.map(function (s) { return [s[0] - o.sw, s[1] - 48, s[0] + o.sw, s[1] + 6]; }));
    o.pts = pts; o.clear = function (x0, y0, x1, y1) { return !pts.some(function (q) { return q[0] > x0 - o.pave && q[0] < x1 + o.pave && q[1] > y0 - o.pave && q[1] < y1 + o.pave * .8; }) && !z.some(function (q) { return x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]; }); };
  }
  function build(o) {
    field(o); var base = null, still = null;
    o.under = function () {
      if (!base) {
        base = ground(o); still = o.things(o).slice(); var r = rng(o.seed + 5), n = 0;
        var used = still.concat(o.blue.concat(o.red).map(function (q) { return { x: q[0], y: q[1], w: 24 * o.k, h: 46 * o.k }; }));
        for (var t = 0; t < o.tries; t++) {   // woods, rocks and palms wherever nothing is hidden by them
          var x = r() * o.w, y = 40 + r() * (o.h - 60), g = o.land(x, y), k = o.k * (.8 + r() * .5); if (g == null || o.land(x - 14, y + 5) == null || o.land(x + 14, y + 5) == null || !o.clear(x - 13 * k, y - 38 * k, x + 13 * k, y + 4)) continue;
          if (used.some(function (q) { return Math.abs(q.x - x) < q.w * .9 + 11 * k && y > q.y - q.h * .55 && y - 40 * k < q.y + 6; })) continue;
          var q = r(), s = g === 3 ? (q < .16 ? palm(x, y, k) : q < .3 ? rock(x, y, k * .8, '#cfae76') : q < .4 ? pillar(x, y, k, 10 + r() * 24) : '') : g === 4 ? '' : q < (g === 1 ? .8 : .55) ? tree(x, y, k, g === 1 ? '#2b8a58' : '#3a9a55') : q < .68 ? rock(x, y, k * .75) : '';
          if (s) { still.push({ x: x, y: y, w: 9 * k, h: 34 * k, s: s }); used.push({ x: x, y: y, w: 9 * k, h: 34 * k }); }
        }
      }
      var G = PL.grown, all = still.slice(), put = function (list, roof) { list.slice(0, G.n).forEach(function (q, i) { all.push({ y: q[1], s: i % 3 === 2 ? tower(q[0], q[1], o.k * .8, 24 + i, roof) : house(q[0], q[1], o.k * .98, roof) }); }); };
      put(o.blue, BLUE); put(o.red, RED);
      G.mon.forEach(function (m, i) { if (!m) return; var pair = PL.monuments[i], other = pair[0] === m ? pair[1] : pair[0]; [[o.monB[i], m, BLUE], [o.monR[i], other, RED]].forEach(function (q) { all.push({ y: q[0][1], s: MON[q[1]](q[0][0], q[0][1], o.k * 1.05, q[2]) }); }); });
      if (G.n >= 20) all.push({ y: o.hall[1], s: tower(o.hall[0], o.hall[1], o.k * 1.2, 50, '#f2b52c', SANDST) });   // the Quiet City builds again
      return base + all.sort(function (a, b) { return a.y - b.y; }).map(function (q) { return q.s; }).join('');
    };
    o.over = function () { return ''; };
    return o;
  }
  function T(x, y, w, h, s) { return { x: x, y: y, w: w, h: h, s: s }; }
  function wob(v, s) { return Math.sin(v / 61 + s) * 15 + Math.sin(v / 23 + s * 2) * 8; }

  var PL = { grown: { n: 0, mon: [] }, monuments: [['obelisk', 'garden'], ['statue', 'dome'], ['garden', 'statue'], ['dome', 'obelisk']], monument: function (n, c) { return MON[n](50, 90, 1.35, c || BLUE); } };
  PL.wide = build({
    w: 2048, h: 1000, hex: 31, seed: 71, k: 1.28, free: 48, pave: 27, sw: 130, tries: 900, bleed: '#1f6189', start: [66, 930],
    stops: [[150, 818], [322, 872], [436, 728], [262, 632], [386, 498], [536, 392], [690, 486], [590, 640], [716, 800], [878, 690], [1066, 742], [1212, 858], [1330, 716], [1168, 590], [1300, 452], [1470, 372], [1626, 480], [1520, 646], [1686, 786], [1846, 640]],
    signs: [[300, 985], [770, 940], [1240, 985], [1730, 940]], boss: { 4: [474, 520, 122], 9: [806, 662, 126], 14: [1388, 494, 126], 19: [1940, 676, 138] },
    land: function (x, y) {
      var l = 34 + wob(y, 1), r = 2018 + wob(y, 4), t = 170 + wob(x, 2) + (x > 700 && x < 900 ? 26 : 0), b = 962 + wob(x, 3) * .8; if (x < l || x > r || y < t || y > b || (x - l) + (y - t) < 90 || (r - x) + (b - y) < 110 || (r - x) + (y - t) < 120) return null;
      var rv = 962 + Math.sin(y / 130) * 34; if (Math.abs(x - rv) < 27) return null;
      if (x > rv && x < 1300 && y < 400 + wob(x, 6) && y > 215) return 4; if (x < 330 && y < 440 + wob(x, 5) && y > 225) return 0;
      return x < 500 + wob(y, 7) * 1.5 ? 0 : x < rv ? 1 : x < 1420 + (560 - y) * .12 + wob(y, 8) * 1.5 ? 2 : 3;
    },
    things: function () { return [T(206, 330, 62, 120, castle(206, 330, 1.45, BLUE)), T(1104, 306, 62, 120, castle(1104, 306, 1.45, RED)),
      T(590, 258, 50, 80, peak(566, 262, 1.1) + peak(640, 270, .9)), T(740, 262, 60, 84, peak(730, 268, 1.25)), T(850, 300, 40, 60, peak(858, 300, .9)), T(430, 262, 40, 60, peak(430, 262, .85, '#8f9a7c', 0)),
      T(500, 872, 30, 44, stall(500, 872, 1.3, BLUE)), T(560, 902, 30, 44, stall(560, 902, 1.2, '#f2b52c')), T(172, 700, 34, 34, rock(150, 706, 1.6) + rock(192, 712, 1.2)), T(780, 392, 40, 70, gate(800, 418, 1.15, BLUE)), T(480, 604, 30, 50, house(486, 610, 1.5, '#8a5a2b') + flagpole(518, 600, 1, '#f2b52c')),
      T(884, 850, 60, 40, tent(850, 850, 1.2, RED) + tent(904, 876, 1.2, '#b9bfc8') + flagpole(872, 822, 1.1, RED)), T(1376, 880, 30, 44, stall(1384, 880, 1.3, RED)), T(1440, 850, 30, 44, stall(1440, 846, 1.15, '#f7ead0')), T(1090, 500, 34, 64, dome(1064, 520, 1.25, '#1f7f86')),
      T(1700, 300, 60, 70, pyramid(1690, 312, 1.1)), T(1830, 300, 30, 70, ruin(1812, 318, 1.6, 48) + ruin(1870, 342, 1.3, 30)), T(1760, 610, 60, 90, stairs(1720, 640, 1.05)), T(1570, 860, 40, 50, ruin(1560, 868, 1.4, 34) + pillar(1606, 872, 1.3, 34)), T(1890, 850, 40, 40, pillar(1880, 852, 1.4, 38) + pillar(1916, 838, 1.4, 18)),
      T(1930, 480, 60, 100, castle(1900, 470, 1.35, null, SANDST)), T(-60, 600, 10, 30, boat(980, 930, 1.1, '#fbf2dc')), T(-60, 500, 10, 30, boat(40, 130, 1.2, BLUE) + boat(1560, 120, 1.2, RED))]; },
    blue: [[100, 402], [150, 420], [306, 384], [96, 296], [260, 432], [320, 296], [208, 402], [70, 350], [352, 340], [142, 470], [150, 250], [272, 262], [196, 478], [80, 460], [360, 406], [110, 520], [330, 248], [60, 540], [160, 556], [228, 540]],
    red: [[1010, 380], [1064, 400], [1204, 356], [1000, 262], [1160, 412], [1220, 280], [1118, 384], [1252, 330], [1160, 246], [1042, 236], [1010, 440], [1214, 424], [1290, 300], [1100, 446], [1270, 246], [1290, 380], [1040, 470], [1340, 270], [1350, 330], [1330, 210]],
    monB: [[96, 616], [342, 180 + 40], [64, 700], [250, 200]], monR: [[1226, 500], [1392, 268], [1240, 214], [1400, 340]], hall: [1990, 560]
  });
  var TX = [120, 270, 318, 170, 92, 214, 312, 232, 96, 180, 306, 300, 164, 92, 230, 314, 200, 92, 210, 300], TY = TX.map(function (x, i) { return 2520 - i * 119 - (i > 4 ? 34 : 0) - (i > 9 ? 44 : 0) - (i > 14 ? 30 : 0); });
  PL.tall = build({
    w: 402, h: 2680, hex: 21, seed: 37, k: .98, free: 40, pave: 20, sw: 92, tries: 1300, bleed: '#1f6189', start: [60, 2630], stops: TX.map(function (x, i) { return [x, TY[i]]; }),
    signs: [[290, 2632], [306, TY[5] + 66], [104, TY[10] + 24], [104, TY[15] + 62]], boss: { 4: [176, TY[4] - 22, 108], 9: [92, TY[9] - 20, 108], 14: [316, TY[14] + 20, 108], 19: [206, TY[19] + 6, 116] },
    land: function (x, y) {
      var l = -10 + wob(y, 1) * .8, r = 412 + wob(y, 4) * .8, t = 60 + wob(x, 2) * .6; if (x < l + 14 || x > r - 14 || y < t || y > 2665) return null;
      var rv = TY[9] - 74 + Math.sin(x / 70) * 14; if (Math.abs(y - rv) < 22) return null;
      return y > TY[4] - 74 + wob(x, 5) * .5 ? 0 : y > rv ? 1 : y > TY[14] - 64 + wob(x, 6) * .5 ? 2 : 3;
    },
    things: function () { var y = function (i) { return TY[i]; }; return [T(330, y(3) + 28, 46, 92, castle(326, y(3) + 24, 1.02, BLUE)), T(320, y(13) + 20, 46, 92, castle(316, y(13) + 30, 1.02, RED)),
      T(48, y(2) + 10, 30, 34, stall(48, y(2) + 10, 1, BLUE)), T(196, y(5) - 66, 40, 60, peak(76, y(6) + 30, .8) + peak(130, y(6) + 40, .62)), T(120, y(7) - 4, 30, 40, house(110, y(7) + 14, 1.15, '#8a5a2b') + flagpole(136, y(7) + 6, .8, '#f2b52c')), T(340, y(8) + 10, 36, 40, tent(330, y(8) + 6, .95, RED) + tent(362, y(8) + 30, .9, '#b9bfc8')),
      T(196, y(11) + 6, 30, 34, stall(196, y(11) + 10, 1, RED)), T(176, y(13) - 54, 24, 50, dome(48, y(12) - 34, .85, '#1f7f86')), T(70, y(15), 44, 50, pyramid(76, y(15) - 10, .85)), T(330, y(17) + 20, 50, 70, stairs(270, y(17) + 26, .85)), T(60, y(18) - 20, 30, 40, ruin(56, y(18) - 14, 1.1, 40) + pillar(96, y(18) + 6, 1, 28)), T(90, y(19) + 6, 46, 80, castle(84, y(19) + 14, .92, null, SANDST)), T(-60, 9, 9, 9, boat(24, y(9) - 74, .7, '#fbf2dc'))]; },
    blue: [], red: [], monB: [], monR: [], hall: [24, TY[19] + 40]
  });
  // the phone's cities: free places round each castle, near ones first
  (function (o) {
    function near(cx, cy, y0, y1, n, taken) { var out = [], c = []; for (var y = y0; y <= y1; y += 13) for (var x = 22; x <= 384; x += 12) c.push([x, y]); c.sort(function (a, b) { return Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy); }); c.forEach(function (q) { if (out.length < n && o.land(q[0], q[1]) != null && o.clear(q[0] - 15, q[1] - 38, q[0] + 17, q[1] + 3) && !(Math.abs(q[0] - cx) < 60 && q[1] > cy - 98 && q[1] < cy + 14) && !taken.concat(out).some(function (t) { return Math.abs(t[0] - q[0]) < 33 && Math.abs(t[1] - q[1]) < 28; })) out.push(q); }); return out; }
    var b = near(326, TY[3] + 24, TY[4] - 40, 2650, 24, [[48, TY[2] + 10]]), r = near(316, TY[13] + 30, TY[14] - 40, TY[9] - 110, 24, [[196, TY[11] + 10], [48, TY[12] - 34]]);
    o.blue = b.slice(0, 20); o.monB = b.slice(20); o.red = r.slice(0, 20); o.monR = r.slice(20);
  })(PL.tall);
  PL.art = { P: P, L: L, prism: prism, cone: cone, win: win, tower: tower, house: house, castle: castle, tree: tree, palm: palm, rock: rock, peak: peak, tent: tent, stall: stall, flagpole: flagpole, gate: gate, dome: dome, statue: statue, ruin: ruin, pillar: pillar, stairs: stairs, pyramid: pyramid, SAND: SANDST };   // the same things stand behind the scenes (backdrops.js)
  return PL;
})();
if (typeof module !== 'undefined') module.exports = TT_PLACE;

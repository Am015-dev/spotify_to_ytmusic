/* The journey's place: one wild country laid out of the game's own land tiles, from Rowan's valley to the burnt mountain. Laptop left to right,
   phone bottom to top. Scenery only, no words (shell/CAMPAIGN.md 5). Land lies dry and pale until its stop is won; then it turns green (Rowan's garden always is),
   trees stand up and the animals of that stop move in: the green line is what the story is about. */
var WM_PLACE = (function () {
  function n1(v) { return Math.round(v * 10) / 10; }
  function S(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function P(a, f, x) { return S('M' + a.map(function (q) { return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'z', f, x); }
  function E(x, y, a, b, f, o) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(a) + '" ry="' + n1(b) + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + n1(w) + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(c, d, t) { var b = hex(d); return '#' + hex(c).map(function (v, i) { return Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function rnd(a, b) { var t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); }   // the same land every time

  // ---------- things that stand on the land; k = size, live = the stop here is won
  var SH = 'rgba(43,30,16,.17)';
  function pine(x, y, k, live) { return E(x + 4 * k, y, 14 * k, 4.5 * k, SH) + (live ? L('M' + x + ' ' + y + 'v' + -10 * k, '#7a5230', 5 * k) + P([[x - 15 * k, y - 8 * k], [x + 15 * k, y - 8 * k], [x, y - 36 * k]], '#2f6b3f') + P([[x - 11 * k, y - 23 * k], [x + 11 * k, y - 23 * k], [x, y - 50 * k]], '#3f8a52') : L('M' + x + ' ' + y + 'v' + -40 * k + 'M' + x + ' ' + (y - 16 * k) + 'l' + 9 * k + ' ' + -7 * k + 'M' + x + ' ' + (y - 24 * k) + 'l' + -8 * k + ' ' + -7 * k, '#8d7d6c', 3 * k)); }
  function tree(x, y, k, live) { return E(x + 4 * k, y, 16 * k, 5 * k, SH) + L('M' + x + ' ' + y + 'v' + -18 * k, live ? '#7a5230' : '#8d7d6c', 5 * k) + (live ? E(x, y - 30 * k, 17 * k, 17 * k, '#4f9a55') + E(x - 5 * k, y - 36 * k, 9 * k, 8 * k, '#7cbd72') : L('M' + x + ' ' + (y - 16 * k) + 'l' + 11 * k + ' ' + -14 * k + 'M' + x + ' ' + (y - 18 * k) + 'l' + -11 * k + ' ' + -13 * k + 'M' + x + ' ' + (y - 18 * k) + 'v' + -18 * k, '#8d7d6c', 3 * k)); }
  function stump(x, y, k) { return E(x + 3 * k, y, 13 * k, 4 * k, SH) + S('M' + (x - 9 * k) + ' ' + y + 'V' + (y - 10 * k) + 'H' + (x + 9 * k) + 'V' + y + 'z', '#8f6a45') + E(x, y - 10 * k, 9 * k, 3.6 * k, '#d8b483'); }
  function peak(x, y, k, live, t) { var c = live ? '#8d95ad' : '#8a868c'; return E(x + 6 * k, y, 44 * k, 9 * k, SH) + P([[x - 40 * k, y], [x - 4 * k, y - 66 * k], [x + 40 * k, y]], c) + P([[x - 4 * k, y - 66 * k], [x + 40 * k, y], [x + 8 * k, y], [x + 2 * k, y - 30 * k]], mix(c, '#2b2a3a', .22)) + (live ? P([[x - 16 * k, y - 44 * k], [x - 4 * k, y - 66 * k], [x + 10 * k, y - 43 * k], [x + 3 * k, y - 48 * k], [x - 4 * k, y - 40 * k], [x - 10 * k, y - 48 * k]], '#f7f7fb') + (t ? E(x - 24 * k, y - 4 * k, 15 * k, 7 * k, '#6fae62') : '') : ''); }
  function reeds(x, y, k, live) { var s = ''; [-10, -3, 5, 12].forEach(function (d, i) { var h = (20 + i % 2 * 9) * k; s += L('M' + (x + d * k) + ' ' + y + 'v' + -h, live ? '#3b7a5c' : '#a39a80', 2.6 * k) + L('M' + (x + d * k) + ' ' + (y - h) + 'v' + 8 * k, live ? '#7a4e2d' : '#8d7d6c', 5 * k); }); return s; }
  function wheat(x, y, k, live) { var s = ''; for (var i = 0; i < 7; i++) { var a = x + (i - 3) * 7 * k, b = y - (i % 2) * 7 * k; s += L('M' + n1(a) + ' ' + n1(b) + 'q' + 2 * k + ' ' + -8 * k + ' 0 ' + -16 * k, live ? '#c39a2e' : '#b5a98a', 3 * k); } return s; }
  function flowers(x, y, k) { return [[-12, 0, '#fff'], [0, -7, '#e2762b'], [11, 1, '#d8576b'], [3, 6, '#f7c948']].map(function (q) { return E(x + q[0] * k, y + q[1] * k, 3.4 * k, 2.8 * k, q[2]); }).join(''); }
  function wave(x, y, k, live) { return L('M' + (x - 18 * k) + ' ' + y + 'q' + 6 * k + ' ' + -6 * k + ' ' + 12 * k + ' 0t' + 12 * k + ' 0t' + 12 * k + ' 0', live ? '#e4f2fb' : '#dfe4e2', 3 * k); }
  function cabin(x, y, k, wall, roof, smoke) { return E(x + 8 * k, y + 1, 54 * k, 11 * k, SH) + S('M' + (x - 38 * k) + ' ' + y + 'v' + -36 * k + 'h' + 76 * k + 'v' + 36 * k + 'z', wall) + [1, 2, 3].map(function (i) { return L('M' + (x - 37 * k) + ' ' + (y - i * 9 * k) + 'h' + 74 * k, mix(wall, '#2b1a10', .25), 1.6 * k); }).join('') + S('M' + (x + 14 * k) + ' ' + (y - 46 * k) + 'v' + -28 * k + 'h' + 13 * k + 'v' + 28 * k + 'z', '#8d8f9c') + P([[x - 48 * k, y - 33 * k], [x + 48 * k, y - 33 * k], [x + 30 * k, y - 64 * k], [x - 30 * k, y - 64 * k]], roof) + S('M' + (x - 8 * k) + ' ' + y + 'v' + -22 * k + 'q' + 8 * k + ' ' + -8 * k + ' ' + 16 * k + ' 0v' + 22 * k + 'z', '#5b3a26') + S('M' + (x - 30 * k) + ' ' + (y - 24 * k) + 'h' + 14 * k + 'v' + 12 * k + 'h' + -14 * k + 'zM' + (x + 16 * k) + ' ' + (y - 24 * k) + 'h' + 14 * k + 'v' + 12 * k + 'h' + -14 * k + 'z', '#ffe39a') + (smoke ? [[21, 84, 8], [27, 100, 11], [36, 120, 14]].map(function (q) { return E(x + q[0] * k, y - q[1] * k, q[2] * k, q[2] * .8 * k, '#fff', .8); }).join('') : ''); }
  function fence(x, y, k, n) { var s = ''; for (var i = 0; i < n; i++) { var a = x + i * 17 * k; s += P([[a, y], [a, y - 34 * k], [a + 5 * k, y - 41 * k], [a + 10 * k, y - 34 * k], [a + 10 * k, y]], '#c08a4e') + P([[a + 5 * k, y], [a + 5 * k, y - 41 * k], [a + 10 * k, y - 34 * k], [a + 10 * k, y]], '#9a6a38'); } return L('M' + (x - 6 * k) + ' ' + (y - 12 * k) + 'h' + n * 17 * k + 'M' + (x - 6 * k) + ' ' + (y - 25 * k) + 'h' + n * 17 * k, '#7a5230', 5 * k) + s; }
  function token(a, x, y, r) { return E(x + 3, y + r * .95, r * .95, r * .3, SH) + tokenSvg(a, x, y, r, ' sm'); }   // the same disc as on the table

  // ---------- what must stay free: the road, the stops, the bosses, the signs
  function field(o) {
    var p = [o.start].concat(o.stops), pts = [], f = o.free;
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (var t = 0; t < 1; t += .06) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) + 3 * u * t * t * (c[k] - (d[k] - b[k]) / 6) + t * t * t * c[k]; })); } }
    var z = o.stops.map(function (s) { return [s[0] - f * 1.1, s[1] - f * 1.5, s[0] + f * 1.1, s[1] + f * 1.25]; }).concat(Object.keys(o.boss).map(function (i) { var b = o.boss[i]; return [b[0] - b[2] * .5, b[1] - b[2] * .95, b[0] + b[2] * .5, b[1] + 8]; }), o.signs.map(function (s) { return [s[0] - (o.wide ? 135 : 92), s[1] - 44, s[0] + (o.wide ? 135 : 92), s[1] + 6]; }), o.keep || []);
    return function (x0, y0, x1, y1) { return !pts.some(function (q) { return q[0] > x0 - o.pave && q[0] < x1 + o.pave && q[1] > y0 - o.pave && q[1] < y1 + o.pave; }) && !z.some(function (b) { return x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]; }); };
  }
  var MIXES = [['meadow', 'forest', 'meadow', 'river', 'forest', 'meadow'], ['forest', 'marsh', 'forest', 'marsh', 'forest', 'river'], ['meadow', 'river', 'forest', 'meadow', 'marsh', 'river'], ['peak', 'peak', 'forest', 'peak', 'peak', 'forest']];
  var DRY = ['#d8cba9', '#cfd2c2', '#d3caad', '#a8a29c'], FAM = ['fox', 'bear', 'fox', 'elk', 'bear', 'elk', 'salmon', 'hawk', 'fox', 'bear', 'bear', 'bear', 'elk', 'hawk', 'salmon', 'fox', 'elk', 'salmon', 'hawk', 'bear'];
  function won() { try { var P = GXC.progress().ch; return GXC.data().chapters.map(function (c) { return !!(P[c.id] && P[c.id].beaten && !P[c.id].passed); }); } catch (e) { return []; } }

  function tiles(o, done) {   // the ground: rows of land tiles, far to near; returns ground and the list of things on it
    var R = o.R, w = Math.sqrt(3) * R, rh = 1.5 * R * .78, base = '', out = [], fam = {}, free = field(o), k = R / 64;
    for (var j = 0, y = o.top; y < o.h + 500; j++, y += rh) for (var i = 0, x = o.x0 + (j % 2) * w / 2; x < o.x1; i++, x += w) {
      var near = 0, bd = 1e9; o.stops.forEach(function (s, n) { var d = (s[0] - x) * (s[0] - x) + (s[1] - y) * (s[1] - y) * 1.5; if (d < bd) { bd = d; near = n; } });
      var reg = Math.min(3, near / 5 | 0), far = Math.sqrt(bd), live = done[near] && (far < o.reach || done[19] && reg === 3) || Math.hypot(x - o.start[0], y - o.start[1]) < o.reach * .62, a = rnd(i, j), b = rnd(j + 9, i + 4), M = MIXES[reg], t = M[Math.floor(a * 6)], t2 = b < .42 ? M[Math.floor(b * 14)] : t;
      if (o.river(x, y) < R * .8) t = t2 = 'river';
      var col = function (q) { var c = q === 'river' ? '#8cc3e6' : TER_FLAT[q]; return live ? c : mix(c, DRY[reg], q === 'river' ? .45 : .74); }, c1 = col(t), c2 = col(t2);
      var clearTile = free(x - R * .5, y - R * .7, x + R * .5, y + R * .4), up = clearTile && t !== 'river' ? (t === 'peak' ? 12 : 5) * k * (rnd(i + 3, j) > .4 ? 1 : 0) : 0, y0 = y - up, q = .965, h = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(function (v) { return [x + v[0] * R * q, y0 + v[1] * R * q * .78]; });
      var side = 9 * k + up; base += P([h[5], h[0], h[1], [h[2][0], h[2][1] + side], [h[3][0], h[3][1] + side], [h[4][0], h[4][1] + side]], mix(live ? TER_BAND[t] : mix(TER_BAND[t], DRY[reg], .6), '#4a321c', .35)) + P(h, c1);
      if (t2 !== t) base += P([h[0], h[1], h[2], h[3]], c2) + L('M' + h[0].map(n1).join(' ') + 'L' + h[3].map(n1).join(' '), '#ffffff', 1.6 * k, ' opacity=".5"');
      base += L('M' + h[5].map(n1).join(' ') + 'L' + h[0].map(n1).join(' ') + 'L' + h[1].map(n1).join(' '), '#ffffff', 2 * k, ' opacity=".45"');
      var th = '', z = k * (.95 + rnd(i, j + 5) * .3);
      if (clearTile && done[near] && live && x > R * .8 && x < o.w - R * .8 && !fam[near] && far < o.reach * .95 && t !== 'peak') { fam[near] = 1; var an = FAM[near]; th = token(an, x - 15 * k, y0 - 12 * k, 17 * k) + token(an, x + 17 * k, y0 + 2 * k, 17 * k); }
      else if (t === 'river') th = free(x - 20 * k, y - 8 * k, x + 20 * k, y + 8 * k) ? wave(x - 6 * k, y - 8 * k, k, live) + wave(x + 9 * k, y + 9 * k, k, live) : '';
      else if (clearTile) th = t === 'forest' ? (reg === 0 || b > .5 ? tree(x - 17 * k, y0 + 2 * k, z, live) + pine(x + 17 * k, y0 + 12 * k, z, live) + pine(x + 8 * k, y0 - 16 * k, z * .85, live) : pine(x + 4 * k, y0 - 15 * k, z, live) + pine(x - 20 * k, y0 + 3 * k, z * 1.15, live) + pine(x + 20 * k, y0 + 14 * k, z, live)) : t === 'peak' ? peak(x, y0 + 16 * k, k * (.9 + b * .35), live, 1) : t === 'marsh' ? reeds(x - 12 * k, y0 + 4 * k, k, live) + E(x + 20 * k, y0 + 10 * k, 15 * k, 6 * k, live ? '#bfe3ee' : '#d5dad3') : live && b > .7 ? flowers(x, y0, 1.25 * k) : live || b > .35 ? wheat(x, y0 + 8 * k, k, live) : stump(x, y0 + 6 * k, k);
      else {   // beside the road: one small thing on the side that is free
        [[-26, -8], [26, 8], [0, -24], [-14, 22], [16, -18]].some(function (v) { var X = x + v[0] * k, Y = y + v[1] * k, tall = t === 'forest' || t === 'peak'; if (!free(X - 11 * k, Y - (tall ? 34 : 14) * k, X + 11 * k, Y + 4 * k)) return false; th = t === 'forest' ? (b > .5 ? pine : tree)(X, Y, .9 * k, live) : t === 'peak' ? peak(X, Y, .42 * k, live) : t === 'marsh' ? reeds(X, Y, .75 * k, live) : live ? flowers(X, Y, k) : wheat(X, Y, .6 * k, live); return true; });
      }
      if (th) out.push([y, th]);
    }
    return { base: '<rect x="' + o.x0 + '" y="' + o.top + '" width="' + (o.x1 - o.x0) + '" height="' + (o.h + 700 - o.top) + '" fill="#8d7a5c"/>' + base, out: out, free: free };
  }
  function cloud(x, y, k) { return E(x, y, 46 * k, 14 * k, '#fff', .9) + E(x - 18 * k, y - 9 * k, 20 * k, 14 * k, '#fff', .9) + E(x + 12 * k, y - 12 * k, 25 * k, 17 * k, '#fff', .9); }
  function ridge(x0, x1, y, amp, step, c, seed) { var a = [[x0, y + 400]], i = 0; for (var x = x0; x <= x1; x += step, i++) a.push([x, y - (i % 2 ? amp * (.55 + rnd(i, seed) * .45) : amp * .12 * rnd(i, seed))]); a.push([x1, y + 400]); return P(a, c); }
  function mist(o, done) {   // it lifts stop by stop
    var s = ''; for (var i = 5; i < 10; i++) if (!done[i]) { var q = o.stops[i], k = o.R / 64; s += E(q[0] + 30 * k, q[1] - 70 * k, 150 * k, 20 * k, '#fff', .5) + E(q[0] - 60 * k, q[1] + 58 * k, 170 * k, 22 * k, '#fff', .45) + E(q[0] + 90 * k, q[1] + 10 * k, 110 * k, 15 * k, '#fff', .4); } return s;
  }
  function build(o) {
    o.river = function (x, y) { var m = 1e9; for (var i = 0; i < o.flow.length - 1; i++) { var a = o.flow[i], b = o.flow[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); } return m; };
    o.under = function () { var d = won(), T = tiles(o, d); o.things(T.out, d); return o.sky(d) + T.base + T.out.sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }).join('') + mist(o, d); };
    o.over = function () { return ''; };
    return o;
  }

  // ================= laptop: 2048 x 1000, left to right =================
  var wide = build({
    wide: 1, w: 2048, h: 1000, R: 62, top: 236, x0: -760, x1: 2860, reach: 250, free: 46, pave: 26, bleed: '#d8cba9', start: [30, 960],
    stops: [[150, 850], [345, 800], [205, 655], [335, 520], [500, 420], [625, 560], [520, 715], [680, 850], [860, 760], [800, 590], [930, 440], [1100, 520], [1040, 700], [1190, 840], [1370, 740], [1330, 560], [1480, 430], [1620, 580], [1760, 730], [1880, 560]],
    signs: [[395, 965], [860, 965], [1290, 965], [1730, 920]],
    boss: { 4: [500, 345, 118], 9: [712, 600, 118], 14: [1472, 772, 122], 19: [1890, 480, 132] },
    keep: [[10, 640, 130, 790], [360, 395, 640, 440], [1660, 270, 1850, 470], [1520, 250, 1660, 470]],
    flow: [[1590, 300], [1590, 480], [1500, 640], [1260, 660], [1230, 740], [1010, 830], [960, 1100], [900, 1600]],
    sky: function (d) { var up = d[19]; return '<rect x="-760" y="-700" width="3620" height="1100" fill="#cfe6f0"/>' + E(330, 80, 42, 42, '#ffe7a0') + cloud(560, 70, 1.1) + cloud(1050, 110, .9) + cloud(-120, 100, 1.1) + cloud(1370, 55, .8) + ridge(-760, 1500, 250, 90, 95, '#b9d3d2', 3) + ridge(-760, 1700, 262, 58, 70, '#a5c6b9', 8) + P([[1230, 330], [1420, 170], [1490, 200], [1640, 20], [1720, 66], [1790, -30], [1900, 90], [1980, 60], [2160, 220], [2300, 160], [2860, 330]], up ? '#8d95ad' : '#97929a') + P([[1790, -30], [1900, 90], [1980, 60], [2160, 220], [2300, 160], [2860, 330], [1830, 330], [1850, 160]], up ? '#767f99' : '#858089') + P([[1735, 32], [1790, -30], [1850, 36], [1820, 28], [1792, 60], [1765, 34]], '#f7f7fb') + (up ? P([[1300, 330], [1450, 230], [1560, 250], [1760, 190], [1980, 215], [2160, 260], [2860, 330]], '#6fae62') : ''); },
    things: function (out, d) {
      out.push([770, cabin(70, 770, .95, '#b5773f', '#a83a2a', 1)]);
      out.push([466, cabin(1750, 450, 1, '#8b7a72', '#4d4752', 1)]);
      if (!d[4]) out.push([438, fence(395, 446, 1, 3) + fence(560, 446, 1, 4)]);
      out.push([300, S('M1562 238Q1590 226 1618 238V452Q1590 470 1562 452z', '#8cc3e6') + L('M1574 244V446M1590 242V452M1605 244V446', '#e4f2fb', 4) + E(1590, 456, 44, 13, '#e4f2fb')]);
    }
  });

  // ================= phone: 402 x 2700, bottom to top =================
  var TX = [140, 286, 310, 160, 100, 230, 316, 226, 92, 160, 300, 296, 128, 92, 240, 300, 150, 92, 236, 250], TY = [2520, 2410, 2275, 2160, 2025, 1895, 1765, 1640, 1515, 1375, 1245, 1110, 1010, 875, 770, 640, 540, 400, 300, 160];
  var tall = build({
    w: 402, h: 2700, R: 44, top: 74, x0: -240, x1: 660, reach: 175, free: 38, pave: 20, bleed: '#d8cba9', start: [60, 2640], stops: TX.map(function (x, i) { return [x, TY[i]]; }),
    signs: [[290, 2610], [100, 1890], [110, 1258], [96, 660]],
    boss: { 4: [262, 2062, 112], 9: [62, 1400, 112], 14: [130, 772, 112], 19: [330, 150, 118] },
    keep: [[0, 2380, 110, 2520], [20, 60, 170, 210], [0, 1960, 60, 2060], [150, 1940, 402, 1960]],
    flow: [[20, 330], [30, 460], [230, 470], [380, 700], [380, 880], [220, 960], [210, 1130], [20, 1180], [-200, 1200]],
    sky: function (d) { var up = d[19]; return '<rect x="-240" y="-600" width="900" height="900" fill="#cfe6f0"/>' + cloud(80, 24, .6) + cloud(330, 14, .5) + P([[-240, 110], [-60, 40], [40, 80], [170, 4], [210, 26], [250, -14], [330, 50], [420, 30], [660, 110]], up ? '#8d95ad' : '#97929a') + P([[222, 12], [250, -14], [280, 12], [262, 10], [250, 24], [238, 10]], '#f7f7fb') + '<rect x="-240" y="90" width="900" height="200" fill="' + (up ? '#6fae62' : '#a8a29c') + '"/>'; },
    things: function (out, d) {
      out.push([2500, cabin(56, 2498, .82, '#b5773f', '#a83a2a', 1)]);
      out.push([196, cabin(92, 196, .9, '#8b7a72', '#4d4752', 1)]);
      if (!d[4]) out.push([1958, fence(8, 1962, .8, 4) + fence(150, 1962, .8, 17)]);
      out.push([330, S('M4 236Q24 228 44 236V350Q24 362 4 350z', '#8cc3e6') + L('M13 240V346M24 238V350M35 240V346', '#e4f2fb', 3) + E(24, 352, 32, 9, '#e4f2fb')]);
    }
  });
  // ================= behind the acted scenes: a picture 100 high and W wide, the ground of land tiles, feet at about y 88 =================
  function floor(W, a, b, seed) {
    var R = 15, w = Math.sqrt(3) * R, s = '<rect x="-5" y="72" width="' + (W + 10) + '" height="40" fill="#8d7a5c"/>';
    for (var j = 0; j < 4; j++) for (var x = -w + (j % 2) * w / 2, i = 0; x < W + w; x += w, i++) { var y = 74 + j * R * .84, t = rnd(i + seed, j) > .55 ? b : a, h = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(function (v) { return [x + v[0] * R * .97, y + v[1] * R * .97 * .56]; }); s += P([h[5], h[0], h[1], [h[2][0], h[2][1] + 2.4], [h[3][0], h[3][1] + 2.4], [h[4][0], h[4][1] + 2.4]], mix(t, '#4a321c', .42)) + P(h, t) + L('M' + h[5].map(n1).join(' ') + 'L' + h[0].map(n1).join(' ') + 'L' + h[1].map(n1).join(' '), '#ffffff', .5, ' opacity=".45"'); }
    return s;
  }
  function row(W, n, f) { var s = ''; for (var i = 0; i < n; i++) s += f((i + .5) / n * W, i); return s; }
  function sky(W, c) { return '<rect x="-5" y="-5" width="' + (W + 10) + '" height="110" fill="' + c + '"/>'; }
  var BACK = {
    valley: function (W) { return sky(W, '#cfe6f0') + E(W * .78, 17, 8, 8, '#ffe7a0') + cloud(W * .3, 15, .28) + cloud(W * .6, 24, .2) + ridge(-10, W + 20, 60, 26, 12, '#b9d3d2', 3) + ridge(-10, W + 20, 66, 15, 9, '#9cc3a5', 8) + floor(W, '#f0dc97', '#a9cf8c', 2) + cabin(W * .2, 73, .5, '#b5773f', '#a83a2a', 1) + row(W, Math.round(W / 26), function (x, i) { return x > W * .32 ? (i % 2 ? tree : pine)(x, 72 + i % 3, .72, 1) : ''; }) + row(W, Math.round(W / 24), function (x, i) { return flowers(x, 95 + i % 2 * 2, .28); }); },
    mist: function (W) { var n = Math.max(5, Math.round(W / 16)); return sky(W, '#c9dbd6') + ridge(-10, W + 20, 60, 34, 14, '#b5cdc6', 5) + row(W, n, function (x, i) { return '<g opacity=".45">' + pine(x + 4, 64, 1.05, 1) + '</g>'; }) + E(W * .3, 52, W * .42, 6, '#fff', .55) + floor(W, '#86bd8f', '#9fd3c9', 4) + row(W, n - 1, function (x, i) { return i % 3 === 1 ? reeds(x, 75, .7, 1) : pine(x, 73 + i % 2 * 2, 1 + i % 3 * .14, 1); }) + E(W * .7, 66, W * .4, 4.5, '#fff', .6) + E(W * .2, 73, W * .3, 3.4, '#fff', .55); },
    river: function (W) { return sky(W, '#d5e9f2') + cloud(W * .22, 18, .26) + cloud(W * .8, 13, .3) + ridge(-10, W + 20, 60, 22, 13, '#a9c3c9', 6) + ridge(-10, W + 20, 66, 10, 9, '#8fbf95', 2) + '<rect x="-5" y="62" width="' + (W + 10) + '" height="14" fill="#8cc3e6"/>' + row(W, Math.round(W / 14), function (x, i) { return wave(x, 66 + i % 2 * 4, .24, 1); }) + floor(W, '#a9cf8c', '#f0dc97', 7) + row(W, Math.round(W / 22), function (x, i) { return i % 3 === 0 ? tree(x, 73, .8, 1) : i % 3 === 1 ? reeds(x, 74, .55, 1) : ''; }); },
    ash: function (W) { return sky(W, '#cdbfbb') + E(W * .24, 20, 7, 7, '#f1d3a4') + peak(W * .62, 73, .98, 0) + peak(W * .9, 74, .7, 0) + ridge(-10, W + 20, 68, 15, 11, '#9a9298', 4) + floor(W, '#b5b0ae', '#a39c9c', 3) + row(W, Math.round(W / 17), function (x, i) { return (i % 2 ? tree : pine)(x, 73 + i % 2 * 2, .95 + i % 3 * .1, 0); }) + row(W, 3, function (x, i) { return stump(x + 6, 96, .3); }); },
    summit: function (W) {   // the end: down there lies the green line of twenty valleys
      var dots = ''; for (var i = 0; i < 20; i++) { var t = i / 19, x = W * (.62 - .28 * Math.sin(t * 5.4) * (.35 + t * .5) - t * .12), y = 43 + t * 27; dots += P([[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(function (v) { return [x + v[0] * (3 + t * 4.4), y + v[1] * (1.4 + t * 2.1)]; }), [TER_FLAT.forest, TER_FLAT.meadow, TER_FLAT.river, '#a9cf8c'][i % 4], ' stroke="#4f8f4a" stroke-width=".5"'); }
      return sky(W, '#cfe6f0') + E(W * .2, 15, 7, 7, '#ffe7a0') + cloud(W * .5, 14, .26) + cloud(W * .9, 27, .22) + ridge(-10, W + 20, 44, 12, 12, '#b9d3d2', 3) + '<rect x="-5" y="40" width="' + (W + 10) + '" height="40" fill="#cdd0a8"/>' + ridge(-10, W + 20, 46, 5, 9, '#bcc79c', 9) + dots + floor(W, '#86bd8f', '#c3c6d3', 5) + cabin(W * .86, 74, .56, '#8b7a72', '#4d4752', 1) + tree(W * .06, 75, .8, 1) + row(W, Math.round(W / 24), function (x, i) { return flowers(x, 95 + i % 2 * 2, .28); }); }
  };
  return { wide: wide, tall: tall, back: function (name, W) { return (BACK[name] || BACK.valley)(W); } };
})();

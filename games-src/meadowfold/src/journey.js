// Meadowfold journey: the valley map, the card before a stop, the strip in play, the result after it, rewards on the table and the album.
// Stops and goals live in journey-data.js; the game itself is the normal game (newGame) with that stop's settings. Notes: JOURNEY.md.
var JY = (function () {
  var S = JOURNEY.STOPS, R = JOURNEY.REGIONS, N = S.length, KEY = 'mf_journey', pop = -1;
  // ---------- progress, written twice: if one copy is damaged the other one is used ----------
  function good(d) { return d && d.v === 1 && d.best && typeof d.best === 'object'; }
  function read(k) { try { var d = JSON.parse(localStorage.getItem(k)); return good(d) ? d : null; } catch (e) { return null; } }
  var P = Object.assign({ v: 1, best: {}, lost: {}, album: {}, use: {} }, read(KEY) || read(KEY + '_b') || {});
  function keep() { try { var t = JSON.stringify(P); localStorage.setItem(KEY + '_b', t); localStorage.setItem(KEY, t); } catch (e) { } }
  function flowers(i) { return (P.best[S[i].id] || {}).f || 0; }
  function passed(i) { return !flowers(i) && !!(P.pass || {})[S[i].id]; }   // left behind after two losses; it can still be won later
  function open(i) { return i === 0 || flowers(i - 1) > 0 || passed(i - 1) || flowers(i) > 0; }
  function next() { for (var i = 0; i < N; i++) if (!flowers(i) && !passed(i)) return i; return -1; }
  var LEVEL = ['Easy', 'Medium', 'Hard']; function level() { return P.level == null ? 1 : P.level; }
  function where() { var i = next(); return i < 0 ? 'all ' + N + ' stops done' : 'stop ' + (i + 1) + ' of ' + N; }
  function saved() { try { return JSON.parse(localStorage.getItem('mf_save_j')); } catch (e) { return null; } }

  // ---------- rewards: things you see on the table ----------
  var BOARDS = { green: { name: 'Meadow green', c: ['#86ab54', '#4f6b2c'] }, birch: { name: 'Birch wood', c: ['#e2c793', '#94703c'] }, river: { name: 'River blue', c: ['#6ba3c2', '#2d5c78'] }, slate: { name: 'Slate stone', c: ['#8a93a0', '#48515e'] }, gold: { name: 'Golden oak', c: ['#d6a13a', '#85570f'] } };
  var BACKS = { plain: { name: 'Plain green', c: ['#5f7f3a', '#dfe9c4'] }, clover: { name: 'Clover', c: ['#2f6b4a', '#bfe3bd'] }, feather: { name: 'Feather', c: ['#2d5c78', '#cfe6f0'] }, moon: { name: 'Moon', c: ['#3a3f63', '#f4e7b0'] }, dawn: { name: 'Sunrise', c: ['#a8482f', '#ffe0a3'] } };
  var KIND = { tok: ['Tokens', ART.SETS, 'paint'], board: ['Board', BOARDS, 'green'], back: ['Card backs', BACKS, 'plain'] };
  var FROM = {}; S.forEach(function (s, i) { [s.reward, s.reward2].forEach(function (r) { if (r) FROM[r] = i; }); });
  function owned(r) { return FROM[r] == null || flowers(FROM[r]) > 0; }
  function using(k) { var v = P.use[k]; return v && KIND[k][1][v] && owned(k + ':' + v) ? v : KIND[k][2]; }
  function dress() {   // put the chosen things on the table; the starting set leaves every colour as it was
    ART.setSkin(using('tok')); var st = document.documentElement.style, b = BOARDS[using('board')].c;
    if (using('board') === 'green') { st.removeProperty('--bplate'); st.removeProperty('--bedge'); } else { st.setProperty('--bplate', b[0]); st.setProperty('--bedge', b[1]); }
  }
  function wear(r) { var q = r.split(':'); P.use[q[0]] = q[1]; keep(); dress(); if (G) render(); }
  function rname(r) { var q = r.split(':'); return KIND[q[0]][1][q[1]].name + { tok: ' tokens', board: ' board', back: ' card back' }[q[0]]; }
  function backArt(k, x, y, w, h) {   // a face-down animal card
    var b = BACKS[k], cx = x + w / 2, cy = y + h / 2, u = w / 10, I = b.c[1], m = '';
    if (k === 'plain') m = '<path d="M' + (cx - 3 * u) + ',' + (cy + 2 * u) + ' l' + 2.2 * u + ',' + -4 * u + ' l' + 1.3 * u + ',' + 2 * u + ' l' + u + ',' + -1.3 * u + ' l' + 1.6 * u + ',' + 3.3 * u + 'z" fill="' + I + '"/>';
    if (k === 'clover') m = [0, 120, 240].map(function (a) { return '<path transform="rotate(' + a + ' ' + cx + ' ' + cy + ')" d="M' + cx + ',' + cy + ' c' + -3.4 * u + ',' + -1.4 * u + ' ' + -2 * u + ',' + -4.6 * u + ' 0,' + -2.9 * u + ' c' + 2 * u + ',' + -1.7 * u + ' ' + 3.4 * u + ',' + 1.5 * u + ' 0,' + 2.9 * u + 'z" fill="' + I + '"/>'; }).join('');
    if (k === 'feather') m = '<g transform="rotate(32 ' + cx + ' ' + cy + ')"><path d="M' + cx + ',' + (cy - 4 * u) + ' c' + 2.6 * u + ',' + 2 * u + ' ' + 2 * u + ',' + 5 * u + ' 0,' + 6 * u + ' c' + -2 * u + ',' + -u + ' ' + -2.6 * u + ',' + -4 * u + ' 0,' + -6 * u + 'z" fill="' + I + '"/><path d="M' + cx + ',' + (cy - 2.4 * u) + ' V' + (cy + 4 * u) + '" stroke="' + b.c[0] + '" stroke-width="' + u * .5 + '"/><path d="M' + cx + ',' + (cy + 2 * u) + ' V' + (cy + 4 * u) + '" stroke="' + I + '" stroke-width="' + u * .5 + '"/></g>';
    if (k === 'moon') m = '<path d="M' + (cx + u) + ',' + (cy - 3 * u) + ' a' + 3 * u + ',' + 3 * u + ' 0 1 0 ' + 2 * u + ',' + 4.2 * u + ' a' + 2.6 * u + ',' + 2.6 * u + ' 0 0 1 ' + -2 * u + ',' + -4.2 * u + 'z" fill="' + I + '"/><circle cx="' + (cx + 2.3 * u) + '" cy="' + (cy - 1.7 * u) + '" r="' + u * .5 + '" fill="' + I + '"/>';
    if (k === 'dawn') m = '<path d="M' + (cx - 2.4 * u) + ',' + (cy + u) + ' a' + 2.4 * u + ',' + 2.4 * u + ' 0 0 1 ' + 4.8 * u + ',0z" fill="' + I + '"/><path d="M' + (cx - 3.4 * u) + ',' + (cy + 2 * u) + ' h' + 6.8 * u + ' M' + cx + ',' + (cy - 2.2 * u) + ' v' + -1.3 * u + ' M' + (cx - 2.5 * u) + ',' + (cy - 1.2 * u) + ' l' + -u + ',' + -u + ' M' + (cx + 2.5 * u) + ',' + (cy - 1.2 * u) + ' l' + u + ',' + -u + '" stroke="' + I + '" stroke-width="' + u * .55 + '" stroke-linecap="round" fill="none"/>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + u + '" fill="#fffaf0"/><rect x="' + (x + u * .6) + '" y="' + (y + u * .6) + '" width="' + (w - u * 1.2) + '" height="' + (h - u * 1.2) + '" rx="' + u * .7 + '" fill="' + b.c[0] + '"/>' + m;
  }
  function backSVG(k) { return '<svg viewBox="0 0 60 80" aria-hidden="true">' + backArt(k, 1, 1, 58, 78) + '</svg>'; }
  function sample(r) {   // a reward drawn as the thing itself
    var q = r.split(':'), k = q[0], v = q[1], h;
    if (k === 'back') return backSVG(v);
    var was = using('tok'); if (k === 'tok') ART.setSkin(v);
    var b = BOARDS[k === 'board' ? v : using('board')].c, c = [[34, 40], [82, 40], [58, 40]];
    h = '<svg viewBox="0 0 116 80" aria-hidden="true">';
    if (k === 'tok') h += ART.token('water', 24, 24, 17) + ART.token('leaf', 62, 24, 17) + ART.token('field', 98, 24, 15) + ART.token('mount', 24, 60, 15) + ART.token('build', 62, 60, 15) + ART.token('trunk', 98, 60, 15);
    else [[34, 26], [82, 26], [58, 40]].forEach(function (p) { h += '<polygon points="' + ART.hexPts(p[0], p[1] + 5, 27) + '" fill="' + b[1] + '"/>'; }), [[34, 26], [82, 26], [58, 40]].forEach(function (p) { h += '<polygon points="' + ART.hexPts(p[0], p[1], 27) + '" fill="' + b[0] + '"/>'; }), [[34, 26], [82, 26], [58, 40]].forEach(function (p) { h += '<polygon points="' + ART.hexPts(p[0], p[1], 13) + '" fill="#e9efcf"/>'; });
    ART.setSkin(was); return h + '</svg>';
  }

  // ---------- small pictures ----------
  function flower(x, y, r, on) { var h = ''; for (var i = 0; i < 5; i++) { var a = Math.PI * (2 * i / 5 - .5); h += '<circle cx="' + (x + Math.cos(a) * r * .56).toFixed(1) + '" cy="' + (y + Math.sin(a) * r * .56).toFixed(1) + '" r="' + (r * .44).toFixed(1) + '"/>'; } return '<g class="fl' + (on ? ' on' : '') + '">' + h + '<circle class="fc" cx="' + x + '" cy="' + y + '" r="' + (r * .34).toFixed(1) + '"/></g>'; }
  function flowerRow(n) { return '<svg class="flr" viewBox="0 0 96 30" role="img" aria-label="' + n + ' of 3 flowers">' + [0, 1, 2].map(function (i) { return flower(16 + i * 32, 15, 14, i < n); }).join('') + '</svg>'; }
  function block(an, id) { return '<svg viewBox="0 0 48 52" aria-hidden="true">' + ART.defs(id) + ART.cube(an, 24, 26, 40, null, id) + '</svg>'; }
  function pips(n) { return '<span class="pips" role="img" aria-label="Strength ' + n + ' of 5">' + [1, 2, 3, 4, 5].map(function (i) { return '<i' + (i <= n ? ' class="on"' : '') + '></i>'; }).join('') + '</span>'; }
  function face(s) { return s.rivals.length ? s.rivals[0].an : 'owl'; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function goalText(s, need) {
    var n = need && need.n, names = list(s.rivals.map(function (r) { return r.name; })), win = s.win !== false;
    if (!need) return 'Have more points than ' + names + '.';
    if (need.k === 'margin') return n > 1 ? 'Beat ' + names + ' by ' + n + ' points or more.' : 'Beat ' + names + '.';
    var t = { river: 'one river ' + n + ' long', cubes: n + ' animals settled', tall: n + ' mountain' + (n > 1 ? 's' : '') + ' 3 high', all: 'points from ' + (n === 6 ? 'all 5 landscapes and animals' : n + ' of these 6: the 5 landscapes and animals'), islands: n + ' islands', points: n + ' points' }[need.k];
    return win ? 'Beat ' + names + ', and have ' + t + '.' : need.k === 'points' ? 'Reach ' + t + '.' : 'Finish with ' + t + '.';
  }

  // ---------- the map: one valley that climbs in three steps, meadow, hills, forest. Two drawings: wide for a laptop, tall for phones ----------
  function wideMap() { return innerWidth >= 900 && innerWidth > innerHeight; }
  var WIDE = [[110, 716], [290, 684], [466, 712], [640, 676], [812, 708], [1030, 690], [1200, 722], [1376, 694], [1498, 604], [1382, 508], [1196, 478], [1022, 506], [850, 470], [676, 498], [498, 462], [308, 436], [186, 330], [340, 258], [520, 296], [702, 262]];
  var TALLX = [96, 196, 296, 286, 176, 96, 170, 280, 300, 196, 96, 130, 246, 312, 214, 104, 122, 236, 304, 200];
  function layout() {
    if (wideMap()) return { w: 1, W: 1600, H: 836, p: WIDE };
    var H = 20 * 108 + 330; return { w: 0, W: 402, H: H, p: TALLX.map(function (x, i) { return [x, H - 128 - i * 108]; }) };
  }
  function curve(p, i) {   // a smooth piece of path between stop i and i + 1
    var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], t = .2;
    return [b, [b[0] + (c[0] - a[0]) * t, b[1] + (c[1] - a[1]) * t], [c[0] - (d[0] - b[0]) * t, c[1] - (d[1] - b[1]) * t], c];
  }
  function curveD(p, i) { var c = curve(p, i).map(function (q) { return q.map(Math.round).join(','); }); return 'M' + c[0] + ' C' + c[1] + ' ' + c[2] + ' ' + c[3]; }
  function roadPoints(L) { var out = []; for (var i = 0; i < N - 1; i++) { var c = curve(L.p, i); for (var k = 0; k < 12; k++) { var t = k / 12, u = 1 - t; out.push([0, 1].map(function (z) { return u * u * u * c[0][z] + 3 * u * u * t * c[1][z] + 3 * u * t * t * c[2][z] + t * t * t * c[3][z]; })); } } return out.concat([L.p[N - 1]]); }
  function river(d, w) { return '<path d="' + d + '" fill="none" stroke="#2f7db5" stroke-width="' + (w + 8) + '"/><path d="' + d + '" fill="none" stroke="#5ea6d3" stroke-width="' + w + '"/><path d="' + d + '" fill="none" stroke="#b9def0" stroke-width="3" stroke-dasharray="22 46" stroke-linecap="round"/>'; }
  function step(d, land, edge, lip) { return '<path d="' + d + '" transform="translate(0,-9)" fill="' + lip + '"/><path d="' + d + '" fill="' + land + '"/><path d="' + d.split(' V')[0] + '" fill="none" stroke="' + edge + '" stroke-width="5" opacity=".5"/>'; }
  var M = MJ.P;
  // big things with a fixed place: [kind, x, y, size, half width that stays free around it, height, colours]
  var FIX = {
    wide: [['peak', 1010, 372, .95], ['peak', 1180, 356, 1.15], ['peak', 1330, 372, .85], ['peak', 1476, 366, .7], ['hall', 884, 318, .84], ['dam', 1392, 536, .72], ['barn', 800, 632, .72], ['field', 676, 602, .72], ['field', 560, 626, .8], ['field', 672, 760, .8], ['pond', 440, 640, .8], ['fire', 1112, 440, .7], ['pass', 470, 420, .62], ['pond', 520, 226, .66]],
    tall: function (p) { var a = function (i, dx, dy) { return [p[i][0] + dx, p[i][1] + dy]; }, f = function (k, q, s, c) { return [k, q[0], q[1], s, c]; }; return [f('pond', a(2, -150, 4), .62), f('barn', a(4, 130, 0), .62), f('field', a(4, -120, 14), .6), f('field', a(4, -120, -22), .5), f('field', a(3, -190, -20), .55), f('dam', a(9, 0, 20), .95), f('fire', a(10, 84, 2), .62), f('peak', a(12, -168, -6), .62), f('peak', a(13, -220, -50), .78), f('pass', a(14, 0, -56), .72), f('pond', a(18, -180, 10), .62), f('hall', a(19, 0, -58), .66)]; }
  };
  var FILL = [[['tree', '#6aa852'], ['bush'], ['flowers'], ['tree', '#5e9a4c'], ['flowers'], ['bush', '#8abb62']], [['tree', '#5b936a'], ['reeds'], ['bush', '#6fa36a'], ['flowers'], ['pine', '#4f8f62']], [['rock'], ['pine', '#5a8a5c'], ['flowers'], ['bush', '#a3a26c'], ['pine', '#5a8a5c']], [['pine'], ['tree', '#4b8a50'], ['pine', '#356b45'], ['pine', '#4b8a58'], ['bush', '#5f9350']]];
  var WIDTH = { tree: 30, pine: 28, bush: 28, rock: 32, flowers: 16, reeds: 13, peak: 80, hall: 92, dam: 0, barn: 60, field: 66, pond: 72, fire: 22, pass: 0 }, TALL = { tree: 80, pine: 94, bush: 26, rock: 34, flowers: 12, reeds: 44, peak: 120, hall: 214, barn: 90, field: 34, pond: 12, fire: 44 };
  function piece(q) { return M[q[0]](Math.round(q[1]), Math.round(q[2]), q[3], q[4]); }
  function land(L) {
    var h = '', p = L.p, road = roadPoints(L), sg = [0, 1, 2, 3].map(function (g) { return signBox(L, g); }), rnd = 7, all, X0, X1, Y0, Y1, zone, n;
    var R01 = function () { rnd = rnd * 16807 % 2147483647; return rnd / 2147483647; };
    if (L.w) {
      X0 = -330; X1 = 1930; Y0 = 214; Y1 = 960;
      h += '<rect x="-900" y="-900" width="3400" height="2700" fill="#d9ecf5"/><circle cx="1470" cy="104" r="48" fill="#f8dc7a"/>' + M.cloud(300, 92, 1.1) + M.cloud(1130, 120, .8) + M.cloud(1270, 78, 1.2) +
        '<path d="M-900,240 C-300,120 60,190 320,150 S 700,190 900,214 S 1240,130 1480,190 S 2000,150 2500,220 V1800 H-900Z" fill="#bcd6c0"/>';
      h += step('M-900,236 C-300,190 120,214 420,176 S 800,214 980,300 S 1400,350 2500,290 V1800 H-900Z', LAND[3][0], LAND[3][1], LAND[3][2]);
      h += step('M-900,560 C-200,520 80,520 250,500 S 420,412 560,404 S 900,372 1240,378 S 1700,360 2500,350 V1800 H-900Z', LAND[2][0], LAND[2][1], LAND[2][2]);
      h += '<ellipse cx="1500" cy="452" rx="150" ry="40" fill="#2f7db5"/><ellipse cx="1500" cy="449" rx="145" ry="36" fill="#5ea6d3"/><path d="M1410 440h40M1500 462h56M1540 436h34" stroke="#b9def0" stroke-width="3" stroke-linecap="round"/>';
      h += step('M-900,590 C-200,560 300,576 620,556 S 1080,586 1240,566 S 1480,520 1700,512 S 2100,500 2500,500 V1800 H-900Z', LAND[0][0], LAND[0][1], LAND[0][2]);
      h += '<path d="M1330,562 C1200,590 1010,560 980,640 S 900,780 930,900 V1800 H2500 V500 C2100,500 1800,506 1700,512 S 1480,520 1330,562Z" fill="' + LAND[1][0] + '"/>';
      h += river('M1392,520 C1390,580 1330,600 1220,604 S 960,590 924,690 S 880,800 900,1000', 38);
      zone = function (x, y) { return y < 176 + Math.max(0, x - 420) * .2 ? -1 : x > 940 && y < 400 ? -1 : y > 580 - (x > 1240 ? (x - 1240) * .13 : 0) ? (Math.abs(x - 1220) < 230 && y < 632 && y > 570 ? -1 : x < 850 ? 0 : x > 970 ? 1 : -1) : y > 545 && x < 300 ? -1 : y > (x < 250 ? 512 : x < 560 ? 512 - (x - 250) * .3 : 420) && y < 552 && x > 150 ? (Math.abs(x - 1500) < 200 && y < 552 ? -1 : 2) : x < 900 && y < (x < 250 ? 490 : 480 - (x - 250) * .26) ? 3 : -1; };
      all = FIX.wide.slice(); n = 1500;
    } else {
      var H = L.H, edge = [H + 60]; for (var i = 1; i < 4; i++) edge[i] = (p[i * 5 - 1][1] + p[i * 5][1]) / 2 - (i === 2 ? 6 : 0); edge[4] = 122;
      X0 = -10; X1 = 412; Y0 = 150; Y1 = H + 10;
      h += '<rect x="-60" y="-800" width="522" height="' + (H + 1400) + '" fill="#d9ecf5"/><circle cx="336" cy="44" r="25" fill="#f8dc7a"/>' + M.cloud(92, 52, .7) + '<path d="M-60,120 C60,40 110,90 170,60 S 300,100 462,70 V300 H-60Z" fill="#bcd6c0"/>';
      for (i = 3; i >= 0; i--) { var y0 = edge[i + 1]; h += step('M-60,' + (y0 + 14) + ' C70,' + (y0 - 26) + ' 130,' + (y0 + 30) + ' 205,' + y0 + ' S 330,' + (y0 - 24) + ' 462,' + (y0 + 12) + ' V' + (H + 600) + ' H-60Z', LAND[i][0], LAND[i][1], LAND[i][2]); }
      var ry = edge[1], d9 = p[9]; h += river('M-60,' + (ry - 12) + ' C80,' + (ry + 34) + ' 150,' + (ry - 26) + ' 240,' + (ry + 6) + ' S 350,' + (ry + 40) + ' 470,' + (ry - 4), 24);
      h += '<path d="M-60,' + (d9[1] - 50) + ' C60,' + (d9[1] - 66) + ' 330,' + (d9[1] - 62) + ' 462,' + (d9[1] - 48) + ' V' + (d9[1] + 2) + ' C330,' + (d9[1] - 6) + ' 60,' + (d9[1] - 6) + ' -60,' + (d9[1] + 4) + 'Z" fill="#5ea6d3" stroke="#2f7db5" stroke-width="5"/><path d="M40 ' + (d9[1] - 34) + 'h34M96 ' + (d9[1] - 20) + 'h26M300 ' + (d9[1] - 38) + 'h40M330 ' + (d9[1] - 18) + 'h24" stroke="#b9def0" stroke-width="3" stroke-linecap="round"/>' + river('M196,' + (d9[1] + 14) + ' C200,' + (d9[1] + 40) + ' 70,' + (d9[1] + 50) + ' 40,' + (d9[1] + 90) + ' S -10,' + (d9[1] + 160) + ' -60,' + (d9[1] + 170), 16);
      zone = function (x, y) { if (Math.abs(y - ry) < 44 || y > d9[1] - 64 && y < d9[1] + 26 || x < 200 && y > d9[1] && y < d9[1] + 186) return -1; for (var g = 0; g < 4; g++) if (y > edge[g + 1] + 40 && y < edge[g] - 8) return g; return -1; };
      all = FIX.tall(p); n = 900;
    }
    // the rest of the scenery: thrown on the land, kept only where it covers no road, stop, sign, neighbour or water
    var free = function (k, x, y, s, own) {
      var w = WIDTH[k] * s, t = TALL[k] * s;
      return road.every(function (q) { return Math.abs(q[0] - x) > w + 17 || q[1] < y - t - 12 || q[1] > y + 20; }) && p.every(function (q, j) { var z = side(L, j); return (Math.abs(q[0] - x) > w + 40 || q[1] < y - t - 40 || q[1] > y + 62) && (Math.abs(q[0] + z[0] - x) > w + 34 || q[1] < y - t - 4 || q[1] > y + 70) && (Math.abs(q[0] + z[1] - x) > w + 24 || q[1] < y - t - 4 || q[1] > y + 70); }) &&
        sg.every(function (g) { return x + w < g.x - 6 || x - w > g.x + g.w + 6 || y < g.top - 4 || y - t > g.bot + 4; }) && all.every(function (q) { var v = WIDTH[q[0]] * q[3]; return Math.abs(q[1] - x) > (w + v) * .82 || Math.abs(q[2] - y) > (own ? 26 : 22) + (q[2] > y ? TALL[q[0]] || 20 : t) * .32 * (TALL[q[0]] > 100 ? 1.6 : 1); });
    };
    while (n--) { var x = X0 + R01() * (X1 - X0), y = Y0 + R01() * (Y1 - Y0), z = zone(x, y); if (z < 0) { R01(); R01(); continue; } var F = FILL[z], k = F[Math.floor(R01() * F.length)], s = (L.w ? .62 : .56) + R01() * .3; if (free(k[0], x, y, s)) all.push([k[0], x, y, s, k[1]]); }
    all.sort(function (a, b) { return a[2] - b[2]; }); return { under: h, pieces: all.filter(function (q) { return q[0] !== 'dam' && q[0] !== 'pass'; }).map(piece).join(''), gates: all.filter(function (q) { return q[0] === 'dam'; }).map(piece).join(''), over: all.filter(function (q) { return q[0] === 'pass'; }).map(piece).join('') };
  }
  var LAND = [['#bcd98a', '#8fb35c', '#d6eaa9'], ['#a6cf9a', '#6fa36a', '#c4e3b4'], ['#c9c0a2', '#968c6d', '#ddd6bd'], ['#86b077', '#527d49', '#a3c891']];   // land, its cut edge, the lit lip
  function signBox(L, i) {   // the box a region sign covers on the map (the panel and its post); flags and trees keep off it
    var f = L.w ? 24 : 18, t = R[i].name, w = t.length * f * .56 + 28, q = L.w ? [[60, 786], [1080, 786], [1090, 540], [20, 238]][i] : [L.p[i * 5][0] < 201 ? 392 - w : 10, L.p[i * 5][1] + (i ? -52 : 56)];
    return { x: q[0], y: q[1], w: w, f: f, t: t, top: q[1] - 6, bot: q[1] + 10 + f * 1.5 };
  }
  function sign(L, i) {   // a wooden signpost at the start of a region
    var b = signBox(L, i), x = b.x, y = b.y, t = b.t, f = b.f, w = b.w;
    return '<g class="sign"><rect x="' + (x + w / 2 - 4) + '" y="' + (y + 10) + '" width="8" height="' + (f * 1.5) + '" fill="#5a371c"/><rect x="' + x + '" y="' + (y - 3) + '" width="' + w + '" height="' + f * 1.65 + '" rx="6" fill="#5a371c"/><rect x="' + x + '" y="' + (y - 6) + '" width="' + w + '" height="' + f * 1.65 + '" rx="6" fill="#8d5a2d"/><text x="' + (x + w / 2) + '" y="' + (y - 6 + f * 1.17) + '" font-size="' + f + '">' + t + '</text></g>';
  }
  // what stands beside a stop: on one side a figure (who lives there, or you), on the other the home that your win put there
  var LIVES = { 0: 'pip', 4: 'barley', 5: 'hazel', 9: 'brook', 10: 'flint', 14: 'tor', 15: 'juno', 19: 'elda' }, STAY = { barley: 1, brook: 1, tor: 1, elda: 1 };
  var HOME = ['burrow', ['house', '#c8693f'], 'stump', 'burrow', 0, ['house', '#3f6f9c'], 'stump', ['house', '#b5452c'], 'burrow', 'lodge', ['house', '#6a7a8c'], ['house', '#7a4a86'], 'stump', ['house', '#3f7a4c'], ['burrow', '#a3a26c'], 'stump', ['house', '#3f7a4c'], 'burrow', ['house', '#3f6f9c'], 0];
  function side(L, i) { var d = L.w ? 58 : 56, right = L.w ? i !== 9 : L.p[i][0] < 201; return right ? [d, -d] : [-d, d]; }   // [home, figure]: the home stands where there is more room
  function footY(L, x, y) { if (!L.w) return y + 14; var b = L.road.reduce(function (a, q) { return Math.abs(q[0] - x) + Math.abs(q[1] - y) * .6 < Math.abs(a[0] - x) + Math.abs(a[1] - y) * .6 ? q : a; }); return Math.min(y + 14, b[1] - 13); }   // behind the road, not on it
  function person(k, x, y, h, flip) { var s = h / 190 * (MJ.who[k].size * .6 + .4), v = 'translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s).toFixed(3) + ' ' + s.toFixed(3) + ') translate(-65 -188)'; return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (h * .24).toFixed(1) + '" ry="' + (h * .06).toFixed(1) + '" fill="rgba(40,50,20,.25)"/><g transform="' + v + '">' + MJ.puppet(k) + '</g>'; }
  function stopArt(L, i) {
    var s = S[i], q = L.p[i], x = q[0], y = q[1], f = flowers(i), nx = i === next(), past = f || passed(i), r = (L.w ? 27 : 25) * (s.boss ? 1.14 : 1), h = '', z = side(L, i), H = L.w ? 74 : 66, g = y + 20, gh = footY(L, x + z[0], y), gf = footY(L, x + z[1], y), who = LIVES[i], hm = [].concat(HOME[i]);
    h += '<g class="stop' + (f ? ' done' : nx ? ' next' : past ? ' done left' : ' far') + (s.boss ? ' boss' : '') + (i === pop ? ' pop' : '') + '" data-stop="' + i + '" role="button" tabindex="0" aria-label="Stop ' + (i + 1) + ': ' + esc(s.name) + (f ? ', done, ' + f + ' of 3 flowers' : nx ? ', next' : past ? ', left behind' : ', locked') + '">';
    if (f && hm[0]) h += '<g class="home">' + M[hm[0]](x + z[0], gh, L.w ? .92 : .8, hm[1]) + '</g>';
    if (f && i === 19) h += '<g class="home">' + M.teapot(x + z[0], gh, L.w ? 1 : .8) + '</g>';
    if (who && !nx && (STAY[who] || !past)) h += person(who, x + z[1] * (s.boss ? 1.08 : 1), gf + 4, H, z[1] > 0);
    h += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (r + 9) + '" ry="' + (r + 4) + '" fill="transparent"/>';
    if (nx) { var fx = x + z[1] * (L.w ? 1.8 : 1.3); h += '<rect x="' + Math.min(fx, x) + '" y="' + (y - H * .7) + '" width="' + Math.abs(fx - x) + '" height="' + (H * .7 + 24) + '" fill="transparent"/>'; }   // you and Pip beside it are part of the button
    if (nx) h += '<ellipse class="halo" cx="' + x + '" cy="' + y + '" rx="' + (r + 7) + '" ry="' + (r * .84 + 7) + '"/>';
    var c = nx ? ['#6e2417', '#a83c28', '#fff'] : f ? ['#8f7748', '#fffaf0', '#33291c'] : ['#7b5a34', '#e2c793', '#4a2f14'];   // a flat stone on the road with the number
    h += '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="' + r + '" ry="' + r * .84 + '" fill="' + c[0] + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * .84 + '" fill="' + c[1] + '"/>';
    if (s.boss) h += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r * .87 + '" ry="' + r * .7 + '" fill="none" stroke="' + (nx ? '#ffe3b3' : '#b5452c') + '" stroke-width="3"/>';
    h += '<text class="sn" x="' + x + '" y="' + (y + r * .33) + '" font-size="' + (r * .96).toFixed(1) + '" fill="' + c[2] + '">' + (i + 1) + '</text>';
    if (f) h += [0, 1, 2].map(function (k) { return flower(x + (k - 1) * r * .74, y + r * (k === 1 ? 1.1 : .98), r * .36, k < f); }).join('');
    if (nx) h += person('you', x + z[1] * (L.w ? 1.1 : 1.3), L.w ? g : y + 8, H * 1.12, z[1] > 0) + (i > 0 && i < 17 ? person('pip', x + z[1] * (L.w ? 1.8 : .84), y + (L.w ? 34 : 36), H, z[1] > 0) : '');
    return h + '</g>';
  }
  function num(x, y, r, n) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fffaf0" stroke="#33291c" stroke-width="1.6"/><text class="sn" x="' + x + '" y="' + (y + r * .4) + '" font-size="' + r * 1.18 + '" fill="#33291c">' + n + '</text>'; }
  function unfinished() { var sv = saved(); return sv && sv.cfg && S[sv.cfg.jstop]; }
  function flag(L, i) {   // the label over the next stop: its name, and the word Play
    if (i < 0) return ''; var q = L.p[i], f = L.w ? 24 : 18, t = S[i].name, w = t.length * f * .6 + 92, h = f * 2, up = L.w ? 72 : 50, x, y, tip = '';
    var m = 40;   // clearance from a neighbour stop
    var sg = [0, 1, 2, 3].map(function (g) { return signBox(L, g); });
    var free = function (a, b) { return a > 4 && a + w < L.W - 4 && L.p.every(function (z, k) { return k === i || z[0] + m < a || z[0] - m > a + w || z[1] + m < b || z[1] - m > b + h; }) && sg.every(function (s) { return a + w < s.x || a > s.x + s.w || b + h < s.top || b > s.bot; }); };
    // above it, below it (straight or shifted), or beside it: the first place where no other stop is covered. No room for the name: just Play.
    var find = function () { var A = q[1] - up - h, B = q[1] + up, c = Math.max(6, Math.min(L.W - w - 6, q[0] - w / 2)), l = q[0] + 22 - w, r = q[0] - 22, M = q[1] - h / 2;
    return [[c, A], [l, A], [r, A], [q[0] + up, M], [q[0] - up - w, M], [c, B], [l, B], [r, B]].filter(function (z) { return free(z[0], z[1]); })[0]; };
    var at = find(), A = q[1] - up - h, B = q[1] + up; if (!at) { t = ''; w = 72; at = find() || [q[0] - 36, A]; }
    x = at[0]; y = at[1];
    if (y === A) tip = 'M' + (q[0] - 9) + ',' + (y + h - 1) + ' h18 l-9,11z'; else if (y === B) tip = 'M' + (q[0] - 9) + ',' + (y + 1) + ' h18 l-9,-11z';
    else tip = x > q[0] ? 'M' + (x + 1) + ',' + (q[1] - 9) + ' v18 l-11,-9z' : 'M' + (x + w - 1) + ',' + (q[1] - 9) + ' v18 l11,-9z';
    return '<g class="flag" data-stop="' + i + '"><path d="' + tip + '" fill="#fffaf0"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#fffaf0" filter="url(#jmsh)"/><text x="' + (x + 12) + '" y="' + (y + h * .66) + '" font-size="' + f + '" text-anchor="start" fill="#33291c">' + esc(t) + '</text><rect x="' + (x + w - 66) + '" y="' + (y + 5) + '" width="60" height="' + (h - 10) + '" rx="7" fill="#a83c28"/><text x="' + (x + w - 36) + '" y="' + (y + h * .66) + '" font-size="' + f + '" fill="#fff">' + (unfinished() ? 'Next' : 'Play') + '</text></g>';
  }
  function mapSVG() {
    var L = layout(), nx = next(); L.road = roadPoints(L); var A = land(L), h = ART.defs('jm') + A.under, i;
    for (i = 0; i < N - 1; i++) h += '<path d="' + curveD(L.p, i) + '" class="road0"/>';
    for (i = 0; i < N - 1; i++) h += '<path d="' + curveD(L.p, i) + '" class="road' + (flowers(i) || passed(i) ? ' walked' : '') + '"/>';
    h += A.gates + A.pieces + A.over; for (i = 0; i < 4; i++) h += sign(L, i);
    L.p.map(function (q, j) { return j; }).sort(function (a, b) { return (a === nx) - (b === nx) || L.p[a][1] - L.p[b][1]; }).forEach(function (j) { h += stopArt(L, j); });
    return '<svg id="jmap" class="' + (L.w ? 'wide' : 'tall') + '" viewBox="0 0 ' + L.W + ' ' + L.H + '" role="group" aria-label="Journey map">' + h + flag(L, nx) + '</svg>';
  }
  function levels() { return '<div class="jlv" role="group" aria-label="How well the rivals play">' + LEVEL.map(function (n, i) { return '<button type="button" data-j="level:' + i + '" aria-pressed="' + (i === level()) + '"' + (i === level() ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div>'; }
  var el = function () { return $('#jy'); };
  function total() { var n = 0; for (var i = 0; i < N; i++) n += flowers(i); return n; }
  function map(at) {
    try { if (window.GXST && GXST.active && GXST.active()) GXST.close(); } catch (e) { }
    clearTimeout(UI.aiT); UI.go = UI.next = null; UI.busy = false; hideOverlays(); document.documentElement.classList.remove('mf-play');
    var j = el(), nx = next(); j.hidden = false; j.className = 'jmapv';
    var set = unfinished();
    j.innerHTML = '<header class="jh"><button type="button" class="btn" data-j="title" aria-label="Back to the title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jt"><h2>Eleven Rooms</h2><p>' + (nx < 0 ? 'All ' + N + ' stops done' : 'Stop ' + (nx + 1) + ' of ' + N) + '<i>, </i><br>' + total() + ' of ' + N * 3 + ' flowers</p></div><button type="button" class="btn" data-j="album">Album</button><button type="button" class="btn" data-j="table">My table</button>' + levels() + '</header>' +
      '<div class="jscroll">' + mapSVG() + '</div>' + (set ? '<button type="button" class="btn primary" id="jres" data-j="resume">Continue unfinished stop ' + (set.i + 1) + '</button>' : '');
    var sc = $('.jscroll', j), svg = $('#jmap', j), i = at != null ? at : nx < 0 ? N - 1 : nx, L = layout();
    $$('[data-stop]', svg).forEach(function (g) { g.onclick = function () { card(+g.dataset.stop); }; g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card(+g.dataset.stop); } }; });
    sc.scrollTop = L.p[i][1] / L.H * svg.getBoundingClientRect().height - sc.clientHeight * .55; pop = -1;
  }
  window.addEventListener('resize', function () { var j = el(); if (j && !j.hidden && j.className === 'jmapv' && !$('.jcard', j)) map(); });

  // ---------- a sheet over the map: the stop card, the album, my table ----------
  function sheet(html, cls) {
    var o = $('.jover', el()); if (o) o.remove();
    o = document.createElement('div'); o.className = 'jover'; o.innerHTML = '<div class="jcard ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>'; el().appendChild(o);
    var f = $('.jcard', o); f.tabIndex = -1; try { f.focus({ preventScroll: true }); } catch (e) { }
  }
  function shut() { var o = $('.jover', el()); if (o) o.remove(); if (G && !G.over && el().className === 'jinfo') { el().hidden = true; el().className = ''; } }
  var X = '<button type="button" class="ppx" data-j="shut" aria-label="Close">&times;</button>';
  function rivalRow(s) {
    if (!s.rivals.length) return '<div class="jr"><span class="jb">' + block('owl', 'jr0') + '</span><div><b>No rival</b><span>Only you and the valley.</span></div></div>';
    return s.rivals.map(function (r) { return '<div class="jr"><span class="jb"><svg viewBox="4 -12 126 126" aria-hidden="true">' + MJ.puppet(r.name.toLowerCase()) + '</svg></span><div><b>' + r.name + (s.boss ? ' <em>boss</em>' : '') + '</b><span>' + pips(r.pips) + (r.taste ? r.taste : 'Strength ' + r.pips + ' of 5') + '</span></div></div>'; }).join('');
  }
  function card(i, inPlay) {
    var s = S[i], f = flowers(i), b = P.best[s.id], ok = open(i), lost = P.lost[s.id] || 0, rw = [s.reward, s.reward2].filter(Boolean), need = inPlay ? UI.cfg.need : JOURNEY.needOf(s, false, level()), lv = inPlay ? UI.cfg.level : level();
    if (inPlay) { el().hidden = false; el().className = 'jinfo'; el().innerHTML = ''; }
    sheet('<div class="jch"><div><p>Stop ' + (i + 1) + ', ' + R[s.r].name + (inPlay && UI.cfg.easier ? ', easier game' : s.rivals.length || s.need ? ', ' + LEVEL[lv == null ? 1 : lv] : '') + '</p><h2>' + esc(s.name) + '</h2></div>' + X + '</div><div class="jcb">' + '<div class="jrs">' + rivalRow(s) + '</div>' +
      '<p class="jstory">' + esc(s.tell) + '</p><dl><dt>Goal</dt><dd>' + esc(goalText(s, need)) + '</dd><dt>New</dt><dd>' + esc(s.neu) + '</dd></dl>' +
      '<div class="jfl">' + flowerRow(f) + '<span>' + (b ? 'Best: ' + b.p + ' points. ' : '') + (f === 3 ? 'All three flowers bloom.' : 'Third flower: reach the goal with ' + s.gold + ' points.') + '</span></div>' +
      (rw.length ? '<div class="jrw">' + rw.map(function (r) { return '<span class="smp ' + r.split(':')[0] + '">' + sample(r) + '</span>'; }).join('') + '<span>' + (f ? 'Unlocked: ' : 'You win: ') + list(rw.map(rname)) + '.</span></div>' : '') + (inPlay ? '<p class="jtip"><b>Tip</b> ' + esc(s.tip) + '</p>' : '') + '</div>' +
      '<div class="jbt">' + (inPlay ? '<button type="button" class="btn primary" data-j="shut">Back to the game</button><button type="button" class="btn" data-j="map">Leave to the map</button>' : ok ? '<button type="button" class="btn primary" data-j="play:' + i + '">' + (f ? 'Play again' : 'Play this stop') + '</button>' + (lost && !f ? '<button type="button" class="btn" data-j="easy:' + i + '">Easier game</button>' : '') + (lost > 1 && !f && !passed(i) ? '<button type="button" class="btn" data-j="pass:' + i + '">Go on</button>' : '') + (f ? '<button type="button" class="btn" data-j="tale:' + i + '">Story</button>' : '') : '<p class="jlock">Reach the goal at stop ' + i + ' to open this one.</p>') + '</div>');
  }
  function home() {   // the shared lessons button floats away while the map covers the top bar: put it back in its place
    var q = $('.gxst-qfix'), bar = $('.gx-bar'); if (!q || !bar) return; q.className = 'gx-ibtn gxst-q'; q.removeAttribute('data-pos'); q.style.left = q.style.top = q.style.bottom = ''; bar.appendChild(q);
  }
  function start(i, easier) {
    var s = S[i], o = JOURNEY.setup(s, easier, level()); o.jstop = i; o.easier = !!easier; o.level = level(); UI.mode = 'journey';
    newGame(o);
  }
  // ---------- the story: scenes on the shared stage (gx-story.js), words in journey-story.json, pictures in journey-art.js ----------
  if (window.GXStory) GXStory.init({ story: window.JSTORY, figures: MJ.figures, things: MJ.things, backdrops: MJ.backdrops, colours: MJ.colours, theme: 'jstage' });
  function tell(list, done, oneSkip) {   // oneSkip: one tap on Skip leaves all scenes of this list, not only the first
    var q = list.slice(), sk = function (e) { if (e.type === 'keydown' ? e.key === 'Escape' : e.target.closest && e.target.closest('.gxs-skip')) q.length = 0; }; if (oneSkip) ['click', 'keydown'].forEach(function (t) { document.addEventListener(t, sk, true); });
    (function step() { var a = q.shift(); if (!a) { ['click', 'keydown'].forEach(function (t) { document.removeEventListener(t, sk, true); }); return done && done(); } if (!window.GXStory) return step(); GXStory.play(a[0], a[1], step, a[2]); })(); }
  function seen(k) { P.seen = P.seen || {}; if (P.seen[k]) return true; P.seen[k] = 1; keep(); return false; }
  function play(i) { var l = []; if (!seen('open')) l.push(['open']); if (!flowers(i) && !seen(S[i].id)) l.push([S[i].id, 'before']); tell(l, function () { start(i); }, true); }   // each scene once; a done stop has a Story button
  function goOn(i) { P.pass = P.pass || {}; P.pass[S[i].id] = 1; keep(); tell(i === N - 1 && !seen('end') ? [['end'], ['home']] : [], function () { map(); }); }
  // ---------- in play: one strip with the goal; a tap opens the stop's card. The pile of face-down animals shows your card back ----------
  function strip() {
    var e = $('#jgoal'), on = UI.mode === 'journey' && UI.cfg && S[UI.cfg.jstop] && !G.over; e.hidden = !on; pileOn();
    document.documentElement.classList.toggle('mf-j', !!on); if (!on) return;
    var s = S[UI.cfg.jstop], n = UI.cfg.need, t, q, done;
    if (n) { q = JOURNEY.progress(n, G, 0); done = q[0] >= q[1];
      t = { river: 'river ' + q[0] + ' of ' + n.n, cubes: q[0] + ' of ' + n.n + ' animals settled', tall: q[0] + ' of ' + n.n + ' tall mountains', all: 'points in ' + q[0] + ' of ' + n.n, islands: q[0] + ' of ' + n.n + ' islands', points: q[0] + ' of ' + n.n + ' points', margin: 'win by ' + n.n + ', now ' + (q[0] > 0 ? '+' : q[0] < 0 ? '\u2212' : '') + Math.abs(q[0]) }[n.k];
      if (s.win !== false && n.k !== 'margin') t = 'win + ' + t; }
    else t = 'beat ' + list(s.rivals.map(function (r) { return r.name; }));
    var easy = !!UI.cfg.easier, lab = easy ? 'Easy goal' : 'Goal';
    e.className = done ? 'ok' : ''; e.innerHTML = '<b>' + lab + '</b><span>' + esc(t) + '</span>' + (done ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ''); e.setAttribute('aria-label', lab + ': ' + t + (easy ? '. Easier game. ' : '. ') + 'Open the stop card.');
  }
  function pileOn() {   // only once a card back was chosen or on a journey: the normal table stays as it was
    var e = $('#jpile'), on = G && !G.over && (UI.mode === 'journey' || using('back') !== 'plain') && !phone();
    if (!on) { if (e) e.remove(); } else { if (!e) { e = document.createElement('div'); e.id = 'jpile'; $('#board').appendChild(e); } e.style.setProperty('--n', Math.min(6, G.deck.length)); e.innerHTML = backSVG(using('back')) + '<span><b>' + G.deck.length + '</b> animals in the pile</span>'; }
    var a = $('#spAll'); if (a && using('back') !== 'plain') { var c = BACKS[using('back')].c; a.style.background = c[0]; a.style.color = '#fffaf0'; $('svg', a).outerHTML = backSVG(using('back')); }
  }
  // ---------- after a stop ----------
  function housed() {   // the album: every animal on the player's board at the end of a game
    if (G.jCounted || UI.mode === 'tut' || humans() !== 1 || (window.GXST && GXST.active && GXST.active())) return; G.jCounted = 1;
    var c = G.seats[firstHuman()].cubes; Object.keys(c).forEach(function (k) { var id = typeof c[k] === 'number' ? c[k] : +String(c[k]).slice(1); P.album[id] = (P.album[id] || 0) + 1; }); keep();
  }
  function why(s, need, v) {   // one or two sentences: the goal, then where the points came from
    var t = [], q = need && need.k !== 'margin' ? { river: 'Your longest river was ' + v.now, cubes: 'You settled ' + v.now + ' animals', tall: 'You built ' + v.now + ' mountain' + (v.now === 1 ? '' : 's') + ' 3 high', all: 'You scored in ' + v.now + ' of the 6', islands: 'You made ' + v.now + ' island' + (v.now === 1 ? '' : 's'), points: 'You reached ' + v.now + ' points' }[need.k] + ', the goal was ' + need.n + '.' : '';
    if (q) t.push(q);
    if (need && need.k === 'margin' && v.won && !v.reached) t.push('You won by ' + v.now + ', the goal was ' + need.n + '.');
    if (G.np > 1) { var d = document.createElement('div'); d.innerHTML = whyWin(); t.push(d.textContent); }
    else { var sc = G.result.scores[0].sc, b = cats().map(function (c) { return [c[1].toLowerCase(), sc[c[0]]]; }).sort(function (x, y) { return y[1] - x[1]; }); t.push('Most came from ' + b[0][0] + ' (' + b[0][1] + ') and ' + b[1][0] + ' (' + b[1][1] + ').'); }
    return t.join(' ');
  }
  var ADVICE = { trees: 'Put a leaf on trunks: tall trees score most.', mounts: 'Build mountains beside each other, then stack them.', fields: 'Make groups of 2 touching fields: each group scores 5.', builds: 'Put buildings where 3 colours touch them.', water: 'Make one long river.', animals: 'Invite a second card early and build its habitat.', spirit: 'Build your spirit card\'s habitat first.' };
  function lossTip(s, need, v) {   // after a loss: the category where the best rival beats the player most, else the stop's own tip
    if (need && need.k !== 'margin' && !v.reached) return s.tip;
    var R = G.result, me = firstHuman(), a = R.scores[me], o = R.scores.filter(function (r) { return r.i !== me; }).sort(function (x, y) { return y.total - x.total; })[0];
    if (!o) return s.tip;
    var worst = cats().map(function (c) { return [c[0], o.sc[c[0]] - a.sc[c[0]]]; }).sort(function (x, y) { return y[1] - x[1]; })[0];
    if (worst[1] <= 0) return s.tip;
    if (worst[0] === 'water' && G.side === 'B') return 'Use water to cut off more islands.';
    return ADVICE[worst[0]] || s.tip;
  }
  function result() {   // first the people say something, then the card
    var i = UI.cfg.jstop, s = S[i], v = JOURNEY.judge(s, UI.cfg.need, G), a = G.result.scores.map(function (x) { return x.total; }), d = a[0] - Math.max.apply(null, a.slice(1)), how = a.length > 1 && d <= 3 && s.win !== false ? 'close' : a[0] >= s.gold ? 'big' : '';
    if (G.jDone) return resultCard(); try { localStorage.removeItem('mf_save_j'); } catch (e) { }
    tell([[s.id, v.ok ? 'won' : 'lost', how]].concat(v.ok && i === N - 1 && !seen('end') ? [['end'], ['home']] : []), resultCard);
  }
  function resultCard() {
    var i = UI.cfg.jstop, s = S[i], need = UI.cfg.need, v = JOURNEY.judge(s, need, G), pts = G.result.scores[0].total, was = flowers(i), f = !v.ok ? 0 : UI.cfg.easier ? 1 : pts >= s.gold ? 3 : 2, b = P.best[s.id];
    try { localStorage.removeItem('mf_save_j'); } catch (e) { }
    if (!G.jDone) { G.jDone = 1; if (v.ok) { P.best[s.id] = { f: Math.max(f, was), p: Math.max(pts, b ? b.p : 0), lv: Math.max(UI.cfg.level == null ? 1 : UI.cfg.level, b && b.lv || 0) }; if (!was) pop = i; } else P.lost[s.id] = (P.lost[s.id] || 0) + 1; keep(); }
    SND.end(); $('#jgoal').hidden = true; document.documentElement.classList.remove('mf-j'); pileOn();
    var rival = s.rivals.length ? s.rivals.map(function (r) { return r.name; }) : null, h2 = v.ok ? (s.boss ? s.rivals[0].name + ' is beaten!' : 'Stop ' + (i + 1) + ' done!') : v.reached || !v.won && s.win !== false ? list([G.seats[G.result.winners[0]].name]) + ' wins this one' : 'Goal missed this time';
    var fresh = v.ok && !was ? [s.reward, s.reward2].filter(Boolean) : [], nx = S[i + 1];
    var j = el(); j.hidden = false; j.className = 'jresv'; j.innerHTML = '';
    sheet('<div class="jch c"><div><p>Stop ' + (i + 1) + ', ' + esc(s.name) + (UI.cfg.easier ? ', easier game' : '') + '</p><h2>' + esc(h2) + '</h2></div></div><div class="jcb">' +
      (v.ok ? '<div class="jbig">' + flowerRow(f) + '</div><p class="jstory">' + esc(s.after) + '</p><p class="jnote">' + (f === 3 ? 'All three flowers bloom.' : f === 2 ? 'Third flower: ' + s.gold + ' points. You had ' + pts + '.' : 'Second flower: reach the goal without the easier game.') + '</p>' : '') +
      '<p class="jwhy">' + esc(why(s, need, v)) + '</p>' +
      (v.ok ? '' : '<p class="jtip"><b>Tip</b> ' + esc(lossTip(s, need, v)) + '</p>') +
      fresh.map(function (r) { return '<div class="jrw new"><span class="smp ' + r.split(':')[0] + '">' + sample(r) + '</span><span><b>New: ' + rname(r) + '</b></span><button type="button" class="btn" data-j="wear:' + r + '">Use it</button></div>'; }).join('') +
      (v.ok && !was && nx ? '<p class="jnote">' + (nx.r !== s.r ? '<b>' + R[nx.r].name + ' is open.</b> ' + R[nx.r].say : 'Stop ' + (i + 2) + ' is open: ' + esc(nx.name) + '.') + '</p>' : '') + (v.ok && next() < 0 && !nx ? '<p class="jnote"><b>The whole valley is yours.</b> Go back for the flowers you missed.</p>' : '') +
      scoresHTML() + '</div><div class="jbt">' + (v.ok ? '<button type="button" class="btn primary" data-j="map">' + (next() < 0 ? 'Back to the map' : was || !nx ? 'On to the map' : 'On to stop ' + (i + 2)) + '</button><button type="button" class="btn" data-j="play:' + i + '">Play again</button>' :
        '<button type="button" class="btn primary" data-j="play:' + i + '">Try again</button><button type="button" class="btn" data-j="easy:' + i + '">Easier game</button>' + (P.lost[s.id] > 1 && !was && !passed(i) ? '<button type="button" class="btn" data-j="pass:' + i + '">Go on</button>' : '<button type="button" class="btn" data-j="map">Map</button>')) + '</div>', 'jend');
  }
  // ---------- album and my table ----------
  function album() {
    var all = MF.CARDS.concat(MF.SPIRITS), n = all.filter(function (c) { return P.album[c.id]; }).length;
    sheet('<div class="jch"><div><p>' + n + ' of ' + all.length + ' animals housed, in any game</p><h2>Album</h2></div>' + X + '</div><div class="jcb"><div class="alb">' + all.map(function (c) { var k = P.album[c.id], nm = c.name.replace(/^Spirit of the /, '');
      return '<figure' + (k ? '' : ' class="no"') + '>' + (k ? '<svg viewBox="0 0 60 80" aria-hidden="true">' + ART.defs('al' + c.id) + '<rect x="1" y="1" width="58" height="78" rx="6" fill="' + (c.pts ? '#fffaf0' : '#f1e6fb') + '"/><polygon points="' + ART.hexPts(30, 46, 26) + '" fill="#86ab54"/>' + ART.cube(c.an, 30, 44, 36, c.pts ? null : '#e6d3fb', 'al' + c.id) + '</svg>' : backSVG(using('back'))) + '<figcaption>' + (k ? esc(nm) + ' <b>\u00d7' + k + '</b>' : 'Not yet') + '</figcaption></figure>'; }).join('') + '</div></div>', 'jwide');
  }
  function table() {
    sheet('<div class="jch"><div><p>What lies on your table, in every game</p><h2>My table</h2></div>' + X + '</div><div class="jcb">' + Object.keys(KIND).map(function (k) { return '<h3>' + KIND[k][0] + '</h3><div class="opt">' + Object.keys(KIND[k][1]).map(function (v) { var r = k + ':' + v, o = owned(r), on = using(k) === v;
      return '<button type="button" class="' + (on ? 'on' : '') + '"' + (o ? ' data-j="pick:' + r + '" aria-pressed="' + on + '"' : ' disabled') + '><span class="smp ' + k + '">' + sample(r) + '</span><b>' + KIND[k][1][v].name + '</b><small>' + (on ? 'On the table' : o ? 'Tap to use' : 'Stop ' + (FROM[r] + 1)) + '</small></button>'; }).join('') + '</div>'; }).join('') + '</div>', 'jwide');
  }
  document.addEventListener('click', function (e) {
    var o = e.target.classList && e.target.classList.contains('jover') && el().className !== 'jresv'; if (o) { shut(); return; }
    if (e.target.closest('#jgoal') && G) { card(UI.cfg.jstop, true); return; }
    var b = e.target.closest('[data-j]'); if (!b) return; var a = b.dataset.j, k = a.split(':')[0], v = a.slice(k.length + 1);
    if (k === 'title') showTitle(); if (k === 'map') { save(); map(); } if (k === 'shut') shut(); if (k === 'album') album(); if (k === 'table') table();
    if (k === 'play') play(+v); if (k === 'pass') goOn(+v); if (k === 'level') { P.level = +v; keep(); map(); } if (k === 'tale') { var s = S[+v].id; tell([[s, 'before'], [s, 'won']].concat(+v === N - 1 ? [['end'], ['home']] : +v ? [] : [])); } if (k === 'easy') start(+v, true); if (k === 'resume') { if (!load('journey')) map(); }
    if (k === 'wear') { wear(v); b.textContent = 'On the table'; b.disabled = true; } if (k === 'pick') { var t = $('.jcb', el()).scrollTop; wear(v); table(); $('.jcb', el()).scrollTop = t; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !(window.GXStory && GXStory.now) && !el().hidden && el().className !== 'jresv') shut(); });
  dress();
  return { home: home, map: map, card: card, start: start, strip: strip, result: result, housed: housed, where: where, album: album, table: table, state: function () { return P; }, set: function (p) { P = Object.assign(P, p); keep(); dress(); } };
})();

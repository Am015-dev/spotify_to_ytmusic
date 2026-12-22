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
  function open(i) { return i === 0 || flowers(i - 1) > 0 || flowers(i) > 0; }
  function next() { for (var i = 0; i < N; i++) if (!flowers(i)) return i; return -1; }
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

  // ---------- the map: one valley, two drawings (tall for phones, wide for a laptop) ----------
  function wideMap() { return innerWidth >= 900 && innerWidth > innerHeight; }
  function layout() {
    var w = wideMap(), p = [];
    if (w) { var Y = [600, 480, 350, 300, 430, 590, 610, 480, 340, 290, 430, 580, 600, 470, 320, 300, 450, 590, 520, 330]; var up = Math.max(0, Math.min(420, Math.round(1600 * (innerHeight - 76) / innerWidth) - 740)), k = 1.13 + up / 740 * .85, sy = function (y) { return Math.round(740 - (740 - y) * k); };   // a taller window stretches the valley, not the sky
      for (var i = 0; i < N; i++) p.push([78 + i * 76, sy(Y[i] + 12)]); return { w: 1, W: 1600, H: 740, up: up, p: p, sy: sy }; }
    var X = [110, 236, 306, 226, 104, 92, 214, 312, 252, 120, 92, 206, 310, 272, 140, 90, 204, 312, 262, 201], y = 0, H = 130 + 19 * 88 + 3 * 54 + 190;
    for (i = 0; i < N; i++) { y = H - 120 - i * 88 - Math.floor(i / 5) * 54; p.push([X[i], y]); }
    return { w: 0, W: 402, H: H, p: p };
  }
  var LAND = [['#bcd98a', '#8fb35c', '#d6eaa9'], ['#a6cf9a', '#6fa36a', '#c4e3b4'], ['#c9c0a2', '#968c6d', '#ddd6bd'], ['#86b077', '#527d49', '#a3c891']];   // land, its cut edge, far hill
  function curve(p, i) {   // a smooth piece of path between stop i and i + 1
    var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], t = .24;
    return 'M' + b[0] + ',' + b[1] + ' C' + (b[0] + (c[0] - a[0]) * t).toFixed(0) + ',' + (b[1] + (c[1] - a[1]) * t).toFixed(0) + ' ' + (c[0] - (d[0] - b[0]) * t).toFixed(0) + ',' + (c[1] - (d[1] - b[1]) * t).toFixed(0) + ' ' + c[0] + ',' + c[1];
  }
  function pile(kind, x, y, r) { return ART.terrain({ field: ['field'], leaf: ['leaf'], tree2: ['trunk', 'leaf'], tree3: ['trunk', 'trunk', 'leaf'], m1: ['mount'], m2: ['mount', 'mount'], m3: ['mount', 'mount', 'mount'], home: ['trunk', 'build'], water: ['water'] }[kind], x, y, r, 'jm', true); }
  function land(L) {
    var h = '', W = L.W, H = L.H, p = L.p, i;
    h += '<rect y="-430" width="' + W + '" height="' + (H + 430) + '" fill="#d9ecf5"/>';
    if (L.w) {
      h += '<circle cx="1490" cy="' + L.sy(118) + '" r="46" fill="#f8dc7a"/>';
      var top = [250, 215, 150, 170].map(L.sy), fy = function (d) { return d.replace(/,(\d+)/g, function (m, y) { return ',' + L.sy(+y); }); };   // far hills, then the four lands from right to left so each one's cut edge shows
      h += '<path d="' + fy('M0,250 C150,170 280,230 420,200 S 700,120 860,180 S 1080,40 1200,130 S 1460,90 1600,170') + ' V740 H0Z" fill="#bcd6c0"/>';
      for (i = 3; i >= 0; i--) { var x1 = i === 3 ? W + 20 : 78 + (i * 5 + 4.5) * 76, t = top[i], x0 = i ? 0 : 0;
        h += '<g filter="url(#jmsh2)"><path d="M' + x0 + ',' + (t + 40) + ' C' + x1 * .3 + ',' + (t - 10) + ' ' + x1 * .7 + ',' + (t + 60) + ' ' + (x1 - 60) + ',' + t + ' C' + (x1 + 40) + ',' + (t + 120) + ' ' + (x1 - 50) + ',' + (t + 260) + ' ' + (x1 + 8) + ',' + (t + 360) + ' S ' + (x1 - 30) + ',' + H + ' ' + x1 + ',' + (H + 20) + ' H0Z" fill="' + LAND[i][1] + '"/><path d="M' + x0 + ',' + (t + 40) + ' C' + x1 * .3 + ',' + (t - 10) + ' ' + x1 * .7 + ',' + (t + 60) + ' ' + (x1 - 66) + ',' + (t + 2) + ' C' + (x1 + 30) + ',' + (t + 120) + ' ' + (x1 - 60) + ',' + (t + 260) + ' ' + (x1 - 2) + ',' + (t + 360) + ' S ' + (x1 - 40) + ',' + H + ' ' + (x1 - 10) + ',' + (H + 20) + ' H0Z" fill="' + LAND[i][0] + '"/></g>'; }
      h += river(fy('M520,190 C470,300 560,360 500,470 S 520,650 470,760'), 40);
      var D = [['field', 150, 290], ['field', 210, 268], ['leaf', 60, 400], ['home', 250, 620], ['field', 320, 640], ['field', 372, 600], ['leaf', 180, 670], ['leaf', 395, 330], ['field', 60, 690],
        ['tree2', 580, 300], ['leaf', 640, 330], ['leaf', 700, 660], ['tree2', 760, 610], ['water', 590, 690], ['leaf', 800, 560], ['home', 600, 400],
        ['m2', 870, 250], ['m3', 930, 620], ['m1', 985, 660], ['m1', 1000, 250], ['m3', 1140, 230], ['m2', 1100, 640], ['m1', 1160, 560], ['m2', 880, 400],
        ['tree3', 1260, 640], ['tree2', 1310, 300], ['tree3', 1400, 250], ['tree3', 1460, 660], ['tree2', 1330, 670], ['tree3', 1560, 620], ['tree2', 1540, 230], ['tree3', 1250, 440], ['tree2', 1400, 440]];
      D.forEach(function (d) { d[2] = L.sy(d[2]); });
      D = D.filter(function (d) { return p.every(function (q) { return Math.hypot(q[0] - d[1], q[1] - d[2]) > 68; }) && !(d[2] > 640 && p.some(function (q, j) { return j % 5 === 0 && d[1] > q[0] - 60 && d[1] < q[0] + 180; })); });
      D.sort(function (a, b) { return a[2] - b[2]; }).forEach(function (d) { h += pile(d[0], d[1], d[2], 32); });
    } else {
      var edge = [H, 0, 0, 0, 0]; for (i = 1; i < 4; i++) edge[i] = (p[i * 5 - 1][1] + p[i * 5][1]) / 2; edge[4] = 96;
      h += '<circle cx="330" cy="46" r="26" fill="#f8dc7a"/><path d="M0,120 C60,40 110,90 170,50 S 300,100 402,60 V200 H0Z" fill="#bcd6c0"/>';
      for (i = 3; i >= 0; i--) { var y0 = edge[i + 1], wv = function (o) { return 'M-10,' + (y0 + o + 14) + ' C70,' + (y0 + o - 26) + ' 130,' + (y0 + o + 30) + ' 205,' + (y0 + o) + ' S 330,' + (y0 + o - 24) + ' 412,' + (y0 + o + 12) + ' V' + (H + 20) + ' H-10Z'; };
        h += '<g filter="url(#jmsh2)"><path d="' + wv(-9) + '" fill="' + LAND[i][2] + '"/><path d="' + wv(0) + '" fill="' + LAND[i][0] + '"/></g>'; }
      var ry = (p[4][1] + p[5][1]) / 2; h += river('M-20,' + (ry - 28) + ' C80,' + (ry + 34) + ' 150,' + (ry - 30) + ' 240,' + (ry + 4) + ' S 350,' + (ry + 40) + ' 430,' + (ry - 10), 26);
      var K = [['field', 'home', 'leaf', 'field', 'field'], ['leaf', 'tree2', 'water', 'leaf', 'home'], ['m2', 'm1', 'm3', 'm2', 'm3'], ['tree2', 'tree3', 'tree2', 'tree3', 'tree3']];
      p.map(function (q, j) { return [K[Math.floor(j / 5)][j % 5], q[0] < 201 ? 340 - (j % 3) * 22 : 56 + (j % 3) * 20, q[1] + (j % 2 ? 10 : -6), j]; }).filter(function (d) { return d[3] % 5 || d[3] === 0 ? d[3] !== 19 : false; }).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (d) { h += pile(d[0], d[1], d[2], 30); });
      h += pile('tree3', 90, p[19][1] + 20, 30) + pile('tree3', 316, p[19][1] + 14, 30) + pile('tree2', 352, p[19][1] + 52, 28);
    }
    return h;
  }
  function river(d, w) { return '<path d="' + d + '" fill="none" stroke="#2f7db5" stroke-width="' + (w + 8) + '"/><path d="' + d + '" fill="none" stroke="#5ea6d3" stroke-width="' + w + '"/><path d="' + d + '" fill="none" stroke="#b9def0" stroke-width="3" stroke-dasharray="26 34" stroke-linecap="round"/>'; }
  function signBox(L, i) {   // the box a region sign covers on the map (the panel and its post); flags keep off it
    var q = L.p[i * 5], f = L.w ? 24 : 17, t = R[i].name, w = t.length * f * .56 + 28, y = L.w ? 684 : q[1] + 38, x = L.w ? q[0] - 46 + (i ? 26 : 0) : q[0] < 201 ? 392 - w : 10;
    return { x: x, y: y, w: w, f: f, t: t, top: y - 6, bot: y + 10 + f * 1.7 };
  }
  function sign(L, i) {   // a wooden signpost at the start of a region
    var b = signBox(L, i), x = b.x, y = b.y, t = b.t, f = b.f, w = b.w, on = open(i * 5);
    return '<g class="sign' + (on ? '' : ' off') + '"><rect x="' + (x + w / 2 - 4) + '" y="' + (y + 10) + '" width="8" height="' + (f * 1.7) + '" fill="#5a371c"/><rect x="' + x + '" y="' + (y - 3) + '" width="' + w + '" height="' + f * 1.65 + '" rx="6" fill="#5a371c"/><rect x="' + x + '" y="' + (y - 6) + '" width="' + w + '" height="' + f * 1.65 + '" rx="6" fill="#a8713f"/><text x="' + (x + w / 2) + '" y="' + (y - 6 + f * 1.17) + '" font-size="' + f + '">' + t + '</text></g>';
  }
  function stopArt(L, i) {
    var s = S[i], q = L.p[i], x = q[0], y = q[1], f = flowers(i), nx = i === next(), r = (L.w ? 33 : 27) * (s.boss ? 1.18 : 1), op = open(i), h = '';
    h += '<g class="stop' + (f ? ' done' : nx ? ' next' : ' far') + (s.boss ? ' boss' : '') + (i === pop ? ' pop' : '') + '" data-stop="' + i + '" role="button" tabindex="0" aria-label="Stop ' + (i + 1) + ': ' + esc(s.name) + (f ? ', done, ' + f + ' of 3 flowers' : nx ? ', next' : ', locked') + '">';
    h += '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 9) + '" fill="transparent"/>';
    if (nx) h += '<circle class="halo" cx="' + x + '" cy="' + y + '" r="' + (r + 7) + '"/>';
    if (f) {   // done: the rival's animal lives here now, flowers grow in front
      h += '<polygon points="' + ART.hexPts(x, y + 6, r + 4) + '" fill="#4f6b2c"/><polygon points="' + ART.hexPts(x, y, r + 4) + '" fill="#86ab54"/><polygon points="' + ART.hexPts(x, y, r - 1) + '" fill="#e9efcf"/>' + ART.cube(face(s), x, y - r * .06, r * 1.02, null, 'jm');
      h += [0, 1, 2].map(function (k) { return flower(x + (k - 1) * r * .72, y + r * (k === 1 ? 1.12 : 1), r * .36, k < f); }).join('');
      h += num(x - r * .86, y - r * .78, r * .42, i + 1);
    } else {
      h += '<circle cx="' + x + '" cy="' + (y + 6) + '" r="' + r + '" fill="' + (nx ? '#6e2417' : '#7b5a34') + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (nx ? '#a83c28' : '#d9bd8d') + '"/><circle cx="' + x + '" cy="' + y + '" r="' + r * .86 + '" fill="none" stroke="' + (nx ? '#ffe3b3' : '#b3905a') + '" stroke-width="2.5"/>';
      if (s.boss) h += '<g opacity="' + (nx ? 1 : .8) + '">' + ART.animal(face(s), x, y, r * 1.15, nx ? '#fffaf0' : '#5a371c', 'jm') + '</g>' + num(x - r * .86, y - r * .78, r * .42, i + 1);
      else h += '<text class="sn" x="' + x + '" y="' + (y + r * .34) + '" font-size="' + r * .98 + '" fill="' + (nx ? '#fff' : '#4a2f14') + '">' + (i + 1) + '</text>';
    }
    return h + '</g>';
  }
  function num(x, y, r, n) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fffaf0" stroke="#33291c" stroke-width="1.6"/><text class="sn" x="' + x + '" y="' + (y + r * .4) + '" font-size="' + r * 1.18 + '" fill="#33291c">' + n + '</text>'; }
  function unfinished() { var sv = saved(); return sv && sv.cfg && S[sv.cfg.jstop]; }
  function flag(L, i) {   // the label over the next stop: its name, and the word Play
    if (i < 0) return ''; var q = L.p[i], f = L.w ? 24 : 18, t = S[i].name, w = t.length * f * .56 + 92, h = f * 2, up = L.w ? 58 : 42, x, y, tip = '';
    var rb = (L.w ? 33 : 27) * 1.18, m = Math.ceil(rb * 1.28) + 2;   // clearance from a neighbour: its number badge reaches 1.28 x its radius, and a boss is 1.18 x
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
    var L = layout(), nx = next(), h = ART.defs('jm') + land(L), i;
    for (i = 0; i < N - 1; i++) h += '<path d="' + curve(L.p, i) + '" class="road0"/>';
    for (i = 0; i < N - 1; i++) h += '<path d="' + curve(L.p, i) + '" class="road' + (flowers(i) ? ' walked' : '') + '"/>';
    for (i = 0; i < 4; i++) h += sign(L, i);
    L.p.map(function (q, j) { return j; }).sort(function (a, b) { return L.p[a][1] - L.p[b][1]; }).forEach(function (j) { h += stopArt(L, j); });
    return '<svg id="jmap" class="' + (L.w ? 'wide' : 'tall') + '" viewBox="0 ' + -(L.up || 0) + ' ' + L.W + ' ' + (L.H + (L.up || 0)) + '" role="group" aria-label="Journey map">' + h + flag(L, nx) + '</svg>';
  }
  var el = function () { return $('#jy'); };
  function total() { var n = 0; for (var i = 0; i < N; i++) n += flowers(i); return n; }
  function map(at) {
    try { if (window.GXST && GXST.active && GXST.active()) GXST.close(); } catch (e) { }
    clearTimeout(UI.aiT); UI.go = UI.next = null; UI.busy = false; hideOverlays(); document.documentElement.classList.remove('mf-play');
    var j = el(), nx = next(); j.hidden = false; j.className = 'jmapv';
    var set = unfinished();
    j.innerHTML = '<header class="jh"><button type="button" class="btn" data-j="title" aria-label="Back to the title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="jt"><h2>Journey</h2><p>' + (nx < 0 ? 'All ' + N + ' stops done' : 'Stop ' + (nx + 1) + ' of ' + N) + '<i>, </i><br>' + total() + ' of ' + N * 3 + ' flowers</p></div><button type="button" class="btn" data-j="album">Album</button><button type="button" class="btn" data-j="table">My table</button></header>' +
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
    return s.rivals.map(function (r, i) { return '<div class="jr"><span class="jb">' + block(r.an, 'jr' + i) + '</span><div><b>' + r.name + (s.boss ? ' <em>boss</em>' : '') + '</b><span>' + pips(r.pips) + (r.taste ? r.taste : 'Strength ' + r.pips + ' of 5') + '</span></div></div>'; }).join('');
  }
  function card(i, inPlay) {
    var s = S[i], f = flowers(i), b = P.best[s.id], ok = open(i), lost = P.lost[s.id] || 0, rw = [s.reward, s.reward2].filter(Boolean), need = inPlay ? UI.cfg.need : s.need;
    if (inPlay) { el().hidden = false; el().className = 'jinfo'; el().innerHTML = ''; }
    sheet('<div class="jch"><div><p>Stop ' + (i + 1) + ', ' + R[s.r].name + (inPlay && UI.cfg.easier ? ', easier game' : '') + '</p><h2>' + esc(s.name) + '</h2></div>' + X + '</div><div class="jcb">' + '<div class="jrs">' + rivalRow(s) + '</div>' +
      '<p class="jstory">' + esc(s.tell) + '</p><dl><dt>Goal</dt><dd>' + esc(goalText(s, need)) + '</dd><dt>New</dt><dd>' + esc(s.neu) + '</dd></dl>' +
      '<div class="jfl">' + flowerRow(f) + '<span>' + (b ? 'Best: ' + b.p + ' points. ' : '') + (f === 3 ? 'All three flowers bloom.' : 'Third flower: reach the goal with ' + s.gold + ' points.') + '</span></div>' +
      (rw.length ? '<div class="jrw">' + rw.map(function (r) { return '<span class="smp ' + r.split(':')[0] + '">' + sample(r) + '</span>'; }).join('') + '<span>' + (f ? 'Unlocked: ' : 'You win: ') + list(rw.map(rname)) + '.</span></div>' : '') + (inPlay ? '<p class="jtip"><b>Tip</b> ' + esc(s.tip) + '</p>' : '') + '</div>' +
      '<div class="jbt">' + (inPlay ? '<button type="button" class="btn primary" data-j="shut">Back to the game</button><button type="button" class="btn" data-j="map">Leave to the map</button>' : ok ? '<button type="button" class="btn primary" data-j="play:' + i + '">' + (f ? 'Play again' : 'Play this stop') + '</button>' + (lost && !f ? '<button type="button" class="btn" data-j="easy:' + i + '">Easier game</button>' : '') : '<p class="jlock">Reach the goal at stop ' + i + ' to open this one.</p>') + '</div>');
  }
  function home() {   // the shared lessons button floats away while the map covers the top bar: put it back in its place
    var q = $('.gxst-qfix'), bar = $('.gx-bar'); if (!q || !bar) return; q.className = 'gx-ibtn gxst-q'; q.removeAttribute('data-pos'); q.style.left = q.style.top = q.style.bottom = ''; bar.appendChild(q);
  }
  function start(i, easier) {
    var s = S[i], o = JOURNEY.setup(s, easier); o.jstop = i; o.easier = !!easier; UI.mode = 'journey';
    newGame(o);
  }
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
  function result() {
    var i = UI.cfg.jstop, s = S[i], need = UI.cfg.need, v = JOURNEY.judge(s, need, G), pts = G.result.scores[0].total, was = flowers(i), f = !v.ok ? 0 : UI.cfg.easier ? 1 : pts >= s.gold ? 3 : 2, b = P.best[s.id];
    try { localStorage.removeItem('mf_save_j'); } catch (e) { }
    if (!G.jDone) { G.jDone = 1; if (v.ok) { P.best[s.id] = { f: Math.max(f, was), p: Math.max(pts, b ? b.p : 0) }; if (!was) pop = i; } else P.lost[s.id] = (P.lost[s.id] || 0) + 1; keep(); }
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
        '<button type="button" class="btn primary" data-j="play:' + i + '">Try again</button><button type="button" class="btn" data-j="easy:' + i + '">Easier game</button><button type="button" class="btn" data-j="map">Map</button>') + '</div>', 'jend');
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
    if (k === 'play') start(+v); if (k === 'easy') start(+v, true); if (k === 'resume') { if (!load('journey')) map(); }
    if (k === 'wear') { wear(v); b.textContent = 'On the table'; b.disabled = true; } if (k === 'pick') { var t = $('.jcb', el()).scrollTop; wear(v); table(); $('.jcb', el()).scrollTop = t; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el().hidden && el().className !== 'jresv') shut(); });
  dress();
  return { home: home, map: map, card: card, start: start, strip: strip, result: result, housed: housed, where: where, album: album, table: table, state: function () { return P; }, set: function (p) { P = Object.assign(P, p); keep(); dress(); } };
})();

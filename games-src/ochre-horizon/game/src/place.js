// The journey's place: one round trip over Ochre. The road leaves the landing ground, crosses the red land, climbs into the night of the sky road and comes home through the valley:
// the apple tree stands where it began. PLACE.wide / .tall for shell/gx-journey.js (CAMPAIGN.md 5). Every stop won adds something: the land turns green piece by piece.
(function (root) {
  var P = { won: {}, n: 0 };
  function pa(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function mix(a, b, k) { var h = function (s, i) { return parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); }; return '#' + [0, 1, 2].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0'); }).join(''); }
  function sf() { return typeof document !== 'undefined' && document.documentElement.classList.contains('sf'); }
  function night(c) { return c[0] === '#' && sf() ? mix(c, '#0b1730', .62) : c; }   // the sci-fi look: the same land by night
  function sky(s) { return sf() ? s.replace(/stop-color="(#[0-9a-f]{6})"/g, function (m, c) { return 'stop-color="' + night(c) + '"'; }) : s; }
  function thing(t) { return '<g transform="translate(' + t[1] + ' ' + t[2] + ') scale(' + t[3] + ')">' + root.OHPIC.M[t[0]]() + '</g>'; }
  // a ridge across the drawing: from x0 to x1 at height y, waves of amp, down to yb
  function ridge(x0, x1, y, amp, yb, f, seed) { var d = 'M' + x0 + ' ' + yb + 'V' + y, n = Math.max(2, Math.round((x1 - x0) / (amp * 7))), w = (x1 - x0) / n, i; for (i = 0; i < n; i++) { var u = ((i * 37 + seed * 13) % 10) / 10; d += 'q' + w / 2 + ' ' + (-amp * (i % 2 ? -.5 : 1 + u)).toFixed(0) + ' ' + w + ' 0'; } return pa(d + 'V' + yb + 'z', night(f)); }
  function wide() {
    var k = P.n / 14, g = function (a, b) { return mix(a, b, k * .75); }, s = '<defs><linearGradient id="oj1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffcf86"/><stop offset=".55" stop-color="#f0905a"/><stop offset=".78" stop-color="#5a3a68"/><stop offset="1" stop-color="#1d1f3f"/></linearGradient>' +
      ['a', 'b', 'c', 'd'].map(function (n, i) { var A = ['#dd9e58', '#d98a52', '#cf6f3e', '#b9562f'][i], B = ['#8fae5a', '#a3a350', '#8f9a48', '#7a8a40'][i], N = ['#5c3a5e', '#4c2f54', '#47284a', '#3a2040'][i]; return '<linearGradient id="oj' + n + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="2048" y2="0"><stop offset="0" stop-color="' + g(A, B) + '"/><stop offset=".6" stop-color="' + g(['#c98a4e', '#c9663a', '#b04e30', '#9a4029'][i], B) + '"/><stop offset=".8" stop-color="' + mix(N, B, k * .25) + '"/><stop offset="1" stop-color="' + mix(N, B, k * .2) + '"/></linearGradient>'; }).join('') + '</defs>';
    s += '<rect x="-400" y="-400" width="2850" height="1800" fill="url(#oj1)"/><circle cx="330" cy="120" r="95" fill="#fff0c0"/><circle cx="1790" cy="130" r="58" fill="#e9dfc0"/><circle cx="1772" cy="118" r="12" fill="#cfc39c"/><circle cx="1808" cy="146" r="8" fill="#cfc39c"/><circle cx="1960" cy="60" r="20" fill="#d9a441"/>';
    for (var i = 0; i < 60; i++) s += '<circle cx="' + (1430 + (i * 97) % 900) + '" cy="' + (-120 + (i * 53) % 400) + '" r="' + (1.200 + i % 3) + '" fill="#fbe9c4" opacity="' + (i % 2 ? .9 : .5) + '"/>';
    s += pa('M700 330l70-120h150l40 70 60-20 50 70zM1180 330l60-90h120l70 90z', night(mix('#b9562f', '#8a7a48', k * .6)), ' opacity=".75"') + ridge(-400, 2450, 300, 26, 1500, 'url(#oja)', 1) + ridge(-400, 2450, 540, 30, 1500, 'url(#ojb)', 2) + ridge(-400, 2450, 660, 26, 1500, 'url(#ojc)', 4) + ridge(-400, 2450, 905, 24, 1500, 'url(#ojd)', 3);
    return s;
  }
  function tall() {
    var k = P.n / 14, B = ['#a9b060', '#8fa052', '#7a8f48', '#6a8040'], s = '<defs><linearGradient id="oj2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1f3f"/><stop offset=".16" stop-color="#3f3258"/><stop offset=".3" stop-color="#a8503c"/><stop offset="1" stop-color="#f0a35c"/></linearGradient></defs><rect x="-700" y="-300" width="1800" height="2100" fill="url(#oj2)"/>', i;
    for (i = 0; i < 46; i++) s += '<circle cx="' + ((i * 71) % 620 - 110) + '" cy="' + ((i * 43) % 300 - 60) + '" r="' + (.8 + i % 3 * .5) + '" fill="#fbe9c4" opacity="' + (i % 2 ? .9 : .5) + '"/>';
    s += '<circle cx="66" cy="86" r="30" fill="#e9dfc0"/><circle cx="57" cy="80" r="6" fill="#cfc39c"/><circle cx="346" cy="60" r="11" fill="#d9a441"/>';
    ['#4a2c4e', '#5c3040', '#8f4434', '#a84f34', '#b95a38', '#c4653c', '#cc7042', '#d27b48', '#d98a52', '#e09a5c', '#c98a4e'].forEach(function (c, i) { s += ridge(-700, 1100, 215 + i * 112, 15, 1800, mix(c, B[i % 4], i < 2 ? k * .2 : k * .7), i + 1); });
    return s;
  }
  var HOME = { wide: [610, 452, 2.7], tall: [212, 1322, 1.35] };
  function home(name) {   // the hut and the tree: at the end it has flowers and no glass
    var h = HOME[name], x = h[0], y = h[1], z = h[2], done = P.won.c14, t = root.OHCAST.tree(x, y, z, done); if (done) return t;
    return pa('M' + (x - 44 * z) + ' ' + y + 'v' + -36 * z + 'l' + 44 * z + ' ' + -34 * z + ' ' + 44 * z + ' ' + 34 * z + 'v' + 36 * z + 'z', '#cdeae0', ' opacity=".5"') + t + '<path d="M' + (x - 44 * z) + ' ' + y + 'v' + -36 * z + 'l' + 44 * z + ' ' + -34 * z + ' ' + 44 * z + ' ' + 34 * z + 'v' + 36 * z + 'zM' + (x - 44 * z) + ' ' + (y - 36 * z) + 'h' + 88 * z + 'M' + (x - 22 * z) + ' ' + y + 'v' + -53 * z + 'M' + (x + 22 * z) + ' ' + y + 'v' + -53 * z + '" fill="none" stroke="#2c8c8a" stroke-width="' + 1.7 * z + '"/>';
  }
  // what stands there from the start, and what every stop adds (4th or 5th: the stop)
  var W = [['rocket', 118, 648, 1.9], ['tents', 70, 905, 1.2], ['canyon', 1010, 652, 1.5], ['mountain', 1240, 338, 1.7], ['arches', 870, 340, 1.3], ['port', 1900, 690, 1.7], ['cairn', 1190, 960, 1], ['obelisk', 1640, 930, 1.2], ['crater', 860, 975, 1.1],
    ['domes', 322, 652, 1.6, 'c1'], ['telescope', 505, 648, 1.4, 'c2'], ['greenhouse', 420, 960, 1.4, 'c3'], ['pump', 690, 662, 1.3, 'c4'], ['tower', 1195, 655, 1.5, 'c5'], ['pines', 735, 975, 1.2, 'c6'], ['mill', 1440, 668, 1.4, 'c7'], ['trees', 1080, 975, 1.2, 'c8'], ['moon', 1905, 330, .9, 'c9'], ['skyline', 1650, 668, 1.4, 'c10'], ['hall', 1480, 330, 1.3, 'c11'], ['tower', 1350, 345, 1.2, 'c12'], ['sea', 575, 520, 1.9, 'c13'], ['flowers', 760, 552, 1.3, 'c14'], ['flowers', 330, 500, 1.3, 'c14']];
  var T = [['rocket', 40, 1326, 1], ['canyon', 236, 868, .7], ['cairn', 196, 618, .7], ['port', 205, 268, .7], ['obelisk', 214, 1062, .6],
    ['domes', 172, 1160, .8, 'c1'], ['telescope', 160, 1015, .7, 'c2'], ['greenhouse', 196, 1210, .6, 'c3'], ['pump', 160, 728, .7, 'c4'], ['tower', 206, 640, .7, 'c5'], ['pines', 176, 566, .7, 'c6'], ['mill', 238, 345, .6, 'c7'], ['trees', 182, 512, .7, 'c8'], ['moon', 380, 160, .45, 'c9'], ['skyline', 248, 474, .7, 'c10'], ['hall', 214, 735, .6, 'c11'], ['tower', 186, 872, .7, 'c12'], ['sea', 338, 1190, .8, 'c13'], ['flowers', 130, 1345, .6, 'c14'], ['flowers', 316, 1345, .6, 'c14']];
  function put(l) { return l.filter(function (t) { return !t[4] || P.won[t[4]]; }).sort(function (a, b) { return a[2] - b[2]; }).map(thing).join(''); }
  P.wide = { w: 2048, h: 1000, get bleed() { return night('#b9562f'); }, start: [130, 790], stops: [[270, 850], [440, 762], [610, 866], [790, 770], [975, 866], [1160, 770], [1350, 862], [1540, 775], [1725, 850], [1880, 760], [1760, 520], [1500, 430], [1250, 500], [990, 420]],
    boss: { 2: [545, 742, 125], 6: [1290, 738, 125], 10: [1845, 470, 125], 13: [885, 500, 132] }, signs: [[282, 720], [1015, 720], [1600, 600], [1050, 575]], quiet: [[480, 250, 740, 470]], under: function () { return sky(wide()) + put(W) + home('wide'); }, over: function () { return ''; } };
  P.tall = { w: 402, h: 1440, get bleed() { return night('#c98a4e'); }, start: [96, 1318], stops: [[92, 1180], [66, 1036], [128, 896], [74, 752], [130, 608], [72, 466], [126, 322], [206, 186], [312, 284], [334, 436], [274, 584], [328, 738], [324, 900], [276, 1058]],
    boss: { 2: [42, 906, 92], 6: [42, 334, 92], 10: [358, 596, 92], 13: [354, 1072, 98] }, signs: [[196, 985], [206, 692], [218, 412], [222, 800]], quiet: [[150, 1220, 276, 1330]], under: function () { return sky(tall()) + put(T) + home('tall'); }, over: function () { return ''; } };
  root.OHPLACE = P;
})(window);

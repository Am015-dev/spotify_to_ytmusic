// ===================== comic.js: everything that is not a bird, in the birds' own hand: food, eggs, nests, cards, landscapes, title; and the birds' reactions =====================
var CK = TK, CXG = '<g stroke="' + INKC + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">';
function cSVG(s, vb, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="' + (vb || '0 0 40 40') + '" aria-hidden="true">' + CXG + s + '</g></svg>'; }
// ---- pictures as files made on the spot: each bird is drawn once and then shared by every card that shows it
var TURL = {};
function svgURL(key, make) {
  if (TURL[key]) return TURL[key];
  var s = make(); if (!s) return '';
  try { TURL[key] = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); } catch (e) { TURL[key] = 'data:image/svg+xml,' + encodeURIComponent(s); }
  return TURL[key];
}
function toonURL(id, mood) { return svgURL(id + '|' + (mood || ''), function () { return toonSVG(id, mood); }); }
// the bird alone, without its ground: portraits, title, map
function toonCut(id, mood) {
  var d = toonSpec(id); if (!d) return ''; if (mood) d.mood = mood; if (d.cap === 1) d.cap = d.c2;
  return '<g stroke="' + INKC + '" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">' + toonBird(d) + '</g>';
}
function cutURL(id) { return svgURL('cut|' + id, function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -20 220 208">' + toonCut(id) + '</svg>'; }); }
// ---- small helpers
function hashHue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 360; }
function famOf(id) { var b = PP.B[id]; return b ? b.n.split(' ').pop() : ''; }
function foodIcon(f, cls) { return '<span class="fi ' + (cls || '') + '" data-food="' + f + '">' + foodSVG(f) + '</span>'; }
// ---- food: the thing itself, the same on dice, in the supply and on cards
var CFOOD = {
  grub: CK.p('M5 27 Q3 17 11 17 Q14 11 20 15 Q26 11 29 17 Q37 18 35 27 Q34 32 28 31 H12 Q6 32 5 27Z', '#9bd35c') + CK.l('M12 18 Q10 24 13 30 M20 16 Q18 23 20 31 M28 18 Q30 24 27 30', 1.9) + CK.l('M8 17 L6 10 M13 15 L14 9', 2.2) + CK.c(9, 23, 1.7, INKC, CK.NS),
  seed: CK.p('M20 37 V16', 'none') + [[20, 9, 0], [12, 16, -34], [28, 16, 34], [12, 26, -34], [28, 26, 34]].map(function (q) { return CK.e(q[0], q[1], 4.8, 7.4, '#ffc53d', q[2]); }).join(''),
  fish: CK.p('M27 20 L37 11 Q34 20 37 29Z', '#3f9fd6') + CK.p('M3 21 Q13 7 28 20 Q13 34 3 21Z', '#6cc4ef') + CK.l('M17 14 Q21 20 17 27', 1.9) + CK.c(10, 19, 2.6, '#ffffff', ' stroke-width="1.6"') + CK.c(9.6, 19, 1.1, INKC, CK.NS),
  berry: CK.l('M13 22 Q14 10 24 6 M27 22 Q26 12 24 6', 2.4) + CK.p('M24 6 Q34 2 37 9 Q29 13 24 6Z', '#7cc35c') + CK.c(13, 27, 8.4, '#b05ad0') + CK.c(28, 27, 8.4, '#b05ad0') + CK.l('M9 25 Q10 22 13 22 M24 25 Q25 22 28 22', 2, '#ffffff'),
  rodent: CK.l('M31 27 Q39 27 36 17', 2.4) + CK.p('M4 28 Q8 13 20 14 Q34 15 33 28 Q32 32 28 32 H9 Q4 32 4 28Z', '#b7b0c4') + CK.c(19, 13, 5.6, '#ffc2cf') + CK.c(11, 23, 1.7, INKC, CK.NS) + CK.c(4.6, 28, 2, '#ff8fae', ' stroke-width="1.6"') + CK.l('M10 28 L16 29 M10 29 L15 32', 1.4)
};
var CFC = { grub: '#9bd35c', seed: '#ffc53d', fish: '#6cc4ef', berry: '#b05ad0', rodent: '#b7b0c4' };
function foodSVG(f) {
  if (f === 'any') return cSVG(['seed', 'fish', 'berry', 'rodent', 'grub'].map(function (k, i) { var a = (i * 72 - 90) * Math.PI / 180, b = a + 72 * Math.PI / 180, p = function (t) { return (20 + 17 * Math.cos(t)).toFixed(1) + ' ' + (20 + 17 * Math.sin(t)).toFixed(1); }; return '<path d="M20 20L' + p(a) + 'A17 17 0 0 1 ' + p(b) + 'Z" fill="' + CFC[k] + '"/>'; }).join('') + CK.c(20, 20, 6, '#fffdf5'));
  if (f === 'gs') return cSVG(CK.g(CFOOD.grub, -1, -2, .6) + CK.g(CFOOD.seed, 17, 15, .6) + CK.l('M31 5 L9 36', 2.2));
  return cSVG(CFOOD[f] || '');
}
// ---- eggs: every bird lays its own colour
var EGGC = ['#bfe8f7', '#ffe39c', '#ffc9d6', '#cdeebb', '#e2d2f8', '#ffd9b3'];
function eggCol(id) { return EGGC[hashHue(id || 'x') % EGGC.length]; }
function eggSVG(col) { return '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.800c4 0 7.3 6 7.3 12.200S14 22.2 10 22.2 2.700 20 2.700 14 6 1.800 10 1.800z" fill="' + (col || EGGC[0]) + '" stroke="' + INKC + '" stroke-width="2.200"/><g fill="' + INKC + '"><circle cx="7.200" cy="11" r="1.200"/><circle cx="12.600" cy="15.500" r="1.400"/><circle cx="11.600" cy="7.600" r="1"/></g></svg>'; }
function eggIcon(cls, col) { return '<span class="egi ' + (cls || '') + '">' + eggSVG(col) + '</span>'; }
function cubeSVG() { return cSVG(CK.p('M16 3 L28 9.500 V22.500 L16 29 L4 22.500 V9.500Z', '#e9604c') + CK.p('M16 3 L28 9.500 L16 16 L4 9.500Z', '#ff9a80') + CK.l('M16 16 V29', 2.6), '0 0 32 32', 'cubei'); }
// ---- nests: five homes, told apart by shape; the eggs laid lie in them
function nestPic(n, eggs, col) {
  var e = '', k = Math.min(3, eggs || 0), i, y = { bowl: 17, cavity: 21, ground: 22, platform: 15, star: 22 }[n] || 18, sc = n === 'cavity' ? .32 : .44;
  for (i = 0; i < k; i++) e += CK.g('<path d="M0 -16C9 -16 13 -4 13 4C13 12 8 16 0 16C-8 16 -13 12 -13 4C-13 -4 -9 -16 0 -16Z" fill="' + col + '" stroke-width="5.500"/>', 20 + (i - (k - 1) / 2) * (n === 'cavity' ? 7 : 9.5), y, sc, (i - (k - 1) / 2) * 12);
  var s = {
    bowl: e + CK.p('M4 19 Q6 36 20 36 Q34 36 36 19 Q20 27 4 19Z', '#d99a55') + CK.l('M9 26 L17 29 M15 32 L27 28 M27 24 L32 27', 1.9),
    cavity: CK.p('M8 38 Q11 20 8 3 H32 Q29 20 32 38Z', '#b9794a') + CK.c(20, 20, 9.4, '#4b2f36') + e + CK.l('M12 10 V15 M28 27 V33', 1.9),
    ground: CK.l('M7 25 L4 13 M11 23 L11 10 M31 24 L35 12 M28 22 L28 11', 2.6, '#5fa84c') + e + CK.p('M2 28 Q20 22 38 28 Q39 36 20 36 Q1 36 2 28Z', '#e8c988') + CK.c(10, 31, 2.8, '#b7b0c4', ' stroke-width="1.900"') + CK.c(29, 32, 2.8, '#b7b0c4', ' stroke-width="1.900"'),
    platform: e + CK.l('M3 24 L37 27 M4 30 L36 23 M6 34 L35 31', 6.4) + CK.l('M3 24 L37 27 M4 30 L36 23 M6 34 L35 31', 2.8, '#d99a55'),
    star: CK.p('M20 2.500 L25.300 14 L37.500 15.200 L28.300 23.600 L31 36 L20 29.500 L9 36 L11.700 23.600 L2.500 15.200 L14.700 14Z', '#ffcf3f') + e,
    none: CK.p('M4 19 Q6 36 20 36 Q34 36 36 19 Q20 27 4 19Z', '#e6dfd2') + CK.l('M8 8 L32 36', 3.4, '#e8463c')
  };
  return cSVG(s[n] || s.star);
}
function nestSVG(n) { return nestPic(n, 0); }
function nestIcon(n) { return '<span class="nsi" title="' + NESTN[n] + '">' + nestPic(n, 0) + '</span>'; }
var NESTN = { bowl: 'bowl nest', cavity: 'hole nest', ground: 'ground nest', platform: 'platform nest', star: 'any nest', none: 'no nest' };
// ---- the four actions
var CWING = CK.p('M4 30 Q2 16 14 8 Q22 3 33 5 Q35 9 31 12 Q35 14 30 18 Q32 21 26 23 Q25 28 17 28 Q11 30 4 30Z', '#6cc4ef') + CK.l('M13 19 L29 12 M13 23 L28 18', 2);
function actIcon(k) {
  if (k === 'food') return foodIcon('any'); if (k === 'eggs') return eggIcon();
  if (k === 'cards') return cSVG(CK.g(CK.p('M-9 -13 H9 V13 H-9Z', '#ff8a6b'), 14, 21, 1, -14) + CK.g(CK.p('M-9 -13 H9 V13 H-9Z', '#fffdf5') + CK.c(-1, -3, 4.6, '#6cc4ef', ' stroke-width="2"') + CK.p('M-5 -3 L-9 -1 L-5 0Z', '#ffb52e', ' stroke-width="1.6"'), 25, 19, 1, 10), 0, 'ai4');
  return cSVG(CWING, 0, 'ai4');
}
// ---- pictures by slot name: the only pictures are ours
function cardBackSVG() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect x="-100" y="-100" width="300" height="340" fill="#ff9a80"/><g stroke="' + INKC + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M50 14C74 14 90 48 90 80C90 108 72 124 50 124C28 124 10 108 10 80C10 48 26 14 50 14Z" fill="#fff3d6"/><path d="M11 74 L24 64 L36 75 L50 64 L63 75 L76 64 L89 74" fill="none"/>' + CK.c(40, 50, 9, '#fff') + CK.c(59, 49, 10, '#fff') + CK.c(38, 51, 3.4, INKC, CK.NS) + CK.c(57, 50, 3.800, INKC, CK.NS) + '</g></svg>'; }
function artHTML(stem, cls) {
  var u = '';
  if (stem.slice(0, 5) === 'bird-') u = toonURL(stem.slice(5)); else if (stem === 'card-back') u = svgURL(stem, cardBackSVG);
  else if (stem.slice(0, 5) === 'nest-') return '<span class="art ' + (cls || '') + '">' + nestPic(stem.slice(5), 0) + '</span>';
  else if (stem === 'bg-title' || stem === 'bg-result') u = svgURL(stem, function () { return landSVG(stem === 'bg-title'); });
  else if (stem.slice(0, 5) === 'food-') return foodIcon(stem.slice(5), cls);
  return u ? '<img class="art toon ' + (cls || '') + '" alt="" draggable="false" data-toon="' + stem + '" src="' + u + '">' : '';
}
// ---- landscapes: pale, flat, with a soft line, so the birds in front keep the attention
function bush(x, y, k, f, st) { return '<path d="' + CK.tf('M-34 0 Q-46 -22 -24 -30 Q-20 -54 4 -48 Q28 -54 32 -30 Q48 -20 34 0Z', x, y, k) + '" fill="' + f + '" stroke="' + st + '"/>'; }
function tree(x, y, k, f, st) { return '<path d="' + CK.tf('M-6 0 L-4 -40 L4 -40 L6 0Z', x, y, k) + '" fill="#dcb98c" stroke="' + st + '"/>' + bush(x, y - 30 * k, k * .92, f, st); }
function fir(x, y, k, f, st) { return '<path d="' + CK.tf('M-5 0 L-5 -14 L5 -14 L5 0Z', x, y, k) + '" fill="#dcb98c" stroke="' + st + '"/><path d="' + CK.tf('M-30 -12 L-16 -38 L-22 -38 L-9 -62 L-14 -62 L0 -90 L14 -62 L9 -62 L22 -38 L16 -38 L30 -12Z', x, y, k) + '" fill="' + f + '" stroke="' + st + '"/>'; }
function cloudP(x, y, k) { return '<path d="' + CK.tf('M-40 8 Q-54 4 -46 -8 Q-42 -20 -26 -16 Q-14 -34 6 -26 Q22 -34 32 -18 Q50 -18 46 -2 Q50 10 34 8Z', x, y, k) + '" fill="#ffffff" stroke="#c9d8dc"/>'; }
function reedP(x, y, k, st) { return '<path d="' + CK.tf('M0 0 Q-3 -40 2 -70 M12 0 Q14 -30 10 -52', x, y, k) + '" fill="none" stroke="' + st + '"/><path d="' + CK.tf('M-3 -70 Q-3 -92 2 -92 Q8 -92 7 -70Z', x, y, k) + '" fill="#c99a6c" stroke="' + st + '"/>'; }
function landWrap(s, w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice"><g stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + s + '</g></svg>'; }
function rowScene(h) {
  var s = '', i, R = function (d, f, st) { return '<path d="' + d + '" fill="' + f + '" stroke="' + (st || 'none') + '"/>'; };
  if (h === 0) {
    var a = '#93b97f';
    s = R('M0 0H1500V280H0Z', '#e6f3da') + R('M-10 150 Q200 96 460 140 T1000 128 T1510 140 V290 H-10Z', '#d5eac4', a);
    for (i = 0; i < 12; i++) s += i % 3 === 1 ? fir(60 + i * 128, 206 + i % 2 * 8, 1.5, '#b9dba4', a) : tree(60 + i * 128, 206 + i % 2 * 8, 1.5, i % 3 ? '#c6e3b0' : '#bfdfa9', a);
    s += R('M-10 206 Q300 184 700 206 T1510 200 V290 H-10Z', '#c4e0af', a); for (i = 0; i < 16; i++) s += CK.l('M' + (40 + i * 95) + ' 258 l-7 -15 M' + (46 + i * 95) + ' 258 l1 -19 M' + (52 + i * 95) + ' 258 l8 -14', 3, a);
  } else if (h === 1) {
    var b = '#d3ad5c';
    s = R('M0 0H1500V280H0Z', '#fff4d6') + CK.c(1240, 66, 34, '#ffe79a', ' stroke="' + b + '"') + cloudP(330, 60, 1.2) + cloudP(860, 46, 1) + R('M-10 150 Q220 86 520 136 T1080 120 T1510 146 V290 H-10Z', '#fdeab8', b);
    [190, 700, 1130].forEach(function (x, n) { s += R(CK.tf('M-34 0 Q-38 -44 0 -58 Q38 -44 34 0Z', x, 190, 1 + n % 2 * .2), '#ffdc86', b) + CK.l(CK.tf('M-32 -14 Q0 -4 32 -14 M-14 -48 Q-22 -26 -20 -8 M12 -50 Q22 -26 18 -8', x, 190, 1 + n % 2 * .2), 3, b); });
    for (i = 0; i < 7; i++) s += R('M' + (900 + i * 32) + ' 198 v-34 h9 v34Z', '#fff7e2', b); s += CK.l('M890 176 H1112 M890 188 H1112', 3, b);
    s += R('M-10 198 Q340 176 760 200 T1510 192 V290 H-10Z', '#fae09c', b); for (i = 0; i < 17; i++) s += CK.l('M' + (30 + i * 90) + ' 262 l-6 -20 M' + (36 + i * 90) + ' 262 l2 -26 M' + (42 + i * 90) + ' 262 l9 -18', 3, b) + (i % 3 === 0 ? CK.c(38 + i * 90, 232, 6, i % 2 ? '#ffb3a0' : '#fffdf5', ' stroke="' + b + '"') : '');
  } else {
    var c = '#7db7cc';
    s = R('M0 0H1500V280H0Z', '#e6f5fa') + cloudP(420, 48, 1.1) + cloudP(1130, 56, 1.2) + R('M-10 112 Q220 84 520 108 T1100 102 T1510 110 V140 H-10Z', '#d8ecd6', c) + R('M-10 126 H1510 V290 H-10Z', '#cbe9f4', c);
    for (i = 0; i < 22; i++) s += CK.l('M' + (20 + i * 70) + ' ' + (150 + i % 4 * 30) + ' q12 -9 24 0 t24 0', 3, '#ffffff');
    s += R('M690 158 Q740 176 800 158 L786 178 H706Z', '#ffcf9e', c) + CK.l('M742 158 V92', 3, c) + R('M746 96 Q786 116 784 148 H746Z', '#ffffff', c);
    [40, 90, 460, 1010, 1060, 1400, 1450].forEach(function (x, n) { s += reedP(x, 262 - n % 2 * 20, 1.3, c); }); [240, 590, 900, 1240].forEach(function (x, n) { s += R(CK.tf('M0 0 L26 -8 A28 11 0 1 1 14 -11Z'.replace(/A28 11 0 1 1 14 -11/, 'Q44 6 0 12 Q-34 8 -28 -4 Q-14 -16 14 -11'), x, 232 - n % 2 * 18, 1.1), '#bfe0b0', c); });
  }
  return landWrap(s, 1500, 280);
}
// the journey map in the same colours: its muted inks turn fresh, its thin line becomes ours. '%' marks what is already comic (the birds)
function fresh(h) {
  var v = parseInt(h.slice(1), 16), R = (v >> 16) / 255, Gr = (v >> 8 & 255) / 255, Bl = (v & 255) / 255, mx = Math.max(R, Gr, Bl), mn = Math.min(R, Gr, Bl), l = (mx + mn) / 2, d = mx - mn, sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, hu = !d ? 0 : mx === R ? ((Gr - Bl) / d + 6) % 6 : mx === Gr ? (Bl - R) / d + 2 : (R - Gr) / d + 4;
  if (l < .2) return INKC; sat = Math.min(.82, sat * 1.25); l = l + (.86 - l) * .42;
  var c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs(hu % 2 - 1)), m = l - c / 2, q = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(hu) % 6];
  return '#' + q.map(function (n) { return ('0' + Math.round((n + m) * 255).toString(16)).slice(-2); }).join('');
}
function inkWrap(s) { return '<g stroke="' + INKC + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' + s.replace(/#[0-9a-f]{6}/g, fresh).replace(/%/g, '#') + '</g>'; }
// the title's and the result's place: the three habitats side by side under one sky
function landSVG(title) {
  var a = '#93b97f', b = '#d3ad5c', c = '#7db7cc', R = function (d, f, st) { return '<path d="' + d + '" fill="' + f + '" stroke="' + (st || 'none') + '"/>'; }, s = R('M-400 -400H2400V1500H-400Z', '#eaf6fa') + CK.c(1000, 300, 250, '#fff6d8', CK.NS) + CK.c(1000, 300, 150, '#ffeaa6', CK.NS), i;
  s += cloudP(330, 170, 3) + cloudP(1560, 130, 3.4) + cloudP(1010, 80, 1.8);
  s += R('M-400 640 Q0 470 500 590 Q800 660 1100 560 Q1500 450 2400 610 V1500 H-400Z', '#dcefcb', a);
  [40, 190, 330, 480].forEach(function (x, n) { s += n % 2 ? fir(x, 640, 3, '#c0dfac', a) : tree(x, 650, 3, '#c9e5b5', a); });
  [1420, 1720].forEach(function (x, n) { s += R(CK.tf('M-34 0 Q-38 -44 0 -58 Q38 -44 34 0Z', x, 640, 2.6), '#ffe29a', b) + CK.l(CK.tf('M-32 -14 Q0 -4 32 -14 M-14 -48 Q-22 -26 -20 -8 M12 -50 Q22 -26 18 -8', x, 640, 2.6), 3, b); });
  s += R('M-400 720 Q200 600 760 700 T1500 690 T2400 700 V1500 H-400Z', '#fdeab8', b) + R('M-400 860 Q300 760 900 840 T2400 800 V1500 H-400Z', '#cbe9f4', c);
  for (i = 0; i < 26; i++) s += CK.l('M' + (-60 + i * 88) + ' ' + (900 + i * 37 % 180) + ' q18 -12 36 0 t36 0', 5, '#ffffff');
  [60, 130, 1830, 1900, 1960].forEach(function (x, n) { s += reedP(x, 1010 + n % 2 * 30, 3, c); });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1120" preserveAspectRatio="xMidYMid slice"><g stroke-width="5" stroke-linejoin="round" stroke-linecap="round">' + s + '</g></svg>';
}
// ---- the players and the journey map's birds
var CPLAYER = {};
function playerBird(who) { if (CPLAYER[who]) return CPLAYER[who]; var sp = PP_PLACE.species(who); return CPLAYER[who] = birdOf(sp); }
function birdOf(sp) { var b = PP.DATA.birds.filter(function (x) { return x.n.split(' ').pop() === sp; })[0]; return b ? b.id : 'dawn-bluebird'; }
// ---- a card: name, habitats, cost, points, nest, egg limit, power and its kind, in the same order and place wherever it lies
var KINDW = { brown: 'Row used', white: 'When played', pink: "Rival's turn", none: 'No power' };
function kindIcon(k) { return cSVG(k === 'brown' ? CK.p('M20 4 A16 16 0 1 0 36 20 H28 A8 8 0 1 1 20 12 V19 L33 8 L20 -1Z', '#e0a268') : k === 'pink' ? CK.p('M4 18 Q4 6 20 6 Q36 6 36 18 Q36 30 20 30 L9 37 L11 28 Q4 25 4 18Z', '#ff9ebd') : k === 'white' ? CK.p('M20 2 L25 13 L37 12 L29 21 L35 32 L23 29 L15 38 L14 26 L3 21 L14 15Z', '#fffdf5') : CK.p('M8 20 H32', 'none'), '-1 -3 42 44'); }
function habDots(b) { if (b.h.length > 2) return '<span class="hbs"><span class="hb hA">Any habitat</span></span>'; return '<span class="hbs">' + b.h.split('').map(function (x) { return '<span class="hb h' + x + '">' + HABW[x] + '</span>'; }).join('') + '</span>'; }
function badges(b, st) { return '<span class="vp vpb" title="' + b.p + (b.p === 1 ? ' point' : ' points') + '"><b>' + b.p + '</b></span>' + nestBadge(b, st); }
function nestBadge(b, st) {
  var n = st ? st.eggs || 0 : 0;
  return '<span class="nst' + (n ? ' has' : '') + '" title="' + NESTN[b.nest] + (b.e ? ', holds ' + b.e + (b.e === 1 ? ' egg' : ' eggs') : '') + '">' + nestPic(b.nest, n, eggCol(b.id)) + (b.e ? '<b>' + (st ? n + '/' : '') + b.e + '</b>' : '') + '</span>';
}
function powerHTML(id) { var sp = shortPower(id), k = sp.col || 'none'; return '<div class="bk-pw ' + k + '">' + (k === 'none' ? '' : kindIcon(k)) + '<span>' + (sp.when ? '<b class="kl">' + sp.when + ':</b><b class="ks">' + (k === 'brown' ? 'Row used:' : k === 'pink' ? '' : sp.when + ':') + '</b> ' : '') + esc(k === 'pink' ? cap1(sp.txt) : sp.txt) + '</span></div>'; }
function costItems(b) {   // the food you pay; "/" = one or the other
  return b.c.map(function (s) { if (s === '*') return '<span class="ci">' + foodIcon('any') + '</span>'; return '<span class="ci">' + s.split('|').map(function (f) { return foodIcon(f); }).join('<em>or</em>') + '</span>'; }).join('');
}
function costWords(b) { return b.c.length ? b.c.map(function (s) { return s === '*' ? 'any food' : s.split('|').join(' or '); }).join(', ') : 'free'; }
function factsHTML(b) { return habDots(b) + '<div class="bk-cost" title="Costs ' + esc(costWords(b)) + '">' + (b.c.length ? costItems(b) : '<span class="ci free">Free</span>') + '</div>'; }
function cardAria(id, st) { var b = B[id], sp = shortPower(id); return esc(b.n + ', ' + b.p + (b.p === 1 ? ' point' : ' points') + ', ' + b.h.split('').map(function (x) { return HABW[x]; }).join(' or ') + ', costs ' + costWords(b) + ', ' + NESTN[b.nest] + (b.e ? ', holds ' + b.e + ' eggs' : '') + (st ? ', ' + (st.eggs || 0) + ' laid' : '') + ', ' + (sp.when ? sp.when + ': ' : '') + sp.txt); }
function bigCardHTML(id, attrs, extra, cls) {
  var b = B[id];
  return '<div class="bc big ' + (cls || '') + '" ' + (attrs || '') + ' aria-label="' + cardAria(id) + '"><div class="bk-pic">' + artHTML('bird-' + id) + badges(b) + '</div><div class="bk-body"><span class="bk-nm">' + esc(b.n) + '</span><div class="bk-f">' + factsHTML(b) + '</div>' + powerHTML(id) + (extra || '') + '</div></div>';
}
function shy(w) { return esc(w).replace(/^(Wood|Tree|Meadow|King|Night|Nut|Sand|Black|Blue|Humming|Mocking|Spoon|Road|Chicka|Turn|Fly|Cormo|Mergan|Part|Bobo|Gros|Tit|Phea|Hawk|Para|Pin|War|Wax|Star|Mag|Wag|Cat|Star)(?=[a-z]{3,})/, '$1&shy;'); }   // on the phone's small cards a long name breaks at its joint
function longPart(w) { return Math.max.apply(null, shy(w).split('&shy;').map(function (x, i, a) { return x.length + (i < a.length - 1 ? 1 : 0); })); }   // its longest line, hyphen included
function tintOf(b) { return '--hab:linear-gradient(90deg,' + b.h.split('').map(function (x, i, a) { return 'var(--' + x + ') ' + Math.round(i * 100 / a.length) + '% ' + Math.round((i + 1) * 100 / a.length) + '%'; }).join(',') + ')'; }
function cardHTML(id, size, st, attrs) {
  if (size === 'hand' || size === 'big') return bigCardHTML(id, attrs);
  var b = B[id], pw = PP.power(id), k = pw.col || 'none';
  if (size === 'tray') return '<div class="bc mini" ' + (attrs || '') + ' aria-label="' + cardAria(id) + '"><div class="pic bk-pic">' + artHTML('bird-' + id) + badges(b) + '</div><div class="bk-body" style="' + tintOf(b) + '"><span class="nm bk-nm"><i>' + esc(b.n.split(' ')[0]) + ' </i>' + esc(b.n.split(' ').slice(1).join(' ')) + '</span><div class="bk-f">' + factsHTML(b) + '</div>' + powerHTML(id) + '</div></div>';
  var nm = b.n.split(' '), more = st ? (st.cache ? '<span class="mt f" title="' + st.cache + ' stored food">' + foodIcon('any') + '<b>' + st.cache + '</b></span>' : '') + (st.tuck ? '<span class="mt t" title="' + st.tuck + ' tucked cards"><i class="cardback"></i><b>' + st.tuck + '</b></span>' : '') : '';
  return '<div class="bc on-board" ' + (attrs || '') + ' aria-label="' + cardAria(id, st) + '"><div class="pic bk-pic">' + artHTML('bird-' + id) + badges(b, st || {}) + (more ? '<div class="meta">' + more + '</div>' : '') + '</div><div class="bk-body k-' + k + '" style="' + tintOf(b) + '"><span class="bnm bk-nm' + (longPart(nm[nm.length - 1]) > 7 ? ' xl' : longPart(nm[nm.length - 1]) > 6 ? ' lg' : '') + '"><i>' + esc(nm.slice(0, -1).join(' ')) + ' </i>' + shy(nm.pop()) + '</span><div class="bk-f">' + factsHTML(b) + '<span class="bk-k" title="' + KINDW[k] + '">' + (k === 'none' ? '' : kindIcon(k)) + '</span></div><div class="stl">' + nestBadge(b, st || {}) + (k === 'none' ? '' : '<span class="bk-k">' + kindIcon(k) + '</span>') + '</div></div></div>';
}
function showCard(id, st, extra) { hideHelp();
  var b = B[id], el = $('#pop');
  var facts = '<div class="facts"><span>' + nestIcon(b.nest) + esc(cap1(NESTN[b.nest])) + (b.e ? ', holds ' + b.e + (b.e === 1 ? ' egg' : ' eggs') : '') + '</span>' + (st ? '<span>' + eggIcon('', eggCol(id)) + (st.eggs || 0) + ' laid</span>' + (st.cache ? '<span>' + foodIcon('any') + st.cache + ' stored food</span>' : '') + (st.tuck ? '<span><i class="cardback"></i>' + st.tuck + ' tucked</span>' : '') : '') + '</div>';
  el.innerHTML = '<div class="card" role="dialog" aria-label="' + esc(b.n) + '">' + bigCardHTML(id, '', facts, 'insp') + '<div class="acts">' + (extra || '') + '<button type="button" class="btn pri" data-a="popx">Close</button></div></div>';
  el.hidden = false;
}
// ---- comic relief: a bird that plays, lays, finds or misses pulls a face for half a second. Nothing waits for it.
function react(el, mood, move) {
  if (!el || UI.fast) return; try { if (GX.reduced()) return; } catch (e) { }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var im = el.querySelector('img[data-toon^="bird-"]'); if (!im) return; var id = im.dataset.toon.slice(5), was = toonURL(id);
  im.src = toonURL(id, mood); im.classList.remove('rx-hop', 'rx-shake', 'rx-squash'); void im.offsetWidth; im.classList.add('rx-' + move);
  setTimeout(function () { im.src = was; im.classList.remove('rx-' + move); }, 560);
}
function missed(e) { return /miss|no luck|too big|nothing|fail/i.test(e.txt || ''); }
function stepFace(e) {   // called by showStep (flow.js) once the change is on the table
  var el = slotEl(e.seat, e.h, e.c); if (!el || !el.classList.contains('bc')) return;
  if (e.k === 'play') react(el, 'joy', 'squash'); else if (e.k === 'egg' || e.egg) react(el, 'shock', 'hop');
  else if (missed(e)) react(el, 'dizzy', 'shake'); else if (/tuck/.test(e.txt || '')) react(el, 'cross', 'squash'); else if (e.txt && e.txt !== 'skipped') react(el, 'glee', 'hop');
}
// a miss gets one word over the bird, never over the instruction line
var MISSW = ['Missed!', 'So close!', 'Too quick!', 'It was a leaf!'], missN = 0;
function popMiss(el, txt) {   // called by popAt (flow.js)
  if (!/^(missed|no .* in the feeder)/.test(txt)) return;
  var r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'popfx miss'; d.setAttribute('data-volatile', ''); d.textContent = /^no /.test(txt) ? 'Gone!' : MISSW[missN++ % MISSW.length];
  d.style.left = r.left + r.width / 2 + 'px'; d.style.top = Math.max(60, r.top + 6) + 'px'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, Math.max(300, aMs(900)));
}
// a bird on the mat blinks now and then
setInterval(function () { if (!G || document.hidden || UI.busy) return; var a = $$('#mat .bc.on-board'); if (!a.length) return; var el = a[Math.floor(Math.random() * a.length)], im = el.querySelector('img.toon'); if (!im || /rx-/.test(im.className)) return; var id = im.dataset.toon.slice(5), was = im.src; im.src = toonURL(id, 'shut'); setTimeout(function () { im.src = was; }, 150); }, 2600);
// the title: the cast on one branch, over the three habitats
function branchSVG() { return '<svg class="cast cb" viewBox="0 0 600 120" aria-hidden="true"><g stroke="' + INKC + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M620 40 Q420 20 300 44 Q160 66 14 48 Q4 58 16 66 Q180 92 320 70 Q440 52 620 84Z" fill="#b9794a"/><path d="M400 52 Q330 60 280 56 M200 62 Q150 66 110 62" fill="none" stroke="#8a5532" stroke-width="5"/><path d="M90 48 Q60 10 96 4 Q118 24 90 48Z M130 74 Q120 112 152 112 Q166 88 130 74Z M430 34 Q430 2 462 4 Q466 28 430 34Z" fill="#8fcf72"/></g></svg>'; }
function castHTML() { return branchSVG() + ['lantern-owl', 'sun-robin', 'mist-cuckoo', 'tidal-puffin', 'harbour-pelican'].map(function (id, i) { return '<img class="cast c' + i + '" alt="" draggable="false" src="' + cutURL(B[id] ? id : PP.DATA.birds[i].id) + '">'; }).join(''); }
document.documentElement.style.setProperty('--land', 'url("' + svgURL('bg-title', function () { return landSVG(true); }) + '")');
document.documentElement.style.setProperty('--me', 'url("' + svgURL('wait', function () { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 30 206 160">' + toonCut('dawn-bluebird', 'side') + '</svg>'; }) + '")');   // my own bird keeps me company while the panel has little to say
function rowMin() { return window.innerHeight <= 600 ? 52 : window.innerHeight <= 700 ? 70 : G && G.pl.length > 2 ? 74 : 86; }
document.querySelector('.gx-bar h1 .ic').innerHTML = cSVG(CK.g(CK.c(0, 0, 13, '#3f8fe8') + CK.p('M-12 2 L-20 5 L-11 8Z', '#ffb52e') + CK.c(-8, -3, 5, '#fff', ' stroke-width="2"') + CK.c(1, -3, 5.6, '#fff', ' stroke-width="2"') + CK.c(-9, -3, 2, INKC, CK.NS) + CK.c(-1, -3, 2.200, INKC, CK.NS) + CK.p('M2 -12 Q4 -20 10 -18 Q6 -14 9 -10Z', '#3f8fe8'), 22, 22));
// phones: round, goal and both counts on one line
function goalLineHTML() {
  if (UI.mode === 'tutfree' || G.phase === 'over' || !G.goals || !G.goals[G.round]) return '';
  var gid = G.goals[G.round], me = UI.view, best = Math.max.apply(null, G.pl.map(function (p, i) { return i === me ? 0 : PP.goalCount(G, i, gid); }));
  return '<button type="button" class="goalln" data-gx="goalsd"><b>Round ' + (G.round + 1) + '/' + G.rounds + '</b><span>' + esc(PP.GOL[gid].n) + '</span><b>you ' + PP.goalCount(G, me, gid) + ', ' + (G.pl.length > 2 ? 'best' : esc(G.pl[1 - me].name)) + ' ' + best + '</b></button>';
}
function rowMin() { return window.innerHeight <= 600 ? 52 : window.innerHeight <= 700 ? 70 : G && G.pl.length > 2 ? 74 : 86; }   // a habitat row on the phone never gets lower than this
document.querySelector('.gx-bar h1 .ic').innerHTML = cSVG(CK.g(CK.c(0, 0, 13, '#3f8fe8') + CK.p('M-12 2 L-20 5 L-11 8Z', '#ffb52e') + CK.c(-8, -3, 5, '#fff', ' stroke-width="2"') + CK.c(1, -3, 5.6, '#fff', ' stroke-width="2"') + CK.c(-9, -3, 2, INKC, CK.NS) + CK.c(-1, -3, 2.2, INKC, CK.NS) + CK.p('M2 -12 Q4 -20 10 -18 Q6 -14 9 -10Z', '#3f8fe8'), 22, 22));

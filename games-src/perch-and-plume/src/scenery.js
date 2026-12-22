// ===================== scenery.js: ink-and-wash landscape pieces, like the backgrounds of old bird plates. Used by the mat rows (rowScene) and by the
// journey map (place.js). Every piece stands with its foot on (x, y); k = size. Strings of SVG, drawn from a fixed seed, so a picture never changes. =====================
var SCN = (function () {
  var INK = '#3b2c1c', f1 = function (n) { return Math.round(n * 10) / 10; };
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function P(d, c, x) { return '<path d="' + d + '" fill="' + (c || 'none') + '"' + (x ? ' ' + x : '') + '/>'; }
  function poly(a, c, x) { return P('M' + a.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z', c, x); }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 1.4) + '"/>'; }
  function E(x, y, a, b, c, x2) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(a) + '" ry="' + f1(b) + '" fill="' + c + '"' + (x2 ? ' ' + x2 : '') + '/>'; }
  function sh(x, y, a) { return E(x + a * .25, y + 1, a, a * .2, '#3b2c1c', 'opacity=".18" stroke="none"'); }
  function at(x, y, k, s, flip) { return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + (flip ? -k : k) + ' ' + k + ')">' + s + '</g>'; }
  // ---- trees
  var LARCH = ['#a9bf68', '#93ad5c', '#bccb7c'], AUT = ['#c98a35', '#b8622c', '#d8ab48', '#a3482a'];
  function larch(x, y, k, c) {   // tiers of drooping boughs
    var s = sh(4, 0, 22) + P('M-4 0L-3 -26H3L4 0Z', '#7a5a3a'), i, w, t;
    for (i = 0; i < 5; i++) { w = 31 - i * 5.4; t = -16 - i * 20; s += P('M0 ' + (t - 32) + 'Q' + -w * .35 + ' ' + (t - 10) + ' ' + -w + ' ' + t + 'Q' + -w * .7 + ' ' + (t + 7) + ' ' + -w * .5 + ' ' + (t + 1) + 'Q' + -w * .2 + ' ' + (t + 9) + ' 0 ' + (t + 2) + 'Q' + w * .25 + ' ' + (t + 9) + ' ' + w * .5 + ' ' + (t + 1) + 'Q' + w * .75 + ' ' + (t + 7) + ' ' + w + ' ' + t + 'Q' + w * .35 + ' ' + (t - 10) + ' 0 ' + (t - 32) + 'Z', c || LARCH[0]) + L('M' + w * .3 + ' ' + (t - 6) + 'l' + w * .35 + ' 5M' + w * .2 + ' ' + (t - 13) + 'l' + w * .3 + ' 6', INK, 1); }
    return at(x, y, k, s);
  }
  function birch(x, y, k, c) {
    var s = sh(4, 0, 18) + P('M-5 0Q-3 -40 -2 -84H3Q3 -40 6 0Z', '#f5f0e2') + L('M-4 -14h5M0 -28h4M-3 -42h4M0 -56h3M-2 -68h3', INK, 2) + L('M0 -58Q-12 -66 -18 -82M1 -50Q14 -60 20 -76');
    [[-19, -86, 17], [18, -82, 18], [0, -102, 22], [-6, -76, 13], [11, -96, 15]].forEach(function (q) { s += P(leaf(q[0], q[1], q[2]), c || '#b7c777'); });
    return at(x, y, k, s + L('M8 -104q9 2 11 9M20 -80q6 4 6 9M-14 -80q-6 3 -7 8', INK, 1));
  }
  function leaf(x, y, r) { var d = 'M', n = 9, i, a, b, q; for (i = 0; i <= n; i++) { a = i / n * 6.283; q = r * (1 + (i % 2 ? .1 : -.06)); b = [x + Math.cos(a) * q, y + Math.sin(a) * q * .86]; d += (i ? 'Q' + f1(x + Math.cos(a - .35) * q * 1.24) + ' ' + f1(y + Math.sin(a - .35) * q * 1.1) + ' ' : '') + f1(b[0]) + ' ' + f1(b[1]); } return d + 'Z'; }
  function oak(x, y, k, c, nest) {
    var s = sh(6, 0, 34) + P('M-9 0Q-4 -18 -7 -40L-22 -58L-18 -61L-3 -48L0 -66H5L6 -46L22 -60L26 -56L9 -36Q6 -16 12 0Z', '#80603e') + L('M-2 -4Q0 -20 -1 -36M5 -6Q3 -20 4 -32', INK, 1);
    [[-28, -68, 22], [28, -66, 23], [-14, -92, 25], [16, -94, 25], [0, -72, 22]].forEach(function (q) { s += P(leaf(q[0], q[1], q[2]), c); });
    s += L('M30 -84q14 6 14 18M20 -112q14 4 16 14M-30 -84q-10 4 -12 12M4 -78q8 6 16 4', INK, 1.1);
    if (nest) s += P('M-16 -58Q0 -44 16 -58Q14 -46 0 -44Q-14 -46 -16 -58Z', '#b08a52') + P('M-9 -58Q-6 -68 2 -66L9 -70L6 -63Q9 -59 7 -57Z', '#8f6a4a') + L('M-20 -57l38 3M-15 -51l30 -5M-12 -47l22 -2M-17 -60l-6 -3M15 -59l7 -4', INK, 1.1);
    return at(x, y, k, s);
  }
  function stump(x, y, k) { return at(x, y, k, sh(3, 0, 20) + P('M-18 0Q-12 -8 -14 -22H14Q12 -8 20 0Z', '#8a6844') + E(0, -22, 14, 5, '#d9bd8a') + L('M-7 -22a7 2.4 0 1 0 14 0a7 2.4 0 1 0 -14 0M-6 -4l1 -12M6 -4l0 -10', INK, 1)); }
  // ---- plants
  function fern(x, y, k, c) { var s = '', i, a; for (i = -3; i <= 3; i++) { a = i * .42; s += P('M0 0Q' + f1(Math.sin(a) * 14) + ' ' + f1(-22 + Math.abs(i) * 3) + ' ' + f1(Math.sin(a) * 30) + ' ' + f1(-Math.cos(a) * 30) + 'Q' + f1(Math.sin(a) * 22 + 4) + ' ' + f1(-12) + ' 0 0Z', c || '#7f9a4c', 'stroke-width="1"'); } return at(x, y, k, s); }
  function tuft(x, y, k, c) { return at(x, y, k, L('M0 0Q-3 -10 -10 -16M0 0Q-1 -12 -3 -22M0 0Q2 -12 5 -20M0 0Q4 -8 12 -13', c || '#6d6a34', 1.8)); }
  function flower(x, y, k, c) { return at(x, y, k, L('M0 0Q1 -9 0 -17M0 -6q5 -2 6 -6', '#5f7038', 1.6) + '<g stroke-width=".9">' + [0, 1, 2, 3, 4].map(function (i) { var a = i * 1.257; return E(Math.cos(a) * 4, -20 + Math.sin(a) * 4, 3.2, 3.2, c); }).join('') + '</g>' + E(0, -20, 2.2, 2.2, '#f6e3a0', 'stroke="none"')); }
  function bell(x, y, k, c) { return at(x, y, k, L('M0 0Q0 -18 6 -26', '#5f7038', 1.7) + [[2, -14], [5, -19], [9, -24]].map(function (q) { return P('M' + q[0] + ' ' + q[1] + 'q5 0 5 6l-2 2l-2 -1l-2 1z', c || '#7583bf', 'stroke-width=".9"'); }).join('')); }
  function reed(x, y, k, n) { var s = '', i, r = rng(Math.round(x * 7 + y * 3) + 5); for (i = 0; i < (n || 6); i++) { var a = (r() - .5) * 34, b = 46 + r() * 34, c = a + (r() - .5) * 16; s += L('M' + f1(a) + ' 0Q' + f1(a) + ' ' + f1(-b * .6) + ' ' + f1(c) + ' ' + f1(-b), i % 2 ? '#7f8a45' : '#626f38', 2.2); if (i % 2 === 0) s += '<rect x="' + f1(c - 2.8) + '" y="' + f1(-b - 13) + '" width="5.6" height="16" rx="2.8" fill="#7b4a26" stroke-width="1"/>'; else s += L('M' + f1(a) + ' ' + f1(-b * .3) + 'q10 -10 15 -26', '#7f8a45', 2); } return at(x, y, k, s); }
  function lily(x, y, k, fl) { return at(x, y, k, P('M0 0L15 -4A17 6 0 1 1 8 -5.500Z', '#8fae6c', 'stroke-width="1.1"') + (fl ? P('M-4 -4q-5 -8 0 -10q2 -6 5 -1q6 -2 5 4q4 4 -2 7z', '#f4d6d2', 'stroke-width="1"') : '')); }
  function ripple(x, y, k) { return at(x, y, k, L('M0 0q8 -4 16 0t16 0M10 6q6 -3 12 0', '#6f9a9a', 1.6)); }
  function rock(x, y, k, c) { return at(x, y, k, sh(4, 0, 24) + P('M-24 0L-19 -14L-6 -23L10 -20L22 -8L25 0Z', c || '#b9ad97') + P('M10 -20L22 -8L25 0H8L4 -12Z', '#8f8470', 'stroke="none"') + L('M-19 -14L-4 -11L4 -12M-4 -11L-6 0M10 -20L4 -12L8 0', INK, 1)); }
  function heather(x, y, k) { return at(x, y, k, P('M-20 0Q-24 -12 -13 -13Q-9 -21 0 -17Q9 -22 14 -13Q24 -11 20 0Z', '#a5779a') + L('M-12 -4l-2 -6M-4 -4l0 -9M4 -4l1 -8M12 -4l3 -6', '#6f4668', 1.6)); }
  function wall(x, y, w, k) { var s = P('M0 0V-15Q' + w / 4 + ' -19 ' + w / 2 + ' -15T' + w + ' -16V0Z', '#bdb09a'), i, r = rng(Math.round(x + y * 3) + 9); for (i = 7; i < w; i += 11 + r() * 5) s += L('M' + f1(i) + ' -15v7M' + f1(i - 5) + ' -8v8', INK, .9); return at(x, y, k || 1, s + L('M0 -8H' + w, INK, .9)); }
  function hay(x, y, k) { return at(x, y, k, sh(5, 0, 26) + P('M-24 0Q-26 -30 0 -44Q26 -30 24 0Z', '#dcb45a') + L('M-14 -4q-1 -18 8 -30M-3 -4q0 -20 2 -34M9 -4q1 -16 -3 -30M17 -5q0 -10 -5 -20M-24 -10q24 8 48 0', '#8a6424', 1.2)); }
  // ---- buildings and things
  function win(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#f6dc93"/>' + L('M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h / 2) + 'h' + w, INK, 1); }
  function cabin(x, y, k) {   // the field station: a log house with a porch, a weather bird and a stove pipe
    var s = sh(20, 0, 92) + P('M58 0V-46L84 -58V-10Z', '#7d5a38') + P('M-58 0V-48H58V0Z', '#a87c50'); for (var i = 1; i < 6; i++) s += L('M-58 ' + -i * 8 + 'H58', INK, 1);
    s += P('M-72 -44L-46 -92H72L98 -58L84 -54L64 -44Z', '#8f4a34') + P('M64 -44L72 -92L98 -58Z', '#6f3626') + L('M-60 -56H66M-53 -68H68M-47 -80H70M-40 -44l5 -12M-16 -44l3 -12M10 -44l1 -12M36 -44l0 -12M-30 -56l4 -12M-4 -56l2 -12M22 -56l1 -12M46 -56l1 -12', INK, 1);
    s += P('M-12 0V-34H12V0Z', '#5f3d22') + E(8, -16, 1.6, 1.6, '#f6dc93') + win(-44, -36, 22, 20) + win(24, -36, 22, 20) + P('M34 -92V-112H46V-92Z', '#77706a') + P('M31 -116H49V-111H31Z', '#5a5450') + L('M40 -120q-8 -10 2 -18t-2 -18', '#8a8478', 2.4);
    return at(x, y, k, s + L('M-20 -92V-122M-30 -108h20') + P('M-32 -122q8 -10 16 -4l10 -5l-6 9q-8 7 -16 3z', '#3f3a34') + L('M-70 0V-44M-62 0V-10H-20M20 -10H66', INK, 3));
  }
  function feeder(x, y, k) { return at(x, y, k, sh(2, 0, 10) + P('M-2.5 0L-2 -44H2L2.5 0Z', '#7a5a3a') + P('M-16 -44H16L14 -49H-14Z', '#a87c50') + L('M-11 -49V-64M11 -49V-64', INK, 2.2) + P('M-20 -63L0 -80L20 -63Z', '#8f4a34') + E(-3, -51, 5, 2.4, '#dcb45a', 'stroke-width=".8"')); }
  function windmill(x, y, k) {
    var s = sh(12, 0, 40) + P('M-26 0L-16 -88H16L26 0Z', '#efe5cd') + P('M6 0L4 -88H16L26 0Z', '#cdbd9b', 'stroke="none"') + L('M-23 -26H23M-20 -52H20', INK, 1) + P('M-19 -86Q0 -116 19 -86Z', '#6d5a48') + P('M-7 0V-20H7V0Z', '#5f3d22') + win(-5, -46, 10, 12) + win(-4, -74, 8, 10);
    [22, 112, 202, 292].forEach(function (a) { s += '<g transform="translate(0 -92) rotate(' + a + ')">' + P('M-2 0V-70H2V0Z', '#7a5a3a') + P('M2 -14H15V-68H2Z', '#f7efdc') + L('M2 -27H15M2 -40H15M2 -54H15', INK, 1) + '</g>'; });
    return at(x, y, k, s + E(0, -92, 4.5, 4.5, '#5f3d22'));
  }
  function lighthouse(x, y, k) { return at(x, y, k, P('M-44 6Q-30 -14 -8 -12Q20 -18 44 4Q20 14 -44 6Z', '#b9ad97') + P('M-15 -8L-10 -96H10L15 -8Z', '#f7efdc') + P('M-13.5 -30L-12.2 -52H12.200L13.5 -30ZM-11 -74L-10 -92H10L11 -74Z', '#b5452c') + P('M4 -8L3 -96H10L15 -8Z', '#3b2c1c', 'opacity=".14" stroke="none"') + P('M-14 -96H14V-101H-14Z', '#5a5450') + P('M-8 -101V-117H8V-101Z', '#f6dc93') + L('M0 -101v-16M-14 -101v-7H14v7', INK, 1.2) + P('M-11 -117Q0 -132 11 -117Z', '#b5452c') + P('M-4 -8V-22H4V-8Z', '#5f3d22')); }
  function hide(x, y, k) { return at(x, y, k, L('M-26 0V-44M26 0V-44M-9 4V-44M10 4V-44M-26 -8L-9 -38M26 -8L10 -38', '#5f4128', 4) + P('M-36 -42H36V-46H-36Z', '#8a6844') + P('M-32 -46V-78H32V-46Z', '#a08058') + P('M-24 -58V-68H24V-58Z', '#33271b') + L('M-22 -46v-11M-11 -46v-11M0 -46v-11M11 -46v-11M22 -46v-11M-24 -73h48', INK, 1) + P('M-42 -76L-26 -96H30L42 -76Z', '#c9a862') + L('M-34 -78l12 -16M-22 -77l9 -18M-8 -77l4 -18M6 -77l1 -18M20 -77l-2 -18M32 -78l-6 -16', '#86652c', 1.3)); }
  function punt(x, y, k, c) { return at(x, y, k, E(0, 4, 46, 6, '#3f6f73', 'opacity=".35" stroke="none"') + P('M-46 -14Q-20 -6 0 -6T46 -16Q38 4 24 5H-26Q-40 2 -46 -14Z', c || '#8f4a34') + P('M-40 -12Q0 -2 40 -13L36 -8Q0 2 -36 -8Z', '#5f3d22', 'stroke-width="1"') + L('M-14 -6v-6h28v5M20 -8L52 -52', INK, 2)); }
  function sail(x, y, k) { return at(x, y, k, E(0, 5, 40, 5, '#3f6f73', 'opacity=".35" stroke="none"') + P('M-36 -12H38L26 5H-24Z', '#6d4a2e') + P('M-2 -14V-92H1V-14Z', '#5f3d22') + P('M4 -20Q34 -30 30 -44Q22 -76 4 -90Z', '#c9793e') + P('M-5 -20H-32Q-20 -56 -5 -80Z', '#f4e8cc') + L('M6 -40q14 -3 23 -8M6 -60q10 -3 18 -7', INK, 1)); }
  function hall(x, y, k) {   // Lord Quill's hall: gables, a tower with a flag, many windows
    var s = sh(40, 0, 150) + P('M-110 0V-62H92V0Z', '#dccaa4') + P('M92 0V-62L122 -74V-12Z', '#b39e76') + P('M-118 -60L-98 -92H84L124 -74L100 -60Z', '#6f5a6b') + L('M-108 -72H108M-102 -82H98', INK, 1);
    [-88, -20, 48].forEach(function (a) { s += P('M' + a + ' 0V-70L' + (a + 22) + ' -106L' + (a + 44) + ' -70V0Z', '#ead9b4') + P('M' + (a - 5) + ' -66L' + (a + 22) + ' -112L' + (a + 49) + ' -66L' + (a + 43) + ' -66L' + (a + 22) + ' -101L' + (a + 1) + ' -66Z', '#7d6577') + win(a + 14, -88, 16, 16) + win(a + 6, -58, 12, 20) + win(a + 26, -58, 12, 20) + (a === -20 ? '' : win(a + 6, -28, 12, 20) + win(a + 26, -28, 12, 20)); });
    s += P('M-10 0V-28Q2 -42 14 -28V0Z', '#5f3d22') + L('M2 0V-36') + P('M-140 0V-128H-104V0Z', '#e3d1a8') + P('M-114 0V-128H-104V0Z', '#b39e76', 'stroke="none"') + P('M-146 -124L-122 -176L-98 -124Z', '#6f5a6b') + win(-130, -112, 14, 20) + win(-130, -76, 14, 20) + win(-130, -40, 14, 20) + L('M-122 -176V-206', INK, 2.4) + P('M-122 -205Q-108 -211 -96 -203Q-84 -197 -74 -203V-187Q-86 -182 -98 -188T-122 -190Z', '#b5452c') + P('M60 -92V-116H72V-92ZM-52 -92V-114H-40V-92Z', '#a4895e');
    return at(x, y, k, s);
  }
  function balloon(x, y, k) { return at(x, y, k, P('M0 0C-46 -34 -52 -92 0 -112C52 -92 46 -34 0 0Z', '#d98a4a') + P('M0 0C-20 -34 -22 -92 0 -112C22 -92 20 -34 0 0Z', '#f4e2b4') + P('M-46 -62Q0 -46 46 -62L45 -50Q0 -34 -43 -48Z', '#b5452c') + L('M-9 0L-8 22M9 0L8 22M0 0V22', INK, 1) + P('M-11 22H11L8 38H-8Z', '#a87c50') + L('M-10 28H10M-9 33H9', INK, 1)); }
  function stones(x, y, k) { return at(x, y, k, [[-46, 34, 12], [-20, 48, 14], [10, 42, 13], [38, 30, 12]].map(function (q) { return sh(q[0] + 2, 0, 12) + P('M' + (q[0] - q[2]) + ' 0L' + (q[0] - q[2] * .8) + ' ' + -q[1] * .8 + 'L' + (q[0] - 2) + ' ' + -q[1] + 'L' + (q[0] + q[2] * .8) + ' ' + -q[1] * .86 + 'L' + (q[0] + q[2]) + ' 0Z', '#aaa08d') + P('M' + (q[0] + 3) + ' 0L' + (q[0] + 2) + ' ' + -q[1] * .92 + 'L' + (q[0] + q[2] * .8) + ' ' + -q[1] * .86 + 'L' + (q[0] + q[2]) + ' 0Z', '#827867', 'stroke="none"'); }).join('')); }
  function hut(x, y, k) { return at(x, y, k, sh(8, 0, 36) + E(-20, -4, 8, 8, '#5a4a3a') + E(20, -4, 8, 8, '#5a4a3a') + P('M-34 -8V-42H34V-8Z', '#5f7f78') + L('M-22 -8V-42M-10 -8V-42M2 -8V-42M26 -8V-42', INK, 1) + P('M-38 -40Q0 -64 38 -40Z', '#8a8478') + P('M8 -8V-34H22V-8Z', '#3f5a54') + win(-26, -34, 14, 12) + P('M24 -52V-66H30V-50Z', '#5a5450')); }
  function cloud(x, y, k) { return at(x, y, k, P('M-50 6Q-62 -8 -40 -14Q-34 -34 -10 -26Q8 -44 26 -24Q50 -28 48 -8Q60 4 44 8Z', '#fbf5e4', 'stroke="#a99a7c" stroke-width="1.2"') + L('M-30 0H20M-12 -8H34M-20 7H10', '#c9bc9c', 1.2)); }
  function flock(x, y, k) { return at(x, y, k, L('M0 0q6 -7 11 0q5 -7 11 0M26 -12q5 -6 9 0q4 -6 9 0M-20 -10q4 -5 8 0q4 -5 8 0M8 -24q4 -5 8 0q4 -5 8 0M48 -28q4 -5 7 0q4 -5 7 0', INK, 2)); }
  function rose(x, y, k) { var s = E(0, 0, 40, 40, '#f4ead0') + E(0, 0, 33, 33, 'none'); [45, 135, 225, 315].forEach(function (a) { s += '<g transform="rotate(' + a + ')">' + P('M0 -30L5 -6H-5Z', '#a98f5c') + '</g>'; }); [0, 90, 180, 270].forEach(function (a) { s += '<g transform="rotate(' + a + ')">' + P('M0 -46L8 -8L0 0Z', '#3b2c1c') + P('M0 -46L-8 -8L0 0Z', a ? '#f4ead0' : '#b5452c') + '</g>'; }); return at(x, y, k, s); }
  function bird(sp, x, y, h, flip) { if (window.COMIC) return '<g transform="translate(' + f1(x + (flip ? h / 2 : -h / 2)) + ' ' + f1(y - h * .88) + ') scale(' + (flip ? -h / 200 : h / 200) + ' ' + h / 200 + ')">' + toonCut(birdOf(sp)) + '</g>'; var g = birdKit(sp, 'F', true); return g ? '<g transform="translate(' + f1(x + (flip ? h / 2 : -h / 2)) + ' ' + f1(y - h * .88) + ') scale(' + (flip ? -h / 100 : h / 100) + ' ' + h / 100 + ')">' + g + '</g>' : ''; }
  function wrap(s) { return '<g stroke="' + INK + '" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">' + s + '</g>'; }
  function hill(d, c, x) { return P(d, c, x || 'stroke-width="1.6"'); }

  // ---- the three rows of the mat: calm in the middle, where cards lie; tall things behind them
  function rowScene(h) {
    var r = rng([11, 23, 37][h]), s = '', i, x, y, W = 1500;
    if (h === 0) {
      s = '<rect x="-20" y="-20" width="1540" height="320" fill="#dfe3c0" stroke="none"/>' + hill('M-20 120Q200 70 420 110T860 96T1240 112T1520 92V300H-20Z', '#b9c795') + hill('M-20 176Q240 140 500 172T1000 160T1520 172V300H-20Z', '#9cb274');
      for (i = 0; i < 30; i++) { x = i * 52 + r() * 24 - 10; s += larch(x, 134 + r() * 12, .62 + r() * .2, ['#b4c48a', '#a5b87c', '#c3cf9a'][i % 3]); }
      for (i = 0; i < 15; i++) { x = i * 106 + r() * 40 - 10; y = 214 + r() * 14; s += i % 4 === 1 ? birch(x, y, 1.25 + r() * .2) : i % 4 === 3 ? oak(x, y, 1.15 + r() * .2, '#9db565', i % 8 === 3) : larch(x, y, 1.2 + r() * .35, LARCH[i % 3]); }
      s += hill('M-20 232Q260 206 560 230T1100 222T1520 234V300H-20Z', '#7f9a55'); for (i = 0; i < 46; i++) { x = r() * W; y = 246 + r() * 32; s += i % 3 === 0 ? fern(x, y, .7 + r() * .4) : i % 3 === 1 ? bell(x, y, .9 + r() * .3) : tuft(x, y, .8, '#55692f'); }
    } else if (h === 1) {
      s = '<rect x="-20" y="-20" width="1540" height="320" fill="#f1e2b8" stroke="none"/>' + E(1220, 44, 26, 26, '#fbf1cf') + cloud(300, 46, .9) + cloud(860, 34, .7) + flock(1040, 60, .8) + hill('M-20 104Q160 60 380 92T760 80T1160 96T1520 74V300H-20Z', '#d9cf96') + hill('M-20 150Q300 104 640 140T1240 128T1520 146V300H-20Z', '#d8bd6c');
      [120, 470, 930, 1390].forEach(function (a, n) { s += oak(a, 118 + n % 2 * 8, .55, '#a9ad5a'); }); s += wall(180, 150, 260, 1) + wall(980, 146, 240, 1) + hay(620, 164, .8) + hay(690, 170, .7) + hut(1300, 160, .8);
      s += hill('M-20 188Q300 160 700 186T1520 176V300H-20Z', '#c9a64c'); for (i = 0; i < 120; i++) { x = r() * W; y = 192 + r() * 90; s += i % 5 === 0 ? flower(x, y, .9 + r() * .4, ['#d9694a', '#f6efdc', '#7f8fc4', '#e0a03c'][i % 4]) : tuft(x, y, 1 + r() * .6, i % 2 ? '#8a7428' : '#a88a34'); }
    } else {
      s = '<rect x="-20" y="-20" width="1540" height="320" fill="#dfe6d8" stroke="none"/>' + cloud(420, 40, .9) + cloud(1180, 48, .8) + flock(760, 56, .8) + hill('M-20 92Q200 64 460 84T960 76T1520 88V140H-20Z', '#b3c2a0') + '<rect x="-20" y="106" width="1540" height="200" fill="#a7c9c6" stroke="none"/>' + windmill(1040, 100, .55) + punt(300, 156, .8) + sail(780, 124, .5);
      for (i = 0; i < 40; i++) s += ripple(r() * W, 124 + r() * 130, .8 + r() * .5);
      s += hill('M-20 130Q60 118 130 134Q150 146 -20 150Z', '#8fa468') + hill('M520 150Q610 134 700 150Q720 164 510 162Z', '#8fa468') + hill('M1220 160Q1330 140 1520 154V178Q1300 176 1220 160Z', '#8fa468');
      for (i = 0; i < 34; i++) { x = r() * W; s += lily(x, 200 + r() * 60, .9 + r() * .5, i % 4 === 0); }
      [20, 70, 120, 540, 590, 660, 1250, 1310, 1370, 1430, 1480].forEach(function (a, n) { s += reed(a, 152 + n % 3 * 8, .8 + n % 2 * .2); }); s += hill('M-20 270Q300 246 700 268T1520 260V300H-20Z', '#7d9560'); for (i = 0; i < 26; i++) s += reed(i * 60 + r() * 30, 286 + r() * 8, .85 + r() * .4);
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + wrap(s) + '</svg>';
  }
  return { INK: INK, rng: rng, P: P, poly: poly, L: L, E: E, at: at, larch: larch, birch: birch, oak: oak, stump: stump, fern: fern, tuft: tuft, flower: flower, bell: bell, reed: reed, lily: lily, ripple: ripple, rock: rock, heather: heather, wall: wall, hay: hay, cabin: cabin, feeder: feeder, windmill: windmill, lighthouse: lighthouse, hide: hide, punt: punt, sail: sail, hall: hall, balloon: balloon, stones: stones, hut: hut, cloud: cloud, flock: flock, rose: rose, bird: bird, wrap: wrap, hill: hill, rowScene: rowScene, LARCH: LARCH, AUT: AUT };
})();

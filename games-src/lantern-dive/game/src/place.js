/* Lantern Dive: the journey's place, one cut through the sea from the sunny reef down to the trench, in the ink and wash of the title picture. The road goes DOWN. (FLAG: none)
   LD_PLACE.wide (laptop, five ledges on one screen) / .tall (phone, a long dive) for shell/gx-journey.js. Scenery only, no words.
   LD_PLACE.lit = {on: [is stop i won], glass: [colour per depth]} is read each time the map is drawn: a lamp burns at every dive that was won. */
var LD_PLACE = (function () {
  var F = LD_FIG, p = F.p, q = F.q, l = F.l, e = F.e, dk = F.dk, lt = F.lt, INK = F.INK, N = function (v) { return Math.round(v * 10) / 10; };
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function sh(a, b) { return e(3, 1, a, b, 'rgba(8,24,40,.26)'); }
  function at(x, y, k, s, f) { return '<g transform="translate(' + N(x) + ' ' + N(y) + ') scale(' + N((f ? -k : k) * 100) / 100 + ' ' + N(k * 100) / 100 + ')">' + s + '</g>'; }
  // ---------- things that stand on (0, 0)
  function branch(c) { return sh(24, 5) + l('M0 0V-22M0 -14Q-14 -18 -15 -36M0 -20Q14 -22 15 -42M-14 -28Q-24 -32 -25 -44M15 -32Q25 -36 26 -50M0 -20Q-2 -34 1 -54', INK, 12) + l('M0 0V-22M0 -14Q-14 -18 -15 -36M0 -20Q14 -22 15 -42M-14 -28Q-24 -32 -25 -44M15 -32Q25 -36 26 -50M0 -20Q-2 -34 1 -54', c, 7.5) + l('M-17 -30v-6M13 -36v-6M-1 -44v-8', lt(c, .5), 2.6); }
  function fan(c) { return sh(26, 5) + p('M-4 0V-10Q-36 -16 -32 -42Q-26 -66 0 -68Q28 -66 33 -42Q36 -16 4 -10V0z', c) + q('M8 -67Q30 -62 33 -42Q36 -16 6 -10Q28 -34 8 -67z', dk(c, .2)) + l('M0 -8V-60M0 -14Q-18 -26 -22 -48M0 -14Q18 -26 22 -48M-10 -20Q-14 -40 -11 -58M10 -20Q14 -40 11 -58M-26 -34Q0 -46 26 -34', dk(c, .42), 2.2); }
  function tubes(c) { return sh(24, 5) + [[-14, 34, 8], [12, 28, 8], [0, 50, 9]].map(function (t) { return p('M' + (t[0] - t[2]) + ' 1V' + -t[1] + 'h' + t[2] * 2 + 'V1z', c) + q('M' + (t[0] + 2) + ' 0V' + -t[1] + 'h' + (t[2] - 3) + 'V0z', dk(c, .22)) + e(t[0], -t[1], t[2], 4, dk(c, .45), 2.2); }).join(''); }
  function brain(c) { return sh(26, 5) + p('M-26 1Q-32 -30 0 -33Q32 -30 26 1z', c) + q('M10 -32Q32 -28 26 0H12Q24 -16 10 -32z', dk(c, .22)) + l('M-18 -6q-2 -12 8 -10t6 -10M-4 -2q0 -10 8 -8t8 -12M12 -3q0 -6 6 -8', dk(c, .4), 2.4); }
  function rock(c) { return sh(34, 7) + p('M-34 1Q-36 -20 -20 -28Q-10 -46 8 -38Q26 -36 34 -4L30 2z', c) + q('M8 -38Q26 -36 34 -4L30 1H6Q20 -18 8 -38z', dk(c, .28)) + l('M-22 -20Q-14 -34 -2 -36M-8 -14l8 -4', lt(c, .3), 2.6); }
  function crag(c) { return sh(40, 8) + p('M-40 2L-32 -36L-18 -52L-10 -88L6 -98L16 -64L30 -44L42 2z', c) + q('M6 -98L16 -64L30 -44L42 1H14L8 -40L-2 -60z', dk(c, .3)) + l('M-26 -34L-14 -48L-7 -80M-12 -20l8 -14', lt(c, .28), 2.6); }
  function kelp(c, h) { var s = '', i, x; for (i = 0; i < h; i += 17) { x = Math.sin(i / 21) * 8; s += p('M' + N(x) + ' ' + -(i + 6) + 'q' + (i % 2 ? 19 : -19) + ' -14 ' + (i % 2 ? 25 : -25) + ' 0q' + (i % 2 ? -12 : 12) + ' 9 ' + (i % 2 ? -25 : 25) + ' 0z', i % 3 ? c : lt(c, .15), 1.8); } var d = 'M0 0'; for (i = 0; i <= h; i += 7) d += 'L' + N(Math.sin(i / 21) * 8) + ' ' + -i; return sh(12, 3) + l(d, INK, 7) + s + l(d, dk(c, .2), 3.4); }
  var grass = function (c) { return l('M-10 0q-2 -16 -9 -24M-4 0q0 -20 -4 -32M3 0q2 -18 8 -29M9 0q3 -10 10 -17', INK, 5.4) + l('M-10 0q-2 -16 -9 -24M-4 0q0 -20 -4 -32M3 0q2 -18 8 -29M9 0q3 -10 10 -17', c, 2.8); };
  var star = p('M0 -11L4 -4L12 -3L6 3L8 11L0 7L-8 11L-6 3L-12 -3L-4 -4z', '#e8743c', 2.2);
  var wood = '#8d5f3c', wreck = sh(150, 14) + p('M-150 -52L-128 -46L-96 6H88Q128 -14 146 -66L118 -58Q20 -30 -84 -40z', wood) + q('M60 -44L118 -58L146 -66Q128 -14 88 5H40Q64 -16 60 -44z', dk(wood, .3)) + l('M-136 -36Q0 -8 134 -44M-120 -18Q0 6 118 -20', dk(wood, .5), 2.6) + p('M-40 -20q14 -16 30 -2q12 10 -2 22h-26q-12 -10 -2 -20z', '#1c2f3c') + l('M-54 -40L-70 -132M36 -44L52 -108', INK, 10) + l('M-54 -40L-70 -132M36 -44L52 -108', '#a87a50', 5.500) + p('M-66 -122Q-30 -110 -22 -70Q-44 -84 -60 -78z', '#cfc6a4') + l('M-90 -96L-36 -112M52 -98L78 -92', '#a87a50', 5) + e(90, -34, 6, 6, '#1c2f3c', 2.4) + e(64, -26, 6, 6, '#1c2f3c', 2.4);
  var dome = function (c, w) { return p('M' + -w + ' 0Q' + -w * 1.05 + ' ' + -w * 1.25 + ' 0 ' + -w * 1.25 + 'T' + w + ' 0z', c) + q('M' + w * .3 + ' ' + -w * 1.2 + 'Q' + w * 1.02 + ' ' + -w + ' ' + w + ' 0H' + w * .5 + 'Q' + w * .8 + ' ' + -w * .7 + ' ' + w * .3 + ' ' + -w * 1.2 + 'z', dk(c, .22)); };
  var pane = function (x, y, r) { return e(x, y, r + 3, r + 3, '#d79a3c', 2.2) + e(x, y, r, r, '#ffe49a', 1.800) + l('M' + (x - r * .5) + ' ' + (y - r * .2) + 'q' + r * .3 + ' ' + -r * .5 + ' ' + r * .7 + ' ' + -r * .4, '#fff', 2); };
  var base = sh(120, 12) + l('M-60 -14H70', INK, 24) + l('M-60 -14H70', '#b9c9c8', 18) + at(-70, 0, 1, dome('#dfe6da', 38)) + at(78, 0, 1, dome('#dfe6da', 34)) + at(2, 0, 1, dome('#efece0', 54)) + pane(2, -36, 13) + pane(-28, -16, 8) + pane(32, -16, 8) + pane(-72, -20, 10) + pane(80, -18, 9) + p('M-3 -68h10v-14h-10z', '#d79a3c') + p('M-6 -82h16l-3 -14h-10z', '#ffe08a') + l('M-110 2v-6M114 2v-6', INK, 4);
  var sub = p('M-52 -30Q-50 -60 0 -62Q54 -60 58 -32Q54 -6 0 -4Q-48 -6 -52 -30z', '#f0b73a') + q('M20 -60Q56 -56 58 -32Q54 -6 4 -4Q44 -24 20 -60z', '#c5801e') + p('M-14 -60v-16h26v16z', '#d79a3c') + l('M6 -76v-12h12', INK, 5) + p('M-52 -30l-20 -16v32z', '#c5801e') + pane(26, -34, 11) + pane(-4, -34, 9) + pane(-30, -34, 7);
  var statue = function (c) { return sh(26, 6) + p('M-24 2v-16h48v16z', dk(c, .2)) + p('M-15 -14Q-20 -52 -10 -62H12Q20 -50 16 -14z', c) + q('M4 -62H12Q20 -50 16 -14H4Q12 -38 4 -62z', dk(c, .26)) + p('M-13 -76Q-14 -94 2 -95Q18 -92 16 -76Q12 -64 0 -64Q-10 -66 -13 -76z', c) + l('M12 -54Q30 -66 10 -84', INK, 11) + l('M12 -54Q30 -66 10 -84', c, 6.500) + l('M-4 -84l3 -2M5 -84l3 -2M-1 -72h6', INK, 2.2) + l('M-10 -50Q-12 -34 -9 -20', lt(c, .3), 2.6); };
  var column = function (c, h) { return sh(17, 5) + p('M-16 1v-10h32v10z', c) + p('M-10 -9V' + -h + 'l7 -6l6 5l7 -4V-9z', lt(c, .1)) + q('M3 -9V' + -h + 'l7 -5V-9z', dk(c, .2)) + l('M-4 -12V' + (-h + 6), dk(c, .3), 2); };
  var arch = function (c) { return sh(62, 9) + p('M-58 2V-54Q-54 -106 0 -108Q56 -106 60 -54V2H30V-46Q28 -76 0 -77Q-28 -76 -30 -46V2z', c) + q('M20 -106Q58 -96 60 -54V1H46V-50Q48 -86 20 -106z', dk(c, .28)) + l('M-58 -26h27M31 -26h28M-52 -66l22 8M52 -68l-22 9M-24 -98l8 20M24 -98l-8 20', dk(c, .45), 2.6); };
  var cave = function (c) { return sh(66, 9) + p('M-68 2L-60 -44L-36 -80L4 -94L42 -78L62 -40L70 2z', c) + q('M4 -94L42 -78L62 -40L70 1H40Q42 -46 4 -94z', dk(c, .28)) + p('M-30 2Q-34 -44 0 -50Q32 -44 30 2z', '#0c1a2c') + l('M-50 -40L-32 -68L-6 -82', lt(c, .28), 2.8); };
  var wall = function (c) { return sh(60, 8) + p('M-60 2V-70h22v-14h28v10h26v-12h30v18h16V2z', c) + q('M34 -86h12v18h16V1H34z', dk(c, .26)) + l('M-46 -10v-46h28v34h20v-34M-46 -34h14M16 -10v-28h30v-20M-30 -8h30', '#1b3340', 4.4); };
  var SHELFC = ['#d2563a', '#e6bd58', '#7a5a9a', '#5aa08c', '#efe3c8', '#c4577c'];
  var shelf = (function () { var s = sh(52, 7) + p('M-50 2V-104H50V2z', '#6b4a32') + q('M-44 -98H44V-4H-44z', '#2c2430'), r = rng(77), i, j, x; for (j = 0; j < 4; j++) { for (x = -41; x < 34; x += 11 + r() * 5) { var h = 9 + r() * 9, c = SHELFC[Math.floor(r() * 6)], y = -6 - j * 24; s += r() < .3 ? e(N(x + 5), N(y - 5), 5, 5, c, 1.6) : p('M' + N(x) + ' ' + y + 'v' + N(-h) + 'h8v' + N(h) + 'z', c, 1.6); } s += l('M-46 ' + (-4 - j * 24) + 'H46', '#a9784e', 5); } return s; })();
  var heap = sh(34, 6) + p('M-34 2Q-26 -14 -10 -18Q4 -32 16 -18Q32 -14 34 2z', '#8d6a4c') + at(-14, -6, .34, '<g transform="translate(-50 -88)">' + F.thing('boot') + '</g>') + at(8, -12, .34, '<g transform="translate(-50 -88)">' + F.thing('umbrella') + '</g>') + at(22, 0, .3, '<g transform="translate(-50 -88)">' + F.thing('lunchbox') + '</g>');
  var piano = sh(34, 6) + p('M-32 0V-44H32V0z', '#4a3140') + p('M-36 -22H36V-14H-36z', '#f1ead8', 2.2) + l('M-26 -22v6M-14 -22v6M-2 -22v6M10 -22v6M22 -22v6', INK, 3) + p('M-36 -50H36V-42H-36z', '#5f4254');
  var carving = sh(46, 7) + p('M-46 2L-42 -84L-8 -98L40 -86L48 2z', '#5d7480') + q('M18 -92L40 -86L48 1H24Q34 -46 18 -92z', '#40545f') + l('M-28 -14V-30M-32 -24h8M-34 -6l6 -8l6 8', '#ffd98a', 3) + e(-28, -36, 4, 4, '#ffd98a') + e(-16, -28, 4, 4, '#ffd98a') + l('M0 -6Q-6 -62 14 -62Q32 -60 26 -6', '#ffd98a', 3) + e(9, -46, 2.6, 2.6, '#ffd98a') + e(18, -46, 2.6, 2.6, '#ffd98a') + l('M-30 -64q6 -6 12 0t12 0t12 0t12 0', '#ffd98a', 2.6);
  var weed = function (c) { return l('M-9 0Q-14 -22 -7 -40M0 0Q3 -28 -2 -56M9 0Q15 -18 10 -36', INK, 6) + l('M-9 0Q-14 -22 -7 -40M0 0Q3 -28 -2 -56M9 0Q15 -18 10 -36', '#2b6f6a', 3.2) + [[-7, -42], [-2, -59], [10, -38]].map(function (a) { return e(a[0], a[1], 13, 13, c, 0).replace('/>', ' opacity=".22"/>') + e(a[0], a[1], 5, 5, c, 1.6); }).join(''); };
  var oldlamp = '<g transform="rotate(68)">' + p('M-9 0h18l3 6h-24zM-8 -24h16v24h-16z', '#5b6a72', 2.2) + p('M-10 -24h20l-4 -7h-12z', '#48555e', 2.2) + l('M-7 -31q7 -14 14 0', INK, 2.6) + '</g>';
  var anchor = sh(26, 5) + l('M0 -8V-62M-14 -50H14M-26 -24Q-20 0 0 0Q20 0 26 -24', INK, 11) + l('M0 -8V-62M-14 -50H14M-26 -24Q-20 0 0 0Q20 0 26 -24', '#8b979c', 6) + e(0, -68, 7, 7, 'none', 5);
  var nest = sh(86, 12) + p('M-84 2Q-92 -30 -52 -34Q0 -24 54 -34Q92 -30 86 2Q0 16 -84 2z', '#55784a') + e(0, -20, 54, 11, '#39543a', 2.6) + l('M-76 -6q10 -14 8 -28M-60 0q8 -10 8 -26M-34 5q4 -10 2 -18M-8 6q4 -8 1 -16M24 6q-2 -10 4 -18M50 2q-4 -14 4 -28M72 -4q-6 -12 -2 -26', '#8fb06a', 3);
  function jelly(c) { return l('M-14 0Q-20 18 -11 38M-4 0Q2 20 -6 42M7 0Q0 20 9 38M15 0Q22 16 13 32', c, 3) + p('M-24 2Q-26 -34 0 -36Q26 -34 24 2Q16 -6 8 2Q0 -6 -8 2Q-16 -6 -24 2z', c, 2.2) + l('M-15 -10Q-12 -24 -2 -27', '#fff', 3); }
  function fish(c, f) { return '<g transform="scale(' + (f ? -1 : 1) + ' 1)">' + p('M-14 0l-12 -9v18z', dk(c, .15), 2) + p('M-16 0Q-2 -16 18 0Q-2 16 -16 0z', c, 2.2) + e(9, -2, 1.8, 1.8, INK) + '</g>'; }
  function whale(c) { return '<path d="M-190 6Q-150 -46 -40 -48Q80 -46 140 -14Q168 -4 186 -30Q198 -46 214 -48Q206 -26 194 -14Q212 -10 226 6Q200 10 180 0Q130 36 30 40Q-110 46 -190 6Z" fill="' + c + '"/><path d="M-188 8Q-130 24 -70 16M-90 30Q-60 58 -30 56Q-40 40 -44 32" fill="' + c + '" stroke="' + c + '" stroke-width="4"/>'; }
  var bubbles = [[0, 0, 5], [7, -15, 3.4], [-4, -27, 4.4], [5, -42, 2.8]].map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="none" stroke="#e8fbf6" stroke-width="2" opacity=".75"/>'; }).join('');
  var boat = p('M-86 -14H92Q80 24 58 26H-56Q-78 22 -86 -14z', '#f3ead4') + q('M40 -13H92Q80 24 58 25H20Q46 10 40 -13z', '#cdbf9c') + p('M-84 -14H92l-3 10H-80z', '#c9472f') + p('M-34 -14V-50H22V-14z', '#f3ead4') + p('M-40 -50H28v-9h-68z', '#2f7f94') + pane(-16, -32, 7) + pane(8, -32, 7) + l('M46 -14V-92M46 -84L84 -34', INK, 6) + l('M46 -14V-92M46 -84L84 -34', '#a87a50', 3) + p('M46 -92l-26 9l26 9z', '#e6bd58') + l('M84 -34V6', '#f3ead4', 2);

  var SY = { branchP: branch('#e2708a'), branchO: branch('#f08a3c'), fanV: fan('#a86fc0'), fanR: fan('#e0604c'), tubesY: tubes('#f0c03e'), tubesB: tubes('#5aa6d0'), brain: brain('#8fc46a'), rock: rock('#8aa6a2'), rockB: rock('#5f8096'), rockD: rock('#46607c'), crag: crag('#5d8494'), cragD: crag('#455f80'), kelpA: kelp('#5c9a4a', 118), kelpB: kelp('#7aac46', 84), kelpC: kelp('#4a8456', 150), grass: grass('#7cc07a'), grassD: grass('#4f9084'),
    star: star, wreck: wreck, base: base, sub: sub, statue: statue('#8fa8a2'), statueB: statue('#7d93a0'), column: column('#a3b0a6', 74), columnB: column('#8798a2', 46), arch: arch('#93a59e'), cave: cave('#5b7288'), wall: wall('#8296a0'), shelf: shelf, heap: heap, piano: piano, carving: carving, weedG: weed('#9df0c0'), weedY: weed('#ffe27a'), oldlamp: oldlamp, anchor: anchor, nest: nest, jellyP: jelly('#e6a0cc'), jellyB: jelly('#9cc8ee'), bubbles: bubbles, boat: boat };
  function sym(n, x, y, k, f) { return at(x, y, k || 1, SY[n], f); }
  function use(n, x, y, k, f) { k = k || 1; return '<use href="#ldp-' + n + '" transform="translate(' + N(x) + ' ' + N(y) + ') scale(' + (f ? -k : k).toFixed(2) + ' ' + k.toFixed(2) + ')"/>'; }
  var defs = '<defs>' + Object.keys(SY).map(function (k) { return '<g id="ldp-' + k + '">' + SY[k] + '</g>'; }).join('') + '<radialGradient id="ldp-lit"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".8"/><stop offset=".45" stop-color="#ffcf70" stop-opacity=".3"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>';

  // ---------- five depths: water behind, sea floor, its edge, what grows behind the road and in front of it, how dark it is
  var ZONE = [
    { w: '#86d8d6', w2: '#5cc0cb', g: '#f0d9a2', g2: '#dcb97a', back: ['branchP', 'fanV', 'tubesY', 'rock', 'branchO', 'fanR', 'brain', 'tubesB'], front: ['star', 'grass', 'brain', 'rock', 'grass'], dark: 0, big: ['base'] },
    { w: '#4fb0bd', w2: '#3a98ad', g: '#b9c08a', g2: '#8e9a68', back: ['kelpA', 'kelpC', 'rock', 'kelpB', 'kelpA', 'anchor', 'kelpC'], front: ['grass', 'rock', 'star', 'grass'], dark: .03, big: ['wreck'] },
    { w: '#3683a2', w2: '#2a6f92', g: '#8ea6a8', g2: '#64808c', back: ['statue', 'column', 'crag', 'rockB', 'statueB', 'columnB', 'crag'], front: ['grassD', 'rockB', 'columnB', 'grassD'], dark: .12, big: ['cave', 'nest', 'arch'] },
    { w: '#285f8a', w2: '#1f4f7a', g: '#7587a2', g2: '#4e6080', back: ['shelf', 'wall', 'heap', 'shelf', 'cragD', 'wall', 'shelf'], front: ['heap', 'rockD', 'grassD', 'heap'], dark: .2, big: ['arch', 'cave'] },
    { w: '#1d4370', w2: '#17365f', g: '#56678c', g2: '#36466a', back: ['weedG', 'carving', 'cragD', 'weedY', 'weedG', 'carving', 'cragD'], front: ['oldlamp', 'weedG', 'rockD', 'oldlamp', 'weedY'], dark: .27, big: ['piano', 'arch'] }
  ];
  // how much room a thing takes to the left and right, and upwards
  var ROOM = { wreck: [150, 134], base: [124, 100], shelf: [52, 106], wall: [62, 88], arch: [62, 110], cave: [70, 96], nest: [90, 40], carving: [48, 98], crag: [42, 98], cragD: [42, 98], piano: [36, 50], heap: [36, 40], kelpA: [28, 126], kelpC: [28, 158], kelpB: [28, 92], anchor: [28, 76] };
  var ZLEN = [6, 6, 8, 6, 6], ZFROM = [0, 6, 12, 20, 26]; function zoneOf(i) { return i < 6 ? 0 : i < 12 ? 1 : i < 20 ? 2 : i < 26 ? 3 : 4; }

  function samples(L) { var a = [], P = [L.start].concat(L.stops), g = GXJ.segs(P); g.forEach(function (s) { for (var t = 0; t <= 1; t += .1) { var u = 1 - t; a.push([0, 1].map(function (k) { return u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k]; })); } }); return a; }
  // nothing covers the road, a stop with its figure and plate, a boss or a sign
  function clearer(L) {
    var road = samples(L), u = L.w > 900 ? 1.15 : 1;
    return function (x, y, w, h, behind) {
      var i, a, r = L.w > 900 ? 30 : 24; for (i = 0; i < road.length; i++) { a = road[i]; if (Math.abs(a[0] - x) < w + r && a[1] > y - h - r * .6 && a[1] < y + r) return false; }
      for (i = 0; i < L.stops.length; i++) { a = L.stops[i]; if (Math.abs(a[0] - x) < w + 46 * u && y - h < a[1] + 58 * u && y > a[1] - (behind ? 30 : 74) * u) return false; }
      for (i in L.boss) { a = L.boss[i]; if (Math.abs(a[0] - x) < w + a[2] * .42 && y - h < a[1] + 6 && y > a[1] - a[2] * .9) return false; }
      for (i = 0; i < L.signs.length; i++) { a = L.signs[i]; if (Math.abs(a[0] - x) < w + 92 && y - h < a[1] && y > a[1] - 44) return false; } return true;
    };
  }
  function lamp(x, y, k, on, glass) { return at(x, y, k, e(2, 1, 9, 3, 'rgba(8,24,40,.3)') + l('M0 0V-34H9', INK, 5) + l('M0 0V-34H9', '#a87a50', 2.4) + p('M4 -32h10v3h-10zM5 -29h8v13h-8zM3 -16h12v3h-12z', on ? glass : '#6b7f88', 1.8) + (on ? e(9, -22, 2, 4, '#fffbe6') : '')); }
  function each(L, k, f) { var o = P.lit || { on: [] }, s = '', wide = L.w > 900; L.stops.forEach(function (a, i) { var c = (o.glass || [])[zoneOf(i)] || '#ffd36a', side = a[0] > L.w * .82 ? -1 : 1, x = a[0] + side * (wide ? 47 : 40), y = a[1] - (wide ? 12 : 4); s += f(x, y, o.on[i], c); }); return s; }
  function glow(L, k) { return each(L, k, function (x, y, on) { return on ? '<circle cx="' + N(x + 8 * k) + '" cy="' + N(y - 22 * k) + '" r="' + (L.w > 900 ? 122 : 104) + '" fill="url(#ldp-lit)"/>' : ''; }); }
  function lamps(L, k) { return each(L, k, function (x, y, on, c) { return lamp(x, y, k, on, c); }); }

  function ledge(W, y0, y1, z, seed) {   // sea floor from y0 (its far edge) to y1 (where it breaks off)
    var r = rng(seed), x, top = [], bot = []; for (x = -900; x <= W + 900; x += 90) top.push([x, y0 + (r() - .5) * 16]); for (x = W + 900; x >= -900; x -= 70) bot.push([x, y1 + (r() - .5) * 20]);
    function curve(A) { return A.map(function (q0, i) { var n = A[i + 1]; return n ? 'Q' + N(q0[0]) + ' ' + N(q0[1]) + ' ' + N((q0[0] + n[0]) / 2) + ' ' + N((q0[1] + n[1]) / 2) : 'L' + N(q0[0]) + ' ' + N(q0[1]); }).join(''); }
    var t = 'M' + N(top[0][0]) + ' ' + N(top[0][1]) + curve(top), under = bot.map(function (v) { return [v[0], v[1] + 24]; });
    return p(t + 'L' + N(under[0][0]) + ' ' + N(under[0][1]) + curve(under) + 'z', dk(z.g2, .3), 3) + q(t + 'L' + N(bot[0][0]) + ' ' + N(bot[0][1]) + curve(bot) + 'z', z.g) + l('M' + N(bot[0][0]) + ' ' + N(bot[0][1]) + curve(bot), z.g2, 5);
  }
  function specks(W, y0, y1, z, seed, n) { var r = rng(seed), s = ''; for (var i = 0; i < n; i++) s += l('M' + N(r() * W) + ' ' + N(y0 + 14 + r() * (y1 - y0 - 24)) + 'q9 -4 18 0', i % 2 ? z.g2 : lt(z.g, .35), 2.6); return s; }

  // ---------- laptop: five ledges, there and back again
  var X6 = [255, 560, 865, 1170, 1475, 1775], X8 = [255, 472, 689, 906, 1123, 1340, 1557, 1775], WY = [186, 380, 574, 768, 962];
  var WIDE = { w: 2048, h: 1056, bleed: '#17365f', start: [150, 84], stops: [], boss: {}, signs: [[128, 242], [1920, 436], [128, 630], [1920, 824], [128, 1022]] };
  ZLEN.forEach(function (n, z) { (n === 8 ? X8 : X6).forEach(function (_, i, A) { WIDE.stops.push([(z % 2 ? A[n - 1 - i] : A[i]) + (i ? 0 : z % 2 ? -80 : 80), WY[z] + [6, -12, 8, -8][i % 4]]); }); });
  WIDE.boss = { 5: [1930, 204, 112], 11: [118, 408, 158], 19: [1930, 600, 158], 25: [122, 794, 168], 31: [1912, 1036, 204] };
  WIDE.under = function () {
    var L = WIDE, s = defs, ok = clearer(L), z, i;
    s += '<rect x="-900" y="-900" width="3848" height="980" fill="#ffe9b8"/><rect x="-900" y="-900" width="3848" height="920" fill="#ffdf9e" opacity=".5"/>' + e(1560, 40, 66, 66, '#fff6d6') + e(1560, 40, 46, 46, '#ffd45e', 3) + '<path d="M700 34q-4 -20 18 -20q8 -16 28 -10q22 -8 28 12q18 2 14 18zM1130 50q-4 -16 16 -17q9 -13 25 -7q20 -5 23 11q14 2 11 13z" fill="#fffaf0"/>';
    for (z = 0; z < 5; z++) {
      var Z = ZONE[z], y0 = z ? WY[z - 1] + 86 : 62, y1 = z < 4 ? WY[z] + 110 : 1950, r = rng(31 + z * 17), x, n;
      s += '<rect x="-900" y="' + y0 + '" width="3848" height="' + (y1 - y0) + '" fill="' + Z.w + '"/>'; if (!z) s += '<path d="M-900 66' + Array(54).join('q18 -9 36 0t36 0') + 'V90H-900z" fill="#e8fbf6"/>';
      s += q('M-900 ' + (WY[z] - 66) + 'Q200 ' + (WY[z] - 128) + ' 700 ' + (WY[z] - 74) + 'T1500 ' + (WY[z] - 84) + 'T2948 ' + (WY[z] - 78) + 'V' + (WY[z] + 40) + 'H-900z', Z.w2);
      if (z < 3) for (i = 0; i < 6; i++) s += q('M' + (1480 - i * 210) + ' ' + y0 + 'h60l-' + (70 + i * 8) + ' ' + (WY[z] - y0 - 20) + 'h-92z', '#fff6d0', [.26, .13, .07][z]);
      if (z === 2) s += at(700, 478, .62, whale('#23628a')); if (z === 4) s += at(1240, 872, .8, whale('#132e54'), 1);
    }
    s += use('boat', 190, 56, .62);
    for (z = 0; z < 5; z++) {
      Z = ZONE[z]; y0 = WY[z] - 40; y1 = z < 4 ? WY[z] + 76 : 2000; r = rng(101 + z * 29);
      // things of the far row stand on the edge of the ledge, behind the road
      s += ledge(L.w, y0, y1, Z, 7 + z * 3) + specks(L.w, y0, z < 4 ? y1 : 1050, Z, 5 + z, z < 4 ? 20 : 26);
      n = 0; var used = [], put = function (nm, x, y, k, f, hb) { var R = ROOM[nm] || [26, 60]; if (used.some(function (v) { return Math.abs(v[0] - x) < (v[1] + R[0] * k) * .86; }) || !ok(x, y, R[0] * k * .8, hb == null ? 8 : hb, true)) return false; used.push([x, R[0] * k]); s += use(nm, x, y, k, f); return true; };
      Z.big.forEach(function (nm, j) { var B = [[1010], [1330], [1440, 1010, 580], [700, 1330], [1330, 400]][z][j]; s += nm === 'wreck' ? use(nm, B, y0 + 4, .74) : ''; used.push([B, nm === 'wreck' ? 104 : 0]); if (nm !== 'wreck') { used.pop(); for (var t = 0; t < 14; t++) if (put(nm, B + (t % 2 ? t : -t) * 11, y0 + 3, nm === 'base' ? .82 : .74)) break; } });
      for (i = 0; i < 90; i++) { var nm = Z.back[n % Z.back.length], k = (ROOM[nm] && ROOM[nm][1] > 100 ? .58 : .72) + r() * .16; if (put(nm, 30 + r() * 1990, y0 + 2 + r() * 5, k, r() < .5)) n++; }
      used = []; n = 0; if (z < 4) for (i = 0; i < 60 && n < 13; i++) { nm = Z.front[n % Z.front.length]; x = 40 + r() * 1960; if (put(nm, x, y1 - 6 + r() * 6, .6 + r() * .2, r() < .5, 34)) n++; }
      else for (i = 0; i < 120 && n < 20; i++) { nm = Z.front[n % Z.front.length]; if (put(nm, r() * 2048, 1030 + r() * 20, .7 + r() * .2, r() < .5, 34)) n++; }
      for (i = 0; i < 7; i++) { x = 330 + i * 230 + r() * 80; y = WY[z] - 96 + r() * 26; if (ok(x, y, 26, 14, false)) s += z === 2 && i % 2 ? use(i % 4 === 1 ? 'jellyP' : 'jellyB', x, y - 8, .55) : i % 3 === 2 ? use('bubbles', x, y + 18, .8) : z < 4 ? at(x, y, .72, fish(['#f08a3c', '#ffd45e', '#e2708a', '#9cc8ee'][(i + z) % 4], i % 2)) : ''; }
      if (Z.dark) s += '<rect x="-900" y="' + (z ? WY[z] - 108 : 0) + '" width="3848" height="' + (z < 4 ? 194 : 1100) + '" fill="#0a1c3c" opacity="' + Z.dark + '"/>';
    }
    return s + glow(L, 1.15);
  };
  WIDE.over = function () { return lamps(WIDE, 1.15); };

  // ---------- phone: one long way down, about 122 a stop
  var STEP = 122, TOP = 236, SW = [96, 196, 300, 312, 214, 104];
  var TALL = { w: 402, h: 0, bleed: '#17365f', start: [70, 112], stops: [], boss: {}, signs: [] };
  (function () { var y = TOP, i, z; for (i = 0; i < 32; i++) { z = zoneOf(i); if (i && ZFROM.indexOf(i) > 0) y += 74; TALL.stops.push([SW[i % 6], y]); y += STEP; } TALL.h = y + 44;
    ZFROM.forEach(function (f) { var a = TALL.stops[f]; TALL.signs.push([a[0] > 201 ? 104 : 298, a[1] - 26]); });
    [[5, 104], [11, 128], [19, 130], [25, 136], [31, 176]].forEach(function (b) { var a = TALL.stops[b[0]]; TALL.boss[b[0]] = [a[0] > 201 ? 88 : 312, a[1] + (b[0] === 31 ? 46 : 14), b[1]]; }); })();
  TALL.signs[0] = [292, TOP - 44];
  TALL.under = function () {
    var L = TALL, s = defs, ok = clearer(L), z, i, r;
    s += '<rect x="-300" y="-900" width="1002" height="1010" fill="#ffe9b8"/>' + e(316, 48, 44, 44, '#fff6d6') + e(316, 48, 30, 30, '#ffd45e', 2.6) + '<path d="M150 44q-3 -14 13 -14q6 -11 19 -7q16 -5 19 8q12 2 10 13z" fill="#fffaf0"/>';
    for (z = 0; z < 5; z++) {
      var Z = ZONE[z], y0 = z ? L.stops[ZFROM[z]][1] - 100 : 94, y1 = z < 4 ? L.stops[ZFROM[z + 1]][1] - 100 : L.h + 900, x, y, n = 0, used = [], nm, k, R; r = rng(211 + z * 37);
      s += '<rect x="-300" y="' + y0 + '" width="1002" height="' + (y1 - y0) + '" fill="' + Z.w + '"/>'; if (!z) s += '<path d="M-300 98' + Array(30).join('q9 -7 18 0t18 0') + 'V118H-300z" fill="#e8fbf6"/>' + [0, 1, 2, 3].map(function (i) { return q('M' + (330 - i * 90) + ' 110h34l-' + (90 + i * 10) + ' 560h-60z', '#fff6d0', .2); }).join('');
      // sand banks across the way, each a little lower: the ground of this depth
      for (y = y0 + 88, i = 0; y < Math.min(y1, L.h + 60) - 34; y += 128, i++) { var a = r() * 26 - 13, b = r() * 26 - 13, f = i % 2 ? 1 : -1; s += q('M-40 ' + N(y + f * 16) + 'Q110 ' + N(y - 26 + a) + ' 220 ' + N(y + b) + 'T450 ' + N(y - f * 18) + 'V' + N(y + 62 + a) + 'Q300 ' + N(y + 92) + ' 180 ' + N(y + 70 + b) + 'T-40 ' + N(y + 74) + 'z', i % 2 ? Z.w2 : F.mix(Z.g, Z.w, .42), 1) + l('M-40 ' + N(y + f * 16) + 'Q110 ' + N(y - 26 + a) + ' 220 ' + N(y + b) + 'T450 ' + N(y - f * 18), i % 2 ? Z.w : lt(Z.g, .1), 3); }
      if (z) s += p('M-300 ' + (y0 - 16) + 'L-20 ' + (y0 - 14) + 'Q40 ' + (y0 - 30) + ' 90 ' + (y0 - 8) + 'Q130 ' + (y0 + 16) + ' 96 ' + (y0 + 26) + 'Q40 ' + (y0 + 20) + ' -300 ' + (y0 + 30) + 'zM702 ' + (y0 - 16) + 'L420 ' + (y0 - 10) + 'Q360 ' + (y0 - 30) + ' 316 ' + (y0 - 6) + 'Q280 ' + (y0 + 14) + ' 312 ' + (y0 + 26) + 'Q370 ' + (y0 + 18) + ' 702 ' + (y0 + 28) + 'z', dk(ZONE[z - 1].g2, .15), 2.6);
      var put = function (nm, x, y, k, fl) { R = ROOM[nm] || [26, 62]; var w = R[0] * k * .84, h = R[1] * k; if (x - w < -26 || x + w > 428 || used.some(function (v) { return Math.abs(v[0] - x) < v[2] + w && y - h < v[1] + 4 && y > v[1] - v[3] - 4; }) || !ok(x, y, w, h, false)) return false; used.push([x, y, w, h, use(nm, x, y, k, fl)]); return true; };
      if (!z) { used.push([40, 118, 60, 60, '']); }
      Z.big.concat(z === 2 ? ['statue'] : z === 0 ? ['sub'] : []).forEach(function (nm) { for (var t = 0; t < 260; t++) if (put(nm, r() * 402, y0 + 90 + r() * (Math.min(y1, L.h) - y0 - 110), t < 130 ? .8 : .58, r() < .5)) break; });
      for (i = 0; i < 520; i++) { nm = i % 4 === 3 ? Z.front[n % Z.front.length] : Z.back[n % Z.back.length]; k = .52 + r() * .24; if (put(nm, r() * 402, y0 + 56 + r() * (Math.min(y1, L.h + 30) - y0 - 66), k, r() < .5)) n++; }
      used.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (v) { s += v[4]; });
      for (i = 0; i < 26; i++) { x = 30 + r() * 342; y = y0 + 60 + r() * (Math.min(y1, L.h) - y0 - 90); if (ok(x, y, 22, 16, false) && !used.some(function (v) { return Math.abs(v[0] - x) < v[2] + 20 && y - 14 < v[1] && y + 12 > v[1] - v[3]; })) { used.push([x, y + 12, 20, 26]); s += z === 2 && i % 2 ? use('jellyP', x, y, .5) : i % 3 ? at(x, y, .62, fish(['#f08a3c', '#ffd45e', '#e2708a', '#9cc8ee'][(i + z) % 4], i % 2)) : use('bubbles', x, y + 12, .7); } }
      if (Z.dark) s += '<rect x="-300" y="' + y0 + '" width="1002" height="' + (y1 - y0) + '" fill="#0a1c3c" opacity="' + Z.dark + '"/>';
    }
    return s + use('boat', 76, 96, .56) + glow(L, 1);
  };
  TALL.over = function () { return lamps(TALL, 1); };
  var P = { wide: WIDE, tall: TALL, lit: { on: [], glass: [] }, sym: sym, at: at, SY: SY, ZONE: ZONE, zoneOf: zoneOf, rng: rng, whale: whale, fish: fish, lamp: lamp };
  return P;
})();

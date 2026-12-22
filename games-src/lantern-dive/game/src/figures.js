/* Lantern Dive: the people of the journey, in ink and wash like the title picture: brass helmets, warm light, dark ink lines. Feet at the lower edge, looking right. (FLAG: none)
   LD_FIG.actor(who) for shell/gx-story.js   .src(who) data address of the whole figure, for the map   .thing(name) something to hold, box 100 x 100 */
var LD_FIG = (function () {
  var INK = '#0b1c2c', BRASS = '#d79a3c', BRASSD = '#a8692a', BRASSL = '#f6cf7e';
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var p = hex(a), q = hex(b); return '#' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function dk(c, t) { return mix(c, '#0f2036', t); } function lt(c, t) { return mix(c, '#fff3d2', t); }
  function p(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + INK + '" stroke-width="' + (w || 2.6) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function q(d, f, o) { return '<path d="' + d + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function l(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function e(x, y, a, b, f, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (w ? ' stroke="' + INK + '" stroke-width="' + w + '"' : '') + '/>'; }

  // skin, hair, hair style, suit, name colour
  var WHO = {
    you: ['#eab48a', '#5a3420', 'short', '#efe3c8', '#a8442f'], dag: ['#f4c8a0', '#e8b04a', 'mop', '#e58a2c', '#b05f10'], sumi: ['#f2cfae', '#1d1a24', 'bob', '#c4577c', '#a83c62'],
    nerea: ['#d69a72', '#2a1c1a', 'parting', '#3f8f74', '#2c7059'], bram: ['#dba27c', '#7d8288', 'beard', '#8d6a45', '#7a5226'], brack: ['#e6b592', '#b9bcc0', 'old', '#efb22e', '#8a6208'],
    echo: [0, 0, 0, 0, '#8f5f1c'], radio: [0, 0, 0, 0, '#8a6208'], crab: [0, 0, 0, 0, '#b8402c'], undertow: [0, 0, 0, 0, '#4f6472'], maze: [0, 0, 0, 0, '#4c6a6a'], squid: [0, 0, 0, 0, '#8a3a56'], lampless: [0, 0, 0, 0, '#2c3a5c']
  };

  function look(x, y, m, k) {   // eyes, brows, mouth round (x, y)
    k = k || 1; function X(v) { return +(x + v * k).toFixed(1); } function Y(v) { return +(y + v * k).toFixed(1); } var s = '', w = 2.2 * k;
    if (m === 'flat') s += l('M' + X(-9) + ' ' + Y(-1) + 'h' + 6 * k + 'M' + X(5) + ' ' + Y(-1) + 'h' + 6 * k, INK, w);
    else if (m === 'sly') s += e(X(-6), Y(0), 2.2 * k, 2 * k, INK) + e(X(8), Y(0), 2.2 * k, 2 * k, INK) + l('M' + X(-10) + ' ' + Y(-3) + 'h' + 8 * k + 'M' + X(4) + ' ' + Y(-4) + 'h' + 8 * k, INK, w);
    else { var r = m === 'oh' ? 3.6 : 2.5; if (m === 'oh') s += e(X(-6), Y(-1), 5 * k, 5.6 * k, '#fff') + e(X(8), Y(-1), 5 * k, 5.6 * k, '#fff'); s += e(X(-6), Y(-1), r * .8 * k, r * k, INK) + e(X(8), Y(-1), r * .8 * k, r * k, INK) + e(X(-5.2), Y(-2.2), .9 * k, .9 * k, '#fff') + e(X(8.8), Y(-2.2), .9 * k, .9 * k, '#fff'); }
    if (m === 'sad') s += l('M' + X(-11) + ' ' + Y(-5) + 'l' + 7 * k + ' ' + -4 * k + 'M' + X(13) + ' ' + Y(-5) + 'l' + -7 * k + ' ' + -4 * k, INK, w); if (m === 'cross') s += l('M' + X(-11) + ' ' + Y(-9) + 'l' + 8 * k + ' ' + 4 * k + 'M' + X(13) + ' ' + Y(-9) + 'l' + -8 * k + ' ' + 4 * k, INK, w); if (m === 'oh') s += l('M' + X(-10) + ' ' + Y(-10) + 'q' + 4 * k + ' ' + -3 * k + ' ' + 8 * k + ' 0M' + X(4) + ' ' + Y(-10) + 'q' + 4 * k + ' ' + -3 * k + ' ' + 8 * k + ' 0', INK, w);
    s += m === 'oh' ? e(X(1), Y(10), 3.2 * k, 4 * k, '#7a2f2a') : m === 'sad' ? l('M' + X(-4) + ' ' + Y(11) + 'q' + 5 * k + ' ' + -5 * k + ' ' + 10 * k + ' 0', INK, w) : m === 'cross' || m === 'flat' ? l('M' + X(-4) + ' ' + Y(9) + 'h' + 10 * k, INK, w) : m === 'sly' ? l('M' + X(-3) + ' ' + Y(9) + 'q' + 7 * k + ' ' + 3 * k + ' ' + 11 * k + ' ' + -3 * k, INK, w) : l('M' + X(-5) + ' ' + Y(7) + 'q' + 6 * k + ' ' + 7 * k + ' ' + 12 * k + ' 0', INK, w); return s;
  }
  function head(w, m) {   // inside the glass, middle (60, 46)
    var skin = w[0], c = w[1], s = w[2], h = '';
    if (s === 'bob') h += q('M41 60Q36 26 60 25Q84 26 79 60z', c); if (s === 'parting') h += q('M40 62Q36 26 60 25Q84 26 80 62z', c);
    h += q('M43 46Q43 31 60 31Q78 31 78 46Q78 66 60 66Q43 66 43 46z', skin) + q('M70 33Q78 38 78 46Q78 64 62 66Q75 58 70 33z', dk(skin, .13)) + e(48, 53, 3.4, 2.2, mix(skin, '#e0604a', .35)) + e(74, 53, 3, 2.2, mix(skin, '#e0604a', .35));
    if (s === 'short') h += q('M41 45Q40 25 60 25Q81 25 79 45Q74 36 62 36Q50 38 47 36Q43 39 41 45z', c); if (s === 'mop') h += q('M40 46Q38 34 45 32Q46 24 55 27Q62 21 68 27Q78 25 77 34Q83 38 79 46Q75 39 69 40Q64 36 58 40Q51 37 40 46z', c);
    if (s === 'bob') h += q('M42 47Q40 27 60 27Q80 27 79 47Q74 38 60 38Q48 38 42 47z', c); if (s === 'parting') h += q('M42 50Q41 28 58 28Q54 38 42 50zM58 28Q80 27 79 50Q70 42 58 28z', c);
    if (s === 'beard') h += q('M42 44Q42 27 60 27Q80 27 79 44Q74 35 60 35Q48 35 42 44z', c) + q('M43 50Q47 58 60 55Q73 58 78 50Q79 68 60 68Q42 68 43 50z', c); return h + look(60, 47, m);
  }
  function helmet(w, m, old) {
    var B = old ? '#6fae96' : BRASS, D = old ? '#47826e' : BRASSD, H = old ? '#b7dcc4' : BRASSL, k;
    var h = p('M52 4h16v10h-16z', D) + p('M47 2h26v5h-26z', B, 2.2) + e(60, 45, 36, 35, B, 2.8) + q('M78 15Q96 26 95 48Q93 72 70 79Q88 62 86 42Q85 26 78 15z', D) + l('M31 34Q36 20 48 15', H, 4) + e(21, 46, 6, 9, D, 2.4) + e(99, 46, 5, 9, D, 2.4);
    h += e(60, 46, 29, 29, D, 2.6) + e(60, 46, 25, 25, '#cfe9e6', 2.2); for (k = 0; k < 8; k++) h += e((60 + 27.2 * Math.cos(k * .785 + .39)).toFixed(1), (46 + 27.2 * Math.sin(k * .785 + .39)).toFixed(1), 1.500, 1.500, H);
    return h + '<g transform="translate(60 47) scale(1.14) translate(-60 -47)">' + head(w, m) + '</g>' + l('M39 38Q43 28 52 25', '#ffffff', 3);
  }
  function diver(who, m, old) {
    var w = WHO[who], s = old ? '#b98a3a' : w[3], d = dk(s, .26), b = '#6d5a48';
    return p('M17 88q0 -8 8 -8h12v56h-12q-8 0 -8 -8z', BRASSD) + l('M22 90v34', BRASSL, 3) + p('M40 126h20l-1 48h-22z', d) + p('M61 126h20l3 48h-22z', dk(s, .36)) + p('M33 168h27v16h-31q-3 -10 4 -16z', b) + p('M61 168h25q8 6 6 16h-31z', dk(b, .2)) + l('M33 180h25M64 180h26', '#a08a70', 2) +
      p('M36 82Q60 72 86 82Q95 108 89 140Q60 148 32 140Q26 108 36 82Z', s) + q('M74 79L86 82Q95 108 89 140Q80 143 70 144Q84 116 74 79z', d) + l('M40 92Q35 112 37 130', lt(s, .5), 3) + p('M32 122Q60 130 91 122l-1 11Q60 141 32 133z', b, 2.2) + p('M52 124h17v13h-17z', BRASS, 2.2) +
      l('M44 86L56 124M78 86L66 124', b, 4) + e(61, 104, 7, 7, BRASS, 2.2) + e(61, 104, 3.6, 3.6, '#fff0b0') + e(61, 82, 30, 9, BRASSD, 2.6) + e(61, 80, 26, 6, BRASS) + helmet(w, m, old);
  }
  function chief(m) {   // on land: oilskin, black cap, whistle
    var c = '#efb22e', d = '#bd7f1c', w = WHO.brack;
    return p('M42 132h17v42h-19z', '#33455a') + p('M61 132h18l2 42h-19z', '#26374a') + p('M34 168h26v16h-30q-3 -10 4 -16z', '#2a2f3a') + p('M61 168h25q8 6 6 16h-31z', '#1f2530') + p('M40 78Q60 70 82 78Q94 108 92 150Q60 158 28 150Q28 108 40 78Z', c) + q('M70 74L82 78Q94 108 92 150Q80 153 72 154Q82 116 70 74z', d) + l('M60 82V153', INK, 2) + e(65, 98, 2.4, 2.4, INK) + e(65, 114, 2.4, 2.4, INK) + e(65, 130, 2.4, 2.4, INK) + p('M38 76Q60 90 84 76L88 88Q60 104 34 88z', d) + l('M52 92Q56 110 66 104', '#7a4a2a', 2) + p('M62 102h12v7h-12z', '#e8e2d0', 2) +
      p('M36 44Q34 20 60 19Q86 20 85 44Q86 74 60 76Q36 74 36 44Z', w[0]) + q('M74 24Q86 30 85 46Q85 72 62 76Q80 62 74 24z', dk(w[0], .14)) + p('M33 56Q29 44 35 36h7Q38 48 41 60zM88 56Q92 44 86 36h-7Q83 48 80 60z', w[1], 2) + l('M43 60q3 3 7 3M72 63q4 0 7 -3', dk(w[0], .3), 1.800) + p('M33 38Q32 8 60 7Q88 8 88 38Q60 28 33 38Z', '#2b3440') + p('M31 41Q60 28 90 41l-1 -10Q60 18 32 31z', '#3d4957') + '<g transform="translate(0 4)">' + look(60, 46, m, 1.05) + '</g>';
  }
  function echo(m) {
    return e(60, 180, 22, 4, 'rgba(8,20,36,.25)') + l('M60 62V44', BRASSD, 5) + p('M24 42Q42 34 60 42Q78 34 96 42Q78 52 60 44Q42 52 24 42z', BRASSL) + p('M10 100l20 -10v22zM110 100l-20 -10v22z', BRASSD) + e(60, 100, 36, 36, BRASS, 2.8) + q('M80 70Q100 82 96 106Q92 130 68 136Q88 118 86 98Q86 80 80 70z', BRASSD) + l('M32 88Q38 74 50 69', BRASSL, 4) + l('M60 64V72M60 128V136M24 101h8', INK, 2) + e(62, 100, 22, 22, BRASSD, 2.6) + e(62, 100, 17, 17, '#17405a', 2) + e(64, 100, m === 'oh' ? 13 : 10, m === 'oh' ? 13 : 10, '#ffe08a') + e(67, 97, 3.4, 3.4, '#fff') + (m === 'sad' ? p('M43 92Q56 76 82 88L80 78Q60 66 44 80z', BRASS, 2) : m === 'sly' || m === 'flat' ? p('M42 96h41Q80 78 62 78Q46 78 42 96z', BRASS, 2) : m === 'cross' ? p('M42 84L82 96Q80 78 62 78Q48 78 42 84z', BRASS, 2) : '') + p('M50 134h22l-4 12h-14z', BRASSD);
  }
  function radio(m) {
    return p('M20 112h82v72h-82z', '#8a6038') + q('M84 113h17v70h-17z', '#5f3f26') + l('M20 136h82M20 160h82M44 112v24M72 136v24M50 160v24', INK, 2) + l('M84 52L98 8', INK, 5) + l('M84 52L98 8', '#c9d3d6', 2.4) + p('M14 52q0 -8 8 -8h76q8 0 8 8v60h-92z', '#c9742c') + q('M90 45h8q8 0 8 8v58h-16z', '#93491d') + e(46, 80, 25, 25, '#5a3420', 2.6) + e(46, 80, 19, 19, '#e6c58a', 2) + l('M31 72h30M28 80h36M31 88h30', '#8a6038', 3) + e(88, 66, 7, 7, m === 'sad' || m === 'flat' ? '#7a8a6a' : '#ffdf70', 2.4) + e(88, 92, 8, 8, '#efe3c8', 2.4) + l(m === 'cross' ? 'M88 92L93 87' : 'M88 92L84 86', INK, 2.4) + (m === 'cross' ? l('M8 60L0 54M7 76H-2M8 92L0 98', '#ffdf70', 4) : '');
  }
  function crab(m) {
    var c = '#d2563a', d = '#97321f', L = '#f0936a';
    return l('M44 100L20 128M52 106L36 142M118 100L144 128M110 106L128 142', INK, 9) + l('M44 100L20 128M52 106L36 142M118 100L144 128M110 106L128 142', d, 5) + l('M34 74L18 52M128 74L146 52', INK, 12) + l('M34 74L18 52M128 74L146 52', c, 8) + p('M18 56Q-8 48 2 18Q10 4 26 8L20 26L38 16Q44 44 18 56Z', c) + p('M146 56Q172 48 162 18Q154 4 138 8L144 26L126 16Q120 44 146 56Z', c) + p('M28 86Q28 54 82 52Q136 54 136 86Q132 122 82 124Q32 122 28 86Z', c) + q('M112 58Q136 66 136 86Q132 122 82 124Q124 108 112 58z', d) + l('M42 76Q52 64 68 62', L, 5) + e(54, 96, 4, 3, L) + e(66, 106, 3, 2.4, L) + l('M66 56V34M98 56V34', INK, 6) + e(66, 28, 10, 10, '#fff', 2.6) + e(98, 28, 10, 10, '#fff', 2.6) + e(68, 29, 4, 4.500, INK) + e(100, 29, 4, 4.500, INK) +
      (m === 'cross' ? l('M55 14l18 8M109 14l-18 8', INK, 4) : m === 'sly' ? p('M55 26h22q-2 -10 -11 -10t-11 10zM87 26h22q-2 -10 -11 -10t-11 10z', c, 2) : m === 'oh' ? l('M56 12q10 -5 18 0M90 12q10 -5 18 0', INK, 3) : '') + (m === 'oh' ? e(84, 92, 6, 7, '#5f1a14', 2) : l(m === 'cross' ? 'M70 96q14 -10 28 0' : 'M70 90q14 11 28 0', INK, 3));
  }
  function undertow(m) {
    var c = '#8fa3ab', d = '#62798a', L = '#cfdcdc';
    return p('M64 8Q98 8 96 46Q96 64 108 76Q128 96 112 122Q98 142 112 160Q116 176 96 182Q74 188 60 178Q38 190 20 176Q6 160 22 142Q34 128 20 110Q6 88 28 72Q38 62 36 44Q36 8 64 8Z', c) + q('M78 12Q98 16 96 46Q96 64 108 76Q128 96 112 122Q98 142 112 160Q114 176 92 183Q106 166 92 146Q80 126 96 108Q104 90 88 76Q76 62 82 42Q84 24 78 12z', d) +
      l('M40 82Q62 98 92 84M32 106Q58 124 90 108M38 134Q62 146 88 132M30 160Q56 172 90 160', d, 5) + l('M44 78Q62 90 84 80M36 100Q56 114 78 106M46 128Q60 136 78 130', L, 3) + l('M48 26Q52 16 64 15', L, 4) + e(54, 42, 7, m === 'sly' || m === 'flat' ? 4 : 9, '#12283a', 0) + e(78, 42, 7, m === 'sly' || m === 'flat' ? 4 : 9, '#12283a', 0) + e(56, 40, 2, 2, '#ffe08a') + e(80, 40, 2, 2, '#ffe08a') + (m === 'cross' ? l('M44 28l14 7M88 28l-14 7', INK, 4) : '') + (m === 'oh' ? e(66, 62, 6, 8, '#12283a') : l(m === 'cross' ? 'M56 66q10 -8 20 0' : m === 'sly' ? 'M54 60q14 10 26 -2' : 'M56 60q10 6 20 0', INK, 3));
  }
  function maze(m) {
    var c = '#7f9c98', d = '#557270', L = '#b8cdc4', K = '#1c3440', arch = function (x, y, w, h) { return p('M' + (x - w / 2) + ' ' + y + 'v' + -h * .55 + 'q0 ' + -h * .45 + ' ' + w / 2 + ' ' + -h * .45 + 't' + w / 2 + ' ' + h * .45 + 'v' + h * .55 + 'z', K, 2.2); };
    return p('M6 184Q2 150 26 146Q30 122 52 126H100Q124 122 128 146Q150 150 146 184Z', d) + arch(30, 184, 22, 28) + arch(122, 184, 22, 28) + arch(76, 184, 30, 40) + e(76, 172, 8, 11, '#ffcf6a') + e(76, 175, 4, 6, '#fff3c0') + p('M34 60Q32 8 78 6Q122 8 120 62Q120 112 96 128H60Q36 112 34 60Z', c) + q('M98 12Q122 24 120 62Q120 112 96 128H80Q110 96 98 12z', d) + l('M40 44h20v-16h22v12h20v-14M44 30h8M70 14v8M112 56h-12v-8M92 20h12', K, 4) + l('M42 78Q40 58 42 50', L, 3) + e(62, 68, 9, m === 'sly' || m === 'flat' ? 4 : m === 'oh' ? 10 : 7, K) + e(94, 68, 9, m === 'sly' || m === 'flat' ? 4 : m === 'oh' ? 10 : 7, K) + e(64, 68, 3, 3, '#ffe08a') + e(96, 68, 3, 3, '#ffe08a') + l(m === 'sad' ? 'M50 58l18 -7M106 58l-18 -7' : m === 'sly' ? 'M52 55l18 5M104 50l-18 6' : 'M52 54h18M86 54h18', K, 4) + p('M78 70l-7 20h13', c, 2.4) + (m === 'oh' ? e(78, 106, 7, 8, K) : l(m === 'sad' ? 'M64 108q14 -8 28 0' : 'M62 102q16 10 32 -2', K, 4));
  }
  function squid(m) {
    var c = '#b04a66', d = '#7a2c4c', L = '#e59a9e', a = '';
    [['M60 96Q20 100 14 140Q10 172 34 178', 17], ['M72 112Q40 124 44 156Q46 180 64 182', 16], ['M100 118Q90 146 100 182', 16], ['M128 112Q160 124 156 156Q154 180 136 182', 16], ['M140 96Q182 100 186 140Q190 172 166 178', 17], ['M58 84Q12 74 6 40Q6 20 22 18', 14], ['M142 84Q190 74 194 40Q194 20 178 18', 14]].forEach(function (t) { a += l(t[0], INK, t[1] + 5) + l(t[0], c, t[1]) + '<path d="' + t[0] + '" fill="none" stroke="' + L + '" stroke-width="5" stroke-dasharray=".1 11" stroke-linecap="round"/>'; });
    return '<g transform="translate(5 10) scale(.95)">' + a + p('M100 -4Q152 6 154 66Q152 122 100 124Q48 122 46 66Q48 6 100 -4Z', c) + q('M124 4Q154 22 154 66Q152 122 100 124Q142 90 124 4z', d) + l('M60 44Q66 20 84 12', L, 6) + e(82, 26, 5, 4, L) + e(100, 18, 4, 3, L) + e(100, 70, 33, m === 'sad' ? 27 : 31, '#fff1c4', 3.4) + e(102, 72, 17, m === 'sad' ? 18 : 22, '#173048') + e(109, 62, 6, 7, '#fff') + e(96, 82, 3, 3, '#fff') + (m === 'sad' ? p('M64 66Q82 32 134 52L130 36Q86 18 62 50z', c, 2.4) : '') + '</g>';
  }
  function lampless(m) {   // big, dark, shy; it holds its own hands
    var c = '#2c3f63', d = '#1a2947', L = '#5f7ba6', E = '#e6f7f2', r = m === 'oh' ? 15 : 12;
    return p('M100 4Q152 4 158 62Q196 86 194 146Q196 196 186 226H14Q4 196 6 146Q4 86 42 62Q48 4 100 4Z', c, 3) + q('M130 12Q154 26 158 62Q196 86 194 146Q196 196 186 226H140Q172 160 144 96Q132 66 130 12z', d) + l('M58 46Q64 22 84 15M22 122Q26 98 42 82', L, 5) + l('M46 118Q42 160 50 200M88 176Q86 200 90 220M156 122Q162 160 152 204', d, 5) + e(26, 226, 20, 7, d) + e(174, 226, 18, 7, d) +
      e(78, 62, r, m === 'sad' ? r * .8 : m === 'flat' ? 3 : r * 1.15, E, 2.6) + e(126, 62, r, m === 'sad' ? r * .8 : m === 'flat' ? 3 : r * 1.15, E, 2.6) + e(80, 64, 5, 6, '#14233c') + e(128, 64, 5, 6, '#14233c') + (m === 'sad' ? l('M62 48l22 -8M142 48l-22 -8', L, 4) : l('M66 42q10 -6 20 -2M118 40q10 -4 20 2', L, 4)) + (m === 'oh' ? e(103, 92, 6, 7, '#101c34') : l(m === 'sad' ? 'M92 94q11 -7 22 0' : 'M88 88q15 12 30 0', E, 3.4)) + e(64, 82, 7, 4, '#6a6f98') + e(142, 82, 7, 4, '#6a6f98') +
      p('M34 118Q48 150 88 146Q104 138 98 128Q84 122 74 128Q58 124 50 106z', c) + p('M168 118Q154 150 116 148Q98 142 102 130Q118 122 128 130Q144 126 152 106z', d) + l('M84 134q6 0 9 4M118 136q-6 0 -8 4', L, 2.6);
  }
  var SELF = { echo: echo, radio: radio, crab: crab, undertow: undertow, maze: maze, squid: squid, lampless: lampless };
  var BOX = { crab: [164, 146], maze: [152, 186], squid: [200, 186], lampless: [200, 230], undertow: [128, 188] };
  function old(id) { return /^(n31|c10|end)$/.test(id || ''); }   // from stop 31 the Chief wears her suit of thirty years ago
  function body(who, m, id) { m = m || ''; return SELF[who] ? SELF[who](m) : who === 'brack' && !old(id) ? chief(m) : diver(who, m, who === 'brack'); }
  function arm(who, id) { var s = who === 'brack' ? (old(id) ? '#b98a3a' : '#efb22e') : WHO[who][3], bare = who === 'brack' && !old(id); return p('M3 8Q3 1 11 1Q19 1 19 8L18 46H4z', dk(s, .1)) + l('M7 10V38', lt(s, .45), 2.4) + (bare ? '' : p('M3 40h16v7h-16z', BRASS, 2)) + p('M4 47h14q5 9 -1 14q-6 3 -12 0q-6 -6 -1 -14z', bare ? WHO.brack[0] : '#6d5a48', 2.2); }
  var ARMS = { box: [22, 64], pivot: [11, 8], hand: [11, 58], at: [[35, 90], [87, 90]] };
  function full(who, m, id) { return body(who, m, id) + (SELF[who] ? '' : ARMS.at.map(function (a, i) { return '<g transform="translate(' + (a[0] - 11) + ' ' + (a[1] - 8) + ') rotate(' + (i ? -12 : 12) + ' 11 8)">' + arm(who, id) + '</g>'; }).join('')); }
  function box(who) { return BOX[who] || [120, 186]; }
  var SIZE = { crab: .62, squid: 1.3, lampless: 1.42, maze: 1.2, undertow: 1.12, echo: .82, radio: .86 };
  var HAND = { crab: [20, 30], squid: [22, 22], lampless: [100, 128], undertow: [30, 110], maze: [76, 150], echo: [60, 150], radio: [60, 60] };
  function actor(who, id) {
    if (!WHO[who]) return null; var a = { box: box(who), moods: ['oh', 'sad', 'cross', 'sly', 'flat'], svg: function (m) { return body(who, m, id); }, size: SIZE[who] || 1, glides: !!SELF[who] && who !== 'crab' };
    if (SELF[who]) a.hand = HAND[who]; else a.arms = { box: ARMS.box, pivot: ARMS.pivot, hand: ARMS.hand, at: ARMS.at, svg: arm(who, id) }; return a;
  }
  var SRC = {};
  function src(who, id) { var k = who + (old(id) ? '+' : ''); if (!SRC[k]) { var b = box(who); SRC[k] = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -6 ' + (b[0] + 4) + ' ' + (b[1] + 8) + '" width="' + (b[0] + 4) * 2 + '" height="' + (b[1] + 8) * 2 + '">' + full(who, '', id) + '</svg>'); } return SRC[k]; }

  function lantern(glass, n) { return e(50, 56, 46, 44, 'rgba(255,205,100,.28)') + l('M34 26Q50 -2 66 26', INK, 6) + l('M34 26Q50 -2 66 26', BRASS, 3) + p('M32 24h36l5 10h-46z', BRASS) + p('M31 34h38v40h-38z', glass) + q('M43 70q-4 -14 7 -26q12 12 7 26z', '#ff9a2a') + q('M46 70q-2 -9 4 -16q7 8 4 16z', '#fff6cc') + l('M40 34v40M60 34v40', BRASSD, 3) + p('M27 74h46l4 14h-54z', BRASS) + (n ? '<path d="M53 77l-7 6h11M54 78v9" fill="none" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' : ''); }
  var THING = {
    lantern: function () { return lantern('#ffe08a', 1); }, lamp: function () { return lantern('#ffe08a'); },
    book: function () { return p('M8 26Q30 18 50 28Q70 18 92 26V78Q70 70 50 80Q30 70 8 78Z', '#7a4a2a') + p('M13 24Q32 16 50 26V74Q32 66 13 72zM87 24Q68 16 50 26V74Q68 66 87 72z', '#f4e6c2', 2.2) + l('M20 34q12 -4 22 1M20 44q12 -4 22 1M20 54q12 -4 22 1M58 35q12 -5 22 -1M58 45q12 -5 22 -1', '#8f7a56', 2.2); },
    map: function () { return p('M8 24L34 16L64 26L92 18V74L64 84L34 74L8 82z', '#f0dfb2') + l('M34 16V74M64 26V84', '#b59a62', 2) + l('M16 68Q30 40 48 54T84 32', '#2c7f92', 4) + l('M76 26l10 10M86 26l-10 10', '#b8402c', 4); },
    tablet: function () { return p('M18 12Q50 4 82 12L86 70L70 88L52 78L34 90L14 76z', '#9fb0a6') + q('M72 10L82 12L86 70L70 88L64 84Q76 50 72 10z', '#6f8580') + l('M30 60V44M26 50h8M24 68l6 -8l6 8', INK, 3.2) + e(30, 38, 4, 4, INK) + e(42, 48, 5, 5, '#ffd36a', 2) + l('M54 70Q50 26 66 26Q80 28 76 70', INK, 3.2) + e(62, 40, 2.4, 2.4, INK) + e(70, 40, 2.4, 2.4, INK); },
    pearl: function () { return e(50, 54, 26, 26, '#f6efe6', 3) + q('M66 34Q80 48 72 66Q62 80 46 79Q70 68 66 34z', '#c9c4d6') + e(42, 44, 7, 6, '#fff'); },
    glove: function () { return p('M34 88V58L18 46Q14 36 24 36L36 44L34 18Q38 10 44 18L46 38L50 12Q56 6 60 14V38L66 18Q74 14 75 22L71 46L78 40Q88 40 82 50L70 66V88z', '#e58a2c') + p('M31 78h42v12h-42z', BRASS); },
    boot: function () { return p('M28 10H60V52Q86 56 90 74V88H28z', '#6d5a48') + q('M48 12H59V53Q84 58 88 74V86H60Q56 50 48 12z', '#4a3d34') + p('M24 80h68v10h-68z', '#a08a70') + p('M24 10h40v12h-40z', BRASS); },
    lunchbox: function () { return l('M36 34Q50 10 64 34', INK, 8) + l('M36 34Q50 10 64 34', '#c9d3d6', 4) + p('M12 36q0 -6 6 -6h64q6 0 6 6v46h-76z', '#d2563a') + q('M72 31h10q5 0 5 6v44h-15z', '#97321f') + p('M12 48h76v8h-76z', '#efe3c8', 2.2) + p('M44 44h12v16h-12z', BRASS, 2.2) + e(28, 70, 5, 4, '#efe3c8'); },
    umbrella: function () { return l('M50 40V82Q50 92 60 90Q66 88 64 80', INK, 7) + l('M50 40V82Q50 92 60 90Q66 88 64 80', '#8a6038', 3) + p('M8 46Q12 10 50 8Q88 10 92 46Q80 36 70 46Q60 36 50 46Q40 36 30 46Q20 36 8 46Z', '#7a5a9a') + q('M50 8Q88 10 92 46Q80 36 70 46Q68 22 50 8z', '#54386f'); },
    tube: function () { return p('M22 26L74 14L84 70L46 82z', '#cfd8d4') + q('M58 18L74 14L84 70L64 76z', '#93a5a6') + p('M44 80L86 68L88 78L48 90z', '#d2563a', 2.2) + l('M36 38q14 -8 24 -2q-8 10 -24 2l-7 5v-9z', '#2c7f92', 3); },
    wrench: function () { return '<g transform="rotate(35 50 50)">' + p('M42 40V92Q50 98 58 92V40Q74 30 68 12L58 22H44L34 10Q26 28 42 40z', '#b9c4c8') + q('M52 42V94L58 92V40Q74 30 68 12L62 18Q66 30 52 42z', '#7f8f98') + '</g>'; },
    jelly: function () { return l('M30 52Q24 70 32 90M42 54Q48 72 40 94M56 54Q50 74 60 94M68 52Q76 70 66 88', '#e9b8d6', 4) + p('M16 52Q14 12 50 10Q86 12 84 52Q74 44 66 54Q58 46 50 54Q42 46 34 54Q26 44 16 52Z', '#d98fc0') + l('M28 38Q32 22 46 19', '#ffe3f2', 5) + e(42, 38, 3, 4, INK) + e(60, 38, 3, 4, INK); },
    fish: function () { return p('M70 50L94 30Q88 50 94 72z', '#d79a3c') + p('M8 50Q30 18 72 48Q32 84 8 50Z', '#f0c35a') + l('M40 34Q48 50 40 66M54 38Q60 50 54 62', '#b3762a', 3.6) + e(24, 46, 5, 5, '#fff', 2) + e(23, 47, 2.4, 2.4, INK); },
    glow: function () { return e(50, 50, 44, 44, 'rgba(170,245,210,.25)') + e(50, 50, 24, 24, 'rgba(190,250,215,.55)') + e(50, 50, 11, 11, '#f2ffe6'); }
  };
  return { WHO: WHO, actor: actor, src: src, full: full, box: box, thing: function (n) { return THING[n] ? THING[n]() : null; }, things: Object.keys(THING), lantern: lantern, p: p, q: q, l: l, e: e, dk: dk, lt: lt, mix: mix, INK: INK };
})();
if (typeof module === 'object' && module.exports) module.exports = LD_FIG;

/* The pyjama monsters: comic pictures of the Sleepers, drawn by us. sleeperSVG(id, mood), mood = sleep | grump | happy (a Gem = a mug of coffee).
   One hand: ink line round everything, flat colour with one shadow tone, big eyes. Picture 200 x 220, the wall and the blanket run on past it. SAMPLE: not wired into the build yet. */
var SLEEPERS = (function () {
  var INK = '#2b2135';
  function p(d, f, x) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (x || '') + '/>'; }
  function flat(d, f) { return p(d, f, ' stroke="none"'); }
  function ln(d, w, c) { return p(d, 'none', ' stroke-width="' + (w || 4) + '"' + (c ? ' stroke="' + c + '"' : '')); }
  function c(x, y, r, f, x2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (x2 || '') + '/>'; }
  function e(x, y, rx, ry, f, x2) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (x2 || '') + '/>'; }
  function g(s, x, y, rot, sc) { return '<g transform="translate(' + (x || 0) + ' ' + (y || 0) + ')' + (rot ? ' rotate(' + rot + ')' : '') + (sc ? ' scale(' + sc + ')' : '') + '">' + s + '</g>'; }
  var NS = ' stroke="none"';
  // one pair of eyes; lid = skin colour, a closed eye keeps a dark line
  function eyes(x, y, gap, r, mood, lid) {
    return [-1, 1].map(function (s) {
      var ex = x + s * gap;
      if (mood === 'sleep') return c(ex, y, r, lid) + ln('M' + (ex - r * .72) + ' ' + (y + r * .1) + ' Q' + ex + ' ' + (y + r * .8) + ' ' + (ex + r * .72) + ' ' + (y + r * .1), 5);
      if (mood === 'happy') return c(ex, y, r, '#fff') + c(ex - 1, y + 1, r * .6, INK, NS) + c(ex - r * .3, y - r * .28, r * .24, '#fff', NS) + p('M' + (ex - r * .86) + ' ' + (y + r * .52) + ' Q' + ex + ' ' + (y + r * .12) + ' ' + (ex + r * .86) + ' ' + (y + r * .52) + ' A' + r + ' ' + r + ' 0 0 1 ' + (ex - r * .86) + ' ' + (y + r * .52) + 'Z', lid, ' stroke-width="4"');   // the cheeks push the eyes up
      // grumpy: heavy lid that falls towards the nose, small pupil, bag under the eye
      var a = y - r * (s < 0 ? .5 : -.12), b = y - r * (s < 0 ? -.12 : .5);
      return c(ex, y, r, '#fff') + c(ex - s * r * .2, y + r * .36, r * .3, INK, NS) +
        '<clipPath id="k' + (s > 0 ? 'r' : 'l') + '"><circle cx="' + ex + '" cy="' + y + '" r="' + r + '"/></clipPath><g clip-path="url(#k' + (s > 0 ? 'r' : 'l') + ')">' + p('M' + (ex - r * 1.3) + ' ' + a + ' L' + (ex + r * 1.3) + ' ' + b + ' V' + (y - r * 2) + ' H' + (ex - r * 1.3) + 'Z', lid) + '</g>' + c(ex, y, r, 'none') +
        ln('M' + (ex - r * .6) + ' ' + (y + r * 1.34) + ' q' + r * .6 + ' ' + r * .3 + ' ' + r * 1.2 + ' 0', 3.5);
    }).join('');
  }
  function wall(col, mood) {
    var o = '<rect x="-300" y="-300" width="800" height="820" fill="' + col[0] + '" stroke="none"/>';
    if (mood === 'grump') for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, b = a + .26, q = function (t) { return (100 + Math.cos(t) * 420).toFixed(0) + ' ' + (100 + Math.sin(t) * 420).toFixed(0); }; o += flat('M100 100 L' + q(a) + ' L' + q(b) + 'Z', col[1]); }   // the alarm
    if (mood === 'sleep') o += c(168, 34, 17, '#fff3b8', NS) + c(160, 29, 15, col[0], NS) + c(26, 60, 3, '#fff3b8', NS) + c(182, 78, 3, '#fff3b8', NS) + c(54, 18, 3.5, '#fff3b8', NS);
    if (mood === 'happy') o += c(100, 104, 92, col[1], NS);
    return o;
  }
  function pillow(y, burnt) {
    return p('M14 ' + (y + 6) + ' Q4 ' + (y - 10) + ' 24 ' + (y - 8) + ' Q100 ' + (y - 24) + ' 176 ' + (y - 8) + ' Q196 ' + (y - 10) + ' 186 ' + (y + 6) + ' Q194 ' + (y + 46) + ' 188 ' + (y + 76) + ' H12 Q6 ' + (y + 46) + ' 14 ' + (y + 6) + 'Z', '#fffaf0') +
      (burnt ? flat('M150 ' + (y - 10) + ' Q178 ' + (y - 8) + ' 186 ' + (y + 6) + ' Q190 ' + (y + 28) + ' 189 ' + (y + 40) + ' Q176 ' + (y + 34) + ' 178 ' + (y + 22) + ' Q164 ' + (y + 22) + ' 166 ' + (y + 8) + ' Q152 ' + (y + 6) + ' 150 ' + (y - 10) + 'Z', '#5a4a55') : '');
  }
  function blanket(y, a, b, kind) {
    var o = p('M-300 ' + (y + 6) + ' H-10 Q30 ' + (y - 8) + ' 66 ' + (y + 2) + ' Q104 ' + (y + 12) + ' 140 ' + y + ' Q176 ' + (y - 8) + ' 210 ' + (y + 6) + ' H500 V520 H-300Z', a), i, k;
    if (kind === 'dots') for (i = -5; i < 13; i++) for (k = 0; k < 4; k++) o += c(i * 34 + (k % 2) * 17 + 6, y + 46 + k * 30, 6, b, NS);
    if (kind === 'check') { for (i = -6; i < 14; i++) o += flat('M' + (i * 36) + ' ' + (y + 24) + ' h15 V520 h-15Z', b); for (k = 0; k < 4; k++) o += '<rect x="-300" y="' + (y + 40 + k * 34) + '" width="800" height="13" fill="' + b + '" stroke="none" opacity=".55"/>'; }
    if (kind === 'stars') for (i = -5; i < 13; i++) for (k = 0; k < 4; k++) o += g(flat('M0 -9 L3 -3 L9 0 L3 3 L0 9 L-3 3 L-9 0 L-3 -3Z', b), i * 36 + (k % 2) * 18 + 10, y + 46 + k * 30);
    return o + p('M-300 ' + (y + 6) + ' H-10 Q30 ' + (y - 8) + ' 66 ' + (y + 2) + ' Q104 ' + (y + 12) + ' 140 ' + y + ' Q176 ' + (y - 8) + ' 210 ' + (y + 6) + ' H500 V' + (y + 26) + ' H210 Q176 ' + (y + 12) + ' 140 ' + (y + 20) + ' Q104 ' + (y + 32) + ' 66 ' + (y + 22) + ' Q30 ' + (y + 12) + ' -10 ' + (y + 26) + ' H-300Z', '#fffaf0');
  }
  function zzz(x, y) { return [[0, 0, 1], [17, -22, .74], [30, -39, .52]].map(function (z) { return g('<path d="M-10 -9 H9 L-9 9 H10" fill="none" stroke="' + INK + '" stroke-width="13"/><path d="M-10 -9 H9 L-9 9 H10" fill="none" stroke="#fff" stroke-width="6"/>', x + z[0], y + z[1], -8, z[2]); }).join(''); }
  function mug(x, y, col, sc) { return g(ln('M20 -10 q18 -2 16 13 q-2 14 -18 12', 13) + ln('M20 -10 q18 -2 16 13 q-2 14 -18 12', 5, col) + p('M-22 -20 H22 L19 24 Q0 30 -19 24Z', col) + e(0, -20, 22, 7, '#6b3f2a') + p('M0 12 C-14 2 -9 -9 0 -2 C9 -9 14 2 0 12Z', '#fff', NS) + ln('M-9 -34 q-7 -8 0 -15 q7 -8 0 -15 M9 -34 q-7 -8 0 -15 q7 -8 0 -15', 5, '#fff'), x, y, 0, sc || 1); }
  function paw(x, y, f, s) { s = s || 1; return p('M' + (x - 15) + ' ' + (y + 12) + ' Q' + (x - 19) + ' ' + (y - 9) + ' ' + (x - 9) + ' ' + (y - 9) + ' Q' + (x - 5) + ' ' + (y - 17) + ' ' + x + ' ' + (y - 10) + ' Q' + (x + 6) + ' ' + (y - 17) + ' ' + (x + 10) + ' ' + (y - 9) + ' Q' + (x + 19) + ' ' + (y - 8) + ' ' + (x + 15) + ' ' + (y + 12) + 'Z', f); }
  function stripes(d, f, s, id) { var o = p(d, f) + '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">'; for (var i = 0; i < 15; i++) o += flat('M' + (i * 16 - 6) + ' 90 h7 V240 h-7Z', s); return o + '</g>' + p(d, 'none'); }

  var B = {
    ash: { w: ['#8f86c9', '#a79ddb'], g: ['#ffd98a', '#ffe9b5'], h: ['#cfc4f2', '#e2daf9'], bl: ['#2f9c95', '#7fd0c4', 'dots'], burnt: 1, draw: function (m) {
      var S = '#f0744f', D = '#c94f3f', W = '#ffd9a0', y = m === 'sleep' ? 14 : 0, o = '';
      if (m !== 'sleep') o += p('M58 150 Q12 118 6 60 Q24 76 34 70 Q38 92 52 88 Q58 106 72 108Z', D) + p('M142 150 Q188 118 194 60 Q176 76 166 70 Q162 92 148 88 Q142 106 128 108Z', D);   // small wings
      o += stripes('M54 220 Q50 158 78 148 H122 Q150 158 146 220Z', '#fff1cf', '#e8a94a', 'pj');
      var hd = p('M52 74 Q36 52 40 30 Q58 40 70 54Z', W) + p('M148 74 Q164 52 160 30 Q142 40 130 54Z', W) +
        p('M100 44 Q156 44 156 92 Q172 112 162 136 Q148 160 100 160 Q52 160 38 136 Q28 112 44 92 Q44 44 100 44Z', S) + flat('M41 124 Q30 146 60 154 Q100 164 140 154 Q170 146 159 124 Q140 148 100 148 Q60 148 41 124Z', D) +
        e(100, 122, 42, 22, '#ff9a6e', NS) + e(84, 112, 5, 4, INK, NS) + e(116, 112, 5, 4, INK, NS);
      hd += eyes(100, 86, 27, 20, m, m === 'grump' ? D : '#ff9a6e');
      hd += m === 'sleep' ? p('M84 134 Q100 148 116 134 Q112 152 100 152 Q88 152 84 134Z', '#8f2f45') + p('M92 146 Q100 166 108 146Z', '#8fd6f2', ' stroke-width="3.5"') : m === 'grump' ? ln('M72 144 Q100 122 128 144', 6) + p('M78 140 L84 126 L90 134Z', '#fff', ' stroke-width="3.5"') + p('M122 140 L116 126 L110 134Z', '#fff', ' stroke-width="3.5"') : p('M70 126 Q100 142 130 126 Q126 152 100 154 Q74 152 70 126Z', '#8f2f45') + p('M78 130 L84 141 L90 133Z', '#fff', ' stroke-width="3"') + p('M122 130 L116 141 L110 133Z', '#fff', ' stroke-width="3"');
      // the nightcap; it stands up when the alarm rings
      hd += m === 'grump' ? p('M58 58 Q74 22 98 -14 Q126 22 142 58Z', '#4b8fd6') + flat('M75 28 L122 28 L132 44 L66 44Z', '#bfe0ff') + c(98, -12, 13, '#fff') : p('M56 60 Q68 14 116 14 Q170 18 178 62 Q164 52 146 58Z', '#4b8fd6') + flat('M74 31 Q88 18 104 17 L112 54 L92 55Z', '#bfe0ff') + flat('M134 18 Q152 24 162 34 L146 54 L134 54Z', '#bfe0ff') + p('M56 60 Q68 14 116 14 Q170 18 178 62 Q164 52 146 58', 'none') + c(177, 70, 13, '#fff');
      hd += p('M50 62 Q48 50 60 50 Q100 40 140 50 Q152 50 150 62 Q148 70 140 68 Q100 58 60 68 Q52 70 50 62Z', '#fff');
      o += g(hd, 0, y);
      if (m === 'grump') o += e(20, 128, 8, 6, '#fff', ' stroke-width="4"') + e(180, 128, 8, 6, '#fff', ' stroke-width="4"') + e(12, 114, 5, 4, '#fff', ' stroke-width="3.5"') + e(188, 114, 5, 4, '#fff', ' stroke-width="3.5"');
      return o; }, front: function (m) { return m === 'sleep' ? zzz(24, 66) + ln('M176 78 q-8 -9 0 -17 q8 -9 0 -17', 5, '#fff') : m === 'grump' ? paw(64, 186, '#f0744f') + paw(136, 186, '#f0744f') : mug(100, 192, '#f2c84b') + paw(73, 198, '#f0744f') + paw(127, 198, '#f0744f'); } },

    bones: { w: ['#6f8fbf', '#87a6d3'], g: ['#ffb9a0', '#ffd0bd'], h: ['#bfe3e8', '#d9f1f3'], bl: ['#c94f6d', '#e98aa0', 'check'], draw: function (m) {
      var S = '#fff3da', D = '#dcc9a8', o = '', y = m === 'sleep' ? 14 : 0;
      o += stripes('M50 220 Q46 166 78 154 H122 Q154 166 150 220Z', '#cfe6ff', '#4b7fc4', 'pj');
      if (m === 'happy') o += p('M76 164 Q100 156 124 164 L122 220 H78Z', '#4a3f63') + [172, 186, 200].map(function (q) { return ln('M80 ' + q + ' Q100 ' + (q - 8) + ' 120 ' + q, 10) + ln('M80 ' + q + ' Q100 ' + (q - 8) + ' 120 ' + q, 5, S); }).join('') + ln('M100 152 Q106 170 98 184 Q92 196 100 214', 8, '#6b3f2a');
      else o += ln('M84 168 q16 -7 32 0 M86 180 q14 -7 28 0', 9) + ln('M84 168 q16 -7 32 0 M86 180 q14 -7 28 0', 4.5, S);
      if (m === 'grump') o += p('M52 172 Q18 176 10 206 Q22 218 34 210 Q42 200 58 200Z', '#cfe6ff') + ln('M12 206 q10 9 22 4', 5);   // the empty sleeve
      var hd = p('M100 26 Q162 26 162 82 Q162 106 146 116 L144 134 Q142 144 100 144 Q58 144 56 134 L54 116 Q38 106 38 82 Q38 26 100 26Z', S) + flat('M39 92 Q42 108 54 116 L56 134 Q60 143 100 143 Q140 143 144 134 L146 116 Q158 108 161 92 Q150 110 136 112 L100 126 L64 112 Q50 110 39 92Z', D);
      hd += e(73, 84, 26, 27, '#4a3f63') + e(127, 84, 26, 27, '#4a3f63') + eyes(100, 85, 27, 17, m, '#8d7fb0');
      hd += p('M100 104 L108 117 Q100 121 92 117Z', '#4a3f63', NS);
      var jy = m === 'sleep' ? 12 : m === 'happy' ? 8 : 0, jaw = p('M62 132 H138 Q136 162 100 162 Q64 162 62 132Z', S);
      var up = '', i; for (i = 0; i < 5; i++) up += p('M' + (66 + i * 13.6) + ' 126 h13.6 v12 q-6.8 5 -13.6 0Z', '#fff', ' stroke-width="4"');
      hd = g(jaw, 0, jy) + (jy ? flat('M66 134 H134 L132 ' + (140 + jy) + ' H68Z', '#8f2f45') : '') + hd + up;
      hd += m === 'grump' ? ln('M46 50 L82 62 M154 50 L118 62', 8) + ln('M140 32 l-8 12 l9 5 l-6 10', 4) : ln('M140 32 l-8 12 l9 5 l-6 10', 4);
      if (m === 'sleep') hd += p('M36 74 Q34 58 46 58 Q100 46 154 58 Q166 58 164 74 L162 96 Q146 108 122 100 L100 90 L78 100 Q54 108 38 96Z', '#e98aa0') + ln('M56 80 q12 10 24 0 M120 80 q12 10 24 0', 5) + ln('M54 90 l-3 6 M68 92 v7 M82 88 l3 6 M118 88 l-3 6 M132 92 v7 M146 90 l3 6', 4);   // sleeping mask with drawn lashes
      return o + g(hd, 0, y - 2, 0) ; }, front: function (m) {
      var S = '#fff3da', bone = function (s) { return ln('M0 0 V46', 20) + c(-6, 50, 9, S) + c(6, 50, 9, S) + ln('M0 0 V48', 10, S) + p('M-13 2 Q-18 -16 -10 -18 L-8 -6 L-6 -24 Q0 -28 1 -8 L5 -22 Q12 -24 9 -4 L15 -12 Q21 -10 14 2 Q8 12 0 12 Q-9 12 -13 2Z', S); };
      return m === 'sleep' ? g(bone(), 150, 196, 74) + zzz(26, 62) : m === 'grump' ? g(bone(), 158, 128, 14) + p('M146 214 Q142 196 152 190 Q164 184 172 192 Q178 204 172 216Z', S) : mug(146, 176, '#8ed081', .9) + p('M122 184 Q118 172 128 170 L142 174 Q146 180 142 186 L128 190Z', S) + p('M46 190 q4 -20 18 -18 l10 6 q4 8 -4 14Z', S); } },

    brew: { w: ['#7c9a86', '#92b09b'], g: ['#ffcf6e', '#ffe08f'], h: ['#f7c9d9', '#fbdde7'], bl: ['#7d56b8', '#f2c84b', 'stars'], draw: function (m) {
      var S = '#a9d86e', D = '#7fb04e', H = '#e2597a', HD = '#b83f62', o = '', y = m === 'sleep' ? 16 : 0;
      o += p('M46 220 Q44 170 78 154 H122 Q156 170 154 220Z', '#f9b9cf') + p('M78 156 Q100 186 122 156 L132 166 Q102 206 68 166Z', '#fff');
      var hair = m === 'grump' ? 'M100 30 L120 6 L124 32 L154 14 L148 42 L182 38 L164 62 L194 74 L166 86 L188 110 L158 112 L166 136 L100 130 L34 136 L42 112 L12 110 L34 86 L6 74 L36 62 L18 38 L52 42 L46 14 L76 32 L80 6Z' : 'M100 24 Q164 20 168 82 Q178 120 160 144 Q130 154 100 146 Q70 154 40 144 Q22 120 32 82 Q36 20 100 24Z';
      var hd = p(hair, H) + p('M100 48 Q152 48 150 100 Q146 142 112 158 Q100 164 88 158 Q54 142 50 100 Q48 48 100 48Z', S) + flat('M52 112 Q60 144 88 157 Q100 163 112 157 Q140 144 148 112 Q134 142 100 144 Q66 142 52 112Z', D);
      hd += m === 'grump' ? flat('M56 74 Q58 34 100 34 Q142 34 144 74 Q100 56 56 74Z', H) + p('M50 78 L62 40 L78 62 L92 36 L104 60 L120 36 L128 62 L142 42 L150 78 Q100 58 50 78Z', H) : p('M48 90 Q46 42 100 42 Q154 42 152 90 Q140 62 104 62 Q64 60 48 90Z', H) + flat('M50 80 Q58 58 100 58 Q144 58 150 80 Q140 62 104 62 Q64 60 50 80Z', HD);
      hd += eyes(100, 92, 24, 18, m, m === 'grump' ? D : '#c7ea96');
      hd += p('M94 96 Q82 122 88 128 Q100 140 114 128 Q118 122 106 96', S) + c(108, 121, 4, D, ' stroke-width="3"');
      hd += m === 'sleep' ? p('M92 142 Q100 136 108 142 Q108 152 100 152 Q92 152 92 142Z', '#8f2f45', ' stroke-width="4.5"') : m === 'grump' ? p('M76 148 Q100 128 124 148 Q100 142 76 148Z', '#8f2f45', ' stroke-width="4.5"') + ln('M62 68 L88 80 M138 68 L112 80', 8) : p('M76 134 Q100 150 124 134 Q118 156 100 156 Q82 156 76 134Z', '#8f2f45', ' stroke-width="4.5"') + p('M94 145 h11 v7 h-11Z', '#fff', ' stroke-width="3"') + e(66, 122, 9, 6, '#ff9fae', NS) + e(134, 122, 9, 6, '#ff9fae', NS);
      // curlers: neat asleep, flying off at the alarm
      var cu = function (x, yy, r) { return g(p('M-15 -9 Q0 -13 15 -9 Q19 0 15 9 Q0 13 -15 9 Q-19 0 -15 -9Z', '#58c0e8') + ln('M-6 -10 V10 M5 -10 V10', 3.5), x, yy, r); };
      hd += m === 'grump' ? cu(28, 20, -40) + cu(174, 16, 36) + cu(100, 2, 8) : cu(100, 32, 0) + cu(62, 42, -30) + cu(138, 42, 30) + cu(36, 76, -70) + cu(164, 76, 70);
      return o + g(hd, 0, y); }, front: function (m) {
      return m === 'sleep' ? zzz(24, 54) : m === 'grump' ? g(ln('M20 -10 q18 -2 16 13 q-2 14 -18 12', 13) + ln('M20 -10 q18 -2 16 13 q-2 14 -18 12', 5, '#fff') + p('M-22 -20 H22 L19 24 Q0 30 -19 24Z', '#fff') + e(0, -20, 22, 7, '#4a3f63'), 146, 178, 128) + ln('M126 208 q-1 6 0 8', 7, '#6b3f2a') + paw(154, 186, '#a9d86e') + paw(56, 192, '#a9d86e') : mug(100, 194, '#58c0e8') + paw(73, 200, '#a9d86e') + paw(127, 200, '#a9d86e'); } }
  };
  function svg(id, m) {
    var d = B[id], k = { sleep: 'w', grump: 'g', happy: 'h' }[m], y = { sleep: 160, grump: 190, happy: 196 }[m];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 200 232" width="400" height="464" preserveAspectRatio="xMidYMid meet" style="overflow:visible"><g stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round">' +
      wall(d[k], m) + pillow(m === 'sleep' ? 92 : 112, d.burnt) + d.draw(m) + (m === 'sleep' ? blanket(y, d.bl[0], d.bl[1], d.bl[2]) : blanket(y + 6, d.bl[0], d.bl[1], d.bl[2])) + d.front(m) + '</g></svg>';
  }
  return { svg: svg, uri: function (id, m) { return 'data:image/svg+xml,' + encodeURIComponent(svg(id, m)); }, ids: Object.keys(B) };
})();

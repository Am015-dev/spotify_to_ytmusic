/* The Sleepers as a children's picture book: soft paint, sponge shading, pencil marks, paper grain, no ink outline. storySVG(id, mood), mood = sleep | grump | happy (a Gem = a mug of cocoa).
   Picture 200 x 232. The filters are heavy: the pictures are made into webp files once, the game never draws them live (make-pictures.js).
   More creatures: story-base.js, story-later.js, added with STORY.add(id, def); def.back(m) is painted between the bed and the creature. */
var STORY = (function () {
  var n = 0, PEN = '#5a4038';
  function pa(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  // one painted shape: colour, then sponge patches [path or [x,y,rx,ry], colour, strength] that stay inside it
  function S(d, f, sp, inner) {
    var id = 'c' + (++n);
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' + pa(d, f) + '<g clip-path="url(#' + id + ')">' + (inner || '') + (sp || []).map(function (s) {
      return '<g filter="url(#sponge)" opacity="' + (s[2] || .7) + '">' + (typeof s[0] === 'string' ? pa(s[0], s[1]) : '<ellipse cx="' + s[0][0] + '" cy="' + s[0][1] + '" rx="' + s[0][2] + '" ry="' + s[0][3] + '" fill="' + s[1] + '"/>') + '</g>'; }).join('') + '</g>';
  }
  function L(d, w, c, o) { return '<path d="' + d + '" fill="none" stroke="' + (c || PEN) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (o || .9) + '" filter="url(#pencil)"/>'; }
  function E(x, y, rx, ry) { ry = ry || rx; return 'M' + (x - rx) + ' ' + y + ' A' + rx + ' ' + ry + ' 0 1 1 ' + (x + rx) + ' ' + y + ' A' + rx + ' ' + ry + ' 0 1 1 ' + (x - rx) + ' ' + y + 'Z'; }
  function g(s, t) { return '<g transform="' + t + '">' + s + '</g>'; }
  function blush(x, y, r, c) { return '<g filter="url(#sponge)" opacity=".75">' + pa(E(x, y, r, r * .8), c || '#e8746a') + '</g>'; }
  function eyes(x, y, gap, m, skin) {
    return [-1, 1].map(function (s) {
      var X = x + s * gap;
      if (m === 'sleep') return L('M' + (X - 10) + ' ' + y + ' Q' + X + ' ' + (y + 10) + ' ' + (X + 10) + ' ' + y, 3.4, '#46322e', 1) + L('M' + (X - 6) + ' ' + (y + 6) + ' l-3 5 M' + X + ' ' + (y + 7) + ' v6 M' + (X + 6) + ' ' + (y + 6) + ' l3 5', 1.8);
      var o = pa(E(X, y, 9.5, 10.5), '#fffaf0') + pa(E(X + (m === 'grump' ? -s * 2 : 0), y + (m === 'grump' ? 3 : -1), 6, 6.8), '#3b2a2c') + pa(E(X + 2 + (m === 'grump' ? -s * 2 : 0), y - 3 + (m === 'grump' ? 3 : 0), 2.1), '#fff');
      if (m === 'grump') return o + pa('M' + (X - 13) + ' ' + (y - 14) + ' H' + (X + 13) + ' V' + (y + (s < 0 ? 0 : -7)) + ' L' + (X - 13) + ' ' + (y + (s < 0 ? -7 : 0)) + 'Z', skin) + L('M' + (X - 12) + ' ' + (y + (s < 0 ? -7 : 0)) + ' L' + (X + 12) + ' ' + (y + (s < 0 ? 0 : -7)), 3.2, '#46322e', 1) + L('M' + (X - 7) + ' ' + (y + 14) + ' q7 4 14 0', 1.8);
      return o + pa('M' + (X - 12) + ' ' + (y + 14) + ' V' + (y + 7) + ' Q' + X + ' ' + (y + 1) + ' ' + (X + 12) + ' ' + (y + 7) + ' V' + (y + 14) + 'Z', skin) + L('M' + (X - 9) + ' ' + (y + 6) + ' Q' + X + ' ' + (y + 1) + ' ' + (X + 9) + ' ' + (y + 6), 2);
    }).join('');
  }
  function star(x, y, r) { return pa('M' + x + ' ' + (y - r) + ' L' + (x + r * .3) + ' ' + (y - r * .3) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * .3) + ' ' + (y + r * .3) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * .3) + ' ' + (y + r * .3) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * .3) + ' ' + (y - r * .3) + 'Z', '#ffe9a8'); }
  // the bedroom: night, early morning, a warm late morning
  function room(m, wc) {
    var W = 'M-20 -30 H220 V240 H-20Z', o = S(W, wc[0], [[[30, 10, 90, 70], wc[1], .8], [[190, 160, 70, 90], wc[2], .6]]), i;
    if (m === 'sleep') for (i = 0; i < 9; i++) o += star(8 + (i * 47) % 190, -4 + (i * 31) % 74, 2.4 + i % 3);
    else for (i = 0; i < 8; i++) o += L('M' + (4 + i * 27) + ' -20 V130', 5, wc[1], .5);
    if (m === 'sleep') o += '<g filter="url(#sponge)" opacity=".55">' + pa(E(166, 24, 32), '#ffeeb8') + '</g>' + S('M172 2 A22 22 0 1 0 186 40 A24 24 0 0 1 172 2Z', '#fff0b9', [[[160, 34, 10, 12], '#e9c777', .8]]);
    if (m === 'grump') { o += '<g filter="url(#sponge)" opacity=".8">' + pa(E(170, 10, 46), '#fff3bd') + '</g>' + S(E(172, 8, 21), '#ffc94f', [[[180, 18, 14, 12], '#f0953c', .7]]); for (i = 0; i < 9; i++) o += L('M' + (172 + Math.cos(i * .7) * 28) + ' ' + (8 + Math.sin(i * .7) * 28) + ' L' + (172 + Math.cos(i * .7) * 38) + ' ' + (8 + Math.sin(i * .7) * 38), 3.4, '#f0a840'); }
    if (m === 'happy') { for (i = 0; i < 7; i++) o += S('M' + (i * 32 - 10) + ' ' + (2 + Math.sin(i * .52) * 9) + ' h26 l-13 24Z', ['#e27d60', '#7fb0a8', '#f0c05a', '#c98bb0'][i % 4], [[[i * 32 + 8, 8, 9, 7], '#fff', .3]]); o += L('M-10 4 Q100 24 210 4', 2.2); }
    return o;
  }
  function bed(m, wood, pil) {
    var y = m === 'sleep' ? 72 : 96;
    return S('M8 240 V' + (y - 8) + ' C40 ' + (y - 44) + ' 160 ' + (y - 44) + ' 192 ' + (y - 8) + ' V240Z', wood[0], [['M8 240 V' + (y + 20) + ' H40 V240Z', wood[1], .7]]) + L('M20 ' + (y + 2) + ' C52 ' + (y - 28) + ' 148 ' + (y - 28) + ' 180 ' + (y + 2), 2, wood[1]) +
      S('M20 ' + (y + 24) + ' C14 ' + (y + 6) + ' 34 ' + (y + 6) + ' 48 ' + (y + 8) + ' C80 ' + y + ' 126 ' + y + ' 154 ' + (y + 8) + ' C170 ' + (y + 4) + ' 188 ' + (y + 8) + ' 180 ' + (y + 26) + ' C190 ' + (y + 60) + ' 184 ' + (y + 92) + ' 178 ' + (y + 98) + ' H22 C12 ' + (y + 80) + ' 14 ' + (y + 50) + ' 20 ' + (y + 24) + 'Z', pil[0], [[[100, y + 90, 90, 30], pil[1], .7], [[166, y + 40, 16, 40], pil[1], .5]]);
  }
  function quilt(m, cs) {
    var y = m === 'sleep' ? 162 : 200, o = '', i, k;
    for (k = 0; k < 4; k++) for (i = 0; i < 8; i++) { var x = i * 30 - 18 + (k % 2) * 4, Y = y + 8 + k * 27, c = cs[(i * 3 + k * 2) % cs.length]; o += pa('M' + x + ' ' + Y + ' l30 -1 l1 27 l-30 1Z', c); if ((i + k) % 3 === 0) o += [0, 1, 2, 3].map(function (q) { return pa(E(x + 9 + (q % 2) * 13, Y + 8 + (q >> 1) * 12, 2.3), '#fff6e2', ' opacity=".8"'); }).join(''); else if ((i + k) % 3 === 1) o += L('M' + (x + 7) + ' ' + (Y + 4) + ' v19 M' + (x + 15) + ' ' + (Y + 4) + ' v19 M' + (x + 23) + ' ' + (Y + 4) + ' v19', 1.8, '#fff6e2', .6); }
    for (i = 0; i < 9; i++) o += L('M' + (i * 30 - 18) + ' ' + (y + 6) + ' V240', 1.6, '#6b4a46', .55);
    for (k = 1; k < 4; k++) o += L('M-10 ' + (y + 8 + k * 27) + ' H210', 1.6, '#6b4a46', .55);
    var top = 'M-20 ' + (y + 4) + ' C30 ' + (y - 14) + ' 66 ' + (y - 2) + ' 100 ' + (y - 5) + ' C140 ' + (y - 9) + ' 170 ' + (y - 8) + ' 220 ' + (y + 5);
    return '<g filter="url(#sponge)" opacity=".5">' + pa(top + ' V' + (y - 8) + ' H-20Z', '#59404f') + '</g>' + S(top + ' V260 H-20Z', cs[0], [['M-20 260 V' + (y + 50) + ' H40 V260Z', '#5b3f56', .4], [[186, 236, 50, 34], '#5b3f56', .45], [[90, y + 16, 60, 12], '#fff3d6', .4]], o) +
      S(top + ' V' + (y + 17) + ' C160 ' + (y + 6) + ' 130 ' + (y + 12) + ' 98 ' + (y + 12) + ' C60 ' + (y + 16) + ' 30 ' + (y + 5) + ' -20 ' + (y + 18) + 'Z', '#fdf4e0', [[top.replace('M-20 ' + (y + 4), 'M-20 ' + (y + 16)) + ' V' + (y + 20) + ' H-20Z', '#d8c6c4', .5]]);
  }
  function pj(f, st, sh) { var i, o = ''; for (i = 0; i < 9; i++) o += L('M' + (52 + i * 12) + ' 146 q-3 40 0 96', 4.4, st, .85); return S('M52 244 C44 192 58 152 100 150 C142 152 156 192 148 244Z', f, [[[56, 220, 20, 40], sh, .7]], o); }
  function hand(x, y, f, sh) { return S('M' + (x - 11) + ' ' + (y + 3) + ' C' + (x - 13) + ' ' + (y - 11) + ' ' + (x + 11) + ' ' + (y - 12) + ' ' + (x + 12) + ' ' + (y + 2) + ' C' + (x + 11) + ' ' + (y + 12) + ' ' + (x - 9) + ' ' + (y + 12) + ' ' + (x - 11) + ' ' + (y + 3) + 'Z', f, [[[x, y + 9, 10, 5], sh, .7]]) + L('M' + (x - 4) + ' ' + (y - 6) + ' v6 M' + (x + 3) + ' ' + (y - 6) + ' v6', 1.6); }
  function sleeves(f, sh, mode) {
    var a = 'M62 164 C40 178 38 206 56 212 C68 214 80 208 88 202 L84 188 C76 190 72 184 80 172Z', o;
    if (mode === 'fold') return S('M62 164 C38 180 40 206 60 208 L126 206 C132 198 128 190 120 189 L82 188Z', f, [[[70, 206, 40, 7], sh, .8]]) + S('M138 164 C164 178 162 202 142 206 L78 200 C70 194 74 184 84 184 L120 186Z', f, [[[130, 204, 40, 7], sh, .8]]) + L('M84 184 L118 187', 2);
    o = S(a, f, [[[56, 206, 20, 9], sh, .8]]); return o + g(o, 'translate(200 0) scale(-1 1)');
  }
  function mug(x, y, f, sh) {
    return L('M' + (x + 18) + ' ' + (y - 8) + ' q17 0 14 13 q-3 10 -16 9', 5.5, f, 1) + S('M' + (x - 20) + ' ' + (y - 16) + ' H' + (x + 20) + ' L' + (x + 17) + ' ' + (y + 20) + ' Q' + x + ' ' + (y + 26) + ' ' + (x - 17) + ' ' + (y + 20) + 'Z', f, [[[x + 14, y + 6, 8, 22], sh, .7]], pa(E(x - 9, y + 3, 3), '#fff6e2') + pa(E(x + 1, y + 10, 3), '#fff6e2') + pa(E(x + 8, y - 1, 3), '#fff6e2')) +
      pa(E(x, y - 16, 20, 6), '#fbf1dc') + pa(E(x, y - 15, 17, 4.6), '#7a4a35') + pa(E(x - 5, y - 17, 5, 3.4), '#fff') + pa(E(x + 5, y - 16, 4.4, 3), '#ffe3e0');
  }
  function steam(x, y) { return '<g filter="url(#soft)" opacity=".85">' + '<path d="M' + (x - 7) + ' ' + y + ' q-7 -8 0 -16 q6 -7 0 -14 M' + (x + 8) + ' ' + y + ' q-7 -8 0 -16 q6 -7 0 -14" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></g>'; }
  function z(x, y) { return [[0, 0, 1], [15, -17, .75], [25, -31, .55]].map(function (q) { return g(L('M-8 -7 H7 L-7 8 H9', 4, '#fff3cf', 1), 'translate(' + (x + q[0]) + ' ' + (y + q[1]) + ') rotate(-10) scale(' + q[2] + ')'); }).join(''); }

  var B = {
    ash: { night: ['#46587f', '#6a7ba4', '#34406a'], day: ['#f6d79a', '#fbe8bf', '#eeb27a'], late: ['#cfe0d4', '#e6efe0', '#a9c7c0'], wood: ['#a5714d', '#7c4f38'], q: ['#4f8f8b', '#e9b65a', '#d97a5b', '#86b3a0', '#efe0bd'],
      draw: function (m) {
        var F = '#dd7c5c', D = '#a94c45', Li = '#f3b48a', o = '';
        if (m !== 'sleep') { var w = S('M62 158 C30 150 12 118 16 88 C28 98 36 98 42 94 C46 106 54 110 60 108 C64 122 72 130 80 134Z', D, [[[30, 110, 16, 22], '#e79a76', .6]]) + L('M20 92 Q40 126 70 146 M42 96 Q52 124 72 138', 1.8); o += w + g(w, 'translate(200 0) scale(-1 1)') + pj('#f7e3b6', '#cf8a4a', '#c79a77'); }
        var horn = S('M58 66 C46 54 44 38 50 28 C62 38 72 46 76 56Z', '#f5e2bd', [[[54, 52, 8, 14], '#c79f78', .7]]) + L('M52 42 q6 0 9 -3 M55 51 q7 0 11 -4', 1.6);
        var h = horn + g(horn, 'translate(200 0) scale(-1 1)') + S('M100 46 C136 44 150 64 151 86 C170 96 170 130 146 143 C124 153 76 153 54 143 C30 130 30 96 49 86 C50 64 64 44 100 46Z', F, [['M30 120 C60 168 140 168 172 118 L172 170 H30Z', D, .75], [[78, 66, 34, 16], '#f0a07a', .7]]) +
          S(E(100, 121, 45, 23), Li, [[[100, 138, 42, 9], '#d98062', .7], [[88, 110, 24, 8], '#ffd9b0', .7]]) + pa(E(87, 113, 3.6, 3), '#8a4038') + pa(E(113, 113, 3.6, 3), '#8a4038') + blush(54, 112, 11) + blush(146, 112, 11) +
          L('M66 134 l3 3 M60 128 l3 3 M138 134 l-3 3 M145 128 l-3 3', 1.8, '#8a4038', .7);
        h += eyes(100, 90, 24, m, F);
        h += m === 'sleep' ? S('M92 128 Q100 123 108 128 Q108 138 100 138 Q92 138 92 128Z', '#8a3f45') : m === 'grump' ? L('M78 134 Q100 119 122 134', 3.6, '#6a3034', 1) + pa('M84 131 l3 -9 l5 6Z M116 131 l-3 -9 l-5 6Z', '#fff9ea') : S('M76 122 Q100 134 124 122 Q120 143 100 143 Q80 143 76 122Z', '#8a3f45', [[[100, 142, 12, 6], '#e8867e', 1]]) + pa('M83 126 l4 8 l4 -6Z M117 126 l-4 8 l-4 -6Z', '#fff9ea');
        var cap = m === 'grump' ? 'M58 64 C68 34 84 8 104 -8 C118 14 134 40 143 64Z' : 'M56 66 C60 26 108 10 146 26 C172 38 182 60 180 84 C170 78 160 66 142 62Z', cl = '', i;
        for (i = 0; i < 6; i++) cl += pa(m === 'grump' ? 'M40 ' + (56 - i * 15) + ' L160 ' + (50 - i * 15) + ' v7 L40 ' + (63 - i * 15) + 'Z' : 'M' + (66 + i * 21) + ' 0 q' + (4 + i * 2) + ' 40 -4 90 h9 q8 -50 4 -90Z', '#f3e6c6');
        h += S(cap, '#5b84ad', [[m === 'grump' ? [128, 40, 14, 30] : [160, 60, 18, 30], '#34527e', .7]], cl) + S(E(m === 'grump' ? 104 : 180, m === 'grump' ? -6 : 88, 11), '#fdf4e0', [[[m === 'grump' ? 108 : 184, m === 'grump' ? 0 : 94, 8, 6], '#cbb7b5', .8]]) + S('M50 68 C48 56 58 54 66 54 C88 47 114 47 136 54 C146 54 152 58 150 68 C146 74 140 72 134 70 C112 63 88 63 66 70 C58 74 52 74 50 68Z', '#fdf4e0', [[[100, 72, 46, 5], '#cbb7b5', .7]]);
        o += m === 'sleep' ? g(h, 'translate(4 26) rotate(-7 100 110)') : h;
        if (m === 'grump') o += '<g filter="url(#soft)" opacity=".85">' + pa(E(22, 66, 11, 8) + E(12, 54, 7, 5) + E(178, 66, 11, 8) + E(188, 54, 7, 5), '#fffaf0') + '</g>';
        return o; }, over: function (m) { var f = '#f7e3b6', s = '#c79a77'; return m === 'sleep' ? '' : m === 'grump' ? sleeves(f, s, 'fold') + hand(128, 197, '#dd7c5c', '#a94c45') + hand(74, 191, '#dd7c5c', '#a94c45') : sleeves(f, s) + mug(100, 194, '#d9a03f', '#a96f32') + hand(80, 199, '#dd7c5c', '#a94c45') + hand(120, 199, '#dd7c5c', '#a94c45') + steam(100, 172); },
      last: function (m) { return m === 'sleep' ? hand(66, 170, '#dd7c5c', '#a94c45') + hand(134, 169, '#dd7c5c', '#a94c45') + z(24, 62) : ''; } },

    bones: { pil: ['#9cc0c4', '#6d95a3'], night: ['#3f6474', '#5f8794', '#2f4a60'], day: ['#f3c3a4', '#fadcc4', '#e29a86'], late: ['#dcd3ea', '#eee8f4', '#b8a9d0'], wood: ['#8a6a62', '#5e4648'], q: ['#b9566a', '#f0d9b0', '#7f9fb5', '#d98f8a', '#e6b45f'],
      draw: function (m) {
        var F = '#f8ecd2', D = '#c9ab8c', o = '';
        o += m === 'sleep' ? '' : pj('#b9d3e2', '#5f86a8', '#6f8fa8');
        if (m === 'happy') { var r = ''; [176, 189, 202].forEach(function (y) { r += L('M78 ' + y + ' Q100 ' + (y - 9) + ' 122 ' + y, 6, F, 1); }); o += S('M74 168 Q100 156 126 168 L124 244 H76Z', '#51465f', [], r + '<path d="M101 158 Q108 176 98 190 Q92 204 101 230" fill="none" stroke="#7a4a35" stroke-width="7" stroke-linecap="round"/>'); }
        if (m === 'grump') o += S('M64 162 C40 168 26 190 24 210 C32 218 42 216 48 210 C52 202 62 196 74 192Z', '#b9d3e2', [[[38, 208, 14, 10], '#6f8fa8', .8]]) + L('M26 208 q10 7 21 1', 2);
        var h = S('M74 128 H126 C128 154 116 160 100 160 C84 160 72 154 74 128Z', F, [[[100, 158, 30, 10], D, .9]]) + (m === 'happy' ? S('M78 136 H122 Q120 150 100 150 Q80 150 78 136Z', '#8a3f45') : '') +
          S('M100 30 C146 28 160 60 156 90 C154 106 144 112 140 120 C136 134 126 138 100 138 C74 138 64 134 60 120 C56 112 46 106 44 90 C40 60 54 28 100 30Z', F, [['M40 96 C60 130 140 132 162 92 L160 150 H44Z', D, .8], [[80, 48, 34, 14], '#fffdf4', .9]]);
        h += S(E(75, 86, 21, 22), '#5d4c62', [[[75, 76, 18, 10], '#3f3349', .8]]) + S(E(125, 86, 21, 22), '#5d4c62', [[[125, 76, 18, 10], '#3f3349', .8]]);
        h += m === 'sleep' ? S('M42 72 C60 60 140 60 158 72 C162 88 156 104 142 106 C126 106 112 104 100 96 C88 104 74 106 58 106 C44 104 38 88 42 72Z', '#e3a0a4', [[[100, 100, 50, 10], '#a8606e', .7], [[80, 72, 30, 6], '#f6c9c6', .8]]) + L('M62 84 q12 9 24 0 M114 84 q12 9 24 0', 3.2, '#5b3440', 1) + L('M64 90 l-3 5 M74 93 v6 M84 90 l3 5 M116 90 l-3 5 M126 93 v6 M136 90 l3 5', 1.9, '#5b3440') : eyes(100, 88, 25, m, '#5d4c62');
        h += pa('M100 104 C105 110 108 116 105 118 Q100 114 95 118 C92 116 95 110 100 104Z', '#7a5a5c') + L('M76 129 Q100 ' + (m === 'grump' ? 121 : 135) + ' 124 129', 2.8, '#6b4a46', 1) + L('M84 125 v9 M92 126 v9 M100 127 v9 M108 126 v9 M116 125 v9', 2, '#6b4a46') + L('M136 38 l-7 9 l7 5 l-5 9', 2.2) + blush(56, 114, 9, '#e59a86') + blush(144, 114, 9, '#e59a86');
        if (m === 'grump') h += L('M54 58 L88 68 M146 58 L112 68', 4.4, '#6b4a46', 1);
        return o + (m === 'sleep' ? g(h, 'translate(-2 20) rotate(6 100 110)') : h); }, over: function (m) { var f = '#b9d3e2', s = '#6f8fa8', A = '#f8ecd2';
        var arm = S('M-7 0 C-8 16 -5 30 -7 42 C-16 44 -14 58 -4 55 Q0 52 4 55 C14 58 16 44 7 42 C5 30 8 16 7 0Z', A, [[[-5, 30, 4, 26], '#c9ab8c', .9]]) + S('M-12 2 C-18 -8 -18 -20 -13 -21 C-9 -21 -9 -12 -7 -10 C-9 -22 -7 -31 -3 -31 C1 -31 1 -20 1 -12 C3 -22 5 -30 9 -28 C13 -26 9 -14 8 -9 C12 -16 17 -18 18 -14 C19 -8 14 2 8 5 C0 8 -8 8 -12 2Z', A, [[[0, 2, 12, 5], '#c9ab8c', .8]]);
        if (m === 'sleep') return '';
        if (m === 'grump') return g(arm, 'translate(164 126) rotate(14)') + S('M136 164 C152 170 164 182 166 200 L146 212 C134 204 128 190 126 178Z', f, [[[150, 206, 16, 8], s, .8]]) + S('M142 196 C140 182 150 176 160 178 C170 180 174 192 168 202 C160 208 146 208 142 196Z', A, [[[158, 202, 14, 5], '#c9ab8c', .8]]) + L('M150 184 l1 9 M158 182 l1 9', 1.7);
        return S('M62 164 C40 178 40 206 56 212 C66 212 72 206 74 200 L74 172Z', f, [[[56, 206, 20, 9], s, .8]]) + S('M138 164 C162 174 168 196 154 208 L136 200Z', f, [[[152, 204, 14, 9], s, .8]]) + mug(136, 184, '#7fa883', '#54795f') + S('M116 188 C114 178 124 174 132 178 C138 184 138 194 130 198 C122 200 117 196 116 188Z', A, [[[126, 196, 10, 4], '#c9ab8c', .8]]) + steam(136, 162); },
      last: function (m) { var A = '#f8ecd2'; return m === 'sleep' ? g(S('M-5 -2 C-6 16 -4 30 -6 42 C-14 44 -12 56 -4 53 Q0 50 4 53 C12 56 14 44 6 42 C4 30 6 16 5 -2Z', A, [[[-4, 30, 4, 26], '#c9ab8c', .9]]) + S('M-12 2 C-18 -8 -18 -20 -13 -21 C-9 -21 -9 -12 -7 -10 C-9 -22 -7 -31 -3 -31 C1 -31 1 -20 1 -12 C3 -22 5 -30 9 -28 C13 -26 9 -14 8 -9 C12 -16 17 -18 18 -14 C19 -8 14 2 8 5 C0 8 -8 8 -12 2Z', A, [[[0, 2, 12, 5], '#c9ab8c', .8]]), 'translate(146 186) rotate(72)') + z(22, 62) : ''; } },

    brew: { night: ['#4f5f58', '#74867a', '#36443f'], day: ['#f4d284', '#fbe6b2', '#e7a761'], late: ['#f2cfc6', '#fae5dc', '#dba4a4'], wood: ['#93754f', '#66503a'], q: ['#76588f', '#e7bb58', '#b7a1c9', '#d88a9a', '#efe2c4'],
      draw: function (m) {
        var F = '#a9bd7c', D = '#6f8755', H = '#a8506b', HD = '#733450', o = '', i;
        if (m !== 'sleep') o += pj('#eeb6bd', '#d58a99', '#b97585') + S('M72 154 C82 176 92 180 100 182 C108 180 118 176 128 154 C138 166 130 184 100 196 C70 184 62 166 72 154Z', '#fdf4e0', [[[100, 190, 26, 6], '#d8c0bd', .7]]);
        var hair = m === 'grump' ? 'M100 26 C98 10 104 -2 112 -6 C112 6 118 14 124 20 C132 6 146 0 156 2 C148 12 148 24 152 34 C166 26 182 28 190 34 C176 40 170 50 170 60 C184 62 194 72 196 84 C184 80 174 84 168 92 C178 102 180 116 176 126 C166 116 156 118 150 124 L50 124 C44 118 34 116 24 126 C20 116 22 102 32 92 C26 84 16 80 4 84 C6 72 16 62 30 60 C30 50 24 40 10 34 C18 28 34 26 48 34 C52 24 52 12 44 2 C54 0 68 6 76 20 C82 14 88 6 88 -6 C96 -2 102 10 100 26Z' : 'M100 26 C152 22 172 56 170 92 C184 112 178 146 154 154 C130 158 70 158 46 154 C22 146 16 112 30 92 C28 56 48 22 100 26Z', st = '';
        for (i = 0; i < 9; i++) st += L(m === 'grump' ? 'M100 90 L' + (100 + Math.cos(Math.PI * (1 + i / 8)) * 90) + ' ' + (90 + Math.sin(Math.PI * (1 + i / 8)) * 90) : 'M' + (100 + (i - 4) * 5) + ' 30 C' + (100 + (i - 4) * 22) + ' 50 ' + (100 + (i - 4) * 20) + ' 110 ' + (100 + (i - 4) * 19) + ' 152', 2, HD, .6);
        var h = (m === 'grump' ? pa('M50 90 C52 30 148 30 150 90Z', H) : '') + S(hair, H, [[[60, 140, 50, 26], HD, .7], [[80, 40, 40, 16], '#cf7d8e', .7]], st) + S('M100 50 C138 50 148 78 145 102 C142 130 122 150 100 152 C78 150 58 130 55 102 C52 78 62 50 100 50Z', F, [['M52 110 C70 150 130 150 148 108 L146 160 H54Z', D, .75], [[84, 74, 26, 14], '#cbd89c', .7]]);
        h += (m === 'grump' ? pa('M56 78 C60 34 140 34 144 78 C120 62 80 62 56 78Z', H) : '') + S(m === 'grump' ? 'M52 84 C56 66 60 52 66 40 C70 50 76 56 82 58 C86 48 94 40 100 34 C104 44 110 52 118 58 C124 54 130 48 134 40 C142 52 146 68 148 84 C130 68 72 66 52 84Z' : 'M50 96 C46 56 70 40 104 40 C138 42 154 60 150 96 C142 74 124 62 98 64 C74 66 58 76 50 96Z', H, [[[100, 66, 50, 8], HD, .6]]);
        h += blush(66, 118, 11, '#d9776c') + blush(134, 118, 11, '#d9776c') + eyes(100, 96, 24, m, F);
        h += S('M95 92 C94 106 82 118 85 128 C89 138 108 138 113 128 C116 118 106 108 105 92Z', '#8fa765', [[[92, 124, 8, 8], '#c5d493', .9], [[108, 130, 9, 6], '#5f7748', .8]]) + pa(E(109, 118, 3), '#5f7748') + L('M96 96 C94 108 84 117 85 127', 1.8, '#5f7748') + L('M105 96 C107 108 115 118 113 127', 1.8, '#5f7748');
        h += m === 'sleep' ? pa(E(100, 145, 5, 3.8), '#8a3f45') : m === 'grump' ? L('M80 148 Q100 137 120 148', 3.6, '#5b3a38', 1) : S('M80 136 Q100 144 120 136 Q116 150 100 150 Q84 150 80 136Z', '#8a3f45') + pa('M95 139.500 h9 v5 h-9Z', '#fff9ea');
        var cu = function (x, y, r) { return g(S('M-14 -8 Q0 -11 14 -8 Q17 0 14 8 Q0 11 -14 8 Q-17 0 -14 -8Z', '#8fb9c4', [[[0, 7, 14, 4], '#4f7f92', .8]]) + L('M-6 -9 v18 M1 -10 v20 M8 -9 v18', 1.8, '#4f7f92'), 'translate(' + x + ' ' + y + ') rotate(' + r + ')'); };
        h += m === 'grump' ? cu(20, 10, -38) + cu(180, 8, 34) + cu(74, -2, -10) : cu(100, 32, 0) + cu(64, 42, -30) + cu(136, 42, 30) + cu(36, 74, -66) + cu(164, 74, 66);
        return o + (m === 'sleep' ? g(h, 'translate(4 22) rotate(-6 100 110)') : h); }, over: function (m) { var f = '#eeb6bd', s = '#b97585', F = '#a9bd7c', D = '#6f8755';
        if (m === 'sleep') return ''; if (m === 'happy') return sleeves(f, s) + mug(100, 194, '#6f9fb5', '#456f8a') + hand(80, 199, F, D) + hand(120, 199, F, D) + steam(100, 172);
        return S('M62 164 C40 178 38 206 56 212 C68 214 80 208 88 202 L84 188 C76 190 72 184 80 172Z', f, [[[56, 206, 20, 9], s, .8]]) + hand(88, 197, F, D) + S('M138 164 C158 168 170 178 170 190 L150 198 C138 194 130 186 126 178Z', f, [[[152, 194, 16, 7], s, .8]]) + g(L('M18 -8 q17 0 14 13 q-3 10 -16 9', 5.5, '#e3aa45', 1) + S('M-20 -16 H20 L17 20 Q0 26 -17 20Z', '#e3aa45', [[[14, 6, 8, 22], '#a96f32', .7]]) + pa(E(0, -16, 20, 6), '#6b5560'), 'translate(156 168) rotate(150)') + hand(160, 182, F, D) + pa('M146 192 q-5 8 0 11 q6 -3 0 -11Z', '#7a4a35'); },
      last: function (m) { return m === 'sleep' ? hand(64, 168, '#a9bd7c', '#6f8755') + hand(136, 167, '#a9bd7c', '#6f8755') + z(22, 52) : ''; } }
  };
  var DEFS = '<defs><filter id="sponge" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".34" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5.500 -2.100" result="n"/><feComposite in="b" in2="n" operator="in"/></filter>' +
    '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="pencil" filterUnits="userSpaceOnUse" x="-120" y="-120" width="440" height="480"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 -1.500" result="n"/><feComposite in="SourceGraphic" in2="n" operator="in"/></filter>' +
    '<filter id="page" filterUnits="userSpaceOnUse" x="-20" y="-32" width="240" height="272" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="11" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4.500" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="4" seed="2"/><feColorMatrix values="0 0 0 .62 .2  0 0 0 .62 .2  0 0 0 .62 .19  0 0 0 0 1" result="g"/><feBlend in="g" in2="d" mode="soft-light" result="p"/><feTurbulence type="fractalNoise" baseFrequency=".012 .09" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 .7 .16  0 0 0 .7 .16  0 0 0 .7 .16  0 0 0 0 1" result="k"/><feBlend in="k" in2="p" mode="soft-light" result="q"/><feComposite in="q" in2="d" operator="in"/></filter></defs>';
  function svg(id, m) {
    n = 0; var d = B[id], wc = d[{ sleep: 'night', grump: 'day', happy: 'late' }[m]];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 200 232" width="800" height="928">' + DEFS + '<g filter="url(#page)">' + room(m, wc) + bed(m, d.wood, d.pil || ['#fbf1dc', '#c9b7c4']) + (d.back ? d.back(m) : '') + d.draw(m) + (m === 'sleep' ? quilt(m, d.q) + d.last(m) : quilt(m, d.q) + d.over(m)) + '</g></svg>';
  }
  return { svg: svg, ids: function () { return Object.keys(B); }, add: function (id, d) { B[id] = d; }, get: function (id) { return B[id]; }, defs: DEFS,   // get, defs: for the standing figures and rooms of the Journey (journey-art.js)
   
    k: { pa: pa, S: S, L: L, E: E, g: g, blush: blush, eyes: eyes, star: star, hand: hand, pj: pj, sleeves: sleeves, mug: mug, steam: steam, z: z } };
})();

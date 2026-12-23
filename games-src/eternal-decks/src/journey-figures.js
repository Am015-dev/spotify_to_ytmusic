/* The people of the Journey, standing: the Sleepers of storybook.js got out of bed. Same brushes, same faces; new are legs, slippers, one arm (the stage
   of gx-story.js moves it) and three people of our own: You, the Doorkeeper (an owl), and the Long Dark as a whole moon.
   Painted once into webp files by make-journey.js, never drawn live. Picture box 212 x 310, feet on the lower edge. */
var FIGS = (function () {
  var k = STORY.k, pa = k.pa, S = k.S, L = k.L, E = k.E, g = k.g, eyes = k.eyes, hand = k.hand, pj = k.pj, blush = k.blush, H = STORY.h;
  // id: [trousers, shade, slippers, shade, sleeve, shade, hand, shade]
  var C = {
    you: ['#c9473f', '#8f2c34', '#f0c05a', '#b9812f', '#c9473f', '#8f2c34', '#a86a48', '#7a4430'],
    wren: ['#4f8fb5', '#2f6288', '#e58d83', '#ad525c', '#4f8fb5', '#2f6288', '#f3c8a2', '#d08e6c'],
    owl: ['#6b5a8c', '#463a63', '#e3aa45', '#a96f32', '#8a6a52', '#5e4538', '#c9a078', '#94694a'],
    dark: ['#8f86c0', '#5f568f', '#e9d98a', '#b8a24f', '#8f86c0', '#5f568f', '#cfc6e6', '#8478b4'],
    ash: ['#f7e3b6', '#c79a77', '#5b84ad', '#34527e', '#f7e3b6', '#c79a77', '#dd7c5c', '#a94c45'],
    salt: ['#f7ecd0', '#c4ad8f', '#e58d83', '#ad525c', '#f7ecd0', '#c4ad8f', '#8fd3c8', '#4f9d9b'],
    crown: ['#b83a45', '#7d2436', '#e9b84c', '#a37a30', '#b83a45', '#7d2436', '#fbf5e8', '#c9b7a4'],
    fox: ['#8fb573', '#5f8650', '#7a4f8a', '#523360', '#8fb573', '#5f8650', '#fbf0dc', '#d0b49a'],
    bones: ['#b9d3e2', '#6f8fa8', '#e3a0a4', '#a8606e', '#b9d3e2', '#6f8fa8', '#f8ecd2', '#c9ab8c'],
    brew: ['#eeb6bd', '#b97585', '#6f9fb5', '#456f8a', '#eeb6bd', '#b97585', '#a9bd7c', '#6f8755'],
    count: ['#f3ead8', '#c4b2a4', '#3f3454', '#2a2238', '#f3ead8', '#c4b2a4', '#d8cbe6', '#a08cb8'],
    mirror: ['#e6c3dc', '#a985a8', '#d9a93f', '#a0762a', '#e6c3dc', '#a985a8', '#e6b84a', '#a97c2c'],
    maze: ['#c9473f', '#8f2c34', '#7a4a34', '#4c2a22', '#c9473f', '#8f2c34', '#8a5a44', '#5e3a2e'],
    dust: ['#ecd9a8', '#b99a68', '#4f9d9b', '#2f6d70', '#ecd9a8', '#b99a68', '#ecd9a8', '#b99a68'],
    ruff: ['#8fd0cc', '#549a98', '#d9573f', '#97352c', '#8fd0cc', '#549a98', '#f0b04a', '#b9762c'],
    ember: ['#f7b93a', '#c97a2a', '#ef7f2e', '#a94c22', '#f0a02e', '#b9631f', '#f7c04a', '#c9812a'],
    snow: ['#f2f6fa', '#a9c0d4', '#c9584f', '#8f3434', '#f2f6fa', '#a9c0d4', '#6fb0d8', '#3f7aa8'],
    pond: ['#e8a8b8', '#b06f86', '#e9c25c', '#a37a30', '#e8a8b8', '#b06f86', '#4f9f74', '#2f6d50'],
    wind: ['#f4c79a', '#c08a60', '#3f76a8', '#28446f', '#f4c79a', '#c08a60', '#fbf5ec', '#cdb9b0'],
    clay: ['#b9603f', '#7d3a28', '#7a9a5a', '#4f6a3a', '#b9603f', '#7d3a28', '#b9603f', '#7d3a28'],
    c1: ['#f7ecd0', '#c4ad8f', '#6f94b8', '#456a90', '#f7ecd0', '#c4ad8f', '#7fa3c4', '#4f7599']
  };
  function legs(c, bare) {
    var one = S('M62 226 C60 250 62 268 64 286 H92 C94 268 97 252 99 232Z', c[0], [[[66, 262, 9, 34], c[1], .7]], bare ? '' : L('M74 236 q-2 26 0 48 M86 238 q0 24 -1 46', 3, '#fff6e2', .45)) +
      S('M52 294 C50 280 62 276 76 277 C90 276 97 284 97 295 C80 299 62 299 52 294Z', c[2], [[[72, 296, 26, 6], c[3], .8]]) + S(E(58, 283, 6, 5), '#fdf4e0', [[[60, 286, 5, 3], '#cbb7b5', .8]]);
    return one + g(one, 'translate(200 0) scale(-1 1)');
  }
  // the lower edge of the pyjama jacket, so that body and trousers are two things
  function hem(c) { return L('M54 238 Q100 249 146 238', 2.4, c[1], .8); }
  var youFace = function (m) {
    var F = '#a86a48', D = '#7a4430', K = '#3a2a30', KD = '#221820', i, a, puff = '';
    for (i = 0; i < 11; i++) { a = Math.PI * (.92 + i * .116); puff += (i ? ' Q' + (100 + Math.cos(a - .18) * 76) + ' ' + (82 + Math.sin(a - .18) * 80) + ' ' : 'M') + (100 + Math.cos(a) * 62) + ' ' + (82 + Math.sin(a) * 66); }
    var mo = H.mouth(m, 122, 17);
    return S(puff + ' Q100 130 38 92Z', K, [[[100, 24, 46, 12], '#6a4a4c', .7], [[52, 86, 14, 26], KD, .8]]) + pj('#c9473f', '#f3d27a', '#8f2c34') + S(E(50, 104, 9, 12), F, []) + S(E(150, 104, 9, 12), F, []) +
      S('M100 46 C138 46 150 76 148 100 C146 130 124 152 100 153 C76 152 54 130 52 100 C50 76 62 46 100 46Z', F, [[[100, 146, 42, 10], D, .7], [[84, 72, 26, 12], '#c98a64', .8]]) +
      S('M50 92 C46 50 74 34 102 34 C134 34 154 54 150 92 C146 78 138 72 130 72 C126 60 114 62 108 70 C100 58 88 60 84 70 C74 62 66 70 64 78 C56 78 52 84 50 92Z', K, [[[100, 46, 34, 8], '#6a4a4c', .7]]) +
      eyes(100, 100, 23, m, F) + L('M96 115 q4 4 8 0', 2.4, D) + mo + blush(66, 120, 10, '#d8604e') + blush(134, 120, 10, '#d8604e') + S('M78 152 Q100 166 122 152 L126 168 Q100 182 74 168Z', '#f0c05a', [[[100, 172, 24, 5], '#b9812f', .8]]) + S('M112 166 L128 162 L134 200 L118 204Z', '#f0c05a', [[[128, 196, 8, 12], '#b9812f', .7]]);
  };
  var owlFace = function (m) {
    var B = '#8a6a52', D = '#5e4538', Li = '#e8cfa6', i, o = '', t = '';
    for (i = 0; i < 4; i++) t += L('M' + (72 + (i % 2) * 6) + ' ' + (182 + i * 15) + ' q7 7 14 0 q7 7 14 0 q7 7 14 0', 2.4, '#a9835e', .9);
    o += S('M46 250 C34 190 46 150 100 148 C154 150 166 190 154 250Z', B, [[[52, 220, 18, 40], D, .7], [[148, 220, 18, 40], D, .7]]) + S('M66 250 C60 200 70 166 100 166 C130 166 140 200 134 250Z', Li, [[[100, 244, 34, 10], '#c49a6c', .8]], t);
    o += S('M100 34 C122 34 132 26 156 14 C158 34 160 48 160 72 C170 112 150 154 100 156 C50 154 30 112 40 72 C40 48 42 34 44 14 C68 26 78 34 100 34Z', B, [[[100, 46, 40, 10], '#b48a66', .8], ['M36 110 C60 160 140 160 164 110 L160 160 H40Z', D, .7]]);
    [-1, 1].forEach(function (s) { o += S(E(100 + s * 28, 92, 32, 33), Li, [[[100 + s * 28, 116, 26, 9], '#c49a6c', .8]]); });
    o += m === 'nap' ? eyes(100, 92, 28, 'sleep', Li) : [-1, 1].map(function (s) { var x = 100 + s * 28; return pa(E(x, 92, 20, 21), '#f7b93a') + pa(E(x, 93, 12.5, 13), '#3b2a2c') + pa(E(x + 4, 87, 4), '#fff') + (m === 'happy' || m === 'oh' ? '' : L('M' + (x - 24) + ' ' + (74 + (s < 0 ? 0 : 12)) + ' L' + (x + 24) + ' ' + (74 + (s < 0 ? 12 : 0)), 5, D, 1)); }).join('');
    o += S('M100 100 C110 106 110 118 100 130 C90 118 90 106 100 100Z', '#f0953c', [[[103, 120, 6, 8], '#b9591f', .7]]);
    o += S('M58 34 C62 10 138 10 142 34 C120 26 80 26 58 34Z', '#3f4a78', [[[120, 22, 20, 8], '#27305a', .8]]) + L('M52 36 Q100 22 148 36', 7, '#27305a', 1) + S(E(100, 20, 8, 8), '#f0c05a', []);   // a night porter's cap
    return o + L('M72 160 Q100 206 128 160', 3, '#e3aa45', 1) + S(E(100, 192, 9), '#e3aa45', []) + S(E(100, 192, 4), Li, []) + L('M100 200 v20 M100 212 h7 M100 219 h7', 4.4, '#e3aa45', 1);
  };
  function draw(id, m) {   // one figure without arms, 200 wide, feet at 298
    var c = C[id], o = '';
    if (id === 'you') return legs(c) + youFace(m) + hem(c);
    if (id === 'owl') return S('M70 246 h12 v38 h-12Z M118 246 h12 v38 h-12Z', '#e3aa45', []) + [76, 124].map(function (x) { return S('M' + (x - 22) + ' 297 C' + (x - 18) + ' 284 ' + (x - 6) + ' 282 ' + x + ' 281 C' + (x + 8) + ' 282 ' + (x + 20) + ' 284 ' + (x + 22) + ' 297Z', '#e3aa45', [[[x, 295, 18, 4], '#a96f32', .8]]); }).join('') + owlFace(m);
    if (id === 'dark') return legs(c) + pj('#8f86c0', '#e9d98a', '#5f568f') + hem(c) + g(STORY.get('dark').draw(m), 'translate(0 -8)');
    if (id === 'tide') return S('M6 298 C16 266 44 268 52 240 H150 C160 268 188 266 196 298Z', '#3f9ab0', [[[100, 294, 80, 8], '#1f5f7c', .8]], L('M30 286 q12 -10 24 0 q12 10 24 0 M110 284 q12 -10 24 0 q12 10 24 0', 3.4, '#8fd6e0', .8)) + g(STORY.get('tide').draw(m), 'translate(0 26)') + S('M2 298 C10 284 26 288 32 294 C42 282 58 286 64 294 C74 284 92 284 98 294 C108 284 124 284 132 294 C140 284 158 284 166 294 C176 286 190 288 198 298Z', '#f6fbfa', []);
    if (id === 'lantern') { o = STORY.get(id).draw(m === 'nap' ? 'happy' : m); return o + S('M40 232 C44 262 52 290 62 270 C70 256 78 300 92 278 C100 262 108 300 122 276 C132 258 142 292 152 266 C156 252 158 242 160 232Z', '#eef3f8', [[[100, 270, 50, 12], '#b7c6de', .7]]); }
    if (id === 'coil') return (m === 'nap' ? S('M66 130 H134 V260 H66Z', '#3f6fc0', [[[124, 200, 12, 50], '#27478f', .8]], pa('M82 130 H118 V260 H82Z', '#f0d58a')) : '') + S('M20 298 C-6 270 34 244 100 246 C172 244 206 272 180 298Z', '#3f6fc0', [[[100, 292, 80, 8], '#27478f', .8]], L('M34 270 q66 -22 132 0', 8, '#f0d58a', .8)) + STORY.get(id).draw(m === 'nap' ? 'sleep' : m);
    var nap = m === 'nap' && !/pond/.test(id);
    return legs(c, /snow|ember|clay|dust/.test(id)) + (nap ? pj(c[4], '#fff6e2', c[5]) : '') + (STORY.get(id).back && id !== 'salt' ? STORY.get(id).back(m) : '') + STORY.get(id).draw(m === 'nap' ? 'sleep' : m) + (/snow|ember|pond|clay|dust/.test(id) ? '' : hem(c));
  }
  // one hanging arm, 60 x 96, shoulder at (30, 12), hand at (30, 80)
  function arm(id) {
    var c = C[id]; if (id === 'tide') return S('M16 10 C6 40 10 76 26 88 C40 92 50 78 46 60 C44 40 46 24 42 10 Q28 0 16 10Z', '#3f9ab0', [[[34, 70, 14, 20], '#1f5f7c', .7]]) + S('M12 72 C16 92 44 94 48 72 C40 80 20 80 12 72Z', '#f6fbfa', []);
    if (id === 'owl') return S('M12 14 C4 44 14 74 30 92 C46 74 56 44 48 14 Q30 0 12 14Z', c[4], [[[36, 60, 14, 26], c[5], .7]]) + L('M22 60 q4 14 8 24 M38 58 q-2 14 -8 26', 2, '#a9835e');
    return hand(30, 80, c[6], c[7]) + S('M14 14 C10 36 12 56 14 72 Q30 80 46 72 C48 56 50 36 46 14 Q30 -2 14 14Z', c[4], [[[42, 46, 9, 34], c[5], .75]], L('M22 12 v62 M31 10 v66 M40 12 v62', 2.6, '#fff6e2', .4)) + L('M14 70 Q30 78 46 70', 2.6, c[5], .9);
  }
  var XT = ['you', 'owl', 'tide', 'lantern', 'coil'];
  return { C: C, draw: draw, arm: arm, ids: Object.keys(C).concat(XT.filter(function (x) { return !C[x]; })), armless: ['lantern', 'coil'] };
})();

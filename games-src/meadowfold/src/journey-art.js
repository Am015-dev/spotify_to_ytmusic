// Meadowfold journey pictures, all drawn here: paper-cut animals, homes, trees and rocks. The map (journey.js) and the story stage use the same pieces.
//   MJ.figures, MJ.things, MJ.backdrops, MJ.colours -> GXStory.init   MJ.puppet(who, mood) whole figure as svg text, box 130 x 190   MJ.P: scenery, each P.x(x, footY, size)
var MJ = (function () {
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var p = hex(a), q = hex(b); return '#' + p.map(function (v, i) { return ('0' + Math.round(v + (q[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function dk(c, t) { return mix(c, '#2a2418', t); } function lt(c, t) { return mix(c, '#fffaf0', t); }
  function O(x, y, rx, ry, f, r) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + (ry || rx) + '" fill="' + f + '"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + '/>'; }
  function D(d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function R(x, y, w, h, f, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '"/>'; }
  var INK = '#33241a', RIM = '#fffaf0';
  function rim(s, w) { return '<g stroke="' + RIM + '" stroke-width="' + (w || 7) + '" stroke-linejoin="round">' + s.replace(/ stroke="[^"]*" stroke-width="([\d.]+)"/g, function (m, n) { return ' stroke-width="' + (+n + (w || 7)) + '"'; }) + '</g>' + s; }   // cut out with a white edge, like the animals on the cards

  // ---------- the animals: fur, light fur, cloth, size, ears/horns/tail by kind
  var WHO = {
    you: { fur: '#6f7178', light: '#f6f1e6', cloth: '#3f6f9c', size: 1 }, pip: { fur: '#b89a7e', light: '#f2e2cf', cloth: '#7a4a86', size: .7 },
    hazel: { fur: '#c06a34', light: '#f6dfc0', cloth: '#3f7a4c', size: .8 }, barley: { fur: '#f3e3c2', light: '#fff6e0', cloth: '#b5452c', size: .86 },
    brook: { fur: '#8a5a36', light: '#d9b48a', cloth: '#e0932a', size: .92 }, flint: { fur: '#d9d6cc', light: '#f7f4ec', cloth: '#6a7a8c', size: 1 },
    tor: { fur: '#6d5f57', light: '#efe6d6', cloth: '#8c5a86', size: 1 }, juno: { fur: '#d9702c', light: '#fbeedd', cloth: '#2f4a6b', size: .96 },
    elda: { fur: '#b98455', light: '#f3e2c8', cloth: '#2f6b46', size: 1.14 }
  };
  function back(k, w) {   // behind the body: tails
    var f = w.fur, d = dk(f, .16);
    if (k === 'pip') return L('M46 166Q14 176 12 146Q10 130 22 126', dk(f, .1), 6);
    if (k === 'hazel') return D('M50 172C2 178-6 120 14 92C24 70 54 74 48 96C44 112 30 112 40 136z', d) + D('M46 160C20 160 10 124 22 102C28 90 42 88 42 98C40 112 26 118 46 150z', lt(f, .22));
    if (k === 'barley') return D('M44 146C8 142-4 104 8 82C16 100 22 104 28 108C22 92 26 78 36 72C38 92 48 112 58 122z', '#2f6b46') + D('M46 146C22 140 14 118 20 104C30 116 44 126 56 130z', '#b5452c');
    if (k === 'brook') return D('M44 176C14 182 0 166 6 146C10 132 30 134 48 160z', '#5c3a22') + L('M14 150L34 172M24 143L42 166M10 164L30 150', '#7d5436', 2.500);
    if (k === 'juno') return D('M50 174C4 184-8 140 10 112C18 100 34 112 36 128C40 146 52 150 58 160z', f) + D('M10 112C18 100 34 112 34 122C26 118 18 122 6 134C4 126 6 118 10 112z', w.light);
    if (k === 'elda') return D('M42 146C24 148 20 134 28 126C36 126 46 134 48 142z', w.light);
    if (k === 'you') return D('M42 162C22 166 18 150 28 142C38 142 46 150 50 158z', f);
    if (k === 'flint' || k === 'tor') return D('M42 146C28 144 24 132 32 124C42 126 48 136 50 142z', w.light);
    return '';
  }
  function body(k, w) {
    var f = w.fur, c = w.cloth, h;
    if (k === 'barley') return L('M56 160V182M76 160V182M48 186L56 182L64 186M68 186L76 182L84 186', '#e0932a', 5) + D('M66 84C94 84 104 120 98 142C94 164 80 170 66 170C46 170 32 156 34 132C36 106 46 84 66 84z', f);
    h = R(44, 158, 17, 28, dk(f, .22), 6) + R(70, 158, 17, 28, dk(f, .12), 6) + D('M66 88C90 88 98 116 98 140C98 164 86 172 66 172C44 172 34 164 34 140C34 116 44 88 66 88z', f);
    if (k === 'tor') h = R(44, 158, 15, 28, f, 5) + R(72, 158, 15, 28, f, 5) + [[44, 110], [88, 110], [36, 132], [96, 132], [44, 154], [90, 154], [66, 162], [66, 104]].map(function (q) { return O(q[0], q[1], 17, 16, w.light); }).join('') + O(66, 132, 34, 36, w.light);
    return h;
  }
  function cloth(k, w) {
    var c = w.cloth, d = dk(c, .22), l = lt(c, .3);
    if (k === 'you') return D('M42 124H92L97 146C96 166 84 171 66 171C46 171 36 165 36 146z', c) + D('M50 98H82V126H50z', c) + L('M50 100L46 90M82 100L86 90', c, 6) + R(58, 108, 16, 13, d, 3) + O(53, 103, 2.500, 2.500, '#f8dc7a') + O(79, 103, 2.500, 2.500, '#f8dc7a');
    if (k === 'pip') return O(69, 136, 18, 26, w.light) + D('M36 126C38 110 46 96 54 92L60 168C46 170 34 160 34 142z', c) + D('M96 126C94 110 88 98 82 93L82 167C94 162 98 152 98 142z', d) + D('M56 96L68 103L80 96V112L68 105L56 112z', '#d4a531');
    if (k === 'hazel') return D('M50 104H84L92 162C82 170 52 170 42 162z', c) + L('M50 104L56 92M84 104L78 92', c, 5) + R(56, 130, 24, 17, d, 4) + D('M62 130V122H67V130M70 130V119H75V130', '#fffaf0');
    if (k === 'barley') return D('M58 118C74 126 84 116 90 104L98 128C86 144 66 146 46 134z', w.light) + D('M44 100C54 112 78 114 90 100L92 110C80 124 54 122 42 110z', c) + D('M50 116L44 138L56 132L62 118z', c);
    if (k === 'brook') return O(68, 140, 20, 26, w.light) + D('M37 118C40 102 48 93 54 91L58 168C44 170 34 160 34 142z', c) + D('M95 118C92 104 88 97 82 92L80 169C94 164 98 154 98 142z', d) + L('M36 134L57 137M80 137L98 134', '#fff2b8', 5);
    if (k === 'flint') return D('M66 86C86 86 98 116 104 144L88 138L78 150L66 140L54 150L44 138L28 144C34 116 46 86 66 86z', c) + D('M34 124L48 120L58 126L70 120L82 126L99 122L101 131L82 135L70 129L58 135L48 129L32 133z', l);
    if (k === 'tor') return D('M44 92C54 104 80 104 90 92C100 100 106 112 106 122L66 142L28 122C30 110 36 98 44 92z', c) + L('M34 120L66 136L100 120', l, 4) + O(67, 112, 5, 5, '#d4a531');
    if (k === 'juno') return D('M56 92H80L74 132z', '#fffaf0') + D('M38 116C42 100 50 92 56 91L72 134L66 170C46 171 34 162 34 142z', c) + D('M95 116C92 102 86 94 80 91L72 134L70 170C90 170 98 158 98 142z', d) + D('M64 98L68 103L72 98L74 122L68 130L63 122z', '#b5452c') + O(66, 146, 2.500, 2.500, '#f8dc7a') + O(66, 158, 2.500, 2.500, '#f8dc7a');
    if (k === 'elda') return O(70, 130, 16, 34, w.light) + D('M52 86C34 104 24 144 24 176L60 178L62 108z', c) + D('M82 86C98 104 106 144 108 176L82 178L76 108z', d) + D('M48 90C58 102 78 102 88 90L92 100C80 114 56 114 43 100z', lt(c, .18)) + D('M68 102C76 98 80 106 68 116C56 106 60 98 68 102z', '#f8dc7a');
    return '';
  }
  function head(k, w) {   // the head without a face; ears, horns and hats included
    var f = w.fur, l = w.light, d = dk(f, .18), h = '';
    if (k === 'you') return O(40, 40, 10, 10, d) + O(88, 38, 10, 10, d) + O(40, 40, 5, 5, l) + O(88, 38, 5, 5, l) + D('M64 28C90 28 98 46 96 62C95 80 82 92 68 92C48 92 34 80 34 60C34 42 44 28 64 28z', l) + D('M48 32C40 40 40 62 50 78C62 72 64 44 58 29z', f) + D('M82 31C92 40 94 60 88 74C78 70 74 44 76 29z', f)
      + D('M22 36C40 26 92 24 112 34C96 42 40 44 22 36z', '#e2c06c') + D('M44 32C44 6 88 4 90 30C78 34 56 35 44 32z', '#eecf80') + D('M44 32C56 35 78 34 90 30L90 24C78 28 56 29 44 26z', '#b5452c');
    if (k === 'pip') return O(36, 36, 21, 22, f) + O(96, 34, 20, 21, d) + O(36, 38, 13, 14, '#eeb3a4') + O(97, 36, 12, 13, '#e09c8e') + D('M66 34C88 34 96 48 98 60C104 66 106 74 98 78C88 88 78 92 66 92C46 92 34 80 34 64C34 46 46 34 66 34z', f) + O(84, 75, 17, 13, l) + D('M47 34L45 8L83 4L85 31C72 37 58 38 47 34z', '#3a3440') + D('M36 36C52 28 80 25 96 30C86 40 52 44 36 36z', '#4a4452') + D('M46 26L45 19L84 14L85 22C72 28 58 29 46 26z', '#d4a531');
    if (k === 'hazel') return D('M38 44L34 10L56 32z', d) + D('M92 42L100 8L76 30z', d) + D('M42 38L39 22L52 34z', '#eeb39a') + D('M90 36L95 20L80 32z', '#eeb39a') + D('M66 28C90 28 98 48 98 62C98 82 84 92 68 92C46 92 34 80 34 62C34 42 46 28 66 28z', f) + O(52, 74, 14, 13, l) + O(84, 74, 16, 14, l) + D('M60 28L66 52L74 28z', lt(f, .2));
    if (k === 'barley') return D('M46 40C36 28 42 14 50 20C50 6 64 2 66 16C74 4 88 10 82 24C92 22 92 36 82 42z', '#d33a2c') + D('M64 30C86 30 92 46 92 60C92 80 94 100 84 108C70 116 50 112 42 102C38 90 36 76 36 60C36 42 46 30 64 30z', f) + D('M80 80C92 78 94 98 85 104C76 102 74 88 80 80z', '#d33a2c');
    if (k === 'brook') return O(38, 42, 9, 9, d) + O(92, 40, 9, 9, d) + D('M66 28C92 28 100 46 100 62C100 82 86 93 68 93C46 93 32 82 32 62C32 44 42 28 66 28z', f) + O(78, 75, 22, 15, l) + D('M36 38C38 12 56 6 68 6C84 6 94 16 96 36z', '#f0b429') + D('M30 40C46 32 88 30 104 36C104 42 100 44 96 43C80 39 52 40 36 45C30 46 28 43 30 40z', '#d99a18') + D('M60 6H74V32H60z', '#f7cd62');
    if (k === 'flint') return D('M46 36C36 24 24 14 12 18C22 24 30 38 38 50z', '#8f7f68') + D('M82 32C86 16 80 4 68 0C74 12 70 24 66 34z', '#a3927a') + D('M36 52C20 46 12 54 10 62C22 68 32 66 40 62z', d) + D('M94 50C108 42 118 48 120 56C110 64 100 64 92 60z', dk(l, .1)) + D('M64 28C86 28 94 44 95 58C100 70 100 86 86 91C74 96 56 94 48 86C38 78 34 68 35 56C36 40 46 28 64 28z', l) + D('M76 92L92 88L86 114L80 108z', dk(l, .1)) + D('M50 32C56 44 70 46 78 34C70 26 58 26 50 32z', f);
    if (k === 'tor') return D('M64 30C84 30 92 46 92 60C98 74 94 90 80 93C66 96 50 92 44 82C38 72 36 66 36 56C36 40 46 30 64 30z', f) + O(56, 32, 15, 13, l) + O(74, 30, 14, 12, l) + O(65, 25, 14, 11, l)
      + '<g fill="none" stroke="#b79a6c" stroke-width="13" stroke-linecap="round"><path d="M46 38C18 26 6 58 24 70C36 76 42 62 32 58"/><path d="M86 36C114 22 128 54 110 68C98 74 92 62 100 56"/></g>' + L('M42 34C36 32 30 33 26 36M18 46C15 52 16 58 19 63M90 32C96 29 102 30 107 34M115 44C117 50 116 56 113 61', '#94794f', 3);
    if (k === 'juno') return D('M34 54L28 8L60 32z', f) + D('M96 50L104 6L72 30z', dk(f, .1)) + D('M30 24L28 8L41 18z', INK) + D('M101 22L104 6L90 17z', INK) + D('M38 42L35 22L50 34z', l) + D('M92 40L97 20L82 32z', l) + D('M66 28C88 28 98 42 98 56L112 76C108 88 86 93 70 93C48 93 28 84 28 72L34 56C36 38 48 28 66 28z', f) + D('M28 72C34 66 46 66 58 72L76 74C90 66 104 68 112 76C108 88 86 93 70 93C48 93 28 84 28 72z', l);
    if (k === 'elda') return L('M52 30C44 18 46 6 36-6M46 12C38 12 32 8 28 2M80 28C86 16 84 4 94-8M85 10C94 10 100 6 104 0', '#8a6238', 7) + D('M40 44C22 34 12 38 8 46C18 56 30 58 40 56z', d) + D('M92 42C108 30 120 34 124 42C114 54 102 56 92 54z', d) + D('M64 26C86 26 94 42 94 54C100 66 104 84 90 91C78 96 62 94 54 86C44 76 36 66 36 52C36 36 46 26 64 26z', f) + D('M58 76C70 66 88 66 98 76C100 84 96 89 90 91C78 96 62 94 58 88z', l) + D('M66 30C70 20 80 18 84 22C82 30 74 34 66 30z', '#5e9a4c') + D('M58 31C52 22 42 22 40 27C44 33 52 35 58 31z', '#76b05c') + O(62, 29, 4, 4, '#e2557a');
    return h;
  }
  // ---------- faces: eyes, brows, nose, mouth; one eye pair for all, the mood moves it
  var FACE = { you: [52, 82, 59, 72, 73], pip: [58, 82, 61, 96, 73], hazel: [54, 82, 58, 70, 70], barley: [58, 80, 56, 0, 0], brook: [56, 84, 57, 84, 68], flint: [54, 80, 58, 78, 78], tor: [54, 78, 57, 72, 74], juno: [54, 82, 58, 106, 74], elda: [54, 80, 55, 88, 74] };   // left eye, right eye, eye height, nose x, nose y
  function faceOf(k, m) {
    var q = FACE[k], a = q[0], b = q[1], y = q[2], nx = q[3], ny = q[4], h = '', dark = k === 'you' || k === 'tor', wt = dark ? '#fffaf0' : '', by = y - 13, l = 0, r = 0, mc = '#7b2d24', eye = dark ? '#fffaf0' : INK;
    if (m === 'cross') l = r = 4; if (m === 'sad') l = r = -4; if (m === 'oh') by -= 4; if (m === 'sly') { l = 3; r = -4; }
    if (dark) h += O(a, y, 7.500, 8, '#fffaf0') + O(b, y, 7.500, 8, '#fffaf0');
    if (m === 'flat' || k === 'tor' && m !== 'oh') h += L('M' + (a - 5) + ' ' + y + 'H' + (a + 5) + 'M' + (b - 5) + ' ' + y + 'H' + (b + 5), INK, 3.500);
    else { var ry = m === 'oh' ? 6.5 : m === 'sly' ? 3.4 : 5.4; h += O(a + 1, y, 4.300, ry, INK) + O(b + 1, y, 4.300, ry, INK) + O(a + 2.500, y - 2, 1.500, 1.500, '#fff') + O(b + 2.500, y - 2, 1.500, 1.500, '#fff'); }
    if (k === 'elda') h += L('M' + (a - 4) + ' ' + (y - 2) + 'L' + (a - 9) + ' ' + (y - 3) + 'M' + (b + 6) + ' ' + (y - 2) + 'L' + (b + 11) + ' ' + (y - 3), INK, 2);
    if (m && m !== 'flat') h += L('M' + (a - 6) + ' ' + (by - l * .7) + 'L' + (a + 5) + ' ' + (by + l * .7) + 'M' + (b - 5) + ' ' + (by + r * .7) + 'L' + (b + 6) + ' ' + (by - r * .7), k === 'you' ? '#fffaf0' : k === 'tor' ? '#d9c8a8' : INK, 3);
    if (k === 'hazel') h += '<g fill="none" stroke="#3a3440" stroke-width="2.400"><circle cx="' + (a + 1) + '" cy="' + y + '" r="10.500"/><circle cx="' + (b + 1) + '" cy="' + y + '" r="10.500"/><path d="M' + (a + 11) + ' ' + y + 'H' + (b - 9) + '"/></g>';
    if (k === 'barley') { h += D(m === 'oh' || m === 'cross' ? 'M80 62C94 58 108 62 114 68L84 74z' : 'M80 62C94 58 108 64 114 72L84 76z', '#f0a52a') + D(m === 'oh' || m === 'cross' ? 'M82 76L106 82C98 90 86 88 80 82z' : 'M82 76L108 75C100 82 88 82 82 79z', '#c97a14'); return h; }
    h += k === 'you' ? O(nx - 2, ny, 7, 5, INK) : k === 'pip' ? O(nx, ny, 5.500, 5, '#d9667a') : k === 'juno' ? O(nx, ny, 6, 5, INK) : k === 'elda' ? O(nx + 4, ny + 1, 7, 5, INK) : k === 'brook' ? O(nx, ny, 7, 5, INK) : k === 'hazel' ? O(nx, ny, 5, 4, INK) : L('M' + (nx - 5) + ' ' + (ny - 2) + 'L' + nx + ' ' + (ny + 2) + 'L' + (nx + 5) + ' ' + (ny - 2), k === 'tor' ? '#efe6d6' : INK, 3);
    if (k === 'pip') h += L('M74 74L58 71M74 78L58 81', dk('#b89a7e', .4), 1.500);
    var x = { you: 70, pip: 86, hazel: 70, brook: 82, flint: 80, tor: 73, juno: 88, elda: 88 }[k], v = ny + (k === 'juno' ? 9 : k === 'flint' ? 6 : 8), c = k === 'tor' ? '#f3d9c4' : mc;
    if (m === 'oh') h += O(x, v + 2, 4.500, 5, c); else if (m === 'sad') h += L('M' + (x - 7) + ' ' + (v + 4) + 'Q' + x + ' ' + (v - 3) + ' ' + (x + 7) + ' ' + (v + 4), c, 2.800); else if (m === 'cross' || m === 'flat') h += L('M' + (x - 6) + ' ' + (v + 1) + 'H' + (x + 6), c, 2.800); else if (m === 'sly') h += L('M' + (x - 7) + ' ' + v + 'Q' + (x + 3) + ' ' + (v + 6) + ' ' + (x + 8) + ' ' + (v - 3), c, 2.800); else h += L('M' + (x - 8) + ' ' + (v - 1) + 'Q' + x + ' ' + (v + 8) + ' ' + (x + 8) + ' ' + (v - 1), c, 2.800);
    if (k === 'brook') h += R(x - 6, v + 1, 11, 9, '#fffaf0', 2) + L('M' + (x - .5) + ' ' + (v + 2) + 'V' + (v + 9), '#8a5a36', 1.500);
    if (m === 'sad') h += D('M' + (a - 5) + ' ' + (y + 9) + 'q-5 8 0 10q5-2 0-10z', '#6db3dc');
    return h;
  }
  function svg(k, m) { var w = WHO[k]; return rim(back(k, w) + body(k, w)) + cloth(k, w) + rim(head(k, w)) + faceOf(k, m); }
  function armSvg(k) {
    var w = WHO[k], c = { pip: w.cloth, brook: '#8a5a36', juno: w.cloth, elda: w.cloth, flint: w.cloth, tor: w.light, barley: '#e8d2a4' }[k] || w.fur;
    if (k === 'barley') return rim(D('M8 6C20 4 26 20 24 36C24 48 18 58 12 60C10 54 6 52 4 46C0 34 0 12 8 6z', c), 4) + L('M10 48L14 36M17 50L19 36', dk(c, .25), 2.500);
    return rim(D('M6 10C6 0 22 0 22 10L20 44H8z', c) + O(14, 49, 9, 9, k === 'juno' || k === 'you' || k === 'tor' ? dk(w.fur, .3) : k === 'flint' ? '#8f7f68' : w.fur), 4);
  }
  var figures = {}, colours = {};
  Object.keys(WHO).forEach(function (k) {
    figures[k] = { box: [130, 190], size: WHO[k].size, moods: ['oh', 'sad', 'cross', 'sly', 'flat'], svg: function (m) { return svg(k, m); }, arms: { box: [28, 62], pivot: [14, 10], hand: [14, 52], at: k === 'elda' ? [[40, 112], [92, 112]] : [[42, 114], [90, 114]], svg: armSvg(k) } };
    colours[k] = k === 'barley' ? '#b5452c' : k === 'flint' ? '#6a7a8c' : WHO[k].cloth;
  });
  function puppet(k, m) { return svg(k, m || '') + [[40, 14], [92, -14]].map(function (q) { return '<g transform="translate(' + (q[0] - 12) + ' 104) rotate(' + q[1] + ' 14 10)">' + armSvg(k) + '</g>'; }).join(''); }

  // ---------- things to hold, box 100 x 100
  function door(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + R(0, 0, 56, 96, '#7d2f20', 6) + D('M6 96V28C6 2 50 2 50 28V96z', '#b5452c') + R(13, 34, 13, 22, '#9a3826', 2) + R(30, 34, 13, 22, '#9a3826', 2) + R(13, 62, 13, 28, '#9a3826', 2) + R(30, 62, 13, 28, '#9a3826', 2) + D('M16 26C16 12 40 12 40 26z', '#f8dc7a') + O(45, 60, 3.500, 3.500, '#f8dc7a') + '</g>'; }
  function pot(x, y, s, home) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + rim(L('M74 50C96 40 96 78 72 74', '#5b8fb0', 8) + D('M24 60C10 58 10 42 2 34L14 28C22 38 24 46 34 46z', '#5b8fb0') + D('M22 62C22 40 36 32 50 32C66 32 78 42 78 62C78 82 66 90 50 90C34 90 22 82 22 62z', '#6fa6c8') + D('M34 34C38 24 62 24 66 34z', '#4b7d9c') + O(50, 22, 5, 5, '#e2557a'), 5) + D('M42 90V74C42 64 58 64 58 74V90z', '#4a2f1c') + O(33, 62, 6, 6, home ? '#ffe28a' : '#e9f3f7') + O(67, 62, 6, 6, home ? '#ffe28a' : '#e9f3f7') + D('M69 41L77 45L74 52L70 47z', '#fffaf0') + [36, 46, 56, 64].map(function (q) { return O(q, 82 + (q % 3), 2.500, 2.500, '#e2557a'); }).join('') + '</g>'; }
  function sheetOf(f, inner) { return rim(D(f || 'M20 8H80V92H20z', '#fff3d4'), 3) + D(f || 'M20 8H80V92H20z', '#fff3d4') + inner; }
  var W3 = L('M30 40H70M30 52H70M30 64H62', '#8f7748', 4);
  var things = {
    door: { box: [56, 100], size: 1.12, svg: door(0, 2, 1) }, teapot: { box: [100, 100], size: 1.15, svg: pot(0, 0, 1) },
    ledger: { svg: rim(R(14, 16, 72, 68, '#8c3b2a', 5), 4) + D('M20 22C34 18 46 20 50 26C54 20 66 18 80 22V76C66 72 54 74 50 80C46 74 34 72 20 76z', '#fff3d4') + L('M50 26V79', '#c9b182', 2.500) + L('M27 34H43M27 44H43M27 54H40M57 34H73M57 44H73M57 54H70', '#8f7748', 3) },
    notice: { svg: sheetOf('', L('M34 24H66', '#b5452c', 7) + W3) }, half: { svg: sheetOf('M20 8H80V44L74 52L66 46L60 56L50 48L42 58L34 50L26 56L20 48z', L('M34 24H66', '#b5452c', 7) + L('M30 38H60', '#8f7748', 4)) },
    list: { svg: sheetOf('M26 2H74V98H26z', [14, 26, 38, 50, 62, 74].map(function (y) { return L('M34 ' + y + 'l4 4l7-8', '#2f7a46', 3.500) + L('M50 ' + y + 'H67', '#8f7748', 3.500); }).join('') + O(39, 88, 4, 4, '#c8442f') + L('M50 88H67', '#8f7748', 3.500)) },
    lantern: { svg: O(50, 58, 40, 40, 'rgba(255,220,110,.35)') + L('M36 26C36 6 64 6 64 26', '#4a3a2a', 5) + D('M32 26H68L72 36H28z', '#4a3a2a') + R(32, 36, 36, 42, '#ffe28a', 3) + D('M50 42C60 54 60 70 50 72C40 70 40 54 50 42z', '#f29a2e') + R(28, 78, 44, 10, '#4a3a2a', 3) + L('M32 36V78M68 36V78', '#4a3a2a', 4) },
    nut: { size: .6, svg: rim(D('M22 44C22 84 40 94 50 96C60 94 78 84 78 44z', '#c98a45') + D('M16 46C16 22 34 16 50 16C66 16 84 22 84 46z', '#7d4f28') + L('M50 16V6', '#7d4f28', 6), 5) },
    umbrella: { size: 1.2, svg: L('M50 12V80C50 94 34 94 34 82', '#5a371c', 5) + rim(D('M6 50C8 22 30 10 50 10C70 10 92 22 94 50C84 42 74 42 66 50C60 42 40 42 34 50C26 42 16 42 6 50z', '#3f7a4c'), 4) + D('M34 50C34 32 42 16 50 10C58 16 66 32 66 50C60 42 40 42 34 50z', '#f8dc7a') }
  };

  // ---------- scenery, cut from paper: (x, y of the foot, size). Every piece has a shadow, so it stands on the ground
  function at(x, y, s, h) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + h + '</g>'; }
  var SH = O(0, 0, 26, 6, 'rgba(40,50,20,.22)');
  var P = {
    tree: function (x, y, s, c) { c = c || '#5e9a4c'; return at(x, y, s, SH + R(-4, -24, 8, 24, '#7a4d2a', 2) + D('M0-78C22-80 34-62 28-46C36-32 20-18 0-20C-20-18-36-32-28-46C-34-62-22-80 0-78z', c) + D('M4-78C22-79 34-62 28-46C36-32 22-19 6-20C24-34 22-60 4-78z', dk(c, .16)) + L('M-14-58C-10-64-4-67 0-67', lt(c, .35), 4)); },
    pine: function (x, y, s, c) { c = c || '#3f7a4c'; return at(x, y, s, SH + R(-4, -16, 8, 16, '#6b4221', 2) + D('M0-94L20-62H11L27-38H16L32-12H-32L-16-38H-27L-11-62H-20z', c) + D('M0-94L20-62H11L27-38H16L32-12H4z', dk(c, .18))); },
    bush: function (x, y, s, c) { c = c || '#79ab55'; return at(x, y, s, SH + D('M-26 0C-34-14-20-26-10-22C-6-34 14-34 16-22C28-24 34-10 26 0z', c) + D('M26 0C34-10 28-24 16-22C18-14 14-6 6 0z', dk(c, .14))); },
    rock: function (x, y, s, c) { c = c || '#8f8f98'; return at(x, y, s, O(0, 0, 34, 6, 'rgba(40,40,30,.2)') + D('M-32 0L-24-22L-4-34L16-26L32 0z', c) + D('M-4-34L16-26L32 0H6z', dk(c, .2)) + D('M-24-22L-4-34L2-22L-14-14z', lt(c, .3))); },
    peak: function (x, y, s, c) { c = c || '#7f8390'; return at(x, y, s, O(0, 0, 78, 9, 'rgba(40,40,30,.2)') + D('M-76 0L-34-74L-18-60L8-120L44-52L54-62L82 0z', c) + D('M8-120L44-52L54-62L82 0H18L30-40z', dk(c, .2)) + D('M8-120L-9-82L2-88L10-78L18-88L27-84z', '#fffaf0') + D('M-34-74L-46-52L-36-56L-28-50L-24-65z', '#fffaf0')); },
    field: function (x, y, s) { return at(x, y, s, D('M-60 0L-40-34H56L70 0z', '#e9b93a') + L('M-44-6L-28-30M-22-4L-10-30M0-4L8-30M22-4L26-30M44-4L44-30', '#c48f1c', 4) + L('M-34-6L-20-30M-11-4L-1-30M11-4L17-30M33-4L35-30', '#f7d774', 4)); },
    flowers: function (x, y, s) { return at(x, y, s, [[-14, -2, '#e2557a'], [0, -8, '#fffaf0'], [12, 0, '#f8dc7a'], [-3, 4, '#e2557a']].map(function (q) { return O(q[0], q[1], 4, 4, q[2]) + O(q[0], q[1], 1.600, 1.600, '#c4872a'); }).join('')); },
    reeds: function (x, y, s) { return at(x, y, s, L('M-10 0V-28M0 0V-36M9 0V-24', '#5b8a4a', 4) + O(-10, -30, 3.500, 8, '#8a5a30') + O(0, -38, 3.500, 8, '#8a5a30') + O(9, -26, 3.500, 7, '#8a5a30')); },
    house: function (x, y, s, roof, wall) { roof = roof || '#b5452c'; wall = wall || '#fbeccb'; return at(x, y, s, O(2, 0, 32, 6, 'rgba(40,50,20,.24)') + R(-22, -28, 44, 28, wall) + R(8, -28, 14, 28, dk(wall, .12)) + R(10, -52, 8, 16, '#8a6a4a') + D('M-30-26L0-54L30-26z', roof) + D('M0-54L30-26H8z', dk(roof, .2)) + D('M-6 0V-13C-6-20 6-20 6-13V0z', '#6b4221') + R(-18, -20, 8, 8, '#ffe28a', 1) + R(11, -20, 7, 8, '#ffe28a', 1)); },
    burrow: function (x, y, s, c) { c = c || '#7fae52'; return at(x, y, s, O(0, 0, 34, 6, 'rgba(40,50,20,.24)') + D('M-34 0C-34-30-16-42 0-42C18-42 34-30 34 0z', c) + D('M4-42C20-40 34-28 34 0H16C22-18 16-34 4-42z', dk(c, .16)) + O(-2, -12, 12, 14, '#5a371c') + D('M-12 0V-13C-12-28 8-28 8-13V0z', '#a8713f') + O(4, -10, 1.800, 1.800, '#f8dc7a') + O(18, -18, 5, 5, '#ffe28a')); },
    stump: function (x, y, s) { return at(x, y, s, O(0, 0, 32, 6, 'rgba(40,50,20,.24)') + D('M-28 0L-20-10V-46H20V-10L28 0z', '#96683c') + D('M6 0V-46H20V-10L28 0z', '#7d5430') + O(0, -46, 20, 7, '#e2c793') + O(0, -46, 11, 4, '#c79f64') + D('M-7 0V-16C-7-26 9-26 9-16V0z', '#4a2f1c') + O(-12, -30, 4.500, 4.500, '#ffe28a')); },
    lodge: function (x, y, s) { return at(x, y, s, O(0, 0, 40, 6, 'rgba(40,50,20,.24)') + D('M-38 0L-20-30L0-40L22-30L38 0z', '#8a6038') + L('M-30-6L-4-34M-14-2L14-32M4-2L26-24M-24-24L16-4M-8-36L32-8', '#b58a55', 4) + D('M-8 0V-10C-8-20 8-20 8-10V0z', '#3a2513')); },
    teapot: function (x, y, s) { return at(x, y, s, O(0, 0, 32, 6, 'rgba(40,50,20,.24)') + pot(-44, -80, .88, 1)); },
    barn: function (x, y, s) { return at(x, y, s, O(0, 0, 62, 8, 'rgba(40,50,20,.24)') + R(-50, -44, 100, 44, '#b5452c') + R(20, -44, 30, 44, '#94351f') + D('M-60-42L-44-72L0-90L44-72L60-42z', '#6f4a2e') + D('M0-90L44-72L60-42H20z', '#5a3a22') + R(-16, -34, 32, 34, '#3a2a20') + D('M-10-64H10V-50H-10z', '#ffe28a') + L('M-44-40V-4M-32-40V-4M32-40V-4M44-40V-4', '#94351f', 2.500)); },   // no door in the doorway: Barley's draught
    hall: function (x, y, s) {   // the Warden's hall: an old oak with twenty small windows
      var w = ''; for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) w += D('M' + (-31 + c * 14) + ' ' + (-34 - r * 17) + 'v-6a4 4 0 0 1 8 0v6z', '#ffe28a');
      return at(x, y, s, O(0, 0, 76, 10, 'rgba(30,40,20,.3)') + D('M0-214C60-220 104-176 92-142C116-118 82-86 50-94H-50C-86-86-114-118-92-142C-104-178-58-220 0-214z', '#3f7a4c') + D('M10-214C64-216 104-176 92-142C116-118 82-86 50-94H20C62-120 60-184 10-214z', '#2f6040') + L('M-58-166C-50-182-34-192-18-194', '#7fb56a', 6) + D('M-66 0C-46-8-44-30-44-60V-106H44V-60C44-30 48-8 68 0z', '#94683e') + D('M14 0C24-30 22-70 18-106H44V-60C44-30 48-8 68 0z', '#7a5330') + w + D('M-10 0V-18C-10-32 10-32 10-18V0z', '#4a2f1c')); },
    dam: function (x, y, s) { return at(x, y, s, D('M-92 6L-78-34H78L92 6z', '#7d5430') + L('M-80-28H80M-84-16H84M-88-4H88', '#a87a48', 9) + L('M-60-36V6M-22-36V8M22-36V8M60-36V6', '#5c3a20', 7)); },
    fire: function (x, y, s) { return at(x, y, s, O(0, -10, 40, 30, 'rgba(255,190,80,.25)') + L('M-16 0L14-8M16 0L-14-8', '#6b4221', 6) + D('M0-44C16-28 18-8 0-6C-18-8-14-24-8-28C-6-22-2-30 0-44z', '#f29a2e') + D('M1-26C9-18 9-8 0-7C-8-8-6-16 1-26z', '#ffe28a')); },
    pass: function (x, y, s) { return at(x, y, s, D('M-86 0L-78-60L-56-96L-34-70L-30 0z', '#8f8f98') + D('M-56-96L-34-70L-30 0H-50z', '#73737d') + D('M30 0L34-74L58-104L82-58L90 0z', '#8f8f98') + D('M58-104L82-58L90 0H62z', '#73737d')); },
    cloud: function (x, y, s) { return at(x, y, s, D('M-46 0C-60-14-44-30-30-24C-24-46 10-46 14-28C32-36 52-20 44 0z', '#fffaf0')); },
    pond: function (x, y, s) { return at(x, y, s, O(0, 0, 70, 24, '#2f7db5') + O(0, -2, 66, 21, '#5ea6d3') + O(-22, -4, 18, 7, '#8fb35c') + O(-22, -7, 17, 6, '#bcd98a') + O(26, 4, 16, 6, '#8fb35c') + O(26, 1, 15, 5.500, '#bcd98a')); }
  };

  // ---------- backdrops of the stage, 320 x 170, the lowest 30 is the floor; the middle 100 is what a phone sees
  function sky(c, sun) { return R(-40, -40, 400, 250, c) + (sun || ''); }
  function hill(d, c) { return D(d, c); }
  var far = hill('M-40 92C20 62 70 96 120 78S 220 50 270 82S 340 80 360 72V210H-40z', '#bcd6c0'), ground = function (c, l) { return hill('M-40 120C40 104 110 126 180 114S 300 106 360 118V210H-40z', l) + hill('M-40 124C40 108 110 130 180 118S 300 110 360 122V210H-40z', c); };
  function bd(s) { return { box: [320, 170], svg: s }; }
  var SUN = O(262, 34, 15, 15, '#f8dc7a'), MOON = O(236, 32, 13, 13, '#fbeec0') + O(230, 29, 11, 11, '#34466b');
  var stars = [[60, 20], [96, 40], [130, 16], [168, 34], [200, 14], [270, 50], [40, 52], [290, 18], [150, 56]].map(function (q) { return O(q[0], q[1], 1.300, 1.300, '#fbeec0'); }).join('');
  var rain = ''; for (var i = 0; i < 46; i++) { var rx = (i * 61) % 330 - 4, ryy = (i * 37) % 150; rain += L('M' + rx + ' ' + ryy + 'l-4 11', 'rgba(255,255,255,.55)', 1.400); }
  var backdrops = {
    meadow: bd(sky('#d9ecf5', SUN) + P.cloud(90, 36, .5) + P.cloud(196, 24, .4) + far + ground('#bcd98a', '#8fb35c') + P.tree(28, 128, .8) + P.tree(292, 126, .9) + P.tree(250, 120, .5, '#76a851') + P.bush(120, 122, .5) + P.flowers(62, 146, .7) + P.flowers(206, 134, .6) + P.flowers(270, 154, .8) + P.flowers(140, 160, .7)),
    village: bd(sky('#d9ecf5', SUN) + P.cloud(90, 30, .5) + far + ground('#bcd98a', '#8fb35c') + P.house(110, 117, .75) + P.burrow(146, 119, .6) + P.house(184, 116, .7, '#3f6f9c') + P.stump(216, 118, .62) + P.house(252, 116, .8, '#3f7a4c') + P.tree(24, 128, .9) + P.house(66, 119, .75, '#8c5a86') + P.tree(296, 126, .9) + P.flowers(62, 150, .7) + P.flowers(206, 140, .6) + P.flowers(140, 160, .7)),
    farm: bd(sky('#fbe7c2', O(66, 40, 17, 17, '#f6c453')) + far + ground('#d4d587', '#a9b05a') + P.field(120, 132, .8) + P.field(196, 128, .7) + P.barn(246, 124, .8) + P.field(60, 144, .9) + P.tree(24, 126, .8) + P.bush(300, 132, .7)),
    river: bd(sky('#d9ecf5', O(60, 34, 14, 14, '#f8dc7a')) + far + P.tree(30, 112, .7) + P.tree(286, 110, .75, '#6a9f62') + P.tree(146, 104, .45, '#6a9f62') + hill('M-40 108H360V210H-40z', '#8fbf86') + D('M-40 114C60 106 120 122 200 114S 320 112 360 116V138C300 134 240 142 170 138S 40 134-40 140z', '#2f7db5') + D('M-40 117C60 109 120 125 200 117S 320 115 360 119V135C300 131 240 139 170 135S 40 131-40 137z', '#5ea6d3') + L('M40 124H70M120 129H150M200 124H226M264 128H290', '#b9def0', 2) + hill('M-40 142C60 134 120 146 200 140S 320 138 360 142V210H-40z', '#a6cf9a') + P.reeds(92, 146, .6) + P.reeds(236, 144, .65)),
    rain: bd(sky('#8fa5b5') + hill('M-40 92C20 62 70 96 120 78S 220 50 270 82S 340 80 360 72V210H-40z', '#7f9d97') + ground('#83ab79', '#658d62') + P.tree(28, 128, .8, '#4f8553') + P.bush(120, 122, .6, '#6b9860') + P.tree(290, 126, .9, '#4f8553') + O(150, 146, 40, 5, '#a9c6d2') + O(250, 156, 28, 4, '#a9c6d2') + rain),
    dry: bd(sky('#f6e8c4', SUN) + hill('M-40 92C20 62 70 96 120 78S 220 50 270 82S 340 80 360 72V210H-40z', '#cdd0a0') + ground('#c9c985', '#a5a35e') + D('M-40 130C60 122 120 138 200 130S 320 128 360 132V150C300 146 240 154 170 150S 40 146-40 152z', '#b39a6a') + D('M-40 133C60 125 120 141 200 133S 320 131 360 135V147C300 143 240 151 170 147S 40 143-40 149z', '#cdb687') + L('M60 136l8 5l10-4M150 142l9-4l8 5M230 137l9 5l9-4', '#a38757', 2) + P.reeds(96, 128, .55) + P.tree(288, 124, .8, '#9aa452') + P.rock(34, 126, .5)),
    dam: bd(sky('#cfe6f0', O(60, 30, 13, 13, '#f8dc7a')) + far + D('M-40 84H360V120H-40z', '#5ea6d3') + L('M30 94H70M130 98H170M220 92H250', '#b9def0', 2) + P.dam(160, 122, 1.900) + hill('M-40 124C40 116 280 116 360 124V210H-40z', '#a6cf9a') + P.pine(18, 126, .8) + P.pine(300, 126, .8) + P.reeds(66, 134, .6) + P.reeds(262, 134, .6)),
    night: bd(sky('#34466b', stars + MOON) + hill('M-40 92C20 62 70 96 120 78S 220 50 270 82S 340 80 360 72V210H-40z', '#465a7c') + P.peak(80, 118, .5, '#55627f') + P.peak(250, 116, .55, '#55627f') + ground('#5c6b66', '#48574f') + P.pine(24, 128, .7, '#2f5146') + P.pine(296, 128, .75, '#2f5146') + P.fire(182, 132, .9)),
    hills: bd(sky('#d9ecf5', SUN) + P.cloud(120, 26, .45) + far + P.peak(74, 116, .6) + P.peak(236, 114, .7) + ground('#c9c0a2', '#968c6d') + P.rock(28, 130, .7) + P.rock(292, 134, .8) + P.pine(150, 116, .4) + P.flowers(110, 150, .6)),
    pass: bd(sky('#c7d6df') + P.peak(160, 116, .6) + hill('M-40 104H360V210H-40z', '#b8ae90') + P.pass(160, 124, 1.500) + ground('#c9c0a2', '#968c6d') + P.rock(16, 134, .8) + P.rock(304, 134, .8) + P.rock(90, 126, .35)),
    forest: bd(sky('#bcd6c0') + [20, 64, 108, 152, 196, 240, 284].map(function (x, i) { return P.pine(x + 8, 112, .7 + (i % 3) * .12, '#5b936a'); }).join('') + ground('#86b077', '#527d49') + [0, 42, 262, 306].map(function (x, i) { return P.pine(x + 6, 132, 1 + (i % 2) * .15); }).join('') + P.tree(116, 122, .55, '#4b8a50') + P.tree(208, 121, .55, '#4b8a50') + P.bush(80, 134, .5, '#5f9350') + P.flowers(170, 142, .6)),
    islands: bd(sky('#a9c0cd') + hill('M-40 80C20 62 70 86 120 74S 220 60 270 78S 340 76 360 72V210H-40z', '#8fb0a4') + D('M-40 96H360V210H-40z', '#5e9cc2') + L('M20 108H50M96 112H130M170 106H200M250 112H280M140 160H176M40 134H60M262 136H290', '#b9def0', 2) + O(70, 108, 26, 6, '#6f9f50') + O(70, 106, 25, 5, '#bcd98a') + P.tree(70, 107, .4) + O(256, 104, 22, 5, '#6f9f50') + O(256, 102, 21, 4.500, '#bcd98a') + O(76, 150, 96, 19, '#6f9f50') + O(76, 146, 95, 18, '#bcd98a') + O(252, 150, 74, 19, '#6f9f50') + O(252, 146, 73, 18, '#bcd98a') + P.reeds(16, 142, .5) + rain.replace(/\.55/g, '.32')),
    // nineteen homes are fetched: only their pale marks are left on the shelves
    hall: bd(R(-40, -40, 400, 250, '#7a5330') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return R(-40 + i * 46, -40, 3, 250, '#6b4727'); }).join('') + [26, 62, 98].map(function (y, r) { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { var x = 22 + i * 46; return at(x, y, .5, D((i + r) % 3 === 0 ? 'M-34 0C-34-30-16-42 0-42C18-42 34-30 34 0z' : (i + r) % 3 === 1 ? 'M-22 0V-26H-30L0-54L30-26H22V0z' : 'M-28 0L-20-10V-50H20V-10L28 0z', 'rgba(255,240,210,.17)')); }).join('') + R(-40, y, 400, 5, '#a8713f') + R(-40, y + 5, 400, 3, '#4a2f1c'); }).join('') + D('M-40 128H360V210H-40z', '#a8713f') + D('M-40 128H360V132H-40z', '#c08a54') + O(160, 154, 110, 13, '#b5452c') + O(160, 154, 98, 10, '#c8593c'))
  };
  return { figures: figures, things: things, backdrops: backdrops, colours: colours, puppet: puppet, who: WHO, P: P, door: door, mix: mix, dk: dk, lt: lt };
})();

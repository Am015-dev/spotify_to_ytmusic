// Meadowfold art: a wooden board game on a table, all code art (SVG). One painted disc for every token, wooden animal blocks, cardboard valley.
// Animal silhouettes come from game-icons.net (CC BY 3.0, credited in ASSETS.md); paths live in MF_ICONS (icons.js).
var ART = (function () {
  var C = {   // painted wood per token colour: [face, light rim, side]
    water: ['#2f7db5', '#7fb8de', '#1d5480'], mount: ['#767386', '#aeabbb', '#4c4959'], trunk: ['#8a5a34', '#c08f63', '#5a371c'],
    leaf: ['#3d8a45', '#83bf83', '#245a2b'], field: ['#efc02f', '#fbe48c', '#a87d10'], build: ['#c6452f', '#ea8c78', '#842717']
  };
  // token sets won on the journey: same shapes, symbols and colour families, another finish. 'paint' is the set everyone starts with.
  var SETS = {
    paint: { name: 'Painted wood' },
    glaze: { name: 'Glazed clay', gloss: 1, C: { water: ['#1f86a6', '#8fd3e2', '#0f5268'], mount: ['#6a7488', '#b4bccb', '#3f4757'], trunk: ['#9c5c36', '#dba57c', '#603318'], leaf: ['#4c9650', '#a5d99c', '#2a5f30'], field: ['#f2b632', '#ffe9a0', '#a87210'], build: ['#d0533a', '#f6a78f', '#872c1a'] } },
    oak: { name: 'Carved oak', face: '#efd9ad', rim: .2 },
    gilt: { name: 'Gold rim', rimC: '#ffd76a', rim: .13 }
  };
  var SKIN = 'paint', PAINT = C;
  function setSkin(k) { SKIN = SETS[k] ? k : 'paint'; C = api.C = SETS[SKIN].C || PAINT; }
  var NAME = { water: 'water', mount: 'mountain', trunk: 'trunk', leaf: 'leaves', field: 'field', build: 'building' };
  function defs(id) {
    id = id || 'p';
    return '<defs>' +
      '<filter id="' + id + 'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="g"/>' +
      '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="g"/></feMerge></filter>' +
      '<filter id="' + id + 'sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.4" flood-color="#5a4a3a" flood-opacity=".38"/></filter>' +
      '<filter id="' + id + 'sh2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#4a3a2a" flood-opacity=".35"/></filter>' +
      '</defs>';
  }
  function hexPts(cx, cy, r) { var s = ''; for (var i = 0; i < 6; i++) { var a = Math.PI / 180 * (60 * i); s += (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1) + ' '; } return s; }
  // THE TOKEN: one round wooden disc with a painted symbol. Pockets, hand, valley, cards, scoring and title all draw this one.
  var THICK = .3;   // side height as a share of the disc radius
  function n1(x) { return (+x).toFixed(1); }
  function disc(c, cx, cy, R, face) { var p = C[c], t = R * THICK, S = SETS[SKIN], w = S.rim || .09;
    return '<g class="tk' + (face ? ' top' : '') + '"><path d="M' + n1(cx - R) + ',' + n1(cy) + ' v' + n1(t) + ' a' + n1(R) + ',' + n1(R) + ' 0 0 0 ' + n1(2 * R) + ',0 v-' + n1(t) + 'z" fill="' + p[2] + '"/>' +
      '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(R) + '" fill="' + (S.face || p[0]) + '"/><circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(S.rim ? R * (1 - w / 2) : R * .9) + '" fill="none" stroke="' + (S.face ? p[0] : S.rimC || p[1]) + '" stroke-width="' + n1(R * w) + '"/>' + (S.gloss && face ? '<path d="M' + n1(cx - R * .72) + ',' + n1(cy - R * .28) + ' A' + n1(R * .78) + ',' + n1(R * .78) + ' 0 0 1 ' + n1(cx + R * .3) + ',' + n1(cy - R * .72) + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="' + n1(R * .13) + '" stroke-linecap="round"/>' : '') + (face ? mark(c, cx, cy, R) : '') + '</g>'; }
  function shade(cx, cy, R) { return '<ellipse cx="' + n1(cx) + '" cy="' + n1(cy + R * (THICK + .22)) + '" rx="' + n1(R * 1.06) + '" ry="' + n1(R * .92) + '" fill="#2b2415" opacity=".28"/>'; }
  // a pile on a hex of radius r: discs lie on each other, the top one shows its symbol, 2 or more carry a height number
  function terrain(st, cx, cy, r, f, small, z) {
    if (!st || !st.length) return '';
    var h = st.length, R = r * .68, o = shade(cx, cy, R), ty = topY(st, cy, r);
    st.forEach(function (c, i) { o += disc(c, cx, cy - i * R * THICK, R, i === h - 1); });
    return o + (h > 1 && !small ? badge(h, cx + r * .58, ty + r * .5, r * .28 * (z || 1)) : '');
  }
  function badge(h, x, y, q) { return '<g class="hbadge"><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(q) + '" fill="#fffaf0" stroke="#33291c" stroke-width="' + n1(q * .16) + '"/><text x="' + n1(x) + '" y="' + n1(y + q * .56) + '" class="hnum hb" style="font-size:' + n1(q * 1.65) + 'px">' + h + '</text></g>'; }
  function topY(st, cy, r) { return cy - Math.max(0, (st || []).length - 1) * r * .68 * THICK; }
  function token(c, cx, cy, r) { return shade(cx, cy, r) + disc(c, cx, cy, r, true); }
  // the painted symbol: shape tells the token apart without colour
  function mark(c, cx, cy, r) { var k = r * .56, F = SETS[SKIN].face, I = F ? (c === 'field' ? '#6e4a00' : C[c][2]) : c === 'field' ? '#4a3205' : '#fffaf0', w = n1(r * .15), P = function (x, y) { return n1(cx + x * k) + ',' + n1(cy + y * k); };
    var line = '" fill="none" stroke="' + I + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
    if (c === 'water') return [-.5, .1, .7].map(function (y) { return '<path d="M' + P(-1, y) + ' q' + n1(k * .25) + ',' + n1(-k * .4) + ' ' + n1(k * .5) + ',0 t' + n1(k * .5) + ',0 t' + n1(k * .5) + ',0 t' + n1(k * .5) + ',0' + line; }).join('');
    if (c === 'mount') return '<path d="M' + P(-1.1, .75) + ' L' + P(-.25, -.95) + ' L' + P(.3, .05) + ' L' + P(.55, -.3) + ' L' + P(1.1, .75) + 'Z" fill="' + I + '"/><path d="M' + P(-.55, -.3) + ' L' + P(-.25, -.02) + ' L' + P(.05, -.35) + '" fill="none" stroke="' + (F || C.mount[0]) + '" stroke-width="' + n1(r * .1) + '"/>';
    if (c === 'trunk') return [1, .5].map(function (q) { return '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(k * q) + line; }).join('') + '<circle cx="' + n1(cx) + '" cy="' + n1(cy) + '" r="' + n1(k * .14) + '" fill="' + I + '"/>';
    if (c === 'leaf') return '<path d="M' + P(0, -1.1) + ' C' + P(1.25, -.4) + ' ' + P(.95, .75) + ' ' + P(0, .75) + ' C' + P(-.95, .75) + ' ' + P(-1.25, -.4) + ' ' + P(0, -1.1) + 'Z" fill="' + I + '"/><path d="M' + P(0, -.45) + ' L' + P(0, 1.15) + '" stroke="' + (F || C.leaf[0]) + '" stroke-width="' + n1(r * .1) + '"/><path d="M' + P(0, .75) + ' L' + P(0, 1.15) + line;
    if (c === 'field') return [-.7, 0, .7].map(function (x) { return '<path d="M' + P(x, .95) + ' L' + P(x, -.2) + line + '<ellipse cx="' + n1(cx + x * k) + '" cy="' + n1(cy - k * .5) + '" rx="' + n1(k * .22) + '" ry="' + n1(k * .48) + '" fill="' + I + '"/>'; }).join('');
    if (c === 'build') return '<path d="M' + P(-1.05, -.1) + ' L' + P(0, -1) + ' L' + P(1.05, -.1) + ' L' + P(.75, -.1) + ' L' + P(.75, .8) + ' L' + P(-.75, .8) + ' L' + P(-.75, -.1) + 'Z" fill="' + I + '"/><rect x="' + n1(cx - k * .22) + '" y="' + n1(cy + k * .15) + '" width="' + n1(k * .44) + '" height="' + n1(k * .65) + '" fill="' + (F || C.build[0]) + '"/>';
    return '';
  }
  // animal: game-icons silhouette, cut from pastel paper with a white paper rim and a lifted shadow
  function animal(kind, cx, cy, s, fill, f) {
    f = f || 'p'; var d = (window.MF_ICONS || {})[kind]; if (!d) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + s / 2 + '" fill="' + (fill || '#f6efe0') + '"/>';
    var k = s / 512;
    return '<g filter="url(#' + f + 'sh)" transform="translate(' + (cx - s / 2) + ',' + (cy - s / 2) + ') scale(' + k + ')"><path d="' + d + '" fill="' + (fill || '#fbf3e4') + '" stroke="#fffdf7" stroke-width="' + (34) + '" stroke-linejoin="round" paint-order="stroke"/></g>';
  }
  // animal cube: a wooden block with the animal printed on it
  function cube(kind, cx, cy, r, col, f) { var w = r, x = cx - w / 2, y = cy - w * .62, t = w * .16;
    return '<rect x="' + n1(x) + '" y="' + n1(y + t) + '" width="' + n1(w) + '" height="' + n1(w) + '" rx="' + n1(w * .16) + '" fill="#7a4d22"/><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(w) + '" rx="' + n1(w * .16) + '" fill="' + (col || '#ffe3b3') + '" stroke="#7a4d22" stroke-width="' + n1(w * .05) + '"/>' + animal(kind, cx, y + w / 2, w * .82, '#3a2513', f); }
  // side D: cracks in a hex that has no water next to it; side C: the pit in the middle
  function cracks(cx, cy, r) { var q = Math.round(cx / r / 1.5 + cy / r) % 3, sx = q === 1 ? -1 : 1, sy = q === 2 ? -1 : 1, P = function (x, y) { return n1(cx + sx * x * r) + ',' + n1(cy + sy * y * r); }; return '<path class="crk" d="M' + P(-.62, -.4) + ' L' + P(-.38, -.26) + ' L' + P(-.42, -.02) + ' L' + P(-.2, .14) + ' M' + P(-.38, -.26) + ' L' + P(-.12, -.4) + ' L' + P(-.06, -.66) + ' M' + P(.6, .3) + ' L' + P(.34, .2) + ' L' + P(.2, .42) + ' L' + P(.28, .68) + ' M' + P(.34, .2) + ' L' + P(.4, -.1) + '"/>'; }
  function pit(cx, cy, r) { return '<g class="pit"><polygon points="' + hexPts(cx, cy, r + 2) + '" fill="#8d6844"/><ellipse cx="' + n1(cx) + '" cy="' + n1(cy) + '" rx="' + n1(r * .72) + '" ry="' + n1(r * .62) + '" fill="#4e3522"/><ellipse cx="' + n1(cx) + '" cy="' + n1(cy + r * .1) + '" rx="' + n1(r * .58) + '" ry="' + n1(r * .44) + '" fill="#38251a"/></g>'; }
  // refuges: a blue ring under the stack (gold once finished) and the stack drawn alone
  function refRing(cx, cy, r, done) { return '<polygon class="refr' + (done ? ' done' : '') + '" points="' + hexPts(cx, cy, done ? r - 1 : r - 4) + '"/>'; }
  function pileIcon(st, f, big) { return defs(f) + (big ? terrain(st, 30, 34, 24, f, true) : terrain(st, 12, 16, 12, f, true)); }
  // the launch gift: a clear pawn instead of the wooden spirit block
  function pawn(kind, cx, cy, r, f) { var w = r, P = function (x, y) { return n1(cx + x * w) + ',' + n1(cy + y * w); }; return '<g><path d="M' + P(-.46, .5) + ' Q' + P(-.46, .3) + ' ' + P(-.2, .2) + ' L' + P(-.12, -.05) + ' A' + n1(w * .44) + ',' + n1(w * .44) + ' 0 1 1 ' + P(.12, -.05) + ' L' + P(.2, .2) + ' Q' + P(.46, .3) + ' ' + P(.46, .5) + ' Z" fill="#cdb4f2" fill-opacity=".82" stroke="#6a4496" stroke-width="' + n1(w * .06) + '" stroke-linejoin="round"/><path d="M' + P(-.28, -.62) + ' Q' + P(-.1, -.82) + ' ' + P(.1, -.76) + '" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="' + n1(w * .08) + '" stroke-linecap="round"/>' + animal(kind, cx, cy - w * .43, w * .62, '#3a2560', f) + '</g>'; }
  var api = { pawn: pawn, refRing: refRing, pileIcon: pileIcon, cracks: cracks, pit: pit, SETS: SETS, setSkin: setSkin, badge: badge, C: C, NAME: NAME, defs: defs, hexPts: hexPts, terrain: terrain, topY: topY, token: token, animal: animal, cube: cube, mark: mark };
  return api;
})();

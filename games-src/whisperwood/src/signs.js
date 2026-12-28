// signs.js: the geometry of the wood (WWGeo) and every small sign, colour and word (WWSigns). Pure strings and numbers, no page.
(function () { 'use strict';
var P = WWPuzzle, R3 = Math.sqrt(3), N = P.N;
var at = function (h) { var c = h % P.W, r = Math.floor(h / P.W); return { x: 1.5 * c, z: R3 * (r + (c & 1 ? .5 : 0)) }; };
var AT = [], NB = [], i, h; for (h = 0; h < N; h++) AT.push(at(h));
var corner = function (h, i, s) { var a = i * Math.PI / 3; s = s || 1; return { x: AT[h].x + Math.cos(a) * s, z: AT[h].z + Math.sin(a) * s }; };
// neighbour behind edge i (between corner i and i + 1), -1 at the rim of the board
for (h = 0; h < N; h++) { NB.push([]); for (i = 0; i < 6; i++) { var a = (i + .5) * Math.PI / 3, x = AT[h].x + Math.cos(a) * R3, z = AT[h].z + Math.sin(a) * R3, f = -1; for (var k = 0; k < N; k++) if (Math.abs(AT[k].x - x) < .1 && Math.abs(AT[k].z - z) < .1) f = k; NB[h].push(f); } }
window.WWGeo = { N: N, R3: R3, at: function (h) { return AT[h]; }, corner: corner, nb: function (h, i) { return NB[h][i]; }, near: function (h) { return NB[h].filter(function (n) { return n >= 0; }); },
  X0: -1, X1: 17.5, Z0: -R3 / 2, Z1: 9 * R3, MX: 8.25, MZ: 4.25 * R3,
  rnd: function (a, b, c) { var q = (a * 73856093) ^ (b * 19349663) ^ ((c || 0) * 83492791); q = (q ^ (q >>> 13)) * 1274126177; return ((q ^ (q >>> 16)) >>> 0) / 4294967296; },
  hexAt: function (x, z) { var b = -1, d = 1.05; for (var h = 0; h < N; h++) { var q = Math.hypot(AT[h].x - x, AT[h].z - z); if (q < d) { d = q; b = h; } } return b; } };

var LAND = { pine: ['forest', '#41703f'], fen: ['swamp', '#66624a'], mere: ['water', '#5ba6c9'], crag: ['mountain', '#b3b1b6'], heath: ['heath', '#dcb265'] };
var HUE = { amber: '#eda21b', teal: '#12a594', plum: '#a4479c', coal: '#3c3c46' };
var KEEP = [['You', '#fff1cf', '#5b4425', 'leaf'], ['Wren', '#d8453a', '#fff6e6', 'feather'], ['Oake', '#3d78d6', '#ffffff', 'acorn'], ['Linnet', '#4e9a3f', '#ffffff', 'clover'], ['Bram', '#8b5a34', '#fff2dc', 'paw']];
// one filled path each, 24 x 24
var GLYPH = {
  leaf: 'M20 3C9 3 4 9 4 15c0 2 .5 3.600 1.200 4.800C8 14 12 10.500 16 8.500 11.500 12 8.500 16 7.300 21.200 14 22.500 21 17 20 3z',
  feather: 'M20.500 3C13 3 7 8 6 15.500L3.500 21l1.700.8L7.400 17c6 .6 10.600-2.300 12-7l-4.400 1 5-3.200c.5-1.600.6-3.200.5-4.800z',
  acorn: 'M11 2h2v2.200c4.300.3 7 2.600 7 5.800H4c0-3.200 2.700-5.500 7-5.800zM5.200 11.500h13.600c0 5-3.200 8.500-6.800 10.500-3.600-2-6.800-5.500-6.800-10.500z',
  clover: 'M12 11.200C9 8.500 8.500 3 12 3s3 5.500 0 8.200zM11.200 12.400C8.300 15.200 3 15.300 3 11.800s5.400-2.600 8.200.6zM12.800 12.400c2.900 2.800 8.200 2.900 8.200-.6s-5.400-2.600-8.200.6zM11.300 12.500h1.500c0 3.500.8 6 2.700 8l-1.600 1.300c-2-2.300-2.700-5.300-2.600-9.300z',
  paw: 'M12 11c3.500 0 6.500 4 6.500 7 0 2-1.500 3-3 3-1.300 0-2-.8-3.500-.8s-2.200.8-3.500.8c-1.500 0-3-1-3-3 0-3 3-7 6.500-7zM5 8a2 2.700 0 1 1 0 5.400A2 2.700 0 0 1 5 8zM19 8a2 2.700 0 1 1 0 5.400A2 2.700 0 0 1 19 8zM9 3a2 2.800 0 1 1 0 5.600A2 2.800 0 0 1 9 3zM15 3a2 2.800 0 1 1 0 5.600A2 2.800 0 0 1 15 3z',
  amber: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4.900 3.500l2.800 2.800-1.400 1.400-2.800-2.800zM17.700 16.300l2.800 2.800-1.400 1.400-2.800-2.800zM19.100 3.500l1.400 1.400-2.800 2.800-1.400-1.400zM6.300 16.300l1.400 1.400-2.800 2.800-1.400-1.400z',
  teal: 'M1 8c3-4 6-4 8.500-1.500S15 9 18 6l5 0v3.500c-4 0-3 0-4.500 1.200-4 3.300-7.500 2.600-10.300 0C6 8.500 4 9 1 12zM1 16c3-4 6-4 8.500-1.500S15 17 18 14l5 0v3.500c-4 0-3 0-4.500 1.200-4 3.300-7.500 2.600-10.300 0C6 16.500 4 17 1 20z',
  plum: 'M12 8c5 0 8 3 8 7s-3.500 7.500-8 7.500S4 19 4 15s3-7 8-7zM11 7.500C11 4.500 12.500 2 16 1l1 2c-2.500.8-3.800 2.300-4 4.500z',
  coal: 'M12 1.500l3 7.100 7.700.6-5.900 5 1.900 7.500L12 17.600l-6.700 4.100 1.900-7.500-5.900-5 7.700-.6z',
  owl: 'M4.500 1.500C6.500 4 9 4.500 12 4.500s5.500-.5 7.500-3c1 2.500 1.300 5 .8 7.500.9 6-2.300 13.500-8.300 13.500S2.800 15 3.700 9c-.5-2.500-.2-5 .8-7.500zM8 7a3.300 3.300 0 1 0 0 6.600A3.300 3.300 0 0 0 8 7zm8 0a3.300 3.300 0 1 0 0 6.600A3.300 3.300 0 0 0 16 7zM8 9a1.400 1.400 0 1 1 0 2.800A1.400 1.400 0 0 1 8 9zm8 0a1.400 1.400 0 1 1 0 2.800A1.400 1.400 0 0 1 16 9z',
  hart: 'M8 11C4.500 10.500 3 8 3.200 3.500h1.600C5 5.500 5.300 6.500 6.200 7.300 6 5.500 6 4 6.800 2l1.500.5C7.700 5 8 7.800 10 9.500h4c2-1.700 2.300-4.500 1.700-7L17.200 2c.8 2 .8 3.500.6 5.300.9-.8 1.200-1.800 1.400-3.800h1.600C21 8 19.500 10.500 16 11l3 .8-2.500 2.200c-.3 3-1.500 5.500-3 7.500-.8 1-2.200 1-3 0-1.500-2-2.700-4.500-3-7.500L5 11.800z'
};
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var svg = function (inner, cls, vb) { return '<svg class="sg ' + (cls || '') + '" viewBox="' + (vb || '0 0 24 24') + '" aria-hidden="true">' + inner + '</svg>'; };
var HX = '6.500,2.500 17.500,2.500 23,12 17.500,21.500 6.500,21.500 1,12', DRAW = {
  pine: '<path d="M8 6l3 5H9.500l2.500 5H4l2.500-5H5zM16 5l3.500 5.500H18l3 6h-9l2.700-6H13z" fill="#1f4426"/><path d="M8 6l1.500 2.500L7 11zM16 5l1.800 2.900-3 2.600z" fill="#7dac63"/>',
  fen: '<ellipse cx="9" cy="15.500" rx="5" ry="2.200" fill="#26433f"/><ellipse cx="16.500" cy="9.500" rx="3.500" ry="1.700" fill="#26433f"/><path d="M7 14V7M9.500 14.500V5.500M12 14V8M17 9V5" stroke="#c3bf72" stroke-width="1.500"/>',
  mere: '<path d="M4 9.500c2.500-2 4-2 6 0s4 2 6 0 3-1.700 4-1M4.500 15c2.500-2 4-2 6 0s4 2 6 0 2.500-1.600 3.500-1" fill="none" stroke="#e6f6fb" stroke-width="1.700"/>',
  crag: '<path d="M3.500 17.500L9.500 5l5.500 12.500z" fill="#6f6d78"/><path d="M11 17.500L16 8.500l4.500 9z" fill="#5a5864"/><path d="M9.500 5l2.300 5.200-2-1-2.600 1z" fill="#fff"/><path d="M16 8.500l1.700 3.300-1.700-.6-1.800.6z" fill="#fff"/>',
  heath: '<path d="M4 15c3-2 5-1 8 0s5 .5 8-1" fill="none" stroke="#b07f34" stroke-width="1.500"/><circle cx="8" cy="9" r="2" fill="#a05b9b"/><circle cx="10.800" cy="10.300" r="1.700" fill="#7f3f83"/><circle cx="16.500" cy="8" r="1.800" fill="#a05b9b"/><circle cx="14.500" cy="17.500" r="1.600" fill="#7f3f83"/>' };
var land = function (id, cls) { return svg('<polygon points="' + HX + '" fill="' + LAND[id][1] + '" stroke="#3a2c1a" stroke-width="1"/>' + DRAW[id], cls); };
var glyph = function (id, col) { return '<path fill-rule="evenodd" fill="' + (col || 'currentColor') + '" d="' + GLYPH[id] + '"/>'; };
var beast = function (id, cls) { return svg('<polygon points="' + HX + '" fill="#efe3c4" stroke="' + (id === 'owl' ? '#8d7f5c' : '#b23c22') + '" stroke-width="2"' + (id === 'owl' ? ' stroke-dasharray="3 2"' : '') + '/><g transform="translate(4.200 4.200) scale(.65)">' + glyph(id, id === 'owl' ? '#4b4230' : '#a03219') + '</g>', cls); };
var mark = function (kind, hue, cls) {
  var c = hue ? HUE[hue] : '#c9bda4', b = kind === 'lantern'
    ? '<path d="M9 5a3 3 0 0 1 6 0" fill="none" stroke="#3a2c1a" stroke-width="1.600"/><path d="M6.500 5.500h11l1.500 3H5z" fill="#3a2c1a"/><rect x="6" y="8.500" width="12" height="11" rx="2" fill="' + c + '" stroke="#3a2c1a" stroke-width="1.200"/><path d="M5 19.500h14v2.500H5z" fill="#3a2c1a"/>' + (hue ? '<g transform="translate(7.200 9.200) scale(.4)">' + glyph(hue, '#fff') + '</g>' : '<path d="M12 10.500c2 2.200 2.500 3.500 1.600 5.200-.8 1.300-2.500 1.300-3.200 0C9.500 14 10.500 12.700 12 10.500z" fill="#fff3c4"/>')
    : '<ellipse cx="12" cy="19.500" rx="9.500" ry="3.200" fill="#8b8894" stroke="#3a2c1a"/><ellipse cx="12.500" cy="15" rx="7.300" ry="2.900" fill="#a5a2ac" stroke="#3a2c1a"/><rect x="6" y="3" width="12" height="10.500" rx="4.500" fill="' + c + '" stroke="#3a2c1a" stroke-width="1.200"/>' + (hue ? '<g transform="translate(7.400 3.700) scale(.38)">' + glyph(hue, '#fff') + '</g>' : '');
  return svg(b, cls); };
var hueSign = function (id, cls) { return svg('<circle cx="12" cy="12" r="11" fill="' + HUE[id] + '" stroke="#3a2c1a"/><g transform="translate(5 5) scale(.58)">' + glyph(id, '#fff') + '</g>', cls); };
// k = look of a voice (0..4); yes = round lit disc, no = cube with a cross
var yes = function (k, cls) { return svg('<circle cx="12" cy="12" r="11" fill="#fff7dc"/><circle cx="12" cy="12" r="9.300" fill="' + KEEP[k][1] + '" stroke="#3a2c1a" stroke-width="1"/><g transform="translate(5.600 5.600) scale(.53)">' + glyph(KEEP[k][3], KEEP[k][2]) + '</g>', cls); };
var no = function (k, cls) { return svg('<path d="M3 6l3-3.500h15.500v15L18 21.500H3z" fill="#2c2119"/><path d="M3.800 6.500h14v14h-14z" fill="' + KEEP[k][1] + '"/><path d="M18 6.300l2.800-3v14L18 20z" fill="' + KEEP[k][1] + '" opacity=".6"/><path d="M6.800 9.500l8 8M14.800 9.500l-8 8" stroke="' + (k ? '#fff6e0' : '#6b3a1e') + '" stroke-width="2.800" stroke-linecap="round"/>', cls); };
var badge = function (k, cls) { return svg('<circle cx="12" cy="12" r="11" fill="' + KEEP[k][1] + '" stroke="#3a2c1a"/><g transform="translate(4.800 4.800) scale(.6)">' + glyph(KEEP[k][3], KEEP[k][2]) + '</g>', cls); };

var AN = { owl: 'owl ground', hart: 'deer ground', lantern: 'lantern', cairn: 'stone pile' };
function thing(c) { return c.near === 'beast' ? 'owl or deer ground' : AN[c.near] ? AN[c.near] : LAND[c.near] ? LAND[c.near][0] : 'anything ' + c.near; }
function clueText(id) { var c = P.CLUE[id], n = c.neg ? 'not ' : ''; if (c.on) return n + 'on ' + LAND[c.on[0]][0] + ' or ' + LAND[c.on[1]][0];
  return n + 'within ' + c.d + (c.d > 1 ? ' steps' : ' step') + ' of ' + (c.near === 'lantern' || c.near === 'cairn' ? 'a ' : '') + thing(c); }
function clueShort(id) { var c = P.CLUE[id]; if (c.on) return LAND[c.on[0]][0] + ' or ' + LAND[c.on[1]][0]; return c.d + (c.d > 1 ? ' steps: ' : ' step: ') + (c.near === 'beast' ? 'owl or deer' : c.near === 'owl' ? 'owl' : c.near === 'hart' ? 'deer' : HUE[c.near] ? c.near : thing(c)); }
function cluePic(id) { var c = P.CLUE[id], two = function (a, b) { return '<span class="cp2">' + a + b + '</span>'; }, p;
  if (c.on) p = two(land(c.on[0]), land(c.on[1])); else if (c.near === 'beast') p = two(beast('owl'), beast('hart')); else p = '<span class="cp1">' + (LAND[c.near] ? land(c.near) : BE[c.near] ? beast(c.near) : HUE[c.near] ? hueSign(c.near) : mark(c.near)) + '<b>' + c.d + '</b></span>';
  return '<span class="cp' + (c.neg ? ' neg' : '') + '">' + p + '</span>'; }
var BE = { owl: 1, hart: 1 };
function hexText(board, h) { var c = P.cells(board)[h], m = board.marks.filter(function (x) { return x.h === h; })[0], s = LAND[c.land][0]; s = s[0].toUpperCase() + s.slice(1); if (c.beast) s += ', ' + AN[c.beast]; if (m) s += ', ' + m.hue + ' ' + AN[m.kind]; return s; }
// the look of a voice: with two keepers each has two colours
function skin(seats, v) { return seats === 2 ? [0, 4, 1, 2][v] : v; }
window.WWSigns = { LAND: LAND, HUE: HUE, KEEP: KEEP, GLYPH: GLYPH, esc: esc, svg: svg, glyph: glyph, land: land, beast: beast, mark: mark, hueSign: hueSign, yes: yes, no: no, badge: badge, clueText: clueText, clueShort: clueShort, cluePic: cluePic, hexText: hexText, skin: skin, name: function (s) { return KEEP[s][0]; } };
})();

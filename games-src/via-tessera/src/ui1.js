// ui1: page state, icons, the map (SVG over the mosaic), the camera (pan, pinch, wheel, follow) and the dock (prompt, storehouse, hand).
var G = null;
var D = VTD;
var UI = { mode: 'vs', lvl: 'easy', hints: true, busy: false, fast: false, sel: null, selCol: null, selProv: null, view: null, mosaic: null, learn: false, AIDELAY: 650, trade: null };
var $ = function (s) { return document.querySelector(s); };
var SVGNS = 'http://www.w3.org/2000/svg';
function el(tag, attrs, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function icon(name, cls) { return '<svg viewBox="0 0 512 512" class="ic ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
function gIcon(g, extra) { return '<span class="g ' + g + (extra ? ' ' + extra : '') + '" title="' + D.GOOD_NAME[g] + '">' + icon(g) + '</span>'; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var GOOD_COL = { brick: '#a8451f', food: '#e0b040', tool: '#55636f', wine: '#6e2a5e', cloth: '#2765a5', salt: '#f4f1ea', fish: '#2b7d92' };
var PCOL = ['#c0301f', '#0f6b5f', '#2f4fa8', '#e3b016', '#3b3733', '#8d5a9b'], PDARK = ['#6e1509', '#053a33', '#152556', '#7a5a00', '#0d0b0a', '#3f1f4a'];
var PDOT = { house: [0, 0.2], cart: [0, -0.06], ship: [0.14, -0.08] };   // where the mark sits: every seat but the first has its own, so colour is never the only sign
var PMARK = ['', 'M0-46A46 46 0 1 1 0 46A46 46 0 1 1 0-46Z', 'M-70-22H70V22H-70Z', 'M-22-66H22V66H-22Z', 'M-20-64H20V-20H64V20H20V64H-20V20H-64V-20H-20Z', 'M0-72L62 42H-62Z'];   // dot, bar, post, plus, wedge (512 units)
// simple solid drawings for the things a player reads all the time (they replace the fine-lined ones, and look the same at every size)
var OWN_ICONS = {
  house: 'M256 44L476 226H432V462H80V226H36Z',
  cart: 'M34 118H478L430 300H82ZM166 296A82 82 0 1 1 166 460A82 82 0 1 1 166 296ZM346 296A82 82 0 1 1 346 460A82 82 0 1 1 346 296Z',
  ship: 'M36 330H476L412 456H112ZM244 48H276V338H244ZM290 78Q448 160 420 310H290ZM230 112V310H108Q132 190 230 112Z',
  brick: 'M146 110H366V240H146ZM40 270H246V400H40ZM266 270H472V400H266Z',
  tool: 'M92 76H352L436 150H352V208H284V452H214V208H92Z',
  cloth: 'M176 60Q256 124 336 60L456 126L416 236L364 214V452H148V214L96 236L56 126Z',
  fish: 'M40 256Q150 130 290 178Q330 192 366 232L472 150Q440 256 472 362L366 280Q330 320 290 334Q150 382 40 256ZM138 222A18 18 0 1 0 138 258A18 18 0 1 0 138 222Z',
  salt: 'M176 44H336L306 112H206ZM204 134H308Q438 226 438 350Q438 472 256 472Q74 472 74 350Q74 226 204 134Z',
  coins: 'M256 36A220 220 0 1 1 256 476A220 220 0 1 1 256 36ZM256 86A170 170 0 1 0 256 426A170 170 0 1 0 256 86ZM256 122A134 134 0 1 1 256 390A134 134 0 1 1 256 122Z',
  rose: 'M256 96A84 84 0 0 1 404 156A84 84 0 0 1 392 312A84 84 0 0 1 256 408A84 84 0 0 1 120 312A84 84 0 0 1 108 156A84 84 0 0 1 256 96ZM256 200A56 56 0 1 0 256 312A56 56 0 1 0 256 200Z',
  shield: 'M256 36L444 96V250Q440 400 256 480Q72 400 68 250V96ZM256 190A66 66 0 1 0 256 322A66 66 0 1 0 256 190Z',
  cards: 'M60 110H300V470H60ZM330 150L400 170L320 460V110ZM420 176L470 190L400 440Z' };
OWN_ICONS.meeple = OWN_ICONS.cart;
function me() { return 0; }
function isHuman(pi) { return UI.mode === 'hot' || pi === 0; }
function cardActIcon(c) { return c.act === 'spec' ? c.spec : D.ACTS[c.act].icon; }
function godIcon(id) { for (var i = 0; i < D.ALLGODS.length; i++) if (D.ALLGODS[i].id === id) return D.ALLGODS[i].icon; return 'laurel'; }
function godName(id) { for (var i = 0; i < D.ALLGODS.length; i++) if (D.ALLGODS[i].id === id) return D.ALLGODS[i].n; return id; }

function installIcons() {
  for (var o in OWN_ICONS) VT_ICONS[o] = OWN_ICONS[o];
  var defs = $('#icondefs'), h = '';
  for (var k in VT_ICONS) h += '<symbol id="i-' + k + '" viewBox="0 0 512 512"><path d="' + VT_ICONS[k] + '"/></symbol>';
  defs.innerHTML = h;
}

// ---------- card faces ----------
function cardHTML(id, cls, extra) {
  var c = D.CARDS[id], kind = c.act === 'spec' ? c.spec : c.deck ? 'mkt' : 'own';
  return '<button type="button" class="cd ' + (cls || '') + '" data-card="' + id + '" ' + (extra || '') + ' aria-label="' + esc(c.n + ': ' + cardWhat(c) + '. Scores for ' + godName(c.god)) + '">' +
    '<span class="nm top ' + kind + '">' + esc(c.n) + '</span>' + (c.acts ? '<span class="two">' + icon(D.ACTS[c.acts[0]].icon, 'art') + icon(D.ACTS[c.acts[1]].icon, 'art') + '</span>' : icon(cardActIcon(c), 'art')) + '<span class="does">' + (c.acts ? D.ACTS[c.acts[0]].w + ' / ' + D.ACTS[c.acts[1]].w : D.ACTS[c.act].w) + '</span>' + (c.gods ? '<span class="gods">' : '') + (c.gods || [c.god]).map(function (g) { return '<span class="god" title="' + godName(g) + '">' + icon(godIcon(g)) + '</span>'; }).join('') + (c.gods ? '</span>' : '') + '</button>';
}
function cardWhat(c) {
  if (c.act === 'spec') return 'Your ' + D.GOOD_NAME[c.spec] + ' cities make ' + D.GOOD_NAME[c.spec];
  if (c.acts) return dualWhat(c);
  if (c.act === 'dipl' && lone() && G.lone.mode !== 'third') return 'Use one of Nemo’s open cards';
  if (c.pm) return 'A region produces, 2 bonus goods, or taxes';
  if (c.act === 'merc') return 'Take ' + (c.coins || 3) + ' coins, then trade';
  return D.ACTS[c.act].what;
}

// ---------- the map ----------
// Everything on the board has a fixed place and size in map units, like a printed board: zooming moves the camera, never the pieces.
var CITY_R = 21, CAP_R = 29, PC = 43;   // city plate, capital plate, wooden piece
function isCap(c) { return !c.L && !c.fort && !c.sq && !c.gate && c.site == null && !c.harbour; }   // a start town
var L = {};     // svg layers
var GEO = {};   // route geometry: rid -> {A, B, cx, cy, mx, my}; (mx, my) is the stop where a cart or ship stands
var PPOS = {};  // region plaques (centre), placed by hand clear of every city, name and house plot (tools/label-check.js)
var PLAQUE = { caledra: [108, 156], aurenia: [210, 296], iberra: [125, 338], silvana: [452, 79], latria: [349, 320], numara: [351, 489], carpia: [697, 121], thessia: [692, 329], syrtica: [628, 460], anatra: [894, 229], levantia: [890, 358], nilora: [738, 474] };
var LPOS = {};  // city names (centre)
function plaqueW(pv) { return 38 + pv.n.length * 9; }
function hitArea(a, b) { var w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h : 0; }
function boxAt(x, y, w, h) { return [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; }
function seats() { return G ? G.pl.length : 2; }   // with Nemo one more than the players
function many() { return seats() > 2; }
// piles at a city, carts above ships. Two players: yours left, the rival's right. More: smaller pieces in columns, the fifth seat below
function capSpot(pi, t) {
  if (!many()) return { x: pi ? 53 : -53, y: t === 'L' ? -19 : 23 };
  if (pi === 5) return { x: t === 'L' ? -19 : 19, y: -52 };
  return pi === 4 ? { x: t === 'L' ? -19 : 19, y: 50 } : { x: [-47, 47, -81, 81][pi], y: t === 'L' ? -17 : 19 };
}
var PLOT = [[-31, -17], [31, -17], [0, -31], [-37, 10], [37, 10], [0, -57]];   // 3 to 6 players: every seat has its own plot around the plate
function plot(pi) { return many() ? { x: PLOT[pi][0], y: PLOT[pi][1], s: 30 } : { x: pi ? 21 : -21, y: -28, s: 41 }; }
// where stops and names go so that nothing covers anything else (greedy, a few passes; same result every time)
function layoutBoard() {
  var key = D.map + (many() ? seats() : 2); if (GEO.done === key) return;
  GEO = {}; PPOS = {}; LPOS = {};
  var solid = [];
  if (D.M.TRACK) solid.push([0, 462, 980, 600]);
  if (D.M.SEAS) { solid.push([0, 456, 464, 600]); D.CITIES.forEach(function (c) { if (c.water) { GEO[c.id] = { mx: c.x, my: c.y }; solid.push(boxAt(c.x, c.y, seats() < 3 ? 86 : 104, seats() < 4 ? 46 : 74)); var q = SEANAME[c.id]; LPOS[c.id] = { x: q[0], y: q[1], b: boxAt(q[0], q[1], c.n.length * 8 + 4, 20) }; solid.push(LPOS[c.id].b); } }); }
  D.CITIES.forEach(function (c) {
    if (c.site != null || c.harbour || isPort(c)) return; if (c.gate) { solid.push(boxAt(c.x, c.y, 40, 40)); return; }
    if (isCap(c)) { solid.push(boxAt(c.x, c.y, 60, 60)); if (!many()) [0, 1].forEach(function (pi) { solid.push(boxAt(c.x + capSpot(pi, 'L').x, c.y + 3, 46, 94)); }); else { solid.push(boxAt(c.x, c.y, seats() > 3 ? 200 : 180, 76)); if (seats() > 4) solid.push(boxAt(c.x, c.y + 50, 78, 36)); } return; }
    if (c.sq) { solid.push(boxAt(c.x, c.y, 110, 76)); return; }
    if (c.fort) { solid.push(boxAt(c.x, c.y - 2, 44, 50)); return; }
    solid.push(boxAt(c.x, c.y, 44, 44), many() ? boxAt(c.x, c.y - 12, seats() > 3 ? 112 : 96, 68) : boxAt(c.x, c.y - 28, 80, 36));   // plate, house plots
  });
  if (D.M.legend) { var lg0 = D.M.legend, lr = Math.ceil(D.PROVS.length / lg0[2]); solid.push([lg0[0] - 62, lg0[1] - 20, lg0[0] + (lg0[2] - 1) * lg0[3] + 62, lg0[1] + (lr - 1) * lg0[4] + 20]); }   // the signs stand in a corner of the board
  var stops = {}, box = !!D.M.np, SP = box ? 44 : 40, SW = box ? 150 : 40;   // the maps of the boxes are denser: stops may slide further to keep apart
  function stopCost(rid, x, y) {
    var s = 0, b = boxAt(x, y, PC, PC);
    if (x < 26 || y < 28 || x > VTART.W - 26 || y > VTART.H - 26) s += 4000;
    solid.forEach(function (o, i) { s += hitArea(b, o) * 1.5; });
    D.CITIES.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (d < 42) s += (42 - d) * (box ? 150 : 40); });
    for (var k in stops) if (k !== rid) { var dd = Math.hypot(stops[k].x - x, stops[k].y - y); if (dd < SP) s += (SP - dd) * SW; }
    return s;
  }
  for (var pass = 0; pass < (box ? 9 : 4); pass++) D.ROUTES.forEach(function (r) {
    var A = VT.CITY[r.a], B = VT.CITY[r.b], dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, best = null;
    var twin = D.ROUTES.filter(function (q) { return q !== r && ((q.a === r.a && q.b === r.b) || (q.a === r.b && q.b === r.a)); })[0], tw = twin && stops[twin.id];   // a road and a sea lane between the same cities bow apart
    (box ? [0.5, 0.44, 0.56, 0.37, 0.63, 0.3, 0.7] : [0.5, 0.44, 0.56]).forEach(function (t) { for (var o = -72; o <= 72; o += 6) {
      var x = A.x + dx * t - dy / len * o, y = A.y + dy * t + dx / len * o, side = twin ? (r.a < r.b ? o : -o) : 0, c = stopCost(r.id, x, y) + Math.abs(o) * 9 + o * o * 0.25 + Math.abs(t - 0.5) * 400 + (tw && Math.abs(side - tw.side) < 36 ? 5000 : 0);
      if (!best || c < best.c) best = { c: c, x: x, y: y, side: side };
    } });
    stops[r.id] = best;
    GEO[r.id] = { A: A, B: B, cx: 2 * best.x - (A.x + B.x) / 2, cy: 2 * best.y - (A.y + B.y) / 2, mx: best.x, my: best.y };
  });
  var stopBoxes = Object.keys(stops).map(function (k) { return boxAt(stops[k].x, stops[k].y, PC, PC); }), taken = solid.slice();
  function place(cands, w, h, own) {
    var best = null;
    cands.forEach(function (p) {
      var b = boxAt(p[0], p[1], w, h), s = p[2] || 0;
      if (b[0] < 12 || b[1] < 20 || b[2] > VTART.W - 8 || b[3] > VTART.H - 16) s += 1e6;
      taken.forEach(function (o) { s += hitArea(b, o) * 15; }); stopBoxes.forEach(function (o) { s += hitArea(b, o) * 0.04; });
      if (box && own) { var od = Math.hypot((own.x - p[0]) / 1.6, own.y - p[1]); D.CITIES.forEach(function (c) { if (c !== own && Math.hypot((c.x - p[0]) / 1.6, c.y - p[1]) < od + 6) s += 1500; }); }   // a name nearer to another town would name that one
      if (!best || s < best.s) best = { s: s, x: p[0], y: p[1], b: b };
    });
    taken.push(best.b); return best;
  }
  D.CITIES.forEach(function (c) {
    if (c.water) return;
    if (c.fort || c.gate || c.harbour || c.site != null || c.field) { LPOS[c.id] = { x: c.x, y: c.y }; return; }   // a fort is its own sign
    var cap = isCap(c), w = c.n.length * 9 + 4, r = cap ? CAP_R : CITY_R;
    LPOS[c.id] = place([[c.x, c.y + r + 12], [c.x + r + w / 2 + 4, c.y + 8, 30], [c.x - r - w / 2 - 4, c.y + 8, 30], [c.x + w / 2, c.y + r + 12, 30], [c.x - w / 2, c.y + r + 12, 30], [c.x + w / 2 + r - 6, c.y + r + 2, 40], [c.x - w / 2 - r + 6, c.y + r + 2, 40], [c.x, c.y - 53, 900]].concat(cap && many() ? [[c.x, c.y - r - 13, 12], [c.x, c.y + r + 19, 2], [c.x, c.y + r + 52, 10]] : []), w, 21, c);
    if (cap && many()) taken.push(boxAt(LPOS[c.id].x, LPOS[c.id].y, w + 40, 21));   // air around the capital's name
  });
  if (D.map === 'large' && !many()) D.PROVS.forEach(function (pv) { PPOS[pv.id] = { x: PLAQUE[pv.id][0], y: PLAQUE[pv.id][1] }; });
  else if (D.M.legend) D.PROVS.forEach(function (pv, i) { var q = D.M.legend; PPOS[pv.id] = { x: q[0] + i % q[2] * q[3], y: q[1] + Math.floor(i / q[2]) * q[4] }; });
  else D.PROVS.forEach(function (pv) {   // the nearest free place to the middle of its cities, stops kept clear
    var cs = D.CITIES.filter(function (c) { return c.p === pv.id; }), mx = 0, my = 0, w = plaqueW(pv), best = null;
    cs.forEach(function (c) { mx += c.x / cs.length; my += c.y / cs.length; });
    var hand = D.map === 'large' && PLAQUE[pv.id], R = hand ? 95 : 170; if (hand) { mx = hand[0]; my = hand[1]; }   // the large map: near its hand-made place
    for (var dx = -R; dx <= R; dx += 5) for (var dy = -R; dy <= R; dy += 5) {
      var x = mx + dx, y = my + dy, b = boxAt(x, y, w + 6, 38), s = Math.hypot(dx, dy) * 3, near = null;
      if (b[0] < 14 || b[1] < 14 || b[2] > VTART.W - 14 || b[3] > VTART.H - 14) continue;
      taken.forEach(function (o) { s += hitArea(b, o) * (hand ? 24 : 8); }); stopBoxes.forEach(function (o) { s += hitArea(b, o) * (hand ? 4 : 2); });
      D.CITIES.forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (!near || d < near.d) near = { d: d, p: c.p }; });
      if (!hand && near.p !== pv.id) s += 220;   // the nearest city should be one of its own
      if (!best || s < best.s) best = { s: s, x: x, y: y, b: b };
    }
    taken.push(best.b); PPOS[pv.id] = { x: best.x, y: best.y };
  });
  GEO.done = key;
}
function mosaic(id) {   // one picture per map; the title shows the map you picked, whatever game lies on the table
  var was = D.map; id = id || was; UI.mosaic = UI.mosaic || {};
  if (!UI.mosaic[id]) { D.useMap(id); UI.mosaic[id] = VTART.mosaic(D, 2); D.useMap(was); }
  return UI.mosaic[id];
}
function buildMap() {
  var svg = $('#map'); svg.innerHTML = '';
  layoutBoard();
  var img = mosaic();
  if (img) el('image', { href: img, x: 0, y: 0, width: VTART.W, height: VTART.H, preserveAspectRatio: 'none' }, svg);
  else el('rect', { x: 0, y: 0, width: VTART.W, height: VTART.H, fill: '#a9c9d6' }, svg);
  document.body.classList.toggle('hastrack', !!(D.M.TRACK || D.M.SEAS));
  ['strip', 'routes', 'cities', 'provs', 'cols', 'slots', 'lbl', 'over'].forEach(function (k) { L[k] = el('g', { 'class': 'ly-' + k }, svg); });
  L.lbl.id = 'lbl'; if (D.M.SEAS) openLines();
  D.ROUTES.forEach(function (r) { var g = GEO[r.id], d = 'M' + g.A.x + ' ' + g.A.y + 'Q' + g.cx + ' ' + g.cy + ' ' + g.B.x + ' ' + g.B.y; if (r.t === 'land') el('path', { 'class': 'rtbed', d: d }, L.routes); el('path', { 'class': 'rt ' + r.t + (r.pass ? ' pass' : '') + (r.t === 'sea' && (D.M.rivers || r.rv) ? ' river' : ''), d: d }, L.routes); });
  D.CITIES.forEach(function (c) { var t = el('text', { 'class': 'lab' + (c.water ? ' sealab' : isCap(c) ? ' cap' : ''), x: LPOS[c.id].x, y: LPOS[c.id].y + 5 }, L.lbl); t.textContent = c.field || c.fort || c.gate || c.harbour || c.site != null ? '' : c.n; });
  renderMap();
}
function provPos(pv) { return PPOS[pv.id]; }
// the direction with most room around a stop for n ships side by side
function shareDir(rid, n) {
  var k = rid + '*' + n; GEO.dir = GEO.dir || {}; if (GEO.dir[k]) return GEO.dir[k];
  var g = GEO[rid], near = [], best = null;
  D.CITIES.forEach(function (c) { near.push([c.x, c.y]); if (isCap(c)) G.pl.forEach(function (p, i) { ['L', 'S'].forEach(function (t) { var s = capSpot(i, t); near.push([c.x + s.x, c.y + s.y]); }); }); });
  D.ROUTES.forEach(function (r) { if (r.id !== rid) near.push([GEO[r.id].mx, GEO[r.id].my]); });
  for (var a = 0; a < 6; a++) { var v = [Math.cos(a * Math.PI / 6), Math.sin(a * Math.PI / 6)], m = 1e9; [-1, 1].forEach(function (e) { var x = g.mx + v[0] * e * 13.5 * (n - 1), y = g.my + v[1] * e * 13.5 * (n - 1); near.forEach(function (q) { m = Math.min(m, Math.hypot(q[0] - x, q[1] - y)); }); }); if (!best || m > best.m + 0.5) best = { m: m, v: v }; }
  return GEO.dir[k] = best.v;
}
// a stop somebody's ships already share is offered beside them
function slotPos(rid) {
  var g = GEO[rid], n = 0; if (!D.M.share || VT.ROUTE[rid].t !== 'sea') return g;
  G.pl.forEach(function (p) { if (p.cols.some(function (c) { return c.at && c.at.r === rid; })) n++; });
  if (!n) return g;
  var v = shareDir(rid, n + 1), best = null, d = 13.5 * (n - 1) + 38;
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var x = g.mx + (e[0] * v[0] - e[1] * v[1]) * (e[0] ? d : 38), y = g.my + (e[0] * v[1] + e[1] * v[0]) * (e[0] ? d : 38), m = Math.min(x - 24, y - 24, VTART.W - 24 - x, VTART.H - 24 - y, 60); D.CITIES.forEach(function (c) { m = Math.min(m, Math.hypot(c.x - x, c.y - y)); }); D.ROUTES.forEach(function (r) { if (r.id !== rid) m = Math.min(m, Math.hypot(GEO[r.id].mx - x, GEO[r.id].my - y)); }); if (!best || m > best.m) best = { m: m, mx: x, my: y }; });
  return best;
}
// ships of several players on one lane (maps where they may share) stand side by side along it
function colPos(col, pi) {
  if (col.at.r != null) {
    var g = GEO[col.at.r], x = g.mx, y = g.my;
    if (D.M.share && col.t === 'S') {
      var on = []; G.pl.forEach(function (p, i) { if (p.cols.some(function (c) { return c.at && c.at.r === col.at.r; })) on.push(i); });
      if (on.length > 1) { var o = (on.indexOf(pi) - (on.length - 1) / 2) * 27, v = shareDir(col.at.r, on.length); x += v[0] * o; y += v[1] * o; }
    }
    return { x: x, y: y };
  }
  if (col.at.tr != null) return trackPos(col.at.tr, pi); if (D.M.SEAS) return openPos(col, pi);
  if (col.at.w) return { x: D.M.wait[0] + (pi % 3 - 1) * 36, y: D.M.wait[1] + Math.floor(pi / 3) * 36 };   // ships that wait for a harbour house
  if (col.at.q) { var sq = VT.CITY[col.at.q]; return { x: sq.x + [-40, 40, -40, 40, 0, 0][pi], y: sq.y + [-17, -17, 19, 19, 38, -38][pi] }; }
  var c = VT.CITY[col.at.c], s = capSpot(pi, col.t); return { x: c.x + s.x, y: c.y + s.y };
}
// one good token, the same drawing on cities, plaques, prices, the tray and the help
function goodSVG(g, x, y, s, parent) {
  var coin = g === 'coins', a = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, parent);
  if (coin) el('circle', { r: s / 2, fill: '#e2b44f', stroke: '#2b2018', 'stroke-width': 1.5 }, a); else el('rect', { x: -s / 2, y: -s / 2, width: s, height: s, rx: s * 0.18, fill: GOOD_COL[g], stroke: '#2b2018', 'stroke-width': 1.5 }, a);
  var pic = !coin && window.gxExp && window.gxExp('good-' + g); if (pic) el('image', { href: pic, x: -s / 2, y: -s / 2, width: s, height: s }, a); else
  if (!coin) el('use', { href: '#i-' + g, x: -s * 0.38, y: -s * 0.38, width: s * 0.76, height: s * 0.76, fill: g === 'food' || g === 'salt' ? '#2b2018' : '#fff' }, a);
  return a;
}
// one wooden piece: house, cart or ship. Every seat after the first carries its own mark (PMARK), so colour is never the only sign
function pieceSVG(kind, pi, x, y, s, parent) {
  var a = el('g', { 'class': 'pc', transform: 'translate(' + x + ' ' + y + ')' }, parent), o = { href: '#i-' + kind, x: -s / 2, y: -s / 2, width: s, height: s };
  el('ellipse', { cx: 1, cy: s * 0.45, rx: s * 0.46, ry: s * 0.13, fill: 'rgba(30,20,10,.35)' }, a);
  el('use', Object.assign({}, o, { y: -s / 2 + 3, fill: PDARK[pi], stroke: PDARK[pi], 'stroke-width': 30 }), a);
  el('use', Object.assign({}, o, { fill: PCOL[pi], stroke: '#fff8ec', 'stroke-width': 16 }), a);
  if (pi) el('path', { d: PMARK[pi], transform: 'translate(' + PDOT[kind][0] * s + ' ' + PDOT[kind][1] * s + ') scale(' + s / 512 + ')', fill: pi === 3 ? '#2b2018' : '#fff' }, a);
  return a;
}
// a fort: a square tower with the marker that still lies on it
function fortSVG(c, g) {
  el('rect', { 'class': 'ring', x: -25, y: -25, width: 50, height: 50, rx: 6 }, g);
  el('rect', { x: -19, y: -20, width: 38, height: 41, rx: 3, fill: '#4d4338', stroke: '#fff8ec', 'stroke-width': 1.5 }, g);
  el('path', { d: 'M-22 -14v-11h9v5h8v-5h10v5h8v-5h9v11z', fill: '#4d4338', stroke: '#fff8ec', 'stroke-width': 1.5 }, g);
  if (G.fort && G.fort[c.id]) goodSVG(G.fort[c.id], 0, 3, 25, g); else el('path', { d: 'M-7 20v-13a7 7 0 0 1 14 0v13z', fill: '#d9c9a8' }, g);
  el('circle', { 'class': 'hit', r: 25 }, g);
}
// a special square: a gold ring with its 7 points; ships stand around it
function squareSVG(c, g) {
  el('circle', { 'class': 'ring', r: 25 }, g); el('circle', { r: 21, fill: c.sq === 'gold' ? '#8c2f1c' : '#1f6f86', stroke: '#e2b44f', 'stroke-width': 4 }, g);
  el('text', { y: 1, 'class': 'num lt' }, g).textContent = D.SQUARE_VP; el('circle', { 'class': 'hit', r: 25 }, g);
}
function renderMap() {
  if (!G || !L.cities) return;
  var tg = targets();
  // regions: a plaque with the good it makes when ruled; coins once it has produced
  L.strip.innerHTML = ''; L.provs.innerHTML = ''; trackSVG(tg); openStrip(tg); volcanoOnMap();
  var me = VT.sideToAct(G);
  D.PROVS.forEach(function (pv, pn) {
    var mine = tg.prov[pv.id] ? D.CITIES.filter(function (c) { return c.p === pv.id && G.city[c.id] && G.city[c.id].h.indexOf(me) >= 0; }).length : 0;
    var p = provPos(pv), st = G.prov[pv.id], w = plaqueW(pv), g = el('g', { 'class': 'prov' + (tg.prov[pv.id] ? ' glow' : '') + (mine ? ' mine' : '') + (UI.selProv === pv.id ? ' sel' : '') + (st.up ? '' : ' flipped'), 'data-p': pv.id, transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')' }, L.provs);
    el('rect', { 'class': 'mkring', x: -w / 2 - 4, y: -20, width: w + 8, height: 40, rx: 11 }, g);
    el('rect', { 'class': 'mk', x: -w / 2, y: -16, width: w, height: 32, rx: 8 }, g);
    if (!mine && UI.selProv !== pv.id) g.lastChild.style.fill = VTART.tint(D, pn);   // the sign has the colour of its land
    if (G.mk) { goodSVG('fish', -w / 2 + 16, 0, 25, g); if (st.f !== 1) { el('circle', { cx: -w / 2 + 5, cy: -11, r: 10, fill: st.f ? '#2b2018' : '#8a7a66', stroke: '#fff8ec', 'stroke-width': 1.5 }, g); el('text', { x: -w / 2 + 5, y: -10.5, 'class': 'num lt' }, g).textContent = st.f; } }
    else if (st.ash || VT.stage(G, pv.id) > 3) { if (st.up) volcanoSVG(-w / 2 + 16, 2, 26, 2, g); else if (VT.stage(G, pv.id) > 3) volcanoSVG(-w / 2 + 16, 2, 26, 4, g); else goodSVG('coins', -w / 2 + 16, 0, 25, g); }
    else if (st.up && !st.g) { el('circle', { cx: -w / 2 + 16, r: 12.5, fill: '#fff8ec', stroke: '#2b2018', 'stroke-width': 1.5 }, g); el('text', { x: -w / 2 + 16, y: 1, 'class': 'num' }, g).textContent = '?'; }
    else goodSVG(st.up ? st.g : 'coins', -w / 2 + 16, 0, 25, g);
    if (D.M.flood && D.M.flood[G.flood] === pv.id) { el('circle', { cx: w / 2, cy: -14, r: 14, fill: '#4f9cc0', stroke: '#fff8ec', 'stroke-width': 1.5 }, g); goodSVG('food', w / 2, -14, 17, g); }
    if (!st.up && !G.mk && VT.stage(G, pv.id) < 4) el('text', { x: -w / 2 + 16, y: 1, 'class': 'num' }, g).textContent = '+' + VT.coinsOf(G, pv.id);
    stageBadge(pv.id, w, g);
    el('text', { 'class': 'pl', x: 14, y: 1 }, g).textContent = pv.n;
    if (mine) { pieceSVG('house', me, w / 2 + 2, -16, 30, g); el('text', { x: w / 2 + 2, y: -14, 'class': 'num lt' }, g).textContent = mine; }
    el('rect', { 'class': 'hit', x: -w / 2 - 4, y: -23, width: w + 8, height: 46 }, g);
  });
  // stops on the lines (where the picked cart or ship can go)
  L.slots.innerHTML = '';
  for (var rid in tg.slot) {
    var gg = slotPos(rid), s = el('g', { 'class': 'slotg', 'data-r': rid }, L.slots), canB = tg.slotB && tg.slotB[rid];
    el('circle', { 'class': 'slot glow' + (canB ? ' canb' : ''), cx: gg.mx, cy: gg.my, r: 16 }, s);
    if (canB) el('path', { 'class': 'plus', d: 'M' + (gg.mx - 8) + ' ' + gg.my + 'h16M' + gg.mx + ' ' + (gg.my - 8) + 'v16' }, s);
    else el('text', { 'class': 'num', x: gg.mx, y: gg.my + 1 }, s).textContent = tg.slot[rid];
    el('circle', { 'class': 'slothit glow', cx: gg.mx, cy: gg.my, r: 21, 'data-r': rid }, s);
  }
  // cities: a stone plate with the good it makes; houses stand on it
  L.cities.innerHTML = '';
  var priced = [];
  D.CITIES.forEach(function (c) {
    var cap = isCap(c), st = G.city[c.id], g = el('g', { 'class': 'city' + (tg.city[c.id] ? ' glow' : '') + (D.M.legend && UI.selProv && UI.selProv === c.p ? ' insel' : ''), 'data-c': c.id, transform: 'translate(' + c.x + ' ' + c.y + ')' }, L.cities);
    if (c.harbour) return;
    if (isPort(c)) { if (c.field) el('rect', { 'class': 'ring', x: -54, y: -59, width: 108, height: 118, rx: 6 }, g); else { el('ellipse', { 'class': 'ring', rx: seats() < 3 ? 40 : 52, ry: seats() < 4 ? 24 : 38 }, g); el('ellipse', { rx: 9, ry: 6, fill: '#eaf6fa', stroke: '#2f6f92', 'stroke-width': 2 }, g); } el('circle', { 'class': 'hit', r: 25 }, g); return; }
    if (c.gate) { el('rect', { x: -15, y: -15, width: 30, height: 30, rx: 4, fill: '#8d7a66', stroke: '#2b2018', 'stroke-width': 1.5 }, g); el('path', { d: 'M-8 15v-13a8 8 0 0 1 16 0v13z', fill: '#2b2018' }, g); return; }
    if (c.fort) { fortSVG(c, g); return; }
    if (c.sq) { squareSVG(c, g); return; }
    el('circle', { 'class': 'ring', r: (cap ? CAP_R : CITY_R) + 4 }, g);
    el('circle', { r: cap ? CAP_R : CITY_R, cy: 2.5, fill: '#6b5236' }, g);
    el('circle', { 'class': 'disc', r: cap ? CAP_R : CITY_R }, g);
    if (cap) el('use', { href: c.sail ? '#i-ship' : '#i-gate', x: -19, y: -20, width: 38, height: 38, fill: '#3b2416' }, g); else goodSVG(st.g, 0, 0, 27, g);
    if (st) st.h.forEach(function (pi) { var q = plot(pi), h = pieceSVG('house', pi, q.x, q.y, q.s, g); h.classList.add('house'); h.setAttribute('data-own', pi); });
    el('circle', { 'class': 'hit', r: 25 }, g);
    if (tg.city[c.id] && tg.city[c.id].cost) costBadge(g, tg.city[c.id].cost, c, priced);
  });
  fitLabels();
  // carts and ships: one piece per spot; a pile in a city shows its number
  L.cols.innerHTML = '';
  G.pl.forEach(function (p, pi) {
    var piles = {};
    p.cols.forEach(function (col, k) { if (!col.at) return; var key = col.at.r != null ? 'r' + col.at.r : (col.at.tr != null ? 't' + col.at.tr : col.at.s ? 's' + col.at.s : col.at.b ? 'b' + col.at.b : col.at.c || col.at.q || 'wait') + col.t; (piles[key] = piles[key] || []).push(k); });
    Object.keys(piles).forEach(function (key) {
      var ks = piles[key], sel = pi === VT.sideToAct(G) && ks.indexOf(UI.selCol) >= 0, k = sel ? UI.selCol : ks[0], col = p.cols[k], at = colPos(col, pi), isT = ks.some(function (q) { return tg.col[pi + ':' + q]; });
      var g = el('g', { 'data-pk': pi + ':' + k, 'data-ks': ks.join(' '), 'data-t': col.t, 'class': 'col' + (isT ? ' glow' : '') + (sel ? ' sel' : ''), transform: 'translate(' + at.x + ' ' + at.y + ')' }, L.cols);
      if (col.at.c) g.setAttribute('data-cc', col.at.c);
      el('circle', { 'class': 'halo', r: 21 }, g);
      pieceSVG(col.t === 'L' ? 'cart' : 'ship', pi, 0, 0, col.at.b || (D.M.SEAS && col.at.w) ? 25 : (col.at.c && many()) || col.at.tr != null || col.at.s ? 32 : PC, g);
      if (ks.length > 1) { el('circle', { cx: 14, cy: -14, r: 11, fill: '#2b2018', stroke: '#fff8ec', 'stroke-width': 1.5 }, g); el('text', { x: 14, y: -13.5, 'class': 'num lt' }, g).textContent = ks.length; }
      el('circle', { 'class': isT ? 'colhit glow' : 'colhit', r: D.M.SEAS && !isT ? 9 : 21, 'data-k': isT ? k : null }, g); if (col.at.b && !isT) g.lastChild.style.pointerEvents = 'none';
      if (!isT) g.lastChild.removeAttribute('data-k');
    });
  });
}
// the full price of a house, over the city: coins and the goods it takes
function costBadge(g, cost, c, priced) {
  var gs = []; for (var k in cost.goods) for (var i = 0; i < cost.goods[k]; i++) gs.push(k);
  var w = 34 + gs.length * 25, avoid = priced.slice(), best = null;
  D.CITIES.forEach(function (o) { var l = LPOS[o.id]; if (l && l.b) avoid.push(l.b); avoid.push(boxAt(o.x, o.y, 2 * CITY_R, 2 * CITY_R)); });
  D.PROVS.forEach(function (pv) { avoid.push(boxAt(PPOS[pv.id].x, PPOS[pv.id].y, plaqueW(pv), 32)); });
  [[0, -58], [0, 42], [w / 2 + 30, 0], [-w / 2 - 30, 0], [w / 2, -58], [-w / 2, -58], [w / 2, 42], [-w / 2, 42], [0, -88], [0, 72]].forEach(function (d, n) {
    var x = Math.max(w / 2 + 6, Math.min(VTART.W - w / 2 - 6, c.x + d[0])), y = Math.max(22, Math.min(VTART.H - 22, c.y + d[1])), b = boxAt(x, y, w, 32);
    var score = n; avoid.forEach(function (o) { score += hitArea(b, o); }); if (!best || score < best.s) best = { s: score, x: x, y: y, b: b };
  });
  priced.push(best.b);
  var b = el('g', { 'class': 'cost', transform: 'translate(' + (best.x - c.x) + ' ' + (best.y - c.y) + ')' }, g);
  el('rect', { x: -w / 2, y: -16, width: w, height: 32, rx: 8 }, b);
  goodSVG('coins', -w / 2 + 17, 0, 24, b); el('text', { x: -w / 2 + 17, y: 1, 'class': 'num' }, b).textContent = cost.coins;
  gs.forEach(function (q, i) { goodSVG(q, -w / 2 + 43 + i * 25, 0, 22, b); });
}

// legal targets for the human seat right now (what glows)
function targets() {
  var t = { city: {}, slot: {}, col: {}, prov: {}, cards: {} };
  if (!G || G.phase !== 'play' || UI.busy) return t;
  var pi = VT.sideToAct(G); if (!isHuman(pi)) return t;
  var pd = G.pend, ms = VT.validMoves(G);
  if (!pd) { ms.forEach(function (m) { if (m.t === 'play') t.cards[m.i] = 1; }); return t; }
  if (pd.h === 'arch-move') {
    ms.forEach(function (m) { if (m.t === 'mv' || m.t === 'sail' || m.t === 'prize') t.col[pi + ':' + m.k] = 1; if (m.t === 'prize' && (m.k === UI.selCol || UI.selCol == null)) (t.prize = t.prize || {})[m.to] = 1; if (m.t === 'sail' && m.k === UI.selCol) (t.sail = t.sail || {})[m.to] = 1; });
    if (UI.selCol != null) { var r = VT.reach(G, pi, UI.selCol, VT.shipSteps(pd)); for (var rid in r) { t.slot[rid] = r[rid]; t.slotB = t.slotB || {}; t.slotB[rid] = canBuildFrom(G, pi, rid); } }
  } else if (pd.h === 'sail') {
    ms.forEach(function (m) { if (m.t !== 'sail') return; t.col[pi + ':' + m.k] = 1; if (m.k === UI.selCol) (t.sail = t.sail || {})[m.to] = 1; });
  } else if (pd.h === 'arch-build') {
    ms.forEach(function (m) { if (m.t === 'build') t.city[m.c] = { cost: VT.buildCost(G, pi, m.c) }; });
  } else if (pd.h === 'start') {
    ms.forEach(function (m) { t.city[m.c] = {}; });
  } else if (pd.h === 'pref') {
    ms.forEach(function (m) { if (m.t === 'prov') t.prov[m.p] = 1; });
  } else if (pd.h === 'colo' || pd.h === 'trib' || pd.h === 'crew') {
    ms.forEach(function (m) { if (m.t === 'fort' || m.t === 'place' && (pd.h !== 'trib' || D.M.SAIL || D.M.SEAS)) t.city[m.c] = t.city[m.c] || {}; });   // the Herald's new cart or ship is asked with buttons: no town glows that a tap does not answer
  }
  return t;
}

// would standing on this line let the player build (an unbuilt, affordable city at either end)?
function canBuildFrom(G, pi, rid) {
  var r = VT.ROUTE[rid], p = G.pl[pi];
  return (D.M.SEAS ? D.CITIES.filter(function (c) { return c.sea === rid; }).map(function (c) { return c.id; }) : [r.a, r.b]).some(function (cid) { var c = G.city[cid]; if (!c || c.h.indexOf(pi) >= 0 || p.houses.length >= D.HOUSES) return false; return VT.canPay(G, pi, VT.buildCost(G, pi, cid)); });
}
// ---------- camera ----------
function boardBox() { var b = $('#board'); return { w: b.clientWidth || 375, h: b.clientHeight || 400 }; }
function wideTable() { return innerWidth >= 900; }
function coverW() { var bb = boardBox(); return Math.min(VTART.W, VTART.H * bb.w / Math.max(1, bb.h)); }   // widest view with map in every corner
function containW() { var bb = boardBox(); return wideTable() ? Math.max(VTART.W, VTART.H * bb.w / Math.max(1, bb.h)) : coverW(); }
function homeW() { return wideTable() ? Math.min(containW(), Math.max(VTART.W, boardBox().w * 1.21)) : Math.min(coverW(), boardBox().w * 1.08); }   // phone: close enough that every piece is 32 px or more
function setView(v) {
  var bb = boardBox(), k, over = freeBox().bot + (wideTable() ? 0 : 60);
  v.w = Math.max(Math.min(260, coverW()), Math.min(containW(), v.w)); k = v.w / bb.w; v.h = bb.h * k;
  v.x = v.w >= VTART.W ? (VTART.W - v.w) / 2 : Math.max(0, Math.min(VTART.W - v.w, v.x));
  v.y = v.h >= VTART.H ? (VTART.H - v.h) / 2 : Math.max(-lowBy() * k, Math.min(VTART.H - v.h + over * k, v.y));   // the last row can be pulled clear of the zoom buttons and a two-row turn bar; on a phone the first row comes down towards the order
  UI.view = v;
  $('#map').setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1));
  $('#map').classList.toggle('far', k > 1.36);
  fitLabels();
}
// city names stay whole inside the board and clear of the zoom buttons
function fitLabels() {
  if (!L.lbl || !UI.view) return;
  var v = UI.view, b = $('#board').getBoundingClientRect(), z = document.querySelector('.zoom').getBoundingClientRect(), k = v.w / (b.width || 1);
  var zx0 = v.x + (z.left - b.left) * k, zy0 = v.y + (z.top - b.top) * k, zx1 = v.x + (z.right - b.left) * k, zy1 = v.y + (z.bottom - b.top) * k;
  function under(x, y, hw, hh) { return z.width && x + hw > zx0 && x - hw < zx1 && y + hh > zy0 && y - hh < zy1; }
  L.lbl.querySelectorAll('.lab').forEach(function (t, i) {
    var c = D.CITIES[i], p = LPOS[c.id], hw = t.getComputedTextLength() / 2 + 3, x = Math.max(v.x + hw, Math.min(v.x + v.w - hw, p.x));
    t.setAttribute('x', x);
    t.style.visibility = c.x < v.x || c.x > v.x + v.w || p.y - 12 < v.y || p.y + 12 > v.y + v.h || under(x, p.y, hw, 10) ? 'hidden' : '';
  });
  L.provs.querySelectorAll('.prov').forEach(function (g) {
    var id = g.getAttribute('data-p'), p = PPOS[id];
    // a sign near the edge slides in and stays whole; one that would slide over its neighbours (or lies outside the view) is not drawn; a region I can tap may slide further
    var gw = plaqueW(D.PROVS.filter(function (x) { return x.id === id; })[0]) / 2 + 4, q = { x: Math.max(v.x + gw, Math.min(v.x + v.w - gw, p.x)), y: Math.max(v.y + 20, Math.min(v.y + v.h - 20, p.y)) }, glow = g.classList.contains('glow'), off = Math.abs(q.x - p.x) > (glow ? 60 : 12) || Math.abs(q.y - p.y) > (glow ? 24 : 12);
    g.setAttribute('transform', 'translate(' + (off ? p : q).x.toFixed(1) + ' ' + (off ? p : q).y.toFixed(1) + ')');
    g.style.visibility = off || !glow && under(q.x, q.y, gw, 16) ? 'hidden' : '';
  });
}
// how much of the board the action bar covers when it needs two rows
function freeBox() {
  var bb = boardBox(), r = $('#board').getBoundingClientRect(), pw = $('.prow').getBoundingClientRect();
  return { w: bb.w, h: bb.h, top: 0, bot: pw.height ? Math.max(0, r.bottom - pw.top) : 0 };
}
// phone, something on the map to choose: the map may come down this far, so that the top row lies near the order
function lowBy() { return !wideTable() && !UI.busy && G && G.pend ? 60 : 0; }
function fitPoints(pts, pad) {
  if (!pts.length || (wideTable() && UI.view && UI.view.w >= homeW() - 1)) return;   // the whole table is in view: nothing to move
  var fb = freeBox(), hv = fb.h - fb.bot, v = UI.view, k0 = v.w / fb.w, m = pad == null ? 44 : pad, mt = m + lowBy();   // phone: things to tap lie low, near the order
  if (v.w <= homeW() * 1.12 && pts.every(function (p) { return p.x - m > v.x && p.x + m < v.x + v.w && p.y - mt > v.y && p.y + m < v.y + hv * k0; })) return;   // already in view: the camera stays still
  var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; }), x0 = Math.min.apply(null, xs) - m, x1 = Math.max.apply(null, xs) + m, y0 = Math.min.apply(null, ys) - mt, y1 = Math.max.apply(null, ys) + m;
  var w = Math.max(homeW(), Math.min(coverW(), homeW() * 1.1, Math.max(x1 - x0, (y1 - y0) * fb.w / hv))), k = w / fb.w;
  animView({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - hv * k / 2, w: w });
}
var camAnim = null;
function still() { return UI.fast || (window.GXS && GXS.on) || matchMedia('(prefers-reduced-motion: reduce)').matches; }
function animView(to) {
  var from = UI.view || { x: 0, y: 0, w: VTART.W };
  if (still()) { setView(to); return; }
  var t0 = performance.now(); cancelAnimationFrame(camAnim);
  (function step(t) { var k = Math.max(0, Math.min(1, (t - t0) / 600)), e = 1 - Math.pow(1 - k, 3);
    setView({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e });
    if (k < 1) camAnim = requestAnimationFrame(step); else if (typeof placeFinger === 'function') placeFinger(); })(t0);
}
function zoomBy(f, cx, cy) {
  var v = UI.view; if (!v) return; cx = cx == null ? v.x + v.w / 2 : cx; cy = cy == null ? v.y + v.h / 2 : cy;
  var w = Math.max(260, Math.min(containW(), v.w * f)), k = w / v.w;
  setView({ x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k, w: w });
}
// first view: the whole board on a big screen; on a phone, leaning over the capital (drag to look around)
function homeView() { var w = homeW(), bb = boardBox(), c = D.M.SAIL || D.M.SEAS ? { x: VTART.W / 2, y: VTART.H / 2 } : VT.CITY[D.CAPITAL]; animView({ x: c.x - w / 2, y: c.y - w * bb.h / bb.w / 2, w: w }); }
// follow: bring the glowing targets (and the picked piece) into view
function frameTargets() {
  var t = targets(), pts = [], pi = VT.sideToAct(G);
  for (var c in t.city) pts.push(VT.CITY[c]);
  for (var r in t.slot) pts.push({ x: GEO[r].mx, y: GEO[r].my });
  D.PROVS.forEach(function (pv) { if (t.prov[pv.id]) pts.push(provPos(pv)); });
  for (var k in t.col) { var a = k.split(':'), cc = G.pl[+a[0]].cols[+a[1]]; if (cc.at) pts.push(colPos(cc, +a[0])); }
  if (D.M.SEAS && UI.selCol != null && G.pl[pi].cols[UI.selCol].t === 'L') { openZoom(); return; }
  if (!pts.length) return;
  var fb = freeBox(), maxW = homeW(), maxH = maxW * (fb.h - fb.bot) / fb.w, hm = UI.hint, own = UI.selCol != null && pi >= 0 && G.pl[pi].cols[UI.selCol];
  var f = own && own.at ? colPos(own, pi) : hm && hm.t === 'prov' ? provPos({ id: hm.p }) : hm && hm.t === 'build' ? VT.CITY[hm.c] : { x: UI.view.x + UI.view.w / 2, y: UI.view.y + UI.view.h / 2 };
  pts = pts.sort(function (p, q) { return Math.hypot(p.x - f.x, p.y - f.y) - Math.hypot(q.x - f.x, q.y - f.y); }).filter(function (p) { return Math.abs(p.x - f.x) < maxW / 2 - 40 && Math.abs(p.y - f.y) < maxH / 2 - 40; }).concat(pts.slice(0, 1));   // too spread out: the ones around the piece in question
  fitPoints(pts);
}
function wireCamera() {
  var svg = $('#map'), pts = {}, start = null, moved = false;
  function toMap(cx, cy) { var r = svg.getBoundingClientRect(), v = UI.view; return { x: v.x + (cx - r.left) / r.width * v.w, y: v.y + (cy - r.top) / r.height * v.h }; }
  svg.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = false; start = { v: Object.assign({}, UI.view), pts: JSON.parse(JSON.stringify(pts)) }; });
  svg.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId] || !start) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts), r = svg.getBoundingClientRect(), v0 = start.v;
    if (ids.length === 1) {
      var s0 = start.pts[ids[0]]; if (!s0) return; var dx = e.clientX - s0.x, dy = e.clientY - s0.y;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (moved) setView({ x: v0.x - dx / r.width * v0.w, y: v0.y - dy / r.height * v0.h, w: v0.w });
    } else if (ids.length >= 2) {
      var a0 = start.pts[ids[0]], b0 = start.pts[ids[1]], a1 = pts[ids[0]], b1 = pts[ids[1]]; if (!a0 || !b0) return;
      var d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y), d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y); if (d1 < 10) return;
      moved = true; var w = v0.w * d0 / d1, mx = (a0.x + b0.x) / 2, my = (a0.y + b0.y) / 2;
      var fx = (mx - r.left) / r.width, fy = (my - r.top) / r.height, asp = r.height / r.width;
      setView({ x: v0.x + fx * v0.w - fx * w, y: v0.y + fy * v0.h - fy * w * asp, w: w });
    }
  });
  var up = function (e) { if (e.type === 'pointerup' && !moved && UI.sheet && UI.sheetX && Object.keys(pts).length === 1) closeSheet(); delete pts[e.pointerId]; start = Object.keys(pts).length ? { v: Object.assign({}, UI.view), pts: JSON.parse(JSON.stringify(pts)) } : null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', function (e) { if (moved) { moved = false; e.stopPropagation(); return; } onMapTap(e); }, true);
  svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = toMap(e.clientX, e.clientY); zoomBy(e.deltaY > 0 ? 1.15 : 1 / 1.15, p.x, p.y); }, { passive: false });
  $('#zin').addEventListener('click', function () { zoomBy(1 / 1.3); });
  $('#zout').addEventListener('click', function () { zoomBy(1.3); });
}

// ---------- the dock ----------
function pIcon(kind, pi) { return '<svg viewBox="0 0 512 512" class="pi p' + pi + '" aria-hidden="true"><use href="#i-' + kind + '"/>' + (pi ? '<path class="mark" transform="translate(' + (256 + PDOT[kind][0] * 512) + ' ' + (256 + PDOT[kind][1] * 512) + ')" d="' + PMARK[pi] + '"/>' : '') + '</svg>'; }
var COIN = '<span class="g coin">' + icon('coins') + '</span>';
function renderRace() {
  if (!G) return;
  var h = '', cur = G.phase === 'play' ? VT.sideToAct(G) : -1;
  G.pl.forEach(function (p, i) {
    var turn = cur === i;
    h += '<button type="button" class="strip pl' + i + (turn ? ' turn' : '') + '" data-pl="' + i + '" aria-label="' + esc(p.name) + ': ' + VT.score(G, i).total + ' points. Open details">' + pIcon('house', i) + '<span class="nm">' + esc(p.name) + (teamed() && !lone() ? '<small> team ' + teamTotal(i) + '</small>' : '') + '</span><b class="sc" data-engine-score="' + i + '">' + VT.score(G, i).total + '</b>' +
      '<span class="cnt"><span title="Coins">' + COIN + p.coins + '</span>' + (G.mk ? '<span title="Fish">' + icon('fish') + p.fish + '</span>' : '') + '<span title="Houses built">' + icon('house') + p.houses.length + '</span><span title="Carts and ships on the map">' + icon('cart') + VT.onBoard(p) + '</span><span title="Cards in hand">' + icon('cards') + p.hand.length + '</span></span>' +
      (UI.recaps && UI.recaps[i] ? '<span class="rc">' + esc(UI.recaps[i]) + '</span>' : '') + '</button>';
  });
  $('#race').innerHTML = h; $('#race').style.setProperty('--np', seats()); document.body.classList.toggle('many', many()); document.body.classList.toggle('five', seats() > 4); renderPts();
  var mleft = G.deck.length + G.disp.filter(function (x) { return x != null; }).length;
  $('#mktn').textContent = mleft; $('#mktb').setAttribute('aria-label', 'Market: ' + mleft + ' cards left, the game ends at 0'); $('#mktb').classList.toggle('low', mleft <= 3);
}
// the storehouse tray: one pile per kind with its number; tap a pile to hear what it is
function renderStore() {
  var pi = UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0, p = G.pl[pi], used = VT.used(p);
  function pile(tok, n, tip) { return '<span class="sl' + (n ? '' : ' none') + '" data-tip="' + esc(tip) + '">' + tok + '<b>' + n + '</b></span>'; }
  var h = '<button type="button" class="storebtn" id="storeb" aria-label="Your storehouse: ' + used + ' of ' + VT.slots(p) + ' spaces used">';
  VT.goodsOf(p).forEach(function (g) { h += pile(gIcon(g), p.goods[g], cap1(D.GOOD_NAME[g]) + ': you hold ' + p.goods[g] + (g === 'salt' ? '. It stands for any other good' : '. Worth ' + D.PRICE[g] + ' coins each')); });
  if (G.mk) h += pile(gIcon('fish'), p.fish, 'You hold ' + word(p.fish, 'fish', 'fish') + '. Pay with them at the fish market, before your card. 2 fish share a space');
  [['L', 'cart', 'carts'], ['S', 'ship', 'ships']].forEach(function (k) { var n = p.cols.filter(function (c) { return !c.at && c.t === k[0]; }).length; h += pile(pIcon(k[1], pi), n, word(n, k[1], k[2]) + ' waiting. The Settler puts them on the map'); });
  h += '<span class="room" data-tip="' + used + ' of ' + VT.slots(p) + ' storehouse spaces used"><b>' + used + '/' + VT.slots(p) + '</b>full</span><span class="coins" data-engine="G.pl[' + pi + '].coins" data-tip="You have ' + word(p.coins, 'coin', 'coins') + '">' + COIN + '<b>' + p.coins + '</b></span></button>';
  $('#store').innerHTML = h;
}
function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
// equal cards lie together as one, always in the same order; a kind played out leaves its place empty until my turn is over or cards come back
function cardKind(id) { var c = D.CARDS[id]; return [Object.keys(D.ACTS).indexOf(c.act), c.n, c.spec, c.god, c.coins, c.acts, c.gods, c.pm].join('|'); }
function handPlaces(p, pi) {
  var S = UI.places, k = G.turn + ':' + pi, now = p.hand.map(cardKind);
  if (!S || S.k !== k || now.some(function (x) { return S.ids.indexOf(x) < 0; })) S = UI.places = { k: k, ids: now.filter(function (x, i) { return now.indexOf(x) === i; }).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10) || (a < b ? -1 : 1); }), pile: p.disc.length > 0 };
  return S;
}
function renderHand() {
  var pi = UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0, p = G.pl[pi], t = targets(), h = '', hd = $('#hand'), sl = hd.scrollLeft;
  var hintI = UI.hint && UI.hint.t === 'play' ? UI.hint.i : -1;
  var P = handPlaces(p, pi);
  hideTip();
  P.ids.forEach(function (kind) {
    var all = []; p.hand.forEach(function (id, i) { if (cardKind(id) === kind) all.push(i); });
    if (!all.length) { h += '<span class="cd gap"></span>'; return; }
    var i = all.indexOf(UI.sel) >= 0 ? UI.sel : all.indexOf(hintI) >= 0 ? hintI : all[0];   // one copy answers for the pile: the picked or hinted one
    var card = cardHTML(p.hand[i], (t.cards[i] ? 'glow ' : '') + (UI.sel === i ? 'sel ' : '') + (hintI === i && UI.learn ? 'hint' : ''), 'data-i="' + i + '"');
    h += all.length > 1 ? card.replace('</button>', '<b class="xn">×' + all.length + '</b></button>').replace('aria-label="', 'aria-label="' + all.length + ' of ') : card;
  });
  if (P.pile && p.disc.length) h += '<button type="button" class="pile" id="pileb" aria-label="Played cards"><b>' + p.disc.length + '</b>played</button>';
  hd.innerHTML = h; fanHand(); hd.scrollLeft = sl;
  var s = hd.querySelector('.cd.sel'); if (s) { var r = s.getBoundingClientRect(), q = hd.getBoundingClientRect(); if (r.right > q.right) hd.scrollLeft += r.right - q.right + 6; else if (r.left < q.left) hd.scrollLeft -= q.left - r.left + 6; }
}
// cards overlap when the hand is wider than the table edge, but never so far that a name is cut; past that the hand slides sideways
function fanHand() {
  var hd = $('#hand'), cs = hd.querySelectorAll('.cd'), n = cs.length, pile = hd.querySelector('.pile'); if (!n) return;
  hd.style.removeProperty('--cw'); hd.classList.remove('fan', 'tight', 'paged'); hd.onscroll = null; var om = hd.querySelector('.hmore'); if (om) om.remove();
  var room = hd.clientWidth - 8 - (pile ? pile.offsetWidth + 6 : 0), w = Math.floor(room / n);
  if (w < cs[0].offsetWidth && w >= 52) { hd.style.setProperty('--cw', w + 'px'); hd.classList.add('tight'); return; }   // narrower cards, every name whole
  var cw = cs[0].offsetWidth || 76, step = n < 2 ? cw + 6 : Math.min(cw + 6, (hd.clientWidth - 14 - (pile ? pile.offsetWidth + 6 : 0) - cw) / (n - 1)), min = Math.round(cw * 0.8);
  step = Math.max(min, step); hd.style.setProperty('--step', Math.min(cw, step) + 'px'); hd.classList.toggle('fan', step < cw);
  if (step * (n - 1) + cw > hd.clientWidth - 8 - (pile ? pile.offsetWidth + 6 : 0)) { pageHand(hd, n, cw); return; }
  for (var i = 1; i < n; i++) cs[i].style.marginLeft = (step - cw).toFixed(1) + 'px';
}
// more cards than the table edge holds: only whole cards show, and a button with the number of the others slides on (at the end: back)
function pageHand(hd, n, cw) {
  var room = hd.clientWidth - 40, k = Math.max(1, Math.floor(room / (innerWidth < 900 ? 58 : cw))), w = Math.min(cw, Math.floor(room / k)), b = document.createElement('button');
  hd.classList.remove('fan'); hd.classList.add('tight', 'paged'); hd.style.setProperty('--cw', w + 'px'); b.type = 'button'; b.className = 'hmore'; hd.appendChild(b);
  var c = hd.querySelectorAll('.cd'), page = c[k].offsetLeft - c[0].offsetLeft; b.style.width = hd.clientWidth - page - 3 + 'px';
  var end = function () { return hd.scrollLeft + hd.clientWidth >= hd.scrollWidth - 4; }, face = function () {
    b.textContent = end() ? '\u2039' : (n - k) + ' \u203A'; b.setAttribute('aria-label', end() ? 'Back to the first cards' : word(n - k, 'more card', 'more cards'));
    var l = hd.getBoundingClientRect().left, r = b.getBoundingClientRect().left; c.forEach(function (e) { var q = e.getBoundingClientRect(); e.classList.toggle('off', q.right > r + 3 || q.left < l - 3); });   // half a card is not shown
  };
  b.onclick = function (e) { e.stopPropagation(); hd.scrollTo({ left: end() ? 0 : hd.scrollLeft + page, behavior: still() ? 'auto' : 'smooth' }); }; hd.onscroll = face; face();
}
// the rival's card of this turn lies in the turn bar while they play
function renderRival() {
  var on = UI.busy && UI._aiCard != null;
  $('#rivalcard').innerHTML = on ? cardHTML(UI._aiCard, 'mini', 'tabindex="-1" disabled').replace('<button type="button"', '<span').replace('</button>', '</span>') : '';
}
function render() {
  document.body.classList.toggle('ingame', !!G);
  if (!G) return;
  renderRace(); renderForum(); renderStore(); renderHand(); renderRival(); renderMap(); renderPrompt(); syncHud();
}

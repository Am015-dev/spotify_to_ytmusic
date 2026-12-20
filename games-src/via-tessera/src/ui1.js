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
var GOOD_COL = { brick: '#b5532f', food: '#d9a833', tool: '#6c7a86', wine: '#6e2a5e', cloth: '#2d6fb0' };
var PCOL = ['#b23a2a', '#1d6a63'];
function me() { return 0; }
function isHuman(pi) { return UI.mode === 'hot' || pi === 0; }
function cardActIcon(c) { return c.act === 'spec' ? c.spec : D.ACTS[c.act].icon; }
function godIcon(id) { for (var i = 0; i < D.GODS.length; i++) if (D.GODS[i].id === id) return D.GODS[i].icon; return 'laurel'; }
function godName(id) { for (var i = 0; i < D.GODS.length; i++) if (D.GODS[i].id === id) return D.GODS[i].n; return id; }

function installIcons() {
  var defs = $('#icondefs'), h = '';
  for (var k in VT_ICONS) h += '<symbol id="i-' + k + '" viewBox="0 0 512 512"><path d="' + VT_ICONS[k] + '"/></symbol>';
  defs.innerHTML = h;
}

// ---------- card faces ----------
function cardHTML(id, cls, extra) {
  var c = D.CARDS[id], top = c.act === 'spec' ? GOOD_COL[c.spec] : (c.deck ? '#c9963a' : '#b5532f');
  return '<button type="button" class="cd ' + (c.act === 'spec' ? 'spec ' : '') + (cls || '') + '" data-card="' + id + '" ' + (extra || '') + ' aria-label="' + esc(c.n + ': ' + cardWhat(c)) + '">' +
    '<span class="top" style="background:' + top + '"></span>' + icon(cardActIcon(c), 'art') + '<span class="nm">' + esc(c.n) + '</span><span class="god" title="' + godName(c.god) + '">' + icon(godIcon(c.god)) + '</span></button>';
}
function cardWhat(c) {
  if (c.act === 'spec') return 'Your ' + D.GOOD_NAME[c.spec] + ' cities make ' + D.GOOD_NAME[c.spec];
  if (c.act === 'merc') return 'Take ' + (c.coins || 3) + ' coins, then trade';
  return D.ACTS[c.act].what;
}

// ---------- the map ----------
var LB = [];   // map labels (screen-px overlay)
var L = {};   // svg layers
var GEO = {}; // route geometry: rid -> {a, b, c, m}
function routeGeo() {
  var pairs = {};
  D.ROUTES.forEach(function (r) { var k = [r.a, r.b].sort().join('|'); (pairs[k] = pairs[k] || []).push(r); });
  D.ROUTES.forEach(function (r) {
    var A = VT.CITY[r.a], B = VT.CITY[r.b], dx = B.x - A.x, dy = B.y - A.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len, both = pairs[[r.a, r.b].sort().join('|')].length > 1;
    var bend = r.t === 'sea' ? (both ? -0.16 : 0.1) : (both ? 0.12 : 0.03);
    if (r.a > r.b) bend = -bend;   // same side regardless of direction
    var cx = (A.x + B.x) / 2 + nx * len * bend, cy = (A.y + B.y) / 2 + ny * len * bend;
    GEO[r.id] = { A: A, B: B, cx: cx, cy: cy, mx: 0.25 * A.x + 0.5 * cx + 0.25 * B.x, my: 0.25 * A.y + 0.5 * cy + 0.25 * B.y };
  });
}
function buildMap() {
  var svg = $('#map'); svg.innerHTML = '';
  routeGeo();
  var img = UI.mosaic || (UI.mosaic = VTART.mosaic(D, 2));
  if (img) el('image', { href: img, x: 0, y: 0, width: VTART.W, height: VTART.H, preserveAspectRatio: 'none' }, svg);
  else el('rect', { x: 0, y: 0, width: VTART.W, height: VTART.H, fill: '#1f4e8c' }, svg);
  ['routes', 'cities', 'provs', 'cols', 'slots', 'over'].forEach(function (k) { L[k] = el('g', { 'class': 'ly-' + k }, svg); });
  D.ROUTES.forEach(function (r) { var g = GEO[r.id]; el('path', { 'class': 'rt ' + r.t, d: 'M' + g.A.x + ' ' + g.A.y + 'Q' + g.cx + ' ' + g.cy + ' ' + g.B.x + ' ' + g.B.y }, L.routes); });
  renderMap();
}
// region label + bonus marker position: centre of its cities, nudged off the cities
var PPOS = {};   // region marker spots chosen by placeMarks (map units)
function provPos(pv) { return PPOS[pv.id] || provPos0(pv); }
function provPos0(pv) {
  var cs = D.CITIES.filter(function (c) { return c.p === pv.id; }), x = 0, y = 0;
  cs.forEach(function (c) { x += c.x; y += c.y; }); x /= cs.length; y /= cs.length;
  var nudge = { caledra: [30, 32], aurenia: [-10, 20], iberra: [60, 0], silvana: [10, 30], latria: [-70, 44], numara: [10, 28], carpia: [0, -36], thessia: [-36, -20], syrtica: [0, 34], anatra: [0, -10], levantia: [-46, -4], nilora: [-30, -14] }[pv.id] || [0, 0];
  return { x: x + nudge[0], y: y + nudge[1] };
}
function renderMap() {
  if (!G || !L.cities) return;
  var tg = targets();
  LB = []; $('#lbl').innerHTML = '';   // labels live in an unscaled overlay so their size is real screen px
  // regions: numeral + name + bonus marker
  L.provs.innerHTML = '';
  D.PROVS.forEach(function (pv) {
    var p = provPos(pv), st = G.prov[pv.id], g = el('g', { 'class': 'prov' + (tg.prov[pv.id] ? ' glow' : '') + (UI.selProv === pv.id ? ' sel' : ''), 'data-p': pv.id, transform: 'translate(' + p.x + ' ' + p.y + ')' }, L.provs);
    var pt = el('text', { 'class': 'pl' }, $('#lbl')); pt.textContent = (boardBox().w < 600 ? '' : pv.num + ' ') + pv.n.toUpperCase(); LB.push({ e: pt, t: 'p', x: p.x, y: p.y, g: g });
    el('rect', { 'class': 'mk', x: -15, y: -15, width: 30, height: 30, rx: 5, fill: st.up ? GOOD_COL[st.g] : '#e2b44f' }, g);
    var u = el('use', { href: '#i-' + (st.up ? st.g : 'coins'), x: -11, y: -11, width: 22, height: 22, fill: st.up ? '#fff' : '#3b2416' }, g);
    if (!st.up) { el('text', { x: 13, y: 15, 'class': 'slotn', style: 'fill:#fff;paint-order:stroke;stroke:#2b2018;stroke-width:3px' }, g).textContent = D.BONUS_COIN[st.g]; }
    el('rect', { 'class': 'mkring', x: -19, y: -19, width: 38, height: 38, rx: 7 }, g);
    el('rect', { 'class': 'hit', x: -48, y: -38, width: 96, height: 64 }, g);   // covers the label too, so the glow's centre answers a tap
  });
  // route slots (where carts and ships stop)
  L.slots.innerHTML = '';
  for (var rid in tg.slot) {
    var gg = GEO[rid], s = el('g', { 'class': 'slotg', 'data-r': rid }, L.slots);
    var canB = tg.slotB && tg.slotB[rid];
    el('circle', { 'class': 'slot glow' + (canB ? ' canb' : ''), cx: gg.mx, cy: gg.my, r: canB ? 13 : 11 }, s);
    if (canB) el('path', { d: 'M' + (gg.mx - 6) + ' ' + (gg.my + 1) + 'l6 -6 6 6v6h-12z', fill: '#2b2018', 'pointer-events': 'none' }, s);
    else el('text', { 'class': 'slotn', x: gg.mx, y: gg.my }, s).textContent = tg.slot[rid];
    el('circle', { 'class': 'slothit glow', cx: gg.mx, cy: gg.my, r: 22, 'data-r': rid }, s);
  }
  // cities
  L.cities.innerHTML = '';
  D.CITIES.forEach(function (c) {
    var cap = c.id === D.CAPITAL, st = G.city[c.id], g = el('g', { 'class': 'city' + (tg.city[c.id] ? ' glow' : '') + (UI.selCity === c.id ? ' sel' : ''), 'data-c': c.id, transform: 'translate(' + c.x + ' ' + c.y + ')' }, L.cities);
    el('circle', { 'class': 'ring', r: cap ? 24 : 20 }, g);
    el('circle', { 'class': 'disc', r: cap ? 19 : 15, fill: cap ? '#f1e9da' : GOOD_COL[st.g] }, g);
    el('use', { href: '#i-' + (cap ? 'gate' : st.g), x: cap ? -13 : -10, y: cap ? -13 : -10, width: cap ? 26 : 20, height: cap ? 26 : 20, fill: cap ? '#3b2416' : '#fff' }, g);
    var lab = el('text', { 'class': 'lab' + (cap ? ' cap' : '') }, $('#lbl')); lab.textContent = c.n; lab._g = g; LB.push({ e: lab, t: 'c', x: c.x, y: c.y, cap: cap, g: g });
    // one house slot per player above every badge: outline while empty, filled once that player builds there
    if (st) G.pl.forEach(function (pl, pi) {
      var hx = (pi === 0 ? -1 : 1) * 15 - 7, hy = -30, built = st.h.indexOf(pi) >= 0;
      el('path', { 'class': built ? 'house popin' : 'house hslot', d: 'M' + hx + ' ' + (hy + 7) + 'l7 -7 7 7v8h-14z', fill: built ? PCOL[pi] : 'rgba(241,233,218,.55)', stroke: built ? null : PCOL[pi] }, g);
    });
    if (tg.city[c.id] && tg.city[c.id].cost) costBadge(g, tg.city[c.id].cost, c);
    el('circle', { 'class': 'hit', r: 26 }, g);
  });
  // carts and ships
  L.cols.innerHTML = '';
  var inCity = {};
  G.pl.forEach(function (p, pi) {
    p.cols.forEach(function (col, k) {
      if (!col.at) return;
      var x, y;
      if (col.at.r != null) { x = GEO[col.at.r].mx; y = GEO[col.at.r].my; }
      else { var cc = VT.CITY[col.at.c], n = inCity[col.at.c] = (inCity[col.at.c] || 0) + 1, a = [0, Math.PI, 0.5, Math.PI - 0.5, -0.5, 0.5 - Math.PI][(n - 1) % 6]; x = cc.x + Math.cos(a) * 38; y = cc.y + Math.sin(a) * 38; }   // pieces stand beside the city: houses above, name below stay clear
      var isT = tg.col[pi + ':' + k], g = el('g', { 'data-pk': pi + ':' + k, 'class': 'col' + (isT ? ' glow' : '') + (UI.selCol === k && pi === VT.sideToAct(G) ? ' sel' : ''), transform: 'translate(' + x + ' ' + y + ')' }, L.cols);
      if (col.at.c) g.setAttribute('data-cc', col.at.c);
      el('circle', { 'class': 'halo', r: 15, fill: 'rgba(0,0,0,0)' }, g);
      el('circle', { r: 11.5, fill: PCOL[pi], stroke: '#f1e9da', 'stroke-width': 2.5 }, g);
      el('use', { href: '#i-' + (col.t === 'L' ? 'meeple' : 'ship'), x: -8, y: -8, width: 16, height: 16, fill: '#fff' }, g);
      if (isT) { var h = el('circle', { 'class': 'colhit glow', r: 22, 'data-k': k }, g); h.style.pointerEvents = 'all'; }
    });
  });
}
function costBadge(g, cost, c) {
  var b = el('g', { 'class': 'cost' }, $('#lbl'));
  el('rect', { x: -26, y: -13, width: 52, height: 26, rx: 7 }, b);
  el('text', { x: 0, y: 0 }, b).textContent = cost.coins + '¢'; LB.push({ e: b, t: 'k', x: c.x, y: c.y, g: g });
}

// legal targets for the human seat right now (what glows)
function targets() {
  var t = { city: {}, slot: {}, col: {}, prov: {}, cards: {} };
  if (!G || G.phase !== 'play' || UI.busy) return t;
  var pi = VT.sideToAct(G); if (!isHuman(pi)) return t;
  var pd = G.pend, ms = VT.validMoves(G);
  if (!pd) { ms.forEach(function (m) { if (m.t === 'play') t.cards[m.i] = 1; }); return t; }
  if (pd.h === 'arch-move') {
    ms.forEach(function (m) { if (m.t === 'mv') t.col[pi + ':' + m.k] = 1; });
    if (UI.selCol != null) { var r = VT.reach(G, pi, UI.selCol, pd.steps); for (var rid in r) { t.slot[rid] = r[rid]; t.slotB = t.slotB || {}; t.slotB[rid] = canBuildFrom(G, pi, rid); } }
  } else if (pd.h === 'arch-build') {
    ms.forEach(function (m) { if (m.t === 'build') t.city[m.c] = { cost: VT.buildCost(G, pi, m.c) }; });
  } else if (pd.h === 'pref') {
    ms.forEach(function (m) { if (m.t === 'prov') t.prov[m.p] = 1; });
  } else if (pd.h === 'colo' || pd.h === 'trib') {
    ms.forEach(function (m) { if (m.t === 'place') t.city[m.c] = t.city[m.c] || {}; });
  }
  return t;
}

// would standing on this line let the player build (an unbuilt, affordable city at either end)?
function canBuildFrom(G, pi, rid) {
  var r = VT.ROUTE[rid], p = G.pl[pi];
  return [r.a, r.b].some(function (cid) { var c = G.city[cid]; if (!c || c.h.indexOf(pi) >= 0 || p.houses.length >= D.HOUSES) return false; var cost = VT.buildCost(G, pi, cid); if (p.coins < cost.coins) return false; for (var g in cost.goods) if (p.goods[g] < cost.goods[g]) return false; return true; });
}
// ---------- camera ----------
function boardBox() { var b = $('#board'); return { w: b.clientWidth || 375, h: b.clientHeight || 400 }; }
// stops that sit close together share the room: each disc stops at half the gap to its nearest neighbour (never under 16px)
function slotR(e, k) {
  var x = +e.getAttribute('cx'), y = +e.getAttribute('cy'), m = 1e9;
  document.querySelectorAll('#map .slothit').forEach(function (o) { if (o !== e) m = Math.min(m, Math.hypot(+o.getAttribute('cx') - x, +o.getAttribute('cy') - y)); });
  return Math.max(16 * k, Math.min(Math.max(26, 23 * k), m / 2 - 0.5 * k));
}
// keep every tap area at least 46 screen px (k = map units per screen px)
function growHits(k) {
  document.querySelectorAll('#map .slot').forEach(function (e) { e.setAttribute('r', Math.max(e.classList.contains('canb') ? 13 : 11, 13 * k).toFixed(1)); });
  document.querySelectorAll('#map .hit, #map .slothit, #map .colhit').forEach(function (e) {
    if (e.tagName === 'circle') e.setAttribute('r', (e.classList.contains('slothit') ? slotR(e, k) : Math.max(26, 23 * k)).toFixed(1));
    else { var w = Math.max(96, 62 * k), h = Math.max(64, 50 * k); e.setAttribute('x', (-w / 2).toFixed(1)); e.setAttribute('y', (-38 - (h - 64) / 2).toFixed(1)); e.setAttribute('width', w.toFixed(1)); e.setAttribute('height', h.toFixed(1)); }
  });
}
// region markers: the spot nearest the region's centre that clears every city disc, house slot, cart, ship and earlier marker (map units)
function placeMarks(ms, k) {
  var obs = [], pad = 3 * k, h = 19;
  D.CITIES.forEach(function (c) { var R = (c.id === D.CAPITAL ? 24 : 20) * ms; obs.push([c.x - R, c.y - R, c.x + R, c.y + R], [c.x - 22 * ms, c.y - 30 * ms, c.x + 22 * ms, c.y - 15 * ms]); });
  document.querySelectorAll('#map .col').forEach(function (g) { var m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform') || ''); if (m) obs.push([+m[1] - 14, +m[2] - 14, +m[1] + 14, +m[2] + 14]); });
  function cost(x, y) { var s = 0; obs.forEach(function (o) { var w = Math.min(x + h, o[2]) - Math.max(x - h, o[0]) + pad, t = Math.min(y + h, o[3]) - Math.max(y - h, o[1]) + pad; if (w > 0 && t > 0) s += w * t; }); return s; }
  D.PROVS.forEach(function (pv) {
    var b = provPos0(pv), best = b, bs = cost(b.x, b.y);
    for (var rr = 6; rr <= 120 && bs > 0; rr += 6) for (var a = 0; a < 16 && bs > 0; a++) {
      var x = b.x + rr * Math.cos(a * Math.PI / 8), y = b.y + rr * Math.sin(a * Math.PI / 8);
      if (x < h + 6 || x > VTART.W - h - 6 || y < h + 6 || y > VTART.H - h - 6) continue;
      var c = cost(x, y); if (c < bs) { bs = c; best = { x: x, y: y }; }
    }
    PPOS[pv.id] = best; obs.push([best.x - h, best.y - h, best.x + h, best.y + h]);
    var g = document.querySelector('#map .prov[data-p="' + pv.id + '"]'); if (g) g.setAttribute('transform', 'translate(' + best.x.toFixed(1) + ' ' + best.y.toFixed(1) + ')');
    LB.forEach(function (o) { if (o.t === 'p' && o.g === g) { o.x = best.x; o.y = best.y; } });
  });
}
// labels keep a constant size on screen (>= 12px) at every zoom; one that would sit on another label is hidden until you zoom in
function labelScale(k) {
  $('#map').style.setProperty('--k', k.toFixed(3));
  var ms = Math.max(1, Math.min(1.2, k * 0.75)); $('#map').style.setProperty('--ms', ms.toFixed(2));   // city markers grow when the whole map is in view, capped so neighbouring cities never touch
  placeMarks(ms, k);
  var v = UI.view || { x: 0, y: 0 }, labs = [], box = [];
  LB.forEach(function (o) {   // map units -> screen px; each label keeps its real size at every zoom
    var sx = (o.x - v.x) / k, sy = (o.y - v.y) / k;
    o.cx = sx; o.cy = sy;
    if (o.t === 'c') { o.rp = ((o.cap ? 24 : 20) * ms + 3) / k; o.top = Math.max(o.rp, 31 * ms / k); sy += o.rp + (o.cap ? 15 : 12) * 0.85; }   // o.top: above the house slots
    else if (o.t === 'p') { o.rp = o.top = 21 / k; sy -= 22 / k; } else sy -= 44;
    o.e.setAttribute(o.t === 'k' ? 'transform' : 'x', o.t === 'k' ? 'translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')' : sx.toFixed(1));
    if (o.t !== 'k') o.e.setAttribute('y', sy.toFixed(1));
    o.e.style.visibility = ''; if (o.t !== 'k') labs.push(o);
  });
  // order: glowing cities, the capital, other cities, then region names (the lower one is hidden when two cannot both fit)
  function rank(o) { return o.t === 'p' ? 3 : o.g.classList.contains('glow') ? 0 : o.cap ? 1 : 2; }
  labs.sort(function (a, b) { return rank(a) - rank(b); });
  $('#map').classList.toggle('far', k > 1.7);   // region names only once zoomed in
  // pieces no label may cover: city discs and house slots, region markers, carts and ships (a label never hides another place's piece)
  var obst = Array.prototype.slice.call(document.querySelectorAll('#map .city .ring, #map .city .house, #map .prov .mk, #map .col, #hand .cd, #race, #mktzone')).map(function (e) { var cc = e.getAttribute('data-cc'); return { g: e.closest('.city, .prov') || null, r: e.getBoundingClientRect() }; }).filter(function (d) { return d.r.width > 0; });   // the hand, player panel and market sit over the map too
  var discs = obst.filter(function (d) { return d.g && d.g.classList.contains('city'); });
  var bx = $('#board').getBoundingClientRect();   // a label cut by the screen edge is hidden until you pan to it
  LB.forEach(function (o) { if (o.t !== 'k') return; var q = o.e.getBoundingClientRect(); if (q.width && (q.left < bx.left + 1 || q.right > bx.right - 1 || q.top < bx.top + 1 || q.bottom > bx.bottom - 1)) o.e.style.visibility = 'hidden'; else if (q.width) box.push(q); });   // cost badges that stay are obstacles for labels
  function hits(r, q, pad) { return r.left < q.right + pad && r.right > q.left - pad && r.top < q.bottom + pad && r.bottom > q.top - pad; }
  // every label tries below, above, right, left of its piece (region names: the side away from the nearest city first); the first spot clear of
  // every placed label, every other piece and the screen edge wins, else it is hidden (tap the city or region to read it)
  labs.forEach(function (o) {
    var t = o.e, base = +t.getAttribute('y'), q0 = t.getBoundingClientRect(); if (!q0.width) return;   // region names while zoomed out (display none)
    var w = q0.width, fs = q0.height * 0.7, side = o.cy + fs * 0.35;
    var dx = o.rp * 0.7 + w / 2, cands = [[o.cx, base], [o.cx, o.cy - o.top - 5], [o.cx + o.rp + 5 + w / 2, side], [o.cx - o.rp - 5 - w / 2, side],
      [o.cx + dx, base - 2], [o.cx - dx, base - 2], [o.cx + dx, o.cy - o.top + 2], [o.cx - dx, o.cy - o.top + 2]], done = false;   // then the four corners
    if (o.t === 'p') {
      cands[0] = [o.cx, o.cy - o.rp - 5]; cands[1] = [o.cx, o.cy + o.rp + fs + 3];
      var near = null, nd = 1e9; discs.forEach(function (d) { var dx = (d.r.left + d.r.right) / 2 - bx.left - o.cx, dy = (d.r.top + d.r.bottom) / 2 - bx.top - o.cy, dd = dx * dx + dy * dy; if (dd < nd) { nd = dd; near = [dx, dy]; } });
      if (near) cands.sort(function (a, b) { return ((a[0] - o.cx) * near[0] + (a[1] - o.cy) * near[1]) - ((b[0] - o.cx) * near[0] + (b[1] - o.cy) * near[1]); });
    }
    for (var i = 0; i < cands.length && !done; i++) {
      t.setAttribute('x', cands[i][0].toFixed(1)); t.setAttribute('y', cands[i][1].toFixed(1));
      var r = t.getBoundingClientRect();
      var bad = r.left < bx.left + 1 || r.right > bx.right - 1 || r.top < bx.top + 1 || r.bottom > bx.bottom - 1 ||
        box.some(function (q) { return hits(r, q, 2); }) ||
        obst.some(function (d) { return d.g !== o.g && hits(r, d.r, 1); });
      if (!bad) { box.push(r); done = true; }
    }
    if (!done) { t.setAttribute('x', o.cx.toFixed(1)); t.setAttribute('y', base.toFixed(1)); t.style.visibility = 'hidden'; }
  });
}
function setView(v, anim) {
  var bb = boardBox(), asp = bb.h / bb.w;
  v.w = Math.max(260, Math.min(containW(), v.w)); v.h = v.w * asp;   // never zoom out past the point where the map fills the screen
  // keep some of the map in view
  var sd = sideBands(bb);   // wide screens: the whole map centres between the player panel and the market column
  v.x = v.w >= VTART.W ? (VTART.W - v.w) / 2 - (sd.l - sd.r) / 2 * (v.w / bb.w) : Math.max(0, Math.min(VTART.W - v.w, v.x)); var fb = freeBox(), kk = v.w / bb.w; v.y = v.h >= VTART.H + (fb.top + fb.bot) * kk ? (VTART.H - v.h) / 2 - (fb.top - fb.bot) * kk / 2 : Math.max(-fb.top * kk, Math.min(VTART.H - v.h + fb.bot * kk, v.y));   // the mosaic always fills the board
  UI.view = v;
  $('#map').setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1));
  growHits(v.w / bb.w); labelScale(v.w / bb.w);   // labels are measured on the new view
}
// the part of the board not covered by the buttons on top and the dock below
function freeBox() {
  var bb = boardBox(), r = $('#board').getBoundingClientRect(), top = 8, bot = 8;
  var pr = $('#prompt').getBoundingClientRect(), rs = $('#race').getBoundingClientRect(), pw = $('.prow').getBoundingClientRect();
  var side = bb.h < 520 && bb.w > bb.h;   // phone sideways: the prompt sits in the left column, not over the map
  var lq = document.querySelector('.gxst-q'); if (lq && bb.w < 600 && !side) { var lr = lq.getBoundingClientRect(); if (lr.height) top = Math.max(top, lr.bottom - r.top + 6); }   // the Lessons pill never sits on map labels
  if (pr.height && !side) top = Math.max(top, pr.bottom - r.top + 8);
  if (rs.height && bb.w < 900 && !side) top = Math.max(top, rs.bottom - r.top + 8);
  var pwUsed = !$('#undob').hidden || $('#acts').children.length;   // an empty action row is not reserved: the map gets the room
  if (pw.height && pwUsed) bot = Math.max(bot, r.bottom - pw.top + 8);
  var hd = $('#hand').getBoundingClientRect(), ht = hd.top + 12;   // the cards' real top edge (the hand box has empty padding above the fan)
  document.querySelectorAll('#hand .cd:not(.sel)').forEach(function (c, i) { var q = c.getBoundingClientRect(); ht = i ? Math.min(ht, q.top) : q.top; });
  if (hd.height) bot = Math.max(bot, r.bottom - ht + 8);
  return { w: bb.w, h: bb.h, top: top, bot: bot };
}
function fitPoints(pts, pad, minW) {
  if (!pts.length) return;
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
  pad = pad == null ? 70 : pad; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  var fb = freeBox(), hv = Math.max(160, fb.h - fb.top - fb.bot), asp = fb.h / fb.w, w = Math.max(minW || 360, x1 - x0, (y1 - y0) / (hv / fb.w)), k = w / fb.w;
  var cy = (y0 + y1) / 2 + ((fb.top + hv / 2) - fb.h / 2) * -k;   // put the middle of the points in the middle of the free area
  animView({ x: (x0 + x1) / 2 - w / 2, y: cy - w * asp / 2, w: w });
}
var camAnim = null;
function animView(to) {
  var from = UI.view || { x: 0, y: 0, w: VTART.W };
  if (UI.fast || (window.GXS && GXS.on) || matchMedia('(prefers-reduced-motion: reduce)').matches) { setView(to); return; }
  var t0 = performance.now(); cancelAnimationFrame(camAnim);
  (function step(t) { var k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3);
    setView({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e });
    if (k < 1) camAnim = requestAnimationFrame(step); else if (typeof placeFinger === 'function') placeFinger(); })(t0);
}
function zoomBy(f, cx, cy) {
  var v = UI.view; if (!v) return; cx = cx == null ? v.x + v.w / 2 : cx; cy = cy == null ? v.y + v.h / 2 : cy;
  var w = Math.max(260, Math.min(containW(), v.w * f)), k = w / v.w;
  setView({ x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k, w: w });
}
// widest view that still fills the whole board with map (no empty sea bands)
function coverW() { var bb = boardBox(); return Math.min(VTART.W, VTART.H * bb.w / Math.max(1, bb.h)); }
// first view: the map fills the screen; on a phone, centred on the capital (drag to look around)
// widest view: the whole map sits inside the free area (between the top bar and the dock), the table shows around it
function containW() { var bb = boardBox(), fb = freeBox(), d = bb.h / bb.w - (fb.top + fb.bot) / bb.w; return (bb.w >= 1200 ? 0.93 : 1) * Math.max(VTART.W * bb.w / Math.max(bb.w - 84, bb.w * 0.7), d > 0.05 ? VTART.H / d : 0); }   // 42px of table each side so edge labels stay on screen
// screen px taken by the player panel (left) and the market column (right) on wide screens; 0 elsewhere
function sideBands(bb) {
  if (bb.w < 1200 || bb.h < 600) return { l: 0, r: 0 };
  var rr = $('#race').getBoundingClientRect(), mz = $('#mktzone'), mq = mz ? mz.getBoundingClientRect() : { width: 0 };
  return { l: rr.width ? rr.right : 0, r: mq.width ? bb.w - mq.left : innerHeight >= 700 ? 206 : 0 };   // before the market column is drawn, reserve its footprint
}
function fitMap() {
  var w = containW(), cap = VT.CITY[D.CAPITAL], bb = boardBox();
  if (bb.w < 600 && bb.h > bb.w) { var fb0 = freeBox(), hv = fb0.h - fb0.top - fb0.bot; w = Math.min(w, VTART.H * bb.w / Math.max(160, hv - 4)); }   // phone upright: the map fills the whole height between the top chips and the hand (drag sideways to see the rest)
  var sd = sideBands(bb), fb = freeBox();
  if (sd.l || sd.r) { var mw = Math.min(bb.w - sd.l - sd.r - 24, (bb.h - fb.top - 8) * VTART.W / VTART.H); if (mw > 0) w = Math.min(w, VTART.W * bb.w / mw); }   // wide screens: the map fills the gap between panel and market (it may run under the centred hand)
  animView({ x: cap.x - w / 2, y: cap.y - w * bb.h / bb.w / 2, w: w });
}
function homeView() {
  fitMap(); return;
  var pts = [], p = G.pl[0];
  p.cols.forEach(function (c) { if (c.at) pts.push(c.at.r != null ? { x: GEO[c.at.r].mx, y: GEO[c.at.r].my } : VT.CITY[c.at.c]); });
  p.houses.forEach(function (cid) { pts.push(VT.CITY[cid]); });
  if (!pts.length) pts.push(VT.CITY[D.CAPITAL]);
  fitPoints(pts, 150, 520);
}
// follow: frame the glowing targets (and the selected piece)
function frameTargets() {
  var t = targets(), pts = [];
  for (var c in t.city) pts.push(VT.CITY[c]);
  for (var r in t.slot) pts.push({ x: GEO[r].mx, y: GEO[r].my });
  for (var p in t.prov) pts.push(provPos(D.PROVS.filter(function (x) { return x.id === p; })[0]));
  var pi = VT.sideToAct(G);
  if (UI.selCol != null && pi >= 0) { var col = G.pl[pi].cols[UI.selCol]; if (col.at) pts.push(col.at.r != null ? { x: GEO[col.at.r].mx, y: GEO[col.at.r].my } : VT.CITY[col.at.c]); }
  for (var k in t.col) { var a = k.split(':'), cc = G.pl[+a[0]].cols[+a[1]]; if (cc.at) pts.push(cc.at.r != null ? { x: GEO[cc.at.r].mx, y: GEO[cc.at.r].my } : VT.CITY[cc.at.c]); }
  var hm0 = UI.hint; if (hm0 && hm0.t === 'mv' && GEO[hm0.r]) pts.push({ x: GEO[hm0.r].mx, y: GEO[hm0.r].my });
  if (!pts.length) return;
  // too spread out for a phone: frame the few targets nearest the hint (or the middle of the current view)
  var x0 = Math.min.apply(null, pts.map(function (q) { return q.x; })), x1 = Math.max.apply(null, pts.map(function (q) { return q.x; }));
  var bb = boardBox();
  if (x1 - x0 > 560 && bb.w < 700) {
    var c = UI.view ? { x: UI.view.x + UI.view.w / 2, y: UI.view.y + UI.view.h / 2 } : VT.CITY[D.CAPITAL];
    var hm = UI.hint; if (hm && hm.t === 'prov') c = provPos(D.PROVS.filter(function (x) { return x.id === hm.p; })[0]); else if (hm && hm.t === 'build') c = VT.CITY[hm.c];
    pts = pts.slice().sort(function (a, b) { return Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y); }).slice(0, 4);
  }
  fitPoints(pts, 80, 360);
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
function renderRace() {
  if (!G) return;
  var h = '', order = UI.mode === 'hot' ? [0, 1] : [1, 0], cur = G.phase === 'play' ? VT.sideToAct(G) : -1;
  order.forEach(function (i) {
    var p = G.pl[i], turn = cur === i, onmap = VT.onBoard(p), ships = p.cols.filter(function (c) { return c.at && c.t === 'S'; }).length;
    h += '<button type="button" class="strip' + (turn ? ' turn' : '') + '" data-pl="' + i + '" aria-label="' + esc(p.name) + ': ' + VT.score(G, i).total + ' points. Open details"><span class="dot" style="background:' + PCOL[i] + '"></span><span class="nm">' + esc(p.name) + (turn ? ' ▸' : '') + '</span><b class="sc" data-engine-score="' + i + '">' + VT.score(G, i).total + '</b>' +
      '<span class="cnt"><span title="Houses">' + icon('house') + p.houses.length + '/15</span><span title="Carts and ships on the map">' + icon('meeple') + onmap + '</span><span title="Coins">' + icon('coins') + p.coins + '</span><span title="Cards in hand">' + icon('amphora') + p.hand.length + '</span></span>' +
      (i === 1 && UI.mode !== 'hot' && UI.lastRecap ? '<span class="rc">' + esc(UI.lastRecap) + '</span>' : '') + '</button>';
  });
  $('#race').innerHTML = h;
  document.documentElement.style.setProperty('--sh', Math.round($('#race').getBoundingClientRect().bottom) + 'px');
  var mleft = G.deck.length + G.disp.filter(function (x) { return x != null; }).length;
  $('#mktn').textContent = mleft; $('#mktb').setAttribute('aria-label', 'Market: ' + mleft + ' cards left, the game ends at 0'); $('#mktb').classList.toggle('low', mleft <= 3);
}
function renderStore() {
  var pi = UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0, p = G.pl[pi], h = '<button type="button" class="storebtn" id="storeb" aria-label="Your storehouse"><span class="slots">';
  var n = 0;
  D.GOODS.forEach(function (g) { for (var i = 0; i < p.goods[g]; i++) { h += '<span class="sl ' + g + '">' + icon(g) + '</span>'; n++; } });
  p.cols.forEach(function (c) { if (!c.at) { h += '<span class="sl col' + c.t + '">' + icon(c.t === 'L' ? 'meeple' : 'ship') + '</span>'; n++; } });
  for (; n < D.SLOTS; n++) h += '<span class="sl"></span>';
  h += '</span><span class="coins" data-engine="G.pl.' + pi + '.coins">' + icon('coins') + p.coins + '</span></button>';
  $('#store').innerHTML = h;
}
function renderHand() {
  var pi = UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0, p = G.pl[pi], t = targets(), h = '';
  var hintI = UI.hint && UI.hint.t === 'play' ? UI.hint.i : -1;
  var n = p.hand.length; p.hand.forEach(function (id, i) { var o = i - (n - 1) / 2; h += cardHTML(id, (t.cards[i] ? 'glow ' : '') + (UI.sel === i ? 'sel ' : '') + (hintI === i ? 'hint' : ''), 'data-i="' + i + '" style="--rot:' + (o * 2.2).toFixed(1) + 'deg;--dy:' + (o * o * 0.9).toFixed(1) + 'px"'); });
  if (p.disc.length) h += '<button type="button" class="pile" id="pileb" aria-label="Played cards">Discard<b>' + p.disc.length + '</b></button>';
  $('#hand').innerHTML = h; fanHand();
}
// every card stays on screen: overlap them more when the hand is wider than the dock
function fanHand() {
  var hd = $('#hand'), cs = hd.querySelectorAll('.cd'), n = cs.length, pile = hd.querySelector('.pile'); if (n < 2) return;
  var cw = cs[0].offsetWidth || 70, gap = parseFloat(getComputedStyle(hd).columnGap) || 0, avail = hd.clientWidth - (innerWidth < 600 ? 40 : 52) - (pile ? pile.offsetWidth + 6 + gap : 0), step = Math.min(cw, (avail - cw) / (n - 1) - gap);
  hd.classList.toggle('fan', step < cw - 2);
  for (var i = 1; i < n; i++) cs[i].style.marginLeft = (step - cw).toFixed(1) + 'px';
}
function renderRival() {
  var o = G.pl[1], top = o.disc[o.disc.length - 1];
  $('#rivalcard').innerHTML = top != null && UI.mode !== 'hot' ? '<div class="mini">' + cardHTML(top, '', 'tabindex="-1" disabled').replace('<button', '<span').replace('</button>', '</span>') + '</div>' : '';
}
function render() {
  document.body.classList.toggle('ingame', !!G);
  setTimeout(function () { if (UI.view) { var k = UI.view.w / boardBox().w; growHits(k); labelScale(k); } }, 0);   // rebuilt labels get hidden when they collide
  if (!G) return;
  renderRace(); renderStore(); renderHand(); renderRival(); renderMap(); renderPrompt(); syncHud();
}

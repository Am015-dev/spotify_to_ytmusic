/* The table: cards, driver's mats, the track board and its cars. Drawing only; the order of play is in play.js.
   UI.vis[i] = what the table SHOWS for car i. The engine resolves a whole turn at once, the table catches up one step at a time. */
var $ = function (s) { return document.querySelector(s); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function ord(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function nameOf(i) { var c = G.cars[i]; return c.human && !G.hot ? 'You' : c.name.split(' ')[0]; }

/* ---------- cards: one look everywhere (hand, mat, piles, in the air) ---------- */
var FLAME = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1C13 7 21 10 21 18a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 4 2 5 0-5 1-9 3-14z" fill="#fff3dc"/><path d="M12 13c1 3 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z" fill="#e9a06b"/></svg>';
function cardKind(x) { var u = upgId(x); return u ? (UPG[u].start ? 's' + UPG[u].sp : 'U') : x === 'H' ? 'H' : x === 'X' ? 'X' : 's' + x; }
function cardName(x) { var u = upgId(x); return u ? UPG[u].sn : x === 'H' ? 'Heat' : x === 'X' ? 'Stress' : ''; }
function cardText(x) {
  var u = upgId(x); if (u) return UPG[u].name + '. ' + UPG[u].txt;
  if (x === 'H') return 'Heat card. You cannot play it. Gear 1 or 2 puts it back in the engine.';
  if (x === 'X') return 'Stress card. When you play it, the next speed card of your deck counts.';
  return 'Speed card ' + x + '. Your car drives ' + x + '.';
}
function cardFace(x, v) {   /* v = the value a stress card turned into */
  var u = upgId(x), n = v != null ? v : u ? UPG[u].sp : x === 'H' ? FLAME : x === 'X' ? '?' : x, w = cardName(x);
  return '<b class="v">' + n + '</b>' + (w ? '<small>' + w + '</small>' : '');
}
function card(x, cls, v) { return x === 'back' ? '<span class="cd back ' + (cls || '') + '"></span>' : '<span class="cd ' + cardKind(x) + ' ' + (cls || '') + '">' + cardFace(x, v) + '</span>'; }

/* ---------- six cars, each its own shape, seen from above, nose to the right ---------- */
var CARS = [
  function (c) { return wheels(-27, 25) + '<path d="M-43-13H12L46-6V6L12 13H-43Q-48 0-43-13Z" fill="' + c + '"/><path d="M14-2.5H44V2.5H14Z" fill="#fff"/>' + pit(-8); },   /* slim cigar */
  function (c) { return '<path d="M-34-19H22Q44-17 44 0T22 19H-34Q-44 17-44 0T-34-19Z" fill="' + c + '"/><path d="M-6-14H10Q16 0 10 14H-6Q-11 0-6-14Z" fill="#e8f3f8"/><path d="M-28-13H-14Q-18 0-14 13H-28Z" fill="#e8f3f8"/>'; },   /* round coupe */
  function (c) { return wheels(-28, 14) + '<path d="M-42-17L44 0L-42 17L-34 0Z" fill="' + c + '"/><path d="M-30-3H30V3H-30Z" fill="#fff" opacity=".8"/>' + pit(-12); },   /* arrow */
  function (c) { return wheels(-28, 26) + '<path d="M-46-19H-36V19H-46ZM36-18H45V18H36Z" fill="' + c + '"/><path d="M-38-8H-20L-16-14H4L10-7H38V7H10L4 14H-16L-20 8H-38Z" fill="' + c + '"/>' + pit(-5); },   /* two wings */
  function (c) { return '<path d="M-46 0Q-28-18 4-19Q42-18 44 0Q42 18 4 19Q-28 18-46 0Z" fill="' + c + '"/><path d="M8-13Q22-8 22 0T8 13Z" fill="#efe6fa"/><path d="M-40 0H-8" stroke="#fff" stroke-width="4" opacity=".8"/>' + pit(-4); },   /* drop */
  function (c) { return '<path d="M-44-18H44V18H-44Z" fill="' + c + '"/><path d="M10-14H22V14H10Z" fill="#eef1f4"/><path d="M-38-13H-8V13H-38Z" fill="#fff" opacity=".35"/><path d="M34-14H40V-5H34ZM34 5H40V14H34Z" fill="#ffe9a8"/>'; }   /* square truck */
];
function wheels(a, b) { return [a, b].map(function (x) { return '<path d="M' + (x - 9) + '-21h18v10h-18zM' + (x - 9) + ' 11h18v10h-18z" fill="#3b3a3f"/>'; }).join(''); }
function pit(x) { return '<circle cx="' + x + '" r="6.5" fill="#fff"/><circle cx="' + x + '" r="4" fill="#4a3b2e"/>'; }
function carBody(col) { return CARS[col % 6](COLS[col % 6].hex); }
function carIcon(col) { return '<svg class="ci" viewBox="-50 -25 100 50" aria-hidden="true"><g stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">' + carBody(col) + '</g></svg>'; }

/* ---------- a driver's mat: draw pile, gear stick, engine with its heat cards, discard; the played cards lie above ---------- */
function pile(cls, n, top, label) {
  return '<div class="pile ' + cls + '" aria-label="' + label + ': ' + plural(n, 'card') + '">' + (n ? card(top, n > 1 ? 'stack' : '') : '<span class="cd none"></span>') + '<small>' + label + (n && cls === 'deck' ? ' ' + n : '') + '</small></div>';
}
function gate(gear, opts, from) {   /* the gear stick: 1 and 3 up, 2 and 4 down, the knob stands in one of them */
  var h = '<div class="gate"' + (opts ? ' id="gears"' : '') + '><i class="slotline"></i>';
  for (var g = 1; g <= 4; g++) {
    var o = opts && opts.filter(function (x) { return x.g === g; })[0], tag = opts && g !== gear ? 'button' : 'span';   /* the stick stands in this one */
    h += '<' + tag + ' class="gb g' + g + (g === gear ? ' on' : '') + (opts && !o ? ' far' : '') + (from === g && from !== gear ? ' was' : '') + '" data-g="' + g + '"' + (opts ? ' aria-label="Gear ' + g + ': play ' + plural(g, 'card') + (o && o.cost ? ', costs 1 heat' : '') + '"' : '') + '>' + g + (o && o.cost && g !== gear ? '<em>' + FLAME + '</em>' : '') + '</' + tag + '>';
  }
  return h + '<span class="knob g' + gear + '">' + gear + '</span></div>';
}
function engine(n) { var h = ''; for (var k = 0; k < n; k++) h += card('H'); return '<div class="engine" aria-label="Engine: ' + plural(n, 'heat card') + '"><div class="heat">' + h + '</div><small>Engine' + (n ? '' : ': no heat') + '</small></div>'; }
function placesHtml(v, n) {   /* the cards above the gear stick: as many places as the gear */
  var h = ''; for (var k = 0; k < n; k++) { var c = v.cards[k]; h += '<span class="place">' + (c ? c.back ? card('back') : card(c.x, c.fresh ? 'turn' : '', c.x === 'X' ? c.v : null) : '') + '</span>'; } return h;
}
function sumOf(v) { var s = 0, any = 0; v.cards.forEach(function (c) { if (!c.back) { s += c.v; any = 1; } }); return any ? s + (v.adr || 0) : null; }
function rivalMat(i, full) {
  var c = G.cars[i], v = UI.vis[i], n = Math.max(v.cards.length, 0), s = sumOf(v), hide = UI.stage && UI.stage.hide.heat;
  return '<div class="mt">' + '<span class="who">' + carIcon(c.col) + '<b>' + esc(nameOf(i)) + '</b></span>' + (v.gone ? '<em class="st">home</em>' : v.ready ? '<em class="st">ready</em>' : '') + '<div class="places">' + placesHtml(v, n) + (s != null ? '<b class="sum">' + s + '</b>' : '') + '</div></div>' +
    (c.legend ? '' : '<div class="mb">' + (hide ? '' : pile('deck', v.deck, 'back', 'Draw')) + gate(v.gear) + (hide ? '' : engine(v.eng) + pile('disc', v.disc, v.top || 'back', 'Discard')) + '</div>' +
    (full ? '' : '<div class="mini"><span class="knob">' + v.gear + '</span>' + (hide ? '' : '<span class="cd H mh">' + v.eng + '</span>') + '</div>'));
}
function drawRivals() {
  if (!G) return; var R = G.cars.filter(function (c) { return c.i !== UI.seat; }), h = [[], []];
  R.forEach(function (c, k) { h[k % 2].push('<button class="mat rm' + (UI.act === c.i ? ' act' : '') + '" id="m' + c.i + '" data-car="' + c.i + '" style="--cc:' + COLS[c.col].hex + '" aria-label="' + esc(nameOf(c.i)) + ': gear ' + UI.vis[c.i].gear + ', ' + plural(UI.vis[c.i].eng, 'heat card') + '">' + rivalMat(c.i) + '</button>'); });
  $('#riv0').innerHTML = h[0].join(''); $('#riv1').innerHTML = h[1].join(''); $('#game').classList.toggle('solo', !R.length);
}
/* my own mat. o: {gear, from, opts (choosing), places, sum, acts (html of the buttons)} */
function drawMat(o) {
  var i = UI.seat, v = UI.vis[i], hide = UI.stage && UI.stage.hide, noH = hide && hide.heat; o = o || UI.matO || {}; UI.matO = o;
  var g = o.gear || v.gear, n = o.places != null ? o.places : Math.max(v.cards.length, 0), s = o.sum != null ? o.sum : sumOf(v);
  $('#mat').style.setProperty('--cc', COLS[G.cars[i].col].hex);
  $('#mat').innerHTML = '<div class="rowA"><div class="places" id="table">' + (o.cards || placesHtml(v, n)) + (s != null && s !== '' ? '<b class="sum" id="sum">' + s + '</b>' : '') + '</div><div class="acts" id="acts">' + (o.acts || '') + '</div></div>' +
    '<div class="rowB">' + (noH ? '' : pile('deck', v.deck, 'back', 'Draw')) + '<div class="gw">' + gate(g, o.opts, o.from) + '<small>Gear</small></div>' + (noH ? '' : engine(Math.max(0, v.eng - (o.paid || 0))) + pile('disc', v.disc, v.top || 'back', 'Discard')) + '</div>';
  $('#mat').classList.toggle('noheat', !!noH);
}
function drawHand(o) {   /* o: {sel: indexes lying on the mat (choosing) or raised (throwing away), raise, dead(x)} */
  o = o || {}; var v = UI.vis[UI.seat], sel = o.sel || [], h = '', n = 0;
  (v.hand || []).forEach(function (x, j) {
    if (sel.indexOf(j) >= 0 && !o.raise) return; n++;
    h += '<button class="cd ' + cardKind(x) + (o.live ? (x === 'H' || (o.raise && x === 'X') ? ' dead' : '') : ' still') + (sel.indexOf(j) >= 0 ? ' up' : '') + (o.hint && o.hint.indexOf(j) >= 0 ? ' hint' : '') + '" data-i="' + j + '" aria-label="' + esc(cardText(x)) + '">' + cardFace(x) + '</button>';
  });
  $('#hand').style.setProperty('--n', Math.max(7, n)); $('#hand').innerHTML = h;
}
function say(t, cls) { var m = $('#msg'); if (m.textContent !== t) m.textContent = t; m.className = cls || ''; }

/* ---------- a card in the air: the same card, from its place to its place ---------- */
function rectOf(x) { var e = typeof x === 'string' ? $(x) : x; if (!e) return null; var r = e.getBoundingClientRect ? e.getBoundingClientRect() : e; return r.width ? r : null; }
function fly(x, from, to, ms) {
  var a = rectOf(from), b = rectOf(to); if (!a || !b || noAnim()) return Promise.resolve();
  var d = document.createElement('div'); d.className = 'flyc'; d.innerHTML = card(x); d.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;--cw:' + a.width + 'px;width:' + a.width + 'px'; document.body.appendChild(d);
  var T = (ms || 550) * paceK(), big = b.width > a.width * 1.7, k = big ? 1 : b.width / a.width, dx = b.left + (big ? (b.width - a.width) / 2 : 0) - a.left, dy = b.top - a.top;
  d.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 26) + 'px) scale(' + (1 + k) / 2 * 1.1 + ')', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }], { duration: T, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
  return new Promise(function (r) { setTimeout(function () { d.remove(); r(); }, T); });
}

/* ================= the track board (SVG, world 2000 x 1200) ================= */
var MAP = { cam: null, W: 1, H: 1, tags: [], ghost: null };
function pathD(tk, a, b, lane) { var d = '', n = Math.max(1, Math.ceil((b - a) * 4)); for (var k = 0; k <= n; k++) { var q = tk.space(a + (b - a) * k / n, lane == null ? 0 : lane); if (lane == null) { q = tk.at((a + (b - a) * k / n + .5) * tk.seg); } d += (k ? 'L' : 'M') + q.x.toFixed(1) + ' ' + q.y.toFixed(1); } return d; }
function signXY(tk, k) {   /* the limit sign stands beside the road, on the side away from the board's middle unless that is off the board */
  var q = tk.at(k.idx * tk.seg), s = 1, best = null;
  [1, -1].forEach(function (d) { var x = q.x + Math.sin(q.a) * 122 * d, y = q.y - Math.cos(q.a) * 122 * d, m = 1e9; for (var i = 0; i < tk.dense.length; i += 3) m = Math.min(m, Math.hypot(tk.dense[i][0] - x, tk.dense[i][1] - y)); if (x < 50 || x > 1950 || y < 50 || y > 1150) m -= 400; if (!best || m > best.m + 4) best = { x: x, y: y, m: m, d: d, qx: q.x, qy: q.y }; });
  return best;
}
function buildMap() {
  var tk = T(G), d = tk.dense.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'Z', seed = 11, h = '';
  function rn() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function road(x, y) { var m = 1e9; for (var i = 0; i < tk.dense.length; i += 2) m = Math.min(m, Math.hypot(tk.dense[i][0] - x, tk.dense[i][1] - y)); return m; }
  h += '<rect x="-14" y="-6" width="2028" height="1224" rx="46" fill="#7a5a3a" opacity=".22"/><rect x="-14" y="-14" width="2028" height="1228" rx="46" fill="#fffaf0"/><rect width="2000" height="1200" rx="34" fill="#cfe3bb"/>';
  [[420, 330, 300, 130], [1300, 760, 380, 150], [900, 420, 260, 100], [1700, 300, 180, 90]].forEach(function (e) { h += '<ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '" fill="#d9eac8"/>'; });
  tk.list.forEach(function (k) { var q = tk.at(k.idx * tk.seg); h += '<circle cx="' + q.x + '" cy="' + q.y + '" r="118" fill="#eedcb0"/>'; });
  for (var n = 0, t = 0; n < 26 && t < 900; t++) { var x = 60 + rn() * 1880, y = 60 + rn() * 1080, r = 20 + rn() * 16; if (road(x, y) < 175) continue; n++; h += '<circle cx="' + (x + 5) + '" cy="' + (y + 7) + '" r="' + r + '" fill="#8fb27c" opacity=".55"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#a5cf92" stroke="#fff" stroke-width="4"/><circle cx="' + (x - r * .3) + '" cy="' + (y - r * .3) + '" r="' + r * .35 + '" fill="#c4e2b4"/>'; }
  h += '<g fill="none" stroke-linejoin="round"><path d="' + d + '" stroke="#fffaf0" stroke-width="142"/><path d="' + d + '" stroke="#8b8a90" stroke-width="122"/>';
  tk.list.forEach(function (k) { var a = pathD(tk, k.idx - 2, k.idx + 1); h += '<path d="' + a + '" stroke="#d9705c" stroke-width="142" stroke-dasharray="26 26"/><path d="' + a + '" stroke="#97898a" stroke-width="122"/>'; });
  h += '</g>';
  for (var i = 0; i < tk.N; i++) for (var ln = 0; ln < 2; ln++) { var q2 = tk.space(i, ln), L = tk.seg - 9; h += '<rect x="' + -L / 2 + '" y="-22" width="' + L + '" height="44" rx="8" transform="translate(' + q2.x.toFixed(1) + ' ' + q2.y.toFixed(1) + ') rotate(' + (q2.a * 57.2958).toFixed(1) + ')" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>'; }
  function across(at, cls) { var q = tk.at(at * tk.seg); return 'transform="translate(' + q.x + ' ' + q.y + ') rotate(' + q.a * 57.2958 + ')"'; }
  tk.list.forEach(function (k) { h += '<path d="M0-62V62" stroke="#fff" stroke-width="13" ' + across(k.idx) + '/><path d="M0-62V62" stroke="#c8452f" stroke-width="7" ' + across(k.idx) + '/>'; });
  h += '<g ' + across(0) + '>'; for (var r2 = 0; r2 < 6; r2++) for (var c2 = 0; c2 < 2; c2++) h += '<rect x="' + (c2 * 11 - 11) + '" y="' + (r2 * 20.4 - 61) + '" width="11" height="20.4" fill="' + ((r2 + c2) % 2 ? '#fff' : '#3b3a3f') + '"/>'; h += '</g>';
  MAP.flagAt = null;
  if (UI.stage && UI.stage.goal && UI.stage.goal < tk.N) MAP.flagAt = UI.stage.goal; else MAP.flagAt = 0;
  if (MAP.flagAt) { h += '<path d="M0-62V62" stroke="#fff" stroke-width="12" stroke-dasharray="14 10" ' + across(MAP.flagAt) + '/>'; }
  h += '<g id="mTrail" fill="none" stroke-linecap="round"></g><g id="mPath" fill="none" stroke-linecap="round"></g><g id="mSigns"></g><g id="mGhost"></g><g id="mCars"></g>';
  $('#map').innerHTML = h;
  var sg = tk.list.map(function (k) { var p = signXY(tk, k); return '<g class="sign" data-x="' + p.x + '" data-y="' + p.y + '" data-idx="' + k.idx + '"><circle r="46" fill="#fff" stroke="#c8452f" stroke-width="12"/><text dy=".36em" text-anchor="middle" font-size="62" font-weight="700" fill="#3b2f26">' + climit(G, k.limit) + '</text></g>'; }).join('');
  var fq = tk.at((MAP.flagAt || 0) * tk.seg); sg += '<g class="sign" data-x="' + (fq.x + Math.sin(fq.a) * 110) + '" data-y="' + (fq.y - Math.cos(fq.a) * 110) + '"><path d="M-30 44V-46" stroke="#4a3b2e" stroke-width="9"/><path d="M-26-46H40V0H-26Z" fill="#fff" stroke="#4a3b2e" stroke-width="5"/><path d="M-26-46H-4V-23H-26ZM18-46H40V-23H18ZM-4-23H18V0H-4Z" fill="#4a3b2e"/></g>';
  $('#mSigns').innerHTML = sg;
  $('#mCars').innerHTML = G.cars.map(function (c) { return '<g class="car" id="car' + c.i + '" data-car="' + c.i + '"><g class="cz"><ellipse class="ring" rx="60" ry="37" fill="#fff" fill-opacity=".0" stroke="none"/><g transform="translate(4 6)" opacity=".25">' + CARS[c.col % 6]('#000') + '</g><g stroke="#fff" stroke-width="' + (c.i === UI.seat ? 9 : 5) + '" paint-order="stroke" stroke-linejoin="round">' + carBody(c.col) + '</g></g></g>'; }).join('');
  G.cars.forEach(function (c) { placeCar(c.i); }); sizeMap();
}
function laneFor(i, s) { var N = T(G).N, used = {}; UI.vis.forEach(function (v, k) { if (k !== i && !v.gone && Math.round(v.dest != null ? v.dest : v.p) % N === s % N) used[v.dest != null ? v.destLane : v.lane] = 1; }); return used[0] ? 1 : 0; }
function carXY(i) { var tk = T(G), v = UI.vis[i], a = tk.space(v.p, 0), b = tk.space(v.p, 1), l = v.lane || 0; return { x: a.x + (b.x - a.x) * l, y: a.y + (b.y - a.y) * l, a: a.a }; }
function placeCar(i) {
  var e = $('#car' + i), v = UI.vis[i]; if (!e) return; if (v.gone) { e.style.display = 'none'; return; } e.style.display = '';
  var q = carXY(i); e.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + (q.a * 57.2958 + (v.rot || 0)).toFixed(1) + ')');
  if (overview()) spread();
}
function overview() { return UI.whole && !isWide() && !!MAP.cam; }
function spread() {   /* the whole track on a phone: cars that would lie on each other step apart */
  var P = []; UI.vis.forEach(function (v, i) { var e = $('#car' + i); if (e && !v.gone) { var q = carXY(i); P.push({ e: e, x: q.x, y: q.y, a: q.a * 57.2958 + (v.rot || 0) }); } });
  var min = 30 / MAP.cam.s;
  for (var n = 0; n < 12; n++) for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
    var dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy); if (d >= min) continue; if (d < 1) { dx = 0; dy = d = 1; }
    var k = (min - d) / 2 / d; P[i].x -= dx * k; P[i].y -= dy * k; P[j].x += dx * k; P[j].y += dy * k;
  }
  P.forEach(function (p) { p.e.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + p.a.toFixed(1) + ')'); });
}
function ringCar(i) { document.querySelectorAll('.car .ring').forEach(function (r) { r.setAttribute('stroke', 'none'); r.setAttribute('fill-opacity', 0); }); var e = $('#car' + i + ' .ring'); if (e) { e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', 5); e.setAttribute('fill-opacity', .45); e.parentNode.parentNode.parentNode.appendChild(e.parentNode.parentNode); } }

/* ---------- the camera: whole board on a wide screen, my stretch on a phone. It moves only when something is off screen ---------- */
function sizeMap() { var r = $('#mapw').getBoundingClientRect(); MAP.W = Math.max(50, r.width); MAP.H = Math.max(50, r.height); if (G) lookAtMe(true); }
function wholeFit() { return Math.min(MAP.W / 2040, MAP.H / 1240); }
function isWide() { return matchMedia('(min-width:900px) and (min-aspect-ratio:5/4)').matches; }   /* the same line as in head.html */
function wholeCam() { if (isWide()) return { x: 1000, y: 600, s: wholeFit() }; var k = Math.min(MAP.W / 2040, (MAP.H - 52) / 1240); return { x: 1000, y: 600 + 26 / k, s: k }; }   /* phone: the two buttons stay off the track */
function zoom() { return Math.max(43, MAP.W / 9.2) / T(G).seg; }   /* the phone's one and only scale: about nine spaces wide. The table never grows or shrinks by itself */
function frameOf(pts, must) {   /* centre the points; must = the point that has to be on screen */
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, s = zoom(), hw = MAP.W / 2 / s, hh = MAP.H / 2 / s, px = 38 / s, py = 40 / s; pts.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
  var cl = function (v, h, max) { return 2 * h > max + 80 ? max / 2 : Math.max(h - 40, Math.min(max + 40 - h, v)); }, keep = function (v, m, h, p) { return Math.max(m - h + p, Math.min(m + h - p, v)); };
  return { x: cl(keep((x0 + x1) / 2, must.x, hw, px), hw, 2000), y: Math.max(hh - 40, Math.min(1225 + 25 / s - hh, keep((y0 + y1) / 2, must.y - 25 / s, hh - 25 / s, py) + 25 / s)), s: s };   /* the lowest 50 px carry the two buttons */
}
function setCam(c, ms) {
  var a = MAP.cam, b = c; if (MAP.raf) { cancelAnimationFrame(MAP.raf); MAP.raf = 0; if (MAP.camDone) { MAP.camDone(); MAP.camDone = null; } }
  if (!a || !ms || noAnim()) { applyCam(b); return Promise.resolve(); }
  return new Promise(function (res) { var t0 = performance.now(), T0 = ms * paceK(); MAP.camDone = res; (function f(now) { var t = Math.min(1, (performance.now() - t0) / T0), e = t * t * (3 - 2 * t); applyCam({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s + (b.s - a.s) * e }); if (t < 1) MAP.raf = requestAnimationFrame(f); else { MAP.raf = 0; MAP.camDone = null; res(); } })(); });
}
function applyCam(c) {
  MAP.cam = c; var w = MAP.W / c.s, h = MAP.H / c.s; $('#map').setAttribute('viewBox', (c.x - w / 2).toFixed(1) + ' ' + (c.y - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
  var kc = Math.max(1, (overview() ? 44 : 34) / (92 * c.s)), ks = Math.max(.8, 19 / (46 * c.s));   /* a car is never shorter than 34 px (44 in the overview), a sign never smaller than 38 */
  document.querySelectorAll('#map .cz').forEach(function (e) { e.setAttribute('transform', 'scale(' + kc.toFixed(3) + ')'); });
  document.querySelectorAll('#mSigns .sign').forEach(function (e) { e.setAttribute('transform', 'translate(' + e.dataset.x + ' ' + e.dataset.y + ') scale(' + ks.toFixed(3) + ')'); });
  var nc = overview() && nextCorner(Math.round(UI.vis[UI.seat].p)), idx = nc && (Math.round(UI.vis[UI.seat].p) + nc.d) % T(G).N;
  document.querySelectorAll('#mSigns .sign[data-idx]').forEach(function (e) { e.style.display = overview() && +e.dataset.idx !== idx ? 'none' : ''; });
  UI.vis.forEach(function (v, i) { placeCar(i); });
  drawTags();
}
function seen(q, pad) { var c = MAP.cam; return Math.abs(q.x - c.x) * c.s < MAP.W / 2 - pad && (c.y - q.y) * c.s < MAP.H / 2 - pad && (q.y - c.y) * c.s < MAP.H / 2 - pad - 44; }
function myStretch(i) {   /* my car, the road I can reach next and the next corner */
  var v = UI.vis[i], tk = T(G), pts = [carXY(i)], nc = nextCorner(Math.round(v.p)), far = Math.max(5, Math.min(9, nc ? nc.d + 2 : 6)); for (var k = 1; k <= far; k++) pts.push(tk.space(v.p + k, 0));
  if (nc && nc.d <= 10) { var kk = tk.list.filter(function (q) { return q.idx === (Math.round(v.p) + nc.d) % tk.N; })[0]; if (kk) pts.push(signXY(tk, kk)); }
  return frameOf(pts, pts[0]);
}
function lookAtMe(cut) { if (!G || !UI.vis[UI.seat]) return Promise.resolve(); return setCam(isWide() || UI.whole ? wholeCam() : myStretch(UI.seat), cut ? 0 : 700); }
function stretch(a, b) { var tk = T(G), pts = []; for (var k = a; k <= b; k++) pts.push(tk.space(k, 0)); return pts; }
function lookAt(a, b, ms) {   /* a car on space a will drive to b. Before it starts: one pan if anything is off screen. ms = it is driving now: glide along if its goal is off screen */
  if (isWide() || UI.whole) return Promise.resolve(); var pts = stretch(a, Math.max(a, b)); if (pts.every(function (q) { return seen(q, 26); })) return Promise.resolve();
  if (ms) return setCam(frameOf(pts, pts[pts.length - 1]), ms); return seen(pts[0], 12) && !fits(pts) ? Promise.resolve() : setCam(frameOf(pts, pts[0]), 700);
}
function peek(a, b) {   /* before a move: show as far towards b as the view allows, my car (at a) stays on screen */
  if (isWide() || UI.whole) return Promise.resolve(); var pts = stretch(a, Math.max(a, b)); return pts.every(function (q) { return seen(q, 26); }) ? Promise.resolve() : setCam(frameOf(pts, pts[0]), 500);
}
function fits(pts) { var x = pts.map(function (p) { return p.x; }), y = pts.map(function (p) { return p.y; }), s = zoom(); return (Math.max.apply(null, x) - Math.min.apply(null, x)) * s < MAP.W - 60 && (Math.max.apply(null, y) - Math.min.apply(null, y)) * s < MAP.H - 60; }
function nextCorner(pos) { var tk = T(G), N = tk.N; for (var d = 1; d <= N; d++) { var l = tk.corners[(pos + d) % N]; if (l) return { d: d, limit: climit(G, l), p: pos + d }; } return null; }

/* ---------- notes on the board: what a corner costs, names. They follow the camera and keep clear of the edges ---------- */
function drawTags() {
  var c = MAP.cam, box = $('#tags'); if (!c || !G) return; var list = overview() ? nextOnly() : MAP.tags.slice(), h = '';
  list.forEach(function (t, k) { h += '<span class="tag ' + (t.cls || '') + '" data-k="' + k + '">' + esc(t.txt) + '</span>'; }); if (box._h !== h) { box.innerHTML = h; box._h = h; }
  var put = [], low = isWide() ? 5 : 56;   /* on the phone the two buttons lie on the lower edge */
  list.forEach(function (t, k) {
    var e = box.children[k], w = e.offsetWidth, hh = e.offsetHeight, r = 46 * Math.max(.8 * c.s, 19 / 46) + 9, sx = 0, sy = t.dy || 0; if (t.side) { if (Math.abs(t.side[0]) > Math.abs(t.side[1])) sx = (r + w / 2) * Math.sign(t.side[0]); else sy = (r + hh / 2) * Math.sign(t.side[1]); }
    var x = (t.x - c.x) * c.s + MAP.W / 2 + sx - w / 2, y = (t.y - c.y) * c.s + MAP.H / 2 + sy - hh / 2;
    x = Math.max(5, Math.min(MAP.W - w - 5, x)); y = Math.max(5, Math.min(MAP.H - hh - low, y));
    for (var g = 0; g < 6; g++) { var o = put.filter(function (r) { return x < r.x + r.w + 4 && x + w > r.x - 4 && y < r.y + r.h + 3 && y + hh > r.y - 3; })[0]; if (!o) break; y = o.y + o.h + 4; if (y + hh > MAP.H - low) y = Math.min.apply(null, put.map(function (r) { return r.y; })) - hh - 4; }
    put.push({ x: x, y: y, w: w, h: hh }); e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; e.style.visibility = (t.x - c.x) * c.s + MAP.W / 2 < -260 || (t.x - c.x) * c.s > MAP.W / 2 + 260 || (t.y - c.y) * c.s + MAP.H / 2 < -260 || (t.y - c.y) * c.s > MAP.H / 2 + 260 ? 'hidden' : '';
  });
}
function nextOnly() {   /* overview: only the next corner's limit is named */
  var pos = Math.round(UI.vis[UI.seat].p), nc = nextCorner(pos), k = nc && T(G).list.filter(function (z) { return z.idx === (pos + nc.d) % T(G).N; })[0]; return k ? [cornerTag(k, 'Limit ' + nc.limit, 'name')] : [];
}
function cornerTag(k, txt, cls) { var p = signXY(T(G), k); return { x: p.x, y: p.y, side: [p.x - p.qx, p.y - p.qy], txt: txt, cls: cls }; }   /* beside the sign, on the side away from the road */
function carTag(i, txt, cls) { var q = carXY(i); return { x: q.x, y: q.y, dy: -34, txt: txt, cls: cls }; }
function setTags(a) { MAP.tags = a || []; drawTags(); }
/* the ghost: where my car would stop, with the road it would take. p = {i, from, to, stop (spin), label} */
function ghost(p) {
  var g = $('#mGhost'), pa = $('#mPath'); if (!g) return; MAP.ghost = p; if (!p || p.to <= p.from) { g.innerHTML = ''; pa.innerHTML = ''; return; }
  var tk = T(G), ln = laneFor(p.i, p.to), q = tk.space(p.to, ln), col = COLS[G.cars[p.i].col].hex, k = MAP.cam ? Math.max(1, 34 / (92 * MAP.cam.s)) : 1;
  pa.innerHTML = '<path d="' + pathD(tk, p.from + .55, p.to - .3, ln) + '" stroke="#fff" stroke-width="15" stroke-dasharray="2 30"/><path d="' + pathD(tk, p.from + .55, p.to - .3, ln) + '" stroke="' + col + '" stroke-width="9" stroke-dasharray="2 30"/>';
  g.innerHTML = '<g transform="translate(' + q.x + ' ' + q.y + ') rotate(' + q.a * 57.2958 + ')"' + (p.tap ? ' class="gtap" id="ghostCar"' : '') + '><rect x="' + (-tk.seg / 2 + 2) + '" y="-25" width="' + (tk.seg - 4) + '" height="50" rx="9" fill="#fff" fill-opacity=".55" stroke="' + col + '" stroke-width="5" stroke-dasharray="12 8"/><g class="cz" transform="scale(' + k + ')" opacity=".62">' + carBody(G.cars[p.i].col) + '</g></g>';
}
function trail(i, a, b) { if (b <= a) return; $('#mTrail').insertAdjacentHTML('beforeend', '<path d="' + pathD(T(G), a, b, UI.vis[i].lane ? 1 : 0) + '" stroke="' + COLS[G.cars[i].col].hex + '" stroke-width="10" opacity=".45"/>'); }
function clearTrails() { if ($('#mTrail')) $('#mTrail').innerHTML = ''; }
function follow(i) {   /* phone: the camera may not run ahead of my moving car */
  var c = MAP.cam; if (!c || isWide() || UI.whole) return; var q = carXY(i), hw = (MAP.W / 2 - 40) / c.s, up = (MAP.H / 2 - 36) / c.s, dn = (MAP.H / 2 - 70) / c.s;
  var x = Math.max(q.x - hw, Math.min(q.x + hw, c.x)), y = Math.max(q.y - dn, Math.min(q.y + up, c.y)); if (x !== c.x || y !== c.y) applyCam({ x: x, y: y, s: c.s });
}
/* the car drives along the road, one even move */
function drive(i, to, ms) {
  var v = UI.vis[i], from = v.p, l0 = v.lane || 0, l1 = laneFor(i, to), D = Math.abs(to - from); if (noAnim() || !D) { v.p = to; v.lane = l1; placeCar(i); return Promise.resolve(); }
  v.dest = to; v.destLane = l1; return new Promise(function (res) { var x = 0, t = performance.now(), tick = 0; (function f() {
    var n = performance.now(); x = Math.min(1, x + (n - t) / (ms * paceK())); t = n; var e = x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); v.p = from + (to - from) * e; v.lane = l0 + (l1 - l0) * Math.min(1, e * 1.5);
    if (Math.floor(e * D) > tick) { tick = Math.floor(e * D); if (i === UI.seat) sfx('tick'); }
    if (x >= 1) { v.p = to; v.lane = l1; delete v.dest; } placeCar(i); if (i === UI.seat) follow(i); if (x < 1) requestAnimationFrame(f); else res(); })(); });
}

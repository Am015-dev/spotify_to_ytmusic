// The table as one sees it: layout for both sizes, the planet, mats, hand, signs, windows. No rules here (engine.js) and no turn flow (play.js).
var $ = function (id) { return document.getElementById(id); }, A = OHART, C = OH.CARDS, RL = ['mc', 'steel', 'ti', 'plant', 'energy', 'heat'];
var UI = { lv: 'normal', speed: 'calm', sound: true, busy: false, sel: null, hold: null, undo: [], steps: [], ring: {}, fg: 0, on: false, note: '', idea: null };
function P0() { return OH.G.pl[0]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function pc(p) { return '--pc:' + ['#c8431f', '#1f7f77', '#6b4bb8', '#a06d08', '#2b63b4'][p]; }
function chip(p, t) { return '<span class="ch" style="' + pc(p) + '">' + t + '</span>'; }
function sgn(n) { return (n < 0 ? '' : '+') + n; }
function tagsOf(p) { var o = {}; OH.TAGS_.forEach(function (t) { var n = OH.tagCount(p, t); if (n) o[t] = n; }); return o; }
OH.TAGS_ = OH.TAGS;
// the sentence of a card with its condition in words
function reqSay(q) {
  var o = []; if (!q) return ''; if (q.eaten) o.push('somebody to have lost plants to a rival this generation'); if (q.resKinds) o.push(q.resKinds + ' different kinds of resources'); if (q.shoreCity) o.push(q.shoreCity === 'any' ? 'any city beside an ocean' : 'a city of yours beside an ocean'); [['temp', '°'], ['oxy', ' % oxygen'], ['ocean', ' oceans'], ['sister', ' % on Zohra']].forEach(function (x) { var v = q[x[0]]; if (v) o.push(v.max !== undefined ? 'at most ' + v.max + x[1] : v.min + x[1].replace('oceans', v.min === 1 ? 'ocean' : 'oceans')); });
  for (var t in q.tags || {}) o.push(q.tags[t] + ' ' + t + ' tag' + (q.tags[t] > 1 ? 's' : '')); for (var r in q.prod || {}) o.push(A.RES[r].one + ' production'); if (q.citiesAll) o.push(q.citiesAll + ' cities in play'); if (q.greeneries) o.push(q.greeneries > 1 ? q.greeneries + ' greeneries of yours' : 'a greenery of yours'); if (q.floaters) o.push(q.floaters + ' floaters'); if (q.party) o.push(OH.MAP.PARTY[q.party].name + ' in power, or 2 delegates of yours there'); if (q.chair) o.push('you to be chairman'); if (q.nopass) o.push('that nobody has passed yet'); if (q.coup) o.push('a party led by you and a neutral chairman'); if (q.outposts) o.push(q.outposts.max !== undefined ? 'at most ' + q.outposts.max + ' outpost of yours' : 'an outpost of yours'); if (q.citiesMine) o.push(q.citiesMine > 1 ? q.citiesMine + ' cities of yours' : 'a city of yours'); if (q.leads) o.push(q.leads + ' parties led by you'); if (q.tr) o.push('a rating of ' + q.tr);
  return 'Needs ' + o.join(' and ') + '. ';
}
function say(c) { return esc(reqSay(c.req) + c.text); }
function opsSay(l, c) { return l.map(function (o) { var k = c.res || o.kind, n = o.n || 1, r = o.r && (o.r === 'mc' || o.r === 'plant' ? A.RES[o.r].one + (n > 1 ? 's' : '') : A.RES[o.r].name), t = function (k) { return n + ' ' + k + (n > 1 && k !== 'science' ? 's' : ''); }; return { nothing: 'Do nothing', closedown: 'close this company', lose: 'Pay ' + n + ' ' + r + (o.pay ? ' (steel helps)' : ''), fine: 'Pay ' + n + ' credits', spend: 'take ' + t(o.kind) + ' from a card', temp: 'raise the temperature ' + n + (n > 1 ? ' steps' : ' step'), oxy: 'raise oxygen ' + n + (n > 1 ? ' steps' : ' step'), sister: 'raise Zohra ' + n + (n > 1 ? ' steps' : ' step'), tr: '+' + n + ' rating', gain: 'Gain ' + n + ' ' + r, prod: '+' + n + ' ' + (o.r && A.RES[o.r].one || r) + ' production', rres: 'Remove up to ' + n + ' ' + r, steal: 'Steal up to ' + n + ' ' + r, rcard: 'Remove up to ' + t(o.kind), draw: 'draw ' + n + ' card' + (n > 1 ? 's' : ''), useres: 'Take ' + t(k) + ' from here', addres: o.to === 'self' ? 'Add ' + t(k) + ' here' : o.to === 'played' ? 'Add 1 to the card just played' : 'Add ' + t(o.kind || 'thing') + ' to a' + (o.tag ? ' ' + o.tag : '') + ' card' }[o.op]; }).join(' and '); }   // one choice in words
// ---------- layout ----------
var L = {};
function box(id, x, y, w, h) { var s = $(id).style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; if (h) s.height = h + 'px'; else s.height = ''; }
function layout(m) {
  m = m || GXV.now(); var W = Math.round(m.w), H = Math.round(m.h), cs = getComputedStyle(document.documentElement), st = parseFloat(cs.getPropertyValue('--sat')) || 0, sb = parseFloat(cs.getPropertyValue('--sab')) || 0;
  var wide = W > H && H >= 560, b = document.body; b.classList.toggle('wide', wide); b.classList.toggle('tall', !wide); b.classList.toggle('side', W > H && !wide);
  L.wide = wide; L.W = W; L.H = H; var root = document.documentElement.style;
  if (wide) {
    var S = Math.max(.66, Math.min(1.45, Math.min(W / 2048, H / 1085))), f = Math.max(14.5, Math.round(17 * S)), rh = Math.round(108 * S + 12), bh = Math.round(258 * S + 18), lh = 60, d = Math.round(H - rh - bh - lh - 26), bw = Math.max(258, Math.round(250 * S + 40));
    root.setProperty('--f', f + 'px'); root.setProperty('--cw', Math.round(150 * S + 8) + 'px'); root.setProperty('--mw', Math.round(Math.max(84, 104 * S)) + 'px');
    var side = Math.round((W - d) / 2 - 22);
    box('riv', bw, 8, W - bw - 10, rh - 8); box('pl', (W - d) / 2, rh + 8, d, d);
    box('left', 10, rh + 8, side, d + lh + 6); box('right', W - side - 10, rh + 8, side, d + lh + 6);
    box('line', (W - d) / 2 - 8, rh + d + 14, d + 16, lh); var mw = Math.round(Math.min(W * .37, 760 * S + 60)); box('mat', 10, H - bh - 2, mw, bh - 8);
    box('hand', mw + 24, H - bh + 6, W - mw - 40, bh - 6); L.cx = W / 2; L.cy = rh + 8 + d / 2; L.R = d * .45;
  } else {
    root.setProperty('--f', '16px'); var top = st + 44, riv = 54, line = 56, mat = 58, d2 = Math.min(W, H - top - riv - line - mat - sb - 122), hand = Math.max(110, Math.min(184, H - top - riv - d2 - line - mat - sb - 8));
    root.setProperty('--cw', Math.round((hand - 16) / 1.42) + 'px');
    box('riv', 4, top, W - 8, riv - 2); box('pl', (W - d2) / 2, top + riv, d2, d2); var y = top + riv + d2; box('line', 4, y + 2, W - 8, line - 4); box('mat', 4, y + line + 2, W - 8, mat - 4); box('hand', 0, y + line + mat + 2, W, H - (y + line + mat + 2) - sb); L.cx = W / 2; L.cy = top + riv + d2 / 2; L.R = d2 * .45;
  }
  if (b.classList.contains('t')) {   // title: the planet beside (laptop) or above (phone) the words, never under them
    var d3 = wide ? Math.min(H * .78, W * .44) : Math.min(W * .8, H - 460); L.cx = wide ? W * .3 : W / 2; L.cy = wide ? H * .47 : 104 + d3 / 2; L.R = d3 * .45; box('pl', L.cx - d3 / 2, L.cy - d3 / 2, d3, d3); $('title').style.cssText = wide ? 'left:' + W * .54 + 'px;right:' + W * .06 + 'px' : '--gap:' + (d3 + 24) + 'px';
  }
  var w = $('world'); w.setAttribute('viewBox', '0 0 ' + W + ' ' + H); var key = [W, H, Math.round(L.cx), Math.round(L.cy)].join(); if (L.key !== key) { L.key = key; w.innerHTML = (UI.look === 'scifi' ? A.orbit : A.scene)(W, H, L.cx, L.cy, L.R); }
  if (UI.on) render();
}
// ---------- the planet ----------
var BON = { energy: 'energy', dele: 'council', any: 'swap', warm: 'warm', post: 'post', heat: 'heat', pole: 'pole', steel: 'steel', ti: 'ti', plant: 'plant', card: 'card' };
function hexK() { return OH.MAP.R > 4 ? .87 : 1; }   // the wide plain has 91 spaces: each a little smaller
function hexXY(s) { var S = OH.MAP.spaces[s], k = hexK(); return [19.05 * k * (S.q + S.r / 2), 16.5 * k * S.r]; }
function pol(a, r) { a = a * Math.PI / 180; return [(Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1)]; }
function mapCube(k, x, y) {
  if (k === 'pole' || k === 'warm' || k === 'post') return '<g transform="translate(' + x + ' ' + y + ')"><g transform="translate(-4.600 -7.500)" style="color:' + (k === 'pole' ? '#bfe6f4' : '#ffe3a0') + '">' + A.gl({ pole: 'ocean', warm: 'temp', post: 'outpost' }[k]).replace('class="gl"', 'width="9.2" height="9.2"') + '</g><rect x="-5" y="1.500" width="10" height="6" rx="3" fill="#f0b92f" stroke="#2a1a22" stroke-width=".5"/><text y="6.300" text-anchor="middle" font-size="5" font-weight="700" fill="#3a2405">-' + { pole: 6, warm: 4, post: 5 }[k] + '</text></g>';
  var c = k === 'card' ? ['#fff3d2', '#6b4a2a'] : k === 'council' ? ['#e9e2cf', '#5a2a5a'] : k === 'swap' ? ['#fff', '#2a1a22'] : [A.RES[k].col, '#fff'];
  return '<g transform="translate(' + (x - 3) + ' ' + (y - 3) + ')"><rect width="6" height="6" rx="1.2" fill="' + c[0] + '" stroke="#2a1a22" stroke-width=".5"/><svg x=".6" y=".6" width="4.8" height="4.800" style="color:' + c[1] + '">' + A.gl(k).replace('class="gl"', 'width="4.8" height="4.8"') + '</svg></g>';
}
function mapSVG() {
  var G = OH.G, s = '<defs><radialGradient id="plg" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#f2a062"/><stop offset=".5" stop-color="#cf6236"/><stop offset=".85" stop-color="#8f3523"/><stop offset="1" stop-color="#5a2020"/></radialGradient><clipPath id="plc"><circle r="92"/></clipPath></defs>' + (UI.look === 'scifi' ? '<circle r="104" fill="#0a1828" stroke="#4a93b0" stroke-width=".8"/><circle r="93.5" fill="#050b14" stroke="#7fe9f7" stroke-width=".8"/>' : '<circle r="103" fill="rgba(42,14,20,.72)"/><circle r="93.5" fill="#2a1a22"/>') + '<circle r="92" fill="url(#plg)"/>', i, a;
  var land = { a: '<ellipse cx="-8" cy="14" rx="62" ry="44" fill="#9a4a34"/><ellipse cx="-8" cy="16" rx="46" ry="31" fill="#b5623e"/><path d="M-95-40Q-40-70 20-48T95-58V-95H-95z" fill="#8f3f30"/><path d="M-52 74Q0 58 52 74L40 96H-40z" fill="#e9f3f2"/>', b: '<path d="M-95-10L-60-52-34-18-12-60 14-22 40-56 62-20 95-46V-95H-95z" fill="#8a3a33"/><path d="M-95 44Q-40 26 0 42T95 34V60Q30 74-20 62T-95 72z" fill="#c9784a"/><ellipse cx="-58" cy="-30" rx="12" ry="5" fill="#6d2a2a"/><ellipse cx="0" cy="88" rx="40" ry="12" fill="#e9f3f2"/>',
    c: '<ellipse cx="4" cy="-6" rx="84" ry="52" fill="#d98a52"/><ellipse cx="10" cy="-2" rx="58" ry="32" fill="#e8a468"/><path d="M-95 52Q-40 40 10 54T95 46V95H-95z" fill="#9a4630"/><circle cx="-52" cy="-52" r="11" fill="#a8523a"/><ellipse cx="0" cy="88" rx="40" ry="12" fill="#e9f3f2"/>',
    d: '<ellipse cx="0" cy="0" rx="78" ry="78" fill="#7d4a46"/><ellipse cx="0" cy="0" rx="56" ry="56" fill="#a9b9bd"/><ellipse cx="0" cy="0" rx="30" ry="28" fill="#eef7f7"/><path d="M-26 6Q-4-8 24 4" stroke="#a9c4c8" stroke-width="3" fill="none"/><ellipse cx="0" cy="88" rx="40" ry="12" fill="#e9f3f2"/>',
    e: '<path d="M-95-30Q-30-46 20-30T95-38V30Q30 44-20 32T-95 40z" fill="#bd6a40"/><path d="M-95-6Q-30-18 30-4T95-10V12Q30 22-30 12T-95 16z" fill="#dc9660"/><ellipse cx="0" cy="-90" rx="52" ry="16" fill="#e9f3f2"/><ellipse cx="0" cy="88" rx="40" ry="12" fill="#e9f3f2"/>',
    f: '<path d="M-95 6L-70-30-48-4-22-44 4-8 30-38 56-6 76-26 95 0V-95H-95z" fill="#7c3a34"/><path d="M-95 20L-60-6-30 18 0-4 34 20 66 0 95 18V40H-95z" fill="#a4553a"/><ellipse cx="0" cy="90" rx="58" ry="15" fill="#e9f3f2"/>' }[OH.MAP.id];
  if (land) s += '<g clip-path="url(#plc)" opacity=".6">' + land + '</g>'; else s += '<g clip-path="url(#plc)" opacity=".55"><path d="M-95-30Q-40-60 10-42T95-50V-95H-95z" fill="#e0834c"/><path d="M-95 30Q-30 12 20 30T95 22V60Q20 80-40 62T-95 66z" fill="#a8482c"/><ellipse cx="30" cy="-14" rx="16" ry="6" fill="#9a3f28"/><ellipse cx="-44" cy="6" rx="11" ry="4.5" fill="#9a3f28"/><ellipse cx="0" cy="88" rx="40" ry="12" fill="#e9f3f2"/><ellipse cx="0" cy="-91" rx="44" ry="11" fill="#e9f3f2"/></g>';
  // tracks round the planet: temperature left, oxygen right, seas below
  var pip = function (ang, on, big, col) { var q = pol(ang, 98); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (big ? 3 : 2) + '" fill="' + (on ? col : '#5c3a3a') + '" stroke="' + (big ? '#fff3c4' : '#1d0f12') + '" stroke-width="' + (big ? .9 : .5) + '"/>'; };
  var TN = (OH.TEMP_MAX + 30) / 2, ON = OH.OXY_MAX, WN = OH.OCEAN_MAX, LM = OH.MAP.LIM;
  for (i = 0; i <= TN; i++) { a = 132 + i * 114 / TN; var t = -30 + i * 2; s += pip(a, G.temp >= t, LM.t[t], '#ff7a3a'); if (G.temp === t) var tp = a; }
  for (i = 0; i <= ON; i++) { a = 48 - i * 114.1 / ON; s += pip(a, G.oxy >= i, LM.o[i], '#62d0b8'); if (G.oxy === i) var op = a; }
  var peg = function (ang, col) { var q = pol(ang, 98); return '<g transform="translate(' + q[0] + ' ' + q[1] + ')"><rect x="-4.200" y="-4.200" width="8.400" height="8.400" rx="1.500" fill="#fff" stroke="#1d0f12" stroke-width=".8"/><rect x="-2.300" y="-2.300" width="4.600" height="4.600" rx="1" fill="' + col + '"/></g>'; };
  s += peg(tp, '#d8452a') + peg(op, '#2f7f78');
  for (i = 0; i < WN; i++) { var q = pol(112 - i * 44 / (WN - 1), 98); s += '<path transform="translate(' + q[0] + ' ' + q[1] + ') scale(.3)" d="' + A.HEX + '" fill="' + (i < G.oceans ? '#3fa0d8' : '#5c3a3a') + '" stroke="#e8f8fc" stroke-width="' + (i < G.oceans ? 1.500 : .6) + '"/>'; }
  var pend = G.pending && G.pending.d.spaces && G.pending.p === 0 ? G.pending.d.spaces : [];
  OH.MAP.order.forEach(function (id) {
    var S = OH.MAP.spaces[id], xy = hexXY(id), T = G.tiles[id], tgt = pend.indexOf(id) >= 0;
    s += '<g class="hex' + (S.ocean ? ' oc' : '') + (S.volcanic ? ' vo' : '') + (S.reserved ? ' rs' : '') + (tgt ? ' tgt' : '') + (UI.sel === id ? ' sel' : '') + '" data-s="' + id + '" transform="translate(' + xy[0] + ' ' + xy[1] + ')' + (hexK() < 1 ? ' scale(' + hexK() + ')' : '') + '"' + (tgt ? ' role="button" tabindex="0" aria-label="Place here: ' + esc(spaceSay(id)) + '"' : '') + '>';
    if (T) s += '<g class="' + (UI.fresh === id ? 'drop' : '') + '">' + A.tile(T.t, T.card) + '</g>';
    else { s += '<path class="ho" d="' + A.HEX + '"/>'; var n = S.bonus.length; S.bonus.forEach(function (b, k) { s += mapCube(BON[b], (k - (n - 1) / 2) * (n > 2 ? 5.700 : 7), 0); }); if (!n && S.ocean) s += '<g style="color:#bfe6f4" opacity=".8" transform="translate(-4 -4)">' + A.gl('ocean').replace('class="gl"', 'width="8" height="8"') + '</g>'; if (S.volcanic) s += '<path d="M-3-4.500L-1.200-8h2.400L3-4.500z" fill="#ff8a4a" stroke="#2a1a22" stroke-width=".4"/>'; if (S.reserved && UI.sel !== id) s += '<g style="color:#fff" transform="translate(-3.500 -9.500)">' + A.gl('city').replace('class="gl"', 'width="7" height="7"') + '</g>'; }
    if (T && tgt) s += '<path class="tlit" d="' + A.HEX + '"/>';
    if (UI.ring['s:' + id]) s += '<path class="ringed" d="' + A.HEX + '"/>';
    s += '</g>';
  });
  for (var tk in G.tiles) { var To = G.tiles[tk].o; if (To === -1 || !OH.MAP.spaces[tk]) continue; var txy = hexXY(tk); s += '<rect x="' + (txy[0] + 2.200) + '" y="' + (txy[1] + 3.200) + '" width="5.4" height="5.4" rx="1" fill="' + (To < 0 ? '#9a9a94' : A.PCOL[To]) + '" stroke="#fff" stroke-width=".9" pointer-events="none"/>'; }
  s += '<text x="0" y="88.5" text-anchor="middle" font-size="7.8" font-weight="700" fill="#0f2c3d">Sea ' + G.oceans + ' of ' + WN + '</text>';
  for (var ck in G.claims || {}) { var cxy = hexXY(ck); s += '<g transform="translate(' + cxy[0] + ' ' + cxy[1] + ')" pointer-events="none"><path d="M-3 6V-6h7l-2 2.500 2 2.500h-7" fill="' + A.PCOL[G.claims[ck]] + '" stroke="#fff" stroke-width=".9"/></g>'; }   // a marked space
  for (var tw in G.tiles) if (G.tiles[tw].spire && OH.MAP.spaces[tw]) { var wxy = hexXY(tw); s += '<g transform="translate(' + (wxy[0] - 9) + ' ' + (wxy[1] - 9.5) + ')" pointer-events="none"><rect width="8" height="8" rx="2" fill="#fff3d2" stroke="#2a1a22" stroke-width=".6"/><g style="color:#7a3a2a" transform="translate(1 1)">' + A.gl('tower').replace('class="gl"', 'width="6" height="6"') + '</g></g>'; }
  for (var cp in G.camp || {}) { var pxy = hexXY(cp); if (G.camp[cp] === 'tree') { s += '<g pointer-events="none">' + window.OHCAST.tree(pxy[0], pxy[1] + 9, .27, true) + '</g>'; continue; } s += '<g transform="translate(' + pxy[0] + ' ' + pxy[1] + ')" pointer-events="none"><circle r="7" fill="#fff3d2" stroke="#2a1a22" stroke-width=".8"/><g style="color:#8a5432" transform="translate(-5 -5)">' + A.gl('camp').replace('class="gl"', 'width="10" height="10"') + '</g></g>'; }
  // cities off the planet
  Object.keys(OH.MAP.OFFMAP).forEach(function (id, k) { var T = G.tiles[id]; if (T && !OH.MAP.OFFMAP[id].sister) s += '<g transform="translate(' + (k ? 96 : -96) + ' ' + (k > 1 ? -92 : -66) + ') scale(' + (k > 1 ? .6 : .75) + ')" data-s="' + id + '"><circle r="14" fill="#d2b58c" stroke="#2a1a22"/>' + A.tile('city') + '<rect x="2.6" y="4" width="5.6" height="5.6" rx="1" fill="' + A.PCOL[T.o] + '" stroke="#fff"/></g>'; });
  if (G.x.x3 && L.wide) s += '<g class="sisb" data-w="sister" transform="translate(86 88) scale(.36)">' + sisterNow() + '<g transform="translate(0 32)"><rect x="-24" y="-9" width="48" height="22" rx="8" fill="#2c1611"/><text y="8" text-anchor="middle" font-size="17" font-weight="700" fill="#fbe9c4">' + G.sister + '%</text></g></g>';
  if (G.out && L.wide) s += '<g class="sisb" data-w="out" transform="translate(-86 88) scale(.36)"><circle r="44" fill="#22304f" stroke="#fbe9c4" stroke-width="3"/><circle cx="-14" cy="8" r="17" fill="#d8cfa8"/><circle cx="18" cy="16" r="10" fill="#a8643a"/><circle cx="8" cy="-22" r="8" fill="#6fb3d8"/><g transform="translate(0 32)"><rect x="-34" y="-9" width="68" height="22" rx="8" fill="#2c1611"/><text y="8" text-anchor="middle" font-size="15" font-weight="700" fill="#fbe9c4">' + OH.freeShips(0) + ' ship' + (OH.freeShips(0) === 1 ? '' : 's') + '</text></g></g>';
  return s;
}
function sisterNow(big) { var G = OH.G; return A.sister(G.sister, ['v1', 'v2', 'v3', 'v4'].map(function (k) { return G.tiles[k] && A.PCOL[G.tiles[k].o]; }), big, OH.MAP.LIM); }
function spaceSay(id) {   // what I get if I put the waiting tile here, in one line
  var G = OH.G, S = OH.MAP.spaces[id] || OH.MAP.OFFMAP[id], o = [], t = G.pending ? G.pending.d.t : '', n = {}, sea = 0, mine = 0, grn = 0;
  S.bonus.forEach(function (b) { n[b] = (n[b] || 0) + 1; });
  for (var b in n) o.push('+' + n[b] + ' ' + (b === 'pole' ? 'ocean for 6 credits' : b === 'warm' ? OH.siteCost(0, id) ? 'temperature step for 4 credits' : 'nothing, it is warm' : b === 'post' ? OH.siteCost(0, id) ? 'outpost for 5 credits' : 'nothing here' : b === 'dele' ? G.co ? 'delegate' + (n[b] > 1 ? 's' : '') : 'delegate only with the council' : b === 'any' ? 'resource you choose' : b === 'card' ? (n[b] > 1 ? 'cards' : 'card') : b === 'plant' && n[b] === 1 ? 'plant' : A.RES[b].name));
  S.adj.forEach(function (a) { var T = G.tiles[a]; if (!T) return; if (T.t === 'ocean') sea++; if (T.t === 'city' && T.o === 0) mine++; if (T.t === 'greenery') grn++; });
  if (sea) o.push('+' + 2 * sea + ' credits from the sea');
  if (t === 'greenery') o.push(mine ? '1 point, +' + mine + ' at your city' : '1 point'); if (t === 'city') { var room = S.adj.filter(function (a) { return !G.tiles[a] && !OH.MAP.spaces[a].ocean; }).length; o.push(grn ? grn + ' greenery beside it' : '', 'room for ' + room + ' greenery'); }
  return o.filter(Boolean).join(', ') || 'No bonus here';
}
// ---------- mats ----------
function goalsOf(p) { return Object.keys(OH.G.milestones).filter(function (k) { return OH.G.milestones[k] === p; }); }
function kinds(p) { var k = { act: [], active: [], auto: [], event: [], opener: [] }; OH.G.pl[p].played.forEach(function (id) { var c = C[id]; k[(c.type === 'active' || c.type === 'opener') && c.action && c.action.length ? 'act' : c.type].push(id); }); return k; }
function rivalMat(p, one) {
  if (loneOn(p)) return loneMat();
  var G = OH.G, P = G.pl[p], pl = OHAI.PLANS[P.plan], k = kinds(p), on = OH.sideToAct() === p && !G.over, near = ['act', 'active', 'auto', 'event', 'opener'];
  return '<button class="rm wood' + (on ? ' on' : '') + (UI.ring['p:' + p] ? ' chg' : '') + '" data-riv="' + p + '" style="' + pc(p) + '" aria-label="' + esc(P.name) + ': table">' + A.portrait(p) +
    '<span class="who"><b>' + esc(P.name) + (P.passed ? ' <small>(passed)</small>' : '') + '</b><span>' + (pl && P.corp ? esc(pl.name) : 'Choosing a company') + '</span></span>' +
    '<span class="backs"><i></i><i></i><b>' + P.hand.length + '</b></span>' +
    '<span class="rs">' + RL.map(function (r) { return '<span class="r1">' + A.cube(r) + '<span>' + P[r] + '<br><em>' + sgn(P.prod[r]) + '</em></span></span>'; }).join('') + '</span>' +
    '<span class="rcards">' + (one ? near.map(function (x) { return k[x].length ? '<span class="rk">' + k[x].slice(-7).map(function (id) { return '<span class="mp ' + C[id].type + '">' + OHPIC.pic(id) + '</span>'; }).join('') + '</span>' : ''; }).join('') : '<b>' + P.played.length + ' cards</b>') + '</span></button>';
}
function pile(r, n) { var s = '', big = r === 'mc' ? Math.floor(n / 10) : 0, i; for (i = 0; i < Math.min(big, 8); i++) s += A.cube('mc', 10); n = r === 'mc' ? n % 10 : n; var ones = r === 'mc' ? Math.floor(n / 5) : 0; for (i = 0; i < ones; i++) s += A.cube('mc', 5); n = r === 'mc' ? n % 5 : n; for (i = 0; i < Math.min(n, 18); i++) s += A.cube(r, r === 'mc' ? 1 : undefined); return s; }
// the phone's small mat: a heap that grows with the store (1, 2-3, 4-7, 8 and more), an empty place when there is nothing
function heap(r, n) { var k = n > 7 ? 4 : n > 3 ? 3 : n > 1 ? 2 : 1, s = '', i; for (i = 0; i < k; i++) s += A.cube(r); return '<span class="heap h' + k + (n ? '' : ' none') + '">' + s + '</span>'; }
function canGreen() { return myTurn() && P0().plant >= OH.greenCost(0) && OH.legalSpaces(0, 'greenery').length > 0; }
function canHeat() { return myTurn() && OH.heatLike(0) >= 8 && OH.G.temp < OH.TEMP_MAX; }
function myMat(v) {
  var P = P0(), c = OH.card(P.corp), W = v || P;
  $('mat').innerHTML = '<button id="me" aria-label="My company and cards">' + (c ? '<span class="mp auto" style="--k:#d9a24a">' + OHPIC.pic(P.corp) + '</span>' + (L.wide ? '<b>' + esc(c.name) + '</b>' : '<small style="font-size:14px;font-weight:700">Cards ' + P.played.length + '</small>') : '') + '</button>' + RL.map(function (r) {
    var pr = W.prod[r], ready = r === 'plant' && canGreen() || r === 'heat' && canHeat(), tr = '<span class="trk">', k; for (k = 0; k <= 10; k++) tr += '<i class="' + (k === Math.max(0, Math.min(10, pr)) ? 'at' : '') + '"></i>'; tr += '</span>';
    return '<button class="well ' + r + (ready ? ' ready' : '') + (UI.ring['r:' + r] ? ' chg' : '') + '" data-res="' + r + '" aria-label="' + A.RES[r].name + ' ' + W[r] + ', production ' + pr + '">' + (L.wide ? '<span class="pr">' + (r === 'mc' ? '+' + P.tr + ' ' + sgn(pr) : sgn(pr)) + '</span>' + tr + '<span class="pile">' + pile(r, W[r]) + '</span>' : '') + '<span class="n">' + (L.wide ? A.cube(r) : heap(r, W[r])) + '<span data-n="' + r + '">' + W[r] + '</span></span>' + (L.wide ? '<span class="pr" style="color:inherit">' + A.RES[r].name + '</span>' : '<span class="pr">' + (r === 'mc' ? '+' + (P.tr + pr) : sgn(pr)) + '</span>') + '</button>';
  }).join('');
}
function myHand() {   // a played card leaves its place empty: the others lie still until my turn is over or cards are drawn
  var P = P0(), G = OH.G, S = UI.places, H = OH.inHand(0); if (!S || S.gen !== G.gen || G.turn !== 0 || H.some(function (id) { return S.ids.indexOf(id) < 0; })) S = UI.places = { gen: G.gen, ids: H.slice() };
  var h = H.length ? S.ids : [], el = $('hand'), n = h.length, sc = el.scrollLeft;
  el.innerHTML = h.map(function (id) { return H.indexOf(id) < 0 ? '<span class="card gap"></span>' : A.face(C[id], { n: P.tuck && P.tuck[id], kind: 'cube', cost: OH.cardCost(0, id), cls: (myTurn() && OH.playable(0, id) ? 'can' : '') + (UI.idea === 'card:' + id ? ' ring' : '') }); }).join('') || '<div style="margin:auto;font-weight:700">' + (OH.G.phase === 'setup' ? 'Your first cards come after the company.' : 'No cards in hand.' + (OHAI.left(OH.G) ? ' New ones come next generation.' : '')) + '</div>';
  if (L.wide && n) { var w = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')), room = el.clientWidth - 20, step = Math.min(w + 10, (room - w) / Math.max(1, n - 1)); [].forEach.call(el.children, function (c, i) { if (i) c.style.marginLeft = step - w + 'px'; var m = i - (n - 1) / 2; c.style.rotate = step < w ? (m * Math.min(1.2, 9 / n)).toFixed(2) + 'deg' : '0deg'; c.style.marginBottom = (step < w ? 30 - Math.abs(m) * Math.min(3, 22 / n) : 16).toFixed(0) + 'px'; }); }
  el.scrollLeft = sc; el.classList.toggle('down', !!(OH.G.pending && OH.G.pending.p === 0 && OH.G.pending.h === 'place'));
}
// ---------- signs ----------
var SRC = [['tr', 'Rating', '+1 for each step you raise the planet'], ['mile', 'Goals', '5 each'], ['award', 'Prizes', '5 to the leader'], ['green', 'Greenery', '1 each'], ['city', 'Cities', '1 per greenery beside a city'], ['cards', 'Cards', 'printed on them']];
function pointsTable(how) {
  var G = OH.G, s = G.pl.map(function (P, i) { return OH.score(i); }), rows = SRC.concat(G.co ? [['council', 'Council', '1 for each party you lead, 1 for the chairman']] : []).filter(function (r) { return !G.solo || r[0] !== 'mile' && r[0] !== 'award'; });
  return '<table class="pt"><tr><th></th>' + G.pl.map(function (P, i) { return '<th>' + chip(i, i ? G.lone ? 'Rival' : esc(P.name.replace('Rival', G.pl.length > 2 ? '' : 'Rival')) : 'You') + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr><td>' + r[1] + (how ? '<small>' + (r[0] === 'award' && G.pl.length > 2 ? '5 to the leader, 2 to the second' : r[0] === 'cards' && G.lone ? 'printed on them; the rival: its credits and its post' : r[2]) + '</small>' : '') + '</td>' + s.map(function (x) { return '<td>' + x[r[0]] + '</td>'; }).join('') + '</tr>'; }).join('') + '<tr class="tt"><td>Points</td>' + s.map(function (x) { return '<td>' + x.total + '</td>'; }).join('') + '</tr></table>';
}
var GI = { terra: 'tr', cities: 'city', greens: 'greenery', build: 'building', hand: 'card', land: 'special', bank: 'mc', sci: 'science', heat: 'heat', mine: 'steel' };
function bestOther(m) { return Math.max.apply(null, OH.others(0).map(function (q) { return OH.awardMetric(q, m); }).concat([0])); }
function goalRow(m) {
  var G = OH.G, o = G.milestones[m.k], me = OH.mileMetric(0, m.m), ok = myTurn() && OH.mileOk(0, m.k), shut = o === undefined && Object.keys(G.milestones).length >= 3;
  return '<button class="row' + (ok ? ' ready' : '') + (o !== undefined || shut ? ' gone' : '') + '" data-mile="' + m.k + '"><span class="ii">' + A.gl(m.i || GI[m.k]) + '</span><span><b>' + m.name + '</b></span><span class="nx">' + (o !== undefined ? chip(o, o ? esc(G.pl[o].name) : 'Yours') : shut ? 'closed' : chip(0, me) + chip(1, Math.max.apply(null, OH.others(0).map(function (q) { return OH.mileMetric(q, m.m); }))) + '<span class="of">' + m.need + '</span>') + '</span></button>';
}
function prizeRow(a) {
  var G = OH.G, f = G.awards.indexOf(a.k) >= 0, me = OH.awardMetric(0, a.m), ok = myTurn() && OH.awardOk(0, a.k);
  return '<button class="row' + (f ? ' ready' : '') + (!f && !ok ? ' gone' : '') + '" data-award="' + a.k + '"><span class="ii">' + A.gl(a.i || GI[a.k]) + '</span><span><b>' + a.name + '</b></span><span class="nx">' + (f ? '<span>counts</span>' : '') + chip(0, me) + chip(1, bestOther(a.m)) + '</span></button>';
}
function goalsSign() { var G = OH.G; if (G.solo && G.opts.goal63) return '<h3>Alone against time</h3><p>Reach a rating of 63 within ' + OH.gens() + ' generations.</p><p>Now <b>' + P0().tr + '</b>, ' + (OH.gens() - G.gen + 1) + ' generations left.</p>'; if (G.solo) return '<h3>Alone against time</h3><p>Finish the planet within ' + OH.gens() + ' generations. No goals, no prizes.</p><p><b>' + OHAI.left(G) + ' steps</b> to go, ' + (OH.gens() - G.gen + 1) + ' generations left.</p>'; return '<h3>Goals: first come, 3 of ' + OH.MAP.MILESTONES.length + '</h3>' + OH.MAP.MILESTONES.map(goalRow).join('') + '<h3 style="margin-top:10px">Prizes: for the leader at the end</h3>' + OH.MAP.AWARDS.map(prizeRow).join(''); }
var PRJ = [['power', '+1 energy production', 'power'], ['asteroid', '+1 temperature step', 'temp'], ['aquifer', 'Place an ocean', 'ocean'], ['greenery', 'Place a greenery', 'greenery'], ['city', 'City, +1 credit production', 'city'], ['rating', '+1 rating', 'tr'], ['air', 'Raise Zohra 1 step', 'Zohra'], ['settle', 'Settle an outpost', 'outpost'], ['sell', 'Sell cards, 1 credit each', 'card']];
function projSign() { return '<h3>Always for sale</h3>' + PRJ.filter(function (p) { return p[0] === 'rating' ? OH.G.opts.goal63 : p[0] === 'air' ? OH.G.x.x3 : p[0] === 'settle' ? OH.G.x.x5 : true; }).map(function (p) { var ok = p[0] === 'sell' ? P0().hand.length : OH.stdOk(0, p[0]); return '<button class="row' + (ok ? '' : ' gone') + (UI.idea === 'std:' + p[0] ? ' ring' : '') + '" data-std="' + p[0] + '"><span class="ii">' + A.gl(p[2] === 'power' ? 'energy' : p[2]) + '</span><span>' + p[1] + '</span><span class="nx">' + (p[0] === 'sell' ? '' : A.cube('mc', OH.stdCost(0, p[0]))) + '</span></button>'; }).join(''); }
function mini(p, id, act) {
  var c = OH.card(id), P = OH.G.pl[p], n = P.res[id], corp = !c.type, used = act && P.used[id];
  var sy = act ? '<span class="ac">' + c.action.map(function (a) { return A.actSym(a, c); }).join('<b class="or">or</b>') + '</span>' : (c.effect || []).length ? c.effect.map(function (e) { return A.effSym(e, c); }).join(' ') : A.opsSym(c.play || c.start, c) || (c.vp ? 'Worth ' + A.vpSym(c).replace(' w"', '"') : '');
  return '<button class="mini ' + (c.type || 'corp') + (used ? ' used' : '') + (UI.idea === 'act:' + id ? ' ring' : '') + (UI.ring['c:' + id] ? ' chg' : '') + '"' + (corp ? ' style="--k:#d9a24a"' : '') + ' data-mine="' + id + '" data-own="' + p + '" aria-label="' + esc(c.name + '. ' + c.text) + '"><span class="pw">' + OHPIC.pic(id) + '</span>' + (n ? '<span class="on">' + n + A.kindIcon(c.res) + '</span>' : '') + (act ? '<span class="mk" title="' + (used ? 'Used this generation' : 'Ready') + '">➜</span>' : '') + '<span class="sy">' + sy + '</span></button>';
}
function tagRow(p) { var t = tagsOf(p), o = ''; for (var k in t) o += '<span>' + A.tag(k) + ' ' + t[k] + '</span>'; return o ? '<div class="tgr">' + o + '</div>' : ''; }
function cardRows(p, part) {   // part: 'act' only what I can use, 'rest' everything else, none: all
  var k = kinds(p), P = OH.G.pl[p], co = OH.card(P.corp), both = OH.corpsOf(p), acts = both.filter(function (k) { return (OH.card(k).action || []).length; }).concat(k.act), s = tagRow(p), who = p ? esc(P.name) : 'My';
  var row = function (h, l, act) { return l.length ? '<div class="krow"><h4>' + h + '</h4><div class="kc">' + l.map(function (id) { return mini(p, id, act); }).join('') + '</div></div>' : ''; };
  if (part === 'act') return row('My actions, one use each', acts, 1); s += (part ? '' : row('Actions, one use each generation', acts, 1)) + row('Lasting effects', both.filter(function (k) { return OH.card(k).effect; }).concat(k.active)) + row('Projects', k.auto) + row('Events, played and turned over', k.event) + row('Head starts', k.opener);
  return s || '<p>Cards you play lie here, in rows by kind.</p>';
}
// ---------- everything ----------
function phaseOk() { return UI.on && OH.G && !OH.G.over; }
function myTurn() { var G = OH.G; return !!(UI.on && G && !UI.busy && G.phase === 'action' && !G.pending && OH.sideToAct() === 0); }
function render(v) {
  var G = OH.G; if (!UI.on || !G) return; fgLook(); ['sg', 'sp'].forEach(function (i) { $(i).classList.remove('ring'); }); var s = G.pl.map(function (P, i) { return OH.score(i).total; });
  $('bar').innerHTML = '<button class="ib" id="bmenu" aria-label="Menu">' + A.gl('menu') + '</button>' + (UI.fg ? fgBar() : '<span id="gen">' + (L.wide ? 'Generation ' : 'Gen ') + G.gen + (G.solo ? '/' + OH.gens() : '') + '</span>') + (G.x.x3 && !L.wide ? '<button class="ib sisc' + (UI.ring.sister ? ' chg' : '') + '" data-w="sister" aria-label="Zohra, ' + G.sister + ' percent"><svg viewBox="-46 -46 92 92">' + sisterNow() + '</svg>' + (G.co && G.out ? '' : '<span>' + G.sister + '%</span>') + '</button>' : '') + (G.co && !L.wide ? '<button class="ib sisc" data-w="council" aria-label="The council, my influence ' + OH.influence(0) + '"><i class="gb cd" style="background:' + OH.MAP.PARTY[G.co.rule].col + ';color:#fff">' + A.gl('council') + '</i>' + (G.x.x3 && G.x.x5 ? '' : '<span>' + OH.influence(0) + '</span>') + '</button>' : '') + (G.out && !L.wide ? '<button class="ib sisc" data-w="out" aria-label="Outposts, ' + OH.freeShips(0) + ' of my ships free"><i class="gb cd">' + A.gl('ship') + '</i><span>' + OH.freeShips(0) + '</span></button>' : '') + '<button class="sc" id="syou" data-w="points" style="' + pc(0) + '"><small>You</small><span data-pts>' + s[0] + '</span></button>' + (G.solo || L.wide ? '' : '<button class="sc" data-w="points" style="' + pc(s.indexOf(Math.max.apply(null, s.slice(1)), 1)) + '"><small>' + (s.length > 2 ? 'Best' : 'Rival') + '</small><span>' + Math.max.apply(null, s.slice(1)) + '</span></button>');
  var one = G.pl.length === 2; $('riv').className = one ? 'one' : G.pl.length === 5 ? 'many n4' : 'many'; $('riv').innerHTML = G.solo ? '<div class="rm wood" style="--pc:#9a9a94"><span class="who"><b>Solo game</b><span>' + (G.opts.goal63 ? 'Rating ' + P0().tr + ' of 63, ' : OHAI.left(G) + ' steps to go, ') + (OH.gens() + 1 - G.gen) + ' generations left</span></span></div>' : OH.others(0).map(function (p) { return rivalMat(p, one); }).join('');
  $('map').innerHTML = mapSVG(); UI.fresh = null; if (window.OH3) OH3.sync();
  $('rt').innerHTML = '<i class="gb temp' + (UI.ring.temp ? ' chg' : '') + '">' + A.gl('temp') + '</i>' + G.temp + '°' + (L.wide && G.temp < OH.TEMP_MAX ? '<small>to ' + OH.TEMP_MAX + '°</small>' : ''); $('ro').innerHTML = G.oxy + '%<i class="gb oxy' + (UI.ring.oxy ? ' chg' : '') + '">' + A.gl('oxy') + '</i>';
  $('sg').innerHTML = A.gl('cup') + '<span>' + (G.solo ? 'Points' : 'Goals') + '</span>'; $('sp').innerHTML = A.gl('special') + '<span>Projects</span>';
  myMat(v); myHand();
  if (L.wide) {
    var big = L.W >= 1700; $('right').style.setProperty('--mw', (P0().played.length > 18 ? 66 : P0().played.length > 11 ? 82 : 104) * Math.max(.8, L.W / 2048) + 'px'); $('left').className = big ? 'low' : 'slim'; $('right').className = big ? 'low' : '';
    $('left').innerHTML = '<div class="sg wood" id="pts" style="flex:' + (big ? 1 : '0 0 ' + (118 + 30 * G.pl.length) + 'px') + '"><h3>' + (big ? 'How points are made' : 'Points') + '</h3>' + pointsTable(big) + (G.co ? councilMini() : '') + '</div><div class="sg wood" id="goals" style="flex:1.05;overflow-y:auto">' + goalsSign() + '</div>' + (big ? post(8) + post(39) + post(56) + post(90) : '');
    $('right').style.flexDirection = big ? 'row' : 'column'; $('right').innerHTML = (big ? '<div id="todo">' + (cardRows(0, 'act') ? '<div class="sg wood" id="acts">' + cardRows(0, 'act') + '</div>' : '') : '') + '<div class="sg wood" id="proj" style="flex:none">' + projSign() + '</div>' + (big ? '</div>' : '') + '<div class="sg wood" id="mine" style="flex:1"><div class="krows"><h3>My cards</h3>' + cardRows(0, big ? 'rest' : '') + '</div></div>' + (big ? post(6) + post(34) + post(50) + post(92) : '');
  }
}
function post(x) { return '<i class="post" aria-hidden="true" style="left:' + x + '%"></i>'; }
function setLine(t, btns, small) { $('lt').innerHTML = t + (small ? '<small>' + small + '</small>' : ''); $('lb').innerHTML = (btns || []).map(function (b) { return '<button class="btn ' + (b[2] || '') + '" data-do="' + b[0] + '"' + (b[3] ? ' aria-label="' + b[3] + '"' : '') + '>' + b[1] + '</button>'; }).join(''); $('lt').className = ''; if ($('lt').offsetHeight > 46) $('lt').className = 'sm'; }
// ---------- windows ----------
function openWin(title, body, foot, o) { o = o || {}; $('win').innerHTML = '<div class="hd"><h2>' + title + '</h2>' + (o.peek ? '<button class="btn" data-do="peek">' + (L.wide ? 'Look at the table' : 'Table') + '</button>' : '') + (o.stay ? '' : '<button class="ib" data-do="close" aria-label="Close">' + A.gl('x') + '</button>') + '</div><div class="bd">' + body + '</div>' + (foot ? '<div class="ft">' + foot + '</div>' : ''); $('win').style.left = o.side && L.W >= 1700 ? '66%' : ''; $('win').style.width = L.wide && o.w ? Math.min(o.w, L.W * .94) + 'px' : ''; $('win').classList.add('on'); $('shade').classList.add('on'); document.body.classList.add('w'); UI.win = o.k || 'x'; UI.stay = !!o.stay; $('fx').innerHTML = ''; }
function closeWin() { $('win').classList.remove('on'); $('shade').classList.remove('on'); document.body.classList.remove('w'); UI.win = null; UI.hold = null; UI.stay = false; }
// ---------- small movements ----------
function mid(e) { var r = (typeof e === 'string' ? document.querySelector(e) : e); if (!r) return [L.W / 2, L.H / 2]; r = r.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function floatAt(at, html, bad) { var m = Array.isArray(at) ? at : mid(at), d = document.createElement('div'); d.className = 'fl' + (bad ? ' bad' : ''); d.innerHTML = html; $('fx').appendChild(d); var w = d.offsetWidth / 2 + 8; d.style.left = Math.max(w, Math.min(L.W - w, m[0])) + 'px'; d.style.top = Math.max(50, m[1] - 20) + 'px'; setTimeout(function () { d.remove(); }, 1700); }
function flyHTML(html, a, b, ms, cls) { var d = document.createElement('div'); d.className = cls || 'fly'; d.innerHTML = html; d.style.left = a[0] + 'px'; d.style.top = a[1] + 'px'; d.style.transform = 'translate(-50%,-50%)'; $('fx').appendChild(d); requestAnimationFrame(function () { requestAnimationFrame(function () { d.style.transform = 'translate(calc(-50% + ' + (b[0] - a[0]) + 'px),calc(-50% + ' + (b[1] - a[1]) + 'px))' + (cls ? ' rotate(360deg)' : ' scale(.35)'); }); }); setTimeout(function () { d.remove(); }, ms || 600); return d; }
var AC = null;
function sfx(k) {
  if (!UI.sound) return; try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    var S = { tap: [[520, 0, .05, 'triangle', .08]], card: [[210, 0, .07, 'sawtooth', .05], [320, .05, .06, 'triangle', .07]], coin: [[1250, 0, .06, 'square', .03], [1650, .05, .1, 'square', .03]], cube: [[190, 0, .05, 'square', .05]], tile: [[140, 0, .14, 'triangle', .22], [420, .1, .16, 'triangle', .08]], up: [[440, 0, .12, 'triangle', .09], [660, .1, .16, 'triangle', .09]], bad: [[170, 0, .16, 'sawtooth', .05]], win: [[523, 0, .2, 'triangle', .1], [659, .16, .2, 'triangle', .1], [784, .32, .2, 'triangle', .1], [1046, .48, .45, 'triangle', .1]] }[k] || [];
    S.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + n[1]; o.type = n[3]; o.frequency.setValueAtTime(n[0], t); g.gain.setValueAtTime(n[4], t); g.gain.exponentialRampToValueAtTime(.0001, t + n[2]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[2] + .02); });
  } catch (e) { }
}

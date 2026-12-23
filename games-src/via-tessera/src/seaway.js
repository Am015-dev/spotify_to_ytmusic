// seaway: the ship track of the Seven Quarters map and the volcano of the Volcano map on the table: how they are drawn, tapped and told.
function trackSpace(i) { return D.M.TRACK[i]; }
function trackSVG(tg) {   // the strip along the lower edge: one cell per space, the building sites are drawn as cities on it
  if (!D.M.TRACK) return; var g = el('g', { 'class': 'track' }, L.strip);
  el('rect', { x: 10, y: 464, width: 960, height: 126, rx: 8, fill: '#cfe3ea', stroke: '#2f6f92', 'stroke-width': 3 }, g);
  D.M.TRACK.forEach(function (s, i) {
    var x0 = Math.max(12, s.x - s.w / 2), w = Math.min(968, s.x + s.w / 2) - x0, on = tg.sail && tg.sail[i], c = el('g', { 'class': 'cell' + (on ? ' glow' : ''), 'data-tr': i }, g);
    el('rect', { 'class': 'cellbg', x: x0 + 2, y: 467, width: w - 4, height: 120, rx: 6, fill: s.s ? '#efdcb2' : s.god ? '#e9b48c' : '#dcedf2' }, c);
    el('text', { 'class': 'tlab', x: x0 + w / 2, y: s.s ? 583 : 482 }, c).textContent = s.n;
    if (s.c) { goodSVG('coins', s.x, 512, 30, c); el('text', { x: s.x, y: 513, 'class': 'num' }, c).textContent = s.c; }
    if (s.g) s.g.forEach(function (q, k) { goodSVG(q, s.x + (k - (s.g.length - 1) / 2) * 32, 512, 27, c); });
    if (s.god) el('use', { href: '#i-laurel', x: s.x - 17, y: 495, width: 34, height: 34, fill: '#6e1509' }, c);
    if (!i) el('use', { href: '#i-ship', x: s.x - 15, y: 497, width: 30, height: 30, fill: '#2f6f92' }, c);
    if (i) el('path', { d: 'M' + (x0 - 6) + ' 555l10 6l-10 6z', fill: '#2f6f92' }, c);
    el('rect', { 'class': 'hit', x: x0, y: 466, width: w, height: 122 }, c);
  });
}
function trackPos(i, pi) { var s = trackSpace(i), n = seats(); return { x: s.x + (n < 3 ? [-17, 17][pi] : [-25, 0, 25, -25, 0, 25][pi]), y: s.s ? 549 : n < 4 ? 557 : pi < 3 ? 545 : 571 }; }
// taps on the strip while a ship is chosen. true = handled
function trackTap(t, pi) {
  var c = t.closest && t.closest('[data-tr]'); if (!c || !G.pend || (G.pend.h !== 'arch-move' && G.pend.h !== 'sail')) return false;
  var i = +c.getAttribute('data-tr'), l = VT.sails(G, pi).filter(function (m) { return m.k === UI.selCol && m.to === i; });
  if (!l.length) { var s = trackSpace(i); banner(s.n + ': ' + spaceText(s), '#map [data-tr="' + i + '"] .cellbg'); return true; }
  if (l.length > 1) chooseMove(trackSpace(i).n, l); else move(l[0]); return true;
}
function spaceText(s) { return s.c ? 'take ' + s.c + ' coins' : s.g ? 'take 1 ' + s.g.map(function (g) { return D.GOOD_NAME[g]; }).join(' or ') : s.s ? 'you may build 1 house here in the same turn' : s.god ? 'score one patron at once, once each. Half if somebody was there first' : 'new ships start here'; }
// true = this prompt is mine
function seawayPrompt(pi, me) {
  var pd = G.pend; if (!pd) return false;
  if (pd.h === 'sail') {
    var ks = VT.sails(G, pi).map(function (m) { return m.k; }).filter(function (k, i, a) { return a.indexOf(k) === i; }); if (UI.selCol == null && ks.length === 1) { UI.selCol = ks[0]; renderMap(); }
    sayMore(me + (UI.selCol == null ? 'Taxes: move 1 ship on' : 'Taxes: tap a space for your ship'), [{ x: trackSpace(4).x, y: 530 }]); acts([{ t: 'No', alt: true, f: function () { UI.selCol = null; move({ t: 'done' }); } }]); return true;
  }
  if (pd.h === 'god') { say(me + 'Your ship is there: score a patron'); acts([{ t: 'Choose', glow: true, f: openGod }]); if (!UI.sheet && UI._auto !== 'g' + G.turn) { UI._auto = 'g' + G.turn; openGod(); } return true; }
  return false;
}
function openGod() {
  var l = VT.validMoves(G), n = function (id) { return D.ALLGODS.filter(function (g) { return g.id === id; })[0]; };
  openSheet('Score one patron now', '<p class="lead">Each patron once a game. It uses up one of your houses</p><div class="choice many">' + l.map(function (m, i) { var other = G.pl.some(function (q, o) { return o !== VT.sideToAct(G) && q.marks && q.marks.indexOf(m.id) >= 0; }); return '<button type="button" class="btn alt" data-gd="' + i + '">' + icon(n(m.id).icon) + ' ' + n(m.id).n + ': <b>+' + m.pts + '</b>' + (other ? ' (half)' : '') + '</button>'; }).join('') + '</div>', false);
  $('#sheet').querySelectorAll('[data-gd]').forEach(function (b) { b.onclick = function () { closeSheet(); move({ t: 'god', id: l[+b.getAttribute('data-gd')].id }); }; });
}
// ---------- the volcano ----------
var STAGE = ['calm', 'the first sign', 'ash: no bonus good', 'ash: no bonus good, no more houses', 'erupted: makes nothing'];
function volcanoSVG(x, y, s, n, parent) {   // n = stage 0 to 4
  var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s / 40 + ')', 'class': 'volc' }, parent);
  if (n > 1) el('path', { d: 'M-4 -10q-10 -8 -2 -14q-6 -10 6 -10q10 -2 8 8q8 6 0 12l-4 6z', fill: n > 2 ? '#5b5048' : '#b9b2a8' }, g);
  el('path', { d: 'M-20 16L-6 -10H6L20 16z', fill: n > 3 ? '#3a1712' : '#6b5a4c', stroke: '#2b2018', 'stroke-width': 1.5 }, g);
  if (n > 3) el('path', { d: 'M-5 -10h10l3 12l5 14h-8l-4 -10l-4 10h-8l4 -12z', fill: '#e2571e' }, g);
  return g;
}
function volcanoOnMap() {
  if (!G.vol) return; var cs = ['hadrania', 'tauromena', 'katania'].map(function (id) { return VT.CITY[id]; }), x = 0, y = 0; cs.forEach(function (c) { x += c.x / 3; y += c.y / 3; });
  volcanoSVG(x, y, 46, Math.max.apply(null, Object.keys(G.vol.n).map(function (r) { return G.vol.n[r]; })), L.provs);
}
function stageBadge(pid, w, g) {   // on the sign of a region near the volcano: its stage, 1 to 4
  if (!G.vol || G.vol.n[pid] == null) return; var n = G.vol.n[pid];
  el('circle', { cx: w / 2, cy: -14, r: 14, fill: n > 3 ? '#e2571e' : n > 1 ? '#d8cfc0' : '#fff8ec', stroke: '#2b2018', 'stroke-width': 1.5 }, g); volcanoSVG(w / 2, -12, 18, n, g);
  if (n === 3 || n === 4) el('path', { d: 'M' + (w / 2 - 9) + ' -5l18 -18M' + (w / 2 - 9) + ' -23l18 18', stroke: '#b3261e', 'stroke-width': 3 }, g);
}
function stageText(pid) { return G.vol && G.vol.n[pid] != null ? '. Volcano, step ' + G.vol.n[pid] + ' of 4: ' + STAGE[G.vol.n[pid]] : ''; }
// something the table does by itself (a volcano tile): said once
function tableSays() {
  var n = G && G.note; if (!n || UI._note === G.seed + ':' + n.n) return; UI._note = G.seed + ':' + n.n; UI._warn = '';
  setTimeout(function () { if (G && G.note === n) banner(n.s, n.r ? '#map .prov[data-p="' + n.r + '"] .mk' : null); }, still() ? 0 : 700);
}

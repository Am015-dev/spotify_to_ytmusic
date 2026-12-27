// forum: the forum tiles and salt on the table. Owns tileHTML, the Forum button and page, the Herald's tile choice, using a tile, turning salt into a good.
function tileHTML(id, cls, extra) {
  if (!id) return '<span class="ft gone">taken</span>';   // teams: the row closes after both partners
  var t = D.TILES[id], ic = t.role && D.ACTS[t.role] ? D.ACTS[t.role].icon : t.role === 'end' ? 'laurel' : 'scroll', s = !!G.salt;
  return '<button type="button" class="ft ' + (t.blue ? 'blue ' : 'green ') + (cls || '') + '" data-ft="' + id + '" ' + (extra || '') + ' aria-label="' + esc(t.n + ': ' + D.tileText(id, s, !!G.mk)) + '"><b>' + esc(t.n) + '</b>' + icon(ic) + '<span>' + esc(D.tileK(id, s, !!G.mk)) + '</span></button>';
}
function tileWhen(t) { return t.role === 'end' ? 'Counts at the end' : t.role ? 'With: ' + D.ACTS[t.role].n : 'Any time in your turn'; }
function ownTilesHTML(p) { return p.tiles ? '<h3 class="ph">Forum tiles</h3>' + (p.tiles.length ? '<div class="fts">' + p.tiles.map(function (id) { return tileHTML(id); }).join('') + '</div>' : '<p class="small">None right now.</p>') : ''; }
function humanSeat() { return UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0; }
function usable(pi) { return G.phase === 'play' && !UI.busy && VT.sideToAct(G) === pi && isHuman(pi) && !(G.drop && G.drop.length) && !(G.pend && G.pend.h === 'forum') ? VT.tileMoves(G, pi) : []; }
function canSalt(pi) { return G.phase === 'play' && !UI.busy && VT.sideToAct(G) === pi && isHuman(pi) && !(G.drop && G.drop.length) && G.pl[pi].goods.salt > 0; }
// the button beside Market: only in games with the forum
function renderForum() {
  var b = $('#forumb'), on = !!(G && G.forum); document.body.classList.toggle('hasforum', on); document.body.classList.toggle('hassalt', !!(G && (G.salt || G.mk)));
  if (!b && on) { b = document.createElement('button'); b.type = 'button'; b.className = 'ib'; b.id = 'forumb'; b.innerHTML = '<span class="tl">Forum</span><b id="forumn"></b>'; b.onclick = openForum; $('#mktb').parentNode.insertBefore(b, $('#mktb').nextSibling); }
  if (!b) return; b.hidden = !on; if (!on) return;
  var pi = humanSeat(), n = G.pl[pi].tiles.length; $('#forumn').textContent = n; b.setAttribute('aria-label', 'Forum: you hold ' + word(n, 'tile', 'tiles')); b.classList.toggle('low', usable(pi).length > 0);
}
function openForum() {
  var pi = humanSeat(), p = G.pl[pi], ms = usable(pi), can = function (id) { return ms.some(function (m) { return m.id === id; }); };
  drawer('Forum', '<h3 class="ph">Your tiles' + (ms.some(function (m) { return m.t === 'tile'; }) ? ': tap Use' : '') + '</h3>' + (p.tiles.length ? p.tiles.map(function (id) { var t = D.TILES[id]; return '<div class="frow">' + tileHTML(id) + '<div class="t"><b>' + esc(t.n) + '</b>' + esc(D.tileText(id, !!G.salt, !!G.mk)) + '.<br><span class="small">' + tileWhen(t) + (t.blue ? '. Stays with you' : t.role === 'end' ? '' : '. Used once') + '</span></div>' + (can(id) ? '<button type="button" class="btn" data-use="' + id + '">Use</button>' : '') + '</div>'; }).join('') : '<p class="small">None.' + (G.forum.closed ? '' : ' A Herald that takes 4 cards or more back brings one.') + '</p>') +
    (G.forum.closed ? '' : '<h3 class="ph">Open for the next Herald</h3><div class="fts">' + G.forum.open.map(function (id, i) { return '<div class="fo">' + tileHTML(id) + '<span class="small">' + D.FORUM_NEED[i] + '+ cards back</span></div>'; }).join('') + '</div>') + (canSalt(pi) ? '<button type="button" class="btn alt" id="fsalt">Turn 1 salt into a good</button>' : ''));
  $('#drawer').querySelectorAll('[data-use]').forEach(function (b) { b.onclick = function () { $('#drawer').hidden = true; startTile(b.getAttribute('data-use')); }; });
  $('#drawer').querySelectorAll('[data-ft]').forEach(function (b) { b.onclick = function () { banner(D.TILES[b.getAttribute('data-ft')].n + ': ' + D.tileText(b.getAttribute('data-ft'), !!G.salt, !!G.mk), b); }; });
  if ($('#fsalt')) $('#fsalt').onclick = function () { $('#drawer').hidden = true; openSalt(); };
}
function withTiles(list) {
  if (!G || !G.pl) return list; list = withFish(list); var pi = G.phase === 'play' ? VT.sideToAct(G) : -1; if (pi < 0 || !isHuman(pi) || UI.busy) return list;
  if (G.forum && usable(pi).length) list = list.concat([{ t: 'Tiles', alt: true, f: openForum }]);
  return canSalt(pi) ? list.concat([{ t: 'Use salt', alt: true, f: openSalt }]) : list;
}
// the Herald's tile, and tiles after the card is done. true = this prompt is mine
function forumPrompt(pi, me) {
  if (G.auc) { aucPrompt(pi, me); return true; }
  var pd = G.pend; if (!pd || (G.drop && G.drop.length)) return false;
  if (pd.h === 'forum') {
    say(me + 'Take a forum tile'); acts([{ t: 'Choose', glow: true, f: openGrab }, { t: 'No tile', alt: true, f: function () { closeSheet(); move({ t: 'done' }); } }]);
    if (!UI.sheet && UI._auto !== 'f' + G.turn) { UI._auto = 'f' + G.turn; openGrab(); }
    return true;
  }
  if (pd.h === 'after') { say(me + 'Use a tile, or end your turn'); acts([{ t: 'End turn', glow: true, f: function () { move({ t: 'done' }); } }]); return true; }
  return false;
}
// the auction for the first tiles
function aucPrompt(pi, me) {
  var a = G.auc, free = a.k == null, last = a.tiles.length === 2;
  if (free) { say(me + (last ? 'Take one of the last two tiles' : 'Pick a tile and open the bidding')); acts([{ t: 'Choose', glow: true, f: openAuc }]); if (!UI.sheet) openAuc(); return; }
  closeSheet(); var id = a.tiles[a.k]; say(me + 'Bid for ' + D.TILES[id].n + ', or pass', false, G.pl[a.by].name + ' bids ' + a.high + '. ' + D.tileText(id, !!G.salt, !!G.mk));
  acts([{ t: 'Bid ' + (a.high + 1), glow: true, f: function () { move({ t: 'bid', b: a.high + 1 }); } }, { t: 'Bid ' + (a.high + 2), alt: true, f: function () { move({ t: 'bid', b: a.high + 2 }); } }, { t: 'Pass', alt: true, f: function () { move({ t: 'pass' }); } }]);
}
function openAuc() {
  openSheet(G.auc.tiles.length === 2 ? 'Take a tile' : 'Tile auction', '<p class="lead">' + (G.auc.tiles.length === 2 ? 'It costs nothing' : 'You open with 0 points. Others may go higher') + '</p><div class="fts">' + G.auc.tiles.map(function (id, i) { return '<div class="fo">' + tileHTML(id, 'glow', 'data-au="' + i + '"') + '<span class="small">' + esc(D.tileText(id, !!G.salt, !!G.mk)) + '</span></div>'; }).join('') + '</div>', false);
  $('#sheet').querySelectorAll('[data-au]').forEach(function (b) { b.onclick = function () { closeSheet(); move({ t: 'offer', k: +b.getAttribute('data-au'), b: 0 }); }; });
}
function openGrab() {
  openSheet('Take one tile', '<p class="lead">More cards taken back open more tiles</p><div class="fts">' + G.forum.open.map(function (id, i) { var on = id && i < G.pend.max; return '<div class="fo' + (on ? '' : ' no') + '">' + tileHTML(id, on ? 'glow' : '', 'data-gr="' + i + '"' + (on ? '' : ' aria-disabled="true"')) + '<span class="small">' + (on ? esc(D.tileText(id, !!G.salt, !!G.mk)) : id ? D.FORUM_NEED[i] + ' cards needed' : '') + '</span></div>'; }).join('') + '</div>');
  $('#sheet').querySelectorAll('[data-gr]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-gr'); if (i >= G.pend.max || !G.forum.open[i]) { banner('Needs ' + D.FORUM_NEED[i] + ' cards taken back', b); return; } closeSheet(); move({ t: 'grab', s: i }); }; });
}
// a list of moves, one button each
function moveLabel(m) {
  if (m.t === 'sail') return 'Take ' + gn(m.g, 1);
  var g = m.g && cap1(gn(m.g, 1));
  var fl = fishLabel(m); if (fl) return fl;
  if (m.t === 'prov') { var b = m.g || G.prov[m.p].g; return m.sell ? 'Sell 1 ' + gn(b, 1) + ' for ' + D.PRICE[b] : 'Take ' + gn(b, 1); }
  if (m.id === 'found') return VT.CITY[m.c].n; if (m.id === 'recruit') return (m.k === 'L' ? 'Cart' : 'Ship') + ' in ' + VT.CITY[m.c].n;
  if (m.id === 'grain') return m.n + ' grain for ' + 2 * m.n; if (m.id === 'quarter') return cap1(gn(G.prov[m.p].g, 1)) + ' (' + D.PROVS.filter(function (x) { return x.id === m.p; })[0].n + ')';
  if (m.id === 'recall') return D.CARDS[G.pl[VT.sideToAct(G)].disc[m.i]].n; if (m.id === 'pawn') return g + ' for ' + (D.PRICE[m.g] - 2); if (m.id === 'errand') return g + ' for ' + D.PRICE[m.g];
  return g || 'Use it';
}
function chooseMove(title, ms) {
  openSheet(title, '<div class="choice many">' + ms.map(function (m, i) { return '<button type="button" class="btn alt" data-mi="' + i + '">' + (m.g && !m.p ? gIcon(m.g) + ' ' : '') + esc(moveLabel(m)) + '</button>'; }).join('') + '</div>');
  $('#sheet').querySelectorAll('[data-mi]').forEach(function (b) { b.onclick = function () { UI.selProv = null; closeSheet(); move(ms[+b.getAttribute('data-mi')]); }; });
}
// pick n goods one after the other; left = how many of each may be picked (null: any)
function pickGoods(title, n, left, done, got) {
  got = got || [];
  if (got.length === n) { closeSheet(); done(got); return; }
  openSheet(title, '<p class="lead">' + (n > 1 ? 'Pick ' + (got.length + 1) + ' of ' + n : 'Pick one') + '</p><div class="choice many">' + D.GOODS.filter(function (g) { return !left || left[g] > 0; }).map(function (g) { return '<button type="button" class="btn alt" data-pg="' + g + '">' + gIcon(g) + ' ' + cap1(gn(g, 1)) + '</button>'; }).join('') + '</div>');
  $('#sheet').querySelectorAll('[data-pg]').forEach(function (b) { b.onclick = function () { var g = b.getAttribute('data-pg'); if (left) { left = Object.assign({}, left); left[g]--; } pickGoods(title, n, left, done, got.concat(g)); }; });
}
function openSalt() { pickGoods('Turn 1 salt into', 1, null, function (g) { move({ t: 'salt', g: g[0] }); }); }
function startTile(id) {
  var pi = VT.sideToAct(G), p = G.pl[pi], ms = usable(pi).filter(function (m) { return m.id === id; }), n = D.TILES[id].n; if (!ms.length) return;
  if (id === 'caravan') { pickGoods('Swap which 2 goods?', 2, p.goods, function (a) { if (G.salt) move({ t: 'tile', id: id, gs: a }); else pickGoods('Take which 2 goods?', 2, null, function (b) { move({ t: 'tile', id: id, gs: a, to: b }); }); }); return; }
  if (id === 'taster') { pickGoods('Swap which good?', 1, p.goods, function (a) { if (G.salt) move({ t: 'tile', id: id, g: a[0] }); else pickGoods('Take which good?', 1, null, function (b) { move({ t: 'tile', id: id, g: a[0], to: b[0] }); }); }); return; }
  if (ms.length === 1) move(ms[0]); else chooseMove(n + ': pick one', ms);
}

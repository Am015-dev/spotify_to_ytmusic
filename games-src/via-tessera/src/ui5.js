// ---------- table feel: tabbed info drawer, card detail sheet, market zone on the table, player mats with every held piece ----------
// Owns: openTab, cardDetail, renderMktZone, the hover tip and long-press. Wraps drawer() and renderRace() (ui1/ui3) without changing them.
var TABS = [['market', 'Market'], ['cards', 'Cards'], ['goals', 'Goals'], ['log', 'Log'], ['rules', 'Rules']];
function marketTabHTML() {
  var h = '<p class="lead">' + word(G.deck.length + G.disp.filter(function (x) { return x != null; }).length, 'card', 'cards') + ' left. Empty market ends the game.</p><div class="mrow tabrow">';
  G.disp.forEach(function (id, s) {
    if (id == null) { h += '<div class="mc"><div class="pile">bought</div></div>'; return; }
    h += '<div class="mc">' + cardHTML(id, '', 'data-s="' + s + '"') + '<div class="price">' + priceHTML(s, false) + '</div></div>';
  });
  var buying = G.pend && G.pend.h === 'buy' && isHuman(VT.sideToAct(G));
  return h + '</div>' + (buying ? '<button type="button" class="btn" id="tbuy">Buy a card now</button>' : '<p class="small">Patron or Censor cards buy these.</p>');
}
function pileHTML(ids, none) { return ids.length ? '<div class="mrow tabrow">' + ids.map(function (id) { return cardHTML(id, ''); }).join('') + '</div>' : '<p class="small">' + none + '</p>'; }
function cardsTabHTML() {
  var me0 = UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0, p = G.pl[me0];
  return '<h3 class="ph">Your hand (' + p.hand.length + ')</h3>' + pileHTML(p.hand, 'No cards in hand.') +
    '<h3 class="ph">Your played pile (' + p.disc.length + ')</h3>' + pileHTML(p.disc.slice().reverse(), 'Nothing played yet. The Herald takes these back.') +
    G.pl.map(function (o, i) { return i === me0 ? '' : '<h3 class="ph">' + esc(o.name) + '’s played pile, top card first</h3>' + pileHTML(o.disc.slice().reverse(), 'Nothing played yet.'); }).join('');
}
function logTabHTML() { var l = G.log.slice(-30).reverse(); return l.length ? '<ol class="logl">' + l.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' : '<p class="small">Nothing has happened yet.</p>'; }
function openTab(k) {
  if (!G) k = 'rules';
  if (k === 'rules') { showRules(); return; }
  UI.tabOn = k;
  if (k === 'market') drawer('Market', marketTabHTML());
  else if (k === 'cards') drawer('Cards', cardsTabHTML());
  else if (k === 'goals') drawer('Goals: points so far', scoreTable());
  else drawer('What happened', logTabHTML());
  var ft = $('#tab-' + k); if (ft && !$('#drawer').contains(document.activeElement)) ft.focus();
  var tb = $('#tbuy'); if (tb) tb.onclick = function () { $('#drawer').hidden = true; openMarket(true); };
}
var _drawerBase = drawer;
drawer = function (title, html) {
  var k = UI.tabOn; UI.tabOn = null; _drawerBase(title, html);
  var d = $('#drawer'), pn = d.querySelector('.panel'); d.classList.toggle('tabbed', !!k); if (!k) return;
  var bar = document.createElement('div'); bar.className = 'tabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Game information');
  bar.innerHTML = TABS.map(function (t) { var on = t[0] === k; return '<button type="button" role="tab" id="tab-' + t[0] + '" data-tab="' + t[0] + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + t[1] + '</button>'; }).join('');
  pn.insertBefore(bar, pn.querySelector('.sh-head').nextSibling);
  var body = document.createElement('div'); body.setAttribute('role', 'tabpanel'); body.setAttribute('aria-labelledby', 'tab-' + k); body.className = 'tabbody';
  while (bar.nextSibling) body.appendChild(bar.nextSibling);
  pn.appendChild(body);
  bar.onclick = function (e) { var b = e.target.closest('[data-tab]'); if (b) { openTab(b.getAttribute('data-tab')); var f = $('#tab-' + b.getAttribute('data-tab')); if (f) f.focus(); } };
  bar.onkeydown = function (e) {
    var i = TABS.map(function (t) { return t[0]; }).indexOf(k), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (n == null) return; e.preventDefault(); n = (n + TABS.length) % TABS.length; openTab(TABS[n][0]); $('#tab-' + TABS[n][0]).focus();
  };
};
// ---------- card detail sheet (tap a card inside a tab, right-click, long-press, or press i on a focused card) ----------
function cardDetail(id) {
  var c = D.CARDS[id], gd = D.ALLGODS.filter(function (x) { return x.id === c.god; })[0], cost = '';
  for (var g in c.cost) for (var i = 0; i < c.cost[g]; i++) cost += gIcon(g);
  var act = c.act === 'spec' ? 'Maker' : D.ACTS[c.act].n;
  drawer(c.n, '<div class="cdet"><div class="big">' + cardHTML(id, '', 'tabindex="-1" disabled aria-hidden="true"').replace('<button', '<span').replace('</button>', '</span>') + '</div><dl>' +
    '<dt>Role</dt><dd>' + esc(act) + ': ' + esc(cardWhat(c)) + '</dd>' +
    '<dt>Scores for</dt><dd><span class="gi">' + icon(gd.icon) + '</span> <b>' + esc(gd.n) + '</b>: ' + esc(gd.rule) + '</dd>' +
    '<dt>Price</dt><dd>' + (cost || 'Starting card, not sold') + (c.deck ? ' <span class="small">(market slots add extra goods)</span>' : '') + '</dd></dl></div>');
}
var LP = { t: null, fired: false };
document.addEventListener('pointerdown', function (e) {
  var b = e.target.closest && e.target.closest('.cd[data-card]'); LP.fired = false; clearTimeout(LP.t); if (!b) return;
  LP.t = setTimeout(function () { LP.fired = true; hideTip(); cardDetail(+b.getAttribute('data-card')); }, 480);
}, true);
['pointerup', 'pointercancel', 'pointermove'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (ev !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(LP.t); }, true); });
document.addEventListener('click', function (e) {
  if (LP.fired) { LP.fired = false; e.stopPropagation(); e.preventDefault(); return; }
  var b = e.target.closest && e.target.closest('#drawer.tabbed .cd[data-card], #mktzone .cd[data-card]');
  if (b) { e.stopPropagation(); e.preventDefault(); cardDetail(+b.getAttribute('data-card')); }
}, true);
document.addEventListener('contextmenu', function (e) { var b = e.target.closest && e.target.closest('.cd[data-card]'); if (b) { e.preventDefault(); cardDetail(+b.getAttribute('data-card')); } });
document.addEventListener('keydown', function (e) { if ((e.key === 'i' || e.key === 'I') && document.activeElement && document.activeElement.matches('.cd[data-card]')) { e.preventDefault(); cardDetail(+document.activeElement.getAttribute('data-card')); } });
// hover tip on mouse: name, role, patron (never covers the card: sits above it)
function hideTip() { var t = $('#cdtip'); if (t) t.classList.remove('on'); }
document.addEventListener('pointerover', function (e) {
  if (e.pointerType !== 'mouse') return; var b = e.target.closest && e.target.closest('.cd[data-card]'); if (!b) { hideTip(); return; }
  var c = D.CARDS[+b.getAttribute('data-card')], gd = D.ALLGODS.filter(function (x) { return x.id === c.god; })[0], t = $('#cdtip');
  if (!t) { t = document.createElement('div'); t.id = 'cdtip'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t); }
  t.innerHTML = '<b>' + esc(c.n) + '</b><span>' + esc(cardWhat(c)) + '</span><span>' + icon(gd.icon) + ' ' + esc(gd.n) + ': ' + esc(gd.rule) + '</span><i>Right-click for details</i>';
  var r = b.getBoundingClientRect(); t.classList.add('on');
  var w = t.offsetWidth, h = t.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 10;
  ['#prompt', '#banner.on'].forEach(function (q) { var e = document.querySelector(q), o = e && e.getBoundingClientRect(); if (o && o.width && x < o.right && x + w > o.left && y < o.bottom && y + h > o.top) y = o.top - h - 8; });   // never over the instruction or the rival's sentence
  if (y < 8) y = Math.min(innerHeight - h - 8, r.bottom + 10);
  t.style.left = x + 'px'; t.style.top = y + 'px';
});
// ---------- market zone: the six market cards lie on the table beside the map when there is room ----------
function renderMktZone() {
  var z = $('#mktzone');
  if (!z) { z = document.createElement('aside'); z.id = 'mktzone'; z.setAttribute('aria-label', 'Market'); document.getElementById('app').appendChild(z); }
  if (!G) { z.innerHTML = ''; return; }
  document.body.classList.toggle('mzon', innerWidth >= 1200 && innerHeight >= 700);   // the stylesheet keeps this column free at the same sizes
  var left = G.deck.length + G.disp.filter(function (x) { return x != null; }).length;
  z.innerHTML = '<h2>Market <b>' + left + '</b> left</h2><div class="mz">' + G.disp.map(function (id, s) {
    return id == null ? '<div class="mc"><div class="pile">bought</div></div>' : '<div class="mc">' + cardHTML(id, '', 'data-s="' + s + '"') + '<div class="price">' + priceHTML(s, false) + '</div></div>';
  }).join('') + '</div>' + (G.forum && !G.forum.closed ? '<h2>Forum</h2><div class="mz ftz">' + G.forum.open.map(function (id) { return tileHTML(id); }).join('') + '</div>' : '');
}
// player mats: every held good on the strip, as pieces
var _renderRaceBase = renderRace;
renderRace = function () {
  _renderRaceBase();
  if (!G) return;
  document.querySelectorAll('#race .strip').forEach(function (s) {
    var p = G.pl[+s.getAttribute('data-pl')], h = '';
    VT.goodsOf(p).forEach(function (g) { h += '<span class="hg' + (p.goods[g] ? '' : ' none') + '" title="' + D.GOOD_NAME[g] + '">' + gIcon(g) + '<b>' + p.goods[g] + '</b></span>'; });
    s.insertAdjacentHTML('beforeend', '<span class="held" aria-label="Goods held">' + h + '</span>');
  });
  renderMktZone();
};
window.addEventListener('load', function () {
  $('#plb').onclick = function () { openTab('goals'); };
  $('#helpb').onclick = function () { openTab('rules'); };
  $('#mktb').onclick = function () { if (!G) return; if (G.pend && G.pend.h === 'buy' && isHuman(VT.sideToAct(G))) openMarket(true); else openTab('market'); };
  var lg = document.createElement('button'); lg.type = 'button'; lg.className = 'ib'; lg.id = 'logb'; lg.setAttribute('aria-label', 'Cards, log and more');
  lg.innerHTML = '<svg viewBox="0 0 24 24" class="ic ln"><path d="M5 4h10l4 4v12H5zM8 11h8M8 15h8"/></svg>';
  lg.onclick = function () { openTab('cards'); };
  $('#helpb').parentNode.insertBefore(lg, $('#helpb'));
  document.querySelectorAll('.hud-r .ib').forEach(function (b) { var t = { mktb: 'Market', plb: 'Goals', logb: 'Cards', helpb: 'Rules', menub: 'Menu' }[b.id]; if (t && !b.querySelector('.tl')) b.insertAdjacentHTML('beforeend', '<span class="tl">' + t + '</span>'); });
});

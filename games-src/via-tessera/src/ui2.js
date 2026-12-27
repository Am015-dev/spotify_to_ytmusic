// ui2: the one prompt line and its buttons, taps on the map and the hand, sheets (market, trade, choices), moves, the rival's turn, effects.
function word(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
function acts(list) {
  list = withTiles(list);   // forum tiles that can be used now (forum.js)
  $('#acts').innerHTML = list.map(function (a, i) { return '<button type="button" class="btn' + (a.alt ? ' alt' : '') + (a.glow ? ' glow' : '') + (a.cls ? ' ' + a.cls : '') + '" data-act="' + i + '"' + (a.dis ? ' disabled' : '') + '>' + esc(a.t) + '</button>'; }).join('');
  UI._acts = list;
}
// t: the order (a verb and the thing). more: a second, quieter line: what a card does, why, what the rival did
function say(t, wait, more) { var p = $('#prompt'); p.textContent = t; p.classList.toggle('wait', !!wait); if (more) p.insertAdjacentHTML('beforeend', '<small>' + esc(more) + '</small>'); }
function taxSum() { var s = 0; if (G.mk) { for (var q in G.prov) if (!G.prov[q].f) s++; return s + (D.M.tax || 0); } for (var k in G.prov) if (!G.prov[k].up && G.prov[k].g) s += VT.stage(G, k) < 4 ? VT.coinsOf(G, k) : 0; return s + (D.M.tax || 0); }
function renderPrompt() {
  var row = $('#ptrow'); if (row) row.remove();
  if (!G) return;
  if (G.phase !== 'play') { say('Game over'); acts([{ t: 'Scores', f: showResult }]); return; }
  var pi = VT.sideToAct(G);
  if (!isHuman(pi) || UI.busy) {
    var rv = UI.busy && UI._tapw;   // rival's step is read: a tap goes on
    if (rv) say('Tap to go on', true, UI.cap); else say(UI.busy && UI.cap || G.pl[pi].name + '’s turn', true);
    var rl = rv ? [{ t: 'Go on', glow: true, f: hurry }] : []; if (UI.busy && !testing() && !(rv && G.np < 3)) rl.push({ t: 'Skip to my turn', alt: true, f: skipRival });
    acts(rl);
    UI.hint = null; showFinger(null); return;
  }
  var p = G.pl[pi], pd = G.pend, me = p.name === 'You' ? '' : p.name + ': ';
  computeHint();
  if (vetoPrompt(pi, me) || seawayPrompt(pi, me) || fishPrompt(pi, me) || partnerPrompt(pi, me) || forumPrompt(pi, me)) return;   // the Herald's tile, or tiles after the card (forum.js)
  if (G.drop && G.drop.length) { say(me + 'Storehouse full: pick goods'); acts([]); openTake(); return; }
  if (!pd) {
    if (UI.sel == null) { say(G.ender >= 0 && G.ender !== pi ? (me || '') + 'Last turn: pick a card' : (me || 'Your turn: ') + 'pick a card'); var why = teamHint(pi) || !me && !window.GXST_LESSON() && G.pl[pi].houses.length === 0 && !UI.lastRecap ? 'Most points wins. Your cards already score ' + VT.score(G, pi).total + '.' : !me && UI.lastRecap; if (why) $('#prompt').insertAdjacentHTML('beforeend', '<small>' + esc(why) + '</small>'); acts([]); showChips(); }
    else { var c = D.CARDS[p.hand[UI.sel]]; say('Play ' + c.n + ', or pick another', false, cardWhat(c) + '. Scores for ' + godName(c.god)); acts([{ t: 'Play ' + c.n, glow: true, f: function () { playSel(); } }]); if (c.act === 'dipl' && !VT.copyMoves(G, pi).length) $('#prompt').insertAdjacentHTML('beforeend', '<small>Warning: there is nothing to copy now</small>'); var an = answerText(c); if (an) $('#prompt').insertAdjacentHTML('beforeend', '<small>' + esc(an) + '</small>'); }
    return;
  }
  var h = pd.h;
  if (h === 'arch-move') {
    var left = Math.max(pd.steps, D.M.SEAS ? VT.shipSteps(pd) : 0);
    if (left <= 0) say('No steps left: tap ' + (VT.nearCities(G, pi).some(function (c) { return VT.canBuild(G, pi, c); }) ? 'Build' : 'End moves'));
    else if (UI.selCol != null) say(D.M.SEAS ? (p.cols[UI.selCol].t === 'L' ? 'Tap a glowing prize' : 'Tap a sea. A + sea lets you build') : p.cols[UI.selCol].at && p.cols[UI.selCol].at.tr != null ? 'Tap a space on the ship track' : 'Tap a stop. Stops with + let you build');
    else sayMore('Move a cart or ship: ' + word(left, 'step', 'steps') + (pd.extra ? ', ' + pd.extra + ' for ships' : ''), p.cols.filter(function (c) { return c.at; }).map(function (c) { return colPos(c, pi); }));
    var canB = VT.nearCities(G, pi).some(function (c) { return VT.canBuild(G, pi, c); });   // never offer a build that leads nowhere
    acts([{ t: canB ? 'Build' : left <= 0 ? 'End moves' : 'Skip moving', alt: !canB && left > 0, glow: left <= 0, f: function () { UI.selCol = null; move({ t: 'mdone' }); } }].concat(D.M.SEAS && left > 0 ? openLook() : []));
  } else if (h === 'arch-build') {
    var bl = VT.validMoves(G).filter(function (m) { return m.t === 'build'; }), n = bl.length;
    if (n) sayMore('Tap a glowing city to build', bl.map(function (m) { return VT.CITY[m.c]; })); else say('Nothing to build: tap Done', false, buildWhy(pi));
    acts([{ t: 'Done', alt: n > 0, glow: n === 0, f: function () { move({ t: 'done' }); } }]);
  } else if (h === 'pref') {
    var tx = taxSum();
    if (UI.selProv) { say('Produce in ' + D.PROVS.filter(function (x) { return x.id === UI.selProv; })[0].n + '?', false, prodPreview(UI.selProv) + '. Or tap another'); acts([{ t: 'Produce', glow: true, f: function () { var x = UI.selProv, ms = VT.validMoves(G).filter(function (m) { return m.t === 'prov' && m.p === x; }); if (ms.length > 1) { chooseMove('Your bonus good', ms); return; } UI.selProv = null; move({ t: 'prov', p: x }); } }, { t: 'Taxes +' + tx, alt: true, cls: 'tax', f: function () { if (G.mk) fishTaxes(); else move({ t: 'pcoins' }); } }]); }
    else { say('Tap a glowing region to produce', false, 'Your houses there pay you.' + (wideTable() ? '' : ' Drag for more')); acts((VT.maySpy(G, pi) && VT.copyMoves(G, pi).length ? [{ t: 'Copy a card', alt: true, f: openCopy }] : []).concat([{ t: 'Produce', dis: true }, { t: 'Taxes +' + tx, alt: true, cls: 'tax', f: function () { if (G.mk) fishTaxes(); else move({ t: 'pcoins' }); } }])); }
  } else if (h === 'merc') { say(pd.six ? 'Trade 6 single goods' : 'Trade up to ' + VT.tradeKinds(G, pi) + ' kinds of goods'); acts([{ t: 'Trade', glow: true, cls: 'opens', f: openTrade }]); var ls = window.GXST && GXST.active();   // the first lesson ends on the card itself: no sheet flashing under its success card
    if (!UI.sheet && !(ls && ls.id === 'play') && UI._auto !== 'm' + G.turn + !!pd.fish) { UI._auto = 'm' + G.turn + !!pd.fish; openTrade(); } }
  else if (h === 'buy') { say('Buy ' + (pd.consul ? '1 card, no extra' : 'up to ' + word(pd.left, 'card', 'cards'))); acts([{ t: 'Market', glow: true, cls: 'opens', f: function () { openMarket(true); } }, { t: 'Done', alt: true, f: function () { closeSheet(); move({ t: 'done' }); } }]); if (!UI.sheet && UI._auto !== 'b' + G.turn + !!pd.fish) { UI._auto = 'b' + G.turn + !!pd.fish; openMarket(true); } }
  else if (h === 'colo') {
    var coins = D.COLONIST_COINS + VT.onBoard(p), can = VT.validMoves(G).some(function (m) { return m.t === 'place'; });
    say(pd.placed ? (can ? 'Place more, or finish' : 'All placed: tap Done') : (can ? 'Tap a city for a cart or ship' : 'Take the coins'));
    var a = []; if (!pd.placed) a.push({ t: '+' + coins + ' coins', glow: !can, f: function () { move({ t: 'ccoins' }); } }); else a.push({ t: 'Done', glow: !can, f: function () { move({ t: 'done' }); } });
    acts(a);
  } else if (h === 'trib') {
    say('Add a cart or ship?', false, 'It costs 1 grain and 1 tool');
    var a2 = [];
    if (pd.placed || !VT.heraldSpots(G, pi).length) say('Use a tile, or go on');
    else if (D.M.SAIL) say('Tap one of your towns for a cart or ship'); else if (D.M.SEAS) say('Tap a sea for a ship, the camp for a cart');
    else VT.heraldSpots(G, pi).forEach(function (s) { a2.push({ t: (s.k === 'L' ? 'Cart' : 'Ship') + (D.START[s.k].length > 1 ? ' in ' + VT.CITY[s.c].n : ''), f: function () { move({ t: 'place', c: s.c, k: s.k }); } }); });
    var forts = VT.validMoves(G).filter(function (m) { return m.t === 'fort'; });
    if (forts.length) say('Tap a glowing fort to take its good');
    a2.push({ t: 'No', alt: true, f: function () { move({ t: 'done' }); } }); acts(a2);
  } else if (h === 'dipl') {
    var cp = VT.validMoves(G).filter(function (m) { return m.t === 'copy'; }), topOf = function (m) { return D.CARDS[copyId(m)].n; };
    if (cp.length > 1) { say('Copy whose last card?'); acts([{ t: 'Choose', glow: true, f: openCopy }, { t: 'Skip', alt: true, f: function () { closeSheet(); move({ t: 'done' }); } }]); if (!UI.sheet && UI._auto !== 'd' + G.turn) { UI._auto = 'd' + G.turn; openCopy(); } }
    else if (cp.length) { say('Copy ' + (cp[0].s != null ? 'the market’s ' : G.pl[cp[0].o].name + '’s ') + topOf(cp[0]) + '?'); acts([{ t: 'Copy', glow: true, f: function () { move(cp[0]); } }, { t: 'Skip', alt: true, f: function () { move({ t: 'done' }); } }]); }
    else { say('Nothing to copy: tap Done'); acts([{ t: 'Done', glow: true, f: function () { move({ t: 'done' }); } }]); }
  }
}
// says t, and once the camera has settled also that some of the places to tap (pts) lie outside the view
function sayMore(t, pts) {
  var pd = G.pend; say(t);
  setTimeout(function () {
    if (!G || G.pend !== pd || UI.busy || $('#prompt').firstChild.data !== t) return;
    var v = UI.view, hv = v.w * boardBox().h / boardBox().w;
    if (pts.some(function (q) { return q.x < v.x || q.x > v.x + v.w || q.y < v.y || q.y > v.y + hv; })) say(t + '. Drag the map for more');
  }, still() ? 0 : 700);
}
// why nothing can be built: no city next to a cart or ship, or the goods / coins are missing
function buildWhy(pi) {
  var p = G.pl[pi], near = VT.nearCities(G, pi).filter(function (c) { return G.city[c].h.indexOf(pi) < 0; });
  if (!near.length) return 'No new city next to your pieces';
  if (p.goods.brick < 1 && near.every(function (c) { return G.city[c].g !== 'brick'; })) return 'Need 1 brick to build';
  return 'Need more goods or coins';
}
// what ruling a region would give, before you commit: only what fits in each storehouse
function prodPreview(pid) {
  var pi = VT.sideToAct(G), gains = G.pl.map(function () { return 0; }), st = G.prov[pid], flood = D.M.flood && D.M.flood[G.flood] === pid ? 1 : 0, fish = 0, short = [];
  D.CITIES.forEach(function (c) { if (c.p === pid) G.city[c.id].h.forEach(function (o) { gains[o]++; }); });
  if (G.mk) { var me = G.pl[pi], want = st.f + (G.pm === pi ? 1 : 0); fish = Math.max(0, Math.min(want, 2 * VT.room(me) + (me.fish || 0) % 2)); if (fish < want) short.push(pi); gains[pi] += flood; }
  else gains[pi] += (st.ash ? 0 : G.pm === pi ? 2 : 1) + flood;
  var fit = gains.map(function (n, o) {
    var p = G.pl[o]; if (p.bot) return n;
    var room = VT.room(p) - (o === pi && G.mk ? Math.ceil(((p.fish || 0) + fish) / 2) - Math.ceil((p.fish || 0) / 2) : 0), k = Math.max(0, Math.min(n, room));
    if (k < n && short.indexOf(o) < 0) short.push(o); return k;
  });
  var full = short.map(function (o) { return o === pi ? 'your storehouse is full' : G.pl[o].name + '’s storehouse is full'; }).join(', ');
  var rest = G.pl.map(function (q, o) { return o === pi || (!gains[o] && (G.np > 2 || G.mk)) ? '' : ', ' + q.name + ' +' + fit[o]; }).join('');
  var mine = G.mk ? 'You +' + fishN(fish) + (gains[pi] ? ', +' + word(fit[pi], 'good', 'goods') : '') + rest : 'You +' + fit[pi] + rest + ' goods';
  return mine + (full ? ' (' + full + ')' : '');
}

// ---------- taps ----------
function onMapTap(e) {
  if (!G || UI.busy) return;
  var pi = G.phase === 'play' ? VT.sideToAct(G) : 0; if (!isHuman(pi)) return;
  var t = e.target, pd = G.pend;
  var colK = t.getAttribute && t.getAttribute('data-k'), slot = t.closest && t.closest('[data-r]'), city = t.closest && t.closest('[data-c]'), prov = t.closest && t.closest('[data-p]');
  if (pd && pd.h === 'sail' && colK != null) { UI.selCol = +colK; render(); return; }
  if (trackTap(t, pi)) return; if (openTap(t, pi)) return;
  if (pd && pd.h === 'arch-move') {
    if (!slot && D.M.SEAS && UI.selCol != null && city && VT.reach(G, pi, UI.selCol, VT.shipSteps(pd))[city.getAttribute('data-c')]) { move({ t: 'mv', k: UI.selCol, r: city.getAttribute('data-c') }); return; }
    if (slot && UI.selCol != null) { var rid = slot.getAttribute('data-r'), k = UI.selCol; move({ t: 'mv', k: k, r: rid }); return; }
    if (colK != null) { var kk = +colK;
      UI.selCol = kk === UI.selCol ? null : kk; hideNote();
      render(); if (UI.selCol != null) frameTargets(); return; }
    banner(UI.selCol != null ? D.M.SEAS ? 'Tap a glowing sea or prize' : 'Tap a glowing stop on a line' : 'Tap your glowing cart or ship', UI.selCol != null ? '#map .slothit' : '#map .col.glow .colhit'); return;
  }
  if (pd && pd.h === 'arch-build' && city) { var cid = city.getAttribute('data-c'); if (VT.canBuild(G, pi, cid)) move({ t: 'build', c: cid }); else bump(city); return; }
  if (pd && pd.h === 'start' && city) { var cs = city.getAttribute('data-c'); if (VT.canStart(G, cs)) move({ t: 'begin', c: cs }); else bump(city); return; }
  if (pd && pd.h === 'pref' && prov) { var p = prov.getAttribute('data-p'); var ok = UI.selProv === p && UI._acts && UI._acts[0]; if (ok && ok.t === 'Produce') ok.f(); else if (G.prov[p].up) { UI.selProv = p; render(); } else bump(prov); return; }
  if (pd && pd.h === 'colo' && city) { var c2 = city.getAttribute('data-c'); var kinds = ['L', 'S'].filter(function (k) { return VT.canPlaceCol(G, pi, c2, k); }); if (!kinds.length) { bump(city); return; } if (kinds.length === 1) move({ t: 'place', c: c2, k: kinds[0] }); else openPlace(c2); return; }
  if (pd && pd.h === 'crew' && city) { if (!crewTap(pi, city.getAttribute('data-c'))) bump(city); return; }
  if (pd && pd.h === 'trib' && (D.M.SAIL || D.M.SEAS) && city) { var hc = city.getAttribute('data-c'), hm = VT.validMoves(G).filter(function (m) { return m.t === 'place' && m.c === hc; }); if (hm.length > 1) openPlace(hc); else if (hm.length) move(hm[0]); else bump(city); return; }
  if (pd && pd.h === 'trib' && city && !G.city[city.getAttribute('data-c')]) { var fc = city.getAttribute('data-c'); if (VT.validMoves(G).some(function (m) { return m.t === 'fort' && m.c === fc; })) move({ t: 'fort', c: fc }); else if (VT.CITY[fc].fort) showCityTip(fc); return; }
  if (pd && pd.h === 'arch-move' && !slot) { banner('Tap your glowing cart or ship', '#map .col.glow .colhit'); return; }
  var pc = t.closest && t.closest('.col');
  if (pc) { var o = +pc.getAttribute('data-pk').charAt(0), nn = pc.getAttribute('data-ks').split(' ').length, kd = pc.getAttribute('data-t') === 'L' ? ['cart', 'carts', 'roads'] : ['ship', 'ships', 'sea lanes']; banner((G.pl[o].name === 'You' ? 'Your ' : G.pl[o].name + '’s ') + (nn > 1 ? nn + ' ' + kd[1] : kd[0]) + '. Moves along ' + kd[2], pc.querySelector('.colhit')); return; }
  if (city) showCityTip(city.getAttribute('data-c'));
  else if (prov) { var pv = D.PROVS.filter(function (x) { return x.id === prov.getAttribute('data-p'); })[0]; var ps = pv && G.prov[pv.id]; if (pv) banner(G.mk ? pv.n + (ps.f ? ' region: rule it for ' + fishN(ps.f) + ' and goods for its houses' : ' has no fish now. Taxes bring new ones') : ps.up ? pv.n + ' region: rule it for ' + (ps.ash ? 'its goods, no extra' : '1 extra ' + (ps.g ? D.GOOD_NAME[ps.g] : 'good of your choice')) + stageText(pv.id) + (D.M.flood && D.M.flood[G.flood] === pv.id ? ' and 1 grain from the flood' : '') + (D.M.INC && D.M.INC.indexOf(pv.id) >= 0 ? '. Ships on incense earn ' + D.INCENSE_COINS + ' coins' : '') : pv.n + (VT.stage(G, pv.id) > 3 ? ' makes nothing any more' : ' has produced. Taxes here: ' + word(VT.coinsOf(G, pv.id), 'coin', 'coins')), '#map .prov[data-p="' + pv.id + '"] .mk'); }   // a region name hidden to avoid a clash reads on tap
}
function bump(node) { node.classList.add('popin'); setTimeout(function () { node.classList.remove('popin'); }, 450); sfx('no'); }
function showCityTip(cid) {
  var c = VT.CITY[cid], st = G.city[cid];
  var an = '#map .city[data-c="' + cid + '"] .disc';
  if (isPort(c)) { banner(openTip(c), '#map .city[data-c="' + cid + '"]'); return; }
  if (c.fort) { banner(c.n + ': ' + (G.fort[cid] ? 'a Herald with a cart beside it takes the ' + D.GOOD_NAME[G.fort[cid]] : 'empty, nobody builds here'), '#map .city[data-c="' + cid + '"]'); return; }
  if (c.sq) { banner(c.n + ': a ship beside it goes there after your Builder and stays. ' + D.SQUARE_VP + ' points' + (c.sq === 'incense' ? ', and 5 coins when a region by this sea produces' : ''), '#map .city[data-c="' + cid + '"]'); return; }
  if (!st) { var sl = D.START.L.indexOf(cid) >= 0, ss = D.START.S.indexOf(cid) >= 0; banner(c.n + ': ' + (sl && ss ? 'carts and ships start' : sl ? 'new carts start' : 'new ships start') + ' here', an); return; }
  banner(c.n + ' makes ' + D.GOOD_NAME[st.g] + '. ' + (st.h.length ? 'Houses: ' + st.h.map(function (o) { return G.pl[o].name; }).join(', ') : 'No house yet'), an);
}
function onHandTap(e) {
  var b = e.target.closest('.cd'); if (!b || b.disabled || !G || G.phase !== 'play' || UI.busy) return;
  var pi = VT.sideToAct(G); if (!isHuman(pi) || G.pend || (G.drop && G.drop.length)) return;
  var i = +b.getAttribute('data-i');
  if (UI.sel === i) { playSel(); return; }
  UI.sel = i; sfx('tick'); render();
}
function playSel() { var i = UI.sel; UI.sel = null; move({ t: 'play', i: i }); }
document.addEventListener('click', function (e) {
  var a = e.target.closest('[data-act]'); if (a && UI._acts && a.closest('#acts')) { var f = UI._acts[+a.getAttribute('data-act')]; if (f && f.f && !a.disabled) f.f(); }
});

// ---------- what happens, in words and on the board ----------
function gn(g, n) { return g === 'tool' && Math.abs(n) === 1 ? 'tool' : D.GOOD_NAME[g]; }
function lineName(rid) { var r = VT.ROUTE[rid]; return VT.CITY[r.a].n + '–' + VT.CITY[r.b].n; }
// one plain sentence for a move (call it before the move is made)
function phrase(m, pi) {
  var p = G.pl[pi], you = p.name === 'You', who = p.name + ' ', v = function (s) { return who + (you ? s : /(s|x|ch|sh|[^aeiou]y)$/.test(s) ? s.replace(/y$/, 'i') + 'es' : s + 's'); };
  if (m.t === 'play') return v('play') + ' ' + D.CARDS[p.hand[m.i]].n;
  if (D.M.SEAS && (m.t === 'mv' || m.t === 'prize')) return openPhrase(m, v);
  if (m.t === 'mv') return v('move') + ' a ' + (p.cols[m.k].t === 'L' ? 'cart' : 'ship') + ' to the ' + lineName(m.r) + (VT.ROUTE[m.r].t === 'land' ? ' road' : ' sea lane');
  if (m.t === 'build') return v('build') + ' a house in ' + VT.CITY[m.c].n;
  if (m.t === 'prov') return v('make') + ' ' + D.PROVS.filter(function (x) { return x.id === m.p; })[0].n + ' produce';
  if (m.t === 'pcoins') return v('collect') + ' taxes';
  if (m.t === 'ccoins') return v('take') + ' coins';
  if (m.t === 'trade') return m.ops.length ? m.ops.map(function (o, i) { return (i ? '' : who) + (o[1] > 0 ? 'buy' : 'sell') + (you ? ' ' : 's ') + Math.abs(o[1]) + ' ' + gn(o[0], o[1]); }).join(', ') : who + (you ? 'make' : 'makes') + ' no trade';
  if (m.t === 'pick') return v('choose') + ' the ' + D.ACTS[m.a].n;
  if (m.t === 'begin') return v('start') + ' in ' + VT.CITY[m.c].n;
  if (m.t === 'suggest') return v('ask') + ' for the ' + D.CARDS[G.pl[mateOf(pi)].hand[m.i]].n;
  if (m.t === 'take') return v('store') + ' 1 ' + gn(m.g, 1);
  if (m.t === 'fort') return v('take') + ' the good from ' + VT.CITY[m.c].n;
  if (m.t === 'place') return v('add') + ' a ' + (m.k === 'L' ? 'cart' : 'ship') + (VT.CITY[m.c].water ? ' on the ' : ' in ') + (D.M.SEAS && m.k === 'L' ? 'the camp' : VT.CITY[m.c].n);
  if (m.t === 'buy') return v('buy') + ' the ' + D.CARDS[G.disp[m.s]].n + ' card';
  if (m.t === 'offer' || m.t === 'bid') return v('bid') + ' ' + m.b + ' for ' + D.TILES[G.auc.tiles[m.t === 'offer' ? m.k : G.auc.k]].n;
  if (m.t === 'veto') return v('veto') + ' the roll'; if (m.t === 'keep') return '';
  if (m.t === 'sail') return v('sail') + ' to ' + trackSpace(m.to).n + (m.g ? ' for ' + gn(m.g, 1) : ''); if (m.t === 'god') return v('score') + ' ' + godName(m.id) + ' on the ship track';
  if (m.t === 'pass') return v('pass');
  if (m.t === 'stall') return v('pay') + ' ' + fishN(D.STALLS[m.s].f + (m.cons ? 1 : 0)) + ' at the ' + D.STALLS[m.s].n.toLowerCase() + ' stall';
  if (m.t === 'tile') return v('use') + ' ' + D.TILES[m.id].n;
  if (m.t === 'grab') return v('take') + ' ' + D.TILES[G.forum.open[m.s]].n;
  if (m.t === 'salt') return v('turn') + ' 1 salt into ' + gn(m.g, 1);
  if (m.t === 'copy' && m.s != null) return v('copy') + ' the market’s ' + D.CARDS[G.disp[m.s]].n;
  if (m.t === 'copy' && m.j != null) return v('use') + ' Nemo’s ' + D.CARDS[copyId(m)].n;
  if (m.t === 'copy') { var d = G.pl[m.o].disc; return v('copy') + ' ' + (G.pl[m.o].name === 'You' ? 'your ' : G.np > 2 ? G.pl[m.o].name + '’s ' : 'the ') + D.CARDS[d[d.length - 1]].n; }
  return '';
}
// the result in numbers: goods, coins and points that changed
function changes(before, pi, costs) {
  var now = snap(), out = [];
  now.forEach(function (a, i) {
    var b = before[i], t = [];
    VT.goodsOf(G.pl[i]).forEach(function (g) { var d = a.goods[g] - b.goods[g]; if (d > 0 || (d < 0 && costs)) t.push((d > 0 ? '+' : '−') + Math.abs(d) + ' ' + gn(g, d)); });
    var df = a.fish - b.fish; if (df > 0 || (df < 0 && costs)) t.push((df > 0 ? '+' : '−') + Math.abs(df) + ' fish');
    var dc = a.coins - b.coins; if (dc > 0 || (dc < 0 && costs)) t.push((dc > 0 ? '+' : '−') + word(Math.abs(dc), 'coin', 'coins'));
    if (a.score !== b.score && i === pi) t.push((a.score > b.score ? '+' : '−') + word(Math.abs(a.score - b.score), 'point', 'points'));
    if (a.laurel && !b.laurel) t.push('takes the Laurel +' + D.LAUREL_VP);
    var lost = b.hearth ? b.hearth.n * (b.worth - a.worth) : 0;   // Hearth counts goods and coins: what the cards held before are worth less now
    if (lost > 0) t.push('Hearth −' + lost + (i === pi && isHuman(i) ? ' (you spent ' : ' (spent ') + (VT.goodsOf(G.pl[i]).some(function (g) { return a.goods[g] < b.goods[g]; }) ? 'goods)' : 'coins)'));
    if (t.length) out.push((i === pi ? '' : G.pl[i].name + ' ') + t.join(', '));
  });
  return out.join('. ');
}
function ptsOf(m, pi) {   // map points a move is about: [from, to]
  if (m.t === 'mv') return [colPos(G.pl[pi].cols[m.k], pi), { x: GEO[m.r].mx, y: GEO[m.r].my }];
  if (m.t === 'build' || m.t === 'place' || m.t === 'begin' || m.t === 'fort') return [VT.CITY[m.c]];
  if (m.t === 'prize') return [prizeAt(m.to)].concat(m.c ? VT.CITY[m.c] : []);
  if (m.t === 'sail') return [colPos(G.pl[pi].cols[m.k], pi), trackPos(m.to, pi)];
  if (m.t === 'prov') return [provPos({ id: m.p })].concat(D.CITIES.filter(function (c) { return c.p === m.p && G.city[c.id].h.length; }));
  return [];
}
function mark(pts) { L.over.querySelectorAll('.focus').forEach(function (e) { e.remove(); }); (pts || []).forEach(function (p) { el('circle', { 'class': 'focus', cx: p.x, cy: p.y, r: 32 }, L.over); }); }
function scr(p) { var b = $('#board').getBoundingClientRect(), v = UI.view, k = b.width / v.w; return { x: b.left + (p.x - v.x) * k, y: b.top + (p.y - v.y) * k }; }
function mid(sel) { var e = typeof sel === 'string' ? document.querySelector(sel) : sel, r = e && e.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }
// a token, coin or card travels from one place on the table to another
function fly(html, a, b, delay) {
  if (still() || !a || !b) return;
  var d = document.createElement('div'); d.className = 'fly'; d.innerHTML = html; $('#fx').appendChild(d);
  var T = function (p, s) { return 'translate(' + p.x + 'px,' + p.y + 'px) translate(-50%,-50%) scale(' + s + ')'; };
  d.animate([{ transform: T(a, 0.7), opacity: 0 }, { transform: T(a, 1.25), opacity: 1, offset: 0.2 }, { transform: T(b, 1), opacity: 1, offset: 0.92 }, { transform: T(b, 0.8), opacity: 0 }], { duration: 950, delay: delay || 0, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' }).onfinish = function () { d.remove(); };
}
// show a finished move on the table (the state is already the new one)
function showMove(m, pi, before, src) {
  var home = function (i, g) { return UI.mode !== 'hot' && i === 0 ? mid(g === 'coins' ? '#store .coins' : '#store .g.' + g) : mid('#race [data-pl="' + i + '"]'); }, now = snap(), mat = mid('#race [data-pl="' + pi + '"]');
  if (m.t === 'play') { sfx('card'); return; }
  if (m.t === 'mv') {
    sfx('step'); var g = L.cols.querySelector('.col[data-ks~="' + m.k + '"][data-pk^="' + pi + ':"]'), to = colPos(G.pl[pi].cols[m.k], pi);
    if (g && !still()) { var t0 = performance.now(); (function f(t) { var k = Math.max(0, Math.min(1, (t - t0) / 900)), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); g.setAttribute('transform', 'translate(' + (src.x + (to.x - src.x) * e) + ' ' + (src.y + (to.y - src.y) * e) + ')'); if (k < 1) requestAnimationFrame(f); })(t0); }
    return;
  }
  if (m.t === 'build') { sfx('build'); var h = L.cities.querySelector('.city[data-c="' + m.c + '"] .house[data-own="' + pi + '"]'); if (h && !still()) h.firstChild.parentNode.classList.add('drop'); return; }
  if (m.t === 'buy') { fly('<span class="flycard">' + esc(D.CARDS[G.pl[pi].hand[G.pl[pi].hand.length - 1]].n) + '</span>', mid('#mktb'), pi === 0 ? mid('#hand') : mat); sfx('card'); return; }
  var from = m.t === 'prov' ? null : m.t === 'trade' || m.t === 'ccoins' ? mid('#board') : m.t === 'pcoins' || m.t === 'tile' ? mid('#board') : null, n = 0;
  if (m.t === 'prov') { G.city && D.CITIES.forEach(function (c) { if (c.p === m.p) G.city[c.id].h.forEach(function (o) { var gd = G.city[c.id].g; fly(gIcon(gd), scr(c), home(o, gd), 120 * n++); }); }); }
  else if (from) VT.goodsOf(G.pl[pi]).concat('coins').forEach(function (q) { var d = q === 'coins' ? now[pi].coins - before[pi].coins : now[pi].goods[q] - before[pi].goods[q]; if (d > 0) fly((q === 'coins' ? COIN : gIcon(q)) + '<b>+' + d + '</b>', from, home(pi, q), 120 * n++); });
  if (n) sfx('coin');
}
// ---------- moves ----------
function snap() { return G.pl.map(function (p, i) { return { coins: p.coins, goods: Object.assign({}, p.goods), fish: p.fish || 0, score: VT.score(G, i).total, laurel: p.laurel, hearth: VT.score(G, i).by.hearth, worth: VT.patronValues(G, i).hearth, houses: p.houses.length, hand: p.hand.length }; }); }
function move(m) {
  if (!G || G.phase !== 'play') return;
  var before = snap(), pi = VT.sideToAct(G), wasPend = G.pend && G.pend.h, pre = isHuman(pi) ? JSON.stringify(G) : null, say1 = '', src = null;
  try { say1 = phrase(m, pi); src = ptsOf(m, pi)[0]; } catch (e) { }
  try { VT.performMove(G, m); } catch (err) { console.warn(err.message); render(); return; }
  if (pre) { UI.undo = UI.undo || []; UI.undo.push(pre); }
  if (G.phase !== 'play' || VT.sideToAct(G) !== pi || (G.lone && pre && JSON.parse(pre).turn !== G.turn)) UI.undo = [];   // no way back past Nemo's dice
  if (m.t !== 'mv') UI.selCol = null;
  hideNote(); mark();
  if (G.pend && G.pend.h !== 'buy' && G.pend.h !== 'merc' && G.pend.h !== 'dipl') closeSheet();
  if (m.t === 'copy' || G.phase !== 'play' || VT.sideToAct(G) !== pi) closeSheet();   // somebody else acts now (teams: the partner, often with the same kind of card)
  if (!G.pend && !(G.drop && G.drop.length)) closeSheet();
  render(); save();
  var res = changes(before, pi, m.t === 'build' || m.t === 'trade');
  showMove(m, pi, before, src);
  $('#banner').classList.toggle('low', !!src && scr(src).y < $('#board').getBoundingClientRect().top + 130);
  if (say1 && (m.t !== 'play' || res)) banner(say1 + (res ? ': ' + res : ''));
  bumpScores(before); warnMarket(); nemoSays(); tableSays();
  if (G.pend && isHuman(VT.sideToAct(G)) && (G.pend.h !== wasPend || m.t === 'play')) frameTargets();
  if (G.phase === 'end') { setTimeout(showResult, UI.fast ? 50 : 1800); return; }
  if (!isHuman(VT.sideToAct(G))) setTimeout(runAI, UI.fast ? 30 : say1 ? 1500 : 500);
  else if (UI.mode === 'hot' && VT.sideToAct(G) !== pi) banner(G.pl[VT.sideToAct(G)].name + '’s turn');
}
function warnMarket() {
  if (G.ender >= 0 && G.why && G.phase === 'play' && UI._ended !== G.why) { UI._ended = G.why; UI._warned = 0; UI._warn = G.pl[G.ender].name + ' ' + G.why + ': last turn'; return; }
  var left = G.deck.length + G.disp.filter(function (x) { return x != null; }).length;
  if (left <= 2 && left !== UI._warned && G.phase === 'play') { UI._warned = left; UI._warn = left ? 'Only ' + word(left, 'market card', 'market cards') + ' left before the end' : 'The market is empty: last turn'; }
}
function bumpScores(before) { snap().forEach(function (a, i) { var b = document.querySelector('[data-engine-score="' + i + '"]'); if (b && a.score !== before[i].score) { b.classList.remove('popin'); void b.offsetWidth; b.classList.add('popin'); } }); }
// with an anchor: a small note beside the thing you tapped. Without one: the line at the top of the board that says what just happened.
var bannerT = null;
function banner(t, anchor) {
  if (anchor) { setTimeout(function () { if (!showNote(t, anchor)) plainBanner(t); }, 0); return; }
  plainBanner(t);
}
function plainBanner(t) { var b = $('#banner'); b.textContent = t; b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(function () { b.classList.remove('on'); }, UI.fast ? 400 : Math.max(3000, t.length * 70)); }
function hideNote() { $('#note').classList.remove('on'); }

// ---------- the rival's turn: one step at a time. Announce it, show where, do it, leave the result up long enough to read. A tap hurries it ----------
var STEP = { look: 700, read: 1500 };
var _wait = null;
function testing() { return UI.fast || UI.skipR || (window.GXS && GXS.on); }   // tests and Skip run without taps or timers
function wait(ms, f) { var w = { f: f }; _wait = w; w.t = setTimeout(function () { if (_wait === w) _wait = null; f(); }, testing() ? 10 : ms === STEP.look && G && G.np > 2 ? 400 : ms); }   // several rivals: a shorter lead-in, the same time to read
function hurry() { var w = _wait; if (!w) return; _wait = null; UI._tapw = false; clearTimeout(w.t); w.f(); }
// after a rival step is read: wait for a tap (default), or run on after the read time (Menu > Speed). Tests never wait.
function afterRead(f, on) {   // on: read time only, no stop
  if (on || testing() || UI.speed === 'run') { wait(STEP.read, f); return; }
  _wait = { f: f }; UI._tapw = true; render();
}
function skipRival() { UI.skipR = true; UI._tapw = false; hurry(); render(); }
document.addEventListener('pointerdown', function (e) {
  if (!UI.busy || !_wait || !e.target.closest) return;
  if (UI._tapw) { if (!e.target.closest('#drawer,#sheet,#start,#result,#acts,.gxst-card,.hud-r,.strips,.zoom')) hurry(); return; }   // tap anywhere on the table
  if (e.target.closest('#board,#dock')) hurry();
});
function caption(t) { UI.cap = t; say(t, true); }
// one sentence for what a rival did with one kind of action since the last tap
function groupLine(g) {
  var n = g.ms.length, who = G.pl[g.pi].name;
  if (g.k === 'mv' && n > 1) return who + ' moves carts and ships ' + n + ' times';
  else if (g.k === 'build' && n > 1) return who + ' builds in ' + g.ms.map(function (m) { return VT.CITY[m.c].n; }).join(', ');
  else if (g.k === 'stall' && n > 1) return who + ' pays at the ' + g.ms.map(function (m) { return D.STALLS[m.s].n.toLowerCase(); }).join(' and ') + ' stalls';
  else if (g.k === 'buy' && n > 1) return who + ' buys ' + g.cards.join(' and ');
  return g.line;
}
function runAI() {
  if (window.GXR && GXR.isOpen()) { setTimeout(runAI, 400); return; }
  if (!G || G.phase !== 'play') return;
  var pi = VT.sideToAct(G); if (isHuman(pi)) { render(); return; }
  UI.busy = true; UI.cap = G.pl[pi].name + ' is thinking…'; UI._aiCard = null; $('#banner').classList.remove('on'); render();
  var game = G, start = snap(), lists = G.pl.map(function () { return []; }), list = null, grp = null;   // grp: what the rival did since the last tap
  var end = function () { UI.busy = false; UI.cap = ''; UI._aiCard = null; UI.skipR = false; UI._tapw = false; mark(); };
  // one line for the whole group, every stop ringed, then the tap
  var tell = function (p2, f, on) {
    var g = grp, n = g.ms.length, res = changes(g.before, g.pi, g.k !== 'mv'), line = groupLine(g);
    grp = null; UI.cap = line + (res ? ': ' + res : ''); render(); mark(g.pts); afterRead(f, on);
  };
  var step = function () {
    if (!G || G !== game || G.phase !== 'play') { if (G === game) { end(); render(); if (G.phase === 'end') setTimeout(showResult, UI.fast ? 50 : 1800); } return; }   // a rival's silent "done" can end the game too
    var p2 = VT.sideToAct(G);
    if (isHuman(p2) && grp) { tell(p2, step); return; }
    if (isHuman(p2)) { end(); lists.forEach(function (l, i) { if (l.length) recap(i, start, l); }); UI.lastRecap = UI.recaps[(p2 + G.np - 1) % G.np] || UI.lastRecap; if (lone()) nemoSays(); render(); tableSays(); if (UI._warn) banner(UI._warn); UI._warn = ''; FG.turn(); return; }
    list = lists[p2];
    if (grp && grp.pi !== p2) { tell(p2, step); return; }   // the next rival begins only after this one is read
    var m = G.first ? VTFIRST.rival(G) : VAI.choose(G, G.pl[p2].ai || UI.lvl), t = phrase(m, p2), pts = ptsOf(m, p2);
    if (m.t === 'play') { UI._aiCard = G.pl[p2].hand[m.i]; renderRival(); }
    if (!t) { VT.performMove(G, m); render(); save(); wait(20, step); return; }   // "done" steps: nothing changes on the table
    if (grp && grp.k !== 'play' && grp.k !== m.t) { tell(p2, step, true); return; }   // the choice is made again after the tap
    caption(t); fitPoints(pts); mark(pts);
    if (m.t === 'play') fly('<span class="flycard">' + esc(D.CARDS[UI._aiCard].n) + '</span>', mid('#race [data-pl="' + p2 + '"]'), mid('#rivalcard'));
    wait(STEP.look, function () {
      if (G !== game) return;
      var before = snap(), src = pts[0];
      VT.performMove(G, m);
      if (m.t === 'play') list.push(D.CARDS[UI._aiCard].n); else if (m.t === 'build') list.push('house in ' + VT.CITY[m.c].n); else if (m.t === 'buy') list.push('bought ' + D.CARDS[G.pl[p2].hand[G.pl[p2].hand.length - 1]].n); else if (m.t === 'tile' || m.t === 'grab') list.push(m.t === 'tile' ? 'used ' + D.TILES[m.id].n : 'took a forum tile'); else if (m.t === 'prov') list.push(D.PROVS.filter(function (x) { return x.id === m.p; })[0].n + ' produced');
      if (!grp || grp.k === 'play') grp = { k: m.t, pi: p2, before: before, ms: [], pts: [], line: t };
      if (m.t === 'play') grp.line = t + '. ' + cardWhat(D.CARDS[UI._aiCard]).replace(/\bYour\b/g, 'Their').replace(/\byour\b/g, 'their').replace('a rival’s', G.np > 2 ? 'another player’s' : 'your');
      if (m.t === 'buy') grp.cards = (grp.cards || []).concat(D.CARDS[G.pl[p2].hand[G.pl[p2].hand.length - 1]].n);
      grp.ms.push(m); grp.pts = grp.pts.concat(m.t === 'mv' ? pts.slice(1) : pts);
      render(); mark(pts); showMove(m, p2, before, src); bumpScores(before); warnMarket(); save();
      if (G.phase === 'end') { end(); setTimeout(showResult, UI.fast ? 50 : 1800); return; }
      wait(STEP.look, step);
    });
  };
  wait(400, step);
}

// ---------- sheets ----------
function openSheet(title, html, closable) {
  var s = $('#sheet'); UI.sheet = title; UI.sheetX = closable !== false;
  s.innerHTML = '<div class="sh-head"><h2>' + esc(title) + '</h2>' + (closable !== false ? '<button type="button" class="x" data-x aria-label="Close">×</button>' : '') + '</div>' + html;
  s.hidden = false; hideNote(); liftProw();
  var x = s.querySelector('[data-x]'); if (x) x.onclick = closeSheet;
  if (UI.learn && UI.hints) setTimeout(placeFinger, 60);
}
// wide screens: the sheet is centred over the dock, so Undo and Done ride above its top edge
function liftProw() {
  var pr = document.querySelector('.prow'), s = $('#sheet'); if (!pr) return; pr.style.transform = '';
  if (innerWidth < 900 || innerHeight < 521 || s.hidden) return;
  var d = pr.getBoundingClientRect().bottom - (innerHeight - s.offsetHeight - 22); if (d > 0) pr.style.transform = 'translateY(-' + d.toFixed(0) + 'px)';
}
function closeSheet() { var s = $('#sheet'); if (!s.hidden) { s.hidden = true; liftProw(); } UI.sheet = null; UI.mktSel = null; }
function priceHTML(slot, consul) {
  var c = D.CARDS[G.disp[slot]], h = '';
  for (var g in c.cost) for (var i = 0; i < c.cost[g]; i++) h += gIcon(g);
  if (!consul) { var s = VT.surcharge(slot, G); if (G.pend && isHuman(VT.sideToAct(G)) && VT.has(G.pl[VT.sideToAct(G)], 'broker')) s = { any: (s.any || 0) + (s.cloth || 0), wine: s.wine }; if (s.any) for (var j = 0; j < s.any; j++) h += '<span class="g any sur" title="any good">?</span>'; for (var sg in s) if (sg !== 'any') for (var k = 0; k < s[sg]; k++) h += gIcon(sg, 'sur'); }
  return h || '<span class="small">free</span>';
}
function openMarket(buying) {
  var pi = Math.max(0, VT.sideToAct(G)), pd = G.pend, cens = buying && VT.mayCensor(G, pi), consul = buying && pd && (pd.consul || (cens && UI.asCens)), h = '<p class="lead">' + (buying ? '<b>Buy ' + (consul ? '1 card' : 'up to ' + word(pd ? pd.left : 0, 'card', 'cards')) + '.</b> Pay the goods under it.' : 'Cards you can buy later') + '</p><div class="mrow">';
  var hs = UI.hint && UI.hint.t === 'buy' ? UI.hint.s : -1;
  G.disp.forEach(function (id, s) {
    if (id == null) { h += '<div class="mc"><div class="pile">bought</div></div>'; return; }
    var can = buying && pd && pd.left > 0 && VT.canBuyCard(G, pi, s, consul);
    h += '<div class="mc ' + (buying ? (can ? 'can' : 'no') : '') + '">' + cardHTML(id, (can ? 'glow ' : '') + (hs === s ? 'hint' : ''), 'data-s="' + s + '"' + (buying && !can ? ' aria-disabled="true"' : '')) + '<div class="price">' + priceHTML(s, consul) + '</div><div class="note">' + (buying && !can && pd && pd.left > 0 ? 'Need ' + esc(needText(pi, s, consul)) : esc(cardWhat(D.CARDS[id]).split(',')[0].split(' then')[0])) + '</div></div>';
  });
  h += '</div><div class="tsum"><span class="grow deckn">' + word(G.deck.length, 'card', 'cards') + ' left in the deck</span>' + (cens ? '<button type="button" class="btn alt" id="mcens" aria-pressed="' + !!UI.asCens + '">' + (UI.asCens ? 'Buy as a Patron' : 'Buy as a Censor') + '</button>' : '') + (buying ? '<button type="button" class="btn alt" id="mdone">Done buying</button>' : '') + '</div>';
  openSheet(buying ? 'Buy a card' : 'Market', h);
  var mc = $('#mcens'); if (mc) mc.onclick = function () { UI.asCens = !UI.asCens; openMarket(true); };
  var md = $('#mdone'); if (md) md.onclick = function () { closeSheet(); move({ t: 'done' }); };
  var first = $('#sheet .mc.can'); if (first) { var row = $('#sheet .mrow'); row.scrollLeft = Math.max(0, first.offsetLeft - row.offsetLeft - 8); }
  $('#sheet').querySelectorAll('.mc .cd').forEach(function (b) {
    b.onclick = function () {
      var s = +b.getAttribute('data-s');
      if (!buying) { banner(D.CARDS[G.disp[s]].n + ': ' + cardWhat(D.CARDS[G.disp[s]]), b); return; }
      if (!VT.canBuyCard(G, pi, s, consul) || !G.pend || G.pend.left <= 0) { bump(b); banner('Need ' + needText(pi, s, consul), b); return; }
      move(consul && !pd.consul ? { t: 'buy', s: s, cons: 1 } : { t: 'buy', s: s }); UI.asCens = false;
      setTimeout(function () { var hd = $('#hand'); if (!UI.sheet) hd.scrollLeft = hd.scrollWidth; }, 60);
      if (G.pend && G.pend.h === 'buy' && isHuman(VT.sideToAct(G))) openMarket(true);
    };
  });
}
// what is missing to buy a market card (shown on the card and when tapped)
function needText(pi, s, consul) {
  var p = G.pl[pi], cost = VT.cardCost(G, s, consul, pi), miss = []; if (G.pend && G.pend.ban === s) return 'another card';
  for (var g in cost.goods) { var d = cost.goods[g] - p.goods[g]; if (d > 0) miss.push(d + ' ' + gn(g, d)); }
  if (!miss.length && cost.any) miss.push(cost.any + ' more good' + (cost.any > 1 ? 's' : ''));
  return miss.join(' + ') || 'nothing';
}
// one line after the rival's turn: what they did and what it scored
function recap(pi, start, list) {
  var now = VT.score(G, pi).total, d = now - start[pi].score, txt = G.pl[pi].name + ': ' + (list.length ? list.join(', ') : 'passed') + (G.pl[pi].laurel && !start[pi].laurel ? ', takes the Laurel +' + D.LAUREL_VP : '') + (d ? ' (' + (d > 0 ? '+' : '−') + word(Math.abs(d), 'point', 'points') + ')' : '');
  UI.recaps = UI.recaps || []; UI.recaps[pi] = txt;
}
function openTrade() {
  var pi = VT.sideToAct(G), p = G.pl[pi];
  UI.trade = UI.trade && UI.trade.turn === G.turn + (G.pend.fish ? .5 : 0) ? UI.trade : { turn: G.turn + (G.pend.fish ? .5 : 0), q: { brick: 0, food: 0, tool: 0, wine: 0, cloth: 0 } };
  if (!UI.trade.filled && UI.hints && UI.learn && UI.hintTrade) { UI.trade.filled = 1; UI.hintTrade.forEach(function (o) { UI.trade.q[o[0]] = o[1]; }); }   // learn mode: the suggested trade is already set up
  drawTrade();
}
function tradeOps() { var q = UI.trade.q, ops = []; D.GOODS.forEach(function (g) { if (q[g]) ops.push([g, q[g]]); }); return ops; }
function drawTrade() {
  var pi = VT.sideToAct(G), p = G.pl[pi], q = UI.trade.q, ops = tradeOps(), kinds = ops.length, coins = VT.purse(G, pi);
  coins += VT.tradeCoins(G, pi, ops); var kmax = VT.tradeKinds(G, pi), six = G.pend && G.pend.six;
  var h = '<p class="lead">' + (six ? 'Bazaar: 6 single goods of any kind' : 'Same price to buy or sell') + '</p>';
  D.GOODS.forEach(function (g) {
    var lock = !six && kinds >= kmax && !q[g], sell = VT.tradeCoins(G, pi, [[g, -1]]);
    var canMinus = !lock && VT.validTrade(G, pi, tradeOps().map(function (o) { return o[0] === g ? [g, o[1] - 1] : o; }).filter(function (o) { return o[1]; }).concat(q[g] ? [] : [[g, -1]]));
    var canPlus = !lock && VT.validTrade(G, pi, tradeOps().map(function (o) { return o[0] === g ? [g, o[1] + 1] : o; }).filter(function (o) { return o[1]; }).concat(q[g] ? [] : [[g, 1]]));
    h += '<div class="trow">' + gIcon(g) + '<span class="nm">' + D.GOOD_NAME[g] + ' <small>' + D.PRICE[g] + ' coins each' + (sell !== D.PRICE[g] ? ', sells for ' + sell : '') + '. You have ' + p.goods[g] + '</small></span>' +
      '<button type="button" class="step" data-g="' + g + '" data-d="-1"' + (canMinus ? '' : ' disabled') + ' aria-label="Sell one ' + D.GOOD_NAME[g] + '">−</button><span class="q ' + (q[g] > 0 ? 'buy' : q[g] < 0 ? 'sell' : '') + '">' + (q[g] > 0 ? '+' : '') + q[g] + '</span>' +
      '<button type="button" class="step" data-g="' + g + '" data-d="1"' + (canPlus ? '' : ' disabled') + ' aria-label="Buy one ' + D.GOOD_NAME[g] + '">+</button></div>';
  });
  h += '<div class="tsum"><span class="coins">' + COIN + '<b>' + coins + '</b></span><span class="grow small">' + (kinds ? word(kinds, 'kind', 'kinds') + ' of ' + kmax : '+ buys, − sells') + '</span>';
  if (UI.hints && UI.hintTrade && UI.hintTrade.length) h += '<button type="button" class="btn alt" id="tsug">Suggest</button>';
  h += '<button type="button" class="btn' + (kinds ? '' : ' alt') + '" id="tgo">' + (kinds ? 'Trade' : 'No trade') + '</button></div>';
  openSheet('Trade', h, false);
  $('#sheet').querySelectorAll('.step').forEach(function (b) { b.onclick = function () { var g = b.getAttribute('data-g'); q[g] += +b.getAttribute('data-d'); sfx('tick'); drawTrade(); }; });
  $('#tgo').onclick = function () { var ops = tradeOps(); closeSheet(); UI.trade = null; move({ t: 'trade', ops: ops }); };
  var sg = $('#tsug'); if (sg) sg.onclick = function () { D.GOODS.forEach(function (g) { q[g] = 0; }); UI.hintTrade.forEach(function (o) { q[o[0]] = o[1]; }); drawTrade(); };
}
// the Envoy with several rivals: their top cards side by side
function openCopy() {
  var h = '<p class="lead">You do its action. The card stays with its owner</p><div class="mrow">';
  var cm = VT.validMoves(G).filter(function (m) { return m.t === 'copy'; });
  cm.forEach(function (m, i) { h += '<div class="mc can">' + cardHTML(copyId(m), 'glow', 'data-o="' + (m.s != null ? 's' + m.s : m.j != null ? 'n' + m.j : m.o) + '" data-cm="' + i + '"') + '<div class="note">' + (m.s != null ? 'Market' : pIcon('house', m.o) + ' ' + esc(G.pl[m.o].name)) + '</div></div>'; });
  openSheet('Copy whose card?', h + '</div>');
  $('#sheet').querySelectorAll('[data-cm]').forEach(function (b) { b.onclick = function () { move(cm[+b.getAttribute('data-cm')]); }; });
}
function copyId(m) { if (m.s != null) return G.disp[m.s]; if (m.j != null) return G.pl[m.o].disc[m.j]; var d = G.pl[m.o].disc; return d[d.length - 1]; }   // the card a copy move means
function openPlace(cid) {
  var pi = VT.sideToAct(G), h = '<p class="lead">Costs 1 grain + 1 tool</p><div class="choice">';
  if (VT.canPlaceCol(G, pi, cid, 'L')) h += '<button type="button" class="btn" data-k="L">' + 'Cart' + '</button>';
  if (VT.canPlaceCol(G, pi, cid, 'S')) h += '<button type="button" class="btn" data-k="S">' + 'Ship' + '</button>';
  h += '</div>';
  openSheet('New in ' + VT.CITY[cid].n, h);
  $('#sheet').querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { closeSheet(); move({ t: 'place', c: cid, k: b.getAttribute('data-k') }); }; });
}
function openTake() {
  var pi = VT.sideToAct(G), q = VT.incoming(G, pi), h = '<p class="lead">Room for ' + word(VT.room(G.pl[pi]), 'more good', 'more goods') + '</p><div class="choice">';
  VT.goodsOf(G.pl[pi]).forEach(function (g) { if (q && q[g] > 0) h += '<button type="button" class="btn alt" data-g="' + g + '">' + gIcon(g) + ' ' + q[g] + '</button>'; });
  h += '</div>';
  openSheet('Keep which goods?', h, false);
  $('#sheet').querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { move({ t: 'take', g: b.getAttribute('data-g') }); if (G.drop && G.drop.length && isHuman(VT.sideToAct(G))) openTake(); }; });
}

// ---------- hints (the same evaluation the computer uses) ----------
function computeHint() {
  UI.hint = null; UI.hintTrade = null;
  if (!UI.hints || !G || G.phase !== 'play') { showFinger(null); return; }
  var pi = VT.sideToAct(G); if (!isHuman(pi)) { showFinger(null); return; }
  var key = JSON.stringify([G.turn, G.pend, G.drop, G.inc, G.pl, G.disp, UI.selCol]);
  if (UI._hk !== key) { UI._hk = key; try { UI._hm = VAI.choose(G, 'normal'); } catch (e) { UI._hm = null; } }
  UI.hint = UI._hm;
  if (UI.hint && UI.hint.t === 'trade') UI.hintTrade = UI.hint.ops;
  setTimeout(placeFinger, 30);
}
function hintTarget() {
  var m = UI.hint; if (!m) return null;
  if (m.t === 'play') return UI.sel === m.i ? $('#acts .btn') : $('#hand .cd[data-i="' + m.i + '"]');
  if (m.t === 'mv') return UI.selCol != null && document.querySelector('.col.sel[data-ks~="' + m.k + '"]') ? document.querySelector('.slothit[data-r="' + m.r + '"]') : document.querySelector('.col[data-pk^="' + VT.sideToAct(G) + ':"][data-ks~="' + m.k + '"] .colhit');
  if (m.t === 'prize') return document.querySelector('#map [data-bx="' + m.to + '"] .hit');
  if (m.t === 'stall') return [].filter.call(document.querySelectorAll('#acts .btn'), function (b) { return b.textContent === 'Fish market'; })[0];
  if (m.t === 'build' || m.t === 'fort' || (m.t === 'place' && G.pend && (G.pend.h === 'crew' || D.M.SAIL || D.M.SEAS))) return document.querySelector('.city[data-c="' + m.c + '"] .hit');
  if (m.t === 'place') {
    if (G.pend && G.pend.h === 'trib') { var lb = m.k === 'L' ? 'Cart' : 'Ship', bb = document.querySelectorAll('#acts .btn'); for (var j = 0; j < bb.length; j++) if (bb[j].textContent.indexOf(lb) === 0 && (D.START[m.k].length < 2 || bb[j].textContent.indexOf(VT.CITY[m.c].n) > 0)) return bb[j]; return null; }
    if (UI.sheet && UI.sheet.indexOf('New in') === 0) return document.querySelector('#sheet [data-k="' + m.k + '"]');
    return document.querySelector('.city[data-c="' + m.c + '"] .hit');
  }
  if (m.t === 'trade') return UI.sheet === 'Trade' ? $('#tgo') : $('#acts .btn');
  if (m.t === 'take') return document.querySelector('#sheet [data-g="' + m.g + '"]');
  if (m.t === 'prov') return UI.selProv === m.p ? $('#acts .btn') : document.querySelector('.prov[data-p="' + m.p + '"] .hit');
  if (m.t === 'buy') return UI.sheet ? document.querySelector('#sheet .cd[data-s="' + m.s + '"]') : $('#acts .btn');
  if (m.t === 'copy' && UI.sheet === 'Copy whose card?') return document.querySelector('#sheet [data-o="' + m.o + '"]');
  if (m.t === 'done' && UI.sheet === 'Buy a card') return $('#mdone');
  if (m.t === 'mdone' || m.t === 'done' || m.t === 'pcoins' || m.t === 'ccoins' || m.t === 'copy') {
    var lab = { mdone: /^Build/, done: /^(Done|No)$/, pcoins: /^Taxes/, ccoins: /coins$/, copy: /^(Copy|Choose)/ }[m.t];
    var bs = document.querySelectorAll('#acts .btn'); for (var i = 0; i < bs.length; i++) if (lab.test(bs[i].textContent)) return bs[i];
  }
  return null;
}
// a lesson step: [selector of the thing to tap, the words beside it]; null outside a lesson or once it is judged
window.GXST_LESSON = function () { var s = window.GXST && GXST.active(); return s && GXST.state().phase === 'play' ? s : null; };
function lessonStep() { var s = GXST_LESSON(); return s && s.step && G && !UI.busy ? s.step() : null; }
function placeFinger() {
  var st = lessonStep(), t = GXST_LESSON() ? st && document.querySelector(st[0]) : G && G.first ? FG.target() : UI.hints && UI.learn ? hintTarget() : null, ck = st ? st.join() : UI._hk;
  // a hinted map target outside the view: bring it in once (never fights the player's own panning)
  if (t && t.closest && t.closest('#map') && UI._centered !== ck) {
    UI._centered = ck; var r = t.getBoundingClientRect(), b = $('#board').getBoundingClientRect();
    if (r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom - (st ? 60 : 0)) { var v = UI.view, sx = v.w / b.width; animView({ x: v.x + (r.left + r.width / 2 - b.left - b.width / 2) * sx, y: v.y + (r.top + r.height / 2 - b.top - b.height / 2) * sx, w: v.w }); setTimeout(placeFinger, 480); return; }
  }
  showFinger(t);
  document.querySelectorAll('.hint').forEach(function (x) { if (!x.classList.contains('cd')) x.classList.remove('hint'); });
}
function showFinger(t) {
  var f = $('#finger');
  if (!t) { f.classList.remove('on'); hideBubble(); return; }
  var sc = t.closest && t.closest('#hand,.mrow'); if (sc) { var tr = t.getBoundingClientRect(), hr = sc.getBoundingClientRect(); if (tr.right > hr.right - 4 || tr.left < hr.left) sc.scrollLeft += tr.left - hr.left - (hr.width - tr.width) / 2; }
  var r = t.getBoundingClientRect(); if (!r.width) { f.classList.remove('on'); hideBubble(); return; }
  showBubble(t);
  f.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l5.2 1.1c1 .2 1.7 1.2 1.5 2.2l-1 5.2A2 2 0 0 1 15.7 20H11a2 2 0 0 1-1.6-.8L5.5 14a1.4 1.4 0 0 1 2-1.9z" fill="#fff8ec" stroke="#2b2018" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  f.style.left = (r.left + r.width / 2 - 8) + 'px'; f.style.top = (r.top + r.height / 2 - 2) + 'px';
  f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
}

// ---------- bubbles: the guide text and the result text sit next to their target, arrow touching it ----------
function interactiveRects(skip) {
  var out = [];
  document.querySelectorAll('#hand .cd, #acts .btn, #sheet .cd, #sheet button, .zoom button, header .tb, #map .city.glow .hit, #map .colhit, #map .slothit, #map .prov.glow .hit').forEach(function (e) {
    if (e === skip || (skip && (skip.contains(e) || e.contains(skip)))) return;
    var r = e.getBoundingClientRect(); if (r.width && r.height) out.push(r);
  });
  return out;
}
function ovl(a, b) { var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h : 0; }
// put bubble b beside target t on the side with room; never over t (or other taps, if avoidable); returns the placed rect
function placeBubble(b, t, extra) {
  var W = window.innerWidth, H = window.innerHeight, M = 6, GAP = 8, tr = t.getBoundingClientRect();
  b.style.left = '0px'; b.style.top = '0px'; b.style.maxWidth = Math.min(b.classList.contains('res') ? 300 : 270, W - 2 * M) + 'px';
  var bw = b.offsetWidth, bh = b.offsetHeight, others = interactiveRects(t).concat(extra || []), tcx = tr.left + tr.width / 2, tcy = tr.top + tr.height / 2;
  var cs = [
    { s: 'top', x: tcx - bw / 2, y: tr.top - GAP - bh }, { s: 'bottom', x: tcx - bw / 2, y: tr.bottom + GAP },
    { s: 'left', x: tr.left - GAP - bw, y: tcy - bh / 2 }, { s: 'right', x: tr.right + GAP, y: tcy - bh / 2 }];
  var best = null;
  cs.forEach(function (c, i) {
    var x = Math.max(M, Math.min(W - bw - M, c.x)), y = Math.max(M, Math.min(H - bh - M, c.y)), r = { left: x, top: y, right: x + bw, bottom: y + bh };
    var pen = ovl(r, tr) * 1000 + Math.abs(x - c.x) * (c.s === 'left' || c.s === 'right' ? 5000 : 3) + Math.abs(y - c.y) * (c.s === 'top' || c.s === 'bottom' ? 5000 : 3) + i;
    others.forEach(function (o) { pen += ovl(r, o) * 4; });
    if (!best || pen < best.pen) best = { pen: pen, s: c.s, x: x, y: y };
  });
  b.className = b.className.replace(/\s*\b(top|bottom|left|right)\b/g, '') + ' ' + best.s;
  b.style.left = best.x.toFixed(1) + 'px'; b.style.top = best.y.toFixed(1) + 'px';
  b.style.setProperty('--ax', Math.max(16, Math.min(bw - 16, tcx - best.x)).toFixed(1) + 'px'); b.style.setProperty('--ay', Math.max(16, Math.min(bh - 16, tcy - best.y)).toFixed(1) + 'px');
  return { left: best.x, top: best.y, right: best.x + bw, bottom: best.y + bh };
}
function hideBubble() { var g = $('#gbub'); g.classList.remove('on'); $('#prompt').classList.remove('sr'); }
function showBubble(t) {
  var g = $('#gbub'), L = lessonStep(), txt = L ? L[1] : $('#prompt').textContent;
  if (!txt || (!L && (!UI.learn || !UI.hints))) { hideBubble(); return; }
  g.textContent = txt; if (L && !G.pend && UI.sel == null) { var sc = document.createElement('div'); sc.className = 'sub'; sc.textContent = 'Fewer cards in lessons: you have ' + VT.score(G, 0).total + ' points.'; g.appendChild(sc); } if (UI.tipFor && G && G.pend && G.pend.h === UI.tipFor.h) { var sp = document.createElement('div'); sp.className = 'sub'; sp.textContent = UI.tipFor.t; g.appendChild(sp); } var n = $('#note'), ex = n.classList.contains('on') ? [n.getBoundingClientRect()] : [];
  placeBubble(g, t, ex); g.classList.add('on'); $('#prompt').classList.add('sr');
}
var noteT = null;
function showNote(t, anchor) {
  var n = $('#note'), a = anchor && (typeof anchor === 'string' ? document.querySelector(anchor) : anchor);
  if (!a || !a.getBoundingClientRect().width) return false;
  n.textContent = t; n.classList.remove('on'); var g = $('#gbub');
  var av = g.classList.contains('on') ? [g.getBoundingClientRect()] : [];
  ['#prompt', '.gxst-q', '.zoom'].forEach(function (s) { var e = document.querySelector(s); if (e && e !== a) { var q = e.getBoundingClientRect(); if (q.width > 2 && q.height > 2) av.push(q); } });   // never over the prompt pill, the Lessons pill or the zoom buttons
  placeBubble(n, a, av); n.classList.add('on');
  clearTimeout(noteT); noteT = setTimeout(function () { n.classList.remove('on'); }, UI.fast && !GXST_LESSON() ? 400 : 3200);
  UI.lastNote = t; return true;
}
window.addEventListener('resize', function () { if (typeof placeFinger === 'function' && G) setTimeout(placeFinger, 50); });
['#hand', '#sheet'].forEach(function (s) { var e = document.querySelector(s); if (e) e.addEventListener('scroll', function () { clearTimeout(UI._sct); UI._sct = setTimeout(function () { var t = UI.hints && UI.learn ? hintTarget() : null; if (t) showBubble(t); }, 60); }, true); });

// ---------- sound (WebAudio, generated) ----------
var AC = null;
function sfx(k) {
  if (UI.mute) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
  var f = { tick: [660, .04, 'triangle'], card: [392, .12, 'triangle'], build: [196, .22, 'square'], step: [520, .05, 'sine'], coin: [880, .14, 'sine'], no: [140, .1, 'sawtooth'], win: [523, .5, 'triangle'] }[k] || [440, .1, 'sine'];
  o.type = f[2]; o.frequency.setValueAtTime(f[0], t); if (k === 'coin' || k === 'win') o.frequency.exponentialRampToValueAtTime(f[0] * 1.5, t + f[1]);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(k === 'build' ? 0.06 : 0.1, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + f[1]);
  o.start(t); o.stop(t + f[1] + 0.02);
}

// undo: take back moves inside your own turn (the game state is plain data, so a copy is enough)
function doUndo() {
  if (!G || UI.busy || !UI.undo || !UI.undo.length || G.phase !== 'play' || !isHuman(VT.sideToAct(G))) return;
  G = JSON.parse(UI.undo.pop()); UI.sel = null; UI.selCol = null; UI.selProv = null; UI.mktSel = null; closeSheet(); sfx('tick'); render(); save();
}
function ruleKey() {
  if (!G) return null; var pi = VT.sideToAct(G), pd = G.pend;
  if (pd) return { 'arch-move': 'arch', 'arch-build': 'arch', pref: 'pref', merc: 'merc', buy: pd.consul ? 'cons' : 'sen', colo: 'colo', trib: 'trib', dipl: 'dipl' }[pd.h] || null;
  if (UI.sel != null && pi >= 0) { var c = D.CARDS[G.pl[pi].hand[UI.sel]]; return c ? (c.act === 'spec' ? 'spec' : c.act) : null; }
  return null;
}
function showRule(k) {
  if (!D.ACTS[k]) return;
  var a = D.ACTS[k]; drawer(k === 'spec' ? 'Maker card' : a.n, '<div class="rules"><p>' + actRule(k) + '</p></div><button type="button" class="btn alt" id="allrules">All the rules</button>');
  $('#allrules').onclick = showRules;
}
function syncHud() {
  document.body.classList.toggle('rivalturn', !!G && G.phase === 'play' && (UI.busy || !isHuman(VT.sideToAct(G))));
  var k = ruleKey(), q = $('#promptq'); q.hidden = !k; q.onclick = function () { showRule(k); };
  var u = $('#undob'); u.hidden = !(UI.undo && UI.undo.length && !UI.busy && G && G.phase === 'play' && isHuman(VT.sideToAct(G)));
  $('#dock').classList.toggle('tall', $('.prow').offsetHeight > 70);
}

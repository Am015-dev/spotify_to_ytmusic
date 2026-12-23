// points.js: where points come from: every source with everybody's points, and what one more step or one more card would add.
// The numbers are facts of the position, never a ranking of moves. Table side panel (#pts) on wide screens, a row of six in the turn bar on phones,
// the full table with costs under Goals.
function sources(pi) {
  var p = G.pl[pi], s = VT.score(G, pi), v = VT.patronValues(G, pi), kinds = {}, regs = {}, wealth = p.coins;
  p.houses.forEach(function (c) { kinds[G.city[c].g] = 1; regs[VT.CITY[c].p] = 1; }); VT.goodsOf(p).forEach(function (g) { wealth += p.goods[g] * D.PRICE[g]; }); wealth += (p.fish || 0) * D.FISH_COINS;
  var miss = D.GOODS.filter(function (g) { return !kinds[g]; }).map(function (g) { return D.GOOD_NAME[g]; }), nr = Object.keys(regs).length, on = VT.onBoard(p), full = 'Complete';
  var makers = {}; p.hand.concat(p.disc).forEach(function (id) { var c = D.CARDS[id]; if (c.act === 'spec') makers[c.spec] = (makers[c.spec] || 0) + 1; });
  var mk = Object.keys(makers), T = {
    hearth: { s: '10 more coins', u: 1, c: 'Coins plus goods are worth ' + wealth + '. The next point comes at ' + (Math.floor(wealth / 10) + 1) * 10 },
    eagle: { s: 'a house', u: v.eagle < D.EAGLE_MAX ? 1 : 0, c: 'Builder: 1 brick, the city’s good and 2 to 5 coins (more if others live there). Brick cities do not count' },
    sickle: { s: 'a new region', u: nr < D.PROVS.length ? 1 : 0, c: 'A house in a region where you have none. You are in ' + nr + ' of ' + D.PROVS.length },
    wing: { s: 'a new good', u: miss.length ? 2 : 0, c: miss.length ? 'A house in a city that makes ' + miss.join(', ').replace(/, ([^,]*)$/, ' or $1') : 'Your houses make all five goods' },
    shield: { s: 'a cart or ship', u: on < p.cols.length ? 2 : 0, c: on < p.cols.length ? '1 grain + 1 tool, with a Settler or a Herald. You have ' + on + ' of ' + p.cols.length + ' on the map' : 'All ' + on + ' are on the map' } };
  if (v.rose != null) T.rose = G.team ? { s: 'share a region', u: 1, c: 'A house where your partner has one and you have none. You share ' + v.rose + ' of ' + D.PROVS.length } : { s: '2nd house', u: v.rose < D.ROSE_MAX ? 2 : 0, c: 'A second house in a region where you have one' };
  return VT.gods(G).map(function (gd) {
    var b = s.by[gd.id], t = T[gd.id], o = { id: gd.id, n: gd.n, icon: gd.icon, cards: b.n, val: b.each, pts: b.pts };
    if (t) { o.step = t.u ? t.s : full; o.add = t.u * b.n; o.cost = t.c; o.card = v[gd.id]; }
    else { o.step = mk.length ? 'a ' + mk.map(function (g) { return D.GOOD_NAME[g]; }).join(' / ') + ' house' : 'Needs a Maker card'; o.add = mk.length ? mk.map(function (g) { return makers[g] * D.OWL[g]; }) : 0; o.cost = mk.length ? 'Your Maker cards score for every house in their cities' : 'Potter, Reaper, Tinker, Presser and Dyer are sold in the market'; }
    return o;
  });
}
function addTxt(o) { return Array.isArray(o.add) ? o.add.map(function (n) { return '+' + n; }).join(' / ') : o.add ? '+' + o.add : ''; }
function seatOf() { return UI.mode === 'hot' ? Math.max(0, VT.sideToAct(G)) : 0; }
function headHTML() { return G.pl.map(function (p, i) { return '<th scope="col" title="' + esc(p.name) + '">' + pIcon('house', i) + '<span>' + esc(p.name) + '</span></th>'; }).join(''); }
// side panel
function renderPts() {
  var z = $('#pts'); if (!z) { z = document.createElement('button'); z.type = 'button'; z.id = 'pts'; z.setAttribute('aria-label', 'Where points come from. Open the full table'); z.onclick = function (e) { e.stopPropagation(); openTab('goals'); }; }
  $('#race').appendChild(z);
  var me0 = seatOf(), mine = sources(me0), all = G.pl.map(function (p, i) { return i === me0 ? mine : sources(i); });
  z.innerHTML = '<table><thead><tr><th scope="col">Points from</th>' + headHTML() + '</tr></thead><tbody>' + mine.map(function (o, k) {
    var top = Math.max.apply(null, all.map(function (a) { return a[k].pts; }));
    return '<tr><td><span class="gi">' + icon(o.icon) + '</span><span><b>' + o.n + '</b><small>' + (addTxt(o) ? o.step + ' <i>' + addTxt(o) + '</i>' : o.step) + '</small></span></td>' + all.map(function (a, i) { return '<td class="' + (i === me0 ? 'me' : '') + (a[k].pts && a[k].pts === top ? ' top' : '') + '">' + a[k].pts + '</td>'; }).join('') + '</tr>';
  }).join('') + '</tbody></table>';
}
// phone: the same six in the turn bar while you choose a card (yours, and the best rival's)
function chipsHTML() {
  var me0 = seatOf(), mine = sources(me0), rest = G.pl.map(function (p, i) { return i; }).filter(function (i) { return i !== me0; }).map(sources);
  return '<button type="button" id="ptrow" aria-label="Where points come from: yours, and the best rival’s. Open the full table">' + mine.map(function (o, k) {
    var r = Math.max.apply(null, rest.map(function (a) { return a[k].pts; }));
    return '<span class="' + (o.pts >= r ? 'lead' : '') + '">' + icon(o.icon) + '<b>' + o.pts + '</b><small>' + r + '</small></span>';
  }).join('') + '</button>';
}
function showChips() {
  if (GXST_LESSON()) return;
  $('.prow').insertAdjacentHTML('beforeend', chipsHTML());
  $('#ptrow').onclick = function () { openTab('goals'); };
}

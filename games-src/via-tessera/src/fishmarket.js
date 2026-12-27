// fishmarket: the fish market on the table. Owns its page (the ring of stalls), the buttons before a card, and paying for a cart or ship there.
function stallsNow(pi) { return G.mk && G.phase === 'play' && !UI.busy && VT.sideToAct(G) === pi && isHuman(pi) && !(G.drop && G.drop.length) ? VT.stallMoves(G, pi) : []; }
function fishN(n) { return n + ' fish'; }
function withFish(list) {
  if (!G || !G.mk || G.phase !== 'play') return list; var pi = VT.sideToAct(G), n = stallsNow(pi).length;
  return n && !G.pend ? [{ t: 'Fish market', alt: true, f: openFish }].concat(list) : list;
}
// true = this prompt is mine
function fishPrompt(pi, me) {
  var pd = G.pend; if (!G.mk || !pd || (G.drop && G.drop.length)) return false;
  if (pd.h === 'fish') { say(me + 'Fish market first?'); acts([{ t: 'Fish market', glow: true, f: openFish }, { t: 'Skip', alt: true, f: function () { closeSheet(); move({ t: 'done' }); } }]); return true; }
  if (pd.h === 'crew') { var none = VT.validMoves(G)[0].t === 'done'; say(me + (none ? 'Nothing left to pay: tap Done' : 'Tap a town for a cart or ship')); acts(none ? [{ t: 'Done', glow: true, f: function () { move({ t: 'done' }); } }] : []); return true; }
  return false;
}
function openFish() {
  var pi = humanSeat(), p = G.pl[pi], ms = stallsNow(pi), mk = G.mk, B = D.FMARKET[mk.b], N = B.length, at = mk.pos[pi], on = G.ft && G.ft.pi === pi, hill = mk.b === 'hill';
  var place = function (i) {
    var here = G.pl.map(function (q, s) { return mk.pos[s] === i ? pIcon('house', s) + (s === pi ? '<b>you</b>' : '') : ''; }).join(''), can = ms.filter(function (m) { return m.i === i; }), skip = at == null || (hill && on) ? 0 : ((i - at + N) % N || N) - 1;
    return '<div class="fplace' + (can.length ? ' can' : '') + '" style="' + (hill ? 'order:' + (N - i) : '--r:' + (i < 5 ? i + 1 : 10 - i) + ';--c:' + (i < 5 ? 1 : 2) + ';--wr:' + (i < 5 ? 2 : 1) + ';--wc:' + (i < 5 ? i + 1 : 10 - i)) + '">' +
      B[i].map(function (s) { var st = D.STALLS[s], ok = can.some(function (m) { return m.s === s; }); return '<button type="button" class="stall' + (ok ? ' glow' : '') + '" data-st="' + i + ':' + s + '"' + (ok ? '' : ' aria-disabled="true"') + '><span class="fc">' + icon('fish').repeat(st.f) + '</span><b>' + st.n + '</b><span>' + (st.g && st.g.length === 1 ? gIcon(st.g[0]) : '') + st.w + '</span></button>'; }).join('') +
      '<span class="fnote"><em>' + (i + 1) + '</em>' + here + (mk.coins[i] ? '<i>' + COIN + '+' + mk.coins[i] + '</i>' : '') + (can.length && skip ? '<i class="sk">skip ' + skip + ': ' + word(skip, 'coin', 'coins') + '</i>' : '') + '</span></div>';
  };
  openSheet('Fish market', '<p class="lead">You have ' + fishN(p.fish) + ' and ' + word(p.coins, 'coin', 'coins') + '. ' + (hill ? 'One step up per turn, from 1 to ' + N + ' and round again. Use one or both stalls' : 'Walk on in number order, ' + N + ' leads back to 1. Each place you skip costs 1 coin') + '</p><div class="fring ' + mk.b + '">' + B.map(function (x, i) { return place(i); }).join('') + '</div>');
  $('#sheet').querySelectorAll('[data-st]').forEach(function (b) { b.onclick = function () {
    var k = b.getAttribute('data-st').split(':'), l = ms.filter(function (m) { return m.i === +k[0] && m.s === k[1]; }), st = D.STALLS[k[1]];
    if (!l.length) { banner(st.n + ': ' + (st.t || st.w) + ' for ' + fishN(st.f) + '. ' + (ms.length ? 'You cannot use it now' : 'Only before you play a card'), b); return; }
    closeSheet(); UI._auto = null; if (l.length > 1) chooseMove(st.n, l); else move(l[0]);
  }; });
}
// the Harbour crew: which piece, paid with what
function crewTap(pi, cid) {
  var l = VT.validMoves(G).filter(function (m) { return m.t === 'place' && m.c === cid; }); if (!l.length) return false;
  if (l.length === 1) move(l[0]); else chooseMove('New in ' + VT.CITY[cid].n, l); return true;
}
function fishLabel(m) {
  if (m.t === 'stall') return m.g ? null : m.cons ? '3 fish: printed price' : '2 fish: price and extra';
  if (m.t === 'place') return (m.k === 'L' ? 'Cart' : 'Ship') + ' for 1 ' + gn(m.pay, 1);
  if (m.t === 'prov' && G.mk) { var f = G.prov[m.p].f; return m.sell ? 'Sell the fish for ' + D.FISH_SALE[f] : m.g ? 'Take 1 ' + gn(m.g, 1) + ' instead' : 'Take ' + fishN(f); }
  return null;
}
function fishTaxes() {
  if (VT.room(G.pl[VT.sideToAct(G)]) < 1) { UI.selProv = null; move({ t: 'pcoins' }); return; }
  pickGoods('Taxes: which good too?', 1, null, function (g) { UI.selProv = null; move({ t: 'pcoins', g: g[0] }); });
}

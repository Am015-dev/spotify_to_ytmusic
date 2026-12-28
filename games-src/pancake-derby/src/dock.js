// dock.js: my side of the table: the one line, the slips, what I can do. It only draws and names what was touched; play.js decides (PDD).
window.PDD = (function () { 'use strict';
  var E = PancakeDerby, W = PDW, $ = function (s) { return document.querySelector(s); }, u = { mode: 'act' }, G = null, mine = false, last = {};
  function worth(p, rank) { return p.tickets.reduce(function (a, t) { return a + (rank[0] === t.c ? t.v : rank[1] === t.c ? 1 : -1); }, 0) + p.shakes; }
  function line(say, did) { $('#say').textContent = say || ''; if (did != null) $('#did').textContent = did; }
  function no(t) { PDS.play('no'); line(t); var s = $('#sign'); s.classList.remove('no'); void s.offsetWidth; s.classList.add('no'); }
  function coins() { var p = G.p[0], n = worth(p, E.rank(G.track)); $('#coins').innerHTML = '<span><i class="c1"></i>' + p.coins + '</span>' + (p.tickets.length || p.shakes ? '<small>now ' + W.signed(n) + '</small>' : ''); }
  function seats() {
    var S = $('#seats'); S.className = G.seats > 5 ? 'many' : ''; S.innerHTML = G.p.map(function (p, i) { if (!i) return ''; var t = p.tickets.map(function (t) { return '<span class="tk" style="background:' + W.RACER[t.c].c + '">' + t.v + '</span>'; }).join('');
      return '<button type="button" class="seat' + (G.turn === i && !mine ? ' turn' : '') + '" data-seat="' + i + '" aria-label="' + W.P(i) + ', ' + W.coin(p.coins) + '"><i style="background:' + W.SEAT[i].c + '">' + W.P(i)[0] + '</i><b>' + W.P(i) + '</b><em><i class="c1" style="width:.8em;height:.8em"></i>' + p.coins + '</em><p>' + t + (p.shakes ? '<span class="tk" style="background:#8a5a14">+' + p.shakes + '</span>' : '') + (last[i] ? '<span>' + last[i] + '</span>' : '') + '</p></button>'; }).join('');
  }
  function slips(lit) {
    var rank = E.rank(G.track), p = G.p[0];
    return [0, 1, 2, 3, 4].map(function (c) { var k = G.tickets[c], v = E.VAL[k], R = W.RACER[c], my = p.tickets.filter(function (t) { return t.c === c; }).map(function (t) { return '<span>' + t.v + '</span>'; }).join('');
      return '<button type="button" class="slip ' + (v ? lit ? 'lit' : 'off' : 'out') + (u.mode === 'ticket' && u.c === c ? ' on' : '') + '"' + (lit && v ? ' data-law="lit"' : '') + ' style="--k:' + R.c + '" data-slip="' + c + '" aria-label="' + R.n + ', now ' + W.PL[rank.indexOf(c) + 1] + (v ? ', ticket pays ' + v : ', no ticket left') + '"><span class="rk">' + W.PL[rank.indexOf(c) + 1] + '</span>' + W.img(c) + '<span class="v">' + (v ? v + '<i class="c1"></i>' : 'gone') + '</span><span class="nm">' + R.n + '</span><span class="mine">' + my + '</span></button>'; }).join('');
  }
  function bt(a, t, small, cls, law) { return '<button type="button" class="bt ' + (cls || '') + '" data-a="' + a + '"' + (law ? ' data-law="' + law + '"' : '') + '>' + t + (small ? '<small>' + small + '</small>' : '') + '</button>'; }
  function cubes() { return '<span class="cubes" aria-label="Dice still in the cup">' + [0, 1, 2, 3, 4, 5].map(function (d) { var o = G.out.some(function (o) { return o.d === d; }); return '<i class="' + (o ? 'x' : '') + '" style="background:' + (d === 5 ? 'linear-gradient(135deg,' + W.RACER[5].sugar + ' 50%,' + W.RACER[6].sugar + ' 50%)' : W.RACER[d].sugar) + '"></i>'; }).join('') + '</span>'; }
  function draw(g, my) {
    if (g) G = g; if (my != null) mine = my; if (!G) return; coins(); seats(); var r1 = $('#row1'), r2 = $('#row2'), m = mine ? u.mode : 'act', lit = mine, p = G.p[0], a = '', b = '', L = mine ? E.legal(G) : [];
    r1.className = m === 'napkin' ? 'n16' : '';
    if (m === 'act' || m === 'ticket') a = slips(lit);
    if (m === 'act') { var free = G.seats >= 6 && L.some(function (x) { return x.a === 'partner'; }), c = lit ? 'lit' : 'off', law = lit ? 'lit' : ''; b = bt('shake', 'Shake', cubes(), c, law) + bt('napkin', 'Napkin', p.nap ? 'move it' : 'lay it', c, law) + bt('race', 'Race bet', p.hand.length ? p.hand.length + ' cards' : 'all laid', p.hand.length ? c : 'off', p.hand.length ? law : '') + (G.seats >= 6 ? bt('partner', 'Partner', p.mate == null ? 'choose' : W.P(p.mate), free ? c : 'off', free ? law : '') : ''); }
    if (m === 'ticket') { b = bt('back', 'Back', '', 'back') + bt('take', 'Take ' + W.R(u.c), 'the ' + E.VAL[G.tickets[u.c]] + ' ticket', 'go', 'go'); }
    if (m === 'napkin') { var ok = L.filter(function (x) { return x.a === 'napkin'; }).map(function (x) { return x.at; }); for (var i = 1; i <= 16; i++) a += '<button type="button" class="no16 ' + (ok.indexOf(i) >= 0 ? 'lit' : 'off') + (u.at === i ? ' on' : '') + '"' + (ok.indexOf(i) >= 0 ? ' data-law="lit"' : '') + ' data-at="' + i + '" aria-label="Slice ' + i + (ok.indexOf(i) >= 0 ? '' : ', not free') + '">' + i + '</button>';
      b = bt('back', 'Back', '', 'back') + (u.at ? bt('syrup', 'Syrup +1', 'one further', 'go', 'go') + bt('crumbs', 'Crumbs \u22121', 'one back', 'go', 'go') : ''); }
    if (m === 'race') { for (i = 0; i < 5; i++) { var has = p.hand.indexOf(i) >= 0, R = W.RACER[i]; a += has ? '<button type="button" class="slip fc lit' + (u.c === i ? ' on' : '') + '" data-law="lit" style="--k:' + R.c + '" data-hand="' + i + '" aria-label="Finish card ' + R.n + '">' + W.img(i) + '<span class="nm">' + R.n + '</span></button>' : '<div class="slip fc gone"></div>'; }
      b = bt('back', 'Back', '', 'back') + (u.c != null ? bt('first', 'First of all', pile('first'), 'go', 'go') + bt('last', 'Last of all', pile('last'), 'go', 'go') : ''); }
    if (m === 'partner') { G.p.forEach(function (q, i) { if (i && q.mate == null && a.split('data-mate').length < 6) a += '<button type="button" class="slip fc lit' + (u.s === i ? ' on' : '') + '" data-law="lit" style="--k:' + W.SEAT[i].c + '" data-mate="' + i + '"><span class="v">' + W.P(i)[0] + '</span><span class="nm">' + W.P(i) + '</span><span class="nm" style="display:flex;gap:2px">' + q.tickets.slice(0, 3).map(function (t) { return '<span class="tk" style="background:' + W.RACER[t.c].c + '">' + t.v + '</span>'; }).join('') + '</span></button>'; }); b = bt('back', 'Back', '', 'back') + (u.s ? bt('pair', 'Ask ' + W.P(u.s), 'partners this leg', 'go', 'go') : ''); }
    r1.innerHTML = a; r2.innerHTML = b;
  }
  function pile(on) { var n = G[on].length; return n ? n + (n > 1 ? ' cards lie' : ' card lies') : 'pays up to 8'; }
  // what the line says while I choose
  function ask() { switch (u.mode) { case 'ticket': return 'First: ' + W.signed(E.VAL[G.tickets[u.c]]) + '. Second: +1. Else: \u22121.'; case 'napkin': return u.at ? 'A racer stops on ' + u.at + ': syrup or crumbs?' : 'Lay your napkin on a lit slice.'; case 'race': return u.c != null ? 'Is ' + W.R(u.c) + ' first or last of all?' : 'Whole race: pick a finish card.'; case 'partner': return u.s ? 'You also earn from ' + W.P(u.s) + '\u2019s best ticket.' : 'Pick a partner for this leg.'; } return 'Your turn: take a ticket or shake.'; }
  return { u: u, draw: draw, line: line, no: no, ask: ask, coins: coins, seats: seats, worth: worth, last: function (i, t) { if (i == null) last = {}; else last[i] = t; }, set: function (m, o) { delete u.c; delete u.at; delete u.on; delete u.s; u.mode = m; Object.assign(u, o || {}); } };
})();

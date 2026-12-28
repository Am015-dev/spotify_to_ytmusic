// dock.js: my side of the table: one line, and only what this moment can touch. It draws and names what was touched; play.js decides (PDD).
window.PDD = (function () { 'use strict';
  var E = PancakeDerby, W = PDW, $ = function (s) { return document.querySelector(s); }, u = { mode: 'act' }, G = null, mine = false, again = false;
  function worth(p, rank) { return p.tickets.reduce(function (a, t) { return a + (rank[0] === t.c ? t.v : rank[1] === t.c ? 1 : -1); }, 0) + p.shakes; }
  function line(say) { $('#say').textContent = say || ''; }
  function no(t) { PDS.play('no'); line(t); var s = $('#sign'); s.classList.remove('no'); void s.offsetWidth; s.classList.add('no'); }
  // everybody's coins, me first; the rest of a player (tickets, shakes, napkin, race cards) is one touch away
  function seats() { var S = $('#seats'); S.className = G.seats > 5 ? 'many' : ''; S.innerHTML = G.p.map(function (p, i) { return '<button type="button" class="tok' + (G.turn === i ? ' turn' : '') + '" data-seat="' + i + '" aria-label="' + W.P(i) + ', ' + W.coin(p.coins) + '"><i style="background:' + W.SEAT[i].c + '">' + (i ? W.P(i)[0] : 'You') + '</i><b>' + p.coins + '</b></button>'; }).join(''); }
  function bt(a, t, small, cls, law) { return '<button type="button" class="bt ' + (cls || '') + '" data-a="' + a + '" data-law="' + (law || 'lit') + '">' + t + (small ? '<small>' + small + '</small>' : '') + '</button>'; }
  var sheet = function (h) { return '<div class="sheet">' + h + '</div>'; };
  function draw(g, my) {
    if (g) G = g; if (my != null) mine = my; if (!G) return; seats(); var m = u.mode, p = G.p[0], a = '', L = mine ? E.legal(G) : [], i, back = m !== 'act';
    if (mine && m === 'act') a = bt('bet', 'Bet', 'on a pancake') + bt('shake', 'Shake', G.out.length === 4 ? 'ends the leg' : '+1 coin');
    if (mine && m === 'other') a = bt('napkin', 'Napkin', p.nap ? 'move it' : '1 coin a hit') + (p.hand.length ? bt('race', 'Race bet', 'on the finish') : '') + (L.some(function (x) { return x.a === 'partner'; }) ? bt('partner', 'Partner', 'for this leg') : '') + (again ? bt('again', 'Replay', 'rivals\u2019 moves') : '');
    if (mine && m === 'bet') a = sheet(E.rank(G.track).map(function (c, r) { var v = E.VAL[G.tickets[c]]; return v ? '<button type="button" class="slip lit" data-law="lit" data-slip="' + c + '" aria-label="' + W.RACER[c].n + ', now ' + W.PL[r + 1] + ', ticket pays ' + v + '">' + W.img(c) + '<span class="v">' + v + '<i class="c1"></i></span></button>' : '<div class="slip out">' + W.img(c) + '<span>gone</span></div>'; }).join(''));
    if (mine && m === 'ticket') { var v = E.VAL[G.tickets[u.c]], held = p.tickets.filter(function (t) { return t.c === u.c; }).map(function (t) { return t.v; }); a = '<div class="pays">' + W.img(u.c) + '<span><small>1st</small>+' + v + '</span><span><small>2nd</small>+1</span><span><small>else</small>\u22121</span></div>' + bt('take', 'Bet', held.length ? 'you hold ' + held.join(', ') : '', 'go', 'go'); }
    if (mine && m === 'napkin' && u.at) a = bt('syrup', 'Syrup +1', 'one further', '', 'go') + bt('crumbs', 'Crumbs \u22121', 'one back', '', 'go');
    if (mine && m === 'race') a = u.c == null ? sheet(p.hand.map(function (c) { return '<button type="button" class="slip lit" data-law="lit" data-hand="' + c + '" aria-label="Finish card ' + W.RACER[c].n + '">' + W.img(c) + '</button>'; }).join('')) : bt('first', 'First', pile('first'), '', 'go') + bt('last', 'Last', pile('last'), '', 'go');
    if (mine && m === 'partner') a = u.s ? bt('pair', 'Ask ' + W.P(u.s), 'you share best bets', 'go', 'go') : sheet(G.p.map(function (q, i) { return i && q.mate == null ? '<button type="button" class="slip lit" data-law="lit" data-mate="' + i + '" aria-label="' + W.P(i) + '"><i class="big" style="background:' + W.SEAT[i].c + '">' + W.P(i)[0] + '</i></button>' : ''; }).join(''));
    $('#row1').innerHTML = a; $('#row2').innerHTML = mine ? '<button type="button" class="ln" data-a="' + (back ? 'back' : 'other') + '">' + (back ? 'Back' : 'More moves') + '</button>' : ''; spots();
  }
  // the free slices themselves are touched; the buttons over them cannot be seen
  function spots() { $('#spots').innerHTML = G && mine && u.mode === 'napkin' ? E.legal(G).filter(function (x) { return x.a === 'napkin' && x.side === 'syrup'; }).map(function (x) { var p = TB.at(x.at); return '<button type="button" class="spot lit" data-law="lit" data-at="' + x.at + '" aria-label="Slice ' + x.at + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px"></button>'; }).join('') : ''; }
  function pile(on) { var n = G[on].length; return n ? 'pays ' + (E.C.finish.right[n] || 1) + (n > 1 ? ' to ' : ' or ') + '8' : 'pays 8'; }
  // what the line says while I choose: at most 7 words, a verb first
  function ask() { switch (u.mode) { case 'other': return 'Pick another move.'; case 'bet': return 'Pick who leads after five dice.'; case 'ticket': return 'Bet on ' + W.R(u.c) + ' to lead?'; case 'napkin': return u.at ? 'Choose the side for slice ' + u.at + '.' : 'Touch a glowing slice.'; case 'race': return u.c != null ? 'Say where ' + W.R(u.c) + ' will finish.' : 'Pick a pancake for the finish.'; case 'partner': return u.s ? 'Ask ' + W.P(u.s) + ' to share this leg?' : 'Pick a partner for this leg.'; } return 'Bet or shake?'; }
  return { u: u, draw: draw, spots: spots, line: line, no: no, ask: ask, seats: seats, worth: worth, again: function (v) { again = v; }, set: function (m, o) { delete u.c; delete u.at; delete u.on; delete u.s; u.mode = m; Object.assign(u, o || {}); } };
})();

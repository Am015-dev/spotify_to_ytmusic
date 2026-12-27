// Nine Sleepers: the words of the bulb (what to play and one reason, from my hand and the open table), and the windows of the power cards that need a choice.
(function () {
  var U = window.EDUI, H = U.h, A = U.advice = {};
  function left(s) { return ED.cardsLeft(U.G.seats[s]); }
  function big(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function sleeper(G, to) { var w = ED.gemAt(G, to); return w && ED.ETERNALS[w.id] ? w.id : null; }
  A.friend = function (G) { return G.np > 2 ? 'the others' : H.NAMES[1]; };
  A.say = function (G, m, c) {   // the bulb's line for the move m; c = its first card
    var name = m.fd ? H.cname(c) + ' face down' : H.cname(c), row = m.row != null && G.rows[m.row], rn = row && H.ruleName(row), t;
    if (m.t === 'field') {
      if (ED.wouldFill(row)) t = name + ' fills the ' + rn + (m.wake ? ': wake ' + ED.ETERNALS[m.wake].name + ' for 8 new cards.' : !G.stage && !G.mode && m.row === 2 ? ' and wins a Star.' : '.');
      else {
        var nxt = (U.me + 1) % G.np, N = U.clear.after(G, m.fd ? { id: c.id, k: 'p' } : c, m.row, m.flip);
        t = name + ' fits the ' + rn + (!G.solo && N && N.open === 1 && row.et.length && left(nxt) < left(U.me) ? '. ' + H.NAMES[nxt] + ' can fill it and get the 8 cards.' : !N || !N.nums.length ? '. After it only a Prism fits there.' : N.nums.length === 9 ? ' and leaves room for any number.' : ' and leaves room for ' + U.clear.numbers(N.nums, N.rule === 'free') + '.');
      }
    } else if (m.t === 'gem') {
      var id = m.to === 'B' ? null : sleeper(G, m.to); t = 'These pay the “' + H.REC_LABEL[m.rec] + '” Gem' + (!id ? '.' : m.rec === 'r159' || U.clear.wins(G, m.to) ? '. On ' + ED.ETERNALS[id].name + ' it wins a Star.' : '. It stops ' + ED.ETERNALS[id].name + (U.clear.stops(id) ? ': ' + U.clear.stops(id).replace('no ', '').replace(', ', ' and ') + ' can go on the rows again.' : '.'));
    } else if (m.t === 'river') {
      var n = 4 - G.river.length; t = (/^(ab|dk)$/.test(c.k) ? 'This power helps little now' : name + ' helps least on the rows') + '. In the River ' + (G.bonus.length ? n ? n + ' more bring' + (n === 1 ? 's' : '') + ' a Prism.' : 'it brings you a Prism.' : 'it does no harm yet.');
    } else if (m.t === 'give') t = 'Give ' + H.NAMES[m.to] + ' ' + name + (left(m.to) ? ': only ' + left(m.to) + ' left there, and at 0 we lose.' : ': no card is left there, and that loses the game.');
    else if (m.t === 'ab' && c.ab === 'crown' && !G.stage) t = 'Put the crown on the stand: ' + (G.crown.length + 1) + ' of 3 for a Star.';
    else if (m.t === 'ab' && !m.off && ED.ETERNALS[c.of] && ED.ETERNALS[c.of].pow) t = 'Use this power now. ' + big(ED.ETERNALS[c.of].pow).replace('a Field card', 'a card on a row') + '.';
    else t = m.off ? 'Put this power card away.' : 'Use this power card now.';
    return big(t);
  };
  A.pend = function (G, best) {   // the bulb while a choice is open: [words, what to ring]
    var p = U.pend; if (p.k === 'stone') return ['It costs nothing: ' + A.friend(G) + ' can leave that row to you.', ['.plaque.tgt']];
    if (p.k !== 'wake' && p.k !== 'gemTo') return null;
    var key = JSON.stringify(best), m = p.opts.filter(function (o) { return JSON.stringify(o) === key; })[0] || p.opts.slice().sort(function (a, b) { return window.EDBOT.score(G, b) - window.EDBOT.score(G, a); })[0];
    if (p.k === 'wake') return ['Wake ' + ED.ETERNALS[m.wake].name + ': its cards and its curse suit us best.', ['.eternal.sleep[data-eid="' + m.wake + '"]', '[data-near*="' + m.wake + '"]']];
    var id = sleeper(G, m.to); return ['Give it to ' + (id ? ED.ETERNALS[id].name : 'this one') + (U.clear.wins(G, m.to) ? ': that wins a Star.' : ': its curse ends.'), ['[data-woke="' + m.to + '"]', '[data-near*="data-woke=\\"' + m.to + '\\""]']];
  };
  A.gems = function (recs, go) {   // the free Gem of a power card: which recipe
    var w = H.win('<h3>Make which Gem?</h3><p>You pay no cards. Each Gem can be made once.</p><div class="picks">' + recs.map(function (r) { return '<button class="btn" data-rg="' + r + '">' + H.REC_LABEL[r] + '</button>'; }).join('') + '</div>', 'small');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-rg]'); if (b) { H.closeWin(); go(b.dataset.rg); } });
  };
  A.coil = function (act) {   // which River cards to take
    var G = U.G, M = H.moves().filter(function (m) { return m.t === 'ab' && m.card === U.sel[0]; });
    var w = H.win('<h3>Take which River cards?</h3><div class="hrow asks">' + M.map(function (m, i) { return '<button class="askc pairc" data-tk="' + i + '">' + m.take.map(function (id) { return H.cardHTML(G.river.filter(function (c) { return c.id === id; })[0], 0, 0, 48, 68, { cls: 'seen', nocap: 1 }).replace('data-cid', 'data-z'); }).join('') + '</button>'; }).join('') + '</div>', 'small');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-tk]'); if (b) { H.closeWin(); act(M[+b.dataset.tk]); } });
  };
})();

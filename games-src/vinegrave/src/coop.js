/* Box x5, the second story for two players together (tale.js holds the changed numbers of each chapter). Here: whose turn it is among two players and the crew, the message birds, meetings kept for either player,
   the doubled tasks with their card for either player, the fog that both may pay. Facts: content/x5-two-player.json. State in G.z.st: two, lv [level of each], birds [ready at each seat], back [used, ready again next round], which (the buyer picks a convoy). */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./tale.js') : root.VD, S5 = V.SAGA, make0 = S5.make;
  var sum = function (G, f) { return G.p.reduce(function (n, p) { return n + f(p); }, 0); }, beaten = function (G) { return sum(G, function (p) { return p.guards.length; }); };
  function columns(G) { return [0, 1, 2, 3].map(function (c) { return [5, 9, 13].filter(function (b) { return !!G.sites[b + c].tile; }).length; }).sort(function (a, b) { return b - a; }); }
  function wild(G) { return G.guards.length + (G.z.st.bars || []).length + G.sites.filter(function (x) { return x.guard; }).length; }
  var T = [null,
    [{ say: 'Use the Hollow Tree with the 7 (the wreck) 7 times', n: function (G, S) { return 7 - S.crash.left; }, of: 7 }, { say: 'Spend 14 coins on items', n: function (G, S) { return S.spent; }, of: 14 }, { say: 'Both: reach the temple and take a tile worth 6 or 11', n: function (G) { return sum(G, function (p) { return +p.temple.some(function (v) { return v >= 6; }); }); }, of: 2 }],
    [{ say: 'Meet all 8 meetings of the climb', n: function (G) { return 8 - G.z.enc[2].length; }, of: 8 }, { say: 'Have 6 guardians together', n: beaten, of: 6 }, { say: 'Have 3 idols together, not in a shrine', n: function (G) { return sum(G, function (p) { return p.idols.filter(function (d) { return !d.used; }).length; }); }, of: 3 }],
    [{ say: 'Get rid of 12 Dread cards', n: function (G, S) { return S.brave; }, of: 12 }, { say: 'Have 8 guardian gifts unused, together', n: function (G) { return sum(G, function (p) { return p.guards.filter(function (x) { return !x.used; }).length; }); }, of: 8 }, { say: 'Have 10 artifacts in your play areas, together', n: function (G) { return sum(G, function (p) { return p.play.filter(function (id) { return V.CARDS[id].t === 'art'; }).length; }); }, of: 10 }],
    [{ say: 'Meet all 8 meetings of the climb', n: function (G) { return 8 - G.z.enc[4].length; }, of: 8 }, { say: 'Have 8 guardians together', n: beaten, of: 8 }, { say: 'Both professor figures in the temple before round 5', n: function (G, S) { return G.round < 5 ? (S.fig.r === 8) + (S.fig2.r === 8) : 0; }, of: 2 }],
    [{ say: 'Take 12 stall cards that cost 3 or more', n: function (G, S) { return S.big; }, of: 12 }, { say: 'Send a convoy back with a guardian from 5 places', n: function (G, S) { return S.hit.length; }, of: 5 }, { say: 'Both magnifiers and both convoys behind the water (step 5)', n: function (G, S) { return (S.con === 4) + (S.con2 === 4) + sum(G, function (p) { return +(p.glass === 5); }); }, of: 4 }],
    [{ say: 'Find all 3 places of two columns', n: function (G) { var c = columns(G); return c[0] + c[1]; }, of: 6 }, { say: 'Both notebooks on the same step as Harrow', n: function (G, S) { return sum(G, function (p) { return +(p.note > 0 && p.note === S.vil.r); }); }, of: 2 }, { say: 'Beat every guardian', n: function (G) { return 18 - Math.min(18, wild(G)); }, of: 18 }]];
  S5.TASK.forEach(function (L, ch) { if (T[ch]) T[ch] = T[ch].map(function (t, i) { return Object.assign({}, L[i], t); }); });   // same cards, signs and points as alone
  // the lines of a chapter that read differently for two
  var SAY = [null,
    { goal: 'Beat both birds on step 6.', rules: ['Fog lies on the climb. For each 2 finds you may push it one step up for 2 Boots. Your partner may pay a part or all.', 'The Bone Heron sits on the right stone of step 6, the Glass Moth on the left one. Nobody passes until both are beaten there.', 'The wreck is the Hollow Tree with the 7. It stands in for the compass camp until you used it 7 times.', 'Eight hidden places hold a meeting. No extras lie on the climb.'] },
    { goal: 'Both reach the temple before the rival crew.', rules: ['Four rounds only.', 'Every hidden place shows an item. Whoever finds the place takes it, on top of the deck.', 'A guardian you beat may pay for any step of your climb. You lose him and his 5 points.', 'The lower steps bring meetings. Two new helpers wait on step 4.'] },
    { goal: 'Clear all six tunnels, and both reach the temple.', rules: ['The left and the right column are three tunnels each, with 2, 2 and 3 guardians. A tunnel opens when the one below is empty.', 'At night you take a Dread card for each guardian where you stand.', 'An empty tunnel gives a meeting.', 'Two temple tiles each bar steps 3, 5 and 7. From the step below, buy them to open the way. Each is worth 2.'] },
    { goal: 'Bring both magnifiers and both professor figures to the temple.', rules: ['Water rises after each round, to steps 1, 2, 4, 5 and 7. A magnifier or a professor figure under water loses the game.', 'After round 2 the sea takes all camps. Two hills open instead.', 'When one of you reaches step 4, the professor is found. From then on, a climb of either player may move a figure instead of a marker.', 'Each starts with an idol and a helper, but without goods. Marsh does not climb: she takes the whole item stall.'] },
    { goal: 'Hold both convoys back for five rounds.', rules: ['After each dig of the rival crew both convoys roll one place on. If one comes to the end of its road, you lose at once.', 'Take a card from the stall above a convoy\'s column: that convoy goes back a place. One card moves one convoy.', 'With your own explorer at its place, a gift of your own guardian sends it back too.', 'The eight ruins hold meetings. The rival crew scores 3 for one.'] },
    { goal: 'Stop both rites with two idols each.', rules: ['Harrow comes down the climb. On step 3 he lays four fear tiles. Have two idols on pedestals there before the fourth, or you lose.', 'Then he goes to step 5 and starts again. Have two idols there before his last move.', 'Until the first rite is over nobody can pass step 3. After it, his guardians bar the way: beat them all.', 'An idol on a fear tile costs 2 Dread cards. In rounds 2 and 3 guardians come to every known ruin. The temple has no tiles.'] }];
  V.DUO = {
    TASK: T, SAY: SAY,
    BIRDS: ['Each of you has a message bird. Once a round it brings your partner 1 of your goods. It costs no turn.', 'The bird that came stays with your partner and is ready again next round.', 'A meeting kept for later can be used by either of you.'],
    // how many of the 2 Boots my partner may pay: a computer player never spends the cards of a person
    fogs: function (E, G, s) {
      var S = G.z.st, me = G.p[s], he = G.p[1 - s], plan = function (i, n) { return !n || E.payPlan(G, i, n > 1 ? ['boot', 'boot'] : ['boot']); }; if (!S.fog || S.clue < 2) return [];
      return [0, 1, 2].filter(function (n) { return (!n || !me.ai || he.ai) && plan(s, 2 - n) && plan(1 - s, n); });
    },
    payFog: function (E, G, s, n) { [[s, 2 - n], [1 - s, n]].forEach(function (x) { if (x[1]) E.spendTravel(G, x[0], E.payPlan(G, x[0], x[1] > 1 ? ['boot', 'boot'] : ['boot'])); }); G.p[1 - s].trav = []; },
    // after a turn or a free action: the buyer picks a convoy, a task is done and the pair says who gets its card
    tick: function (E, G, put, L, main) {
      var S = G.z.st, s = G.turn, open = function (opts, why, card) { G.q = { h: 'or', seat: s, ops: [], main: !!main, d: { opts: opts, must: 1, why: why, card: card } }; };
      if (S.which) { put(G, { which: null }); return open([0, 1].map(function (i) { return [{ st: 'duocon', i: i, say: 'Send back the ' + (i ? 'second' : 'first') + ' convoy, on place ' + (1 + (i ? S.con2 : S.con)) + ' of ' + S5.ROAD.length }]; }), 'convoy'); }
      for (var i = 0; i < L.length; i++) if (S.got.indexOf(i) < 0 && L[i].n(G, S) >= L[i].of) {
        put(G, { got: S.got.concat(i) }); E.log(G, s, 'Task done: ' + L[i].say + '.', { k: 'task', card: L[i].card, i: i });
        return open([s, 1 - s].map(function (q) { return [{ st: 'duogain', to: q, id: L[i].card, say: V.CARDS[L[i].card].name + ' on top of ' + (E.nm(G, q) === 'You' ? 'your' : E.nm(G, q) + '\'s') + ' deck' }]; }), 'duo', L[i].card);
      }
    },
    // for the computer partner: my partner's next step counts too, and two birds need two hunters
    worth: function (E, G, s) {
      var S = G.z.st, he = G.p[1 - s], me = G.p[s], v = 0, b = 0; if (S.ch !== 5) E.steps(G, 1 - s, 'g').forEach(function (x) { var need = 0, got = 0; for (var c in x.cost) { need += x.cost[c]; got += Math.min(x.cost[c], c === 'idol' ? 1 : he.res[c] || 0); } b = Math.max(b, got / (need || 1)); });
      v += 2.5 * b; for (var k in he.res) v += 0.25 * Math.min(3, he.res[k]); if (S.ch === 1 && me.glass === 6 && he.glass === 6 && me.gs === he.gs && S.bars.length > 1) v -= 6; return v;
    }
  };
  S5.make = function (E) {
    var H = make0(E), run0 = H.run, moves0 = H.moves, GOODS = ['coin', 'compass', 'tablet', 'arrow', 'jewel'], duo = H.duo = function (G) { return !!(H.on(G) && H.on(G).two); };
    // round 1: first player, second player, crew; the start marker goes round the three. true = everybody is done, the round ends
    H.next = function (G, from) {
      for (var n = from % 3, idle = 0; idle < 3; n = (n + 1) % 3) {
        if (n < 2) { if (!G.p[n].passed) { G.turn = n; return false; } idle++; } else if (G.rival.deck.length) { E.rivalTurn(G); if (G.phase !== 'play') return false; idle = 0; } else idle++;
      } return true;
    };
    H.order = function (G) { var S = H.on(G), m = (G.round - 1) % 3; H.put(G, { birds: [S.birds[0] + S.back[0], S.birds[1] + S.back[1]], back: [0, 0] }); G.first = m > 1 ? 0 : m; H.next(G, m); };
    H.moves = function (G, s, out) {
      moves0(G, s, out); if (!duo(G)) return; var S = H.on(G), me = G.p[s], o = 1 - s, he = G.p[o];
      GOODS.forEach(function (g) { if (S.birds[s] && me.res[g] > 0) out.push({ t: 'dove', g: g, free: true }); }); if (!me.ai) GOODS.forEach(function (g) { if (S.birds[o] && he.res[g] > 0) out.push({ t: 'dove', g: g, of: o, free: true }); });
      (he.z && he.z.enc || []).forEach(function (e, k) { if (E.canOps(G, s, V.ENC[e].r)) out.push(V.ENC[e].free ? { t: 'enc', k: k, of: o, free: true } : { t: 'enc', k: k, of: o }); });
    };
    H.shared = function (G, s, m, enc) {
      var S = H.on(G), o = 1 - s, he = G.p[o], me = G.p[s];
      if (m.t === 'dove') { var a = m.of == null ? s : o, b = 1 - a, B = S.birds.slice(), K = S.back.slice(); G.p[a].res[m.g]--; G.p[b].res[m.g]++; B[a]--; K[b]++; H.put(G, { birds: B, back: K }); E.log(G, a, E.nm(G, a) + ' sends ' + (E.nm(G, b) === 'You' ? 'you' : E.nm(G, b)) + ' 1 ' + V.RNAME[m.g] + ' by message bird.', { k: 'dove', g: m.g, to: b }); return { ok: true }; }
      var L = he.z.enc, id = L[m.k], mine = (me.z && me.z.enc || []).concat(id); E.setz(he, { enc: L.filter(function (e, i) { return i !== m.k; }) }); E.setz(me, { enc: mine }); return enc({ t: 'enc', k: mine.length - 1, free: m.free });
    };
    H.run = function (G, s, o, rest, main, ask) {
      if (o.st === 'duohire') { G.q = { h: 'hire', seat: o.s, ops: rest, main: main, d: {} }; return 1; }
      if (o.st === 'duogain') { G.p[o.to].deck.unshift(o.id); E.log(G, o.to, V.CARDS[o.id].name + ' lies on top of ' + (E.nm(G, o.to) === 'You' ? 'your' : E.nm(G, o.to) + '\'s') + ' deck.', { k: 'duogain', card: o.id }); return 0; }
      if (o.st === 'duocon') { H.back(G, s, o.i, 'card'); return 0; }
      return run0(G, s, o, rest, main, ask);
    };
    return H;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

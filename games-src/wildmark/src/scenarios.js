/* Wildmark: the 15 published scenarios. Each one fixes the five scoring cards (letters: bear, elk, salmon, hawk, fox) and lists goals
   that must ALL be met at the end; rivals may play too, but beating them is not needed. WM.scenCheck(G, seat) -> [{text, ok, now, need}]. */
(function () {
  var W = window.WM, N = W.ANI_NAME, TN = W.TER_NAME, nb = W.nb;
  W.SCEN = [
    { cards: 'aaaaa', goals: [['total', 80]] },
    { cards: 'bbbbb', goals: [['total', 80]] },
    { cards: 'ccccc', goals: [['total', 80]] },
    { cards: 'ddddd', goals: [['total', 85]] },
    { cards: 'cdbbb', goals: [['total', 85], ['full', 'fox', 3]] },
    { cards: 'dbccb', goals: [['total', 85], ['countAll', 4]] },
    { cards: 'bccdc', goals: [['total', 90], ['animal', 'hawk', 20]] },
    { cards: 'cbbad', goals: [['total', 90], ['acorns', 5], ['apart', 'bear', 'elk']] },
    { cards: 'cadcb', goals: [['total', 90], ['eachAnimal', 10], ['eachLand', 5]] },
    { cards: 'cbdbb', goals: [['total', 95], ['animals', 60], ['lands', 3, 7]] },
    { cards: 'baaca', goals: [['total', 95], ['animal', 'bear', 30], ['edge', 'forest', 'river']] },
    { cards: 'abaac', goals: [['total', 95], ['full', 'salmon', 1], ['notOn', 'elk', 'forest'], ['lands', 1, 12]] },
    { cards: 'dccbc', goals: [['total', 100], ['full', 'elk', 1], ['count', 'hawk', 5], ['beside', 'hawk', 'elk']] },
    { cards: 'acbad', goals: [['total', 100], ['edge', 'peak', 'meadow'], ['edge', 'marsh', 'river'], ['land', 35]] },
    { cards: 'adada', goals: [['total', 100], ['acorns', 5], ['lands', 3, 7], ['some', 2, 20]] }
  ];
  W.scenCards = function (n) { var o = {}; W.ANI.forEach(function (a, i) { o[a] = W.SCEN[n - 1].cards[i]; }); return o; };
  function at(env, a) { return Object.keys(env).filter(function (c) { return env[c].tok === a; }); }
  function near(env, c, a) { return nb(c).some(function (n) { return env[n] && env[n].tok === a; }); }
  // times an animal reaches the top value of its card: a fox with 3 pairs of kinds (card B), a run of 7+ salmon (A), a group of 8+ elk (C)
  var TOP = {
    fox: { t: '%n foxes at full value, 7 each', f: function (env) { return at(env, 'fox').filter(function (c) { var o = {}; nb(c).forEach(function (y) { var t = env[y] && env[y].tok; if (t && t !== 'fox') o[t] = (o[t] || 0) + 1; }); return Object.keys(o).filter(function (t) { return o[t] > 1; }).length >= 3; }).length; } },
    salmon: { t: 'A run of 7 or more salmon', f: function (env) { return W.groups(env, 'salmon').filter(function (g) { return g.length >= 7 && g.every(function (c) { return nb(c).filter(function (y) { return env[y] && env[y].tok === 'salmon'; }).length <= 2; }); }).length; } },
    elk: { t: 'A group of 8 or more elk', f: function (env) { return W.groups(env, 'elk').filter(function (g) { return g.length >= 8; }).length; } }
  };
  // every kind of goal: x = {env, s: the seat's final score, land: points per terrain with the bonus}. need null = "must stay 0"
  var KIND = {
    total: function (x, v) { return ['Score ' + v + ' points', x.s.total, v]; },
    full: function (x, a, n) { return [TOP[a].t.replace('%n', n), TOP[a].f(x.env), n]; },
    countAll: function (x, n) { return ['Settle ' + n + ' of every animal', Math.min.apply(null, W.ANI.map(function (a) { return at(x.env, a).length; })), n]; },
    count: function (x, a, n) { return ['Settle ' + n + ' ' + N[a].toLowerCase() + 's', at(x.env, a).length, n]; },
    animal: function (x, a, v) { return [N[a] + ' card: ' + v + ' points', x.s.ani[a], v]; },
    eachAnimal: function (x, v) { return ['Every animal scores ' + v, Math.min.apply(null, W.ANI.map(function (a) { return x.s.ani[a]; })), v]; },
    eachLand: function (x, v) { return ['Every land scores ' + v, Math.min.apply(null, W.TER.map(function (t) { return x.land[t]; })), v]; },
    animals: function (x, v) { return ['All animals together: ' + v, x.s.aniT, v]; },
    land: function (x, v) { return ['All lands together: ' + v, x.s.habT + x.s.bonusT, v]; },
    lands: function (x, n, v) { return [(n === 1 ? 'One land scores ' : n + ' lands score ') + v + (n === 1 ? '' : ' each'), W.TER.filter(function (t) { return x.land[t] >= v; }).length, n]; },
    some: function (x, n, v) { return [n + ' animals score ' + v + ' each', W.ANI.filter(function (a) { return x.s.ani[a] >= v; }).length, n]; },
    acorns: function (x, n) { return ['Keep ' + n + ' acorns', x.s.acorns, n]; },
    apart: function (x, a, b) { return ['No ' + N[a].toLowerCase() + ' next to an ' + N[b].toLowerCase(), at(x.env, a).filter(function (c) { return near(x.env, c, b); }).length, null]; },
    beside: function (x, a, b) { return ['Every ' + N[a].toLowerCase() + ' next to an ' + N[b].toLowerCase(), at(x.env, a).filter(function (c) { return !near(x.env, c, b); }).length, null]; },
    notOn: function (x, a, t) { return ['No ' + N[a].toLowerCase() + ' on a ' + TN[t].toLowerCase() + ' tile', at(x.env, a).filter(function (c) { return x.env[c].t.indexOf(t) >= 0; }).length, null]; },
    edge: function (x, t, u) {   // two neighbouring tiles whose touching edges show the two lands (the halves of one tile do not count)
      var n = 0; Object.keys(x.env).forEach(function (c) { nb(c).forEach(function (y, d) { if (x.env[y] && W.edgeT(x.env[c], d) === t && W.edgeT(x.env[y], (d + 3) % 6) === u) n++; }); });
      return ['No ' + TN[t].toLowerCase() + ' edge against ' + TN[u].toLowerCase(), n, null];
    }
  };
  W.scenGoal = function (g, x) { var r = KIND[g[0]].apply(null, [x].concat(g.slice(1))); return { text: r[0], now: r[1], need: r[2], ok: r[2] === null ? r[1] === 0 : r[1] >= r[2] }; };
  W.scenView = function (G, seat) { var s = (G.over ? G.res : W.final(G))[seat], land = {}; W.TER.forEach(function (t) { land[t] = s.hab[t] + (s.bonus[t] || 0); }); return { env: G.seats[seat].env, s: s, land: land }; };
  W.scenCheck = function (G, seat) { var x = W.scenView(G, seat); return W.SCEN[G.scen - 1].goals.map(function (g) { return W.scenGoal(g, x); }); };
})();

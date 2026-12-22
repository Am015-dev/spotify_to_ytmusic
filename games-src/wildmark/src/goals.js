/* Wildmark: season goals and the trail. Base box: 25 goals, 10 rule limits and 15 scenarios = 50 steps; box x3: 20 goals and 20 scenarios = 40 steps.
   After a normal game with rivals the winner ticks at most one goal; with waymarks whoever reaches a goal may tick one, also alone. */
(function () {
  var W = window.WM;
  function all(o, v) { return Object.keys(o).every(function (k) { return o[k] >= v; }); }
  function some(o, n, v) { return Object.keys(o).filter(function (k) { return o[k] >= v; }).length >= n; }
  var B = [];   // [text, test(x)], x = {env, s, land, n: animals placed per kind, wins: lands won alone, keys: keystones with an animal}
  [80, 85, 90, 95, 100, 105, 110].forEach(function (v) { B.push(['Score ' + v + ' points', function (x) { return x.s.total >= v; }]); });
  B.push(['Keep no acorns', function (x) { return !x.s.acorns; }]);
  W.ANI.forEach(function (a) { B.push(['Settle no ' + ({ bear: 'bears', hawk: 'hawks', fox: 'foxes' }[a] || a), function (x) { return !x.n[a]; }]); });
  B.push(['More than 10 of one animal', function (x) { return some(x.n, 1, 11); }], ['Win 3 lands', function (x) { return x.wins >= 3; }], ['Every land scores 5', function (x) { return all(x.land, 5); }],
    ['One land scores 12', function (x) { return some(x.land, 1, 12); }], ['One land scores 15', function (x) { return some(x.land, 1, 15); }], ['Every animal scores 10', function (x) { return all(x.s.ani, 10); }],
    ['Two animals score 20 each', function (x) { return some(x.s.ani, 2, 20); }], ['One animal scores 30', function (x) { return some(x.s.ani, 1, 30); }], ['Keep 5 acorns', function (x) { return x.s.acorns >= 5; }], ['Keep 10 acorns', function (x) { return x.s.acorns >= 10; }],
    ['No animal on a keystone', function (x) { return !x.keys; }], ['Only 3 kinds of animals', function (x) { return x.kinds === 3; }]);
  var F = [];
  [115, 120, 125].forEach(function (v) { F.push(['Score ' + v + ' points', function (x) { return x.s.total >= v; }]); });
  [10, 15, 20, 25].forEach(function (v) { F.push(['Waymark cards: ' + v + ' points', function (x) { return x.s.wayT >= v; }]); });
  [7, 10].forEach(function (v) { F.push(['One waymark scores ' + v, function (x) { return some(x.s.way || {}, 1, v); }]); });
  F.push(['Set all 5 waymarks', function (x) { return Object.keys(x.s.way || {}).length === 5; }], ['Three waymarks side by side', function (x) { return x.side >= 3; }]);
  [60, 65, 70].forEach(function (v) { F.push(['All animals together: ' + v, function (x) { return x.s.aniT >= v; }]); });
  [35, 40].forEach(function (v) { F.push(['All lands together: ' + v, function (x) { return x.s.habT + x.s.bonusT >= v; }]); });
  F.push(['Only 3 kinds of animals', function (x) { return x.kinds === 3; }], ['Every land scores 7', function (x) { return all(x.land, 7); }], ['Fill every tile', function (x) { return !x.open; }], ['Keep 7 acorns', function (x) { return x.s.acorns >= 7; }]);
  W.GOALS = B.map(function (g, i) { return { id: i + 1, text: g[0] }; }); W.GOALS2 = F.map(function (g, i) { return { id: i + 1, text: g[0] }; });
  function view(G, seat) {
    var x = W.scenView(G, seat), env = x.env, res = G.over ? G.res : W.final(G), w = [], seen = {}; x.n = {}; x.keys = x.open = x.side = 0; W.ANI.forEach(function (a) { x.n[a] = 0; });
    Object.keys(env).forEach(function (c) { var y = env[c]; if (y.tok) { x.n[y.tok]++; if (y.key) x.keys++; } else if (y.way) w.push(c); else x.open++; });
    x.kinds = W.ANI.filter(function (a) { return x.n[a]; }).length;
    x.wins = G.np < 2 ? 0 : W.TER.filter(function (t) { return res.every(function (r, i) { return i === seat || r.hab[t] < x.s.hab[t]; }); }).length;
    w.forEach(function (c) { if (seen[c]) return; var n = 0, st = [c]; seen[c] = 1; while (st.length) { var y = st.pop(); n++; W.nb(y).forEach(function (z) { if (!seen[z] && w.indexOf(z) >= 0) { seen[z] = 1; st.push(z); } }); } x.side = Math.max(x.side, n); });
    return x;
  }
  W.goalsMet = function (G, seat, far) { var x = view(G, seat); return (far ? F : B).map(function (g, i) { return g[1](x) ? i + 1 : 0; }).filter(Boolean); };
  W.LIMITS = [['Same land', 'One edge of a new tile must match its neighbour.'], ['No same land', 'No edge of a new tile may match. Lands do not score.'], ['Threes', 'Each land area of exactly 3 tiles scores 3. No other area scores.'], ['Wide land', 'A land scores only from 5 joined tiles.'],
    ['Three pairs', 'Only three pairs lie in the market.'], ['Two sets', 'Two sets of animal cards. Choose the one that counts for you.'], ['Bare start', 'You start with two random tiles.'], ['Dear acorns', 'Every acorn power costs two acorns.'],
    ['Not here', 'The animal may not go on the tile you just laid.'], ['Secret card', 'You alone know one animal card. Using an acorn shows it to all.']].map(function (l, i) { return { id: i + 1, title: l[0], text: l[1] }; });
  W.TRAIL = [[8, 'River walker'], [16, 'Marsh walker'], [24, 'Forest walker'], [32, 'Peak walker'], [40, 'Meadow walker'], [50, 'Keeper of the wild']]; W.TRAIL2 = [[10, 'Path finder'], [20, 'Stone setter'], [30, 'Range walker'], [40, 'Map maker']];
  function walk(n, T) { var o = { n: n, of: T[T.length - 1][0], name: '', next: null }; T.forEach(function (x) { if (n >= x[0]) o.name = x[1]; else o.next = o.next || x; }); return o; }
  function cnt(o) { return Object.keys(o || {}).filter(function (k) { return o[k]; }).length; }
  // t = {s: scenarios, g: goals, l: limits, g2: goals of box x3}, each {id: 1}; scenario numbers over 15 belong to box x3
  W.trail = function (t) { var s = Object.keys(t.s || {}).filter(function (k) { return t.s[k]; }), far = s.filter(function (k) { return +k > 15; }).length; return { base: walk(s.length - far + cnt(t.g) + cnt(t.l), W.TRAIL), far: walk(far + cnt(t.g2), W.TRAIL2) }; };
  W.soloWord = function (p) { var o = ''; [[60, 'A good start'], [70, 'Getting there'], [80, 'Very good'], [90, 'Excellent'], [100, 'Outstanding'], [110, 'Legendary']].forEach(function (x) { if (p >= x[0]) o = x[1]; }); return o; };
  // what a finished game may tick for this seat: {kind: 'l' | 's' | 'g' | 'g2', ids}
  W.mayTick = function (G, seat) {
    var won = G.np > 1 && (G.winner === seat || G.winner === -2 && G.res.every(function (r) { return r.total <= G.res[seat].total; }));
    if (G.scen) return { kind: 's', ids: W.scenCheck(G, seat).every(function (x) { return x.ok; }) ? [G.scen] : [] };
    if (G.lim) return { kind: 'l', ids: won ? [G.lim] : [] };
    if (G.way) return { kind: 'g2', ids: W.goalsMet(G, seat, 1) };
    return { kind: 'g', ids: won ? W.goalsMet(G, seat) : [] };
  };
})();

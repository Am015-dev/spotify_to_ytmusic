// The journey: how a stop begins (page and simulation use the same code). A stop is a real game; own rules hold for everybody and are said on its card.
// setup: {game: options of OH.newGame, at: {temp, oxy, oceans} how far the planet is already, gens: the clock alone, plans: how the rivals play, tree: a space nobody builds on}
(function (root) {
  var OH = root.OH || (typeof module !== 'undefined' ? require('./engine.js') : null);
  function begin(setup, seed, names) {
    OH.newGame(Object.assign({ seed: seed || Math.floor(Math.random() * 2e9) + 1, names: names }, setup.game)); var G = OH.G, a = setup.at;
    if (names && G.lone) G.pl[1].name = names[0];
    if (a) {   // some seas lie there already, spread over the map; the steps gone by gave nobody anything
      G.temp = a.temp; G.oxy = a.oxy; var l = OH.MAP.order.filter(function (s) { return OH.MAP.spaces[s].ocean && !G.tiles[s] && s !== setup.tree; });
      for (var i = 0; i < a.oceans; i++) { G.tiles[l[Math.floor((i + .5) * l.length / a.oceans)]] = { t: 'ocean', o: -1 }; } G.oceans = a.oceans;
    }
    if (setup.lead) G.pl[1].tr += setup.lead;   // the bucket starts ahead or behind: said on the card
    if (setup.gens) G.gens = setup.gens; if (setup.tree) { G.tree = setup.tree; G.camp = {}; G.camp[setup.tree] = 'tree'; }
    (setup.plans || []).forEach(function (k, i) { if (k && G.pl[i + 1]) G.pl[i + 1].plan = k; }); return G;
  }
  // won: more points than everybody; alone: the planet in time
  function won(G) { return G.winners.indexOf(0) >= 0; }
  function metrics(G) { var f = G.final, me = f[0], best = Math.max.apply(null, f.slice(1).map(function (x) { return x.total; }).concat([-99])); return { won: won(G), score: me.total, margin: f.length > 1 ? me.total - best : 0, green: OH.greeneries(0), cities: OH.cities(0), goals: me.mile / 5, tr: me.tr, cards: G.pl[0].played.length, spare: (G.gens || 14) - G.gen }; }
  root.OHSTOP = { begin: begin, won: won, metrics: metrics };
  if (typeof module !== 'undefined') module.exports = root.OHSTOP;
})(typeof window !== 'undefined' ? window : globalThis);

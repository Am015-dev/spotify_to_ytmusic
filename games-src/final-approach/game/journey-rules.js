// The journey's difficulty: how much help from the ground a stop gives (engine: FA.groundHelp). Used by the game (ui9.js) and by journey-sim.js.
(function (g) {
  const FA = g.FA;
  // one step more help each time; what a flight cannot use is left out. Ice first: the plough clears a column
  const STEPS = ['c', 'r', 'p', 'c', 'f', 'p', 'g', 'r', 'c', 'f', 'p', 'g', 'b', 'f', 'p', 'g', 'b', 'f', 'p', 'b'], ICE = ['i', 'c', 'i', 'r', 'p', 'i', 'c', 'f', 'p', 'i', 'g', 'r', 'c', 'f', 'g', 'p', 'f', 'g', 'f', 'p'];
  const J = {
    ladder: c => { const h = {}, out = [{}], ice = /^(y4|r4|b1)$/.test(c.setup.scenario); (ice ? ICE : STEPS).forEach(k => { h[k] = (h[k] || 0) + 1; out.push(Object.assign({}, h)); }); return out; },
    // c.help = [easy, medium, hard], steps on the ladder (measured, see JOURNEY.md)
    helpOf: (c, lv) => J.ladder(c)[(c.help || [0, 0, 0])[['easy', 'medium', 'hard'].indexOf(lv)]],
    // a stop's own rule, applied right after FA.newGame; it holds for both seats and is said on the card (stop.also)
    prepare: (G, s, help) => { if (s.open) G.open = true; if (s.mute) G.mute = true; if (s.tilt) G.pl.axis = s.tilt; return FA.groundHelp(G, help); },
    won: (G, c) => !!(G.result && G.result.win) && (!c.setup.maxTilt || (G.used.maxTilt || 0) <= c.setup.maxTilt),
    goal: n => (82 - (n - 1) * 2.1) / 100
  };
  g.FAJ = J; if (typeof module === 'object' && module.exports) module.exports = J;
})(typeof globalThis !== 'undefined' ? globalThis : this);

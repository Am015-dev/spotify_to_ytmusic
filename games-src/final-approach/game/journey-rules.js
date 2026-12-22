// The journey's difficulty: how much help from the ground a stop gives (engine: FA.groundHelp). Used by the game (ui9.js) and by journey-sim.js.
(function (g) {
  const FA = g.FA;
  // One step more help each time. Ice: the plough clears a column, never all four. Never more than 2 flaps and 2 wheels: a plane with everything out is too slow to arrive in time
  const STEPS = ['c', 'r', 'p', 'c', 'f', 'p', 'g', 'r', 'c', 'f', 'p', 'g', 'b', 'p', 'b', 'p', 'p', 'b', 'p'], ICE = ['i', 'c', 'i', 'r', 'p', 'i', 'c', 'f', 'p', 'g', 'r', 'c', 'f', 'p', 'g', 'p', 'p'];
  const J = {
    // kit from the hangar: one piece flies along; every piece gives something and takes something, open on the table for both seats
    KIT: {
      flask: { name: 'Big flask', text: '2 more coffees at the start, but you start tilted one step to the left.', miles: 12, gives: { c: 2, tilt: -1 } },
      cup: { name: 'Spare dice cup', text: '1 more reroll at the start, but you start tilted one step to the left.', miles: 12, gives: { r: 1, tilt: -1 } },
      wheels: { name: 'Springy wheels', text: '1 more wheel down at the start, but you start tilted one step to the left.', miles: 12, gives: { g: 1, tilt: -1 } }
    },
    ladder: c => { const h = {}, out = [{}], ice = /^(y4|r4|b1)$/.test(c.setup.scenario); (ice ? ICE : STEPS).forEach(k => { h[k] = (h[k] || 0) + 1; out.push(Object.assign({}, h)); }); return out; },
    // c.help = [easy, medium, hard], steps on the ladder (measured, see JOURNEY.md); below 0: so many planes more; an object: exactly this help
    helpAt: (c, k) => { if (typeof k === 'object') return k; const l = J.ladder(c); return k < 0 ? { p: k } : l[Math.min(l.length - 1, k)]; },
    helpOf: (c, lv) => J.helpAt(c, c.help[['easy', 'medium', 'hard'].indexOf(lv)]),
    // a stop's own rule, applied right after FA.newGame; it holds for both seats and is said on the card (stop.also)
    prepare: (G, s, help, kit) => {
      const h = Object.assign({ p: 0 }, help), k = J.KIT[kit]; if (s.open) G.open = true; if (s.mute) G.mute = true; if (s.maxTilt) G.spinAt = s.maxTilt + 1; if (s.tilt) G.pl.axis = s.tilt;
      if (k) for (const x in k.gives) h[x] = (h[x] || 0) + k.gives[x];
      if (h.tilt) G.pl.axis += h.tilt; for (; h.p < 0; h.p++) if (FA.planesOnTrack(G) < FA.DATA.planeSupply) G.planes[Math.min(3, G.planes.length - 1) - 1]++;
      return FA.groundHelp(G, h);
    },
    won: G => !!(G.result && G.result.win),
    goal: n => (82 - (n - 1) * 2.1) / 100
  };
  g.FAJ = J; if (typeof module === 'object' && module.exports) module.exports = J;
})(typeof globalThis !== 'undefined' ? globalThis : this);

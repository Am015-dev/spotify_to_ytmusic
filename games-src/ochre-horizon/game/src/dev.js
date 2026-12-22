/* Ochre Horizon hooks for the dev bug notes and the gates. Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search); if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () { var G = UI.on && OH.G; if (!G) return { summary: { screen: 'title' } }; return { summary: { phase: G.phase, gen: G.gen, toMove: OH.sideToAct(), pending: G.pending && G.pending.h, over: G.over, points: G.pl.map(function (P, i) { return OH.score(i).total; }), lastLog: G.log.slice(-5) }, G: JSON.parse(JSON.stringify(G)) }; };
  window.GXDEV_ACT = function (name, args) {
    args = args || {}; if (name === 'list') return { actions: { legal: 'my legal moves [{i, move}]', move: '{index} or {move}' } };
    if (!UI.on) throw new Error('no game running'); if (OH.G.over) throw new Error('game over'); if (UI.busy || OH.sideToAct() !== 0) { if (name === 'legal') return []; throw new Error('busy: rival moves'); }
    var L0 = OH.validMoves(); if (name === 'legal') return L0.map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var m = args.move || L0[args.index]; if (!m) throw new Error('no such legal move'); if (!args.move && m.t === 'setup') m = OHAI.suggest(); closeWin(); if (!act(m)) throw new Error('refused'); return { applied: m }; }
    throw new Error('unknown action ' + name);
  };
})();

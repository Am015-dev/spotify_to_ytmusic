/* Meadowfold game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.turn && G.turn.k || G.turn || null, active: G.cur, round: G.round, over: !!G.over, last: !!G.last, seed: G.seed == null ? null : G.seed,
        players: (G.seats || []).map(function (s, i) { return { seat: i, name: s.name, ai: s.ai, turns: s.turns }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();

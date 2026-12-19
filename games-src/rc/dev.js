/* Shipwreck Isle game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { phase: G.phase, round: G.round, rounds: G.rounds, first: G.first, seed: G.seed, over: !!G.over, scen: G.scen || null, pending: G.q ? (G.q.kind || G.q.k || true) : null,
        lastLog: last }, G: full };
  };
})();

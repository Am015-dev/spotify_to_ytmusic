/* Onyx Atelier game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = window.G; if (!g || typeof g !== 'object') return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { turn: g.turn, seed: g.seed, over: !!g.over, winner: g.over ? g.over.winner : null,
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();

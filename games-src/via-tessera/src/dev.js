/* Via Tessera game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var ui = window.VTUI && VTUI.UI || {};
    return { summary: { phase: G.phase, active: G.cur, turn: G.turn, players: G.np, seed: G.seed == null ? null : G.seed, over: G.phase === 'over' || !!G.over,
        mode: ui.mode, level: ui.lvl, busy: !!ui.busy, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();

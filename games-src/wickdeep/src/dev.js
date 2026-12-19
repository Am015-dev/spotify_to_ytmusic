/* Wickdeep game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { scenario: g.sc, phase: g.phase, round: g.round, seed: g.rs, players: g.np, heroes: g.nh,
        ask: g.ask ? g.ask.h : null, act: g.act ? (g.act.h || null) : null, done: g.done || null, over: !!g.done,
        figs: (g.figs || []).length, lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();

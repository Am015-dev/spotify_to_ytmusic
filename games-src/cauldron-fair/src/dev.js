/* Cauldron Fair game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, round: g.round, seed: g.seed, over: !!g.over, winner: g.winner, evStep: g.ev ? g.ev.step : null,
        players: (g.players || []).map(function (p, i) { return { seat: i, name: p.name, st: p.st, vp: p.vp, ruby: p.ruby }; }),
        lastLog: (g.log || []).slice(-5).map(function (l) { return l.t; }) }, G: full };
  };
})();

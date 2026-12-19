/* Wildmark game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, stage: g.stage, round: g.round, toMove: g.cur, seed: g.seed, over: !!g.over, winner: g.winner,
        players: (g.seats || []).map(function (s, i) { return { seat: i, name: s.name, ai: s.ai || null }; }),
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();

/* Eternal Decks game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = window.G || (window.U && window.U.G) || null; if (!g || typeof g !== 'object') return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { turn: g.turn, cur: g.cur, over: !!g.over, seats: (g.seats || []).length,
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();

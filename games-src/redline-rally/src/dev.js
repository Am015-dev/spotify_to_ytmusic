/* Redline Rally game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, track: G.track, laps: G.laps, seed: G.rs, over: !!G.over,
        cars: (G.cars || []).map(function (c, i) { return { seat: i, pos: c.pos, gear: c.gear, hand: c.hand }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();

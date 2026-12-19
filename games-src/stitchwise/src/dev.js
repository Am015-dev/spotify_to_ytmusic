/* Stitchwise game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var who = -1; try { who = swWho(G); } catch (e) { }
    return { summary: { toMove: who, cur: G.cur, turns: G.turns, seed: G.seed, over: !!G.over, pending: G.pend || null, lastEvents: (G.ev || []).slice(-5) }, G: full };
  };
})();

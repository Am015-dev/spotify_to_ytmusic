/* Sands of Qamar game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { phase: G.phase, round: G.round, toMove: G.cur, turn: G.turn, seed: G.seed, over: !!G.over, winText: G.winText || null, scn: G.scn ? G.scn.id : null,
        players: (G.pl || []).map(function (p, i) { return { seat: i, name: p.nm, human: !!p.human, score: p.score }; }),
        lastLog: last }, G: full };
  };
})();

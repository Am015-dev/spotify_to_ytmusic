/* Twin Thrones game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var G = window.TT_TEST && TT_TEST.U && TT_TEST.U.G; if (!G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, age: G.age, toMove: G.turn, seed: G.rs, over: !!G.over, winner: G.winner, mil: G.mil,
        players: (G.players || []).map(function (p, i) { return { seat: i, coins: p.coins, cards: (p.cards || []).length, wonders: (p.wonders || []).length }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();

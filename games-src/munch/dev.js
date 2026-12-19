/* Doorkick Dungeon game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g || !g.pl) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, turn: g.turn, active: g.active, seed: g.seed, mode: g.mode, winner: g.winner, combat: g.cb ? g.cb.stage : null,
        players: g.pl.map(function (p) { return { seat: p.i, name: p.nm, lvl: p.lvl, hand: (p.hand || []).length, human: !!p.human, gone: !!p.gone }; }),
        lastLog: (g.log || []).slice(0, 5).map(function (l) { return l.t; }) }, G: full };
  };
})();

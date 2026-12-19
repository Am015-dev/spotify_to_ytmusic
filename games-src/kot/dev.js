/* Crown City Smash game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g || !g.pl) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, step: g.step, active: g.active, human: !!(g.pl[g.active] && g.pl[g.active].human), seed: g.seed, over: !!g.over,
        players: g.pl.map(function (p) { return { seat: p.i, monster: p.m, hp: p.hp, vp: p.vp, en: p.en, alive: p.alive, human: !!p.human }; }),
        lastLog: (g.log || []).slice(0, 5).map(function (l) { return l.t; }) }, G: full };
  };
})();

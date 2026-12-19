/* Emberclimb game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = null; try { g = (typeof EC !== 'undefined' && EC.E && EC.E.G) ? EC.E.G() : null; } catch (e) { }
    if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { screen: g.scr, floor: g.floor, seed: g.seed, gold: g.gold, won: !!g.won, phase: g.b ? g.b.ph : null,
        enemies: g.b ? g.b.en.map(function (e) { return { id: e.id, hp: e.hp, blk: e.blk, dead: !!e.dead }; }) : null,
        heroes: (g.hs || []).map(function (h) { return { id: h.id, hp: h.hp, mhp: h.mhp }; }), msg: g.msg || null }, G: full };
  };
})();

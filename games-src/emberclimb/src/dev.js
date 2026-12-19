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
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function legal() {
    var g = EC.E.G(); if (!g || UI.busy) return [];
    return EC.E.validMoves().map(function (m, i) { return { i: i, move: m }; });
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves now: [{i, move}] (engine validMoves; move = {t, ...})', move: '{index} or {move}: apply via performMove then render; "end" clicks the End turn button so the enemy phase animates', newGame: '{heroes?: ["w"], acts?, seed?}: start a run like the hero screen Start button' } };
    if (name === 'legal') return legal();
    if (name === 'move') {
      var L = legal(), m = args.move || (L[args.index] && L[args.index].move); if (!m) throw new Error('no such legal move');
      var eb = m.t === 'end' ? document.getElementById('end') : null;
      if (eb) eb.click(); else if (!EC.E.performMove(m)) throw new Error('move refused'); UI.render(); return { applied: m };
    }
    if (name === 'newGame') {
      if (args.seed === undefined && !args.heroes && !args.acts) UI.start();
      else { EC.E.newGame({ heroes: args.heroes || UI.pick.slice(), acts: args.acts || UI.acts || 1, bless: 1, gentle: (UI.diff || 'g') === 'g' ? 1 : 0, seed: args.seed }); UI.sub = ''; UI.mode = 'game'; UI.sel = -1; UI.render(); }
      return { ok: true };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

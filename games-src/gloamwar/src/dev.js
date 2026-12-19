/* Gloamwar game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, turn: g.turn, seed: g.rs, win: g.win || null, over: g.phase === 'over',
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (apply)', newGame: '{side?, level?}: startGame' } };
    if (name === 'newGame') { startGame({ side: args.side, level: args.level }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var di = window.DIR && DIR.inAct; if (window.DIR) DIR.inAct = true; try { apply(m); } finally { if (window.DIR) DIR.inAct = di; } return { applied: m }; }   // dev bots skip the director's staged animation
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

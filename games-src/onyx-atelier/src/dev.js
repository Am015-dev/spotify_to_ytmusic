/* Onyx Atelier game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = window.G; if (!g || typeof g !== 'object') return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { turn: g.turn, seed: g.seed, over: !!g.over, winner: g.over ? g.over.winner : null,
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path', newGame: '{level?, seed?, first?}: start a game like the title screen' } };
    var T = window.OA_TEST; if (!T) throw new Error('game not ready');
    if (name === 'newGame') { T.newGame(args.level, args.seed, args.first); return { ok: true }; }
    var G = window.G; if (!G) throw new Error('no game running');
    if (name === 'legal') return T.E.validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = T.E.validMoves(G), m = args.move || L[args.index]; if (!m || !T.E.legal(G, m)) throw new Error('no such legal move'); T.doMove(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

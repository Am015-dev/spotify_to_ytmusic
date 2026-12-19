/* Nebula game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, cur: G.cur, seed: G.seed, mode: typeof UI !== 'undefined' ? UI.mode : null,
        winner: G.winner, ask: G.q ? G.q.key : null, pts: G.pts, ships: (G.ships || []).length, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move (performMove, same path as clicks)', newGame: '{players?: "solo"|"hot"|"ai"}; seed is not settable: start a game like the title screen (startGame)' } };
    if (name === 'newGame') { var mode = args.players || 'solo'; startGame(mode); return { ok: true, mode: mode }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return validMoves(sideToAct()).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(sideToAct()), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var r = performMove(m); if (!r.success) throw new Error(r.error); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

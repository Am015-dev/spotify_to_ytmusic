/* Deep Signal game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, mission: G.mission && G.mission.n, turn: G.turn, lead: G.lead, captain: G.cmd, seed: G.seed0, players: G.np,
        tricks: (G.tricks || []).length, result: G.result, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (apply)', newGame: '{players?: 3-5, mission?, seed?}: start a game (startGame)' } };
    if (name === 'newGame') { startGame({ players: args.players, mission: args.mission, seed: args.seed }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (G.result) throw new Error('game over: mission ' + (G.result.ok ? 'complete' : 'lost'));
    var s = sideToAct(G);
    if (name === 'legal') return validMoves(G, s).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(G, s), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!apply(m, s)) throw new Error('move refused'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

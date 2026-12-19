/* Tidewake game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, step: G.step, turn: G.turn, toMove: G.cur, seed: G.seed, over: !!G.over, players: G.np,
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move (start marks in setup, plays, question answers): [{i, move}]', move: '{index} or {move}: apply through the UI path (act)', newGame: '{players (1-8), seed?}: start a game like Start on the setup card (you vs computer ships)' } };
    if (name === 'newGame') { var s = defaultSetup(); if (args.players) s.np = args.players; startGame(s, { seed: args.seed }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') { var w = sideToAct(); return (w < 0 ? [] : genMoves(G, w)).map(function (m, i) { return { i: i, move: m }; }); }
    if (name === 'move') { var seat = sideToAct(), L = seat < 0 ? [] : genMoves(G, seat), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (act(m, seat) === false) throw new Error('move rejected'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

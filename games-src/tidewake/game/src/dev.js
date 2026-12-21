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
  // legal moves with the computer's own pick first, so a bot that takes index 0 plays sensibly (not a suicide)
  function ordered(seat) { var L = genMoves(G, seat), b = null; try { b = aiMove(seat, 'normal'); } catch (e) {} if (b) { var k = JSON.stringify(b), i = L.findIndex(function (x) { return JSON.stringify(x) === k; }); if (i > 0) L.unshift(L.splice(i, 1)[0]); } return L; }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move (start marks in setup, plays, question answers): [{i, move}]', move: '{index} or {move}: apply through the UI path (act)', newGame: '{players (1-8), seed?}: start a game like Start on the setup card (you vs computer ships)' } };
    if (name === 'newGame') { var s = defaultSetup(); if (args.players) s.np = args.players; startGame(s, { seed: args.seed }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal' && G.over) throw new Error('game over');   // like 'move': a finished game is not a stuck one
    if (name === 'legal') { var w = sideToAct(); return (w < 0 ? [] : ordered(w)).map(function (m, i) { return { i: i, move: m }; }); }
    if (name === 'move') { var seat = sideToAct(), L = seat < 0 ? [] : ordered(seat), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (G.over) throw new Error('game over'); if (UI.busy) throw new Error('busy: animation playing'); if (act(m, seat) === false) throw new Error('move rejected'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

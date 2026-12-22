/* Via Tessera game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var ui = window.VTUI && VTUI.UI || {};
    return { summary: { phase: G.phase, active: G.cur, turn: G.turn, players: G.np, seed: G.seed == null ? null : G.seed, over: G.phase === 'over' || !!G.over,
        mode: ui.mode, level: ui.lvl, busy: !!ui.busy, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (VTUI.move)', newGame: '{mode?: vs|hot, lvl?, seed?, learn?}: start a game (VTUI.startGame)' } };
    if (name === 'newGame') { VTUI.startGame(args.mode || 'vs', args); return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.phase !== 'play') throw new Error('no game running');
    if (window.VTUI && VTUI.UI._tapw) hurry();   // the rival waits for a tap: the test robot taps too
    if (name === 'legal') return VT.validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = VT.validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!isHuman(VT.sideToAct(G))) throw new Error('AI to move (wait)'); VTUI.move(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

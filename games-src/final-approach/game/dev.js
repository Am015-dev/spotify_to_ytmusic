/* Final Approach game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, toMove: G.cur, alt: G.alt, seed: G.seed, over: !!G.over || !!G.result,
        result: G.result || null, lastLog: G.log ? G.log.slice(-5) : [] }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function seatOf(args) { if (args && typeof args.seat === 'number') return args.seat; var p = FA.pending(G); return p.length ? p[0] : 0; }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move (or {seat}): [{i, move}]', move: '{index} or {move} (+ optional seat): apply a legal move through the UI path (commit)', newGame: '{mode?: vs|hot|watch, seed?, role?, scenario?, level?}: start a game (newGame)' } };
    if (name === 'newGame') { if (args.seed != null) UI.seed = +args.seed; var o = {}; ['role', 'scenario', 'level'].forEach(function (k) { if (args[k] != null) o[k] = args[k]; }); newGame(args.mode || 'vs', o); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return FA.validMoves(G, seatOf(args)).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var s = seatOf(args), L = FA.validMoves(G, s), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!commit(s, m)) throw new Error('move refused'); return { applied: m, seat: s }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

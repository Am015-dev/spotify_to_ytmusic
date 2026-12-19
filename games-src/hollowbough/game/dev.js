/* Hollowbough game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, turn: G.turn, toMove: G.cur, first: G.first, seed: G.seed, over: !!G.over,
        lastLog: G.log ? G.log.slice(-5) : [] }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move (the asked player if a question is open): [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (act)', newGame: '{mode?: vs|hot|ai|solo, np?, level?, seed?}: start a game (newGame)' } };
    if (name === 'newGame') { if (args.seed != null) UI.seed = +args.seed; var o = {}; ['np', 'level', 'solo'].forEach(function (k) { if (args[k] != null) o[k] = args[k]; }); newGame(args.mode || 'vs', o); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return HB.moves(G, HB.actor(G)).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = HB.moves(G, HB.actor(G)), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var n0 = G.logN; act(m); return { applied: m, logged: G.logN !== n0 }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

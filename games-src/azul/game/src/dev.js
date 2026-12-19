/* Sunglaze game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, toMove: G.cur, first: G.first, seed: G.seed, over: !!G.over, winner: G.winner,
        players: G.np, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move (take in the offer, wall cell in tiling): [{i, move}]', move: '{index} or {move}: apply through the UI path (go)', newGame: '{players (2-4), seed?}: start a game like Begin on the setup card (you vs computer seats)' } };
    if (name === 'newGame') { if (args.players) UI.setup.np = Math.max(2, Math.min(4, args.players)); if (args.seed != null) setSeed(args.seed); beginGame(); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return validMoves().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); go(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

/* Vale of Banners game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: 'phase ' + g.phase, round: g.round, toMove: g.turn, seed: g.rs, over: !!g.over, winner: g.winner,
        players: (g.P || []).map(function (p, i) { return { seat: i, name: g.seats[i] && g.seats[i].name, vp: p.vp }; }),
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the acting seat: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (doMove: render, rival turns, save)', newGame: '{players: 2-4 (default 2), seed?}: start a quick game (startGame)' } };
    if (name === 'newGame') { startGame({ n: args.players || 2, seed: args.seed }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return VB.validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      var L = VB.validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      if (!VB.legal(G, m)) throw new Error('not a legal move');
      UI.busy = false; doMove(m); return { applied: m };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

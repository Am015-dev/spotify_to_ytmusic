/* Vinegrave game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, round: g.round, toMove: g.turn, seed: g.seed0, over: !!g.over, winner: g.winner,
        players: (g.p || []).map(function (p, i) { return { seat: i, passed: !!p.passed }; }),
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves (or answers to a pending question) of the acting seat: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (doMove: render, rival turns, save); only on a human seat', newGame: '{players: 2-4 (default 2), seed?, first?}: start a quick game vs rivals, or the first game' } };
    if (name === 'newGame') { if (args.first) { startFirst(); return { ok: true }; } startGame('vs', { np: args.players || 2, seed: args.seed }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    var rc = document.querySelector('#stagec:not([hidden]) [data-a=stagego]'); if (rc) rc.click(); if (document.querySelector('#stagec:not([hidden]) .fg')) UIACT.fggo();   // the card after a round: a player presses Start round
    if (name === 'legal') return VG.moves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      var s = VG.actor(G); if (s < 0) throw new Error('game over');
      if (G.p[s].ai) throw new Error('rival is to move; wait for it');
      var L = VG.moves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      if (!L.some(function (x) { return VG.same(x, m); })) throw new Error('not a legal move');
      UI.busy = false; doMove(m); return { applied: m };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

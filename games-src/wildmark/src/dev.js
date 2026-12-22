/* Wildmark game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, stage: g.stage, round: g.round, toMove: g.cur, seed: g.seed, over: !!g.over, winner: g.winner,
        players: (g.seats || []).map(function (s, i) { return { seat: i, name: s.name, ai: s.ai || null }; }),
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the seat to act (market take, place tile, place animal, ...): [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (act: render, rival turns, save); only on a human seat', newGame: '{players: 1-4 (default 2), seed?, turns?}: start a quick game vs gentle rivals' } };
    if (name === 'newGame') { newGame({ np: args.players || 2, seed: args.seed, turns: args.turns || 20 }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return WM.moves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      if (G.over) throw new Error('game over');
      if (UI.aiHold) { UI.aiHold(); return { applied: 'tap to go on' }; }   // a waiting rival step: this is the player's tap
      if (G.seats[G.cur].ai) throw new Error('rival is to move; wait for it');
      var L = WM.moves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      if (!L.some(function (x) { return JSON.stringify(x) === JSON.stringify(m); })) throw new Error('not a legal move');
      act(m); return { applied: m };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

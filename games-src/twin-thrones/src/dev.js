/* Twin Thrones game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var G = window.TT_TEST && TT_TEST.U && TT_TEST.U.G; if (!G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, age: G.age, toMove: G.turn, seed: G.rs, over: !!G.over, winner: G.winner, mil: G.mil,
        players: (G.players || []).map(function (p, i) { return { seat: i, coins: p.coins, cards: (p.cards || []).length, wonders: (p.wonders || []).length }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}] (draft picks, builds, discards, wonders, pending choices)', move: '{index} or {move}: apply a legal move (engine apply, then render and the AI turn)', newGame: '{players: 1 (vs CPU, default) | 2 (hot seat), seed?}: start a game' } };
    var UI = window.TT_UI;
    if (name === 'newGame') { if (!UI) throw new Error('game not ready'); UI.newGame(args.players === 2 ? 'two' : 'cpu', args.seed); return { ok: true }; }
    var G = UI && UI.U && UI.U.G; if (!G) throw new Error('no game running');
    var E = UI.E;
    if (name === 'legal') return E.validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      var L = E.validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      var ok = L.some(function (x) { return JSON.stringify(x) === JSON.stringify(m); }); if (!ok) throw new Error('not a legal move');
      E.apply(G, m); UI.U.sel = null; UI.U.seq++; UI.U.busy = false;
      (G.ev || []).forEach(function (ev) { if (ev.t === 'end') G.log.push('Game over: ' + ev.reason); });
      UI.render(); UI.after(); return { applied: m };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

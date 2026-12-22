/* Wickdeep game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { scenario: g.sc, phase: g.phase, round: g.round, seed: g.rs, players: g.np, heroes: g.nh,
        ask: g.ask ? g.ask.h : null, act: g.act ? (g.act.h || null) : null, done: g.done || null, over: !!g.done,
        figs: (g.figs || []).length, lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves for the pending question: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (doMove)' } };
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (G.done && name !== 'list') throw new Error('game over');   // won or lost: the page waits for a tap, there is no move to make
    if (name === 'legal') return E.validMoves(G).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = E.validMoves(G), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); doMove(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

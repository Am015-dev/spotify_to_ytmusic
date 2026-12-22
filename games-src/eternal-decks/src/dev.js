/* Nine Sleepers game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = window.EDUI && window.EDUI.G || null; if (!g || typeof g !== 'object') return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { turn: g.turn, cur: g.cur, over: !!g.over, seats: (g.seats || []).length,
        lastLog: (g.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path', newGame: '{players?}: start a game' } };
    var U = window.EDUI; if (!U) throw new Error('game not ready');
    if (name === 'newGame') { U.newGame(args.players); return { ok: true }; }
    if (!U.G) throw new Error('no game running');
    if (name === 'legal' && U.noAI && window.EDJ && !EDJ.mode && !q.get('scn')) return [];   // title or Journey map is open: no table in play yet
    if (U.busy || U.G.cur !== 0) { if (U.skip) U.skip(); if (name === 'legal') return []; throw new Error('not your turn'); }   // like a player's tap: moves the teammates' captions on
    var list = function () { return ED.legalMoves(U.G).map(function (m) { return { m: m, v: EDBOT.score(U.G, m) }; }).sort(function (a, b) { return b.v - a.v; }).map(function (x) { return x.m; }); };   // sensible moves first: a robot that takes index 0 plays a real game instead of losing in six turns
    if (name === 'legal') return list().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = list(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!U.act(m)) throw new Error('move refused'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

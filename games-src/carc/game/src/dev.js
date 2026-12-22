/* Rampart and Vine game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { toMove: G.cur, turn: G.turn, seed: G.seed, over: !!G.over, winText: G.winText || null, scn: G.scn ? G.scn.id : null,
        players: (G.pl || []).map(function (p, i) { return { seat: i, name: p.nm, human: !!p.human, score: p.score }; }),
        lastLog: last }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}] (place x,y,r or fig/skip)', move: '{index} or {move}: apply a legal move (performMove, then the UI refresh)', newGame: '{rivals?: 1-4, lv?: easy|normal|hard, seed?, river?, ic?, tb?}: start a game like the setup screen (beginGame)' } };
    if (name === 'newGame') { var s = UI.setup; if (args.rivals != null) s.rivals = args.rivals; if (args.lv) s.lv = args.lv; ['river', 'ic', 'tb', 'abb'].forEach(function (k) { if (args[k] != null) s[k] = !!args[k]; }); var o = setupOpts(); if (args.seed != null) o.seed = args.seed; beginGame(o); return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.over) throw new Error('no game running');
    if (name === 'legal') return validMoves().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!myTurn()) throw new Error('AI to move (wait)'); var r = performMove(m, sideToAct()); if (!r.success) throw new Error(r.error); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

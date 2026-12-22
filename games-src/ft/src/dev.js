/* Sands of Qamar game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { phase: G.phase, round: G.round, toMove: G.cur, side: (typeof sideToAct === 'function' ? sideToAct() : null), step: G.step, turn: G.turn, modal: (typeof UI !== 'undefined' && UI.modal) || null, seed: G.seed, over: !!G.over, winText: G.winText || null, scn: G.scn ? G.scn.id : null,
        players: (G.pl || []).map(function (p, i) { return { seat: i, name: p.nm, human: !!p.human, score: p.score }; }),
        lastLog: last }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}] (empty while a question G.q is open)', move: '{index} or {move}: apply a legal move through the UI path (go)', newGame: '{np?: 2-5, lv?: easy|normal|hard, seed?}: start a game like the setup screen (beginGame)' } };
    if (name === 'newGame') { var s = UI.setup; if (args.np != null) s.np = args.np; if (args.lv) s.lv = s.lv.map(function (x, i) { return i ? args.lv : x; }); if (args.seed != null) DEFSEED = args.seed; beginGame(); if (UI.modal === 'goal') { UI.modal = null; render(); schedule(); } return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.over) throw new Error('no game running');
    if (UI.modal === 'jstart') { if (name === 'legal') return []; throw new Error('wait: the stage card is open (tap Start stage)'); }   /* a player cannot act under the stage card */
    if (UI.modal === 'goal') { UI.modal = null; render(); schedule(); }
    if (name === 'legal') return validMoves().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = validMoves(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var s2 = sideToAct(); if (calmWaiting()) calmGo();   /* the tap a player gives to go on */ if (s2 < 0 || !P(s2).human) throw new Error('AI to move (wait)'); go(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

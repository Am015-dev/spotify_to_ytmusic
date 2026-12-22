/* Meadowfold game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.turn && G.turn.k || G.turn || null, active: G.cur, round: G.round, over: !!G.over, last: !!G.last, seed: G.seed == null ? null : G.seed,
        players: (G.seats || []).map(function (s, i) { return { seat: i, name: s.name, ai: s.ai, turns: s.turns }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (act)', newGame: '{np?, humans?, ai?, side?, spirits?, seed?}: start a game (newGame)' } };
    if (name === 'newGame') { newGame(args); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (UI.go) goOn();   // this hook plays as the player: it taps Continue on a rival's step too
    if (name === 'legal') return E.moves().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = E.moves(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!act(m)) throw new Error('move refused (AI turn or busy)'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

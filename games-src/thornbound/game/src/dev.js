/* Thornbound game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, step: G.step, round: G.round, toMove: G.cur, seed: G.seed, over: !!G.over, winner: G.winner,
        players: G.np, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function mine() { var s = viewSeatForQ(); return s == null ? [] : legal(s); }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal choices of the human seat now pending: [{i, move}] (move.k is its key)', move: '{index} or {move: {k}}: apply through the UI path (humanMove)', newGame: '{players (2-4), seed?, length?, faction?}: start a game vs computer seats (newGame)' } };
    if (name === 'newGame') { var o = { np: args.players, seed: args.seed, length: args.length, faction: args.faction }; newGame('me', o); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') if (holdRival(UI.card)) newsOk();   // a rival's step waits for the player's tap: the bot taps it, as a player would
    if (name === 'legal') return mine().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = mine(), m = args.move ? L.find(function (x) { return x.k === args.move.k; }) : L[args.index]; if (!m) throw new Error('no such legal move'); if (!humanMove(m.k)) throw new Error('move rejected'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

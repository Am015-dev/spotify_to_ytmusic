/* Perch & Plume game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, cur: G.cur, seed: G.seed, ask: G.q ? (G.q.k || G.q.key || true) : null,
        busy: typeof UI !== 'undefined' ? !!UI.busy : null, players: (G.pl || []).length, lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move through the UI path (apply)', newGame: '{players?: 1-4 seats (1 = you vs the automa), seed?}: start a game (startGame)' } };
    if (name === 'newGame') {
      var n = Math.max(1, Math.min(4, args.players || 1)), seats = [{ name: 'You', kind: 'human', face: 'you' }];
      if (n === 1) seats.push({ name: 'Rival Flock', kind: 'automa', lvl: 1, face: 'corvin' });
      for (var i = 1; i < n; i++) seats.push({ name: 'Rival ' + i, kind: 'ai', lvl: 1, face: FACES[i - 1] });
      startGame({ seats: seats, mode: n === 1 ? 'solo' : 'vs', seed: args.seed, first: 0 }); return { ok: true, seats: seats.length };
    }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    var s = PP.sideToAct(G);
    var lg = function () { return PP.validMoves(G, s).map(function (m) { return m.t === 'keep' && m.any ? PPAI.setup(G, s) : m; }); };   // the setup keep is a template: offer the AI's concrete pick
    if (name === 'legal') return lg().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = lg(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!apply(m, s)) throw new Error('move refused'); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

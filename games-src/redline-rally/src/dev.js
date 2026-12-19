/* Redline Rally game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, track: G.track, laps: G.laps, seed: G.rs, over: !!G.over,
        cars: (G.cars || []).map(function (c, i) { return { seat: i, pos: c.pos, gear: c.gear, hand: c.hand }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal plans of the car to plan: [{i, move:{gear, boost, n}}] (n = cards to play)', move: '{index} or {move:{gear, boost}}, optional idx:[hand indexes] (default: the first n non-heat cards): plan through the UI commit()', newGame: '{players?: human seats (default 1; the rest are 4 rivals when 1), seed?}: start a race (startGame)' } };
    if (name === 'newGame') { var n = Math.max(1, Math.min(4, args.players || 1)); startGame(Object.assign({}, UI.set, { hum: n, opp: n === 1 ? UI.set.opp : 0, seed: args.seed })); return { ok: true, humans: n }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    var s = RR.sideToAct(G);
    var qb = G.pend && ($('#boostN') || $('#slipN') || $('#discN'));   /* an open question (boost / slipstream / discard): the legal move is to answer it */
    if (qb) { if (name === 'legal') return [{ i: 0, move: { answer: 'decline' } }]; if (name === 'move') { qb.click(); return { applied: { answered: qb.id } }; } }
    if (name === 'legal') return G.phase !== 'plan' || s < 0 ? [] : RR.validMoves(G, s).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      if (G.phase !== 'plan' || s < 0 || UI.busy) throw new Error('not a planning phase (busy or resolving)');
      var L = RR.validMoves(G, s), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      var c = G.cars[s], idx = args.idx; if (!idx) { idx = []; c.hand.forEach(function (x, j) { if (x !== 'H' && idx.length < m.n) idx.push(j); }); }
      UI.seat = s; UI.gear = m.gear; UI.boost = !!m.boost; UI.sel = idx.slice(); commit();
      if (!G.cars[s].plan && G.phase === 'plan' && !UI.busy) throw new Error('plan refused: ' + ($('#msg') ? $('#msg').textContent : ''));
      return { applied: { gear: m.gear, boost: !!m.boost, idx: idx } };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

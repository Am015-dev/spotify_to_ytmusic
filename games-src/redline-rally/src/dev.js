/* Redline Rally game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G || !$('#title').hidden) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, track: G.track, laps: G.laps, seed: G.rs, over: !!G.over,
        cars: (G.cars || []).map(function (c, i) { return { seat: i, pos: c.pos, gear: c.gear, hand: c.hand }; }),
        lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  /* every distinct set of n playable cards (by value), at most 12, so card choice is part of the move */
  function cardSets(c, n) {
    var play = []; c.hand.forEach(function (x, j) { if (x !== 'H') play.push(j); });
    var seen = {}, out = [];
    combos(play, n).forEach(function (idx) { if (out.length >= 12) return; var k = idx.map(function (j) { return c.hand[j]; }).sort().join(','); if (seen[k]) return; seen[k] = 1; out.push(idx); });
    return out.length ? out : [[]];
  }
  function planMoves(s) {
    var c = G.cars[s], out = [];
    RR.validMoves(G, s).forEach(function (m) { if (m.boost) return; /* a human's boost is asked in the react step, after the reveal */ cardSets(c, m.n).forEach(function (idx) { out.push({ gear: m.gear, boost: m.boost, n: m.n, idx: idx, cards: idx.map(function (j) { return c.hand[j]; }) }); }); });
    return out;
  }
  /* react / discard questions, answered from G.pend (not from the buttons, so a copied-and-restored G still works) */
  function answers() {
    var p = G.pend, c = G.cars[p.car];
    if (G.full && p.t !== 'disc') return p.t === 'value' ? p.vals.map(function (v) { return { answer: v }; }) : p.t === 'slip' ? [{ answer: 0 }].concat(p.opts.map(function (y) { return { answer: y.n }; })) : p.t === 'back' ? [{ answer: 'back' }, { answer: 'none' }] : p.opts.filter(function (y) { return y.ok; }).map(function (y) { return { answer: y.id, arg: y.id === 'dig' ? [0] : y.j }; }).concat(p.end ? [{ answer: 'end' }] : []);
    if (p.t === 'boost') return [{ answer: 'noboost' }, { answer: 'boost' }];
    if (p.t === 'adr') return [{ answer: 'stay' }, { answer: 'further' }];
    if (p.t === 'slip') return [{ answer: 'stay' }, { answer: 'slip' }];
    var out = [{ answer: 'keep', idx: [] }], vals = {};
    c.hand.forEach(function (x, j) { if (x !== 'H' && x !== 'X') (vals[x] = vals[x] || []).push(j); });
    Object.keys(vals).sort().forEach(function (v) { out.push({ answer: 'discard', card: v, idx: vals[v] }); });
    return out;
  }
  function answer(a) {
    var p = G.pend, ev;
    if (G.full && p.t !== 'disc') { ev = p.t === 'value' ? fullValue(G, a.answer) : p.t === 'slip' ? fullSlip(G, a.answer) : p.t === 'back' ? fullBack(G, a.answer === 'back' ? p.cards : []) : fullDo(G, a.answer, a.arg); if (typeof ev === 'string') throw new Error('refused: ' + ev); if ($('#react')) { $('#react').hidden = true; $('#game').classList.remove('asks'); } }
    else if (p.t === 'boost') ev = boostChoice(G, a.answer === 'boost');
    else if (p.t === 'adr') ev = adrChoice(G, a.answer === 'further');
    else if (p.t === 'slip') ev = slipChoice(G, a.answer === 'slip');
    else { ev = discardChoice(G, p.car, a.idx || []); if (typeof ev === 'string') throw new Error('discard refused: ' + ev); }
    ghost(null); drawMat({ acts: '' });
    driveResolve(ev);   /* a new driver takes over the round; the one waiting on the buttons retires */
    return { applied: a };
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the seat to act: plans [{i, move:{gear, boost, n, idx, cards}}] or, during a react / discard question, answers [{i, move:{answer}}]', move: '{index} or {move}: plan through the UI commit(), or answer the open question', newGame: '{players?: human seats (default 1; the rest are 4 rivals when 1), seed?, pace?: step time factor for bots, 1 = as played}: start a race (startGame)' } };
    if (name === 'newGame') { if (args.pace) window.AIDELAY = args.pace; var n = Math.max(1, Math.min(4, args.players || 1)); startGame(Object.assign({}, UI.set, { hum: n, opp: n === 1 ? (args.opp || UI.set.opp) : 0, seed: args.seed })); return { ok: true, humans: n }; }
    if (typeof G === 'undefined' || !G || !$('#title').hidden) { if (name === 'legal') return []; throw new Error('no game running'); }   /* behind the title stands a grid for show, not a game */
    var s = RR.sideToAct(G), human = s != null && s >= 0 && G.cars[s] && G.cars[s].human;
    if (G.pend && G.phase === 'resolve') {
      if (!G.cars[G.pend.car].human) return name === 'legal' ? [] : (function () { throw new Error('a computer car is choosing'); })();
      var A = answers();
      if (name === 'legal') return A.map(function (m, i) { return { i: i, move: m }; });
      if (name === 'move') { var a = args.move || A[args.index]; if (!a || !a.answer) throw new Error('no such answer'); return answer(a); }
    }
    if (name === 'legal') return G.phase !== 'plan' || UI.busy || !human ? [] : planMoves(s).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') {
      if (G.phase !== 'plan' || !human || UI.busy) throw new Error('not a planning phase (busy or resolving)');
      var L = planMoves(s), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move');
      var c = G.cars[s], idx = args.idx || m.idx; if (!idx) { idx = []; c.hand.forEach(function (x, j) { if (x !== 'H' && idx.length < m.n) idx.push(j); }); }
      UI.seat = s; UI.gear = m.gear; UI.sel = idx.slice(); commit();
      if (!G.cars[s].plan && G.phase === 'plan' && !UI.busy) throw new Error('plan refused: ' + ($('#msg') ? $('#msg').textContent : ''));
      return { applied: { gear: m.gear, boost: !!m.boost, idx: idx } };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

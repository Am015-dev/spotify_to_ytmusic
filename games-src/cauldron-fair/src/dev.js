/* Cauldron Fair game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, round: g.round, seed: g.seed, over: !!g.over, winner: g.winner, evStep: g.ev ? g.ev.step : null,
        players: (g.players || []).map(function (p, i) { return { seat: i, name: p.name, st: p.st, vp: p.vp, ruby: p.ruby }; }),
        lastLog: (g.log || []).slice(-5).map(function (l) { return l.t; }) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function legal() {
    if (typeof G === 'undefined' || !G || G.phase === 'over') return [];
    var me = viewSeat(); if (me < 0) return [];
    var L = CF.moves(G, me).map(function (m, i) { return { i: i, move: m }; });
    if (!L.length && document.querySelector('#acts .hurryb:not([disabled])')) L.push({ i: 0, move: { t: 'hurry' } });   // while a rival brews the player's one action is the Speed up button
    return L;
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the human seat: [{i, move}] (CF.moves)', move: '{index} or {move}: apply through act() (the UI click path)', newGame: '{players?, seed?}: start a real game vs the computer (like the title Play button)' } };
    if (name === 'legal') return legal();
    if (name === 'move') { var L = legal(), m = args.move || (L[args.index] && L[args.index].move); if (!m) throw new Error('no such legal move'); if (m.t === 'hurry') { document.querySelector('#acts .hurryb').click(); return { applied: m }; } if (!act(m)) throw new Error('move refused'); return { applied: m }; }
    if (name === 'newGame') { if (args.seed !== undefined) UI.seed = args.seed; newGame('vs', args.players ? { np: args.players } : {}); return { ok: true }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

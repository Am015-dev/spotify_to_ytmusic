/* Nebula game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, cur: G.cur, seed: G.seed, mode: typeof UI !== 'undefined' ? UI.mode : null,
        winner: G.winner, ask: G.q ? G.q.key : null, pts: G.pts, ships: (G.ships || []).length, modelsPutBack: typeof V3 !== 'undefined' && V3.backLog || [], lastLog: (G.log || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal moves of the side to move: [{i, move}]', move: '{index} or {move}: apply a legal move (performMove, same path as clicks)', newGame: '{players?: "solo"|"hot"|"ai"}; seed is not settable: start a game like the title screen (startGame)' } };
    if (name === 'newGame') { var mode = args.players || 'solo'; startGame(mode); return { ok: true, mode: mode }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (G.winner) throw new Error('game over');
    // the game's own suggestion comes first, so a script that always takes move 0 plays like a newcomer who follows the star (move 0 used to fly off the mat in round 1)
    var legal = function () {
      // a scripted player taps the mat like a person in a hurry: each look at the moves moves one step on
      try { if (BF.wave) BF.skip(); else if (UI.hold && document.getElementById('bftap')) releaseHold(); } catch (e) { }
      var L = validMoves(sideToAct()), best = -1;
      try {
        if (G.phase === 'plan' && L.length) best = L.findIndex(function (m) { return m.ship === L[0].ship && m.m === suggestDial(ship(m.ship)); });
        else if (G.phase === 'ask' && /^(rock|deploy)$/.test(G.q.key)) best = L.findIndex(function (m) { return m.k === recOpt(G.q).o.k; });
      } catch (e) { }
      if (best > 0) L.unshift(L.splice(best, 1)[0]);
      return L;
    };
    if (name === 'legal') return legal().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = legal(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var r = performMove(m); if (!r.success) throw new Error(r.error); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

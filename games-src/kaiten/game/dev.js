/* Kaiten Kitchen game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    return { summary: { phase: G.phase, round: G.round, turn: G.turn, players: G.np, seed: G.seed, winner: G.winner,
        lastLog: G.log ? G.log.slice(-5) : [] }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  // picks are simultaneous: the seat is the viewer (or {seat}); else the first seat still to pick
  function seatOf(args) { if (args && typeof args.seat === 'number') return args.seat; var v = viewSeat(); if (v >= 0) return v; var p = KK.pending(G); return p.length ? p[0] : 0; }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'list legal picks of the viewing seat (or {seat}): [{i, move}] (move.pick = hand indexes)', move: '{index} or {move} (+ optional seat): serve a pick through the UI path (commit)', newGame: '{mode?: vs|hot|ai, np?, level?, seed?}: start a game (newGame)' } };
    if (name === 'newGame') { if (args.seed != null) UI.seed = +args.seed; var o = {}; ['np', 'level'].forEach(function (k) { if (args[k] != null) o[k] = args[k]; }); newGame(args.mode || 'vs', o); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    // same order as a player: the reveal and the count play out first (each poll is a tap that hurries them), then the score sheet's button, then a pick
    var nx = document.querySelector('#rs:not([hidden]) [data-a=rsnext]');
    if (name === 'legal' && nx) return [{ i: 0, move: { nextRound: true } }];
    if (name === 'move' && nx) { nx.click(); return { applied: { nextRound: true } }; }
    var go = document.querySelector('#stage .goon');   // the rival's move waits for a tap (ui8.js)
    if (name === 'legal' && go) return [{ i: 0, move: { goOn: true } }];
    if (name === 'move' && go) { go.click(); return { applied: { goOn: true } }; }
    if (UI.busy || UI.rsOpen) { hurry(); if (name === 'legal') return []; if (name === 'move') throw new Error('busy: the last turn is still playing'); }
    if (name === 'legal') return KK.moves(G, seatOf(args)).map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var s = seatOf(args), L = KK.moves(G, s), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (!commit(s, m)) throw new Error('move refused'); return { applied: m, seat: s }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

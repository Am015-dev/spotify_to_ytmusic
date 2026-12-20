/* Short Fuse game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { mission: G.mission, phase: G.phase, step: G.step, round: G.round, turn: G.turn, toMove: G.cur, actor: G.actor, captain: G.captain, seed: G.seed,
        over: !!G.over, players: G.np, lastLog: last }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move (or the seat asked in {seat}): [{seat, i, move}]; answers to an open question are {a:q,i}', move: '{index} or {move}: apply a legal move for a human seat through the UI path (act)', newGame: '{job?: 1-n, np?: 2-5, lv?, seed?}: start a job (startJob), briefing skipped' } };
    if (name === 'newGame') { UI.setup = UI.setup || defaultSetup(); var np = args.np || 3, seats = ['human', 'ai', 'ai', 'ai', 'ai']; startJob({ job: args.job || 1, np: np, seats: seats, lv: args.lv || 'normal', names: DEFNAMES.slice(), chars: [], captain: 0, seed: args.seed }); UI.brief = null; refresh(); return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.over) throw new Error('game over (no game running)');
    var seat = args.seat != null ? args.seat : sideToAct();
    if (UI.brief) { UI.brief = null; refresh(); }   // a bot passes the job briefing like a player tapping Go
    if (name === 'legal') return validMoves(seat).map(function (m, i) { return { seat: seat, i: i, move: m }; });
    if (name === 'move') { var L = validMoves(seat), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); var r = act(m, seat); if (!r.success) throw new Error(r.error); return { seat: seat, applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

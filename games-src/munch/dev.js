/* Doorkick Dungeon game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    var g = (typeof G !== 'undefined') ? G : null; if (!g || !g.pl) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(g)); } catch (e) { full = null; }
    return { summary: { phase: g.phase, turn: g.turn, active: g.active, seed: g.seed, mode: g.mode, winner: g.winner, combat: g.cb ? g.cb.stage : null,
        players: g.pl.map(function (p) { return { seat: p.i, name: p.nm, lvl: p.lvl, hand: (p.hand || []).length, human: !!p.human, gone: !!p.gone }; }),
        lastLog: (g.log || []).slice(0, 5).map(function (l) { return l.t; }) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function legal() {
    if (typeof G === 'undefined' || !G || !G.pl || G.winner) return [];
    if (document.querySelector('.bfgo') || PB.cur && PB.cur.w && p2Wait()) return [{ i: 0, move: { goOn: 1 }, label: 'tap to go on' }];   // the two stops that wait for a tap
    var me = viewSeat(); if (me < 0) return [];
    return myMoves(me).map(function (m, i) { return { i: i, move: m }; });
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the human seat to act now: [{i, move}] (engine validMoves)', move: '{index} or {move}: apply through uiAct (the UI path)', newGame: '{players?, seed?}: start a game like the title Start button' } };
    if (name === 'legal') return legal();
    if (name === 'move') { var L = legal(), m = args.move || (L[args.index] && L[args.index].move); if (!m) throw new Error('no such legal move'); if (m.goOn) { if (document.querySelector('.bfgo')) BF.revClose(); else p2Next(); return { applied: m }; } uiAct(m); return { applied: m }; }
    if (name === 'newGame') {
      if (args.seed !== undefined) setSeed(args.seed);
      UI.pass = null; UI.lastSeat = -1; UI.info = false; newGame(UI.mode || 'F', args.players || UI.n || DEFN); render(); return { ok: true };
    }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

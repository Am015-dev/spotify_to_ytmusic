/* Stitchwise game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var who = -1; try { who = swWho(G); } catch (e) { }
    return { summary: { toMove: who, cur: G.cur, turns: G.turns, seed: G.seed, over: !!G.over, pending: G.pend || null, lastEvents: (G.ev || []).slice(-5) }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  function legal() { // swMoves with every buy expanded to its placements (orientation, x, y)
    var out = []; if (typeof G === 'undefined' || !G || G.over) return out; var s = swWho(G);
    swMoves(G).forEach(function (m) {
      if (m.t !== 'buy') { out.push(m); return; }
      swPlacements(G.board[s], PATCHES[m.pid]).forEach(function (p) { out.push({ t: 'buy', k: m.k, pid: m.pid, o: p[0], x: p[1], y: p[2] }); });
    });
    return out.map(function (m, i) { return { i: i, move: m }; });
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'legal moves of the side to move: [{i, move}] (buys expanded to placements)', move: '{index} or {move}: apply through the UI path (act)', newGame: '{players: 2 for hot seat, seed?, level: easy|normal|hard}: start a game' } };
    if (name === 'newGame') { if (args.level) UI.lvl = args.level; newGame(args.players === 2 ? 'hot' : 'vs', { seed: args.seed, lvl: UI.lvl }); return { ok: true }; }
    if (typeof G === 'undefined' || !G) throw new Error('no game running');
    if (name === 'legal') return legal();
    if (name === 'move') { var L = legal(), m = args.move || (L[args.index] && L[args.index].move); if (!m) throw new Error('no such legal move'); act(m); return { applied: m }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

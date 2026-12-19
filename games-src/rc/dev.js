/* Shipwreck Isle game state for the dev bug notes (shell/gx-devreport.js). Dev builds only (?dev=1); returns at once otherwise. */
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  window.GXDEV_GAME = function () {
    if (typeof G === 'undefined' || !G) return { summary: { screen: 'no game (title or menu)' } };
    var full; try { full = JSON.parse(JSON.stringify(G)); } catch (e) { full = null; }
    var last = G.log ? G.log.slice(-5) : [];
    return { summary: { phase: G.phase, round: G.round, rounds: G.rounds, first: G.first, seed: G.seed, over: !!G.over, scen: G.scen || null, placed: (function () { try { return Array.from(placedIds()).sort(); } catch (e) { return null; } })(), pending: G.q ? (G.q.kind || G.q.k || true) : null,
        lastLog: last }, G: full };
  };
})();
(function () {
  var q = new URLSearchParams(location.search);
  if (q.get('dev') !== '1' && !/-devreport$/.test(q.get('scn') || '')) return;
  // planning game: a legal move = one free pawn placed on one job (the rows the UI glows for that pawn)
  function rows() {
    var placed = placedIds(), out = [];
    wizPawns().filter(function (p) { return !placed.has(p.id); }).forEach(function (p) {
      BF.legal(p).forEach(function (id) { PHO.tileRows(id).filter(function (r) { return !r.why && !placeWhy(p.id, r.type, r.tgt, r.alt); }).forEach(function (r) { out.push({ pawn: p.id, tile: id, type: r.type, tgt: r.tgt, alt: r.alt || 0, title: r.title }); }); });
    });
    return out;
  }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'while planning: place-a-pawn moves [{i, move:{pawn, tile, type, tgt, alt, title}}]', move: '{index} or {move}: place that pawn on that job (place(), then refresh)', suggest: 'plan it for me (suggestPlan)', press: 'press the main button (Start day / Continue) if shown', newGame: '{scen?, diff?}: start a game from the current setup (beginGame)' } };
    if (name === 'newGame') { if (args.scen) UI.setup.scen = args.scen; if (args.diff) UI.setup.diff = args.diff; if (args.seed != null) DEFSEED = args.seed; beginGame(); return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.over) throw new Error('no game running');
    // when no pawn can be placed but the game waits on its main button (Go, Next day...), that tap is the legal move
    var goBtn = function () { return [].slice.call(document.querySelectorAll('#bf .btn.go, #story .sctl .btn.go')).filter(function (b) { return b.getClientRects().length && !b.disabled; })[0] || null; };
    var legal = function () { var L = planOpen() ? rows() : []; if (!L.length && goBtn()) L = [{ press: goBtn().textContent.trim() }]; return L; };
    if (name === 'legal') return legal().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = legal(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (m.press) { var g = goBtn(); if (!g) throw new Error('no main button shown'); g.click(); return { pressed: m.press }; } if (!planOpen()) throw new Error('not planning now'); var e = place(m.pawn, m.type, m.tgt, m.alt); if (e) throw new Error(e); refresh(); return { applied: m }; }
    if (name === 'suggest') { var t = suggestPlan(); refresh(); return { plan: t }; }
    if (name === 'press') { var b = document.querySelector('#bf .btn.go, #story .sctl .btn.go'); if (!b) throw new Error('no main button shown'); b.click(); return { pressed: b.textContent.trim() }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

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
  // planning game: a legal move = one free pawn placed on one job (the places the table lights up for that pawn)
  function rows() {
    var placed = placedIds(), out = [], ids = campIds().filter(function (i) { return i !== 'work' && i !== 'pile' && i !== 'goal'; });
    if (!G.lesson || G.lesson > 2) workIds().forEach(function (k) { ids.push('b_' + k); }); if (G.kept.m_tmap) ids.push('tmap');
    MAP.forEach(function (m) { if (!tileAt(m.id)) ids.push('x' + m.id); else { srcs(m.id).forEach(function (s) { ids.push('g' + m.id + '_' + s.i); }); if (G.scen === 'hexed') ids.push('c' + m.id); if (G.sc.temple === m.id) ids.push('s_temple'); } });
    allPawns().filter(function (p) { return !placed.has(p.id) && mine(p); }).forEach(function (p) { ids.forEach(function (id) { var j = jobOf(id); if (j && !placeWhy(p.id, j.type, j.tgt, j.alt)) out.push({ pawn: p.id, tile: id, type: j.type, tgt: j.tgt, alt: j.alt || 0, title: jobName(j.type, j.tgt) }); }); });
    return out;
  }
  // the move itself is synchronous; the screen redraw is queued (one per tick), so a bot trying moves on a copy of G pays no redraw
  var rdT = 0; function redraw() { if (!rdT) rdT = setTimeout(function () { rdT = 0; refresh(); }, 0); }
  // the other planning decisions a player makes with a tap: wood onto the signal pile, a skill, an item, a discovery token
  function boosts() { var o = [], n, k;
    if (G.scen === 'marooned' && !pileWhy(1)) { var room = SCEN.marooned.pileRoom(), free = G.res.wood - committed().wood; for (n = 1; n <= Math.min(room, free); n++) o.push({ pile: n, title: 'Signal pile +' + n }); }
    living().filter(function (c) { return c.human && !c.npc; }).forEach(function (c) { CHARS[c.k].skills.forEach(function (s) { if (!skillWhy(c.i, s.k)) o.push({ skill: s.k, who: c.i, title: c.nm + ': ' + s.n }); }); });
    G.items.forEach(function (it) { if (!itemWhy(it.k)) o.push({ item: it.k, title: 'Use ' + ITEMS[it.k].n }); });
    for (k = 0; k < G.own.length; k++) if (!discWhy(k)) o.push({ disc: k, title: 'Token ' + (DISCS[G.own[k].k] || {}).n });
    return o; }
  function boost(m) { var e = m.pile ? pileAdd(m.pile) : m.skill ? useSkill(m.who, m.skill) : m.item ? useItem(m.item) : discUse(m.disc); if (e) throw new Error(e); return { boosted: m.title }; }
  window.GXDEV_ACT = function (name, args) {
    args = args || {};
    if (name === 'list') return { actions: { legal: 'while planning: place-a-pawn moves [{i, move:{pawn, tile, type, tgt, alt, title}}]', move: '{index} or {move}: place that pawn on that job (place(), then refresh)', suggest: 'plan it for me (suggestPlan)', press: 'play the story on to the next decision (Start day / Continue / Next day)', newGame: '{scen?, diff?}: start a game from the current setup (beginGame)' } };
    if (name === 'newGame') { if (args.scen) UI.setup.scen = args.scen; if (args.diff) UI.setup.diff = args.diff; if (args.seed != null) DEFSEED = args.seed; beginGame(); return { ok: true }; }
    if (typeof G === 'undefined' || !G || G.over) throw new Error('no game running');
    // when no pawn can be placed but the game waits on its main button (Go, Next day...), that tap is the legal move
    var goBtn = function () { return [].slice.call(document.querySelectorAll('#say .b1, #modal .b1')).filter(function (b) { return b.getClientRects().length && !b.disabled; })[0] || null; };
    // a decision is a pawn placement while planning, or an answer to a question put to your castaway; "Continue" is not a decision (see press)
    var legal = function () { if (G.q && humanQ() && G.q.opts && G.q.opts.length) return G.q.opts.map(function (o, i) { return { answer: i, label: String(o.l || o.t || o.label || i).slice(0, 40) }; }); if (!planOpen()) return []; var L = rows().concat(boosts()); if (!L.length && !planProblems().length) L = [{ start: 1, title: 'Start the day' }]; return L; };
    if (name === 'legal') return legal().map(function (m, i) { return { i: i, move: m }; });
    if (name === 'move') { var L = legal(), m = args.move || L[args.index]; if (!m) throw new Error('no such legal move'); if (m.answer != null) { var q = G.q; if (!q || !q.opts[m.answer]) throw new Error('no such answer'); G.q = null; pickOpt(q.opts[m.answer]); run(); redraw(); return { answered: m.answer }; } if (!planOpen()) throw new Error('not planning now'); if (m.start) return GXDEV_ACT('press'); if (!m.pawn) { var r = boost(m); redraw(); return r; } var e = place(m.pawn, m.type, m.tgt, m.alt); if (e) throw new Error(e); redraw(); return { applied: m }; }
    if (name === 'suggest') { var t = suggestPlan(); refresh(); return { plan: t }; }
    // press: end the scenes that play (or stop at your question), then start the day as planned
    if (name === 'press') { ANIM = 0; // a bot presses on: nothing walks or waits from here
      if (UI.modal === 'intro') { UI.modal = null; renderModal(); } if (T.next) { T.next(); return { pressed: 1 }; } if (T.wake) { T.skip = true; T.wake(); return { pressed: 1 }; }
      if (G.q || legal().some(function (x) { return !x.start; })) return { pressed: 0 }; if (planOpen()) { var pb = planProblems(); if (pb.length) throw new Error(pb[0]); var r2 = act({ t: 'start' }); if (r2) throw new Error(r2); return { pressed: 1 }; }
      var gb = goBtn(); if (!gb) throw new Error('no main button shown'); gb.click(); return { pressed: 1 }; }
    throw new Error('unknown action ' + name + ' (try list)');
  };
})();

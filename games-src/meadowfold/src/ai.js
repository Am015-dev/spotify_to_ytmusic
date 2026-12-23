// Meadowfold computer players. AI.plan() simulates the whole turn on a copy of G and returns the move list the UI plays out step by step.
// Evaluator = real score now + a little for half-built landscapes + for animal homes one token away. Easy adds noise and skips ideas.
var AI = (function () {
  var STR = 0;   // Easy only: 0 = sloppy, 1 = careful. Easy keeps the game close: careful when behind the best human, sloppy when ahead.
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // a copy for trying placements: only the seat to move, the turn and the pockets change, the rest is shared
  function lite(g) { var c = Object.assign({}, g); c.seats = g.seats.map(function (s, i) { if (i !== g.cur) return s; var b = {}; for (var k in s.board) b[k] = s.board[k].slice(); return Object.assign({}, s, { board: b, cubes: Object.assign({}, s.cubes), cards: s.cards.map(function (x) { return { id: x.id, left: x.left }; }), done: s.done.slice(), spirit: s.spirit && Object.assign({}, s.spirit) }, s.ref ? { ref: s.ref.map(function (r) { return Object.assign({}, r, { cubes: r.cubes.slice() }); }) } : null, s.echo ? { echo: Object.assign({}, s.echo) } : null); }); c.turn = Object.assign({}, g.turn, { hand: g.turn.hand.slice(), placed: g.turn.placed.slice() }); c.central = g.central.map(function (p) { return p.slice(); }); c.log = []; return c; }
  function near(s, id) {   // pattern placements missing exactly one hex that is empty: a home one token away
    var pat = E.card(id).pat, W = E.ways(G.side, id), L = E.labels(s), n = 0;
    for (var w = 0; w < W.length; w++) {
      var ks = W[w].ks, miss = 0;
      for (var i = 0; i < pat.length; i++) if (L[ks[i]] !== pat[i].n) { if (miss === 2 || s.cubes[ks[i]] || !grows(s.board[ks[i]] || [], pat[i].n)) break; miss++; }
      if (i === pat.length && miss && !s.cubes[W[w].tgt]) n += miss === 1 ? 1 : .35;
    }
    return n;
  }
  function grows(st, n) {   // can this stack still become n?
    var h = st.length;
    if (!h) return true;
    if (n.indexOf('mount') === 0) return st.every(function (x) { return x === 'mount'; }) && h < +n[5];
    if (n.indexOf('tree') === 0) return st.every(function (x) { return x === 'trunk'; }) && h < +n[4];
    if (n === 'build') return h === 1 && /mount|trunk|build/.test(st[0]);
    return false;
  }
  function evalSeat(s, lvl) {
    var sc = E.score(s), v = sc.total, C = E.cells(G.side), rem = Math.min(1, E.empties(s) / 12), D = G.side === 'D', city = G.side === 'C';   // potential fades as the board fills
    var W = function (k) { var x = s.board[k]; return x && x.length ? x[x.length - 1] : null; };
    C.list.forEach(function (k) {
      var st = s.board[k] || [], h = st.length, t = st[h - 1];
      if (!h || s.cubes[k] || (s.echo && s.echo[k]) || (s.ref && E.refAt(s, k))) return;
      if (D && (t === 'trunk' || t === 'leaf' || t === 'field') && E.dry(s, k)) { v += (t === 'trunk' ? 1.3 * h : t === 'leaf' ? .8 * h : .8) * rem; return; }   // worth something once water comes
      if (t === 'trunk') v += (h === 1 ? 2.6 : 5.2) * rem;
      if (t === 'mount' && h < 3) { var adj = E.nb(G.side, k).some(function (y) { return W(y) === 'mount'; }); v += (adj ? 1.6 * h : .9) * rem; }
      if (t === 'build' && h === 1) v -= 1.5;
      if (t === 'field' && !E.nb(G.side, k).some(function (y) { return W(y) === 'field'; })) v += 2.2 * rem;
      if (h === 2 && t === 'build') { var cols = {}, free = 0; E.nb(G.side, k).forEach(function (y) { var w = W(y); if (w) cols[w] = 1; else free++; }); var nc = city ? 4 : 3; if (Object.keys(cols).length < nc && Object.keys(cols).length + free >= nc) v += (city ? 3.5 : 2.5) * rem; }
    });
    s.cards.forEach(function (c) { if (E.card(c.id).echo) { v += Math.min(3, near(s, c.id)) * 1.2 * (.4 + .6 * rem); return; } var p = E.card(c.id).pts, nxt = p[p.length - c.left] - (E.cardPts(c)); v += Math.min(3, near(s, c.id)) * nxt * .35 * (.4 + .6 * rem); });
    if (s.spirit && !s.spirit.placed) v += Math.min(2, near(s, s.spirit.id)) * 3;
    if (s.ref) s.ref.forEach(function (r) { v += r.done ? RH.b[4] + RH.o * rem * E.nb(G.side, r.k).filter(function (y) { return !W(y); }).length : refHope(s, r.id, r.k) * (r.k ? Math.min(1, E.empties(s) / 5) : rem); });
    if (s.style) for (var q in s.style) v += s.style[q] * (sc[q] || 0);   // a boss with a taste
    if (s.aim && AI.aim) v += AI.aim(s, sc);   // a journey goal pulls the hint (and the test player) toward it
    return v;
  }
  var RH = { t: 3, o: 1.2, w: [.2, .4, .6, .8], b: [0, 1, 2.5, 4.5, 7] };   // measured: 40 games against a computer without refuges = 50 %
  // what an unfinished refuge is worth on the way: tokens already lying right, and neighbours of its colours
  function refHope(s, id, at) {
    var t = E.tile(id), best = 0;
    (at ? [at] : E.cells(G.side).list).forEach(function (k) {
      var st = s.board[k] || [], h = st.length; if (!at && (s.cubes[k] || h > 3 || E.refAt(s, k) || !st.every(function (c, i) { return c === t.st[i]; }))) return;
      var near = 0, open = 0; E.nb(G.side, k).forEach(function (y) { var b = s.board[y] || [], w = b[b.length - 1]; if (!w) open++; else if (t.cols.indexOf(w) > -1) near++; });
      best = Math.max(best, (3 * near + RH.o * open) * RH.w[h] + RH.b[h]);
    });
    return best;
  }
  function cubesGreedy(out) {
    for (var guard = 0; guard < 20; guard++) {
      var ms = E.cubeMoves();
      if (!ms.length) return;
      var pick = ms[0]; if (G.ex && G.ex.echo) { var bs = -1, me = E.seat(); ms.forEach(function (m) { var ec = m.ci !== 'S' && E.card(me.cards[m.ci].id).echo, sc = (ec ? me.cubes[m.k] : me.echo[m.k]) ? 2 : ec ? 0 : 1; if (sc > bs) { bs = sc; pick = m; } }); }   // share a hex where possible
      E.apply(pick); out.push(pick);
    }
  }
  function cardValue(s, id, lvl) {
    if (E.card(id).echo && (AI.off || {}).echo) return -1;
    var c = E.card(id), p = c.pts, top = c.echo ? 3.2 : p[p.length - 1] / p.length;
    var tmp = { board: s.board, cubes: s.cubes };
    var now = Object.keys(E.cubeSpots(tmp, id)).length, nr = near(tmp, id);
    return top * (1 + now * .8 + Math.min(4, nr) * .25) + (lvl === 'easy' ? Math.random() * 8 * (1 - STR) : 0);
  }
  function plan(lvl) {
    lvl = lvl || 'normal';
    var saved = G; G = clone(saved);
    var out = [], s = E.seat();
    STR = 0;
    if (lvl === 'easy' && typeof s.skill === 'number') STR = s.skill;   // journey rivals: a fixed strength
    else if (lvl === 'easy') { var hs = G.seats.filter(function (x) { return !x.ai; }); if (hs.length) { var hb = Math.max.apply(null, hs.map(function (x) { return E.score(x).total; })), a = E.score(s).total - hb; STR = Math.max(0, Math.min(1, EASY.mid - a / EASY.span)); } if (STR >= EASY.up) { G = saved; return plan('hard'); } }
    try {
      if (s.offer) { var bi = 0, bv = -1; s.offer.forEach(function (id, i) { var v = Math.random() * (lvl === 'easy' ? 10 : 1) + (/fields|tree|mount|friends/.test(E.card(id).sc) ? 2 : 0); if (v > bv) { bv = v; bi = i; } }); var m0 = { t: 'spirit', i: bi }; E.apply(m0); out.push(m0); s = E.seat(); }
      cubesGreedy(out);
      // take a card first so the tokens can build toward it
      if (E.active(s) < 4 && G.row.length && (lvl !== 'easy' || Math.random() < .7 + .3 * STR)) {
        var best = -1, bvv = -1; G.row.forEach(function (id, i) { var v = cardValue(s, id, lvl); if (v > bvv) { bvv = v; best = i; } });
        if (best >= 0 && (lvl !== 'easy' || E.active(s) < 3 || bvv > 9)) { var mc = { t: 'card', i: best }; E.apply(mc); out.push(mc); cubesGreedy(out); }
      }
      if (G.refuge && !(AI.off || {}).refuge && E.active(s) < 4 && E.empties(s) > 6 && (lvl !== 'easy' || Math.random() < .5)) {   // a refuge while there is still room to build it
        var ms = E.moves().filter(function (m) { return m.t === 'refuge'; }), bv2 = E.active(s) < (s.cards.length > 2 ? 4 : 3) ? RH.t : 6.5,   // the last free place only for a stack that is half there
           bm2 = null;
        if (!s.ref.some(function (r) { return !r.done; })) ms.forEach(function (m) { var v = refHope(s, E.refTiles()[m.i], null); if (v > bv2) { bv2 = v; bm2 = m; } });
        if (bm2) { E.apply(bm2); out.push(bm2); }
      }
      // try every pocket; place its three tokens greedily (hard: also keeps the second-best line for each first token)
      var base = clone(G), opts = [];
      function greedy(n, seq) {   // place the rest of the hand greedily; returns final value
        for (; n < 3; n++) {
          var ps = E.moves().filter(function (m) { return m.t === 'place'; }); if (!ps.length) break;
          var sc = ranked(ps), bm = sc[0][1];
          if (lvl === 'easy') bm = sc[Math.min(sc.length - 1, Math.floor(Math.random() * (1 + Math.round((1 - STR) * 3))))][1];
          E.apply(bm); seq.push(bm); cubesGreedy(seq);
        }
        return evalSeat(E.seat(), lvl);
      }
      function ranked(ps) { var cur = lite(G), sc = []; ps.forEach(function (m) { G = lite(cur); E.apply(m); cubesGreedy([]); sc.push([evalSeat(E.seat(), lvl), m]); }); G = cur; sc.sort(function (x, y) { return y[0] - x[0]; }); return sc; }
      base.central.forEach(function (sp, i) {
        if (!sp.length) return;
        G = lite(base); var mt = { t: 'take', i: i }; E.apply(mt);
        if (lvl === 'hard') {   // look at the 4 best first placements, finish each greedily
          var afterTake = lite(G), firsts = ranked(E.moves().filter(function (m) { return m.t === 'place'; })).slice(0, s.look || 4);
          firsts.forEach(function (f) { G = lite(afterTake); var seq = [mt]; E.apply(f[1]); seq.push(f[1]); cubesGreedy(seq); opts.push({ v: greedy(1, seq), seq: seq }); });
          return;
        }
        var seq = [mt]; var v = greedy(0, seq);
        opts.push({ v: v + (lvl === 'easy' ? Math.random() * 6 * (1 - STR) : 0), seq: seq });
      });
      opts.sort(function (a, b) { return b.v - a.v; });
      if (lvl === 'easy' && opts.length > 1) { var dr = (1 - STR) * EASY.drop * (opts.length - 1), pick = Math.min(opts.length - 1, typeof s.skill === 'number' ? Math.floor(dr + Math.random()) : Math.round(dr)); opts = [opts[pick]]; }   // journey rivals: no jumps between two strengths
      G = base; if (opts[0]) opts[0].seq.forEach(function (m) { if (E.legal(m)) { E.apply(m); out.push(m); } });
      cubesGreedy(out);
      if (G.solo && !G.turn.tookCard && !G.turn.swapped && G.deck.length) { var worst = -1, wv = 1e9; G.row.forEach(function (id, i) { var v = cardValue(E.seat(), id, lvl); if (v < wv) { wv = v; worst = i; } }); if (wv < 6) out.push({ t: 'swap', i: worst }); }
      out.push({ t: 'end' });
    } finally { G = saved; }
    return out;
  }
  var EASY = { mid: .7, span: 16, drop: .5, up: .9 };
  return { RH: RH, EASY: EASY, plan: plan, evalSeat: evalSeat, near: near };
})();

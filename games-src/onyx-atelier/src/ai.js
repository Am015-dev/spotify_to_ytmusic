// Onyx Atelier computer rival: easy = loose greedy with noise, normal = greedy plan + blocks a winning rival, hard = plan + rival's best reply. (FLAG: none)
var OAI = (function () {
  var E = (typeof OE !== 'undefined') ? OE : require('./engine.js');
  var COLS = E.COLS;
  function worth(c) { return c.pts * 1.25 + c.cr * 1.4 + c.n * 1.6 + (c.ab === 'again' ? 2.2 : c.ab ? 1.1 : 0) + (c.b === 'x' ? 0.6 : 0); }
  // The Glassworks: what a workshop card is worth to its owner, and an open question to the player who answers it
  var WORK = { dye: 2.8, mix: 3, deep: 2, milk: 2, court: 3.6, night: 2.4, hook: 2.4, spy: 3, crate: 0.8, seal: 2.2, tiara: 1.2, 'case': 1.4, lens: 0.8 };
  function left(G) { var m = 0; G.pl.forEach(function (P) { var W = E.goals(P, G); m = Math.max(m, E.points(P) / W.pts, E.crowns(P) / W.crowns, E.bestColour(P).v / W.colour); }); return 1 - 0.8 * m; }   // a workshop card pays back over the turns that are left
  var OPEN = { tok: 0.7, steal: 1, royal: 4, keep: 1.2, gift: 3.5, many: 2, bag: 1.4, peek: 1.8, fav2: 0.6 };
  function side(G, p) {
    var P = G.pl[p], b = E.bonuses(P), pts = E.points(P), cr = E.crowns(P), bc = E.bestColour(P).v, v = 0, W = E.goals(P, G);
    if (E.winOf(P, G)) return 1000;
    // a target of 99 is no way to win: points and colour points are then worth little
    v += pts * 2.4 * (W.pts >= 99 ? 0.15 : 1) + cr * 1.6 + bc * 1.4 * (W.colour >= 99 ? 0.15 : 1) + Math.max(pts / W.pts, cr / W.crowns, bc / W.colour) * 18;
    if (cr >= 2 && P.roy.length < 1 && G.royals.length) v += 1.5;
    COLS.forEach(function (c) { v += Math.min(b[c], 4) * 1.5 + Math.max(0, b[c] - 4) * 0.5; });
    v += (P.t.w + P.t.u + P.t.g + P.t.r + P.t.k) * 0.55 + P.t.p * 0.95 + P.t.o * 1.0 + P.fav * 0.9;
    var lf = G.x2 ? left(G) : 0;
    if (G.x2) { v += P.t.v * (P.shop.length ? 1 : 0.75); P.shop.forEach(function (s) { v += WORK[E.SHOP[s].k] * lf; }); }
    // what I am close to buying
    var opts = [], help = null, g = G.x2 ? P.t.v : 0;
    if (g && P.shop.length) help = function (c, short) {   // roughly what my discounts take off what is missing (E.bestUse is exact, but too slow here)
      var cut = 0; P.shop.forEach(function (s) { var S = E.SHOP[s], miss = function (k) { return Math.max(0, (c[k] || 0) - (b[k] || 0) - P.t[k]); }; cut += S.k === 'dye' ? Math.min(2 * g, miss(S.a)) : S.k === 'milk' ? Math.min(1, miss('p')) : S.k === 'mix' ? 1 : S.k === 'deep' && g > 1 ? 2 : 0; });
      return Math.max(0, short - Math.min(cut, 2 * g)); };
    G.pyr.forEach(function (row) { row.forEach(function (id) { if (id !== null) opts.push(id); }); });
    P.res.forEach(function (id) { opts.push(id); opts.push(id); });
    var near = opts.map(function (id) { var pr = E.price(P, id, b); if (pr.why) return 0; return worth(E.card(id)) / (1 + (help && pr.short ? help(E.card(id).c, pr.short) : pr.short) * 0.9); }).concat(G.x2 ? G.shop.map(function (s) { return s === null ? 0 : WORK[E.SHOP[s].k] * lf / (1 + E.price(P, s, b, null, true).short * 0.9); }) : []).sort(function (a, c) { return c - a; });
    v += (near[0] || 0) * 0.6 + (near[1] || 0) * 0.3;
    v += P.res.length * 0.3;
    var S = G.sty && G.sty[p];   // story rivals only: a play style as extra weights (quick game has no G.sty)
    if (S) v += (S.tok || 0) * E.tokens(P) + (S.res || 0) * P.res.length + (S.cr || 0) * cr + (S.pts || 0) * pts + (S.fav || 0) * P.fav + (S.roy || 0) * P.roy.length + (S.col || 0) * bc;
    return v;
  }
  function evalFor(G, p) {
    if (G.over) return G.over.winner === p ? 5000 : -5000;
    var v = side(G, p) - side(G, 1 - p) * 0.92;
    if (G.x2) { if (G.pend) v += (G.turn === p ? 1 : -1) * (OPEN[G.pend.h] || 0); if (G.again || G.turn === p && !G.pend && !G.acted) v += (G.turn === p ? 1 : -1) * 2.8; }   // another turn is worth a lot
    return v;
  }
  // answer any pending question greedily for player p
  function settle(G, p) {
    var guard = 0;
    while (G.pend && !G.over && G.turn === p && guard++ < 20) {
      var vs = E.validMoves(G), best = null, bv = -1e9;
      vs.forEach(function (m) { var H = E.clone(G), q = G.pend.h; E.performMove(H, m, true); if (G.x2 && (q === 'end' || q === 'royal') && H.pend) settle(H, p); var x = evalFor(H, p); if (x > bv) { bv = x; best = m; } });
      E.performMove(G, best, true);
    }
    return G;
  }
  // nobody knows what the bag brings: a refill is weighed on a guessed mix, never on the real one
  function guess(G) { var H = E.clone(G); H.seed ^= 0x5bd1e995; return H; }
  function after(G, seq, p) { var H = seq[0].t === 'refill' ? guess(G) : E.clone(G); for (var i = 0; i < seq.length; i++) { E.performMove(H, seq[i], true); } settle(H, p); return H; }
  function uniq(G, l) { var o = {}; return G.x2 ? l.filter(function (m) { var k = G.board[m.cell]; return o[k] ? false : (o[k] = true); }) : l; }   // one board space for each kind of token
  function buys(m) { return m.t === 'buy' || m.t === 'shop'; }
  // every plan: [optional privilege] [optional refill] + one mandatory action
  function plans(G) {
    var p = G.turn, out = [], vs = E.validMoves(G);
    if (G.pend) return (vs[0].t === 'many' || G.pend.any ? uniq(G, vs) : vs).map(function (m) { return [m]; });
    var man = vs.filter(function (m) { return m.t !== 'fav' && m.t !== 'refill'; });
    man.forEach(function (m) { out.push([m]); });
    var favs = vs.filter(function (m) { return m.t === 'fav'; });
    var ref = vs.some(function (m) { return m.t === 'refill'; });
    // a privilege first: only plans that then buy (keeps the search small)
    uniq(G, favs).forEach(function (f) {
      var H = E.clone(G); E.performMove(H, f, true);
      if (H.pend) uniq(H, E.validMoves(H).filter(function (m) { return m.t === 'fav2'; })).forEach(function (s) { var K = E.clone(H); E.performMove(K, s, true); E.validMoves(K).forEach(function (m) { if (buys(m)) out.push([f, s, m]); }); });   // the Double seal
      else E.validMoves(H).forEach(function (m) { if (buys(m)) out.push([f, m]); });
    });
    if (ref || !man.length) { var H = guess(G); E.performMove(H, { t: 'refill' }, true); E.validMoves(H).forEach(function (m) { if (m.t !== 'fav') out.push([{ t: 'refill' }, m]); }); }
    return out;
  }
  function score(G, seq, p, lvl) {
    var H = after(G, seq, p), v = evalFor(H, p);
    if (H.over) return v;
    if (lvl >= 1 && H.turn !== p) {   // does this hand the rival a win?
      var R = H.turn, threat = -1e9, mv = E.mandatory(H), cnt = 0;
      for (var i = 0; i < mv.length; i++) {
        var m = mv[i]; if (lvl === 1 && !buys(m)) continue;
        if (lvl === 2 && m.t === 'take' && m.cells.length < 2 && ++cnt > 8) continue;
        var K = after(H, [m], R); var x = K.over && K.over.winner === R ? 5000 : evalFor(K, R);
        if (x > threat) threat = x;
      }
      if (lvl === 1) { if (threat >= 5000) v -= 3000; }
      else if (threat > -1e9) v = v * 0.15 - threat * 0.85;
    }
    return v;
  }
  // a journey rival: skill 0..1. Up to 0.9 he plays one of his best 8 plans at random with chance 1 - skill/0.9, else the best; from 0.5 on the best is one
  // that does not hand over the win (= normal); above 0.9 he also weighs my best answer (= hard)
  function rival(G, ps, p, skill) {
    var L = ps.map(function (s) { return { s: s, v: score(G, s, p, 0) }; }).sort(function (a, b) { return b.v - a.v; }), i;
    if (G.n > 100) { var buy = L.filter(function (o) { return o.s.some(function (m) { return m.t === 'buy'; }); }); return (buy[0] || L[Math.floor(E.rnd(G) * Math.min(L.length, 8))]).s; }   // see pick
    if (skill <= 0.9 && E.rnd(G) < 1 - skill / 0.9) return L[Math.floor(E.rnd(G) * Math.min(L.length, 8))].s;
    if (skill < 0.5 || L[0].v >= 4000) return L[0].s;
    if (skill > 0.9) { var T = L.slice(0, 10); T.forEach(function (o) { o.v = score(G, o.s, p, 2); }); return T.sort(function (a, b) { return b.v - a.v; })[0].s; }
    for (i = 0; i < L.length; i++) if (score(G, L[i].s, p, 1) > L[i].v - 1) return L[i].s;   // the first plan without a threat
    return L[0].s;
  }
  // The Glassworks: he thinks on a table where everything hidden is dealt anew, so he never knows the bag or the decks
  function hidden(G) { var r = E.rnd(G), H = E.clone(G); H.seed = Math.floor(r * 1e9); H.decks.concat([H.bag, H.shopDeck, H.royDeck]).forEach(function (a) { E.shuffle(H, a); }); return H; }
  function pick(G, level) { var s = choose(G.x2 ? hidden(G) : G, level); return s.length > 1 && s[0].t === 'refill' ? s.slice(0, 1) : s; }   // after a refill he looks at the new tray and thinks again
  function choose(G, level) {
    var skill = typeof level === 'number' ? level : null;
    var p = G.turn, lvl = skill !== null ? 0 : level === 'easy' ? 0 : level === 'hard' ? 2 : 1, ps = plans(G);
    if (!ps.length) return [];
    if (skill !== null) return rival(G, ps, p, skill);
    var scored = ps.map(function (s) { return { s: s, v: score(G, s, p, lvl === 2 ? 1 : lvl) }; });
    scored.sort(function (a, b) { return b.v - a.v; });
    if (lvl === 2) {   // deeper look at the best few
      var top = scored.slice(0, 10); top.forEach(function (o) { o.v = score(G, o.s, p, 2); }); top.sort(function (a, b) { return b.v - a.v; }); scored = top;
    }
    if (G.n > 100) {   // two hoarders can take and return the same gems for ever (seen once in 500 games): buy what I can, else vary
      var buy = scored.filter(function (o) { return o.s.some(buys); });
      return (buy[0] || scored[Math.floor(E.rnd(G) * Math.min(scored.length, 8))]).s;
    }
    if (lvl === 0) {   // easy: often settles for a decent but not best plan
      var n = Math.min(scored.length, 8), r = E.rnd(G);
      var k = r < 0.4 ? 0 : Math.floor(E.rnd(G) * n);
      if (scored[0].v >= 4000) k = E.rnd(G) < 0.5 ? 0 : k;
      return scored[k].s;
    }
    return scored[0].s;
  }
  // a hint for the human: the best plan at normal strength
  function hint(G) { return pick(E.clone(G), 'normal'); }
  // the hint in plain words for the side to act; names the exact gems, jewel and board space the move m uses
  function an(n) { return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; }
  var NAME = { w: 'Diamond', u: 'Sapphire', g: 'Emerald', r: 'Ruby', k: 'Onyx', v: 'Glass', p: 'Pearl', o: 'Gold' }, TIER = ['Ring', 'Brooch', 'Tiara'];
  var PAT = ['the 2-point patron with Encore', 'the 3-point patron', 'the 2-point patron with Favour', 'the 2-point patron with Pinch'];
  function at(s) { return 'row ' + (Math.floor(s / 5) + 1) + ', column ' + (s % 5 + 1); }
  function jewel(id) { var c = E.card(id); return 'the ' + TIER[c.lvl - 1] + ' (' + (c.b === 'x' ? 'matches a colour' : c.b ? NAME[c.b] : 'no colour') + (c.pts ? ', ' + c.pts + (c.pts > 1 ? ' points' : ' point') : '') + ')'; }
  function hintText(G, m, short) {   // short: no board positions or tap instructions (one-line status bar)
    var t = hintFull(G, m); return short ? t.replace(/ \(row \d, column \d\)| at row \d, column \d/g, '').replace(/: tap .*$/, '.') : t;
  }
  function hintFull(G, m) {
    if (!m) return 'Make any move.';
    var P = G.pl[G.turn];
    if (m.t === 'take') return 'Take ' + m.cells.map(function (s) { return NAME[G.board[s]] + ' (' + at(s) + ')'; }).join(', ') + ': tap each, then Take.';
    if (m.t === 'shop' || m.t === 'gift') return m.deck ? 'Take the top card of the workshop deck.' : (m.t === 'shop' ? 'Buy ' : 'Take ') + 'the ' + E.SHOP[G.shop[m.i]].n + ' from the workshop.';
    if (m.t === 'end') return 'Use your ' + E.SHOP[m.id].n + '.';
    if (m.t === 'keep') return 'Keep ' + (m.deck ? 'the top of the ' + TIER[m.l] + ' deck' : jewel(G.pyr[m.l][m.i])) + '.';
    if (m.t === 'many' || m.t === 'fav2') return 'Take the ' + NAME[G.board[m.cell]] + ' at ' + at(m.cell) + '.';
    if (m.t === 'bag') return 'Draw from the bag.';
    if (m.t === 'peek') return 'Keep jewel ' + (m.k + 1) + '.';
    if (m.t === 'done') return 'Nothing more to do here.';
    if (m.t === 'buy') return m.res !== undefined ? 'Buy ' + jewel(P.res[m.res]) + ' you kept: tap it, then Buy.' : 'Buy ' + jewel(G.pyr[m.l][m.i]) + ', ' + TIER[m.l] + ' row, jewel ' + (m.i + 1) + ': tap it, then Buy.';
    if (m.t === 'reserve') return 'Tap the Gold at ' + at(m.gold) + ', then keep ' + (m.deck ? 'the top of the ' + TIER[m.l] + ' deck' : jewel(G.pyr[m.l][m.i]) + ', ' + TIER[m.l] + ' row, jewel ' + (m.i + 1)) + '.';
    if (m.t === 'refill') return 'Tap Refill: the bag fills the board, your rival gets a Favour.';
    if (m.t === 'fav') return 'Use a Favour on the ' + NAME[G.board[m.cell]] + ' at ' + at(m.cell) + ': tap the scroll, then the gem.';
    if (m.t === 'tok') return 'Take the ' + NAME[G.board[m.cell]] + ' at ' + at(m.cell) + ' your power gives.';
    if (m.t === 'steal') return 'Take ' + an(NAME[m.c]) + ' from your rival.';
    if (m.t === 'royal') return 'Choose ' + (PAT[m.id] || E.royal(m.id).n) + '.';
    if (m.t === 'disc') return 'You have more than 10: return ' + an(NAME[m.c]) + '.';
    if (m.t === 'wild') return 'Join this jewel to your ' + NAME[m.c] + ' jewels.';
    if (m.t === 'pass') return 'Nothing is possible: pass.';
    return 'Make any move.';
  }
  return { pick: pick, hint: hint, hintText: hintText, NAME: NAME, TIER: TIER, evalFor: evalFor, settle: settle, worth: worth };
})();
if (typeof module !== 'undefined') module.exports = OAI;

// Twin Thrones first game: one real game (FIRST-GAME.md), its reasons to want a card, and the easy rival. (FLAG: none)
(function () {
  var E = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./engine.js') : TT.E;
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./data.js') : TT;
  var AI = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./ai.js') : TT.AI;

  // four fixed wonders each instead of the draft (Play has the draft): the split the published rules give for a first game
  var WONDERS = [['w-sky-tomb', 'w-beacon-isle', 'w-moon-grove', 'w-thunder-idol'], ['w-grand-arena', 'w-sunken-harbor', 'w-merchant-road', 'w-bronze-titan']];
  function newGame(seed) { return E.newGame({ seed: seed, first: 0, wonders: WONDERS }); }

  // the deal of the first game: a goods card and a blue card lie free at once, and I can pay for both
  function deal(seed) {
    for (;; seed++) { var G = newGame(seed), c = E.available(G).map(function (x) { return D.BYID[x.id]; }).filter(function (x) { return E.buildInfo(G, 0, x).ok; }); if (c.some(function (x) { return x.col === 'brown' && x.prod; }) && c.some(function (x) { return x.col === 'blue'; })) return G; }
  }

  // ---- why: one true sentence that gives a reason to want something now; the list is in order of weight, all numbers come from the table
  function n(k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); }
  function needers(G, good, but) { return G.pyr.filter(function (x) { return !x.taken && x.up && x.i !== but && D.BYID[x.id].cost[good]; }).length; }
  // open cards that would win the game at once if the rival built them (war track, or the sixth symbol)
  function threats(G) {
    var own = E.sciCounts(G, 1), five = Object.keys(own).length >= 5, strat = G.players[1].tokens.indexOf('t-strategy') >= 0 ? 1 : 0;
    return E.available(G).map(function (x) { return { i: x.i, c: D.BYID[x.id] }; }).filter(function (x) {
      var c = x.c; return E.buildInfo(G, 1, c).ok && (c.shields && c.shields + strat >= 9 + G.mil || five && c.sci && !own[c.sci]);
    });
  }
  // what to do about them: push the pawn back if that is enough, else take or sell the card
  function danger(G) {
    var T = threats(G); if (!T.length) return '';
    var fix = E.validMoves(G).filter(function (m) { if (m.t !== 'build' || !D.BYID[G.pyr[m.i].id].shields) return false; var g = E.clone(G); E.apply(g, m); return g.over ? g.winner === 0 : !threats(g).length; })[0];
    if (fix) return D.BYID[G.pyr[fix.i].id].nm + ' saves you: build it, or the rival wins.';
    return T.length > 1 ? 'The rival can win two ways: ' + T[0].c.nm + ', ' + T[1].c.nm + '.' : 'Take or sell ' + T[0].c.nm + ', or the rival wins.';
  }
  function reasons(G, stage) {
    var L = [], up = E.available(G), M = E.validMoves(G), a = E.score(G, 0).total, b = E.score(G, 1).total, coins = G.players[0].coins;
    var add = function (k, text) { L.push({ k: k, text: text }); };
    var can = up.filter(function (x) { return M.some(function (m) { return m.t === 'build' && m.i === x.i; }); }).map(function (x) { return { i: x.i, c: D.BYID[x.id] }; });
    var by = function (f) { return can.filter(function (x) { return f(x.c); }).sort(function (x, y) { return f(y.c) - f(x.c); }); };
    var steps = function (x) { var g = E.clone(G); E.apply(g, { t: 'build', i: x.i }); return Math.max(1, g.mil - G.mil); };   // a bonus token can add a step
    var own = E.sciCounts(G, 0), kinds = Object.keys(own).length, red = by(function (c) { return c.shields || 0; })[0], vp = by(function (c) { return c.vp || 0; })[0];
    var lose = danger(G); if (lose) add('lose', lose);
    if (G.mil <= -3) {
      if (red) add('war', red.c.nm + ' pushes the pawn back ' + n(steps(red), 'step') + '.');
      else if (G.pyr.some(function (x) { return !x.taken && x.up && D.BYID[x.id].shields; })) add('war', 'Watch the pawn: red cards push it back.');
    }
    if (stage >= 2) can.forEach(function (x) { if (x.c.sci && own[x.c.sci] === 1 && G.players[0].pairs.indexOf(x.c.sci) < 0 && G.tokensUp.length) add('pair', x.c.nm + ' makes a pair of symbols and earns a bonus.'); });
    if (stage >= 2 && kinds >= 2) can.forEach(function (x) { if (x.c.sci && !own[x.c.sci]) add('symbol', x.c.nm + ' is symbol ' + (kinds + 1) + '. Six different ones win.'); });
    var won = M.filter(function (m) { return m.t === 'wonder'; }).sort(function (x, y) { return (D.BYID[y.w].vp || 0) - (D.BYID[x.w].vp || 0); })[0];
    if (won) { var wc = E.wonderInfo(G, 0, won.w).coins; add('wonder', 'You can build ' + D.BYID[won.w].nm + ' now' + (wc ? ' for ' + n(wc, 'coin') : ', free') + ', under any card.'); }
    can.filter(function (x) { return x.c.prod; }).map(function (x) { var g = Object.keys(x.c.prod)[0]; return { x: x, g: g, k: E.fixedProd(G, 0)[g] ? 0 : needers(G, g, x.i) }; }).filter(function (q) { return q.k > 1; }).sort(function (p, q) { return q.k - p.k; })
      .forEach(function (q) { add('good', q.k + ' cards here need ' + q.g + '. You make none: ' + q.x.c.nm + ' does.'); });
    by(function (c) { return c.vp >= 3 && E.buildInfo(G, 1, c).ok ? c.vp : 0; }).forEach(function (x) { add('rival', x.c.nm + ': ' + n(x.c.vp, 'point') + ' for you or the rival.'); });
    if (stage >= 2) by(function (c) { return c.shields || 0; }).forEach(function (x) { add('red', x.c.nm + ' pushes the pawn ' + n(steps(x), 'step') + ' toward the rival.'); });
    if (vp) add('gap', (a === b ? 'Level at ' + a : (a < b ? 'You trail ' : 'You lead ') + a + ' to ' + b) + '. ' + vp.c.nm + ': ' + n(vp.c.vp, 'point') + '.');
    by(function (c) { return c.coin || 0; }).forEach(function (x) { add('coins', 'You have ' + n(coins, 'coin') + '. ' + x.c.nm + ' pays ' + x.c.coin + ' more.'); });
    if (!can.length) add('save', 'You can pay for nothing here. Selling a card gives ' + E.discardGain(G, 0) + ' coins.');
    can.forEach(function (x) { if (!E.buildInfo(G, 0, x.c).coins) add('cheap', x.c.nm + ' costs nothing now. Keep your coins.'); });
    add('sum', 'Most points win. You have ' + a + ', your rival has ' + b + '.');
    if (can.length) add('sell', 'Selling a card gives ' + E.discardGain(G, 0) + ' coins, and your rival cannot take it.');
    return L;
  }
  // a kind differs from last turn's (danger may repeat) and a sentence is not said twice while another is left
  function reason(G, stage, last, said) {
    var L = reasons(G, stage), fresh = L.filter(function (x) { return said.indexOf(x.text) < 0; });
    if (L[0].k === 'lose') return L[0];
    return fresh.filter(function (x) { return x.k === 'war' || !last || x.k !== last.k; })[0] || fresh[0] || L.filter(function (x) { return !last || x.text !== last.text; })[0] || L[0];
  }
  // after a weak move: a word on the card I just used, and on no other
  function comment(G, m) {
    if (m.t === 'wonder') return 'That works. ' + D.BYID[m.w].nm + ' is worth ' + n(D.BYID[m.w].vp || 0, 'point') + '.';
    var c = D.BYID[G.pyr[m.i].id], s = 'That works. ';
    if (m.t === 'discard') return s + 'Selling ' + c.nm + ' paid ' + E.discardGain(G, 0) + ' coins.';
    if (c.prod) { var g = Object.keys(c.prod)[0], k = needers(G, g, m.i); return k ? s + n(k, 'card') + ' here ' + (k === 1 ? 'needs ' : 'need ') + g + ', and you make it now.' : 'That works, but no open card here needs ' + g + '.'; }
    if (c.sci) return s + 'You own ' + Object.keys(Object.assign({}, E.sciCounts(G, 0), (function () { var o = {}; o[c.sci] = 1; return o; })())).length + ' of 6 symbols now.';
    if (c.shields) return s + c.nm + ' moves the pawn toward your rival.';
    if (c.perCol || c.perWonder) return s + c.nm + ' paid you coins for your city.';
    if (c.vp) return s + c.nm + ' adds ' + n(c.vp, 'point') + '.';
    if (c.coin) return s + c.coin + ' coins help you pay for later cards.';
    if (c.guild) return s + c.nm + (c.guild.coin && !c.guild.per3 ? ' pays now and scores later.' : ' scores at the end.');
    if (c.choice || c.price) return s + c.nm + ' helps you pay for later cards.';
    return s + c.nm + ' is in your city now.';
  }

  function rival(G, stage, rng) {
    var M = E.validMoves(G);
    if (stage >= 2 && E.sideToAct(G) === 1 && !G.pend.length && !E.count(G, 1, 'red')) {   // the rival shows the war track as soon as it can
      var red = M.filter(function (m) { return m.t === 'build' && D.BYID[G.pyr[m.i].id].col === 'red'; });
      if (red.length) return red[Math.floor(rng() * red.length)];
    }
    return AI.pick(G, 'easy', rng);
  }
  var API = { newGame: newGame, deal: deal, rival: rival, reasons: reasons, reason: reason, comment: comment, danger: danger };
  if (typeof module !== 'undefined') module.exports = API; else TT.FIRST = API;
})();

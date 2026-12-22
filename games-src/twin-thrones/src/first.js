// Twin Thrones first game: the three fixed pyramids of FIRST-GAME.md, the stage move filter and the easy rival. (FLAG: none)
(function () {
  var E = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./engine.js') : TT.E;
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./data.js') : TT;
  var AI = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./ai.js') : TT.AI;

  var LAYOUT = {
    1: [{ xs: [0], up: 0 }, { xs: [-1, 1], up: 1 }, { xs: [-2, 0, 2], up: 0 }, { xs: [-3, -1, 1, 3], up: 1 }],
    2: [{ xs: [-2, 0, 2], up: 1 }, { xs: [-3, -1, 1, 3], up: 0 }, { xs: [-4, -2, 0, 2, 4], up: 1 }],
    3: [{ xs: [-1, 1], up: 1 }, { xs: [-2, 0, 2], up: 0 }, { xs: [-3, -1, 1, 3], up: 1 }, { xs: [-4, -2, 0, 2, 4], up: 1 }]
  };
  var NAMES = {
    1: [['Council Hall'], ['Throne Palace', 'Sky Obelisk'], ["Judges' Hall", 'Bathhouse', 'Wayside Shrine'], ['Roadside Inn', 'Brewhouse', 'Open Stage', "Speaker's Podium"]],
    2: [['Terrace Gardens', 'Grand Port', 'Hall of Many Gods'], ['Trade Chamber', 'Kiln Yard', 'Caravan Post', 'Drying Rack'], ['Timber Stand', 'Mud Basin', 'Rock Face', 'Glassblower', 'Sawpit']],
    3: [['Stake Fence', 'Remedy Shop'], ['Herbarium', 'City Wall', 'Star Gazers'], ['Horse Yard', 'Barrack Yard', 'Chart Room', 'Scribe Room'], ['Parade Ground', 'Herb Garden', 'Lookout', 'Glass Kiln', 'Weights Hall']]
  };
  function byName(nm) {
    var hit = D.CARDS.filter(function (c) { return c.nm.toLowerCase() === nm.toLowerCase(); });
    if (hit.length !== 1) throw new Error('card name not unique: ' + nm);
    return hit[0].id;
  }
  var DECKS = {};
  [1, 2, 3].forEach(function (a) { DECKS[a] = []; NAMES[a].forEach(function (row) { row.forEach(function (nm) { DECKS[a].push(byName(nm)); }); }); });
  var DEAL = { layout: LAYOUT, decks: DECKS, tokens: ['t-agriculture', 't-philosophy', 't-strategy', 't-law', 't-mathematics'] };
  function newGame(seed) { return E.newGame({ seed: seed, first: 0, deal: DEAL }); }
  // a stage begins: the pending who-starts choice goes to seat 0; stage 3 gives both cities 7 coins once (the purse). Safe to call twice.
  function open(G, stage) {
    if (G.pend.length && G.pend[0].type === 'first') E.apply(G, { t: 'first', who: 0 });
    if (stage === 3 && !G.purse) { G.players[0].coins += 7; G.players[1].coins += 7; G.purse = 1; }
    return G;
  }

  function moves(G, stage) {
    var M = E.validMoves(G);
    if (G.pend.length && G.pend[0].type === 'first') return M.filter(function (m) { return m.who === 0; });
    if (!G.pend.length && (stage == null ? G.age : stage) === 1 && M.some(function (m) { return m.t === 'build'; })) {
      M = M.filter(function (m) { return m.t !== 'discard'; });
    }
    return M;
  }
  // ---- why: one true sentence that gives a reason to want something now; the list is in order of weight, all numbers come from the table
  function n(k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); }
  function needers(G, good, but) { return G.pyr.filter(function (x) { return !x.taken && x.up && x.i !== but && D.BYID[x.id].cost[good]; }).length; }
  function reasons(G, stage) {
    var L = [], up = E.available(G), M = moves(G, stage), a = E.score(G, 0).total, b = E.score(G, 1).total, coins = G.players[0].coins;
    var add = function (k, text) { L.push({ k: k, text: text }); };
    var can = up.filter(function (x) { return M.some(function (m) { return m.t === 'build' && m.i === x.i; }); }).map(function (x) { return { i: x.i, c: D.BYID[x.id] }; });
    var by = function (f) { return can.filter(function (x) { return f(x.c); }).sort(function (x, y) { return f(y.c) - f(x.c); }); };
    var steps = function (x) { var g = E.clone(G); E.apply(g, { t: 'build', i: x.i }); return Math.max(1, g.mil - G.mil); };   // a bonus token can add a step
    var own = E.sciCounts(G, 0), kinds = Object.keys(own).length, red = by(function (c) { return c.shields || 0; })[0], vp = by(function (c) { return c.vp || 0; })[0];
    if (stage >= 3 && G.mil <= -3) {
      if (red) add('war', red.c.nm + ' pushes the pawn back ' + n(steps(red), 'step') + '.');
      else if (G.pyr.some(function (x) { return !x.taken && x.up && D.BYID[x.id].shields; })) add('war', 'Watch the pawn: red cards push it back.');
    }
    if (stage >= 3) can.forEach(function (x) { if (x.c.sci && own[x.c.sci] === 1 && G.players[0].pairs.indexOf(x.c.sci) < 0 && G.tokensUp.length) add('pair', x.c.nm + ' makes a pair of symbols and earns a bonus.'); });
    if (stage >= 3 && kinds >= 2) can.forEach(function (x) { if (x.c.sci && !own[x.c.sci]) add('symbol', x.c.nm + ' gives symbol ' + (kinds + 1) + ' of 6. Six different ones win.'); });
    if (stage >= 2) can.filter(function (x) { return x.c.prod; }).map(function (x) { var g = Object.keys(x.c.prod)[0]; return { x: x, g: g, k: E.fixedProd(G, 0)[g] ? 0 : needers(G, g, x.i) }; }).filter(function (q) { return q.k > 1; }).sort(function (p, q) { return q.k - p.k; })
      .forEach(function (q) { add('good', q.k + ' cards here need ' + q.g + '. You make none: ' + q.x.c.nm + ' does.'); });
    by(function (c) { return c.vp >= 3 && E.buildInfo(G, 1, c).ok ? c.vp : 0; }).forEach(function (x) { add('rival', x.c.nm + ': ' + n(x.c.vp, 'point') + ' for you or your rival.'); });
    if (stage >= 3) by(function (c) { return c.shields || 0; }).forEach(function (x) { add('red', x.c.nm + ' pushes the pawn ' + n(steps(x), 'step') + ' toward your rival.'); });
    if (vp) add('gap', (a === b ? 'Level at ' + a : (a < b ? 'You trail ' : 'You lead ') + a + ' to ' + b) + '. ' + vp.c.nm + ' adds ' + n(vp.c.vp, 'point') + '.');
    by(function (c) { return c.coin || 0; }).forEach(function (x) { add('coins', 'You have ' + n(coins, 'coin') + '. ' + x.c.nm + ' pays ' + x.c.coin + ' more.'); });
    if (!can.length) add('save', 'You can pay for nothing here. Selling a card gives ' + E.discardGain(G, 0) + ' coins.');
    can.forEach(function (x) { if (!E.buildInfo(G, 0, x.c).coins) add('cheap', x.c.nm + ' costs you nothing now. Keep your coins for later.'); });
    add('sum', 'Most points win. You have ' + a + ', your rival has ' + b + '.');
    if (can.length) add('sell', 'Selling a card gives ' + E.discardGain(G, 0) + ' coins, and your rival cannot take it.');
    if (stage === 1 && can.length) L.pop();   // stage 1 sells only when nothing can be paid
    return L;
  }
  // a kind differs from last turn's (danger may repeat) and a sentence is not said twice while another is left
  function reason(G, stage, last, said) {
    var L = reasons(G, stage), fresh = L.filter(function (x) { return said.indexOf(x.text) < 0; });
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
    if (c.vp) return s + c.nm + ' adds ' + n(c.vp, 'point') + '.';
    if (c.coin) return s + c.coin + ' coins help you pay for later cards.';
    return s + c.nm + ' helps you pay for later cards.';
  }

  function rival(G, stage, rng) {
    if (G.pend.length && G.pend[0].type === 'first') return { t: 'first', who: 0 };
    var M = E.validMoves(G);
    if (stage === 3 && E.sideToAct(G) === 1 && !E.count(G, 1, 'red')) {   // the rival shows the war track as soon as it can
      var red = M.filter(function (m) { return m.t === 'build' && D.BYID[G.pyr[m.i].id].col === 'red'; });
      if (red.length) return red[Math.floor(rng() * red.length)];
    }
    var m = AI.pick(G, 'easy', rng);
    if (stage === 1 && m && m.t === 'discard') {
      var best = null;
      M.forEach(function (b) { if (b.t === 'build' && (!best || (D.BYID[G.pyr[b.i].id].vp || 0) > (D.BYID[G.pyr[best.i].id].vp || 0))) best = b; });
      if (best) m = best;
    }
    return m;
  }

  function playOut(G, stage) {
    var rng = function () { return E.rnd(G); }, guard = 0;
    while (!G.over && G.age <= stage && guard++ < 500) {
      var m = rival(G, stage, rng);
      if (!m) break;
      E.apply(G, m);
    }
    return G;
  }
  var API = { DEAL: DEAL, newGame: newGame, moves: moves, rival: rival, playOut: playOut, open: open, reasons: reasons, reason: reason, comment: comment };
  if (typeof module !== 'undefined') module.exports = API; else TT.FIRST = API;
})();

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
  var API = { DEAL: DEAL, newGame: newGame, moves: moves, rival: rival, playOut: playOut, open: open };
  if (typeof module !== 'undefined') module.exports = API; else TT.FIRST = API;
})();

// ===================== boxpage.js: "Boxes and cards" (shell/gx-boxes.js) for this game: every bird, bonus card and round goal, box by box =====================
// book = the published number of birds, small cards, bonus cards and goals (coverage.json). The switches are those of the set-up (CFG.box, screens.js).
var BXP = (function () {
  var BOOK = { base: 222, x1: 96, x2: 108, x3: 113, x5: 150, x6: 169 }, GOALNOTE = 'Each goal is one side of a tile. Four are drawn for a game, one for every round.';
  function data(k) { return k === 'base' ? PP.DATA : PP.DATAX[k]; }
  function ids(t, l) { return l.map(function (x) { return t + ':' + x.id; }); }
  function groups(k) {
    var D = data(k), g = ['F', 'G', 'W'].map(function (h) { return { k: h, l: HABW[h] + ' birds', ids: ids('b', D.birds.filter(function (b) { return b.h === h; })) }; });
    g.push({ k: 'more', l: 'Birds of more habitats', ids: ids('b', D.birds.filter(function (b) { return b.h.length > 1; })) }, { k: 'hum', l: 'Hummingbirds', ids: ids('b', D.minis || []) },
      { k: 'bon', l: 'Bonus cards', ids: ids('n', D.bonus), note: k === 'x3' ? 'The printed box also has 3 cards of the base box again.' : '' }, { k: 'goal', l: 'Round goals', ids: ids('g', D.goals), note: k === 'x6' ? GOALNOTE + ' Against the solo rival these goals come only in rounds 1 and 3: what it counts in rounds 2 and 4 is not known.' : GOALNOTE },
      { k: 'pair', l: 'Goals of the pair map', ids: ids('g', D.pair ? D.pair.goals : []) });
    return g;
  }
  function card(id) {
    var k = id.slice(2);
    if (id[0] === 'n') { var c = PP.BON[k]; return { n: c.n, ty: 'Bonus card', x: c.txt + '.', y: [['Points', bonusTiers(c)]] }; }
    if (id[0] === 'g') { var g = PP.GOL[k]; return { n: g.n, ty: g.box === 'x3' ? 'Goal of the pair map' : 'Round goal', x: g.test.t === 'none' ? 'No points this round, but one more turn.' : 'Counted when the round ends.' }; }
    var b = PP.B[k]; if (b.mini) return { n: b.n, ty: 'Hummingbird, ' + b.g + ' group', face: '<span class="bk-pic">' + artHTML('bird-' + k) + groupIcon(b.g) + '</span>', x: cap1(GIFT[b.ben]) + '.' };
    var p = shortPower(k), w = p.when ? [[p.when, cap1(p.txt)]] : [];
    return { n: b.n, ty: b.p + (b.p === 1 ? ' point' : ' points') + ', ' + NESTN[b.nest] + (b.e ? ', holds ' + b.e + (b.e === 1 ? ' egg' : ' eggs') : ''), face: '<span class="bk-pic">' + artHTML('bird-' + k) + badges(b) + '</span>', html: '<span class="bk-f">' + factsHTML(b) + '</span>', x: w.length ? '' : p.txt, y: w, foot: ['Costs ' + costWords(b) + '.', b.ws ? 'Wings: ' + b.ws + ' cm.' : 'Cannot fly.'] };
  }
  var P = { x1: 'New egg colours.', x2: 'Nectar, new dice and new mats.', x3: 'The map for two players and what 6 or 7 players need. The solo rival plays the map by its printed cards. Of its ten action cards we saw four: the same as in the base box. We think the other six are the same too, but could not check. So it plays with the base cards.', x6: 'The garden, the track boards and more nectar.' };
  function box(k, n, d) { return { b: k, n: n, d: d, k: k === 'base' ? null : [k], book: BOOK[k], what: k === 'x5' ? 'cards' : 'cards and goals', p: P[k], groups: function () { return groups(k); } }; }
  return GXBOX({ boxes: [box('base', 'Base box', '180 birds, 26 bonus cards and 16 round goals.')].concat([['x1', 'Old World birds', '81 birds. Some work when a round ends.'], ['x2', 'Southern Isles', '95 birds, nectar, new dice and mats.'], ['x3', 'Eastern birds', '90 birds. Also for 6 or 7 players.'], ['x5', 'Regional birds', '150 birds from six parts of the world.'], ['x6', 'Hummingbird Garden', '111 birds, 40 hummingbirds and five tracks.']].map(function (x) { return box(x[0], x[1], x[2]); })), card: card,
    get: function (k) { return !!CFG.box[k]; }, put: function (k, v) { CFG.box[k] = v ? 1 : 0; if (k === 'x2' && v) CFG.box.mats = 0; if (k === 'x3' && !v) CFG.box.pair = 0; },
    save: function () { if (!CFG.box.x3) CFG.n = Math.min(CFG.n, 5); try { localStorage.setItem('pp-cfg', JSON.stringify(CFG)); } catch (e) { } },
    title: function () { return !$('#title').hidden || !!$('#setup:not([hidden]) [data-go]'); }, play: function () { showConfig(); },
    render: function () { if ($('#setup:not([hidden]) [data-go]')) showConfig(); else if (!$('#title').hidden) showTitle(); } });
})();

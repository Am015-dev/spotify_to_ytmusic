// "Boxes and cards" (shell/gx-boxes.js): every card, god, plot, edict and token of each box, read from the game's own tables. book = the published number (coverage.json). (FLAG: none)
var TT_BOXPAGE = (function () {
  var el = function (id) { return document.getElementById(id); };
  var all = function () { return TT.CARDS.concat(TT.XCARDS); };
  var ids = function (list, f) { return (f ? list.filter(f) : list).map(function (o) { return o.id; }); };
  var of = function (x) { return function (o) { return o.x === x; }; };
  var g = function (k, l, i) { return { k: k, l: l, ids: i }; };
  var wonders = function (x) { var m = {}; m[x] = 1; return ids(TT.wondersOf(m), of(x)); };
  var GR = {
    base: function () { return [1, 2, 3].map(function (a) { return g('a' + a, 'Age ' + 'I'.repeat(a), ids(TT.CARDS, function (c) { return c.age === a && !c.guild; })); }).concat(g('g', 'Guilds', ids(TT.CARDS, function (c) { return c.guild; })), g('w', 'Wonders', ids(TT.WONDERS)), g('t', 'Progress tokens', ids(TT.TOKENS))); },
    x3: function () { return [g('d', 'Gods', ids(TT.GODS)), g('s', 'Great shrines', ids(TT.XCARDS, function (c) { return c.shrine; })), g('w', 'Wonders', wonders('x3')), g('t', 'Progress tokens', ids(TT.XTOKENS, of('x3')))]; },
    x6: function () { return [g('sp', 'Speakers', ids(TT.XCARDS, function (c) { return c.col === 'senate' && !c.plot; })), g('pl', 'Plotters', ids(TT.XCARDS, function (c) { return c.col === 'senate' && c.plot; })), g('w', 'Wonders', wonders('x6')), g('p', 'Plots', ids(TT.PLOTS, of('x6'))), g('e', 'Edicts', ids(TT.EDICTS)), g('t', 'Progress tokens', ids(TT.XTOKENS, of('x6')))]; },
    x5: function () { return [g('l', 'Leaders', ids(TT.LEADERS)), g('dc', 'Decision cards', TT.DECISIONS.map(function (d, i) { return 'dc-' + i; }))]; },
    x1: function () { return [g('w', 'Wonder', wonders('x1'))]; },
    x2: function () { return [g('w', 'Wonder', wonders('x2'))]; },
    x4: function () { return [g('w', 'Wonders', wonders('x4'))]; },
    x7: function () { return [g('p', 'Plot', ids(TT.PLOTS, of('x7')))]; }
  };
  var dot = function (t) { return String(t).replace(/\.?$/, '.'); };
  var costWords = function (c) { var t = Object.keys(c).map(function (k) { return c[k] + ' ' + (k === 'coin' ? (c[k] > 1 ? 'coins' : 'coin') : k); }); return t.join(', ') || 'nothing'; };
  var pic = function (stem) { var u = TTA.url(stem); return u ? '<img class="cpic" alt="" src="' + u.replace(/"/g, '&quot;') + '">' : ''; };
  var face = function (h) { return '<span class="he big bxf">' + h + '</span>'; };
  var COL = { brown: 'Raw goods', grey: 'Made goods', blue: 'Civic', green: 'Learning', yellow: 'Trade', red: 'War', purple: 'Guild' };
  function card(id) {
    var U = TT_UI, c, n;
    if (id.slice(0, 3) === 'dc-') {
      var d = TT.DECISIONS[+id.slice(3)], cn = function (k) { return k === 'own' ? "the leader's colour" : k === 'purple' ? 'guild' : k; };
      return { n: 'Decision card ' + (+id.slice(3) + 1), ty: 'Decision card for Playing Alone', face: face('<span class="dcs"><b class="arr">' + (d.from === 'right' ? '←' : '→') + '</b>' + d.cols.map(function (k) { return k === 'own' ? '<b class="ecut">own</b>' : '<i class="ecol" style="--cc:var(--c-' + k + ')"></i>'; }).join('') + TT_BOXUI.sign(d.sign) + '</span>'), x: 'Looks from your ' + d.from + ' for ' + d.cols.map(cn).join(', then ') + '. None free: the first free card on that side.', foot: d.sign ? ['A leader with the ' + (d.sign === 'ring' ? 'circle' : 'triangle') + ' sign gets another turn.'] : [] };
    }
    c = TT.BYID[id];
    if (id.slice(0, 2) === 'e-') return { n: 'Edict', ty: 'Edict of a hall', face: face(TT_BOXUI.icon(c)), x: dot(c.text) };
    if (id.slice(0, 2) === 'l-') return { n: c.nm, ty: 'Paper leader', pic: pic(c.stem), x: 'Pays nothing and builds one card a turn, as the decision card says. Favourite colour: ' + (c.col === 'purple' ? 'guild' : c.col) + '.' + (c.late ? ' Scores 5 points more if Age III is played to its end.' : ''), y: [['Starts with', c.tokens.map(function (t) { return TT.BYID[t].nm; }).join(', ')], ['Another turn', c.signs.length ? 'on the ' + c.signs.map(function (s) { return s === 'ring' ? 'circle' : 'triangle'; }).join(' or ') + ' sign' : 'never']] };
    if (id.slice(0, 2) === 'd-') return { n: c.nm, ty: c.fam ? 'God of ' + TT.FAM[c.fam].nm.toLowerCase() : 'The open door', pic: pic(c.stem), x: dot(c.text) };
    if (id.slice(0, 2) === 'p-') return { n: c.nm, ty: 'Plot', pic: pic(c.stem), x: dot(c.text) };
    if (id.slice(0, 2) === 't-') return { n: c.nm, ty: 'Progress token', pic: pic(c.stem), x: dot(c.text) };
    if (id.slice(0, 2) === 'w-') return { n: c.nm, ty: 'Wonder', pic: pic(c.stem), x: dot(U.wtx(c.text)), y: [['Costs', costWords(c.cost)]] };
    var y = [['Costs', c.col === 'senate' ? 'coins equal to the speakers and plotters you have' : costWords(c.cost)]];
    if (c.from) { n = all().filter(function (o) { return o.gives === c.from; }).map(function (o) { return o.nm; }); y.push(['Free with', n.join(' or ') + ' in your city']); }
    if (c.gives) { n = all().filter(function (o) { return o.from === c.gives; }).map(function (o) { return o.nm; }); y.push(['Later free', n.join(', ')]); }
    var say = U.describe(Object.assign({}, c, { from: null }));
    return { n: c.nm, ty: c.col === 'senate' ? (c.plot ? 'Plotter' : 'Speaker') : c.shrine ? 'Great shrine, Age III' : COL[c.col] + ' card, Age ' + 'I'.repeat(c.age), pic: pic(c.stem), x: dot(U.cap(say)), y: y };
  }
  function box(b, n, d, k, book, o) { return Object.assign({ b: b, n: n, d: d, k: k, book: book, what: 'cards and tokens', groups: GR[b] }, o || {}); }
  var sw = function (b, n, d, book, o) { return box(b, n, d, [b], book, o); };
  var B = [
    box('base', 'Base box', 'Three ages of cards, twelve wonders and ten progress tokens.', null, 95, { p: 'Also: the war board, the war pawn, 4 war markers (two take 2 coins, two take 5), coins (the game shows them as a number for each city), the score pad, 4 card backs, the rule book and the help sheet.' }),
    sw('x3', TT.BOXES.x3.nm, TT.BOXES.x3.sum, 26, { p: 'Also: the board of six god places, 10 family marks, 3 gift markers, the copy mark, the barrier, card backs, score pad, rule book and help card.' }),
    sw('x6', TT.BOXES.x6.nm, TT.BOXES.x6.sum, 49, { off: ['x7'], p: 'Also: the board of six halls, 12 influence pieces for each player, 4 new war markers that move pieces, card backs, score pad, rule book and help card.' }),
    box('x5', TT.BOXES.x5.nm, TT.BOXES.x5.sum, null, 17, { what: 'cards', inL: 'play alone', inT: 'start it with Play alone on the title', p: 'Also: one leaflet.' }),
    sw('x1', TT.BOXES.x1.nm, TT.BOXES.x1.sum, 1, { what: 'card', p: 'The printed build cost of this wonder is not public. Ours is the cost of the nearest wonder, Marble Barrow.' }),
    sw('x2', TT.BOXES.x2.nm, TT.BOXES.x2.sum, 1, { what: 'card' }),
    sw('x4', TT.BOXES.x4.nm, TT.BOXES.x4.sum, 2, { what: 'cards', p: 'Each takes the place of the wonder it copies; only the picture differs.' }),
    sw('x7', TT.BOXES.x7.nm, TT.BOXES.x7.sum, 1, { what: 'card' })];
  var page = GXBOX({ boxes: B, card: card, open: '[data-a="boxes"],[data-menu="boxes"]', title: function () { return !el('start').hidden; },
    get: function (k) { return !!TT_BOXUI.chosen()[k]; }, put: function (k, v) { if (!!TT_BOXUI.chosen()[k] !== v) TT_BOXUI.flip(k); }, save: function () { },
    render: function () { if (!el('start').hidden) TT_UI.showStart(); }, play: function () { var b = document.querySelector('#start [data-start="1"]'); if (b) b.click(); } });
  // the kit writes html; the game's small symbols (art slots) are filled after each redraw
  new MutationObserver(function () { var p = el('gxBoxes'); if (p) TT_UI.fillArt(p); }).observe(document.documentElement, { childList: true, subtree: true });
  return page;
})();

// ===================== "Boxes and cards" (shell/gx-boxes.js): every card with a text, box by box, counted from the game's tables =====================
// book = the printed number of different cards (coverage.json). Switches: The Glassworks = oa_extras (was a button on the title), the patron pictures = oa_pats (Settings).
var BXP = (function () {
  var W = OA_PIC.words, ids = function (p, L) { return L.map(function (x) { return p + ':' + x.id; }); };
  var group = function (k, l, p, L) { return { k: k, l: l, ids: ids(p, L) }; };
  var GR = {
    base: function () { return [1, 2, 3].map(function (l) { return group('l' + l, W.tier[l - 1] + (l === 2 ? 'es' : 's') + ' (level ' + l + ')', 'j', OD.CARDS.filter(function (c) { return c.lvl === l; })); }).concat(group('p', 'Patrons', 'r', OD.ROYALS)); },
    x1: function () { return [group('a', 'Second patron pictures', 'a', OD.ROYALS)]; },
    x2: function () { return [group('w', 'Workshop cards', 'w', OG.SHOP), group('g', 'New patrons', 'g', OG.ROYALS)]; }
  };
  var many = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var costs = function (c) { return Object.keys(c).filter(function (k) { return c[k]; }).map(function (k) { return c[k] + ' ' + W.name[k]; }).join(', '); };
  function power(ab) { return W.abn[ab] + ': ' + W.abt[ab]; }
  function card(id) {
    var t = id[0], i = +id.slice(2);
    if (t === 'j') {
      var c = OD.CARDS[i], col = c.b === 'x' ? 'Colour-copy' : c.b ? W.name[c.b] : 'Plain', y = [['Cost', costs(c.c)]];
      y.push(['Bonus', c.b === 'x' ? 'copies the colour of a bonus you already own' : c.b ? many(c.n, W.name[c.b] + ' bonus') + '. It makes that colour cheaper.' : 'none']);
      if (c.pts) y.push(['Points', String(c.pts)]); if (c.cr) y.push(['Crowns', String(c.cr)]); if (c.ab) y.push(['Power', power(c.ab)]);
      return { n: col + ' ' + W.tier[c.lvl - 1], ty: 'Jewel card ' + (i + 1) + ' of ' + OD.CARDS.length + ', level ' + c.lvl, face: OA_PIC.card(i), y: y };
    }
    if (t === 'w') { var s = OG.SHOP[i], w = W.work(i); return { n: s.n, ty: 'Workshop card', face: '<div class="card work">' + W.workHtml(i) + '</div>', y: [['Cost', costs(s.c)], [w[0], w[1]]] }; }
    var R = t === 'g' ? OG.ROYALS.filter(function (r) { return r.id === i; })[0] : OD.ROYALS[i];
    var does = R.t || (R.ab ? power(R.ab) : 'No power, only points.');
    return { n: W.pat[i].n, ty: t === 'a' ? 'Patron card, second picture' : 'Patron card', pic: OART.patron(i, t === 'a' ? 2 : 1), y: [['Points', String(R.pts)], ['Power', does]], foot: t === 'a' ? ['Same points and power as the first picture.'] : [] };
  }
  var T = function () { return !$id('title').hidden; }, $id = function (i) { return document.getElementById(i); };
  var box = function (b, n, d, k, book, o) { return Object.assign({ b: b, n: n, d: d, k: k, book: book, groups: GR[b] }, o || {}); };
  var C = OD.COUNTS;
  var B = [
    box('base', 'Base box', 'Jewels in three levels, and the patrons.', null, 71, { p: 'Also ' + (Object.keys(W.name).filter(function (k) { return 'wugrk'.indexOf(k) >= 0; }).length * C.gem) + ' gem tokens (' + C.gem + ' of each colour), ' + C.pearl + ' pearls, ' + C.gold + ' gold, 3 Favour scrolls, the token board, the bag, the goal tile and a player aid (the Rules pages).' }),
    box('x1', 'Second patron pictures', 'Another picture for each of the four patrons.', ['pats'], 4, { p: 'Pictures only. Also under Settings, Patron pictures.' }),
    box('x2', 'The Glassworks', 'Glass, a workshop and eight new patrons.', ['glass'], 25, { p: OG.GLASS + ' glass tokens, a new purple kind that lies on the board with the gems.' })
  ];
  return GXBOX({ boxes: B, card: card, open: '[data-bx-open]',
    get: function (k) { return k === 'glass' ? W.glassOn() : W.LS('oa_pats') === '2'; },
    put: function (k, v) { if (k === 'glass') W.LS('oa_extras', v ? '1' : '0'); else W.LS('oa_pats', v ? '2' : '1'); },
    save: function () { }, title: T,
    render: function () { if (T()) OA_TEST.showTitle(); else if (OA_TEST.U.G) OA_TEST.render(); },
    play: function () { var b = document.querySelector('#title [data-t="play"]'); if (b) b.click(); } });
})();

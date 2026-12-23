// The rules book (shell/gx-rules.js). Follows rules-notes.md, engine.js and cards.js. Pictures are the game's own tiles, animals and scoring cards.
(function () {
  var own = function (s) { return s.replace(/(id="|url\(#)(pt-|tc)/g, '$1rb$2'); };
  var rbTile = function (code, rot, tok) { return WM.TILES.filter(function (t) { return t.t.join() === code; })[0]; };
  // tiles on the map: [q, r, tile, rotation, animal]
  var rbValley = function (cells) {
    return function () {
      var out = terrainDefs(), xs = [], ys = [];
      cells.forEach(function (c) { var p = pix(c[0] + ',' + c[1]); xs.push(p[0]); ys.push(p[1]); out += tileSvg(c[2], p[0], p[1], SZ, c[3] || 0, { tok: c[4] }); });
      var x = Math.min.apply(null, xs) - SZ, y = Math.min.apply(null, ys) - SZ - 2;
      return own('<svg viewBox="' + x + ' ' + y + ' ' + (Math.max.apply(null, xs) + SZ - x) + ' ' + (Math.max.apply(null, ys) + SZ + 8 - y) + '">' + out + '</svg>');
    };
  };
  var rbOne = function (code, rot) { return function () { return own(mkTile(rbTile(code), SZ, rot)); }; };
  var rbAni = function (a, plate) { return function () { return own(mkTok(a, plate)); }; };
  var rbPair = function () { return own('<svg viewBox="-36 -42 72 112">' + terrainDefs() + tileSvg(rbTile('forest,river'), 0, 0, 34, 1) + tokenSvg('elk', 0, 52, 16) + '</svg>'); };
  var W = WM.TILES, T = function (i) { return W[i]; };
  // the worked example: WM.score counts it at 21 (A cards, 2 acorns)
  var EX = [[0, 0, T(5), 0, 'bear'], [1, 0, T(6), 0, 'bear'], [0, 1, T(8), 0, 'fox'], [2, -1, T(24), 0, 'salmon'], [3, -1, T(22), 0, 'salmon'], [-1, 1, T(3), 0, 'hawk']];

  function cardPage(a) {
    var st = cset(a), C = cinfo(a), mine = G && G.seats ? (G.over ? G.res : WM.final(G))[meSeat()].ani[a] : null;
    var blocks = [['row', artUrl('card-' + a + '-' + (ART.items['card-' + a + '-' + st] || artHas('card-' + a + '-' + st) ? st : 'a')), C.title, C.rule],
      ['example', function () { return own(patSvg(a)); }, 'A shape that scores.']];
    if (C.pts) blocks.push(['table', [[st === 'a' && { bear: 'Pairs', elk: 'Line of', salmon: 'Run of', hawk: 'Lone hawks' }[a] || 'Number'].concat(C.pts.slice(1).map(function (p, i) { return i + 1 + (i + 2 === C.pts.length && C.pts[C.pts.length - 1] !== 13 ? '+' : ''); })), ['Points'].concat(C.pts.slice(1).map(String))]]);
    if (mine != null) blocks.push(['note', 'You have ' + mine + ' points from this card now.']);
    return { id: a, title: WM.ANI_NAME[a] + ' card', size: [96, 124], blocks: blocks };
  }

  var PAGES = function () {   // the book follows the boxes of the game on the table, on the title the switches (xMix): no page and no word of a box that is off
    var x = xMix(), big = x.tiles || x.way;
    return [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'After <b>' + (x.quick ? 15 : 20) + ' turns</b> each' + (x.quick ? ' and your own [[x-quick|five pairs]]' : '') + ', the most points wins.'],
      ['row', rbAni('bear'), 'Animals', 'Each kind scores by its card.'],
      ['row', rbOne('forest'), 'Land', 'Your largest joined area of each terrain, plus a [[bonus|bonus]].'],
      ['row', rbAni('acorn'), 'Acorns', '1 point each for those you keep.'],
      ['note', 'A tie goes to the most acorns left. Still tied: the win is shared.']] },
    { id: 'turn', title: 'Your turn in steps', blocks: [
      ['step', '<b>Pick</b> one tile and the animal under it.'],
      ['step', '<b>Place the tile</b> next to your valley.'],
    ].concat(x.way ? [['step', 'Five or more joined tiles? You may set a [[x-way|waymark]] on the new one.']] : [], [
      ['step', '<b>Place the animal</b> on a tile that shows it, or skip it.'],
      ['step', 'The market fills up again.'],
      ['example', rbPair, 'A pair in the market: one tile, one animal.'],
      ['note', 'There are always four pairs to choose from.']]) },
    { id: 'tile', title: 'Placing a tile', blocks: [
      ['row', rbOne('forest,river'), 'Two terrains', 'Each half counts for its own terrain.'],
      ['line', 'Put it on a spot next to your valley. Turn it any way you like.'],
      ['row', rbOne('forest,river', 4), 'Turned', 'The same tile, facing another way.'],
      ['line', 'Edges must match to join an area.'],
      ['note', 'Tap a placed tile to see it large.']], size: [84, 96] },
    { id: 'animal', title: 'Placing the animal', blocks: [
      ['row', rbOne('forest,river'), 'Which tiles', 'Each empty tile shows the animals it can take.'],
      ['row', rbAni('salmon'), 'One per tile', 'A tile holds one animal, for the rest of the game.'],
      ['row', rbAni('fox'), 'Skip', 'You may skip it. It goes back to the bag, with no penalty.']], size: [72, 84] },
    { id: 'keys', title: 'Keystones and acorns', blocks: [
      ['row', rbOne('peak'), 'Keystone tile', 'Gold rim, one animal, one terrain' + (big ? ' or [[x-tiles|three]].' : '.')],
      ['row', rbAni('acorn'), 'Acorn', 'Put the animal on a keystone and you earn one.'],
      ['heading', 'Spend an acorn to'],
      ['step', 'take any tile with any animal, or'],
      ['step', 'replace any animals in the market.'],
      ['note', 'There are ' + (big ? 40 : 25) + ' acorns in all.']] },
    { id: 'crowd', title: 'Crowded market', blocks: [
      ['row', rbAni('elk'), 'Four alike', 'Four matching animals are replaced at once, again and again if needed.'],
      ['row', rbAni('hawk'), 'Three alike', 'You may replace those three, once per turn, for free.']] },
    { id: 'land', title: 'Scoring the land', blocks: [
      ['row', rbValley([[0, 0, T(5)], [1, 0, T(6)]]), 'Joined areas', '1 point per tile in your largest joined area of each terrain.'],
      ['line', 'There are five terrains: ' + WM.TER.map(function (t) { return WM.TER_NAME[t]; }).join(', ') + '.'],
      ['line', 'Edges must match to join.'],
      ['note', 'Smaller areas of the same terrain score nothing.']], size: [110, 80] },
    { id: 'bonus', title: 'Land bonus', blocks: [
      ['line', 'At the end, the largest area of each terrain earns a bonus.'],
      ['table', [['Players', 'Largest', 'Second'], ['2', '2 (tie: 1 each)', 'none'], [big ? '3 to 6' : '3 or 4', '3', '1']]],
      ['line', (big ? '3 or more' : '3 or 4') + ' players: two tied for largest get 2 each, three or ' + (big ? 'more' : 'four') + ' tied get 1 each. Then nobody scores second.'],
      ['line', 'A tie for second scores nothing.'],
      ['note', 'Alone: see [[solo|Playing alone]].']] },
    cardPage('bear'), cardPage('elk'), cardPage('salmon'), cardPage('hawk'), cardPage('fox'),
    { id: 'sets', title: 'Which cards score', blocks: [
      ['line', 'Every animal has ' + (x.cards ? 'seven cards, A to G' : 'four cards, A to D') + (x.promo ? '. Bear, salmon, hawk and fox have one more' : '') + (x.duo ? '. Bear and hawk have ' + (x.promo ? 'another one' : 'one more') : '') + '. Under <b>Scoring cards</b> you choose:'],
      ['row', rbAni('bear'), 'Drawn', 'One of them for each animal. The normal game.'],
      ['row', rbAni('elk'), 'First game', 'The A cards.'],
      ['row', rbAni('salmon'), 'Family', 'Groups of 1, 2, 3 or more: 2, 5, 9.'],
      ['row', rbAni('hawk'), 'Middle', 'Groups of 2, 3, 4 or more: 5, 8, 12.'],
      ['note', 'Family and Middle score all five animals with one card. See also [[scen|scenarios]].']], size: [56, 56] },
    { id: 'example', title: 'A valley, counted', blocks: [
      ['example', rbValley(EX), 'First game cards, and 2 acorns kept.'],
      ['table', [['What', 'Points'], ['Bears: one pair', '4'], ['Salmon: a run of 2', '5'], ['One hawk, alone', '2'], ['Fox next to 2 kinds', '2'], ['Land: forest 3, river 2, peak 1', '6'], ['Acorns', '2'], ['<b>Total</b>', '<b>21</b>']]],
      ['note', 'Bonuses are added at the end.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['row', rbValley([[0, 0, WM.STARTERS[0][0]], [-1, 1, WM.STARTERS[0][1], 1], [0, 1, WM.STARTERS[0][2]]]), 'Your start', 'Three joined tiles.'],
      ['line', 'The pile holds 20 tiles per player, plus 3 (43 when you play alone).' + (x.way ? ' Before that, everybody lays one more [[x-way|keystone]].' : '')],
      ['line', 'The bag holds ' + (big ? '135 animals, 27' : '100 animals, 20') + ' of each.'],
      ['line', 'Four tile and animal pairs lie in the market.']], size: [110, 110] },
    { id: 'solo', title: 'Playing alone', blocks: [
      ['line', 'After each turn, the tile and the animal at the right end leave the game.'],
      ['line', 'The rest slide left and new ones come in at the right.'],
      ['row', rbOne('forest'), 'Land bonus', '2 points for every area of 7 or more tiles.'],
      ['note', 'The other rules are the same.']] },
    { id: 'scen', title: 'Scenarios', blocks: [
      ['line', 'There are 15, and 20 far ones that use the extras. Each one fixes the five cards and sets one to four goals.'],
      ['line', 'You pass when you meet all of them, alone or against rivals.'],
      ['line', 'You do not have to win.'],
      ['note', 'In scenarios 11 and 14, lands that may not touch are counted by the edges of whole tiles.']] },
  ].concat(rulePagesX(own), [
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'The card names and all pictures are our own.'],
      ['line', 'Tile animals and start tiles follow the published mix.'],
      ['line', 'You always begin. In the box, whoever saw one of the animals last begins.'],
      ['line', 'Added: the Journey, lessons and hints. The Journey stops keep the same rules.']] }]);
  };
  GXR.init({ key: 'wildmark', title: 'How to play', pages: PAGES, drawer: 'rulesd',
    colors: { paper: '#fffaf0', ink: '#33291c', soft: '#54452f', line: '#e2d1b6', head: '#2a5a48', headInk: '#fffaf0', go: '#a83c28', goInk: '#fffaf0', tile: '#e4ecd4' } });
})();

// Rules pages of the extra boxes (one page each), added to the rules book by rules.js.
window.MF_BOXPAGES = function (R) {
  var dry = function (s) { return function () { return R.land(E.cells(s).list.map(function (k) { var p = E.cells(s).pos[k]; return [p[0], p[1], null, null, !MF.FRESH[s][k]]; }))(); }; };
  return [
    { id: 'boxes', title: 'The extra boxes', blocks: [
      ['line', 'Each box has its own switch under <b>Game options</b>. All are on at first. Any mix works, with or without spirit cards.'],
      ['valleys', 'row', R.side('C'), '[[valleys|New valleys]]', 'Two more boards: a city valley and a dry one.'],
      ['three', 'row', R.card(54), '[[three|Three-colour homes]]', '10 more animals. Their homes may be mirrored.'],
      ['refuge', 'row', function () { return '<svg viewBox="0 0 60 56">' + ART.pileIcon(['mount', 'mount', 'water', 'water'], 'rbr', true) + '</svg>'; }, '[[refuge|Refuges]]', '10 tiles with stacks nobody may build otherwise.'],
      ['echo', 'row', R.block('echo', '#a5e3dc'), '[[echo|Echo cards]]', '10 cards in the animal pile. Their blocks like company.'],
      ['gift', 'row', R.card(43), '[[gift|Launch gift]]', 'One more spirit card, and clear pawns for the spirits.'],
      ['line', 'Turns and the end of the game stay the same. The books say nothing about playing alone with a box: the suns are counted as always.']].filter(function (b) { return b[0] === 'line' || R.plays(b[0]); }).map(function (b) { return b[0] === 'line' ? b : b.slice(1); }) },
    { id: 'valleys', title: 'Box: new valleys C and D', size: [150, 130], blocks: [
      ['row', R.side('C'), 'Side C: city', '26 hexes around a pit. Nothing can lie in the pit.'],
      ['row', R.land([[0, 0, ['water']], [0, 1, ['mount', 'build']], [1, 0, ['field']], [1, 1, ['leaf']], [0, 2, ['build']]]), 'Buildings on side C', '8 points each, but 4 different colours must touch it. With 3 it scores 0.'],
      ['row', dry('D'), 'Side D: dry land', '25 hexes. 18 are dry, shown with cracks. Water next to a dry hex wakes it up.'],
      ['row', R.pile(['trunk', 'leaf']), 'Trees on side D', '2, 4 or 9 for height 1, 2 or 3. On a hex that is still dry at the end: 0.'],
      ['row', R.pile(['field']), 'Fields on side D', '6 for a group of 2 or more, if one of its hexes is not dry.'],
      ['line', 'Tokens go on dry hexes as on any other. The rest scores as on side A: your longest river counts.']] },
    { id: 'three', title: 'Box: three-colour homes', size: [124, 96], blocks: [
      ['line', '10 new animals are shuffled into the 32. Each wants three different tokens. Turns, points and the end stay the same.'],
      ['line', '<b>New: you may mirror a home as well as turn it.</b> For the 32 old animals this changes nothing.'],
      ['row', R.land([[0, 0, ['leaf']], [0, 1, ['mount']], [1, 0, ['mount', 'build'], 'raven']]), 'As on the card', 'Leaves above the mountain, the building to the right.'],
      ['row', R.land([[1, 0, ['leaf']], [1, 1, ['mount']], [0, 1, ['mount', 'build'], 'raven']]), 'Mirrored', 'The building to the left. The raven moves in here too.']
    ].concat(MF.THREE.map(function (c) { return ['row', R.card(c.id), c.name, c.pts.join(', ') + ' points']; })) },
    { id: 'refuge', title: 'Box: refuges', size: [84, 84], blocks: [
      ['line', '3 tiles are on view: the top of the pile and 2 beside it.'],
      ['step', '<b>Once a turn you may take one</b>, besides an animal card. Cards and unfinished tiles share your 4 places.'],
      ['step', '<b>Build its stack</b> on one hex, from the ground up. Only the owner may, and only once.'],
      ['step', '<b>With the 4th token it is finished.</b> The tile leaves your 4 places.'],
      ['row', R.pile(['mount', 'mount', 'water', 'water']), 'Points', '3 for each neighbour whose top token has one of its 2 colours.'],
      ['row', R.block('heron'), 'Last block', 'Has a card just 1 block left, and is its home one of the 2 colours? Then the block may go on the refuge, habitat or not. Any number may live there.'],
      ['line', 'A refuge is no river, mountain, field or tree. Buildings and other refuges do see its top token.'],
      ['line', (R.plays('spirits') ? 'Spirit blocks never go on a refuge. ' : '') + 'An unfinished one costs nothing.'],
      ['note', 'Our own reading: the top of a refuge is no part of an animal\'s home, and on side B it counts as land.']
    ].concat(MF.REFUGE.map(function (t) { return ['row', R.pile(t.st), t.name, t.st.map(function (c) { return ART.NAME[c]; }).join(', ') + '. Scores ' + t.cols.map(function (c) { return ART.NAME[c]; }).join(' and ') + '.']; })) },
    { id: 'echo', title: 'Box: echo cards', size: [110, 90], blocks: [
      ['line', '10 echo cards are shuffled into the animal pile. Taking one is your card for the turn, <b>instead of</b> an animal. It fills one of your 4 places.'],
      ['line', 'Each holds 2 green echo blocks. Place them like animals, when the home is on your board.'],
      ['example', R.land([[0, 0, ['water'], 'heron'], [1, 0, ['field']], [1, 1, ['field'], 'echo']]), 'An echo and an animal may share one hex, in any order. Two echoes never.'],
      ['row', R.block('echo', '#a5e3dc'), 'Points at the end', '2 for an echo alone, 5 if its hex also holds an animal ' + (R.plays('spirits') ? 'or spirit ' : '') + 'block. Blocks left on the card cost nothing.'],
      ['line', 'A lone brown or red token in a home means just that one token on the ground.'],
      ['note', (R.plays('refuge') ? 'Echoes never go on a refuge. ' : '') + 'Our own reading: nothing stacks on a hex with an echo, and echoes do not count when points are tied.']
    ].concat(MF.ECHO.map(function (c) { return ['row', R.card(c.id), c.name, '2 blocks, 2 or 5 points each']; })) },
    { id: 'gift', title: 'Box: launch gift', size: [110, 90], blocks: [
      ['line', 'An 11th spirit card joins the ten when they are dealt. You still see 2 and keep 1. The switch turns the spirit cards on.'],
      ['row', R.card(43), 'Full Clearing', 'Settled, it scores 2 at the end for each animal block on the 6 hexes around it.'],
      ['row', function () { return '<svg viewBox="0 0 40 44">' + ART.defs('rbp') + ART.pawn('gorilla', 20, 29, 25, 'rbp') + '</svg>'; }, 'Clear pawns', 'They stand for the settled spirits. Looks only.'],
      ['note', 'Our own: the home on this card. We have seen no picture of the printed one. Alone, it adds no sun.']] }
  ];
};

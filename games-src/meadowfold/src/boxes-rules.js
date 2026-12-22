// Rules pages of the extra boxes (one page each), added to the rules book by rules.js.
window.MF_BOXPAGES = function (R) {
  var dry = function (s) { return function () { return R.land(E.cells(s).list.map(function (k) { var p = E.cells(s).pos[k]; return [p[0], p[1], null, null, !MF.FRESH[s][k]]; }))(); }; };
  return [
    { id: 'boxes', title: 'The extra boxes', blocks: [
      ['line', 'Each box has its own switch under <b>Game options</b>. All are off at first. Any mix works, with spirit cards too.'],
      ['row', R.side('C'), '[[valleys|New valleys]]', 'Two more boards: a city valley and a dry one.'],
      ['row', R.card(54), '[[three|Three-colour homes]]', '10 more animals. Their homes may be mirrored.'],
      ['line', 'Turns and the end of the game stay the same. The books say nothing about playing alone with a box: the suns are counted as always.']] },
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
    ].concat(MF.THREE.map(function (c) { return ['row', R.card(c.id), c.name, c.pts.join(', ') + ' points']; })) }
  ];
};

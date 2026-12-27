/* Box x8, the later card box: 30 artifacts, 20 items, 2 deep ruins and a newer side of the Hollow Tree. Facts: content/x8.json (price, points, trip signs, effect); names, words and pictures are ours. Ids = the keys of that file.
   Off until a player turns it on: newGame({x8}). It only mixes cards into the decks and ruin stacks, so it goes with every other box. The effects {st: ..8} run in cards-x8.js; the others are ops of data.js, data-x4.js and data-x5.js.
   New fields: mix = the price may be paid in any mix of coins and compasses · out = what its owner gets when the card is exiled · opt:1 on a first op = the use costs something, so it is offered when the card is bought · {mv:2, lo:1} only to a ruin */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data-x7.js') : root.VD, T = V.kit, g = T.g, UPG = V.UPG, low = { look: 1, low: 1 }, old = V.T5;
  V.T5 = function (o) {
    if (o.b === 'a' && o.to === 'hand' && o.o < 9) return 'buy an artifact for ' + o.o + ' less; it goes to your hand and does nothing yet';
    if (o.mv != null && o.lo) return 'move one of your explorers to a free ruin or deep ruin and dig there';
    return old(o);
  };
  var st = function (name, val, face, say, more) { return Object.assign({ st: name, val: val, face: face, say: say }, more || {}); };
  var step = function (off, val, say) { return st('step8', val, 'climb −', 'climb one step for ' + say + ' less; if your magnifier moved, drop a card for good, otherwise draw a card', { off: off }); };
  var grief = function (o, val, what) { return st('grief8', val, 'per Dread', 'take a Dread card into your hand, then ' + what + ' for each Dread card in your hand and play area, at most 3', Object.assign({ opt: 1 }, o)); };
  var again = st('more8', 1.7, '+1 action', 'you have one more main action this turn'), back = st('shrine8', 0.9, 'back', 'you may take an idol out of a shrine; both can be used again');
  var WHEEL = [[g(1), { x: 1 }], [g(0, 1), { x: 1 }], [g(0, 1, 1)], [{ d: 1 }, g(0, 0, 1)], [{ d: 1 }, { gr: 1 }]];   // the Day Wheel, round 1 to 5
  var A = [
    ['pale-lizard', 'Chalk Lizard', 3, 'p', 2, [step({ tablet: 2 }, 2.2, '2 tablets')], 0, 'x01'],
    ['grief-beads', 'Weeping Beads', 3, 'p', 1, [grief({ up: 1 }, 0.9, 'one step up')], 0, 'x02'],
    ['petal-pipe', 'Petal Pipe', 3, 'p', 1, [{ or: [[{ rf: 1 }], [{ act: 1, l: 1, op: 1 }]] }], 0, 'x03'],
    ['grief-coins', 'Weeping Coins', 3, 'p', 1, [grief({ g: { coin: 1 } }, 0.7, '1 coin')], 0, 'x04'],
    ['hex-hide', 'Hexed Hide', 3, 'p', 2, [g(0, 0, 2), st('back8', 0.2, 'take back', 'you may take a Dread card of your play area back into your hand')], 0, 'x05'],
    ['river-fins', 'River Fins', 2, 'p', 2, [{ tv: ['ship', 'ship'] }, again], 0, 'x06'],
    ['road-pads', 'Road Pads', 2, 'p', 2, [{ tv: ['car', 'car'] }, again], 0, 'x07'],
    ['altar-jewel', 'Red Offering Ring', 4, 'p', 1, [g(0, 0, 0, 0, 1)], 0, 'x08'],
    ['altar-arrow', 'Green Offering Ring', 3, 'p', 1, [g(0, 0, 0, 1)], 0, 'x09'],
    ['fang-skull', 'Fanged Skull', 4, 'p', 2, [{ gx: 1 }, g(0, 0, 0, 2)], 0, 'x10'],
    ['altar-draw', 'Root Offering Ring', 2, 'p', 1, [low], 0, 'x11'],
    ['glass-shard', 'Looking Glass Shard', 4, 'p', 2, [st('full8', 2.7, 'full place', 'take the goods of a camp or ruin where somebody stands')], 0, 'x12'],
    ['night-plumes', 'Night Plumes', 3, 'p', 1, [{ d: 1 }, { load: 'note', g: { arrow: 1 } }], 0, 'x13'],
    ['dark-goblet', 'Dark Goblet', 1, 'p', -1, [g(1), UPG], 0, 'x14'],
    ['dark-token', 'Dark Pendant', 2, 'p', -2, [{ b: 'i', o: 9 }], 0, 'x15'],
    ['dark-paint', 'Dark Paints', 2, 'p', -3, [{ beat: 1 }], 0, 'x16'],
    ['walker-cloak', 'Far Walker Cloak', 5, 'p', 3, [{ mv: 2, lo: 1 }], 0, 'x17'],
    ['smoke-sticks', 'Smoke Sticks', 3, 'p', 1, [{ or: [[{ d: 1 }, { use: 's' }], [{ hand: 1 }, { ex: 1 }, { d: 1 }, { use: 'g' }]] }], 0, 'x18'],
    ['red-plinth', 'Red Plinth', 4, 'p', 2, [{ unset: 1 }, g(0, 0, 0, 0, 1)], 0, 'x19'],
    ['rune-chime', 'Rune Mobile', 2, 'p', 1, [g(0, 0, 1), { gr: 1 }], 0, 'x20'],
    ['hand-rattle', 'Hand Rattle', 3, 'p', 1, [g(0, 0, 0, 1), { gr: 1 }], 0, 'x21'],
    ['grief-stones', 'Weeping Stones', 3, 'p', 1, [grief({ g: { tablet: 1 } }, 1.2, '1 tablet')], 0, 'x22'],
    ['sun-pendant', 'Sun Pendant', 2, 'p', 1, [{ b: 'a', o: 3, to: 'hand' }], 0, 'x23'],
    ['gilt-wing', 'Gilded Wing', 4, 'p', 2, [g(3), st('wing8', 0.6, 'for 1 coin', 'this round a Plane costs you only 1 coin, as often as you like')], 0, 'x24'],
    ['barter-figure', 'Barter Figure', 2, 'p', 1, [UPG, UPG], 0, 'x25'],
    ['blue-bird', 'Blue Bird Figure', 3, 'p', 1, [step({ arrow: 1 }, 2, '1 arrowhead')], 0, 'x26'],
    ['two-face', 'Two Faced Dial', 4, 'p', 2, [{ d: 1 }, low], 0, 'x27'],
    ['clear-ruby', 'Clear Ruby', 3, 'p', 2, [st('calm8', 2.3, 'no Dread:', 'with no Dread card in your play area: gain 1 jewel')], 0, 'x28'],
    ['way-stones', 'Path Markers', 4, 'p', 1, [st('swap8', 3, 'swap 2 ruins', 'two known ruins trade places; then take the goods of one of them')], 0, 'x29'],
    ['wing-mantle', 'Feather Mantle', 2, 'p', 1, [{ tv: ['plane', 'plane'] }, again], 0, 'x30']
  ];
  var I = [
    ['dune-cart', 'Dune Cart', 2, 'cc', 2, [{ tv: ['car'] }, g(0, 1)], 1, 'y01'],
    ['day-wheel', 'Day Wheel', 2, 'ss', 1, [st('wheel8', 2, 'by round', 'by the round. ' + WHEEL.map(function (o, i) { return (i + 1) + ': ' + V.opText(o); }).join('. '))], 0, 'y02'],
    ['crank-bow', 'Crank Bow', 3, 'c', 2, [st('tusk8', 1.5, 'per guard', 'for each guardian you beat or stand beside, up to 3: drop a card for good, or gain 1 compass')], 0, 'y03'],
    ['dig-blade', 'Digging Blade', 2, 'c', 1, [g(0, 0, 0, 1)], 1, 'y04'],
    ['tea-service', 'Tea Service', 2, 's', 2, [{ rf: 1 }, st('tie8', 0.1, 'wins ties', 'whoever owns this card at the end wins a tie')], 0, 'y05'],
    ['sail-wing', 'Sail Wing', 2, 'pp', 1, [{ tv: ['plane'] }, g(0, 1)], 1, 'y06'],
    ['mallet', 'Tent Mallet', 1, 's', 1, [{ x: 1 }, g(1)], 0, 'y07'],
    ['idol-notes', 'Statuette Notes', 3, 's', 1, [{ slot: 1 }], 0, 'y08'],
    ['tabby', 'Camp Tabby', 1, 'c', 1, [{ act: 1, l: 0, oc: 1 }], 0, 'y09'],
    ['pack-beast', 'Woolly Carrier', 4, 'cc', 2, [g(1), { d: 1 }, UPG], 0, 'y10'],
    ['coil-finder', 'Coil Finder', 3, 'cc', 2, [{ or: [[g(3)], [{ b: 'a', o: 2 }]] }], 1, 'y11'],
    ['speed-boat', 'Speed Skiff', 2, 'ss', 2, [{ tv: ['ship'] }, g(0, 1)], 1, 'y12'],
    ['cast-kit', 'Casting Kit', 3, 'c', 1, [g(0, 1, 1), st('kit8', 0.5, 'per beaten', 'this round you gain 1 tablet every time you beat a guardian')], 0, 'y13'],
    ['pup', 'Camp Pup', 2, 's', 1, [{ act: 1, l: 0, un: 1 }], 0, 'y14'],
    ['rung-ladder', 'Rung Ladder', 4, 'cs', 2, [st('ladder8', 3.2, 'one row up', 'take the goods of a known place in the row above one of your explorers; a deep ruin brings 2 Dread cards')], 0, 'y15'],
    ['green-chest', 'Green Chest', 3, 'ss', 1, [{ b: 'i', o: 3 }, low], 0, 'y16'],
    ['camp-pot', 'Camp Pot', 2, 's', 1, [st('gold8', 2, 'gold skill', 'use the gold skill of a helper you or a rival has')], 0, 'y17'],
    ['wax-rubbing', 'Charcoal Rubbing', 2, 'c', 1, [g(0, 1, 1)], 1, 'y18'],
    ['survey-kit', 'Survey Kit', 2, 'ss', 2, [{ go: [], cp: 2, do: 1 }], 0, 'y19'],
    ['glass-gauge', 'Weather Glass', 2, 'c', 1, [st('gauge8', 1.7, 'by cards', 'by the other cards in your play area, pick one you reach. 0: draw a card. 3: gain 1 compass and one step up. 8: gain 2 compasses and one step up')], 0, 'y20']
  ];
  var S1 = [['hollow-tree2', 'Hollow Tree', { coin: 1, compass: 2 }, [{ or: [[g(1, 2)], [{ b: 'i', o: 9 }]] }], 'r22', 1]],
    S2 = [['white-terraces', 'White Terraces', { coin: 1, arrow: 1 }, [back], 'd13'], ['red-colossi', 'Red Colossi', { jewel: 1 }, [back], 'd14']];
  T.add({ item: I, art: A, s1: S1, s2: S2 }, 'x8');
  var C = V.CARDS, ids = function (L) { return L.map(function (r) { return r[0]; }); };
  ['altar-jewel', 'altar-arrow', 'altar-draw'].forEach(function (id) { C[id].mix = 1; C[id].text += ' You may pay its price in any mix of coins and compasses.'; });
  [['dark-goblet', { fear: 1, g: { coin: 1 } }, 'you take a Dread card and gain 1 coin'], ['dark-token', { fear: 1 }, 'you take a Dread card'], ['dark-paint', { fear: 2 }, 'you take 2 Dread cards']].forEach(function (r) { C[r[0]].out = r[1]; C[r[0]].text += ' If it is ever dropped for good, ' + r[2] + '.'; });
  V.X8 = { ITEMS: ids(I), ARTS: ids(A), S1: ids(S1), S2: ids(S2), GUARDS: [], IDOLS: [], HELPERS: [], SWAP: { 'hollow-tree': 'hollow-tree2' }, WHEEL: WHEEL, GAUGE: [[0, [{ d: 1 }]], [3, [g(0, 1), UPG]], [8, [g(0, 2), UPG]]] };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

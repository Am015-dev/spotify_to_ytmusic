// Sea Wing: our own large extra box. Every card, price, effect and tile here is our own design; only the general ideas (tanks, reef animals,
// special schools, action twists) are shared with zoo games of this kind. Used only when a game is started with sets.sea; data.js is not touched
// except for the two tank buildings, the sixth-kind school tiles and the shapes, which nothing asks for while the switch is off.
var WH_SEA = (function () {
  var D = (typeof module !== 'undefined' && typeof require === 'function') ? require('./data.js') : WH_DATA;
  var RT = { TIP: ['+', ' money'], WAVE: ['+', ' appeal'], FAME: ['+', ' reputation'], INVENTIVE: ['+', ' X-token'], SPRINT: ['draw ', ' card'] };
  // id, name, cost, size, tank room, continent, categories, needs, appeal, conservation, reputation, reef effect, ability, its text, more
  function A(id, name, cost, size, tank, cont, cat, req, ap, cp, rp, reef, ab, text, o) {
    var a = { id: id, name: name, cost: cost, size: size, rock: 0, water: 0, req: req || {}, cat: cat, cont: [cont], sp: [{ t: 'aq', n: tank }], std: false, ap: ap, cp: cp, rp: rp, ab: ab ? [{ k: ab[0], v: ab[1] == null ? null : ab[1] }] : [], set: 'sea' };
    if (reef) a.reef = { k: reef[0], v: reef[1] };
    for (var k in o || {}) a[k] = o[k];
    a.text = [text, reef ? 'Reef: ' + RT[reef[0]][0] + reef[1] + RT[reef[0]][1] + '.' : ''].filter(Boolean).join(' ');
    return a;
  }
  var S = ['sea'];
  D.sea = {
    animals: [
      A('a601', 'Ribbon Seahorse', 9, 1, 1, 'aus', S, null, 3, 0, 0, ['TIP', 2]),
      A('a602', 'Lemon Damsel', 11, 1, 1, 'asi', S, null, 4, 0, 0, ['WAVE', 1]),
      A('a603', 'Lantern Jelly', 7, 1, 1, 'eur', S, null, 2, 0, 0, ['TIP', 1]),
      A('a604', 'Cushion Starfish', 6, 1, 1, 'aus', S, null, 2, 0, 0, null, ['INVENTIVE', 1], 'Inventive: Gain 1 X-token.'),
      A('a605', 'Frilly Sea Slug', 12, 1, 1, 'asi', S, { sci: 1 }, 4, 0, 0, ['INVENTIVE', 1]),
      A('a606', 'Button Puffer', 11, 2, 1, 'ame', S, null, 5, 0, 0, null, ['JUMPING', 2], 'Leap: Break marker +2 and gain 2 money.'),
      A('a607', 'Harbour Crab', 8, 1, 1, 'eur', S, null, 3, 0, 0, null, ['DIGGING', 2], 'Rummage: Up to 2 times, swap a hand card for a new one or throw away a display card.'),
      A('a608', 'Curious Octopus', 16, 2, 2, 'asi', S, { sci: 1 }, 6, 0, 0, null, ['PERCEPTION_4'], 'Sharp senses: Turn over 4 deck cards, keep 2.'),
      A('a609', 'Freckled Ray', 17, 3, 2, 'aus', S, null, 6, 0, 0, ['SPRINT', 1]),
      A('a610', 'Meadow Sea Turtle', 19, 3, 2, 'ame', ['sea', 'rept'], null, 6, 0, 1, null, ['SUN_BATHING', 3], 'Sunbathing: Sell up to 3 hand cards for 4 money each.', { sp: [{ t: 'aq', n: 2 }, { t: 'rh', n: 2 }] }),
      A('a611', 'Harbour Seal', 14, 3, 2, 'eur', ['sea', 'pred'], null, 5, 0, 0, null, ['SPRINT', 2], 'Dash: Draw 2 deck cards.', { std: true, water: 1 }),
      A('a612', 'Bowwave Dolphin', 22, 4, 3, 'ame', S, null, 9, 0, 0, null, ['SNAPPING_1'], 'Snap: Take 1 display card.'),
      A('a613', 'Mallet Shark', 24, 4, 3, 'afr', ['sea', 'pred'], { a2: 1 }, 9, 0, 1, null, ['HUNTER', 4], 'Hunter: Turn over 4 deck cards, keep 1 animal.'),
      A('a614', 'Kite Manta', 26, 5, 4, 'aus', S, { sea: 2 }, 9, 1, 0, ['WAVE', 1]),
      A('a615', 'Star Whale Shark', 30, 5, 4, 'afr', S, { sea: 3 }, 10, 1, 1, null, ['FULL_THROATED'], 'Loud call: Wake 1 helper.'),
      A('a616', 'Shore Penguin', 12, 2, 1, 'afr', ['sea', 'bird'], null, 4, 0, 0, null, ['POSTURING', 1], 'Show-off: Place 1 kiosk or pavilion for free.', { std: true, water: 1 })
    ],
    sponsors: [
      { id: 's601', n: 601, name: 'Tide Station', lvl: 4, req: {}, rock: 0, water: 0, icons: ['sci'], ap: 0, cp: 0, rp: 0, text: 'Each sea icon you add to your zoo: 2 money.', kinds: ['PASSIVE'], bld: false, house: [] },
      { id: 's602', n: 602, name: 'Reef Fund', lvl: 5, req: { sea: 1 }, rock: 0, water: 0, icons: ['sea'], ap: 0, cp: 0, rp: 0, text: 'Now: 1 appeal per sea icon in your zoo. End: 1/2 conservation for 4/7 sea icons.', kinds: ['IMMEDIATE', 'ENDGAME'], bld: false, house: [] },
      { id: 's603', n: 603, name: 'Glass Tunnel', lvl: 4, req: {}, rock: 0, water: 1, icons: ['water'], ap: 3, cp: 0, rp: 0, text: 'Build it beside water. End: 1 conservation if your zoo has both tanks.', kinds: ['ENDGAME'], bld: true, house: [] },
      { id: 's604', n: 604, name: 'Harbour Friend', lvl: 3, req: {}, rock: 0, water: 0, icons: [], ap: 0, cp: 0, rp: 1, text: 'Each break: 1 money per sea and water icon in your zoo (max 6).', kinds: ['INCOME'], bld: false, house: [] },
      { id: 's605', n: 605, name: 'Diving School', lvl: 4, req: { rep: 3 }, rock: 0, water: 0, icons: ['sci', 'sea'], ap: 0, cp: 0, rp: 0, text: 'Now: 1 X-token per sea icon in your zoo (max 3).', kinds: ['IMMEDIATE'], bld: false, house: [] }
    ],
    projects: [
      { id: 'p601', name: 'Open Water Trust', kind: 'base', icon: 'sea', slots: [{ cp: 5, rp: 0, need: 5 }, { cp: 3, rp: 0, need: 3 }, { cp: 2, rp: 0, need: 2 }] },
      { id: 'p602', name: 'Back to the Reef', kind: 'release', icon: 'sea', slots: [{ cp: 5, rp: 0, need: 4 }, { cp: 4, rp: 0, need: 3 }, { cp: 3, rp: 0, need: 2 }], out: 1 }
    ],
    finals: [
      { id: 'f601', name: 'Blue Zoo', key: 'sea', th: [2, 4, 6, 7], text: 'Sea icons in your zoo' },
      { id: 'f602', name: 'Busy Paths', key: 'stalls', th: [3, 5, 7, 9], text: 'Kiosks and pavilions in your zoo' }
    ],
    // one lies on the helper board; at each break the next one comes. A zoo may own one of them
    schools: ['bird', 'pred', 'herb', 'rept', 'prim', 'sea'].map(function (k) { return { id: 'u' + k, cat: k, name: { bird: 'Bird', pred: 'Hunter', herb: 'Grazer', rept: 'Reptile', prim: 'Primate', sea: 'Sea' }[k] + ' School', hand: 0, rp: 0, sci: 1 }; }),
    twists: [
      { id: 'tw1', a: 'animals', name: 'Quiet gate', text: 'The first animal of each Animals action costs 2 less.' },
      { id: 'tw2', a: 'animals', name: 'Open day', text: 'The second animal of an Animals action brings 2 appeal more.' },
      { id: 'tw3', a: 'build', name: 'Long arms', text: 'Build has 1 strength more while it lies in slot 1 or 2.' },
      { id: 'tw4', a: 'build', name: 'Good ground', text: 'Each bonus space you cover with a Build action: 2 money.' },
      { id: 'tw5', a: 'cards', name: 'Slow post', text: 'Your Cards action moves the break marker 1 space, not 2.' },
      { id: 'tw6', a: 'cards', name: 'Field notes', text: 'A Cards action at strength 1 or 2 also gives 2 money.' },
      { id: 'tw7', a: 'assoc', name: 'Warm letters', text: 'The reputation task gives 3 reputation, not 2.' },
      { id: 'tw8', a: 'assoc', name: 'Round-up', text: 'Your donations cost 2 money less.' },
      { id: 'tw9', a: 'sponsors', name: 'Big handshake', text: 'Taking money with Sponsors gives 2 money more.' },
      { id: 'tw10', a: 'sponsors', name: 'Thank-you card', text: 'The first sponsor of each Sponsors action gives 1 appeal.' }
    ]
  };
  // two small boxes, ours as well: Guests (three cards for the zoo deck) and New Maps (two zoo maps with their own power)
  D.guests = {
    animals: [{ id: 'a651', name: 'Speckled Hen', cost: 9, size: 1, rock: 0, water: 0, req: {}, cat: ['pet'], cont: [], sp: [{ t: 'pz', n: 1 }], std: false, ap: 0, cp: 0, rp: 0, set: 'guests',
      ab: [{ k: 'PETTING_ZOO_ANIMAL', v: null }, { k: 'SPRINT', v: 1 }], text: 'Farm friend: 3 appeal for each farm friend icon in your zoo. Dash: Draw 1 deck card.' }],
    sponsors: [
      { id: 's651', n: 651, name: 'School Trip', lvl: 4, req: {}, rock: 0, water: 0, icons: [], ap: 0, cp: 0, rp: 1, text: 'Now: 1 appeal for each different animal kind in your zoo. Each break: 2 money.', kinds: ['IMMEDIATE', 'INCOME'], bld: false, house: [] },
      { id: 's652', n: 652, name: 'Merry-Go-Round', lvl: 5, req: {}, rock: 0, water: 0, icons: [], ap: 3, cp: 0, rp: 0, text: 'Build it in your zoo. End: 1 conservation if 4 of your other buildings touch it.', kinds: ['ENDGAME'], bld: true, house: [] }]
  };
  D.newMaps = [
    { id: 'K', name: 'Ferry Steps', tag: 'advanced', ability: 'ferry', rows: ['..R...WW.', '.....WW..', '..2.WW...', '.......R.', '.2WW..R..', '..W....2.', '-.-.-R-.-'], zones: ['aaammmsss', 'aaammmsss', 'aaammmsss', 'uuummmsss', 'uuuueeess', 'uuuueeeee', '-u-u-e-e-'], bonus: { '0,4': 'card', '1,8': 'x', '3,0': 'm5', '2,7': 'rep', '5,4': 'clever', '4,8': 'x', '5,0': 'card', '1,1': 'm5', '6,7': 'kiosk' },
      left: ['isnap', 'ienc2', 'im5', 'zone', 'worker', 'm12', 'x3'], zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', 'cp1'], helperBonus: 'cp1' },
    { id: 'L', name: 'Old Quarry', tag: 'advanced', ability: 'quarry', rows: ['W........', '.W..RR...', '....R.R..', '..2.RR...', '.....2..W', '.R.....WW', '-R-.-.-.-'], bonus: { '0,3': 'x', '2,1': 'm5', '2,5': 'card', '1,7': 'rescue', '4,3': 'rep', '3,8': 'm5', '5,5': 'clever', '4,0': 'm5', '6,5': 'x' },
      left: ['isnap', 'ienc2', 'im5', 'rep2', 'worker', 'm12', 'x3'], zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', 'cp1'], helperBonus: null }];
  D.buildings.tank2 = { size: 2, cost: 4, side: 1, cap: 2, once: true, set: 'sea' };
  D.buildings.tank5 = { size: 5, cost: 10, side: 1, cap: 6, once: true, set: 'sea' };
  D.shapes.tank2 = [[0, 0], [1, 0]]; D.shapes.tank5 = [[0, 0], [1, 0], [-1, 0], [0, 1], [-1, 1]]; D.shapes.s603 = [[0, 0], [1, 0], [2, -1]]; D.shapes.s652 = [[0, 0], [1, 0], [0, 1]];
  return D.sea;
})();
if (typeof module !== 'undefined') module.exports = WH_SEA;

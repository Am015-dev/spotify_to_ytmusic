/* Box x7, "night and day temples": a board with two sides, each with its own camps, trips and climb; 2 ruins, 2 deep ruins, 4 guardians, 8 helpers, 10 idols, 6 extras, 24 day tiles, 28 dark tablets, 4 lanterns, 2 crew tiles.
   Read from the public pictures of both boards and pieces and the rule book (23 Dec 2026); names, words and pictures are ours. The last field is the neutral number in x7-test.js. Off by default: newGame({x7, track:'night'|'day'}).
   New effect: {dark:1} a dark tablet (from the supply; when it is empty a normal one). New price: {gx:1} on a way in the rock = turn down a guardian gift.
   A climb of this box is a whole board: CAMP (cost2 = the trip of the second space), SLOT1, SLOT2, DARK (what a trip there may bring besides), xc = more goods for a discovery in that row of ruins.
   sp fields besides those of data-x4.js: g, n = this stone's own gifts; vg, vn = its own points; tt = a day tile that can be bought here. ALTAR r = a marker on that step or higher reaches it. low/buy = which temple tiles from which step. WAY = ways into the rock. l = what the lantern gets. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data-x5.js') : root.VD, T = V.kit, g = T.g, pay = T.pay, UPG = V.UPG, low = { look: 1, low: 1 }, old = V.T5, tv = function (t) { return { tv: t.split(' ') }; }, or = function (a, b) { return { or: [a, b] }; };
  V.T5 = function (o) { return o.dark ? 'gain a dark tablet' : old(o); };
  var GU = [
    ['thorn-mantis', 'Thorn Mantis', { compass: 1, arrow: 1 }, 'c', [tv('car car')], 'g24'], ['crested-lory', 'Crested Lory', { jewel: 1 }, '', [{ d: 1 }], 'g25', 1],
    ['cinder-spider', 'Cinder Spider', { tablet: 1 }, 'bb', [g(1)], 'g26'], ['gulf-serpent', 'Gulf Serpent', { compass: 1, arrow: 1 }, 's', [tv('ship ship')], 'g27']
  ];
  var S1 = [['river-arch', 'River Arch', { compass: 1 }, [{ use: 'g' }], 'r20'], ['gilded-stones', 'Gilded Stones', { coin: 1, tablet: 1 }, [{ use: 's' }], 'r21']],
    S2 = [['ruby-spire', 'Ruby Spire', { jewel: 1 }, [{ use: 'g' }], 'd11'], ['serpent-gate', 'Serpent Gate', { arrow: 2 }, [{ use: 's' }], 'd12']], CC = [or([g(1)], [g(0, 1)])];
  var ID = [['idol-finch', 'Finch Idol', [g(1)]], ['idol-seal', 'Seal Idol', [g(0, 1)]], ['idol-mole', 'Mole Idol', [g(0, 0, 1)]], ['idol-otter', 'Otter Idol', [{ x: 1 }]], ['idol-stag', 'Stag Idol', [UPG]], ['idol-boa', 'Boa Idol', [{ gr: 1 }]], ['idol-jay', 'Jay Idol', [{ fear: 1 }, g(0, 0, 0, 1)]], ['idol-pika', 'Pika Idol', CC], ['idol-tern', 'Tern Idol', CC], ['idol-yak', 'Yak Idol', CC]];
  var AS = [
    ['h-painter', 'Basil', 'painter', [UPG], [g(0, 0, 2)]], ['h-racer', 'Dita', 'racer', [or([g(1)], [tv('car')])], [or([g(0, 2)], [tv('car car')])]],
    ['h-lookout', 'Corin', 'lookout', [g(0, 1)], [low]], ['h-climber', 'Freya', 'climber', [or([g(0, 1)], [tv('boot')])], [{ pt: ['boot'] }, g(0, 0, 0, 0, 1)]],
    ['h-photo', 'Zola', 'photographer', [g(0, 0, 1)], [g(0, 0, 0, 1)]], ['h-charmer', 'Silas', 'snake charmer', [{ fear: 1 }, g(0, 0, 0, 1)], [{ x: 1 }, g(0, 0, 1)]],
    ['h-flyer', 'Pip', 'flyer', [or([g(1)], [tv('boot')])], [g(0, 1), tv('plane')]], ['h-ferry', 'Manu', 'ferryman', [or([g(1)], [tv('ship')])], [or([g(0, 2)], [tv('ship ship')])]]
  ];
  // the camps of the two boards; b = the trip of the second space
  var camp = function (id, name, b, rew, more, use) { V.SITE[id] = { id: id, lvl: 0, name: name, rew: rew, use: use, more: more || [] }; return { id: id, name: name, cost: ['boot'], b: b.split(' '), rew: rew, use: use }; };
  var NC = [camp('n-drop', 'Supply Drop', 'car', { coin: 2 }), camp('n-gate', 'Stone Gate', 'car', { compass: 2 }), camp('n-idolrock', 'Harbour Rock', 'plane', { tablet: 2 }), camp('n-basalt', 'Basalt Falls', 'ship', { arrow: 1 }), camp('n-dusk', 'Dusk Towers', 'ship', { jewel: 1 }, [])],
    DC = [camp('d-canyon', 'Red Canyon', 'car', { coin: 1 }, [{ idf: 1 }]), camp('d-pine', 'Old Pine', 'car', { compass: 2 }), camp('d-court', 'Green Court', 'boot boot', { tablet: 2 }), camp('d-lily', 'Lily Cave', 'ship', { coin: 1, arrow: 1 }, [{ fear: 1 }]), camp('d-melon', 'Geode Falls', 'ship', { jewel: 1 }, [], 1)];
  V.SITE['n-dusk'].pays = { coin: 1 };   // a coin for the jewel
  var dk = { dark: 1 }, so = { so: 1 }, sp = function (cost, from, o) { return Object.assign(T.c(cost, from), o || {}); };
  var NIGHT = { id: 'night', x7: 1, dark: 1, name: 'Night temple', TOP: 8, pool: ['7'], CAMP: NC,
    SLOT1: [['ship'], ['car'], ['car'], ['boot', 'boot'], ['ship'], ['ship'], ['car'], ['plane']], SLOT2: [['ship', 'ship'], ['car', 'ship'], ['car', 'car'], ['boot', 'car', 'ship']],
    DARK: { 2: [{ u: [dk] }], 8: [or([pay(1), dk], [])], 12: [or([{ fear: 1 }, dk], [])], 16: [dk] }, MINUS: [0, 1, 2, 2, 3, 3, 4, 5],
    ALTAR: [{ r: 2, vp: 2 }, { r: 3, vp: 2 }, { r: 4, vp: 3 }, { r: 6, vp: 3 }, { r: 7, vp: 4 }], buy: { 6: 3, 7: 3 },
    GLASS_VP: [0, 1, 3, 5, 8, 12, 15, 20, 31], NOTE_VP: [0, 0, 3, 4, 8, 11, 17, 22, 22], ARRIVE: [31, 29, 28, 27], TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
      { sp: [sp({ compass: 1, arrow: 1 }, [0]), sp({ tablet: 2 }, [0], { tr: ['boot'], same: 0 })], g: [g(1)], n: [so] },
      { sp: [sp({ arrow: 1 }, [0], { use: 1, g: [{ x: 1 }], n: [{ d: 1 }] }), sp({ jewel: 1 }, [0], { g: [dk], n: [dk] })], g: [dk], n: [dk] },
      { sp: [sp({ tablet: 1, jewel: 1 }, [0], { tile: 1, g: [dk], n: [so] }), sp({ tablet: 2, arrow: 1 }, [1], { tile: 1, g: [g(0, 1)], n: [so] })], g: [g(0, 1)], n: [so] },
      { sp: [sp({ tablet: 1, arrow: 1, jewel: 1 }, [0], { tile: 1, g: [so], n: [{ vol: 1 }], lx: 17 }), sp({ compass: 1, tablet: 1, idol: 1 }, [1], { g: [dk], n: [{ act: 1, l: 0 }], vg: 9, vn: 8, lx: 85 }), sp({ arrow: 1, jewel: 1 }, [1], { tr: ['boot'], same: 0, lx: 51 })], g: [so], n: [{ vol: 1 }] },
      { sp: [sp({ tablet: 1, arrow: 1 }, [0], { tr: ['plane'], g: [{ d: 1 }], n: [UPG], vg: 12, vn: 11 }), sp({ tablet: 2, jewel: 1 }, [0], { g: [dk], n: [dk], vg: 12, vn: 11 }), sp({ coin: 1, tablet: 1, jewel: 1 }, [1], { tile: 1, g: [so], n: [g(0, 2)], vg: 11, vn: 12 })], g: [dk], n: [dk] },
      { sp: [sp({ coin: 1, tablet: 1, arrow: 1 }, [0], { tr: ['boot'], g: [{ x: 1 }, dk], n: [so], vg: 14, vn: 16, lx: 19 }), sp({ arrow: 1, jewel: 1 }, [1], { g: [{ gr: 1 }], n: [so], vg: 15, vn: 17, lx: 55 }), sp({ coin: 1, arrow: 1, jewel: 1 }, [2], { same: 1, lx: 86 })], g: [{ gr: 1 }], n: [so] },
      { sp: [sp({ coin: 1, arrow: 1, jewel: 1 }, [0]), sp({ tablet: 1, arrow: 2 }, [1], { same: 0 })], g: [dk], n: [UPG, UPG] },
      { sp: [sp({ jewel: 3 }, [0])], g: [], n: [] }
    ] };
  NIGHT.TEMPLE = V.BOARDS[1].TEMPLE;
  var tt = function (vp, c, tr, np) { return { vp: vp, cost: Object.assign({}, c, tr ? (function (o) { o[tr] = 1; return o; })({}) : {}), np: np || 0 }; };
  var DAY = { id: 'day', x7: 1, day: 1, name: 'Day temple', TOP: 10, pool: [], pool2: { '7.0': 4, '9.0': 3 }, CAMP: DC, xc: { coin: 2 }, buy: { 5: 3, 7: 1, 9: 0, 8: 1, 6: 3 },
    SLOT1: [['car'], ['car'], ['ship'], ['ship'], ['boot', 'boot'], ['car'], ['ship'], ['plane']], SLOT2: [['car', 'car'], ['boot', 'plane'], ['car', 'ship'], ['ship', 'ship']],
    GLASS_VP: [0, 1, 2, 3, 4, 8, 11, 16, 20, 25, 25], NOTE_VP: [0, 0, 1, 1, 2, 7, 9, 12, 16, 18, 18], ARRIVE: [25, 25, 25, 25],
    TEMPLE: [{ vp: 10, cost: { tablet: 2, jewel: 1, arrow: 1 } }, { vp: 5, cost: { tablet: 2, jewel: 1 } }, { vp: 5, cost: { jewel: 1, arrow: 1 } }, { vp: 1, cost: { tablet: 2 } }, { vp: 1, cost: { arrow: 1 } }, { vp: 3, idol: 1, cost: { jewel: 1 } }],
    WAY: [{ r: 3, n: 0, d: 'left', cost: {}, gx: 1, vp: 1 }, { r: 4, n: 0, d: 'right', cost: { boot: 1 }, vp: 1 }, { r: 5, n: 0, d: 'left', cost: { tablet: 1 }, vp: 1 }, { r: 7, n: 0, d: 'right', cost: { coin: 1, arrow: 1 }, vp: 5 }, { r: 9, n: 0, d: 'left', cost: { plane: 1 }, idol: 1 }, { r: 9, n: 0, d: 'left', cost: { plane: 1 }, idol: 1, np: 3 }],
    TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [], l: [] },
      { sp: [sp({ compass: 1, arrow: 1 }, [0], { tt: tt(1, { tablet: 1 }) }), sp({ jewel: 1 }, [0], { tt: tt(1, { compass: 1 }) })], g: [g(1)], l: [{ act: 1, l: 0 }], n: [so] },
      { sp: [sp({ compass: 1, tablet: 2 }, [0], { tile: 3, lx: 15 }), sp({ jewel: 1 }, [0], { tt: tt(5, { jewel: 1 }) }), sp({ tablet: 1, arrow: 1 }, [1], { same: 1 })], g: CC, l: [so], n: [g(2)] },
      { sp: [sp({ tablet: 1, arrow: 1 }, [0, 1], { tt: tt(5, { arrow: 1 }, 'boot') }), sp({ tablet: 2 }, [1], { use: 1, tt: tt(10, { arrow: 1, jewel: 1 }) })], g: [{ use: 's', und: 1 }], l: [{ d: 1 }, g(1)], n: [so] },
      { sp: [sp({ jewel: 1 }, [0, 1], { tt: tt(10, { tablet: 1, arrow: 1, jewel: 1 }, null, 3) })], g: [g(0, 1)], l: [{ x: 1 }, g(0, 1)], n: [so] },
      { sp: [sp({ compass: 1, idol: 1 }, [0], { tr: ['boot'], tt: tt(1, {}, 'plane') }), sp({ tablet: 2, jewel: 1 }, [0], { tt: tt(5, { arrow: 1 }, 'plane') })], g: [{ d: 1 }], l: [{ rf: 1 }], n: [g(0, 1)] },
      { sp: [sp({ coin: 1, compass: 1, arrow: 1 }, [0], { tile: 1 }), sp({ jewel: 1 }, [0, 1], { use: 1, tt: tt(10, { tablet: 3, jewel: 1 }) }), sp({ coin: 1, arrow: 1 }, [1], { tr: ['boot'], tile: 1 })], g: [{ rf: 1 }], l: [g(0, 1), UPG], n: [{ d: 1 }, g(1)] },
      { sp: [sp({ compass: 1, tablet: 2, arrow: 1 }, [0, 1]), sp({ arrow: 1, jewel: 1 }, [1, 2], { same: 0 })], g: [{ gr: 1 }], l: [{ gr: 1 }, { gr: 1 }], n: [g(0, 0, 0, 1)] },
      { sp: [sp({ compass: 1, jewel: 1 }, [0], { tt: tt(5, { tablet: 1, jewel: 1 }) }), sp({ coin: 1, compass: 1, tablet: 2 }, [0], { tt: tt(5, { arrow: 2 }) })], g: [g(0, 1)], l: [g(0, 2)], n: [UPG] },
      { sp: [sp({ tablet: 1, arrow: 2 }, [0, 1]), sp({ tablet: 2, jewel: 1 }, [1], { same: 0 })], g: [{ b: 'a', o: 2 }], l: [{ b: 'a', o: 3 }], n: [{ b: 'a', o: 9 }] },
      { sp: [sp({}, [], { off: 99 })], g: [], n: [], l: [] }   // the temple itself: nobody stands there, its tiles are bought from step 5 on
    ] };
  T.add({ guard: GU, s1: S1, s2: S2, idol: ID, help: AS }, 'x7');
  // six more extras, two of a kind; numbers 18 to 23 in V.TILES, used only with this box
  V.TILES.push(CC, CC, [{ use: 's' }], [{ use: 's' }], [{ gr: 1 }], [{ gr: 1 }]);
  V.RIVALX = (V.RIVALX || []); V.RIVALX.push({ id: 'rv-night', name: 'Altars', a: 'altar', l: 'left', b: 'left', f: 'left' }, { id: 'rv-day', name: 'Temple tile', a: 'daytile', l: 'right', b: 'right', f: 'right' });
  var ids = function (L) { return L.map(function (r) { return r[0]; }); };
  V.X7 = { GUARDS: ids(GU), S1: ids(S1), S2: ids(S2), IDOLS: ids(ID), HELPERS: ids(AS), ITEMS: [], ARTS: [], TILES: 6, ALT: { 2: [0, 1], 3: [1, 0], 4: [1, 1], 5: [1, 1] } };   // ALT: what the crew's night tile does, by round: [use the highest altar, fill the lowest empty one]
  V.CLIMBS.night = NIGHT; V.CLIMBS.day = DAY;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

/* Box x5, "the second story and two more temples": 21 items, 13 artifacts, 3 guardians, 5 places with encounter cards, 8 idols, 4 helpers, 56 encounters (six decks), 2 climbs, reporter and tinkerer with their decks and boards, 2 simple leaders.
   Read one by one from the public pictures of the pieces and the rule book (22 Dec 2026); names, words and pictures are ours. The last field is the neutral number in x5-test.js. Off by default: newGame({x5, leaders, track}).
   More effects, on top of the lists in data.js and data-x4.js:
   {fb:1} a Dread card of my play area back into the hand · {fd:1, l:0, bot:1} to a camp, but use the lowest ruin of the stack · {sig:'ship', of:ops} only with an explorer at a place of that sign · {pick:'book'|'beat', of} as many as notebook steps (1, 3, 5) / guardians beaten
   {spec:1} artifacts may be bought from the dropped cards this round · {lamp:1} places bring me no Dread this round · {load:'glass'|'note', g:{}} goods lie on a marker until it moves · {stick:1} to a camp, a Boot paid, then a camp beside it too
   {ups:1} one step up for each idol in a shrine · {tale:1} any guardian gift may be a tablet this round · {bare:[ops, ops]} first list when the hand is empty · {sift:2} the whole deck: keep up to 2, Dread goes back, the rest to the play area (back:1 = shuffled back)
   {gxc:1} turn down a guardian gift, gain his price · {ifb:[ops, ops]} first list with an unused guardian gift · {end:1, plus:1} pass, one card more next round · {act:.., gd:1} only with a guardian, op:1 only where a rival stands, tw:1 twice, nb:i only beside camp i
   {enc:k} an encounter of deck k · {look:3, ord:1} keep one, the rest back in any order · {look:4, keep:2} keep two, the rest to the play area · {peekg:1} look at the next guardian, he may be put at my place · {strew:1} a coin at two places for me · {twice:1} a guardian gift, twice
   {fear:1, top:1} Dread on top of the deck · {mv:1, only:1, ig:1} to a ruin, others there do not matter · {crate:3} three items leave the stack: take one or a jewel · {gw:1} a guardian at the last camp · {tire:1} pay: a ready helper rests · {slate:n} tablets for artifacts only · {flint:n} arrowheads for the climb only
   {go:.., do:1} discover only · {take2:1} a temple tile worth 2 · {gid:1} a spare idol · {feat:1} write a feature · {shove:1} a waiting helper goes under his stack · {gear:'s'|'g'} turn the wheel · {cog:1} a gold cog · {mates:3} only with 3 helpers
   {cham:'3.0'} an idol onto a pedestal · {idp:3} pick an idol of that stack · {hid:1} a place behind the water · {xa:1} pay: an artifact leaves the game */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data-x4.js') : root.VD, T = V.kit, g = T.g, pay = T.pay, UPG = V.UPG, low = { look: 1, low: 1 };
  var I = [
    ['jinx-coin', 'Jinxed Coin', 1, 's', 1, [g(2), { or: [[{ fb: 1 }]] }], 0, 'i59'],
    ['pail', 'Tin Pail', 1, 's', 1, [low], 0, 'i60'],
    ['mad-needle', 'Mad Needle', 1, 'cc', 1, [{ fd: 1, l: 0, bot: 1 }], 0, 'i61'],
    ['shard-spear', 'Shard Spear', 1, 'c', 1, [{ or: [[{ x: 1 }, { x: 1 }], [{ ex: 1 }, g(0, 0, 0, 1)]] }], 0, 'i62'],
    ['leaf-parcel', 'Leaf Parcel', 1, 'p', 1, [{ ex: 1 }, { u: [{ b: 'i', o: 9, to: 'hand' }] }], 0, 'i63'],
    ['fizz', 'Fizzy Drink', 1, 'ss', 1, [{ ex: 1 }, g(0, 1), { rf: 1 }], 0, 'i64'],
    ['rowboat', 'Striped Rowboat', 2, 'ss', 2, [g(0, 1), { sig: 'ship', of: [g(0, 1)] }], 1, 'i65'],
    ['old-chart', 'Old Chart', 2, 's', 1, [{ ex: 1 }, low, g(0, 2)], 0, 'i66'],
    ['calm-drops', 'Calming Drops', 2, 's', 1, [{ or: [[{ rf: 1 }, { x: 1 }], [{ ex: 1 }, { beat: 1 }]] }], 0, 'i67'],
    ['beast-notes', 'Beast Sketches', 2, 'c', 1, [{ per: 'guard', g: { tablet: 1 }, max: 3 }], 0, 'i68'],
    ['signal-gun', 'Signal Pistol', 2, 'pc', 1, [{ ex: 1 }, { x: 1 }, g(0, 1), { tv: ['plane'] }], 1, 'i69'],
    ['field-radio', 'Field Radio', 2, 'cs', 1, [{ use: 'g', und: 1 }], 0, 'i70'],
    ['blue-diary', 'Blue Diary', 2, 'ps', 1, [{ pick: 'book', of: [[{ d: 1 }], [{ x: 1 }], [g(0, 1)]] }], 0, 'i71'],
    ['motorbike', 'Motorbike', 2, 'cc', 2, [g(0, 1), { sig: 'car', of: [g(0, 1)] }], 1, 'i72'],
    ['red-saddle', 'Red Saddle', 3, 'c', 2, [{ or: [[{ gr: 1 }, { x: 1 }], [{ gx: 1 }, g(0, 3)]] }], 0, 'i73'],
    ['basket-cart', 'Basket Cart', 3, 'cc', 1, [{ pick: 'beat', of: [[{ gr: 1 }], [{ x: 1 }], [g(1)], [g(0, 1)]] }], 0, 'i74'],
    ['goggles', 'Round Goggles', 3, 'ss', 2, [g(0, 1, 1), { spec: 1 }], 0, 'i75'],
    ['patched-plane', 'Patched Plane', 3, 'pp', 2, [{ bk: 1 }], 0, 'i76'],
    ['cave-lamp', 'Cave Helmet', 3, 'c', 3, [g(1, 1), { lamp: 1 }], 1, 'i77'],
    ['gem-loupe', 'Gem Loupe', 3, 'c', 1, [{ load: 'glass', g: { jewel: 1 } }], 0, 'i78'],
    ['cane', 'Walking Cane', 3, 'bb', 1, [{ stick: 1 }], 0, 'i79']
  ];
  var A = [
    ['owl-figure', 'Owl Figure', 4, 'p', 2, [{ or: [[g(0, 0, 3)], [{ ups: 1 }]] }], 0, 'a48'],
    ['first-tale', 'The First Tale', 4, 'p', 2, [g(0, 0, 0, 0, 1), { tale: 1 }], 0, 'a49'],
    ['dusk-cloak', 'Dusk Cloak', 4, 'p', 2, [{ bare: [[{ d: 2 }], [g(0, 0, 0, 0, 1)]] }], 0, 'a50'],
    ['night-head', 'Night Head', 4, 'p', 1, [{ sift: 2 }], 0, 'a51'],
    ['holy-branch', 'Holy Branch', 3, 'p', 2, [{ gxc: 1 }], 0, 'a52'],
    ['lodestone', 'Lodestone', 3, 'p', 1, [g(0, 0, 0, 1), { or: [[pay(1), g(0, 1), { or: [[pay(1), g(0, 1), { or: [[pay(1), g(0, 1)]] }]] }]] }], 0, 'a53'],
    ['claw-gift', 'Gift of the Claw', 3, 'p', 1, [{ ifb: [[g(0, 0, 0, 0, 1)], [g(0, 0, 0, 1), { gr: 1 }]] }], 0, 'a54'],
    ['round-calendar', 'Round Calendar', 3, 'p', 1, [{ act: 1, l: 0 }, { or: [[{ end: 1, plus: 1 }]] }], 0, 'a55'],
    ['flint-feather', 'Flint Feather', 3, 'p', 1, [{ d: 1 }, g(0, 0, 1), { load: 'note', g: { tablet: 1 } }], 0, 'a56'],
    ['king-rod', 'King\'s Rod', 3, 'p', 1, [{ or: [[g(0, 0, 0, 1)], [{ hand: 1 }, { ex: 1 }, { b: 'a', o: 9 }]] }], 0, 'a57'],
    ['small-beast', 'Hatched Beast', 3, 'p', 1, [{ or: [[g(0, 2)], [{ act: 1, l: 1, gd: 1 }]] }], 0, 'a58'],
    ['wake-gong', 'Waking Gong', 2, 'p', 1, [{ or: [[g(2)], [{ hand: 1 }, { gr: 1 }, { gr: 1 }, { gr: 1 }]] }], 0, 'a59'],
    ['odd-egg', 'Odd Egg', 1, 'p', 1, [{ or: [[{ hand: 1 }, { ex: 1 }, g(1), { beat: 1 }]] }], 0, 'a60']
  ];
  var GU = [
    ['slate-cat', 'Slate Cat', { arrow: 2 }, '', [{ d: 1 }], 'g21'],
    ['plume-mother', 'Plumed Mother', { compass: 2 }, '', [{ pt: ['boot'] }, g(0, 0, 0, 1)], 'g22', 1],
    ['ridge-wing', 'Ridge Wing', { tablet: 2 }, 'p', [g(0, 1)], 'g23']
  ];
  var S1 = [
    ['weeping-face', 'Weeping Face', { compass: 1 }, [{ enc: 1 }], 'r16'], ['twin-watchers', 'Twin Watchers', { coin: 1, compass: 1 }, [{ enc: 2 }], 'r17'],
    ['pale-pillar', 'Pale Pillar', { tablet: 1 }, [{ enc: 3 }], 'r18'], ['spray-tower', 'Spray Tower', { arrow: 1 }, [{ enc: 4 }], 'r19']
  ];
  var S2 = [['black-crags', 'Black Crags', { jewel: 1 }, [{ fear: 1 }, { enc: 5 }], 'd10']];
  var FT = [{ fear: 1 }, g(0, 0, 2)], ID = [['idol-hare', 'Hare Idol', [{ d: 1 }]], ['idol-fox', 'Fox Idol', [{ gr: 1 }]], ['idol-newt', 'Newt Idol', FT], ['idol-hen', 'Hen Idol', [{ d: 1 }]], ['idol-lynx2', 'Jackal Idol', [{ gr: 1 }]], ['idol-toad', 'Toad Idol', FT], ['idol-ibis', 'Ibis Idol', [{ take2: 1 }]], ['idol-kite', 'Kite Idol', [{ take2: 1 }]]];
  var AS = [
    ['h-tamer', 'Leilani', 'tamer', [g(0, 1)], [g(1), { gr: 1 }]],
    ['h-surveyor', 'Emil', 'surveyor', [{ or: [[g(0, 0, 1)], [{ tv: ['car'] }]] }], [g(0, 1), { tv: ['car'] }]],
    ['h-diver', 'Kenji', 'diver', [{ x: 1 }], [{ d: 1 }]],
    ['h-captain', 'Adaeze', 'captain', [{ or: [[UPG], [{ tv: ['ship'] }]] }], [g(0, 1), { tv: ['ship'] }]],
    ['h-rusty', 'Pim', 'monkey', [{ gear: 's' }], [{ gear: 'g' }]]
  ];
  // ---- encounters: [id, name, left (at once), right (kept), is the right one a free action, story sign left, right]. Signs: h heart, m mask, t hat, g gold, p paw, d drop, f feather, s stone (they matter in the story only).
  var act = function (l, o) { return Object.assign({ act: 1, l: l }, o || {}); }, gid = { gid: 1 }, F = { fear: 1 }, ENC = {
    1: [['e11', 'Quarrel over a Map', [{ x: 1 }, g(0, 0, 1)], [{ p: { tablet: 1 } }, act(1)], 0, 'm', 'h'], ['e12', 'Swaying Bridge', [g(0, 1), UPG], [{ look: 3, ord: 1 }], 0, 'm', 'f'], ['e13', 'Flower Shrine', [g(1), UPG], [{ x: 1 }, g(0, 1), { peekg: 1 }], 0, 'g', 'f'],
      ['e14', 'Empty Mine', [g(2), { strew: 1 }], [{ rd: { tablet: 2 } }], 0, 'g', 'm'], ['e15', 'Ape Cave', [F, g(0, 0, 0, 0, 1)], [{ b: 'i', o: 1, to: 'hand' }], 0, 'g', 'f'], ['e16', 'Wrecked Camp', [{ d: 1 }, g(0, 0, 1)], [pay(0, 1), { beat: 1 }], 0, 'm', 'f'],
      ['e17', 'Two at the Fire', [g(0, 0, 2)], [{ sw: 1 }], 0, 'm', 'h'], ['e18', 'River Gold', [g(3)], [{ use: 'g', und: 1 }], 0, 'g', 'h'], ['e19', 'Black Cairn', [F, g(1, 0, 0, 1)], [{ bk: 1 }], 0, 'g', 'h'], ['e1a', 'Camp Dog', [act(0, { oc: 1 })], [{ pt: ['boot'] }, act(1, { op: 1 })], 0, 'h', 'f']],
    2: [['e21', 'Watchers Watched', [F, F, g(0, 0, 0, 0, 1)], [{ pt: ['boot'] }, { gr: 1 }, { x: 1 }], 1, 'm', 'p'], ['e22', 'Feathered Friend', [g(0, 0, 1)], [{ p: { tablet: 1 } }, { mv: 0 }], 0, 's', 'p'], ['e23', 'Bones in the Sand', [F, { d: 1 }, g(1)], [{ twice: 1 }], 1, 'g', 'p'],
      ['e24', 'The Nest', [pay(1), { x: 1 }, g(0, 1)], [F, { b: 'a', o: 2 }], 0, 'f', 's'], ['e25', 'Careless Campers', [{ d: 1 }], [pay(1), act(0)], 0, 'm', 'h'], ['e26', 'Night Storm', [F, g(0, 0, 0, 1)], [F, { bk: 1 }], 0, 's', 'd'],
      ['e27', 'Paperwork', [{ use: 's', und: 1 }], [{ u: [g(0, 0, 0, 1)] }], 1, 'h', 's'], ['e28', 'Frog Stone', [F, g(0, 0, 2)], [{ pt: ['boot'] }, { use: 'g' }], 0, 'f', 'h'], ['e29', 'Hide Map', [g(0, 1)], [{ or: [[{ go: ['car'], do: 1 }], [{ go: ['ship'], do: 1 }]] }], 0, 'g', 'f'], ['e2a', 'Painted Wall', [F, act(0, { un: 1 })], [{ p: { arrow: 1 } }, g(0, 0, 3)], 1, 'm', 'd']],
    3: [['e31', 'Beast at the Pool', [F, { d: 2 }], [{ gr: 1 }, g(0, 1)], 1, 'd', 'p'], ['e32', 'Old Lair', [{ d: 1 }, { x: 1 }], [{ beat: 1 }, { fear: 1, top: 1 }], 0, 'd', 'p'], ['e33', 'Hall of Skulls', [F, { b: 'a', o: 9, to: 'hand' }], [{ u: [{ x: 1 }, g(0, 2)] }], 1, 'd', 'f'], ['e34', 'Carved Tunnel', [F, g(0, 0, 3)], [low, g(1)], 1, 'd', 'm'],
      ['e35', 'The Sleeper', [F, g(1, 0, 0, 1)], [{ b: 'a', o: 2 }], 0, 'g', 'p'], ['e36', 'Beasts in Council', [{ ifb: [[g(0, 2)], [g(1), UPG]] }], [{ x: 1 }, { x: 1 }], 1, 'p', 'h'], ['e37', 'Red Trunk', [g(0, 1, 1)], [F, { b: 'i', o: 2 }, { d: 1 }], 0, 'h', 'm'], ['e38', 'Tunnel Map', [act(0, { un: 1 })], [{ pt: ['boot'] }, act(1, { gd: 1 })], 0, 'g', 'f']],
    4: [['e41', 'Star Ceiling', [g(0, 0, 1)], [{ u: [g(1), UPG] }], 1, 's', 'g'], ['e42', 'Still Pool', [{ x: 1 }], [{ pt: ['boot'] }, { rf: 1 }], 1, 'd', 'h'], ['e43', 'Lucky Fall', [F, g(0, 0, 0, 1)], [{ tire: 1 }, g(0, 0, 2)], 1, 's', 'g'], ['e44', 'Sweet Water', [{ d: 1 }], [{ pt: ['boot'] }, { mv: 0 }], 0, 'd', 'p'], ['e45', 'Hall of Beasts', [g(0, 1)], [{ gr: 1 }], 1, 's', 'p'],
      ['e46', 'A Short Swim', [{ idf: 1 }], [{ pt: ['ship'] }, g(3)], 1, 'd', 'g'], ['e47', 'Two Ways', [UPG], [{ tv: ['plane'] }], 1, 'd', 'f'], ['e48', 'Rising Water', [{ u: [g(0, 0, 0, 1)] }], [{ slate: 2 }], 0, 's', 'd'], ['e49', 'The Way Up', [F, g(0, 2)], [{ pt: ['boot', 'boot'] }, act(1)], 0, 'f', 'p'], ['e4a', 'Forgotten Snack', [{ use: 's', und: 1 }], [{ d: 1 }, { peekg: 1 }], 0, 'h', 'f']],
    5: [['e51', 'Stuck Truck', [{ crate: 3 }], [{ beat: 1 }], 0, 't', 'd'], ['e52', 'Supply Column', [{ x: 1 }, g(0, 2), { xr: 'any' }], [{ b: 'i', o: 9 }], 0, 't', 'g'], ['e53', 'Many Holes', [g(0, 1, 0, 1)], [{ mv: 1, only: 1, ig: 1 }], 0, 's', 't'], ['e54', 'Sleeping Giant', [g(1), act(0)], [{ gr: 1 }, g(0, 2)], 1, 't', 'p'], ['e55', 'Little Thieves', [{ d: 1 }, g(2)], [pay(0, 1), act(0, { tw: 1 })], 0, 'g', 'f'],
      ['e56', 'Forbidden Throne', [g(0, 0, 0, 2), { fear: 1, top: 1 }], [{ b: 'a', o: 3 }], 0, 's', 'p'], ['e57', 'Deep Pit', [low, g(0, 0, 0, 1)], [{ x: 1 }, { mv: 0 }], 0, 's', 'h'], ['e58', 'Butterfly Grove', [{ peek: 1 }], [{ pt: ['boot'] }, pay(0, 1), { peek: 2 }], 0, 'p', 't'], ['e59', 'Red Stone in the Wall', [g(0, 0, 0, 0, 1), { gw: 1 }], [{ gr: 1 }, { x: 1 }, g(0, 1)], 1, 'g', 'f'], ['e5a', 'Flooded Camp', [{ look: 4, keep: 2 }], [g(0, 2), { tv: ['ship'] }], 1, 'd', 's']],
    6: [['e61', 'The Runaway', [gid, { use: 's' }], [{ d: 1 }, { bk: 1 }], 0], ['e62', 'Dark Work', [gid, F, g(0, 0, 0, 1)], [{ sift: 2, back: 1 }], 0], ['e63', 'A Quiet Helper', [gid, g(0, 0, 1)], [act(1, { op: 1 })], 0], ['e64', 'Mother and Chick', [gid, { d: 1 }], [{ go: [], cp: 3, do: 1 }], 0],
      ['e65', 'The Calm Frog', [gid, g(0, 1)], [{ gr: 1 }, g(0, 2)], 1], ['e66', 'Green Basin', [gid, { x: 1 }], [{ beat: 1 }], 0], ['e67', 'Sprouting Stone', [gid, UPG], [{ u: [{ flint: 2 }] }], 0], ['e68', 'A Shady Trade', [gid, g(1)], [{ b: 'i', o: 2, to: 'hand' }], 0]] };
  var E = {}, DECK = {}; Object.keys(ENC).forEach(function (k) { DECK[k] = ENC[k].map(function (r) { E[r[0]] = { id: r[0], name: r[1], deck: +k, l: r[2], r: r[3], free: !!r[4], ml: r[5], mr: r[6] }; return r[0]; }); });
  // ---- leaders. lock = that blue shrine opens when a whole row of the papers is printed; plain = shrines in order, no gift of their own
  var st = function () { return [{ v: 1 }, { v: 2 }, { v: 3 }, { v: 4 }]; };
  Object.assign(V.LEAD, {
    reporter: { id: 'reporter', x5: 1, name: 'Nico Farrow', job: 'reporter', ex: 2, slots: [{ v: 2 }, { v: 3 }, { v: 4, blue: 1 }, { v: 0, blue: 1, lock: 0 }, { v: 0, blue: 1, lock: 1 }], blue: [[g(0, 0, 1), { tv: ['plane'] }]], deck: ['n-explore', 'n-probe', 'n-report', 'n-talk'], say: 'Writes an article at each ruin and prints it for a gift. The notebook may run one step ahead.' },
    tinkerer: { id: 'tinkerer', x5: 1, name: 'Greta Voss', job: 'tinkerer', ex: 2, slots: [{ v: 1 }, { v: 2 }, { v: 3, blue: 1 }, { v: 4, blue: 1 }], blue: [[g(1, 1), { gear: 's' }]], deck: ['t-auto', 't-marine', 't-tinker', 't-team'], say: 'Turns a wheel of gifts, builds gold cogs into it, and a monkey helps from round 3.' },
    panner: { id: 'panner', x5: 1, plain: 1, name: 'Walt Penrose', job: 'panner', ex: 2, slots: st(), blue: [], deck: ['trail2', 'grant', 'scale', 'kettle'], own: ['scale', 'kettle'], say: 'Simple: starts with a gold pan and a good kettle. No other special things.' },
    walker: { id: 'walker', x5: 1, plain: 1, name: 'Ina Holm', job: 'walker', ex: 2, slots: st(), blue: [], deck: ['trail', 'grant2', 'ropebridge', 'ledger'], own: ['ropebridge', 'ledger'], say: 'Simple: starts with ropes for far trips and a trade ledger. No other special things.' }
  });
  var fr = { t: 'basic', vp: 0, free: true, lead: 1 }, LC = {}, lc = function (id, name, tr, ops) { LC[id] = Object.assign({ id: id, name: name, tr: T.signs(tr), ops: ops }, fr); };
  lc('n-explore', 'Trail Notes', 'c', [g(0, 1)]); lc('n-probe', 'Typewriter', 's', [g(0, 1), { or: [[{ feat: 1 }]] }]); lc('n-talk', 'Interview', 's', [g(1), { shove: 1 }]);
  lc('n-report', 'Fresh Paper', 'c', [{ tier: 'ink', t: [0, 2, 5], of: [[g(1)], [g(0, 0, 1)], [g(1, 0, 1)]] }]);
  lc('t-auto', 'Car Engine', 'c', [{ gear: 'g' }]); lc('t-marine', 'Boat Engine', 's', [{ gear: 'g' }]); lc('t-tinker', 'Workbench', 'b', [{ tier: 'cogs', t: [1, 2, 3], of: [[g(1)], [{ gear: 's' }], [{ gear: 'g' }]] }]); lc('t-team', 'Teamwork', 'b', [{ or: [[{ gear: 's' }], [{ mates: 3 }, { ex: 1 }, { cog: 1 }]] }]);
  // the papers: four tiles, two sides each. Five gifts a side: two in the top row, two in the second, one below; 1 at the end = a free action
  var NEWS = [
    [[[[{ x: 1 }, { x: 1 }], 1], [[{ b: 'i', o: 1 }], 0], [[UPG], 1], [[low], 1], [[g(0, 0, 3)], 0]], [[[{ b: 'i', o: 2 }], 0], [[{ x: 1 }], 1], [[{ d: 1 }], 1], [[UPG, UPG], 1], [[g(0, 0, 0, 0, 1)], 0]]],
    [[[[g(1, 0, 1)], 1], [[g(0, 1)], 1], [[{ idf: 1 }], 1], [[{ b: 'a', o: 2 }], 0], [[g(0, 1, 0, 1)], 0]], [[[g(1), { idf: 1 }], 1], [[g(0, 0, 1)], 1], [[{ b: 'a', o: 1 }], 0], [[g(0, 2)], 1], [[pay(0, 1), g(0, 0, 0, 2)], 0]]],
    [[[[low], 1], [[{ u: [g(0, 0, 0, 1)] }], 0], [[g(0, 1)], 1], [[g(0, 0, 2)], 1], [[{ b: 'a', o: 2 }, { d: 1 }], 0]], [[[g(0, 0, 0, 1)], 1], [[g(0, 0, 1)], 1], [[{ d: 1 }], 1], [[{ rf: 1 }], 1], [[{ b: 'a', o: 3 }], 0]]],
    [[[[g(0, 1), { tv: ['boot'] }], 1], [[g(1)], 1], [[{ gr: 1 }], 1], [[{ u: [g(0, 0, 0, 0, 1)] }], 0], [[pay(0, 1), { beat: 1 }], 0]], [[[g(1), { tv: ['boot'] }], 1], [[g(0, 1)], 1], [[{ gr: 1 }], 1], [[{ gx: 1 }, g(0, 0, 0, 0, 1)], 0], [[{ pt: ['boot'] }, { beat: 1 }], 0]]]
  ].map(function (t) { return t.map(function (side) { return side.map(function (x) { return { ops: x[0], free: x[1] }; }); }); });
  // the wheel: four silver cogs clockwise from the top left at the start; a gold cog fits between two of them. After a turn the two on the right work
  var WHEEL = [[{ tv: ['car'] }], [g(1)], [{ tv: ['ship'] }], [g(0, 1)]], COGS = [[g(1), { idf: 1 }], [{ x: 1 }, g(0, 0, 1)], [g(0, 0, 1), { tv: ['plane'] }], [low], [g(0, 1), UPG], [g(0, 0, 0, 1)], [g(0, 1, 1)], [{ d: 1 }, { tv: ['boot'] }]];
  // ---- the two climbs (fields as in data-x4.js). cat = two water tiles, each covers one of the two prices of that step and slides when somebody climbs there. pool as '2.0' = extras of one stone, with n players; hid = the step with places behind the water.
  //      cham = pedestals: one idol each, for the gift. idp = the notebook picks an idol there. In a price: gx = turn down a guardian gift, xa = an artifact leaves the game, idol = an unused idol. off = a step that skips to the temple (up:1)
  var c = T.c, sp = function (cost, from, o) { return Object.assign(c(cost, from), o || {}); };
  var CASCADE = { id: 'cascade', x5: 1, name: 'Water stairs', TOP: 9, skip: 4, hid: 5, cat: [3, 7], pool: [3, 6], low: 1, GLASS_VP: [0, 1, 3, 3, 3, 5, 8, 10, 13, 20], NOTE_VP: [0, 0, 3, 5, 7, 9, 11, 14, 18, 18], ARRIVE: [20, 18, 17, 16],
    TEMPLE: T.tiles([{ coin: 1, tablet: 2 }, { arrow: 1, boot: 1 }, { jewel: 1 }]), TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
      { sp: [sp({ jewel: 1 }, [0]), sp({ tablet: 2 }, [0], { tr: ['ship'] })], g: [g(1)], n: [{ as: 1 }] },
      { sp: [sp({ compass: 1, tablet: 1, arrow: 1 }, [0, 1]), sp({ tablet: 1, jewel: 1 }, [1], { same: 0 })], g: [g(0, 1)], n: [{ b: 'i', o: 2 }] },
      { sp: [sp({ jewel: 1 }, [0], { tr: ['boot'] }), sp({ tablet: 1, arrow: 1 }, [0], { tr: ['boot'], same: 0 })], g: [{ as: 1 }], n: [{ up: 1 }] },
      { sp: [sp({ compass: 1, arrow: 1 }, [0], { k: 'n' })], g: [], n: [{ rf: 1 }] },
      { sp: [sp({ compass: 2, jewel: 1 }, [0], { k: 'g' }), sp({ tablet: 2 }, [0], { k: 'n', use: 1 })], g: [{ hid: 1 }], n: [{ x: 1 }, { x: 1 }] },
      { sp: [sp({ coin: 1, tablet: 2, arrow: 1 }, [0]), sp({ coin: 1, jewel: 1 }, [1], { same: 0 })], g: [g(0, 1)], n: [{ act: 1, l: 0 }] },
      { sp: [sp({ compass: 1, arrow: 1 }, [0], { tr: ['boot'] }), sp({ jewel: 1 }, [0], { tr: ['boot'], same: 0 })], g: [{ up: 1 }], n: [g(0, 2)] },
      { sp: [sp({ coin: 1, arrow: 1 }, [0], { use: 1, tile: 1 }), sp({ jewel: 1 }, [0], { tr: ['ship'], tile: 1 })], g: [{ d: 1 }], n: [low] },
      { sp: [sp({ tablet: 2, jewel: 1 }, [0, 1]), sp({ arrow: 1, jewel: 1, idol: 1 }, [0], { k: 'g', same: 0, off: 7 })], g: [], n: [] }
    ] };
  var ROOT = { id: 'root', x5: 1, name: 'Root caves', TOP: 8, pool: [4], pool2: { '2.0': 3 }, low: 1, GLASS_VP: [0, 1, 3, 6, 9, 12, 15, 19, 27], NOTE_VP: [0, 0, 1, 3, 5, 6, 10, 13, 13], ARRIVE: [27, 25, 24, 23],
    CHAM: { '3.0': [[{ beat: 1 }], [act(1)], [{ b: 'i', o: 2 }, low], [{ b: 'a', o: 9 }]], '5.0': [[act(0), { x: 1 }], [{ d: 2 }]], '5.1': [[g(0, 1, 0, 1)], [g(0, 0, 0, 0, 1)]] },
    TEMPLE: T.tiles([{ compass: 1, arrow: 1 }, { tablet: 1, plane: 1 }, { jewel: 1 }]), TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
      { sp: [sp({ arrow: 1 }, [0], { tr: ['car'] }), sp({ jewel: 1 }, [0])], g: [g(1)], n: [{ as: 1 }] },
      { sp: [sp({ tablet: 2, arrow: 1 }, [0, 1]), sp({ tablet: 1, jewel: 1 }, [1], { tile: 1 })], g: [{ idf: 1 }], n: [{ as: 1 }] },
      { sp: [sp({ coin: 1, compass: 1, arrow: 1 }, [0]), sp({ jewel: 1 }, [0, 1], { use: 1, same: 0 })], g: [{ cham: 3 }], n: [{ idp: 3 }] },
      { sp: [sp({ arrow: 1, jewel: 1 }, [0])], g: [g(0, 1)], n: [{ up: 1 }] },
      { sp: [sp({ tablet: 2 }, [0], { use: 1 }), sp({ tablet: 2 }, [0], { gx: 1 })], g: [{ cham: 5 }], n: [{ idp: 5 }] },
      { sp: [sp({ coin: 1, jewel: 1 }, [0, 1], { xa: 1 })], g: [low], n: [{ up: 1 }] },
      { sp: [sp({ arrow: 2 }, [0], { tr: ['car'], tile: 1 }), sp({ compass: 1, tablet: 1, jewel: 1 }, [0], { tile: 1 })], g: [{ gr: 1 }], n: [{ b: 'a', o: 9 }] },
      { sp: [sp({ tablet: 1, arrow: 1, jewel: 1 }, [0, 1])], g: [], n: [] }
    ] };
  V.T5 = function (o) {
    var t = V.opText, L = function (n) { return n + ' '; };
    if (o.fb) return 'one Dread card of your play area comes back into your hand'; if (o.bot) return 'send an explorer to a camp for nothing, but take the goods of the lowest ruin in the stack'; if (o.sig) return 'with an explorer at a place of the ' + V.TNAME[o.sig] + ', also ' + t(o.of);
    if (o.pick === 'book' || o.pick === 'beat') return (o.pick === 'book' ? 'pick one, two or three (by 1, 3 or 5 notebook steps): ' : 'pick as many as guardians you beat: ') + o.of.map(t).join(' / ');
    if (o.spec) return 'this round you may buy artifacts from the dropped cards'; if (o.lamp) return 'places bring you no Dread this round'; if (o.load) return 'put ' + V.resText(o.g) + ' on your ' + (o.load === 'glass' ? 'magnifier' : 'notebook') + '; you gain it when that marker climbs';
    if (o.stick) return 'dig at a camp with a Boot paid, then you may take the goods of a camp beside it'; if (o.ups) return 'one step up for each idol in your shrines'; if (o.tale) return 'this round a guardian gift may also give a tablet'; if (o.bare) return 'with no card in your hand: ' + t(o.bare[0]) + '; otherwise ' + t(o.bare[1]);
    if (o.sift) return o.back ? 'look at your whole deck, keep up to 2 cards and shuffle the rest' : 'look at your whole deck: Dread stays, keep up to 2 others, the rest goes to your play area'; if (o.gxc) return 'turn down a guardian gift and gain what he cost: a compass for a trip sign, a card for a used-up card'; if (o.ifb) return 'with an unused guardian gift: ' + t(o.ifb[0]) + '; otherwise ' + t(o.ifb[1]);
    if (o.end && o.plus) return 'pass for this round and start the next one with a card more'; if (o.enc) return 'draw an encounter'; if (o.look && o.ord) return 'look at the top ' + o.look + ' cards of your deck, keep one, put the others back in any order'; if (o.look && o.keep) return 'look at the top ' + o.look + ' cards of your deck, keep 2, the others go to your play area';
    if (o.act && (o.gd || o.op || o.tw)) return 'take the goods of ' + (o.gd ? 'a ruin with a guardian' : o.op ? 'a ruin where a rival stands' : 'a camp, twice'); if (o.act && o.nb != null) return 'take the goods of a camp beside it';
    if (o.peekg) return 'look at the next guardian; you may set it beside your explorer'; if (o.strew) return 'put a coin on two places; you get it when you take goods there'; if (o.twice) return 'use a guardian gift twice'; if (o.fear && o.top) return 'a Dread card goes on top of your deck'; if (o.mv != null && o.ig) return 'move an explorer to any known ruin, even a full one, and dig there';
    if (o.crate) return 'three items leave the stack: take one of them, or a jewel'; if (o.gw) return 'a guardian moves in at the last camp'; if (o.tire) return 'a ready helper rests'; if (o.slate) return 'keep ' + o.slate + ' tablets that only pay for using artifacts'; if (o.flint) return 'keep ' + o.flint + ' arrowheads that only pay for the climb';
    if (o.go && o.do) return 'discover now, ' + (o.cp ? o.cp + ' compasses cheaper' : 'with a ' + V.TNAME[o.go[0]] + ' paid'); if (o.take2) return 'take a temple tile worth 2'; if (o.gid) return 'gain an idol'; if (o.feat) return 'pay a Plane and write a feature article'; if (o.shove) return 'you may put a waiting helper under his stack';
    if (o.gear) return o.gear === 's' ? 'turn the wheel and use one silver cog on the right' : 'turn the wheel and use the gold cog on the right or both silver ones'; if (o.cog) return 'build a gold cog into the wheel'; if (o.mates) return 'with 3 helpers'; if (o.cham) return 'you may set an unused idol on a pedestal for its gift'; if (o.idp) return 'pick an idol of the hidden stack'; if (o.hid) return 'pick a place behind the water and take its goods'; if (o.xa) return 'an artifact leaves the game';
    if (o.tier === 'ink' || o.tier === 'cogs') return (o.tier === 'ink' ? 'by articles you wrote' : 'by gold cogs in the wheel') + ': ' + o.of.map(function (x, i) { return o.t[i] + '+ ' + t(x); }).join(' / '); return '';
  };
  T.add({ item: I, art: A, guard: GU, s1: S1, s2: S2, idol: ID, help: AS, cards: LC }, 'x5');
  var ids = function (L) { return L.map(function (r) { return r[0]; }); };
  V.X5 = { ITEMS: ids(I), ARTS: ids(A), GUARDS: ids(GU), S1: ids(S1), S2: ids(S2), IDOLS: ids(ID), HELPERS: ids(AS).slice(0, 4), CARDS: Object.keys(LC), DECK: DECK };
  V.LEADS5 = ['reporter', 'tinkerer', 'panner', 'walker']; V.ENC = E; V.NEWS = NEWS; V.WHEEL = WHEEL; V.COGS = COGS; V.CLIMBS.cascade = CASCADE; V.CLIMBS.root = ROOT;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

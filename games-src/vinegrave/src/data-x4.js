/* Box x4, "leaders and two temples": 18 items, 12 artifacts, 5 guardians, 8 places, 4 idols, 4 helpers, 6 leaders with their own decks and boards, 2 climbs laid over either shore.
   Read one by one from the public pictures of the pieces (22 Dec 2026); names, words and pictures are ours. The last field is the neutral number in x4-test.js. Off by default: newGame({x4, leaders, track, red}).
   More effects, on top of the list in data.js:
   {xr:'i'|'any', left:1, must:1} drop a card of the stall · {b:.., burn:1} ... and the card leaves after its use · {gr:1} a used guardian gift is ready again · {gx:1} pay: an unused guardian gift · {unset:1} pay: an idol out of a shrine, for good
   {net:1} items I buy this round may go on top of the deck · {rider:1} any guardian gift may be "one step up" this round · {pick:n, of:[ops..]} pick n different ones, n:'lens' = by steps climbed (2, 4, 7) · {aid:4} look at 4: drop up to 2 or keep 1
   {bor:1} use an item of the stall · {alone:[ops, ops]} first list when nothing else lies in the play area · {slot:1} any gift of my shrines · {tier:'guard'|'arts'|'items'|'out', t:[..], of:[ops..]} the ones I have reached, pick one
   {act:.., oc:1} only where somebody stands · {act:.., row:1} only in a row where I stand · {mv:lvl, fr:lvl} only from that level · {use:.., nt:1} not the helper just used · {use:.., und:1} he goes under his stack · {hand:1} first in an option: only from the hand
   {bird:1} the bird flies one place on · {cs:{}} goods into the case, for artifacts only · {swa:1} swap a shelf artifact with one of the stall · {sn:1} pay: a snack · {idf:1} the gift of an idol still lying on a hidden place
   {dbl:'guard'|'site'} on a discovery this turn draw two, keep one · {blind:1} on a discovery this turn drop a card instead of the gift · {rit:1} a ritual · {so:1} hire a helper or train one · {vol:1} use a free ruin, then the volcano takes it · {mart:1} the artifact on the climb */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.VD, T = V.kit, g = T.g, pay = T.pay, UPG = V.UPG;
  var DD = [{ d: 1 }, { u: [], must: 1 }];
  var I = [
    ['gecko', 'Thieving Gecko', 1, 'bb', 1, [g(2), { xr: 'i' }], 1, 'i41'],
    ['llama', 'Pack Llama', 1, 'bb', 1, [{ d: 1 }, { go: ['boot'] }], 0, 'i42'],
    ['sifter', 'Wire Sifter', 1, 'c', 1, [g(1), { or: [DD.concat([{ or: [DD] }])] }], 0, 'i43'],
    ['spade', 'Folding Spade', 1, 'cc', 1, [{ b: 'a', o: 2, burn: 1 }], 0, 'i44'],
    ['canopy', 'Silk Canopy', 1, 'p', 1, [g(0, 1), { or: [[{ ex: 1 }, { go: ['plane', 'plane'] }]] }], 0, 'i45'],
    ['beans', 'Tinned Beans', 2, 'cc', 1, [{ or: [[{ rf: 1 }], [g(1), { gr: 1 }]] }], 0, 'i46'],
    ['castnet', 'Casting Net', 2, 'ss', 1, [g(2), { net: 1 }], 1, 'i47'],
    ['readglass', 'Reading Glass', 2, 'c', 1, [{ pick: 'lens', of: [[{ d: 1 }], [g(1)], [g(0, 0, 1)]] }], 0, 'i48'],
    ['prybar', 'Pry Bar', 2, 's', 1, [{ xr: 'any', must: 1 }, { or: [[{ b: 'i', o: 2 }], [{ b: 'a', o: 2 }]] }], 0, 'i49'],
    ['bandage', 'Bandage Roll', 2, 'cs', 1, [{ aid: 4 }], 0, 'i50'],
    ['inkpot', 'Travel Inkpot', 2, 's', 2, [g(1, 0, 1)], 1, 'i51'],
    ['teapot', 'Mint Tea', 3, 'c', 1, [g(0, 1), { rf: 1 }], 0, 'i52'],
    ['repairkit', 'Repair Kit', 3, 'cs', 1, [{ bor: 1 }], 0, 'i53'],
    ['parrot', 'Ship Parrot', 3, 'c', 2, [g(1), { act: 1, l: 0, oc: 1 }], 0, 'i54'],
    ['balloon', 'Hot-Air Balloon', 3, 'pp', 2, [g(0, 2)], 1, 'i55'],
    ['ropeswing', 'Rope Swing', 3, 's', 2, [{ mv: 0, fr: 1 }], 0, 'i56'],
    ['vest', 'Pocket Vest', 4, 'cs', 1, [{ two: [[{ b: 'i', o: 2 }], [{ d: 1 }], [{ rf: 1 }]] }], 0, 'i57'],
    ['easel', 'Sketching Easel', 4, 'ss', 2, [{ act: 1, l: 1, row: 1 }], 0, 'i58']
  ];
  var A = [
    ['dawn-veil', 'Dawn Veil', 3, 'p', 1, [{ alone: [[{ d: 2 }], [g(3)]] }], 0, 'a36'],
    ['twin-rings', 'Twin Rings', 4, 'p', 2, [{ or: [[{ use: 's' }, { use: 'g', nt: 1 }], [{ use: 'g' }, { use: 's', nt: 1 }]] }], 0, 'a37'],
    ['bone-harp', 'Bone Harp', 3, 'p', 1, [{ d: 1 }, { gr: 1 }], 0, 'a38'],
    ['whisper-mask', 'Whispering Mask', 2, 'p', 1, [{ fear: 1 }, { slot: 1 }], 0, 'a39'],
    ['beast-tooth', 'Beast Tooth', 3, 'p', 2, [{ gx: 1 }, g(1, 0, 0, 0, 1)], 0, 'a40'],
    ['forked-staff', 'Forked Staff', 4, 'p', 2, [{ d: 2 }, { u: [{ x: 1 }, g(1)], last: 2 }], 0, 'a41'],
    ['stone-chariot', 'Stone Chariot', 2, 'p', 1, [g(0, 0, 2), { rider: 1 }], 0, 'a42'],
    ['broken-plinth', 'Broken Plinth', 3, 'p', 1, [{ unset: 1 }, g(3)], 0, 'a43'],
    ['glass-eye', 'Glass Eye', 4, 'p', 2, [{ p: { jewel: 1 } }, g(0, 0, 2, 2)], 0, 'a44'],
    ['reed-sandals', 'Reed Sandals', 2, 'p', 1, [{ mv: 0, fr: 0 }], 0, 'a45'],
    ['red-candle', 'Red Candle', 2, 'p', 1, [{ or: [[{ x: 1 }, g(1)], [{ hand: 1 }, { ex: 1 }, g(0, 0, 0, 0, 1)]] }], 0, 'a46'],
    ['twin-idols2', 'Twin Statuettes', 4, 'p', 2, [{ off: 1 }], 0, 'a47']   // takes the place of the base box's a29 when leaders play
  ];
  var GU = [
    ['shell-titan', 'Shell Titan', { arrow: 1 }, 's', [{ u: [g(0, 0, 2)], must: 1 }], 'g16'],
    ['scale-roller', 'Scale Roller', { tablet: 2 }, 'c', [{ u: [g(0, 0, 0, 1)], must: 1 }], 'g17'],
    ['dusk-hornet', 'Dusk Hornet', { coin: 1, compass: 1 }, 'p', [{ pt: ['boot'] }, { tv: ['plane', 'plane'] }], 'g18'],
    ['thief-stork', 'Thieving Stork', { coin: 1, jewel: 1 }, '', [UPG], 'g19'],
    ['hundred-legs', 'Hundred Legs', { compass: 1, tablet: 1, arrow: 1 }, '', [g(1), { tv: ['boot'] }], 'g20']
  ];
  var S1 = [
    ['bone-pit', 'Bone Pit', { coin: 1, tablet: 1, arrow: 1 }, [{ fear: 1 }], 'r11'], ['red-gorge', 'Red Gorge', { jewel: 1 }, [{ fear: 1 }, { d: 1 }], 'r12'], ['lost-boat', 'Lost Boat', { arrow: 1 }, [UPG], 'r13'],
    ['wind-tower', 'Wind Tower', { compass: 2, tablet: 1 }, 0, 'r14'], ['owl-gate', 'Owl Gate', { tablet: 2 }, [UPG], 'r15']
  ];
  var S2 = [
    ['skull-gate', 'Skull Gate', { compass: 1, arrow: 1, jewel: 1 }, [{ fear: 1 }], 'd07'], ['gold-hall', 'Gold Hall', { coin: 1, tablet: 2 }, [{ act: 1, l: 0 }], 'd08'], ['geyser-rock', 'Geyser Rock', { coin: 1, arrow: 1 }, [UPG, { d: 1 }], 'd09']
  ];
  var ID = [['idol-wolf', 'Wolf Idol', [{ fear: 1 }, g(0, 0, 0, 1)]], ['idol-raven', 'Raven Idol', [{ fear: 1 }, g(0, 0, 0, 1)]], ['idol-bee', 'Bee Idol', [{ x: 1 }]], ['idol-crab', 'Crab Idol', [g(0, 0, 1)]]];
  var AS = [
    ['h-scribe', 'Anselm', 'scribe', [{ pt: ['boot'] }, g(1, 0, 1)], [g(0, 0, 1), UPG]],
    ['h-guide', 'Rosa', 'guide', [{ or: [[g(1)], [{ tv: ['boot', 'boot'] }]] }], [{ fear: 1 }, g(0, 0, 0, 0, 1)]],
    ['h-tracker', 'Idris', 'tracker', [g(0, 1)], [g(0, 0, 0, 1)]],
    ['h-digger2', 'Bram', 'digger', [g(1), { tv: ['boot'] }], [g(3)]]   // takes the place of the base box's digger when leaders play
  ];
  // ---- six leaders. ex = explorers · slots = what each shrine is worth empty, blue: the leader's own gift fits here too, fear: it brings a Dread card · blue = own gifts · deck = four own cards, two Dread come with them ----
  var st = function (blue) { return [{ v: 1 }, { v: 2 }, { v: 3, blue: 1 }, { v: 4, blue: 1 }]; };
  var LEAD = {
    marshal: { id: 'marshal', name: 'Hale Brandt', job: 'marshal', ex: 3, slots: st(), blue: [[g(0, 1), { tv: ['plane'] }]], deck: ['m-pilot', 'm-radio', 'm-fund', 'm-hidden'], say: 'Three explorers. Once a round one of them stays in camp and calls a waiting helper.' },
    hawker: { id: 'hawker', name: 'Suri Vale', job: 'hawker', ex: 2, slots: st(), blue: [[g(0, 1), { bird: 1 }]], deck: ['h-whistle', 'h-track', 'h-fund', 'h-bond'], say: 'Her hawk flies one place on each round. Call it back for what it found.' },
    patron: { id: 'patron', name: 'Odette Lune', job: 'patron', ex: 2, slots: st(), blue: [[g(1), { d: 1 }]], deck: ['p-notes', 'p-trunk', 'p-parcel', 'p-purse'], say: 'A coin every new round, and a parcel that brings a bought item straight to the hand.' },
    scholar: { id: 'scholar', name: 'Kofi Amadi', job: 'scholar', ex: 2, slots: st(), blue: [[g(1), UPG, { cs: { compass: 1 } }]], deck: ['s-books', 's-brush', 's-words', 's-fund'], say: 'His own shelf of three artifacts, and a case with goods that only pay for artifacts.' },
    rambler: { id: 'rambler', name: 'Juno Marsh', job: 'rambler', ex: 1, slots: st(), blue: [[g(1, 1), { tv: ['boot'] }]], deck: ['r-scout', 'r-hike', 'r-map', 'r-fund'], say: 'One explorer who travels on: a snack sends her from place to place.' },
    seer: { id: 'seer', name: 'Old Caspar', job: 'seer', ex: 2, slots: [{ v: 1, fear: 1 }, { v: 2 }, { v: 2, blue: 1, fear: 1 }, { v: 3, blue: 1 }, { v: 4, blue: 1 }], blue: [[{ x: 1 }, g(0, 0, 0, 1)], [{ x: 1 }, { rit: 1 }]], main: 1, deck: ['c-staff', 'c-glasses', 'c-charm', 'c-incense'], say: 'One Dread card more each round. Dropped Dread feeds his fire, and the fire pays.' }
  };
  var RIT = [{ n: 2, ops: [g(1, 1)] }, { n: 3, ops: [{ b: 'a', o: 3 }] }, { n: 4, ops: [{ beat: 1 }] }];   // rituals: Dread cards back to the supply
  var BIRD = [{ ops: [g(1)], free: 1 }, { ops: [g(0, 0, 1), { tv: ['plane'] }], free: 1 }, { ops: [{ act: 1, l: 1 }] }, { ops: [{ act: 1, l: 2 }] }];   // what the hawk brings from its first to its fourth place
  var SNACK = [{}, { coin: 1 }, { compass: 1 }];   // the price of each snack; the third one comes in round 3
  var CASE = { 2: 'compass', 3: 'tablet', 4: 'compass', 5: 'tablet' };
  var fr = { t: 'basic', vp: 0, free: true }, LC = {}, lc = function (id, name, tr, ops, more) { LC[id] = Object.assign({ id: id, name: name, tr: T.signs(tr), ops: ops, lead: 1 }, fr, more || {}); }, RT = { main: [{ ex: 1 }, { rit: 1 }] };
  ['m-fund:c', 'h-fund:c', 's-fund:s', 'r-fund:s'].forEach(function (x) { lc(x.split(':')[0], 'Patron Letter', x.split(':')[1], [g(1)]); });
  lc('m-pilot', 'Flying Cap', 'p', [{ or: [[g(0, 1)], [pay(1), { tv: ['plane', 'plane'] }]] }]);
  lc('m-radio', 'Camp Radio', 's', [{ tier: 'out', t: [1, 2, 3], of: [[g(1)], [g(0, 1)], [g(0, 0, 1)]] }]);
  lc('m-hidden', 'Hidden Dread', 'b', [], { t: 'fear', vp: -2, free: false, text: 'No effect. Worth -2 points. Dropped for good, it gives a Dread card and a compass.' });
  lc('h-whistle', 'Hawk Whistle', 'c', [{ or: [[g(0, 1)], [{ bird: 1 }]] }]);
  lc('h-track', 'Fresh Tracks', 's', [g(0, 1), { dbl: 'guard' }]);
  lc('h-bond', 'Falcon Glove', 's', [{ tier: 'guard', t: [0, 1, 3], of: [[g(1)], [{ x: 1 }], [g(1), { bird: 1 }]] }]);
  lc('p-notes', 'Red Notebook', 'c', [g(0, 1)], { main: [pay(2), g(0, 0, 0, 0, 1)] });
  lc('p-trunk', 'Travel Trunk', 'p', [{ tier: 'items', t: [0, 1, 3], of: [[g(1)], [g(0, 1)], [{ rf: 1 }]] }]);
  lc('p-parcel', 'Parcel Post', 'p', [], { free: false, only: 1, text: 'Use it when you buy an item: the item comes to your hand. It is back in your hand every round.' });
  lc('p-purse', 'Velvet Purse', 's', [g(1), { xr: 'i', left: 1 }]);
  lc('s-books', 'Stack of Books', 'c', [g(0, 1), { swa: 1 }]);
  lc('s-brush', 'Fine Brush', 's', [{ or: [[g(0, 1)], [UPG]] }]);
  lc('s-words', 'Word List', 'c', [{ tier: 'arts', t: [0, 1, 2], of: [[g(1)], [{ cs: { compass: 1 } }], [{ cs: { compass: 1, tablet: 1 } }]] }]);
  lc('r-scout', 'Field Glasses', 'c', [g(0, 1), { dbl: 'site' }]);
  lc('r-hike', 'Walking Boots', 's', [g(0, 1)], { main: [{ sn: 1 }, { act: 1, l: 0 }] });
  lc('r-map', 'Pocket Map', 'c', [g(1)], { main: [{ sn: 1 }, g(0, 0, 1), { idf: 1 }] });
  lc('c-staff', 'Bronze Ankh', 'c', [{ or: [[g(0, 1)], [{ x: 1 }]] }], RT);
  lc('c-glasses', 'Dark Glasses', 's', [g(0, 1), { blind: 1 }], RT);
  lc('c-charm', 'Copper Charm', 'c', [{ or: [[g(1)], [{ d: 1 }]] }], RT);
  lc('c-incense', 'Incense Bowl', 's', [{ or: [[g(1)], [{ x: 1 }]] }], RT);
  // ---- the two climbs. sp as in data.js, plus tr = trip signs and use = a used-up card in the price, k = only the magnifier (g) or the notebook (n), same = another bridge to that stone.
  //      pool = an extra for each marker on that step, one per player: a hidden stack or open. skip = the magnifier jumps over this step. low = the two steps below the temple sell small tiles.
  var c = T.c, sp = function (cost, from, o) { return Object.assign(c(cost, from), o || {}); }, either = [{ or: [[g(1)], [g(0, 1)]] }];
  var MIMIC = { id: 'mimic', name: 'Ape stairs', TOP: 9, skip: 4, secret: 1, pool: [3, 6], mart: 5, low: 1, GLASS_VP: [0, 1, 3, 4, 4, 5, 8, 9, 15, 23], NOTE_VP: [0, 0, 0, 1, 2, 4, 7, 9, 16, 16], ARRIVE: [23, 21, 20, 19],
    TEMPLE: T.tiles([{ coin: 1, tablet: 2 }, { jewel: 1 }, { coin: 1, arrow: 1 }]), TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
      { sp: [sp({ compass: 1, tablet: 2 }, [0]), sp({ jewel: 1 }, [0]), sp({ compass: 1, arrow: 1 }, [0])], g: [g(1)], n: [{ as: 1 }] },
      { sp: [sp({ coin: 1, jewel: 1 }, [0, 1]), sp({ compass: 1, tablet: 1, arrow: 1 }, [1, 2]), sp({ tablet: 1, jewel: 1 }, [2])], g: [{ use: 's', und: 1 }], n: [{ so: 1 }] },
      { sp: [sp({ arrow: 1 }, [0, 1], { tr: ['car'] }), sp({ tablet: 2 }, [1, 2], { tr: ['ship'], same: 0 })], g: [g(0, 1)], n: [g(3)] },
      { sp: [sp({ jewel: 1 }, [0], { k: 'n' })], g: [], n: [{ so: 1 }] },
      { sp: [sp({ tablet: 2, arrow: 1 }, [0], { k: 'g' }), sp({ tablet: 1, arrow: 1 }, [0], { k: 'n' })], g: [{ mart: 1 }], n: [g(0, 1)] },
      { sp: [sp({ coin: 1, tablet: 1, jewel: 1 }, [0, 1])], g: [g(0, 1)], n: [{ act: 1, l: 1 }] },
      { sp: [sp({ jewel: 1 }, [0], { use: 1 }), sp({ compass: 1, tablet: 1, arrow: 1 }, [0])], g: [{ so: 1 }], n: [{ rf: 2 }] },
      { sp: [sp({ arrow: 2 }, [0, 1], { tr: ['plane'] }), sp({ tablet: 1, jewel: 1 }, [1], { tr: ['plane'] })], g: [g(0, 1)], n: [{ d: 1 }] },
      { sp: [sp({ coin: 2, tablet: 1, jewel: 1 }, [0, 1])], g: [], n: [] }
    ] };
  var EMBER = { id: 'ember', name: 'Fire mountain', TOP: 8, pool: [5, 7], guard: 4, low: 1, GLASS_VP: [0, 1, 2, 3, 4, 8, 12, 20, 28], NOTE_VP: [0, 0, 1, 3, 3, 7, 10, 13, 13], ARRIVE: [28, 26, 25, 24],
    TEMPLE: T.tiles([{ coin: 1, compass: 1, tablet: 1 }, { jewel: 1 }, { tablet: 1, arrow: 1 }]), TRACK: [
      { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
      { sp: [sp({ tablet: 2 }, [0], { tr: ['boot'] }), sp({ arrow: 1 }, [0], { tr: ['boot'] }), sp({ compass: 2 }, [0], { tr: ['boot'] })], g: either, n: [{ as: 1 }] },
      { sp: [sp({ compass: 1, jewel: 1 }, [0, 1], { tile: 1 }), sp({ tablet: 1, jewel: 1 }, [1, 2], { tile: 1 })], g: either, n: [{ as: 1 }] },
      { sp: [sp({ arrow: 2 }, [0], { tile: 1 }), sp({ jewel: 1 }, [0, 1]), sp({ tablet: 2, arrow: 1 }, [1], { tile: 1 })], g: [g(2)], n: [{ b: 'a', o: 2 }] },
      { sp: [sp({ coin: 1, compass: 1, tablet: 1 }, [0, 1, 2], { tile: 1 })], g: [{ d: 1 }], n: [{ up: 1 }] },
      { sp: [sp({ arrow: 1, jewel: 1 }, [0])], g: [g(0, 1)], n: [{ up: 1 }] },
      { sp: [sp({ tablet: 2, idol: 1 }, [0]), sp({ coin: 1, jewel: 1 }, [0], { tr: ['boot'] })], g: [g(0, 1)], n: [{ vol: 1 }] },
      { sp: [sp({ tablet: 1, arrow: 2 }, [0, 1])], g: [{ fear: 1 }, { fear: 1 }], n: [{ beat: 1 }] },
      { sp: [sp({ jewel: 2 }, [0])], g: [], n: [] }
    ] };
  T.add({ item: I, art: A, guard: GU, s1: S1, s2: S2, idol: ID, help: AS, cards: LC }, 'x4');
  var ids = function (L) { return L.map(function (r) { return r[0]; }); };
  V.X4 = { ITEMS: ids(I), ARTS: ids(A).slice(0, 11), GUARDS: ids(GU), S1: ids(S1), S2: ids(S2), IDOLS: ids(ID), HELPERS: ids(AS).slice(0, 3), SWAP: { 'twin-idols': 'twin-idols2', 'h-digger': 'h-digger2' }, CARDS: Object.keys(LC) };
  V.LEAD = LEAD; V.LEADS = Object.keys(LEAD); V.RIT = RIT; V.BIRD = BIRD; V.SNACK = SNACK; V.CASE = CASE; V.CLIMBS = { mimic: MIMIC, ember: EMBER };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

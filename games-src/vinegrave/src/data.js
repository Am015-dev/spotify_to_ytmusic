/* Vinegrave data: every card, place, guardian, idol, helper and the climb. Names, words and pictures are our own; structure, costs and scale follow
   the published rules (rules-notes.md: the table "real / ours / fix"). Works in node (module.exports) and the page (window.VD).
   Effects are small op lists, read by engine.js:
   {g:{res:n}} gain · {p:{res:n}} pay (nothing after it happens if you cannot) · {pt:['boot']} pay a trip sign · {d:n} draw · {x:1} exile (hand or play area)
   {u:[ops]} use up a hand card, then ops · {tv:['plane']} trip signs for this turn · {r:'n'} free notebook step · {rd:{res:n}} research, cheaper
   {b:'i'|'a', o:n} buy cheaper · {fd:1} send an explorer to a known place, trip free · {mv:lvl} move an explorer to a free place up to that level and use it
   {act:n} use n different camps · {beat:1} beat a guardian for nothing (any:1 = also where nobody stands) · {as:1} hire a helper · {up:1} train one to gold
   {rf:1} wake a helper · {use:'s'|'g'} use a waiting helper's silver / gold skill · {per:'idol'|'guard', g:{}, max:n} · {two:[ops..]} pick two · {or:[ops..]} pick one · {ex:1} exile this card */
(function (root) {
  var RES = ['coin', 'compass', 'tablet', 'arrow', 'jewel'];
  var RNAME = { coin: 'coin', compass: 'compass', tablet: 'tablet', arrow: 'arrowhead', jewel: 'jewel' };
  var TRAVEL = ['boot', 'car', 'ship', 'plane'], TL = { b: 'boot', c: 'car', s: 'ship', p: 'plane' };
  var TNAME = { boot: 'Boot', car: 'Jeep', ship: 'Boat', plane: 'Plane' };
  var g = function (coin, compass, tablet, arrow, jewel) { var o = {}; [coin, compass, tablet, arrow, jewel].forEach(function (n, i) { if (n) o[RES[i]] = n; }); return { g: o }; };
  var pay = function (coin, compass) { var o = {}; if (coin) o.coin = coin; if (compass) o.compass = compass; return { p: o }; };
  // ---- starting cards: two letters, two notes (one Jeep, one Boat each) and two Dread. Letters and notes are free actions. ----
  var BASIC = {
    dread: { id: 'dread', t: 'fear', name: 'Creeping Dread', tr: ['boot'], vp: -1, ops: [], text: 'No effect. Worth -1 point. Use it for one Boot of travel.' },
    grant: { id: 'grant', t: 'basic', name: 'Patron Letter', tr: ['car'], vp: 0, free: true, ops: [g(1)] },
    grant2: { id: 'grant2', t: 'basic', name: 'Patron Letter', tr: ['ship'], vp: 0, free: true, ops: [g(1)] },
    trail: { id: 'trail', t: 'basic', name: 'Trail Notes', tr: ['car'], vp: 0, free: true, ops: [g(0, 1)] },
    trail2: { id: 'trail2', t: 'basic', name: 'Trail Notes', tr: ['ship'], vp: 0, free: true, ops: [g(0, 1)] }
  };
  var START_DECK = ['dread', 'dread', 'grant', 'grant2', 'trail', 'trail2'];
  // ---- items: bought with coins, under your deck. [id, name, cost, trip signs, points, ops, free action?] ----
  var I = [
    ['machete', 'Brush Machete', 1, 'c', 1, [g(0, 1)], 1],
    ['canteen', 'Dented Canteen', 1, 's', 1, [{ d: 1 }], 1],
    ['rope', 'Coil of Rope', 1, 'c', 1, [g(0, 2)]],
    ['lamp', 'Tin Lamp', 1, 's', 1, [g(1, 0, 1)]],
    ['pickaxe', 'Short Pickaxe', 1, 'c', 1, [g(0, 0, 0, 1)]],
    ['whistle', 'Bone Whistle', 1, 's', 1, [{ rf: 1 }], 1],
    ['satchel', 'Field Satchel', 2, 'c', 1, [{ d: 2 }, g(1)]],
    ['sextant', 'Brass Sextant', 2, 's', 1, [g(0, 3)]],
    ['ledger', 'Trade Ledger', 2, 'c', 1, [g(3)]],
    ['tarp', 'Oilcloth Tarp', 2, 's', 1, [{ x: 1 }, g(0, 0, 1)]],
    ['hammock', 'Jungle Hammock', 2, 's', 1, [{ x: 1 }], 1],
    ['kettle', 'Camp Kettle', 2, 'c', 1, [g(1, 1)], 1],
    ['lantern', 'Storm Lantern', 2, 's', 1, [g(0, 0, 1)], 1],
    ['codebook', 'Cipher Codebook', 2, 's', 1, [g(0, 0, 2)]],
    ['sling', 'Pocket Sling', 2, 'c', 2, [{ per: 'guard', g: { compass: 1 }, max: 3 }]],
    ['scale', 'Jeweller Scale', 2, 's', 1, [{ u: [g(0, 0, 0, 0, 1)] }]],
    ['quiver', 'Hunter Quiver', 2, 'c', 1, [{ ex: 1 }, { beat: 1, any: 1 }]],
    ['radio', 'Field Radio', 2, 's', 2, [{ b: 'i', o: 3, top: 1 }]],
    ['flares', 'Signal Flares', 2, 'p', 1, [g(1, 1)]],
    ['spyglass', 'Folding Spyglass', 3, 's', 1, [g(0, 2)], 1],
    ['brush', 'Soft Brush', 3, 'c', 3, [{ per: 'idol', g: { compass: 1 }, max: 3 }]],
    ['jeepkey', 'Spare Jeep Key', 3, 'cc', 1, [{ fd: 1 }]],
    ['chisel', 'Mason Chisel', 3, 'c', 1, [pay(0, 1), g(0, 0, 0, 0, 1)]],
    ['journal', 'Dusty Journal', 3, 'cs', 1, [{ ex: 1 }, { r: 'n' }]],
    ['crate', 'Supply Crate', 3, 'c', 1, [g(1, 0, 1)], 1],
    ['tent', 'Canvas Tent', 3, 'c', 2, [{ x: 1 }, g(2)]],
    ['dinghy', 'Rubber Dinghy', 3, 'ss', 1, [g(0, 1, 0, 1)]],
    ['ropebridge', 'Rope Bridge Kit', 3, 'cc', 1, [g(0, 3)]],
    ['hatchet', 'Trail Hatchet', 3, 'c', 1, [g(1, 0, 0, 1)]],
    ['camera', 'Box Camera', 3, 's', 2, [g(1), { rf: 1 }], 1],
    ['theodolite', 'Theodolite', 3, 'cs', 1, [{ two: [[{ x: 1 }], [g(1)], [g(0, 1)], [g(0, 0, 1)]] }]],
    ['gramophone', 'Camp Gramophone', 3, 's', 2, [{ x: 1 }, { rf: 1 }]],
    ['almanac', 'Tide Almanac', 4, 's', 3, [{ d: 2 }, g(0, 0, 1)]],
    ['mule', 'Pack Mule', 4, 'cc', 2, [g(1, 1, 1)]],
    ['seaplane', 'Seaplane Ticket', 4, 'pp', 2, [{ fd: 1 }, g(1)]],
    ['lockbox', 'Iron Lockbox', 4, 's', 2, [g(0, 0, 0, 0, 1)]],
    ['permit', 'Dig Permit', 4, 's', 1, [{ b: 'a', o: 3, top: 1 }]],
    ['mapcase', 'Leather Map Case', 4, 'cs', 2, [g(0, 4)]],
    ['airship', 'Survey Airship', 4, 'pp', 2, [g(0, 0, 1), { d: 1 }]],
    ['sledge', 'Rock Sledge', 4, 'c', 2, [g(0, 0, 1, 1)]]
  ];
  // ---- artifacts: bought with compasses, work at once; from your hand they cost 1 tablet. Always a main action, always a Plane. ----
  var A = [
    ['reed-flute', 'Reed Flute', 1, 'p', 1, [g(2)]],
    ['clay-cup', 'Clay Cup', 1, 'p', 1, [{ d: 1 }]],
    ['ember-mask', 'Ember Mask', 2, 'p', 1, [g(0, 0, 0, 1)]],
    ['bone-dice', 'Bone Dice', 2, 'p', 1, [{ or: [[g(0, 0, 2)], [g(0, 0, 0, 1)]] }]],
    ['moss-idol', 'Moss Figurine', 2, 'p', 1, [{ x: 1 }, g(1)]],
    ['sun-disc', 'Sun Disc', 2, 'p', 1, [g(0, 0, 2)]],
    ['rain-drum', 'Rain Drum', 4, 'p', 2, [{ or: [[{ look: 1, low: 1 }], [{ look: 2, low: 1 }]] }]],
    ['thorn-key', 'Thorn Key', 2, 'p', 1, [{ fd: 1 }]],
    ['owl-totem', 'Owl Totem', 2, 'p', 1, [{ or: [[{ rd: { arrow: 1 } }], [{ rd: { tablet: 2 } }]] }]],
    ['serpent-ring', 'Serpent Ring', 2, 'p', 1, [pay(1), g(0, 0, 0, 0, 1)]],
    ['spirit-bowl', 'Spirit Bowl', 2, 'p', 1, [{ use: 's' }]],
    ['wind-chime', 'Wind Chime', 2, 'p', 1, [g(3)]],
    ['vine-crown', 'Vine Crown', 3, 'p', 1, [g(0, 0, 0, 0, 1)]],
    ['tide-shell', 'Tide Shell', 3, 'p', 1, [{ rd: { jewel: 1 } }]],
    ['jade-frog', 'Jade Frog', 3, 'p', 1, [g(1, 0, 0, 1)]],
    ['ash-urn', 'Ash Urn', 3, 'p', 2, [{ x: 1 }, { x: 1 }]],
    ['glyph-stone', 'Glyph Stone', 3, 'p', 1, [{ peek: 1 }]],
    ['moon-comb', 'Moon Comb', 3, 'p', 2, [{ b: 'a', o: 3 }]],
    ['bat-wing-fan', 'Bat Wing Fan', 3, 'p', 1, [{ use: 'g' }, g(1)]],
    ['feather-cloak', 'Feather Cloak', 3, 'p', 1, [{ mv: 0 }]],
    ['tusk-horn', 'Tusk Horn', 3, 'p', 1, [{ rf: 1 }, g(0, 0, 1)]],
    ['sky-lens', 'Sky Lens', 3, 'p', 1, [{ up: 1 }]],
    ['obsidian-mirror', 'Obsidian Mirror', 4, 'p', 1, [{ mv: 1 }]],
    ['star-chart', 'Star Chart', 4, 'p', 2, [pay(1), { act: 2 }]],
    ['root-sceptre', 'Root Sceptre', 4, 'p', 3, [g(0, 0, 0, 2)]],
    ['lava-blade', 'Lava Blade', 4, 'p', 2, [{ beat: 1 }]],
    ['gilded-beetle', 'Gilded Beetle', 4, 'pp', 2, [g(1, 0, 0, 0, 1)]],
    ['storm-horn', 'Storm Horn', 4, 'p', 1, [{ r: 'n' }]],
    ['coral-throne', 'Coral Throne', 4, 'p', 2, [g(1, 0, 1, 1)]],
    ['ancestor-mask', 'Ancestor Mask', 4, 'p', 3, [{ x: 1 }, { d: 2 }]],
    ['twin-idols', 'Twin Statuettes', 4, 'p', 3, [{ per: 'idol', g: { coin: 1 }, max: 3 }]],
    ['old-codex', 'Old Codex', 4, 'p', 1, [pay(0, 1), { peek: 2 }]],
    ['gold-mask', 'Sunken Gold Mask', 4, 'p', 3, [{ u: [g(0, 0, 0, 0, 1)] }]],
    ['stone-heart', 'Stone Heart', 4, 'p', 2, [{ dug: 1 }]],
    ['world-seed', 'World Seed', 4, 'p', 2, [{ look: 3, back: 1 }]]
  ];
  // ---- guardians: 5 points each. [id, name, price in goods, price in trip signs, gift (once, a free action)] ----
  var GU = [
    ['mire-crawler', 'Mire Crawler', { arrow: 1, coin: 1 }, '', [{ tv: ['car'] }]],
    ['stone-ape', 'Stone Ape', { arrow: 1 }, 'c', [{ d: 1 }]],
    ['glass-moth', 'Glass Moth', { jewel: 1 }, 'b', [g(0, 1)]],
    ['rootback-boar', 'Rootback Boar', { arrow: 1, compass: 1 }, '', [g(1)]],
    ['tide-serpent', 'Tide Serpent', { arrow: 1 }, 's', [{ tv: ['ship'] }]],
    ['ember-hound', 'Ember Hound', { arrow: 1, coin: 2 }, '', [{ x: 1 }]],
    ['moss-golem', 'Moss Golem', { tablet: 2, compass: 1 }, '', [g(0, 0, 1)]],
    ['howl-bat', 'Howler Bat', { arrow: 1 }, 'p', [{ x: 1 }]],
    ['vine-widow', 'Vine Widow', { jewel: 1, coin: 1 }, '', [{ rf: 1 }]],
    ['thunder-toad', 'Thunder Toad', { arrow: 1, tablet: 1 }, '', [{ tv: ['car'] }]],
    ['bone-heron', 'Bone Heron', { tablet: 3 }, '', [{ tv: ['plane'] }]],
    ['ash-jaguar', 'Ash Jaguar', { coin: 4 }, '', [{ d: 1 }]],
    ['canopy-wyrm', 'Canopy Wyrm', { arrow: 2 }, '', [{ tv: ['plane'] }]],
    ['temple-cat', 'Temple Lynx', { compass: 2, tablet: 1 }, '', [{ tv: ['ship'] }]],
    ['old-warden', 'The Old Warden', { jewel: 1, tablet: 1 }, '', [{ tv: ['plane'] }]]
  ];
  // ---- places. Camps are open from the start: one Boot, and a second space for two Boots with 3 or 4 players. ----
  var CAMP = [
    { id: 'c-road', name: 'Logging Road', cost: ['boot'], rew: { coin: 2 } },
    { id: 'c-spring', name: 'Clear Spring', cost: ['boot'], rew: { compass: 2 } },
    { id: 'c-cliff', name: 'Lookout Cliff', cost: ['boot'], rew: { tablet: 2 } },
    { id: 'c-wreck', name: 'Old Wreck', cost: ['boot'], rew: { arrow: 1 } },
    { id: 'c-cove', name: 'Pearl Cove', cost: ['boot'], rew: { jewel: 1 }, use: 1 }   // use: a hand card is used up for it
  ];
  var CAMP2 = ['boot', 'boot'];
  var SLOT1 = [['car'], ['car'], ['ship'], ['ship'], ['car'], ['car'], ['ship'], ['ship']], SLOT2 = [['car', 'car'], ['car', 'car'], ['ship', 'ship'], ['ship', 'ship']];   // the first side of the board; the second side: BOARDS[2]
  var DISC = { 1: 3, 2: 6 };   // compasses to discover a level-1 / level-2 place
  var S1 = [
    ['fern-steps', 'Fern Steps', { tablet: 1, compass: 1, coin: 1 }], ['frog-pool', 'Frog Pool', { arrow: 1, coin: 1 }], ['broken-arch', 'Broken Arch', { tablet: 2, coin: 1 }],
    ['hollow-tree', 'Hollow Tree', { compass: 2, coin: 1 }], ['snake-ford', 'Snake Ford', { arrow: 1, compass: 1 }], ['moth-cave', 'Moth Cave', { jewel: 1 }],
    ['sunken-well', 'Sunken Well', { coin: 3 }], ['statue-row', 'Statue Row', { arrow: 1, tablet: 1 }], ['root-gate', 'Root Gate', { tablet: 2 }], ['echo-pit', 'Echo Pit', { compass: 3 }]
  ];
  var S2 = [
    ['crystal-vault', 'Crystal Vault', { jewel: 2 }], ['lava-stair', 'Lava Stair', { arrow: 1, jewel: 1 }], ['sky-altar', 'Sky Altar', { tablet: 2, jewel: 1 }], ['drowned-hall', 'Drowned Hall', { jewel: 1, coin: 2, compass: 1 }],
    ['thorn-palace', 'Thorn Palace', { arrow: 2, tablet: 1 }], ['star-pool', 'Star Pool', { arrow: 1, tablet: 2, compass: 1 }]
  ];
  // ---- idols: they lie face up on the hidden places from the start (a second one, face down, on the deep ones). 3 points each. ----
  var ID = [
    ['idol-owl', 'Owl Idol', [g(2)]], ['idol-frog', 'Frog Idol', [{ d: 1 }]], ['idol-sun', 'Sun Idol', [g(0, 0, 1)]], ['idol-snake', 'Snake Idol', [{ x: 1 }]],
    ['idol-moon', 'Moon Idol', [g(1, 1)]], ['idol-boar', 'Boar Idol', [g(0, 0, 1)]], ['idol-fish', 'Fish Idol', [g(2)]], ['idol-bat', 'Bat Idol', [g(0, 1)]],
    ['idol-cat', 'Lynx Idol', [g(0, 0, 1)]], ['idol-bird', 'Heron Idol', [{ d: 1 }]], ['idol-ape', 'Ape Idol', [{ x: 1 }]], ['idol-star', 'Star Idol', [g(0, 0, 0, 1)]],
    ['idol-turtle', 'Turtle Idol', [g(1)]], ['idol-crane', 'Crane Idol', [g(0, 1)]], ['idol-ram', 'Ram Idol', [g(0, 0, 1)]], ['idol-moth', 'Moth Idol', [g(1, 1)]]
  ];
  // an idol set in one of your four shrines gives one of these five gifts; a shrine left empty scores 1, 2, 3, 4
  var SHRINE = [{ id: 'sh-jewel', ops: [pay(1), g(0, 0, 0, 0, 1)], text: 'a coin for a jewel' }, { id: 'sh-arrow', ops: [g(0, 0, 0, 1)], text: '1 arrowhead' },
    { id: 'sh-tablet', ops: [g(0, 0, 2)], text: '2 tablets' }, { id: 'sh-goods', ops: [g(1, 1)], text: '1 coin and 1 compass' }, { id: 'sh-draw', ops: [{ d: 1 }], text: 'draw a card' }];
  var SLOTS = 4;
  // ---- helpers: silver when hired, gold when trained; one use a round, a free action (main: 1 = it is the turn's main action). ----
  var AS = [
    ['h-digger', 'Bram', 'digger', [g(2)], [g(3)]],
    ['h-reader', 'Edda', 'reader', [g(0, 0, 1)], [g(1, 0, 1)]],
    ['h-mender', 'Ravi', 'mender', [{ pt: ['boot'] }, g(0, 0, 0, 1)], [g(0, 0, 0, 1)]],
    ['h-trader', 'Zora', 'trader', [pay(1), g(0, 0, 0, 1)], [pay(1), { or: [[g(0, 0, 0, 1)], [g(0, 0, 0, 0, 1)]] }]],
    ['h-medic', 'Lotte', 'medic', [{ x: 1 }], [g(0, 1), { x: 1 }]],
    ['h-porter', 'Finn', 'porter', [{ d: 1 }, { u: [] }], [{ d: 1 }]],
    ['h-pilot', 'Amara', 'pilot', [{ or: [[g(1)], [{ tv: ['plane'] }]] }], [{ or: [[g(2)], [{ tv: ['plane', 'plane'] }]] }]],
    ['h-driver', 'Noor', 'driver', [{ or: [[g(0, 1)], [{ tv: ['car'] }]] }], [{ or: [[g(1, 1)], [{ tv: ['car', 'car'] }]] }]],
    ['h-skipper', 'Oskar', 'skipper', [{ or: [[g(0, 1)], [{ tv: ['ship'] }]] }], [{ or: [[g(1, 1)], [{ tv: ['ship', 'ship'] }]] }]],
    ['h-buyer', 'Tomas', 'buyer', [{ or: [[{ b: 'i', o: 1 }], [{ b: 'a', o: 1 }]] }], [{ or: [[{ b: 'i', o: 2 }], [{ b: 'a', o: 2 }]] }], 1],
    ['h-polisher', 'Imani', 'polisher', [{ or: [[{ p: { tablet: 1 } }, g(0, 0, 0, 1)], [{ p: { arrow: 1 } }, g(0, 0, 0, 0, 1)]] }], [g(0, 1), { or: [[{ p: { tablet: 1 } }, g(0, 0, 0, 1)], [{ p: { arrow: 1 } }, g(0, 0, 0, 0, 1)]] }]],
    ['h-scout', 'Mei', 'scout', [g(0, 1)], [g(0, 2)]]
  ];
  // ---- the climb: 7 steps and the temple. Each step has 1 to 3 stones; a bridge (from = stones of the step below) has its price.
  //      g = what the magnifier gets on this step, n = what the notebook gets. tile = with how many players an extra for the first lies there (1 = always). ----
  var c = function (o, from, tile) { return { c: o, from: from, tile: tile || 0 }; };
  var TRACK = [
    { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
    { sp: [c({ compass: 1, arrow: 1 }, [0]), c({ jewel: 1 }, [0])], g: [g(1)], n: [{ as: 1 }] },
    { sp: [c({ jewel: 1 }, [0], 1), c({ tablet: 1, arrow: 1 }, [0, 1], 1)], g: [g(0, 1)], n: [{ as: 1 }] },
    { sp: [c({ tablet: 2, arrow: 1 }, [0, 1], 4)], g: [g(0, 1)], n: [{ up: 1 }] },
    { sp: [c({ coin: 1, tablet: 1, arrow: 1 }, [0], 1), c({ tablet: 1, jewel: 1 }, [0], 1), c({ arrow: 2 }, [0], 1)], g: [g(0, 1)], n: [{ up: 1 }] },
    { sp: [c({ coin: 1, jewel: 1 }, [0, 1, 2], 4)], g: [g(0, 1)], n: [g(0, 3)] },
    { sp: [c({ compass: 1, jewel: 1 }, [0], 1), c({ tablet: 2, arrow: 1 }, [0], 1)], g: [{ d: 1 }], n: [{ b: 'a', o: 9 }] },
    { sp: [c({ coin: 1, tablet: 1, arrow: 1 }, [0, 1], 3), c({ tablet: 1, jewel: 1 }, [1], 3)], g: [g(0, 1)], n: [{ beat: 1 }] },
    { sp: [c({ coin: 1, compass: 1, jewel: 1 }, [0, 1])], g: [], n: [] }
  ];
  // 18 extras for the first on a stone; one waits in the temple for each player
  var TILES = [[g(1)], [g(1)], [g(1)], [g(0, 1)], [g(0, 1)], [g(0, 1)], [g(0, 0, 1)], [g(0, 0, 1)], [g(0, 0, 1)], [g(0, 0, 1)], [g(0, 0, 0, 1)], [g(0, 0, 0, 1)], [{ x: 1 }], [{ x: 1 }], [{ d: 1 }], [{ d: 1 }], [{ rf: 1 }], [{ rf: 1 }]];
  var DREAD_SUPPLY = 19;   // Dread cards in the box (2 start in each deck); when they run out, a fear tile worth -2 instead
  var GLASS_VP = [0, 1, 2, 4, 6, 9, 12, 16, 23], NOTE_VP = [0, 0, 1, 2, 4, 6, 8, 10, 10], TOP = 8;
  // temple tiles: three prices (a coin and 2 tablets | a jewel | a compass and an arrowhead); 2 points for one, 6 for two next to each other, 11 for all three
  var TP = [{ coin: 1, tablet: 2 }, { jewel: 1 }, { compass: 1, arrow: 1 }], sum = function () { return Object.assign.apply(null, [{}].concat([].slice.call(arguments))); };
  var tiles = function (TP) { return [{ vp: 11, cost: sum(TP[0], TP[1], TP[2]) }, { vp: 6, cost: sum(TP[0], TP[1]) }, { vp: 6, cost: sum(TP[1], TP[2]) }, { vp: 2, cost: TP[0] }, { vp: 2, cost: TP[1] }, { vp: 2, cost: TP[2] }]; }, TEMPLE = tiles(TP);
  // ---- the second side of the board: other travel signs, another climb. An idol is the price of the lost explorer; two steps frighten the magnifier. ----
  var TRACK2 = [
    { sp: [{ c: {}, from: [], tile: 0 }], g: [], n: [] },
    { sp: [c({ compass: 1, tablet: 2 }, [0]), c({ jewel: 1 }, [0])], g: [g(1)], n: [{ as: 1 }] },
    { sp: [c({ coin: 1, compass: 1, arrow: 1 }, [0], 1), c({ tablet: 1, jewel: 1 }, [0, 1], 3), c({ arrow: 2 }, [1], 1)], g: [g(2)], n: [{ x: 1 }] },
    { sp: [c({ tablet: 2, arrow: 1 }, [0, 1], 1), c({ coin: 1, jewel: 1 }, [1, 2], 1)], g: [{ d: 1 }], n: [{ up: 1 }] },
    { sp: [c({ idol: 1 }, [0, 1])], g: [{ res: 1 }], n: [{ b: 'a', o: 9 }] },
    { sp: [c({ arrow: 2 }, [0], 4), c({ tablet: 1, jewel: 1 }, [0], 4)], g: [{ up: 1 }], n: [{ rf: 1 }] },
    { sp: [c({ tablet: 1, jewel: 1 }, [0], 1), c({ compass: 1, tablet: 3 }, [0, 1], 1)], g: [{ fear: 1 }], n: [{ d: 1 }] },
    { sp: [c({ coin: 1, tablet: 1, arrow: 1 }, [0, 1])], g: [{ fear: 1 }], n: [g(0, 0, 0, 0, 1)] },
    { sp: [c({ compass: 1, arrow: 1, jewel: 1 }, [0])], g: [], n: [] }
  ];
  var BOARDS = { 1: { TRACK: TRACK, GLASS_VP: GLASS_VP, NOTE_VP: NOTE_VP, TEMPLE: TEMPLE, SLOT1: SLOT1, SLOT2: SLOT2 },
    2: { TRACK: TRACK2, GLASS_VP: [0, 1, 2, 3, 4, 5, 10, 15, 23], NOTE_VP: [0, 0, 3, 4, 5, 8, 12, 15, 15], TEMPLE: tiles([{ compass: 1, tablet: 2 }, { jewel: 1 }, { coin: 1, arrow: 1 }]),
      SLOT1: [['car'], ['car'], ['ship'], ['ship'], ['car'], ['boot', 'boot'], ['plane'], ['ship']], SLOT2: [['car', 'car'], ['boot', 'plane'], ['car', 'ship'], ['ship', 'ship']] } };
  var bd = function (G) { return BOARDS[G.side || 1]; };
  var TEMPLE_ARRIVE = [23, 21, 20, 19];   // magnifier points in the temple, by order of arrival
  var GUARD_VP = 5, IDOL_VP = 3, IDOL_SLOT_VP = [1, 2, 3, 4], ROUNDS = 5, HAND = 5, ROW = 6, EXPL = 2;
  var START = [{ coin: 2, compass: 0 }, { coin: 1, compass: 1 }, { coin: 2, compass: 1 }, { coin: 1, compass: 2 }];   // by turn order
  // ---- the rival crew (alone): 10 tiles a round. Five block a place; five act, each in a calm and a bold version (level = how many are bold). ----
  var RIVAL = RES.map(function (k) { return { id: 'rv-' + k, name: 'Dig', a: 'dig', k: k }; }).concat([{ id: 'rv-scout', name: 'Discover', a: 'scout' }, { id: 'rv-study', name: 'Climb', a: 'study' }, { id: 'rv-hunt', name: 'Hunt', a: 'hunt' }, { id: 'rv-buyi', name: 'Buy an item', a: 'buyi' }, { id: 'rv-buya', name: 'Buy an artifact', a: 'buya' }]);
  var RIVAL_BOLD = { easy: 0, normal: 2, hard: 5 };
  // ---- rivals with a style: what they like, in words, and the weights the computer plays with (ai.js) ----
  var STYLES = { research: { name: 'scholar', say: 'climbs to the temple' }, explore: { name: 'explorer', say: 'finds ruins and beats guardians' }, cards: { name: 'collector', say: 'collects strong cards' }, mixed: { name: 'all-rounder', say: 'takes what is best' } };
  var signs = function (t) { return t.split('').map(function (x) { return TL[x]; }); };
  function mk(arr, t) { var o = {}; arr.forEach(function (r) { o[r[0]] = { id: r[0], t: t, name: r[1], cost: r[2], tr: signs(r[3]), vp: r[4], ops: r[5], free: !!r[6] }; }); return o; }
  var CARDS = Object.assign({}, BASIC, mk(I, 'item'), mk(A, 'art'));
  var GUARD = {}; GU.forEach(function (r) { GUARD[r[0]] = { id: r[0], name: r[1], cost: r[2], tr: signs(r[3]), boon: r[4] }; });
  var SITE = {}; S1.forEach(function (r) { SITE[r[0]] = { id: r[0], lvl: 1, name: r[1], rew: r[2] }; }); S2.forEach(function (r) { SITE[r[0]] = { id: r[0], lvl: 2, name: r[1], rew: r[2] }; });
  CAMP.forEach(function (c) { SITE[c.id] = { id: c.id, lvl: 0, name: c.name, rew: c.rew, use: c.use }; });
  var IDOL = {}; ID.forEach(function (r) { IDOL[r[0]] = { id: r[0], name: r[1], gift: r[2] }; });
  var HELP = {}; AS.forEach(function (r) { HELP[r[0]] = { id: r[0], name: r[1], job: r[2], s: r[3], g: r[4], main: !!r[5] }; });
  // plain-words text of an op list
  var n1 = function (t) { return t.map(function (x) { return TNAME[x]; }).join(' and '); };
  function opText(ops) {
    return (ops || []).map(function (o) {
      if (o.per) return 'gain ' + resText(o.g) + ' for each ' + (o.per === 'idol' ? 'idol you have' : 'guardian you beat') + ', up to ' + o.max;
      if (o.g) return 'gain ' + resText(o.g);
      if (o.p) return 'pay ' + resText(o.p);
      if (o.pt) return 'pay a ' + n1(o.pt);
      if (o.d) return 'draw ' + o.d + ' card' + (o.d > 1 ? 's' : '');
      if (o.x) return 'drop a card for good';
      if (o.u) return 'use up a card' + (o.u.length ? ' to ' + opText(o.u) : ' from your hand');
      if (o.tv) return 'get ' + (o.tv.length > 1 ? o.tv.length + ' ' + TNAME[o.tv[0]] + 's' : 'a ' + TNAME[o.tv[0]]) + ' for this turn';
      if (o.r) return 'climb one step free with your notebook';
      if (o.rd) return 'climb one step for ' + resText(o.rd) + ' less';
      if (o.res) return 'rescue a lost explorer, who joins you as a helper';
      if (o.fear) return 'take a Dread card';
      if (o.look) return o.low ? (o.look > 1 ? 'look at the bottom ' + o.look + ' cards of your deck and keep one' : 'draw the bottom card of your deck') : 'look at the top ' + o.look + ' cards of your deck, keep one and put one back';
      if (o.peek) return 'take the goods of the next hidden ' + (o.peek === 2 ? 'deep ruin' : 'ruin') + ' in the stack';
      if (o.dug) return 'the last item of the stall is dropped, then take any dropped item for nothing';
      if (o.b) return o.o >= 9 ? 'take ' + (o.b === 'i' ? 'an item' : 'an artifact') + ' for nothing' : 'buy ' + (o.b === 'i' ? 'an item' : 'an artifact') + ' for ' + o.o + ' less' + (o.top ? ', the next one of the stack too' : '');
      if (o.fd) return 'send an explorer to a known place, the trip is free';
      if (o.mv != null) return 'move an explorer to a free ' + (o.mv ? 'camp or ruin' : 'camp') + ' and dig there';
      if (o.act) return 'take the goods of ' + o.act + ' different camps';
      if (o.beat) return 'beat a guardian ' + (o.any ? '' : 'where you stand ') + 'for nothing';
      if (o.as) return 'hire a helper';
      if (o.up) return 'train a helper to gold';
      if (o.rf) return 'wake one of your helpers';
      if (o.use) return 'use the ' + (o.use === 's' ? 'silver' : 'gold') + ' skill of a waiting helper';
      if (o.ex) return 'this card leaves the game';
      if (o.two) return 'pick two: ' + o.two.map(opText).join(' / ');
      if (o.or) return o.or.map(function (x) { return x.length ? opText(x) : 'nothing'; }).join(' OR ');
      return '';
    }).join(', then ');
  }
  function resText(r) { return Object.keys(r).map(function (k) { return r[k] + ' ' + RNAME[k] + (r[k] > 1 ? (k === 'compass' ? 'es' : 's') : ''); }).join(' + '); }
  Object.keys(CARDS).forEach(function (k) { var c = CARDS[k]; if (!c.text) c.text = opText(c.ops).replace(/^./, function (m) { return m.toUpperCase(); }) + '.' + (c.free ? ' Free: it costs no turn.' : ''); });
  Object.keys(GUARD).forEach(function (k) { var g = GUARD[k]; g.text = 'Gift: ' + opText(g.boon) + '.'; });

  // ---- STORY: every narrative line of the guided prologue and Quick games in one place (Story chapters live in campaign.json). See STORY.md.
  var STORY = {
    guide: { name: 'Pell Ardent', short: 'Pell', mark: 'P' }, rival: { name: 'Tamsin Reed', why: 'wants the temple map for her museum' },
    tut: {
      hand: ['Ch 1 · Landfall', 'The boat is gone. Trail Notes will point us inland.'],
      play: ['Ch 1 · Landfall', 'One action a turn, then Tamsin moves. Play it for +1 compass.'],
      ruin: ['Ch 2 · The ruin', 'Tamsin took a camp. Spend 3 compasses on that hidden ruin.'],
      disc: ['Ch 2 · The ruin', 'Your two Dread cards can pay the two Boots.'],
      idol: ['Ch 2 · The ruin', 'An idol, worth 3 points! Set it in a shrine.'],
      shrine: ['Ch 2 · The ruin', 'The shrine gives 3 coins. Its slot was only worth 1 point.'],
      beat: ['Ch 2 · The guardian', 'The Glass Moth guards the ruin. You can face it.'],
      over: ['Ch 2 · The guardian', 'Pay its price for 5 points and a boon.'],
      boon: ['Ch 3 · Supplies', 'Tamed! Its boon is free. Use it now.'],
      useboon: ['Ch 3 · Supplies', 'The Moth lets your magnifier climb a research row.'],
      market: ['Ch 3 · Supplies', 'Research pays at the end. Now shop while Tamsin is out.'],
      buy: ['Ch 3 · Supplies', 'Items cost coins. They go under your deck.'],
      pass: ['Ch 3 · Supplies', 'Nothing left to do. Pass. The round ends when all pass.'],
      dig: ['Ch 4 · Last light', 'New day, last round. Dig a camp.'],
      digit: ['Ch 4 · Last light', 'Pay its travel with a card to get the loot.'],
      pass2: ['Ch 4 · Last light', 'Light is fading. Pass, and we count up.'],
      score: ['Ch 4 · The count', '']
    },
    // coached first game: every rule, said once, the first time it matters (TUTORIAL-COVERAGE.md lists the same ids)
    coach: {
      setup: 'You hold 5 cards. Two Dread cards: -1 point each.',
      oneaction: 'One action a turn, then Tamsin moves.',
      play: 'A played card gives what it shows.',
      rival: 'Tamsin follows the same rules as you.',
      travel: 'A card pays a travel icon, then is discarded.',
      dig: 'Glowing camps are open. One explorer per site.',
      discover: 'Enough compasses: you can explore a hidden ruin.',
      deep: 'Deep ruins pay more but cost 6 compasses.',
      plane: 'Missing an icon? 2 coins buy a Plane.',
      idol: 'An idol: 3 points at the end.',
      guardian: 'A guardian woke! Overcome it for 5 points.',
      shrine: 'Set an idol in a shrine for a boon.',
      slots: 'Empty shrine slots score points too.',
      overcome: 'Pay its price now: 5 points and a boon.',
      boon: 'A boon is free and works once.',
      research: 'Climb research: higher rows score more.',
      notebook: 'Your notebook can climb behind the magnifier.',
      temple: 'You reached the temple. Buy tiles for big points.',
      buyitem: 'Coins buy items. They go under your deck.',
      buyart: 'Compasses buy artifacts. They work at once.',
      exile: 'Exile removes a card for good. Drop Dread.',
      pass: 'Tamsin passed. The round ends when all pass.',
      roundend: 'New round. Explorers come home, you draw to 5.',
      fear: 'An explorer fled a guardian: take a Dread card.',
      score: 'Research, temple, idols, shrines, guardians, cards, minus Dread.',
      tiebreak: 'Ties go to whoever reached the temple first.',
      rounds: 'A full game has 5 rounds. This had 1.'
    },
    endWin: 'You beat Tamsin. The island awaits.', endLose: 'Tamsin won this one. Ready for a rematch?',
    quick: { intro: ['Fresh footprints on the beach: someone landed before you.', 'Storm clouds over the vines. Five rounds before the rain.', 'A rival crew hums at their campfire. Outdig them.'],
      win: 'The island remembers your name.', lose: 'The vines close behind you. Come back stronger.' }
  };
  var VD = { STORY: STORY, RES: RES, RNAME: RNAME, TRAVEL: TRAVEL, TNAME: TNAME, CARDS: CARDS, START_DECK: START_DECK, ITEMS: I.map(function (r) { return r[0]; }), ARTS: A.map(function (r) { return r[0]; }),
    GUARD: GUARD, GUARDS: GU.map(function (r) { return r[0]; }), SITE: SITE, CAMP: CAMP, CAMP2: CAMP2, SLOT1: SLOT1, SLOT2: SLOT2, DISC: DISC, S1: S1.map(function (r) { return r[0]; }), S2: S2.map(function (r) { return r[0]; }),
    IDOL: IDOL, IDOLS: ID.map(function (r) { return r[0]; }), SHRINE: SHRINE, SLOTS: SLOTS, HELP: HELP, HELPERS: AS.map(function (r) { return r[0]; }), BOARDS: BOARDS, bd: bd, TRACK: TRACK, TILES: TILES, DREAD_SUPPLY: DREAD_SUPPLY, NOTE_VP: NOTE_VP, GLASS_VP: GLASS_VP, TOP: TOP, TEMPLE: TEMPLE, TEMPLE_ARRIVE: TEMPLE_ARRIVE,
    GUARD_VP: GUARD_VP, IDOL_SLOT_VP: IDOL_SLOT_VP, IDOL_VP: IDOL_VP, ROUNDS: ROUNDS, HAND: HAND, ROW: ROW, EXPL: EXPL, START: START, RIVAL: RIVAL, RIVAL_BOLD: RIVAL_BOLD, STYLES: STYLES, opText: opText, resText: resText };
  if (typeof module !== 'undefined' && module.exports) module.exports = VD; else root.VD = VD;
})(typeof window !== 'undefined' ? window : this);

/* Vinegrave data: every card, place, guardian, idol, helper and the climb. Names, words and pictures are our own; price, points, trip signs and what a thing DOES
   follow the published game (rules-notes.md). The last field of a row (i01, a01, g01, r01, d01) is its neutral number in card-test.js. No value is a guess: pub:0 would mark one. Works in node (module.exports) and the page (window.VD).
   Effects are small op lists, read by engine.js:
   {g:{res:n}} gain · {p:{res:n}} pay (nothing after it happens if you cannot) · {pt:['boot']} pay a trip sign · {d:n} draw · {x:1} exile (hand or play area)
   {u:[ops]} use up a hand card, then ops · {tv:['plane']} trip signs for this turn · {r:'n'} free notebook step · {rd:{res:n}} research, cheaper
   {b:'i'|'a', o:n} buy cheaper · {fd:1} send an explorer to a known place, trip free · {mv:lvl} move an explorer to a free place up to that level and use it
   {act:n, l:lvl, un:1} use n different places of that level (un = only where nobody stands) · {own:2} use a place where I stand (a deep one costs 2 compasses)
   {go:['car'], cp:n} dig or discover as a part of the effect: those trip signs are already paid, a discovery costs n compasses less · {fd:1, l:0, tw:1} ... to a camp, used twice
   {b:'i', o:9, to:'hand'|'deck'} a free item into the hand / on top of the deck · {end:1} this ends my round (pass) · {bk:1} an explorer comes home · {wild:1} all my trip signs are Planes this round
   {cr:1} move a guardian from my place to a free one and use that · {brave:1} no Dread from guardians this round · {off:1} an idol comes out of its shrine · {sw:1} change a helper · {fear:1} take a Dread card
   {beat:1} beat a guardian for nothing (any:1 = also where nobody stands) · {as:1} hire a helper · {up:1} train one to gold
   {rf:1} wake a helper · {use:'s'|'g'} use a waiting helper's silver / gold skill · {per:'idol'|'guard', g:{}, max:n} · {two:[ops..]} pick two · {or:[ops..]} pick one · {ex:1} exile this card */
(function (root) {
  var RES = ['coin', 'compass', 'tablet', 'arrow', 'jewel'];
  var RNAME = { coin: 'coin', compass: 'compass', tablet: 'tablet', arrow: 'arrowhead', jewel: 'jewel' };
  var TRAVEL = ['boot', 'car', 'ship', 'plane'], TL = { b: 'boot', c: 'car', s: 'ship', p: 'plane' };
  var TNAME = { boot: 'Boot', car: 'Jeep', ship: 'Boat', plane: 'Plane' };
  var g = function (coin, compass, tablet, arrow, jewel) { var o = {}; [coin, compass, tablet, arrow, jewel].forEach(function (n, i) { if (n) o[RES[i]] = n; }); return { g: o }; };
  var pay = function (coin, compass) { var o = {}; if (coin) o.coin = coin; if (compass) o.compass = compass; return { p: o }; };
  var UPG = { or: [[{ p: { tablet: 1 } }, g(0, 0, 0, 1)], [{ p: { arrow: 1 } }, g(0, 0, 0, 0, 1)]], better: 1 };   // a tablet into an arrowhead, or an arrowhead into a jewel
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
    ['journal', 'Dusty Journal', 3, 'cs', 1, [{ ex: 1 }, { r: 'n' }], 0, 'i01'],
    ['whistle', 'Bone Whistle', 3, 'c', 1, [g(0, 1), { act: 1, l: 0, un: 1 }], 0, 'i02'],
    ['canteen', 'Dented Canteen', 2, 's', 1, [{ ex: 1 }, { d: 3 }], 0, 'i03'],
    ['spyglass', 'Folding Spyglass', 4, 's', 1, [{ act: 1, l: 1 }], 0, 'i04'],
    ['mule', 'Pack Mule', 4, 'cc', 1, [{ d: 1 }, g(1, 1)], 0, 'i05'],
    ['codebook', 'Cipher Codebook', 2, 's', 1, [g(0, 0, 2)], 1, 'i06'],
    ['chisel', 'Mason Chisel', 1, 'c', 1, [pay(0, 1), g(0, 0, 0, 0, 1)], 0, 'i07'],
    ['ledger', 'Trade Ledger', 1, 's', 1, [{ or: [[g(2)], [g(3), { end: 1 }]] }], 1, 'i08'],
    ['satchel', 'Field Satchel', 2, 's', 1, [{ u: [{ d: 2 }] }], 0, 'i09'],
    ['jeepkey', 'Spare Jeep Key', 3, 'cc', 1, [{ d: 1 }, { go: ['car'] }], 0, 'i10'],
    ['ropebridge', 'Rope Bridge Kit', 1, 'cc', 1, [g(0, 1), { go: ['boot', 'boot'] }], 0, 'i11'],
    ['crate', 'Supply Crate', 2, 'p', 1, [{ ex: 1 }, { b: 'i', o: 9, to: 'hand' }], 0, 'i12'],
    ['flares', 'Signal Flares', 4, 'ss', 1, [pay(0, 1), { beat: 1 }], 0, 'i13'],
    ['brush', 'Soft Brush', 3, 'c', 3, [{ per: 'idol', g: { compass: 1 }, max: 3 }], 0, 'i14'],
    ['rope', 'Coil of Rope', 3, 'c', 1, [g(1), { look: 1, low: 1 }], 0, 'i15'],
    ['mapcase', 'Leather Map Case', 1, 's', 1, [{ ex: 1 }, g(0, 3)], 0, 'i16'],
    ['sledge', 'Rock Sledge', 4, 'cc', 1, [{ d: 2 }], 0, 'i17'],
    ['lamp', 'Tin Lamp', 2, 's', 2, [{ x: 1 }, g(0, 0, 1)], 0, 'i18'],
    ['pickaxe', 'Short Pickaxe', 1, 'c', 1, [pay(0, 1), g(0, 0, 1, 1)], 0, 'i19'],
    ['permit', 'Dig Permit', 4, 's', 1, [{ b: 'a', o: 3, top: 1 }], 0, 'i20'],
    ['tarp', 'Oilcloth Tarp', 2, 's', 2, [{ x: 1 }, g(0, 1)], 0, 'i21'],
    ['lantern', 'Storm Lantern', 3, 'c', 2, [{ act: 1, l: 0 }], 0, 'i22'],
    ['sling', 'Pocket Sling', 2, 'c', 2, [{ per: 'guard', g: { compass: 1 }, max: 3 }], 0, 'i23'],
    ['airship', 'Survey Airship', 2, 'p', 1, [{ ex: 1 }, { go: ['plane'], cp: 3 }], 0, 'i24'],
    ['theodolite', 'Theodolite', 3, 'cc', 3, [g(0, 2)], 1, 'i25'],
    ['hatchet', 'Trail Hatchet', 3, 'cs', 1, [{ two: [[{ x: 1 }], [g(1)], [g(0, 1)], [g(0, 0, 1)]] }], 0, 'i26'],
    ['dinghy', 'Rubber Dinghy', 3, 'ss', 1, [{ d: 1 }, { go: ['ship'] }], 0, 'i27'],
    ['tent', 'Canvas Tent', 4, 'c', 2, [{ own: 2 }], 0, 'i28'],
    ['hammock', 'Jungle Hammock', 2, 'c', 2, [{ u: [{ d: 1 }, { x: 1 }] }], 0, 'i29'],
    ['scale', 'Jeweller Scale', 1, 'ss', 1, [g(2)], 1, 'i30'],
    ['seaplane', 'Seaplane Ticket', 4, 'pp', 3, [{ go: ['plane'], cp: 2 }], 0, 'i31'],
    ['almanac', 'Tide Almanac', 3, 'ss', 2, [{ or: [[g(1, 1)], [g(0, 3), { end: 1 }]] }], 1, 'i32'],
    ['quiver', 'Hunter Quiver', 2, 'c', 1, [{ ex: 1 }, { beat: 1, any: 1 }], 0, 'i33'],
    ['machete', 'Brush Machete', 4, 'c', 1, [{ x: 1 }, g(0, 2)], 0, 'i34'],
    ['radio', 'Field Radio', 2, 's', 2, [{ b: 'i', o: 3, top: 1 }], 0, 'i35'],
    ['kettle', 'Camp Kettle', 1, 's', 1, [g(1, 1)], 1, 'i36'],
    ['gramophone', 'Record Player', 2, 'c', 1, [{ ex: 1 }, { b: 'a', o: 4 }], 0, 'i37'],
    ['lockbox', 'Iron Lockbox', 2, 's', 2, [{ u: [g(0, 0, 0, 0, 1)] }], 0, 'i38'],
    ['camera', 'Box Camera', 3, 's', 1, [g(1), { per: 'out', g: { compass: 1 }, max: 2 }], 0, 'i39'],
    ['sextant', 'Brass Sextant', 3, 'ss', 3, [g(0, 2)], 1, 'i40']
  ];
  // ---- artifacts: bought with compasses, work at once; from your hand they cost 1 tablet. Always a main action, always a Plane. ----
  var A = [
    ['gold-mask', 'Sunken Gold Mask', 4, 'p', 3, [{ d: 1 }, g(1)], 0, 'a01'],
    ['old-codex', 'Old Codex', 4, 'p', 1, [pay(0, 1), { peek: 2 }], 0, 'a02'],
    ['ancestor-mask', 'Ancestor Mask', 4, 'p', 1, [{ fear: 1 }, g(0, 0, 0, 2)], 0, 'a03'],
    ['ash-urn', 'Ash Urn', 4, 'p', 1, [{ fear: 1 }, g(1, 0, 3)], 0, 'a04'],
    ['obsidian-mirror', 'Obsidian Mirror', 4, 'p', 1, [{ mv: 1 }], 0, 'a05'],
    ['root-sceptre', 'Root Sceptre', 4, 'p', 2, [{ x: 1 }, g(0, 0, 0, 1)], 0, 'a06'],
    ['gilded-beetle', 'Gilded Beetle', 4, 'p', 2, [{ b: 'i', o: 9, to: 'deck' }], 0, 'a07'],
    ['coral-throne', 'Coral Throne', 4, 'p', 2, [{ x: 1 }, { act: 1, l: 0, un: 1 }], 0, 'a08'],
    ['storm-horn', 'Storm Horn', 4, 'p', 1, [{ u: [{ rf: 2 }] }], 0, 'a09'],
    ['lava-blade', 'Lava Blade', 4, 'p', 1, [{ beat: 1 }], 0, 'a10'],
    ['rain-drum', 'Rain Drum', 4, 'p', 2, [{ or: [[{ look: 1, low: 1 }], [{ look: 2, low: 1 }]] }], 0, 'a11'],
    ['jade-frog', 'Jade Frog', 4, 'p', 2, [UPG, g(3)], 0, 'a12'],
    ['stone-heart', 'Stone Heart', 4, 'p', 2, [{ dug: 1 }], 0, 'a13'],
    ['world-seed', 'World Seed', 4, 'p', 2, [{ or: [[{ look: 1 }], [{ look: 2, back: 1 }], [{ look: 3, back: 1 }]] }], 0, 'a14'],
    ['vine-crown', 'Vine Crown', 4, 'p', 2, [{ cr: 1 }], 0, 'a15'],
    ['star-chart', 'Star Chart', 4, 'p', 2, [pay(1), { act: 2, l: 0 }], 0, 'a16'],
    ['feather-cloak', 'Feather Cloak', 4, 'pp', 2, [{ bk: 1 }, { wild: 1 }], 0, 'a17'],
    ['ember-mask', 'Ember Mask', 3, 'p', 2, [{ fear: 1 }, g(4)], 0, 'a18'],
    ['bone-dice', 'Bone Dice', 3, 'p', 1, [UPG, g(2)], 0, 'a19'],
    ['wind-chime', 'Wind Chime', 3, 'p', 1, [{ d: 1 }, { x: 1 }], 0, 'a20'],
    ['moss-idol', 'Moss Figurine', 3, 'p', 1, [{ x: 1 }, g(2)], 0, 'a21'],
    ['bat-wing-fan', 'Bat Wing Fan', 3, 'p', 1, [g(1), { use: 'g' }], 0, 'a22'],
    ['thorn-key', 'Thorn Key', 3, 'p', 1, [{ fd: 1, l: 0, tw: 1 }], 0, 'a23'],
    ['tide-shell', 'Tide Shell', 3, 'p', 1, [{ rd: { jewel: 1 } }], 0, 'a24'],
    ['moon-comb', 'Moon Comb', 3, 'p', 1, [{ mv: 0 }], 0, 'a25'],
    ['tusk-horn', 'Tusk Horn', 3, 'p', 1, [g(0, 0, 0, 1), { brave: 1 }], 0, 'a26'],
    ['spirit-bowl', 'Spirit Bowl', 3, 'p', 2, [g(2), { use: 's' }], 0, 'a27'],
    ['glyph-stone', 'Glyph Stone', 3, 'p', 1, [{ peek: 1 }], 0, 'a28'],
    ['twin-idols', 'Twin Statuettes', 3, 'p', 2, [{ off: 1 }], 0, 'a29'],
    ['sky-lens', 'Sky Lens', 3, 'p', 2, [{ rf: 1 }], 0, 'a30'],
    ['serpent-ring', 'Serpent Ring', 2, 'p', 1, [{ fear: 1 }, g(0, 0, 0, 0, 1)], 0, 'a31'],
    ['clay-cup', 'Clay Cup', 2, 'p', 1, [{ d: 1 }], 0, 'a32'],
    ['owl-totem', 'Owl Totem', 2, 'p', 1, [{ or: [[{ rd: { arrow: 1 } }], [{ rd: { tablet: 2 } }]] }], 0, 'a33'],
    ['reed-flute', 'Reed Flute', 2, 'p', 1, [{ sw: 1 }], 0, 'a34'],
    ['sun-disc', 'Sun Disc', 2, 'p', 1, [{ or: [[g(0, 0, 2)], [g(0, 0, 0, 0, 1), { end: 1 }]] }], 0, 'a35']
  ];
  // ---- guardians: 5 points each. [id, name, price in goods, price in trip signs, gift (once, a free action), number, 1 = the price is also a used-up hand card] ----
  var GU = [
    ['ash-jaguar', 'Ash Jaguar', { compass: 1, arrow: 1 }, '', [{ d: 1 }], 'g01', 1],
    ['bone-heron', 'Bone Heron', { tablet: 3 }, '', [{ tv: ['plane'] }], 'g02'],
    ['glass-moth', 'Glass Moth', { jewel: 1 }, 'b', [{ tv: ['plane'] }], 'g03'],
    ['temple-cat', 'Temple Lynx', { compass: 2, arrow: 1 }, '', [{ tv: ['ship'] }], 'g04'],
    ['moss-golem', 'Moss Golem', { compass: 1 }, 'bb', [{ x: 1 }], 'g05'],
    ['howl-bat', 'Howler Bat', { arrow: 1 }, 'p', [{ x: 1 }], 'g06'],
    ['vine-widow', 'Vine Widow', { coin: 1, arrow: 1 }, '', [{ x: 1 }], 'g07', 1],
    ['ember-hound', 'Ember Hound', { coin: 2, arrow: 1 }, '', [{ tv: ['car'] }], 'g08'],
    ['thunder-toad', 'Thunder Toad', { tablet: 1, arrow: 1 }, 'b', [{ x: 1 }], 'g09'],
    ['stone-ape', 'Stone Ape', { arrow: 1 }, 'c', [{ tv: ['ship'] }], 'g10'],
    ['tide-serpent', 'Tide Serpent', { arrow: 1 }, 's', [{ tv: ['car'] }], 'g11'],
    ['mire-crawler', 'Mire Crawler', { coin: 1, arrow: 1 }, 'b', [{ tv: ['car'] }], 'g12'],
    ['canopy-wyrm', 'Canopy Wyrm', { arrow: 1 }, 'p', [{ x: 1 }], 'g13'],
    ['old-warden', 'The Old Warden', { coin: 4 }, '', [UPG], 'g14'],
    ['rootback-boar', 'Rootback Boar', { coin: 1, compass: 1, arrow: 1 }, '', [{ tv: ['ship'] }], 'g15']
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
  // [id, name, goods, what else it does, number]; the wreck in the tree gives compasses OR an item, so its goods only say what it is good for
  var S1 = [
    ['fern-steps', 'Fern Steps', { coin: 1, tablet: 1 }, [{ d: 1 }], 'r01'], ['statue-row', 'Statue Row', { tablet: 1, arrow: 1 }, 0, 'r02'], ['snake-ford', 'Snake Ford', { tablet: 1, jewel: 1 }, [{ fear: 1 }], 'r03'],
    ['hollow-tree', 'Hollow Tree', { compass: 2 }, [{ or: [[g(0, 2)], [{ b: 'i', o: 9 }]] }], 'r04', 1], ['frog-pool', 'Frog Pool', { coin: 1, arrow: 1 }, 0, 'r05'], ['echo-pit', 'Echo Pit', { compass: 1, jewel: 1 }, [{ fear: 1 }], 'r06'],
    ['moth-cave', 'Moth Cave', { jewel: 1 }, 0, 'r07'], ['sunken-well', 'Sunken Well', { arrow: 1 }, [{ d: 1 }], 'r08'], ['root-gate', 'Root Gate', { compass: 1, arrow: 1 }, 0, 'r09'], ['broken-arch', 'Broken Arch', { coin: 1, tablet: 2 }, 0, 'r10']
  ];
  var S2 = [
    ['lava-stair', 'Lava Stair', { arrow: 1, jewel: 1 }, 0, 'd01'], ['sky-altar', 'Sky Altar', { tablet: 2, jewel: 1 }, 0, 'd02'], ['star-pool', 'Star Pool', { coin: 1, compass: 1, tablet: 1, arrow: 1 }, 0, 'd03'],
    ['crystal-vault', 'Crystal Vault', { tablet: 1, jewel: 1 }, [{ d: 1 }], 'd04'], ['thorn-palace', 'Thorn Palace', { tablet: 2, arrow: 2 }, [{ fear: 1 }], 'd05'], ['drowned-hall', 'Drowned Hall', { compass: 2, jewel: 1 }, 0, 'd06']
  ];
  // ---- idols: they lie face up on the hidden places from the start (a second one, face down, on the deep ones). 3 points each. ----
  var ID = [
    ['idol-owl', 'Owl Idol', [g(1)]], ['idol-frog', 'Frog Idol', [{ rf: 1 }]], ['idol-sun', 'Sun Idol', [g(0, 0, 1)]], ['idol-snake', 'Snake Idol', [{ x: 1 }]],
    ['idol-moon', 'Moon Idol', [g(0, 1)]], ['idol-boar', 'Boar Idol', [g(0, 0, 1)]], ['idol-fish', 'Fish Idol', [g(1)]], ['idol-bat', 'Bat Idol', [g(0, 1)]],
    ['idol-cat', 'Lynx Idol', [{ x: 1 }]], ['idol-bird', 'Heron Idol', [{ rf: 1 }]], ['idol-ape', 'Ape Idol', [{ x: 1 }]], ['idol-star', 'Star Idol', [UPG]],
    ['idol-turtle', 'Turtle Idol', [g(1)]], ['idol-crane', 'Crane Idol', [g(0, 1)]], ['idol-ram', 'Ram Idol', [g(0, 0, 1)]], ['idol-moth', 'Moth Idol', [UPG]]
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
    ['h-polisher', 'Imani', 'polisher', [UPG], [g(0, 1), UPG]],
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
  var TILES = [[g(1)], [g(1)], [g(1)], [g(0, 1)], [g(0, 1)], [g(0, 1)], [g(0, 0, 1)], [g(0, 0, 1)], [g(0, 0, 1)], [UPG], [UPG], [UPG], [{ x: 1 }], [{ x: 1 }], [{ x: 1 }], [{ d: 1 }], [{ d: 1 }], [{ d: 1 }]];   // six kinds, three of each
  var FEAR_TILES = 10, DREAD_SUPPLY = 19;   // Dread cards in the box (2 start in each deck); when they run out, a fear tile worth -2 instead
  var GLASS_VP = [0, 1, 2, 4, 6, 9, 12, 16, 23], NOTE_VP = [0, 0, 1, 2, 4, 6, 8, 10, 10], TOP = 8;
  // temple tiles: three prices (a coin and 2 tablets | a jewel | a compass and an arrowhead); 2 points for one, 6 for two next to each other, 11 for all three
  var TP = [{ coin: 1, tablet: 2 }, { jewel: 1 }, { compass: 1, arrow: 1 }], sum = function () { var o = {}; [].slice.call(arguments).forEach(function (c) { for (var k in c) o[k] = (o[k] || 0) + c[k]; }); return o; };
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
  // the climb of a box is laid over the climb of either shore; the places stay those of the shore
  var LAID = {}, bd = function (G) { var s = G.side || 1; if (!G.track) return BOARDS[s]; var k = s + G.track; return LAID[k] || (LAID[k] = Object.assign({}, BOARDS[s], VD.CLIMBS[G.track])); };
  var TEMPLE_ARRIVE = [23, 21, 20, 19];   // magnifier points in the temple, by order of arrival
  [1, 2].forEach(function (s) { BOARDS[s].TOP = TOP; BOARDS[s].ARRIVE = TEMPLE_ARRIVE; });
  var GUARD_VP = 5, IDOL_VP = 3, IDOL_SLOT_VP = [1, 2, 3, 4], ROUNDS = 5, HAND = 5, ROW = 6, EXPL = 2;
  var START = [{ coin: 2, compass: 0 }, { coin: 1, compass: 1 }, { coin: 2, compass: 1 }, { coin: 1, compass: 2 }];   // by turn order
  // ---- the rival crew (alone): 10 tiles a round. Five block a place; five act, each in a calm and a bold version (level = how many are bold). ----
  //      l / b = the arrow on the back of the calm / bold version: it decides the ties of the tile played before it. ----
  var RIVAL = RES.map(function (k) { return { id: 'rv-' + k, name: 'Dig', a: 'dig', k: k, l: k === 'compass' || k === 'arrow' ? 'right' : 'left' }; }).concat([{ id: 'rv-scout', name: 'Discover', a: 'scout', l: 'left', b: 'left', f: 'right' }, { id: 'rv-study', name: 'Climb', a: 'study', l: 'left', b: 'right', f: 'right' }, { id: 'rv-hunt', name: 'Hunt', a: 'hunt', l: 'right', b: 'right', f: 'right' }, { id: 'rv-buyi', name: 'Buy an item', a: 'buyi', l: 'left', b: 'left', f: 'left' }, { id: 'rv-buya', name: 'Buy an artifact', a: 'buya', l: 'left', b: 'left', f: 'right' }]);
  // the Discover tile, round 1 to 5: [level, does a guardian wake]; the calm one rests in the last round
  var RIVAL_FIND = { calm: [[1, 1], [1, 0], [1, 1], [2, 0], null], bold: [[1, 0], [1, 1], [1, 0], [2, 1], [2, 0]], fierce: [[1, 1], [1, 0], [1, 1], [2, 0], [2, 1]] };
  // ---- solo add-on: what the crew wants to do before you, 5 cards
  var GOALS = [{ id: 'item', name: 'An item', say: 'an item bought' }, { id: 'art', name: 'An artifact', say: 'an artifact bought' }, { id: 'find', name: 'A ruin', say: 'a ruin found' }, { id: 'glass', name: 'The climb', say: 'the magnifier moved up' }, { id: 'crew', name: 'Many explorers', say: 'explorers at work, 2 of yours or 3 of theirs' }];
  var RIVAL_BOLD = { easy: 0, normal: 2, hard: 5 };
  // ---- rivals with a style: what they like, in words, and the weights the computer plays with (ai.js) ----
  var STYLES = { research: { name: 'scholar', say: 'climbs to the temple' }, explore: { name: 'explorer', say: 'finds ruins and beats guardians' }, cards: { name: 'collector', say: 'collects strong cards' }, mixed: { name: 'all-rounder', say: 'takes what is best' } };
  var signs = function (t) { return t.split('').map(function (x) { return TL[x]; }); };
  function mk(arr, t) { var o = {}; arr.forEach(function (r) { o[r[0]] = { id: r[0], t: t, name: r[1], cost: r[2], tr: signs(r[3]), vp: r[4], ops: r[5], free: !!r[6], ref: r[7] }; }); return o; }
  // ---- the four single cards given away with the game (content/x2.json, x6.json)
  var PI = [['marching-cornet', 'Marching Cornet', 4, 'sc', 2, [{ st: 'cornet', val: 2.8, face: 'skills ×3', say: 'use the silver skill of up to three waiting helpers' }], 0, 'p01'], ['pocket-shrew', 'Pocket Shrew', 1, 'cs', 1, [{ st: 'shrew', val: 1.3, face: '1 home', say: 'one of your explorers comes home from a camp' }], 0, 'p04']],
    PA = [['listening-stones', 'Listening Stones', 3, 'p', 1, [{ st: 'spy', val: 2.5, face: 'copy a card', say: 'choose a card in another player\'s deck, use a copy of it, then that card goes on top of their deck (alone: one of 3 random cards the rival crew has taken)' }], 0, 'p02'], ['spiral-antler', 'Spiral Antler', 2, 'p', 1, [pay(1), { st: 'antler', val: 1.8, face: 'beat, no gift', say: 'beat a guardian where you stand, but its gift is lost' }], 0, 'p03']];
  var CARDS = Object.assign({}, BASIC, mk(I, 'item'), mk(A, 'art'), mk(PI, 'item'), mk(PA, 'art'));
  var GUARD = {}; GU.forEach(function (r) { GUARD[r[0]] = { id: r[0], name: r[1], cost: r[2], tr: signs(r[3]), boon: r[4], ref: r[5], use: r[6] || 0 }; });
  var SITE = {}; [S1, S2].forEach(function (S, k) { S.forEach(function (r) { SITE[r[0]] = { id: r[0], lvl: k + 1, name: r[1], rew: r[2], more: r[3] || [], ref: r[4], alt: r[5] || 0 }; }); });
  CAMP.forEach(function (c) { SITE[c.id] = { id: c.id, lvl: 0, name: c.name, rew: c.rew, use: c.use, more: [] }; });
  var IDOL = {}; ID.forEach(function (r) { IDOL[r[0]] = { id: r[0], name: r[1], gift: r[2] }; });
  var HELP = {}; AS.forEach(function (r) { HELP[r[0]] = { id: r[0], name: r[1], job: r[2], s: r[3], g: r[4], main: !!r[5] }; });
  // everything a place does, as one op list: goods first, then the rest
  function siteOps(S) { return S.pays ? [{ or: [[{ p: S.pays }, { g: S.rew }]] }] : S.use ? [{ u: [{ g: S.rew }] }] : (S.alt ? [] : [{ g: S.rew }]).concat(S.more); }
  // plain-words text of an op list
  var n1 = function (t) { return t.map(function (x) { return TNAME[x]; }).join(' and '); };
  function opText(ops) {
    return (ops || []).map(function (o) {
      var t5 = VD && VD.T5 && VD.T5(o); if (t5) return t5;
      if (o.xr) return (o.must ? 'drop ' : 'you may drop ') + (o.left ? 'the first item' : o.xr === 'i' ? 'an item' : 'a card') + ' of the stall';
      if (o.gr) return 'one guardian gift is ready again';
      if (o.gx) return 'turn down an unused guardian gift';
      if (o.unset) return 'remove an idol in a shrine from the game';
      if (o.say) return o.say;
      if (o.net) return 'items you buy this round may go on top of your deck';
      if (o.rider) return 'this round a guardian gift may also change a good one step up';
      if (o.pick) return (o.pick === 'lens' ? 'one, two or all three (by 2, 4 or 7 steps climbed): ' : 'pick ' + o.pick + ': ') + o.of.map(opText).join(' / ');
      if (o.aid) return 'look at the top ' + o.aid + ' cards of your deck: drop up to 2 for good, or keep 1; the rest goes back in any order';
      if (o.bor) return 'use an item of the stall as if you had played it';
      if (o.alone) return 'nothing else in your play area: ' + opText(o.alone[0]) + '; otherwise ' + opText(o.alone[1]);
      if (o.slot) return 'use one gift of your shrines';
      if (o.tier) return { guard: 'by guardians you beat', arts: 'by artifacts in your play area', items: 'by items in your play area', out: 'by explorers you have out' }[o.tier] + ': ' + o.of.map(function (x, i) { return o.t[i] + '+ ' + opText(x); }).join(' / ');
      if (o.bird) return 'the hawk flies one place on';
      if (o.cs) return 'put ' + resText(o.cs) + ' into your case';
      if (o.swa) return 'you may swap an artifact of your shelf with one of the stall';
      if (o.sn) return o.at ? 'pay the snack that costs 1 ' + (o.at === 1 ? 'coin' : 'compass') : o.at === 0 ? 'pay the free snack' : 'pay a snack';
      if (o.idf) return 'use the gift of an idol on a hidden place';
      if (o.dbl) return 'if you discover something this turn, draw two ' + (o.dbl === 'site' ? 'places' : 'guardians') + ' and keep one';
      if (o.blind) return 'if you discover something this turn, you may drop a card for good instead of using the idol gift';
      if (o.rit) return 'perform a ritual';
      if (o.so) return 'hire a helper, or train one to gold';
      if (o.vol) return 'use a free ruin, then the volcano swallows it';
      if (o.mart) return 'use the artifact on this step';
      if (o.lift) return 'put it on top of your deck';
      if (o.post) return 'use the Parcel Post: it comes to your hand';
      if (o.hand) return 'if played from your hand';
      if (o.per) return 'gain ' + resText(o.g) + ' for each ' + (o.per === 'idol' ? 'idol you have' : o.per === 'out' ? 'explorer you have out' : 'guardian you beat or stand beside') + ', up to ' + o.max;
      if (o.g) return 'gain ' + resText(o.g);
      if (o.p) return 'pay ' + resText(o.p);
      if (o.pt) return 'pay a ' + n1(o.pt);
      if (o.u && o.last) return 'you may use up one of the drawn cards to ' + opText(o.u);
      if (o.d) return 'draw ' + o.d + ' card' + (o.d > 1 ? 's' : '');
      if (o.x) return 'drop a card for good';
      if (o.u) return 'use up a card' + (o.u.length ? ' to ' + opText(o.u) : ' from your hand');
      if (o.tv) return 'get ' + (o.tv.length > 1 ? o.tv.length + ' ' + TNAME[o.tv[0]] + 's' : 'a ' + TNAME[o.tv[0]]) + ' for this turn';
      if (o.r) return 'climb one step free with your notebook';
      if (o.rd) return 'climb one step for ' + resText(o.rd) + ' less';
      if (o.res) return 'rescue a lost explorer, who joins you as a helper';
      if (o.fear) return 'take a Dread card';
      if (o.better) return 'change a tablet into an arrowhead, or an arrowhead into a jewel';
      if (o.go) return 'dig or discover now, with ' + (o.go.length > 1 ? o.go.length + ' ' + TNAME[o.go[0]] + 's' : 'a ' + TNAME[o.go[0]]) + ' paid' + (o.cp ? '; a discovery costs ' + o.cp + ' compasses less' : '');
      if (o.own) return 'take the goods of a place where you stand; a deep ruin costs ' + o.own + ' compasses';
      if (o.end) return 'pass for this round';
      if (o.bk) return 'one of your explorers comes home';
      if (o.wild) return 'all your trip signs are Planes this round';
      if (o.cr) return 'send a guardian from your place to a free camp or ruin, and take the goods there';
      if (o.brave) return 'guardians give you no Dread this round';
      if (o.off) return 'take an idol out of its shrine again';
      if (o.sw) return 'change one of your helpers for a waiting one, ready to work';
      if (o.look === 1 && !o.low) return 'draw a card';
      if (o.look) return o.low ? (o.look > 1 ? 'look at the bottom ' + o.look + ' cards of your deck and keep one' : 'draw the bottom card of your deck') : 'look at the top ' + o.look + ' cards of your deck, keep one and put one back';
      if (o.peek) return 'take the goods of the next hidden ' + (o.peek === 2 ? 'deep ruin' : 'ruin') + ' in the stack';
      if (o.dug) return 'the last item of the stall is dropped, then take any dropped item for nothing';
      if (o.b) return o.o >= 9 ? 'take ' + (o.b === 'i' ? 'an item' : 'an artifact') + ' for nothing' + (o.to === 'hand' ? ', into your hand' : o.to ? ', on top of your deck' : '') : 'buy ' + (o.b === 'i' ? 'an item' : 'an artifact') + ' for ' + o.o + ' less' + (o.top ? ', the next one of the stack too' : '') + (o.burn ? '; it leaves the game after its use' : '');
      if (o.fd) return o.tw ? 'send an explorer to a camp for nothing and take its goods twice' : 'send an explorer to a known place, the trip is free';
      if (o.mv != null) return 'move an explorer ' + (o.fr === 1 ? 'from a ruin ' : o.fr === 0 ? 'from a camp ' : '') + 'to ' + (o.fr === 0 ? 'another' : 'a') + ' free ' + (o.mv ? 'camp or ruin' : 'camp') + ' and dig there';
      if (o.act) return 'take the goods of ' + (o.act > 1 ? o.act + ' different camps' : (o.un ? 'a free ' : o.oc ? 'an occupied ' : 'any known ') + (o.l > 1 ? 'deep ruin' : o.l ? 'ruin' : 'camp') + (o.row ? ' in a row where you have an explorer' : '')).replace('known camp', 'camp');
      if (o.beat) return 'beat a guardian ' + (o.any ? '' : 'where you stand ') + 'for nothing';
      if (o.as) return 'hire a helper';
      if (o.up) return 'train a helper to gold';
      if (o.ex) return 'this card leaves the game';
      if (o.rf) return o.rf > 1 ? 'wake two of your helpers' : 'wake one of your helpers';
      if (o.use) return 'use the ' + (o.use === 's' ? 'silver' : 'gold') + ' skill of ' + (o.nt ? 'another' : 'a') + ' waiting helper' + (o.und ? ', who then goes under his stack' : '');
      if (o.ex) return 'this card leaves the game';
      if (o.two) return 'pick two: ' + o.two.map(opText).join(' / ');
      if (o.or) return o.or.map(function (x) { var e = x.length && x[x.length - 1].end; return e && x.length > 1 ? 'pass for this round and ' + opText(x.slice(0, -1)) : x.length ? (o.or.length < 2 ? 'you may ' : '') + opText(x) : 'nothing'; }).join(' OR ');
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
  // a box adds its cards, places, guardians, idols and helpers to the dictionaries; the lists of the base box stay as they are
  var said = function (c) { if (!c.text) c.text = opText(c.ops).replace(/^./, function (m) { return m.toUpperCase(); }) + '.' + (c.free ? ' Free: it costs no turn.' : '') + (c.main ? ' Or, as your main action: ' + opText(c.main) + '.' : ''); };
  function add(X, box) {
    var N = Object.assign({}, X.cards, mk(X.item || [], 'item'), mk(X.art || [], 'art')); Object.keys(N).forEach(function (k) { CARDS[k] = N[k]; N[k].box = box; said(N[k]); });
    (X.guard || []).forEach(function (r) { GUARD[r[0]] = { id: r[0], name: r[1], cost: r[2], tr: signs(r[3]), boon: r[4], ref: r[5], use: r[6] || 0, text: 'Gift: ' + opText(r[4]) + '.' }; });
    [X.s1 || [], X.s2 || []].forEach(function (S, k) { S.forEach(function (r) { SITE[r[0]] = { id: r[0], lvl: k + 1, name: r[1], rew: r[2], more: r[3] || [], ref: r[4], alt: r[5] || 0 }; }); });
    (X.idol || []).forEach(function (r) { IDOL[r[0]] = { id: r[0], name: r[1], gift: r[2] }; }); (X.help || []).forEach(function (r) { HELP[r[0]] = { id: r[0], name: r[1], job: r[2], s: r[3], g: r[4], main: !!r[5] }; });
  }
  var VD = { kit: { g: g, pay: pay, signs: signs, c: c, tiles: tiles, add: add }, STORY: STORY, RES: RES, RNAME: RNAME, TRAVEL: TRAVEL, TNAME: TNAME, CARDS: CARDS, START_DECK: START_DECK, ITEMS: I.map(function (r) { return r[0]; }), ARTS: A.map(function (r) { return r[0]; }), PROMO: { ITEMS: PI.map(function (r) { return r[0]; }), ARTS: PA.map(function (r) { return r[0]; }) },
    GUARD: GUARD, GUARDS: GU.map(function (r) { return r[0]; }), SITE: SITE, CAMP: CAMP, CAMP2: CAMP2, SLOT1: SLOT1, SLOT2: SLOT2, DISC: DISC, S1: S1.map(function (r) { return r[0]; }), S2: S2.map(function (r) { return r[0]; }),
    IDOL: IDOL, IDOLS: ID.map(function (r) { return r[0]; }), SHRINE: SHRINE, SLOTS: SLOTS, HELP: HELP, HELPERS: AS.map(function (r) { return r[0]; }), BOARDS: BOARDS, bd: bd, TRACK: TRACK, TILES: TILES, DREAD_SUPPLY: DREAD_SUPPLY, NOTE_VP: NOTE_VP, GLASS_VP: GLASS_VP, TOP: TOP, TEMPLE: TEMPLE, TEMPLE_ARRIVE: TEMPLE_ARRIVE,
    GUARD_VP: GUARD_VP, IDOL_SLOT_VP: IDOL_SLOT_VP, IDOL_VP: IDOL_VP, ROUNDS: ROUNDS, HAND: HAND, ROW: ROW, EXPL: EXPL, START: START, RIVAL: RIVAL, RIVAL_BOLD: RIVAL_BOLD, RIVAL_FIND: RIVAL_FIND, GOALS: GOALS, FEAR_TILES: FEAR_TILES, STYLES: STYLES, siteOps: siteOps, siteText: function (S) { return opText(siteOps(S)); }, UPG: UPG, opText: opText, resText: resText };
  if (typeof module !== 'undefined' && module.exports) module.exports = VD; else root.VD = VD;
})(typeof window !== 'undefined' ? window : this);

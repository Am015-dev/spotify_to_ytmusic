// Emberclimb foes. Act decks as published: act 1 / 2 / 3 = 12 / 12 / 10 encounter cards (from ascension 7 three (act 3: three) of them are replaced by harder ones), 4 first
// encounters, 3 elites per act, 3 bosses per act, one last boss. Names and pictures are ours. pub: 1 = HP and moves of the published card, 'h' = two public sources
// differ in one detail (rules-notes.md says which), 0 = ours (story only).
// hp: a number, or [1, 2, 3, 4 heroes]; pp: hp x number of heroes. A = the harder printed cards, highest `min` that fits: hp / pat / pat2 replace the normal ones.
// vr = other printed versions of the same foe, asked for as id@key; sup = its cards in the Summons deck (keys of vr), drawn with id+ and never more than there are.
// step: atk, hits, then {atk, all} (a second, different hit of the same attack), all (every hero), blk, blkH (per hero), str, strAll, blkAll, blkFor [foe, n], weak, vuln,
//   add [card, n, 'mix'] (Dazed go on top of the draw pile, 'mix' = shuffled into it), sum [foe, per hero], call foe (one, in its row), revive (all fallen imps), heal, healAll,
//   clr (its own Weak / Vulnerable), last (acts last), g (only once), steal, leave, boom, face (only heroes facing it), idle, say. die: 2 rows = 1-3 / 4-6, 3 rows = pairs, 6 = each
// rw = the printed reward: g gold, c card, p potion
(function () {
  var F = {};
  function f(id, act, name, hp, pat, x, art) { F[id] = Object.assign({ name: name, act: act, hp: hp, pat: pat, art: art, pub: 1 }, x || {}); if (F[id].img === undefined) delete F[id].img; }
  var DZ = ['dazed', 1], D2 = ['dazed', 2], BU = function (n) { return ['burn', n]; }, SL = function (n) { return ['slimed', n]; }, die = function () { return [{ die: [].slice.call(arguments) }]; };
  // the three orders of one set of die rows, for the Summons deck
  function V(hp, a) { return a.reduce(function (o, rows, i) { o['s' + i] = { hp: hp, pat: [{ die: rows }] }; return o; }, {}); }
  // ---------- act 1
  f('hex-acolyte', 1, 'Hex Acolyte', 9, [{ atk: 1, str: 1 }], {}, 'cultist in a feathered hood chanting by a candle');
  var g3 = { atk: 3, blk: 1 }, g4 = { atk: 4 }, gb = { blk: 2, str: 1 }, gB = { blk: 3, str: 1 };
  f('gnawer', 1, 'Gnawer', 10, die(g3, g4, gb), { vr: { f: { hp: 8, pat: die(gb, { atk: 2, blk: 1 }, { atk: 3 }) }, h: { hp: 7, pat: die({ atk: 2, blk: 1 }, gb, { atk: 3 }) }, t: { pat: die(gB, g3, g4) }, s0: { pat: die(g4, gB, g3) }, s1: { pat: die(g3, g4, gB) } }, sup: ['s0', 's1'] }, 'oversized scruffy rat showing yellow teeth');
  f('rust-tick', 1, 'Rust Tick', 4, die({ str: 1 }, { atk: 2 }, { atk: 2 }), { curl: 2, vr: { f: { hp: 3, pat: die({ str: 1 }, { atk: 2 }, { atk: 1 }) }, s0: { hp: 3, pat: die({ atk: 2 }, { atk: 1 }, { str: 1 }) } }, sup: ['s0'] }, 'rust-coloured tick the size of a dog');
  f('moss-tick', 1, 'Moss Tick', 3, die({ atk: 1 }, { weak: 1 }, { atk: 2 }), { curl: 2, vr: V(3, [[{ atk: 1 }, { weak: 1 }, { atk: 2 }], [{ atk: 2 }, { atk: 1 }, { weak: 1 }]]), sup: ['s0', 's1'], img: 'rust-tick' }, 'moss-green tick the size of a dog');
  f('ooze-drop', 1, 'Ooze Drop', 3, [{ atk: 1 }], { img: 'bile-blob' }, 'small drop of yellow ooze with two eyes');
  var pv = { atk: 1, vuln: 1, last: 1 }, pd = { atk: 1, add: DZ }, a2 = { atk: 2 }, md = { atk: 2, add: DZ }, mw = { weak: 1 };
  f('spine-slug', 1, 'Spine Slug', 5, die(pv, pd, a2), { vr: V(5, [[pv, pd, a2], [pd, pv, a2], [pv, a2, pd], [a2, pd, pv]]), sup: ['s0', 's1', 's2', 's3'], img: 'mire-slug' }, 'slug covered in sharp grey spines');
  f('mire-slug', 1, 'Mire Slug', 5, die(a2, mw, md), { vr: V(5, [[a2, mw, md], [md, a2, mw], [mw, md, a2], [mw, a2, md]]), sup: ['s0', 's1', 's2', 's3'] }, 'fat grey-green slug with eyestalks on a swamp log');
  var bw = { atk: 1, weak: 2 }, bs = { atk: 3, add: SL(2) };
  f('bile-blob', 1, 'Bile Blob', 8, [{ atk: 1, all: 1 }, { atk: 4, add: DZ }, { call: 'mire-slug' }], { A: [{ min: 7, hp: 9, pat: [{ atk: 2, all: 1 }, { atk: 4, add: D2 }, { call: 'mire-slug' }] }], vr: V(12, [[bw, g4, bs], [g4, bs, bw], [bs, bw, g4]]), sup: ['s0', 's0', 's1', 's2'] }, 'quivering yellow blob of acid with floating bones');
  var vw = { atk: 2, weak: 1 }, a3 = { atk: 3 }, iv = { atk: 2, vuln: 1, last: 1 }, L = function (s) { return Object.assign({}, s, { last: 1 }); };
  f('snare-vine', 1, 'Snare Vine', 10, die(vw, a3, md), { vr: V(10, [[vw, md, a3], [vw, a3, md], [md, vw, a3], [a3, vw, md]]), sup: ['s0', 's1', 's2', 's3'] }, 'thorny vine bundle with a grasping tendril');
  f('ash-imp', 1, 'Ash Imp', 10, die(md, iv, a3), { vr: V(10, [[L(md), iv, L(a3)], [L(a3), L(md), iv], [L(a3), iv, L(md)], [iv, L(a3), L(md)]]), sup: ['s0', 's1', 's2', 's3'] }, 'small black imp with ember eyes and bat wings');
  f('gape-grub', 1, 'Gape Grub', 6, die(a2, { atk: 1, all: 1, str: 1 }, { str: 2 }), { deathVuln: 1, vr: { h: { pat: die({ str: 1 }, a2, { atk: 1, str: 1 }) } } }, 'wide-mouthed pale grub with a ring of teeth');
  f('gape-grub-b', 1, 'Pale Grub', 5, die({ str: 2 }, a2, { atk: 1, all: 1, str: 1 }), { deathVuln: 1, img: 'gape-grub' }, 'smaller wide-mouthed pale grub');
  var LV = { steal: 2, leave: 1 };
  f('coin-snatcher', 1, 'Coin Snatcher', 9, [a2, g3, LV], { A: [{ min: 7, hp: 7 }], img: 'ash-imp' }, 'hooded thief hugging a coin sack');
  f('mad-imp', 1, 'Mad Imp', 4, [{ atk: 1 }], { vr: { s: { hp: 5 } }, rage: 1, img: 'ash-imp' }, 'red imp shaking with anger');
  f('sly-imp', 1, 'Sly Imp', 2, [a2], { img: 'ash-imp' }, 'thin imp with a knife behind its back');
  f('fat-imp', 1, 'Fat Imp', 3, [{ atk: 1, all: 1 }], { img: 'ash-imp' }, 'round imp with a club');
  f('hat-imp', 1, 'Hat Imp', 4, [{ g: 1, idle: 1, say: 'mumbles' }, { atk: 3, all: 1 }], { img: 'ash-imp' }, 'imp with a tall wizard hat');
  f('thorn-brute', 1, 'Thorn Brute', 14, [{ g: 1, idle: 1, say: 'gets angry' }, { atk: 3, all: 1 }], { pp: 1, elite: 1, tax: 1, A: [{ min: 1, hp: [17, 35, 53, 70], pat: [{ g: 1, idle: 1, say: 'gets angry' }, { atk: 3, all: 1, str: 1 }] }, { min: 12, hp: [19, 39, 61, 85], pat: [{ g: 1, atk: 1, all: 1 }, { atk: 3, all: 1, str: 1 }] }] }, 'bark-skinned hulking brute with thorns and a horned skull');
  var s4 = { atk: 4, all: 1 }, s4s = { atk: 4, all: 1, str: 1 }, sw = { weak: 2, all: 1 };
  f('sleeper-statue', 1, 'Sleeper Statue', 22, [{ g: 1, idle: 1, say: 'sleeps' }, s4, s4, { weak: 2, all: 1, str: 1 }], { pp: 1, elite: 1, A: [{ min: 1, pat: [sw, s4, s4s] }, { min: 12, hp: [24, 49, 76, 105], pat: [sw, s4s, s4] }] }, 'mossy stone statue of a seated giant with one eye opening');
  f('iron-warden', 1, 'Iron Warden', 7, die(a2, { add: DZ }), { elite: 1, fill: ['iron-warden-a', 'iron-warden-b'], A: [{ min: 1, hp: 8, pat: [{ g: 1, add: DZ }, a2, { add: D2 }] }, { min: 12, hp: 9, pat: [{ g: 1, add: DZ, all: 1 }, a2, { add: D2 }] }] }, 'tall slim iron sentry with a lantern head');
  f('iron-warden-a', 1, 'Iron Guard', 7, die({ add: DZ }, a3), { img: 'iron-warden' }, 'tall slim iron sentry with a lantern head');
  f('iron-warden-b', 1, 'Iron Lookout', 8, die(a3, { add: DZ }), { img: 'iron-warden' }, 'tall slim iron sentry with a lantern head');
  f('mire-behemoth', 1, 'Mire Behemoth', 22, [{ all: 1, add: SL(3) }, { atk: 3, all: 1, add: SL(2) }, { atk: 6, all: 1 }], { pp: 1, boss: 1, split: ['bile-blob+', 'mire-slug+', 'spine-slug+'], splitSay: 'bursts apart', A: [{ min: 10, hp: [23, 46, 68, 92], blobStr: 1, pat: [{ all: 1, add: SL(4) }, { atk: 3, all: 1, add: SL(2) }, { atk: 6, all: 1 }] }] }, 'colossal swamp creature of mud and reeds with a wide mouth');
  f('ashen-wraith', 1, 'Ashen Wraith', [36, 75, 112, 150], [{ atk: 1, all: 1, add: BU(1) }, { atk: 2, hits: 2, all: 1, add: BU(1) }, { all: 1, add: BU(2) }, { atk: 3, all: 1, blk: 5 }, { atk: 2, all: 1, add: BU(1) }, { atk: 3, hits: 2, all: 1, add: BU(2), str: 1 }], { pp: 1, boss: 1, A: [{ min: 10, hp: [38, 80, 120, 160], pat: [{ atk: 1, all: 1, add: BU(2) }, { atk: 2, hits: 2, all: 1, add: BU(1) }, { all: 1, add: BU(2) }, { atk: 4, all: 1, blk: 5 }, { atk: 3, all: 1, add: BU(1) }, { atk: 3, hits: 2, all: 1, add: BU(2), str: 1 }] }] }, 'tall ghost of burnt cloth and ash with six floating candles');
  f('gate-colossus', 1, 'Gate Wyrm', 40, [{ atk: 2, all: 1, blk: 5, blkH: 1 }, { atk: 6, all: 1, guard: 1 }], { pp: 1, boss: 1, keepBlk: 1, hide: 1, pat2: [{ atk: 2, all: 1 }, s4s], A: [{ min: 10, pat: [{ atk: 2, all: 1, blk: 6, blkH: 1 }, { atk: 7, all: 1, guard: 1 }], pat2: [{ atk: 3, all: 1 }, s4s] }] }, 'green horned wyrm bursting out of a dungeon gate');
  // ---------- act 2
  f('smoke-hexer', 2, 'Smoke Hexer', 14, [{ g: 1, atk: 1, all: 1, add: DZ }, { atk: 3, add: D2 }, { atk: 5, str: 1 }], { vr: { b: { hp: 16 } } }, 'robed hexer exhaling grey smoke shaped like hands');
  f('grave-crab', 2, 'Grave Crab', 18, [{ g: 1, atk: 4, blk: 2 }, { atk: 3, vuln: 1, blk: 2 }, { atk: 2, all: 1, blk: 2 }], { A: [{ min: 7, hp: 16 }], img: 'gape-grub' }, 'huge crab wearing a tomb as a shell');
  f('road-thief', 2, 'Road Thief', 10, [a2, g3, LV], { img: 'ash-imp' }, 'masked thief with a crowbar');
  f('road-bully', 2, 'Road Bully', 12, [{ atk: 2, blk: 1 }, a2, { atk: 4, blk: 2 }, LV], { img: 'thorn-brute' }, 'broad thief with a spiked club');
  var kb = { blkFor: ['bone-caller', 3] };
  f('grave-knight', 2, 'Grave Knight', 15, die(a3, kb), { fury: 'bone-caller', pat2: [a3], vr: { b: { pat: die(kb, a3) } } }, 'rusted skeleton knight with a cracked tower shield');
  var ca = { atk: 2, weak: 1 }, ch = { healAll: 3 }, cs = { strAll: 1, last: 1 };
  f('bone-caller', 2, 'Bone Caller', 12, die(ch, ca, cs), { vr: V(12, [[ch, ca, cs], [ca, cs, ch]]), sup: ['s0', 's1'] }, 'hunched necromancer rattling a staff of bones');
  var bt = { atk: 1, hits: 2 }, s1 = { str: 1 };
  f('cellar-bat', 2, 'Cellar Bat', 5, die(bt, s1, a3), { fly: 1, vr: V(4, [[s1, bt, a3], [s1, a3, bt], [a3, bt, s1]]), sup: ['s0', 's1', 's2'], img: 'skyclaw' }, 'big bat with a torn ear');
  f('stone-orb', 2, 'Stone Orb', 5, [{ atk: 2, blk: 5 }, { atk: 5 }], { keepBlk: 1, b0: 10, img: 'sleeper-statue' }, 'round stone guard with a glowing slit');
  var p32 = { atk: 3, then: { atk: 2 } }, p3a = { atk: 3, then: { atk: 2, all: 1 } };
  f('strangler', 2, 'Strangler Plant', 17, die(p32, p32, { weak: 2 }), { A: [{ min: 7, pat: die(p3a, p3a, { weak: 2 }) }], img: 'snare-vine' }, 'plant with a snapping flower head');
  f('odd-lizard', 2, 'Odd Lizard', 23, die(a3, { atk: 5 }, a2), { conf: [2, 1, 3], img: 'gate-colossus' }, 'lizard with swirling eyes');
  f('slave-master', 2, 'Whip Master', [13, 28, 42, 56], [{ atk: 1, all: 1, str: 1 }], { elite: 1, pp: 1, rowsum: ['snare-vine+', 'ash-imp+'], A: [{ min: 1, hp: [15, 32, 48, 64], pat: [{ g: 1, atk: 1, all: 1 }, { atk: 2, all: 1, add: DZ, str: 1 }] }, { min: 12, hp: [16, 34, 56, 82], pat: [{ atk: 1, all: 1, add: DZ, str: 1 }] }], img: 'thorn-brute' }, 'hooded brute with a barbed whip');
  var K = function (n) { return { atk: n, all: 1, blkAll: 1, strAll: 1 }; };
  f('imp-king', 2, 'Imp King', 30, [K(2), { atk: 5, all: 1 }, { revive: 1 }], { elite: 1, pp: 1, rowsum: ['imps', 'imps'], A: [{ min: 1, hp: 35, pat: [K(3), { atk: 5, all: 1 }, { revive: 1 }] }, { min: 12, hp: [40, 82, 130, 172], pat: [K(3), { atk: 5, all: 1 }, { revive: 1, strAll: 1 }] }], img: 'ash-imp' }, 'fat imp on a throne of loot with a paper crown');
  var ks = { atk: 1, hits: 2, all: 1, str: 1 };
  f('skyclaw', 2, 'Skyclaw', 30, [ks, { atk: 3, str: 1 }], { elite: 1, pp: 1, dazeHurt: 1, A: [{ min: 1, hp: 35, pat: [{ atk: 3, str: 1 }, ks] }, { min: 12, hp: [36, 74, 118, 162], pat: [{ atk: 4, str: 1 }, ks] }] }, 'golden winged griffin diving down a stone corridor');
  f('soul-keeper', 2, 'Soul Keeper', 57, [{ sum: ['lamp-soul', 2] }, { atk: 3, all: 1, strAll: 1 }, { atk: 5, all: 1 }, { g: 1, weak: 2, all: 1, add2: [['dazed', 2], ['burn', 2]] }], { pp: 1, boss: 1, A: [{ min: 10, hp: 60, pat: [{ sum: ['lamp-soul', 2] }, { atk: 3, all: 1, strAll: 1 }, { atk: 6, all: 1 }, { g: 1, weak: 2, all: 1, add2: [['dazed', 2], ['burn', 3]] }] }], img: 'smoke-hexer' }, 'giant hooded collector of souls with a green lamp');
  f('lamp-soul', 2, 'Lamp Soul', 9, [{ atk: 1 }], { summon: 1, img: 'ash-wisp' }, 'small figure with a burning lamp for a head');
  var ts = { str: 1 }, tc = { clr: 1, str: 1 }, t2 = { atk: 1, hits: 2, all: 1 };
  f('brass-titan', 2, 'Brass Titan', 55, [ts, t2, tc, { atk: 7, all: 1 }], { pp: 1, boss: 1, start: ['titan-eye+', 1], A: [{ min: 10, hp: 60, pat: [tc, t2, tc, { atk: 9, all: 1 }] }], img: 'iron-warden' }, 'huge brass giant with a furnace chest');
  var eb = { blkFor: ['brass-titan', 3] };
  f('titan-eye', 2, 'Titan Eye', 19, die(a3, ca, eb), { summon: 1, vr: V(19, [[a3, ca, eb], [ca, eb, a3], [a3, eb, ca], [eb, a3, ca]]), sup: ['s0', 's1', 's2', 's3'], img: 'spark' }, 'floating brass ball with one lens');
  f('pit-champion', 2, 'Pit Champion', 40, [s4, { weak: 1, all: 1, str: 1 }, { atk: 5, all: 1, blk: 3 }], { pub: 'h', pp: 1, boss: 1, heal0: { hp: 40, say: 'gets back up in a rage' }, pat2: [{ g: 1, clr: 1 }, { atk: 4, hits: 2, all: 1 }, { str: 1 }], A: [{ min: 10, hp: 45, h0: 45, pat: [s4, { weak: 1, all: 1, str: 1 }, { atk: 6, all: 1, blk: 3 }], pat2: [{ g: 1, clr: 1 }, { atk: 4, hits: 2, all: 1 }, { str: 2 }] }], img: 'thorn-brute' }, 'giant arena champion with a golden belt');
  // ---------- act 3
  var n2 = { atk: 2, hits: 2 }, nh = { atk: 3, heal: 2 };
  f('night-crawler', 3, 'Night Crawler', 8, die(n2, gB, nh), { regrow: 4, vr: V(8, [[gB, nh, n2], [nh, n2, gB]]), sup: ['s0', 's1'], img: 'mire-slug' }, 'black many-legged thing with a mask');
  f('spike-stone', 3, 'Spike Stone', 10, die({ thorns: 1 }, a2), { thorn: 1, vr: V(10, [[{ thorns: 1 }, a2], [a2, { thorns: 1 }]]), sup: ['s0', 's1'], img: 'rust-tick' }, 'floating stone covered in spikes');
  f('burst-stone', 3, 'Burst Stone', 8, [a3, { idle: 1, say: 'hisses' }, { atk: 10, all: 1, boom: 1 }], { img: 'ooze' }, 'floating red stone with a burning fuse');
  f('push-stone', 3, 'Push Stone', 7, die({ atk: 1, add: D2 }, a3), { vr: V(7, [[a3, { atk: 1, add: D2 }]]), sup: ['s0'], img: 'gate' }, 'floating blue stone with rings');
  var wd = { atk: 3, add: DZ, str: 1 }, w2 = { atk: 2, str: 2 };
  f('orb-walker', 3, 'Lamp Walker', 22, die(wd, w2), { vr: { b: { pat: die(w2, wd) } }, img: 'iron-warden' }, 'tall thin walker holding a lamp orb');
  f('tower-root', 3, 'Tower Root', 28, [{ g: 1, idle: 1, say: 'digs in' }, { die: [{ atk: 2, then: { atk: 3, all: 1 } }, { atk: 4, then: { atk: 2, all: 1 } }] }], { img: 'snare-vine' }, 'pillar of roots with one eye');
  f('fading-giant', 3, 'Fading Giant', 99, [{ g: 1, atk: 6 }, { g: 1, atk: 9 }, { g: 1, atk: 12 }, { atk: 15, boom: 1 }], { shift: 1, img: 'ashen-wraith' }, 'see-through giant falling to dust');
  f('flesh-knot', 3, 'Restless Knot', 17, die({ vuln: 1, all: 1, last: 1 }, { add: D2, all: 1 }, { atk: 3, hits: 2 }, { atk: 5, blk: 5 }, { atk: 7 }, { atk: 4, weak: 1 }), { react: 1, img: 'bile-blob' }, 'writhing knot of arms and eyes');
  f('great-maw', 3, 'Great Maw', 28, [{ g: 1, vuln: 1, all: 1, last: 1 }, { atk: 2, hits: 3 }, { str: 2 }, { atk: 6 }], { pub: 'h', A: [{ min: 7, pat: [{ g: 1, atk: 2, vuln: 1, all: 1, last: 1 }, n2, { str: 2 }, { atk: 8 }] }], img: 'gnawer' }, 'house-sized open mouth on small legs');
  f('dagger-mother', 3, 'Dagger Mother', 35, [{ sum: ['live-dagger', 2] }, { atk: 3, hits: 2, all: 1 }, { atk: 7, all: 1 }], { elite: 1, pp: 1, needsum: 1, A: [{ min: 1, hp: 40, pat: [{ sum: ['live-dagger', 2] }, { atk: 7, all: 1, add: DZ }, { atk: 4, hits: 2, all: 1, str: 1 }] }, { min: 12, hp: [42, 90, 140, 194], pat: [{ sum: ['live-dagger', 2] }, { atk: 7, all: 1, add: D2 }, { atk: 4, hits: 2, all: 1, str: 1 }] }], img: 'tomb-king' }, 'snake priestess with living knives');
  f('live-dagger', 3, 'Living Dagger', 5, [a2, { atk: 5, boom: 1 }], { summon: 1, img: 'spine' }, 'knife with a snake tail');
  var cd = function (s) { return { g: 1, idle: 1, say: s }; }, tk = function (a, b) { return [cd('counts: three'), { g: 1, atk: a, all: 1 }, cd('counts: one'), { atk: b, all: 1, str: 1 }]; };
  f('tomb-king', 3, 'Tomb King', 80, [cd('counts: three'), cd('counts: two'), cd('counts: one'), { atk: 7, all: 1, str: 1 }], { elite: 1, pp: 1, soft: 1, A: [{ min: 1, hp: 85, pat: tk(5, 8) }, { min: 12, hp: [90, 185, 280, 380], pat: tk(6, 9) }] }, 'bandaged king rising from a stone sarcophagus in dust');
  var pr = function (b, a, h, u, z) { return [{ g: 1, all: 1, add: BU(b) }, { g: 1, atk: a, all: 1 }, { atk: 2, hits: h, all: 1, add: BU(u) }, { atk: z, all: 1 }]; };
  f('pale-rider', 3, 'Pale Rider', 30, pr(4, 4, 2, 1, 7), { elite: 1, pp: 1, faint: 1, A: [{ min: 1, hp: 35, pat: pr(5, 5, 2, 1, 8) }, { min: 12, hp: [36, 74, 116, 162], pat: pr(5, 6, 3, 2, 8) }], img: 'grave-knight' }, 'ghost rider with a scythe, half gone');
  f('hour-eater', 3, 'Hour Eater', 60, [{ atk: 2, hits: 2, all: 1 }, { all: 1, add: SL(3) }, { atk: 6, all: 1, str: 1 }], { pp: 1, boss: 1, limit: [5, 4, 3], heal0: { hp: 30, str: 1, clr: 1, say: 'turns back time' }, A: [{ min: 10, hp: 64, h0: 32, pat: [{ atk: 3, hits: 2, all: 1 }, { all: 1, add: SL(3) }, { atk: 6, all: 1, add: DZ, str: 1 }] }], img: 'mire-behemoth' }, 'giant toad-like creature with a clock in its belly');
  var i32 = { atk: 3, hits: 2, all: 1 };
  f('sun-idol', 3, 'Sun Idol', 50, [{ strAll: 1 }, i32], { pp: 1, boss: 1, pair: 'moon-idol', A: [{ min: 10, hp: 55 }], img: 'sleeper-statue' }, 'golden ring-shaped idol with a face');
  f('moon-idol', 3, 'Moon Idol', 50, [i32, { all: 1, add2: [['dazed', 1], ['slimed', 1]] }], { pp: 1, boss: 1, A: [{ min: 10, hp: 55, pat: [i32, { all: 1, add2: [['dazed', 1], ['slimed', 2]] }] }], img: 'gate-colossus' }, 'silver square idol with a face');
  var fg = function (a) { return [a, { atk: 4, all: 1, add: SL(2) }, { atk: 3, hits: 2, all: 1, str: 1 }]; }, fa = function (n) { return [{ atk: 3, all: 1 }, { atk: n, all: 1 }, { atk: 2, hits: 2, all: 1 }]; };
  f('feather-god', 3, 'Feather God', 50, fa(5), { pp: 1, boss: 1, powers: 1, start: ['hex-acolyte', 2], 'void': 1, heal0: { hp: 50, late: 1, say: 'wakes for real' }, pat2: fg({ atk: 7, all: 1 }), A: [{ min: 10, pat: fa(6), pat2: fg({ atk: 6, all: 1 }), powStr: 1 }], img: 'skyclaw' }, 'huge crow-like god with too many wings');
  // ---------- act 4
  f('ember-shield', 4, 'Heart Shield', 30, [{ blk: 20 }, { atk: 8, face: 1 }, { strAll: 2 }], { elite: 1, pp: 1, 'with': 'ember-spear', facing: 'S', img: 'iron-warden' }, 'living tower shield with a cold eye');
  f('ember-spear', 4, 'Heart Spear', 42, [{ atk: 2, hits: 2, face: 1 }, { all: 1, add: D2 }, { atk: 9, face: 1 }], { elite: 1, pp: 1, facing: 'P', img: 'grave-knight' }, 'living spear with a burning tip');
  var et = function (c, n) { return [{ g: 1, weak: 1, vuln: 1, all: 1, add: [c, 5, 'mix'] }, { atk: 5, all: 1 }, { atk: 2, hits: 3, all: 1 }, { str: 2, beat: n }]; };
  f('ember-tyrant', 4, 'Ember Tyrant', 100, et('slimed', 1), { pub: 'h', pp: 1, boss: 1, wall: 50, beat: 1, A: [{ min: 11, hp: 120, wall: 60, pat: et('burn', 2) }] }, 'horned fire demon striding out of a burning archway');
  f('warden-captain', 1, 'Warden Captain', 12, [{ atk: 2 }, { blk: 2, spikes: 1 }, { atk: 4 }], { pub: 0, boss: 1, story: 1 }, 'iron sentry captain in spiked plate with a lantern helm');   // story chapter 2 only
  var IMPS = ['hat-imp', 'sly-imp', 'fat-imp', 'mad-imp', 'hat-imp', 'sly-imp', 'fat-imp', 'mad-imp'];   // the 8 imp cards of the Summons deck
  // pictures that stand in for a stem that has no file of its own
  F['titan-eye'].img = 'iron-warden'; F['burst-stone'].img = 'bile-blob'; F['push-stone'].img = 'gate-colossus'; F['live-dagger'].img = 'mire-slug';

  // encounter cards: [foes of one row], reward. One card per hero. solo: how many of the foes come when one hero climbs. x: gone from ascension 7 on, the '1a' ... cards replace them
  function n(ids, g, x) { return Object.assign({ f: ids.split(' '), g: g, c: 1 }, x || {}); }
  var P = { p: 1 }, X = { x: 1 }, PX = { p: 1, x: 1 }, I = { solo: 3 }, IP = { solo: 3, p: 1 };
  var ENC = {
    first: [n('hex-acolyte', 1), n('gnawer@f', 1, P), n('rust-tick@f moss-tick+', 1), n('ooze-drop mire-slug+', 0, P)],
    1: [n('gape-grub gape-grub-b', 1, P), n('ooze-drop mire-slug+ spine-slug+', 1), n('snare-vine', 2), n('hex-acolyte moss-tick+', 1), n('hex-acolyte spine-slug+', 1, P), n('gnawer', 1, X), n('ash-imp', 1), n('coin-snatcher', 0, PX),
      n('rust-tick moss-tick+ rust-tick+', 1), n('mad-imp imps imps imps', 2, I), n('sly-imp imps imps imps', 1, IP), n('bile-blob', 1, PX)],
    2: [n('smoke-hexer hex-acolyte', 1, P), n('smoke-hexer@b cellar-bat+', 2), n('road-thief road-bully', 0, P), n('road-thief road-bully', 0, P), n('hex-acolyte hex-acolyte hex-acolyte', 2), n('strangler', 1, X), n('grave-crab', 0, PX), n('odd-lizard', 1),
      n('cellar-bat cellar-bat+ cellar-bat+', 1), n('stone-orb', 1, X), n('grave-knight bone-caller+', 1, P), n('grave-knight@b bone-caller+', 1)],
    3: [n('flesh-knot', 0, P), n('great-maw', 1, { p: 1, c: 0, x: 1 }), n('night-crawler night-crawler+ night-crawler+', 0, P), n('fading-giant', 2), n('orb-walker', 1), n('orb-walker@b', 1), n('gnawer@t gnawer+ gnawer+', 2), n('tower-root', 1, P), n('push-stone burst-stone spike-stone+', 0, PX), n('burst-stone push-stone+ spike-stone+', 1, X)],
    4: [n('grave-knight bone-caller+', 1)],
    // from ascension 7: the harder cards
    '1a': [n('bile-blob', 1, P), n('gnawer@h spine-slug+', 1), n('coin-snatcher mire-slug+', 0, P)], '2a': [n('strangler', 1), n('grave-crab gape-grub@h', 0, P), n('stone-orb iron-warden-a', 1)], '3a': [n('burst-stone push-stone+ spike-stone+ spike-stone+', 1), n('push-stone burst-stone stone-orb', 0, P), n('great-maw', 1)],
    e: { 1: ['thorn-brute', 'sleeper-statue', 'iron-warden'], 2: ['slave-master', 'imp-king', 'skyclaw'], 3: ['dagger-mother', 'tomb-king', 'pale-rider'], 4: ['ember-shield'] },
    b: { 1: ['mire-behemoth', 'ashen-wraith', 'gate-colossus'], 2: ['soul-keeper', 'brass-titan', 'pit-champion'], 3: ['hour-eater', 'sun-idol', 'feather-god'], 4: ['ember-tyrant'] },
    eg: { 1: 2, 2: 2, 3: 3, 4: 0 }, bg: 3
  };
  // foes, cards, events and relics of older versions, for saved games: old id -> the one that took its place
  EC.GONE = { 'shield-imp': 'fat-imp', 'night-crawler-b': 'night-crawler', 'cinder-hound': 'ash-imp', 'ash-wisp': 'lamp-soul', 'old-gnawer': 'gnawer', 'n-bandage': 'n-half-there', 'n-panic-button': 'n-full-head', 'n-secret': 'n-empty-hands',
    'peddler-summit': 'wandering-tinker', ambush: 'sudden-fight', hunted: 'sudden-fight', 'thin-ice': 'three-doors', 'cold-camp': 'bone-fire', 'tax-man': 'masked-gang', 'false-fire': 'ash-library', 'rotten-stair': 'wind-wheel', 'empty-throne': 'white-tomb', 'last-toll': 'toll-gate' };
  // the Summons deck of each act as cards: 35 / 31 / 20, from ascension 7 on 0 / 2 / 1 more. The printed totals are public, the names follow from the foes that call them with four heroes;
  // only how the 8 acolytes split between act 2 and 3 is worked out from the totals
  var SUMMONS = {
    1: { 'rust-tick': 1, 'moss-tick': 2, 'spine-slug': 4, 'mire-slug': 4, 'bile-blob': 4, 'gape-grub-b': 1, imps: 8, 'iron-warden-a': 6, 'iron-warden-b': 5 },
    2: { 'hex-acolyte': 4, 'cellar-bat': 3, 'road-bully': 2, 'bone-caller': 2, 'snare-vine': 4, 'ash-imp': 4, 'lamp-soul': 8, 'titan-eye': 4 },
    3: { 'hex-acolyte': 4, 'live-dagger': 8, 'night-crawler': 2, gnawer: 2, 'burst-stone': 1, 'push-stone': 1, 'spike-stone': 2 },
    '1a': {}, '2a': { 'gape-grub': 1, 'iron-warden-a': 1 }, '3a': { 'stone-orb': 1 }
  };
  EC.FOES = { ENEMIES: F, ENC: ENC, IMPS: IMPS, SUMMONS: SUMMONS };
})();

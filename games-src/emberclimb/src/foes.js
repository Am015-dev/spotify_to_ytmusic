// Emberclimb foes. Act decks as published: act 1 / 2 / 3 = 12 / 12 / 10 encounter cards (+3 each from ascension 7), 4 first encounters, 3 elites per act, 3 bosses per act,
// one last boss. Names and pictures are ours. pub: 1 = printed card read (HP and moves), 'h' = HP and most moves from public play reports, 0 = the foe is published,
// its moves are ours in the same strength. A = the ascension card (elites 1+, encounters 7+, bosses 10+, last boss 11+): hp and atk (added to every hit) replace the normal ones.
// step: atk, hits, all (every hero), blk, blkH (per hero), str, strAll, weak, vuln, add [card, n, 'disc'] (Dazed go on top of the draw pile), sum [foe, per hero],
//   heal, healAll, clr (its own Weak / Vulnerable), last (acts last), g (only once: not repeated), steal, boom, idle, say. die: 3 rows = 1-2 / 3-4 / 5-6, 2 rows = 1-3 / 4-6
// hp is per card; pp: hp x number of heroes. rw = the printed reward: g gold, c card, u upgraded card, p potion, r relic
(function () {
  var F = {};
  function f(id, act, name, hp, pat, x, art) { F[id] = Object.assign({ name: name, act: act, hp: hp, pat: pat, art: art, pub: 0 }, x || {}); if (F[id].img === undefined) delete F[id].img; }
  var DZ = ['dazed', 1], D2 = ['dazed', 2], BU = function (n) { return ['burn', n]; }, SL = function (n) { return ['slimed', n]; };
  // ---------- act 1
  f('hex-acolyte', 1, 'Hex Acolyte', 9, [{ atk: 1, str: 1 }], { pub: 1, A: { hp: 9 } }, 'cultist in a feathered hood chanting by a candle');
  f('gnawer', 1, 'Gnawer', 10, [{ die: [{ atk: 3, blk: 1 }, { atk: 4 }, { blk: 2, str: 1 }] }], { pub: 1, hpF: 7, patF: [{ die: [{ blk: 2, str: 1 }, { atk: 2, blk: 1 }, { atk: 3 }] }] }, 'oversized scruffy rat showing yellow teeth');
  f('rust-tick', 1, 'Rust Tick', 3, [{ die: [{ atk: 2 }, { atk: 1 }, { str: 1 }] }], { pub: 1, curl: 2 }, 'rust-coloured tick the size of a dog');
  f('moss-tick', 1, 'Moss Tick', 3, [{ die: [{ atk: 1 }, { weak: 1 }, { atk: 2 }] }], { pub: 1, curl: 2, img: 'rust-tick' }, 'moss-green tick the size of a dog');
  f('ooze-drop', 1, 'Ooze Drop', 3, [{ atk: 1 }], { pub: 1, img: 'bile-blob' }, 'small drop of yellow ooze with two eyes');
  f('spine-slug', 1, 'Spine Slug', 5, [{ die: [{ atk: 1, vuln: 1, last: 1 }, { atk: 1, add: DZ }, { atk: 2 }] }], { pub: 1, img: 'mire-slug' }, 'slug covered in sharp grey spines');
  f('mire-slug', 1, 'Mire Slug', 5, [{ die: [{ atk: 2 }, { weak: 1 }, { atk: 2, add: DZ }] }], { pub: 1 }, 'fat grey-green slug with eyestalks on a swamp log');
  f('bile-blob', 1, 'Bile Blob', 12, [{ die: [{ atk: 1, weak: 2 }, { atk: 4 }, { atk: 3, add: SL(2) }] }], { pub: 'h' }, 'quivering yellow blob of acid with floating bones');
  f('snare-vine', 1, 'Snare Vine', 10, [{ die: [{ atk: 2, weak: 1 }, { atk: 3 }, { atk: 2, add: DZ }] }], { pub: 1 }, 'thorny vine bundle with a grasping tendril');
  f('ash-imp', 1, 'Ash Imp', 10, [{ die: [{ atk: 3 }, { atk: 2, vuln: 1, last: 1 }, { atk: 2, add: DZ }] }], { pub: 'h' }, 'small black imp with ember eyes and bat wings');
  f('gape-grub', 1, 'Gape Grub', 6, [{ die: [{ atk: 2 }, { atk: 1, all: 1, str: 1 }, { str: 2 }] }], { pub: 1, deathVuln: 1 }, 'wide-mouthed pale grub with a ring of teeth');
  f('gape-grub-b', 1, 'Pale Grub', 5, [{ die: [{ str: 2 }, { atk: 2 }, { atk: 1, all: 1, str: 1 }] }], { pub: 1, deathVuln: 1, img: 'gape-grub' }, 'smaller wide-mouthed pale grub');
  f('coin-snatcher', 1, 'Coin Snatcher', 7, [{ die: [{ atk: 2, blk: 1 }, { atk: 2 }, { atk: 1, blk: 1, steal: 1 }] }], { pub: 'h', img: 'ash-imp' }, 'hooded thief hugging a coin sack');
  f('mad-imp', 1, 'Mad Imp', 4, [{ atk: 1 }], { rage: 1, img: 'ash-imp' }, 'red imp shaking with anger');
  f('sly-imp', 1, 'Sly Imp', 3, [{ atk: 2 }], { img: 'ash-imp' }, 'thin imp with a knife behind its back');
  f('fat-imp', 1, 'Fat Imp', 3, [{ atk: 1, weak: 1 }], { img: 'ash-imp' }, 'round imp with a club');
  f('shield-imp', 1, 'Shield Imp', 3, [{ blk: 1, atk: 1 }], { img: 'ash-imp' }, 'imp behind a pot lid');
  f('hat-imp', 1, 'Hat Imp', 5, [{ idle: 1, say: 'mumbles' }, { idle: 1, say: 'mumbles' }, { atk: 4 }], { img: 'ash-imp' }, 'imp with a tall wizard hat');
  f('thorn-brute', 1, 'Thorn Brute', 14, [{ g: 1, idle: 1, say: 'gets angry' }, { atk: 3, all: 1 }], { pub: 1, pp: 1, elite: 1, tax: 1, A: { hp: 19, pat: [{ g: 1, idle: 1, say: 'gets angry' }, { atk: 3, all: 1, str: 1 }] } }, 'bark-skinned hulking brute with thorns and a horned skull');
  f('sleeper-statue', 1, 'Sleeper Statue', 22, [{ g: 1, idle: 1, say: 'sleeps' }, { atk: 4, all: 1 }, { atk: 4, all: 1 }, { weak: 2, all: 1, str: 1 }], { pub: 1, pp: 1, elite: 1, A: { hp: 24, pat: [{ g: 1, weak: 2, all: 1 }, { atk: 4, all: 1 }, { atk: 4, all: 1 }, { weak: 2, all: 1, str: 1 }] } }, 'mossy stone statue of a seated giant with one eye opening');
  f('iron-warden', 1, 'Iron Warden', 7, [{ die: [{ atk: 2 }, { add: DZ }] }], { pub: 1, elite: 1, fill: ['iron-warden-a', 'iron-warden-b'], A: { hp: 9 } }, 'tall slim iron sentry with a lantern head');
  f('iron-warden-a', 1, 'Iron Guard', 7, [{ die: [{ add: DZ }, { atk: 3 }] }], { pub: 1, A: { hp: 8 }, img: 'iron-warden' }, 'tall slim iron sentry with a lantern head');
  f('iron-warden-b', 1, 'Iron Lookout', 8, [{ die: [{ atk: 3 }, { add: DZ }] }], { pub: 1, A: { hp: 9 }, img: 'iron-warden' }, 'tall slim iron sentry with a lantern head');
  f('mire-behemoth', 1, 'Mire Behemoth', 22, [{ all: 1, add: SL(3) }, { atk: 3, all: 1, add: SL(2) }, { atk: 6, all: 1 }], { pub: 1, pp: 1, boss: 1, split: ['bile-blob', 'mire-slug', 'spine-slug'], splitSay: 'bursts apart', A: { hp: 23, pat: [{ all: 1, add: SL(4) }, { atk: 3, all: 1, add: SL(2) }, { atk: 6, all: 1 }] } }, 'colossal swamp creature of mud and reeds with a wide mouth');
  f('ashen-wraith', 1, 'Ashen Wraith', 36, [{ atk: 1, all: 1, add: BU(1) }, { atk: 2, hits: 2, all: 1, add: BU(1) }, { all: 1, add: BU(2) }, { atk: 3, all: 1, blk: 5 }, { atk: 2, all: 1, add: BU(1) }, { atk: 3, hits: 2, all: 1, add: BU(2), str: 1 }], { pub: 'h', pp: 1, boss: 1, A: { hp: 38, pat: [{ atk: 1, all: 1, add: BU(2) }, { atk: 2, hits: 2, all: 1, add: BU(1) }, { all: 1, add: BU(2) }, { atk: 3, all: 1, blk: 5 }, { atk: 3, all: 1, add: BU(1) }, { atk: 3, hits: 2, all: 1, add: BU(2), str: 1 }] } }, 'tall ghost of burnt cloth and ash with six floating candles');
  f('gate-colossus', 1, 'Gate Wyrm', 40, [{ atk: 2, all: 1, blk: 5, blkH: 1 }, { atk: 6, all: 1, guard: 1 }], { pub: 1, pp: 1, boss: 1, keepBlk: 1, hide: 1, pat2: [{ atk: 2, all: 1 }, { atk: 4, all: 1, str: 1 }], A: { hp: 42, pat: [{ atk: 2, all: 1, blk: 6, blkH: 1 }, { atk: 7, all: 1, guard: 1 }] } }, 'green horned wyrm bursting out of a dungeon gate');
  // ---------- act 2
  f('smoke-hexer', 2, 'Smoke Hexer', 13, [{ g: 1, atk: 1, all: 1, add: DZ }, { atk: 3, weak: 1 }, { atk: 3, str: 1 }], { pub: 'h', A: { hp: 14, atk: 1 } }, 'robed hexer exhaling grey smoke shaped like hands');
  f('grave-crab', 2, 'Grave Crab', 16, [{ die: [{ atk: 3, blk: 2 }, { atk: 4 }, { atk: 2, vuln: 1, last: 1 }] }], { pub: 'h', A: { hp: 17, atk: 0 }, img: 'gape-grub' }, 'huge crab wearing a tomb as a shell');
  f('road-thief', 2, 'Road Thief', 10, [{ die: [{ atk: 3 }, { atk: 2, blk: 1 }, { atk: 2, steal: 1 }] }], { pub: 'h', img: 'ash-imp' }, 'masked thief with a crowbar');
  f('road-bully', 2, 'Road Bully', 12, [{ die: [{ atk: 2, blk: 1 }, { atk: 3 }, { atk: 3, steal: 1 }] }], { pub: 'h', img: 'thorn-brute' }, 'broad thief with a spiked club');
  f('grave-knight', 2, 'Grave Knight', 12, [{ die: [{ atk: 3 }, { blkAll: 3 }, { atk: 2, strAll: 1 }] }], { pub: 'h' }, 'rusted skeleton knight with a cracked tower shield');
  f('bone-caller', 2, 'Bone Caller', 9, [{ die: [{ healAll: 3 }, { atk: 2, weak: 1 }, { strAll: 1 }] }], { pub: 'h' }, 'hunched necromancer rattling a staff of bones');
  f('cellar-bat', 2, 'Cellar Bat', 5, [{ die: [{ atk: 1, hits: 2 }, { atk: 1, str: 1 }, { atk: 2 }] }], { pub: 'h', fly: 1, img: 'skyclaw' }, 'big bat with a torn ear');
  f('stone-orb', 2, 'Stone Orb', 6, [{ g: 1, blk: 6 }, { atk: 3, blk: 3 }, { atk: 2, hits: 2 }], { keepBlk: 1, b0: 8, img: 'sleeper-statue' }, 'round stone guard with a glowing slit');
  f('strangler', 2, 'Strangler Plant', 17, [{ die: [{ atk: 1, hits: 3 }, { atk: 1, hits: 3 }, { weak: 1, vuln: 1, atk: 1 }] }], { img: 'snare-vine' }, 'plant with a snapping flower head');
  f('odd-lizard', 2, 'Odd Lizard', 18, [{ g: 1, add: D2 }, { atk: 4 }, { atk: 2, vuln: 1, last: 1 }], { img: 'gate-colossus' }, 'lizard with swirling eyes');
  f('cinder-hound', 2, 'Cinder Hound', 10, [{ die: [{ atk: 1, hits: 2 }, { atk: 2, add: BU(1) }, { blk: 2, str: 1 }] }], {}, 'lean black hound with ember-cracked skin and smoking jaws');
  f('ash-wisp', 2, 'Ash Wisp', 6, [{ die: [{ atk: 1, weak: 1 }, { atk: 2 }, { add: DZ }] }], { fly: 1 }, 'floating grey wisp of ash with two coal eyes');
  f('slave-master', 2, 'Whip Master', 15, [{ atk: 2, all: 1, add: DZ, str: 1 }], { pub: 'h', elite: 1, pp: 1, rowsum: ['snare-vine', 'ash-imp'], A: { hp: 16, pat: [{ atk: 2, all: 1, add: DZ, str: 1, blk: 1 }] }, img: 'thorn-brute' }, 'hooded brute with a barbed whip');
  f('imp-king', 2, 'Imp King', 36, [{ blkAll: 1, strAll: 1 }, { atk: 5, all: 1 }, { sum: ['imps', 2] }], { pub: 'h', elite: 1, pp: 1, rowsum: ['imps', 'imps'], A: { hp: 40 }, img: 'ash-imp' }, 'fat imp on a throne of loot with a paper crown');
  f('skyclaw', 2, 'Skyclaw', 33, [{ atk: 1, hits: 3, all: 1, str: 1 }, { atk: 4, all: 1, str: 1 }], { pub: 'h', elite: 1, pp: 1, dazeHurt: 1, A: { hp: 36, pat: [{ atk: 1, hits: 3, all: 1, str: 1 }, { atk: 5, all: 1, str: 1 }] } }, 'golden winged griffin diving down a stone corridor');
  f('soul-keeper', 2, 'Soul Keeper', 57, [{ sum: ['lamp-soul', 2] }, { atk: 3, all: 1, strAll: 1 }, { atk: 5, all: 1 }, { g: 1, weak: 2, all: 1, add2: [['dazed', 2], ['burn', 2]] }], { pub: 1, pp: 1, boss: 1, A: { hp: 60, pat: [{ sum: ['lamp-soul', 2] }, { atk: 3, all: 1, strAll: 1 }, { atk: 6, all: 1 }, { g: 1, weak: 2, all: 1, add2: [['dazed', 2], ['burn', 3]] }] }, img: 'smoke-hexer' }, 'giant hooded collector of souls with a green lamp');
  f('lamp-soul', 2, 'Lamp Soul', 9, [{ atk: 1 }], { pub: 1, summon: 1, img: 'ash-wisp' }, 'small figure with a burning lamp for a head');
  f('brass-titan', 2, 'Brass Titan', 57, [{ atk: 3, all: 1 }, { atk: 2, hits: 2, all: 1 }, { clr: 1, str: 1, blk: 5, blkH: 1 }, { atk: 9, all: 1 }], { pub: 'h', pp: 1, boss: 1, start: ['titan-eye', 1], A: { hp: 60, pat: [{ atk: 4, all: 1 }, { atk: 2, hits: 2, all: 1 }, { clr: 1, str: 1, blk: 5, blkH: 1 }, { atk: 9, all: 1 }] }, img: 'iron-warden' }, 'huge brass giant with a furnace chest');
  f('titan-eye', 2, 'Titan Eye', 18, [{ die: [{ atk: 2 }, { atk: 1, weak: 1 }, { blkAll: 2 }] }], { pub: 'h', summon: 1, A: { hp: 19 }, img: 'spark' }, 'floating brass ball with one lens');
  f('pit-champion', 2, 'Pit Champion', 46, [{ atk: 3, all: 1, blk: 3, blkH: 1 }, { atk: 2, all: 1, weak: 1, vuln: 1 }, { atk: 5, all: 1 }, { str: 1, clr: 1 }], { pub: 'h', pp: 1, boss: 1, heal0: { hp: 30, str: 2, say: 'gets back up in a rage' }, pat2: [{ atk: 4, hits: 2, all: 1 }, { atk: 5, all: 1 }, { str: 1, blk: 3, blkH: 1 }], A: { hp: 50, atk: 0 }, img: 'thorn-brute' }, 'giant arena champion with a golden belt');
  // ---------- act 3
  f('night-crawler', 3, 'Night Crawler', 8, [{ die: [{ atk: 4 }, { atk: 2, hits: 2 }, { blk: 3, str: 1 }] }], { pub: 'h', regrow: 4, img: 'mire-slug' }, 'black many-legged thing with a mask');
  f('night-crawler-b', 3, 'Night Creeper', 8, [{ die: [{ blk: 3, str: 1 }, { atk: 4 }, { atk: 2, hits: 2 }] }], { pub: 'h', regrow: 4, img: 'mire-slug' }, 'black many-legged thing with a mask');
  f('spike-stone', 3, 'Spike Stone', 9, [{ die: [{ atk: 2 }, { atk: 2 }, { thorns: 1 }] }], { pub: 'h', thorn: 1, img: 'rust-tick' }, 'floating stone covered in spikes');
  f('burst-stone', 3, 'Burst Stone', 7, [{ atk: 2 }, { atk: 2 }, { atk: 7, boom: 1 }], { pub: 'h', img: 'ooze' }, 'floating red stone with a burning fuse');
  f('push-stone', 3, 'Push Stone', 7, [{ die: [{ atk: 3 }, { add: DZ }, { add: DZ }] }], { pub: 'h', img: 'gate' }, 'floating blue stone with rings');
  f('orb-walker', 3, 'Lamp Walker', 21, [{ die: [{ atk: 4 }, { atk: 3, add: BU(1) }, { atk: 3, add: BU(1) }] }], { grow: 1, img: 'iron-warden' }, 'tall thin walker holding a lamp orb');
  f('tower-root', 3, 'Tower Root', 26, [{ g: 1, idle: 1, say: 'digs in' }, { atk: 5 }, { atk: 5 }, { atk: 2, weak: 1 }], { pub: 'h', A: { hp: 28, atk: 1 }, img: 'snare-vine' }, 'pillar of roots with one eye');
  f('fading-giant', 3, 'Fading Giant', 99, [{ g: 1, atk: 4 }, { g: 1, atk: 7 }, { g: 1, atk: 11 }, { atk: 15, boom: 1 }], { pub: 'h', shift: 1, img: 'ashen-wraith' }, 'see-through giant falling to dust');
  f('flesh-knot', 3, 'Restless Knot', 28, [{ die: [{ atk: 5 }, { atk: 2, hits: 2, blk: 2 }, { atk: 2, vuln: 1, weak: 1 }] }], { img: 'bile-blob' }, 'writhing knot of arms and eyes');
  f('great-maw', 3, 'Great Maw', 30, [{ g: 1, weak: 2 }, { atk: 6 }, { str: 1, atk: 2 }, { atk: 2, hits: 3 }], { img: 'gnawer' }, 'house-sized open mouth on small legs');
  f('old-gnawer', 3, 'Old Gnawer', 12, [{ die: [{ atk: 3, blk: 2 }, { atk: 5 }, { blk: 3, str: 2 }] }], { img: 'gnawer' }, 'scarred giant rat with one eye');
  f('dagger-mother', 3, 'Dagger Mother', 38, [{ sum: ['live-dagger', 2] }, { atk: 3, hits: 2, all: 1, weak: 1 }, { atk: 5, all: 1, add: D2 }, { atk: 6, all: 1, str: 1 }], { pub: 'h', elite: 1, pp: 1, needsum: 1, A: { hp: 42, pat: [{ sum: ['live-dagger', 2] }, { atk: 7, all: 1, add: D2 }, { atk: 4, hits: 2, all: 1, str: 1 }] }, img: 'tomb-king' }, 'snake priestess with living knives');
  f('live-dagger', 3, 'Living Dagger', 5, [{ atk: 2 }, { atk: 5, boom: 1 }], { pub: 'h', summon: 1, img: 'spine' }, 'knife with a snake tail');
  f('tomb-king', 3, 'Tomb King', 83, [{ g: 1, idle: 1, say: 'counts down' }, { atk: 6, all: 1 }, { weak: 1, all: 1, str: 1 }, { atk: 8, all: 1, str: 1 }], { pub: 'h', elite: 1, pp: 1, soft: 1, A: { hp: 90 } }, 'bandaged king rising from a stone sarcophagus in dust');
  f('pale-rider', 3, 'Pale Rider', 33, [{ all: 1, add: BU(3) }, { atk: 6, all: 1 }, { atk: 2, hits: 3, all: 1 }, { atk: 4, all: 1, add: BU(1) }], { pub: 'h', elite: 1, pp: 1, faint: 1, A: { hp: 36, atk: 1 }, img: 'grave-knight' }, 'ghost rider with a scythe, half gone');
  f('hour-eater', 3, 'Hour Eater', 60, [{ atk: 4, all: 1 }, { all: 1, add: SL(3) }, { atk: 6, all: 1, add: DZ, str: 1 }], { pub: 'h', pp: 1, boss: 1, limit: [5, 4, 3], heal0: { hp: 30, str: 1, clr: 1, say: 'turns back time' }, A: { hp: 64 }, img: 'mire-behemoth' }, 'giant toad-like creature with a clock in its belly');
  f('sun-idol', 3, 'Sun Idol', 50, [{ atk: 3, hits: 2, all: 1 }, { strAll: 1, blk: 2, blkH: 1 }], { pub: 'h', pp: 1, boss: 1, pair: 'moon-idol', A: { hp: 55 }, img: 'sleeper-statue' }, 'golden ring-shaped idol with a face');
  f('moon-idol', 3, 'Moon Idol', 50, [{ strAll: 1 }, { atk: 3, all: 1, add2: [['dazed', 1], ['burn', 2]] }], { pub: 'h', pp: 1, boss: 1, A: { hp: 55 }, img: 'gate-colossus' }, 'silver square idol with a face');
  f('feather-god', 3, 'Feather God', 47, [{ atk: 4, all: 1 }, { atk: 4, all: 1 }, { atk: 2, hits: 2, all: 1, str: 1 }], { pub: 'h', pp: 1, boss: 1, powers: 1, start: ['hex-acolyte', 2], heal0: { hp: 47, fresh: 1, powers: 1, say: 'wakes for real' }, pat2: [{ atk: 3, all: 1, add: BU(2) }, { atk: 6, all: 1 }, { str: 1, atk: 2, all: 1 }], A: { hp: 50 }, img: 'skyclaw' }, 'huge crow-like god with too many wings');
  // ---------- act 4
  f('ember-shield', 4, 'Heart Shield', 28, [{ blk: 20 }, { atk: 8, all: 1 }, { strAll: 2 }], { pub: 'h', elite: 1, pp: 1, with: 'ember-spear', A: { hp: 30 }, img: 'iron-warden' }, 'living tower shield with a cold eye');
  f('ember-spear', 4, 'Heart Spear', 38, [{ atk: 2, hits: 2, all: 1 }, { all: 1, add: D2 }, { atk: 8, all: 1 }], { pub: 'h', elite: 1, pp: 1, A: { hp: 42, atk: 1 }, img: 'grave-knight' }, 'living spear with a burning tip');
  f('ember-tyrant', 4, 'Ember Tyrant', 110, [{ g: 1, weak: 1, vuln: 1, all: 1, add: BU(4) }, { atk: 9, all: 1 }, { atk: 2, hits: 3, all: 1 }, { str: 2, beat: 1 }], { pub: 'h', pp: 1, boss: 1, wall: 60, beat: 1, A: { hp: 120, pat: [{ g: 1, weak: 1, vuln: 1, all: 1, add: BU(5) }, { atk: 10, all: 1 }, { atk: 2, hits: 3, all: 1 }, { str: 2, beat: 2 }] } }, 'horned fire demon striding out of a burning archway');
  f('warden-captain', 1, 'Warden Captain', 12, [{ atk: 2 }, { blk: 2, spikes: 1 }, { atk: 4 }], { boss: 1, story: 1 }, 'iron sentry captain in spiked plate with a lantern helm');   // story chapter 2 only
  var IMPS = ['mad-imp', 'sly-imp', 'fat-imp', 'shield-imp', 'hat-imp'];
  // pictures that stand in for a stem that has no file of its own
  F['titan-eye'].img = 'iron-warden'; F['burst-stone'].img = 'bile-blob'; F['push-stone'].img = 'gate-colossus'; F['live-dagger'].img = 'mire-slug';

  // encounter cards: [foes of one row], reward. One card per hero.
  function n(ids, g, x) { return Object.assign({ f: ids.split(' '), g: g, c: 1 }, x || {}); }
  var P = { p: 1 };
  var ENC = {
    first: [n('hex-acolyte', 1), n('gnawer', 1), n('rust-tick moss-tick', 1), n('ooze-drop mire-slug', 1)],
    1: [n('gape-grub gape-grub-b', 1, P), n('ooze-drop spine-slug mire-slug', 1), n('snare-vine', 2), n('hex-acolyte moss-tick', 1), n('hex-acolyte spine-slug', 1, P), n('gnawer', 1), n('ash-imp', 2), n('coin-snatcher mire-slug', 1, P),
      n('gnawer moss-tick', 1, P), n('ooze-drop rust-tick moss-tick', 1, P), n('sly-imp imps imps', 1, P), n('bile-blob', 1)],
    2: [n('smoke-hexer hex-acolyte', 1, P), n('grave-crab gape-grub', 1), n('road-thief road-bully', 1, P), n('hex-acolyte hex-acolyte hex-acolyte', 2), n('grave-knight bone-caller', 1, P), n('cellar-bat cellar-bat cellar-bat', 1), n('stone-orb', 1),
      n('strangler', 2), n('odd-lizard', 2), n('smoke-hexer cellar-bat', 1, P), n('stone-orb iron-warden-a', 1, P), n('cinder-hound ash-wisp', 1)],
    3: [n('night-crawler night-crawler-b night-crawler', 1, P), n('burst-stone push-stone spike-stone spike-stone', 1), n('orb-walker', 1, P), n('tower-root', 1), n('fading-giant', 2), n('flesh-knot', 1, P), n('great-maw', 2), n('old-gnawer old-gnawer', 1), n('orb-walker spike-stone', 1, P), n('cinder-hound cinder-hound smoke-hexer', 1, P)],
    4: [n('grave-knight bone-caller', 1)],
    // ascension 7: three more cards per act
    '1a': [n('gnawer spine-slug', 1, P), n('snare-vine moss-tick', 2), n('sly-imp imps imps imps', 1, P)], '2a': [n('grave-crab bone-caller', 1, P), n('odd-lizard moss-tick', 2), n('road-bully road-bully', 1, P)], '3a': [n('great-maw spike-stone', 2), n('flesh-knot push-stone', 1, P), n('orb-walker orb-walker', 1, P)],
    e: { 1: ['thorn-brute', 'sleeper-statue', 'iron-warden'], 2: ['slave-master', 'imp-king', 'skyclaw'], 3: ['dagger-mother', 'tomb-king', 'pale-rider'], 4: ['ember-shield'] },
    b: { 1: ['mire-behemoth', 'ashen-wraith', 'gate-colossus'], 2: ['soul-keeper', 'brass-titan', 'pit-champion'], 3: ['hour-eater', 'sun-idol', 'feather-god'], 4: ['ember-tyrant'] },
    eg: { 1: 2, 2: 2, 3: 3, 4: 3 }, bg: 3
  };
  EC.FOES = { ENEMIES: F, ENC: ENC, IMPS: IMPS };
})();

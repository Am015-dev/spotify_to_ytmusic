/* "Boxes and cards" (shell/gx-boxes.js) for Hoardbreakers. Every id comes from the game's own tables, so each count is a real count.
   book = the published number of different pieces with a text (coverage.json). Switches: the two of the set-up screen (HB.set), nothing new. */
window.HBBOX = (function () {
  var D = window.HBD, E = window.HBE, B = D.B, P = window.HBPIC;
  var T = function (t, L) { return L.map(function (k) { return t + ':' + k; }); }, keys = Object.keys;
  var many = function (t, L, n) { var r = []; L.forEach(function (k) { for (var i = 0; i < (n || 1); i++) r.push(t + ':' + k); }); return r; };
  var cards = function (L, f) { var r = []; L.filter(f || Boolean).forEach(function (c) { for (var n = c.n || 1; n--;) r.push((c.gp !== undefined ? 'T:' : 'E:') + c.id); }); return r; };
  var g = function (k, l, ids, extra, note) { return { k: k, l: l, ids: ids, extra: extra ? 1 : 0, note: note }; };
  var mon = function (f) { return keys(D.MON).filter(function (k) { return f(D.MON[k]); }); };
  var enc = function (L, k, l, kind) { return g(k, l, cards(L, function (c) { return c.k === kind; })); };
  var GR = {
    base: function () { var H = keys(D.HEROES); return [g('h', 'Heroes, two levels each', T('H', H)), g('p', 'Power cards', T('P', [].concat.apply([], H.map(function (h) { return D.HEROES[h].all; })))),
      g('m', 'Monster cards', many('M', E.kinds('a'), 3)), g('v', 'Villains', T('M', mon(function (m) { return m.villain && !m.box && !m.obj && !m.ours; }))), g('br', 'Things that break', T('M', mon(function (m) { return m.obj && !m.box; }))),
      enc(D.ENC, 'ea', 'Encounters: attacks', 'attack'), enc(D.ENC, 'ee', 'Encounters: events', 'event'), enc(D.ENC, 'ec', 'Encounters: curses', 'curse'), enc(D.ENC, 'en', 'Encounters: environments', 'env'), enc(D.ENC, 'eh', 'Encounters: hazards', 'hazard'), enc(D.ENC, 'et', 'Encounters: traps', 'trap'),
      g('ad', 'Adventure encounters', T('E', D.ENCP.map(function (c) { return c.id; }))), g('t', 'Treasure cards', cards(D.ITEMS)), g('r', 'Chamber cards', T('R', D.ROOMS.filter(function (r) { return !r.box; }).map(function (r) { return r.id; }))),
      g('b', 'Boon cards', T('B', D.BOONS)), g('vi', 'Villager cards', T('V', D.VILL.map(function (v) { return v.id; }))), g('a', 'Adventures', T('A', D.ROAD)), g('l', 'Tiles', T('L', ['start-a'].concat(D.TILES.map(function (t) { return t.id; }))), 0, 'The way in, the stack of 22 and the 18 special tiles. Walls, ways out and arrows are our own.'),
      g('x1', 'Our own villains, not counted', T('M', mon(function (m) { return m.ours; })), 1), g('x2', 'Our own adventure encounters, not counted', T('E', D.ENCA.map(function (c) { return c.id; })), 1), g('x3', 'Our own chambers, not counted', T('R', D.ROOMX.map(function (r) { return r.id; })), 1), g('x4', 'Our own adventures beside the road, not counted', T('A', D.SIDE), 1)]; },
    x1: function () { var R = B.ROADS, ks = keys(R).sort(function (a, b) { return R[a].pub - R[b].pub; }); return [g('m', 'Monster cards', many('M', E.kinds('b'), 3)), g('v', 'Villains', T('M', mon(function (m) { return m.villain && m.box && !m.obj; }))),
      enc(B.ENC, 'ee', 'Encounters: events', 'event'), enc(B.ENC, 'ea', 'Encounters: attacks', 'attack'), enc(B.ENC, 'en', 'Encounters: environments', 'env'), enc(B.ENC, 'et', 'Encounters: traps', 'trap'),
      g('t', 'Treasures: things', cards(B.ITEMS).concat(many('T', ['charm'], 3), ['T:picks'])), g('lu', 'Treasures: luck', cards(B.LUCK.filter(function (i) { return !i.bless; }))), g('bl', 'Treasures: blessings', cards(B.LUCK.filter(function (i) { return i.bless; }))),
      g('ge', 'Treasures of the adventures', T('T', B.GEAR.filter(function (i) { return !i.gift; }).map(function (i) { return i.id; })).concat('G:holylamp')),
      g('a', 'Adventures of the box', T('A', ks.filter(function (k) { return !R[k].link; }))), g('li', 'Adventures for both boxes together', T('A', ks.filter(function (k) { return R[k].link; }))), g('l', 'Tiles', T('L', B.TILES.map(function (t) { return t.id; })), 0, 'Walls, ways out and arrows are our own.'),
      g('x1', 'Gifts for Patch (tokens), not counted', T('T', B.GEAR.filter(function (i) { return i.gift; }).map(function (i) { return i.id; })), 1), g('x2', 'Our own chambers, not counted', T('R', B.ROOMS.map(function (r) { return r.id; })), 1)]; },
    guest: function () { return [g('m', 'Monster cards', T('M', mon(function (m) { return m.guest; })))]; },
    attic: function () { return [g('p', 'Power cards', T('P', [].concat.apply([], keys(D.HEROES).map(function (h) { return D.HEROES[h].extra; })))), enc(D.EXTRA.enc, 'ee', 'Encounters: events', 'event'), g('eo', 'Encounters: the rest', cards(D.EXTRA.enc, function (c) { return c.k !== 'event'; })), g('t', 'Treasure cards', cards(D.EXTRA.items))]; }
  };
  var KIND = { attack: 'attack', event: 'event', curse: 'curse', env: 'environment', hazard: 'hazard', trap: 'trap' }, USE = { will: 'every turn', day: 'once in an adventure', help: 'helps, once', own: 'always' };
  var art = function (k, f) { return P.img(k, f, 'cpic'); }, fill = function (k, t) { return window.HB.fill(k, t); };
  var villain = function (id) { return D.MON[id].villain ? P.img('v' + id + 'stand', function () { return HBART.villain(id, 'stand'); }) : P.img('m' + id + 'stand0', function () { return HBART.monster(id, 'stand', 0); }); };
  var DIR = { N: 'north', E: 'east', S: 'south', W: 'west' };
  function card(id) {
    var t = id[0], k = id.slice(2);
    if (t === 'H') { var h = D.HEROES[k]; return { n: h.nm, ty: 'Hero, the ' + h.role.toLowerCase(), pic: P.chip(k), y: [['Level 1', 'armour ' + h.ac + ', hit points ' + h.hp + ', speed ' + h.sp + ', surge value ' + h.sv], ['Level 2', '+1 armour, +2 hit points, and your best card back']] }; }
    if (t === 'P') { var p = D.POW[k]; return { n: p.nm, ty: 'Power card, ' + USE[E.kind(k)], pic: P.pic('power', k), x: p.txt, y: p.atk ? [['Blow', '+' + p.atk + ', ' + p.dmg + ' damage']] : [] }; }
    if (t === 'M') { var m = D.MON[k], o = (m.o || []).concat(m.o2 || []).map(function (q, i) { return [i < m.o.length ? String(i + 1) : 'When hurt', q.t]; }); return { n: m.nm, ty: m.obj ? 'A thing to break or find' : m.guest ? 'Rare guest' : m.villain ? 'Villain' : 'Monster', pic: villain(k), x: m.obj ? (m.ac ? 'Armour ' + m.ac + ', hit points ' + m.hp + '.' : '') : 'Armour ' + m.ac + ', hit points ' + m.hp + ', experience ' + m.xp + '.', y: o.concat(m.villain || m.obj ? [] : [['Else', D.CLOSER.replace('Else: ', '')]]) }; }
    if (t === 'E') { var c = D.E[k]; return { n: c.nm, ty: 'Encounter: ' + (KIND[c.k] || c.k) + (c.sure ? ', cannot be bought off' : ''), pic: P.pic('encounter', k), x: c.txt }; }
    if (t === 'T') { var i = D.ITEM[k]; return { n: i.nm, ty: i.luck ? 'Treasure: luck, works at once' : i.bless ? 'Treasure: blessing' : i.gear ? 'Treasure of an adventure' : 'Treasure', pic: P.thing(k), x: i.txt }; }
    if (t === 'G') { var q = D.E[k]; return { n: q.nm, ty: 'Treasure of an adventure', pic: P.img('Q' + k, function () { return HB2.thingOf(k); }, 'thg'), x: q.txt }; }
    if (t === 'R') { var r = D.ROOM[k]; return { n: r.nm, ty: 'Chamber card', pic: P.pic('encounter', k), x: r.txt, y: r.g ? [['Aim', r.g.replace('{gold}', r.gold)]] : [] }; }
    if (t === 'B') { var b = D.BOON[k]; return { n: b.nm, ty: 'Boon card', pic: art('bo' + k, function () { return HB2.boon(k); }), x: b.txt }; }
    if (t === 'V') { var v = D.VILL.filter(function (x) { return x.id === k; })[0]; return { n: v.nm, ty: 'Villager, armour ' + v.ac + ', hit points ' + v.hp, pic: P.img('vl' + k, function () { return HBART.villager(k, 'stand'); }), x: v.txt }; }
    if (t === 'A') { var a = D.ADV[k]; return { n: a.nm, ty: (a.link ? 'Adventure for both boxes' : a.pub ? 'Adventure ' + a.no : 'Our own adventure') + ', ' + a.where, pic: art('pl' + k, function () { return HB2.place(k); }), x: fill(k, a.goal), y: [[a.rule[0], fill(k, a.rule[1])]] }; }
    var l = D.TILE[k], ways = l.exits.split('').map(function (d) { return DIR[d]; }).join(', ');
    return { n: l.name, ty: 'Tile' + (l.skull ? ', with a skull' : ''), pic: P.tile(k, 0), x: l.arrow === 'black' ? 'Black arrow: when this tile is laid, an encounter comes.' : l.arrow === 'white' ? 'White arrow: no encounter when this tile is laid.' : 'The game starts here.', y: [['Ways out', ways]] };
  }
  var box = function (id, n, d, k, book, o) { return Object.assign({ b: id, n: n, d: d, k: k, book: book, what: 'cards and tiles', groups: function () { return GR[id]().filter(function (q) { return q.ids.length; }); } }, o || {}); };
  var X = [
    box('base', 'Under the mountain', 'The base box: five heroes, the mountain, its monsters and its dragon.', null, 263, { inT: 'always on the table', p: 'Also in the box, as pieces on the board: ' + D.TOKENS.length + ' treasure tokens, 5 surges, ' + D.DOORS.length + ' closed doors, 5 candles, 3 tacks and 7 monster tokens for the unknown lord. Which doors are open, trapped or locked, how the gold is shared over the tokens and the numbers of the fifth villager were never made public; ours stand in.' }),
    box('x1', 'Duskholm', 'The second box: a village at night, its own monsters, tiles and treasures.', null, 270, { inL: 'on the map', inT: 'its adventures are on the mountain map', print: 'Missing: 5 heroes, their 50 power cards, 4 treasures of the adventures and 6 extra adventures. The heroes of the base box play here.',
      p: 'Missing: the 5 heroes and 50 power cards of this box; the holy sign, the holy book, the sun sword and a fourth treasure whose text is not public (only the extra adventures use them); the 6 extra adventures published on the web and in a contest. As pieces on the board: the sun, the machine, the boy, the jar, the cold breath, the lamp, 10 coffins, 5 time tokens, 40 monster numbers, 12 of 17 item tokens and 6 reactions. What five of the coffins show and how many reactions are calm were never made public; ours stand in.' }),
    box('guest', 'Rare guests', 'Two single cards, one for each place. After it acts, the card moves on to another hero.', ['guest'], 2, { what: 'cards' }),
    box('attic', D.EXTRA.nm, 'Our own extra, not part of any published box.', ['extra'], 36, { what: 'cards of our own' })];
  var S = function () { return window.HB.set; };
  var gx = GXBOX({ boxes: X, card: card, open: '[data-bx-open]', title: function () { return !document.querySelector('#page').hidden; }, play: function () { window.HB.setup(); }, render: function () { window.HB.again(); },
    get: function (k) { return k === 'guest' ? S().guest !== 0 : !!S()[k]; }, put: function (k, v) { S()[k] = v ? 1 : 0; }, save: function () { window.HB.keep(); } });
  return gx;
})();

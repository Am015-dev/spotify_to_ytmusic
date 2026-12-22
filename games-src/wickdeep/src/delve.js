// The Old Well: a dungeon laid from room tiles, another one every time. Three depths; each is a full scenario (ids 201 to 203) made from one seed, so a save can
// lay the same rooms again. DOM-free. D.mkDelve(seed, depth) checks what it laid (everything can be walked to) and tries the next laying until it is right.
(function (g) {
  'use strict';
  var D = g.WDD, E = null;
  // room tiles, 9 wide. ? and ! = what this region puts there; T = where a chest, altar or prey may stand
  var ROOM = [
    ['  .....  ', ' ..?.... ', '..o...?..', ' ...!... ', '  ..T..  '], ['.........', ' ?.o.o.? ', '....!....', ' ..T.... '], ['...   ...', ' ..?..?. ', '....!....', ' ..o.o.. ', '..T......'],
    [' ....... ', '..?...?..', ' ..!.!.. ', '..o.T.o..'], ['.....    ', ' ..?..   ', '..o...!..', '   ..?.. ', '    ..T..'], ['    .....', '   ..?.. ', '..!...o..', ' ..?..   ', '..T..    '],
    ['..o...o..', ' ..?.?.. ', '...!.!...', ' ..?.?.. ', '..o.T.o..'], [' .. ... .', '..?...?..', ' .o.!.o. ', '...T.....'], ['  .....  ', ' .?...?. ', '..!.o.!..', ' .?...?. ', '  ..T..  '],
    ['.........', ' ..o..?..', '..!......', ' ..?..o. ', '......T..'], ['..?......', ' ..  ... ', '..!  ..?.', ' ... ... ', '.....T...'], [' ...?... ', '..o...!..', ' ..?.T.. ', '......o..'],
    ['  ..?..  ', '  .....  ', '..!...!..', '  .....  ', '  .?T..  '], ['.. ... ..', ' ..?..?. ', '...o.o...', ' .!..T.. '], ['...?.....', '....   ..', '..!.   .?', '....   ..', '..T..o...'], ['  ..o..  ', ' ?.....? ', '...!.!...', ' ...T... ']
  ];
  var START = [['  S.S.  ', ' .S..S. ', '  ....  '], [' S.S.S. ', '..S.... ', ' ...... '], ['   S.S  ', ' S.S.o. ', '....... ']];
  var KIT = {
    wax: { q: { ob: 'candle' }, b: { t: 'o' }, m: ['rat', 'wight', 'bat'] }, salt: { q: { ob: 'barrel' }, b: { ob: 'barrel' }, m: ['bandit', 'crab', 'lancer'] }, foundry: { q: { t: 'haz' }, b: { ob: 'bell' }, m: ['bat', 'archer', 'ogre'] },
    chapel: { q: { lo: 1 }, b: { lo: 2 }, m: ['monk', 'nun', 'hush'], x: { water: 0, rise: 3 } }, locks: { q: { cur: 1 }, b: { cur: 1 }, m: ['thrall', 'crab', 'hound'] }, loom: { q: { web: 1 }, b: { ob: 'candle' }, m: ['spider', 'ooze', 'mole'] },
    ink: { q: { ob: 'shelf' }, b: { ob: 'shelf' }, m: ['hush', 'ooze', 'monk'] }, kennel: { q: { t: 'o' }, b: { ob: 'cage', at: 6, m: 'hound' }, m: ['hound', 'bandit', 'mimic'] }, market: { q: { t: 'o' }, b: { t: 'o' }, m: ['hush', 'bandit', 'monk'] },
    belfry: { q: { t: 'pit' }, b: { hi: 1 }, m: ['archer', 'bat', 'acolyte'] }, void: { q: { ob: 'candle' }, b: { t: 'o' }, m: ['thrall', 'hush', 'ghoul'], x: { crumble: 1 } }
  };
  var PLACE = { wax: 'A cellar nobody dug', salt: 'A stair going down', foundry: 'A cold forge, still glowing', chapel: 'A chapel under water', locks: 'An old sewer race', loom: 'A room full of thread', ink: 'Somebody\'s library', kennel: 'Cages', market: 'Rows of sleepers', belfry: 'A shaft with a floor round it', void: 'The bottom of the rope' };
  var SAY = [['Ratter: It was not like this last time. I left a mark. The mark is gone.', 'Warden: Keep the rope in sight.'], ['Lamp: The stones are warm. Stones down a well are not warm.', 'Ringer: It is quiet in the good ear. That is new.'], ['Warden: Same rule as always. In, look, out, count.', 'Digger: Deeper than I would have gone, professionally.'], ['Ringer: Somebody laid this floor this morning. The dust is wrong.', 'Ratter: Something down here tidies up.']];
  var DOOR = [['Lamp: Another room. Of course there is another room.', 'Ratter: Doors in a well. I ask you.'], ['Warden: Quiet. Now loud.', 'Ringer: That door closed before we opened it.'], ['Ratter: It smells of coins. And feet.', 'Lamp: My oil says we have been here an hour. My feet say a week.']];
  function rng(n) { n = (n * 48271 + 11) % 2147483647 || 7; return function () { n = (n * 48271) % 2147483647; return n / 2147483647; }; }
  function M(m, a, b, c) { return { m: m, n: [a, b, c] }; }
  function lay(seed, depth) {
    var r = rng(seed * 31 + depth * 7907), pick = function (a) { return a[Math.floor(r() * a.length)]; }, regs = Object.keys(KIT), order = regs.slice(); var r0 = rng(seed); for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r0() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    var reg = order[depth - 1], K = KIT[reg], rooms = [pick(START)], used = {}; while (rooms.length < 3 + (depth > 1 ? 1 : 0)) { var q = Math.floor(r() * ROOM.length); if (used[q]) continue; used[q] = 1; rooms.push(r() < 0.5 ? ROOM[q] : ROOM[q].map(function (x) { return x.split('').reverse().join(''); })); }
    var kinds = ['kill', 'loot', 'hunt', 'objs']; if (reg === 'wax' || reg === 'void') kinds = ['light', 'hunt', 'kill']; if (reg === 'kennel') kinds = ['kill', 'hunt', 'loot']; var kind = pick(kinds);
    var rows = [], floor = function (ch) { return ch && ch !== ' ' && ch !== '#'; };
    rooms.forEach(function (R, n) {
      var sh = Math.floor(r() * 3), body = R.map(function (x) { return (' '.repeat(sh) + x).padEnd(11); });
      if (n) {   // a wall row with one or two doors where floor meets floor on both sides
        var y = rows.length, odd = y & 1, up = rows[y - 1], c, ok = []; for (c = 1; c < 10; c++) { var U = odd ? [c, c + 1] : [c - 1, c]; if (U.some(function (u) { return /[.S]/.test(up[u] || ' '); }) && U.some(function (u) { return /[.]/.test(body[0][u] || ' '); })) ok.push(c); }
        if (!ok.length) { rows.push('BAD'); return; } var a = pick(ok), far = ok.filter(function (x) { return Math.abs(x - a) > 3; }), b2 = far.length && r() < 0.6 ? pick(far) : -1, w = ''; for (c = 0; c < 11; c++) w += c === a || c === b2 ? 'D' : '#'; rows.push(w);
      }
      body.forEach(function (x, yi) {
        var y = rows.length; x = x.split('').map(function (ch, c) {
          if (ch === '?') return reg === 'locks' ? (y & 1 ? 'w' : 'v') : 'q'; if (ch === '!') return reg === 'locks' ? (y & 1 ? 'w' : 'v') : 'b';
          if (ch === 'T') return kind === 'loot' ? (n ? 'T' : '.') : kind === 'objs' ? (n ? 'A' : '.') : kind === 'hunt' && n === rooms.length - 1 ? 'p' : n === rooms.length - 1 ? '$' : '.'; return ch;
        }).join(''); rows.push(x);
      });
    });
    // foes: five in three rooms, deeper down four in four rooms (their level climbs); never beside a start
    if (!K.pub) { K.pub = 1; K.m = K.m.map(function (t) { return D.MON_AS[t] || t; }); [K.q, K.b].forEach(function (x) { if (x.m) x.m = D.MON_AS[x.m] || x.m; }); }
    var letters = ['x', 'y', 'z'], first = rooms[0].length + 1, spots = []; rows.forEach(function (x, y) { if (y > first) for (var c = 0; c < x.length; c++) if (x[c] === '.') spots.push([y, c]); });
    var want = depth > 1 ? 4 : 5, got = []; while (want > 0 && spots.length) { var sp = spots.splice(Math.floor(r() * spots.length), 1)[0]; if (got.some(function (g0) { return Math.abs(g0[0] - sp[0]) + Math.abs(g0[1] - sp[1]) < 3; })) continue; got.push(sp); var L = letters[got.length % 3]; rows[sp[0]] = rows[sp[0]].substr(0, sp[1]) + L + rows[sp[0]].substr(sp[1] + 1); want--; }
    var legend = { q: K.q, b: K.b, v: { cur: 5 }, w: { cur: 4 }, x: M(K.m[0], 'n', 'n', 'e'), y: M(K.m[1], 'n', 'n', 'e'), z: M(K.m[2], '-', 'n', 'n'), p: { m: K.m[1], n: ['e', 'e', 'e'], prey: 1 }, A: { obj: { n: 'Black Stone', hp: 3, per: 2 } } };
    var all = rows.join(''), cnt = function (c) { return all.split(c).length - 1; }, lights = (K.b.ob === 'candle' ? cnt('b') : 0) + (K.q.ob === 'candle' ? cnt('q') : 0), N = kind === 'loot' ? cnt('T') : kind === 'objs' ? cnt('A') : Math.min(3, lights);
    var goal = kind === 'kill' ? { t: 'kill', text: 'Defeat every monster' } : kind === 'loot' ? { t: 'loot', n: N, text: 'Open all ' + N + ' chests' } : kind === 'hunt' ? { t: 'hunt', s: 'Beat the marked foe', text: 'Beat the marked foe in the last room' } : kind === 'objs' ? { t: 'objs', n: N, text: 'Smash the ' + N + ' black stones' } : { t: 'light', n: N, text: 'Have ' + N + ' candles burning at once' };
    var s = { id: 200 + depth, n: 'The Old Well, depth ' + depth, act: Math.min(4, depth + 1), well: 1, side: 1, reg: reg, place: PLACE[reg], kind: goal.text, mins: 20 + depth * 5, goal: goal, intro: depth === 1 ? ['Wren: The well behind the shop has no bottom. My mother tied a bell to a rope and it came up polished.'] : depth === 2 ? ['The rope is longer than it was this morning.'] : ['The bottom, or what is calling itself the bottom.'],
      outro: [['Wren: You were gone an hour. I had eaten your supper by the second one.'], ['The rope comes up with a knot in it that none of you tied.'], ['Wren: That is all of it? Good. I am putting a lid on it.', 'In the morning the lid is standing neatly against the wall.']][depth - 1], lines: { start: pick(SAY), door: [pick(DOOR), pick(DOOR), pick(DOOR)] }, map: rows, legend: legend, unlock: [], reward: { gold: 5 + depth * 10 } };
    s.treasure = [{ gold: 10 * depth }, { gold: 10 * depth }, { gold: 10 }, { gold: 10 }]; Object.assign(s, K.x || {});
    s.ev = [{ on: 'round', n: 4, say: '', do: [['spawn', K.m[0], depth === 3 ? 'e' : 'n', '-']] }]; return s;
  }
  // everything on foot reachable, every door between two rooms, enough of what the goal needs
  function fine(s) {
    if (s.map.indexOf('BAD') >= 0 || (s.goal.n != null && s.goal.n < 2)) return false; var m = E.parseMap(s, 4, {}), h = m.hex, st = m.starts[0], S = {}, q = [st]; if (m.starts.length < 4 || !m.place.length) return false; S[st] = 1;
    while (q.length) E.nb(q.pop()).forEach(function (n) { var x = h[n]; if (!x || S[n]) return; S[n] = 1; if (x.t !== 'pit' && x.t !== 'o') q.push(n); });
    return Object.keys(h).every(function (k) { return S[k] || h[k].t === 'pit' || (h[k].t === 'o' && !h[k].ob); }) && Object.keys(h).every(function (k) { return h[k].t !== 'door' || h[k].rooms.length === 2; });
  }
  D.mkDelve = function (seed, depth) { E = g.WD; for (var i = 0; i < 400; i++) { var s = lay(seed + i * 100003, depth); if (fine(s)) { D.SCEN[s.id] = s; D.TUNE[s.id] = D.TUNE['w' + depth] || { x: [0, 0, 0] }; return s; } } return null; };
  // the well a campaign stands at: a seed and how deep it has been
  D.well = function (c) { if (!c.well) c.well = { seed: 1 + ((c.history || []).length * 7919 + c.party.length * 131 + (Date.now() % 900000)), depth: 1, n: 0 }; [1, 2, 3].forEach(function (d) { D.mkDelve(c.well.seed, d); }); return c.well; };
  D.wellWon = function (c, id) { var w = c.well; if (!w || id !== 200 + w.depth) return; w.n = (w.n || 0) + 1; if (w.depth < 3) w.depth++; else { c.wells = (c.wells || 0) + 1; c.well = null; } };
  if (g.WDC) { var C = g.WDC, _l = C.load, _r = C.result; C.load = function () { var c = _l.apply(C, arguments); if (c && c.well) D.well(c); return c; }; C.result = function (c, id, done) { var o = _r.apply(C, arguments); if (id > 200) { delete c.done[id]; delete (c.stars || {})[id]; if (done.won) D.wellWon(c, id); } return o; }; }
})(typeof window !== 'undefined' ? window : globalThis);

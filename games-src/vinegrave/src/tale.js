/* Box x5, the second story: six chapters for one player against a rival crew, played in order. Rules read from the public story book (22 Dec 2026); all names, words and texts are ours. See STORY5-RULES.md.
   Off by default. A chapter = newGame({story: {ch, lvl:'easy'|'normal'|'hard', pen, items, arts, help, plot, full, enc6}, leaders:[id]}); its state lives in G.z.st and is only ever replaced, never changed (the look-ahead shares it).
   V.story.make(E) = the hooks the engine calls; V.story.fresh / options / marks / close = the campaign between the chapters (one JSON-safe object). */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data-x7.js') : root.VD, B = V.BOARDS, g = V.kit.g;
  // ---- the climbs. A chapter lays its own gifts over some steps; fewer extras, other points. far = the far shore's climb with its rescue step
  var lay = function (b, over, more) { return Object.assign({ pool: [] }, { TRACK: b.TRACK.map(function (r, i) { return over[i] ? Object.assign({}, r, over[i]) : r; }) }, more); }, enc = function (k) { return [{ enc: k }]; };
  V.CLIMBS.st1 = lay(B[1], {}, { id: 'st1', st: 1, name: 'The heron\'s cliff' });
  V.CLIMBS.st2 = lay(B[2], { 1: { g: enc(2) }, 2: { g: enc(2), n: [{ idf: 1 }] }, 3: { g: enc(2) }, 4: { n: enc(2) }, 5: { n: [{ b: 'a', o: 9 }] } }, { id: 'st2', st: 2, far: 1, name: 'The lost camps', NOTE_VP: [0, 0, 3, 4, 7, 8, 12, 15, 15] });
  V.CLIMBS.st3 = lay(B[1], {}, { id: 'st3', st: 3, name: 'The barred steps' });
  V.CLIMBS.st4 = lay(B[2], { 3: { g: enc(4), n: [] }, 4: { n: [{ up: 1 }] }, 5: { g: enc(4), n: enc(4) }, 6: { g: [{ up: 1 }], n: [g(0, 0, 0, 1)] }, 7: { g: enc(4), n: [{ b: 'a', o: 3 }] } }, { id: 'st4', st: 4, far: 1, name: 'The drowning stair', GLASS_VP: [0, 1, 2, 4, 5, 8, 11, 14, 23], NOTE_VP: [0, 0, 3, 0, 7, 11, 14, 17, 17] });
  V.CLIMBS.st5 = Object.assign({}, V.CLIMBS.cascade, { id: 'st5', st: 5 }); V.CLIMBS.st6 = Object.assign({}, V.CLIMBS.root, { id: 'st6', st: 6, low: 0 });
  // two more crew tiles: a calm "buy an item" and a calm "climb"
  V.RIVALX = (V.RIVALX || []).concat([{ id: 'rv-buyi2', name: 'Buy an item', a: 'buyi', l: 'left', b: 'left', f: 'left' }, { id: 'rv-study2', name: 'Climb', a: 'study', l: 'left', b: 'left', f: 'left' }]);
  [1, 2].forEach(function (n) { V.CARDS['block' + n] = { id: 'block' + n, name: 'Blocked crate', t: 'item', cost: 99, vp: 0, tr: ['boot'], ops: [], block: 1, text: 'Dread sits in the stall: nobody can buy this place. It leaves with the moon, or when an effect drops a card.' }; });
  // ---- signs and their paths. Two letters on one place = a crossing; '*' = a plot point with its card
  var SIGN = { h: 'heart', m: 'mask', t: 'hat', g: 'gold', p: 'paw', d: 'drop', f: 'feather', s: 'stone' };
  var CARD = { f4: 'odd-egg', p4: 'flint-feather', h4: 'leaf-parcel', f8: 'small-beast', p8: 'first-tale', s3: 'mad-needle', d3: 'pail', m6: 'round-calendar', d7: 'calm-drops', s7: 'lodestone', g4: 'jinx-coin', t5: 'night-head', g9: 'cave-lamp', h9: 'cane' };
  var LEN = { h: 9, m: 6, p: 8, d: 7, f: 8, t: 5, s: 7, g: 9 }, CROSS = [['m3', 'p3'], ['m5', 'h6'], ['p5', 'd5'], ['f3', 't3'], ['f6', 'g7'], ['t1', 's1'], ['s4', 'g3']], TWIN = {}; CROSS.forEach(function (c) { TWIN[c[0]] = c[1]; TWIN[c[1]] = c[0]; });
  // marks = {h4:1, ..}: every marked place under each of its names
  function next(M, k) { for (var i = 1; i <= LEN[k]; i++) if (!M[k + i]) return k + i; return null; }
  // where a sign may go: on its own path after the marked start, or on a crossing where the other path has come that far
  function spots(M, k) { var L = [], n = next(M, k); if (n) L.push(n); for (var i = 1; i <= LEN[k]; i++) { var a = k + i, b = TWIN[a]; if (b && !M[a] && a !== n && next(M, b[0]) === b) L.push(a); } return L; }
  function full(M) { return Object.keys(SIGN).filter(function (k) { return !next(M, k); }); }
  function count(M, k) { var n = 0; for (var i = 1; i <= LEN[k]; i++) if (M[k + i]) n++; return n; }
  // ---- the chapters
  var CH = [null,
    { side: 1, rounds: 5, title: 'The Heron\'s Cliff', goal: 'Beat the Bone Heron on step 6.', intro: 'Professor Lund wrote every week, then the letters stopped. On the beach you find a plane with torn wings. High on the cliff a huge grey bird looks down at you.',
      rules: ['Fog lies on the climb. After each find you may pay a Boot and push it one step up.', 'The Bone Heron sits on the right stone of step 6. Nobody passes until it is beaten there.', 'The wreck stands in for the compass camp until you used it 4 times.', 'Eight hidden places hold a meeting. No extras lie on the climb.'],
      win: 'The heron takes your three tablets, bows, and lifts one wing. Under it lies a blue diary: "To whoever comes after me. Follow the small camps."', loss: 'You go round the cliff in the fog. If there was a message up there, you did not read it.', pen: 'Next chapter the fog lies on the climb again, up to the rescue step.' },
    { side: 2, rounds: 4, title: 'The Lost Camps', goal: 'Reach the temple before the rival crew.', intro: 'Good tools lie in the grass, camp after camp, left in a hurry. Colette Marsh and her crew walk the same trail, and they do not stop to look.',
      rules: ['Four rounds only.', 'Every hidden place shows an item. Whoever finds the place takes it, on top of the deck.', 'A guardian you beat may pay for any step of the climb. You lose him and his 5 points.', 'The lower steps bring meetings. One new helper waits on step 4.'],
      win: 'You stand in the temple first. The pilot of the professor points at the floor: "There are tunnels under us. That was always the plan."', loss: 'Marsh was here first and swept the rooms clean. You take the way down into the tunnels all the same.', pen: 'Next chapter the rival crew starts one step up and plays three tiles before you.' },
    { side: 1, rounds: 5, title: 'The Barred Tunnels', goal: 'Clear all three tunnels and reach the temple.', intro: 'A bright feather lies at the mouth of the tunnel. Then your lamp finds the scratches, the bones and the tails. Many beasts came down here.',
      rules: ['The left column is three tunnels with 2, 2 and 3 guardians. A tunnel opens when the one below is empty.', 'At night you take a Dread card for each guardian where you stand.', 'An empty tunnel gives a meeting.', 'Temple tiles bar steps 3, 5 and 7. From the step below, buy the tile to open the way. It is worth 2.'],
      win: 'Mud to the knees, you see the sky again and an old harbour below. In the sand are footprints, and they are fresh.', loss: 'After two nights you stumble out of the wrong door. Nobody wants to see a guardian ever again.', pen: 'Next chapter your left shrine is blocked by a fear tile: -2 until you get rid of it.' },
    { side: 2, rounds: 5, title: 'The Drowning Stair', goal: 'Bring your magnifier and the professor to the temple.', intro: 'The stone door slides shut behind you and water runs over your boots. Above you someone taps on the wall: three short, three long, three short.',
      rules: ['Water rises after each round, to steps 1, 2, 4, 5 and 7. A magnifier or a professor under water loses the game.', 'After round 2 the sea takes all camps. Two hills open instead.', 'Reach step 4 to find the professor. From then on, a climb may move the professor instead of a marker.', 'You start with an idol and a helper, but without goods. Marsh does not climb: she takes the whole item stall.'],
      win: 'Soaked and laughing, you pull Professor Lund out at the top. A strange ship lies off the coast, and Marsh\'s crew rows towards it.', loss: 'Professor Lund breathes, but not everybody came up the stair. You light a fire and say their names.', pen: 'Next chapter you start with a Dread card in your hand.' },
    { side: 2, rounds: 5, title: 'The Convoy', goal: 'Hold the convoy back for five rounds.', intro: 'Doctor Harrow has fuel, trucks and forty men, and he wants the White Tree. You have a small crew that knows every path on this island.',
      rules: ['After each dig of the rival crew the convoy rolls one place on. At the end of its road you lose at once.', 'Take a card from the stall above the convoy\'s column: the convoy goes back a place.', 'With an explorer at its place, a guardian gift sends it back too.', 'The eight ruins hold meetings. The rival crew scores 3 for one.'],
      win: 'Forty men dig trucks out of the mud. But Harrow walks on alone, and his bag is full of idols.', loss: 'The trucks reach the White Tree before you. Now your people have to carry everything the long way round.', pen: 'Next chapter two Dread cards block places in the stall.' },
    { side: 2, rounds: 5, title: 'The White Tree', goal: 'Stop both rites with your idols.', intro: 'Harrow stands under the tree, and the guardians stand behind him like dogs. "He needs two rites in the caves below," whispers Marsh. She has left his side.',
      rules: ['Harrow comes down the climb. On step 3 he lays four fear tiles. Have an idol on a pedestal there before the fourth, or you lose.', 'Then he goes to step 5 and starts again. Have an idol there before his last move.', 'Until the first rite is over you cannot pass step 3. After it, his guardians bar the way: beat them all.', 'An idol on a fear tile costs 2 Dread cards. In rounds 2 and 3 guardians come to every known ruin. The temple has no tiles.'],
      win: 'Harrow lifts his last idol, and stops. Yours already stands there. "You are too late," says Marsh. Behind him, the guardians sit down.', loss: 'The rite is done. The guardians turn their heads, all at once, and look at you.', pen: '' }];
  // what a chapter's three tasks bring: a card on top of the deck, and a sign ('?' = free choice) or points
  function idolsAt(G, k) { var P = G.z.ped || {}; return Object.keys(P).filter(function (x) { return x[0] === k; }).reduce(function (n, x) { return n + P[x].filter(Boolean).length; }, 0); }
  var tun = function (G, S) { return S.tun.every(function (i) { return !left(G, S, i); }); }, left = function (G, S, i) { return (S.hid[i] || []).length + (S.more[i] || []).length + (G.sites[i].guard ? 1 : 0); };
  function mapped(G) { return [0, 1, 2, 3].map(function (c) { return [5, 9, 13].filter(function (b) { return !!G.sites[b + c].tile; }).length; }); }
  function wild(G) { return G.guards.length + (G.z.st.bars || []).length + G.sites.filter(function (x) { return x.guard; }).length; }
  var TASK = [null,
    [{ card: 'patched-plane', sign: '?', say: 'Use the wreck 4 times', n: function (G, S) { return 4 - S.crash.left; }, of: 4 }, { card: 'fizz', sign: '?', say: 'Spend 7 coins on items', n: function (G, S) { return S.spent; }, of: 7 }, { card: 'owl-figure', sign: 'f', say: 'Reach the temple and take a tile worth 6 or 11', n: function (G, S, p) { return +(p.temple.some(function (v) { return v >= 6; })); }, of: 1 }],
    [{ card: 'field-radio', sign: '?', say: 'Meet all 4 meetings of the climb', n: function (G) { return 4 - G.z.enc[2].length; }, of: 4 }, { card: 'red-saddle', sign: 'p', say: 'Have 3 guardians at once', n: function (G, S, p) { return p.guards.length; }, of: 3 }, { card: 'old-chart', sign: 'd', say: 'Have 2 idols', n: function (G, S, p) { return p.idols.length; }, of: 2 }],
    [{ card: 'shard-spear', sign: '?', say: 'Get rid of 6 Dread cards', n: function (G, S) { return S.brave; }, of: 6 }, { card: 'basket-cart', sign: 'p', say: 'Have 4 guardian gifts unused', n: function (G, S, p) { return p.guards.filter(function (x) { return !x.used; }).length; }, of: 4 }, { card: 'goggles', sign: 's', say: 'Have 5 artifacts in your play area', n: function (G, S, p) { return p.play.filter(function (id) { return V.CARDS[id].t === 'art'; }).length; }, of: 5 }],
    [{ card: 'rowboat', sign: '?', say: 'Meet all 4 meetings of the climb', n: function (G) { return 4 - G.z.enc[4].length; }, of: 4 }, { card: 'claw-gift', sign: 's', say: 'Have 4 guardians', n: function (G, S, p) { return p.guards.length; }, of: 4 }, { card: 'dusk-cloak', sign: 'd', say: 'Professor in the temple before round 5', n: function (G, S) { return +(S.fig.r === 8 && G.round < 5); }, of: 1 }],
    [{ card: 'gem-loupe', sign: '?', say: 'Take 6 stall cards that cost 3 or more', n: function (G, S) { return S.big; }, of: 6 }, { card: 'signal-gun', sign: '?', say: 'Send the convoy back with a guardian from 3 places', n: function (G, S) { return S.hit.length; }, of: 3 }, { card: 'king-rod', sign: 't', say: 'Magnifier and convoy both behind the water (step 5)', n: function (G, S, p) { return +(S.con === 4 && p.glass === 5); }, of: 1 }],
    [{ card: 'motorbike', vp: 3, say: 'Find all 3 places of one column', n: function (G) { return Math.max.apply(null, mapped(G)); }, of: 3 }, { card: 'wake-gong', vp: 4, say: 'Notebook on the same step as Harrow', n: function (G, S, p) { return +(p.note > 0 && p.note === S.vil.r); }, of: 1 }, { card: 'holy-branch', vp: 5, say: 'Beat every guardian', n: function (G) { return 9 - Math.min(9, wild(G)); }, of: 9 }]];
  var ROAD = [5, 6, 7, 8, null, 12, 11, 10, 9, 13, 14, 15, 16], TIDE = [0, 1, 2, 4, 5, 7], ENC6 = { h: 'e61', t: 'e62', m: 'e63', f: 'e64', p: 'e65', d: 'e66', s: 'e67', g: 'e68' }, SPOT6 = { g: 5, h: 6, d: 7, s: 8, m: 9, t: 10, f: 11, p: 12 };

  // ============================================================ the hooks of the engine
  function make(E) {
    var card = E.card, log = E.log, on = function (G) { return G.z && G.z.st || null; }, put = function (G, o) { E.setz(G, { st: Object.assign({}, G.z.st, o) }); return G.z.st; }, rec = function (G, k, i, v) { var q = Object.assign({}, G.z.st[k]); if (v === undefined) delete q[i]; else q[i] = v; var o = {}; o[k] = q; return put(G, o); };
    function pull(L, id) { var i = L.indexOf(id); if (i >= 0) L.splice(i, 1); return i >= 0; }
    // what newGame needs before it starts
    function options(o) { var C = CH[o.story.ch]; return Object.assign({}, o, { np: 1, solo: true, side: C.side, rounds: C.rounds, track: 'st' + o.story.ch, rivalLevel: 5, goals: 0, fierce: 0, x4: false, x5: false, red: false, first: 0, rivalName: o.story.ch < 5 ? 'Marsh' : 'Harrow', leaders: o.leaders || [V.LEADS5[2]], lead5: true, lead4: true }); }
    // the pieces a chapter mixes in: this box's guardians and idols, and the cards earned so far
    function mix(G, o) { var S = o.story; G.items = E.shuf(G, G.items.concat(S.items || [])); G.arts = E.shuf(G, G.arts.concat(S.arts || [])); G.guards = E.shuf(G, G.guards.concat(V.X5.GUARDS)); }
    function setup(G, o) {
      var S = o.story, ch = S.ch, p = G.p[0], hard = S.lvl === 'hard', easy = S.lvl === 'easy', pool = E.shuf(G, G.spare.concat([].concat.apply([], G.sites.map(function (x) { return [x.idol, x.idol2].filter(Boolean); })))), deck = function (k, n) { return E.shuf(G, V.X5.DECK[k].slice()).slice(0, n); }, z = {};
      G.sites.forEach(function (x) { x.idol = x.idol2 = null; if (x.lvl === 0) x.o2 = -1; }); p.res = { coin: 2, compass: 0, tablet: 0, arrow: 0, jewel: 0 };
      G.row.forEach(function (id) { if (id) (card(id).t === 'item' ? G.items : G.arts).push(id); }); E.shuf(G, G.items); E.shuf(G, G.arts); G.row = G.row.map(function () { return null; });
      var help = E.shuf(G, E.swapped(G, V.HELPERS, S.help || [])), h3 = Math.ceil(help.length / 3); G.helpers = [help.slice(0, h3), help.slice(h3, 2 * h3), help.slice(2 * h3)]; G.rescue = [];
      var st = { ch: ch, lvl: S.lvl || 'normal', pen: !!S.pen, alone: !!S.alone, sg: '', got: [], enc: {} }, bird = 'bone-heron', newcomer = function () { return E.shuf(G, V.X5.HELPERS.filter(function (id) { return (S.help || []).indexOf(id) < 0; })).slice(0, 1); }, tiles = function () { G.tiles = {}; G.tstack = []; G.seven = []; };
      var L1 = G.sites.slice(5, 13), L2 = G.sites.slice(13), idol = function (x, up, down) { if (up) x.idol = pool.pop(); if (down) x.idol2 = pool.pop(); }, beast = function (L) { var i = G.items.findIndex(function (id) { return L.indexOf(id) >= 0; }); if (i >= 0) p.deck.unshift(G.items.splice(i, 1)[0]); E.shuf(G, G.items); };
      if (ch === 1) {
        tiles(); var ci = G.sites.findIndex(function (x) { return x.lvl === 0 && V.SITE[x.tile].rew.compass; }), D1 = deck(1, 8); pull(G.s1, 'hollow-tree'); st.crash = { i: ci, id: G.sites[ci].tile, left: 4 }; G.sites[ci].tile = 'hollow-tree';
        [13, 14, 15, 16, 5, 8, 9, 12].forEach(function (i, k) { st.enc[i] = D1[k]; }); L2.forEach(function (x) { idol(x, 1); }); [6, 7, 10, 11].forEach(function (i) { idol(G.sites[i], 0, 1); });
        pull(G.guards, bird); st.bars = [{ id: bird, r: 6, n: 1, card: 'blue-diary', dbl: hard }]; st.fog = 2; st.clue = 0; st.spent = 0; if (easy) beast(['jeepkey', 'dinghy', 'sledge']); if (hard) p.res.coin--;
      }
      if (ch === 2) {
        var t = hard ? 'art' : 'item', src = hard ? G.arts : G.items, C3 = src.filter(function (id) { return card(id).cost === 3; }).slice(0, 12); st.card = {}; L1.concat(L2).forEach(function (x, k) { if (C3[k]) { pull(src, C3[k]); st.card[5 + k] = C3[k]; } }); L2.forEach(function (x) { idol(x, 1); });
        z.enc = { 2: deck(2, 4) }; G.rescue = newcomer(); if (easy) { pull(G.guards, bird); p.guards.push({ id: bird, used: false }); } if (hard) st.trail = {}; if (S.pen) { st.fog = 2; st.clue = 0; }
      }
      if (ch === 3) {
        ['snake-ford', 'echo-pit'].forEach(function (id) { pull(G.s1, id); }); pull(G.s2, 'thorn-palace'); st.tun = [5, 9, 13]; st.hid = {}; st.more = {}; var T = E.shuf(G, ['snake-ford', 'echo-pit']).concat('thorn-palace'), D3 = deck(3, 3);
        st.tun.forEach(function (i, k) { var x = G.sites[i]; x.tile = T[k]; if (k) x.shut = 1; st.hid[i] = G.guards.splice(-[2, 2, 3][k]); st.enc[i] = D3[k]; }); L1.concat(L2).forEach(function (x) { if (!x.tile) idol(x, 1, x.lvl === 2); });
        st.gate = { 3: 1, 5: 1, 7: 1 }; G.temple = G.temple.map(function (n, k) { return k > 2 ? n - 1 : k ? n : n - 1; }); G.rival.vp += 11; st.brave = 0; if (easy) { pull(G.arts, 'vine-crown'); st.side = 'vine-crown'; }
      }
      if (ch === 4) {
        tiles(); p.res.coin = 0; ['hollow-tree', 'broken-arch'].forEach(function (id, k) { pull(G.s1, id); var x = G.sites[10 + k]; x.tile = id; x.shut = 1; x.both = 1; }); st.hills = { 10: G.guards.pop(), 11: G.guards.pop() }; L1.concat(L2).forEach(function (x) { if (!x.tile) idol(x, 1, x.lvl === 2); });
        z.enc = { 4: deck(4, 4) }; p.note = hard ? 2 : 3; p.ns = 0; G.rescue = newcomer(); st.fig = { r: 4, n: 0, met: false }; st.tide = 0; for (var k = easy ? 2 : 1; k > 0; k--) p.idols.push({ id: pool.pop(), used: false }); G.q = { h: 'hire', seat: 0, ops: [], main: false, d: {} }; if (S.pen) { p.fearTiles++; p.block = true; }
      }
      if (ch === 5) { var D5 = deck(5, 8); L1.forEach(function (x, k) { st.enc[5 + k] = D5[k]; }); L2.forEach(function (x) { idol(x, 1, 1); }); st.con = 0; st.hit = []; st.big = 0; if (easy) p.res.coin *= 2; }
      if (ch === 6) {
        G.guards = G.guards.slice(-9); G.temple = G.temple.map(function () { return 0; }); st.vil = { r: 8, f: {}, esc: false }; st.bars = []; (S.full && S.full.length ? S.full : S.full ? [] : E.shuf(G, Object.keys(ENC6)).slice(0, 2)).forEach(function (k) { st.enc[SPOT6[k]] = ENC6[k]; });
        L1.forEach(function (x, k) { if (!st.enc[5 + k]) idol(x, 0, 1); }); L2.forEach(function (x) { idol(x, 1, 1); }); G.rival.row = V.bd(G).TOP; G.templeOrder = [-2]; G.rival.vp += 22; if (easy) beast(['theodolite', 'sextant', 'balloon']); if (hard) p.res.coin--;
      }
      G.spare = pool; (S.plot || []).forEach(function (id) { p.deck.push(id); }); z.st = st; E.setz(G, z); E.refillRow(G); if (ch === 6 && S.pen) G.items.push('block1', 'block2');
    }
    // after the first hand is drawn
    function begin(G) { var S = on(G), R = G.rival; if (S.pen && S.ch === 3) { E.rivalClimb(G, R, function (L) { return L[0]; }); for (var i = 0; i < 3; i++) E.rivalTurn(G); } if (S.pen && S.ch === 5 && G.dread > 0) { G.dread--; G.p[0].hand.push('dread'); } }
    // ---- the rival crew
    function tiles(G) {
      var S = on(G), L = V.RIVAL.map(function (c) { return c.id; }), last = null, sw = function (a, b) { L.splice(L.indexOf(a), 1); if (b) L.push(b); }; if (S.ch === 1) sw('rv-scout', 'rv-buyi2'); if (S.ch === 2) sw('rv-hunt', 'rv-study2'); if (S.ch === 4) sw('rv-hunt');
      if (S.ch === 5 && !(S.lvl === 'hard' && G.round > 1)) sw('rv-coin'); if (S.ch === 6) sw('rv-scout', S.vil.esc ? null : 'rv-study2'); if ((S.ch === 2 && G.round === 4) || (S.ch === 6 && G.round === 5)) { last = 'rv-study'; sw(last); } E.shuf(G, L); return last ? L.concat(last) : L;
    }
    function wary(G, x) { var S = on(G); if (!S || !S.tun) return false; var i = G.sites.indexOf(x); return S.tun.indexOf(i) >= 0 && left(G, S, i) > 0; }
    // the crew's climb tiles do something else in chapters 4 and 6. Returns what it did, or null for the usual climb
    function study(G, R, side) {
      var S = on(G); if (S.ch === 4) { var n = 0; G.row.forEach(function (id, r) { if (id && card(id).t === 'item') { R.vp += card(id).vp; G.row[r] = null; n++; } }); E.refillRow(G); return 'takes every item of the stall (' + n + ')'; }
      if (S.ch !== 6) return null; var v = S.vil, keys = v.esc ? ['5.0.0', '5.0.1', '5.1.0', '5.1.1'] : ['3.0.0', '3.0.1', '3.0.2', '3.0.3'];
      if (!v.esc && v.r > 3) { put(G, { vil: Object.assign({}, v, { r: v.r - 1 }) }); G.ev.push({ s: -2, k: 'villain', row: v.r - 1 }); return 'comes down to step ' + (v.r - 1); }
      var free = keys.filter(function (k) { return !v.f[k]; }), k = free.length ? side(free) : null, f = Object.assign({}, v.f); if (k) f[k] = 1; v = put(G, { vil: Object.assign({}, v, { f: f }) }).vil;
      if (!v.esc && free.length === 1) first(G, R); else if (v.esc && G.round >= G.rounds && !R.deck.length) { if (idolsAt(G, '5')) { put(G, { saved: true }); log(G, -1, 'Your idol already stands there. The second rite fails!', { k: 'villain', row: 5 }); } else fail(G, 'No idol of yours stood on step 5 at Harrow\'s last move.'); }
      return 'lays a fear tile for the ' + (v.esc ? 'second' : 'first') + ' rite (' + Object.keys(v.f).filter(function (k) { return (k[0] === '5') === v.esc; }).length + ' of 4)';
    }
    function first(G, R) {
      if (!idolsAt(G, '3')) return fail(G, 'The first rite is done, and no idol of yours stood on step 3.');
      var more = G.guards.length - G.p[0].guards.length, n = 0; while (n < more && G.arts.length) { R.vp += card(G.arts.pop()).vp; n++; } if (n) log(G, -2, 'Harrow has ' + more + ' guardians more than you and takes ' + n + ' artifacts.', { k: 'villain', row: 3 });
      var up = G.guards.splice(-3).map(function (id) { return { id: id, r: 3, calm: 1 }; }); put(G, { vil: Object.assign({}, on(G).vil, { r: 5, esc: true }), bars: up }); pull(R.deck, 'rv-study2'); log(G, -1, 'The first rite fails! Harrow runs to step 5 and leaves his guardians behind.', { k: 'villain', row: 5 });
    }
    function digDone(G) { var S = on(G); if (S.ch !== 5) return ''; put(G, { con: S.con + 1 }); G.ev.push({ s: -2, k: 'convoy', at: S.con + 1 }); if (S.con + 1 >= ROAD.length) { fail(G, 'The convoy reached the temple.'); } return '; the convoy rolls on'; }
    function back(G, s, i, why) { var S = on(G); if (!S.con) return; put(G, { con: S.con - 1, hit: why === 'gift' && S.hit.indexOf(S.con) < 0 ? S.hit.concat(S.con) : S.hit }); log(G, s, 'The convoy goes one place back.', { k: 'convoy', at: S.con - 1 }); }
    // the convoy's column in the stall. The published row runs the other way: its first place is our last
    function lane(G) { var S = on(G); return S && S.ch === 5 && S.con ? 5 - (S.con < 4 ? S.con : S.con === 4 ? 4 : S.con < 9 ? 8 - S.con : S.con - 9) : -1; }
    function found(G, x, i) { var S = on(G), R = G.rival; if (S.card && S.card[i]) { R.vp += card(S.card[i]).vp; rec(G, 'card', i); } if (S.enc[i]) { if (S.ch === 5) R.vp += 3; rec(G, 'enc', i); } }
    function leftStone(G, R) { var S = on(G); if (S.trail && R.row > 0 && Object.keys(S.trail).length < 7) rec(G, 'trail', R.row + '.' + R.rs, 1); }
    // ---- my side
    function limit(G, r) { var S = on(G); if (S.fog && r >= S.fog) return true; if (S.gate && S.gate[r]) return true; if (S.bars && S.bars.some(function (b) { return r > b.r; })) return true; return S.ch === 6 && !S.vil.esc && r > 3; }
    function barsAt(G, s) { var S = on(G), p = G.p[s]; if (!S || !S.bars) return []; return S.bars.map(function (b, j) { return j; }).filter(function (j) { var b = S.bars[j]; return (p.glass === b.r && (b.n == null || p.gs === b.n)) || (p.note === b.r && (b.n == null || p.ns === b.n)); }); }
    function guardAt(G, ref) { if (typeof ref !== 'string') return { id: G.sites[ref].guard }; var S = on(G); if (ref[0] === 'b') return S.bars[+ref.slice(1)]; var a = ref.slice(1).split('.'); return { id: S.more[a[0]][+a[1]] }; }
    function refs(G, s, eff) { var S = on(G), L = barsAt(G, s).filter(function (j) { return !(eff && S.bars[j].dbl); }).map(function (j) { return 'b' + j; }); if (S && S.more) for (var i in S.more) if (E.mine(G.sites[i], s)) S.more[i].forEach(function (id, j) { L.push('m' + i + '.' + j); }); return L; }
    function beaten(G, s, ref) {
      var S = on(G), p = G.p[s], a = guardAt(G, ref), where = '!'; p.guards.push({ id: a.id, used: false });
      if (ref[0] === 'b') { var j = +ref.slice(1), B = S.bars.filter(function (b, i) { return i !== j; }); if (S.ch === 6 && G.guards.length) B.push({ id: G.guards.pop(), r: 3, calm: 1 }); put(G, { bars: B }); if (a.card) { p.deck.unshift(a.card); where = '! Under it lies ' + card(a.card).name + ', now on top of the deck.'; } else if (!B.length) where = '! The way up is free.'; }
      else { var q = ref.slice(1).split('.'); rec(G, 'more', q[0], S.more[q[0]].filter(function (x, i) { return i !== +q[1]; })); }
      log(G, s, E.nm(G, s) + ' beats ' + V.GUARD[a.id].name + where + ' +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', guard: a.id, site: ref[0] === 'm' ? +ref.slice(1).split('.')[0] : undefined });
    }
    // after a guardian left a place: the next one of the tunnel steps up; an empty tunnel gives its meeting and opens the next
    function after(G) { var S = on(G), ops = []; if (!S.tun) return ops; S.tun.forEach(function (i, k) { var x = G.sites[i]; if (!x.guard && (S.more[i] || []).length) { x.guard = S.more[i][0]; S = rec(G, 'more', i, S.more[i].slice(1)); } if (!left(G, S, i) && S.enc[i]) ops.push({ st: 'enc', i: i }); }); open(G); return ops; }
    function open(G) { var S = on(G); if (S.tun) S.tun.forEach(function (i, k) { if (k) G.sites[i].shut = left(G, S, S.tun[k - 1]) || (k === 2 && S.lvl === 'hard' && (S.hid[i] || []).length && G.p[0].guards.length < 3) ? 1 : undefined; }); }
    function used(G, s, i) {   // an explorer or an effect uses a place
      var S = on(G); if (S.crash && S.crash.left && S.crash.i === i) { var c = Object.assign({}, S.crash, { left: S.crash.left - 1 }); put(G, { crash: c }); if (!c.left) { G.sites[i].tile = c.id; log(G, s, 'The plane is mended and gone. The old camp is back.', { k: 'peek', tile: c.id }); } }
      if (S.hid && S.hid[i] && S.hid[i].length) { var L = S.hid[i].slice(), p = G.p[s]; if (S.lvl === 'hard' && i === 13) { p.guards = p.guards.slice().sort(function (a, b) { return b.used - a.used; }); L = L.concat(p.guards.splice(0, 3).map(function (x) { return x.id; })); } rec(G, 'hid', i, []); rec(G, 'more', i, L.slice(1)); G.sites[i].guard = L[0]; log(G, s, L.map(function (id) { return V.GUARD[id].name; }).join(', ') + ' wake in the tunnel!', { k: 'guardian', site: i, guard: L[0] }); }
    }
    function moves(G, s, out) {
      var S = on(G), p = G.p[s]; if (S.fog && S.clue > 0 && E.payPlan(G, s, ['boot'])) out.push({ t: 'fog', free: true });
      if (S.gate) gates(G, s).forEach(function (k) { out.push({ t: 'gate', k: k }); });
      if (S.side && E.afford(p, S.side, card(S.side).cost - 2)) out.push({ t: 'buy', r: 'y0' });
      if (S.con && ROAD[S.con] != null && E.mine(G.sites[ROAD[S.con]], s)) p.guards.forEach(function (x, k) { if (!x.used) out.push({ t: 'boon', k: k, alt: 'con', free: true }); });
      if (S.ch === 2 && p.guards.length) { var w = p.guards.findIndex(function (x) { return x.used; }), gd = w >= 0 ? w : 0; ['g', 'n'].forEach(function (k) { E.steps(G, s, k).forEach(function (x) { out.push({ t: 'res', k: k, n: x.n, gd: gd }); }); }); }
      if (S.fig && S.fig.met) E.steps(G, s, 'f').forEach(function (x) { if (E.canStep(G, s, x)) out.push({ t: 'res', k: 'f', n: x.n }); });
    }
    function gates(G, s, off) { var S = on(G), p = G.p[s], T = V.bd(G).TEMPLE; if (!S.gate || !gateAt(G, s)) return []; return [3, 4, 5].filter(function (k) { return E.has(p, E.less(T[k].cost, off)); }); }
    function gateAt(G, s) { var S = on(G), p = G.p[s]; return [p.glass + 1, p.note + 1].filter(function (r) { return S.gate && S.gate[r]; })[0] || 0; }
    function openGate(G, s, k, off) { var r = gateAt(G, s), p = G.p[s]; E.pay(p, E.less(V.bd(G).TEMPLE[k].cost, off)); rec(G, 'gate', r); p.temple.push(2); log(G, s, E.nm(G, s) + ' takes the tile that barred step ' + r + '. +2 points.', { k: 'temple', vp: 2, row: r }); }
    function apply(G, s, m) {
      var S = on(G), p = G.p[s];
      if (m.t === 'fog') { E.spendTravel(G, s, E.payPlan(G, s, ['boot'])); var f = S.fog + 1, gone = f >= (S.ch === 1 ? 7 : 4); put(G, { fog: gone ? 0 : f, clue: S.clue - 1 }); log(G, s, gone ? 'The fog lifts. The way up is clear.' : E.nm(G, s) + ' pushes the fog up to step ' + f + '.', { k: 'fog', row: gone ? 0 : f }); return { ok: true }; }
      if (m.t === 'gate') { G.turns++; openGate(G, s, m.k); E.endTurn(G); return { ok: true }; }
      if (m.t === 'boon') { var gd = p.guards[m.k] = { id: p.guards[m.k].id, used: true }; log(G, s, V.GUARD[gd.id].name + ' frightens the drivers.', { k: 'boon' }); back(G, s, 0, 'gift'); return { ok: true }; }
      if (m.t === 'res') { G.turns++; var x = p.guards.splice(m.gd, 1)[0]; G.guards.unshift(x.id); log(G, s, V.GUARD[x.id].name + ' walks away and shows the path. -' + V.GUARD_VP + ' points.', { k: 'gone', guard: x.id }); E.step(G, s, m.k, m.n, [], true); return { ok: true }; }
    }
    // {st:'card'|'enc', i} and {st:'meet', e}: 1 = a question is open or the rest has run
    function run(G, s, o, rest, main, ask) {
      var S = on(G), p = G.p[s];
      if (o.st === 'card') { var id = S.card && S.card[o.i]; if (id) { rec(G, 'card', o.i); p.deck.unshift(id); log(G, s, E.nm(G, s) + ' picks up ' + card(id).name + ' (on top of the deck).', { k: 'buy', card: id }); } return 0; }
      var e = o.st === 'meet' ? o.e : S.enc[o.i]; if (!e) return 0; if (o.st === 'enc') { rec(G, 'enc', o.i); log(G, s, E.nm(G, s) + ' meets something: ' + V.ENC[e].name + '.', { k: 'enc', enc: e }); } var d = { e: e }; if (o.st === 'enc' && rest[0] && rest[0].dig != null) d.dig = 1; return ask('enc', d) ? 1 : 0;
    }
    function sign(G, k) { if (k && on(G)) put(G, { sg: on(G).sg + k }); }
    function stepped(G, s, k, r, n) { var S = on(G), ops = []; if (S.trail && S.trail[r + '.' + n]) ops.push({ fear: 1 }); if (S.fig && !S.fig.met && r >= 4) { put(G, { fig: Object.assign({}, S.fig, { met: true }) }); log(G, s, 'Professor Lund is alive! Now bring the professor up too.', { k: 'prof', row: 4 }); } return ops; }
    function moveFig(G, s, r, n) { put(G, { fig: { r: r, n: n, met: true } }); log(G, s, 'The professor climbs to ' + (r === V.bd(G).TOP ? 'the temple' : 'step ' + r) + '.', { k: 'prof', row: r }); }
    function bought(G, s, r, id, paid) { var S = on(G), c = card(id); if (S.spent != null && c.t === 'item') put(G, { spent: S.spent + paid }); if (S.ch === 5 && typeof r === 'number') { if (c.cost >= 3) put(G, { big: S.big + 1 }); if (lane(G) === r) back(G, s, 0, 'card'); } }
    function pedal(G, s, key, i) { var S = on(G); return S.ch === 6 && S.vil.f[key + '.' + i] ? [{ fear: 1 }, { fear: 1 }] : []; }
    function brave(G, n) { var S = on(G); if (S.brave != null) put(G, { brave: S.brave + n }); }
    // ---- the clock
    function night(G) {   // the explorers are home, the play area is not shuffled yet
      var S = on(G), p = G.p[0]; if (S.bars) S.bars.forEach(function (b, j) { if (b.calm || p.brave) return; [[p.glass, p.gs], [p.note, p.ns]].forEach(function (m) { if (m[0] === b.r && (b.n == null || m[1] === b.n)) { E.takeDread(G, 0, 'play'); log(G, 0, E.nm(G, 0) + ' stands before ' + V.GUARD[b.id].name + ' and takes Dread.', { k: 'fear' }); } }); });
      if (S.ch !== 4) return; var t = TIDE[G.round]; put(G, { tide: t }); log(G, -1, 'The water rises to step ' + t + '.', { k: 'tide', row: t });
      if (p.glass <= t) return fail(G, 'The water reached your magnifier.'); if (S.fig.r <= t) return fail(G, 'The water reached the professor.');
      for (var k = p.note; k < t; k++) E.takeDread(G, 0, 'play'); if (p.note < t) log(G, 0, 'Your notebook is under water: ' + (t - p.note) + ' Dread.', { k: 'fear' });
      if (G.round === 2) { G.sites.forEach(function (x, i) { if (x.lvl === 0) x.shut = 1; }); for (var h in S.hills) { G.sites[h].shut = undefined; G.sites[h].guard = S.hills[h]; } log(G, -1, 'The sea takes the camps. Two hills are open now, with a guardian each.', { k: 'flood' }); }
    }
    function dawn(G) { var S = on(G); if (S.ch === 6 && (G.round === 2 || G.round === 3) && !S.vil.esc) G.sites.forEach(function (x, i) { if (x.lvl && x.tile && !x.guard && G.guards.length) { x.guard = G.guards.pop(); log(G, -1, V.GUARD[x.guard].name + ' comes to ' + V.SITE[x.tile].name + '.', { k: 'guardian', site: i, guard: x.guard }); } }); }
    function tick(G) {
      var S = on(G); if (!S || G.phase !== 'play' || G.q) return; var p = G.p[0]; open(G);
      TASK[S.ch].forEach(function (a, i) { S = on(G); if (S.got.indexOf(i) >= 0 || a.n(G, S, p) < a.of) return; put(G, { got: S.got.concat(i) }); p.deck.unshift(a.card); log(G, 0, 'Task done: ' + a.say + '. ' + card(a.card).name + ' lies on top of your deck.', { k: 'task', card: a.card, i: i }); });
      if (S.ch === 2 && G.templeOrder[0] === -2) fail(G, 'The rival crew was in the temple first.');
    }
    function fail(G, why) { if (G.phase === 'over') return; put(G, { lost: why }); G.q = null; G.phase = 'over'; G.winner = -2; log(G, -1, why + ' The chapter is lost.', { k: 'over' }); }
    function goal(G) {
      var S = on(G), p = G.p[0], top = p.glass === V.bd(G).TOP; if (S.lost) return false; if (S.ch === 1) return !S.bars.length; if (S.ch === 2) return top && G.templeOrder[0] === 0; if (S.ch === 3) return top && tun(G, S); if (S.ch === 4) return top && S.fig.r === V.bd(G).TOP; if (S.ch === 5) return true; return !!S.saved && (S.lvl !== 'hard' || top);
    }
    function over(G) { var w = goal(G); if (!w && !on(G).lost) put(G, { lost: ({ 1: 'The Bone Heron still guards the climb.', 2: 'You did not reach the temple in time.', 3: 'The tunnels were not cleared, or the temple not reached.', 6: 'You did not reach the temple.' })[on(G).ch] || 'The goal was not reached.' }); G.winner = w ? 0 : -2; }
    function result(G) { var S = on(G), mine = E.score(G, 0).total, rival = E.rivalScore(G), T = TASK[S.ch], add = S.got.reduce(function (n, i) { return n + (T[i].vp || 0); }, 0), sg = S.sg + S.got.map(function (i) { return T[i].sign || ''; }).join(''); return { ch: S.ch, win: G.phase === 'over' && G.winner === 0, why: S.lost || '', mine: mine, rival: rival, add: add, vp: mine - rival + add, got: S.got.map(function (i) { return T[i].card; }), signs: sg }; }
    // the look-ahead must not know what lies face down: meetings on places, guardians in the tunnels and under the hills
    function blind(H) { var S = on(H), o = {}, D = Object.keys(S.enc); if (D.length && S.ch !== 6) { var all = E.shuf(H, D.map(function (k) { return S.enc[k]; })); o.enc = {}; D.forEach(function (k, i) { o.enc[k] = all[i]; }); }
      ['hid', 'hills'].forEach(function (n) { if (!S[n]) return; var q = {}; for (var k in S[n]) { if (Array.isArray(S[n][k])) q[k] = S[n][k].map(function (id) { H.guards.unshift(id); return H.guards.pop(); }); else { H.guards.unshift(S[n][k]); q[k] = H.guards.pop(); } } o[n] = q; }); put(H, o); }
    // for the computer player: what the chapter's own goals are worth to it now, on top of the points
    function worth(G, s) {
      var S = on(G), p = G.p[s], v = 0, rem = G.rounds - G.round + (p.passed ? 0 : 0.6), top = V.bd(G).TOP; if (S.lost) return -60; v += 2 * S.got.length + 0.3 * S.sg.length;
      var have = function (c, w) { var n = 0; for (var k in c) n += Math.min(p.res[k], c[k]) * w; return n; }, late = 1 + 0.25 * (G.round - 1);
      // the goods for the next step are worth more than the same goods without a use
      var near = function (k) { var b = 0; E.steps(G, s, k).forEach(function (x) { var need = 0, got = 0; for (var c in x.cost) { need += x.cost[c]; got += Math.min(x.cost[c], c === 'idol' ? p.idols.filter(function (d) { return !d.used; }).length : p.res[c] || 0); } b = Math.max(b, got / (need || 1)); }); return b; };
      if (S.ch !== 5) v += 4 * near('g') + (S.fig && S.fig.met ? 4 * near('f') : 0);
      if (S.fog != null) v += 6 * ((S.fog || 7) - 2) + 3.5 * S.clue; if (S.ch === 1) { v += (S.bars.length ? 0 : 40) + (4 - S.crash.left) * 0.6 + 0.12 * Math.min(7, S.spent); if (S.bars.length) { v += late * 2.6 * Math.min(p.glass, 6); if (p.glass === 6 || p.note === 6) v += ((p.glass === 6 && p.gs === 1) || (p.note === 6 && p.ns === 1) ? 12 : -4) + have({ tablet: 3 }, 1.5); } }
      if (S.ch === 2) v += 4 * p.glass + (p.glass === top ? 20 : 0) - (G.rival.row >= 6 && p.glass < top ? 4 : 0);
      if (S.ch === 3) { var n = S.tun.reduce(function (a, i) { return a + left(G, S, i); }, 0); S.tun.forEach(function (i) { var x = G.sites[i]; if (x.guard && E.mine(x, s)) { v += 1.5; } }); v += (n ? -9 * n : 20) + (left(G, S, 5) ? 0 : 6) + (left(G, S, 9) ? 0 : 6) + late * (5 * (3 - Object.keys(S.gate).length) + 3 * p.glass) + (p.glass === top ? 14 : 0); }
      if (S.ch === 4) { v += 4 * p.glass + 4.5 * S.fig.r + (S.fig.met ? 6 : 0) + (p.glass === top ? 6 : 0) + (S.fig.r === top ? 12 : 0); for (var r = G.round; r <= 5; r++) { var w = r === G.round ? 1 : r === G.round + 1 ? 0.35 : 0.15; v -= w * (18 * Math.max(0, TIDE[r] + 1 - p.glass) + 18 * Math.max(0, TIDE[r] + 1 - S.fig.r) + 0.8 * Math.max(0, TIDE[r] - p.note)); } }
      if (S.ch === 5) v -= 2 * S.con + 8 * Math.max(0, S.con + Math.min(10, 4 * rem) - 12);
      if (S.ch === 6) { var a3 = idolsAt(G, '3'), a5 = idolsAt(G, '5'), loose = p.idols.filter(function (d) { return !d.used; }).length; v += (a3 ? 34 : late * 5 * Math.min(p.glass, 3) + 8 * Math.min(1, loose)) + (a5 ? 34 : 6 * Math.min(1, loose) + (a3 ? late * 4 * Math.min(p.glass, 5) : 0)) - 4 * S.bars.length - (S.vil.esc ? 4 * G.guards.length : 1.5 * wild(G)); if (p.glass >= 3 && !a3) v -= 60; if (p.glass >= 5 && !a5) v -= 60; }
      return v;
    }
    return { on: on, put: put, options: options, mix: mix, setup: setup, begin: begin, tiles: tiles, wary: wary, study: study, digDone: digDone, found: found, leftStone: leftStone, lane: lane, limit: limit, barsAt: barsAt, guardAt: guardAt, refs: refs, beaten: beaten, after: after, used: used, moves: moves, gates: gates, gateAt: gateAt, openGate: openGate, apply: apply, run: run, sign: sign, stepped: stepped, moveFig: moveFig, bought: bought, pedal: pedal, brave: brave, night: night, dawn: dawn, tick: tick, over: over, goal: goal, result: result, worth: worth, blind: blind, left: left };
  }

  // ============================================================ the campaign: what is kept between the chapters
  function fresh(lead) { return { v: 1, ch: 1, lead: lead || 'panner', marks: {}, got: [], plot: [], help: [], pen: false, scores: [], ask: [], end: null }; }
  function options(C, lvl) { var L = C.got.filter(function (id) { return C.plot.indexOf(id) < 0; }), of = function (t) { return L.filter(function (id) { return V.CARDS[id].t === t; }); }; return { leaders: [C.lead], story: { ch: C.ch, lvl: lvl || 'normal', pen: C.pen, items: of('item'), arts: of('art'), help: C.help.slice(), plot: C.plot.slice(), full: C.ch === 6 ? full(C.marks) : undefined } }; }
  // one chapter alone, outside the story
  function alone(ch, lvl, lead) { return { leaders: [lead || 'panner'], story: { ch: ch, lvl: lvl || 'normal', alone: true } }; }
  // the end of a chapter is written down: a win, or a loss that is accepted. Signs with one possible place are marked at once, the others wait in ask
  function close(C, r, G) {
    var N = JSON.parse(JSON.stringify(C)); N.scores.push({ ch: r.ch, win: r.win, vp: r.win ? r.vp : -10 }); N.pen = !r.win; N.got = N.got.concat(r.got.filter(function (id) { return N.got.indexOf(id) < 0; })); N.plot = []; if (r.ch === 1 && r.win) N.got.push('blue-diary'); if (r.ch === 5 && r.win) { /* no card */ }
    if (G) V.X5.HELPERS.forEach(function (id) { if (N.help.indexOf(id) < 0 && (r.ch === 2 || r.ch === 4) && (G.rescue.indexOf(id) >= 0 || G.p[0].helpers.concat([].concat.apply([], G.helpers).map(function (h) { return { id: h }; })).some(function (h) { return h.id === id; }))) N.help.push(id); });
    N.ask = r.signs.split(''); settle(N); N.ch = r.ch + 1; if (r.ch === 6) finish(N, r.win); return N;
  }
  function places(C, k) { var M = C.marks; if (k !== '?') { var L = spots(M, k); if (L.length || next(M, k)) return L; } return [].concat.apply([], Object.keys(SIGN).map(function (s) { var n = next(M, s); return n ? [n] : []; })); }
  function settle(C) { for (var go = true; go;) { go = false; for (var i = 0; i < C.ask.length; i++) { var L = places(C, C.ask[i]); if (L.length < 2) { var k = C.ask.splice(i, 1)[0]; if (L.length) mark(C, L[0]); go = true; break; } } } }
  function mark(C, at) { [at, TWIN[at]].forEach(function (a) { if (!a || C.marks[a]) return; C.marks[a] = 1; if (CARD[a] && C.got.indexOf(CARD[a]) < 0) { C.got.push(CARD[a]); C.plot.push(CARD[a]); } }); }
  // the answer to the first open sign
  function choose(C, at) { var N = JSON.parse(JSON.stringify(C)); if (!N.ask.length || places(N, N.ask[0]).indexOf(at) < 0) return C; N.ask.shift(); mark(N, at); settle(N); if (N.end) finish(N, N.end.win); return N; }
  var WAYS = { lead: { h: 1, m: 2 }, beast: { f: 1, p: 1, t: 1 }, wise: { g: 1, s: 1, d: 1 } };
  function way(M) { var best = null, bv = -1; Object.keys(WAYS).forEach(function (w) { var n = 0; for (var k in WAYS[w]) n += WAYS[w][k] * count(M, k); if (n > bv) { bv = n; best = w; } }); return best; }
  function finish(C, win) { var t = C.scores.reduce(function (n, s) { return n + s.vp; }, 0); C.end = { win: win, total: t, way: way(C.marks), band: t <= 19 ? 0 : t < 60 ? 1 : t < 100 ? 2 : 3 }; }
  // twelve endings, three ways by four bands, and one for a lost last chapter
  var END = {
    lead: ['The crew goes home on a slow boat. Nobody writes about it, but at every harbour one of them raises a cup to you.', 'Marsh signs on with you for the next trip. "You ask people," she says. "That is rarer than gold."', 'Two crews share one camp and one map. The island opens a second time, and this time nobody is left behind.', 'They want to name the harbour after you. You name it after everyone who carried a rope, all forty names on one board.'],
    beast: ['The guardians let you go. That is all, and it is a great deal.', 'The hatched beast swims after your boat until the reef. Every spring a fresh feather lies on your window.', 'The heron carries your letters over the water. No poacher has found the way in since.', 'You stay. When ships come near, two hundred eyes open on the shore, and the ships turn round.'],
    wise: ['You bring home a blue diary and more questions than before. The professor calls that a good year.', 'Your drawings of the climb hang in three museums, and in each one a sign says who found the way.', 'With Professor Lund you read the first full sentence of the old tablets: "Come in, wipe your feet."', 'You read the whole wall under the White Tree. It is not a curse at all. It is a list of who looked after the garden, with one free line.'],
    lost: 'The guardians obey Harrow now. You get everyone to the boat before dawn. "He has the tree," says the professor, "but he cannot read it. We will be back."' };
  function ending(C) { return C.end ? (C.end.win ? END[C.end.way][C.end.band] : END.lost) : ''; }
  // the short text when a plot point is reached
  var TALE = { 'odd-egg': 'A warm egg lies in the ash of a camp fire. It knocks back when you tap.', 'flint-feather': 'The beasts leave you a feather of stone. It writes like a pen.', 'leaf-parcel': 'The islanders send you off with lunch in a leaf.', 'small-beast': 'The egg has hatched. Something small now sits on your boot and does not want to leave.', 'first-tale': 'Carved on a wall: how the first guardians learnt to share their food.', 'mad-needle': 'Near the black stones your compass spins. It always finds a place, never the one you meant.', 'pail': 'A tin pail, washed clean by the tide. It holds water, and that is enough.', 'round-calendar': 'A stone wheel counts the days on this island. It has one day more than yours.', 'calm-drops': 'Mint, honey and something blue. The whole crew sleeps well.', 'lodestone': 'A piece of the black stone pulls coins and arrowheads out of the sand.', 'jinx-coin': 'You find a coin with your own face on it. Better not to think about it.', 'night-head': 'A stone head hums at night. If you listen, you know what comes next.', 'cave-lamp': 'A miner left a helmet with a good lamp, and a note: "I went up. You should too."', 'cane': 'The oldest member of the crew carves you a walking cane. "For the long way," is all you hear.' };
  V.SAGA = { CH: CH, TASK: TASK, SIGN: SIGN, LEN: LEN, CARD: CARD, TWIN: TWIN, ROAD: ROAD, TIDE: TIDE, TALE: TALE, END: END, ENC6: ENC6, SPOT6: SPOT6, WAYS: WAYS, make: make, fresh: fresh, options: options, alone: alone, close: close, choose: choose, places: places, spots: spots, next: next, full: full, count: count, way: way, ending: ending };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

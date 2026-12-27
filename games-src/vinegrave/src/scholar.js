/* Box x1, "The lost scholar": the free story of four chapters for one player, with the pieces of the base box only. Rules read from the public rule sheet (23 Dec 2026); names and words are ours; the story cards do what the printed ones do (content/x1.json). See STORY1-RULES.md.
   Chapters 11 to 14 of V.SAGA: newGame({story: {ch, n, add, item, art, help}}), n = 0 to 10 how strong the crew is. State in G.z.st like the second story (tale.js), only ever replaced.
   make() wraps the hooks of tale.js: a chapter above 10 uses the new ones, or the old one where it already fits. fresh1 / options1 / alone1 / close1 / choose1 = the story between the chapters. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./coop.js') : root.VD, S5 = V.SAGA, g = V.kit.g, make0 = S5.make, HERON = 'bone-heron';
  var COINS = [4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1], SIXES = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5], WATER = [0, 1, 2, 5, 7, 7], TOOLS = ['rope', 'hatchet', 'canteen', 'lantern', 'ropebridge', 'sling'], HOARD = { 3: 'world-seed', 4: 'vine-crown', 5: 'rain-drum' };
  // the story cards: every effect and number as on the printed cards (content/x1.json, key), names and words ours. {st: ...} = an effect only the story has (N.run), say = its words
  var op = function (st, say, more) { return Object.assign({ st: st, say: say }, more || {}); }, fear = { fear: 1 }, x1 = { x: 1 }, gr = { gr: 1 }, UPG = V.UPG;
  var P = function (coin, compass, tablet, arrow, jewel) { return { p: g(coin, compass, tablet, arrow, jewel).g }; }, pt = function (t) { return { pt: [t] }; }, drop = function () { var L = [].slice.call(arguments); return op('discard', 'discard a card that is no Dread' + (L.length ? ', then ' + V.opText(L) : ''), { then: L }); };
  var two = function (n, name, say, a, b) { return { key: 's1_c1_' + n, name: name, say: say, a: a, b: b }; }, one = function (ch, n, name, say, ops) { return { key: 's1_c' + ch + '_' + n, name: name, say: say, alt: ops }; };
  var CARDS = {
    11: [
      two('01', 'The Barter Raft', 'Traders paddle up with a raft full of crates.', [op('trade', 'swap an item of your hand for one of the stall, worth up to 2 coins more')], [fear, g(0, 0, 0, 0, 1)]),
      two('02', 'Flattened Tents', 'Something heavy walked through this camp.', [g(1, 0, 1)], [op('cheap', 'mark a guardian on the island: beating it costs 1 compass only')]),
      two('03', 'Cold Feet', 'One of your people wants to turn back.', [{ sw: 1 }], [g(0, 0, 0, 1)]),
      two('04', 'Something Shines', 'A flash at the bottom of the brook.', [g(3)], [g(0, 0, 1), UPG]),
      two('05', 'A Gift Left Behind', 'A little carved figure stands on a flat stone.', [UPG, UPG], [g(1, 1)]),
      two('06', 'The Frog Marker', 'A stone frog points two ways.', [g(0, 1, 1)], [x1, g(0, 1)]),
      two('07', 'A Hole in the Floor', 'Steps lead down, and a draught comes up.', [fear, g(0, 1, 0, 1)], [op('here', 'move the explorer who found this ruin to a camp and use it')]),
      two('08', 'Quiet Water', 'The pool does not move at all.', [{ d: 1 }, g(1)], [g(0, 0, 2)]),
      two('09', 'A Face from Home', 'Somebody you once travelled with waves from the trees.', [op('loan', 'borrow one explorer from the crew for one use')], [x1, g(0, 0, 1)]),
      two('10', 'The Animal That Stays', 'A large beast lies in the path and yawns.', [{ use: 'g' }], [g(1), gr])],
    12: {
      2: [one(2, '01', 'Hot Words', 'A quarrel by the fire clears the air.', [x1]), one(2, '02', 'Follow the Shell', 'A turtle knows the dry way.', [{ d: 1 }, g(1)]), one(2, '03', 'The Calling Rock', 'A rock hums when you come near.', [fear, op('idol', 'gain 1 idol')]), one(2, '04', 'The Heap', 'Somebody buried more than rubbish here.', [{ b: 'a', o: 2 }])],
      6: [one(2, '05', 'White Haze', 'A haze fills the cave.', [P(2)]), one(2, '06', 'Sour Faces', 'Nobody speaks on the march.', [{ tire: 1 }]), one(2, '07', 'Long Way Round', 'The path does not feel right.', [{ gx: 1 }]), one(2, '08', 'Watched', 'Something follows in the leaves.', [drop()])],
      8: [one(2, '09', 'A Day of Drawing', 'You sit and copy the walls.', [P(0, 1), g(0, 0, 2)]), one(2, '10', 'The Stuck Door', 'Somebody has to run back for help.', [drop({ bk: 1 })]), one(2, '11', 'The Little Passage', 'A crawl space beside the gate.', [P(1, 1), g(0, 0, 0, 0, 1)]), one(2, '12', 'An Old Acquaintance', 'A shape you know stands by the pillar.', [gr])] },
    13: [
      one(3, '01', 'A Nook', 'A stone slides aside.', [g(1), { d: 1 }]), one(3, '02', 'Water from Above', 'Cold drops and strange scratches.', [fear, { d: 1 }, g(0, 0, 2)]), one(3, '03', 'What the Beast Left', 'You search the empty nest.', [fear, g(1, 0, 0, 1)]), one(3, '04', 'A Snake Somewhere', 'You stand very still.', [x1, g(0, 0, 1)]),
      one(3, '05', 'The Singing Surveyor', 'Somebody sketches by candle light and hums.', [g(0, 1), op('tag', 'mark one helper: once, at any time, you may make that helper ready again')]), one(3, '06', 'Lines on the Wall', 'A rhyme tells where to look twice.', [op('twice', 'mark a camp or ruin: your next visit there counts twice')]), one(3, '07', 'The Old Bones', 'A chamber nobody has opened.', [fear, g(0, 0, 0, 1), UPG]), one(3, '08', 'A Soft Growl', 'This beast only wants company.', [x1, g(2)])],
    14: {
      2: [one(4, '01', 'The Brook Climbs', 'Time to pack and hurry.', [{ d: 1 }, g(0, 1)]), one(4, '02', 'The Last Dry Room', 'One camp can still be reached.', [{ act: 1, l: 0 }]), one(4, '03', 'Marks Overhead', 'The ceiling is a lesson.', [g(0, 1), UPG]), one(4, '04', 'Something in the Pack', 'What is this at the very bottom?', [op('one', 'turn up items until one costs 1 coin and take it into your hand')])],
      6: [one(4, '05', 'Fin or Feather', 'Two carvings, one lever.', [P(0, 1)]), one(4, '06', 'Niche Figures', 'The statues look hungry.', [P(0, 0, 1)]), one(4, '07', 'The Greedy Question', 'Pay well and the wall pays back.', [P(0, 0, 0, 0, 1), g(0, 0, 0, 1)]), one(4, '08', 'A Doubtful Channel', 'Only a boat would get through.', [pt('ship')])],
      8: [one(4, '09', 'Into the Light', 'A friend shows you how it is done.', [op('own', 'use the silver skill of one of your helpers')]), one(4, '10', 'You Trip', 'Your foot finds what your eyes missed.', [pt('boot'), g(0, 0, 0, 1)]), one(4, '11', 'Letters over the Door', 'The words ask for wings.', [pt('plane'), { off: 1 }]), one(4, '12', 'A Bet on a Watch', 'One coin says you are too tired.', [P(1), { rf: 1 }])] }
  };
  // the cards that only tell something (no choice, no gain)
  var SPECIAL = { s1_c1_11: { name: 'The Bird with a Book', say: 'The Bone Heron gives way to 3 tablets only. Then it is yours, and the journal comes into your hand.' }, s1_c2_13: { name: 'One of Their Own', say: 'One of Lund\'s people joins you, tired. The deep ruins are open to you now.' }, s1_c3_09: { name: 'Sun on Your Face', say: 'The tunnel ends in daylight.' }, s1_c4_13: { name: 'The Other Friend', say: 'Lund\'s friend is alive!' }, s1_c4_14: { name: 'The Keepers Wake', say: 'Three treasures lie in the temple, and their keepers stir.' } };
  var CH = {
    11: { side: 1, title: 'The Heron\'s Diary', goal: 'Reach the Bone Heron with your magnifier and beat it.', intro: 'Professor Lund sailed here a year ago and never came back. Behind the beach lies his plane. A huge stone heron flies off with a book in its beak.',
      rules: ['Each ruin near the shore holds a story marker. Find the ruin: pick 1 of 2 places, read a story card, then put the marker beside a step of the climb.', 'Your markers may only enter steps that have a story marker. Step 6 has one from the start, the temple needs one too.', 'The Bone Heron sits on the right stone of step 6. Beat it there with 3 tablets, no other way. Nobody passes before.', 'The deep ruins stay closed and there are no idols.', 'Pay 5 coins at any time for the plane at the wreck: it comes into your hand and the camp is free again.'],
      win: 'The heron looks at the three tablets for a long time. Then it steps aside. The book is Lund\'s diary: "We follow the small camps on the far shore."', loss: 'The heron still sits on its book. Tomorrow you try again.' },
    12: { side: 2, title: 'The Survivor', goal: 'Be in the temple before the crew, take its last 11 tile, own 2 idols.', intro: 'Lund\'s people left good tools behind, camp after camp. Nobody does that without a reason. Colette Marsh, once your best student, walks the same trail.',
      rules: ['Each ruin near the shore shows an item. Whoever finds the place takes it. Yours goes under your deck.', 'The deep ruins open for you when your magnifier reaches step 4.', 'As a main action a guardian you beat may leave the game: one step of the climb is free, for either marker.', 'A story card waits on steps 2 and 6 and in the temple. The one in the temple may replace your arrival tile.', 'Marsh already holds one tile worth 11. Only one is left.'],
      win: 'You found one of Lund\'s people alive, and you stand in the temple first. On the floor somebody has opened a door. It leads down.', loss: 'The temple was not yours today. The trail is still there.' },
    13: { side: 1, title: 'The Tunnel of Terror', goal: 'Clear all three tunnels and take a temple tile worth 11.', intro: 'Tunnels run under the island in every direction. Your tracker does not want to go in. "Beasts," she says. "Not one. Many."',
      rules: ['The left column is one long tunnel: three places with 1, 2 and 3 sleeping guardians. Each place opens when the one below is empty.', 'Your first dig wakes everybody there. Beat them one by one, in any order.', 'At night you take a Dread card for each guardian where you stand.', 'The 6 tunnel guardians are worth no points, but their gifts work.', 'An empty place brings a story card. You start with one more helper.'],
      win: SPECIAL.s1_c3_09.name + '. Light at last. In a hall of old writing sits Professor Lund, thin, hurt and happy. "One of my friends is still in the water temple," he says.', loss: 'You come out where you went in. The tunnel can wait one more day.' },
    14: { side: 2, title: 'The Temple of Tides', goal: 'Reach step 4 and the temple ahead of the water, and take its three artifacts.', intro: 'The water temple is dry for a few hours only. Lund gives you his notes, an idol and an artifact. "Do not stop on the stairs," he says.',
      rules: ['Water rises after each round, to steps 1, 2, 5 and 7. A magnifier under water loses at once. The notebook takes a Dread card for each step it needs to get above the water. The temple stays dry.', 'After round 1 the sea takes three camps, after round 2 all of them. The wreck then serves as a camp.', 'In the temple three artifacts lie under small tiles worth 2. Take the last tile of a pile and its artifact is used at once. Then every temple tile can be bought.', 'Give back a tile worth 2 for 1 compass, as a free action.', 'Your notebook starts on step 3 and may enter the temple. When you find a place, pick 1 of 2.'],
      win: 'With crown, drum and seed you walk out, and the guardians sit down in the grass. Lund\'s friend is with you. Marsh too: she has some explaining to do.', loss: 'The water was faster. Lund only nods: "It took me four tries."' }
  };
  var SAY = V.T5; V.T5 = function (o) { return o.say || (SAY && SAY(o)); };
  // ---- the tasks: they need not be done to win, they bring points and a better present for the next chapter
  var all = function (p) { return p.deck.concat(p.hand, p.play); }, dreads = function (p) { return all(p).filter(function (id) { return id === 'dread'; }).length; }, six = function (p) { return p.temple.filter(function (v) { return v === 6; }).length; };
  var TASK = {
    11: [{ vp: 4, say: 'Notebook on step 6', n: function (G, S, p) { return +(p.note >= 6); } }, { vp: 3, say: 'The same, and Dusty Journal still yours', n: function (G, S, p) { return +(p.note >= 6 && all(p).indexOf('journal') >= 0); } }, { vp: 5, say: 'Magnifier in the temple', n: function (G, S, p) { return +(p.glass === 8); } }],
    12: [{ vp: 4, say: 'Two unused idols at the end', n: function (G, S, p) { return p.idols.filter(function (d) { return !d.used; }).length; }, of: 2 }, { vp: 3, say: 'No Dread card at the end', n: function (G, S, p) { return +!dreads(p); } }],
    13: [{ vp: 2, say: 'A temple tile worth 6', n: function (G, S, p) { return six(p); } }, { vp: 5, say: 'A second tile worth 6', n: function (G, S, p) { return six(p); }, of: 2 }, { vp: 4, say: 'At most one Dread card at the end', n: function (G, S, p) { return +(dreads(p) < 2); } }],
    14: [{ vp: 3, say: 'Notebook in the temple', n: function (G, S, p) { return +(p.note === 8); } }, { vp: 4, say: 'Beat 4 guardians', n: function (G, S, p) { return p.guards.length; }, of: 4 }, { vp: 3, say: 'At most three Dread cards at the end', n: function (G, S, p) { return +(dreads(p) < 4); } }]
  };
  for (var k in CH) { CH[k].rounds = 5; CH[k].k1 = 1; S5.CH[k] = CH[k]; TASK[k].forEach(function (t) { t.of = t.of || 1; }); S5.TASK[k] = TASK[k]; }
  var done = function (G) { var S = G.z.st, p = G.p[0]; return TASK[S.ch].map(function (t, i) { return i; }).filter(function (i) { return TASK[S.ch][i].n(G, S, p) >= TASK[S.ch][i].of; }); };

  // ============================================================ the hooks of the engine
  S5.make = function (E) {
    var B = make0(E), card = E.card, log = E.log, nm = E.nm, on = B.on, put = B.put, N = {}, ours = function (G) { var S = on(G); return !!S && S.ch > 10; };
    var rec = function (G, k, i, v) { var q = Object.assign({}, on(G)[k]), o = {}; if (v === undefined) delete q[i]; else q[i] = v; o[k] = q; return put(G, o); };
    var pull = function (L, id) { var i = L.indexOf(id); if (i >= 0) L.splice(i, 1); return i >= 0; }, away = function (G, id) { if (!pull(G.items, id) && !pull(G.arts, id)) { var r = G.row.indexOf(id); if (r >= 0) G.row[r] = null; } };
    var left = function (G, S, i) { return B.left(G, S, i); }, tun = function (G, S) { return S.tun.reduce(function (n, i) { return n + left(G, S, i); }, 0); }, TOP = function (G) { return V.bd(G).TOP; };
    // a random idol for the crew: a new face 3 points, one it has already 2
    function crewIdol(G) { var S = on(G), R = G.rival, L = S.pool.slice(), id = L.pop(); if (!id) return 0; put(G, { pool: L }); var f = V.opText(V.IDOL[id].gift), dup = R.idols.indexOf(f) >= 0; R.vp += dup ? 2 : 3; if (!dup) R.idols.push(f); return dup ? 2 : 3; }
    N.options = function (o) { var n = Math.max(0, Math.min(10, o.story.n || 0)); return Object.assign({}, o, { np: 1, solo: true, side: CH[o.story.ch].side, rounds: 5, track: 0, rivalLevel: Math.min(5, n), fierce: Math.max(0, n - 5), goals: 0, first: 0, rivalName: 'Marsh', leaders: null, x4: false, x5: false, x7: false, lead5: false, lead4: false, red: false }); };
    N.mix = function () { };
    N.starts = function () { return true; };   // the crew starts every round and takes a helper on step 4, as in a normal game
    N.setup = function (G, o) {
      var S = o.story, ch = S.ch, p = G.p[0], L1 = G.sites.slice(5, 13), L2 = G.sites.slice(13), n = Math.max(0, Math.min(10, S.n || 0)), st = { ch: ch, n: n, alone: !!S.alone, enc: {}, got: [], sg: '', took: [] }, free = function (L) { var out = []; L.forEach(function (x) { if (x.idol) out.push(x.idol); if (x.idol2) out.push(x.idol2); x.idol = x.idol2 = null; }); return out; };
      p.res = { coin: COINS[n] + (S.add || 0), compass: 1, tablet: 0, arrow: 0, jewel: 0 }; var under = function (id) { if (!id) return; away(G, id); p.deck.push(id); };
      if (ch === 11) {
        ['twin-idols', 'brush', 'seaplane', 'journal'].forEach(function (id) { away(G, id); }); st.pool = E.shuf(G, free(G.sites)); L2.forEach(function (x) { x.shut = 1; }); st.box = {}; L1.forEach(function (x, i) { st.box[5 + i] = 1; });
        var ci = G.sites.findIndex(function (x) { return x.lvl === 0 && V.SITE[x.tile].rew.compass; }); st.wreck = { i: ci, id: G.sites[ci].tile }; pull(G.s1, 'hollow-tree'); G.sites[ci].tile = 'hollow-tree';
        pull(G.guards, HERON); st.bars = [{ id: HERON, r: 6, n: 1, calm: 1 }]; st.rows = { 6: 1 }; delete G.tiles['6.1']; st.deck = E.shuf(G, CARDS[11].map(function (x, i) { return i; }));
      }
      if (ch === 12) {
        under(S.item || 'journal'); var three = E.shuf(G, G.items.filter(function (id) { return card(id).cost === 3; })).slice(0, 8); st.card = {}; three.forEach(function (id, i) { pull(G.items, id); st.card[5 + i] = id; }); st.pool = E.shuf(G, free(L1)); L2.forEach(function (x) { x.shut = 1; }); G.temple[0] = 1; G.rival.vp += 11; st.camp = G.rescue.slice();
      }
      if (ch === 13) {
        away(G, 'vine-crown'); under(S.item || E.shuf(G, TOOLS.slice())[0]); ['snake-ford', 'echo-pit'].forEach(function (id) { pull(G.s1, id); }); pull(G.s2, 'thorn-palace'); st.tun = [5, 9, 13]; st.hid = {}; st.more = {}; st.box = { 5: 1, 9: 1, 13: 1 }; st.deck = E.shuf(G, CARDS[13].map(function (x, i) { return i; })).slice(0, 3);
        st.tun.forEach(function (i, k) { var x = G.sites[i]; free([x]); x.tile = ['snake-ford', 'echo-pit', 'thorn-palace'][k]; if (k) x.shut = 1; st.hid[i] = G.guards.splice(-(k + 1)); });
      }
      if (ch === 14) {
        ['star-chart', 'world-seed', 'vine-crown', 'rain-drum'].forEach(function (id) { away(G, id); }); under(S.art || 'twin-idols'); p.note = 3; p.ns = 0; G.temple = [0, 0, 0, 2, 3, 2]; st.hoard = Object.assign({}, HOARD); st.tide = 0; G.rival.vp += 6 * SIXES[n];
        var bi = G.sites.findIndex(function (x) { return x.lvl === 1 && x.cost.join() === 'boot,boot'; }), w = G.sites[bi]; st.pool = free([w]); pull(G.s1, 'hollow-tree'); w.tile = 'hollow-tree'; w.shut = 1; w.both = 1; st.hull = bi; p.idols.push({ id: st.pool.pop(), used: false });
      }
      if (ch === 12 || ch === 14) { st.deck = {}; [2, 6, 8].forEach(function (r) { st.deck[r] = Math.floor(E.rng(G) * 4); }); }
      if (ch > 12) { var help = S.help, H = G.helpers; if (help) H.forEach(function (L) { pull(L, help); }), pull(G.rescue, help); else { var full = H.filter(function (L) { return L.length; }); help = full[Math.floor(E.rng(G) * full.length)].pop(); } p.helpers.push({ id: help, gold: false, used: false }); E.setz(p, { more: 1 }); }   // the first helper needs no place
      E.setz(G, { st: st }); E.refillRow(G);
    };
    N.begin = function (G) { E.rivalTurn(G); };
    N.tiles = function (G) { var L = V.RIVAL.map(function (x) { return x.id; }); if (on(G).ch === 11) pull(L, 'rv-compass'); return E.shuf(G, L); };
    // ---- the crew
    N.scout = function (G, R, lv) {   // what its Discover tile does: a sentence, or the level of the place it looks for
      var S = on(G); if (S.ch === 11) { var v = [crewIdol(G)]; if (lv === 2) v.push(crewIdol(G)); return 'finds ' + (v.length > 1 ? 'two idols' : 'an idol') + ' (+' + v.reduce(function (a, b) { return a + b; }, 0) + ')'; }
      return S.ch === 13 && lv === 2 && !G.sites.some(function (x) { return x.lvl === 2 && !x.tile; }) ? 1 : lv;
    };
    N.found = function (G, x, i) { var S = on(G); if (S.card && S.card[i]) { var id = S.card[i]; G.rival.vp += card(id).vp; rec(G, 'card', i); N.crewTook(G, id); crewIdol(G); } if (S.ch === 12) x.shut = undefined; };
    N.crewTook = function (G, id) { put(G, { took: on(G).took.concat(id) }); };
    N.idle = function (G) { if (on(G).ch !== 14) return ''; G.rival.vp++; return ' (+1)'; };   // nowhere to go: a coin, worth 1 at the end
    N.six = function (G) { return on(G).ch === 14; };   // its temple tiles come from the box
    // ---- my side
    N.limit = function (G, r) { var S = on(G); return S.ch === 11 && (!S.rows[r] || (S.bars.length > 0 && r > 6)); };
    N.two = function (G) { var c1 = on(G).ch; return c1 === 11 || c1 === 14; };
    N.refs = function (G, s, eff) { return on(G).ch !== 11 ? B.refs(G, s, eff) : !eff && on(G).bars.length && G.p[s].glass === 6 && G.p[s].gs === 1 ? ['b0'] : []; };   // the heron: only its price, no card and no gift
    N.beaten = function (G, s, ref) {
      if (on(G).ch !== 11) return B.beaten(G, s, ref); G.p[s].guards.push({ id: HERON, used: false }); G.p[s].hand.push('journal'); put(G, { bars: [] });
      log(G, s, nm(G, s) + ' beats ' + V.GUARD[HERON].name + '! Dusty Journal comes into your hand. +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', guard: HERON });
    };
    function trades(G, s) { var out = []; G.p[s].hand.forEach(function (id, i) { var c = card(id); if (c.t !== 'item' && c.t !== 'basic') return; var max = (c.t === 'basic' ? 0 : c.cost) + 2; if (G.row.some(function (r) { return r && card(r).t === 'item' && card(r).cost <= max; })) out.push({ i: i, max: max }); }); return out; }
    // may this choice be offered: its price can be paid and there is something for it to work on
    function can(G, s, ops) {
      var p = G.p[s], S = on(G), camp = function (x, i) { return x.lvl === 0 && !E.mine(x, s) && !x.shut && (x.occ === -1 || x.o2 === -1); };
      return ops.every(function (o) {
        if (o.p) return E.has(p, o.p); if (o.pt) return !!E.payPlan(G, s, o.pt); if (o.x) return p.hand.length + p.play.length > 0; if (o.gx) return p.guards.some(function (z) { return !z.used; }); if (o.gr) return p.guards.some(function (z) { return z.used; });
        if (o.tire) return p.helpers.some(function (h) { return !h.used; }); if (o.rf) return p.helpers.some(function (h) { return h.used; }); if (o.off) return p.idols.some(function (d) { return d.used; }); if (o.bk) return G.sites.some(function (x) { return E.mine(x, s); }); if (o.sw) return p.helpers.length > 0;
        if (o.use) return G.helpers.some(function (L) { return L.length; }); if (o.b) return G.row.some(function (id) { return id && card(id).t === 'art' && E.afford(p, id, o.o); }); if (o.act) return G.sites.some(function (x) { return x.lvl === 0 && !x.shut; });
        if (o.st === 'trade') return trades(G, s).length > 0; if (o.st === 'cheap') return G.sites.some(function (x) { return x.guard; }); if (o.st === 'here') return S.found != null && E.mine(G.sites[S.found], s) && G.sites.some(camp);
        if (o.st === 'discard') return p.hand.some(function (id) { return id !== 'dread'; }) && can(G, s, o.then); if (o.st === 'own') return p.helpers.length > 0; if (o.st === 'one') return G.items.some(function (id) { return card(id).cost === 1; }); if (o.st === 'idol') return !!((S.pool || []).length || (G.spare || []).length);
        return true;
      });
    }
    function tell(G, s, x) { log(G, s, x.name + '. ' + x.say, { k: 'tale', name: x.name }); put(G, { now: { name: x.name, say: x.say } }); }
    N.late = function (G, i) { return on(G).box && on(G).box[i] && !on(G).tun ? [{ st: 'tale', i: i }, { st: 'mark' }] : []; };
    N.after = function (G) {
      var S = on(G), ops = []; if (!S.tun) return ops; S.tun.forEach(function (i) { var x = G.sites[i]; if (!x.guard && (S.more[i] || []).length) { x.guard = S.more[i][0]; S = rec(G, 'more', i, S.more[i].slice(1)); } if (!left(G, S, i) && S.box[i]) ops.push({ st: 'tale', i: i }); }); open(G); return ops;
    };
    function open(G) { var S = on(G); S.tun.forEach(function (i, k) { if (k) G.sites[i].shut = left(G, S, S.tun[k - 1]) ? 1 : undefined; }); }
    N.run = function (G, s, o, rest, main, ask) {
      var S = on(G), p = G.p[s];
      if (o.st === 'card') { var id = S.card && S.card[o.i]; if (id) { rec(G, 'card', o.i); p.deck.push(id); log(G, s, nm(G, s) + ' picks up ' + card(id).name + ' (under the deck).', { k: 'buy', card: id }); } return 0; }
      if (o.st === 'tale') { var L = S.deck.slice(), x = CARDS[S.ch][L.pop()]; put(G, { deck: L }); rec(G, 'box', o.i); if (!x) return 0; tell(G, s, x); E.runOps(G, s, [S.ch === 13 ? op('pick', '', { opts: [x.alt], why: 'tale', must: 1 }) : op('pick', '', { opts: [x.a, x.b], why: 'tale' })].concat(rest), main); return 1; }
      var again = function (ops) { E.runOps(G, s, ops.concat(rest), main); return 1; }, or = function (opts, why, must) { if (!opts.length) return 0; G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: opts, why: why, must: must } }; return 1; };
      var each = function (L, fn) { var out = []; L.forEach(function (v, i) { var y = fn(v, i); if (y) out.push(y); }); return out; };
      if (o.st === 'pick') { var opts = o.opts.filter(function (a) { return a.length; }); if (opts.length > 1) opts = opts.filter(function (a) { return can(G, s, a); }); return o.row && opts.length === 1 ? again(opts[0]) : or(opts, o.why, o.must); }
      if (o.st === 'trade') return or(trades(G, s).map(function (t) { return [op('give', 'give up ' + card(p.hand[t.i]).name, { i: t.i, max: t.max })]; }), 'card');
      if (o.st === 'give') { var gone = p.hand.splice(o.i, 1)[0]; p.exiled.push(gone); log(G, s, nm(G, s) + ' drops ' + card(gone).name + ' for good.', { k: 'exile', card: gone }); return or(each(G.row, function (id, r) { return id && card(id).t === 'item' && card(id).cost <= o.max && [op('take', 'take ' + card(id).name, { r: r })]; }), 'card', 1); }
      if (o.st === 'take') { var got = G.row[o.r]; G.row[o.r] = null; p.hand.push(got); E.refillRow(G); log(G, s, nm(G, s) + ' takes ' + card(got).name + ' into the hand.', { k: 'buy', card: got }); return 0; }
      if (o.st === 'cheap') return or(each(G.sites, function (y) { return y.guard && S.cheap !== y.guard && [op('cheap2', 'mark ' + V.GUARD[y.guard].name, { gd: y.guard })]; }), 'card');
      if (o.st === 'cheap2') { put(G, { cheap: o.gd }); log(G, s, V.GUARD[o.gd].name + ' is marked: 1 compass beats it.', { k: 'tale' }); return 0; }
      if (o.st === 'here') { if (!can(G, s, [o])) return 0; G.q = { h: 'to', seat: s, ops: rest, main: main, d: { l: 0, a: S.found } }; return 1; }
      if (o.st === 'loan') { p.ex++; p.loan = 1; log(G, s, nm(G, s) + ' borrows an explorer from the crew.', { k: 'tale' }); return 0; }
      if (o.st === 'idol') { var pool = (S.pool || []).slice(), iid = pool.length ? pool.pop() : (G.spare || []).pop(); if (!iid) return 0; put(G, { pool: pool }); p.idols.push({ id: iid, used: false }); log(G, s, nm(G, s) + ' gains the ' + V.IDOL[iid].name + '.', { k: 'idolfind', idol: iid }); return 0; }
      if (o.st === 'discard') return or(each(p.hand, function (id, i) { return id !== 'dread' && [op('drop', 'discard ' + card(id).name, { i: i })].concat(o.then); }), 'card', 1);
      if (o.st === 'drop') { p.play.push(p.hand.splice(o.i, 1)[0]); return 0; }
      if (o.st === 'tag') return or(p.helpers.map(function (h) { return [op('tag2', 'mark ' + V.HELP[h.id].name, { id: h.id })]; }), 'card', 1);
      if (o.st === 'tag2') { put(G, { tag: o.id }); return 0; }
      if (o.st === 'twice') return or(each(G.sites, function (y, i) { return y.lvl < 2 && [op('twice2', y.tile ? V.SITE[y.tile].name : 'hidden ruin, row ' + (1 + Math.floor((i - 5) / 4)) + ', no. ' + (1 + (i - 5) % 4) + ' from left', { i: i })]; }), 'card', 1);
      if (o.st === 'twice2') { put(G, { twice: o.i }); return 0; }
      if (o.st === 'own') return or(p.helpers.map(function (h) { return [op('own2', V.HELP[h.id].name + ': ' + V.opText(V.HELP[h.id].s), { id: h.id })]; }), 'card');
      if (o.st === 'own2') return again(V.HELP[o.id].s);
      if (o.st === 'one') { var k = G.items.length - 1; while (k >= 0 && card(G.items[k]).cost !== 1) k--; if (k < 0) return 0; var it = G.items.splice(k, 1)[0]; E.shuf(G, G.items); p.hand.push(it); log(G, s, nm(G, s) + ' turns up ' + card(it).name + ' and takes it into the hand.', { k: 'buy', card: it }); return 0; }
      if (o.st === 'mark') return N.marks(G).length && ask('mark', {}) ? 1 : 0;
      return 0;
    };
    N.marks = function (G) { var S = on(G), L = []; for (var r = 1; r <= TOP(G); r++) if (!S.rows[r]) L.push(r); return L; };
    N.mark = function (G, s, r) { rec(G, 'rows', r, 1); log(G, s, nm(G, s) + ' puts the story marker beside ' + (r === TOP(G) ? 'the temple' : 'step ' + r) + '.', { k: 'mark', row: r }); };
    N.stepped = function (G, s, k, r, n, ops) {   // ops = what the step itself gives: on rows 2 and 6 the story card stands beside one of them
      var S = on(G); if (k !== 'g') return [];
      if ((S.ch === 12 || S.ch === 14) && (r === 2 || r === 6)) { var i = ops.findIndex(function (o) { return r === 2 ? o.g && o.g.coin === 2 : !!o.fear; }), x = CARDS[S.ch][r][S.deck[r]]; if (i >= 0) { tell(G, s, x); return [op('pick', '', { opts: [ops.splice(i, 1), x.alt], why: 'tale', must: 1, row: 1 })]; } }
      if (S.ch === 11 && r === 6 && n === 1 && !S.met) { put(G, { met: 1 }); log(G, s, 'You stand before the Bone Heron. It guards a book.', { k: 'prof', row: 6 }); }
      if ((S.ch === 12 || S.ch === 14) && r === 4 && !S.met) { put(G, { met: 1 }); log(G, s, S.ch === 12 ? SPECIAL.s1_c2_13.name + '. ' + SPECIAL.s1_c2_13.say : SPECIAL.s1_c4_13.name + '. ' + SPECIAL.s1_c4_13.say + ' Now up to the temple.', { k: 'prof', row: 4 }); if (S.ch === 12) G.sites.forEach(function (x) { if (x.lvl === 2 && !x.tile) x.shut = undefined; }); }
      return [];
    };
    N.arrive = function (G, s, ops, k) { var S = on(G); if (k === 'n') { put(G, { noteAt: G.templeOrder.length - 1 }); return ops; } if (S.ch !== 12 && S.ch !== 14) return ops; var x = CARDS[S.ch][8][S.deck[8]]; tell(G, s, x); return [op('pick', '', { opts: [G.tstack.length ? ops : [], x.alt], why: 'gate', must: 1 })]; };
    N.deep = function (G) { return on(G).ch === 14; };   // the notebook may enter the temple
    N.noteVP = function (G) { var S = on(G); return S.ch === 14 && S.noteAt != null ? V.bd(G).ARRIVE[Math.min(3, S.noteAt)] : null; };
    N.less = function (G) { var S = on(G); return S.tun ? V.GUARD_VP * Math.min(6 - tun(G, S), G.p[0].guards.length) : 0; };
    N.moves = function (G, s, out) {
      var S = on(G), p = G.p[s]; if (S.wreck && p.res.coin >= 5) out.push({ t: 'plane' }); if (S.tag && p.helpers.some(function (h) { return h.id === S.tag && h.used; })) out.push({ t: 'back', tag: 1, free: true }); if (S.ch === 14 && p.temple.indexOf(2) >= 0) out.push({ t: 'back', free: true });
      if (S.ch === 12 && p.guards.length) { var w = p.guards.findIndex(function (x) { return x.used; }), gd = w >= 0 ? w : 0; ['g', 'n'].forEach(function (k) { E.steps(G, s, k).forEach(function (x) { out.push({ t: 'res', k: k, n: x.n, gd: gd }); }); }); }
    };
    N.apply = function (G, s, m) {
      var S = on(G), p = G.p[s];
      if (m.t === 'plane') { G.turns++; p.res.coin -= 5; p.hand.push('seaplane'); G.sites[S.wreck.i].tile = S.wreck.id; put(G, { wreck: null }); log(G, s, nm(G, s) + ' pays 5 coins and mends the plane. ' + card('seaplane').name + ' comes into your hand, the old camp is back.', { k: 'buy', card: 'seaplane' }); E.endTurn(G); return { ok: true }; }
      if (m.t === 'back' && m.tag) { var k = p.helpers.findIndex(function (h) { return h.id === S.tag; }); p.helpers[k] = { id: S.tag, gold: p.helpers[k].gold, used: false }; put(G, { tag: null }); log(G, s, V.HELP[S.tag].name + ' is ready again.', { k: 'wake' }); return { ok: true }; }
      if (m.t === 'back') { p.temple.splice(p.temple.indexOf(2), 1); p.res.compass++; log(G, s, nm(G, s) + ' gives back a tile worth 2 for a compass.', { k: 'gain', g: { compass: 1 } }); return { ok: true }; }
      return B.apply(G, s, m);
    };
    // a tile was taken from the temple: the last one of a pile sets its artifact free
    N.taken = function (G, s, k) {
      var S = on(G); if (!S.hoard || !S.hoard[k] || G.temple[k] > 0) return null; var id = S.hoard[k]; S = rec(G, 'hoard', k); G.p[s].play.push(id); log(G, s, nm(G, s) + ' frees the artifact ' + card(id).name + ' and uses it at once.', { k: 'buy', card: id });
      if (!Object.keys(S.hoard).length) { G.temple = G.temple.map(function () { return 99; }); log(G, -1, 'All three artifacts are yours. Every temple tile can be bought now.', { k: 'temple' }); } return card(id).ops;
    };
    // ---- the clock
    N.night = function (G) {
      var S = on(G), p = G.p[0], t = WATER[G.round], gone = []; if (S.ch !== 14) return;
      if (G.round < 3) { var L = G.sites.filter(function (x) { return x.lvl === 0 && !x.shut; }); if (G.round === 1) L = E.shuf(G, L).slice(0, 3); L.forEach(function (x) { x.shut = 1; gone.push(V.SITE[x.tile].name); }); if (G.round === 1) G.sites[S.hull].shut = undefined; }
      put(G, { tide: t }); log(G, -1, 'The water rises to step ' + t + '.' + (gone.length ? ' The sea takes ' + (gone.length > 1 ? gone.length + ' camps' : 'a camp') + '.' : '') + (G.round === 1 ? ' A wreck is washed ashore: it serves as a camp.' : ''), { k: 'tide', row: t }); if (p.glass <= t) return fail(G, 'The water reached your magnifier.');
      if (p.note <= t) { for (var k = p.note; k <= t; k++) E.takeDread(G, 0, 'play'); log(G, 0, 'Your notebook is under water: ' + (t + 1 - p.note) + ' Dread.', { k: 'fear' }); }
      if (G.round === 4) { var m = 0; [13, 14, 15, 16, 9, 10, 11, 12, 5, 6, 7, 8].forEach(function (i) { var x = G.sites[i]; if (m < 4 && x.tile && !x.shut && !x.guard && G.guards.length) { x.guard = G.guards.pop(); m++; log(G, -1, V.GUARD[x.guard].name + ' comes to ' + V.SITE[x.tile].name + '.', { k: 'guardian', site: i, guard: x.guard }); } }); }
    };
    N.dawn = function () { };
    N.tick = function (G) { var S = on(G); if (G.phase !== 'play' || G.q) return; if (S.now) put(G, { now: null }); if (S.tun) open(G); if (S.ch === 12 && G.templeOrder[0] === -2) fail(G, 'The crew was in the temple first.'); };
    function fail(G, why) { if (G.phase === 'over') return; put(G, { lost: why }); G.q = null; G.phase = 'over'; G.winner = -2; log(G, -1, why + ' The chapter is lost.', { k: 'over' }); }
    // the goals of a chapter: [text, reached]
    N.goals = function (G) {
      var S = on(G), p = G.p[0], top = p.glass === TOP(G);
      if (S.ch === 11) return [['Magnifier beside the heron', !!S.met], ['Heron beaten', !S.bars.length]];
      if (S.ch === 12) return [['Magnifier on step 4', p.glass >= 4], ['In the temple before the crew', G.templeOrder[0] === 0], ['The last tile worth 11', p.temple.indexOf(11) >= 0], ['Two idols', p.idols.length > 1]];
      if (S.ch === 13) return [['Tunnels empty', !tun(G, S)], ['A tile worth 11', p.temple.indexOf(11) >= 0]];
      return [['Magnifier on step 4', p.glass >= 4], ['Magnifier in the temple', top], ['Three artifacts', !Object.keys(S.hoard).length]];
    };
    N.goal = function (G) { return !on(G).lost && N.goals(G).every(function (x) { return x[1]; }); };
    N.over = function (G) { var w = N.goal(G); if (!w && !on(G).lost) put(G, { lost: 'Not reached: ' + N.goals(G).filter(function (x) { return !x[1]; }).map(function (x) { return x[0].toLowerCase(); }).join(', ') + '.' }); G.winner = w ? 0 : -2; };
    N.result = function (G) { var S = on(G), mine = E.score(G, 0).total, rival = E.rivalScore(G), L = done(G), add = L.reduce(function (n, i) { return n + TASK[S.ch][i].vp; }, 0); return { ch: S.ch, win: G.phase === 'over' && G.winner === 0, why: S.lost || '', mine: mine, rival: rival, add: add, vp: mine - rival + add, got: [], signs: '', done: L }; };
    N.blind = function (H) { var S = on(H), o = {}, q = {}; if (Array.isArray(S.deck)) o.deck = E.shuf(H, S.deck.slice()); else if (S.deck) { o.deck = {}; for (var r in S.deck) o.deck[r] = H.p[0].glass < +r ? Math.floor(E.rng(H) * 4) : S.deck[r]; } if (S.pool) o.pool = E.shuf(H, S.pool.slice()); if (S.hid) { for (var i in S.hid) q[i] = S.hid[i].map(function (id) { H.guards.unshift(id); return H.guards.pop(); }); o.hid = q; } put(H, o); };
    // for the computer player: what the goals are worth to it now, on top of the points
    N.worth = function (G, s) {
      var S = on(G), p = G.p[s], v = 0, top = TOP(G), late = 1 + 0.25 * (G.round - 1); if (S.lost) return -60; N.goals(G).forEach(function (x) { if (x[1]) v += 14; }); done(G).forEach(function (i) { v += TASK[S.ch][i].vp; });
      v += (S.tag ? 1.5 : 0) + (S.twice != null ? 2 : 0) + (S.cheap && G.sites.some(function (x) { return x.guard === S.cheap; }) ? 2 : 0);
      var near = function (k) { var b = 0; E.steps(G, s, k).forEach(function (x) { var need = 0, got = 0; for (var q in x.cost) { need += x.cost[q]; got += Math.min(x.cost[q], q === 'idol' ? p.idols.filter(function (d) { return !d.used; }).length : p.res[q] || 0); } b = Math.max(b, got / (need || 1)); }); return b; }; v += 4 * near('g');
      if (S.ch === 11) { var up = 0; for (var r = p.glass + 1; r <= 6 && S.rows[r]; r++) up++; v += 9 * p.glass + 7 * up + 5 * Object.keys(S.rows).length; if (S.bars.length) v += p.glass === 6 ? (p.gs === 1 ? 6 + 2 * Math.min(3, p.res.tablet) : -30) : 0; }
      if (S.ch === 12) v += 4 * p.glass + 6 * Math.min(2, p.idols.length) - (G.rival.row >= 6 && p.glass < top ? 4 : 0);
      if (S.ch === 13) v += -8 * tun(G, S) + 5 * S.tun.filter(function (i) { return G.sites[i].guard && E.mine(G.sites[i], s); }).length + late * 2.5 * p.glass;
      if (S.ch === 14) { v += 4 * p.glass + 9 * (3 - Object.keys(S.hoard).length) + (p.glass === top ? 2.5 * (7 - G.temple[3] - G.temple[4] - G.temple[5]) : 0) * (Object.keys(S.hoard).length ? 1 : 0); for (var t = G.round; t <= 5; t++) { var w = t === G.round ? 1 : t === G.round + 1 ? 0.35 : 0.15; v -= w * (18 * Math.max(0, WATER[t] + 1 - p.glass) + 0.8 * Math.max(0, WATER[t] + 1 - p.note)); } }
      return v;
    };
    // the old hooks and the new ones under one roof. What only the new story has does nothing in the old one
    var NONE = { duo: function () { return false; }, shared: function () { return { ok: false, err: 'not here' }; }, next: function () { return true; }, order: function () { }, starts: function (G) { return !on(G); }, scout: function (G, R, lv) { return lv; }, crewTook: function () { }, idle: function () { return ''; }, six: function () { return false; }, two: function () { return false; }, late: function () { return []; }, arrive: function (G, s, ops) { return ops; }, deep: function () { return false; }, noteVP: function () { return null; }, less: function () { return 0; }, taken: function () { return null; }, marks: function () { return []; }, mark: function () { }, goals: function () { return []; } }, H = { left: B.left, done: done };
    Object.keys(Object.assign({}, B, NONE)).forEach(function (f) { if (f === 'on' || f === 'put' || f === 'left') { H[f] = B[f]; return; } var old = B[f] || NONE[f]; H[f] = N[f] ? function (G) { return ((f === 'options' ? G.story.ch > 10 : f === 'setup' || f === 'mix' ? arguments[1].story.ch > 10 : ours(G)) ? N[f] : old).apply(null, arguments); } : old; });
    return H;
  };

  // ============================================================ between the chapters. ask = the open choices [{k: 'item' | 'art' | 'help', L: [ids]}]
  function fresh1(n, fund) { return { v: 1, n: fund ? 10 : n || 0, fund: fund ? 15 : null, ch: 1, scores: [], item: null, art: null, help: null, ask: [], end: null }; }
  function options1(C, add) { return { story: { ch: 10 + C.ch, n: C.n, add: C.fund == null ? 0 : Math.max(0, Math.min(C.fund, add || 0)), item: C.item, art: C.art, help: C.help } }; }
  function alone1(ch, n) { return { story: { ch: 10 + ch, n: n || 0, alone: true } }; }
  // a won chapter is written down with its present; a lost one is played again and changes nothing but the fund
  function close1(C, r, G) {
    var W = JSON.parse(JSON.stringify(C)), n = r.done.length, p = G.p[0], S = G.z.st, L = [], cheap = function (t, ids) { return ids.filter(function (id, i) { return V.CARDS[id].t === t && V.CARDS[id].cost <= 3 && ids.indexOf(id) === i; }); }, own = all(p); if (!r.win) return W;
    W.scores.push({ ch: C.ch, vp: r.vp }); W.item = W.art = W.help = null;
    if (C.ch === 1) L.push({ k: 'item', L: ['journal'].concat(n ? cheap('item', own.concat(n > 1 ? S.took : [])) : []) });
    if (C.ch === 2) { L.push({ k: 'help', L: S.camp.filter(function (id) { return p.helpers.some(function (h) { return h.id === id; }); }) }); var T = TOOLS.slice(), q = G.seed0 >>> 0; for (var i = T.length - 1; i > 0; i--) { q = (Math.imul(q, 1664525) + 1013904223) >>> 0; var j = q % (i + 1), t = T[i]; T[i] = T[j]; T[j] = t; } L.push({ k: 'item', L: T.slice(0, 2 + n) }); }
    if (C.ch === 3) { L.push({ k: 'help', L: p.helpers.map(function (h) { return h.id; }) }); L.push({ k: 'art', L: ['twin-idols'].concat(n ? cheap('art', own.concat(n > 1 ? S.took : [])) : []) }); }
    W.ask = L.map(function (x) { return { k: x.k, L: x.L.filter(function (id, i) { return x.L.indexOf(id) === i; }) }; }); settle1(W); W.ch = C.ch + 1; if (C.ch === 4) { var sum = W.scores.reduce(function (a, s) { return a + s.vp; }, 0); W.end = { total: sum, band: sum < 0 ? 0 : sum < 21 ? 1 : sum < 41 ? 2 : 3 }; } return W;
  }
  function settle1(W) { W.ask = W.ask.filter(function (a) { if (a.L.length > 1) return true; if (a.L.length) W[a.k] = a.L[0]; return false; }); }
  function choose1(C, id) { if (!C.ask.length || C.ask[0].L.indexOf(id) < 0) return C; var W = JSON.parse(JSON.stringify(C)); W[W.ask.shift().k] = id; return W; }
  var END1 = ['Marsh writes the book, and it is a good one. Your name stands in the thanks. Lund still sends you a card every spring.', 'All your goals are reached. The university gives you a room with a window, and the next ship waits in the harbour.', 'Everybody talks about the beasts of the island. Letters come from six countries, and Marsh asks if you travel together next time.', 'The three treasures of the old temple change what people know about the island. You sign the first page, Lund the second.'];
  Object.assign(S5, { fresh1: fresh1, options1: options1, alone1: alone1, close1: close1, choose1: choose1, END1: END1, CARDS1: CARDS, SPECIAL1: SPECIAL, WATER1: WATER, COINS1: COINS, SIXES1: SIXES, TOOLS1: TOOLS, HOARD1: HOARD });
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);

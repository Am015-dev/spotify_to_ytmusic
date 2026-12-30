// The Great Crumb Robbery for the test tools (shell/gx-scenario.js): how to open the table without playing, and moments that must work.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Bree');
  // a real modal window (showModal) makes the page behind it inert: the text and cover checks look at the window only
  var W = function () { var d = document.querySelector('#win'), f = function () { ['#game', '#title'].forEach(function (s) { document.querySelector(s).toggleAttribute('data-gx-skip', d.open); }); }; new MutationObserver(f).observe(d, { attributes: true, attributeFilter: ['open'] }); };
  document.addEventListener('DOMContentLoaded', W);
  var up = function () { return typeof GAME !== 'undefined' && !!GAME.S.view && !!document.querySelector('[data-go]'); };
  GXS.boardOpen = function () { GAME.start({ seats: 4, seed: 5, level: 'easy', box: '' }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  GXS.add({ id: 'cr-title', name: 'Title', ask: 'Do you know how to start?', seed: 5, when: up, setup: function () { }, checks: [{ kind: 'visible', sel: '[data-go=first]', name: 'First game' }] });
  GXS.add({ id: 'cr-plan', name: 'My first plan', ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: GXS.boardOpen, checks: [{ kind: 'visible', sel: '#line', name: 'the line' }, { kind: 'visible', sel: '#hand [data-g]', name: 'a card' }] });
  var two = function () { GAME.start({ box: '', seats: 2, seed: 7, level: 'easy', who: ['upshot', 'hush', 'ledger', 'kickback'], fix: { back: [0, 0], rounds: ['s-brake', 's-tunnels', 's-bridge', 's-tin', 'e-tip'] } }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  var mine = function () { var G = GAME.S.G; return { phase: G.phase, hand: G.p[0].hand.length, pile: G.stack.length, cover: G.cover }; }, my = function () { return !!GAME.S.turn; };
  GXS.add({ id: 'cr-two-pick', name: 'Two raccoons: choose a card', ask: 'Do you know what to tap?', group: 'Board', seed: 7, when: up, setup: two,
    checks: [{ kind: 'play', name: 'choose a card', snap: mine, steps: [{ sel: '#hand [data-pick]' }], idle: my, verify: function (a, b) { return a.phase === 'pick' && b.phase === 'plan' && b.hand === 7 || JSON.stringify([a, b]); } }] });
  var coverState = function () {   // built by hand, then taken up like a saved game: my first turn, open, both my pops in hand
    var E = CREngine, G = E.newGame({ seats: 2, seed: 7, who: ['upshot', 'hush', 'ledger', 'kickback'], back: [0, 0], rounds: ['s-brake', 's-tunnels', 's-bridge', 's-tin', 'e-tip'] });
    while (G.phase === 'pick') E.act(G, E.toMove(G), E.legal(G, E.toMove(G))[0]);
    var p = G.p[0]; p.hand = p.hand.concat(p.deck.splice(0)); G.seq[0].s = 0; G.ev = [];
    localStorage.setItem('crumb-robbery-save', JSON.stringify({ G: G, first: null, level: 'easy' })); GAME.resume(); return GXS.wait(function () { return GAME.S.turn; }, 25000);
  };
  GXS.add({ id: 'cr-two-cover', name: 'Two raccoons: cover after a pop', ask: 'Do you know you may lay one more, or skip?', group: 'Board', seed: 7, when: up, setup: coverState,
    checks: [{ kind: 'play', name: 'pop, then skip the second card', snap: mine, steps: [{ sel: '#hand [data-g^=pop]' }, { sel: '[data-lay]' }, { sel: '[data-pass]' }], idle: my, verify: function (a, b) { return b.pile >= 1 && b.cover == null || JSON.stringify([a, b]); } }] });

  // Learn to play: one scene per stage start, per new rule and per change of stage, built directly (no playing)
  var WHO = ['quickpaw', 'ledger', 'dimple', 'upshot'];
  function learn(st, o) {
    o = o || {}; var G = GAME.E.newGame({ seats: 4, seed: 29, who: WHO, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] }), me = G.b[0], p = G.p[0], at = G.seq.findIndex(function (q) { return q.s === 0; });
    G.ev = []; G.at = at; G.round = st; G.seq[at].sign = o.sign || 'O'; me.car = 3; me.roof = false; G.insp = o.insp === undefined ? 0 : o.insp;
    G.b.slice(1).forEach(function (b, i) { b.car = o.beside && !i ? 3 : o.near && !i ? 2 : 1; b.roof = false; }); if (o.bare) G.train[3].in = [];
    var all = p.hand.concat(p.deck), want = ['grab', 'dash', 'climb', 'pop', 'shove', 'whistle'].map(function (k) { return all.find(function (c) { return G.c[c].k === k; }); }); p.hand = want; p.deck = all.filter(function (c) { return want.indexOf(c) < 0; });
    var seen = {}; (o.seen || []).forEach(function (k) { seen[k] = 1; });
    GAME.open(G, { first: { st: st, tip: '', turns: o.turns || 0, hits: 0, tix: 0, seen: seen }, level: 'easy' }); return GXS.wait(function () { return GAME.S.turn && GAME.S.view; }, 25000);
  }
  var say = function (re) { return { kind: 'text', sel: '#say', re: re, name: 'the line' }; }, lit = function (k) { return { kind: 'fn', name: 'lit card ' + k, fn: function () { var t = document.querySelector('.card.tip'); return (t && t.dataset.g.indexOf(k) === 0) || 'lit: ' + (t && t.dataset.g); } }; };
  var drawFree = { kind: 'visible', sel: '#foot [data-draw]', name: 'Draw stays free' };
  function add(id, name, setup, checks) { GXS.add({ id: id, name: name, ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: setup, checks: checks }); }
  var big = function (sel) { return { kind: 'text', sel: sel, re: /Learn to play/, name: 'Learn to play' }; };
  add('learn-new', 'Title, empty browser', function () { }, [big('[data-go=first].main')]);
  GXS.add({ id: 'learn-used', name: 'Title, after a game', ask: 'Where is the lesson?', seed: 5, ls: { 'crumb-robbery-prefs': '{"first":1}' }, when: up, setup: function () { }, checks: [big('[data-go=first]')] });
  add('learn-save', 'Title, a game saved', function () { return learn(0).then(function () { GAME.save(); GAME.title(); }); }, [big('[data-go=first]'), { kind: 'visible', sel: '[data-go=resume]', name: 'Continue' }]);
  add('learn-aim', 'Lesson starts with the aim', function () { }, [{ kind: 'tap', sel: '[data-go=first]', name: 'Learn to play', state: function () { return (document.querySelector('#win h2') || {}).textContent || ''; }, expect: function (a, b) { return /most crumbs/.test(b) || b; } }]);
  add('learn-grab', 'First turn', function () { return learn(0); }, [say(/Tap Grab/), lit('grab'), drawFree]);
  add('learn-dash', 'No loot here', function () { return learn(0, { bare: true, turns: 1 }); }, [say(/Tap Dash/), lit('dash')]);
  add('learn-climb', 'Loot above', function () { return learn(0, { bare: true, turns: 2, seen: ['dash'] }); }, [say(/Tap Climb/), lit('climb')]);
  add('learn-tunnel', 'First tunnel turn', function () { return learn(1, { sign: 'T', seen: ['grab'] }); }, [say(/tunnel/)]);
  add('learn-double', 'First double turn', function () { return learn(1, { sign: 'D', seen: ['grab'] }); }, [say(/twice/)]);
  add('learn-reverse', 'First reverse turn', function () { return learn(1, { sign: 'R', seen: ['grab'] }); }, [say(/backwards/)]);
  add('learn-pop', 'Stage 2 starts: Pop', function () { return learn(1, { near: true, seen: ['grab'] }); }, [say(/Tap Pop/), lit('pop')]);
  add('learn-shove', 'A rival beside me', function () { return learn(1, { beside: true, seen: ['grab'] }); }, [say(/Tap Shove/), lit('shove')]);
  add('learn-cat', 'Stage 3 starts: the cat near', function () { return learn(2, { insp: 2, seen: ['grab'] }); }, [say(/Tap Whistle/), lit('whistle')]);
  add('learn-alone', 'Last stage is the full game', function () { return learn(3, { insp: 2 }); }, [say(/pick a plan|Tap a card/), { kind: 'fn', name: 'no lit card', fn: function () { return !document.querySelector('.card.tip'); } }]);
  [1, 2, 3].forEach(function (n) {
    add('learn-change' + n, 'Stage ' + n + ' ends', function () { return learn(n - 1).then(function () { FIRST.round(GAME.S, { e: 'round', n: n + 1 }); return GXS.wait(function () { return document.querySelector('#win[open] [data-v=go]'); }); }); }, [{ kind: 'tap', sel: '#win [data-v=go]', name: 'Go on', state: function () { return GAME.S.first.st; }, expect: function (a, b) { return b === n || 'stage ' + b; } }]);
  });
  add('learn-help', 'Eight seconds without a move', function () { return learn(3).then(function () { return GXS.wait(function () { return /card below/.test(document.querySelector('#say').textContent); }, 20000); }); }, [say(/Tap a card below/)]);
  add('learn-lay', 'Lay a plan', function () { return learn(0).then(function () { document.querySelector('#hand [data-g^=grab]').click(); }); }, [{ kind: 'tap', sel: '[data-lay]', name: 'Lay it', state: function () { return !!GAME.S.undo; }, expect: function (a, b) { return !a && b || 'no undo kept'; } }]);
  add('learn-undo', 'Undo my plan', function () { return learn(0).then(function () { var G = GAME.S.G; GAME.S.undo = { round: G.round, s: JSON.stringify({ G: G, first: GAME.S.first }) }; GAME.all(); }); }, [{ kind: 'tap', sel: '[data-undo]', name: 'Undo', state: function () { return !!GAME.S.undo; }, expect: function (a, b) { return a && !b || 'still there'; } }]);
  // a box with a raccoon the game runs: the table as it starts, and the switch on the boxes page
  GXS.add({ id: 'cr-box', name: 'The extra raccoon', ask: 'Do you see the extra raccoon?', group: 'Boxes', seed: 5, when: up, setup: function () { GAME.start({ seats: 4, seed: 5, level: 'easy', box: 'x3' }); return GXS.wait(function () { return GAME.S.turn; }, 25000); }, checks: [{ kind: 'visible', sel: '#hand [data-g]', name: 'a card' }] });
  GXS.add({ id: 'cr-boxes', name: 'Boxes and cards', ask: 'Can you switch a box on?', group: 'Boxes', seed: 5, when: up, setup: function () { GAME.prefs.box = ''; BOXES.open(); return GXS.wait(function () { return document.querySelector('[data-bpsw="x3"]'); }, 8000); }, checks: [{ kind: 'tap', sel: '[data-bpsw="x3"]', name: 'the switch', expect: function () { return GAME.prefs.box === 'x3'; } }] });
  var boxed = function (id) { GAME.start({ seats: 4, seed: 5, level: 'easy', box: id }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  GXS.add({ id: 'cr-box-turn', name: 'A turn with the extra raccoon', ask: 'Do you see its card?', group: 'Boxes', seed: 5, when: up, setup: function () { return boxed('x3').then(function () { document.querySelector('[data-draw]').click(); return GXS.wait(function () { return document.querySelector('[data-lay]'); }); }); }, checks: [{ kind: 'tap', sel: '[data-lay]', name: 'Draw', state: function () { return GAME.S.G.at; }, expect: function (a, b) { return b > a || 'no turn went by'; } }] });
  GXS.add({ id: 'cr-box-win', name: 'The extra raccoon wins', ask: 'Do you see who won?', group: 'Boxes', seed: 5, when: up, setup: function () { return boxed('x3').then(function () { var G = GAME.S.G, b = G.b[G.x.npc.i]; for (var k = 0; k < 5; k++) b.loot.push(G.tok.push({ k: 'tin', v: 1000, seen: [] }) - 1); G.phase = 'over'; G.result = CREngine.score(G); WIN.result(); return GXS.wait(function () { return document.querySelector('#win[open] .podium'); }); }); }, checks: [{ kind: 'visible', sel: '#win h2', name: 'the winner' }] });
  // Every length of train: the printed number of cars, every place on the screen and big enough for a finger, and a run over the roofs that is asked, touched and carried out
  var CARS = { 2: 3, 3: 3, 4: 4, 5: 5, 6: 6 }, FULL = ['quickpaw', 'ledger', 'dimple', 'upshot', 'hush', 'kickback'];
  function table(n, ask) { return function () {
    var E = GAME.E, G = E.newGame({ seats: n, seed: 11, who: n === 2 ? ['upshot', 'hush', 'ledger', 'kickback'] : FULL.slice(0, n) }); while (G.phase === 'pick') E.act(G, E.toMove(G), E.legal(G, E.toMove(G))[0]);
    G.rounds[0] = n < 5 ? 's-bridge' : 'b-bridge';   /* no event after the run */ var last = G.train.length - 1; G.b.forEach(function (b, i) { b.car = i ? 1 + i % last : last; b.roof = i % 2 === 0; }); G.seq = [{ s: 0, t: 0, sign: 'O' }].concat(ask ? [] : [{ s: 1, t: 0, sign: 'O' }]); G.at = 0;
    var p = G.p[0], all = p.hand.concat(p.deck), c = all.find(function (c) { return G.c[c].k === 'dash' && G.c[c].b === 0; }); if (p.hand.indexOf(c) < 0) { p.deck.splice(p.deck.indexOf(c), 1); p.hand.push(c); } if (ask) E.act(G, 0, { a: 'play', c: c }); G.ev = [];
    GAME.open(G, { level: 'easy' }); return GXS.wait(function () { return GAME.S.view.ready !== false && (ask ? GAME.S.asking && document.querySelector('.tgt') : GAME.S.turn); }, 25000);
  }; }
  var places = { kind: 'fn', name: 'every place on the screen, 24 px or more', fn: function () {
    var S = GAME.S, top = document.querySelector('#plank').getBoundingClientRect().bottom, low = document.querySelector('#desk').getBoundingClientRect().top, bad = [];
    S.V.cars.forEach(function (_, c) { [false, true].forEach(function (up) { var r = S.view.place(c, up), h = Math.min(r.y + r.h, low) - Math.max(r.y, top), w = Math.min(r.x + r.w, innerWidth) - Math.max(r.x, 0); if (!(h >= 24 && w >= 24)) bad.push((up ? 'roof ' : 'car ') + c + ' ' + Math.round(w) + 'x' + Math.round(h)); }); }); [false, true].forEach(function (up) { var R = S.V.cars.map(function (_, c) { return S.view.place(c, up); }); R.forEach(function (r, i) { var x = r.x + r.w / 2, y = r.y + r.h / 2; R.forEach(function (q, j) { if (i !== j && x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h) bad.push('place ' + j + ' lies over ' + i); }); }); }); return !bad.length || bad.join(', ');
  } }, length = function (n) { return { kind: 'eq', name: 'cars behind the engine', a: function () { return GAME.S.V.cars.length - 1; }, b: function () { return CARS[n]; } }; };
  [2, 3, 4, 5, 6].forEach(function (n) {
    add('cars-' + n, n + ' seats: my plan', table(n), [length(n), places, { kind: 'visible', sel: '#hand [data-g]', name: 'a card' }]);
    add('cars-run-' + n, n + ' seats: pick the roof', table(n, true), [places, { kind: 'play', name: 'touch the roof next to mine', snap: function () { return { car: GAME.S.G.b[0].car, cars: CARS[n] }; }, steps: [{ sel: '.tgt[aria-label="roof ' + (CARS[n] - 1) + '"]' }], idle: function () { return !GAME.S.asking; }, verify: function (a, b) { return a.car === a.cars && b.car === a.cars - 1 || JSON.stringify([a, b]); } }]);
  });
  add('keep-dead', 'Expert play: keep a cork', function () {
    var E = GAME.E, G = E.newGame({ seats: 4, seed: 11, who: FULL.slice(0, 4), expert: true }), p = G.p[0], cork = G.b[1].corks.pop(); p.hand.push(cork); G.phase = 'keep'; G.keep = [0, 1, 2, 3]; G.ev = []; GAME.open(G, { level: 'easy' }); return GXS.wait(function () { return GAME.S.turn && document.querySelector('[data-done]'); }, 25000);
  }, [{ kind: 'text', sel: '#say', re: /cards you keep/, name: 'the line' }, { kind: 'tap', sel: '#hand [data-g=cork]', name: 'the cork', state: function () { return GAME.S.kept.size; }, expect: function (a, b) { return b === a + 1 || a + ' then ' + b; } }]);
})();

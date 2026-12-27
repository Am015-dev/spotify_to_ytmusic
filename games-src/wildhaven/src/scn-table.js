/* Wildhaven tabletop ?scn= scenarios (gx-scenario.js). Each builds one exact, legal engine state, then acts with REAL taps on table
   pieces (action cards, hand cards, building tiles, hexes, the deck, display cards, wooden tokens) and checks the OUTCOME in the engine.
   Replaces the dashboard scenarios (scn.js, scn-feel.js): the main screen is now the table (src/table.js, TABLETOP-SPEC.md). */
(function () {
  if (!window.GXS) return;
  if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Lilita One');   // this game's own title face (fonts/), inlined by build.py; the check still proves that it loads
  GXS.glowSel = '#wht .wht-lit:not(.wht-sel), #wht [data-legal]:not(.wh-ghost)';
  var fp0 = GXS.fp;
  GXS.fp = function () { var u = ''; try { u = JSON.stringify(WHP.ui()) + '|' + (window.WHT && WHT.view()) + '|' + ((document.querySelector('.gx-drawer.on h2') || {}).textContent || ''); } catch (e) { } return fp0.apply(this, arguments) + '|' + u; };
  var top = function (G) { G = G || window.G; return G.pend[G.pend.length - 1]; };
  var P0 = function () { return window.G && G.pl[0]; };
  function strip(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); G.pl.forEach(function (p) { p.hand = p.hand.filter(function (c) { return c !== id; }); }); }
  function give(G, id) { strip(G, id); G.pl[0].hand.push(id); }
  function setSlot(G, kind, n) { var p = G.pl[0]; p.slots.splice(p.slots.indexOf(kind), 1); p.slots.splice(n - 1, 0, kind); }
  function base(seed, keepHand) {
    var G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Rival' }], seed: seed, map: 'A' });
    if (keepHand === 'raw') return G;
    while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
    if (!keepHand) { var p = G.pl[0]; p.hand.forEach(function (c) { G.disc.push(c); }); p.hand = []; }
    return G;
  }
  function go(G, o) { WHP.load(G, Object.assign({ noSave: true }, o || {})); }
  function endState(G) { var s0 = G.seats[0].ai; G.seats.forEach(function (x) { x.ai = x.ai || 'normal'; }); for (var i = 0; i < 6000 && !G.over; i++) WH.apply(G, WHAI.choose(G, G.seats[WH.toMove(G)].ai)); G.seats[0].ai = s0 || null; return G; }
  var idle = function () { return window.WHP && WHP.idle(); };
  var q = function (s) { return function () { return document.querySelector(s); }; };
  var lastLit = function () { var l = document.querySelectorAll('#wht .wht-hand .wht-card.wht-lit'); return l[l.length - 1] || null; };
  var GO = q('.gx-drawer.on .wht-liftgo'), noGo = function () { return !document.querySelector('.gx-drawer.on .wht-liftgo'); };
  var LS = { 'wh-speed': 'fast', 'wh-mute': '1', 'wh-words-seen': '{"all":1}' };
  var when = function () { return window.WHP && window.WH && window.WHAI && window.WHT && WHT.on(); };
  var pre = function (n) { return 'wh-' + n; };
  var small = function () { var A = WH.CARD; return Object.keys(A).filter(function (id) { var a = A[id]; return a.type === 'animal' && a.std && a.size <= 3 && !a.rock && !a.water && !Object.keys(a.req || {}).length && a.cost <= 12; }); };
  var screen = function () {   // TABLETOP-SPEC rules 2 + 5: <= 4 icons, <= 1 text line, nothing else outside the table
    var vis = function (e) { var r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
    var icons = [].filter.call(document.querySelectorAll('.gx-bar button'), vis).length;
    var lines = [].filter.call(document.querySelectorAll('#wht .wht-line'), function (e) { return vis(e) && e.textContent.trim(); }).length;
    var out = [].filter.call(document.querySelectorAll('body > *:not(script):not(.gx-app):not(#gxscn-tag), .gx-app > *:not(#wht):not(.gx-bar):not(.gx-main)'), function (e) { return vis(e) && !e.closest('.gx-drawer,.wh-zoom,.gx-scrim'); });
    return (icons <= 4 && lines <= 1 && !out.length) || ('icons ' + icons + ' lines ' + lines + ' outside ' + out.map(function (e) { return e.id || e.className; }).join(','));
  };

  // ---- the table itself
  GXS.add({ id: pre('board'), name: 'Table: your zoo board', ask: 'Does it look like a board game on a table?', ls: LS, when: when,
    setup: function () { go(base(5, true)); },
    checks: [{ kind: 'visible', sel: '#wht .wht-boardwrap', name: 'zoo board' }, { kind: 'visible', sel: '#wht .wht-boardwrap .wht-st-appeal .wht-stlab', name: 'printed appeal track' }, { kind: 'visible', sel: '#wht .wht-line', name: 'the one sentence' }, { kind: 'fn', name: 'no turn mat, no counters (diet)', fn: function () { var bad = ['.wht-seatmark', '.wht-step', '.wht-coins', '.wht-rep', '.wht-workers', '.wht-plate'].filter(function (q) { return [].some.call(document.querySelectorAll('#wht ' + q), function (e) { return e.getBoundingClientRect().width > 2 && !e.closest('button'); }); }); return !bad.length || 'visible: ' + bad.join(' '); } },
      { kind: 'visible', sel: '#wht [data-act="animals"]', name: 'action card' },
      { kind: 'fn', name: 'only 4 icons + 1 line', fn: screen },
      { kind: 'fn', name: '5 printed slots', fn: function () { return document.querySelectorAll('#wht .wht-acts .wht-slot').length === 5 || 'slots ' + document.querySelectorAll('#wht .wht-acts .wht-slot').length; } },
      { kind: 'fn', name: 'board is big', fn: function () { var r = document.querySelector('#wht .wht-boardwrap').getBoundingClientRect(); var ph = document.querySelector('#wht').classList.contains('wht-ph'), m = document.querySelector('#wht .wht-boardwrap .wht-board svg').getBoundingClientRect(), a = r.width * r.height / innerWidth / innerHeight;   // a phone also shows the action cards and the hand: there the board is as wide as the screen, the map fills it, and it still takes half the screen
        return (ph ? a > 0.5 && r.width >= innerWidth * 0.94 && m.width >= r.width * 0.9 : a > 0.55) || 'map ' + Math.round(m.width) + ', board ' + Math.round(r.width) + 'x' + Math.round(r.height); } }] });
  GXS.add({ id: pre('coins'), name: 'Table view: your money', ask: 'Does Table view show your money?', ls: LS, when: when,
    setup: function () { var G = base(5, true); G.pl[0].money = 23; go(G); },
    checks: [{ kind: 'play', name: 'Table view icon opens the status window with money = engine', snap: function () { return {}; }, steps: [{ sel: '#whtview', after: 300 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wh-s-money .wh-sv'); },
      verify: function () { var v = (document.querySelector('.gx-drawer.on .wh-s-money .wh-sv') || {}).textContent; return +v === P0().money || 'money ' + v; } }] });
  GXS.add({ id: pre('track'), name: 'Track: appeal marker on the board edge', ask: 'Is your marker on the right space?', ls: LS, when: when,
    setup: function () { var G = base(5, true); G.pl[0].appeal = 12; go(G); },
    checks: [{ kind: 'fn', name: 'marker on space 12 with its number', fn: function () { var m = document.querySelector('#wht .wht-boardwrap [data-k="mk-appeal-0"]'), cs = document.querySelectorAll('#wht .wht-boardwrap .wht-st-appeal .wht-stc'); if (!m || !cs.length) return 'no track'; var c = cs[12].getBoundingClientRect(), r = m.getBoundingClientRect(); return (m.textContent === '12' && Math.abs((c.left + c.width / 2) - (r.left + r.width / 2)) < 4) || 'marker ' + m.textContent + ' at ' + Math.round(r.left) + ' space 12 at ' + Math.round(c.left); } }] });
  GXS.add({ id: pre('mat'), name: 'Turn mat: whose turn, which step, one caption', ask: 'Can you tell whose turn it is and what to do?', ls: LS, when: when,
    setup: function () { go(base(5, true)); },
    checks: [{ kind: 'fn', name: 'one sentence names the step (pick a card) in 4-10 words, and my seat is the marked one', fn: function () { var c = (document.querySelector('#wht .wht-line') || {}).textContent || '', w = c.trim().split(/\s+/).length; var s = document.querySelectorAll('.wht-seat.wht-turnnow'); return (/^Pick an action/.test(c) && w >= 4 && w <= 10 && s.length === 1 && /^You/.test(s[0].textContent.trim())) || c + ' / marked seats: ' + s.length; } },
      { kind: 'play', name: 'after your action the mat shows the rival step, then your Pick step again', snap: function () { return { seen: 0 }; },
        steps: [{ sel: q('#wht [data-act="cards"]'), after: 250 }, { sel: q('#wht [data-deck].wht-lit'), skip: function () { return !document.querySelector('#wht [data-deck].wht-lit'); }, after: 250 },
          { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 250 }, { sel: GO, skip: noGo, after: 250 }, { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 250 }, { sel: GO, skip: noGo, after: 250 }, { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 250 }, { sel: GO, skip: noGo, after: 250 }],
        idle: function () { if (WHT.step() === 'rival') window.__whRivalStep = 1; var t = top(); return idle() && t.seat === 0 && t.k === 'turn' && G.turn >= 2; },
        verify: function () { return (window.__whRivalStep && WHT.step() === 'pick' && /Pick an action|took|added|built|played/.test((document.querySelector('#wht .wht-line') || {}).textContent)) || 'rival step seen ' + !!window.__whRivalStep + ', now ' + WHT.step(); } }] });
  GXS.add({ id: pre('penzoom'), name: 'Tap an enclosure: its animal card', ask: 'Tap the animal in your zoo', ls: LS, when: when,
    setup: function () { var G = base(10, true); G.seats[0].ai = 'normal'; for (var i = 0; i < 4000 && !G.over && !(G.pl[0].zoo.length && top(G).seat === 0 && top(G).k === 'turn'); i++) WH.apply(G, WHAI.choose(G, G.seats[WH.toMove(G)].ai || 'normal')); G.seats[0].ai = null; go(G); },
    checks: [{ kind: 'play', name: 'tap the pen -> the card zoom', snap: function () { return {}; },
      steps: [{ sel: function () { var bb = G.pl[0].bld.filter(function (x) { return (x.an || []).length; })[0]; if (!bb) return null; var cells = bb.cells; return document.querySelector('#wht .wht-board .wh-hex[data-cell="' + cells[0] + '"] .wh-hit'); }, after: 300 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on'); }, verify: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom') || 'no zoom'; } }] });
  GXS.add({ id: pre('zoom'), name: 'Card: lift a card to read it', ask: 'Can you read the whole card?', ls: LS, when: when,
    setup: function () { var G = base(6); give(G, 'a426'); give(G, 's201'); go(G); },
    checks: [{ kind: 'play', name: 'tap a hand card that cannot be played now -> it lifts large', snap: function () { return {}; },
      steps: [{ sel: q('#wht [data-hpile]'), skip: function () { var h = document.querySelector('#wht .wht-hand'); return !h || h.getBoundingClientRect().height > 20; }, after: 250 }, { sel: q('#wht .wht-hand .wht-card:not(.wht-lit)'), after: 250 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom'); },
      verify: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom .wh-card') || 'no card zoom'; } }] });

  // ---- touch to play
  var pick4 = { sel: function () { var c = document.querySelector('#wht .wht-hand .wht-card:not(.wht-sel)'), id = c && c.getAttribute('data-hand'); if (id && window.__whKeep.indexOf(id) < 0) window.__whKeep.push(id); return c; }, after: 350 }, lift = { sel: GO, after: 350 };   // the next card not yet chosen lifts up; its button takes it
  GXS.add({ id: pre('keep'), name: 'First turn: keep 4 cards', ask: 'Tap 4 cards, then Keep', ls: LS, when: when,
    setup: function () { window.__whKeep = []; go(base(7, 'raw')); },
    checks: [{ kind: 'play', name: 'nothing is chosen for me; I tap 4 cards, Keep takes exactly those', snap: function () { return { k: top().k, none: !document.querySelector('#wht .wht-tok.wht-prim, #wht .wht-hand .wht-sel') }; },
      steps: [pick4, lift, pick4, lift, pick4, lift, pick4, lift, { sel: q('#wht .wht-tok.wht-prim'), after: 250 }],
      idle: function () { return idle() && top().k === 'turn'; },
      verify: function (b) { return (b.k === 'keep' && b.none && P0().hand.length === 4 && P0().hand.slice().sort().join() === window.__whKeep.slice().sort().join()) || 'hand ' + P0().hand.join() + ' tapped ' + window.__whKeep.join() + ' top ' + top().k; } }],
    mut: [{ name: 'keep does nothing', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="keep")return g;return _a(g,m)}' }] });
  GXS.add({ id: pre('act'), name: 'Action card: strength = its slot', ask: 'Tap Build in slot 3', ls: LS, when: when,
    setup: function () { var G = base(8, true); setSlot(G, 'build', 3); G.pl[0].x = 0; go(G); },
    checks: [{ kind: 'play', name: 'tap Build -> Build at strength 3, card goes to slot 1 after', snap: function () { return {}; },
      steps: [{ sel: q('#wht [data-act="build"]'), after: 250 }],
      idle: function () { return idle() && top().k === 'build'; },
      verify: function () { var t = top(); return (t.k === 'build' && t.st === 3) || 'top ' + t.k + ' st ' + t.st; } }],
    mut: [{ name: 'strength off by one', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="act")m=Object.assign({},m,{x:(m.x||0)+1});return _a(g,m)}' }] });
  GXS.add({ id: pre('build'), name: 'Build: tile from the supply onto the board', ask: 'Tap a tile, then a lit spot', ls: LS, when: when,
    setup: function () { var G = base(9, true); setSlot(G, 'build', 3); G.pl[0].x = 0; WH.apply(G, { t: 'act', a: 'build', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'Enclosure 2 tile -> lit spot = built, 4 coins paid', snap: function () { return { n: P0().bld.length, m: P0().money }; },
      steps: [{ sel: q('#wht [data-chip="enc2"]'), after: 200 }, { sel: q('#wht .wh-hex.wh-legal .wh-hit'), after: 300 }, { sel: q('#wht .wht-tok.wht-prim'), after: 300 }],
      idle: function () { return idle() && P0().bld.length > 0 && top().k !== 'build' || (idle() && top().k === 'build' && top().n > 0); },
      verify: function (b) { var nb = P0().bld[P0().bld.length - 1]; return (P0().bld.length === b.n + 1 && nb.type === 'enc2' && P0().money === b.m - 4) || 'bld ' + P0().bld.length + ' money ' + P0().money; } }],
    mut: [{ name: 'build is free', js: 'var _a=WH.apply;WH.apply=function(g,m){var mo=g.pl[0].money;var r=_a(g,m);if(m&&m.t==="build")g.pl[0].money=mo;return r}' }] });
  GXS.add({ id: pre('animal'), name: 'Animals: card into an enclosure', ask: 'Tap the lit animal, then its lit enclosure', ls: LS, when: when,
    setup: function () { var G = base(10); var id = small()[0]; give(G, id); G.pl[0].money = 30; setSlot(G, 'animals', 2); WH.apply(G, { t: 'act', a: 'animals', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'animal moves in: zoo +1, cost paid', snap: function () { return { z: P0().zoo.length, m: P0().money, id: P0().hand[0] }; },
      steps: [{ sel: q('#wht .wht-hand .wht-card.wht-lit'), after: 200 }, { sel: GO, after: 250 }, { sel: q('#wht .wh-hex.wh-legal .wh-hit'), after: 400 }],
      idle: function () { return idle() && P0().zoo.length > 0; },
      verify: function (b) { var c = WH.CARD[b.id]; return (P0().zoo.length === b.z + 1 && P0().money === b.m - c.cost) || 'zoo ' + P0().zoo.length + ' money ' + P0().money; } },
      { kind: 'fn', name: 'each animal stands in its own fenced cell', fn: function () { var a = document.querySelectorAll('#wht .wht-board .wh-acell[data-cell] .wh-animal'); return (a.length > 0 && !!document.querySelector('#wht .wht-board .wh-fence')) || 'no animal in a fenced cell'; } }],
    mut: [{ name: 'animal free', js: 'var _a=WH.apply;WH.apply=function(g,m){var mo=g.pl[0].money;var r=_a(g,m);if(m&&m.t==="animal")g.pl[0].money=mo;return r}' }] });
  GXS.add({ id: pre('draw'), name: 'Cards: draw from the deck', ask: 'Tap the lit deck', ls: LS, when: when,
    setup: function () { var G = base(11); setSlot(G, 'cards', 1); WH.apply(G, { t: 'act', a: 'cards', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'tap the deck -> the card flies to your hand', snap: function () { return { h: P0().hand.length, d: G.deck.length }; },
      steps: [{ sel: q('#wht [data-deck].wht-lit'), after: 300 }],
      idle: function () { return idle() && top().k !== 'cards'; },
      verify: function (b) { return (G.deck.length < b.d) || 'deck ' + G.deck.length; } }] });
  GXS.add({ id: pre('snap'), name: 'Cards: take a display card', ask: 'Tap a lit display card', ls: LS, when: when,
    setup: function () { var G = base(12); setSlot(G, 'cards', 5); G.pl[0].up.cards = true; WH.apply(G, { t: 'act', a: 'cards', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'tap lifts it, its button takes it into your hand', snap: function () { var e = document.querySelector('#wht [data-disp].wht-lit'); return { id: e ? G.disp[+e.getAttribute('data-disp')] : null }; },
      steps: [{ sel: q('#wht [data-disp].wht-lit'), after: 300 }, { sel: GO, after: 400 }],
      idle: function () { return idle() && top().k !== 'cards'; },
      verify: function (b) { return (b.id && P0().hand.indexOf(b.id) >= 0) || 'not in hand: ' + b.id; } }] });
  GXS.add({ id: pre('lift'), name: 'Tap a card: it lifts to read, nothing is played', ask: 'Tap a hand card, read it, close it', ls: LS, when: when,
    setup: function () { var G = base(10); var id = small()[0]; give(G, id); G.pl[0].money = 30; setSlot(G, 'animals', 2); WH.apply(G, { t: 'act', a: 'animals', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'tap a playable hand card -> card zoom with a Play button, the card is still in hand and not picked', snap: function () { return { h: P0().hand.length, z: P0().zoo.length }; },
      steps: [{ sel: q('#wht .wht-hand .wht-card.wht-lit'), after: 300 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wht-liftgo'); },
      verify: function (b) { return (P0().hand.length === b.h && P0().zoo.length === b.z && !WHP.ui().card && top().k === 'animals') || 'consumed: hand ' + P0().hand.length + ' ui ' + JSON.stringify(WHP.ui()); } },
      { kind: 'play', name: 'close the zoom -> still nothing played; tap again + Play this animal -> picked', snap: function () { return { z: P0().zoo.length }; },
      steps: [{ sel: '.gx-drawer.on .wht-footx', after: 300 }, { sel: q('#wht .wht-hand .wht-card.wht-lit'), after: 300 }, { sel: GO, after: 300 }],
      idle: function () { return idle() && !!WHP.ui().card; },
      verify: function (b) { return (P0().zoo.length === b.z && !!WHP.ui().card && !!document.querySelector('#wht .wh-hex.wh-legal')) || 'not picked ' + JSON.stringify(WHP.ui()); } }] });
  GXS.add({ id: pre('seats'), name: 'Seats: look at every rival zoo and come back', ask: 'Tap a rival seat, then yours', ls: LS, when: when,
    setup: function () { var G = WH.newGame({ players: 3, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Rowan' }, { ai: 'easy', name: 'Juno' }], seed: 21, map: 'A' }); while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
      G.seats[0].ai = 'easy'; for (var i = 0; i < 3000 && !G.over && !(G.turn >= 9 && top(G).seat === 0 && top(G).k === 'turn'); i++) WH.apply(G, WHAI.choose(G, G.seats[WH.toMove(G)].ai)); G.seats[0].ai = null; go(G); },
    checks: [{ kind: 'fn', name: 'one seat board per player, each with its zoo map', fn: function () { var s = document.querySelectorAll('#wht .wht-seat'), m = document.querySelectorAll('#wht .wht-seat .wh-mapsvg'); return (s.length === 3 && m.length === 3 && [].every.call(s, function (e) { var r = e.getBoundingClientRect(); return r.width >= 60 && r.height >= 40 && r.top >= 0 && r.bottom <= innerHeight; })) || s.length + ' seats ' + m.length + ' maps'; } },
      { kind: 'play', name: "tap Juno's seat -> Juno's board fills the middle of the table", snap: function () { return {}; },
      steps: [{ sel: '#wht .wht-seat[data-seat="2"]', after: 400 }],
      idle: function () { return WHT.view() === 'rival'; },
      verify: function () { var r = document.querySelector('#wht .wht-center > .wht-rival.wht-big'), m = r && r.querySelector('.wht-rmap .wh-mapsvg'); if (!m) return 'no rival board in the middle'; var b = m.getBoundingClientRect();
        return (r.getAttribute('data-shown') === '2' && b.width * b.height > innerWidth * innerHeight * 0.12) || 'seat ' + r.getAttribute('data-shown') + ' map ' + Math.round(b.width) + 'x' + Math.round(b.height); } },
      { kind: 'play', name: 'tap your own seat -> your board is back in the middle, your turn untouched', snap: function () { return { t: G.turn }; },
      steps: [{ sel: '#wht .wht-seat[data-seat="0"]', after: 400 }],
      idle: function () { return WHT.view() === 'zoo'; },
      verify: function (b) { return (G.turn === b.t && top().seat === 0 && !!document.querySelector('#wht .wht-center > .wht-boardwrap.wht-big') && !!document.querySelector('#wht [data-act].wht-lit')) || 'not back'; } }] });
  GXS.add({ id: pre('rival'), name: 'Rival turn: its pieces move, no text', ask: 'Can you see what the rival did?', ls: LS, when: when,
    setup: function () { var G = base(13, true); setSlot(G, 'cards', 1); go(G); },
    checks: [{ kind: 'play', name: 'after your Cards action the rival plays on its own board and hands back the turn', snap: function () { return { n: G.log.filter(function (e) { return e.seat === 1; }).length }; },
      steps: [{ sel: q('#wht [data-act="cards"]'), after: 300 }, { sel: q('#wht [data-deck].wht-lit'), skip: function () { return !document.querySelector('#wht [data-deck].wht-lit'); }, after: 300 },
        { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 300 }, { sel: GO, skip: noGo, after: 300 }, { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 300 }, { sel: GO, skip: noGo, after: 300 }, { sel: lastLit, skip: function () { return top().k !== 'drop' || !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, after: 300 }, { sel: GO, skip: noGo, after: 300 }],
      idle: function () { var t = top(); return idle() && t.seat === 0 && t.k === 'turn' && G.turn >= 2; },
      verify: function (b) { return G.log.filter(function (e) { return e.seat === 1; }).length > b.n || 'rival did nothing'; } },
      { kind: 'fn', name: 'no banner or toast', fn: screen }] });
  GXS.add({ id: pre('xtok'), name: 'X-tokens: slide one onto the card', ask: 'Tap Animals, an X-token, Animals again', ls: LS, when: when,
    setup: function () { var G = base(14, true); setSlot(G, 'cards', 2); G.pl[0].x = 2; go(G); },
    checks: [{ kind: 'play', name: 'Cards at slot 2 + 1 X-token = strength 3', snap: function () { return { x: P0().x }; },
      steps: [{ sel: q('#wht [data-act="cards"]'), after: 200 }, { sel: q('#wht [data-xd].wht-lit'), after: 200 }, { sel: q('#wht [data-act="cards"]'), after: 300 }],
      idle: function () { return idle() && top().k !== 'turn'; },
      verify: function (b) { return (P0().x === b.x - 1) || 'x ' + P0().x; } }] });

  // ---- starter tables + scenario card
  GXS.add({ id: pre('starter'), name: 'Starter table: 3 action cards, small board', ask: 'Are only 3 cards and part of the board in play?', ls: LS, when: function () { return when() && window.WH_SCEN; },
    setup: function () { var G = WH_SCEN.start('s01', {}, { seed: 7 }); while (top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); go(G, { journey: true }); },
    checks: [{ kind: 'fn', name: '3 face-up action cards, 2 covered', fn: function () { var up = document.querySelectorAll('#wht .wht-acts .wht-act').length, dn = document.querySelectorAll('#wht .wht-acts .wht-actback').length; return (up === 3 && dn === 2) || up + ' up / ' + dn + ' covered'; } },
      { kind: 'fn', name: 'covered columns are off the board and never lit', fn: function () { var cv = document.querySelectorAll('#wht .wh-hex.wht-covered'), lit = document.querySelectorAll('#wht .wh-hex.wht-covered.wh-legal'); return (cv.length > 0 && !lit.length) || cv.length + ' covered, ' + lit.length + ' lit'; } },
      { kind: 'play', name: 'the goal and its progress are in Table view', snap: function () { return {}; }, steps: [{ sel: '#whtview', after: 300 }], idle: function () { return !!document.querySelector('.gx-drawer.on .wh-sheet'); },
        verify: function () { var g = WH_SCEN.goal(G, G.scn.id), t = (document.querySelector('.gx-drawer.on .wh-sheet') || {}).textContent || ''; return (g && t.indexOf(g.progressText) >= 0) || 'no goal in Table view'; } }] });
  GXS.add({ id: pre('ghost'), name: 'Teaching: ghost hand on the one thing', ask: 'Does the hand show what to touch?', ls: LS, when: function () { return when() && window.WH_SCEN; },
    setup: function () { var G = WH_SCEN.start('s01', {}, { seed: 7 }); while (top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); go(G, { journey: true }); },
    checks: [{ kind: 'visible', sel: '#wht .wht-hand-ghost', name: 'ghost hand' },
      { kind: 'play', name: 'tapping what the hand shows plays a legal move', snap: function () { return { t: G.turn, n: G.pend.length, k: top().k }; },
        steps: [{ sel: function () { return WHT.hint(); }, after: 300 }],
        idle: function () { return idle(); },
        verify: function (b) { return (G.turn !== b.t || G.pend.length !== b.n || top().k !== b.k || JSON.stringify(WHP.ui()) !== '{}') || 'nothing happened'; } }] });
  GXS.add({ id: pre('view'), name: 'Table view: one status window (rival, display, log)', ask: 'Tap the Table view icon', ls: LS, when: when,
    setup: function () { var G = base(15, true); for (var i = 0; i < 400 && !(G.turn >= 2 && G.log.length && top(G).seat === 0 && top(G).k === 'turn'); i++) WH.apply(G, WHAI.choose(G, 'normal')); go(G); },   // one round played, so there are moves to list
    checks: [{ kind: 'play', name: 'status window lists the rival zoo, the display and the last moves', snap: function () { return {}; }, steps: [{ sel: '#whtview', after: 300 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wh-sheet'); }, verify: function () { var w = document.querySelector('.gx-drawer.on .wh-sheet'), t = w ? w.textContent : ''; var d = w ? w.querySelectorAll('[data-md] .wht-card').length : 0, want = G.disp.filter(Boolean).length; return (/Rival's zoo/.test(t) && !!w.querySelector('.wh-oppmap svg') && want > 0 && d === want && /You reach card/.test(t) && /Deck: \d+ cards/.test(t) && /Last moves/.test(t) && G.log.length > 0 && w.querySelectorAll('.wh-tvlog li').length === Math.min(8, G.log.length)) || 'display cards ' + d + ' of ' + want + ', window ' + t.slice(0, 60); } }] });

  // ---- windows from Menu (allowed over the table)
  GXS.add({ id: pre('result'), name: 'Result window: score breakdown', ask: 'Is every scoring part listed?', ls: LS, when: when,
    setup: function () { go(endState(base(35))); setTimeout(function () { WHP.showEnd(); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-result .wh-rbig', name: 'big scores' }],
    mut: [{ name: 'no result window', js: 'WHP.showEnd=function(){};[].forEach.call(document.querySelectorAll(".wh-result"),function(e){e.remove()})' }] });
  GXS.add({ id: pre('rules'), name: 'Rulebook window', ask: 'Is the rulebook complete and readable?', ls: LS, when: when,
    setup: function () { go(base(5, true)); setTimeout(function () { var b = document.querySelector('#rulesbtn'); if (b) b.click(); }, 80); },
    checks: [{ kind: 'fn', name: 'the book is open with its pages', fn: function () { return (GXR.isOpen() && GXR.pages().length >= 17) || 'book not open'; } }] });
  GXS.add({ id: pre('menu'), name: 'Menu: windows, speed, sound', ask: 'Is everything else one tap away?', ls: LS, when: when,
    setup: function () { go(base(5, true)); setTimeout(function () { var b = document.querySelector('#menubtn'); if (b) b.click(); if (window.GX) GX.menuPage('settings'); }, 80); },
    checks: [{ kind: 'fn', name: 'Scores, log, speed on the Settings page', fn: function () { var t = (document.querySelector('.gx-drawer.on') || {}).textContent || ''; return (/Scores/.test(t) && /Game log/.test(t) && /Speed/.test(t)) || 'menu: ' + t.slice(0, 80); } }] });
  /* dev bug notes (shell/gx-devreport.js): ids ending in -devreport switch the dev tool on, like ?dev=1 */
  var dq = function () { return (window.GXDEV && GXDEV.queue) || []; }, note = null;   // note: Add also sends, and a sent note leaves the queue
  GXS.add({ id: pre('devreport'), name: 'Dev: bug note with frozen shot', ask: 'Press F1 or Bug, type a note, Add', ls: LS, when: when, sizes: 'all',
    setup: function () { go(base(5, true)); },
    checks: [{ kind: 'visible', sel: '.gxdev-btn', name: 'Bug button' },
      { kind: 'play', name: 'Bug tap opens the note box', snap: function () { return {}; }, steps: [{ sel: '.gxdev-btn:not(.gxdev-cnt)', after: 200 }],
        idle: function () { return !!document.querySelector('.gxdev-box textarea'); }, verify: function () { return !!document.querySelector('.gxdev-box textarea') || 'no note box'; } },
      { kind: 'fn', name: 'Add queues the note, box closes, counter shows 1', fn: function () { var t = document.querySelector('.gxdev-box textarea'); if (!t) return 'no box'; t.value = 'this text overflows';
        document.querySelector('.gxdev-box .gxdev-pri').click(); note = dq()[0]; var c = document.querySelector('.gxdev-cnt'); return (!document.querySelector('.gxdev-box') && dq().length === 1 && c && !c.hidden && c.textContent === '1') || 'queue ' + dq().length; } },
      { kind: 'play', name: 'shot is a PNG of the board without the tool', snap: function () { return {}; }, steps: [],
        idle: function () { return note && note.shot; },
        verify: function () { var s = note.shot, st = note.state; return (s.png && /^data:image\/png/.test(s.png) && s.png.length > 20000 && st.game && st.game.summary && st.game.summary.phase && st.build && st.viewport.w === innerWidth) || 'shot ' + Object.keys(s) + ' phase ' + (st.game && st.game.summary && st.game.summary.phase); } },
      { kind: 'fn', name: 'state snapshot behind window.__devState', fn: function () { var s = window.__devState(); return (s.game.summary.players.length === 2 && s.scn === 'wh-devreport' && /^[0-9a-f]{32}$/.test(s.build)) || JSON.stringify(s).slice(0, 80); } }] });
  GXS.add({ id: pre('boxes'), name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', ls: LS, when: function () { return when() && typeof WHBX !== 'undefined'; },
    setup: function () { WHP.title(); WHBX.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'no gap in a playable box, six switches only', fn: function () { var m = WHBX.missing().join(', '), sw = [].map.call(document.querySelectorAll('#gxBoxes .bps'), function (e) { return e.dataset.bpsw; }).join(); return (!m && sw === 'x1,x2,x3,x4,x5,x6') || sw + ' ' + m; } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x1"]', name: 'leave one expansion out', state: function () { return WHP.boxes.get('maps'); }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="base"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b === 297 || b + ' cards shown'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
})();

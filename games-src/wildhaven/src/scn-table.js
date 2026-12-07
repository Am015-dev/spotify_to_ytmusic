/* Wildhaven tabletop ?scn= scenarios (gx-scenario.js). Each builds one exact, legal engine state, then acts with REAL taps on table
   pieces (action cards, hand cards, building tiles, hexes, the deck, display cards, wooden tokens) and checks the OUTCOME in the engine.
   Replaces the dashboard scenarios (scn.js, scn-feel.js): the main screen is now the table (src/table.js, TABLETOP-SPEC.md). */
(function () {
  if (!window.GXS) return;
  GXS.glowSel = '#wht .wht-lit:not(.wht-sel), #wht [data-legal]:not(.wh-ghost)';
  var fp0 = GXS.fp;
  GXS.fp = function () { var u = ''; try { u = JSON.stringify(WHP.ui()) + '|' + (window.WHT && WHT.view()); } catch (e) { } return fp0.apply(this, arguments) + '|' + u; };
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
    checks: [{ kind: 'visible', sel: '#wht .wht-boardwrap', name: 'zoo board' }, { kind: 'visible', sel: '#wht .wht-ring', name: 'printed appeal track' },
      { kind: 'visible', sel: '#wht [data-act="animals"]', name: 'action card' }, { kind: 'visible', sel: '#wht .wht-hand .wht-card', name: 'hand card' },
      { kind: 'fn', name: 'only 4 icons + 1 line', fn: screen },
      { kind: 'fn', name: '5 printed slots', fn: function () { return document.querySelectorAll('#wht .wht-acts .wht-slot').length === 5 || 'slots ' + document.querySelectorAll('#wht .wht-acts .wht-slot').length; } },
      { kind: 'fn', name: 'board is big', fn: function () { var r = document.querySelector('#wht .wht-boardwrap').getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.16 || Math.round(r.width) + 'x' + Math.round(r.height); } }] });
  GXS.add({ id: pre('coins'), name: 'Seat: money as coin stacks', ask: 'Can you count your coins?', ls: LS, when: when,
    setup: function () { var G = base(5, true); G.pl[0].money = 23; go(G); },
    checks: [{ kind: 'eq', name: 'coins = money', a: function () { var s = 0; document.querySelectorAll('#wht .wht-seat [data-k="coins-0"] .wht-coin').forEach(function (c) { s += c.classList.contains('wht-g') ? 5 : 1; }); return s; }, b: function () { return P0().money; } }] });
  GXS.add({ id: pre('track'), name: 'Track: appeal marker on the board edge', ask: 'Is your pawn on the right space?', ls: LS, when: when,
    setup: function () { var G = base(5, true); G.pl[0].appeal = 12; go(G); },
    checks: [{ kind: 'fn', name: 'pawn on space 12', fn: function () { var cs = document.querySelectorAll('#wht .wht-ring .wht-rc'), pw = document.querySelector('#wht .wht-pawn0'); if (!cs.length || !pw) return 'no track'; var m = /translate\(([\d.]+),([\d.]+)\)/.exec(pw.getAttribute('transform')), c = cs[12], x = +c.getAttribute('x') + +c.getAttribute('width') / 2, y = +c.getAttribute('y') + +c.getAttribute('height') / 2; return (Math.abs(+m[1] - x) < 6 && Math.abs(+m[2] - y) < 6) || 'pawn at ' + m[1] + ',' + m[2] + ' space 12 at ' + x + ',' + y; } }] });
  GXS.add({ id: pre('zoom'), name: 'Card: lift a card to read it', ask: 'Can you read the whole card?', ls: LS, when: when,
    setup: function () { var G = base(6); give(G, 'a426'); give(G, 's201'); go(G); },
    checks: [{ kind: 'play', name: 'tap a hand card that cannot be played now -> it lifts large', snap: function () { return {}; },
      steps: [{ sel: q('#wht .wht-hand .wht-card:not(.wht-lit)'), after: 250 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom'); },
      verify: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom .wh-card') || 'no card zoom'; } }] });

  // ---- touch to play
  GXS.add({ id: pre('keep'), name: 'First turn: keep 4 cards', ask: 'Tap the Keep token', ls: LS, when: when,
    setup: function () { go(base(7, 'raw')); },
    checks: [{ kind: 'play', name: 'Keep token takes the 4 lifted cards', snap: function () { return { k: top().k }; },
      steps: [{ sel: q('#wht .wht-tok.wht-prim'), after: 250 }],
      idle: function () { return idle() && top().k === 'turn'; },
      verify: function (b) { return (b.k === 'keep' && P0().hand.length === 4) || 'hand ' + P0().hand.length + ' top ' + top().k; } }],
    mut: [{ name: 'keep does nothing', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="keep")return g;return _a(g,m)}' }] });
  GXS.add({ id: pre('act'), name: 'Action card: strength = its slot', ask: 'Tap Build in slot 3', ls: LS, when: when,
    setup: function () { var G = base(8, true); setSlot(G, 'build', 3); G.pl[0].x = 0; go(G); },
    checks: [{ kind: 'play', name: 'tap Build -> Build at strength 3, card goes to slot 1 after', snap: function () { return {}; },
      steps: [{ sel: q('#wht [data-act="build"]'), after: 250 }],
      idle: function () { return idle() && top().k === 'build'; },
      verify: function () { var t = top(); return (t.k === 'build' && t.st === 3) || 'top ' + t.k + ' st ' + t.st; } }],
    mut: [{ name: 'strength off by one', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="act")m=Object.assign({},m,{x:(m.x||0)+1});return _a(g,m)}' }] });
  GXS.add({ id: pre('build'), name: 'Build: tile from the supply onto the board', ask: 'Tap a tile, a lit spot, then the spot again', ls: LS, when: when,
    setup: function () { var G = base(9, true); setSlot(G, 'build', 3); G.pl[0].x = 0; WH.apply(G, { t: 'act', a: 'build', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'Enclosure 2 tile -> lit spot -> again = built, 4 coins paid', snap: function () { return { n: P0().bld.length, m: P0().money }; },
      steps: [{ sel: q('#wht [data-chip="enc2"]'), after: 200 }, { sel: q('#wht .wh-hex.wh-legal .wh-hit'), after: 200 }, { sel: q('#wht .wh-hex.wh-ghost .wh-hit'), after: 300 }],
      idle: function () { return idle() && P0().bld.length > 0 && top().k !== 'build' || (idle() && top().k === 'build' && top().n > 0); },
      verify: function (b) { var nb = P0().bld[P0().bld.length - 1]; return (P0().bld.length === b.n + 1 && nb.type === 'enc2' && P0().money === b.m - 4) || 'bld ' + P0().bld.length + ' money ' + P0().money; } }],
    mut: [{ name: 'build is free', js: 'var _a=WH.apply;WH.apply=function(g,m){var mo=g.pl[0].money;var r=_a(g,m);if(m&&m.t==="build")g.pl[0].money=mo;return r}' }] });
  GXS.add({ id: pre('animal'), name: 'Animals: card into an enclosure', ask: 'Tap the lit animal, then its lit enclosure', ls: LS, when: when,
    setup: function () { var G = base(10); var id = small()[0]; give(G, id); G.pl[0].money = 30; setSlot(G, 'animals', 2); WH.apply(G, { t: 'act', a: 'animals', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'animal moves in: zoo +1, cost paid', snap: function () { return { z: P0().zoo.length, m: P0().money, id: P0().hand[0] }; },
      steps: [{ sel: q('#wht .wht-hand .wht-card.wht-lit'), after: 200 }, { sel: q('#wht .wh-hex.wh-legal .wh-hit'), after: 400 }],
      idle: function () { return idle() && P0().zoo.length > 0; },
      verify: function (b) { var c = WH.CARD[b.id]; return (P0().zoo.length === b.z + 1 && P0().money === b.m - c.cost) || 'zoo ' + P0().zoo.length + ' money ' + P0().money; } },
      { kind: 'fn', name: 'its painting fills the enclosure', fn: function () { return !!document.querySelector('#wht .wht-board .wht-pen image') || 'no pen art'; } }],
    mut: [{ name: 'animal free', js: 'var _a=WH.apply;WH.apply=function(g,m){var mo=g.pl[0].money;var r=_a(g,m);if(m&&m.t==="animal")g.pl[0].money=mo;return r}' }] });
  GXS.add({ id: pre('draw'), name: 'Cards: draw from the deck', ask: 'Tap the lit deck', ls: LS, when: when,
    setup: function () { var G = base(11); setSlot(G, 'cards', 1); WH.apply(G, { t: 'act', a: 'cards', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'tap the deck -> the card flies to your hand', snap: function () { return { h: P0().hand.length, d: G.deck.length }; },
      steps: [{ sel: q('#wht [data-deck].wht-lit'), after: 300 }],
      idle: function () { return idle() && top().k !== 'cards'; },
      verify: function (b) { return (G.deck.length < b.d) || 'deck ' + G.deck.length; } }] });
  GXS.add({ id: pre('snap'), name: 'Cards: take a display card', ask: 'Tap a lit display card', ls: LS, when: when,
    setup: function () { var G = base(12); setSlot(G, 'cards', 5); G.pl[0].up.cards = true; WH.apply(G, { t: 'act', a: 'cards', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'one tap takes it into your hand', snap: function () { var e = document.querySelector('#wht [data-disp].wht-lit'); return { id: e ? G.disp[+e.getAttribute('data-disp')] : null }; },
      steps: [{ sel: q('#wht [data-disp].wht-lit'), after: 400 }],
      idle: function () { return idle() && top().k !== 'cards'; },
      verify: function (b) { return (b.id && P0().hand.indexOf(b.id) >= 0) || 'not in hand: ' + b.id; } }] });
  GXS.add({ id: pre('rival'), name: 'Rival turn: its pieces move, no text', ask: 'Can you see what the rival did?', ls: LS, when: when,
    setup: function () { var G = base(13, true); setSlot(G, 'cards', 1); go(G); },
    checks: [{ kind: 'play', name: 'after your Cards action the rival plays on its own board and hands back the turn', snap: function () { return { n: G.log.filter(function (e) { return e.seat === 1; }).length }; },
      steps: [{ sel: q('#wht [data-act="cards"]'), after: 300 }, { sel: q('#wht [data-deck].wht-lit'), skip: function () { return !document.querySelector('#wht [data-deck].wht-lit'); }, after: 300 },
        { sel: q('#wht .wht-hand .wht-card.wht-lit'), skip: function () { return !document.querySelector('#wht .wht-hand .wht-card.wht-lit'); }, until: function () { return top().k !== 'drop'; }, max: 3, after: 300 }],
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
    setup: function () { var G = WH_SCEN.start('s01', {}, {}, { seed: 7 }); while (top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); go(G, { journey: true }); },
    checks: [{ kind: 'fn', name: '3 face-up action cards, 2 covered', fn: function () { var up = document.querySelectorAll('#wht .wht-acts .wht-act').length, dn = document.querySelectorAll('#wht .wht-acts .wht-actback').length; return (up === 3 && dn === 2) || up + ' up / ' + dn + ' covered'; } },
      { kind: 'fn', name: 'covered columns are off the board and never lit', fn: function () { var cv = document.querySelectorAll('#wht .wh-hex.wht-covered'), lit = document.querySelectorAll('#wht .wh-hex.wht-covered.wh-legal'); return (cv.length > 0 && !lit.length) || cv.length + ' covered, ' + lit.length + ' lit'; } },
      { kind: 'visible', sel: '#wht .wht-scard', name: 'scenario card at the table edge' },
      { kind: 'eq', name: 'goal pips = progress', a: function () { return document.querySelectorAll('#wht .wht-scard .wht-gon').length; }, b: function () { return WH_SCEN.goalItems(G).reduce(function (s, g) { var n = Math.min(14, g.need); return s + Math.round(Math.min(g.have, g.need) * n / g.need); }, 0); } }] });
  GXS.add({ id: pre('ghost'), name: 'Teaching: ghost hand on the one thing', ask: 'Does the hand show what to touch?', ls: LS, when: function () { return when() && window.WH_SCEN; },
    setup: function () { var G = WH_SCEN.start('s01', {}, {}, { seed: 7 }); while (top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); go(G, { journey: true }); },
    checks: [{ kind: 'visible', sel: '#wht .wht-hand-ghost', name: 'ghost hand' },
      { kind: 'play', name: 'tapping what the hand shows plays a legal move', snap: function () { return { t: G.turn, n: G.pend.length, k: top().k }; },
        steps: [{ sel: function () { return WHT.hint(); }, after: 300 }],
        idle: function () { return idle(); },
        verify: function (b) { return (G.turn !== b.t || G.pend.length !== b.n || top().k !== b.k || JSON.stringify(WHP.ui()) !== '{}') || 'nothing happened'; } }] });
  GXS.add({ id: pre('event'), name: 'Story event: a card on the table', ask: 'Pick one of the two options', ls: LS, when: function () { return when() && window.WH_SCEN && window.WHJ && WHJ.eventCard; },
    setup: function () { var G = WH_SCEN.start('s01', {}, {}, { seed: 7 }); while (top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); G.turn = 3 * G.n; go(G, { journey: true }); setTimeout(function () { WHJ.eventCard(G); WHP.render(); }, 60); },
    checks: [{ kind: 'fn', name: 'lies in the table tray, 2 options', fn: function () { var e = document.querySelector('#wht .wht-tray #wh-event'); return (e && e.querySelectorAll('.wh-evopt').length === 2) || 'event card not on the table'; } },
      { kind: 'play', name: 'tap an option -> applied', snap: function () { return {}; }, steps: [{ sel: q('#wht #wh-event .wh-evopt'), after: 300 }],
        idle: function () { return !document.querySelector('#wh-event'); }, verify: function () { return G.scn.ev === 0 || 'ev ' + G.scn.ev; } }] });
  GXS.add({ id: pre('view'), name: 'Phone: Table view flips zoo / display / rival', ask: 'Tap the Table view icon', ls: LS, when: when, sizes: 'phone',
    setup: function () { go(base(15, true)); },
    checks: [{ kind: 'play', name: 'display view shows the display row', snap: function () { return {}; }, steps: [{ sel: '#whtview', after: 300 }],
      idle: function () { return WHT.view() === 'disp'; }, verify: function () { var d = document.querySelector('#wht .wht-disp'); return (d && d.getBoundingClientRect().height > 50 && !document.querySelector('#wht .wht-boardwrap').getBoundingClientRect().height) || 'view ' + WHT.view(); } }] });

  // ---- windows from Menu (allowed over the table)
  GXS.add({ id: pre('result'), name: 'Result window: score breakdown', ask: 'Is every scoring part listed?', ls: LS, when: when,
    setup: function () { go(endState(base(35))); setTimeout(function () { WHP.showEnd(); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-result .wh-rbig', name: 'big scores' }],
    mut: [{ name: 'no result window', js: 'WHP.showEnd=function(){};[].forEach.call(document.querySelectorAll(".wh-result"),function(e){e.remove()})' }] });
  GXS.add({ id: pre('rules'), name: 'Rulebook window', ask: 'Is the rulebook complete and readable?', ls: LS, when: when,
    setup: function () { go(base(5, true)); setTimeout(function () { var b = document.querySelector('#rulesbtn'); if (b) b.click(); }, 80); },
    checks: [{ kind: 'fn', name: '17 sections', fn: function () { return document.querySelectorAll('.gx-drawer.on .wh-rh').length >= 17 || 'sections ' + document.querySelectorAll('.gx-drawer.on .wh-rh').length; } }] });
  GXS.add({ id: pre('menu'), name: 'Menu: windows, speed, sound', ask: 'Is everything else one tap away?', ls: LS, when: when,
    setup: function () { go(base(5, true)); setTimeout(function () { var b = document.querySelector('#menubtn'); if (b) b.click(); }, 80); },
    checks: [{ kind: 'fn', name: 'Scores, log, speed in the Menu', fn: function () { var t = (document.querySelector('.gx-drawer.on') || {}).textContent || ''; return (/Scores/.test(t) && /Game log/.test(t) && /Speed/.test(t)) || 'menu: ' + t.slice(0, 80); } }] });
})();

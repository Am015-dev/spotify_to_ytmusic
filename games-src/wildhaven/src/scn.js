/* Wildhaven ?scn= scenarios (gx-scenario.js). Each builds one exact, legal engine state, then acts with REAL taps and checks the
   OUTCOME in the engine (PLAYBOOK A). Fixtures use only engine data; animals/sponsors in fixtures are real cards placed for the test. */
(function () {
  if (!window.GXS) return;
  var top = function (G) { return G.pend[G.pend.length - 1]; };
  var P0 = function () { return window.G && G.pl[0]; };
  function strip(G, id) { [G.deck, G.disc].forEach(function (a) { var k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); }); G.disp = G.disp.map(function (c) { return c === id ? null : c; }); G.pl.forEach(function (p) { p.hand = p.hand.filter(function (c) { return c !== id; }); }); }
  function give(G, id) { strip(G, id); G.pl[0].hand.push(id); }
  function zooAdd(G, id) { strip(G, id); G.pl[0].zoo.push(id); }
  function setSlot(G, kind, n) { var p = G.pl[0]; p.slots.splice(p.slots.indexOf(kind), 1); p.slots.splice(n - 1, 0, kind); }
  function base(seed, keepHand) {
    var G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Rival' }], seed: seed, map: 'A' });
    if (keepHand === 'raw') return G;
    while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
    if (!keepHand) { var p = G.pl[0]; p.hand.forEach(function (c) { G.disc.push(c); }); p.hand = []; }
    return G;
  }
  function go(G) { WHP.load(G, { noSave: true }); }
  var idle = function () { return window.WHP && WHP.idle(); };
  var human = function () { return window.G && !G.over && top(G).seat === 0; };
  var LS = { 'wh-speed': 'tap', 'wh-mute': '1' };
  var when = function () { return window.WHP && window.WH && window.WHAI; };
  var pre = function (n) { return 'wh-' + n; };
  // ---- looks
  GXS.add({ id: pre('board'), name: 'Board: your zoo', ask: 'Does the zoo fill the screen?', ls: LS, when: when,
    setup: function () { go(base(5, true)); },
    checks: [{ kind: 'visible', sel: '#wh-map svg', name: 'map' }, { kind: 'visible', sel: '.wh-act', name: 'action cards' }, { kind: 'visible', sel: '#wh-go', name: 'primary button' },
      { kind: 'eq', name: 'money shown', a: function () { return GXS.num('.wh-s-money .wh-sv'); }, b: function () { return P0().money; } },
      { kind: 'fn', name: 'map is big', fn: function () { var r = document.querySelector('#wh-map svg').getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.2 || 'map ' + Math.round(r.width) + 'x' + Math.round(r.height); } }] });
  GXS.add({ id: pre('zoom'), name: 'Card: read a card big', ask: 'Can you read the whole card?', ls: LS, when: when,
    setup: function () { var G = base(6); give(G, 'a426'); give(G, 's201'); give(G, 'p101'); go(G); setTimeout(function () { WHP.zoom('a426'); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-zoom .wh-card', name: 'big card' }, { kind: 'text', sel: '.wh-zoom .wh-ctext', re: /\w/, name: 'effect text' }, { kind: 'visible', sel: '.gx-drawer.on .gx-x', name: 'close X' }] });
  // ---- first turn: keep 4 of 8
  GXS.add({ id: pre('first'), name: 'First turn: keep 4 cards', ask: 'Keep four cards by tapping them', ls: LS, when: when,
    setup: function () { go(base(7, 'raw')); },
    checks: [{ kind: 'play', name: 'keep 4', snap: function () { return { k: top(G).k, n: P0().hand.length }; },
      steps: [{ sel: '#wh-hand .wh-card.wh-ok', until: function () { return top(G).k !== 'keep' || top(G).seat !== 0; }, max: 6, after: 150 }],
      idle: function () { return idle() && top(G).k === 'turn'; },
      verify: function (b, a) { return (b.k === 'keep' && P0().hand.length === 4 && top(G).k === 'turn') || 'hand ' + P0().hand.length + ' top ' + top(G).k; } }],
    mut: [{ name: 'keep does nothing', js: 'WHP.act=function(){}' }] });
  // ---- action card picker
  GXS.add({ id: pre('pick'), name: 'Action: pick Build', ask: 'Tap Build, then use it', ls: LS, when: when,
    setup: function () { var G = base(8); setSlot(G, 'build', 3); go(G); },
    checks: [{ kind: 'play', name: 'use Build at strength 3', snap: function () { return { slots: P0().slots.slice() }; },
      steps: [{ sel: '[data-act="build"]', after: 150 }, { sel: '#wh-go', after: 200 }],
      idle: function () { return idle() && top(G).k === 'build'; },
      verify: function (b, a) { var t = top(G); return (t.k === 'build' && t.st === 3) || 'top ' + t.k + ' st ' + t.st; } },
      { kind: 'text', sel: '#wh-prompt .wh-pline', re: /\w/, name: 'one prompt line' }],
    mut: [{ name: 'strength off by one', js: 'var _a=WHP.act;WHP.act=function(m){if(m&&m.t==="act")m=Object.assign({},m,{x:(m.x||0)+1});_a(m)}' }] });
  // ---- map placement
  GXS.add({ id: pre('place'), name: 'Map: build an enclosure', ask: 'Pick Enclosure 2, a glowing space, Build', ls: LS, when: when,
    setup: function () { var G = base(9); setSlot(G, 'build', 3); WH.apply(G, { t: 'act', a: 'build', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'build Enclosure 2', snap: function () { return { n: P0().bld.length, m: P0().money }; },
      steps: [{ sel: '[data-bld="enc2"]', after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 200 }],
      idle: idle,
      verify: function (b, a) { var p = P0(), nb = p.bld[p.bld.length - 1]; return (p.bld.length === b.n + 1 && nb.type === 'enc2' && nb.cells.length === 2 && p.money <= b.m - 4) || 'bld ' + p.bld.length + ' money ' + p.money; } }],
    mut: [{ name: 'hexes do not respond', js: 'document.addEventListener("click",function(e){if(e.target.closest(".wh-hex"))e.stopPropagation()},true)' }] });
  // ---- animal card
  GXS.add({ id: pre('animal'), name: 'Card: place an animal', ask: 'Place the wombat in your enclosure', ls: LS, when: when,
    setup: function () { var G = base(10); setSlot(G, 'animals', 2); give(G, 'a450'); WH.apply(G, { t: 'act', a: 'animals', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'place Burrow Wombat', snap: function () { return { m: P0().money, ap: P0().appeal }; },
      steps: [{ sel: '[data-hand="a450"]', after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', skip: function () { return !!WHP.ui().mv; }, after: 150 }, { sel: '#wh-go', after: 200 }],
      idle: idle,
      verify: function (b, a) { var p = P0(), c = WH.CARD.a450; return (p.zoo.indexOf('a450') >= 0 && p.money === b.m - c.cost && p.appeal === b.ap + c.ap) || 'zoo ' + p.zoo + ' money ' + p.money + ' appeal ' + p.appeal; } },
      { kind: 'eq', name: 'appeal shown', a: function () { return GXS.num('.wh-s-appeal .wh-sv'); }, b: function () { return P0().appeal; } }],
    mut: [{ name: 'free animals', js: 'WH.CARD.a450.cost=0' }] });
  // ---- sponsor card
  GXS.add({ id: pre('sponsor'), name: 'Card: play a sponsor', ask: 'Play a lit sponsor card', ls: LS, when: when,
    setup: function () { var G = base(31); setSlot(G, 'sponsors', 5); ['s223', 's225', 's261'].forEach(function (id) { give(G, id); }); WH.apply(G, { t: 'act', a: 'sponsors', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'play one sponsor', snap: function () { return { n: P0().spons.length, h: P0().hand.length }; },
      steps: [{ sel: '#wh-hand .wh-card.wh-ok', after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', skip: function () { return !!WHP.ui().mv; }, after: 150 }, { sel: '#wh-go', after: 250 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { var p = P0(); return (p.spons.length === b.n + 1) || 'sponsors ' + p.spons.length; } }],
    mut: [{ name: 'sponsor not played', js: 'var _a=WHP.act;WHP.act=function(m){if(m&&m.t==="sponsor")return;_a(m)}' }] });
  // ---- conservation project
  GXS.add({ id: pre('cons'), name: 'Association: support a project', ask: 'Support the project, gain conservation', ls: LS, when: when,
    setup: function () { var G = base(32); setSlot(G, 'assoc', 5); WH.DATA.animals.filter(function (a) { return a.cont.indexOf('ame') >= 0; }).slice(0, 3).forEach(function (a) { zooAdd(G, a.id); G.pl[0].appeal += a.ap; }); go(G); },
    checks: [{ kind: 'play', name: 'support Two Americas Trust', snap: function () { return { c: P0().cons }; },
      steps: [{ sel: '[data-act="assoc"]', after: 150 }, { sel: '#wh-go', after: 200 },
        { sel: function () { return [].filter.call(document.querySelectorAll('.wh-choice'), function (b) { return /Support/.test(b.textContent); })[0]; }, after: 200 },
        { sel: '.wh-choice', until: function () { return P0().cons > 0 || top(G).seat !== 0; }, max: 3, after: 200 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { return P0().cons > b.c || 'cons ' + P0().cons; } }],
    mut: [{ name: 'no conservation', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);g.pl[0].cons=0;return r}' }] });
  // ---- break
  GXS.add({ id: pre('break'), name: 'Break: income time', ask: 'Take money and trigger the break', ls: LS, when: when,
    setup: function () { var G = base(33); setSlot(G, 'sponsors', 5); G.brk = G.brkMax - 2; go(G); },
    checks: [{ kind: 'play', name: 'sponsors break option triggers the break', snap: function () { return { b: G.breaks, m: P0().money }; },
      steps: [{ sel: '[data-act="sponsors"]', after: 150 }, { sel: '#wh-go', after: 200 },
        { sel: function () { return [].filter.call(document.querySelectorAll('#wh-alt .wh-sec,#wh-go'), function (b) { return /money/i.test(b.textContent); })[0]; }, after: 300 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { return (G.breaks === b.b + 1 && P0().money > b.m) || 'breaks ' + G.breaks + ' money ' + P0().money; } },
      { kind: 'visible', sel: '#wh-banner', name: 'rival move banner' }],
    mut: [{ name: 'break never happens', js: 'G.brkMax=99' }] });
  // ---- AI turn one move at a time
  GXS.add({ id: pre('ai'), name: 'Rival turn: one move, Continue', ask: 'Skip for an X-token, watch the rival', ls: LS, when: when,
    setup: function () { var G = base(12); go(G); },
    checks: [{ kind: 'play', name: 'X-token, then rival plays, back to you', snap: function () { return { x: P0().x, t: G.turn }; },
      steps: [{ sel: '[data-act="cards"]', after: 150 }, { sel: function () { return [].filter.call(document.querySelectorAll('#wh-alt .wh-sec'), function (b) { return /X-token/.test(b.textContent); })[0]; }, after: 250 },
        { sel: '#wh-go', until: function () { return human() && !WHP.state().ai; }, max: 12, after: 200 }],
      idle: function () { return idle() && human(); },
      verify: function (b, a) { return (P0().x === b.x + 1 && top(G).k === 'turn' && top(G).seat === 0) || 'x ' + P0().x + ' top ' + top(G).k + '/' + top(G).seat; } }],
    mut: [{ name: 'X-token lost', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);if(m.t==="xtok")g.pl[0].x=0;return r}' }] });
  // ---- end scoring
  GXS.add({ id: pre('end'), name: 'End: tracks meet, final score', ask: 'Place the last animal, see the result', ls: LS, when: when,
    setup: function () { var G = base(34); var p = G.pl[0], ap = 0; WH.DATA.animals.slice(20, 60).forEach(function (a) { if (ap < 90) { zooAdd(G, a.id); ap += a.ap; } }); p.appeal = ap; p.cons = Math.max(0, Math.ceil((114 - ap - 2) / 2)); setSlot(G, 'animals', 2); give(G, 'a450'); go(G); },
    checks: [{ kind: 'play', name: 'game ends and scores', snap: function () { return { over: G.over }; },
      steps: [{ sel: '[data-act="animals"]', after: 150 }, { sel: '#wh-go', after: 200 }, { sel: '[data-hand="a450"]', after: 150 },
        { sel: '#wh-go', until: function () { return G.over; }, max: 14, after: 200 }],
      idle: function () { return G.over && !!document.querySelector('.wh-result'); },
      verify: function (b, a) { var s = WH.score(G); return (G.over && s[0] === WH.vp(G, 0) && document.querySelector('.wh-rtab').textContent.indexOf(String(s[0])) >= 0) || 'over ' + G.over + ' score ' + s; } }],
    mut: [{ name: 'no result window', js: 'WHP.onEnd=function(){}' }] });
  // ---- lesson bubble + journey end card
  GXS.add({ id: pre('lesson'), name: 'Lesson 1: bubble next to target', ask: 'Is the tip next to the glowing card?', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l1'); },
    checks: [{ kind: 'visible', sel: '#wh-coach', name: 'bubble' }, { kind: 'fn', name: 'bubble does not cover its target', fn: function () { var t = document.querySelector('.wh-coach-t'), c = document.querySelector('#wh-coach'); if (!t || !c) return 'missing'; var a = t.getBoundingClientRect(), b = c.getBoundingClientRect(); var ov = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return ov < a.width * a.height * 0.1 || 'overlap ' + Math.round(ov); } }] });
  GXS.add({ id: pre('jend'), name: 'Lesson end: stars and Next', ask: 'Finish lesson 1, see the star card', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l1'); },
    checks: [{ kind: 'play', name: 'build the enclosure, reach the stage-end card', snap: function () { return { n: P0().bld.length }; },
      steps: [{ sel: '[data-act="build"]', after: 150 }, { sel: '#wh-go', after: 200 }, { sel: '[data-bld="enc3"]', after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 600 }],
      idle: function () { return !!document.querySelector('#gxse:not([hidden]) .gxse-go'); },
      verify: function (b, a) { var g = document.querySelector('#gxse .gxse-go'); return (P0().bld.length === b.n + 1 && g && /next/i.test(g.textContent) && document.querySelectorAll('#gxse .gxse-stars li').length === 3) || 'card ' + (g && g.textContent); } }],
    mut: [{ name: 'lesson never ends', js: 'WHP.hooks.render.length=0' }] });
})();

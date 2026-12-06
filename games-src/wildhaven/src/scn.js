/* Wildhaven ?scn= scenarios (gx-scenario.js). Each builds one exact, legal engine state, then acts with REAL taps and checks the
   OUTCOME in the engine (PLAYBOOK A). Fixtures use only engine data; animals/sponsors in fixtures are real cards placed for the test. */
(function () {
  var sc = function (q) { return function () { var e = document.querySelector(q); if (e && e.closest('.wh-chips')) try { e.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) { } return e; }; };   // a player scrolls the building row to the card
  if (!window.GXS) return;
  // a lit choice that is already picked (wh-sel) stays lit but tapping it again is a no-op by design (select is idempotent): the glow-answers-tap check skips it
  GXS.glowSel = '.bf-tgt:not(.wh-sel),.glow:not(.wh-sel),[data-legal]:not(.wh-sel)';
  // same for a hex already chosen (wh-ghost while a move is staged): tapping it again changes nothing, so the glow check skips it
  // the default fingerprint (G + page size) misses UI-only staging (picked card, chosen hex): add WHP.ui() so a tap that stages a choice counts as a response
  var fp0 = GXS.fp;
  GXS.fp = function () { var u = ''; try { u = JSON.stringify(WHP.ui()); } catch (e) { } return fp0.apply(this, arguments) + '|' + u; };
  var glow0 = GXS.glow;
  GXS.glow = function () {
    var gs = [].slice.call(document.querySelectorAll('.wh-ghost')), staged = window.WHP && WHP.ui && WHP.ui().mv;
    if (staged) gs.forEach(function (e) { e.setAttribute('data-gx-skip', '1'); });
    try { return glow0.apply(this, arguments); } finally { gs.forEach(function (e) { e.removeAttribute('data-gx-skip'); }); }
  };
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
    checks: [{ kind: 'visible', sel: '#wh-map svg', name: 'map' }, { kind: 'visible', sel: '.wh-act', name: 'action cards' }, { kind: 'visible', sel: '#dock', name: 'the one dock' }, { kind: 'fn', name: 'no dead primary button', fn: function () { var g = document.querySelector('#wh-go'); return !g.disabled || getComputedStyle(g).display === 'none' || 'disabled primary shown'; } },
      { kind: 'eq', name: 'money shown', a: function () { return GXS.num('.wh-s-money .wh-sv'); }, b: function () { return P0().money; } },
      { kind: 'fn', name: 'map is big', fn: function () { var r = document.querySelector('#wh-map svg').getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.2 || 'map ' + Math.round(r.width) + 'x' + Math.round(r.height); } }] });
  GXS.add({ id: pre('zoom'), name: 'Card: read a card big', ask: 'Can you read the whole card?', ls: LS, when: when,
    setup: function () { var G = base(6); give(G, 'a426'); give(G, 's201'); give(G, 'p101'); go(G); setTimeout(function () { WHP.zoom('a426'); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-zoom .wh-card', name: 'big card' }, { kind: 'text', sel: '.wh-zoom .wh-ctext', re: /\w/, name: 'effect text' }, { kind: 'visible', sel: '.gx-drawer.on .gx-x', name: 'close X' }] });
  // ---- first turn: keep 4 of 8
  GXS.add({ id: pre('first'), name: 'First turn: keep 4 cards', ask: 'Start with the suggested four cards', ls: LS, when: when,
    setup: function () { go(base(7, 'raw')); },
    checks: [{ kind: 'text', sel: '#wh-go', re: /Start with these 4 cards/, name: 'suggested hand offered' },
      { kind: 'play', name: 'keep the suggested 4', snap: function () { return { k: top(G).k, n: P0().hand.length }; },
      steps: [{ sel: '#wh-go', after: 200 }],
      idle: function () { return idle() && top(G).k === 'turn'; },
      verify: function (b, a) { return (b.k === 'keep' && P0().hand.length === 4 && top(G).k === 'turn') || 'hand ' + P0().hand.length + ' top ' + top(G).k; } }],
    mut: [{ name: 'keep does nothing', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="keep")return g;return _a(g,m)}' }] });
  GXS.add({ id: pre('firstown'), name: 'First turn: choose my own 4', ask: 'Choose your own four cards by tapping them', ls: LS, when: when,
    setup: function () { go(base(7, 'raw')); },
    checks: [{ kind: 'play', name: 'pick 4 of 8 yourself, Keep these 4', snap: function () { return { k: top(G).k, n: P0().hand.length }; },
      steps: [{ sel: function () { return [].filter.call(document.querySelectorAll('#wh-alt .wh-sec'), function (b) { return /Choose my own/.test(b.textContent); })[0]; }, after: 200 },
        { sel: function () { var e = document.querySelector('#wh-hand .wh-card.wh-ok'); if (e) try { e.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) { } return e; }, until: function () { return document.querySelectorAll('#wh-hand .wh-card.wh-kept').length >= 4; }, max: 8, after: 150 },
        { sel: '#wh-go', after: 200 }],
      idle: function () { return idle() && top(G).k === 'turn'; },
      verify: function (b, a) { return (b.k === 'keep' && P0().hand.length === 4 && top(G).k === 'turn') || 'hand ' + P0().hand.length + ' top ' + top(G).k; } }],
    mut: [{ name: 'keep does nothing', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="keep")return g;return _a(g,m)}' }] });
  // ---- action card picker
  GXS.add({ id: pre('pick'), name: 'Action: pick Build', ask: 'Tap Build, then use it', ls: LS, when: when,
    setup: function () { var G = base(8, true); setSlot(G, 'build', 3); go(G); WHP.set({ act: 'build', x: 0 }); },
    checks: [{ kind: 'play', name: 'use Build at strength 3', snap: function () { return { slots: P0().slots.slice() }; },
      steps: [{ sel: '#wh-go', after: 200 }],
      idle: function () { return idle() && top(G).k === 'build'; },
      verify: function (b, a) { var t = top(G); return (t.k === 'build' && t.st === 3) || 'top ' + t.k + ' st ' + t.st; } },
      { kind: 'text', sel: '#wh-prompt .wh-pline', re: /\w/, name: 'one prompt line' }],
    mut: [{ name: 'strength off by one', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="act")m=Object.assign({},m,{x:(m.x||0)+1});return _a(g,m)}' }] });
  // ---- map placement
  GXS.add({ id: pre('place'), name: 'Map: build an enclosure', ask: 'Pick Enclosure 2, a glowing space, Build', ls: LS, when: when,
    setup: function () { var G = base(9, true); setSlot(G, 'build', 3); WH.apply(G, { t: 'act', a: 'build', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'build Enclosure 2', snap: function () { return { n: P0().bld.length, m: P0().money }; },
      steps: [{ sel: sc('[data-bld="enc2"]'), after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 200 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { var p = P0(), nb = p.bld[p.bld.length - 1]; return (p.bld.length === b.n + 1 && nb.type === 'enc2' && nb.cells.length === 2 && p.money <= b.m - 4) || 'bld ' + p.bld.length + ' money ' + p.money; } }],
    mut: [{ name: 'hexes do not respond', js: 'document.addEventListener("click",function(e){if(e.target.closest(".wh-hex"))e.stopPropagation()},true)' }] });
  // ---- animal card
  GXS.add({ id: pre('animal'), name: 'Card: place an animal', ask: 'Place the wombat in your enclosure', ls: LS, when: when,
    setup: function () { var G = base(10); setSlot(G, 'animals', 2); give(G, 'a450'); WH.apply(G, { t: 'act', a: 'animals', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'place Burrow Wombat', snap: function () { return { m: P0().money, ap: P0().appeal }; },
      steps: [{ sel: '[data-hand="a450"]', after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', skip: function () { return !!WHP.ui().mv; }, after: 150 }, { sel: '#wh-go', after: 200 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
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
    mut: [{ name: 'sponsor not played', js: 'var _a=WH.apply;WH.apply=function(g,m){if(m&&m.t==="sponsor")return g;return _a(g,m)}' }] });
  // ---- conservation project
  GXS.add({ id: pre('cons'), name: 'Association: support a project', ask: 'Support the project, gain conservation', ls: LS, when: when,
    setup: function () { var G = base(32); setSlot(G, 'assoc', 5); WH.DATA.animals.filter(function (a) { return a.cont.indexOf('ame') >= 0; }).slice(0, 3).forEach(function (a) { zooAdd(G, a.id); G.pl[0].appeal += a.ap; }); WH.apply(G, { t: 'act', a: 'assoc', x: 0 }); go(G); },
    checks: [{ kind: 'play', name: 'support Two Americas Trust', snap: function () { return { c: P0().cons }; },
      steps: [{ sel: function () { var e = [].filter.call(document.querySelectorAll('.wh-choice'), function (b) { return /Support/.test(b.textContent); })[0]; if (e) try { e.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (x) { } return e; }, after: 200 },
        { sel: '.wh-choice', until: function () { return P0().cons > 0 || top(G).seat !== 0; }, max: 3, after: 200 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { return P0().cons > b.c || 'cons ' + P0().cons; } }],
    mut: [{ name: 'no conservation', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);g.pl[0].cons=0;return r}' }] });
  // ---- break
  GXS.add({ id: pre('break'), name: 'Break: income time', ask: 'Take money and trigger the break', ls: LS, when: when,
    setup: function () { var G = base(33, true); setSlot(G, 'sponsors', 5); G.brk = G.brkMax - 2; go(G); WHP.set({ act: 'sponsors', x: 0 }); },
    checks: [{ kind: 'play', name: 'sponsors break option triggers the break', snap: function () { return { b: G.breaks, m: P0().money }; },
      steps: [{ sel: '#wh-go', after: 200 },
        { sel: function () { return [].filter.call(document.querySelectorAll('#wh-alt .wh-sec,#wh-go'), function (b) { return /money/i.test(b.textContent); })[0]; }, after: 300 }],
      idle: function () { return idle() || (window.WHP && WHP.state().ai); },
      verify: function (b, a) { return (G.breaks === b.b + 1 && P0().money > b.m) || 'breaks ' + G.breaks + ' money ' + P0().money; } }],
    mut: [{ name: 'break never happens', js: 'G.brkMax=99' }] });
  // ---- AI turn one move at a time
  GXS.add({ id: pre('ai'), name: 'Rival turn: one move, Continue', ask: 'Skip for an X-token, watch the rival', ls: LS, when: when,
    setup: function () { var G = base(12, true); go(G); WHP.set({ act: 'cards', x: 0 }); },
    checks: [{ kind: 'play', name: 'X-token, then rival plays, back to you', snap: function () { return { x: P0().x, t: G.turn }; },
      steps: [{ sel: function () { return [].filter.call(document.querySelectorAll('#wh-alt .wh-sec'), function (b) { return /X-token/.test(b.textContent); })[0]; }, after: 250 },
        { sel: '#wh-go', until: function () { return human() && !WHP.state().ai; }, max: 12, after: 200 }],
      idle: function () { return idle() && human(); },
      verify: function (b, a) { return (P0().x === b.x + 1 && top(G).k === 'turn' && top(G).seat === 0) || 'x ' + P0().x + ' top ' + top(G).k + '/' + top(G).seat; } }],
    mut: [{ name: 'X-token lost', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);if(m.t==="xtok")g.pl[0].x=0;return r}' }] });
  // ---- end scoring
  GXS.add({ id: pre('end'), name: 'End: tracks meet, final score', ask: 'Place the last animal, see the result', ls: LS, when: when,
    setup: function () { var G = base(34); var p = G.pl[0], ap = 0; WH.DATA.animals.slice(20, 60).forEach(function (a) { if (ap < 90) { zooAdd(G, a.id); ap += a.ap; } }); p.appeal = ap; p.cons = Math.max(0, Math.ceil((114 - ap - 2) / 2)); setSlot(G, 'animals', 2); give(G, 'a450'); go(G); },
    checks: [{ kind: 'play', name: 'game ends and scores', snap: function () { return { over: G.over }; },
      steps: [{ sel: '[data-act="animals"]', after: 150 }, { sel: '[data-hand="a450"]', after: 150 },
        { sel: '#wh-go', until: function () { return G.over; }, max: 14, after: 200 }],
      idle: function () { return G.over && !!document.querySelector('.wh-result'); },
      verify: function (b, a) { var s = WH.score(G); return (G.over && s[0] === WH.vp(G, 0) && document.querySelector('.wh-rtab').textContent.indexOf(String(s[0])) >= 0) || 'over ' + G.over + ' score ' + s; } }],
    mut: [{ name: 'no result window', js: 'WHP.onEnd=function(){}' }] });
  // ---- lesson bubble + journey end card
  GXS.add({ id: pre('lesson'), name: 'Lesson 1: bubble next to target', ask: 'Is the tip next to the glowing card?', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l1'); },
    checks: [{ kind: 'visible', sel: '#wh-coach', name: 'bubble' }, { kind: 'fn', name: 'bubble does not cover its target', fn: function () { var t = document.querySelector('.wh-coach-t'), c = document.querySelector('#wh-coach'); if (!t || !c) return 'missing'; var a = t.getBoundingClientRect(), b = c.getBoundingClientRect(); var ov = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return ov < a.width * a.height * 0.1 || 'overlap ' + Math.round(ov); } }] });
  GXS.add({ id: pre('jend'), name: 'Lesson end: stars and Next', ask: 'Finish lesson 2, see the star card', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l2'); },
    checks: [{ kind: 'fn', name: 'bubble on top, numbers = engine', fn: engineOk }, { kind: 'play', name: 'build the enclosure, reach the stage-end card', snap: function () { return { n: P0().bld.length }; },
      steps: [{ sel: '[data-act="build"]', after: 150 }, { sel: sc('[data-bld="enc3"]'), after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 150 }, { sel: '#wh-go', after: 600 }],
      idle: function () { return !!document.querySelector('#gxse:not([hidden]) .gxse-go'); },
      verify: function (b, a) { var g = document.querySelector('#gxse .gxse-go'); return (P0().bld.length === b.n + 1 && g && /next/i.test(g.textContent) && document.querySelectorAll('#gxse .gxse-stars li').length === 3) || 'card ' + (g && g.textContent); } }],
    mut: [{ name: 'lesson never ends', js: 'WHP.hooks.render.length=0' }] });
  // ---- M2: lessons 4-10 played by tapping only the ringed target, verified in the engine
  var ring = function () { var r = document.querySelector('.wh-coach-t'); return (r && (r.querySelector('.wh-hit') || r)) || document.querySelector('#wh-go:not(:disabled)'); };
  var lessonEnd = function () { return !!document.querySelector('#gxse:not([hidden]) .gxse-go'); };
  var noApply = function (cond) { return 'var _a=WH.apply;WH.apply=function(g,m){if(' + cond + ')return g;return _a(g,m)}'; };
  function engineOk() {
    var c = document.querySelector('#wh-coach'); if (!c || c.hidden) return 'no bubble';
    var pe = c.style.pointerEvents; c.style.pointerEvents = 'auto';   // the bubble ignores taps; make it hit-testable for this check only
    var r = c.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); c.style.pointerEvents = pe;
    if (!hit || !c.contains(hit)) return 'bubble covered by ' + (hit && (hit.id || hit.className));
    var bad = [].filter.call(document.querySelectorAll('[data-engine]'), function (e) { if (!e.offsetParent) return false; var v; try { v = (0, eval)(e.getAttribute('data-engine')); } catch (x) { return true; } return typeof v === 'number' && +String(e.textContent).replace(/[^0-9.\-]/g, '') !== v; });
    return !bad.length || 'shown != engine: ' + bad.map(function (e) { return e.getAttribute('data-engine'); }).join(',');
  }
  function lessonScn(id, n, name, snap, verify, mut) {
    GXS.add({ id: pre(id), name: 'Lesson ' + n + ': ' + name, ask: 'Follow the ringed target to the star card', ls: LS, when: function () { return when() && window.WHL; },
      setup: function () { WHL.play(id); },
      checks: [{ kind: 'visible', sel: '#wh-coach', name: 'bubble' }, { kind: 'fn', name: 'bubble on top, numbers = engine', fn: engineOk },
        { kind: 'play', name: name, snap: snap, steps: [{ sel: ring, until: lessonEnd, max: 16, after: 250 }],
          idle: function () { return lessonEnd() || (window.WHP && WHP.idle()); }, verify: verify }],
      mut: [mut] });
  }
  lessonScn('l4', 4, 'snap a display card', function () { return { h: P0().hand.length, d: G.disp.slice() }; },
    function (b) { return (P0().hand.some(function (c) { return b.d.indexOf(c) >= 0; }) && lessonEnd()) || 'hand ' + P0().hand.join(','); },
    { name: 'snap ignored', js: noApply('m.t==="snap"') });
  lessonScn('l5', 5, 'sign a partner zoo', function () { return { z: P0().partners.length, w: P0().wFree }; },
    function (b) { return (P0().partners.length === b.z + 1 && P0().wFree === b.w - 1 && lessonEnd()) || 'partners ' + P0().partners.length + ' free ' + P0().wFree; },
    { name: 'zoo task ignored', js: noApply('m.t==="task"&&m.k==="zoo"') });
  lessonScn('l6', 6, 'play a sponsor', function () { return { n: P0().spons.length }; },
    function (b) { return (P0().spons.indexOf('s223') >= 0 && lessonEnd()) || 'sponsors ' + P0().spons.join(','); },
    { name: 'sponsor ignored', js: noApply('m.t==="sponsor"') });
  lessonScn('l7', 7, 'trigger the break', function () { return { b: G.breaks }; },
    function (b) { return (G.breaks === b.b + 1 && P0().hand.length <= 3 && lessonEnd()) || 'breaks ' + G.breaks + ' hand ' + P0().hand.length; },
    { name: 'hand limit ignored', js: noApply('m.t==="drop"') });
  lessonScn('l8', 8, 'support a project', function () { return { c: P0().cons }; },
    function (b) { return (P0().cons >= 9 && P0().cons > b.c && lessonEnd()) || 'cons ' + P0().cons; },
    { name: 'project support ignored', js: noApply('m.t==="task"&&m.k==="proj"') });
  lessonScn('l9', 9, 'X-token and upgrade', function () { return { x: P0().x, r: P0().rep }; },
    function (b) { return (P0().x === b.x - 1 && P0().rep >= 6 && Object.keys(P0().up).length === 1 && lessonEnd()) || 'x ' + P0().x + ' rep ' + P0().rep + ' up ' + Object.keys(P0().up); },
    { name: 'upgrade ignored', js: noApply('m.t==="upgrade"') });
  lessonScn('l10', 10, 'first to 10 conservation', function () { return { f: P0().finals.length }; },
    function (b) { return (P0().cons >= 10 && P0().finals.length === 1 && b.f === 2 && lessonEnd()) || 'cons ' + P0().cons + ' finals ' + P0().finals.length; },
    { name: 'final card never dropped', js: noApply('m.t==="dropFinal"') });
  // ---- feature reveal: Cards is locked in lesson 1
  GXS.add({ id: pre('lock'), name: 'Lesson 1: locked action cards', ask: 'Cards, Association and Sponsors show a lock', ls: LS, when: function () { return when() && window.WHL; },
    setup: function () { WHL.play('l1'); },
    checks: [{ kind: 'visible', sel: '.wh-act.wh-locked .wh-alock', name: 'lock badge' },
      { kind: 'play', name: 'tapping a locked card does nothing', snap: function () { return { k: top(G).k }; },
        steps: [{ sel: '[data-act="cards"]', after: 200 }],
        idle: idle, verify: function (b) { return (top(G).k === 'turn' && WHP.ui().act !== 'cards' && document.querySelectorAll('.wh-act.wh-locked').length === 3) || 'act ' + WHP.ui().act; } }],
    mut: [{ name: 'nothing locked', js: 'WHL.locked=function(){return []}' }] });
  // ---- Lessons list from the title
  GXS.add({ id: pre('lessons'), name: 'Lessons list', ask: 'Open the list, start lesson 2', ls: { 'wh-speed': 'tap', 'wh-mute': '1', 'wh-lessons': '{"l1":3}' }, when: function () { return when() && window.WHL; },
    setup: function () { WHP.title(); },
    checks: [{ kind: 'play', name: 'start lesson 2 from the list', snap: function () { return {}; },
      steps: [{ sel: '#wh-lessons', after: 250 }, { sel: '[data-lesson="l2"]', after: 300 }],
      idle: function () { return !!WHL.cur(); },
      verify: function () { return (WHL.cur() && WHL.cur().id === 'l2' && P0().slots[2] === 'build') || 'cur ' + (WHL.cur() && WHL.cur().id); } }],
    mut: [{ name: 'list opens nothing', js: 'WHL.listWin=function(){}' }] });
  // ---- glossary: words on a card in the zoom window
  GXS.add({ id: pre('words'), name: 'Card words explained', ask: 'Tap a card: its ability is explained', ls: LS, when: when,
    setup: function () { var G = base(41); give(G, 'a404'); setSlot(G, 'build', 3); WH.apply(G, { t: 'act', a: 'build', x: 0 }); go(G); },   // a Build step: the card is not lit, so a tap on it reads it (zoom)
    checks: [{ kind: 'play', name: 'zoom shows Prowl with its definition', snap: function () { return {}; },
      steps: [{ sel: function () { return document.querySelector('#wh-handtog:not(:disabled)') || document.querySelector('[data-hand="a404"]'); }, after: 300 }, { sel: '[data-hand="a404"]', after: 300 }],
      idle: function () { return !!document.querySelector('.gx-drawer.on .wh-zoom'); },
      verify: function () { var z = document.querySelector('.wh-zwords'), d = WHW.define('Prowl'); return (z && d && z.textContent.indexOf('Prowl') >= 0 && z.textContent.indexOf(d.slice(0, 30)) >= 0) || 'words ' + (z && z.textContent.slice(0, 80)); } }],
    mut: [{ name: 'no definitions', js: 'WH_NAMES.abilityText={}' }] });
  GXS.add({ id: pre('tip'), name: 'First use of a word', ask: 'A new ability word gets a tip bubble', ls: { 'wh-speed': 'tap', 'wh-mute': '1', 'wh-words-seen': '{}' }, when: when,
    setup: function () { window.WH_TIPS = 1; var G = base(42); give(G, 'a404'); give(G, 'a450'); G.pend.push({ k: 'drop', seat: 0, n: 1 }); go(G); },   // tips show only for a SELECTED card: a discard step keeps the hand in view, tap the card to pick it
    checks: [{ kind: 'fn', name: 'a merely lit card shows no tip', fn: function () { return !document.querySelector('#wh-tip') || 'tip on an unselected card'; } },
      { kind: 'play', name: 'select the card: tip with close X', snap: function () { return {}; }, steps: [{ sel: '[data-hand="a404"]', after: 300 }], idle: function () { return !!document.querySelector('#wh-tip .wh-tipx'); }, verify: function () { return /Prowl/.test(document.querySelector('#wh-tip').textContent) || 'tip ' + document.querySelector('#wh-tip').textContent; } },
      { kind: 'play', name: 'tip names the word and closes', snap: function () { return { t: (document.querySelector('#wh-tip') || {}).textContent || '' }; },
        steps: [{ sel: '#wh-tip .wh-tipx', after: 200 }],
        idle: function () { return true; },
        verify: function (b) { return (/Prowl/.test(b.t) && b.t.indexOf(WHW.define('Prowl').slice(0, 20)) >= 0 && !document.querySelector('#wh-tip') && JSON.parse(localStorage.getItem('wh-words-seen')).Prowl === 1) || 'tip ' + b.t; } }],
    mut: [{ name: 'no ability words', js: 'WH_NAMES.abilityText={};var t=document.querySelector("#wh-tip");if(t)t.remove()' }] });
  // ---- map bonus icons + Rules legend
  GXS.add({ id: pre('legend'), name: 'Rules: map bonus legend', ask: 'Bonus spaces are icons, explained in the Rules', ls: LS, when: when,
    setup: function () { go(base(5, true)); },
    checks: [{ kind: 'fn', name: 'bonus badges are icons, not words', fn: function () { var g = document.querySelectorAll('#wh-map .wh-bon'); if (!g.length) return 'no badges'; for (var i = 0; i < g.length; i++) { var t = [].map.call(g[i].querySelectorAll('text'), function (x) { return x.textContent; }).join(''); if (/[a-z]/i.test(t) || !g[i].querySelector('svg')) return 'badge text ' + t; } return true; } },
      { kind: 'play', name: 'open the Rules book', snap: function () { return {}; }, steps: [{ sel: '#rulesbtn', after: 300 }],
        idle: function () { return !!document.querySelector('.gx-drawer.on .wh-legend'); },
        verify: function () { var rows = document.querySelectorAll('.gx-drawer.on .wh-legend .wh-lrow'); var h = [].map.call(document.querySelectorAll('.gx-drawer.on .wh-rh'), function (x) { return x.textContent; }).join('|'); return (rows.length === 5 && /Solo/.test(h) && /Final scoring/.test(h) && !/\(HOUSE\)|UNVERIFIED/.test(document.querySelector('.gx-drawer.on').textContent)) || 'rows ' + rows.length + ' ' + h; } }],
    mut: [{ name: 'legend missing', js: 'WHR.bonusLegend=function(){return document.createElement("div")}' }] });
  // ---- preview before commit matches the result
  GXS.add({ id: pre('preview'), name: 'Preview before commit', ask: 'The rail shows the cost before you build', ls: LS, when: when,
    setup: function () { var G = base(9); setSlot(G, 'build', 3); G.pl[0].money = 25; go(G); },
    checks: [{ kind: 'play', name: 'preview money left equals the result', snap: function () { return {}; },
      steps: [{ sel: '[data-act="build"]', after: 150 }, { sel: sc('[data-bld="enc3"]'), after: 150 }, { sel: '#wh-map .wh-hex.wh-legal .wh-hit', after: 250 }],
      idle: idle,
      verify: function () { var t = (document.querySelector('.wh-prev') || {}).textContent || '', m = t.match(/left (\d+)/); if (!m) return 'preview ' + t; var want = +m[1]; document.querySelector('#wh-go').click(); return (P0().money === want && /Covers 3 spaces/.test(t)) || 'preview ' + want + ' money ' + P0().money; } }],
    mut: [{ name: 'build costs 1 more', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);if(m.t==="build"&&g===window.G)g.pl[0].money-=1;return r}' }] });
  // ---- end scoring breakdown and solo
  GXS.add({ id: pre('score'), name: 'End: full score breakdown', ask: 'Every scoring part is listed', ls: LS, when: when,
    setup: function () { var G = base(34); var p = G.pl[0], ap = 0; WH.DATA.animals.slice(20, 60).forEach(function (a) { if (ap < 90) { zooAdd(G, a.id); ap += a.ap; } }); p.appeal = ap; p.cons = Math.max(0, Math.ceil((114 - ap - 2) / 2)); setSlot(G, 'animals', 2); give(G, 'a450'); go(G); },
    checks: [{ kind: 'play', name: 'breakdown rows match the engine', snap: function () { return {}; },
      steps: [{ sel: '[data-act="animals"]', after: 150 }, { sel: '[data-hand="a450"]', after: 150 }, { sel: '#wh-go', until: function () { return G.over; }, max: 14, after: 200 }],
      idle: function () { return G.over && !!document.querySelector('.wh-result'); },
      verify: function () { var bk = P0().endBk, rows = {}; [].forEach.call(document.querySelectorAll('.wh-rtab tr'), function (r) { var h = r.querySelector('th'); var d = r.querySelector('td'); if (h && d) rows[h.textContent] = d.textContent; });
        var cp = 2 * Math.min(P0().cons, 10) + 3 * Math.max(P0().cons - 10, 0);
        return (bk && rows['Final score'] === String(WH.vp(G, 0)) && rows['Total conservation'] === String(P0().cons) && rows['Conservation points'] === String(cp) && rows['Final scoring card'].indexOf('+' + (P0().cons - bk.consBefore - bk.sponsorCons)) >= 0 && WH.vp(G, 0) === rows['Appeal'] * 1 + bk.sponsorAppeal + cp - 114) || JSON.stringify(rows); } }],
    mut: [{ name: 'final card points shown wrong', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);if(g.over&&g.pl[0].endBk&&!g.pl[0].endBk.m){g.pl[0].endBk.m=1;g.pl[0].endBk.consBefore-=1}return r}' }] });
  GXS.add({ id: pre('solo'), name: 'Solo: last turn and solo result', ask: 'Finish the solo game, see the target', ls: LS, when: when,
    setup: function () { var G = WH.newGame({ players: 1, seats: [{ ai: null, name: 'You' }], seed: 44, map: 'A', solo: 'easy' }); while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]);
      var p = G.pl[0], ap = 0; p.hand = []; WH.DATA.animals.slice(20, 60).forEach(function (a) { if (ap < 90) { zooAdd(G, a.id); ap += a.ap; } }); p.appeal = ap; p.cons = Math.max(0, Math.ceil((114 - ap) / 2) + 1); G.soloRound = 5; G.soloLeft = 1; go(G); },
    checks: [{ kind: 'play', name: 'solo game ends with a win at score >= 0', snap: function () { return {}; },
      steps: [{ sel: '[data-act="cards"]', after: 150 }, { sel: function () { return document.querySelector('#wh-go:not(:disabled)') || document.querySelector('#wh-hand .wh-card.wh-ok') || document.querySelector('.wh-choice'); }, until: function () { return G.over; }, max: 10, after: 200 }],
      idle: function () { return G.over && !!document.querySelector('.wh-result'); },
      verify: function () { var t = document.querySelector('.wh-rtitle').textContent, s = document.querySelector('.wh-rsolo'); return (G.solo && G.winner === 0 && /You won/.test(t) && s && s.textContent.indexOf(String(WH.vp(G, 0))) >= 0) || 'title ' + t + ' winner ' + G.winner; } }],
    mut: [{ name: 'solo never ends', js: 'var _a=WH.apply;WH.apply=function(g,m){var r=_a(g,m);if(g.solo&&g.soloLeft<=1)g.soloLeft=3;return r}' }] });
  GXS.add({ id: pre('quicksolo'), name: 'Quick game: Solo', ask: 'Pick Solo, read its rules, start', ls: LS, when: when,
    setup: function () { WHP.title(); },
    checks: [{ kind: 'play', name: 'Solo starts a one-player game', snap: function () { return {}; },
      steps: [{ sel: '#wh-quick', after: 300 }, { sel: function () { return [].filter.call(document.querySelectorAll('.wh-seg button'), function (b) { return b.textContent === 'Solo'; })[0]; }, after: 150 }, { sel: '#wh-qstart', after: 300 }],
      idle: function () { return !!window.G && !!document.querySelector('#wh-title[hidden]'); },
      verify: function () { return (G.n === 1 && G.solo && G.soloLeft === 7) || 'n ' + G.n; } }],
    mut: [{ name: 'solo becomes 2 players', js: 'var _n=WH.newGame;WH.newGame=function(o){if(o.players===1){o.players=2;o.seats=[{ai:null,name:"You"},{ai:"easy",name:"R"}];delete o.solo}return _n(o)}' }] });
  // ---- looks: windows open for the contact sheet (engine-finished game, real windows)
  // a REAL finished game (both seats played by the AI to the end), so every number on the result screen is legal and consistent (MISTAKES 29)
  function endState(G) { var seat0 = G.seats[0].ai; G.seats.forEach(function (x) { x.ai = x.ai || 'normal'; }); for (var i = 0; i < 6000 && !G.over; i++) WH.apply(G, WHAI.choose(G, G.seats[WH.toMove(G)].ai)); G.seats[0].ai = seat0 || null; return G; }
  GXS.add({ id: pre('result'), name: 'Result: score breakdown', ask: 'Is every scoring part listed?', ls: LS, when: when,
    setup: function () { go(endState(base(35))); setTimeout(function () { WHP.showEnd(); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-result .wh-rbig', name: 'big scores' }, { kind: 'fn', name: 'final score row = engine', fn: function () { var t = [].filter.call(document.querySelectorAll('.wh-rtab tr'), function (r) { return /Final score/.test(r.textContent); })[0]; return (t && t.querySelectorAll('td')[0].textContent === String(WH.vp(G, 0))) || 'row ' + (t && t.textContent); } }],
    mut: [{ name: 'no result window', js: 'WHP.showEnd=function(){};[].forEach.call(document.querySelectorAll(".wh-result"),function(e){e.remove()})' }] });
  GXS.add({ id: pre('soloend'), name: 'Solo result', ask: 'Does it show the 0 target?', ls: LS, when: when,
    setup: function () { var G = WH.newGame({ players: 1, seats: [{ ai: null, name: 'You' }], seed: 45, map: 'A', solo: 'easy' }); while (G.pend.length && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); go(endState(G)); setTimeout(function () { WHP.showEnd(); }, 50); },
    checks: [{ kind: 'visible', sel: '.wh-result .wh-rsolo', name: 'solo target line' }, { kind: 'fn', name: 'solo title matches score >= 0', fn: function () { var v = WH.vp(G, 0), t = document.querySelector('.wh-rtitle').textContent; return ((v >= 0) === /You won/.test(t) && document.querySelector('.wh-rsolo').textContent.indexOf(String(v)) >= 0) || 'vp ' + v + ' title ' + t; } }],
    mut: [{ name: 'no result window', js: 'WHP.showEnd=function(){};[].forEach.call(document.querySelectorAll(".wh-result"),function(e){e.remove()})' }] });
  // ---- design pass looks: the break ceremony, the rival's turn in its own frame, a story event, turn previews
  GXS.add({ id: pre('ceremony'), name: 'Closing time ceremony', ask: 'Does the break feel like the high point?', ls: LS, when: when,
    setup: function () { var G = endState(base(36)); G.over = false; go(G); setTimeout(function () { var b0 = { n: 0, m: G.pl.map(function (p) { return p.money - 9; }), ap: G.pl.map(function (p) { return p.appeal; }) }; WHP.ceremony(b0); }, 80); },
    checks: [{ kind: 'visible', sel: '#wh-brkgo', name: 'one Next season button' }, { kind: 'fn', name: 'vs-rival bar', fn: function () { return !!document.querySelector('#wh-break .wh-cmpb') || 'no bar'; } }] });
  GXS.add({ id: pre('rivalshow'), name: 'Rival turn: own frame + one sentence', ask: 'Is it obviously the rival\'s zoo?', ls: LS, when: when,
    setup: function () { var G = base(37); for (var i = 0; i < 400 && !(top(G).seat === 1 && top(G).k === 'turn'); i++) WH.apply(G, WHAI.choose(G, 'normal')); G.seats[1].ai = 'normal'; go(G); setTimeout(function () { WHP.rivalLook(1); }, 300); },
    idle: function () { return !!document.querySelector('.wh-rplate'); },
    checks: [{ kind: 'fn', name: 'name plate or narration', fn: function () { return !!document.querySelector('.wh-rplate,.wh-rnarr') || 'no rival frame (seat ' + top(G).seat + ')'; } }] });
  GXS.add({ id: pre('event'), name: 'Story event card', ask: 'Are both options real choices?', ls: LS, when: function () { return when() && window.WH_SCEN && window.WHJ && WHJ.eventCard; },
    setup: function () { var G = WH_SCEN.start('s01', {}, {}, { seed: 7 }); for (var i = 0; i < 200 && top(G).k === 'keep'; i++) WH.apply(G, WH.legal(G)[0]); G.turn = 3 * G.n; go(G); setTimeout(function () { WHJ.eventCard(G); }, 60); },
    checks: [{ kind: 'fn', name: '2 options', fn: function () { return document.querySelectorAll('#wh-event .wh-evopt').length === 2 || 'options ' + document.querySelectorAll('#wh-event .wh-evopt').length; } }] });
  GXS.add({ id: pre('rules'), name: 'Rules book open', ask: 'Is the Rules book complete and readable?', ls: LS, when: when,
    setup: function () { go(base(5, true)); setTimeout(function () { var b = document.querySelector('#rulesbtn'); if (b) b.click(); var d = document.querySelector('#rulesd .wh-legend'); if (d) d.scrollIntoView(); }, 80); },
    checks: [{ kind: 'visible', sel: '.gx-drawer.on .wh-legend', name: 'bonus legend' }, { kind: 'fn', name: '17 sections', fn: function () { return document.querySelectorAll('.gx-drawer.on .wh-rh').length >= 17 || 'sections ' + document.querySelectorAll('.gx-drawer.on .wh-rh').length; } }] });
  GXS.add({ id: pre('lesslist'), name: 'Lessons list open', ask: 'Can you see every lesson and its stars?', ls: { 'wh-speed': 'tap', 'wh-mute': '1', 'wh-lessons': '{"l1":3,"l2":2}' }, when: function () { return when() && window.WHL; },
    setup: function () { go(base(5, true)); setTimeout(function () { WHL.listWin(); }, 50); },
    checks: [{ kind: 'fn', name: '10 lessons, 3 playable', fn: function () { var b = document.querySelectorAll('.wh-lessons [data-lesson]'); var on = [].filter.call(b, function (x) { return !x.disabled; }).length; return (b.length === 10 && on === 3) || b.length + ' / ' + on; } }] });
})();

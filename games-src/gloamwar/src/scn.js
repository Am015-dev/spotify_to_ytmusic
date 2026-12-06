// Gloamwar scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE moment directly.
// Every id opens ITS window or state after toAct (MISTAKES.md #28): the sheets, the rules card, a selected die, the Menu drawer.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof startGame === 'function' && typeof MV !== 'undefined'; };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function begin(o) { if (window.SIMPLE) SIMPLE.on = !!o.simple; document.body.classList.remove('gws-all'); o.noGoal = true; UI.fast = true; AIDELAY = 20; window.ANIM = false; startGame(o); clearTimeout(UI.timer); UI.due = 0; }
  function toAct(side) {   // run the computer until the human has a free die
    var k = 0; while (G && !G.win && k++ < 400) { if (G.phase === 'act' && sideToAct(G) === side && !G.pend) break; var m = AI.move(G, 'normal'); performMove(G, m); G.ev = []; }
    UI.hold = false; UI.die = null; render();
  }
  // the human's die of this face, or -1
  function dieIdx(f) { return G.dice[UI.side].indexOf(f); }
  // select the human's die of this face, as a tap on it would (a selected die shows its choices in #acts)
  function pickDie(f) { var i = dieIdx(f); if (i < 0) return -1; UI.die = i; UI.src = null; UI.sub = null; UI.asFace = null; render(); return i; }
  // the sheet / rules window is open right after setup: closing it with its own ✕ is the first check, reopening it by its tab is the second
  var sheetOn = function () { return $('#sheet').classList.contains('on'); };
  var DICE = { D: ['C', 'M', 'X', 'E'], G: ['C', 'A', 'M', 'X', 'E', 'A', 'M'] };
  GXS.boardOpen = function () { if (!booted()) return; begin({ side: 'D', seed: 11, dice: DICE }); toAct('D'); };
  // simple play (the default): the turn rail, the calm focus map and the battle scene
  var prim = function () { return [].filter.call(document.querySelectorAll('[data-primary]'), function (e) { var r = e.getBoundingClientRect(); if (!r.width) return false; var t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }); };
  function simpleAct(seed) { begin({ side: 'D', seed: seed, dice: DICE, simple: true }); toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn; step(); }
  GXS.add({ id: 'gw-rail', name: 'Turn rail', ask: 'Is it clear which step you are on and what to tap?', seed: 5, when: booted,
    setup: function () { simpleAct(5); return wait(400); },
    checks: [{ kind: 'visible', sel: '#srail li.on', name: 'lit step' }, { kind: 'visible', sel: '#shero .slan', name: 'relic on the road' },
      { kind: 'fn', name: 'one primary', fn: function () { return prim().length === 1 || 'primaries ' + prim().length; } },
      { kind: 'play', name: 'primary plays a move', snap: function () { return G.used.D.filter(Boolean).length + ':' + G.log.length; }, steps: [{ sel: '#sdock [data-primary]' }], idle: function () { return true; },
        verify: function (b, a) { return a !== b || 'nothing happened'; } }] });
  GXS.add({ id: 'gw-focus', name: 'Focus map', ask: 'Is the map calm, with the next places lit?', seed: 8, when: booted,
    setup: function () { simpleAct(8); return wait(400); },
    checks: [{ kind: 'visible', sel: '#dyn .tok.fx', name: 'focused tokens' },
      { kind: 'fn', name: 'legal places glow', fn: function () { return document.querySelectorAll('#dyn .rgglow').length >= 1 || 'no glow'; } },
      { kind: 'fn', name: 'calm: few numbers', fn: function () { var n = [].filter.call(document.querySelectorAll('#dyn .tok text'), function (t) { return t.getClientRects().length; }).length; return n <= 12 || 'numbers ' + n; } },
      { kind: 'tap', sel: '#sall', name: 'show all', state: function () { return document.body.classList.contains('gws-all'); }, expect: function (b, a) { return (b === false && a === true) || 'show all did not toggle'; } }] });
  GXS.add({ id: 'gw-scene', name: 'Battle scene', ask: 'Do you see both armies and one button?', seed: 3, when: booted,
    setup: function () {
      begin({ side: 'D', seed: 3, dice: DICE, simple: true }); toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn;
      G.A.ottercrag = { pt: [2, 0, 0] }; G.A.ferrystone = { hl: [3, 1, 1] }; G.pol.hl.s = 0; G.pol.hl.a = true;
      startBattle(G, 'D', 'ferrystone', 'ottercrag', null, {}); var k = 0; while (G.pend && G.pend.h === 'battle' && sideToAct(G) !== 'D' && k++ < 10) performMove(G, AI.move(G, 'normal'));
      UI.hold = false; step(); return wait(400); },
    checks: [{ kind: 'visible', sel: '#sscene.on .sarmy.d', name: 'your army' }, { kind: 'visible', sel: '#sscene.on .sarmy.g', name: 'rival army' },
      { kind: 'fn', name: 'one primary', fn: function () { return prim().length === 1 || 'primaries ' + prim().length; } },
      { kind: 'play', name: 'a round is fought', snap: function () { return G.stats.battles; }, steps: [{ sel: '#sscene [data-primary]' }], idle: function () { return true; },
        verify: function () { var B = G.pend && G.pend.d; return SIMPLE.pending === 'round' || !G.pend || G.pend.h !== 'battle' || (B && B.round >= 1) || 'no round'; } }] });
  // dice you can see (dice.js): the tray in the dock, the action roll, the hunt roll, a battle roll. Each shows N cubes that match the rules state.
  var shown = function (sel) { return [].filter.call(document.querySelectorAll(sel), function (e) { return e.getBoundingClientRect().width > 0; }); };
  GXS.add({ id: 'gw-dicetray', name: 'Dice tray', ask: 'Can you tell what each die is for?', seed: 5, when: booted,
    setup: function () { simpleAct(5); playEvents([{ k: 'roll', D: G.dice.D.slice(), G: G.dice.G.slice(), gz: 1 }], false); render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#sdock .stray .stdie', name: 'dice chips' },
      { kind: 'fn', name: 'one chip per face, each with a use', fn: function () { var f = {}; G.dice.D.forEach(function (x, i) { f[x] = 1; }); var c = shown('#sdock .stdie:not(.stlamp)'); return c.length === Object.keys(f).length && c.every(function (e) { return e.querySelector('small').textContent.length > 2; }) || 'chips ' + c.length + ' faces ' + Object.keys(f).length; } },
      { kind: 'fn', name: 'roll tray shows every die rolled', fn: function () { var n = shown('#dtray .d3').length, want = G.dice.D.length + G.dice.G.length + 1; return n === want && window.DICE.last.settled || 'cubes ' + n + ' want ' + want; } },
      { kind: 'play', name: 'a tapped die shows only its uses', snap: function () { return window.SIMPLE.dieF || ''; }, steps: [{ sel: '#sdock .stdie:not(.lit):not(.used)' }], idle: function () { return true; },
        verify: function () { var f = window.SIMPLE.dieF, b = shown('#sdock .sbtn[data-o]'); return !!f && b.length > 0 && b.every(function (x) { return x.getAttribute('data-f') === f || !x.getAttribute('data-f'); }) || 'die ' + f + ' buttons ' + b.map(function (x) { return x.getAttribute('data-f'); }).join(','); } }] });
  GXS.add({ id: 'gw-huntroll', name: 'Watch roll', ask: 'Do you see the hunt dice land and which ones find the relic?', seed: 7, when: booted,
    setup: function () { simpleAct(7); var e = { k: 'hunt', rolls: [6, 2, 5], need: 5, hits: 2 }; SIMPLE.hunt = { e: e, dmg: 1, tile: null }; SIMPLE.pending = 'hunt'; render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#sscene.on .shunt .d3', name: 'hunt dice' },
      { kind: 'fn', name: '3 hunt dice, 2 lit as hits, settled', fn: function () { var n = shown('#sscene .shunt .d3').length, h = shown('#sscene .shunt .d3.hit').length; return n === 3 && h === 2 && window.DICE.last.settled || 'dice ' + n + ' hits ' + h; } },
      { kind: 'fn', name: 'one primary', fn: function () { return prim().length === 1 || 'primaries ' + prim().length; } }] });
  GXS.add({ id: 'gw-battleroll', name: 'Battle roll', ask: 'Do both armies roll dice, with hits lit and a hit count?', seed: 3, when: booted,
    setup: function () {
      begin({ side: 'D', seed: 3, dice: DICE, simple: true }); toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn;
      G.A.ottercrag = { pt: [2, 0, 0] }; G.A.ferrystone = { hl: [3, 1, 1] }; G.pol.hl.s = 0; G.pol.hl.a = true;
      startBattle(G, 'D', 'ferrystone', 'ottercrag', null, {}); var k = 0, evs = [];
      while (G.pend && G.pend.h === 'battle' && k++ < 20) { performMove(G, AI.move(G, 'normal')); evs = G.ev.slice(); G.ev = []; if (evs.some(function (e) { return e.k === 'round'; })) break; }
      playEvents(evs, false); UI.hold = false; render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#sscene.on .sdr .d3', name: 'battle dice' },
      { kind: 'fn', name: 'cubes = dice rolled by both sides, hits lit', fn: function () { var R = SIMPLE.round && SIMPLE.round.B; if (!R) return 'no round'; var ok = function (o) { return o.r.filter(function (v) { return v !== 1 && v >= o.need; }).length; };
        var n = shown('#sscene .sdr .d3').length, h = shown('#sscene .sdr .d3.hit').length; return n === R.ra.r.length + R.rd.r.length && h === ok(R.ra) + ok(R.rd) && shown('#sscene .dt-c').length === 2 || 'cubes ' + n + ' hits ' + h; } },
      { kind: 'fn', name: 'one primary', fn: function () { return prim().length === 1 || 'primaries ' + prim().length; } }] });
  GXS.add({ id: 'gw-board', name: 'Map, dice and dock', ask: 'Can you see the map, your dice and the one thing to do?', seed: 5, when: booted,
    setup: function () { simpleAct(5); return wait(400); },
    checks: [{ kind: 'visible', sel: '#sdock .stdie', name: 'a die' }, { kind: 'visible', sel: '#company', name: 'the Relic' }, { kind: 'visible', sel: '#sdock .sq', name: 'one line' },
      { kind: 'fn', name: '104 regions', fn: function () { return document.querySelectorAll('.rg').length === 104 || 'regions ' + document.querySelectorAll('.rg').length; } },
      { kind: 'fn', name: 'armies drawn', fn: function () { return document.querySelectorAll('#dyn .tok').length > 20 || 'tokens ' + document.querySelectorAll('#dyn .tok').length; } }] });
  GXS.add({ id: 'gw-gloam', name: 'Play the Night Court', ask: 'As the Night Court, can you choose how hard to hunt?', seed: 6, when: booted,
    setup: function () { begin({ side: 'G', seed: 6, simple: true }); var k = 0; while (G.phase !== 'hunt' && k++ < 20) performMove(G, AI.move(G, 'normal')); G.ev = []; SIMPLE.checkT = G.turn; UI.hold = false; step(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#srail li.on', name: 'lit step' },
      { kind: 'play', name: 'hunt dice sent', snap: function () { return G.phase; }, steps: [{ sel: '#sdock [data-o]' }], idle: function () { return true; }, verify: function (b, a) { return b === 'hunt' && a !== 'hunt' || 'phase ' + a; } }] });
  GXS.add({ id: 'gw-result', name: 'Result screen', ask: 'Can you play again?', seed: 2, when: booted,
    setup: function () { begin({ side: 'D', seed: 2 }); G.win = { side: 'D', why: 'kiln' }; G.phase = 'over'; UI.ended = false; showResult(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#resRow .btn', name: 'Play again' }, { kind: 'tap', sel: '#resRow .btn', name: 'new game', state: function () { return !!G && !G.win; }, expect: function (b, a) { return a === true || 'no new game'; } }] });
  GXS.add({ id: 'gw-rules', name: 'Rules drawer', ask: 'Do the rules read clearly?', seed: 4, when: booted,
    setup: function () { begin({ side: 'D', seed: 4, dice: DICE }); toAct('D'); GXH.rules(); return wait(300); },
    checks: [{ kind: 'visible', sel: '.gxh-rules .gxh-card', name: 'rules card' },
      { kind: 'tap', sel: '.gxh-rules .gxh-x', name: 'close the rules', state: function () { return !!document.querySelector('.gxh-rules'); }, expect: function (b, a) { return (b === true && a === false) || 'rules did not close'; } },
      { kind: 'tap', sel: '#helpB', name: 'rules reopen', state: function () { return !!document.querySelector('.gxh-rules'); }, expect: function (b, a) { return (b === false && a === true) || 'no rules'; } }] });
  GXS.add({ id: 'gw-menu', name: 'Game menu', ask: 'Can you read the menu?', seed: 4, when: booted,
    setup: function () { begin({ side: 'D', seed: 4, dice: DICE }); toAct('D'); GX.show('setd'); return wait(400); },
    checks: [{ kind: 'visible', sel: '#setd .gx-drawer-head h2', name: 'Menu title' },
      { kind: 'text', sel: '#setd .gx-drawer-head h2', re: /menu/i, name: 'Menu title text' },
      { kind: 'tap', sel: '#setd .gx-x', name: 'close the menu', state: function () { return document.getElementById('setd').classList.contains('on'); }, expect: function (b, a) { return (b === true && a === false) || 'menu did not close'; } },
      { kind: 'tap', sel: '#menuB', name: 'menu reopen', state: function () { return document.getElementById('setd').classList.contains('on'); }, expect: function (b, a) { return (b === false && a === true) || 'menu did not open'; } }] });
  GXS.add({ id: 'gw-cards', name: 'Card drawer', ask: 'Do your cards read clearly?', seed: 4, when: booted,
    setup: function () { begin({ side: 'D', seed: 4, dice: DICE }); toAct('D'); openCards(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#sheet .card', name: 'cards in the drawer' },
      { kind: 'tap', sel: '#sheet .ib.x', name: 'close the cards', state: sheetOn, expect: function (b, a) { return (b === true && a === false) || 'cards did not close'; } },
      { kind: 'tap', sel: '#tCards', name: 'cards reopen', state: function () { return sheetOn() ? document.querySelectorAll('#sheet .card').length : 0; }, expect: function (b, a) { return (b === 0 && a >= 2) || 'cards shown ' + a; } }] });
  GXS.add({ id: 'gw-nations', name: 'Political track', ask: 'Can you see who is at war?', seed: 4, when: booted,
    setup: function () { begin({ side: 'D', seed: 4, dice: DICE }); toAct('D'); openNations(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#sheet .ntok', name: 'nation tokens' },
      { kind: 'tap', sel: '#sheet .ib.x', name: 'close the nations', state: sheetOn, expect: function (b, a) { return (b === true && a === false) || 'nations did not close'; } },
      { kind: 'tap', sel: '#tNat', name: 'nations reopen', state: function () { return sheetOn() ? document.querySelectorAll('#sheet .ntok').length : 0; }, expect: function (b, a) { return (b === 0 && a === 8) || 'tokens ' + a; } }] });
  GXS.add({ id: 'gw-company', name: 'Move the Relic', ask: 'Tap the Envoy die, then Move Relic', seed: 8, when: booted,
    setup: function () { begin({ side: 'D', seed: 8, dice: DICE }); toAct('D'); pickDie('C'); return wait(300); },
    checks: [{ kind: 'visible', sel: '#mydice .die[data-f="C"]', name: 'Envoy die' },
      { kind: 'visible', sel: '#acts .act[data-key="cmove"]', name: 'Move Relic button' },
      { kind: 'play', name: 'company moves', snap: function () { return { p: G.F.prog, t: G.F.tried }; },
        steps: [{ sel: '#mydice .die[data-f="C"]', skip: function () { return UI.die === dieIdx('C'); } }, { sel: '#acts .act[data-key="cmove"]' }], idle: function () { return true; },
        verify: function (b, a) { return a.t && !b.t || 'company did not move ' + JSON.stringify(a); } }],
    mut: [{ name: 'dead Move Relic button', js: "document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#acts .act[data-key=\"cmove\"]')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true)" }] });
  GXS.add({ id: 'gw-muster', name: 'Stir a nation', ask: 'Tap the Levy die, then stir a nation', seed: 9, when: booted,
    setup: function () { begin({ side: 'D', seed: 9, dice: DICE }); toAct('D'); if (pickDie('M') >= 0) { UI.sub = 'dip'; render(); } return wait(300); },
    checks: [{ kind: 'visible', sel: '#acts .act[data-key^="dip-"]', name: 'nation buttons' },
      { kind: 'play', name: 'nation steps', snap: function () { return ['gr', 'df', 'au', 'hl', 'va'].reduce(function (t, n) { return t + G.pol[n].s; }, 0); },
        steps: [{ sel: '#mydice .die[data-f="M"]', skip: function () { return UI.die === dieIdx('M'); } }, { sel: '#acts .act[data-key="dip"]', skip: function () { return UI.sub === 'dip'; } }, { sel: '#acts .act[data-key^="dip-"]' }], idle: function () { return true; },
        verify: function (b, a) { return a === b - 1 || 'political sum ' + b + ' -> ' + a; } }] });
  GXS.add({ id: 'gw-battle', name: 'A battle', ask: 'Fight the battle: do the dice show?', seed: 3, when: booted,
    setup: function () {
      begin({ side: 'D', seed: 3, dice: DICE }); toAct('D');
      G.A.ottercrag = { pt: [2, 0, 0] }; G.A.ferrystone = { hl: [3, 1, 1] }; G.pol.hl.s = 0; G.pol.hl.a = true;
      startBattle(G, 'D', 'ferrystone', 'ottercrag', null, {}); var k = 0; while (G.pend && G.pend.h === 'battle' && sideToAct(G) !== 'D' && k++ < 10) performMove(G, AI.move(G, 'normal'));
      UI.hold = false; render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#battle.on', name: 'battle overlay' },
      { kind: 'play', name: 'a round is fought', snap: function () { return G.stats.battles; }, steps: [{ sel: '#battle .btn' }], idle: function () { return true; }, verify: function (b, a) { var B = G.pend && G.pend.d; return !G.pend || G.pend.h !== 'battle' || (B && B.round >= 1) || 'no round'; } }] });
  // design pass (arc.js): a chapter's war table with its fronts on the board, and the mid-chapter event card
  function chapterAct(id, seed) {
    var c = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(function (x) { return x.id === id; })[0])), feats = CAMPX.featsUpTo(CAMPAIGN, id);
    begin({ side: 'D', seed: seed, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, c, {}, null, feats); } });
    toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn; SIMPLE.pending = null; SIMPLE.cur = SIMPLE.decide(); render();
  }
  GXS.add({ id: 'gw-war', name: 'War table', ask: 'Do the fronts on the map and the war table say what each strike or march wins?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); return wait(500); },
    checks: [{ kind: 'visible', sel: '#sdock.arcwar', name: 'war table' }, { kind: 'visible', sel: '#sdock .arcst', name: 'front stake on an option' },
      { kind: 'fn', name: 'paths shown', fn: function () { return document.querySelectorAll('#shero .arcp').length === 3 || 'paths ' + document.querySelectorAll('#shero .arcp').length; } }] });
  GXS.add({ id: 'gw-event', name: 'Event card', ask: 'Is the event clear, and do both choices say what they cost?', seed: 7, when: booted,
    setup: function () { chapterAct('c06', 7); G.scn.arc.ev.t = G.turn; ARC.evCard(); return wait(500); },
    checks: [{ kind: 'visible', sel: '#arcev [data-primary]', name: 'event choice' }, { kind: 'visible', sel: '#arcev [data-secondary]', name: 'other choice' }] });
})();

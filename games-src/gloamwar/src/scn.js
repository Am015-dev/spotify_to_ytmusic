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
  GXS.boardOpen = function () { if (!booted()) return; begin({ side: 'D', seed: 11, dice: DICE, simple: true }); toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn; SIMPLE.pending = null; SIMPLE.cur = SIMPLE.decide(); render(); };
  // the tabletop (tab2.js, TABLETOP2-CHECK.md): every id builds ONE table state; checks read the table objects, not text panels
  var shown = function (sel) { return [].filter.call(document.querySelectorAll(sel), function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); };
  var pulses = function () { return shown('#t2tray .pulse, #t2rim .pulse, #t2mat .pulse, #t2bt .pulse, #company.t2pulse').length + document.querySelectorAll('#t2L path.pulse').length; };
  var budget = function () { var ic = shown('#t2top button').length, say = (document.querySelector('.t2say') || {}).textContent || ''; var w = say.trim() ? say.trim().split(/\s+/).length : 0; return (window.PH && PH.on ? ic >= 2 && ic <= 4 : ic === 4) && w >= 4 && w <= 10 || 'icons ' + ic + ' words ' + w; };
  var onePulse = { kind: 'fn', name: 'one thing pulses', fn: function () { var n = pulses(); return n === 1 || 'pulses ' + n; } };
  var budgetC = { kind: 'fn', name: '4 icons + 1 sentence (4-10 words)', fn: budget };
  var sayPh = function (k) { return { kind: 'fn', name: 'the one sentence names the ' + k + ' phase', fn: function () { var s = document.querySelector('#t2mat .t2say'); return s && s.getAttribute('data-ph') === k && s.getAttribute('data-ph') === T2.STEPS[T2.phase().i][0] || 'sentence phase ' + (s && s.getAttribute('data-ph')); } }; };
  var noInd = { kind: 'fn', name: 'no counters, pills, phase strip or seat token', fn: function () { return !shown('.t2pl, .t2seat, .t2steps, .t2st, #t2edge .t2ed, .t2rcp, #t2tray .dw, .bhd, .bneed').length || 'indicator visible'; } };
  function diceTab() { }
  function actNow() { SIMPLE.pending = null; UI.hold = false; T2.sel = -1; T2.from = null; SIMPLE.cur = SIMPLE.decide(); render(); }
  function liftUse(a) { var me = UI.side, m = validMoves(G).filter(function (x) { return x.t === 'die' && x.a === a && !x.as; })[0]; if (m) { T2.sel = m.i; render(); return m.i; } return -1; }
  function liftFace(f) { var me = UI.side, i = G.dice[me].findIndex(function (x, k) { return x === f && !G.used[me][k]; }); if (i >= 0) { T2.sel = i; render(); } return i; }
  GXS.add({ id: 'gw-table', name: 'The table', ask: 'Does it look like a board game on a table: board, tracks, dice tray, cards?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); actNow(); diceTab(); return wait(400); },
    checks: [{ kind: 'visible', sel: '#t2road .pawn', name: 'relic on the Furnace Road' }, { kind: 'visible', sel: '#t2corr', name: 'corruption track' }, sayPh('act'), { kind: 'visible', sel: '#t2tray .t2d', name: 'a die in the tray' },
      noInd, { kind: 'visible', sel: '#t2goal', name: 'goal track printed on the border' }, budgetC, onePulse,
      { kind: 'fn', name: 'no turn rail, dock or banner', fn: function () { return !shown('#srail li, #sdock .sbtn, #pbeat.on, #toast.on').length || 'old chrome visible'; } },
      { kind: 'play', name: 'tapping the pulsing die lifts it', snap: function () { return T2.sel; }, steps: [{ sel: '#t2tray .t2d.pulse' }], idle: function () { return true; }, verify: function (b, a) { return a >= 0 && b < 0 || 'die not lifted ' + a; } }] });
  GXS.add({ id: 'gw-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { ls('gw-table', null); showTitle(); BXP.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'only the known gaps are missing', fn: function () { var m = BXP.missing().join('; '); return m === XBOX.peoples.n + ' 61 of 62 cards; ' + XBOX.gov.n + ' 17 of 34 cards and tiles; ' + XBOX.siege.n + ' 1 of 7 cards and tokens' || m; } },
      { kind: 'fn', name: 'ours per box', fn: function () { var w = { base: 133, oak: 1, keepers: 32, peoples: 61, joke: 2, smithy: 12, gov: 17, glass: 2, siege: 1 }, bad = Object.keys(w).filter(function (k) { return BXP.total(k) !== w[k]; }).map(function (k) { return k + ' ' + BXP.total(k); }); return !bad.length || bad.join(', '); } },
      { kind: 'tap', sel: '.bplist [data-bpsw="keepers"]', name: 'leave one expansion out', state: function () { return !!SEATS.opt().x.keepers; }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="keepers"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b >= 29 || b + ' cards shown'; } },
      { kind: 'fn', name: 'every card has a name, a text and a picture', fn: function () { var bad = [].filter.call(document.querySelectorAll('.bpcards [data-bpcard]'), function (e) { return !e.querySelector('.bpp img, .bpp svg, .bpp .bpbt > *, .bpp .bpcp > i'); }).length; return !bad || bad + ' without picture'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
  GXS.add({ id: 'gw-die', name: 'A die lifted', ask: 'With the Legion die lifted, do your armies glow?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); actNow(); liftUse('amove') < 0 && liftUse('cmove') < 0 && liftFace('C'); return wait(400); },
    checks: [{ kind: 'visible', sel: '#t2tray .t2d.up', name: 'lifted die' }, { kind: 'fn', name: 'targets glow', fn: function () { return document.querySelectorAll('#t2L .t2g').length + shown('#t2tray .tgt, #t2rim .tgt, #company.t2tgt').length >= 1 || 'no glow'; } }, budgetC] });
  GXS.add({ id: 'gw-army', name: 'An army lifted', ask: 'Gold = march, red = attack: can you tell where it may go?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); actNow(); if (liftUse('amove') >= 0 || liftUse('attack') >= 0) { var tg = T2.targets(), r = Object.keys(tg.r).filter(function (x) { return tg.r[x].some(function (a) { return a.kind === 'from'; }); })[0]; if (r) { T2.from = r; render(); } } return wait(400); },
    checks: [{ kind: 'fn', name: 'home + destinations glow', fn: function () { return document.querySelectorAll('#t2L .t2g.home').length === 1 && document.querySelectorAll('#t2L .t2g.go, #t2L .t2g.atk').length >= 1 || 'glows ' + document.querySelectorAll('#t2L .t2g').length; } }, budgetC,
      { kind: 'play', name: 'tapping a destination plays the march', snap: function () { return G.log.length; }, steps: [{ name: 'the first glowing destination', sel: function () { var g = document.querySelector('#t2L .t2g.go, #t2L .t2g.atk'); return g && document.querySelector('#dyn .tok.tbf[data-rid="' + g.getAttribute('data-tap').slice(2) + '"]') || g; } }], assist: function () { return document.querySelector(window.PH && PH.on ? '#phSheet[data-mode=ask] .twr' : '[data-sp="0"]'); }, idle: function () { return !(T2.split && T2.split.length); }, verify: function (b, a) { return a > b || 'nothing played'; } }] });
  GXS.add({ id: 'gw-battle', name: 'Battle tray', ask: 'Do both armies roll dice beside the region, hits lit?', seed: 3, when: booted,
    setup: function () {
      chapterAct('c09', 3); G.A.drakeford = { pt: [2, 0, 0] }; G.A.ferrystone = { hl: [3, 1, 1] }; G.pol.hl.s = 0; G.pol.hl.a = true;
      startBattle(G, 'D', 'ferrystone', 'drakeford', null, {}); var k = 0, evs = [];
      while (G.pend && G.pend.h === 'battle' && k++ < 20) { performMove(G, AI.move(G, 'normal')); evs = G.ev.slice(); G.ev = []; if (evs.some(function (e) { return e.k === 'round'; })) break; }
      UI.hold = false; playEvents(evs, false); SIMPLE.pending = 'round'; render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#t2bt.on .btray', name: 'battle tray' },
      { kind: 'fn', name: 'dice = dice rolled, hits lit', fn: function () { var R = SIMPLE.round && SIMPLE.round.B; if (!R) return 'no round'; var n = shown('#t2bt .t2p').length, h = shown('#t2bt .t2p.hit').length, hit = function (o) { return o.r.filter(function (v) { return v >= o.need; }).length; }; return n === R.ra.r.length + R.rd.r.length && h === hit(R.ra) + hit(R.rd) || 'dice ' + n + ' hits ' + h; } },
      { kind: 'fn', name: 'the tray stands beside the region', fn: function () { var t = document.getElementById('t2bt').getBoundingClientRect(), b = document.getElementById('board').getBoundingClientRect(); return t.left >= b.left - 1 && t.right <= b.right + 1 && t.top >= b.top - 1 && t.bottom <= b.bottom + 1 || 'tray off the board'; } }, budgetC,
      { kind: 'play', name: 'tapping the dice clears them', snap: function () { return SIMPLE.pending; }, steps: [{ sel: '#t2bdice' }], idle: function () { return true; }, verify: function (b, a) { return b === 'round' && a !== 'round' || 'still ' + a; } }] });
  GXS.add({ id: 'gw-watch', name: 'Watch roll', ask: 'Do the Watch dice roll beside the relic, finds lit?', seed: 7, when: booted,
    setup: function () { chapterAct('c09', 7); var e = { k: 'hunt', rolls: [6, 2, 5], need: 5, hits: 2 }; SIMPLE.hunt = { e: e, dmg: 1, tile: null }; SIMPLE.pending = 'hunt'; render(); return wait(300); },
    checks: [{ kind: 'fn', name: '3 Watch dice, 2 lit', fn: function () { var n = shown('#t2bt .t2p').length, h = shown('#t2bt .t2p.hit').length; return n === 3 && h === 2 || 'dice ' + n + ' hits ' + h; } }, onePulse, budgetC,
      { kind: 'play', name: 'tapping the Watch dice clears them', snap: function () { return SIMPLE.pending; }, steps: [{ sel: '#t2bdice' }], idle: function () { return true; }, verify: function (b, a) { return b === 'hunt' && a !== 'hunt' || 'still ' + a; } }] });
  GXS.add({ id: 'gw-card', name: 'Card lifted', ask: 'Can you read the card you lifted from your hand?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); actNow(); var c = G.hand[UI.side][0]; if (c) T2.cardZoom(c); return wait(300); },
    checks: [{ kind: 'visible', sel: '#t2zoom .zc', name: 'card zoom' },
      { kind: 'tap', sel: '#t2zoom .zx', name: 'close the card', state: function () { return !!document.getElementById('t2zoom'); }, expect: function (b, a) { return b === true && a === false || 'zoom did not close'; } }] });
  GXS.add({ id: 'gw-scen', name: 'Scenario card', ask: 'Does the scenario card say how to win this chapter?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); actNow(); T2.scenZoom(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#t2zoom .scard h3', name: 'chapter title' }, { kind: 'text', sel: '#t2zoom .scard', re: /turn/i, name: 'turn limit' },
      { kind: 'tap', sel: '#t2zoom .zx', name: 'close it', state: function () { return !!document.getElementById('t2zoom'); }, expect: function (b, a) { return b === true && a === false || 'zoom did not close'; } }] });
  GXS.add({ id: 'gw-own', name: 'Own-hunt goal', ask: 'Does the hunting chapter say only your own hunts (your dice, riders you sent) count?', seed: 6, when: booted,
    setup: function () { chapterAct('c41', 6); actNow(); T2.scenZoom(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#t2zoom .scard h3', name: 'chapter title' }, { kind: 'text', sel: '#t2zoom .scard', re: /your own hunts/i, name: 'own-hunt goal' }] });
  GXS.add({ id: 'gw-rival', name: 'Rival seat', ask: 'Is it clear the rival acts (seat token), with nothing to tap?', seed: 5, when: booted,
    setup: function () { chapterAct('c09', 5); var k = 0; while (!G.win && !(G.phase === 'act' && sideToAct(G) === 'G') && k++ < 300) { performMove(G, AI.move(G, 'normal')); G.ev = []; } SIMPLE.pending = null; SIMPLE.cur = null; UI.hold = true; render(); return wait(300); },
    checks: [{ kind: 'fn', name: 'nothing pulses, nothing to touch at the table edge (only the rival dice row), one sentence: Night Court is acting', fn: function () { var s = document.querySelector('#t2mat .t2say'), say = s ? s.textContent.trim() : ''; return pulses() === 0 && say === 'Night Court is acting' && s.getAttribute('data-side') === 'G' && !shown('#t2tray .t2d, #t2tray .t2done').filter(function (e) { return !e.closest('.t2rvrow'); }).length && !!document.querySelector('#t2tray .t2rvrow .t2rv') || 'pulses ' + pulses() + ' line ' + say; } }, noInd, budgetC] });
  GXS.add({ id: 'gw-did', name: 'What he did', ask: 'Is it clear what the rival just did, where, and what to touch now?', seed: 5, when: booted,
    setup: function () { chapterAct('c09', 5); actNow(); var r = REGIONS.filter(function (x) { return armyAt(G, x.id, 'G'); })[0].id, q = REG[r].adj[0]; DIR.lastTurn = [{ rids: [r, q], cap: 'Night Court marches on ' + rn(q), moves: [{ from: r, to: q }], kind: 'event' }]; PH.traceOff = ''; T2.sel = -1; render(); PH.look([q]); return wait(900); },
    checks: [{ kind: 'visible', sel: '#dkDid', name: 'a note on the map where it happened' }, { kind: 'fn', name: 'an arrow, his move in one quiet line, my order in the line', fn: function () { var l = document.getElementById('dkLast'), s = document.getElementById('t2say').textContent; return !!document.querySelector('#gwK .did') && l && !l.hidden && /marches on/.test(l.textContent) && /pick a die/.test(s) || 'line ' + s; } }] });
  GXS.add({ id: 'gw-small', name: 'Smaller table', ask: 'Chapter 2: is the rest of the map folded away, two dice faces in play?', seed: 4, when: booted,
    setup: function () { chapterAct('c02', 4); actNow(); return wait(400); },
    checks: [{ kind: 'fn', name: 'out-of-play regions veiled', fn: function () { var n = document.querySelectorAll('#t2L .t2veil').length; return n >= 20 && n < 104 || 'veils ' + n; } },
      { kind: 'fn', name: 'no cards or nations yet', fn: function () { return !shown('#t2tray .t2card, #t2tray .t2deck').length || 'components out early'; } }, budgetC, onePulse] });
  GXS.add({ id: 'gw-gloam', name: 'Play the Night Court', ask: 'As the Night Court, can you send dice to the Watch box?', seed: 6, when: booted,
    setup: function () { begin({ side: 'G', seed: 6, simple: true }); var k = 0; while (G.phase !== 'hunt' && k++ < 20) performMove(G, AI.move(G, 'normal')); G.ev = []; SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn; UI.hold = false; SIMPLE.pending = null; SIMPLE.cur = SIMPLE.decide(); render(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#t2tray .t2hd', name: 'Watch dice in the tray' }, { kind: 'visible', sel: '#t2wbox.tgt', name: 'Watch box glows' },
      sayPh('hunt'),
      { kind: 'play', name: 'hunt dice sent', snap: function () { return G.phase; }, steps: [{ sel: '#t2tray .t2hd' }, { sel: '#t2cup' }], idle: function () { return true; }, verify: function (b, a) { return b === 'hunt' && a !== 'hunt' || 'phase ' + a; } }] });
  GXS.add({ id: 'gw-book', name: 'Rulebook page from the mat', ask: 'Does the page match the phase on the mat, with a picture of the table?', seed: 6, when: booted,
    setup: function () { GXS.boardOpen(); return wait(300).then(function () { document.getElementById('t2rules').click(); return wait(300); }); },
    checks: [{ kind: 'visible', sel: '#gxr .gxr-book', name: 'rulebook open' }, { kind: 'visible', sel: '#gxr .gxr-pic', name: 'table picture' },
      { kind: 'fn', name: 'page = the mat phase', fn: function () { var h = document.querySelector('#gxr h2'), w = BOOK.PAGES.filter(function (p) { return p.id === T2.PAGE[T2.STEPS[T2.phase().i][0]]; })[0]; return h && h.textContent === w.title || 'page ' + (h && h.textContent); } },
      { kind: 'tap', sel: '#gxr .gxr-x', name: 'close the book', state: function () { return GXR.isOpen(); }, expect: function (b, a) { return b && !a || 'book did not close'; } }] });
  GXS.add({ id: 'gw-company', name: 'The relic walks', ask: 'Is the relic the one thing lit, and does tapping it walk on?', seed: 8, when: booted,
    setup: function () { chapterAct('c03', 8); var k = 0; while (!G.win && G.phase !== 'company' && k++ < 200) { performMove(G, AI.move(G, 'normal')); G.ev = []; } SIMPLE.pending = null; UI.hold = false; SIMPLE.cur = SIMPLE.decide(); render(); return wait(300); },
    checks: [{ kind: 'fn', name: 'relic lit', fn: function () { return !!document.querySelector('#company.t2tgt') || G.phase !== 'company' || 'relic not lit'; } }, budgetC] });
  GXS.add({ id: 'gw-result', name: 'Result screen', ask: 'Can you play again?', seed: 2, when: booted,
    setup: function () { begin({ side: 'D', seed: 2 }); G.win = { side: 'D', why: 'kiln' }; G.phase = 'over'; UI.ended = false; showResult(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#resRow .btn', name: 'Play again' }, { kind: 'tap', sel: '#resRow .btn', name: 'new game', state: function () { return !!G && !G.win; }, expect: function (b, a) { return a === true || 'no new game'; } }] });
  GXS.add({ id: 'gw-rules', name: 'Rules drawer', ask: 'Do the rules read clearly?', seed: 4, when: booted,
    setup: function () { chapterAct('c09', 4); GXH.rules(); return wait(300); },
    checks: [{ kind: 'visible', sel: '#gxr .gxr-book', name: 'rulebook page' }, { kind: 'visible', sel: '#gxr footer .go', name: 'Next' },
      { kind: 'tap', sel: '#gxr footer .go', name: 'next page', state: function () { return document.querySelector('#gxr h2').textContent; }, expect: function (b, a) { return b !== a || 'page did not turn'; } },
      { kind: 'tap', sel: '#gxr .gxr-x', name: 'close the rulebook', state: function () { return GXR.isOpen(); }, expect: function (b, a) { return (b === true && a === false) || 'rulebook did not close'; } },
      { kind: 'tap', get sel() { return shown('#t2rules').length ? '#t2rules' : '#dkPhase'; }, name: 'Rules icon (phone: the strip of phases) opens the page of this phase', state: function () { return GXR.isOpen(); }, expect: function (b, a) { return (b === false && a === true) || 'no rulebook'; } }] });
  GXS.add({ id: 'gw-menu', name: 'Game menu', ask: 'Can you read the menu?', seed: 4, when: booted,
    setup: function () { chapterAct('c09', 4); GX.show('setd'); return wait(400); },
    checks: [{ kind: 'visible', sel: '#setd .gx-drawer-head h2', name: 'Menu title' },
      { kind: 'text', sel: '#setd .gx-drawer-head h2', re: /menu/i, name: 'Menu title text' },
      { kind: 'tap', sel: '#setd .gx-x', name: 'close the menu', state: function () { return document.getElementById('setd').classList.contains('on'); }, expect: function (b, a) { return (b === true && a === false) || 'menu did not close'; } },
      { kind: 'tap', sel: '#t2menu', name: 'menu reopen', state: function () { return document.getElementById('setd').classList.contains('on'); }, expect: function (b, a) { return (b === false && a === true) || 'menu did not open'; } }] });
  // design pass (arc.js): a chapter's war table with its fronts on the board, and the mid-chapter event card
  function chapterAct(id, seed) {
    var c = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(function (x) { return x.id === id; })[0])), feats = CAMPX.featsUpTo(CAMPAIGN, id);
    begin({ side: 'D', seed: seed, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, c, {}, null, feats); } });
    toAct('D'); SIMPLE.checkT = G.turn; SIMPLE.rollT = G.turn; SIMPLE.pending = null; SIMPLE.cur = SIMPLE.decide(); render();
  }
  GXS.add({ id: 'gw-event', name: 'Fate card', ask: 'Is a fate card dealt onto the table, and does tapping it show its two choices?', seed: 7, when: booted,
    setup: function () { chapterAct('c06', 7); G.scn.arc.ev.t = G.turn; actNow(); ARC.evCard(); render(); diceTab(); return wait(500); },
    checks: [{ kind: 'visible', sel: '#t2fate', name: 'fate card on the table' }, onePulse,
      { kind: 'tap', sel: '#t2fate', name: 'tap reads the card', state: function () { return !!document.querySelector('#arcev [data-primary]'); }, expect: function (b, a) { return b === false && a === true || 'no fate choices'; } }] });
  // director camera (director.js, CAMERA-CHECK.md): a rival shot frozen mid-hold, and a battle frozen on its dice beats
  function shotOn(want) {   // play on (both sides by the computer) until the rival's next move is a shot of this kind, then stage it with the director on
    var k = 0, m = null, p = null;
    while (G && !G.win && k++ < 500) { m = AI.move(G, 'normal'); p = null; if (sideToAct(G) === 'G') { try { p = DIR.preview(m, 'G'); } catch (e) { } } if (p && want(p, m)) break; performMove(G, m); G.ev = []; m = null; }
    if (!m) return wait(10); UI.fast = false; window.ANIM = true; DIR.clock = 1; SIMPLE.pending = null; SIMPLE.cur = null; UI.hold = true; clearTimeout(UI.timer); render(); T2.fitAll();
    return wait(700).then(function () { DIR.ready = true; clearTimeout(UI.timer); try { DIR.home(true); } catch (e) { } DIR.stage(m, true, false); });
  }
  function inFrame() { var s = DIR.cur; if (!s) return 'no shot running'; var V = DIR.view(), w = (s.rids || []).map(function (r) { return DIR.where(r, V); }); return w.length && w.every(function (x) { return x === 'c70'; }) || 'frame ' + w.join('/'); }
  function capOk() { var s = DIR.cur, e = document.getElementById('t2say'), t = e ? e.textContent.trim() : ''; return !!s && t === s.cap && t.split(' ').length <= 10 && document.body.classList.contains('dirshot') || 'line ' + t + ' / shot ' + (s && s.cap); }
  GXS.add({ id: 'gw-shot', name: 'Rival shot', ask: 'Is the camera on the rival\'s move (mover and target framed, central), with ONE sentence saying what it does?', seed: 5, when: booted,
    setup: function () { chapterAct('c09', 5); DIR.freeze = false; return shotOn(function (p) { return p.rids.length >= 1 && p.cap && !p.round; }).then(function () { return wait(1150); }).then(function () { DIR.freeze = true; return wait(50); }); },
    checks: [{ kind: 'fn', name: 'a shot is running, its places in the central 70%', fn: inFrame }, { kind: 'fn', name: 'the line is the shot\'s sentence (<= 10 words) for the whole shot', fn: capOk }, budgetC] });
  GXS.add({ id: 'gw-beat', name: 'Battle beats', ask: 'Does the battle play in beats on its region (attacker dice, then defender dice), with the battle sentence?', seed: 6, when: booted,
    setup: function () { chapterAct('c09', 6); DIR.freeze = false; return shotOn(function (p) { return !!(p.round && p.round.B); }).then(function () { var n = 0; window.__threw = 0; function poll() { var b = DIR.bprev && DIR.bprev.hold && [].filter.call(document.querySelectorAll('#t2bt .bbt'), function (e) { return /Throw your dice/.test(e.textContent); })[0]; if (b && DIR.waiting) { __threw = 1; DIR.go(); } return (DIR.bstage >= 2 && !(DIR.bprev && DIR.bprev.hold) || n++ > 120) ? 0 : wait(50).then(poll); } return poll(); }).then(function () { DIR.freeze = true; return wait(60); }); },   // beats start after the camera glide (420 ms + 250): wait for beat 2, not a fixed time
    checks: [{ kind: 'fn', name: 'the battle waited for my throw', fn: function () { return window.__threw === 1 || 'the dice rolled by themselves'; } }, { kind: 'fn', name: 'my battle is the large scene', fn: function () { return !!document.querySelector('#t2bt .bscene') || 'no scene'; } }, { kind: 'fn', name: 'battle tray in beat 2 or 3 beside the region', fn: function () { var e = document.getElementById('t2bt'); return !!e && /\bdirb\b/.test(e.className) && /\bb[23]\b/.test(e.className) || 'tray ' + (e && e.className); } }, { kind: 'fn', name: 'every die on the ground shows the number that was rolled', fn: function () { var B = DIR.cur.B, n = 0, bad = [], me = DIR.cur.as === T2.me(); [['mine', me ? B.ra : B.rd], ['his', me ? B.rd : B.ra]].forEach(function (q) { document.querySelectorAll('#t2bt .bdr.' + q[0] + ' .bdie').forEach(function (d, i) { d.getAnimations({ subtree: true }).forEach(function (a) { a.finish(); }); var r = d.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), f = e && e.closest('.bfc'), v = f ? f.querySelectorAll('i').length : 0; n++; if (v !== q[1].r[i]) bad.push(q[0] + ' shows ' + v + ', rolled ' + q[1].r[i]); }); }); return n > 0 && !bad.length || (bad.join('; ') || 'no dice'); } }, { kind: 'fn', name: 'battle region framed', fn: inFrame }, { kind: 'fn', name: 'battle sentence', fn: function () { var r = capOk(); return r === true && /^Battle at /.test(DIR.cur.cap) || r; } }] });
})();

// Phone Edition scenarios (?scn=pe-...): every id builds ONE table state; checks read the table objects (TABLETOP-SPEC.md acceptance).
(function () {
  if (!window.GXS || !window.PEUI) return;
  GXS.glowSel = '#pe .pe-tgt';
  var U = window.PEUI, booted = function () { return !!(U.state && U.state()); };
  var shown = function (sel) { return [].filter.call(document.querySelectorAll(sel), function (e) { var r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && +cs.opacity > 0; }); };
  var phone = function () { return innerWidth < 820; };
  var icons = { kind: 'fn', name: '<= 4 icons on the top strip', fn: function () { var n = shown('#pe-top button').length; return n <= 4 || 'icons ' + n; } };
  var mats = { kind: 'fn', name: 'relic road, Corruption track and Watch mat on the table', fn: function () { return shown('#pe-road .pe-relic').length === 1 && shown('#pe-corr .pe-big').length === 1 && shown('#pe-watch').length === 1 || 'mats missing'; } };
  var board = { kind: 'fn', name: 'board >= 70% of the phone screen', fn: function () { if (!phone()) return true; var r = document.getElementById('pe-wrap').getBoundingClientRect(), a = r.width * r.height / (innerWidth * innerHeight); return a >= 0.7 || 'board ' + Math.round(a * 100) + '%'; } };
  var noOverlay = { kind: 'fn', name: 'no overlay over the board', fn: function () {
    var b = document.getElementById('pe-bwrap').getBoundingClientRect(), bad = [];
    document.querySelectorAll('body *').forEach(function (e) {
      if (e.id === 'pe' || e.id === 'gxscn-tag' || e.closest('#pe-road,#pe-corr,#pe-watch,#pe-hand,#gxscn-tag,svg') || e.closest('.pe-ghost')) return;
      var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
      var r = e.getBoundingClientRect(); if (!r.width || !r.height || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      if (e.closest('[hidden]') || e.offsetParent === null && cs.position !== 'fixed') return;
      if (r.right > b.left + 2 && r.left < b.right - 2 && r.bottom > b.top + 2 && r.top < b.bottom - 2) bad.push(e.id || e.className || e.tagName);
    });
    return !bad.length || 'overlay: ' + bad.slice(0, 3).join(', ');
  } };
  var noWords = { kind: 'fn', name: 'at most one short line of text', fn: function () { var t = (document.getElementById('pe-say').textContent || '').trim(), w = t ? t.split(/\s+/).length : 0; return w <= 8 || 'line has ' + w + ' words'; } };
  var BASE = [icons, mats, board, noOverlay, noWords];
  var phase = function (p) { return { kind: 'fn', name: 'table shows phase ' + p, fn: function () { return document.getElementById('pe').dataset.phase === p || 'phase ' + document.getElementById('pe').dataset.phase; } }; };
  function fresh(n, seed) { U.start(n, seed || 7); U.closeWin(); return U.state(); }
  function rolled(n, seed) { var s = fresh(n, seed); return Promise.resolve(U.roll()).then(function () { return U.state(); }); }
  function placeAll(s) { U.lift = null; var c = PE.clone(s); c.plan = []; PE.autoPlan(c, 'hard', 'balanced'); c.plan.forEach(function (m) { PE.place(s, m.i >= 0 ? m.i : m.k, m.t); }); U.lift = null; U.render(); }
  var st = function () { return U.state(); };

  GXS.add({ id: 'pe-roll', name: 'Phone Edition: dice in the tray', ask: 'Is it clear you tap the tray to roll?', seed: 7, when: booted,
    setup: function () { fresh(1); },
    checks: BASE.concat([phase('roll'), { kind: 'fn', name: 'the tray pulses', fn: function () { return document.getElementById('pe-tray').classList.contains('pulse') || 'no pulse'; } },
      { kind: 'tap', sel: '#pe-tray', name: 'tap the tray rolls', state: function () { return st().phase; }, expect: function (a, b) { return a === 'roll' && b === 'place' || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-place', name: 'Phone Edition: rolled dice', ask: 'Do the dice show what they do?', seed: 7, when: booted,
    setup: function () { return rolled(1); },
    checks: BASE.concat([phase('place'), { kind: 'visible', sel: '#pe-tray .pe-die.live', name: 'a live die' },
      { kind: 'tap', sel: '#pe-tray .pe-die.live', name: 'tap a die picks it up or puts it down', state: function () { return U.lift; }, expect: function (a, b) { return a !== b || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-lift', name: 'Phone Edition: a lifted die', ask: 'Do the places it can go glow?', seed: 7, when: booted,
    setup: function () { return rolled(1).then(function (s) { U.lift = s.dice.E.indexOf('B'); U.render(); }); },
    checks: BASE.concat([{ kind: 'visible', sel: '#pe-tray .pe-die.up', name: 'lifted die' }, { kind: 'fn', name: 'targets glow', fn: function () { return document.querySelectorAll('#pe-tg .pe-glow').length >= 1 || 'no glow'; } },
      { kind: 'tap', sel: '#pe-board polygon.pe-tgt', name: 'tap a glowing province places the die', state: function () { return st().plan.length; }, expect: function (a, b) { return b === a + 1 || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-relic', name: 'Phone Edition: relic die lifted', ask: 'Does the road glow for the relic die?', seed: 7, when: booted,
    setup: function () { return rolled(1).then(function (s) { U.lift = s.dice.E.indexOf('L'); U.render(); }); },
    checks: BASE.concat([{ kind: 'fn', name: 'road glows', fn: function () { return document.getElementById('pe-road').classList.contains('pe-tgt') || 'road not lit'; } },
      { kind: 'tap', sel: '#pe-road', name: 'tap the road places the relic die', state: function () { return st().plan.map(function (m) { return m.t; }).join(); }, expect: function (a, b) { return /road/.test(b) && !/road/.test(a) || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-placed', name: 'Phone Edition: all dice placed', ask: 'Is the hourglass the next thing?', seed: 7, when: booted,
    setup: function () { return rolled(1).then(function (s) { placeAll(s); }); },
    checks: BASE.concat([{ kind: 'fn', name: 'hourglass pulses', fn: function () { return document.getElementById('pe-done').classList.contains('pulse') || 'no pulse'; } }, { kind: 'visible', sel: '#pe-board .pe-pdie, #pe-road .pe-pd', name: 'a placed die on the table' },
      { kind: 'tap', sel: '#pe-done', name: 'the hourglass ends the turn (rival plays, new round)', state: function () { return st().round + ':' + st().turn; }, expect: function (a, b) { return b !== a || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-back', name: 'Phone Edition: take a die back', ask: 'Can you take a placed die back?', seed: 7, when: booted,
    setup: function () { return rolled(1).then(function (s) { placeAll(s); }); },
    checks: BASE.concat([{ kind: 'tap', sel: '#pe-road .pe-pd, #pe-board .pe-pdie', name: 'tap a placed die returns it', state: function () { return st().plan.length; }, expect: function (a, b) { return b === a - 1 || a + '>' + b; } }]) });
  GXS.add({ id: 'pe-rival', name: 'Phone Edition: the rival\'s turn', ask: 'Is it clear the rival is playing?', seed: 7, when: booted,
    setup: function () { var s = fresh(8); s.turn = 'N'; s.phase = 'roll'; PE.roll(s); U.busy = true; U.render(); document.getElementById('pe-cdice').innerHTML = s.dice.N.map(function (f, i) { return '<button type="button" class="pe-die N" aria-label="Court die"><svg viewBox="0 0 100 100"></svg></button>'; }).join(''); },
    checks: BASE.concat([phase('rival'), { kind: 'fn', name: 'your tray is empty, the Court seat glows', fn: function () { return document.querySelectorAll('#pe-tray .pe-die').length === 0 && document.getElementById('pe').classList.contains('turnN') || 'tray or seat wrong'; } }]) });
  GXS.add({ id: 'pe-ch4', name: 'Phone Edition: chapter 4 (Fortify die)', ask: 'Is the shield die clear?', seed: 9, when: booted,
    setup: function () { var s = fresh(4, 9); return Promise.resolve(U.roll()).then(function () { s.dice.E = ['S', 'B', 'L']; U.lift = 0; U.render(); }); },
    checks: BASE.concat([{ kind: 'fn', name: 'shield targets glow', fn: function () { return document.querySelectorAll('#pe-tg .pe-glow').length >= 1 || 'no glow'; } }]) });
  GXS.add({ id: 'pe-full', name: 'Phone Edition: full board, cards, banners', ask: 'Can you read the 14-province board?', seed: 3, when: booted,
    setup: function () { return rolled(16, 3); },
    checks: BASE.concat([{ kind: 'fn', name: '14 provinces lit', fn: function () { return document.querySelectorAll('#pe-board .pe-prov:not(.dark)').length === 14 || 'lit ' + document.querySelectorAll('#pe-board .pe-prov:not(.dark)').length; } }, { kind: 'visible', sel: '#pe-cards .pe-card', name: 'a card in the tray' }, { kind: 'visible', sel: '#pe-board .pe-nat', name: 'a nation banner' }]) });
  GXS.add({ id: 'pe-boss', name: 'Phone Edition: champion chapter', ask: 'Is the champion visible?', seed: 4, when: booted,
    setup: function () { fresh(20, 4); },
    checks: BASE.concat([phase('roll')]) });
  GXS.add({ id: 'pe-danger', name: 'Phone Edition: high Corruption', ask: 'Is the Corruption danger obvious?', seed: 5, when: booted,
    setup: function () { var s = fresh(12, 5); s.corr = 6; s.relic = 5; s.eyes = 2; U.render(); },
    checks: BASE.concat([{ kind: 'eq', name: 'Corruption number = engine', a: function () { return +document.getElementById('pe-cn').textContent; }, b: function () { return st().corr; } }, { kind: 'eq', name: 'relic station = engine', a: function () { return +getComputedStyle(document.getElementById('pe-relic')).getPropertyValue('--k'); }, b: function () { return st().relic; } }]) });
  // windows (closable, X >= 44 px)
  GXS.add({ id: 'pe-rules', name: 'Phone Edition: rulebook', ask: 'Do the 6 pictures explain the game?', seed: 7, when: booted,
    setup: function () { fresh(1); U.openRules(); },
    checks: [{ kind: 'fn', name: '6 rule pictures', fn: function () { return shown('.pe-rule').length === 6 || shown('.pe-rule').length; } }, { kind: 'tap', sel: '#pe-win .pe-x', name: 'X closes', state: function () { return document.getElementById('pe-win').hidden; }, expect: function (a, b) { return !a && b; } }] });
  GXS.add({ id: 'pe-menu', name: 'Phone Edition: menu', ask: 'Is Classic Edition in the menu?', seed: 7, when: booted,
    setup: function () { fresh(1); U.openMenu(); },
    checks: [{ kind: 'text', sel: '#pe-win [data-m="classic"]', re: /Classic/, name: 'Classic Edition button' }, { kind: 'visible', sel: '#pe-win [data-m="chap"]', name: 'Chapters' }] });
  GXS.add({ id: 'pe-card', name: 'Phone Edition: chapter card', ask: 'Is the goal clear from the card?', seed: 7, when: booted,
    setup: function () { fresh(6); U.openCard(true); },
    checks: [{ kind: 'visible', sel: '.pe-scard .pe-goal', name: 'goal row' }, { kind: 'tap', sel: '#pe-go', name: 'to the table', state: function () { return document.getElementById('pe-win').hidden; }, expect: function (a, b) { return !a && b; } }] });
  GXS.add({ id: 'pe-result', name: 'Phone Edition: victory card', ask: 'Is the result and next step clear?', seed: 7, when: booted,
    setup: function () { var s = fresh(2); s.relic = 8; s.win = 'E'; s.why = 'relic'; U.render(); U.result(); },
    checks: [{ kind: 'text', sel: '.pe-res h2', re: /Victory/, name: 'Victory' }, { kind: 'visible', sel: '[data-r="next"]', name: 'Next chapter' }] });
})();

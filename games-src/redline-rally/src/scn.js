// Redline Rally scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly.
(function () {
  if (!window.GXS) return;
  if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Limelight');   // the poster's own title face, inlined by build.py; the check still proves that it loads
  var booted = function () { return typeof LOOK3 !== 'undefined' && /ready|flat/.test(LOOK3.state) && typeof G !== 'undefined' && typeof startGame === 'function' && typeof UI !== 'undefined' && !!document.querySelector('.tbox,#mat .gate'); };
  var later = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, $ = function (s) { return document.querySelector(s); };
  function begin(o) { UI.fast = true; window.ANIM = false; startGame(Object.assign({ hum: 1 }, o)); }
  function corner(eng) { begin({ track: 'canyon', laps: 1, opp: 3, diff: 'normal', seed: 9 }); var c = G.cars[0]; c.pos = T(G).list[1].idx - 5; c.hand = ['4', '4', '3', '4', '2', '1', '3']; c.gear = 2; c.eng = eng; freshVis(); UI.gear = 2; UI.sel = [0, 2]; buildMap(); drawPlan(); return later(300); }
  GXS.boardOpen = function () { if (booted()) begin({ track: 'canyon', laps: 1, opp: 3, diff: 'normal', seed: 5 }); };
  var see = function (sel, name) { return { kind: 'visible', sel: sel, name: name }; }, fn = function (name, f) { return { kind: 'fn', name: name, fn: f }; };
  GXS.add({ id: 'rr-board', name: 'My mat, hand and the track', ask: 'Do you see your mat, your hand and your car?', seed: 5, when: booted,
    setup: function () { begin({ track: 'canyon', laps: 1, opp: 3, diff: 'normal', seed: 5 }); return later(400); },
    checks: [see('#goB', 'Ready button'), see('#gears .knob', 'gear stick'), see('#hand .cd', 'a card in hand'), see('#mat .engine .cd:last-child', 'the top heat card on the engine'), see('#map', 'track'), see('#car0', 'my car'),
      fn('seven cards in hand', function () { return G.cars[0].hand.length === 7 && document.querySelectorAll('#hand .cd').length === 7 || 'hand ' + G.cars[0].hand.length; }),
      fn('the engine shows every heat card I can pay', function () { var n = document.querySelectorAll('#mat .engine .cd').length; return n === G.cars[0].eng && n > 0 || 'cards ' + n + ', engine ' + G.cars[0].eng; }),
      fn('the rivals chose before me', function () { return G.cars.slice(1).every(function (c) { return !!c.plan; }) || 'a rival has no plan yet'; }),
      fn('no old dashboard', function () { return !document.querySelector('#trk,#dockt,#bulbbtn,#tray') || 'old layer found'; })] });
  GXS.add({ id: 'rr-corner', name: 'Corner: the price is on the road', ask: 'Does the corner say what it costs?', seed: 9, when: booted, setup: function () { return corner(6); },
    checks: [fn('corner note', function () { var t = $('#tags').textContent; return /Limit \d+, you go 7: \d heat/.test(t) || t; }), see('#mGhost rect', 'ghost car')] });
  GXS.add({ id: 'rr-spin', name: 'Corner: not enough heat', ask: 'Does it warn that you spin?', seed: 9, when: booted, setup: function () { return corner(0); },
    checks: [fn('spin note', function () { var t = $('#tags').textContent; return /you spin/.test(t) || t; })] });
  GXS.add({ id: 'rr-first', name: 'First game, part 1', ask: 'Do you know what to do?', seed: 5, when: booted, setup: function () { UI.fast = true; window.ANIM = false; firstGame(1); return later(300); },
    checks: [fn('gears and cards I can touch glow', function () { return !!document.querySelector('#gears .gb.lit') && document.querySelectorAll('#hand .cd.lit').length > 0; }), fn('the whole table from the first second', function () { return !!document.querySelector('#mat .engine .cd') && document.querySelectorAll('.rm').length === 3 && !!document.querySelector('.pile') || 'something is hidden'; }), see('#goB', 'Ready button')] });
  function added(box, track, pos, gear) { begin({ track: track, laps: 1, opp: 6, diff: 'normal', seed: 4, exp: [box] }); var c = G.cars[0]; c.pos = pos; c.gear = gear; c.hand = ['4', '2', '1', '3', '2', 'X', '1']; ['flood', 'tunnel', 'gravel', 'chic'].forEach(function (k) { try { localStorage.removeItem('rr_t_' + k); } catch (e) { } }); UI.told = null; UI.gear = gear; UI.sel = []; freshVis(); buildMap(); drawPlan(); lookAtMe(true); return later(300); }
  GXS.add({ id: 'rr-water', name: 'Added box 1: water', ask: 'Does the stick show what a lower gear costs?', seed: 4, when: booted, setup: function () { return added(1, 'storm', 40, 3); },
    checks: [fn('gear 1 costs 2, gear 2 costs 1', function () { return gearOpts(G.cars[0], G).map(function (o) { return o.cost; }).join('') === '2100' || 'costs differ'; }), fn('the 2 is on the stick', function () { var e = $('#gears .g1 em i'); return !!e && e.textContent === '2' || 'no 2'; })] });
  GXS.add({ id: 'rr-tunnel', name: 'Added box 2: tunnel', ask: 'Can you see that you are in a tunnel?', seed: 4, when: booted, setup: function () { return added(2, 'pass', 62, 3); }, checks: [fn('inside a tunnel', function () { return inSpan(G, G.cars[0].pos, 'tunnel') || 'outside'; }), see('#car0', 'my car')] });
  GXS.add({ id: 'rr-gravel', name: 'Added box 3: gravel', ask: 'Can you see where the gravel lies?', seed: 4, when: booted, setup: function () { return added(3, 'ochre', 10, 3); }, checks: [fn('gravel ahead', function () { return onGravel(G, G.cars[0].pos + 3, 0) || 'none'; }), see('#car0', 'my car')] });
  GXS.add({ id: 'rr-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { showTitle(); BXP.open(); return later(200); },
    checks: [{ kind: 'fn', name: 'every box holds the published pieces', fn: function () { return BXP.missing().join(', ') || true; } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x2"]', name: 'leave one box out', state: function () { return UI.set.exp.indexOf(2) >= 0; }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="x2"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b >= 13 || b + ' cards shown'; } },
      { kind: 'fn', name: '13 pieces in the tunnel box', fn: function () { return BXP.total('x2') === 13 || 'total ' + BXP.total('x2'); } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
  GXS.add({ id: 'rr-result', name: 'The end of a race', ask: 'Can you read who won and why?', seed: 3, when: booted,
    setup: function () { begin({ track: 'canyon', laps: 1, opp: 3, diff: 'normal', seed: 3 }); G.cars[0].pos = total(G); G.over = true; G.phase = 'over'; G.rank = rankList(G); showResult(); return later(200); }, checks: [see('#again', 'Race again'), see('.stand', 'standings')] });
})();

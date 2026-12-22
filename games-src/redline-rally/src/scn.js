// Redline Rally scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof startGame === 'function' && typeof UI !== 'undefined' && !!document.querySelector('.tbox,#mat .gate'); };
  var later = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, $ = function (s) { return document.querySelector(s); };
  function begin(o) { UI.fast = true; window.ANIM = false; startGame(Object.assign({ hum: 1, wx: 'dry' }, o)); }
  function corner(eng) { begin({ track: 'hairpin', laps: 1, opp: 3, diff: 'normal', seed: 9 }); var c = G.cars[0]; c.pos = T(G).list[0].idx - 5; c.hand = ['4', '4', '3', '4', '2', '1', '3']; c.gear = 2; c.eng = eng; freshVis(); UI.gear = 2; UI.sel = [0, 2]; buildMap(); drawPlan(); return later(300); }
  GXS.boardOpen = function () { if (booted()) begin({ track: 'sunline', laps: 1, opp: 4, diff: 'normal' }); };
  var see = function (sel, name) { return { kind: 'visible', sel: sel, name: name }; }, fn = function (name, f) { return { kind: 'fn', name: name, fn: f }; };
  GXS.add({ id: 'rr-board', name: 'My mat, hand and the track', ask: 'Do you see your mat, your hand and your car?', seed: 5, when: booted,
    setup: function () { begin({ track: 'sunline', laps: 1, opp: 4, diff: 'normal', seed: 5 }); return later(400); },
    checks: [see('#goB', 'Ready button'), see('#gears .knob', 'gear stick'), see('#hand .cd', 'a card in hand'), see('#mat .engine .cd', 'a heat card on the engine'), see('#map', 'track'), see('#car0', 'my car'),
      fn('seven cards in hand', function () { return G.cars[0].hand.length === 7 && document.querySelectorAll('#hand .cd').length === 7 || 'hand ' + G.cars[0].hand.length; }),
      fn('the rivals chose before me', function () { return G.cars.slice(1).every(function (c) { return !!c.plan; }) || 'a rival has no plan yet'; }),
      fn('no old dashboard', function () { return !document.querySelector('#trk,#dockt,#bulbbtn,#tray') || 'old layer found'; })] });
  GXS.add({ id: 'rr-corner', name: 'Corner: the price is on the road', ask: 'Does the corner say what it costs?', seed: 9, when: booted, setup: function () { return corner(6); },
    checks: [fn('corner note', function () { var t = $('#tags').textContent; return /Limit \d+, you go 7: \d heat/.test(t) || t; }), see('#mGhost rect', 'ghost car')] });
  GXS.add({ id: 'rr-spin', name: 'Corner: not enough heat', ask: 'Does it warn that you spin?', seed: 9, when: booted, setup: function () { return corner(0); },
    checks: [fn('spin note', function () { var t = $('#tags').textContent; return /you spin/.test(t) || t; })] });
  GXS.add({ id: 'rr-first', name: 'First game, part 1', ask: 'Do you know what to do?', seed: 5, when: booted, setup: function () { UI.fast = true; window.ANIM = false; firstGame(1); return later(300); },
    checks: [fn('no heat and no rivals on the table yet', function () { return !document.querySelector('.engine,.rm,.pile') || 'too much on the table'; }), see('#goB', 'Ready button')] });
  GXS.add({ id: 'rr-result', name: 'The end of a race', ask: 'Can you read who won and why?', seed: 3, when: booted,
    setup: function () { begin({ track: 'sunline', laps: 1, opp: 3, diff: 'normal', seed: 3 }); G.cars[0].pos = total(G); G.over = true; G.phase = 'over'; G.rank = rankList(G); showResult(); return later(200); }, checks: [see('#again', 'Race again'), see('.stand', 'standings')] });
})();

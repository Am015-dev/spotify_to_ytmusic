/* Test scenes (shell/gx-scenario.js): ?scn=<id> */
(function () { if (!window.GXS) return; var ok = function () { return !!window.CC && !!window.CCTitle; }, until = function (f) { return new Promise(function (r) { var n = 0, t = setInterval(function () { if (f() || n++ > 100) { clearInterval(t); r(); } }, 60); }); };
  var pick = function (seed) { CCTable.begin({ mission: 1, level: 'easy', me: 'okko', seats: 3, seed: seed }); return until(function () { return !CC.busy(); }); };
  GXS.boardOpen = function () { return pick(3); };
  GXS.add({ id: 'cc-title', name: 'Title', ask: 'Do you know how to start?', seed: 3, when: ok, setup: function () { CCTitle.show(); }, checks: [{ kind: 'visible', sel: '[data-a="play"]', name: 'Play' }] });
  GXS.add({ id: 'cc-start', name: 'Where I start', ask: 'Can you see where to stand?', seed: 3, when: ok, setup: function () { return pick(3); }, checks: [{ kind: 'visible', sel: '.mk', name: 'a lit space' }, { kind: 'visible', sel: '#rail .sl', name: 'my slots' }] });
  var to = function (k) { return pick(3).then(function () { var n = 0; return new Promise(function (r) { (function step() { if (n++ > 120) return r(); if (!CC.busy()) { if (CC.g.q.k === k) return r(); CCTable.act(0); } setTimeout(step, 80); })(); }); }); };
  GXS.add({ id: 'cc-pick', name: 'My pick', ask: 'Do you know what to take?', seed: 3, when: ok, setup: function () { return to('pick'); }, checks: [{ kind: 'visible', sel: '#tray .cd', name: 'a card to take' }] });
  GXS.add({ id: 'cc-slot', name: 'Slot a card', ask: 'Do you know where the card goes?', seed: 3, when: ok, setup: function () { return to('place'); }, checks: [{ kind: 'visible', sel: '#tray .cd', name: 'my card' }, { kind: 'visible', sel: '#rail .sl', name: 'my slots' }] });
})();

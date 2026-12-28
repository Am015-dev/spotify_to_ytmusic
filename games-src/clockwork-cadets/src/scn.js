/* Test scenes (shell/gx-scenario.js): ?scn=<id> */
(function () { if (!window.GXS) return; var ok = function () { return !!window.CC && !!window.CCTitle; }, until = function (f) { return new Promise(function (r) { var n = 0, t = setInterval(function () { if (f() || n++ > 100) { clearInterval(t); r(); } }, 60); }); };
  var pick = function (seed) { CCTable.begin({ mission: 1, level: 'easy', me: 'okko', seats: 3, seed: seed }); return until(function () { return !CC.busy(); }); };
  GXS.add({ id: 'cc-title', name: 'Title', ask: 'Do you know how to start?', seed: 3, when: ok, setup: function () { CCTitle.show(); }, checks: [{ kind: 'visible', sel: '[data-a="play"]', name: 'Play' }] });
  GXS.add({ id: 'cc-start', name: 'Where I start', ask: 'Can you see where to stand?', seed: 3, when: ok, setup: function () { return pick(3); }, checks: [{ kind: 'visible', sel: '.mk', name: 'a lit space' }, { kind: 'visible', sel: '#rail .sl', name: 'my slots' }] });
})();

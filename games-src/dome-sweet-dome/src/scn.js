// Dome Sweet Dome for the test tools (shell/gx-scenario.js): how to open the table without playing, and moments that must work.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('litho', 'tape');
  var up = function () { return !!(window.DSDTitle && document.querySelector('#title:not([hidden]) [data-t]')); }, until = function (f) { return GXS.wait(f, 20000); };
  GXS.boardOpen = function () { DSDGame.fast(true); DSDTitle.leave(); DSDGame.start({ seats: 4, seed: 5, level: 'easy', rules: 'simple' }); return until(function () { return DSDHand.spec && !DSDShow.busy; }); };
  GXS.add({ id: 'dsd-title', name: 'Title', ask: 'Do you know how to start?', seed: 5, when: up, setup: function () { }, checks: [{ kind: 'visible', sel: '#title [data-t]', name: 'a start button' }] });
  GXS.add({ id: 'dsd-turn', name: 'My first choice', ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: GXS.boardOpen, checks: [{ kind: 'visible', sel: '#line', name: 'the line' }, { kind: 'fn', name: 'something can be touched', fn: function () { return document.querySelectorAll('#btns .go:not(.off),#plates .lit').length > 0 || 'nothing lit'; } }, { kind: 'fn', name: 'table equals engine', fn: function () { return DSDGame.same() || 'differs'; } }] });
})();

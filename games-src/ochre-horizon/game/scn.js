// Ochre Horizon scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts.
(function () {
  if (!window.GXS) return;
  function booted() { return window.UI && UI.ready; }
  function to(seed, stop, o) {   // the computer plays all seats until stop(G) holds
    Object.assign(UI, { lv: 'normal', on: true, busy: false, undo: [], steps: [], ring: {}, seen: {}, fg: 0, setup: null, buy: null }); document.body.classList.remove('t');
    OH.newGame(Object.assign({ seed: seed, beginner: true }, o)); var n = 0; while (n++ < 5000 && !stop(OH.G)) OH.performMove(OHAI.decide('normal'));
    layout(); render(); if (OH.sideToAct() === 0) mine(); return new Promise(function (r) { setTimeout(r, 400); });
  }
  function turn(gen) { return function (G) { return G.phase === 'action' && OH.sideToAct() === 0 && !G.pending && G.acts === 0 && G.gen >= gen; }; }
  function give(id) { var G = OH.G; [G.deck, G.discard, G.pl[1].hand].forEach(function (a) { var i = a.indexOf(id); if (i >= 0) a.splice(i, 1); }); if (G.pl[0].hand.indexOf(id) < 0) G.pl[0].hand.unshift(id); G.pl[0].mc = Math.max(40, G.pl[0].mc); render(); mine(); }
  var q = function (s) { return document.querySelector(s); };
  GXS.add({ id: 'oh-board', name: 'The table in generation 6', ask: 'Is my side of the table open?', seed: 3, when: booted, setup: function () { return to(3, turn(6)); }, checks: [
    { kind: 'visible', sel: '#map', name: 'planet' }, { kind: 'fn', name: '61 spaces', fn: function () { return document.querySelectorAll('#map .hex').length === 61 || 'bad'; } },
    { kind: 'fn', name: 'my hand lies open', fn: function () { return document.querySelectorAll('#hand .card').length === OH.G.pl[0].hand.length || 'hand'; } },
    { kind: 'eq', name: 'my points', a: function () { return +q('[data-pts]').textContent; }, b: function () { return OH.score(0).total; } }, { kind: 'eq', name: 'my credits', a: function () { return +q('[data-n="mc"]').textContent; }, b: function () { return OH.G.pl[0].mc; } },
    { kind: 'text', sel: '#lt', re: /\S/, name: 'the one line' } ] });
  GXS.add({ id: 'oh-play', name: 'Play a card and choose the payment', ask: 'Pay 2 steel, then play', seed: 5, when: booted, setup: function () { return to(5, turn(3)).then(function () { OH.G.pl[0].steel = 4; give('p164'); }); }, checks: [
    { kind: 'play', name: 'play the card', snap: function () { return OH.G.pl[0].played.length; }, steps: [{ sel: '#hand [data-card="p164"]', after: 300 }, { sel: '[data-pay="steel,-1"]', after: 200 }, { sel: '[data-play]', after: 500 }], verify: function (a, b) { return b === a + 1 && OH.G.pl[0].steel === 1 || a + ' -> ' + b + ', steel ' + OH.G.pl[0].steel; } } ] });
  GXS.add({ id: 'oh-place', name: 'Plant a greenery', ask: 'Tap the plants, then a lit space', seed: 6, when: booted, setup: function () { return to(6, turn(4)).then(function () { OH.G.pl[0].plant = 9; render(); mine(); }); }, checks: [
    { kind: 'play', name: 'greenery from the plants', snap: function () { return OH.greeneries(0); }, steps: [{ sel: '.well.plant', after: 400 }, { sel: '.hex.tgt', after: 300 }, { sel: '[data-do="place"]', after: 500 }], verify: function (a, b) { return b === a + 1 || a + ' -> ' + b; } } ] });
  GXS.add({ id: 'oh-target', name: 'Choose who loses production', ask: 'Rival or myself?', seed: 7, when: booted, setup: function () { return to(7, turn(3)).then(function () { OH.G.pl[0].prod.steel = 2; OH.G.pl[1].prod.steel = 2; give('p204'); }); }, checks: [
    { kind: 'play', name: 'the rival loses it', snap: function () { return OH.G.pl[1].prod.steel; }, steps: [{ sel: '#hand [data-card="p204"]', after: 300 }, { sel: '[data-play]', after: 500 }, { sel: '[data-target="1"]', after: 500 }], verify: function (a, b) { return b === a - 1 || a + ' -> ' + b; } } ] });
  GXS.add({ id: 'oh-buy', name: 'New cards: nothing is chosen for me', ask: 'Which would you buy?', seed: 8, when: booted, setup: function () { return to(8, function (G) { return G.phase === 'research' && OH.sideToAct() === 0; }); }, checks: [
    { kind: 'fn', name: 'no card pre-ticked', fn: function () { return !q('.dc.on') && document.querySelectorAll('.dc').length === 4 || 'ticked'; } }, { kind: 'tap', sel: '[data-do="buy"]', name: 'buy none', state: function () { return OH.G.pl[0].bought; }, expect: function (a, b) { return b === true || 'not bought'; } } ] });
  GXS.add({ id: 'oh-four', name: 'Four players', ask: 'Can you read three rivals?', seed: 9, when: booted, setup: function () { return to(9, turn(5), { players: 4 }); }, checks: [{ kind: 'fn', name: 'three rival mats', fn: function () { return document.querySelectorAll('.rm').length === 3 || 'bad'; } }] });
  GXS.add({ id: 'oh-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: booted, setup: function () { boxAll(NG, true); BXP.open(); return GXS.wait(function () { return q('#gxBoxes'); }, 4000); }, checks: [
    { kind: 'fn', name: 'every box holds as many cards as the published one', fn: function () { var m = BXP.missing(); return !m.length || m.join(', '); } },
    { kind: 'tap', sel: '.bplist [data-bpsw="x1"]', name: 'leave one expansion out', state: function () { return !!NG.x1; }, expect: function (a, b) { return (a && !b) || 'the switch did not move'; } },
    { kind: 'tap', sel: '[data-bpbox="x1"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b === 95 || b + ' cards shown'; } },
    { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!q('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } } ] });
})();

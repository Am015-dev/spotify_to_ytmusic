// Vinegrave scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof startGame === 'function' && typeof UI !== 'undefined' && typeof VG !== 'undefined'; };
  var calm = function () { return new Promise(function (r) { setTimeout(r, 500); }); };
  GXS.boardOpen = function () { if (!booted()) return; UI.fast = true; startGame('vs', { np: 2, lvl: 'normal', seed: 5 }); };
  GXS.add({ id: 'vg-board', name: 'Board: your first turn', ask: 'Can you see the map, market and hand?', seed: 5, when: booted,
    setup: function () { UI.fast = true; startGame('vs', { np: 2, lvl: 'normal', seed: 5 }); return calm(); },
    checks: [{ kind: 'visible', sel: '#map .site', name: 'a dig site' }, { kind: 'visible', sel: '#goals .goal', name: 'a goal to go for' }, { kind: 'visible', sel: '#hand .cd', name: 'a hand card' }, { kind: 'visible', sel: '#track', name: 'research track' }, { kind: 'visible', sel: '#pawns .pawn.mine', name: 'your explorer pawn' },
      { kind: 'fn', name: 'five cards in hand', fn: function () { return G.p[0].hand.length === 5 || 'hand ' + G.p[0].hand.length; } },
      { kind: 'play', name: 'dig at a camp site', snap: function () { return { ex: G.p[0].ex }; }, steps: [{ sel: '.site.l0.glow' }, { sel: '#gobtn' }], idle: function () { return !UI.busy; }, verify: function (b, a) { return G.p[0].ex === b.ex - 1 || G.sites.some(function (x) { return x.occ === 0; }) || 'explorer not sent'; } }] });
  GXS.add({ id: 'vg-guardian', name: 'Discover: a guardian wakes', ask: 'Does the guardian show on the ruin?', seed: 7, when: booted,
    setup: function () { UI.fast = true; startGame('vs', { np: 2, lvl: 'normal', seed: 7 }); var p = G.p[0]; p.res.compass = 6; p.hand = ['dread', 'dread', 'grant', 'trail', 'grant2']; render(); return calm(); },
    checks: [{ kind: 'play', name: 'discover a ruin', snap: function () { return { n: G.sites.filter(function (x) { return x.guard; }).length }; }, steps: [{ sel: '.site.l1.hid.glow' }, { sel: '#gobtn' }], idle: function () { return !UI.busy; },
      verify: function (b) { return G.sites.filter(function (x) { return x.guard; }).length === b.n + 1 || 'no guardian'; } }, { kind: 'visible', sel: '.site .gd', name: 'guardian badge' }] });
  GXS.add({ id: 'vg-overcome', name: 'Overcome a guardian', ask: 'Can you beat the guardian for 5 points?', seed: 8, when: booted,
    setup: function () { UI.fast = true; startGame('vs', { np: 2, lvl: 'normal', seed: 8 }); var x = G.sites[5]; x.tile = G.s1.pop(); x.idol = null; x.guard = G.guards.pop(); x.occ = 0; G.p[0].ex = 1; G.p[0].res = { coin: 5, compass: 5, tablet: 3, arrow: 3, jewel: 3 }; render(); return calm(); },
    checks: [{ kind: 'play', name: 'overcome', snap: function () { return { g: G.p[0].guards.length }; }, steps: [{ sel: '.site[data-i="5"]' }, { sel: '#gobtn' }], idle: function () { return !UI.busy; },
      verify: function (b) { return G.p[0].guards.length === b.g + 1 || 'not overcome'; } }] });
  GXS.add({ id: 'vg-market', name: 'Market: buy an item', ask: 'Can you read the prices and buy?', seed: 9, when: booted,
    setup: function () { UI.fast = true; startGame('vs', { np: 2, lvl: 'normal', seed: 9 }); G.p[0].res.coin = 9; UI.stall = true; render(); return calm(); },
    checks: [{ kind: 'play', name: 'buy', snap: function () { return { c: G.p[0].res.coin }; }, steps: [{ sel: '#row .cd.item.glow' }, { sel: '#gobtn' }], idle: function () { return !UI.busy; }, verify: function (b) { return G.p[0].res.coin < b.c || 'coins unchanged'; } }] });
  GXS.add({ id: 'vg-result', name: 'Result: score breakdown', ask: 'Can you read every score row?', seed: 3, when: booted,
    setup: function () { UI.fast = true; startGame('vs', { np: 3, lvl: 'normal', seed: 3 }); var n = 0; while (G.phase === 'play' && n++ < 4000) VG.apply(G, VAI.choose(G, 'easy')); render(); showResult(); return calm(); },
    checks: [{ kind: 'visible', sel: '#rs .rplayers', name: 'totals' }, { kind: 'visible', sel: '#rs .tbtn', name: 'Play again' },{ kind: 'fn', name: 'every kind of points has a row', fn: function () { return document.querySelectorAll('#rs .sct tr').length === 9 || 'rows'; } }] });
  GXS.add({ id: 'vg-first', name: 'First game: the aim and your turn', ask: 'Do you know how to win and what to do on your turn?', seed: 21, when: booted,
    setup: function () { startFirst(); return GXS.wait(function () { return document.querySelector('#stagec:not([hidden]) .fg'); }, 4000); },
    checks: [{ kind: 'fn', name: 'the aim comes first, with five kinds of points', fn: function () { var n = document.querySelectorAll('#stagec .fgr li').length; return n === 5 || n + ' rows'; } },
      { kind: 'tap', sel: '#stagec .btn.go', name: 'then what a turn is', state: function () { return document.querySelector('#stagec h2').textContent; }, expect: function (a, b) { return b === 'Your turn' || b; } },
      { kind: 'tap', sel: '#stagec .btn.go', name: 'then the table says the first thing to do', state: function () { return document.querySelector('#stagec').hidden ? document.querySelector('#prompt b').textContent : ''; }, expect: function (a, b) { return /lightning card/.test(b) || b; } },
      { kind: 'fn', name: 'only the things of this step are lit', fn: function () { var g = document.querySelectorAll('.glow:not(.lit)').length, n = document.querySelectorAll('#hand .cd.lit').length; return (!g && n === 3) || g + ' others glow, ' + n + ' cards lit'; } },
      { kind: 'fn', name: 'after a free card the next step is a trip', fn: function () { doMove(fgNow(legal()).L[0]); return (!!G.fg.did.free && fgNow(VG.moves(G)) === null || fgNow(VG.moves(G)).k === 'dig') || 'step not counted'; } }] });
  GXS.add({ id: 'vg-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { showTitle(); BXP.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'every box holds the published cards', fn: function () { return BXP.missing().join(', ') || true; } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x4"]', name: 'leave one expansion out', state: function () { return !!BOXES().x4; }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="x4"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b >= 81 || b + ' cards shown'; } },
      { kind: 'fn', name: 'the later cards wait for a player to turn them on', fn: function () { return (allBox().x8 === false && BXP.total('x8') === 53) || 'x8 ' + allBox().x8 + ', ' + BXP.total('x8') + ' pieces'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
})();

// Vale of Banners scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly.
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof G !== 'undefined' && typeof startGame === 'function' && typeof UI !== 'undefined'; };
  function begin(o) { UI.fast = true; startGame(Object.assign({ n: 2, ai: 'normal' }, o)); }
  GXS.glowSel = 'body:not(:has(#tv:not([hidden]))) .glow,#tv:not([hidden]) .acts .btn';   /* under an open card the board is covered: the card's own buttons are the live targets */
  GXS.boardOpen = function () { if (!booted()) return; UI.fast = false; startGame({ n: 2, ai: 'normal', seed: 4 }); };
  GXS.add({
    id: 'vb-board', name: 'Turn: take a tile', ask: 'Take a die in your hand, then touch a lit tile', seed: 5, when: booted,
    setup: function () { begin({ seed: 5 }); return new Promise(function (r) { setTimeout(r, 400); }); },
    checks: [
      { kind: 'visible', sel: '#dicerow .die', name: 'a die' },
      { kind: 'eq', name: 'estate built', a: function () { return document.querySelectorAll('#es .cell').length; }, b: function () { return VB.CELLS.length; } },
      { kind: 'visible', sel: '#mk .stall', name: 'market' },
      { kind: 'eq', name: 'silver shown', a: function () { return +document.getElementById('r-silver').textContent.replace(/\D/g, ''); }, b: function () { return G.P[0].silver; } },
      { kind: 'play', name: 'take a tile', snap: function () { return G.P[0].store.length; },
        steps: [{ sel: '#die-0' }, { sel: '#mk .stall.on .tilebtn.glow', after: 200 }], idle: function () { return !UI.busy; },
        verify: function (b, a) { return a === b + 1 || 'storage ' + b + ' -> ' + a; } }
    ]
  });
  GXS.add({
    id: 'vb-chain', name: 'Chain: Moot Hall builds again', ask: 'Build the Moot Hall, then build again', seed: 8, when: booted,
    setup: function () {
      begin({ seed: 8 }); var p = G.P[0], home = VB.CELLS[VB.HOME];
      var bc = VB.CELLS.filter(function (c) { return c.col === 'bld' && c.nb.indexOf(VB.HOME) >= 0; })[0] || VB.CELLS.filter(function (c) { return c.col === 'bld'; })[0];
      if (bc.nb.indexOf(VB.HOME) < 0) p.estate[bc.nb[0]] = { id: 'x0', t: VB.CELLS[bc.nb[0]].col };
      var oc = VB.CELLS.filter(function (c) { return c.col === 'pas' && c.nb.indexOf(VB.HOME) >= 0; })[0] || VB.CELLS.filter(function (c) { return c.col !== 'bld' && c.nb.indexOf(bc.i) >= 0; })[0];
      p.store = [{ id: 'x1', t: 'bld', k: 'hall' }, oc.col === 'pas' ? { id: 'x2', t: 'pas', k: 'sheep', n: 4 } : { id: 'x2', t: oc.col, k: oc.col === 'bld' ? 'tower' : undefined }];
      p.dice = [bc.num, bc.num === 1 ? 2 : 1]; p.used = [false, false]; G.order = [0, 1]; G.ti = 0; UI.sel = 0; render();
      return new Promise(function (r) { setTimeout(r, 300); });
    },
    checks: [
      { kind: 'visible', sel: '#es .glow', name: 'glowing space' },
      { kind: 'play', name: 'hall then chain build', snap: function () { return VB.estateFilled(G.P[0]); },
        steps: [{ sel: '#es .glow' }, { sel: '#st-0', after: 200 }, { sel: '#es .glow', after: 200 }], idle: function () { return !UI.busy; },
        verify: function (b, a) { return a === b + 2 || 'land ' + b + ' -> ' + a; } }
    ]
  });
  GXS.add({
    id: 'vb-result', name: 'Result: scores', ask: 'Can you read the final scores?', seed: 3, when: booted,
    setup: function () { begin({ seed: 3 }); UI.forceEnd(); return new Promise(function (r) { setTimeout(r, 400); }); },
    checks: [{ kind: 'visible', sel: '#again', name: 'Play again' }, { kind: 'visible', sel: '#rs .hbig', name: 'big score' }, { kind: 'visible', sel: '#rs .hl li', name: 'a highlight' }, { kind: 'visible', sel: '#rs details summary', name: 'Details toggle' }, { kind: 'visible', sel: '#titleB', name: 'Menu' }]
  });
  GXS.add({ id: 'vb-boxes', name: 'Boxes and cards', ask: 'Can you see every box and its pieces?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { showTitle(); BXP.open(); return GXS.wait(function () { return document.querySelector('#gxBoxes'); }, 4000); },
    checks: [{ kind: 'fn', name: 'only the castle figures are short', fn: function () { var m = BXP.missing().join(', '); return m === 'Third-collection extras 10 of 22 pieces' || m || 'no gap reported'; } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x2"]', name: 'leave one add-on out', state: function () { return !!BOXSET.x2; }, expect: function (a, b) { return a !== b || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="base"]', name: 'see the base box', state: function () { return [].reduce.call(document.querySelectorAll('.bpcards [data-bpcard]'), function (s, c) { var x = c.querySelector('.bpx'); return s + (x ? parseInt(x.textContent, 10) : 1); }, 0); }, expect: function (a, b) { return b === 228 || b + ' pieces shown'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
  GXS.add({
    id: 'vb-x8', name: 'Add-on: a crate hits its road space', ask: 'Sell the crates: one pays a reward', seed: 4, when: booted,
    setup: function () { begin({ seed: 4, box: { x8: 1 } }); var p = G.P[0]; G.order = [0, 1]; G.ti = 0; p.road = [1, 5, 0, 2, 3]; p.goods = { 6: 2 }; p.dice = [6, 1]; p.used = [false, false]; render(); return new Promise(function (r) { setTimeout(r, 300); }); },
    checks: [{ kind: 'visible', sel: '#roadB .rsp.next', name: 'the next road space' },
      { kind: 'play', name: 'sell and hit', snap: function () { return G.P[0].vp; }, steps: [{ sel: '#die-0' }, { sel: '#gd-6', after: 200 }], idle: function () { return !UI.busy; }, verify: function (b, a) { return a === b + 8 || 'points ' + b + ' -> ' + a; } }]
  });
})();

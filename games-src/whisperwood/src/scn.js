// Whisperwood for the test tools (shell/gx-scenario.js): how to open the board without playing, and three moments that must work.
(function () {
  if (!window.GXS) return;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function play() { WWTable.start({ seats: 3, level: 'easy', seed: 88 }); return wait(1200); }
  function up() { return !!(window.WWTable && window.WW && document.querySelector('[data-do=more]')); }
  function mine() { return WW.ui && !WW.ui.busy && WW.G.todo[0].seat === 0; }
  GXS.boardOpen = play;
  GXS.add({
    id: 'ww-first-cube', name: 'The wood: my first no cube', ask: 'Do I see where my cube may lie?', seed: 1, when: up, setup: play,
    checks: [
      { kind: 'visible', sel: '#line', name: 'the line says what to do' },
      { kind: 'fn', name: 'hexes are lit', fn: function () { return document.querySelectorAll('.hx.lit,.hx.can').length > 3 || 'no lit hex'; } },
      { kind: 'fn', name: 'my clue in sight', fn: function () { return /your clue/i.test(document.body.innerText) || 'no clue on the page'; } }
    ]
  });
  GXS.add({
    id: 'ww-notebook', name: 'The notebook: cross out a clue', ask: 'Can I cross a clue out and take it back?', group: 'Cards', seed: 1, when: up,
    setup: function () { return play().then(function () { var b = document.querySelector('#bookb'); if (b && b.getBoundingClientRect().width) b.click(); return wait(700); }); },
    checks: [{ kind: 'tap', sel: '#book [data-c]:not([aria-pressed=true])', name: 'a clue kind', state: function () { return Object.values(WW.ui.cross).reduce(function (n, x) { return n + Object.keys(x).length; }, 0); }, expect: function (a, b) { return b === a + 1 || 'crossed out ' + a + ' -> ' + b; } }]
  });
})();

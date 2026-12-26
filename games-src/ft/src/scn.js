// Sands of Qamar scenarios (see shell/gx-scenario.js): ?scn=<id> builds ONE state directly. Registered before the game scripts run; setup() runs after boot.
(function () {
  if (!window.GXS) return;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var booted = function () { return typeof G !== 'undefined' && typeof beginGame === 'function' && typeof menuDo === 'function' && typeof GX !== 'undefined'; };
  var idle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var inView = function (e) { var r = e.getBoundingClientRect(); return r.width > 2 && r.left >= -2 && r.right <= innerWidth + 2 && r.top >= -2 && r.bottom <= innerHeight + 2; };
  var fn = function (name, f) { return { kind: 'fn', name: name, fn: f }; };
  // sounds and pictures draw from the same Math.random as the rival, so its opening changed from load to load: its thinking gets its own fixed row
  var calmRival = function (seed) { if (calmRival.on) { calmRival.n = seed; return; } calmRival.on = true; calmRival.n = seed; var f = window.aiMove, own = function () { var x = Math.sin(++calmRival.n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    window.aiMove = function () { var r = Math.random; Math.random = own; try { return f.apply(this, arguments); } finally { Math.random = r; } }; };
  // you against one rival, everything skipped to your first bid (bid) or your first walk
  function table(seed, walk) {
    try { GX.close(); jShut(); } catch (e) { } hideInfo(); setSeed(seed); calmRival(seed); beginGame({ seats: ['human', 'ai'], lv: ['normal', 'normal'], ex: {} }); DEFSEED = null;
    return GXS.wait(function () { if (!me()) { UI.skip = true; UI.rest = 0; kick(); return false; } if (walk && G.phase === 'bid') { var v = validMoves(); go(v[v.length - 1]); return false; } return true; }, 20000).then(function () { return idle(500); });
  }
  GXS.boardOpen = function () { if (booted()) return table(5, true); };
  var parts = [
    fn('bids, market and djinns are on the table', function () { var pc = UI.mode === 'pc', L = pc ? ['#bids .stone', '#market .good', '#djinns .dj p', '#piles .pile'] : ['#edges [data-sheet=bids]', '#edges [data-sheet=market]', '#edges [data-sheet=djinns]']; var bad = L.filter(function (s) { return !$(s) || !inView($(s)); }); return !bad.length || 'missing: ' + bad.join(', '); }),
    fn('three djinns can be seen without a touch', function () { var n = $$(UI.mode === 'pc' ? '#djinns .dj' : '#edges .por').filter(inView).length; return n === G.djRow.length || n + ' of ' + G.djRow.length; }),
    fn('nothing scrolls sideways', function () { return document.documentElement.scrollWidth <= innerWidth + 1 || 'page is ' + document.documentElement.scrollWidth + ' wide'; }),
    fn('text at least 14 px, 16 on the laptop', function () { var min = UI.mode === 'pc' ? 16 : 14, bad = ''; $$('#app *').forEach(function (e) { if (!bad && !e.children.length && e.textContent.trim() && GXS.vis(e) && parseFloat(getComputedStyle(e).fontSize) < min) bad = e.textContent.trim().slice(0, 20) + ' ' + getComputedStyle(e).fontSize; }); return !bad || bad; }),
    fn('totals on the mats are right', function () { return G.pl.every(function (p) { return parseInt($('.mat[data-seat="' + p.i + '"] .tot').textContent, 10) === shownTotal(p); }) || 'a mat is wrong'; })];
  GXS.add({ id: 'sq-board', name: 'Start: the bid', ask: 'Can you see the bid path, the market and the djinns?', seed: 5, when: booted, group: 'Table', setup: function () { return table(5); },
    checks: parts.concat([{ kind: 'tap', sel: '#tray .stone.lit,html[data-mode=pc] #bids .stone.lit', name: 'touch a place on the path', state: function () { return G.bids.length + '|' + G.phase + G.turn; }, expect: function (a, b) { return a !== b || 'the bid did nothing'; } }]) });
  GXS.add({ id: 'sq-uibar', name: 'My turn: ideas on the land', ask: 'Do you know what to touch?', seed: 10, when: booted, group: 'Table', setup: function () { return table(10, true); },
    checks: parts.concat([fn('nothing pointed at before Hint', function () { return !$('.tile.hint') || 'a tile is pointed at unasked'; }),
      { kind: 'tap', sel: '#tray [data-ui=hint]', name: 'Hint: one tile, no number', state: function () { return $$('.tile.hint').length; }, expect: function (a, b) { return (a === 0 && b === 1) || b + ' tiles'; } },
      { kind: 'tap', sel: '.tile.soft', name: 'touch a tile: its people are in the hand', state: function () { return !!G.move; }, expect: function (a, b) { return (!a && b) || 'nothing lifted'; } }]) });
  GXS.add({ id: 'sq-zoom', name: 'The djinns, readable', ask: 'Can you read name, points and power?', seed: 6, when: booted, group: 'Table', setup: function () { return table(6, true).then(function () { if (UI.mode !== 'pc') { openSheet('djinns'); render(); } return idle(300); }); },
    checks: [{ kind: 'text', sel: '#djinns .dj h3', re: /\S/, name: 'name', minPx: 16 }, { kind: 'text', sel: '#djinns .dj p', re: /\S/, name: 'power in a sentence', minPx: 16 }, { kind: 'text', sel: '#djinns .dj .vp', re: /\d/, name: 'points', minPx: 16 },
      fn('all on the screen', function () { return $$('#djinns .dj').every(inView) || 'a card is cut'; }), { kind: 'tap', sel: '#djinns .djp', name: 'touch a djinn: the full card', state: function () { return UI.info; }, expect: function (a, b) { return (!a && !!b) || 'nothing opened'; } }] });
  GXS.add({ id: 'sq-help', name: 'Rules', ask: 'Can you read the rules?', seed: 8, when: booted, group: 'Windows', setup: function () { return table(8, true).then(function () { GX.show('rulesd'); return idle(500); }); },
    checks: [{ kind: 'text', sel: '#gxr h2', re: /\S/, name: 'a heading' }, { kind: 'tap', sel: '#gxr .gxr-x', name: 'close leads back to the game', state: function () { return GXR.isOpen() + '|' + G.step; }, expect: function (a, b) { return b === 'false|move' || 'now ' + b; } }] });
  [['end-win', true, /You win/], ['end-lose', false, /You lose/]].forEach(function (e) {
    GXS.add({ id: e[0], name: e[1] ? 'Result: you win' : 'Result: you lose', ask: 'Is it clear who won and why?', seed: 11, when: booted, group: 'Windows',
      setup: function () { return table(11).then(function () { G.pl[e[1] ? 0 : 1].coins += 200; finish(); render(); return GXS.wait(function () { return UI.modal === 'over'; }, 8000); }).then(function () { return idle(300); }); },
      checks: [{ kind: 'text', sel: '#modal .over h2', re: e[2], name: 'who won' }, fn('both totals', function () { var t = $('#modal .over').textContent; return G.pl.every(function (p) { return t.indexOf(String(scoreOf(p).total)) >= 0; }) || 'a total is missing'; }),
        fn('the box is on the screen', function () { return inView($('#modal .over')) || $('#modal').scrollHeight > innerHeight || 'cut'; }), { kind: 'tap', sel: '#modal [data-ui=again2]', name: 'Play again', state: function () { return UI.modal; }, expect: function (a, b) { return a !== b || 'nothing happened'; } }] }); });
  GXS.add({ id: 'sq-boxes', name: 'Boxes and cards', ask: 'Is every box there with all its pieces?', seed: 5, when: booted, group: 'Windows',
    setup: function () { UI.setup.ex.promos = true; UI.modal = 'start'; render(); BXP.open('artisans'); return idle(500); },
    checks: [fn('no box is short of a piece', function () { return !BXP.missing().length || BXP.missing().join(', '); }),
      fn('pieces per box as in coverage.json', function () { var n = ['base', 'promos', 'artisans', 'thieves', 'sultan'].map(BXP.pieces).join(); return n === '264,3,53,7,57' || n; }),
      fn('20 different pieces shown for The Crafters', function () { if (UI.mode !== 'pc' && innerWidth < 900) { var b = $('[data-bpbox=artisans]'); if (b) b.click(); } var n = $$('#gxBoxes [data-bpcard]').length; return n === 20 || n + ' cards'; }),
      { kind: 'tap', sel: '#gxBoxes [data-bpcard]', name: 'a card opens big', state: function () { return !!$('#gxBoxes .bpbig'); }, expect: function (a, b) { if (b) $('#gxBoxes [data-bpclose]').click(); return (!a && b) || 'nothing opened'; } },
      { kind: 'tap', sel: '#gxBoxes .bph [data-bpsw]', name: 'the switch of the box moves', state: function () { return UI.setup.ex.artisans; }, expect: function (a, b) { return a !== b || 'the switch did not move'; } }] });
  // ---- the journey: start and end cards (shell/gx-journey.js) ----
  var jEnd = function (id, you, riv, done, st) { return function () { hideInfo(); var s = jS(); for (var i = 1; i <= done; i++) s.stars[i] = st || 1; jPlay(id); G.pl[0].coins = you; for (var k = 1; k < G.np; k++) G.pl[k].coins = riv; finish(); render(); return GXS.wait(function () { if (window.GXStory.now) GXStory.close(); return $('.gxj-row .gxj-go'); }, 9000).then(function () { return idle(500); }); }; };
  var jChecks = function (o) { return [{ kind: 'visible', sel: '.gxj-card', name: 'the result card' }, { kind: 'text', sel: '.gxj-card', re: o.say, name: 'what was reached' }, { kind: 'text', sel: '.gxj-row .gxj-go', re: o.go, name: 'main button' },
    fn('the card is on the screen', function () { return inView($('.gxj-card')) || 'cut'; })]; };
  var J = function (id, name, setup, o) { GXS.add({ id: id, name: name, ask: 'Is it clear what you reached and what comes next?', seed: 5, when: booted, group: 'Journey', setup: setup, checks: jChecks(o) }); };
  J('sq-jend-win1', 'Journey: one star', jEnd(1, 60, 55, 0), { say: /Stop 1 done/, go: /stop 2/i });
  J('sq-jend-win3', 'Journey: three stars', jEnd(1, 100, 40, 0), { say: /Stop 1 done/, go: /stop 2/i });
  J('sq-jend-lose', 'Journey: lost', jEnd(6, 30, 60, 5), { say: /Not this time/, go: /try again/i });
  J('sq-jend-locked', 'Journey: won, goal missed', jEnd(14, 100, 50, 13), { say: /not the goal/, go: /try again/i });
  J('sq-jend-last', 'Journey: complete', jEnd(112, 150, 0, 111, 3), { say: /Stop 24 done/, go: /map/i });
  GXS.add({ id: 'sq-jstart', name: 'Journey: a stop with the whole table', ask: 'Is everything on the table at the first stop?', seed: 5, when: booted, group: 'Journey',
    setup: function () { setSeed(5); jPlay(1); DEFSEED = null; jShut(); UI.modal = null; refresh(); return GXS.wait(function () { if (me()) return true; UI.skip = true; UI.rest = 0; kick(); }, 9000).then(function () { return idle(500); }); },
    checks: parts.concat([{ kind: 'tap', sel: '[data-ui=map]', name: 'Map keeps the game', state: function () { return UI.modal + '|' + !!(G && !G.over); }, expect: function (a, b) { return (b === 'journey|true' && $$('.gxj-head button').some(function (x) { return /Back to the game/.test(x.textContent); })) || 'now ' + b; } }]) });
})();

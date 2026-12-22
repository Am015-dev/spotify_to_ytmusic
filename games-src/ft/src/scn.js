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
    try { GX.close(); GXSE.close(); } catch (e) { } hideInfo(); setSeed(seed); calmRival(seed); beginGame({ seats: ['human', 'ai'], lv: ['normal', 'normal'], ex: {} }); DEFSEED = null;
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
    checks: parts.concat([fn('no flag before Hint', function () { var n = $$('.flag').length; return !n || n + ' flags shown unasked'; }),
      { kind: 'tap', sel: '#tray [data-ui=hint]', name: 'Hint: ideas appear', state: function () { return $$('.flag.idea').length; }, expect: function (a, b) { return (a === 0 && b > 0) || 'no flags'; } },
      fn('one to three flags, each for another reason', function () { if (!$$('.flag.idea').length) { UI.hint = hintKey(); UI.ik = null; render(); } var I = ideas(), n = $$('.flag.idea').length; return (n >= 1 && n <= 3 && new Set(I.map(function (r) { return r.idea; })).size === I.length) || n + ' flags'; }),
      { kind: 'tap', sel: '.tile.soft', name: 'touch a tile: its ends light up', state: function () { return $$('.flag.end').length; }, expect: function (a, b) { return (a === 0 && b > 0) || 'no ends shown'; } }]) });
  GXS.add({ id: 'sq-zoom', name: 'The djinns, readable', ask: 'Can you read name, points and power?', seed: 6, when: booted, group: 'Table', setup: function () { return table(6, true).then(function () { if (UI.mode !== 'pc') { openSheet('djinns'); render(); } return idle(300); }); },
    checks: [{ kind: 'text', sel: '#djinns .dj h3', re: /\S/, name: 'name', minPx: 16 }, { kind: 'text', sel: '#djinns .dj p', re: /\S/, name: 'power in a sentence', minPx: 16 }, { kind: 'text', sel: '#djinns .dj .vp', re: /\d/, name: 'points', minPx: 16 },
      fn('all on the screen', function () { return $$('#djinns .dj').every(inView) || 'a card is cut'; }), { kind: 'tap', sel: '#djinns .djp', name: 'touch a djinn: the full card', state: function () { return UI.info; }, expect: function (a, b) { return (!a && !!b) || 'nothing opened'; } }] });
  GXS.add({ id: 'sq-help', name: 'Rules', ask: 'Can you read the rules?', seed: 8, when: booted, group: 'Windows', setup: function () { return table(8, true).then(function () { GX.show('rulesd'); return idle(500); }); },
    checks: [{ kind: 'text', sel: '#rulesbody h3', re: /\S/, name: 'a heading' }, { kind: 'tap', sel: '#rulesd .gx-x', name: 'close leads back to the game', state: function () { return GX.open + '|' + G.step; }, expect: function (a, b) { return b === 'null|move' || 'now ' + b; } }] });
  [['end-win', true, /You win/], ['end-lose', false, /You lose/]].forEach(function (e) {
    GXS.add({ id: e[0], name: e[1] ? 'Result: you win' : 'Result: you lose', ask: 'Is it clear who won and why?', seed: 11, when: booted, group: 'Windows',
      setup: function () { return table(11).then(function () { G.pl[e[1] ? 0 : 1].coins += 200; finish(); render(); return GXS.wait(function () { return UI.modal === 'over'; }, 8000); }).then(function () { return idle(300); }); },
      checks: [{ kind: 'text', sel: '#modal .over h2', re: e[2], name: 'who won' }, fn('both totals', function () { var t = $('#modal .over').textContent; return G.pl.every(function (p) { return t.indexOf(String(scoreOf(p).total)) >= 0; }) || 'a total is missing'; }),
        fn('the box is on the screen', function () { return inView($('#modal .over')) || $('#modal').scrollHeight > innerHeight || 'cut'; }), { kind: 'tap', sel: '#modal [data-ui=again2]', name: 'Play again', state: function () { return UI.modal; }, expect: function (a, b) { return a !== b || 'nothing happened'; } }] }); });
  // ---- the journey: start and end cards (shell/gx-stage-end.js) ----
  var jEnd = function (id, you, riv, done, st) { return function () { hideInfo(); var s = jS(); for (var i = 1; i <= done; i++) s.stars[i] = st || 1; jPlay(id); GXSE.close(); UI.modal = null; G.pl[0].coins = you; for (var k = 1; k < G.np; k++) G.pl[k].coins = riv; finish(); render(); return GXS.wait(function () { return $('#gxse .gxse-acts'); }, 9000).then(function () { return idle(500); }); }; };
  var jChecks = function (o) { return [{ kind: 'visible', sel: '#gxse .gxse-card', name: 'the result card' }, { kind: 'eq', name: 'lit stars = stars earned', a: function () { return $$('#gxse .gxse-stars li.on').length; }, b: function () { return o.stars; } },
    { kind: 'text', sel: '#gxse .gxse-go', re: o.go, name: 'main button' }, fn('every star not earned says how', function () { return $$('#gxse .gxse-stars li.off').every(function (li) { return li.querySelector('small'); }) || 'one without'; }), fn('the card is on the screen', function () { return inView($('#gxse .gxse-card')) || 'cut'; })].concat(o.more || []); };
  var J = function (id, name, setup, o) { GXS.add({ id: id, name: name, ask: 'Is it clear what you reached and what comes next?', seed: 5, when: booted, group: 'Journey', setup: setup, checks: jChecks(o) }); };
  J('sq-jend-win1', 'Journey: one star', jEnd(1, 60, 55, 0), { stars: 1, go: /next stage/i });
  J('sq-jend-win3', 'Journey: three stars', jEnd(1, 100, 40, 0), { stars: 3, go: /next stage/i });
  J('sq-jend-lose', 'Journey: lost', jEnd(3, 30, 60, 2), { stars: 0, go: /try again/i, more: [{ kind: 'text', sel: '#gxse .gxse-hint', re: /\w{4}/, name: 'a tip' }] });
  J('sq-jend-locked', 'Journey: won, goal missed', jEnd(6, 100, 50, 5), { stars: 0, go: /try again/i, more: [{ kind: 'text', sel: '#gxse .gxse-hint', re: /missed the goal/i, name: 'what was missed' }] });
  J('sq-jend-last', 'Journey: complete', jEnd(112, 150, 0, 111, 3), { stars: 3, go: /journey map/i });
  GXS.add({ id: 'sq-jstart', name: 'Journey: a stop with the whole table', ask: 'Is everything on the table at the first stop?', seed: 5, when: booted, group: 'Journey',
    setup: function () { setSeed(5); jPlay(1); DEFSEED = null; GXSE.close(); UI.modal = null; refresh(); return GXS.wait(function () { if (me()) return true; UI.skip = true; UI.rest = 0; kick(); }, 9000).then(function () { return idle(500); }); },
    checks: parts.concat([{ kind: 'tap', sel: '[data-ui=map]', name: 'Map keeps the game', state: function () { return UI.modal + '|' + !!(G && !G.over); }, expect: function (a, b) { return (b === 'journey|true' && $$('#modal button').some(function (x) { return /Back to the game/.test(x.textContent); })) || 'now ' + b; } }]) });
})();

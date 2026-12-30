// Stitchwise scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly.
(function () {
  if (!window.GXS) return;
  if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Stitch Sans');   // this game's own face (font/), inlined by build.py; the check still proves that it loads
  var booted = function () { return typeof G !== 'undefined' && typeof newGame === 'function' && typeof UI !== 'undefined' && document.querySelector('#bd'); };
  var q = function (s) { var b = document.querySelector(s); return b && !b.disabled && b.getBoundingClientRect().width > 3 ? b : null; };
  function quiet() { try { GXH.setEnabled(false); GXH.hide(); } catch (e) { } }
  function game(o) { quiet(); window.AIDELAY = 60; var g = newGame('vs', Object.assign({ seed: 11, first: 0 }, o || {})); quiet(); return g; }
  GXS.boardOpen = function () { if (!booted()) return; game(); };
  GXS.add({ id: 'sw-board', name: 'Quilt, offers and time track', ask: 'Can you see your quilt and 3 patches?', seed: 11, when: booted,
    setup: function () { game(); },
    checks: [{ kind: 'visible', sel: '#quilt', name: 'quilt' }, { kind: 'visible', sel: '#offers .offer', name: 'a patch offer' }, { kind: 'visible', sel: '#track', name: 'time track' }, { kind: 'visible', sel: '[data-a=adv]', name: 'Advance button' },
      { kind: 'fn', name: 'quilt cells are at least 24 px', fn: function () { var c = document.querySelector('.qc'); var w = c.getBoundingClientRect().width; return w >= 24 || 'cell ' + w; } },
      { kind: 'eq', name: 'buttons', a: function () { return +document.querySelector('.nb[data-seat="0"]').textContent; }, b: function () { return G.btn[0]; } }],
    mut: [{ name: 'buttons off by one', js: 'G.btn[0]+=1' }] });
  GXS.add({ id: 'sw-poor', name: 'Patches I cannot pay for', ask: 'Can you see all 3 patches, and how much you lack?', seed: 11, sizes: 'phone', when: booted,
    setup: function () { game(); G.btn[0] = 0; render(); },
    checks: [{ kind: 'fn', name: 'no label lies on a patch picture', fn: function () { var bad = [].filter.call(document.querySelectorAll('#offers .offer.cant'), function (o) { var a = getComputedStyle(o, '::after'); if (a.display === 'none' || a.content === 'none') return false; var r = o.getBoundingClientRect(), s = o.querySelector('.shape').getBoundingClientRect(), y = r.top + o.clientTop + parseFloat(a.top); return y < s.bottom - 1 && y + parseFloat(a.height) > s.top + 1; }).length; return !bad || bad + ' pictures covered'; } },
      { kind: 'fn', name: 'each card says what is missing, inside the card', fn: function () { var n = [].filter.call(document.querySelectorAll('#offers .offer.cant'), function (o) { var t = o.querySelector('.oc small'), r = o.getBoundingClientRect(); return /need \d+/.test(t.textContent) && t.getBoundingClientRect().right <= r.right + 0.5; }).length; return n === 3 || n + ' of 3'; } }] });
  GXS.add({ id: 'sw-mid', name: 'Middle of a game, 8 patches on my quilt', ask: 'Can you read every patch on both quilts?', seed: 5, when: booted,
    setup: function () { game({ seed: 5, setup: function (g) { g.btn[0] += 6; var n = 0; while (!g.over && g.owned[0].length < 8 && n++ < 80) swApply(g, aiMove(g, 'hard', swRng(5 + n))); while (!g.over && (g.pend || swWho(g) !== 0) && n++ < 120) swApply(g, aiMove(g, 'hard', swRng(5 + n))); } }); },
    checks: [{ kind: 'fn', name: 'eight patches lie on my quilt', fn: function () { return G.owned[0].length >= 8 || 'patches ' + G.owned[0].length; } }, { kind: 'visible', sel: '#quilt .qc.f', name: 'a patch' }] });
  GXS.add({ id: 'sw-place', name: 'Pick a patch and sew it on', ask: 'Tap a patch, then Sew it on', seed: 11, when: booted,
    setup: function () { window.__c0 = PATCHES.map(function (p) { return p.cost; }); window.__t0 = PATCHES.map(function (p) { return p.time; }); game({ setup: function (g) { g.btn[0] = 30; } }); },
    checks: [{ kind: 'play', name: 'buy a patch', snap: function () { return { b: G.btn[0], n: G.owned[0].length, pos: G.pos[0] }; }, steps: [{ sel: '#offers .offer:not(.no)', until: function () { return UI.sel >= 0; }, max: 3 }, { sel: '[data-a=sew]', ready: function () { return !!q('[data-a=sew]'); } }],
      idle: function () { return !UI.busy && G.owned[0].length === 1; }, verify: function (a, b) { var id = G.owned[0][0], c = window.__c0[id], tm = window.__t0[id], inc = tm >= 5 ? PATCHES[id].inc : 0; return (b.n === 1 && b.pos === a.pos + tm && b.b === a.b - c + inc) || 'owned ' + b.n + ' pos ' + b.pos + ' buttons ' + a.b + '->' + b.b + ' want cost ' + c; } }],
    mut: [{ name: 'free patches', js: 'PATCHES.forEach(function(p){p.cost=0})' }, { name: 'zero time', js: 'PATCHES.forEach(function(p){p.time=1})' }] });
  GXS.add({ id: 'sw-advance', name: 'Advance the time token', ask: 'Tap Advance. Do you gain buttons?', seed: 11, when: booted,
    setup: function () { game({ setup: function (g) { g.pos = [0, 6]; g.stamp = [5, 4]; } }); },
    checks: [{ kind: 'play', name: 'advance', snap: function () { return { b: G.btn[0], pos: G.pos[0], o: G.pos[1] }; }, steps: [{ sel: '[data-a=adv]' }], idle: function () { return !UI.busy && G.pos[0] > 0; }, verify: function (a, b) { var want = Math.max(a.o + 1, a.pos + 1) - a.pos; return (b.pos - a.pos === want && b.b - a.b === want) || 'moved ' + (b.pos - a.pos) + ' buttons ' + (b.b - a.b) + ' want ' + want; } }],
    mut: [{ name: 'no pay', js: 'swAdvSteps=function(){return 1}' }, { name: 'double pay', js: 'swMoveTok=(function(f){return function(G,s,to){var r=f(G,s,to);G.btn[s]+=1;return r}})(swMoveTok)' }] });
  GXS.add({ id: 'sw-income', name: 'Button income moment', ask: 'Pass a button spot. Do coins fly?', seed: 11, when: booted,
    setup: function () { game({ setup: function (g) { g.inc[0] = 3; g.pos = [3, 8]; g.stamp = [5, 6]; g.btn[0] = 4; } }); },
    checks: [{ kind: 'play', name: 'income paid', snap: function () { return { b: G.btn[0] }; }, steps: [{ sel: '[data-a=adv]' }], idle: function () { return !UI.busy && G.pos[0] === 9; }, verify: function (a, b) { return b.b === a.b + 6 + 3 || 'got ' + (b.b - a.b); } }],
    mut: [{ name: 'no income', js: 'swPassInc=function(){return {inc:0,lea:null}}' }] });
  GXS.add({ id: 'sw-leather', name: 'Free leather patch', ask: 'Tap an empty square for the leather patch', seed: 11, when: booted,
    setup: function () { game({ setup: function (g) { g.pos = [18, 22]; g.stamp = [5, 6]; } }); },
    checks: [{ kind: 'play', name: 'adv then place', snap: function () { return { n: G.board[0].filter(function (c) { return c === 100; }).length }; }, steps: [{ sel: '[data-a=adv]' }, { sel: function () { return document.querySelectorAll('#quilt .qc')[40]; }, ready: function () { return !!G.pend && !UI.busy; } }], idle: function () { return !UI.busy && !G.pend && G.leather[0] === 0; }, verify: function (a, b) { return b.n === 1 || 'leather squares ' + b.n; } }] });
  GXS.add({ id: 'sw-zoom', name: 'Patch shown large', ask: 'Tap a patch twice. Can you read it?', seed: 11, when: booted,
    setup: function () { game(); showPatch(swOffer(G)[0]); },
    checks: [{ kind: 'visible', sel: '#bigd.on .big .facts', name: 'big patch facts' }, { kind: 'text', sel: '#bigd.on .big p', re: /squares/i, name: 'full text' }] });
  GXS.add({ id: 'sw-result', name: 'Result screen', ask: 'Does the result add up?', seed: 11, when: booted,
    setup: function () { game(); G.pos = [53, 53]; G.over = true; G.btn = [30, 12]; G.stamp = [10, 11]; UI.mode = 'vs'; showResult({ instant: true }); },
    checks: [{ kind: 'visible', sel: '#rs .rvt1', name: 'winner line' }, { kind: 'visible', sel: '#rs .rvhl li', name: 'a highlight' }, { kind: 'visible', sel: '#rs .rvdet summary', name: 'Details toggle' }, { kind: 'fn', name: 'both quilts side by side with totals that match the engine', fn: function () { var t = [].map.call(document.querySelectorAll('#rs .rvt'), function (e) { return +e.textContent; }); return document.querySelectorAll('#rs .rvq').length === 2 && t[0] === swScore(G, 0).total && t[1] === swScore(G, 1).total || t.join(','); } }, { kind: 'visible', sel: '#rs [data-a=again]', name: 'Play again' },
      { kind: 'fn', name: 'winner line matches the engine', fn: function () { var w = swWinner(G), t = document.querySelector('#rs .rvt1').textContent; return (w === 0 ? /You win/.test(t) : /wins/.test(t)) || t; } }],
    mut: [{ name: 'winner flips', js: 'swWinner=function(){return 1}' }] });
  GXS.add({ id: 'sw-ribbon', name: 'Small ribbon: four patches to choose from', ask: 'Can you choose from 4 patches?', seed: 11, when: booted,
    setup: function () { game({ setup: function (g) { g.five = 0; g.btn[0] = 20; } }); },
    checks: [{ kind: 'fn', name: 'four patches for sale', fn: function () { var n = document.querySelectorAll('#offers .offer.can').length; return n === 4 || 'lit ' + n; } }, { kind: 'visible', sel: '.pstrip[data-seat="0"] .xrib', name: 'the ribbon at my name' },
      { kind: 'fn', name: 'no patch picture lies under its numbers', fn: function () { if (!document.documentElement.classList.contains('ph')) return true; var bad = [].filter.call(document.querySelectorAll('#offers .offer'), function (o) { return o.querySelector('.shape canvas').getBoundingClientRect().bottom > o.querySelector('.of').getBoundingClientRect().top + 2; }).length; return !bad || bad + ' under'; } }] });
  GXS.add({ id: 'sw-paper', name: 'Paper rival plays a card', ask: 'Tap Advance. What did Paper Pat do, and why?', seed: 11, when: booted,
    setup: function () { XT.on.solo = true; XT.on.lvl = 3; try { game({ setup: function (g) { g.btn[0] = 9; } }); } finally { XT.on.solo = false; XT.on.lvl = 1; } },
    checks: [{ kind: 'play', name: 'its card is played', snap: function () { return { p: G.pos[1], c: G.solo.disc.length }; }, steps: [{ sel: '[data-a=adv]' }], idle: function () { return G.pos[1] > 0 && !!document.querySelector('.xcard .xrule'); }, verify: function (a, b) { return b.p > a.p && b.c > a.c || 'no card played'; } }] });
  GXS.add({ id: 'sw-boxes', name: 'Boxes and cards', ask: 'Are all boxes listed, with every piece?', seed: 11, when: booted,
    setup: function () { XT.put('five', true); showStart(); BXP.open('base'); },
    checks: [{ kind: 'visible', sel: '#gxBoxes .bpr', name: 'the boxes' },
      { kind: 'fn', name: 'only the button values are missing', fn: function () { var m = BXP.missing().join('; '); return m === 'Base box 40 of 44 pieces' || m; } },
      { kind: 'fn', name: 'a switch moves the game setting', fn: function () { var s = document.querySelector('#gxBoxes .bps[data-bpsw=x2]'), was = XT.on.five; s.click(); var now = XT.on.five; document.querySelector('#gxBoxes .bps[data-bpsw=x2]').click(); return (now !== was && XT.on.five === was) || 'small ribbon stayed ' + now; } },
      { kind: 'fn', name: 'the paper rival box shows 24 cards', fn: function () { document.querySelector('#gxBoxes [data-bpbox=x3]').click(); var n = document.querySelectorAll('#gxBoxes .bpc').length; return n === 24 || 'cards ' + n; } },
      { kind: 'fn', name: 'a patch opens big, with its picture', fn: function () { document.querySelector('#gxBoxes [data-bpback]').offsetWidth; document.querySelector('#gxBoxes [data-bpbox=base]').click(); document.querySelector('#gxBoxes .bpc').click(); var b = document.querySelector('#gxBoxes .bpbig .swf'); return !!(b && b.getBoundingClientRect().width > 40) || 'no big card'; } }] });
  for (var jn = 1; jn <= 30; jn++) (function (n) {   // journey stops: one scenario per stop, played at the table
    GXS.add({ id: 'sw-j' + n, name: 'Journey stop ' + n, ask: 'Can you see the quilt and an offer for stop ' + n + '?', seed: 11, when: function () { return booted() && typeof JY !== 'undefined'; },
      setup: function () { JY.play(n - 1, { seed: 11 }); quiet(); UI.rvTaps = 2; return GXS.wait(function () { return !UI.busy && isHuman(swWho(G)) && document.querySelector('#offers .offer'); }); },   // the rival opens the even stops: its moves run through, then it is my turn
      checks: [{ kind: 'visible', sel: '#quilt', name: 'quilt' }, { kind: 'visible', sel: '#offers .offer', name: 'an offer' }] });
  })(jn);
  GXS.add({ id: 'sw-torn', name: 'Torn squares twist', ask: 'See 3 torn squares in your quilt?', seed: 11, when: booted,
    setup: function () { game({ setup: function (g) { applyTwist({ id: 'torn-squares', param: 3 }); } }); },
    checks: [{ kind: 'fn', name: '3 torn squares', fn: function () { return document.querySelectorAll('#quilt .qc.torn').length === 3 || 'torn ' + document.querySelectorAll('#quilt .qc.torn').length; } },
      { kind: 'fn', name: 'torn squares count as empty', fn: function () { return swEmpty(G.board[0]) === 81 || 'empty ' + swEmpty(G.board[0]); } }],
    mut: [{ name: 'torn counted as filled', js: 'swEmpty=function(b){var n=0;for(var i=0;i<81;i++)if(b[i]===-1)n++;return n}' }] });
  // the story of the journey: the longest line anybody says, on its own stage (the old chapter story and its engine are gone)
  GXS.add({ id: 'story-scene', name: 'Story scene: the longest line', ask: 'Can you read who says what, and go on?', when: function () { return booted() && typeof STORY !== 'undefined' && typeof JSTORY !== 'undefined'; },
    setup: function () { quiet(); var top = 0, at = null, say = function () { var n = STORY.now; return n && n.lines ? n.lines[n.i].say : ''; };
      Object.keys(JSTORY.stops).forEach(function (k) { [].concat(JSTORY.stops[k].before).forEach(function (l) { var n = l.length; if (n > top) { top = n; at = k; } }); }); STORY.play(at, 'before');
      return GXS.wait(function () { return !!say(); }).then(function () { var best = Math.max.apply(null, STORY.now.lines.map(function (l) { return l.say.length; })), n = 0; while (say().length < best && n++ < 20) document.querySelector('.js-go').click(); }); },
    checks: [{ kind: 'visible', sel: '.js-text', name: 'story text' }, { kind: 'visible', sel: '.js-name', name: 'who speaks' }, { kind: 'visible', sel: '.js-go', name: 'Go on button' }, { kind: 'visible', sel: '.js-skip', name: 'Skip button' },
      { kind: 'fn', name: 'no sideways scrollbar in the scene', fn: function () { var e = document.querySelector('.js-root'); return e.scrollWidth <= e.clientWidth + 1 || 'scrollWidth ' + e.scrollWidth + ' > ' + e.clientWidth; } },
      { kind: 'fn', name: 'the whole line lies on its label, above the button', fn: function () { var t = document.querySelector('.js-text').getBoundingClientRect(), l = document.querySelector('.js-label').getBoundingClientRect(), g = document.querySelector('.js-go').getBoundingClientRect(); return t.left >= l.left && t.right <= l.right && t.bottom <= g.top + 1 && l.bottom <= innerHeight + 1 || [t.bottom, g.top, l.bottom, innerHeight].map(Math.round).join(); } }] });
  // the screens of the journey, each with its own progress
  function walked(n, more) { var st = JYC.fresh(); for (var i = 0; i < n; i++) { st.done[i] = { s: [7, 3, 1, 5][i % 4], n: 1, l: 0, w: 1 }; st.seen |= 1 << i; } st.coins = 37; Object.assign(st, more || {}); JY.save(st); return st; }
  var over = function (i, me, his) { quiet(); JY.play(i, { seed: 11 }); var g = G, n = 0, r = swRng(4); while (!g.over && n++ < 300) swApply(g, aiMove(g, 'hard', r)); g.btn[0] += me; g.btn[1] += his; var st = JY.progress(), sc = swStats(g, 0), nick = UI.names[1], res = JYC.finish(st, i, 1, sc); JY.save(st); UI.camp = null; G = null; UI.started = false; showStart(); JYS.end(i, res, sc, nick); };
  [['sw-jmap0', 'Journey map, new player', function () { walked(0); JYS.map(); }], ['sw-jmap', 'Journey map, 12 stops walked', function () { var st = walked(12); st.done[9] = { s: 0, n: 2, l: 2, w: -1 }; JY.save(st); JYS.map(); }],
    ['sw-jquilt', 'The quilt and the level', function () { walked(17); JYS.map(); JYS.quilt(); }], ['sw-jcard', 'Stop card', function () { walked(8, { own: { bell: 1, purse: 1 }, tool: 'bell' }); JYS.map(); JYS.card(8); }],
    ['sw-jwon', 'A stop won', function () { walked(6); over(6, 30, 0); }], ['sw-jlost2', 'A stop lost for the second time', function () { var st = walked(14); st.done[14] = { s: 0, n: 1, l: 1, w: -1 }; JY.save(st); over(14, 0, 30); }], ['sw-jlast', 'The last stop won', function () { walked(29); over(29, 60, 0); }],
    ['sw-jlooks', 'Everything bought is on the table', function () { walked(16, { own: { berry: 1, 'b-navy': 1, 'k-pearl': 1, 't-goose': 1, 'h-red': 1, bell: 1 }, tool: 'bell', look: { cloth: 'berry', border: 'b-navy', button: 'k-pearl', token: 't-goose', thread: 'h-red' } }); quiet(); window.AIDELAY = 60; JY.play(10, { seed: 5 }); var n = 0, r = swRng(5); while (!G.over && (G.owned[0].length < 8 || swWho(G) !== 0 || G.pend) && n++ < 90) swApply(G, aiMove(G, 'normal', r)); G.tool = ['bell', null]; render(); }],
    ['sw-jstall', 'The fabric stall', function () { walked(16, { own: { thimble: 1, sea: 1, 'b-plum': 1 }, tool: 'thimble', coins: 40 }); JYS.map(); document.querySelector('#jymap .jy-bar .jy-btn:last-child').click(); }]
  ].forEach(function (a) { GXS.add({ id: a[0], name: a[1], ask: 'Can you read everything and go on?', seed: 11, when: booted, setup: a[2], checks: [{ kind: 'visible', sel: a[0] === 'sw-jlooks' ? '#quilt' : a[0] === 'sw-jstall' ? '.jys-grid' : '#jymap', name: 'the journey' }] }); });
})();

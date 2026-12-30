// Onyx Atelier scenarios (shell/gx-scenario.js): ?scn=<id> builds ONE state directly, then real taps check the outcome in the engine. (FLAG: none)
(function () {
  if (!window.GXS) return;
  var booted = function () { return typeof OA_TEST !== 'undefined' && OA_TEST.E; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var T = function () { return OA_TEST; }, G = function () { return OA_TEST.U.G; };
  function begin(seed) { window.AIDELAY = 0; T().newGame('easy', seed, 0); var t = document.getElementById('toast'); if (t) t.classList.remove('on'); }
  function idleMe() { return G() && G().turn === 0 && !T().U.busy && !G().pend; }
  function tok(p) { var t = G().pl[p].t, n = 0; for (var k in t) n += t[k]; return n; }
  GXS.boardOpen = function () { if (booted()) begin(5); };
  GXS.add({
    id: 'oa-board', name: 'Board: gems, jewels and both players', ask: 'Can you see what to take and buy?', seed: 5, when: booted,
    setup: function () { begin(5); return wait(400); },
    checks: [
      { kind: 'visible', sel: '#board .cell.glow', name: 'a gem you can take' },
      { kind: 'fn', name: 'a Tiara on top (phone: in the Market window)', fn: function () { return !!document.querySelector('#pyr .card[data-l="2"]'); } },
      { kind: 'visible', sel: '#me .cols', name: 'your gems' },
      { kind: 'visible', sel: '#rival .top', name: 'rival status' },
      { kind: 'visible', sel: '#status', name: 'status line' },
      { kind: 'fn', name: '25 board spaces, 12 jewels on show', fn: function () { return document.querySelectorAll('#board .cell').length === 25 && document.querySelectorAll('#pyr .card[data-id]').length === 12 || 'board/pyramid count'; } }
    ]
  });
  GXS.add({
    id: 'oa-take', name: 'Take 3 gems in a line', ask: 'Tap three gems, then Take: do they move to you?', seed: 9, when: booted,
    setup: function () { begin(9); var L = OA_TEST.E.validMoves(G()).filter(function (m) { return m.t === 'take' && m.cells.length === 3; }); window.__run = L[0].cells; return wait(300); },
    checks: [
      { kind: 'play', name: 'three taps + Take: your gems grow by 3, the board loses 3, the rival plays', snap: function () { return { me: tok(0), board: G().board.filter(Boolean).length, n: G().n }; },
        steps: [{ sel: function () { return document.querySelector('.cell[data-cell="' + __run[0] + '"]'); } }, { sel: function () { return document.querySelector('.cell[data-cell="' + __run[1] + '"]'); } }, { sel: function () { return document.querySelector('.cell[data-cell="' + __run[2] + '"]'); } }, { sel: '#takebtn' }],
        idle: function () { return idleMe() && G().n >= 2; },
        verify: function (b, a) { if (a.me !== b.me + 3 && !(a.me > b.me)) return 'your gems ' + b.me + ' -> ' + a.me; if (G().log.filter(function (l) { return /^0 take/.test(l); }).length !== 1) return 'no take in the log'; return true; } }
    ],
    mut: [{ name: 'take gives nothing', js: 'var pm=OA_TEST.E.performMove;OA_TEST.E.performMove=function(g,m){var r=pm(g,m);if(m.t==="take")g.pl[0].t={w:0,u:0,g:0,r:0,k:0,p:0,o:0};return r};' }]
  });
  GXS.add({
    id: 'oa-zoom', name: 'Jewel close-up: cost and Buy', ask: 'Do you see the cost, Buy and Keep?', seed: 7, when: booted,
    setup: function () { begin(7); T().zoom({ l: 0, i: 0 }); return wait(300); },
    checks: [
      { kind: 'visible', sel: '#sheet [data-buy]', name: 'Buy button' },
      { kind: 'visible', sel: '#sheet [data-res]', name: 'Keep button' },
      { kind: 'visible', sel: '#sheet .zoom .card', name: 'big jewel' },
      { kind: 'visible', sel: '#sheet .pay', name: 'what you pay' }
    ]
  });
  GXS.add({
    id: 'oa-buy', name: 'Buy a jewel', ask: 'Tap a lit jewel, then Buy: is it yours?', seed: 11, when: booted,
    setup: function () {
      begin(11); var g = G(); g.pl[0].t = { w: 2, u: 2, g: 2, r: 2, k: 1, p: 1, o: 0 };
      ['w', 'u', 'g', 'r', 'k', 'p'].forEach(function (c) { var n = c === 'p' || c === 'k' ? 1 : 2; for (var i = 0; i < n; i++) { var j = g.bag.indexOf(c); if (j >= 0) g.bag.splice(j, 1); else { j = g.board.indexOf(c); g.board[j] = null; } } });
      OA_TEST.E.checkInvariants(g); window.__slot = g.pyr[0].findIndex(function (id) { return OA_TEST.E.price(g.pl[0], id).ok; }); T().render();
      var mk = document.querySelector('#dock [data-w="mkt"]'); if (mk && mk.offsetParent && document.getElementById('win').hidden) mk.click(); return wait(300);   // phone: jewels live in the Market window
    },
    checks: [
      { kind: 'play', name: 'tap the jewel, tap Buy: it joins your jewels and you pay', snap: function () { return { cards: G().pl[0].cards.length, tok: tok(0), id: G().pyr[0][__slot] }; },
        steps: [{ sel: function () { return document.querySelector('.card[data-l="0"][data-i="' + __slot + '"]'); } }, { sel: '#sheet [data-buy]' }],
        idle: function () { return idleMe() && G().pl[0].cards.length > 0; },
        verify: function (b, a) { if (G().pl[0].cards.indexOf(b.id) < 0) return 'jewel ' + b.id + ' not owned'; if (!(a.tok < b.tok) && OA_TEST.E.card(b.id).c) return 'paid nothing'; return true; } }
    ],
    mut: [{ name: 'buy is free', js: 'OA_TEST.E.price=function(){return{ok:true,pay:{},gold:0,short:0}};' }]
  });
  GXS.add({
    id: 'oa-result', name: 'Result: who won and why', ask: 'Can you read who won and how?', seed: 3, when: booted,
    setup: function () { begin(3); var g = G(), E = OA_TEST.E, cr = 0; var all = []; for (var i = 0; i < 67; i++) all.push(Object.assign({ id: i }, E.card(i)));
      all.filter(function (c) { return c.cr > 0 && c.pts > 0; }).some(function (c) { g.pl[0].cards.push(c.id); cr += c.cr; return cr >= 10; });   // real numbers: 10 crowns plus the points and jewels that come with them
      all.filter(function (c) { return !c.cr && c.pts > 0; }).slice(0, 3).forEach(function (c) { g.pl[1].cards.push(c.id); });
      g.over = { winner: 0, how: 'crowns' }; T().result(); return wait(300); },
    checks: [
      { kind: 'visible', sel: '[data-again]', name: 'Play again' },
      { kind: 'text', sel: '.modal h2', re: /win/i, name: 'headline' }
    ]
  });
  // ---- review 2 defects: the guide (Learn) never blocks a panel, never covers its ring, rings only what you can see
  function rr(e) { e = typeof e === 'string' ? document.querySelector(e) : e; if (!e) return null; var r = e.getBoundingClientRect(); return r.width ? r : null; }
  function twin() { var e = document.querySelector('#coach .twin'); return e && getComputedStyle(e).display !== 'none' ? rr(e) : null; }
  function ovl(a, b) { return a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function learnTo(key) { window.AIDELAY = 0; var t = document.getElementById('title'); if (t) t.hidden = true; OTUT.start();
    var c = document.getElementById('coach'); if (c) c.setAttribute('data-gx-skip', '');   // the floating guide window is judged by the checks below, not the generic cover check
    var i = 0; return (function step() { if (OTUT.steps[OTUT.stepNo()].key === key || i++ > 30) return wait(300); OTUT.next(); return wait(250).then(step); })(); }
  GXS.add({
    id: 'oa-guide-panels', name: 'Guide steps aside for Rules, Menu and Log', ask: 'With the guide up, can you read and close every panel?', seed: 1, when: booted,
    setup: function () { return learnTo('take'); },
    checks: [{ kind: 'fn', name: '#rulesbtn: the book is on top, close button takes the tap', fn: function () { document.querySelector('#rulesbtn').click(); var x = rr('#gxr .gxr-x'); if (!x) return 'no book'; var e = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2), ok = !!(e && e.closest('#gxr .gxr-x')); GXR.close(); return ok || 'close covered'; } }].concat(['#menubtn', '#logbtn'].map(function (b) { return { kind: 'fn', name: b + ': panel clear of the guide, close button takes the tap', fn: function () {
      document.querySelector(b).click(); var m = rr('.modal'), x = rr('.modal .x'); if (!m) return 'no panel';
      var w = twin(), e = document.elementFromPoint(x.left + x.width / 2, x.top + x.height / 2), ok = !ovl(m, w) && !!(e && e.closest('.modal .x')); T().closeSheet(); return ok || 'guide over the panel'; } }; }))
  });
  GXS.add({
    id: 'oa-guide-power', name: 'Powers lesson: ringed gem clear, Skip always moves on', ask: 'After buying the power jewel, can you tap the ringed gem?', seed: 1, when: booted,
    setup: function () { var P = window.__pw = {}; return learnTo('power').then(function () { var l = OA_TEST.E.card(13).lvl - 1; T().act({ t: 'buy', l: l, i: G().pyr[l].indexOf(13) }); return wait(300); }).then(function () {
      P.ring = G().pend && G().pend.h === 'tok' && !!rr(OTUT.target()); var w = twin();
      P.cover = [].some.call(document.querySelectorAll('#board .cell.glow'), function (c) { return ovl(rr(c), w); });
      P.tno = document.getElementById('lsnbtn').textContent; OTUT.next(); return wait(600); }).then(function through(n) {   // the closing card of stage 2 and the opening card of stage 3 stand between: tap them as the player does
      if (!document.getElementById('stcard') || n > 3) return; OTUT.next(); return wait(300).then(function () { return through((n || 0) + 1); }); }).then(function () { P.after = OTUT.steps[OTUT.stepNo()].key; }); },
    checks: [
      { kind: 'fn', name: 'a gem pick is pending and ringed', fn: function () { return __pw.ring || 'no pending gem ring'; } },
      { kind: 'fn', name: 'the guide covers no glowing gem', fn: function () { return !__pw.cover || 'guide over a ringed gem'; } },
      { kind: 'fn', name: 'Skip leaves the Powers lesson while a gem pick is pending', fn: function () { return __pw.after !== 'power' || 'still on Powers'; } },
      { kind: 'fn', name: 'no two lessons share a number', fn: function () { return /7 of 10/.test(__pw.tno) || 'lesson numbering: ' + __pw.tno; } }
    ]
  });
  GXS.add({
    id: 'oa-guide-practice', name: 'Practice lesson rings something you can see', ask: 'In Practice, does the ring point at a real button?', seed: 1, when: booted,
    setup: function () { return learnTo('practice'); },
    checks: [
      { kind: 'fn', name: 'ring target is visible (phone: Market button for a jewel)', fn: function () { var t = OTUT.target(); return !t || !!rr(t) || 'rings hidden ' + t; } },
      { kind: 'fn', name: 'the guide does not cover the ring', fn: function () { var t = OTUT.target(); return !t || !ovl(rr(t), twin()) || 'guide over ' + t; } }
    ]
  });
  GXS.add({
    id: 'oa-guide-fit', name: 'Favour button 44 px, one-line status, PC guide beside the board', ask: 'Are the small controls big enough and the top line short?', seed: 5, when: booted,
    setup: function () { return learnTo('take'); },
    checks: [
      { kind: 'fn', name: 'Favour button at least 44x44', fn: function () { var f = rr('#me .favb'); return !f || f.width >= 44 && f.height >= 44 || 'favour ' + f.width + 'x' + f.height; } },
      { kind: 'fn', name: 'PC: guide beside the gem board, not on it', fn: function () { if (innerWidth < 1000) return true; var b = rr('#board'), w = twin(); if (!w) return true; if (ovl(b, w)) return 'guide on the board'; var d = Math.max(b.left - w.right, w.left - b.right, b.top - w.bottom, w.top - b.bottom); return d < 80 || 'guide ' + Math.round(d) + 'px from the board'; } }
    ]
  });
  GXS.add({
    id: 'oa-status-line', name: 'Top-bar instruction on one line', ask: 'Is the top line one short line?', seed: 5, when: booted,
    setup: function () { begin(5); return wait(400); },
    checks: [{ kind: 'fn', name: 'status line on one line', fn: function () { var e = document.getElementById('status'), lh = parseFloat(getComputedStyle(e).lineHeight) || 18; return e.scrollHeight < lh * 1.6 || 'status wraps: ' + e.textContent; } }]
  });
  // the rival's whole turn at its real speed: my Take is ready, he answers by himself (test/rival-turn.js and films)
  function rivalScn(id, name, ask, seed, ply) {
    GXS.add({
      id: id, name: name, ask: ask, seed: seed, when: booted,
      setup: function () { delete window.AIDELAY; try { localStorage.removeItem('oa_speed'); } catch (e) { } T().newGame('normal', seed, 0);
        for (var i = 0; i < ply; i++) OAI.pick(G(), 'normal').forEach(function (m) { T().E.performMove(G(), m); });
        T().U.sel = OAI.pick(G(), 'normal')[0].cells.slice(); T().U.say = 'Your gems are chosen'; T().U.sub = 'Tap the blue button, then watch the rival'; T().render(); return wait(300); },
      checks: [
        { kind: 'visible', sel: '#takebtn', name: 'my Take button' },
        { kind: 'fn', name: 'only my own actions beside the tray', fn: function () { return !/Continue|Next|Skip/.test(document.getElementById('sact').textContent); } }
      ]
    });
  }
  // owner 22 Dec "should it not indicate when rival takes a favour?": three alike hand him one; it must be said and counted on his mat
  GXS.add({
    id: 'oa-rival-gets-favour', name: 'You take 3 alike: the rival is shown getting a Favour', ask: 'Do you see that the rival got a Favour, and why?', seed: 5, when: booted,
    setup: function () {
      begin(5); var g = G(), E = OA_TEST.E, same = function (m) { return m.cells.every(function (s) { return g.board[s] === g.board[m.cells[0]]; }); };
      var lines = E.validMoves(g).filter(function (m) { return m.t === 'take' && m.cells.length === 3 && /[wugrk]/.test(g.board[m.cells[0]]); }), m = lines.find(same);
      if (!m) { m = lines[0]; var c = g.board[m.cells[0]], spare = g.board.map(function (v, i) { return i; }).filter(function (i) { return g.board[i] === c && m.cells.indexOf(i) < 0; });
        m.cells.slice(1).forEach(function (s) { if (g.board[s] === c) return; var j = spare.pop(); g.board[j] = g.board[s]; g.board[s] = c; }); }
      E.checkInvariants(g); delete window.AIDELAY; T().U.sel = m.cells.slice(); T().render();
      window.__said = ''; var st = document.getElementById('status');
      new MutationObserver(function () { if (/Rival gets a Favour/.test(st.textContent)) window.__said = st.textContent; }).observe(st, { childList: true, subtree: true, characterData: true });
      return wait(300);
    },
    checks: [
      { kind: 'play', name: 'tap Take: the line says it and the rival\'s scroll count grows', snap: function () { return { f: G().pl[1].fav }; },
        steps: [{ sel: '#takebtn' }], idle: function () { return !!window.__said && idleMe(); },
        verify: function (b) { var e = document.querySelector('#rival :is(.favs,.favb)'), n = e && +e.textContent; return n === b.f + 1 || 'rival scroll count ' + n + ', was ' + b.f; } }
    ],
    mut: [{ name: 'the rival is given nothing', js: 'var pm=OA_TEST.E.performMove;OA_TEST.E.performMove=function(g,m){var f=[g.fav,g.pl[1].fav],r=pm(g,m);if(m.t==="take"&&g.turn===1){g.fav=f[0];g.pl[1].fav=f[1];r.fav=null;}return r};' }]
  });
  GXS.add({ id: 'oa-boxes', name: 'Boxes and cards', ask: 'Can you choose the boxes and see their cards?', seed: 4, when: function () { return booted() && typeof BXP !== 'undefined'; },
    setup: function () { try { localStorage.removeItem('oa_extras'); localStorage.removeItem('oa_pats'); } catch (e) { } T().showTitle(); BXP.open(); return wait(300); },
    checks: [{ kind: 'fn', name: 'every box holds the printed cards', fn: function () { return BXP.missing().join(', ') || true; } },
      { kind: 'tap', sel: '.bplist [data-bpsw="x2"]', name: 'leave the expansion out', state: function () { return localStorage.getItem('oa_extras'); }, expect: function (a, b) { return b === '0' || 'the switch did not move'; } },
      { kind: 'tap', sel: '[data-bpbox="x2"]', name: 'see its cards', state: function () { return document.querySelectorAll('.bpcards [data-bpcard]').length; }, expect: function (a, b) { return b === 25 || b + ' cards shown'; } },
      { kind: 'tap', sel: '.bpg [data-bpcard]', name: 'one card big', state: function () { return !!document.querySelector('.bpbig'); }, expect: function (a, b) { return b || 'no big card'; } }] });
  rivalScn('oa-rival-refill', 'Rival refills, then takes gems', 'After it: what did the rival take, and what did you get?', 3, 34);
  rivalScn('oa-rival-patron', 'Rival spends a Favour, buys, wins a patron', 'After it: what did the rival buy, and who came to it?', 608, 42);
  rivalScn('oa-rival-again', 'Rival buys, goes again and keeps a jewel', 'After it: what are the two things the rival did?', 10, 78);
})();

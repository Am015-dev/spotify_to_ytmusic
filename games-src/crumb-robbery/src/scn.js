// The Great Crumb Robbery for the test tools (shell/gx-scenario.js): how to open the table without playing, and moments that must work.
(function () { if (!window.GXS) return; if (GXS.MENU_FONTS) GXS.MENU_FONTS.push('Bree');
  // a real modal window (showModal) makes the page behind it inert: the text and cover checks look at the window only
  var W = function () { var d = document.querySelector('#win'), f = function () { ['#game', '#title'].forEach(function (s) { document.querySelector(s).toggleAttribute('data-gx-skip', d.open); }); }; new MutationObserver(f).observe(d, { attributes: true, attributeFilter: ['open'] }); };
  document.addEventListener('DOMContentLoaded', W);
  var up = function () { return typeof GAME !== 'undefined' && !!GAME.S.view && !!document.querySelector('[data-go]'); };
  GXS.boardOpen = function () { GAME.start({ seats: 4, seed: 5, level: 'easy' }); return GXS.wait(function () { return GAME.S.turn; }, 25000); };
  GXS.add({ id: 'cr-title', name: 'Title', ask: 'Do you know how to start?', seed: 5, when: up, setup: function () { }, checks: [{ kind: 'visible', sel: '[data-go=first]', name: 'First game' }] });
  GXS.add({ id: 'cr-plan', name: 'My first plan', ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: GXS.boardOpen, checks: [{ kind: 'visible', sel: '#line', name: 'the line' }, { kind: 'visible', sel: '#hand [data-g]', name: 'a card' }] });

  // Learn to play: one scene per stage start, per new rule and per change of stage, built directly (no playing)
  var WHO = ['quickpaw', 'ledger', 'dimple', 'upshot'];
  function learn(st, o) {
    o = o || {}; var G = GAME.E.newGame({ seats: 4, seed: 29, who: WHO, cars: ['mail', 'fruit', 'tea', 'parlour'], rounds: ['s-bridge', 's-tunnels', 's-inspector', 's-tin', 'e-tip'] }), me = G.b[0], p = G.p[0], at = G.seq.findIndex(function (q) { return q.s === 0; });
    G.ev = []; G.at = at; G.round = st; G.seq[at].sign = o.sign || 'O'; me.car = 3; me.roof = false; G.insp = o.insp === undefined ? 0 : o.insp;
    G.b.slice(1).forEach(function (b, i) { b.car = o.beside && !i ? 3 : o.near && !i ? 2 : 1; b.roof = false; }); if (o.bare) G.train[3].in = [];
    var all = p.hand.concat(p.deck), want = ['grab', 'dash', 'climb', 'pop', 'shove', 'whistle'].map(function (k) { return all.find(function (c) { return G.c[c].k === k; }); }); p.hand = want; p.deck = all.filter(function (c) { return want.indexOf(c) < 0; });
    var seen = {}; (o.seen || ['n_price', 'n_more', 'n_car']).forEach(function (k) { seen[k] = 1; });
    GAME.open(G, { first: { st: st, tip: '', turns: o.turns || 0, hits: 0, tix: 0, seen: seen }, level: 'easy' }); return GXS.wait(function () { return GAME.S.turn && GAME.S.view; }, 25000);
  }
  var say = function (re) { return { kind: 'text', sel: '#say', re: re, name: 'the line' }; }, lit = function (k) { return { kind: 'fn', name: 'lit card ' + k, fn: function () { var t = document.querySelector('.card.tip'); return (t && t.dataset.g.indexOf(k) === 0) || 'lit: ' + (t && t.dataset.g); } }; };
  var ring = { kind: 'fn', name: 'lit card has a gold ring at every moment', fn: function () { var t = document.querySelector('.card.tip'); if (!t) return 'no lit card'; t.style.animation = 'none'; var s = getComputedStyle(t).boxShadow; t.style.animation = ''; return /255, 210, 74/.test(s) || s; } };
  var mark = function (t) { return { kind: 'fn', name: 'Learning mark', fn: function () { var l = document.querySelector('#line'); return getComputedStyle(l, '::before').content.indexOf(t) > 0 || getComputedStyle(l, '::before').content; } }; };
  var note = function (re) { return { kind: 'fn', name: 'note ' + re, fn: function () { var n = document.querySelector('.note'); if (!n) return 'no note'; var r = n.getBoundingClientRect(), d = document.querySelector('#line').getBoundingClientRect(); return (re.test(n.textContent) && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= d.top) || n.textContent + ' ' + JSON.stringify([r.left | 0, r.top | 0, r.right | 0, r.bottom | 0, d.top | 0]); } }; };
  var saved = function () { return learn(0).then(function () { GAME.save(); GAME.title(); }); };
  var asks = function (sel) { return { kind: 'tap', sel: sel, name: 'asks before it erases', state: function () { return (document.querySelector('#win[open]') || {}).textContent || ''; }, expect: function (a, b) { return (/is erased/.test(b) && document.querySelectorAll('#win [data-v]').length === 2 && !!GAME.saved()) || b; } }; };
  var drawFree = { kind: 'visible', sel: '#foot [data-draw]', name: 'Draw stays free' };
  function add(id, name, setup, checks) { GXS.add({ id: id, name: name, ask: 'Do you know what to do now?', group: 'Board', seed: 5, when: up, setup: setup, checks: checks }); }
  var big = function (sel) { return { kind: 'text', sel: sel, re: /Learn to play/, name: 'Learn to play' }; };
  add('learn-new', 'Title, empty browser', function () { }, [big('[data-go=first].main')]);
  GXS.add({ id: 'learn-used', name: 'Title, after a game', ask: 'Where is the lesson?', seed: 5, ls: { 'crumb-robbery-prefs': '{"first":1}' }, when: up, setup: function () { }, checks: [big('[data-go=first]')] });
  add('learn-save', 'Title, a game saved', saved, [big('[data-go=first]'), { kind: 'visible', sel: '[data-go=resume]', name: 'Continue' }, asks('[data-go=first]')]);
  add('learn-over', 'New game, a game saved', function () { return saved().then(function () { document.querySelector('[data-go=new]').click(); }); }, [asks('#win [data-v=play]')]);
  add('learn-ask', 'The question before a saved game is erased', function () { return saved().then(function () { document.querySelector('[data-go=first]').click(); }); }, [{ kind: 'tap', sel: '#win [data-v=keep]', name: 'Continue my game', state: function () { return GAME.S.mode; }, expect: function (a, b) { return b === 'plan' && !!GAME.saved() || b; } }]);
  add('learn-mark', 'A turn with no new rule', function () { return learn(1, { seen: ['grab', 'pop', 'shove', 'n_price', 'n_more', 'n_car'] }); }, [mark('2 of 4'), say(/pick a plan|Tap Grab/)]);
  add('learn-price', 'The first price', function () { return learn(0, { seen: [] }); }, [note(/worth 250 to 500/), mark('1 of 4')]);
  add('learn-more', 'The first "or more"', function () { return learn(0, { turns: 1, seen: ['grab', 'n_price'] }); }, [note(/or more/i)]);
  add('learn-car', 'The first car number', function () { return learn(2, { insp: 2, seen: ['grab', 'n_price', 'n_more'] }).then(function () { return GXS.wait(function () { return document.querySelector('.note'); }, 25000); }); }, [note(/from the engine/)]);
  add('learn-plate', 'Car number and price', function () { return learn(0).then(function () { return GXS.wait(function () { return GAME.S.view.drawn().tags.length; }, 25000); }); }, [{ kind: 'fn', name: 'plate clear of price', fn: function () { var d = GAME.S.view.drawn(), bad = []; d.tags.forEach(function (t) { Object.keys(d.plates).forEach(function (c) { var p = d.plates[c], dx = p.x - Math.max(t.x, Math.min(p.x, t.x + t.w)), dy = p.y - Math.max(t.y, Math.min(p.y, t.y + t.h)); if (dx * dx + dy * dy < p.r * p.r) bad.push('car ' + c); }); }); return d.tags.length && !bad.length || 'covered: ' + bad + ' tags ' + d.tags.length; } }]);
  add('learn-rivals', 'The rivals lay their plans', function () { return learn(0).then(function () { document.querySelector('#hand [data-g^=grab]').click(); document.querySelector('[data-lay]').click(); return GXS.wait(function () { return GAME.S.turn && GAME.S.log.length > 2; }, 30000); }); }, [{ kind: 'fn', name: 'every line fits its row', fn: function () { var s = document.querySelector('#say'), keep = s.innerHTML, row = document.querySelector('#line').offsetHeight, bad = GAME.S.log.filter(function (t) { s.innerHTML = '<span>' + t + '</span>'; return s.firstChild.getBoundingClientRect().height > row + .5; }); s.innerHTML = keep; return !bad.length || bad.join(' | '); } }]);

  add('learn-aim', 'Lesson starts with the aim', function () { }, [{ kind: 'tap', sel: '[data-go=first]', name: 'Learn to play', state: function () { return (document.querySelector('#win h2') || {}).textContent || ''; }, expect: function (a, b) { return /most crumbs/.test(b) || b; } }]);
  add('learn-grab', 'First turn', function () { return learn(0); }, [say(/Tap Grab/), lit('grab'), drawFree, ring]);
  add('learn-dash', 'No loot here', function () { return learn(0, { bare: true, turns: 1 }); }, [say(/Tap Dash/), lit('dash')]);
  add('learn-climb', 'Loot above', function () { return learn(0, { bare: true, turns: 2, seen: ['dash'] }); }, [say(/Tap Climb/), lit('climb')]);
  add('learn-tunnel', 'First tunnel turn', function () { return learn(1, { sign: 'T', seen: ['grab'] }); }, [say(/tunnel/)]);
  add('learn-double', 'First double turn', function () { return learn(1, { sign: 'D', seen: ['grab'] }); }, [say(/twice/)]);
  add('learn-reverse', 'First reverse turn', function () { return learn(1, { sign: 'R', seen: ['grab'] }); }, [say(/backwards/)]);
  add('learn-pop', 'Stage 2 starts: Pop', function () { return learn(1, { near: true, seen: ['grab'] }); }, [say(/Tap Pop: Ledger gets/), lit('pop'), ring]);
  add('learn-shove', 'A rival beside me', function () { return learn(1, { beside: true, seen: ['grab'] }); }, [say(/Tap Shove: Ledger drops/), lit('shove'), ring]);
  add('learn-cat', 'Stage 3 starts: the cat near', function () { return learn(2, { insp: 2, seen: ['grab'] }); }, [say(/Tap Whistle: the Inspector is one car away/), lit('whistle'), ring]);
  add('learn-alone', 'Last stage is the full game', function () { return learn(3, { insp: 2 }); }, [{ kind: 'fn', name: 'no new rule', fn: function () { return !GAME.S.first.last; } }, mark('4 of 4')]);
  [1, 2, 3].forEach(function (n) {
    add('learn-change' + n, 'Stage ' + n + ' ends', function () { return learn(n - 1).then(function () { FIRST.round(GAME.S, { e: 'round', n: n + 1 }); return GXS.wait(function () { return document.querySelector('#win[open] [data-v=go]'); }); }); }, [{ kind: 'tap', sel: '#win [data-v=go]', name: 'Go on', state: function () { return GAME.S.first.st; }, expect: function (a, b) { return b === n || 'stage ' + b; } }]);
  });
  add('learn-help', 'Eight seconds without a move', function () { return learn(1, { seen: ['grab', 'pop', 'shove', 'n_price', 'n_more', 'n_car'] }).then(function () { return GXS.wait(function () { return /^Tap \w+:/.test(document.querySelector('#say').textContent); }, 20000); }); }, [say(/Tap Grab: most loot wins/), lit('grab'), mark('2 of 4'), { kind: 'fn', name: 'one card lit', fn: function () { return document.querySelectorAll('.card.tip').length === 1; } }]);
  add('learn-lay', 'Lay a plan', function () { return learn(0).then(function () { document.querySelector('#hand [data-g^=grab]').click(); }); }, [{ kind: 'tap', sel: '[data-lay]', name: 'Lay it', state: function () { return !!GAME.S.undo; }, expect: function (a, b) { return !a && b || 'no undo kept'; } }]);
  add('learn-undo', 'Undo my plan', function () { return learn(0).then(function () { var G = GAME.S.G; GAME.S.undo = { round: G.round, s: JSON.stringify({ G: G, first: GAME.S.first }) }; GAME.all(); }); }, [{ kind: 'tap', sel: '[data-undo]', name: 'Undo', state: function () { return !!GAME.S.undo; }, expect: function (a, b) { return a && !b || 'still there'; } }]);
})();

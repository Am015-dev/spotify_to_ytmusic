// Nine Sleepers: the first game (FIRST-GAME.md: the full game for two, the whole table from the first second, explained in four stages) and "Practise one rule".
// It only sets the hooks of ui.js: U.show (practice only: what lies on the table), U.allow (not under a stage card), U.line (the one line), U.felt (words on the felt, stage card), U.onMove, U.onSettled.
(function () {
  var U = window.EDUI, H = U.h, D = document, BOT = window.EDBOT, KEY = 'ed2-first2';
  var GOAL = 'Together, win 4 Stars before anyone runs out of cards.';
  var F = U.first = { stage: 0, card: null, undo: [], practise: null };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del: function (k) { try { localStorage.removeItem(k); } catch (e) { } } };
  var N = function (n, c, c2) { return { id: 'L' + (N.i = (N.i || 0) + 1), k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };
  // the four stages: [name, what is new and my goal (at most 25 words)]
  var STG = [null, ['Wake a Sleeper', 'Together, win 4 Stars before cards run out. Each turn, place one card. Goal: fill a row, wake a Sleeper.'],
    ['Curses', 'New: a woken Sleeper’s curse stops some cards. Goal: wake one more Sleeper.'],
    ['Gems and River', 'New: Gems stop a curse; the River takes stuck cards. Goal: make one Gem.'],
    ['Win the Stars', 'New: signal stones, Favors and power cards. Goal: win 4 Stars together.']];
  var stName = function (n) { return 'Stage ' + n + ' of 4: ' + STG[n][0]; };
  var opening = function (n) { return { t: stName(n), p: STG[n][1], btns: [['play', 'Play stage ' + n], ['know', 'I know this']] }; };
  var name = function (w) { return ED.ETERNALS[w.id].name; };
  var curse = function (w) { return H.curseText(w.id).replace(/ on the rows.*/, '').toLowerCase(); };

  // ------------------------------------------------------------ the game state of the first game
  function start() { var G = ED.newGame({ players: 2, seed: (Date.now() % 100000) + 1 }); G.first = 1; return G; }   // the normal Beginner game for two, Wren opposite
  function allow() { return !F.card; }
  F.aim = function () { return F.stage === 1 && !F.quiet && !U.G.turn; };
  // after every drawing: which stage it is (style.css keeps quiet what is explained later) and, on my first turn, everything that wins a Star is lit
  function dress() {
    var bd = D.getElementById('bd'), on = F.stage && !F.practise; bd.dataset.st = on ? F.stage : 0; bd.classList.toggle('fg', !!on);
    var sb = on && bd.querySelector('.starboard'); if (sb && !sb.querySelector('.fstg')) { sb.classList.add('fbar'); sb.insertAdjacentHTML('afterbegin', '<em class="fstg">' + stName(F.stage) + '</em>'); }
    if (on && F.lit && !F.card) bd.querySelectorAll(F.lit).forEach(function (e) { e.classList.add('aim'); });
    if (on && F.aim() && !U.cap && !U.sel.length) bd.querySelectorAll('.starboard,.src,.rec .star,.plaque .star').forEach(function (e) { e.classList.add('aim'); });
  }
  function save() { if (F.stage) ls.set(KEY, JSON.stringify({ stage: F.stage, G: U.G, begin: F.begin, told: F.told, gemAt: F.gemAt, quiet: F.quiet, opened: F.opened })); }
  function hooks() { U.allow = allow; U.line = line; U.felt = felt; U.onMove = onMove; U.onSettled = settled; U.onRender = dress; U.show = null; U.nosave = true; }
  function off() { U.show = U.allow = U.line = U.felt = U.onMove = U.onSettled = U.onRender = null; F.stage = 0; F.card = null; F.undo = []; U.nosave = false; }
  function enter(n, G) {
    F.stage = n; F.card = null; F.undo = []; F.told = n > 1 && F.told && F.told.favor != null ? { favor: F.told.favor } : {}; F.gemAt = null; F.begin = ED.clone(G); F.base = G.woke.length; F.gems = G.woke.filter(function (w) { return w.gem; }).length;
    F.lit = null; F.opened = !!F.quiet; if (!F.quiet) F.card = opening(n);
    hooks(); U.set(G); touch(); save(); if (!F.card && G.cur !== 0 && !G.over) U.runAI();
  }
  F.open = function () {   // from the title: a new first game, or go on where it was left
    var o = null; try { o = JSON.parse(ls.get(KEY)); } catch (e) { }
    if (o && o.G && o.G.v === 2 && o.stage && !o.G.over) {
      F.stage = o.stage; F.quiet = o.quiet; F.told = o.told || {}; F.gemAt = o.gemAt == null ? null : o.gemAt; F.begin = o.begin || o.G; F.base = F.begin.woke.length; F.gems = F.begin.woke.filter(function (w) { return w.gem; }).length; F.card = null; F.undo = [];
      F.opened = o.opened !== false; if (!F.opened) F.card = opening(F.stage);
      hooks(); U.set(o.G); touch(); if (F.opened && !check() && U.G.cur !== 0) U.runAI(); return;
    }
    F.quiet = false; enter(1, start());
  };
  F.saved = function () { try { var o = JSON.parse(ls.get(KEY)); return o && o.G && o.G.v === 2 && !o.G.over ? o.stage : 0; } catch (e) { return 0; } };
  F.close = function () { if (F.practise) leave(); if (F.stage) { save(); off(); } };

  // ------------------------------------------------------------ what happens after a move
  function onMove(A, m) {
    F.undo.push({ G: A });
    if (F.stage === 3 && m.t === 'gem' && F.gemAt == null) F.gemAt = A.turn;   // then the River gets its turn: a Prism, or five more moves
    save();
  }
  function check() {
    var G = U.G; if (G.over) return false;
    var gems = G.woke.filter(function (w) { return w.gem; }).length;
    if ((F.stage < 3 && G.woke.length > F.base) || (F.stage === 3 && gems > F.gems && (G.bonus.length < F.begin.bonus.length || G.turn - F.gemAt >= 5))) { finish(); return true; }
    return false;
  }
  function settled(A, m) { save(); touch(); return check(); }
  function finish() {
    var G = U.G, w = G.woke, L = w[w.length - 1], n = F.stage, on = w.filter(function (x) { return !x.gem; }).length, st = ED.nStars(G);
    var did = n === 1 ? 'The row is full, so ' + name(L) + ' woke. Its 8 cards are in ' + (L.by ? 'Wren’s' : 'your') + ' deck now.' :
      n === 2 ? name(L) + ' woke too: ' + (on > 1 ? on + ' curses are on.' : on ? 'one curse is on.' : 'no curse is on.') :
      'A Gem stopped a curse.' + (G.bonus.length < F.begin.bonus.length ? ' The full River gave you a Prism.' : '');
    F.card = { end: 1, t: 'Stage ' + n + ' of 4 done', p: did, n: null, sum: 'Stars ' + st + ' of 4. Awake: ' + w.length + '. Your cards left: ' + U.clear.left(G.seats[0]) + '.', next: 'Next: ' + stName(n + 1), btns: [['next', 'Go on'], ['know', 'I know this']] };
    F.undo = []; U.busy = false; H.sfx('star'); U.render();
  }
  F.end = function (G) {   // ui.js endWin asks here first (through EDJ.onEnd)
    if (!F.stage) return false;
    var win = G.over === 'win', n = F.stage;
    if (win) { ls.set('ed2-learned', '1'); ls.del(KEY); }
    var w = H.win('<h3>' + (win ? (n === 4 ? 'Stage 4 of 4 done: you won' : 'You won your first game') : 'We are stuck') + '</h3><p>' + (win ? 'Four Stars, won like this:' : U.whyOver(G) + (U.clear.helped(G) ? '</p><p><b>' + U.clear.helped(G) + '</b>' : '') + '</p><p>This stage starts again as it was.') + '</p>' + (win ? U.wonList(G) : '') +
      (win ? '<button class="btn big" data-f="quick">Play the full game</button>' : '<button class="btn big" data-f="again">Try stage ' + n + ' again</button>') + '<button class="btn big sec" data-f="title">Title screen</button>', 'small end');
    H.sfx(win ? 'star' : 'low');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f],.x'); if (!b) return; var f = b.dataset.f || (win ? 'title' : 'again'); H.closeWin();
      if (f === 'again') { var B = ED.clone(F.begin); B.seed = (B.seed + 77) >>> 0; enter(n, B); } else { off(); if (f === 'quick') U.newGame(2); else EDJ.home(); }
    });
    return true;
  };

  // ------------------------------------------------------------ the one line (max 12 words); each rule is told when it first matters
  function once(k, txt, lit) { if (F.told[k] != null && F.told[k] !== U.G.turn) return null; F.told[k] = U.G.turn; F.lit = lit || null; return txt; }   // stays for that turn only
  function line() {
    F.lit = null;
    if (F.practise) return U.sel.length ? '' : F.practise.goal;
    if (F.card) return ' ';
    if (F.quiet) return '';
    var G = U.G, sel = U.sel.length, S = G.seats[0], w = G.woke, n = F.stage, near = G.rows.filter(function (r) { return !r.closed && r.et.length && ED.openSpaces(r) === 1; })[0];
    var mate = U.clear.left(G.seats[1]); if (!sel && !F.aim() && (mate <= 2 || U.clear.left(S) <= 3 || G.river.length === 4 && !G.bonus.length)) { if (mate <= 2) F.told.favor = G.turn; return ''; }
    if (!sel && !F.aim() && !ED.gemTargets(G).length && U.clear.set159(G)) return '';   // danger comes before every lesson: clear.js says it
    if (!sel && S.hand.some(function (c) { return c.k === 'ab'; })) { var ab = once('ab', 'A power card! Pick it: the place to use it glows.'); if (ab) return ab; }
    // each rule once, when it first matters; else what holds in every game (clear.js)
    if (sel === 1) { var c1 = H.hcard(U.sel[0]); if (c1 && U.clear.turns(G, c1, U.flip[c1.id]) != null) return ''; }   // a two-colour card that fits when turned
    if (n === 1) return sel ? Object.keys(U.targets().rows).some(function (r) { return ED.wouldFill(G.rows[r]); }) ? '' : once('tags', 'Each place shows what can follow your card there.') || '' : F.aim() ? D.querySelector('.port') ? 'Together, win 4 Stars before anyone runs out of cards. Tap a card.' : 'Tap a card. The glowing Stars show the ways to win one.' : once('side', 'Side by side: never the same colour or the same number.') || once('lose', 'No card on your turn: we both lose. Full rows bring 8.') || '';
    if (n === 2) return sel ? '' : (w.length && !w[w.length - 1].gem && once('curse', name(w[w.length - 1]) + ' is awake: ' + curse(w[w.length - 1]) + ' on any row.', '.eternal.woke')) || once('sign', 'The sign under a Sleeper shows what it blocks, awake.', '.eternal:not(.woke)') || once('rows', 'Up row: each card higher. Down row: each lower.') || '';
    if (n === 3) {
      if (sel) { var ms = H.moves().filter(function (m) { return m.t === 'gem' && U.sel.every(function (id) { return m.cards.indexOf(id) >= 0; }); }); return sel === 1 && ms.length && !ms.some(function (m) { return m.cards.length === 1; }) ? once('two', 'Pick another card for a Gem, or place this one.') || '' : ''; }
      var gi = F.gemAt == null && (once('gems', 'A Gem stops a curse. Pay cards here to get one.', '.rec') || once('prism', 'A Prism can be any number. A full River gives one.', '[data-what="bonus"]')); if (gi) return gi;
      if (F.gemAt != null) return G.river.length >= 3 ? 'The River’s 5th card brings you a Prism. It fits anywhere.' : 'Gem cards lie in the River now. Any card can go there.';
      if (G.river.length >= 3 && ED.gemTargets(G).length) { var rv = once('rv', 'River: the 5th card brings a Prism. No Prism left, we lose.'); if (rv) return rv; }
      return Object.keys(U.clear.pay(G)).length && once('gem', 'Pick cards for a blue frame, or play one on a row.') || once('river', 'A stuck card can go in the River.') || '';
    }
    if (sel) return '';
    var fv = once('fav', 'A Favor lets you give Wren a card: your whole turn.', '.favor'); if (fv) return fv;
    var M = G.seats[1], few = M && M.hand.length + M.deck.length <= 3;
    if (few && G.favors && S.hand.length + S.deck.length > 5) return '';
    U.clear.line(G); if (!U.clear.idle) return '';   // something more pressing than a tip
    return once('talk', 'Nobody may say their cards. The stone shows Wren’s plan.') || once('stone', 'Put your own stone on a row to show your plan.', '.stone') || once('ways', 'Tap the Stars to see all six ways to win one.') || '';
  }

  // ------------------------------------------------------------ words on the felt, undo, the stage card over the hand
  function felt(L, pos, by) {
    var h = [], P = L.port, n = F.stage;
    if (!F.practise) {
      var un = F.undo.length && !F.card && !U.busy && !(P && (U.sel.length || U.pend)), U1 = '<button class="fbtn" data-undo="1">Undo</button>', K1 = '<button class="fbtn" data-know="1">I know this</button>';
      if (!P) h.push('<div data-help class="fgoal side" style="' + pos(L.seat.x, L.seat.y + 212, L.seat.w, 302) + '">' + (F.quiet ? '' : '') + '<p>' + GOAL + '</p>' + '<div class="frow">' + (un ? U1 : '') + (n < 4 && !F.card ? K1 : '') + '</div></div>');
      else if (un || F.aim() && !U.sel.length && !U.pend) h.push('<div class="fend" style="' + pos(L.line.x + L.line.w - 64, L.line.y + 2, 64, 44) + '">' + (un ? U1 : K1) + '</div>');   // a phone has one place for both
    } else h.push('<div class="starboard" style="' + pos(L.goal.x, L.goal.y, L.goal.w, L.goal.h) + '"><b>Practise: ' + F.practise.name + '</b></div>');
    if (F.card) {
      var c = F.card, y = L.line.y - 4, x = P ? 4 : L.board.x;
      h.push('<div class="scard" role="dialog" style="' + pos(x, y, P ? 392 : L.board.w, L.H - y - 6) + '"><h4>' + c.t + '</h4><p>' + c.p + '</p>' + (c.sum ? '<p>' + c.sum + '</p><p><b>' + c.next + '</b></p>' : '') + '<div class="sbtns">' + c.btns.map(function (b, i) { return '<button class="btn' + (i ? '' : ' pri') + '" data-card="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div></div>');
    }
    return h.join('');
  }
  var last = 0; function touch() { last = Date.now(); }
  D.addEventListener('pointerdown', touch, true);
  setInterval(function () { if (F.stage && !F.card && !F.practise && Date.now() - last > 8000 && H.myTurn() && !U.sel.length && !U.pend && !U.tip && !D.querySelector('.win-bg') && !(window.EDJ && EDJ.title)) U.hint(); }, 500);   // help only when I stop
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-know],[data-undo],[data-card]'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.dataset.know || b.dataset.card === 'know') { if (F.card || !U.busy) { F.quiet = true; enter(4, U.G); } return; }   // only the explaining stops
    if (b.dataset.undo) { if (U.busy) return; var u = F.undo.pop(); if (u) { var keep = F.undo; U.set(u.G); F.undo = keep; save(); U.render(); H.sfx('card'); } return; }
    var k = b.dataset.card; if (k === 'play') { F.card = null; F.opened = true; touch(); save(); U.render(); if (U.G.cur !== 0 && !U.G.over) U.runAI(); return; }
    if (F.practise) return k === 'next' ? practise(F.practise.i + 1) : k === 'again' ? practise(F.practise.i) : leave();
    enter(F.stage + 1, U.G);
  }, true);

  // ------------------------------------------------------------ Practise one rule: short positions, same line, same free taps
  var P = { id: 'Lp', k: 'p' };
  var PR = [
    { name: 'Neighbours', goal: 'Put a card beside the blue 7.', show: { rows: [2] }, hand: function () { return [N(5, 'blue'), N(7, 'red'), N(4, 'green')]; }, rows: function () { return [[], [], [N(7, 'blue')]]; }, done: function (G) { return G.rows[2].cards.length === 2; }, say: 'Blue 5 shares the colour, red 7 shares the number. Only green 4 fits.' },
    { name: 'Two colours', goal: 'Red 4 lies there. Which card can touch it?', show: { rows: [2] }, hand: function () { return [N(2, 'red'), N(6, 'red', 'green'), N(8, 'red')]; }, rows: function () { return [[], [], [N(4, 'red')]]; }, done: function (G) { return G.rows[2].cards.length === 2; }, say: 'Only the side that touches counts. Tap a two-colour card again to turn it.' },
    { name: 'Wake a Sleeper', goal: 'Fill the last space and wake somebody.', show: { rows: [2], wake: 1 }, hand: function () { return [N(8, 'green'), N(5, 'yellow'), N(6, 'red')]; }, rows: function () { return [[], [], [N(3, 'yellow'), N(2, 'red'), N(5, 'blue')]]; }, done: function (G) { return G.woke.length === 1; }, say: 'You get its 8 cards. Its curse is on until a Gem covers it.' },
    { name: 'Prism', goal: 'After the 7 lies a Prism. What can follow?', show: { rows: [0] }, hand: function () { return [N(8, 'red'), N(9, 'green'), N(3, 'yellow')]; }, rows: function () { return [[N(7, 'blue'), P], [], []]; }, done: function (G) { return G.rows[0].cards.length === 3; }, say: 'The Prism must be higher than 7, so it is an 8. Only a 9 is higher.' },
    { name: 'Gems', goal: 'Stop Ashwing’s curse with a Gem.', show: { rows: [0, 1, 2], wake: 1, stars: 1, gems: 1, river: 1 }, hand: function () { return [N(9, 'red'), N(6, 'blue'), N(3, 'green')]; }, f: function (G) { G.woke = [{ id: 'ash', gem: null, by: 0 }]; G.rows[0].et = ['salt', 'crown']; G.rows[0].lap = 1; G.decks.ash = []; }, done: function (G) { return !!G.woke[0].gem; }, say: 'The cards went to the River. A Gem on one of the first three wins a Star.' },
    { name: 'River', goal: 'Drop a 5th card in the River.', show: { rows: [0, 1, 2], river: 1 }, hand: function () { return [N(9, 'purple'), N(3, 'red'), N(6, 'blue')]; }, f: function (G) { G.river = [N(1, 'red'), N(2, 'blue'), N(3, 'green'), N(4, 'yellow')]; }, done: function (G) { return G.bonus.length === 2; }, say: 'You got a Prism and the River is empty. With no Prism left we lose.' },
    { name: 'Give a card', goal: 'Wren has one card left. Give Wren one.', show: null, hand: function () { return [N(9, 'purple'), N(3, 'red'), N(6, 'blue')]; }, f: function (G) { G.seats[1].hand = G.seats[1].hand.slice(0, 1); G.seats[1].deck = []; }, done: function (G) { return G.favors === 2; }, say: 'That was your whole turn and one Favor. Now Wren can go on.' }
  ];
  var stash = null;
  function practise(i) {
    var p = PR[i]; if (!p) return leave();
    if (!stash) stash = { G: U.G, stage: F.stage, card: F.card, undo: F.undo, show: U.show, allow: U.allow, line: U.line, felt: U.felt, onMove: U.onMove, onSettled: U.onSettled, onRender: U.onRender, nosave: U.nosave, noAI: U.noAI, title: window.EDJ && EDJ.title };
    if (window.EDJ && EDJ.hideTitle) EDJ.hideTitle();
    var G = ED.newGame({ players: 2, seed: 7 }); G.seats[0].hand = p.hand(); G.seats[0].deck = [N(8, 'purple'), N(3, 'purple')]; (p.rows ? p.rows() : []).forEach(function (cs, r) { G.rows[r].cards = cs.map(function (c) { return { card: c, flip: false, by: 1 }; }); }); if (p.f) p.f(G);
    F.practise = { i: i, name: p.name, goal: p.goal }; F.card = null; F.undo = []; U.nosave = true; U.noAI = true; U.show = p.show; U.allow = function () { return !F.card; }; U.line = line; U.felt = felt; U.onRender = dress; U.onMove = null;
    U.onSettled = function () { U.busy = false; var ok = p.done(U.G); F.card = ok ? { t: 'That is the rule.', p: p.say, btns: (PR[i + 1] ? [['next', 'Next: ' + PR[i + 1].name]] : []).concat([['close', 'Back']]) } : { t: 'That is allowed, but try this:', p: p.goal, btns: [['again', 'Again'], ['close', 'Back']] }; H.sfx(ok ? 'star' : 'tick'); U.render(); return true; };
    U.set(G);
  }
  function leave() {
    var s = stash; stash = null; F.practise = null; F.card = null; if (!s) return;
    F.stage = s.stage; F.card = s.card; F.undo = s.undo; ['show', 'allow', 'line', 'felt', 'onMove', 'onSettled', 'onRender', 'nosave', 'noAI'].forEach(function (k) { U[k] = s[k]; });
    U.set(s.G); if (s.title) EDJ.home(); else if (U.G.cur !== 0 && !U.G.over) U.runAI();
  }
  F.start = practise; F.list = PR.map(function (p) { return p.name; });
})();

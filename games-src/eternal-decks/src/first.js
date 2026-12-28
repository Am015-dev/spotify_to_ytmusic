// Nine Sleepers: the first game (FIRST-GAME.md: the full game for two, the whole table from the first second, explained in four stages) and "Practise one rule".
// It only sets the hooks of ui.js: U.show (practice only: what lies on the table), U.allow (not under a stage card), U.line (the one line), U.felt (words on the felt, stage card), U.onMove, U.onSettled.
(function () {
  var U = window.EDUI, H = U.h, D = document, BOT = window.EDBOT, KEY = 'ed2-first2';
  var GOAL = 'Together, win 4 Stars before anyone runs out of cards.';
  var F = U.first = { stage: 0, card: null, undo: [], back: [], begins: {}, practise: null };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del: function (k) { try { localStorage.removeItem(k); } catch (e) { } } };
  var N = function (n, c, c2) { return { id: 'L' + (N.i = (N.i || 0) + 1), k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };
  // the four stages: [name, [label, words] of the opening card (at most 25 words together)]
  var STG = [null, ['Wake a Sleeper', [['Aim', 'Together, win 4 Stars.'], ['Your turn', 'Play one card.'], ['We lose', 'if one of us cannot play.'], ['Now', 'Fill a row: 8 new cards.']]],
    ['Curses', [['New', 'A woken Sleeper’s curse stops some cards.'], ['Now', 'Fill a row to wake one more Sleeper.']]],
    ['Gems and River', [['New', 'A Gem stops a curse. On Sleeper 1-3: a Star.'], ['River', 'takes stuck cards.'], ['Now', 'Pay for a Gem, pick a Sleeper.']]],
    ['Win the Stars', [['New', 'Stones show plans. A Favor gives Wren a card.'], ['Share', 'Wren needs full rows too.'], ['Now', 'Win 4 Stars. Tap one to see how.']]]];
  var stName = function (n) { return 'Stage ' + n + ' of 4: ' + STG[n][0]; };
  var opening = function (n) { return { t: stName(n), list: STG[n][1], btns: [['play', 'Play stage ' + n], ['know', 'I know this']] }; };
  var name = function (w) { return ED.ETERNALS[w.id].name; };
  var curse = function (w) { return H.curseText(w.id).replace(/ on the rows.*/, '').toLowerCase(); };

  // ------------------------------------------------------------ the game state of the first game
  function start() { return EDFD.start((Date.now() % 100000) + 1); }   // the normal Beginner game for two, Wren opposite
  function allow() { return !F.card; }
  F.aim = function () { return F.stage === 1 && !F.quiet && !U.G.turn; };
  // after every drawing: which stage it is (style.css keeps quiet what is explained later) and, on my first turn, everything that wins a Star is lit
  function dress() {
    var bd = D.getElementById('bd'), on = F.stage && !F.practise; bd.dataset.st = on ? F.stage : 0; bd.classList.toggle('fg', !!on);
    var sb = on && bd.querySelector('.starboard'); if (sb && !sb.querySelector('.fstg')) { sb.classList.add('fbar'); sb.insertAdjacentHTML('afterbegin', '<em class="fstg">' + stName(F.stage) + '</em>'); }
    if (on && F.lit && !F.card) bd.querySelectorAll(F.lit).forEach(function (e) { e.classList.add('aim'); });
    if (on && F.aim() && !U.cap && !U.sel.length) bd.querySelectorAll('.starboard,.src,.rec .star,.plaque .star').forEach(function (e) { e.classList.add('aim'); });
  }
  function save() { if (F.stage) ls.set(KEY, JSON.stringify({ stage: F.stage, G: U.G, begin: F.begin, told: F.told, gemAt: F.gemAt, quiet: F.quiet, opened: F.opened, back: F.back, begins: F.begins })); }
  function hooks() { U.allow = allow; U.line = line; U.felt = felt; U.onMove = onMove; U.onSettled = settled; U.onRender = dress; U.show = null; U.nosave = true; }
  function off() { U.show = U.allow = U.line = U.felt = U.onMove = U.onSettled = U.onRender = null; F.stage = 0; F.card = null; F.undo = []; U.nosave = false; }
  function from(n) { var B = F.begin = F.begins[n]; F.base = B.woke.length; F.gems = B.woke.filter(function (w) { return w.gem; }).length; }   // what this stage counts from
  function enter(n, G) {
    F.stage = n; F.card = null; F.undo = []; F.told = n > 1 && F.told && F.told.favor != null ? { favor: F.told.favor } : {}; F.gemAt = null; F.begins[n] = ED.clone(G); from(n);
    F.lit = null; F.opened = !!F.quiet; if (!F.quiet) F.card = opening(n);
    hooks(); U.set(G); touch(); save(); if (!F.card && G.cur !== 0 && !G.over) U.runAI();
  }
  F.open = function () {   // from the title: a new first game, or go on where it was left
    var o = null; try { o = JSON.parse(ls.get(KEY)); } catch (e) { }
    if (o && o.G && o.G.v === 2 && o.stage && !o.G.over) {
      F.stage = o.stage; F.quiet = o.quiet; F.told = o.told || {}; F.gemAt = o.gemAt == null ? null : o.gemAt; F.back = o.back || []; F.begins = o.begins || {}; F.begins[F.stage] = o.begin || o.G; from(F.stage); F.card = null; F.undo = [];
      F.opened = o.opened !== false; if (!F.opened) F.card = opening(F.stage);
      hooks(); U.set(o.G); touch(); if (F.opened && !check() && U.G.cur !== 0) U.runAI(); return;
    }
    F.quiet = false; F.back = []; F.begins = {}; F.mend = null; enter(1, start());
  };
  F.saved = function () { try { var o = JSON.parse(ls.get(KEY)); return o && o.G && o.G.v === 2 && !o.G.over ? o.stage : 0; } catch (e) { return 0; } };
  F.close = function () { if (F.practise) leave(); if (F.stage) { save(); off(); } };

  // ------------------------------------------------------------ what happens after a move
  function onMove(A, m) {
    F.undo.push({ G: A }); if (F.stage) { var B = ED.clone(A); B.log = []; F.back.push({ G: B, m: m, st: F.stage, gemAt: F.gemAt }); if (F.back.length > EDFD.KEEP) F.back.shift(); }
    if (F.stage === 3 && m.t === 'gem' && F.gemAt == null) F.gemAt = A.turn;   // then the River gets its turn: a Prism, or five more moves
    save();
  }
  function check() {
    var G = U.G; if (G.over) return false;
    var gems = G.woke.filter(function (w) { return w.gem; }).length;
    if ((F.stage < 3 && G.woke.length > F.base) || (F.stage === 3 && gems > F.gems && G.turn - F.begin.turn >= 6 && (G.bonus.length < F.begin.bonus.length || G.turn - F.gemAt >= 5))) { finish(); return true; }
    return false;
  }
  function settled(A, m) { save(); touch(); return check(); }
  function finish() {
    var G = U.G, w = G.woke, L = w[w.length - 1], n = F.stage, on = w.filter(function (x) { return !x.gem; }).length, st = ED.nStars(G);
    var did = n === 1 ? (L.by ? 'Wren' : 'You') + ' filled the row and ' + name(L) + ' woke. Who fills it gets the 8 cards.' :
      n === 2 ? name(L) + ' woke too: ' + (on > 1 ? on + ' curses are on.' : on ? 'one curse is on.' : 'no curse is on.') :
      'A Gem stopped a curse.' + (G.bonus.length < F.begin.bonus.length ? ' The full River gave you a Prism.' : '');
    F.card = { end: 1, t: 'Stage ' + n + ' of 4 done', p: did, n: null, sum: 'Stars ' + st + ' of 4. Awake: ' + w.length + '. Your cards left: ' + U.clear.left(G.seats[0]) + '.', next: 'Next: ' + stName(n + 1), btns: [['next', 'Go on'], ['know', 'I know this']] };
    F.undo = []; U.busy = false; H.sfx('star'); U.render();
  }
  // a move of mine in words: "red 8 in the River"
  function told(G, m) {
    var c = G.seats[0].hand.filter(function (x) { return x.id === (m.card || m.cards[0]); })[0], n = H.cname(c);
    return m.t === 'field' ? n + ' on the ' + H.ruleName(G.rows[m.row]) + (m.wake ? ', waking ' + ED.ETERNALS[m.wake].name : '') : m.t === 'river' ? n + ' in the River' : m.t === 'give' ? n + ' given to Wren' :
      m.t === 'gem' ? 'the “' + H.REC_LABEL[m.rec] + '” Gem for ' + ED.ETERNALS[ED.gemAt(G, m.to).id].name : m.off ? 'the power card put away' : 'the power card used';
  }
  // after a loss: go back over my moves, the last one first, for the one that would have saved us (first-deal.js). In small steps, the window is open meanwhile
  function look(w) {
    var back = F.back, i = back.length - 1, t0 = Date.now(), top = F.saver = null, p = w.querySelector('.saver');
    var done = function () {
      w.removeAttribute('data-look'); var s = F.saver; if (!s) { p.innerHTML = '<b>' + (U.clear.helped(U.G) || 'Fill rows sooner: each one brings 8 new cards.') + '</b>'; return; }
      var b = back[s.i], ago = back.length - s.i, good = told(b.G, s.m), mine = told(b.G, b.m);
      p.innerHTML = (ago === 1 ? 'On your last turn' : ago + ' of your turns ago') + ' this could have saved us:<b class="good">' + good.replace(/^./, function (x) { return x.toUpperCase(); }) + '</b>' + (mine === good ? '' : '<span>You played ' + mine + '.</span>');
      w.querySelector('[data-f=again]').textContent = 'Try again from that turn';
    };
    (function step() {
      if (!w.isConnected) return; if (i < 0 || Date.now() - t0 > 5000) return done();
      var x = EDFD.better(back, i--); if (x && x.p > x.was && (EDFD.good(x) || !top || x.p - x.was > top.p - top.was)) F.saver = top = x; if (EDFD.good(x)) return done(); setTimeout(step, 0);
    })();
  }
  function again() {   // back to that turn, with the better move ringed; without one the stage starts again as it was
    var s = F.saver, e = s && F.back[s.i]; F.saver = null; if (!e) { F.back = []; return enter(F.stage, ED.clone(F.begin)); }
    if (!F.quiet) F.stage = e.st; from(F.stage); F.back = F.back.slice(0, s.i); F.undo = []; F.card = null; F.opened = true; F.gemAt = e.gemAt; F.mend = { turn: e.G.turn, m: s.m };
    hooks(); U.set(ED.clone(e.G)); touch(); save(); U.hint();
  }
  F.advice = function (G) { return F.mend && F.mend.turn === G.turn ? F.mend.m : EDFD.hint(G); };   // what the bulb says in the first game
  F.end = function (G) {   // ui.js endWin asks here first (through EDJ.onEnd)
    if (!F.stage) return false;
    var win = G.over === 'win', n = F.stage;
    if (win) { ls.set('ed2-learned', '1'); ls.del(KEY); }
    var w = H.win('<h3>' + (win ? (n === 4 ? 'Stage 4 of 4 done: you won' : 'You won your first game') : 'We are stuck') + '</h3><p>' + (win ? 'The 4th Star wins at once. Won like this:' : U.whyOver(G)) + '</p>' + (win ? U.wonList(G) : '<p class="saver">Looking back for the move that could have saved us…</p>') +
      (win ? '<button class="btn big" data-f="quick">Play the full game</button>' : '<button class="btn big" data-f="again">Try stage ' + n + ' again</button>') + '<button class="btn big sec" data-f="title">Title screen</button>', 'small end');
    H.sfx(win ? 'star' : 'low');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f],.x'); if (!b) return; var f = b.dataset.f || (win ? 'title' : 'again'); H.closeWin();
      if (f === 'again') again(); else { off(); if (f === 'quick') U.newGame(2); else EDJ.home(); }
    });
    if (!win) { w.setAttribute('data-look', '1'); setTimeout(function () { look(w); }, 60); } return true;
  };

  // ------------------------------------------------------------ the one line (max 12 words); each rule is told when it first matters
  function once(k, txt, lit) { if (F.told[k] != null && F.told[k] !== U.G.turn) return null; F.told[k] = U.G.turn; F.lit = lit || null; return txt; }   // stays for that turn only
  function line() {
    F.lit = null;
    if (F.practise) return U.sel.length ? '' : F.practise.goal;
    if (F.card) return ' ';
    var lv = EDFD.leave(U.G); if (lv != null && (!U.sel.length || U.sel.length === 1 && U.targets().rows[lv])) { F.lit = '[data-plaque="' + lv + '"]'; return 'Wren has fewer cards. Leave the ' + H.ruleName(U.G.rows[lv]) + '’s last space to Wren.'; }
    if (F.quiet) return '';
    var G = U.G, sel = U.sel.length, S = G.seats[0], w = G.woke, n = F.stage, near = G.rows.filter(function (r) { return !r.closed && r.et.length && ED.openSpaces(r) === 1; })[0];
    var mate = U.clear.left(G.seats[1]); if (!sel && !F.aim() && (mate <= 2 || U.clear.left(S) <= 3 || G.river.length === 4 && !G.bonus.length)) { if (mate <= 2) F.told.favor = G.turn; return ''; }
    if (!sel && !F.aim() && !ED.gemTargets(G).length && U.clear.set159(G)) return '';   // danger comes before every lesson: clear.js says it
    if (!sel && S.hand.some(function (c) { return c.k === 'ab'; })) { var ab = once('ab', 'A power card! Pick it: the place to use it glows.'); if (ab) return ab; }
    // each rule once, when it first matters; else what holds in every game (clear.js)
    if (sel === 1) { var c1 = H.hcard(U.sel[0]); if (c1 && U.clear.turns(G, c1, U.flip[c1.id]) != null) return ''; }   // a two-colour card that fits when turned
    if (n === 1) return sel ? Object.keys(U.targets().rows).some(function (r) { return ED.wouldFill(G.rows[r]); }) ? '' : once('tags', 'Each place shows what can follow your card there.') || '' : F.aim() ? D.querySelector('.port') ? 'Together, win 4 Stars before anyone runs out of cards. Tap a card.' : 'Tap a card. The glowing Stars show the ways to win one.' : once('side', 'In a row, neighbours never share a colour or a number.') || once('lose', 'No card to play on a turn: we lose. Full rows bring 8.') || '';
    if (n === 2) return sel ? '' : (w.length && !w[w.length - 1].gem && once('curse', name(w[w.length - 1]) + ' is awake: ' + curse(w[w.length - 1]) + ' on any row.', '.eternal.woke')) || once('sign', 'The sign under a Sleeper shows what it blocks, awake.', '.eternal:not(.woke)') || once('rows', 'Up row: each card higher. Down row: each lower.') || '';
    if (n === 3) {
      if (sel) { var ms = H.moves().filter(function (m) { return m.t === 'gem' && U.sel.every(function (id) { return m.cards.indexOf(id) >= 0; }); }); return sel === 1 && ms.length && !ms.some(function (m) { return m.cards.length === 1; }) ? once('two', 'Pick another card for a Gem, or place this one.') || '' : ''; }
      var gi = F.gemAt == null && (once('gems', 'Pay cards here for a Gem. Give it to a cursed Sleeper.', '.rec') || once('prism', 'A Prism can be any number. A full River gives one.', '[data-what="bonus"]')); if (gi) return gi;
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
      h.push('<div class="scard" role="dialog" style="' + pos(x, y, P ? 392 : L.board.w, L.H - y - 6) + '"><h4>' + c.t + '</h4>' + (c.list ? '<dl>' + c.list.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' : '<p>' + c.p + '</p>') + (c.sum ? '<p>' + c.sum + '</p><p><b>' + c.next + '</b></p>' : '') + '<div class="sbtns">' + c.btns.map(function (b, i) { return '<button class="btn' + (i ? '' : ' pri') + '" data-card="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div></div>');
    }
    return h.join('');
  }
  var last = 0; function touch() { last = Date.now(); }
  D.addEventListener('pointerdown', touch, true);
  setInterval(function () { if (F.stage && !F.card && !F.practise && Date.now() - last > 8000 && H.myTurn() && !U.sel.length && !U.pend && !U.tip && !D.querySelector('.win-bg') && !(window.EDJ && EDJ.title)) U.hint(); }, 500);   // help only when I stop
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-know],[data-undo],[data-card]'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.dataset.know || b.dataset.card === 'know') { if (F.card || !U.busy) { F.quiet = true; enter(4, U.G); } return; }   // only the explaining stops
    if (b.dataset.undo) { if (U.busy) return; var u = F.undo.pop(); if (u) { F.back.pop(); var keep = F.undo; U.set(u.G); F.undo = keep; save(); U.render(); H.sfx('card'); } return; }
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

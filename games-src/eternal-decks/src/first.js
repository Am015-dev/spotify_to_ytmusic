// Nine Sleepers: the staged first game (MODULES.md, one real game in four stages with free choice) and "Practise one rule".
// It only sets the hooks of ui.js: U.show (what lies on the table), U.allow (moves of this stage), U.line (the one line), U.felt (words on the felt, stage card), U.onMove, U.onSettled.
(function () {
  var U = window.EDUI, H = U.h, D = document, BOT = window.EDBOT, KEY = 'ed2-first';
  var GOAL = 'Together, win 4 stars before anyone is stuck without a move.';
  var F = U.first = { stage: 0, card: null, undo: [], practise: null };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, del: function (k) { try { localStorage.removeItem(k); } catch (e) { } } };
  var N = function (n, c, c2) { return { id: 'L' + (N.i = (N.i || 0) + 1), k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };
  var SHOW = [null, { rows: [2] }, { rows: [0, 1, 2], wake: 1 }, { rows: [0, 1, 2], wake: 1, stars: 1, gems: 1, river: 1 }, null];
  var name = function (w) { return ED.ETERNALS[w.id].name; };
  var curse = function (w) { return H.curseText(w.id).replace(/ on the rows.*/, '').toLowerCase(); };

  // ------------------------------------------------------------ the game state of the first game
  function start() {   // alone at first: my own 1-5 and the second colour's 1-5
    var G = ED.newGame({ players: 1, seed: (Date.now() % 100000) + 1 }), S = G.seats[0], all = [];
    ['red', 'green'].forEach(function (c, i) { for (var n = 1; n <= 5; n++) all.push({ id: (i ? 'x' : 's') + c.charAt(0) + n, k: 'n', n: n, c: [c] }); });
    do { for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(ED.rng(G) * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t; } } while (all[0].c[0] === all[1].c[0] && all[1].c[0] === all[2].c[0]);
    S.hand = all.slice(0, 3); S.deck = all.slice(3); G.first = 1; return G;
  }
  function allow(m) { return F.card ? false : F.stage === 1 ? m.t === 'field' && m.row === 2 : F.stage === 2 ? m.t === 'field' : F.stage === 3 ? m.t !== 'ab' : true; }
  function fits(G, c) { return (F.stage === 1 ? [2] : [0, 1, 2]).some(function (r) { return ED.fieldOk(G, c, r, false) || ED.fieldOk(G, c, r, true); }); }
  // stages 1-3: the card I just drew is never a power card (not taught yet); in 1 and 2 it fits somewhere if a card of my deck does
  function kind(A, G) {
    var S = G.seats[0], had = {}; A.seats[0].hand.forEach(function (c) { had[c.id] = 1; });
    S.hand.forEach(function (c, i) {
      if (had[c.id]) return; var good = S.hand.filter(function (x) { return fits(G, x); }).length;
      var bad = c.k === 'ab' || (F.stage < 3 && good < 2 && !fits(G, c)); if (!bad) return;
      var k = -1; S.deck.forEach(function (x, j) { if (k < 0 && x.k !== 'ab' && (F.stage === 3 || fits(G, x))) k = j; }); if (k < 0 && c.k === 'ab') S.deck.forEach(function (x, j) { if (k < 0 && x.k !== 'ab') k = j; });
      if (k >= 0) { S.hand[i] = S.deck[k]; S.deck[k] = c; }
    });
  }
  function join(G) {   // stage 4: Wren sits down with a normal two-player starting deck; from here it is the full game for two
    if (G.np > 1) return; var W = ED.newGame({ players: 2, seed: G.seed }).seats[1]; G.seats.push(W); G.np = 2; G.cur = 0; BOT.signal(G, 1);
  }
  function save() { if (F.stage) ls.set(KEY, JSON.stringify({ stage: F.stage, G: U.G, begin: F.begin, told: F.told, gemAt: F.gemAt })); }
  function hooks() { U.allow = allow; U.line = line; U.felt = felt; U.onMove = onMove; U.onSettled = settled; U.nosave = true; U.noAI = false; }
  function off() { U.show = U.allow = U.line = U.felt = U.onMove = U.onSettled = null; F.stage = 0; F.card = null; F.undo = []; U.nosave = false; }
  function enter(n, G) {
    F.stage = n; F.card = null; F.undo = []; F.told = {}; F.gemAt = null; if (n === 4) join(G); F.begin = ED.clone(G); F.base = G.woke.length; F.gems = G.woke.filter(function (w) { return w.gem; }).length;
    hooks(); U.show = SHOW[n]; U.set(G); touch(); save();
    if (n === 2 && !U.h.moves().length) finish(true);
  }
  F.open = function () {   // from the title: a new first game, or go on where it was left
    var o = null; try { o = JSON.parse(ls.get(KEY)); } catch (e) { }
    if (o && o.G && o.G.v === 2 && o.stage && !o.G.over) {
      F.stage = o.stage; F.told = o.told || {}; F.gemAt = o.gemAt == null ? null : o.gemAt; F.begin = o.begin || o.G; F.base = F.begin.woke.length; F.gems = F.begin.woke.filter(function (w) { return w.gem; }).length; F.card = null; F.undo = [];
      hooks(); U.show = SHOW[o.stage]; U.set(o.G); touch(); if (!check() && U.G.cur !== 0) U.runAI(); return;
    }
    enter(1, start());
  };
  F.saved = function () { try { var o = JSON.parse(ls.get(KEY)); return o && o.G && o.G.v === 2 && !o.G.over ? o.stage : 0; } catch (e) { return 0; } };
  F.close = function () { if (F.practise) leave(); if (F.stage) { save(); off(); } };

  // ------------------------------------------------------------ what happens after a move
  function onMove(A, m) {
    if (F.stage < 4) { kind(A, U.G); F.undo.push({ G: A }); }
    if (F.stage === 3 && m.t === 'gem' && F.gemAt == null) F.gemAt = A.turn;   // then the River gets its turn: a Prism, or five more moves
    if (F.stage === 1 && m.wake) U.show = { rows: [2], wake: 1 };   // the first Sleeper has a place to go to
    save();
  }
  function check() {
    var G = U.G; if (G.over) return false;
    var gems = G.woke.filter(function (w) { return w.gem; }).length;
    if ((F.stage === 1 && G.woke.length) || (F.stage === 2 && G.woke.length > F.base) || (F.stage === 3 && gems > F.gems && (G.bonus.length < F.begin.bonus.length || G.turn - F.gemAt >= 5))) { finish(); return true; }
    if (F.stage === 2 && !H.moves().length) { finish(true); return true; }
    return false;
  }
  function settled(A, m) { save(); touch(); return check(); }
  function finish(stuck) {
    var G = U.G, w = G.woke, L = w[w.length - 1], n = F.stage;
    F.card = n === 1 ? { t: 'You filled the row, so ' + name(L) + ' woke.', p: 'Its 8 cards are in your deck now. That is why we wake Sleepers: without cards we lose.', n: 'its curse, and two more rows. Later, a Gem on a Sleeper wins a Star.' } :
      n === 2 ? { t: stuck ? 'No card fits any row now.' : name(L) + ' woke too: ' + w.length + ' curses.', p: stuck ? 'That is what curses do.' : 'You have more cards, but more of them get stuck.', n: 'Gems stop a curse and win Stars. The River takes stuck cards.' } :
      { t: ED.nStars(G) ? ED.nStars(G) + (ED.nStars(G) > 1 ? ' Stars' : ' Star') + ' won, because a Gem covers one of the first three.' : 'The Gem stopped a curse.', p: (G.bonus.length < F.begin.bonus.length ? 'The full River gave you a Prism: it fits anywhere. ' : 'A full River gives a Prism. ') + 'With no Prism left, a full River loses the game.', n: 'Wren joins, with Favors, signal stones and power cards. ' + (4 - ED.nStars(G)) + ' more Stars win.' };
    F.undo = []; U.busy = false; H.sfx('star'); U.render();
  }
  F.end = function (G) {   // ui.js endWin asks here first (through EDJ.onEnd)
    if (!F.stage) return false;
    var win = G.over === 'win', n = F.stage;
    if (win) { ls.set('ed2-learned', '1'); ls.del(KEY); }
    var w = H.win('<h3>' + (win ? 'You won your first game' : 'We are stuck') + '</h3><p>' + (win ? 'Four Stars, won like this:' : U.whyOver(G) + ' Nothing is lost: this stage starts again as it was.') + '</p>' + (win ? U.wonList(G) : '') +
      (win ? '<button class="btn big" data-f="quick">Play the full game</button>' : '<button class="btn big" data-f="again">Try stage ' + n + ' again</button>') + '<button class="btn big sec" data-f="title">Title screen</button>', 'small end');
    H.sfx(win ? 'star' : 'low');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f],.x'); if (!b) return; var f = b.dataset.f || (win ? 'title' : 'again'); H.closeWin();
      if (f === 'again') { var B = ED.clone(F.begin); B.seed = (B.seed + 77) >>> 0; enter(n, B); } else { off(); if (f === 'quick') U.newGame(2); else EDJ.home(); }
    });
    return true;
  };

  // ------------------------------------------------------------ the one line (max 12 words); each rule is told when it first matters
  function once(k, txt) { if (F.told[k] && F.told[k] !== U.G.turn) return null; F.told[k] = U.G.turn; return txt; }   // stays for that turn only
  function line() {
    if (F.practise) return U.sel.length ? '' : F.practise.goal;
    if (F.card) return ' ';
    var G = U.G, sel = U.sel.length, S = G.seats[0], w = G.woke, n = F.stage, r2 = G.rows[2].cards.length, near = G.rows.filter(function (r) { return !r.closed && r.et.length && ED.openSpaces(r) === 1; })[0];
    if (n === 1) return sel ? 'Tap the free space that glows.' : ['Fill this row with 4 cards. Tap one below.', 'Side by side: never the same colour or the same number.', 'Two more cards and a Sleeper wakes.', 'Last space! Then you choose who wakes.'][Math.min(3, r2)];
    if (n === 2) {
      if (sel) return '';
      return (w.length && once('curse', name(w[w.length - 1]) + ' is awake: ' + curse(w[w.length - 1]) + ' on any row.')) || once('rows', 'Up row: each card higher. Down row: each lower.') || (near ? 'One more card fills the ' + H.ruleName(near) + '.' : 'Fill any row to wake one more Sleeper.');
    }
    if (n === 3) {
      if (sel) { var ms = H.moves().filter(function (m) { return m.t === 'gem' && U.sel.every(function (id) { return m.cards.indexOf(id) >= 0; }); }); return ms.some(function (m) { return m.cards.length === sel; }) ? 'A glowing recipe takes ' + (sel > 1 ? 'these cards.' : 'this card.') : ms.length ? 'Pick another card for a Gem, or place this one.' : ''; }
      if (F.gemAt != null) return G.river.length >= 3 ? 'The River’s 5th card brings you a Prism. It fits anywhere.' : 'Gem cards lie in the River now. Any card can go there.';
      if (!ED.gemTargets(G).length) return 'Fill a row first: a Gem needs an awake Sleeper.';
      if (G.river.length >= 3) return 'River: the 5th card brings a Prism. No Prism left, we lose.';
      return once('gem', 'Make a Gem: pick cards that fit a recipe, then tap it.') || once('river', 'A stuck card can go in the River.') || 'Make a Gem to stop a curse. It wins a Star.';
    }
    if (sel) return '';
    var M = G.seats[1], few = M && M.hand.length + M.deck.length <= 3;
    if (few && G.favors && S.hand.length + S.deck.length > 5) return 'Wren has few cards. Pick one of yours, then tap Wren.';
    if (S.hand.some(function (c) { return c.k === 'ab'; })) { var ab = once('ab', 'A power card! Pick it: the place to use it glows.'); if (ab) return ab; }
    return once('talk', 'Nobody may say their cards. The stone shows Wren’s plan.') || once('stone', 'Put your own stone on a row to show your plan.') || once('ways', 'Tap the Stars to see all six ways to win one.') || (near ? 'One more card fills the ' + H.ruleName(near) + '.' : '');
  }

  // ------------------------------------------------------------ words on the felt, undo, the stage card over the hand
  function felt(L, pos, by) {
    var h = [], P = L.port, n = F.stage;
    if (!F.practise) {
      if (n < 3) h.push('<div class="starboard" style="' + pos(L.goal.x, L.goal.y, L.goal.w, L.goal.h) + '"><b>First game: stage ' + n + ' of 4</b></div>');
      if (n < 4) {
        var top = P ? 46 : 56, hh = P ? Math.max(62, by - top - 8) : n === 1 ? by - top - 10 : 0;
        if (P || n === 1 && !F.card) h.push('<div data-help class="fgoal' + (hh > 120 ? ' tall' : '') + '" style="' + pos(P ? 6 : L.board.x, top, P ? 388 : L.board.w, hh) + '"><p>' + GOAL + '</p><button class="fbtn" data-know="1">I know this</button></div>');
        else if (n !== 1) h.push('<div data-help class="fgoal side" style="' + pos(L.seat.x, L.seat.y, L.seat.w, 240) + '"><p>' + GOAL + '</p><button class="fbtn" data-know="1">I know this</button></div>');
        if (F.undo.length && !F.card && !U.busy) h.push('<button class="fbtn fundo" style="' + pos(L.stones.x - (P ? 4 : 0), L.stones.y + (P ? 26 : 0), P ? 52 : 72, 44) + '" data-undo="1">Undo</button>');
      }
    } else h.push('<div class="starboard" style="' + pos(L.goal.x, L.goal.y, L.goal.w, L.goal.h) + '"><b>Practise: ' + F.practise.name + '</b></div>');
    if (F.card) {
      var c = F.card, y = P ? L.gems.y : L.line.y - 4, x = P ? 4 : L.board.x;
      h.push('<div class="scard" role="dialog" style="' + pos(x, y, P ? 392 : L.board.w, L.H - y - 6) + '"><h4>' + c.t + '</h4><p>' + c.p + '</p>' + (c.n ? '<p><b>New:</b> ' + c.n + '</p>' : '') + '<div class="sbtns">' + (c.btns || [['next', 'Go on']]).map(function (b, i) { return '<button class="btn' + (i ? '' : ' pri') + '" data-card="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div></div>');
    }
    return h.join('');
  }
  var last = 0; function touch() { last = Date.now(); }
  D.addEventListener('pointerdown', touch, true);
  setInterval(function () { if (F.stage && !F.card && !F.practise && Date.now() - last > 8000 && H.myTurn() && !U.sel.length && !U.pend && !U.tip && !D.querySelector('.win-bg') && !(window.EDJ && EDJ.title)) U.hint(); }, 500);   // help only when I stop
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-know],[data-undo],[data-card]'); if (!b) return; e.stopPropagation(); e.preventDefault();
    if (b.dataset.know) { if (!U.busy) enter(F.stage + 1, U.G); return; }
    if (b.dataset.undo) { if (U.busy) return; var u = F.undo.pop(); if (u) { var keep = F.undo; U.set(u.G); F.undo = keep; save(); U.render(); H.sfx('card'); } return; }
    var k = b.dataset.card; if (F.practise) return k === 'next' ? practise(F.practise.i + 1) : k === 'again' ? practise(F.practise.i) : leave();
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
    if (!stash) stash = { G: U.G, stage: F.stage, card: F.card, undo: F.undo, show: U.show, allow: U.allow, line: U.line, felt: U.felt, onMove: U.onMove, onSettled: U.onSettled, nosave: U.nosave, noAI: U.noAI, title: window.EDJ && EDJ.title };
    if (window.EDJ && EDJ.hideTitle) EDJ.hideTitle();
    var G = ED.newGame({ players: 2, seed: 7 }); G.seats[0].hand = p.hand(); G.seats[0].deck = [N(8, 'purple'), N(3, 'purple')]; (p.rows ? p.rows() : []).forEach(function (cs, r) { G.rows[r].cards = cs.map(function (c) { return { card: c, flip: false, by: 1 }; }); }); if (p.f) p.f(G);
    F.practise = { i: i, name: p.name, goal: p.goal }; F.card = null; F.undo = []; U.nosave = true; U.noAI = true; U.show = p.show; U.allow = function () { return !F.card; }; U.line = line; U.felt = felt; U.onMove = null;
    U.onSettled = function () { U.busy = false; var ok = p.done(U.G); F.card = ok ? { t: 'That is the rule.', p: p.say, btns: (PR[i + 1] ? [['next', 'Next: ' + PR[i + 1].name]] : []).concat([['close', 'Back']]) } : { t: 'That is allowed, but try this:', p: p.goal, btns: [['again', 'Again'], ['close', 'Back']] }; H.sfx(ok ? 'star' : 'tick'); U.render(); return true; };
    U.set(G);
  }
  function leave() {
    var s = stash; stash = null; F.practise = null; F.card = null; if (!s) return;
    F.stage = s.stage; F.card = s.card; F.undo = s.undo; ['show', 'allow', 'line', 'felt', 'onMove', 'onSettled', 'nosave', 'noAI'].forEach(function (k) { U[k] = s[k]; });
    U.set(s.G); if (s.title) EDJ.home(); else if (U.G.cur !== 0 && !U.G.over) U.runAI();
  }
  F.start = practise; F.list = PR.map(function (p) { return p.name; });
})();

// Nine Sleepers: what a stranger needs to see. Facts only, never advice (the bulb is the only advice): what can follow on a row, what the hand can pay,
// the chain (fill a row, a Sleeper wakes, a Gem, a Star) with the step we are at, the one line, and one honest sentence when it ends badly. Never changes the game.
(function () {
  var U = window.EDUI, H = U.h, E = ED.ETERNALS, COLS = ['red', 'blue', 'green', 'yellow', 'purple'], C = U.clear = {};
  var PLAIN = { up: 1, down: 1, free: 1 };
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function left(S) { return S.hand.length + S.deck.length; }
  C.left = left;
  C.LOW = 3;

  // ------------------------------------------------------------ what fits the next free space of a row, curses that are on included
  C.next = function (G, r) {
    var row = G.rows[r], nums = [], cols = []; if (row.closed || ED.openSpaces(row) <= 0) return null;
    for (var n = 1; n <= 9; n++) COLS.forEach(function (c) { if (!ED.fieldOk(G, { id: 'q', k: 'n', n: n, c: [c] }, r, false)) return; if (nums.indexOf(n) < 0) nums.push(n); if (cols.indexOf(c) < 0) cols.push(c); });
    return { nums: nums, cols: cols, open: ED.openSpaces(row), rule: H.ruleKey(row), prism: ED.fieldOk(G, { id: 'q', k: 'p' }, r, false) };
  };
  // the same after this card has been played there; null when it takes the last space
  C.after = function (G, card, r, flip) {
    if (ED.wouldFill(G.rows[r])) return null;
    var B = ED.clone(G); B.rows[r].cards.push({ card: card, flip: !!flip, by: G.cur }); return C.next(B, r);
  };
  function runs(a) {   // 4, 5, 6, 9 -> "4 to 6, 9"
    var o = []; a.forEach(function (n) { var l = o[o.length - 1]; if (l && l[1] === n - 1) l[1] = n; else o.push([n, n]); });
    return o.map(function (x) { return x[0] === x[1] ? x[0] : x[0] + (x[1] === x[0] + 1 ? ', ' : ' to ') + x[1]; }).join(', ');
  }
  function numbers(a, free) { var r = runs(a), not = 'any but ' + runs([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (n) { return a.indexOf(n) < 0; })); return free && a.length > 5 || not.length < r.length ? not : r; }   // no order in the row: what is out; else whichever is shorter
  function dots(cs) { return cs.map(function (c) { return '<i class="dot" style="background:' + H.COL[c] + '">' + H.svg(H.SUIT[c], 0, 'cs') + '</i>'; }).join(''); }
  function skulls(G) { return G.stage === 'D' || G.stage === 'F' || G.plus; }
  function dead(G, N) { return !N.prism ? 'nothing fits' : skulls(G) ? 'no number fits' : 'only a Prism fits'; }
  C.tag = function (G, card, r, flip) {   // the words beside a glowing space: what this card leaves for the next one
    var N = C.after(G, card, r, flip), nx = '<em>next: </em>'; if (!N) return null; if (!N.nums.length) return { dead: 1, html: '<span>' + nx + dead(G, N) + '</span>' };
    var no = COLS.filter(function (c) { return N.cols.indexOf(c) < 0; }), few = N.cols.length < 3, col = few ? 'only ' + dots(N.cols) : no.length ? dots(no) : '';
    var need = N.rule === 'up' || N.rule === 'down' ? N.open - N.nums.length : 0, but = N.nums.length === 9 ? '' : numbers(N.nums, N.rule === 'free'), any = /^any/.test(but);   // need: each number once at most, so the other spaces take Prisms
    if (need > 0) return { dead: 1, html: '<span>blocks the row without ' + pl(need, 'Prism') + '</span>' };   // one thing: the consequence
    var t = !but ? (!col ? 'any card' : few ? col : 'any but ' + col) : but + (!col ? '' : few ? ', ' + col : any ? ' or ' + col : ', <u>not ' + col + '</u>');
    return { html: '<span>' + nx + t + '</span>'  };
  };
  C.sign = function (G, r) {   // printed small in the next free space, whether a card is picked or not
    var row = G.rows[r], N = row.cards.length && ED.openSkull(row) < 0 ? C.next(G, r) : null; if (!N) return null;   // an open skull is covered first
    if (!N.nums.length) return { dead: 1, html: N.prism ? '<small>only</small>' + H.svg(H.svgPrism, 0, 'pz') : '<small>nothing fits</small>' };
    return N.rule === 'free' || N.nums.length === 9 ? null : { html: numbers(N.nums) };
  };
  C.fills = function (G, r) {   // what taking the last space does
    var row = G.rows[r]; if (row.et.length) return 'wakes one'; return G.stage ? 'row done' : ['frees a row', 'Favors back', 'wins a Star'][r];
  };
  C.river = function (G) {
    var n = 4 - G.river.length, lose = !G.bonus.length; if (n <= 0) return { last: 1, bad: lose, html: lose ? 'we lose' : 'gives a Prism' };
    return { bad: lose, html: '<span><em>then </em>' + n + ' more ' + (lose ? 'and we lose' : 'for a Prism') + '</span>' };
  };

  // ------------------------------------------------------------ Gems and curses
  function starOf(i) { return i <= 2 ? 'g13' : i <= 5 ? 'g46' : null; }
  function wins(G, i) { var s = typeof i === 'number' && starOf(i); return !!(s && ED.starSet(G)[s] && !G.stars[s]); }
  C.targets = function (G) { return ED.gemTargets(G); };
  C.pay = function (G) {   // recipes my hand can pay right now
    var o = {}, S = G.seats[U.me], h = S.hand; if (!ED.gemTargets(G).length || G.mode === 'practice') return o;
    (function go(i, cs) { if (cs.length) G.recipes.forEach(function (r) { if (!G.used[r] && !o[r] && ED.recipeFor(G, r, cs)) o[r] = 1; }); if (cs.length < 3) for (var j = i; j < h.length; j++) go(j + 1, cs.concat([h[j]])); })(0, []);
    return o;
  };
  C.blocked = function (G, c) {   // which awake Sleeper keeps this card off the rows
    if (c.k === 'ab' || c.k === 'dk' || c.k === 'w') return null; var r = [0, 1, 2].filter(function (x) { return !G.rows[x].closed; })[0]; if (r == null) return null;
    var w = ED.fieldWhy(G, c, r, false); return w && w.code === 'curse' ? w : null;
  };

  // ------------------------------------------------------------ the chain, always between board and hand
  C.step = function (G) {   // always the step the line speaks of
    if (U.at) return U.at; if (U.pend && U.pend.k === 'wake') return 2; if (U.pend && U.pend.k === 'gemTo' || U.sel.length > 1) return 3;
    return U.sel.length && C.picked ? C.picked : say(G)[0];
  };
  C.chain = function (G, st) {
    var prac = G.mode === 'practice', at = C.step(G), T = ED.gemTargets(G), star = !!ED.starSet(G).g13 && !(at === 3 && T.length && !T.some(function (i) { return wins(G, i); })), s13 = !G.stars.g13, s46 = !G.stars.g46, P = ['Fill a row', 'Sleeper wakes: 8 cards'].concat(prac ? [] : [!star ? 'Gem on it' : s13 ? 'Gem on 1 to 3' : s46 ? 'Gem on 4 to 6' : 'all 9 awake', star ? H.starIcon(1, 'mini') + 'Star' : 'curse stops']);   // the numbers are those printed on the waking line
    return '<div class="chain" style="' + st + '" data-what="stars">' + P.map(function (t, i) { return (i ? H.svg('<path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3"/>', 0, 'arr') : '') + '<span' + (at === i + 1 ? ' class="on"' : '') + '>' + t + '</span>'; }).join('') + '</div>';
  };

  C.stops = function (id) { var cu = E[id].curse; return cu.n ? 'no ' + cu.n.join(', ') : cu.prism ? 'no Prism' : cu.c ? 'no ' + cu.c[0] : ''; };   // the curse in two words

  // ------------------------------------------------------------ the one line, at most 12 words: the next useful thing for this position
  function near(G) { return G.rows.filter(function (r) { return !r.closed && r.et.length && ED.wouldFill(r); })[0]; }
  function mineFills(G) {   // a row that one of my cards can fill and that wakes a Sleeper
    return G.rows.filter(function (row, r) { return !row.closed && row.et.length && ED.wouldFill(row) && G.seats[U.me].hand.some(function (c) { return ED.fieldOk(G, c, r, false) || ED.fieldOk(G, c, r, true); }); })[0];
  }
  C.line = function (G) { var a = say(G); C.give = a[2] == null ? null : a[2]; return a[1]; };   // give: the teammate the button beside the line is for
  function say(G) {   // [step of the chain, the words]
    var S = G.seats[U.me], n = left(S), my = mineFills(G), we = G.np > 2 ? 'we all lose' : 'we both lose', T = ED.gemTargets(G), best = T.filter(function (i) { return wins(G, i); })[0], t = best != null ? best : T[0], te = t != null ? E[ED.gemAt(G, t).id] : null, nm = te ? te.name : '', cu = te && (te.curse.n || te.curse.c || te.curse.prism);   // some later Sleepers have no curse to stop
    var few = G.seats.map(function (x, s) { return s; }).filter(function (s) { return s !== U.me && left(G.seats[s]) <= 2; })[0], star = !G.stage && !G.plus && !G.mode;
    if (G.river.length >= 4 && !G.bonus.length) return [1, 'Stay out of the River: no Prism left, its 5th card loses.'];
    if (n <= C.LOW) return [1, 'You have only ' + pl(n, 'card') + '. ' + (my ? (n === 1 ? 'It' : 'One') + ' fills a row: 8 new cards.' : 'Fill rows: at 0 ' + we + '.')];
    if (few != null) {   // the answer is a button beside this line (ui.js near)
      var can = H.moves().some(function (m) { return m.t === 'give' && m.to === few; });
      return [0, H.NAMES[few] + (left(G.seats[few]) ? ' has only ' + pl(left(G.seats[few]), 'card') + ' left. ' : ' has no card left. ') + (!can ? 'No Favor is left to give.' : left(G.seats[few]) ? 'You can give one.' : 'Give one, or ' + we + '.'), can ? few : null];
    }
    if (Object.keys(C.pay(G)).length) return [3, !cu ? 'You can pay a Gem' + (best != null ? ' (wins a Star)' : '') + ', or play a card.' : best != null ? 'You can pay a Gem (wins a Star), or play a card.' : 'You can pay a Gem (stops ' + nm + '), or play a card.'];
    if (my) return [1, 'Tap a card. One of yours fills a row: 8 new cards.'];
    if (star && ED.nStars(G) === 3) return [4, 'One more Star wins! Tap the Stars to see what is open.'];
    if (star && best != null) return [3, 'Tap a card. Later a Gem on ' + nm + ' wins a Star.'];
    if (G.stage === 'E' && S.tasks.length) { var tk = S.tasks.filter(function (x) { return x.t !== 'start'; })[0] || S.tasks[0]; if (!G.plus) return [1, 'Tap a card. Your task: ' + U.stage.taskText(tk).replace(/^./, function (x) { return x.toLowerCase(); })]; }
    if (G.stage) return [1, { B: 'Tap a card. The top row holds the Keys.', C: 'Tap a card. Copy one of the two colour shapes on the rows.', D: 'Tap a card. Numbers on skulls hurt the Doorkeeper.', E: 'Tap a card. Work on your tasks.', F: 'Tap a card. Each Key needs another way.' }[G.stage]];
    if (star && G.stars.g13 && G.woke.length === 3) return [1, 'Tap a card. Next Star: a Gem on the 4th Sleeper.'];
    return [1, 'Tap a card. A full row wakes a Sleeper: 8 new cards.'];
  }
  C.pick = function (G, c, T, flip) {   // one card is picked and a row takes it
    var rs = Object.keys(T.rows).map(Number), full = rs.filter(function (r) { return ED.wouldFill(G.rows[r]); })[0], two = c.k === 'n' && c.c.length > 1;
    C.picked = 1; if (full != null) return G.rows[full].et.length ? 'Place it. The last space wakes a Sleeper: 8 new cards.' : 'This fills the ' + H.ruleName(G.rows[full]) + ' for the last time.';
    if (c.k === 'p' && rs.length) return 'Place it. A Prism fits on any row, after any card.';
    var rec = Object.keys(T.recs)[0]; if (rec) { C.picked = 3; return 'It can also pay the “' + H.REC_LABEL[rec] + '” Gem.'; }
    if (two) return 'Tap it again to turn it: only the touching colour counts.';
    return rs.length ? 'Place it: each space says what can follow there.' : null;   // never one row by name: that would be advice
  };
  C.did = function (G, r) {   // after a card landed on row r of G: what that changed
    var row = G.rows[r], N = C.next(G, r), nm = 'the ' + H.ruleName(row); if (!N) return nm + ' is full.';
    return !N.nums.length ? 'now ' + dead(G, N) + ' the ' + H.ruleName(row) + '.' : nm + ' needs ' + N.open + ' more' + (N.rule !== 'free' && N.nums.length < 9 && PLAIN[N.rule] ? ', next ' + runs(N.nums) + '.' : '.');
  };
  C.dropped = function (n, bonus) { return n >= 5 ? 'it is full.' : (5 - n) + ' more ' + (bonus ? (n === 4 ? 'brings' : 'bring') + ' a Prism.' : 'and we lose.'); };

  // ------------------------------------------------------------ when it ends badly: one thing on this very table that would have helped
  C.helped = function (G) {
    if (G.over !== 'lose' || G.mode) return ''; var me = left(G.seats[0]), nr = near(G), dr = [0, 1, 2].filter(function (r) { var N = G.rows[r].cards.length && C.next(G, r); return N && !N.nums.length; })[0];
    if (/River|Light/.test(G.why)) return 'Cards that pay a Gem fill the River too: Prisms run out faster than they seem.';
    if (!/no card/.test(G.why)) return '';
    if (G.cur !== 0 && G.favors && me > 2) return pl(G.favors, 'Favor') + ' and ' + pl(me, 'card') + ' of yours were left: a card given earlier would have helped.';
    if (nr) return 'The ' + H.ruleName(nr) + ' missed one card. Filling it brings 8 new cards.';
    if (dr != null) return 'The ' + H.ruleName(G.rows[dr]) + ' was stuck: only a Prism fits there. Leave room for the next number.';
    return G.woke.length < 3 ? 'Only ' + pl(G.woke.length, 'Sleeper') + ' woke. Each full row brings 8 new cards.' : 'Cards in the River bring no new ones. Full rows do.';
  };
})();

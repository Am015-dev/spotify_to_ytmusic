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
  C.runs = runs; C.numbers = numbers; C.wins = function (G, i) { return wins(G, i); };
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

  // ------------------------------------------------------------ the open Star with the fewest steps left: {k, n: steps, chip: in the chain, say: after "Next Star: "}
  C.third = function (G) { return G.rows[2].stack || ED.ruleOf(G.rows[2]) !== 'free' ? 'bottom row' : 'Any row'; };   // the name printed on the table
  C.star = function (G, k) { return (ED.starSet(G)[k] || ED.STARS[k]).replace(/Bottom row/, function () { return C.third(G).replace(/^b/, 'B'); }); };
  C.crowns = function (G) { return !G.river.concat(G.discard).some(function (c) { return c.ab === 'crown'; }); };   // all three can still come to the stand
  C.set159 = function (G) {   // my hand holds a 1, a 5 and a 9, and the Star for them is open
    var h = G.seats[U.me].hand, X = ED.starSet(G); if (!X.r159 || G.stars.r159 || G.used.r159 || G.recipes.indexOf('r159') < 0) return false;
    for (var i = 0; i < h.length; i++) for (var j = i + 1; j < h.length; j++) for (var k = j + 1; k < h.length; k++) if (ED.recipeFor(G, 'r159', [h[i], h[j], h[k]])) return true;
    return false;
  };
  C.road = function (G) {
    var X = ED.starSet(G), T = ED.gemTargets(G), w = G.woke.length, L = [], crowns = G.crown.length, mine = G.seats[U.me].hand.filter(function (c) { return c.ab === 'crown'; }).length;
    var add = function (k, n, chip, say) { if (X[k] && !G.stars[k]) L.push({ k: k, n: n, chip: chip, say: say }); }, has = [1, 5, 9].filter(function (n) { return G.seats[U.me].hand.some(function (c) { return c.k === 'n' && c.n === n; }); }).length;
    add('g13', w ? 1 : 2, 'Gem on 1 to 3', 'a Gem on one of the first three.');
    add('g46', T.some(function (i) { return i > 2 && i < 6; }) ? 1 : Math.max(1, 4 - w) + 1, 'Gem on 4 to 6', w < 3 ? 'wake ' + (4 - w) + ' more, then a Gem on the 4th.' : w === 3 ? 'a Gem on the 4th Sleeper.' : 'a Gem on Sleeper 4, 5 or 6.');
    var lap = 4 - G.rows[2].lap; add('lap4', lap - (ED.openSpaces(G.rows[2]) === 1 ? 0.5 : 0), C.third(G) + ' ' + G.rows[2].lap + ' of 4', 'fill the ' + C.third(G) + (lap === 1 ? ' once more.' : ' ' + lap + ' more times.'));
    if (C.crowns(G)) add('crown3', 3 - crowns + (mine < 3 - crowns ? 1 : 0), 'Crowns ' + crowns + ' of 3', pl(3 - crowns, 'more crown') + ' on the stand.');
    if (C.set159(G)) add('r159', T.length ? 1 : 2, 'Gem of 1, 5, 9', 'the 1·5·9 Gem.'); else add('r159', 4.5 - has, 'Gem of 1, 5, 9', 'a Gem of 1, 5 and 9.');
    add('e9', 9 - w, 'all 9 awake', 'wake ' + (9 - w) + ' more: all nine awake.');
    return L.sort(function (a, b) { return a.n - b.n; })[0] || null;
  };

  // ------------------------------------------------------------ the chain, always between board and hand
  C.step = function (G) {   // always the step the line speaks of
    if (U.at) return U.at; if (U.pend && U.pend.k === 'wake') return 2; if (U.pend && U.pend.k === 'gemTo' || U.sel.length > 1) return 3;
    return U.sel.length && C.picked ? C.picked : say(G)[0];
  };
  C.chain = function (G, st) {
    var prac = G.mode === 'practice', at = C.step(G), T = ED.gemTargets(G), star = !!ED.starSet(G).g13 && !(at === 3 && T.length && !T.some(function (i) { return wins(G, i); })), rd = star && C.road(G), now = at === 3 && T.filter(function (i) { return wins(G, i); })[0], P = ['Fill a row', 'Sleeper wakes: 8 cards'].concat(prac ? [] : [!star ? 'Gem on it' : now != null && now !== false ? now <= 2 ? 'Gem on 1 to 3' : 'Gem on 4 to 6' : rd ? rd.chip : 'all 9 awake', star ? H.starIcon(1, 'mini') + 'Star' : 'curse stops']);   // the numbers are those printed on the waking line
    return '<div class="chain" style="' + st + '" data-what="stars">' + P.map(function (t, i) { return (i ? H.svg('<path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3"/>', 0, 'arr') : '') + '<span' + (at === i + 1 ? ' class="on"' : '') + '>' + t + '</span>'; }).join('') + '</div>';
  };

  C.stops = function (id) { var cu = E[id].curse; return cu.n ? 'no ' + cu.n.join(', ') : cu.prism ? 'no Prism' : cu.c ? 'no ' + cu.c[0] : ''; };   // the curse in two words

  // ------------------------------------------------------------ the one line, at most 12 words: the next useful thing for this position
  function near(G) { return G.rows.filter(function (r) { return !r.closed && r.et.length && ED.wouldFill(r); })[0]; }
  function mineFills(G) {   // a row that one of my cards can fill and that wakes a Sleeper
    return G.rows.filter(function (row, r) { return !row.closed && row.et.length && ED.wouldFill(row) && G.seats[U.me].hand.some(function (c) { return ED.fieldOk(G, c, r, false) || ED.fieldOk(G, c, r, true); }); })[0];
  }
  C.winNow = function (G) { return H.moves().some(function (m) { var B = ED.clone(G); return ED.play(B, m) && B.over === 'win'; }); };
  C.need = function (G, s) {   // a teammate is short of cards
    var n = left(G.seats[s]), can = H.moves().some(function (m) { return m.t === 'give' && m.to === s; });
    if (!n && C.winNow(G)) return H.NAMES[s] + ' has no card left, but a move of yours wins now!';
    return H.NAMES[s] + (n ? ' has only ' + pl(n, 'card') + ' left. ' : ' has no card left. ') + (!can ? 'No Favor is left to give.' : n > 1 ? 'Full rows and Favors bring more.' : n ? 'A Favor lets you give one.' : 'Give one, or we ' + (G.np > 2 ? 'all' : 'both') + ' lose.');
  };
  C.dry = function (G) { for (var s = 0; s < G.np; s++) if (s !== U.me && !G.solo && !left(G.seats[s]) && H.moves().some(function (m) { return m.t === 'give' && m.to === s; })) return C.winNow(G) ? null : s; return null; };   // the teammate who has none and whom I can still help
  C.line = function (G) { C.idle = false; var a = say(G); C.give = a[2] == null ? null : a[2]; return a[1]; };   // give: the teammate the button beside the line is for
  function say(G) {   // [step of the chain, the words]
    var S = G.seats[U.me], n = left(S), my = mineFills(G), we = G.np > 2 ? 'we all lose' : 'we both lose', T = ED.gemTargets(G), best = T.filter(function (i) { return wins(G, i); })[0], t = best != null ? best : T[0], te = t != null ? E[ED.gemAt(G, t).id] : null, nm = te ? te.name : '', cu = te && (te.curse.n || te.curse.c || te.curse.prism);   // some later Sleepers have no curse to stop
    var few = G.seats.map(function (x, s) { return s; }).filter(function (s) { return s !== U.me && left(G.seats[s]) <= 2; })[0], star = !G.stage && !G.plus && !G.mode;
    if (G.river.length >= 4 && !G.bonus.length) return [1, 'Stay out of the River: no Prism left, its 5th card loses.'];
    if (n <= C.LOW) return [1, 'You have only ' + pl(n, 'card') + '. ' + (my ? 'You can fill a row now.' : S.hand.some(function (c) { return c.k === 'ab' || [0, 1, 2].some(function (r) { return ED.fieldOk(G, c, r, false) || ED.fieldOk(G, c, r, true); }); }) || G.river.length >= 4 || G.solo ? 'Fill rows: at 0 ' + we + '.' : 'None fits a row: only ' + (G.np > 2 ? 'a teammate' : H.NAMES[1]) + ' can help now.')];
    if (few != null) {   // the answer is a button beside this line (ui.js near)
      var can = H.moves().some(function (m) { return m.t === 'give' && m.to === few; });
      return [0, C.need(G, few), can && left(G.seats[few]) < 2 ? few : null];   // at 2 the best players hardly ever give, so no button yet
    }
    if (!T.length && C.set159(G)) return [1, '1, 5 and 9 win a Star: wake a Sleeper first.'];
    if (Object.keys(C.pay(G)).length) return [3, !cu ? 'You can pay a Gem' + (best != null ? ' (wins a Star)' : '') + ', or play a card.' : best != null ? 'You can pay a Gem (wins a Star), or play a card.' : 'You can pay a Gem (stops ' + nm + '), or play a card.'];
    if (my) return [1, 'Tap a card. One of yours fills a row: 8 new cards.'];
    if (star && ED.nStars(G) === 3) { var r1 = C.road(G); return [4, 'One more Star wins' + (r1 ? ': ' + r1.say : '!')]; }
    if (star && best != null) return [3, 'Tap a card. Later a Gem on ' + nm + ' wins a Star.'];
    if (G.stage === 'E' && S.tasks.length) { var tk = S.tasks.filter(function (x) { return x.t !== 'start'; })[0] || S.tasks[0]; if (!G.plus) return [1, 'Tap a card. Your task: ' + U.stage.taskText(tk).replace(/^./, function (x) { return x.toLowerCase(); })]; }
    if (G.stage) return [1, { B: 'Tap a card. The top row holds the Keys.', C: 'Tap a card. Copy one of the two colour shapes on the rows.', D: 'Tap a card. Numbers on skulls hurt the Doorkeeper.', E: 'Tap a card. Work on your tasks.', F: 'Tap a card. Each Key needs another way.' }[G.stage]];
    C.idle = true; var rd = star && G.turn >= 4 * G.np && G.woke.length ? C.road(G) : null; if (rd) return [1, 'Tap a card. Next Star: ' + rd.say];
    return [1, 'Tap a card. A full row wakes a Sleeper: 8 new cards.'];
  }
  C.pick = function (G, c, T, flip) {   // one card is picked and a row takes it
    var rs = Object.keys(T.rows).map(Number), full = rs.filter(function (r) { return ED.wouldFill(G.rows[r]); })[0], two = c.k === 'n' && c.c.length > 1;
    C.picked = 1; if (full != null) return G.rows[full].et.length ? 'Place it. The last space wakes a Sleeper: 8 new cards.' : 'This fills the ' + H.ruleName(G.rows[full]) + ' for the last time.';
    var tw = C.turns(G, c, flip); if (tw != null) return 'Tap it again to turn it: then it fits the ' + H.ruleName(G.rows[tw]) + '.';
    if (c.k === 'p' && rs.length) return 'Place it. A Prism fits on any row, after any card.';
    var rec = Object.keys(T.recs)[0]; if (rec) { C.picked = 3; return 'Place it, or pay the “' + H.REC_LABEL[rec] + '” Gem with it.'; }
    if (two) return 'Tap it again to turn it: only the touching colour counts.';
    return rs.length ? 'Place it: each space says what can follow there.' : null;   // never one row by name: that would be advice
  };
  C.turns = function (G, c, flip) {   // a row that takes a two-colour card only when it is turned
    if (c.k !== 'n' || c.c.length < 2) return null; var r = [0, 1, 2].filter(function (q) { return !G.rows[q].closed && !ED.fieldOk(G, c, q, !!flip) && ED.fieldOk(G, c, q, !flip); })[0]; return r == null ? null : r;
  };
  C.did = function (G, r) {   // after a card landed on row r of G: what that changed
    var row = G.rows[r], N = C.next(G, r), nm = 'the ' + H.ruleName(row); if (!N) return nm + ' is full.';
    return !N.nums.length ? 'now ' + dead(G, N) + ' the ' + H.ruleName(row) + '.' : nm + ' needs ' + N.open + ' more' + (row.lap && row.cards.length === 1 && row.et.length ? ': it is one space longer than before.' : N.rule !== 'free' && N.nums.length < 9 && PLAIN[N.rule] ? ', next ' + runs(N.nums) + '.' : '.');
  };
  C.dropped = function (n, bonus) { return n >= 5 ? bonus ? 'it is full.' : 'it is full and no Prism is left.' : (5 - n) + ' more ' + (bonus ? (n === 4 ? 'brings' : 'bring') + ' a Prism.' : 'and we lose.'); };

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

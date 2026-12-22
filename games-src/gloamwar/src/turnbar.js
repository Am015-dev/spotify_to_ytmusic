/* Turn bar and action list (owner 19 Dec: "it's not a game: select a dice, there is no strategy").
   The map stays the screen. Beside it (PC) or along its bottom edge (phone) ONE list of every meaningful action this turn, each with
   its consequence (attack odds, Watch risk, what a levy does), and the rival's last moves. Tap a row = do exactly that action.
   The dice still work the board way: lift a die and its targets glow; the list then shows only that die's uses.
   The one sentence on the mat becomes the turn banner: 'Your turn: 2 of 4 dice left. Choose an action'. Loaded after tab2.js. */
var TW = { rows: [] };
TW.me = function () { return T2.me(); };
TW.left = function (s) { return G.dice[s].filter(function (f, k) { return !G.used[s][k]; }).length; };
TW.mine = function () { return !!(G && !G.win && G.phase === 'act' && !G.pend && !SIMPLE.pending && T2.myTurn()); };
TW.odds = function (r) { return r >= 1.5 ? 'likely win' : r >= 1.05 ? 'even fight' : r >= 0.7 ? 'long shot' : 'hopeless'; };
TW.key = function (m, o) {   // one row per distinct action: per nation for a levy, per card, per attack target
  if (m.a === 'dip') return 'dip' + m.n; if (m.a === 'card') return 'card' + m.c;
  if (o.atk) return 'atk' + o.atk.to; if (m.a === 'lmove' || m.a === 'amove') return 'march'; return m.a;
};
TW.opts = function () {
  var s = TW.me(), allow = SIMPLE.cats(), best = {}, per = {};
  var ms = validMoves(G).filter(function (m) { return m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m) && (T2.sel < 0 || m.i === T2.sel); });
  AI._memo = {};
  ms.forEach(function (m) {
    var c = sCat(m); if (!allow[c]) return; var o = { m: m, c: c }, v;
    if (m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie') { o.atk = sAtk(s, m); if (!o.atk) return; }
    try { v = scoreTop(G, s, m, 'hard'); } catch (e) { v = -9; } if (m.as) v -= 0.01; o.v = v;
    var k = TW.key(m, o); if (!best[k] || v > best[k].v) best[k] = o;
  });
  var ord = SIMPLE.CAT_ORD, list = Object.keys(best).map(function (k) { return best[k]; }).filter(function (o) { return o.v > -3; });
  list.sort(function (a, b) { return b.v - a.v; });   // the strongest levy and card of each kind survive the cut; the shown order is neutral (below)
  if (T2.sel < 0) list = list.filter(function (o) { var k = o.m.a === 'dip' ? 'dip' : o.c === 'card' ? 'card' : ''; if (!k || !per[k]) { per[k] = 1; return true; } return false; }).slice(0, 7);   // one levy, one card: room for every kind
  list.sort(function (a, b) { return (ord.indexOf(a.c) - ord.indexOf(b.c)) || (a.m.i - b.m.i); });
  list.forEach(function (o) {
    if ((o.m.a === 'amove' || o.m.a === 'lmove') && !o.mv) o.mv = sMarch(s, o.m);
    var L = SIMPLE.label(o); o.t = L[0]; o.s = TW.say(o, L[1]); o.rid = L[2];
    if (o.atk) { var b = battleOdds(G, s, o.m.from || o.atk.from, o.atk.to); o.s = 'your ' + o.atk.ua + ' vs ' + o.atk.ud + ': ' + TW.odds(b ? b.r : o.atk.ua / Math.max(1, o.atk.ud)); }
    if (o.mv) o.rid = o.mv.to;
    o.f = G.dice[s][o.m.i];
  });
  return list;
};
TW.say = function (o, d) {   // the consequence in at most 8 words (UI-BAR 5)
  var m = o.m, F = G.F;
  switch (m.a) {
    case 'cmove': return F.road >= 0 ? 'one step up; the Watch rolls' : '+1 step; Watch finds it ' + Math.round(riskOfMove(G) * 100) + '%';
    case 'chide': return 'hidden again, safe to walk';
    case 'amove': case 'lmove': return o.mv ? 'from ' + rn(o.mv.from) + ' to ' + rn(o.mv.to) : 'move up to two armies';
    case 'dip': return G.pol[m.n].s <= 1 ? 'it goes to war' : 'one step nearer war';
    case 'recruit': return 'new troops in your cities';
    case 'draw': return 'one more card in hand';
    case 'minion': case 'hero': return '+1 action die from now on';
    case 'csep': return 'wakes a nation, leaves the relic';
    case 'charmove': return 'heroes lead your armies';
    case 'card': return String(CARD[m.c].text || '').split('. ')[0].split(/\s+/).slice(0, 7).join(' ').replace(/[,;:.]$/, '');
  }
  return String(d || '').split(/\s+/).slice(0, 8).join(' ').replace(/[,;:]$/, '');
};
TW.log = function () {   // the rival's last 3 moves in the player's words
  var rv = other(TW.me()), out = [];
  for (var i = G.log.length - 1; i >= 0 && out.length < 3; i--) { var e = G.log[i]; if (e.s !== rv) continue; var t = ''; try { t = T2.sum1(e); } catch (x) { } if (t && out.indexOf(t) < 0) out.push(t); }
  return out;
};
TW.go = function (k) {
  var o = TW.rows[k]; if (!o || !TW.mine()) return;
  var c0 = SIMPLE.choose; SIMPLE.choose = function (x) { SIMPLE.choose = c0; x.atk = o.atk; x.mv = o.mv; x.c = o.c; c0(x); };
  try { T2.play(o.m, o.atk ? { from: o.m.from, to: o.atk.to } : o.mv ? { from: o.mv.from, to: o.mv.to } : null); } finally { SIMPLE.choose = c0; }
};
TW.paint = function () { };   // painted by the sheet (phone.js)
// the one sentence on the mat is the turn banner while it is your move and nothing is lifted
(function () {
  if (!window.T2) return;
  var cap = T2.caption; T2.caption = function () {
    var s = cap.apply(this, arguments);
    try { if (TW.mine() && T2.sel < 0 && !T2.from && !T2.lamp) { var me = TW.me(); return 'Your turn: ' + TW.left(me) + ' of ' + G.dice[me].length + ' dice left'; } } catch (e) { }
    return s;
  };
  var paint = T2.paint; T2.paint = function () { paint.apply(this, arguments); try { TW.paint(); } catch (e) { } };
})();

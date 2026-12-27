/* Scoring you can see (W416): exact point previews before you commit, a why-pop after, market badges with the best gain, and
   one line after each of your turns rating the move against the best one. Points here = animal cards + largest habitats (the
   majority bonuses are settled at the end and shown in the score strip). Used by ui.js (drawMap, renderDock, act). */
var PV = { memo: null };
// ---- plain-language "why" for every point (card set A counts what the card counts; variant cards name their card)
function pvSetA(a) { return cset(a) === 'a'; }
function pvSeat(env) { for (var i = 0; i < G.seats.length; i++) if (G.seats[i].env === env) return i; return meSeat(); }
function csetE(env, a) { var c = WM.cardsOf(G, pvSeat(env), meSeat()); return c && c[a] || 'a'; }   // the card that counts for the owner of this valley
function pvGroups(env, a) {   // connected groups of animal a: [[cells]]
  var seen = {}, out = [];
  Object.keys(env).forEach(function (c) { if (seen[c] || env[c].tok !== a) return; var g = [], st = [c]; seen[c] = 1;
    while (st.length) { var x = st.pop(); g.push(x); WM.nb(x).forEach(function (n) { if (!seen[n] && env[n] && env[n].tok === a) { seen[n] = 1; st.push(n); } }); }
    out.push(g); });
  return out;
}
var PV_TABLE = { bear: 'pairs 1, 2, 3, 4 = 4, 11, 19, 27', elk: 'lines of 1, 2, 3, 4 = 2, 5, 9, 13', salmon: 'runs of 1-7 = 2, 5, 8, 12, 16, 20, 25', hawk: 'lone hawks 1-8 = 2, 5, 8, 11, 14, 18, 22, 26', fox: '1 point per different animal next to each fox' };
function pvPl(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
function pvDesc(env, a) {   // {n, text}: what the card counts right now
  if (!pvSetA(a)) { var m0 = Object.keys(env).filter(function (c) { return env[c].tok === a; }).length; return { n: m0, text: m0 ? m0 + ' on the map' : 'none on the map' }; }
  if (a === 'bear') { var n = pvGroups(env, 'bear').filter(function (g) { return g.length === 2; }).length; return { n: n, text: n ? pvPl(n, 'pair', 'pairs') : 'no pairs yet' }; }
  if (a === 'elk') { var i = {}; WM.scoreAnimal(env, 'elk', i, 'a'); var L = (i.lines || []).sort(function (x, y) { return y - x; }); return { n: L[0] || 0, text: L.length ? (L.length === 1 ? 'a line of ' + L[0] : 'lines of ' + L.join(', ')) : 'no elk yet' }; }
  if (a === 'salmon') { var R = pvGroups(env, 'salmon').filter(function (g) { return g.every(function (x) { return WM.nb(x).filter(function (y) { return env[y] && env[y].tok === 'salmon'; }).length <= 2; }); }).map(function (g) { return g.length; }).sort(function (x, y) { return y - x; }); return { n: R[0] || 0, text: R.length ? (R.length === 1 ? 'a run of ' + R[0] : 'runs of ' + R.join(', ')) : 'no runs yet' }; }
  if (a === 'hawk') { var h = {}; WM.scoreAnimal(env, 'hawk', h, 'a'); var m = (h.lit || []).length; return { n: m, text: m ? pvPl(m, 'lone hawk', 'lone hawks') : 'no lone hawks yet' }; }
  var F = Object.keys(env).filter(function (c) { return env[c].tok === 'fox'; }).map(function (c) { var k = {}; WM.nb(c).forEach(function (y) { if (env[y] && env[y].tok) k[env[y].tok] = 1; }); return Object.keys(k).length; });
  return { n: F.reduce(function (x, y) { return x + y; }, 0), text: F.length ? (F.length === 1 ? 'a fox next to ' + pvPl(F[0], 'kind', 'kinds') : F.length + ' foxes next to ' + F.join(' + ') + ' kinds') : 'no foxes yet' };
}
function pvScore(env, acorns) { WM.use(G); var i = pvSeat(env), s = WM.score(env, acorns || 0, WM.cardsOf(G, i, meSeat()) || WM.sameCards('a'), G.seats[i].way); s.why = {}; WM.ANI.forEach(function (a) { s.why[a] = pvDesc(env, a); }); return s; }
var PV_X = {   // why a move scores on cards B, C and D
  bear: { b: 'makes a group of 3 bears', c: 'a better bear group', d: 'a bigger bear group' }, elk: { b: 'a better elk shape', c: 'a bigger elk group', d: 'more elk around a space' },
  salmon: { b: 'a longer salmon run', c: 'a longer salmon run', d: 'more animals at a salmon run' }, hawk: { b: 'one more lone hawk in sight', c: 'a new line between hawks', d: 'a better pair of hawks' },
  fox: { b: 'a fox next to a new pair', c: 'a fox next to more of a kind', d: 'a better pair of foxes' }
};
var PV_ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth'];
function pvAniWhy(a, w0, w1, p0, p1) {   // "makes a second Bear pair (4 -> 11)"
  var arrow = ' (' + p0 + ' → ' + p1 + ')', N = WM.ANI_NAME[a];
  if (!pvSetA(a)) { var cs = cset(a); return (p1 < p0 ? N + ' card loses points' : cs === 'f' || cs === 'i' ? 'a bigger ' + N + ' group' : PV_X[a][cs] || 'more on the ' + N + ' card') + arrow; }
  if (a === 'bear') return (w1.n > w0.n ? 'makes a ' + (PV_ORD[w1.n] || w1.n + 'th') + ' Bear pair' : 'breaks a Bear pair (a third bear spoils it)') + arrow;
  if (a === 'elk') return (p1 > p0 ? 'Elk ' + w1.text.replace(/^a /, '') : 'Elk lines split') + arrow;
  if (a === 'salmon') return (p1 > p0 ? 'Salmon ' + w1.text.replace(/^a /, '') : 'Salmon run broken (a salmon touches 3)') + arrow;
  if (a === 'hawk') return (p1 > p0 ? pvPl(w1.n, 'lone Hawk', 'lone Hawks') : 'a Hawk is no longer alone') + arrow;
  return (p1 > p0 ? 'Fox sees a new kind of animal' : 'Fox loses a neighbour') + arrow;
}
// the parts of a score change, biggest first: [{d, a|t, why}]
function pvParts(s0, s1) {
  var p = [];
  WM.ANI.forEach(function (a) { var d = s1.ani[a] - s0.ani[a]; if (d) p.push({ d: d, a: a, why: s0.why && s1.why ? pvAniWhy(a, s0.why[a], s1.why[a], s0.ani[a], s1.ani[a]) : WM.ANI_NAME[a] }); });
  WM.TER.forEach(function (t) { var d = s1.hab[t] - s0.hab[t]; if (d) p.push({ d: d, t: t, why: (d > 0 ? WM.TER_NAME[t].toLowerCase() + ' grows to ' + s1.hab[t] : 'largest ' + WM.TER_NAME[t].toLowerCase() + ' ' + s1.hab[t]) }); });
  if (s1.way) WM.TER.forEach(function (t) { var d = (s1.way[t] || 0) - (s0.way && s0.way[t] || 0); if (d) p.push({ d: d, w: t, why: (d > 0 ? 'more for' : 'less for') + ' your ' + WM.TER_NAME[t].toLowerCase() + ' waymark' }); });
  return p.sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); }).map(function (x) { var sg = (x.d > 0 ? '+' : '') + x.d; x.label = / \(\d+ \u2192 \d+\)$/.test(x.why) ? x.why.replace(/\)$/, ' points, ' + sg + ')') : x.why + ' (' + sg + ')'; return x; });
}
// one card in words: "Bears: you have 2 pairs = 11 points (pairs 1, 2, 3, 4 = 4, 11, 19, 27)"
function pvCardLine(a, seat) {
  var s = G.seats[seat], w = pvDesc(s.env, a), v = WM.scoreAnimal(s.env, a, null, csetE(s.env, a)), who = seat === meSeat() ? 'you have' : s.name + ' has';
  return ({ bear: 'Bears', elk: 'Elk', salmon: 'Salmon', hawk: 'Hawks', fox: 'Foxes' })[a] + ': ' + who + ' ' + w.text + ' = ' + pvPl(v, 'point', 'points') + (pvSetA(a) ? ' (' + PV_TABLE[a] + ')' : ' (' + cinfo(a).rule + ')');
}
function pvShort(x) { return x.a ? (pvSetA(x.a) ? { bear: 'bear pair', elk: 'elk line', salmon: 'salmon run', hawk: 'lone hawk', fox: 'fox friends' }[x.a] : WM.ANI_NAME[x.a]) : x.t ? WM.TER_NAME[x.t].toLowerCase() : x.w ? 'waymark' : 'acorn'; }
// "+4: makes a first Bear pair"
function pvReason(pv) { return (pv.d > 0 ? '+' : pv.d < 0 ? '\u2212' : '') + (pv.d ? Math.abs(pv.d) + ': ' + (pv.d < 0 ? pvNegWhy(pv.parts) : pv.parts.slice(0, 2).map(function (x) { return (x.why || x.label).replace(/ \(.*\)$/, ''); }).join(', ')) : 'No points here now.'); }
// what one more step on this animal's card is worth
function pvNext(a, seat) {
  var P = WM.CARDS[a].pts, n = pvDesc(G.seats[seat].env, a).n; if (!pvSetA(a)) return ''; if (a === 'fox') return 'Each new kind beside a fox: +1'; if (n + 1 >= P.length) return 'That is the top value';
  return ({ bear: 'One more pair', elk: n ? 'A longer line' : 'A first elk', salmon: n ? 'A longer run' : 'A first salmon', hawk: 'One more lone hawk' })[a] + ': +' + (P[n + 1] - P[n]);
}
function pvPop(p, n) { return p.slice(0, n || 2).map(function (x) { return (x.d > 0 ? '+' : '\u2212') + Math.abs(x.d) + ' ' + pvShort(x); }).join(', '); }
function pvSum(p) { return p.reduce(function (n, x) { return n + x.d; }, 0); }
function pvText(p) { return p.length ? p.map(function (x) { return x.label; }).join(', ') : 'no points now'; }
// cells to light for a part (the pattern the move completes, or the habitat it grows)
function pvLit(env, p) {
  var cells = [];
  p.forEach(function (x) {
    if (x.d <= 0) return;
    if (x.a) { var i = {}; WM.scoreAnimal(env, x.a, i, csetE(env, x.a)); cells = cells.concat(i.lit || []); }
    else if (x.t) { var j = {}; WM.corridor(env, x.t, j); cells = cells.concat(j.cells || []); }
  });
  return cells;
}
// put the held tile at c (rotation rot) for a moment: points it adds and the cells it lights
function pvTile(env, tile, c, rot) {
  var s0 = pvScore(env);
  env[c] = WM.cell(tile, rot);
  var s1 = pvScore(env), p = pvParts(s0, s1), lit = pvLit(env, p); delete env[c];
  return { d: pvSum(p), parts: p, lit: lit };
}
// put animal a on c for a moment
function pvTok(env, c, a) {
  var x = env[c], s0 = pvScore(env), i0 = {}; WM.scoreAnimal(env, a, i0, csetE(env, a));
  x.tok = a; var s1 = pvScore(env), p = pvParts(s0, s1), lit = pvLit(env, p);
  if (x.key) p.push({ d: 1, label: 'keystone acorn, 1 point at the end (+1)' });
  var broke = []; if (pvSum(p) < 0) { var i1 = {}; WM.scoreAnimal(env, a, i1, csetE(env, a)); broke = (i0.lit || []).filter(function (y) { return (i1.lit || []).indexOf(y) < 0; }); }
  x.tok = null; return { d: pvSum(p), parts: p, lit: lit, broke: broke };
}
// best gain of one market pair: best tile spot + rotation, plus the best spot for its animal (the new tile included)
function pvPair(env, tile, tok) {
  var spots = WM.spotsFor(env, tile), tokBest = 0, tokC = null, best = { d: -99 };
  WM.tokSpots(env, tok).forEach(function (c) { var d = pvTok(env, c, tok).d; if (d > tokBest) { tokBest = d; tokC = c; } });
  spots.forEach(function (c) {
    WM.rotsAt(env, tile, c).forEach(function (r) {
      var t = pvTile(env, tile, c, r), d = t.d + tokBest, k = tokC;
      if (tile.a.indexOf(tok) >= 0 && G.lim !== 9) { env[c] = WM.cell(tile, r); var dk = pvTok(env, c, tok).d; if (dk > tokBest) { d = t.d + dk; k = c; } delete env[c]; }
      if (d > best.d) best = { d: d, c: c, rot: r, k: k };
    });
  });
  if (best.c == null) return { d: 0, why: '', next: { d: 0 } };
  // play it for a moment: the biggest reason, and the best single animal it leaves for next turn
  var s0 = pvScore(env), x = env[best.c] = WM.cell(tile, best.rot), home = best.k != null ? env[best.k] : null;
  if (home) home.tok = tok;
  var p = pvParts(s0, pvScore(env)); if (home && home.key) p.push({ d: 1 });
  best.why = p.length && p[0].d > 0 ? pvShort(p[0]) : 'room to grow'; best.next = { d: 0, a: tok };
  WM.ANI.forEach(function (a) { WM.tokSpots(env, a).forEach(function (c) { var d = pvTok(env, c, a).d; if (d > best.next.d) best.next = { d: d, a: a }; }); });
  if (home) home.tok = null; delete env[best.c];
  if (best.d < 0) best.d = 0;
  return best;
}
// gains for the 4 market pairs (memoised per market + valley state)
function pvPairs() {
  var s = G.seats[G.cur], key = JSON.stringify([G.seed, G.market.tiles.map(function (t) { return t && t.id; }), G.market.toks, Object.keys(s.env).length, G.cur, G.logN, s.done]);
  if (!PV.memo || PV.memo.key !== key) PV.memo = { key: key, p: G.market.tiles.map(function (t, i) { var k = G.market.toks[i]; return t && k ? pvPair(s.env, t, k) : null; }) };
  return PV.memo.p;
}
function pvMarket() { return pvPairs().map(function (x) { return x && x.d; }); }
function pvBestCol(v) { var b = -1; v.forEach(function (x, i) { if (x != null && (b < 0 || x > v[b])) b = i; }); return b; }
// ---- the turn verdict: remembered at the pick, told after the animal step
function pvTurnStart(m) {
  if (!G || G.seats[G.cur].ai) return;
  var v = pvMarket().slice(), b = pvBestCol(v), s = G.seats[G.cur], sol = -1;
  try { var pl = WM.AI.plan(WM.clone(G), 'hard'); sol = pl.pick.t === 'take' ? pl.pick.i : pl.pick.ti; } catch (e) { }
  var ci = m.t === 'take' ? m.i : m.ti;
  var names = G.market.toks.map(function (k) { return k ? WM.ANI_NAME[k] : ''; });
  PV.turn = { v: v, best: b >= 0 ? v[b] : 0, bestI: b, sol: sol, chosen: ci, s0: pvScore(s.env), ac0: s.acorns + (m.t === 'free' ? 1 : 0), seat: G.cur, names: names };
}
function pvColName(i) { var t = G.market.tiles[i], k = G.market.toks[i]; return 'column ' + (i + 1) + (k ? ' (' + WM.ANI_NAME[k] + ')' : ''); }
function pvTurnEnd() {
  var T = PV.turn; PV.turn = null; if (!T) return null;
  var s = G.seats[T.seat], s1 = pvScore(s.env), p = pvParts(T.s0, s1);
  if (s.acorns > T.ac0) p.push({ d: s.acorns - T.ac0, label: 'keystone acorn (+' + (s.acorns - T.ac0) + ')' });
  var got = pvSum(p), best = Math.max(T.best, got), col = function (i) { return 'the ' + T.names[i] + ' column'; };
  var why = p.length ? pvText(p) : 'nothing scored';
  var tag = got >= best - 0.5 ? 'good' : got >= best - 2 || got >= best * 0.6 ? 'okay' : 'poor';
  var alt = T.bestI >= 0 && T.bestI !== T.chosen ? ' Best was ' + col(T.bestI) + ' for up to +' + T.best + '.' : '';
  var hint = T.sol >= 0 && T.sol !== T.chosen && T.sol !== T.bestI ? ' The hint liked ' + col(T.sol) + ' for later turns.' : '';
  var pts = got > 0 ? '+' + got : got < 0 ? String(got) : 'No points';
  var verdict = tag === 'good' ? 'Good move' + (got > 0 ? ': the best this turn.' : ': nothing scored more.') : (tag === 'okay' ? 'Okay move.' : 'Poor move.') + alt + hint;
  var text = pts + ' this turn' + (p.length ? ': ' + why : '') + '. ' + verdict;
  var short = pts + ' · ' + (tag === 'good' ? 'Good move' : tag === 'okay' ? 'Okay move' : 'Poor move') + (alt && T.best > got ? ': ' + T.names[T.bestI] + ' column was +' + T.best : '');
  var V = UI.verdict = { tag: tag, text: text, short: short, at: Date.now(), at0: Date.now() };   // a one-line toast that fades: the full sentence goes to the help log
  if (G.np < 2) toast(short, VD_MS);
  if (window.GXH && GXH.log) try { GXH.log(text); } catch (e) { }
  return UI.verdict;
}
var VD_MS = 3200;   // how long the verdict toast stays before it fades
// ---- map previews: the ghost tile (tap a spot) or the spot / animal target under the mouse
// matching edges the held tile would join at c, turned rot
function edgeFit(env, c, tile, rot) { var cell = { t: tile.t, n: tile.n, rot: rot }, v = 0; WM.nb(c).forEach(function (n, d) { if (env[n] && WM.edgeT(env[n], (d + 3) % 6) === WM.edgeT(cell, d)) v++; }); return v; }
// the way to turn the held tile at c: all = {rot, d} per rotation; d = the highest, rot = the way that has it (most matching edges on a tie)
function pvSpot(env, c) {
  var tile = G.hold.tile, okR = WM.rotsAt(env, tile, c), all = WM.rots(tile).map(function (r) { return { rot: r, d: pvTile(env, tile, c, r).d, no: okR.indexOf(r) < 0 }; }), best = null;
  all.forEach(function (x) { if (x.no) return; if (!best || x.d > best.d || (x.d === best.d && edgeFit(env, c, tile, x.rot) > edgeFit(env, c, tile, best.rot))) best = x; });
  best = best || all[0]; return { d: best.d, rot: best.rot, all: all };
}
function pvNow() {
  var env = G.seats[G.cur].env;
  if (G.stage === 'tile' && UI.ghost) { var g = pvTile(env, G.hold.tile, UI.ghost.c, UI.ghost.rot); g.lit = g.lit.concat([UI.ghost.c]); g.what = 'Here'; return g; }
  if (G.stage === 'tile' && UI.hov && WM.spotsFor(env, G.hold.tile).indexOf(UI.hov) >= 0) { var b = null; WM.rotsAt(env, G.hold.tile, UI.hov).forEach(function (r) { var t = pvTile(env, G.hold.tile, UI.hov, r); if (!b || t.d > b.d) b = t; }); b.lit = b.lit.concat([UI.hov]); b.what = 'This spot'; return b; }
  if (G.stage === 'tok' && UI.hov && env[UI.hov] && WM.takes(env, UI.hov, G.hold.tok)) { var t2 = pvTok(env, UI.hov, G.hold.tok); t2.lit = t2.lit.concat([UI.hov]); t2.what = WM.ANI_NAME[G.hold.tok] + ' here'; return t2; }
  return null;
}
// a "+N" badge on the map (SVG, fixed readable size); zero shows only on the ghost
function pvBadge(x, y, d, c, spot, ghost, best) {
  if (!ghost && d === 0 && spot) return '';
  var t = (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d), w = 14 + t.length * 9;
  var k = Math.min(1, 1.25 / (UI.pan && UI.pan.z || 1));   // same on-screen size at any zoom
  return '<g class="pvb' + (d > 0 ? ' up' : d < 0 ? ' dn' : ' zero') + (spot && !best ? ' quiet' : '') + '" data-c="' + c + '" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + k.toFixed(3) + ')"><rect x="' + (-w / 2) + '" y="-12" width="' + w + '" height="24" rx="12"/><text y="6" text-anchor="middle">' + t + '</text></g>';
}
// F3: why a ringed tile shows a red number: "breaks your Salmon run" (the biggest loss)
var PV_NEG = { bear: 'breaks your Bear pair', elk: 'breaks your Elk line', salmon: 'breaks your Salmon run', hawk: 'your Hawk is no longer alone', fox: 'your Fox loses a neighbour' };
function pvNegWhy(parts) { var w = null; (parts || []).forEach(function (x) { if (x.d < 0 && (!w || x.d < w.d)) w = x; }); return w ? (w.a && pvSetA(w.a) ? PV_NEG[w.a] : w.a ? 'costs ' + WM.ANI_NAME[w.a] + ' card points' : w.why) : 'loses points'; }
// mouse: hovering a spot or an animal target previews it (touch: the badges on every spot and the ghost tile do the same)
(function () {
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch' || !G || !myTurn() || (G.stage !== 'tile' && G.stage !== 'tok')) return;
    var el = e.target.closest && e.target.closest('#map [data-c]'), c = el ? el.getAttribute('data-c') : null;
    if (UI.ghost && G.stage === 'tile') c = null;
    if (c === UI.hov) return; UI.hov = c; drawMap();
  });
})();

// ---- A7: the one-card Goal before turn 1 of a Play or Story game (never in Learn to play)
function goalShow(again) {   // again = opened from the Goals button during a scenario
  if (!G || !again && (UI.mode === 'coach' || G.seats[0].done > 0 || UI.fast) || /[?&](scn|fast)=/.test(location.search)) return;   // scenario and fast test states start straight on the board
  if (fg() && !again) return fgOpen(fg(), 'new');
  var e = $('#goal'); if (!e) { e = document.createElement('div'); e.id = 'goal'; $('#board').appendChild(e); }
  var riv = G.np > 1 ? G.seats.filter(function (s, i) { return i !== 0; }).map(function (s) { return s.name; }).join(' and ') : '';
  var aim = UI.mode === 'camp' && UI.camp ? UI.camp.goal.text + (UI.camp.twist && UI.camp.twist.text ? ' ' + UI.camp.twist.text : '') : riv ? 'Have more points than ' + riv + ' after ' + G.turns + ' turns.' : 'Score as many points as you can in ' + G.turns + ' turns.';
  if (G.cards) {   // cards on the table, as at the start of the real game: the five of this game, or the one that scores everybody
    var one = cset('bear') === 'f' || cset('bear') === 'i', li = function (a, t, r) { return '<li>' + patSvg(a) + '<span><b>' + esc(t) + '</b> ' + esc(r) + '</span></li>'; };
    e.innerHTML = '<div class="gcard drawn" role="dialog" aria-label="Cards of this game"><h2>' + (G.scen ? WM.scenName(G.scen) : one ? 'One card for all animals' : 'The cards of this game') + '</h2>' +
      (G.scen ? scenHTML(WM.scenCheck(G, 0)) : '<p class="g1">' + esc(aim) + '</p>') + startX() +
      '<ul>' + (one ? li('bear', cinfo('bear').title + ':', cinfo('bear').rule) : WM.ANI.map(function (a) { return li(a, WM.ANI_NAME[a] + (G.lim === 10 && G.seats[meSeat()].secret === a ? ' (only you know):' : ':'), pvSetA(a) && a !== 'fox' ? cinfo(a).rule.replace(/\.$/, '') + ': ' + PV_TABLE[a] + '.' : cinfo(a).rule); }).join('')) + '</ul><button type="button" class="big" id="goalGo">' + (again ? 'Close' : 'Start') + '</button></div>';
  } else e.innerHTML = '<div class="gcard" role="dialog" aria-label="Goal"><h2>' + (fg() ? 'Your first game' : 'Goal') + '</h2><p class="g1">' + esc(aim) + '</p>' + (fg() ? '<p class="fgp">A whole game, explained in 4 stages. Every move is yours, and Bram takes it easy.</p>' : '') + '<ul>' +
    '<li>' + mkTok('bear') + '<span><b>Animals</b> score in patterns.</span></li>' +
    '<li><svg viewBox="-12 -12 24 24" aria-hidden="true"><polygon points="' + poly(0, 0, 11, [0, 1, 2, 3, 4, 5]) + '" fill="' + TER_FLAT.forest + '" stroke="' + TER_BAND.forest + '" stroke-width="2"/></svg><span><b>Land</b> scores when matching tiles join.</span></li>' +
    '<li>' + mkTok('acorn') + '<span><b>Acorns</b> are 1 point each.</span></li></ul><button type="button" class="big" id="goalGo">Start</button></div>';
  e.hidden = false; document.documentElement.classList.add('wm-goal'); try { GXH.phase(null); } catch (x) { }   // the first tip waits until this card is closed
  var tt = $('#toast'); if (tt) tt.classList.remove('on');
}
document.addEventListener('pointerdown', function (ev) { var e = $('#goal'); if (!e || e.hidden) return; var F = fg(); if (F && F.card) { if (ev.target.id !== 'goalGo') return; F.card = ''; save(); document.documentElement.classList.remove('wm-fgcard'); } document.documentElement.classList.remove('wm-goal'); if (ev.target.closest && ev.target.closest('.gcard') && ev.target.id !== 'goalGo') return; e.hidden = true; if (G) setTimeout(render, 0); if (ev.target.id === 'goalGo') goalShow.eat = Date.now() + 700; }, true);
document.addEventListener('click', function (ev) { if (goalShow.eat && Date.now() < goalShow.eat) { goalShow.eat = 0; ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);   // Start closes the card and does nothing else (no tap on the tile under it)   // never blocks: any tap outside the card (or Start) closes it and still acts
function hintsFlip() { UI.prefs.hints = hintsOn() ? 0 : 1; savePrefs(); sfx('tap'); if (G) render(); else hintsSync(); }

// G5: the acorn counter is a button (touch has no hover title): one line on what acorns do
document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('#acornCt'); if (!b || !G) return; sfx('tap'); var e = $('#toast'); e.textContent = 'Acorns: 1 point each at the end. Before you pick, spend one to take any tile with any animal, or to replace market animals.'; toastPlace(e); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 4200); });

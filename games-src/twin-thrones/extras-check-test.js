// Twin Thrones extras, checked by somebody who did not build them: numbers and rulings typed in from the published leaflets and the publisher's FAQ, not read from the game,
// then every switch alone, every pair, all on, all off and 100 random mixes, 2 games of random legal moves each, everything counted after each move. node extras-check-test.js [mixes=100]; exit 1 on failure.
var E = require('./src/engine.js'), D = require('./src/boxes.js'), X = E.X, bad = 0, n = 0, MIX = +process.argv[2] || 100, BY = D.BYID;
function T(name, fn) { n++; try { fn(); } catch (e) { bad++; console.log('FAIL ' + name + ': ' + e.message); } }
function eq(a, b, w) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error((w || '') + ' got ' + a + ', want ' + b); }
function yes(v, w) { if (!v) throw new Error(w || 'not so'); }
function vals(G) { return E.validMoves(G).map(function (m) { return m.v; }); }
function ans(G, v) { yes(vals(G).indexOf(v) >= 0, 'no answer ' + v + ' in ' + vals(G)); E.apply(G, { t: 'ans', v: v }); }
// Age II, bare cities, 30 coins, four loose harmless cards
function table(x) {
  var G = E.newGame({ seed: 9, first: 0, x: x }), k = 0; while ((G.phase === 'draft' || G.pend.length) && k++ < 90) E.apply(G, E.validMoves(G)[0]);
  G.age = 2; G.turn = 0; G.pend = []; G.discard = []; G.built = 0; G.mil = 0; G.loot = [[0, 0], [0, 0]]; G.again = false; delete G.mid; delete G.plotted; G.tokensUp = ['t-philosophy', 't-economy']; G.tokensBox = ['t-law', 't-strategy', 't-masonry'];
  G.players.forEach(function (P) { P.cards = []; P.tokens = []; P.pairs = []; P.wonders = []; P.coins = 30; if (x.x3) { P.marks = []; P.gifts = []; P.gods = []; } if (x.x6) { P.pieces = 12; P.plots = []; } });
  G.pyr = ['a1-rock-face', 'a1-mud-basin', 'a1-timber-stand', 'a1-shrine'].map(function (id, i) { return { i: i, r: 4, x: i * 4, id: id, up: 1, taken: 0 }; });
  if (x.x3) { G.gods.up = 1; G.gods.arch = []; G.gods.place = [null, null, null, null, null, null]; D.FAMS.forEach(function (f) { G.gods.deck[f] = D.GODS.filter(function (g) { return g.fam === f; }).map(function (g) { return g.id; }); }); }
  if (x.x6) G.halls = ['e-voice', 'e-haste', 'e-links', 'e-sell', 'e-raw', 'e-made'].map(function (id) { return { n: [0, 0], ed: [{ id: id, up: 1 }] }; });
  return G;
}
function god(G, id) { G.gods.place[0] = id; D.FAMS.forEach(function (f) { G.gods.deck[f] = G.gods.deck[f].filter(function (g) { return g !== id; }); }); E.apply(G, { t: 'god', g: 0 }); }
function hold(G, p, h) { G.halls[h].n[p]++; G.players[p].pieces--; }
var x3 = { x3: 1 }, x6 = { x6: 1 }, both = { x3: 1, x6: 1 };

T('counts of the boxes', function () {
  eq(D.GODS.length, 16); eq(D.XCARDS.filter(function (c) { return c.shrine; }).length, 5); eq(D.EDICTS.length, 16); eq(D.PLOTS.filter(function (q) { return q.x === 'x6'; }).length, 16);
  eq(D.XCARDS.filter(function (c) { return c.sec != null; }).length, 7); eq(D.XCARDS.filter(function (c) { return c.plot; }).length, 6);
  eq([{}, x3, x6, both, { x1: 1, x2: 1, x4: 1 }].map(function (x) { return [D.wondersOf(x).length, D.tokensOf(x).length]; }), [[12, 10], [14, 13], [14, 12], [16, 15], [14, 10]]);
});
T('sizes and rows of the ages', function () {
  function rows(x) { var G = E.newGame({ seed: 3, x: x }); return [1, 2, 3].map(function (a) { return G.decks[a].length; }); }
  eq(rows({}), [20, 20, 20]); eq(rows(x3), [20, 20, 20]); eq(rows(x6), [25, 25, 23]); eq(rows(both), [25, 25, 23]);
  eq([1, 2, 3].map(function (a) { return D.LAYOUTL[a].map(function (r) { return r.xs.length * (r.up ? 1 : -1); }); }), [[3, -4, 5, -6, 7], [7, -6, 5, -4, 3], [2, -3, 4, -5, 4, -3, 2]]);
});
T('erratum: the Sweeper takes the token on the card', function () {
  var G = table(x3); G.pyr[0].up = 0; G.pyr[0].tk = 4; G.pyr[1].x = 1; G.pyr[1].r = 5; god(G, 'd-sweeper'); ans(G, 0); eq(G.players[0].gifts, [4]); eq(G.turn, 1);
  G = table(x3); G.pyr[0].up = 0; G.pyr[0].tk = 'war'; G.pyr[1].x = 1; G.pyr[1].r = 5; god(G, 'd-sweeper'); ans(G, 0); eq(G.players[0].marks, ['war']); eq(G.pend[0].k, 'place'); ans(G, vals(G)[0]); eq(G.turn, 1);
});
T('FAQ: placing and moving a piece is never a must', function () {
  var G = table(x6); G.pyr[0].id = 'c-plot1'; E.apply(G, { t: 'build', i: 0 }); ans(G, 'hall'); ans(G, 'stop'); eq([G.players[0].pieces, G.turn], [12, 1]);
  G = table(x6); G.pyr[0].id = 'c-left1'; E.apply(G, { t: 'build', i: 0 }); ans(G, 'stop'); eq([G.players[0].pieces, G.turn], [12, 1]);
});
T('FAQ: the mark on a shrine is a chain sign, for the link edict too', function () {
  var G = table(both), c = BY['s-war']; G.players[1].marks = ['war']; yes(!E.buildInfo(G, 0, c).chain, 'without the edict'); hold(G, 0, 2); yes(E.buildInfo(G, 0, c).chain, 'with it');
  G = table(x3); G.players[0].tokens = ['t-shortcut', 't-urbanism']; eq(E.buildInfo(G, 0, c).coins, 1); yes(!E.buildInfo(G, 0, c).chain, 'one coin is no chain');
  G.players[0].marks = ['war']; G.pyr[0].id = 's-war'; E.apply(G, { t: 'build', i: 0 }); eq(G.players[0].coins, 34);
});
T('FAQ: law token and star god make a pair', function () { var G = table(x3); G.players[0].tokens = ['t-law']; G.tokensBox = []; god(G, 'd-star'); eq(G.pend[0].type, 'token'); });
T('FAQ: green swap: both pairs pay, the active player first; both at six: a draw; a copied card taken: the copy is gone', function () {
  var G = table(both), A = G.players[0], B = G.players[1]; A.cards = ['a1-herb-garden', 'a1-weights-hall']; B.cards = ['a2-herbarium', 'a2-measure-hall']; G.pend = [X.ask(0, 'swap')]; ans(G, 'a2-herbarium'); ans(G, 'a1-weights-hall'); eq(G.pend.map(function (q) { return [q.type, q.pl]; }), [['token', 0], ['token', 1]]);
  G = table(both); A = G.players[0]; B = G.players[1]; A.cards = ['a1-herb-garden', 'a2-herbarium', 'a1-scribe-room', 'a1-remedy-shop', 'a2-star-gazers', 'a2-chart-room']; B.cards = ['a1-weights-hall', 'a2-measure-hall', 'a3-scholar-court', 'a3-apothecary-guild', 'a3-planetarium', 'a3-globe-hall']; G.pend = [X.ask(0, 'swap')]; ans(G, 'a1-weights-hall'); ans(G, 'a1-herb-garden'); eq([G.over, G.winner], [true, -1]);
  G = table(both); A = G.players[0]; B = G.players[1]; A.cards = ['a1-weights-hall']; B.cards = ['a1-herb-garden']; A.copy = 'a1-herb-garden'; G.pend = [X.ask(0, 'swap')]; ans(G, 'a1-herb-garden'); ans(G, 'a1-weights-hall'); eq(E.sciCounts(G, 0), { wheel: 1 }); eq(G.pend.length, 0);
});
T('FAQ: a claimed Assembly wonder does not do its choosing effect; a removed piece goes back to its owner; the eighth wonder stays out', function () {
  var G = table(x6); G.players[1].wonders = [{ id: 'w-council', card: null }]; G.pend = [X.ask(0, 'claim')]; ans(G, 'w-council'); eq([G.players[0].pieces, G.pend.length, G.players[0].wonders[0].card], [12, 0, null]);
  G = table(x6); hold(G, 1, 3); G.pend = [X.ask(0, 'hallout')]; ans(G, 'out:3'); eq(G.players[1].pieces, 12);
});
T('leaflet: gate costs double, less 2 with the Refuge; gifts give no change; the safe coins', function () {
  var G = table(x3); G.gods.place = ['d-door', 'd-fair', 'd-hoard', null, null, null]; eq([X.godPrice(G, 0, 0), X.godPrice(G, 1, 0), X.godPrice(G, 0, 1), X.godPrice(G, 1, 1)], [6, 16, 4, 7]); G.players[0].wonders = [{ id: 'w-refuge', card: 'a1-lookout' }]; eq([X.godPrice(G, 0, 0), X.godPrice(G, 0, 1), X.godPrice(G, 1, 1)], [4, 2, 7]);
  G.players[0].gifts = [3]; E.apply(G, { t: 'god', g: 1, use: [3] }); eq([G.players[0].coins, G.players[0].gifts], [30, []]);
  G = table(x3); god(G, 'd-hoard'); G.players[0].coins = 1; eq(E.purse(G, 0), 8); eq(E.score(G, 0).gods, 7);
});
T('leaflet: shrines 5, 12, 21; coins of three gods; rite token', function () { [0, 5, 12, 21].forEach(function (v, k) { var G = table(x3); G.players[0].cards = ['s-war', 's-civic', 's-trade'].slice(0, k); G.players[0].coins = 0; eq(E.score(G, 0).total, v); }); var G = table(x3); G.players[0].coins = 0; G.players[0].tokens = ['t-rite']; G.players[0].marks = ['war', 'civic']; G.players[0].gifts = [2]; eq(E.score(G, 0).total, 6); });
T('leaflet: halls 1 2 3 3 2 1, tie nobody, six win; a speaker card costs one more each time', function () { var G = table(x6); G.players[0].coins = 0;[1, 2, 3, 3, 2, 1].forEach(function (v, h) { var H = E.clone(G); hold(H, 0, h); eq(E.score(H, 0).total, v); hold(H, 1, h); eq([E.score(H, 0).total, E.score(H, 1).halls], [0, 0]); }); G.players[0].coins = 9; G.players[0].cards = ['c-left1', 'c-plot1']; eq(E.buildInfo(G, 0, BY['c-plot2']).coins, 2); });
T('leaflet: with both boxes a plot comes first, then a card or a god, one plot a turn', function () { var G = table(both); G.gods.place[0] = 'd-fair'; G.players[0].plots = [{ id: 'p-squeeze', card: 'a1-lookout' }, { id: 'p-skim', card: 'a1-stake-fence' }]; E.apply(G, { t: 'plot', id: 'p-squeeze' }); eq([G.turn, G.players[0].coins, G.players[1].coins], [0, 45, 15]); yes(!E.validMoves(G).some(function (m) { return m.t === 'plot'; }), 'second plot'); E.apply(G, { t: 'god', g: 0 }); eq(G.turn, 1); });
T('the player whose plot takes the last card is the one who took the last card', function () { var G = table(x6); G.pyr.forEach(function (c, i) { c.taken = i ? 1 : 0; c.r = 0; }); G.lastTaker = 1; G.players[0].plots = [{ id: 'p-back', card: 'a1-lookout' }]; E.apply(G, { t: 'plot', id: 'p-back' }); ans(G, 0); eq([G.age, G.pend[0].type, G.pend[0].pl], [3, 'first', 0]); });

// ---- the mixes. My own count of everything after each move
var K = ['x1', 'x2', 'x3', 'x4', 'x6', 'x7'], L = [], seed = 20261223, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function mix(a) { var x = {}; a.forEach(function (k) { x[k] = 1; }); if (x.x7) x.x6 = 1; L.push(x); }
mix([]); K.forEach(function (k, i) { mix([k]); K.slice(i + 1).forEach(function (j) { mix([k, j]); }); }); mix(K); ['x1', 'x2', 'x4'].forEach(function (k) { mix(['x5', k]); }); mix(['x5']); mix(['x5', 'x1', 'x2', 'x4']);
for (var i = 0; i < MIX; i++) mix(rnd() < 0.15 ? ['x5'].concat(['x1', 'x2', 'x4'].filter(function () { return rnd() < 0.5; })) : K.filter(function () { return rnd() < 0.5; }));
function allCards(G) { var o = {}; function s(id) { if (id && id !== 'leader') o[id] = (o[id] || 0) + 1; } G.players.forEach(function (P) { P.cards.forEach(s); P.wonders.forEach(function (w) { s(w.card); }); (P.plots || []).forEach(function (q) { s(q.card); }); }); G.discard.forEach(s); G.pyr.forEach(function (c) { if (!c.taken) s(c.id); }); [1, 2, 3].forEach(function (a) { if (a > G.age && !(a === 1 && G.pyr.length)) G.decks[a].forEach(s); }); if (G.box) [1, 2, 3].forEach(function (a) { G.box[a].forEach(s); }); return o; }
function points(G, p) {   // the score, added up again
  var P = G.players[p], t = 0, sh = 0, me = p ? -G.mil : G.mil, N = function (q, f) { return G.players[q].cards.filter(function (id) { return f(BY[id]); }).length; };
  P.cards.forEach(function (id) { var c = BY[id], g = c.guild; if (c.shrine) sh++; if (g) t += Math.max.apply(null, [0, 1].map(function (q) { if (g.per3) return Math.floor(G.players[q].coins / 3); return (g.cols[0] === 'wonder' ? 2 * G.players[q].wonders.filter(function (w) { return w.card; }).length : N(q, function (c) { return g.cols.indexOf(c.col) >= 0; })); })); else t += c.vp || 0; });
  P.wonders.forEach(function (w) { if (w.card) t += BY[w.id].vp || 0; }); P.tokens.forEach(function (k) { t += { 't-agriculture': 4, 't-philosophy': 7, 't-mathematics': 3 * P.tokens.length }[k] || 0; if (k === 't-rite') t += 2 * (P.marks.length + P.gifts.length); });
  t += [0, 5, 12, 21][sh] + Math.floor(P.coins / 3) + (me >= 6 ? 10 : me >= 3 ? 5 : me >= 1 ? 2 : 0); (P.gods || []).forEach(function (g) { if (g === 'd-fair') t += 9; }); t += P.hoard || 0;
  if (G.halls) G.halls.forEach(function (H, h) { if (H.n[p] > H.n[1 - p]) t += [1, 2, 3, 3, 2, 1][h]; }); if (G.lead && p && G.lead.id === 'l-lawgiver' && G.reason !== 'military' && G.reason !== 'science' && G.age === 3 && G.pyr.every(function (c) { return c.taken; })) t += 5; return t;
}
var FOREIGN = { x1: /w-worldfair/, x2: /w-torch|"box":/, x3: /"(d-|s-|w-refuge|w-playhouse|t-rite|t-siege|t-shortcut|gods|marks|gifts|hoard|copy|guard|markbox)/, x4: /-b"/, x5: /"lead"|"l-/, x6: /"(c-|e-|p-|w-plothouse|w-council|t-purse|t-net|halls|plots|pieces|locked)/, x7: /p-echo/ }, games = 0, moves = 0, ends = {};
L.forEach(function (x, i) { for (var g = 0; g < 2; g++) {
  var G = E.newGame({ seed: 5000 + i * 2 + g, x: x }), tag = Object.keys(x).join('+') || 'none', want = allCards(G), k = 0, W0 = null, kinds = {}, why = '', first = G.draft.pool.slice().sort().join(), toks = G.tokensUp.length + G.tokensBox.length + G.players[1].tokens.length;
  try { while (!G.over && k++ < 1500 && !why) {
    var M = E.validMoves(G); if (!M.length) { why = 'no move'; break; } var by = {}; M.forEach(function (m) { (by[m.t] = by[m.t] || []).push(m); }); var ks = Object.keys(by), pick = by[ks[Math.floor(rnd() * ks.length)]], m = pick[Math.floor(rnd() * pick.length)]; E.apply(G, m); moves++;
    var now = allCards(G), a = Object.keys(now), b = Object.keys(want); if (a.some(function (id) { return now[id] !== 1; })) why = 'a card twice'; if (!G.over && !G.pend.length && a.length !== b.length && G.phase === 'play') why = 'cards ' + a.length + ' of ' + b.length + ' after ' + JSON.stringify(m);
    if (G.phase === 'play') { var ws = G.players[0].wonders.concat(G.players[1].wonders); if (G.players.some(function (P) { return P.coins < 0 || (P.hoard || 0) < 0; })) why = 'coins below 0'; if (ws.filter(function (w) { return w.card; }).length > 7) why = 'more than 7 wonders'; if (ws.filter(function (w) { return w.card; }).length !== G.built) why = 'count of wonders'; }
    var tk = G.tokensUp.length + G.tokensBox.length + G.players[0].tokens.length + G.players[1].tokens.length + (G.locked || []).length + (G.gods ? G.gods.arch.length : 0); if (tk !== toks) why = 'tokens ' + tk + ' of ' + toks;
    if (G.halls) [0, 1].forEach(function (p) { if (G.halls.reduce(function (s, H) { return s + H.n[p]; }, G.players[p].pieces) !== 12) why = 'pieces'; if (!G.over && G.halls.every(function (H) { return H.n[p] > H.n[1 - p]; })) why = 'six halls and no win'; });
    if (!G.over && Math.abs(G.mil) >= 9) why = 'pawn at the end and no win'; if (!G.over && [0, 1].some(function (p) { return Object.keys(E.sciCounts(G, p)).length >= 6; })) why = 'six symbols and no win';
    [0, 1].forEach(function (p) { var s = E.score(G, p).total, t = points(G, p); if (s !== t) why = 'score ' + s + ', mine ' + t; });
    var J = JSON.stringify(G); Object.keys(FOREIGN).forEach(function (f) { if (!x[f] && !(f === 'x2' && x.x6 && !/w-torch/.test(J)) && FOREIGN[f].test(J)) why = 'left behind by ' + f + ': ' + FOREIGN[f].exec(J)[0]; });
    if (!why) why = E.checkInvariants(G).join();
  } } catch (e) { why = e.stack.split('\n').slice(0, 2).join(' '); }
  if (!why && !G.over) why = 'never ends'; games++; ends[G.reason] = (ends[G.reason] || 0) + 1; if (why) { bad++; console.log('FAIL [' + tag + '] game ' + g + ' move ' + k + ': ' + why); }
} });
console.log((bad ? 'FAIL' : 'PASS') + ' extras-check-test: ' + n + ' checks, ' + L.length + ' mixes, ' + games + ' games, ' + moves + ' moves, ends ' + JSON.stringify(ends)); process.exit(bad ? 1 : 0);

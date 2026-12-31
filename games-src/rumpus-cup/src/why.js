// why.js: which of my picks decided a match (RCWhy). No opinion: the same match, same shuffle, same rival, is played again without a pick, or with a card I left lying; if the winner changes, that pick decided it.
// at(G) = everybody has chosen, one "done" is missing. judge(G, offer, level) -> null (a question to me came up, or the match cannot be told again), else {won, how, a, b}: names of cards.
window.RCWhy = (function () { 'use strict';
var E = RCEngine, K = E.K, J = function (x) { return JSON.parse(JSON.stringify(x)); };
// my match as kickoff() deals it: every raft draws from the same row of chance numbers, so the ones before mine are dealt too
function deal(G) { G.m = []; if (G.phase === 'lasttrim') { G.phase = 'final'; return E.inner.match(G, G.final[0], G.final[1], 'G'); } G.phase = 'match'; var P = E.pairs(G), mine; Object.keys(P).forEach(function (v) { var m = E.inner.match(G, P[v][0], P[v][1], v); if (m.seat.indexOf(0) > -1) mine = m; }); return mine; }
function play(o, level, change) { var c = J(o), G = c.G, M = c.M, n = 0, D = M.deck[M.seat.indexOf(0)], P = G.p[0].deck; M.ev = null; G.m = [M]; if (change) { change(D); change(P); } E.inner.run(G, M);
  while (!M.over) { var s = M.seat[M.ask.side]; var h = M.ask.act === 'hold'; if (!s && !h || ++n > 200) return null; E.inner.answer(G, M, !s && h ? [] : RCAi.choose(E.view(G, s), level, G.round * 5000 + n).cards); } if (!change) o.why = M.why; return M.seat[M.winner] === 0; }
var without = function (c) { return function (D) { var i = D.indexOf(c); if (i > -1) D.splice(i, 1); }; }, instead = function (c, x) { return function (D) { var i = D.indexOf(c); if (i > -1) D[i] = x; }; };
function judge(G0, offer, level) { var G = J(G0), d = G.p[0].d; if (!d || G.final && G.final.indexOf(0) < 0) return null; var got = d.got || [], out = d.out || [], M = deal(G); if (!M) return null; G.p.forEach(function (p) { p.d = null; });
  var o = { G: G, M: M }, won = play(o, level), nm = function (c) { return K[G.k[c]].name; }, pw = function (c) { return K[G.k[c]].p; }, flips = function (f) { return play(o, level, f) === !won; }, say = function (how, a, b) { return { won: won, how: how, a: a, b: b }; }, i, j; if (won === null) return null; got = got.filter(function (c) { return out.indexOf(c) < 0; });
  var back = function (c) { var n = M.deck[M.seat.indexOf(0)].length + 1, k = 0; for (var j = 0; j < n; j++) if (flips(function (D) { D.splice(j, 0, c); })) k++; return k * 2 > n; }; // put back at every place of the deck: the winner changes at more than half of them
  if (won) { for (i = 0; i < got.length; i++) if (flips(without(got[i]))) return say('got', nm(got[i]));
    if (got.length === 2 && flips(function (D) { without(got[0])(D); without(got[1])(D); })) return say('both', nm(got[0]), nm(got[1]));
    for (i = 0; i < out.length; i++) if (back(out[i])) return say('out', nm(out[i]));
    return say('none'); }
  var deck = G.p[0].deck.slice().sort(function (a, b) { return pw(a) - pw(b); }), mid = pw(deck[deck.length >> 1] == null ? deck[0] : deck[deck.length >> 1]); // only the weaker half: that a strong card lay badly is luck, not a pick
  var kept = function () { for (i = 0; i < deck.length; i++) if (pw(deck[i]) <= mid && pw(deck[i]) < 4 && flips(without(deck[i]))) return say('kept', nm(deck[i])); return null; }, w = o.why === 'bench' && kept(); if (w) return w; // no place left on the bench: first ask who should have gone, one card or all names above six
  var N = {}; deck.forEach(function (c) { N[nm(c)] = (N[nm(c)] || []).concat(c); }); var L = Object.keys(N); // weakest first, as deck is
  if (o.why === 'bench' && L.length > 6 && flips(function (D) { L.slice(0, L.length - 6).forEach(function (n) { N[n].forEach(function (c) { without(c)(D); }); }); })) return say('many', L.length);
  var left = (offer || []).filter(function (c) { return got.indexOf(c) < 0 && out.indexOf(c) < 0 && G.p[0].deck.indexOf(c) < 0; }).sort(function (a, b) { return pw(b) - pw(a); });
  for (i = 0; i < got.length; i++) for (j = 0; j < left.length; j++) if (nm(left[j]) !== nm(got[i]) && flips(instead(got[i], left[j]))) return say('swap', nm(got[i]), nm(left[j]));
  for (i = 0; i < out.length; i++) if (back(out[i])) return say('out', nm(out[i]));
  return kept() || say('none'); }
function words(w) { if (!w || w.won) return ''; var b = function (t) { return '<b>' + RCArt.esc(t) + '</b>'; };
  var of = function (n) { return Object.keys(K).map(function (i) { return K[i]; }).find(function (k) { return k.name === n; }) || {}; }, why = function () { var x = of(w.a), y = of(w.b); return y.p > x.p ? ' (stronger: ' + y.p + ', not ' + x.p + ')' : y.text ? ' (its ★: ' + y.text.replace(/\.$/, '') + ')' : ' (as strong, but it came up at better moments)'; };
  return { swap: 'You took ' + b(w.a) + ' and left ' + b(w.b) + '. With ' + b(w.b) + why() + ' and the same shuffle you would have won.', out: 'Throwing out ' + b(w.a) + ' lost it: in replays with it, you mostly win.', many: 'Keeping ' + b(w.a + ' names') + ' lost it. With your best six you would have won.', kept: 'Keeping ' + b(w.a) + ' lost it. Without it you would have won.', none: 'No single pick lost it.' }[w.how]; }
// a win: which decision of mine did it, '' when none did alone
function won(w) { var b = function (t) { return '<b>' + RCArt.esc(t) + '</b>'; }; return w && w.won ? { got: 'Your pick ' + b(w.a) + ' won it: without it you would have lost.', both: 'Your picks ' + b(w.a) + ' and ' + b(w.b) + ' won it together.', out: 'Throwing out ' + b(w.a) + ' won it: in replays with it, you mostly lose.' }[w.how] || '' : ''; }
return { judge: judge, words: words, won: won };
})();

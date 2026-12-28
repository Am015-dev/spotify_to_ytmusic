// hint.js: what the choices do, never which one is good (RCHint). line(S, d) for the strip, facts(deck, S) = the three plain facts of a deck, works(a, b) = one of two cards counts the other, look(S, i) = what an offered card changes, ask(a) and does(...) for a question in a match.
window.RCHint = (function () { 'use strict';
var E = RCEngine, K = E.K;
function names(S) { return RCGame.group(S.G.p[0].deck).length; }
function line(S, d) { var n = names(S), c = S.G.p[0].deck.length, L = E.T.rounds[S.G.round - 1].choose;
  if (d.step === 'pile') return L.length > 1 ? 'Later letters are stronger. ' + L.map(function (x) { return x[0] + ': keep ' + x[1]; }).join(', ') + '.' : 'You see five cards of ' + L[0][0] + ' and keep up to ' + L[0][1] + '.';
  if (d.step === 'pick') return 'Now ' + n + ' of 6 places. Touch a card and see what it changes.';
  if (d.step === 'pay') return 'One card goes, one more comes. Or keep all.';
  if (S.sel) { var g = RCGame.group(S.G.p[0].deck).find(function (g) { return g.n === S.sel; }); return g && g.c.length > 1 ? 'One less makes no room: ' + (g.c.length - 1) + ' still share the place.' : 'Without it you need ' + (n - 1) + ' places and have ' + (c - 1) + ' cards.'; }
  return c + ' cards, ' + n + ' names. Fewer names: more room. Fewer cards: a shorter breath.'; }
function facts(L, r) { var N = {}, t = 0; L.forEach(function (i) { N[K[i].name] = 1; t += +RCArt.power(i, r); }); return { n: Object.keys(N).length, c: L.length, a: L.length ? (t / L.length).toFixed(1) : '0' }; }
function counts(h, k) { var d = h.do; if (h.on === 'bench') return d === 'raft' || d === 'allAtk' || (d === 'oneAtk' ? k.p === 1 : d === 'two' ? k.p === 2 : k.set === (d === 'orchestraAtk' ? 'orchestra' : d));
  return !!{ perThree: k.p === 3, perAttic: k.set === 'attic', anyOne: k.p === 1, anyGarden: k.set === 'garden', liftBeginners: k.id === 'beginner', liftTwo: k.p === 2, liftB: k.lv === 'B' }[d]; }
function works(a, b) { return counts(K[a], K[b]) || counts(K[b], K[a]); }
var and = function (L) { return L.length > 2 ? L.slice(0, 2).join(', ') + ' and ' + (L.length - 2) + ' more' : L.join(' and '); };
function mates(S, i, but) { return RCGame.group(S.G.p[0].deck).filter(function (g) { return g.n !== but && g.c.some(function (c) { return works(i, S.G.k[c]); }); }).map(function (g) { return g.n; }); }
// how many of the cards seen of the next rival it knocks off alone, without a changing effect
function beats(S, i) { var L = RCGame.foe(), p = +RCArt.power(i, S.G.round) + (K[i].do === 'atk2' ? 2 : 0); return L.length ? [L.filter(function (c) { return p >= +RCArt.power(S.G.k[c], S.G.round); }).length, L.length] : null; }
function look(S, i) { var n = names(S), has = S.G.p[0].deck.some(function (c) { return K[S.G.k[c]].name === K[i].name; }), M = mates(S, i), b = beats(S, i), place = has ? 'Shares a bench place.' : n < 6 ? 'Takes bench place ' + (n + 1) + ' of 6.' : 'Name no. ' + (n + 1) + ', only 6 bench places!';
  return 'Take it? ' + [!has && n > 5 || !b && !M.length ? place : '', b ? 'One against one it beats ' + b[0] + ' of their ' + b[1] + (S.G.round > 1 ? ' known' : '') + ' cards.' : '', M.length ? 'Works with ' + and(M) + '.' : ''].filter(Boolean).join(' '); }
function ask(a) { return { under: 'The card you touch comes last. The others come first.', fetch: 'The card you touch is the next one you play.', order: 'The first one you touch is the next one you play.', home: a.from !== a.side ? 'Its effect from the bench ends. But they get a free place.' : 'Home frees the place if no other card shares it.', lift: 'It leaves the bench and is the next card you play.' }[a.act]; }
// one answer, worked out: what comes next and whether it is enough, or which place gets free
var GROWS = /^(per|any|noShore|last2)/;
function does(G, m, a, c) { var k = function (x) { return K[G.k[x]]; }, V = E.side(G, m, a.side), next = function (x) { var p = E.inner.pow(G, m, a.side, { c: x, imm: 0, nx: m.next[a.side] }, true), t = V.got + p, u = GROWS.test(k(x).do) ? ' or more' : '';
    return V.need > V.got ? k(x).name + ' comes, ' + (V.got ? V.got + ' + ' + p + ' = ' + t : p) + u + (t >= V.need ? ', enough' : u ? '' : ', not enough') : k(x).name + ' starts my next attack'; }; // enough already: this attack stops here
  if (a.act === 'under') return a.cards.length === 2 ? 'If it goes: ' + next(a.cards[a.cards[0] === c ? 1 : 0]) : ''; if (a.act === 'fetch' || a.act === 'lift') return next(c); if (a.act === 'order') return '';
  var B = m.bench[a.from].find(function (b) { return b.c.indexOf(c) > -1; }), n = B.c.length, foe = a.from !== a.side; return (n === 1 ? foe ? 'They get a free place' : 'Frees a place' : n <= a.max ? 'Send all ' + n + ' to free the place' : n + ' share the place: it stays taken') + (k(c).on === 'bench' ? ', its effect ends' : ''); }
return { line: line, facts: facts, works: works, mates: mates, look: look, and: and, ask: ask, does: does, btn: '<button type="button" class="hb" data-do="hint">Hint</button>' };
})();

// hint.js: what the choices do, never which one is good (RCHint). line(S, d) for the strip, note(...) for a card of the five, ask(a) for a question in a match.
window.RCHint = (function () { 'use strict';
var E = RCEngine, K = E.K;
function names(S) { return RCGame.group(S.G.p[0].deck).length; }
function line(S, d) { var n = names(S), c = S.G.p[0].deck.length, L = E.T.rounds[S.G.round - 1].choose;
  if (d.step === 'pile') return L.length > 1 ? 'Later letters are stronger. ' + L.map(function (x) { return x[0] + ': keep ' + x[1]; }).join(', ') + '.' : 'You see five cards of ' + L[0][0] + ' and keep up to ' + L[0][1] + '.';
  if (d.step === 'pick') return 'Now ' + n + ' of 6 places. The cards show how many with them.';
  if (d.step === 'pay') return 'One card goes, one more comes. Or keep all.';
  if (S.sel) { var g = RCGame.group(S.G.p[0].deck).find(function (g) { return g.n === S.sel; }); return g && g.c.length > 1 ? 'One less makes no room: ' + (g.c.length - 1) + ' still share the place.' : 'Without it you need ' + (n - 1) + ' places and have ' + (c - 1) + ' cards.'; }
  return c + ' cards, ' + n + ' names. Fewer names: more room. Fewer cards: a shorter breath.'; }
function note(S, i) { var n = names(S), has = S.G.p[0].deck.some(function (c) { return K[S.G.k[c]].name === K[i].name; }); return has ? 'still ' + n + ' of 6' : n < 6 ? 'then ' + (n + 1) + ' of 6' : 'name no. ' + (n + 1); }
function ask(a) { return { under: 'The card you touch comes last. The others come first.', fetch: 'The card you touch is the next one you play.', order: 'The first one you touch is the next one you play.', home: a.from !== a.side ? 'Its effect from the bench ends. But they get a free place.' : 'Home frees the place if no other card shares it.', lift: 'It leaves the bench and is the next card you play.' }[a.act]; }
return { line: line, note: note, ask: ask, btn: '<button type="button" class="hb" data-do="hint">Hint</button>' };
})();

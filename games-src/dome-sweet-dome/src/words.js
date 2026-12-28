// words.js: every sentence of the table (DSDWords). Dry, short, never sorry. The question kinds are those of engine.js legal().
window.DSDWords = (function () { 'use strict';
var E = DSDEngine, K = E.K, GOODS = { coins: ['coin', 'coins'], meals: ['meal', 'meals'], people: ['person', 'people'], crates: ['crate', 'crates'], plans: ['plan', 'plans'] };
var KIND = { building: 'Building', rule: 'House rule', idea: 'Idea', helper: 'Helper', mishap: 'Mishap', favour: 'Favour', start: 'Agenda' }, ACT = { build: 'Build', stock: 'Stock up', dig: 'Dig', grow: 'Grow', study: 'Study' };
function n(x, what) { return x + ' ' + GOODS[what][x === 1 ? 0 : 1]; }
function step(d) { // one step of the engine in plain words
  switch (d[0]) {
    case 'coins': case 'meals': case 'people': case 'crates': return n(d[1], d[0]);
    case 'draw': return n(d[1], 'plans'); case 'discard': return 'throw away ' + d[1]; case 'here': return n(d[1], 'crates');
    case 'losecoins': return 'lose ' + n(d[1], 'coins'); case 'losemeals': return 'lose ' + n(d[1], 'meals'); case 'lose': return 'lose ' + n(d[1], 'people');
    case 'favour': return 'a gift every round'; case 'act': return ACT[d[1]]; case 'any': return 'any one thing'; case 'pick': return d[1].map(steps).join(' or ');
    case 'build': return d[1] && d[1].max ? 'a building that costs ' + d[1].max + ' or less' : d[1] && d[1].min ? 'a building that costs ' + d[1].min + ' or more' : 'building once';
    case 'idea': return K[d[1]].name + ', a card for everybody'; case 'may': return 'a trade';
  } return '';
}
function steps(L) { return L.map(step).filter(Boolean).join(', '); }
function cost(q) { return { coins: 'Pay ' + n(q.n, 'coins'), meals: 'Spend ' + n(q.n, 'meals'), mealsOrPlan: 'Spend ' + n(q.n, 'meals') + ' or a plan', here: 'Spend a crate from here', crate: 'Spend a crate', people: 'Send ' + n(q.n, 'people') + ' away', plan: q.n > 1 ? 'Throw away ' + q.n + ' plans' : 'Throw away a plan', raze: 'Lose a building' }[q.res]; }
function may(q) { var c = cost(q); if (q.home) return 'Take a building back into your hand?'; if (q.then.length) return c + ' for ' + steps(q.then) + '?'; return q.res === 'raze' ? 'Choose: close a building or ' + steps(q.or) + '.' : c + ', or ' + steps(q.or) + '?'; }
function line(q, S) { // the instruction: always a verb and the thing
  var G = S.G, p = G.p[0];
  function more(what, first, next, one) { if (what === 'discard' && one && S.more !== what) { var u = p.q[p.q.length - 1], m = u && u.d[0] === what && u.w === q.w ? u.d[1] + 1 : 1; if (m > 1 && p.hand.length <= m) { S.more = what; return p.hand.length === 2 ? 'Throw away both plans, one by one.' : 'Throw away all your plans.'; } } var t = p.q[p.q.length - 1], left = t && t.d[0] === what && t.w === q.w ? t.d[1] + 1 : 1; if (!first) return left; var again = S.more === what; S.more = left > 1 ? what : null; return again ? (left > 1 ? first.replace('#', left) : next) : left > 1 ? first.replace('#', left) : one; }
  switch (q.k) {
    case 'work': return q.any ? 'Do any one thing.' : 'Build a plan or do one thing.'; case 'build': return 'Build which plan?'; case 'discard': return more('discard', 'Throw away # plans, one by one.', 'Throw away one more. Which one?', 'Throw away one plan. Which one?');
    case 'foreman': return 'Pin one plan. It must be built first.'; case 'pass': return 'Pass one plan to ' + S.names[1] + '.'; case 'place': if (more('crates') > 1 || S.more === 'crates') return more('crates', 'Put # crates on buildings, one by one.', 'Put down one more crate. Where?', ''); return K[q.w] && K[q.w].kind !== 'building' ? 'Put this new crate on a building.' : 'Put a crate on which building?'; case 'losecrate': return 'One crate must go. From where?';
    case 'move': return 'Move one crate. From which building?'; case 'raze': return 'Choose a building to close: ' + (q.n - p.people) + ' must leave.'; case 'may': return may(q); case 'pick': return 'Choose one.'; case 'order': return 'Choose what happens first.';
    case 'favour': return 'Choose a gift. It comes every round.'; case 'mix': return 'Pay ' + q.n + '. Coins, meals or both?'; case 'echo': return 'Repeat which building?'; case 'again': return 'Use which building again?'; case 'sell': return 'Sell a crate for 2 coins?';
    case 'piler': return 'Spend crates? Each keeps 2 of ' + q.n + ' here.'; case 'oops': return 'Spend a crate and keep all ' + q.n + '?'; case 'mince': return 'Turn how many coins into meals?'; case 'bury': return 'Hide a plan, or dig them up?'; case 'window': return 'Use the Drawer before this card?';
  } return 'Choose one.';
}
var LOST = ['# went out for fresh air.', '# have moved out. Upwards.', '# left without a note.', '# are now part of the view.', '# took the short way home.'], GOT = ['# moved in. They like the soup.', '# more. Somebody find chairs.', '# arrived. Nobody told them.'];
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
var WHY = { hiss1: '# have found the leak. From outside.', hiss2: '# have found the leak. From outside.', queue: '# have lost their place in the queue.', oops1: '# stood in the wrong place. Oops.', oops2: '# stood in the wrong place. Oops.', oops3: '# stood in the wrong place. Oops.', button: '# wanted to know what it does.', wobble: '# held on to the wrong thing.', lightsout: '# followed the wrong torch.', dinner: '# went to look for food elsewhere.' };
function after(id, d, turn) { // what the card did to me. d = my changes {people, coins, meals, plans, crates, built, lost}
  if (d.lost && d.people < 0) return d.lost + ' is closed. ' + n(-d.people, 'people') + ' gone.'; if (d.built) return d.built + ' is open. ' + n(d.moved, 'people') + ' moved in.';
  if (d.people < 0) return (WHY[id] || (K[id] && K[id].kind === 'helper' ? '# were helped by ' + K[id].name + '.' : LOST[turn % LOST.length])).replace('#', n(-d.people, 'people')); if (d.people > 0) return GOT[turn % GOT.length].replace('#', n(d.people, 'people'));
  var L = ['coins', 'meals', 'plans', 'crates'].filter(function (k) { return d[k]; }).map(function (k) { return (d[k] > 0 ? '+' : '-') + n(Math.abs(d[k]), k); }); return L.length ? L.join(', ') + '.' : 'Nothing for you this time.';
}
return { KIND: KIND, ACT: ACT, n: n, step: step, steps: steps, line: line, may: may, cost: cost, after: after, cap: cap };
})();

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
    case 'favour': return 'a favour every round'; case 'act': return { stock: '2 crates', dig: '4 coins', grow: '4 meals', study: '2 plans' }[d[1]] || ACT[d[1]]; case 'any': return 'any one thing'; case 'pick': return d[1].map(steps).join(' or ');
    case 'build': return d[1] && d[1].max ? 'a building that costs ' + d[1].max + ' or less' : d[1] && d[1].min ? 'a building that costs ' + d[1].min + ' or more' : 'building once';
    case 'idea': return K[d[1]].name + ', a card for everybody'; case 'may': return 'a trade';
  } return '';
}
function steps(L) { return L.map(step).filter(Boolean).join(', '); }
function cost(q) { var p = window.DSDGame && DSDGame.S && DSDGame.S.G.p[0]; return { coins: p && p.coins < q.n ? 'Pay ' + q.n + ', meals count as coins,' : 'Pay ' + n(q.n, 'coins'), meals: 'Spend ' + n(q.n, 'meals'), mealsOrPlan: 'Spend ' + n(q.n, 'meals') + ' or a plan', here: 'Spend a crate from here', crate: 'Spend a crate', people: 'Send ' + n(q.n, 'people') + ' away', plan: q.n > 1 ? 'Throw away ' + q.n + ' plans' : 'Throw away a plan', raze: 'Lose a building' }[q.res]; }
function may(q) { // the question in at most 7 words; if the gain does not fit it stands beside the card's name (gain)
  if (q.home) return 'Take a building back?'; if (q.res === 'raze' && !q.then.length) return 'Close a building, or ' + steps(q.or) + '?'; var c = cost(q), t = c + (q.then.length ? ' for ' + steps(q.then) : ', or ' + steps(q.or)) + '?'; return short(t) ? t : c + '?'; }
function short(t) { return t.split(' ').length < 8; }
function gain(q, p, crates, card) { if (q.k === 'place' && !p.b.some(function (b) { return CRATE[DSDGame.S.G.k[b.c]]; })) return 'No house of yours uses crates, some cards do. A closed house loses its crates.'; return q.k === 'may' && !q.home && q.then.length && !short(cost(q) + ' for ' + steps(q.then) + '?') ? 'You get: ' + steps(q.then) : ''; }
function line(q, S) { // the instruction: always a verb and the thing
  var G = S.G, p = G.p[0];
  function more(what, first, next, one) { if (what === 'discard' && one && S.more !== what) { var u = p.q[p.q.length - 1], m = u && u.d[0] === what && u.w === q.w ? u.d[1] + 1 : 1; if (m > 1 && p.hand.length <= m) { S.more = what; return p.hand.length === 2 ? 'Throw away both plans.' : 'Throw away all your plans.'; } } var t = p.q[p.q.length - 1], left = t && t.d[0] === what && t.w === q.w ? t.d[1] + 1 : 1; if (!first) return left; var again = S.more === what; S.more = left > 1 ? what : null; return again ? (left > 1 ? first.replace('#', left) : next) : left > 1 ? first.replace('#', left) : one; }
  switch (q.k) {
    case 'work': return q.any ? 'Do any one thing.' : DSDShow.cost() || DSDShow.nearest() || 'Your turn. Most people at the end wins.'; case 'build': return 'Choose a plan to build.'; case 'discard': return more('discard', 'Throw away # plans.', 'Throw away one more.', 'Throw away one plan.');
    case 'foreman': return 'Pick the plan to build first.'; case 'pass': return 'Pass one plan to ' + S.names[1] + '.'; case 'place': if (more('crates') > 1 || S.more === 'crates') return more('crates', 'Put # crates on buildings.', 'Put down one more crate.', ''); return 'Put a crate on a building.'; case 'losecrate': return 'Take one crate away.';
    case 'move': return 'Take a crate from which building?'; case 'raze': return (G.card === null ? '' : K[G.k[G.card]].name + ' takes ' + q.n + ', ' + (p.people ? 'only ' + p.people : 'nobody') + ' outside. ') + 'Close which house?'; case 'may': return may(q); case 'pick': return 'Choose one.'; case 'order': return 'Choose what happens first.';
    case 'favour': return 'Choose a favour. It comes every round.'; case 'mix': return 'Pay ' + q.n + ': coins, meals or both?'; case 'echo': return 'Repeat which building?'; case 'again': return 'Use which building again?'; case 'sell': return 'Sell a crate for 2 coins?';
    case 'piler': return 'Spend crates? Each keeps 2 here.'; case 'oops': return 'Spend a crate and keep ' + q.n + '?'; case 'mince': return 'Turn how many coins into meals?'; case 'bury': return 'Hide a plan, or dig up?'; case 'window': return 'Use the Drawer first?';
  } return 'Choose one.';
}
var LOST = ['# went out for fresh air.', '# have moved out. Upwards.', '# left without a note.', '# joined the view.', '# took the short way home.'], GOT = ['# moved in. They like soup.', '# more. Somebody find chairs.', '# arrived. Nobody told them.'];
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
var WHY = { hiss1: '# have found the leak.', hiss2: '# have found the leak.', queue: '# lost their place.', oops1: '# stood in the wrong place.', oops2: '# stood in the wrong place.', oops3: '# stood in the wrong place.', button: '# pushed the button.', wobble: '# held on to nothing.', lightsout: '# followed the wrong torch.', dinner: '# went elsewhere for dinner.' };
var CRATE = { cradles: '1 crate: 4 people', sunroof: '2 crates: people', drawer: '1 crate: 1 plan', spareparts: '1 crate: no Oops', fluff: '3 coins each, if lost', batteries: '1 crate: 4 coins', gaswell: 'more coins', stove: '1 crate: 4 meals', glassgardens: 'crates: no dinner' };   // short for the card's own words
var EFF = { swapshop: 'Grow: 2m = 4c', viewinn: 'new m: +1p', cradles: 'Grow: k = 4p', spareparts: 'k stops Oops', turnips: 'Grow: +2m', bigear: 'no plans: +1d', compost: 'd thrown: +1c', thinkshed: 'Study: 3m = favour', soup: 'Grow: 1m = 4c', sandpit: 'Dig: +2c', sunroof: 'new house: 2k = 1p', arrivals: 'new house: 3c = 3p', drawer: 'now: +3k', stargazer: 'Study: +2d', deepshaft: 'Dig: +4c', postoffice: 'new card: +2c', crawlways: 'Stock: +2c or m', hummer: 'dear house: 3c less', cratehall: 'Stock: +2c', tinquarry: 'Dig: +c', hamsters: 'Study: +2p', panicroom: 'calls a helper', dock: 'new house: +1k', hole: 'now: build again', flasks: 'Study: +1d', copybooth: 'Study: +2p', towerblock: 'now: +p', huts: 'now: k = 2c', seconddome: 'calls a mishap', fluff: 'Dig: +1k', banner: 'now: +6c', rustworks: 'Dig: +1k', batteries: 'Stock: k = 4c', sparkwheel: 'Stock: +1k', rockclub: 'Study: +1d', glassgardens: 'with k: no dinner', shredder: 'no Forms', gaswell: 'Dig: +c', windowbox: 'Grow: +1p', cabbages: 'Grow: +1m', stove: 'Stock: k = 4m', echo: 'Stock: +1k', brickoven: 'new house: 2c less', garagelab: 'now: +2k', belt: 'new house: 1c less' };   // what a house does afterwards, as one small sign on its plan; c m p k d = coin, meal, person, crate, plan
function effect(id, icon, words) { var G = { c: 'coins', m: 'meals', p: 'people', k: 'crates', d: 'plans' }; if (words) return (EFF[id] || '').replace(': ', ': <br>').replace(/(^|[ >+\-])(\d*)([cmpkd])(?=$|[ :,])/g, function (t, a, x, w) { return a + (x ? n(+x, G[w]) : a === '+' || a === ' ' ? GOODS[G[w]][1] : GOODS[G[w]][0]); });   // room for it: the same in words
  return (EFF[id] || '').replace(': ', ': <br>').replace(/(^|[ >+\-\d])([cmpkd])(?=$|[ :,])/g, function (t, a, w) { return a + icon({ c: 'coins', m: 'meals', p: 'people', k: 'crates', d: 'plans' }[w]); }); }
function trade(id, icon) { return effect(id, icon).replace(/^.*?<br>/, ''); }   // the same sign without the job's name: it stands on that job
function after(id, d, turn) { // what the card did to me. d = my changes {people, coins, meals, plans, crates, built, lost}
  if (d.lost && d.people < 0) return 'Closed. ' + n(-d.people, 'people') + ' gone.'; if (d.built) return d.moved ? n(d.moved, 'people') + ' moved in.' : d.built + ' is open.';
  if (d.people < 0) return (WHY[id] || (K[id] && K[id].kind === 'helper' ? '# lost to ' + K[id].name + '.' : LOST[turn % LOST.length])).replace('#', n(-d.people, 'people')); if (d.people > 0) return GOT[turn % GOT.length].replace('#', n(d.people, 'people'));
  var L = ['coins', 'meals', 'plans', 'crates'].filter(function (k) { return d[k]; }).map(function (k) { return (d[k] > 0 ? '+' : '-') + n(Math.abs(d[k]), k); }); return L.length ? L.join(', ') + '.' : 'Nothing for you this time.';
}
return { KIND: KIND, ACT: ACT, n: n, step: step, steps: steps, line: line, may: may, gain: gain, cost: cost, after: after, cap: cap, crate: CRATE, effect: effect, trade: trade, EFF: EFF };
})();

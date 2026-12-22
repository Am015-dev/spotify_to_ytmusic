// Mara's workbench (src/shop.js): state, repair, prize money, buying, fitting and the shelf. Run: node shop-test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const store = {}, beaten = {};
const X = vm.createContext({
  console, Math, Date, JSON,
  lsGet: k => (k in store ? store[k] : null),
  lsSet: (k, v) => { store[k] = String(v); },
  GXC: { progress: () => ({ ch: Object.keys(beaten).reduce((o, k) => { o[k] = { beaten: true }; return o; }, {}) }) }
});
['data', 'track', 'engine', 'ai', 'shop'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const run = code => vm.runInContext(code, X);
const saved = () => JSON.parse(store.rr_bench);

let fails = 0, n = 0;
const T = (name, got, want) => {
  n++;
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  if (!ok) console.log('  got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want) + ' :: ' + name);
  return ok;
};
const reset = () => { for (const k in store) delete store[k]; for (const k in beaten) delete beaten[k]; };
const regular = id => /^g\d+$/.test(id) && run('garageCards("regular")').indexOf(id) >= 0;

// ---- start: a new player with nothing saved
reset();
let b = run('benchLoad()');
T('start coins', b.coins, 0);
T('start own', b.own, ['g8', 'g13', 'g4']);
T('start fit', b.fit, ['g8', 'g13', 'g4']);
T('start shelf has 4', b.shelf.length, 4);
T('start shelf is regular', b.shelf.every(regular), true);
T('start shelf not owned', b.shelf.some(id => b.own.indexOf(id) >= 0), false);
T('start shelf no doubles', new Set(b.shelf).size, 4);
T('loading saves the state', saved().coins, 0);

// ---- repair: broken saves come back usable
reset();
store.rr_bench = '{not json';
b = run('benchLoad()');
T('bad json: own is the start set', b.own, ['g8', 'g13', 'g4']);
T('bad json: 4 on shelf', b.shelf.length, 4);

reset();
store.rr_bench = JSON.stringify({ coins: -5, own: ['g8', 'nope', 'g8', 'g99', 'g13'], fit: ['g4', 'g4', 'g1'], shelf: ['g8', 'zz'] });
b = run('benchLoad()');
T('repair: negative coins to 0', b.coins, 0);
T('repair: unknown and doubled ids dropped', b.own, ['g8', 'g13', 'g4']);
T('repair: fit kept only owned, no doubles, 3 long', b.fit, ['g4', 'g8', 'g13']);
T('repair: shelf has no owned card, 4 long', b.shelf.filter(id => b.own.indexOf(id) >= 0).length + b.shelf.length, 4);
T('repair: saved', saved().own, ['g8', 'g13', 'g4']);

reset();
store.rr_bench = JSON.stringify({ coins: 2, own: ['g1', 'g2', 'g3', 'g5'], fit: ['g1', 'g2'], shelf: ['g1', 'g2', 'g3', 'g4'] });
b = run('benchLoad()');
T('repair: fit filled from own to 3', b.fit, ['g1', 'g2', 'g3']);
T('repair: owned card not on shelf', b.shelf.indexOf('g1') < 0 && b.shelf.indexOf('g4') >= 0, true);

reset();
store.rr_bench = JSON.stringify({ coins: 5, own: ['g8', 'g13', 'g4', 'g5'], fit: ['g8', 'g13', 'g4'], shelf: ['g1', 'g2', 'g3', 'g6'] });
const good = run('benchLoad()');
T('valid save is kept as is', good.own.length + good.coins, 9);

// ---- pay: prize money and the new shelf
reset();
T('win gives 4', run('benchPay(1)'), 4);
T('second gives 3', run('benchPay(2)'), 3);
T('third gives 2', run('benchPay(3)'), 2);
T('later gives 1', run('benchPay(7)'), 1);
T('lost race gives 1', run('benchPay()'), 1);
b = saved();
T('coins add up', b.coins, 4 + 3 + 2 + 1 + 1);
T('shelf of 4 after paying', b.shelf.length, 4);

// ---- buy
reset();
b = run('benchLoad()');
const first = b.shelf[0];
T('too poor: buy refused', run('benchBuy(' + JSON.stringify(first) + ')'), false);
T('too poor: shelf unchanged', saved().shelf.indexOf(first) >= 0, true);
run('benchPay(1)'); // 4 coins
const shelf1 = saved().shelf.slice();
T('buy a shelf card', run('benchBuy(' + JSON.stringify(shelf1[0]) + ')'), true);
b = saved();
T('buy costs 3', b.coins, 1);
T('bought card is owned', b.own.indexOf(shelf1[0]) >= 0, true);
T('bought card left the shelf', b.shelf.indexOf(shelf1[0]) < 0, true);
T('not on the shelf: refused', run('benchBuy("g8")'), false);
T('not on the shelf: no coins taken', saved().coins, 1);
run('benchPay(1)');
T('buy the same id again: refused', run('benchBuy(' + JSON.stringify(shelf1[0]) + ')'), false);

// ---- fit: a tap on another part replaces the one fitted longest
reset();
b = run('benchLoad()');
const extra = saved().shelf[0];
run('benchPay(1)');
run('benchBuy(' + JSON.stringify(saved().shelf[0]) + ')');
const newcard = saved().own[3];
T('fit an owned card: replaces the longest fitted', run('benchFit("' + newcard + '")'), true);
b = saved();
T('fit order: longest first', b.fit, ['g13', 'g4', newcard]);
T('fitted card tapped again: nothing changes', run('benchFit("g13")'), false);
T('fit list unchanged by that tap', saved().fit, ['g13', 'g4', newcard]);
T('second fit replaces the longest again', run('benchFit("' + saved().own[0] + '")'), true);
T('own card fitted, g13 out', saved().fit, ['g4', newcard, saved().own[0]]);
T('fit no doubles', new Set(saved().fit).size, 3);
T('fit: tapping a fitted part does nothing', run('benchFit("g4")'), false);
T('fit: tapping an unowned card does nothing', run('benchFit("g5")'), false);
T('fit: still 3 in the car', saved().fit.length, 3);

// ---- shelf after journey race c9
reset();
T('set regular before c9', run('benchSet()'), 'regular');
beaten.c9 = true;
T('set all after c9', run('benchSet()'), 'all');
// after c9, a new shelf can contain advanced cards
let seenAdv = false;
for (let i = 0; i < 40 && !seenAdv; i++) { run('benchPay(1)'); seenAdv = saved().shelf.some(id => run('garageCards("all")').indexOf(id) >= 0 && Number(id.slice(1)) > 17); }
T('after c9 an advanced card can appear on the shelf', seenAdv, true);
delete beaten.c9;
reset();
let onlyRegular = true;
for (let i = 0; i < 20; i++) { run('benchPay(1)'); if (!saved().shelf.every(regular)) onlyRegular = false; }
T('before c9 the shelf is regular only', onlyRegular, true);

console.log(fails ? 'FAIL shop-test: ' + fails + ' of ' + n + ' checks' : 'PASS shop-test: ' + n + ' checks');
process.exit(fails ? 1 : 0);

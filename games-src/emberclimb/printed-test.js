// data against content/printed-*.json (numbers checked against pictures of the printed pieces, 27 Dec). node printed-test.js [--write]
const fs = require('fs'), path = require('path'), cp = require('child_process'); cp.execFileSync('python3', [path.join(__dirname, 'build.py')], { stdio: 'ignore' });
const EC = require('./core.js'), E = EC.E, D = EC.D, J = JSON.stringify;
const face = (id, u) => { const e = E.eff({ id, u }); return { cost: e.cost, ops: e.ops, flags: e.fl, text: E.lines(e, 0).join(' ') }; };
const pick = (o, ks) => ks.reduce((a, k) => (o[k] !== undefined && (a[k] = o[k]), a), {});
const own = o => Object.keys(o).filter(k => !o[k].box && o[k].pub !== 0 && !o[k].story);
const now = {
  'printed-cards': D.ORDER.filter(id => !D.CARDS[id].box && 'wsman'.includes(D.CARDS[id].hero) || D.CARDS[id].hero === 'z').map(id => Object.assign({ key: id, copies: D.CARDS[id].n, base: face(id, 0) }, Object.keys(D.CARDS[id].up || {}).length ? { upgraded: face(id, 1) } : {})),
  'printed-items': [].concat(own(D.RELICS).map(k => Object.assign({ key: k, price: D.RELICS[k].p, effect: D.RELICS[k].t || D.RELICS[k].txt })), own(D.POTIONS).map(k => Object.assign({ key: k, price: D.POTIONS[k].p, copies: D.POTIONS[k].n, effect: D.POTIONS[k].t || D.POTIONS[k].txt })),
    D.BLESS.map((b, i) => ({ key: 'blessing-' + (i + 1), options: b.o.map(o => o.t) })), own(D.EVENTS).map(k => ({ key: k, options: D.EVENTS[k].o.map(o => pick(o, ['t', 'do', 'cost', 'need', 'roll', 'pre', 'two'])) }))),
  'printed-foes': own(D.ENEMIES).map(k => Object.assign({ key: k }, pick(D.ENEMIES[k], ['act', 'hp', 'pat', 'pat2', 'A', 'vr'])))
};
let bad = 0, n = 0;
for (const [f, rows] of Object.entries(now)) {
  const file = path.join(__dirname, 'content', f + '.json'), got = rows.map(r => J(r));
  if (process.argv.includes('--write')) { fs.writeFileSync(file, '{"source":"photo","rows":[\n' + got.join(',\n') + '\n]}\n'); continue; }
  const want = JSON.parse(fs.readFileSync(file)).rows.map(r => J(r));
  n += want.length; for (let i = 0; i < Math.max(got.length, want.length); i++) if (got[i] !== want[i]) { bad++; console.log('FAIL', f, (rows[i] || {}).key, got[i], '!=', want[i]); break; }
}
console.log(bad ? 'PRINTED TEST FAIL' : 'PRINTED TEST PASS (' + n + ' rows)'); process.exit(bad ? 1 : 0);

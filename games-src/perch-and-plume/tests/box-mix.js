// The decks of the add-on boxes against the published ones, counted (tests/box-counts.json: a public card table, 22 Dec 2026).   node tests/box-mix.js
const PP = require('../src/engine.js'), XK = require('../src/engine-x.js').K, W = require('./box-counts.json'); let bad = 0;
const C = (l, f) => l.reduce((o, b) => { const k = String(f(b)); o[k] = (o[k] || 0) + 1; return o; }, {}), sort = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
Object.keys(W).forEach(box => {
  const l = PP.DATAX[box].birds, got = { birds: l.length, colour: C(l, b => PP.power(b.id).col || 'none'), habitats: C(l, b => b.h), nest: C(l, b => b.nest), eggs: C(l, b => b.e), points: C(l, b => b.p), pieces: C(l, b => b.c.length),
    food: ['grub', 'seed', 'fish', 'berry', 'rodent', 'nectar', '*'].reduce((o, f) => { const n = l.filter(b => b.c.some(s => s.split('|').includes(f))).length; if (n) o[f] = n; return o; }, {}), beak: C(l, b => b.bk), flightless: l.filter(b => b.fl).length,
    hunters: l.filter(PP.isHunter).length, flock: l.filter(b => PP.bonusHit('flock-friend', b, null)).length, wings30: l.filter(b => !b.fl && b.ws <= 30).length, wings65: l.filter(b => !b.fl && b.ws > 65).length, bonusBirds: l.filter(b => (XK[b.pw] || {}).bonus).length };
  Object.keys(W[box]).forEach(k => { const w = W[box][k], g = got[k]; if (typeof w === 'object' ? sort(w) !== sort(g) : w !== g) { bad++; console.log('DIFFERENT ' + box + ' ' + k + ': published ' + JSON.stringify(w) + ' ours ' + JSON.stringify(g)); } });
  l.forEach(b => { if (!XK[b.pw] && !/^[a-z]/.test(b.pw || 'z')) { bad++; console.log('no power ' + b.id); } });
});
console.log((bad ? 'FAIL' : 'PASS') + ' box-mix: ' + Object.keys(W).map(k => k + ' ' + PP.DATAX[k].birds.length + ' birds, ' + PP.DATAX[k].bonus.length + ' bonus cards, ' + PP.DATAX[k].goals.length + ' goals').join('; ')); process.exit(bad ? 1 : 0);

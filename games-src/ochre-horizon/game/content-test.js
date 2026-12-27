// The card data against content/ (the facts read from the printed pieces). node game/content-test.js
const fs = require('fs'), path = require('path'), R = (f) => require(path.join('..', f));
const ext = R('data/ext.json'), L = R('game/src/lone-data.js'), by = {};
R('data/cards.json').concat(R('data/corps.json')).forEach(c => { by[c.id] = c; });
Object.values(ext).forEach(b => Object.values(b).forEach(l => Array.isArray(l) && l.forEach(c => { if (c && c.id) by[c.id] = c; })));
Object.entries(L.BOARD).forEach(([m, t]) => { by['board-' + m] = { tracks: t.map(([tag, spaces]) => ({ tag, spaces })) }; });
Object.entries(L.BONUS).concat(Object.entries(L.CORP)).forEach(([k, c]) => { by[k] = c; });
const KEYS = ['cost', 'mc', 'tags', 'req', 'vp', 'res', 'play', 'start', 'first', 'action', 'effect', 'safe', 'up', 'now', 'tracks', 'at', 'gen', 'want'];
let n = 0; const bad = [];
for (const box of ['base', 'x1', 'x3', 'x4', 'x5', 'x6', 'x7', 'x11']) {
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content', box + '.json'))).cards.forEach(f => {
    if (!f.source || f.kind === 'map' || !('copies' in f)) return; const c = by[f.key]; if (!c) { if (/^(company|bonus|rival|starting|event|auto|active)/.test(f.kind)) bad.push(f.key + ' missing'); return; }
    n++; KEYS.forEach(k => { if (k in f && JSON.stringify(f[k]) !== JSON.stringify(c[k])) bad.push(f.key + ' ' + k); });
  });
}
const hf5 = by.hf5; if (hf5.mc !== 45 || hf5.start[0].n !== 3) bad.push('hf5 45 + 3');
console.log(n + ' entries compared, ' + bad.length + ' differ'); if (bad.length) { console.log(bad.slice(0, 20).join('\n')); process.exit(1); }

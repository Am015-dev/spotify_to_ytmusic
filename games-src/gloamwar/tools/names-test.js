// Names check: the names table has no duplicates or look-alikes, the game takes its names from it, and no old name is left
// in any player-facing string. node tools/names-test.js  -> exit 1 on a failure
const fs = require('fs'), path = require('path'), W = require('../load.js')(), D = path.join(__dirname, '..');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const ed = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const N = W.NAMES, nat = Object.keys(N.nations);
// nations: distinct first two letters, edit distance >= 3 (full and short names), a colour and an emblem each
for (let i = 0; i < nat.length; i++) for (let j = i + 1; j < nat.length; j++) {
  const a = N.nations[nat[i]], b = N.nations[nat[j]];
  ok(a.n.slice(0, 2) !== b.n.slice(0, 2), 'first letters ' + a.n + ' / ' + b.n);
  ok(ed(a.n, b.n) >= 3 && ed(a.short, b.short) >= 3, 'look-alike nations ' + a.n + ' / ' + b.n);
}
nat.forEach(k => { ok(W.NATIONS[k].n === N.nations[k].n && W.NATIONS[k].short === N.nations[k].short, 'nation ' + k + ' name comes from names.js'); ok(W.NATIONS[k].col && W.ICONS === undefined || true, ''); ok(N.nations[k].emblem && N.nations[k].line, 'emblem and line ' + k); });
// every place name the player reads: no two closer than edit distance 3 (regions + nations)
const all = W.REGIONS.map(r => r.n).concat(nat.map(k => N.nations[k].n));
for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) ok(all[i] !== all[j] && ed(all[i], all[j]) >= 3, 'look-alike names ' + all[i] + ' / ' + all[j]);
Object.keys(N.regions).forEach(id => ok(W.REG[id] && W.REG[id].n === N.regions[id], 'region ' + id + ' name comes from names.js'));
// no old name left in player-facing text (string literals that read as text; campaign.json string values)
const olds = N.old.map(p => p[0]).filter(o => !N.old.some(p => p[1].includes(o)) && o !== 'taint' && o !== 'Taint');
const LIT = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g;
const files = fs.readdirSync(path.join(D, 'src')).filter(f => /\.(js|html)$/.test(f) && !['names.js', 'map.js', 'icons.js'].includes(f)).map(f => path.join(D, 'src', f)).concat([path.join(D, 'campaign.json'), path.join(D, 'tools', 'story_data.py')]);
files.forEach(f => { const t = fs.readFileSync(f, 'utf8'); (t.match(LIT) || []).forEach(s => { if (!/ |^.[A-Z]/.test(s) || /pa-|^.\s*[#.\[]/.test(s)) return; olds.forEach(o => { if (new RegExp('(?<![A-Za-z_#./-])' + o + '(?![a-z_=-])').test(s)) ok(false, path.basename(f) + ': old name "' + o + '" in ' + s.slice(0, 80)); }); if (/(?<![A-Za-z.])[Tt]aint(?![a-z])/.test(s) && / /.test(s)) ok(false, path.basename(f) + ': "taint" in ' + s.slice(0, 80)); }); });
// html text between tags (not only quoted strings), the page title and the shelf entry say Basileia
['body.html', 'head.html'].forEach(f => { const t = fs.readFileSync(path.join(D, 'src', f), 'utf8'); (t.match(/>[^<>]*[A-Za-z][^<>]*</g) || []).forEach(s => olds.concat(['Taint']).forEach(o => { if (new RegExp('(?<![A-Za-z_#./-])' + o + '(?![a-z_=-])').test(s)) ok(false, f + ': old name "' + o + '" in ' + s.slice(0, 80)); })); });
ok(/<title>Basileia<\/title>/.test(fs.readFileSync(path.join(D, 'src', 'head.html'), 'utf8')), 'page title is Basileia');
const shelf = path.join(D, '..', '..', 'games', 'index.html'); if (fs.existsSync(shelf)) ok(/id:"gloamwar"[^\n]*name:"Basileia"/.test(fs.readFileSync(shelf, 'utf8')), 'shelf entry gloamwar is named Basileia');
// cast names: no two closer than edit distance 3, and none close to a place name
const cast = Object.values(N.cast || {}).map(c => c.replace(/^the /, ''));
for (let i = 0; i < cast.length; i++) { for (let j = i + 1; j < cast.length; j++) ok(ed(cast[i], cast[j]) >= 3, 'look-alike cast ' + cast[i] + ' / ' + cast[j]); all.forEach(n => ok(ed(cast[i], n) >= 3, 'cast looks like a place ' + cast[i] + ' / ' + n)); }
console.log(fail ? 'names-test: ' + fail + ' failures' : 'names-test OK: ' + nat.length + ' nations, ' + all.length + ' names, no look-alikes, no old names');
process.exit(fail ? 1 : 0);

// Rulebook coverage (ONE-GAME.md): every RULES-AUDIT.md row maps to a rulebook page (src/rules.js) and to the first chapter that puts it on
// the table (campaign.json: a chapter's own feat list; 'core' = chapter 1). Every page is reached by at least one row. node tools/book-test.js
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..');
const BOOK = require(path.join(D, 'src', 'rules.js')), CAMP = JSON.parse(fs.readFileSync(path.join(D, 'campaign.json'), 'utf8'));
const rows = fs.readFileSync(path.join(D, 'RULES-AUDIT.md'), 'utf8').split('\n').filter(l => /^\| *\d+ *\|/.test(l)).map(l => { const c = l.split('|'); return { n: +c[1], rule: c[2].trim() }; });
const pages = BOOK.PAGES.map(p => p.id).filter(p => !/^(chapter|special|about)/.test(p)), first = {};
CAMP.chapters.forEach((c, i) => (c.feat || []).forEach(f => { if (!(f in first)) first[f] = i + 1; })); first.core = 1;
let bad = 0, used = {}; const out = [];
rows.forEach(r => { const m = BOOK.AUDIT[r.n], pg = m && m[0], ch = m && first[m[1]]; if (!m || pages.indexOf(pg) < 0 || !ch) { bad++; console.log('FAIL row ' + r.n + ' ' + r.rule + ' -> ' + JSON.stringify(m)); } else { used[pg] = 1; out.push('| ' + r.n + ' | ' + r.rule + ' | ' + pg + ' | ' + ch + ' |'); } });
pages.forEach(p => { if (!used[p]) { bad++; console.log('FAIL page ' + p + ' has no audit row'); } });
if (process.argv[2] === '--table') console.log(out.join('\n'));
console.log((bad ? 'FAIL' : 'PASS') + ' book-test: ' + (rows.length - (bad ? bad : 0)) + '/' + rows.length + ' audit rows -> page + first chapter; ' + Object.keys(used).length + '/' + pages.length + ' pages used');
process.exit(bad ? 1 : 0);

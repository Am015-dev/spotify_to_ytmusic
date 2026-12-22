// Second check of the extra boxes: our cards (ext.json, first source) against plain facts taken by script from another public list
// (published-ext.json: kind, price, tags, printed points, requirement). node data/compare-ext.js (exit 1 on a difference)
const ext = require('./ext.json'), pub = require('./published-ext.json'), by = {}, diff = [];
Object.values(ext).forEach(b => b.cards.concat(b.openers).forEach(c => by[c.id] = c));
const nums = s => (String(s).match(/\d+/g) || []).map(Number);
function reqNums(q) { const o = []; for (const k in q || {}) { const v = q[k]; if (k === 'tags' || k === 'prod') for (const t in v) { if (v[t] > 1 || k !== 'tags') o.push(v[t]); } else if (typeof v === 'object') for (const m in v) o.push(Math.abs(v[m])); else if (typeof v === 'number' && v > 1) o.push(v); } return o.sort((a, b) => a - b); }
let same = 0;
pub.forEach(p => {
  const c = by[p.id], bad = []; if (!c) { diff.push(p.id + ' missing'); return; }
  if (c.type !== p.type) bad.push('kind ' + c.type + ' / ' + p.type); if (c.type !== 'opener' && c.cost !== p.cost) bad.push('price ' + c.cost + ' / ' + p.cost);
  const T = c.tags.slice().sort().join(); if (T !== p.tags.join()) bad.push('tags ' + T + ' / ' + p.tags);
  if (/^-?\d+$/.test(p.pts) ? c.vp !== +p.pts : !p.pts && typeof c.vp === 'number') bad.push('points ' + JSON.stringify(c.vp) + ' / ' + p.pts);
  if (!!c.req !== !!p.req && c.type !== 'opener') bad.push('requirement ' + JSON.stringify(c.req) + ' / ' + p.req);
  else if (c.req && /^(party|chair|coup|leads)/.test(p.req)) { const r = c.req.party ? 'party ' + c.req.party : Object.keys(c.req)[0]; if (r !== p.req) bad.push('requirement ' + r + ' / ' + p.req); }
  else if (c.req && nums(p.req).filter(n => n > 1).length) { const a = reqNums(c.req).filter(n => n > 1).join(), b = nums(p.req).filter(n => n > 1).sort((x, y) => x - y).join(), b2 = nums(p.req.replace(/O2/g, '')).filter(n => n > 1).sort((x, y) => x - y).join(); if (a !== b && a !== b2) bad.push('requirement ' + a + ' / ' + p.req); }
  if (bad.length) diff.push(p.id + ' ' + bad.join('; ')); else same++;
});
if (require.main === module) { console.log(same + ' of ' + pub.length + ' extra cards the same in the second list'); if (diff.length) { console.log(diff.join('\n')); process.exit(1); } }
module.exports = { same, diff };

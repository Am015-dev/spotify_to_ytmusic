// Rewrites the region table in INTERFACE.md from the data (map.js, names.js, SETUP). node tools/interface.js
const fs = require('fs'), path = require('path'), W = require('../load.js')(), F = path.join(__dirname, '..', 'INTERFACE.md');
const rows = W.REGIONS.slice().sort((a, b) => (a.nat || 'zz').localeCompare(b.nat || 'zz') || (a.set || 'z').localeCompare(b.set || 'z') || a.id.localeCompare(b.id)).map(r => {
  const s = W.SETUP[r.id] ? Object.values(W.SETUP[r.id])[0].join('/') : '';
  return '| `' + r.id + '` | ' + r.n + ' | ' + (r.nat || '-') + ' | ' + (r.set || '-') + ' | ' + s + ' | ' + Math.round(r.x / W.MAPW * 100) + ',' + Math.round(r.y / W.MAPH * 100) + (r.coast ? ' sea' : '') + ' | ' + r.adj.join(' ') + ' |'; });
const t = fs.readFileSync(F, 'utf8'), a = '<!-- regions -->', b = '<!-- /regions -->';
fs.writeFileSync(F, t.slice(0, t.indexOf(a) + a.length) + '\n| id | name | nation | kind | start r/e/l | place x,y % | open borders to |\n|---|---|---|---|---|---|---|\n' + rows.join('\n') + '\n' + t.slice(t.indexOf(b)));

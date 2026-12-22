// One-off (22 Dec): carries the chapters from the old map to the published board. Settlements keep their id; every other place becomes the region of the
// same kind whose distances to that chapter's settlements fit best. node tools/chapters-remap.js <old map.js>
const fs = require('fs'), path = require('path'), F = path.join(__dirname, '..', 'campaign.json'), raw = fs.readFileSync(F, 'utf8'), C = JSON.parse(raw), N = require('../load.js')(), O = {};
new Function('o', fs.readFileSync(process.argv[2], 'utf8') + ';o.R=REGIONS')(O);
const mk = R => { const M = Object.fromEntries(R.map(r => [r.id, r])), D = {}; R.forEach(r => { const d = { [r.id]: 0 }, q = [r.id]; while (q.length) { const c = q.shift(); M[c].adj.forEach(a => { if (d[a] == null) { d[a] = d[c] + 1; q.push(a); } }); } D[r.id] = d; }); return { M, D }; };
const o = mk(O.R), n = mk(N.REGIONS), stays = id => o.M[id] && n.M[id] && o.M[id].set && n.M[id].set && o.M[id].nat === n.M[id].nat, names = N.NAMES.regions; let moved = 0;
C.chapters.forEach(ch => {
  const ids = new Set(), walk = x => { if (typeof x === 'string') { if (o.M[x]) ids.add(x); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; walk(ch);
  const keep = [...ids].filter(stays), map = {}, used = new Set(keep), goal = JSON.stringify(ch.goal || '');
  [...ids].filter(x => !stays(x)).forEach(x => {
    const town = o.M[x].set && goal.includes('"' + x + '"'), pool = N.REGIONS.filter(r => !used.has(r.id) && (town ? r.set === 'town' && r.nat === o.M[x].nat : !r.set && (r.nat === o.M[x].nat || !r.nat)));
    const ref = keep.concat(Object.keys(map)), best = pool.map(r => [ref.reduce((t, k) => { const a = o.D[x][k], b = n.D[r.id][map[k] || k]; return t + Math.abs(a - b) / (1 + a * .6); }, 0) + (r.nat === o.M[x].nat ? 0 : .3), r.id]).sort((a, b) => a[0] - b[0])[0];
    map[x] = best[1]; used.add(best[1]); });
  const put = x => { if (typeof x === 'string') { if (map[x]) { moved++; return map[x]; } let s = x; const L = Object.keys(map).filter(k => names[k] !== names[map[k]]); L.forEach((k, i) => { s = s.split(names[k]).join('\u0001' + i + '\u0002'); }); L.forEach((k, i) => { s = s.split('\u0001' + i + '\u0002').join(names[map[k]]); }); return s; } if (Array.isArray(x)) return x.map(put); if (x && typeof x === 'object') { const y = {}; for (const k in x) y[map[k] || k] = put(x[k]); return y; } return x; };
  Object.assign(ch, put(ch));
});
fs.writeFileSync(F, JSON.stringify(C, null, 1) + (raw.endsWith('\n') ? '\n' : '')); console.log('moved', moved, 'places in', C.chapters.length, 'chapters');

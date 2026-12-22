// Builds src/map.js from tools/borders.json: the published board's 105 regions, their borders, coasts, lakes and mountain walls (own names, own line).
// borders.json: j = junctions, e = [region, region or '', kind, from, to, points between]; kind n open border, b mountain wall (never crossed), c coast, l lake shore, o edge of the board.
// Two regions are neighbours when they share at least one open border. node tools/genmap.js
const fs = require('fs'), path = require('path'), B = JSON.parse(fs.readFileSync(path.join(__dirname, 'borders.json'), 'utf8'));
// settlements and nations as printed: id: nation[:kind]
const SET = {
  sailhaven: 'gr:strong', lanternvale: 'gr:strong', silverbough: 'gr:strong', oakthrone: 'gr:strong',
  hammerdeep: 'df:strong', westdelve: 'df:town', ironreach: 'df:town', kellcrag: 'df',
  citadel: 'au:strong', seawatch: 'au:strong', brinemouth: 'au:city', lampfield: 'au:town', mossdale: 'au:town', oxendale: 'au', teaselwick: 'au', marrowmere: 'au', crossing: ':fort',
  thistledown: 'hl:city', brightwater: 'hl:city', kettlecross: 'hl:town', ferrystone: 'hl:town', northmarch: 'hl', wrenhollow: 'hl', frostdowns: 'hl', tansytor: 'hl',
  shieldkeep: 'va:strong', hallowmead: 'va:city', fords: 'va:fort', windmere: 'va:town', nabbrook: 'va:town', emberholt: 'va',
  corvel: 'cv:strong', nbrass: 'cv:town', sbrass: 'cv:town', ravenreach: 'cv',
  spire: 'pt:strong', gallowmere: 'pt:strong', wraithpass: 'pt:strong', blackgate: 'pt:strong', hollowdeep: 'pt:strong', cragmaw: 'pt:strong', coldmoor: 'pt:city', ashfields: 'pt:town', cinderplain: 'pt', bleakmoor: 'pt', emberwaste: 'pt',
  dunesreach: 'sh:city', saltfang: 'sh:strong', khazmar: 'sh:town', redsand: 'sh:town', steppegate: 'sh:town', ironwold: 'sh', saltreach: 'sh' };
// our own hand on the line: every border gets the same small bends for both of its regions
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const line = B.e.map(e => { const P = [B.j[e[3]], ...e[5], B.j[e[4]]], o = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(d / 26); for (let k = 1; k <= n; k++) { const t = k / (n + 1), s = (rnd() - .5) * Math.min(7, d / 8); o.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / d * s, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / d * s]); } o.push(b); } return o; });
const chain = (idx) => {   // border pieces -> one closed ring
  const es = idx.slice(), f = es.shift(), ring = line[f].slice(); let end = B.e[f][4];
  while (es.length) { const i = es.findIndex(k => B.e[k][3] === end || B.e[k][4] === end); if (i < 0) throw new Error('open border at ' + end); const k = es.splice(i, 1)[0], fw = B.e[k][3] === end, L = fw ? line[k] : line[k].slice().reverse(); end = fw ? B.e[k][4] : B.e[k][3]; ring.push(...L.slice(1)); }
  if (end !== B.e[f][3]) throw new Error('open ring'); ring.pop(); return ring.map(p => p.map(v => Math.round(v))); };
const of = {}; B.e.forEach((e, k) => [e[0], e[1]].forEach(r => { if (r) (of[r] = of[r] || []).push(k); }));
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const away = (P, x, y) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot((x - a[0] - t * dx) * .8, y - a[1] - t * dy)); } return m; };
const regions = Object.keys(of).map(id => {
  const poly = chain(of[id]), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), adj = [...new Set(of[id].filter(k => B.e[k][2] === 'n').map(k => B.e[k][0] === id ? B.e[k][1] : B.e[k][0]))]; let at = B.at[id], best = -1;
  if (!at) for (let x = Math.min(...xs); x <= Math.max(...xs); x += 4) for (let y = Math.min(...ys); y <= Math.max(...ys); y += 4) if (inside(poly, x, y)) { const d = away(poly, x, y); if (d > best) { best = d; at = [x, y]; } }
  const [nat, set] = (SET[id] || '').split(':'); return { id, n: id, x: Math.round(at[0]), y: Math.round(at[1]), nat: nat || null, set: set || null, coast: of[id].some(k => B.e[k][2] === 'c') ? 1 : 0, poly, adj }; });
// the shore: every piece that borders no second region, minus the inner lake
const coast = chain(B.e.map((e, k) => k).filter(k => /[co]/.test(B.e[k][2]))), lake = chain(B.e.map((e, k) => k).filter(k => B.e[k][2] === 'l'));
const mountains = []; B.e.forEach((e, k) => { if (e[2] === 'b') { const m = mountains.find(q => q.b === e[3] || q.b === e[4]); if (m) { const L = m.b === e[3] ? line[k] : line[k].slice().reverse(); m.pts.push(...L.slice(1)); m.b = m.b === e[3] ? e[4] : e[3]; } else mountains.push({ b: e[4], pts: line[k].slice() }); } });
const rivers = B.rivers.map(([n, js]) => ({ n, pts: js.slice(1).reduce((o, b, i) => { const a = js[i], k = B.e.findIndex(e => e[3] === a && e[4] === b || e[3] === b && e[4] === a); if (k < 0) return o.concat([B.j[b]]); return o.concat((B.e[k][3] === a ? line[k] : line[k].slice().reverse()).slice(1)); }, [B.j[js[0]]]).map(p => p.map(Math.round)) }));
const J = JSON.stringify;
fs.writeFileSync(path.join(__dirname, '..', 'src', 'map.js'), '/* GENERATED by tools/genmap.js from tools/borders.json (do not edit by hand). The board: ' + regions.length + ' regions; adj = regions that share an open border; coast = lies on the great sea. */\n' +
  `var MAPW=${B.w},MAPH=${B.h};\nvar COAST=${J(coast)};\nvar LAKES=${J([lake, B.lake])};\nvar MOUNTAINS=${J(mountains.map(m => ({ n: '', pts: m.pts.map(p => p.map(Math.round)) })))};\nvar RIVERS=${J(rivers)};\nvar KILN=${J(B.kiln)},ROAD0=${J(B.road)};\nvar REGIONS=${J(regions)};\n`);
const cnt = {}; regions.forEach(r => { if (r.set) cnt[(r.nat || '-') + ':' + r.set] = (cnt[(r.nat || '-') + ':' + r.set] || 0) + 1; }); console.log(regions.length, 'regions', J(cnt), 'open borders', regions.reduce((a, r) => a + r.adj.length, 0) / 2);

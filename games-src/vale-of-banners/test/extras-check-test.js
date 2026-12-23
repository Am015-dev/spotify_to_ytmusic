// Independent check of the add-ons. Written from the public rule texts, not from the engine: numbers are typed in, points and pieces are counted a second time.
//   node test/extras-check-test.js [random mixes = 100]     every switch alone, every pair, all, none and random mixes, 2 games each of random legal moves for 1, 2, 3 and 4 players
const cp = require('child_process'), os = require('os'), VB = require('../load.js')(), CPU = Math.min(4, os.cpus().length), RND = +process.argv[2] || 100, me = process.argv[3];
let bad = 0, n = 0; const is = (t, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL ' + t + ': want ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); } };
const cnt = (a, f) => a.filter(f).length, sum = a => a.reduce((x, y) => x + y, 0), SIZE = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45], SEASON = [10, 8, 6, 4, 2], TREE = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
const table = (box, o) => { const G = VB.newGame(Object.assign({ n: 2, seed: 7, box }, o)); G.order = [...Array(G.n).keys()]; G.ti = 0; G.P.forEach(p => { p.dice = [1, 1]; p.used = [false, false]; p.workers = 0; p.silver = 0; p.goods = {}; if (!p.stew) p.store = []; }); return G; };
const go = (G, f) => { const m = typeof f === 'function' ? VB.validMoves(G).find(f) : f, r = m && VB.performMove(G, m); if (!r || !r.ok) { if (me === undefined) { bad++; console.log('FAIL not allowed: ' + (JSON.stringify(m) || f)); return []; } throw Error('not allowed: ' + (JSON.stringify(m) || f)); } return r.ev; };
let id = 0; const T = (t, k, x) => Object.assign({ id: 'z' + id++, t }, k ? { k } : {}, x);

function rows() {
  const P = b => VB.boxPool(b), one = (b, k) => cnt(P(b), x => x.k === k);
  is('x2 pieces', [P({ x2: 1 }).length, cnt(P({ x2: 1 }), x => x.b), one({ x2: 1 }, 'k27'), one({ x2: 1 }, 'k28'), one({ x2: 1 }, 'hoist'), one({ x2: 1 }, 'flock')], [4, 2, 1, 1, 1, 1]);
  is('x5 pieces: 6 halls in the building bag, 1 lore, 2 in the back lane', [P({ x5: 1 }).length, cnt(P({ x5: 1 }), x => x.k === 'pale' && !x.b), cnt(P({ x5: 1 }), x => x.k === 'pale' && x.b), one({ x5: 1 }, 'k29')], [9, 6, 2, 1]);
  is('x8: 12 tiles of 3 spaces; 5, 4, 3 a player', [VB.ROAD.length, cnt(VB.ROAD, x => x.length === 3), [2, 3, 4].map(k => VB.newGame({ n: k, seed: 1, box: { x8: 1 } }).P[0].road.length)], [12, 12, [5, 4, 3]]);
  is('x11 on the stalls', [2, 3, 4].map(k => Object.values(VB.newGame({ n: k, seed: 1, box: { x11: 1 } }).crests).map(x => x.length)), [[1, 1, 1, 1, 1, 1], [1, 2, 1, 2, 1, 2], [2, 2, 2, 2, 2, 2]]);
  is('x11 points: 6 of 12, 6 of 8, 6 of 4', VB.CRESTS.slice(1).map(x => x[0]), [12, 12, 12, 12, 12, 12, 8, 8, 8, 8, 8, 8, 4, 4, 4, 4, 4, 4]);
  is('x13 pieces', [VB.treePool([]).length, 51 - VB.treePool([0]).length, 51 - VB.treePool([0, 1]).length], [51, 16, 29]);
  is('x13 trees', VB.TREEPTS, TREE);
  is('estates: 4 keeps, 3 mines, 6 lore, 12 buildings, 6 pastures, 6 barges', VB.MAPS.filter(m => m && m.box !== 'x9').every(m => 'castle4 mine3 know6 bld12 pas6 ship6' === ['castle', 'mine', 'know', 'bld', 'pas', 'ship'].map(c => c + m.COLCOUNT[c]).join(' ')), true);
  is('team estate twice as many, one keep shared', VB.MAPS.filter(m => m && m.box === 'x9').map(m => m.CELLS.length), [73, 73]);

  /* x6: a waystation makes the field one larger, one in a field, any colour */
  { const G = table({ x6: 1 }), p = G.P[0], M = VB.MAPS[0], r = M.REGIONS.find(x => x.cells.length === 3 && x.col !== 'castle'); r.cells.slice(1).forEach(c => { p.estate[c] = T(r.col, r.col === 'bld' ? 'inn' : 'k2'); }); p.store = [T('way')]; p.dice = [M.CELLS[r.cells[0]].num, 1]; const ev = go(G, m => m.k === 'place' && m.cell === r.cells[0]); is('x6 field of 3 pays as 4, plus the season', ev.filter(e => e.why === 'region').map(e => e.n), [SIZE[4] + 10]); is('x6 has no effect', G.pend.length + p.silver + p.workers, 0); }
  { const G = table({ x6: 1 }); is('x6 one beside the lane each season', G.way, 1); }

  /* x9: the team begins with 2 silver, 3 crates, 3 or 5 workers; A1 B1 A2 B2 */
  { const G = VB.newGame({ n: 4, seed: 3, box: { x9: 1 } }), a = G.order[0] % 2; is('x9 start', [G.P[0].silver, sum(Object.values(G.P[0].goods)), G.P[a].workers, G.P[1 - a].workers, G.order.map(s => s % 2 === a)], [2, 3, 3, 5, [true, false, true, false]]); }
  { const G = table({ x9: 1, x11: 1 }, { n: 4 }), lore = T('know', 'k3'); [1, 3].forEach(s => { G.P[s].estate[0] = lore; }); G.crests = { 1: [6], 2: [], 3: [], 4: [], 5: [], 6: [] }; go(G, m => m.k === 'crest'); go(G, { k: 'copy', p: 1 }); go(G, { k: 'end' }); for (let i = 0; i < 40 && VB.actor(G) !== 2; i++) go(G, m => m.k === 'workers' || m.k === 'end'); go(G, m => m.k === 'workers'); is('x9 + x11 borrowed lore stays when the partner plays', [!!G.P[0].know.saleSil, !!G.P[2].know.saleSil], [true, true]); }

  /* x10: 1 silver, 2 workers, 3 crates, target 50; a barge empties all stalls; the points of the tile come before those of its field */
  { const G = VB.newGame({ n: 1, seed: 3, box: { x10: 1 } }), p = G.P[0]; is('x10 start', [p.silver, p.workers, sum(Object.values(p.goods)), p.target], [1, 2, 3, 50]); }
  for (const lore of [0, 1]) { const G = table({ x10: 1 }, { n: 1 }), p = G.P[0], M = VB.mapOf(p), c = M.CELLS.find(x => x.col === 'ship'); if (lore) p.know.ship2 = true; p.estate[c.nb[0]] = T('wild'); p.store = [T('ship')]; p.dice = [c.num, c.num]; G.goodsAt = { 1: [1], 2: [], 3: [], 4: [2, 3], 5: [], 6: [] }; go(G, m => m.k === 'place' && m.cell === c.i); go(G, { k: 'ship', v: 1 }); is('x10 barge: no crate stays on a stall' + (lore ? ' (Twin Moorings, neighbours empty)' : ''), sum(Object.values(G.goodsAt).map(x => x.length)), 0); }
  { const G = table({ x10: 1, x11: 1 }, { n: 1 }), p = G.P[0], c = VB.mapOf(p).CELLS.find(x => x.col === 'ship'); p.cr = { 5: 0 }; p.estate[c.nb[0]] = T('wild'); p.store = [T('ship')]; p.dice = [c.num, c.num]; G.goodsAt = { 1: [1], 2: [1], 3: [], 4: [2], 5: [], 6: [] }; go(G, m => m.k === 'place' && m.cell === c.i); go(G, { k: 'kind', v: 1 }); go(G, { k: 'ship', v: 4 }); is('x10 + crest 5: one kind from every stall and one stall', p.goods, { 1: 2, 2: 1 }); }
  { const G = table({ x10: 1 }, { n: 1 }), p = G.P[0], M = VB.mapOf(p), r = M.REGIONS.find(x => x.col === 'pas'), c = M.CELLS[r.cells[0]]; r.cells.slice(1).forEach(x => { p.estate[x] = T('wild'); }); p.estate[c.nb.find(x => !r.cells.includes(x))] = T('wild'); p.vp = 46; p.store = [T('pas', 'sheep', { n: 4 })]; p.dice = [c.num, c.num]; go(G, m => m.k === 'place' && m.cell === c.i); is('x10: 4 animals reach 50 first', [p.vp, p.target, G.pend[G.pend.length - 1].t], [0, 45, 'castle']); go(G, { k: 'skip' }); is('x10: then the field', p.vp, SIZE[r.cells.length] + 10); }

  /* x11: whose lore is borrowed may be decided later */
  { const G = table({ x11: 1 }, { n: 3 }); G.P[2].estate[0] = T('know', 'k14'); G.crests = { 1: [6], 2: [], 3: [], 4: [], 5: [], 6: [] }; go(G, m => m.k === 'crest'); go(G, { k: 'skip' }); is('x11 crest 6: still open', cnt(VB.validMoves(G), m => m.k === 'copy'), 2); go(G, { k: 'copy', p: 2 }); is('x11 crest 6: chosen later', [G.P[0].know.wk4, cnt(VB.validMoves(G), m => m.k === 'copy')], [true, 0]); }
  { const G = table({ x11: 1 }), p = G.P[0]; p.cr = { 9: 0 }; p.goods = { 1: 3 }; go(G, { k: 'sell', die: 0, v: 1 }); is('x11 crest 9: 1 silver a crate', p.silver, 3); }
  { const G = table({ x2: 1 }); Object.assign(G.P[0], { pos: 2, arr: 9, vp: 5 }); Object.assign(G.P[1], { pos: 2, arr: 5, vp: 5 }); G.P[1].know.stackTop = true; G.P.forEach(p => { p.estate = { [p.home]: p.estate[p.home] }; }); VB.forceEnd(G); is('x2: last tie, the one below on the banner track wins (Front Bench lies on top)', G.winner, 0); }
  { const G = table({ x2: 1 }), p = G.P[0]; p.estate = { 0: T('bld', 'hoist'), 1: T('bld', 'inn') }; p.know = { 'end:inn': true, 'end:mint': true }; is('x2 hoist counts for one kind', VB.endBreakdown(G, p).lore, 8); }

  /* which ones the books forbid together */
  is('never: steward with waystations, steward with a team or solo estate, team estate with less than 4, solo estate with more than 1', [VB.boxClean({ x14: 1, x6: 1 }, 2), VB.boxClean({ x9: 1, x14: 1 }, 4), VB.boxClean({ x10: 1, x14: 1 }, 1), VB.boxClean({ x9: 1 }, 3), VB.boxClean({ x10: 1 }, 2)].map(b => Object.keys(b).filter(k => /x6|x9|x10|x14/.test(k)).length < 2), [true, true, true, true, true]);
  is('team estate needs 4, solo estate 1', [VB.boxClean({ x9: 1 }, 3).x9, VB.boxClean({ x10: 1 }, 2).x10], [undefined, undefined]);
}

/* ---- whole games of random legal moves, counted a second time after every move ---- */
const crates = G => G.gbag.length + cnt(G.rg, Boolean) + sum(Object.values(G.goodsAt).map(x => x.length)) + (G.teams ? [0, 1] : G.P.map((_, i) => i)).reduce((a, s) => a + sum(Object.values(G.P[s].goods)), 0);
function own(G, p, s) {   /* points at the end, from the estate alone */
  const L = Object.values(p.estate), B = {}, A = {}; L.forEach(t => { if (t.t === 'bld') B[t.k] = (B[t.k] || 0) + 1; if (t.t === 'pas') A[t.k] = 1; });
  let e = L.filter(t => t.t === 'know').map(t => VB.KNOWBY[t.k].e); if (p.cr && p.cr[6] != null && p.copy != null) { const q = G.P[p.copy]; e = e.concat((q.stew ? VB.stewTiles(q) : Object.values(q.estate)).filter(t => t.t === 'know').map(t => VB.KNOWBY[t.k].e)); }
  e = [...new Set(e)]; let lore = 0; const kind = e.filter(x => /^end:(store|tower|carp|chapel|mkt|inn|mint|hall|pale)$/.test(x)).map(x => x.slice(4));
  kind.forEach(k => { lore += 4 * (B[k] || 0); }); if (kind.length) lore += 4 * (B.hoist || 0); if (e.includes('end:kinds')) lore += 3 * Object.keys(p.kinds).length; if (e.includes('end:beast')) lore += 4 * Object.keys(A).length; if (e.includes('end:sold')) lore += p.sold; if (e.includes('end:colour')) lore += 2 * (p.bonus || 0);
  if (p.cr && p.cr[10] != null) lore *= 2; let crest = p.cr ? sum(Object.keys(p.cr).map(k => VB.CRESTS[k][0])) : 0; if (p.cr && p.cr[13] != null) crest *= 2;
  let trees = 0; if (p.tr) { const seen = {}, area = {}; Object.keys(p.tr).forEach(a => { if (seen[a]) return; let k = 0; const st = [+a]; seen[a] = 1; while (st.length) { const x = st.pop(); k++; VB.TCELL[x].nb.forEach(y => { if (!seen[y] && p.tr[y] === p.tr[a]) { seen[y] = 1; st.push(y); } }); } (area[p.tr[a]] = area[p.tr[a]] || []).push(k); }); Object.values(area).forEach(a => a.sort((x, y) => y - x)); const u = {}; p.tb.forEach(f => { u[f] = (u[f] || 0) + 1; trees += TREE[(area[f] || [])[u[f] - 1] || 0]; }); }
  return (G.t9 && s > 1 ? 0 : lore + crest) + trees + (G.teams && s > 1 ? 0 : p.silver + Math.floor(p.workers / 2) + sum(Object.values(p.goods)));
}
const SIGN = { x2: /"k":"(k27|k28|hoist|flock)"/, x5: /"k":"(pale|k29)"/, x6: /"t":"way"|"way":/, x8: /"road":\[/, x11: /"(crest|cr|c16)":|"crests":(\{|\[\d)/, x13: /"(orow|ostore|obag|tb|tr)":/, x14: /"stew":/, x10: /"(target|x10|lost)":/, x9: /"(t9|sh)":/, x4: /"(link|stoneTaken)":/, x1o: /"aside":/ };
function game(j, seed) {
  let r = seed * 7919 + 1; const rnd = k => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return ((r >>> 8) % k); }, G = VB.newGame({ n: j.n, seed, map: 1 + seed % 9, maps: j.map ? [j.map] : undefined, box: j.box }), all = 164 + (j.box.x2 ? 4 : 0) + (j.box.x5 ? 9 : 0); let k = 0, gone = 0, free = G.x10 || G.P.some(p => p.stew);
  const off = Object.keys(SIGN).filter(x => !G.box[x]); let c0 = crates(G);
  while (!G.over) {
    if (k++ > 5000) throw Error('stuck'); const M = VB.validMoves(G), s = VB.actor(G), p = G.P[s]; if (!M.length) throw Error('no move');
    const L = rnd(3) ? M.filter(m => m.k !== 'skip' && m.k !== 'workers' && m.k !== 'end') : M, m = (L.length ? L : M)[rnd((L.length ? L : M).length)], vp = G.P.map(q => q.vp), held = p.goods[m.v] || 0, phase = G.phase, est = JSON.stringify(p.estate), lap = p.laps || 0, ev = go(G, m), why = JSON.stringify(m);
    if (!G.over) { const c = crates(G); const lost = m.k === 'sell' ? held : m.k === 'give' ? 1 : 0; if (!free && c !== c0 - lost) throw Error('crates ' + c0 + ' to ' + c + ' after ' + why); if (c > c0) throw Error('crates grow after ' + why); c0 = c; }
    G.P.forEach((q, i) => { if (G.over) return; const got = sum(ev.filter(e => e.e === 'score' && e.p === i).map(e => e.n)); if (i === s && G.x10 && (q.laps || 0) !== lap) return; if (q.vp - vp[i] !== got) throw Error('points of ' + i + ' after ' + why); });
    /* fields, counted again */
    if (!p.stew) ev.filter(e => e.e === 'score' && e.why === 'region').forEach(e => { const R = VB.mapOf(p).REGIONS[VB.mapOf(p).CELLS[e.cell].reg]; if (!R.cells.every(c => p.estate[c])) throw Error('field not full'); const w = R.cells.some(c => p.estate[c].t === 'way') ? 1 : 0, want = SIZE[Math.min(9, Math.min(8, R.cells.length) + w + (p.cr && p.cr[17] != null ? 1 : 0))] + SEASON[phase]; if (e.n !== want) throw Error('field ' + e.n + ' not ' + want); });
    if (m.k === 'place' || m.k === 'lay') { const M9 = VB.mapOf(p), c = M9.CELLS[m.cell], t = p.estate[m.cell], was = JSON.parse(est); if (t.t !== c.col && t.t !== 'way' && t.t !== 'wild') throw Error('colour'); if (!(p.cr && p.cr[18] != null) && !c.nb.some(x => was[x]) && !(G.x10 && c.col === 'ship' && Object.keys(was).some(x => M9.CELLS[x].col === 'ship'))) throw Error('does not touch'); if (t.t === 'way' && cnt(M9.REGIONS[c.reg].cells, x => p.estate[x] && p.estate[x].t === 'way') > 1) throw Error('two waystations'); }
    G.P.forEach((q, i) => { if (q.workers < 0 || q.silver < 0) throw Error('below nothing'); if (!q.nolim && !q.stew && !G.over && cnt(Object.values(q.goods), Boolean) > 3) throw Error('four kinds'); });
    const seen = {}; const tile = t => { if (t && t.id && t.t !== 'way') { if (seen[t.id]) throw Error('tile twice ' + t.id + ' after ' + why); seen[t.id] = 1; } }; Object.values(G.bag).concat([G.bagB, G.black], Object.values(G.depots), G.P.filter((_, i) => !G.t9 || i < 2).map(q => q.store.filter(t => !t.sh).concat(Object.values(q.estate)))).forEach(a => a.forEach(tile)); if (Object.keys(seen).length > all + 60 + 5) throw Error('too many tiles');
    if (G.crests) { const c = Object.values(G.crests).flat().concat(...G.P.filter((_, i) => !G.t9 || i < 2).map(q => q.stew ? q.stew.crests : Object.keys(q.cr).map(Number))); if (new Set(c).size !== c.length || c.length > [6, 6, 6, 9, 12][G.n]) throw Error('crests'); }
    if (k % 25 === 1 || G.over) { const J = JSON.stringify(Object.assign({}, G, { box: 0, log: 0 })), b = off.filter(x => SIGN[x].test(J)); if (b.length) throw Error('left of a box that is off: ' + b); }
  }
  if (!G.x10) G.P.forEach((p, i) => { if (!p.stew && p.vp - p.vpPlay !== own(G, p, i)) throw Error('end of ' + i + ': ' + (p.vp - p.vpPlay) + ' not ' + own(G, p, i) + ' ' + JSON.stringify(p.end)); });
  if (G.phase !== 5) throw Error('seasons'); return k;
}
const ALL = VB.BOXES.map(b => b.id), OPT = ALL.concat(...VB.BOXES.map(b => (b.opts || []).map(o => o.id))), jobs = [], had = {}, add = (l, n, twice) => { const box = VB.boxClean(Object.fromEntries(l.map(x => [x, 1])), n), k = n + Object.keys(box).sort().join(); if (had[k] && !twice) return; had[k] = 1; const M = VB.MAPS.filter(m => m && (m.box === '' || box[m.box])); jobs.push({ n, box, map: box.x1 || box.x4 || box.x9 || box.x10 ? 0 : M[jobs.length % M.length].no }); };
[1, 2, 3, 4].forEach(n => { add([], n); ALL.forEach((a, i) => { add([a], n); add([a].concat((VB.BOXBY[a].opts || []).map(o => o.id)), n); ALL.slice(i + 1).forEach(b => add([a, b], n)); }); add(ALL.filter(x => !/^x(9|10|14)$/.test(x)), n); ['x9', 'x10', 'x14'].forEach(w => add(ALL.filter(x => !/^x(1|4|6|9|10|14)$/.test(x)).concat(w), n)); });
const fixed = jobs.length; let q = 11; for (let i = 0; i < RND; i++) { const l = OPT.filter(() => { q = (Math.imul(q, 1103515245) + 12345) >>> 0; return (q >>> 12) & 1; }); if (i % 2) l.splice(0, l.length, ...l.filter(x => !/^x1o?$|^x4$/.test(x))); [1, 2, 3, 4].forEach(n => add(l, n, 1)); }
if (me === undefined) {
  try { rows(); } catch (e) { bad++; console.log('FAIL ' + e.stack.split('\n').slice(0, 3).join(' ')); } console.log((bad ? 'FAIL ' : 'PASS ') + n + ' checks against the books'); let left = CPU, games = 0, moves = 0;
  for (let c = 0; c < CPU; c++) cp.fork(__filename, [RND, c]).on('message', m => { games += m[0]; moves += m[1]; }).on('exit', x => { bad |= x; if (!--left) { console.log((bad ? 'FAIL ' : 'PASS ') + jobs.length + ' tables (' + fixed + ' fixed), ' + games + ' games, ' + moves + ' moves'); process.exit(bad ? 1 : 0); } });
} else { let g = 0, mv = 0; jobs.forEach((j, i) => { if (i % CPU !== +me) return; for (let k = 0; k < 2; k++) try { mv += game(j, 400 + i * 2 + k); g++; } catch (e) { process.exitCode = 1; console.log('FAIL ' + j.n + ' players [' + Object.keys(j.box) + '] seed ' + (400 + i * 2 + k) + ': ' + e.message.slice(0, 200)); } }); process.send([g, mv]); process.disconnect(); }

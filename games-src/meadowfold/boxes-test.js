// Meadowfold extra boxes (node, no browser): every rule row of coverage.json for the boxes, 40 computer games per switch, one set with all on,
// and proof that a game with every switch off is move for move the game of before.   node boxes-test.js   (QUICK=1: 6 games per switch)   (WIN=1: win rates by strength)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let sd = 1; const M = Object.create(Math); ['floor', 'max', 'min', 'round', 'ceil', 'abs', 'pow', 'sqrt', 'log'].forEach(k => M[k] = Math[k]); M.random = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
const src = ['data.js', 'boxes.js', 'engine.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('\n');
const { MF, E, AI, g } = new Function('Math', src + ';return {MF:MF,E:E,AI:AI,g:function(){return G}}')(M);
let n = 0, fails = 0; const ok = (c, t) => { n++; if (!c) { fails++; console.log('FAIL ' + t); } };
const W = ['water'], F = ['field'], M1 = ['mount'], T1 = ['leaf'], T2 = ['trunk', 'leaf'], T3 = ['trunk', 'trunk', 'leaf'], H = ['mount', 'build'];
const board = (side, m, o) => { E.newGame(Object.assign({ np: 1, humans: 1, side }, o || {})); const s = g().seats[0]; s.board = m; return s; };
const cnt = side => { const c = {}; E.cells(side).list.forEach(k => c[k.split(',')[0]] = (c[k.split(',')[0]] || 0) + 1); return Object.values(c).join(); };
const play = o => { E.newGame(o); let bad = null, steps = 0; while (!g().over && !bad && steps++ < 400) for (const m of AI.plan(E.seat().ai || 'normal')) { if (!E.apply(m)) { bad = 'illegal ' + JSON.stringify(m); break; } bad = E.check(); if (bad) break; } return { bad: bad || (g().over ? null : 'not over'), G: g() }; };

// ---- all switches off ----
{ const out = []; for (let i = 0; i < 24; i++) { sd = 1000 + i * 77; E.newGame({ np: i % 4 + 1, humans: 0, side: i % 2 ? 'B' : 'A', spirits: i % 3 === 0, ai: ['easy', 'normal', 'hard'][i % 3] }); while (!g().over) for (const m of AI.plan(E.seat().ai)) { E.apply(m); out.push(JSON.stringify(m)); } out.push(g().result.scores.map(r => r.total).join()); }
  ok(crypto.createHash('sha1').update(out.join('|')).digest('hex') === '4762f15a6216fe05edebfdd78511abd6647aa373', 'every switch off: 24 games are move for move the games of before the boxes'); }

// ---- new valleys, sides C and D ----
{ ok(cnt('C') === '3,4,4,4,4,4,3' && E.cells('C').list.length === 26, 'side C: 26 hexes in columns 3,4,4,4,4,4,3'); ok(cnt('D') === '2,3,3,4,3,4,4,2' && E.cells('D').list.length === 25, 'side D: 25 hexes in columns 2,3,3,4,3,4,4,2');
  for (const sde of ['C', 'D']) { const C = E.cells(sde), seen = [C.list[0]]; for (const k of seen) E.nb(sde, k).forEach(y => { if (!seen.includes(y)) seen.push(y); }); ok(seen.length === C.list.length, 'side ' + sde + ' hangs together'); }
  let s = board('C', {}); ok(!E.cells('C').list.includes('3,2') && !E.spots(s, 'water').includes('3,2') && !E.legal({ t: 'place', h: 0, k: '3,2' }), 'side C: nothing lies in the middle'); ok(E.step('C', '3,1', 5) === null && E.cells('C').list.filter(k => E.nb('C', k).length === 6).length > 0, 'side C: the gap is nobody\'s neighbour');
  s = board('C', { '1,2': H, '1,1': W, '1,3': F, '0,2': T1 }); ok(E.score(s).builds === 0, 'side C: 3 colours around a building = 0'); s.board['2,2'] = ['build']; ok(E.nb('C', '1,2').includes('2,2') && E.score(s).builds === 8, 'side C: 4 colours (red counts) = 8');
  s = board('C', { '1,1': W, '1,2': W, '1,3': W, '5,1': T3, '5,3': F, '5,4': F }); let c = E.score(s); ok(c.water === 5 && c.trees === 7 && c.fields === 5, 'side C: river, trees and fields as on side A');
  s = board('D', {}); ok(E.cells('D').list.filter(k => E.dry(s, k)).length === 18, 'side D: 18 hexes start dry, 7 do not');
  s = board('D', { '0,1': T1, '1,0': T2, '6,0': T3, '3,1': T3 }); ok(E.score(s).trees === 2 + 4 + 9, 'side D: trees 2/4/9 on ordinary hexes, 0 on a dry one'); s.board[E.nb('D', '3,1')[0]] = W; ok(!E.dry(s, '3,1') && E.score(s).trees === 24, 'side D: water next to it makes a dry hex ordinary');
  s = board('D', { '3,1': F, '3,2': F }); ok(E.score(s).fields === 0, 'side D: a field group on dry hexes only = 0'); s.board['3,0'] = W; ok(E.dry(s, '3,2') && E.score(s).fields === 6, 'side D: 6 when one hex of the group is ordinary'); s = board('D', { '0,1': F }); ok(E.score(s).fields === 0, 'side D: a single field still scores 0');
  s = board('D', { '3,0': W, '3,1': W, '3,2': W, '5,0': ['mount', 'mount'], '5,1': M1 }); c = E.score(s); ok(c.water === 5 && c.mounts === 4, 'side D: river and mountains as on side A'); ok(E.canStack(s, '4,2', 'field') && E.canStack(s, '4,2', 'trunk'), 'side D: dry hexes take any token');
  E.newGame({ np: 1, humans: 1, side: 'C' }); const bc = E.suns({ total: 130 }).bonus; E.newGame({ np: 1, humans: 1, side: 'D' }); ok(bc === 2 && E.suns({ total: 130 }).bonus === 2, 'solo on C and D: no side bonus (the book names none)');
  E.newGame({ np: 4, humans: 4, side: 'D' }); ok(g().side === 'D' && g().seats.length === 4, 'all players use the same new side'); }

// ---- three-colour habitats ----
{ const ids = MF.THREE.map(c => c.id); ok(ids.length === 10 && MF.THREE.every(c => c.pat.length === 3 && new Set(c.pat.map(p => p.n.replace(/\d/, ''))).size === 3 && c.pat.filter(p => p.cube).length === 1), '10 new animals, each with 3 colours and one home');
  E.newGame({ np: 2, humans: 2, three: true }); let G = g(); ok(G.row.length + G.deck.length === 42 && ids.every(i => G.row.concat(G.deck).includes(i)), 'three-colour box: 42 cards shuffled together'); E.newGame({ np: 2, humans: 2 }); ok(g().row.length + g().deck.length === 32 && !g().ex, 'without the box: 32 cards');
  const need = q => q === 'water' || q === 'field' ? [q] : q === 'build' ? ['trunk', 'build'] : q.indexOf('mount') === 0 ? Array(+q[5]).fill('mount') : Array(+q[4] - 1).fill('trunk').concat(['leaf']);
  const lay = (id, o, mir, rot) => { const b = {}; let k = o, home = null; for (const [i, p] of E.card(id).pat.entries()) { if (i) k = E.step('B', k, (mir ? MF.MIRROR[p.d] : p.d) + rot); if (!k) return null; b[k] = need(p.n); if (p.cube) home = k; } return { b, home }; };
  for (const id of ids) { let a = 0, t = 0; for (const mir of [0, 1]) for (let rot = 0; rot < 6; rot++) { const L = E.cells('B').list.map(o => lay(id, o, mir, rot)).find(x => x); t++; const s = board('B', L.b, { three: true }); s.cards = [{ id, left: E.card(id).pts.length }]; if (E.cubeSpots(s, id)[L.home] && E.apply({ t: 'cube', ci: 0, k: L.home })) a++; } ok(t === 12 && a === 12, 'card ' + id + ': fits turned 6 ways and mirrored (' + a + '/12)');
    ok(E.card(id).pts.every((v, i) => E.cardPts({ id, left: E.card(id).pts.length - i - 1 }) === v), 'card ' + id + ': track ' + E.card(id).pts.join('/')); }
  for (const c of MF.CARDS.concat(MF.SPIRITS)) { const L = E.cells('B').list.map(o => lay(c.id, o, 1, 0)).find(x => x), s = board('B', L.b, { three: true }); ok(Object.keys(E.cubeSpots(s, c.id)).length > 0, 'card ' + c.id + ' mirrored: fits as before, mirroring changes nothing for it'); }
  E.newGame({ np: 1, humans: 1, three: true, spirits: true }); ok(g().central.length === 3 && g().row.length === 3 && g().seats[0].offer.length === 2, 'the box plays alone and with spirits, set-up otherwise unchanged'); }

// ---- computer games ----
const ONLY = process.env.ONLY, N = process.env.QUICK ? 6 : 40, SW = { 'side C': { side: 'C' }, 'side D': { side: 'D' }, 'three-colour homes': { three: true } };
for (const [nm, o] of Object.entries(SW)) { if (ONLY && !nm.includes(ONLY)) continue; sd = 4242; let bad = null, pts = [], max = 0, cat = {}; const t0 = Date.now();
  for (let i = 0; i < N && !bad; i++) { const r = play(Object.assign({ np: i % 4 + 1, humans: 0, ai: i % 5 ? 'normal' : 'easy', spirits: i % 3 === 0 }, o)); bad = r.bad; if (bad) break; r.G.result.scores.forEach(x => { pts.push(x.total); for (const q in x.sc) cat[q] = (cat[q] || 0) + x.sc[q]; }); max = Math.max(max, r.G.seats.reduce((a, x) => a + E.cubesPlaced(x), 0)); }
  ok(!bad && max <= 75, nm + ': ' + N + ' games ' + (bad || 'use ' + max + ' cubes'));
  console.log(nm + ': ' + N + ' games, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s, average ' + Math.round(pts.reduce((a, b) => a + b) / pts.length) + ' points (' + ['trees', 'mounts', 'fields', 'builds', 'water', 'animals', 'spirit', 'refuge', 'echo'].filter(q => cat[q]).map(q => q + ' ' + (cat[q] / pts.length).toFixed(1)).join(', ') + ')'); }
if (process.env.WIN) { const rnd = () => { const ms = E.moves(), p = ms.filter(m => m.t !== 'end'); return p.length && (g().turn.took < 0 || g().turn.hand.length || M.random() < .5) ? p[M.floor(M.random() * p.length)] : ms.find(m => m.t === 'end') || p[0]; };
  for (const [nm, o] of Object.entries(Object.assign({ base: {} }, SW))) { const res = {}; for (const who of ['random', 'hard']) { sd = 99; let w = 0; const K = +process.env.WIN > 1 ? +process.env.WIN : 40; for (let i = 0; i < K; i++) { E.newGame(Object.assign({ np: 2, humans: 0, ai: 'hard' }, o)); g().cur = g().first = i % 2; while (!g().over) { if (g().cur === 0 && who === 'random') E.apply(rnd()); else for (const m of AI.plan('hard')) E.apply(m); } const x = g().result.winners; w += x.includes(0) ? 1 / x.length : 0; } res[who] = Math.round(100 * w / K); } console.log('win rate against the hard computer, ' + nm + ': random ' + res.random + '%, hint ' + res.hard + '%'); } }
console.log((fails ? 'FAIL' : 'PASS') + ' boxes-test: ' + (n - fails) + '/' + n + ' checks'); process.exit(fails ? 1 : 0);

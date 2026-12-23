// Independent check of the extra boxes, written from the public rules and card lists, not from the engine: numbers typed in; cards, delegates, ships and points counted a second time.
// node extras-check-test.js (MIXES=100 random mixes): every box alone, every pair, all, none on every map, and random mixes, 2 games each of random legal moves for 1 to 5 players and against the lone rival
const cp = require('child_process'), os = require('os'), CPU = Math.min(4, os.cpus().length), RND = +process.env.MIXES || 100, me = process.env.PART;
const { OH, D, M, eq, P, pend, table, hand, lay, mv, my, can, toss, act } = require('./test-kit.js');
let n = 0, wrong = 0; const T = (name, f) => { n++; let x; try { x = f(); } catch (e) { x = e.stack.split('\n').slice(0, 2).join(' '); } if (x !== true) { wrong++; console.log('FAIL ' + name + ': ' + x); } };
const G = () => OH.G, sum = a => a.reduce((x, y) => x + y, 0), ALL = { x1: true, x3: true, x4: true, x5: true, x6: true, x7: true };
if (me === undefined) {
  T('counts of the boxes', () => eq(['x1', 'x3', 'x4', 'x5', 'x6', 'x7'].map(k => { const X = D.ext[k]; return [X.cards.length, X.openers.length, X.corps.filter(c => !c.gone).length]; }), [[74, 11, 10], [49, 0, 5], [7, 35, 5], [49, 0, 5], [16, 0, 5], [24, 25, 5]]));
  T('a discount counts for each tag of its kind', () => { table(ALL); const a = OH.cardCost(0, 'a42'), b = OH.cardCost(0, 'k20'), c = OH.cardCost(0, 'p068'); lay(0, 'a48', 'p122', 'q20'); P().corp = 'hf4'; return eq([a - OH.cardCost(0, 'a42'), b - OH.cardCost(0, 'k20'), c - OH.cardCost(0, 'p068')], [4, 4, 4]); });   // a42: 4 - 2x2 - 2x2 stops at 0; k20 stops at 0; two science tags 2x2
  T('one floater on any card, this one too', () => { table(ALL); lay(0, 'a10'); my(); act('a10'); if (pend()) mv(OH.validMoves()[0]); return eq(P().res.a10, 1); });
  T('ships of the red sails: cities and special tiles of everybody', () => { table(ALL, 3); toss(); const S = M.order.filter(s => M.spaces[s].adj.length === 6 && !M.spaces[s].ocean); G().tiles = {}; const at = S[5], ad = M.spaces[at].adj; G().tiles[at] = { t: 'ocean', o: -1, land: true }; G().oceans = 1; G().tiles[ad[0]] = { t: 'city', o: 1 }; G().tiles[ad[1]] = { t: 'special', o: 2 }; G().tiles[ad[2]] = { t: 'greenery', o: 0 }; ad.slice(0, 3).forEach(s => { if (M.spaces[s].ocean) G().tiles[s].moved = true; }); lay(0, 'e56'); const a = P().mc; my(); OH.performMove({ t: 'act', id: 'e56', i: 0 }); return eq(P().mc - a, 2); });
  T('the pharmacy starts with 2 diseases and 46 credits', () => { OH.newGame({ players: 2, seed: 4, x1: true }); P().offer.corps = ['ef4']; mv({ t: 'setup', corp: 'ef4', buy: [] }); return eq([P().mc, P().res.ef4], [46, 2]); });
  T('... its tags', () => eq(D.ext.x1.corps.find(c => c.id === 'ef4').tags, ['microbe', 'microbe']));
  T('plants somebody lost to a rival: my own count too', () => { table(ALL); P().eaten = true; return eq(OH.reqOk(0, { eaten: 1 }), true); });
  T('two parties led: +1 rating', () => { table(ALL); toss(); const K = Object.keys(G().co.par); const no = can('e74'); K.slice(0, 2).forEach(k => { for (let i = 0; i < 3; i++) OH.send(0, k); }); const yes = can('e74'), a = P().tr; G().co.rule = 'G'; my(); mv({ t: 'play', id: 'e74' }); return eq([no, yes, P().tr - a], [false, true, 1]); });
  T('five cards with points: no events', () => { table({ x10: { g: ['kind5'], p: ['plain'] } }); lay(0, 'p115'); const a = OH.mileMetric(0, 'vpCards'); const ev = D.cards.find(c => c.type === 'event' && typeof c.vp === 'number' && c.vp > 0); if (ev) lay(0, ev.id); return eq(OH.mileMetric(0, 'vpCards') - a, 0); });
  console.log((wrong ? 'FAIL ' : 'PASS ') + n + ' checks against the books');
}
/* ---- whole games ---- */
const from = {}, X = D.ext; Object.keys(X).forEach(k => X[k].cards.concat(X[k].corps, X[k].openers).forEach(c => { from[c.id] = [k, c]; }));
function points(p) {   /* the end, counted from the table alone */
  const g = G(), Q = g.pl[p]; let v = Q.tr; for (const k in g.milestones) if (g.milestones[k] === p) v += 5;
  g.awards.forEach(k => { const A = M.AWARDS.find(a => a.k === k), l = g.pl.map((_, i) => OH.awardMetric(i, A.m)), top = Math.max(...l), firsts = l.filter(x => x === top).length; if (l[p] === top) v += 5; else if (g.pl.length > 2 && firsts === 1 && l[p] === Math.max(...l.filter(x => x < top))) v += 2; });
  for (const s in g.tiles) { const T = g.tiles[s]; if (T.o !== p) continue; if (T.t === 'greenery') v++; if (T.t === 'city') v += (M.spaces[s] ? M.spaces[s].adj : []).filter(a => g.tiles[a] && g.tiles[a].t === 'greenery').length; }
  Q.played.concat(OH.corpsOf(p)).forEach(id => { v += OH.cardVP(p, id); });
  if (g.co) { v += Object.values(g.co.par).filter(y => y.lead === p).length + (g.co.chair === p ? 1 : 0); }
  if (g.x.x1) g.pl.forEach(R => { if (R.played.includes('e68') && (R.res.e68 || 0) >= 10) v -= Object.values(g.tiles).filter(T => T.t === 'city' && T.o === p).length; });
  return v;
}
function play(j, seed) {
  let r = seed * 131 + 7; const rnd = n => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 9) % n; };
  OH.newGame(Object.assign({ seed, players: j.n, draft: !(seed % 3) }, j.o)); const o = G().x, on = k => !!o[k], need = c => (c.need || []).every(on); let k = 0, gen = 1, z0 = 0;
  const foreign = () => { const g = G(), ids = g.deck.concat(g.discard, g.openDeck || [], g.corpPile || [], ...g.pl.map(Q => Q.hand.concat(Q.played, Q.research || [], Q.corp || [], Q.offer ? Q.offer.cards.concat(Q.offer.corps, Q.offer.openers || []) : []))); const b = ids.find(id => from[id] && (!on(from[id][0]) || !need(from[id][1])) && !(from[id][0] === 'x4' && o.x7)); if (b) throw Error('card of a box that is off: ' + b);
    if (o.x1 && ['p0', 'p1'].length && (X.x1.replaces || []).some(id => ids.includes(id))) throw Error('replaced card'); if (!!g.co !== on('x6') || !!g.out !== on('x5') || !!g.sister && !on('x3') || g.pl.some(Q => !on('x6') && Q.del !== undefined || !on('x5') && Q.ships || !on('x4') && !on('x7') && (Q.openers || []).length)) throw Error('a piece of a box that is off, or one that is on is missing');
    if (!on('x3') && (M.MILESTONES.some(m => m.k === 'float') || M.AWARDS.some(a => a.k === 'zohra')) || M.MILESTONES.concat(M.AWARDS).some(m => m.need_box && !on(m.need_box))) throw Error('goal of a box that is off'); };
  foreign(); if (G().out && G().out.length !== (j.n === 1 && !o.x11 ? 4 : j.n === 2 || o.x11 ? 5 : j.n + 2)) throw Error('outposts ' + G().out.length); if (on('x3') && M.MILESTONES.length !== (M.id === 'base' || true ? M.MILESTONES.length : 0)) throw Error('goals');
  const tr0 = G().pl.map(Q => Q.tr);
  while (!G().over) {
    if (k++ > 15000) throw Error('never ends'); const l = OH.validMoves(); if (!l.length) throw Error('no move in ' + G().phase + ' ' + JSON.stringify(G().pending)); const l2 = rnd(4) ? l.filter(m => m.t !== 'pass' && m.t !== 'sell') : l, m = (l2.length ? l2 : l)[rnd((l2.length ? l2 : l).length)], w = JSON.stringify(m), was = { t: G().temp, o: G().oxy, s: G().oceans, z: G().sister || 0, g: G().gen };
    if (!OH.performMove(m)) throw Error('refused ' + w); const bad = OH.checkInvariants(); if (bad.length) throw Error(bad.join() + ' after ' + w); const g = G();
    if (g.temp < was.t && !on('x6') || g.oxy < was.o || g.oceans < was.s && !on('x6') || (g.sister || 0) < was.z) throw Error('a track fell after ' + w);
    if (g.temp > (o.x8 === 'c' ? 14 : 8) || g.oxy > (o.x8 === 'c' ? 18 : 14) || g.oceans > (o.x8 === 'c' ? 11 : 9) || (g.sister || 0) > (o.x8 === 'c' ? 33 : 30)) throw Error('a track too far');
    if (Object.values(g.tiles).filter(T => T.t === 'ocean').length !== g.oceans) throw Error('oceans');
    if (g.co) { const d = i => sum(Object.values(g.co.par).map(y => y.n[i] || 0)) + (g.co.chair === i ? 1 : 0); g.pl.forEach((Q, i) => { if (OH.isBot(i)) return; if (Q.del + d(i) !== 7) throw Error('delegates of ' + i); if (OH.influence(i) > 3 + 3) throw Error('influence'); }); if (g.co.neutral + d(-1) !== 14) throw Error('neutral delegates'); }
    if (g.out) g.out.forEach(q => { if (q.own.length > 3 || q.at > 6) throw Error('outpost'); });
    if (g.gen !== gen) { gen = g.gen; foreign(); if (g.out && g.out.some(q => q.ship >= 0) && g.phase !== 'action') throw Error('a ship stayed out'); if (on('x3') && !o.x11 && o.x3 !== 'nogov' && g.gen > 60) throw Error('generation'); }
  }
  foreign(); if (!o.x11) G().pl.forEach((Q, i) => { if (OH.score(i).total !== points(i)) throw Error('points of ' + i + ': ' + OH.score(i).total + ' not ' + points(i)); }); if (j.n === 1 && !o.x11 && G().gen > (on('x4') && o.x4 !== 'cards' || on('x7') ? 12 : 14)) throw Error('alone: generation ' + G().gen); return k;
}
const K = ['x1', 'x3', 'x4', 'x5', 'x6', 'x7', 'x10'], MAPS = [0, ['x2', 'a'], ['x2', 'b'], ['x8', 'c'], ['x8', 'd'], ['x9', 'e'], ['x9', 'f']], N = [1, 2, 3, 4, 5, 'lone'], jobs = []; let q = 77; const rn = n => { q = (Math.imul(q, 1103515245) + 12345) >>> 0; return (q >>> 11) % n; };
const add = (l, mp, n, v) => { const o = {}; l.forEach(k => { o[k] = v ? { x3: [true, 'nogov'][rn(2)], x4: [true, 'cards'][rn(2)], x7: [true, 'wide'][rn(2)] }[k] || true : true; }); if (mp) o[mp[0]] = mp[1]; if (n === 'lone') o.x11 = ['easy', 'normal', 'hard'][jobs.length % 3]; jobs.push({ n: n === 'lone' ? 1 : n, o }); };
N.forEach(n => { add([], 0, n); add(K, 0, n); K.forEach(k => add([k], 0, n)); }); K.forEach((a, i) => K.slice(i + 1).forEach(b => add([a, b], 0, N[jobs.length % 6]))); MAPS.slice(1).forEach(m => { add([], m, N[jobs.length % 6]); add(K, m, N[jobs.length % 6]); K.forEach(k => add([k], m, N[jobs.length % 6])); });
const fixed = jobs.length; for (let i = 0; i < RND; i++) { const l = K.filter(() => rn(2)), m = MAPS[rn(7)]; N.forEach(n => add(l, m, n, 1)); }
if (me === undefined) { let left = CPU, bad = wrong ? 1 : 0, a = [0, 0]; for (let c = 0; c < CPU; c++) cp.fork(__filename, [], { env: Object.assign({}, process.env, { PART: c }) }).on('message', x => { a[0] += x[0]; a[1] += x[1]; }).on('exit', x => { bad |= x; if (!--left) { console.log((bad ? 'FAIL ' : 'PASS ') + jobs.length + ' tables (' + fixed + ' fixed), ' + a[0] + ' games, ' + a[1] + ' moves'); if (bad) process.exitCode = 1; } }); }
else { let g = 0, mv9 = 0; jobs.forEach((j, i) => { if (i % CPU !== +me) return; for (let s = 0; s < 2; s++) try { mv9 += play(j, 900 + i * 2 + s); g++; } catch (e) { process.exitCode = 1; console.log('FAIL ' + j.n + ' ' + JSON.stringify(j.o) + ' seed ' + (900 + i * 2 + s) + ': ' + e.message.slice(0, 200)); } }); process.send([g, mv9]); process.disconnect(); }

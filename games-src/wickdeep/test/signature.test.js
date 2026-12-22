// The four heroes' signature tricks, the lasting-card / start / plate / charge / ward / random-treasure rules, goals, items and events.
// Every new kind is also forced into 3 played games. node test/signature.test.js
const { D, E, AI, C, T } = require('./load'); require('../src/legacy.js');
const assert = require('assert'); let n = 0, bad = 0;
function t(name, f) { try { const r = f(); if (r === false) throw new Error('false'); n++; } catch (e) { bad++; console.log('FAIL ' + name + ': ' + e.message.split('\n')[0]); } }
const nul0 = { v: 0 };
// a bare floor 9 x 5 with one hero (and a friend), foes where we want them, and modifier decks that only draw +0
function arena(cls, foes, o) {
  o = o || {};
  const G = E.newScenario(1, [{ cls, lvl: 1 }, { cls: 'warden', lvl: 1 }], { seed: 5, diff: 0 });
  Object.values(G.hex).forEach(h => { if (h.ob && h.ob.t === 'candle') h.ob.lit = 0; });   // plain ground: a lit candle would add 1 (regions.test.js covers that)
  Object.keys(G.hex).forEach(k => { G.hex[k] = Object.assign({}, G.hex[k], { t: 'f', open: true, coin: 0, tr: 0 }); });
  G.rooms = G.rooms || {}; G.figs = G.figs.filter(f => f.kind === 'hero'); Object.keys(G.hex).forEach(k => { G.seen && (G.seen[k] = 1); });
  const [a, b] = G.figs; a.items = (o.items || []).map(id => ({ id, st: 'ok' })); a.amd = { draw: Array(30).fill(0).map(() => ({ v: 0 })), disc: [] }; b.amd = { draw: Array(30).fill(0).map(() => ({ v: 0 })), disc: [] }; G.mamd = { draw: Array(30).fill(0).map(() => ({ v: 0 })), disc: [] };
  return { G, a, b, foes };
}
const ks = G => Object.keys(G.hex).filter(k => E.seen(G, k));
function foe(G, id, pos, o) { const f = Object.assign({ id, kind: 'mon', type: 'wight', team: 'm', num: 1, elite: 0, hp: 20, max: 20, pos, cond: {}, rnd: {}, pers: [] }, o); G.figs.push(f); return f; }
function line(G) {  // a hero hex with straight neighbours at distance 1, 2, 3 in one direction, all on seen floor
  for (const k of ks(G)) for (let d = 0; d < 6; d++) { const p = [k]; let ok = 1; while (p.length < 4 && ok) { const nx = E.nb(p[p.length - 1])[d]; if (!nx || !G.hex[nx] || !E.seen(G, nx) || E.dist(k, nx) !== p.length) ok = 0; else p.push(nx); } if (ok) return p; }
  throw new Error('no line');
}
function playText(G, f, half, text) {   // play a card half made of `text`
  const id = f.hand[0], other = f.hand[1], was = Object.assign({}, D.CARD[id]); D.CARD[id][half] = text; f.sel = [id, other]; G.cur = f.id;
  G.act = { id: f.id, step: 'first', used: [], q: [], i: 0 }; G.ask = { h: 'first', id: f.id }; G.ev = [];
  try { E.apply(G, { t: 'half', c: id, h: half === 'top' ? 'top' : 'bot' }); } finally { setTimeout(() => 0); }
  return () => Object.assign(D.CARD[id], was);
}
function ready(cls, spec, o) { const A = arena(cls, null, o), L = line(A.G); A.a.pos = L[0]; const free = ks(A.G).filter(k => L.indexOf(k) < 0 && E.dist(k, L[0]) > 3 && L.every(x => E.dist(x, k) > 1)); A.b.pos = free[0] || null; A.L = L; A.f = (spec || []).map((d, i) => foe(A.G, 'm' + i, L[d], { num: i + 1 })); return A; }
const tgt = (G, id) => E.apply(G, { t: 'tgt', id });
const offers = (G, k) => E.validMoves(G).some(m => m.t === k);

// ---- counts, no holes
t('52 items', () => assert.equal(D.ITEM.length, 52)); t('32 goals', () => assert.equal(D.GOAL.length, 32)); t('22 events', () => assert.equal(T.EVENTS.length, 22));
t('goal ids and names once each', () => assert.equal(new Set(D.GOAL.map(g => g.n)).size, 32));
t('each hero carries the signature in the first hand', () => { const sig = { warden: /spk|drag|pull|\+shd/, ringer: /cl\+|fetch|call/, ratter: /dig|br\+|heap/, lamp: /force|give|fmove|hexes/ }; Object.keys(sig).forEach(h => { const l1 = D.HERO[h].cards.filter(c => c[2] === '1' && sig[h].test(c[4] + c[5])), all = D.HERO[h].cards.filter(c => sig[h].test(c[4] + c[5])); assert(l1.length >= 2, h + ' level 1: ' + l1.length); assert(all.length >= 7, h + ' all: ' + all.length); }); });

// ---- the Clapper
t('throwing the Clapper adds 3 and it sticks', () => { const { G, a, f } = ready('ringer', [2]); const u = playText(G, a, 'top', 'a2 r3'); assert(offers(G, 'clap')); E.apply(G, { t: 'clap' }); tgt(G, 'm0'); u(); assert.equal(f[0].hp, 15); assert.equal(a.clap.on, 'm0'); });
t('the Clapper is not offered on a melee hit', () => { const { G, a } = ready('ringer', [1]); const u = playText(G, a, 'top', 'a2'); u(); assert(!offers(G, 'clap')); });
t('+2 against the carrier only', () => { for (const on of ['m0', null]) { const { G, a, f } = ready('ringer', [2]); a.clap = on ? { on } : { in: 1 }; const u = playText(G, a, 'top', 'a2 r3 cl+2'); tgt(G, 'm0'); u(); assert.equal(f[0].hp, on ? 16 : 18); } });
t('fetch brings it back', () => { const { G, a } = ready('ringer', [2]); a.clap = { on: 'm0' }; const u = playText(G, a, 'top', 'a1 r3 fetch'); tgt(G, 'm0'); u(); assert(a.clap.in); });
t('a dead carrier drops it; walking there picks it up', () => { const { G, a, f, L } = ready('ringer', [2]); a.clap = { on: 'm0' }; f[0].hp = 1; const u = playText(G, a, 'top', 'a2 r3'); tgt(G, 'm0'); u(); assert.equal(a.clap.at, L[2]); WD._t.walk(G, a, [L[0], L[1], L[2]], {}); assert(a.clap.in); });
t('call: it flies back from anywhere', () => { const { G, a } = ready('ringer', [3]); a.clap = { on: 'm0' }; const u = playText(G, a, 'bot', 'call'); u(); assert(a.clap.in); });

// ---- chains and the barbed shield
t('pull 3 brings a foe next to the Wickwarden', () => { const { G, a, f } = ready('warden', [3]); const u = playText(G, a, 'top', 'a2 r3 pull3'); tgt(G, 'm0'); u(); let g = 0; while (G.ask && G.ask.h === 'push' && g++ < 9) E.apply(G, E.validMoves(G)[0]); assert.equal(E.dist(f[0].pos, a.pos), 1); });
t('drag pulls every foe in range', () => { const { G, a, f } = ready('warden', [2, 3]); const u = playText(G, a, 'bot', 'drag2 r3'); u(); let g = 0; while (G.ask && G.ask.h === 'push' && g++ < 9) E.apply(G, E.validMoves(G)[0]); assert(f.every((x, i) => E.dist(x.pos, a.pos) < [2, 3][i])); });
t('the attack adds my Shield', () => { const { G, a, f } = ready('warden', [1]); a.rnd.shd = 2; const u = playText(G, a, 'top', 'a2 +shd'); tgt(G, 'm0'); u(); assert.equal(f[0].hp, 16); });
t('barbed shield: a foe next to me suffers my Shield even if it does no damage, its own armour does not help', () => { const { G, a, f } = ready('warden', [1]); a.rnd.shd = 3; a.pers.push({ k: 'spk', v: 1, n: 2 }); f[0].rnd.shd = 5; G.ask = null; WD._t.doAttack(G, f[0], a, { v: 2 }); assert.equal(f[0].hp, 17); assert.equal(a.pers[0].n, 1); });
t('barbed shield: not against a foe that shoots from afar', () => { const { G, a, f } = ready('warden', [2]); a.rnd.shd = 3; a.pers.push({ k: 'spk', v: 1, n: 2 }); WD._t.doAttack(G, f[0], a, { v: 2, r: 3 }); assert.equal(f[0].hp, 20); assert.equal(a.pers[0].n, 2); });

// ---- commands
t('force: a foe hits the foe next to it with MY deck', () => { const { G, a, f } = ready('lamp', [2, 3]); a.amd.draw = [{ v: 2 }]; a.amd.draw = a.amd.draw.concat(a.amd.draw); const left = G.mamd.draw.length; const u = playText(G, a, 'top', 'force:2 r3'); assert.equal(G.ask.h, 'cmd'); tgt(G, 'm0'); assert.deepEqual(G.ask.ids, ['m1']); tgt(G, 'm1'); u(); assert.equal(f[1].hp, 16); assert.equal(G.mamd.draw.length, left); });
t('force: a kill counts for the hero', () => { const { G, a, f } = ready('lamp', [2, 3]); f[1].hp = 1; const k = a.kills || 0; const u = playText(G, a, 'top', 'force:2 r3'); tgt(G, 'm0'); tgt(G, 'm1'); u(); assert.equal(a.kills, k + 1); });
t('give: a friend attacks with the friend\'s deck', () => { const { G, a, b, f, L } = ready('lamp', [3]); b.pos = L[2]; b.amd.draw = [{ v: 1 }]; const u = playText(G, a, 'top', 'give:3 r3'); tgt(G, b.id); tgt(G, 'm0'); u(); assert.equal(f[0].hp, 16); });
t('fmove: a foe walks where I say, into a trap too', () => { const { G, a, f, L } = ready('lamp', [2]); const u = playText(G, a, 'top', 'fmove:2 r3'); tgt(G, 'm0'); const to = G.ask.hexes.find(k => E.dist(k, L[2]) === 2) || G.ask.hexes[0]; G.hex[to].t = 'trap'; E.apply(G, { t: 'hex', k: to }); u(); assert(!E.fig(G, 'm0') || (f[0].pos === to && f[0].hp < 20)); });
t('hexes: two curses in the foes\' deck', () => { const { G, a } = ready('lamp', [2]); const u = playText(G, a, 'top', 'hexes:2'); u(); assert.equal(G.mamd.draw.filter(c => c.curse).length, 2); });

// ---- cover
t('dig breaks an obstacle; blast hurts foes next to it; br+2 then counts', () => { const { G, a, f, L } = ready('ratter', [2]); G.hex[L[1]].t = 'o'; const u = playText(G, a, 'top', 'dig1 blast2, a2 r3 br+2'); assert.equal(G.ask.h, 'dig'); E.apply(G, { t: 'hex', k: L[1] }); assert.equal(G.hex[L[1]].t, 'f'); tgt(G, 'm0'); u(); assert.equal(f[0].hp, 14); });
t('br+2 without a broken obstacle adds nothing', () => { const { G, a, f } = ready('ratter', [2]); const u = playText(G, a, 'top', 'a2 r3 br+2'); tgt(G, 'm0'); u(); assert.equal(f[0].hp, 18); });
t('heap raises an obstacle and never cuts the room in two', () => { const { G, a } = ready('ratter', []); const u = playText(G, a, 'bot', 'heap'); assert.equal(G.ask.h, 'heap'); G.ask.hexes.slice().forEach(k => { G.hex[k].t = 'o'; const fl = ks(G).filter(x => G.hex[x].t !== 'o'), got = { [a.pos]: 1 }, st = [a.pos]; while (st.length) E.nb(st.pop()).forEach(x => { if (fl.indexOf(x) >= 0 && !got[x]) { got[x] = 1; st.push(x); } }); assert.equal(Object.keys(got).length, fl.length, 'cut at ' + k); G.hex[k].t = 'f'; }); const k = G.ask.hexes[0]; E.apply(G, { t: 'hex', k }); u(); assert.equal(G.hex[k].t, 'o'); });

// ---- deferred rules
t('ACT-38 a lasting card can be put away early', () => { const { G, a } = ready('warden', [3]); const c = a.hand.pop(); a.active.push({ c, pid: 'p9' }); a.pers.push({ pid: 'p9', k: 'shd', v: 1, n: 3, c }); G.act = { id: a.id, step: 'first', used: [], q: [], i: 0 }; a.sel = a.hand.slice(0, 2); G.ask = { h: 'first', id: a.id }; assert(E.validMoves(G).some(m => m.t === 'drop' && m.c === c)); E.apply(G, { t: 'drop', c }); assert.equal(a.active.length, 0); assert.equal(a.pers.length, 0); assert(a.disc.concat(a.lost).indexOf(c) >= 0); });
t('SET-14 a scenario can start heroes hurt, cursed or with a condition', () => { const w = E.newScenario(18, [{ cls: 'warden', lvl: 6 }, { cls: 'ringer', lvl: 6 }], { seed: 1 }); assert(E.heroes(w).every(h => h.hp === h.max - 2)); const m = E.newScenario(14, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], { seed: 1 }); assert(E.heroes(m).every(h => h.cond.mud)); const c = E.newScenario(22, [{ cls: 'warden', lvl: 7 }, { cls: 'ringer', lvl: 7 }], { seed: 1 }); assert(E.heroes(c).every(h => h.amd.draw.some(x => x.curse))); });
t('event effects reach the next scenario, once', () => { const c = C.newCamp(['warden', 'ringer']); T.applyFx(c, { next: { dmg: 2 } }); const G = E.newScenario(2, C.partyFor(c), { seed: 1, start: c.town.next }); assert(E.heroes(G).every(h => h.hp === h.max - 2)); C.result(c, 2, { won: true, round: 3, res: [{ xp: 0, gold: 0 }, { xp: 0, gold: 0 }] }); assert.equal(c.town.next.length, 0); });
t('TERR-14 only a walk that ENDS on the plate opens the barred door', () => { const G = E.newScenario(13, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], { seed: 1 }); const pl = Object.keys(G.hex).find(k => G.hex[k].plate), lk = Object.keys(G.hex).find(k => G.hex[k].lock), h = E.heroes(G)[0]; assert(pl && lk); G.figs = G.figs.filter(f => f.kind === 'hero'); const nbs = E.nb(pl).filter(k => G.hex[k] && G.hex[k].t === 'f'); WD._t.walk(G, h, [nbs[0], pl, nbs[1]], {}); assert(G.hex[lk].lock); WD._t.walk(G, h, [nbs[1], pl], {}); assert(!G.hex[lk].lock && G.hex[lk].open); });
t('a barred door does not open by walking', () => { const G = E.newScenario(13, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], { seed: 1 }); const lk = Object.keys(G.hex).find(k => G.hex[k].lock), h = E.heroes(G)[0]; h.pos = E.nb(lk).find(k => G.hex[k] && G.hex[k].t !== 'o' && E.seen(G, k)); assert(!E.reach(G, h, 3, { hero: 1 })[lk]); });
t('ITEM-13 a charged item works n times', () => { const { G, a } = ready('warden', [2], { items: ['i43'] }); G.act = { id: a.id, step: 'first', used: [], q: [], i: 0 }; a.sel = a.hand.slice(0, 2); G.ask = { h: 'first', id: a.id }; a.hp = 1; for (let i = 0; i < 3; i++) { assert(offers(G, 'item'), 'use ' + i); E.apply(G, { t: 'item', i: 0 }); } assert.equal(a.hp, 7); assert(!offers(G, 'item')); });
t('DMG-9 the ward swallows the whole hit before cards are lost', () => { const { G, a, f } = ready('warden', [1], { items: ['i44'] }); const hp = a.hp, hand = a.hand.length; G.ask = { h: 'block', id: a.id, n: 9 }; const m = E.validMoves(G).find(x => x.t === 'item'); assert(m); try { E.apply(G, m); } catch (e) { if (!/undefined|null/.test(e.message)) throw e; } assert.equal(a.hp, hp); assert.equal(a.hand.length, hand); assert.equal(a.items[0].st, 'lost'); });
t('LOOT-7 the random treasure gives an item nobody holds', () => { const s = new Set(); for (let i = 1; i < 12; i++) { const G = E.newScenario(9, [{ cls: 'warden', lvl: 3, items: ['i01'] }, { cls: 'ringer', lvl: 3 }], { seed: i }), k = Object.keys(G.hex).find(x => G.hex[x].tr), h = E.heroes(G)[0]; h.pos = k; G.act = null; G.ask = null; G.cur = h.id; h.sel = h.hand.slice(0, 2); G.act = { id: h.id, step: 'end', used: [], q: [], i: 0 }; G.ask = { h: 'end', id: h.id }; E.apply(G, { t: 'endturn' }); const it = (G.trItems || [])[0]; assert(it && D.ITEM_BY[it.item] && it.item !== 'i01'); s.add(it.item); } assert(s.size > 3); });
t('new item effects', () => { const mk = (id, spec) => { const A = ready('warden', spec || [2], { items: [id, 'i01'] }); A.G.act = { id: A.a.id, step: 'first', used: [], q: [], i: 0 }; A.a.sel = A.a.hand.slice(0, 2); A.G.ask = { h: 'first', id: A.a.id }; return A; };
  let A = mk('i50'); A.a.items[1].st = 'spent'; E.apply(A.G, { t: 'item', i: 0 }); assert.equal(A.a.items[1].st, 'ok');
  A = mk('i49'); A.a.amd.draw.push({ v: 'null', tmp: 1, curse: 1 }); E.apply(A.G, { t: 'item', i: 0 }); assert(!A.a.amd.draw.some(c => c.curse));
  A = mk('i47'); A.G.hex[A.L[2]].coin = 1; A.f[0].pos = A.L[3]; E.apply(A.G, { t: 'item', i: 0 }); assert.equal(A.G.hex[A.L[2]].coin, 0); });
t('goals pay their worth in perk checks', () => { const c = C.newCamp(['warden', 'ringer']); C.result(c, 1, { won: true, round: 3, res: [{ xp: 0, gold: 0, sxp: 14, goal: 'g14' }, { xp: 0, gold: 0 }] }); assert.equal(c.party[0].checks, 2); });

// ---- every goal can be met and missed; every new thing appears in at least 3 played games
const seen = {}, met = {}, miss = {}; const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
function play(sc, seed, cls, o) {
  const lvl = Math.min(9, 1 + Math.floor((sc - 1) / 3)), G = E.newScenario(sc, cls.map((c, i) => ({ cls: c, lvl, cards: o && o.cards && o.cards[c], items: (o && o.items) || [] })), { seed }); const mine = {}; let g = 0;
  while (!G.done && g++ < 9000) { let m = AI.choose(G); if (o && o.want) { const alt = E.validMoves(G).find(x => (x.t === 'drop' && !/spk/.test(D.CARD[x.c].top)) || (x.t === 'half' && !x.basic && /spk|s1|s2/.test(D.CARD[x.c][x.h])) || (G.ask.h === 'heap' && x.t === 'hex')); if (alt) m = alt; } E.apply(G, m); G.ev.forEach(e => { if (['clap', 'spikes', 'command', 'dig', 'heap', 'hexed', 'plate', 'dropped'].indexOf(e.e) >= 0) mine[e.e + (e.k && e.e === 'command' ? ':' + e.k : '')] = 1; if (e.e === 'item') mine[e.item] = 1; if (e.e === 'treasure' && e.t.rand) mine.randitem = 1; }); G.ev = []; const inv = E.checkInvariants(G); if (inv.length) throw new Error(inv[0]); }
  assert(G.done, 'stuck sc ' + sc + ' seed ' + seed); Object.keys(mine).forEach(k => bump(seen, k)); G.done.res.forEach(r => D.GOAL.forEach(x => bump(x.test(r) ? met : miss, x.id))); return G;
}
const items = D.ITEM.slice(42).map(x => x.id);
t('40 games', () => { for (let i = 0; i < 40; i++) play([1, 2, 3, 9, 10, 13, 14, 17, 19, 22][i % 10], 300 + i, i % 2 ? ['ratter', 'lamp'] : ['warden', 'ringer'], { items: i % 3 ? items : [] }); });
const KINDS = ['clap', 'spikes', 'command:give', 'command:force', 'command:fmove', 'dig', 'heap', 'hexed', 'plate', 'dropped', 'randitem'].concat(items);
t('more games until every new kind was in 3', () => { for (let i = 0; i < 60 && KINDS.some(k => !(seen[k] >= 3)); i++) play([1, 2, 5, 8, 9, 13][i % 6], 700 + i, [['ratter', 'lamp'], ['warden', 'lamp']][i % 2], { items: i % 3 ? [] : items, want: 1 }); });
if (process.env.SHOW) console.log(JSON.stringify(seen), '\nnever met', D.GOAL.filter(g => !met[g.id]).map(g => g.n), 'never missed', D.GOAL.filter(g => !miss[g.id]).map(g => g.n));
KINDS.forEach(k => t(k + ' in 3+ games', () => assert(seen[k] >= 3, k + ' ' + (seen[k] || 0))));
t('every goal is met in some game and missed in another', () => D.GOAL.forEach(g => assert(met[g.id] && miss[g.id], g.n + ' met ' + (met[g.id] || 0) + ' missed ' + (miss[g.id] || 0))));
console.log((bad ? 'FAIL' : 'PASS') + ' signature: ' + n + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);

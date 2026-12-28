// Clockwork Cadets, the rules. No page, no picture. Everything that can be chosen is a question {who, k, opts}; answer with the index of an option.
// A game is setup + seed + the list of answers: save and undo replay it. Every event says who did what and why.
const CC_ENGINE = (() => {
const D = typeof CC_DATA !== 'undefined' ? CC_DATA : require('./data.js');
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1], EL = ['coal', 'cam', 'spark', 'steel'], COL = { coal: 'R', cam: 'G', spark: 'Y', steel: 'B' }, SIDE = { N: 0, E: 1, S: 2, W: 3 };
const END = { end: 1 }, BOOM = { boom: 1 }, PEEK = { peek: 'dice' }, PEEK_CARD = { peek: 'card' };
let LOG = null, CUR = null, SRC = null;   // SRC: the table whose copy goes on every event (snap games and rehearsals only)
const mark = (G, seg, i) => { if (CUR) CUR.mark = { seg, i, G: clone(G), at: CUR.ans.length }; };
const FIXED = ['cell', 'spike', 'gate', 'school'];
function clone(G) { const H = {}; for (const k in G) H[k] = FIXED.includes(k) || typeof G[k] !== 'object' || G[k] === null ? G[k] : copy(G[k]); return H; }
function copy(x) { if (typeof x !== 'object' || x === null) return x; if (Array.isArray(x)) { if (typeof x[0] !== 'object') return x.slice(); const a = new Array(x.length); for (let i = 0; i < a.length; i++) a[i] = copy(x[i]); return a; } const o = {}; for (const k in x) { const v = x[k]; o[k] = typeof v === 'object' && v !== null ? copy(v) : v; } return o; }
const ev = (e, o) => { if (LOG) { const x = { e, ...o }; if (SRC) x.G = clone(SRC); LOG.push(x); } };
const K = (r, c) => r + ',' + c, RC = k => { const i = k.indexOf(','); return [+k.slice(0, i), +k.slice(i + 1)]; };
const cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d));

// ---------- chance ----------
function rnd(G) { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (G, n) => Math.floor(rnd(G) * n);
// G.rehearse (set only on the private copy of a rehearsal) makes the dice and the hidden cards stop the rehearsal before anything changes
function shuffle(G, a) { if (G.rehearse) throw PEEK_CARD; for (let i = a.length - 1; i > 0; i--) { const j = ri(G, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const FORCE = {};   // tests only: FORCE.rune = ['R'], FORCE.num = [3]
function rune(G, who, why) { if (G.rehearse) throw PEEK; const c = FORCE.rune && FORCE.rune.length ? FORCE.rune.shift() : 'RGYB'[Math.floor(ri(G, 12) / 3)]; ev('rune', { who, c, why }); return c; }
function num(G, who, why) { if (G.rehearse) throw PEEK; const n = FORCE.num && FORCE.num.length ? FORCE.num.shift() : 1 + ri(G, 6); ev('num', { who, n, why }); return n; }
const dirOf = (G, c) => G.compass.indexOf(c);
function draw(G, a, b, n) { if (G.rehearse) throw PEEK_CARD; const L = []; while (n-- > 0) { if (!G[a].length) { if (!G[b].length) break; G[a] = shuffle(G, G[b]); G[b] = []; ev('reshuffle', { what: a }); } L.push(G[a].pop()); } return L; }

// ---------- the board ----------
function board(m) {
  const g = Array.from({ length: m.rows }, () => Array(m.cols).fill(' ')), spike = {}, gate = {}, school = {};
  for (const [f, q, tr, tc] of m.tiles) {
    const t = D.TILE[f], rot = (r, c) => { for (let i = 0; i < q; i++) [r, c] = [c, 5 - r]; return [r + tr * 6, c + tc * 6]; };
    t.rows.forEach((s, r) => [...s].forEach((x, c) => { const [a, b] = rot(r, c); g[a][b] = x; }));
    for (const [r, c, s] of t.spikes) { const [a, b] = rot(r, c); spike[K(a, b) + ',' + (SIDE[s] + q) % 4] = 1; }
    for (const [r, c, s, col] of t.gates) { const [a, b] = rot(r, c), d = (SIDE[s] + q) % 4; gate[K(a, b) + ',' + d] = col; gate[K(a + DR[d], b + DC[d]) + ',' + (d + 2) % 4] = col; }
  }
  const put = (r, c) => { school[K(r, c)] = 1; g[r][c] = '.'; };
  if (m.school === 'W') for (let k = 0; k < 3; k++) for (let r = k; r < 6 - k; r++) put(r, k);
  if (m.school === 'S') for (let k = 0; k < 3; k++) for (let c = k; c < 6 - k; c++) put(5 - k, c);
  if (m.school === 'N1') for (let k = 0; k < 3; k++) for (let c = k; c < 6 - k; c++) put(k, 6 + c);
  return { cell: g.map(r => r.join('')), spike, gate, school };
}
const cell = (G, r, c) => r < 0 || c < 0 || r >= G.H || c >= G.W ? ' ' : G.cell[r][c];
const solid = (G, r, c) => { const x = cell(G, r, c); return x === ' ' || x === '#' || r >= G.wall; };
const suitAt = (G, r, c) => G.suits.findIndex(s => s.r === r && s.c === c);
const bombAt = (G, r, c) => !!G.bomb && G.bomb.r === r && G.bomb.c === c;
const bossAt = (G, r, c) => !!G.boss && r >= G.boss.r && r <= G.boss.r + 1 && c >= G.boss.c && c <= G.boss.c + 1;
const bossCells = G => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => [G.boss.r + a, G.boss.c + b]);
const shardAt = (G, r, c, st = 'board') => G.shards.findIndex(s => s.st === st && s.r === r && s.c === c);
const taken = (G, r, c) => suitAt(G, r, c) >= 0 || bombAt(G, r, c) || bossAt(G, r, c) || !!G.bt[K(r, c)];
const isRune = x => x === 'R' || x === 'G' || x === 'B' || x === 'Y';
const order = G => G.suits.map((_, i) => (G.first + i) % G.suits.length);
const gateAt = (G, r, c, d) => G.gate[K(r, c) + ',' + d];
const top = s => s.st[s.st.length - 1];
const el = k => (D.CARD[k] || D.PLAN[k]).el || D.PLAN[k].when;
const has = (G, id) => G.suits.some(s => s.plans.some(p => p.id === id && !p.used && G.gears >= D.PLAN[id].gear));
const own = (G, i, id) => G.suits[i].plans.find(p => p.id === id && !p.used && G.gears >= D.PLAN[id].gear);

// ---------- set-up ----------
function init(o) {
  const m = D.MISSION[o.mission || 0], n = o.cadets.length, b = board(m), easy = o.level === 'easy';
  const G = { m: m.n, easy, sand: o.sand !== false, rng: (o.seed || 1) | 0, H: m.rows, W: m.cols, ...b, compass: m.compass, uid: 1, bt: {}, shards: [], bomb: null, boss: null, hp: 0, max: 0, rune: { R: 1, G: 1, B: 1, Y: 1 }, forever: {}, kills: 0, gears: 0, felled: 0, round: 0, first: 0, phase: 'setup', wall: 99, speed: 1, flow: false, pads: 0, esc: 0, timed: false, over: null, hands: o.cadets.map(() => []), home: 0, waves: false, depth: 0 };
  G.suits = o.cadets.map(id => ({ id, r: -1, c: -1, f: 0, line: Array.from({ length: 6 }, () => ({ st: [], dmg: null })), sys: [], carry: false, plans: [], bombs: -1 }));
  G.deck = shuffle(G, Object.values(D.CARD).flatMap(c => Array(c.copies).fill(c.id))); G.dis = [];
  G.ddeck = shuffle(G, Object.values(D.DMG).filter(c => c.since <= m.n).flatMap(c => Array(c.copies).fill(c.id))); G.ddis = [];
  G.bdeck = []; G.bdis = [];
  const hp = m.health ? m.health[easy ? 'easy' : 'normal'] : 0;
  if (m.bomb) G.bomb = { r: m.bomb[0], c: m.bomb[1], hp, max: hp };
  else if (m.boss) { G.boss = { r: m.boss[0], c: m.boss[1], hp, max: hp, line: { coal: [], cam: [], steel: [], spark: [] } }; G.bdeck = shuffle(G, Object.values(D.BOSS).flatMap(c => Array(c.copies).fill(c.id))); }
  else G.hp = G.max = hp;
  if (m.wall) G.wall = m.wall;
  (m.shards || []).forEach(([r, c]) => G.shards.push({ r, c, st: 'board', seen: false }));
  if (m.beetles === 'runes') G.cell.forEach((s, r) => [...s].forEach((x, c) => { if (isRune(x) && !bossAt(G, r, c)) G.bt[K(r, c)] = G.uid++; }));
  else m.beetles.forEach(([r, c]) => { G.bt[K(r, c)] = G.uid++; });
  return G;
}

// ---------- questions ----------
function* ask(who, k, opts, more) { if (opts.length === 1) return opts[0]; return opts[yield { who, k, opts, ...more }]; }
function over(G, win, why) { if (!G.over) { G.over = { win, why }; ev('over', { win, why }); } throw END; }

// ---------- damage ----------
function whole(G, i) { return G.suits[i].line.map((s, j) => j).filter(j => !G.suits[i].line[j].dmg); }
function toss(G, st) { for (const c of st) if (D.CARD[c.k]) G.dis.push(c.k); }
function* hurt(G, i, n, why) {
  if (n <= 0) return;
  if (++G.depth > 60) { G.depth--; return; }
  const s = G.suits[i]; ev('hurt', { who: i, n, why });
  while (n > 0) {
    const o = [{ take: n }];
    whole(G, i).forEach(j => { const t = top(s.line[j]); if (!t) return; if (t.k === 'boiler') o.push({ boiler: j }); if (t.k === 'lance' && t.held) o.push({ shield: j }); });
    if (own(G, i, 'roll')) o.push({ plan: 'roll' });
    const a = yield* ask(i, 'damage', o, { n, why });
    if (a.take) break;
    if (a.shield !== undefined) { top(s.line[a.shield]).held--; n--; ev('shield', { who: i, slot: a.shield, why }); continue; }
    if (a.boiler !== undefined) {
      const st = s.line[a.boiler].st, lv = st.length; s.line[a.boiler].st = []; toss(G, st); ev('boiler', { who: i, slot: a.boiler, lv, why });
      yield* hitAll(G, near(G, s.r, s.c, lv, 'coal'), i, 'coal', 'boiler');
    } else {
      s.plans.find(p => p.id === 'roll').used = true; ev('plan', { who: i, id: 'roll', why });
      const w = yield* ask(i, 'way', [0, 1, 2, 3].map(d => ({ way: d })), { why: 'roll' });
      yield* step(G, { suit: i }, w.way, { by: i, why: 'roll' });
      s.f = (yield* ask(i, 'face', [0, 1, 2, 3].map(d => ({ face: d })), { why: 'roll' })).face; ev('turn', { who: i, f: s.f, why: 'roll' });
    }
    n = 0;
  }
  for (; n > 0; n--) {
    if (s.carry) yield* drop(G, i);
    const [id] = draw(G, 'ddeck', 'ddis', 1); if (!id) break;
    yield* fault(G, i, id, why);
  }
  G.depth--;
}
function* fault(G, i, id, why) {
  const s = G.suits[i], c = D.DMG[id]; ev('fault', { who: i, id, why });
  if (c.kind === 'system') { s.sys.push(id); return; }
  yield* faultDo(G, i, id);
  if (c.kind === 'once') { G.ddis.push(id); return; }
  let j; const w = whole(G, i);
  if (own(G, i, 'hitme') && w.length) j = (yield* ask(i, 'cover', w.map(x => ({ slot: x })), { id })).slot; else j = num(G, i, 'which slot is covered') - 1;
  if (s.line[j].dmg) G.ddis.push(s.line[j].dmg);
  s.line[j].dmg = id; ev('cover', { who: i, slot: j, id });
}
function swapSlots(G, i, a, b, why) { const L = G.suits[i].line; [L[a], L[b]] = [L[b], L[a]]; ev('swap', { who: i, a, b, why }); }
function* faultDo(G, i, id) {
  const s = G.suits[i], x = { by: i, why: id }, go = function* (d, n) { while (n-- > 0) { const R = yield* step(G, { suit: i }, d, x); if (!R.moved || R.stop) break; } };
  const turn = q => { s.f = (s.f + q) % 4; ev('turn', { who: i, f: s.f, why: id }); };
  switch (id) {
    case 'stuckL': return yield* go((s.f + 3) % 4, 1);
    case 'stuckR': return yield* go((s.f + 1) % 4, 1);
    case 'stuckB': return yield* go((s.f + 2) % 4, 1);
    case 'wildMove': return yield* go(dirOf(G, rune(G, i, id)), 2);
    case 'spinL': return turn(3); case 'spinR': return turn(1); case 'spinB': return turn(2);
    case 'wildSpin': s.f = dirOf(G, rune(G, i, id)); return ev('turn', { who: i, f: s.f, why: id });
    case 'rocket': yield* go(s.f, 3); return turn(2);
    case 'swap12': return swapSlots(G, i, 0, 1, id); case 'swap34': return swapSlots(G, i, 2, 3, id); case 'swap56': return swapSlots(G, i, 4, 5, id);
    case 'mirror': swapSlots(G, i, 0, 5, id); swapSlots(G, i, 1, 4, id); return swapSlots(G, i, 2, 3, id);
    case 'double': for (let k = 0; k < 2; k++) { if (s.carry) yield* drop(G, i); const [q] = draw(G, 'ddeck', 'ddis', 1); if (q) yield* fault(G, i, q, id); } return;
    case 'beam': { const L = order(G).filter(j => j !== i && (G.suits[j].r === s.r || G.suits[j].c === s.c)); for (const j of L) yield* hurt(G, j, 1, id); return; }
    case 'gas': { const L = order(G).filter(j => j !== i && cheb(G.suits[j].r, G.suits[j].c, s.r, s.c) <= 1); for (const j of L) yield* hurt(G, j, 1, id); return; }
    case 'switch': { const n = G.suits.length, j = num(G, i, id) <= 3 ? (i + 1) % n : (i + n - 1) % n, t = G.suits[j]; if (j === i) return; [s.r, t.r] = [t.r, s.r]; [s.c, t.c] = [t.c, s.c]; [s.f, t.f] = [t.f, s.f]; return ev('switch', { who: i, with: j, why: id }); }
  }
}
function* repair(G, i, why) {
  const s = G.suits[i], o = [{ no: 1 }];
  s.line.forEach((x, j) => { if (x.dmg) o.push({ fix: j }); }); [...new Set(s.sys)].forEach(id => o.push({ sys: id }));
  if (o.length > 1) fixIt(G, i, yield* ask(i, 'repair', o, { why }), why);
}
function fixIt(G, i, a, why) {
  const s = G.suits[i];
  if (a.fix !== undefined) { ev('repair', { who: i, slot: a.fix, id: s.line[a.fix].dmg, why }); G.ddis.push(s.line[a.fix].dmg); s.line[a.fix].dmg = null; }
  else if (a.sys) { ev('repair', { who: i, id: a.sys, why }); G.ddis.push(a.sys); s.sys.splice(s.sys.indexOf(a.sys), 1); }
}
function bombHurt(G, n, why) { if (!G.bomb || n <= 0) return; G.bomb.hp = Math.max(0, G.bomb.hp - n); ev('heart', { n: -n, hp: G.bomb.hp, why }); if (!G.bomb.hp) over(G, false, 'heart'); }
function doom(G, n, why) { G.hp = Math.max(0, G.hp - n); ev('home', { n: -n, hp: G.hp, why }); if (!G.hp) over(G, false, why); }

// ---------- glass pieces ----------
const breakable = G => G.m === 0 || G.m === 6 || G.m === 10;
const superOff = G => G.m !== 10 || G.shards.every(s => s.st === 'gone');
function* smash(G, n, by, why) {
  const s = G.shards[n]; if (s.st !== 'board') return; s.st = 'gone'; ev('smash', { who: by, r: s.r, c: s.c, why });
  if (G.m === 0 && G.shards.every(x => x.st === 'gone')) throw BOOM;
}
function* drop(G, i) {
  const s = G.suits[i], n = G.shards.findIndex(x => x.st === 'carry' && x.by === i); if (n < 0) { s.carry = false; return; }
  const d = dirOf(G, rune(G, i, 'where the glass falls')), r = s.r + DR[d], c = s.c + DC[d], j = suitAt(G, r, c);
  if (solid(G, r, c) || shardAt(G, r, c) >= 0 || shardAt(G, r, c, 'locked') >= 0 || bossAt(G, r, c) || (j >= 0 && G.suits[j].carry)) { ev('catch', { who: i }); return; }
  s.carry = false; Object.assign(G.shards[n], { st: 'board', r, c, by: -1 }); ev('drop', { who: i, r, c });
  if (j >= 0) yield* take(G, j);
}
function* take(G, i) {
  const s = G.suits[i], n = shardAt(G, s.r, s.c);
  if (n >= 0 && !s.carry) {
    const g = G.shards[n]; g.st = 'carry'; g.by = i; s.carry = true; ev('take', { who: i, r: s.r, c: s.c });
    if (!g.seen) { g.seen = true; if (G.m === 2) { G.esc++; ev('worse', { n: G.esc, why: 'glass' }); } }
  }
  if (!s.carry) return;
  const g = G.shards.find(x => x.st === 'carry' && x.by === i);
  if (G.m === 2 && G.school[K(s.r, s.c)]) { g.st = 'gone'; s.carry = false; G.home++; ev('deliver', { who: i, n: G.home }); if (G.home === 3) over(G, true, 'glass'); }
  if (G.m === 7 && inZone(G, s.r, s.c) && shardAt(G, s.r, s.c, 'locked') < 0) { const c = cell(G, s.r, s.c); Object.assign(g, { st: 'locked', r: s.r, c: s.c }); s.carry = false; G.home++; G.rune[c] = 0; G.forever[c] = 1; ev('deliver', { who: i, n: G.home, c }); }
}
const inZone = (G, r, c) => G.m === 7 && r >= 2 && r <= 3 && c >= 8 && c <= 9;
function setRune(G, c, on, who, why) { if (G.forever[c] || G.rune[c] === on) return; G.rune[c] = on; ev('shieldrune', { c, on, who, why }); }

// ---------- walking, shoving, oil, towing ----------
const pos = (G, e) => e.bomb ? G.bomb : G.suits[e.suit];
const nm = e => e.bomb ? 'heart' : e.suit;
function* arrive(G, e, x) {   // a suit or the heart now stands on a new space; returns true when it must stop
  const p = pos(G, e), r = p.r, c = p.c, k = K(r, c), t = cell(G, r, c);
  if (G.bt[k]) {
    delete G.bt[k]; ev('trample', { who: nm(e), r, c, why: x.why });
    if (e.bomb) bombHurt(G, 1, 'trample');
    else if (x.lance && e.suit === x.by) { const s = x.lance; if ((s.held || 0) < (has(G, 'spikes') ? 2 : 1)) { s.held = (s.held || 0) + 1; ev('hold', { who: x.by }); } }
    yield* felled(G, r, c, x.by, x.why);
  }
  if (p.r !== r || p.c !== c) return true;
  if (e.bomb) {
    if (G.m === 1 && !G.school[k] && !G.timed && G.sand) { G.timed = true; ev('worse', { n: 1, why: 'sand glass' }); }
    if (t === 'L') bombHurt(G, 1, 'lava');
    if (t === 'P') {
      if (G.m === 1) over(G, true, 'pad');
      if (G.bomb.hp < G.bomb.max) { G.bomb.hp++; ev('heart', { n: 1, hp: G.bomb.hp, why: 'pad' }); }
      if (G.m === 5) { const q = D.MISSION[5].pads[G.pads]; if (q && q[0] === r && q[1] === c) { G.pads++; ev('pad', { n: G.pads }); if (G.pads === 3) over(G, true, 'pads'); if (G.easy && G.pads === 2) G.flow = true; } }
    }
    if (G.m === 8 && r === 10 && c === 15) over(G, true, 'deploy');
    return t === 'L';
  }
  const i = e.suit, s = p;
  if (G.shards.length) { if (breakable(G)) { const n = shardAt(G, r, c); if (n >= 0) yield* smash(G, n, i, 'trample'); } else yield* take(G, i); }
  if (isRune(t) && (G.boss || Object.keys(G.gate).length)) setRune(G, t, 0, i, 'stands on the rune');
  if (t === 'P') yield* repair(G, i, 'pad');
  rowWin(G);
  if (G.m === 4) { const n = r < 6 ? 2 : r < 12 ? 1 : 0; if (n > G.esc) { G.esc = n; ev('worse', { n, why: 'tile' }); } }
  if (s.bombs === G.round) { const L = near(G, s.r, s.c, 1, null); if (L.length) yield* hitSome(G, L, 1, i, null, 'bombs'); }
  if (t === 'L') { yield* hurt(G, i, 1, 'lava'); return true; }
  return s.r !== r || s.c !== c;
}
function rowWin(G) { if ((G.m === 4 || G.m === 9) && G.suits.every(s => s.r === 0)) over(G, true, 'row'); }
// one space in direction d, then on over oil. x: {by: whose doing, why, col: colour of the move card, lance, shoved}
function* step(G, e, d, x) {
  const p = pos(G, e), path = []; let met = false, stop = false, slid = false, blocked = null;
  for (;;) {
    const r = p.r, c = p.c, nr = r + DR[d], nc = c + DC[d];
    if (solid(G, nr, nc)) {
      met = true; blocked = 'rock'; ev('bump', { who: nm(e), d, why: x.why });
      if (G.spike[K(r, c) + ',' + d]) { if (e.bomb) bombHurt(G, 1, 'spikes'); else { stop = true; yield* hurt(G, e.suit, 1, 'spikes'); } }
      else if (e.bomb && nr >= G.wall && nr < G.H) bombHurt(G, 1, 'slag');
      break;
    }
    const g = gateAt(G, r, c, d);
    if (g && !e.bomb && G.rune[g] && x.col !== g) { met = true; blocked = 'gate'; ev('gate', { who: e.suit, c: g, why: x.why }); break; }
    if (bossAt(G, nr, nc)) { met = true; blocked = 'king'; break; }
    const j = suitAt(G, nr, nc), o = j >= 0 ? { suit: j } : bombAt(G, nr, nc) ? { bomb: 1 } : null;
    if (o) {
      met = true; ev('shove', { who: nm(e), whom: nm(o), d, why: x.why });
      const R = yield* step(G, o, d, { ...x, lance: null, shoved: 1 });
      if (j >= 0 && R.moved && !e.bomb) yield* helped(G, j);
      if (suitAt(G, nr, nc) >= 0 || bombAt(G, nr, nc) || p.r !== r || p.c !== c) { blocked = 'full'; break; }
    }
    const b = !!G.bt[K(nr, nc)] || shardAt(G, nr, nc) >= 0 && breakable(G);
    path.push([r, c]); p.r = nr; p.c = nc; ev('move', { who: nm(e), r: nr, c: nc, d, slide: slid, why: x.why });
    if (b) met = true;
    if (g && !e.bomb) setRune(G, g, 1, e.suit, 'passed the gate');
    if (yield* arrive(G, e, x)) { stop = true; break; }
    if (cell(G, p.r, p.c) !== 'O') break;
    slid = true;
  }
  const moved = path.length > 0;
  if (!e.bomb && moved && (path.length > 1 || x.shoved && x.by !== e.suit)) { const s = G.suits[e.suit]; if (s.sys.includes('skid')) { s.f = dirOf(G, rune(G, e.suit, 'skid')); ev('turn', { who: e.suit, f: s.f, why: 'skid' }); } }
  return { moved, met, stop, path, blocked };
}
function* helped(G, j) { if (has(G, 'wrench')) yield* repair(G, j, 'wrench'); }
function towable(G, i, d) {
  const s = G.suits[i], r = s.r + DR[d], c = s.c + DC[d], L = [];
  if (solid(G, r, c) || suitAt(G, r, c) >= 0 || bombAt(G, r, c) || bossAt(G, r, c)) return L;
  for (let q = 0; q < 4; q++) if (q !== d) { const a = s.r + DR[q], b = s.c + DC[q], j = suitAt(G, a, b), g = gateAt(G, s.r, s.c, q); if (j >= 0 && !(g && G.rune[g])) L.push({ suit: j }); if (bombAt(G, a, b)) L.push({ bomb: 1 }); }
  return L;
}
function* drag(G, i, o, path, x) {
  const p = pos(G, o); let any = false;
  for (const [r, c] of path) {
    if (suitAt(G, r, c) >= 0 || bombAt(G, r, c)) break;
    const d = [0, 1, 2, 3].find(q => p.r + DR[q] === r && p.c + DC[q] === c); if (d === undefined) break;
    const g = gateAt(G, p.r, p.c, d); if (g && !o.bomb) { if (G.rune[g] && x.col !== g) break; }
    p.r = r; p.c = c; any = true; ev('tow', { who: i, whom: nm(o), r, c, why: x.why });
    if (g && !o.bomb) setRune(G, g, 1, o.suit, 'passed the gate');
    if (yield* arrive(G, o, { by: i, why: x.why })) break;
  }
  if (any && !o.bomb) yield* helped(G, o.suit);
}
// n spaces; way(): direction of the next one
function* walk(G, i, way, n, x) {
  let met = false, stop = false;
  while (n > 0) {
    const d = yield* way(n), T = n >= 2 && x.col ? towable(G, i, d) : [];
    const col = x.col && gateAt(G, G.suits[i].r, G.suits[i].c, d); if (col && G.rune[col] && col !== x.col) T.length = 0;
    const a = T.length ? yield* ask(i, 'tow', [{ alone: 1 }, ...T.map(o => ({ tow: o }))], { why: x.why, left: n }) : { alone: 1 };
    const R = yield* step(G, { suit: i }, d, x);
    met = met || R.met; n -= a.tow ? 2 : 1;
    if (a.tow && R.moved) yield* drag(G, i, a.tow, R.path, x);
    if (R.stop) { stop = true; break; }
    if (!R.moved) break;
  }
  return { met, stop };
}

// ---------- hitting ----------
// a target: {b: beetle space} | {s: glass number} | {king: 1}. e = element of the hit, null = a plan (no colour)
const kingOpen = (G, e) => !!G.boss && superOff(G) && (e ? !G.rune[COL[e]] : 'RGBY'.split('').some(c => !G.rune[c]));
function targets(G, f, e) {
  const L = [];
  for (const k in G.bt) { const [r, c] = RC(k); if (f(r, c)) L.push({ b: k, r, c }); }
  if (breakable(G)) G.shards.forEach((s, n) => { if (s.st === 'board' && f(s.r, s.c)) L.push({ s: n, r: s.r, c: s.c }); });
  if (kingOpen(G, e)) { const q = bossCells(G).find(([r, c]) => f(r, c)); if (q) L.push({ king: 1, r: q[0], c: q[1] }); }
  return L;
}
const near = (G, r, c, n, e) => targets(G, (a, b) => cheb(a, b, r, c) <= n, e);
const same = (a, b) => a.b !== undefined ? a.b === b.b : a.s !== undefined ? a.s === b.s : !!b.king;
const alive = (G, t, e) => t.b ? !!G.bt[t.b] : t.s !== undefined ? G.shards[t.s].st === 'board' : kingOpen(G, e);
function* hit(G, t, by, e, why) {
  if (!alive(G, t, e)) return false;
  if (t.b) { delete G.bt[t.b]; ev('hit', { who: by, r: t.r, c: t.c, why }); yield* felled(G, t.r, t.c, by, why); return true; }
  if (t.s !== undefined) { yield* smash(G, t.s, by, why); return false; }
  let c = e && COL[e]; if (!c) c = (yield* ask(by, 'colour', 'RGBY'.split('').filter(q => !G.rune[q]).map(q => ({ c: q })), { why })).c;
  G.boss.hp--; ev('kinghit', { who: by, hp: G.boss.hp, c, why }); setRune(G, c, 1, by, 'the king was hit');
  if (G.boss.hp <= 0) { if (G.m !== 6) over(G, true, 'king'); yield* unslot(G, by, 'king at 0'); G.boss.hp = G.boss.max; }
  return false;
}
function* hitAll(G, L, by, e, why) { for (const t of L) yield* hit(G, t, by, e, why); }
function* hitSome(G, L, n, by, e, why) {
  L = L.slice();
  while (n-- > 0 && L.length) { L = L.filter(t => alive(G, t, e)); if (!L.length) break; const a = yield* ask(by, 'target', L.map(t => ({ hit: t })), { why, left: n + 1 }); L = L.filter(t => !same(t, a.hit)); yield* hit(G, a.hit, by, e, why); }
}
function* felled(G, r, c, by, why) {
  G.felled++;
  if (G.m === 0) { if (G.waves && !Object.keys(G.bt).length) over(G, true, 'yard'); return; }
  if (by >= 0 && G.suits[by].sys.includes('nocount')) return ev('kill', { who: by, n: 0, kills: G.kills, why });
  const n = by >= 0 && has(G, 'six') && G.suits.some((s, j) => j !== by && cheb(s.r, s.c, r, c) <= 1) ? 2 : 1;
  G.kills += n; let gear = false;
  if (G.kills >= 5) { G.kills -= 5; if (G.gears < 15) { G.gears++; gear = true; } }
  ev('kill', { who: by, n, kills: G.kills, gears: G.gears, gear, why });
  if (gear && by >= 0 && has(G, 'charge')) { const L = near(G, r, c, 1, null); if (L.length) yield* hitSome(G, L, 1, by, null, 'charge'); }
}

// ---------- the cards ----------
const LR = f => [{ face: (f + 3) % 4, q: 3 }, { face: (f + 1) % 4, q: 1 }];
function* turnCard(G, i, lv, why) {
  const s = G.suits[i], o = LR(s.f); if (lv > 1) o.push({ face: (s.f + 2) % 4, q: 2 }); if (lv > 2) o.push({ face: s.f, q: 0 });
  s.f = (yield* ask(i, 'turn', o, { why, lv })).face; ev('turn', { who: i, f: s.f, why });
}
const at = (s, a, b) => { const d = s.f, e = (s.f + 1) % 4; return K(s.r + DR[d] * a + DR[e] * b, s.c + DC[d] * a + DC[e] * b); };
const inSet = (G, keys, e) => { const S = new Set(keys); return targets(G, (r, c) => S.has(K(r, c)), e); };
function* doCard(G, i, card, lv) {
  const k = card.k, s = G.suits[i], C = D.CARD[k], fwd = function* () { return s.f; };
  ev('card', { who: i, k, lv });
  let o = s; const from = function* () { if (own(G, i, 'relay') && G.suits.length > 1) o = G.suits[(yield* ask(i, 'origin', [i, ...order(G).filter(j => j !== i)].map(j => ({ suit: j })), { why: k })).suit]; };
  const x = { by: i, why: k, col: C && C.kind === 'move' ? COL[C.el] : undefined };
  switch (k) {
    case 'sickle': yield* turnCard(G, i, lv, k); return yield* hitSome(G, near(G, s.r, s.c, has(G, 'props') ? 2 : 1, 'steel'), lv, i, 'steel', k);
    case 'drum': case 'boiler': return yield* turnCard(G, i, lv, k);
    case 'coil': yield* turnCard(G, i, lv, k); return yield* hitAll(G, targets(G, (r, c) => { const a = Math.abs(r - s.r), b = Math.abs(c - s.c); return a === b && a >= 1 && a <= lv; }, 'spark'), i, 'spark', k);
    case 'lance': return yield* walk(G, i, fwd, lv, { ...x, lance: card });
    case 'dash': {
      yield* walk(G, i, fwd, lv, x); const L = [at(s, 0, -1), at(s, 0, 1)]; if (has(G, 'burn')) L.push(at(s, 0, -2), at(s, 0, 2));
      return yield* hitAll(G, inSet(G, L, 'coal'), i, 'coal', k);
    }
    case 'tilt': { const a = [[1, 2], [2, 4], [3, 6]][lv - 1], q = []; for (let n = a[0]; n <= a[1]; n++) q.push({ go: n }); return yield* walk(G, i, fwd, (yield* ask(i, 'far', q, { why: k })).go, x); }
    case 'side': {
      const ways = () => [0, 3, 1].concat(has(G, 'backstep') ? [2] : []).map(q => ({ way: (s.f + q) % 4 })), free = has(G, 'ace'); let d = null;
      return yield* walk(G, i, function* () { if (d === null || free) d = (yield* ask(i, 'way', ways(), { why: k })).way; return d; }, lv, x);
    }
    case 'dart': yield* from(); return yield* hitSome(G, near(G, o.r, o.c, lv + (has(G, 'bead') ? 1 : 0), 'cam'), has(G, 'twin') ? 2 : 1, i, 'cam', k);
    case 'fan': {
      yield* from(); const P = [[1, 0], [2, 0]]; if (lv > 1) P.push([2, -1], [2, 1]); if (lv > 2) P.push([3, -1], [3, 0], [3, 1]);
      const L = P.map(([a, b]) => at(o, a, b)); if (has(G, 'scoops')) P.forEach(([a, b]) => L.push(at(o, -a, b)));
      return yield* hitAll(G, inSet(G, L, 'coal'), i, 'coal', k);
    }
    case 'saw': {
      yield* from(); const d = o.f, r0 = o.r, c0 = o.c; let kinged = false;
      for (let n = 0; n < lv; n++) {
        let t = null;
        for (let r = r0 + DR[d], c = c0 + DC[d]; !solid(G, r, c) && suitAt(G, r, c) < 0 && !bombAt(G, r, c); r += DR[d], c += DC[d]) {
          if (G.bt[K(r, c)]) { t = { b: K(r, c), r, c }; break; }
          const q = breakable(G) ? shardAt(G, r, c) : -1; if (q >= 0) { t = { s: q, r, c }; break; }
          if (bossAt(G, r, c)) { if (!kinged && kingOpen(G, 'steel')) { t = { king: 1, r, c }; kinged = true; } break; }
        }
        if (!t) break;
        yield* hit(G, t, i, 'steel', k);
        if (own(G, i, 'barrage')) yield* hitAll(G, near(G, t.r, t.c, 1, 'steel').filter(z => !(z.king && t.king)), i, 'steel', 'barrage');
      }
      return;
    }
    case 'arc': {
      yield* from(); const done = []; let L = has(G, 'tower') ? near(G, o.r, o.c, 1, 'spark') : inSet(G, [at(o, 1, -1), at(o, 1, 0), at(o, 1, 1)], 'spark');
      for (let n = 0; n <= [1, 3, 5][lv - 1] && L.length; n++) {
        const t = (yield* ask(i, 'target', L.map(q => ({ hit: q })), { why: k, left: 1 })).hit; done.push(t);
        if (!(yield* hit(G, t, i, 'spark', k))) break;
        L = targets(G, (r, c) => Math.abs(r - t.r) === 1 && Math.abs(c - t.c) === 1, 'spark').filter(q => !done.some(z => same(z, q)));
      }
      return;
    }
    case 'burner': { const R = yield* walk(G, i, fwd, 2, { ...x, col: 'Y' }); if (!R.met && !R.stop) yield* walk(G, i, fwd, 2 + lv, { ...x, col: 'Y' }); return; }
    case 'copy': {
      const q = whole(G, i).filter(j => top(s.line[j]) && top(s.line[j]).k !== 'copy'); if (!q.length) return;
      const t = top(s.line[(yield* ask(i, 'copy', q.map(j => ({ slot: j })), { why: k })).slot]); return yield* doCard(G, i, t, lv);
    }
    case 'boomer': {
      const line = d => targets(G, (r, c) => DR[d] ? c === s.c && Math.sign(r - s.r) === DR[d] : r === s.r && Math.sign(c - s.c) === DC[d], 'steel');
      const w = [0, 1, 2, 3].filter(d => line(d).length); if (!w.length) return;
      const d = (yield* ask(i, 'way', w.map(q => ({ way: q })), { why: k })).way; return yield* hitSome(G, line(d), lv, i, 'steel', k);
    }
    case 'engine': for (let n = 0; n < lv; n++) {
      for (let q = 0; q < 30; q++) { const R = yield* step(G, { suit: i }, s.f, { ...x, col: 'R' }); if (R.met || R.stop || !R.moved) break; }
      yield* turnCard(G, i, 1, k);
    }
  }
}
function* slotDo(G, i, j) { const x = G.suits[i].line[j]; if (x.dmg) { ev('faulty', { who: i, slot: j, id: x.dmg }); yield* faultDo(G, i, x.dmg); } else if (x.st.length) { ev('slot', { who: i, slot: j }); yield* doCard(G, i, top(x), x.st.length); } }

// ---------- plans that are used once, and overdrive ----------
const WINDOW = { before: ['parts', 'bombs', 'mines', 'eureka', 'kaboom', 'jump'], after: ['kaboom', 'jump', 'reset', 'hex', 'inferno'] };
function* usePlan(G, i, id) {
  const s = G.suits[i], p = own(G, i, id); p.used = true; ev('plan', { who: i, id });
  switch (id) {
    case 'parts': {
      const L = [...new Set(G.deck.filter(k => D.CARD[k].kind !== 'attack'))].sort(); if (!L.length) return;
      const k = (yield* ask(i, 'search', L.map(q => ({ k: q })), { why: id })).k; G.deck.splice(G.deck.indexOf(k), 1); shuffle(G, G.deck);
      const o = putOpts(G, i, k); if (!o.length) { G.dis.push(k); return; } return yield* put(G, i, k, yield* ask(i, 'slot', o, { k }));
    }
    case 'bombs': s.bombs = G.round; return;
    case 'mines': { const c = (yield* ask(i, 'colour', 'RGBY'.split('').map(q => ({ c: q })), { why: id })).c; yield* hitAll(G, targets(G, (r, q) => cell(G, r, q) === c, null), i, null, id); if ((yield* ask(i, 'keep', [{ no: 1 }, { keep: 1 }], { why: id })).keep) { p.used = false; p.round = G.round; yield* hurt(G, i, 1, id); } return; }
    case 'eureka': {
      s.line.forEach(x => { if (x.dmg) { G.ddis.push(x.dmg); x.dmg = null; } }); ev('repair', { who: i, why: id });
      for (let a = 0; a < 5; a++) { const o = []; for (let b = a; b < 6; b++) if (b === a || s.line[b].st.length || s.line[a].st.length) o.push({ from: b, to: a }); const q = yield* ask(i, 'sort', o, { why: id }); if (q.from !== a) swapSlots(G, i, a, q.from, id); } return;
    }
    case 'kaboom': { const L = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) for (let r = s.r + a, c = s.c + b; cell(G, r, c) !== ' '; r += a, c += b) { const t = targets(G, (x, y) => x === r && y === c, null)[0]; if (t) { if (!(t.king && L.some(q => q.king))) L.push(t); break; } } return yield* hitAll(G, L, i, null, id); }
    case 'jump': {
      const n0 = G.felled; yield* hitAll(G, near(G, s.r, s.c, 1, null), i, null, id); const n = G.felled - n0; if (!n) return;
      const o = [0, 1, 2, 3].filter(d => { const r = s.r + DR[d] * n, c = s.c + DC[d] * n; return !solid(G, r, c) && suitAt(G, r, c) < 0 && !bombAt(G, r, c) && !bossAt(G, r, c); }).map(d => ({ way: d })); if (!o.length) return;
      const d = (yield* ask(i, 'way', o, { why: id, n })).way; s.r += DR[d] * n; s.c += DC[d] * n; const b = !!G.bt[K(s.r, s.c)]; ev('move', { who: i, r: s.r, c: s.c, d, jump: 1, why: id }); yield* arrive(G, { suit: i }, { by: i, why: id }); if (b) { p.used = false; p.round = G.round; } return;
    }
    case 'reset': return yield* slots(G, i, false);
    case 'hex': { const L = near(G, s.r, s.c, 3, null); if (!L.length) return; const t = (yield* ask(i, 'target', L.map(q => ({ hit: q })), { why: id })).hit; const M = near(G, t.r, t.c, 1, null); return yield* hitAll(G, M, i, null, id); }
    case 'inferno': {
      const T = D.MISSION[G.m].tiles.map(q => ({ tile: [q[2], q[3]] })), t = (yield* ask(i, 'tile', T, { why: id })).tile, on = (r, c) => Math.floor(r / 6) === t[0] && Math.floor(c / 6) === t[1];
      yield* hitAll(G, targets(G, on, null).filter(q => q.b), i, null, id); for (const j of order(G)) if (on(G.suits[j].r, G.suits[j].c)) yield* hurt(G, j, 1, id);
    }
  }
}
function* overdrive(G, i) {
  const s = G.suits[i]; ev('drive', { who: i });
  if (s.id === 'okko') { const w = [0, 1, 2, 3].filter(d => !solid(G, s.r + DR[d], s.c + DC[d])); if (w.length) yield* step(G, { suit: i }, (yield* ask(i, 'way', w.map(d => ({ way: d })), { why: 'drive' })).way, { by: i, why: 'drive' }); }
  if (s.id === 'dorrit') { const o = swaps(G, i); if (o.length) { const a = (yield* ask(i, 'swap', o, { why: 'drive' })).swap; swapSlots(G, i, a[0], a[1], 'drive'); } }
  if (s.id === 'fenja') { const L = near(G, s.r, s.c, 2, null); yield* hitSome(G, L, 1, i, null, 'drive'); }
  if (s.id === 'wexley') yield* repair(G, i, 'drive');
}
function* slots(G, i, rev) { for (let n = 0; n < 6; n++) yield* slotDo(G, i, rev ? 5 - n : n); }
function* windows(G, i, w) {
  const s = G.suits[i]; let drive = w === 'before' && G.gears >= 15;
  for (;;) {
    const o = [w === 'before' ? { go: 1 } : { done: 1 }]; if (w === 'before' && own(G, i, 'reverse')) o.push({ go: 1, rev: 1 });
    for (const id of WINDOW[w]) { const p = own(G, i, id); if (p && p.round !== G.round && !(id === 'bombs' && s.bombs === G.round)) o.push({ plan: id }); }
    if (drive) o.push({ drive: 1 });
    const a = yield* ask(i, w, o); if (a.go || a.done) return a;
    if (a.drive) { drive = false; yield* overdrive(G, i); } else yield* usePlan(G, i, a.plan);
  }
}
function* line(G, i) { mark(G, 'line', i); ev('line', { who: i }); const a = yield* windows(G, i, 'before'); yield* slots(G, i, !!a.rev); yield* windows(G, i, 'after'); }

// ---------- draft and programme ----------
function swaps(G, i) { const w = whole(G, i), L = G.suits[i].line, o = []; for (let a = 0; a < w.length; a++) for (let b = a + 1; b < w.length; b++) if (L[w[a]].st.length || L[w[b]].st.length) o.push({ swap: [w[a], w[b]] }); return o; }
function putOpts(G, i, k) {
  const L = G.suits[i].line, e = el(k), o = [], plan = !!D.PLAN[k];
  for (const j of whole(G, i)) {
    const x = L[j], t = top(x);
    if (!t) o.push({ put: j, how: 'new' });
    else if (el(t.k) !== e) o.push({ put: j, how: 'over' });
    else if (D.PLAN[t.k]) { if (x.st.length < 3) o.push({ put: j, how: 'under' }); }
    else { o.push({ put: j, how: 'stack' }); if (k === 'boiler' && has(G, 'inject') && x.st.length < 3) o.push({ put: j, how: 'under' }); }
  }
  return o;
}
function scrapOpts(G, i, k) {
  const o = [{ scrap: 1 }]; if (G.m === 0 && !G.waves) return [];
  if (D.SCRAP[el(k)] === 'repair') { const s = G.suits[i]; s.line.forEach((x, j) => { if (x.dmg) o.push({ scrap: 1, fix: j }); }); [...new Set(s.sys)].forEach(id => o.push({ scrap: 1, sys: id })); }
  else swaps(G, i).forEach(q => o.push({ scrap: 1, swap: q.swap }));
  return o;
}
function* put(G, i, k, a) {
  const x = G.suits[i].line[a.put];
  if (a.how === 'over') { toss(G, x.st); x.st = []; }
  if (a.how === 'under') x.st.unshift({ k }); else x.st.push({ k });
  if (a.how === 'stack') x.st.slice(0, -1).forEach(c => { delete c.held; });
  if (x.st.length > 3) toss(G, x.st.splice(0, 1));
  ev('put', { who: i, k, slot: a.put, how: a.how, lv: x.st.length });
  if (has(G, 'fuse') && (yield* ask(i, 'now', [{ no: 1 }, { now: 1 }], { slot: a.put })).now) yield* slotDo(G, i, a.put);
}
function* scrap(G, i, k, a, why) { G.dis.push(k); ev('scrap', { who: i, k, why }); if (a.swap) swapSlots(G, i, a.swap[0], a.swap[1], 'scrap'); else fixIt(G, i, a, 'scrap'); }
function* programme(G, i) {
  const s = G.suits[i], H = G.hands[i]; mark(G, 'programme', i);
  if (own(G, i, 'support') || has(G, 'support')) {
    const o = [{ no: 1 }]; whole(G, i).forEach(j => { const t = top(s.line[j]); if (t && D.CARD[t.k]) o.push({ bench: j }); });
    const a = yield* ask(i, 'bench', o); if (a.bench !== undefined) { const t = s.line[a.bench].st.pop(); yield* scrap(G, i, t.k, yield* ask(i, 'scrapfor', scrapOpts(G, i, t.k), { k: t.k }), 'support'); }
  }
  for (;;) {
    const o = [], P = s.plans.filter(p => D.PLAN[p.id].kind === 'slot' && own(G, i, p.id));
    [...new Set(H)].forEach(k => { for (const q of putOpts(G, i, k)) o.push({ k, ...q }); for (const q of scrapOpts(G, i, k)) o.push({ k, ...q }); if (!o.some(q => q.k === k)) o.push({ k, scrap: 1 }); });
    for (const p of P) for (const q of putOpts(G, i, p.id)) o.push({ k: p.id, plan: 1, ...q });
    if (!H.length) { if (!P.length) return; o.unshift({ done: 1 }); }
    const a = yield* ask(i, 'place', o, { hand: H.slice() }); if (a.done) return;
    if (a.plan) own(G, i, a.k).used = true; else H.splice(H.indexOf(a.k), 1);
    if (a.scrap) yield* scrap(G, i, a.k, a, 'draft'); else yield* put(G, i, a.k, a);
  }
}
const PICK = { spark: 'squad', cam: 'compass', steel: 'close', coal: 'point' };
function* picked(G, i, k) {
  G.hands[i].push(k); const p = PICK[D.CARD[k].el], s = G.suits[i]; if (!has(G, p)) return;
  if (p === 'point' && !near(G, s.r, s.c, 1, null).length) return;
  if ((yield* ask(i, 'bonus', [{ no: 1 }, { use: p }], { k })).no) return; ev('plan', { who: i, id: p });
  if (p === 'squad') yield* walk(G, i, function* () { return s.f; }, 2, { by: i, why: p });
  if (p === 'compass') { s.f = (yield* ask(i, 'face', [0, 1, 2, 3].map(d => ({ face: d })), { why: p })).face; ev('turn', { who: i, f: s.f, why: p }); }
  if (p === 'close') yield* step(G, { suit: i }, (yield* ask(i, 'way', [0, 1, 2, 3].map(d => ({ way: d })), { why: p })).way, { by: i, why: p });
  if (p === 'point') yield* hitSome(G, near(G, s.r, s.c, 1, null), 1, i, null, p);
}
function* draft(G, dbl) {
  mark(G, 'draft', -1);
  const N = G.suits.length, f = G.suits[G.first]; let n = dbl ? 10 : 5;
  f.line.forEach(x => { if (!x.dmg && x.st.length && top(x).k === 'drum') n += x.st.length; }); if (has(G, 'memory')) n++;
  const L = draw(G, 'deck', 'dis', n); G.pool = L; ev('deal', { who: G.first, cards: L.slice(), timed: G.timed, double: !!dbl });
  let late = false; const all = dbl ? 2 * N : 4;
  for (let t = 0; t < all && L.length; t++) {
    const i = (G.first + t) % N; let j;
    if (!late) { const u = [...new Set(L)].map(k => ({ k })); const a = u.length === 1 ? 0 : yield { who: i, k: 'pick', opts: u, pool: L.slice(), timed: G.timed }; if (a === -1) { late = true; ev('late', {}); } else j = L.indexOf(u[a].k); }
    if (late) j = ri(G, L.length);
    const [k] = L.splice(j, 1); ev('pick', { who: i, k, late }); yield* picked(G, i, k);
  }
  G.dis.push(...L); G.pool = [];
}

// ---------- beetles ----------
function btGone(G, k, why) { delete G.bt[k]; ev('walkedin', { k, why }); doom(G, 1, why); }
// one space, then on over oil. Returns the new space, null when it is gone, or the old space
function btStep(G, k, d) {
  let q = k;
  for (;;) {
    const [r, c] = RC(q), a = r + DR[d], b = c + DC[d]; if (solid(G, a, b) || taken(G, a, b)) return q;
    const n = K(a, b); G.bt[n] = G.bt[q]; delete G.bt[q]; ev('beetle', { id: G.bt[n], r: a, c: b, d }); q = n;
    if (G.m === 2 && G.school[n]) { btGone(G, n, 'school'); return null; }
    if (inZone(G, a, b)) { btGone(G, n, 'zone'); return null; }
    if (G.m === 4 && a === G.H - 1) over(G, false, 'gate');
    if (cell(G, a, b) !== 'O') return q;
  }
}
const sorted = (G, f) => Object.keys(G.bt).map(k => [f(...RC(k)), G.bt[k], k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
function btWay(G, d, n) { for (let k of sorted(G, (r, c) => -(r * DR[d] + c * DC[d]))) for (let j = 0; j < n && k; j++) k = btStep(G, k, d); }
const PREF = G => ['B', 'G', 'R', 'Y'].map(c => dirOf(G, c));
function btToHeart(G, n) {
  const f = (r, c) => Math.abs(r - G.bomb.r) + Math.abs(c - G.bomb.c);
  for (let k of sorted(G, f)) for (let j = 0; j < n && k; j++) { const [r, c] = RC(k), d = PREF(G).find(q => { const a = r + DR[q], b = c + DC[q]; return f(a, b) < f(r, c) && !solid(G, a, b) && !taken(G, a, b); }); if (d === undefined) break; k = btStep(G, k, d); }
}
function flood(G, L) { const m = {}; let q = L.map(([r, c]) => K(r, c)); q.forEach(k => { m[k] = 0; }); while (q.length) { const n = []; for (const k of q) { const [r, c] = RC(k); for (let d = 0; d < 4; d++) { const a = r + DR[d], b = c + DC[d], z = K(a, b); if (!solid(G, a, b) && m[z] === undefined) { m[z] = m[k] + 1; n.push(z); } } } q = n; } return m; }
function btRound(G, L, n) {
  const m = flood(G, L), f = (r, c) => { const x = m[K(r, c)]; return x === undefined ? 999 : x; };
  for (let k of sorted(G, f)) for (let j = 0; j < n && k; j++) { const [r, c] = RC(k), d = PREF(G).map((q, i) => [f(r + DR[q], c + DC[q]), i, q]).filter(([v, , q]) => v < f(r, c) && !taken(G, r + DR[q], c + DC[q])).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; if (!d) break; k = btStep(G, k, d[2]); }
}
const siegeWay = (r, c) => c < 6 ? 1 : c > 11 ? 3 : r > 5 ? 0 : r < 3 ? (c < 9 ? 1 : 3) : c < 8 ? 1 : c > 9 ? 3 : 0;
function siegeFar(r, c) { let n = 0; while (n < 40 && !(c >= 6 && c < 12 && r < 3 && c - 6 >= r && c - 6 < 6 - r)) { const d = siegeWay(r, c); r += DR[d]; c += DC[d]; n++; } return n; }
function spawn(G, r, c, why) { if (solid(G, r, c) || taken(G, r, c) || Object.keys(G.bt).length >= 100) return; const k = K(r, c); G.bt[k] = G.uid++; ev('new', { id: G.bt[k], r, c, why }); }
function spawnRunes(G, cols, why) { G.cell.forEach((s, r) => [...s].forEach((x, c) => { if (isRune(x) && cols.includes(x) && !inZone(G, r, c)) spawn(G, r, c, why); })); }
const colName = (r, c) => c < 6 ? 'B' : c > 11 ? 'G' : r > 5 ? 'Y' : 'R';
function* beetles(G) {
  mark(G, 'beetles', -1);
  ev('phase', { p: 'beetles' }); let c;
  switch (G.m) {
    case 0: c = rune(G, -1, 'beetles walk'); btWay(G, dirOf(G, c), 1); break;
    case 1: btToHeart(G, 1); spawnRunes(G, 'RGBY', 'every rune'); break;
    case 2: {
      const go = f => { for (const k of sorted(G, siegeFar)) if (f(...RC(k))) btStep(G, k, siegeWay(...RC(k))); };
      go(() => true); if (G.esc >= 2) go((r, q) => colName(r, q) !== 'R');
      c = rune(G, -1, 'beetles walk');
      if (c === 'R') { ev('fire', {}); for (const i of order(G)) if (G.school[K(G.suits[i].r, G.suits[i].c)]) yield* hurt(G, i, 1, 'fire'); } else if (G.esc < 2) go((r, q) => colName(r, q) === c);
      for (const z of G.esc >= 3 ? ['B', 'G', 'Y'] : c === 'R' ? [] : [c]) for (let n = 0; n < (G.esc >= 1 ? 2 : 1); n++) for (let j = 0; j < 6; j++) z === 'B' ? spawn(G, j, n, 'march') : z === 'G' ? spawn(G, j, 17 - n, 'march') : spawn(G, 11 - n, 6 + j, 'march');
      break;
    }
    case 3: case 6: case 9: case 10: c = rune(G, -1, 'beetles walk'); btWay(G, dirOf(G, c), G.m > 6 ? 2 : 1); spawnRunes(G, c, 'rune'); break;
    case 4: btWay(G, 2, G.easy ? 2 : 3); for (let r = 0; r <= G.esc; r++) for (let q = 0; q < 6; q++) spawn(G, r, q, 'gate'); break;
    case 5: btToHeart(G, 1); c = rune(G, -1, 'new beetles'); spawnRunes(G, c, 'rune'); break;
    case 7: btRound(G, [[2, 8], [2, 9], [3, 8], [3, 9]], 2); c = rune(G, -1, 'new beetles'); spawnRunes(G, c + Object.keys(G.forever).join(''), 'rune'); break;
    case 8: btRound(G, [[G.bomb.r, G.bomb.c]], 2); c = rune(G, -1, 'new beetles'); spawnRunes(G, c, 'rune'); if (c === 'R' || c === 'Y') bombHurt(G, 1, 'fuse'); break;
  }
  yield* attack(G);
}
function beside(G, r, c, eight) { let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && (eight || !a || !b) && G.bt[K(r + a, c + b)]) n++; return n; }
function* attack(G) {
  ev('phase', { p: 'attack' });
  for (const i of order(G)) { const s = G.suits[i], n = beside(G, s.r, s.c, s.sys.includes('crack')); if (n) yield* hurt(G, i, n, 'beetles'); }
  if (G.bomb) bombHurt(G, beside(G, G.bomb.r, G.bomb.c), 'beetles');
}

// ---------- the slag ----------
function* slag(G) {
  if (!G.flow) return; mark(G, 'slag', -1); const k = G.speed, n = G.suits.map(() => 0); let hb = 0; ev('phase', { p: 'slag', speed: k });
  for (let t = 0; t < k && G.wall > 0; t++) {
    const nr = --G.wall; ev('slag', { row: nr });
    for (let c = 0; c < G.W; c++) if (G.bt[K(nr, c)]) { delete G.bt[K(nr, c)]; ev('hit', { who: -1, r: nr, c, why: 'slag' }); yield* felled(G, nr, c, -1, 'slag'); }
    for (const i of order(G)) if (G.suits[i].r >= G.wall) { if (G.m === 9) over(G, false, 'slag'); n[i]++; yield* step(G, { suit: i }, 0, { by: i, why: 'slag', shoved: 1 }); }
    if (G.bomb && G.bomb.r >= G.wall) { hb++; yield* step(G, { bomb: 1 }, 0, { by: -1, why: 'slag', shoved: 1 }); }
    for (let c = 0; c < G.W; c++) if (cell(G, nr, c) === 'P') { G.speed++; ev('faster', { n: G.speed }); if (G.m === 5) { const q = D.MISSION[5].pads[G.pads]; if (q && q[0] === nr) over(G, false, 'pad'); } }
  }
  for (const i of order(G)) yield* hurt(G, i, n[i], 'slag');
  bombHurt(G, hb, 'slag');
}

// ---------- the Tin King ----------
function* unslot(G, by, why) {
  const L = D.BLINE.filter(e => G.boss.line[e].length); if (!L.length) return;
  const e = (yield* ask(by < 0 ? G.first : by, 'unslot', L.map(q => ({ slot: q, k: G.boss.line[q][G.boss.line[q].length - 1] })), { why })).slot; const k = G.boss.line[e].pop(); G.bdis.push(k); ev('unslot', { el: e, k, why });
}
function* kingStep(G, d, why) {
  const b = G.boss, C = bossCells(G).map(([r, c]) => [r + DR[d], c + DC[d]]).filter(([r, c]) => !bossAt(G, r, c));
  if (C.some(([r, c]) => solid(G, r, c))) return false;
  for (const [r, c] of C) { const j = suitAt(G, r, c); if (j >= 0) { ev('shove', { who: 'king', whom: j, d, why }); yield* step(G, { suit: j }, d, { by: j, why: 'king', shoved: 1 }); if (suitAt(G, r, c) >= 0) return false; } }
  if (C.some(([r, c]) => suitAt(G, r, c) >= 0)) return false;
  b.r += DR[d]; b.c += DC[d]; ev('king', { r: b.r, c: b.c, d, why }); yield* kingLand(G); return true;
}
function* kingLand(G) { for (const [r, c] of bossCells(G)) if (G.bt[K(r, c)]) { delete G.bt[K(r, c)]; ev('trample', { who: 'king', r, c }); yield* felled(G, r, c, -1, 'king'); } }
const kingFar = (G, r, c) => Math.max(G.boss.r - r, r - G.boss.r - 1, 0) + Math.max(G.boss.c - c, c - G.boss.c - 1, 0);
const kingCheb = (G, r, c) => Math.max(G.boss.r - r, r - G.boss.r - 1, G.boss.c - c, c - G.boss.c - 1, 0);
function* seat(G, why) { for (let n = 0; n < 200; n++) { const c = rune(G, -1, why), i = 'RGYB'.indexOf(c); if (i < G.suits.length) return i; } return G.first; }
function* kingDo(G, k, lv) {
  const S = G.suits, b = G.boss, all = f => order(G).filter(i => f(S[i], i)), harm = function* (L, n, why) { for (const i of L) yield* hurt(G, i, n, why); };
  ev('kingcard', { k, lv });
  switch (k) {
    case 'coal': return yield* harm(all(s => kingFar(G, s.r, s.c) === 1), 1, k);
    case 'cam': { const d = dirOf(G, rune(G, -1, k)); for (const i of order(G)) if (S[i].f !== d) { if ((yield* ask(i, 'obey', [{ face: d }, { take: 1 }], { why: k })).take) yield* hurt(G, i, 1, k); else { S[i].f = d; ev('turn', { who: i, f: d, why: k }); } } return; }
    case 'steel': return yield* harm(all(s => [[0, 0, -1, -1], [0, 1, -1, 1], [1, 0, 1, -1], [1, 1, 1, 1]].some(([a, c, x, y]) => { const r = (s.r - b.r - a) * x, q = (s.c - b.c - c) * y; return r === q && r > 0; })), 1, k);
    case 'spark': { const t = S[G.first], o = []; if (t.r < b.r) o.push(0); if (t.r > b.r + 1) o.push(2); if (t.c < b.c) o.push(3); if (t.c > b.c + 1) o.push(1); const w = o.filter(d => bossCells(G).every(([r, c]) => !solid(G, r + DR[d], c + DC[d]))); if (w.length) yield* kingStep(G, (yield* ask(G.first, 'kingway', w.map(d => ({ way: d })), { why: k })).way, k); return; }
    case 'shrap': { const c = rune(G, -1, k), L = all(s => cell(G, s.r, s.c) === c || [0, 1, 2, 3].some(d => cell(G, s.r + DR[d], s.c + DC[d]) === c)); return yield* harm(L, lv, k); }
    case 'junk': { const d = dirOf(G, rune(G, -1, k)); return yield* harm(all(s => d === 0 ? s.r < b.r : d === 2 ? s.r > b.r + 1 : d === 3 ? s.c < b.c : s.c > b.c + 1), lv, k); }
    case 'beams': return yield* harm(all(s => s.r === b.r || s.r === b.r + 1 || s.c === b.c || s.c === b.c + 1), lv, k);
    case 'magnet': {
      const d = dirOf(G, rune(G, -1, k));
      for (const i of order(G)) { let ok = false; if ((yield* ask(i, 'obey', [{ way: d, n: lv }, { take: 1 }], { why: k })).way !== undefined) { let n = 0; for (; n < lv; n++) { const R = yield* step(G, { suit: i }, d, { by: i, why: k }); if (!R.moved) break; if (R.stop) { n++; break; } } ok = n >= lv; } if (!ok) yield* hurt(G, i, 1, k); } return;
    }
    case 'scramble': { const a = num(G, -1, k) - 1, c = num(G, -1, k) - 1; for (const i of order(G)) if (a !== c) { if ((yield* ask(i, 'obey', [{ swap: [a, c] }, { take: lv }], { why: k })).take) yield* hurt(G, i, lv, k); else swapSlots(G, i, a, c, k); } return; }
    case 'hook': {
      const i = yield* seat(G, k), s = S[i];
      if (kingFar(G, s.r, s.c) > 1) {
        const L = []; for (let r = b.r - 1; r <= b.r + 2; r++) for (let c = b.c - 1; c <= b.c + 2; c++) if (kingFar(G, r, c) === 1 && !solid(G, r, c) && suitAt(G, r, c) < 0) L.push([Math.abs(r - s.r) + Math.abs(c - s.c), r, c]);
        const m = Math.min(...L.map(x => x[0])), o = L.filter(x => x[0] === m).map(x => ({ r: x[1], c: x[2] }));
        if (o.length) { const a = yield* ask(i, 'space', o, { why: k }); s.r = a.r; s.c = a.c; ev('move', { who: i, r: a.r, c: a.c, pulled: 1, why: k }); yield* arrive(G, { suit: i }, { by: i, why: k }); }
      }
      if (lv > 1) yield* hurt(G, i, 1, k); return;
    }
    case 'storm': { const T = new Set(bossCells(G).map(([r, c]) => K(r / 6 | 0, c / 6 | 0))); return yield* harm(all(s => T.has(K(s.r / 6 | 0, s.c / 6 | 0))), lv, k); }
    case 'nova': return yield* harm(all(s => kingCheb(G, s.r, s.c) <= 4), lv, k);
    case 'strike': for (const i of all(s => kingCheb(G, s.r, s.c) <= 2 * lv)) { yield* hurt(G, i, 1, k); S[i].f = (S[i].f + 2) % 4; ev('turn', { who: i, f: S[i].f, why: k }); } return;
    case 'leap': {
      const i = yield* seat(G, k), s = S[i];
      if (kingFar(G, s.r, s.c) > 1) {
        const L = []; for (let r = s.r - 2; r <= s.r + 1; r++) for (let c = s.c - 2; c <= s.c + 1; c++) { const Q = [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]]; if (Q.some(([a, q]) => solid(G, a, q) || suitAt(G, a, q) >= 0)) continue; if (Math.max(r - s.r, s.r - r - 1, 0) + Math.max(c - s.c, s.c - c - 1, 0) === 1) L.push([Math.abs(r - b.r) + Math.abs(c - b.c), r, c]); }
        const m = Math.min(...L.map(x => x[0])), o = L.filter(x => x[0] === m).map(x => ({ r: x[1], c: x[2] }));
        if (o.length) { const a = yield* ask(G.first, 'kingspace', o, { why: k }); b.r = a.r; b.c = a.c; ev('king', { r: b.r, c: b.c, jump: 1, why: k }); yield* kingLand(G); }
      }
      if (lv > 1) yield* hurt(G, i, 1, k); return;
    }
    case 'refill': 'RGBY'.split('').forEach(c => setRune(G, c, 1, 'king', k)); if (lv > 1 && b.hp < b.max) { b.hp++; ev('kingmend', { hp: b.hp }); } return;
    case 'charge': { const d = dirOf(G, rune(G, -1, k)); for (let n = 0; n < 2 * lv; n++) if (!(yield* kingStep(G, d, k))) break; }
  }
}
function* king(G) {
  mark(G, 'king', -1);
  ev('phase', { p: 'king' });
  for (const e of D.BLINE) { const st = G.boss.line[e]; if (st.length >= 3) over(G, false, 'cannon'); if (st.length) yield* kingDo(G, st[st.length - 1], st.length); else yield* kingDo(G, e, 1); }
  const L = draw(G, 'bdeck', 'bdis', 2); if (!L.length) return;
  const a = L[0] === L[1] ? { k: L[0] } : yield* ask(G.first, 'order', L.map(k => ({ k, el: D.BOSS[k].el })), { why: 'king' }); L.splice(L.indexOf(a.k), 1); G.bdis.push(...L);
  G.boss.line[D.BOSS[a.k].el].push(a.k); ev('kingslot', { k: a.k, el: D.BOSS[a.k].el, lv: G.boss.line[D.BOSS[a.k].el].length });
}

// ---------- the round ----------
function* setup(G) {
  const m = D.MISSION[G.m], n = G.suits.length, S = m.starts === 'school' ? Object.keys(G.school).map(RC) : m.starts;
  for (let i = 0; i < n; i++) {
    const s = G.suits[i], P = Object.values(D.PLAN).filter(p => p.who === s.id && p.since <= G.m).map(p => p.id);
    if (P.length <= 2) s.plans = P.map(id => ({ id })); else for (let k = 0; k < 2; k++) { const a = yield* ask(i, 'plan', P.filter(id => !s.plans.some(p => p.id === id)).map(id => ({ id })), { left: 2 - k }); s.plans.push({ id: a.id }); }
  }
  for (let i = 0; i < n; i++) {
    const s = G.suits[i], a = yield* ask(i, 'start', S.filter(([r, c]) => suitAt(G, r, c) < 0).map(([r, c]) => ({ r, c }))); s.r = a.r; s.c = a.c;
    s.f = (yield* ask(i, 'face', [0, 1, 2, 3].map(d => ({ face: d })), { why: 'start' })).face; ev('stand', { who: i, r: s.r, c: s.c, f: s.f });
    if (G.m === 7) yield* take(G, i);
  }
  if (G.m === 8) for (const s of G.suits) { const c = cell(G, s.r, s.c); if (isRune(c)) G.rune[c] = 0; }
  G.first = yield* seat(G, 'who starts'); if (G.m >= 2 && G.sand) G.timed = true;
}
function* playerPhase(G) {
  G.phase = 'draft'; ev('phase', { p: 'draft', round: G.round, first: G.first });
  for (const i of order(G)) if (own(G, i, 'hyper') && (yield* ask(i, 'predraft', [{ no: 1 }, { plan: 'hyper' }])).plan) { own(G, i, 'hyper').used = true; ev('plan', { who: i, id: 'hyper' }); G.hands[i].push(...draw(G, 'deck', 'dis', 5)); yield* programme(G, i); }
  yield* draft(G, G.round === 1 && G.m > 0);
  for (const i of order(G)) if (own(G, i, 'again') && (yield* ask(i, 'postdraft', [{ no: 1 }, { plan: 'again' }])).plan) { own(G, i, 'again').used = true; ev('plan', { who: i, id: 'again' }); yield* draft(G, false); }
  G.phase = 'place'; for (const i of order(G)) yield* programme(G, i);
  G.phase = 'lines'; for (const i of order(G)) yield* line(G, i);
}
function* main(G) {
  try {
    yield* setup(G);
    for (;;) {
      G.round++; G.depth = 0;
      try {
        yield* playerPhase(G);
        if (G.m === 6 && G.shards.every(s => s.st === 'gone') && G.suits.every(s => s.r === 0)) over(G, true, 'door');
        if (G.m === 7 && G.home === 4) over(G, true, 'forge');
        if (G.m === 10 && G.suits.every(s => cell(G, s.r, s.c) === 'P')) yield* unslot(G, G.first, 'all on pads');
      } catch (e) {
        if (e !== BOOM) throw e; G.depth = 0; ev('boom', {}); G.hands.forEach(h => { G.dis.push(...h); h.length = 0; });
        for (const i of order(G)) yield* hurt(G, i, 1, 'boom');
        G.waves = true; for (const [r, c] of D.MISSION[0].wave) spawn(G, r, c, 'boom');
      }
      G.phase = 'beetles'; if (G.m > 0 || G.waves) yield* beetles(G);
      G.phase = 'danger'; if (G.boss) yield* king(G);
      if (D.MISSION[G.m].wall && (G.m === 5 ? !G.easy && G.round >= 3 : G.round >= (G.easy ? 3 : 1))) G.flow = true;
      yield* slag(G);
      G.first = (G.first + 1) % G.suits.length; ev('round', { n: G.round });
    }
  } catch (e) { if (e !== END) throw e; }
}

// ---------- a game ----------
function run(g, a) { const p = LOG, q = CUR, s = SRC; LOG = g.log; CUR = g; SRC = g.snap ? g.G : null; try { const x = a === undefined ? g.gen.next() : g.gen.next(a); g.q = x.done ? null : x.value; } finally { LOG = p; CUR = q; SRC = s; } return g; }
// snap: every event also carries G, a copy of the table at that moment. Not part of the save.
function newGame(o) {
  const { snap, ...rest } = o; o = { mission: 1, level: 'normal', cadets: ['okko', 'dorrit', 'fenja', 'wexley'], seed: 1, ...rest };
  if (o.cadets.length < 2 || o.cadets.length > 4 || new Set(o.cadets).size !== o.cadets.length) throw new Error('2 to 4 different cadets');
  const g = { opt: o, G: init(o), ans: [], log: [], q: null, snap: !!snap }; g.gen = main(g.G); return run(g);
}
function answer(g, a) {
  if (!g.q) throw new Error('the game is over'); if (!(a >= 0 && a < g.q.opts.length && a % 1 === 0) && !(a === -1 && g.q.timed)) throw new Error('no such answer: ' + a);
  g.ans.push(a); const n = g.log.length; run(g, a); return g.log.slice(n);
}
const timeUp = g => g.q && g.q.k === 'pick' && g.q.timed ? answer(g, -1) : [];
const save = g => JSON.stringify({ opt: g.opt, ans: g.ans });
// load(s, {snap: 1}): replays without snapshots, then the events from here on carry them
const load = (s, o) => { const x = typeof s === 'string' ? JSON.parse(s) : s, g = newGame(x.opt); x.ans.forEach(a => answer(g, a)); if (o && o.snap) g.snap = true; return g; };
// my line from table G for seat i, on a private copy. Stops (how 'dice' or 'card') before any die or hidden card; 'done' at the end; 'end' when the game would be over.
function rehearse(G, i) { const H = clone(G); H.rehearse = true; return rehearseTurn(H, line(H, i), undefined); }
function rehearseTurn(H, gen, a) {
  const o = { q: null, G: H, L: [], how: null, step: b => { if (!o.q) return o; if (!(b >= 0 && b < o.q.opts.length && b % 1 === 0)) throw new Error('no such answer: ' + b); return rehearseTurn(H, gen, b); } };
  const p = LOG, c = CUR, s = SRC; LOG = o.L; CUR = null; SRC = H;
  try { const x = gen.next(a); if (x.done) o.how = H.over ? 'end' : 'done'; else o.q = x.value; }
  catch (e) { if (e === PEEK) o.how = 'dice'; else if (e === PEEK_CARD) o.how = 'card'; else if (e === END) o.how = 'end'; else if (e === BOOM) o.how = 'boom'; else throw e; }
  finally { LOG = p; CUR = c; SRC = s; }
  return o;
}
// What a player may think through: a copy of the open table with other dice and an unknown order of the decks.
function dream(G, seed) { const H = clone(G); H.rng = seed | 0; shuffle(H, H.deck); shuffle(H, H.ddeck); shuffle(H, H.bdeck); return H; }
function think(G, gen, choose, max = 400) { const p = LOG, c = CUR; LOG = null; CUR = null; try { let x = gen.next(), n = 0; while (!x.done) { if (++n > max) return 'long'; x = gen.next(choose(x.value, G)); } return 'done'; } catch (e) { if (e === END) return 'end'; if (e === BOOM) return 'boom'; throw e; } finally { LOG = p; CUR = c; } }
// tests: play one stretch with a chooser, get the events and how it ended
function record(gen, choose, G) { const p = LOG, L = LOG = []; try { let x = gen.next(), n = 0; while (!x.done) { if (++n > 500) throw new Error('endless'); x = gen.next(choose(x.value, G)); } return { L, how: 'done' }; } catch (e) { if (e === END) return { L, how: 'end' }; if (e === BOOM) return { L, how: 'boom' }; throw e; } finally { LOG = p; } }
  return { D, record, newGame, answer, timeUp, save, load, rehearse, clone, shuffle, dream, think, FORCE, DR, DC, COL, K, RC, cheb,
  gen: { line, slots, slotDo, put, scrap, hurt, fault, faultDo, step, walk, doCard, beetles, attack, king, kingDo, slag, draft, programme, usePlan, overdrive, arrive, main, windows, picked, repair },
  see: { cell, solid, suitAt, bombAt, bossAt, shardAt, targets, near, order, putOpts, scrapOpts, has, own, top, whole, el, kingOpen, kingFar, kingCheb, beside, flood, siegeFar, siegeWay, dirOf, gateAt, inZone, superOff, colName }, init };
})();
if (typeof module !== 'undefined') module.exports = CC_ENGINE;

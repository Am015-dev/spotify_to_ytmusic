// ===================== Cauldron Fair rules engine =====================
// Plain JS (browser global CF / node module). State G is one JSON-serialisable object, with a seeded RNG (G.rng) and one RNG per seat (p.rng,
// used for that seat's bag so simultaneous drawing is reproducible whatever order the seats act in).
//   CF.newGame({players:2..4, seed, names:[], ai:[level|null,...], chars:[], sets:{G,B,R,Y,P} | setMode:1|2|3|4|'random'}) -> G
//   CF.moves(G, seat)        -> [{t, ..., label}]   every legal move of that seat right now (brew is simultaneous: any seat may act any time)
//   CF.apply(G, seat, move)  -> {ok:true} | {ok:false, error}
//   CF.pending(G)            -> seats the game is waiting for;   CF.stripView(G, seat) / CF.score(G) / CF.checkInvariants(G) / CF.risk(G, seat)
// Chips are {i:id, c:'W'|'O'|'G'|'B'|'R'|'Y'|'P'|'K', v:1|2|3|4}; a chip in a pot also has pos (the space it sits on, 1..52).
// Phases: 'prep' (fortune card + rats + purple card choices) -> 'brew' (simultaneous) -> 'eval' (steps in G.ev.step) -> next round ... -> 'over'.
(function (g) {
'use strict';
const CF = g.CF = g.CF || {};
const D = CF.DATA || (typeof require === 'function' ? require('./data.js') : null);
const LASTC = D.LAST_CHIP, SPOON = D.SPOON, NAMES = ['Ann', 'Bo', 'Cy', 'Di', 'Eve'];
const FORT = {}; D.FORTUNE.concat(D.X3.fortune).forEach((f, i) => { FORT[f.id] = f; f.ix = i; });
const ck = c => c.c + c.v;                         // chip key, e.g. 'W2'
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- rng ----------
function nextRand(st) { let t = (st + 0x6D2B79F5) | 0; return t; }
function rnd(G, n) { let t = (G.rng = (G.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); }
function prnd(p, n) { let t = (p.rng = (p.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n); }
function shuffleG(G, a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(G, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function shuffleP(p, a) { for (let i = a.length - 1; i > 0; i--) { const j = prnd(p, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function lg(G, t) { if (G.nolog) return; G.logN++; G.log.push({ i: G.logN, round: G.round, t }); if (G.log.length > 500) G.log.splice(0, 120); }
function ev(G, e) { if (G.nolog) return; e.n = ++G.evN; e.round = G.round; G.events.push(e); if (G.events.length > 260) G.events.splice(0, 80); }
function use(G, k, n) { G.used[k] = (G.used[k] || 0) + (n === undefined ? 1 : n); }

// ---------- small helpers ----------
const aunts = G => !!G.opts.aunts;                  // box x2 is in the game
const still = G => !!G.opts.still;                  // box x3 is in the game
const rackOf = G => G.opts.rackShop ? D.RACK2 : D.RACK;
// the aunts seat p may still use of colour k: the table's own (a penny) and today's visiting one (free, card "A Visiting Aunt")
const tiles = (G, p, k) => { const o = []; if (p.pen && p.pen[k]) o.push(G.aunts[k]); if (p.guest && G.guest && G.guest.k === k) o.push(G.guest.n); return o; };
const may = (G, p, k, n) => tiles(G, p, k).indexOf(n) >= 0;
const cardsOf = G => (G.rule && G.rule.deck === 'day' ? D.FORTUNE.filter(f => f.kind === 'blue') : D.FORTUNE).concat(still(G) ? D.X3.fortune.filter(f => !f.both || aunts(G)) : []);
const PAT = {}; D.X3.patients.forEach(x => { PAT[x.id] = x; });
const bookOf = (G, c) => c === 'O' ? D.BOOKS.O[aunts(G) ? 1 : 0] : c === 'K' ? D.BOOKS.K[G.sets.K || 0] : D.BOOKS[c][G.sets[c]];
const valsOf = (G, c) => c === 'O' && aunts(G) ? [1, 6] : D.COLORS[c].vals;
const shopColors = G => aunts(G) || still(G) ? D.SHOP_COLORS.concat('T') : D.SHOP_COLORS;
const supplyOf = G => { const s = clone(D.SUPPLY); if (aunts(G)) for (const k in D.X2.supply) s[k] = (s[k] || 0) + D.X2.supply[k]; if (still(G)) s.T1 = (s.T1 || 0) + D.X3.supply.T1; return s; };
const effOf = (G, c) => c === 'W' || c === 'O' ? 'none' : bookOf(G, c).eff;
// a Moonbell that copied a chip carries its key in `as`; a chip in the overflow bowl carries o:1 and has no power
const cOf = c => c.as ? c.as[0] : c.c, vOf = c => c.as ? +c.as.slice(1) : c.v;
const pcount = (arr, c) => arr.reduce((a, x) => a + (cOf(x) === c && !x.o ? 1 : 0), 0);
const bookOut = (G, c) => G.round >= D.BOOK_ROUND[c];
const price = (G, c, v) => { const x = bookOf(G, c).price[valsOf(G, c).indexOf(v)], r = G.rule ? G.rule.cheap | 0 : 0; return r ? Math.max(1, x - r) : x; };
const lastOf = G => G.last || D.rounds;            // the number of days (9; a short staged game, e.g. the tutorial, sets G.last)
const left = (G, s) => (s + 1) % G.np, right = (G, s) => (s - 1 + G.np) % G.np;
const whiteSum = p => p.pot.reduce((a, c) => a + (c.c === 'W' ? c.v : 0), 0);
const count = (arr, c) => arr.reduce((a, x) => a + (x.c === c ? 1 : 0), 0);
function limitOf(G, p) {
  let l = D.limit + (G.fcard === 'thick' ? 2 : 0);
  if (G.sets.Y === 3) { const y = pcount(p.pot, 'Y'); l += y >= 3 ? 2 : y >= 1 ? 1 : 0; }
  return l;
}
const startPos = p => p.rat > 0 ? Math.max(p.rat, p.droplet) : p.droplet;
const lastPos = p => p.pot.length ? p.pot[p.pot.length - 1].pos : startPos(p);
const spaceOf = p => Math.min(lastPos(p) + 1, SPOON);
const leaderVp = G => Math.max.apply(null, G.players.map(p => p.vp));

// ---------- supply & chips ----------
function mkChip(G, c, v) { return { i: G.nextId++, c, v }; }
function take(G, key) { if (!(G.supply[key] > 0)) return null; G.supply[key]--; return mkChip(G, key[0], +key.slice(1)); }
function putBack(G, chip) { G.supply[ck(chip)]++; }
function unmark(c) { delete c.pos; delete c.as; delete c.o; }
function bagInsert(p, chip) { unmark(chip); p.bag.splice(prnd(p, p.bag.length + 1), 0, chip); }
function give(G, p, key, toBag, why) {
  if (key === 'K1' && effOf(G, 'K') === 'k5' && G.supply.K1 > 0) { mothGift(G, p, toBag); return true; }
  const c = take(G, key); if (!c) { lg(G, 'The shop has no ' + nameOf(key) + ' left.'); return null; } if (toBag) bagInsert(p, c); else p.newChips.push(c); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v } }); if (why) lg(G, nm(G, p) + ' takes a ' + nameOf(key) + ' (' + why + ').'); return c; }
const nameOf = key => D.COLORS[key[0]].name + ' ' + key.slice(1);
const pn = (G, s) => G.players[s].name;
const nm = (G, p) => p.name;

// black book 5: the chip goes to the left neighbour, the droplet of the one who got it moves
function mothGift(G, p, toBag) { const l = G.players[left(G, p.seat)], c = take(G, 'K1'); if (toBag) bagInsert(l, c); else l.newChips.push(c); ev(G, { t: 'gainChip', seat: l.seat, chip: { i: c.i, c: c.c, v: c.v } }); lg(G, nm(G, p) + ' sends a ' + nameOf('K1') + ' into the bag of ' + nm(G, l) + '.'); use(G, 'k5gift'); drop(G, p, 1, 'Moth for the neighbour'); }

// ---------- setup ----------
function newGame(o) {
  o = o || {};
  const np = Math.max(2, Math.min(o.aunts ? 5 : 4, (o.players | 0) || 2));
  const seed = (o.seed === undefined ? Date.now() : o.seed) | 0;
  const G = { v: 1, np, seed, rng: seed, round: 1, phase: 'prep', start: 0, sets: {}, supply: null, nextId: 1, fdeck: [], fcard: null, fdisc: [], players: [], log: [], logN: 0, events: [], evN: 0, used: {}, hist: [], rep: null, over: false, winner: -1, winners: [], winText: '', ev: null, shopSeat: -1, opts: { setMode: o.setMode || 1, guided: !!o.guided, tubes: !!o.tubes, ...(o.rack && !o.tubes ? { rack: true, ...(o.rack === 'shop' || o.rack === 2 ? { rackShop: true } : {}) } : {}), ...(o.aunts ? { aunts: true } : {}), ...(o.still ? { still: true } : {}) }, force: o.firstCard || null, last: o.length ? Math.max(1, Math.min(D.rounds, o.length | 0)) : D.rounds };
  G.supply = supplyOf(G);
  const sets = o.sets;
  ['G', 'B', 'R', 'Y', 'P'].forEach(c => { G.sets[c] = sets ? sets[c] : (o.setMode === 'random' ? 1 + rnd(G, o.aunts ? 6 : 4) : (o.aunts ? o.setMode : Math.min(4, o.setMode)) || 1); });
  const rule = o.rule ? clone(o.rule) : null; if (rule) G.rule = rule;
  if (o.aunts) {
    G.sets.K = sets && sets.K != null ? sets.K : o.setMode === 'random' ? [0, 5, 6][rnd(G, 3)] : o.setMode > 4 ? o.setMode : 0;
    if (!o.still) G.sets.T = (sets && sets.T) || 1 + rnd(G, 2);
    G.aunts = o.auntSet ? clone(o.auntSet) : { s: 1 + rnd(G, 4), b: 1 + rnd(G, 4), g: 1 + rnd(G, 4) };
  }
  if (o.still) {
    G.sets.T = (sets && sets.T) || (o.aunts ? 1 + rnd(G, 6) : 3 + rnd(G, 4));
    G.patients = o.patients || shuffleG(G, D.X3.patients.map(x => x.id)).slice(0, 3); G.pre = true;
  }
  for (let i = 0; i < np; i++) {
    const p = { seat: i, name: (o.names && o.names[i]) || NAMES[i], ai: (o.ai && o.ai[i]) || null, char: (o.chars && o.chars[i] != null) ? o.chars[i] : i, vp: 0, rubies: rule && rule.rubies != null ? rule.rubies | 0 : D.startRubies, droplet: 0, tube: 0, tq: 0, flask: true, rat: 0, ratTails: 0,
      rng: (seed ^ Math.imul(i + 1, 0x9E3779B1)) | 0, bag: [], pot: [], side: [], hold: [], newChips: [], q: null, postq: [], acts: [], st: 'draw', boom: false, prot: false, f: {}, res: null, last9: 0, ver: 0, endVp: 0 };
    if (o.aunts) { p.pen = { s: 1, b: 1, g: 1 }; p.aside = []; p.six = []; p.first = null; }
    if (o.still) { p.pat = null; p.ess = 0; p.openN = 0; p.open = []; p.cam = []; p.xrat = 0; }
    G.players.push(p);
    for (const k of Object.keys(D.START_BAG)) for (let n = 0; n < D.START_BAG[k]; n++) p.bag.push(take(G, k));
    for (let n = 0, w = rule ? rule.white | 0 : 0; n < w; n++) { const c = take(G, 'W1'); if (c) p.bag.push(c); }
  }
  G.fdeck = shuffleG(G, cardsOf(G).map(f => f.id));
  lg(G, 'The fair opens: ' + np + ' potion-makers, ' + lastOf(G) + ' days. Books: ' + ['G', 'B', 'R', 'Y', 'P'].map(c => D.COLORS[c].name + ' ' + G.sets[c]).join(', ') + '.');
  if (o.still) for (const p of G.players) ask(G, p, 'patient'); else startRound(G);
  adv(G);
  return G;
}

// ---------- round start ----------
function resetSeat(G, p) {
  shuffleP(p, p.bag);
  p.pot = []; p.hold = []; p.q = null; p.lock = false; p.h9 = null; p.postq = []; p.acts = []; p.st = 'draw'; p.boom = false; p.prot = false; p.res = null; p.rat = 0; p.ratTails = 0;
  if (p.pen) { p.aside = []; p.six = []; }
  if (p.open) { p.open = []; p.cam = []; }
  delete p.guest;
  p.f = { dbl: false, safe: 0, doUsed: false, frOpen: false, frUsed: false, canFlask: false, whites: 0, spill: false };
}
function startRound(G) {
  G.phase = 'prep'; G.ev = null; G.shopSeat = -1;
  delete G.guest;
  for (const p of G.players) resetSeat(G, p);
  if (!G.force && G.rule && G.rule.days && FORT[G.rule.days[G.round]]) G.force = G.rule.days[G.round];
  let id, tracked = true; if (G.force && FORT[G.force]) { id = G.force; const ix = G.fdeck.indexOf(id); if (ix >= 0) G.fdeck.splice(ix, 1); else { const jx = G.fdisc.indexOf(id); if (jx >= 0) G.fdisc.splice(jx, 1); else tracked = false; } G.force = null; } else id = G.fdeck.pop();
  G.fcard = id; if (tracked) G.fdisc.push(id);
  const card = FORT[id]; use(G, 'fortune_' + id);
  ev(G, { t: 'round', round: G.round, start: G.start }); ev(G, { t: 'fortune', id });
  lg(G, 'Day ' + G.round + ' of ' + lastOf(G) + '. ' + pn(G, G.start) + ' turns up the fortune card "' + card.name + '": ' + card.text);
  if (id !== 'clear') setRats(G);          // Clear the Pods gives points first: the rat tails are counted after the answers (see H 'clear')
  purple(G, id);
}
function setRats(G) {
  if (G.round < 2) return;
  const lead = leaderVp(G);
  for (const p of G.players) {
    const t = (p.vp < lead ? D.ratTails(p.vp, lead) : 0) + (p.xrat || 0); p.ratTails = t; if (p.xrat) p.xrat = 0;
    if (t > 0) { p.rat = Math.min(LASTC, p.droplet + t); ev(G, { t: 'rat', seat: p.seat, tails: t, pos: p.rat }); lg(G, nm(G, p) + ' is behind the leader on points (' + t + ' rat tail' + (t > 1 ? 's' : '') + '), so the rat stone gives a head start of ' + t + ' space' + (t > 1 ? 's' : '') + '.'); use(G, 'rat'); }
  }
}

// ---------- purple fortune cards (and the questions they raise) ----------
const oneChips = G => ['O', 'G', 'B', 'R'].concat(bookOut(G, 'Y') ? ['Y'] : []);                     // 1-chips a card may hand out (never white / purple / black)
const chipsOfValue = (G, v) => ['G', 'B', 'R', 'Y'].filter(c => bookOut(G, c) && D.COLORS[c].vals.indexOf(v) >= 0 && G.supply[c + v] > 0).map(c => c + v);
function ask(G, p, h, d) { p.q = { h, d: d || {} }; }
function purple(G, id) {
  const P = G.players, last = G.round === lastOf(G);
  const lowest = (fn) => { const m = Math.min.apply(null, P.map(fn)); return P.filter(p => fn(p) === m); };
  switch (id) {
    case 'pick': if (last) { for (const p of P) addRuby(G, p, 3, 'Pedlar\'s Pick'); lg(G, 'Last day: a chip could never be drawn, so everybody simply takes the 3 rubies.'); } else for (const p of P) ask(G, p, 'pick'); break;
    case 'slide': for (const p of P) drop(G, p, 1, 'card'); break;
    case 'swap': if (last) lg(G, 'Last day: a chip could never be drawn, so Swap Stall is skipped (rubies are worth points now).'); else for (const p of P) if (p.rubies >= 1) ask(G, p, 'swap'); break;
    case 'alms': for (const p of lowest(p => p.rubies)) { p.rubies++; ev(G, { t: 'gain', seat: p.seat, k: 'ruby', n: 1 }); lg(G, nm(G, p) + ' takes a ruby (fewest).'); } break;
    case 'underdog': for (const p of lowest(p => p.vp)) { give(G, p, 'G1', true); lg(G, nm(G, p) + ' takes a Mossback 1 (fewest points).'); } break;
    case 'clear': for (const p of P) ask(G, p, 'clear'); break;
    case 'swarm': for (const p of P) if (p.rat > 0) { p.rat = Math.min(LASTC, p.rat + p.ratTails); lg(G, nm(G, p) + ' counts the rat tails again: the rat stone moves on.'); ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); } break;
    case 'dip': {
      const sums = P.map(p => { const ch = []; const n = Math.min(5, p.bag.length); for (let i = 0; i < n; i++) ch.push(p.bag.pop()); const s = ch.reduce((a, c) => a + c.v, 0); ev(G, { t: 'peek', seat: p.seat, chips: ch.map(c => ({ i: c.i, c: c.c, v: c.v })) }); ch.forEach(c => bagInsert(p, c)); return s; });
      const m = Math.min.apply(null, sums);
      P.forEach((p, i) => { if (sums[i] === m) { give(G, p, 'B2', true); lg(G, nm(G, p) + ' has the lowest total (' + sums[i] + ') and takes a Wren Feather 2.'); } else { p.rubies++; ev(G, { t: 'gain', seat: p.seat, k: 'ruby', n: 1 }); lg(G, nm(G, p) + ' draws ' + sums[i] + ' and takes a ruby.'); } });
      break;
    }
    case 'bribe': for (const p of P) if (p.rat > p.droplet) ask(G, p, 'bribe', { max: Math.min(3, p.rat - p.droplet) }); break;
    case 'bounty': for (const p of P) { if (last || !chipsOfValue(G, 4).length) { if (p.ratTails > 0) addVp(G, p, p.ratTails, 'Rat Bounty'); } else ask(G, p, 'bounty'); } if (last) lg(G, 'Last day: Rat Bounty gives points only (a chip could never be drawn).'); break;
    case 'fork': if (last && !G.opts.tubes && !G.opts.rack) lg(G, 'Last day: a droplet step or chip would never be used, so Fork in the Road is skipped.'); else for (const p of P) ask(G, p, 'fork'); break;
    case 'dice': for (const p of P) rollDie(G, p, 'card'); break;
    case 'auntguest': {
      const all = []; for (const k of ['s', 'b', 'g']) for (const n of [1, 2, 3, 4]) if (G.aunts[k] !== n) all.push({ k, n });
      G.guest = all[rnd(G, all.length)]; for (const p of P) p.guest = 1;
      const a = D.X2.aunts[G.guest.k][G.guest.n]; lg(G, a.name + ' visits for the day, free for everyone, once: ' + a.text); break;
    }
    case 'redoffer': for (const p of P) ask(G, p, 'redoffer'); break;
    case 'nosy': ask(G, P[G.start], 'nosy'); break;
    case 'rattrade': for (const p of P) if (tradeRat(G, p).length) ask(G, p, 'rattrade'); break;
    case 'rubydraw': for (const p of P) if (p.bag.length) { const c = p.bag.pop(); ev(G, { t: 'peek', seat: p.seat, chips: [{ i: c.i, c: c.c, v: c.v }] }); bagInsert(p, c); addRuby(G, p, c.v, 'Ruby Draw'); } break;
    case 'rathire': for (const p of P) if (p.rubies >= 1) ask(G, p, 'rathire'); break;
    case 'pennyworth': for (const p of P) if (p.pen.s + p.pen.b + p.pen.g > 0 && !last) ask(G, p, 'pennyw'); break;
    case 'givetake': for (const p of P) ask(G, p, 'givetake'); break;
    case 'fullbasket': for (const p of P) ask(G, p, 'basket'); break;
    case 'smallgift': for (const p of P) if (p.ratTails >= 2) rollDie(G, p, 'Small Gift'); break;
    case 'strongdrop': for (const p of P) if (p.droplet >= 1) ask(G, p, 'strong'); break;
    case 'haggle': if (last) { lg(G, 'Last day: a chip could never be drawn, so Haggler\'s Hour is skipped.'); break; } for (const p of P) {
      const ch = []; const n = Math.min(4, p.bag.length); for (let i = 0; i < n; i++) ch.push(p.bag.pop()); p.hold = ch;
      ev(G, { t: 'peek', seat: p.seat, chips: ch.map(c => ({ i: c.i, c: c.c, v: c.v })) });
      if (upgrades(G, p.hold, true).length) ask(G, p, 'haggle'); else { give(G, p, 'G1', true); lg(G, nm(G, p) + ' cannot swap anything and takes a Mossback 1.'); p.hold.forEach(c => bagInsert(p, c)); p.hold = []; }
    } break;
    default: break;
  }
}
// Rat Trade: the chips a rat stone far enough ahead can pay for (2 spaces a 1-chip, 4 a 2-chip, 6 a 4-chip)
const RATCOST = { 1: 2, 2: 4, 4: 6 };
const tradeRat = (G, p) => [].concat(...[1, 2, 4].filter(v => p.rat - p.droplet >= RATCOST[v]).map(v => anyOf(G, v)));
function ratOn(G, p, n) { p.rat = Math.min(LASTC, Math.max(p.rat, p.droplet) + n); ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); lg(G, nm(G, p) + ' moves the rat stone ' + n + ' further.'); }
// every chip a neighbour may help themselves to (Nosy Neighbour)
const anyChip = G => Object.keys(G.supply).filter(k => k[0] !== 'W' && bookOut(G, k[0]) && G.supply[k] > 0);
// upgrade options for a list of chips: [{idx, from, to}] next higher number of the same colour that exists in the supply
function upgrades(G, chips, onlyColoured) {
  const out = [];
  chips.forEach((c, idx) => {
    if (c.c === 'O' || c.c === 'P' || c.c === 'K') return; if (onlyColoured && c.c === 'W') return;
    const vals = D.COLORS[c.c].vals, nx = vals[vals.indexOf(c.v) + 1]; if (!nx) return;
    if (G.supply[c.c + nx] > 0) out.push({ idx, from: ck(c), to: c.c + nx });
  });
  return out;
}
// with the test tubes every droplet step is a choice between the pot and the tubes; tq = steps still to be placed (flushTubes asks)
function drop(G, p, n, why) { if (tubesLeft(G, p)) { p.tq += n; p.tw = why; } else potDrop(G, p, n, why); }
function tubesLeft(G, p) { return G.opts.tubes || G.opts.rack ? D.TUBES.length - 1 - p.tube : 0; }
function flushTubes(G) { for (const p of G.players) if (p.tq > 0 && !p.q) ask(G, p, G.phase === 'prep' ? 'tubep' : 'tube', { n: p.tq, max: Math.min(p.tq, tubesLeft(G, p)) }); }
function tubeStep(G, p) {
  if (G.opts.rack) { p.tube++; ev(G, { t: 'gain', seat: p.seat, k: 'tube', n: 1 }); use(G, 'rack' + p.tube); lg(G, nm(G, p) + ' moves the rack droplet to number ' + rackOf(G)[p.tube] + '.'); return; }
  const r = D.TUBES[++p.tube]; ev(G, { t: 'gain', seat: p.seat, k: 'tube', n: 1 }); use(G, 'tube' + p.tube); lg(G, nm(G, p) + ' moves the tube droplet to glass ' + p.tube + '.');
  if (r === 'ruby') addRuby(G, p, 1, 'test tube'); else if (r.slice(0, 2) === 'vp') addVp(G, p, +r[2], 'test tube'); else give(G, p, r, G.phase === 'prep', 'test tube');
}
const tubeText = r => r === 'ruby' ? 'a ruby' : r.slice(0, 2) === 'vp' ? r[2] + ' point' + (r[2] > 1 ? 's' : '') : 'a ' + nameOf(r);
function potDrop(G, p, n, why) { p.droplet = Math.min(LASTC, p.droplet + n); if (G.phase === 'prep' && p.rat > 0) p.rat = Math.min(LASTC, p.rat + n);   // the rats are counted after the fortune card, from the new droplet
  ev(G, { t: 'gain', seat: p.seat, k: 'drop', n }); lg(G, nm(G, p) + ' moves the droplet ' + n + ' space' + (n > 1 ? 's' : '') + ' (' + (why || '') + ').'); }
function addVp(G, p, n, why) { if (!n) return; p.vp += n; ev(G, { t: 'gain', seat: p.seat, k: 'vp', n }); lg(G, nm(G, p) + ' scores ' + n + ' point' + (n > 1 ? 's' : '') + (why ? ' (' + why + ')' : '') + '.'); }
function addRuby(G, p, n, why) { if (!n) return; p.rubies += n; ev(G, { t: 'gain', seat: p.seat, k: 'ruby', n }); lg(G, nm(G, p) + ' takes ' + n + ' ' + (n > 1 ? 'rubies' : 'ruby') + (why ? ' (' + why + ')' : '') + '.'); }
function rollDie(G, p, why) {
  const times = G.fcard === 'twice' ? 2 : 1;
  for (let k = 0; k < times; k++) {
    const f = D.DIE[rnd(G, 6)]; ev(G, { t: 'die', seat: p.seat, face: f }); use(G, 'die_' + f); if (p.res) (p.res.die = p.res.die || []).push(f);
    lg(G, nm(G, p) + ' rolls the bonus die: ' + D.DIE_TEXT[f] + '.');
    if (f === 'vp1') addVp(G, p, 1, 'bonus die'); else if (f === 'vp2') addVp(G, p, 2, 'bonus die'); else if (f === 'ruby') addRuby(G, p, 1, 'bonus die'); else if (f === 'drop') drop(G, p, 1, 'die'); else if (f === 'orange') give(G, p, 'O1', G.phase === 'prep', 'bonus die');
  }
}

// ---------- placing chips ----------
function moveOf(G, p, chip) {
  const eff = effOf(G, chip.c), f = p.f;
  if (chip.c === 'T') return bellMove(G, p, chip);
  let base = chip.v;
  if (eff === 'r5') base = p.pot.reduce((a, c) => cOf(c) === 'R' ? Math.max(a, vOf(c)) : a, base);
  if (chip.c === 'W' && chip.v === 1 && G.sets.R === 4 && pcount(p.pot, 'R') > 0) base = 2;
  let mv = base; if (f.dbl) { mv *= 2; }
  if (chip.c === 'O' && G.fcard === 'marrowfair') mv += 1;
  if (chip.c === 'R') {
    if (eff === 'r1') { const o = count(p.pot, 'O'); mv += o >= 3 ? 2 : o >= 1 ? 1 : 0; }
    if (eff === 'r3') { const l = p.pot[p.pot.length - 1]; if (l && l.c === 'W') mv += l.v; }
  }
  if (chip.c === 'Y' && eff === 'y4') { const n = pcount(p.pot, 'Y') + 1; if (n <= 3) mv += n; }
  return mv;
}
// the Moonbell: book 1 counts the spaces of the rat stone, book 2 copies the last coloured chip (its number and what makes that colour move further)
function bellMove(G, p, chip) {
  const e = effOf(G, 'T'), x = p.f.dbl ? 2 : 1;
  if (e === 't1') return Math.min(4, 1 + Math.max(0, (p.rat || 0) - (p.droplet || 0))) * x;
  if (e === 't3' || e === 't5') return x;
  if (e === 't4') return new Set(p.pot.filter(c => c.c !== 'W').map(c => c.c).concat('T')).size * x;
  if (e === 't6') return Math.max(1, whiteSum(p)) * x;
  const as = copyOf(p); return as && as[0] !== 'O' ? moveOf(G, p, { c: as[0], v: +as.slice(1) }) : (as ? +as.slice(1) : 1) * (p.f.dbl ? 2 : 1);
}
function copyOf(p) { for (let i = p.pot.length - 1; i >= 0; i--) { const c = p.pot[i]; if (c.c !== 'W') return c.c === 'T' ? c.as || null : ck(c); } return null; }
// place `chip` (already out of the bag) and run its immediate power. Sets p.q for powers that need a decision, enters the post stage on a pop.
function placeChip(G, p, chip, how) {
  if (aunts(G) && p.pot.length && lastPos(p) >= LASTC) { intoBowl(G, p, chip, how); return; }
  if (chip.c === 'T' && effOf(G, 'T') === 't2') { const as = copyOf(p); if (as) chip.as = as; }
  const f = p.f, eff = effOf(G, cOf(chip)), prev = p.pot[p.pot.length - 1] || null, covered = f.safe > 0, after = how === 'after', cv = vOf(chip);   // after = placed after the stop: no power that needs another draw
  if (how === 'peek') {   // Peek and Pick: placed by its number only; no power runs, and a white over the limit does not explode
    if (f.safe > 0) f.safe--;
    chip.pos = Math.min(LASTC, lastPos(p) + chip.v); p.pot.push(chip);
    ev(G, { t: 'place', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v }, pos: chip.pos, mv: chip.v, how: 'peek', ruby: !!D.RUBY[chip.pos] });
    use(G, 'place_' + ck(chip)); f.canFlask = chip.c === 'W'; f.frOpen = false; if (chip.c === 'W') f.whites++;
    return;
  }
  if (chip.c === 'R' && eff === 'r2') { p.side.push(chip); f.canFlask = false; f.frOpen = false; ev(G, { t: 'side', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v } }); use(G, 'side'); return; }
  if (f.safe > 0) f.safe--;
  let mv = moveOf(G, p, chip); f.dbl = false;
  if (eff === 'y5' && p.bag.length) { const x = p.bag.pop(); mv += x.v; ev(G, { t: 'peek', seat: p.seat, chips: [{ i: x.i, c: x.c, v: x.v }] }); lg(G, nm(G, p) + ' borrows ' + x.v + ' from a ' + nameOf(ck(x)) + '.'); bagInsert(p, x); use(G, 'y5'); }
  chip.pos = Math.min(LASTC, lastPos(p) + mv); p.pot.push(chip);
  ev(G, { t: 'place', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v }, pos: chip.pos, mv, how: how || 'draw', ruby: !!D.RUBY[chip.pos] });
  use(G, 'place_' + ck(chip));
  f.canFlask = false; f.frOpen = false;
  if (chip.c === 'W') {
    f.whites++; f.canFlask = true;
    if (G.fcard === 'froth' && !f.frUsed && f.whites === 1) f.frOpen = true;
    if (whiteSum(p) > limitOf(G, p) && !p.boom && !f.tune) { explode(G, p, covered); return; }
    if (p.pat === 'kite' && p.ess >= 2 && p.st === 'draw') ask(G, p, 'kite', { from: prev ? prev.pos : startPos(p) });
  }
  if (p.pat === 'camel' && p.st === 'draw') p.cam.push(chip.i);
  if (p.pat === 'root' && chip.c === 'O' && p.ess >= 2 && p.st === 'draw') { const r = nextRuby(prev ? prev.pos : startPos(p)); if (r && r !== chip.pos) ask(G, p, 'root', { to: r }); }
  if (eff === 't5') { if (backKeys(G, p, 99).length) ask(G, p, 't5'); return; }
  if (cOf(chip) === 'O') return;
  if (aunts(G) && chip.pos >= LASTC && (eff === 'y2' || eff === 'b1' || eff === 'b2' || eff === 'r6')) return;   // a full pot: a power for the next chip is lost
  if (after && (eff === 'y2' || eff === 'b1' || eff === 'b2' || eff === 'r6')) return;
  if (eff === 'y2') f.dbl = true;
  else if (eff === 'y1') { if (prev && prev.c === 'W') ask(G, p, 'y1', { idx: p.pot.length - 2 }); }
  else if (eff === 'b1') { const n = Math.min(cv, p.bag.length); if (n > 0) { p.hold = []; for (let i = 0; i < n; i++) p.hold.push(p.bag.pop()); ev(G, { t: 'peek', seat: p.seat, chips: p.hold.map(c => ({ i: c.i, c: c.c, v: c.v })) }); ask(G, p, 'crow'); } }
  else if (eff === 'b2') f.safe = Math.max(f.safe, cv);
  else if (eff === 'b3') { if (D.RUBY[chip.pos]) addRuby(G, p, 1, 'Ruby catcher'); }
  else if (eff === 'b4') { if (D.RUBY[chip.pos]) addVp(G, p, cv, 'Ruby hoard'); }
  else if (eff === 'b5') { if (count(p.pot, 'O') >= cv) { addVp(G, p, cv, 'Marrow perch'); use(G, 'b5'); } }
  else if (eff === 'b6') { const n = p.pot.slice(0, -1).slice(-cv).filter(c => c.c === 'W' && c.v === 1).length; if (n) { addRuby(G, p, n, 'Pod finder'); use(G, 'b6'); } }
  else if (eff === 'r6') { if (p.bag.length) { const x = p.bag.pop(); p.aside.push(x); ev(G, { t: 'side', seat: p.seat, chip: { i: x.i, c: x.c, v: x.v } }); lg(G, nm(G, p) + ' lays a ' + nameOf(ck(x)) + ' aside for later today.'); use(G, 'r6'); } }
  else if (eff === 'y6') { if (p.rubies >= 1 && chip.pos < LASTC) ask(G, p, 'y6', { id: chip.i }); }
}
// a full pot with the bowls in play: the chip only lies in the bowl; white still counts
function intoBowl(G, p, chip, how) {
  const f = p.f, covered = f.safe > 0; if (f.safe > 0) f.safe--; f.dbl = false; f.canFlask = false; f.frOpen = false;
  chip.pos = LASTC; chip.o = 1; p.pot.push(chip); ev(G, { t: 'place', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v }, pos: LASTC, mv: 0, how: how || 'draw', ruby: false, bowl: true }); use(G, 'bowl');
  if (chip.c === 'W') { f.whites++; f.canFlask = true; if (whiteSum(p) > limitOf(G, p) && !p.boom && !f.tune && how !== 'peek') explode(G, p, covered); }
}
const bowlSum = p => p.pot.reduce((a, c) => a + (c.o ? c.v : 0), 0);
function explode(G, p, covered) {
  p.boom = true; p.prot = !!covered; use(G, 'explode'); if (covered) use(G, 'explodeSafe');
  ev(G, { t: 'boom', seat: p.seat, prot: !!covered });
  lg(G, nm(G, p) + '\'s cauldron explodes!' + (covered ? ' (Safe harbour: still scores and shops.)' : ''));
  p.q = null;
  if (may(G, p, 's', 1) && p.flask && p.st === 'draw') { ask(G, p, 's1'); return; }
  enterPost(G, p);
}
function enterPost(G, p) {
  if (p.st === 'post' || p.st === 'done') return;
  p.st = 'post'; p.postq = []; if (p.six) sixBack(p); if (p.open) { for (const c of p.open) bagInsert(p, c); p.open = []; p.cam = []; }
  if (G.fcard === 'doover' && !p.f.doUsed && (p.boom ? p.pot.length <= 5 : p.pot.length === 5)) p.postq.push({ h: 'restart' });   // after an explosion with 5 or fewer chips in the pot the do-over is still offered
  if (G.fcard === 'whiteluck' && !p.boom && p.pot.length && p.pot[p.pot.length - 1].c === 'W') addVp(G, p, p.pot[p.pot.length - 1].v, 'White Luck');
  if (p.aside && p.aside.length) p.postq.push({ h: 'asidep' });
  if (G.fcard === 'peek' && !p.boom) p.postq.push({ h: 'peek' });
  for (const c of p.side) p.postq.push({ h: 'side', d: { id: c.i } });
  if (G.fcard === 'bettertrade' && !p.boom) p.postq.push({ h: 'trade' });
  ev(G, { t: 'stop', seat: p.seat, boom: p.boom });
  nextPost(G, p);
}
function nextPost(G, p) {
  while (!p.q) {
    const n = p.postq.shift();
    if (!n) { p.st = 'done'; p.res = p.res || null; ev(G, { t: 'done', seat: p.seat }); return; }
    if (n.h === 'asidep' && !p.aside.length) continue;
    if (n.h === 'trade' && (p.boom || !tradeOpts(G, p).length)) continue;
    if (n.h === 'peek') {
      if (p.boom) continue;                       // a chip laid aside exploded the pot after the stop
      const k = Math.min(5, p.bag.length); if (!k) continue;
      p.hold = []; for (let i = 0; i < k; i++) p.hold.push(p.bag.pop()); ev(G, { t: 'peek', seat: p.seat, chips: p.hold.map(c => ({ i: c.i, c: c.c, v: c.v })) });
    }
    ask(G, p, n.h, n.d);
  }
}
// bag empty = forced stop
function sixBack(p) { for (const c of p.six) bagInsert(p, c); p.six = []; }
function settle(G, p) {
  if (p.cam && p.cam.length && !p.q && p.st === 'draw' && !p.boom) { const c = p.pot.find(x => x.i === p.cam[0]); p.cam.shift(); if (c && D.RUBY[c.pos] && !c.o && p.ess >= 2 && camelPay(c)) { ask(G, p, 'camel', { id: c.i, pay: camelPay(c) }); return; } settle(G, p); return; }
  if (p.six && p.six.length && p.st === 'draw' && !p.q && !p.boom) { ask(G, p, 'six'); return; }
  if (p.st === 'draw' && !p.q && !p.boom && p.bag.length === 0 && p.pot.length > 0) { lg(G, nm(G, p) + '\'s bag is empty.'); enterPost(G, p); }
  else if (p.st === 'post' && !p.q) nextPost(G, p);
}
function returnHold(G, p) { for (const c of p.hold) bagInsert(p, c); p.hold = []; }
function restart(G, p) {
  for (const c of p.pot) bagInsert(p, c); p.pot = []; if (p.aside) { for (const c of p.aside) bagInsert(p, c); p.aside = []; } p.f.doUsed = true; p.f.dbl = false; p.f.safe = 0; p.f.canFlask = false; p.f.frOpen = false; p.f.whites = 0;
  p.boom = false; p.prot = false; p.st = 'draw'; p.postq = []; p.q = null;
  ev(G, { t: 'restart', seat: p.seat }); lg(G, nm(G, p) + ' tips every chip back and starts the day again.'); use(G, 'doover');
}

// ---------- moves ----------
const CHIPCOL = { Fizzpod: 'white', Marrow: 'orange', Mossback: 'green', 'Wren Feather': 'blue', 'Scarlet Cap': 'red', Sunroot: 'yellow', 'Dusk Sigh': 'purple', 'Cinder Moth': 'black', Moonbell: 'teal' };
const withColours = t => t.replace(/\b(Fizzpod|Marrow|Mossback|Wren Feather|Scarlet Cap|Sunroot|Dusk Sigh|Cinder Moth|Moonbell)s?\b(?! \()/g, (m, n) => m + ' (' + CHIPCOL[n] + ')');
const L = (o, label) => { o.label = withColours(label === 'Keep the penny' ? label + ' (' + D.X2.penny + ' points at the end)' : label); return o; };
function buyList(G, p, coins) {
  const items = [];
  for (const c of shopColors(G)) {
    if (!bookOut(G, c)) continue;
    for (const v of valsOf(G, c)) { const key = c + v; if (G.supply[key] > 0) { const pr = price(G, c, v); if (pr <= coins) items.push({ key, c, price: pr }); } }
  }
  return items;
}
function buyOptions(G, p, coins) {
  const it = buyList(G, p, coins), out = [[]];
  for (const a of it) out.push([a.key]);
  for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) if (it[i].c !== it[j].c && it[i].price + it[j].price <= coins) out.push([it[i].key, it[j].key]);
  return out;
}
const costOf = (G, keys) => keys.reduce((a, k) => a + price(G, k[0], +k.slice(1)), 0);
// rack, second side: how many points the coins left over can buy at this glass
const rackBuys = (G, p, coins) => G.opts.rackShop ? Math.floor(coins / D.RACK2[p.tube]) : 0;
function moves(G, seat) {
  if (!G || !Number.isInteger(seat) || seat < 0 || seat >= G.np || G.phase === 'over') return [];
  const p = G.players[seat], out = [];
  if (G.phase === 'brew' && p.st === 'draw' && !p.q) {
    if (p.lock) return out;           // day 9: already committed, waiting for the others (Stir!)
    const f = p.f;
    if (p.bag.length > 0) out.push(L({ t: 'draw' }, 'Draw a chip'));
    if (p.pot.length > 0) out.push(L({ t: 'stop' }, 'Stop here'));
    if (p.flask && f.canFlask && !p.boom && p.pot.length && p.pot[p.pot.length - 1].c === 'W') out.push(L({ t: 'flask' }, 'Flask: put the last white chip back'));
    if (kindChip(G, p)) out.push(L({ t: 'kindback' }, 'Put your white 3 back; ' + pn(G, left(G, p.seat)) + ' gets 2 rubies'));
    if (f.frOpen && !p.boom) out.push(L({ t: 'froth' }, 'Put the first white chip back (free)'));
    if (G.fcard === 'doover' && !f.doUsed && p.pot.length === 5) out.push(L({ t: 'restart', yes: true }, 'Do-over: tip everything back'));
    if (p.pot.length === 0 && p.rat > p.droplet) for (let n = 0; n < p.rat - p.droplet; n++) out.push(L({ t: 'ratset', n }, 'Rat stone: use only ' + n + ' of its ' + (p.rat - p.droplet) + ' space' + (p.rat - p.droplet > 1 ? 's' : '')));
    if (p.pen) brewAunts(G, p, out);
    if (p.open) brewStill(G, p, out);
    return out;
  }
  if (!p.q) {
    if (G.phase === 'eval' && G.ev && G.ev.step === 'shop' && G.shopSeat === seat) return out;
    return out;
  }
  const q = p.q, d = q.d;
  if (auntMoves(G, p, q, out) || stillMoves(G, p, q, out)) return out;
  switch (q.h) {
    case 'pick': {
      out.push(L({ t: 'pick', o: 'K1' }, 'Take a Cinder Moth')); for (const k of chipsOfValue(G, 2)) out.push(L({ t: 'pick', o: k }, 'Take a ' + nameOf(k))); out.push(L({ t: 'pick', o: 'rubies' }, 'Take 3 rubies')); break;
    }
    case 'redoffer': out.push(L({ t: 'redoffer', o: 'mix' }, '1 ruby, a die roll and the rat stone 3 further')); if (G.supply.R2 > 0) out.push(L({ t: 'redoffer', o: 'R2' }, 'Take a ' + nameOf('R2'))); break;
    case 'nosy': { const l = G.players[left(G, seat)]; if (l.bag.some(c => c.c === 'W' && c.v === 1)) out.push(L({ t: 'nosy', o: 'white' }, l.name + ' removes a white 1 for good')); if (anyChip(G).length) out.push(L({ t: 'nosy', o: 'gift' }, l.name + ' takes any chip they like')); break; }
    case 'anychip': for (const k of anyChip(G)) out.push(L({ t: 'anychip', o: k }, 'Take a ' + nameOf(k))); break;
    case 'rattrade': out.push(L({ t: 'rattrade', o: '' }, 'Keep my rat stone')); for (const k of tradeRat(G, p)) out.push(L({ t: 'rattrade', o: k }, 'Rat stone back ' + RATCOST[+k.slice(1)] + ' for a ' + nameOf(k))); break;
    case 'rathire': for (let n = 0; n <= Math.min(3, p.rubies); n++) out.push(L({ t: 'rathire', n }, n ? 'Pay ' + n + (n > 1 ? ' rubies' : ' ruby') + ': rat stone ' + n + ' further' : 'Keep my rubies')); break;
    case 'swap': out.push(L({ t: 'swap', o: '' }, 'Keep my ruby')); for (const c of oneChips(G)) if (G.supply[c + 1] > 0) out.push(L({ t: 'swap', o: c + 1 }, 'Trade a ruby for a ' + nameOf(c + 1))); break;
    case 'clear': out.push(L({ t: 'clear', o: 'vp' }, 'Score 4 points')); if (p.bag.some(c => c.c === 'W' && c.v === 1)) out.push(L({ t: 'clear', o: 'white' }, 'Remove a white 1 from my bag')); break;
    case 'bribe': for (let n = 0; n <= d.max; n++) out.push(L({ t: 'bribe', n }, n ? 'Move the rat stone back ' + n + ' for ' + n + ' ' + (n > 1 ? 'rubies' : 'ruby') : 'Keep the rat stone')); break;
    case 'bounty': for (const k of chipsOfValue(G, 4)) out.push(L({ t: 'bounty', o: k }, 'Take a ' + nameOf(k))); if (bountyVp(G, p) > 0) out.push(L({ t: 'bounty', o: 'vp' }, 'Score ' + bountyVp(G, p) + ' point' + (bountyVp(G, p) === 1 ? '' : 's') + ' for the rat tails')); break;
    case 'fork': out.push(L({ t: 'fork', o: 'drop' }, 'Droplet 2 spaces')); if (bookOut(G, 'P') && G.supply.P1 > 0) out.push(L({ t: 'fork', o: 'P1' }, 'Take a Dusk Sigh')); break;
    case 'tube': case 'tubep': if (G.opts.rack) { for (let k = 0; k <= d.max; k++) out.push(L({ t: q.h, k }, (k ? 'Rack ' + (k > 1 ? k + ' steps' : '1 step') + ': from ' + rackOf(G)[p.tube] + ' to ' + rackOf(G)[p.tube + k] : '') + (k && k < d.n ? '. ' : '') + (k < d.n ? 'Pot: start ' + (d.n - k) + ' further each day' : ''))); break; }
      for (let k = 0; k <= d.max; k++) out.push(L({ t: q.h, k }, (k ? 'Tubes ' + (k > 1 ? k + ' steps' : '1 step') + ': ' + D.TUBES.slice(p.tube + 1, p.tube + 1 + k).map(tubeText).join(' and ') : '') + (k && k < d.n ? '. ' : '') + (k < d.n ? 'Pot: start ' + (d.n - k) + ' further each day' : ''))); break;
    case 'haggle': out.push(L({ t: 'haggle', idx: -1 }, 'Keep all as they are')); for (const u of upgrades(G, p.hold, true)) out.push(L({ t: 'haggle', idx: u.idx }, 'Swap the ' + nameOf(u.from) + ' for a ' + nameOf(u.to))); break;
    case 'crow': out.push(L({ t: 'crow', idx: -1 }, 'Place none, put them all back')); p.hold.forEach((c, i) => out.push(L({ t: 'crow', idx: i }, 'Place the ' + nameOf(ck(c))))); break;
    case 'y1': out.push(L({ t: 'y1', yes: true }, 'Put the white chip back in the bag'), L({ t: 'y1', yes: false }, 'Leave it')); break;
    case 'restart': out.push(L({ t: 'restart', yes: true }, 'Tip everything back and start again'), L({ t: 'restart', yes: false }, 'Keep my pot')); break;
    case 'peek': out.push(L({ t: 'peek', idx: -1 }, 'Place none, put them all back')); p.hold.forEach((c, i) => out.push(L({ t: 'peek', idx: i }, 'Place the ' + nameOf(ck(c))))); break;
    case 'side': {
      const c = p.side.find(x => x.i === d.id); if (!c) break;
      out.push(L({ t: 'side', o: 'place' }, 'Add the ' + nameOf(ck(c)) + ' after my last chip'), L({ t: 'side', o: 'keep' }, 'Keep it beside the pot'), L({ t: 'side', o: 'bag' }, 'Put it back in the bag')); break;
    }
    case 'gift': for (const k of chipsOfValue(G, 2)) out.push(L({ t: 'gift', o: k }, 'Take a ' + nameOf(k))); break;
    case 'g2': for (const k of d.opts) out.push(L({ t: 'g2', o: k }, 'Take a ' + nameOf(k))); out.push(L({ t: 'g2', o: '' }, 'Take nothing')); break;
    case 'g4': for (let n = 0; n <= d.max; n++) out.push(L({ t: 'g4', n }, n ? 'Pay ' + n + ' ' + (n > 1 ? 'rubies' : 'ruby') + ': start ' + n + ' space' + (n > 1 ? 's' : '') + ' further on each day' : 'Pay nothing')); break;
    case 'p1': for (let k = d.n; k >= 1; k--) out.push(L({ t: 'p1', k }, k === 1 ? 'Gentle sigh, lowest: 1 point' : k === 2 ? 'Gentle sigh, middle: 1 point and a ruby' : 'Gentle sigh, best: 2 points and a droplet step')); break;
    case 'g3': out.push(L({ t: 'g3', yes: true }, 'Slide the last chip ' + d.s + ' space' + (d.s > 1 ? 's' : '')), L({ t: 'g3', yes: false }, 'Stay (keep the ruby on this space)')); break;
    case 'p2': for (const s of d.sets) out.push(L({ t: 'p2', set: s }, s.length ? 'Trade ' + s.map(k => k + ' purple').join(' + ') : 'Keep my purples')); break;
    case 'p4': out.push(L({ t: 'p4', from: '', to: '' }, 'No upgrade')); for (const u of d.opts.filter(x => G.supply[x.to] > 0)) out.push(L({ t: 'p4', from: u.from, to: u.to }, 'Swap a ' + nameOf(u.from) + ' for a ' + nameOf(u.to))); break;
    case 'de': out.push(L({ t: 'de', o: 'vp' }, 'Take ' + d.vp + ' victory point' + (d.vp === 1 ? '' : 's')), L({ t: 'de', o: 'buy' }, 'Go shopping with ' + d.coins + ' coins')); break;
    case 'shop': for (const o of buyOptions(G, p, d.coins).filter(x => !d.one || x.length < 2)) {
      const label = o.length ? 'Buy ' + o.map(nameOf).join(' + ') : 'Buy nothing'; out.push(L({ t: 'buy', items: o }, label));
      const n = d.one ? 0 : rackBuys(G, p, d.coins - costOf(G, o)); if (n) out.push(L({ t: 'buy', items: o, vp: n }, (o.length ? label + ' and ' : 'Buy ') + n + ' point' + (n > 1 ? 's' : '')));
    } break;
    case 'ruby': { const r = p.rubies, rc = rubyCost(p), mx = Math.floor(r / rc); for (let n = 0; n <= mx; n++) { out.push(L({ t: 'ruby', drop: n, flask: false }, n ? 'Spend ' + n * rc + (n * rc > 1 ? ' rubies' : ' ruby') + ': start ' + n + ' space' + (n > 1 ? 's' : '') + ' further on each day' : 'Keep my rubies')); if (!p.flask && n < mx) out.push(L({ t: 'ruby', drop: n, flask: true }, 'Spend ' + (n + 1) * rc + ((n + 1) * rc > 1 ? ' rubies' : ' ruby') + ': refill the flask' + (n ? ' and start ' + n + ' further on' : ''))); } break; }
    default: break;
  }
  return out;
}
function bountyVp(G, p) { return p.ratTails || 0; }
function kindChip(G, p) { if (G.fcard !== 'kindreturn' || p.boom || p.f.kind) return null; for (let i = p.pot.length - 1; i >= 0; i--) { const c = p.pot[i]; if (c.c === 'W' && c.v === 3) return c; } return null; }

// ---------- apply ----------
function apply(G, seat, mv) {
  if (!G || G.phase === 'over') return { ok: false, error: 'the game is over' };
  if (!Number.isInteger(seat) || seat < 0 || seat >= G.np) return { ok: false, error: 'bad seat' };
  if (!mv || typeof mv !== 'object' || typeof mv.t !== 'string') return { ok: false, error: 'bad move' };
  const p = G.players[seat];
  // the last day: every cauldron secretly commits to "draw" or "stop", then all are revealed together ("Stir!")
  if (G.round === lastOf(G) && G.phase === 'brew' && p.st === 'draw' && !p.q && (mv.t === 'draw' || mv.t === 'stop')) {
    if (p.lock) return { ok: false, error: 'you have already chosen; wait for the others' };
    if (!moves(G, seat).some(x => x.t === mv.t)) return { ok: false, error: mv.t === 'stop' ? 'draw at least one chip first' : 'the bag is empty' };
    p.lock = true; p.h9 = mv.t; p.ver++; ev(G, { t: 'lock', seat }); lg(G, nm(G, p) + ' has decided.');
    stir(G); adv(G); return { ok: true };
  }
  if (p.lock && G.phase === 'brew') return { ok: false, error: 'you have already chosen; wait for the others' };
  const err = H(G, p, mv);
  if (err) return { ok: false, error: err };
  p.ver++;
  settle(G, p);
  stir(G);
  adv(G);
  return { ok: true };
}
// day 9: when every cauldron that can still draw has committed, reveal all choices at once, starting with the start player
function stir(G) {
  if (G.round !== lastOf(G) || G.phase !== 'brew') return;
  const P = G.players, ready = P.filter(p => p.lock);
  if (!ready.length) return;
  if (P.some(p => p.st === 'draw' && !p.lock && (p.q || moves(G, p.seat).some(x => x.t === 'draw' || x.t === 'stop')))) return;
  lg(G, 'Stir! Everybody shows their choice.'); ev(G, { t: 'stir' }); use(G, 'stir');
  for (let i = 0; i < G.np; i++) {
    const p = P[(G.start + i) % G.np]; if (!p.lock) continue;
    const t = p.h9; p.lock = false; p.h9 = null;
    if (p.st !== 'draw' || p.q) continue;
    const err = H(G, p, { t }); if (!err) settle(G, p);
  }
}
// returns an error string, or null when the move was legal and has been performed
function H(G, p, m) {
  const t = m.t;
  if (G.phase === 'brew' && p.st === 'draw' && !p.q) {
    const f = p.f;
    if (t === 'draw') {
      if (!p.bag.length) return 'the bag is empty';
      if (f.frOpen) { f.frOpen = false; f.frUsed = true; }
      const chip = p.bag.pop(); f.canFlask = false; use(G, 'draw');
      ev(G, { t: 'draw', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v } });
      lg(G, nm(G, p) + ' draws a ' + nameOf(ck(chip)) + '.');
      placeChip(G, p, chip, 'draw'); return null;
    }
    if (t === 'stop') { if (!p.pot.length) return 'draw at least one chip first'; if (f.frOpen) { f.frOpen = false; f.frUsed = true; } lg(G, nm(G, p) + ' stops.'); enterPost(G, p); return null; }
    if (t === 'flask') {
      const l = p.pot[p.pot.length - 1];
      if (!p.flask || !f.canFlask || p.boom || !l || l.c !== 'W') return 'the flask cannot be used now';
      p.pot.pop(); bagInsert(p, l); p.flask = false; f.canFlask = false; f.frOpen = false; use(G, 'flask');
      ev(G, { t: 'flask', seat: p.seat, chip: { i: l.i, c: l.c, v: l.v } }); lg(G, nm(G, p) + ' uses the flask: the white ' + l.v + ' goes back into the bag.'); return null;
    }
    if (t === 'kindback') {
      const c = kindChip(G, p); if (!c) return 'Kind Return cannot be used now';
      if (c === p.pot[p.pot.length - 1]) { f.canFlask = false; f.frOpen = false; }
      p.pot.splice(p.pot.indexOf(c), 1); bagInsert(p, c); f.kind = true; use(G, 'kindback');
      ev(G, { t: 'flask', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, free: true }); lg(G, nm(G, p) + ' puts the white 3 back (Kind Return).'); addRuby(G, G.players[left(G, p.seat)], 2, 'Kind Return'); return null;
    }
    if (t === 'froth') {
      const l = p.pot[p.pot.length - 1];
      if (!f.frOpen || p.boom || !l || l.c !== 'W') return 'Frothing Pot cannot be used now';
      p.pot.pop(); bagInsert(p, l); f.frOpen = false; f.frUsed = true; f.canFlask = false; use(G, 'froth');
      ev(G, { t: 'flask', seat: p.seat, chip: { i: l.i, c: l.c, v: l.v }, free: true }); lg(G, nm(G, p) + ' puts the first white chip back for free.'); return null;
    }
    if (t === 'restart') { if (m.yes !== true || G.fcard !== 'doover' || f.doUsed || p.pot.length !== 5) return 'no do-over now'; restart(G, p); return null; }
    if (t === 'ratset') {
      const steps = p.rat - p.droplet;
      if (p.pot.length || !Number.isInteger(m.n) || m.n < 0 || m.n >= steps) return 'bad rat move';
      p.rat = m.n === 0 ? 0 : p.droplet + m.n; ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); return null;
    }
    if (p.pen && (t === 'aunt' || t === 'aside')) return brewAunt(G, p, m);
    if (p.open && (t === 'open' || t === 'lost')) return brewStillDo(G, p, m);
    return 'not a legal move now';
  }
  if (!p.q) return 'nothing to decide';
  const q = p.q, d = q.d, ph = G.phase;
  if (t !== q.h && !(t === 'buy' && q.h === 'shop')) return 'the game is asking something else';
  if (AUNTQ[q.h]) return auntAnswer(G, p, m, q.h, d);
  if (STILLQ[q.h]) return stillAnswer(G, p, m, q.h, d);
  switch (q.h) {
    case 'redoffer': case 'nosy': case 'anychip': case 'rattrade': case 'rathire': {
      if (!moves(G, p.seat).some(x => x.o === m.o && x.n === m.n)) return 'bad choice';
      p.q = null;
      if (q.h === 'redoffer') { if (m.o === 'R2') give(G, p, 'R2', true, 'Red Offer'); else { addRuby(G, p, 1, 'Red Offer'); ratOn(G, p, 3); rollDie(G, p, 'Red Offer'); } }
      else if (q.h === 'nosy') { const l = G.players[left(G, p.seat)]; if (m.o === 'white') { putBack(G, l.bag.splice(l.bag.findIndex(c => c.c === 'W' && c.v === 1), 1)[0]); lg(G, nm(G, p) + ': ' + nm(G, l) + ' removes a white 1 from the bag.'); } else ask(G, l, 'anychip'); }
      else if (q.h === 'anychip') give(G, p, m.o, true, 'Nosy Neighbour');
      else if (q.h === 'rattrade') { if (m.o) { p.rat -= RATCOST[+m.o.slice(1)]; if (p.rat <= p.droplet) p.rat = 0; ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); give(G, p, m.o, true, 'Rat Trade'); } }
      else if (m.n) { p.rubies -= m.n; ratOn(G, p, m.n); }
      break;
    }
    case 'pick': {
      const o = m.o;
      if (o === 'rubies') addRuby(G, p, 3, 'Pedlar\'s Pick');
      else if (o === 'K1') { if (!give(G, p, 'K1', true, 'Pedlar\'s Pick')) return 'no Cinder Moth left'; }
      else if (typeof o === 'string' && chipsOfValue(G, 2).indexOf(o) >= 0) give(G, p, o, true, 'Pedlar\'s Pick');
      else return 'bad choice';
      p.q = null; break;
    }
    case 'swap': {
      if (m.o === '') { p.q = null; break; }
      if (oneChips(G).map(c => c + 1).indexOf(m.o) < 0 || G.supply[m.o] < 1 || p.rubies < 1) return 'bad choice';
      p.rubies--; give(G, p, m.o, true); lg(G, nm(G, p) + ' trades a ruby for a ' + nameOf(m.o) + '.'); p.q = null; break;
    }
    case 'clear': {
      if (m.o === 'vp') addVp(G, p, 4, 'Clear the Pods');
      else if (m.o === 'white') { const i = p.bag.findIndex(c => c.c === 'W' && c.v === 1); if (i < 0) return 'no white 1 in the bag'; putBack(G, p.bag.splice(i, 1)[0]); lg(G, nm(G, p) + ' removes a white 1 from the bag.'); }
      else return 'bad choice';
      p.q = null; if (G.phase === 'prep' && !G.players.some(x => x.q && x.q.h === 'clear')) setRats(G); break;
    }
    case 'bribe': {
      if (!Number.isInteger(m.n) || m.n < 0 || m.n > d.max) return 'bad number';
      if (m.n) { p.rat = Math.max(p.droplet, p.rat - m.n); if (p.rat <= p.droplet) p.rat = 0; addRuby(G, p, m.n, 'Rat Bribe'); ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); }
      p.q = null; break;
    }
    case 'bounty': {
      if (m.o === 'vp') { if (bountyVp(G, p) <= 0) return 'bad choice'; addVp(G, p, bountyVp(G, p), 'Rat Bounty'); }
      else if (typeof m.o === 'string' && chipsOfValue(G, 4).indexOf(m.o) >= 0) give(G, p, m.o, true, 'Rat Bounty');
      else return 'bad choice';
      p.q = null; break;
    }
    case 'fork': {
      if (m.o === 'drop') drop(G, p, 2, 'Fork in the Road');
      else if (m.o === 'P1' && bookOut(G, 'P') && G.supply.P1 > 0) give(G, p, 'P1', true, 'Fork in the Road');
      else return 'bad choice';
      p.q = null; break;
    }
    case 'haggle': {
      if (!Number.isInteger(m.idx) || m.idx < -1 || m.idx >= p.hold.length) return 'bad index';
      if (m.idx >= 0) { const u = upgrades(G, p.hold, true).find(x => x.idx === m.idx); if (!u) return 'cannot upgrade that'; const old = p.hold[m.idx]; putBack(G, old); p.hold[m.idx] = take(G, u.to); lg(G, nm(G, p) + ' swaps a ' + nameOf(u.from) + ' for a ' + nameOf(u.to) + '.'); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: p.hold[m.idx].i, c: p.hold[m.idx].c, v: p.hold[m.idx].v } }); }
      returnHold(G, p); p.q = null; break;
    }
    case 'crow': case 'peek': {
      if (!Number.isInteger(m.idx) || m.idx < -1 || m.idx >= p.hold.length) return 'bad index';
      let chip = null; if (m.idx >= 0) chip = p.hold.splice(m.idx, 1)[0];
      returnHold(G, p); p.q = null;
      if (chip) { ev(G, { t: 'draw', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v }, how: q.h }); lg(G, nm(G, p) + ' places the ' + nameOf(ck(chip)) + '.'); placeChip(G, p, chip, q.h); }
      break;
    }
    case 'y1': {
      if (m.yes === true) { const w = p.pot[d.idx]; if (!w || w.c !== 'W') return 'no white chip there'; p.pot.splice(d.idx, 1); bagInsert(p, w); ev(G, { t: 'flask', seat: p.seat, chip: { i: w.i, c: w.c, v: w.v }, free: true }); lg(G, nm(G, p) + ' puts the white chip back (Send a white back).'); use(G, 'y1'); }
      else if (m.yes !== false) return 'bad choice';
      p.q = null; break;
    }
    case 'restart': { if (m.yes === true) { if (p.f.doUsed || p.pot.length > 5) return 'no do-over now'; restart(G, p); } else if (m.yes === false) p.q = null; else return 'bad choice'; break; }
    case 'side': {
      const i = p.side.findIndex(c => c.i === d.id); if (i < 0) return 'no such chip';
      if (m.o === 'place') { const c = p.side.splice(i, 1)[0]; p.q = null; ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, how: 'side' }); lg(G, nm(G, p) + ' adds the ' + nameOf(ck(c)) + ' after the last chip.'); placeChipPost(G, p, c); }
      else if (m.o === 'bag') { const c = p.side.splice(i, 1)[0]; bagInsert(p, c); p.q = null; }
      else if (m.o === 'keep') p.q = null; else return 'bad choice';
      break;
    }
    case 'gift': { if (chipsOfValue(G, 2).indexOf(m.o) < 0) return 'bad choice'; give(G, p, m.o, false); lg(G, nm(G, p) + ' takes a ' + nameOf(m.o) + ' from the spilled brew.'); p.q = null; break; }
    case 'g2': {
      if (m.o === '') { p.q = null; break; }
      if (d.opts.indexOf(m.o) < 0 || G.supply[m.o] < 1) return 'bad choice';
      give(G, p, m.o, false, 'Mossback gift'); p.q = null; break;
    }
    case 'g4': {
      if (!Number.isInteger(m.n) || m.n < 0 || m.n > d.max) return 'bad number';
      if (m.n) { p.rubies -= m.n; drop(G, p, m.n, 'Drip moss'); } p.q = null; break;
    }
    case 'p1': { if (!Number.isInteger(m.k) || m.k < 1 || m.k > d.n) return 'bad choice'; p1reward(G, p, m.k); p.q = null; break; }
    case 'g3': { if (m.yes === true) slideLast(G, p, d.s); else if (m.yes !== false) return 'bad choice'; p.q = null; break; }
    case 'p2': {
      const s = m.set; if (!Array.isArray(s)) return 'bad set';
      const ok = d.sets.some(x => JSON.stringify(x) === JSON.stringify(s)); if (!ok) return 'bad set';
      let n = s.reduce((x, y) => x + y, 0);
      for (const k of s) p2reward(G, p, k);
      for (let i = p.pot.length - 1; i >= 0 && n > 0; i--) if (cOf(p.pot[i]) === 'P' && !p.pot[i].o) { putBack(G, p.pot.splice(i, 1)[0]); n--; }     // the handed-in purple chips are discarded (the scoring space is already fixed)
      if (s.length) lg(G, nm(G, p) + ' hands in ' + s.reduce((x, y) => x + y, 0) + ' purple chip' + (s.reduce((x, y) => x + y, 0) > 1 ? 's' : '') + '.');
      p.q = null; break;
    }
    case 'p4': {
      if (m.from === '' && m.to === '') { p.q = null; break; }
      const u = d.opts.find(x => x.from === m.from && x.to === m.to); if (!u) return 'bad upgrade';
      const i = p.pot.findIndex(c => ck(c) === u.from && !c.sw && !c.keep); if (i < 0 || G.supply[u.to] < 1) return 'cannot upgrade';
      const old = p.pot[i]; old.sw = 1; const nc = take(G, u.to); p.newChips.push(nc); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: nc.i, c: nc.c, v: nc.v } });
      lg(G, nm(G, p) + ' swaps a ' + nameOf(u.from) + ' for a ' + nameOf(u.to) + '.'); p.q = null; break;
    }
    case 'de': {
      if (m.o !== 'vp' && m.o !== 'buy') return 'bad choice'; p.res.mode = m.o; p.q = null; use(G, 'de_' + m.o); break;
    }
    case 'shop': {
      const items = m.items; if (!Array.isArray(items) || items.length > 2) return 'bad purchase';
      const cs = items.map(k => typeof k === 'string' ? k[0] : '?'); if (new Set(cs).size !== cs.length) return 'two different colours only';
      let cost = 0; const seen = new Set();
      for (const k of items) {
        if (typeof k !== 'string' || !/^[A-Z][1-46]$/.test(k) || seen.has(k)) return 'bad item'; seen.add(k);
        const c = k[0], v = +k[1]; if (shopColors(G).indexOf(c) < 0 || valsOf(G, c).indexOf(v) < 0) return 'not in the shop';
        if (!bookOut(G, c)) return 'that book is not out yet'; if (!(G.supply[k] > 0)) return 'sold out'; cost += price(G, c, v);
      }
      if (cost > d.coins) return 'not enough coins'; if (d.one && items.length > 1) return 'one chip only';
      const vp = m.vp === undefined ? 0 : m.vp; if (!Number.isInteger(vp) || vp < 0 || (vp && (d.one || vp > rackBuys(G, p, d.coins - cost)))) return 'cannot buy those points';
      for (const k of items) { if (k === 'K1' && effOf(G, 'K') === 'k5') { p.res && p.res.bought.push(k); use(G, 'buy_K1'); mothGift(G, p, false); continue; } const c = take(G, k); p.newChips.push(c); if (p.res) p.res.bought.push(k); use(G, 'buy_' + k); ev(G, { t: 'buy', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, price: price(G, k[0], +k[1]) }); }
      if (items.length) lg(G, nm(G, p) + ' buys ' + items.map(nameOf).join(' and ') + ' for ' + cost + ' coins.'); else if (!vp) lg(G, nm(G, p) + ' buys nothing.');
      if (G.fcard === 'twofold' && items.length === 2) {   // the second copy of the cheaper chip is free
        const k = price(G, items[1][0], +items[1].slice(1)) < price(G, items[0][0], +items[0].slice(1)) ? items[1] : items[0];
        if (G.supply[k] > 0) { if (k === 'K1' && effOf(G, 'K') === 'k5') mothGift(G, p, false); else { const c = take(G, k); p.newChips.push(c); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v } }); } lg(G, nm(G, p) + ' gets a second ' + nameOf(k) + ' free.'); use(G, 'twofold'); }
      }
      if (vp) { addVp(G, p, vp, 'bought at the rack, ' + D.RACK2[p.tube] + ' coins each'); use(G, 'rackbuy'); }
      if (!d.extra) p.res.shop = items.slice(); p.q = null; break;
    }
    case 'tube': case 'tubep': {
      if (!Number.isInteger(m.k) || m.k < 0 || m.k > d.max) return 'bad number';
      p.q = null; const n = d.n, why = p.tw; p.tq = 0; for (let k = 0; k < m.k; k++) tubeStep(G, p); if (n > m.k) potDrop(G, p, n - m.k, why); break;
    }
    case 'ruby': {
      const dn = m.drop, fl = m.flask === true;
      if (!Number.isInteger(dn) || dn < 0) return 'bad number';
      const cost = (dn + (fl ? 1 : 0)) * rubyCost(p); if (cost > p.rubies) return 'not enough rubies'; if (fl && p.flask) return 'the flask is already full';
      p.rubies -= cost; if (dn) drop(G, p, dn, 'rubies'); if (fl) { p.flask = true; lg(G, nm(G, p) + ' refills the flask.'); ev(G, { t: 'refill', seat: p.seat }); }
      p.q = null; break;
    }
    default: return 'unknown question';
  }
  return null;
}
// a side chip added after the stop: place after the last chip (no draw), run its power; whites cannot be here
function placeChipPost(G, p, chip) {
  if (aunts(G) && p.pot.length && lastPos(p) >= LASTC) { intoBowl(G, p, chip, 'side'); return; }
  const prev = p.pot[p.pot.length - 1];
  chip.pos = Math.min(LASTC, lastPos(p) + chip.v); p.pot.push(chip);
  ev(G, { t: 'place', seat: p.seat, chip: { i: chip.i, c: chip.c, v: chip.v }, pos: chip.pos, mv: chip.v, how: 'side', ruby: !!D.RUBY[chip.pos] });
}
function p1reward(G, p, k) { if (k === 1) addVp(G, p, 1, 'Gentle sigh'); else if (k === 2) { addVp(G, p, 1, 'Gentle sigh'); addRuby(G, p, 1, 'Gentle sigh'); } else if (k === 3) { addVp(G, p, 2, 'Gentle sigh'); drop(G, p, 1, 'Gentle sigh'); } }
function p2reward(G, p, k) {
  if (k === 1) { give(G, p, 'K1', false, 'Trade wind'); addVp(G, p, 1, 'Trade wind'); addRuby(G, p, 1, 'Trade wind'); }
  else if (k === 2) { give(G, p, 'G1', false, 'Trade wind'); give(G, p, 'B2', false, 'Trade wind'); addVp(G, p, 3, 'Trade wind'); drop(G, p, 1, 'Trade wind'); }
  else if (k === 3) { give(G, p, 'Y4', false, 'Trade wind'); addVp(G, p, 6, 'Trade wind'); addRuby(G, p, 1, 'Trade wind'); drop(G, p, 2, 'Trade wind'); }
}

// ---------- box x2: the aunts and the powers of books 5 and 6 ----------
const rubyCost = p => p.res && p.res.thrift ? 1 : D.rubySpend;
const AUNTQ = { s1: 1, s4: 1, six: 1, asidep: 1, y6: 1, g5: 1, gold: 1, coins: 1, polish: 1, again: 1 };
function spend(G, p, k, n) { const own = p.pen[k] && G.aunts[k] === n; if (own) p.pen[k] = 0; else p.guest = 0; ev(G, { t: 'aunt', seat: p.seat, k, who: n }); lg(G, nm(G, p) + (own ? ' pays a penny to ' : ' takes the free help of ') + D.X2.aunts[k][n].name + '.'); use(G, 'aunt_' + k + n); }
const whitesAt = p => p.pot.map((c, i) => c.c === 'W' ? i : -1).filter(i => i >= 0).slice(-2);
// extra moves while brewing: a chip laid aside, the silver aunts 2 and 3
function brewAunts(G, p, out) {
  for (const c of p.aside) out.push(L({ t: 'aside', i: c.i }, 'Place the ' + nameOf(ck(c)) + ' you laid aside'));
  if (p.boom) return;
  if (may(G, p, 's', 2) && p.bag.length) out.push(L({ t: 'aunt', n: 2 }, 'Aunt Rummage: draw 6 and place the ones you like'));
  if (may(G, p, 's', 3)) { const w = whitesAt(p), nx = i => 'white ' + p.pot[i].v; if (w.length) out.push(L({ t: 'aunt', n: 3, w: 'last' }, 'Aunt Pluck: put the last ' + nx(w[w.length - 1]) + ' back')); if (w.length > 1) { out.push(L({ t: 'aunt', n: 3, w: 'prev' }, 'Aunt Pluck: put the ' + nx(w[0]) + ' before it back')); out.push(L({ t: 'aunt', n: 3, w: 'both' }, 'Aunt Pluck: put both back')); } }
}
function brewAunt(G, p, m) {
  const x0 = moves(G, p.seat).find(x => x.t === m.t && x.i === m.i && x.w === m.w && (m.n === undefined || x.n === m.n)); if (!x0) return 'not possible now';
  const f = p.f, n = x0.n;
  if (m.t === 'aside') { const c = p.aside.splice(p.aside.findIndex(x => x.i === m.i), 1)[0]; ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, how: 'side' }); placeChip(G, p, c, 'aside'); return null; }
  spend(G, p, 's', n); f.canFlask = false; f.frOpen = false;
  if (n === 2) { for (let i = 0; i < 6 && p.bag.length; i++) p.six.push(p.bag.pop()); ev(G, { t: 'peek', seat: p.seat, chips: p.six.map(c => ({ i: c.i, c: c.c, v: c.v })) }); return null; }
  const w = whitesAt(p), idx = m.w === 'both' ? w : m.w === 'prev' ? [w[0]] : [w[w.length - 1]];
  for (const i of idx.slice().reverse()) { const c = p.pot.splice(i, 1)[0]; bagInsert(p, c); ev(G, { t: 'flask', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, free: true }); }
  return null;
}
// the points of the gold aunts 1 (colours in the pot) and 2 (what stayed in the bag)
function goldPts(G, p, k) {
  if ((k || G.aunts.g) === 1) return D.X2.colorPts[new Set(p.pot.filter(c => c.c !== 'W').map(c => c.c)).size];
  return 2 * p.bag.filter(c => c.c === 'P' || c.c === 'T' || (c.c !== 'W' && c.c !== 'K' && c.v > 1)).length;
}
// bronze 2 and 4 change the coins of this evening. Bronze 4 also helps an exploded maker who took the points: then only the coins of the rubies count (d.own)
function askCoins(G, p, b) {
  if (!may(G, p, 'b', b)) return;
  if (b === 4 && p.res.mode === 'vp' && p.boom && p.rubies && G.round < lastOf(G)) { ask(G, p, 'coins', { n: 2 * p.rubies, own: 1, b }); return; }
  if (p.res.coins <= 0 || !(p.res.mode === 'both' || p.res.mode === 'buy' || G.round === lastOf(G))) return;
  const n = b === 2 ? p.res.coins : b === 4 ? 2 * p.rubies : 0; if (n) ask(G, p, 'coins', { n, b });
}
const nextSize = (G, c) => 'GBRY'.indexOf(c.c) >= 0 && c.v < 4 && !c.sw && !c.keep && !c.o && G.supply[c.c + c.v * 2] > 0;
function polishOpts(G, p) {
  const o = [{ o: '' }]; if (lastTwo(p).filter(c => nextSize(G, c)).length > 1) o.push({ o: 'both' });
  for (const c of p.pot) if (nextSize(G, c) && !o.some(x => x.o === ck(c))) o.push({ o: ck(c) });
  return o;
}
function raise(G, p, c) { if (!nextSize(G, c)) return; c.sw = 1; const n = take(G, c.c + c.v * 2); p.newChips.push(n); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: n.i, c: n.c, v: n.v } }); lg(G, nm(G, p) + ' swaps a ' + nameOf(ck(c)) + ' for a ' + nameOf(ck(n)) + '.'); }
// the evening powers of books 5 and 6; true = handled
function auntAct(G, p, a) {
  if (a === 'k5') { p.acts.shift(); const n = pcount(G.players[left(G, p.seat)].pot, 'K'), m = lastTwo(p).filter(c => cOf(c) === 'K').length; if (n) addRuby(G, p, n, 'moths next door'); if (m) addRuby(G, p, m, 'own moth at the end'); if (n + m) use(G, 'k5'); return true; }
  if (a === 'k6') { p.acts.shift(); const at = q => q.pot.filter(c => cOf(c) === 'K' && !c.o).map(c => c.pos), all = [...new Set([].concat(...G.players.map(at)))].sort((x, y) => y - x), me = at(p); if (me.indexOf(all[0]) >= 0) { drop(G, p, 1, 'Moth race'); use(G, 'k6'); } if (all.length > 1 && me.indexOf(all[1]) >= 0) addRuby(G, p, 1, 'Moth race'); return true; }
  if (a === 'g5') {
    p.gk = p.gk || lastGreens(p).map(vOf).sort((x, y) => y - x);
    while (p.gk.length && G.round < lastOf(G)) { const max = p.gk.shift(); if (p.pot.some(c => c.v <= max && !c.sw && !c.o && !c.keep)) { ask(G, p, 'g5', { max }); return true; } }
    delete p.gk; p.acts.shift(); return true;
  }
  if (a === 'g6') { p.acts.shift(); for (const c of lastGreens(p)) { rollDie(G, p, 'Dice moss'); use(G, 'g6'); } return true; }
  if (a === 'p5') { p.acts.shift(); const n = p.pot.reduce((x, c) => x + (cOf(c) === 'P' && !c.o ? D.VP[c.pos] : 0), 0); use(G, 'p5'); if (G.round === lastOf(G)) addVp(G, p, Math.floor(n / D.endCoinsPerVp), 'Second stall'); else if (n && (buyList(G, p, n).length || rackBuys(G, p, n))) ask(G, p, 'shop', { coins: n, extra: 1 }); return true; }
  if (a === 'p6') { p.acts.shift(); let n = 0; p.pot.forEach((c, i) => { const x = p.pot[i + 1]; if (cOf(c) === 'P' && !c.o && x && !x.o) n += x.v; }); if (n) { addVp(G, p, n, 'Next in line'); use(G, 'p6'); } return true; }
  return false;
}
function auntMoves(G, p, q, out) {
  const d = q.d, A = D.X2.aunts, yn = (y, n) => out.push(L({ t: q.h, yes: false }, n), L({ t: q.h, yes: true }, y));
  switch (q.h) {
    case 's1': yn('Aunt Mend: put the white chip back, the flask is empty then', 'Let it explode'); break;
    case 's4': yn('Aunt Hush: points, shopping and the die as if nothing happened', 'Keep the penny'); break;
    case 'six': out.push(L({ t: 'six', i: -1 }, 'Done, the rest go back')); for (const c of p.six) if (c) out.push(L({ t: 'six', i: c.i }, 'Place the ' + nameOf(ck(c)))); break;
    case 'asidep': for (const c of p.aside) out.push(L({ t: 'asidep', i: c.i }, 'Place the ' + nameOf(ck(c)) + ' you laid aside')); break;
    case 'y6': yn('Pay 1 ruby: 3 more spaces', 'Leave it there'); break;
    case 'g5': out.push(L({ t: 'g5', o: '' }, 'Start tomorrow as usual')); for (const k of new Set(p.pot.filter(c => c.v <= d.max && !c.sw && !c.o && !c.keep).map(ck))) out.push(L({ t: 'g5', o: k }, 'Start tomorrow with the ' + nameOf(k))); break;
    case 'gold': { const a = A.g[d.k].name; yn(a + ': ' + (d.k < 3 ? d.n + ' points' : d.k === 3 ? d.n + ' rubies' : 'each step costs 1 ruby tonight'), 'Keep the penny'); break; }
    case 'coins': yn(A.b[d.b].name + ': ' + d.n + (d.own ? ' coins' : ' more coins'), 'Keep the penny'); break;
    case 'polish': for (const x of d.opts) out.push(L({ t: 'polish', o: x.o }, x.o === '' ? 'Keep the penny' : x.o === 'both' ? 'Aunt Polish: the last two chips, one size up' : 'Aunt Polish: the ' + nameOf(x.o) + ' becomes a ' + x.o[1] * 2)); break;
    case 'again': out.push(L({ t: 'again', o: '' }, 'Keep the penny')); for (const k of d.opts) out.push(L({ t: 'again', o: k }, 'Aunt Again: one more ' + nameOf(k))); break;
    default: return false;
  }
  return true;
}
function auntAnswer(G, p, m, h, d) {
  if (!moves(G, p.seat).some(x => x.yes === m.yes && x.o === m.o && x.i === m.i)) return 'bad choice';
  p.q = null;
  if (h === 's1') { if (!m.yes) { enterPost(G, p); return null; } const c = p.pot.pop(); spend(G, p, 's', 1); bagInsert(p, c); p.flask = false; p.boom = false; p.prot = false; p.f.canFlask = false; ev(G, { t: 'flask', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v } }); }
  else if (h === 's4') { if (m.yes) { spend(G, p, 's', 4); p.res.saved = true; } }
  else if (h === 'six') { if (m.i === -1) sixBack(p); else { const c = p.six.splice(p.six.findIndex(x => x.i === m.i), 1)[0]; ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, how: 'crow' }); placeChip(G, p, c, 'six'); } }
  else if (h === 'asidep') { const c = p.aside.splice(p.aside.findIndex(x => x.i === m.i), 1)[0]; if (p.aside.length) p.postq.unshift({ h: 'asidep' }); ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, how: 'side' }); if (p.boom) p.f.safe = 0; placeChip(G, p, c, 'after'); }
  else if (h === 'y6') { if (m.yes) { const c = p.pot.find(x => x.i === d.id); p.rubies--; c.pos = Math.min(LASTC, c.pos + 3); ev(G, { t: 'slide', seat: p.seat, chip: c.i, pos: c.pos }); lg(G, nm(G, p) + ' pays a ruby: the ' + nameOf(ck(c)) + ' leaps 3 spaces.'); use(G, 'y6'); } }
  else if (h === 'g5') { if (m.o) { p.pot.find(c => ck(c) === m.o && !c.sw && !c.o && !c.keep).keep = 1; use(G, 'g5'); lg(G, nm(G, p) + ' keeps a ' + nameOf(m.o) + ' for tomorrow.'); } }
  else if (h === 'gold') { if (m.yes) { spend(G, p, 'g', d.k); if (d.k < 3) addVp(G, p, d.n, D.X2.aunts.g[d.k].name); else if (d.k === 3) { addRuby(G, p, d.n, 'Aunt Garnet'); p.res.ruby += d.n; p.res.garnet = true; } else p.res.thrift = true; } }
  else if (h === 'coins') { if (m.yes) { spend(G, p, 'b', d.b); if (d.own) { p.res.glitter = d.n; return null; } p.res.coins += d.n; if (G.round === lastOf(G) && p.boom && !p.prot && !p.res.saved) p.res.mode = Math.floor(p.res.coins / D.endCoinsPerVp) > p.res.vp ? 'buy' : 'vp'; } }
  else if (h === 'polish') { if (m.o) { spend(G, p, 'b', 1); if (m.o === 'both') for (const c of lastTwo(p)) raise(G, p, c); else raise(G, p, p.pot.find(c => ck(c) === m.o && nextSize(G, c))); } }
  else if (h === 'again') { if (m.o) { spend(G, p, 'b', 3); if (m.o === 'K1' && effOf(G, 'K') === 'k5') mothGift(G, p, false); else give(G, p, m.o, false, 'Aunt Again'); p.res.bought.push(m.o); } }
  return null;
}

// ---------- box x3: patients, essence and the distilling board ----------
const STILLQ = { patient: 1, ess: 1, kite: 1, root: 1, camel: 1, t5: 1, nose: 1, pennyw: 1, givetake: 1, basket: 1, strong: 1, trade: 1, penback: 1 };
const nextRuby = pos => D.RUBY_AT.find(i => i > pos) || 0;
const camelPay = c => c.c === 'T' || c.v === 4 ? 'vp3' : c.c === 'P' || c.v === 3 ? 'Y1' : c.c === 'K' || c.v === 2 ? 'die' : c.v === 1 ? 'ruby' : '';
const backKeys = (G, p, max, noBell) => [...new Set(p.pot.filter(c => c.c !== 'W' && !c.o && c.v <= max && !(noBell && c.c === 'T')).map(ck))];
function chipBack(G, p, key) { let i = -1; p.pot.forEach((c, k) => { if (ck(c) === key && !c.o && (i < 0 || k < p.pot.length - 1)) i = k; }); const c = p.pot.splice(i, 1)[0]; bagInsert(p, c); p.f.canFlask = false; ev(G, { t: 'flask', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, free: true }); lg(G, nm(G, p) + ' puts a ' + nameOf(key) + ' back in the bag.'); }
// the Jitters: at the start of the brew the chips of yesterday's glass are drawn; white goes back, the rest lies open
function openUp(G, p) {
  if (!p.openN) return; const n = Math.min(p.openN, p.bag.length); p.openN = 0; const ch = []; for (let i = 0; i < n; i++) ch.push(p.bag.pop());
  ev(G, { t: 'peek', seat: p.seat, chips: ch.map(c => ({ i: c.i, c: c.c, v: c.v })) });
  for (const c of ch) if (c.c === 'W') bagInsert(p, c); else if (c.c === 'R' && effOf(G, 'R') === 'r2') p.side.push(c); else p.open.push(c);
  lg(G, nm(G, p) + ' draws ' + n + ' chip' + (n > 1 ? 's' : '') + ' and lays ' + p.open.length + ' open.'); use(G, 'pat_jitters');
}
function brewStill(G, p, out) {
  for (const c of p.open) out.push(L({ t: 'open', i: c.i }, 'Place the open ' + nameOf(ck(c))));
  if (p.pat === 'thread' && p.ess > 0) for (const k of backKeys(G, p, p.ess, true)) out.push(L({ t: 'lost', o: k }, 'Put the ' + nameOf(k) + ' back for ' + k.slice(1) + ' essence'));
}
function brewStillDo(G, p, m) {
  if (!moves(G, p.seat).some(x => x.t === m.t && x.i === m.i && x.o === m.o)) return 'not possible now';
  if (m.t === 'lost') { p.ess -= +m.o.slice(1); chipBack(G, p, m.o); use(G, 'pat_thread'); return null; }
  const c = p.open.splice(p.open.findIndex(x => x.i === m.i), 1)[0]; ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v }, how: 'side' }); placeChip(G, p, c, 'open'); return null;
}
// how far the marker rises: colours in the pot, whites exactly 7, exploded neighbours, bells of page 3, one card
function essenceOf(G, p) {
  const col = new Set(p.pot.filter(c => c.c !== 'W').map(c => c.c)).size, nb = [...new Set([left(G, p.seat), right(G, p.seat)])].filter(s => s !== p.seat && G.players[s].boom).length, l = p.pot[p.pot.length - 1];
  return Math.min(D.X3.top, col + (whiteSum(p) === 7 ? 1 : 0) + nb + (effOf(G, 'T') === 't3' ? count(p.pot, 'T') : 0) + (G.fcard === 'lastdrop' && l ? l.v : 0) + (G.fcard === 'softland' && p.boom ? 2 : 0));
}
// every chip with the number v a card may hand out, any colour but white and purple, stall open
const anyOf = (G, v) => Object.keys(G.supply).filter(k => +k.slice(1) === v && k[0] !== 'W' && k[0] !== 'P' && bookOut(G, k[0]) && G.supply[k] > 0);
const tradeOpts = (G, p) => [].concat(...p.pot.filter(c => c.c !== 'W' && !c.o && (c.v === 2 || c.v === 4)).map(c => chipsOfValue(G, c.v).filter(k => k[0] !== c.c).map(o => ({ i: c.i, from: ck(c), pos: c.pos, o }))));
const spentOf = p => ['s', 'b', 'g'].filter(k => !p.pen[k]), PENNY = { s: 'silver', b: 'bronze', g: 'gold' };
function pennyHome(G, p, k) { p.pen[k] = 1; ev(G, { t: 'aunt', seat: p.seat, k, who: 0 }); lg(G, nm(G, p) + ' gets the ' + PENNY[k] + ' penny back.'); use(G, 'penback'); }
const glassOf = (p, n) => PAT[p.pat].glass[n].split(' ').filter(Boolean);
// is a lower glass worth a question? a rat stone just below, or the prizes of the Goose Stare
const lowerPays = (p, n) => n >= 2 && (p.pat === 'goose' || !glassOf(p, n).includes('rat') && [n - 1, n - 2].some(k => k > 0 && glassOf(p, k).includes('rat')));
function essStep(G, E, order) {
  if (hasQ(G)) return 'wait';
  if (!E.essN) { E.essN = 1; for (const p of G.players) p.essT = essenceOf(G, p); for (const p of order) { p.ess = p.essT; delete p.essT; p.essMax = p.ess; ev(G, { t: 'essence', seat: p.seat, ess: p.ess }); lg(G, nm(G, p) + ' reaches essence ' + p.ess + '.'); }
    if (G.round === lastOf(G)) { for (const p of order) { addVp(G, p, p.ess, 'essence, last day'); p.ess = 0; } E.step = 'start'; return 'go'; }
    for (const p of order) { if (lowerPays(p, p.ess)) ask(G, p, 'ess', { max: p.ess }); else payGlass(G, p); }
    return 'go'; }
  for (const p of order) if (p.tuneN > 0 || p.f.tune) { tuneOn(G, p); if (p.q) return 'wait'; }
  if (G.fcard === 'bestnose' && !E.nose) { E.nose = 1; const m = Math.max(...G.players.map(p => p.essMax)); for (const p of order) if (p.essMax === m) { if (p.flask) rollDie(G, p, 'The Best Nose'); else ask(G, p, 'nose'); } if (hasQ(G)) return 'wait'; }
  E.step = 'start'; return 'go';
}
function payGlass(G, p) {
  const g = glassOf(p, p.ess), name = PAT[p.pat].name; use(G, 'glass_' + p.pat + p.ess);
  for (const x of g) {
    if (x === 'rat') { p.xrat = 1; lg(G, nm(G, p) + ': the rat stone starts 1 further tomorrow.'); }
    else if (/^vp/.test(x)) addVp(G, p, +x[2], name);
    else if (x[0] === 'n') { const n = +x.slice(1); if (p.pat === 'jitters') p.openN = n; else if (p.pat === 'tune') { p.tuneN = n; p.f.tune = 1; } else if (buyList(G, p, n).length) ask(G, p, 'shop', { coins: n, extra: 1, one: 1 }); }
    else if (x === 'ruby') addRuby(G, p, 1, name); else if (x === 'ruby3') addRuby(G, p, 3, name);
    else if (x === 'O1' || x === 'R1') give(G, p, x, false, name);
    else if (x === 'flask') { if (!p.flask) { p.flask = true; ev(G, { t: 'refill', seat: p.seat, free: true }); lg(G, nm(G, p) + ' fills the flask (' + name + ').'); } }
    else if (x === 'drop2') drop(G, p, 2, name);
    else if (x === 'die2' || x === 'die4') for (let i = 0; i < +x[3]; i++) rollDie(G, p, name);
    else if (x === 'up2' || x === 'up4') { const to = x[2], opts = ['G', 'B', 'R', 'Y'].filter(c => p.pot.some(q => q.c === c && q.v === 1) && G.supply[c + to] > 0).map(c => ({ from: c + 1, to: c + to })); if (opts.length) ask(G, p, 'p4', { opts, goose: 1 }); }
  }
}
// the Stuck Tune: draw on into the pot, chip by chip; nothing can explode now
function tuneOn(G, p) {
  while (!p.q) {
    if (p.aside && p.aside.length && !(p.tuneN > 0 && p.bag.length)) { ask(G, p, 'asidep'); return; }
    if (!(p.tuneN > 0) || !p.bag.length) { p.tuneN = 0; p.f.tune = 0; p.postq = []; return; }
    p.tuneN--; const c = p.bag.pop(), n = p.side.length; ev(G, { t: 'draw', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v } }); use(G, 'pat_tune'); lg(G, nm(G, p) + ' hums on and draws a ' + nameOf(ck(c)) + '.');
    placeChip(G, p, c, 'tune'); if (p.side.length > n && !p.q) ask(G, p, 'side', { id: c.i });
  }
}
const glassText = x => ({ rat: 'start 1 space further tomorrow (rat stone)', ruby: 'a ruby', ruby3: '3 rubies', O1: 'a Marrow 1', R1: 'a Scarlet Cap 1', flask: 'a full flask', drop2: '2 droplet steps', die2: 'roll the die twice', die4: 'roll the die 4 times', up2: 'a 1 becomes a 2', up4: 'a 1 becomes a 4', vp1: '1 point', vp2: '2 points' })[x];
function glassLine(id, n) { const g = PAT[id].glass[n].split(' ').filter(Boolean), t = g.map(x => x[0] === 'n' ? (id === 'tooth' ? x.slice(1) + ' coins for a chip' : id === 'tune' ? 'draw ' + x.slice(1) + ' more chip' + (x === 'n1' ? '' : 's') + ', no explosion' : id === 'jitters' ? 'tomorrow, ' + x.slice(1) + ' chip' + (x === 'n1' ? '' : 's') + ' laid out first' : x.slice(1) + (x === 'n1' ? ' chip' : ' chips')) : glassText(x)); return t.join(' and ') || 'no prize'; }
function stillMoves(G, p, q, out) {
  const d = q.d;
  switch (q.h) {
    case 'patient': for (const id of G.patients) out.push(L({ t: 'patient', o: id }, PAT[id].name)); break;
    case 'ess': for (let n = d.max; n >= 1; n--) out.push(L({ t: 'ess', n }, 'Glass ' + n + ': ' + glassLine(p.pat, n))); break;
    case 'kite': out.push(L({ t: 'kite', o: '' }, 'Leave it there')); { const c = p.pot[p.pot.length - 1]; out.push(L({ t: 'kite', o: 'double' }, 'Move it ' + c.v * 2 + ' spaces, for 2 essence')); if (p.ess >= 3) out.push(L({ t: 'kite', o: 'back' }, 'Back in the bag, for 3 essence')); } break;
    case 'root': out.push(L({ t: 'root', yes: false }, 'Leave it there'), L({ t: 'root', yes: true }, 'On the ruby space ' + D.COINS[d.to] + ', for 2 essence')); break;
    case 'camel': out.push(L({ t: 'camel', yes: true }, 'Take ' + { vp3: '3 points', Y1: 'a Sunroot 1', die: 'a roll of the bonus die', ruby: 'a ruby' }[d.pay] + ' for 2 essence'), L({ t: 'camel', yes: false }, 'Keep the essence')); break;
    case 't5': out.push(L({ t: 't5', o: '' }, 'Put nothing back')); for (const k of backKeys(G, p, 99)) out.push(L({ t: 't5', o: k }, 'Put the ' + nameOf(k) + ' back')); break;
    case 'nose': out.push(L({ t: 'nose', o: 'flask' }, 'Fill my flask'), L({ t: 'nose', o: 'die' }, 'Roll the bonus die')); break;
    case 'pennyw': { out.push(L({ t: 'pennyw', o: '', k: '' }, 'Keep my pennies')); const ks = ['s', 'b', 'g'].filter(k => p.pen[k]), it = Object.keys(G.supply).filter(k => G.supply[k] > 0 && k[0] !== 'W' && bookOut(G, k[0])); for (const k of ks) for (const o of it) out.push(L({ t: 'pennyw', o, k }, { s: 'Silver', b: 'Bronze', g: 'Gold' }[k] + ' penny for a ' + nameOf(o))); break; }
    case 'givetake': out.push(L({ t: 'givetake', o: 'rubies' }, 'Take 2 rubies')); for (const v of [1, 2, 4]) if (p.rubies >= v) for (const o of anyOf(G, v)) out.push(L({ t: 'givetake', o }, 'Pay ' + v + (v > 1 ? ' rubies' : ' ruby') + ' for a ' + nameOf(o))); break;
    case 'basket': if (G.round > 1) out.push(L({ t: 'basket', o: 'rats' }, 'Start 8 spaces further today')); out.push(L({ t: 'basket', o: 'die' }, 'Roll the bonus die 4 times'), L({ t: 'basket', o: 'drop' }, 'Droplet 3 steps')); break;
    case 'strong': out.push(L({ t: 'strong', o: '' }, 'Keep my droplet')); for (const v of [2, 4]) if (p.droplet >= v / 2) for (const o of chipsOfValue(G, v)) out.push(L({ t: 'strong', o }, 'Droplet back ' + v / 2 + ' for a ' + nameOf(o))); break;
    case 'trade': out.push(L({ t: 'trade', o: '' }, 'Keep my pot as it is')); for (const x of tradeOpts(G, p)) out.push(L({ t: 'trade', i: x.i, o: x.o }, nameOf(x.from) + ' on space ' + x.pos + ' becomes a ' + nameOf(x.o))); break;
    case 'penback': for (const k of spentOf(p)) out.push(L({ t: 'penback', k }, 'Take the ' + PENNY[k] + ' penny back')); break;
    default: return false;
  }
  return true;
}
function stillAnswer(G, p, m, h, d) {
  if (!moves(G, p.seat).some(x => x.o === m.o && x.n === m.n && x.yes === m.yes && x.k === m.k && x.i === m.i)) return 'bad choice';
  p.q = null; const l = p.pot[p.pot.length - 1];
  if (h === 'patient') { p.pat = m.o; for (const k of PAT[m.o].start || []) give(G, p, k, true); lg(G, nm(G, p) + ' treats ' + PAT[m.o].name + '.'); use(G, 'treat_' + m.o); }
  else if (h === 'ess') { p.ess = m.n; payGlass(G, p); }
  else if (h === 'kite') { if (m.o === 'double') { p.ess -= 2; l.pos = Math.min(LASTC, d.from + l.v * 2); ev(G, { t: 'slide', seat: p.seat, chip: l.i, pos: l.pos }); use(G, 'pat_kite2'); } else if (m.o === 'back') { p.ess -= 3; p.pot.pop(); bagInsert(p, l); p.f.canFlask = false; p.f.frOpen = false; ev(G, { t: 'flask', seat: p.seat, chip: { i: l.i, c: l.c, v: l.v }, free: true }); use(G, 'pat_kite3'); } }
  else if (h === 'root') { if (m.yes) { p.ess -= 2; l.pos = d.to; ev(G, { t: 'slide', seat: p.seat, chip: l.i, pos: l.pos }); use(G, 'pat_root'); } }
  else if (h === 'camel') { if (m.yes) { p.ess -= 2; use(G, 'pat_camel'); if (d.pay === 'vp3') addVp(G, p, 3, 'Camel Back'); else if (d.pay === 'ruby') addRuby(G, p, 1, 'Camel Back'); else if (d.pay === 'Y1') give(G, p, 'Y1', true, 'Camel Back'); else rollDie(G, p, 'Camel Back'); } }
  else if (h === 't5') { if (m.o) { chipBack(G, p, m.o); use(G, 't5'); } }
  else if (h === 'nose') { if (m.o === 'die') rollDie(G, p, 'The Best Nose'); else { p.flask = true; ev(G, { t: 'refill', seat: p.seat, free: true }); } }
  else if (h === 'pennyw') { if (m.o) { p.pen[m.k] = 0; ev(G, { t: 'aunt', seat: p.seat, k: m.k, who: 0 }); give(G, p, m.o, true, 'A Penny\'s Worth'); } }
  else if (h === 'givetake') { if (m.o === 'rubies') addRuby(G, p, 2, 'Give and Get'); else { p.rubies -= +m.o.slice(1); give(G, p, m.o, true, 'Give and Get'); } }
  else if (h === 'basket') { if (m.o === 'drop') drop(G, p, 3, 'Full Basket'); else if (m.o === 'die') for (let i = 0; i < 4; i++) rollDie(G, p, 'Full Basket'); else { p.ratTails += 8; p.rat = Math.min(LASTC, Math.max(p.rat, p.droplet) + 8); ev(G, { t: 'rat', seat: p.seat, tails: p.ratTails, pos: p.rat }); lg(G, nm(G, p) + ' takes 8 more rat tails: the rat stone moves on.'); } }
  else if (h === 'strong') { if (m.o) { const n = +m.o.slice(1) / 2; p.droplet -= n; if (p.rat) p.rat -= n; ev(G, { t: 'gain', seat: p.seat, k: 'drop', n: -n }); lg(G, nm(G, p) + ' moves the droplet back ' + n + '.'); give(G, p, m.o, true, 'Strong Drop'); } }
  else if (h === 'trade') { if (m.o) { const i = p.pot.findIndex(c => c.i === m.i), old = p.pot[i], c = take(G, m.o); c.pos = old.pos; p.pot[i] = c; unmark(old); putBack(G, old); ev(G, { t: 'gainChip', seat: p.seat, chip: { i: c.i, c: c.c, v: c.v } }); lg(G, nm(G, p) + ' swaps a ' + nameOf(ck(old)) + ' for a ' + nameOf(m.o) + ' (Better Trade).'); use(G, 'trade'); } }
  else if (h === 'penback') pennyHome(G, p, m.k);
  return null;
}

// ---------- the state machine ----------
const hasQ = G => G.players.some(p => p.q);
// green book 5: yesterday's kept chips go in first; one that asks something makes the next one wait
function placeKept(G) {
  for (const p of G.players) {
    while (p.first && p.first.length && !p.q && p.st === 'draw') { const c = p.first.shift(); lg(G, nm(G, p) + ' starts with the ' + nameOf(ck(c)) + ' of yesterday.'); placeChip(G, p, c, 'first'); }
    if (p.first && (!p.first.length || (p.st !== 'draw' && !p.q))) { for (const c of p.first) bagInsert(p, c); p.first = null; }
  }
}
function adv(G) {
  for (let guard = 0; guard < 200; guard++) {
    if (G.phase === 'over') return;
    flushTubes(G);
    if (G.phase === 'prep') { for (const p of G.players) if (!p.q) { /* nothing */ } if (hasQ(G)) return; if (G.pre) { G.pre = false; startRound(G); continue; } G.phase = 'brew'; ev(G, { t: 'brew' }); lg(G, 'Everyone brews at once: draw, or stop.');
      placeKept(G);
      if (still(G)) for (const p of G.players) openUp(G, p);
      continue; }
    if (G.phase === 'brew') {
      placeKept(G);
      for (const p of G.players) settle(G, p);
      if (!G.players.every(p => p.st === 'done')) return;
      G.phase = 'eval'; G.ev = { step: still(G) ? 'ess' : 'start' }; G.rep = { round: G.round, logFrom: G.logN, logTo: 0 }; ev(G, { t: 'eval' }); continue;
    }
    if (G.phase === 'eval') { if (G.players.some(p => p.q && p.q.h === 'tube')) return; const w = evalStep(G); flushTubes(G); if (w === 'wait' || G.players.some(p => p.q && p.q.h === 'tube')) return; continue; }
  }
  throw new Error('adv loop');
}
function bestTie(G, cand) {
  const key = p => [D.COINS[p.res.space], p.res.space];
  let best = null, w = [];
  for (const p of cand) { const k = key(p); if (!best || k[0] > best[0] || (k[0] === best[0] && k[1] > best[1])) { best = k; w = [p]; } else if (k[0] === best[0] && k[1] === best[1]) w.push(p); }
  return w;
}
function evalStep(G) {
  const E = G.ev, P = G.players, order = []; for (let i = 0; i < G.np; i++) order.push(P[(G.start + i) % G.np]);
  switch (E.step) {
    case 'ess': return essStep(G, E, order);
    case 'start': {
      for (const p of P) {
        p.res = { vp0: p.vp, ru0: p.rubies, pos: lastPos(p), space: spaceOf(p), boom: p.boom, prot: p.prot, die: [], bought: [], mode: 'both', vp: 0, coins: 0, ruby: 0, white: whiteSum(p), chips: p.pot.length, pot: p.pot.map(ck) };
        ev(G, { t: 'scored', seat: p.seat, space: p.res.space, boom: p.boom });
      }
      for (const p of P) if (G.fcard === 'lucky7' && !p.boom && whiteSum(p) === 7) { drop(G, p, 1, 'Lucky Seven'); use(G, 'lucky7hit'); }
      if (G.fcard === 'spilled' && G.round < lastOf(G)) for (const p of P) if (p.boom) { const l = P[left(G, p.seat)]; if (chipsOfValue(G, 2).length) { ask(G, l, 'gift'); lg(G, pn(G, l.seat) + ' may take a 2-chip from ' + nm(G, p) + '\'s spilled brew.'); } }
      E.step = 'gifts'; return 'go';
    }
    case 'gifts': {
      if (hasQ(G)) return 'wait';
      if (aunts(G) && !E.s4) { E.s4 = 1; for (const p of P) if (p.boom && !p.res.saved && may(G, p, 's', 4)) ask(G, p, 's4'); if (hasQ(G)) return 'wait'; }
      E.step = 'die'; return 'go'; }
    case 'die': {
      const cand = P.filter(p => !p.boom || p.res.saved);
      if (cand.length) { const w = bestTie(G, cand); for (const p of w) { p.res.rolled = true; rollDie(G, p, 'furthest'); } use(G, 'dieRound'); }
      E.step = 'acts'; E.i = 0; for (const p of P) { p.acts = buildActs(G, p); p.res.space = spaceOf(p); p.res.pos = lastPos(p); } return 'go';   // the scoring space is fixed now: only the green set 3 slide may move it
    }
    case 'acts': {
      for (; E.i < order.length; E.i++) {
        const p = order[E.i];
        if (!runActs(G, p)) return 'wait';
      }
      E.step = 'ruby'; return 'go';
    }
    case 'ruby': {
      if (hasQ(G)) return 'wait';
      if (aunts(G) && !E.g3) { E.g3 = 1; for (const p of order) if (may(G, p, 'g', 3) && D.RUBY[p.res.space] && D.VP[p.res.space] > 1) ask(G, p, 'gold', { k: 3, n: D.VP[p.res.space] }); if (hasQ(G)) return 'wait'; }
      for (const p of P) {
        if (D.RUBY[p.res.space] && !p.res.garnet) { addRuby(G, p, 1, 'ruby space'); p.res.ruby++; use(G, 'rubySpace'); if (G.fcard === 'spark') { addRuby(G, p, 1, 'Red Spark'); p.res.ruby++; } }
      }
      E.step = 'de'; for (const p of P) { const s = p.res.space; p.res.coins = D.COINS[s]; p.res.vp = D.VP[s]; p.res.spoon = s === SPOON; if (s === SPOON) use(G, 'spoon'); }
      for (const p of P) {
        if (p.boom && !p.prot && !p.res.saved) {
          if (G.round === lastOf(G)) { p.res.mode = Math.floor(p.res.coins / D.endCoinsPerVp) > p.res.vp ? 'buy' : 'vp'; }
          else if (p.res.coins > 0 || p.res.vp > 0) { ask(G, p, 'de', { vp: p.res.vp, coins: p.res.coins }); }
          else p.res.mode = 'vp';
        }
      }
      return 'go';
    }
    case 'de': {
      if (hasQ(G)) return 'wait';
      if (aunts(G)) for (const k of [1, 2]) if (!E['g' + k + 'x']) { E['g' + k + 'x'] = 1; for (const p of order) { const n = may(G, p, 'g', k) ? goldPts(G, p, k) : 0; if (n) ask(G, p, 'gold', { k, n }); } if (hasQ(G)) return 'wait'; }
      if (aunts(G) && G.round === lastOf(G)) for (const b of [2, 4]) if (!E['b9' + b]) { E['b9' + b] = 1; for (const p of order) askCoins(G, p, b); if (hasQ(G)) return 'wait'; }
      for (const p of order) {
        const r = p.res;
        if (G.fcard === 'glint' && D.RUBY[r.space]) addVp(G, p, 2, 'Ruby Glint');
        if (r.mode === 'both' || r.mode === 'vp') { addVp(G, p, r.vp, 'the scoring space'); const b = Math.floor(bowlSum(p) / 2); if (b) addVp(G, p, b, 'overflow bowl'); }
        if (G.round === lastOf(G) && (r.mode === 'both' || r.mode === 'buy')) { const n = Math.floor(r.coins / D.endCoinsPerVp); if (n) addVp(G, p, n, r.coins + ' coins (5 coins = 1 point)'); }
        r.gotVp = p.vp;
      }
      E.step = 'shop'; E.i = 0; return 'go';
    }
    case 'shop': {
      if (G.round === lastOf(G)) { E.step = 'ruby2'; return 'go'; }
      for (; E.i < order.length; E.i++) {
        const p = order[E.i];
        if (p.q) { G.shopSeat = p.seat; return 'wait'; }
        for (const b of tiles(G, p, 'b')) { if (b === 3 || p.res['bz' + b]) continue; p.res['bz' + b] = 1; if (b === 1) { const o = polishOpts(G, p); if (o.length > 1) ask(G, p, 'polish', { opts: o }); } else askCoins(G, p, b); if (p.q) { G.shopSeat = p.seat; return 'wait'; } }
        const base = p.res.mode === 'vp' ? p.res.glitter | 0 : p.res.coins, shopping = p.res.mode !== 'vp' || base > 0;
        const coins = base + (G.fcard === 'ratcoin' && shopping ? D.ratTails(p.vp, leaderVp(G)) : 0);
        if (E.asked !== p.seat && coins > 0 && (buyList(G, p, coins).length || rackBuys(G, p, coins))) { E.asked = p.seat; ask(G, p, 'shop', { coins }); G.shopSeat = p.seat; return 'wait'; }
        if (may(G, p, 'b', 3) && !p.res.b3 && (p.res.shop || []).some(k => G.supply[k] > 0)) { p.res.b3 = 1; ask(G, p, 'again', { opts: p.res.shop.filter(k => G.supply[k] > 0) }); G.shopSeat = p.seat; return 'wait'; }
      }
      G.shopSeat = -1; E.step = 'ruby2'; return 'go';
    }
    case 'ruby2': {
      if (G.round === lastOf(G)) { E.step = 'clean'; return 'go'; }
      if (G.fcard === 'spring') { for (const p of P) if (!p.flask) { p.flask = true; ev(G, { t: 'refill', seat: p.seat, free: true }); } lg(G, 'Spring Water: every flask is refilled.'); }
      if (hasQ(G) && !E.rubyAsked) return 'wait';
      if (aunts(G) && !E.g4) { E.g4 = 1; for (const p of P) if (may(G, p, 'g', 4) && p.rubies >= 1) ask(G, p, 'gold', { k: 4, n: 0 }); if (hasQ(G)) return 'wait'; }
      if (!E.rubyAsked) { E.rubyAsked = true; for (const p of P) if (p.rubies >= rubyCost(p)) ask(G, p, 'ruby'); }
      if (hasQ(G)) return 'wait';
      E.step = 'clean'; return 'go';
    }
    case 'clean': {
      if (G.fcard === 'pennyback' && aunts(G) && !E.pb) { E.pb = 1; for (const p of order) { const s = spentOf(p); if (s.length === 1) pennyHome(G, p, s[0]); else if (s.length) ask(G, p, 'penback'); } }
      if (hasQ(G)) return 'wait';
      cleanup(G); return 'go'; }
  }
  return 'go';
}
// the chip powers of phase B: black, green, purple, in that order
function buildActs(G, p) {
  const a = [];
  if (pcount(p.pot, 'K') || effOf(G, 'K') === 'k5') a.push(effOf(G, 'K'));
  if (pcount(p.pot, 'G')) a.push(effOf(G, 'G'));
  if (pcount(p.pot, 'P')) a.push(effOf(G, 'P'));
  return a;
}
function lastTwo(p) { return p.pot.filter(c => !c.o).slice(-2); }
const lastGreens = p => lastTwo(p).filter(c => cOf(c) === 'G');
// returns true when the seat has no more actions to do (false = waiting for an answer)
function runActs(G, p) {
  if (p.q) return false;
  while (p.acts.length) {
    if (p.tq) return false;   // a tube step is placed before the next power
    const a = p.acts[0];
    if (a === 'black') { p.acts.shift(); blackAct(G, p); continue; }
    if (a === 'g1') { p.acts.shift(); const n = lastGreens(p).length; if (n) { addRuby(G, p, n, 'Ruby moss'); p.res.ruby += n; } continue; }
    if (a === 'g2') {
      const gs = lastGreens(p); p.gq = p.gq || gs.map(vOf);
      while (p.gq.length) {
        const v = p.gq.shift(); const opts = v === 1 ? ['O1'] : v === 2 ? ['B1', 'R1'] : ['Y1', 'P1'];
        const ok = opts.filter(k => G.supply[k] > 0 && bookOut(G, k[0]));
        if (ok.length === 1) { give(G, p, ok[0], false); lg(G, nm(G, p) + ' gets a ' + nameOf(ok[0]) + ' from the Mossback.'); }
        else if (ok.length > 1) { ask(G, p, 'g2', { opts: ok }); return false; }
      }
      p.gq = null; p.acts.shift(); continue;
    }
    if (a === 'g3') {
      p.acts.shift(); if (whiteSum(p) === 7) {
        const s = p.pot.filter(c => cOf(c) === 'G' && !c.o).reduce((x, c) => x + vOf(c), 0), l = p.pot[p.pot.length - 1], np2 = Math.min(LASTC, l.pos + s);
        if (np2 !== l.pos) { ask(G, p, 'g3', { s, to: np2 }); return false; }   // the rulebook allows passing up any action: sliding is always optional
        slideLast(G, p, s);
      }
      continue;
    }
    if (a === 'g4') { p.acts.shift(); const n = lastGreens(p).length, mx = Math.min(n, p.rubies); if (mx > 0) { ask(G, p, 'g4', { max: mx }); return false; } continue; }
    if (a === 'p1') { p.acts.shift(); const n = pcount(p.pot, 'P'); if (n >= 2) { ask(G, p, 'p1', { n: Math.min(3, n) }); return false; } if (n === 1) p1reward(G, p, 1); continue; }
    if (a === 'p2') {
      p.acts.shift(); const n = pcount(p.pot, 'P'), sets = [[]];
      const subs = [[1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]];
      for (const s of subs) if (s.reduce((x, y) => x + y, 0) <= n && s.every(k => rewardOk(G, k))) sets.push(s);
      if (sets.length > 1) { ask(G, p, 'p2', { sets }); return false; } continue;
    }
    if (a === 'p3') { p.acts.shift(); let t = 0; for (const c of p.pot) if (cOf(c) === 'P' && !c.o) { const n = D.COINS[c.pos]; t += n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0; } if (t) addVp(G, p, t, 'Deep sigh'); continue; }
    if (a === 'p4') {
      p.acts.shift(); const n = pcount(p.pot, 'P'); const opts = [];
      const levels = [];
      if (n >= 1) levels.push([1, 2]); if (n >= 2) levels.push([2, 4]); if (n >= 3) levels.push([1, 4]);
      for (const [fv, tv] of levels) for (const c of ['G', 'B', 'R', 'Y']) { if (D.COLORS[c].vals.indexOf(fv) >= 0 && p.pot.some(x => x.c === c && x.v === fv && !x.sw && !x.keep) && G.supply[c + tv] > 0 && !opts.some(o => o.from === c + fv && o.to === c + tv)) opts.push({ from: c + fv, to: c + tv }); }
      if (opts.length) { ask(G, p, 'p4', { opts }); return false; } continue;
    }
    if (auntAct(G, p, a)) { if (p.q) return false; continue; }
    p.acts.shift();
  }
  return true;
}
function slideLast(G, p, s) {
  const l = p.pot[p.pot.length - 1]; l.pos = Math.min(LASTC, l.pos + s); p.res.pos = l.pos; p.res.space = Math.min(l.pos + 1, SPOON);
  ev(G, { t: 'slide', seat: p.seat, chip: l.i, pos: l.pos }); lg(G, nm(G, p) + ' slides the last chip ' + s + ' space' + (s > 1 ? 's' : '') + ' (Lucky-seven moss).'); use(G, 'g3hit');
}
function rewardOk(G, k) { const need = k === 1 ? ['K1'] : k === 2 ? ['G1', 'B2'] : ['Y4']; return need.every(x => G.supply[x] > 0) || true; }
function blackAct(G, p) {
  const mine = pcount(p.pot, 'K'); if (!mine) return;
  let drop1 = false, ruby = false;
  if (G.np === 2) { const o = pcount(G.players[1 - p.seat].pot, 'K'); if (mine === o) drop1 = true; else if (mine > o) { drop1 = true; ruby = true; } }
  else { const l = pcount(G.players[left(G, p.seat)].pot, 'K'), r = pcount(G.players[right(G, p.seat)].pot, 'K'); if (mine > l || mine > r) drop1 = true; if (mine > l && mine > r) ruby = true; }
  if (drop1) { drop(G, p, 1, 'Cinder Moths'); use(G, 'black_drop'); } if (ruby) { addRuby(G, p, 1, 'Cinder Moths'); use(G, 'black_ruby'); }
}
function cleanup(G) {
  const P = G.players; if (G.rep) G.rep.logTo = G.logN;
  for (const p of P) {
    if (G.round === lastOf(G)) p.last9 = p.res.pos;
    G.hist.push({ round: G.round, seat: p.seat, gain: p.vp - p.res.vp0, rgain: p.rubies - p.res.ru0, space: p.res.space, coins: p.res.coins, vp: p.res.vp, boom: p.boom, prot: p.prot, mode: p.res.mode, bought: p.res.bought, die: p.res.die, chips: p.res.chips, pot: p.res.pot, white: p.res.white, after: p.vp, fortune: G.fcard });
    const kept = p.pot.filter(c => c.keep); for (const c of p.pot) { unmark(c); delete c.keep; }
    if (kept.length) { p.first = kept; p.pot = p.pot.filter(c => kept.indexOf(c) < 0); }
    if (p.pen) { p.bag = p.bag.concat(p.aside, p.six); p.aside = []; p.six = []; }
    p.pot = p.pot.filter(function (c) { if (c.sw) { delete c.sw; putBack(G, c); return false; } return true; });   // an upgraded chip goes back to the supply now
    p.bag = p.bag.concat(p.pot, p.hold, p.newChips); p.pot = []; p.hold = []; p.newChips = []; p.rat = 0; p.q = null; delete p.guest; delete p.gk;
  }
  delete G.guest;
  if (G.round >= lastOf(G)) { finish(G); return; }
  G.round++; G.start = (G.start + 1) % G.np;
  if (G.round === D.extraWhiteRound) { for (const p of P) { const c = take(G, 'W1'); if (c) p.bag.push(c); } lg(G, 'Day 6: everyone adds a white 1 to their bag.'); ev(G, { t: 'extraWhite' }); }
  if (G.round === 2) { lg(G, 'The Sunroot stall opens (yellow chips can be bought).'); ev(G, { t: 'bookOut', c: 'Y' }); }
  if (G.round === 3) { lg(G, 'The Dusk Sigh stall opens (purple chips can be bought).'); ev(G, { t: 'bookOut', c: 'P' }); }
  startRound(G);
}
function finish(G) {
  if (G.opts.rack && !G.opts.rackShop) for (const p of G.players) { const t = p.bag.concat(p.side).reduce((a, c) => a + c.v, 0), q = D.RACK[p.tube]; p.rackVp = Math.floor(t / q); addVp(G, p, p.rackVp, 'the rack: ' + t + ' divided by ' + q); }
  for (const p of G.players) { const n = Math.floor(p.rubies / D.endRubiesPerVp); if (n) { addVp(G, p, n, p.rubies + ' rubies at 2 to 1'); p.rubies -= n * D.endRubiesPerVp; p.endVp = n; } }
  if (aunts(G)) for (const p of G.players) { const n = p.pen.s + p.pen.b + p.pen.g; if (n) { addVp(G, p, n * D.X2.penny, n + ' unspent ' + (n > 1 ? 'pennies' : 'penny')); p.penVp = n * D.X2.penny; } }
  G.phase = 'over'; G.over = true; G.ev = null;
  const best = Math.max.apply(null, G.players.map(p => p.vp));
  let w = G.players.filter(p => p.vp === best).map(p => p.seat), tie = false;
  if (w.length > 1) { const lp = Math.max.apply(null, w.map(s => G.players[s].last9)); const w2 = w.filter(s => G.players[s].last9 === lp); if (w2.length < w.length) { w = w2; tie = true; use(G, 'tieBreak'); } }
  G.winners = w; G.winner = w.length === 1 ? w[0] : -1;
  const nms = w.map(s => pn(G, s));
  G.winText = w.length === 1 ? nms[0] + ' wins the fair with ' + best + ' points' + (tie ? ' (furthest on the last day)' : '') + '.' : nms.join(' and ') + ' share the win with ' + best + ' points.';
  if (w.length > 1) use(G, 'sharedWin');
  ev(G, { t: 'gameEnd', winners: w, totals: G.players.map(p => p.vp), text: G.winText }); lg(G, G.winText);
}

// ---------- reports ----------
function pending(G) {
  if (!G || G.phase === 'over') return [];
  if (G.phase === 'brew') return G.players.filter(p => p.st !== 'done' && !p.lock).map(p => p.seat);
  return G.players.filter(p => p.q).map(p => p.seat);
}
function sideToAct(G) { const p = pending(G); return p.length ? p[0] : -1; }
function risk(G, seat) {
  const p = G.players[seat]; const bag = p.bag.filter(c => c && c.c), n = bag.length;
  const ws = whiteSum(p), lim = limitOf(G, p);
  let boom = 0, whites = 0; const wc = {};
  for (const c of bag) if (c.c === 'W') { whites++; wc['W' + c.v] = (wc['W' + c.v] || 0) + 1; if (ws + c.v > lim) boom++; }
  return { n, whites, ws, limit: lim, room: lim - ws, boom, pBoom: n ? boom / n : 0, wc, flask: p.flask && p.f.canFlask && !p.boom };
}
function score(G) {
  return { vp: G.players.map(p => p.vp), rubies: G.players.map(p => p.rubies), rounds: G.hist.slice(), over: G.phase === 'over', winners: G.winners, winner: G.winner };
}
function checkInvariants(G) {
  const e = [], cnt = {}, ids = new Set();
  const add = (c, where) => { if (!c || !c.c) { e.push('bad chip in ' + where); return; } cnt[ck(c)] = (cnt[ck(c)] || 0) + 1; if (ids.has(c.i)) e.push('duplicate chip id ' + c.i + ' in ' + where); ids.add(c.i); };
  for (const p of G.players) {
    p.bag.forEach(c => add(c, 'bag')); p.pot.forEach(c => add(c, 'pot')); p.hold.forEach(c => add(c, 'hold')); p.side.forEach(c => add(c, 'side')); p.newChips.forEach(c => add(c, 'new'));
    if (p.open) p.open.forEach(c => add(c, 'open'));
    if (p.pen) { p.aside.forEach(c => add(c, 'aside')); p.six.forEach(c => add(c, 'six')); (p.first || []).forEach(c => add(c, 'first')); }
    if (p.vp < 0 || !Number.isInteger(p.vp)) e.push('vp ' + p.vp); if (p.rubies < 0 || !Number.isInteger(p.rubies)) e.push('rubies ' + p.rubies);
    if (p.droplet < 0 || p.droplet > LASTC) e.push('droplet ' + p.droplet); if (p.tube < 0 || p.tube >= D.TUBES.length || (p.tube && !G.opts.tubes && !G.opts.rack)) e.push('tube ' + p.tube);
    let prev = 0; for (const c of p.pot) { if (c.pos < 1 || c.pos > LASTC) e.push('pos ' + c.pos); if (c.pos < prev) e.push('pot not increasing'); prev = c.pos; }
    if (G.phase === 'brew' && p.st === 'draw' && whiteSum(p) > limitOf(G, p) && !p.boom) e.push('seat ' + p.seat + ' over the limit but not exploded');
    if (p.st === 'done' && p.q && G.phase === 'brew') e.push('done with a question');
  }
  const box = supplyOf(G);
  for (const k of Object.keys(box)) { const tot = (G.supply[k] || 0) + (cnt[k] || 0); if (tot !== box[k]) e.push('chip ' + k + ': supply ' + G.supply[k] + ' + play ' + (cnt[k] || 0) + ' != ' + box[k]); if (G.supply[k] < 0) e.push('negative supply ' + k); }
  const pool = cardsOf(G).length;
  if (G.fdeck.length + G.fdisc.length !== pool) e.push('fortune deck ' + (G.fdeck.length + G.fdisc.length));
  return e;
}
// hidden info removed for one seat (seat -1 = a watcher): other bags/holds, the fortune deck, seeds. Own bag keeps its contents but sorted.
function stripView(G, seat) {
  const v = clone(G); v.seed = 0; v.rng = 0; v.fdeckN = v.fdeck.length; v.fdeck = [];
  for (const p of v.players) {
    p.rng = 0; delete p.h9;
    if (p.seat === seat) { p.bag.sort((a, b) => a.c < b.c ? -1 : a.c > b.c ? 1 : a.v - b.v || a.i - b.i); }
    else { p.bagN = p.bag.length; p.bag = new Array(p.bag.length).fill(0); p.holdN = p.hold.length; p.hold = new Array(p.hold.length).fill(0); if (p.six) { p.sixN = p.six.length; p.six = new Array(p.six.length).fill(0); } }
  }
  return v;
}
function render_game_to_text(G) {
  const o = { game: 'Cauldron Fair', phase: G.phase, round: G.round, start: G.start, fortune: G.fcard, sets: G.sets, players: G.players.map(p => ({ seat: p.seat, name: p.name, vp: p.vp, rubies: p.rubies, droplet: p.droplet, tube: p.tube, rat: p.rat, flask: p.flask, st: p.st, boom: p.boom, bag: p.bag.length, pot: p.pot.map(c => ck(c) + '@' + c.pos), side: p.side.map(ck), q: p.q ? p.q.h : null })), over: G.over, winText: G.winText };
  return JSON.stringify(o);
}

CF.tubeText = tubeText; CF.lastOf = lastOf; CF.newGame = newGame; CF.moves = moves; CF.apply = apply; CF.pending = pending; CF.sideToAct = sideToAct; CF.stripView = stripView; CF.score = score;
CF.checkInvariants = checkInvariants; CF.render_game_to_text = render_game_to_text; CF.risk = risk;
CF.whiteSum = whiteSum; CF.limitOf = limitOf; CF.spaceOf = spaceOf; CF.lastPos = lastPos; CF.startPos = startPos; CF.price = price; CF.bookOut = bookOut; CF.effOf = effOf; CF.nameOf = nameOf; CF.buyOptions = buyOptions; CF.buyList = buyList; CF.upgrades = upgrades; CF.moveOf = moveOf; CF.chipsOfValue = chipsOfValue;
CF.cardsOf = cardsOf; CF.rackOf = rackOf; CF.may = may; CF.rackBuys = rackBuys; CF.essenceOf = essenceOf; CF.glassLine = glassLine; CF.PAT = PAT; CF.backKeys = backKeys;
CF.bookOf = bookOf; CF.valsOf = valsOf; CF.shopColors = shopColors; CF.supplyOf = supplyOf; CF.cOf = cOf; CF.vOf = vOf; CF.pcount = pcount; CF.goldPts = goldPts; CF.copyOf = copyOf; CF.rubyCost = rubyCost; CF.bowlSum = bowlSum;
CF._ = { anyChip, rnd, prnd, shuffleG, shuffleP, take, give, bagInsert, ev, lg, adv, startRound, placeChip, mkChip, ck, enterPost, evalStep, cleanup, rollDie, settle, putBack };
if (typeof module === 'object' && module.exports) module.exports = CF;
})(typeof globalThis !== 'undefined' ? globalThis : this);

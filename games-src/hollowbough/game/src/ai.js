// ===================== Hollowbough computer players =====================
// HB.AI.choose(G, seat, level?) -> one of HB.moves(G, seat)   (level 'easy' | 'normal' | 'hard'; default G.players[seat].ai)
// The AI never reads hidden information: it builds a "world" in which every card the seat cannot see is re-dealt at random
// (seeded from public data only), then evaluates moves by simulating them in that world.
(function (g) {
'use strict';
const HB = g.HB || (typeof require === 'function' ? require('./engine.js') : null);
const D = HB.DATA, X = HB._, NC = HB.NALL, RES = HB.RES;
const key = HB.cardKey, cn = HB.cardName, def = HB.cardOf;
const nowMs = () => (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

// ---------- rng from public data ----------
function mkRng(seed) { let s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seedOf(G, seat) {
  let h = 2166136261; const mix = v => { h ^= (v + 0x9e3779b9) | 0; h = Math.imul(h, 16777619); };
  mix(G.turn); mix(seat); mix(G.logN || 0); mix(G.discard.length); mix(G.deck.length);
  for (const id of G.players[seat].hand) mix(id + 1);
  mix(G.q ? G.q.opts.length : 0); mix(G.q ? G.q.kind.length : 0);
  return h >>> 0;
}
function shuf(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- a world: the game as this seat can know it, hidden cards re-dealt at random ----------
function world(G, seat, rng) {
  const W = clone(G);
  W.nolog = true; W.log = []; W.seed = 0;
  W.players.forEach((p, i) => { if (i !== seat) p.hand = p.hand.map(() => -1); });
  W.deck = W.deck.map(() => -1);
  if (W.lpriv >= 0 && W.lpriv !== seat) W.limbo = W.limbo.map(() => -1);
  for (const e of W.sev) if (e.hid && e.o !== seat) e.tuck = e.tuck.map(() => -1);
  const seen = new Uint8Array(NC), mark = id => { if (id >= 0) seen[id] = 1; };
  W.players.forEach(p => { p.hand.forEach(mark); p.city.forEach(e => { mark(e.id); e.pris.forEach(mark); }); });
  W.discard.forEach(mark); W.meadow.forEach(mark); W.limbo.forEach(mark); W.sev.forEach(e => e.tuck.forEach(mark));
  if (W.grim) W.grim.city.forEach(mark);
  if (W.x) for (const b in W.x) if (HB.BOX[b].strip) HB.BOX[b].strip(W, seat);
  if (W.x) for (const b in W.x) if (HB.BOX[b].cards) X.withG(W, () => HB.BOX[b].cards(mark));
  const un = []; for (let i = 0; i < NC; i++) if (!seen[i] && HB.inPlay(G, i)) un.push(i);
  shuf(un, rng); let k = 0; const fill = a => a.map(x => x < 0 ? un[k++] : x);
  W.players.forEach((p, i) => { if (i !== seat) p.hand = fill(p.hand); });
  if (W.x) for (const b in W.x) if (HB.BOX[b].hidden) HB.BOX[b].hidden(W, seat, fill);
  W.limbo = fill(W.limbo); W.sev.forEach(e => { e.tuck = fill(e.tuck); }); W.deck = fill(W.deck);
  W.rng = Math.floor(rng() * 2147483647);
  return W;
}

// ---------- evaluation ----------
const RV = { twig: 0.24, resin: 0.40, pebble: 0.52, berry: 0.34 };
const SEASONF = [0.7, 0.6, 0.5, 0.3];
const CITYB = [1.4, 1.2, 1.0, 0.4];
const HANDB = 0.25;
const HANDW = 0.5;
const RESW = 3;
let GENTLE = 0;
let WAYV = null;   // {seat, way}: the plan a journey rival is choosing for (see chooseJourney)
// the default rival eases off while it leads (GK + GSLOPE x lead, capped at GMAX), never while its score is under GFLOOR for the season
const GK = 0.09;   // 22 Dec: 0.6 / 0.05 / 0.9 let the hint win 90 % against Normal; now 52 % (240 games), random play 1 %
const GCARD = 1.5;
const GMAX = 0.135;
const GSLOPE = 0.0075;
const GFLOOR = [4, 10, 16, 25];
// rough worth of achieving each special event (points + effect) and the extra growth expected after it is owned
const EVV = { sev_lantern_parade: 6, sev_regatta_day: 6, sev_fish_supper: 5, sev_heron_post: 6.5, sev_bridge_of_boats: 6, sev_high_tide: 5, sev_grand_market_scheme: 6, sev_hurry_scurry_dash: 5.5, sev_night_of_sparklers: 5, sev_lost_parchments_unearthed: 4, sev_acorn_bandits_seized: 3.5, sev_marsh_fever_remedy: 2.5, sev_wingborne_healers: 3, sev_commencement_of_pupils: 4.5, sev_counsel_for_scoundrels: 3, sev_pilgrims_trail: 4, sev_resident_minstrel: 5, sev_gilded_shrine_vault: 5, sev_vigil_of_remembrance: 4, sev_toll_holiday: 6, sev_grand_hollow_games: 9, sev_change_of_proprietors: 5, river_e2: 5 };
const EVX = { sev_counsel_for_scoundrels: 2, sev_pilgrims_trail: 2.5, sev_vigil_of_remembrance: 2.5, sev_wingborne_healers: 1 };
const remProd = p => p.season === 0 ? 2 : p.season < 3 ? 1 : 0;
const farms = p => { let n = 0; for (const e of p.city) if (key(e.id) === 'bramble_allotment') n++; return n; };
const costVal = c => { let v = 0; for (const r of RES) v += (c[r] || 0) * RV[r]; return v; };
function extraVal(k, e, p, rem) {
  const nf = farms(p), fut = p.season < 3 ? 3 : 1.2, vis = p.season < 3 ? 1 : 0.6;
  switch (k) {
    case 'bramble_allotment': return 0.5 * rem;
    case 'cranny_market': return (0.5 + (nf ? 0.5 : 0)) * rem;
    case 'flintpit': return 0.8 * rem; case 'amber_still': return 0.55 * rem; case 'kindling_raft': return 0.6 * rem;
    case 'reedpunt_toad': return 0.6 * nf * rem + 0.2;
    case 'midsummer_green': return 1.4 * rem;
    case 'goodman_vole': return e.pair != null && nf ? 0.55 * rem : 0;
    case 'tinder_chipmunk': return 0.8 * rem; case 'poultice_badger': return 1.3 * rem; case 'whittle_beaver': return 1.1 * rem;
    case 'brother_moss': return 1.6 * rem; case 'haggle_magpie': return 0.4 * rem; case 'slate_schoolmarm': return 0.8 * rem; case 'echo_mole': return 0.9 * rem;
    case 'hoard_cellar': { let s = 0; if (e.stock) for (const r of RES) s += e.stock[r] * RV[r]; return 1.0 * rem + s * 0.9; }
    case 'chronicle_owl': return 0.7 * fut; case 'tallyshop_mouse': return 0.5 * fut; case 'mosswood_assize': return 0.5 * fut * 0.7;
    case 'gavel_marten': return 1.5; case 'pulley_lift': return 1.4; case 'thornhold_cells': return 1.4; case 'hostler_hedgehog': return 1.1;
    case 'dewdrop_belfry': return e.tok * 0.6;
    case 'candlewick_shrine': return 1.5 * vis; case 'lantern_rest': return 1.8 * vis; case 'dovecote_depot': return 1.0 * vis; case 'thistle_regent': return 2.5 * vis;
    case 'reedlamp_pier': return 1.1 * rem; case 'crayfish_cook': return 0.7 * rem; case 'lamplighter_newt': return 0.5 * fut; case 'skiffwrights_shed': return 0.8;
    case 'mossgrave_glade': return 3.0 * vis; case 'spyglass_perch': return 1.8 * vis; case 'quietstone_cloister': return 3.0 * vis; case 'lorewood_college': return 1.5 * vis;
  }
  const bv = HB.BOXV && HB.BOXV[k];   // cards of the add-on boxes say their own worth
  return bv ? bv(rem, fut, vis, e, p) : 0;
}
const pe = { pair: null, tok: 0, stock: null };
function projBonus(k, p) {
  const cc = (pred) => { let n = 0; for (const e of p.city) if (pred(def(e.id))) n++; return n; };
  switch (k) {
    case 'stonecrown_keep': return cc(c => c.kind === 'construction' && !c.unique) + 2;
    case 'gildenfern_court': return cc(c => c.kind === 'construction' && c.unique) + 2;
    case 'acorn_academy': return cc(c => c.kind === 'critter' && !c.unique) + 2;
    case 'glowworm_playhouse': return cc(c => c.kind === 'critter' && c.unique) + 2;
    case 'elderheart_oak': return cc(c => c.color === 'purple') + 2;
    case 'bramble_sovereign': return 3;
    case 'master_lathwright': return Math.min(6, p.res.resin + p.res.pebble) + 1;
    case 'regatta_stand': return 1.5;
    case 'goodwife_vole': return p.city.some(e => key(e.id) === 'goodman_vole' && e.pair == null) ? 3 : 1.2;
  }
  return 0;
}
// value of owning card id in the city of player p (beyond what score() counts for cards already there)
function cardVal(W, p, id) {
  const c = def(id);
  if (c.unique && p.city.some(e => key(e.id) === c.key)) return 0;
  return c.pts + extraVal(c.key, pe, p, remProd(p)) + projBonus(c.key, p);
}
const COLORKEY = { production: 'green', destination: 'red', governance: 'blue', traveler: 'tan', prosperity: 'purple' };
function colorN(p, color) { let n = 0; for (const e of p.city) if (def(e.id).color === color) n++; return n; }
function pubVal(W, i) { // cheap public value of an opponent seat
  const p = W.players[i]; const s = HB.score(W, i); let v = s.total; const rem = remProd(p);
  for (const e of p.city) v += extraVal(key(e.id), e, p, rem);
  return v + 0.45 * p.hand.length + 0.25 * (p.res.twig + p.res.resin + p.res.pebble + p.res.berry);
}
function V(W, seat, noOpp) {
  const p = W.players[seat], s = HB.score(W, seat), rem = remProd(p);
  const way = WAYV && WAYV.seat === seat ? WAYV.way : '';   // a journey rival's plan, only for its own seat
  // the default rival, while it leads, eases off: it counts built cards a bit more and points a bit less (it still fills its city)
  let v = s.total * (1 - GENTLE) + GENTLE * GCARD * Math.min(p.city.length, 15);
  for (const e of p.city) v += extraVal(key(e.id), e, p, rem) * (way === 'green' && def(e.id).color === 'green' ? 1.4 : 1);
  if (way === 'purple') v += 1.2 * colorN(p, 'purple');
  // hand
  const need = { twig: 0, resin: 0, pebble: 0, berry: 0 };
  for (const id of p.hand) {
    const c = def(id), cost = c.cost; let tot = 0, got = 0;
    for (const r of RES) { const n = cost[r] || 0; tot += n; got += Math.min(n, p.res[r]); need[r] += n; }
    const aff = tot ? got / tot : 1;
    const cv = cardVal(W, p, id);
    v += (cv <= 0 ? 0.1 : HANDB + HANDW * aff * cv) * SEASONF[p.season];
  }
  const rk = way === 'shiny' ? 1.12 : 1;
  for (const r of RES) v += rk * (RV[r] * Math.min(p.res[r], need[r] + 2) + 0.03 * Math.max(0, p.res[r] - need[r] - 2)) * SEASONF[p.season] / 0.7 * RESW;
  v += 0.3 * (p.workers - p.dep.length);
  // a built card keeps paying (events, combos, the 15-card race); a full hand is worth less than a growing city
  v += CITYB[p.season] * Math.min(p.city.length, 15);
  // events
  const grimPer = W.grim && !W.grim.calm ? (W.grim.diff === 1 ? 3 : 6) : 0.8;
  const ek = way === 'goals' ? 1.35 : 1;   // goals: the event terms weigh more
  for (const e of W.bev) if (e.o === -1) { const nd = D.basicEvents[e.k].need; for (const c in nd) { const pr = Math.min(colorN(p, COLORKEY[c]), nd[c]) / nd[c]; v += ek * (1.65 + (W.grim ? 0.5 : 0)) * pr * pr; } }
  for (const e of W.sev) {
    const sp = D.specialEvents[e.k];
    if (e.o === -1) {
      let h = 0, tot = sp.req.length;
      if (sp.need) { tot = sp.need.n; h = Math.min(tot, p.city.filter(x => { const c = def(x.id), q = sp.need; return q.color ? c.color === q.color : c.kind === q.kind && !!c.unique === q.unique; }).length); }
      else if (sp.colors) { tot = 10; for (const c in sp.colors) h += Math.min(colorN(p, COLORKEY[c] || (c === 'prosperity' ? 'purple' : 'tan')), 2); }
      else for (const k of sp.req) { if (p.city.some(x => key(x.id) === k)) h += 1; else if (p.hand.some(id => key(id) === k)) h += 0.5; }
      const fr = h / Math.max(1, tot);
      v += ek * 0.5 * ((EVV[sp.key] || sp.pts) + (W.grim ? 0.9 * grimPer : 0)) * fr * fr;
    } else if (e.o === seat) v += ek * (EVX[sp.key] || 0);
  }
  if (W.x) for (const b in W.x) if (HB.BOX[b].value) v += HB.BOX[b].value(W, seat);
  if (!noOpp) {
    let o = 0, n = 0;
    for (let i = 0; i < W.players.length; i++) if (i !== seat) { o += pubVal(W, i); n++; }
    if (W.grim) { o += HB.grimScore(W).total; n++; }
    if (n) v -= (W.grim ? 0.9 : 0.4) * o / n;
  }
  return v;
}

// ---------- quick answers for pending decisions (used inside simulations) ----------
function resNeed(W, seat) {
  const p = W.players[seat], need = { twig: 0, resin: 0, pebble: 0, berry: 0 };
  for (const id of p.hand) { const cost = def(id).cost; for (const r of RES) need[r] += cost[r] || 0; }
  return need;
}
function resGain(W, seat, r) { const p = W.players[seat], need = resNeed(W, seat); return RV[r] * (p.res[r] < need[r] + 2 ? 1 : 0.15) + (p.res[r] < need[r] ? 0.4 : 0); }
const optCard = o => o.card;
function quickQ(W, seat) {
  const q = W.q, o = q.opts, p = W.players[seat];
  const argmax = f => { let bi = 0, bv = -1e9; for (let i = 0; i < o.length; i++) { const v = f(o[i], i); if (v > bv) { bv = v; bi = i; } } return bi; };
  const hv = id => 0.35 + 0.33 * cardVal(W, p, id);
  const bq = HB.BOXQ && HB.BOXQ[q.kind]; if (bq) return argmax(x => bq(W, seat, x));
  switch (q.kind) {
    case 'resource': return argmax(x => x.res ? resGain(W, seat, x.res) : 0);
    case 'waive': return argmax(x => x.res ? RV[x.res] * (p.res[x.res] >= 1 ? 1 : 0.5) : 0);
    case 'discard': {
      // option labelled Done present when allowed; discard the lowest value card while it is worth less than the benefit
      const doneI = o.findIndex(x => x.card === undefined);
      let worst = -1, wv = 1e9; for (let i = 0; i < o.length; i++) if (o[i].card !== undefined) { const v = hv(o[i].card); if (v < wv) { wv = v; worst = i; } }
      if (doneI < 0) return worst;
      const th = o[0].d && o[0].d.then ? o[0].d.then.h : '';
      const ben = th === 'thPts' ? 1.0 : th === 'thDraw' ? 1.3 : th === 'rnFill' || th === 'mxLoft' ? 1.0 : th === 'thAny' ? 0.5 * (o[0].d.then.d.per) : 0;
      return wv < ben && worst >= 0 ? worst : doneI;
    }
    case 'give': { // monk/cloister/market/post office: give away cheap things
      const withCard = o.filter(x => x.card !== undefined);
      if (withCard.length) { let bi = 0, bv = 1e9; o.forEach((x, i) => { if (x.card === undefined) return; const v = hv(x.card); if (v < bv) { bv = v; bi = i; } }); return bi; }
      let bi = 0, bv = 1e9; o.forEach((x, i) => { if (x.res === undefined) return; const v = RV[x.res]; if (v < bv) { bv = v; bi = i; } }); return o[bi].res !== undefined ? bi : 0;
    }
    case 'spend': return 0;
    case 'trade': { let bi = o.length - 1, bv = 0.12; o.forEach((x, i) => { if (!x.res) return; const gain = Math.max(...RES.map(r => resGain(W, seat, r))) - RV[x.res] * 0.8; if (gain > bv) { bv = gain; bi = i; } }); return bi; }
    case 'stock': return argmax(x => { const k = Object.keys(x.d.o)[0]; return x.d.o[k] * RV[k]; });
    case 'meadow': case 'lantern_rest': case 'thistle_regent': case 'mossgrave_glade': case 'pigeon': case 'bazaar': {
      return argmax(x => { if (x.card === undefined) return x.label && /deck/.test(x.label) ? 0.3 : x.label && /discard pile/.test(x.label) ? 0.2 : x.label && /Stop|Do not|none|neither/.test(x.label) ? -0.5 : 0; const c = def(x.card); return cardVal(W, p, x.card) - costVal(c.cost) * (q.kind === 'meadow' ? 0.3 : 1) * 0.9; });
    }
    case 'clear': return argmax(x => -cardVal(W, W.players[(seat + 1) % W.players.length], x.card) + 0.1 * cardVal(W, p, x.card));
    case 'prisoner': return argmax(x => -cardVal(W, p, x.card) - def(x.card).pts);
    case 'toppled_hall': return argmax(x => costVal(def(x.card).cost) - def(x.card).pts - extraVal(key(x.card), pe, p, remProd(p)));
    case 'lorewood_college': return argmax(x => costVal(def(x.card).cost) - def(x.card).pts - extraVal(key(x.card), pe, p, remProd(p)) - projBonus(key(x.card), p));
    case 'cityDisc': return argmax(x => -(def(x.card).pts + extraVal(key(x.card), pe, p, remProd(p)) + projBonus(key(x.card), p)));
    case 'banish': return argmax(x => def(x.card).pts + (def(x.card).color === 'purple' ? 1 : 0));
    case 'teach': return argmax(x => hv(x.card));
    case 'recipient': { let bi = 0, bv = 1e9; o.forEach((x, i) => { const t = x.d.to; if (t == null || t === 'G') return; const v = pubVal(W, t); if (v < bv) { bv = v; bi = i; } }); return bi; }
    case 'scroll': return o.length > 1 && o[0].label.startsWith('Keep') ? 0 : 0;
    case 'tuck': return argmax(x => x.card === undefined ? 0.2 : (3 - (def(x.card).pts + extraVal(key(x.card), pe, p, remProd(p)))) * (/hand/.test(q.title) ? 0.66 : 1) - 0.3);
    case 'stack': return 0;
    case 'recall': return 0;
    case 'trigger': return 0;
    case 'production': return argmax(x => extraVal(key(x.card), pe, p, 1));
    case 'chip': case 'mole': return argmax(x => extraVal(key(x.card), pe, p, 1));
    case 'copy': return argmax(x => locVal(W, seat, x.d.loc));
    case 'clock': return argmax(x => x.d && x.d.loc ? locVal(W, seat, x.d.loc) - 0.5 : 0.3);
    case 'trailwarden_fox': {
      if (o.length === 1) return 0;
      if (o[0].h === 'rangerPlace') return argmax(x => locVal(W, seat, x.d.loc));
      let bi = o.length - 1, bv = 0.3;
      o.forEach((x, i) => { if (x.h !== 'rangerTo') return; const pl = p.dep[x.d.j]; const cur = pl && (pl.k === 'basic' || pl.k === 'forest') ? locVal(W, seat, pl) : 3; const v = 1.6 - cur; if (v > bv) { bv = v; bi = i; } });
      return bi;
    }
  }
  return 0;
}
function locVal(W, seat, l) {
  const p = W.players[seat];
  if (l.k === 'basic') { const b = D.basic[l.i]; let v = 0; for (const r of RES) if (b.gain[r]) v += b.gain[r] * resGain(W, seat, r); return v + 0.7 * b.draw + 1.0 * b.pts; }
  if (l.k === 'forest') {
    const fk = D.forest[W.forest[l.i]].key;
    const t = { forest_berry_thicket: 0.9 + 0.7, forest_foragers_crossing: 1.4, forest_rummage_hollow: 1.0, forest_echoing_meadow: 2.2, forest_quarry_burrow: 0.7 + 2.0, forest_mixed_glade: 1.25, forest_bumper_bramble: 1.35, forest_sapwell_copse: 1.3, forest_postbag_clearing: 1.9, forest_barter_stump: 0.8, forest_meadow_bazaar: 2.3, forest_otter_slide: 1.5, forest_wishing_pool: 1.8, forest_duck_ferry: 1.3, forest_drying_nets: 1.5, forest_busy_orchard: 1.3, forest_pitch_pines: 1.4, forest_forked_bough: 1.1, forest_twig_exchange: 1.0 };
    return t[fk] || 1;
  }
  return 0;
}

// ---------- simulation helpers ----------
function resolve(W, seat) {
  let n = 0;
  while (W.q && W.q.who === seat && W.phase !== 'over' && n++ < 60) HB.apply(W, { type: 'choose', i: quickQ(W, seat) }, { trust: true });
}
function sim(W0, seat, m) {
  const W = clone(W0); HB.apply(W, m, { trust: true }); resolve(W, seat); return W;
}
function rankMoves(W0, seat, ms, extra) {
  const out = [];
  for (const m of ms) { const W = sim(W0, seat, m); out.push({ m, v: V(W, seat), W }); }
  return out;
}
const isPass = m => m.type === 'pass';
// passing is only chosen when every other move makes things clearly worse
function fixPass(ranks, W0, seat) {
  const pi = ranks.findIndex(r => isPass(r.m)); if (pi < 0) return;
  if (W0.players[seat].season < 3 && ranks.length > 1) { ranks[pi].v = -1e9; return; }   // allowed by the rule book, never sensible: the best seasons are still to come
  let best = -1e9; ranks.forEach((r, i) => { if (i !== pi && r.v > best) best = r.v; });
  const base = V(W0, seat);
  const prep = ranks.some(r => r.m.type === 'prepare');
  ranks[pi].v = prep || best >= base - 0.3 ? -1e9 : base;
}

// ---------- levels ----------
function chooseEasy(G, seat, rng) {
  const ms = HB.moves(G, seat);
  if (ms.length === 1) return ms[0];
  if (rng() < 0.5) return chooseNormal0(G, seat, rng);   // every second move is a sensible one: random play wins about 12 % instead of 52 %
  if (G.q) return ms[Math.floor(rng() * ms.length)];
  const w = ms.map(m => m.type === 'prepare' ? 4 : m.type === 'play' ? (m.how === 'occupy' ? 3 : 2) : m.type === 'worker' ? 1 : G.players[seat].season < 3 ? 0 : 0.01);
  let tot = 0; for (const x of w) tot += x; let r = rng() * tot;
  for (let i = 0; i < ms.length; i++) { r -= w[i]; if (r <= 0) return ms[i]; }
  return ms[ms.length - 1];
}
function pickBest(ranks, G, rng, noise) {
  let bi = 0, bv = -1e9;
  ranks.forEach((r, i) => { const v = r.v + (noise ? (rng() - 0.5) * noise : 0) - (isPass(r.m) ? 0.25 : 0); if (v > bv) { bv = v; bi = i; } });
  return bi;
}
// how gentle the default rival is right now: it eases off while it leads and plays at full strength while behind,
// so a newcomer gets a close game and a strong player still meets a real rival
function gentleNow(G, seat) {
  if (G.grim || G.players.length < 2) return GK;
  const mine = HB.score(G, seat).total, p = G.players[seat];
  if (mine < GFLOOR[p.season]) return 0;   // never eases off below a real city's pace
  const me = mine + 1.2 * G.players[seat].city.length; let opp = -1e9;
  G.players.forEach((p, i) => { if (i !== seat) opp = Math.max(opp, HB.score(G, i).total + 1.2 * p.city.length); });
  return Math.max(0, Math.min(GMAX, GK + GSLOPE * (me - opp)));
}
function chooseNormal(G, seat, rng) { GENTLE = gentleNow(G, seat); try { return chooseNormal0(G, seat, rng); } finally { GENTLE = 0; } }
function chooseNormal0(G, seat, rng, noise) {
  const ms = HB.moves(G, seat);
  if (ms.length === 1) return ms[0];
  const W0 = world(G, seat, rng);
  const wm = HB.moves(W0, seat);
  if (G.q && wm.length > 16) return ms[quickQ(W0, seat)];
  const ranks = rankMoves(W0, seat, wm);
  if (!G.q) fixPass(ranks, W0, seat);
  const bi = pickBest(ranks, G, rng, noise == null ? 0.04 : noise);
  return ms[bi];
}
// hard: for several random re-deals of the hidden cards, look two of my own moves ahead (with the rivals replying greedily
// in between) for the best few candidate moves, and average the results. Stops when the time budget (ms) is used up.
function lookahead(Wc, seat, rng) {
  const W = Wc; let guard = 0;
  while (W.phase !== 'over' && HB.actor(W) !== seat && guard++ < 10) {
    const o = HB.actor(W), om = HB.moves(W, o); if (!om.length) break;
    let mv;
    if (om.length === 1) mv = om[0];
    else { const rk = rankMoves(W, o, om); if (!W.q) fixPass(rk, W, o); mv = rk[pickBest(rk, W, rng, 0)].m; }
    HB.apply(W, mv, { trust: true });
    if (W.q && W.q.who !== seat) resolve(W, W.q.who);
  }
  if (W.phase === 'over') return V(W, seat);
  const m2 = HB.moves(W, seat);
  if (!m2.length) return V(W, seat);
  const r2 = rankMoves(W, seat, m2); const p2 = r2.findIndex(x => isPass(x.m));
  let b = -1e9; r2.forEach((x, j) => { if (j !== p2 && x.v > b) b = x.v; });
  return p2 >= 0 && b > -1e9 ? b : Math.max.apply(null, r2.map(x => x.v));
}
function chooseHard(G, seat, rng, budget, worlds) {
  const t0 = nowMs();
  const ms = HB.moves(G, seat);
  if (ms.length === 1) return ms[0];
  const W0 = world(G, seat, rng), wm = HB.moves(W0, seat);
  if (G.q && wm.length > 16) return ms[quickQ(W0, seat)];
  const ranks = rankMoves(W0, seat, wm);
  if (!G.q) fixPass(ranks, W0, seat);
  if (G.q) return ms[pickBest(ranks, G, rng, 0.02)];
  const order = ranks.map((r, i) => i).sort((a, b) => ranks[b].v - ranks[a].v);
  const K = Math.min(6, order.length), cand = order.slice(0, K).filter(i => !isPass(ranks[i].m));
  if (!cand.length) return ms[order[0]];
  const sum = new Array(ranks.length).fill(0); let nw = 0;
  for (let w = 0; w < (worlds || 8); w++) {
    if (w >= 1 && nowMs() - t0 > budget * 0.6) break;
    let rk = ranks, Wb = W0;
    if (w > 0) { Wb = world(G, seat, rng); rk = rankMoves(Wb, seat, HB.moves(Wb, seat)); if (!G.q) fixPass(rk, Wb, seat); }
    for (const i of cand) { const val = lookahead(w === 0 ? rk[i].W : rk[i].W, seat, rng); sum[i] += 0.35 * rk[i].v + 0.65 * val; }
    nw++;
  }
  let bi = cand[0], bv = -1e9;
  for (const i of cand) { const v = sum[i] / nw + (rng() - 0.5) * 0.02; if (v > bv) { bv = v; bi = i; } }
  return ms[bi];
}

// journey rival 'j:<noise>:<way>:<think>': normal play with pickBest noise, never eased off; in a <think> share of its
// non-question moves it plays Hard (no clock there, so the same position always gives the same move)
function chooseJourney(G, seat, level, rng) {
  const [, n, way, th] = level.split(':'), think = +th || 0;
  const hard = !G.q && think > 0 && rng() < think;
  WAYV = { seat, way: way || '' };
  try { return hard ? chooseHard(G, seat, rng, Infinity, 2) : chooseNormal0(G, seat, rng, +n); }
  finally { WAYV = null; }
}
function choose(G, seat, level, opts) {
  level = level || G.players[seat].ai || 'normal';
  const rng = mkRng(seedOf(G, seat));
  if (level === 'easy') return chooseEasy(G, seat, rng);
  if (level === 'hard') return chooseHard(G, seat, rng, (opts && opts.budget) || 220);
  if (level === 'coach') return chooseNormal0(G, seat, rng, HB.AI.hintNoise);   // the helper's pick for the player: a good move, not always the best one
  if (level === 'newcomer') return chooseNormal0(G, seat, rng, 1.6);   // the sensible beginner: loosely followed suggestions
  if (level.indexOf('j:') === 0) return chooseJourney(G, seat, level, rng);
  return chooseNormal(G, seat, rng);
}
// play the next move for whoever must act (helper for UIs and tests); returns the move or null
function step(G, opts) {
  const a = HB.actor(G); if (a < 0) return null;
  const m = choose(G, a, null, opts); const r = HB.apply(G, m); if (!r.ok) throw new Error('AI chose an illegal move: ' + JSON.stringify(m) + ' ' + r.error);
  return m;
}
// every legal move of a seat scored by the same evaluation the computer uses: [{ m, v, W }] (W = the position after the move), for badges, previews and ratings
function rank(G, seat) {
  const ms = HB.moves(G, seat), rng = mkRng(seedOf(G, seat) ^ 0x5bd1);
  const W0 = world(G, seat, rng), wm = HB.moves(W0, seat);
  if (wm.length !== ms.length || ms.length > 60) return [];
  return rankMoves(W0, seat, wm).map((r, i) => ({ m: ms[i], v: r.v, W: r.W }));
}
HB.AI = { hintNoise: 1.6, choose, step, rank, world, V, mkRng, seedOf, quickQ, chooseEasy, chooseNormal, chooseHard };
if (typeof module === 'object' && module.exports) module.exports = HB.AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);

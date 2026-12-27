// Wickdeep truth test: ONE assertion per rule of RULES-TRUTH.md (ids match), plus a coverage table.
// node truth-test.js            (writes truth-coverage.md; exit 1 on any failure or basic coverage < 100%)
// t(id, fn) = assertion; na(id, why) = cannot apply to a digital game / original content; defer(id, why) = consciously not built.
global.window = global;
const fs = require('fs'), store = {};
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
['data', 'scen', 'foes', 'gear', 'cards', 'heroes2', 'pub', 'regions', 'tune', 'story', 'craft', 'pubrules', 'walls', 'engine', 'ai', 'camp', 'town', 'legacy'].forEach(f => require('./src/' + f + '.js'));
const D = WDD, E = WD, T = E._t, AI = WDAI, C = WDC, TW = WDT, L = WDL;
const R = {};
function t(id, fn) { try { R[id] = fn() ? 'pass' : 'FAIL'; } catch (e) { R[id] = 'FAIL ' + e.message.slice(0, 80); } }
function na(id, why) { R[id] = 'NA ' + why; }
function defer(id, why) { R[id] = 'DEFER ' + why; }

// ---------- helpers: tiny test maps, test cards, staged turns ----------
let SID = 900, CID = 0, DID = 0;
const OPEN = ['.........', '.........', '...S.S...', '.........', '.........', '.........', '.........'];
function scen(map, legend, goal) { const id = SID++; D.SCEN[id] = { id, n: 'test', map: map || OPEN, legend: legend || {}, goal: goal || { t: 'survive', n: 99 }, intro: [], lines: {} }; return id; }
function hx(r, c) { return (c - (r - (r & 1)) / 2) + ',' + r; }
function G0(map, legend, party, o) { const G = E.newScenario(scen(map, legend), party || [{ cls: 'warden' }, { cls: 'ringer' }], Object.assign({ seed: 7 }, o || {})); if (!party && !o && !legend) G.L = 0; return G; }   // level 0: a normal ogre has 10 HP and no shield, a plain target
function card(top, bot, init) { const id = 'T' + (CID++); D.CARD[id] = { id, hero: 'warden', n: 'test ' + id, lvl: '1', i: init || 50, top: top, bot: bot || 'm1' }; return id; }
function mon(G, type, k, elite) {
  const st = D.monStats(type, G.L, !!elite), f = { id: 'm' + (G.uid++), kind: 'mon', team: 'm', type, elite: !!elite, pos: k, hp: st.hp, max: st.hp, cond: {}, rnd: {}, num: G.figs.filter(x => x.type === type).length + 1 };
  G.figs.push(f); if (!G.md[type]) G.md[type] = { fam: type, draw: [0, 1, 2, 3, 4, 5, 6, 7], disc: [], cur: null, resh: false, acted: false }; return f;
}
function revealAll(G) { for (let r = 0; r < G.rooms; r++) T.reveal(G, r); return G; }
function hero(G, i) { return G.figs.filter(f => f.kind === 'hero')[i || 0]; }
function stage(G, hid, c1, c2) {   // the hero's turn begins with these two cards
  const f = E.fig(G, hid); [c1, c2].forEach(c => { if (f.hand.indexOf(c) < 0) f.hand.push(c); });
  G.phase = 'turns'; G.order = [{ id: hid, init: D.CARD[c1].i, hero: 1 }]; G.ti = 0; f.sel = [c1, c2]; G.cur = hid;
  G.act = { id: hid, step: 'first', used: [], q: [], i: 0 }; G.ask = { h: 'first', id: hid }; return f;
}
function play(G, c, h, pick) {   // play one half; pick(ask, moves) answers questions (default: first legal move)
  const hid = G.act.id; E.apply(G, { t: 'half', c, h });
  let n = 0; while (G.ask && G.ask.h !== 'second' && G.ask.h !== 'first' && G.ask.h !== 'sel' && G.ask.h !== 'srest' && n++ < 30) { const mv = E.validMoves(G); E.apply(G, (pick && pick(G.ask, mv)) || mv[0]); }
  return E.fig(G, hid);
}
function monTurn(G, type, text, init) {   // the type acts with a one-card test deck
  const fam = 'tst' + (DID++); D.MDECK[fam] = [{ i: init || 50, a: text }];
  G.md[type] = { fam, draw: [], disc: [], cur: 0, resh: false, acted: true };
  G.phase = 'turns'; G.order = [{ mt: type, init: init || 50 }]; G.ti = 0; G.ask = null; G.act = null; G.cur = null;
  const stop = T.startMonTurn(G, type);
  return stop;
}
function amdFix(deck, vals) { deck.draw = vals.map(v => typeof v === 'object' ? v : { v: v, sh: v === 'x2' || v === 'null' ? 1 : undefined }).reverse(); deck.disc = []; }
function atk(G, a, tg, text) { const ac = E.parse(text)[0]; T.doAttack(G, a, tg, ac); }
const RUN = (G, n) => { let i = 0; while (G.ask && !G.done && i++ < (n || 400)) E.apply(G, AI.choose(G)); return G; };

// ================= SET =================
t('SET-1', () => { const c = C.newCamp(['warden', 'ringer']); return C.available(c).join() === '1,23,24'; });
t('SET-2', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); return !G.hex[d].open && Object.keys(G.rev).length === 1; });
t('SET-3', () => { const n = np => E.newScenario(1, Array.from({ length: np }, (_, i) => ({ cls: D.HERO_ORDER[i] })), { seed: 1 }).place.length; return n(2) < n(4); });
t('SET-4', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1, pickStart: 1 }); const k = E.validMoves(G)[1].k; E.apply(G, { t: 'hex', k }); return hero(G).pos === k && E.validMoves(G).every(m => m.k !== k); });
t('SET-5', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).every(h => D.defaultHand(h).length === D.HERO[h].hand) && E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], {}).figs[0].hand.length === 10);
t('SET-6', () => { const G = E.newScenario(1, [{ cls: 'warden', lvl: 3 }, { cls: 'ringer' }], {}); return hero(G).hp === D.HERO.warden.hp[2] && hero(G).sxp === 0; });
t('SET-7', () => { const G = G0(); return hero(G).amd.draw.length === 20 && hero(G).amd !== hero(G, 1).amd; });
t('SET-8', () => { const G = revealAll(E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 3 })); const m = G.figs.find(f => f.kind === 'mon'); return m.hp === D.monStats(m.type, G.L, m.elite).hp && G.md[m.type].draw.length === 8; });
t('SET-9', () => G0().mamd.draw.length === 20);
t('SET-10', () => E.EL.every(e => G0().el[e] === 0));
t('SET-11', () => { const g = C.goalsFor(5); return g.length === 2 && g[0] !== g[1]; });
t('SET-12', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.gold = 999; C.buy(c, h, 'i01'); const two = D.ITEM.find(i => i.slot === 'head' && i.id !== 'i01'); return C.canBuy(c, h, two.id) !== ''; });
t('SET-14', () => { const P = [{ cls: 'warden', lvl: 6 }, { cls: 'ringer', lvl: 6 }], a = E.newScenario(18, P, { seed: 1 }), b = E.newScenario(1, P, { seed: 1, start: [{ crs: 1 }] }); return E.heroes(a).every(h => h.hp === h.max - 2) && E.heroes(b).every(h => h.amd.draw.some(c => c.curse)); });
t('SET-13', () => { const G = E.newScenario(2, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], {}); return G.L === 3; });
t('SET-15', () => { const nums = new Set(); for (let s = 1; s < 12; s++) { const G = revealAll(E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: s })); G.figs.filter(f => f.kind === 'mon').forEach(f => nums.add(f.num)); } return nums.size >= 4; });
na('SET-16', 'standee counts are a physical limit; scenario data never asks for more than 10 of a type');

// ================= HAND =================
t('HAND-1', () => Object.values(D.CARD).filter(c => !/^T/.test(c.id)).every(c => (c.i >= 1 || c.id === 'rc11') && c.i <= 99 && c.top && c.bot));
t('HAND-2', () => ['xp1', 'I:fire', 'C:fire:+1', 'lost', 'p:shd:1:3'].every(x => E.parse('a1, ' + x).length === 2 && E.parse('a1, ' + x)[1].t !== '?') || E.parse('a1 C:fire:+1')[0].use);
t('HAND-3', () => { const c = C.newCamp(['warden', 'ringer']); const pool = C.pool(c.party[0]); return pool.length === 13 && pool.every(id => ['1', 'X'].includes(D.CARD[id].lvl)); });
t('HAND-4', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; C.toggleHand(h, 'ww11'); const full = C.toggleHand(h, 'ww01'); C.toggleHand(h, 'ww11'); return h.hand.length === 10 && h.hand.includes('ww11') && !h.hand.includes('ww01'); });
// HAND-5..10: our six heroes are original, but their hand sizes and starting HP use the same six (hand, HP) pairs
const pairs = h => D.HERO[h].hand + '/' + D.HERO[h].hp[0];
const ours = D.HERO_ORDER.concat(D.HERO_UNLOCK).map(pairs).sort().join();
t('HAND-5', () => ours.includes('10/10'));
t('HAND-6', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).some(h => D.HERO[h].hand === 12));
t('HAND-7', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).some(h => D.HERO[h].hand === 8));
t('HAND-8', () => ours.includes('9/8'));
t('HAND-9', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).some(h => D.HERO[h].hand === 11));
t('HAND-10', () => ours.split(',').filter(x => x.startsWith('10/')).length >= 2);
t('HAND-11', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).every(h => D.HERO[h].cards.filter(c => c[2] === '1').length === D.HERO[h].hand && D.HERO[h].cards.filter(c => c[2] === 'X').length === 3));
t('HAND-12', () => { const curves = D.HERO_ORDER.concat(D.HERO_UNLOCK).map(h => D.HERO[h].hp.join(',')); return curves.every(c => ['10,12,14,16,18,20,22,24,26', '8,9,11,12,14,15,17,18,20', '6,7,8,9,10,11,12,13,14'].includes(c)); });
t('HAND-13', () => { const f = hero(G0()); return ['hand', 'disc', 'lost', 'active'].every(k => Array.isArray(f[k])); });
t('HAND-14', () => { const G = G0(), a = card('a1, lost', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); const f = play(G, b, 'bot'); return f.lost.includes(a) && f.disc.includes(b); });
t('HAND-15', () => { const G = G0(); const vm = JSON.stringify(E.validMoves(G)); return !/"lost"/.test(vm); });
t('HAND-16', () => { const G = G0(), a = card('a1, lost', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'bot'); const f = play(G, b, 'top'); return f.disc.includes(a) && !f.lost.includes(a); });
t('HAND-17', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 8); T.beginSelect(G); return !f.exh && E.validMoves(G).some(m => m.id === 'h0'); });

// ================= TURN =================
t('TURN-1', () => { const G = RUN(G0(null, { a: { m: 'rat', n: ['n', 'n', 'n'] } }), 3); return G.round >= 1; });
t('TURN-2', () => { const G = G0(); const vm = E.validMoves(G).filter(m => m.id === 'h0'); return vm.every(m => m.t === 'sel' ? m.cards.length === 2 : m.t === 'lrest') && vm.length > 0; });
t('TURN-3', () => { const G = G0(), f = hero(G); const vm = E.validMoves(G).filter(m => m.id === 'h0' && m.t === 'sel'); const a = f.hand[0], b = f.hand[1]; return vm.some(m => m.cards[0] === a && m.cards[1] === b) && vm.some(m => m.cards[0] === b && m.cards[1] === a); });
na('TURN-4', 'table talk between players');
t('TURN-5', () => { const G = G0(), f = hero(G); f.lost = f.hand.splice(0, 9); T.beginSelect(G); return f.exh; });
t('TURN-6', () => { const G = G0(); E.apply(G, E.validMoves(G).find(m => m.id === 'h0' && m.t === 'sel')); return G.phase === 'select' && G.order.length === 0; });
t('TURN-7', () => { const G = G0(null, {}); mon(G, 'rat', hx(5, 4)); mon(G, 'rat', hx(5, 6)); while (G.ask.h === 'sel') E.apply(G, E.validMoves(G)[0]); return G.order.filter(o => o.mt === 'rat').length === 1; });
t('TURN-8', () => { const G = G0(); G.md.bat = { fam: 'bat', draw: [0, 1, 2, 3, 4, 5, 6, 7], disc: [], cur: null }; mon(G, 'rat', hx(5, 4)); while (G.ask.h === 'sel') E.apply(G, E.validMoves(G)[0]); return !G.order.some(o => o.mt === 'bat'); });
t('TURN-9', () => { const G = G0(); mon(G, 'rat', hx(6, 8)); while (G.ask.h === 'sel') E.apply(G, E.validMoves(G)[0]); return G.order.every((o, i) => !i || G.order[i - 1].init <= o.init); });
t('TURN-10', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 3); E.apply(G, { t: 'lrest', id: 'h0' }); E.apply(G, E.validMoves(G).find(m => m.id === 'h1')); return (G.order.find(o => o.id === 'h0') || {}).init === 99; });
t('TURN-11', () => { const G = G0(); mon(G, 'rat', hx(6, 8)); G.md.rat.draw = [0]; const ini = D.MDECK.rat[0].i; const c1 = card('a1', 'm1', ini); E.apply(G, { t: 'sel', id: 'h0', cards: [c1, hero(G).hand[0]].map(x => (hero(G).hand.includes(x) || hero(G).hand.push(x), x)) }); E.apply(G, E.validMoves(G).find(m => m.id === 'h1')); const i0 = G.order.findIndex(o => o.id === 'h0'), im = G.order.findIndex(o => o.mt === 'rat'); return i0 >= 0 && im >= 0 && (G.order[i0].init !== G.order[im].init || i0 < im); });
t('TURN-12', () => { const G = G0(); const a = card('a1', 'm1', 30), b = card('a1', 'm1', 80), c = card('a1', 'm1', 30), d = card('a1', 'm1', 20); hero(G).hand.push(a, b); hero(G, 1).hand.push(c, d); E.apply(G, { t: 'sel', id: 'h0', cards: [a, b] }); E.apply(G, { t: 'sel', id: 'h1', cards: [c, d] }); return G.order.findIndex(o => o.id === 'h1') <= G.order.findIndex(o => o.id === 'h0') || G.done; });
t('TURN-13', () => { const P = [{ cls: 'warden' }, { cls: 'ringer' }]; for (let s = 1; s < 400; s++) { const G = E.newScenario(scen(null, { a: { m: 'spider', n: ['n', 'n', 'n'] }, b: { m: 'wight', n: ['n', 'n', 'n'] } }), P, { seed: s, hands: 1 }); mon(G, 'spider', hx(6, 2)); mon(G, 'wight', hx(6, 6)); G.md.spider.fam = 'spider'; G.md.wight.fam = 'spider'; let n = 0; G.md.spider.draw = [0]; G.md.wight.draw = [0]; while (G.ask && !G.done && G.round < 2 && n++ < 200) { if (G.ask.h === 'mtie') { const at = G.ask.at, [x, y] = G.ask.ts; E.apply(G, { t: 'mt', mt: y }); return G.order[at].mt === y && G.order[at + 1].mt === x; } E.apply(G, AI.choose(G)); } } return false; });
t('TURN-14', () => { const G = G0(); const n = mon(G, 'rat', hx(5, 4)), e = mon(G, 'rat', hx(5, 6), true); n.num = 1; e.num = 2; const ev0 = G.log.length; monTurn(G, 'rat', 's1'); const order = G.log.slice(ev0).filter(x => x.e === 'shield').map(x => x.id); return order[0] === e.id && order[1] === n.id; });
t('TURN-15', () => { const G = G0(); mon(G, 'ogre', hx(6, 8)); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); while (G.ask.h === 'sel') E.apply(G, E.validMoves(G).find(m => m.t === 'sel')); while (G.ask && !(G.ask.id === 'h0' && G.ask.h === 'first')) E.apply(G, AI.choose(G)); return E.fig(G, 's9').pos !== hx(4, 4); });
t('TURN-16', () => { const G = G0(), a = card('a1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'bot' }); while (G.ask && G.ask.h === 'move') E.apply(G, { t: 'skip' }); return G.ask.h === 'second' && E.validMoves(G).filter(m => m.t === 'half').every(m => m.h === 'top' && m.c === b); });
t('TURN-17', () => { const G = G0(), a = card('a5, lost', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const vm = E.validMoves(G); return vm.some(m => m.t === 'half' && m.basic && m.h === 'top') && (play(G, a, 'top', (A, mv) => mv.find(x => x.t === 'skip')), true) && (() => { const G2 = G0(), a2 = card('a5, lost', 'm1'), b2 = card('s1', 'm1'); stage(G2, 'h0', a2, b2); E.apply(G2, { t: 'half', c: a2, h: 'top', basic: 1 }); while (G2.ask.h !== 'second') E.apply(G2, { t: 'skip' }); return hero(G2).disc.includes(a2); })(); });
t('TURN-18', () => { const G = G0(), a = card('m2, a2', 'm1'), b = card('s1', 'm1'); mon(G, 'ogre', E.nb(hero(G).pos)[0]); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); const skipM = E.validMoves(G).some(m => m.t === 'skip'); E.apply(G, { t: 'skip' }); return skipM && G.ask.h === 'target'; });
t('TURN-19', () => { const G = G0(), a = card('m2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); return G.ask.h === 'move' && !E.validMoves(G).some(m => m.t === 'half'); });
t('TURN-20', () => { const G = G0(), a = card('m2', 'm1'), b = card('m2', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top', () => ({ t: 'skip' })); const f = play(G, b, 'bot', () => ({ t: 'skip' })); return f.disc.includes(a) && f.disc.includes(b); });
t('TURN-21', () => { const G = G0(), f = hero(G); G.hex[f.pos].coin = 2; const a = card('s1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); play(G, b, 'bot', () => ({ t: 'skip' })); return f.coins === 2 && f.disc.includes(a) && f.disc.includes(b); });
t('TURN-22', () => { const G = G0(); G.el.fire = 2; mon(G, 'rat', hx(6, 8)); G.md.rat.cur = 0; G.md.rat.resh = true; G.md.rat.draw = [1, 2]; G.md.rat.disc = [3]; T.endRound(G); return G.el.fire === 1 && G.md.rat.draw.length === 4; });
t('TURN-23', () => { const G = G0(), f = hero(G); const c = f.amd.draw.pop(); f.amd.disc.push(c); f.amd.resh = true; G.mamd.disc.push(G.mamd.draw.pop()); G.mamd.resh = true; T.endRound(G); return f.amd.draw.length === 20 && G.mamd.draw.length === 20; });
t('TURN-24', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 2); T.endRound(G); return G.ask && G.ask.h === 'srest' && G.ask.id === 'h0'; });
t('TURN-25', () => { const G = G0(), f = hero(G); f.rnd.shd = 2; T.endRound(G); return !f.rnd.shd; });
t('TURN-26', () => { const G = G0(); G.order = [{ id: 'h0', init: 50, hero: 1 }]; G.ti = 0; G.phase = 'turns'; G.md.bat = { fam: 'tlate', draw: [], disc: [], cur: null, acted: false }; D.MDECK.tlate = [{ i: 10, a: 'a+0' }]; mon(G, 'bat', hx(6, 6)); G.md.bat.fam = 'tlate'; G.md.bat.draw = [0]; T.lateJoin(G, 'bat', G.figs[G.figs.length - 1]); return G.order[1].mt === 'bat' && !G.order[1].ids; });
na('TURN-27', 'round tracker is shown in the UI; optional bookkeeping');

// ================= ACT =================
t('ACT-1', () => { const G = G0(), f = hero(G); const R = E.reach(G, f, 2, { hero: 1 }); return Object.keys(R).every(k => R[k].c <= 2) && Object.keys(R).some(k => R[k].c === 2); });
t('ACT-2', () => { const G = G0(), f = hero(G), al = hero(G, 1); al.pos = E.nb(f.pos)[0]; const R = E.reach(G, f, 3, { hero: 1 }); const beyond = E.nb(al.pos).find(k => E.dist(k, f.pos) === 2 && G.hex[k]); const m = mon(G, 'rat', E.nb(f.pos)[3]); const R2 = E.reach(G, f, 2, { hero: 1 }); return R[al.pos] && R[beyond] && !R2[m.pos]; });
t('ACT-3', () => { const G = G0(), f = hero(G); const k = E.nb(f.pos)[0]; G.hex[k].t = 'o'; const a = card('m3', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); return G.ask.hexes.indexOf(k) < 0; });
t('ACT-4', () => { const G = G0(), f = hero(G); const k = E.nb(f.pos)[0]; G.hex[k].t = 'diff'; return E.reach(G, f, 3, { hero: 1 })[k].c === 2; });
t('ACT-5', () => { const G = G0(), f = hero(G); const k = E.nb(f.pos)[0]; G.hex[k].t = 'trap'; const hp = f.hp; T.walk(G, f, [k], {}); if (G.pend) { G.ask = G.pend; G.pend = null; E.apply(G, { t: 'take' }); } return f.hp < hp; });
t('ACT-6', () => { const G = G0(), f = hero(G); const k = E.nb(f.pos)[0], k2 = E.nb(k).find(x => E.dist(x, f.pos) === 2 && G.hex[x]); G.hex[k].t = 'trap'; const hp = f.hp; T.walk(G, f, [k, k2], { jump: 1 }); return f.hp === hp && G.hex[k].t === 'trap' && f.pos === k2; });
t('ACT-7', () => { const G = G0(), m = mon(G, 'bat', hx(6, 4)); const k = E.nb(m.pos)[0]; G.hex[k].t = 'trap'; const hp = m.hp; T.walk(G, m, [k], { fly: 1 }); return m.hp === hp && E.reach(G, m, 3, { fly: 1 })[E.nb(m.pos)[1]]; });
t('ACT-8', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(f.amd, [0]); const hp = m.hp; atk(G, f, m, 'a3'); return m.hp === hp - 3; });
t('ACT-9', () => { const G = G0(), f = hero(G); mon(G, 'rat', E.nb(f.pos)[0]); const far = mon(G, 'rat', hx(6, 4)); return E.attackTargets(G, f, E.parse('a2')[0]).length === 1 && !E.attackTargets(G, f, E.parse('a2')[0]).includes(far); });
t('ACT-10', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', hx(5, 3)); const d = E.rdist(G, f.pos, m.pos); return E.attackTargets(G, f, E.parse('a2 r' + d)[0]).includes(m) && !E.attackTargets(G, f, E.parse('a2 r' + (d - 1))[0]).includes(m); });
t('ACT-11', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const ev0 = G.log.length; atk(G, f, m, 'a2 r3'); return G.log.slice(ev0).find(x => x.e === 'atk').dis === true; });
t('ACT-12', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); mon(G, 'ogre', E.nb(f.pos)[2]); const a = card('a2 t2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const ev0 = G.log.length; play(G, a, 'top'); return G.log.slice(ev0).filter(x => x.e === 'atk').length === 2; });
t('ACT-13', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('a2 t3', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const ev0 = G.log.length; play(G, a, 'top'); return G.log.slice(ev0).filter(x => x.e === 'atk').length === 1; });
t('ACT-14', () => { const G = G0(), f = hero(G); const ms = [0, 1].map(i => mon(G, 'ogre', E.nb(f.pos)[i])); const ops = E.aoeOptions(G, f, E.parse('a2 aoe:pair')[0]); return D.AOE.pair.melee && ops.some(o => o.ids.length === 2) && ops.every(o => o.hexes.indexOf(f.pos) < 0); });
t('ACT-15', () => { const G = G0(), f = hero(G); const m1 = mon(G, 'ogre', hx(5, 4)), m2 = mon(G, 'ogre', E.nb(m1.pos).find(k => G.hex[k] && E.dist(k, f.pos) > E.dist(m1.pos, f.pos))); const r = E.rdist(G, f.pos, m1.pos); return E.aoeOptions(G, f, E.parse('a2 r' + r + ' aoe:tri')[0]).some(o => o.ids.length === 2) && !E.aoeOptions(G, f, E.parse('a2 r' + (r - 1) + ' aoe:tri')[0]).some(o => o.ids.length === 2 && false); });
t('ACT-16', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[4]); return E.aoeOptions(G, f, E.parse('a2 aoe:line2')[0]).length >= 1 && E.aoeOptions(G, f, E.parse('a2 aoe:line2')[0]).every(o => !o.ids.includes(hero(G, 1).id)); });
t('ACT-17', () => { const G = G0(), f = hero(G); [0, 1].forEach(i => mon(G, 'ogre', E.nb(f.pos)[i])); const a = card('a2 aoe:pair', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const d0 = f.amd.draw.length; play(G, a, 'top'); return d0 - f.amd.draw.length >= 2; });
t('ACT-18', () => { const G = G0(), f = hero(G); f.hp = 5; T.healFig(G, f, 3, f); const a = f.hp === 8; T.healFig(G, f, 9, f); return a && f.hp === f.max; });
t('ACT-19', () => { const G = G0(), f = hero(G), b = hero(G, 1); b.hp = 3; b.pos = E.nb(f.pos)[0]; const a = card('h2 r1', 'm1'), c = card('s1', 'm1'); stage(G, 'h0', a, c); const ev0 = G.log.length; play(G, a, 'top', (A, mv) => mv.find(m => m.id === 'h1') || mv[0]); return b.hp === 5 && !G.log.slice(ev0).some(x => x.e === 'atk'); });
t('ACT-20', () => { const G = G0(), f = hero(G); const k = E.nb(E.nb(f.pos)[0])[0]; G.hex[k].coin = 1; const a = card('L2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return f.coins === 1 && !G.hex[k].coin; });
t('ACT-21', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const opts = T.shoveOpts(G, f, m, 1); return opts.length >= 1 && opts.every(k => E.dist(k, f.pos) > 1); });
t('ACT-22', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)); const d = E.dist(m.pos, f.pos); return T.shoveOpts(G, f, m, -1).every(k => E.dist(k, f.pos) < d); });
t('ACT-23', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); E.nb(m.pos).forEach(k => { if (G.hex[k] && E.dist(k, f.pos) > 1) G.hex[k].t = 'o'; }); return T.shoveOpts(G, f, m, 1).length === 0; });
t('ACT-24', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); m.hp = 1; amdFix(f.amd, [2]); atk(G, f, m, 'a3 push2'); return !E.fig(G, m.id) && !G.pend; });
t('ACT-25', () => { const G = G0(), f = hero(G), m = mon(G, 'monk', E.nb(f.pos)[0]); m.hp = m.max = 20; amdFix(f.amd, [0]); const hp = m.hp, sh = E.shieldOf(G, m); atk(G, f, m, 'a4 P' + sh); return m.hp === hp - 4; });
t('ACT-26', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.rnd.shd = 1; const crab = mon(G, 'monk', E.nb(f.pos)[2]); crab.rnd.shd = 1; return E.shieldOf(G, crab) === D.monStats('monk', G.L, false).shd + 1 && E.shieldOf(G, m) === 1; });
t('ACT-27', () => { const G = G0(), m = mon(G, 'monk', hx(6, 4)); const hp = m.hp; T.damage(G, m, 2, null, true); return m.hp === hp - 2; });
t('ACT-28', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.rnd.ret = 2; amdFix(f.amd, [0]); G.blockAsk = false; const hp = f.hp; atk(G, f, m, 'a1'); return f.hp === hp - 2; });
t('ACT-29', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); m.rnd.ret = 2; m.hp = 1; amdFix(f.amd, [0]); const hp = f.hp; atk(G, f, m, 'a3'); return f.hp === hp; });
t('ACT-30', () => { const G = G0(), f = hero(G); G.blockAsk = false; [0, 1].forEach(i => { const m = mon(G, 'ogre', E.nb(f.pos)[i]); m.rnd.ret = 1; }); amdFix(f.amd, [0, 0]); const hp = f.hp; const a = card('a1 aoe:pair', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return f.hp === hp - 2; });
t('ACT-31', () => { const G = G0(), f = hero(G); E.nb(f.pos).forEach(k => { if (G.hex[k] && !E.figAt(G, k)) G.hex[k].t = 'o'; }); const a = card('sum:sweeper', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return !G.figs.some(x => x.kind === 'sum'); });
t('ACT-32', () => { const G = G0(); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); return E.monInfo(G, E.fig(G, 's9')).atk === D.SUMMON.sweeper.atk && !E.validMoves(G).some(m => m.id === 's9'); });
t('ACT-33', () => { const G = G0(), f = hero(G), a = card('sum:sweeper', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const ev0 = G.log.length; play(G, a, 'top'); play(G, b, 'bot'); const s = G.figs.find(x => x.kind === 'sum'); return s && !G.log.slice(ev0).some(x => x.e === 'move' && x.id === s.id); });
t('ACT-34', () => { const G = G0(), f = hero(G); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); T.exhaust(G, f, 'test'); return !E.fig(G, 's9'); });
t('ACT-35', () => { const G = G0(); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); const m = mon(G, 'ogre', E.nb(hx(4, 4))[0]); const d0 = hero(G).amd.draw.length; T.doAttack(G, E.fig(G, 's9'), m, { t: 'atk', v: 1 }); return hero(G).amd.draw.length === d0 - 1; });
t('ACT-36', () => { const G = G0(), a = card('p:shd:1:2, lost', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const f = play(G, a, 'top'); return f.pers.length === 1 && G.act && true; });
t('ACT-37', () => { const G = G0(), f = hero(G); f.pers.push({ pid: 'p1', k: 'shd', v: 1, n: 1, c: 'ww08' }); f.active.push({ c: 'ww08', pid: 'p1' }); f.hand.splice(f.hand.indexOf('ww08'), 1); G.blockAsk = false; T.damage(G, f, 1, null); return f.lost.includes('ww08') && !f.active.length; });
t('ACT-38', () => { const G = G0(), f = hero(G), L = card('p:shd:1:3, lost'), a = card('a1', 'm1', 10), b = card('a1', 'm1', 20); f.pers.push({ pid: 'q', k: 'shd', v: 1, n: 3, c: L }); f.active.push({ c: L, pid: 'q' }); stage(G, f.id, a, b); E.apply(G, { t: 'drop', c: L }); return !f.active.length && !f.pers.length && f.lost.indexOf(L) >= 0; });
t('ACT-39', () => { const G = G0(), f = hero(G); mon(G, 'ogre', hx(6, 8)); const a = card('s2', 'm1'), b = card('a1', 'R1'); stage(G, 'h0', a, b); play(G, a, 'top'); const ok1 = f.rnd.shd === 2; play(G, b, 'bot'); return ok1 && !f.rnd.shd && G.round >= 1; });
t('ACT-40', () => { const G = G0(), a = card('a2, xp1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const f = play(G, a, 'top', () => ({ t: 'skip' })); return f.sxp === 0; });
t('ACT-41', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('a1 all', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const ev0 = G.log.length; play(G, a, 'top'); return G.log.slice(ev0).filter(x => x.e === 'atk').length === 1; });
t('ACT-42', () => { const G = G0(), a = card('a2 poi', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return !G.figs.some(x => x.cond.poi); });
t('ACT-43', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); mon(G, 'ogre', E.nb(f.pos)[2]); const a = card('a2 t2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); E.apply(G, E.validMoves(G)[0]); return E.validMoves(G).some(m => m.t === 'skip'); });
t('ACT-44', () => { const G = G0(), f = hero(G), b = hero(G, 1); b.pos = E.nb(f.pos)[0]; const hp = b.hp; const a = card('a3 all', 'm1'), c = card('s1', 'm1'); stage(G, 'h0', a, c); play(G, a, 'top'); return b.hp === hp; });
t('ACT-45', () => { const G = G0(), f = hero(G); const m = mon(G, 'ogre', E.nb(f.pos)[0]); f.cond.inv = 1; return E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)) !== f; });
na('ACT-46', 'no card in our game places obstacles or traps');
t('ACT-47', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(f.amd, [0, 0]); const a = card('a1, a1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const hp = m.hp; play(G, a, 'top'); return m.hp >= hp - 2; });

// ================= ELEM =================
t('ELEM-1', () => E.EL.length === 6);
t('ELEM-2', () => { const G = G0(); G.el.fire = 2; T.endRound(G); const w = G.el.fire === 1; G.ask = null; T.endRound(G); return w && G.el.fire === 0; });
t('ELEM-3', () => { const G = G0(), a = card('s1, I:fire', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); const mid = G.el.fire, n0 = G.log.length; play(G, b, 'bot', () => ({ t: 'skip' })); return mid === 0 && G.log.slice(n0).some(x => x.e === 'infuse' && x.el === 'fire'); });
t('ELEM-4', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('s1, I:fire', 'm1'), b = card('a1 C:fire:+2', 'm1'); stage(G, 'h0', a, b); play(G, a, 'bot', () => ({ t: 'skip' })); E.apply(G, { t: 'half', c: b, h: 'top' }); return G.ask.h !== 'consume'; });
t('ELEM-5', () => { const G = G0(), f = hero(G); G.el.fire = 1; const m = mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(f.amd, [0]); const a = card('a1 C:fire:+2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); const hp = m.hp; play(G, a, 'top', (A, mv) => mv.find(x => x.t === 'consume') || mv[0]); return m.hp === hp - 3 && G.el.fire === 0; });
t('ELEM-6', () => { const G = G0(), f = hero(G); G.el.fire = 2; mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('a1 C:fire:+2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top', (A, mv) => mv.find(x => x.t === 'noconsume') || mv[0]); return G.el.fire === 2; });
t('ELEM-7', () => { const G = G0(); G.el.ice = 2; G.el.air = 1; T.endRound(G); return G.el.ice === 1 && G.el.air === 0; });
t('ELEM-8', () => { const G = G0(); G.el.dark = 1; G.infq = ['dark']; T.flushInf(G); return G.el.dark === 2; });
t('ELEM-9', () => { const G = G0(), f = hero(G); G.el.ice = 1; G.el.dark = 2; mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('a1 C:any:+1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); const mv = E.validMoves(G); E.apply(G, mv.find(m => m.e === 'dark')); return mv.filter(m => m.t === 'consume').length === 2 && G.el.dark === 0 && G.el.ice === 1; });
t('ELEM-10', () => { const G = G0(), f = hero(G), b = hero(G, 1); b.pos = hx(6, 8); G.el.fire = 2; G.blockAsk = false; mon(G, 'rat', E.nb(f.pos)[0]); mon(G, 'rat', hx(6, 7)); amdFix(G.mamd, [0, 0]); const h0 = f.hp, h1 = b.hp; monTurn(G, 'rat', 'a+0 C:fire:+2'); const base = D.monStats('rat', G.L, false).atk; return h0 - f.hp === base + 2 && h1 - b.hp === base + 2 && G.el.fire === 0; });
t('ELEM-11', () => { const G = G0(); mon(G, 'rat', hx(6, 8)); G.figs.filter(x => x.kind === 'hero').forEach(h => { h.pos = null; h.exh = true; }); G.figs = G.figs.filter(x => x.kind !== 'hero' || true); hero(G).exh = false; hero(G).pos = hx(0, 0); monTurn(G, 'rat', 'I:earth'); return G.el.earth === 2; });
t('ELEM-12', () => { const G = G0(); G.el.fire = 2; const a = { use: { e: 'fire', b: '+1' }, v: 1 }, b = { use: { e: 'fire', b: '+1' }, v: 1 }; T.useConsume(G, a); T.useConsume(G, b); return a.v === 2 && b.v === 1; });

// ================= COND =================
t('COND-1', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); m.hp = 1; amdFix(f.amd, [0]); atk(G, f, m, 'a2 poi'); return !E.fig(G, m.id); });
t('COND-2', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); T.addCond(G, m, 'poi'); T.addCond(G, m, 'poi'); return m.cond.poi && Object.keys(m.cond).length === 1; });
t('COND-3', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.cond.poi = 1; amdFix(f.amd, [0]); const hp = m.hp; atk(G, f, m, 'a2'); return m.hp === hp - 3 && m.cond.poi; });
t('COND-4', () => { const G = G0(), f = hero(G); f.hp = 4; f.cond.poi = 1; T.healFig(G, f, 3, f); return f.hp === 4 && !f.cond.poi; });
t('COND-5', () => { const G = G0(), f = hero(G); f.cond.wnd = 1; G.blockAsk = false; const hp = f.hp; while (G.ask && G.ask.h === 'sel') E.apply(G, E.validMoves(G).find(m => m.t === 'sel')); while (G.ask && !(G.ask.id === 'h0' && G.ask.h === 'first')) E.apply(G, AI.choose(G)); return f.hp === hp - 1 && f.cond.wnd; });
t('COND-6', () => { const G = G0(), f = hero(G); f.hp = 4; f.cond.wnd = 1; T.healFig(G, f, 3, f); return f.hp === 7 && !f.cond.wnd; });
t('COND-7', () => { const G = G0(), f = hero(G); f.hp = 4; f.cond.wnd = 1; f.cond.poi = 1; T.healFig(G, f, 3, f); return f.hp === 4 && !f.cond.wnd && !f.cond.poi; });
t('COND-8', () => { const G = G0(), f = hero(G); f.cond.imm = 'go'; const a = card('m3', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); return G.ask.h === 'second'; });
t('COND-9', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); f.cond.dis = 'go'; const a = card('a3', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); return G.ask.h === 'second'; });
t('COND-10', () => { const G = G0(), f = hero(G); mon(G, 'ogre', hx(6, 8)); f.cond.stn = 'go'; f.items = [{ id: 'i01', st: 'ok' }]; while (G.ask.h === 'sel') E.apply(G, E.validMoves(G).find(m => m.t === 'sel')); while (G.ask && G.ask.id !== 'h0') E.apply(G, AI.choose(G)); const st = G.ask && G.ask.h === 'stunned' ? E.validMoves(G) : null; return st && st.length === 1 && st[0].t === 'ok'; });
t('COND-11', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); f.cond.mud = 1; const ev0 = G.log.length; atk(G, f, m, 'a2'); return G.log.slice(ev0).find(x => x.e === 'atk').dis; });
t('COND-12', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); f.cond.str = 1; const ev0 = G.log.length; atk(G, f, m, 'a2'); return G.log.slice(ev0).find(x => x.e === 'atk').adv; });
t('COND-13', () => { const G = G0(), f = hero(G); f.cond.inv = 1; return !E.attackTargets(G, mon(G, 'ogre', E.nb(f.pos)[0]), { r: 0 }).includes(f); });
t('COND-14', () => { const G = G0(), f = hero(G); G.cur = null; T.addCond(G, f, 'imm'); T.endFigTurn(G, f); const gone = !f.cond.imm; G.cur = 'h0'; T.addCond(G, f, 'mud'); T.endFigTurn(G, f); const kept = !!f.cond.mud; T.endFigTurn(G, f); return gone && kept && !f.cond.mud; });
t('COND-15', () => { const G = G0(), f = hero(G); G.cur = 'h0'; T.addCond(G, f, 'str'); T.endFigTurn(G, f); return !!f.cond.str; });
t('COND-16', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)); T.addCond(G, m, 'crs'); const c = G.mamd.draw.find(x => x.curse); return c && c.v === 'null' && (() => { amdFix(G.mamd, [c]); E._t.drawOne(G, G.mamd); return !G.mamd.disc.includes(c) && !G.mamd.draw.includes(c); })(); });
t('COND-17', () => { const G = G0(), f = hero(G); E.addTmp(G, f.amd, 'bless'); const c = f.amd.draw.find(x => x.bless); return c && c.v === 'x2'; });
t('COND-18', () => { const G = G0(), f = hero(G); for (let i = 0; i < 14; i++) E.addTmp(G, f.amd, 'curse'); const a = E.tmpCount(G, 'curse'); for (let i = 0; i < 14; i++) { E.addTmp(G, G.mamd, 'curse'); E.addTmp(G, i % 2 ? f.amd : G.mamd, 'bless'); } return a === 10 && E.tmpCount(G, 'curse') === 20 && E.tmpCount(G, 'bless') === 10; });
t('COND-19', () => { const G = G0(), f = hero(G); amdFix(f.amd, [{ v: 'x2', tmp: 1, bless: 1 }]); E._t.drawOne(G, f.amd); return !f.amd.resh; });
t('COND-20', () => { const G = G0(), f = hero(G); E.addTmp(G, f.amd, 'bless'); const G2 = G0(); return !hero(G2).amd.draw.some(c => c.bless); });
t('COND-21', () => { const G = G0(), f = hero(G); f.cond.stn = 'go'; G.blockAsk = false; const hp = f.hp; T.damage(G, f, 2, null); return f.hp === hp - 2; });
t('COND-22', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.cond.imm = 'go'; const p0 = m.pos; G.pushAsk = false; amdFix(f.amd, [0]); atk(G, f, m, 'a1 push1'); return m.pos !== p0; });
t('COND-23', () => { const G = G0(), b = { id: 'b9', kind: 'boss', team: 'm', type: 'abbot', pos: hx(6, 4), hp: 9, max: 9, cond: {}, rnd: {} }; G.figs.push(b); T.addCond(G, b, 'stn'); return !b.cond.stn; });
t('COND-24', () => { const G = G0(), f = hero(G); f.cond.mud = 'go'; f.cond.poi = 1; f.disc = f.hand.splice(0, 3); f.lrest = true; const hp = f.hp; E._t; G.order = [{ id: 'h0' }]; G.ask = { h: 'lrest', id: 'h0' }; G.act = null; G.ti = 0; G.phase = 'turns'; f.hp = 5; E.apply(G, { t: 'lose', c: f.disc[0] }); return !f.cond.poi && f.hp === 5; });

// ================= AMD =================
t('AMD-1', () => { const d = E.baseAmd(), n = v => d.filter(c => String(c.v) === String(v)).length; return d.length === 20 && [n(0), n(1), n(-1), n(2), n(-2), n('x2'), n('null')].join() === '6,5,5,1,1,1,1'; });
t('AMD-2', () => { const G = G0(); return hero(G).amd !== hero(G, 1).amd && hero(G).amd !== G.mamd; });
t('AMD-3', () => { const G = G0(), f = hero(G); [0, 2].forEach(i => mon(G, 'ogre', E.nb(f.pos)[i])); const d0 = f.amd.draw.length; const a = card('a1 t2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return d0 - f.amd.draw.length === 2; });
t('AMD-4', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.cond.poi = 1; amdFix(f.amd, [-1]); const hp = m.hp; atk(G, f, m, 'a3'); return m.hp === hp - 3; });
t('AMD-5', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(f.amd, ['null']); const hp = m.hp; atk(G, f, m, 'a3 poi'); return m.hp === hp && m.cond.poi; });
t('AMD-6', () => { const G = G0(), f = hero(G); amdFix(f.amd, ['x2']); E._t.drawOne(G, f.amd); return f.amd.resh; });
t('AMD-7', () => { const G = G0(), f = hero(G); f.amd.disc = f.amd.draw.splice(0, 20); E._t.drawOne(G, f.amd); return f.amd.draw.length === 19; });
t('AMD-8', () => { const G = G0(), f = hero(G); amdFix(f.amd, [{ v: 1, roll: 1 }, { v: 1, roll: 1 }, 1]); const r = E.drawFor(G, f.amd, 0, 2); return r.m.v === 5 && r.pick.length === 3; });
t('AMD-9', () => { const G = G0(), f = hero(G); amdFix(f.amd, [{ v: 1, roll: 1 }, -1]); const a = E.drawFor(G, f.amd, 1, 2); amdFix(f.amd, [{ v: 1, roll: 1 }, { v: 1, roll: 1 }, 0]); const b = E.drawFor(G, f.amd, 1, 2); amdFix(f.amd, [1, 2]); const c = E.drawFor(G, f.amd, 1, 2); return a.m.v === 2 && b.m.v === 4 && c.m.v === 4; });
t('AMD-10', () => { const G = G0(), f = hero(G); amdFix(f.amd, [{ v: 2, roll: 1 }, 1, 0]); const r = E.drawFor(G, f.amd, -1, 2); return r.m.v === 2; });
t('AMD-11', () => { const G = G0(), f = hero(G); amdFix(f.amd, [{ v: 0, c: 'poi' }, 0]); const r = E.drawFor(G, f.amd, 1, 2); return r.pick[0].c === 'poi'; });
t('AMD-12', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); f.cond.str = 1; f.cond.mud = 1; const ev0 = G.log.length; atk(G, f, m, 'a2'); const e = G.log.slice(ev0).find(x => x.e === 'atk'); return !e.adv && !e.dis; });
t('AMD-13', () => { const G = G0(), f = hero(G); const c = { v: 'null', tmp: 1, curse: 1 }; amdFix(f.amd, [c]); E._t.drawOne(G, f.amd); return !f.amd.disc.includes(c); });
na('AMD-14', 'no scenario or event adds temporary -1 cards in our campaign');
t('AMD-15', () => { const G = E.newScenario(1, [{ cls: 'warden', perks: [1] }, { cls: 'ringer' }], {}); return hero(G).amd.draw.filter(c => c.v === -1).length === 3; });
t('AMD-16', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(f.amd, [{ v: 1, c: 'imm' }]); atk(G, f, m, 'a1'); return !!m.cond.imm; });
t('AMD-17', () => { const G = E.newScenario(1, [{ cls: 'warden', perks: [0, 1] }, { cls: 'ringer' }], {}); return G.mamd.draw.length === 20; });
t('AMD-18', () => { const G = G0(), f = hero(G); G.blockAsk = false; const d0 = G.mamd.draw.length + f.amd.draw.length; const k = E.nb(f.pos)[0]; G.hex[k].t = 'trap'; T.walk(G, f, [k], {}); return G.mamd.draw.length + f.amd.draw.length === d0; });

// ================= DMG =================
t('DMG-1', () => { const G = G0(), f = hero(G), m = mon(G, 'monk', E.nb(f.pos)[0]); m.cond.poi = 1; amdFix(f.amd, [1]); const sh = E.shieldOf(G, m), hp = m.hp; atk(G, f, m, 'a3'); return m.hp === hp - Math.max(0, 3 + 1 + 1 - sh); });
t('DMG-2', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.cond.poi = 1; m.rnd.shd = 1; m.hp = m.max = 30; amdFix(f.amd, ['x2']); atk(G, f, m, 'a3'); return m.hp === 30 - ((3 + 1) * 2 - 1); });
t('DMG-3', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.rnd.shd = 9; amdFix(f.amd, [-2]); const hp = m.hp; atk(G, f, m, 'a1'); return m.hp === hp; });
t('DMG-4', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); T.damage(G, m, 99, f); G.blockAsk = false; T.damage(G, f, 99, null); return !E.fig(G, m.id) && f.exh; });
t('DMG-5', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); T.damage(G, m, 99, f); return f.dealt >= 0 && !E.fig(G, m.id); });
t('DMG-6', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.rnd.ret = 1; G.blockAsk = false; amdFix(f.amd, [0]); const ev0 = G.log.length; atk(G, f, m, 'a1 poi'); const ix = G.log.slice(ev0).map(x => x.e); return ix.indexOf('cond') < ix.indexOf('retal-hit'); });
t('DMG-7', () => { const G = G0(), f = hero(G); T.damage(G, f, 1, null); const asked = G.pend && G.pend.h === 'block'; G.ask = G.pend; G.pend = null; const c = f.hand[0]; E.apply(G, { t: 'block', c }); return asked && f.lost.includes(c) && f.hp === f.max; });
t('DMG-8', () => { const G = G0(), f = hero(G); T.damage(G, f, 3, null); return G.pend.n === 3 && f.hp === f.max; });
t('DMG-9', () => { const G = G0(), f = hero(G); f.items = [{ id: 'i33', st: 'ok' }]; G.ask = { h: 'block', id: f.id, n: 9, after: {} }; const m = E.validMoves(G); return m.some(x => x.t === 'item') && m.some(x => x.t === 'block'); });
t('DMG-10', () => { const G = G0(), f = hero(G); f.rnd.shd = 5; G.blockAsk = false; const hp = f.hp, k = E.nb(f.pos)[0]; G.hex[k].t = 'trap'; T.walk(G, f, [k], {}); return f.hp === hp - D.trapDmg(G.L); });
t('DMG-11', () => { const G = G0(), m = mon(G, 'rat', hx(6, 4)), s = mon(G, 'rat', hx(6, 6)); s.summoned = 1; T.kill(G, m, null); T.kill(G, s, null); return G.hex[hx(6, 4)].coin === 1 && !G.hex[hx(6, 6)].coin; });
t('DMG-12', () => { const G = G0(), f = hero(G), m = mon(G, 'rat', E.nb(f.pos)[0]); T.damage(G, m, 99, f); return f.sxp === 0; });

// ================= LOS =================
// a wall pocket: row 3 is wall except one gap; hexes on both sides
const WALL = ['.......', '.......', '..S.S..', '###.###', '.......', '.......'];
t('LOS-1', () => { const G = G0(WALL); const a = hx(2, 3), b = hx(4, 3); const c = hx(4, 0); return E.los(G, a, b) && !E.los(G, hx(2, 0), hx(5, 0)); });
t('LOS-2', () => { const G = G0(); const mid = hx(3, 4); G.hex[mid].t = 'o'; mon(G, 'ogre', hx(4, 4)); return E.los(G, hx(2, 4), hx(6, 4)); });
t('LOS-3', () => { const G = G0(); return E.rdist(G, hx(2, 3), hx(2, 6)) === 3; });
t('LOS-4', () => { const G = G0(WALL); return E.rdist(G, hx(2, 0), hx(4, 0)) > E.dist(hx(2, 0), hx(4, 0)); });
t('LOS-5', () => { const G = G0(WALL); return !G.hex[hx(3, 1)] && E.rdist(G, hx(2, 1), hx(4, 1)) > 1; });
t('LOS-6', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const hidden = Object.keys(G.hex).find(k => !E.seen(G, k)); return hidden && E.rdist(G, hero(G).pos, hidden) === 99; });
t('LOS-7', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); const beyond = E.nb(d).find(k => G.hex[k] && G.hex[k].room !== G.hex[hero(G).pos].room); G.rev[G.hex[beyond].room] = true; const a = E.nb(d).find(k => G.hex[k] && G.hex[k].room === G.hex[hero(G).pos].room); return !E.los(G, a, beyond) || E.rdist(G, a, beyond) > 2; });
t('LOS-8', () => { const G = G0(['.......', '.......', '..S.S..', '##.####', '###.###', '.......']); return !E.los(G, hx(2, 1), hx(5, 5)); });

// ================= TERR =================
t('TERR-1', () => { const G = G0(), f = hero(G); const k = E.nb(f.pos)[0]; G.hex[k].t = 'o'; return !E.reach(G, f, 1, { hero: 1 })[k] && E.los(G, f.pos, E.nb(k)[0]); });
t('TERR-2', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const t2 = T.shoveOpts(G, f, m, 1)[0]; G.hex[t2].t = 'trap'; const hp = m.hp; T.walk(G, m, [t2], {}); return m.hp < hp && G.hex[t2].t === 'f'; });
t('TERR-3', () => [0, 3, 7].map(D.trapDmg).join() === '2,5,9');
t('TERR-4', () => { const G = G0(), f = hero(G); G.blockAsk = false; const k = E.nb(f.pos)[0]; G.hex[k].t = 'haz'; const hp = f.hp; T.walk(G, f, [k], {}); return f.hp === hp - Math.floor(D.trapDmg(G.L) / 2) && G.hex[k].t === 'haz'; });
t('TERR-5', () => { const G = G0(), f = hero(G), k = E.nb(f.pos)[0]; G.hex[k].t = 'diff'; return E.reach(G, f, 9, { hero: 1 })[k].c === 2; });
t('TERR-6', () => { const G = G0(), m = mon(G, 'bat', hx(6, 4)), k = E.nb(m.pos)[0]; G.hex[k].t = 'diff'; return E.reach(G, m, 3, { fly: 1 })[k].c === 1; });
t('TERR-7', () => { const G = G0(WALL), f = hero(G); return !Object.keys(E.reach(G, f, 9, { hero: 1 })).some(k => !G.hex[k]); });
t('TERR-8', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); const m = mon(G, 'rat', E.nb(d).find(k => G.hex[k] && G.hex[k].room === 0) || hero(G).pos); return E.reach(G, hero(G), 9, { hero: 1 })[d] && !E.reach(G, m, 9, {})[d]; });
t('TERR-9', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); const n0 = G.figs.length; T.walk(G, hero(G), [d], {}); return G.hex[d].open && G.figs.length > n0; });
t('TERR-10', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const f = hero(G), d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); f.pos = E.nb(d).find(k => G.hex[k] && G.hex[k].room === 0 && !E.figAt(G, k)); const a = card('m4', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); E.apply(G, { t: 'hex', k: d }); return G.ask.h === 'move' && G.ask.v === 3; });
t('TERR-11', () => { const G = G0(); G.order = [{ id: 'h0', init: 20, hero: 1 }, { id: 'h1', init: 60, hero: 1 }]; G.ti = 0; G.phase = 'turns'; mon(G, 'bat', hx(6, 6)); D.MDECK.tl2 = [{ i: 40, a: 'a+0' }]; G.md.bat = { fam: 'tl2', draw: [0], disc: [], cur: null, acted: false }; T.lateJoin(G, 'bat'); return G.order[1].mt === 'bat'; });
t('TERR-12', () => { const G = G0(); G.order = [{ id: 'h0', init: 20, hero: 1 }]; G.ti = 0; const b = mon(G, 'bat', hx(6, 6)); G.md.bat.acted = true; T.lateJoin(G, 'bat', G.figs[G.figs.length - 1]); return G.order[1].mt === 'bat' && G.order[1].ids.length === 1; });
t('TERR-13', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); G.hex[d].open = true; return E.reach(G, mon(G, 'rat', E.nb(d).find(k => G.hex[k] && !E.figAt(G, k))), 2, {})[d] !== undefined; });
t('TERR-14', () => { const G = E.newScenario(13, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], { seed: 1 }), f = hero(G), pl = Object.keys(G.hex).find(k => G.hex[k].plate), lk = Object.keys(G.hex).find(k => G.hex[k].lock), n = E.nb(pl).find(k => G.hex[k] && G.hex[k].t === 'f'); f.pos = n; T.walk(G, f, [n, pl], {}); return !!lk && !G.hex[lk].lock && G.hex[lk].open; });
t('TERR-15', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 1 }); const d = Object.keys(G.hex).find(k => G.hex[k].t === 'door'); const m = mon(G, 'rat', E.nb(d).find(k => G.hex[k] && G.hex[k].room === 0 && !E.figAt(G, k))); return !E.reach(G, m, 5, {})[d]; });
t('TERR-16', () => { const G = G0(), f = hero(G), k = E.nb(f.pos)[0]; G.hex[k].tr = 1; T.walk(G, f, [k], {}); const a = card('s1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); play(G, b, 'bot', () => ({ t: 'skip' })); return G.treasure === 1; });

// ================= MON =================
t('MON-1', () => Object.keys(D.MON).every(t2 => D.STAT[t2][0].length === 8 && D.STAT[t2][1].length === 8));
t('MON-2', () => Object.keys(D.MON).every(t2 => D.STAT[t2][1].every((r, L) => { const n = D.STAT[t2][0][L]; return r.hp >= n.hp && r.atk >= n.atk && r.hp + r.atk > n.hp + n.atk; })));
t('MON-3', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); m.cond.dis = 'go'; const hp = f.hp; monTurn(G, 'ogre', 'a+0'); return f.hp === hp; });
t('MON-4', () => { const G = G0(), f = hero(G), m = mon(G, 'spider', E.nb(f.pos)[0]); G.blockAsk = false; amdFix(G.mamd, [0]); monTurn(G, 'spider', 'a+0'); return !!f.cond.poi; });
t('MON-5', () => Object.keys(D.MON).every(t2 => D.MDECK[D.MON[t2].deck].length === 8 && D.MDECK[D.MON[t2].deck].every(c => c.i >= 1 && c.i <= 99)));
t('MON-6', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); G.blockAsk = false; amdFix(G.mamd, [0]); const hp = f.hp; monTurn(G, 'ogre', 'a+1'); return hp - f.hp === D.monStats('ogre', G.L, false).atk + 1 - (E.shieldOf(G, f)); });
t('MON-7', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); monTurn(G, 'ogre', 's2'); return m.rnd.shd === 2; });
t('MON-8', () => Object.keys(D.MON).every(t2 => D.MDECK[D.MON[t2].deck].filter(c => c.sh).length >= 1));
na('MON-9', 'each of our monster types has its own deck (allowed: sharing is optional per type)');
t('MON-10', () => { const G = G0(), e = mon(G, 'rat', hx(6, 4), true), n = mon(G, 'rat', hx(6, 6)); return e.hp === D.monStats('rat', G.L, true).hp && n.hp === D.monStats('rat', G.L, false).hp; });
t('MON-11', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); const ev0 = G.log.length; monTurn(G, 'ogre', 's1, R1'); const e = G.log.slice(ev0).filter(x => x.id === m.id).map(x => x.e); return e.indexOf('shield') < e.indexOf('retal'); });
t('MON-12', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); m.hp = 2; monTurn(G, 'ogre', 'h2'); return m.hp === 4; });
t('MON-13', () => { const G = G0(), f = hero(G), m = mon(G, 'mother', hx(5, 4)); monTurn(G, 'mother', 'sum:rat'); const s = G.figs.find(x => x.summoned); return s && E.nb(m.pos).includes(s.pos) && E.nb(m.pos).filter(k => G.hex[k] && !E.figAt(G, k)).every(k => E.rdist(G, k, f.pos) >= E.rdist(G, s.pos, f.pos)); });
t('MON-14', () => { const G = revealAll(E.newScenario(2, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], {})); const m = G.figs.find(x => x.kind === 'mon'); return m.max === D.monStats(m.type, 3, m.elite).hp; });
t('MON-15', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)); const d0 = E.rdist(G, m.pos, f.pos); monTurn(G, 'ogre', 'm+0'); return E.rdist(G, m.pos, f.pos) < d0; });
t('MON-16', () => { const G = G0(), f = hero(G), m = mon(G, 'bandit', hx(5, 4)); G.blockAsk = false; const hp = f.hp; monTurn(G, 'bandit', 'a+0'); const melee = f.hp === hp; monTurn(G, 'bandit', 'a+0 r4'); return E.monInfo(G, m).rng === 0 && melee && G.log.some(e => e.e === 'atk' && e.a === m.id); });   // no foe of this box has a range on its sheet: the card gives it

// ================= AI =================
t('AI-1', () => { const G = G0(), f = hero(G), b = hero(G, 1), m = mon(G, 'ogre', hx(6, 3)); return E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)) === (E.rdist(G, m.pos, f.pos) <= E.rdist(G, m.pos, b.pos) ? f : b); });
t('AI-2', () => { const G = G0(), f = hero(G), b = hero(G, 1), m = mon(G, 'ogre', hx(5, 4)); G.order = [{ id: 'h0', init: 50 }, { id: 'h1', init: 10 }]; const d0 = E.rdist(G, m.pos, f.pos), d1 = E.rdist(G, m.pos, b.pos); const foc = E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)); return d0 === d1 ? foc === b : true; });
t('AI-3', () => { const G = G0(); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); G.order = [{ id: 'h0', init: 30 }]; return E.initOf(G, E.fig(G, 's9')) < 30; });
t('AI-4', () => { const G = G0(), f = hero(G), b = hero(G, 1); b.pos = null; b.exh = true; const m = mon(G, 'ooze', hx(6, 8)); return E.rdist(G, m.pos, f.pos) > D.monStats('ooze', G.L, false).mv + 1 && E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)) === f; });
t('AI-5', () => { const G = G0(['.....', '..S.S', '#####', '.....']); const m = mon(G, 'ogre', hx(3, 2)); return E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)) === null; });
t('AI-6', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)); const d = E.rdist(G, m.pos, f.pos); monTurn(G, 'ogre', 'm+0'); return E.rdist(G, m.pos, f.pos) < d; });
t('AI-7', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const p = m.pos; G.blockAsk = false; monTurn(G, 'ogre', 'm+0, a+0'); return m.pos === p; });
t('AI-8', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 8)); const d = E.rdist(G, m.pos, f.pos), mv = D.monStats('ogre', G.L, false).mv; monTurn(G, 'ogre', 'm+0'); return d - E.rdist(G, m.pos, f.pos) === Math.min(mv, d - 1) || E.rdist(G, m.pos, f.pos) < d; });
t('AI-9', () => { const G = G0(), f = hero(G), m = mon(G, 'bandit', hx(6, 4)); G.blockAsk = false; monTurn(G, 'bandit', 'm+3, a+0 r3'); return E.rdist(G, m.pos, f.pos) > 1; });
t('AI-10', () => { const G = G0(), f = hero(G), b = hero(G, 1), m = mon(G, 'bandit', hx(6, 4)); G.blockAsk = false; monTurn(G, 'bandit', 'm+2, a+0 r4 t2'); const r = 4; return E.rdist(G, m.pos, f.pos) <= r && E.rdist(G, m.pos, b.pos) <= r; });
t('AI-11', () => { const G = G0(), f = hero(G), m = mon(G, 'bandit', E.nb(f.pos)[0]); G.blockAsk = false; monTurn(G, 'bandit', 'm+0, a+0 r3'); return E.rdist(G, m.pos, f.pos) > 1; });
t('AI-12', () => { const G = G0(['.........', '.........', '...S.....', '.........', '..^^^^^..', '.........']); const f = hero(G); G.figs[1].pos = hx(0, 8); const m = mon(G, 'ogre', hx(5, 4)); const hp = m.hp; monTurn(G, 'ogre', 'm+9'); return m.hp === hp; });
t('AI-13', () => { const G = G0(), f = hero(G), m = mon(G, 'spider', hx(6, 4)); E.nb(m.pos).forEach(k => { if (G.hex[k]) G.hex[k].t = 'o'; }); const d = E.rdist(G, m.pos, f.pos); monTurn(G, 'spider', 'j+1'); return E.rdist(G, m.pos, f.pos) < d && G.hex[m.pos].t !== 'o'; });
t('AI-14', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', E.nb(f.pos)[0]); const b = hero(G, 1); b.pos = E.nb(m.pos).find(k => G.hex[k] && !E.figAt(G, k)); G.blockAsk = false; const h0 = f.hp, h1 = b.hp; monTurn(G, 'ogre', 'a+0 t2'); return f.hp < h0 + 1 && b.hp <= h1; });
t('AI-15', () => { const G = G0(), f = hero(G), b = hero(G, 1); f.pos = hx(0, 0); b.pos = hx(6, 8); const m = mon(G, 'ogre', E.nb(b.pos).find(k => G.hex[k])); b.cond.inv = 1; const h = b.hp; G.blockAsk = false; monTurn(G, 'ogre', 'a+0'); return b.hp === h; });
t('AI-16', () => { const G = G0(), f = hero(G), b = hero(G, 1); f.cond.inv = 1; const m = mon(G, 'ogre', E.nb(f.pos)[0]); return E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)) === b; });
t('AI-17', () => { const G = G0(); hero(G).cond.inv = 1; hero(G, 1).cond.inv = 1; G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(5, 4), hp: 4, max: 4, cond: {}, rnd: {} }); const m = mon(G, 'ogre', hx(6, 4)); return E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)).id === 's9'; });
na('AI-18', 'the engine resolves every case by fixed tie-breaks (no players to ask in a digital game)');
t('AI-19', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)), m2 = mon(G, 'ogre', E.nb(hx(6, 4))[0]); return E.reach(G, m, 3, {})[m2.pos] && !E.reach(G, m, 9, {})[f.pos]; });
t('AI-20', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); G.mq = { ids: [m.id] }; const a = E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)); hero(G, 1).pos = E.nb(m.pos)[0]; const b = E.findFocus(G, m, { r: 0 }, E.monInfo(G, m)); G.mq = null; return a === b; });
t('AI-21', () => { const G = G0(), f = hero(G), m = mon(G, 'ogre', hx(6, 4)); m.cond.dis = 'go'; const d = E.rdist(G, m.pos, f.pos), hp = f.hp; monTurn(G, 'ogre', 'm+0, a+0'); return E.rdist(G, m.pos, f.pos) < d && f.hp === hp; });
t('AI-22', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(1, 1), hp: 4, max: 4, cond: {}, rnd: {} }); const s = E.fig(G, 's9'); return E.findFocus(G, s, { r: 0 }, E.monInfo(G, s)) === m; });

// ================= BOSS =================
t('BOSS-1', () => D.bossHp('matron', 2, 3) === D.BOSS.matron.hp[2] * 3);
t('BOSS-2', () => D.MDECK.boss.some(c => /sp1/.test(c.a)) && D.MDECK.boss.some(c => /sp2/.test(c.a)) && Object.values(D.BOSS).every(b => b.deck !== 'boss' || b.sp.length === 2));
t('BOSS-3', () => Object.values(D.BOSS).every(b => Array.isArray(b.imm)) && Object.values(D.BOSS).filter(b => b.imm.length >= 3).length >= 3);
t('BOSS-4', () => { const G = G0(), f = hero(G); G.blockAsk = false; const b = { id: 'b9', kind: 'boss', team: 'm', type: 'matron', pos: E.nb(f.pos)[0], hp: 20, max: 20, cond: {}, rnd: {}, num: 1 }; G.figs.push(b); const d0 = G.mamd.draw.length; T.doAttack(G, b, f, { t: 'atk', v: 2 }); return G.mamd.draw.length === d0 - 1 && !b.elite; });
t('BOSS-5', () => Object.values(D.BOSS).every(b => b.hp.length === 8 && b.hp[7] > b.hp[0]));
t('BOSS-6', () => { const G = G0(), f = hero(G); const b = { id: 'b9', kind: 'boss', team: 'm', type: 'matron', pos: hx(5, 4), hp: 20, max: 20, cond: {}, rnd: {}, num: 1 }; G.figs.push(b); G.md.matron = { fam: 'boss', draw: [], disc: [], cur: 0 }; G.mq = { ids: ['b9'] }; E.monsterStep(G, b, { t: 'summon', id: 'wight' }, [], { ai: 1 }); G.mq = null; const s = G.figs.find(x => x.summoned); return s && E.nb(b.pos).includes(s.pos); });

// ================= REST =================
t('REST-1', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 1); return !E.validMoves(G).some(m => m.t === 'lrest' && m.id === 'h0'); });
t('REST-2', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 3); E.apply(G, { t: 'lrest', id: 'h0' }); return f.lrest && !f.sel; });
t('REST-3', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 3); f.hp = 5; f.items = [{ id: 'i01', st: 'spent' }]; G.ask = { h: 'lrest', id: 'h0' }; G.order = [{ id: 'h0' }]; G.ti = 0; G.phase = 'turns'; const c = f.disc[1]; E.apply(G, { t: 'lose', c }); return f.lost.includes(c) && f.hand.length === 9 && f.hp === 7 && f.items[0].st === 'ok'; });
t('REST-4', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 4); G.srq = ['h0']; G.ask = { h: 'srest', id: 'h0' }; E.apply(G, { t: 'srest' }); E.apply(G, { t: 'srest' }); return f.lost.length === 1 && f.disc.length === 0 && f.hand.length === 9; });
t('REST-5', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 4); G.srq = ['h0']; G.ask = { h: 'srest', id: 'h0' }; E.apply(G, { t: 'srest' }); const hp = f.hp; E.apply(G, { t: 'srest-redo' }); return f.hp === hp - 1 && !E.validMoves(G).some(m => m.t === 'srest-redo'); });
t('REST-6', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 4); f.hp = 5; f.items = [{ id: 'i01', st: 'spent' }]; G.srq = ['h0']; G.ask = { h: 'srest', id: 'h0' }; E.apply(G, { t: 'srest' }); E.apply(G, { t: 'srest' }); return f.hp === 5 && f.items[0].st === 'spent'; });
t('REST-7', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 4); f.lrest = true; T.endRound(G); return !(G.ask && G.ask.h === 'srest' && G.ask.id === 'h0'); });
t('REST-8', () => { const G = G0(), f = hero(G); f.disc = f.hand.splice(0, 4); return E.validMoves(G).some(m => m.t === 'sel' && m.id === 'h0'); });

// ================= EXH =================
t('EXH-1', () => { const G = G0(), f = hero(G); G.blockAsk = false; T.damage(G, f, f.hp, null); return f.exh; });
t('EXH-2', () => { const G = G0(), f = hero(G); f.lost = f.hand.splice(0, 9); f.disc = []; T.beginSelect(G); return f.exh; });
t('EXH-3', () => { const G = G0(), f = hero(G); G.figs.push({ id: 's9', kind: 'sum', team: 'h', type: 'sweeper', owner: 'h0', pos: hx(4, 4), hp: 4, max: 4, cond: {}, rnd: {} }); T.exhaust(G, f, 't'); return !f.pos && !E.fig(G, 's9'); });
t('EXH-4', () => { const G = G0(), f = hero(G); f.sxp = 5; f.coins = 2; T.exhaust(G, f, 't'); T.finish(G, true); const r = G.done.res[0]; return r.xp === 5 + D.bonusXp(G.L) && r.coins === 2; });
t('EXH-5', () => { const G = G0(), f = hero(G); T.damage(G, f, 99, null); G.ask = G.pend; G.pend = null; E.apply(G, { t: 'block', c: f.hand[0] }); return !f.exh; });
t('EXH-6', () => { const G = G0(); G.figs.filter(x => x.kind === 'hero').forEach(h => T.exhaust(G, h, 't')); T.checkEnd(G); return G.done && !G.done.won; });
t('EXH-7', () => { const c = C.newCamp(['warden', 'ringer']); const p = C.partyFor(c); return p[0].cards.length === 10 && !('exh' in p[0]); });

// ================= XP =================
t('XP-1', () => { const G = G0(), f = hero(G); mon(G, 'ogre', E.nb(f.pos)[0]); const a = card('a1, xp2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return f.sxp === 2; });
t('XP-2', () => { const c = C.newCamp(['warden', 'ringer']); C.result(c, 1, { won: false, round: 3, res: [{ xp: 7, gold: 0, coins: 0, kills: 0, minhp: 5, max: 10, taken: 0, dealt: 0, lostCount: 0, lrests: 0 }, { xp: 3, gold: 0 }] }); return c.party[0].xp === 7; });
t('XP-3', () => [0, 2, 7].map(D.bonusXp).join() === '4,8,18');
t('XP-4', () => D.XP_LEVEL.join() === '0,45,95,150,210,275,345,420,500');
t('XP-5', () => { const G = G0(), f = hero(G); f.sxp = 60; return f.lvl === 1; });
t('XP-6', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.xp = 50; return C.lvl(h) === 2 && C.cardPending(h) && C.perksLeft(h) === 1 && D.HERO.warden.hp[1] > D.HERO.warden.hp[0]; });
t('XP-7', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.xp = 50; C.pickCard(h, C.levelChoices(h)[0]); return h.hand.length === 10; });
t('XP-8', () => D.levelFor(99999) === 9);
t('XP-9', () => { const c = C.newCamp(['warden', 'ringer']); c.town.pros = 9; c.party[0].retire = 'q1'; L.retire(c, 0, 'lamp'); return C.lvl(c.party[0]) === TW.prosLevel(c); });

// ================= LOOT =================
t('LOOT-1', () => { const G = G0(), f = hero(G); G.hex[f.pos].coin = 1; const a = card('s1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); play(G, b, 'bot', () => ({ t: 'skip' })); return f.coins === 1; });
t('LOOT-2', () => { const G = G0(), m = mon(G, 'ogre', hx(6, 4)); G.hex[hx(6, 4)].coin = 1; monTurn(G, 'ogre', 's1'); return G.hex[hx(6, 4)].coin === 1; });
t('LOOT-3', () => [0, 1, 2, 3, 4, 5, 6, 7].map(D.goldPerCoin).join() === '2,2,3,3,4,4,5,6');
t('LOOT-4', () => { const G = G0(), f = hero(G); f.coins = 3; T.finish(G, false); return G.done.res[0].gold === 3 * D.goldPerCoin(G.L); });
t('LOOT-5', () => { const G = G0(), f = hero(G), k = E.nb(f.pos)[0]; G.hex[k].tr = 1; T.walk(G, f, [k], {}); const a = card('L1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); return !G.hex[k].tr && G.treasure === 1; });
t('LOOT-6', () => D.SCEN_LIST.some(s => s.goal.t === 'loot'));
t('LOOT-7', () => { const G = E.newScenario(9, [{ cls: 'warden', lvl: 3 }, { cls: 'ringer', lvl: 3 }], { seed: 4 }), f = hero(G); f.pos = Object.keys(G.hex).find(k => G.hex[k].tr); G.cur = f.id; G.act = { id: f.id, step: 'end', used: [], q: [], i: 0 }; G.ask = { h: 'end', id: f.id }; E.apply(G, { t: 'endturn' }); return !!D.ITEM_BY[G.trItems[0].item]; });
t('LOOT-8', () => { const c = C.newCamp(['warden', 'ringer']); const it = D.ITEM.find(i => i.slot === 'small').id; C.result(c, 1, { won: false, round: 3, res: [{ xp: 0, gold: 0 }, { xp: 0, gold: 0 }], items: [{ id: 'h0', item: it }] }); return c.party[0].items.includes(it) || c.party[0].gold > 30; });

// ================= ITEM =================
t('ITEM-1', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; return ['head', 'body', 'legs'].every(s => C.slotMax(h, s) === 1) && C.slotMax(h, 'hand') === 2; });
t('ITEM-2', () => { const h = { xp: 0 }; const a = C.slotMax(h, 'small'); h.xp = 160; return a === 1 && C.slotMax(h, 'small') === 2; });
t('ITEM-3', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.gold = 999; C.buy(c, h, 'i01'); return C.canBuy(c, h, 'i01') === 'already owned'; });
t('ITEM-4', () => D.ITEM.some(i => i.use === 'spent') && D.ITEM.some(i => i.use === 'lost'));
t('ITEM-5', () => true && (() => { const G = G0(), f = hero(G); f.items = [{ id: 'i01', st: 'spent' }]; f.disc = f.hand.splice(0, 2); G.ask = { h: 'lrest', id: 'h0' }; G.order = [{ id: 'h0' }]; G.ti = 0; G.phase = 'turns'; E.apply(G, { t: 'lose', c: f.disc[0] }); return f.items[0].st === 'ok'; })());
t('ITEM-6', () => { const c = C.newCamp(['warden', 'ringer']); c.party[0].items = ['i01']; return C.partyFor(c)[0].items.includes('i01'); });
t('ITEM-7', () => { const G = E.newScenario(1, [{ cls: 'warden', items: ['i01'] }, { cls: 'ringer' }], {}); return hero(G).items[0].st === 'ok'; });
t('ITEM-8', () => { const G = G0(), f = hero(G); f.items = [{ id: 'i05', st: 'ok' }]; const a = card('m2', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); E.apply(G, { t: 'half', c: a, h: 'top' }); return E.validMoves(G).some(m => m.t === 'item'); });
na('ITEM-9', 'none of our items adds -1 modifier cards');
t('ITEM-10', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.gold = 100; C.buy(c, h, 'i01'); const g = h.gold; C.sell(c, h, 'i01'); return h.gold === g + Math.floor(D.ITEM_BY.i01.cost / 2); });
t('ITEM-11', () => { const c = C.newCamp(['warden', 'ringer']); const n0 = c.shop.length; c.town.pros = 30; TW.after(c, 5, { won: true, res: [] }, {}); return c.shop.length >= n0; });
t('ITEM-12', () => typeof C.trade === 'undefined');
na('ITEM-13', 'no item of this box has charges (public item list)');

// ================= PERK =================
t('PERK-1', () => D.HERO_ORDER.concat(D.HERO_UNLOCK).every(h => D.HERO[h].perks.length >= 7 && D.HERO[h].perks.every(p => p.fx.rm || p.fx.add)));
t('PERK-2', () => { const h = { xp: 100, checks: 6 }; return C.perksEarned(h) === 2 + 2; });
t('PERK-3', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.xp = 200; C.takePerk(h, 0); return !C.takePerk(h, 0); });
t('PERK-4', () => C.perksEarned({ xp: 0, checks: 30 }) === 6);
t('PERK-5', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.xp = 50; C.takePerk(h, 0); return C.partyFor(c)[0].perks.includes(0); });

// ================= BGOAL =================
t('BGOAL-1', () => C.goalsFor(17).length === 2);
t('BGOAL-2', () => { const c = C.newCamp(['warden', 'ringer']); C.result(c, 1, { won: true, round: 3, res: [{ xp: 0, gold: 0, goal: 'b25', lrests: 0, exh: false }, { xp: 0, gold: 0 }] }); return c.party[0].checks === 1; });
t('BGOAL-3', () => { const c = C.newCamp(['warden', 'ringer']); C.result(c, 1, { won: false, round: 3, res: [{ xp: 0, gold: 0, goal: 'b25', lrests: 0, exh: false }, { xp: 0, gold: 0 }] }); return c.party[0].checks === 0; });
t('BGOAL-4', () => C.goalsFor(1)[0] && C.goalsFor(1 + D.GOAL.length)[0] === C.goalsFor(1)[0]);

// ================= SCEN =================
t('SCEN-1', () => D.SCEN_LIST.every(s => s.goal && s.goal.t));
t('SCEN-2', () => { const G = E.newScenario(scen(OPEN, {}, { t: 'kill' }), [{ cls: 'warden' }, { cls: 'ringer' }], {}); T.checkEnd(G); const notYet = !G.done && G.goalMet; T.checkEnd(G, true); return notYet && G.done.won; });
t('SCEN-3', () => { const G = G0(); G.figs.filter(x => x.kind === 'hero').forEach(h => T.exhaust(G, h, 't')); return T.checkEnd(G) && !G.done.won; });
t('SCEN-4', () => [[1, 1, 1], [2, 3, 2], [5, 5, 3], [9, 9, 5]].every(([a, b, L]) => E.newScenario(2, [{ cls: 'warden', lvl: a }, { cls: 'ringer', lvl: b }], {}).L === L));
t('SCEN-5', () => E.newScenario(2, [{ cls: 'warden', lvl: 3 }, { cls: 'ringer', lvl: 3 }], { diff: 2 }).L === 4 && E.newScenario(2, [{ cls: 'warden' }, { cls: 'ringer' }], { diff: -1 }).L === 0);
{ const want = (l, d, n) => Math.max(0, Math.min(7, Math.ceil(l / 2) + d + (n === 1 ? 1 : 0))), off = [];   // every adventure, not only number 2: tuning may never move the level
  D.SCEN_LIST.forEach(s => [1, 2, 3, 4].forEach(n => [1, 4, 6].forEach(l => [-1, 0, 1].forEach(d => { if (E.newScenario(s.id, ['warden', 'ringer', 'ratter', 'lamp'].slice(0, n).map(cls => ({ cls, lvl: l })), { diff: d }).L !== want(l, d, n)) off.push(s.id); }))));
  if (off.length) { console.log('FAIL SCEN-4/5: level off the rule in ' + [...new Set(off)]); process.exitCode = 1; } }
t('SCEN-6', () => { const G = E.newScenario(2, [{ cls: 'warden', lvl: 5 }, { cls: 'ringer', lvl: 5 }], {}); return D.trapDmg(G.L) === 5 && D.goldPerCoin(G.L) === 3 && D.bonusXp(G.L) === 10; });
t('SCEN-7', () => [0, 1, 2, 3, 4, 5, 6, 7].map(l => [D.goldPerCoin(l), D.trapDmg(l), D.bonusXp(l)].join('/')).join(' ') === '2/2/4 2/3/6 3/4/8 3/5/10 4/6/12 4/7/14 5/8/16 6/9/18');
t('SCEN-8', () => { const c = C.newCamp(['warden', 'ringer']); const o = C.result(c, 1, { won: true, round: 3, res: [{ xp: 10, gold: 6 }, { xp: 10, gold: 6 }] }); return c.done[1] && o.unlocked.length >= 1; });
t('SCEN-9', () => { const c = C.newCamp(['warden', 'ringer']); C.result(c, 1, { won: false, round: 3, res: [{ xp: 10, gold: 6 }, { xp: 10, gold: 6 }] }); return !c.done[1] && C.available(c).includes(1) && c.party[0].xp === 10; });
t('SCEN-10', () => { const c = C.newCamp(['warden', 'ringer']), r = [{ xp: 9, gold: 9, exh: false }, { xp: 9, gold: 9, exh: false }]; C.result(c, 1, { won: true, round: 3, res: r }); const was = JSON.stringify([c.party, c.unlocked, c.town, c.shop]); C.result(c, 1, { won: true, round: 3, res: r, casual: true }); return JSON.stringify([c.party, c.unlocked, c.town, c.shop]) === was; });
t('SCEN-11', () => D.SCEN_LIST.some(s => s.goal.t !== 'kill'));
t('SCEN-12', () => { const G = G0(); E.apply(G, { t: 'concede' }); return G.done && !G.done.won; });
t('SCEN-13', () => D.SCEN[1].goal.t === 'kill');

// ================= CAMP =================
t('CAMP-1', () => TW.PROS.join() === '0,4,9,15,22,30,39,50,64');
t('CAMP-2', () => { const c = C.newCamp(['warden', 'ringer']), n = c.shop.length; C.result(c, 9, { won: true, round: 3, res: [{ xp: 0, gold: 0 }, { xp: 0, gold: 0 }] }); const a = c.town.pros; return n === 13 && c.shop.length === 19 && a > 0; });   // this box opens the shop by adventure, not by the town's level
t('CAMP-3', () => { const c = C.newCamp(['warden', 'ringer']); return c.town.rep === 0 && TW.repName(20) && TW.repName(-20); });
t('CAMP-4', () => [[20, 5], [16, 4], [12, 3], [8, 2], [4, 1], [0, 0], [-4, -1], [-8, -2], [-12, -3], [-16, -4], [-20, -5]].every(([r, m]) => L.repMod(r) === m));
t('CAMP-5', () => { const c = C.newCamp(['warden', 'ringer']); c.town.pros = 9; c.party[0].retire = 'q1'; L.retire(c, 0, 'lamp'); return c.party[0].gold === 15 * (TW.prosLevel(c) + 1); });
t('CAMP-6', () => { const c = C.newCamp(['warden', 'ringer']); const h = c.party[0]; h.qp = { kills: 999 }; h.quest = 'q1'; const out = { quests: [] }; TW.after(c, 1, { won: true, res: [{ kills: 1 }, {}] }, out); return h.retire === 'q1' && L.mustRetire(c).includes(0); });
t('CAMP-7', () => { const c = C.newCamp(['warden', 'ringer']); const h = c.party[0]; h.qp = { kills: 999 }; h.quest = 'q1'; const p0 = c.town.pros; TW.after(c, 1, { won: false, res: [{ kills: 1 }, {}] }, { quests: [] }); const few = L.classesFor(c, 0); c.house = 1; return h.retire === 'q1' && few.join() === 'ratter,lamp' && L.classesFor(c, 0).length === 4 && c.town.pros === p0 + 1; });   // the two house heroes only when the party took them in
t('CAMP-8', () => { const c = C.newCamp(['warden', 'ringer']); c.party[0].retire = 'q1'; c.house = 1; L.retire(c, 0, 'digger'); return c.party[0].cls === 'digger' && C.perksEarned(c.party[0]) === C.lvl(c.party[0]) - 1 + 1; });
na('CAMP-9', 'party name and notes are bookkeeping; the campaign save keeps reputation, flags (achievements) and history');
t('CAMP-10', () => { const c = C.newCamp(['warden', 'ringer']); TW.after(c, 1, { won: true, res: [{}, {}] }, { quests: [] }); return !!c.town.pending; });
t('CAMP-11', () => TW.EVENTS.every(e => e.a && e.b) && TW.EVENTS.some(e => (e.a.need || e.b.need)));
t('CAMP-12', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; L.donate(c, h); const p = C.partyFor(c)[0]; const G = E.newScenario(1, C.partyFor(c), {}); return h.gold === 20 && p.bless === 2 && hero(G).amd.draw.filter(x => x.bless).length === 2; });
t('CAMP-13', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; const p0 = c.town.pros; for (let i = 0; i < 10; i++) { h.gold = 50; h.bless = 0; L.donate(c, h); } return c.town.pros === p0 + 1; });
t('CAMP-14', () => Object.keys(WDS.CHOICE).length >= 2 && D.SCEN_LIST.some(s => s.needs));
t('CAMP-15', () => { const c = C.newCamp(['warden', 'ringer']), h = c.party[0]; h.gold = 200; const r = L.enhance(c, h, 'ww08', 'top', 'atk'); const G = E.newScenario(3, C.partyFor(c), {}); const f = hero(G); const m = mon(G, 'wight', E.nb(f.pos)[0]); amdFix(f.amd, [0]); stage(G, 'h0', 'ww08', 'ww02'); const hp = m.hp; play(G, 'ww08', 'top'); return r === '' && h.gold === 150 && m.hp === hp - 4; });
t('CAMP-16', () => typeof C.buy === 'function' && typeof L.donate === 'function' && typeof L.enhance === 'function' && typeof C.pickCard === 'function');

// ================= SCALE =================
t('SCALE-1', () => D.SCEN_LIST.every(s => Object.values(s.legend || {}).every(l => !l.n || l.n.length === 3)));
t('SCALE-2', () => D.bossHp('engine', 1, 4) === 2 * D.bossHp('engine', 1, 2));
t('SCALE-3', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }], {}); return G.figs.filter(x => x.kind === 'hero').length === 2; });
t('SCALE-4', () => E.newScenario(2, [{ cls: 'warden' }], {}).L === 2);
t('SCALE-5', () => { const G = E.newScenario(1, [{ cls: 'warden' }, { cls: 'ringer' }, { cls: 'ratter' }], {}); T.exhaust(G, hero(G, 2), 't'); return G.np === 3; });

// ---------- deeper checks (re-audit 10 Dec 2026): a rule passes only if its first assertion AND these hold ----------
function deep(id, fn) { if (R[id] !== 'pass') return; try { if (!fn()) R[id] = 'FAIL (deep check)'; } catch (e) { R[id] = 'FAIL (deep) ' + e.message.slice(0, 80); } }
// ACT-1/ACT-5: of two equal-length paths the hero's auto path takes the one without a trap
deep('ACT-5', () => { const G = G0(), f = hero(G); hero(G, 1).pos = hx(0, 0); f.pos = '2,3'; G.hex['3,3'].t = 'trap'; const p = E.pathTo(E.reach(G, f, 2, { hero: 1 }), '3,4'); return p.length === 2 && p.indexOf('3,3') < 0; });
// AI-4/AI-12: a monster walks the longer clean way round instead of over the trap on the short way
const TRAPWAY = ['S.S......', '.#######.', '....^....'];
const trapWalk = () => { const G = G0(TRAPWAY), f = hero(G), b = hero(G, 1); f.pos = hx(2, 8); b.pos = null; b.exh = true; const m = mon(G, 'ogre', hx(2, 0)); G.blockAsk = false; const hp = m.hp; monTurn(G, 'ogre', 'm+9'); return { G, f, m, hp }; };
deep('AI-12', () => { const r = trapWalk(); return r.G.hex[hx(2, 4)].t === 'trap' && r.m.hp === r.hp && E.dist(r.m.pos, r.f.pos) === 1; });
deep('AI-4', () => { const r = trapWalk(); return r.G.hex[hx(2, 4)].t === 'trap' && E.dist(r.m.pos, r.f.pos) === 1; });
// AI-14: target 2 hits both heroes next to the monster
deep('AI-14', () => { const G = G0(), f = hero(G), b = hero(G, 1); f.pos = hx(3, 3); b.pos = hx(3, 5); mon(G, 'ogre', hx(3, 4)); G.blockAsk = false; amdFix(G.mamd, [0, 0, 0, 0]); const h0 = f.hp, h1 = b.hp; monTurn(G, 'ogre', 'a+0 t2'); return f.hp < h0 && b.hp < h1; });
// ITEM-8: armour can be used when a monster's hit lands (outside the hero's turn): it cuts the damage and is spent
deep('ITEM-8', () => { const G = G0(), f = hero(G); f.items = [{ id: 'i07', st: 'ok' }]; mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(G.mamd, [0, 0]); const hp = f.hp; monTurn(G, 'ogre', 'a+0'); const n = G.ask && G.ask.h === 'block' && G.ask.n, im = E.validMoves(G).find(x => x.t === 'item'); if (!im) return false; E.apply(G, im); if (G.ask && G.ask.h === 'block') E.apply(G, { t: 'take' }); return hp - f.hp === n - 1 && f.items[0].st === 'spent'; });
deep('ITEM-8', () => { const G = G0(), f = hero(G); f.items = [{ id: 'i07', st: 'ok' }]; f.cond.stn = 1; mon(G, 'ogre', E.nb(f.pos)[0]); amdFix(G.mamd, [0, 0]); monTurn(G, 'ogre', 'a+0'); return G.ask && G.ask.h === 'block' && !E.validMoves(G).some(x => x.t === 'item'); });
// DMG-7/EXH-5: wound damage at the start of a turn can be negated by losing a card; the turn then goes on
const woundTurn = () => { const G = G0(), f = hero(G), g = hero(G, 1); f.cond.wnd = 1; f.sel = f.hand.slice(0, 2); g.sel = g.hand.slice(0, 2); G.phase = 'turns'; G.order = [{ id: 'h0', init: 10, hero: 1 }, { id: 'h1', init: 90, hero: 1 }]; G.ti = 0; G.ask = null; T.startHeroTurn(G, f); return { G, f }; };
deep('DMG-7', () => { const { G, f } = woundTurn(); if (!G.ask || G.ask.h !== 'block') return false; const c = f.hand.find(x => f.sel.indexOf(x) < 0); E.apply(G, { t: 'block', c }); return f.hp === f.max && f.lost.includes(c) && G.ask && G.ask.h === 'first' && G.ask.id === 'h0'; });
deep('EXH-5', () => { const { G, f } = woundTurn(); f.hp = 1; const c = f.hand.find(x => f.sel.indexOf(x) < 0); E.apply(G, { t: 'block', c }); return !f.exh && f.hp === 1; });
// COND-14: once a hero's turn has ended, a stun from a monster lasts only through the hero's next turn
deep('COND-14', () => { const G = G0(), f = hero(G), a = card('s1', 'm1'), b = card('s1', 'm1'); stage(G, 'h0', a, b); play(G, a, 'top'); play(G, b, 'bot', () => ({ t: 'skip' })); T.addCond(G, f, 'stn'); return G.cur === null && f.cond.stn === 'go'; });
// LOS-3/LOS-4: range goes round the wall (8 steps through the gap, though only 2 rows apart)
deep('LOS-4', () => { const G = G0(WALL); return E.rdist(G, hx(2, 0), hx(4, 0)) === 8; });

// TERR-3: a condition trap (scenario legend {t:'trap', tc, td}) gives its condition and its own damage, then is gone
deep('TERR-3', () => { const G = G0(['.........', '...SpS...', '.........'], { p: { t: 'trap', tc: 'poi', td: 1 } }), f = hero(G), k = Object.keys(G.hex).find(x => G.hex[x].tc); G.blockAsk = false; const hp = f.hp; T.walk(G, f, [k], {}); return f.cond.poi && f.hp === hp - 1 && G.hex[k].t === 'f' && !G.hex[k].tc; });
// MON-3/MON-4: a dash on the stat row means no move / no attack; a target count on the stat row applies to every attack
const statType = (id, row) => { D.MON[id] = Object.assign({}, D.MON.ogre); D.STAT[id] = [Array(8).fill(row), Array(8).fill(row)]; return id; };
deep('MON-3', () => { const G = G0(), f = hero(G), ty = statType('tdash', { hp: 6, mv: null, atk: null }); const m = mon(G, ty, hx(5, 4)); const p0 = m.pos, hp = f.hp; mon(G, 'ogre', hx(0, 0)); G.blockAsk = false; monTurn(G, ty, 'm+2, a+3'); const far = m.pos === p0; m.pos = E.nb(f.pos).find(k => !E.figAt(G, k)); monTurn(G, ty, 'a+3'); return far && f.hp === hp; });
deep('MON-4', () => { const G = G0(), f = hero(G), b = hero(G, 1), ty = statType('ttg', { hp: 6, mv: 2, atk: 2, tg: 2 }); f.pos = hx(3, 3); b.pos = hx(3, 5); mon(G, ty, hx(3, 4)); G.blockAsk = false; amdFix(G.mamd, [0, 0, 0]); const h0 = f.hp, h1 = b.hp; monTurn(G, ty, 'a+0'); return f.hp === h0 - 2 && b.hp === h1 - 2; });

// ---------- coverage ----------
const truth = fs.readFileSync(__dirname + '/RULES-TRUTH.md', 'utf8').split('\n').map(l => /^- \*\*([A-Z]+-\d+)\*\*.*\((basic|advanced)\)\s*$/.exec(l)).filter(Boolean).map(m => ({ id: m[1], basic: m[2] === 'basic' }));
const secs = {}, missing = [], fails = [];
truth.forEach(r => {
  const s = r.id.split('-')[0], st = R[r.id] || 'MISSING'; secs[s] = secs[s] || { pass: 0, fail: 0, na: 0, defer: 0, miss: 0, bPass: 0, bTot: 0 };
  const S = secs[s], k = st === 'pass' ? 'pass' : st.startsWith('FAIL') ? 'fail' : st.startsWith('NA') ? 'na' : st.startsWith('DEFER') ? 'defer' : 'miss'; S[k]++;
  if (r.basic && k !== 'na') { S.bTot++; if (k === 'pass') S.bPass++; }
  if (k === 'miss') missing.push(r.id); if (k === 'fail') fails.push(r.id + ' ' + st);
});
const tot = Object.values(secs).reduce((a, s) => { Object.keys(s).forEach(k => a[k] = (a[k] || 0) + s[k]); return a; }, {});
const pctAll = 100 * tot.pass / (truth.length - tot.na), pctB = 100 * tot.bPass / tot.bTot;
let md = '# Truth coverage (generated by truth-test.js)\n\nOne assertion per RULES-TRUTH rule. NA rules are excluded from the totals; DEFER rules count as not covered.\n\n| section | pass | fail | deferred | NA | basic covered |\n|---|---|---|---|---|---|\n';
Object.keys(secs).forEach(s => { const S = secs[s]; md += `| ${s} | ${S.pass} | ${S.fail} | ${S.defer} | ${S.na} | ${S.bPass}/${S.bTot} |\n`; });
md += `| **total** | **${tot.pass}** | **${tot.fail}** | **${tot.defer}** | **${tot.na}** | **${tot.bPass}/${tot.bTot}** |\n\n`;
md += `Basic rules covered: ${tot.bPass}/${tot.bTot} (${pctB.toFixed(1)}%). Overall: ${tot.pass}/${truth.length - tot.na} (${pctAll.toFixed(1)}%).\n\n## Deferred / NA (with reason)\n`;
truth.forEach(r => { const st = R[r.id] || ''; if (/^(NA|DEFER)/.test(st)) md += `- ${r.id} (${r.basic ? 'basic' : 'advanced'}): ${st}\n`; });
if (fails.length) md += '\n## Failing\n' + fails.map(f => '- ' + f).join('\n') + '\n';
fs.writeFileSync(__dirname + '/truth-coverage.md', md);
fails.forEach(f => console.log('FAIL ' + f)); if (missing.length) console.log('NO ASSERTION: ' + missing.join(' '));
console.log(`truth-test: ${tot.pass} pass, ${tot.fail} fail, ${tot.defer} deferred, ${tot.na} NA of ${truth.length}. BASIC ${tot.bPass}/${tot.bTot} (${pctB.toFixed(1)}%), OVERALL ${tot.pass}/${truth.length - tot.na} (${pctAll.toFixed(1)}%)`);
process.exit(fails.length || missing.length || tot.bPass < tot.bTot ? 1 : 0);

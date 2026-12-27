// Wickdeep rules test: component counts (COMPONENTS.md) + one check per key rule (RULES-CHECKLIST.md) + headless test games.
// node rules-test.js   (QUICK=1: fewer test games)
global.window = global;
const store = {}; global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
['data', 'scen', 'foes', 'gear', 'cards', 'heroes2', 'pub', 'regions', 'tune', 'story', 'craft', 'pubrules', 'walls', 'engine', 'ai', 'camp'].forEach(f => require('./src/' + f + '.js'));
const D = WDD, E = WD, AI = WDAI, C = WDC;
let pass = 0, fail = 0;
function ok(name, cond, why) { if (cond) pass++; else { fail++; console.log('FAIL ' + name + (why ? ': ' + why : '')); } }
function eq(name, a, b) { ok(name, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) + ' != ' + JSON.stringify(b)); }
function mk(sc, party, seed) { const G = E.newScenario(sc || 1, party || [{ cls: 'warden' }, { cls: 'ringer' }], { seed: seed || 11 }); Object.values(G.hex).forEach(h => { if (h.ob && h.ob.t === 'candle') h.ob.lit = 0; }); return G; }   // plain ground: a lit candle would add 1 (test/regions.test.js covers that)
function doorOf(G) { return Object.keys(G.hex).find(k => G.hex[k].t === 'door'); }
function insideDoor(G) { const d = doorOf(G), r0 = G.hex[G.starts[0]].room; return E.nb(d).find(k => G.hex[k] && G.hex[k].room === r0 && G.hex[k].t !== 'o'); }
function outsideDoor(G) { const d = doorOf(G), r0 = G.hex[G.starts[0]].room; return E.nb(d).find(k => G.hex[k] && G.hex[k].room !== r0 && G.hex[k].t !== 'o'); }
function toHero(G, id) { while (G.ask && G.ask.id !== id && !G.done) E.apply(G, AI.choose(G)); }
function selAll(G, pick) { while (G.ask && G.ask.h === 'sel') { const id = E.validMoves(G)[0].id, f = E.fig(G, id); E.apply(G, pick ? pick(f) : { t: 'sel', id, cards: f.hand.slice(0, 2) }); } }

// ---------- components ----------
eq('4 starting heroes + 2 unlockable', [D.HERO_ORDER.length, D.HERO_UNLOCK.length, Object.keys(D.HERO).length], [4, 2, 6]);
eq('hand sizes', D.HERO_ORDER.map(h => D.HERO[h].hand), [10, 10, 9, 11]);
eq('HP curves', D.HERO_ORDER.map(h => D.HERO[h].hp.join(',')), ['10,12,14,16,18,20,22,24,26', '8,9,11,12,14,15,17,18,20', '8,9,11,12,14,15,17,18,20', '6,7,8,9,10,11,12,13,14']);
D.HERO_ORDER.concat(D.HERO_UNLOCK).forEach(h => {
  const H = D.HERO[h], by = l => H.cards.filter(c => c[2] === l).length;
  eq(h + ' level-1 cards = hand size', by('1'), H.hand);
  eq(h + ' 3 level-X cards', by('X'), 3);
  const pub = D.HERO_ORDER.includes(h);   // published: six 'A' and two 'B' cards for the opening, and one level 5 card that is in no public list (rules-notes.md)
  for (let l = 2; l <= 9; l++) eq(h + ' cards at level ' + l, by(l), pub && l === 5 ? 1 : 2);
  eq(h + ' opening cards', [by('A'), by('B')], pub ? [6, 2] : [0, 0]);
  eq(h + ' card total', H.cards.length, H.hand + 19 + (pub ? 7 : 0));
  ok(h + ' initiatives 1..99', H.cards.every(c => (c[3] >= 1 || c[0] === 'rc11') && c[3] <= 99));   // rc11: 0 in the public list
  ok(h + ' perks >= 7', H.perks.length >= 7);
  H.cards.forEach(c => { [c[4], c[5]].forEach(t => ok('card parses ' + c[0], E.parse(t).every(a => a.t !== '?'), t)); });
});
const KIN = Object.keys(D.MON).filter(t => D.MON[t].of), SMALL = ['bandit0', 'bandit1', 'acolyte1', 'spider1'];
eq('13 monster types, and 4 variants for the road', [Object.keys(D.MON).length - KIN.length, KIN.length], [13, 4]);
Object.keys(D.MON).forEach(t => { eq(t + ' has its own 8-card deck', D.MDECK[D.MON[t].deck].length, 8); ok(t + ' deck is its own, a variant draws from its kind', D.MON[t].deck === t || D.MON[t].deck === D.MON[t].of); });
eq('4 bosses', Object.keys(D.BOSS).length, 4);
Object.keys(D.MDECK).filter(f => SMALL.indexOf(f) < 0).forEach(f => { eq('deck ' + f + ' has 8 cards', D.MDECK[f].length, 8); ok('deck ' + f + ' has reshuffle cards', D.MDECK[f].filter(c => c.sh).length >= 1); D.MDECK[f].forEach(c => ok('monster card parses ' + f, E.parse(c.a).every(a => a.t !== '?'), c.a)); });
eq('34 scenarios, ids 1 to 34', D.SCEN_LIST.map(s => s.id), Array.from({ length: 34 }, (_, i) => i + 1));
ok('eleven regions, each used, each with a rule', new Set(D.SCEN_LIST.map(s => s.reg)).size === 11 && D.SCEN_LIST.every(s => D.REGION[s.reg] && D.REGION[s.reg].rule));
ok('every scenario has a surprise, a place, a kind and a length', D.SCEN_LIST.every(s => s.ev && s.ev.length && s.place && s.kind && s.mins >= 20 && s.mins <= 40));
eq('4 boss scenarios', D.SCEN_LIST.filter(s => s.boss).length, 4);
eq('36 kinds of items, 52 cards', [D.ITEM.length, D.ITEM.reduce((a, x) => a + x.cnt, 0)], [36, 52]);
eq('32 hero goals', D.GOAL.length, 32);
const amd = E.baseAmd(), cnt = v => amd.filter(c => String(c.v) === String(v)).length;
eq('modifier deck 20 cards', amd.length, 20);
eq('modifier mix', [cnt(0), cnt(1), cnt(-1), cnt(2), cnt(-2), cnt('x2'), cnt('null')], [6, 5, 5, 1, 1, 1, 1]);
eq('6 elements', E.EL.length, 6);
eq('XP thresholds', D.XP_LEVEL, [0, 45, 95, 150, 210, 275, 345, 420, 500]);
eq('trap damage', [0, 3, 7].map(D.trapDmg), [2, 5, 9]);
eq('gold per coin', [0, 1, 2, 3, 4, 5, 6, 7].map(D.goldPerCoin), [2, 2, 3, 3, 4, 4, 5, 6]);
eq('bonus XP', [0, 2, 7].map(D.bonusXp), [4, 8, 18]);
// every scenario unlocks along some path (plain unlocks plus choice branches)
const reach = {}; D.OPEN.forEach(i => { reach[i] = 1; }); let grew = true; const opens = s => (s.unlock || []).concat(...Object.values(s.unlockIf || {}));
while (grew) { grew = false; D.SCEN_LIST.forEach(s => { if (reach[s.id]) opens(s).forEach(u => { if (!reach[u]) { reach[u] = 1; grew = true; } }); }); }
eq('all 34 scenarios reachable in the campaign', Object.keys(reach).length, 34);
ok('campaign branches', D.SCEN_LIST.filter(s => opens(s).length > 1).length >= 5);
ok('every objective type used', ['kill', 'reach', 'escape', 'loot', 'survive', 'objs', 'boss', 'escort', 'protect', 'light', 'hunt', 'free'].every(t => D.SCEN_LIST.some(s => s.goal.t === t)));
ok('every scenario has intro, outro, an opening line and a line per door (hold-outs have open doors)', D.SCEN_LIST.every(s => s.intro.length && s.outro.length && s.lines && s.lines.start.length && (/survive|protect/.test(s.goal.t) || E.parseMap(s, 2).rooms < 2 || s.lines.door.length)));
ok('eight story choices with flags', Object.keys(WDS.CHOICE).length === 9 && new Set([].concat(...Object.values(WDS.CHOICE).map(c => c.opts.map(o => o.flag)))).size === 17 && D.SCEN_LIST.filter(s => s.needs).every(s => Object.values(WDS.CHOICE).some(c => c.opts.some(o => o.flag === s.needs))));

// ---------- rules ----------
let G = mk(1);
ok('round starts with card choice', G.ask.h === 'sel' && G.round === 1);
eq('heroes start with full hand', G.figs.filter(f => f.kind === 'hero').map(f => f.hand.length), [10, 10]);
// scenario level from party level: ceil(avg/2)
eq('scenario level', [E.newScenario(2, [{ cls: 'warden', lvl: 3 }, { cls: 'ringer', lvl: 4 }]).L, E.newScenario(2, [{ cls: 'warden', lvl: 1 }, { cls: 'ringer', lvl: 1 }]).L], [2, 1]);
{ const w = (s, n) => { const G = E.newScenario(s.id, D.HERO_ORDER.slice(0, n).map(c => ({ cls: c })), { seed: 1 }); return G.place.reduce((a, p) => a + (p.L.m ? D.monStats(p.L.m, G.L, p.elite).hp : 0) + (p.L.obj ? 4 + 2 * n : 0) + (p.kind === 'boss' ? 5 * n : 0), (s.goal.reinf || 0) * (n - 1) * (s.goal.n - 2) * 3); }, less = D.SCEN_LIST.filter(s => w(s, 4) <= w(s, 2)).map(s => s.id);
  ok('foes scale by party size: every scenario has more foe HP for 4 heroes than for 2 (reinforcements counted)', !less.length, less.join()); }
ok('elites at 4 heroes in scenario 1', E.parseMap(D.SCEN[1], 4).place.some(p => p.elite));
// initiative order: lowest card first; ties -> heroes before monsters
G = mk(1); selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww09', 'ww08'] : ['br10', 'br02'] }));
eq('initiative order', G.order.filter(o => o.id).map(o => o.id + ':' + o.init), ['h0:10', 'h1:18']);
ok('hero with lowest card acts first', G.ask.id === 'h0');
// top of one card forces bottom of the other
let opts = E.validMoves(G).filter(m => m.t === 'half');
ok('first half: any card, top or bottom', opts.some(m => m.c === 'ww09' && m.h === 'top') && opts.some(m => m.c === 'ww08' && m.h === 'bot'));
E.apply(G, { t: 'half', c: 'ww08', h: 'bot' });
while (G.ask && G.ask.h === 'move') E.apply(G, { t: 'skip' });
opts = E.validMoves(G).filter(m => m.t === 'half');
ok('second half must be the other card, other half', opts.length && opts.every(m => m.c === 'ww09' && m.h === 'top'), JSON.stringify(opts));
E.apply(G, { t: 'half', c: 'ww09', h: 'top' });
const h0 = E.fig(G, 'h0');
ok('played cards go to the played pile', h0.disc.indexOf('ww08') >= 0 && h0.disc.indexOf('ww09') >= 0);
// lost cards
G = mk(1); selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww03', 'ww01'] : ['br01', 'br02'] }));
toHero(G, 'h0');
E.apply(G, { t: 'half', c: 'ww03', h: 'top' });
let w = E.fig(G, 'h0'); ok('persistent card stays active', w.active.some(a => a.c === 'ww03') && w.pers.length === 1);
G = mk(1); selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww01', 'ww02'] : ['br06', 'br08'] }));
toHero(G, 'h1'); E.apply(G, { t: 'half', c: 'br08', h: 'top' }); while (G.ask && G.ask.h === 'target') E.apply(G, { t: 'skip' });
ok('a played LOST half is lost even if skipped', E.fig(G, 'h1').lost.indexOf('br08') >= 0);
G = mk(1); { const r0k = G.starts[2]; const adj = E.nb(r0k).find(k => G.hex[k] && !E.figAt(G, k) && G.hex[k].t === 'f'); G.figs.push({ id: 'mz', kind: 'mon', team: 'm', type: 'rat', pos: adj, hp: 30, max: 30, cond: {}, rnd: {}, num: 9 }); G.figs[1].pos = r0k; G.md.rat = G.md.rat || { fam: 'rat', draw: [0, 1, 2, 3, 4, 5, 6, 7], disc: [], cur: null, resh: false }; }
E.apply(G, { t: 'sel', id: 'h0', cards: ['ww01', 'ww02'] }); E.apply(G, { t: 'sel', id: 'h1', cards: ['br08', 'br04'] });
toHero(G, 'h1'); E.apply(G, { t: 'half', c: 'br08', h: 'top' }); if (G.ask.h === 'target') E.apply(G, { t: 'tgt', id: 'mz' });
ok('used LOST half goes to the lost pile', E.fig(G, 'h1').lost.indexOf('br08') >= 0 && (E.fig(G, 'mz') || { hp: 0 }).hp < 30);
// long rest
G = mk(1); let f0 = G.figs[0]; f0.disc = f0.hand.splice(0, 4); f0.hp = 5;
E.apply(G, { t: 'lrest', id: 'h0' }); E.apply(G, { t: 'sel', id: 'h1', cards: ['br01', 'br02'] });
ok('long rest has initiative 99', G.order.find(o => o.id === 'h0').init === 99);
while (G.ask && !(G.ask.h === 'lrest')) E.apply(G, AI.choose(G));
const lose = f0.disc[0]; E.apply(G, { t: 'lose', c: lose });
ok('long rest: lose chosen card, heal 2, hand back', f0.lost.indexOf(lose) >= 0 && f0.hp === 7 && f0.disc.length === 0 && f0.hand.length === 9);
// short rest
G = mk(1); f0 = G.figs[0]; f0.disc = f0.hand.splice(0, 5);
selAll(G); while (G.ask && G.ask.h !== 'srest') E.apply(G, AI.choose(G));
ok('short rest offered at end of round', G.ask && G.ask.h === 'srest');
const dBefore = f0.disc.length; E.apply(G, { t: 'srest' }); ok('short rest shows the random card first', G.ask.h === 'srest2');
const hpB = f0.hp; E.apply(G, { t: 'srest-redo' }); ok('swap costs 1 HP', f0.hp === hpB - 1);
E.apply(G, { t: 'srest' }); ok('short rest: one card lost, rest back', f0.lost.length === 1 && f0.disc.length === 0);
// exhaustion
G = mk(1); f0 = G.figs[0]; f0.lost = f0.hand.splice(0, 8); f0.disc = [];
for (let i = 0; i < 300 && !f0.exh && !G.done && G.round < 4; i++) E.apply(G, AI.choose(G));
ok('hero with 1 card and nothing to rest is exhausted', f0.exh === true);
// elements
G = mk(1); selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww08', 'ww05'] : ['br01', 'br02'] }));
toHero(G, 'h0');
E.apply(G, { t: 'half', c: 'ww05', h: 'top' }); while (G.ask && G.ask.h === 'target') E.apply(G, { t: 'skip' });
ok('infuse waits for the end of the turn', G.el.light === 0);
E.apply(G, { t: 'half', c: 'ww08', h: 'bot' }); while (G.ask && G.ask.h === 'move' && G.ask.id === 'h0') E.apply(G, { t: 'skip' });
ok('infused element is strong after the turn', G.el.light === 2);
while (G.ask && G.ask.h !== 'sel' && !G.done) E.apply(G, AI.choose(G));
ok('element wanes at round end', G.el.light === 1);
// consume
G = mk(1); G.el.light = 1; const a = E.parse('a2 r3 C:light:+2')[0]; const x = JSON.parse(JSON.stringify(a));
// direct consume via a hero half
selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww06', 'ww02'] : ['br01', 'br02'] }));
toHero(G, 'h0'); E.apply(G, { t: 'half', c: 'ww06', h: 'top' }); G.figs.push({ id: 'mq', kind: 'mon', team: 'm', type: 'wight', elite: false, pos: E.nb(G.figs[0].pos).find(k => G.hex[k] && !E.figAt(G, k) && G.hex[k].t === 'f'), hp: 9, max: 9, cond: {}, rnd: {}, num: 9 }); ok('ELEM-6 hero is asked whether to consume', G.ask && G.ask.h === 'consume'); E.apply(G, { t: 'consume' }); ok('consume uses the element', G.el.light === 0);
// modifier math
eq('x2 doubles', E.modValue([{ v: 'x2' }], 3).v, 6);
eq('miss is 0', E.modValue([{ v: 'null' }], 3).v, 0);
eq('rolling adds', E.modValue([{ v: 1, roll: 1 }, { v: 1 }], 3).v, 5);
eq('never below 0', E.modValue([{ v: -2 }], 1).v, 0);
// attack: poison +1, shield, pierce, advantage draws two
G = mk(1); f0 = G.figs[0];
const rat = { id: 'mr', kind: 'mon', team: 'm', type: 'ogre', elite: false, pos: '1,1', hp: 40, max: 40, cond: { poi: 1 }, rnd: {}, num: 1 }; G.figs.push(rat);
f0.amd.draw = [{ v: 0 }, { v: 0 }, { v: 0 }]; f0.amd.disc = []; G.ev = [];
// direct attack through the module internals: simulate with a hero half
G.ask = { h: 'target', id: 'h0', ids: ['mr'], a: { t: 'atk', v: 3, hits: [] }, left: 1 }; G.act = { id: 'h0', step: 'first', used: [], q: [{ t: 'atk', v: 3, hits: [] }], i: 0, cur: { c: 'ww01', h: 'top', did: false } }; f0.sel = ['ww01', 'ww02'];
E.apply(G, { t: 'tgt', id: 'mr' });
let atk = G.log.filter(e => e.e === 'atk').pop();
ok('poison adds 1 and the shield subtracts', atk && atk.base === 4 && atk.dmg === 4 - D.monStats('ogre', G.L, false).shd && atk.dmg < 4, JSON.stringify(atk));
G = mk(1); f0 = G.figs[0]; f0.cond.str = 'go'; f0.amd.draw = [{ v: 0 }, { v: -1 }, { v: 1 }]; const r2 = { id: 'm2', kind: 'mon', team: 'm', type: 'rat', elite: false, pos: '1,1', hp: 40, max: 40, cond: {}, rnd: {}, num: 1 }; G.figs.push(r2);
G.ask = { h: 'target', id: 'h0', ids: ['m2'], a: { t: 'atk', v: 2, hits: [] }, left: 1 }; G.act = { id: 'h0', step: 'first', used: [], q: [{ t: 'atk', v: 2, hits: [] }], i: 0, cur: { c: 'ww01', h: 'top', did: false } }; f0.sel = ['ww01', 'ww02'];
E.apply(G, { t: 'tgt', id: 'm2' }); atk = G.log.filter(e => e.e === 'atk').pop();
ok('strong: two cards, better counts', atk.adv && atk.other && atk.dmg === 3, JSON.stringify(atk));
// heal cures poison without healing
G = mk(1); f0 = G.figs[0]; f0.hp = 5; f0.cond.poi = 1; G.ask = { h: 'first', id: 'h0' }; f0.sel = ['ww02', 'ww01'];
G.act = { id: 'h0', step: 'first', used: [], q: [], i: 0 }; E.apply(G, { t: 'half', c: 'ww02', h: 'top' }); while (G.ask && G.ask.h === 'move') E.apply(G, { t: 'skip' });
ok('heal on a poisoned hero only cures', f0.hp === 5 && !f0.cond.poi);
// monster focus and ranged disadvantage
G = mk(1); const monk = { id: 'mm', kind: 'mon', team: 'm', type: 'wight', elite: false, pos: '6,0', hp: 9, max: 9, cond: {}, rnd: {}, num: 1 };
G.figs.push(monk); G.figs[0].pos = '4,1'; G.figs[1].pos = '1,1';
const foc = E.findFocus(G, monk, { r: 4 }, E.monInfo(G, monk)); ok('monster focus: least movement then closest', foc && foc.id === 'h0', foc && foc.id);
// door opens and spawns
G = mk(1); const before = G.figs.length; G.figs[0].pos = insideDoor(G); selAll(G); toHero(G, 'h0');
G.act.q = [{ t: 'move', v: 2 }]; G.act.i = 0; G.act.cur = { c: G.figs[0].sel[0], h: 'bot', did: false }; G.ask = { h: 'move', id: 'h0', v: 2, hexes: [doorOf(G)] };
E.apply(G, { t: 'hex', k: doorOf(G) });
ok('door opens, next room revealed and monsters appear', G.hex[doorOf(G)].open && G.figs.length > before);
// trap
G = mk(1); f0 = G.figs[0]; const tk = E.nb(f0.pos).find(k => G.hex[k] && G.hex[k].t === 'f' && !E.figAt(G, k)); G.hex[tk].t = 'trap'; const hp0 = f0.hp; selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww06', 'ww01'] : ['br09', 'br07'] })); toHero(G, 'h0'); const from = f0.pos;
G.act.q = [{ t: 'move', v: 1 }]; G.act.i = 0; G.act.cur = { c: f0.sel[0], h: 'bot', did: false }; f0.pos = from; G.ask = { h: 'move', id: 'h0', v: 1, hexes: [tk] };
E.apply(G, { t: 'hex', k: tk }); ok('DMG-7 trap damage may be negated with a card', G.ask && G.ask.h === 'block'); E.apply(G, { t: 'take' }); ok('trap deals 2+level then is gone', f0.hp === hp0 - D.trapDmg(G.L) && G.hex[tk].t === 'f');
// coin pickup at end of turn
G = mk(1); f0 = G.figs[0]; const coinHex = Object.keys(G.hex).find(k => G.hex[k].coin); f0.pos = coinHex; selAll(G, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww02', 'ww01'] : ['br01', 'br02'] })); toHero(G, 'h0');
E.apply(G, { t: 'half', c: 'ww02', h: 'top' }); E.apply(G, { t: 'half', c: 'ww01', h: 'bot' }); while (G.ask && G.ask.h === 'move' && G.ask.id === 'h0') E.apply(G, { t: 'skip' });
ok('coin picked up at end of turn', f0.coins === 1 && !G.hex[coinHex].coin);
// block a lethal hit
G = mk(1); f0 = G.figs[0]; f0.hp = 2; G.blockAsk = true; G.pend = null;
const ogre = { id: 'mo', kind: 'mon', team: 'm', type: 'ogre', elite: false, pos: '3,1', hp: 9, max: 9, cond: {}, rnd: {}, num: 1 }; G.figs.push(ogre); f0.pos = '2,1';
G.md.ogre = { fam: 'ogre', draw: [], disc: [], cur: 3, resh: false };
G.mamd.draw = [{ v: 0 }]; G.order = [{ mt: 'ogre', init: 1 }]; G.ti = -1; G.phase = 'turns'; G.ask = null;
// run the monster turn directly through the public flow: end selection quickly
G = (function () { const g2 = mk(1); g2.figs[0].hp = 2; ogre.pos = E.nb(g2.figs[0].pos).find(k => g2.hex[k] && g2.hex[k].t === 'f' && !E.figAt(g2, k)); g2.figs.push(ogre); g2.md.ogre = { fam: 'ogre', draw: [3, 3, 3, 3], disc: [], cur: null, resh: false }; g2.mamd.draw = [{ v: 0 }, { v: 0 }, { v: 0 }, { v: 0 }]; selAll(g2, f => ({ t: 'sel', id: f.id, cards: f.id === 'h0' ? ['ww10', 'ww07'] : ['br09', 'br07'] })); return g2; })();
let seenBlock = false; for (let i = 0; i < 40 && G.ask && G.ask.h !== 'sel'; i++) { if (G.ask.h === 'block') { seenBlock = true; const h = E.fig(G, G.ask.id), c = E.validMoves(G).find(m => m.t === 'block'); const lostB = h.lost.length, hpB2 = h.hp; E.apply(G, c); ok('blocking loses a hand card and no damage', h.lost.length === lostB + 1 && h.hp === hpB2); break; } E.apply(G, AI.choose(G)); }
ok('lethal hit offers a block', seenBlock);
// campaign
let camp = C.newCamp(['warden', 'ringer'], 0);
eq('campaign starts with three adventures open', camp.unlocked, [1, 23, 24]);
const fakeDone = { won: true, round: 5, res: [{ id: 'h0', xp: 50, gold: 10, kills: 5, coins: 2, minhp: 10, max: 10, taken: 0, dealt: 15, lostCount: 1, lrests: 0, sxp: 8, exh: false, goal: 'b24' }, { id: 'h1', xp: 10, gold: 4, kills: 0, coins: 0, minhp: 2, max: 8, taken: 6, dealt: 2, lostCount: 4, lrests: 1, sxp: 2, exh: false, goal: 'b24' }], items: [] };
const sum = C.result(camp, 1, fakeDone);
ok('win unlocks next scenario', camp.unlocked.indexOf(2) >= 0 && camp.done[1]);
{ const c2 = C.newCamp(['warden', 'ringer'], 0); [1, 2, 3, 4].forEach(id => { C.result(c2, id, fakeDone); if (WDS.choice(c2, id)) WDS.choose(c2, id, 0); });
  C.result(c2, 6, fakeDone); ok('choice opens its branch', c2.unlocked.indexOf(7) >= 0 && c2.unlocked.indexOf(8) < 0, c2.unlocked.join());
  ok('other branch shows as locked', WDS.state(c2, D.SCEN[8]) === 'locked' && WDS.state(c2, D.SCEN[12]) === 'hidden'); }
ok('XP levels up at 45', C.lvl(camp.party[0]) === 2 && sum.heroes[0].lvlUp);
ok('goal met gives a check', camp.party[0].checks === 1 && camp.party[1].checks === 0);
ok('level-up asks for a new card', C.cardPending(camp.party[0]) && C.levelChoices(camp.party[0]).every(id => D.CARD[id].lvl <= 2));
C.pickCard(camp.party[0], C.levelChoices(camp.party[0])[0]); ok('hand keeps its size after a new card', camp.party[0].hand.length === 10);
ok('a perk per level', C.perksLeft(camp.party[0]) === 1);
camp.party[0].gold = 100; ok('buy an item', C.buy(camp, camp.party[0], 'i10') === '' && camp.party[0].items.length === 1);
ok('one body slot only', C.buy(camp, camp.party[0], 'i04') === '' && C.buy(camp, camp.party[0], 'i03') !== '');

// scenario end: won at the END of the round in which the goal is met, not the moment it is met (RULES-DIFF.md)
{ let seen = null, goalRound = 0, wonAt = null;
  for (let sd = 1; sd < 40 && !wonAt; sd++) { const g = E.newScenario(1, [{ cls: 'warden', lvl: 3 }, { cls: 'ringer', lvl: 3 }], { seed: sd }); let n = 0, gm = false;
    while (!g.done && n++ < 8000) { E.apply(g, AI.choose(g)); if (g.goalMet && !gm) { gm = true; seen = { done: !!g.done, phase: g.phase }; goalRound = g.goalMet; } }
    if (g.done && g.done.won && gm && seen.phase !== 'endround' && seen.phase !== 'over') wonAt = { round: g.done.round, met: goalRound, seen }; }   // a game whose goal was met mid-round
  ok('goal met: play goes on to the end of the round', wonAt && wonAt.seen && !wonAt.seen.done, JSON.stringify(wonAt));
  ok('goal met: won at the end of that same round', wonAt && wonAt.round === wonAt.met, JSON.stringify(wonAt)); }

// ---------- test games ----------
const N = process.env.QUICK === '1' ? 1 : 3, scs = process.env.QUICK === '1' ? [1, 2, 3, 4, 5] : D.SCEN_LIST.map(s => s.id);
const parties = [['warden', 'ringer'], ['ratter', 'lamp'], ['warden', 'ringer', 'ratter', 'lamp'], ['lamp']];
let games = 0, wins = 0, errs = 0;
scs.forEach(id => parties.forEach(p => { for (let i = 0; i < N; i++) {
  try {
    const g = E.newScenario(id, p.map(c => ({ cls: c, lvl: Math.min(9, 1 + Math.floor((id - 1) / 3)) })), { seed: id * 100 + i }); let n = 0;
    while (!g.done && n++ < 8000) { const m = AI.choose(g); E.apply(g, m); g.ev = []; const inv = E.checkInvariants(g); if (inv.length) throw new Error(inv.join('; ')); }
    if (!g.done) throw new Error('stuck at ' + JSON.stringify(g.ask)); games++; if (g.done.won) wins++;
  } catch (e) { errs++; console.log('FAIL game sc' + id + ' ' + p + ': ' + e.message); }
} }));
ok('test games finish without errors', errs === 0, errs + ' errors');
// ---------- regressions from the fidelity review (8 Dec) ----------
{
  const T = E._t, sc = 950; D.SCEN[sc] = { id: sc, n: 't', map: ['.......', '..S.S..', '.......', '.......'], legend: {}, goal: { t: 'survive', n: 99 }, intro: [], lines: {} };
  const G = E.newScenario(sc, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 3 }), h = G.figs[0];
  h.rnd.ret = 9; const mk = (k, n) => { const st = D.monStats('rat', G.L, true), f = { id: 'm' + (G.uid++), kind: 'mon', team: 'm', type: 'rat', elite: true, pos: k, hp: st.hp, max: st.hp, cond: {}, rnd: {}, num: n }; G.figs.push(f); return f; };
  const nb = E.nb(h.pos).filter(k => G.hex[k]), r1 = mk(nb[0], 1), r2 = mk(nb[1], 2);
  D.MDECK.treg = [{ i: 40, a: 'a+0 poi' }]; G.md.rat = { fam: 'treg', draw: [], disc: [], cur: 0, resh: false, acted: true };
  G.mamd.draw = [{ v: 0 }, { v: 0 }, { v: 0 }]; G.phase = 'turns'; G.order = [{ mt: 'rat', init: 40 }]; G.ti = 0; G.ask = null;
  T.startMonTurn(G, 'rat');
  ok('review ACT-29/DMG-8: retaliate and conditions wait for the negate answer', G.ask && G.ask.h === 'block' && E.fig(G, r1.id) && !h.cond.poi);
  E.apply(G, { t: 'take' });
  ok('review COND-1: conditions land after the answer', !!h.cond.poi || h.exh);
  ok('review ACT-29: retaliate after the answer kills the attacker', !E.fig(G, r1.id));
  ok('review TURN-14: the next elite still takes its turn', (G.ask && G.ask.h === 'block') || G.log.filter(e => e.e === 'atk' && e.a === r2.id).length === 1);
  const G2 = E.newScenario(sc, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 3 }), f2 = G2.figs[0]; f2.disc = f2.hand.splice(0); G2.figs[1].disc = []; T.endRound(G2);
  ok('review REST-8: a hero with no cards in hand is never forced to short rest', G2.ask && G2.ask.h === 'srest' && E.validMoves(G2).some(m => m.t === 'nosrest'));
}
console.log('games ' + games + ' (helper wins ' + wins + ')');
console.log((fail ? 'FAIL' : 'PASS') + ' wickdeep rules-test: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

// Base box, what the scenarios leave open: 25 season goals, 10 rule limits, the trail. node base-box-test.js [games per limit=3]
const { W, eq, throws, env, play, done } = require('./test-kit.js'), N = +(process.argv[2] || 3);
const neu = (o) => W.newGame(Object.assign({ np: 2, seed: 5, ai: ['normal', 'normal'], cards: 'mix' }, o));
// ---- goals: every one met and just missed
eq(W.GOALS.length, 25, '25 goals'); eq([W.LIMITS.length, W.SCEN_BASE], [10, 15], '10 limits, 15 scenarios');
const fin = (e, res) => { const G = neu(); G.seats[0].env = env(e); G.over = true; const z = o => Object.assign({ total: 0, aniT: 0, habT: 0, bonusT: 0, acorns: 1, ani: { bear: 0, elk: 0, salmon: 0, hawk: 0, fox: 0 }, hab: { peak: 0, forest: 0, meadow: 0, marsh: 0, river: 0 }, bonus: {} }, o); G.res = [z(res), z({})]; G.winner = 0; return G; };
const five = v => ({ bear: v, elk: v, salmon: v, hawk: v, fox: v }), lands = v => ({ peak: v, forest: v, meadow: v, marsh: v, river: v }), row = (k, c) => Array.from({ length: k }, (_, i) => i + ',0' + c).join(' ');
const all5 = '0,0b 1,0e 2,0s 3,0h 4,0f';
[...[80, 85, 90, 95, 100, 105, 110].map((v, i) => [i + 1, all5, { total: v }, all5, { total: v - 1 }]), [8, all5, { acorns: 0 }, all5, { acorns: 1 }],
 ...['b', 'e', 's', 'h', 'f'].map((c, i) => [9 + i, all5.replace(new RegExp('\\d,0' + c + ' ?'), ''), {}, all5, {}]), [14, row(11, 'b'), {}, row(10, 'b'), {}],
 [15, all5, { hab: Object.assign(lands(0), { peak: 2, forest: 1, river: 3 }) }, all5, { hab: Object.assign(lands(0), { peak: 2, forest: 1 }) }],
 [16, all5, { hab: lands(5) }, all5, { hab: Object.assign(lands(5), { river: 4 }) }], [17, all5, { hab: Object.assign(lands(1), { peak: 10 }), bonus: { peak: 2 } }, all5, { hab: Object.assign(lands(1), { peak: 11 }) }],
 [18, all5, { hab: Object.assign(lands(1), { peak: 15 }) }, all5, { hab: Object.assign(lands(1), { peak: 14 }) }], [19, all5, { ani: five(10) }, all5, { ani: Object.assign(five(10), { fox: 9 }) }],
 [20, all5, { ani: Object.assign(five(0), { fox: 20, elk: 25 }) }, all5, { ani: Object.assign(five(19), { fox: 40 }) }], [21, all5, { ani: Object.assign(five(0), { bear: 30 }) }, all5, { ani: five(29) }],
 [22, all5, { acorns: 5 }, all5, { acorns: 4 }], [23, all5, { acorns: 10 }, all5, { acorns: 9 }], [24, '0,0b 1,0.@peak*', {}, '0,0b 1,0b@peak*', {}], [25, '0,0b 1,0e 2,0s 3,0s', {}, '0,0b 1,0e 2,0s 3,0h', {}]
].forEach(([id, e, r, e2, r2]) => { eq(W.goalsMet(fin(e, r), 0).includes(id), true, 'goal ' + id + ' met: ' + W.GOALS[id - 1].text); eq(W.goalsMet(fin(e2, r2), 0).includes(id), false, 'goal ' + id + ' missed'); });
// one tick: only the winner, only with rivals; a limit game ticks its limit and nothing else
{ const G = fin(all5, { total: 90 }); eq(W.mayTick(G, 0).kind + W.mayTick(G, 0).ids.slice(0, 3), 'g1,2,3', 'one tick: the winner may choose'); eq(W.mayTick(G, 1).ids, [], 'one tick: not the loser'); G.lim = 4; eq(W.mayTick(G, 0), { kind: 'l', ids: [4] }, 'limit tick'); G.winner = 1; eq(W.mayTick(G, 0).ids, [], 'limit tick only for the winner'); }
{ const G = play(neu({ np: 1, ai: ['normal'] })); eq(W.mayTick(G, 0).ids, [], 'one tick: not alone'); }
// ---- trail
const tr = (s, g, l) => { const o = { s: {}, g: {}, l: {} }; for (let i = 1; i <= s; i++) o.s[i] = 1; for (let i = 1; i <= g; i++) o.g[i] = 1; for (let i = 1; i <= l; i++) o.l[i] = 1; return W.trail(o).base; };
eq(tr(0, 0, 0), { n: 0, of: 50, name: '', next: [8, 'River walker'] }, 'trail empty'); eq([tr(7, 0, 0).name, tr(7, 1, 0).name], ['', 'River walker'], 'trail name at 8'); eq([tr(15, 25, 10).n, tr(15, 25, 10).name, tr(15, 25, 10).next], [50, 'Keeper of the wild', null], 'trail 15 + 25 + 10 = 50');
eq(W.TRAIL.map(x => x[0]), [8, 16, 24, 32, 40, 50], 'trail names'); eq([59, 60, 70, 80, 90, 100, 110].map(W.soloWord).map(x => !!x), [false, true, true, true, true, true, true], 'solo words');
// ---- limits
const limGame = (L, o, each) => { for (let g = 0; g < N; g++) play(neu(Object.assign({ np: L === 7 ? 2 : 2 + g % 3, ai: Array(4).fill('normal'), seed: 100 + g, limit: L }, o)), each); };
const one = (L, tile, e, stage = 'tile') => { const G = neu({ limit: L, np: 2 }); G.seats[0].env = env(e); G.stage = stage; G.hold = { tile, tok: 'bear' }; return G; }, T = (t, a = ['bear']) => ({ id: 800, t: t.split('/'), a });
{ const G = one(1, T('river'), '0,0.@river 1,0.@peak'); const sp = [...new Set(W.moves(G).map(m => m.c))]; eq(sp.sort(), W.nb('0,0').filter(c => c !== '1,0').sort(), 'limit 1: only beside the river'); throws(() => W.apply(G, { t: 'place', c: '2,0', rot: 0 }), 'limit 1 refuses');
  eq(W.moves(one(1, T('forest'), '0,0.@river')).length, 6, 'limit 1: a tile that fits nowhere may go anywhere'); eq(W.moves(one(1, T('forest/river'), '0,0.@river')).length, 18, 'limit 1: three of six turns match'); }
{ const G = one(2, T('river'), '0,0.@river 1,0.@peak'); eq(W.moves(G).some(m => m.c === '-1,0'), false, 'limit 2: never beside the same land'); eq(W.moves(G).some(m => m.c === '2,0'), true, 'limit 2: beside another land'); W.use(G); eq(W.corridor(env('0,0.@river 1,0.@river'), 'river'), 0, 'limit 2: lands do not score'); }
{ W.curLim = 3; const e = env('0,0.@river 1,0.@river 2,0.@river 5,0.@river 6,0.@river 7,0.@river 0,5.@river 1,5.@river'); eq(W.corridor(e, 'river'), 6, 'limit 3: two areas of three = 6'); eq(W.corridor(env('0,0.@river 1,0.@river 2,0.@river 3,0.@river'), 'river'), 0, 'limit 3: four score nothing'); }
{ W.curLim = 4; eq([4, 5, 6].map(k => W.corridor(env(Array.from({ length: k }, (_, i) => i + ',0.@river').join(' ')), 'river')), [0, 5, 6], 'limit 4: from five'); W.curLim = 0; }
limGame(5, {}, G => { if (G.market.tiles.length !== 3 || G.market.toks.length !== 3) eq(0, 3, 'limit 5: three pairs'); }); eq(neu({ limit: 5 }).market.tiles.length, 3, 'limit 5: three pairs');
{ const G = neu({ limit: 6 }); eq(W.ANI.every(a => G.cards[a] !== G.cards2[a]), true, 'limit 6: two different sets'); W.pickSet(G, 0, 1); eq(W.cardsOf(G, 0, 0), G.cards2, 'limit 6: my set counts'); G.seats[0].done = 1; W.pickSet(G, 0, 0); eq(G.seats[0].set, 1, 'limit 6: no change after the first turn');
  G.seats[0].env = env('0,0b 1,0b 2,0b 5,0b 6,0b'); G.seats[1].env = env('0,0b 1,0b 2,0b 5,0b 6,0b'); G.cards = W.sameCards('a'); G.cards2 = W.sameCards('b'); G.seats[1].set = 0; eq(W.final(G).map(x => x.ani.bear), [10, 4], 'limit 6: each seat by its own set'); }
{ const G = neu({ limit: 7 }); eq(G.seats.map(s => Object.keys(s.env).length), [2, 2], 'limit 7: two tiles'); eq(G.supply.length, 39, 'limit 7: the stack stays'); throws(() => neu({ limit: 7, np: 4 }), 'limit 7: not for four'); }
{ const G = neu({ limit: 8 }); G.seats[0].acorns = 1; G.acornPool = 24; eq(W.moves(G).some(m => m.t === 'free' || m.t === 'wipe'), false, 'limit 8: one acorn is not enough'); G.seats[0].acorns = 3; G.acornPool = 22; W.apply(G, { t: 'free', ti: 0, ki: 1 }); eq([G.seats[0].acorns, G.acornPool], [1, 24], 'limit 8: costs two'); }
{ const G = one(9, T('river'), '0,0.@river'); W.apply(G, { t: 'place', c: '1,0', rot: 0 }); eq(W.moves(G).filter(m => m.t === 'tok').map(m => m.c), ['0,0'], 'limit 9: not on the new tile'); throws(() => W.apply(G, { t: 'tok', c: '1,0' }), 'limit 9 refuses'); W.apply(G, { t: 'tok', c: '0,0' }); eq(W.tokSpots(G.seats[0].env, 'bear'), ['1,0'], 'limit 9: free again next turn'); }
{ const G = neu({ limit: 10, np: 4, ai: Array(4).fill('normal') }), s1 = G.seats[1].secret; eq(new Set(G.seats.map(s => s.secret)).size, 4, 'limit 10: one card each'); eq([W.cardsOf(G, 0, 0)[s1], W.cardsOf(G, 1, 1)[s1]], ['x', G.cards[s1]], 'limit 10: only he knows it'); eq(W.cardsOf(G, 0, 0)[G.seats[0].secret], G.cards[G.seats[0].secret], 'limit 10: I know mine');
  G.cur = 1; G.seats[1].acorns = 1; W.apply(G, { t: 'wipe', idx: [0] }); eq(W.cardsOf(G, 0, 0)[s1], G.cards[s1], 'limit 10: an acorn opens it'); W.forceEnd(G); eq(W.cardsOf(G, 0, 0), G.cards, 'limit 10: all open at the end'); }
[1, 2, 3, 4, 6, 7, 8, 9, 10].forEach(L => limGame(L));
done('goals, limits, trail');

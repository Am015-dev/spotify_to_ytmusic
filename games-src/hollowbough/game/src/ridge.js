// Add-on box "The Bell Ridge" (our own design): rules. State: G.x.ridge = { steps:[[ledge,ledge] x4], cairn:[[seat|'G'|-1 x2] x4],
// sky:[4], songs:[index], pl:[{ pos, side, n, songs:[], rang }], bells }; pos -1 = the foot, n = climbs made this season.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), R = HB.RIDGE, X = HB._, H = X.H, RES = HB.RES;
const { gs, P, has } = HB.BOXKIT, S = () => gs().x.ridge, me = s => S().pl[s];
const sky = s => R.skies[S().sky[P(s).season]];
const limit = s => sky(s).climbs || R.climbs, left = s => Math.max(0, limit(s) - me(s).n);
const price = (s, t, i) => Math.max(0, R.price[t] + (sky(s).price || 0) - (S().cairn[t][i] !== -1 ? 1 : 0) - (has(s, 'rope_bridge') ? 1 : 0) - (gs().x.ridgex ? HB.BOX.ridgex.cut(s) : 0));
const cairns = s => S().cairn.reduce((n, c) => n + c.filter(o => o === s).length, 0);
const cairnPts = o => S().cairn.reduce((n, c, t) => n + c.filter(x => x === o).length * R.cairn[t], 0);
const songPts = (s, k) => { const q = R.songs[k]; if (q.flat) return q.flat; if (q.sack) return X.rsum(P(s).res) <= 2 ? q.sack : 0; const n = q.cairns ? cairns(s) : q.rings ? me(s).rang : q.tokens ? P(s).pts : q.events ? gs().bev.concat(gs().sev).filter(e => e.o === s).length : P(s).city.filter(e => q.kind ? X.def(e.id).kind === q.kind : X.def(e.id).color === q.color).length; return Math.min(q.max, Math.floor(n * q.per)); };
const goods = n => n + (n === 1 ? ' good' : ' goods');

HB.BOX.ridge = {
  did: 'climbs the ridge',
  setup() {
    const g0 = gs(), of = h => X.shuffle(R.ledges.map((l, i) => i).filter(i => R.ledges[i].high === h && X.inBox(R.ledges[i]))), lo = of(0), hi = of(1), idx = a => X.shuffle(a.map((_, i) => i).filter(i => X.inBox(a[i])));
    Object.assign(S(), { steps: [lo.slice(0, 2), lo.slice(2, 4), hi.slice(0, 2), hi.slice(2, 4)], cairn: R.price.map(() => [-1, -1]), sky: idx(R.skies).slice(0, 4), songs: idx(R.songs).slice(0, g0.np + 2), bells: 0, pl: g0.players.map(() => ({ pos: -1, side: 0, n: 0, songs: [], rang: 0 })) });
  },
  moves(s, out) {
    const w = me(s), t = w.pos + 1; if (left(s) <= 0 || !S().songs.length || t >= R.steps) return;
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [];
    S().steps[t].forEach((k, i) => { const c = price(s, t, i); if (X.rsum(P(s).res) >= c) add.push({ type: 'climb', box: 'ridge', i, label: 'Climb to ' + R.ledges[k].name + ' (pay ' + (c ? goods(c) : 'nothing') + ') - ' + R.ledges[k].text }); });
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) { const c = price(s, me(s).pos + 1, m.i); me(s).n++; X.now('payAny', { seat: s, left: c, then: { h: 'rClimb', d: { seat: s, i: m.i } } }); },
  prepare(s) { me(s).n = 0; },
  score(s, o) {
    o.pts += cairnPts(s) + me(s).songs.reduce((n, k) => n + songPts(s, k), 0);
    for (const e of P(s).city) if (X.key(e.id) === 'bell_foundry') { const b = Math.min(4, 2 * me(s).rang); if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } }
  },
  // the solo rival stacks a cairn on the lowest free ledge at each of his Prepares, and sings (without the song the ridge made solo games far too easy: the hint won 40 of 40)
  grimPrep() { for (let t = 0; t < R.steps; t++) { const i = S().cairn[t].indexOf(-1); if (i < 0) continue; S().cairn[t][i] = 'G'; gs().grim.pts += R.cairn[t] + R.bear; X.lg(X.pn('G') + ' stacks a cairn at ' + R.ledges[S().steps[t][i]].name + ' (' + R.cairn[t] + ') and sings up there (' + R.bear + ').'); return; } },
  check(err) { const r = S(); r.pl.forEach((x, i) => { if (x.pos < -1 || x.pos >= R.steps - (gs().q || gs().ag.length ? 0 : 1)) err.push('climber off the ridge seat ' + i); }); if (r.songs.length + r.pl.reduce((n, x) => n + x.songs.length, 0) !== gs().np + 2) err.push('songs lost'); },
  value(V, s) {
    return X.withG(V, () => { const w = me(s), more = 3 - P(s).season;   // height already paid for is worth something only while the bell can still be reached
      const need = R.steps - 1 - w.pos, can = left(s) + more * R.climbs; return S().songs.length && can >= need ? 1.15 * (w.pos + 1) + 0.25 * Math.min(left(s), 2) : 0; });
  },
  view(s) {
    const r = S(), w = me(s), t = w.pos + 1, at = (p, i) => r.pl.map((x, k) => k).filter(k => r.pl[k].pos === p && (p < 0 || r.pl[k].side === i));
    return { tab: 'Ridge', title: 'Ridge: climb to the bell', count: left(s), head: [left(s) + (left(s) === 1 ? ' climb left' : ' climbs left'), { t: 'At the foot', pawns: at(-1, 0) }],
      note: { h: 'Your sky: ' + sky(s).name, t: sky(s).text },
      groups: [{ h: 'The climb', cols: 2, rows: r.steps.flatMap((p, st) => p.map((k, i) => { const l = R.ledges[k], c = price(s, st, i), o = r.cairn[st][i]; return { tg: st === t ? 'climb:' + i : 'step:' + st + ':' + i, pic: 'ledge_' + l.key, name: l.name, text: l.text, pawns: at(st, i), tag: 'Step ' + (st + 1) + ': ' + (c ? goods(c) : 'free'), own: o === -1 ? null : o, mark: o === -1 ? 'Cairn ' + R.cairn[st] : 'Cairn', why: st < t ? 'You are past this step.' : st > t ? 'Climb one step at a time.' : left(s) <= 0 ? 'No climb left this season.' : !r.songs.length ? 'Every song is gone, the bell is silent.' : X.rsum(P(s).res) < c ? 'You need ' + goods(c) + ' to climb here.' : '' }; })).reverse() }].concat(gs().x.ridgex ? [HB.BOX.ridgex.group(s)] : [], [
        { h: 'Songs at the bell: first ring ' + (R.bell[Math.min(r.bells, 3)]) + ' points and 1 song', rows: r.songs.map(k => ({ name: R.songs[k].name, text: R.songs[k].text })) },
        { h: 'The skies', cols: 2, rows: r.sky.map((k, i) => ({ name: HB.SEASONS[i] + ': ' + R.skies[k].name, text: R.skies[k].text, on: i === P(s).season })) }], w.songs.length ? [{ h: 'Your songs', rows: w.songs.map(k => ({ name: R.songs[k].name, text: R.songs[k].text })) }] : []) };
  },
};
// pay any n goods, one by one; no question when there is nothing to choose
H.payAny = d => {
  const p = P(d.seat), kinds = RES.filter(r => p.res[r] > 0); if (d.left <= 0) return X.now(d.then.h, d.then.d);
  if (kinds.length === 1 || X.rsum(p.res) === d.left) { let n = d.left; for (const r of kinds) { const x = Math.min(n, p.res[r]); p.res[r] -= x; n -= x; } return X.now(d.then.h, d.then.d); }
  X.ask(d.seat, 'give', 'Pay ' + goods(d.left) + ' of your choice', kinds.map(r => ({ label: 'Pay 1 ' + X.rn(r, 1), res: r, h: 'payAnyOne', d: Object.assign({}, d, { r }) })));
};
H.payAnyOne = d => { P(d.seat).res[d.r]--; X.now('payAny', { seat: d.seat, left: d.left - 1, then: d.then }); };
// a reward: goods, cards, any goods, point tokens, a meadow card
H.boxGet = d => { const t = d.get; X.gain(d.seat, t); P(d.seat).pts += t.pts || 0; if (t.cards) X.now('draw', { seat: d.seat, n: t.cards }); if (t.meadow) X.now('mtake', { seat: d.seat, left: t.meadow, opt: false, taken: [] }); if (t.any) X.now('gainAny', { seat: d.seat, n: t.any }); };
H.rClimb = d => {
  const s = d.seat, w = me(s), t = w.pos + 1, l = R.ledges[S().steps[t][d.i]], q = sky(s); w.pos = t; w.side = d.i;
  X.use('ridge:ledge:' + l.key); X.use('ridge:sky:' + q.key); X.lg(P(s).name + ' climbs to ' + l.name + '.');
  if (S().cairn[t][d.i] === -1 && !q.nocairn) { S().cairn[t][d.i] = s; X.lg(P(s).name + ' stacks a cairn (' + R.cairn[t] + ').'); if (gs().x.ridgex) X.now('boxHook', { fn: 'cairn', seat: s }); if (has(s, 'cairn_marmot')) { X.use('fx:cairn_marmot'); X.now('draw', { seat: s, n: 1 }); } }
  if (q.get) X.now('boxGet', { seat: s, get: q.get });
  X.now('boxGet', { seat: s, get: l.get });
  if (t === R.steps - 1) X.now('rBell', { seat: s });
};
H.rBell = d => {
  const r = S(), w = me(d.seat), n = R.bell[Math.min(r.bells, 3)]; r.bells++; w.rang++; w.pos = -1; P(d.seat).pts += n; X.use('ridge:bell'); X.lg(P(d.seat).name + ' rings the bell (' + n + ' points) and slides home.');
  X.ask(d.seat, 'song', 'The bell rings. Keep 1 song', r.songs.map(k => ({ label: R.songs[k].name + ': ' + R.songs[k].text, h: 'rSong', d: { seat: d.seat, k } })));
};
H.rSong = d => { const r = S(); r.songs.splice(r.songs.indexOf(d.k), 1); me(d.seat).songs.push(d.k); X.use('ridge:song:' + R.songs[d.k].key); };
X.PROD.herb_terrace = s => X.gain(s, { berry: me(s).pos >= 1 ? 2 : 1 }); X.SIMPLE.herb_terrace = 1;
X.PROD.weather_hare = s => X.ask(s, 'resource', 'Gain 1 good you have none of', RES.filter(r => !P(s).res[r]).map(r => ({ label: 'Take 1 ' + X.rn(r, 1), res: r, h: 'gainOne', d: { seat: s, r, n: 1 } })));
X.ONPLAY.ledge_porter = s => { const t = me(s).pos + 1; if (!S().songs.length) return; X.ask(s, 'ledge', 'The porter carries you up. Pick a ledge', S().steps[t].map((k, i) => ({ label: R.ledges[k].name + ': ' + R.ledges[k].text, h: 'rClimb', d: { seat: s, i } }))); };
Object.assign(HB.BOXV = HB.BOXV || {}, { rope_bridge: (rem, fut) => 0.9 * fut * 0.6, ledge_porter: () => 0.3, herb_terrace: rem => 0.75 * rem, weather_hare: rem => 0.7 * rem, cairn_marmot: (rem, fut) => 0.4 * fut, bell_foundry: () => 1.6 });
// what the computer answers inside its own look-ahead
Object.assign(HB.BOXQ = HB.BOXQ || {}, { song: (W, s, o) => X.withG(W, () => { const q = R.songs[o.d.k]; return songPts(s, o.d.k) + (q.color ? 0.5 * (3 - P(s).season) : 0); }), ledge: (W, s, o) => X.withG(W, () => { const t = me(s).pos + 1; return (S().cairn[t][o.d.i] === -1 ? R.cairn[t] : 0) + (R.ledges[S().steps[t][o.d.i]].get.pts || 0) * 0.5; }) });
})(typeof globalThis !== 'undefined' ? globalThis : this);

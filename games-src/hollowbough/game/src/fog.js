// Add-on box "The Quiet Fog" (our own design): rules. State: G.x.fog = { on:['basic:3','forest:0', oldest first], pile:[wonder], open:[wonder], gone:number, pl:[{ wisps, has:[wonder] }] }.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), Q = HB.FOG, X = HB._, H = X.H, D = HB.DATA, { gs, P, has } = HB.BOXKIT, S = () => gs().x.fog, me = s => S().pl[s];
const spots = () => D.basic.map((b, i) => 'basic:' + i).concat(gs().forest.map((f, i) => 'forest:' + i)), spotName = t => { const [k, i] = t.split(':'); return k === 'basic' ? D.basic[i].name : D.forest[gs().forest[i]].name; };
const wisps = n => n + (n === 1 ? ' wisp' : ' wisps'), fill = () => { const r = S(); while (r.open.length < Q.open && r.pile.length) r.open.push(r.pile.pop()); };
function drift() { const r = S(), free = spots().filter(t => !r.on.includes(t)); if (r.on.length >= Q.most) r.on.shift(); const t = free[X.rnd(free.length)]; r.on.push(t); X.lg('Fog settles on ' + spotName(t) + '.'); }
const lift = t => { const r = S(); r.on.splice(r.on.indexOf(t), 1); };
function worth(s, k) { const w = Q.wonders[k]; let n = 0; if (w.by === 'colours') n = new Set(P(s).city.map(e => X.def(e.id).color)).size; if (w.by === 'pairs') n = Math.floor(P(s).city.length / 2); if (w.by === 'wonders') n = 2 * me(s).has.filter(x => x !== k).length; return w.pts + Math.min(n, w.max || 99); }

HB.BOX.fog = {
  did: 'takes a wonder',
  setup() { const idx = a => X.shuffle(a.map((_, i) => i)); Object.assign(S(), { on: [], pile: idx(Q.wonders), open: [], gone: 0, pl: gs().players.map(() => ({ wisps: 0, has: [] })) }); fill(); for (let i = 0; i < Q.start; i++) drift(); },
  moves(s, out) {
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [];
    S().open.forEach((k, i) => { const w = Q.wonders[k]; if (me(s).wisps >= w.price) add.push({ type: 'wonder', box: 'fog', i, label: 'Take the ' + w.name + ' (' + wisps(w.price) + ') - ' + w.text }); });
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) {
    const r = S(), k = r.open[m.i], w = Q.wonders[k]; me(s).wisps -= w.price; r.open.splice(m.i, 1); me(s).has.push(k); fill(); X.use('fog:wonder:' + w.key); X.lg(P(s).name + ' takes the ' + w.name + '.');
    if (w.hush) { me(s).wisps += r.on.length; r.on = []; } if (w.get) X.now('boxGet', { seat: s, get: w.get });
  },
  prepare() { drift(); },
  placed(d) {
    const t = d.loc.k + ':' + d.loc.i; if (!S().on.includes(t)) return; const free = has(d.seat, 'fog_cricket'), z = { seat: d.seat, t };
    if (free) return X.now('gCandle', z); if (!X.rsum(P(d.seat).res)) return;
    X.ask(d.seat, 'candle', 'Fog! Light a candle here for any 1 good?', [{ label: 'Light a candle: 2 wisps, the fog goes', h: 'gPay', d: z }, { label: 'Leave the fog', h: 'noop' }]);
  },
  score(s, o) { o.pts += me(s).has.reduce((n, k) => n + worth(s, k), 0) + Math.floor(me(s).wisps / 2); for (const e of P(s).city) if (X.key(e.id) === 'mist_tower') { const b = Math.min(6, 2 * me(s).has.length); if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } } },
  // the solo rival takes the cheapest open wonder at each of his Prepares and is paid 2 points more than its price
  grimPrep() { const r = S(); if (!r.open.length) return; const k = r.open.slice().sort((a, b) => Q.wonders[a].price - Q.wonders[b].price)[0], n = Q.wonders[k].price + 2; r.open.splice(r.open.indexOf(k), 1); r.gone++; gs().grim.pts += n; X.lg(X.pn('G') + ' takes the ' + Q.wonders[k].name + ' (' + n + ').'); fill(); },
  check(err) { const r = S(); if (r.pile.length + r.open.length + r.gone + r.pl.reduce((n, w) => n + w.has.length, 0) !== Q.wonders.length) err.push('wonders lost'); if (r.on.length > Q.most || new Set(r.on).size !== r.on.length) err.push('fog off'); r.pl.forEach((w, i) => { if (w.wisps < 0) err.push('negative wisps seat ' + i); }); },
  strip(v) { v.x.fog.pile.sort((a, b) => a - b); },
  value(V, s) { return X.withG(V, () => { const more = 3 - P(s).season, n = me(s).wisps, top = Math.max(0, ...S().open.map(k => Q.wonders[k].price <= n ? worth(s, k) - Q.wonders[k].price : 0)); return (S().open.length ? Math.min(n, 5) * (more ? 0.95 : 0.7) + 0.5 * top : 0) - Math.floor(n / 2) * 0.5; }); },
  mark(kind, i) { return S().on.includes(kind + ':' + i) ? 'Fog' : ''; },
  view(s) {
    const r = S(), n = me(s).wisps;
    return { tab: 'Fog', title: 'Fog: wonders for wisps', count: n, head: ['You have ' + wisps(n), '2 left over = 1 point'],
      note: r.on.length ? { h: 'Fog lies on ' + r.on.map(spotName).join(', '), t: 'Send a worker there and light a candle: any 1 good for 2 wisps.' } : { h: 'No fog just now', t: 'New fog settles whenever somebody prepares.' },
      groups: [{ h: 'Wonders of the night: there is one of each', rows: r.open.map((k, i) => { const w = Q.wonders[k]; return { tg: 'wonder:' + i, pic: 'wonder_' + w.key, name: w.name, text: w.text, tag: 'Costs ' + wisps(w.price), why: 'You need ' + wisps(w.price - n) + ' more.' }; }) },
        { h: 'Your wonders', rows: me(s).has.map(k => ({ name: Q.wonders[k].name + ': ' + worth(s, k) + ' points', text: Q.wonders[k].text })) },
        { h: 'Wonders of the others', rows: r.pl.flatMap((x, i) => i === s ? [] : x.has.map(k => ({ name: P(i).name, text: Q.wonders[k].name + ', ' + worth(i, k) + ' points' }))) }] };
  },
};
H.gPay = d => X.now('payAny', { seat: d.seat, left: 1, then: { h: 'gCandle', d } });
H.gCandle = d => { lift(d.t); me(d.seat).wisps += Q.catch; X.use('fog:candle'); X.lg(P(d.seat).name + ' lights a candle at ' + spotName(d.t) + ' (2 wisps).'); };
X.PROD.candle_hut = s => { me(s).wisps++; }; X.SIMPLE.candle_hut = 1;
X.PROD.dew_snail = s => { if (!me(s).wisps) return X.gain(s, { berry: 1 }); X.ask(s, 'dew', 'Dew Snail: what will it be?', [{ label: 'Spend 1 wisp for 2 point tokens', h: 'gDew', d: { seat: s } }, { label: 'Gain 1 berry', h: 'boxGet', d: { seat: s, get: { berry: 1 } } }]); };
H.gDew = d => { me(d.seat).wisps--; P(d.seat).pts += 2; };
X.ONPLAY.lantern_bat = s => X.ask(s, 'fogspot', 'The bat clears the fog. Where?', S().on.map(t => ({ label: 'Clear ' + spotName(t) + ' and gain 2 wisps', h: 'gCandle', d: { seat: s, t } })));
Object.assign(HB.BOXV, { candle_hut: rem => 1.0 * rem, dew_snail: rem => 0.9 * rem, mist_tower: () => 2.6, lantern_bat: () => 1.6, fog_cricket: (rem, fut) => 0.4 * fut });
Object.assign(HB.BOXQ, { candle: (W, s, o) => o.h === 'noop' ? 0 : W.x.fog.open.length ? 1 : -1, dew: (W, s, o) => o.h === 'gDew' ? 2 - 1.1 : 0.5, fogspot: () => 0 });
})(typeof globalThis !== 'undefined' ? globalThis : this);

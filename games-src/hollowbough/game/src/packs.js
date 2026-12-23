// Rules of the three small packs (our own design). The first two are cards only. Plans: G.x.plans = { pl:[{ has:[plan], done:[plan] }] }.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), X = HB._, H = X.H, RES = HB.RES, M = HB.PLANS, { gs, P, has } = HB.BOXKIT;
const bonusFor = (s, o, k, b) => { for (const e of P(s).city) if (X.key(e.id) === k && b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } };
const tally = (s, f) => { const n = {}; for (const e of P(s).city) { const k = f(X.def(e.id)); n[k] = (n[k] || 0) + 1; } return n; };

// ---- Three Odd Lodgers
HB.BOX.lodgers = { score(s, o) { bonusFor(s, o, 'crooked_house', Math.min(6, HB.CITY - X.cityCount(P(s)))); } };
X.ONPLAY.attic_moth = s => { if (P(s).hand.length >= HB.HAND) return; X.ask(s, 'attic', 'Take 1 card out of the attic', gs().discard.slice(-6).reverse().map(id => ({ label: 'Take ' + X.cn(id), card: id, h: 'pAttic', d: { seat: s, card: id } }))); };
H.pAttic = d => { const a = gs().discard; a.splice(a.indexOf(d.card), 1); P(d.seat).hand.push(d.card); X.lg(P(d.seat).name + ' finds ' + X.cn(d.card) + ' in the attic.'); };
X.PROD.long_table = s => X.gain(s, { berry: Math.min(3, Math.floor(P(s).city.length / 4)) }); X.SIMPLE.long_table = 1;

// ---- The Travelling Players
HB.BOX.players = {
  placed(d) { if (d.loc.k === 'basic' && HB.DATA.basic[d.loc.i].shared && has(d.seat, 'ticket_booth')) { X.use('fx:ticket_booth:draw'); X.draw(d.seat, 1); } },
  score(s, o) { bonusFor(s, o, 'grand_finale', Object.values(tally(s, c => c.color)).filter(n => n >= 2).length); },
};
X.ONPLAY.juggling_otter = s => { P(s).pts += RES.filter(r => P(s).res[r] > 0).length; };
X.PROD.puppet_wagon = s => { if (P(s).hand.length <= 3) X.draw(s, 2); else X.gain(s, { twig: 1 }); };
X.PROD.drum_rabbit = s => { const n = P(s).city.length, most = Math.max(...gs().players.filter((p, i) => i !== s).map(p => p.city.length), gs().grim ? gs().grim.city.length : 0); P(s).pts += most > n ? 2 : 1; };

// ---- Master Plans
const S = () => gs().x.plans, me = s => S().pl[s];
// how far a plan has come, 0 to 1
function ready(s, k) {
  const q = M.plans[k], p = P(s), col = tally(s, c => c.color), kind = tally(s, c => c.kind), a = [];
  for (const c of ['green', 'tan', 'red', 'blue', 'purple']) if (q[c]) a.push([col[c] || 0, q[c]]);
  for (const c of ['critter', 'construction']) if (q[c]) a.push([kind[c] || 0, q[c]]);
  if (q.hand) a.push([p.hand.length, q.hand]); if (q.goods) a.push([X.rsum(p.res), q.goods]); if (q.colours) a.push([Object.keys(col).length, q.colours]); if (q.city) a.push([p.city.length, q.city]);
  if (q.twins) a.push([Object.values(tally(s, c => c.key)).reduce((n, x) => n + Math.floor(x / 2), 0), q.twins]);
  if (q.before && p.season >= q.before) return 0;
  return a.reduce((n, x) => n + Math.min(x[0], x[1]), 0) / a.reduce((n, x) => n + x[1], 0);
}
HB.BOX.plans = {
  did: 'finishes a secret plan',
  setup() { const d = X.shuffle(M.plans.map((_, i) => i)); Object.assign(S(), { pl: gs().players.map((_, i) => ({ has: d.slice(i * M.each, (i + 1) * M.each), done: [] })) }); },
  moves(s, out) { const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'); out.splice(at < 0 ? out.length : at, 0, ...me(s).has.map((k, i) => [k, i]).filter(x => ready(s, x[0]) >= 1).map(x => ({ type: 'plan', box: 'plans', i: x[1], label: 'Finish your plan ' + M.plans[x[0]].name + ' - ' + M.plans[x[0]].text }))); },
  act(s, m) { const k = me(s).has.splice(m.i, 1)[0], q = M.plans[k]; me(s).done.push(k); X.use('plans:' + q.key); X.lg(P(s).name + ' finishes a plan: ' + q.name + ' (' + q.pts + ').'); X.now('boxGet', { seat: s, get: q.get }); },
  score(s, o) { o.pts += me(s).done.reduce((n, k) => n + M.plans[k].pts, 0); },
  grimEnd() { const n = 3 * me(0).has.length; if (n) { gs().grim.pts += n; X.lg(X.pn('G') + ' gets ' + n + ' points for your unfinished plans.'); } },
  // what a rival still plans is secret: the number stays, the plans do not
  strip(v, seat) { if (v.phase !== 'over') v.x.plans.pl.forEach((w, i) => { if (i !== seat) w.has = []; }); },
  check(err) { const a = S().pl.flatMap(w => w.has.concat(w.done)); if (new Set(a).size !== a.length) err.push('a plan twice'); },
  value(V, s) { return X.withG(V, () => me(s).has.reduce((v, k) => { const r = ready(s, k); return v + M.plans[k].pts * 0.75 * r * r; }, 0)); },
  view(s) {
    const w = me(s);
    return { tab: 'Plans', title: 'Plans: your secret plans', count: w.has.length, head: [w.done.length + ' of ' + M.each + ' plans finished'], note: { h: 'Finish a plan as your turn', t: 'What it asks for stays yours. Do it while it is true.' },
      groups: [{ h: 'Your plans', rows: w.has.map((k, i) => ({ tg: 'plan:' + i, pic: 'plan_' + M.plans[k].key, name: M.plans[k].name, text: M.plans[k].need, tag: M.plans[k].pts + ' points' + (M.plans[k].gift ? ' and ' + M.plans[k].gift : ''), why: M.plans[k].before && P(s).season >= M.plans[k].before ? 'Summer has come, this plan is too late.' : 'You need: ' + M.plans[k].need + '.' })) },
        { h: 'Finished by everybody', rows: S().pl.flatMap((x, i) => x.done.map(k => ({ name: (i === s ? 'You' : P(i).name) + ': ' + M.plans[k].name, text: M.plans[k].pts + ' points' }))) }] };
  },
};
Object.assign(HB.BOXV, { attic_moth: () => 0.6, crooked_house: () => 1, long_table: rem => 0.75 * rem, puppet_wagon: rem => 0.7 * rem, drum_rabbit: rem => 1.4 * rem, ticket_booth: (rem, fut) => 0.4 * fut, juggling_otter: () => 1, grand_finale: () => 2.2 });
Object.assign(HB.BOXQ, { attic: (W, s, o) => X.def(o.card).pts });
})(typeof globalThis !== 'undefined' ? globalThis : this);

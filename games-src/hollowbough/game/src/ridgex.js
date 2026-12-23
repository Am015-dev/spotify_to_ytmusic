// Rules of "Ridge Companions" (our own design). State: G.x.ridgex = { free:[beast], pl:[{ beast, used }] }; beast -1 = none yet, used = the first worker of this season has gone out.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), B = HB.RIDGEX.beasts, X = HB._, H = X.H, { gs, P } = HB.BOXKIT, S = () => gs().x.ridgex, me = s => S().pl[s];
const is = (s, k) => me(s).beast >= 0 && B[me(s).beast].key === k;
HB.BOX.ridgex = {
  setup() { Object.assign(S(), { free: B.map((_, i) => i), pl: gs().players.map(() => ({ beast: -1, used: false })) }); },
  // a cairn was stacked (ridge.js): the first one of a player brings a beast, while there are any
  cairn(d) { if (me(d.seat).beast < 0) X.ask(d.seat, 'beast', 'A great beast follows you. Pick one', S().free.map(k => ({ label: B[k].name + ': ' + B[k].text, h: 'xBeast', d: { seat: d.seat, k } }))); },
  placed(d) {
    const w = me(d.seat), p = P(d.seat); if (w.used) return; w.used = true;
    if (is(d.seat, 'moss_elk')) { const a = gs().discard, n = Math.min(2, a.length, HB.HAND - p.hand.length); if (n > 0) { p.hand.push(...a.splice(a.length - n, n)); X.use('ridgex:moss_elk'); X.lg(p.name + '\'s Moss Elk finds ' + n + (n === 1 ? ' card' : ' cards') + ' in the discard pile.'); } }
    if (is(d.seat, 'cloud_goose')) { X.gain(d.seat, { berry: 1 }); X.use('ridgex:cloud_goose'); X.lg(p.name + '\'s Cloud Goose brings 1 berry and 1 good.'); X.now('gainAny', { seat: d.seat, n: 1 }); }
  },
  cut: s => is(s, 'ridge_ram') && gs().x.ridge.pl[s].n === 0 ? 2 : 0,
  prepare(s) { me(s).used = false; },
  check(err) { const a = S().free.concat(S().pl.map(w => w.beast).filter(b => b >= 0)); if (a.length !== B.length || new Set(a).size !== B.length) err.push('beasts lost or doubled'); },
  value(V, s) { return X.withG(V, () => me(s).beast < 0 ? 0 : 1.1 * (3 - P(s).season) + (me(s).used || is(s, 'ridge_ram') ? 0 : 0.6)); },
  group: s => ({ h: 'Great beasts: your first cairn brings one', rows: B.map((b, k) => { const o = S().pl.findIndex(w => w.beast === k); return { pic: 'beast_' + b.key, name: b.name, text: b.text, tag: o < 0 ? 'Free' : o === s ? 'With you' : 'With ' + P(o).name, on: o === s }; }) }),
};
H.xBeast = d => { const f = S().free; f.splice(f.indexOf(d.k), 1); me(d.seat).beast = d.k; X.use('ridgex:beast:' + B[d.k].key); X.lg('The ' + B[d.k].name + ' follows ' + (P(d.seat).name === 'You' ? 'you' : P(d.seat).name) + '.'); };
Object.assign(HB.BOXQ, { beast: (W, s, o) => ({ moss_elk: 1.4, cloud_goose: 1.3, ridge_ram: X.rsum(W.players[s].res) <= 2 ? 1.5 : 1 })[B[o.d.k].key] });
})(typeof globalThis !== 'undefined' ? globalThis : this);

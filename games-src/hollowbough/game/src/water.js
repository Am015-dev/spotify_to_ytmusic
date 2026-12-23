// Add-on box "High Water" (our own design): a stream of 5 landings, one skiff each, lanterns, 3 floats in 3 parts, one secret promise.
// State: G.x.water = { land:[5 landing indexes], fl:[{k, by:[seat|'G'|-1 x3]}], pl:[{pos, n, lan, offer, promise}] }; pos -1 = the spring, n = sails left this season.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), W = HB.WATER, X = HB._, H = X.H, RES = HB.RES;
const gs = () => X.getG(), S = () => gs().x.water, me = s => S().pl[s], P = s => gs().players[s];
const has = (s, k) => P(s).city.some(e => X.key(e.id) === k);
HB.BOXKIT = { gs, P, has };   // the other boxes use these too
const word = (r, n) => r === 'berry' ? (n === 1 ? 'berry' : 'berries') : r === 'resin' ? 'resin' : r + (n === 1 ? '' : 's');
const sailsLeft = s => me(s).n + (has(s, 'skiffwrights_shed') ? 1 : 0);   // n may reach -1 while the Shed stands
const canPay = (s, pay) => { const p = P(s); for (const r of RES) if ((pay[r] || 0) > p.res[r]) return false; return p.hand.length >= (pay.cards || 0) && X.rsum(p.res) >= (pay.any || 0); };
const nextPart = f => f.by.indexOf(-1);
const canBuild = (s, f) => { const i = nextPart(f); if (i < 0) return false; const c = W.parts[i]; return me(s).lan >= c.lantern && P(s).res[W.floats[f.k].good] >= c.goods; };
const colour = (s, c) => P(s).city.filter(e => X.def(e.id).color === c).length;
const floatsOf = s => S().fl.filter(f => f.by.includes(s)).length, partsOf = s => S().fl.reduce((n, f) => n + f.by.filter(o => o === s).length, 0);
const partPts = o => S().fl.reduce((n, f) => n + f.by.reduce((m, b, i) => m + (b === o ? W.parts[i].pts + (i === 2 ? W.finish : 0) : 0), 0), 0);
// how far a promise is kept, 0 to 1
function kept(s, k) {
  const q = W.promises[k];
  if (q.color) return Math.min(1, colour(s, q.color) / q.n);
  if (q.kind) return Math.min(1, P(s).city.filter(e => X.def(e.id).kind === q.kind).length / q.n);
  if (q.events) return Math.min(1, gs().bev.concat(gs().sev).filter(e => e.o === s).length / q.events);
  if (q.hulls) return Math.min(1, S().fl.filter(f => f.by[0] === s).length / q.hulls);
  if (q.floats) return Math.min(1, floatsOf(s) / q.floats);
  if (q.lantern) return Math.min(1, me(s).lan / q.lantern);
  return Math.min(1, X.cityCount(P(s)) / q.city);
}
const lantern = (s, n) => { me(s).lan += n; };

HB.BOX.water = {
  setup() {
    const g0 = gs(), idx = n => X.shuffle(Array.from({ length: n }, (_, i) => i)), pr = X.shuffle(W.promises.map((_, i) => i).filter(i => X.inBox(W.promises[i])));
    Object.assign(S(), { land: idx(W.landings.length).slice(0, W.laid), fl: idx(W.floats.length).slice(0, W.floatsLaid).map(k => ({ k, by: [-1, -1, -1] })), pl: g0.players.map((_, i) => ({ pos: -1, n: W.sails, lan: 0, offer: [pr[2 * i], pr[2 * i + 1]], promise: null })) });
    g0.players.forEach((_, i) => X.later('wPromise', { seat: i }));
  },
  moves(s, out) {
    const w = me(s), at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = m => out.splice(at < 0 ? out.length : at, 0, m);
    if (sailsLeft(s) > 0) for (let i = w.pos + 1; i <= Math.min(w.pos + W.range, W.laid - 1); i++) { const l = W.landings[S().land[i]]; add({ type: 'sail', box: 'water', to: i, label: 'Sail to ' + l.name + ' - ' + (canPay(s, l.pay) ? l.text : 'you cannot pay, only moor') }); }
    S().fl.forEach((f, i) => { if (canBuild(s, f)) { const c = W.parts[nextPart(f)], fl = W.floats[f.k]; add({ type: 'float', box: 'water', i, label: 'Build the ' + c.name + ' of the ' + fl.name + ' (' + c.lantern + ' lantern' + (c.lantern > 1 ? 's' : '') + ', ' + c.goods + ' ' + word(fl.good, c.goods) + ') for ' + (c.pts + (nextPart(f) === 2 ? W.finish : 0)) + ' points' }); } });
  },
  act(s, m) {
    if (m.type === 'sail') {
      const l = W.landings[S().land[m.to]]; me(s).pos = m.to; me(s).n--; X.use('water:land:' + l.key); X.lg(P(s).name + ' sails to ' + l.name + '.');
      // skiffs side by side: both crews share a snack
      const mates = S().pl.map((x, i) => i).filter(i => i !== s && me(i).pos === m.to && !P(i).passed);
      if (mates.length) { X.gain(s, { berry: 1 }); mates.forEach(i => X.gain(i, { berry: 1 })); X.use('water:share'); X.lg('Skiffs side by side: 1 berry each.'); }
      if (has(s, 'lamplighter_newt')) { X.use('fx:lamplighter_newt'); X.now('draw', { seat: s, n: 1 }); }
      if (canPay(s, l.pay)) X.now('wLand', { seat: s, l: S().land[m.to] });
    } else {
      const f = S().fl[m.i], i = nextPart(f), c = W.parts[i], fl = W.floats[f.k]; me(s).lan -= c.lantern; X.payRes(s, { [fl.good]: c.goods }); f.by[i] = s;
      X.use('water:part:' + i); X.lg(P(s).name + ' builds the ' + c.name + ' of the ' + fl.name + '.');
    }
  },
  prepare(s) { me(s).pos = -1; me(s).n = W.sails; },
  score(s, o) {
    o.pts += partPts(s) + Math.floor(me(s).lan / 2);
    // a promise is secret: it counts once nobody can act any more
    if (me(s).promise != null && gs().players.every(p => p.passed) && kept(s, me(s).promise) >= 1) o.pts += W.promises[me(s).promise].pts;
    for (const e of P(s).city) if (X.key(e.id) === 'regatta_stand') { const b = Math.min(5, partsOf(s)); if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } }
  },
  // the solo rival builds the next part of the first unfinished float at each of his Prepares
  grimPrep() { const f = S().fl.find(x => nextPart(x) >= 0); if (!f) return; const i = nextPart(f), n = W.parts[i].pts + (i === 2 ? W.finish : 0); f.by[i] = 'G'; gs().grim.pts += n; X.lg(X.pn('G') + ' builds the ' + W.parts[i].name + ' of the ' + W.floats[f.k].name + ' (' + n + ' points).'); },
  strip(v, seat) { if (v.phase === 'over') return; v.x.water.pl.forEach((x, i) => { if (i !== seat) { x.offer = []; x.promise = null; } }); },
  check(err) { const w = S(); w.pl.forEach((x, i) => { if (x.lan < 0) err.push('negative lanterns seat ' + i); if (x.pos < -1 || x.pos >= W.laid) err.push('skiff off the stream seat ' + i); }); w.fl.forEach(f => { const n = nextPart(f); if (n >= 0 && f.by.slice(n).some(b => b !== -1)) err.push('float part out of order'); }); },
  value(V, s) {
    return X.withG(V, () => { const w = me(s), left = 3 - P(s).season; let v = Math.min(w.lan, 6) * (left ? 1.15 : 0.7) - Math.floor(w.lan / 2);
      if (w.promise != null) { const k = kept(s, w.promise); v += W.promises[w.promise].pts * k * k * 0.8; }
      return v + 0.5 * Math.min(sailsLeft(s), W.laid - 1 - w.pos) + (has(s, 'regatta_stand') ? 0.4 * left : 0); });
  },
};
H.wPromise = d => X.ask(d.seat, 'promise', 'Pick your secret promise', me(d.seat).offer.map(k => ({ label: 'Promise: ' + W.promises[k].text, h: 'wPromiseGo', d: { seat: d.seat, k } })));
H.wPromiseGo = d => { me(d.seat).promise = d.k; me(d.seat).offer = []; X.lg(P(d.seat).name + (P(d.seat).name === 'You' ? ' make' : ' makes') + ' a secret promise.'); };
H.wLand = d => {
  const l = W.landings[d.l], pay = l.pay, then = { h: 'wGet', d: { seat: d.seat, l: d.l } }, free = !Object.keys(pay).length;
  if (free) return X.now('wGet', then.d);
  X.ask(d.seat, 'landing', l.name + ': ' + l.text, [{ label: 'Do it: ' + l.text, h: 'wPay', d }, { label: 'Only moor here', h: 'noop' }]);
};
H.wPay = d => {
  const l = W.landings[d.l], then = { h: 'wGet', d: { seat: d.seat, l: d.l } }; X.payRes(d.seat, l.pay);
  if (l.pay.cards) X.now('dLoop', { seat: d.seat, max: l.pay.cards, min: l.pay.cards, count: 0, then, title: 'Discard ' + l.pay.cards + ' cards' });
  else if (l.pay.any) X.now('wAny', { seat: d.seat, left: l.pay.any, then });
  else X.now(then.h, then.d);
};
H.wAny = d => { if (d.left <= 0) return X.now(d.then.h, d.then.d); X.ask(d.seat, 'give', 'Pay ' + d.left + ' more good' + (d.left > 1 ? 's' : ''), RES.filter(r => P(d.seat).res[r] > 0).map(r => ({ label: 'Pay 1 ' + word(r, 1), res: r, h: 'wAnyOne', d: Object.assign({}, d, { r }) }))); };
H.wAnyOne = d => { P(d.seat).res[d.r]--; X.now('wAny', { seat: d.seat, left: d.left - 1, then: d.then }); };
H.wGet = d => {
  const t = W.landings[d.l].get; X.gain(d.seat, t); lantern(d.seat, t.lantern || 0); P(d.seat).pts += t.pts || 0;
  if (t.cards) X.now('draw', { seat: d.seat, n: t.cards });
  if (t.meadow) X.now('mtake', { seat: d.seat, left: t.meadow, opt: false, taken: [] });
  if (t.any) X.now('gainAny', { seat: d.seat, n: t.any });
};
X.PROD.reedlamp_pier = s => lantern(s, 1); X.SIMPLE.reedlamp_pier = 1;
X.PROD.crayfish_cook = s => { if (me(s).lan > 0) X.ask(s, 'lanternSpend', 'Spend 1 lantern for 2 berries and 1 point token?', [{ label: 'Spend 1 lantern', h: 'wCook', d: { seat: s } }, { label: 'Keep it', h: 'noop' }]); };
H.wCook = d => { lantern(d.seat, -1); X.gain(d.seat, { berry: 2 }); P(d.seat).pts++; };
X.ONPLAY.towpath_heron = s => { me(s).pos = -1; me(s).n++; lantern(s, 1); };
})(typeof globalThis !== 'undefined' ? globalThis : this);

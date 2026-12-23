// Add-on box "The Harvest Fair" (our own design): rules. State: G.x.fair = { con:[{ k, sum:[per seat], num:[per seat], bear }], pl:[{ n, offer:[], talent }] }; n = entries made this season.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), F = HB.FAIR, X = HB._, H = X.H, RES = HB.RES, { gs, P, has } = HB.BOXKIT, S = () => gs().x.fair, me = s => S().pl[s];
const tal = (s, k) => me(s).talent != null && F.talents[me(s).talent].key === k, left = s => Math.max(0, F.entries + (tal(s, 'show_off') ? 1 : 0) - me(s).n);
const WORTH = { berry: c => c.cost.berry || 0, wood: c => (c.cost.twig || 0) + (c.cost.resin || 0), stone: c => 2 * (c.cost.pebble || 0), home: c => c.kind === 'construction' ? c.pts : 0, voice: c => c.kind === 'critter' ? c.pts : 0, odd: c => c.unique ? 3 : 1, all: c => X.rsum(c.cost), colour: c => ({ purple: 4, blue: 3, red: 2 })[c.color] || 1 };
const worth = (i, id) => WORTH[F.contests[S().con[i].k].by](X.def(id));
const open = (s, i) => S().con[i].num[s] < F.perTable && P(s).hand.some(id => worth(i, id) > 0);
const entered = s => S().con.filter(c => c.num[s] > 0).length;
// first and second at a contest; players level with each other both take the higher prize
function prize(c, o) { const v = o === 'G' ? c.bear : c.sum[o]; if (v <= 0) return 0; const above = c.sum.concat(gs().grim ? [c.bear] : []).filter(x => x > v).length; return F.prize[above] || 0; }
const giftText = t => 'Gift: ' + (t.cards ? 'draw 1 card' : RES.filter(r => t[r]).map(r => t[r] + ' ' + X.rn(r, t[r])).join(''));

HB.BOX.fair = {
  did: 'enters a contest',
  setup() {
    const n = gs().np, idx = a => X.shuffle(a.map((_, i) => i)), t = idx(F.talents);
    Object.assign(S(), { con: idx(F.contests).slice(0, F.laid).map(k => ({ k, sum: Array(n).fill(0), num: Array(n).fill(0), bear: 0 })), pl: gs().players.map((_, i) => ({ n: 0, offer: [t[2 * i], t[2 * i + 1]], talent: null })) });
    gs().players.forEach((_, i) => X.later('fTalent', { seat: i }));
  },
  moves(s, out) {
    if (left(s) <= 0) return; const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [];
    S().con.forEach((c, i) => { if (open(s, i)) add.push({ type: 'enter', box: 'fair', i, label: 'Enter a card at the ' + F.contests[c.k].name + ' - ' + F.contests[c.k].text + ' ' + giftText(F.contests[c.k].gift) }); });
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) { me(s).n++; X.now('fPick', { seat: s, i: m.i }); },
  prepare(s) { me(s).n = 0; if (tal(s, 'early_riser')) X.later('boxGet', { seat: s, get: { cards: 1, any: 2 } }); },
  placed(d) { if (d.loc.k === 'forest' && tal(d.seat, 'forager')) { X.gain(d.seat, { berry: 1 }); X.draw(d.seat, 1); } if (d.loc.k === 'event' && tal(d.seat, 'crowd_pleaser')) P(d.seat).pts++; },
  played(d) { const c = X.def(d.id); if (c.kind === 'construction' ? tal(d.seat, 'tinkerer') : tal(d.seat, 'gossip')) { if (c.kind === 'construction') X.gain(d.seat, { resin: 1 }); else X.draw(d.seat, 2); } },
  score(s, o) {
    for (const c of S().con) o.pts += prize(c, s);
    if (tal(s, 'collector')) o.pts += new Set(P(s).city.map(e => X.def(e.id).color)).size;
    for (const e of P(s).city) if (X.key(e.id) === 'jury_bench' && entered(s)) { o.bonus += entered(s); o.det.push({ card: e.id, bonus: entered(s) }); }
  },
  // the solo rival brings something to every contest at each of his Prepares; his prizes are paid when the game ends
  grimPrep() { for (const c of S().con) c.bear += 1 + X.rnd(3); X.lg(X.pn('G') + ' carries something to every contest.'); },
  grimEnd() { const n = S().con.reduce((a, c) => a + prize(c, 'G'), 0); gs().grim.pts += n; X.lg(X.pn('G') + ' takes ' + n + ' points at the fair.'); },
  check(err) { S().con.forEach(c => c.num.forEach((n, i) => { if (n < 0 || n > F.perTable || (n === 0 && c.sum[i])) err.push('contest entries off seat ' + i); })); },
  value(V, s) {
    return X.withG(V, () => { let v = 0; const more = 3 - P(s).season;
      for (const c of S().con) { const best = Math.max(c.bear, ...c.sum.filter((_, i) => i !== s)), d = c.sum[s] - best; if (c.sum[s]) v += 0.35 * Math.max(-3, Math.min(5, d)) * (0.4 + 0.3 * more); }   // a clear lead is worth more than a narrow one
      return v + 0.35 * Math.min(left(s), 2) + ({ forager: 0.95, tinkerer: 0.8, gossip: 0.8, show_off: 0.9, early_riser: 0.9, old_favourite: 0.95, crowd_pleaser: 0.9, collector: 0.9 - 0.3 * new Set(P(s).city.map(e => X.def(e.id).color)).size }[me(s).talent != null ? F.talents[me(s).talent].key : ''] || 0) * more; });
  },
  view(s) {
    const t = me(s).talent, nm = i => i === s ? 'You' : P(i).name;
    return { tab: 'Fair', title: 'Fair: enter spare cards', count: left(s), head: [left(s) + (left(s) === 1 ? ' entry left' : ' entries left') + ' this season'],
      note: t != null ? { h: 'Your talent: ' + F.talents[t].name, t: F.talents[t].text } : null,
      groups: [{ h: 'Best total: 7 points, second: 3', rows: S().con.map((c, i) => { const q = F.contests[c.k], st = c.sum.map((v, k) => [v, nm(k), k]).concat(gs().grim ? [[c.bear, 'Bear', 'G']] : []).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
        return { tg: 'enter:' + i, pic: 'contest_' + q.key, name: q.name, text: q.text, tag: giftText(q.gift), own: st.length ? st[0][2] : null, mark: st.length ? st.map(x => x[1] + ' ' + x[0]).join(', ') : 'No entry yet', why: left(s) <= 0 ? 'No entry left this season.' : c.num[s] >= F.perTable ? 'You have 3 cards here already.' : 'No card in your hand counts here.' }; }) },
        { h: 'Talents of the others', rows: S().pl.map((x, i) => i !== s && x.talent != null ? { name: P(i).name + ': ' + F.talents[x.talent].name, text: F.talents[x.talent].text } : null).filter(Boolean) }] };
  },
};
H.fTalent = d => X.ask(d.seat, 'talent', 'Pick your talent for this game', me(d.seat).offer.map(k => ({ label: F.talents[k].name + ': ' + F.talents[k].text, h: 'fTalentGo', d: { seat: d.seat, k } })));
H.fTalentGo = d => { me(d.seat).talent = d.k; me(d.seat).offer = []; X.use('fair:talent:' + F.talents[d.k].key); X.lg(P(d.seat).name + ': ' + F.talents[d.k].name + '.'); };
H.fPick = d => X.ask(d.seat, 'entry', 'Tap a hand card for the ' + F.contests[S().con[d.i].k].name, P(d.seat).hand.filter(id => worth(d.i, id) > 0).map(id => ({ label: 'Enter ' + X.cn(id) + ', counts ' + worth(d.i, id), card: id, h: 'fEnter', d: { seat: d.seat, i: d.i, card: id } })));
H.fEnter = d => {
  const s = d.seat, c = S().con[d.i], q = F.contests[c.k], p = P(s), v = worth(d.i, d.card) + (tal(s, 'old_favourite') && !c.num[s] ? 1 : 0);
  p.hand.splice(p.hand.indexOf(d.card), 1); gs().discard.push(d.card); c.sum[s] += v; c.num[s]++;
  X.use('fair:contest:' + q.key); X.lg(p.name + ' enters ' + X.cn(d.card) + ' at the ' + q.name + ' (' + v + ').');
  if (has(s, 'toffee_toad')) { X.use('fx:toffee_toad'); X.gain(s, { berry: 1 }); }
  X.now('boxGet', { seat: s, get: q.gift });
};
X.PROD.ribbon_loom = s => { X.gain(s, { twig: 1 }); if (entered(s) >= 3) P(s).pts++; }; X.SIMPLE.ribbon_loom = 1;
X.ONPLAY.pumpkin_boar = s => { X.draw(s, 1); X.now('fBoar', { seat: s }); };
H.fBoar = d => { const o = S().con.map((c, i) => i).filter(i => open(d.seat, i)); if (o.length) X.ask(d.seat, 'contest', 'The boar carries 1 card to a contest', o.map(i => ({ label: F.contests[S().con[i].k].name + ': ' + F.contests[S().con[i].k].text, h: 'fPick', d: { seat: d.seat, i } })).concat([{ label: 'Enter nothing', h: 'noop' }])); };
Object.assign(HB.BOXV, { ribbon_loom: rem => 0.7 * rem, toffee_toad: (rem, fut) => 0.45 * fut, jury_bench: () => 2, pumpkin_boar: () => 0.5 });
const keep = id => 0.35 * X.def(id).pts;
Object.assign(HB.BOXQ, { entry: (W, s, o) => X.withG(W, () => worth(o.d.i, o.card) - keep(o.card)), contest: (W, s, o) => o.h === 'noop' ? 0.5 : X.withG(W, () => Math.max(...P(s).hand.map(id => worth(o.d.i, id) - keep(id)))), talent: (W, s, o) => ({ early_riser: 5, gossip: 4, collector: 4, tinkerer: 3, show_off: 2, old_favourite: 3, crowd_pleaser: 3, forager: 2 })[F.talents[o.d.k].key] });
})(typeof globalThis !== 'undefined' ? globalThis : this);

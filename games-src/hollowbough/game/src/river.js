// Rules of the river box. State: G.x.river = { spot:[{k, up, pearl}], gw:[owner or -1 or 'G'], pl:[{ pearl, frog, keep:[], used:[] }], rv (rival frog spot), rp (rival pearls) }.
// frog: null = at home, 'shoal', a spot number, or 'c' + card id (a Cable Crossing).
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), R = HB.RIVER, X = HB._, H = X.H, RES = HB.RES, D = HB.DATA.DATA || HB.DATA, { gs, P, has } = HB.BOXKIT;
if (typeof HB_ART !== 'undefined') R.cards.forEach(c => { HB_ART[c.key] = HB_ART[c.art]; });
if (typeof HB_ART !== 'undefined') { R.forest.forEach((f, i) => { HB_ART[f.key] = HB_ART[['forest_quarry_burrow', 'forest_mixed_glade', 'forest_berry_thicket', 'forest_echoing_meadow'][i]]; }); R.events.forEach((e, i) => { HB_ART[e.key] = HB_ART[['sev_night_of_sparklers', 'sev_wingborne_healers', 'sev_lost_parchments_unearthed', 'sev_resident_minstrel', 'sev_grand_market_scheme', 'sev_acorn_bandits_seized'][i]]; }); }
const S = () => gs().x.river, me = s => S().pl[s], K = id => X.key(id), C = id => X.def(id);
const say = (s, t) => X.lg(P(s).name + ' ' + t);
const city = (s, f) => P(s).city.filter(e => f(C(e.id), e));
const of = (s, color) => city(s, c => c.color === color).length, kind = (s, k) => city(s, c => c.kind === k).length;
// at the river a Message Runner is the colour of the building above it
const riverColour = (s, color) => P(s).city.filter(e => { const under = e.under != null && P(s).city.find(x => x.id === e.under); return C((under || e).id).color === color; }).length;
const meets = (s, i) => riverColour(s, R.spots[i].color) >= R.spots[i].n;
const taken = i => S().pl.some(p => p.frog === i) || S().rv === i, SP = () => gs().x.spider;
function pearls(s, n) {
  me(s).pearl += n; if (n > 0 && has(s, 'river_bridge')) { X.use('fx:river_bridge'); X.now('draw', { seat: s, n: 2 * n }); }
}
const goods = s => X.rsum(P(s).res);
const dropOK = (s, q) => { const h = P(s).hand; return q.mixed ? new Set(h.map(id => C(id).color)).size >= q.n : h.filter(id => C(id).color === q.color).length >= q.n; };
function canUse(s, d) { if (d.drop) return dropOK(s, d.drop); return P(s).pts >= 1 && (d.pay === 'any' ? goods(s) > 0 : P(s).res[d.pay] > 0); }
const workOK = (s, i) => { const w = R.works[i]; return S().gw[i] === -1 && me(s).pearl >= w.pearl && P(s).hand.length >= w.drop && RES.every(r => (w.cost[r] || 0) <= P(s).res[r]); };
const crossings = () => { const out = []; for (let o = 0; o < gs().np; o++) for (const e of P(o).city) if (K(e.id) === 'river_crossing') out.push({ o, id: e.id }); if (SP()) for (const id of gs().grim.city) if (K(id) === 'river_crossing') out.push({ o: 'G', id }); return out.filter(c => !SP() || !SP().at.some(l => l.c === c.id)); };   // a spiderling on the crossing blocks it
const upUseful = s => S().spot.some(sp => sp.up && canUse(s, R.dests[sp.k]));
const tokens = s => P(s).pts + P(s).city.reduce((n, e) => n + e.tok, 0);
const END = {
  chime: s => Math.floor(kind(s, 'critter') / 2), needle: s => of(s, 'tan'), ledger: s => of(s, 'blue'), sandglass: s => of(s, 'red'),
  townkey: s => Math.floor(kind(s, 'construction') / 2), mask: s => Math.floor(tokens(s) / 3), glass: s => Math.min(5, new Set(P(s).city.map(e => C(e.id).color)).size),
  balance: s => Math.min(5, P(s).hand.length), amulet: () => 3, scope: s => 3 * S().gw.filter(o => o === s).length, dial: s => Math.floor(of(s, 'green') / 2), crown: s => of(s, 'purple')
};
const kk = k => R.keeps[k].key;
const glassOpts = s => { const out = []; S().pl.forEach((p, i) => { if (i !== s) p.used.forEach(k => { if (kk(k) !== 'glass' && !out.includes(k)) out.push(k); }); }); if (SP() && gs().np > 1) SP().kept.forEach(k => { if (kk(k) !== 'glass' && !out.includes(k)) out.push(k); }); return out; };

HB.BOX.river = {
  did: 'goes down to the river',
  setup() {
    const G = gs(), six = a => X.shuffle(a).slice(0, 2);
    const dests = X.shuffle(six([0, 1, 2, 3, 4, 5]).concat(six([6, 7, 8, 9, 10, 11])));
    const keeps = X.shuffle(R.keeps.map((_, i) => i).filter(i => !(G.grim && G.np < 2 && R.keeps[i].nosolo)));
    Object.assign(S(), { spot: dests.map(k => ({ k, up: false })), gw: R.works.map(() => -1), rv: null, rp: 0, pl: G.players.map((_, i) => ({ pearl: 0, frog: null, keep: keeps.slice(2 * i, 2 * i + 2), used: [] })) });
    G.bev = [];   // the great works take the place of the basic events
    const E = D.specialEvents; if (!G.sev.some(e => E[e.k].x === 'river')) { const L = E.map((e, i) => i).filter(i => E[i].x === 'river'); G.sev[G.sev.length - 1].k = L[X.rnd(L.length)]; }
    if (G.grim && !SP()) { const i = Math.floor(X.rnd(8) / 2); S().rv = i; S().spot[i].up = true; S().rp = 2; X.lg(X.pn('G') + ' takes the pearls of the river place ' + (i + 1) + '.'); }
  },
  moves(s, out) {
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [], w = me(s);
    const put = (type, i, label) => add.push({ type, box: 'river', i, label });
    if (w.frog === null) {
      S().spot.forEach((sp, i) => { if (!taken(i) && meets(s, i) && (!sp.up || canUse(s, R.dests[sp.k]))) put('rfrog', i, 'Send your frog: ' + (sp.up ? R.dests[sp.k].name + ' - ' + R.dests[sp.k].text : 'turn up a river card and take its pearl')); });
      if (goods(s) >= 2 && P(s).hand.length >= 2) put('rshoal', 0, 'Frog to the shallows - pay any 2 goods and discard 2 cards: 1 pearl');
      if (upUseful(s) || S().spot.some(sp => sp.up && R.dests[sp.k].drop && dropOK(s, R.dests[sp.k].drop))) crossings().forEach(c => { if (!S().pl.some(p => p.frog === 'c' + c.id)) put('rcross', c.id, 'Frog to the Cable Crossing' + (c.o === s ? '' : ' of ' + X.pn(c.o)) + ' - use any face-up river card'); });
    }
    if (w.pearl > 0) w.keep.forEach(k => { if (kk(k) !== 'glass' || glassOpts(s).length) put('rkeep', k, 'Play ' + R.keeps[k].name + ' (1 pearl): ' + R.keeps[k].now); });
    if (X.availW(P(s)) > 0) R.works.forEach((q, i) => { if (workOK(s, i)) put('rwork', i, 'Build the ' + q.name + ' with a worker: ' + q.pts + ' points'); });
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) {
    const w = me(s);
    if (m.type === 'rfrog') {
      const sp = S().spot[m.i]; w.frog = m.i; X.use('river:spot:' + m.i); say(s, 'sends a frog down the river.');
      const first = !sp.up; sp.up = true; X.now('rvOffer', { seat: s, k: sp.k }); if (first) pearls(s, 1);
    } else if (m.type === 'rshoal') {
      w.frog = 'shoal'; X.use('river:shoal'); say(s, 'sends a frog to the shallows.');
      X.now('rvGoods', { seat: s, left: 2, then: { h: 'dLoop', d: { seat: s, max: 2, min: 2, count: 0, then: { h: 'rvPearl', d: { seat: s } }, title: 'Discard 2 cards' } } });
    } else if (m.type === 'rcross') {
      const c = crossings().find(x => x.id === m.i); w.frog = 'c' + m.i; X.use('visit:river_crossing'); if (c.o !== s) { (c.o === 'G' ? gs().grim : P(c.o)).pts++; X.lg(X.pn(c.o) + ' gains 1 point token for the crossing.'); }
      X.ask(s, 'rvdest', 'Which river card do you use?', S().spot.filter(sp => sp.up && canUse(s, R.dests[sp.k])).map(sp => ({ label: R.dests[sp.k].name + ': ' + R.dests[sp.k].text, h: 'rvUse', d: { seat: s, k: sp.k } })));
    } else if (m.type === 'rkeep') {
      w.pearl--; w.keep.splice(w.keep.indexOf(m.i), 1); w.used.push(m.i); X.use('river:keep:' + kk(m.i)); say(s, 'plays the keepsake ' + R.keeps[m.i].name + '.');
      if (gs().grim && !SP()) { gs().grim.pts += 5; X.lg(X.pn('G') + ' gets 5 point tokens.'); }
      X.now('rvKeep', { seat: s, k: m.i });
    } else {
      const q = R.works[m.i]; X.payRes(s, q.cost); w.pearl -= q.pearl; S().gw[m.i] = s; P(s).dep.push({ k: 'gwork', i: m.i }); X.use('river:work:' + q.key); say(s, 'builds the ' + q.name + ' (' + q.pts + ' points).');
      X.now('dLoop', { seat: s, max: q.drop, min: q.drop, count: 0, then: { h: 'noop', d: {} }, title: 'Discard ' + q.drop + ' cards for the ' + q.name });
    }
  },
  prepare(s) { me(s).frog = null; },
  score(s, o) {
    R.works.forEach((q, i) => { if (S().gw[i] === s) o.pts += q.pts; });
    o.pts += 2 * me(s).pearl;
    for (const k of me(s).used) o.pts += END[kk(k)](s);
    const n = city(s, c => c.box === 'river').length;
    for (const e of P(s).city) if (K(e.id) === 'river_boatwright') { o.bonus += n; o.det.push({ card: e.id, bonus: n }); }
  },
  // the solo rival's frog goes one place on at each of his Prepares; a hidden card gives him 2 pearls, a face-up one 1
  grimPrep() { const w = S(); w.rv = (w.rv + 1) % R.spots.length; const sp = w.spot[w.rv], n = sp.up ? 1 : 2; sp.up = true; w.rp += n; X.lg(X.pn('G') + ' moves his frog and takes ' + n + ' pearl' + (n > 1 ? 's' : '') + '.'); },
  grimEnd() {
    if (SP()) return;   // she builds and scores by her own rules
    const w = S(), gr = gs().grim; let n = 0;
    for (let i = R.works.length - 1; i >= 0; i--) if (w.gw[i] === -1 && w.rp >= R.works[i].pearl) { w.rp -= R.works[i].pearl; w.gw[i] = 'G'; n += R.works[i].pts; }
    n += 2 * w.rp; gr.pts += n; X.lg(X.pn('G') + ' takes ' + n + ' points from great works and pearls.');
  },
  // a lost building: its Message Runner moves to another one, or leaves with it
  left(d) {
    const p = P(d.seat);
    for (const e of p.city.slice()) if (e.under === d.id) {
      const next = p.city.find(x => C(x.id).kind === 'construction' && !p.city.some(y => y.under === x.id));
      if (next) e.under = next.id; else { p.city.splice(p.city.indexOf(e), 1); gs().discard.push(e.id); }
    }
  },
  strip(v, seat) { if (v.phase === 'over') return; v.x.river.pl.forEach((p, i) => { if (i !== seat) p.keep = p.keep.map(() => -1); }); },
  check(err) { const w = S(); w.pl.forEach((p, i) => { if (p.pearl < 0) err.push('negative pearls seat ' + i); if (p.keep.length + p.used.length !== 2) err.push('keepsake lost seat ' + i); }); },
  value(V, s) {
    return X.withG(V, () => { const w = me(s), more = 3 - P(s).season; let v = w.pearl * (more ? 1.2 : 0);
      R.works.forEach((q, i) => { if (S().gw[i] === -1 && w.pearl >= 1) v += 0.04 * q.pts * Math.min(1, w.pearl / q.pearl); });
      return v; });
  },
  view(s) {
    const w = me(s), nm = o => o === 'G' ? (SP() ? HB.SPIDER.short : 'Bear') : o === s ? 'You' : P(o).name, who = i => S().pl.map((p, k) => p.frog === i ? k : -1).filter(k => k >= 0).concat(S().rv === i ? ['G'] : []);
    const rows = S().spot.map((sp, i) => { const d = R.dests[sp.k], need = 'Needs ' + R.spots[i].n + ' ' + R.spots[i].color + ' card' + (R.spots[i].n > 1 ? 's' : ''); return { tg: 'rfrog:' + i, name: sp.up ? d.name : 'River card, face down', text: sp.up ? d.text : 'First frog here takes the pearl and turns it up.', tag: need, pawns: who(i), why: w.frog !== null ? 'Your frog is out until you Prepare.' : taken(i) ? 'A frog sits here.' : !meets(s, i) ? need + ' in your city.' : 'You cannot pay this card yet.' }; });
    rows.push({ tg: 'rshoal:0', name: 'The shallows', text: 'Pay any 2 goods and discard 2 cards: 1 pearl.', tag: 'Any number of frogs', pawns: who('shoal'), why: w.frog !== null ? 'Your frog is out until you Prepare.' : 'You need 2 goods and 2 cards.' });
    crossings().forEach(c => rows.push({ tg: 'rcross:' + c.id, name: 'Cable Crossing of ' + nm(c.o), text: 'Use any face-up river card.', pawns: who('c' + c.id), why: 'No river card you can pay, or your frog is out.' }));
    return { tab: 'River', title: 'River: frog, keepsakes, great works', count: w.pearl, head: [w.pearl + (w.pearl === 1 ? ' pearl' : ' pearls')], note: null,
      groups: [{ h: 'Your frog', rows },
        { h: 'Your keepsakes, 1 pearl each', rows: w.keep.map(k => ({ tg: 'rkeep:' + k, name: R.keeps[k].name, text: R.keeps[k].now, tag: 'End: ' + R.keeps[k].end, why: w.pearl < 1 ? 'A keepsake costs 1 pearl.' : 'No rival has played one yet.' })).concat(w.used.map(k => ({ name: R.keeps[k].name + ' (played)', text: 'End: ' + R.keeps[k].end }))) },
        { h: 'Great works', cols: 2, rows: R.works.map((q, i) => ({ tg: 'rwork:' + i, name: q.name, text: q.pts + ' points', tag: S().gw[i] !== -1 ? 'Built by ' + nm(S().gw[i]) : RES.filter(r => q.cost[r]).map(r => q.cost[r] + ' ' + X.rn(r, q.cost[r])).join(', ') + ', ' + q.pearl + ' pearls, ' + q.drop + ' cards', why: S().gw[i] !== -1 ? 'Already built.' : 'You need a free worker, the goods, pearls and cards.' })) },
        { h: 'Rivals', rows: S().pl.map((p, i) => i !== s ? { name: P(i).name + ': ' + p.pearl + ' pearls', text: p.used.map(k => R.keeps[k].name).join(', ') || 'No keepsake played.' } : null).filter(Boolean).concat(SP() ? [{ name: HB.SPIDER.short + ': ' + S().rp + ' pearls', text: SP().kept.map(k => R.keeps[k].name).join(', ') || 'No keepsake played.' }] : []) }] };
  },
};

// ---- river cards
H.rvPearl = d => pearls(d.seat, 1);
H.rvGoods = d => { if (d.left <= 0) return X.now(d.then.h, d.then.d); X.ask(d.seat, 'rvgive', 'Pay ' + d.left + ' more good' + (d.left > 1 ? 's' : ''), RES.filter(r => P(d.seat).res[r] > 0).map(r => ({ label: 'Pay 1 ' + X.rn(r, 1), res: r, h: 'rvGood', d: Object.assign({}, d, { r }) }))); };
H.rvGood = d => { P(d.seat).res[d.r]--; X.now('rvGoods', { seat: d.seat, left: d.left - 1, then: d.then }); };
H.rvOffer = d => { const q = R.dests[d.k]; if (!canUse(d.seat, q)) return; X.ask(d.seat, 'rvuse', q.name + ': ' + q.text, [{ label: 'Do it: ' + q.text, h: 'rvUse', d }, { label: 'Not now', h: 'noop' }]); };
H.rvUse = d => {
  const q = R.dests[d.k], s = d.seat; X.use('river:dest:' + q.key);
  if (q.drop) return X.now('rvDrop', { seat: s, k: d.k, got: [] });
  P(s).pts--; if (q.pay === 'any') return X.now('rvGoods', { seat: s, left: 1, then: { h: 'rvGot', d } });
  P(s).res[q.pay]--; X.now('rvGot', d);
};
H.rvGot = d => { const q = R.dests[d.k]; if (q.draw) X.now('draw', { seat: d.seat, n: q.draw }); if (q.meadow) X.now('mtake', { seat: d.seat, left: q.meadow, opt: false, taken: [] }); pearls(d.seat, 1); };
H.rvDrop = d => {
  const q = R.dests[d.k].drop, p = P(d.seat);
  if (d.got.length >= q.n) { for (const id of d.got) { p.hand.splice(p.hand.indexOf(id), 1); gs().discard.push(id); } say(d.seat, 'shows ' + d.got.map(X.cn).join(', ') + ' and discards them.'); p.pts++; pearls(d.seat, 1); return; }
  const used = d.got.map(id => C(id).color), fit = p.hand.filter(id => !d.got.includes(id) && (q.mixed ? !used.includes(C(id).color) : C(id).color === q.color));
  X.ask(d.seat, 'rvdrop', 'Discard ' + (q.n - d.got.length) + ' more card' + (q.n - d.got.length > 1 ? 's' : ''), fit.map(id => ({ label: 'Discard ' + X.cn(id), card: id, h: 'rvDropOne', d: Object.assign({}, d, { id }) })));
};
H.rvDropOne = d => X.now('rvDrop', { seat: d.seat, k: d.k, got: d.got.concat([d.id]) });

// ---- keepsakes
const any = (s, n) => { if (n > 0) X.now('gainAny', { seat: s, n }); };
const KEEP = {
  chime: s => { X.gain(s, { berry: 3 }); X.now('draw', { seat: s, n: kind(s, 'critter') }); },
  needle: s => X.now('rvNeedle', { seat: s, left: 2, done: [] }),
  ledger: s => { const o = city(s, c => c.color === 'blue'); X.ask(s, 'rvledger', 'Gain goods equal to the cost of which blue card?', o.map(e => ({ label: X.cn(e.id), card: e.id, h: 'rvCost', d: { seat: s, id: e.id } }))); },
  sandglass: s => { any(s, 1); X.ask(s, 'rvforest', 'Use which forest place?', gs().forest.map((fi, i) => ({ label: D.forest[fi].name + ': ' + D.forest[fi].text, h: 'activate', d: { seat: s, loc: { k: 'forest', i } } }))); },
  townkey: s => { X.now('draw', { seat: s, n: kind(s, 'construction') }); any(s, 2); },
  mask: s => { const c = X.queenCands(s); if (c.length) X.ask(s, 'thistle_regent', 'Play which card for free (worth up to 3)?', c.map(x => ({ label: 'Play ' + X.cn(x.id) + ' for free', card: x.id, h: 'queenGo', d: { seat: s, id: x.id, from: x.from } })).concat([{ label: 'Play none', h: 'noop' }])); },
  glass: s => X.ask(s, 'rvglass', 'Copy which keepsake?', glassOpts(s).map(k => ({ label: R.keeps[k].name + ': ' + R.keeps[k].now, h: 'rvKeep', d: { seat: s, k } }))),
  balance: s => X.now('dLoop', { seat: s, max: 4, min: 0, count: 0, then: { h: 'thAny', d: { seat: s, per: 1 } }, title: 'Discard up to 4 cards (1 good each)' }),
  amulet: s => { P(s).pts++; X.now('draw', { seat: s, n: 2 }); any(s, 3); },
  scope: s => { X.now('draw', { seat: s, n: 1 }); any(s, 1); pearls(s, 1); },
  dial: s => X.now('rvDial', { seat: s, left: 3, done: [] }),
  crown: s => any(s, of(s, 'purple'))
};
H.rvKeep = d => KEEP[kk(d.k)](d.seat);
H.rvCost = d => X.gain(d.seat, C(d.id).cost);
H.rvDial = d => {
  const o = city(d.seat, (c, e) => c.color === 'green' && X.PROD[c.key] && !d.done.includes(e.id)); if (d.left <= 0 || !o.length) return;
  X.ask(d.seat, 'rvdial', 'Run which green card (' + d.left + ' left)?', o.map(e => ({ label: X.cn(e.id) + ': ' + C(e.id).text, card: e.id, h: 'rvDialGo', d: Object.assign({}, d, { id: e.id }) })).concat([{ label: 'Stop', h: 'noop' }]));
};
H.rvDialGo = d => { X.now('prodRun', { seat: d.seat, id: d.id }); X.now('rvDial', { seat: d.seat, left: d.left - 1, done: d.done.concat([d.id]) }); };
const TAN = k => X.ONPLAY[k] || k === 'toppled_hall' || k === 'mudpie_jester' || k === 'river_runner';
H.rvNeedle = d => {
  const s = d.seat, o = city(s, (c, e) => c.color === 'tan' && TAN(c.key) && c.key !== 'rn_well' && !d.done.includes(e.id)); if (d.left <= 0 || !o.length) return;
  X.ask(s, 'rvneedle', 'Use which tan card again?', o.map(e => ({ label: X.cn(e.id), card: e.id, h: 'rvNeedleGo', d: Object.assign({}, d, { id: e.id }) })).concat([{ label: 'Stop', h: 'noop' }]));
};
H.rvNeedleGo = d => {
  const s = d.seat, k = K(d.id); X.now('rvNeedle', { seat: s, left: d.left - 1, done: d.done.concat([d.id]) });
  if (k === 'toppled_hall') { const o = city(s, (c, e) => c.kind === 'construction' && e.id !== d.id && !X.stuck(e)); if (o.length) X.ask(s, 'toppled_hall', 'Choose a building to raze', o.map(e => ({ label: 'Raze ' + X.cn(e.id), card: e.id, h: 'rvRaze', d: { seat: s, target: e.id } }))); }
  else if (k === 'mudpie_jester') { const o = X.foolTargets(s); if (o.length) X.ask(s, 'recipient', 'Move the jester to whose city?', o.map(t => ({ label: 'Choose ' + X.pn(t), h: 'rvJester', d: { seat: s, id: d.id, to: t } }))); }
  else if (k === 'river_runner') X.now('rvUnder', { seat: s, id: d.id });
  else X.ONPLAY[k](s, d.id);
};
H.rvRaze = d => { const e = X.removeFromCity(d.seat, d.target); gs().discard.push(e.id); X.gain(d.seat, X.def(e.id).cost); X.now('draw', { seat: d.seat, n: 2 }); };
H.rvJester = d => { X.removeFromCity(d.seat, d.id); X.placeInCity(d.to, d.id); };

// ---- the eight new cards
X.PROD.river_wharf = s => { if (me(s) && me(s).pearl >= 2) any(s, 2); };
X.PROD.river_ferrymole = s => { if (me(s) && me(s).pearl >= 2) P(s).pts += 2; }; X.SIMPLE.river_ferrymole = 1;
H.rvUnder = d => {
  const p = P(d.seat), o = city(d.seat, (c, e) => c.kind === 'construction' && !p.city.some(y => y.under === e.id && y.id !== d.id));
  X.ask(d.seat, 'rvunder', 'Put the runner under which building?', o.map(e => ({ label: X.cn(e.id), card: e.id, h: 'rvUnderGo', d: { seat: d.seat, id: d.id, at: e.id } })));
};
H.rvUnderGo = d => { const e = P(d.seat).city.find(x => x.id === d.id); if (e) e.under = d.at; };
X.ONPLAY.river_runner = (s, id) => { P(s).pts++; X.now('draw', { seat: s, n: 1 }); X.now('rvUnder', { seat: s, id }); };
X.ONPLAY.river_corsair = s => X.now('rvCorsair', { seat: s, n: 0 });
H.rvCorsair = d => {
  const p = P(d.seat);
  if (!d.stop && d.n < 4 && p.hand.length) return X.ask(d.seat, 'rvswap', 'Discard up to ' + (4 - d.n) + ' cards to draw as many', p.hand.map(id => ({ label: 'Discard ' + X.cn(id), card: id, h: 'rvSwap', d: { seat: d.seat, n: d.n, id } })).concat([{ label: 'Draw ' + d.n + ' now', h: 'rvCorsair', d: { seat: d.seat, n: d.n, stop: 1 } }]));
  const a = []; for (let i = 0; i < d.n; i++) { const c = X.deckTake(); if (c >= 0) a.push(c); }
  if (!a.length) return;
  p.hand.push(...a); const v = a.reduce((n, id) => n + C(id).pts, 0); say(d.seat, 'reveals ' + a.map(X.cn).join(', ') + ' (' + v + ' points).'); if (v >= 7) pearls(d.seat, 1);
};
H.rvSwap = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); gs().discard.push(d.id); X.now('rvCorsair', { seat: d.seat, n: d.n + 1 }); };
// the sloop sails to a rival city with the worker on it
HB.DEST = Object.assign(HB.DEST || {}, { river_sloop: {
  ok: (s, o, e) => o === s && !X.stuck(e) && sloopTo(s).length > 0,
  go: (s, e) => { const o = sloopTo(s); if (o.length === 1) X.now('rvSail', { seat: s, id: e.id, to: o[0] }); else X.ask(s, 'recipient', 'Sail to whose city?', o.map(t => ({ label: 'Choose ' + X.pn(t), h: 'rvSail', d: { seat: s, id: e.id, to: t } }))); }
} });
function sloopTo(s) { const o = []; for (let i = 0; i < gs().np; i++) if (i !== s && X.cityCount(P(i)) < HB.CITY) o.push(i); if (gs().grim && (!SP() || HB.BOX.spider.takes())) o.push('G'); return o; }
H.rvSail = d => {
  const s = d.seat, w = gs().x.river, n = Math.min(3, d.to === 'G' ? w.rp : me(d.to).pearl);
  const mine = P(s).dep.filter(pl => pl.k === 'dest' && pl.c === d.id);
  X.removeFromCity(s, d.id); if (d.to === 'G') gs().grim.city.push(d.id); else X.placeInCity(d.to, d.id);
  mine.forEach(pl => { pl.c = d.id; pl.o = d.to; });
  P(s).pts += n; say(s, 'sails the sloop away and takes ' + n + ' point token' + (n === 1 ? '' : 's') + '.'); any(s, n);
};

// ---- forest places
Object.assign(X.FOREST, {
  forest_river_stones: s => { X.gain(s, { pebble: 2 }); X.now('draw', { seat: s, n: 1 }); },
  forest_river_timber: s => X.ask(s, 'rvtimber', 'Stone or cards?', [{ label: 'Gain 1 resin and 1 pebble', h: 'rvTimber', d: { seat: s } }, { label: 'Draw 4 cards', h: 'draw', d: { seat: s, n: 4 } }]),
  forest_river_picnic: s => { X.gain(s, { berry: 1, pebble: 1 }); X.now('draw', { seat: s, n: 1 }); },
  forest_river_swap: s => X.now('rvEddy', { seat: s, left: 2 }),
});
H.rvTimber = d => X.gain(d.seat, { resin: 1, pebble: 1 });
H.rvEddy = d => {
  const c = X.meadowCards();
  if (d.left <= 0 || !c.length) { X.refill(); X.now('mtake', { seat: d.seat, left: 2, opt: false, taken: [] }); any(d.seat, 1); return; }
  X.ask(d.seat, 'clear', 'Discard a meadow card (' + d.left + ' to go)', c.map(id => ({ label: 'Discard ' + X.cn(id), card: id, h: 'rvEddyGo', d: { seat: d.seat, left: d.left, id } })));
};
H.rvEddyGo = d => { const G = gs(); G.meadow[G.meadow.indexOf(d.id)] = -1; G.discard.push(d.id); X.now('rvEddy', { seat: d.seat, left: d.left - 1 }); };

// ---- special events
Object.assign(X.EVFX, {
  river_e1: (s, ev, i) => { const o = city(s, (c, e) => (c.key === 'river_ferrymole' || c.key === 'kindling_raft') && !X.stuck(e)); if (!o.length) return; X.ask(s, 'rvtuck', 'Tuck one of the two?', o.map(e => ({ label: 'Tuck ' + X.cn(e.id) + (K(e.id) === 'kindling_raft' ? ' for any 2 goods' : ' for 2 point tokens'), card: e.id, h: 'rvTuck', d: { seat: s, i, id: e.id } }))); },
  river_e2: s => { const c = gs().deck.find(id => K(id) === 'goodwife_vole' && X.placeable(s, id, null)); if (c == null) H.rvFive({ seat: s }); else X.ask(s, 'rvmatch', 'A free goodwife, or 5 point tokens?', [{ label: 'Take 5 point tokens', h: 'rvFive', d: { seat: s } }, { label: 'Search the deck and play her free', h: 'rvMatch', d: { seat: s, id: c } }]); },
  river_e3: s => { const n = e => X.rsum(e.stock || {}), e = city(s, c => c.key === 'hoard_cellar').sort((a, b) => n(b) - n(a))[0], k = Math.min(6, n(e)); e.tok += k; say(s, 'puts ' + k + ' point tokens on the ' + X.cn(e.id) + '.'); },
  river_e4: (s, ev, i) => X.now('rvGuests', { seat: s, i, left: 3 }),
  river_e5: s => X.now('rvGifts', { seat: s, left: 6 }),
  river_e6: s => { const c = X.meadowCards().filter(id => C(id).pts <= 3 && X.placeable(s, id, null)); if (c.length) X.ask(s, 'thistle_regent', 'Play which meadow card for free?', c.map(id => ({ label: 'Play ' + X.cn(id) + ' for free', card: id, h: 'queenGo', d: { seat: s, id, from: 'meadow' } })).concat([{ label: 'Play none', h: 'noop' }])); },
});
H.rvTuck = d => { const raft = K(d.id) === 'kindling_raft', e = X.removeFromCity(d.seat, d.id); gs().sev[d.i].tuck.push(e.id); if (raft) any(d.seat, 2); else P(d.seat).pts += 2; };
H.rvFive = d => { P(d.seat).pts += 5; };
H.rvMatch = d => { const G = gs(); G.deck.splice(G.deck.indexOf(d.id), 1); G.limbo.push(d.id); X.shuffle(G.deck); X.startPlay(d.seat, d.id, 'limbo', 'free'); };
H.rvGuests = d => {
  const c = X.meadowCards().filter(id => C(id).kind === 'critter');
  if (d.left <= 0 || !c.length) return X.refill();
  X.ask(d.seat, 'rvguest', 'Tuck a meadow critter here (' + d.left + ' left)', c.map(id => ({ label: 'Tuck ' + X.cn(id), card: id, h: 'rvGuest', d: { seat: d.seat, i: d.i, left: d.left, id } })).concat([{ label: 'Stop', h: 'rvGuests', d: { seat: d.seat, i: d.i, left: 0 } }]));
};
H.rvGuest = d => { const G = gs(); G.meadow[G.meadow.indexOf(d.id)] = -1; G.sev[d.i].tuck.push(d.id); X.now('rvGuests', { seat: d.seat, i: d.i, left: d.left - 1 }); };
H.rvGifts = d => {
  const p = P(d.seat), to = X.cardRecips(d.seat); if (d.left <= 0 || !p.hand.length || !to.length) return;
  const opts = []; for (const t of to) for (const id of p.hand) opts.push({ label: 'Give ' + X.cn(id) + ' to ' + X.pn(t), card: id, h: 'rvGift', d: { seat: d.seat, left: d.left, id, to: t } });
  X.ask(d.seat, 'rvgift', 'Give up to ' + d.left + ' cards, 1 point token each', opts.concat([{ label: 'Stop giving', h: 'noop' }]));
};
H.rvGift = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); X.giveCard(d.to, d.id); p.pts++; X.now('rvGifts', { seat: d.seat, left: d.left - 1 }); };

// ---- the computer's answers
const worth = id => C(id).pts + 0.3 * X.rsum(C(id).cost);
const no = o => o.h === 'noop';
Object.assign(HB.BOXQ = HB.BOXQ || {}, {
  rvuse: (W, s, o) => no(o) ? 0 : 1, rvdest: () => 1, rvgive: (W, s, o) => W.players[s].res[o.res], rvdrop: (W, s, o) => -worth(o.card), rvledger: (W, s, o) => X.rsum(X.def(o.card).cost),
  rvforest: (W, s, o) => -o.d.loc.i, rvglass: () => 0, rvdial: (W, s, o) => no(o) ? 0 : 1, rvneedle: (W, s, o) => no(o) ? 0 : X.def(o.card).key === 'mudpie_jester' ? 0.5 : X.def(o.card).key === 'toppled_hall' ? -1 : 1,
  rvunder: (W, s, o) => -X.def(o.card).pts, rvswap: (W, s, o) => o.card === undefined ? 0 : 1.5 - worth(o.card), rvtimber: (W, s, o) => o.h === 'draw' ? (W.players[s].hand.length < 3 ? 2 : 0) : 1,
  rvtuck: (W, s, o) => X.def(o.card).key === 'kindling_raft' ? 1 : 0, rvmatch: (W, s, o) => o.h === 'rvFive' ? 1 : 0, rvguest: (W, s, o) => o.card === undefined ? 0 : 1, rvgift: (W, s, o) => o.card === undefined ? 0 : 1 - 0.5 * worth(o.card)
});
Object.assign(HB.BOXV = HB.BOXV || {}, { river_bridge: (rem, fut) => 0.6 * fut, river_wharf: rem => 0.8 * rem, river_runner: () => 1.2, river_boatwright: () => 2, river_corsair: () => 0.8, river_sloop: () => 0.8, river_crossing: (rem, fut) => 0.5 * fut, river_ferrymole: rem => 0.7 * rem });
})(typeof globalThis !== 'undefined' ? globalThis : this);

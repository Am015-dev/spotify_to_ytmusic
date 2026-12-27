// The renowned cards: rules of the first set and of the switch for the second one. Dealing, raising, view and the second set's effects are in mist.js.
// One pile for every set that is on. The state { held, spare, occ, chip, arch } lies in G.x of the first box of HB.LEGBOX that is on.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), D = HB.DATA; if (!HB.BOX.mist && typeof require === 'function') require('./mist.js');
const X = HB._, H = X.H, { gs, P } = HB.BOXKIT, M = HB.BOX.mist, def = HB.cardOf, cn = HB.cardName, key = HB.cardKey, { fits, host } = HB.LEG;
const own = (s, k) => P(s).city.find(e => key(e.id) === k), S = () => gs().x[host(gs().x)];
const from3 = s => P(s).hand.map(id => [id, 'hand']).concat(X.meadowCards().map(id => [id, 'meadow']), S().held[s].map(id => [id, 'legend']));
const where = f => f === 'hand' ? 'from your hand' : f === 'meadow' ? 'from the meadow' : 'from your legends';

// ---------- once, when played ----------
X.ONPLAY.rn_heron = s => {
  const c = X.queenCands(s); if (!c.length) return;
  X.ask(s, 'thistle_regent', 'Play a card worth up to 3 points free?', c.map(x => ({ label: 'Play ' + cn(x.id) + ' for free (' + where(x.from) + ')', card: x.id, h: 'queenGo', d: { seat: s, id: x.id, from: x.from } })).concat([{ label: 'Do not play a card', h: 'noop' }]));
};
const roofs = (s, but) => P(s).city.filter(e => def(e.id).kind === 'construction' && e.on == null && e.id !== but);
HB.LEGOK.rn_well = (s, via) => roofs(s, via).some(e => key(e.id) !== 'rn_well');
X.ONPLAY.rn_well = (s, id) => X.ask(s, 'rnwell', 'Put the Silver Well under which building?', roofs(s, id).map(e => ({ label: 'Under ' + cn(e.id) + ' (gain ' + (X.rsum(def(e.id).cost) ? HB.RES.filter(r => def(e.id).cost[r]).map(r => def(e.id).cost[r] + ' ' + X.rn(r, def(e.id).cost[r])).join(', ') : 'no goods') + ')', card: e.id, h: 'rnWell', d: { seat: s, id, at: e.id } })));
H.rnWell = d => { P(d.seat).city.find(e => e.id === d.at).on = d.id; X.gain(d.seat, def(d.at).cost); X.lg(P(d.seat).name + ' finds the price of ' + cn(d.at) + ' in the well.'); X.now('draw', { seat: d.seat, n: 2 }); };

// ---------- green ----------
X.PROD.rn_plot = s => X.now('gainAny', { seat: s, n: 2 });
X.PROD.rn_quill = s => X.now('dLoop', { seat: s, max: 99, min: 0, count: 0, then: { h: 'rnFill', d: { seat: s } }, title: 'Discard any cards, then draw up to your hand limit' });
H.rnFill = d => X.now('draw', { seat: d.seat, n: Math.max(0, X.lim(d.seat) - P(d.seat).hand.length) });

// ---------- places ----------
// the price of an event is still paid: goods, cards, and for the remedy 2 berries and 2 cards of the city
const priceOK = (s, sp) => (!sp.cost || X.afford(P(s).res, sp.cost, 0)) && P(s).hand.length >= (sp.disc || 0) && (sp.key !== 'sev_marsh_fever_remedy' || (P(s).res.berry >= 2 && P(s).city.filter(e => !X.stuck(e)).length >= 2));
HB.priceOK = priceOK; HB.CUT.tavern = () => 4; HB.CUT.arch = () => 3;   // how many goods a way of paying takes off: the weather asks
const openEvents = s => gs().bev.map((e, i) => ({ e: 'b', i, o: e.o, c: D.basicEvents[e.k] })).concat(gs().sev.map((e, i) => ({ e: 's', i, o: e.o, c: D.specialEvents[e.k] }))).filter(x => (x.o === -1 || x.o == null) && (x.e === 'b' || priceOK(s, x.c)));
const tavern = s => from3(s).filter(([id, f]) => (f === 'legend' ? fits(s, id) : X.placeable(s, id, null)) && X.afford(P(s).res, def(id).cost, 4) && X.boxPay(s, id, f, 'tavern'));
Object.assign(HB.DEST, {
  rn_queen: { ok: s => openEvents(s).length > 0, go: s => X.ask(s, 'rnevent', 'Achieve which event?', openEvents(s).map(x => ({ label: 'Achieve ' + x.c.name + ' - ' + x.c.text, h: 'claimEv', d: { seat: s, e: x.e, i: x.i } }))) },
  rn_tavern: { ok: s => tavern(s).length > 0, go: s => X.ask(s, 'rntavern', 'Play which card for 4 goods less?', tavern(s).map(([id, f]) => ({ label: 'Play ' + cn(id) + ' ' + where(f), card: id, h: 'rnTavern', d: { seat: s, id, from: f } }))) },
});
H.rnTavern = d => X.startPlay(d.seat, d.id, d.from, 'tavern');

// ---------- the arch: one building on top ----------
const arch = s => { const a = own(s, 'rn_arch'); return a && !P(s).city.some(e => e.on === a.id) ? a : null; };
// it shares the space of the arch, so a full city is no hindrance: look past any card that is not of its own kind
const onTop = (s, id) => X.placeable(s, id, null) || P(s).city.some(e => !def(e.id).leg && key(e.id) !== key(id) && X.placeable(s, id, new Set([e.id])));
Object.assign(HB.PAY, {
  tavern: d => X.now('waive', Object.assign({}, d, { rem: X.plain(def(d.id).cost), n: 4 })),
  arch: d => { S().arch = d.id; X.now('waive', Object.assign({}, d, { rem: X.plain(def(d.id).cost), n: 3 })); },
});
const old = { moves: M.moves, played: M.played, score: M.score, prePlay: M.prePlay };
M.moves = (s, out) => {
  const add = []; if (arch(s)) for (const [id, f] of from3(s)) { const c = def(id); if (c.kind === 'construction' && X.rsum(c.cost) && (f === 'legend' ? fits(s, id) : onTop(s, id)) && X.afford(P(s).res, c.cost, 3) && X.boxPay(s, id, f, 'arch')) add.push({ type: 'play', card: id, from: f, how: 'arch', label: 'Play ' + c.name + ' on top of the ' + cn(arch(s).id) + ' (3 goods less)' }); }
  const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'); out.splice(at < 0 ? out.length : at, 0, ...add); old.moves(s, out);
};
M.prePlay = d => { if (S().arch === d.id) { delete S().arch; const a = arch(d.seat); if (a) P(d.seat).city.find(e => e.id === d.id).on = a.id; } old.prePlay(d); };
M.played = d => {
  const t = own(d.seat, 'rn_sage'); old.played(d); if (!t || t.id === d.id) return; X.use('fx:rn_sage');
  if (def(d.id).kind === 'critter') X.now('draw', { seat: d.seat, n: 2 }); else X.now('gainAny', { seat: d.seat, n: 1 });
};
M.score = (s, o) => {
  old.score(s, o); const city = P(s).city, mine = l => l.filter(e => e.o === s).length;
  for (const e of city) {
    const k = key(e.id), top = k === 'rn_arch' && city.find(x => x.on === e.id);
    const b = k === 'rn_king' ? 2 * mine(gs().bev) + 3 * mine(gs().sev) : k === 'rn_hall' ? 2 * city.filter(x => def(x.id).kind === 'critter' && def(x.id).unique).length : top ? def(top.id).pts : 0;
    if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); }
  }
};

// both switches lead to the same rules; only the first box that is on answers
for (const b of ['renownx', 'renown']) { const B = HB.BOX[b] = { strip: M.strip }; for (const f of ['setup', 'moves', 'starts', 'prePlay', 'played', 'score', 'view', 'cards']) B[f] = (...a) => host(gs().x) === b ? M[f](...a) : undefined; }

Object.assign(HB.BOXV, { rn_sage: (rem, fut) => 1.1 * fut, rn_queen: (rem, fut, vis) => 3.5 * vis, rn_quill: rem => 1.5 * rem, rn_king: () => 4, rn_arch: (rem, fut, vis, e, p) => p.city.some(x => x.on != null && x.on === e.id) ? 0 : 2.2, rn_plot: rem => 1 * rem, rn_hall: () => 3, rn_tavern: (rem, fut, vis) => 2.4 * vis });
Object.assign(HB.BOXQ, { rnwell: (W, s, o) => X.rsum(def(o.card).cost), rnevent: (W, s, o) => X.withG(W, () => (o.d.e === 'b' ? D.basicEvents[W.bev[o.d.i].k] : D.specialEvents[W.sev[o.d.i].k]).pts || 3), rntavern: (W, s, o) => def(o.card).pts + 0.3 * X.rsum(def(o.card).cost) });
})(typeof globalThis !== 'undefined' ? globalThis : this);

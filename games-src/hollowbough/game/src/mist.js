// Box "Deep in the Mist": rules. State: G.x.mist = { held:[[legend ids] per seat], spare:[ids out of the game], occ:{id:true}, chip:turn }.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), Q = HB.MIST, X = HB._, H = X.H, D = HB.DATA, { gs, P } = HB.BOXKIT, host = x => HB.LEGBOX.find(b => x[b]), S = () => gs().x[host(gs().x)];
const RES = HB.RES, def = HB.cardOf, cn = id => def(id).name, key = id => def(id).key;
const city = co => co === 'G' ? gs().grim.city.map(id => ({ id })) : P(co).city;
const isFarm = e => key(e.id) === 'bramble_allotment' || def(e.id).as === 'bramble_allotment', farms = co => city(co).filter(isFarm).length;
const rivals = s => gs().players.map((p, i) => i).filter(i => i !== s).concat(gs().grim ? ['G'] : []);
const own = (s, k) => P(s).city.find(e => key(e.id) === k);
const greens = (s, ch) => P(s).city.filter(e => def(e.id).color === 'green' && !def(e.id).leg && X.PROD[key(e.id)] && !ch.includes('s' + e.id));

// ---------- allotments and green cards ----------
const either = (k, label, other) => { X.PROD[k] = (s, co, eid, ch) => { const o = other(s, co, eid, ch || []); if (!o) return X.gain(s, { berry: 1 }); X.ask(s, 'mistfarm', Q.cards.find(c => c.key === k).name + ': which?', [{ label: 'Gain 1 berry', h: 'boxGet', d: { seat: s, get: { berry: 1 } } }, { label, h: o.h, d: o.d }]); }; };
either('mist_farm_honey', 'Gain 1 resin', s => ({ h: 'boxGet', d: { seat: s, get: { resin: 1 } } }));
either('mist_farm_snow', 'Draw 2 cards', s => ({ h: 'draw', d: { seat: s, n: 2 } }));
either('mist_farm_coppice', 'Gain 2 twigs', s => ({ h: 'boxGet', d: { seat: s, get: { twig: 2 } } }));
either('mist_farm_sheaf', 'Take 1 point token', s => ({ h: 'mistPts', d: { seat: s, n: 1 } }));
either('mist_farm_rain', 'Run a green card', (s, co, eid, ch) => greens(s, ch.concat(['s' + eid])).length ? { h: 'mistRun', d: { seat: s, left: 1, ch: ch.concat(['s' + eid]) } } : null);
// copied from a rival's city there is nothing of yours to clear away
either('mist_farm_fallow', 'Clear it: 1 twig, 1 resin, 1 card', (s, co, eid) => co === s && P(s).city.some(e => e.id === eid && !X.stuck(e)) ? { h: 'mistFallow', d: { seat: s, id: eid } } : null);
X.PROD.mist_farm_sill = X.PROD.mist_farm_sprout = s => X.gain(s, { berry: 1 }); X.SIMPLE.mist_farm_sill = X.SIMPLE.mist_farm_sprout = 1;
H.mistPts = d => { P(d.seat).pts += d.n; };
H.mistFallow = d => { const e = X.removeFromCity(d.seat, d.id); gs().discard.push(e.id); X.gain(d.seat, { twig: 1, resin: 1 }); X.now('draw', { seat: d.seat, n: 1 }); };
H.mistRun = d => { if (d.left <= 0) return; X.ask(d.seat, 'mistrun', 'Run which green card?', greens(d.seat, d.ch).map(e => ({ label: 'Run ' + cn(e.id) + ': ' + def(e.id).text, card: e.id, h: 'mistRunGo', d: { seat: d.seat, left: d.left, ch: d.ch, id: e.id } }))); };
H.mistRunGo = d => { const ch = d.ch.concat(['s' + d.id]); X.now('mistRun', { seat: d.seat, left: d.left - 1, ch }); X.use('fx:' + key(d.id) + ':run'); X.PROD[key(d.id)](d.seat, d.seat, d.id, ch); };
X.PROD.mist_sweep = (s, co, eid, ch) => { if (S().chip === gs().turn) return; S().chip = gs().turn; X.now('mistRun', { seat: s, left: 2, ch: (ch || []).concat(['s' + eid]) }); };
X.PROD.mist_emporium = (s, co) => { const n = farms(co); X.gain(s, { berry: 3 }); if (n) X.now('gainAny', { seat: s, n }); };
X.PROD.mist_gourd = s => { let n = 0; for (const o of rivals(s)) { const f = farms(o); n += f; if (f && o !== 'G' && !P(o).passed) X.draw(o, f); } X.gain(s, { berry: 1 + n }); };

// ---------- once, when played ----------
X.ONPLAY.mist_skylark = s => { P(s).pts += Math.min(8, P(s).hand.length); };
X.ONPLAY.mist_strongbox = (s, id) => { P(s).city.find(e => e.id === id).tok = 4; };
X.ONPLAY.mist_gaol = s => X.now('mistGaol', { seat: s, left: 2 });
H.mistGaol = d => { if (d.left <= 0) return; const c = P(d.seat).city.filter(e => def(e.id).kind === 'critter' && !def(e.id).leg); if (c.length) X.ask(d.seat, 'mistgaol', 'Send a critter away for 3 goods and 3 point tokens? (' + d.left + ' left)', c.map(e => ({ label: 'Send away ' + cn(e.id), card: e.id, h: 'mistGaolGo', d: { seat: d.seat, left: d.left, id: e.id } })).concat([{ label: 'Send nobody else', h: 'noop' }])); };
H.mistGaolGo = d => { const e = X.removeFromCity(d.seat, d.id); gs().discard.push(e.id); P(d.seat).pts += 3; X.now('gainAny', { seat: d.seat, n: 3 }); X.now('mistGaol', { seat: d.seat, left: d.left - 1 }); };
X.ONPLAY.mist_shield = s => X.now('mistGift', { seat: s, left: 8 });
const canTake = (s, t) => t === 'G' ? !(gs().x.spider && gs().x.spider.done) : !P(t).passed;
H.mistGift = d => {
  const s = d.seat, l = rivals(s).filter(t => canTake(s, t)), p = P(s); if (d.left <= 0 || !l.length || !(p.hand.length || X.rsum(p.res))) return;
  if (l.length === 1) return X.now('mistGiftTo', Object.assign({ to: l[0] }, d));
  X.ask(s, 'mistto', 'A gift for whom? (' + d.left + ' left)', l.map(t => ({ label: 'Give to ' + X.pn(t), h: 'mistGiftTo', d: { seat: s, left: d.left, to: t } })).concat([{ label: 'Stop giving', h: 'noop' }]));
};
H.mistGiftTo = d => {
  const s = d.seat, p = P(s), o = RES.filter(r => p.res[r] > 0).map(r => ({ label: 'Give 1 ' + X.rn(r, 1) + ' to ' + X.pn(d.to), res: r, h: 'mistGiveRes', d: { seat: s, left: d.left, to: d.to, r } }));
  if (X.cardRecips(s).includes(d.to)) for (const id of p.hand) o.push({ label: 'Give ' + cn(id) + ' to ' + X.pn(d.to), card: id, h: 'mistGiveCard', d: { seat: s, left: d.left, to: d.to, id } });
  if (o.length) X.ask(s, 'mistgift', 'Give a gift for 1 point token (' + d.left + ' left)', o.concat([{ label: 'Stop giving', h: 'noop' }]));
};
H.mistGiveRes = d => { P(d.seat).res[d.r]--; if (d.to === 'G' && gs().x.spider) HB.BOX.spider.givenRes(1); else if (d.to !== 'G') P(d.to).res[d.r]++; P(d.seat).pts++; X.now('mistGift', { seat: d.seat, left: d.left - 1 }); };
H.mistGiveCard = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); X.giveCard(d.to, d.id); p.pts++; X.now('mistGift', { seat: d.seat, left: d.left - 1 }); };
// Tansy the Guide: after a draw, one of the new cards may go to a rival
H.mistDrawn = d => {
  const s = d.seat, ids = d.ids.filter(id => P(s).hand.includes(id)), l = X.cardRecips(s); if (!ids.length || !l.length) return;
  const o = []; for (const t of l) for (const id of ids) o.push({ label: 'Give ' + cn(id) + ' to ' + X.pn(t) + ' for 1 point token', card: id, h: 'mistPass', d: { seat: s, to: t, id } });
  X.ask(s, 'mistpass', 'Pass one of the new cards on?', o.concat([{ label: 'Keep them all', h: 'noop' }]));
};
H.mistPass = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); X.giveCard(d.to, d.id); p.pts++; X.use('fx:mist_guide'); };

// ---------- places of your own ----------
const workers = () => { const o = []; gs().players.forEach((p, i) => p.dep.forEach((l, j) => o.push({ o: i, j, l }))); const gr = gs().grim; if (gr) { if (gr.bi >= 0) o.push({ o: 'G', j: 0, l: { k: 'basic', i: gr.bi } }); if (gr.fi >= 0) o.push({ o: 'G', j: 1, l: { k: 'forest', i: gr.fi } }); } if (gs().x.spider) gs().x.spider.at.forEach((l, j) => { if (['basic', 'forest', 'haven', 'dest'].includes(l.k)) o.push({ o: 'G', j, l }); }); return o; };
const place = l => l.k === 'basic' ? D.basic[l.i].name : l.k === 'forest' ? D.forest[gs().forest[l.i]].name : l.k === 'haven' ? D.haven.name : cn(l.c);
const NOCOPY = ['mossgrave_glade', 'candlewick_shrine', 'quietstone_cloister', 'mist_camp', 'river_sloop', 'understudy_jay'];   // the last two are ours: a card that copies must not copy another one without end
function campList(s) {
  const seen = {}, o = [], p = P(s);
  for (const w of workers()) {
    const l = w.l; if (w.o === s || !['basic', 'forest', 'haven', 'dest'].includes(l.k)) continue;
    if (l.k === 'dest') {
      if (l.c < 0) continue; const k = key(l.c); if (def(l.c).leg || NOCOPY.includes(k) || (HB.DEST[k] && !HB.DEST[k].ok(s, l.o, { id: l.c }))) continue;
      if (k === 'lantern_rest' && !X.innCands(s).length) continue; if (k === 'thistle_regent' && !X.queenCands(s).length) continue; if (k === 'dovecote_depot' && p.hand.length < 2) continue; if (k === 'lorewood_college' && !p.city.some(e => !def(e.id).leg)) continue;
    }
    const tag = place(l); if (!seen[tag]) o.push(seen[tag] = l);
  }
  return o;
}
const scoutList = (s, done) => workers().filter(w => (w.l.k === 'basic' || w.l.k === 'forest') && !done.includes(w.o + ':' + w.j));
const barrowList = s => P(s).hand.map(id => [id, 'hand']).concat(X.meadowCards().map(id => [id, 'meadow'])).filter(([id]) => !def(id).leg && X.placeable(s, id, null));
Object.assign(HB.DEST, {
  mist_camp: { ok: s => campList(s).length > 0, go: s => X.ask(s, 'mistcamp', 'Use which place a rival stands on?', campList(s).map(l => ({ label: 'Use ' + place(l), h: 'mistCamp', d: { seat: s, loc: l } }))) },
  mist_scout: { ok: s => scoutList(s, []).length > 0, go: s => X.now('mistScout', { seat: s, left: 2, done: [] }) },
  mist_barrow: { perm: 1, cap: s => own(s, 'hollow_sexton') ? 2 : 1, ok: s => barrowList(s).length > 0, go: s => X.ask(s, 'mistbarrow', 'Play which card for free?', barrowList(s).map(([id, from]) => ({ label: 'Play ' + cn(id) + ' free (' + (from === 'hand' ? 'from your hand' : 'from the meadow') + ')', card: id, h: 'queenGo', d: { seat: s, id, from } }))) },
});
H.mistCamp = d => {
  const s = d.seat, l = d.loc;
  if (l.k === 'basic' || l.k === 'forest') return X.now('activate', { seat: s, loc: l });
  if (l.k === 'dest' && key(l.c) === 'hoard_cellar') { const e = P(l.o).city.find(x => x.id === l.c); X.gain(s, e.stock); for (const r of RES) e.stock[r] = 0; return; }
  X.now('locFx', { seat: s, loc: l.k === 'dest' ? { k: 'dest', o: l.o, c: l.c, free: true } : l, noSly: true });
};
H.mistScout = d => { if (d.left <= 0) return; const l = scoutList(d.seat, d.done); if (l.length) X.ask(d.seat, 'mistscout', 'Use which worker\'s place? (' + d.left + ' left)', l.map(w => ({ label: 'Use ' + place(w.l) + ' (' + (w.o === d.seat ? 'yours' : X.pn(w.o)) + ')', h: 'mistScoutGo', d: { seat: d.seat, left: d.left, done: d.done, tag: w.o + ':' + w.j, loc: { k: w.l.k, i: w.l.i } } })).concat([{ label: 'Use no other', h: 'noop' }])); };
H.mistScoutGo = d => { X.now('activate', { seat: d.seat, loc: d.loc }); X.now('mistScout', { seat: d.seat, left: d.left - 1, done: d.done.concat([d.tag]) }); };

// ---------- paying: swap a card up into its legend, or spend the strongbox ----------
const boxTok = s => { const e = own(s, 'mist_strongbox'); return e ? e.tok : 0; };
Object.assign(HB.PAY, {
  legend: d => { const p = P(d.seat), e = p.city.find(x => x.id === d.via); if (e.occ) S().occ[d.id] = true; X.removeFromCity(d.seat, d.via, { moveTo: d.id }); gs().discard.push(d.via); for (const l of p.dep) if (l.k === 'dest' && l.c === d.via) l.c = d.id; X.lg(p.name + ' raises ' + cn(d.via) + ' into ' + cn(d.id) + '.'); X.now('afterPay', d); },
  strongbox: d => { const t = boxTok(d.seat), c = def(d.id).cost, o = []; for (let n = 1; n <= t; n++) if (X.afford(P(d.seat).res, c, 2 * n)) { o.push({ label: 'Spend ' + n + ' point token' + (n > 1 ? 's' : '') + ': ' + 2 * n + ' goods off', h: 'mistBox', d: Object.assign({}, d, { n }) }); if (2 * n >= X.rsum(c)) break; } X.ask(d.seat, 'mistbox', 'Spend how many tokens of the strongbox?', o); },
});
H.mistBox = d => { own(d.seat, 'mist_strongbox').tok -= d.n; X.now('waive', Object.assign({}, d, { rem: Object.assign({}, def(d.id).cost), n: 2 * d.n })); };
// the ways a legend of mine may come out: give up the card in its banner, or, without such a card, pay it
HB.LEGOK = {};   // what a legend needs besides room
const isBase = (e, c) => (key(e.id) === c.as || def(e.id).as === c.as) && !X.stuck(e);
const fits = (s, id, via) => X.placeable(s, id, via == null ? null : new Set([via])) && (!HB.LEGOK[key(id)] || HB.LEGOK[key(id)](s, via)) && (via != null || !P(s).city.some(e => isBase(e, def(id))));
HB.LEG = { fits, host, held: s => { const b = host(gs().x || {}); return b ? gs().x[b].held[s] : []; } };
function legendMoves(s, out) {
  const p = P(s);
  for (const id of S().held[s]) {
    const c = def(id), add = (how, via, text) => { const m = { type: 'play', card: id, from: 'legend', how }; if (via != null) m.via = via; m.label = 'Play ' + c.name + ' ' + text; out.push(m); };
    if (fits(s, id) && X.afford(p.res, c.cost, 0)) add('pay', null, '(pay its price)');
    for (const e of p.city) if (isBase(e, c) && fits(s, id, e.id)) add('legend', e.id, 'free (give up ' + cn(e.id) + ')');
  }
}
function boxMoves(s, out) {
  const t = boxTok(s); if (!t) return;
  const src = P(s).hand.map(id => [id, 'hand']).concat(X.meadowCards().map(id => [id, 'meadow']), S().held[s].map(id => [id, 'legend']));
  for (const [id, from] of src) { const c = def(id); if (X.rsum(c.cost) && (from === 'legend' ? fits(s, id) : X.placeable(s, id, null)) && X.afford(P(s).res, c.cost, 2 * t) && X.boxPay(s, id, from, 'strongbox')) out.push({ type: 'play', card: id, from, how: 'strongbox', label: 'Play ' + c.name + ' with the strongbox' }); }
}

const crowned = (s, o) => { const e = own(s, 'mist_crowned'), b = e ? Math.max(0, ...rivals(s).map(r => city(r).filter(x => def(x.id).color === 'purple').length)) : 0; if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } };
// two parts of the box with switches of their own: the 8 new allotments and the 5 founder cards. Which cards are in play: inPlay in engine.js
HB.BOX.allots = {}; HB.BOX.founder = { score: (s, o) => { if (!gs().x.mist) crowned(s, o); } };
HB.BOX.mist = {
  setup() {
    const G = gs(), ids = []; for (let i = 0; i < HB.NALL; i++) if (HB.inPlay(G, i) && (def(i).leg || (G.x.mist && key(i) === 'bramble_allotment'))) ids.push(i);
    const out = new Set(ids); G.deck = G.deck.filter(i => !out.has(i));
    G.meadow = G.meadow.map(i => out.has(i) ? G.deck.pop() : i); for (const p of G.players) p.hand = p.hand.map(i => out.has(i) ? G.deck.pop() : i);
    const L = X.shuffle(ids.filter(i => def(i).leg)), deal = k => L.splice(L.findIndex(i => def(i).kind === k), 1)[0];
    Object.assign(S(), { held: G.players.map(() => [deal('construction'), deal('critter')]), spare: L.concat(ids.filter(i => !def(i).leg)), occ: {}, chip: 0 });
  },
  moves(s, out) { const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = []; legendMoves(s, add); boxMoves(s, add); out.splice(at < 0 ? out.length : at, 0, ...add); },
  starts(d) { const h = S().held[d.seat], i = h.indexOf(d.id); if (i >= 0) h.splice(i, 1); },
  prePlay(d) { if (S().occ[d.id]) { delete S().occ[d.id]; P(d.seat).city.find(e => e.id === d.id).occ = true; } },
  played(d) {
    const c = def(d.id), gr = gs().grim;
    if (c.leg && gr && !gs().x.spider) { gr.pts += 3; X.now('grimPlay', { fromSeat: d.seat, id: d.id }); }
    const t = own(d.seat, 'mist_clover'); if (!t || t.id === d.id) return; X.use('fx:mist_clover');
    if (c.kind === 'critter') X.now('gainAny', { seat: d.seat, n: 1 }); else X.now('draw', { seat: d.seat, n: 2 });
  },
  drawn(s, ids) { if (own(s, 'mist_guide')) X.now('mistDrawn', { seat: s, ids }); },
  score(s, o) {
    if (gs().x.mist) crowned(s, o);
    for (const e of P(s).city) {
      const k = key(e.id); let b = 0;
      if (k === 'mist_bastion') b = 2 * P(s).city.filter(x => def(x.id).kind === 'construction' && !def(x.id).unique).length;
      if (k === 'mist_matron') b = e.pair != null && farms(s) > 0 ? 5 : 0;
      if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); }
    }
  },
  // the rivals' legends go back among the ones nobody was dealt: a seat cannot tell them apart
  strip(v, seat) { const w = v.x[host(v.x)]; w.held.forEach((h, i) => { if (i !== seat) w.spare.push(...h.splice(0)); }); w.spare.sort((a, b) => a - b); },
  cards(f) { S().spare.concat(...S().held).forEach(id => f(id, 'legends')); },
  view(s) {
    const h = S().held[s];
    return { tab: 'Legends', title: 'Your legends', count: h.length, head: ['Kept aside: no hand space needed'], note: null,
      groups: [{ h: 'Give up the card it grows from, or pay', rows: h.map(id => { const c = def(id), base = HB.DATA.cards.find(x => x.key === c.as).name; return { tg: 'p:legend:' + id, pic: c.pic, name: c.name, text: c.text, tag: costText(c.cost) + ', or give up ' + base + '. ' + c.pts + ' points', why: 'You need ' + costText(c.cost) + ', or ' + base + ' in your city.' }; }) }] };
  },
};
HB.CUT.strongbox = s => 2 * boxTok(s);
const costText = c => RES.filter(r => c[r]).map(r => c[r] + ' ' + X.rn(r, c[r])).join(', ');
const v = (k, f) => { HB.BOXV[k] = f; };
for (const c of Q.cards) if (c.farm) v(c.key, rem => 1.2 * rem);
v('mist_gourd', rem => 1.3 * rem); v('mist_emporium', rem => 3 * rem); v('mist_sweep', rem => 1.6 * rem); v('mist_crowned', () => 2); v('mist_bastion', () => 4); v('mist_matron', () => 2); v('mist_shield', () => 3); v('mist_skylark', () => 3); v('mist_gaol', () => 3);
for (const k of ['mist_guide', 'mist_camp', 'mist_scout', 'mist_barrow', 'mist_strongbox', 'mist_clover']) v(k, (rem, fut) => 1.5 * fut);
const first = (W, s, o) => o.h === 'noop' ? 0 : 0.5;
Object.assign(HB.BOXQ, { mistfarm: (W, s, o) => o.d.get && o.d.get.berry ? 1 : 1.1, mistrun: () => 1, mistgaol: (W, s, o) => o.h === 'noop' ? 0 : 2, mistto: first, mistgift: (W, s, o) => o.h === 'noop' ? 0 : o.res === 'berry' || o.res === 'twig' ? 0.3 : -0.2, mistpass: (W, s, o) => o.h === 'noop' ? 0 : -0.1, mistcamp: () => 1, mistscout: first, mistbarrow: (W, s, o) => def(o.d.id).pts, mistbox: (W, s, o) => -o.d.n });
})(typeof globalThis !== 'undefined' ? globalThis : this);

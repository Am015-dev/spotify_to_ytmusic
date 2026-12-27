// Rules of the nine more finds. They live in the state of The Mountain Trail; hooks in trail.js: beastLocs, mtBeast, mtSpot, mtGot, score, step.
// w.toks = point tokens of a seat at the last step (Stream Panner), S().disc = length of the discard pile at the last step, S().vult = cards for the Red Vulture, S().loft = goods off in the loft.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'); if (!HB.BOX.trail && typeof require === 'function') require('./trail.js');
const X = HB._, H = X.H, RES = HB.RES, D = HB.DATA, F = HB.TRAIL.finds, { gs, P } = HB.BOXKIT, S = () => gs().x.trail, me = s => S().pl[s], FI = k => F.findIndex(c => c.key === k);
const mine = (s, k) => me(s).got.find(e => F[e.k].key === k), cn = HB.cardName, def = HB.cardOf, half = n => Math.ceil(n / 2);
const T = HB.TRAILX; HB.BOX.trailx = {};
T.ignores = (s, season) => season === 1 && !!mine(s, 'snow_walker');

// ---------- the boar: use a green card of any city ----------
const NOBOAR = ['hoard_cellar', 'toll_arch', 'sm_rowdy'];
T.boar = s => {
  const out = [], add = (co, e) => { const c = def(e.id); if (c.color !== 'green' || c.leg || !X.PROD[c.key] || (co !== s && NOBOAR.includes(c.key))) return; out.push({ label: 'Onto ' + c.name + (co === s ? '' : ' of ' + X.pn(co)) + ': ' + c.text, card: e.id, d: { seat: s, b: 'furrow_boar', card: e.id, co } }); };
  for (let o = 0; o < gs().np; o++) for (const e of P(o).city) add(o, e); if (gs().grim) for (const id of gs().grim.city) add('G', { id }); return out;
};
T.onBoar = d => { if (d.co === d.seat) X.now('prodRun', { seat: d.seat, id: d.card }); else X.now('moleGo', { seat: d.seat, co: d.co, id: d.card, ch: [] }); X.now('gainAny', { seat: d.seat, n: 1 }); X.now('draw', { seat: d.seat, n: 1 }); };

// ---------- the peacock: half of the cards an event asks for ----------
const COL = { production: 'green', destination: 'red', governance: 'blue', traveler: 'tan', prosperity: 'purple' };
const colours = (s, need) => { const have = c => P(s).city.filter(e => def(e.id).color === COL[c]).length, k = Object.keys(need); return k.length > 1 && k.every(c => need[c] === 1) ? k.filter(have).length >= half(k.length) : k.every(c => have(c) >= half(need[c])); };
T.peacock = s => {
  const p = P(s), out = [], has = k => p.city.some(e => HB.cardKey(e.id) === k || def(e.id).as === k), add = (e, i, c) => out.push({ label: 'Achieve ' + c.name + ' with half of the cards - ' + c.text, d: { seat: s, b: 'proud_peacock', loc: { k: 'event', e, i } } });
  gs().bev.forEach((e, i) => { const c = D.basicEvents[e.k]; if (e.o === -1 && !X.evOK(s, 'b', i) && p.city.length >= half(c.count || 0) && colours(s, c.need)) add('b', i, c); });
  gs().sev.forEach((e, i) => {
    const c = D.specialEvents[e.k]; if (e.o !== -1 || X.evOK(s, 's', i) || c.test || !HB.priceOK(s, c)) return;   // events with a test of their own belong to boxes that do not go with the trail
    if (c.req && c.req.length && c.req.filter(has).length < half(c.req.length)) return;
    if (c.need && p.city.filter(x => { const q = c.need, y = def(x.id); return q.color ? y.color === q.color : y.kind === q.kind && !!y.unique === q.unique; }).length < half(c.need.n)) return;
    if (c.colors && !colours(s, c.colors)) return;
    add('s', i, c);
  });
  return out;
};

// ---------- the vulture ----------
T.onVulture = d => { const p = P(d.seat), a = gs().discard, n = Math.min(3, a.length, X.lim(d.seat) - p.hand.length); if (n > 0) p.hand.push(...a.splice(a.length - n)); S().disc = a.length; X.lg(p.name + ' takes ' + Math.max(0, n) + ' cards from the discard pile.'); };
const vulture = () => gs().players.findIndex(p => p.dep.some(x => x.k === 'tdisc'));
H.mxVulture = d => {
  const p = P(d.seat), a = gs().discard, l = (S().vult || []).filter(id => a.includes(id)); if (!l.length || p.hand.length >= X.lim(d.seat)) { S().vult = []; return; }
  X.ask(d.seat, 'ttake', 'Red Vulture: take which discarded card?', l.map(id => ({ label: 'Take ' + cn(id), card: id, h: 'mxVultOne', d: { seat: d.seat, id } })).concat([{ label: 'Take no more', h: 'mxVultEnd' }]));
};
H.mxVultOne = d => { const a = gs().discard; a.splice(a.indexOf(d.id), 1); P(d.seat).hand.push(d.id); X.use('trail:fx:red_vulture'); X.now('mxVulture', { seat: d.seat }); };
H.mxVultEnd = () => { S().vult = []; };

// ---------- after every step: tokens gained, cards discarded ----------
const toks = s => P(s).pts + P(s).city.reduce((n, e) => n + e.tok, 0);
T.step = () => {
  const G = gs(), t = S(), n = G.discard.length;
  t.pl.forEach((w, s) => { if (!mine(s, 'gold_panner')) return; const a = toks(s), d = a - (w.toks == null ? a : w.toks); w.toks = a; if (d > 0 && G.cur === s && !(G.x.spider && G.x.spider.now) && G.phase !== 'over') { X.use('trail:fx:gold_panner'); X.now('mxPan', { seat: s, n: d }); } });
  const v = vulture();
  if (v >= 0 && t.disc != null && n > t.disc && (G.x.spider ? (G.x.spider.now || G.cur !== v) && !G.players[v].passed : G.cur !== v)) { if (!(t.vult || []).length) { const i = G.ag.findIndex(a => a.h === 'endTurn'); G.ag.splice(i < 0 ? G.ag.length : i, 0, { h: 'mxVulture', d: { seat: v } }); } t.vult = (t.vult || []).concat(G.discard.slice(t.disc)); }
  t.disc = v >= 0 ? n : null;
};
H.mxPan = d => X.now('dLoop', { seat: d.seat, max: d.n, min: 0, count: 0, then: { h: 'mxPanDraw', d: { seat: d.seat, n: d.n } }, title: 'Stream Panner: discard up to ' + d.n + ', then draw ' + d.n });
H.mxPanDraw = d => X.now('draw', { seat: d.seat, n: d.n });

// ---------- the loft ----------
const loft = s => P(s).hand.map(id => [id, 'hand']).concat(X.meadowCards().map(id => [id, 'meadow']), HB.LEG.held(s).map(id => [id, 'legend'])).filter(([id, f]) => (f === 'legend' ? HB.LEG.fits(s, id) : X.placeable(s, id, null)) && X.afford(P(s).res, def(id).cost, S().loft) && X.boxPay(s, id, f, 'loft'));
T.onLoft = s => X.now('dLoop', { seat: s, max: 99, min: 0, count: 0, then: { h: 'mxLoft', d: { seat: s } }, title: 'Tinker\'s Loft: each discarded card takes 1 good off a price' });
H.mxLoft = d => { S().loft = d.count; const l = loft(d.seat); if (l.length) X.ask(d.seat, 'txloft', 'Play a card for ' + d.count + ' goods less?', l.map(([id, f]) => ({ label: 'Play ' + cn(id) + (f === 'hand' ? ' from your hand' : f === 'meadow' ? ' from the meadow' : ' from your legends'), card: id, h: 'mxLoftGo', d: { seat: d.seat, id, from: f } })).concat([{ label: 'Play nothing', h: 'noop' }])); };
H.mxLoftGo = d => X.startPlay(d.seat, d.id, d.from, 'loft');
HB.PAY.loft = d => X.now('waive', Object.assign({}, d, { rem: X.plain(def(d.id).cost), n: S().loft }));
HB.CUT.loft = () => S().loft;

// ---------- once ----------
T.onGot = (s, k) => {
  if (k === 'gold_panner') me(s).toks = toks(s);
  if (k === 'sky_choir') X.now('dLoop', { seat: s, max: 99, min: 0, count: 0, then: { h: 'rnFill', d: { seat: s } }, title: 'Sky Choir: discard any cards, then draw up to your hand limit' });
  if (k === 'glow_cave') { const t = S(); for (let i = 0; i < 4; i++) { const id = X.deckTake(); if (id >= 0) t.hold.push(id); } X.lg(P(s).name + ' turns up ' + t.hold.map(cn).join(', ') + '.'); const n = c => t.hold.filter(id => def(id).color === c).length; X.gain(s, { berry: n('green'), twig: n('tan'), resin: n('red'), pebble: n('blue') }); if (n('purple')) X.now('gainAny', { seat: s, n: n('purple') }); X.now('mxCave', { seat: s }); }
};
H.mxCave = d => { const t = S(), p = P(d.seat); if (!t.hold.length || p.hand.length >= X.lim(d.seat)) return H.mxCaveEnd(); X.ask(d.seat, 'ttake', 'Glowing Cave: take which cards?', t.hold.map(id => ({ label: 'Take ' + cn(id), card: id, h: 'mxCaveOne', d: { seat: d.seat, id } })).concat([{ label: 'Discard the rest', h: 'mxCaveEnd' }])); };
H.mxCaveOne = d => { const t = S(); t.hold.splice(t.hold.indexOf(d.id), 1); P(d.seat).hand.push(d.id); X.now('mxCave', { seat: d.seat }); };
H.mxCaveEnd = () => { gs().discard.push(...S().hold.splice(0)); };
T.bell = s => { const n = {}; for (const e of P(s).city) { const c = def(e.id).color; n[c] = (n[c] || 0) + 1; } const v = Object.values(n); return 3 + (v.length ? Math.min(...v) : 0); };

// ---------- the Snow Walker keeps a second find of the High passes ----------
const keep = H.mtKeep;
H.mtKeep = d => { const more = d.area === 1 && mine(d.seat, 'snow_walker') ? S().row.map((k, i) => ({ k, i })).filter(x => x.i !== d.i) : []; keep(d); if (more.length) X.now('mxSecond', { seat: d.seat, more }); };
H.mxSecond = d => { const p = P(d.seat), can = p.hand.length + X.rsum(p.res), l = d.more.filter(x => x.i <= can); if (l.length) X.ask(d.seat, 'txsecond', 'Snow Walker: keep a second find?', l.map(x => ({ label: F[x.k].name + ' (' + (x.i ? 'pay ' + x.i : 'free') + '): ' + F[x.k].text, h: 'mxSecondGo', d: { seat: d.seat, k: x.k, i: x.i } })).concat([{ label: 'Keep one only', h: 'noop' }])); };
H.mxSecondGo = d => { const t = S(), a = t.deck[1]; a.splice(a.indexOf(d.k), 1); t.row = [d.k]; X.use('trail:fx:snow_walker'); X.now('mtCost', { seat: d.seat, left: d.i }); };

Object.assign(HB.BOXQ, { txloft: (W, s, o) => o.card === undefined ? 0 : def(o.card).pts + 0.3 * X.rsum(def(o.card).cost), txsecond: (W, s, o) => o.h === 'noop' ? 0 : 2 - o.d.i });
})(typeof globalThis !== 'undefined' ? globalThis : this);

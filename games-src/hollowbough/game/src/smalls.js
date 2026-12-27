// Rules of the three small printed packs (data-smalls.js).
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), X = HB._, H = X.H, D = HB.DATA, { gs, P } = HB.BOXKIT;
const key = X.key, cn = X.cn, CARD = X.def;
const mine = (s, k) => P(s).city.filter(e => key(e.id) === k);
const ask = (s, kind, title, opts) => X.ask(s, kind, title, opts);   // every option carries d.v: what the computer players think it is worth
const skip = (label, v) => ({ label: label || 'No, thank you', h: 'noop', d: { v: v || 0.05 } });
const rivals = s => { const o = []; for (let i = 0; i < gs().np; i++) if (i !== s) o.push(i); if (gs().x.spider && !gs().x.spider.done) o.push('G'); return o; };   // the spider, not the bear
const worth = id => 0.4 + CARD(id).pts * 0.6 + (CARD(id).color === 'green' ? 0.5 : 0);
const bonus = (o, e, n) => { if (n) { o.bonus += n; o.det.push({ card: e.id, bonus: n }); } };
const entry = (co, id) => co === 'G' ? null : X.ent(P(co), id);

// ---------- the little ones ----------
HB.BOX.cubs = { score(s, o) { const n = mine(s, 'sm_cubs').length; for (const e of mine(s, 'sm_cub_school')) bonus(o, e, 2 * n); } };
X.PROD.sm_cubs = s => { const n = mine(s, 'sm_cubs').length; P(s).pts += n; X.draw(s, n); };

// ---------- fairground news ----------
HB.BOX.news = {
  claimed(s) { for (const e of mine(s, 'sm_sheet')) { e.tok++; X.use('sm:sheet'); } },
  score(s, o) {
    for (const e of mine(s, 'sm_sheet')) bonus(o, e, e.tok >= 3 ? 3 : 0);
    const c = mine(s, 'sm_champion'); for (const e of c) bonus(o, e, 2 * (c.length - 1));
  },
};
X.PROD.sm_fair = (s, co, eid) => {
  const n = X.cityEntries(co).filter(e => e.id !== eid && CARD(e.id).color === 'green').length; if (!n) return;
  ask(s, 'smfair', 'Lantern Fair: cards or goods?', [{ label: 'Draw ' + n + (n === 1 ? ' card' : ' cards'), h: 'smFairCards', d: { seat: s, n, v: n * 0.6 } }].concat(n >= 2 ? [{ label: 'Take ' + Math.floor(n / 2) + ' goods of any kind', h: 'smFairGoods', d: { seat: s, n: Math.floor(n / 2), v: Math.floor(n / 2) } }] : []));
};
H.smFairCards = d => { X.draw(d.seat, d.n); };
H.smFairGoods = d => X.now('gainAny', { seat: d.seat, n: d.n });
const COL = ['tan', 'red', 'blue', 'purple'];
HB.DEST.sm_ball = { ok: s => P(s).hand.length < X.lim(s), fx: s => ask(s, 'smball', 'Ball Ground: name a colour', COL.map(c => ({ label: 'Name ' + c, h: 'smBall', d: { seat: s, c, v: c === 'tan' ? 1 : c === 'red' ? 0.8 : 0.6 } }))) };
H.smBall = d => {
  const p = P(d.seat), before = p.hand.length; X.draw(d.seat, 4); X.use('sm:ball');
  if (p.hand.slice(before).some(id => CARD(id).color === d.c)) { p.pts += 3; X.lg(p.name + ' finds a ' + d.c + ' card and takes 3 point tokens.'); }
};
X.ONPLAY.sm_tosser = s => {
  const t = P(s).res.twig, o = [];
  if (t >= 3) o.push({ label: 'Pay 3 twigs: 4 point tokens', h: 'smTossFlat', d: { seat: s, v: 2 } });
  if (t >= 1) o.push({ label: 'Pay 1 twig: turn up a card', h: 'smTossTurn', d: { seat: s, sum: 0, v: 1 } });
  if (o.length) ask(s, 'smtoss', 'Ribbon Tosser: your act', o.concat([skip('No act', 0.2)]));
};
H.smTossFlat = d => { P(d.seat).res.twig -= 3; P(d.seat).pts += 4; X.use('sm:tossflat'); };
H.smTossTurn = d => {
  const p = P(d.seat), c = X.deckTake(); if (c < 0) return;
  p.res.twig--; gs().discard.push(c); const sum = d.sum + CARD(c).pts; X.use('sm:tossturn'); X.lg(p.name + ' turns up ' + cn(c) + ' (' + sum + ' so far).');
  if (sum >= 6) { p.pts += 6; X.lg(p.name + ' takes 6 point tokens.'); return; }
  if (p.res.twig > 0) ask(d.seat, 'smtoss', sum + ' of 6 points. Turn another?', [{ label: 'Pay 1 twig: turn up a card', h: 'smTossTurn', d: { seat: d.seat, sum, v: 1 } }, skip('Stop', 0.2)]);
};
X.PROD.sm_caller = s => {
  if (P(s).hand.length < 2) return; const to = X.cardRecips(s); 
  ask(s, 'smcall', 'Town Caller: give 2 cards for 3 point tokens?', P(s).hand.map(id => ({ label: 'Give ' + cn(id) + ' and 1 more', card: id, h: 'smCall', d: { seat: s, id, v: 1.6 - worth(id) * 0.4 } })).concat([skip('Keep my cards', 0.3)]));
};
H.smCall = d => ask(d.seat, 'smcall2', 'The second card', P(d.seat).hand.filter(id => id !== d.id).map(id => ({ label: 'Give ' + cn(id), card: id, h: 'smCall2', d: { seat: d.seat, a: d.id, id, v: 2 - worth(id) } })));
H.smCall2 = d => X.pickRecip(d.seat, X.cardRecips(d.seat), 'Which rival gets the 2 cards?', 'smCallGo', d);
H.smCallGo = d => { const p = P(d.seat); for (const id of [d.a, d.id]) { p.hand.splice(p.hand.indexOf(id), 1); X.giveCard(d.to, id); } p.pts += 3; X.use('sm:caller'); X.lg(p.name + ' gives 2 cards away for 3 point tokens.'); };

// ---------- the old schemer ----------
HB.BOX.schemers = {
  score(s, o) {
    for (const e of mine(s, 'sm_ruler')) bonus(o, e, Math.max(0, ...rivals(s).concat(gs().grim && !rivals(s).includes('G') ? ['G'] : []).map(r => gs().bev.concat(gs().sev).filter(x => x.o === r).length)));
  },
};
const loot = s => { const out = []; for (const o of rivals(s)) for (const e of X.cityEntries(o)) { const c = CARD(e.id); if (c.color === 'green' && !X.stuck(e) && e.pair == null && key(e.id) !== 'sm_rowdy' && X.placeable(s, e.id, null)) out.push({ o, id: e.id }); } return out; };
X.PROD.sm_rowdy = (s, co, eid) => { const e = entry(co, eid); if (!e) return; if (e.moved) X.now('smDrop', { seat: co, n: 2 }); else if (!e.tried) { e.tried = 1; X.now('smRowdy', { seat: s, id: eid }); } };
H.smRowdy = d => { const l = loot(d.seat); if (l.length) ask(d.seat, 'smloot', 'Take which green card?', l.map(x => ({ label: cn(x.id) + ' of ' + X.pn(x.o), card: x.id, h: 'smSteal', d: { seat: d.seat, o: x.o, card: x.id, id: d.id, v: worth(x.id) } }))); };
H.smSteal = d => {
  if (d.o === 'G') { const c = gs().grim.city; c.splice(c.indexOf(d.card), 1); X.placeInCity(d.seat, d.card); X.removeFromCity(d.seat, d.id); X.use('sm:steal'); X.lg(P(d.seat).name + ' takes ' + cn(d.card) + ' from ' + X.pn('G') + ' and leaves ' + cn(d.id) + ' behind.'); HB.BOX.spider.robbed(d.id); X.now('onPlay', { seat: d.seat, id: d.card }); return; }
  const old = X.ent(P(d.o), d.card), keep = { tok: old.tok, stock: old.stock };
  X.removeFromCity(d.o, d.card); Object.assign(X.placeInCity(d.seat, d.card), keep);
  X.removeFromCity(d.seat, d.id); X.placeInCity(d.o, d.id).moved = true;
  X.use('sm:steal'); X.lg(P(d.seat).name + ' takes ' + cn(d.card) + ' from ' + P(d.o).name + ' and leaves ' + cn(d.id) + ' behind.');
  X.now('onPlay', { seat: d.seat, id: d.card }); X.now('smDrop', { seat: d.o, n: 2 });
};
H.smDrop = d => { const p = P(d.seat); if (d.n <= 0 || !p.hand.length) return; ask(d.seat, 'smdrop', 'The Schemer: discard ' + d.n + (d.n === 1 ? ' card' : ' cards'), p.hand.map(id => ({ label: 'Discard ' + cn(id), card: id, h: 'smDropOne', d: { seat: d.seat, n: d.n, id, v: 3 - worth(id) } }))); };
H.smDropOne = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); gs().discard.push(d.id); X.now('smDrop', { seat: d.seat, n: d.n - 1 }); };
X.ONPLAY.sm_robber = s => { const l = rivals(s).filter(o => o === 'G' || !P(o).passed), n = o => o === 'G' ? gs().x.spider.hand.length : P(o).hand.length; if (l.length) ask(s, 'smswap', 'Swap hands with whom?', l.map(o => ({ label: X.pn(o) + ' (' + n(o) + ' cards)', h: o === 'G' ? 'spSwap' : 'smTrim', d: { seat: s, o, v: n(o) - P(s).hand.length } }))); };
// a hand bigger than your limit is first cut down by its owner
H.smTrim = d => { for (const [a, b] of [[d.o, d.seat], [d.seat, d.o]]) { const n = P(a).hand.length - X.lim(b); if (n > 0) X.now('smDrop', { seat: a, n }); } X.now('smSwap', d); };
H.smSwap = d => { const a = P(d.seat), b = P(d.o), h = a.hand; a.hand = b.hand; b.hand = h; X.use('sm:swap'); X.lg(a.name + ' swaps hands with ' + b.name + '.'); };

const QV = (W, s, o) => o.d && o.d.v != null ? o.d.v : 0;
for (const k of ['smfair', 'smball', 'smtoss', 'smcall', 'smcall2', 'smloot', 'smdrop', 'smswap']) HB.BOXQ = Object.assign(HB.BOXQ || {}, { [k]: QV });
HB.BOXV = Object.assign(HB.BOXV || {}, { sm_cubs: rem => 1.2 * rem, sm_cub_school: () => 3, sm_sheet: () => 1.5, sm_fair: rem => 0.8 * rem, sm_ball: rem => 0.6 * rem, sm_tosser: () => 2, sm_champion: () => 2, sm_caller: rem => 0.8 * rem, sm_rowdy: () => 1.5, sm_ruler: () => 2, sm_robber: () => 0.5 });
})(typeof globalThis !== 'undefined' ? globalThis : this);

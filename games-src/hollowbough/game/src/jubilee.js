// The Jubilee (box x6): rules. State: G.x.jubilee = { rib, side:[0 gain | 1 trade per market token], mark (Sharp Whiskers), wild:[bool per basic place], pile:[forest numbers], pl:[{ offer, power, pts, wild, stash, spent, own:[forest numbers] }] }
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), J = HB.JUBILEE, X = HB._, H = X.H, RES = HB.RES, D = HB.DATA, { gs, P } = HB.BOXKIT, S = () => gs().x.jubilee, me = s => S().pl[s];
const pow = s => { const k = gs().x && gs().x.jubilee && me(s) && me(s).power; return k == null || k === false ? '' : J.powers[k].key; };
const one = r => X.rn(r, 1), name = s => J.powers[me(s).power].name, note = (s, t) => { X.use('jubilee:power:' + pow(s)); X.lg(P(s).name + "'s " + name(s) + ': ' + t); };
const lacking = s => RES.filter(r => !P(s).res[r]);
const askGain = (s, list, title, skip) => X.ask(s, 'resource', title, list.map(r => ({ label: 'Take 1 ' + one(r), res: r, h: 'gainOne', d: { seat: s, r, n: 1 } })).concat(skip ? [{ label: 'Take nothing', h: 'noop' }] : []));
const fdo = (s, fi) => { X.use('forest:' + D.forest[fi].key); X.FOREST[D.forest[fi].key](s); };

// ---------- forest places and events ----------
Object.assign(X.FOREST, {
  forest_pitch_pines: s => X.gain(s, { resin: 3 }),
  forest_forked_bough: s => X.ask(s, 'fork', 'Forked Bough: choose one', [{ resin: 2 }, { berry: 2 }].map(o => ({ label: 'Take 2 ' + X.rn(Object.keys(o)[0], 2), res: Object.keys(o)[0], h: 'jGet', d: { seat: s, o } }))),
  forest_twig_exchange: s => { if (P(s).res.twig < 3) return; X.gain(s, { twig: -3 }); X.now('gainAny', { seat: s, n: 3 }); },
  forest_busy_orchard: s => X.now('jOrchard', { seat: s, done: [] }),
});
H.jGet = d => X.gain(d.seat, d.o);
H.jOrchard = d => { if (d.done.length >= 2) return; const o = P(d.seat).city.filter(e => X.def(e.id).color === 'green' && X.PROD[X.key(e.id)] && !d.done.includes(e.id)); if (!o.length) return;
  if (o.length <= 2 - d.done.length) { X.activateProduction(d.seat, o.map(e => e.id)); return; }
  X.ask(d.seat, 'orchard', 'Busy Orchard: activate 2 green cards', o.map(e => ({ label: 'Activate ' + X.cn(e.id), card: e.id, h: 'jOrchardGo', d: { seat: d.seat, id: e.id, done: d.done } }))); };
H.jOrchardGo = d => { X.now('prodRun', { seat: d.seat, id: d.id }); X.now('jOrchard', { seat: d.seat, done: d.done.concat(d.id) }); };

// ---------- the market ----------
const paysToken = (s, t) => X.afford(P(s).res, t.cost, 0) && P(s).hand.length >= t.cards;
const marketOpts = s => J.tokens.map((t, i) => i).filter(i => !S().side[i] || paysToken(s, J.tokens[i]));
const marketOpen = s => !P(s).dep.some(d => d.k === 'market') && marketOpts(s).length > 0;
H.jMarket = d => { const s = d.seat; X.ask(s, 'stall', 'Market: take from a stall, or trade one back', marketOpts(s).map(i => ({ label: (S().side[i] ? 'Give ' : 'Take ') + J.tokens[i].text.slice(0, -1) + (S().side[i] ? ' for 3 point tokens and 2 goods' : ''), h: 'jStall', d: { seat: s, i } }))); };
H.jStall = d => { const s = d.seat, t = J.tokens[d.i];
  if (!S().side[d.i]) { S().side[d.i] = 1; X.use('jubilee:gain'); X.gain(s, t.cost); X.now('draw', { seat: s, n: t.cards }); X.lg(P(s).name + ' takes the ' + t.name + '.'); return; }
  S().side[d.i] = 0; X.use('jubilee:trade'); X.payRes(s, t.cost); P(s).pts += 3; X.lg(P(s).name + ' trades at the ' + t.name + ' for 3 point tokens.');
  X.now('dLoop', { seat: s, min: t.cards, max: t.cards, count: 0, then: { h: 'gainAny', d: { seat: s, n: 2 } }, title: 'Discard ' + t.cards + (t.cards === 1 ? ' card' : ' cards') + ' for the trade' }); };

// ---------- powers ----------
H.jPower = d => X.ask(d.seat, 'power', 'Pick your power for this game', me(d.seat).offer.map(k => ({ label: J.powers[k].name + ': ' + J.powers[k].text, h: 'jPowerGo', d: { seat: d.seat, k } })));
H.jPowerGo = d => { const s = d.seat, m = me(s); m.power = d.k; m.offer = []; note(s, 'chosen.');
  if (pow(s) === 'bill') m.pts = 5;
  if (pow(s) === 'newt') S().wild = D.basic.map(() => true);
  if (pow(s) === 'basker') X.now('jBask', { seat: s });
  if (pow(s) === 'whisker') X.now('jMark', { seat: s }); };
H.jBask = d => { const a = S().pile.splice(0, 3); if (!a.length) return; X.ask(d.seat, 'basker', 'Sun Basker: keep 1 forest place of your own', a.map(fi => ({ label: D.forest[fi].name + ': ' + D.forest[fi].text, h: 'jBaskGo', d: { seat: d.seat, fi, a } }))); };
H.jBaskGo = d => { me(d.seat).own.push(d.fi); S().pile.push(...d.a.filter(x => x !== d.fi)); note(d.seat, 'keeps ' + D.forest[d.fi].name + '.'); };
H.jMark = d => { const c = X.meadowCards().filter(id => id !== S().mark); if (c.length) X.ask(d.seat, 'mark', 'Sharp Whiskers: mark a meadow card', c.map(id => ({ label: 'Mark ' + X.cn(id), card: id, h: 'jMarkGo', d: { id } }))); };
H.jMarkGo = d => { S().mark = d.id; };
// Sly Tail: the non-lasting places where a rival worker stands and that would do something for this seat
function slyOpts(s, here) {
  const out = [], seen = {};
  gs().players.concat(gs().x.spider ? [{ dep: gs().x.spider.at }] : []).forEach((q, o) => { if (o !== s) q.dep.forEach((d, j) => {
    if (d.perm || !['basic', 'forest', 'haven', 'market', 'dest'].includes(d.k) || (d.k === 'dest' && !(d.c >= 0))) return; const tag = d.k + (d.i != null ? d.i : d.c != null ? d.c : ''); if (seen[tag] || (d.k === 'forest' && d.i === here.i)) return; seen[tag] = 1;
    if (d.k === 'dest') { if (d.c >= 0 && X.def(d.c).leg) return; const e = d.o === 'G' ? { id: d.c } : X.ent(P(d.o), d.c); if (!e) return; const t = q.dep.splice(j, 1)[0], ok = X.destOK(s, d.o, e); q.dep.splice(j, 0, t); if (!ok) return; }
    if (d.k === 'haven' && P(s).hand.length < 2) return; if (d.k === 'market' && !marketOpts(s).length) return;
    out.push(d); }); });
  return out;
}
const placeName = d => d.k === 'basic' ? D.basic[d.i].name : d.k === 'forest' ? D.forest[gs().forest[d.i]].name : d.k === 'haven' ? D.haven.name : d.k === 'market' ? 'the Market' : X.cn(d.c);
H.jSly = d => { note(d.seat, 'uses ' + placeName(d.loc) + '.'); if (d.loc.k === 'market') X.now('jMarket', { seat: d.seat }); else X.now('locFx', { seat: d.seat, loc: d.loc, noSly: true }); };

// Night Eyes, after a worker is placed
H.jNight = d => { const p = P(d.seat); if (p.hand.length) X.ask(d.seat, 'night', 'Night Eyes: discard 1 card?', p.hand.map(id => ({ label: 'Discard ' + X.cn(id), card: id, h: 'jNightOut', d: { seat: d.seat, id } })).concat([{ label: 'Discard nothing', h: 'noop' }])); };
H.jNightOut = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); gs().discard.push(d.id); note(d.seat, 'discards a card.'); };
H.jNight2 = d => { if (P(d.seat).hand.length < HB.BOX.jubilee.hand(d.seat)) X.ask(d.seat, 'night2', 'Night Eyes: draw 1 card?', [{ label: 'Draw 1 card', h: 'jNightDraw', d }, { label: 'Draw nothing', h: 'noop' }]); };
H.jNightDraw = d => { const id = X.deckTake(); if (id < 0) return; P(d.seat).hand.push(id); note(d.seat, 'draws a card.');
  const rc = []; gs().players.forEach((q, o) => { if (o !== d.seat && !q.passed && q.hand.length < HB.BOX.jubilee.hand(o)) rc.push(o); }); if (gs().grim && !(gs().x.spider && gs().x.spider.done)) rc.push('G');
  if (rc.length) X.ask(d.seat, 'nightGive', 'Keep ' + X.cn(id) + ', or give it away and draw 2?', [{ label: 'Keep it', h: 'noop' }].concat(rc.map(to => ({ label: 'Give it to ' + X.pn(to) + ' and draw 2', h: 'jNightGive', d: { seat: d.seat, id, to } })))); };
H.jNightGive = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.id), 1); if (d.to === 'G') X.giveCard('G', d.id); else P(d.to).hand.push(d.id); X.draw(d.seat, 2); };
H.jCrest = d => { if (P(d.seat).hand.length < HB.BOX.jubilee.hand(d.seat)) X.ask(d.seat, 'crest', 'Red Crest: draw 1 more card?', [{ label: 'Draw 1 more', h: 'jCrestGo', d }, { label: 'No more', h: 'noop' }]); };
H.jCrestGo = d => { note(d.seat, 'draws 1 more.'); X.draw(d.seat, 1, false, true); };
// Murmur: every drawn card from the deck or the meadow
H.jMurmur = d => { const p = P(d.seat), c = X.meadowCards(); if (d.n <= 0 || p.hand.length >= HB.BOX.jubilee.hand(d.seat)) { X.refill(); return; }
  if (!c.length) { X.draw(d.seat, d.n, false, true); X.refill(); return; }
  X.ask(d.seat, 'murmur', 'Murmur: draw ' + d.n + ' from the deck or the meadow', [{ label: 'Draw from the deck', h: 'jMurmurDeck', d }].concat(c.map(id => ({ label: 'Take ' + X.cn(id), card: id, h: 'jMurmurTake', d: { seat: d.seat, n: d.n, id } })))); };
H.jMurmurDeck = d => { X.draw(d.seat, 1, false, true); X.now('jMurmur', { seat: d.seat, n: d.n - 1 }); };
H.jMurmurTake = d => { note(d.seat, 'takes a meadow card.'); gs().meadow[gs().meadow.indexOf(d.id)] = -1; P(d.seat).hand.push(d.id); X.now('jMurmur', { seat: d.seat, n: d.n - 1 }); };
// Flat Bill
H.jBill = d => askGain(d.seat, RES, 'Flat Bill: choose the good');
H.jBillCard = d => { if (P(d.seat).hand.length >= HB.BOX.jubilee.hand(d.seat)) return; X.ask(d.seat, 'billCard', 'Flat Bill: draw 1 card from where?', [{ label: 'Draw from the deck', h: 'jBillDeck', d }].concat(X.meadowCards().map(id => ({ label: 'Take ' + X.cn(id), card: id, h: 'jBillTake', d: { seat: d.seat, id } })))); };
H.jBillDeck = d => { X.draw(d.seat, 1); };
H.jBillTake = d => { gs().meadow[gs().meadow.indexOf(d.id)] = -1; P(d.seat).hand.push(d.id); X.refill(); };
// Pond Hopper
H.jHopper = d => { const p = P(d.seat); if (p.hand.length) X.ask(d.seat, 'hopper', 'Pond Hopper: discard 1 card to use ' + X.cn(d.id) + ' twice?', p.hand.map(id => ({ label: 'Discard ' + X.cn(id), card: id, h: 'jHopperGo', d: { seat: d.seat, id: d.id, out: id } })).concat([{ label: 'Once is enough', h: 'noop' }])); };
H.jHopperGo = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.out), 1); gs().discard.push(d.out); note(d.seat, 'uses ' + X.cn(d.id) + ' twice.'); X.now('onPlay', { seat: d.seat, id: d.id }); };
// Slow Shell
H.jShell = d => { const m = me(d.seat), p = P(d.seat); if (m.stash) X.ask(d.seat, 'shell', 'Slow Shell: take back your ' + one(m.stash) + ' with 1 more?', [{ label: 'Take 2 ' + X.rn(m.stash, 2), res: m.stash, h: 'jShellTake', d }, { label: 'Leave it there', h: 'noop' }]);
  else { const o = RES.filter(r => p.res[r] > 0); if (o.length) X.ask(d.seat, 'shell', 'Slow Shell: put 1 good on your power?', o.map(r => ({ label: 'Put 1 ' + one(r), res: r, h: 'jShellPut', d: { seat: d.seat, r } })).concat([{ label: 'Put nothing', h: 'noop' }])); } };
H.jShellPut = d => { P(d.seat).res[d.r]--; me(d.seat).stash = d.r; note(d.seat, 'keeps 1 ' + one(d.r) + '.'); };
H.jShellTake = d => { const m = me(d.seat); X.gain(d.seat, { [m.stash]: 2 }); note(d.seat, 'brings back 2 ' + X.rn(m.stash, 2) + '.'); m.stash = null; };
// Deep Digger
H.jDig = d => { P(d.seat).res[d.r]--; P(d.seat).res.pebble++; note(d.seat, 'trades 1 ' + one(d.r) + ' for 1 pebble.'); };

// ---------- ribbon prize ----------
const count = o => (o === 'G' ? gs().grim.city : P(o).city.map(e => e.id)).filter(id => { const r = J.ribbons[S().rib], c = X.def(id); return r.color ? c.color === r.color : c.kind === r.kind; }).length;
// alone against the spider a tie gives nobody the prize, and the second needs half of the winner's number
function duel(o) { const v = count(o), w = count(o === 'G' ? 0 : 'G'); return v > w ? 6 : v < w && v > 0 && 2 * v >= w ? 3 : 0; }
function ribbon(o) { if (gs().x.spider && gs().np < 2) return duel(o); const who = gs().players.map((_, i) => i).concat(gs().grim ? ['G'] : []), all = who.map(count), v = count(o); if (v < 1) return 0; const top = Math.max(...all); if (v === top) return 6; return v === Math.max(...all.filter(x => x < top)) ? 3 : 0; }

HB.BOX.jubilee = {
  did: 'uses the market', ribbon,
  hand: s => (gs().np > 4 ? 7 : HB.HAND) + ({ crest: 2, night: 1, murmur: 3, wings: 4 }[pow(s)] || 0),
  // what 1 good of a building's price may be paid with: k of res r
  subs: (s, c) => c.kind !== 'construction' ? null : ({ prickle: { r: 'berry', k: 2 }, bushy: { r: 'twig', k: 2 }, slider: { r: 'resin', k: 1 } })[pow(s)] || null,
  setup() {
    const n = gs().np, rat = gs().grim ? J.powers.findIndex(p => p.key === (gs().x.spider ? 'weaver' : 'whisker')) : -1, t = X.shuffle(J.powers.map((_, i) => i).filter(i => i !== rat && (!J.powers[i].x || gs().x[J.powers[i].x])));
    Object.assign(S(), { rib: X.rnd(J.ribbons.length), side: J.tokens.map(() => 0), mark: -1, wild: D.basic.map(() => false), pile: X.shuffle(D.forest.map((f, i) => i).filter(i => X.inBox(D.forest[i]) && !gs().forest.includes(i))),
      pl: gs().players.map((_, i) => ({ offer: [t[2 * i], t[2 * i + 1]], power: null, pts: 0, wild: 0, stash: null, spent: -1, own: [] })) });
    gs().players.forEach((_, i) => X.later('jPower', { seat: i }));
  },
  moves(s, out) {
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [], p = P(s), m = me(s), mv = (type, i, label) => add.push({ type, box: 'jubilee', i, label });
    if (X.availW(p) > 0) {
      if (marketOpen(s)) mv('market', 0, 'Place a worker: the Market - take from a stall, or trade');
      m.own.forEach(fi => { if (!p.dep.some(d => d.k === 'lizard' && d.t === fi) && (D.forest[fi].key !== 'forest_twig_exchange' || p.res.twig >= 3)) mv('lizard', fi, 'Place a worker: your own ' + D.forest[fi].name + ' - ' + D.forest[fi].text); });
    }
    if (pow(s) === 'bill' && m.pts > 0 && m.spent !== gs().turn) { mv('bill', 0, 'Spend 1 token: 1 good and 1 card'); add[add.length - 1].free = true; }
    if (m.wild > 0) RES.forEach((r, i) => { mv('wild', i, 'Spend a wild token: 1 ' + one(r)); add[add.length - 1].free = true; });
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, mv) {
    const p = P(s), m = me(s);
    if (mv.type === 'bill') { m.pts--; m.spent = gs().turn; note(s, 'spends a token.'); X.now('jBill', { seat: s }); X.now('jBillCard', { seat: s }); return; }
    if (mv.type === 'wild') { m.wild--; X.gain(s, { [RES[mv.i]]: 1 }); note(s, 'turns a wild token into 1 ' + one(RES[mv.i]) + '.'); return; }
    const loc = mv.type === 'market' ? { k: 'market' } : { k: 'lizard', t: mv.i }, pre = Object.assign({}, p.res);
    p.dep.push(loc); X.lg(p.name + ' places a worker: ' + (mv.type === 'market' ? 'the Market.' : D.forest[mv.i].name + '.'));
    if (mv.type === 'market') X.now('jMarket', { seat: s }); else X.now('jOwn', { seat: s, fi: mv.i });
    X.now('boxHook', { fn: 'placed', seat: s, loc, pre });
  },
  instead(s, loc) {
    if (pow(s) !== 'sly' || loc.k !== 'forest') return false; const o = slyOpts(s, loc); if (!o.length) return false;
    X.ask(s, 'sly', 'Sly Tail: use this forest place, or a rival\'s?', [{ label: 'Use ' + placeName(loc), h: 'locFx', d: { seat: s, loc, noSly: true } }].concat(o.map(d => ({ label: 'Use ' + placeName(d), h: 'jSly', d: { seat: s, loc: Object.assign({}, d) } })))); return true;
  },
  drawn(s) { if (pow(s) === 'crest') X.now('jCrest', { seat: s }); },
  draws(s, n) { if (pow(s) !== 'murmur' || n <= 0 || !X.meadowCards().length) return false; X.now('jMurmur', { seat: s, n }); return true; },
  placed(d) {
    if (d.loc.big) return;   // a great beast gets nothing from the powers
    const s = d.seat, p = P(s), l = d.loc, k = pow(s), basic = l.k === 'basic', forest = l.k === 'forest' || l.k === 'lizard', got = RES.filter(r => d.pre && p.res[r] > d.pre[r]);
    if (k === 'night') { X.now('jNight', { seat: s }); X.now('jNight2', { seat: s }); }
    if (k === 'newt' && basic && S().wild[l.i]) { S().wild[l.i] = false; note(s, 'takes the token there.'); askGain(s, RES, 'Pool Newt: the token is any 1 good'); }
    if (k === 'bushy' && got.includes('twig')) { p.res.twig++; note(s, '1 more twig.'); }
    if (k === 'prickle' && (basic || forest) && !got.includes('berry')) { p.res.berry++; note(s, '1 berry.'); }
    if (k === 'crumb' && (basic || forest) && lacking(s).length) askGain(s, lacking(s), 'Crumb Finder: a good you have none of', true);
    if (k === 'digger') { const o = got.filter(r => r !== 'pebble'); if (o.length) X.ask(s, 'dig', 'Deep Digger: trade 1 good for 1 pebble?', o.map(r => ({ label: 'Trade 1 ' + one(r) + ' for 1 pebble', res: r, h: 'jDig', d: { seat: s, r } })).concat([{ label: 'Keep what you got', h: 'noop' }])); }
  },
  prePlay(d) { if (pow(d.seat) === 'hopper' && X.def(d.id).color === 'green' && !X.def(d.id).leg) X.now('jHopper', { seat: d.seat, id: d.id }); },
  starts(d) { if (d.id !== S().mark) return; const s = S().pl.findIndex((_, i) => pow(i) === 'whisker'); if (s < 0) return; S().mark = -1; note(s, 'the marked card was played.'); if (lacking(s).length) askGain(s, lacking(s), 'Sharp Whiskers: a good you have none of'); X.later('jMark', { seat: s }); },
  played(d) { if (pow(d.seat) === 'shell') X.now('jShell', { seat: d.seat }); },
  prepare(s) { if (pow(s) === 'basker') X.later('jBask', { seat: s }); },
  score(s, o) { o.pts += ribbon(s) + (pow(s) === 'bill' ? me(s).pts : 0); },
  grimEnd() { if (gs().x.spider) return; const n = ribbon('G'); gs().grim.pts += n; if (n) X.lg(X.pn('G') + ' takes ' + n + ' points for the ribbon.'); },
  finish() { S().pl.forEach((m, s) => { if (m.stash) { P(s).res[m.stash]++; m.stash = null; } }); },
  check(err) { S().pl.forEach((m, i) => { if (m.pts < 0 || m.wild < 0 || m.own.length > 4) err.push('jubilee state off seat ' + i); }); },
  value(V, s) { return X.withG(V, () => { const m = me(s); return (m.wild || 0) * 1.1 + (m.pts || 0) * 0.8 + (m.stash ? 1 : 0); }); },
  view(s) {
    const m = me(s), nm = i => i === s ? 'You' : P(i).name, r = J.ribbons[S().rib], row = (tg, name, text, pic, why, tag) => ({ tg, name, text, pic, why, tag });
    const places = [row('market:0', 'The Market', 'Take from a stall, or trade one back for 3 point tokens and 2 goods.', 'contest_full_basket', 'No free worker, or you are there already.')].concat(m.own.map(fi => row('lizard:' + fi, D.forest[fi].name + ' (yours)', D.forest[fi].text, D.forest[fi].like || D.forest[fi].key, 'No free worker, or you are there already.')));
    const spend = []; if (pow(s) === 'bill') spend.push(row('bill:0', m.pts + ' tokens on your card', 'Spend 1: any good and 1 card.', 'contest_shiny_stone', 'Once a turn, on your turn.'));
    if (m.wild > 0) RES.forEach((res, i) => spend.push(row('wild:' + i, 'Wild token as 1 ' + one(res), 'You hold ' + m.wild + '.', null, 'Only on your turn.')));
    return { tab: 'Jubilee', title: 'Jubilee: market, ribbon and powers', count: m.pts + m.wild, head: [r.name + ': ' + r.text], note: m.power != null ? { h: 'Your power: ' + name(s), t: J.powers[m.power].text + (m.stash ? ' On it: 1 ' + one(m.stash) + '.' : '') } : null,
      groups: [{ h: 'Places', rows: places }, { h: 'Your power', rows: spend }, { h: 'Stalls', rows: J.tokens.map((t, i) => ({ name: t.name + (S().side[i] ? ': to trade' : ': to take'), text: t.text })) },
        { h: 'Powers of the others', rows: S().pl.map((x, i) => i !== s && x.power != null ? { name: nm(i) + ': ' + J.powers[x.power].name, text: J.powers[x.power].text } : null).filter(Boolean) }] };
  },
};
H.jOwn = d => fdo(d.seat, d.fi);
const keep = (V, s, id) => 0.35 * X.def(id).pts + 0.4;
Object.assign(HB.BOXQ, {
  power: (W, s, o) => X.withG(W, () => ({ murmur: 5, bill: 5, night: 4, bushy: 4, crumb: 4, prickle: 3, crest: 3, digger: 3, slider: 3, newt: 3, hopper: 2, shell: 3, sly: 2, basker: 3, whisker: 2, wings: 5, plough: 4, weaver: 4, planner: 3 })[J.powers[o.d.k].key]),
  stall: (W, s, o) => X.withG(W, () => S().side[o.d.i] ? 10 - J.tokens[o.d.i].cards : 2 + J.tokens[o.d.i].cards),
  fork: (W, s, o) => o.d.o.resin ? 2 : 1,
  night: (W, s, o) => o.card === undefined ? 1 : X.withG(W, () => 0.8 - keep(W, s, o.card)),
  nightGive: (W, s, o) => o.h === 'noop' ? 1 : 0,
  hopper: (W, s, o) => o.card === undefined ? 0 : X.withG(W, () => 1.2 - keep(W, s, o.card)),
  orchard: () => 1, night2: (W, s, o) => o.h === 'noop' ? 0 : 1, crest: (W, s, o) => o.h === 'noop' ? 0 : 1,
  shell: (W, s, o) => o.h === 'noop' ? 0 : 1, dig: (W, s, o) => o.h === 'noop' ? 0.5 : o.res === 'berry' || o.res === 'twig' ? 1 : 0,
});
})(typeof globalThis !== 'undefined' ? globalThis : this);

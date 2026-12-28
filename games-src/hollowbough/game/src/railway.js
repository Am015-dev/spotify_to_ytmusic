// The Station Yard (printed railway box): rules. State: G.x.railway = { st:[3 station cards], gp:[[guest pile],[guest pile]] (top = last), gd:[discarded guests],
//   car:[the wagon tile beside each station card], bag:[tiles to draw], used:[tiles taken],
//   pl:[{ gold, t:[outbound,inbound], res, ready, guests:[], pow, attic:[], snail:[] }] }. Card flags (data-railway.js) drive the engine hooks.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), R = HB.RAILWAY, X = HB._, H = X.H, D = HB.DATA, RES = HB.RES, { gs, P, has } = HB.BOXKIT, S = () => gs().x.railway, me = s => S().pl[s];
const CARD = X.def, key = X.key, cn = X.cn, rs = X.rsum;
const color = (s, c) => P(s).city.filter(e => CARD(e.id).color === c).length;
const kind = (s, k) => P(s).city.filter(e => CARD(e.id).kind === k).length;
const lim = s => X.lim(s), room = s => P(s).hand.length < lim(s);
const spaces = s => X.cityCount(P(s));
const unq = (s, u) => P(s).city.filter(e => !!CARD(e.id).unique === u).length;
const fit = (home, c) => home === 'unique' ? !!c.unique : home === 'common' ? !c.unique : c.color === home;
const out1 = (a, x) => a.splice(a.indexOf(x), 1);
const ask = (who, kind, title, opts) => X.ask(who, kind, title, opts);   // every option carries d.v: what the computer players think it is worth
const skip = (label, v) => ({ label: label || 'No, thank you', h: 'noop', d: { v: v || 0.05 } });
const pow = (s, k) => me(s).pow === k;
const rivals = s => { const o = []; for (let i = 0; i < gs().np; i++) if (i !== s) o.push(i); if (gs().grim) o.push('G'); return o; };
const worth = id => 0.4 + CARD(id).pts * 0.6 + (CARD(id).color === 'green' ? 0.5 : 0);
const SP = () => gs().x.spider, bear = () => gs().grim && !SP();   // what the bear gains from this box the spider does not
const refill = () => { const t = S().st; for (let i = 0; i < 3; i++) if (!(SP() && SP().slot === 8 + i) && (t[i] == null || t[i] < 0)) { const c = X.deckTake(true); t[i] = c; } };
const stCards = () => S().st.filter(c => c >= 0);
const topG = i => { const q = S(); if (!q.gp[0].length && !q.gp[1].length && q.gd.length) { X.shuffle(q.gd); const n = Math.ceil(q.gd.length / 2); q.gp = [q.gd.slice(0, n), q.gd.slice(n)]; q.gd = []; } const p = q.gp[i]; return p.length ? p[p.length - 1] : -1; };

// ---------- wagon rewards: taken when the turn's effects are done, then a new tile comes out of the bag ----------
const atEnd = (h, d) => { const ag = gs().ag, i = ag.findIndex(a => a.h === 'endTurn'); ag.splice(i < 0 ? ag.length : i, 0, { h, d }); };
const carWorth = [1, 0.9, 0.55, 0.8, 0.7, 0.8];
H.rlCar = d => {
  const q = S(), t = q.car[d.i], c = R.cars[t]; if (!c) return;
  q.used.push(t); if (!q.bag.length) { q.bag = X.shuffle(q.used); q.used = []; } q.car[d.i] = q.bag.pop();
  X.use('rl:' + c.key); X.lg(P(d.seat).name + ' takes the ' + c.name + '.');
  if (c.get) X.gain(d.seat, c.get); else if (c.key === 'car_token') P(d.seat).pts++; else goods(d.seat, 1);
};
// after the Hill Halt: the reward of one of the three wagons
const pickCar = s => { if (S().car) ask(s, 'rlcar', 'Take the reward of one wagon?', S().car.map((t, i) => ({ label: R.cars[t].name + ': ' + R.cars[t].text, h: 'rlCar', d: { seat: s, i, v: carWorth[t] } })).concat([skip()])); };

// ---------- guests ----------
function meets(s, n) {
  const p = P(s), ev = gs().bev.filter(e => e.o === s).length, sv = gs().sev.filter(e => e.o === s).length, cols = ['green', 'tan', 'red', 'blue', 'purple'];
  for (const k in n) {
    const v = n[k];
    if (cols.includes(k)) { if (color(s, k) < v) return false; }
    else if (k === 'each') { if (cols.some(c => color(s, c) < v)) return false; }
    else if (k === 'cards') { if (p.city.length < v) return false; }
    else if (k === 'left') { if (Object.keys(v).some(r => p.res[r] < v[r])) return false; }
    else if (k === 'moreBuild') { if (kind(s, 'construction') <= kind(s, 'critter')) return false; }
    else if (k === 'moreCrit') { if (kind(s, 'critter') <= kind(s, 'construction')) return false; }
    else if (k === 'unique') { if (unq(s, true) < v) return false; }
    else if (k === 'common') { if (unq(s, false) < v) return false; }
    else if (k === 'journey') { if (p.dep.filter(x => x.k === 'journey').length < v) return false; }
    else if (k === 'maxGreen') { if (color(s, 'green') > v) return false; }
    else if (k === 'both') { if (kind(s, 'critter') < v || kind(s, 'construction') < v) return false; }
    else if (k === 'basic') { if (ev < v) return false; }
    else if (k === 'special') { if (sv < v) return false; }
    else if (k === 'tokens') { if (p.pts < v) return false; }
    else if (k === 'mono') { if (!['tan', 'red', 'blue', 'purple'].some(c => color(s, c) >= v)) return false; }
  }
  return true;
}
// how near a guest is, for the computer players: 0 to 1
function near(s, n) {
  if (meets(s, n)) return 1; const p = P(s); let a = 0, b = 0;
  for (const k in n) { const v = n[k]; b++;
    if (typeof v !== 'number') a += k === 'left' ? Object.keys(v).reduce((m, r) => m + Math.min(1, p.res[r] / v[r]), 0) / Object.keys(v).length : 0;
    else if (['green', 'tan', 'red', 'blue', 'purple'].includes(k)) a += Math.min(1, color(s, k) / v);
    else if (k === 'cards') a += p.city.length / v; else if (k === 'unique') a += unq(s, true) / v; else if (k === 'common') a += unq(s, false) / v; else if (k === 'tokens') a += p.pts / v; }
  return b ? Math.min(0.9, a / b) : 0;
}
const gval = (s, i) => i < 0 ? 0 : R.guests[i].pts * Math.pow(near(s, R.guests[i].need), 2) * 0.8 + R.guests[i].pts * 0.08;

// ---------- goods from effects ----------
const goods = (s, n) => X.now('gainAny', { seat: s, n });
const prodCards = (s, skipIds) => P(s).city.filter(e => CARD(e.id).color === 'green' && !CARD(e.id).leg && X.PROD[key(e.id)] && !skipIds.includes(e.id));
H.rlRun = d => {   // make up to d.left different green cards produce
  if (d.left <= 0) return; const c = prodCards(d.seat, d.done); if (!c.length) return;
  ask(d.seat, 'rlrun', 'Pick a green card to produce (' + d.left + ' to go)', c.map(e => ({ label: 'Run ' + cn(e.id), card: e.id, h: 'rlRunGo', d: { seat: d.seat, left: d.left, done: d.done, id: e.id, v: worth(e.id) } })).concat(d.may ? [skip('No more', 0.01)] : []));
};
H.rlRunGo = d => { X.use('fx:' + key(d.id)); X.PROD[key(d.id)](d.seat, d.seat, d.id, []); X.now('rlRun', { seat: d.seat, left: d.left - 1, done: d.done.concat([d.id]), may: d.may }); };
// "draw 1, from the deck, the meadow or the station"
H.rlDraw = d => {
  if (d.n <= 0 || !room(d.seat)) return; const o = [{ label: 'Draw from the deck', h: 'rlDrawGo', d: { seat: d.seat, n: d.n, v: 0.9 } }];
  for (const c of X.meadowCards()) o.push({ label: 'Meadow: ' + cn(c), card: c, h: 'rlDrawGo', d: { seat: d.seat, n: d.n, id: c, from: 'meadow', v: worth(c) * 0.6 } });
  for (const c of stCards()) o.push({ label: 'Station: ' + cn(c), card: c, h: 'rlDrawGo', d: { seat: d.seat, n: d.n, id: c, from: 'station', v: worth(c) * 0.6 } });
  ask(d.seat, 'rldraw', 'Draw a card (' + d.n + ' to go): where from?', o);
};
H.rlDrawGo = d => { const G = gs(), p = P(d.seat); if (d.from === 'meadow') { G.meadow[G.meadow.indexOf(d.id)] = -1; p.hand.push(d.id); X.refill(); } else if (d.from === 'station') { S().st[S().st.indexOf(d.id)] = -1; p.hand.push(d.id); refill(); } else X.draw(d.seat, 1); X.now('rlDraw', { seat: d.seat, n: d.n - 1 }); };
// hand one card to a rival (discarded when their hands are full), then take the reward
H.rlHand = d => {
  if (!P(d.seat).hand.length) return;
  ask(d.seat, 'rlgive', d.title, P(d.seat).hand.map(id => ({ label: 'Give ' + cn(id), card: id, h: 'rlHandPick', d: Object.assign({}, d, { id, v: (d.gain || 2) - worth(id) * 0.5 }) })).concat([skip('Keep my cards', 0.2)]));
};
H.rlHandPick = d => X.pickRecip(d.seat, X.cardRecips(d.seat), 'Choose which rival receives it', 'rlHandGo', d);
H.rlHandGo = d => {
  const p = P(d.seat); out1(p.hand, d.id); X.giveCard(d.to, d.id); X.lg(p.name + ' gives a card away.');
  if (d.pt) { p.pts++; X.draw(d.seat, 1); } else { X.draw(d.seat, 1); goods(d.seat, 1); }
};
const trade = (on, v) => ({ on, run: s => X.now('rlHand', { seat: s, pt: true, title: 'Give a card away for 1 point token and 1 card?' }) });
Object.assign(HB.TRIG, {
  lending_shelf: trade(c => c.kind === 'construction'), greeting_goose: trade(c => c.kind === 'critter'),
  idea_loft: { on: () => true, run: s => X.now('draw', { seat: s, n: 2 }) },
});

// ---------- green cards and when-played ----------
const entry = (s, id) => X.ent(P(s), id);
X.PROD.toll_arch = (s, co, eid) => { const e = X.cityEntries(co).find(x => x.id === eid); if (co === s && e) e.tok++; };
X.PROD.plenty_pantry = (s, co, eid) => X.now('rlPantry', { seat: s, co, eid, n: 2 });
H.rlPantry = d => {
  const e = d.co === 'G' ? null : entry(d.co, d.eid); if (!e || !e.stock || d.n <= 0) return; const r = RES.filter(k => e.stock[k] > 0); if (!r.length) return;
  ask(d.seat, 'rlpantry', 'Take from the pantry (' + d.n + ' to go)', r.map(k => ({ label: 'Take 1 ' + X.rn(k, 1), res: k, h: 'rlPantryGo', d: { seat: d.seat, co: d.co, eid: d.eid, n: d.n, r: k, v: { twig: 0.24, resin: 0.4, pebble: 0.52, berry: 0.34 }[k] } })));
};
H.rlPantryGo = d => { entry(d.co, d.eid).stock[d.r]--; P(d.seat).res[d.r]++; X.now('rlPantry', { seat: d.seat, co: d.co, eid: d.eid, n: d.n - 1 }); };
X.PROD.glass_nursery = (s, co, eid) => { X.draw(s, 1); const e = X.cityEntries(co).find(x => x.id === eid); if (e && e.share != null) goods(s, 1); };
X.PROD.twin_gleaner = s => X.now('rlDraw', { seat: s, n: 2 });
X.PROD.rag_collector = s => X.now('rlRag', { seat: s });
H.rlRag = d => { const p = P(d.seat); if (!p.hand.length) return; ask(d.seat, 'rlrag', 'Discard a card for 1 point token and 1 good?', p.hand.map(id => ({ label: 'Discard ' + cn(id), card: id, h: 'rlRagGo', d: { seat: d.seat, id, v: 1.3 - worth(id) * 0.5 } })).concat([skip('Keep my cards', 0.2)])); };
H.rlRagGo = d => { out1(P(d.seat).hand, d.id); gs().discard.push(d.id); P(d.seat).pts++; goods(d.seat, 1); };
X.PROD.census_duck = s => { P(s).pts += 1 + Math.floor(spaces(s) / 5); };
X.PROD.pebble_tinker = s => { if (P(s).res.pebble > 0) ask(s, 'rltink', 'Pay 1 pebble for 3 point tokens?', [{ label: 'Pay 1 pebble: +3 points', h: 'rlTink', d: { seat: s, v: 2 } }, skip('Keep my pebble', 0.4)]); };
H.rlTink = d => { P(d.seat).res.pebble--; P(d.seat).pts += 3; };
X.PROD.swap_stall = s => X.now('rlHand', { seat: s, pt: false, gain: 1.6, title: 'Give a card away for 1 good and 1 card?' });
X.SIMPLE.toll_arch = X.SIMPLE.census_duck = 1;
X.ONPLAY.plenty_pantry = (s, id) => { entry(s, id).stock = { twig: 2, resin: 2, pebble: 2, berry: 2 }; X.PROD.plenty_pantry(s, s, id); };
X.ONPLAY.shift_vole = (s, id) => X.now('rlRun', { seat: s, left: 2, done: [id], may: true });
// copying a tan card: run its when-played effect as your own. 'seen' stops two booths copying each other for ever
const COPYBAN = ['mudpie_jester', 'toppled_hall', 'side_annex'];
X.ONPLAY.likeness_booth = (s, id) => {
  const o = [], seen = new Set(), add = i => { const c = CARD(i); if (i !== id && !c.leg && c.color === 'tan' && X.ONPLAY[c.key] && !COPYBAN.includes(c.key) && c.key !== 'likeness_booth' && !seen.has(c.key)) { seen.add(c.key); o.push({ label: 'Copy ' + c.name, card: i, h: 'rlCopyTan', d: { seat: s, self: id, id: i, v: 1.5 } }); } };
  let mirrored = false;
  for (const r of rivals(s)) for (const e of X.cityEntries(r)) { if (key(e.id) === 'likeness_booth') mirrored = true; add(e.id); }
  if (mirrored) for (const e of P(s).city) add(e.id);
  ask(s, 'rlbooth', 'Copy which tan card?', o);
};
H.rlCopyTan = d => { X.use('fx:booth:' + key(d.id)); X.ONPLAY[key(d.id)](d.seat, d.self); };
X.ONPLAY.colour_buyer = s => {
  const o = []; for (const c of ['green', 'tan', 'red', 'blue', 'purple']) { const n = Math.min(lim(s) - P(s).hand.length, X.meadowCards().filter(i => CARD(i).color === c).length); if (n > 0) o.push({ label: 'Take the ' + c + ' cards (' + n + ')', h: 'rlBuy', d: { seat: s, c, v: n * 1.5 } }); }
  ask(s, 'rlbuy', 'Name a colour: you take those meadow cards', o);
};
H.rlBuy = d => { const G = gs(), p = P(d.seat); for (const i of X.meadowCards().filter(i => CARD(i).color === d.c)) { if (!room(d.seat)) break; G.meadow[G.meadow.indexOf(i)] = -1; p.hand.push(i); p.pts++; } X.refill(); };

// ---------- red cards ----------
const canRun = s => prodCards(s, []).length > 0;
const openCards = (s, from) => { const p = P(s), o = []; const list = from === 'station' ? stCards() : p.hand; for (const id of list) if (X.placeable(s, id, null) && X.afford(p.res, CARD(id).cost, 3) && X.boxPay(s, id, from, 'cut3')) o.push(id);
  if (from === 'hand') for (const id of HB.LEG.held(s)) if (HB.LEG.fits(s, id) && X.afford(p.res, CARD(id).cost, 3) && X.boxPay(s, id, 'legend', 'cut3')) o.push(id);   // the yard may also play a legend
  return o; };
const redBan = ['mossgrave_glade', 'candlewick_shrine', 'quietstone_cloister'];
function jayTargets(s, selfId) {
  const o = [], seen = new Set(); let twin = false;
  const add = (seat, e) => { const c = CARD(e.id); if (!(c.color === 'red') || c.leg || e.id === selfId || redBan.includes(c.key) || c.key === 'understudy_jay' || seen.has(c.key)) return; const ok = HB.DEST[c.key] ? HB.DEST[c.key].ok(s, seat, e) : c.key === 'hoard_cellar' ? !!e.stock && rs(e.stock) > 0 : c.key === 'lantern_rest' ? X.innCands(s).length > 0 : c.key === 'dovecote_depot' ? P(s).hand.length >= 2 : c.key === 'thistle_regent' ? X.queenCands(s).length > 0 : c.key === 'lorewood_college' ? P(s).city.length > 1 : true; if (ok) { seen.add(c.key); o.push(e.id); } };
  for (const r of rivals(s)) for (const e of X.cityEntries(r)) { if (key(e.id) === 'understudy_jay') twin = true; add(r, e); }
  if (twin) for (const e of P(s).city) add(s, e);
  return o;
}
Object.assign(HB.DEST, {
  work_foreman: { ok: s => canRun(s), fx: s => X.now('rlRun', { seat: s, left: 2, done: [] }) },
  understudy_jay: { ok: (s, o, e) => jayTargets(s, e.id).length > 0, fx: (s, l) => ask(s, 'rljay', 'Use which red card?', jayTargets(s, l.c).map(id => ({ label: 'Use ' + cn(id) + ': ' + CARD(id).text, card: id, h: 'rlJay', d: { seat: s, id, v: 1 + CARD(id).pts * 0.3 } }))) },
  workshop_yard: { ok: s => openCards(s, 'hand').length > 0, fx: s => X.now('rlWork', { seat: s, from: 'hand' }) },
  ticket_counter: { ok: s => openCards(s, 'station').length > 0, fx: s => X.now('rlWork', { seat: s, from: 'station' }) },
});
// the card stays where it is: its effect reads it in its owner's city, and no toll is paid
H.rlJay = d => { X.use('fx:jay:' + key(d.id)); const o = gs().players.findIndex(p => p.city.some(e => e.id === d.id)); X.destFx(d.seat, { k: 'dest', o: o < 0 ? 'G' : o, c: d.id, free: true }); };
H.rlWork = d => ask(d.seat, 'rlwork', 'Play which card for 3 fewer goods?', openCards(d.seat, d.from).map(id => ({ label: 'Play ' + cn(id), card: id, h: 'rlWorkGo', d: { seat: d.seat, id, from: d.from, v: 1 + CARD(id).pts + rs(CARD(id).cost) * 0.2 } })));
H.rlWorkGo = d => X.startPlay(d.seat, d.id, CARD(d.id).leg ? 'legend' : d.from, 'cut3');

// ---------- forest, events ----------
Object.assign(X.FOREST, {
  forest_twig_stack: s => X.gain(s, { twig: 4 }),
  forest_resin_shed: s => X.gain(s, { twig: 2, resin: 1 }),
  forest_signpost: s => ask(s, 'rlsign', 'Use which forest place?', gs().forest.map((fi, i) => ({ fi, i })).filter(x => D.forest[x.fi].key !== 'forest_signpost').map(x => ({ label: D.forest[x.fi].name + ' - ' + D.forest[x.fi].text, h: 'activate', d: { seat: s, loc: { k: 'forest', i: x.i }, v: 1 } }))),
});
const need = (s, n) => Object.keys(n).every(k => k === 'cards' ? P(s).city.length >= n[k] : k === 'critter' || k === 'construction' ? kind(s, k) >= n[k] : k === 'events' ? gs().bev.filter(e => e.o === s).length + gs().sev.filter(e => e.o === s).length >= n[k] : color(s, k) >= n[k]);
for (const e of R.sevs) {
  HB.SEVT[e.key] = s => need(s, e.test);
  if (e.discard) X.EVFX[e.key] = s => X.now('dLoop', { seat: s, max: color(s, e.discard), min: 0, count: 0, then: { h: 'thPts', d: { seat: s, per: 1 } }, title: 'Discard cards for 1 point token each' });
}
X.EVFX.sev_station_fete = s => { P(s).pts += gs().bev.filter(e => e.o === s).length + 2 * gs().sev.filter(e => e.o === s).length; };

// ---------- paying: golden token, reserved card, Bargain Hare, the 3-goods spots ----------
Object.assign(HB.PAY, {
  gold: d => { const e = entry(d.seat, d.via); e.occ = true; me(d.seat).gold--; X.use('rl:gold'); X.lg(P(d.seat).name + ' plays ' + cn(d.id) + ' free with a golden token on ' + cn(d.via) + '.'); X.now('afterPay', d); if (bear()) { const n = [0, 2, 3][2 - me(d.seat).gold] || 0; gs().grim.pts += n; } },
  reserved: d => { X.use('rl:reserved'); X.now('waive', Object.assign({}, d, { rem: X.plain(CARD(d.id).cost), n: 1 })); },
  bargain_hare: d => { const e = X.removeFromCity(d.seat, d.via); gs().discard.push(e.id); X.lg(P(d.seat).name + ' sends ' + cn(e.id) + ' away: ' + cn(d.id) + ' costs 3 less.'); X.now('waive', Object.assign({}, d, { rem: X.plain(CARD(d.id).cost), n: 3 })); },
  cut3: d => X.now('waive', Object.assign({}, d, { rem: X.plain(CARD(d.id).cost), n: 3 })),
});
const SRC = { station: 'from the station', reserve: 'from under your token', attic: 'from your attic' };
Object.assign(HB.PAYL, {
  gold: (c, h) => 'Play ' + c.name + ' free (golden token on ' + cn(h.via) + ')',
  reserved: c => 'Play ' + c.name + ' for 1 good less',
  bargain_hare: c => 'Play ' + c.name + ' (send the Bargain Hare away: 3 goods less)',
});
HB.SRCNAME = SRC;

// ---------- the box ----------
const inPool = s => X.meadowCards().concat(stCards());
const waiting = s => P(s).dep.map((pl, j) => ({ pl, j })).filter(x => !x.pl.perm && x.pl.k !== 'event');
const ticketOk = (s, i) => me(s).t[i] && (i === 0 || P(s).season >= 2) && waiting(s).some(w => { const p = P(s), sv = p.dep.splice(w.j, 1)[0], alt = X.locOpts(s).some(l => !(l.k === sv.k && l.i === sv.i && l.c === sv.c)); p.dep.splice(w.j, 0, sv); return alt; });
const SPOT = [['Hill Halt', 'Discard 3 cards from the meadow or station, take 3 into your hand, then 1 wagon reward'], ['Guest House', 'Send one waiting guest away and welcome one of the two on show']];
const spotOpen = (s, i) => !P(s).dep.some(pl => pl.k === 'rail' && pl.i === i) && (i === 0 ? inPool().length >= 3 && room(s) : topG(0) >= 0 || topG(1) >= 0);
H.rlHill = d => {   // step 'cut': discard 3; then 'take': take 3
  if (d.left <= 0) { if (d.step === 'cut') { X.refill(); refill(); X.now('rlHill', { seat: d.seat, step: 'take', left: 3 }); } else { pickCar(d.seat); X.refill(); refill(); } return; }
  if (d.step === 'take' && !room(d.seat)) { pickCar(d.seat); X.refill(); refill(); return; }
  const cut = d.step === 'cut', pool = inPool(); if (!pool.length) { X.now('rlHill', { seat: d.seat, step: d.step, left: 0 }); return; }
  ask(d.seat, cut ? 'rlcut' : 'rltake', cut ? 'Discard 3 cards on the table (' + d.left + ' to go)' : 'Take 3 cards into your hand (' + d.left + ' to go)', pool.map(id => ({ label: (cut ? 'Discard ' : 'Take ') + cn(id), card: id, h: 'rlHillGo', d: { seat: d.seat, step: d.step, left: d.left, id, v: cut ? -worth(id) : worth(id) } })));
};
H.rlHillGo = d => { const G = gs(), m = G.meadow.indexOf(d.id); if (m >= 0) G.meadow[m] = -1; else S().st[S().st.indexOf(d.id)] = -1; (d.step === 'cut' ? G.discard : P(d.seat).hand).push(d.id); X.now('rlHill', { seat: d.seat, step: d.step, left: d.left - 1 }); };
H.rlSend = d => { const o = [0, 1].filter(i => topG(i) >= 0).map(i => { const k = topG(i); return { label: 'Send away ' + R.guests[k].name + ' (' + R.guests[k].text + ')', h: 'rlSendGo', d: { seat: d.seat, i, v: -gval(d.seat, k) } }; }); ask(d.seat, 'rlsend', 'First send one waiting guest away', o); };
H.rlSendGo = d => { S().gd.push(S().gp[d.i].pop()); const o = [0, 1].filter(i => topG(i) >= 0).map(i => { const k = topG(i); return { label: 'Welcome ' + R.guests[k].name + ' (' + R.guests[k].text + ')', h: 'rlWelcome', d: { seat: d.seat, i, v: gval(d.seat, k) } }; }); ask(d.seat, 'rlguest', 'Welcome one guest', o); };
H.rlWelcome = d => { const k = S().gp[d.i].pop(); me(d.seat).guests.push(k); X.use('rl:guest'); X.lg(P(d.seat).name + ' welcomes ' + R.guests[k].name + '.'); };
H.rlResDrop = d => { const w = me(d.seat); gs().discard.push(w.res); w.res = -1; w.ready = true; };
H.rlMoved = () => { };
// ---- powers
H.rlBat = d => ask(d.seat, 'rlbat', 'Hide a meadow card in your attic?', X.meadowCards().map(id => ({ label: 'Hide ' + cn(id), card: id, h: 'rlBatGo', d: { seat: d.seat, id, v: worth(id) - (me(d.seat).attic.length > 2 ? 2 : 0.8) } })).concat([skip('Hide nothing')]));
H.rlBatGo = d => { const G = gs(); G.meadow[G.meadow.indexOf(d.id)] = -1; me(d.seat).attic.push(d.id); X.use('rl:bat'); X.refill(); };
H.rlBee = d => {
  const p = P(d.seat); if (p.season === 3 || !p.hand.length || !canRun(d.seat)) return;
  ask(d.seat, 'rlbee', 'Discard a card to run one green card?', p.hand.map(id => ({ label: 'Discard ' + cn(id), card: id, h: 'rlBeeGo', d: { seat: d.seat, id, v: 0.9 - worth(id) * 0.6 } })).concat([skip('Not now', 0.2)]));
};
H.rlBeeGo = d => { out1(P(d.seat).hand, d.id); gs().discard.push(d.id); X.use('rl:bee'); X.now('rlRun', { seat: d.seat, left: 1, done: [] }); };
H.rlSnail = d => {
  const w = me(d.seat), e = X.cityEntries(d.from).find(x => x.id === d.id); if (!w.snail.length || !e || CARD(d.id).leg || !X.PROD[key(d.id)]) return;
  ask(d.seat, 'rlsnail', 'Give ' + X.pn(d.from) + ' a gift and use ' + cn(d.id) + ' yourself?', [{ label: 'Yes: use ' + cn(d.id), h: 'rlSnailGo', d: { seat: d.seat, from: d.from, id: d.id, v: 0.6 } }, skip('No', 0.3)]);
};
H.rlSnailGo = d => { const k = key(d.id); X.giveCard(d.from, me(d.seat).snail.pop()); X.use('rl:snail'); if (k === 'tinder_chipmunk') X.PROD[k](d.seat, d.seat, -1, ['m' + d.from + ':' + d.id]); else if (k === 'hoard_cellar') return; else X.PROD[k](d.seat, d.from, d.id, ['m' + d.from + ':' + d.id]); };

// ---- cat: share a taken spot
function catLocs(s, out) {
  const G = gs(), p = P(s), mine = (k, i, c) => p.dep.some(pl => pl.k === k && pl.i === i && pl.c === c), have = l => out.some(o => o.k === l.k && o.i === l.i && o.c === l.c);
  const add = l => { if (!have(l) && !mine(l.k, l.i, l.c)) out.push(Object.assign(l, { cat: true })); };
  const hers = SP() ? SP().at : [], taken = (k, i) => hers.some(pl => pl.k === k && pl.i === i) || G.players.some(q => q.dep.some(pl => pl.k === k && pl.i === i)) || (G.grim && ((k === 'basic' && G.grim.bi === i) || (k === 'forest' && G.grim.fi === i)));
  D.basic.forEach((b, i) => { if (taken('basic', i)) add({ k: 'basic', i, label: b.name + ' (shared) - ' + b.text }); });
  G.forest.forEach((fi, i) => { if (taken('forest', i)) add({ k: 'forest', i, label: D.forest[fi].name + ' (shared) - ' + D.forest[fi].text }); });
  for (let o = 0; o < G.np; o++) for (const e of P(o).city) {
    const c = CARD(e.id); if (c.color !== 'red' || (o !== s && c.leg) || c.key === 'candlewick_shrine' || !(hers.some(pl => pl.c === e.id) || G.players.some(q => q.dep.some(pl => pl.k === 'dest' && pl.c === e.id)))) continue;
    const ok = HB.DEST[c.key] ? HB.DEST[c.key].ok(s, o, e) : c.key === 'lantern_rest' ? X.innCands(s).length > 0 : c.key === 'dovecote_depot' ? p.hand.length >= 2 : c.key === 'thistle_regent' ? X.queenCands(s).length > 0 : c.key === 'quietstone_cloister' ? rs(p.res) >= 2 : c.key === 'lorewood_college' ? p.city.some(x => x.id !== e.id) : true;
    if (ok) add({ k: 'dest', o, c: e.id, label: c.name + ' (shared) - ' + c.text, free: o !== s && !(c.open || c.key === 'lantern_rest' || c.key === 'dovecote_depot') });
  }
}

HB.BOX.railway = {
  did: 'uses the station',
  setup() {
    const G = gs(), q = S(), n = G.np;
    const gi = X.shuffle(R.guests.map((_, i) => i)); Object.assign(q, { st: [-1, -1, -1], gp: [gi.slice(0, 16), gi.slice(16)], gd: [] });
    const pw = X.shuffle(R.powers.map((_, i) => i)), jub = !!G.x.jubilee;   // with the jubilee box its powers are dealt instead
    q.pl = G.players.map((_, i) => ({ gold: 3, t: [true, true], res: -1, ready: true, guests: [], pow: jub ? '' : R.powers[pw[i % pw.length]].key, attic: [], snail: [] }));
    refill();
    q.bag = X.shuffle(R.cars.flatMap((c, i) => Array(c.copies).fill(i))); q.car = [0, 1, 2].map(() => q.bag.pop()); q.used = [];
    for (const w of q.pl) if (w.pow === 'snail') for (let i = 0; i < 7; i++) w.snail.push(X.deckTake());
    if (!jub) G.noSpring = true;   // with player powers the spring brings no new worker
    if (G.x.water) G.bev = G.bev.filter(e => D.basicEvents[e.k].x !== 'railway');
    // 4 open special events: 2 of the new ones and 2 of the others
    const E = D.specialEvents, mine = X.shuffle(E.map((e, i) => i).filter(i => E[i].x === 'railway')), old = G.sev.map(e => e.k).filter(k => E[k].x !== 'railway').slice(0, 2);
    const rest = X.shuffle(E.map((e, i) => i).filter(i => !E[i].x && !old.includes(i)));
    const pick = mine.slice(0, 2).concat(old, rest).slice(0, G.sev.length); G.sev.forEach((e, i) => { e.k = pick[i]; });
    if (!jub) G.players.forEach((p, i) => X.lg(p.name + ' has the power ' + R.powers.find(a => a.key === q.pl[i].pow).name + '.'));
  },
  sources(a) { const w = me(a.seat); for (const id of stCards()) a.srcs.push([id, 'station']); if (w.res >= 0) a.srcs.push([w.res, 'reserve']); for (const id of w.attic) a.srcs.push([id, 'attic']); },
  take(d) { const w = me(d.seat); if (d.from === 'station') { const at = S().st.indexOf(d.id); if (S().car) atEnd('rlCar', { seat: d.seat, i: at }); S().st[at] = -1; const G = gs(); if (bear()) G.grim.pts++; } else if (d.from === 'reserve') { w.res = -1; if (bear()) X.later('rlGrimRes', {}); } else if (d.from === 'attic') out1(w.attic, d.id); },
  afterTake() { refill(); }, top: i => topG(i),
  how(a) {
    const { seat, id, from, out } = a, w = me(seat), c = CARD(id), p = P(seat);
    if (rs(c.cost) === 0) return; const open = X.placeable(seat, id, null);
    if (from === 'reserve' && open && X.afford(p.res, c.cost, 1)) out.push({ how: 'reserved' });
    if (c.kind === 'critter' && w.gold > 0 && open) for (const e of p.city) { if (e.occ) continue; const t = CARD(e.id); if ((c.home && fit(c.home, t) && t.kind === 'construction') || (t.home && t.kind === 'construction' && fit(t.home, c))) out.push({ how: 'gold', via: e.id }); }
    const hare = p.city.find(e => key(e.id) === 'bargain_hare' && e.id !== id); if (hare && X.afford(p.res, c.cost, 3) && X.placeable(seat, id, new Set([hare.id]))) out.push({ how: 'bargain_hare', via: hare.id });
  },
  locs(a) {
    const { seat, out } = a;
    SPOT.forEach((q, i) => { if (spotOpen(seat, i)) out.push({ k: 'rail', i, box: 'railway', label: q[0] + ' - ' + q[1] }); });
    if (pow(seat, 'cat')) catLocs(seat, out);
  },
  visit(a) { X.use('rl:spot' + a.i); if (a.i === 0) X.now('rlHill', { seat: a.seat, step: 'cut', left: 3 }); else X.now('rlSend', { seat: a.seat }); },
  moves(s, out) {
    const w = me(s), add = [];
    for (const i of [0, 1]) if (ticketOk(s, i)) add.push({ type: 'ticket', box: 'railway', i, label: (i ? 'Use your return ticket' : 'Use your outbound ticket') + ': move 1 worker' });
    if (w.res < 0 && w.ready) for (const id of inPool()) add.push({ type: 'reserve', box: 'railway', i: id, label: 'Reserve ' + cn(id) + ' (later 1 good less)' });
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'); out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) {
    const w = me(s), G = gs();
    if (m.type === 'reserve') { const i = G.meadow.indexOf(m.i); if (i >= 0) G.meadow[i] = -1; else S().st[S().st.indexOf(m.i)] = -1; w.res = m.i; w.ready = false; X.use('rl:reserve'); X.lg(P(s).name + ' reserves ' + cn(m.i) + '.'); X.refill(); refill(); return; }
    w.t[m.i] = false; X.use('rl:ticket' + m.i); X.lg(P(s).name + ' uses a ticket.'); X.now('rangerPick', { seat: s });
    if (bear()) { const r = 1 + X.rnd(8); G.grim.pts += [0, 0, 1, 1, 2, 2, 0, 0, 1][r]; if (r >= 6) X.later('rlGrimCard', {}); }
  },
  played(d) {
    const s = d.seat, w = me(s), c = CARD(d.id);
    if (w.pow === 'bat') X.later('rlBat', { seat: s });
    if (w.pow === 'bee' && c.color !== 'green') X.later('rlBee', { seat: s });
    if (c.color === 'green') for (let o = 0; o < gs().np; o++) if (o !== s && me(o).pow === 'snail' && !P(o).passed) X.later('rlSnail', { seat: o, from: s, id: d.id });
  },
  prepare(s) { const w = me(s); if (w.res < 0) { w.ready = true; return; } ask(s, 'rlkeep', 'Keep your reserved card?', [{ label: 'Keep ' + cn(w.res), h: 'noop', d: { v: 1 } }, { label: 'Discard it and reserve again later', h: 'rlResDrop', d: { seat: s, v: 0 } }]); },
  grimPrep() {
    const a = [0, 1].filter(i => topG(i) >= 0); if (!a.length) return;
    const best = Math.max(...a.map(i => R.guests[topG(i)].pts)), tie = a.filter(i => R.guests[topG(i)].pts === best);
    if (tie.length === 1) X.now('rlGrimGuest', { i: tie[0] });
    else ask(0, 'rltie', 'Two guests are equal: which one does the bear take?', tie.map(i => ({ label: R.guests[topG(i)].name, h: 'rlGrimGuest', d: { i, v: -gval(0, topG(i)) } })));
  },
  score(s, o) {
    const w = me(s), p = P(s);
    for (const k of w.guests) if (meets(s, R.guests[k].need)) o.pts += R.guests[k].pts;
    for (const e of p.city) { const b = bonusOf(s, key(e.id)); if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } if (key(e.id) === 'copying_dormouse') { const m = copyBest(s); if (m) { o.bonus += m; o.det.push({ card: e.id, bonus: m }); } } }
  },
  cards(add) { const q = S(); q.st.forEach(id => { if (id >= 0) add(id, 'station'); }); q.pl.forEach(w => { if (w.res >= 0) add(w.res, 'reserve'); w.attic.forEach(id => add(id, 'attic')); w.snail.forEach(id => add(id, 'snail')); }); },
  check(err) { const q = S(); if (q.car && q.car.length + q.bag.length + q.used.length !== 18) err.push('wagons lost'); if (q.gp[0].length + q.gp[1].length + q.gd.length + q.pl.reduce((n, w) => n + w.guests.length, 0) + (SP() && SP().guests ? SP().guests.length : 0) !== R.guests.length) err.push('guests lost'); q.pl.forEach((w, i) => { if (w.gold < 0) err.push('golden tokens below 0 seat ' + i); }); },
  // piles are face down: the snail stacks and the order under the top guests
  strip(v, seat) { const q = v.x.railway; if (q.bag) q.bag.sort(); q.pl.forEach((w, i) => { w.snail = w.snail.map(() => -1); if (i !== seat) w.attic = w.attic.map(() => -1); }); q.gp = q.gp.map(p => p.length ? p.slice(0, -1).sort((a, b) => a - b).concat(p.slice(-1)) : p); },
  hidden(v, seat, fill) { const q = v.x.railway; q.pl.forEach(w => { w.snail = fill(w.snail); w.attic = fill(w.attic); }); },
  value(V, s) {
    return X.withG(V, () => { const w = me(s), more = 3 - P(s).season; let v = 0; for (const k of w.guests) v += meets(s, R.guests[k].need) ? R.guests[k].pts : gval(s, k) * (more ? 0.6 : 0.1);
      return v + (w.res >= 0 ? 0.25 * more : 0) + w.attic.length * 0.15 * more + (w.t[0] ? 0.5 : 0) + (w.t[1] ? 0.6 : 0) + (w.ready ? 0.15 : 0) + w.gold * 0.1 * more; });
  },
  view(s) {
    const q = S(), w = me(s), G = gs(), nm = i => i === s ? 'You' : P(i).name;
    const card = (id, from) => ({ tg: 'p:' + from + ':' + id, pic: key(id), name: cn(id), text: CARD(id).text, tag: rs(CARD(id).cost) ? 'Price: ' + RES.filter(r => CARD(id).cost[r]).map(r => CARD(id).cost[r] + ' ' + X.rn(r, CARD(id).cost[r])).join(', ') : 'Free', why: 'You cannot play it now.' });
    const spot = i => { const who = G.players.map((p, k) => [p, k]).filter(x => x[0].dep.some(pl => pl.k === 'rail' && pl.i === i)).map(x => x[1]); return { tg: 'worker:' + i, name: SPOT[i][0], text: SPOT[i][1], tag: who.length ? 'Here: ' + who.map(nm).join(', ') : 'Free for a worker', pawns: who, why: 'You need a free worker, one of yours at a time.' }; };
    const pw = R.powers.find(a => a.key === w.pow);
    const res = w.res < 0 && w.ready ? inPool().map(id => ({ tg: 'reserve:' + id, name: 'Reserve ' + cn(id), text: 'Play it later for 1 good less.' })) : [];
    return { tab: 'Yard', title: 'Station yard', count: w.gold, head: [w.gold + ' golden tokens', 'Tickets ' + w.t.filter(Boolean).length, 'Reserve ' + (w.res >= 0 ? 'holding a card' : w.ready ? 'ready' : 'after Prepare')],
      note: pw ? { h: pw.name, t: pw.text } : null,
      groups: [{ h: 'Station cards', rows: stCards().map(id => { const r = card(id, 'station'), c = q.car && R.cars[q.car[q.st.indexOf(id)]]; if (c) r.text = c.name + ': ' + c.text + ' ' + r.text; return r; }) },
        { h: w.res >= 0 || w.attic.length ? 'Set aside for you' : '', rows: (w.res >= 0 ? [card(w.res, 'reserve')] : []).concat(w.attic.map(id => card(id, 'attic'))) },
        { h: 'Places for a worker', cols: 2, rows: [spot(0), spot(1)] },
        { h: 'Tickets', rows: [0, 1].filter(i => w.t[i]).map(i => ({ tg: 'ticket:' + i, name: i ? 'Return ticket' : 'Outbound ticket', text: 'Move one of your workers to another place and use it.' + (i ? ' From summer on.' : ''), why: i && P(s).season < 2 ? 'Only from summer on.' : 'No worker of yours can move now.' })) },
        { h: 'Guests waiting', rows: [0, 1].filter(i => topG(i) >= 0).map(i => ({ name: R.guests[topG(i)].name, text: R.guests[topG(i)].text })) },
        { h: 'Your guests', rows: w.guests.map(k => ({ name: R.guests[k].name, text: R.guests[k].text, tag: meets(s, R.guests[k].need) ? 'Happy' : 'Not yet' })) },
        { h: 'Reserve a card', rows: res }] };
  },
};
H.rlGrimGuest = d => { const G = gs(), k = S().gp[d.i].pop(); S().gd.push(k); G.grim.pts += R.guests[k].pts; X.lg(X.pn('G') + ' takes the guest ' + R.guests[k].name + ' (' + R.guests[k].pts + ').'); };
// the bear answers your ticket with a card
H.rlGrimCard = () => { if (gs().grim) X.now('grimPlay', { fromSeat: 0 }); };
// you played a reserved card: he plays one more, of its colour, from the top 4 of the deck
H.rlGrimRes = () => {
  const G = gs(); if (!G.grim) return; const last = G.players[0].city[G.players[0].city.length - 1], a = []; for (let i = 0; i < 4; i++) { const c = X.deckTake(); if (c >= 0) a.push(c); }
  const hit = last ? a.find(i => CARD(i).color === CARD(last.id).color) : undefined; for (const c of a) (c === hit ? G.grim.city : G.discard).push(c);
};

// ---------- end bonuses of the new cards, and the copying dormouse ----------
function bonusOf(s, k) {
  const p = P(s);
  if (k === 'jam_steward') return Math.min(6, 2 * p.res.berry);
  if (k === 'glass_pavilion') return 2 * Math.floor(spaces(s) / 5);
  if (k === 'colour_gallery') return Math.min(5, new Set(p.city.map(e => CARD(e.id).color)).size);
  return 0;
}
// what a rival purple card would pay in my city
function baseBonus(s, k) {
  const p = P(s), n = f => p.city.filter(x => f(CARD(x.id))).length;
  return ({ master_lathwright: () => Math.min(6, p.res.resin + p.res.pebble), bramble_sovereign: () => gs().bev.filter(e => e.o === s).length + 2 * gs().sev.filter(e => e.o === s).length,
    stonecrown_keep: () => n(c => c.kind === 'construction' && !c.unique), gildenfern_court: () => n(c => c.kind === 'construction' && c.unique), acorn_academy: () => n(c => c.kind === 'critter' && !c.unique),
    glowworm_playhouse: () => n(c => c.kind === 'critter' && c.unique), elderheart_oak: () => n(c => c.color === 'purple') }[k] || (() => bonusOf(s, k)))();
}
function copyBest(s) { let m = 0; for (const r of rivals(s)) for (const e of X.cityEntries(r)) if (CARD(e.id).color === 'purple' && key(e.id) !== 'copying_dormouse') m = Math.max(m, baseBonus(s, key(e.id))); return m; }

const QV = (W, s, o) => o.d && o.d.v != null ? o.d.v : 0;
for (const k of ['rlrun', 'rldraw', 'rlgive', 'rlpantry', 'rlrag', 'rltink', 'rlbooth', 'rlbuy', 'rljay', 'rlwork', 'rlsign', 'rlcut', 'rltake', 'rlsend', 'rlguest', 'rlbat', 'rlbee', 'rlsnail', 'rlkeep', 'rltie', 'rlcar']) HB.BOXQ = Object.assign(HB.BOXQ || {}, { [k]: QV });
HB.BOXV = Object.assign(HB.BOXV || {}, {
  likeness_booth: () => 0.7, jam_steward: () => 2, toll_arch: rem => 0.6 * rem, work_foreman: rem => 0.5 * rem, lending_shelf: (rem, fut) => 1.2 * fut, understudy_jay: () => 1, greeting_goose: (rem, fut) => 1.2 * fut, glass_pavilion: () => 4,
  plenty_pantry: rem => 0.8 * rem, shift_vole: () => 0.8, glass_nursery: rem => 0.8 * rem, workshop_yard: rem => 0.8 * rem, bargain_hare: () => 0.9, twin_gleaner: rem => 0.8 * rem, colour_gallery: () => 3, ticket_counter: rem => 0.6 * rem,
  rag_collector: rem => 0.5 * rem, side_annex: () => 0.8, census_duck: rem => 0.9 * rem, pebble_tinker: rem => 0.7 * rem, idea_loft: (rem, fut) => 1.2 * fut, copying_dormouse: () => 3, colour_buyer: () => 1.2, swap_stall: rem => 0.5 * rem,
});
HB.RAILWAY.meets = meets;
})(typeof globalThis !== 'undefined' ? globalThis : this);

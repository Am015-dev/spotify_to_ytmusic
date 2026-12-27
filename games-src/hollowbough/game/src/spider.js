// Rules of the spider rival (data-spider.js), against 1 person or 2 players (each for themselves; plans and plots are for 1). She is the solo opponent 'G' (G.grim holds her city and tokens); the rest of her lies in G.x.spider:
// { lv, mood, plan, plots, season, slot (meadow space she sits on, -1 = at home), wk (workers at home), at [her placed workers], hand, deck, played, card (last turn card), lair [kept cards],
//   sevd (special event taken this season), jr [road points], done, did / last [what she did, in words], plot [plots in force], pd {once, sea}, webs {spot: n}, down [my cards turned over], downN, held [my stuck hand cards], grab, lent }
// with other boxes too: frog (her frog is at home), keep / kept [keepsakes unseen / played], stall [order of the market stalls], maps, finds [trail], gone [legends out of the game], now (it is her turn), tg (2 players: whom she turns to in this turn, -1 = it is not her turn)
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), Q = HB.SPIDER, X = HB._, H = X.H, D = HB.DATA, RES = HB.RES, { gs } = HB.BOXKIT;
const on = () => { const G = gs(); return G && G.x && G.x.spider && G.x.spider.webs ? G.x.spider : null; }, S = () => gs().x.spider, R = () => gs().grim;
// the person a rule of hers speaks to: alone it is me; with two the one whose turn it is, and in her own turn the one her arrow names (clockwise = first seat, on her left)
const seat = () => gs().np < 2 ? 0 : S().tg >= 0 ? S().tg : gs().cur, me = () => gs().players[seat()], both = () => gs().np < 2 ? [0] : S().tg === 1 ? [1, 0] : [0, 1];
const def = X.def, key = X.key, cn = X.cn, BO = [4, 6, 3, 1], JO = [2, 1, 0], RING = [0, 1, 2, 3, 7, 6, 5, 4];   // single basic places, single road places, the way round the meadow
const goods = () => X.rsum(me().res), act = i => Q.acts[i], find = (l, k) => l.find(x => x.key === k);
const plot = k => S().plot.includes(k), plan = k => S().plan === k, mood = k => S().mood === k && S().slot >= 0;
const people = () => gs().players.filter(p => !p.ai).length;
const say = t => { S().did.push(t[0].toUpperCase() + t.slice(1)); X.lg(Q.short + ': ' + t + '.'); };
const pts = (n, why) => { if (n > 0) { R().pts += n; say((why ? why + ': ' : '') + 'takes ' + n + (n === 1 ? ' token' : ' tokens')); } };
const OPEN = ['lantern_rest', 'dovecote_depot'], isOpen = id => OPEN.includes(key(id)) || !!def(id).open || key(id) === 'river_crossing', CAP = id => ['mossgrave_glade', 'quietstone_cloister', 'mist_barrow'].includes(key(id)) ? 2 : 1;
const box = b => gs().x[b], tollOf = id => def(id).toll || 1, isTansy = id => def(id).box === 'mist' && !def(id).leg && !def(id).farm;   // founder cards never stand in her city before her year ends
const toss = id => { if (def(id).leg) S().gone.push(id); else gs().discard.push(id); };   // a legend she discards leaves the game
const count = c => R().city.filter(id => def(id).color === c).length;
const COL = { production: 'green', destination: 'red', governance: 'blue', prosperity: 'purple', traveler: 'tan' };

// ---------- ties, places ----------
const cyc = (n, from, cw, ok) => { for (let k = 0; k < n; k++) { const i = (((from + (cw ? k : -k)) % n) + n) % n; if (ok(i)) return i; } return -1; };
const first = (n, cw, ok) => n ? cyc(n, cw ? 0 : n - 1, cw, ok) : -1;
const BERRY = ['forest_berry_thicket', 'forest_foragers_crossing', 'forest_mixed_glade', 'forest_bumper_bramble', 'forest_postbag_clearing', 'forest_barter_stump'], RESIN = ['forest_foragers_crossing', 'forest_mixed_glade', 'forest_sapwell_copse', 'forest_postbag_clearing', 'forest_barter_stump'];
const gives = (k, i, good, list) => k === 'basic' ? !!D.basic[i].gain[good] : k === 'forest' && list.includes(D.forest[gs().forest[i]].key);
// what her webs mean on a place: n = I pay (only: goods), soft = or she takes 1, pts = she takes, stay = she cannot go there, shut = I cannot
function web(k, i) {
  const w = { n: 0, only: null, soft: false, pts: 0, stay: false, shut: false, on: false }, s = S(), one = k === 'basic' && !D.basic[i].shared, put = o => { w.on = true; w.n += o.n || 0; w.pts += o.pts || 0; w.only = o.only || w.only; for (const f of ['soft', 'stay', 'shut']) if (o[f]) w[f] = true; };
  if ((plot('jam') && gives(k, i, 'berry', BERRY)) || (plot('glue') && gives(k, i, 'resin', RESIN))) put({ n: 1, only: 'res', pts: 1, stay: true });
  if (k === 'forest' && plot('ambush')) put({ pts: 2, stay: true });
  if (k === 'forest' && plot('canopy')) put({ n: 1 });
  if (k === 'basic' && plot('tripline')) put({ soft: true });
  if (one && plot('drop')) put({ shut: true });
  if (one && plot('tax')) put({ pts: 1, stay: true });
  if (k === 'dest' && plot('nests')) put({ n: 2, stay: true });
  if (k === 'bev' || k === 'sev') { const n = (s.webs[k + ':' + i] || 0) + (plot('jury') ? 1 : 0); if (n) put({ n }); }
  if (s.webs[k === 'haven' ? k : k + ':' + i] && k !== 'bev' && k !== 'sev') put({ pts: s.lv, stay: true });
  return w;
}
const kindOf = l => l.k === 'event' ? (l.e === 'b' ? 'bev' : 'sev') : l.k;
const deps = () => [].concat(...gs().players.map(p => p.dep), S().at), taken = (k, i) => deps().some(l => l.k === k && l.i === i), destN = id => deps().filter(l => l.k === 'dest' && l.c === id).length;
const hasW = () => S().wk > 0 || S().lent > 0;
function put(l) {   // a worker of mine she holds goes first
  const s = S();
  if (s.lent) { s.lent = 0; const j = me().dep.findIndex(x => x.k === 'lair' && x.lent); if (j >= 0) me().dep[j].lent = false; l.mine = true; } else s.wk--;
  s.at.push(l);
}

// ---------- paying ----------
const canPay = (n, only) => (only === 'card' ? me().hand.length : only === 'res' ? goods() : only === 'ptres' ? goods() + me().pts : goods() + me().hand.length) >= n;
const word = (n, only) => n + (only === 'card' ? (n === 1 ? ' card' : ' cards') : only === 'res' ? (n === 1 ? ' good' : ' goods') : only === 'ptres' ? ' tokens or goods' : n === 1 ? ' card or good' : ' cards or goods');
const payOpts = (only, h, d) => [].concat(only === 'card' ? [] : RES.filter(r => me().res[r] > 0).map(r => ({ label: 'Pay 1 ' + X.rn(r, 1), res: r, h, d: Object.assign({}, d, { r }) })),
  only === 'ptres' && me().pts ? [{ label: 'Pay 1 point token', h, d: Object.assign({}, d, { tok: 1 }) }] : [], only === 'res' || only === 'ptres' ? [] : me().hand.map(id => ({ label: 'Discard ' + cn(id), card: id, h, d: Object.assign({}, d, { c: id }) })));
const paid = d => { const p = me(); if (d.r) p.res[d.r]--; else if (d.tok) p.pts--; else { p.hand.splice(p.hand.indexOf(d.c), 1); gs().discard.push(d.c); } };
const ask = (kind, title, opts) => opts.length === 1 && (kind === 'spcard' || kind === 'spspot') ? X.now(opts[0].h, opts[0].d) : X.ask(seat(), kind, title, opts);   // one choice only: no question
H.spPay = d => { if (d.n > 0) ask('sppay', (d.why || 'Pay the spider') + ': pay ' + (d.only === 'card' ? 'a hand card' : d.only === 'res' ? 'a good' : d.only === 'ptres' ? 'a token or good' : 'a card or good') + (d.n > 1 ? ' (' + d.n + ' left)' : ''), payOpts(d.only, 'spPaid', d)); };
H.spPaid = d => { paid(d); X.now('spPay', { n: d.n - 1, only: d.only, why: d.why }); };
// "stop it" on a card of hers: pay, or let it happen. alts = [[n, only, good]]
function offer(title, alts, yes, no, worth) {
  const o = alts.filter(([n, only, r]) => r ? me().res[r] >= n : canPay(n, only)).map(([n, only, r]) => ({ label: 'Pay ' + (r ? n + ' ' + X.rn(r, n) : word(n, only)), h: 'spYes', d: { num: n, only, r, yes, v: worth - 0.45 * n } }));
  if (!o.length) { X.now(no[0], no[1]); return; }
  ask('spfoil', title, o.concat([{ label: 'Let it happen', h: no[0], d: Object.assign({ v: 0 }, no[1]) }]));
}
H.spYes = d => { X.use('spider:foil'); if (d.r) me().res[d.r] -= d.num; else X.now('spPay', { n: d.num, only: d.only, why: 'To stop her' }); X.now(d.yes[0], d.yes[1]); };
H.spSay = d => say(d.t);
// pay one by one to make something smaller: num goes down by 1 for each
H.spLess = d => { const o = d.num > 0 ? payOpts(d.only, 'spLessGo', d) : []; if (!o.length) { X.now(d.h, { num: d.num }); return; } ask('spless', d.t + ': ' + d.num, o.concat([{ label: 'Enough', h: d.h, d: { num: d.num } }])); };
H.spLessGo = d => { if (people() > 1) X.lg(me().name + (d.r ? ' pays 1 ' + X.rn(d.r, 1) : d.tok ? ' pays 1 point token' : ' discards ' + cn(d.c)) + ' to ' + Q.short + '.'); paid(d); X.now('spLess', { num: d.h === 'spMirror' || d.h === 'spStrings' ? me().hand.length : d.num - 1, only: d.only, t: d.t, h: d.h }); };

// ---------- her cards ----------
const full = () => R().city.filter(id => !def(id).leg && !(plan('inns') && isOpen(id))).length >= HB.CITY;
const loot = o => { const l = gs().players[o].city.filter(e => def(e.id).color === 'green' && !X.stuck(e) && e.pair == null), m = Math.max(...l.map(e => def(e.id).pts)); return l.filter(e => def(e.id).pts === m).map(e => e.id); };
const room = id => !full() || (plan('inns') && isOpen(id)) || !!def(id).leg || isTansy(id) || (key(id) === 'sm_rowdy' && both().some(o => loot(o).length > 0));
const foolOK = () => !S().done && !full() && !R().city.some(id => key(id) === 'mudpie_jester');
const yours = o => gs().np < 2 ? 'your' : gs().players[o].name === 'You' ? 'your' : gs().players[o].name + "'s", aim = o => { if (gs().np > 1) S().tg = o; };
function toCity(id, force) {
  if (id < 0) return;
  if (key(id) === 'mudpie_jester') {
    const o = both().find(o => HB.cityCount(gs(), o) < HB.CITY && !gs().players[o].city.some(e => key(e.id) === 'mudpie_jester'));   // two players: the one her arrow names, else the other
    if (o != null) { X.placeInCity(o, id); say('plants ' + cn(id) + ' in ' + yours(o) + ' city'); } else { gs().discard.push(id); say('discards ' + cn(id)); }
    return;
  }
  if (isTansy(id) || (!force && !room(id))) { S().lair.push(id); say('keeps ' + cn(id) + ' for later'); return; }
  if (key(id) === 'sm_rowdy') { const o = both().find(o => loot(o).length), l = o == null ? [] : loot(o); if (l.length) { aim(o); S().rowdy = id; say('plays ' + cn(id)); ask('spcard', 'The Schemer: she takes which green card?', l.map(c => ({ label: 'Give up ' + cn(c), card: c, h: 'spRowdy', d: { id, c, v: 0 } }))); return; } }
  if (key(id) === 'sm_robber') { const o = both().find(o => !gs().players[o].passed); if (o != null) { aim(o); X.now('spSwap', {}); } }
  R().city.push(id); say('plays ' + cn(id)); X.use('spider:city');
  if (box('railway') && def(id).color === 'green') box('railway').pl.forEach((w, o) => { if (w.pow === 'snail' && !gs().players[o].passed) X.now('rlSnail', { seat: o, from: 'G', id }); });
}
H.spRowdy = d => { const p = me(); delete S().rowdy; S().now = false; X.removeFromCity(seat(), d.c); R().city.push(d.c); say('takes ' + yours(seat()) + ' ' + cn(d.c)); X.use('spider:rowdy'); if (HB.cityCount(gs(), seat()) >= HB.CITY) { gs().discard.push(d.id); return; } X.placeInCity(seat(), d.id).moved = true; X.now('smDrop', { seat: seat(), n: 2 }); };
// hands change owners: hers is cut to 8 at random first, and her legends stay hers
H.spSwap = () => { const s = S(), p = me(); X.shuffle(s.hand); while (s.hand.length > 8) toss(s.hand.pop()); const legs = s.hand.filter(id => def(id).leg), mine = p.hand; p.hand = s.hand.filter(id => !def(id).leg); s.hand = X.shuffle(mine.concat(legs)); X.use('spider:swap'); say('swaps hands with ' + (gs().np < 2 ? 'you' : p.name === 'You' ? 'you' : p.name)); };
const toHand = l => { S().hand.push(...l.filter(c => c >= 0)); X.shuffle(S().hand); };
const deal = n => { const a = []; for (let i = 0; i < n; i++) { const c = X.deckTake(); if (c >= 0) a.push(c); } return a; };
const eagle = () => { if (box('trail')) gs().players.forEach((p, i) => X.now('mtEagle', { seat: i })); };   // my Great Eagle hears her draw
const drawOne = () => { toHand(deal(1)); say('draws a card'); eagle(); return true; };
const dropOne = gain => { const c = S().hand.pop(); if (c == null) return false; toss(c); say('discards ' + cn(c)); if (gain) pts(gain); return true; };
const adj = (slot, straight) => { const o = []; for (let i = 0; i < 8; i++) { const r = Math.abs((i >> 2) - (slot >> 2)), c = Math.abs((i & 3) - (slot & 3)); if (i !== slot && r <= 1 && c <= 1 && (!straight || r + c === 1)) o.push(i); } return o; };
const near = i => S().slot >= 0 && !!S().mood && adj(S().slot).includes(i);
const clear = l => { for (const i of l) if (gs().meadow[i] >= 0) { gs().discard.push(gs().meadow[i]); gs().meadow[i] = -1; } X.refill(); };
const marked = id => { if (box('jubilee')) HB.BOX.jubilee.starts({ id }); };   // Sharp Whiskers: she plays the marked card
// station box: a die of 12. 9-11 = the station cards from top to bottom, 12 = the one worth the most. slot 8-10 = she sits at the station
const stIs = r => { const st = box('railway').st; if (r < 11) return r - 8; const m = Math.max(...st.filter(c => c >= 0).map(c => def(c).pts)); return st.findIndex(c => c >= 0 && def(c).pts === m); };
const fillSt = () => HB.BOX.railway.afterTake();
// she keeps the better of the two guests on show, the other one leaves
const guest = cw => { const q = box('railway'), G0 = HB.RAILWAY.guests, t = [0, 1].map(i => HB.BOX.railway.top(i)), v = t.map(k => k < 0 ? -1 : G0[k].pts), i = v[0] === v[1] ? (cw ? 0 : 1) : v[0] > v[1] ? 0 : 1; if (t[i] < 0) return; q.gp[i].pop(); S().guests.push(t[i]); if (t[1 - i] >= 0) q.gd.push(q.gp[1 - i].pop()); X.use('spider:guest'); say('takes the guest ' + G0[t[i]].name); };
function fromStation(r) {
  const q = box('railway'), i = stIs(r), c = i >= 0 ? q.st[i] : -1; if (S().slot === 8 + i || c < 0) { toCity(X.deckTake()); return; }
  q.st[i] = -1; X.use('spider:station'); toCity(c); pts(S().lv, 'Station'); q.st = q.st.map(x => { if (x >= 0) gs().discard.push(x); return -1; }); fillSt();
}
function fromMeadow() {
  const G = gs(), r = X.rnd(box('railway') ? 12 : 8); if (r > 7) { fromStation(r); return; }
  const sat = r === S().slot, id = sat ? X.deckTake() : G.meadow[r];
  if (!sat && id < 0) { toCity(X.deckTake()); return; }
  if (!sat) G.meadow[r] = -1;
  if (!sat) marked(id);
  toCity(id); if (!sat) X.refill();
  if (!sat && mood('vain') && near(r)) pts(S().lv, 'Vain');
}
function enter(cw) {
  const s = S(), G = gs(); if (s.slot >= 0) return false;
  let r = X.rnd(box('railway') ? 12 : 8);
  if (r > 7) { const q = box('railway'), i = stIs(r), c = q.st[i]; q.st[i] = -1; s.slot = 8 + i; X.use('spider:sitstation'); if (c >= 0) { if (room(c)) toCity(c); else { toss(c); say('clears ' + cn(c)); } } say('sits down at the station'); guest(cw); return true; }
  while (box('jubilee') && box('jubilee').mark >= 0 && G.meadow[r] === box('jubilee').mark) r = X.rnd(8);   // she never sits down on the marked card
  const id = G.meadow[r]; G.meadow[r] = -1; s.slot = r; X.use('spider:enter');
  if (id >= 0) { if (!room(id)) { G.discard.push(id); say('clears ' + cn(id)); } else toCity(id); }
  if (box('railway')) { const l = G.meadow.filter(c => c >= 0 && def(c).box === 'railway'); if (l.length) { G.meadow = G.meadow.map(c => l.includes(c) ? -1 : c); toHand(l); say('takes ' + l.map(cn).join(', ') + ' into her hand'); X.refill(); } }
  say('sits down on meadow space ' + (r + 1)); X.now('spEnter', {}); return true;
}
const doMeadow = then => { if (full()) return false; fromMeadow(); then(); return true; };

// ---------- one place of a turn card ----------
function visit(c, cw) {
  const s = S(), G = gs(); if (!hasW()) return false;
  if (c === 'hv3') { if (box('jubilee')) { put({ k: 'market' }); stall(cw); pts(3); return true; } if (web('haven').stay) return false; put({ k: 'haven' }); say('visits the ' + D.haven.name); pts(3); return true; }
  const go = (k, want, n, id, ok) => {   // the named place, else the next free one round the board
    const at = id(want); if (taken(k, at) || web(k, at).stay) X.now('spTease', {});
    const j = cyc(n, want, cw, x => !taken(k, id(x)) && !web(k, id(x)).stay && (!ok || ok(x))); if (j < 0) return false;
    put({ k, i: id(j) }); return id(j);
  };
  let j;
  if (/^f\d/.test(c)) { const F4 = G.forest.length > 3 ? [0, 1, 3, 2] : [0, 1, 2]; j = go('forest', F4.indexOf(+c[1]), G.forest.length, x => F4[x]);   // round the board: top left, top right, bottom right, bottom left
    if (j === false) return false; say('visits ' + D.forest[G.forest[j]].name); X.use('spider:forest'); return true; }
  if (box('railway') && ['twig', 'resin', 'pebble', 'berry'].includes(c)) return false;   // with the station box she stays off the basic places
  if (D && { twig: 1, resin: 1, pebble: 1, berry: 1 }[c]) { j = go('basic', ['twig', 'resin', 'pebble', 'berry'].indexOf(c), 4, x => BO[x]); if (j === false) return false; say('visits ' + D.basic[j].name); return true; }
  if (/^j\d/.test(c)) { j = go('journey', +c[1] - 3, 3, x => JO[x]); if (j === false) return false; s.jr.push(D.journey[j].points); say('takes the Long Road for ' + D.journey[j].points + ' points'); X.use('spider:road'); return true; }
  if (c === 'own') {
    if (plot('nests')) return false;
    const at = both().find(o => HB.cityCount(gs(), o) < HB.CITY), boat = at != null ? R().city.find(x => key(x) === 'river_sloop' && !destN(x)) : null;   // a sloop goes to my city, her worker on it
    if (boat != null) { put({ k: 'dest', o: at, c: boat }); R().city.splice(R().city.indexOf(boat), 1); X.placeInCity(at, boat); say('sails her ' + cn(boat) + ' to ' + yours(at) + ' city'); pts(2); X.use('spider:sail'); return true; }
    const id = R().city.find(x => def(x).color === 'red' && key(x) !== 'river_sloop' && !isOpen(x) && destN(x) < CAP(x));
    if (id == null) { const f = (s.finds || []).find(k => ['mine', 'gear'].includes(FD(k).kind) && !s.at.some(l => l.f === FD(k).key)); if (f == null) return false; put({ k: 'tfind', o: 'G', f: FD(f).key }); say('visits her own ' + FD(f).name); pts(2); X.use('spider:ownfind'); return true; }
    put({ k: 'dest', o: 'G', c: id }); say('visits her own ' + cn(id)); pts(2); X.use('spider:own'); return true;
  }
  if (c === 'open') {
    if (plot('nests')) return false;
    for (const o of both()) {   // two players: first the city her arrow names, then the other
      const mine = gs().players[o].city.filter(e => isOpen(e.id) && !destN(e.id)).map(e => e.id); if (mine.length) aim(o);
      if (mine.length > 1) { ask('spcard', 'Which card of yours does she visit?', mine.map(id => ({ label: 'Visit ' + cn(id), card: id, h: 'spOpen', d: { id, v: 0 } }))); return true; }
      if (mine.length) { H.spOpen({ id: mine[0] }); return true; }
      const fo = box('trail') && box('trail').pl[o].got.find(e => FD(e.k).kind === 'open' && !deps().some(l => l.k === 'tfind' && l.f === FD(e.k).key)); if (fo) { put({ k: 'tfind', o, f: FD(fo.k).key }); gs().players[o].pts++; say('visits ' + yours(o) + ' ' + FD(fo.k).name + ' and pays 1 token'); X.use('spider:find'); return true; }
    }
    const id = R().city.find(x => isOpen(x) && !destN(x));
    if (id == null) { const f = (s.finds || []).find(k => FD(k).kind === 'open'); if (f == null) return false; put({ k: 'tfind', o: 'G', f: FD(f).key }); say('visits her own ' + FD(f).name); pts(1); return true; }
    put({ k: 'dest', o: 'G', c: id }); say('visits her own ' + cn(id)); pts(plan('inns') ? s.lv : tollOf(id)); X.use('spider:open'); return true;
  }
  if (c === 'basic' && box('river')) { const w = work(cw, true), k = keepsake(); return w || k; }   // the great works lie on the basic events
  if (c === 'basic') { j = bestBasic(cw); if (j < 0) return false; put({ k: 'event', e: 'b', i: j }); claimB(j); return true; }
  if (c === 'special') { if (s.sevd) return false; j = bestSpecial(cw); if (j < 0) return false; s.sevd = true; put({ k: 'event', e: 's', i: j }); claimS(j); return true; }
  return false;
}
H.spOpen = d => { put({ k: 'dest', o: seat(), c: d.id }); X.use('spider:open'); say('visits ' + yours(seat()) + ' ' + cn(d.id)); if (plan('inns')) pts(S().lv); else { const n = tollOf(d.id); me().pts += n; say('pays ' + (me().name === 'You' || gs().np < 2 ? 'you ' : me().name + ' ') + n + (n === 1 ? ' token' : ' tokens')); } };
// ---------- her part in the other boxes ----------
const FD = k => HB.TRAIL.finds[k];
// river: her frog goes to the hidden card her city fits best (2 pearls), when all are open to the best open one (1)
function frog(cw) {
  const s = S(); if (!s.frog) return false;
  const w = box('river'), Z = HB.RIVER.spots, hid = w.spot.some(x => !x.up), ok = i => (hid ? !w.spot[i].up : w.pl[0].frog !== i), gap = i => Math.max(0, Z[i].n - count(Z[i].color));
  const m = Math.min(...Z.map((_, i) => i).filter(ok).map(gap)), i = first(Z.length, cw, x => ok(x) && gap(x) === m);
  w.rp += hid ? 2 : 1; w.spot[i].up = true; w.rv = i; s.frog = false; X.use('spider:frog'); say('sends her frog to the ' + HB.RIVER.dests[w.spot[i].k].name + ' and takes ' + (hid ? '2 pearls' : '1 pearl')); return true;
}
const keepsake = () => { const s = S(), w = box('river'); if (!w || w.rp < 1 || !s.keep.length) return false; w.rp--; const k = s.keep.pop(); s.kept.push(k); X.use('spider:keep'); say('plays the keepsake ' + (HB.RIVER.keeps[k] || { name: '' }).name); return true; };
function work(cw, worker) {
  const w = box('river'), L = HB.RIVER.works, ok = i => w.gw[i] === -1 && L[i].pearl <= w.rp, m = Math.max(0, ...L.map((q, i) => ok(i) ? q.pearl : 0)), i = first(L.length, cw, x => ok(x) && L[x].pearl === m); if (i < 0) return false;
  if (worker) put({ k: 'gwork', i }); w.rp -= m; w.gw[i] = 'G'; X.use('spider:work'); say('builds the ' + L[i].name + ' for ' + m + ' pearls'); return true;
}
// jubilee: she moves one stall. Clockwise: the stalls to take from left to right, then the stalls to trade; the other arrow the other way round
const stall = cw => { const j = box('jubilee'), o = S().stall, at = x => [o[x % 4], x < 4 ? 0 : 1], x = first(8, cw, y => j.side[at(y)[0]] === at(y)[1]), [t, side] = at(x); j.side[t] = 1 - side; X.use('spider:market'); say('moves the ' + HB.JUBILEE.tokens[t].name + ' at the market'); };
// trail: before she prepares she takes a map and the first find with a place or points
function explore(cw) {
  const s = S(), t = box('trail'), a = s.season, m = t.maps[a], i = first(m.length, cw, () => true); if (i >= 0) { const k = m.splice(i, 1)[0]; s.maps.push(k); say('takes the map ' + HB.TRAIL.maps[k].name); }
  const row = t.deck[a].splice(0, 3), j = first(row.length, cw, x => FD(row[x]).pts || ['mine', 'open'].includes(FD(row[x]).kind) || FD(row[x]).key === 'grey_hideaway');
  if (j >= 0) { const k = row.splice(j, 1)[0]; s.finds.push(k); X.use('spider:findtake'); say('finds ' + FD(k).name); } t.deck[a].push(...row);
}
const tier = (n, cw, open, tests) => { for (const t of tests) { const j = first(n, cw, i => open(i) && t(i)); if (j >= 0) return j; } return -1; };
const fits = (e, n) => { const need = D.basicEvents[e.k].need, all = D.basicEvents[e.k].count; if (all) return R().city.length >= (n || all); let ok = true, got = 0; for (const c in need) { const h = count(COL[c]); if (h < need[c]) ok = false; got += Math.min(h, need[c]); } return n ? got >= n : ok; };
const bestBasic = cw => tier(gs().bev.length, cw, i => gs().bev[i].o === -1, [i => fits(gs().bev[i]), i => fits(gs().bev[i], 2), () => true]);
// with the jubilee or the station box she needs 2 of the cards an event asks for, not 1
const reqN = e => { const c = D.specialEvents[e.k], q = c.need; if (c.test) return Object.keys(c.test).reduce((n, k) => n + Math.min(c.test[k], k === 'cards' ? R().city.length : k === 'events' ? gs().bev.concat(gs().sev).filter(x => x.o === 'G').length : COL_ON.includes(k) ? count(k) : R().city.filter(id => def(id).kind === k).length), 0); if (q) return R().city.filter(id => { const y = def(id); return q.color ? y.color === q.color : y.kind === q.kind && !!y.unique === q.unique; }).length; return (c.req || []).filter(k => R().city.some(id => key(id) === k)).length; };
const COL_ON = Object.values(COL);
const allOf = e => { const c = D.specialEvents[e.k]; return c.test ? Object.values(c.test).reduce((a, b) => a + b, 0) : c.need ? c.need.n : Math.max(1, (c.req || []).length); };
const bestSpecial = cw => tier(gs().sev.length, cw, i => gs().sev[i].o === -1, [i => reqN(gs().sev[i]) >= allOf(gs().sev[i]), i => reqN(gs().sev[i]) >= (box('jubilee') || box('railway') ? 2 : 1), () => true]);
const claimB = i => { gs().bev[i].o = 'G'; delete S().webs['bev:' + i]; X.use('spider:basic'); say('claims ' + D.basicEvents[gs().bev[i].k].name); };
const claimS = i => { gs().sev[i].o = 'G'; delete S().webs['sev:' + i]; X.use('spider:special'); say('claims ' + D.specialEvents[gs().sev[i].k].name); };
const freeBasic = cw => { const j = first(gs().bev.length, cw, i => gs().bev[i].o === -1 && fits(gs().bev[i])); if (j >= 0) claimB(j); };

// ---------- her turn ----------
function doit(c, a) {
  switch (c) {
    case 'enter': return enter(a.cw);
    case 'md': return doMeadow(drawOne);
    case 'mx': return doMeadow(() => dropOne(1));
    case 'm': return doMeadow(() => { });
    case 'h': { const l = S().hand; if (!l.length || !room(l[l.length - 1])) return false; toCity(l.pop()); return true; }
    case 'frog': return frog(a.cw);
    case 'keep': return keepsake();
    case 'draw': return drawOne();
    case 'x': return dropOne(1);
  }
  return visit(c, a.cw);
}
H.spTurn = () => {
  const s = S(); if (s.done) return; s.now = true; X.now('spBonus', {});
  if (!s.deck.length) { s.way = 3; X.now('spPrep', { cw: act(s.card).cw }); return; }   // the book says nothing here: webs can keep her last worker at home for ever, so an empty turn deck ends her season
  const i = s.deck.pop(), a = act(i), o = a.a[s.season]; if (gs().np > 1) s.tg = a.cw ? 0 : 1; s.played.push(i); s.card = i; s.way = 0; X.use('spider:act:' + a.key);
  if (a.w && !hasW() && frog(a.cw)) return;   // the frog is her last worker
  if ((a.w || a.n) && s.slot >= 0 && !hasW() && !s.frog) { s.way = 3; X.now('spPrep', { cw: a.cw }); return; }
  if (doit(o[0], a)) return;
  s.way = 1; if (doit(o[1], a)) return;
  s.way = 2; X.use('spider:default');
  if (a.d === 'hv' && box('jubilee')) { if (hasW()) put({ k: 'market' }); stall(a.cw); pts(s.lv); }
  else if (a.d === 'hv') { if (hasW() && !web('haven').stay) { put({ k: 'haven' }); say('visits the ' + D.haven.name); } pts(s.lv); }
  else if (a.d === 'lv') pts(s.lv);
  else if (a.d === 'xl') { dropOne(0); pts(s.lv); } else if (a.d === 'draw') drawOne(); else say('waits');
};
H.spTease = () => { if (!plan('teased') || !S().lv) return; offer('Her place is taken: she takes ' + S().lv, [[1]], ['noop', {}], ['spPts', { n: S().lv, why: 'Teased' }], 0.9 * S().lv); };
H.spPts = d => pts(d.n, d.why);
H.spBonus = () => { const s = S(), a = act(s.card); if (box('railway') && a && a.b && s.way < 3 && !s.done) guest(a.cw); };   // a guest after the turn cards with that sign, not when she prepares
// after my turn she takes hers; when I have passed she plays on alone to her end
const oldEnd = H.endTurn;
H.endTurn = d => { if (!on()) return oldEnd(d); gs().turn++; const n = gs().players.findIndex((p, i) => i > gs().cur && !p.passed); if (n >= 0) { gs().cur = n; return; } X.now('spTurn', {}); X.now('spAfter', d); };   // she goes after the last person, then the first one again
H.spAfter = d => {
  const s = S(), G = gs(), on1 = G.players.findIndex(p => !p.passed), p = { passed: on1 < 0 }, jm = box('jubilee'), wh = jm ? jm.pl.findIndex(w => w.power != null && HB.JUBILEE.powers[w.power].key === 'whisker') : -1; s.now = false; s.tg = -1; if (wh >= 0 && jm.mark >= 0 && !G.meadow.includes(jm.mark)) X.now('jMark', { seat: wh });   // the marked card left the meadow unplayed
  if (s.did.length) s.last = p.passed && s.run ? s.last.concat(s.did) : s.did; s.did = []; s.run = p.passed;
  if (!p.passed) { G.cur = on1; return; }
  if (s.done) { oldEnd(d); return; }
  X.now('spTurn', {}); X.now('spAfter', d);
};

// ---------- her Prepare ----------
const pickMeadow = () => { const r = RING.indexOf(X.rnd(8)); const i = RING[cyc(8, r, true, k => gs().meadow[RING[k]] >= 0)]; if (i == null) return -1; const c = gs().meadow[i]; gs().meadow[i] = -1; return c; };
H.spPrep = d => {
  const s = S(), G = gs(), end = s.season === 3; X.use('spider:prep:' + (s.season + 1));
  if (box('trail') && !end) explore(d.cw);
  if (mood('grabby')) { const l = adj(s.slot, true).map(i => G.meadow[i]).filter(c => c >= 0); G.meadow = G.meadow.map(c => l.includes(c) ? -1 : c); s.lair.push(...l); if (l.length) say('keeps ' + l.map(cn).join(', ')); X.refill(); }
  if (s.slot > 7) { s.slot = -1; fillSt(); }
  s.slot = -1; s.at = s.at.filter(l => l.mine); s.sevd = false; if (box('river')) box('river').rv = null;
  if (end) {
    say('ends her year'); s.wk = 8;
    if (box('river')) work(d.cw, false);
    for (const id of s.lair) { if (key(id) === 'mudpie_jester') G.discard.push(id); else R().city.push(id); }
    if (s.lair.length) say('adds ' + s.lair.length + ' kept cards to her city'); s.lair = [];
    freeBasic(d.cw); X.refill(); s.done = true; return;
  }
  s.season++; s.wk = [2, 3, 5, 8][s.season]; if (box('river')) { s.wk--; s.frog = true; }   // the frog takes the place of the spring spiderling
  say('prepares for ' + HB.SEASONS[s.season]);
  freeBasic(d.cw);
  s.deck = X.shuffle(s.deck.concat(s.played, Q.acts.map((a, i) => i).filter(i => act(i).s === s.season && (!act(i).river || box('river'))))); s.played = [];
  const lb = s.season > 1 && HB.LEGBOX.find(b => box(b)), sp = lb && box(lb).spare, li = sp ? sp.map((id, i) => i).filter(i => def(sp[i]).leg) : [];
  if (li.length) { toHand(sp.splice(li[X.rnd(li.length)], 1)); X.use('spider:legend'); }   // a legend joins her hand in summer and in autumn
  if (s.season === 2) toHand([pickMeadow(), pickMeadow()]);
  else { toHand(deal(2)); eagle(); for (let k = s.season === 1 ? 1 : 2; k > 0; k--) { const c = pickMeadow(); if (c >= 0) G.discard.push(c); } }
  X.refill();
  if (s.plots || plan('double')) X.now('spPlot', {});
};

// ---------- moods ----------
H.spMood = d => {   // I took or built the meadow card id that lay beside her; its space is empty
  const s = S(), G = gs(); if (s.slot < 0) return; X.use('spider:mood:' + s.mood);
  switch (s.mood) {
    case 'spiteful': X.now('spLess', { num: Math.max(1, def(d.id).pts), only: null, t: 'Pay goods or cards? Tokens she takes', h: 'spPtsLeft' }); break;
    case 'contrary': { const l = me().hand.filter(id => id !== d.id && def(id).color === def(d.id).color); ask('spcard', 'Contrary: which card fills the gap?', l.map(id => ({ label: 'Lay down ' + cn(id), card: id, h: 'spFill', d: { id, slot: d.slot, v: -def(id).pts } }))); break; }
    case 'greedy': if (me().pts > 0) { me().pts--; pts(1, 'Greedy'); } break;
    case 'careless': clear(adj(s.slot).filter(i => i !== d.slot)); say('clears the cards around her'); break;
    case 'restless': {
      X.refill(); let r = X.rnd(8); while (r === s.slot || G.meadow[r] < 0) r = X.rnd(8);
      const c = G.meadow[r]; G.meadow[r] = -1; s.lair.push(c); s.slot = r; say('moves to space ' + (r + 1) + ' and keeps ' + cn(c)); X.refill(); break;
    }
  }
};
H.spPtsLeft = d => pts(d.num, 'Spiteful');
H.spFill = d => { if (people() > 1) X.lg(me().name + ' lays down ' + cn(d.id) + ' to fill the gap.'); const h = me().hand; h.splice(h.indexOf(d.id), 1); gs().meadow[d.slot] = d.id; };
const famous = (id, from) => { const i = gs().meadow.indexOf(id); return from === 'meadow' && mood('famous') && i >= 0 && near(i); };
const costUp = (id, f) => { const c = def(id), old = c.cost; c.cost = Object.assign({}, old, { berry: (old.berry || 0) + 1 }); try { return f(); } finally { c.cost = old; } };

// ---------- when she sits down ----------
const deckCity = () => { const c = deal(1)[0]; if (c != null) toCity(c); };
const booty = () => me().city.filter(e => def(e.id).pts >= 1 && !X.stuck(e));
const steal = (id, force) => { X.removeFromCity(0, id); if (!force && full() && !(plan('inns') && isOpen(id))) S().lair.push(id); else R().city.push(id); say('takes your ' + cn(id)); };
const loseHand = id => { const h = me().hand; h.splice(h.indexOf(id), 1); };
H.spEnter = () => {
  const s = S(), G = gs(), h = me().hand;
  if (mood('careless')) { clear(adj(s.slot)); say('clears the cards around her'); }
  if (s.plan && !['teased', 'silk', 'double', 'glory'].includes(s.plan)) X.use('spider:plan:' + s.plan);
  switch (s.plan) {
    case 'charm': { if (h.length < 3) { toHand(deal(2)); say('draws 2 cards'); return; } const two = X.shuffle(h.slice()).slice(0, 2); offer('She takes 2 random hand cards: look and choose?', [[2, 'ptres']], ['spCharm', { two }], ['spCharmGo', { out: two[0], her: two[1] }], 0.8); return; }
    case 'booty': if (booty().length) offer('She wants a card of your city', [[2]], ['spDeckCity', {}], ['spBooty', {}], 2); return;
    case 'masks': { G.bev.forEach((e, i) => { if (e.o === -1) s.webs['bev:' + i] = (s.webs['bev:' + i] || 0) + 1; }); say('spins webs over the basic events'); const l = G.sev.map((e, i) => i).filter(i => G.sev[i].o === -1 && !s.webs['sev:' + i]); ask('spspot', 'A web on which special event?', l.map(i => ({ label: 'Web on ' + D.specialEvents[G.sev[i].k].name, h: 'spWeb', d: { w: 'sev:' + i, loc: { k: 'event', e: 's', i }, v: -X.evOK(0, 's', i) } }))); return; }
    case 'grab': if (h.length < 2) { deckCity(); return; } offer('She plays a random card of your hand: choose it?', [[2, 'ptres']], ['spGrab', {}], ['spGrabGo', { id: h[X.rnd(h.length)] }], 0.8); return;
    case 'strings': X.now('spLess', { num: h.length, only: 'card', t: 'Discard cards? Deck cards she keeps', h: 'spStrings' }); return;
    case 'stores': X.now('spLess', { num: Math.max(0, goods() - 3), only: 'res', t: 'Give up goods? Deck cards she keeps', h: 'spStores' }); return;
    case 'inns': ask('spcard', 'Which open card does she play?', G.meadow.filter(id => id >= 0 && isOpen(id)).map(id => ({ label: 'She plays ' + cn(id), card: id, h: 'spInn', d: { id, v: 0 } }))); return;
    case 'swarm': { const l = BO.map(i => ['basic', i, D.basic[i].name]).concat(G.forest.map((f, i) => ['forest', i, D.forest[f].name])).filter(([k, i]) => !s.webs[k + ':' + i] && !taken(k, i)); ask('spspot', 'Where do her spiderlings go?', l.map(([k, i, n]) => ({ label: 'Web on ' + n, h: 'spWeb', d: { w: k + ':' + i, loc: { k, i }, v: k === 'basic' ? 1 : 0 } }))); return; }
    case 'whim': { drawOne(); clear([0, 1, 2, 3, 4, 5, 6, 7]); const l = Q.moods.map(m => m.key).filter(k => k !== s.mood); s.mood = l[X.rnd(l.length)]; say('clears the meadow and turns ' + find(Q.moods, s.mood).name); return; }
  }
};
H.spCharm = d => ask('spcard', 'Which one is discarded? She gets the other.', d.two.map((id, i) => ({ label: 'Discard ' + cn(id), card: id, h: 'spCharmGo', d: { out: id, her: d.two[1 - i], v: 0 } })));
H.spCharmGo = d => { const h = me().hand; for (const id of [d.out, d.her]) if (h.includes(id)) loseHand(id); gs().discard.push(d.out); toHand([d.her]); say('takes 2 cards of your hand, 1 is discarded'); };   // both were in my hand when she sat down; the price is tokens or goods
H.spDeckCity = deckCity;
H.spBooty = () => ask('spcard', 'Which card moves to her city?', booty().map(e => ({ label: 'Give up ' + cn(e.id), card: e.id, h: 'spSteal', d: { id: e.id, v: -def(e.id).pts - (def(e.id).color === 'green' ? 1 : def(e.id).color === 'purple' ? 2 : 0) } })));
H.spSteal = d => steal(d.id, d.force);
H.spWeb = d => { S().webs[d.w] = 1; say('spins a web there'); };
H.spGrab = () => ask('spcard', 'Which hand card does she play?', me().hand.map(id => ({ label: 'Give up ' + cn(id), card: id, h: 'spGrabGo', d: { id, v: -def(id).pts } })));
H.spGrabGo = d => { loseHand(d.id); say('takes ' + cn(d.id) + ' from your hand'); toCity(d.id); };
const keep = n => { const a = deal(n); S().lair.push(...a); if (a.length) say('keeps ' + a.length + (a.length === 1 ? ' deck card' : ' deck cards')); };
H.spStrings = () => keep(me().hand.length);
H.spStores = () => keep(Math.max(0, goods() - 3));
H.spInn = d => { const G = gs(); G.meadow[G.meadow.indexOf(d.id)] = -1; R().city.push(d.id); say('plays ' + cn(d.id)); X.refill(); };

// ---------- plots ----------
const freeDep = () => me().dep.map((l, j) => j).filter(j => !me().dep[j].perm);
H.spPlot = () => {
  const s = S(), p = me();
  p.city.push(...s.down); s.down = []; s.downN = 0; p.hand.push(...s.held); s.held = []; s.plot = []; s.grab = 0;
  const l = plan('double') ? [s.pd.once.pop(), s.pd.sea.pop()] : [s.pd.sea.pop()];
  for (const k of l) if (k) X.now('spReveal', { k });
};
H.spReveal = d => {
  const s = S(), G = gs(), k = d.k, q = find(Q.plots, k), h = me().hand, lv = s.lv; s.plot.push(k); X.use('spider:plot:' + k); say('plot: ' + q.name);
  if (q.die) { offer(q.name + ': she rolls for 3 of your goods', [[2, 'card']], ['spSay', { t: 'you stop her' }], ['spSnatch', { k }], 0.5 * Math.min(3, goods() / 2)); return; }
  switch (k) {
    case 'jury': pts([0, 3, 2, 1][me().season]); break;
    case 'rumours': clear(G.meadow.map((c, i) => i).filter(i => G.meadow[i] >= 0 && def(G.meadow[i]).color === 'tan')); break;
    case 'tangle': X.shuffle(h); s.held = h.splice(0, 3); break;
    case 'cheat': offer(q.name + ': she rolls for a free event', [[3]], ['spSay', { t: 'you stop her' }], ['spCheat', {}], 3); break;
    case 'lend': X.now('spLess', { num: Math.min(3, h.length), only: 'res', t: 'Pay goods? Hand cards she takes', h: 'spLend' }); break;
    case 'pockets': { const n = Math.ceil(h.length / 2); if (n) ask('spfoil', 'She takes ' + n + ' hand cards. Save some for 1 token each?', Array.from({ length: n + 1 }, (_, i) => ({ label: i ? 'Save ' + i + (i === 1 ? ' card, she takes 1 token' : ' cards, she takes ' + i + ' tokens') : 'Save none', h: 'spPockets', d: { save: i, num: n, v: -0.3 * i } }))); break; }
    case 'mirror': X.now('spLess', { num: h.length, only: 'card', t: 'Discard cards? She takes 2 tokens each for', h: 'spMirror' }); break;
    case 'builders': X.now('spLess', { num: 3, only: 'card', t: 'Discard cards? Deck cards she plays', h: 'spBuild' }); break;
    case 'scuttle': offer(q.name + ': meadow, tan cards and tokens', [[3, 'res']], ['spSay', { t: 'you stop her' }], ['spScuttle', {}], 0.9 * lv + 0.5); break;
    case 'shutters': case 'stare': X.now('spKeep', { kind: k === 'shutters' ? 'construction' : 'critter', keep: [] }); break;
    case 'hostage': offer(q.name + ': she keeps a worker until you prepare', [[2, null, 'berry'], [3]], ['spSay', { t: 'you stop her' }], ['spHostage', {}], 1.5); break;
    case 'seize': { const c = me().city.filter(e => !X.stuck(e)), l = c.filter(e => def(e.id).color === 'purple'), m = Math.max(...c.map(e => def(e.id).pts)), t = (l.length ? l : c.filter(e => def(e.id).pts === m)).map(e => e.id); if (!t.length) break;
      ask('spcard', q.name + ': which card is it about?', t.map(id => ({ label: 'It is about ' + cn(id), card: id, h: 'spSeize', d: { id, v: -def(id).pts } }))); break; }
    case 'brew': offer(q.name + ': she takes one of your placed workers', [[2, null, 'pebble'], [3]], ['spSay', { t: 'you stop her' }], ['spBrew', {}], 1); break;
  }
};
H.spSnatch = d => { const r = X.rnd(8), g0 = find(Q.plots, d.k).die[r], n = Math.min(3, me().res[g0]); me().res[g0] -= n; say('rolls ' + (r + 1) + ': you lose ' + n + ' ' + X.rn(g0, n)); };
H.spCheat = () => { const r = X.rnd(8), G = gs(), l = r < 4 ? G.bev : G.sev, i = first(l.length, r % 4 < 2, x => l[x].o === -1); say('rolls ' + (r + 1)); if (i < 0) pts(S().lv); else if (r < 4) claimB(i); else claimS(i); };
const takeHand = n => { const h = me().hand; X.shuffle(h); const a = h.splice(0, n); toHand(a); if (a.length) say('takes ' + a.length + (a.length === 1 ? ' hand card' : ' hand cards') + ' from you'); };
H.spLend = d => takeHand(d.num);
H.spPockets = d => { pts(d.save); takeHand(d.num - d.save); };
H.spMirror = () => pts(2 * me().hand.length);
H.spBuild = d => { for (const c of deal(d.num)) toCity(c, true); };
H.spScuttle = () => { const p = me(); clear([0, 1, 2, 3, 4, 5, 6, 7]); const t = p.hand.filter(id => def(id).color === 'tan'); p.hand = p.hand.filter(id => !t.includes(id)); gs().discard.push(...t); say('clears the meadow' + (t.length ? ' and ' + t.length + ' tan hand cards' : '')); pts(S().lv); };
H.spKeep = d => {
  const l = me().city.filter(e => def(e.id).kind === d.kind && !d.keep.includes(e.id));
  if (!l.length || !canPay(1)) { X.now('spDown', d); return; }
  ask('spcard', 'Turned over: pay 1 card or good for each you keep', l.map(e => ({ label: 'Keep ' + cn(e.id), card: e.id, h: 'spKeepGo', d: { kind: d.kind, keep: d.keep.concat([e.id]), v: def(e.id).color === 'green' ? 0.9 - 0.45 : -0.2 } })).concat([{ label: 'Turn the rest over', h: 'spDown', d: Object.assign({ v: 0 }, d) }]));
};
H.spKeepGo = d => { X.now('spPay', { n: 1, why: 'To keep it' }); X.now('spKeep', { kind: d.kind, keep: d.keep }); };
H.spDown = d => { const p = me(), s = S(), was = HB.cityCount(gs(), 0), out = p.city.filter(e => def(e.id).kind === d.kind && !d.keep.includes(e.id)); p.city = p.city.filter(e => !out.includes(e)); s.down = out; s.downN = was - HB.cityCount(gs(), 0); say('turns ' + out.length + ' of your cards over'); };
const lair = (j, lent) => { me().dep[j] = { k: 'lair', perm: true, lent: !!lent }; if (lent) S().lent = 1; };
H.spHostage = () => { const p = me(); if (X.availW(p) > 0) { p.dep.push({ k: 'lair', perm: true, lent: false }); say('keeps one of your workers'); return; } pts(S().lv); depAsk('She keeps a placed worker: which?', false); };
H.spBrew = () => { if (!freeDep().length) { S().grab = 1; say('will take the next worker you place'); return; } depAsk('She takes a placed worker: which?', true); };
const depAsk = (t, lent) => ask('spspot', t, freeDep().map(j => { const l = me().dep[j], n = l.k === 'basic' ? D.basic[l.i].name : l.k === 'forest' ? D.forest[gs().forest[l.i]].name : l.k === 'dest' ? (l.c >= 0 ? cn(l.c) : 'a card') : l.k === 'haven' ? D.haven.name : 'an event'; return { label: 'The worker at ' + n, h: 'spDep', d: { j, lent, v: 0 } }; }));
H.spDep = d => { lair(d.j, d.lent); say('takes one of your workers'); };
H.spSeize = d => { if (X.availW(me()) > 0) ask('spfoil', 'Under New Rule: guard ' + cn(d.id) + ' with a free worker?', [{ label: 'Put a worker on it', h: 'spGuard', d: { v: def(d.id).pts - 1.5 } }, { label: 'Let her take it', h: 'spSteal', d: { id: d.id, force: true, v: 0 } }]); else steal(d.id, true); };
H.spGuard = () => { me().dep.push({ k: 'lair', perm: true, lent: false }); say('is kept off by your worker'); };

// ---------- what my own moves cost ----------
// price of building a card on top of its own: n cards or goods, cards = hand cards only
function fee(id, from, how, via) {
  const c = def(id), o = { n: 0, cards: 0 };
  if (plot('rumours') && c.color === 'tan' && from === 'hand') o.n++;
  if (plot('roots') && c.color === 'green') o.n += 2;
  if (plot('whisper')) { if (c.color === 'blue') o.n++; if (['hostler_hedgehog', 'pulley_lift', 'thornhold_cells', 'gavel_marten'].includes(how)) o.n++; }
  if (plot('watch') && how === 'occupy' && c.kind === 'critter') o.cards = 2;
  return o;
}
const wrap = (h, f) => { const old = H[h]; H[h] = d => on() ? f(d, old) : old(d); };
wrap('pay', (d, old) => {   // the famous spider: 1 berry more for the cards around her; a cut can cover it, a free card still costs the berry
  const e = gs().meadow.findIndex((c, i) => c < 0 && i !== S().slot);
  if (d.from !== 'meadow' || !mood('famous') || e < 0 || !near(e)) return old(d);
  X.use('spider:mood:famous');
  if (d.how === 'occupy' || d.how === 'free') { if (me().res.berry) { me().res.berry--; say('the famous one costs you 1 berry'); } return old(d); }
  return costUp(d.id, () => old(d));
});
wrap('afterPay', (d, old) => {
  if (d.spOK) return old(d);
  const f = fee(d.id, d.from, d.how, d.via), h = me().hand.length, e = d.from === 'meadow' ? gs().meadow.findIndex((c, i) => c < 0 && i !== S().slot) : -1;
  if (f.cards) X.now('spPay', { n: Math.min(f.cards, h), only: 'card', why: 'The plot' });
  if (f.n) X.now('spPay', { n: Math.min(f.n, h + goods()), why: 'The plot' });
  if (e >= 0 && near(e) && !['vain', 'grabby', 'famous'].includes(S().mood)) X.now('spMood', { id: d.id, slot: e });
  X.now('afterPay', Object.assign({}, d, { spOK: 1 }));
});
wrap('mtakeOne', (d, old) => { const i = gs().meadow.indexOf(d.card); if (near(i) && !['vain', 'grabby', 'famous'].includes(S().mood)) X.now('spMood', { id: d.card, slot: i }); old(d); });
wrap('mtake', (d, old) => { old(d); const q = gs().q; if (plot('whisper') && q && q.kind === 'meadow') { const l = q.opts.filter(o => o.card === undefined || def(o.card).color !== 'blue'); if (l.length) q.opts = l; } });
wrap('locFx', (d, old) => {
  const l = d.loc, k = kindOf(l), w = web(k, l.k === 'dest' ? l.c : l.i), s = S(); if (d.spOK || k === 'lair') return old(d);
  if (k === 'bev' || k === 'sev') { delete s.webs[k + ':' + l.i]; old(d); gs().agI = 0; }   // the event's own price first, then hers, then what the event does
  if (l.k === 'dest' && l.o === 'G' && plan('inns')) R().pts += s.lv - 1;   // her level in place of the 1 token
  if (w.n) X.now('spPay', { n: Math.min(w.n, goods() + (w.only ? 0 : me().hand.length)), only: w.only, why: 'The web' });
  if (w.soft) X.now('spTrip', {});
  if (w.pts) pts(w.pts, 'The web');
  if (l.k === 'dest' && plot('weary') && def(l.c).color === 'red') pts(s.lv, 'Weary Roads');
  if (k !== 'bev' && k !== 'sev') X.now('locFx', Object.assign({}, d, { spOK: 1 }));
});
H.spTrip = () => offer('Trip Lines: she takes 1 token', [[1]], ['noop', {}], ['spPts', { n: 1, why: 'Trip Lines' }], 0.5);
wrap('claimEv', (d, old) => { old(d); gs().agI = 0; });
wrap('trigRun', (d, old) => { if (d.spOK || !plot('whisper') || def(d.id).color !== 'blue') return old(d); if (canPay(1)) ask('spfoil', 'Whispers at Court: pay to use ' + cn(d.id) + '?', [{ label: 'Pay 1 card or good', h: 'spTrig', d: { id: d.id, seat: d.seat, v: 0.1 } }, { label: 'Do not use it', h: 'noop', d: { v: 0 } }]); });
H.spTrig = d => { X.now('spPay', { n: 1, why: 'The plot' }); X.now('trigRun', { seat: d.seat, id: d.id, spOK: 1 }); };
wrap('clockUse', (d, old) => { if (plot('whisper')) X.now('spPay', { n: Math.min(1, goods() + me().hand.length), why: 'The plot' }); old(d); });
wrap('shepherdPaid', (d, old) => { if (d.to === 'G') HB.BOX.spider.givenRes(X.rsum(d.rem)); else old(d); });
wrap('grimPlay', () => { }); wrap('grimPrep', () => { });
wrap('prepRecall', (d, old) => { const p = me(), s = S(); p.dep = p.dep.filter(l => l.k !== 'lair' || l.lent); s.at = s.at.filter(l => !l.mine); old(d); });
wrap('place', (d, old) => {
  if (key(d.id) !== 'mudpie_jester') return old(d);
  const G = gs(), t = X.foolTargets(d.seat).concat(foolOK() ? ['G'] : []); if (t.length > 1 || t[0] !== 'G') { X.pickRecip(d.seat, t, 'Choose whose city to plant the jester in', 'foolDo', { seat: d.seat, id: d.id }); return; }
  H.foolDo({ seat: d.seat, id: d.id, to: 'G' });
});
wrap('foolDo', (d, old) => {
  if (d.to !== 'G') return old(d);
  const G = gs(); G.limbo.splice(G.limbo.indexOf(d.id), 1); R().city.push(d.id); X.use('fx:fool'); X.lg(G.players[d.seat].name + ' plants ' + cn(d.id) + ' in her city.'); X.now('afterPlay', { seat: d.seat, id: d.id, own: false, noGrim: true });
});

let OPT = null;
HB.BOX.spider = {
  foolOK: s => foolOK() || (gs().np > 1 && X.foolTargets(s).length > 0), web, near, adj, takes: () => !S().done && !full(),
  setup() {
    const G = gs(), o = OPT || {}, s = G.x.spider, lv = Math.max(0, Math.min(4, o.lv == null ? 1 : +o.lv)), has = (l, k) => l.some(x => x.key === k) ? k : null;
    Object.assign(s, { lv, mood: has(Q.moods, o.mood), plan: has(Q.plans, o.plan), plots: !!o.plots, season: 0, slot: -1, wk: 2, at: [], hand: [], deck: [], played: [], card: -1, way: 0, lair: [], sevd: false, jr: [], done: false, did: [], last: [], run: false, plot: [], webs: {}, down: [], downN: 0, held: [], grab: 0, lent: 0, frog: false, keep: [], kept: [], stall: [], maps: [], finds: [], gone: [], guests: [], now: false, tg: -1 }); const two = G.np > 1; if (two) { s.plan = null; s.plots = false; }   // plans and plots are printed for one person only
    if (G.x.river) { const mine = [].concat(...G.x.river.pl.map(w => w.keep)); s.keep = X.shuffle(HB.RIVER.keeps.map((k, i) => i).filter(i => (two || !HB.RIVER.keeps[i].nosolo) && !mine.includes(i))).slice(0, 2); }
    if (s.plan === 'swarm' && !lv) s.plan = null; if (s.plan) s.plots = false;   // plans and plots never together
    if (s.plan === 'whim' && !s.mood) s.mood = Q.moods[X.rnd(8)].key;
    if (s.plan === 'swarm') s.webs.haven = 1;
    Object.assign(G.grim, { bi: -1, fi: -1, ji: -1, mb: [] });
    const gone = D.specialEvents.findIndex(e => e.key === 'sev_grand_hollow_games'), at = G.sev.find(e => e.k === gone);
    if (at) { const l = D.specialEvents.map((e, i) => i).filter(i => i !== gone && X.inBox(D.specialEvents[i]) && !G.sev.some(e => e.k === i)); at.k = l[X.rnd(l.length)]; }
    if (G.x.jubilee) {   // the stalls lie in a chance order, all to trade; 1 event of the jubilee at each end of the special ones; the five colours in the middle
      s.stall = X.shuffle([0, 1, 2, 3]); G.x.jubilee.side = [1, 1, 1, 1]; const F = f => X.shuffle(D.specialEvents.map((e, i) => i).filter(i => i !== gone && f(D.specialEvents[i]))), J = F(e => e.x === 'jubilee'), B = F(e => G.x.railway ? e.x === 'railway' : !e.x), V = G.x.river ? F(e => e.x === 'river') : B;
      [J[0], V.pop(), B.pop(), J[1]].forEach((k, i) => { G.sev[i].k = k; }); const f = G.bev.findIndex(e => D.basicEvents[e.k].x === 'jubilee'); if (f >= 0) G.bev.splice(2, 0, G.bev.splice(f, 1)[0]);
    }
    else if (G.x.railway) X.shuffle(D.specialEvents.map((e, i) => i).filter(i => D.specialEvents[i].x === 'railway')).slice(0, 4).forEach((k, i) => { G.sev[i].k = k; });   // events of the station box only
    s.hand = deal(two ? 2 : 1);
    const win = Q.acts.map((a, i) => i).filter(i => act(i).s === 0), top = X.shuffle(win.filter(i => act(i).w)).slice(0, 2);
    s.deck = X.shuffle(win.filter(i => !top.includes(i))).concat([top[0]]);   // the last one is on top; the other one leaves the game
    const pd = X.shuffle(Q.plots.map(p => p.key)); s.pd = s.plan === 'double' ? { once: pd.filter(k => find(Q.plots, k).once), sea: pd.filter(k => !find(Q.plots, k).once) } : { once: [], sea: pd };
    G.log = []; G.logN = 0; X.lg((two ? 'A game for two against ' : 'A solo game against ') + Q.name + ' (' + Q.levels[lv].name + ') begins. She goes first.');
    X.later('spStart', {});
  },
  given(id) { toHand([id]); pts(1, 'Your gift'); },
  givenRes(n) { if (n > 0) { toHand(deal(n)); say('draws ' + n + ' for your goods'); eagle(); } },
  robbed(id) { R().city.push(id); for (let i = 0; i < 2; i++) dropOne(1); },   // my Schemer the Rowdy: he stays with her and she drops 2 cards
  fit(where, c) { let k = 0; while (c >= 0 && on() && k++ < 60 && def(c).color === (where === 'hand' ? plot('whisper') && 'blue' : plot('rumours') && 'tan')) { gs().discard.push(c); c = X.deckTake(); } return c; },
  shut(i) { if (!on() || !near(i)) return false; const p = me(), c = gs().meadow[i]; return S().mood === 'vain' || (S().mood === 'greedy' && p.pts < 1) || (S().mood === 'contrary' && c >= 0 && !p.hand.some(id => def(id).color === def(c).color)); },
  evPay(k, i) { return !on() || canPay(web(k === 'b' ? 'bev' : 'sev', i).n); },
  may(id) { const s = on(); if (!s) return true; if (def(id).unique && s.down.some(e => key(e.id) === key(id))) return false; return canPay(fee(id, null, null).n + (me().hand.includes(id) ? 1 : 0)) || !fee(id, null, null).n; },
  canPay(seat, id, from, how) { return !on() || !famous(id, from) || (how === 'lantern_rest' ? costUp(id, () => X.afford(me().res, def(id).cost, 3)) : me().res.berry > 0); },
  how(a) {
    if (!on() || a.busy) return; const p = me();
    if (famous(a.id, a.from) && !this.up) {
      this.up = true; try { const l = costUp(a.id, () => X.howOptions(a.seat, a.id, a.from)); a.out.length = 0; a.out.push(...l.filter(o => o.how !== 'occupy' || p.res.berry > 0)); } finally { this.up = false; } return;
    }
    const c = X.rsum(def(a.id).cost), h = p.hand.length - (a.from === 'hand' ? 1 : 0);
    const l = a.out.filter(o => { const f = fee(a.id, a.from, o.how, o.via), left = goods() - (o.how === 'occupy' ? 0 : ['pay', 'gavel_marten'].includes(o.how) ? c : Math.max(0, c - 3)); return h >= f.cards && left + h - f.cards >= f.n; });
    a.out.length = 0; a.out.push(...l);
  },
  locs(a) {
    if (!on()) return;
    for (const id of R().city) if (isOpen(id) && !OPEN.includes(key(id)) && key(id) !== 'river_crossing' && X.destOK(0, 'G', { id })) a.out.push({ k: 'dest', o: 'G', c: id, label: cn(id) + ' in her city - ' + def(id).text });
    const l = a.out.filter(o => { const w = web(o.k, o.k === 'dest' ? o.c : o.i); return !w.shut && canPay(w.n, w.only); }); a.out.length = 0; a.out.push(...l); },
  placed(d) { const s = S(); if (s.grab && !d.loc.perm) { const j = me().dep.map(l => l.k + l.i + l.c + l.e).lastIndexOf(d.loc.k + d.loc.i + d.loc.c + d.loc.e); if (j >= 0 && !me().dep[j].perm) { s.grab = 0; lair(j, true); say('takes the worker you just placed'); } } },
  played(d) {
    const c = def(d.id), s = S();
    if ((c.color === 'blue' && plot('paper')) || (c.color === 'red' && plot('weary')) || (c.color === 'purple' && plot('lean')) || (c.color === 'green' && plot('idle'))) pts(s.lv, 'The plot');
    if (c.color === 'purple' && plan('glory')) { X.use('spider:plan:glory'); pts(c.pts, 'Borrowed Glory'); }
    if (c.color === 'green' && plan('silk')) { X.use('spider:plan:silk'); offer('Silk Cocoon: a web closes ' + cn(d.id), [[1]], ['noop', {}], ['spSilk', { id: d.id }], 0.35 * (4 - me().season)); }
  },
  left(d) { for (const l of S().at) if (l.k === 'dest' && l.c === d.id) l.c = -1; },
  cards(add) { const s = S(); if (!s.webs) return; if (s.rowdy != null) add(s.rowdy, 'spider'); [s.hand, s.lair, s.held, s.gone || []].forEach(l => l.forEach(id => add(id, 'spider'))); s.down.forEach(e => { add(e.id, 'spider'); e.pris.forEach(id => add(id, 'spider')); }); },
  strip(v) { const s = v.x.spider; if (s.keep) s.keep = s.keep.map(() => -1); s.hand = s.hand.map(() => -1); s.deck = s.deck.slice().sort((a, b) => a - b); },
  hidden(W, seat, fill) { const s = W.x.spider; s.hand = fill(s.hand); X.withG(W, () => { X.shuffle(s.deck); X.shuffle(s.pd.once); X.shuffle(s.pd.sea); }); },
  total() {
    const G = gs(), s = S(), q = Q.levels[s.lv], w = G.x.river; let more = 0, base = 0, bonus = 0, basic = 0, sp = 0;
    for (const id of R().city) { const c = def(id); base += c.pts; if (c.pts === 0) bonus += q.zero; if (c.color === 'purple' || c.leg || c.box === 'railway') bonus += q.purple; if (c.key === 'sm_ruler') bonus += Math.max(...G.players.map((_, o) => G.bev.concat(G.sev).filter(e => e.o === o).length)); }
    for (const e of G.bev) if (e.o === 'G') basic += D.basicEvents[e.k].pts;
    for (const e of G.sev) if (e.o === 'G') sp += q.special;
    const jr = (s.jr || []).reduce((a, b) => a + b, 0);
    if (w && s.kept) { HB.RIVER.works.forEach((x, i) => { if (w.gw[i] === 'G') more += x.pts; }); more += 2 * w.rp + q.keep * s.kept.length; }
    for (const k of s.maps || []) more += HB.TRAIL.maps[k].pts; for (const k of s.finds || []) more += FD(k).pts || 0;
    if (G.x.jubilee && G.x.jubilee.pl) more += HB.BOX.jubilee.ribbon('G');
    if (s.guests) more += s.guests.map(k => HB.RAILWAY.guests[k].pts).sort((a, b) => b - a).slice(0, s.lv).reduce((a, b) => a + b, 0);   // as many guests as her level
    return { more, total: base + bonus + basic + sp + jr + more + R().pts, cards: R().city.length, cardPts: base + bonus, basic, special: sp, journey: jr, tokens: R().pts };
  },
  check(err) { const s = S(); if (s.wk < 0) err.push('spider workers'); if (s.slot >= 0 && gs().meadow[s.slot] >= 0) err.push('a card under the spider'); if (new Set(s.at.filter(l => l.i != null).map(l => l.k + l.e + l.i)).size !== s.at.filter(l => l.i != null).length) err.push('two spiders on one place'); },
  mark(k, i) { if (!on() || k === 'journey') return ''; const w = web(k, i); return !w.on ? '' : w.shut ? 'Closed' : [w.n ? 'Pay ' + w.n : '', w.soft ? 'Pay or she +1' : '', w.pts ? (w.n || w.soft ? 'she +' : 'She +') + w.pts : ''].filter(Boolean).join(', ') || 'Web'; },
  view() {
    const G = gs(), s = S(), a = s.card >= 0 ? act(s.card) : null, row = (l, k, tag) => { const c = find(l, k); return { name: c.name, text: c.text, tag }; }, nm = id => cn(id) + ' ' + def(id).pts, kept = s.lair.length;
    return { tab: 'Spider', title: Q.name + ': what she does', count: s.done ? 'end' : s.wk, head: s.done ? [G.np > 1 ? 'Her year is over. You play on without her.' : 'Her year is over. You play on alone.'] : [HB.SEASONS[s.season], s.wk + (s.wk === 1 ? ' worker left' : ' workers left'), s.hand.length + (s.hand.length === 1 ? ' hand card' : ' hand cards'), s.slot < 0 ? 'At home' : s.slot > 7 ? 'At the station' : 'On meadow space ' + (s.slot + 1)].concat(G.x.river && s.season ? [s.frog ? 'Frog at home' : 'Frog on the river'] : []),
      note: { h: 'Her last turn' + (a ? ['', ', second choice', ', nothing else worked', ', Prepare'][s.way] : ''), t: s.last.length ? s.last.join('. ') + '.' : 'She has not moved yet.' },
      groups: [{ h: '', rows: a ? [{ name: 'Her card: ties go ' + (a.cw ? 'clockwise' : 'counter-clockwise'), text: Q.words(a) }] : [] }, { h: 'In force', rows: [].concat(s.mood ? [row(Q.moods, s.mood, s.slot < 0 ? 'Mood. Works while she sits in the meadow' : 'Mood. Works now')] : [], s.plan ? [row(Q.plans, s.plan, 'Long plan, the whole game')] : [], s.plot.map(k => row(Q.plots, k, find(Q.plots, k).once ? 'Plot, it hit once' : 'Plot, until she prepares'))) },
        { h: 'Yours, but out of use until she prepares', rows: [s.down.length ? { name: 'Turned over', text: s.down.map(e => cn(e.id)).join(', ') } : null, s.held.length ? { name: 'Stuck in your hand', text: s.held.map(cn).join(', ') } : null].filter(Boolean) },
        { h: 'Her points: ' + HB.BOX.spider.total().total, rows: [{ name: 'City: ' + R().city.length + ' of 15', text: R().city.map(nm).join(', ') || 'Empty so far.' }, { name: R().pts + (R().pts === 1 ? ' token' : ' tokens'), text: 'Level ' + Q.levels[s.lv].name + ': she takes ' + s.lv + ' where a card says "her level".' }].concat(kept ? [{ name: kept + (kept === 1 ? ' kept card' : ' kept cards'), text: 'They join her city when her year ends.' }] : [], G.x.river && s.kept ? [{ name: G.x.river.rp + (G.x.river.rp === 1 ? ' pearl' : ' pearls'), text: HB.RIVER.works.filter((x, i) => G.x.river.gw[i] === 'G').map(x => x.name + ' ' + x.pts).concat(s.kept.map(k => HB.RIVER.keeps[k].name + ' ' + Q.levels[s.lv].keep)).join(', ') || 'No great work, no keepsake yet.' }] : [], G.x.railway && s.guests ? [{ name: s.guests.length + (s.guests.length === 1 ? ' guest' : ' guests'), text: (s.guests.map(k => HB.RAILWAY.guests[k].name + ' ' + HB.RAILWAY.guests[k].pts).join(', ') || 'None yet') + '. ' + (s.lv ? 'Her best ' + s.lv + (s.lv === 1 ? ' counts.' : ' count.') : 'They count nothing on this level.') }] : [], s.maps && (s.maps.length || s.finds.length) ? [{ name: 'From the trail', text: s.maps.map(k => HB.TRAIL.maps[k].name + ' ' + HB.TRAIL.maps[k].pts).concat(s.finds.map(k => FD(k).name + (FD(k).pts ? ' ' + FD(k).pts : ''))).join(', ') }] : []) }] };
  }
};
H.spStart = () => { const j = box('jubilee'), w = j ? j.pl.findIndex(p => HB.JUBILEE.powers[p.power].key === 'wings') : -1; if (w >= 0) { gs().cur = w; X.lg('Wide Wings: ' + (gs().np < 2 ? 'you go' : gs().players[w].name + (gs().players[w].name === 'You' ? ' go' : ' goes')) + ' first.'); return; } X.now('spTurn', {}); X.now('spAfter', { seat: 0 }); };
H.spSilk = d => { const e = X.ent(me(), d.id); if (e) { e.web = true; say('closes ' + cn(d.id) + ' with a web'); } };

const base = HB.newGame;
HB.newGame = o => { if (!o || !o.spider) return base(o); const two = (o.players || []).length > 1; OPT = two ? { lv: o.spider.lv, mood: o.spider.mood } : o.spider; try { return base(Object.assign({}, o, { solo: { difficulty: 1, two }, boxes: Object.assign(Q.with(OPT, o.boxes), { spider: true }) })); } finally { OPT = null; } };
// moods, plans and plots are for the base box alone; without them these boxes may join
Q.boxes = ['river', 'railway', 'trail', 'jubilee', 'cubs', 'news', 'schemers', 'renown', 'renownx', 'allots', 'founder', 'morepow', 'trailx'];
Q.with = (s, b) => Object.fromEntries(s.mood || s.plan || s.plots ? [] : Q.boxes.filter(k => b && b[k]).map(k => [k, true]));
// her name wherever the solo rival is named
const bear = D.soloName; Object.defineProperty(D, 'soloName', { configurable: true, enumerable: true, get() { const G = gs() || (HB.onTable && HB.onTable()); return G && G.x && G.x.spider ? Q.name : bear; } });
if (HB.BOXQ) Object.assign(HB.BOXQ, {
  sppay: (W, s, o) => o.res ? -({ twig: 0.24, resin: 0.4, pebble: 0.52, berry: 0.34 })[o.res] : o.card != null ? -0.3 - 0.2 * Math.max(0, HB.cardOf(o.card).pts) : -1,
  spfoil: (W, s, o) => o.d && o.d.v || 0, spcard: (W, s, o) => o.d && o.d.v || 0, spspot: (W, s, o) => o.d && o.d.v || 0,
  spless: (W, s, o) => { const h = o.h === 'spLessGo' ? o.d.h : o.h, worth = { spPtsLeft: 0.9, spMirror: 1.8, spStrings: 1.6, spStores: 1.6, spBuild: 1.6, spLend: 0.4 }[h] || 0.5; return o.h !== 'spLessGo' ? 0 : worth - (o.res ? 0.45 : 0.7); }
});
})(typeof globalThis !== 'undefined' ? globalThis : this);

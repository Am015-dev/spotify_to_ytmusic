// Add-on box "The Acorn Line" (our own design): rules. State: G.x.rails = { ring:[station x6], at, posts:[seat|'G'|-1 x6], pile:[parcel], open:[parcel], out:number, pl:[{ n, has:[parcel], done }] }.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), L = HB.RAILS, X = HB._, H = X.H, { gs, P, has } = HB.BOXKIT, S = () => gs().x.rails, me = s => S().pl[s];
const left = s => Math.max(0, L.drives + (has(s, 'signal_box') ? 1 : 0) - me(s).n), dist = i => (i - S().at + L.stops) % L.stops, stn = i => L.stations[S().ring[i]];
const posts = s => S().posts.filter(o => o === s).length, fare = i => dist(i) - 1, goods = n => n + (n === 1 ? ' good' : ' goods');
const fill = () => { const r = S(); while (r.open.length < L.open && r.pile.length) r.open.push(r.pile.pop()); };
// the train stops: every parcel for this station is handed over; only the driver gets the thank-you as well
function stop(i, driver) {
  const r = S(); r.at = i;
  r.pl.forEach((w, s) => { for (const k of w.has.filter(k => L.parcels[k].to === i)) { const q = L.parcels[k]; w.has.splice(w.has.indexOf(k), 1); w.done++; r.out++; P(s).pts += q.pts; X.use('rails:parcel:' + q.key); X.lg(P(s).name + ' delivers ' + q.name + ' (' + q.pts + ').'); if (s === driver && q.get) X.now('boxGet', { seat: s, get: q.get }); } });
  const o = r.posts[i]; if (o !== -1 && o !== 'G' && o !== driver && !P(o).passed) { X.gain(o, { berry: 1 }); X.use('rails:lamp'); X.lg(P(o).name + ' gets 1 berry for the lamp post.'); }
}

HB.BOX.rails = {
  did: 'drives the train',
  setup() {
    const idx = a => X.shuffle(a.map((_, i) => i)); Object.assign(S(), { ring: idx(L.stations).slice(0, L.stops), at: 0, posts: Array(L.stops).fill(-1), pile: idx(L.parcels), open: [], out: 0, pl: gs().players.map(() => ({ n: 0, has: [], done: 0 })) }); fill();
  },
  moves(s, out) {
    if (left(s) <= 0) return; const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'), add = [];
    for (let i = 0; i < L.stops; i++) { const d = dist(i); if (d >= 1 && d <= L.reach && X.rsum(P(s).res) >= fare(i)) add.push({ type: 'drive', box: 'rails', i, label: 'Drive the train to ' + stn(i).name + ' (' + (fare(i) ? 'pay ' + goods(fare(i)) : 'free') + ') - ' + stn(i).text }); }
    out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) { me(s).n++; X.now('payAny', { seat: s, left: fare(m.i), then: { h: 'tStop', d: { seat: s, i: m.i } } }); },
  prepare(s) { me(s).n = 0; },
  score(s, o) { o.pts += L.postPts * posts(s); for (const e of P(s).city) if (X.key(e.id) === 'platform_stork') { const b = Math.min(5, me(s).done); if (b) { o.bonus += b; o.det.push({ card: e.id, bonus: b }); } } },
  // the solo rival drives 1 station at each of his Prepares, keeps the dearest open parcel and is paid for it at once
  grimPrep() { const r = S(); stop((r.at + 1) % L.stops, 'G'); if (!r.open.length) return; const k = r.open.slice().sort((a, b) => L.parcels[b].pts - L.parcels[a].pts)[0]; r.open.splice(r.open.indexOf(k), 1); r.out++; gs().grim.pts += L.parcels[k].pts; X.lg(X.pn('G') + ' delivers ' + L.parcels[k].name + ' (' + L.parcels[k].pts + ').'); fill(); },
  check(err) { const r = S(); if (r.pile.length + r.open.length + r.out + r.pl.reduce((n, w) => n + w.has.length, 0) !== L.parcels.length) err.push('parcels lost'); r.pl.forEach((w, i) => { if (w.has.length > L.carry) err.push('too many parcels seat ' + i); if (posts(i) > L.posts) err.push('too many lamp posts seat ' + i); }); },
  // the pile is face down: a computer player may not know its order
  strip(v, seat, rng) { v.x.rails.pile.sort((a, b) => a - b); },
  value(V, s) { return X.withG(V, () => { const more = 3 - P(s).season; let v = 0; for (const k of me(s).has) { const d = dist(L.parcels[k].to) || L.stops, q = L.parcels[k]; v += (q.pts + (q.get ? 0.5 : 0)) * (more || left(s) ? d <= 3 ? 0.65 : 0.5 : 0.1); } return v + 0.35 * more * posts(s) + 0.3 * Math.min(2, left(s)); }); },
  view(s) {
    const r = S(), w = me(s), par = k => ({ name: L.parcels[k].name, text: 'For ' + stn(L.parcels[k].to).name + ': ' + L.parcels[k].text });
    return { tab: 'Train', title: 'Train: drive it to a station', count: left(s), head: [left(s) + (left(s) === 1 ? ' drive left' : ' drives left') + ' this season', 'Lamp posts ' + posts(s) + ' of ' + L.posts],
      groups: [{ h: w.has.length ? 'Your parcels' : 'You carry no parcel yet', rows: w.has.map(par) },
        { h: 'The ring, in driving order', cols: 2, rows: Array.from({ length: L.stops }, (_, d) => { const i = (r.at + d) % L.stops, q = stn(i), o = r.posts[i], mine = w.has.filter(k => L.parcels[k].to === i).length; return { tg: 'drive:' + i, pic: 'station_' + q.key, name: q.name, text: q.text, on: d === 0, tag: (d === 0 ? 'The train is here' : d > L.reach ? 'Too far' : d === 1 ? 'Next: free' : 'Pay ' + goods(d - 1)) + (mine ? ', your parcel!' : ''), own: o === -1 ? null : o, mark: o === -1 ? '' : 'Lamp post', why: left(s) <= 0 ? 'No drive left this season.' : d === 0 ? 'The train stands here already.' : d > L.reach ? 'The train goes at most 3 stations.' : 'You need ' + goods(d - 1) + ' to drive here.' }; }) },
        { h: 'Parcels waiting: take 1 when you drive', rows: r.open.map(par) },
        { h: 'Carried by the others', rows: r.pl.flatMap((x, i) => i === s ? [] : x.has.map(k => ({ name: P(i).name + ': ' + L.parcels[k].name, text: 'For ' + stn(L.parcels[k].to).name }))) }] };
  },
};
H.tStop = d => {
  const s = d.seat, r = S(), q = stn(d.i); X.lg(P(s).name + ' drives the train to ' + q.name + '.'); X.use('rails:station:' + q.key);
  X.now('boxGet', { seat: s, get: q.get }); stop(d.i, s); X.now('tPost', d); X.now('tTake', d);
};
H.tPost = d => { const r = S(), p = P(d.seat); if (r.posts[d.i] !== -1 || posts(d.seat) >= L.posts || X.rsum(p.res) < 2) return; X.ask(d.seat, 'lamppost', 'Put your lamp post here for any 2 goods?', [{ label: 'Lamp post at ' + stn(d.i).name + ': ' + L.postPts + ' points, and 1 berry when a rival stops here', h: 'tPostGo', d }, { label: 'No lamp post', h: 'noop' }]); };
H.tPostGo = d => X.now('payAny', { seat: d.seat, left: 2, then: { h: 'tPostSet', d } });
H.tPostSet = d => { S().posts[d.i] = d.seat; X.use('rails:post'); X.lg(P(d.seat).name + ' puts a lamp post at ' + stn(d.i).name + '.'); };
H.tTake = d => { const r = S(); if (!r.open.length || me(d.seat).has.length >= L.carry) return; X.ask(d.seat, 'parcel', 'Take 1 parcel along', r.open.map(k => ({ label: L.parcels[k].name + ' for ' + stn(L.parcels[k].to).name + ': ' + L.parcels[k].text, h: 'tTakeGo', d: { seat: d.seat, k } })).concat([{ label: 'Take none', h: 'noop' }])); };
H.tTakeGo = d => { const r = S(); r.open.splice(r.open.indexOf(d.k), 1); me(d.seat).has.push(d.k); fill(); };
X.PROD.acorn_depot = s => X.gain(s, { twig: 1, berry: me(s).has.length ? 1 : 0 }); X.SIMPLE.acorn_depot = 1;
X.PROD.whistle_wren = s => { X.draw(s, 1); if (me(s).has.length) P(s).pts++; };
X.ONPLAY.stoker_shrew = s => X.ask(s, 'drive', 'The shrew stokes the fire. Pick a station', [1, 2, 3].map(k => { const i = (S().at + k) % L.stops; return { label: stn(i).name + ': ' + stn(i).text, h: 'tStop', d: { seat: s, i } }; }));
Object.assign(HB.BOXV, { signal_box: (rem, fut) => 0.45 * fut, stoker_shrew: () => 0.8, acorn_depot: rem => 0.65 * rem, whistle_wren: rem => 0.8 * rem, platform_stork: () => 2.2 });
Object.assign(HB.BOXQ, { parcel: (W, s, o) => o.h === 'noop' ? 0.2 : X.withG(W, () => { const q = L.parcels[o.d.k], d = dist(q.to) || L.stops; return q.pts + (q.get ? 0.6 : 0) - 0.25 * d - (P(s).season === 3 && left(s) === 0 ? 9 : 0); }), lamppost: (W, s, o) => o.h === 'noop' ? 0 : 0.6 * (3 - W.players[s].season) + 0.4, drive: (W, s, o) => X.withG(W, () => { const g0 = stn(o.d.i).get; return me(s).has.filter(k => L.parcels[k].to === o.d.i).reduce((n, k) => n + L.parcels[k].pts, 0) + X.rsum(g0) * 0.4 + (g0.pts || 0) + (g0.cards || 0) * 0.4 + 0.5 * ((g0.any || 0) + (g0.meadow || 0)); }) });
})(typeof globalThis !== 'undefined' ? globalThis : this);

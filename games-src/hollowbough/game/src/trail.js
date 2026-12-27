// Rules of "The Mountain Trail". State: G.x.trail = { wx:[4], seen:[4 flags], deck:[[find index] x3], row:[], hold:[card], pl:[{ got:[{ k, tuck:[], on:[] }], berry, over, maps:[tile], done }], maps:[[tile] x3] }
// k = index in HB.TRAIL.finds; tuck = cards under a card, on = cards lying face up on it. Workers on a find: dep { k:'tfind', o, f:key }; a great beast: dep.big.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'), R = HB.TRAIL, X = HB._, H = X.H, RES = HB.RES, lim = s => X.lim(s), { gs, P, has } = HB.BOXKIT;
const G = () => gs(), S = () => G().x && G().x.trail, me = s => S().pl[s], F = R.finds, FI = k => F.findIndex(c => c.key === k);
const mine = (s, key) => me(s).got.find(e => F[e.k].key === key);
const wx = s => { const season = P(s).season; return HB.TRAILX && HB.TRAILX.ignores && HB.TRAILX.ignores(s, season) ? '' : R.weather[season][S().wx[season]].key; };
const one = (s, k) => X.rn(k, 1);
const pn = s => P(s).name;
const kindOf = id => HB.cardOf(id).kind, colorOf = id => HB.cardOf(id).color;
// forced discards happen when the turn is over: just before endTurn
const atEnd = (h, d) => { const i = G().ag.findIndex(a => a.h === 'endTurn'); G().ag.splice(i < 0 ? G().ag.length : i, 0, { h, d }); };

// ---------- what a card costs under this weather ----------
function surcharge(s, id, from) {
  const w = wx(s), o = { any: 0, berry: 0 };
  if (w === 'murk' && from === 'hand') o.any++;
  if (w === 'thunder' && kindOf(id) === 'construction') o.any++;
  if (w === 'scorch' && kindOf(id) === 'critter') o.berry++;
  if (w === 'swollen' && (from === 'meadow' || from === 'storm')) o.any++;
  return o;
}
function fits(res, id, how, s) {
  const c = HB.cardOf(id).cost, less = n => Object.assign({}, c, { berry: Math.max(0, (c.berry || 0) - n) });
  if (how === 'hostler_hedgehog') return X.afford(res, less(3), 0);
  if (how === 'guide') return X.afford(res, less(2), 0);
  if (how === 'gavel_marten') return X.judgeSwaps(res, c).length > 0;
  if (HB.CUT[how]) return X.afford(res, c, HB.CUT[how](s));
  return X.afford(res, c, how === 'pulley_lift' || how === 'thornhold_cells' || how === 'lantern_rest' || how === 'cut3' ? 3 : how === 'bazaar' || how === 'digger' ? 1 : 0);
}
function canPay(s, id, from, how) {
  if (wx(s) === 'whirl' && (from === 'meadow' || from === 'storm')) return false;
  if (how === 'occupy' || how === 'free' || how === 'gold' || how === 'legend') return true;
  const e = surcharge(s, id, from), res = Object.assign({}, P(s).res);
  res.berry -= e.berry; if (res.berry < 0) return false;
  return e.any ? RES.some(r => res[r] > 0 && fits(Object.assign({}, res, { [r]: res[r] - 1 }), id, how, s)) : fits(res, id, how, s);
}

// ---------- great beasts and places on find cards ----------
const beasts = s => me(s).got.filter(e => F[e.k].kind === 'beast').map(e => F[e.k].key);
const idle = (s, b) => !P(s).dep.some(d => d.big === b);
function takenBy(o, key) { const out = [], sp = G().x.spider; if (sp) sp.at.forEach(d => { if (d.k === 'tfind' && d.o === o && d.f === key) out.push('G'); }); G().players.forEach((p, s) => p.dep.forEach(d => { if (d.k === 'tfind' && d.o === o && d.f === key) out.push(s); })); return out; }
const movable = s => P(s).dep.filter(d => !d.perm && (d.k === 'basic' || d.k === 'forest' || d.k === 'haven' || d.k === 'dest') && !(d.k === 'forest' && wx(s) === 'glaze'));
// why s cannot put a worker on o's card, '' = can
function closed(s, o, c) {
  const at = takenBy(o, c.key);
  if (c.kind === 'open') { if (at.includes(s)) return 'You already have a worker there.'; }
  else if (c.kind === 'mine' || c.key === 'grey_hideaway') { if (o !== s) return 'Only its owner may go there.'; if (at.length) return 'There is a worker there already.'; }
  else return 'No worker goes there.';
  const p = P(s);
  if (c.key === 'grey_hideaway') return movable(s).length ? '' : 'You have no placed worker to move.';
  if (X.availW(p) <= 0) return 'No free worker.';
  if (c.key === 'cloud_summit' && new Set(p.hand.map(colorOf)).size < 5) return 'You need a card of each of the 5 colours.';
  if (c.key === 'chart_peddler' && (p.hand.length >= lim(s) || !(X.meadowCards().length || G().discard.length))) return 'Nothing to take.';
  if (c.key === 'deep_diggings' && p.hand.length >= lim(s)) return 'Your hand is full.';
  return '';
}
function spots(s) { const out = []; S().pl.forEach((w, o) => w.got.forEach(e => { const c = F[e.k]; if ((c.kind === 'open' || c.kind === 'mine' || c.key === 'grey_hideaway') && !closed(s, o, c)) out.push({ o, c }); })); if (G().x.spider) hers().forEach(c => { if (!closed(s, 'G', c)) out.push({ o: 'G', c }); }); return out; }
const hers = () => G().x.spider ? (G().x.spider.finds || []).map(k => F[k]).filter(c => c.kind === 'open') : [];
// every place a beast may join, taken or not (events that are claimed stay claimed)
function allLocs(s) {
  const gm = G(), deps = gm.players.map(p => p.dep), gr = gm.grim, was = gr && [gr.bi, gr.fi, gr.ji];
  const sp = gm.x.spider, at = sp && sp.at; if (sp) sp.at = [];
  gm.players.forEach(p => { p.dep = []; }); if (gr) gr.bi = gr.fi = gr.ji = -1;
  let l; try { l = X.locOpts(s); } finally { gm.players.forEach((p, i) => { p.dep = deps[i]; }); if (gr) [gr.bi, gr.fi, gr.ji] = was; if (sp) sp.at = at; }
  return l;
}
function beastLocs(s, b) {
  const own = b === 'goat_king' ? P(s).city.filter(e => colorOf(e.id) === 'purple').map(e => ({ label: 'Onto ' + HB.cardName(e.id) + ' (' + HB.cardOf(e.id).pts + ' goods)', card: e.id, d: { seat: s, b, card: e.id } }))
    : b === 'great_eagle' ? [{ label: 'Onto the deck: draw 3 cards', d: { seat: s, b, deck: 1 } }]
    : b === 'furrow_boar' ? HB.TRAILX.boar(s) : b === 'proud_peacock' ? HB.TRAILX.peacock(s) : b === 'red_vulture' && G().discard.length ? [{ label: 'Onto the discard pile: draw 3 cards from it', d: { seat: s, b, disc: 1 } }] : [];   // and every great beast may go where any worker goes
  const l = b === 'shadow_lynx' ? allLocs(s) : X.locOpts(s);
  return own.concat(l.filter(x => !(x.k === 'forest' && wx(s) === 'glaze')).map(x => { const loc = Object.assign({}, x); delete loc.label; return { label: x.label, d: { seat: s, b, loc } }; }));
}

// ---------- the closing journey ----------
const stage = k => F[FI(k)];
const journey = s => (mine(s, 'gorge_gate') ? [stage('gorge_gate')] : []).concat((me(s).maps || []).map(i => R.maps[i]), mine(s, 'far_water') ? [stage('far_water')] : []);
const canGo = (s, c) => { const p = P(s), fix = RES.reduce((n, r) => n + (c[r] || 0), 0); return RES.every(r => p.res[r] >= (c[r] || 0)) && X.rsum(p.res) - fix >= (c.any || 0) && p.hand.length >= (c.cards || 0) && p.pts >= (c.tokens || 0); };
H.mtJourney = d => {
  const s = d.seat, t = journey(s)[me(s).done]; if (!t || !canGo(s, t.cost)) return;
  X.ask(s, 'tgo', 'Your journey: travel to ' + t.name + '?', [{ label: 'Pay ' + R.costText(t.cost) + ': ' + t.pts + ' points', h: 'mtGo', d: { seat: s } }, { label: 'Stop here', h: 'noop' }]);
};
H.mtGo = d => {
  const s = d.seat, p = P(s), c = journey(s)[me(s).done].cost;
  for (const r of RES) p.res[r] -= c[r] || 0; p.pts -= c.tokens || 0;
  X.now('mtPay', { seat: s, any: c.any || 0, cards: c.cards || 0 });
};
H.mtPay = d => {
  const s = d.seat, p = P(s);
  if (d.any > 0) return X.ask(s, 'tany', 'The journey: pay ' + d.any + ' more', RES.filter(r => p.res[r] > 0).map(r => ({ label: 'Pay 1 ' + one(s, r), res: r, h: 'mtPayOne', d: Object.assign({}, d, { r }) })));
  if (d.cards > 0) return X.ask(s, 'tgive', 'The journey: discard ' + d.cards + ' more', p.hand.map(id => ({ label: 'Discard ' + HB.cardName(id), card: id, h: 'mtPayOne', d: Object.assign({}, d, { card: id }) })));
  const t = journey(s)[me(s).done]; me(s).done++; X.use('trail:map'); if (t.kind === 'stage') X.use('trail:stage'); X.lg(pn(s) + ' travels to ' + t.name + ' for ' + t.pts + ' points.'); X.now('mtJourney', { seat: s });
};
H.mtPayOne = d => { const p = P(d.seat), n = { seat: d.seat, any: d.any, cards: d.cards }; if (d.r) { p.res[d.r]--; n.any--; } else { p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); n.cards--; } X.now('mtPay', n); };

// ---------- playing a card from under or on a find card ----------
function plays(s) {
  const out = [];
  me(s).got.forEach(e => { const c = F[e.k], how = c.key === 'relic_digger' ? 'digger' : c.key === 'cardinal_guide' ? 'guide' : null; if (how) for (const id of e.tuck) if (X.placeable(s, id, null) && canPay(s, id, 'tuck', how)) out.push({ id, from: 'tuck', how, o: s }); });
  S().pl.forEach((w, o) => w.got.forEach(e => { for (const id of e.on) for (const h of X.howOptions(s, id)) if (canPay(s, id, 'storm', h.how)) { out.push({ id, from: 'storm', how: h.how, via: h.via, o }); } }));
  return out;
}

const inFinds = i => (!F[i].x || !!G().x[F[i].x]) && !(G().solo && (G().x.spider ? ['storm_tower'] : ['great_eagle', 'red_vulture']).includes(F[i].key));   // the finds of this game
HB.BOX.trail = {
  did: 'explores the trail',
  handExtra: (g0, s) => g0.x.trail.pl[s].over,
  held: g0 => { const t = g0.x.trail, a = t.hold.slice(); for (const w of t.pl) for (const e of w.got) a.push(...e.tuck, ...e.on); return a; },
  canPay,
  setup() {
    const np = G().np, deck = [0, 1, 2].map(a => X.shuffle(F.map((c, i) => i).filter(i => F[i].area === a && inFinds(i))));
    Object.assign(S(), { wx: [X.rnd(3), X.rnd(3), X.rnd(3), X.rnd(3)], deck, row: [], hold: [], pl: Array.from({ length: np }, () => ({ got: [], berry: 0, over: 0, maps: [], done: 0 })) });
    const m = X.shuffle(R.maps.map((_, i) => i)), k = G().x.spider ? np + 2 : G().solo ? 2 : np + 1; S().maps = [m.splice(0, k), m.splice(0, k), m.splice(0, k)];
  },
  passed(d) { if (S().maps) X.now('mtJourney', { seat: d.seat }); },
  moves(s, out) {
    const p = P(s), w = wx(s);
    for (let i = out.length - 1; i >= 0; i--) { const m = out[i]; if ((m.type === 'worker' && m.k === 'forest' && w === 'glaze') || (m.type === 'play' && !canPay(s, m.card, m.from, m.how))) out.splice(i, 1); }
    const add = [];
    for (const x of spots(s)) add.push({ type: 'tspot', box: 'trail', i: x.o + ':' + x.c.key, label: 'Worker to ' + x.c.name + (x.o !== s ? ' of ' + X.pn(x.o) : '') + ' - ' + x.c.text });
    if (X.availW(p) > 0) for (const b of beasts(s)) if (idle(s, b) && beastLocs(s, b).length) add.push({ type: 'tbeast', box: 'trail', i: b, label: 'Send your ' + F[FI(b)].name + ' - ' + F[FI(b)].text });
    const seen = {};
    for (const x of plays(s)) if (!seen[x.id]) { seen[x.id] = 1; add.push({ type: 'tplay', box: 'trail', i: x.id, label: 'Play ' + HB.cardName(x.id) + ' from ' + (x.from === 'tuck' ? 'under your card' : 'the Storm Tower') }); }
    const at = out.findIndex(m => m.type === 'prepare' || m.type === 'pass'); out.splice(at < 0 ? out.length : at, 0, ...add);
  },
  act(s, m) {
    if (m.type === 'tbeast') { X.ask(s, 'tloc', 'Where does your ' + F[FI(m.i)].name + ' go?', beastLocs(s, m.i).map(o => Object.assign({ h: 'mtBeast' }, o))); return; }
    if (m.type === 'tplay') {
      const l = plays(s).filter(x => x.id === m.i), go = x => ({ seat: s, id: x.id, from: x.from, how: x.how, via: x.via, o: x.o });
      if (l.length === 1) X.now('mtPlay', go(l[0]));
      else X.ask(s, 'thow', 'How do you pay for ' + HB.cardName(m.i) + '?', l.map(x => ({ label: x.how === 'digger' ? 'Relic Digger: 1 good less' : x.how === 'guide' ? 'Cardinal Guide: 2 berries less' : x.how === 'occupy' ? 'Free: occupy ' + HB.cardName(x.via) : x.how === 'pay' ? 'Pay the price' : 'Use ' + x.how.replace(/_/g, ' '), h: 'mtPlay', d: go(x) })));
      return;
    }
    const o = m.i[0] === 'G' ? 'G' : +m.i.split(':')[0], c = F[FI(m.i.split(':')[1])];
    if (c.key === 'grey_hideaway') {
      X.ask(s, 'thide', 'Which worker moves to the Grey Hideaway?', movable(s).map((d, j) => ({ label: d.k === 'basic' ? HB.DATA.basic[d.i].name : d.k === 'forest' ? HB.DATA.forest[G().forest[d.i]].name : d.k === 'haven' ? HB.DATA.haven.name : HB.cardName(d.c), h: 'mtHide', d: { seat: s, j } })));
      return;
    }
    P(s).dep.push({ k: 'tfind', o, f: c.key }); X.use('trail:' + c.key); X.lg(pn(s) + ' sends a worker to ' + c.name + '.');
    X.now('mtSpot', { seat: s, key: c.key });
    if (o !== s && c.kind === 'open') { (o === 'G' ? G().grim : P(o)).pts++; X.lg(X.pn(o) + ' gains 1 point token for the visit.'); }
  },
  placed() { },
  played(d) { if (wx(d.seat) === 'gusts') atEnd('mtDrop', { seat: d.seat }); },
  prepare(s) {
    for (const d of P(s).dep) if (d.stay) {
      delete d.stay; d.perm = false;
      if (d.k === 'tfind') X.now('mtSpot', { seat: s, key: d.f }); else X.now('locFx', { seat: s, loc: d });
      X.now('draw', { seat: s, n: 1 }); X.now('gainAny', { seat: s, n: 1 });
    }
    X.now('mtExplore', { seat: s });
  },
  score(s, o) {
    const p = P(s), col = c => p.city.filter(e => HB.cardOf(e.id).color === c).length;
    const trip = me(s).maps ? journey(s) : [], done = me(s).done || 0; for (let i = 0; i < done; i++) o.pts += trip[i].pts;
    for (const e of me(s).got) {
      const c = F[e.k]; if (c.kind !== 'score') continue;
      let n = 0;
      switch (c.key) {
        case 'whole_path': n = done && done === trip.length ? 4 : 0; break;
        case 'bell_town': n = HB.TRAILX.bell(s); break;
        case 'violet_path': n = col('purple') >= 3 ? 4 : 0; break;
        case 'leaf_path': n = col('green') >= 4 ? 4 : 0; break;
        case 'walkers_path': n = col('tan') >= 3 ? 4 : 0; break;
        case 'elders_path': n = col('blue') >= 3 ? 4 : 0; break;
        case 'wayhouse_path': n = col('red') >= 3 ? 4 : 0; break;
        case 'violet_town': n = 6 - col('purple'); break;
        case 'leaf_town': n = 6 - Math.floor(col('green') / 2); break;
        case 'walkers_town': n = 6 - col('tan'); break;
        case 'elders_town': n = 6 - col('blue'); break;
        case 'wayhouse_town': n = 6 - col('red'); break;
        case 'deeds_path': n = G().bev.concat(G().sev).filter(x => x.o === s).length >= 2 ? 4 : 0; break;
        case 'long_road_path': n = Math.min(7, p.dep.reduce((a, d) => a + (d.k === 'journey' ? HB.DATA.journey[d.i].points : 0), 0)); break;
      }
      o.pts += Math.max(0, n);
    }
  },
  // gains of berries, seen after every step (Basket Gatherer)
  step() {
    const t = S(); if (!t.pl) return; if (G().x.trailx) HB.TRAILX.step();
    t.pl.forEach((w, s) => { const b = P(s).res.berry, d = b - w.berry; w.berry = b; if (d > 0 && G().cur === s && mine(s, 'berry_gatherer')) { X.use('trail:fx:berry_gatherer'); X.draw(s, d); } });
  },
  check(err) {
    const t = S(), n = t.deck.reduce((a, d) => a + d.length, 0) + t.row.length + t.pl.reduce((a, w) => a + w.got.length, 0) + (G().x.spider ? G().x.spider.finds.length : 0);
    if (n !== F.filter((c, i) => inFinds(i)).length - (t.maps ? 0 : 3)) err.push('find cards lost or doubled: ' + n);
  },
  value(V, s) {
    return X.withG(V, () => { const left = 3 - P(s).season; return me(s).got.reduce((v, e) => { const c = F[e.k]; return v + (c.kind === 'open' || c.kind === 'mine' ? 0.9 * left : c.kind === 'beast' ? 1.1 * left : c.kind === 'gear' ? 0.6 * left + 0.5 * e.tuck.length : 0); }, 0); });
  },
  view(s) {
    const w = me(s), season = P(s).season, sky = R.weather[season][S().wx[season]];
    const row = (c, extra) => Object.assign({ pic: c.pic, name: c.name, text: c.text }, extra);
    const groups = [];
    const own = w.got.map(e => { const c = F[e.k], ids = e.tuck.concat(e.on), spot = c.kind === 'open' || c.kind === 'mine' || c.key === 'grey_hideaway', who = takenBy(s, c.key);
      return row(c, Object.assign({ tag: c.kind === 'beast' ? (idle(s, c.key) ? 'With you' : 'Out') : ids.length ? (e.tuck.length ? 'Under it: ' : 'On it: ') + ids.map(HB.cardName).join(', ') : c.kind === 'score' ? 'Counts at the end' : '' }, spot ? { tg: 'tspot:' + s + ':' + c.key, pawns: who, why: closed(s, s, c) } : c.kind === 'beast' ? { tg: 'tbeast:' + c.key, why: idle(s, c.key) ? 'No free worker.' : 'It is out already.' } : {})); });
    groups.push({ h: 'Your finds: ' + own.length, cols: 2, rows: own });
    const open = []; S().pl.forEach((x, o) => { if (o !== s) x.got.forEach(e => { const c = F[e.k]; if (c.kind === 'open') open.push(row(c, { tg: 'tspot:' + o + ':' + c.key, tag: 'Of ' + pn(o), pawns: takenBy(o, c.key), why: closed(s, o, c) })); }); });
    hers().forEach(c => open.push(row(c, { tg: 'tspot:G:' + c.key, tag: 'Of ' + X.pn('G'), pawns: takenBy('G', c.key), why: closed(s, 'G', c) })));
    groups.push({ h: 'Open to you', cols: 2, rows: open });
    if (S().maps) {
      groups.push({ h: 'Your closing journey', cols: 2, rows: journey(s).map((t, i) => ({ pic: t.pic, name: t.name, text: t.text, tag: i < w.done ? 'Travelled' : 'Stop ' + (i + 1) })) });
      if (season < 3) groups.push({ h: 'Maps here: you take 1 when you get ready', cols: 2, rows: S().maps[season].map(i => ({ name: R.maps[i].name, text: R.maps[i].text })) });
    }
    const ids = []; w.got.forEach(e => e.tuck.forEach(id => ids.push(id))); S().pl.forEach(x => x.got.forEach(e => e.on.forEach(id => ids.push(id))));
    groups.push({ h: 'Cards you may play from the trail', cols: 2, rows: ids.map(id => ({ tg: 'tplay:' + id, name: HB.cardName(id), text: HB.cardOf(id).text, why: 'You cannot pay for it now.' })) });
    groups.push({ h: 'Weather seen', cols: 2, rows: R.weather.map((list, i) => { const known = G().players.some(p => p.season >= i), c = list[S().wx[i]]; return { name: HB.SEASONS[i] + (known ? ': ' + c.name : ''), text: known ? c.text : 'Not turned up yet.', on: i === season }; }) });
    if (G().q && G().q.kind === 'tfind' && G().q.who === s) groups.unshift({ h: 'Found on the way: keep 1', rows: S().row.map((k, i) => row(F[k], { tag: i ? 'Costs ' + i + (i > 1 ? ' cards or goods' : ' card or good') : 'Free' })) });
    return { tab: 'Trail', title: 'Trail: weather and finds', count: own.length, head: [season < 3 ? 'You are on the ' + R.areas[season] : 'You are off the trail'], note: { h: 'Your weather: ' + sky.name, t: wx(s) ? sky.text : 'Your Snow Walker keeps it away from you.' }, groups };
  },
};

// ---------- the engine's steps under the weather ----------
const wrap = (name, f) => { const old = H[name]; H[name] = d => S() ? f(d, old) : old(d); };
wrap('locFx', (d, old) => {
  const l = d.loc, p = P(d.seat), before = Object.assign({}, p.res), hand = p.hand.slice();
  old(d);
  if (l.k === 'basic' || l.k === 'forest') X.now('mtWx', { seat: d.seat, k: l.k, before, hand });
  if (l.big === 'honey_bear') X.now('mtHoney', { seat: d.seat, before });
});
H.mtWx = d => {
  const s = d.seat, p = P(s), w = wx(s);
  if ((w === 'drifts' && d.k === 'forest') || (w === 'downpour' && d.k === 'basic')) {
    const opts = RES.filter(r => p.res[r] > d.before[r]).map(r => ({ label: 'Give back 1 ' + one(s, r), res: r, h: 'mtLess', d: { seat: s, r } }));
    if (w === 'downpour') for (const id of p.hand) if (!d.hand.includes(id)) opts.push({ label: 'Give back ' + HB.cardName(id), card: id, h: 'mtLess', d: { seat: s, card: id } });
    X.use('trail:wx:' + w);
    if (opts.length === 1) H.mtLess(opts[0].d); else X.ask(s, 'tless', 'The weather: you keep 1 less. Which?', opts);
  }
  if (w === 'pelt') { X.use('trail:wx:pelt'); atEnd('mtDrop', { seat: s }); }
};
H.mtLess = d => { const p = P(d.seat); if (d.r) p.res[d.r]--; else { p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); } };
H.mtHoney = d => {
  const p = P(d.seat); if (p.res.berry > d.before.berry) return;
  const n = Math.min(3, RES.reduce((a, r) => a + (r === 'berry' ? 0 : Math.max(0, p.res[r] - d.before[r])), 0));
  if (n) { p.res.berry += n; X.use('trail:fx:honey_bear'); X.lg(pn(d.seat) + '\'s Honey Bear brings ' + n + ' berries.'); }
};
H.mtDrop = d => {
  const p = P(d.seat); if (!p.hand.length) return;
  const opts = p.hand.map(id => ({ label: 'Discard ' + HB.cardName(id), card: id, h: 'mtDropOne', d: { seat: d.seat, card: id } }));
  X.ask(d.seat, 'tdrop', 'The weather: discard 1 card', opts);
};
H.mtDropOne = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); me(d.seat).over = Math.min(me(d.seat).over, Math.max(0, p.hand.length - lim(d.seat))); };
wrap('onPlay', (d, old) => { if (wx(d.seat) === 'dry' && colorOf(d.id) === 'green') { X.use('trail:wx:dry'); return; } old(d); });
wrap('pay', (d, old) => {
  const free = d.how === 'occupy' || d.how === 'free' || d.how === 'gold' || d.how === 'legend';
  if (!free && !d.taxed) {
    const e = surcharge(d.seat, d.id, d.from), p = P(d.seat);
    if (e.berry) { p.res.berry -= e.berry; X.use('trail:wx:' + wx(d.seat)); X.lg(pn(d.seat) + ' pays 1 more berry for the weather.'); }
    if (e.any) {
      let ok = RES.filter(r => p.res[r] > 0 && fits(Object.assign({}, p.res, { [r]: p.res[r] - 1 }), d.id, d.how, d.seat));
      if (!ok.length) ok = RES.filter(r => p.res[r] > 0);
      if (ok.length) { X.use('trail:wx:' + wx(d.seat)); const opts = ok.map(r => ({ label: 'Pay 1 more ' + one(d.seat, r), res: r, h: 'mtTax', d: Object.assign({}, d, { r, taxed: 1 }) })); if (opts.length === 1) H.mtTax(opts[0].d); else X.ask(d.seat, 'ttax', 'The weather: pay 1 more good', opts); return; }
    }
  }
  if (d.how === 'digger' || d.how === 'guide') {
    const cost = Object.assign({}, HB.cardOf(d.id).cost); X.lg(pn(d.seat) + ' plays ' + HB.cardName(d.id) + '.');
    if (d.how === 'digger') X.now('waive', Object.assign({}, d, { rem: cost, n: 1 }));
    else { cost.berry = Math.max(0, (cost.berry || 0) - 2); if (!cost.berry) delete cost.berry; X.now('payRem', Object.assign({}, d, { rem: cost })); }
    return;
  }
  old(d);
});
H.mtTax = d => { P(d.seat).res[d.r]--; X.now('pay', d); };
H.mtPlay = d => {
  const t = me(d.o).got.find(e => e.tuck.includes(d.id) || e.on.includes(d.id));
  for (const a of [t.tuck, t.on]) { const j = a.indexOf(d.id); if (j >= 0) a.splice(j, 1); }
  if (d.from === 'storm') { if (d.o !== d.seat) { P(d.o).pts++; X.lg(pn(d.o) + ' gains 1 point token from the Storm Tower.'); } const c = X.deckTake(); if (c >= 0) t.on.push(c); }
  X.use('trail:play:' + d.from);
  X.startPlay(d.seat, d.id, d.from, d.how, d.via);
};

// ---------- get ready for a season: fire, the beast that stays, then explore ----------
wrap('prepare', (d, old) => { if (P(d.seat).dep.some(x => x.big === 'shaggy_ox' && !x.perm && x.k !== 'event')) X.now('mtStay', { seat: d.seat }); old(d); });
H.mtStay = d => X.ask(d.seat, 'tstay', 'Does the Shaggy Ox stay and use its place again?', [{ label: 'It stays: use the place, draw 1, gain 1 good', h: 'mtStayYes', d }, { label: 'Bring it back', h: 'noop' }]);
H.mtStayYes = d => { const x = P(d.seat).dep.find(e => e.big === 'shaggy_ox'); x.perm = true; x.stay = 1; X.use('trail:fx:shaggy_ox'); };
H.mtExplore = d => {
  const s = d.seat, p = P(s);
  if (wx(s) === 'fire' && p.workers > p.dep.length) { p.workers--; p.lost++; X.use('trail:wx:fire'); X.lg('The Brush Fire keeps one of ' + pn(s) + '\'s workers.'); }
  const area = p.season - 1, maps = S().maps && S().maps[area];
  if (maps && maps.length) X.ask(s, 'tmap', 'Chart: add 1 map to your closing journey', maps.map(i => ({ label: R.maps[i].name + ': ' + R.maps[i].text, h: 'mtChart', d: { seat: s, i, area } })));
  else X.now('mtDiscover', { seat: s });
};
H.mtChart = d => {
  const t = S(), row = t.maps[d.area]; row.splice(row.indexOf(d.i), 1); me(d.seat).maps.push(d.i); X.lg(pn(d.seat) + ' charts ' + R.maps[d.i].name + '.');
  if (G().grim && !G().x.spider && row.length) G().grim.pts += R.maps[row.shift()].pts;   // the bear takes the one you leave
  X.now('mtDiscover', { seat: d.seat });
};
H.mtDiscover = d => {
  const s = d.seat, p = P(s), area = p.season - 1, row = S().deck[area].splice(0, 3); S().row = row;
  const can = p.hand.length + X.rsum(p.res);
  X.ask(s, 'tfind', 'Keep 1: left free, next costs 1, last 2', row.map((k, i) => ({ label: F[k].name + ' (' + (i ? 'pay ' + i : 'free') + '): ' + F[k].text, h: 'mtKeep', d: { seat: s, i, area }, i })).filter(o => o.i <= can));
};
H.mtKeep = d => { const t = S(), k = t.row[d.i]; t.deck[d.area].push(...t.row.filter(x => x !== k)); t.row = [k]; if (G().grim && !G().x.spider) G().grim.pts += 3 - d.i; X.now('mtCost', { seat: d.seat, left: d.i }); };
H.mtCost = d => {
  const p = P(d.seat); if (d.left <= 0) return X.now('mtGot', d);
  const opts = p.hand.map(id => ({ label: 'Discard ' + HB.cardName(id), card: id, h: 'mtUnit', d: Object.assign({}, d, { card: id }) })).concat(RES.filter(r => p.res[r] > 0).map(r => ({ label: 'Pay 1 ' + one(d.seat, r), res: r, h: 'mtUnit', d: Object.assign({}, d, { r }) })));
  X.ask(d.seat, 'tunit', 'Pay ' + d.left + ' for your find', opts);
};
H.mtUnit = d => { const p = P(d.seat); if (d.r) p.res[d.r]--; else { p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); } X.now('mtCost', { seat: d.seat, left: d.left - 1 }); };
H.mtGot = d => {
  const s = d.seat, t = S(), k = t.row.pop(), c = F[k], e = { k, tuck: [], on: [] }; me(s).got.push(e); me(s).berry = P(s).res.berry;
  X.use('trail:find:' + c.key); X.lg(pn(s) + ' finds ' + c.name + '.');
  if (c.x) HB.TRAILX.onGot(s, c.key);
  if (c.key === 'storm_tower') for (let i = 0; i < 3; i++) { const id = X.deckTake(); if (id >= 0) e.on.push(id); }
  if (c.key === 'relic_digger' || c.key === 'cardinal_guide') X.now('mtTuck', { seat: s, key: c.key, left: 3 });
  if (c.key === 'critter_tracker' || c.key === 'builders_song') {
    const kind = c.key === 'critter_tracker' ? 'critter' : 'construction', all = HB.DATA.cards.filter(x => x.kind === kind);
    X.ask(s, 'tname', 'Name the ' + (kind === 'critter' ? 'critter' : 'building') + ' to look for', all.map(x => ({ label: x.name, h: 'mtName', d: { seat: s, key: x.key } })));
  }
};
H.mtName = d => {
  const gm = G(), j = gm.deck.findIndex(id => HB.cardKey(id) === d.key), p = P(d.seat);
  if (j >= 0) { p.hand.push(gm.deck.splice(j, 1)[0]); me(d.seat).over = Math.max(0, p.hand.length - lim(d.seat)); X.use('trail:fx:search'); X.lg(pn(d.seat) + ' finds the card in the deck.'); } else X.lg(pn(d.seat) + ' does not find it.');
  X.shuffle(gm.deck);
};
H.mtTuck = d => {
  const s = d.seat, p = P(s), kind = d.key === 'relic_digger' ? 'construction' : 'critter';
  const from = p.hand.filter(id => kindOf(id) === kind).map(id => ({ id, h: 'your hand' })).concat(X.meadowCards().filter(id => kindOf(id) === kind).map(id => ({ id, h: 'the meadow' })));
  if (d.left <= 0 || !from.length) { X.refill(); return; }
  X.ask(s, 'ttuck', 'Put up to ' + d.left + ' under your card', from.map(x => ({ label: HB.cardName(x.id) + ' from ' + x.h, card: x.id, h: 'mtTuckOne', d: Object.assign({}, d, { card: x.id }) })).concat([{ label: 'Done', h: 'mtTuck', d: Object.assign({}, d, { left: 0 }) }]));
};
H.mtTuckOne = d => {
  const gm = G(), p = P(d.seat), j = p.hand.indexOf(d.card);
  if (j >= 0) p.hand.splice(j, 1); else gm.meadow[gm.meadow.indexOf(d.card)] = -1;
  mine(d.seat, d.key).tuck.push(d.card); X.now('mtTuck', { seat: d.seat, key: d.key, left: d.left - 1 });
};

// ---------- what a worker gets on a find card ----------
H.mtSpot = d => {
  const s = d.seat, p = P(s);
  switch (d.key) {
    case 'atlas_wagon': { let n = 0; G().players.forEach((q, o) => { n += takenBy(o, d.key).length; }); if (G().x.spider) n += takenBy('G', d.key).length; X.now('draw', { seat: s, n: 3 }); X.now('gainAny', { seat: s, n }); break; }
    case 'chart_peddler': X.now('mtTake', { seat: s }); break;
    case 'old_orchard': X.gain(s, { berry: 5 }); break;
    case 'cloud_summit': X.now('mtColor', { seat: s, c: 0 }); break;
    case 'deep_diggings': X.now('mtDig', { seat: s }); break;
    case 'tinkers_loft': HB.TRAILX.onLoft(s); break;
    case 'fallen_spire': X.now('mtGoods', { seat: s, n: 3 }); break;
  }
};
H.mtGoods = d => { if (d.n > 0) X.ask(d.seat, 'resource', 'Gain a twig, resin or pebble (' + d.n + ' left)', ['twig', 'resin', 'pebble'].map(r => ({ label: 'Take 1 ' + one(d.seat, r), res: r, h: 'mtGoodsOne', d: { seat: d.seat, r, n: d.n } }))); };
H.mtGoodsOne = d => { P(d.seat).res[d.r]++; X.now('mtGoods', { seat: d.seat, n: d.n - 1 }); };
H.mtTake = d => {
  const gm = G(), p = P(d.seat);
  const opts = p.hand.length >= lim(d.seat) ? [] : X.meadowCards().map(id => ({ label: 'Take ' + HB.cardName(id) + ' from the meadow', card: id, h: 'mtTakeOne', d: { seat: d.seat, card: id } })).concat(gm.discard.map(id => ({ label: 'Take ' + HB.cardName(id) + ' from the discard pile', card: id, h: 'mtTakeOne', d: { seat: d.seat, card: id } })));
  if (!opts.length) { X.refill(); return; }
  X.ask(d.seat, 'ttake', 'Take cards until your hand is full', opts.concat([{ label: 'Stop taking cards', h: 'mtTakeStop', d }]));
};
H.mtTakeOne = d => { const gm = G(), j = gm.discard.indexOf(d.card); if (j >= 0) gm.discard.splice(j, 1); else gm.meadow[gm.meadow.indexOf(d.card)] = -1; P(d.seat).hand.push(d.card); X.now('mtTake', { seat: d.seat }); };
H.mtTakeStop = () => X.refill();
const COLORS = ['green', 'tan', 'blue', 'red', 'purple'];
H.mtColor = d => {
  if (d.c >= 5) { P(d.seat).pts += 8; X.lg(pn(d.seat) + ' takes 8 point tokens.'); return; }
  X.ask(d.seat, 'tcolor', 'Discard a ' + COLORS[d.c] + ' card', P(d.seat).hand.filter(id => colorOf(id) === COLORS[d.c]).map(id => ({ label: 'Discard ' + HB.cardName(id), card: id, h: 'mtColorOne', d: { seat: d.seat, c: d.c, card: id } })));
};
H.mtColorOne = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); X.now('mtColor', { seat: d.seat, c: d.c + 1 }); };
H.mtDig = d => {
  const gm = G(), t = S(), p = P(d.seat), room = lim(d.seat) - p.hand.length - t.hold.length;
  const opts = [];
  if (room > 0) opts.push({ label: 'Turn up a card', h: 'mtDigOne', d });
  if (t.hold.length) opts.push({ label: 'Take the ' + t.hold.length + ' turned up (+' + t.hold.length + ' point tokens): ' + t.hold.map(HB.cardName).join(', '), h: 'mtDigTake', d });
  if (opts.length) X.ask(d.seat, 'tdig', t.hold.length ? 'Turned up: ' + t.hold.map(HB.cardName).join(', ') : 'Deep Diggings: turn up cards', opts);
};
H.mtDigOne = d => {
  const gm = G(), t = S(), id = X.deckTake(); if (id < 0) return H.mtDigTake(d);
  t.hold.push(id); X.lg(pn(d.seat) + ' turns up ' + HB.cardName(id) + '.');
  if (gm.meadow.some(m => m >= 0 && HB.cardKey(m) === HB.cardKey(id))) { gm.discard.push(...t.hold.splice(0)); X.lg('It lies in the meadow too: all turned up cards are lost.'); return; }
  X.now('mtDig', d);
};
H.mtDigTake = d => { const t = S(), n = t.hold.length; P(d.seat).hand.push(...t.hold.splice(0)); P(d.seat).pts += n; };
H.mtHide = d => {
  const s = d.seat, p = P(s), x = movable(s)[d.j], loc = Object.assign({}, x); delete loc.big;
  p.dep.splice(p.dep.indexOf(x), 1); p.dep.push({ k: 'tfind', o: s, f: 'grey_hideaway', big: x.big }); X.use('trail:grey_hideaway');
  X.lg(pn(s) + ' moves a worker to the Grey Hideaway.'); X.now('locFx', { seat: s, loc });
};
H.mtBeast = d => {
  const s = d.seat, p = P(s), c = F[FI(d.b)];
  X.use('trail:beast:' + d.b); X.lg(pn(s) + ' sends the ' + c.name + '.');
  if (d.disc) { p.dep.push({ k: 'tdisc', big: d.b }); HB.TRAILX.onVulture(d); return; }
  if (d.card != null) { p.dep.push({ k: 'tcard', c: d.card, big: d.b }); if (d.b === 'furrow_boar') return HB.TRAILX.onBoar(d); X.now('gainAny', { seat: s, n: HB.cardOf(d.card).pts }); return; }
  if (d.deck) { p.dep.push({ k: 'tdeck', big: d.b }); X.now('draw', { seat: s, n: 3 }); return; }
  const pl = Object.assign({}, d.loc, { big: d.b });
  if (pl.k === 'journey' || (pl.k === 'dest' && /^(mossgrave_glade|quietstone_cloister)$/.test(HB.cardKey(pl.c)))) pl.perm = true;
  p.dep.push(pl); X.now('locFx', { seat: s, loc: pl }); X.now('boxHook', { fn: 'placed', seat: s, loc: pl });
};
// the Great Eagle: when another player draws, draw 2, past the hand limit, then discard down
wrap('draw', (d, old) => {
  const n = P(d.seat).hand.length; old(d);
  if (P(d.seat).hand.length <= n) return;
  G().players.forEach((p, s) => { if (s === d.seat || !p.dep.some(x => x.k === 'tdeck')) return; X.draw(s, 2, true); me(s).over = Math.max(0, p.hand.length - lim(s)); X.use('trail:fx:great_eagle'); if (p.hand.length > lim(s)) X.now('mtShed', { seat: s }); });
});
H.mtEagle = d => { const o = d.seat, p = P(o); if (p.passed || !p.dep.some(x => x.k === 'tdeck')) return; X.draw(o, 2, true); me(o).over = Math.max(0, p.hand.length - lim(o)); X.use('trail:fx:great_eagle'); if (p.hand.length > lim(o)) X.now('mtShed', { seat: o }); };   // the spider draws
H.mtShed = d => { const p = P(d.seat); if (p.hand.length <= lim(d.seat)) { me(d.seat).over = 0; return; } X.ask(d.seat, 'tshed', 'Discard down to ' + lim(d.seat) + ' cards', p.hand.map(id => ({ label: 'Discard ' + HB.cardName(id), card: id, h: 'mtShedOne', d: { seat: d.seat, card: id } }))); };
H.mtShedOne = d => { const p = P(d.seat); p.hand.splice(p.hand.indexOf(d.card), 1); G().discard.push(d.card); X.now('mtShed', { seat: d.seat }); };

// ---------- the computer rival's quick answers ----------
const worst = (W, s, o) => -(HB.cardOf(o.card).pts + (HB.cardOf(o.card).unique ? 0.5 : 0));
const have = (W, s, r) => W.players[s].res[r];
Object.assign(HB.BOXQ = HB.BOXQ || {}, {
  tfind: (W, s, o) => X.withG(W, () => { const c = F[S().row[o.d.i]]; return { open: 4, mine: 3.5, beast: 3.8, gear: 2.5, once: 2, score: (c.pts || 0) * 0.6, stage: 3 }[c.kind] - 1.1 * o.d.i; }),
  tunit: (W, s, o) => o.card !== undefined ? 0.5 + worst(W, s, o) * 0.2 : 0.1 * have(W, s, o.res),
  ttax: (W, s, o) => have(W, s, o.res), tless: (W, s, o) => o.res ? have(W, s, o.res) : -1,
  tdrop: worst, tshed: worst, tcolor: worst,
  tloc: (W, s, o) => { const l = o.d.loc; if (!l) return 3; if (l.k === 'basic') { const b = HB.DATA.basic[l.i]; return X.rsum(b.gain) + (b.draw || 0) * 0.6 + (b.pts || 0); } return l.k === 'event' ? 6 : l.k === 'forest' ? 3 : l.k === 'journey' ? 4 : 1; },
  thow: (W, s, o) => o.d.how === 'occupy' || o.d.how === 'guide' ? 2 : 1,
  ttuck: (W, s, o) => o.card === undefined ? 0 : HB.cardOf(o.card).pts,
  ttake: (W, s, o) => o.card === undefined ? 0 : HB.cardOf(o.card).pts + 0.1,
  tname: (W, s, o) => { const c = HB.DATA.cards.find(x => x.key === o.d.key); return c.pts - 0.3 * Math.max(0, X.rsum(c.cost) - X.rsum(W.players[s].res)); },
  tdig: (W, s, o) => X.withG(W, () => o.h === 'mtDigTake' ? (S().hold.length >= 3 ? 2 : 0) : 1),
  tmap: (W, s, o) => { const t = R.maps[o.d.i]; return t.pts - 0.4 * Object.values(t.cost).reduce((a, n) => a + n, 0); },
  tgo: (W, s, o) => o.h === 'noop' ? 0 : 1, tany: (W, s, o) => have(W, s, o.res), tgive: worst,
  thide: (W, s, o) => -o.d.j, tstay: (W, s, o) => o.h === 'noop' ? 0 : 1,
});
})(typeof globalThis !== 'undefined' ? globalThis : this);

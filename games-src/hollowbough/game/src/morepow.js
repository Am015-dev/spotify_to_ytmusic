// Rules of the four more powers. They live in the Jubilee's state: G.x.jubilee.pl[].power, .stack = [allotment ids, the last one is on top], .web = 'basic:3'.
(function (g) {
'use strict';
const HB = g.HB || require('./engine.js'); if (!HB.BOX.jubilee && typeof require === 'function') require('./jubilee.js');
const X = HB._, H = X.H, D = HB.DATA, J = HB.JUBILEE, B = HB.BOX.jubilee, { gs, P } = HB.BOXKIT, S = () => gs().x.jubilee;
const who = k => gs().x && gs().x.jubilee ? S().pl.findIndex(m => m.power != null && J.powers[m.power].key === k) : -1;
const isPlot = id => HB.cardKey(id) === 'bramble_allotment' || HB.cardOf(id).as === 'bramble_allotment';
const note = (s, t) => X.lg(P(s).name + "'s " + J.powers[S().pl[s].power].name + ': ' + t);
HB.BOX.morepow = {};
B.freePlot = (s, id) => isPlot(id) && who('plough') === s;   // no space needed

// ---------- before the first turn, when all powers are chosen ----------
H.jOrder = () => {
  const G = gs(), np = G.np, wings = who('wings'), web = who('weaver'), pig = who('plough');
  if (pig >= 0) {   // every allotment leaves the deck, the meadow and the hands
    const out = []; const plot = i => isPlot(i) && !HB.cardOf(i).leg, pull = a => a.filter(i => plot(i) ? (out.push(i), false) : true);
    G.deck = pull(G.deck); for (const p of G.players) p.hand = pull(p.hand); if (G.x.spider) { const h = G.x.spider.hand = pull(G.x.spider.hand); if (!h.length) h.push(X.deckTake()); while (plot(h[0])) { out.push(h.pop()); h.push(X.deckTake()); }} G.meadow = G.meadow.map(i => i >= 0 && plot(i) ? (out.push(i), -1) : i); X.refill(); S().stack = X.shuffle(out.sort((a, b) => a - b));
  }
  // Wide Wings goes first, else the Web Weaver last; the hands follow the new order (with both, the first seat decides)
  const first = wings >= 0 ? wings : web >= 0 ? (web + 1) % np : G.cur;
  G.cur = G.first = first;
  G.players.forEach((p, i) => { const n = i === wings ? (np > 4 ? 11 : 12) : G.x.spider ? 5 : X.handAt(np, (i - first + np) % np); if (p.hand.length > n) G.deck.unshift(...p.hand.splice(n)); X.draw(i, n - p.hand.length, true); });
  if (first) X.lg(P(first).name + ' goes first.');
  if (pig >= 0) X.later('jPlot', { seat: pig });
  if (web >= 0) X.later('jWeb', { seat: web });
};

// ---------- Master Plough ----------
H.jPlot = d => { const id = (S().stack || []).slice(-1)[0]; if (id != null && !P(d.seat).passed && X.placeable(d.seat, id, null)) X.ask(d.seat, 'plot', 'Master Plough: play the top allotment free?', [{ label: 'Play ' + HB.cardName(id) + ' free', card: id, h: 'jPlotGo', d: { seat: d.seat, id } }, { label: 'Leave it there', h: 'noop' }]); };
H.jPlotGo = d => X.startPlay(d.seat, d.id, 'stack', 'free');

// ---------- Web Weaver ----------
const spots = () => D.basic.map((b, i) => ['basic:' + i, b.name]).concat(gs().forest.map((f, i) => ['forest:' + i, D.forest[f].name]), [['haven', D.haven.name], ['market', 'the Market']], D.journey.map((j, i) => ['journey:' + i, j.name + ' (' + j.points + ' points)']), gs().x.railway ? [['rail:0', 'the Hill Halt'], ['rail:1', 'the Guest House']] : []);
const tag = l => l.k === 'haven' || l.k === 'market' ? l.k : l.k + ':' + l.i;
H.jWeb = d => X.ask(d.seat, 'web', 'Web Weaver: lay the web where?', spots().filter(([t]) => t !== S().web).map(([t, n]) => { const [k, i] = t.split(':'), o = { label: 'Web on ' + n, h: 'jWebGo', d: { seat: d.seat, t } }; if (i != null) o.d.loc = { k, i: +i }; return o; }));
H.jWebGo = d => { S().web = d.t; note(d.seat, 'the web lies on ' + spots().find(s => s[0] === d.t)[1] + '.'); };
H.jWebHit = d => { const s = d.seat, l = HB.RES.filter(r => !P(s).res[r]); X.use('jubilee:power:weaver'); note(s, 'somebody is in the web.'); X.now('draw', { seat: s, n: 1 }); if (l.length) X.ask(s, 'resource', 'Web Weaver: a good you have none of', l.map(r => ({ label: 'Take 1 ' + X.rn(r, 1), res: r, h: 'gainOne', d: { seat: s, r, n: 1 } }))); X.now('jWeb', { seat: s }); };

// ---------- Quick Planner ----------
H.jPlan = d => { const n = P(d.seat).hand.length; if (n < 2) return; X.ask(d.seat, 'plan', 'Quick Planner: trade cards for a good?', ['berry', 'twig', 'resin'].concat(n > 2 ? ['pebble'] : []).map(r => ({ label: 'Discard ' + (r === 'pebble' ? 3 : 2) + ' cards for 1 ' + X.rn(r, 1), res: r, h: 'jPlanGo', d: { seat: d.seat, r } })).concat([{ label: 'Keep your cards', h: 'noop' }])); };
H.jPlanGo = d => { const n = d.r === 'pebble' ? 3 : 2; X.use('jubilee:power:planner'); X.now('dLoop', { seat: d.seat, min: n, max: n, count: 0, then: { h: 'boxGet', d: { seat: d.seat, get: { [d.r]: 1 } } }, title: 'Discard ' + n + ' cards for 1 ' + X.rn(d.r, 1) }); };

// ---------- hooks of the Jubilee box ----------
const old = { setup: B.setup, placed: B.placed, played: B.played, prepare: B.prepare, view: B.view };
Object.assign(B, {
  setup() { old.setup(); if (gs().x.morepow) X.later('jOrder', {}); },
  placed(d) { old.placed(d); const w = who('weaver'); if (w >= 0 && S().web === tag(d.loc)) X.now('jWebHit', { seat: w }); },
  played(d) {
    old.played(d); const w = who('plough'), k = who('planner');
    if (w >= 0 && w !== d.seat && isPlot(d.id)) { P(w).pts += 2; X.use('jubilee:power:plough'); note(w, '2 point tokens.'); }
    if (k === d.seat) X.now('jPlan', { seat: k });
  },
  prepare(s) { old.prepare(s); if (who('plough') === s) X.later('jPlot', { seat: s }); },
  sources(a) { const t = S().stack; if (t && t.length) a.srcs.push([t[t.length - 1], 'stack']); },
  take(d) { if (d.from === 'stack') S().stack.splice(S().stack.indexOf(d.id), 1); },
  cards(add) { (S().stack || []).forEach(id => add(id, 'stack')); },
  mark(kind, i) { return S().web && S().web === (kind === 'haven' || kind === 'market' ? kind : kind + ':' + i) ? 'Web' : ''; },
  view(s) {
    const v = old.view(s), t = S().stack || [], c = t.length && HB.cardOf(t[t.length - 1]);
    if (c) v.groups.unshift({ h: 'Pile of allotments: ' + t.length, rows: [{ tg: 'p:stack:' + t[t.length - 1], name: c.name, text: c.text, pic: c.pic || c.key, tag: HB.RES.filter(r => c.cost[r]).map(r => c.cost[r] + ' ' + X.rn(r, c.cost[r])).join(', '), why: 'You cannot pay for it, or your city has no room.' }] });
    if (S().web) v.head.push('Web: ' + spots().find(x => x[0] === S().web)[1]);
    return v;
  },
});
Object.assign(HB.BOXQ, {
  plot: (W, s, o) => o.h === 'noop' ? 0 : 1, plan: (W, s, o) => o.h === 'noop' ? 0.5 : W.players[s].hand.length > 6 ? (o.res === 'pebble' ? 0.4 : 0.6 + (W.players[s].res[o.res] ? 0 : 0.2)) : 0,
  web: (W, s, o) => !o.d.loc || o.d.loc.k === 'journey' || o.d.loc.k === 'rail' ? 0 : W.players.some(p => p.dep.some(l => l.k === o.d.loc.k && l.i === o.d.loc.i)) ? 0.1 : o.d.loc.k === 'basic' ? 1 + X.rsum(D.basic[o.d.loc.i].gain) + (D.basic[o.d.loc.i].draw || 0) * 0.5 : 2,
});
})(typeof globalThis !== 'undefined' ? globalThis : this);

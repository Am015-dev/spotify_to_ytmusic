// Test helpers for Wildhaven: build exact states against the real engine (src/engine.js).
const WH = require('../src/engine.js');
const A = WH.API, D = WH.DATA, CARD = WH.CARD;
class Miss extends Error { constructor(e, g) { super('expected ' + JSON.stringify(e) + ' got ' + JSON.stringify(g)); this.e = e; this.g = g; } }
const eq = (exp, got) => { if (JSON.stringify(exp) !== JSON.stringify(got)) throw new Miss(exp, got); };
const ok = (cond, what) => { if (!cond) throw new Miss(what || true, false); };
// a started game: hands kept (first 4 of 8), then hands emptied; seat 0 to act at the 'turn' decision
function game(o) {
  o = o || {};
  const G = WH.newGame({ players: o.n || 2, seed: o.seed || 7, map: o.map || 'A', solo: o.solo });
  while (G.pend.length && G.pend[G.pend.length - 1].k === 'keep') WH.apply(G, WH.legal(G)[0]);
  G.pl.forEach(p => { p.hand.forEach(c => G.disc.push(c)); p.hand = []; });
  return G;
}
const top = (G) => G.pend[G.pend.length - 1];
function strip(G, id) {
  [G.deck, G.disc].forEach(a => { let k; while ((k = a.indexOf(id)) >= 0) a.splice(k, 1); });
  G.disp = G.disp.map(c => c === id ? null : c);
  G.pl.forEach(p => { let k; while ((k = p.hand.indexOf(id)) >= 0) p.hand.splice(k, 1); });
}
function give(G, s, id) { strip(G, id); G.pl[s].hand.push(id); }
// put cards straight into a zoo as a fixture (icons count, no enclosure, no effects)
function zooAdd(G, s, id) { strip(G, id); G.pl[s].zoo.push(id); }
function sponAdd(G, s, id) { strip(G, id); G.pl[s].spons.push(id); }
// set an action card to a slot (1..5)
function setSlot(G, s, kind, n) { const p = G.pl[s]; p.slots.splice(p.slots.indexOf(kind), 1); p.slots.splice(n - 1, 0, kind); }
function upgrade(G, s, kind) { G.pl[s].up[kind] = true; }
// build directly (no cost) using the first legal placement that matches a filter on the cells
function build(G, s, type, filter) {
  const l = A.legalPlacements(G, s, type).filter(cs => !filter || filter(cs));
  if (!l.length) throw new Error('test setup: no placement for ' + type);
  const I = A.mapInfo(G.pl[s]), plain = l.find(cs => !cs.some(k => I.cells[k].bonus));   // a fixture: no placement bonus if there is a way without
  const n = G.pend.length, b = A.place(G, s, type, plain || l[0], 'test fixture');
  G.pend.length = n;   // the fixture leaves no open choice behind (card, move-in)
  return b;
}
function mv(G, m) { WH.apply(G, m); return G; }
// apply the first legal move matching a predicate
function pick(G, pred, what) {
  const m = WH.legal(G).find(pred);
  if (!m) throw new Error('test setup: no legal move for ' + (what || pred.toString()) + ' at ' + (top(G) || {}).k);
  WH.apply(G, m); return m;
}
// finish pending decisions with the passive choice (done/skip/stop, else the first move) until seat's turn ends
function settle(G, maxSteps) {
  let n = 0; const start = G.turn;
  while (!G.over && top(G) && !(top(G).k === 'turn' && G.turn > start - 1 && n > 0) && n < (maxSteps || 200)) {
    if (top(G).k === 'turn' && n === 0) break;
    const L = WH.legal(G); const m = L.find(x => x.t === 'done' || x.t === 'skip' || x.t === 'stop') || L[0];
    WH.apply(G, m); n++;
  }
  return G;
}
// play action kind at slot strength n (sets the slot, x tokens 0)
function act(G, kind, n, x) { setSlot(G, top(G).seat, kind, n); return mv(G, { t: 'act', a: kind, x: x || 0 }); }
const animalsWith = (pred) => D.animals.filter(pred);
module.exports = { WH, A, D, CARD, eq, ok, Miss, game, top, strip, give, zooAdd, sponAdd, setSlot, upgrade, build, mv, pick, settle, act, animalsWith };

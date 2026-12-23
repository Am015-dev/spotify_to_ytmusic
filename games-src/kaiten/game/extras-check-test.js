// Independent check of the extras: own card list, own scoring, every mix of switches. node extras-check-test.js
const KK = require('./src/engine.js'); require('./src/ai.js');
let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FAIL', t); } };
const BASE = { tempura: 14, sashimi: 14, dumpling: 14, roll2: 12, roll3: 8, roll1: 6, salmon: 10, squid: 5, egg: 5, wasabi: 6, chop: 4, pudding: 10 };
const COL = { tempura: 'p', sashimi: 'g', dumpling: 'b', roll1: 'r', roll2: 'r', roll3: 'r', salmon: 'y', squid: 'y', egg: 'y', wasabi: 'y', chop: 't', pudding: 'k', soy: 's' };
const NIG = { salmon: 2, squid: 3, egg: 1 }, ROLL = { roll1: 1, roll2: 2, roll3: 3 }, HAND = { 2: 10, 3: 9, 4: 8, 5: 7 };
const race = (v, first, second) => { const o = v.map(() => 0), m = Math.max(...v); if (!m) return o; const t = v.filter(x => x === m).length; v.forEach((x, i) => { if (x === m) o[i] = Math.floor(first / t); }); if (t > 1) return o; const s = Math.max(0, ...v.filter(x => x < m)); if (!s) return o; const u = v.filter(x => x === s).length; v.forEach((x, i) => { if (x === s) o[i] = Math.floor(second / u); }); return o; };
function expect(tabs, soy) {   // tabs: keys in the order they were laid
  const mk = race(tabs.map(t => t.reduce((a, k) => a + (ROLL[k] || 0), 0)), 6, 3), cols = tabs.map(t => new Set(t.map(k => COL[k])).size), top = Math.max(...cols);
  return tabs.map((t, i) => { const c = k => t.filter(x => x === k).length; let s = mk[i] + 5 * Math.floor(c('tempura') / 2) + 10 * Math.floor(c('sashimi') / 3) + [0, 1, 3, 6, 10, 15][Math.min(5, c('dumpling'))], w = 0;
    for (const k of t) { if (k === 'wasabi') w++; else if (NIG[k]) { s += NIG[k] * (w ? 3 : 1); if (w) w--; } }
    if (soy && cols[i] === top) s += 4 * c('soy'); return s; });
}
let games = 0, soyScored = 0, soyTies = 0;
function play(o, rnd) {
  const G = KK.newGame(o), np = o.dummy ? 3 : o.players, all = {}; const every = G.deck.concat(G.pile || [], ...G.players.map(p => p.hand)); every.forEach(id => { const k = KK.cardKey(id); all[k] = (all[k] || 0) + 1; });
  const want = Object.assign({}, BASE, o.soy ? { soy: 4 } : {}); ok(JSON.stringify(Object.entries(all).sort()) === JSON.stringify(Object.entries(want).sort()), 'deck of ' + JSON.stringify(o));
  let tabs = G.players.map(() => []), sums = G.players.map(() => 0), cups = G.players.map(() => 0), guard = 0;
  while (G.phase === 'pick' && guard++ < 400) {
    const seat = KK.pending(G)[0], ms = KK.moves(G, seat); ok(ms.length, 'stuck'); const m = o.ai ? KK.AI.choose(G, seat, 'normal') : ms[rnd(ms.length)]; const r = KK.apply(G, seat, m); ok(r.ok, r.error); if (!r.ok) return;
    ok(!KK.checkInvariants(G).length, KK.checkInvariants(G)[0]);
    const rv = G.events.find(e => e.t === 'reveal'); if (!rv) continue;
    rv.picks.forEach(p => { if (p.chop >= 0) tabs[p.seat].splice(tabs[p.seat].indexOf('chop'), 1); p.cards.forEach(c => tabs[p.seat].push(c.key)); });
    const sc = G.events.find(e => e.t === 'score');
    if (sc) { const ex = expect(tabs, o.soy); ok(JSON.stringify(ex) === JSON.stringify(sc.seats.map(s => s.total)), 'round score ' + JSON.stringify([o, tabs, ex, sc.seats.map(s => s.total)])); if (!o.soy) ok(sc.seats.every(s => !s.soy) && !tabs.some(t => t.includes('soy')), 'bowl points while off');
      const b = sc.seats.filter(s => s.soy).length; if (b) soyScored++; if (b > 1) soyTies++; ex.forEach((x, i) => { sums[i] += x; cups[i] += tabs[i].filter(k => k === 'pudding').length; }); tabs = G.players.map(() => []);
      if (G.phase === 'pick') ok(G.players.every((p, i) => p.dummy || p.hand.length === HAND[np] + (G.dummy && G.ctl === i ? 1 : 0)), 'hand size next round'); }
  }
  ok(G.phase === 'over' && G.rs.length === 3, 'not finished'); games++;
  const mx = Math.max(...cups), mn = Math.min(...cups); if (mx !== mn) { const a = cups.filter(x => x === mx).length, z = cups.filter(x => x === mn).length; cups.forEach((x, i) => { if (x === mx) sums[i] += Math.floor(6 / a); if (x === mn && o.players > 2) sums[i] -= Math.floor(6 / z); }); }
  ok(JSON.stringify(sums) === JSON.stringify(G.final.totals), 'final ' + sums + ' / ' + G.final.totals);
  const seats = sums.map((_, i) => i).filter(i => !(o.dummy && i === 2)), best = Math.max(...seats.map(i => sums[i])); let w = seats.filter(i => sums[i] === best); const bc = Math.max(...w.map(i => cups[i])); w = w.filter(i => cups[i] === bc); ok(String(w) === String(G.winners), 'winner');
  ok(o.soy ? KK.score(G).cats.includes('soy') : !KK.score(G).cats.includes('soy') && !/bowl/i.test(JSON.stringify(G.log)), 'words of the extra');
}
let s = 11; const rnd = k => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return Math.floor(s / 4294967296 * k); };
for (let np = 2; np <= 5; np++) for (let i = 0; i < 100; i++) { const o = { players: np }; if (rnd(2)) o.soy = 1; if (rnd(2)) o.alt = 1; if (np === 2 && rnd(2)) o.dummy = 1; for (let g = 0; g < 2; g++) play(Object.assign({ seed: np * 1000 + i * 2 + g }, o, g && i % 10 === 0 ? { ai: Array(np).fill('normal') } : {}), rnd); }
ok(soyScored > 100 && soyTies > 10, 'bowls and ties were met: ' + soyScored + ', ' + soyTies);
console.log('extras-check: ' + games + ' games, rounds with bowl points ' + soyScored + ', with tied bowls ' + soyTies + '; ' + (n - bad) + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);

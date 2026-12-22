// Win rates and balance with the add-on boxes (brief: random under 10 %, the hint under 60 %, no box makes one plan more than 15 points better).
//   node tests/box-gate.js [boxes, e.g. x1 or x1,x2; "-" = none] [N=60]     a plan's gain = (its margin over a normal player with the boxes) - (the same without)
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), BX = (process.argv[2] || '-').split(',').filter(x => x !== '-'), N = +process.argv[3] || 60;
let seed = 1; Math.random = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const any = a => a[Math.floor(Math.random() * a.length)], on = l => l.length ? l.reduce((o, k) => (o[k] = 1, o), {}) : undefined;
function random(G, s) { const mv = PP.validMoves(G, s).filter(m => m.t !== 'reroll' && m.t !== 'done'); if (G.q) return any(mv.length ? mv : PP.validMoves(G, s)); const t = {}; mv.forEach(m => { const k = m.t === 'play' ? 'play' : m.a; (t[k] = t[k] || []).push(m); }); return any(t[any(Object.keys(t))]); }
const lean = (want, p) => (G, s) => { const m = AI.choose(G, s, 'normal'); if (G.q || Math.random() > p) return m; const mv = PP.validMoves(G, s).filter(want); if (!mv.length) return m; return m.t === mv[0].t ? m : mv.sort((a, b) => a.t === 'play' ? PP.B[b.id].p - PP.B[a.id].p : 0)[0]; };
const PLAN = { eggs: lean(m => m.a === 'eggs', .5), cards: lean(m => m.a === 'cards', .4), play: lean(m => m.t === 'play', 1), food: lean(m => m.a === 'food', .4),
  nectar: (G, s) => { const m = AI.choose(G, s, 'normal'), mv = PP.validMoves(G, s), n = mv.find(y => y.f === 'nectar' && (y.t === 'die' || y.t === 'bonus')); if (n) return n; if (m.t === 'play') { const a = mv.filter(y => y.t === 'play' && y.id === m.id && y.h === m.h && y.over === m.over && y.pay && y.pay.nectar).sort((x, y) => y.pay.nectar - x.pay.nectar)[0]; if (a && !(a.eggs && !m.eggs)) return Object.assign({}, m, { pay: a.pay }); } return m; } };
function duel(pol, lvl, box) {
  let w = 0, mar = 0, sum = 0, opp = 0;
  for (let g = 0; g < N; g++) {
    seed = 1000 + g * 7919; const st = [{ name: 'Me', kind: 'human' }, { name: 'Pc', kind: 'ai', lvl }]; if (g % 2) st.reverse();
    const G = PP.newGame({ seats: st, seed: 5000 + g, box: on(box) }); let k = 0;
    while (G.phase !== 'over' && k++ < 6000) { const s = PP.sideToAct(G), me = G.pl[s].name === 'Me', m = me ? (G.q && G.q.h === 'setup' ? AI.setup(G, s) : pol(G, s)) : AI.choose(G, s, lvl), r = PP.performMove(G, m, s); if (!r.ok) throw new Error('illegal ' + JSON.stringify(m) + ' ' + r.err); }
    const a = G.pl.findIndex(p => p.name === 'Me'), d = G.final[a].total - G.final[1 - a].total; if (d > 0) w++; mar += d; sum += G.final[a].total; opp += G.final[1 - a].total;
  }
  return { win: Math.round(100 * w / N), mar: mar / N, avg: (sum / N).toFixed(1), opp: (opp / N).toFixed(1) };
}
const r = duel(random, 'easy', BX), h = duel((G, s) => AI.hint(G, s), 'easy', BX), hn = duel((G, s) => AI.hint(G, s), 'normal', BX); let bad = r.win >= 10 || h.win >= 60, out = [];
if (BX.length) Object.keys(PLAN).forEach(k => { const a = duel(PLAN[k], 'normal', BX).mar, b = k === 'nectar' ? 0 : duel(PLAN[k], 'normal', []).mar, d = a - b; if (d > 15) bad = 1; out.push(k + ' ' + (d >= 0 ? '+' : '') + d.toFixed(1)); });
console.log(`${bad ? 'FAIL' : 'PASS'} box-gate ${BX.join('+') || 'base'}, ${N} games each: random beats easy ${r.win}% (${r.avg}:${r.opp}), hint beats easy ${h.win}% (${h.avg}:${h.opp}), hint beats normal ${hn.win}% (${hn.avg}:${hn.opp})${out.length ? '; plans gain ' + out.join(', ') : ''}`);
process.exit(bad ? 1 : 0);

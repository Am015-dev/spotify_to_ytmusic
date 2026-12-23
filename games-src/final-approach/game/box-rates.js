// Landing rates of every flight, 40 games each: random legal play, easy, normal, hard crews.   node box-rates.js <base|x1|x2|x3> <random|easy|normal|hard> [games] [part/of]     (normal and hard are slow: run parts side by side)
const T = require('./tlib.js'); require('./src/ai.js'); const { FA, D } = T; FA.AI.NMC.ms = 0; FA.AI.HMC.ms = 0;
const [box, lv, n, part] = process.argv.slice(2), N = +n || 40, [pi, pn] = (part || '0/1').split('/').map(Number), F = (box === 'base' ? D.scenarios : FA.BOXES.find(b => b.id === box).scenarios).filter((s, i) => i % pn === pi); let W = 0, all = 0; const out = [];
for (const s of F) { let w = 0; for (let i = 0; i < N; i++) { let r = (i * 7919 + s.id.charCodeAt(2) * 131 + 17) >>> 0; const rnd = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; };
  const G = FA.newGame({ scenario: s.id, seed: 5000 + i, abil: ['mastery', 'control'].slice(0, s.ab) }); let k = 0;
  while (!G.result && k++ < 900) { const q = FA.pending(G)[0], mv = lv === 'random' ? FA.validMoves(G, q) : null, m = mv ? mv[Math.floor(rnd() * mv.length)] : FA.AI.move(G, q, lv, { rand: rnd }), a = FA.performMove(G, m, q); if (!a.ok) throw new Error(s.id + ' ' + a.error); }
  if (G.result.win) w++; } W += w; all += N; out.push(s.id + ' ' + w); }
console.log(box + ' ' + lv + ' ' + W + '/' + all + ' = ' + (100 * W / all).toFixed(1) + '%   ' + out.join(', '));

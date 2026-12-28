// Finds the moments of "Practise one rule": random play of real games up to a question of mine from which the rule can be shown in the same round, but not by most random answers. Writes them into src/practise.js.
const fs = require('fs'), F = __dirname + '/../src/practise.js'; global.CC_DATA = require('../src/data.js'); const E = require('../src/engine.js'), { RULES } = require(F), out = {};
let s = 5; const rnd = n => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return (s >>> 8) % n; };
for (const R of RULES) { let best = null; const t0 = Date.now();
  for (let seed = 1; Date.now() - t0 < 7000 && !(best && best.p > .3 && best.p < .65); seed++) {
    const opt = { mission: R.m, level: 'easy', cadets: ['okko', 'dorrit'], seed, sand: false }, g = E.newGame(opt);
    for (let n = 0; n < 130 && g.q && g.G.round < 6; n++) {
      const q = g.q; if (q.who === 0 && (R.at ? q.k === R.at && q.opts.some(o => o.boiler !== undefined) : q.k === 'place' && q.hand.length === 2 && g.G.round > 1)) {
        let ok = 0; const N = 30; for (let i = 0; i < N; i++) { const h = E.load({ opt, ans: g.ans.slice() }), r = h.G.round, z = {}; let a = h.log.length, hit = false; while (h.q && h.G.round === r && !hit) { E.answer(h, rnd(h.q.opts.length)); for (; a < h.log.length; a++) if (R.did(h.log[a], z)) { hit = true; break; } } ok += hit; }
        const p = ok / N; if (p > .05 && (!best || Math.abs(p - .45) < Math.abs(best.p - .45))) best = { p, opt, ans: g.ans.slice() }; if (best && best.p > .3 && best.p < .65) break; }
      E.answer(g, rnd(q.opts.length)); } }
  if (!best) { console.log(R.id, 'NOT FOUND'); process.exitCode = 1; continue; } console.log(R.id, 'random answers show it in', Math.round(best.p * 100) + ' %', 'seed', best.opt.seed, 'answers', best.ans.length); out[R.id] = { opt: best.opt, ans: best.ans }; }
fs.writeFileSync(F, fs.readFileSync(F, 'utf8').replace(/\/\*FOUND\*\/.*?\/\*END\*\//s, () => '/*FOUND*/' + JSON.stringify(out) + '/*END*/'));

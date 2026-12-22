// Is "lay a tile or stay" a real question? From the start of real turns, both answers are played to the end many times with fresh luck.
// node choice.js [part 0..3]   each part: 9 states, 24 games per answer
const fs = require('fs'), path = require('path'), E = require('./src/engine.js'), A = require('./src/ai.js'), src = fs.readFileSync(path.join(__dirname, 'src/ai.js'), 'utf8');
const lean = n => { const m = { exports: {} }; new Function('module', 'require', src.replace('1.5 + weak', n + ' + weak'))(m, r => require('./src/' + r.slice(2))); return m.exports; }, GO = lean(12), STAY = lean(-12), part = +process.argv[2] || 0;
let close = 0, go = 0, stay = 0, n = 0; const line = [];
for (let s = 0; s < 9; s++) { const G = E.newGame({ seed: 900 + part * 100 + s, lvl: 'normal' }); const stop = 3 + (s * 2) % 9; let i = 0; while (!G.over && i++ < 900 && !(G.turn >= stop && G.phase === 'hero' && !G.pend && !G.act.mv && !G.act.atk)) E.apply(G, A.think(G).m); if (G.over) continue;
  const run = B => { let w = 0; for (let k = 0; k < 24; k++) { const g = E.clone(G), t = g.turn; g.rng = k * 99991 + 7; for (const d of ['mon', 'encD', 'tr']) g[d].sort(() => { g.rng = Math.imul(g.rng, 48271) + 11 | 0; return g.rng; }); let j = 0; while (!g.over && j++ < 2500) E.apply(g, (g.turn === t && g.phase === 'hero' && !g.pend ? B : A).think(g).m); if (g.over && g.over.win) w++; } return 100 * w / 24; };
  const a = run(GO), b = run(STAY); n++; if (Math.abs(a - b) <= 12.5) close++; else if (a > b) go++; else stay++; line.push(Math.round(a) + '/' + Math.round(b)); }
console.log(`part ${part}: ${n} turns, close (12 points or less) ${close}, a tile is better ${go}, staying is better ${stay}   win % tile/stay: ${line.join(' ')}`);

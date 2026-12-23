// Every lit tile offers a walk whose planned drops are legal to the end, and the number the table shows before the last step is exactly what the walk gives.   node walks-test.js [games=8]
const fs = require('fs'), vm = require('vm'), path = require('path');
const C = { console, Math, Date, JSON, setTimeout, clearTimeout, window: {}, document: {} }; vm.createContext(C); const rd = f => fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8');
const src = rd('control'), take = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error(a + ' not found'); return src.slice(i, j); };
const ctl = take('function walkDrop(', 'function tellWalk(') + take('function autoMove(', 'const held=');
vm.runInContext(['data', 'djinns', 'engine', 'ai'].map(rd).join('\n') + '\nconst me=()=>P(G.cur);\n' + ctl + `
  let sd = 1; const R = n => (sd = (sd * 1103515245 + 12345) & 0x7fffffff, (sd >>> 9) % n);
  // the turn as it is played: steps without a choice run by themselves, every offer is declined
  const finishTurn = () => { for (let k = 0; k < 9 && G.phase === 'turn' && G.step !== 'sell' && !G.over; k++) { const v = validMoves(), m = autoMove() || v.find(x => x.skip) || v.find(x => x.none) || v.find(x => x.act === G.step); if (!m || !performMove(m).success) { globalThis.why = G.step + ' ' + (G.q ? G.q.title : '') + JSON.stringify(v.slice(0, 5)); return false; } } return true; };
  const compare = (o, last, t0, r) => {
    if (!last) return 'no answer for a legal last step';
    if (!last.sure) { r.open++; return ''; }
    r.nums++; if (last.pts) r.move++; const p = me(); if (!finishTurn()) return 'a sure walk stops at a choice: ' + o.c + ' on ' + last.k + ', ' + globalThis.why;
    const d = scoreOf(p).total - t0; return d === last.pts ? '' : 'shown ' + last.pts + ', gave ' + d + ': ' + last.n + ' ' + o.c + ' on ' + last.k; };
  globalThis.run = (seed, ex) => { UI.sim = 1; sd = seed + 1; setSeed(seed); newGame({ np: 2, mode: 'ai', ex }); let n = 0; const r = { w: 0, nums: 0, open: 0, move: 0 }, bad = [];
    while (!G.over && n++ < 3000) {
      if (G.phase === 'turn' && G.step === 'move' && !G.move) for (const s of legalStarts()) {
        const L = outcomes(s, G.board[s].m.length > 6 ? 4000 : 20000); if (!L.length) bad.push('no walk from a lit tile, round ' + G.round);
        for (const o of L) { r.w++; const keep = JSON.stringify(G), num = !R(6); let ok = performMove({ act: 'start', tile: s }).success, last = null, t0 = 0;
          for (let k = 1; ok && k < o.path.length; k++) { if (num && k === o.path.length - 1) { last = foresee(o); t0 = scoreOf(me()).total; } ok = performMove({ act: 'step', tile: o.path[k], c: walkDrop(o, k, G.move.hand) }).success; }
          if (!ok || G.act.color !== o.c || G.act.tile !== o.e) bad.push('a planned walk is not legal, round ' + G.round); else if (num) { const x = compare(o, last, t0, r); if (x) bad.push(x); }
          G = JSON.parse(keep); } }
      const m = aiMove(sideToAct()); if (!m || !performMove(m).success) { bad.push('stuck'); break; } } return Object.assign(r, { bad: [...new Set(bad)] }); };`, C);
const t = { w: 0, nums: 0, open: 0, move: 0 }, bad = [];
for (let i = 0; i < (+process.argv[2] || 8); i++) { const r = C.run(i * 97 + 3, [{}, { thieves: true, promos: true }, { artisans: true, sultan: true }][i % 3]); for (const k in t) t[k] += r[k]; bad.push(...r.bad); }
console.log(`${t.w} walks checked; ${t.nums} numbers compared with what the walk gave (${t.move} not zero), ${t.open} walks without a number because a choice is open; ${bad.length} problems`);
[...new Set(bad)].slice(0, 20).forEach(b => console.log(' - ' + b)); process.exit(bad.length || t.nums < 1500 ? 1 : 0);

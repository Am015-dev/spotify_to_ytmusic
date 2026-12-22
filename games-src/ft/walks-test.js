// Every tile that is lit for lifting must offer at least one walk, and the drops the page plans for it must be legal to the end.   node walks-test.js [games=12]
const fs = require('fs'), vm = require('vm'), path = require('path');
const C = { console, Math, Date, JSON, setTimeout, clearTimeout, window: {}, document: {} }; vm.createContext(C); const rd = f => fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8');
const ctl = rd('control').split('\n').filter(l => /^function walkDrop\(/.test(l)).join('\n'); if (!ctl) throw new Error('walkDrop not found');
vm.runInContext(['data', 'djinns', 'engine', 'ai'].map(rd).join('\n') + '\n' + ctl + `
  globalThis.run = (seed, ex) => { UI.sim = 1; setSeed(seed); newGame({ np: 2, mode: 'ai', ex }); let n = 0, w = 0; const bad = [];
    while (!G.over && n++ < 3000) { if (G.phase === 'turn' && G.step === 'move' && !G.move) for (const s of legalStarts()) { const L = outcomes(s, G.board[s].m.length > 6 ? 4000 : 20000); if (!L.length) bad.push('no walk from a lit tile, round ' + G.round);
        for (const o of L) { w++; const keep = JSON.stringify(G); let ok = performMove({ act: 'start', tile: s }).success; for (let k = 1; ok && k < o.path.length; k++) ok = performMove({ act: 'step', tile: o.path[k], c: walkDrop(o, k, G.move.hand) }).success; if (!ok || G.act.color !== o.c || G.act.tile !== o.e) bad.push('a planned walk is not legal, round ' + G.round); G = JSON.parse(keep); } }
      const m = aiMove(sideToAct()); if (!m || !performMove(m).success) { bad.push('stuck'); break; } } return { w, bad: [...new Set(bad)] }; };`, C);
let w = 0, bad = []; for (let i = 0; i < (+process.argv[2] || 12); i++) { const r = C.run(i * 97 + 3, i % 3 === 2 ? { artisans: true, sultan: true } : {}); w += r.w; bad.push(...r.bad); }
console.log(w + ' walks checked, ' + bad.length + ' problems'); [...new Set(bad)].forEach(b => console.log(' - ' + b)); process.exit(bad.length || w < 1000 ? 1 : 0);

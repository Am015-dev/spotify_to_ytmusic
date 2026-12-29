// How often a round has its mishap and what it says: node qa/mishap-test.js [games]. Also the laws of the line: a verb first, at most 7 words.
const fs = require('fs'), vm = require('vm'), path = require('path'), D = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), E = require('../engine.js'), AI = require('../ai.js');
const X = vm.createContext({ CREngine: E, ART: { S: {}, src: () => '' }, console }); for (const f of ['model', 'words', 'mishap']) vm.runInContext(rd('src/' + f + '.js') + `;globalThis.${{ model: 'SHOW', words: 'SAY', mishap: 'OOPS' }[f]}=${{ model: 'SHOW', words: 'SAY', mishap: 'OOPS' }[f]}`, X);
const { SHOW, SAY, OOPS } = X, n = +process.argv[2] || 60, kinds = {}, lines = new Set(), bad = new Set(), score = []; let rounds = 0, none = 0, beats = 0, mine = 0;
for (let g = 0; g < n; g++) {
  const seats = [3, 4, 5, 6, 2, 4][g % 6], G = E.newGame({ seats, seed: 100 + g }); G.ev.splice(0); const V = SHOW.from(G), me = i => G.b[i].seat === 0; SAY.set(V, me); OOPS.start(V, me); let top = 0;
  while (G.phase !== 'over') {
    const s = E.toMove(G); E.act(G, s, AI.choose(E.view(G, s), 'normal', G.rng)); const ev = G.ev.splice(0);
    for (let i = 0; i < ev.length; i++) { const L = [ev[i]]; while (['slide', 'flee', 'ticket'].includes(ev[i].e) && ev[i + 1] && ev[i + 1].e === ev[i].e && ev[i + 1].why === ev[i].why) L.push(ev[++i]);
      const e = L[0]; if (e.e === 'play') continue; if (e.e === 'round') { if (e.n > 1) { rounds++; const m = OOPS.best(); if (!m || m.score < 3) none++; else { score.push(m.score); if (me(m.to)) mine++; const k = m.head.replace(/\b(You|you|your|Hush|Ledger|Dimple|Quickpaw|Upshot|Kickback)('s)?\b/g, 'X'); kinds[k] = (kinds[k] || 0) + 1; } } OOPS.round(); top = 0; }
      OOPS.swept(L); for (const x of L) { const m = OOPS.see(x); if (m && m.score >= 6 && m.score > top) { beats++; top = m.score; } } const t = SAY.event(L) || ''; if (e.oops) lines.add(t); if (t && (t.split(' ').length > 7 || !/^([A-Z][a-z]+|\d)/.test(t))) bad.add(t); L.forEach(x => SHOW.apply(V, x, G)); }
  }
}
console.log(`${n} games, ${rounds} rounds: ${none} without a mishap, ${(beats / rounds).toFixed(2)} great beats a round, ${mine} are mine`); console.log(Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(k => k[1] + '  ' + k[0]).join('\n')); console.log([...lines].slice(0, 40).join('\n')); console.log('too long: ' + ([...bad].join(' / ') || 'none')); process.exit(bad.size ? 1 : 0);

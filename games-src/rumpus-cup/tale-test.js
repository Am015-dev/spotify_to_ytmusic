// The told match must end in the engine's own table: whole cups with random and careful seats, every match, every event has a line. node tale-test.js [cups]
const E = require('./engine.js'), A = require('./ai.js'), T = require('./src/tale.js'), M = require('./src/teams.js'), J = JSON.stringify; let n = 0, bad = 0, lines = 0, long = '', kinds = {};
const say = (w, m) => { if (bad++ < 8) console.log('FAILED', w, m); };
for (let g = 0; g < (+process.argv[2] || 60); g++) {
  const seats = g % 8 + 1, G = E.newGame({ seats, seed: 900 + g, robot: { level: seats > 1 ? g % 3 + 1 : g % 5 + 1 } }), ids = M.seats(G, g); let i = 0, seen = new Set();
  if (new Set(ids).size !== ids.length) say('teams', J(ids));
  while (G.phase !== 'over') {
    for (const s of E.toAct(G)) { const L = E.legal(G, s); if (!L.length) continue; let r = (Math.imul(++i * 7919 + g, 2654435761) >>> 0) / 4294967296; const p = L.filter(x => x.a !== 'swap' && (x.a !== 'cut' || r < .3)); E.act(G, s, (p.length ? p : L)[Math.floor(r * 997) % (p.length || L.length)]); if (G.phase === 'draft' && i > 9e4) throw new Error('endless'); }
    for (const m of G.m) if (m.over && !seen.has(m)) { seen.add(m); n++; const id = c => G.k[c], nm = c => E.K[id(c)].name, me = n % 2, ev = T.prepare(T.flip(m.ev.map(e => ({ ...e })), me)), t = T.at(ev, ev.length - 1, nm);
      for (const s of [0, 1]) { const q = me ? 1 - s : s; if (t.left[s] !== m.deck[q].length) say('left', [t.left[s], m.deck[q].length]); if (J(t.bench[s].map(b => [b.n, b.c.slice().sort()])) !== J(m.bench[q].map(b => [b.n, b.c.slice().sort()]))) say('bench', J([t.bench[s], m.bench[q]])); if (J(t.home[s].slice().sort()) !== J(m.home[q].slice().sort())) say('home', ''); }
      ev.forEach((e, j) => { kinds[e.e] = 1; for (const L of ['', 'The Cobwebs']) { const w = T.words(ev, j, id, 'Boiling Point', L); lines++; if (!w && e.e !== 'knock' && !(e.e === 'play' && e.how !== 'open') || /undefined|null|NaN/.test(w)) say('line', J([w, e])); if (w.length > long.length) long = w; } }); const w = T.reason(ev, id, 'Boiling Point'); if (/undefined|null/.test(w)) say('reason', w); }
  }
}
console.log(n + ' matches, ' + lines + ' lines, ' + bad + ' failed; kinds: ' + Object.keys(kinds).join(' ') + '\nlongest: ' + long); process.exit(bad ? 1 : 0);

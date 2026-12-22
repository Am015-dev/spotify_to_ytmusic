// Pins the present turn order (reveal, move, reactions in any order, slipstream, corners, discard, draw): plays 60 seeded races and compares every event,
// plan and final state with golden.json, so that a change of the rules is always seen. Run: node golden-test.js     (--write only when a rule changes on purpose)
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const X = vm.createContext({ console, Math, Date, JSON });
['data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const FILE = path.join(__dirname, 'golden.json'), out = {};
for (let i = 0; i < 60; i++) {
  const o = { track: ['sunline', 'hairpin', 'harbour', 'practice'][i % 4], laps: 1 + (i % 2), n: 2 + (i % 5), humans: i % 3 === 0 ? 1 : 0, seed: 100 + i, diff: ['easy', 'normal', 'hard'][i % 3], sup: i % 2 === 0 };
  const G = X.newGame(o), h = crypto.createHash('sha1'); let g = 0;
  while (!G.over && g++ < 3000) {
    if (G.phase === 'plan') { X.commitRivals(G); G.cars.forEach(c => { if (!c.plan && !c.fin) c.plan = X.aiPlan(G, c); }); h.update(JSON.stringify(G.cars.map(c => c.plan))); X.startResolve(G); continue; }
    h.update(JSON.stringify(G.pend ? X.slipChoice(G, !!(G.rs & 1)) : X.resolveNext(G)));
  }
  h.update(JSON.stringify([G.rank, G.round, G.rs, G.cars.map(c => [c.pos, c.eng, c.gear, c.hand, c.deck, c.disc, c.stats])]));
  out[i] = (G.over ? '' : 'STUCK ') + h.digest('hex').slice(0, 16);
}
if (process.argv.includes('--write')) { fs.writeFileSync(FILE, JSON.stringify(out)); console.log('written'); process.exit(0); }
const was = JSON.parse(fs.readFileSync(FILE, 'utf8')), diff = Object.keys(out).filter(k => out[k] !== was[k]);
console.log(diff.length ? 'FAIL golden-test: races changed: ' + diff.join(' ') : 'PASS golden-test: 60 races unchanged'); process.exit(diff.length ? 1 : 0);

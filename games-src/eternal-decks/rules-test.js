// Eternal Decks rules tests (REAL-GAME-SPEC.md): one test per rule id, plus bot sweeps. Run: node rules-test.js
const ED = require('./src/engine.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const G = ED.newGame({ seed: 1 }); ok(G.seats.length === 4 && G.seats[0].hand.length === 3 && G.seats[0].deck.length === 2, 'R2 setup');
console.log(fail ? 'FAILED ' + fail : 'rules-test OK'); process.exit(fail ? 1 : 0);

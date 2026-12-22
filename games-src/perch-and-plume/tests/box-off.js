// All switches off = the game without boxes, move for move; and saves made before the boxes existed (old-saves.json) still play to their end.   node tests/box-off.js
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), fs = require('fs'), path = require('path'); let bad = 0, seed = 1; const say = m => { bad++; console.log('  ' + m); };
Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const step = G => { const s = PP.sideToAct(G), m = G.pl[s].auto ? PP.validMoves(G, s)[0] : AI.choose(G, s, 'normal'), r = PP.performMove(G, m, s); if (!r.ok) throw new Error(r.err + ' ' + JSON.stringify(m)); };
const run = box => { seed = 7; const G = PP.newGame({ seats: [{ name: 'A', kind: 'ai', lvl: 'normal' }, { name: 'B', kind: 'ai', lvl: 'normal' }], seed: 9, box }), l = []; let k = 0; while (G.phase !== 'over' && k++ < 5000) { step(G); l.push(JSON.stringify(G)); } return l; };
const a = run(undefined), b = run(Object.keys(PP.DATAX).reduce((o, k) => (o[k] = 0, o), { mats: 0 })); if (a.join() !== b.join()) say('switched off differs from no boxes at move ' + a.findIndex((x, i) => x !== b[i]));
if (/"box"|"nec"|"nectar":[1-9]|"rodent":\d+,"nectar"/.test(a[a.length - 1])) say('a box thing is in the state');
JSON.parse(fs.readFileSync(path.join(__dirname, 'old-saves.json'), 'utf8')).forEach((G, i) => { let k = 0; try { while (G.phase !== 'over' && k++ < 5000) { step(G); const v = PP.checkInvariants(G); if (v.length) throw new Error(v[0]); } if (!G.final || !(G.final[0].total > 0)) throw new Error('no result'); } catch (e) { say('old save ' + i + ': ' + e.message); } });
console.log((bad ? 'FAIL' : 'PASS') + ' box-off: ' + a.length + ' moves the same, 3 old saves played to the end'); process.exit(bad ? 1 : 0);

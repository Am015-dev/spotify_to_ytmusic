// With every switch off the game is move for move the game from before the later boxes (commit BASE): same seeds, two engines, every log line and result compared.
// Only the line about the roll for the first turn is new. Games in which a card with a corrected book rule turns up (Copycat Gland: copies tokens too) are counted apart.
// node same-test.js [games] [first]
const vm = require('vm'), fs = require('fs'), path = require('path'), cp = require('child_process');
const BASE = '2f7926e2', N = +process.argv[2] || 60, G0 = +process.argv[3] || 0;
const pre = `var ANIM=0,AIDELAY=0,DEFN=4,DEFX='base',DEFEVO=false,YA=3,YB=0,MBT=8,DEFLV='normal',LVMIX=null,DEFEX=null;const SAVE='x';
const FACES=['1','2','3','E','C','H'];const MONS=[0,1,2,3,4,5,6,7,8].map(i=>({n:'M'+i}));function render(){};function sfx(){};function snd(){};`;
function eng(files, read) {
  const Q = [], ctx = vm.createContext({ console, setTimeout: f => { Q.push(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, localStorage: { setItem() {}, getItem() { return null; } }, document: { addEventListener() {}, getElementById: () => null }, window: {} });
  vm.runInContext(pre + files.map(read).join('\n') + '\nfunction schedule(){};aiWait=()=>false;', ctx); return { Q, S: x => vm.runInContext(x, ctx) };
}
const old = eng(['data.js', 'engine.js', 'exp.js', 'ai.js'], f => cp.execSync(`git show ${BASE}:./${f}`, { cwd: __dirname, maxBuffer: 1e8 }).toString());
const now = eng(['data.js', 'box-data.js', 'engine.js', 'exp.js', 'boxes.js', 'late.js', 'ai.js'], f => fs.readFileSync(path.join(__dirname, f), 'utf8'));
function play(e, g) {
  e.Q.length = 0; const n = 2 + g % 5;
  e.S(`UI.n=${n};UI.ex={};UI.evo=false;UI.xp='base';UI.lvl='${g % 6 === 5 && n < 4 ? 'hard' : g % 3 ? 'normal' : 'easy'}';setSeed(${3000 + g});newGame('ai')`);
  for (let k = 0; k < 9000 && !e.S('!!G.winner'); k++) { if (e.Q.length) { e.Q.shift()(); continue; } e.S('UI.busy=false;UI.pending=false;aiStep()'); }
  return { mimic: e.S(`G.log.some(l=>/Copycat Gland/.test(l.t))`), log: e.S(`G.log.map(l=>l.s+'|'+l.t).filter(t=>!/^-1\\|Roll for the first turn/.test(t)).join('\\n')`), end: e.S(`JSON.stringify([G.winner,G.turn,G.pl.map(p=>[p.hp,p.vp,p.en,p.cards])])`) };
}
let same = 0, apart = 0, bad = 0;
for (let g = G0; g < G0 + N; g++) { const a = play(old, g), b = play(now, g); if (a.log === b.log && a.end === b.end) same++; else if (a.mimic || b.mimic) apart++; else { bad++; const A = a.log.split('\n').reverse(), B = b.log.split('\n').reverse(), k = A.findIndex((x, i) => x !== B[i]); console.log('DIFFERENT game', g, 'line', k, '\n  before:', A[k], '\n  now:   ', B[k]); } }
console.log(`${bad ? 'FAIL' : 'PASS'} same-test: ${same} of ${N} games move for move the same, ${apart} differ with a Copycat Gland (book rule corrected), ${bad} differ without a reason`); process.exit(bad ? 1 : 0);

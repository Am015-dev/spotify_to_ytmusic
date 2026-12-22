// Is the default rival fair? node fair-sim.js [games] [level] [monsters] [switch+switch, xp for Brainjack]: random legal play and "always the hint" in seat 0 against computer monsters (PLAYBOOK 3.13: random under 10 %, hint under 60 %)
const vm = require('vm'), fs = require('fs'), path = require('path'), N = +process.argv[2] || 200, LV = process.argv[3] || 'normal', M = +process.argv[4] || 4, X = (process.argv[5] || '').split('+').filter(Boolean), EX = JSON.stringify(Object.fromEntries(X.filter(k => k !== 'xp').map(k => [k, true])));
const cut = (f, a, b) => { const s = fs.readFileSync(path.join(__dirname, f), 'utf8'), i = s.indexOf(a); return s.slice(i, s.indexOf(b, i)); };
const src = `var ANIM=0,AIDELAY=0,DEFN=4,DEFX='base',DEFEVO=false,YA=3,YB=0,MBT=8,DEFLV='normal',LVMIX=null,DEFEX=null,Y_=false;const SAVE='x';
const FACES=['1','2','3','E','C','H'];const MONS=[0,1,2,3,4,5,6,7,8].map(i=>({n:'M'+i}));function render(){};function sfx(){};function snd(){};` + ['data.js', 'box-data.js', 'engine.js', 'exp.js', 'boxes.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n')
  + '\nfunction schedule(){};aiWait=()=>false;\n' + cut('ui.js', 'function suggestMask', '\n') + '\n' + cut('ui.js', 'function suggestCard', '\n');
for (const who of ['random', 'hint']) {
  const Q = [], ctx = vm.createContext({ console, WHO: who, setTimeout: f => { Q.push(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, localStorage: { setItem() {}, getItem() { return null; } }, document: { addEventListener() {}, getElementById: () => null }, window: {} });
  vm.runInContext(src, ctx); const S = x => vm.runInContext(x, ctx); let win = 0, end = 0;
  S(`function seat0(){const p=cur(),R=WHO==='random',r=n=>Math.floor(Math.random()*n);
    if(G.phase==='roll'){if(G.rolls>0&&(R?r(3):!suggestMask(p).every(x=>x))){const m=R?G.dice.map(()=>r(2)>0):suggestMask(p);G.dice.forEach((d,k)=>d.k=!!m[k]);if(!G.dice.every(d=>d.k)){doReroll('roll');return}}resolve();return}
    const can=G.market.map((_,k)=>k).filter(k=>canBuy(p,k)),k=R?(can.length&&r(2)?can[r(can.length)]:-1):suggestCard(p);if(k>=0&&canBuy(p,k))buy(k);else endTurn()}`);
  for (let g = 0; g < N; g++) { Q.length = 0; S(`UI.n=${M};UI.ex=${EX};UI.evo=${X.includes('evo')};UI.xp='${X.includes('xp') ? 'trial' : 'base'}';UI.lvl='${LV}';setSeed(${g + 1});newGame('ai');G.pl[0].human=true`);
    for (let k = 0; k < 9000 && !S('!!G.winner'); k++) { if (Q.length) { Q.shift()(); continue; }
      if (S('!!UI.choice')) { S(`(()=>{const c=UI.choice;UI.choice=null;const o=c.options;let k=WHO==='random'&&c.who===0?o[Math.floor(Math.random()*o.length)].k:c.ai?c.ai():((o.find(x=>x.rec||/Recommended/.test(x.d||''))||o[0]).k);if(!o.some(x=>x.k===k))k=o[0].k;c.cb(k)})()`); continue; }
      S('UI.busy=false;UI.pending=false;if(cur().human)seat0();else aiStep()'); }
    if (S('!!G.winner')) end++; if (S('G.winner') === 'P1') win++; }
  console.log(`${who}: wins ${(100 * win / N).toFixed(1)} % of ${end}/${N} games against ${M - 1} ${LV}${X.length ? ' with ' + X.join('+') : ''}`);
}

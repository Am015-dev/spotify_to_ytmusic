// The two-monster variant, reactions a person picks, dice order when it matters; then full computer games with every mix of extras.
// node variant-test.js [games] [first]; all the boxes: box-games.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const pre = `var ANIM=0,AIDELAY=0,DEFN=4,DEFX='base',DEFEVO=false,YA=3,YB=0,MBT=8,DEFLV='normal',LVMIX=null,DEFEX=null,Y_=false;const SAVE='x';
const FACES=['1','2','3','E','C','H'];const MONS=[0,1,2,3,4,5,6,7,8].map(i=>({n:'M'+i}));function render(){};function sfx(){};function snd(){};`;
const Q = [], src = pre + ['data.js', 'box-data.js', 'engine.js', 'exp.js', 'boxes.js', 'late.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\nfunction schedule(){};aiWait=()=>false;';
const ctx = vm.createContext({ console, setTimeout: f => { Q.push(f); return 0; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, localStorage: { setItem() {}, getItem() { return null; } }, document: { addEventListener() {}, getElementById: () => null }, window: {}, Math });
vm.runInContext(src, ctx); const S = x => vm.runInContext(x, ctx);
let pass = 0, fail = 0; const T = (n, ok, i) => { ok ? pass++ : fail++; if (!ok || process.env.V) console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + JSON.stringify(i))); };
const start = (n, ex) => S(`UI.n=${n};UI.ex=${JSON.stringify(ex)};setSeed(7);newGame('ai');G.pl.forEach(p=>{p.hp=10;p.vp=0;p.en=0;p.cards=[];p.tok={};p.hand=[];p.evo=[]});G.city=-1;G.bay=-1;G.active=0;G.home=0;HITS=[];PENDING=[];G.pl[0].human=true;UI.choice=null`);
const P0 = () => S('({hp:G.pl[0].hp,vp:G.pl[0].vp,en:G.pl[0].en})');
// ---- the printed two-monster variant
start(2, { duo: true }); S('enterCity(G.pl[0])'); T('two monsters: entering gives 1 energy, no star', P0().vp === 0 && P0().en === 1, P0());
S('startEffects(G.pl[0])'); T('two monsters: starting there gives 1 energy, no star', P0().vp === 0 && P0().en === 2, P0());
start(2, {}); S('enterCity(G.pl[0]);startEffects(G.pl[0])'); T('switch off: 1 star and 2 stars', P0().vp === 3 && P0().en === 0, P0());
start(3, { duo: true }); S('enterCity(G.pl[0]);startEffects(G.pl[0])'); T('three monsters: the variant never counts', P0().vp === 3 && P0().en === 0, P0());
// ---- reactions: poison at the end of my turn, wings in hand
const wing = () => { start(3, {}); S(`G.pl[0].cards=['wings'];G.pl[0].en=4;G.pl[0].tok.poison=3;G.phase='buy';G.tf.lost={};endTurn()`); };
wing(); T('poison at the end of my turn: I am asked about my wings', S('!!(UI.choice&&UI.choice.title==="You are about to lose hearts"&&UI.choice.options.some(o=>o.k==="wings"))'), S('UI.choice&&UI.choice.title')); T('nothing is lost before I answer', P0().hp === 10, P0());
S(`{const c=UI.choice;UI.choice=null;c.cb('wings')}`); T('wings: 2 energy, no heart lost', P0().hp === 10 && P0().en === 2, P0()); T('the next monster is on turn', S('G.active') === 1, S('G.active'));
wing(); S(`{const c=UI.choice;UI.choice=null;c.cb('take')}`); T('take it: 3 hearts lost, energy kept', P0().hp === 7 && P0().en === 4, P0()); T('the turn goes on', S('G.active') === 1);
wing(); S(`G.pl[0].hp=3`); S(`{const c=UI.choice;UI.choice=null;c.cb('take')}`); T('a deadly loss knocks me out', !S('G.pl[0].alive'));
start(3, {}); S(`G.pl[0].cards=[];G.pl[0].tok.poison=2;G.phase='buy';endTurn()`); T('no reaction in hand: no question', !S('UI.choice') && P0().hp === 8, P0());
start(3, {}); S(`G.pl[0].human=false;G.pl[0].cards=['wings'];G.pl[0].en=4;G.pl[0].tok.poison=1;G.phase='buy';endTurn()`); T('a computer is never asked', !S('UI.choice'));
// ---- dice order: asked when a monster I hit can strike back
const dice = cards => { start(3, {}); S(`G.city=1;G.pl[0].hp=5;G.pl[1].cards=${JSON.stringify(cards)};UI.order='auto';G.phase='roll';G.rolls=0;G.dice=['H','H','C','C','3','2'].map(x=>({f:x,k:true}));resolve()`); return S('UI.choice&&UI.choice.title'); };
const poison = S(`Object.keys(CARDS).find(k=>CARDS[k].t==='C'&&(CARDS[k].kws||[]).includes('Poison'))`);
T('a rival with a striking card: I pick hearts or claws first', dice([poison]) === 'Dice order', poison); T('a plain rival: no question', dice([]) !== 'Dice order');
// ---- full games: no error, no stuck game. node variant-test.js [games] [first]
const N = process.argv[2] === undefined ? 60 : +process.argv[2], off = +process.argv[3] || 0, by = {}, t0 = Date.now(); let done = 0;
for (let g = off; g < off + N; g++) {
  const n = g % 2 ? 2 : 2 + g / 2 % 5, ex = { duo: g % 4 < 3, cult: g % 3 === 1, tower: g % 5 === 1, bers: g % 5 === 2, wick: g % 4 === 1, cost: g % 6 === 2, curse: g % 7 === 3 }; let k = 0, err = ''; Q.length = 0;
  try {
    S(`UI.n=${n};UI.ex=${JSON.stringify(ex)};UI.evo=${g % 3 === 0};UI.xp='${['base', 'trial', 'exp'][g % 3]}';UI.lvl='${g % 10 === 2 ? 'hard' : g % 3 ? 'normal' : 'easy'}';UI.order='${g % 2 ? 'ask' : 'auto'}';setSeed(${900 + g});newGame('ai');G.pl[0].human=${g % 5 < 2}`);   // seat 1 is often a person: every question is really asked, and answered by the computer's pick
    for (; k < 8000 && !S('!!G.winner'); k++) {
      if (Q.length) { Q.shift()(); continue; }
      if (S('!!UI.choice')) { S(`(()=>{const c=UI.choice;UI.choice=null;let k=c.ai?c.ai():c.options[0].k;if(!c.options.some(o=>o.k===k))k=c.options[0].k;c.cb(k)})()`); continue; }
      S('UI.busy=false;UI.pending=false;if(cur().human){G.phase==="roll"?aiRollStep(cur()):aiBuyStep(cur())}else aiStep()');
    }
  } catch (e) { err = String(e.stack).slice(0, 400); }
  if (!err && S('!!G.winner')) done++; else console.log('NOT ENDED', g, n, JSON.stringify(ex), err, k);
  if (n === 2) { const m = ex.duo ? 'variant' : 'normal'; by[m] = by[m] || [0, 0]; by[m][0]++; by[m][1] += S('G.turn'); }
}
T('every game ends', done === N, done + '/' + N);
console.log(`${fail ? 'FAIL' : 'PASS'} variant-test ${pass} ok, ${fail} failed; ${done}/${N} games ended; two-monster rounds: ` + Object.keys(by).map(m => m + ' ' + (by[m][1] / by[m][0]).toFixed(1)).join(', ') + `; ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(fail ? 1 : 0);

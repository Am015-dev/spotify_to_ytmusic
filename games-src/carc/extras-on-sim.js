// Every finished extra on by default. node extras-on-sim.js mix <np> <from> <to>  |  node extras-on-sim.js win <np> <games>
// mix: each switch alone, every pair, all on, all off and random mixes; invariants after every move. win: random play and the hint (normal computer) against easy.
const fs=require('fs'),vm=require('vm'),D=__dirname+'/game/src/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},get TT(){return TT},get SIDESEG(){return SIDESEG},get TSEG(){return TSEG},newGame,setSeed,performMove,validMoves,sideToAct,aiMove,checkInvariants,UI};';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
// START: boxes with a start of their own, never with a river or each other; ms (messages) has an open row
const K=['river','ic','tb','kr','wy','tw','ab','sp','hi','ci','sg','sk','sh','fe','cs','c2','ph','lb','go','fl','rb','mg','fr','tr','ri','si','lo','mo','m2','r2','r3','gi','tu','pl','sl','da','be','hf'],START=['sc','wr','cp','wf','fm'];let x=7;const r=n=>{x=(x*1103515245+12345)&0x7fffffff;return Math.floor(x/7)%n};
function play(on,np,seed,lv,first,check){const ex={abb:true};for(const k of K)ex[k]=on.includes(k);X.setSeed(seed);X.newGame({np,seats:Array(np).fill('ai'),lv:Array.from({length:np},(_,i)=>i===0&&first==='hint'?'normal':lv),draw:true,ex});
  let n=0;while(!X.G.over&&n++<6000){const s=X.sideToAct();let m;if(s===0&&first==='random'){const l=X.validMoves(s);m=l[r(l.length)]}else m=X.aiMove(s);const res=m&&X.performMove(m,s);if(!res||!res.success)throw new Error('move '+JSON.stringify([on,np,seed,m,res]));if(check){const v=X.checkInvariants();if(v.length)throw new Error(JSON.stringify([on,np,seed,v]))}}
  if(!X.G.over)throw new Error('stuck '+JSON.stringify([on,np,seed]));return X.G.over.win.length===1&&X.G.over.win[0]===0}
const [mode,np,a,b]=process.argv.slice(2);
if(mode==='win'){for(const who of ['random','hint']){let w=0;for(let i=0;i<+a;i++)if(play(K,+np,500+i*7,'easy',who,false))w++;console.log(np+'p',who,Math.round(100*w/a)+'% of',a)}}
else{const NR=K.filter(k=>k!=='river'&&k!=='r2'&&k!=='r3'),sets=[[],K,...START.map(q=>[...NR,q]),...K.map(k=>[k]),...START.map(q=>[q]),...START.flatMap(q=>NR.map(k=>[q,k])),...K.flatMap((k,i)=>K.slice(i+1).map(l=>[k,l]))];for(let i=0;i<100;i++)sets.push(K.filter(()=>r(2)));
  let g=0;for(let i=+a;i<Math.min(+b,sets.length);i++){const s=sets[i];if(+np===6&&!s.includes("ic"))continue;for(let k=0;k<(i<sets.length-100?1:2);k++){play(s,+np,3000+i*11+k+ +np,'easy',null,true);g++}}console.log(np+'p sets',a,'to',Math.min(+b,sets.length),':',g,'games, all ended, invariants clean')}

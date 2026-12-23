// The default extras (prism tiles, odd kilns): 40 games per player count for random play and for the hint, then every switch alone, every pair,
// all off, and 100 random mixes with 2 games each per player count, invariants after every move. node sim/extras-on.sim.js
'use strict';
const assert=require('node:assert');const {eng}=require('./harness');const e=eng();
function play(ex,np,seed,lv,me){e.rng.s=seed;e.setSeed(seed*31+1);e.newGame({np,ex:Object.assign({},ex),seats:Array(np).fill('ai'),lv:Array.from({length:np},(_,i)=>i===0&&me==='hint'?'normal':lv)});
  let n=0;while(!e.G.over&&n++<1500){const s=e.sideToAct();let m;if(s===0&&me==='random'){const ms=e.validMoves(0);m=ms[Math.floor(e.rng.s=(e.rng.s*48271)%2147483647)%ms.length]}else m=e.aiMove();
    const r=e.performMove(m);assert.ok(r.success,JSON.stringify([ex,np,seed,m,r.error]));assert.deepEqual(e.checkInvariants(),[],JSON.stringify([ex,np,seed,m]))}
  assert.ok(e.G.over,'stuck '+JSON.stringify([ex,np,seed]));return e.G.over.win.includes(0)&&e.G.over.win.length===1}
for(const [nm,ex] of [['default',{prism:true,kilns:'odd'}],['base',{}]])for(const np of [2,3,4]){const out=[];for(const me of ['random','hint']){let w=0;for(let i=0;i<40;i++)if(play(ex,np,1000+i*7+np,'easy',me))w++;out.push(me+' '+Math.round(w/.4)+'%')}console.log(nm,np+'p',out.join(', '))}
const K=['',  'odd','gold','mix','big'],GL=['','x2','bonus'];
const mk=(p,k,g)=>{const o={prism:!!p};if(k)o.kilns=k;if(g){o.glass=g;o.gray=true}return o};
const singles=[mk(0,'',''),mk(1,'',''),...K.slice(1).map(k=>mk(0,k,'')),mk(0,'','x2'),mk(0,'','bonus')];
const pairs=[...K.slice(1).map(k=>mk(1,k,'')),mk(1,'','x2'),mk(1,'','bonus'),...K.slice(1).flatMap(k=>GL.slice(1).map(g=>mk(0,k,g)))];
const all=K.slice(1).flatMap(k=>GL.slice(1).map(g=>mk(1,k,g)));
let n=0,x=5;const r=m=>{x=(x*1103515245+12345)&0x7fffffff;return Math.floor(x/7)%m};
for(const np of [2,3,4]){for(const ex of [...singles,...pairs,...all]){play(ex,np,77+np,'normal');n++}
  for(let i=0;i<100;i++){const ex=mk(r(2),K[r(5)],GL[r(3)]);if(!ex.glass&&!r(3))ex.gray=true;for(let k=0;k<2;k++){play(ex,np,5000+i*13+k*3+np,'normal');n++}}}
console.log('switch sets: singles',singles.length,'pairs',pairs.length,'all-on',all.length,'games',n,'all ended, invariants clean');

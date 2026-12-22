// exp-test.js: experimental checks for river, ic, tb sets and fresh() setup.
// Run: node games-src/carc/exp-test.js   -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,canPlace,legalPlacements,find,figsIn,finalScores,finish,TT,TSEG,UI,key,checkInvariants,startTurn,tilesLeft,symRots}';
function fresh(ex,np){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(5);X.UI.sim=1;X.newGame({np:np||2,mode:'ai',ex:ex||{}});return X}
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
function put(X,p,tid,x,y,r){const G=X.G;G.cur={p,t:id(X,tid),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='place';return X.performMove({act:'place',x,y,r},p)}
function play(X,p,tid,x,y,r,fig){const a=put(X,p,tid,x,y,r);if(!a.success)return a;const G=X.G;if(G.step==='fig'&&G.cur.p===p&&G.cur.k===X.key(x,y)){const b=X.performMove(fig?{act:'fig',k:fig.k,l:fig.l}:{act:'skip'},p);if(!b.success)return b}return a}
function fig(X,p,k,x,y,l){const T=X.G.tiles[X.key(x,y)];X.G.figs.push({p,k,s:T.s0+l});X.G.pl[p].sup[k]--}
const feat=(X,x,y,l)=>{const T=X.G.tiles[X.key(x,y)];return X.G.fd[X.find(T.s0+l)]};
let pass=0,fail=0;
function ok(cond,name){if(cond)pass++;else{fail++;console.log('FAIL '+name)}}
const sumC=(X,f)=>X.TT.filter(f).reduce((a,d)=>a+d.c,0);
// tiles of set river
{const X=fresh();
  ok(sumC(X,d=>d.set==='river')===12,'river tile count = 12');
  ok(X.TT.some(d=>d.set==='river'&&d.spring),'river set has a spring tile');
  ok(X.TT.some(d=>d.set==='river'&&d.lake),'river set has a lake tile');
}
// ic set
{const X=fresh();
  ok(sumC(X,d=>d.set==='ic')===18,'ic tile count = 18');
  ok(sumC(X,d=>d.set==='ic'&&d.R.some(r=>r.inn))===6,'ic tiles with R.inn = 6');
  ok(sumC(X,d=>d.set==='ic'&&d.C.some(c=>c.cat))===2,'ic tiles with C.cat = 2');
}
// tb set
{const X=fresh();
  ok(sumC(X,d=>d.set==='tb')===24,'tb tile count = 24');
  const sym=(s)=>sumC(X,d=>d.set==='tb'&&d.C.some(c=>c.g===s));
  ok(sym('wine')===9,'tb C.g wine = 9');
  ok(sym('grain')===6,'tb C.g grain = 6');
  ok(sym('cloth')===5,'tb C.g cloth = 5');
}
// fresh with ic/tb/abb
{const X=fresh({ic:true,tb:true,abb:true},6);
  ok(X.G.pl.every(p=>p.sup.f===7&&p.sup.big===1&&p.sup.bld===1&&p.sup.pig===1&&p.sup.abb===1),'every sup is f7 big1 bld1 pig1 abb1');
}
// fresh with river
{const X=fresh({river:true});const G=X.G;
  const inHand=G.cur&&G.cur.t!=null&&X.TT[G.cur.t].set==='river'?1:0;   // newGame draws the first river tile into the hand
  ok(G.rstack.length+inHand===10,'river pile + hand holds 10 river tiles (got '+(G.rstack.length+inHand)+')');
  ok(G.lake!=null&&!!X.TT[G.lake].lake,'G.lake is the lake tile');
  ok(G.stack.length===72,'stack holds 72 tiles');
  ok(G.stack.some(t=>X.TT[t].id==='BA_RCr_start'),'stack contains BA_RCr_start');
  ok(!!X.TT[G.tiles[G.order[0]].t].spring,'first placed tile is the spring');
}
// river tiles have no water segment
{const X=fresh();const ok2=['C','R','F','M','G'];
  for(let i=0;i<X.TT.length;i++){const d=X.TT[i];if(d.set!=='river')continue;
    const segs=X.TSEG[i]||[];
    const bad=segs.filter(s=>!ok2.includes(s.ty));
    ok(bad.length===0,'river tile '+d.id+' TSEG only C R F M G');
  }
}
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);

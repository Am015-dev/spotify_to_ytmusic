// exp-test.js: experimental checks for river, ic, tb sets and fresh() setup.
// Run: node games-src/carc/exp-test.js   -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,canPlace,legalPlacements,find,figsIn,finalScores,finish,TT,TSEG,UI,key,checkInvariants,startTurn,tilesLeft,symRots,aiMove,featPoints}';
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
// ---------- behaviour tests (set up like logic-test.js 61-70) ----------
const segIdx=(X,t,ty)=>X.TSEG[t].map((s,i)=>s.ty===ty?i:-1).filter(i=>i>=0);
const offers=(X,p,k)=>X.validMoves(p).filter(m=>m.act==='fig'&&m.k===k).map(m=>m.l);
// river order: a full AI game lays spring, 10 river tiles, lake, then no river tile
{const X=fresh({river:true},2);let g=0;while(!X.G.over&&g++<3000){const p=X.G.cur.p;const m=X.aiMove(p);if(!m||!X.performMove(m,p).success)break}
  const kinds=X.G.order.map(k=>{const d=X.TT[X.G.tiles[k].t];return d.spring?'S':d.lake?'L':d.set==='river'?'R':'-'});
  const want=kinds.length>=13&&kinds[0]==='S'&&kinds.slice(1,11).every(c=>c==='R')&&kinds[11]==='L'&&kinds.slice(12).every(c=>c!=='R');
  ok(want,'river order: spring, 10 river tiles, lake, then none (got '+kinds.slice(0,14).join('')+')');
}
// river figures: LIRI offers a follower on every C,R,F,M segment and nothing else
{const X=fresh({river:true});const t=id(X,'RI_1_LIRI');const pl=put(X,0,'RI_1_LIRI',1,0,0);
  const want=[...segIdx(X,t,'C'),...segIdx(X,t,'R'),...segIdx(X,t,'F'),...segIdx(X,t,'M')].sort((a,b)=>a-b).join();
  const got=[...new Set(offers(X,0,'f'))].sort((a,b)=>a-b).join();
  const nonF=X.validMoves(0).filter(m=>m.act==='fig'&&m.k!=='f').length;
  ok(pl.success&&want===got&&nonF===0,'RI_1_LIRI figure segments = C,R,F,M ('+want+') got '+got+' nonF '+nonF);
}
// the field runs round the spring, so the first straight river tile has both banks in one field; two banks elsewhere stay apart (test below)
{const X=fresh({river:true});const t=id(X,'RI_1_IFI');const pl=put(X,0,'RI_1_IFI',1,0,0);
  const T=X.G.tiles['1,0'];const roots=segIdx(X,t,'F').map(i=>X.find(T.s0+i));
  const spF=segIdx(X,X.G.tiles['0,0'].t,'F').length;
  ok(pl.success&&new Set(roots).size===1&&spF===1,'RI_1_IFI joined round the spring (roots '+new Set(roots).size+', spring F '+spF+')');
{const X=fresh({river:true});const t=id(X,'RI_1_IFI'),h=X.TSEG[t].filter(q=>q.ty==='F').length;put(X,0,'RI_1_II',1,0,X.legalPlacements(id(X,'RI_1_II'))[0].r);const G=X.G,T=G.tiles['1,0'],a=X.TSEG[T.t].map((q,i)=>q.ty==='F'?T.s0+i:-1).filter(i=>i>=0);ok(h===2&&a.length===2&&T.s0>0,'the river cuts a tile into two banks')}
}
// two taverns on one road: 2 per tile, not more
{const X=fresh({ic:true});play(X,0,'IC_RFr_iG',1,0,0);const a=play(X,1,'IC_RFr_iG',2,0,0);
  const T=X.G.tiles['1,0'];const F=X.G.fd[X.find(T.s0+segIdx(X,T.t,'R')[0])];
  ok(a.success&&F.tiles.length===3&&F.inn&&X.featPoints(F,true)===2*F.tiles.length,'two taverns: 2 per tile (3 tiles -> 6), got '+X.featPoints(F,true));
}
// two basilicas in one town: 3 per tile and banner (start + 2 basilica tiles + banner tile = 4 tiles, 1 banner -> 15)
{const X=fresh({ic:true});play(X,1,'IC_Cccc_c',0,-1,0);play(X,0,'IC_Cccc_c',0,-2,0);play(X,1,'BA_Ccccp',0,-3,0);
  const T1=X.G.tiles['0,-1'],T2=X.G.tiles['0,-2'];const ci=segIdx(X,T1.t,'C')[0];
  const F=X.G.fd[X.find(T1.s0+ci)];const same=X.find(T1.s0+ci)===X.find(T2.s0+ci);
  ok(same&&F.cat&&F.tiles.length===4&&F.pen===1&&X.featPoints(F,true)===15,'two basilicas: 3*(tiles+banners)=15, got '+X.featPoints(F,true)+' (tiles '+F.tiles.length+', banners '+F.pen+')');
}
// champion vs rival follower in one field with one finished town: only the champion's owner scores
{const X=fresh({ic:true});play(X,1,'BA_C',0,-1,2);fig(X,0,'big',0,0,2);fig(X,1,'f',0,0,2);
  const a=X.finalScores().add;ok(a[0].field===3&&a[1].field===0,'champion alone scores the field: got '+a[0].field+','+a[1].field);
}
// mason: offered only on a road/town segment that already holds my own f or big
{const X=fresh({tb:true,ic:true});put(X,0,'BA_RFr',1,0,0);
  ok(offers(X,0,'bld').length===0,'mason: not on an empty road');
}
{const X=fresh({tb:true,ic:true});fig(X,0,'f',0,0,1);const t=id(X,'BA_RFr');put(X,0,'BA_RFr',1,0,0);
  ok(offers(X,0,'bld').includes(segIdx(X,t,'R')[0]),'mason: offered on road holding my follower');
}
{const X=fresh({tb:true,ic:true});fig(X,1,'f',0,0,1);const t=id(X,'BA_RFr');put(X,0,'BA_RFr',1,0,0);
  ok(offers(X,0,'bld').length===0,'mason: not on a road holding a rival follower');
}
{const X=fresh({tb:true,ic:true});fig(X,0,'big',0,0,1);const t=id(X,'BA_RFr');put(X,0,'BA_RFr',1,0,0);
  ok(offers(X,0,'bld').includes(segIdx(X,t,'R')[0]),'mason: offered on road holding my champion alone');
}
{const X=fresh({tb:true,ic:true});fig(X,0,'f',0,0,2);put(X,0,'BA_RFr',1,0,0);
  const t=id(X,'BA_RFr');const bad=offers(X,0,'bld').filter(l=>!['C','R'].includes(X.TSEG[t][l].ty));
  ok(bad.length===0,'mason: never on a field');
}
{const X=fresh({tb:true,ic:true});put(X,0,'BA_L',0,1,0);const m=segIdx(X,id(X,'BA_L'),'M')[0];fig(X,0,'f',0,1,m);
  ok(offers(X,0,'bld').length===0,'mason: never on a priory');
}
// hog: only on a field with my own farmer (f or big)
const sFld=(X,t,h)=>X.TSEG[t].findIndex(s=>s.ty==='F'&&s.h&&s.h.includes(h));   // field segment holding half h
{const X=fresh({tb:true,ic:true});fig(X,0,'f',0,0,sFld(X,id(X,'BA_RCr_start'),4));put(X,0,'BA_L',0,1,0);
  ok(offers(X,0,'pig').length>0,'hog: offered on a field with my follower');
}
{const X=fresh({tb:true,ic:true});fig(X,1,'f',0,0,sFld(X,id(X,'BA_RCr_start'),4));put(X,0,'BA_L',0,1,0);
  ok(offers(X,0,'pig').length===0,'hog: not on a field with a rival follower');
}
{const X=fresh({tb:true,ic:true});fig(X,0,'big',0,0,sFld(X,id(X,'BA_RCr_start'),4));put(X,0,'BA_L',0,1,0);
  ok(offers(X,0,'pig').length>0,'hog: offered on a field with my champion');
}
// mason returns: a closed road sends my follower and mason home (f 7, bld 1)
{const X=fresh({tb:true,ic:true});fig(X,0,'f',0,0,1);fig(X,0,'bld',0,0,1);
  play(X,1,'BA_RRR',1,0,0);play(X,0,'BA_L',0,1,0);play(X,1,'BA_RRR',-1,0,0);
  ok(X.G.pl[0].sup.f===7&&X.G.pl[0].sup.bld===1&&X.G.pl[0].score===3,'mason returns: f 7, bld 1 (score 3), got f '+X.G.pl[0].sup.f+' bld '+X.G.pl[0].sup.bld+' score '+X.G.pl[0].score);
}
// goods: a town with no follower still pays its goods to the player who closed it
{const X=fresh({tb:true});play(X,0,'TB_Cc_w',0,-1,2);play(X,1,'BA_C',1,-1,3);
  ok(X.G.figs.length===0&&X.G.pl[1].goods.wine===1&&X.G.pl[0].goods.wine===0,'goods: closer takes goods with no follower in town');
}
{const X=fresh({ic:true}),d=X.TT[id(X,'IC_CRCR')],m=X.TT[id(X,'IC_LRFR')];ok(d.R.length===2&&d.R.every(r=>r.e.length===1)&&d.F.length===4,'gate tower tile: two road ends, the short stubs to the towns are no road and only cut the fields');ok(m.mon&&m.R.length===2&&m.F.length===2,'the priory cuts the road and the field in two')}
{const X=fresh({ic:true},6);ok(X.G.np===6,'six players with taverns')}
{const mk=o=>{const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src+';globalThis.__A=aiMove',ctx);const X=ctx.__X;X.UI.sim=1;X.setSeed(8);X.newGame({np:5,mode:'ai',ex:{},rules:o});let farm=0,n=0;while(!X.G.over&&n++<900){if(X.G.step==='fig')farm+=X.validMoves().filter(m=>m.act==='fig'&&X.TSEG[X.G.tiles[X.G.cur.k].t][m.l].ty==='F').length;X.performMove(ctx.__A(),X.G.cur.p)}return [farm,X.G.pl.reduce((a,p)=>a+p.end.field,0),!!X.G.over]};
 const a=mk({nofield:true}),b=mk({});ok(a[0]===0&&a[1]===0&&a[2],'No farmers: five players, no field is ever offered or paid');ok(b[0]>0&&b[1]>0&&b[2],'with farmers a five-player game pays fields')}
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);

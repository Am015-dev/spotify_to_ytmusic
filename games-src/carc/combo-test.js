// combo-test.js: the printed rules between the capital, the wheel, the festival, the granary and the towers, and the marker choice of the royal messages.
// Run: node games-src/carc/combo-test.js -> FAIL lines, then "N passed, M failed". node combo-test.js sim <name> [games]: computer games of one combination (see SIMS).
const fs=require('fs'),vm=require('vm'),D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figMoves,place,TT,TSEG,HALFSEG,P,pay,capMoves,crownCheck,finalScores,m1Pts,figsIn,afterKeeps,aiMove,mkPick,mkMove};';
const ctx={console,Math,JSON};vm.createContext(ctx);const script=new vm.Script(src);
function fresh(ex,np,seed,seats){const c={console,Math,JSON};vm.createContext(c);script.runInContext(c);const X=c.__X;X.setSeed(seed||1);X.UI.sim=1;X.newGame({np:np||2,mode:'ai',ex,...(seats?{seats}:{})});return X}
// computer games: a person's seat is played by the same program, so the questions a person gets are answered too
function game(ex,np,seed,seats){const X=fresh(ex,np,seed,seats);let n=0;const seen={};
  while(!X.G.over){if(++n>6000)return {bad:'endless at step '+X.G.step};const s=X.sideToAct(),m=X.aiMove(s);if(!m)return {bad:'no move at '+X.G.step};
    seen[m.act]=(seen[m.act]||0)+1;if(m.act==='back'&&m.s==null)seen.backX=(seen.backX||0)+1;if(m.act==='capout'&&X.G.cur.coq[0].q==='market')seen.barnX=(seen.barnX||0)+1;
    const r=X.performMove(m,s);if(!r.success)return {bad:'refused '+JSON.stringify(m)+' at '+X.G.step};const v=X.checkInvariants();if(v.length)return {bad:m.act+': '+v[0]}}
  return {n,seen}}
const SIMS={'capital-x2':{cp:1,ic:1,tb:1},'capital-x11':{cp:1,ab:1,abb:1,ic:1,tb:1},'capital-crown-wyrm':{cp:1,kr:1,wy:1,ic:1},'capital-towers':{cp:1,tw:1,ic:1,ab:1},'capital-festival':{cp:1,fe:1,abb:1},'capital-messages':{cp:1,ms:1,ic:1,_h:1},
  'capital-x34-x41':{cp:1,hi:1,ci:1},'capital-all':{cp:1,ic:1,tb:1,ab:1,abb:1,kr:1,wy:1,tw:1,fe:1,sp:1,hi:1,ci:1,ms:1,_h:1},'wheel-festival':{wf:1,fe:1,ic:1},'wheel-x11':{wf:1,ab:1,abb:1,tb:1},'messages':{ms:1,_h:1},'messages-robbers':{ms:1,rb:1,wy:1,ic:1,tb:1,_h:1},
  'joined-map':{mp:1,map:11,ic:1,tb:1},'joined-map-markers':{mp:1,map:11,mk:1,ic:1,tb:1},'villages-1':{mp:1,map:7,vil:1},'villages-2':{mp:1,map:1,vil:2},'villages-3':{mp:1,map:11,vil:3,mk:1}};
if(process.argv[2]==='sim'){const nm=process.argv[3],N=+process.argv[4]||200,off=+process.argv[5]||0,{_h,...ex}=SIMS[nm];for(const k in ex)if(k!=='map'&&k!=='vil')ex[k]=true;
  let bad=0,mv=0;const acts={};for(let i=off;i<off+N;i++){const np=2+i%4;let r;try{r=game(ex,np,1000+i*7,_h?Array.from({length:np},(_,k)=>k%2?'ai':'human'):null)}catch(e){r={bad:e.stack.split('\n').slice(0,3).join(' ')}}
    if(r.bad){bad++;console.log('FAIL',nm,'seed',1000+i*7,'np',np,r.bad)}else{mv+=r.n;for(const k in r.seen)acts[k]=(acts[k]||0)+r.seen[k]}}
  console.log(nm,N,'games',bad,'bad',Math.round(mv/N),'moves a game',JSON.stringify(Object.fromEntries(['mark','msg','back','backX','capin','capout','barnX','capend','crown','barn','cap'].filter(k=>acts[k]).map(k=>[k,acts[k]]))));process.exit(bad?1:0)}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const lay=(X,t,r,x,y)=>{X.place(typeof t==='string'?id(X,t):t,r,x,y);X.G.total++};
const turn=(X,k,p,step)=>{X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step=step||'fig'};
const act=(X,m,s)=>{const r=X.performMove(m,s);ok(r.success,'accepted '+JSON.stringify(m)+' '+(r.error||''));return r};
const seg=(X,k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)};
const inQ=(X,p,q,k)=>{X.G.cap.q[q].push({p,k:k||'f'});X.P(p).sup[k||'f']--};
const put=(X,p,s,k)=>{X.G.figs.push({p,k:k||'f',s});X.P(p).sup[k||'f']--};
const acts=(X,s,a)=>X.validMoves(s).filter(m=>m.act===a);

// ---------- the festival with the capital and the wheel
const fest=ex=>{const X=fresh({fe:true,...ex}),t=X.TT.findIndex(q=>q.fes);X.G.step=null;lay(X,t,0,9,9);turn(X,'9,9',0);return X};
tst('festival: a figure leaves a quarter of the capital and is the figure of the turn',()=>{const X=fest({cp:true});inQ(X,0,'smithy');inQ(X,1,'smithy');X.G.cap.ov='castle';
  eq('one move, only mine',[{act:'back',q:'smithy',k:'f'}],acts(X,0,'back'));const n=X.P(0).sup.f;act(X,{act:'back',q:'smithy',k:'f'},0);
  eq('home',n+1,X.P(0).sup.f);eq('the rival stays',[{p:1,k:'f'}],X.G.cap.q.smithy);eq('next seat',1,X.G.cur.p)});
tst('festival: not out of the quarter with the overseer',()=>{const X=fest({cp:true});inQ(X,0,'castle');X.G.cap.ov='castle';eq('no move',[],acts(X,0,'back'));X.G.cap.ov='market';eq('one move',1,acts(X,0,'back').length)});
tst('festival: a figure leaves a crown space of the wheel',()=>{const X=fest({wf:true});X.G.whl.cr[1].push({p:1,k:'f'},{p:0,k:'f'});X.P(0).sup.f--;X.P(1).sup.f--;
  eq('one move',[{act:'back',w:1,k:'f'}],acts(X,0,'back'));act(X,{act:'back',w:1,k:'f'},0);eq('home',7,X.P(0).sup.f);eq('the rival stays',[{p:1,k:'f'}],X.G.whl.cr[1])});
tst('festival: prisoners stay',()=>{const X=fest({tw:true,cp:true});X.P(1).pris=[{p:0,k:'f'}];X.P(0).sup.f--;eq('no move',[],acts(X,0,'back'))});
tst('festival: an old save has no new move',()=>{const X=fest({cp:true});delete X.G.comb;inQ(X,0,'smithy');eq('none',[],acts(X,0,'back'))});
// ---------- the towers with the capital
tst('towers: nobody inside the capital is taken',()=>{const X=fresh({cp:true,tw:true});X.G.step=null;lay(X,'BA_LR',0,1,3);X.G.tow['1,3']={h:3,f:null};inQ(X,1,'market');inQ(X,1,'smithy');turn(X,'1,3',0,'cap');X.G.cur.cap='1,3';eq('nobody',[{act:'nocap'}],X.validMoves(0))});
// ---------- the crown with the capital
tst('crown: the capital is one closed town at the end, but never the largest',()=>{const X=fresh({cp:true,kr:true});eq('nobody has the crown at the start',[null,0],[X.G.kr.crown,X.G.kr.cs]);
  X.G.kr.crown=0;X.G.kr.cs=2;eq('1 point at the end',1,X.finalScores().add[0].extra);const Y=fresh({kr:true});Y.G.kr.crown=0;eq('0 without the capital',0,Y.finalScores().add[0].extra)});
// ---------- the granary with the capital
const barn=()=>{const X=fresh({cp:true,ab:true});X.G.step=null;const f=X.HALFSEG[X.G.tiles['0,0'].t][0]+X.G.tiles['0,0'].s0;   // the north field: it touches the capital
  lay(X,'BA_LR',0,0,-1);put(X,0,f);X.G.figs.push({p:1,k:'brn',s:f,x:0,y:0});X.P(1).sup.brn--;turn(X,'0,-1',0);return X};
tst('granary: the market sends farmers before the field is paid; the capital counts as a town',()=>{const X=barn();inQ(X,1,'market');inQ(X,1,'market');X.G.cap.ov='castle';
  act(X,{act:'skip'},0);eq('seat 1 is asked for the market',['capout',1,'market'],[X.G.step,X.sideToAct(),X.G.cur.coq&&X.G.cur.coq[0].q]);
  act(X,{act:'capout',k:'f'},1);act(X,{act:'capout',k:'f'},1);eq('seat 1 has the majority: 1 a town',[0,1],X.G.pl.map(p=>p.score));eq('all home',[7,7],X.G.pl.map(p=>p.sup.f))});
tst('granary: the overseer in the market stops it, and nobody is asked without a scoring',()=>{let X=barn();inQ(X,1,'market');X.G.cap.ov='market';act(X,{act:'skip'},0);eq('seat 0 is paid',[1,0],X.G.pl.map(p=>p.score));
  X=barn();inQ(X,1,'market');sendF(X);act(X,{act:'skip'},0);eq('no question',false,X.G.step==='capout')});
function sendF(X){X.G.figs=X.G.figs.filter(f=>f.k==='brn');X.P(0).sup.f++}
tst('granary: an old save keeps the old rule',()=>{const X=barn();delete X.G.comb;inQ(X,1,'market');act(X,{act:'skip'},0);eq('no question',false,X.G.step==='capout')});
tst('wyrm: a priory finished under it still takes figures from the minster; they are paid and go home',()=>{const X=fresh({cp:true,wy:true},3);X.G.step=null;const t=X.TT.findIndex(d=>d.set==='base'&&d.mon&&d.e.join('')==='FFFF');
  for(let y=19;y<22;y++)for(let x=19;x<22;x++)lay(X,t,0,x,y);X.G.wyr.at='20,20';inQ(X,1,'minster');inQ(X,1,'minster');X.G.cap.ov='castle';turn(X,'21,21',0);act(X,{act:'skip'},0);act(X,{act:'capout',k:'f'},1);eq('no fault while the second is asked',[],X.checkInvariants().filter(v=>/wyrm/.test(v)));
  act(X,{act:'capstay'},1);eq('9 points, home',[9,6],[X.P(1).score,X.P(1).sup.f])});
// ---------- the choice of the marker
const msg=(a,b)=>{const X=fresh({ms:true},2,3,['human','ai']);X.G.step=null;lay(X,'BA_LR',0,5,5);turn(X,'5,5',0,null);X.G.pl[0].mk=a;X.G.pl[0].score=a[0]+a[1];X.G.pl[1].mk=b||[1,1];X.G.pl[1].score=X.G.pl[1].mk[0]+X.G.pl[1].mk[1];return X};
tst('marker: a person chooses, and the marker that stops on 5 or 0 brings a message',()=>{const X=msg([3,6]);X.pay(0,2,'road','x');X.afterKeeps();eq('asked',['mark',0,[{act:'mark',i:0},{act:'mark',i:1}]],[X.G.step,X.sideToAct(),X.validMoves(0)]);eq('sound',[],X.checkInvariants().filter(v=>/marker/.test(v)));
  act(X,{act:'mark',i:0},0);eq('at 5 and 6, a message',[[5,6],'msg'],[X.G.pl[0].mk,X.G.step])});
tst('marker: the other one brings none',()=>{const X=msg([3,6]);X.pay(0,2,'road','x');X.afterKeeps();act(X,{act:'mark',i:1},0);eq('at 3 and 8, no message',[[3,8],false],[X.G.pl[0].mk,X.G.step==='msg'])});
tst('marker: two gains are two choices, but one message',()=>{const X=msg([3,6]);X.G.msg=['tile','road','town','priory','pen','kn','fa','one'];X.pay(0,2,'road','x');X.pay(0,4,'town','x');X.afterKeeps();act(X,{act:'mark',i:0},0);eq('asked again',['mark',4],[X.G.step,X.G.mkq[0][1]]);act(X,{act:'mark',i:1},0);
  eq('both on a message space, one message',[[5,10],'msg'],[X.G.pl[0].mk,X.G.step]);act(X,{act:'msg',do:1},0);eq('no second one',false,X.G.step==='msg')});
tst('marker: the points of a message are a choice too and may bring another',()=>{const X=msg([3,6]);X.pay(0,2,'road','x');X.afterKeeps();act(X,{act:'mark',i:0},0);X.G.pl[0].mk=[5,8];X.G.pl[0].score=13;act(X,{act:'msg',do:0},0);eq('asked',['mark',2],[X.G.step,X.G.mkq[0][1]]);act(X,{act:'mark',i:1},0);eq('a second message',[[5,10],'msg'],[X.G.pl[0].mk,X.G.step])});
tst('marker: a space with a marker of another seat brings no message (50 spaces a round)',()=>{for(const b of [[5,1],[55,1]]){const X=msg([3,6],b);X.pay(0,2,'road','x');X.afterKeeps();act(X,{act:'mark',i:0},0);eq('no message beside '+b,false,X.G.step==='msg')}});
tst('marker: both on one space: no question; a rival chooses for itself',()=>{let X=msg([4,4]);X.pay(0,2,'road','x');X.afterKeeps();eq('moved',[[6,4],false],[X.G.pl[0].mk,X.G.step==='mark']);X=msg([3,6],[2,7]);X.pay(1,3,'road','x');eq('the computer at once',[[5,7],0],[X.G.pl[1].mk,X.G.mkq.length])});
tst('marker: on a turn of somebody else a person chooses too, without a message',()=>{const X=msg([3,6]);X.G.cur.p=1;X.pay(0,2,'road','x');X.afterKeeps();eq('asked',['mark',0],[X.G.step,X.sideToAct()]);act(X,{act:'mark',i:0},0);eq('no message',[[5,6],false],[X.G.pl[0].mk,X.G.step==='msg'])});
tst('marker: both are added up at the end',()=>{const X=msg([3,6]);X.pay(0,2,'road','x');X.G.stack=[];X.G.total=X.G.order.length+X.G.disc.length;const c=vmEnd(X);eq('over',true,!!X.G.over);eq('sum',X.G.pl[0].score,X.G.pl[0].mk[0]+X.G.pl[0].mk[1]);eq('sound',[],c)});
function vmEnd(X){X.afterKeeps();while(!X.G.over){const s=X.sideToAct();X.performMove(X.validMoves(s)[0],s)}return X.checkInvariants().filter(v=>/marker/.test(v))}
tst('marker: a loss takes points that are still waiting before a marker goes below 0',()=>{const X=msg([1,0]);X.G.pl[0].score=1;X.pay(0,4,'road','x');X.G.pl[0].score-=3;X.mkMove(0,-3);eq('0, 0 and 2 waiting',[[0,0],[[0,2]]],[X.G.pl[0].mk,X.G.mkq])});
tst('marker: an old save goes on as before',()=>{const X=msg([3,6]);delete X.G.mkq;X.pay(0,2,'road','x');eq('the game chose',[5,6],X.G.pl[0].mk)});
tst('message “one follower”: pays without a majority',()=>{const X=msg([3,6]);const s=seg(X,'5,5','R');put(X,0,s);put(X,1,s);put(X,1,s);const r=X.find(s);eq('its points',true,X.m1Pts(X.G.fd[r],r,X.figsIn(r),0)>0);delete X.G.mkq;eq('old save: 0',0,X.m1Pts(X.G.fd[r],r,X.figsIn(r),0))});
console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);

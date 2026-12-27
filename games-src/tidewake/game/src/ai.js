// ===================== Tidewake: computer captains =====================
// Every decision is a pure function of knowledge(seat) (plus a salt): the AI never reads G. A placement is simulated on a copy of the
// public board (path following through chained currents, edge, leviathan tiles, collisions), then scored:
//  * dying is terrible, sinking a rival is great (and sinking the last rival wins), a teammate's loss counts too
//  * the next leviathan rolls are looked up by expected risk: every leviathan's five arrows (and its spawn on a 6) against my front square and my tile,
//    over the rolls that happen before my next turn; a held Deck Cannon / Rift Gate softens the risk
//  * edges are avoided; safe options for the next turn are counted from my remaining tiles (normal) and, for hard, also the odds that the tile I
//    draw gives a safe option, plus a one-turn look-ahead and a push on rivals toward the edge
// easy: often picks a random non-suicidal move, ignores monster risk, few guessed futures. normal and hard: the best tiles tried in 72 and 96 guessed futures.
const AILV={easy:{noise:30,rnd:.45,rk:0,mob:2,look:0,kill:250,push:0,draw:0},normal:{noise:4,rnd:.2,rk:420,mob:7,look:0,kill:320,push:0,draw:1},hard:{noise:0,rnd:0,rk:420,mob:7,look:0,kill:380,push:0,draw:1,mc:40}};
// careless captains: 'c35' plans like the hard computer, but in 35 of 100 moves it lays the poorest tile it is allowed to lay
for(let c=0;c<=100;c+=5)AILV['c'+c]=Object.assign({},AILV.hard,{noise:3,mc:c<=10?40:0,bl:c/100});
// plays ahead (playAhead below): roll guessed futures for the top tiles, each far rounds long. Set after the c levels, so the Journey's captains stay as they were
Object.assign(AILV.easy,{rnd:.3,roll:8,top:12,far:3});Object.assign(AILV.normal,{rnd:0,noise:0,kill:380,roll:72,top:12,far:2});Object.assign(AILV.hard,{mc:0,roll:96,top:12,far:2});
let AISALT=12345;function setAiSeed(s){AISALT=s>>>0}
function mkRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function kHash(K){let h=AISALT^(K.seat*2654435761);const mix=x=>{h=Math.imul(h^x,2246822519)>>>0;h^=h>>>13};mix(K.turn);mix(K.sp);mix(K.mons.length);
  for(const s of K.ships){mix((s.x==null?9:s.x)*7+(s.y==null?9:s.y));mix(s.e==null?9:s.e)}for(const c of K.hands[K.seat])mix(c+1);mix(K.q?K.q.n:0);return h>>>0}
const mineTeam=(K,i)=>sameTeam(K,i,K.seat);
function hypo(K,S,tile,rot){const sim=simPlace(K,S.x,S.y,tile,rot);const B=Object.assign({},K,{bd:K.bd.slice(),ships:K.ships.map(s=>Object.assign({},s))});B.bd[S.y*BW+S.x]=[tile,rot];
  const dead=new Set(sim.coll);
  for(const i in sim.res){const r=sim.res[i],sh=B.ships[i];if(r.st==='ok'){sh.x=r.x;sh.y=r.y;sh.e=r.e;sh.on=r.on}else if(r.st==='gate'){sh.x=null;sh.on=[r.x,r.y]}else dead.add(+i)}
  for(const i of dead)B.ships[i].alive=false;return {B,dead:[...dead],sim}}
// chance that a leviathan (or the maelstrom) ends up in the front square / on the tile before my next turn
function monRisk(B,front,on,L,handAfter){if(!L.rk)return 0;let pf=0,po=0;
  for(const m of B.mons){if(m.k==='L'){for(let die=1;die<=5;die++){const a=LEV[m.id].arr[die-1];if(a==='R')continue;const dd=DIR[(DIRN[a]+m.r)%4],tx=m.x+dd[0],ty=m.y+dd[1];
        if(front&&tx===front[0]&&ty===front[1])pf+=1/6;if(on&&tx===on[0]&&ty===on[1])po+=1/6}
      const rise=q=>q?SQW[q[0]]*SQW[BW-1-q[1]]/216:0;pf+=rise(front);po+=rise(on)}   // its 6: a new one rises on that square
    else{for(let die=1;die<=4;die++){const dd=DIR[(DIRN[MAEL_ARR[die-1]]+m.r)%4],tx=m.x+dd[0],ty=m.y+dd[1];const w=20/36*0.6;
        if(front&&tx===front[0]&&ty===front[1])pf+=w/6;if(on&&tx===on[0]&&ty===on[1])po+=w/6}}}
  const alive=B.ships.filter(s=>s.alive).length;const per=Math.min(.95,(16/36)*(pf+po));let risk=1-Math.pow(1-per,Math.max(1,alive));
  if(handAfter){if(handAfter.some(isCannon))risk*=.4;if(handAfter.some(isGate))risk*=.75}return risk}
// hard: Monte Carlo of the leviathans for every roll before my next turn (their order, arrows, spawns on a 6, collisions): chance my tile is crushed or my front square is blocked
let CUR_RNG=null,MCC=null;
function mcRisk(B,front,on,hand,N){const key=front[0]+','+front[1]+'/'+(on?on[0]+','+on[1]:'-');if(MCC&&MCC[key]!=null)return MCC[key];const rng=CUR_RNG;
  const events=B.ships.filter(s=>s.alive).length;let dead=0;
  for(let n=0;n<N;n++){let mons=B.mons.filter(m=>m.k==='L').map(m=>({id:m.id,x:m.x,y:m.y,r:m.r}));let died=false;
    for(let e=0;e<events&&!died;e++){if(rng()>=16/36)continue;
      const order=mons.slice().sort((a,b)=>LEV[a.id].order-LEV[b.id].order||LEV[b.id].gold-LEV[a.id].gold);
      for(const m of order){if(!mons.includes(m))continue;const die=1+Math.floor(rng()*6);
        if(die===6){if(B.mdeck.some(x=>x<10)){const x=SQ[Math.floor(rng()*6)],y=SQY[Math.floor(rng()*6)];if(on&&x===on[0]&&y===on[1])died=true;mons=mons.filter(o=>!(o.x===x&&o.y===y));mons.push({id:m.id,x,y,r:0,spawn:1,nm:1})}continue}
        const a=LEV[m.id].arr[die-1];if(a==='R'){m.r=(m.r+LEV[m.id].rd+4)%4;continue}
        const dd=DIR[(DIRN[a]+m.r)%4],tx=m.x+dd[0],ty=m.y+dd[1];
        if(!inB(tx,ty)){mons=mons.filter(o=>o!==m);continue}
        if(on&&tx===on[0]&&ty===on[1])died=true;
        mons=mons.filter(o=>o===m||!(o.x===tx&&o.y===ty));m.x=tx;m.y=ty}}
    if(!died&&mons.some(m=>m.x===front[0]&&m.y===front[1]))died=true;if(died)dead++}
  let r=dead/N;if(hand){if(hand.some(isCannon))r*=.4;if(hand.some(isGate))r*=.75}
  if(MCC)MCC[key]=r;return r}
function distMon(B,sq){let d=9;for(const m of B.mons)if(m.k==='L')d=Math.min(d,Math.abs(m.x-sq[0])+Math.abs(m.y-sq[1]));return d}

function safeOpts(B,S,hand){let n=0;if(S.x==null)return 0;for(const c of hand){if(!isCur(c))continue;for(let r=0;r<4;r++){const sim=simPlace(B,S.x,S.y,c,r);const o=sim.res[S.i];if(o&&(o.st==='ok'||o.st==='gate')&&!sim.coll.includes(S.i))n++}}return n}
// probability that a random fresh current offers at least one safe rotation from this ship's front square
const SF_CACHE={};
function drawSafe(B,S){if(S.x==null)return .5;const key=S.x+','+S.y+','+S.e+','+B.mons.map(m=>m.x+':'+m.y).join(';')+'|'+B.bd.filter(Boolean).length;if(SF_CACHE[key]!=null)return SF_CACHE[key];
  let ok=0;for(let t=0;t<35;t++){let any=false;for(let r=0;r<4&&!any;r++){const o=simPlace(B,S.x,S.y,t,r).res[S.i];if(o&&(o.st==='ok'||o.st==='gate'))any=true}if(any)ok++}
  const f=ok/35;if(Object.keys(SF_CACHE).length>4000)for(const k in SF_CACHE)delete SF_CACHE[k];SF_CACHE[key]=f;return f}
function evalPos(B,seat,L,handAfter){let sc=0;
  for(const S of B.ships){if(!S.alive)continue;const mine=mineTeam(B,S.i),w=S.i===seat?1:mine?.55:0;
    if(S.x==null){if(w)sc-=70*w;continue}
    const front=[S.x,S.y];
    if(w){const risk=L.mc&&S.i===seat&&CUR_RNG?mcRisk(B,front,S.on,handAfter,L.mc):monRisk(B,front,S.on,L,S.i===seat?handAfter:null);sc-=L.rk*risk*w;
      const d=Math.min(S.x,S.y,BW-1-S.x,BW-1-S.y);sc-=(d===0?(L.e0!=null?L.e0:26):d===1?(L.e1!=null?L.e1:7):0)*w;
      if(B.wave&&inRowK(front,B))sc-=45*w;
      if(S.i===seat&&handAfter){const n=safeOpts(B,S,handAfter);sc+=Math.min(n,7)*L.mob;
        if(L.draw){const fd=drawSafe(B,S);if(n===0)sc-=380*(1-fd)+60}else if(n===0)sc-=150}
      sc-=Math.max(0,3-distMon(B,front))*5*w}
    else if(L.push){const d=Math.min(S.x,S.y,BW-1-S.x,BW-1-S.y);sc+=(d===0?L.push*2:d===1?L.push*.6:0)}}
  return sc}
function inRowK(sq,B){const w=B.wave;if(!w||!sq)return false;return (w.r&1)?sq[0]===w.x:sq[1]===w.y}
function scoreMove(K,seat,m,L){const hand=K.hands[seat];let sc=0,B,dead=[];
  if(m.a==='place'){const S=K.ships[m.s];const h=hypo(K,S,hand[m.t],m.r);B=h.B;dead=h.dead;
    const after=hand.filter((c,i)=>i!==m.t);
    for(const i of dead){if(i===seat)sc-=1000;else if(mineTeam(K,i))sc-=600;else sc+=L.kill}
    const alive=B.ships.filter(s=>s.alive);if(alive.length&&!alive.some(s=>!mineTeam(K,s.i)))sc+=4000;
    if(B.ships[seat].alive)sc+=evalPos(B,seat,L,after);
    if(L.look&&B.ships[seat].alive&&B.ships[seat].x!=null){let best=-9999;const S2=B.ships[seat];
      for(const c of after){if(!isCur(c))continue;for(let r=0;r<4;r++){const sim=simPlace(B,S2.x,S2.y,c,r);const o=sim.res[seat];if(!o||o.st==='edge'||o.st==='mon'||sim.coll.includes(seat))continue;
        const f2=o.st==='ok'?[o.x,o.y]:null;const rk=f2?monRisk(B,f2,o.on,L,null):.3;const dd=f2?Math.min(f2[0],f2[1],BW-1-f2[0],BW-1-f2[1]):0;
        let v=-L.rk*.5*rk-(dd===0?20:dd===1?4:0);for(const i in sim.res)if(!mineTeam(K,+i)&&(sim.res[i].st==='edge'||sim.res[i].st==='mon'))v+=60;if(v>best)best=v}}
      if(best>-9999)sc+=best;else sc-=250}
    return sc}
  if(m.a==='gate')return -140+(L.rk?0:0);
  if(m.a==='cannon'){B=Object.assign({},K,{mons:K.mons.filter(x=>x.id!==m.m)});return -45+evalPos(B,seat,L,hand.filter((c,i)=>i!==m.t))}
  if(m.a==='pass')return evalPos(K,seat,L,hand);
  return 0}
function startScore(K,seat,m,L,rng){const front=[m.x,m.y];let sc=0;const B=K;sc-=monRisk(B,front,null,L,null)*L.rk;
  const corner=(m.x===0||m.x===BW-1)&&(m.y===0||m.y===BW-1);if(corner)sc-=40;
  let dmin=9;for(const s of K.ships)if(s.i!==seat&&s.x!=null)dmin=Math.min(dmin,Math.abs(s.x-m.x)+Math.abs(s.y-m.y));sc+=Math.min(dmin,6)*3;
  sc-=Math.max(0,3-distMon(K,front))*10;
  // prefer the port whose tile paths curve away from the nearest edge
  sc+=rng()*6;return sc}
function aiAnswer(K,seat,L,rng){const q=K.q;const opts=q.opts;const hand=K.hands[seat];const byH=h=>opts.findIndex(o=>o.h===h);
  switch(q.kind){
    case 'doom':{let i=byH('dCannon');if(i>=0)return i;i=byH('dGate');if(i>=0)return i;
      let best=-1,bs=-1e9;opts.forEach((o,k)=>{if(o.h!=='dReloc')return;const sc=-monRisk(K,[o.d.x,o.d.y],null,L,null)-distMon(K,[o.d.x,o.d.y])*.01+rng()*.01;if(sc>bs){bs=sc;best=k}});
      return best>=0?best:Math.max(0,byH('dAccept'))}
    case 'cannonDraw':return L.rnd&&rng()<.4?byH('cDiscard'):byH('cKeep');
    case 'gateSq':{let best=0,bs=-1e9;opts.forEach((o,k)=>{const sq=[o.d.x,o.d.y];const dd=Math.min(sq[0],sq[1],BW-1-sq[0],BW-1-sq[1]);const sc=dd*3+distMon(K,sq)+rng();if(sc>bs){bs=sc;best=k}});return best}
    case 'gatePlace':{let best=0,bs=-1e9;const tx=q.ctx.tx,ty=q.ctx.ty;opts.forEach((o,k)=>{const c=hand[o.d.i];let bw=-1e9;
        for(let p=0;p<8;p++){const B2=Object.assign({},K,{bd:K.bd.slice()});B2.bd[ty*BW+tx]=[c,o.d.r];const r=follow(B2,tx,ty,p);bw=Math.max(bw,posVal(K,seat,r,L))}
        const sc=bw+rng()*.1;if(sc>bs){bs=sc;best=k}});return best}
    case 'gateWake':{let best=0,bs=-1e9;opts.forEach((o,k)=>{const r=follow(K,o.d.tx,o.d.ty,o.d.p);const sc=posVal(K,seat,r,L)+rng()*.1;if(sc>bs){bs=sc;best=k}});return best}
    case 'bonus':{const pool=K.pool;let best=byH('bDone'),bs=0;const val=c=>isCannon(c)?40:isGate(c)?30:0;
      opts.forEach((o,k)=>{if(o.h!=='bSwap')return;const g=val(pool[o.d.j])-val(hand[o.d.i])+(isCur(pool[o.d.j])&&isCur(hand[o.d.i])?0:0);if(g>bs+.5){bs=g;best=k}});return best}
    default:return Math.floor(rng()*opts.length)}}
function posVal(K,seat,r,L){if(r.st==='edge'||r.st==='mon')return -1000;if(r.st==='gate')return -200;const f=[r.x,r.y];const d=Math.min(f[0],f[1],BW-1-f[0],BW-1-f[1]);return -monRisk(K,f,r.on,L,null)*(L.rk||1)-(d===0?26:d===1?7:0)}
let CAMP_PUSH=null;  // campaign twist 'harrier': {seat,v} makes that seat steer rivals toward the edge
function decide(K,seat,lv){const L0=AILV[lv]||AILV.normal,L=CAMP_PUSH&&seat===CAMP_PUSH.seat?Object.assign({},L0,{push:CAMP_PUSH.v}):L0;const rng=mkRng(kHash(K));CUR_RNG=rng;MCC={};
  if(K.q){if(K.q.who!==seat)return null;return {a:'q',i:aiAnswer(K,seat,L,rng)}}
  const mv=genMoves(K,seat);if(!mv.length)return null;
  if(K.phase==='setup'){if(L.roll&&!K.variant&&mv.length>1)return playAhead(K,seat,mv,mv.map(m=>startScore(K,seat,m,L,rng)),L,rng);let best=mv[0],bs=-1e9;for(const m of mv){const sc=startScore(K,seat,m,L,rng);if(sc>bs){bs=sc;best=m}}return best}
  if(mv.length===1)return mv[0];
  const slip=L.bl&&rng()<L.bl;
  const sc=mv.map(m=>scoreMove(K,seat,m,L)+(L.noise?(rng()-.5)*L.noise:0));
  if(L.rnd&&rng()<L.rnd){const ok=mv.filter((m,i)=>sc[i]>-500);if(ok.length)return ok[Math.floor(rng()*ok.length)]}
  if(L.roll&&K.phase==='play'&&!K.variant)return playAhead(K,seat,mv,sc,L,rng);
  let bi=0;for(let i=1;i<mv.length;i++)if(slip?sc[i]<sc[bi]&&mv[i].a==='place':sc[i]>sc[bi])bi=i;return mv[bi]}
// ---------- plays ahead: the best few tiles are each tried in L.roll guessed futures (unknown tiles and dice shuffled, everybody lays any tile that
// does not sink itself) and the one that stays afloat longest against the others wins. The guess is made from knowledge(seat) only, never from G.
function guess(K,rng){const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const seen=new Set(K.gone.concat(K.pool,K.hands[K.seat]));for(const c of K.bd)if(c)seen.add(c[0]);
  const un=[];for(let i=0;i<NCUR;i++)un.push(i);if(K.exp.rift)un.push(GATE_ID);if(K.exp.cannon)un.push(...CANNON_IDS);
  const deck=mix(un.filter(c=>!seen.has(c)&&!(isGate(c)&&K.gates.length)));
  return Object.assign({},clone(K),{hands:K.hands.map((h,i)=>i===K.seat?h.slice():h.map(()=>deck.pop())),deck,mdeck:mix(K.mdeck.slice()),
    rng:Math.floor(rng()*4294967296),q:null,limbo:null,mq:[],placeElim:[],bq:null,batch:[],ag:[],agI:0,log:[],logN:0,stats:{}})}
function anyMove(rng){const s=sideToAct();if(G.q)return {a:'q',i:Math.floor(rng()*G.q.opts.length)};const S=G.ships[s],h=G.hands[s];let calm=null;
  if(!G.team&&S.x!=null){const near=G.ships.some(o=>o.alive&&o.i!==s&&o.x===S.x&&o.y===S.y);   // somebody shares my square: my tile moves that junk too, so look for one that sinks it
    for(let k=0;k<10;k++){const t=Math.floor(rng()*h.length),r=Math.floor(rng()*4);if(!isCur(h[t]))continue;const w=simPlace(G,S.x,S.y,h[t],r),o=w.res[s];
      if(!o||o.st==='edge'||o.st==='mon'||w.coll.includes(s))continue;const m={a:'place',t,r,s};if(!near)return m;
      for(const i in w.res)if(+i!==s&&(w.res[i].st==='edge'||w.res[i].st==='mon'))return m;calm=calm||m}}
  if(calm)return calm;const l=genMoves(G,s);return l[Math.floor(rng()*l.length)]}
function playAhead(K,seat,mv,sc,L,rng){const top=mv.map((m,i)=>i).sort((a,b)=>sc[b]-sc[a]).slice(0,L.top),won=top.map(()=>0),real=G,script=TUT,near=K.turn+L.far*K.np,rolls=Math.max(8,Math.round(L.roll*3/Math.max(3,K.np)));let go=top.map((m,k)=>k);
  const rec=UI.rec,sail=UI.sailInfo;TUT=null;UI.rec=null;UI.sailInfo=null;   // a guess uses up no scripted dice of a lesson and shows nothing on the chart
  try{for(let n=0;n<rolls;n++){const w=JSON.stringify(guess(K,rng));if(n===Math.ceil(rolls/3))go=go.sort((a,b)=>won[b]-won[a]).slice(0,5);   // the clearly worse tiles drop out
    go.forEach(k=>{const mi=top[k];G=JSON.parse(w);runMove(mv[mi],seat);let g=0;while(!G.over&&G.ships[seat].alive&&G.turn<near&&g++<200)runMove(anyMove(rng),sideToAct());
      const up=G.ships.filter(s=>s.alive&&!mineTeam(K,s.i)).length;won[k]+=G.over?((G.over.win||[]).includes(seat)?1:0):G.ships[seat].alive?1/(up+1):0})}}
  finally{G=real;TUT=script;UI.rec=rec;UI.sailInfo=sail}
  let b=go[0];for(const k of go)if(won[k]>won[b])b=k;return mv[top[b]]}
function aiMove(seat,lv){return decide(knowledge(seat),seat,lv||(G&&G.seats[seat]&&G.seats[seat].lv)||'normal')}
function aiStep(force){if(!G||G.phase==='over')return null;const s=sideToAct();if(s<0)return null;if(G.seats[s].human&&!force)return null;const m=aiMove(s);return m?{seat:s,m}:null}
// ---------- honest risk: the chance a leviathan sinks or blocks this junk before its next turn ----------
// Plays the real leviathan rules forward N times with one fixed dice stream (so equal positions get equal numbers): every roll before my next
// turn, my own roll included (16/36 wakes them), each leviathan in arrow order rolls one die (1-5 its arrow, 6 = a new one rises on a rolled
// square), swims off the chart, crushes the tile it enters (and a junk on it) and any leviathan there; fewer than 3 = the next turn refills
// instead of rolling. Sunk = a leviathan enters my tile, or one sits on my bow square after my own roll. Rival tiles that move or ram my junk are added by rivalRisk.
function sinkRisk(B,seat,ev,N){const S=B.ships[seat];if(!S||!S.alive)return 1;if(S.x==null)return null;N=N||3000;
  const front=[S.x,S.y],on=S.on,rng=mkRng(0x2f6b1d37),gates=B.gates||[];
  if(ev==null){ev=B.ships.filter(s=>s.alive).length}
  const M0=B.mons.filter(m=>m.k==='L').map(m=>({id:m.id,x:m.x,y:m.y,r:m.r})),D0=(B.mdeck||[]).filter(x=>x<10);let dead=0;
  for(let n=0;n<N;n++){let mons=M0.map(m=>Object.assign({},m));const deck=D0.slice();let refill=!!B.refill,died=false;
    const spawn=()=>{if(!deck.length)return;let x,y,k=0;do{x=SQ[Math.floor(rng()*6)];y=SQY[Math.floor(rng()*6)];k++}while(k<200&&(mons.some(o=>o.x===x&&o.y===y)||gates.some(g=>g.x===x&&g.y===y)));
      const id=deck.splice(Math.floor(rng()*deck.length),1)[0];if(on&&x===on[0]&&y===on[1])died=true;mons.push({id,x,y,r:Math.floor(rng()*4)})};
    for(let e=0;e<ev&&!died;e++){
      if(refill){refill=false;while(mons.length<3&&deck.length&&!died)spawn();continue}
      if(rng()>=16/36)continue;
      const order=mons.slice().sort((a,b)=>LEV[a.id].order-LEV[b.id].order||LEV[b.id].gold-LEV[a.id].gold||a.id-b.id);
      for(const m of order){if(died)break;if(!mons.includes(m))continue;const die=1+Math.floor(rng()*6);
        if(die===6){spawn();continue}
        const a=LEV[m.id].arr[die-1];if(a==='R'){m.r=(m.r+LEV[m.id].rd+4)%4;continue}
        const dd=DIR[(DIRN[a]+m.r)%4];let tx=m.x+dd[0],ty=m.y+dd[1];
        if(!inB(tx,ty)){mons=mons.filter(o=>o!==m);continue}
        if(gates.some(g=>g.x===tx&&g.y===ty)){let k=0;do{tx=SQ[Math.floor(rng()*6)];ty=SQY[Math.floor(rng()*6)];k++}while(k<200&&mons.some(o=>o.x===tx&&o.y===ty))}
        if(on&&tx===on[0]&&ty===on[1])died=true;
        mons=mons.filter(o=>o===m||!(o.x===tx&&o.y===ty));m.x=tx;m.y=ty}
      if(mons.length<3&&deck.length)refill=true}
    if(!died&&mons.some(m=>m.x===front[0]&&m.y===front[1]))died=true;if(died)dead++}
  const rv=rivalRisk(B,seat,ev);return Math.max(1-(1-dead/N)*(1-rv),1e-4)}  // a rising leviathan can land anywhere: never exactly 0 while any can rise or move
// rival tiles: before my next turn every rival ahead of me lays one tile on ITS bow square. If that is my bow square too, the tile moves my
// junk as well (maybe off the edge or into a leviathan); and the rival's own new path can end on my mark (both junks sink). Each rival holds 3 unseen
// tiles (sampled from the tiles not on the chart or in my hand) and plays like the computer: never a move that sinks itself when it has another,
// and it takes a move that sinks me when it can (kill bonus), else 20% of the time a random safe one. Returns the chance some rival sinks me.
function rivalRisk(B,seat,ev){const S=B.ships[seat];if(!S||!S.alive||S.x==null)return 0;
  const alive=B.ships.filter(s=>s.alive&&s.i!==seat&&s.x!=null&&!sameTeam(B,s.i,seat));if(!alive.length)return 0;
  let who=alive;if(ev!=null&&B.np){const ahead=[];for(let k=0;k<B.np;k++){const i=(B.first+k)%B.np;if(i===seat)break;ahead.push(i)}if(ev-1<alive.length)who=alive.filter(s=>ahead.includes(s.i))}
  if(!who.length)return 0;const seen=new Set();for(const c of B.bd)if(c)seen.add(c[0]);for(const c of (B.hands&&B.hands[seat])||[])seen.add(c);
  const pool=[];for(let t=0;t<56;t++)if(!seen.has(t))pool.push(t);if(!pool.length)return 0;
  const rng=mkRng(0x51ab7c3+seat*977);let surv=1;
  for(const R of who){if(!freeSq(B,R.x,R.y))continue;
    // table: per unseen tile, per turn: does the rival sink itself, does it sink me
    const tab={};let any=false;for(const t of pool){const row=[];for(let r=0;r<4;r++){const sim=simPlace(B,R.x,R.y,t,r);const rr=sim.res[R.i],me=sim.res[seat];
        const rDie=!rr||rr.st==='edge'||rr.st==='mon'||sim.coll.includes(R.i),mDie=!!(me&&(me.st==='edge'||me.st==='mon'))||sim.coll.includes(seat);row.push([rDie,mDie]);if(mDie)any=true}tab[t]=row}
    if(!any)continue;
    let hit=0;const NS=160;
    for(let n=0;n<NS;n++){const h=[];while(h.length<Math.min(3,pool.length)){const t=pool[Math.floor(rng()*pool.length)];if(!h.includes(t))h.push(t)}
      const opts=[];for(const t of h)for(const o of tab[t])opts.push(o);const safe=opts.filter(o=>!o[0]);const use=safe.length?safe:opts;
      const k=use.filter(o=>o[1]).length;if(!k)continue;hit+=safe.length?(.8+.2*k/use.length):k/use.length}
    surv*=1-hit/NS}
  return 1-surv}
// rolls before a seat's first turn when it starts at a mark now: the players ahead of it in turn order, then its own roll
function evFirst(K,seat){return ((seat-K.first+K.np)%K.np)+1}
// the risk as words that never round a real chance down to "safe"
function riskWord(p){if(p==null)return '';if(p<=0)return 'no leviathan can reach you before your next turn';const pc=Math.round(p*100);return (pc<1?'under 1%':pc+'%')+' chance you are sunk or blocked before your next turn'}
function riskPct(p){if(p==null)return '';if(p<=0)return '0%';const pc=Math.round(p*100);return pc<1?'under 1%':pc+'%'}

// ---------- the Hint: why a placement is dangerous (never which one is best). k: sinks | mon {id, f: its die faces that hit} | trap | wave | rival {i} ----------
function monHits(mo,sqs){const f=[];if(!mo||mo.k!=='L')return f;for(let die=1;die<=5;die++){const a=LEV[mo.id].arr[die-1];if(a==='R')continue;const dd=DIR[(DIRN[a]+mo.r)%4],tx=mo.x+dd[0],ty=mo.y+dd[1];if(sqs.some(q=>q&&q[0]===tx&&q[1]===ty))f.push(die)}return f}
function dangers(K,seat,m){const hand=K.hands[seat],h=hypo(K,K.ships[m.s],hand[m.t],m.r),S=h.B.ships[seat],out=[];if(!S.alive)return [{k:'sinks'}];if(S.x==null)return out;
  for(const mo of h.B.mons){const f=monHits(mo,[[S.x,S.y],S.on]);if(f.length)out.push({k:'mon',id:mo.id,f})}
  if(!safeOpts(h.B,S,hand.filter((c,i)=>i!==m.t)))out.push({k:'trap'});
  if(h.B.wave&&inRowK([S.x,S.y],h.B))out.push({k:'wave'});
  for(const R of h.B.ships)if(R.alive&&R.i!==seat&&R.x===S.x&&R.y===S.y&&!sameTeam(K,R.i,seat))out.push({k:'rival',i:R.i});
  return out}

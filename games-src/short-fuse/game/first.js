// ===================== first.js: the first game, the pure part (page: stages.js) =====================
// One real job for three (you, Teal, Plum) in four stages: numbers 1 to 10, two yellows, one red, three gear cards. Rules and moves are the engine's.
// Arranged so that each taught move is a good one: the deal, the crew's opening tokens, two of the crew's moves (script), and until the last stage
// the crew leaves the taught wires to you and guesses no wrong wire (crewMove). The last stage is the normal computer crew.
const FIRST=(function(){
  const N=96,LAST=3,STAGES=4,blue=(v,j)=>(v-1)*4+j,Y2=60,Y4=62,R5=52;
  const DEAL=[[1,1,2,3,4,4,5,7,8,9,10],[2,2,'y',3,4,5,6,6,8,9,10],[1,2,4,'Y',5,6,7,7,8,9,9],[1,3,3,5,'R',6,7,8,10,10]];
  const GEAR=['eq6','eq4','eq9'],SHOW=8;   // SHOW = the wire you are pointed to for your opening token (Teal and Plum both match it)
  function mission(){if(!MISSIONS[N])MISSIONS[N]=Object.assign({},MISSIONS[4],{n:N,nm:'First job',text:'Numbers 1 to 10, two yellows, one red, three gear cards.',pl:[3],blue:10,red:{m:'fixed',vals:[5.5]},yel:{m:'fixed',vals:[2.1,4.1]},rules:[]});
    if(typeof BRIEFS!=='undefined')BRIEFS[N]=MISSIONS[N].text;return MISSIONS[N]}
  function deal(){const M=mission(),used={};
    newGame({np:3,mission:N,seats:['human','ai','ai'],level:'normal',names:typeof DEFNAMES!=='undefined'?DEFNAMES.slice(0,3):null,captain:0,seed:96});
    G.st.forEach((s,i)=>{s.w=DEAL[i].map(v=>v==='y'?Y2:v==='Y'?Y4:v==='R'?R5:blue(v,used[v]=(used[v]==null?0:used[v]+1))).sort((a,b)=>sv(a)-sv(b)||a-b).map(newSlot)});
    G.eq=GEAR.map(id=>({id,st:'locked',down:0,cover:null,perm:0}));G.eqPool=EQ_IDS.filter(id=>EQUIP[id].pool==='base'&&!GEAR.includes(id));G.eqOut=EQ_IDS.filter(id=>EQUIP[id].pool!=='base');
    G.q=null;G.ag=[];G.agI=0;infoSetup(M);later('beginPlay');flow();return G}
  const uncut=(seat,v)=>uncutOf(seat).filter(x=>cv(x.sl.id)===v);
  const teal=()=>{for(const s of G.st)if(ownerOf(s.i)===1)return s;return null};
  const dual=(x,v)=>({a:'dual',st:x.s,ks:[x.k],v});
  const shown=sl=>sl.tok.some(t=>t.t==='n'||t.t==='y');
  // stage 1: Plum tries a 1 at Teal's lowest wire. Stage 2 or 3: Plum guesses a 5 beside Teal's 6 and hits the yellow: one miss, and its token
  function script(seat,f){if(seat!==2)return null;const t=teal();
    if(f.stage===1&&!t.w[0].cut&&cv(t.w[0].id)===1&&uncut(2,1).length)return dual({s:t.i,k:0},1);
    if(f.stage>=2&&f.stage<=LAST&&!f.missed&&G.dial>=2){const k=t.w.findIndex(x=>!x.cut&&!shown(x)&&cv(x.id)==='Y');if(k>=0&&uncut(2,5).length)return dual({s:t.i,k},5)}
    return null}
  const hits=m=>m.ks.some(k=>cv(G.st[m.st].w[k].id)===m.v);
  const spared=m=>m.a==='eq'||m.a==='item'||!!m.tool||!!m.two||m.v==='Y'||m.a==='dual'&&(!hits(m)||cv(G.st[m.st].w[m.ks[0]].id)==='Y');
  function crewMove(st,f){if(!st||!f||f.stage>LAST)return st;const seat=st.seat;
    if(G.q){if(G.q.kind!=='infoStd'||G.q.who!==seat)return st;const want=seat===1?6:10,i=G.q.opts.findIndex(o=>cv(findU(o.d.u).sl.id)===want);return i<0?st:{seat,m:{a:'q',i}}}
    const s=script(seat,f);if(s&&!legal(s,seat)){if(!hits(s))f.missed=1;return {seat,m:s}}
    if(st.m.a==='pass'||!spared(st.m))return st;
    const K=knowledge(seat);if(!K.legal)return st;const solo=(K.legal.solo||[]).find(m=>!spared(m));if(solo)return {seat,m:solo};
    K.legal.plain=K.legal.plain.filter(m=>!spared(m));const m=factPick(K);return m?{seat,m}:st}
  // what the player can use now
  const yLeft=()=>G.st.some(s=>s.w.some(x=>!x.cut&&cv(x.id)==='Y'));
  function over(f){const n=f.n;return f.stage===1?f.turns>=1&&!!n.hit||f.turns>=2:f.stage===2?f.turns>=2&&!!n.blind||f.turns>=3:f.stage===3?f.turns>=2&&!yLeft()||f.turns>=3:false}
  return {N,LAST,STAGES,SHOW,mission,deal,crewMove,over,yLeft}})();

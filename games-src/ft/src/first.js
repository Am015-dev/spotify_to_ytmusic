// ---------- The first game, its rules part (what the player sees: stages.js). One real game against the easy rival on one board; each stage is one round, the last stage plays to the end. ----------
// Only the opening is arranged: a deal whose first walk is good, five camels each instead of eleven, the bids of round 1 already placed. Every rule is the engine's. All state lies in G.first, so undo and a closed page keep it.
const FIRSTG={N:4,CAMELS:5,ROUNDS:5,SEEDS:[117,342,419,502,527,546,560,570,605,653,783,918,926,1097]};
const firstOn=()=>!!(G&&G.first&&!G.over);
const firstStage=s=>({stage:s,card:'open',end:G.round,told:{},now:[],best:null,took:{},won:{dj:0,res:0},pt:0,plan:null});
function firstDeal(seed){const d0=DEFSEED;DEFSEED=seed;try{newGame({np:2,seats:['human','ai'],names:['You',RIVALS[0]],lv:['normal','easy'],ex:{},mode:'x'})}finally{DEFSEED=d0}
  for(const p of G.pl)p.camels=FIRSTG.CAMELS;G.bidQueue=[[0,0],[1,0],[0,1],[1,1]].map(([p,k])=>({p,k}));   // I pay 1 coin and play first, then we take turns
  for(const cost of [1,0,0,0])performMove(validMoves().find(m=>G.track[m.spot].cost===cost));G.first=firstStage(1)}
// the best walk of one kind; a small hand first, so the way is short
function firstBest(ok,good,rank){let L=[];for(const s of legalStarts())for(const o of outcomes(s,4000))if(ok(o,G.board[o.e]))L.push(o);const small=L.filter(o=>o.path.length<=4&&new Set(o.path).size===o.path.length);if(small.length)L=small;
  return L.map(foresee).filter(r=>r&&good(r)).sort((a,b)=>rank(b)-rank(a))[0]||null}
// goods a walk can bring, without the Mystics
const realGoods=r=>{const q=G.market.slice(r.goods),n=a=>a.filter(x=>x!=='fakir').length;return n(G.market.slice(0,r.goods))+Math.min(r.buy||0,n(q.slice(0,r.k==='small'?3:6)))};
const FIRSTPICK={
  claim:()=>firstBest((o,t)=>t.k==='oasis'&&o.c==='builder',r=>r.claim,r=>r.pts),
  advisors:()=>firstBest(o=>o.c==='vizier',()=>true,r=>r.pts),
  djinn:()=>firstBest((o,t)=>t.k==='sacred',r=>r.dj,r=>r.pts+r.djv),
  goods:()=>firstBest((o,t)=>o.c==='merchant'||t.k==='small'||t.k==='large',r=>realGoods(r)>1,r=>r.pts+3*realGoods(r))};
const FIRSTTEACH=[0,['claim'],['advisors'],['djinn','goods'],[]];
// the pointed-at walk of this turn: every new thing is pointed at once, then the choice is free. Leaving the way ends the pointing, putting the people back brings it back
function firstPlan(){const f=G&&G.first,p=me();if(!firstOn()||!p||G.phase!=='turn'||G.step!=='move'||G.q||UI.pend)return null;
  if(f.pt!==G.turn){if(G.move)return null;f.pt=G.turn;f.plan=null;for(const k of FIRSTTEACH[f.stage]){if(f.told['p_'+k])continue;const w=FIRSTPICK[k]();if(w){f.told['p_'+k]=1;f.plan={k,s:w.s,e:w.e,c:w.c,path:w.path};break}}}
  // Hint shows the whole way in the first game
  if(!G.move&&UI.hint===hintKey()&&!f.plan){const w=ideas()[0];if(w)f.plan={k:'hint',s:w.s,e:w.e,c:w.c,path:w.path}}
  const w=f.plan,mv=G.move;if(!w||(mv&&(mv.path.some((x,i)=>x!==w.path[i])||!mv.hand.includes(w.c))))return null;return w}
const firstNextTile=w=>w.path[G.move?G.move.path.length:0];
const firstDrop=i=>{const w=firstPlan();return w&&G.move&&firstNextTile(w)===i?walkDrop(w,G.move.path.length,G.move.hand):null};
function firstLight(L){const w=firstPlan();if(w&&UI.dropAt==null)L.point=firstNextTile(w);return L}
// after every move: what it brought me, and whether the stage or the game is over
function firstAfter(m,b,s){const f=G.first,p=P(s);if(!f)return;
  if(s===0){const d=scoreOf(p).total-b.total,a=G.act;if(m.act==='step'&&a&&!G.move&&a.color===m.c)f.took[a.color]=(f.took[a.color]||0)+a.n;
    if(d&&m.act!=='bid')f.now.push([m.act==='step'?the(G.board[a.tile]):m.act==='tribe'?(m.kill&&m.kill.tile!=null?the(G.board[m.kill.tile]):nPeople(a.n,a.color)):m.dj?DJ[m.dj].n:m.take?'goods bought':m.place!=null?(G.board[m.place].k==='village'?'a palace':'a palm'):'other',d]);
    f.won.dj+=Math.max(0,p.dj.length-b.dj);f.won.res+=Math.max(0,p.res.length-b.res);
    if(m.act==='end'){const t=f.now.reduce((x,y)=>x+y[1],0);if(t>0&&(!f.best||t>f.best.t))f.best={t,l:f.now};f.now=[]}}
  if(G.over||G.phase!=='bid'||G.bids.length)return;
  if(f.stage===FIRSTG.N){if(G.round>FIRSTG.ROUNDS){G.round=FIRSTG.ROUNDS;lg('The first game stops after round '+FIRSTG.ROUNDS+'.','big');finish()}}
  else if(G.round>f.end){f.card='done';stageSoon()}}
// go to stage n; a stage that starts when I have already walked in this round lasts to the end of the next one
function firstGoto(n){const walked=G.phase==='turn'&&(G.order.slice(0,G.turnIdx).some(k=>k.p===0)||(G.cur===0&&(G.move||G.act)));const now=G.first.now;G.first=firstStage(n);G.first.now=now;if(walked)G.first.end++}
const firstMet=s=>{const a=P(0),b=P(1);return s===1?G.board.some(t=>owner(t)===0):s===2?a.vz>b.vz:s===3?G.first.won.dj>0&&G.first.won.res>0:scoreOf(a).total>scoreOf(b).total};

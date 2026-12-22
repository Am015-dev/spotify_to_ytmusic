// ---------- computer players: plan the whole move (start, path, colour), then play it step by step ----------
let AIPLAN=null;
// easy = the default rival: loose walks 9 in 10, eases off once ahead, tightens when 3+ behind (rubber band = close games); tuned (F3, touch-bench.js) so a newcomer who follows the starting-tile hint wins about 1 in 2 by a small margin
// normal = plans every walk, loose 1 in 20: always taking the first Hint wins 40 of 80 against it (the old 7-in-10 loose one lost 36 of 40; PLAYBOOK-MISTAKES 3.13)
const LVL={easy:{noise:2.2,depth:12000,bid:.1,ease:5,loose:1,pool:1,chase:6,tight:.4},normal:{noise:0,depth:60000,bid:.35,ease:0,loose:.05,pool:.15},hard:{noise:0,depth:60000,bid:.35,ease:0}};
function aiLead(p){if(!G||!G.pl)return 0;const s=scoreOf(p).total;let o=-1e9;for(const q of G.pl)if(q.i!==p.i)o=Math.max(o,scoreOf(q).total);return s-o}
function aiNoise(p){const L=LVL[p.lv]||LVL.normal;if(p.__nz!=null)return p.__nz;return L.noise}
function aiEase(p){const L=LVL[p.lv]||LVL.normal;if(!L.ease)return 0;const d=aiLead(p);return d>L.ease?Math.min(4,1+(d-L.ease)/10):0}
// every legal outcome of picking up tile s: {s,e,c,n,path}
function outcomes(s,cap){const t=G.board[s];const hand=t.m.slice();const saved=t.m;t.m=[];const hc=handCounts(hand);const L=hand.length;const res={};let nodes=0;
  const path=[s];const visits={};
  const rec=(at,prev,left)=>{if(nodes++>cap)return;for(const nx of left===1?lastTiles(at,prev):ADJ(at)){if(nx===prev&&left>1)continue;path.push(nx);
      if(left===1){const had=G.board[nx].m;for(const c in hc){const pre=had.filter(x=>x===c).length;const extra=Math.min(visits[nx]||0,hc[c]-1);if(pre||extra){const n=pre+extra+1;const key=nx+c;if(!res[key]||res[key].n<n)res[key]={s,e:nx,c,n,path:path.slice()}}}}
      else{visits[nx]=(visits[nx]||0)+1;rec(nx,at,left-1);visits[nx]--}path.pop()}};
  rec(s,-1,L);t.m=saved;return Object.values(res)}
function goodsGain(p,cards){const base=goodsBest(p);const q=Object.assign({},p,{res:p.res.concat(cards.filter(r=>r!=='fakir')),fk:p.fk+cards.filter(r=>r==='fakir').length});return goodsBest(q)-base+cards.filter(r=>r==='fakir').length*1.2}
function djValue(p,k){const d=DJ[k];let v=d.vp;const left=Math.max(1,12-G.round*1.2);
  if(d.cost)v+=Math.min(6,left*.6);if(k==='nakhla')v+=G.board.filter(t=>owner(t)===p.i).reduce((a,t)=>a+t.palm*2,0)+2;if(k==='wazira')v+=p.vz*2+2;if(k==='hikma')v+=p.el*2+2;if(k==='zarifa')v+=Math.floor(p.fk/2)*3;if(k==='majlis')v+=DJN.majlis*(p.dj.length+1);if(k==='hafiz')v-=2;   // nine points, but the power only wards
  if(['harith','qasra','khanjar','tariq','amir','dafa','amani'].includes(k))v+=left*.8;return v}
function bestSummon(p){let b=null,bv=-1e9;for(const k of G.djRow)for(const pay of summonPays(p)){const cost=pay.el*2+pay.fk*1.5;const v=djValue(p,k)-cost;if(v>bv){bv=v;b={k,pay}}}return {b,v:bv}}
function vizierValue(p,n){const others=G.pl.filter(q=>q.i!==p.i);let v=n*(hasDj(p,'wazira')?DJN.wazira:1);for(const q of others){const before=q.vz<p.vz,after=q.vz<p.vz+n;if(!before&&after)v+=10*(G.round>3?1:.7);else if(!after&&q.vz-p.vz<=n+2)v+=2}return v}
function killValue(p,n,tile){let best=0;for(const q of G.pl){if(q.i===p.i||hasDj(q,'sadim'))continue;if(q.vz){const leader=G.pl.every(x=>x.vz<=q.vz);best=Math.max(best,leader?6:2)}if(q.el)best=Math.max(best,3+(q.el>=2?1:0))}
  for(const t of G.board){if(t.block||!t.m.length||MDIST(tile,t.i)>n+p.fk)continue;if(t.m.length===1&&t.camel==null&&t.tent==null)best=Math.max(best,tileWorth(t)-2)}return best}
// gold from wish cards this walk would bring: the ones in my hand, and the one lying on the city
function wishGain(p,o,t,claim){if(!G.ex.sultan||!p.wish)return 0;let v=0;const s=[p.vz,p.el,p.res,t.camel,t.palm,t.pal];
  const at=k=>{const W=WISHES[k];if(!W.ev)return wishMet(p,k)?W.g:0;if(W.ev==='mason')return o.c==='builder'&&o.n*AROUND(o.e).filter(i=>G.board[i].blue&&!G.board[i].block).length>=15?W.g:0;
    const c=W.ev.slice(5);return o.c==='assassin'&&(G.board.some(x=>x.m.includes(c)&&MDIST(o.e,x.i)<=o.n)||G.pl.some(q=>q.i!==p.i&&!hasDj(q,'sadim')&&({vizier:q.vz,elder:q.el,artisan:q.art}[c]>0)))?W.g:0};
  if(o.c==='vizier')p.vz+=o.n;if(o.c==='elder')p.el+=o.n;if(o.c==='merchant')p.res=p.res.concat(G.market.slice(0,o.n).filter(r=>r!=='fakir'));if(claim)t.camel=p.i;if(t.k==='oasis')t.palm++;if(t.k==='village')t.pal++;
  for(const k of p.wish)v+=at(k);if(t.wish){const W=WISHES[t.wish];v+=(!W.ev&&wishMet(p,t.wish)?W.g:W.g*(G.endTrig?.1:.45))+(hasDj(p,'amani')?1:0)}
  [p.vz,p.el,p.res,t.camel,t.palm,t.pal]=s;return v}
// what sending a cutpurse is worth: my gain and part of what the rivals lose, against the 6 points it scores unused
function thiefWorth(p,k){const R=[];for(let j=1;j<G.np;j++){const q=P((p.i+j)%G.np);if(hasDj(q,'hafiz'))continue;const o=thiefOpts(q,k).map(g=>giveLoss(q,g)).sort((a,b)=>a-b);R.push(...(k==='merchant'?o.slice(0,2):o.slice(0,1)))}
  if(!R.length)return 0;R.sort((a,b)=>b-a);const n=k==='merchant'?2:1,mine=k==='vizier'?vizierValue(p,1):k==='assassin'&&!p.camels&&!p.tent?0:R.slice(0,n).reduce((a,b)=>a+b,0);return mine+R.reduce((a,b)=>a+b,0)*(.6/(G.np-1))}
function giveLoss(q,g){switch(g.kind){case 'tile':return tileWorth(G.board[g.i])+(G.board[g.i].k==='city'?10*(G.board.filter(t=>t.k==='city'&&owner(t)===q.i).length-1):0);
  case 'palm':return hasDj(q,'nakhla')?DJN.nakhla:3;case 'pal':return 5;case 'card':return g.r==='fakir'?1.5:goodsBest(q)-goodsBest(Object.assign({},q,{res:(a=>(a.splice(a.indexOf(g.r),1),a))(q.res.slice())}));
  case 'vizier':return vizierValue(Object.assign({},q,{vz:q.vz-1}),1);case 'dj':return djValue(q,g.k);case 'item':return itemValue(q,g.k)}return 0}
// what a thing on offer brings to the one who takes it
function takeGain(p,d){const g=d.g;if(g.kind==='card')return goodsGain(p,[g.r]);if(d.t!=null&&G.ex.sultan&&lakeNear(d.t))return 2*giveLoss(p,g);return g.kind==='dj'?djValue(p,g.k):giveLoss(p,g)}
// remK: the exact people left on the end tile, when the caller knows it (the walk hint)
function evalOutcome(p,o,remK){const t=G.board[o.e];let v=0;
  // after the move: what remains on the end tile?
  const baseM=o.e===o.s?[]:t.m;const visitsE=o.path.slice(1,-1).filter(i=>i===o.e).length;const extraC=o.n-1-baseM.filter(x=>x===o.c).length;const remain=remK!=null?remK:baseM.filter(x=>x!==o.c).length+Math.max(0,visitsE-extraC);
  const mine=owner(t)===p.i||(owner(t)==null&&remain<=0&&(p.camels>0||p.tent));const theirs=owner(t)!=null&&owner(t)!==p.i;
  if(owner(t)==null&&remain<=0&&(p.camels>0||p.tent))v+=tileWorth(t)+(t.k==='city'?10*G.board.filter(x=>x.k==='city'&&owner(x)===p.i).length:0)+(G.endTrig?0:1)-(p.camels<=2&&!aiAhead(p)?6:0);
  v+=wishGain(p,o,t,owner(t)==null&&remain<=0&&(p.camels>0||p.tent));if(p.thieves&&p.thieves.some(x=>x.k===o.c&&x.turn!==G.turn))v+=Math.max(0,thiefWorth(p,o.c)-THIEFVP);
  switch(o.c){case 'vizier':v+=vizierValue(p,o.n);break;case 'elder':v+=o.n*(hasDj(p,'hikma')?DJN.hikma:2)+(G.djRow.length?o.n*1.5:0);break;
    case 'merchant':v+=goodsGain(p,G.market.slice(0,o.n));break;case 'builder':{const blues=AROUND(o.e).filter(i=>G.board[i].blue&&!G.board[i].block).length;v+=o.n*blues;break}
    case 'assassin':v+=killValue(p,o.n,o.e);break;case 'artisan':v+=o.n*2.6+(G.items.length?4:0);break}
  switch(t.k){case 'village':v+=mine?5:theirs?-4:1;break;case 'oasis':v+=mine?(hasDj(p,'nakhla')?DJN.nakhla:3):theirs?-2.5:1;break;
    case 'sacred':{const pe=Object.assign({},p,{el:p.el+(o.c==='elder'?o.n:0)});const s=bestSummon(pe);if(s.b)v+=Math.max(0,s.v);break}
    case 'small':if(p.coins>=3)v+=Math.max(0,Math.max(...G.market.slice(0,3).map(r=>goodsGain(p,[r])))-3);break;
    case 'large':if(p.coins>=6){const f=G.market.slice(0,6);let b=0;for(let x=0;x<f.length;x++)for(let y=x+1;y<f.length;y++)b=Math.max(b,goodsGain(p,[f[x],f[y]]));v+=Math.max(0,b-6)}break;
    case 'exchange':if(p.coins>=4)v+=Math.max(0,Math.max(0,...G.market.map(r=>goodsGain(p,[r])))-4);break;
    case 'workshop':if(G.items.length&&(p.art||p.fk>=2))v+=3;break}
  if(G.boss&&G.boss.seat===p.i&&o.c===G.boss.favour)v+=G.boss.w||6;// campaign boss rule: this boss prefers one tribe
  return v+(Math.random()-.5)*aiNoise(p)*6}
function aiAhead(p){const s=scoreOf(p).total;return G.pl.every(q=>q.i===p.i||scoreOf(q).total<=s)}
function planTurn(p){const L=LVL[p.lv]||LVL.normal,cap=L.depth;const e=aiEase(p);p.__nz=aiNoise(Object.assign({},p,{__nz:null}))+e*2.5;let best=null,bv=-1e9;const all=[];
  for(const s of legalStarts())for(const o of outcomes(s,cap)){const v=evalOutcome(p,o);all.push([v,o]);if(v>bv){bv=v;best=o}}p.__nz=null;
  // a loose turn: any walk from the better half (more often while it leads), so the default rival makes human-sized mistakes
  let lp=(L.loose||0)+(e?.15*e:0);if(L.chase&&aiLead(p)<-L.chase)lp*=L.tight;if(lp&&all.length>3&&Math.random()<lp){all.sort((a,b)=>b[0]-a[0]);const h=all.slice(0,Math.max(2,Math.ceil(all.length*(L.pool||.5))));const pk=h[Math.floor(Math.random()*h.length)];best=pk[1];bv=pk[0]}return best&&Object.assign(best,{v:bv})}
function bestTurnValue(p){const b=planTurn(Object.assign({},p,{lv:'hard'}));return b?b.v:0}
// the next concrete move for side s
function aiMove(s){if(G&&G.tut&&typeof tutAIMove==='function'){const tm=tutAIMove(s);if(tm)return tm}
  const p=P(s);const vm=validMoves(s);if(!vm.length)return null;const by=a=>vm.filter(m=>m.act===a);
  if(G.q)return {act:'q',i:aiAnswer(G.q)};
  if(G.phase==='bid'){const L0=LVL[p.lv]||LVL.normal;if(L0.loose&&Math.random()<L0.loose*.6){const fr=vm.filter(m=>bidPrice(p,m.spot,m.fk)<=p.coins*.25);if(fr.length)return fr[Math.floor(Math.random()*fr.length)]}const v=bestTurnValue(p);const L=LVL[p.lv]||LVL.normal;const budget=Math.max(0,v*(aiEase(p)?L.bid*.5:L.bid)-2);let pick=vm[vm.length-1];let pv=-1;for(const m of vm){const pr=bidPrice(p,m.spot,m.fk);if(pr<=budget&&G.track[m.spot].cost>pv){pv=G.track[m.spot].cost;pick=m}}return pick}
  const dj=aiDjinn(p,vm);if(dj)return dj;const it=aiItem(p,vm);if(it)return it;
  switch(G.step){
  case 'move':{if(!G.move){AIPLAN=planTurn(p);if(!AIPLAN)return vm[0];return {act:'start',tile:AIPLAN.s}}
    const pl=AIPLAN;const k=G.move.path.length;const nx=pl&&pl.path[k];const steps=by('step');if(nx==null)return steps[0];const here=steps.filter(m=>m.tile===nx);if(!here.length)return steps[0];
    const last=G.move.hand.length===1;const want=pl.c;const cnt=G.move.hand.filter(x=>x===want).length;
    if(last)return here.find(m=>m.c===want)||here[0];if(nx===pl.e&&cnt>1){const m=here.find(m=>m.c===want);if(m)return m}
    return here.find(m=>m.c!==want)||here[0]}
  case 'thief':{const th=by('thief');return thiefWorth(p,th[0].k)>THIEFVP+(G.endTrig?0:1)?th[0]:th[th.length-1]}
  case 'tribe':{const tr=by('tribe');if(G.act.color==='builder'){const blues=AROUND(G.act.tile).filter(i=>G.board[i].blue&&!G.board[i].block).length;if(blues>=4&&p.fk)return tr[tr.length-1]||tr[0];return tr[0]}
    if(G.act.color==='assassin')return bestKill(p,tr);return tr[0]}
  case 'tile':{const tm=by('tile');const t=G.board[G.act.tile];
    if(t.k==='village'||t.k==='oasis'){let b=tm[0],bv=-1e9;for(const m of tm){if(m.place==null)continue;const tt=G.board[m.place];const v=owner(tt)===p.i?3:owner(tt)==null?0:-3;if(v>bv){bv=v;b=m}}return b}
    if(t.k==='sacred'){const s=bestSummon(p),th=tm.find(m=>m.thief);if(th&&(!s.b||THIEFVP+Math.min(5,Math.max(1,thiefWorth(p,th.thief)-THIEFVP))-th.pay.el*2-th.pay.fk*1.5>s.v))return th;if(s.b&&s.v>0)return tm.find(m=>m.dj===s.b.k&&same(m.pay,s.b.pay))||tm[tm.length-1];return tm[tm.length-1]}
    if(t.k==='city')return tm[0];
    let b=tm[tm.length-1],bv=0;for(const m of tm){if(!m.take)continue;const cost=t.k==='small'?3:t.k==='large'?6:4;const v=goodsGain(p,m.take.map(j=>G.market[j]))-cost;if(v>bv){bv=v;b=m}}
    if(t.k==='workshop'){const w=tm.find(m=>m.work==='art')||tm.find(m=>m.work==='fk');if(w)return w}return b}
  case 'sell':{// sell only when coins would win a close bid next round? keep it simple: sell duplicate-heavy sets late
    if(G.endTrig&&false)return by('sell')[0];return by('end')[0]}}
  return vm[0]}
function bestKill(p,tr){let b=tr[0],bv=-1e9;for(const m of tr){if(m.none)return m;const k=m.kill;let v=-k.fk*1.2;
    if(k.pl!=null){const q=P(k.pl);if(k.c==='vizier')v+=G.pl.every(x=>x.vz<=q.vz)?6:2;if(k.c==='elder')v+=3;if(k.c==='artisan')v+=2.5;v+=scoreOf(q).total>scoreOf(p).total?1.5:0}
    else{const t=G.board[k.tile];const left=t.m.length-(k.c2?2:1);if(left<=0&&t.camel==null&&t.tent==null&&(p.camels>0||p.tent))v+=tileWorth(t)-1;else v+=.5}
    for(const c of [k.c,k.c2])if(c&&(p.wish||[]).some(w=>WISHES[w].ev==='kill:'+c))v+=WISHES[p.wish.find(w=>WISHES[w].ev==='kill:'+c)].g;
    if(k.c2)v+=1.5;if(v>bv){bv=v;b=m}}return b}
function aiDjinn(p,vm){const ds=vm.filter(m=>m.act==='djinn');if(!ds.length)return null;
  for(const m of ds){const cheap=m.pay.fk?1.5:m.pay.el*2;
    if(m.k==='suqra')return m;
    if((m.k==='wahha'||m.k==='nuraya')&&owner(G.board[m.t])===p.i&&cheap<=2.5)return m;
    if((m.k==='jamal'||m.k==='fath')&&tileWorth(G.board[m.t])>=8+cheap&&!aiShort(p))return m;
    if(m.k==='qirsh'){const blues=AROUND(G.act.tile).filter(i=>G.board[i].blue).length;if(G.act.n*blues>=cheap+6)return m}
    if(m.k==='ruya'&&p.el>=3&&m.pay.el<=1)return m}return null}
function aiShort(p){return p.camels<=1}
// what an item is worth in the hand of player p (used when Crafters show items and by the ring)
const ITEMV={lamp:9,scimitar:6,ring:6,talisman:5,carpet:4,horn:3,flute:3};
function itemValue(p,k){return ITEMS[k].kind==='precious'?ITEMS[k].vp+(hasDj(p,'jawhar')?DJN.jawhar:0):ITEMV[k]}
function blade(p){let b=null,bv=0;for(const t of G.board)if(!t.block&&owner(t)==null&&t.m.length&&t.m.length<=2&&tileWorth(t)>bv){bv=tileWorth(t);b=t}return b}
function aiItem(p,vm){const it=vm.filter(m=>m.act==='item'),of=k=>it.filter(m=>m.k===k),late=G.endTrig||p.camels<=2;if(!it.length)return null;
  if(of('lamp').length){const s=G.djRow.map(k=>({k,v:djValue(p,k)})).sort((a,b)=>b.v-a.v)[0];return of('lamp').find(m=>m.dj===(s&&s.v>=7?s.k:'deck'))||of('lamp')[0]}
  if(of('ring').length&&(late||Math.max(...G.itemDisc.map(k=>itemValue(p,k)))>=7))return of('ring')[0];
  if(of('scimitar').length&&blade(p)&&(p.camels>0||p.tent))return of('scimitar')[0];
  if(of('talisman').length&&late){let b=null,bv=2;for(const m of of('talisman')){const v=tileWorth(G.board[m.to])-tileWorth(G.board[m.from]);if(v>bv){bv=v;b=m}}if(b)return b}
  // rug and pipe: only when they make the coming walk clearly better
  if(G.step==='move'&&!G.move&&(of('carpet').length||of('flute').length)){const best=()=>{const b=planTurn(Object.assign({},p,{lv:'hard'}));return b?b.v:-9},v0=best(),need=late?1:4;
    if(of('carpet').length){G.turnFx.carpet=1;const v=best();delete G.turnFx.carpet;if(v>=v0+need)return of('carpet')[0]}
    const f=pipePlan(p,of('flute'),best);if(f&&f.v>=v0+need)return f.m}
  if(of('horn').length&&(G.step==='tribe'&&G.act.color==='merchant'||G.step==='tile'&&G.board[G.act.tile].k==='small'&&p.coins>=3))return of('horn')[0];
  return null}
// the pipe gathers one colour: the colour with most people around the tile
function pipeColour(t){const n={};for(const j of ADJ(t))for(const c of G.board[j].m)n[c]=(n[c]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}
function pipePlan(p,ms,best){const n=t=>{const c=pipeColour(t);return ADJ(t).reduce((a,j)=>a+G.board[j].m.filter(x=>x===c).length,0)+G.board[t].m.filter(x=>x===c).length+(owner(G.board[t])==null&&G.board[t].m.every(x=>x===c)?2:0)};
  let b=null;for(const m of ms.slice().sort((x,y)=>n(y.t)-n(x.t)).slice(0,4)){const c=pipeColour(m.t),keep=[m.t,...ADJ(m.t)].map(j=>[j,G.board[j].m]);let left=5;for(const j of ADJ(m.t)){const a=G.board[j].m=G.board[j].m.slice();while(left&&a.includes(c)){a.splice(a.indexOf(c),1);G.board[m.t].m=G.board[m.t].m.concat(c);left--}}
    const v=best();for(const [j,a] of keep)G.board[j].m=a;if(!b||v>b.v)b={m,v}}return b}
function aiWantsTent(p,e){const t=G.board[e];const red=AROUND(e).filter(j=>!G.board[j].blue&&!G.board[j].block).length;return red>=5||(tileWorth(t)>=10&&red>=3)}
function aiAnswer(q){const p=P(q.who);switch(q.kind){
  case 'claim':return aiWantsTent(p,q.opts[1].d.e)?1:0;
  case 'item':{let b=0,bv=-1;q.opts.forEach((o,i)=>{const k=o.d.drawn?o.d.drawn[o.d.keep]:o.d.k;const v=itemValue(p,k);if(v>bv){bv=v;b=i}});return b}
  case 'djinn':{let b=0,bv=-1;q.opts.forEach((o,i)=>{const k=q.cards[i];const v=djValue(p,k);if(v>bv){bv=v;b=i}});return b}
  case 'flute':{const c=q.opts[1].d.left===5||!G.turnFx.pipe?G.turnFx.pipe=pipeColour(q.opts[1].d.t):G.turnFx.pipe;return Math.max(0,q.opts.findIndex(o=>o.d&&o.d.c===c))}
  case 'kill':{const b=blade(p);const i=q.opts.findIndex(o=>b&&o.d.tile===b.i);return Math.max(0,i)}
  case 'horn':{let b=0,bv=1;q.opts.forEach((o,i)=>{if(!o.d)return;const v=goodsGain(p,G.market.slice(0,o.d.at).concat(o.d.r));if(v>bv){bv=v;b=i}});return b&&q.opts[b].d.at<3?b:0}
  case 'thGive':{let b=0,bv=1e9;q.opts.forEach((o,i)=>{const v=giveLoss(p,o.d.g);if(v<bv){bv=v;b=i}});return b}
  case 'thTake':{let b=0,bv=-1e9;q.opts.forEach((o,i)=>{const v=takeGain(p,o.d);if(v>bv){bv=v;b=i}});return b}
  default:return 0}}

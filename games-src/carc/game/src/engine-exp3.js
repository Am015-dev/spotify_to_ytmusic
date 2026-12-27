// ---------- Rampart & Vine engine, the added boxes, part three (loaded after engine-exp2.js): the map markers (switch mk) and the game together against the fog (switch co) ----------
// x3Moves and doX3 serve every step of this file
function x3Moves(s){if(G.step==='mkup')return mkupMoves(s).concat([{act:'mkup',no:1}]);if(G.step==='wine')return wineMoves(s).concat([{act:'wine',no:1}]);if(G.step==='isle')return [{act:'isle',go:1},{act:'isle',go:0}];return G.co?coMoves():[]}
function doX3(m){if(m.act==='mkup')doMkup(m);else if(m.act==='wine')doWine(m);else if(m.act==='isle')doIsle(m);else if(G.co)coDo(m)}
// ---------- map markers (switch mk) ----------
// Thirty round markers, ten each in three colours (MKV: six worth 1, four worth 2). G.mk.on maps a square to its marker [colour,value]; p.mks holds the ones a seat has taken.
// The first sheet: they lie face down anywhere, and 4 points of them make a follower count as two (f.up) until he comes home.
// The second sheet: each colour lies on its ten printed spots. After a turn a follower may go to the isle (p.isl) for one more turn, once a round;
// three markers of one value or of three colours are spent at once and bring all of a seat's followers back.
const MKC=['plum','sky','amber'];
function mkLay(){const M=mapNow();if(M.spot){MAPB.spot.forEach((sq,c)=>{const v=shuffle(MKV.slice());sq.forEach((k,i)=>{if(!G.tiles[k])G.mk.on[k]=[c,v[i]]})});return}
  const bag=shuffle([0,1,2].flatMap(c=>MKV.map(v=>[c,v]))),free=new Set();
  M.grid.forEach((row,y)=>[...row].forEach((c,x)=>{const k=key(x,y);if(c!=='o'||G.tiles[k])return;
    for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N&&!TT[N.t].stub&&(!TT[N.t].mpc||edgeT(N.t,N.r,OPP(s))==='C'))return}free.add(k)}));
  // evenly: each marker takes, of six free squares, the one farthest from the markers that lie already; never side by side
  while(bag.length&&free.size){const f=[...free];let best=null,bd=-1;for(let i=0;i<6;i++){const k=f[rnd(f.length)],[x,y]=unkey(k),d=Math.min(99,...Object.keys(G.mk.on).map(q=>{const [a,b]=unkey(q);return (a-x)**2+(b-y)**2}));if(d>bd){bd=d;best=k}}
    G.mk.on[best]=bag.pop();free.delete(best);const [x,y]=unkey(best);for(let s=0;s<4;s++)free.delete(key(x+DX[s],y+DY[s]))}}
const mkSum=p=>P(p).mks.reduce((a,q)=>a+q[1],0);
function mkTake(c){const q=G.mk.on[c.k];if(!q)return;const p=P(c.p);delete G.mk.on[c.k];p.mks.push(q);
  pay(c.p,q[1],'extra','mk');lg(`${p.nm} takes ${q[0]===2?'an':'a'} ${MKC[q[0]]} marker: ${q[1]} point${q[1]>1?'s':''}.`,'good');fx('score',{r:-1,pts:q[1],win:[c.p],by:c.p,fs:[],extra:'mk',k:c.k});
  if(!mapNow().isle)return;
  const L=p.mks,eq=[1,2].map(v=>L.filter(z=>z[1]===v)).find(a=>a.length>2),all=[0,1,2].map(i=>L.find(z=>z[0]===i)),set=eq?eq.slice(0,3):all.every(Boolean)?all:null;   // shortcut: when both kinds of set are there, three of one value go
  if(!set)return;p.mks=L.filter(z=>!set.includes(z));const n=p.isl;p.isl=0;p.sup.f+=n;lg(`${p.nm} spends a set of three markers. ${n?`${n} follower${n>1?'s come':' comes'} back from the isle.`:'Nobody waits on the isle.'}`,n?'good':'');fx('isle',{p:c.p,n})}
// the first sheet, after the figure step: 4 points of markers for one follower on the map
function mkupMoves(s){const o=[],seen=new Set();for(const f of G.figs){if(f.p!==s||f.up||!isFol(f.k)||f.k==='big'||f.k==='may'||G.fd[find(f.s)].done)continue;const id=f.s+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'mkup',s:f.s,k:f.k})}}return o}
function mkupAsk(){const c=G.cur;if(!G.mk||mapNow().isle||mapNow().wine||c.mkD||mkSum(c.p)<4||!mkupMoves(c.p).length)return false;c.mkD=1;G.step='mkup';return true}
function doMkup(m){const c=G.cur,p=P(c.p);if(!m.no){const f=G.figs.find(q=>q.p===c.p&&q.s===m.s&&q.k===m.k&&!q.up);
    p.mks.sort((a,b)=>b[1]-a[1]);let need=4;p.mks=p.mks.filter(q=>{if(q[1]>need)return true;need-=q[1];return false});   // twos first: that always makes exactly 4
    f.up=1;lg(`${p.nm}’s ${FIGN[f.k]} on the ${FEAT[G.fd[find(f.s)].ty]} counts as two from now on.`,'good');fx('fig',G.sk[f.s])}
  finishTurn()}
// the third sheet, after the figure step: 2 points of one colour are a wine; one is sold a turn: 5 for any colour when the new tile meets a link over the border, 9 for the colour of the village it covers
function wineMoves(s){const k=G.cur.k,[x,y]=unkey(k),v=mapNow().wine[k],o=[],has=c=>P(s).mks.filter(q=>q[0]===c).reduce((a,q)=>a+q[1],0)>1;
  const T=G.tiles[k],out=[0,1,2,3].some(i=>{const N=G.tiles[key(x+DX[i],y+DY[i])];return N&&TT[N.t].stub&&edgeT(N.t,N.r,OPP(i))!=='X'});
  if(v!=null&&has(v))o.push({act:'wine',c:v,w:9});if(out)for(const c of [0,1,2])if(has(c))o.push({act:'wine',c,w:5});return o}
function wineAsk(){const c=G.cur;if(!G.mk||!mapNow().wine||c.mkD||!wineMoves(c.p).length)return false;c.mkD=1;G.step='wine';return true}
function doWine(m){const c=G.cur,p=P(c.p);if(!m.no){const L=p.mks,two=L.findIndex(q=>q[0]===m.c&&q[1]===2);if(two>=0)L.splice(two,1);else for(let i=0;i<2;i++)L.splice(L.findIndex(q=>q[0]===m.c),1);
    pay(c.p,m.w,'extra','wine');lg(`${p.nm} sells ${m.c===0?'plum':m.c===1?'sky':'amber'} wine ${m.w===9?'to the village':'over the border'}: ${m.w} points.`,'good');fx('score',{r:-1,pts:m.w,win:[c.p],by:c.p,fs:[],extra:'wine',k:c.k})}
  finishTurn()}
// the second sheet, after the turn: a follower goes to the isle for one more turn
function isleAsk(){const c=G.cur;if(!G.mk||!mapNow().isle||G.mk.asked||!c||!c.k||!(P(c.p).sup.f>0)||!tilesLeft())return false;G.mk.asked=1;G.step='isle';return true}
function doIsle(m){const p=G.cur.p;if(!m.go){G.step=null;turnsOver();return}P(p).sup.f--;P(p).isl++;G.stats.bonus++;lg(`${P(p).nm} sends a follower to the isle and takes another turn.`,'good');startTurn(p,true)}
// ---------- the computer ----------
function aiX3(s,lv){
  if(G.step==='isle')return {act:'isle',go:(tilesLeft()<G.np*3?P(s).sup.f>1:P(s).sup.f>4&&P(s).isl<(lv==='easy'?1:3))?1:0};
  if(G.step==='wine'){const ms=wineMoves(s);return ms.find(m=>m.w===9)||ms.sort((a,b)=>P(s).mks.filter(q=>q[0]===b.c).length-P(s).mks.filter(q=>q[0]===a.c).length)[0]}
  if(G.step==='mkup'){let best=null,bv=lv==='easy'?1:tilesLeft()<G.np*3?.1:.9;
    for(const m of mkupMoves(s)){const r=find(m.s),f=G.figs.find(q=>q.p===s&&q.s===m.s&&q.k===m.k&&!q.up),d=descRoot(r,lv),w=worth(d,lv)*(d.p!=null?d.p:1),val=()=>{const h=shares(figsIn(r)),n=Object.keys(h).length;return h[s]?w*(n>1?.5:1):0};
      const a=val();f.up=1;const b=val();delete f.up;if(b-a>bv){bv=b-a;best=m}}
    return best||{act:'mkup',no:1}}
  return null}
// what a marker on the square is worth to the seat that lays a tile there (its value is hidden: 1.4 on average)
const mkGain=(q,lv)=>G.mk&&G.mk.on[key(q.x,q.y)]&&lv!=='easy'?2.2:0;
// the third sheet: a square where a wine in hand can be sold
function wineGain(q,s,lv){if(!G.mk||!mapNow().wine||lv==='easy')return 0;const has=c=>P(s).mks.filter(z=>z[0]===c).reduce((a,z)=>a+z[1],0)>1,v=mapNow().wine[key(q.x,q.y)];if(v!=null&&has(v))return 9;
  return [0,1,2].some(has)&&[0,1,2,3].some(i=>{const N=G.tiles[key(q.x+DX[i],q.y+DY[i])];return N&&TT[N.t].stub&&edgeT(N.t,N.r,OPP(i))!=='X'})?4.5:0}
// ---------- together against the fog (switch co: the level, 1 to 6) ----------
// G.co = {lv, n: people at the table, on: tile key -> ghosts, bur: graveyard key -> the colour buried there, sc: points (level 6: m, one marker for each of the first three colours),
// gi: targets reached, pile: tiles left in the pile in use, out: piles not opened yet, hd: hounds on the way}. A colour is a seat of G.pl; with one or two people each plays several (coOwn).
// The turn after the tile is a list of tasks, G.cur.q; coRun does them one by one and stops where somebody has to choose (G.step, G.cur.ask).
const COLV=[null,{g:15,t:[50]},{g:15,t:[75]},{g:15,t:[15,50,100]},{g:13,t:[20,60,120]},{g:13,t:[15,50,100]},{g:12,t:[10,25,50]}];
const coLv=()=>COLV[G.co.lv],coSum=()=>Object.values(G.co.on).reduce((a,b)=>a+b,0),coLeft=()=>coLv().g-coSum();
const coOwn=s=>G.pl.map(p=>p.i).filter(i=>i%G.co.n===s);
const coAdd=(k,n)=>{if(n>0)G.co.on[k]=(G.co.on[k]||0)+n};
const coCut=(k,n)=>{const q=Math.min(n,G.co.on[k]||0);if(q){G.co.on[k]-=q;if(!G.co.on[k])delete G.co.on[k]}return q};
const coSay=(t,c,h,x)=>{lg(t,c);fx('co',{p:G.cur.p,say:t,h,...(x||{})})};
function coInit(n){const L=COLV[G.ex.co],N=G.stack.length,k=L.t.length>1?N/3:N;G.co={lv:G.ex.co,n,on:{'0,0':1,'1,1':2},bur:{},sc:0,gi:0,pile:k,out:L.t.length>1?[k,k]:[]};if(G.ex.co===6)G.co.m=[0,0,0]}
// before each draw: a pile (or the bag) that is empty before its target is reached ends the game
function coDry(){if(!G.stack.length||G.co.pile<1){coEnd(false,'tiles');return true}G.co.pile--;return false}
function coEnd(win,why){G.step=null;G.over={win:win?G.pl.map(p=>p.i):[],scores:G.pl.map(p=>p.score),co:1,why};G.winner=win?'Everybody':'The fog';
  G.winText=win?`Level ${G.co.lv} is won. The valley is free.`:why==='ghosts'?'The fog wins: no ghosts are left to put down.':'The fog wins: the tiles ran out too early.';lg(G.winText,'big');fx('win')}
// the fog bank of a tile: the tiles it covers, and whether a foggy side still lacks its other half (the inner sides of the start tile do not count)
function coBank(k){const ks=new Set([k]),q=[k];let open=0,dead=0;
  while(q.length){const a=q.pop(),T=G.tiles[a],[x,y]=unkey(a);for(let s=0;s<4;s++){if(!fogAt(T.t,T.r,s))continue;const n=key(x+DX[s],y+DY[s]),N=G.tiles[n];if(N&&TT[T.t].ruin&&TT[N.t].ruin)continue;
    if(!N){open++;continue}if(!fogAt(N.t,N.r,OPP(s))){open++;dead++;continue}if(!ks.has(n)){ks.add(n);q.push(n)}}}
  return {ks:[...ks],open,dead}}
const coYard=k=>!!(G.tiles[k]&&TT[G.tiles[k].t].yard),coHaunt=()=>G.co.lv>4;
const coYards=()=>G.order.filter(k=>coYard(k)&&G.co.bur[k]==null);   // the open graveyards
const near=(k,own)=>{const [x,y]=unkey(k),o=[];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(own||a||b)o.push(key(x+a,y+b));return o};
const coClosed=k=>{const [x,y]=unkey(k);return coHaunt()?near(k).every(q=>G.tiles[q]):[0,1,2,3].every(s=>G.tiles[key(x+DX[s],y+DY[s])])};
const coMid=f=>G.sk[f.s];
function coPlaced(){G.cur.q=[['bank'],['bury'],['ghosts'],['fig']];coRun()}
function coRun(){const q=G.cur.q;while(q.length&&!G.over)if(coTask(q.shift()))return}
function coAsk(step,a){G.step=step;G.cur.ask=a;G.cur.askN=(G.cur.askN||0)+1;return true}
function coTask([w,a,b]){const c=G.cur,q=c.q,C=G.co;
  if(w==='bank'){const T=G.tiles[c.k];if(!TT[T.t].fog)return false;const B=coBank(c.k);if(!B.open){c.fin=1;let n=0;for(const k of B.ks)n+=coCut(k,99);coSay(n?`The fog bank is closed. ${n} ghost${n>1?'s leave':' leaves'} the map.`:'The fog bank is closed.','good','The fog')}return false}
  if(w==='bury'){for(const k of coYards())if(coClosed(k))q.unshift(['bury1',k]);return false}
  if(w==='bury1'){if(G.figs.length)return coAsk('cobury',{k:a});const p=coOwn(c.p).concat(G.pl.map(p=>p.i)).find(i=>P(i).sup.f>0);P(p).sup.f--;coBury(a,p,null);return false}
  if(w==='ghosts'){const T=G.tiles[c.k],d=TT[T.t];let list=[];
    if(d.fog&&!c.fin){let n=d.gs;if(fogTouch(T.t,T.r,...unkey(c.k)).o)n--;if(n>0){list=Array(n).fill(c.k);if(!coHaunt()&&coYards().length)list.push('yard')}}
    if(d.yard&&coHaunt())list=near(c.k).filter(k=>G.tiles[k]&&TT[G.tiles[k].t].fog);
    if(!list.length)return false;if(list.length>coLeft()){coEnd(false,'ghosts');return true}
    let y=0;for(const k of list)if(k==='yard')y=1;else coAdd(k,1);
    coSay(`${list.length} ghost${list.length>1?'s come':' comes'}. ${coLeft()} left.`,'bad','Ghosts');
    if(y){const Y=coYards();if(Y.length>1)return coAsk('coyard',{});coAdd(Y[0],1)}return false}
  if(w==='fig'){if(coFigMoves(c.p).length>1){G.step='fig';return true}q.push(['score']);return false}
  if(w==='score'){const dead=k=>near(k).some(n=>G.tiles[n]&&TT[G.tiles[n].t].back),rs=[...finRoots(c),...finPriories(c).filter(r=>{const F=G.fd[r],k=key(F.x,F.y);return !coYard(k)&&!dead(k)})];
    q.push(...rs.map(r=>['feat',r]),...(coHaunt()?[['dead']]:[]),['end']);return false}
  if(w==='feat'){const F=G.fd[a],fs=figsIn(a);if(F.done)return false;if(!fs.length){F.done=1;return false}
    const pts=featPoints(F,true),cols=[...new Set(fs.map(f=>f.p))];
    if(coSum())return coAsk('cocut',{r:a,pts,cols});coScore(a,pts,cols);return false}
  if(w==='pay'){if(!C.m){C.sc+=b;return false}if(a<3){C.m[a]+=b;return false}return coAsk('comark',{col:a,pts:b})}
  if(w==='reach'){const t=coLv().t[C.gi];if(!(C.m?C.m.every(v=>v>=t):C.sc>=t))return false;
    if(C.gi===coLv().t.length-1){coEnd(true);return true}
    C.gi++;C.pile+=C.out.shift();coSay(`${t} points are reached. The next pile is open.`,'good','Hound '+C.gi);
    q.unshift(['hound',C.gi],['reach']);return false}
  if(w==='hound'){if(G.figs.length)return coAsk('cohound',{n:a});lg('No follower is on the map. The hound stays home.');return false}
  if(w==='dog'){const n=coSum();coSay(`The hound scores ${n} for the ghosts on the map.`,'good','The hound');if(n)q.unshift(['pay',a,n],['reach']);return false}
  if(w==='dead'){if(!coYards().length||!G.stack.length||C.pile<1)return false;return coAsk('codead',{})}
  nextPlayer(false);return true}
// a finished feature pays every colour in it; its followers go home, then a hound that stood there is scored
function coScore(r,pts,cols){const fs=figsIn(r),q=G.cur.q,ty=ghPlace(G.fd[r])==='crag'?'old castle':FEAT[G.fd[r].ty],by=cols.map(i=>P(i).nm);G.fd[r].done=1;
  if(pts)coSay(`The ${ty} scores ${pts*cols.length}${cols.length>1?`: ${pts} each for ${by.join(' and ')}`:` for ${by[0]}`}.`,'good','Points',{r});
  const dogs=fs.filter(f=>f.hd).map(f=>['dog',f.p]);q.unshift(...(pts?cols.map(i=>['pay',i,pts]):[]),['reach'],...dogs);
  G.stats.scored[FEAT[G.fd[r].ty]]=(G.stats.scored[FEAT[G.fd[r].ty]]||0)+1;sendHome(fs)}
function coBury(k,p,f){G.co.bur[k]=p;const n=coCut(k,99);coSay(`A follower of ${P(p).nm} rests in the graveyard.${n?` ${n} ghost${n>1?'s leave':' leaves'} it.`:''}${f&&f.hd?' The hound runs home.':''}`,'','Graveyard')}
// a follower of any own colour on a road, a town or an old castle of the new tile that nobody holds
function coFigMoves(s){const T=G.tiles[G.cur.k],o=[{act:'skip'}],own=coOwn(s);if(!T)return o;
  TSEG[T.t].forEach((g,i)=>{if(g.ty!=='R'&&g.ty!=='C'&&!(g.ty==='M'&&TT[T.t].crag))return;if(figsIn(find(T.s0+i)).length)return;for(const c of own)if(P(c).sup.f>0)o.push({act:'fig',k:'f',l:i,...(own.length>1?{c}:{})})});return o}
function coFig(m){const c=G.cur,p=m.c!=null?m.c:c.p,T=G.tiles[c.k],g=TSEG[T.t][m.l];P(p).sup.f--;G.figs.push({p,k:'f',s:T.s0+m.l});c.figPlaced={k:'f',l:m.l};
  lg(`${P(p).nm} puts a follower on the ${g.ty==='M'?'old castle':FEAT[g.ty]}.`);fx('fig',c.k);finishTurn()}
const coOnce=l=>{const seen=new Set();return l.filter(m=>{const k=JSON.stringify(m);return !seen.has(k)&&seen.add(k)})};
function coMoves(){const a=G.cur.ask,on=k=>G.co.on[k]>0,who=act=>coOnce(G.figs.map(f=>({act,s:f.s,p:f.p})));
  switch(G.step){
    case 'cobury':case 'cohound':return who(G.step);
    case 'coyard':return coYards().map(k=>({act:'coyard',k}));
    case 'cocut':return [{act:'cocut',pts:1}].concat(Object.keys(G.co.on).filter(on).map(k=>({act:'cocut',k})));
    case 'comark':return [0,1,2].map(i=>({act:'comark',i}));
    case 'codog':return near(a.k,1).filter(k=>on(k)&&!a.used.includes(k)).map(k=>({act:'codog',k})).concat([{act:'codog',no:1}]);
    case 'codead':return [...new Set(coYards().flatMap(k=>near(k)))].filter(k=>!G.tiles[k]).map(k=>({act:'codead',k}))}
  return []}
function coDo(m){const c=G.cur,a=c.ask,fig=()=>G.figs.find(f=>f.s===m.s&&f.p===m.p);
  if(m.act==='cobury'){const f=fig();G.figs.splice(G.figs.indexOf(f),1);coBury(a.k,f.p,f)}
  else if(m.act==='coyard')coAdd(m.k,1);
  else if(m.act==='cocut'){if(m.pts)coScore(a.r,a.pts,a.cols);else{const n=coCut(m.k,3);   // shortcut: always as many as there are, up to 3; the rule lets you take fewer
      coSay(`No points: ${n} ghost${n>1?'s leave':' leaves'} the map instead.`,'good','Ghosts',{r:a.r});coScore(a.r,0,a.cols)}}
  else if(m.act==='comark'){G.co.m[m.i]+=a.pts;lg(`${a.pts} for ${P(m.i).nm}’s marker.`)}
  else if(m.act==='cohound'){const f=fig();f.hd=a.n;coSay(`The hound runs to a follower of ${P(f.p).nm}.`,'good','Hound '+a.n);const k=coMid(f);if(near(k,1).some(q=>G.co.on[q])){coAsk('codog',{k,used:[]});return}}
  else if(m.act==='codog'){if(!m.no){const n=coCut(m.k,3);a.used.push(m.k);coSay(`The hound chases ${n} ghost${n>1?'s':''} away.`,'good','The hound');if(a.used.length<2&&coMoves().length>1){coAsk('codog',a);return}}}
  else if(m.act==='codead'){G.stack.pop();G.co.pile--;place(TT.length-1,0,...unkey(m.k));coSay('A tile lies face down at the graveyard. Nothing beside it can be finished.','bad','Haunted graveyard');c.q.unshift(['bury'])}
  coRun()}
// ---------- the computer, together against the fog ----------
// COK: the weights of the plan, tuned on whole games (together-test.js)
const COK={g0:.35,g1:3.25,end:.8,z:.58,dead:.41,open:.1,yard:1,yfill:1,cut:1.46,claim:.78,mix:1,hold:.8,n0:.1,n1:.6,n2:1.2};
// level 6: points count for the colours whose marker still lacks some
const coNeed=c=>{if(!G.co.m)return 1;const t=coLv().t[G.co.gi],T=coLv().t[2],m=c<3?G.co.m[c]:Math.min(...G.co.m);return m>=T?COK.n0:m>=t?COK.n1:COK.n2};
function aiCo(s,lv){lv=lv||lvOf(s);
  if(G.step==='place'){const p=coPlan(s,lv);AIPLAN={turn:G.turn,p:s,fig:p.fig};return p.place}
  if(G.step==='fig')return AIPLAN&&AIPLAN.turn===G.turn&&AIPLAN.p===s&&AIPLAN.fig&&isLegal(AIPLAN.fig,s)?AIPLAN.fig:coBestFig(s);
  const ms=coMoves(),on=k=>G.co.on[k]||0,top=(l,v)=>l.reduce((b,m)=>{const x=v(m);return !b||x>b.x?{m,x}:b},null).m,pot=m=>coPot(descOf(find(m.s)));
  if(lv==='easy'&&G.step!=='cocut'&&G.step!=='codog')return ms[rnd(ms.length)];
  if(G.step==='cobury')return top(ms,m=>-pot(m)-(figOf(m).hd?20:0));
  if(G.step==='coyard')return top(ms,m=>near(m.k).filter(q=>G.tiles[q]).length);
  if(G.step==='comark')return top(ms,m=>-G.co.m[m.i]);
  if(G.step==='cohound')return top(ms,m=>near(G.sk[m.s],1).map(on).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+Math.min(3,b),0)+pot(m)*.05);
  if(G.step==='codog')return top(ms,m=>m.no?-1:on(m.k));
  if(G.step==='codead')return top(ms,m=>{const [x,y]=unkey(m.k);let v=0;for(let i=0;i<4;i++){const n=key(x+DX[i],y+DY[i]),N=G.tiles[n];if(!N||TT[N.t].back)continue;for(const g of sideOwn(N.t,N.s0,(OPP(i)-N.r+4)%4)){const r=find(g);if(!G.fd[r].done)v-=figsIn(r).length?4+coPot(descOf(r))*.3:1}if(fogAt(N.t,N.r,OPP(i)))v-=1.5}return v});
  // points, or three ghosts away? Ghosts weigh more the fewer are left; close to a target with a short pile the points count more
  const a=G.cur.ask,L=coLeft(),t=coLv().t[G.co.gi],have=G.co.m?Math.min(...G.co.m):G.co.sc,pts=a.pts*a.cols.reduce((q,c)=>q+coNeed(c),0),best=top(ms.filter(m=>m.k),m=>on(m.k)),n=Math.min(3,on(best.k));
  if(!G.co.m&&have+pts>=t)return ms[0];
  const w=COK.cut*(L<=2?6:L<=4?3:L<=6?1.6:.7);return n*w>pts*(t-have>G.co.pile*1.6?1.4:1)?best:ms[0]}
const figOf=m=>G.figs.find(f=>f.s===m.s&&f.p===m.p);
const coCols=fs=>{const c=[...new Set(fs.map(f=>f.p))];return c.length?Math.max(.1,c.reduce((a,i)=>a+coNeed(i),0))*(c.length>1?COK.mix:1):0};
const descOf=r=>{const F=G.fd[r];return {ty:F.ty,n:(F.tiles||[]).length,pen:F.pen||0,oe:F.oe?F.oe.length:0,cols:coCols(figsIn(r)),F}};
// what an open feature is worth to everybody: its points for each colour in it times the chance that it is finished
function coPot(d){const z=G.co.pile+G.co.out.length*20<12?COK.z*.77:COK.z;if(d.ty==='M'){const n=d.nb!=null?d.nb:nbrCount(d.F.x,d.F.y);return 2*(d.fog!=null?d.fog:fogRound(d.F.x,d.F.y,1))*Math.pow(COK.end,9-n)}
  return (d.ty==='C'?2*(d.n+d.pen):d.n)*(d.cols||1)*Math.pow(z,d.oe)}
function coPlan(s,lv){const t=G.cur.t,d=TT[t],left=coLeft(),gw=COK.g0+COK.g1/(1+left),own=coOwn(s).filter(c=>P(c).sup.f>0),yards=coYards(),all=[],supply=own.reduce((a,c)=>a+P(c).sup.f,0);
  for(const q of legalPlacements(t)){const k=key(q.x,q.y),pr=probe(t,q.r,q.x,q.y);let v=0,add=0;
    if(d.fog){G.tiles[k]={t,r:q.r,s0:0};const B=coBank(k);delete G.tiles[k];const inB=B.ks.reduce((a,n)=>a+(G.co.on[n]||0),0);
      if(!B.open)v+=inB*gw+1;else{add=d.gs-(fogTouch(t,q.r,q.x,q.y).o?1:0);if(add>0&&!coHaunt()&&yards.length)add++;v-=B.dead*(COK.dead+.25*inB)+COK.open*B.open}}
    else for(let i=0;i<4;i++){const N=G.tiles[key(q.x+DX[i],q.y+DY[i])];if(N&&fogAt(N.t,N.r,OPP(i)))v-=COK.dead+.25*(G.co.on[key(q.x+DX[i],q.y+DY[i])]||0)}
    if(d.yard&&coHaunt())add=near(k).filter(n=>G.tiles[n]&&TT[G.tiles[n].t].fog).length;
    if(add>left)v-=1000;v-=Math.max(0,add)*gw;
    for(const y of yards)if(coHaunt()?near(y).includes(k):[0,1,2,3].some(i=>key(q.x+DX[i],q.y+DY[i])===y))v+=COK.yard*(coHaunt()?3:1.5+.5*(G.co.on[y]||0));
    if(d.yard)v+=COK.yfill*(coHaunt()?near(k).filter(n=>G.tiles[n]).length:[0,1,2,3].filter(i=>G.tiles[key(q.x+DX[i],q.y+DY[i])]).length);
    const ds=pr.groups.map(g=>g.ty==='C'||g.ty==='R'?{ty:g.ty,n:g.tiles,pen:g.pen,oe:g.oe.length,cols:coCols(g.figs)}:null);
    pr.groups.forEach((g,i)=>{const e=ds[i];if(!e||!e.cols)return;v+=coPot(e)*(g.done?1.05:1)-g.roots.reduce((a,r)=>a+(figsIn(r).length?coPot(descOf(r)):0),0);if(g.done)v+=.5*g.figs.length});
    for(const r of pr.mons)if(figsIn(r).length)v+=3;
    for(const f of G.figs){const F=G.fd[find(f.s)];if(F.ty==='M'&&Math.max(Math.abs(F.x-q.x),Math.abs(F.y-q.y))===1)v+=.5+(d.fog?1.2:0)}
    let bf=null,bv=0;if(own.length)pr.groups.forEach((g,i)=>{if(g.figs.length)return;let w=0;
      if(ds[i])w=coPot(ds[i])*(g.done?1:COK.hold)+(g.done?.5:0);else if(g.ty==='M'&&d.crag){const nb=nbrCount(q.x,q.y)+1;w=coPot({ty:'M',nb,fog:fogRound(q.x,q.y,0)+1+.6*(9-nb)})+1}else return;
      if(!g.done)w-=COK.claim*(supply<2?2.6:supply<3?1.4:.5);if(w>bv){bv=w;bf=g.segs[0]}});
    v+=bv+.15*nbrCount(q.x,q.y);
    all.push({v,place:{act:'place',x:q.x,y:q.y,r:q.r},fig:bf==null?{act:'skip'}:{act:'fig',k:'f',l:bf,...(coOwn(s).length>1?{c:coCol(own)}:{})}})}
  all.sort((a,b)=>b.v-a.v);return lv==='easy'?all[rnd(Math.min(6,all.length))]:lv==='normal'&&all.length>1&&rnd(5)===0?all[1]:all[0]}
// which of the own colours goes down: the one with most followers left; in level 6 first a colour whose marker is behind
const coCol=own=>own.slice().sort((a,b)=>(G.co.m?(a<3?G.co.m[a]:99)-(b<3?G.co.m[b]:99):0)||P(b).sup.f-P(a).sup.f)[0];
function coBestFig(s){let best={act:'skip'},bv=.4;for(const m of coFigMoves(s)){if(m.act==='skip'||m.c!=null&&m.c!==coCol(coOwn(s).filter(c=>P(c).sup.f>0)))continue;const e=descOf(find(G.tiles[G.cur.k].s0+m.l)),v=coPot(e);if(v>bv){bv=v;best=m}}return best}

// ---------- computer players ----------
// easy: random legal placement with a bias toward points; normal: greedy value of placement + follower incl. completion odds;
// hard: adds field/majority weighting and a one-ply look at the tiles still in the bag (can each open side still be filled?).
let AIPLAN=null;var EASYK={good:60,drop:30,claim:30,keep:1};var HARDK={a:2,b:4,f:0,top:3,types:6,w:.6,cap:36};
const LVL={easy:{opp:.3,slots:false},normal:{opp:.8,slots:false},hard:{opp:.9,slots:true}};
// finer strength: sk 0..200 mixes two levels per turn (a hash of seed and turn, no rnd, so the same answer all turn)
function turnHash(){let h=Math.imul((G.seed|0)^0x5bd1e995,0x9E3779B1)^Math.imul(G.turn+1,0x85EBCA77);h^=h>>>15;h=Math.imul(h,0x2C1B3C6D);h^=h>>>12;return (h>>>0)%100}
function lvOf(s){const p=P(s);if(typeof p.sk==='number'){const base=p.sk<100?'easy':'normal',next=p.sk<100?'normal':'hard';const th=p.sk>=200?100:p.sk%100;return turnHash()<th?next:base}return LVL[p.lv]?p.lv:'normal'}
// style: optional multipliers on what a seat wants, by feature type {C,R,M,F} (M also for gardens), and opp
function sty(p,k){const st=p.style;if(!st)return 1;const v=st[k]!=null?st[k]:k==='G'?st.M:null;return v!=null?v:1}
// ---- what is still in the bag (public: anyone can count the tiles) ----
let FITC={key:'',m:{}};
function poolCounts(){const c={};for(const t of G.stack)c[t]=(c[t]||0)+1;for(const t of G.rstack)c[t]=(c[t]||0)+1;if(G.lake!=null)c[G.lake]=(c[G.lake]||0)+1;return c}
function fitCount(cx,cy,virt){const ck=G.turn+':'+tilesLeft();if(FITC.key!==ck){FITC={key:ck,m:{},pool:poolCounts()}}
  const need=[];for(let s=0;s<4;s++){const nx=cx+DX[s],ny=cy+DY[s];if(virt&&virt.x===nx&&virt.y===ny)need.push(edgeT(virt.t,virt.r,OPP(s)));else{const N=G.tiles[key(nx,ny)];need.push(N?edgeT(N.t,N.r,OPP(s)):'-')}}
  need.forEach((e,s)=>{if(e==='X')need[s]='-'});   // the open half of a square asks for nothing
  const sig=need.join('');if(FITC.m[sig]!=null)return FITC.m[sig];let n=0;
  for(const t in FITC.pool){const tt=+t;if(isRiver(tt))continue;for(let r=0;r<4;r++){let ok=true;for(let s=0;s<4;s++)if(need[s]!=='-'&&edgeT(tt,r,s)!==need[s]){ok=false;break}if(ok){n+=FITC.pool[t];break}}}
  return FITC.m[sig]=n}
// chance that a road/town with these open edges gets finished
function pDone(oe,lv,virt){if(!oe.length)return 1;const left=tilesLeft();if(left<=0)return 0;const cells=[...new Set(oe.filter(e=>!tunE(e)&&!e.endsWith(',4')).map(e=>{const [x,y,s]=e.split(',').map(Number);return key(x+DX[s],y+DY[s])}))];
  const m=cells.length;const base=Math.max(.03,Math.pow(.78,m)*Math.min(1,left/(4*m+2)))*Math.pow(.5,oe.filter(tunE).length)*Math.pow(.2,oe.filter(e=>e.endsWith(',4')).length);   // ,4: a long side waits for a fitting half tile
     // an open tunnel mouth halves the chance
  if(LVL[lv].slots){// one-ply look at the bag: can each open side still be filled by some tile that is left?
    let q=1;for(const c of cells){const [x,y]=unkey(c);const f=fitCount(x,y,virt);if(!f)return 0.02;q*=Math.min(1,.55+f/left*3)}return base*q}
  return base}
// the small-set helpers: little buildings (switch lb) on keys, bars (switch go) on keys, the mage and witch (switch mg, G.mag) on roots
function hbOf(keys){return G.ex.lb?houseSum(keys):0}
function hbOfG(g,virt){return G.ex.lb?houseSum(gKeys(g,virt)):0}
function barsOn(keys){let n=0;for(const k of keys)n+=G.gold&&G.gold[k]||0;return n}
function mgBonus(roots,n){if(!G.ex.mg||!G.mag)return 0;const on=s=>s!=null&&roots.includes(find(s));return on(G.mag.w)?-1:on(G.mag.m)?n:0}   // -1: the witch halves it (see worth)
// the keys a feature covers for bars and buildings: a town or road its tiles, a priory its 3x3 (at = its centre)
function gKeys(g,virt){if(g.ty==='M'||g.ty==='G'){const at=g.roots.length?G.fd[g.roots[0]]:virt;return at?houseKeys({ty:'M',x:at.x,y:at.y}):[]}
  return g.roots.reduce((a,r)=>a.concat(G.fd[r].tiles),virt?[key(virt.x,virt.y)]:[])}
// summary of a feature for valuing: from a board root or a probe group
function descRoot(r,lv){const F=G.fd[r];if(F.ty==='C'||F.ty==='R')return {ty:F.ty,tiles:units(F).length,oe:F.oe,pen:F.pen||0,cat:F.cat,inn:F.inn,done:F.done,p:F.done?1:pDone(F.oe,lv),sg:!!F.sg,mg:mgBonus([r],units(F).length),hb:hbOf(F.tiles)};
   if(F.ty==='M'||F.ty==='G'){const nb=nbrCount(F.x,F.y);return {ty:'M',nb,done:F.done,...ghDesc(F.x,F.y),vin:F.ty==='M'&&G.ex&&G.ex.hi?priVin(F.x,F.y):0,duel:F.done?1:duelMul(F.x,F.y),hb:hbOf(houseKeys(F))}}
  const cs=[],sgc=[];const seen=new Set();for(const c of F.ct){const q=find(c);if(seen.has(q))continue;seen.add(q);const C=G.fd[q];cs.push(C.done?1:pDone(C.oe,lv));sgc.push(!!C.sg)}return {ty:'F',cities:cs,sgc,roots:[r]}}
// the hills box: a group of the new tile with the new tile on a hill sets hillNew (see shares)
function descGroup(g,pr,lv,virt){const d=descGroup0(g,pr,lv,virt);if(virt&&G.ex&&G.ex.hi&&TT[virt.t].hill)d.hillNew=1;return d}
function descGroup0(g,pr,lv,virt){  if(g.ty==='C'||g.ty==='R')return {ty:g.ty,tiles:g.tiles,oe:g.oe,pen:g.pen||0,cat:g.cat,inn:g.inn,done:g.done,p:g.done?1:pDone(g.oe,lv,virt),sg:g.ty==='C'&&sgOf(g,virt),mg:mgBonus(g.roots,g.tiles),hb:hbOfG(g,virt)};
  if(g.ty==='M'||g.ty==='G'){let vin=0;if(g.ty==='M'&&G.ex&&G.ex.hi){if(g.roots.length){const F=G.fd[g.roots[0]];vin=priVin(F.x,F.y,virt)}else if(virt)vin=priVin(virt.x,virt.y)}const at=g.roots.length?G.fd[g.roots[0]]:virt;return {ty:'M',nb:g.nb,done:g.done,...(at?ghDesc(at.x,at.y,virt):{}),vin,duel:g.done||!at?1:duelMul(at.x,at.y,virt),hb:hbOfG(g,virt)}}
  // field: its towns after this placement (a town joined by this tile is looked up in its new group)
  const rootToG={};pr.groups.forEach((q,j)=>{if(q.ty==='C')for(const r of q.roots)rootToG[r]=j});const seen=new Set();const cs=[],sgc=[];
  const addG=j=>{if(seen.has('g'+j))return;seen.add('g'+j);const q=pr.groups[j];cs.push(q.done?1:pDone(q.oe,lv,virt));sgc.push(sgOf(q,virt))};
  for(const r of g.cityRoots){if(rootToG[r]!=null)addG(rootToG[r]);else if(!seen.has(r)){seen.add(r);const C=G.fd[r];cs.push(C.done?1:pDone(C.oe,lv));sgc.push(!!C.sg)}}
  for(const c of g.localCities)addG(pr.segGroup[c]);return {ty:'F',cities:cs,sgc,roots:g.roots,virt}}
// besieged towns (switches sg, sk): a probe group always holds the new tile's town segments, so it is besieged when the new tile is or a joined root is
function sgOf(q,virt){if(!(G.ex.sg||G.ex.sk))return false;const newSg=!!(virt&&TT[virt.t].siege&&q.segs&&q.segs.some(i=>segsOf(virt.t)[i].ty==='C'));return newSg||q.roots.some(r=>G.fd[r].sg)}
// shrine duel (switch sh): a priory or shrine open beside a rival of the other kind; the chance to be first = own laid neighbours / (own + rival's), 1 when no rival
function duelKind2(x,y,virt){if(virt&&virt.x===x&&virt.y===y)return TT[virt.t].shr?'shr':TT[virt.t].mon?'pri':null;return duelKind(x,y)}
function duelMul(x,y,virt){if(!G.ex.sh)return 1;const kb=duelKind2(x,y,virt);if(!kb)return 1;
  // laid neighbours (the centre itself excluded), the new tile counted when it touches the square
  const near=(ax,ay)=>nbrCount(ax,ay)-(G.tiles[key(ax,ay)]?1:0)+(virt&&!(virt.x===ax&&virt.y===ay)&&Math.max(Math.abs(virt.x-ax),Math.abs(virt.y-ay))===1?1:0);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const qx=x+dx,qy=y+dy,kp=duelKind2(qx,qy,virt);if(!kp||kp===kb)continue;
    if(!(virt&&virt.x===qx&&virt.y===qy)){const N=G.tiles[key(qx,qy)];if(!N)continue;const mi=TSEG[N.t].findIndex(s=>s.ty==='M'||s.ty==='G');if(mi<0)continue;const q=G.fd[find(N.s0+mi)];if(q.done)continue}
    const own=near(x,y),riv=near(qx,qy);return own/Math.max(1,own+riv)}
  return 1}
// expected final points of a feature for whoever holds the majority there
// the mage adds 1 per tile, the witch halves, the little buildings come on top (both are 0 with their switches off)
function worth(d,lv){const b=worthBase(d,lv);return (d.mg===-1?b/2:b+(d.mg||0))+(d.hb||0)}
function worthBase(d,lv){const left=tilesLeft(),prog=1-left/Math.max(1,G.total);
  if(d.gh){const ch=d.done?1:Math.min(.9,left/(G.np*6));return d.gh==='yard'?(left>G.np*4?4.5:1)*ch:ch*2*(d.fog+(9-d.nb)*.45)+(1-ch)*(1+d.fog)}   // a graveyard brings a guard, an old castle 2 a foggy tile
  if(d.ty==='C'){const n=d.tiles,pen=d.pen,m=d.oe.length;if(d.sg){return d.done?(d.cat?2:1)*(n+pen):0}   // besieged: 1 per tile and banner (2 with a basilica) when finished, 0 while open (callers multiply by the chance to close)
    if(d.done)return (d.cat?3:2)*(n+pen);return d.p*((d.cat?3:2)*(n+pen+m*.6))+(1-d.p)*(d.cat?0:n+pen)}
  if(d.ty==='R'){const n=d.tiles;const pn=d.pen||0;if(d.done)return (d.inn?2*n:n)+2*pn;return d.p*((d.inn?2:1)*(n+.8)+2*pn)+(1-d.p)*((d.inn?0:n)+pn)}
  if(d.ty==='M'){const ch=Math.min(.9,left/(G.np*6)),v=3*(d.vin||0);if(d.done)return 9+v;return (d.nb+(9-d.nb)*ch+v*ch)*(d.duel!=null?d.duel:1)}   // hills box: 3 per vineyard round, times the chance unless finished; shrine duel: times the chance to be first
  let v=0;d.cities.forEach((p,i)=>{let c=p>=1?3:(lv==='hard'?3*p:1.2)*(lv==='hard'?1:.8+prog*.4);if(d.sgc&&d.sgc[i])c*=2;v+=c});return v}   // a besieged town counts as two towns
// the hills box: with a tie for the most, only tied seats with a follower on a hill tile count (as majority does); a planned follower counts as on a hill when the new tile is one (hillNew)
function shares(figs,extra,hillNew){const s=strength(figs);if(extra){for(const k in extra)s[k]=(s[k]||0)+extra[k]}const top=Math.max(0,...Object.values(s));const o={};if(top>0)for(const k in s)if(s[k]===top)o[k]=1;
  if(G.ex&&G.ex.hi&&Object.keys(o).length>1){const on={};for(const k in o){const p=+k;if(hillNew&&extra&&extra[k])on[k]=1;else if(figs.some(f=>f.p===p&&isFol(f.k)&&onHill(f)))on[k]=1}if(Object.keys(on).length)return on}
  return o}
function valueMap(d,figs,lv,extra){const sh=shares(figs,extra,d.hillNew);const w=worth(d,lv);const o={};for(const k in sh)o[k]=w;return o}
// fog and ghosts (switch gh): what a graveyard or an old castle needs to be valued; what the ghosts of a placement are worth to the seat; whom a ghost visits
function ghDesc(x,y,virt){if(!G.gh)return {};const T=virt&&virt.x===x&&virt.y===y?virt:G.tiles[key(x,y)],d=T?TT[T.t]:{};if(!d.yard&&!d.crag)return {};
  return {gh:d.yard?'yard':'crag',fog:fogRound(x,y,1)+(virt&&TT[virt.t].fog&&!G.tiles[key(virt.x,virt.y)]?1:0)}}
function ghGain(q,t,s){if(!G.gh||ghLeft()<1)return 0;const T=fogTouch(t,q.r,q.x,q.y),v=p=>{const l=G.figs.filter(f=>ghCan(f)&&(f.p===s)===p);return l.length?l.some(f=>(f.gh||0)===2)?2.5:1.6:0};
  return (T.o?v(false):0)-(T.m?Math.max(0,v(true)-(G.figs.filter(f=>f.p===s&&ghCan(f)).length>3?.5:0)):0)}
function aiGhost(s,lv){const ms=ghMoves();if(lv==='easy')return ms[rnd(ms.length)];const mine=G.cur.ghq[0]==='m';let best=ms[0],bv=-Infinity;
  for(const m of ms){const r=find(m.s),f=G.figs.filter(q=>q.s===m.s&&q.k===m.k&&q.p===m.p).sort((a,b)=>(b.gh||0)-(a.gh||0))[0],w=worth(descRoot(r,lv),lv)*(shares(figsIn(r))[m.p]?1:.2),
      loss=f.gh===2?w+1:G.fd[r].ty==='F'?1.1:Math.min(2,w);   // a farmer pays 1 at the end, a scored one 2, the third ghost costs the whole feature
    const v=mine?-loss:loss+(G.pl[m.p].score>=Math.max(...G.pl.filter(p=>p.i!==s).map(p=>p.score))?.5:0);if(v>bv){bv=v;best=m}}return best}
// value of one candidate placement for seat s (without the follower)
function placeValue(pr,s,lv,virt){const dl={};for(const p of G.pl)dl[p.i]=0;const why=[];
  pr.groups.forEach(g=>{if(g.ty==='F'&&lv==='easy')return;const after=valueMap(descGroup(g,pr,lv,virt),g.figs,lv);let before={};
    for(const r of g.roots){const b=valueMap(descRoot(r,lv),figsIn(r),lv);for(const k in b)before[k]=(before[k]||0)+b[k]}
    for(const p of G.pl){const d=(after[p.i]||0)-(before[p.i]||0);dl[p.i]+=d}
    if(g.done&&g.figs.length){const mine=g.figs.filter(f=>f.p===s).length;dl[s]+=mine*1.2;const win=Object.keys(shares(g.figs));why.push({k:'close',ty:g.ty,pts:worth(descGroup(g,pr,lv,virt),lv),win:win.map(Number),mine})}
    else if(!g.done&&g.roots.length&&(after[s]||0)-(before[s]||0)>.4)why.push({k:'grow',ty:g.ty,g});
    else if(g.roots.length&&G.pl.some(p=>p.i!==s&&(after[p.i]||0)-(before[p.i]||0)<-.8))why.push({k:'hurt',ty:g.ty,who:G.pl.filter(p=>p.i!==s&&(after[p.i]||0)-(before[p.i]||0)<-.8).map(p=>p.i)})});
  for(const r of pr.mons){const F=G.fd[r];const fs=figsIn(r);const sh=shares(fs);for(const k in sh)dl[k]+=9-nbrCount(F.x,F.y)-0;if(sh[s])why.push({k:'priory'})}
  const o=LVL[lv].opp*sty(P(s),'opp');let worst=0;for(const p of G.pl)if(p.i!==s){const lead=p.score>=Math.max(...G.pl.map(q=>q.score))&&lv==='hard'?1.2:1;worst=Math.max(worst,dl[p.i]*lead)}
  return {v:dl[s]-o*worst,why,dl}}
// value of putting a figure on group/root desc d (already holding figs)
function figValue(k,d,figs,s,lv,wt,disc,at){const p=P(s),left=tilesLeft(),prog=1-left/Math.max(1,G.total);
  // showmaster: a follower's value plus the showmaster's points on the tile (at = {k,t}) times the chance the feature closes (at least .6 on a late field)
  if(k==='shw'){const base=figValue('f',d,figs,s,lv,wt,disc);if(!at)return base;const pts=showAt(at.k,at.t);if(!pts)return base;let ch=d.done?1:(d.p!=null?d.p:.5);if(d.ty==='F'&&left<=G.total/2)ch=Math.max(ch,.6);return base+pts*ch}
  // reeve: a follower with the town's banners as strength, a little cheaper than a farmer; cart: a farmer's value, more when the feature closes
  if(k==='may'){if(d.ty!=='C'||!(d.pen>0)||figs.some(f=>isFol(f.k)))return -1;return figValue('f',d,figs,s,lv,d.pen,.6)}   // cost .6 less than a farmer
  if(k==='car'){if(!(d.ty==='C'||d.ty==='R'||d.ty==='M')||figs.some(f=>isFol(f.k)))return -1;return figValue('f',d,figs,s,lv,1)+((d.done||d.p>.4)?.8:0)}
  if(k==='abb'){const mine=worth(d,lv)*sty(p,d.ty);return d.done?mine+.8:mine-.4-(left>G.np*10?.8:0)}   // cheaper than a follower: it comes home whenever its owner likes
  if(k==='f'||k==='big'){const w=wt!=null?wt:k==='big'?2:1;const mine=(valueMap(d,figs,lv,{[s]:w})[s]||0)*sty(p,d.ty);if(d.done)return mine+.5+(disc||0);
    let cost=.9+(p.sup.f<=1?3:p.sup.f<=3?1.2:0);
    if(lv==='hard'&&d.ty!=='F'){const fv=(HARDK.a+HARDK.b*(1-prog))*(p.sup.f<=2?1.6:1);const pc=d.ty==='M'?Math.min(.9,left/(G.np*6)):d.p;cost=.3+(1-pc)*fv}
    if(d.ty==='F')cost=2+7*(1-prog)+(lv==='hard'?HARDK.f:0);if(k==='big')cost+=1.5+(1-prog)*2;
    if(d.ty==='R'&&d.oe&&d.oe.length&&d.p<.2)cost+=2;return mine-cost+(disc||0)}
  if(k==='bld'){if(d.done||left<G.np*2)return -1;return (d.p<.05?.5:3.2)*Math.min(1,left/20)+.3}
  if(k==='pig'){const sh=shares(figs);if(!sh[s])return -1;return d.cities.reduce((a,q)=>a+(q>=1?1:q*.6),0)-.3}
  if(k==='grd')return figValue('f',d,figs,s,lv,wt,disc)+(d.done?-.1:d.ty==='F'?.6:p.sup.f<=1?2:.1);   // a guard: a follower no ghost visits
  if(k==='shp')return d.roots?shepVal(d.roots,d.virt,s):-1;
  // the shadow helper (switch ph): judged as a follower, but its cost is only .3
  if(k==='ph'){const mine=(valueMap(d,figs,lv,{[s]:1})[s]||0)*sty(p,d.ty);if(d.done)return mine+.5+(disc||0);return mine-.3+(disc||0)}
  return 0}
// the wind rose bonus (switch wr): a quarter tile laid in its own quarter of the rose, as roseLaid counts it
function roseGain(q,t){const R=G.rose,T=TT[t];if(!G.ex.wr||!R||T.rose==null||T.rose>3)return 0;let dx=q.x-R.x,dy=q.y-R.y;for(let i=0;i<R.r;i++){const z=dx;dx=dy;dy=-z}return inQuarter(T.rose,dx,dy)?3:0}
// the bars (switch go): a finished feature I win pays 1.5 per bar on its tiles; a growing one half of that times its chance
function goldGain(pr,virt,s,lv){if(!G.ex.go)return 0;let g=0;for(const q of pr.groups){if(q.ty==='F')continue;const b=barsOn(gKeys(q,virt));if(!b)continue;if(!shares(q.figs)[s])continue;
  if(q.done)g+=1.5*b;else if(q.roots.length){const d=descGroup(q,pr,lv,virt);g+=.75*b*(d.p!=null?d.p:1)}}return g}
// the hills box helpers. priVin: vineyards round a priory (the new tile counts when it is a vineyard beside it); vinBeside: a vineyard laid beside a priory
function priVin(x,y,virt){let n=vinAround(x,y);if(virt&&TT[virt.t].vin&&Math.max(Math.abs(virt.x-x),Math.abs(virt.y-y))===1)n++;return n}
function vinBeside(q,t,s){if(!(G.ex&&G.ex.hi)||!TT[t].vin)return 0;const ch=Math.min(.9,tilesLeft()/(G.np*6));let v=0;
  for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){const N=G.tiles[key(q.x+dx,q.y+dy)];if(!N)continue;const mi=TSEG[N.t].findIndex(z=>z.ty==='M');if(mi<0)continue;const rt=find(N.s0+mi);if(G.fd[rt].done)continue;const fs=figsIn(rt);if(fs.some(f=>f.p===s))v+=3*ch;else if(fs.length)v+=1.5*ch}
  return v}
// the shepherd on a field (hills box): 1.5, plus 0.35 per empty square touching the field (at most 4), minus 1 per rival shepherd on it; 0 when few tiles are left or the field is closed
function shepVal(roots,virt,s){if(tilesLeft()<3*G.np)return 0;const field=[];
  for(const k of G.order)if(fieldRoots(k).some(r=>roots.includes(r)))field.push(unkey(k));
  if(virt)field.push([virt.x,virt.y]);const vk=virt?key(virt.x,virt.y):null;const cells=new Set();
  for(const [x,y] of field)for(let d=0;d<4;d++){const nk=key(x+DX[d],y+DY[d]);if(!G.tiles[nk]&&nk!==vk)cells.add(nk)}
  if(!cells.size)return 0;
  const rivals=G.figs.filter(f=>f.k==='shp'&&f.p!==s&&roots.includes(find(f.s))).length;
  return 1.5+.35*Math.min(4,cells.size)-rivals}
// the flock question (hills box): S = tokens in the field; draw again when the expected gain beats S+0.5 and tiles are left; a rival shepherd in the field raises the bar by 1; easy drives home at S>=3
function aiFlock(s,lv){const newS=G.cur.figPlaced&&G.cur.figPlaced.k==='shp'?G.tiles[G.cur.k].s0+G.cur.figPlaced.l:-1;let r=null;
  for(const q of fieldRoots(G.cur.k)){if(shepOf(q).some(z=>z.p===s&&z.s!==newS)){r=q;break}}
  if(r==null)return {act:'flock',go:0};
  const shs=shepOf(r);const S=shs.reduce((a,f)=>a+(f.sh||[]).reduce((b,n)=>b+n,0),0);
  if(lv==='easy')return {act:'flock',go:S>=3?0:1};
  const n=G.bag.length,w=G.bag.filter(t=>t===0).length,avg=n?G.bag.reduce((a,b)=>a+b,0)/n:0;
  const rival=shs.some(f=>f.p!==s);const gain=n?(n-w)/n*(S+avg):0;
  const draw=gain>S+.5+(rival?1:0)&&tilesLeft()>2*G.np;
  return {act:'flock',go:draw?1:0}}
// ---------- the circus box (switch ex.ci): the showmaster, the tent, the acrobats ----------
// the sixteen circus values are public as a set; the mean of those still to show is (sum of all - sum of out) / count left.
// The hidden token (G.cir.val) and the bag order are never read here.
const CIR_ALL=[7,6,6,5,5,5,4,4,4,4,4,3,3,3,3,1];
function ciMean(){const out=G.cir.out;return (CIR_ALL.reduce((a,b)=>a+b,0)-out.reduce((a,b)=>a+b,0))/Math.max(1,CIR_ALL.length-out.length)}
// a follower on a tile of the tent's nine squares, or on a new ring tile: the tent may still come to it
function ciNearBonus(k,t){const C=G.cir;if(!C)return 0;const near=C.at!=null&&ciNine(C.at).includes(k);if(!near&&!(TT[t]&&TT[t].cir))return 0;return (tilesLeft()>8?.35:.6)*ciMean()}
// a new ring tile while the tent stands: the mean times my followers minus the best rival's in the tent's nine squares
function ciRingVal(s,t){const C=G.cir;if(!C||!(TT[t]&&TT[t].cir)||C.at==null)return 0;const near=ciNine(C.at),cnt={};
  for(const f of G.figs){if(isFol(f.k)&&near.includes(G.sk[f.s]))cnt[f.p]=(cnt[f.p]||0)+1}
  let rv=0;for(const p in cnt)if(+p!==s)rv=Math.max(rv,cnt[p]);return ciMean()*((cnt[s]||0)-rv)}
// the showmaster's points at a tile key: the tile itself counts when it is a circus or acrobat tile and not yet laid
function showAt(k,t){return showPts(k)+(G.tiles[k]||!(TT[t].cir||TT[t].acr)?0:2)}
// the acrobat on tile k: 3.2, the tent bonus, minus what a plain follower costs there; a third place is worth 1 more; 0 when sup.f is 1 unless nearly over
function acroVal(k,s,lv){const p=P(s),left=tilesLeft(),N=G.tiles[k];if(!N)return -1;
  if(p.sup.f<=1&&left>=G.np*2)return 0;
  const cost=.9+(p.sup.f<=1?3:p.sup.f<=3?1.2:0);const n=acrOn(k).length;
  return 3.2+ciNearBonus(k,N.t)-cost+(n===2?1:0)}
// the pyramid on stack k: 5 times (my acrobats minus .6 times the rivals'); only above 3; never near the end
function pyrVal(k,s){if(tilesLeft()<G.np*2)return -1;const L=acrOn(k);let mine=0,rival=0;for(const q of L){if(q===s)mine++;else rival++}
  return 5*(mine-.6*rival)}
function figOptionsFromProbe(pr,s){if(G.cur&&TT[G.cur.t].vol)return [];const p=P(s),o=[];pr.groups.forEach(g=>{const i=g.segs[0];if(G.rules&&G.rules.nofield&&g.ty==='F')return;
     if(G.ex&&G.ex.hi&&g.ty==='F'&&!g.figs.some(f=>f.k==='shp')&&p.sup.shp>0)o.push({k:'shp',l:i,g});   // a shepherd on a field without another one (see shepVal)
    if(!g.figs.length&&p.sup.abb>0&&(g.ty==='G'||g.ty==='M'))o.push({k:'abb',l:i,g});
    if(!g.figs.length&&g.ty!=='G'){if(p.sup.f>0)o.push({k:'f',l:i,g});if(p.sup.grd>0)o.push({k:'grd',l:i,g});if(p.sup.big>0)o.push({k:'big',l:i,g});if(p.sup.shw>0)o.push({k:'shw',l:i,g})}
         if(!g.figs.some(f=>isFol(f.k))&&g.ty==='C'&&p.sup.may>0)o.push({k:'may',l:i,g});
     if(!g.figs.some(f=>isFol(f.k))&&p.sup.car>0&&(g.ty==='C'||g.ty==='R'||g.ty==='M'))o.push({k:'car',l:i,g});
     const mine=g.figs.some(f=>f.p===s&&(f.k==='f'||f.k==='big'));if(mine&&(g.ty==='C'||g.ty==='R')&&p.sup.bld>0)o.push({k:'bld',l:i,g});if(mine&&g.ty==='F'&&p.sup.pig>0)o.push({k:'pig',l:i,g})});return o}
// the full plan: best placement + follower
function aiPlan(s,lvIn){const lv=lvIn||lvOf(s),t0=G.cur.t;const places=legalPlacements(t0).map(q=>({x:q.x,y:q.y,r:q.r,tt:t0}));
  // bridge box (switch ex.sp): a bridge laid on the new tile is probed as the bridged kind and is worth 3 less; with no other place at all, a placement with the bridge on a neighbour
  const brs=G.ex.sp?bridgePlacements(t0,s,!!G.cur.bridged):[];
  for(const q of brs)if(q.b[0]===key(q.x,q.y))places.push({x:q.x,y:q.y,r:q.r,b:q.b,tt:brKind(t0,(q.b[1]-q.r+4)%2),br:1});
  if(!places.length){const nb=brs[0];return {place:{act:'place',x:nb.x,y:nb.y,r:nb.r,b:nb.b},fig:{act:'skip'},why:[],bonus:0,figOpt:null,bfv:0,v:0,pr:null}}
  let best=null;const all=[];
  for(const q of places){const t=q.tt;const virt={x:q.x,y:q.y,t,r:q.r};const pr=probe(t,q.r,q.x,q.y);const pv=placeValue(pr,s,lv,virt);
    let bonus=0;if(G.ex.tb&&!G.cur.bonus){const b=G.figs.find(f=>f.p===s&&f.k==='bld');if(b){const br=find(b.s);if(pr.groups.some(g=>(g.ty==='C'||g.ty==='R')&&g.roots.includes(br)))bonus=G.stack.length>1?4:0}}
      let bf=null,bfv=0;const ci=!!(G.ex&&G.ex.ci);const at=ci?{k:key(q.x,q.y),t}:null;
      for(const op of figOptionsFromProbe(pr,s)){if(op.k==='shp'&&lv==='easy'&&rnd(3)!==0)continue;const d=descGroup(op.g,pr,lv,virt);const v=figValue(op.k,d,op.g.figs,s,lv,undefined,undefined,at);if(v>bfv){bfv=v;bf=op}}
      // circus: a follower on the tent's nine squares or on a new ring tile (see ciNearBonus)
      if(ci&&bf&&bf.k!=='shp'&&bf.k!=='abb')bfv+=ciNearBonus(at.k,t);
      const vb=G.ex&&G.ex.hi?vinBeside(q,t,s):0;
      const cr=ci?ciRingVal(s,t):0;
    // wyrm era: a lady on this tile is worth calling when a rival leads her town and I do not; a closed road or town that beats the crown
    let wb=0;if(G.wyr&&TT[t].lady!=null){const g=pr.groups[pr.segGroup[TT[t].lady]];if(g){const sh=shares(g.figs);if(!sh[s]&&Object.keys(sh).length)wb+=.6*worth(descGroup(g,pr,lv,virt),lv)}}
    if(G.kr)for(const g of pr.groups){if(!g.done)continue;if((g.ty==='C'&&g.tiles>G.kr.cs)||(g.ty==='R'&&g.tiles>G.kr.os))wb+=Math.min(6,1+tilesLeft()/10)}
                       const rb=roseGain(q,t),gb=goldGain(pr,virt,s,lv);
                       const tot=pv.v+bonus+wb+bfv+vb+cr+rb+gb+ghGain(q,t,s)+mkGain(q,lv)+vilGain(key(q.x,q.y))+wineGain(q,s,lv)-(q.br?3:0);const c={q,v:tot,pv,bf,bfv,bonus,pr};all.push(c);if(!best||tot>best.v)best=c}
  if(lv==='hard'&&all.length>1&&tilesLeft()>1)best=lookAhead(s,all)||best;
  if(lv==='easy'&&all.length){// mostly random, nudged toward points
    // a beatable first rival: mostly a random spot, one claim now and then, never a farmer; bridge spots only when no other spot exists
    const plain=all.filter(c=>!c.q.br),src=plain.length?plain:all;
    const r=rnd(100);if(r<EASYK.good){src.sort((a,b)=>b.pv.dl[s]-a.pv.dl[s]);best=src[rnd(Math.min(4,src.length))]}else best=src[rnd(src.length)];
    if(best.bf&&(best.bf.g.ty==='F'||rnd(100)<EASYK.drop))best.bf=null;
    if(!best.bf&&rnd(100)<EASYK.claim){let ops=figOptionsFromProbe(best.pr,s).filter(o=>o.k==='f'&&o.g.ty!=='F');
      if(ops.length&&P(s).style){const mx=Math.max(...ops.map(o=>sty(P(s),o.g.ty)));ops=ops.filter(o=>sty(P(s),o.g.ty)===mx)}   // a styled seat takes its favourite kind of claim
      if(ops.length)best.bf=ops[rnd(ops.length)]}
    if(best.bf&&P(s).sup.f<=EASYK.keep)best.bf=null}
  const place={act:'place',x:best.q.x,y:best.q.y,r:best.q.r,...(best.q.b?{b:best.q.b}:{})};const J=G.tiles[key(best.q.x,best.q.y)],fig=best.bf?{act:'fig',k:best.bf.k,l:(J?TSEG[J.t].length:0)+best.bf.l}:{act:'skip'};
  return {place,fig,why:best.pv.why,bonus:best.bonus,figOpt:best.bf,bfv:best.bfv,v:best.v,pr:best.pr}}
// hard: one ply ahead. For the best few plans, play them on a copy of the state and ask what the next rival could
// gain with any tile still in the bag (weighted by how many are left; the hidden order of the bag is never used).
function lookAhead(s,all){all.sort((a,b)=>b.v-a.v);const top=all.slice(0,HARDK.top);const pool=poolCounts();
  const types=Object.keys(pool).map(Number).filter(t=>!isRiver(t)).sort((a,b)=>pool[b]-pool[a]).slice(0,HARDK.types);if(!types.length)return null;
  const snap=JSON.stringify(G),sim=UI.sim;UI.sim=1;let best=null;
  try{for(const c of top){G=JSON.parse(snap);FITC.key='';const m=c.q;doPlace({act:'place',x:m.x,y:m.y,r:m.r,b:m.b});
      if(G.step==='fig'&&G.cur.p===s){if(c.bf)doFig({act:'fig',k:c.bf.k,l:(G.cur.hb||0)+c.bf.l});else finishTurn()}
      c.threat=0;if(!G.over&&G.cur.p!==s){const o=G.cur.p;let E=0,W=0;for(const t of types){const L=legalPlacements(t);let bv=0;const step=Math.max(1,Math.floor(L.length/HARDK.cap));
          for(let i=0;i<L.length;i+=step){const q=L[i];const pv=placeValue(probe(t,q.r,q.x,q.y),o,'normal',{x:q.x,y:q.y,t,r:q.r});const v=pv.dl[o]-pv.dl[s];if(v>bv)bv=v}E+=pool[t]*bv;W+=pool[t]}c.threat=W?E/W:0}
      c.v2=c.v-HARDK.w*c.threat;if(!best||c.v2>best.v2)best=c}}
  finally{G=JSON.parse(snap);UI.sim=sim;FITC.key=''}
  return best}
// wyrm era: what one figure is worth where it stands (a follower counts only if its owner holds the majority there)
function figWorth(f,lv){let v=1;if(isFol(f.k)){const r=find(f.s);v+=majority(figsIn(r)).includes(f.p)?worth(descRoot(r,lv),lv):.4}
  else if(f.k==='bld')v+=3;else if(f.k==='pig')v+=2;return v}
// the wyrm's step: eat the figures of rivals, spare my own; a step that the next seat could use against me costs a little
function aiWyrm(s){const lv=lvOf(s),w=G.wyr,dirs=wyrmDirs();if(!dirs.length)return null;
  if(lv==='easy')return {act:'wyrm',d:dirs[rnd(dirs.length)]};
  const top=Math.max(...G.pl.map(q=>q.score));const [x,y]=unkey(w.at);let best=[],bv=-Infinity;
  for(const d of dirs){const k=key(x+DX[d],y+DY[d]);let v=0;
    for(const f of G.figs){if(G.sk[f.s]!==k)continue;const fw=figWorth(f,lv);if(f.p===s)v-=1.3*fw;else v+=fw*(P(f.p).score===top?1.2:1)}
    if(w.mv.left>1){let dmg=0;for(let e=0;e<4;e++){const n=key(x+DX[d]+DX[e],y+DY[d]+DY[e]);if(!G.tiles[n]||w.mv.seen.includes(n)||(G.spr&&G.spr.k===n))continue;
      let h=0;for(const f of G.figs)if(G.sk[f.s]===n&&f.p===s)h+=figWorth(f,lv);dmg=Math.max(dmg,h)}v-=.5*dmg}
    if(v>bv+1e-9){bv=v;best=[d]}else if(Math.abs(v-bv)<=1e-9)best.push(d)}
  return {act:'wyrm',d:best[rnd(best.length)]}}
// tower tile and the four lines up to h tiles (gaps do not block): the placed tiles reached
function towTiles(q,h){const [x,y]=unkey(q),t=[q];for(let d=0;d<4;d++)for(let j=1;j<=h;j++){const k=key(x+DX[d]*j,y+DY[d]*j);if(G.tiles[k])t.push(k)}return t}
// the cap step after a floor: the best rival figure (or tower top) the new floors reach; {act:'nocap'} when none
function aiCap(s){const lv=lvOf(s),top=Math.max(...G.pl.map(q=>q.score));let best=null,bv=-Infinity;
  for(const m of validMoves(s)){if(m.act!=='cap'&&m.act!=='captop'&&m.act!=='capacro')continue;
    let v,o;
    if(m.act==='capacro'){if(m.p===s)continue;o=m.p;v=5}
    else if(m.act==='cap'){const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p);if(!f)continue;o=f.p;v=figWorth(f,lv)}
    else{const f=G.tow[m.q].f;if(!f)continue;o=f.p;v=2.5}
    if(o===s)continue;
    if(P(o).pris.some(q=>q.p===s))v+=2;
    if(P(o).score===top)v*=1.2;
    if(v>bv){bv=v;best=m}}
  return best||{act:'nocap'}}
// siege escape (switches sg, sk): the follower of seat s in a besieged town leaves at once when the town, if it closed, is worth under 2.5 times its chance to close; never on easy, only with at most 2 followers in supply
function escMove(s,lv){if(lv==='easy'||!(G.ex.sg||G.ex.sk)||P(s).sup.f>2)return null;let best=null,bv=Infinity;
  for(const m of figMoves(s)){if(m.act!=='esc')continue;const r=find(m.s),d=descRoot(r,lv);const v=worth({...d,done:true},lv)*(d.p!=null?d.p:1);if(v<2.5&&v<bv){bv=v;best=m}}
  return best}
// festival (switch fe): a figure of seat s goes home instead of placing one. Value: 1.2 with no followers in supply, .6 with one, plus (1.5 - w) when the figure's feature is worth w < 1.5 and the bag is deep enough; the cheapest figure (w times chance) is the one taken; never on easy
function backBest(s,lv){if(lv==='easy'||!G.ex.fe||tilesLeft()<=0)return null;const p=P(s);let best=null,bw=Infinity;
  for(const m of figMoves(s)){if(m.act!=='back')continue;const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===s);if(!f)continue;const r=find(f.s),d=descRoot(r,lv);const w=worth(d,lv)*(d.p!=null?d.p:1);if(w<bw){bw=w;best=m}}
  if(!best&&!p.sup.f){const m=figMoves(s).find(q=>q.act==='back'&&q.s==null);if(m)return {m,v:1.2}}   // nobody left in hand: out of the capital or off the wheel
  if(!best)return null;let v=p.sup.f===0?1.2:p.sup.f===1?.6:0;
  if(bw<1.5&&tilesLeft()>4*G.np)v+=1.5-bw;
  return v>0?{m:best,v}:null}
// figure acts the code below knows (by name, or handled elsewhere: esc by escMove, bridge by the place step); any other act is judged by simBest
const KNOWN_ACTS=['fig','skip','abb','barn','bridge','esc','back','lady','gate','spr','acro','pyr','tower','top','toll'];
// the worth of the position G for seat s: each seat's score, plus for every open feature with a figure of p whose shares include p its worth (normal level) times the chance (1 for priories and fields), plus 0.5 per follower in supply (at most 4); s minus the best rival
function posVal(s){const V={};for(const q of G.pl)V[q.i]=q.score;
  if(G.ex.go)for(const q of G.pl)V[q.i]+=goldPts(q.bars);
  for(const r of Object.keys(G.fd)){const F=G.fd[r];if(!F||F.done)continue;const fs=figsIn(+r);if(!fs.length)continue;const sh=shares(fs);const d=descRoot(+r,'normal');const w=worth(d,'normal')*(d.p!=null?d.p:1);for(const k in sh)V[k]+=w;
    // bars on an open feature: 1.5 each times the chance, to the seats it is shared with
    if(G.ex.go&&F.ty!=='F'){const bs=barsOn(F.ty==='M'||F.ty==='G'?houseKeys(F):F.tiles);if(bs)for(const k in sh)V[k]+=1.5*bs*(d.p!=null?d.p:1)}}
  for(const q of G.pl)V[q.i]+=.5*Math.min(4,q.sup.f);
  let rival=-Infinity;for(const q of G.pl)if(q.i!==s)rival=Math.max(rival,V[q.i]);return V[s]-rival}
// one ply on copies of G: each move (at most 40, every n-th when there are more) is played for seat s on a copy whose hidden order (stack, cir bag, die) is fixed by a constant; value = posVal(s) of the copy. G, UI.sim, FITC, AIPLAN, UI.fx and UI.mv are restored afterwards; a move that throws or is refused is left out
function simBest(s,moves){const snap=JSON.stringify(G),orig=G,simSave=UI.sim,fxSave=UI.fx,mvSave=UI.mv,planSave=AIPLAN,fitSave=FITC;
  const step=Math.max(1,Math.ceil(moves.length/40));const cand=moves.filter((_,i)=>i%step===0);const all=[];
  UI.sim=1;
  try{for(const m of cand){let v;
      try{G=JSON.parse(snap);const canon=a=>a.slice().sort((x,y)=>x<y?-1:x>y?1:0);   // the hidden tiles in a fixed order first, so the bag's current order does not matter
        G.rng=0x2545F491;G.stack=shuffle(canon(G.stack));if(G.rstack)G.rstack=shuffle(canon(G.rstack));if(G.cir&&G.cir.bag)G.cir.bag=shuffle(canon(G.cir.bag));G.rng=0x6A09E667;FITC={key:'',m:{}};UI.fx=[];
        const r=performMove(m,s);if(!r||!r.success)continue;v=posVal(s)}
      catch(e){continue}
      all.push({m,v})}}
  finally{G=orig;UI.sim=simSave;UI.fx=fxSave;UI.mv=mvSave;AIPLAN=planSave;FITC=fitSave}
  if(!all.length)return null;let best=all[0];for(const a of all)if(a.v>best.v)best=a;return {m:best.m,v:best.v,all}}
// the best lady / gate / sprite / tower move for seat s (null when there is none)
function extraFig(s,lv){const cache={};let best=null;
  for(const m of figMoves(s)){let v;
    if(m.act==='lady'){const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p);if(!f||f.p===s)continue;v=figWorth(f,lv);const F=G.fd[find(f.s)];if(F&&F.oe&&F.oe.length===0)v*=1.2}
    else if(m.act==='gate'&&m.ac!=null){v=acroVal(m.ac,s,lv);if(v<=0)continue}   // a gate onto a stack: like an acrobat there
    else if(m.act==='gate'&&m.k==='ph'){if(lv==='easy'&&rnd(2)!==0)continue;const r=find(m.s),ck=r+'|ph';if(!(ck in cache))cache[ck]=figValue('ph',descRoot(r,lv),[],s,lv);v=cache[ck];if(v<=.8)continue}
    else if(m.act==='gate'){const r=find(m.s),ck=r+'|'+m.k;if(!(ck in cache))cache[ck]=figValue(m.k,descRoot(r,lv),[],s,lv);v=cache[ck]}
    else if(m.act==='spr'&&m.ac!=null){v=1}   // the sprite to a stack: worth 1
    else if(m.act==='spr'){const sv=q=>{const d=descRoot(find(q.s),lv);return 1.2*Math.min(4,tilesLeft()/G.np)*.7+3*((d.ty==='M'||d.ty==='F')?.5:d.p)};v=sv(m);
      const cur=G.spr&&G.spr.id&&G.figs.find(q=>q.p===s&&q.s+q.k+q.p===G.spr.id);if(cur)v-=sv(cur)}   // already with me: only the gain counts
    else if(m.act==='toll'){const at=G.toll.at[s];v=tollVal(m.k)-(at?tollVal(at)+.6:0)-(lv==='easy'?1.2:.4)}
    else if(m.act==='back'){const b=backBest(s,lv);if(!b||b.m.s!==m.s||b.m.k!==m.k)continue;v=b.v}
    else if(m.act==='acro'){v=acroVal(m.k,s,lv);if(v<=0)continue}
    else if(m.act==='pyr'){v=pyrVal(m.k,s);if(v<=3)continue}
    else if(m.act==='tower'){const W=G.tow[m.q],tl=towTiles(m.q,W.h+1),top=Math.max(...G.pl.map(q=>q.score));let rb=null,rv=0,own=0;
      for(const f of G.figs){if(!tl.includes(G.sk[f.s])||!isFol(f.k))continue;const fw=figWorth(f,lv);
        if(f.p!==s){const val=fw*(P(f.p).score===top?1.2:1)+(P(f.p).pris.some(q=>q.p===s)?2:0);if(!rb||val>rv){rb=f;rv=val}}
        else if(fw>6)own=1}
      if(rb)v=rv+.1;else if(own)v=.3;else continue}
    else if(m.act==='top'){if(m.k!=='f'||P(s).sup.f<=2)continue;const W=G.tow[m.q],[tx,ty]=unkey(m.q);let sum=0;
      for(const f of G.figs){if(f.p!==s||!isFol(f.k))continue;const [fx_,fy_]=unkey(G.sk[f.s]);if(Math.max(Math.abs(fx_-tx),Math.abs(fy_-ty))<=W.h+2)sum+=figWorth(f,lv)}
      v=.5*sum-2.5}
    else if(m.act==='fig'&&m.k==='shp'){const T=G.tiles[G.cur.k],r=find(T.s0+m.l);if(figsIn(r).some(f=>f.k==='shp'))continue;v=figValue('shp',{ty:'F',roots:[r],virt:null},[],s,lv)}   // hills box: a shepherd on a field (see shepVal)
    else if(!KNOWN_ACTS.includes(m.act)){const sb=simBest(s,[m,{act:'skip'}]);const a=sb&&sb.all.find(q=>q.m===m),b=sb&&sb.all.find(q=>q.m.act==='skip');if(!a||!b)continue;v=a.v-b.v}   // a new act: its value minus the value of skip
    else if(m.act==='barn'){// granary at a corner: 4 per finished town of its field (expected ones count), farmers decide who gets the points
      const q=barnCorners(G.cur.k).find(z=>z.x===m.x&&z.y===m.y);if(!q)continue;const r=find(q.parts.find(z=>z.k===G.cur.k).seg[0]);const F=G.fd[r],d=descRoot(r,lv);
      const n=fieldCities(F).size,mm=d.cities.reduce((a,b)=>a+b,0),sh=majority(figsIn(r).filter(f=>isFol(f.k)));
      v=4*mm*.9-5-4*(tilesLeft()/G.total);if(sh.length)v+=sh.includes(s)?3*n:-3*n}
    else continue;
    if(!best||v>best.v)best={m,v}}
  return best}
// the fair (switch sl): the computer's kind, throw, swap, toss and grab; all draws come from the game's rnd, so a seed repeats
// two uniform numbers from rnd, Box-Muller: two normal numbers
function fairGauss(){const u1=(rnd(1e9)+1)/(1e9+1),u2=rnd(1e9)/1e9,r=Math.sqrt(-2*Math.log(u1));return [r*Math.cos(2*Math.PI*u2),r*Math.sin(2*Math.PI*u2)]}
function aiFairMove(s){const lv=lvOf(s);
  if(G.step==='fairk'){const mine=G.figs.filter(f=>f.p===s&&f.k!=='brn').length,rival=G.figs.filter(f=>f.p!==s&&f.k!=='brn').length;
    return {act:'fairk',kind:rival-mine>=2?'knock':'aim'}}
  if(G.step==='throw'){const kind=G.fair.kind,ms=validMoves(s);if(!ms.length)return null;
    let base=ms[0];
    if(kind==='knock'){let bv=-1e9;for(const m of ms){let v=0;for(const f of G.figs){if(f.k==='brn')continue;const xy=figXY(f);if(Math.hypot(xy[0]-m.x,xy[1]-m.y)<=.35)v+=f.p===s?-1:1}if(v>bv){bv=v;base=m}}}
    const sg=lv==='easy'?.55:lv==='hard'?.22:.35,[z1,z2]=fairGauss(),c={act:'throw',x:base.x+sg*z1,y:base.y+sg*z2};
    return throwIn(c)?c:base}
  if(G.step==='swapw'){const T=G.fair.tgt,r=find(T.s);
    if(!G.fd[r].tiles||G.fd[r].tiles.length>1){const sup=validMoves(s).find(m=>m.from==='sup');if(sup)return sup}
    return {act:'swapw',no:1}}
  if(G.step==='toss')return {act:'toss',d:50+2*rnd(23)};
  if(G.step==='grab'){const mean=lv==='easy'?55:lv==='hard'?78:68,[z]=fairGauss();return {act:'grab',h:Math.min(100,Math.max(0,Math.round(mean+15*z)))}}
  return null}
function aiMove(s){if(s==null)s=sideToAct();if(s<0)return null;if(G.co)return aiCo(s);
  if(G.step==='place'){if(G.tow&&lvOf(s)!=='easy'&&P(s).score>=6&&tilesLeft()>G.np*4){const b=buyMoves().find(m=>P(s).sup.f<=1||m.k==='big');if(b)return b}
    const plan=aiPlan(s);AIPLAN={turn:G.turn,p:s,bonus:G.cur.bonus,plan};return plan.place}
  if(G.step==='pre')return aiPre(s,lvOf(s));
  if(G.step==='ghost')return aiGhost(s,lvOf(s));
  {const x3=aiX3(s,lvOf(s));if(x3)return x3}
  if(G.step==='cart')return aiCart(s);
  if(G.step==='wyrm')return aiWyrm(s);
  if(G.step==='cap')return aiCap(s);
  if(G.step==='fig'){const ok=AIPLAN&&AIPLAN.turn===G.turn&&AIPLAN.p===s&&!(G.ex.ph&&G.cur.ph)&&isLegal(AIPLAN.plan.fig,s);
    if(G.ex.sg||G.ex.sk){const es=escMove(s,lvOf(s));if(es)return es}   // the escape comes before the figure; the step stays 'fig'
    if(G.wyr||G.tow||G.toll||G.ex.ab||G.ex.hi||G.ex.ci||G.ex.fe||G.ex.ph||figMoves(s).some(m=>!KNOWN_ACTS.includes(m.act))){const lv=lvOf(s),e=extraFig(s,lv),pv=ok&&AIPLAN.plan.figOpt?AIPLAN.plan.bfv:0;
      // easy: an acrobat or pyramid only when no other figure is chosen, one time in three
      const ciE=e&&(e.m.act==='acro'||e.m.act==='pyr'||(e.m.act==='gate'&&e.m.ac!=null));
      if(e&&e.v>Math.max(pv,.8)&&(lv!=='easy'||(ciE?!(ok&&AIPLAN.plan.figOpt)&&rnd(3)===0:rnd(3)===0)))return e.m}
    if(ok&&AIPLAN.plan.pr)return AIPLAN.plan.fig.act==='skip'?abbotHome(s)||AIPLAN.plan.fig:AIPLAN.plan.fig;return bestFigNow(s)}   // no pr: the bridge-only placement, its figure is chosen now
  if(G.step==='bet'){const ch=P(s).chips,B=G.bets[G.cur.k];if(!ch.length||tilesLeft()<6||!B)return {act:'bet',no:1};
    const N=G.tiles[G.cur.k],open=B.open.map(g=>G.fd[find(g)]).filter(F=>!F.done);if(!open.length)return {act:'bet',no:1};
    const guess=Math.max(...open.map(F=>F.tiles.length))+2;let best=ch[0],bd=Infinity;
    for(const c of ch){const d=Math.min(...CHIPS[c].n.map(v=>Math.abs(v-guess)));if(d<bd){bd=d;best=c}}
    return {act:'bet',c:best}}
  if(G.step==='mkt'){const ms=validMoves(s),no=ms.find(m=>m.act==='mktno')||{act:'mktno'};if(lvOf(s)==='easy')return no;
    const e=G.cur.mq[0],pts=G.fd[e.r].tiles.length;if(!(tilesLeft()>=15&&pts<=6))return no;
    const onF=G.figs.filter(f=>f.p===s&&isFol(f.k)&&G.fd[find(f.s)].ty==='F').length,allF=G.figs.filter(f=>f.p===s&&isFol(f.k)).length;
    const order=tilesLeft()<30&&onF*2>allF?['tanner','binder','wagon','mint']:['binder','wagon','mint','tanner'];
    for(const q of order){const c=ms.filter(m=>m.act==='mkt'&&m.q===q);if(!c.length)continue;return c.find(m=>m.k==='f')||c[0]}
    return no}
  if(G.step==='betw'){const segs=G.cur.betW.segs,ch=P(s).chips.map(c=>CHIPS[c]);
    const fit=segs.find(g=>{const n=G.fd[find(g)].tiles.length;return ch.some(x=>x.n.includes(n)||(x.plus&&n>x.n[x.n.length-1]))});
    return {act:'betw',s:fit!=null?fit:segs[0]}}
  if(G.step==='keep')return aiKeep(s,lvOf(s));
  if(G.step==='mark')return {act:'mark',i:mkPick(s,G.mkq[0][1])};
  if(G.step==='flock')return aiFlock(s,lvOf(s));
  if(G.step==='baz')return aiBaz(s);
  if(G.step==='sign'){const ms=validMoves(s);if(G.sq.add==null)return G.sq.kind==='a'?ms.filter(m=>m.add===1).sort((a,b)=>sgFigs(s,b.kind).length-sgFigs(s,a.kind).length)[0]:{act:'sign',add:1};const sad=ms.find(m=>m.act==='sadd');return sad||ms[0]||null}
  if(G.step==='fairk'||G.step==='throw'||G.step==='swapw'||G.step==='toss'||G.step==='grab'){const fm=aiFairMove(s);if(fm)return fm}
  if(['capin','capov','capout','capend'].includes(G.step)){const cm=capMove(s,lvOf(s));if(cm)return cm}
  // a step with no rule of its own: one legal move is that one; easy picks by rnd; otherwise the best one-ply value
  const moves=validMoves(s);if(!moves.length)return null;if(moves.length===1)return moves[0];
  if(lvOf(s)==='easy')return moves[rnd(moves.length)];
  const b=simBest(s,moves);return b?b.m:null}
// is it time to call the abbot home? When little more can come and there is still time to use him again
function abbotHome(s){if(!figMoves(s).some(m=>m.act==='abb'))return null;const r=abbotOut(s),F=G.fd[r],n=nbrCount(F.x,F.y),left=tilesLeft();if(left<G.np*5||lvOf(s)==='easy')return null;
  let hard=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!G.tiles[key(F.x+dx,F.y+dy)]&&fitCount(F.x+dx,F.y+dy)<=2)hard++;return n>=7&&hard||n>=8?{act:'abb'}:null}
// follower choice on an already placed tile (used when no plan exists, e.g. a human asks the advisor after placing)
// the shadow in the first figure step (switch ph): only when seat s has no other follower in supply
function phFirstOk(s){const p=P(s);return !(p.sup.f>0||p.sup.big>0||p.sup.abb>0||p.sup.may>0||p.sup.car>0||p.sup.shw>0)}
function bestFigNow(s,lvIn){const lv=lvIn||lvOf(s);const T=G.tiles[G.cur.k];let best={act:'skip'},bv=0;
  // the shadow helper's second step (switch ph): judged as a follower with a cost of .3, placed above .8, one time in two on easy
  const ph2=G.ex.ph&&G.cur.ph;
  // first step: the shadow only when no other follower is in supply (see phFirstOk)
  for(const m of figMoves(s)){if(m.act!=='fig'||(m.k==='ph'&&!(G.ex.ph&&!ph2&&phFirstOk(s))))continue;const r=find(T.s0+m.l);const v=figValue(m.k==='ph'?'f':m.k,descRoot(r,lv),figsIn(r),s,lv);if(v>bv){bv=v;best=m}}
  if(ph2){for(const m of figMoves(s)){if(m.act!=='fig'||m.k!=='ph')continue;const r=find(T.s0+m.l);const v=figValue('ph',descRoot(r,lv),figsIn(r),s,lv);if(v>.8&&v>bv&&(lv!=='easy'||rnd(2)===0)){bv=v;best=m}}}
  if(G.wyr||G.tow||G.toll||G.ex.ab||G.ex.fe){const e=extraFig(s,lv);if(e&&e.v>Math.max(bv,.8)&&(lv!=='easy'||rnd(3)===0))best=e.m}
  return best.act==='skip'?abbotHome(s)||best:best}
// ---------- the abbey box: the abbey, the cart (the granary is in extraFig) ----------
// gain of laying the abbey into hole (x,y) for seat s: a road or town it closes (its last open edge) pays me or costs me when a rival leads alone; a priory it surrounds frees its monk; my own monk may stand on the abbey
function abbeyGain(x,y,s,lv){const sp=P(s);let g=0;const cut=new Set(),roots=new Set();
  for(let d=0;d<4;d++){const nk=key(x+DX[d],y+DY[d]),N=G.tiles[nk];if(!N)continue;const i=SIDESEG[N.t][(OPP(d)-N.r+4)%4];if(i<0)continue;cut.add(nk+','+OPP(d));roots.add(find(N.s0+i))}
  for(const r of roots){const F=G.fd[r];if(!F||F.done||!F.oe.length||!F.oe.every(e=>cut.has(e)))continue;
    const sh=shares(figsIn(r)),w=worth({...descRoot(r,lv),done:true},lv);
    if(sh[s])g+=w;else if(Object.keys(sh).length===1)g-=.8*w}
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const qx=x+dx,qy=y+dy,N=G.tiles[key(qx,qy)];if(!N||!ring(N.t))continue;
    const mi=TSEG[N.t].findIndex(q=>q.ty==='M'||q.ty==='G'),rt=find(N.s0+mi);if(G.fd[rt].done||nbrCount(qx,qy)!==8)continue;const o=figsIn(rt)[0];if(o)g+=o.p===s?9-nbrCount(qx,qy)+3:-3}
  if(sp.sup.f>1){const n=nbrCount(x,y)+1;g+=n===9?9:.6*n}   // my monk on the abbey itself
  return g}
// step 'pre': lay the abbey into the best hole when it gains more than 3 (keeping it costs 5 unless the bag is nearly empty); else draw. Last round: lay when it gains anything, else pass
// step 'pre' with half tiles in hand: a half is an extra turn that is lost with the last tile. It goes down when it is worth more than a tile from the bag, or when few turns are left
function aiHalf(s,lv){const hs=halfMoves(s);if(!hs.length)return null;const own=P(s).hv.length;
  if(lv==='easy')return rnd(5)===0?hs[rnd(hs.length)]:null;
  const W={},pool=Object.keys(poolCounts()).map(Number),step=Math.max(1,Math.floor(pool.length/6));let sum=0,n=0;for(let i=0;i<pool.length;i+=step){sum+=bazWorth(pool[i],s,W);n++}
  let best=null,bv=-Infinity;for(const m of hs){const v=bazWorth(m.t,s,W);if(v>bv){bv=v;best=m}}
  return bv>(tilesLeft()<=G.np*(own+1)?0:sum/Math.max(1,n)+1)?best:null}
function aiPre(s,lv){const hf=G.abq?null:aiHalf(s,lv);if(hf)return hf;const last=!!G.abq,abs=validMoves(s).filter(m=>m.act==='abbey');
  const keep=last||tilesLeft()<G.np*3?0:5;let best=null,bg=-Infinity;
  for(const m of abs){const g=abbeyGain(m.x,m.y,s,lv)-keep;if(g>bg){bg=g;best=m}}
  if(lv==='easy'){if(last&&best)return best;return last?{act:'pass'}:{act:'draw'}}
  if(last)return best&&bg>0?best:{act:'pass'};
  return best&&bg>3?best:{act:'draw'}}
// step 'cart': drive to the feature that is worth most (worth times its chance of closing) when above 2.5, else home
function aiCart(s){const lv=lvOf(s);let best=null,bv=-Infinity;
  for(const m of validMoves(s)){if(m.act!=='cart'||m.s<0)continue;const d=descRoot(find(m.s),lv);const v=worth(d,lv)*(d.p!=null?d.p:1);if(v>bv){bv=v;best=m}}
  return best&&bv>2.5?{act:'cart',s:best.s}:{act:'cart',s:-1}}
// the keep question (switch ex.sp): build a keep over the finished two-tile town when an open feature touching its six squares promises more than the town pays now
// the walled capital (switch cp): the four steps capin, capov, capout, capend. Null: no rule here (the default runs).
// Values: capin puts a follower in the quarter worth most (castle: largest open town a rival holds; smithy: longest open road a rival holds; minster: 3 per open priory of a rival with 6+ tiles; market, late only: 3 per finished town beside the best field).
const figsOn=r=>G.figs.filter(f=>f.s!=null&&find(f.s)===r);
const capRoots=()=>{const o=[];for(let r=0;r<G.par.length;r++)if(find(r)===r&&G.fd[r])o.push(r);return o};
const capWins=(fs,s)=>majority(fs).includes(s);
function capPts(r){const F=G.fd[r];if(!F)return 0;if(F.ty==='C')return (F.tiles.length+(F.pen||0))*(F.cat?2:1);if(F.ty==='R')return F.tiles.length*(F.inn?2:1);if(F.ty==='M')return 9;if(F.ty==='F')return 3*fieldCities(F).size;return 0}
function capQVal(q,s){const left=tilesLeft(),R=capRoots();let v=0;
  if(q==='castle'){for(const r of R){const F=G.fd[r];if(F.ty!=='C'||F.done)continue;const fs=figsOn(r),w=majority(fs);if(w.some(p=>p!==s)&&!w.includes(s))v=Math.max(v,F.tiles.length+(F.pen||0))}}
  else if(q==='smithy'){for(const r of R){const F=G.fd[r];if(F.ty!=='R'||F.done)continue;const w=majority(figsOn(r));if(w.some(p=>p!==s)&&!w.includes(s))v=Math.max(v,F.tiles.length)}}
  else if(q==='minster'){for(const r of R){const F=G.fd[r];if(F.ty!=='M'||F.done)continue;const w=majority(figsOn(r));if(w.some(p=>p!==s)&&!w.includes(s)&&nbrCount(F.x,F.y)>=6)v+=3}}
  else if(q==='market'){if(left>=30)return 0;for(const r of R){const F=G.fd[r];if(F.ty==='F')v=Math.max(v,3*fieldCities(F).size)}}
  if(G.cap.q[q].filter(f=>f.p===s).length>=2)v/=2;return v}
function capMove(s,lv){if(!G.cap)return null;if(lv==='easy'&&rnd(2)===0)return null;
  const ms=validMoves(s);if(!ms.length)return null;const find1=pred=>ms.find(pred)||null;
  if(G.step==='capin'){const left=tilesLeft(),need=left<=G.total/4?1:2;if(P(s).sup.f<need)return find1(m=>m.act==='capno');
    let best=null,bv=-Infinity;for(const q of CPQ){const v=capQVal(q,s);if(v>bv){bv=v;best=q}}
    if(bv<3)return find1(m=>m.act==='capno');return find1(m=>m.act==='capin'&&m.q===best&&m.k==='f')||find1(m=>m.act==='capno')}
  if(G.step==='capov'){const own=q=>G.cap.q[q].some(f=>f.p===s);let best=null,bv=-Infinity;
    for(const q of CPQ){if(own(q))continue;const rivals=G.cap.q[q].filter(f=>f.p!==s).length;const v=rivals>0?100+rivals:capQVal(q,s);if(v>bv){bv=v;best=q}}
    return find1(m=>m.act==='capov'&&m.q===best)||ms[0]}
  if(G.step==='capout'){const e=G.cur.coq[0],r=e.r,pts=capPts(r),own=G.cap.q[e.q].filter(f=>f.p===s);
    if(!own.length)return find1(m=>m.act==='capstay');
    if(capWins(figsOn(r),s))return find1(m=>m.act==='capstay');
    const kinds=[...new Set(own.map(f=>f.k))].sort((a,b)=>(a==='f'?0:1)-(b==='f'?0:1));
    for(const k of kinds){if(capWins(figsOn(r).concat([{p:s,k,s:r}]),s)&&pts>=3)return find1(m=>m.act==='capout'&&m.k===k);
      if(own.length>=2&&capWins(figsOn(r).concat([{p:s,k,s:r},{p:s,k,s:r}]),s)&&pts>=8)return find1(m=>m.act==='capout'&&m.k===k)}
    return find1(m=>m.act==='capstay')}
  if(G.step==='capend'){let best=null,bv=-1;
    for(const m of ms){if(m.act!=='capend')continue;const r=find(m.s);if(!G.fd[r])continue;
      if(!capWins(figsOn(r).concat([{p:s,k:m.k,s:m.s}]),s))continue;const v=3*fieldCities(G.fd[r]).size;if(v>bv){bv=v;best=m}}
    return best||find1(m=>m.act==='capstay')}
  return null}
function aiKeep(s,lv){const r=G.cur.keepQ[0].r;if(lv==='easy'||tilesLeft()<=4*G.np)return {act:'keep',yes:0};
  const ks=G.fd[r].tiles.slice();const ay=unkey(ks[0])[1],by=unkey(ks[1])[1];
  const perp=ay===by?[[0,-1],[0,1]]:[[-1,0],[1,0]];const area=ks.slice();
  for(const k of ks){const [x,y]=unkey(k);for(const [dx,dy] of perp)area.push(key(x+dx,y+dy))}
  const roots=new Set();for(const k of area){const T=G.tiles[k];if(!T)continue;segsOf(T.t).forEach((sg,i)=>{if(sg.ty==='C'||sg.ty==='R'||sg.ty==='M')roots.add(find(T.s0+i))})}
  let promise=0;for(const rt of roots){if(rt===r)continue;const F=G.fd[rt];if(!F||F.done)continue;const d=descRoot(rt,lv);promise=Math.max(promise,worth(d,lv)*(d.p!=null?d.p:1))}
  return {act:'keep',yes:promise>worth(descRoot(r,lv),lv)+1?1:0}}
// the bazaar (switch ex.sp): what a free tile is worth to seat s: the best plan over legal places, a plain look (normal level, no look-ahead, no random)
function bazWorth(t,s,W){if(t in W)return W[t];const sv=G.cur;let best=null;
  try{G.cur=Object.assign({},sv,{t});   // figOptionsFromProbe reads the tile in hand
    for(const q of legalPlacements(t)){const virt={x:q.x,y:q.y,t,r:q.r};const pr=probe(t,q.r,q.x,q.y);let v=placeValue(pr,s,'normal',virt).v;let bfv=0;
      for(const op of figOptionsFromProbe(pr,s)){const fv=figValue(op.k,descGroup(op.g,pr,'normal',virt),op.g.figs,s,'normal');if(fv>bfv)bfv=fv}
      if(best==null||v+bfv>best)best=v+bfv}}
  finally{G.cur=sv}
  return W[t]=best==null?0:best}
// the bazaar answers: the picker's tile and price, a bidder's bid, the picker's take or sell. Limit = half of (worth of the tile up - mean worth of the other free tiles), rounded down, at most the score
function aiBaz(s){const b=G.baz,lv=lvOf(s),W={};const wt=t=>bazWorth(t,s,W);const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;const sc=P(s).score;
  if(b.pick==null){if(lv==='easy')return {act:'pick',i:rnd(b.tiles.length),b:0};
    let bi=0,bw=-Infinity;b.tiles.forEach((t,i)=>{const w=wt(t);if(w>bw){bw=w;bi=i}});
    const mo=mean(b.tiles.filter((_,i)=>i!==bi).map(wt));
    if(G.rules&&G.rules.nobid)return {act:'pick',i:bi,b:0};
    return {act:'pick',i:bi,b:Math.max(0,Math.min(6,Math.floor((bw-mo)/2),sc))}}
  const lim=Math.min(sc,Math.floor((wt(b.pick.t)-mean(b.tiles.map(wt)))/2));
  if(b.ask.length){if(lv==='easy')return {act:'nobid'};const amt=b.bid+1;return amt<=lim&&amt<=99?{act:'bid',b:amt}:{act:'nobid'}}
  if(lv==='easy')return {act:'sell'};
  return b.bid<=lim?{act:'take'}:{act:'sell'}}
// ---------- the advisor: the normal computer's choice, in plain words ----------
function adviceText(plan,s){const bits=[];const nm=i=>P(i).nm;
  for(const w of plan.why){if(w.k==='close'){const others=w.win.filter(i=>i!==s);bits.push(`closes the ${FEAT[w.ty]} for ${Math.round(w.pts)} points${w.win.includes(s)?'':' (for '+others.map(nm).join(' & ')+')'}${w.mine?` and frees your follower${w.mine>1?'s':''}`:''}`)}
    else if(w.k==='grow'){const g=w.g;bits.push(`grows the ${FEAT[w.ty]} you already hold${g.tiles?` to ${g.tiles} tiles`:''}${g.oe&&g.oe.length?` (${g.oe.length} open side${g.oe.length>1?'s':''} left)`:''}`)}
    else if(w.k==='hurt')bits.push(`makes ${w.who.map(nm).join(' & ')}’s ${FEAT[w.ty]} harder to finish`);
    else if(w.k==='priory')bits.push('surrounds your priory for 9 points')}
  if(plan.bonus)bits.push('your mason earns an extra turn');
  const f=plan.figOpt;if(f){const g=f.g;const role=f.k==='f'?ROLE[g.ty]:FIGN[f.k];
    if(f.k==='bld')bits.push(`puts your mason on the ${FEAT[g.ty]}: each later tile that extends it gives you an extra turn`);
    else if(f.k==='pig')bits.push('puts your hog with your farmer: +1 per finished town at the end');
    else{const d=descGroup(g,plan.pr,'normal');const w=Math.round(worth(d,'normal'));
      bits.push(g.done?`scores at once with a ${role} (${w} points) and gets it back`:g.ty==='F'?`sends a farmer into the field (it pays 3 per finished town beside it at the end)`:`sets a ${role} on the ${FEAT[g.ty]} (about ${w} points once it is finished)`)}}
  if(!bits.length)bits.push('a quiet spot that gives nothing away');const t=bits.join('; ');return t.charAt(0).toUpperCase()+t.slice(1)+'.'}

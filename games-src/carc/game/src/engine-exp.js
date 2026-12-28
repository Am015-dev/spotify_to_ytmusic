// Rampart & Vine engine, the added boxes, part one (loaded after engine.js; the state, the move list and the turn are there)
// ---------- the mage and the witch (switch mg) ----------
// two neutral figures, not in G.figs and not any seat's: G.mag.m / G.mag.w hold their global segment (null: off the map).
// Only unfinished roads and towns take them. The mage pays 1 per tile of a road or town, the witch half the tiles (rounded up).
const MAGN={m:'mage',w:'witch'};
const magRoot=w=>{const s=G.mag&&G.mag[w];return s==null?null:find(s)};
const magOn=r=>['m','w'].filter(w=>magRoot(w)===r);
const magJoined=()=>!!G.mag&&G.mag.m!=null&&G.mag.w!=null&&magRoot('m')===magRoot('w');
// the places of one figure: the smallest global segment of each unfinished road or town root; not the root it stands on, not the root of the other one
function magCands(w){const own=magRoot(w),other=magRoot(w==='m'?'w':'m'),o=[],seen=new Set();
  for(let g=0;g<G.par.length;g++){const r=find(g);if(seen.has(r))continue;seen.add(r);const F=G.fd[r];if(!F||F.done||(F.ty!=='C'&&F.ty!=='R'))continue;if(r===own||r===other)continue;o.push({act:'mage',w,s:g})}
  return o}
// the step's moves: a put or move of either figure; with none of those, a figure on the map goes off it; no figure on the map: no step
function mageMoves(){const o=[...magCands('m'),...magCands('w')];if(o.length)return o;
  return ['m','w'].filter(w=>G.mag[w]!=null).map(w=>({act:'mage',w,s:-1}))}
// asked once a turn, after the gold step and before the figure step: the tile is a mage tile, or it joins the mage and the witch (see preFig, doAbbey)
function mageAsk(){const c=G.cur;if(!G.mag||c.mageDone!=null)return false;c.mageDone=1;
  if(!(TT[G.tiles[c.k].t].mag||magJoined()))return false;
  if(!mageMoves().length)return false;G.step='mage';lg(`${P(c.p).nm} must put or move the mage or the witch.`,'big');return true}
function doMage(m){const c=G.cur,p=P(c.p),was=G.mag[m.w]!=null,old=was?magRoot(m.w):null;
  if(m.s<0){G.mag[m.w]=null;lg(`${p.nm} takes the ${MAGN[m.w]} off the map.`,'bad');fx('home',old)}
  else{G.mag[m.w]=m.s;lg(`${p.nm} ${was?'moves':'puts'} the ${MAGN[m.w]} on the ${FEAT[G.fd[find(m.s)].ty]}.`,'good');fx('fig',G.sk[m.s])}
  if(robAsk())return;figStep()}
// the points of a road or town with the mage (1 more per tile) or the witch (half of its points, rounded up); an unfinished tavern road or basilica town pays 0, so 1 per tile with the mage and 0 with the witch
function magPts(pts,F,on){for(const w of on)pts=w==='m'?pts+units(F).length:Math.ceil(pts/2);return pts}
// the figures on the road or town r leave the map (after they have been paid, or with no winner)
function magLeave(r){for(const w of magOn(r))G.mag[w]=null}
function figMoves(pi){if(G.co)return coFigMoves(pi);const c=G.cur,p=P(pi),T=G.tiles[c.k],o=[{act:'skip'}];if(!T)return o;
  // tunnels (switch tu): once a turn, a token goes on any unclaimed mouth on the map; it does not end the step (see doTun)
  if(G.ex.tu&&!c.tund&&p.tun>0)for(const m of tunMouths())o.push({act:'tun',k:m.k,l:m.l});
  if(G.whl&&!c.figPlaced&&!c.ph)crownMoves(pi,o);
  if(G.ex.ph&&c.ph){phMoves(pi,T,o);return o}const nf=G.rules&&G.rules.nofield;
  const ab=abbotOut(pi);if(ab!=null)o.push({act:'abb'});
  if(!TT[T.t].vol)segsOf(T.t).forEach((s,i)=>{if(i<(c.hb||0))return;const root=find(T.s0+i),fs=figsIn(root);   // c.hb: only the half tile just laid, not the other half of its square
     // the shepherd (hills box): a field with no other shepherd; he is no follower, so he may share a field with anything but a shepherd; nofield does not stop him
     if(s.ty==='F'&&p.sup.shp>0&&!fs.some(f=>f.k==='shp'))o.push({act:'fig',k:'shp',l:i});
     if(nf&&s.ty==='F')return;
     const blk=fs.filter(f=>f.k!=='shp');   // a shepherd on a field does not block a farmer
     if(!fs.length&&p.sup.abb>0&&(s.ty==='G'||s.ty==='M')&&!TT[T.t].yard&&!TT[T.t].crag)o.push({act:'fig',k:'abb',l:i});
      if(!blk.length&&s.ty!=='G'){if(p.sup.f>0)o.push({act:'fig',k:'f',l:i});if(p.sup.grd>0)o.push({act:'fig',k:'grd',l:i});if(p.sup.big>0)o.push({act:'fig',k:'big',l:i});if(p.sup.shw>0)o.push({act:'fig',k:'shw',l:i});if(p.sup.ph>0)o.push({act:'fig',k:'ph',l:i})}
     // the reeve stands in a town of the new tile, only where no follower is
      if(s.ty==='C'&&!fs.some(f=>isFol(f.k))&&p.sup.may>0)o.push({act:'fig',k:'may',l:i});
      if(!fs.some(f=>isFol(f.k))&&p.sup.car>0&&(s.ty==='R'||s.ty==='C'||s.ty==='M'))o.push({act:'fig',k:'car',l:i});
     const mine=fs.some(f=>f.p===pi&&isFol(f.k));
    if(mine&&(s.ty==='C'||s.ty==='R')&&p.sup.bld>0)o.push({act:'fig',k:'bld',l:i});
    if(mine&&s.ty==='F'&&p.sup.pig>0)o.push({act:'fig',k:'pig',l:i})});
  // the abbey (switch mo or m2): a follower on the priory of an abbey tile may also lie down as an abbot (ab:1 beside each such move)
  const n0=o.length;for(let i=0;i<n0;i++){const m=o[i];if(m.act==='fig'&&TT[T.t].mona&&abbeyOn()&&TSEG[T.t][m.l].ty==='M')o.push({...m,ab:1})}
  // the granary: at a corner of four placed tiles whose eight halves next to it are fields
  if(G.ex.ab&&!nf&&p.sup.brn>0)barnCorners(c.k).forEach(q=>o.push({act:'barn',x:q.x,y:q.y}));
  // little buildings (switch lb): a house of one of the seat's buildings is the figure of the turn (see doHouse)
  if(G.ex.lb)for(const b of ['h','t','s'])if(p.bld[b]>0)o.push({act:'house',b});
  if(G.wyr)wyrFigMoves(pi,T,o);
  if(G.tow)towFigMoves(pi,o);
  if(G.acr)acroFigMoves(pi,o);
  // the glider (switch fl): a glider tile sends one figure of mine flying in its flag direction; see doFly
  if(G.ex.fl&&TT[T.t].dir!=null)for(const k of ['f','big','shw','ph','may'])if(p.sup[k]>0)o.push({act:'fly',k});
  // the bridge of choice: once per turn, on the new tile or a neighbour; it does not end the turn
  if(G.ex.sp&&!c.bridged&&p.brg>0){const [x,y]=unkey(c.k);for(const k of [c.k,key(x-1,y),key(x+1,y),key(x,y-1),key(x,y+1)])for(const a of [0,1])if(canBridge(k,a))o.push({act:'bridge',k,a})}
  // the siege (switch sg or sk): once a turn a follower in a besieged town may slip out, if a priory, shrine or abbey stands round a siege tile (see doEsc); it does not end the turn
  if(!c.esc)for(const f of G.figs){if(f.p!==pi||!isFol(f.k))continue;const r=find(f.s),F=G.fd[r];if(!F||F.ty!=='C'||!F.sg||F.done)continue;if(escOpen(r))o.push({act:'esc',s:f.s,k:f.k})}
  // the festival (switch fe): every own figure on the map but a granary may be sent home; that is the figure of the turn (see doBack)
  if(TT[T.t].fes)for(const f of G.figs)if(f.p===pi&&f.k!=='brn')o.push({act:'back',s:f.s,k:f.k});
  // also out of a quarter of the capital without the overseer, or off a crown space; prisoners stay
  if(TT[T.t].fes&&G.comb){const one=(L,x)=>[...new Set(L.filter(f=>f.p===pi).map(f=>f.k))].forEach(k=>o.push({act:'back',...x,k}));
    if(G.cap)for(const q of CPQ)if(q!==G.cap.ov)one(G.cap.q[q],{q});
    if(G.whl)G.whl.cr.forEach((C,w)=>one(C,{w}))}
  if(G.ex.ri)riMoves(pi,T,o);
  if(G.toll&&!c.figPlaced)for(const k of G.order)if(!G.toll.at.includes(k)&&crossing(G.tiles[k].t))o.push({act:'toll',k});
  return o}
// a besieged town may be left when a priory, shrine or abbey stands on one of the eight squares round one of its siege tiles
function escOpen(r){const F=G.fd[r];for(const k of F.tiles){const T=G.tiles[k];if(!TT[T.t].siege&&!G.ex.cz)continue;const [x,y]=unkey(k);   // switch cz: any tile of the besieged town will do
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(N&&hasM(N.t))return true}}
  return false}
// the escape: the follower goes home without points; the step stays 'fig' (no figure of the turn)
function doEsc(m){const c=G.cur,p=P(c.p);const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);
  sprGone(f);
  c.esc=1;lg(`${p.nm}’s ${FIGN[f.k]} slips out of the besieged town and goes home.`,'good');fx('esc',{p:c.p});sendHome([f])}
// the festival: a figure of mine goes home from the map, without points; it is the figure of the turn
function doBack(m){const c=G.cur,p=P(c.p);
  if(m.s==null){const L=m.q?G.cap.q[m.q]:G.whl.cr[m.w];L.splice(L.findIndex(q=>q.p===c.p&&q.k===m.k),1);p.sup[m.k]++;
    lg(`${p.nm}’s ${FIGN[m.k]} leaves the ${m.q?m.q+' of the capital':'wheel'} for the festival.`,'big');fx('back',{p:c.p});finishTurn();return}
  const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);
  sprGone(f);
  lg(`${p.nm}’s ${FIGN[f.k]} goes home for the festival.`,'big');fx('back',{p:c.p});sendHome([f]);finishTurn()}
// little buildings (switch lb): the house takes the figure step; the building stays on the tile
function doHouse(m){const c=G.cur,p=P(c.p);p.bld[m.b]--;(G.bl[c.k]=G.bl[c.k]||[]).push(m.b);c.figPlaced={k:'house'};
  lg(`${p.nm} builds a ${m.b} house on the tile.`);fx('house',{k:c.k,b:m.b,p:c.p});finishTurn()}
// the points of the buildings on these tiles: 1 each (h 2, t 3, s 1 with the rule bigbl)
function houseSum(keys){if(!G.bl)return 0;const W=G.rules&&G.rules.bigbl?{h:2,t:3,s:1}:null;let n=0;for(const k of keys)for(const b of G.bl[k]||[])n+=W?W[b]:1;return n}
// the tiles of a feature for its buildings: a town or road its tiles, a priory or garden the 3x3 square round it
function houseKeys(F){if(F.ty==='M'||F.ty==='G'){const o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)o.push(key(F.x+dx,F.y+dy));return o}return F.tiles}
// a bridge over a field: the tile k gets the bridge kind on world axis a (0 north-south, 1 east-west)
function canBridge(k,a){const T=G.tiles[k];if(!T||TT[T.t].br||isRiver(T.t))return false;if(acrOn(k).length)return false;const d=TT[T.t],la=(a-T.r+4)%2;
  if(!BRV[T.t+'~'+la]||d.e[la]!=='F'||d.e[la+2]!=='F')return false;
  const [x,y]=unkey(k);for(const s of [a,a+2]){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N&&edgeT(N.t,N.r,OPP(s))!=='R')return false}
  return true}
// bridge while placing (switch ex.sp): the tile fails only where a road meets a field, and ONE bridge cures it.
// The bridge goes on the new tile or on the neighbour it touches. Gives {x,y,r,b:[key of the bridged tile, axis]}.
function bridgePlacements(t,pi,bridged){const o=[];
  if(!G.ex.sp||bridged||isRiver(t)||!(P(pi).brg>0))return o;
  for(const fk in G.frontier){const [x,y]=unkey(fk);if(G.tiles[fk])continue;
    for(const r of symRots(t)){
      if(G.fix&&G.fix.t===t&&r!==G.fix.r)continue;
      if(canPlace(t,r,x,y))continue;
      // every touching side must be road against field: any other mismatch cannot be cured by a bridge
      let fine=true,nb=0;
      for(let s=0;s<4&&fine;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;nb++;const a=edgeT(t,r,s),b=edgeT(N.t,N.r,OPP(s));
        if(a!==b&&a!=='A'&&b!=='A'&&!((a==='R'&&b==='F')||(a==='F'&&b==='R')))fine=false}
      if(!fine||!nb)continue;
      // a) the bridge on the new tile, along either axis (canPlace checks the ends and every touching side after it)
      for(let a=0;a<2;a++){const bt=brKind(t,(a-r+4)%2);if(bt!=null&&canPlace(bt,r,x,y))o.push({x,y,r,b:[fk,a]})}
      // b) the bridge on the one neighbour whose field faces my road: its axis runs through that side
      for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];
        if(!N||edgeT(t,r,s)!=='R'||edgeT(N.t,N.r,OPP(s))!=='F')continue;
        const a=s%2;if(!canBridge(nk,a))continue;
        const saved=N.t;N.t=brKind(N.t,(a-N.r+4)%2);const ok=canPlace(t,r,x,y);N.t=saved;
        if(ok)o.push({x,y,r,b:[nk,a]})}}}
  return o}
function doBridge(m){const c=G.cur,p=P(c.p),T=G.tiles[m.k],[x,y]=unkey(m.k);const la=(m.a-T.r+4)%2,n=segsOf(T.t).length;
  T.t=brKind(T.t,la);p.brg--;c.bridged=1;(c.br=c.br||[]).push(m.k);
  G.fd[T.s0+n]=initFd(T.t,T.r,n,x,y);
  // both ends: a placed neighbour's road on that side joins the bridge road, as place() does
  for(const s of [m.a,(m.a+2)%4]){if(offMap(T.t,T.r,x,y,s)){const F=G.fd[find(T.s0+n)];F.oe=F.oe.filter(e=>e!==m.k+','+s);continue}const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;const b=N.s0+SIDESEG[N.t][(OPP(s)-N.r+4)%4];
    const root=merge(T.s0+n,b);const e1=m.k+','+s,e2=key(x+DX[s],y+DY[s])+','+OPP(s);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==e1&&e!==e2)}
  lg(`${p.nm} lays a bridge over the field.`,'good');fx('bridge',{k:m.k,a:m.a})}
// ---------- tunnels (switch ex.tu) ----------
// A tunnel tile's flag tun names the tile-local sides whose road ends at a tunnel mouth; each such road segment has one more open edge,
// the pseudo edge k+',m'+local segment, which faces no square. A mouth is claimed by a token (G.tun['k,l']=seat). The second token of one seat
// (tokens go in pairs: 1st+2nd, 3rd+4th) joins its two mouths: both pseudo edges go and the two roads merge (G.tunJ keeps the joins).
// A token is an extra move of the figure step, once a turn (c.tund); it does not end the step. Scoring: scoreAfter looks at the roads joined (c.tunS).
const mouthOf=m=>{const p=m.split(',');return [p[0]+','+p[1],+p[2]]};   // 'x,y,l' -> ['x,y', l]
const tunPseudo=(k,i)=>k+',m'+i;
const tunSeg=m=>{const [k,l]=mouthOf(m);return G.tiles[k].s0+l};
const tunJoined=(k,i)=>{const m=k+','+i;return (G.tunJ||[]).some(([a,b])=>a===m||b===m)};
const tunE=e=>e.indexOf(',m')>=0;   // a pseudo edge: it faces no square
// the unclaimed mouths on the map: {k,l} for each tunnel road segment of a placed tile that no token has claimed
function tunMouths(){const o=[];for(const k of G.order){const T=G.tiles[k];for(const l of tunL(T.t))if(G.tun[k+','+l]==null)o.push({k,l})}return o}
// a token: the mouth is claimed for the seat; the seat's second token joins its open mouth with this one
function doTun(m){const c=G.cur,p=P(c.p),seat=c.p,mk=m.k+','+m.l;c.tund=1;p.tun--;G.tun[mk]=seat;
  if(G.tunq[seat]==null){G.tunq[seat]=mk;lg(`${p.nm} lays a tunnel token at a mouth.`,'good');return}
  const a=G.tunq[seat];G.tunq[seat]=null;G.tunJ.push([a,mk]);
  const [ka,la]=mouthOf(a),sa=G.tiles[ka].s0+la,sb=G.tiles[m.k].s0+m.l;
  const root=find(sa)===find(sb)?find(sa):merge(sa,sb);
  const pa=tunPseudo(ka,la),pb=tunPseudo(m.k,m.l);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==pa&&e!==pb);
  (c.tunS=c.tunS||[]).push(sa,sb);
  lg(`${p.nm}’s two tunnel tokens join the roads: they are one road now.`,'good')}
// the corners of four placed tiles that the tile k closes: each with its four parts [{k,seg:[global field segments]}]; a granary is allowed only where every part is field and no field there holds a granary
function barnCorners(k){const [x,y]=unkey(k),o=[];
  for(const cx of [x,x+1])for(const cy of [y,y+1]){
    const got=[[cx-1,cy-1,3,4],[cx,cy-1,5,6],[cx-1,cy,1,2],[cx,cy,7,0]].map(([px,py,A,B])=>{const pk=key(px,py),T=G.tiles[pk];if(!T)return null;
      const la=(A-2*T.r+8)%8,lb=(B-2*T.r+8)%8,ia=HALFSEG[T.t][la],ib=HALFSEG[T.t][lb];
      if(ia<0||ib<0)return null;   // both halves next to the corner must be field
      return {k:pk,seg:[T.s0+ia,T.s0+ib]}});
    if(got.some(q=>!q))continue;
    const roots=new Set();for(const q of got)for(const s of q.seg)roots.add(find(s));
    if(G.figs.some(f=>f.k==='brn'&&roots.has(find(f.s))))continue;
    o.push({x:cx,y:cy,parts:got})}
  return o}
// the granary stands on the field of the new tile at the corner; a granary never moves
function doBarn(m){const c=G.cur,p=P(c.p);const q=barnCorners(c.k).find(z=>z.x===m.x&&z.y===m.y);const mine=q.parts.find(z=>z.k===c.k);const s=mine.seg[0];
  p.sup.brn--;G.figs.push({p:c.p,k:'brn',s,x:m.x,y:m.y});c.barn=s;c.figPlaced={k:'brn',s};
  lg(`${p.nm} builds a granary at a corner of four fields.`,'good');fx('fig',c.k);finishTurn()}
// the wyrm's extra choices: a lady calls a follower home, a follower steps through the magic gate, a follower becomes the sprite
function wyrFigMoves(pi,T,o){const p=P(pi);
  const li=TT[T.t].lady;if(li!=null){const root=find(T.s0+li);for(const f of figsIn(root))if(isFol(f.k))o.push({act:'lady',s:f.s,k:f.k,p:f.p})}
  if(TT[T.t].gate){const occ=new Set(G.figs.filter(f=>f.k!=='shp').map(f=>find(f.s)));const nf=G.rules&&G.rules.nofield;   // a shepherd does not block the gate
    for(const q of G.order){if(q===G.cur.k||q===G.wyr.at||TT[G.tiles[q].t].cap)continue;const N=G.tiles[q];
      segsOf(N.t).forEach((s,i)=>{const sg=N.s0+i,r=find(sg),F=G.fd[r];
        if(F.done||occ.has(r)||(nf&&s.ty==='F'))return;
        if(p.sup.f>0&&s.ty!=='G')o.push({act:'gate',k:'f',s:sg});
         if(p.sup.big>0&&s.ty!=='G')o.push({act:'gate',k:'big',s:sg});
         if(p.sup.shw>0&&s.ty!=='G')o.push({act:'gate',k:'shw',s:sg});
         if(p.sup.ph>0&&s.ty!=='G')o.push({act:'gate',k:'ph',s:sg});
         if(p.sup.abb>0&&(s.ty==='M'||s.ty==='G'))o.push({act:'gate',k:'abb',s:sg});
          if(p.sup.may>0&&s.ty==='C')o.push({act:'gate',k:'may',s:sg});
         if(p.sup.car>0&&(s.ty==='R'||s.ty==='C'||s.ty==='M'))o.push({act:'gate',k:'car',s:sg})})}}
  for(const f of G.figs)if(f.p===pi&&isFol(f.k)){const id=''+f.s+f.k+f.p;if(!(G.spr&&G.spr.id===id))o.push({act:'spr',s:f.s,k:f.k})}}
// my abbot may come home early, on a turn in which I place no figure: it scores 1 for its tile and 1 for each neighbour there is now.
// Not when this very tile finishes its ring: then it scores 9 by itself.
function abbotOut(pi){const f=G.figs.find(q=>q.p===pi&&q.k==='abb');if(!f)return null;const r=find(f.s),F=G.fd[r];return nbrCount(F.x,F.y)<9?r:null}
function doAbbot(){const c=G.cur,p=P(c.p),r=abbotOut(c.p),F=G.fd[r],pts=nbrCount(F.x,F.y),fs=figsIn(r);pay(c.p,pts,'priory','abbot');
  lg(`${p.nm} takes the abbot back from the ${FEAT[F.ty]}: ${pts} points.`,'good');fx('score',{r,pts,win:[c.p],by:c.p,fs:fs.map(f=>[f.p,f.k]),early:1});
  for(const f of fs){if(G.spr&&G.spr.id===''+f.s+f.k+f.p)G.spr.id=null;P(f.p).sup[f.k]++;G.figs.splice(G.figs.indexOf(f),1)}fx('home',r);G.stats.scored['abbot-early']=(G.stats.scored['abbot-early']||0)+1;c.scored.push({r,pts,win:[c.p],ty:F.ty});finishTurn()}
function figsIn(root){return G.figs.filter(f=>find(f.s)===root)}
function isFol(k){return k==='f'||k==='big'||k==='abb'||k==='may'||k==='car'||k==='shw'||k==='ph'||k==='grd'}
// figures in the list go home; then masons and hogs left on the same roots without a follower of their owner go home too
function sendHome(list){const roots=new Set(list.map(f=>find(f.s)));for(const f of list){sprGone(f);P(f.p).sup[f.k]++;shepHome(f);G.figs.splice(G.figs.indexOf(f),1)}
  for(const r of roots)for(const g of figsIn(r).slice()){if(g.k!=='bld'&&g.k!=='pig')continue;if(figsIn(r).some(q=>q.p===g.p&&isFol(q.k)))continue;P(g.p).sup[g.k]++;G.figs.splice(G.figs.indexOf(g),1)}}
// the abbey switches (mo, m2): an abbot is a follower lying on an abbey's priory (f.ab=1); he never finishes it, see abbotPts
function abbeyOn(){return !!(G.ex.mo||G.ex.m2)}
function abbotAt(k){return G.figs.some(q=>q.ab&&G.sk[q.s]===k)}
// the abbot's points at the end: 1 for the abbey tile and 1 for each tile in the four straight lines up to the first empty square
function abbotPts(x,y){let n=1;for(let s=0;s<4;s++)for(let j=1;G.tiles[key(x+DX[s]*j,y+DY[s]*j)];j++)n++;return n}
function doFig(m){if(G.co){coFig(m);return}const c=G.cur,p=P(c.p),T=G.tiles[c.k];const s=TSEG[T.t][m.l];p.sup[m.k]--;const f={p:c.p,k:m.k,s:T.s0+m.l};if(m.ab)f.ab=1;if(m.k==='shp')f.sh=[];if(m.pr){f.pr=1;riCharge(c.p,4)}G.figs.push(f);c.figPlaced={k:m.k,l:m.l};if(G.ex.ph&&m.k==='ph')c.ph=1;
  lg(m.ab?`${p.nm} lies down as an abbot on the monastery.`:`${p.nm} puts ${m.k==='abb'?'an':'a'} ${m.k==='f'?ROLE[s.ty]:FIGN[m.k]+(m.k==='big'?' ('+ROLE[s.ty]+')':'')} on the ${FEAT[s.ty]}.`);fx('fig',c.k);
  if(m.k==='shp')drawSheep(f,c.k);
  finishTurn()}
// the hills box: a shepherd put down draws one token from the sheep bag at random. A sheep joins his flock (f.sh); the wolf goes back in the bag and the shepherd goes home.
function drawSheep(f,k){if(!G.bag||!G.bag.length)return;const n=G.bag.splice(rnd(G.bag.length),1)[0];
  if(n===0){G.bag.push(0);lg(`${P(f.p).nm}’s shepherd meets the wolf and goes home.`,'bad');fx('flock',{p:f.p,k,n});sendHome([f]);return}
  f.sh.push(n);lg(`${P(f.p).nm}’s shepherd brings in ${n} sheep.`,'good');fx('flock',{p:f.p,k,n})}
// a figure that goes home gives its sheep tokens back to the bag, so f.sh is empty
function shepHome(f){if(f.sh&&f.sh.length){G.bag.push(...f.sh);f.sh=[]}}
// the hills box: the shepherd's flock. The roots of the fields a tile has; the shepherds standing on a field root
function fieldRoots(k){const T=G.tiles[k],o=[];segsOf(T.t).forEach((s,i)=>{if(s.ty==='F'){const r=find(T.s0+i);if(!o.includes(r))o.push(r)}});return o}
function shepOf(r){return figsIn(r).filter(f=>f.k==='shp')}
// a field is open while one of its half edges looks at an empty square (checked over every placed tile)
function fieldOpen(r){for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k),S=segsOf(T.t);
  for(let hh=0;hh<8;hh++){const li=HALFSEG[T.t][(hh-2*T.r+8)%8];if(li<0||!S[li]||S[li].ty!=='F'||find(T.s0+li)!==r)continue;
    const N=G.tiles[key(x+DX[hh>>1],y+DY[hh>>1])];if(!N||edgeT(N.t,N.r,OPP(hh>>1))==='X')return true}
  if(halfOpen(T)&&S.some((s,i)=>s.dh&&s.dh.length&&find(T.s0+i)===r))return true}   // a half tile's field is open along its long side
  return false}
// the flock draw: a sheep joins the shepherd's flock; the wolf sends every shepherd of the field home, the tokens go back into the bag
function flockDraw(f,r){if(!G.bag.length){lg('The sheep bag is empty. Nothing is drawn.');return}
  const n=G.bag.splice(rnd(G.bag.length),1)[0];
  if(n===0){G.bag.push(0);lg(`The wolf comes to the flock: the shepherds of the field go home.`,'bad');fx('flock',{p:f.p,k:G.sk[f.s],n});sendHome(shepOf(r));return}
  f.sh.push(n);lg(`${P(f.p).nm}’s shepherd brings in ${n} sheep.`,'good');fx('flock',{p:f.p,k:G.sk[f.s],n})}
// drive home: the sum of all tokens of the field's shepherds is paid to each shepherd's owner; the tokens go back into the bag, the shepherds go home
// the sheep drawn on a half tile: 3 more for a flock driven home on that field
function drawnSheep(r){if(!G.ex.hf)return 0;let n=0;for(const k of G.fd[r].tiles){const T=G.tiles[k],q=TT[T.t].pair||[T.t];q.forEach((t,j)=>{if(TT[t].shp&&find(T.s0+(j?TT[T.t].nA:0)+TSEG[t].findIndex(s=>s.ty==='F'))===r)n+=TT[t].shp})}return n}
function flockHome(r,by){const shs=shepOf(r);const sum=shs.reduce((a,f)=>a+(f.sh||[]).reduce((b,n)=>b+n,0),0)+drawnSheep(r);const owners=[...new Set(shs.map(f=>f.p))];
  if(sum>0)for(const p of owners)pay(p,sum,'field','flock');
  lg(sum>0?`The flock is driven home: ${owners.map(p=>P(p).nm).join(' and ')} score ${sum} each.`:'The shepherds drive their flock home. No sheep.','good');
  if(sum>0)fx('score',{r,pts:sum,win:owners,by,fs:[],extra:'flock'});
  sendHome(shs);fx('home',r)}
// a field whose border is closed drives home by itself (only fields with a shepherd are looked at)
function flockClosed(){for(const r of [...new Set(G.figs.filter(f=>f.k==='shp').map(f=>find(f.s)))]){if(!shepOf(r).length)continue;if(!fieldOpen(r))flockHome(r,G.cur.p)}}
function doFlock(m){const c=G.cur,f=G.figs.find(q=>q.p===c.p&&q.k==='shp'),r=find(f.s);G.step=null;
  if(m.go)flockDraw(f,r);else flockHome(r,c.p);
  finishTurn()}
// the glider (switch fl): the flag direction of the tile k as unit steps (0 north, clockwise in 45 degree steps); a turned tile adds 2 per quarter turn
const FLYV=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
// the landing places n steps out in the flag direction: the road, town or priory segments of that square's tile whose feature is unfinished
// (roads and towns still have an open edge, priories have a neighbour square free). Never a field; a reeve only lands in a town. One place per feature.
function flyCands(k,n,kind){const T=G.tiles[k],[x,y]=unkey(k),d=(TT[T.t].dir+2*T.r)%8,v=FLYV[d];const N=G.tiles[key(x+n*v[0],y+n*v[1])];if(!N||TT[N.t].cap)return [];
  const o=[],seen=new Set();
  segsOf(N.t).forEach((s,i)=>{if(s.ty!=='R'&&s.ty!=='C'&&s.ty!=='M')return;if(kind==='may'&&s.ty!=='C')return;
    const gs=N.s0+i,r=find(gs),F=G.fd[r];if(!F||F.done||seen.has(r))return;
    if(s.ty==='M'){if(nbrCount(F.x,F.y)>=9)return}else if(!F.oe||!F.oe.length)return;
    seen.add(r);o.push({s:gs})});
  return o}
// the glider flies: a figure of the kind comes off the supply only when it lands (so a flight that finds no place leaves the supply as it was)
function doFly(m){const c=G.cur,p=P(c.p);const n=1+Math.floor(rnd(6)/2);c.roll=n;c.fly={k:m.k};
  fx('fly',{k:c.k,n});const L=flyCands(c.k,n,m.k);
  if(!L.length){lg(`${p.nm}’s ${FIGN[m.k]} flies ${n} step${n>1?'s':''} and finds no place to land. It goes home.`,'bad');c.fly=null;G.step='fig';finishTurn();return}
  if(L.length===1){flyLand(L[0].s);return}
  G.step='land';lg(`${p.nm}’s ${FIGN[m.k]} flies ${n} step${n>1?'s':''}. Several places to land.`,'big')}
// the flying figure lands on the segment s (a global segment number); the figure step is over
function flyLand(s){const c=G.cur,p=P(c.p),k=c.fly.k;p.sup[k]--;G.figs.push({p:c.p,k,s});c.figPlaced={k,s};c.fly=null;
  lg(`${p.nm}’s ${FIGN[k]} lands on the ${FEAT[TSEG[G.tiles[G.sk[s]].t][G.sl[s]].ty]}.`);fx('fig',G.sk[s]);G.step='fig';finishTurn()}
// wyrm-era choices: the lady calls a follower home; a follower steps through the magic gate; a follower becomes the sprite
function doLady(m){const c=G.cur;if(G.ex.ph)c.lady=1;const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p),o=P(f.p);
  lg(`${P(c.p).nm} lets the lady call ${f.p===c.p?'an own knight':'a knight of '+o.nm} home.`,'good');fx('ladyhome',{k:G.sk[f.s],fs:[[f.p,f.k]]});
  sprGone(f);sendHome([f]);finishTurn()}
function doGate(m){if(G.ex.ph)G.cur.gated=1;if(m.ac!=null){const c=G.cur,p=P(c.p);p.sup.f--;(G.acr[m.ac]=G.acr[m.ac]||[]).push(c.p);c.figPlaced={k:'acro',ac:m.ac};lg(`${p.nm} steps through the magic gate onto an acrobat tile.`);fx('acro',{k:m.ac,p:c.p});finishTurn();return}
  const c=G.cur,p=P(c.p),ty=TSEG[G.tiles[G.sk[m.s]].t][G.sl[m.s]].ty;p.sup[m.k]--;G.figs.push({p:c.p,k:m.k,s:m.s});c.figPlaced={k:m.k,s:m.s};if(G.ex.ph&&m.k==='ph')c.ph=1;
  lg(`${p.nm} steps through the magic gate onto the ${FEAT[ty]}.`);fx('fig',G.sk[m.s]);finishTurn()}
function doSpr(m){const c=G.cur;if(m.ac!=null){G.spr={k:m.ac,id:acroId(m.ac,m.p)};lg(`${P(c.p).nm} calls the sprite to an acrobat.`,'good');fx('spr',G.spr.k);finishTurn();return}
  const id=''+m.s+m.k+c.p;G.spr={k:G.sk[m.s],id};lg(`${P(c.p).nm} calls the sprite to a follower.`,'good');fx('spr',G.spr.k);finishTurn()}
// the crown: whoever closes the largest town holds the crown; whoever closes the largest road holds the outlaw
function crownCheck(F,p){const K=G.kr;if(!K)return;
  if(F.ty==='C'&&units(F).length>K.cs){const first=K.crown==null;const ch=K.crown!==p;K.crown=p;K.cs=units(F).length;
    if(first||ch){lg(`${P(p).nm} takes the crown: a town of ${units(F).length} tiles.`,'good');fx('crown',{p,k:'crown'})}}
  if(F.ty==='R'&&units(F).length>K.os){const first=K.outlaw==null;const ch=K.outlaw!==p;K.outlaw=p;K.os=units(F).length;
    if(first||ch){lg(`${P(p).nm} takes the outlaw: a road of ${units(F).length} tiles.`,'good');fx('crown',{p,k:'outlaw'})}}}
function finishTurn(){if(G.co){G.cur.q.push(['score']);coRun();return}if(secondFig())return;if(mkupAsk()||wineAsk()||tradeAsk())return;if(fleaDue())return;if(ferryDue())return;if(moveDue())return;if(fruitDue())return;const c=G.cur;if(G.ex.ph)c.ph=1;   // a shadow that comes home later this turn (the wyrm) is not asked for again
 
  if(G.wyr&&c.k&&TT[G.tiles[c.k].t].wyr&&G.wyr.at!=null&&!c.walked){c.walked=1;G.wyr.mv={seen:[G.wyr.at],left:6,p:c.p};if(wyrmDirs().length){G.step='wyrm';lg('The wyrm is loose. Six steps.','big');return}G.wyr.mv=null}
  // the hills box: the shepherd's flock. Once a turn, after the figure step: a seat whose shepherd (put down before this turn) stands in a field the new tile touches is asked to draw again or drive home
  if(G.ex.hi&&!c.flkDone&&c.k){c.flkDone=1;   // the question is asked once a turn
    const newS=c.figPlaced&&c.figPlaced.k==='shp'?G.tiles[c.k].s0+c.figPlaced.l:-1;   // a shepherd put down this turn does not count
    const mine=fieldRoots(c.k).map(r=>({r,f:shepOf(r).find(q=>q.p===c.p&&q.s!==newS)})).find(z=>z.f);
    if(mine){G.step='flock';lg(`${P(c.p).nm}’s shepherd is on the field. Draw again, or drive the flock home?`,'big');return}}
  if(G.ex.hi)flockClosed();
  if(G.cap)G.cap.last=c.p;
  if(capOutStart(c))return;
  scoreDone()}
// part 2 of the capital (switch cp): figures in a quarter go onto the features this tile finishes, before their scoring (see capoutMoves)
const CAPQ={C:'castle',R:'smithy',M:'minster',G:'minster'};   // the quarter that answers for each feature type
function capOutStart(c){if(!G.cap)return false;
  const roots=[...finRoots(c),...finPriories(c)].filter(r=>CAPQ[G.fd[r].ty]);
  const coq=[];for(const r of roots){const q=CAPQ[G.fd[r].ty];if(G.cap.ov===q)continue;
    for(let i=1;i<=G.np;i++){const p=(c.p+i)%G.np;if(G.cap.q[q].some(f=>f.p===p))coq.push({r,q,p})}}
  // a field with a granary is about to be scored: the market may send farmers there too
  if(G.comb&&G.cap.ov!=='market')for(const r of new Set(G.figs.filter(f=>f.k==='brn').map(f=>find(f.s))))if(figsIn(r).some(f=>isFol(f.k)))
    for(let i=1;i<=G.np;i++){const p=(c.p+i)%G.np;if(G.cap.q.market.some(f=>f.p===p))coq.push({r,q:'market',p})}
  if(!coq.length)return false;
  c.coq=coq;G.step='capout';lg('The capital’s figures may go onto the features this tile finishes.','big');capoutNext();return true}
// the scoring of the turn, after the capital's questions about the figures that leave the quarters (see capOutStart)
function scoreDone(){const c=G.cur;if(mktDue(c))return;scoreAfter();if(capDue(c))return;
  // a finished two-tile town may be covered by a keep first (one question per entry, see doKeep)
  if(c.keepQ&&c.keepQ.length){G.step='keep';return}
  afterKeeps()}
// ---------- the fever (switch pl, part 1) ----------
// G.fv={src:{key:n},off:[],flea:{key:1},left}: a fever tile laid gets the next outbreak number n (its outbreak is active); no figure goes on it in its turn.
// From the next turn on, once a turn before the scoring: a flea goes on a tile beside an active region (outbreak tiles and flea tiles joined to them side by side).
// A flea sends the figures of every seat on its tile home (as the wyrm does, see doWyrm); keeps and granaries stay. Left 0: no flea (part 2 moves them).
// the bag: no fever tile among the first 17 draws (the river tiles are drawn first, so the bag top holds 17 minus them); the fever tiles are mixed into the rest
function fevBag(main,nRiver){const fv=main.filter(t=>TT[t].fev),rest=shuffle(main.filter(t=>!TT[t].fev)),top=Math.max(0,17-nRiver);return rest.slice(0,top).concat(shuffle(fv.concat(rest.slice(top))))}
function fevNew(){const c=G.cur;return !!(G.fv&&c&&c.k&&G.fv.src[c.k]!=null)}   // the fever tile laid this turn: no figure step, no flea, no shadow
function fevLaid(k){const n=Object.keys(G.fv.src).length+1;G.fv.src[k]=n;lg(`A fever outbreak starts on “${TT[G.tiles[k].t].n}”.`,'bad');fevSettle()}
// the fever regions: from each active outbreak (a src key not in off), the fever and flea tiles joined to it side by side (an over outbreak tile still joins).
// Returns [{tiles,outs}]: outs = the active outbreaks of the region. Computed on each call, never stored; connection does not depend on off.
function feverMap(){const F=G.fv,comps=[],seen=new Set();
  for(const a of Object.keys(F.src)){if(F.off.includes(a)||seen.has(a))continue;
    const tiles=[a],inR=new Set([a]);
    for(let i=0;i<tiles.length;i++){const [x,y]=unkey(tiles[i]);for(let s=0;s<4;s++){const n=key(x+DX[s],y+DY[s]),T=G.tiles[n];if(!T||inR.has(n)||!(TT[T.t].fev||F.flea[n]))continue;inR.add(n);tiles.push(n)}}
    const outs=tiles.filter(k=>F.src[k]!=null&&!F.off.includes(k));outs.forEach(k=>seen.add(k));comps.push({tiles,outs})}
  return comps}
// two or more active outbreaks in one region: all but the highest number are over at once (into off)
function fevSettle(){for(const c of feverMap()){if(c.outs.length<2)continue;const by=c.outs.slice().sort((a,b)=>G.fv.src[b]-G.fv.src[a]);
  for(const k of by.slice(1)){G.fv.off.push(k);lg(`The fever outbreak on “${TT[G.tiles[k].t].n}” is over.`,'good');fx('over',{k})}}}
// no flea left in the supply: with two or more active outbreaks the lowest number is over (only when no flea is passive)
function fevLowest(){const outs=feverMap().flatMap(c=>c.outs);if(outs.length<2)return;const k=outs.sort((a,b)=>G.fv.src[a]-G.fv.src[b])[0];
  G.fv.off.push(k);lg(`The fever outbreak on “${TT[G.tiles[k].t].n}” is over.`,'good');fx('over',{k})}
// a flea is passive when its tile is in no active region
function passiveFleas(){const inR=new Set(feverMap().flatMap(c=>c.tiles));return Object.keys(G.fv.flea).filter(k=>!inR.has(k))}
// the flea tiles: each tile beside an active region (fever and flea tiles of the region), with no flea and no fever tile
function fevCands(){const o=[],seen=new Set();
  for(const c of feverMap())for(const k of c.tiles){const [x,y]=unkey(k);for(let s=0;s<4;s++){const n=key(x+DX[s],y+DY[s]),T=G.tiles[n];if(!T||seen.has(n))continue;seen.add(n);
    if(!G.fv.flea[n]&&!TT[T.t].fev)o.push({act:'flea',k:n})}}
  return o}
// the moves of the flea step: a new flea from the supply; with none left, a passive flea moves to any tile beside an active region;
// with all 18 fleas active in the last region, a flea whose removal keeps the others active moves the same way
function fleaMoves(){if(G.fv.left>0)return fevCands();
  const C=feverMap(),pas=passiveFleas();
  if(pas.length)return pas.flatMap(from=>fevCands().map(m=>({act:'flea',k:m.k,from})));
  if(C.length!==1||C[0].outs.length!==1)return [];
  const o=[];for(const f of C[0].tiles){if(!G.fv.flea[f])continue;const saved=G.fv.flea[f];delete G.fv.flea[f];
    const keep=passiveFleas().length===0;   // the removal leaves every flea active
    const cand=keep?fevCands().filter(m=>m.k!==f):[];G.fv.flea[f]=saved;cand.forEach(m=>o.push({act:'flea',k:m.k,from:f}))}
  return o}
// once a turn, asked at the start of the flea step: the supply is empty, so the lowest active outbreak is over (the first time);
// afterwards the next one ends only when no passive flea is left
function fleaDue(){const c=G.cur;if(!G.fv||c.fleaDone||!c.k)return false;c.fleaDone=1;   // asked once a turn
  fevSettle();
  if(G.fv.left===0&&feverMap().flatMap(q=>q.outs).length>=2&&(!G.fv.dry||!passiveFleas().length)){G.fv.dry=1;fevLowest()}
  if(fevNew()||!fleaMoves().length)return false;
  G.step='flea';lg(`${P(c.p).nm} must put a fever flea on a tile beside an outbreak.`,'bad');return true}
// a flea lands from the supply (from undefined) or moves from a passive flea tile m.from; the figures on the tile go home; then the regions settle again
function doFlea(m){const k=m.k,F=G.fv;
  if(m.from!=null){delete F.flea[m.from];lg(`A fever flea moves from “${TT[G.tiles[m.from].t].n}”.`,'bad')}else F.left--;
  F.flea[k]=1;F.just=k;
  const fs=G.figs.filter(f=>G.sk[f.s]===k&&f.k!=='brn'),t=G.tow&&G.tow[k]&&G.tow[k].f,hit=G.spr&&G.spr.id&&fs.some(f=>f.s+f.k+f.p===G.spr.id);
  lg(`A fever flea lands on “${TT[G.tiles[k].t].n}”.`,'bad');fx('flea',{k,home:fs.length});
  if(fs.length){lg(`The flea sends home the figures of ${[...new Set(fs.map(f=>P(f.p).nm))].join(', ')}.`,'bad');sendHome(fs);if(hit)G.spr.id=null}
  if(t){G.tow[k].f=null;P(t.p).sup[t.k]++;lg(`The flea sends the ${FIGN[t.k]} home from the tower top.`,'bad')}
  if(acrOn(k).length){if(G.spr&&G.spr.k===k&&(''+G.spr.id).startsWith('acro:'))G.spr.id=null;for(const s of acrOn(k))P(s).sup.f++;G.acr[k]=[];lg('The flea sends the acrobats home.','bad')}
  fevSettle();finishTurn()}
// flight (switch pl, part 2): in step 'place', once a turn, one own follower may flee. Offered only for a follower on a tile with a side in common with a
// flea tile or an active outbreak (shortcut: the book lets every follower flee; this only narrows the list). The way runs tile to tile inside the feature,
// never into a tile with a flea or an active outbreak; a junction is not crossed (a tile's segments are never joined inside the tile).
function fleeMoves(){const c=G.cur,bl=new Set(Object.keys(G.fv.flea));for(const C of feverMap())for(const k of C.outs)bl.add(k);
  const near=k=>{const [x,y]=unkey(k);return [0,1,2,3].some(s=>bl.has(key(x+DX[s],y+DY[s])))};
  const o=[];for(const f of G.figs){if(f.p!==c.p||!isFol(f.k))continue;const k=G.sk[f.s],T=G.tiles[k];if(!T||!near(k))continue;
    const ty=TSEG[T.t][G.sl[f.s]].ty;if(!['C','R','F'].includes(ty)||G.fd[find(f.s)].done)continue;
    for(const g of fleeReach(f.s,bl))if(G.sk[g]!==k)o.push({act:'flee',s:f.s,k:f.k,to:g})}
  return o}
// the segments reached from segment g0 across its sides, inside its feature (same root), not entering a tile in bl
function fleeReach(g0,bl){const r=find(g0),seen=new Set([g0]),q=[g0],out=[];
  for(let i=0;i<q.length;i++)for(const h of fleeNext(q[i]))if(!seen.has(h)&&find(h)===r&&!bl.has(G.sk[h])){seen.add(h);q.push(h);out.push(h)}
  return out}
// the segments that touch segment g across its sides (roads and towns by side, fields by half edge); the same type only
function fleeNext(g){const k=G.sk[g],T=G.tiles[k],[x,y]=unkey(k),s=TSEG[T.t][G.sl[g]],o=(TT[T.t].jn||[]).flatMap(([a,b])=>T.s0+a===g?[T.s0+b]:T.s0+b===g?[T.s0+a]:[]);
  if(s.ty==='F'){for(const hl of s.h){const hw=(hl+2*T.r)%8,d=hw>>1,N=G.tiles[key(x+DX[d],y+DY[d])];if(!N)continue;const li=HALFSEG[N.t][((hw%2===0?2*OPP(d)+1:2*OPP(d))-2*N.r+8)%8];if(li>=0)o.push(N.s0+li)}}
  else for(const e of s.e){const d=(e+T.r)%4,N=G.tiles[key(x+DX[d],y+DY[d])];if(!N)continue;for(const h of sideOwn(N.t,N.s0,(OPP(d)-N.r+4)%4))if(TSEG[N.t][h-N.s0].ty===s.ty)o.push(h)}
  return o}
// the flight: the follower goes to the target segment; it scores nothing and the step stays 'place' (once a turn)
function doFlee(m){const c=G.cur,p=P(c.p),f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);const id0=''+f.s+f.k+f.p,spr=G.spr&&G.spr.id===id0;
  f.s=m.to;if(spr){G.spr.id=''+f.s+f.k+f.p;G.spr.k=G.sk[f.s]}
  c.fled=1;lg(`${p.nm}’s ${FIGN[f.k]} flees to the ${FEAT[TSEG[G.tiles[G.sk[f.s]].t][G.sl[f.s]].ty]}.`,'good');fx('flee',{p:c.p,s:m.s,to:m.to})}
function fevInv(v){const F=G.fv,n=Object.keys(F.flea).length;if(n+F.left!==18)v.push('fleas and left are not 18');
  for(const k in F.flea){const T=G.tiles[k];if(!T)v.push('flea off the map');else if(TT[T.t].fev)v.push('flea on a fever tile')}
  const j=F.just;if(j!=null&&(G.figs.some(f=>G.sk[f.s]===j&&f.k!=='brn')||(G.tow&&G.tow[j]&&G.tow[j].f)))v.push('figure on the tile that just got a flea '+j)}
// the shadow helper (switch ex.ph): a second follower for the same turn, once the turn's first figure is down (or none). Returns true when the seat acts once more.
function secondFig(){const c=G.cur;if(!(G.ex.ph&&c.k&&!c.ph&&!c.lady&&!fevNew()&&P(c.p).sup.ph>0)||(c.figPlaced&&c.figPlaced.k==='ph'))return false;
  c.ph=1;if(figMoves(c.p).some(x=>x.act==='fig'||x.act==='gate')){G.step='fig';return true}return false}
// the shadow's places: a free segment of the new tile (the normal rule for a follower), a gate when the first figure did not use it, or skip
function phMoves(pi,T,o){const c=G.cur,p=P(pi),nf=G.rules&&G.rules.nofield;if(p.sup.ph<=0)return;
  if(!TT[T.t].vol)segsOf(T.t).forEach((s,i)=>{if(i<(c.hb||0)||s.ty==='G'||(nf&&s.ty==='F'))return;if(!figsIn(find(T.s0+i)).some(f=>f.k!=='shp'))o.push({act:'fig',k:'ph',l:i})});
  if(!c.gated&&TT[T.t].gate){for(const q of G.order){if(q===c.k||(G.wyr&&q===G.wyr.at)||TT[G.tiles[q].t].cap)continue;const N=G.tiles[q];
    segsOf(N.t).forEach((s,i)=>{const sg=N.s0+i,r=find(sg),F=G.fd[r];if(F.done||s.ty==='G'||(nf&&s.ty==='F'))return;if(figsIn(r).some(f=>f.k!=='shp'))return;o.push({act:'gate',k:'ph',s:sg})})}}}
function afterKeeps(){if(norseAsk())return;const c=G.cur;
  payKeeps();
  // the royal messages (switch ms): after all scoring of the turn (keeps and gold), before the signs and the carts
  if(G.ex.ms){if(G.ex.go)goldShare(c);if(mkAsk()||msgNext())return}
  const sk=signDue(c);if(sk){c.sgn=1;G.sq={kind:sk,add:null,ask:[]};G.step='sign';lg(`The sign on “${TT[G.tiles[c.k].t].n}” calls on the ${SIGNW[sk]}.`,'big');return}
  if(c.carts&&c.carts.length){c.carts.sort((a,b)=>(a.p-c.p+G.np)%G.np-(b.p-c.p+G.np)%G.np);nextCart();return}
  endTurn()}
// keeps pay out: a keep built in an earlier turn scores once, from the best finished feature of this turn that touches its six squares
// (the owner may choose any touching feature; the highest is always the best choice, so that one is taken). The paid keep then
// counts as a finished feature for the keeps beside it (a chain). Called once a turn, before the carts.
function payKeeps(){const c=G.cur;if(!G.keeps||!G.keeps.length)return;let changed=true;
  while(changed){changed=false;
    for(const K of G.keeps){if(K.paid||K.born>=G.turn)continue;
      const cand=(c.fin||[]).filter(e=>e.keys.some(k=>K.area.includes(k)));if(!cand.length)continue;
      const pts=cand.reduce((a,b)=>b.pts>a.pts?b:a).pts,o=P(K.p);
      pay(K.p,pts,'town','keep');
      if(K.k){o.sup[K.k]++;K.k=null}
      K.paid=1;lg(`${o.nm}’s keep earns ${pts} points.`,'good');fx('score',{r:K.r,pts,win:[K.p],by:c.p,fs:[],extra:'keep'});
      (c.fin=c.fin||[]).push({r:K.r,pts,keys:K.ks});if(G.ex.go)(c.gl=c.gl||[]).push({ks:K.area.slice(),win:[K.p]});changed=true}}}
// the keep answer: yes builds it for the asked seat; no drops that seat, and the town is scored once every winner said no
function doKeep(m){const c=G.cur,e=c.keepQ[0],r=e.r;
  if(m.yes){c.keepQ.shift();buildKeep(r,e.win[0])}
  else{e.win.shift();if(!e.win.length){c.keepQ.shift();completeNow(r)}}
  if(c.keepQ.length)return;
  G.step=null;afterKeeps()}
// ---------- field signs (switches cs and c2) ----------
// A tile with a sign (TT[t].sign: 's' shield, 'f' fork, 'c' club) lying on the map at the end of the turn calls on the followers of its kind:
// 's' a town, 'f' a field, 'c' a road (the ty of the feature a follower stands on). G.sq={kind,add,ask}: add null until the mover chooses;
// add 1: each asked seat may add a follower (k 'f') on a feature where it has one of the kind; add 0: each asked seat takes one such follower home.
const SGK={C:'s',F:'f',R:'c'},SIGNW={s:'towns',f:'fields',c:'roads',a:'towns, roads or fields'};
const sgKind=f=>{const F=G.fd[find(f.s)];return F?SGK[F.ty]:undefined};
const sgFigs=(p,kind)=>G.figs.filter(f=>f.p===p&&isFol(f.k)&&sgKind(f)===kind);
// the sign step is due once per turn: the turn's tile has a sign, and some follower of its kind stands on the map
function signDue(c){if(!(G.ex.cs||G.ex.c2)||c.sgn||c.k==null||!G.tiles[c.k])return null;const kind=TT[c.half&&c.hb?TT[c.t].pair[1]:c.t].sign;
  if(kind==='a')return G.figs.some(f=>isFol(f.k)&&sgKind(f))?'a':null;   // the half tile's sign: the mover names the land
  if(!kind||!G.figs.some(f=>isFol(f.k)&&sgKind(f)===kind))return null;return kind}
// a sprite names a figure by s+k+p: it leaves with the figure only when no other figure of that id stays on the map
function sprGone(f){const id=''+f.s+f.k+f.p;if(G.spr&&G.spr.id===id&&!G.figs.some(q=>q!==f&&q.s+q.k+q.p===id))G.spr.id=null}
function signMoves(s){const q=G.sq;if(q.kind==='a')return ['s','c','f'].filter(d=>G.figs.some(f=>isFol(f.k)&&sgKind(f)===d)).flatMap(kind=>[{act:'sign',add:1,kind},{act:'sign',add:0,kind}]);if(q.add==null)return [{act:'sign',add:1},{act:'sign',add:0}];
  const mine=sgFigs(s,q.kind),o=[];
  if(q.add===0){const seen=new Set();for(const f of mine){const id=f.s+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'stake',s:f.s,k:f.k})}}return o}
  if(P(s).sup.f>0)for(const seg of [...new Set(mine.map(f=>f.s))])o.push({act:'sadd',s:seg,k:'f'});
  return o.concat([{act:'spass'}])}
function doSign(m){const q=G.sq,c=G.cur;if(m.kind)q.kind=m.kind;q.add=m.add;q.ask=[];
  for(let i=1;i<=G.np;i++){const p=(c.p+i)%G.np;if(!sgFigs(p,q.kind).length)continue;if(m.add===1&&!(P(p).sup.f>0))continue;q.ask.push(p)}
  lg(m.add===1?`${P(c.p).nm} lets the seats with a follower there add one more.`:`${P(c.p).nm} lets the seats with a follower there take one home.`,'big');
  fx('sign',{p:c.p,add:m.add,kind:q.kind});
  if(!q.ask.length)signDone()}
function doSadd(m){const pi=G.sq.ask[0],p=P(pi),ty=G.fd[find(m.s)].ty;p.sup.f--;G.figs.push({p:pi,k:'f',s:m.s});
  lg(`${p.nm} adds a follower to the ${FEAT[ty]}.`,'good');fx('fig',G.sk[m.s]);signAnswer()}
function doStake(m){const pi=G.sq.ask[0],p=P(pi),f=G.figs.find(q=>q.p===pi&&q.s===m.s&&q.k===m.k);
  sprGone(f);   // the sprite leaves with the figure it names, unless another figure of that id stays
  lg(`${p.nm}’s ${FIGN[f.k]} goes home.`,'bad');fx('home',find(f.s));sendHome([f]);signAnswer()}
function signAnswer(){const q=G.sq;q.ask.shift();if(!q.ask.length)signDone()}
function signDone(){G.sq=null;G.step=null;afterKeeps()}
// a bridge-box keep: a finished town of exactly two tiles, each side of it a single open edge
function isHamlet(r){const F=G.fd[r];if(!F||F.ty!=='C'||F.tiles.length!==2||F.tiles.some(k=>TT[G.tiles[k].t].half||TT[G.tiles[k].t].pair))return false;
  for(let g=0;g<G.par.length;g++){if(find(g)!==r)continue;const t=G.tiles[G.sk[g]].t;const s=TSEG[t][G.sl[g]];if(s&&s.e.length!==1)return false;if(SIDESEG2[t].some(x=>x>=0))return false}
  return true}
// the keep covers the hamlet: its owner pays one keep, the follower he picks stays in the keep, the rest of the town goes home
function buildKeep(r,p){const c=G.cur,F=G.fd[r],o=P(p);o.kee--;
  const fs=figsIn(r),mine=fs.filter(f=>f.p===p&&isFol(f.k));
  const rank=f=>f.k==='big'||f.k==='shw'||f.k==='ph'?0:f.k==='f'?1:2;
  const pick=mine.slice().sort((a,b)=>rank(a)-rank(b))[0];
  if(G.spr&&G.spr.id===''+pick.s+pick.k+pick.p)G.spr.id=null;
  G.figs.splice(G.figs.indexOf(pick),1);
  const rest=fs.filter(f=>f!==pick);
  for(const f of rest)if(G.spr&&G.spr.id===''+f.s+f.k+f.p)G.spr.id=null;
  sendHome(rest);
  magLeave(r);   // a covered town is not scored: the mage and the witch on it leave the map
  takeGoods(F,c.p);
  // the six squares: the two tiles and, for each, the two squares at right angles to the line between them
  const ks=F.tiles.slice();const [ax,ay]=unkey(ks[0]),[bx,by]=unkey(ks[1]);
  const perp=ay===by?[[0,-1],[0,1]]:[[-1,0],[1,0]];const area=ks.slice();
  for(const k of ks){const [x,y]=unkey(k);for(const [dx,dy] of perp)area.push(key(x+dx,y+dy))}
  const K={r,p,k:pick.k,ks,area,born:G.turn,paid:0};G.keeps.push(K);F.keep=1;
  lg(`${o.nm} turns the small town into a keep.`,'good');fx('keep',{p,ks})}
// merchants: whoever closes a town takes its goods
function takeGoods(F,who){if(F.ty==='C'&&G.ex.tb){const got=GOODS.filter(g=>F.gd[g]);if(got.length){const p=P(who);for(const g of GOODS)p.goods[g]+=F.gd[g];lg(`${p.nm} finished it and takes ${got.map(g=>F.gd[g]+' '+g).join(', ')}.`,'good');fx('goods',who)}}}
function endTurn(){const c=G.cur;if(G.bets&&betTurn())return;if(G.ex.sl&&c.k&&TT[G.tiles[c.k].t].fair&&!c.fairD){c.fairD=1;fairStart(c.k,c.p);return}G.step=null;if(G.toll)tollTurn(c);if(G.tea)teaAfter(c);
  if(G.ex.go)goldShare(c);
  // the circus: the tent's value is shown and scored, then the tent moves to the circus tile just laid (after the features, keeps and carts)
  if(c.circ!=null){const k=c.circ;c.circ=null;scoreCircus();moveTent(k)}
  if(G.abq){abAdvance();return}
  // the message 'tile' (switch ms): the seat lays one more tile right after this turn's scoring; a mason's extra turn still follows after it
  if(G.ex.ms){
    // c.owed: extra turns of this seat still waiting after the turn now starting (a mason's turn earned earlier); the message's tile turn (c.msgT) is one of them
    const msgNow=c.msgTile===1&&tilesLeft()>0,pend=(c.bonusEarned?1:0)+(c.owed||0);
    if(c.msgTile===1)c.msgTile=2;   // marked: the message's tile is laid once
    if((msgNow||pend>0)&&tilesLeft()>0){const owed=msgNow?pend:pend-1;G.stats.bonus++;startTurn(c.p,true);
      if(G.cur!==c){G.cur.owed=owed;G.cur.msgT=msgNow?1:0}return}
    turnsOver();return}
  if(c.bonusEarned&&tilesLeft()>0){G.stats.bonus++;startTurn(c.p,true);return}
  turnsOver()}
// ---------- the schoolhouse (switch sc) ----------
// G.tea={at,done}: at is 'school' or the seat holding the teacher; done=1 once all six school road segments are finished (the teacher then stays in the school).
// The school tiles (flag school) hold six road segments, each ending at the school. After a turn's scoring, if a road holding one of them was finished this turn,
// the active seat takes the teacher (only when he is in the school). The holder is paid at the next feature that pays somebody (completeNow), then the teacher goes back.
function schoolRoads(){const o=[];for(const k of G.order){const T=G.tiles[k];if(!TT[T.t].school)continue;TSEG[T.t].forEach((s,i)=>{if(s.ty==='R')o.push(find(T.s0+i))})}return o}
function teaAfter(c){const T=G.tea;if(T.done)return;const sr=schoolRoads();
  if(!sr.some(r=>G.fd[r].done&&c.scored.some(s=>s.r===r)))return;   // no school road finished this turn
  if(sr.every(r=>G.fd[r].done)){T.done=1;lg('All six roads of the schoolhouse are finished. The teacher stays in the school.','big');return}
  if(T.at==='school'){T.at=c.p;lg(`${P(c.p).nm} takes the teacher from the schoolhouse.`,'good')}}
// only the first feature of a turn that pays somebody reaches the holder (c.teaPaid)
function teaPay(pts,r,c){if(c.teaPaid)return;c.teaPaid=1;const h=G.tea.at;if(h==='school')return;G.tea.at='school';if(!pts)return;
  const o=P(h);pay(h,pts,'extra','teach');lg(`${o.nm}’s teacher scores ${pts} point${pts>1?'s':''}. The teacher goes back to the schoolhouse.`,'good');fx('score',{r,pts,win:[h],by:c.p,fs:[],extra:'teach'})}
// ---------- the circus (switch ex.ci) ----------
// the tent stands on the newest circus tile with one hidden token (G.cir.val); when a later circus tile is laid, the token is shown
// and every follower near the tent scores it. The tile and the eight round it: a keep counts once when one of its two tiles is there.
function ciNine(k){const [x,y]=unkey(k),o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)o.push(key(x+dx,y+dy));return o}
function moveTent(k){const C=G.cir;if(!C.bag.length){C.at=null;C.val=null;return}C.at=k;C.val=C.bag.shift();fx('tent',{k})}
function scoreCircus(){const C=G.cir;if(!C||C.at==null)return;const near=new Set(ciNine(C.at)),v=C.val,pts={};
  C.out.push(v);lg(`The circus tent is shown: its value is ${v}.`,'big');
  for(const f of G.figs){if(!isFol(f.k)||!near.has(G.sk[f.s]))continue;pts[f.p]=(pts[f.p]||0)+v}
  for(const k of near)for(const s of acrOn(k))pts[s]=(pts[s]||0)+v;   // each acrobat is a follower on its tile
  for(const K of G.keeps||[]){if(!K.k||!K.ks.some(k=>near.has(k)))continue;pts[K.p]=(pts[K.p]||0)+v}
  for(const p of Object.keys(pts).map(Number)){const o=P(p),n=pts[p];pay(p,n,'extra','circus');lg(`${o.nm}’s followers in the circus earn ${n}.`,'good')}
  fx('circus',{k:C.at,val:v,pts})}
// the showmaster: 2 points for each circus or acrobat tile on his tile and the eight round it, even without the majority
function showPts(k){const n=ciNine(k).filter(q=>G.tiles[q]&&(TT[G.tiles[q].t].cir||TT[G.tiles[q].t].acr)).length;return 2*n}
// a feature is scored with the showmasters on it (the figures listed in fs, before they go home)
function showAward(fs,r,by){for(const f of fs){if(f.k!=='shw')continue;const pts=showPts(G.sk[f.s]);if(!pts)continue;const o=P(f.p);pay(f.p,pts,'extra','show');
  lg(`${o.nm}’s showmaster was on the scored feature. ${o.nm} scores ${pts}.`,'good');fx('score',{r,pts,win:[f.p],by,fs:[],extra:'show'})}}

// ---------- the bazaar auction (switch ex.sp) ----------
// the tiles of a running auction, in hand or owned, not yet laid; plus the tiles waiting in the lay-out queue
function bazHeld(){const b=G&&G.baz,o=[];if(b){o.push(...b.tiles);for(const p in b.own)o.push(b.own[p]);if(b.pick)o.push(b.pick.t)}if(G&&G.bazQ)for(const q of G.bazQ)o.push(q.t);return o}
// after the mover's turn (and any mason extra turn): lay the queued bazaar tiles, or start a waiting auction, or the next seat
function turnsOver(){
  if(isleAsk())return;
  if(G.bazQ&&G.bazQ.length){bazTurn();return}
  if(G.bazDue){const by=G.bazDue.p;G.bazDue=null;if(G.stack.length>=G.np){startBazaar(by);return}lg('Too few tiles are left for a bazaar. None is auctioned.')}
  if(G.bazAfter!=null){G.cur.p=G.bazAfter;G.bazAfter=null}
  nextPlayer(false)}
function startBazaar(by){const np=G.np;G.baz={by,tiles:G.stack.splice(0,np),own:{},who:null,pick:null,bid:0,top:null,ask:[],after:by};
  G.step='baz';fx('bazaar',{by});lg(`${P(by).nm} draws a bazaar: ${np} tiles go up for auction.`,'big');nextPicker()}
// the picker is the first seat after the placer (the placer comes last) that has no tile yet; the last seat gets the last tile free
function nextPicker(){const b=G.baz,np=G.np;const left=[];for(let i=1;i<=np;i++){const p=(b.by+i)%np;if(b.own[p]==null)left.push(p)}
  if(left.length===1){const p=left[0];b.own[p]=b.tiles.shift();fx('sold',{t:b.own[p],p,b:0,to:null});lg(`${P(p).nm} gets the last tile free.`);finishBazaar();return}
  b.who=left[0];b.pick=null;b.bid=0;b.top=null;b.ask=[]}
// the tiles are laid in turn order from the seat after the placer; the placer lays last
function finishBazaar(){const b=G.baz,np=G.np;G.bazQ=[];for(let i=1;i<=np;i++){const p=(b.by+i)%np;G.bazQ.push({p,t:b.own[p]})}G.bazAfter=b.by;G.baz=null;bazTurn()}
// one queued tile: its owner places it; a tile with no place goes aside and the turn is over
function bazTurn(){const q=G.bazQ.shift(),p=P(q.p),t=q.t;spritePoint(q.p);G.turn++;
  if(!legalPlacements(t).length&&!bridgePlacements(t,q.p,false).length){G.disc.push(t);G.stats.discards++;lg(`“${TT[t].n}” fits nowhere. It is set aside.`,'bad');fx('discard');G.step=null;turnsOver();return}
  if(G.ex.hi&&TT[t].hill)hillTake();G.cur={p:q.p,t,bonus:false,k:null,bonusEarned:false,auct:1,figPlaced:null,scored:[]};G.step='place';
  lg(`${p.nm} lays the bazaar tile “${TT[t].n}”.`,'turn');fx('turn',q.p)}
// points move between seats (score and sc.extra; may go below 0). from/to may be null: nobody pays or gets it
function bazPay(from,to,amt){if(from!=null){P(from).score-=amt;P(from).sc.extra-=amt;if(G.ex.ms)mkMove(from,-amt)}if(to!=null){P(to).score+=amt;P(to).sc.extra+=amt;if(G.ex.ms)mkMove(to,amt)}}
// the picked tile goes to its owner, the payment moves, then the next picker
function bazEnd(owner,from,to,amt){const b=G.baz,t=b.pick.t;b.own[owner]=t;b.pick=null;bazPay(from,to,amt);
  fx('sold',{t,p:owner,b:amt,to});lg(to==null?`${P(owner).nm} takes “${TT[t].n}” for ${amt}, paid to nobody.`:`${P(owner).nm} gets “${TT[t].n}”; ${amt} points ${from===owner?'to '+P(to).nm:'from '+P(from).nm}.`,'good');nextPicker()}
function doBaz(m){const b=G.baz,pk=b.who,pp=P(pk);
  if(m.act==='pick'&&G.rules&&G.rules.nobid){const t=b.tiles.splice(m.i,1)[0];b.own[pk]=t;lg(`${pp.nm} takes "${TT[t].n}".`);fx('sold',{t,p:pk,b:0,to:null});nextPicker();return}   // bazaar without bidding: the tile is his at once, nothing paid
  if(m.act==='pick'){const t=b.tiles.splice(m.i,1)[0];b.pick={t,b:m.b};b.bid=m.b;b.top=null;b.ask=[];
    for(let i=1;i<G.np;i++){const q=(pk+i)%G.np;if(b.own[q]==null)b.ask.push(q)}
    lg(`${pp.nm} puts “${TT[t].n}” up at ${m.b}.`);
    if(!b.ask.length)bazEnd(pk,pk,null,m.b);
    return}
  if(m.act==='bid'||m.act==='nobid'){const q=b.ask.shift();
    if(m.act==='bid'){b.bid=m.b;b.top=q;lg(`${P(q).nm} bids ${m.b}.`)}else lg(`${P(q).nm} passes.`);
    if(!b.ask.length&&b.top==null)bazEnd(pk,pk,null,b.bid);   // nobody outbid: the picker pays his bid to nobody
    return}
  if(m.act==='take')bazEnd(pk,pk,b.top,b.bid);   // the picker buys: pays the top bidder
  if(m.act==='sell')bazEnd(b.top,b.top,pk,b.bid);   // the picker sells: the top bidder owns it and pays him
}
function bazMoves(){const b=G.baz;
  if(b.pick==null){const o=[];b.tiles.forEach((t,i)=>{if(G.rules&&G.rules.nobid){o.push({act:'pick',i,b:0});return}for(let x=0;x<=6;x++)o.push({act:'pick',i,b:x})});return o}
  if(b.ask.length){const o=[];for(let x=b.bid+1;x<=b.bid+5;x++)o.push({act:'bid',b:x});return o.concat([{act:'nobid'}])}
  return [{act:'take'},{act:'sell'}]}
// the carts of this turn, in turn order from the mover: each drives to a free feature it can reach, or goes home
function nextCart(){const c=G.cur;
  while(c.carts&&c.carts.length){const q=c.carts[0];
    q.to=links(q.r).filter(s=>{const r=find(s);return !(G.wyr&&G.sk[s]===G.wyr.at)&&!G.fd[r].done&&!figsIn(r).some(f=>isFol(f.k))});
    if(q.to.length){G.step='cart';return}
    c.carts.shift();P(q.p).sup.car++;lg(`${P(q.p).nm}’s cart finds no free road and goes home.`);fx('cart',{p:q.p,k:G.sk[q.r]})}
  endTurn()}
// the features a cart can reach from feature `root`, as global segments (one per feature and tile); only unfinished, never fields
function links(root){const F=G.fd[root];if(!F||F.ty==='F')return [];const out=[],seen=new Set([root]);
  const cand=[];// [tile key, local segment] of this feature
  if(F.ty==='C'||F.ty==='R'){for(const k of F.tiles){const T=G.tiles[k];segsOf(T.t).forEach((s,i)=>{if((s.ty==='C'||s.ty==='R')&&find(T.s0+i)===root)cand.push([k,i])})}}
  else if(F.ty==='M'||F.ty==='G'){const k=key(F.x,F.y);const T=G.tiles[k];if(T)segsOf(T.t).forEach((s,i)=>{if(s.ty===F.ty&&find(T.s0+i)===root)cand.push([k,i])})}
  const add=(T,j)=>{const g=T.s0+j,r=find(g);if(seen.has(r))return;seen.add(r);const G2=G.fd[r];if(G2&&!G2.done&&G2.ty!=='F')out.push(g)};
  for(const [k,i] of cand){const T=G.tiles[k],S=segsOf(T.t),A=S[i],G1=buildGeo(T.t);
    // the abbey beside this road or town links it with the road or town on each of the abbey's other sides
    for(const s of (A.ty==='C'||A.ty==='R')?segWorld(T.t,T.r,i)||[]:[]){const [x,y]=unkey(k),ax=x+DX[s],ay=y+DY[s],AB=G.tiles[key(ax,ay)];if(!AB||AB.t!==ABX)continue;
      for(let s2=0;s2<4;s2++){if(s2===OPP(s))continue;const N=G.tiles[key(ax+DX[s2],ay+DY[s2])];if(!N)continue;const j=SIDESEG[N.t][(OPP(s2)-N.r+4)%4];if(j>=0&&(segsOf(N.t)[j].ty==='C'||segsOf(N.t)[j].ty==='R'))add(N,j)}}
    const plain=s=>s.ty==='M'&&!TT[T.t].min, road=s=>s.ty==='R'&&s.e.length===1;
    const noHub=G1.hubs.length===0, hasPlain=S.some(plain);
    S.forEach((B,j)=>{if(j===i)return;
      let ok=false;
      if(road(A)&&road(B)&&G1.hubs.length>0&&!(TT[T.t].baz||TT[T.t].cir||TT[T.t].base==='m'))ok=true;
      if((road(A)&&plain(B))||(road(B)&&plain(A)))ok=true;
      if(!ok&&((road(A)&&B.ty==='C')||(road(B)&&A.ty==='C'))&&noHub&&!hasPlain){// the road's last point and the nearest town outline
        const R=(road(A)?A:B)===A?i:j;const rd=G1.roads.find(q=>q.seg===R);
        if(!rd||!rd.pts.length){if(S.filter(q=>q.ty==='C').length===1){add(T,j)}return}   // a tile whose road is drawn as part of another piece (fog, half pairs): one town on it is the one it meets
        const p=rd.pts[rd.pts.length-1],other=road(A)?j:i;let best=-1,bd=1e9;
        for(const t2 of G1.towns)for(const q of t2.poly){const dd=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dd<bd){bd=dd;best=t2.seg}}
        if(best===other)ok=true}
      // the town and the priory inside it (a min tile)
      if(!ok&&TT[T.t].min&&((A.ty==='C'&&B.ty==='M')||(A.ty==='M'&&B.ty==='C'))){const town=A.ty==='C'?i:j;const TW=G1.towns.find(q=>q.seg===town);if(TW&&G1.mon&&inPoly(G1.mon.x,G1.mon.y,TW.poly))ok=true}
      if(ok)add(T,j)})}
  // the abbey's own priory: its four neighbours (handled from the neighbour side too)
  return out}
function doCart(m){const c=G.cur,q=c.carts.shift(),p=P(q.p);
  if(m.s===-1){p.sup.car++;lg(`${p.nm}’s cart goes home.`);fx('cart',{p:q.p,k:G.sk[q.r]})}
  else{G.figs.push({p:q.p,k:'car',s:m.s});lg(`${p.nm} drives a cart onto the ${FEAT[TSEG[G.tiles[G.sk[m.s]].t][G.sl[m.s]].ty]}.`);fx('cart',{p:q.p,k:G.sk[m.s]})}
  nextCart()}
// the wyrm walks up to six tiles, each to a neighbour it has not visited; the seats take turns to steer it
function wyrmDirs(){const w=G.wyr;if(!w||!w.mv)return[];const [x,y]=unkey(w.at);return [0,1,2,3].filter(d=>{const k=key(x+DX[d],y+DY[d]);return G.tiles[k]&&!TT[G.tiles[k].t].cap&&!(G.whl&&WHEEL_INNER.includes(TT[G.tiles[k].t].id))&&!w.mv.seen.includes(k)&&!(G.spr&&G.spr.k===k)})}
function doWyrm(m){const w=G.wyr,mv=w.mv;const [x,y]=unkey(w.at);const k=key(x+DX[m.d],y+DY[m.d]);  w.at=k;mv.seen.push(k);mv.left--;fx('wyrm',k);
  if(G.tow&&G.tow[k]&&G.tow[k].f){const t=G.tow[k].f;G.tow[k].f=null;P(t.p).sup[t.k]++;lg(`The wyrm knocks the ${FIGN[t.k]} off the tower top: it goes home to ${P(t.p).nm}.`,'bad');fx('eaten',{k,fs:[[t.p,t.k]]})}
  const eaten=G.figs.filter(f=>G.sk[f.s]===k&&f.k!=='brn');   // a granary is not a figure the wyrm can eat
  if(eaten.length){lg(`The wyrm eats the figures of ${eaten.map(f=>P(f.p).nm).join(', ')}.`,'bad');fx('eaten',{k,fs:eaten.map(f=>[f.p,f.k])});
    const hit=G.spr&&G.spr.id&&eaten.some(f=>f.s+f.k+f.p===G.spr.id);sendHome(eaten);if(hit)G.spr.id=null}
  // an acrobat stack on the tile is eaten whole, unless the sprite stands there (the wyrm never enters the sprite's tile anyway)
  if(acrOn(k).length&&!(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')&&G.spr.k===k)){const L=acrOn(k).slice();lg(`The wyrm eats the acrobats of ${L.map(s=>P(s).nm).join(', ')}.`,'bad');fx('eaten',{k,fs:L.map(s=>[s,'f'])});for(const s of L)P(s).sup.f++;G.acr[k]=[]}
  mv.p=(mv.p+1)%G.np;
  if(mv.left===0||!wyrmDirs().length){w.mv=null;finishTurn()}}
// ---------- the acrobats (switch ex.ci): G.acr maps a tile key to the seats of its acrobats, bottom first; up to three ----------
// a sprite on an acrobat names its stack and seat: G.spr.k is the tile key, G.spr.id = 'acro:'+k+':'+seat
function acrOn(k){return (G.acr&&G.acr[k])||[]}
function acroId(k,s){return 'acro:'+k+':'+s}
// an acrobat may stand on this tile: an acrobat tile with no bridge, no wyrm
function acrOpen(k){const N=G.tiles[k];return !!(N&&TT[N.t].acr&&!TT[N.t].br&&acrOn(k).length<3&&!(G.wyr&&G.wyr.at===k))}
// the figure moves of the acrobats: a normal follower joins a stack round the new tile; a full stack is scored (pyr) from anywhere
function acroFigMoves(pi,o){const p=P(pi),c=G.cur;
  for(const k in G.acr)if(G.acr[k].length>=3)o.push({act:'pyr',k});
  if(p.sup.f>0)for(const k of ciNine(c.k))if(acrOpen(k))o.push({act:'acro',k});
  if(G.wyr&&p.sup.f>0&&TT[G.tiles[c.k].t].gate)for(const k of G.order)if(acrOpen(k))o.push({act:'gate',k:'f',ac:k});
  if(G.wyr)for(const k in G.acr)if(G.acr[k].includes(pi)&&!(G.spr&&G.spr.id===acroId(k,pi)))o.push({act:'spr',ac:k,p:pi})}
function doAcro(m){const c=G.cur,p=P(c.p);p.sup.f--;(G.acr[m.k]=G.acr[m.k]||[]).push(c.p);c.figPlaced={k:'acro',ac:m.k};
  lg(`${p.nm} puts an acrobat on the acrobat tile.`,'good');fx('acro',{k:m.k,p:c.p});finishTurn()}
// a full stack is scored instead of a figure: each acrobat brings its owner 5 and goes home; the stack is emptied
function doPyr(m){const c=G.cur,L=G.acr[m.k].slice(),by={};
  for(const s of L){by[s]=(by[s]||0)+5;P(s).sup.f++}
  const win=Object.keys(by).map(Number),pts=Math.max(...Object.values(by));
  for(const s of win)pay(s,by[s],'extra','pyr');
  lg(`A stack of three acrobats is scored: ${win.map(s=>P(s).nm+' '+by[s]).join(', ')} points.`,'good');
  fx('score',{r:-1,pts,win,by1:win.length>1?by:undefined,by:c.p,fs:[],extra:'pyr',k:m.k});
  G.acr[m.k]=[];
  // the sprite on this stack: its owner scores 3, as for any scored feature
  if(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')&&G.spr.k===m.k){const sd=+G.spr.id.split(':')[2];const o=P(sd);pay(sd,3,'extra','sprite');lg(`${o.nm}’s sprite was on the scored stack. ${o.nm} scores 3.`,'good');fx('score',{r:-1,pts:3,win:[sd],by:c.p,fs:[],extra:'sprite'});G.spr.id=null}
  finishTurn()}
// the tower takes an acrobat within its reach: the stack closes up; a sprite on that seat ends when the seat is gone
function doCapAcro(m){const c=G.cur,L=G.acr[m.k],i=L.indexOf(m.p);L.splice(i,1);
  if(G.spr&&G.spr.id===acroId(m.k,m.p)&&!L.includes(m.p))G.spr.id=null;
  lg(m.p===c.p?`${P(c.p).nm} calls own acrobat back from the stack.`:`${P(c.p).nm} takes an acrobat of ${P(m.p).nm} prisoner.`,'good');
  retire(m.p,'f',c.p);fx('cap',{k:m.k,fs:[[m.p,'f']]});exchange(c.p);finishTurn()}
// the tower box: a tower base takes a floor, or a follower of mine goes up on top of a tower with floors
function towFigMoves(pi,o){const p=P(pi);
  for(const q in G.tow){const W=G.tow[q];if(W.f||TT[G.tiles[q].t].cap)continue;
    if(p.fl>0)o.push({act:'tower',q});
    if(W.h>0&&p.sup.f>0)o.push({act:'top',q,k:'f'});
    if(W.h>0&&p.sup.big>0)o.push({act:'top',q,k:'big'});if(W.h>0&&p.sup.shw>0)o.push({act:'top',q,k:'shw'});if(W.h>0&&p.sup.ph>0)o.push({act:'top',q,k:'ph'})}}
function doTower(m){const c=G.cur,p=P(c.p),W=G.tow[m.q];W.h++;p.fl--;
  lg(`${p.nm} builds a floor on the tower: ${W.h} high.`,'good');fx('tower',{k:m.q,h:W.h});
  if(!capMoves(m.q).length){finishTurn();return}
  G.step='cap';c.cap=m.q}
// what the new floors reach: figures on the tower's tile and on placed tiles up to h steps out in the four lines, and tower tops there
function capMoves(q){const [x,y]=unkey(q),W=G.tow[q],tiles=[q],o=[];
  for(let d=0;d<4;d++)for(let j=1;j<=W.h;j++){const k=key(x+DX[d]*j,y+DY[d]*j);if(G.tiles[k]&&!TT[G.tiles[k].t].cap)tiles.push(k)}
  for(const k of tiles){for(const f of G.figs)if(G.sk[f.s]===k&&isFol(f.k))o.push({act:'cap',s:f.s,k:f.k,p:f.p});const T=G.tow[k];if(T&&T.f)o.push({act:'captop',q:k});for(const s of acrOn(k))o.push({act:'capacro',k,p:s})}
  return o}
// a figure leaves the map: a rival's goes to the captor's prisoners, anyone else's goes home; masons and hogs left alone go home too
function retire(owner,k,by){if(by!=null&&owner!==by)P(by).pris.push({p:owner,k});else P(owner).sup[k]++}
function leaveMap(list,by){const roots=new Set(list.map(f=>find(f.s)));
  for(const f of list){sprGone(f);shepHome(f);G.figs.splice(G.figs.indexOf(f),1);retire(f.p,f.k,by)}
  for(const r of roots)for(const g of figsIn(r).slice()){if(g.k!=='bld'&&g.k!=='pig')continue;if(figsIn(r).some(q=>q.p===g.p&&isFol(q.k)))continue;P(g.p).sup[g.k]++;G.figs.splice(G.figs.indexOf(g),1)}}
function doCap(m){const c=G.cur,f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p),k=G.sk[f.s];
  lg(f.p===c.p?`${P(c.p).nm} calls own ${FIGN[f.k]} back from the feature.`:`${P(c.p).nm} takes a ${FIGN[f.k]} of ${P(f.p).nm} prisoner.`,'good');
  leaveMap([f],c.p);fx('cap',{k,fs:[[f.p,f.k]]});exchange(c.p);finishTurn()}
function doCaptop(m){const c=G.cur,W=G.tow[m.q],f=W.f;W.f=null;
  lg(f.p===c.p?`${P(c.p).nm} calls own ${FIGN[f.k]} back from the tower top.`:`${P(c.p).nm} takes a ${FIGN[f.k]} of ${P(f.p).nm} prisoner from the tower top.`,'good');
  retire(f.p,f.k,c.p);fx('cap',{k:m.q,fs:[[f.p,f.k]]});exchange(c.p);finishTurn()}
function doNocap(){lg(`${P(G.cur.p).nm} takes no figure.`);finishTurn()}
// a prisoner each way: when I hold a prisoner of X and X holds one of mine, both go home to their owners (big first, then abbot, then follower)
function pickPris(list,owner){let best=-1,rank=9;list.forEach((q,i)=>{if(q.p!==owner)return;const r=q.k==='big'||q.k==='shw'||q.k==='ph'?0:q.k==='abb'?1:2;if(r<rank){rank=r;best=i}});return best}
function exchange(me){for(const X of G.pl){if(X.i===me)continue;
  for(;;){const mine=P(me).pris,theirs=P(X.i).pris;const a=pickPris(mine,X.i),b=pickPris(theirs,me);if(a<0||b<0)break;
    const [fa]=mine.splice(a,1),[fb]=theirs.splice(b,1);P(X.i).sup[fa.k]++;P(me).sup[fb.k]++;
    lg(`A prisoner exchange: ${P(me).nm} gives back a ${FIGN[fa.k]} to ${P(X.i).nm}, and gets a ${FIGN[fb.k]} back.`,'good')}}}
function doTop(m){const c=G.cur,p=P(c.p);p.sup[m.k]--;G.tow[m.q].f={p:c.p,k:m.k};
  lg(`${p.nm} puts a ${FIGN[m.k]} on top of the tower.`,'good');fx('top',m.q);finishTurn()}
// buying back: once per turn, while placing, with at least 3 points; costs 3 points, pays the holder 3
function buyMoves(){const me=G.cur.p;if(G.cur.bought||P(me).score<3)return[];const o=[];
  for(const H of G.pl){if(H.i===me)continue;for(const k of new Set((H.pris||[]).filter(q=>q.p===me).map(q=>q.k)))o.push({act:'buy',i:H.i,k})}
  return o}
function doBuy(m){const c=G.cur,p=P(c.p),H=P(m.i),j=H.pris.findIndex(q=>q.p===c.p&&q.k===m.k);H.pris.splice(j,1);p.sup[m.k]++;
  p.score-=3;p.sc.extra-=3;H.score+=3;H.sc.extra+=3;c.bought=1;if(G.ex.ms){mkMove(c.p,-3);mkMove(H.i,3)}
  lg(`${p.nm} buys back a ${FIGN[m.k]} from ${H.nm} for 3 points; ${H.nm} gets 3.`,'good');fx('buy',{i:m.i,k:m.k})}
// ---------- the city festival (switch da): tiles with flag hall (a town) and flag lily (a priory) ----------
// festHall: a town finished this turn on a tile with flag hall pays 3 to each seat that scores it (the majority, ties all). Not in the final scoring.
function festHall(c){for(const r of finRoots(c)){const F=G.fd[r];if(F.done||F.ty!=='C'||!F.tiles.some(k=>TT[G.tiles[k].t].hall))continue;
  for(const w of majority(figsIn(r))){pay(w,3,'extra','hall');lg(`${P(w).nm}’s town has a festival hall: 3 points.`,'good')}}}
// festLily: a priory finished this turn on a tile with flag lily pays 3 to the seat or seats with most followers on its 9 tiles, before the monk goes home. Not in the final scoring.
function festLily(c){for(const r of finPriories(c)){const F=G.fd[r];if(F.ty!=='M')continue;const k=key(F.x,F.y);if(!G.tiles[k]||!TT[G.tiles[k].t].lily)continue;
  const near=ciNine(k),cnt={};for(const f of G.figs){if(isFol(f.k)&&near.includes(G.sk[f.s]))cnt[f.p]=(cnt[f.p]||0)+1}
  const top=Math.max(0,...Object.values(cnt));if(!top)continue;
  for(const p of Object.keys(cnt).map(Number)){if(cnt[p]!==top)continue;pay(p,3,'extra','lily');lg(`${P(p).nm}’s followers on the lily priory score 3 points.`,'good')}}}
// ---------- wagers (switch be): six chips a seat; a chip laid face down on a bet tile (flag bet) ----------
// G.bets[tile key] = {l:[{p,c}], open:[global segments of the roads and towns of the tile unfinished when the chips were laid]}. c is an index into CHIPS.
const CHIPS=[{n:[2,6]},{n:[3,6]},{n:[3,5]},{n:[4],x2:1},{n:[4,7],plus:1},{n:[5,8],plus:1}];
function betInit(){for(const p of G.pl)p.chips=[0,1,2,3,4,5];G.bets={}}
// the chips of a seat in hand and in the piles are the six, every time
function betInv(v){for(const p of G.pl){const all=p.chips.slice();for(const k in G.bets)for(const e of G.bets[k].l)if(e.p===p.i)all.push(e.c);all.sort((a,b)=>a-b);
  if(all.join()!=='0,1,2,3,4,5')v.push(`${p.nm} chips ${all.join(',')} are not the six`)}}
// called first in endTurn (once per turn in its flags): settles the piles with a finished open feature (asks betw when two finished at once), then, for a bet tile laid this turn, opens step 'bet'.
// Returns true when a step was opened; endTurn is called again afterwards.
function betTurn(){const c=G.cur;
  for(const k of Object.keys(G.bets)){const B=G.bets[k],fin=[];
    for(const g of B.open){const r=find(g);if(G.fd[r].done&&!fin.some(q=>q.r===r))fin.push({r,s:g})}
    if(!fin.length)continue;
    if(fin.length>1){c.betW={k,segs:fin.map(q=>q.s)};G.step='betw';lg(`${P(c.p).nm} chooses the finished feature that the wagers on “${TT[G.tiles[k].t].n}” go to.`,'big');return true}
    betSettle(k,fin[0].r);return betTurn()}
  if(c.betD)return false;c.betD=1;
  const k=c.k,N=k!=null?G.tiles[k]:null;if(!N||!TT[N.t].bet||tilesLeft()<=0)return false;
  const open=[];TSEG[N.t].forEach((s,i)=>{if(s.ty!=='C'&&s.ty!=='R')return;const g=N.s0+i;if(!G.fd[find(g)].done)open.push(g)});
  if(!open.length)return false;
  const seats=[];for(let i=0;i<G.np;i++){const q=(c.p+i)%G.np;if(P(q).chips.length)seats.push(q)}
  if(!seats.length)return false;
  G.bets[k]={l:[],open};c.betQ=seats;G.step='bet';lg(`${P(c.p).nm} lays a bet tile: each seat with chips may lay one chip face down.`,'big');return true}
function betMoves(s){return P(s).chips.map(c=>({act:'bet',c})).concat([{act:'bet',no:1}])}
// a chip laid face down: hidden (fx 'betlay' names only the seat and the tile); the next seat of the step, or the end of the step
function doBet(m){const c=G.cur,s=c.betQ.shift(),p=P(s),B=G.bets[c.k];
  if(m.no)lg(`${p.nm} lays no chip.`);
  else{p.chips.splice(p.chips.indexOf(m.c),1);B.l.push({p:s,c:m.c});fx('betlay',{p:s,k:c.k});lg(`${p.nm} lays a chip face down on the bet tile.`)}
  if(c.betQ.length)return;
  c.betQ=null;G.step=null;if(!B.l.length)delete G.bets[c.k];endTurn()}
function betwMoves(){return G.cur.betW.segs.map(s=>({act:'betw',s}))}
// the seat of the turn names the finished feature the pile settles on
function doBetw(m){const c=G.cur,k=c.betW.k;c.betW=null;G.step=null;betSettle(k,find(m.s));endTurn()}
// the pile k settles on the finished feature r (null: none, all chips lose): a chip wins by the tiles of the feature; the chips go back to their seats
function betSettle(k,r){const B=G.bets[k],F=r==null?null:G.fd[r],n=F?units(F).length:0,res=[];
  for(const {p,c} of B.l){const ch=CHIPS[c],last=ch.n[ch.n.length-1];let pts=0;
    if(ch.n.includes(n))pts=ch.x2?8:n;else if(ch.plus&&n>last)pts=last;
    res.push({p,c,pts})}
  lg(`The wagers on “${TT[G.tiles[k].t].n}” are settled: the feature has ${n} tile${n===1?'':'s'}.`,'big');
  for(const e of res)if(e.pts>0){pay(e.p,e.pts,'extra','bet');lg(`${P(e.p).nm}’s chip wins ${e.pts} point${e.pts===1?'':'s'}.`,'good')}
  for(const e of res){const o=P(e.p);o.chips.push(e.c);o.chips.sort((a,b)=>a-b)}
  delete G.bets[k];fx('bet',{k,n,l:res})}
// the end of the game (see finish): each pile left settles on its open feature with most tiles
function betEnd(){for(const k of Object.keys(G.bets)){let best=null;for(const g of G.bets[k].open){const r=find(g);if(best===null||G.fd[r].tiles.length>G.fd[best].tiles.length)best=r}betSettle(k,best)}}

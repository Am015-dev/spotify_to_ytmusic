// ---------- computer glaziers ----------
// easy: the normal look-ahead with frequent slips (more when it leads): a first-time player wins about half (F4 sim, N=600)
// normal: greedy with the breakage cost and a look at the best take left for the next player
// hard: two-ply lookahead (me, the next rival's best replies, my follow-up), which also rewards denial
const LVL={easy:{slip:.5,top:4,alpha:.55,k:.015},normal:{alpha:.55},hard:{alpha:.6,K:10,roll:2}};
// a rival's style: how much it cares for piles, columns, colours, its floor, the Sun token, and for taking what the next player needs (alpha), rows, long racks 4 and 5, and keeping racks open for many colours (flex)
const STYLE={greedy:{take:.4,alpha:0,floor:.6},columns:{col:3,row:-1.5,set:.3},careful:{floor:2.4,sun:-2,long:-.6},spoiler:{alpha:2,floor:.7},colours:{set:4,col:.2}};
const sw=(p,k,d)=>{const s=p.style&&STYLE[p.style];return s&&s[k]!=null?s[k]:d};
// what a tile adds to the pattern of the stop and to the player's own order
function pull(p,r,c,col){let v=0;const at=(id,pay,all)=>{let k=-1,n=5;if(PAT[id]){if(!PAT[id].some(q=>q[0]===r&&q[1]===c))return;k=PAT[id].filter(([y,x])=>p.wall[y][x]>=0).length;n=all?PAT[id].length:NEED[id]}else if(OCOL[id]!=null){if(col!==OCOL[id])return;k=wallN(p,x=>x===col);n=NEED.colour}
    else if(id==='trios'&&col>=0&&wallN(p,x=>eff(x)===col)<3)v+=.8;else if(id==='col1')v+=.35*p.wall.filter(row=>row[c]>=0).length;else if(id==='rows2')v+=.3*p.wall[r].filter(x=>x>=0).length;if(k>=0&&k<n)v+=pay*(2*k+1)/(n*n)};
  if(G.rule&&G.rule.pat)at(G.rule.pat,G.rule.patpay,1);if(p.order)at(p.order.id,p.order.pay);return v}
function aRand(n){return Math.floor(Math.random()*n)}
function endNear(S){// will the game end after this round? (someone has a row one tile short with that rack complete or nearly)
  if(rl('rounds',0))return S.round>=rl('rounds',0);if(lateEnd()&&S.round>=LASTR)return true;if(rl('endcol',0))return S.pl.some(p=>[0,1,2,3,4].some(c=>{const e=[0,1,2,3,4].filter(r=>p.wall[r][c]<0);return e.length===1&&p.lines[e[0]].length>=cap(e[0])-1}));
  const nr=rl('endrows',1);return S.pl.some(p=>fullRows(p)>=nr-1&&p.wall.some((row,r)=>row.filter(v=>v>=0).length===4&&p.lines[r].length>=cap(r)-1))}
// value of a tile landing on (r,c): chain points plus a little for the end bonuses it builds toward
function cellValue(S,p,r,c,col){const pts=adjPts2(p.wall,r,c);let rowN=0,colN=0,glN=0;for(let x=0;x<5;x++){if(p.wall[r][x]>=0)rowN++;if(p.wall[x][c]>=0)colN++}
  if(col>=0)for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(p.wall[y][x]===col)glN++;
  const late=Math.min(1,.35+S.round*.13);const B=bonusOf(p),kr=sw(p,'row',1)*B.row/BONUS.row,kc=sw(p,'col',1)*B.col/BONUS.col,ks=sw(p,'set',1)*B.colour/BONUS.colour;
  const v=kr===1&&kc===1&&ks===1?pts+late*(rowN*.35+(rowN===4?1.2:0)+colN*.9+(colN===4?3:0)+(col>=0?glN*1.1+(glN===4?4:0):0)):   // the plain game adds up in this exact order: near-ties decide which takes are studied
    pts+late*((rowN*.35+(rowN===4?1.2:0))*kr+(colN*.9+(colN===4?3:0))*kc+(col>=0?glN*1.1+(glN===4?4:0):0)*ks);return p.order||(G.rule&&G.rule.pat)?v+pull(p,r,c,col):v}
function adjPts2(wall,r,c){const saved=wall[r][c];wall[r][c]=99;const v=adjPts(wall,r,c);wall[r][c]=saved;return v}
function bestCell(S,p,r,col){// best legal space for glaze col (or prisms only) in row r, on the current mosaic
  let best=-1,bv=-1e9;for(let c=0;c<5;c++){if(p.wall[r][c]>=0)continue;
    if(!S.ex.gray){if(col>=0&&c!==WALLCOL(col,r))continue}
    else if(col>=0&&p.wall.some(row=>eff(row[c])===col))continue;
    if(col>=0&&printAt(r,c)>=0&&printAt(r,c)!==col)continue;
    let v=cellValue(S,p,r,c,col);if(S.ex.gray&&col>=0)v+=(c===WALLCOL(col,r)?.6:0)+colFreedom(p,c,col)*.15;if(v>bv){bv=v;best=c}}return {c:best,v:bv}}
function colFreedom(p,c,col){let f=0;for(let k=0;k<5;k++)if(k!==col&&!p.wall.some(row=>eff(row[c])===k))f++;return f}
function lineTerm(S,p,r,L,near){const n=L.length;if(!n)return 0;const lc=lineColour(L);const b=bestCell(S,p,r,lc);
  if(b.c<0)return -2*n;const k=cap(r);if(n===k)return b.v;if(near)return -.2*n;const burn=rl('burn',0);
  const need=k-n;let avail=0;if(lc>=0){for(const a of S.fac)for(const t of a)if(t===lc||t===PRISM)avail++;for(const t of S.ctr)if(t===lc||t===PRISM)avail++}
  if(burn)return avail>=need?b.v*.5*(n/k):-.1*n;const w=avail>=need?.72:.45;return b.v*w*(n/k)+.25*n-.12*need}
// a mix kiln opens with its first take: the value of the other tiles it leaves waiting is added (one take at a time, best first)
function gainOf(S,seat,m,near){let v=gainOf0(S,seat,m,near);if(kindOf(S,m.src)!=='mix'||S.go)return v;const C=cloneS(S);applyTake(C,seat,m);
  while(C.go){const b=legalTakes(C,seat).map(x=>({x,g:gainOf0(C,seat,x,near)})).sort((p,q)=>q.g-p.g)[0];v+=b.g;applyTake(C,seat,b.x)}return v}
function gainOf0(S,seat,m,near){const p=S.pl[seat];const a=m.src<0?S.ctr:S.fac[m.src];let n=0,nj=0;for(const t of a){if(t===m.c&&m.c<NC)n++;else if(t===PRISM&&(m.j||m.c===PRISM))nj++}
  if(kindOf(S,m.src)==='mix'){n=Math.min(n,1);nj=Math.min(nj,1)}
  let fl=p.floor.length;let v=0;const sun=m.src<0&&S.markerIn==='ctr';const sun0=p.floor.includes(SUN);const onSp=sun&&p.sp===-1;if(sun){if(!onSp)fl++;v+=near?0:.9;v+=rl('sunpay',0)+sw(p,'sun',0);if(p.order)v+=p.order.id==='suns'?1.2:p.order.id==='nosun'?-2:0}v+=sw(p,'take',0)*(n+nj);
  let over=n+nj;if(m.line<5){const L=p.lines[m.line];const room=cap(m.line)-L.length;const put=Math.min(room,over);const nl=L.slice();const add=[];for(let i=0;i<n;i++)add.push(m.c);for(let i=0;i<nj;i++)add.push(PRISM);
    nl.push(...add.slice(0,put));over-=put;v+=lineTerm(S,p,m.line,nl,near)-lineTerm(S,p,m.line,L,near)}
  if(kindOf(S,m.src)==='spare')v+=.4;if(((p.sp===-1&&!onSp)||kindOf(S,m.src)==='spare')&&over>0)over--;   // a spare space takes one tile for free
  const f0=p.floor.length;const fd=floorPenalty(fl+over,p,sun||sun0)-floorPenalty(f0,p,sun0);v+=fd*sw(p,'floor',1);if(!f0&&fl+over)v-=rl('clean',0);if(over&&p.order&&p.order.id==='clean')v-=.8*over;if(nj&&m.line<5)v-=.4*nj;if(p.style&&m.line>2&&m.line<5)v+=sw(p,'long',0)*(n+nj);
  const K=(AIWS&&AIWS[seat])||AIW;if(K.flex&&m.line<5){let left=0;for(const a of S.fac)left+=a.length;left+=S.ctr.length;left-=n+nj;
    if(left>0){const L=p.lines[m.line];const nl=L.concat(Array(Math.min(cap(m.line)-L.length,n+nj)).fill(m.c<NC?m.c:PRISM));v+=(p.style?sw(p,'flex',1):1)*K.flex*Math.min(1,left/12)*(flexOf(p,m.line,nl)-flexOf(p,m.line,L))}}
  return v}
var AIW={flex:.6},AIWS=null;
// how many more tiles of each glaze my racks could still take (capped), a measure of room to avoid forced breakage
function flexOf(p,rr,LL){let f=0;for(let k=0;k<NC;k++){let room=0;for(let r=0;r<5;r++){const L=r===rr?LL:p.lines[r];const lc=lineColour(L);if(L.length>=cap(r))continue;if(lc>=0&&lc!==k)continue;if(lc<0&&rowHas(p,r,k))continue;room+=cap(r)-L.length}f+=Math.min(room,4)}return f}
function candidates(S,seat,near){const ms=legalTakes(S,seat);for(const m of ms)m.g=gainOf(S,seat,m,near);ms.sort((a,b)=>b.g-a.g);return ms}
function cloneS(S){const o={ex:S.ex,np:S.np,round:S.round,markerIn:S.markerIn,fac:S.fac.map(a=>a.slice()),ctr:S.ctr.slice(),lid:S.lid.slice(),pl:S.pl.map(p=>({i:p.i,score:p.score,wall:p.wall,lines:p.lines.map(l=>l.slice()),floor:p.floor.slice(),tool:p.tool,tu:p.tu,order:p.order,style:p.style,tr:p.tr,...(p.sp!=null?{sp:p.sp}:{})}))};if(S.fk)o.fk=S.fk;if(S.go)o.go=Object.assign({},S.go);return o}
// a take on a copy: the left-overs of a sharing kiln simply go right
function simTake(S,seat,m){const i=applyTake(S,seat,m);while(S.go&&S.go.t==='share')applyShare(S,shareMoves(S)[1]);while(S.go&&S.go.t==='mix'){const b=legalTakes(S,seat).sort((x,y)=>gainOf(S,seat,y,0)-gainOf(S,seat,x,0))[0];applyTake(S,seat,b)}return i}
// offer phase with a sharing kiln open: send its colour where the rest of the round is worth least to the next seat
function aiShare(seat){const nx=(seat+1)%G.np,near=endNear(G);let best=null,bv=1e9;for(const m of shareMoves(G)){const S=cloneS(G);applyShare(S,m);while(S.go)applyShare(S,shareMoves(S)[1]);const v=bestGain(S,nx,near);if(v<bv){bv=v;best=m}}return best}
function emptyS(S){return !S.ctr.length&&S.fac.every(a=>!a.length)}
function bestGain(S,seat,near){if(emptyS(S))return 0;let b=-1e9;for(const m of legalTakes(S,seat)){const g=gainOf(S,seat,m,near);if(g>b)b=g}return b}
const strip=m=>({act:'take',src:m.src,c:m.c,j:m.j,line:m.line});
// easy rival: a slip chance that grows when it leads (and shrinks when it trails), so a newcomer's games stay close; journey rivals have their own fixed p.slip
function easySlip(seat){const L=LVL.easy;if(!L.k)return L.slip;const me=P(seat).score;let o=-1e9;for(const q of G.pl)if(q.i!==seat)o=Math.max(o,q.score);return Math.max(0,Math.min(.6,L.slip+L.k*(me-o)))}
// a tool used once a game: only when it makes the best take clearly better (less so late in the game)
function aiTool(seat,near,base){const need=G.round<3?3:G.round<5?2:1;let best=null,bv=base+need;for(const m of toolMoves(seat)){const S=cloneS(G);applyTool(S,seat,m);const v=bestGain(S,seat,near)-(m.t==='sponge'?.3*P(seat).lines[m.line].length:0);if(v>=bv){bv=v;best=m}}return best}
function withGlove(m,seat,near){if(!m||!gloveOk(m,seat))return m;const nx=(seat+1)%G.np,S=cloneS(G),T=cloneS(G),g=Object.assign({},m,{gl:1});simTake(S,seat,m);simTake(T,seat,g);
  return bestGain(S,nx,near)-bestGain(T,nx,near)>=(G.round<4?2:1)?g:m}
function aiTake(seat){const p=P(seat);const near=endNear(G);const lv=p.lv||'normal';const ms=candidates(G,seat,near);if(!ms.length)return null;
  if(p.tool&&!p.tu){const t=aiTool(seat,near,ms[0].g);if(t)return t;if(p.tool==='glove')return withGlove(aiTake0(seat,p,near,lv,ms),seat,near)}
  return aiTake0(seat,p,near,lv,ms)}
function aiTake0(seat,p,near,lv,ms){
  const nx=(seat+1)%G.np;
  if(lv==='easy'||p.slip!=null){const L=LVL.easy;if(Math.random()<(p.slip!=null?p.slip:easySlip(seat))){const pool=Math.random()<.35?ms:ms.slice(0,L.top);return strip(pool[aRand(pool.length)])}}   // easy = the normal look-ahead with now and then a slip
  if(lv==='normal'||lv==='easy'){const a=sw(p,'alpha',LVL[lv].alpha);
   let best=null,bv=-1e9;for(const m of ms.slice(0,14)){const S=cloneS(G);simTake(S,seat,m);const v=m.g-a*bestGain(S,nx,near)+(Math.random()*.05);if(v>bv){bv=v;best=m}}return strip(best)}
  const H={K:p.K||LVL.hard.K,roll:p.roll||LVL.hard.roll,alpha:sw(p,'alpha',LVL.hard.alpha)};let best=null,bv=-1e9;const base=endValues(G,near);
  for(const m of ms.slice(0,H.K)){let tot=0;for(let k=0;k<H.roll;k++){const S=cloneS(G);simTake(S,seat,m);rollout(S,nx,near,k);const ev=endValues(S,near);
      let opp=-1e9;for(let q=0;q<G.np;q++)if(q!==seat)opp=Math.max(opp,ev[q]-base[q]);tot+=(ev[seat]-base[seat])-H.alpha*opp}
    const v=tot/H.roll+Math.random()*.03;if(v>bv){bv=v;best=m}}
  return strip(best)}
function aiWall(seat){const q=G.wt.q;const p=P(seat);const L=p.lines[q.r];const lc=lineColour(L);
  const ws=p.slip!=null?p.slip*.6:p.lv==='easy'?.4:0;if(ws&&Math.random()<ws)return {act:'wall',r:q.r,c:q.cells[aRand(q.cells.length)]};
  let best=q.cells[0],bv=-1e9;for(const c of q.cells){let v=cellValue(G,p,q.r,c,lc);if(G.ex.gray&&lc>=0)v+=(c===WALLCOL(lc,q.r)?.6:0)+colFreedom(p,c,lc)*.15;
    // keep later racks placeable: count how many of my other full/nearly-full racks still fit after this
    if(G.ex.gray)for(let r=q.r+1;r<5;r++){const lr=lineColour(p.lines[r]);if(lr<0)continue;const saved=p.wall[q.r][c];p.wall[q.r][c]=lc>=0?lc:15;const ok=wallCells(p,r).length;p.wall[q.r][c]=saved;if(!ok)v-=3*p.lines[r].length}
    if(v>bv){bv=v;best=c}}
  // a double (x2) chip on the chosen cell when it scores enough, or when this is the last tiling and it scores at least 2 or no later full rack is left
  const x=validMoves(seat).some(m=>m.c===best&&m.x2===1);
  if(x){const pts=adjPts2(p.wall,q.r,best),last=G.pl.some(o=>fullRows(o)>0)||p.wall[q.r].filter(v=>v>=0).length===4,later=p.lines.some((L,r)=>r>q.r&&L.length===cap(r));
    if(pts>=Math.max(3,8-G.round)||(last&&(pts>=2||!later)))return {act:'wall',r:q.r,c:best,x2:1}}
  return {act:'wall',r:q.r,c:best}}
function aiMove(seat){if(seat===undefined)seat=sideToAct();if(seat<0)return null;if(G.phase==='wall')return aiWall(seat);if(G.phase==='offer'&&G.go&&G.go.t==='share')return aiShare(seat);return aiTake(seat)}
// hard: play out the rest of the round greedily for everyone, then value each player's racks, mosaic gains and breakage
function rollout(S,seat,near,noise){let n=0;while(!emptyS(S)&&n++<80){const ms=legalTakes(S,seat);let b=null,bv=-1e9;for(const m of ms){const v=gainOf(S,seat,m,near)+(noise?Math.random()*.6:0);if(v>bv){bv=v;b=m}}simTake(S,seat,b);seat=(seat+1)%S.np}}
function endValues(S,near){return S.pl.map(p=>{let v=floorPenalty(p.floor.length,p)*sw(p,'floor',1)+(p.floor.length?(p.floor.includes(SUN)?rl('sunpay',0):0):rl('clean',0));const saved=[];
  for(let r=0;r<5;r++){const L=p.lines[r];if(L.length===cap(r)){const b=bestCell(S,p,r,lineColour(L));if(b.c<0){v-=2*L.length;continue}v+=b.v;saved.push([r,b.c]);p.wall[r][b.c]=99}else v+=near?0:lineTerm(S,p,r,L,near)*.8}
  for(const [r,c] of saved)p.wall[r][c]=-1;return v})}

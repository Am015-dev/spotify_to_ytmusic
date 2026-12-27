// page code of the map markers (switch mk) and of the game together against the fog (switch co); the rules are in engine-exp3.js
const XP3=['mkup','isle','wine','isl','treat','peek','flip','norse','trade','cobury','coyard','cocut','comark','cohound','codog','codead','arc','arcr'];
const xp3Step=()=>!!G&&XP3.includes(G.step);
const MKCOL=['#7c3f86','#2f8fcb','#e08a1e'];
const mkChip=(c,v)=>xpSvg('mapchip').replace('<svg ',`<svg style="--k:${c==null?'#9a958c':MKCOL[c]}" `).replace('</svg>',v?`<text x="32" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="#fff3dc" font-family="inherit">${v}</text></svg>`:'</svg>');
const pcCol=i=>`<span style="--c:${PCOL[i]}">${pcHtml('meeple',i)}</span>`;
// ---------- one layer for loose pieces on the map: list of [id, class, x, y, html, label] ----------
function npcLayer(cls,list){const ov=$('#ov');if(!ov)return;const have={};for(const e of ov.querySelectorAll('.npc.'+cls))have[e._id]=e;
  for(const [id,x,y,html,label,more] of list){let el=have[id];if(!el){el=document.createElement('div');el.className='npc '+cls+(more?' '+more:'');el.setAttribute('role','img');el.setAttribute('aria-label',label);el.innerHTML=html;el._id=id}xpPlace(el,x,y,{});delete have[id]}
  for(const id in have)have[id].remove()}
// the markers on the sheet (face down: the first sheet hides the colour too) and the followers on the isle
function renderMapChips(){const L=[],I=[];if(G.mk){for(const k in G.mk.on){const [x,y]=unkey(k),q=G.mk.on[k],c=mapNow().isle||q[2]?q[0]:null;L.push([k+c,x*100+50,y*100+50,mkChip(c,q[2]?q[1]:0),c==null?'Marker, face down':`${MKC[c]} marker, ${q[2]?'face up, worth '+2*q[1]:'face down'}`])}
    let i=0;if(mapNow().isle)for(const p of G.pl)for(let j=0;j<p.isl;j++){I.push([p.i+'-'+j+'@'+i,(MAPB.isle[0]*100)+(i%2?22:-22),MAPB.isle[1]*100-60+Math.floor(i/2)*42,pcCol(p.i),`${who(p.i)}: follower on the isle`]);i++}}
  const V=[],T=[],Q=[];if(G.mk){const K=G.mk,M=mapNow(),me=mkViewer();
    for(const k in K.cov||{}){const [x,y]=unkey(k),see=me&&me.seen.includes(k);V.push([k+see,x*100+50,y*100+50,see?tileSvg(K.cov[k],0):xpSvg('tileback'),see?'Hidden tile, you have seen it: '+TT[K.cov[k]].n:'Hidden tile'])}
    (K.st||[]).forEach((st,i)=>{const [,x,...ys]=M.isles[i>>1];if(st.length)V.push(['st'+i+'-'+st.length+(K.hid===i),x*100,ys[i%2]*100,(K.hid===i?xpSvg('tileback'):tileSvg(st[0],0))+`<b>${st.length}</b>`,`${MKC[M.isles[i>>1][0]]} island: ${st.length} tiles, on top ${TT[st[0]].n}`])});
    for(const k in K.city||{}){const [x,y]=unkey(k),s=G.tiles[k],o=TT[s.t].stub?.44:0;T.push([k,(x+.5+DX[s.r]*o)*100,(y+.5+DY[s.r]*o)*100,mkChip(null)+'<b>2</b>','Two markers, face down'])}
    for(const k in K.sq||{})K.sq[k].forEach((q,i)=>{if(!q)return;const [x,y]=unkey(k),[a,b]=CARTXY[i];Q.push([k+'/'+i,x*100+a,y*100+b,mkChip(q[0],q[1]),`${MKC[q[0]]} marker, ${q[1]}`])})}
  npcLayer('mapchip',L);npcLayer('onisle',I);npcLayer('covt',V);npcLayer('mkcity',T);npcLayer('cartmk',Q)}
// whose secrets the screen may show: the only person's, or those of the one whose turn it is
const mkViewer=()=>{const h=G.pl.filter(p=>p.human);return h.length===1?h[0]:h.find(p=>p.i===sideToAct())}
// the markers a seat has: on the first sheet their sum counts, on the second each one
function mkHeld(i){const L=P(i).mks;if(!L.length)return '';if(mkRule()==='cart'&&mkViewer()!==P(i))return `<span class="xpheld" title="Secret markers" data-w="1">${mkChip(null)}<em>${L.length}</em></span>`;if(mkRule()==='up')return `<span class="xpheld" title="Points on markers" data-w="1">${mkChip(null)}<em>${mkSum(i)}</em></span>`;
  if(['isles','norse','cart'].includes(mkRule())){const n={};for(const q of L){const k=q[0]+(mkRule()==='cart'?'.'+q[1]:'');n[k]=(n[k]||0)+1}   // one for each kind with its number; a phone has room for the sum only
    return `<span class="xpheld mksum" title="Markers">${mkChip(null)}<em>${L.length}</em></span>`+Object.keys(n).sort().map(k=>{const [c,v]=k.split('.');return `<span class="xpheld" data-w="1" title="${MKC[c]} markers${v?' worth '+v:''}: ${n[k]}">${mkChip(+c,v)}<em>${n[k]}</em></span>`}).join('')}
  return L.map(q=>`<span class="xpheld" title="${MKC[q[0]]} marker">${mkChip(q[0],q[1])}</span>`).join('')}
// ---------- together against the fog: ghosts, buried followers, hounds, the target bar ----------
function renderCo(){const gh=[],bu=[],C=G.co;if(C){for(const k in C.on){const [x,y]=unkey(k),n=C.on[k];gh.push([k+'|'+n,x*100+50,y*100+50,xpSvg('ghost')+`<b>${n}</b>`,n+(n>1?' ghosts':' ghost')])}
    for(const k in C.bur){const [x,y]=unkey(k);bu.push([k,x*100+50,y*100+50,pcCol(C.bur[k]),'A buried follower'])}}
  npcLayer('coghost',gh);npcLayer('coburied',bu);
  for(const id in UI.mp){const e=UI.mp[id],f=e._f;let h=e.querySelector('.cohd');if(f&&f.hd){if(!h){h=document.createElement('span');h.className='cohd';h.innerHTML=xpSvg('hound');h.setAttribute('aria-label','with a hound');e.appendChild(h)}}else if(h)h.remove()}
  const el=$('#sheet');el.classList.toggle('co',!!C);if(!C)return;
  const T=coLv().t,top=T[T.length-1],now=C.m?Math.min(...C.m):C.sc,left=coLeft(),sig=JSON.stringify([C.lv,C.sc,C.m,C.gi,C.pile,C.out.length,left]);if(el._co===sig&&el.firstChild)return;el._co=sig;
  const dots=(C.m||[C.sc]).map((v,i)=>`<i class="cop" style="left:${Math.min(100,100*v/top)}%;--c:${C.m?PCOL[i]:'#fff3dc'}"></i>`).join('');
  el.innerHTML=`<div class="cobar" role="group" aria-label="Level ${C.lv}: ${now} of ${top} points, ${left} ghosts left"><b class="colv">Level ${C.lv}</b><span class="cotr"><i class="cof" style="width:${Math.min(100,100*now/top)}%"></i>${T.map((t,i)=>`<i class="cot${i<C.gi?' got':''}" style="left:${100*t/top}%">${i<T.length-1?xpSvg('hound'):''}<u>${t}</u></i>`).join('')}${dots}</span><span class="con"><b>${C.m?C.m.join(' · '):C.sc}</b><small>points</small></span><span class="con${left<4?' low':''}">${xpSvg('ghost')}<b>${left}</b><small>left</small></span>${T.length>1?`<span class="con${C.pile<4?' low':''}"><b>${C.pile}</b><small>in pile</small></span>`:''}</div>`}
const coMark=i=>G.co.m&&i<3?`<b>${G.co.m[i]}</b>`:'';
// what a placement does, for the preview line
function coPrev(x,y,r){const t=G.cur.t,k=key(x,y),pr=probe(t,r,x,y),L=[];let pts=0;
  for(const g of pr.groups)if((g.ty==='C'||g.ty==='R')&&g.done&&g.figs.length)pts+=(g.ty==='C'?2*(g.tiles+g.pen):g.tiles)*new Set(g.figs.map(f=>f.p)).size;
  if(pts)L.push(`Scores ${pts}.`);let bad=0;
  if(TT[t].fog){G.tiles[k]={t,r,s0:0};const B=coBank(k);delete G.tiles[k];if(!B.open)L.push('Closes the fog: its ghosts leave.');else{const n=TT[t].gs-(fogTouch(t,r,x,y).o?1:0);if(n>0){bad=n;L.push(`${n} ghost${n>1?'s come':' comes'}.`)}else L.push('No ghost comes.')}}
  return {badge:pts?'+'+pts:bad?bad+' ghost'+(bad>1?'s':''):'',line:L.join(' ')||'No ghosts, no points yet.',hl:[k],pts,kind:pts?'good':bad?'bad':''}}
// ---------- the steps: [heading, what I do, what another one does] ----------
function xp3Say(){const a=G.cur.ask||{};return {
  mkup:['Four marker points','Pick a follower: he counts as two. Or keep them.','Thinks about the markers.'],
  wine:['Sell a wine?','One wine a turn. A village pays 9, the border 5.','Thinks about the wine.'],
  isl:['An island tile?','Pay its marker, or draw from the bag.','Looks at the islands.'],
  treat:['Lay the treat out','Pick a free square. Whoever covers it scores double.','Lays the treat out.'],
  peek:['Look at a hidden tile','Pick one. Only you will see it.','Looks at a hidden tile.'],
  flip:['It fits','Pick how the hidden tile lies.','Turns the tile over.'],
  norse:['A better road?',G.step==='norse'?`Each marker colour adds ${mkSay(G.mk.nq[0].n)}.`:'','Thinks about the markers.'],
  trade:['Trade markers?','Tap a cart square: 1 to 4 markers pay 1, 3, 6 or 10.','Thinks about a trade.'],
  isle:['The isle','Send a follower for one more turn?','Looks at the isle.'],
  cobury:['Graveyard closed','Pick the follower who rests there for good.','Picks a follower for the graveyard.'],
  coyard:['One more ghost','Pick the open graveyard it goes to.','Picks a graveyard.'],
  cocut:['Finished',`Take ${a.pts*(a.cols||[]).length} points, or tap ghosts to drive 3 away.`,'Points or ghosts?'],
  comark:['Whose marker?',`Pick who moves ${a.pts} on.`,'Picks a marker.'],
  cohound:['The hound is here','Pick a follower for it. Ghosts beside him will flee.','Calls the hound.'],
  codog:['The hound',(a.used||[]).length?'One more tile: tap its ghosts.':'Tap ghosts on two tiles, up to 3 each.','Sends the hound.'],
  arc:UI.arcS==null?['The arcade','Once. Town bonus: at the end, open towns count as finished. Or swap: tap yours.','Picks a use of the arcade.']:['Swap with whom?','Tap a rival’s follower. He may refuse.','Picks a use of the arcade.'],
  arcr:['Swap?',G.step==='arcr'?`${who(G.arc.sw.p)} wants your ${FIGN[G.arc.sw.k2]}’s place. To refuse, give one follower out of the game.`:'','Thinks about the swap.'],
  codead:['Haunted graveyard','A hidden tile goes beside it. Pick a square.','Lays a hidden tile.']}[G.step]}
const xp3Go=m=>{if(UI.moved||!myTurn())return;buzz(10);performMove(m,sideToAct());markSeen()};
function xp3Spots(){for(const e of document.querySelectorAll('.trsq,.arc-ring'))e.remove();if(!xp3Step()||!myTurn())return;const s=sideToAct();
  if(G.step==='treat'){for(const m of validMoves(s)){const [x,y]=unkey(m.k),b=document.createElement('button');b.type='button';b.className='trsq';b.style.left=x*100+'px';b.style.top=y*100+'px';b.setAttribute('aria-label','Lay the treat here');b.onclick=()=>xp3Go(m);$('#world').appendChild(b)}return}
  if(G.step==='arc'||G.step==='arcr'){arcSpots(s);return}
  const tr=G.step==='trade',lim=UI.trN||4;
  for(const m of validMoves(s)){if(G.step==='flip'||tr&&!m.no&&m.n!==Math.min(lim,cartFit(s,m.k).length))continue;
    if(m.k!=null&&['peek','trade'].includes(G.step)){const [x,y]=unkey(m.k),L=tr?'+'+CARTPT[m.n]:'Look';
      xpGlowBtn(m,s,x*100+50,y*100+50,tr?`<b class="trn">${m.n}</b>`:xpSvg('tileback'),L,tr?`Trade ${mkSay(m.n,'marker')} here for ${mkSay(CARTPT[m.n])}`:'Look at this hidden tile',()=>xp3Go(m));continue}
    if(m.s!=null){const p=m.p!=null?m.p:s,[wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]),L={mkup:'Counts two',cobury:'Rests here',cohound:'Hound here'}[G.step];
      xpGlowBtn(m,p,wx,wy,pcHtml('meeple',p),L,`${L}: ${P(p).nm}’s follower`,()=>xp3Go(m))}
    else if(m.k!=null){const [x,y]=unkey(m.k),n=G.co.on[m.k]||0,dead=m.act==='codead',L=dead?'Here':m.act==='coyard'?'Ghost here':`−${Math.min(3,n)} ghost${Math.min(3,n)>1?'s':''}`;
      xpGlowBtn(m,s,x*100+50,y*100+50,xpSvg(dead?'tileback':'ghost'),L,dead?'Lay the hidden tile here':L,()=>xp3Go(m))}}
  placeOverlay()}
function xp3Hand(h){h.innerHTML='';const s=sideToAct(),a=G.cur.ask||{};
  if(G.step==='trade'){const mx=Math.max(...tradeMoves(s).map(m=>m.n));for(let n=1;mx>1&&n<=mx;n++){const b=document.createElement('button');b.type='button';b.className='opt xp3b';b.textContent=n;b.setAttribute('aria-label',`Trade at most ${n}`);b.setAttribute('aria-pressed',String(Math.min(UI.trN||4,mx)===n));b.onclick=()=>{UI.trN=n;render()};h.appendChild(b)}}
  if(G.step==='trade'){const e=document.createElement('span');e.className='mkhand';e.innerHTML=P(s).mks.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(q=>mkChip(...q)).join('');e.setAttribute('aria-label','Your markers: '+P(s).mks.map(q=>MKC[q[0]]+' '+q[1]).join(', '));e.setAttribute('role','img');h.appendChild(e)}
  if(G.step==='arc'||G.step==='arcr'){arcHand(h,s);return}
  const B={
    isl:G.step!=='isl'?[]:validMoves(s).map(m=>m.no?['Draw a tile',m]:['',m,mapNow().isles[m.i>>1][0],tileSvg(G.mk.st[m.i][0],0)]),flip:G.step!=='flip'?[]:validMoves(s).map(m=>['',m,mapNow().out[m.k],tileSvg(G.mk.cov[m.k],m.r)]),
    norse:G.step!=='norse'?[]:validMoves(s).map(m=>[m.no?'Keep them':`${MKC[m.c][0].toUpperCase()+MKC[m.c].slice(1)}: +${G.mk.nq[0].n}`,m,m.no?null:m.c]),trade:[['No trade',{act:'trade',no:1}]],
    mkup:[['Keep them',{act:'mkup',no:1}]],wine:G.step!=='wine'?[]:validMoves(s).map(m=>[m.no?'Keep it':`${MKC[m.c][0].toUpperCase()+MKC[m.c].slice(1)}: ${m.w} points`,m,m.no?null:m.c]),isle:[['Sail: one more turn',{act:'isle',go:1}],['Stay ashore',{act:'isle',go:0}]],
    cocut:[[`Take ${a.pts*(a.cols||[]).length} points`,{act:'cocut',pts:1}]],codog:[['Enough',{act:'codog',no:1}]],comark:G.step!=='comark'?[]:[0,1,2].map(i=>[`${who(i)}: ${G.co&&G.co.m?G.co.m[i]:0}`,{act:'comark',i},i])}[G.step]||[];
  if(!B.length){h.innerHTML='<div class="slot" aria-hidden="true"></div>';return}
  B.forEach(([t,m,c,pic],i)=>{const b=document.createElement('button');b.type='button';b.className='btn'+(i&&c==null?' alt':'')+' xp3b';b.textContent=t;if(c!=null)b.style.setProperty('--c',G.co?PCOL[c]:MKCOL[c]);if(pic){b.innerHTML=pic;b.classList.add('til');b.setAttribute('aria-label',m.act==='flip'?'Lay it this way':`Take this tile for a ${MKC[c]} marker`)}b.onclick=()=>performMove(m,s);h.appendChild(b)})}
function xp3Cam(){if(!xp3Step()||!myTurn())return;if(G.step==='arcr'){const W=G.arc.sw;tweenView(frameCells([W.s,W.s2].map(s=>unkey(G.sk[s])),GLOWMIN(),CAMMAX()),400);return}const ks=[...new Set(validMoves(sideToAct()).map(m=>m.s!=null?G.sk[m.s]:m.k).filter(Boolean))].map(unkey);if(ks.length)tweenView(frameCells(ks,GLOWMIN(),CAMMAX()),400)}
// the end of a level: won or lost together
function coResult(){const C=G.co,won=G.over.win.length>0,T=coLv().t,next=won&&C.lv<6;
  $('#modal').innerHTML=`<div class="scrim"><div class="card" role="dialog" aria-label="Result"><h2>${won?`Level ${C.lv} won!`:'The fog wins'}</h2><p class="sub">${won?(C.lv<6?'The valley can see again. The next level is harder.':'All six levels are done. The fog is gone for good.'):G.over.why==='ghosts'?'No ghosts were left to put down.':'The tiles ran out too early.'}</p>
    <p class="sub"><b>${C.m?C.m.join(' · '):C.sc}</b> of ${T[T.length-1]} points${C.m?' for each marker':''}. Ghosts left: ${coLeft()}.</p>
    <div class="resbtns">${next?`<button class="btn big" data-a="next">Level ${C.lv+1}</button>`:''}<button class="btn ${next?'alt':'big'}" data-a="again">Play again</button><button class="btn alt" data-a="menu">Menu</button></div></div></div>`;
  const q=a=>$(`#modal [data-a=${a}]`),go=l=>{if(UI.setup.co){UI.setup.co=l;setupSave()}beginGame({...UI.lastOpts,ex:{co:l}})};
  if(next)q('next').onclick=()=>go(C.lv+1);q('again').onclick=()=>go(C.lv);q('menu').onclick=()=>showStart()}

// ---------- toll houses (switch tl) ----------
const tollPic=p=>`<span class="tollp" style="--c:${PCOL[p]}">${xpSvg('toll')}<em>${G.toll.rate[p]}</em></span>`;
// the houses on the map: the colour of the seat, the rate on a plate
function renderTolls(){const L=[];if(G.toll)G.toll.at.forEach((k,p)=>{if(!k)return;const [x,y]=unkey(k);L.push([p+k+G.toll.rate[p],x*100+50,y*100+50,tollPic(p),`${seatName(P(p))}: toll house, rate ${G.toll.rate[p]}`])});npcLayer('tollh',L)}
// at most nine crossroads: those that promise most
const tollShown=all=>all.filter(m=>m.act==='toll').map(m=>[tollVal(m.k),m]).sort((a,b)=>b[0]-a[0]).slice(0,9).map(q=>q[1]);
function tollCam(){if(myTurn('fig'))tweenView(frameCells(tollShown(figMoves(sideToAct())).map(m=>unkey(m.k)).concat([unkey(G.cur.k)]),GLOWMIN(),CAMMAX()),400)}
// ---------- the arcade (switch px): first an own follower, then the rival's; UI.arcS holds the first ----------
function arcSpots(s){const v=validMoves(s),near=l=>{const [x,y]=unkey(G.cur.k),d=q=>{const [a,b]=unkey(G.sk[q]);return Math.abs(a-x)+Math.abs(b-y)};return l.sort((a,b)=>d(a.s)-d(b.s)).slice(0,9)};let l=[];
  if(G.step==='arcr')l=near(v.filter(m=>m.s!=null).map(m=>({s:m.s,k:m.k,p:s,L:'Gives up',f:()=>xp3Go(m)})));
  else{const sw=v.filter(m=>m.do==='swap');if(UI.arcS&&!sw.some(m=>m.s+m.k===UI.arcS))UI.arcS=null;const seen={};
    l=near(UI.arcS==null?sw.filter(m=>!seen[m.s+m.k]&&(seen[m.s+m.k]=1)).map(m=>({s:m.s,k:m.k,p:s,L:'Swap him',f:()=>{UI.arcS=m.s+m.k;render()}})):sw.filter(m=>m.s+m.k===UI.arcS).map(m=>({s:m.s2,k:m.k2,p:m.p2,L:'With him',f:()=>{UI.arcS=null;xp3Go(m)}})))}
  if(G.step==='arcr'){const W=G.arc.sw;for(const [q,p] of [[W.s,W.p],[W.s2,W.p2]]){const e=document.createElement('div');e.className='spotring arc-ring';e.style.pointerEvents='none';e.style.setProperty('--c',PCOL[p]);addOv(e,...spotWorld(G.sk[q],G.sl[q]))}}   // the two followers that would swap
  for(const q of l){const [x,y]=spotWorld(G.sk[q.s],G.sl[q.s]);xpGlowBtn({},q.p,x,y,pcHtml(FIGICON[q.k]||'meeple',q.p),q.L,`${q.L}: ${seatName(P(q.p))==='You'?'your':P(q.p).nm+'’s'} ${FIGN[q.k]}`,q.f)}placeOverlay()}
function arcHand(h,s){const b=(t,f,alt)=>{const e=document.createElement('button');e.type='button';e.className='btn'+(alt?' alt':'')+' xp3b';e.textContent=t;e.onclick=f;h.appendChild(e)};
  if(G.step==='arcr'){b('Agree',()=>performMove({act:'arcr',yes:1},s));const m=validMoves(s).find(m=>m.sup);if(m)b(`Refuse, lose ${/^a/.test(FIGN[m.k])?'an':'a'} ${FIGN[m.k]}`,()=>performMove(m,s),1);return}
  if(UI.arcS!=null){b('Back',()=>{UI.arcS=null;render()},1);return}
  b('Town bonus',()=>performMove({act:'arc',do:'bonus'},s));b('No use',()=>performMove({act:'arc',do:'no'},s),1)}

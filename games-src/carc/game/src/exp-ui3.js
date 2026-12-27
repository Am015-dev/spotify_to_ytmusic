// page code of the map markers (switch mk) and of the game together against the fog (switch co); the rules are in engine-exp3.js
const XP3=['mkup','isle','wine','cobury','coyard','cocut','comark','cohound','codog','codead'];
const xp3Step=()=>!!G&&XP3.includes(G.step);
const MKCOL=['#7c3f86','#2f8fcb','#e08a1e'];
const mkChip=(c,v)=>xpSvg('mapchip').replace('<svg ',`<svg style="--k:${c==null?'#9a958c':MKCOL[c]}" `).replace('</svg>',v?`<text x="32" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="#fff3dc" font-family="inherit">${v}</text></svg>`:'</svg>');
const pcCol=i=>`<span style="--c:${PCOL[i]}">${pcHtml('meeple',i)}</span>`;
// ---------- one layer for loose pieces on the map: list of [id, class, x, y, html, label] ----------
function npcLayer(cls,list){const ov=$('#ov');if(!ov)return;const have={};for(const e of ov.querySelectorAll('.npc.'+cls))have[e._id]=e;
  for(const [id,x,y,html,label,more] of list){let el=have[id];if(!el){el=document.createElement('div');el.className='npc '+cls+(more?' '+more:'');el.setAttribute('role','img');el.setAttribute('aria-label',label);el.innerHTML=html;el._id=id}xpPlace(el,x,y,{});delete have[id]}
  for(const id in have)have[id].remove()}
// the markers on the sheet (face down: the first sheet hides the colour too) and the followers on the isle
function renderMapChips(){const L=[],I=[];if(G.mk){for(const k in G.mk.on){const [x,y]=unkey(k),c=mapNow().isle?G.mk.on[k][0]:null;L.push([k+c,x*100+50,y*100+50,mkChip(c),c==null?'Marker, face down':`${MKC[c]} marker, face down`])}
    let i=0;if(mapNow().isle)for(const p of G.pl)for(let j=0;j<p.isl;j++){I.push([p.i+'-'+j+'@'+i,(MAPB.isle[0]*100)+(i%2?22:-22),MAPB.isle[1]*100-60+Math.floor(i/2)*42,pcCol(p.i),`${who(p.i)}: follower on the isle`]);i++}}
  npcLayer('mapchip',L);npcLayer('onisle',I)}
// the markers a seat has: on the first sheet their sum counts, on the second each one
function mkHeld(i){const L=P(i).mks;if(!L.length)return '';if(!mapNow().isle&&!mapNow().wine)return `<span class="xpheld" title="Points on markers" data-w="1">${mkChip(null)}<em>${mkSum(i)}</em></span>`;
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
  isle:['The isle','Send a follower for one more turn?','Looks at the isle.'],
  cobury:['Graveyard closed','Pick the follower who rests there for good.','Picks a follower for the graveyard.'],
  coyard:['One more ghost','Pick the open graveyard it goes to.','Picks a graveyard.'],
  cocut:['Finished',`Take ${a.pts*(a.cols||[]).length} points, or tap ghosts to drive 3 away.`,'Points or ghosts?'],
  comark:['Whose marker?',`Pick who moves ${a.pts} on.`,'Picks a marker.'],
  cohound:['The hound is here','Pick a follower for it. Ghosts beside him will flee.','Calls the hound.'],
  codog:['The hound',(a.used||[]).length?'One more tile: tap its ghosts.':'Tap ghosts on two tiles, up to 3 each.','Sends the hound.'],
  codead:['Haunted graveyard','A hidden tile goes beside it. Pick a square.','Lays a hidden tile.']}[G.step]}
const xp3Go=m=>{if(UI.moved||!myTurn())return;buzz(10);performMove(m,sideToAct());markSeen()};
function xp3Spots(){if(!xp3Step()||!myTurn())return;const s=sideToAct();
  for(const m of validMoves(s)){
    if(m.s!=null){const p=m.p!=null?m.p:s,[wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]),L={mkup:'Counts two',cobury:'Rests here',cohound:'Hound here'}[G.step];
      xpGlowBtn(m,p,wx,wy,pcHtml('meeple',p),L,`${L}: ${P(p).nm}’s follower`,()=>xp3Go(m))}
    else if(m.k!=null){const [x,y]=unkey(m.k),n=G.co.on[m.k]||0,dead=m.act==='codead',L=dead?'Here':m.act==='coyard'?'Ghost here':`−${Math.min(3,n)} ghost${Math.min(3,n)>1?'s':''}`;
      xpGlowBtn(m,s,x*100+50,y*100+50,xpSvg(dead?'tileback':'ghost'),L,dead?'Lay the hidden tile here':L,()=>xp3Go(m))}}
  placeOverlay()}
function xp3Hand(h){h.innerHTML='';const s=sideToAct(),a=G.cur.ask||{},B={
    mkup:[['Keep them',{act:'mkup',no:1}]],wine:G.step!=='wine'?[]:validMoves(s).map(m=>[m.no?'Keep it':`${MKC[m.c][0].toUpperCase()+MKC[m.c].slice(1)}: ${m.w} points`,m,m.no?null:m.c]),isle:[['Sail: one more turn',{act:'isle',go:1}],['Stay ashore',{act:'isle',go:0}]],
    cocut:[[`Take ${a.pts*(a.cols||[]).length} points`,{act:'cocut',pts:1}]],codog:[['Enough',{act:'codog',no:1}]],comark:G.step!=='comark'?[]:[0,1,2].map(i=>[`${who(i)}: ${G.co&&G.co.m?G.co.m[i]:0}`,{act:'comark',i},i])}[G.step]||[];
  if(!B.length){h.innerHTML='<div class="slot" aria-hidden="true"></div>';return}
  B.forEach(([t,m,c],i)=>{const b=document.createElement('button');b.type='button';b.className='btn'+(i&&c==null?' alt':'')+' xp3b';b.textContent=t;if(c!=null)b.style.setProperty('--c',G.step==='wine'?MKCOL[c]:PCOL[c]);b.onclick=()=>performMove(m,s);h.appendChild(b)})}
function xp3Cam(){if(!xp3Step()||!myTurn())return;const ks=[...new Set(validMoves(sideToAct()).map(m=>m.s!=null?G.sk[m.s]:m.k).filter(Boolean))].map(unkey);if(ks.length)tweenView(frameCells(ks,GLOWMIN(),CAMMAX()),400)}
// the end of a level: won or lost together
function coResult(){const C=G.co,won=G.over.win.length>0,T=coLv().t,next=won&&C.lv<6;
  $('#modal').innerHTML=`<div class="scrim"><div class="card" role="dialog" aria-label="Result"><h2>${won?`Level ${C.lv} won!`:'The fog wins'}</h2><p class="sub">${won?(C.lv<6?'The valley can see again. The next level is harder.':'All six levels are done. The fog is gone for good.'):G.over.why==='ghosts'?'No ghosts were left to put down.':'The tiles ran out too early.'}</p>
    <p class="sub"><b>${C.m?C.m.join(' · '):C.sc}</b> of ${T[T.length-1]} points${C.m?' for each marker':''}. Ghosts left: ${coLeft()}.</p>
    <div class="resbtns">${next?`<button class="btn big" data-a="next">Level ${C.lv+1}</button>`:''}<button class="btn ${next?'alt':'big'}" data-a="again">Play again</button><button class="btn alt" data-a="menu">Menu</button></div></div></div>`;
  const q=a=>$(`#modal [data-a=${a}]`),go=l=>{if(UI.setup.co){UI.setup.co=l;setupSave()}beginGame({...UI.lastOpts,ex:{co:l}})};
  if(next)q('next').onclick=()=>go(C.lv+1);q('again').onclick=()=>go(C.lv);q('menu').onclick=()=>showStart()}

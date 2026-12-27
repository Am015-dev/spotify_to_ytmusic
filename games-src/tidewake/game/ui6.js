// ===================== part 6: board overlay (labels, route, markers), advisor, sunk cards, monster-phase card =====================
// ---------- the overlay: HTML/SVG drawn over the board, positioned from the kit's own camera (3D) or the 2D chart ----------
const OV={items:[],sig:'',descs:[],raf:0,proj:null,pk:''};
const sqW=(c,r)=>[c-BC,r-BC];
function ovMakeProj(){try{const bd=$('#board');if(!bd)return null;const B=bd.getBoundingClientRect();if(!B.width)return null;
  const c3=$('#c3');
  if(c3&&!c3.hidden){const K=TWKit._K;if(!K||!K.on||!K.cam)return null;const hr=c3.getBoundingClientRect();if(!hr.width)return null;const v=new THREE.Vector3();
    return (x,y,z)=>{v.set(x,y,z).project(K.cam);if(v.z>1)return null;return [hr.left-B.left+(v.x+1)/2*hr.width,hr.top-B.top+(1-v.y)/2*hr.height]}}
  const fb=$('#fb');const svg=fb&&fb.querySelector('svg');if(!svg||!svg.viewBox||!svg.viewBox.baseVal)return null;
  const sr=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;if(!sr.width||!vb.width)return null;
  const sc=Math.min(sr.width/vb.width,sr.height/vb.height);const ox=sr.left-B.left+(sr.width-vb.width*sc)/2-vb.x*sc,oy=sr.top-B.top+(sr.height-vb.height*sc)/2-vb.y*sc;
  return (x,y,z)=>[ox+x*sc,oy+z*sc-(y||0)*sc*.25]}catch(e){return null}}
function bez(a,c,b,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return o}
function pw(c,r,p){const w=TWKit.portWorld(c,r,p);return [w[0],w[1]]}
// the actual route of a placement, from the engine's own path (analyse -> traceSteps), as world points on the board plane
function routeDesc(A,S){if(!A||!A.steps||!A.steps.length)return null;let pts=[];
  for(const st of A.steps){const a=pw(st.c,st.r,st.from),b=pw(st.c,st.r,st.to),c=sqW(st.c,st.r);const seg=bez(a,c,b,8);if(pts.length)seg.shift();pts.push(...seg)}
  const last=A.steps[A.steps.length-1],dd=DIR[last.to>>1];let stop,label;
  if(A.st==='ok'&&A.end){stop=pw(A.end[0],A.end[1],MATE[last.to]);label='Stop'}
  else if(A.st==='edge'){const b=pw(last.c,last.r,last.to);stop=[b[0]+dd[0]*.4,b[1]+dd[1]*.4];label='Off the edge'}
  else{stop=sqW(last.c+dd[0],last.r+dd[1]);label=A.st==='mon'?`Hits ${levName(A.mon)}`:'Rift Gate'}
  pts.push(stop);
  if(A.coll)label='Collision';
  return {pts,stop,label,bad:!!A.bad,start:pts[0]}}
// start marks with a readable side: "3 L" / "3 R" on the top and bottom edges, "3 U" / "3 D" on the left and right edges
function startInfo(d){const mv=validMoves(d).filter(m=>m.a==='start');const by={};
  for(const m of mv){const pe=TWKit.portEdge(m.x,m.y,m.e);if(!pe)continue;const w=pw(m.x,m.y,m.e);const k=pe.edge+pe.index;(by[k]=by[k]||[]).push({m,edge:pe.edge,idx:pe.index,w})}
  const out=[];for(const k in by){const l=by[k];const hor=l[0].edge==='top'||l[0].edge==='bottom';l.sort((a,b)=>hor?a.w[0]-b.w[0]:a.w[1]-b.w[1]);
    l.forEach((o,i)=>{o.side=hor?'LR'[i]:'UD'[i];o.sideWord=hor?['left','right'][i]:['upper','lower'][i];o.lab=o.idx+o.side;out.push(o)})}
  return out}
const levNm=id=>levName(id);
// ONE line per leviathan that matters (replaces the two duplicate warnings)
function threatHTML(K,seat,m,A){const S=K.ships[m?m.s:seat];if(!S||S.x==null&&!S.on)return '';let ids,sqs;
  if(A&&A.st==='ok'){ids=A.mons;sqs=[A.end];if(A.on)sqs.push(A.on)}else if(A)return '';else{ids=adjMons(K,S);sqs=[[S.x,S.y]];if(S.on)sqs.push(S.on)}
  const when=A?'where you stop':'you';
  return ids.map(id=>{const mo=K.mons.find(q=>q.id===id&&q.k==='L');if(!mo)return '';const f=monHits(mo,sqs);
    const pc=Math.round(16/36*f.length/6*100);
    return `<span class="warn-l thr" data-mon="${id}">${esc(levName(id))} is next to ${when}. `+(f.length?`A ${f.join(' or ')} on its roll sinks you. About ${pc}% each turn.`:`It cannot reach you now.`)+`</span>`}).filter(Boolean).join('<br>')}
// ---------- why a junk sank ----------
function causeOf(why){const w=String(why||'');let m;
  if(/off the edge|sailing off/.test(w))return {k:'edge',t:'its wake ran off the edge of the chart.'};
  if(/collided/.test(w))return {k:'collision',t:'two junks met on one wake. Both went down.'};
  if(/Maelstrom/.test(w))return {k:'maelstrom',t:'the Maelstrom whirlpool swallowed it.'};
  if(/Rogue Wave|capsized/.test(w)){const ww=G&&G.wave;return {k:'wave',t:`the Rogue Wave caught it. Its capsize roll was too low.`}}
  if(m=/blocked in by (.+)$/.exec(w))return {k:'block',t:`the leviathan ${m[1]} blocked its path.`};
  if(m=/ran into (.+)$/.exec(w))return {k:'mon',t:`it sailed into the leviathan ${m[1]}.`};
  if(m=/crushed by (.+) as it rose$/.exec(w))return {k:'crush',t:`the leviathan ${m[1]} rose under it.`};
  if(m=/crushed by (.+)$/.exec(w))return {k:'crush',t:`the leviathan ${m[1]} swam onto it.`};
  if(/rift/.test(w))return {k:'rift',t:'the Rift Gate could not find it a safe landing.'};
  return {k:'other',t:w+'.'}}
const youSeat=()=>{try{return viewSeat()}catch(e){return -1}};
function sunkAdd(e){if(UI.toSink)UI.toSink=UI.toSink.filter(i=>i!==e.seat);if(!G||UI.sunkSeen&&UI.sunkSeen[e.key])return;(UI.sunkSeen=UI.sunkSeen||{})[e.key]=1;const c=causeOf(e.why);
  let card=c.k==='collision'?UI.sunk.find(x=>x.k==='collision'&&x.key0===e.key0):null;
  if(card){if(!card.seats.includes(e.seat))card.seats.push(e.seat)}
  else{card={id:Math.random().toString(36).slice(2),seats:[e.seat],k:c.k,t:c.t,key0:e.key0,cur:e.cur,actor:e.actor};UI.sunk.push(card);if(UI.sunk.length>4)UI.sunk.shift()}
  if(e.at)UI.marks=(UI.marks||[]).filter(x=>x.seat!==e.seat).concat([{seat:e.seat,at:e.at,id:card.id}]);
  if(!humans().length){const id=card.id;setTimeout(()=>{UI.sunk=UI.sunk.filter(x=>x.id!==id);UI.marks=(UI.marks||[]).filter(x=>x.id!==id);renderCards();ovUpdate()},9000/(UI.speed||1))}
  renderCards();ovUpdate()}
function sunkNames(seats){const me=youSeat();const l=seats.map(i=>i===me?'Your junk':nm(i)+"'s junk");return l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0]}
function renderCards(){const el=$('#cards');if(!el)return;if(!G||!UI.sunk||!UI.sunk.length){el.innerHTML='';el.hidden=true;return}el.hidden=false;
  const me=youSeat();
  el.innerHTML=UI.sunk.map(c=>{const mine=c.seats.includes(me);const who=sunkNames(c.seats);const dots=c.seats.map(dot).join('');
    return `<div class="prompt sunk${mine?' mine':''}" data-sunk="${c.seats.join(',')}"><h4><span class="x">&#10006;</span> Sunk! ${dots} ${esc(who)}</h4><p><b>Because</b> ${esc(c.t)}</p><p class="tiny">${c.k==='collision'?'Both junks are out.':''} It happened on ${c.cur===youSeat()&&!hotSeat()?'your':esc(nm(c.cur))+"'s"} turn. The red mark on the board shows where.${mine&&!G.over?' You are out: the rulebook has no way back in. Watch the rest, see the result now, or start a new game.':''}</p>${mine&&humans().length===1&&!NET.on&&!G.over?'<button class="btn small pri" data-a="again">Play again</button> <button class="btn small" data-a="skip">See the result</button> ':''}<button class="btn small" data-a="sunkok" data-id="${c.id}">${mine?'Watch':'Got it'}</button></div>`}).join('')}
function sunkClear(){UI.sunk=[];UI.marks=[];UI.sunkSeen={};renderCards()}
// ---------- the monster-phase card ----------
// builds the card's lines from the recorded events: roll, then one line per leviathan move / rise / swim-off, in the order they happen
function mphBuild(evs){let mp=null;
  for(let i=0;i<evs.length;i++){const e=evs[i];
    if(e.t==='dice'){const t=e.d[0]+e.d[1];mp={d:e.d.slice(),total:t,wake:t>=6&&t<=8,lines:[],seat:e.seat,shown:0}}
    else if(mp&&e.t==='monact'){const pr=evs[i-1];const nmx=levName(e.id);let txt=pr&&pr.t==='log'&&pr.text.indexOf(nmx)===0?pr.text:'';if(txt)pr.skip=true;
      txt=txt?txt.slice(nmx.length+1).replace(/\.$/,''):(e.die===6?'stays put':'moves');
      e.ln=mp.lines.length;e.cap=`rolled ${e.die}: ${txt}`;mp.lines.push({id:e.id,txt:e.cap,nm:nmx})}
    else if(mp&&e.t==='arrive'&&(e.spawn||e.k==='M')){const pr=evs[i-1];const txt=pr&&pr.t==='log'?pr.text:(e.k==='M'?'The Maelstrom moves':levName(e.id)+' rises');if(pr&&pr.t==='log')pr.skip=true;
      e.ln=mp.lines.length;mp.lines.push({id:e.id,txt:txt.replace(/\.$/,''),nm:'',plain:1,maelstrom:e.k==='M'})}
    else if(mp&&mp.lines.length&&e.t==='destroy'){const l=mp.lines[mp.lines.length-1];if(!/smashes/.test(l.txt))l.txt+=`, smashing a tile`}
    else if(mp&&mp.lines.length&&e.t==='sink'){const l=mp.lines[mp.lines.length-1];l.txt+=`: ${e.seat===youSeat()&&!hotSeat()?'your':nm(e.seat)+"'s"} junk sinks!`;l.bad=1}
    else if(mp&&e.t==='log'&&/^The Maelstrom (churns|drains)/.test(e.text)){mp.lines.push({id:-1,txt:e.text.replace(/\.$/,''),nm:'',plain:1});e.ln=mp.lines.length-1}}
  return mp}
function mphHTML(){const mp=UI.mph;if(!mp||G&&G.over&&!UI.busy)return '';
  const sc=[];for(let n=2;n<=12;n++)sc.push(`<span class="${n>=6&&n<=8?'w':''}${!mp.roll&&n===mp.total?' cur':''}">${n}</span>`);
  const verdict=mp.roll?'Rolling...':mp.wake?'6, 7 or 8: the leviathans stir!':'Not 6, 7 or 8: calm, nothing moves.';
  const shown=mp.lines.slice(0,mp.shown);
  return `<div class="mph ${mp.wake&&!mp.roll?'wake':''}"><div class="mh"><b>${G&&G.seats[mp.seat]?(mp.seat===youSeat()&&!hotSeat()?'Your':esc(nm(mp.seat))+"'s")+' roll':'The roll'}</b> <span class="tiny">two dice added: 6, 7 or 8 wakes the leviathans</span></div>
  <div class="dice">${dieHTML(mp.d[0],'g',mp.roll)}${dieHTML(mp.d[1],'b',mp.roll)}<span class="tot">${mp.roll?'':'= '+mp.total}</span><span class="verdict">${verdict}</span></div>
  <div class="scale" aria-label="Leviathans wake on a total of 6, 7 or 8">${sc.join('')}</div>
  ${shown.length?`<ol class="mlines">${shown.map((l,i)=>`<li class="${i===shown.length-1&&UI.mphLive?'now':''}${l.bad?' bad':''}">${l.plain?'':`<b data-mon="${l.id}">${esc(l.nm)}</b> `}${esc(l.txt)}</li>`).join('')}</ol>`:''}</div>`}
// ---------- the overlay descriptors ----------
function ovUpdate(){if(!G||!UI.started||!kitOk()){TWLOOK.arrow(null);ovApply([]);return}const D=[];const busy=UI.busy;const me=youSeat();const d=sideToAct();const myTurn=!busy&&!G.over&&d>=0&&G.seats[d].human&&!mustPass(d);
  const near=new Set();let dq=null;if(G.q&&G.q.kind==='doom'&&G.q.ctx&&G.q.ctx.cause&&G.q.ctx.cause.id!=null&&G.q.who===me)dq=G.q.ctx.cause.id;if(myTurn&&G.phase==='play'){const S=G.ships[d];if(S&&S.x!=null)for(const id of adjMons(G,S))near.add(id)}
  for(const k in KS.mons){const a=k.split(',').map(Number),id=+KS.mons[k].split(':')[0];D.push({k:'tag',id:'m'+id,wx:a[0]-BC,wy:.95,wz:a[1]-BC,t:levName(id),cls:'mon'+(UI.hiMon===id||UI.hov===id||dq===id?' hi':'')+(near.has(id)?' near':''),mon:id})}
  for(const k in KS.mael){const a=k.split(',').map(Number);D.push({k:'tag',id:'ma'+k,wx:a[0]-BC,wy:.5,wz:a[1]-BC,t:'Maelstrom',cls:'piece mael'})}
  for(const k in KS.gates){const a=k.split(',').map(Number);D.push({k:'tag',id:'g'+k,wx:a[0]-BC,wy:.55,wz:a[1]-BC,t:'Rift Gate',cls:'piece gate'})}
  if(KS.wave&&G.wave){const w=G.wave;D.push({k:'tag',id:'wv',wx:w.x-BC,wy:.55,wz:w.y-BC,t:`Rogue Wave on ${bandName(w)}, strength ${waveStr()}`,cls:'piece wave'})}
  if(UI.focus)D.push({k:'ring',id:'fx',wx:UI.focus[0]-BC,wz:UI.focus[1]-BC});
  if(!busy)for(const s of G.ships){const p=shipPos(s);if(!p)continue;const w=p.port!=null?pw(p.c,p.r,p.port):sqW(p.c,p.r);const mine=s.i===me&&me>=0;
}
  if(myTurn&&G.phase==='setup'&&!G.q){const info=startInfo(d);let bm=null;if(UI.tut){if(!UI.tutBest||UI.tutBest.g!==G.sp){let m=null;try{m=aiMove(d,'hard')}catch(e){}UI.tutBest={g:G.sp,m}}bm=typeof TS!=='undefined'&&TS.on&&TS.myStart?TS.myStart:UI.tutBest.m}
    for(const o of info){const best=!!(bm&&bm.x===o.m.x&&bm.y===o.m.y&&bm.e===o.m.e);D.push({k:'pip',id:'p'+o.m.x+o.m.y+o.m.e+(bm?(best?'b':'d'):''),wx:o.w[0],wz:o.w[1],t:o.lab,best,dim:!!bm&&!best,pk:!UI.tut||!!(PH.on&&PH.pop!=='start'&&typeof TUTG!=='undefined'&&TUTG.cur&&TUTG.cur.id==='mark'),mx:o.m.x,my:o.m.y,me:o.m.e})}
    // phone: the two marks of an edge square sat 16 px apart (overlapping 18 px targets). They stay as gold dots; ONE 44 px target per square opens "Start here?" (lists both marks)
    if(PH.on){const Q={};for(const t of D){if(t.k!=='pip')continue;const k=t.mx+','+t.my;const q=Q[k]=Q[k]||{pk:false,best:false,me:t.me,t:[]};q.t.push(t.t);if(t.pk&&!q.pk){q.pk=true;q.me=t.me}q.best=q.best||t.best;t.pk=false;t.id+='v'}
      for(const k in Q){const q=Q[k];if(!q.pk)continue;const a=k.split(',').map(Number),w=sqW(a[0],a[1]);D.push({k:'pip',sq:1,id:'q'+k+(q.best?'b':''),wx:w[0],wz:w[1],t:q.t.join(' / '),best:q.best,pk:true,mx:a[0],my:a[1],me:q.me})}}}
  TWLOOK.arrow(UI.arrow);
  for(const m of UI.marks||[])D.push({k:'mark',id:'mk'+m.id+m.seat,wx:m.at[0],wz:m.at[1],t:nm(m.seat)+' sunk'});
  if(myTurn&&G.q&&G.q.kind==='gateWake')for(const o of G.q.opts){const w=pw(o.d.tx,o.d.ty,o.d.p),c=sqW(o.d.tx,o.d.ty);D.push({k:'num',id:'gw'+o.d.p,wx:w[0]+(w[0]-c[0])*.2,wz:w[1]+(w[1]-c[1])*.2,t:String(o.d.p+1)})}   // the wakes I may ride carry the numbers of the buttons
  if(PH.pop==='info'){const I=phInfoData(PH.pd);if(I&&I.at)D.push({k:'ring',id:'ri',wx:I.at[0]-BC,wz:I.at[1]-BC})}
  {const seen={};for(const t of D){if(t.k!=='tag')continue;const k=t.wx.toFixed(1)+','+t.wz.toFixed(1);const n=seen[k]=(seen[k]||0)+1;if(n>1)t.wy+=.28*(n-1)}}
  ovApply(D)}
function ovApply(D){const sig=JSON.stringify(D);if(sig===OV.sig&&OV.items.length===D.length)return;OV.sig=sig;OV.descs=D;const root=$('#ov');if(!root)return;
  root.innerHTML='<svg id="ovsvg" width="100%" height="100%"></svg>';const svg=root.firstChild;OV.items=[];
  for(const ds of D){const it={ds};
    if(ds.k==='route'){const ns='http://www.w3.org/2000/svg';const g=document.createElementNS(ns,'g');g.setAttribute('class',ds.k==='route'?'rtg'+(ds.bad?' bad':''):'arg');
      const a=document.createElementNS(ns,'polyline'),b=document.createElementNS(ns,'polyline');a.setAttribute('class','out');b.setAttribute('class','ln');g.append(a,b);svg.appendChild(g);it.poly=[a,b];
      if(ds.k==='route'){const f=document.createElement('div');f.className='ostop'+(ds.bad?' bad':'');f.innerHTML=`<i></i><span>${esc(ds.label)}</span>`;root.appendChild(f);it.el=f;
        const s=document.createElement('div');s.className='ostart';s.innerHTML='<span>start</span>';root.appendChild(s);it.el2=s}
      else{const h=document.createElementNS(ns,'polygon');h.setAttribute('class','head');g.appendChild(h);it.head=h}}
    else{const e=document.createElement('div');
      if(ds.k==='tag'){e.className='otag '+ds.cls;e.textContent=ds.t;if(ds.sail){const i=document.createElement('i');i.style.background=ds.sail;e.prepend(i)}if(ds.mon!=null)e.dataset.mon=ds.mon}
      else if(ds.k==='ring')e.className='oring focus';
      else if(ds.k==='tok'){e.className='otok'+(ds.me?' me':'');e.innerHTML=tokSVG(ds.ci)+(ds.me?'<b>You</b>':'')}
      else if(ds.k==='pip'){e.className='opip'+(ds.sq?' osq':'')+(ds.best?' best':'')+(ds.dim?' dim':'');if(!ds.dim&&ds.pk){e.className+=' pickable';e.setAttribute('role','button');e.setAttribute('aria-label','Start here: '+ds.t);try{const pe=TWKit.portEdge(ds.mx,ds.my,ds.me);if(pe&&pe.edge)e.className+=' e-'+pe.edge;if(pe&&(pe.edge==='left'||pe.edge==='right'))e.className+=' pv'}catch(_){}if(UI.tut||PH.on)e.dataset.ph='pip';else e.dataset.a='startmark';e.dataset.x=ds.mx;e.dataset.y=ds.my;e.dataset.e=ds.me}e.innerHTML=`<b>${esc(ds.t)}</b>${ds.best?'<u>best</u>':''}`}
      else if(ds.k==='num'){e.className='onum';e.textContent=ds.t}
      else if(ds.k==='mark'){e.className='omark';e.innerHTML=`<b>&#10006;</b><span>${esc(ds.t)}</span>`}
      root.appendChild(e);it.el=e}
    OV.items.push(it)}
  ovPos(true)}
function ovPos(force){const root=$('#ov');if(!root||!OV.items.length)return;const k=document.getElementById('board').clientWidth+'x'+document.getElementById('board').clientHeight;
  const P=ovMakeProj();if(!P)return;
  const tfm=(el,p)=>{if(!p){el.style.display='none';return}el.style.display='';el.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`};
  for(const it of OV.items){const ds=it.ds;
    if(it.poly){const pts=ds.k==='route'?ds.pts:[ds.a,ds.b];const pp=pts.map(q=>P(q[0],.06,q[1]));if(pp.some(x=>!x))continue;const s=pp.map(x=>x[0].toFixed(1)+','+x[1].toFixed(1)).join(' ');it.poly[0].setAttribute('points',s);it.poly[1].setAttribute('points',s);
      if(ds.k==='route'){const e=pp[pp.length-1];tfm(it.el,e);tfm(it.el2,pp[0]);ovRouteLabels(it,root)}
      else{const a=pp[pp.length-2]||pp[0],b=pp[pp.length-1];const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);const L=30,W=17;const h=[[b[0],b[1]],[b[0]-L*Math.cos(ang)+W*Math.sin(ang),b[1]-L*Math.sin(ang)-W*Math.cos(ang)],[b[0]-L*Math.cos(ang)-W*Math.sin(ang),b[1]-L*Math.sin(ang)+W*Math.cos(ang)]];it.head.setAttribute('points',h.map(x=>x.join(',')).join(' '))}}
    else if(ds.ship){const s=TWKit._S&&TWKit._S.ships[ds.ship];const q=s&&s.alive!==false&&!(s.sink>.4)?P(s.x,.05,s.z):null;tfm(it.el,q);if(q)it.el.classList.toggle('lf',q[0]>root.clientWidth-76)}
    else{let q=P(ds.wx,ds.wy||.05,ds.wz);if(q&&ds.k==='mark')q=[Math.max(20,Math.min(root.clientWidth-20,q[0])),Math.max(20,Math.min(root.clientHeight-20,q[1]))];tfm(it.el,q);   // a junk that sank over the rim: its cross stays whole inside the frame

      // phone start-square target: 44 px across the edge, along the edge the square's real pitch minus a 4 px gap (never wider than 44, never overlapping)
      if(ds.sq){const a=P(ds.wx,.05,ds.wz),b=P(ds.wx+1,.05,ds.wz);if(a&&b){const s=Math.max(24,Math.min(44,Math.ceil(Math.abs(b[0]-a[0])-3))),v=/e-(left|right)/.test(it.el.className);it.el.style.width=(v?44:s)+'px';it.el.style.height=(v?s:44)+'px';it.el.style.margin=(v?-s/2:-22)+'px 0 0 '+(v?-22:-s/2)+'px'}}}}}
// the route's Stop label stays inside the chart (R38: "Off the edge" ran past the right edge at 375x553), and the small "start" label never sits on it:
// it goes below its point, else above, else it hides (R38: Stop / start overlap)
function ovRouteLabels(it,root){const sp=it.el&&it.el.lastChild,st=it.el2&&it.el2.firstChild;if(!sp)return;const R=root.getBoundingClientRect();
  const ins=r=>({dx:Math.min(0,R.right-4-r.right)+Math.max(0,R.left+4-r.left),dy:Math.min(0,R.bottom-3-r.bottom)+Math.max(0,R.top+3-r.top)});
  sp.style.left='0px';sp.style.top='0px';let a=ins(sp.getBoundingClientRect());sp.style.left=a.dx.toFixed(0)+'px';sp.style.top=a.dy.toFixed(0)+'px';
  if(!st)return;const hit=(p,q)=>!(p.right<=q.left-2||q.right<=p.left-2||p.bottom<=q.top-2||q.bottom<=p.top-2);const pin=it.el.firstChild,S=sp.getBoundingClientRect(),P=pin?pin.getBoundingClientRect():null;
  st.style.visibility='';for(const y of ['4px','calc(-100% - 22px)']){st.style.translate='-50% '+y;st.style.left='0px';st.style.top='0px';const r=st.getBoundingClientRect(),b=ins(r);st.style.left=b.dx.toFixed(0)+'px';st.style.top=b.dy.toFixed(0)+'px';
    const r2=st.getBoundingClientRect();if(!hit(r2,S)&&!(P&&hit(r2,P)))return}
  st.style.visibility='hidden'}
function ovLoop(){try{if(!document.hidden&&OV.items.length)ovPos()}catch(e){}OV.raf=requestAnimationFrame(ovLoop)}
document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('[data-mon]');const id=t&&t.dataset.mon!=null&&t.dataset.mon!==''?+t.dataset.mon:null;if(t&&t.classList.contains('otag'))return;if(id!==UI.hov){UI.hov=id;ovUpdate()}});
// ---------- the Pieces drawer: what is on the board right now ----------
function piecesNowHTML(){if(!PERILS)return '';if(!G||!UI.started)return '<p class="tiny">Start a game to see where the expansion pieces are.</p>';const o=[];
  for(const g of G.gates)o.push(`<li><b>Rift Gate</b> on ${squareName(g.x,g.y)}: junks and leviathans that touch it are thrown to a rolled square.</li>`);
  if(G.wave){const w=G.wave;o.push(`<li><b>Rogue Wave</b> sweeping ${bandName(w)}, heading ${DNAME[w.r]}, strength ${waveStr()}: any junk in that band rolls a die and must reach ${waveStr()} or capsize.</li>`)}
  for(const m of G.mons)if(m.k==='M')o.push(`<li><b>Maelstrom</b> on ${squareName(m.x,m.y)}: moves on calm rolls (1 east, 2 south, 3 west, 4 north) and destroys what it enters.</li>`);
  if(!o.length)o.push('<li class="tiny">No expansion piece is on the board right now'+(G.exp&&(G.exp.rift||G.exp.wave||G.exp.maelstrom||G.exp.cannon)?' (they may still be in the piles)':' (the expansions are off in this game)')+'.</li>');
  const hd=viewSeat()>=0&&G.hands[viewSeat()]?G.hands[viewSeat()].filter(isCannon).length:0;
  return `<h3>On the board now</h3><ul>${o.join('')}</ul>${G.exp&&G.exp.cannon?`<p class="tiny">Deck Cannons: ${hd?'you hold '+hd+' (two is the most you may keep)':'you hold none'}.</p>`:''}`}

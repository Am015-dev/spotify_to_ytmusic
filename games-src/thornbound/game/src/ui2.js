// ===================== part 2: the kingdom map (TBKit.map with 6 locations = 3 regions x 2, plus the throne) =====================
const MAP={m:null,sig:'',ov:null,pan:null,hl:[],busyHerald:{},shown:{}};
// board units: 1000 wide, BH high. The score track runs round the edge; inside it lie three region lanes (a Location at each end, the cards between them) and the court row (throne, bid spot).
const BH=1016,LANE=[98,322,546],LANEH=216,COURT=770;
const LOCPOS=[[190,LANE[0]+72],[810,LANE[0]+72],[190,LANE[1]+72],[810,LANE[1]+72],[190,LANE[2]+72],[810,LANE[2]+72]];
const REGBOX=LANE.map(y=>({x:98,y,w:804,h:LANEH,lab:[500,y+27]}));
// where a seat's card stands in a lane (you, then the rivals, left to right)
const slotW=()=>UI.phone?44:38,slotH=()=>UI.phone?62:54,CARDH=118;
function seatX(s){const n=G.np,w=Math.min(190,440/n);return 500+(s-(n-1)/2)*w}
const cardY=r=>LANE[r]+52,sumY=r=>LANE[r]+176;
function mapOpts(){const L=[0,1,2,3,4,5].map(i=>({id:LOCID[i],name:LOCN[LK(i)],type:LOC_TYPE[LK(i)],x:LOCPOS[i][0],y:LOCPOS[i][1],links:[LOCID[i^1],'throne']}));
  return {players:G.pl.map(p=>({faction:FK[p.fac],name:p.name})),locations:L,w:1000,h:BH,trackLen:40,compact:!!UI.phone,quality:(UI.lowGfx||UI.phone)?'low':undefined,seed:7,onTap:mapTap,backs:UI.lowGfx?null:Object.fromEntries(Object.entries(TB_BACK).map(([k,f])=>[k,'media/'+f+'.webp'])),throne:{x:172,y:COURT+80,h:148},roundAt:[336,COURT+66]}}
function buildMap(){const wrap=$('#mapwrap');if(!wrap)return;
  let box=$('#mapbox');if(!box){box=document.createElement('div');box.id='mapbox';wrap.appendChild(box)}
  if(!$('#spots')){const sp=document.createElement('div');sp.id='spots';box.appendChild(sp)}
  if(MAP.m){try{MAP.m.destroy()}catch(e){}}
  box.querySelectorAll('svg.tb-map').forEach(e=>e.remove());
  MAP.m=TBKit.map(Object.assign({container:box},mapOpts()));
  box.insertBefore(MAP.m.el,box.firstChild);
  MAP.sig=G.pl.map(p=>p.fac).join()+'|'+(UI.phone?1:0);MAP.ov=null;MAP.pan=null;MAP.shown={};MAP.busyHerald={};
  const svg=MAP.m.el;svg.setAttribute('aria-label','Map of the kingdom: three regions of two locations, and the throne');
  const NSS='http://www.w3.org/2000/svg';
  MAP.pan=document.createElementNS(NSS,'g');MAP.pan.setAttribute('class','tbx-pan');svg.insertBefore(MAP.pan,svg.querySelector('.tb-m-throne'));
  MAP.ov=document.createElementNS(NSS,'g');MAP.ov.setAttribute('class','tbx-ov');MAP.ov.setAttribute('pointer-events','none');svg.appendChild(MAP.ov);
  MAP.sg=document.createElementNS(NSS,'g');MAP.sg.setAttribute('class','tbx-selname');MAP.sg.setAttribute('pointer-events','none');svg.appendChild(MAP.sg);
  svg.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest||t.closest('.tb-loc,.briar'))return;if(!G||!UI.started)return;const g=t.closest('[data-reg]');if(g){regionTap(+g.getAttribute('data-reg'));return}
    // a card redrawn under the finger loses its element: the spot on the board still counts
    const p=mapPt(e.clientX,e.clientY),r=p?REGBOX.findIndex(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h):-1;if(r>=0&&!t.closest('.tb-throne'))regionTap(r)});
  drawPanels();relayoutSlots();
  locHits();if(!MAP.hitObs){MAP.hitObs=1;addEventListener('resize',()=>requestAnimationFrame(locHits))}
  {let q=0;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;locHits()})}}).observe(svg,{childList:true,subtree:true})}
  // heralds start "at court" (dimmed, on the throne) until placed
  for(let s=0;s<G.np;s++)MAP.m.setHerald(s,'throne');
  MAP.infl={};for(let s=0;s<G.np;s++){MAP.m.setInfluence(s,G.pl[s].inf,{immediate:true})}
  MAP.heraldAt={};MAP.slotSig={};MAP.slotPrev=null;MAP.supPrev=null}
// every map Location's tap area is at least 48x48 screen px (R64: 44 px minimum at 375 px wide); grows around its centre, kept inside the map
function locHits(){const svg=MAP.m&&MAP.m.el;if(!svg||!svg.isConnected)return;const B=svg.getBoundingClientRect();if(!B.width)return;
  for(const h of svg.querySelectorAll('.tb-loc .tb-hit')){const m=h.getScreenCTM();if(!m)continue;const sx=Math.hypot(m.a,m.b)||1,sy=Math.hypot(m.c,m.d)||1;
    let x=+h.getAttribute('x'),y=+h.getAttribute('y'),w=+h.getAttribute('width'),hh=+h.getAttribute('height');const mw=48/sx,mh=48/sy;let ch=0;
    if(w<mw){x-=(mw-w)/2;w=mw;ch=1}if(hh<mh){y-=(mh-hh)/2;hh=mh;ch=1}if(!ch)continue;
    h.setAttribute('x',x.toFixed(2));h.setAttribute('y',y.toFixed(2));h.setAttribute('width',w.toFixed(2));h.setAttribute('height',hh.toFixed(2));
    const r=h.getBoundingClientRect();let dx=0,dy=0;if(r.bottom>B.bottom)dy=-(r.bottom-B.bottom)/sy;if(r.top+dy*sy<B.top)dy=(B.top-r.top)/sy;
    if(r.right>B.right)dx=-(r.right-B.right)/sx;if(r.left+dx*sx<B.left)dx=(B.left-r.left)/sx;
    if(dx||dy){h.setAttribute('x',(x+dx).toFixed(2));h.setAttribute('y',(y+dy).toFixed(2))}}}
function drawPanels(){const f=[],pl=[];
  REGBOX.forEach((b,r)=>{f.push('<g data-reg="'+r+'"><rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" rx="22" fill="#f0dfb2" fill-opacity=".93" stroke="#6b4a1c" stroke-width="4"/></g>');
    const nm=REG[r].replace(/^The /,''),fs=Math.max(38,Math.ceil(16*1000/(UI.bs||360)));
    pl.push('<text class="regname" x="'+b.lab[0]+'" y="'+Math.round(b.lab[1]+fs*.34)+'" text-anchor="middle" font-family="'+TBKit.fonts.display+'" font-weight="700" font-size="'+fs+'" fill="#3a1a0c">'+esc(nm)+'</text>')});
  f.push('<rect x="98" y="'+COURT+'" width="804" height="150" rx="22" fill="#2a1712" fill-opacity=".9" stroke="#6b4a1c" stroke-width="4" pointer-events="none"/>');
  f.push('<g class="regplates" pointer-events="none">'+pl.join('')+'</g>');
  MAP.pan.innerHTML=f.join('')}
function relayoutSlots(){const m=MAP.m;if(!m)return;const n=G.np;
  // the cards belong to the region, not to its first Location: they get a layer of their own
  const lay=document.createElementNS('http://www.w3.org/2000/svg','g');lay.setAttribute('class','tbx-slots');m.el.insertBefore(lay,m.el.querySelector('.tb-m-locs').nextSibling);
  for(let r=0;r<3;r++){const a=LOCID[2*r],b=LOCID[2*r+1],pa=m.locPos(a);
    for(let s=0;s<n;s++){const el=m.slotEl(a,s),el2=m.slotEl(b,s);if(el2)el2.style.display='none';if(!el)continue;const k=CARDH/slotH();
      lay.appendChild(el);el.setAttribute('transform','translate('+Math.round(seatX(s)-slotW()*k/2)+' '+cardY(r)+') scale('+k.toFixed(3)+')');
      el.setAttribute('data-reg',r);el.style.cursor='pointer'}
    const g=m.locEl(a),lf=g&&(g._fx=g.querySelector('.tb-lfx'));if(lf){lay.appendChild(lf);lf.setAttribute('transform','translate(500 '+(cardY(r)+60)+')')}}}   // the Clash flash lies in the cards' layer: inside the location it stretched that button across the region
function mapTap(id,info){if(!G||!UI.started)return;
  if(UI.card&&UI.card.kind!=='pass'&&UI.card.kind!=='tip'){const c0=UI.card,fresh=c0._at&&Date.now()-c0._at<600;if(bfSkip()&&fresh&&info&&info.seat!=null){const rr=regOfLoc(LOCID.indexOf(id));setTimeout(()=>{if(G&&!UI.card&&rr!=null&&!isNaN(rr))regionTap(rr)},120)}return}   // F16b: a tap that lands as a narration pops up is queued, not dropped
  if(UI.pop){closePop(true)}
  if(id==='throne'){if(document.documentElement.classList.contains('bf-w'))openPop('kingdom');return}   // phones: the Kingdom sheet opens only from its own chips (#cstrip), never from a stray tap on the map
  const l=LOCID.indexOf(id);if(l<0)return;
  if(info&&info.seat!=null){regionTap(regOfLoc(l));return}
  locTap(l)}
// ---------------------------------------------------------------- slot content from the (stripped) view
const ownerOf=id=>id<0?-id-1:(id/100)|0;
// while the 'cards flip' line is up the lane shows exactly the cards it names (the engine may already be a step ahead)
const flipNow=r=>{const c=UI.card,x=c&&c.kind==='news'&&c.items&&c.items[0];return x&&x.flip&&x.m.r===r?x.vals:null};
// the picture of the seat's strongest face-up card in this region (its art key), or undefined
function strongestImg(R,s){let best=null,bs=-1;for(const id of R.up)if(ownerOf(id)===s){const v=TB.cardInfo(G,id).strength;if(v>bs){bs=v;best=id}}return best==null?undefined:cardSpec(best).img}
function slotState(V,r,s){const R=V.reg[r],fv=flipNow(r);if(fv&&fv[s]&&fv[s].length)return {count:fv[s].length,value:fv[s].reduce((a,b)=>a+b,0),faceDown:false,img:strongestImg(R,s)};const up=R.up.filter(id=>ownerOf(id)===s),down=R.down.filter(id=>ownerOf(id)===s);
  const live=G.clash&&G.clash.r===r&&['day','night'].includes(G.step)?preview(V):null,rs=live?null:UI.clashRes[r];
  if(up.length){let tot=0;for(const id of up)tot+=TB.cardInfo(G,id).strength;const T=live?live.tot:rs&&rs.tot;if(T&&T[s]!=null)tot=T[s];const st={count:up.length,value:tot,faceDown:false,img:strongestImg(R,s)};
    if(rs&&rs.winner!=null){if(rs.winner===s)st.winner=true;else if(rs.winner>=0)st.loser=true}return st}
  if(down.length){const st={count:down.length,faceDown:true};const mine=down.find(id=>id>=0);if(mine!=null&&s===vs()){st.card=cardSpec(mine);st.mineId=mine}return st}
  return null}
function renderMap(){if(!G||!UI.started)return;const wrap=$('#mapwrap');if(!wrap)return;
  const sig=G.pl.map(p=>p.fac).join()+'|'+(UI.phone?1:0)+(G.map||'');
  if(!MAP.m||MAP.sig!==sig||UI.mapReset){buildMap();UI.mapReset=false}
  const m=MAP.m,V=UI.V;if(MAP.pbs!==UI.bs){MAP.pbs=UI.bs;drawPanels()}
  MAP._rn='';syncRound();
  // influence
  for(let s=0;s<G.np;s++){const v=G.pl[s].inf;if(m.influence(s)!==v){const p=ANIM&&!UI.noAnim?m.setInfluence(s,v):m.setInfluence(s,v,{immediate:true});if(ANIM&&p&&p.then){UI.busy=true;p.then(()=>{UI.busy=false})}}}
  // heralds (public). unplaced = at court (dimmed)
  for(let s=0;s<G.np;s++){const l=G.pl[s].herald,id=l>=0?LOCID[l]:'throne';const el=m.el.querySelector('.tb-herald[data-seat="'+s+'"]');
    if(MAP.heraldAt[s]!==id){const from=MAP.heraldAt[s];MAP.heraldAt[s]=id;
      if(ANIM&&from&&id!=='throne'&&from!==id&&!UI.noAnim){m.moveHerald(s,id,{hop:800})}else m.setHerald(s,id)}
    if(el)el.style.opacity=l>=0?'1':'.5'}
  // card slots
  let sig2='';const ss=[];for(let r=0;r<3;r++)for(let s=0;s<G.np;s++){const st=slotState(V,r,s);ss.push([r,s,st]);sig2+=JSON.stringify(st)+'|'}
  sig2+=JSON.stringify(UI.clashRes);
  if(sig2!==MAP.slotSig||MAP.slotDirty){MAP.slotSig=sig2;MAP.slotDirty=false;
    const first=!MAP.slotPrev;MAP.slotPrev=MAP.slotPrev||{};
    for(const [r,s,st] of ss){const a=LOCID[2*r];const key=r+'|'+s,js=JSON.stringify(st);if(!first&&MAP.slotPrev[key]!==js&&typeof bfSlot==='function'){try{bfSlot(r,s,MAP.slotPrev[key]?JSON.parse(MAP.slotPrev[key]):null,st)}catch(e){}}const was=MAP.slotPrev[key];MAP.slotPrev[key]=js;m.setSlot(a,s,st);const el=m.slotEl(a,s);if(was&&st&&!st.faceDown&&/"faceDown":true/.test(was)&&!first&&ANIM&&!UI.noAnim&&!UI.reduce){const cd=el&&el.querySelector('.tb-slotcard');if(cd&&cd.animate){cd.style.transformBox='fill-box';cd.style.transformOrigin='50% 50%';cd.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:600,easing:'ease-out'})}}if(el){if(st&&st.mineId!=null){el.setAttribute('data-owner',s);el.setAttribute('data-up','1')}else{el.removeAttribute('data-owner');el.removeAttribute('data-up')}}}}
  drawOverlay();applyHl()}
// painted ring of the strength seal (warm or cool) once its file loaded, else null (the flat pill stays); the middle is always the seat's own colour
function sealOf(seat){const c=fcol(seat)||'';const m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return null;const n=parseInt(m[1],16),r=n>>16&255,g=n>>8&255,b=n&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx-mn<30)return null;
  let h=mx===r?60*(((g-b)/(mx-mn))%6):mx===g?60*((b-r)/(mx-mn)+2):60*((r-g)/(mx-mn)+4);if(h<0)h+=360;
  const k=h<70||h>=330?'red':'green';return typeof TBP!=='undefined'&&TBP.tok[k]?k:null}
// the one Supporter piece: a wooden pawn in the seat's colour with its number (board, player strip and sheets all draw this shape)
const PAWN='M0 -46C13 -46 21 -37 21 -26C21 -18 17 -12 11 -8C24 2 32 20 34 40H-34C-32 20 -24 2 -11 -8C-17 -12 -21 -18 -21 -26C-21 -37 -13 -46 0 -46Z';
function pawnSVG(col,n,px){return '<svg class="pawn" width="'+px+'" height="'+px+'" viewBox="-44 -50 88 94" aria-hidden="true"><path d="'+PAWN+'" fill="'+col+'" stroke="#fff3c4" stroke-width="5"/>'+(n==null?'':'<text y="32" text-anchor="middle" font-family="'+TBKit.fonts.display+'" font-weight="700" style="font-size:40px!important" fill="#fff">'+n+'</text>')+'</svg>'}
function drawOverlay(){const ov=MAP.ov,m=MAP.m;if(!ov||!m)return;const V=UI.V,f=[],F=TBKit.fonts.display,fs=Math.max(36,Math.ceil((UI.phone?14.5:16.5)*1000/(UI.bs||360)));
  for(let l=0;l<6;l++){const p=m.locPos(LOCID[l]),inf=DD.LOCS[LK(l)][2],side=l%2?1:-1;
    // what the Location pays: a gold Influence coin on its outer shoulder
    f.push('<g transform="translate('+(p.x+side*52)+' '+(p.y-36)+')"><circle r="34" fill="#f0c860" stroke="#4a3208" stroke-width="4"/><text y="'+Math.round(fs*.36)+'" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="'+fs+'" fill="#2a1608">+'+inf+'</text></g>');
    // the Favour disc waits on its Location until somebody takes it
    if(LK(l)===2&&V.fav.h<0&&taught('favour'))f.push('<g transform="translate('+(p.x+54)+' '+(p.y-36)+') scale(3.2)"><circle r="10.5" fill="#7c1b2c" stroke="#fff3c4" stroke-width="1.4"/><path d="M0 -7.5 L2.1 -2.2 7.5 -2.2 3.2 1.4 4.8 6.6 0 3.4 -4.8 6.6 -3.2 1.4 -7.5 -2.2 -2.1 -2.2Z" fill="#ffd86a"/></g>');
    const kl=V.loc[l].kc.length;if(kl)f.push('<g transform="translate('+(p.x+side*52)+' '+(p.y+26)+')"><rect x="-22" y="-24" width="44" height="48" rx="7" fill="#f0dfb2" stroke="#4a3208" stroke-width="4"/><text y="'+Math.round(fs*.36)+'" text-anchor="middle" font-size="'+fs+'" font-weight="700" fill="#3a1a0c" font-family="'+F+'">K</text></g>');
    const w=LOCN[LK(l)].split(' '),lines=w.length>1?[w[0],w.slice(1).join(' ')]:w;
    f.push('<g class="locname">'+lines.map((t,i)=>'<text x="'+p.x+'" y="'+Math.round(p.y+58-(fs-36)*.6+fs*.76+i*fs*.92)+'" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="'+Math.min(fs,Math.floor(180/(Math.max(...lines.map(x=>x.length))*.66)))+'" fill="#3a1a0c">'+esc(t)+'</text>').join('')+'</g>')}   // a long name is set narrower: it stays on its region and clear of the pawns
  // fight order: a flag beside the region's name
  for(let r=0;r<3;r++){let ci=V.cord?V.cord.indexOf(r):-1;const oi=(UI.ord||[]).indexOf(r);if(oi>=0&&G.q&&G.q.kind==='clashOrder')ci=oi;
    if(ci>=0){const done=V.reg[r].done,cur=V.clash&&V.clash.r===r;
      f.push('<g transform="translate('+(500-REG[r].replace(/^The /,'').length*Math.max(38,fs)*.33-36)+' '+(LANE[r]+26)+')"><path d="M-26 -23H26V16L0 26L-26 16Z" fill="'+(cur?'#f0c860':done?'#5a5048':'#7c1b2c')+'" stroke="#3a1a0c" stroke-width="3"/><text y="'+Math.round(fs*.32)+'" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="'+fs+'" fill="'+(cur?'#2b1808':'#fff')+'">'+(ci+1)+'</text></g>')}
    for(let s=0;s<G.np;s++){const sp=V.pl[s].supp,cnt=sp.r[r]+sp.x[r];if(!cnt)continue;
      f.push('<g class="tbx-sup" data-seat="'+s+'" transform="translate('+Math.round(seatX(s)+(G.np>2?48:80))+' '+(cardY(r)+66)+')"><path d="'+PAWN+'" fill="'+fcol(s)+'" stroke="#fff3c4" stroke-width="5"/><text y="32" text-anchor="middle" font-size="'+fs+'" font-weight="700" fill="#fff" font-family="'+F+'">'+cnt+'</text></g>')}}
  // solo: a Briar beside the region's name (the Thorns work here), and the tier on the back of each face-down card of the Bramble (3 gold, 2 silver, 1 bronze pips)
  if(V.sim)for(let r=0;r<3;r++){if(V.sim.briar[r])f.push('<g class="briar" data-a="rival" data-s="'+V.sim.s+'" pointer-events="all" transform="translate('+Math.round(500+REG[r].replace(/^The /,'').length*Math.max(38,fs)*.33+40)+' '+(LANE[r]+22)+')"><circle r="27" fill="#4e5f22" stroke="#fff3c4" stroke-width="4"/><path d="M-17 11C-7 -13 8 13 17 -11M-9 1L-14 -9M0 0L3 -13M8 2L12 13" fill="none" stroke="#f3eec4" stroke-width="5" stroke-linecap="round"/></g>');
    const mineS=id=>ownerOf(id)===V.sim.s,t=V.reg[r].down.some(mineS)&&!V.reg[r].up.some(mineS)?V.sim.tiers.down[r][0]:0;
    if(t)f.push('<g class="tier" transform="translate('+Math.round(seatX(V.sim.s))+' '+(cardY(r)+24)+')">'+Array.from({length:t},(_,i)=>'<circle cx="'+((i-(t-1)/2)*25)+'" r="11" fill="'+['','#c07a3a','#dfe3e6','#ffcf4a'][t]+'" stroke="#1f1408" stroke-width="4"/>').join('')+'</g>')}
  xOverlay(f,m,V,fs,F);
  regionChips(f);
  // steady rings round what the rivals changed since my last move
  {const K=rivalMarks(),ring=(x,y,w,h,s,rx)=>{for(const [c,k] of [[fcol(s),9],['#fff3c4',16]])f.unshift('<rect class="tb-mark" pointer-events="none" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="none" stroke="'+c+'" stroke-width="'+k+'"/>')};
    for(const [l,s] of K.loc){const p=m.locPos(LOCID[l]);ring(p.x-52,p.y-52,104,104,s,52)}
    for(const [r,s] of K.slot){const w=slotW()*CARDH/slotH();ring(Math.round(seatX(s)-w/2-9),cardY(r)-9,Math.round(w+18),CARDH+18,s,14)}}
  ov.innerHTML=f.join('');supFly();evMark();if(window.TB3K)TB3K.sync()}
// Supporters walk from their owner's mat to the region
function supFly(){const now={},V=UI.V;for(let r=0;r<3;r++)for(let s=0;s<G.np;s++)now[r+'|'+s]=V.pl[s].supp.r[r]+V.pl[s].supp.x[r];const was=MAP.supPrev;MAP.supPrev=now;if(!was||!ANIM||UI.noAnim||typeof flyEl!=='function')return;
  for(const k in now)if(now[k]>(was[k]||0)){const [r,s]=k.split('|').map(Number),from=typeof seatEl==='function'&&seatEl(s);if(!from)continue;const f=from.getBoundingClientRect(),p=mapToClient(seatX(s)+(G.np>2?48:80),cardY(r)+66);flyEl(pawnSVG(fcol(s),now[k]-(was[k]||0),36),{left:f.left+f.width/2-18,top:f.top+f.height/2-18,width:36,height:36},{left:p.x-18,top:p.y-18,width:36,height:36},{ms:900})}}
// the caption's place lights up on the board: the region that fights, or the region / Location the line names
function evMark(){const m=MAP.m,c=UI.card;if(!m||!MAP.pan)return;let r=-1,l=-1;if(c&&c.kind==='event'&&c.ev.t==='clash')r=c.ev.r;else if(c&&c.kind==='news'&&c.items&&c.items[0]){const t=c.items[0].text||'';l=LOCN.findIndex(n=>t.indexOf(n)>=0);if(l>=0&&G.map)l=G.map.indexOf(l);if(l<0)r=REG.findIndex(n=>t.indexOf(n.replace(/^The /,''))>=0)}
  for(let i=0;i<6;i++){const g=m.locEl(LOCID[i]);if(g)g.classList.toggle('ev',i===l)}
  MAP.pan.querySelectorAll('[data-reg]').forEach(g=>g.classList.toggle('ev',+g.getAttribute('data-reg')===r))}
function setHl(ids,regs,rec){MAP.hl=ids||[];MAP.hlR=regs||[];MAP.rec=rec||{};applyHl()}
function applyHl(){const m=MAP.m;if(!m)return;const sel=null;m.highlight(MAP.hl.map(l=>LOCID[l]));m.select(sel);
  for(let l=0;l<6;l++){const g=m.locEl(LOCID[l]);if(g){const on=MAP.hl.includes(l);g.classList.toggle('glow',on);g.classList.toggle('rec',on&&MAP.rec.loc===l)}}
  if(MAP.pan)MAP.pan.querySelectorAll('[data-reg]').forEach(g=>{const r=+g.getAttribute('data-reg');const on=(MAP.hlR||[]).includes(r);g.classList.toggle('rglow',on);g.classList.toggle('rrec',on&&MAP.rec.reg===r)});
  drawSelName();if(window.TB3K)TB3K.sync()}
function drawSelName(){}
// brief flourish when the region's cards are flipped (kit reveal on the region's slots)
function mapReveal(ev){if(!MAP.m||!ANIM)return Promise.resolve();const a=LOCID[2*ev.r];const ents=ev.parts.filter(s=>ev.cardsF&&ev.cardsF[s]&&ev.cardsF[s].length).map(s=>{const ids=ev.cardsF[s];let tot=0;for(const id of ids)tot+=TB.cardInfo(G,id).strength;return {seat:s,value:tot,winner:ev.winner===s}});
  if(!ents.length)return Promise.resolve();try{return MAP.m.revealSlots(a,ents,{stagger:140}).catch(()=>{})}catch(e){return Promise.resolve()}}
function mapResetReveal(r){try{MAP.m&&MAP.m.resetReveal(LOCID[2*r])}catch(e){}MAP.slotDirty=true}
// strength chips per region: what you know of each side (your hidden cards, revealed cards, Supporters; a rival's hidden card is "?"),
// the live preview during a Clash, and the final totals (crown = winner) once it is fought
function regionChips(f){MAP.pills=[[],[],[]];if(!G||!UI.V||G.phase==='setup')return;const V=UI.V,me=vs();const live=G.clash&&['day','night','tally'].includes(G.step)?preview(V):null;
  for(let r=0;r<3;r++){const R=V.reg[r];const res=live&&live.r===r&&G.step!=='tally'?null:UI.clashRes[r];const anySup=V.pl.some(p=>p.supp.r[r]);if(!R.down.length&&!R.up.length&&!anySup&&!res)continue;if(R.done&&!res&&!flipNow(r))continue;
    const seats=youFirst(V.pl.map(p=>p.seat));const pills=MAP.pills[r]=[];
    const fv=flipNow(r);
    for(const s of seats){let txt,win=false;
      if(fv){if(fv[s])txt=String(fv[s].reduce((a,b)=>a+b,0)+V.pl[s].supp.r[r]);else continue}else
      if(res&&res.tot&&res.tot[s]!=null){txt=String(res.tot[s]);win=res.winner===s}
      else if(live&&live.r===r&&live.tot[s]!=null){txt=String(live.tot[s]);win=live.win.length===1&&live.win[0]===s}
      else{let known=0,unk=0;for(const id of R.up)if(ownerOf(id)===s&&!R.took.includes(id))known+=TB.cardInfo(G,id).strength;for(const id of R.down)if(ownerOf(id)===s){if(id>=0)known+=TB.cardInfo(G,id).strength;else unk++}
        const sp=V.pl[s].supp.r[r]*(G.rm&&G.rm.masonry&&G.rm.masonry.includes(s)?2:1)+(G.x&&G.x.crew?TB.x.shipStr(s,r):0);if(!unk&&!known&&!sp)continue;txt=unk?'?'+(known+sp?'+'+(known+sp):''):String(known+sp)}
      pills.push({s,txt,win})}
    // each side's total sits under its own card, in the same round seal everywhere
    const fs=Math.max(44,Math.ceil(17*1000/(UI.bs||360))),R0=40;
    f.push('<g class="rchip" data-reg="'+r+'">'+pills.map(p=>{const w=Math.max(R0*2,p.txt.length*fs*.6+30),tc=sealOf(p.s),seal=tc&&p.txt.length<=2;
      return '<g transform="translate('+Math.round(seatX(p.s))+' '+sumY(r)+')">'+(seal?'<image href="media/token-strength-'+tc+'.webp" x="'+-R0+'" y="'+-R0+'" width="'+R0*2+'" height="'+R0*2+'"/><circle r="29" fill="'+fcol(p.s)+'"/>':'<rect x="'+-w/2+'" y="-34" width="'+w+'" height="68" rx="34" fill="'+fcol(p.s)+'" stroke="#fff3c4" stroke-width="4"/>')+
        (p.win?(seal?'<circle r="'+(R0+1)+'"':'<rect x="'+(-w/2-3)+'" y="-37" width="'+(w+6)+'" height="74" rx="37"')+' fill="none" stroke="#ffd24a" stroke-width="8"/>':'')+
        '<text y="'+Math.round(fs*.35)+'" text-anchor="middle" font-family="'+TBKit.fonts.display+'" font-weight="700" font-size="'+fs+'" fill="#fff" stroke="#000" stroke-opacity=".55" stroke-width="4" paint-order="stroke">'+esc(p.txt)+'</text></g>'}).join('')+'</g>')}}
// the court row of the board: two tiles that open the Councils sheet and your Tactics
function renderCouncils(){const el=$('#cstrip');if(!el)return;const V=UI.V;if(!V||!G){el.innerHTML='';return}const me=vs();
  const n=DD.COUNCILS.reduce((a,c)=>a+V.council[c].length,0);const all='<button class="cs-c cs-f" data-a="road4" aria-label="Councils and Favour"><b>Councils</b><span>'+(n?n+(n>1?' cards':' card'):'empty')+'</span></button>';
  let tac='';if(me>=0){const P=V.pl[me];const left=P.tac.filter(t=>!t.ex&&!t.burn).length;tac='<button class="cs-c cs-t" data-a="rival" data-s="'+me+'" aria-label="Your Tactics"><b>Tactics</b><span>'+left+' left</span></button>'}
  const h=(taught('council')?all:'')+(taught('tactic')?tac:'');if(el._h!==h){el._h=h;el.innerHTML=h}}
// ?look=3d: the kingdom as a landscape (kingdom3d.js, a trial, off by default). One extra file, fetched only then; no WebGL, no file: this map stays
(function(){if(new URLSearchParams(location.search).get('look')!=='3d')return;try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return;const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){return}
  addEventListener('load',()=>{const s=document.createElement('script');s.src='models/kingdom3d.js?v=@K3@';s.async=true;document.head.appendChild(s)})})();

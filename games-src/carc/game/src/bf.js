// ---------- Board-first UI: the valley is the screen. Tap glowing squares, tap the tile to turn it, tap glowing spots for followers. ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PCOL=['#c8372d','#2d62b8','#e2ae22','#3b8a45','#34323b','#a064c0'];
const MINC=30,MAXC=118;// cell size in screen pixels
// the added boxes of the "More players and boxes" page, one row each: k switch in G.ex (r:1 = a house rule in G.rules instead), pic picture in xpSvg, n name, t text, l label on the start card, h:1 = not offered yet (the switch works, the row is not shown)
const XPBOX=[
  {k:'kr',pic:'crown',n:'Crown and outlaw',t:'5 tiles. The biggest town and the longest road pay at the end.',l:'Crown'},
  {k:'wy',pic:'wyrm',n:'The wyrm and the lady',t:'30 tiles. A wyrm eats followers. A sprite guards one.',l:'Wyrm'},
  {k:'tw',pic:'tower',n:'Watch towers',t:'18 tiles. Build towers and take prisoners.',l:'Towers'},
  {k:'ab',pic:'abbey',n:'Abbeys and reeves',t:'12 tiles. An abbey for the holes. Reeve, cart, granary.',l:'Abbeys'},
  {k:'sp',pic:'bridge',n:'Bridges, keeps and bazaars',t:'12 tiles. Bridge a field, turn small towns into keeps, bid for tiles.',l:'Bridges'},
  {k:'hi',pic:'sheep',n:'Hills, flocks and vineyards',t:'18 tiles. A shepherd gathers sheep. Hills win ties.',l:'Hills'},
  {k:'ci',pic:'circus',n:'Circus and acrobats',t:'20 tiles. Followers near the tent score. Stack acrobats.',l:'Circus'},
  {k:'sg',pic:'camp',n:'Besieged towns',t:'4 tiles. These towns pay half, but their farmers double.',l:'Sieges'},
  {k:'sk',pic:'camp',n:'Camps',t:'6 more tiles for besieged towns.',l:'Camps'},
  {k:'sh',pic:'shrine',n:'Shrines',t:'5 tiles. A shrine and a priory race for the points.',l:'Shrines'},
  {k:'fe',pic:'firework',n:'Festival',t:'10 tiles. Take any figure of yours back home.',l:'Festival'},
  {k:'cs',pic:'sign',n:'Field signs',t:'6 tiles. All players add a follower, or all take one home.',l:'Signs'},
  {k:'c2',pic:'sign',n:'More field signs',t:'6 more tiles with signs.',l:'More signs'},
  {k:'ph',pic:'shadow',n:'Shadow helper',t:'A second follower on the same turn.',l:'Shadow'},
  {k:'lb',pic:'house',n:'Little buildings',t:'Houses that make a tile worth 1 more.',l:'Houses'},
  {k:'go',pic:'gold',n:'Gold',t:'8 tiles, 16 bars. Finish something to take its gold.',l:'Gold'},
  {k:'fl',pic:'glider',n:'Gliders',t:'8 tiles. A follower flies up to three tiles.',l:'Gliders'},
  {k:'nobid',pic:'coins',n:'Bazaar without bidding',t:'With bridges: everyone just takes a tile in turn.',l:'no bidding',r:1},
  {k:'bigbl',pic:'minitower',n:'Unequal houses',t:'With little buildings: tower 3, house 2, shed 1.',l:'big houses',r:1},
  {k:'mg',pic:'mage',n:'Mage and witch',t:'8 tiles. One lifts a road or town, one halves it.',l:'Mage'},
  {k:'wr',pic:'rose',n:'Wind roses',t:'6 tiles. The right quarter of the map pays 3.',l:'Roses'},
  {k:'nofield',pic:'meeple',n:'No farmers',t:'An easier first game: nobody lies in the fields.',l:'no farmers',r:1},
  {k:'rb',pic:'robber',n:'Robbers',t:'8 tiles. A robber takes half of a rival\'s next points.',l:'Robbers'},
  {k:'ms',pic:'letter',n:'Messages',t:'Two score markers. You choose which one moves; a stop on 5 or 0 brings a message.',l:'Messages'},
  {k:'sc',pic:'teacher',n:'Schoolhouse',t:'2 school tiles. Finish a school road and the teacher scores with you.',l:'School'},
  {k:'fr',pic:'ferry',n:'Ferries',t:'8 lake tiles. A ferry joins two roads, and can move.',l:'Ferries'},
  {k:'tr',pic:'fruit1',n:'Orchards',t:'6 tree tiles. Pick fruit, then sell different kinds.',l:'Orchards'},
  {k:'ri',pic:'fork',n:'Peasant risings',t:'9 of 12 tiles. Unprotected followers may be chased home.',l:'Risings'},
  {k:'si',pic:'signpost',n:'Way markers',t:'12 tiles. A road that obeys the signs pays more.',l:'Signposts'},
  {k:'lo',pic:'lookout',n:'Lookout towers',t:'12 tiles. Finish the road or town and score the view.',l:'Lookouts'},
  {k:'mo',pic:'abbey2',n:'Great abbeys',t:'6 abbeys in place of the priories. Monk or abbot?',l:'Great abbeys'},
  {k:'m2',pic:'abbey2',n:'Pilgrim abbeys',t:'6 more abbeys. Works alone or with the great ones.',l:'Pilgrim abbeys'},
  {k:'tu',pic:'tunnel',n:'Tunnels',t:'4 tiles. Two of your tokens join two tunnel mouths.',l:'Tunnels'},
  {k:'r2',pic:'river2',n:'Second river',t:'12 tiles. A river that forks, with a fire hill at its end.',l:'Second river'},
  {k:'r3',pic:'river2',n:'Third river',t:'A new spring, a river tile and 10 land tiles.',l:'Third river'},
  {k:'gi',pic:'giftbox',n:'Gifts',t:'25 cards. Help a rival’s road or town and get a gift.',l:'Gifts'},
  {k:'pl',pic:'rat',n:'The fever',t:'6 outbreak tiles. The fever spreads by one tile each turn.',l:'Fever'},
  {k:'sl',pic:'sling',n:'The fair and the sling',t:'12 fair tiles. After each, everybody throws once.',l:'Fair'},
  {k:'da',pic:'hall',n:'City festival',t:'3 tiles. A hall and two churches bring 3 more.',l:'City hall'},
  {k:'be',pic:'chip',n:'Wagers',t:'10 tiles. Bet on the size of a road or town.',l:'Wagers'},
  {k:'hf',pic:'half',n:'Half tiles',t:'Three triangles each. Lay one instead of drawing.',l:'Half tiles'},
  {k:'gh',pic:'ghost',n:'Fog and ghosts',t:'60 tiles and a start of its own. Fog sends ghosts to followers; guards fear nothing.',l:'Fog and ghosts'},
  {k:'mp',pic:'sheet',n:'Country map',t:'Eleven maps to choose from: squares, printed towns and links over the border.',l:'Country map'},
  {k:'mk',pic:'mapchip',n:'Map markers',t:'30 markers for a country map. Points at once, and a rule of its own on each map.',l:'Map markers'},
  {k:'wf',pic:'wheel',n:'Wheel of luck',t:'A big wheel starts the map. 72 tiles of its own, 19 make the hog walk.',l:'Wheel'},
  {k:'cp',pic:'overseer',n:'The walled capital',t:'A city of 12 tiles starts the map. Helpers wait inside.',l:'Capital'},
  {k:'fm',pic:'market',n:'The market city',t:'Four double tiles start the map. Their roads lead to four trades.',l:'Market city'},
  {k:'tl',pic:'toll',n:'Toll houses',t:'10 tiles. A house at a crossroads takes toll from finished roads.',l:'Toll houses'},
  {k:'fa',pic:'stall',n:'Fair tiles',t:'10 tiles, one a year. No rules of their own.',l:'Fair tiles'},
  {k:'px',pic:'arcade',n:'The arcade',t:'1 tile. Swap two followers, or a town bonus at the end.',l:'Arcade'},
  {k:'cz',pic:'shrine',n:'Sixth shrine',t:'1 tile for shrines and sieges. Followers slip out more easily.',l:'Sixth shrine'},
  ];
// the printed village rules, for the picker on the Extras page
const VILS=[['Villages plain','Villages are normal squares.'],['One more tile','A tile laid on a village brings one more tile at once, once a turn.'],['2 points','A tile laid on a village costs 2 points.'],['Village roads','A finished road pays 2 more for each open village beside it.']];
const FIGICON={f:'meeple',big:'champ',bld:'mason',pig:'hog',abb:'abbot',may:'reeve',car:'cart',brn:'granary',shp:'shepherd',shw:'showmaster',ph:'shadow',grd:'guard'};
AIDELAY=Math.max(AIDELAY,950);   // rival steps are shown one at a time with a caption; tap the board to speed up
Object.assign(UI,{rot:0,deg:0,turn:-1,stepKey:'',user:false,hint:null,aiT:0,tl:{},mp:{},fxSeen:0,view:{s:.4,x:0,y:0},camp:null,first:false,moved:false,
  legal:[],rots:[],figs:[],ov:[],setup:{people:1,rivals:1,lv:'easy',river:true,ic:true,tb:true,abb:true,map:1},tween:0,overT:0,lastKey:null,humanTurns:0});
try{UI.first=localStorage.getItem('rv_seen')!=='1';UI.speed=localStorage.getItem('rv_fast')==='1'?3:1}catch(e){}
const human=()=>G&&G.pl.some(p=>p.human);
// Addendum 7: PLAY is clean; HINTS (top-bar toggle, off by default) turns on previews, badges, ratings and the bulb; the coached game always teaches
function hintsOn(){return !!(UI.coach||UI.tut||UI.hints||UI.stg)}
function setHints(on){UI.hints=!!on;try{localStorage.setItem('rv_hints',on?'1':'0')}catch(e){}document.documentElement.classList.toggle('hints',hintsOn());const b=$('#hintsbtn');if(b){b.setAttribute('aria-pressed',String(!!on));b.querySelector('span').textContent=on?'Hints on':'Hints'}if(G){UI.pvc={};render()}}
const myTurn=step=>{if(!G||G.over||!G.cur||UI.show)return false;const s=sideToAct();return s>=0&&P(s).human&&(!step||G.step===step)};
const seatName=p=>p.human&&G.pl.filter(q=>q.human).length===1?'You':p.nm;
function say(t,tn,rc){const el=$('#status');const p=UI.step&&!myTurn()?P(UI.step.p):G&&G.cur&&!G.over?P(sideToAct()):null;el.style.setProperty('--c',p?PCOL[p.i]:'#e0a83a');
  el.innerHTML=(tn?`<b class="tn">${p?fi('meeple',p.i):'<i class="tdot"></i>'}${esc(tn)}</b>`:'')+`<span class="ins">${esc(t)}</span>`+(rc?`<span class="rc">${esc(rc)}</span>`:'');el.classList.toggle('mine',myTurn());if(UI.stg&&G)FG.dress(el);{const sr=$('#srlive'),tx=(tn&&!(UI.step&&!myTurn())?tn+'. ':'')+t;if(sr&&sr.textContent!==tx)sr.textContent=tx}if(G)try{spreadFigs();keepPops();layoutTags();layoutFlabs()}catch(e){}}
// rival steps: a short caption per step (what it drew, where it put it, what it claimed, what it scored), shown ~1.4 s each
function lastFig(){for(const e of G.log.slice(0,8)){const m=e.t.match(/^(.+?) (?:sets|puts) an? .*on the (\w+)\.$/);if(m)return {nm:m[1],ty:m[2],p:G.pl.findIndex(p=>p.nm===m[1])}}return null}
function readMs(t){return 4000+Math.ceil(String(t).split(/\s+/).length/10)*1000}
function capSet(t,ms,score,intro,step){UI.capQ=UI.capQ||[];ms=step?Math.round((ms||1500)/(UI.speed||1)):Math.max(readMs(t),ms||0);UI.capQ.push({t,ms,score:!!score,intro:!!intro});if(!UI.capCur)capNext()}
function capNext(){const n=(UI.capQ||[]).shift();clearTimeout(UI.capT);if(!n){UI.cap=null;UI.capCur=0;if(G)try{renderStatus()}catch(e){}return}
  UI.cap={t:n.t,score:n.score,intro:n.intro,until:Date.now()+n.ms};UI.capCur=1;if(G&&G.cur)try{renderStatus()}catch(e){}UI.capT=setTimeout(capNext,n.ms)}
function capRemain(){if(!UI.capCur)return 0;return Math.max(0,(UI.cap?UI.cap.until-Date.now():0)+(UI.capQ||[]).reduce((a,q)=>a+q.ms,0))}
function capNow(){return UI.cap&&Date.now()<UI.cap.until?UI.cap.t:''}
const FEATW={C:'town',R:'road',M:'priory',F:'field',G:'garden'},isRing=F=>!!F&&(F.ty==='M'||F.ty==='G');
function scoreCap(d,final){const F=G.fd[d.r];const ty=F?FEATW[F.ty]:'feature',n=F&&!isRing(F)?(F.tiles||[]).length:0;
  const ws=d.win&&d.win.length?d.win:[d.by||0],nm=ws.length>2?ws.length+' players':ws.length===2?(ws.some(i=>P(i).human)?'You both':'Both'):who(ws[0]);   // a shared score stays short
  if(d.extra==='sprite')return `${nm} +${d.pts}: the sprite`;
  if(d.extra==='wine')return `${nm} +${d.pts}: a wine`;
  {const x={mkisle:'the island',cart:'the cart square',treat:'a treat',flip:'the hidden tile',sight:'the road'}[d.extra];if(x)return `${nm} ${d.pts<0?'−'+-d.pts:'+'+d.pts}: ${x}`}
  {const x={wagon:'wagons',mint:'the mint',books:'books',vil:'a village'}[d.extra];if(x)return `${nm} ${d.pts<0?'−'+-d.pts:'+'+d.pts}: ${x}`}
  if(d.extra==='toll')return `${nm} +${d.pts}: toll, ${[d.n?d.n+' picture'+(d.n>1?'s':''):'',d.tn?d.tn+' group'+(d.tn>1?'s':'')+' of travellers':''].filter(Boolean).join(' and ')}`;
  if(d.extra==='mk')return `${nm} +${d.pts}: a marker`;
  if(d.extra==='rob')return `${nm} +${d.pts}: the robber`;
  if(d.extra==='fruit'||d.extra==='sell')return `${nm} +${d.pts}: fruit`;
  if(d.extra==='teach')return `${nm} +${d.pts}: the teacher`;
  if(d.extra==='flock')return `${nm} +${d.pts}: the flock`;
  if(d.extra==='show')return `${nm} +${d.pts}: the showmaster`;
  if(d.extra==='pyr')return `${nm} +${d.pts}: the acrobats`;
  if(d.rose)return `${nm} +${d.pts}: the wind rose`;
  const why=F&&F.ty==='F'?`field, ${d.n||d.pts/3|0} town${(d.n||d.pts/3|0)===1?'':'s'}`:isRing(F)&&ghName(F)?ghName(F):isRing(F)?d.early?'abbot called home':(d.pts>=9?'full ':'unfinished ')+ty:`${final?'unfinished ':'finished '}${ty}, ${n} tile${n===1?'':'s'}${F&&F.ty==='C'&&F.pen?`, ${F.pen} banner${F.pen>1?'s':''}`:''}`;
  return `${nm} ${d.pts<0?'−'+-d.pts:'+'+d.pts}: ${why}`}
// ---------- view: world units are 100 per tile; the world div is translated and scaled ----------
const boardEl=()=>$('#board');
function measure(){const r=boardEl().getBoundingClientRect();return {W:r.width,H:r.height,L:r.left,T:r.top}}
function setView(v){UI.view=v;applyView()}
function applyView(){const v=UI.view,w=$('#world');w.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.s})`;boardEl().style.setProperty('--sc',v.s);placeOverlay()}
function toScreen(wx,wy){return [wx*UI.view.s+UI.view.x,wy*UI.view.s+UI.view.y]}
function tweenView(to,ms){cancelAnimationFrame(UI.tween);UI.tw=false;UI.twTo=to;const a=Object.assign({},UI.view);if(!ms||UI.reduce){setView(to);return}UI.tw=true;const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);setView({s:a.s+(to.s-a.s)*e,x:a.x+(to.x-a.x)*e,y:a.y+(to.y-a.y)*e});if(k<1)UI.tween=requestAnimationFrame(step);else{UI.tw=false;UI.twTo=null;ensureGlowVisible();figShow()}};UI.tween=requestAnimationFrame(step)}
// the places round the valley stay within one look of the order line: laptop 600 px, phone 340 px (law 1). Smaller tiles first, down to cmin
function reachCell(c,cmin,x0,y0,x1,y1){const m=measure(),R=PHONE()?340:600;if(!plateTop()||!G)return c;const pl=plateTop()+30,by=m.H-botSafe()-6,P=[];
  for(const k of G.order){const [x,y]=unkey(k);for(let s=0;s<4;s++){const a=x+DX[s],b=y+DY[s];if(a>=x0&&a<=x1&&b>=y0&&b<=y1&&!G.tiles[key(a,b)])P.push([a,b])}}
  while(c>cmin&&P.some(([x,y])=>Math.hypot((x-(x0+x1)/2)*c+(PHONE()?50:80),by-(y1+.5-y)*c-pl)>R))c-=2;return Math.max(c,cmin)}
function focusView(cx,cy,cell){const m=measure(),s=cell/100,top=topSafe(),bot=botSafe();return {s,x:m.W/2-cx*100*s,y:top+(m.H-top-bot)/2-cy*100*s}}
function fitCells(cells,m){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const w=x1-x0+1,h=y1-y0+1,aw=m.W-14,ah=PHONE()?m.H-topSafe()-botSafe()-12:m.H-52,c0=Math.min(aw/w,ah/h);return {c:Math.max(MINC,Math.min(innerWidth>=1024?190:MAXC,c0)),fits:c0>=MINC,cx:(x0+x1+1)/2,cy:(y0+y1+1)/2,w,h}}
function viewFor(f,m){const s=f.c/100,t=topSafe(),bt=botSafe();return {s,x:m.W/2-f.cx*100*s,y:PHONE()?t+(m.H-t-bt)/2-f.cy*100*s:m.H/2+16-f.cy*100*s}}
function fitTarget(){const m=measure();if(!G.order.length)return {s:.4,x:0,y:0};{const pv=pcView()||mapPhView();if(pv)return pv}const last=unkey(G.cur&&G.cur.k||G.order[G.order.length-1]);
  const gl=UI.legal.map(g=>[g.x,g.y]);let f=fitCells(laidKeys().map(unkey).concat(gl),m);if(f.fits)return viewFor(f,m);
  f=fitCells(gl.concat([last]),m);return viewFor(f,m)}
function ensureGlowVisible(){if(!myTurn('place')||UI.tw||UI.user)return;if([...document.querySelectorAll('#world .glow')].some(g=>g.style.visibility!=='hidden'))return;
  const g=UI.legal.filter(q=>q.r===UI.rot);if(!g.length)return;const last=unkey(G.order[G.order.length-1]);g.sort((a,b)=>Math.hypot(a.x-last[0],a.y-last[1])-Math.hypot(b.x-last[0],b.y-last[1]));
  const m=measure();tweenView(viewFor({c:Math.max(MINC,UI.view.s*100),cx:g[0].x+.5,cy:g[0].y+.5},m),300)}
function refit(anim){if(!G||!G.order.length)return;UI.user=false;if(!anim)UI.free=1;try{tweenView(fitTarget(),anim?420:0)}finally{if(!anim)UI.free=0}}   // a loaded game or a new window size may zoom in: the old view means nothing there
function zoomTile(k,anim){const m=measure(),[x,y]=unkey(k),ph=PHONE();
  if(innerWidth>=1024){camSpot(x,y,anim?380:0);return}   // PC: same scale at a placement, a pan only when the tile is off screen (follower spots are screen-sized)
  const room=m.H-topSafe()-botSafe(),c=Math.min(Math.max(UI.view.s*100,Math.min(m.W*(ph?.64:.2),room*(ph?.55:.45),ph?270:220)),room-16);const v=focusView(x+.5,y+.5,c);if(plateTop()){const k=Math.min(c,room-BAR-16);v.s=k/100;v.x=m.W/2-(x+.5)*k;v.y=m.H-botSafe()-BAR-(y+1)*k}tweenView(v,anim?380:0)}   // phone: close up, or the follower spots cannot be told apart
// ---------- camera follow (W426): frame the spots near the last tile, zoom in on the chosen spot, ease back out, follow the rival ----------
const PHONE=()=>innerWidth<700,BAR=68;   // BAR: room for the buttons under the tile (placeBar)
// the order line lies on the tray (portrait and laptop); on a phone on its side it stays at the top. plateTop: its upper edge on the board, 0 = it is at the top
const SIDEWAYS=()=>matchMedia('(orientation:landscape) and (max-height:560px)').matches;
function plateTop(){if(SIDEWAYS())return 0;const s=$('#status'),h=$('#hand'),b=boardEl().getBoundingClientRect(),low=h&&getComputedStyle(h).position==='absolute'?h.offsetHeight+18:0;return b.height-low-(s&&s.offsetHeight||64)-8}
function topSafe(){if(plateTop())return 36;const s=$('#status'),b=boardEl();if(!s||!b||!s.offsetHeight)return 76;const i=s.querySelector('.ins'),bt=Math.max(s.getBoundingClientRect().bottom,i?i.getBoundingClientRect().bottom:0);return Math.max(40,bt-b.getBoundingClientRect().top+8)}   // the instruction line can overflow the banner box
const LESSON_BAND=156;   // phone: the lesson card lives in the band just above the hand (lessons.js phoneSlot), so the camera frames the target above it
function lessonBand(){return innerWidth<700&&window.GXST&&GXST.active&&GXST.active()?Math.max(LESSON_BAND,(($('.gxst-inslot.gxst-win,.gxst-inslot.gxst-fail')||{}).offsetHeight||0)+8):0}   // the closing card is taller
function botSafe(){const pt=plateTop();if(pt)return measure().H-pt+lessonBand();const h=$('#hand'),rc=$('#recentre'),rh=rc&&rc.offsetHeight&&getComputedStyle(rc).bottom!=='auto'?rc.offsetHeight+14:0;if(!h||getComputedStyle(h).position!=='absolute')return rh+lessonBand();return h.offsetHeight+18+rh+lessonBand()}   // keep glows clear of the Recentre button too
// the spots of an extra step can lie far apart on a big map: then the view takes those round the first one, the arrows lead to the others
function nearCells(cells,c){const o=[],a=cells[0];for(const q of cells.slice().sort((p,q)=>Math.hypot(p[0]-a[0],p[1]-a[1])-Math.hypot(q[0]-a[0],q[1]-a[1]))){o.push(q);if(!fitsAt(o,c)){const x=o.pop();if(o.length<2)return [x];break}}return o}
function frameCells(cells,cmin,cmax){if(innerWidth>=1024&&cmax!==PCMAX&&plateTop()&&G&&G.order.length>1&&!UI.free){   // laptop: a question about tiles that are in view, or fit with the whole valley, moves nothing
    const v=UI.twTo||UI.view,q=v.s*100,B=measure().H-botSafe();if(cells.every(([x,y])=>x*q+v.x>=0&&(x+1)*q+v.x<=measure().W&&y*q+v.y>=36&&(y+1)*q+v.y<=B))return v;const pv=pcView();if(pv)return pv}
  if(G&&!['place','fig'].includes(G.step)&&cells.length>1&&!fitsAt(cells,cmin))cells=nearCells(cells,cmin);UI.camBot=botSafe();const m=measure();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(innerWidth>=1024&&G&&G.order.length>1&&!UI.free){cmax=Math.min(cmax,UI.view.s*100);cmin=Math.min(cmin,cmax)}   // the board never zooms in by itself
  const top=topSafe(),bot=botSafe(),aw=m.W-24,ah=m.H-top-bot-12,c=reachCell(Math.max(cmin,Math.min(cmax,Math.min(aw/(x1-x0+1),ah/(y1-y0+1)))),cmin,x0,y0,x1,y1),s=c/100;return {s,x:m.W/2-(x0+x1+1)/2*100*s,y:plateTop()?m.H-bot-6-(y1+1)*100*s:top+ah/2-(y0+y1+1)/2*100*s}}
function aimCells(){const last=unkey(G.order[G.order.length-1]);const g=UI.legal.filter(q=>q.r===UI.rot).map(q=>{let rk=0;try{rk=pvRank(prevCalc(q.x,q.y,UI.rot))}catch(e){}return {q,rk,d:Math.hypot(q.x-last[0],q.y-last[1])}}).sort((a,b)=>a.d-b.d);
  if(!g.length)return [last];let best=g[0];for(const e of g)if(e.rk>best.rk)best=e;const set=g.filter(e=>e.d<=2.3).slice(0,6);if(!set.length)set.push(g[0]);if(best.rk>0&&!set.includes(best))set.push(best);
  return set.map(e=>[e.q.x,e.q.y]).concat([last])}
function fitsAt(cells,c){const m=measure();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y] of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return (x1-x0+1)*c<=m.W-24&&(y1-y0+1)*c<=m.H-topSafe()-botSafe()-12}
// the camera keeps the whole valley in view when the tiles stay readable; otherwise the biggest readable patch around the newest tile
const GLOWMIN=()=>PHONE()?44:54;   // R9: smallest cell that is still a 44px touch target; used so every glow fits on screen
const CAMMIN=()=>PHONE()?54:64,CAMMAX=()=>PHONE()?124:(innerWidth>=1024?200:MAXC);
function valleyCells(extra,around){const all=laidKeys().map(unkey).concat(extra||[]);const cmin=CAMMIN();if(fitsAt(all,cmin))return all;
  const c=around||unkey(G.order[G.order.length-1]);const by=all.slice().sort((a,b)=>Math.hypot(a[0]-c[0],a[1]-c[1])-Math.hypot(b[0]-c[0],b[1]-c[1]));const out=[];
  for(const q of by){out.push(q);if(!fitsAt(out,cmin)){out.pop();if(out.length>=4)break}}return out.length?out:[c]}
// PC (>=1024px): frame every placed tile plus a one-tile margin so the valley fills the play area; null when that would make cells too small (then the patch logic below takes over)
const PCMAX=240;
function mapPcView(){const g=mapNow().grid,w=g[0].length,h=g.length,m=measure(),top=36,bot=m.H-botSafe(),c=Math.min(PCMAX,(m.W-24)/w,(bot-top-12)/h);return c<40?null:{s:c/100,x:m.W/2-w/2*c,y:(top+bot)/2-h/2*c}}
// 9: phone country map: never start with squares too small to tap; the arrows lead to the other villages
function mapPhView(){if(!PHONE()||!G||!G.ex||!G.ex.mp||!UI.legal||!UI.legal.length||!myTurn('place'))return null;const g=UI.legal.filter(q=>q.r===UI.rot),all=laidKeys().map(unkey).concat(g.map(q=>[q.x,q.y]));
  if(!g.length||fitsAt(all,GLOWMIN()))return null;const a=g[0];return frameCells(g.filter(q=>Math.hypot(q.x-a.x,q.y-a.y)<=2.5).map(q=>[q.x,q.y]),CAMMIN(),CAMMIN())}
function pcView(){if(innerWidth<1024||!G||!G.order.length)return null;if(G.ex&&G.ex.mp){const v=mapPcView();if(v)return v}let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const k of laidKeys()){const [x,y]=unkey(k);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const box=[[x0-1,y0-1],[x1+1,y1+1]];if(!fitsAt(box,GLOWMIN()))return null;return frameCells(box,GLOWMIN(),PCMAX)}
function camValley(extra,around,ms){if(!G||!G.order.length)return;{const pv=pcView();if(pv){tweenView(pv,ms==null?600:ms);return}}tweenView(frameCells(valleyCells(extra,around),CAMMIN(),CAMMAX()),ms==null?600:ms)}
// a very long valley: the lit places decide, the view slides down until the farthest of them is within one look of the line (its far end may lie under the tray)
function nearLit(v){const pt=plateTop(),c=v.s*100,L=UI.legal.map(q=>[(q.x+.5)*c+v.x,(q.y+.5)*c+v.y]);if(!pt||!L.length)return v;const m=measure(),R=PHONE()?345:610,lx=m.W/2-(PHONE()?50:80);
  const need=Math.max(...L.map(([x,y])=>pt+30-Math.sqrt(Math.max(0,R*R-(x-lx)*(x-lx)))-y)),room=m.H-botSafe()-6-c/2-Math.max(...L.map(q=>q[1])),d=Math.min(need,room);return d>0?{s:v.s,x:v.x,y:v.y+d}:v}
function camAim(ms){if(!G||!myTurn('place')||UI.user||!G.order.length)return;{const pv=pcView();if(pv){tweenView(G.ex.mp?pv:nearLit(pv),ms==null?600:ms);return}}{const pv=mapPhView();if(pv){tweenView(pv,ms==null?600:ms);return}}const gl=UI.legal.filter(q=>q.r===UI.rot).map(q=>[q.x,q.y]);
  {const all=laidKeys().map(unkey).concat(gl),gm=GLOWMIN();if(!fitsAt(all,CAMMIN())&&fitsAt(all,gm)){tweenView(nearLit(frameCells(all,gm,CAMMAX())),ms==null?600:ms);return}if(!fitsAt(all,gm)&&gl.length&&fitsAt(gl.concat([unkey(G.order[G.order.length-1])]),gm)){tweenView(nearLit(frameCells(gl.concat([unkey(G.order[G.order.length-1])]),gm,CAMMAX())),ms==null?600:ms);return}}
  const near=aimCells();const cells=valleyCells(gl);if(!near.slice(0,-1).some(q=>cells.some(c=>c[0]===q[0]&&c[1]===q[1]))){camValley(near,near[0],ms==null?600:ms);return}tweenView(nearLit(frameCells(cells,CAMMIN(),CAMMAX())),ms==null?600:ms)}
function camSpot(x,y,ms){const m=measure(),c=UI.view.s*100,sx=(x+.5)*c+UI.view.x,sy=(y+.5)*c+UI.view.y,top=topSafe(),bot=botSafe(),h=innerWidth>=1024&&G.step==='fig'?Math.max(c*.5,100):c*.5;if(sx>=h&&sx<=m.W-h&&sy>=top+h&&sy<=m.H-bot-h){placeOverlay();return}tweenView(focusView(x+.5,y+.5,Math.max(c,CAMMIN())),ms==null?420:ms)}
function hiddenGlows(){return [...$('#world').querySelectorAll('.glow')].filter(g=>g.style.visibility==='hidden').map(g=>[+g.dataset.x,+g.dataset.y])}
function camGlows(){const gl=UI.legal.filter(q=>q.r===UI.rot).map(q=>[q.x,q.y]);if(!gl.length)return;const gm=GLOWMIN();if(fitsAt(gl,gm)){tweenView(frameCells(gl,gm,CAMMAX()),420);return}
  const h=hiddenGlows(),c=h[0]||gl[0],by=gl.slice().sort((a,b)=>Math.hypot(a[0]-c[0],a[1]-c[1])-Math.hypot(b[0]-c[0],b[1]-c[1])),out=[];for(const q of by){out.push(q);if(!fitsAt(out,gm)){out.pop();break}}tweenView(frameCells(out.length?out:[c],gm,CAMMAX()),420)}
function camArea(k,ms){if(UI.user||!G||UI.show||myTurn('wyrm')||myTurn('flea')||myTurn('cap')||myTurn('pre')||myTurn('cart')||myTurn('keep')||myTurn('sign')||myTurn('mage')||myTurn('flock')||myTurn('baz')||myTurn('wplag')||myTurn('ghost')||xp3Step()||myTurn('bet')||myTurn('betw')||myTurn('fairk')||myTurn('throw')||myTurn('swapw')||myTurn('toss')||myTurn('grab')||myTurn('capin')||myTurn('capov')||myTurn('capout')||myTurn('capend')||myTurn('mkt')||myTurn('gold')||myTurn('land')||myTurn('mark')||myTurn('msg')||myTurn('ferry')||myTurn('fmove')||myTurn('fruit')||isGiftStep())return;camValley(null,unkey(k),ms)}
function recentre(){UI.free=1;try{recentreNow()}finally{UI.free=0}}   // Recentre is my own tap: it may zoom
function recentreNow(){UI.user=false;if(!G||!G.order.length||G.over){if(G&&G.order.length)refit(true);return}sfx('click');if(myTurn('place')){if(UI.sel)camSpot(UI.sel.x,UI.sel.y);else if(hiddenGlows().length&&UI.rcT===G.order.length+':'+UI.rot)camGlows();else{UI.rcT=G.order.length+':'+UI.rot;camAim()}}else if(myTurn('fig'))zoomTile(G.cur.k,true);else if(G.cur&&G.cur.k&&G.tiles[G.cur.k])camArea(G.cur.k);else camArea(G.order[G.order.length-1])}
function selSpot(x,y){UI.sel={x,y,r:UI.rot};sfx('click');UI.user=false;renderGlows();renderHand();if(hintsOn())try{pvHighlight(prevCalc(x,y,UI.rot).hl)}catch(e){}renderStatus();camSpot(x,y)}
// a tap on a square next to the valley that does not take the tile is answered with the reason
function whyNot(cx,cy){if(!G||!myTurn('place'))return;const b=boardEl().getBoundingClientRect(),c=UI.view.s*100,x=Math.floor((cx-b.left-UI.view.x)/c),y=Math.floor((cy-b.top-UI.view.y)/c),r=UI.rot,t=G.cur.t;
  if(G.tiles[key(x,y)]&&!(TT[t].half&&halfOpen(G.tiles[key(x,y)]))||UI.legal.some(g=>g.r===r&&g.x===x&&g.y===y))return;const NAME={C:'town',R:'road',F:'field'};let why='';
  for(let s=0;s<4&&!why;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N&&edgeT(t,r,s)!=='X'&&edgeT(N.t,N.r,OPP(s))!=='X'&&edgeT(t,r,s)!==edgeT(N.t,N.r,OPP(s)))why=`Edges must match: your ${NAME[edgeT(t,r,s)]||'river'} would touch a ${NAME[edgeT(N.t,N.r,OPP(s))]||'river'}.`}
  if(G.ex.mp&&!why&&!G.tiles[key(x,y)])why=onMap(x,y)?'Your tile must touch a laid tile. A printed town counts once a tile touches it.':'Tiles lie only on the squares of the map.';
  if(TT[t].half&&!why)why='A short side must touch the land. The long side only fits another half tile.';
  if(!why)return;sfx('bad');UI.why=why+(UI.legal.some(g=>g.x===x&&g.y===y)?' Turn your tile.':'');renderStatus();clearTimeout(UI.whyT);UI.whyT=setTimeout(()=>{UI.why='';renderStatus()},3200)}
// ---------- drawing a tile (rotated by its placement) ----------
// ill: the small pictures of this copy (see ILLS); illNow: those of the tile in hand
const tileInner=(t,r,ill)=>{TXR=r|0;const o=`<g transform="rotate(${r*90} 50 50)">${tileSVG(t,ill?{ill}:null)}</g>`;TXR=0;return o};
function tileSvg(t,r,ill){return `<svg viewBox="0 0 100 100" aria-hidden="true">${tileInner(t,r,ill)}</svg>`}
const illNow=t=>G&&G.ill&&(G.ill[illId(t)]||[''])[0]||'',illOn=k=>G.im&&G.im[k]||'';
// ---------- world: tiles, glowing placement spots ----------
// the tiles that were laid: without the towns and links printed on a country map
function laidKeys(){return G.ex&&G.ex.mp?G.order.filter(k=>!mapFixed(k)):G.order}
function renderGround(w){let g=w.querySelector('#ground');if(!g){g=document.createElement('div');g.id='ground';g.setAttribute('aria-hidden','true');w.insertBefore(g,w.firstChild)}   // empty spots inside the valley show bare earth, not the table
  const seen={},out=[];for(const k of G.order){const [x,y]=unkey(k);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,nk=nx+','+ny;if(G.tiles[nk]||G.tiles[key(nx,ny)]||seen[nk]||G.ex.mp)continue;seen[nk]=1;
    let n=0;for(const [ex,ey] of [[1,0],[-1,0],[0,1],[0,-1]])if(G.tiles[key(nx+ex,ny+ey)])n++;if(n>=2)out.push([nx,ny])}}
  const sig=out.join(';')+'|'+G.order.length+'|'+G.order.filter(k=>TT[G.tiles[k].t].half);if(g._sig===sig)return;g._sig=sig;g.innerHTML=(G.ex.mp?mapSheet(mapNow()):'')+G.order.map(k=>{const [x,y]=unkey(k);return `<b${TT[G.tiles[k].t].half||TT[G.tiles[k].t].stub?' class="hf"':''} style="left:${x*100}px;top:${y*100}px"></b>`}).join('')+out.map(([x,y])=>`<i style="left:${x*100}px;top:${y*100}px"></i>`).join('')}
function renderTiles(){const w=$('#world');
  try{renderGround(w)}catch(e){}
  for(const k in UI.tl)if(!G.tiles[k]){UI.tl[k].remove();delete UI.tl[k]}
  const lastK=G.step==='fig'&&G.cur?G.cur.k:G.order[G.order.length-1];
  for(const k of G.order){const T=G.tiles[k];let e=UI.tl[k];const [x,y]=unkey(k);
    if(!e){e=document.createElement('div');e.className='tl';e.style.left=x*100+'px';e.style.top=y*100+'px';e.innerHTML=tileSvg(T.t,T.r,illOn(k));e._t=T.t;e.classList.toggle('hf',!!(TT[T.t].half||TT[T.t].stub));if(G.order.length>1&&G.cur)e.style.setProperty('--pc',PCOL[G.cur.p]);if(UI.seenInit&&!UI.flown)e.classList.add('drop');w.appendChild(e);UI.tl[k]=e}
    else if(e._t!==T.t){e.innerHTML=tileSvg(T.t,T.r,illOn(k));e._t=T.t;e.classList.toggle('hf',!!(TT[T.t].half||TT[T.t].stub))}   // the kind changed (a bridge went on): draw the picture anew
    e.classList.toggle('last',k===lastK&&G.order.length>1)}
  UI.seenInit=true}
function renderGlows(){const w=$('#world');for(const e of w.querySelectorAll('.glow'))e.remove();
  document.getElementById('gp').innerHTML='';
  if(!myTurn('place'))return;const t=G.cur.t;document.getElementById('gp').innerHTML=tileInner(t,UI.rot,illNow(t));
  for(const g of UI.legal){if(g.r!==UI.rot)continue;    const b=document.createElement('button');b.className='glow'+(g.b?' gbr':'');b.style.left=g.x*100+'px';b.style.top=g.y*100+'px';b.setAttribute('aria-label',`Place tile here: column ${g.x}, row ${g.y}`);
     b.dataset.x=g.x;b.dataset.y=g.y;b.innerHTML='<svg viewBox="0 0 100 100"><use href="#gp"/></svg>'+(g.b?'<span class="gbrp" aria-hidden="true">'+xpSvg('bridge')+'</span>':'');
    if(G.ex.vil&&G.ex.mp&&vilAt(key(g.x,g.y)))b.insertAdjacentHTML('beforeend',`<span class="vilsq">${['','Village +1 tile','Village −2','Village'][G.ex.vil]}</span>`);
    if(UI.hint&&UI.hint.x===g.x&&UI.hint.y===g.y&&UI.hint.r===UI.rot)b.classList.add('hintspot');if(UI.sel&&UI.sel.x===g.x&&UI.sel.y===g.y)b.classList.add('sel');
    try{const pv=prevCalc(g.x,g.y,UI.rot);if(pv.badge&&hintsOn()){b.insertAdjacentHTML('beforeend',`<span class="pvb ${pv.kind||''}">${esc(pv.badge)}</span>`);b._rk=pvRank(pv)}}catch(e){}
    const gx=g.x,gy=g.y;b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&hintsOn())pvShow(b,gx,gy)});b.addEventListener('pointerdown',()=>{if(hintsOn())pvShow(b,gx,gy)});
    b.addEventListener('pointerleave',()=>pvHide());b.addEventListener('pointercancel',()=>pvHide());
    b.addEventListener('click',()=>onGlow(g.x,g.y));w.appendChild(b)}layoutTags()}
// ---------- overlay: followers on the map, follower spots, ghost finger, pops (screen-sized items that follow the map) ----------
function addOv(el,wx,wy,o){o=o||{};el._o={wx,wy,dx:o.dx||0,dy:o.dy||0};$('#ov').appendChild(el);return el}
// follower spots stay hidden while the camera moves, so a button never slides away under a finger
function figShow(){for(const e of document.querySelectorAll('#ov .fglow.wait'))e.classList.remove('wait')}
function spreadFigs(){const f=[...$('#ov').children].filter(e=>e.classList.contains('fglow')&&e._o);if(f.length<2)return;const P=f.map(e=>{const [x,y]=toScreen(e._o.wx,e._o.wy);return {e,x:x+e._o.dx,y:y+e._o.dy,ox:0,oy:0}}),D=f[0].offsetWidth<48?46:64;   // smaller circles with a mouse (skin.css), so the tile stays visible
 
  for(let it=0;it<24;it++){let moved=false;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];let dx=(b.x+b.ox)-(a.x+a.ox),dy=(b.y+b.oy)-(a.y+a.oy),d=Math.hypot(dx,dy);if(d>=D)continue;if(d<.01){dx=0;dy=1;d=1}const k=(D-d)/2/d;a.ox-=dx*k;a.oy-=dy*k;b.ox+=dx*k;b.oy+=dy*k;moved=true}if(!moved)break}
  for(const q of P)q.e.style.transform=`translate(${q.x+q.ox}px,${q.y+q.oy}px) translate(-50%,-50%)`}
const mpSize=()=>Math.max(34,Math.min(60,UI.view.s*42));   // followers: never under 34 px
function placeOverlay(){placeGhost();const m=measure(),pad=14;const cell=UI.view.s*100;const ms=mpSize();$('#ov').style.setProperty('--ms',ms+'px');
  for(const el of $('#ov').children){const o=el._o;if(!o)continue;const [sx,sy]=toScreen(o.wx,o.wy);el.style.transform=`translate(${sx+o.dx}px,${sy+o.dy}px) translate(-50%,-50%)`;
    if(o.cull){const r=o.r||0;const vis=sx>pad+r&&sx<m.W-pad-r&&sy>pad+r+28&&sy<m.H-pad-r;el.style.visibility=vis?'':'hidden'}}
  // glows must lie fully inside the board so none is half cut off or under the bars
  const c=UI.view.s*100;for(const g of $('#world').querySelectorAll('.glow')){const x=+g.dataset.x*c+UI.view.x,y=+g.dataset.y*c+UI.view.y;g.style.visibility=(x>=0&&y>=Math.max(34,topSafe()-2)&&x+c<=m.W&&y+c<=m.H-botSafe())?'':'hidden'}spreadFigs();edgeArrows();placeBar();keepPops();layoutTags();layoutFlabs()}
// R9: glows that do not fit on a small phone get an arrow at the board edge ("2 more"); a tap slides the view to them
const EDGE_ARW={l:'\u25C0',r:'\u25B6',t:'\u25B2',b:'\u25BC'};
function edgeArrows(){const bd=boardEl();if(!bd)return;let box=bd.querySelector('.gedges');if(!box){box=document.createElement('div');box.className='gedges';bd.appendChild(box)}
  const on=G&&!G.over&&myTurn('place')&&!UI.aiFly&&!UI.sel;const m=measure(),c=UI.view.s*100,top=Math.max(34,topSafe()),bot=m.H-botSafe(),side={l:[],r:[],t:[],b:[]};
  if(on)for(const g of $('#world').querySelectorAll('.glow')){if(g.style.visibility!=='hidden')continue;const gx=+g.dataset.x,gy=+g.dataset.y,x=gx*c+UI.view.x,y=gy*c+UI.view.y;
    const o={l:-x,r:x+c-m.W,t:top-y,b:y+c-bot};let k='l';for(const q in o)if(o[q]>o[k])k=q;side[k].push([gx,gy,x+c/2,y+c/2])}
  // the choices of an extra step (buttons with class xp) that lie outside the view get the same arrows
  const xr=[];if(G&&!G.over&&!on&&G.step!=='place'&&myTurn()&&!UI.aiFly&&!UI.show)for(const e of $('#ov').children){const q=e._o;if(!q||!e.classList.contains('fglow')||!e.classList.contains('xp'))continue;const [ox,oy]=toScreen(q.wx,q.wy),x=ox+q.dx,y=oy+q.dy;
    if(x>=22&&x<=m.W-22&&y>=top+22&&y<=bot-22){xr.push({l:x-28,t:y-28,r:x+28,b:y+44});continue}
    const o={l:-x,r:x-m.W,t:top-y,b:y-bot};let k='l';for(const z in o)if(o[z]>o[k])k=z;side[k].push([q.wx/100-.5,q.wy/100-.5,x,y])}
  box._side=side;
  const br=bd.getBoundingClientRect(),avoid=xr;if(on||xr.length||Object.values(side).some(L=>L.length)){if(on)for(const g of $('#world').querySelectorAll('.glow'))if(g.style.visibility!=='hidden'){const x=+g.dataset.x*c+UI.view.x,y=+g.dataset.y*c+UI.view.y;avoid.push({l:x,t:y,r:x+c,b:y+c})}
    for(const e of document.querySelectorAll('#ov .fglow,#ov .flab,#world .trsq,#ov .mp')){const r=e.getBoundingClientRect();if(r.width)avoid.push({l:r.left-br.left,t:r.top-br.top,r:r.right-br.left,b:r.bottom-br.top})}
    for(const r of fixedRects())avoid.push({l:r.left-br.left,t:r.top-br.top,r:r.right-br.left,b:r.bottom-br.top})}
  for(const k in side){let e=box.querySelector('[data-s='+k+']');const L=side[k];if(!L.length){if(e)e.hidden=true;continue}
    if(!e){e=document.createElement('button');e.type='button';e.className='gedge';e.dataset.s=k;e.addEventListener('click',ev=>{ev.stopPropagation();edgeGo(e.dataset.s)});box.appendChild(e)}
    e.hidden=false;e.setAttribute('aria-label',L.length+' more '+(L.length>1?'squares':'square')+' this way');e.innerHTML='<b>'+EDGE_ARW[k]+'</b>'+L.length+' more';
    const ax=L.reduce((a,q)=>a+q[2],0)/L.length,ay=L.reduce((a,q)=>a+q[3],0)/L.length,w=e.offsetWidth||96,h=e.offsetHeight||44;
    let X,Y;if(k==='l'||k==='r'){X=k==='l'?6:m.W-w-6;Y=Math.max(top+6,Math.min(bot-h-6,ay-h/2))}else{Y=k==='t'?top+6:bot-h-6;X=Math.max(6,Math.min(m.W-w-6,ax-w/2))}
    // never on a visible glow, the status, Recentre or another arrow: slide along the edge to the nearest free place
    const hit=(x,y)=>avoid.some(r=>x<r.r&&x+w>r.l&&y<r.b&&y+h>r.t),vert=k==='l'||k==='r';let best=null;
    for(let d=0;d<=Math.max(m.W,m.H);d+=12){for(const sg of d?[1,-1]:[1]){const x=vert?X:X+sg*d,y=vert?Y+sg*d:Y;if(x<4||x+w>m.W-4||y<top+2||y+h>bot-2)continue;if(!hit(x,y)){best=[x,y];break}}if(best)break}
    if(!best){e.hidden=true;continue}[X,Y]=best;avoid.push({l:X-4,t:Y-4,r:X+w+4,b:Y+h+4});e.style.transform='translate('+Math.round(X)+'px,'+Math.round(Y)+'px)'}}
// goes to a square this very arrow counted (another set made two arrows send the view back and forth)
function edgeGo(k){if(!myTurn())return;sfx('click');const m=measure(),c=UI.view.s*100,cx=(m.W/2-UI.view.x)/c,cy=((topSafe()+m.H-botSafe())/2-UI.view.y)/c;
  const L=(($('.gedges')||{})._side||{})[k]||[];if(!L.length)return;
  L.sort((a,b)=>Math.hypot(a[0]+.5-cx,a[1]+.5-cy)-Math.hypot(b[0]+.5-cx,b[1]+.5-cy));UI.user=true;tweenView(focusView(L[0][0]+.5,L[0][1]+.5,c),380)}
function spotWorld(k,l){const T=G.tiles[k],[x,y]=unkey(k),sp=rotP(buildGeo(T.t).spots[l],T.r);if(TSEG[T.t][l].ty==='M'&&!TT[T.t].half&&!TT[T.t].pair)return [x*100+80,y*100+70];return [x*100+sp[0],y*100+sp[1]]}   // on a priory the follower stands beside the church, not on it
// two followers of one seat and kind on one segment: the second one gets the id '#2' (and is drawn 16 px right)
const figBase=f=>f.s+f.k+f.p;
const figIdOf=(f,n)=>figBase(f)+(n>1?'#'+n:'');
// is the figure behind this map id still on the map? (an id with '#n' is the n-th figure of its base id)
function figLive(id){const m=/#(\d+)$/.exec(id),base=id.replace(/#\d+$/,''),n=m?+m[1]:1;return G.figs.filter(f=>figBase(f)===base).length>=n}
function renderMeeples(){const live={},seen={};
  for(const f of G.figs){const bn=f.k==='brn',base=bn?'b'+f.x+','+f.y+'|'+f.p:figBase(f);seen[base]=(seen[base]||0)+1;const id=bn?base:figIdOf(f,seen[base]);live[id]=f;if(UI.mp[id]){UI.mp[id].classList.toggle('prot',!!f.pr);ghBadge(UI.mp[id],f);continue}const k=bn?0:G.sk[f.s],l=bn?0:G.sl[f.s],[wx,wy]=bn?barnPlace(f):spotWorld(k,l);
    const sub=f.k==='bld'||f.k==='pig',ty=bn?'C':G.fd[find(f.s)].ty,e=document.createElement('div');e.className='mp'+(UI.flown?' set':'')+((ty==='F'&&f.k!=='pig'&&f.k!=='shp')||f.ab?' lie':'')+(f.pr?' prot':'');e._f=f;e.setAttribute('role','button');e.setAttribute('aria-label',`${seatName(P(f.p))}: ${bn?'granary':FIGN[f.k]+' on the '+FEATW[ty]}`);e.style.setProperty('--c',PCOL[f.p]);e.innerHTML=pcHtml(FIGICON[f.k],f.p);
    e._p=f.p;ghBadge(e,f);addOv(e,wx,wy,{dx:(sub?26:0)+(seen[base]>1?16:0),dy:sub?-14:0});UI.mp[id]=e}
  if(!UI.show)for(const id in UI.mp)if(!live[id]){const e=UI.mp[id];delete UI.mp[id];flyHome(e)}
  placeOverlay()}
function renderFigSpots(){for(const e of [...$('#ov').children])if(e.classList.contains('fglow'))e.remove();
  for(const e of document.querySelectorAll('.tl.lift,.mp.under')){e.classList.remove('lift','under');e.style.scale=''}
  UI.figs=[];keepSpots();signSpots();giftSpots();mageSpots();msgSpots();goldSpots();landSpots();feverSpots();fleeSpots();wplagSpots();ghostSpots();xp3Spots();swapSpots();betSpots();capSpotsIn();if(!myTurn('fig')){if(G&&myTurn('cap'))capSpots();if(G&&myTurn('pre'))preSpots();if(G&&myTurn('cart'))cartSpots();return}const p=sideToAct(),T=G.tiles[G.cur.k],FM0=figMoves(p),prM=!!UI.prot&&FM0.some(m=>m.pr||m.act==='prot'),FM=FM0.filter(m=>m.act!=='prot'&&(m.act!=='fig'||!!m.pr===prM)),all=FM.filter(m=>m.act==='fig'),ex=FM.filter(m=>m.act==='gate'||m.act==='lady'||m.act==='spr'||m.act==='tower'||m.act==='top'||m.act==='toll');
  {const keep=FM.some(m=>(m.act==='fig'||m.act==='gate')&&m.k===UI.figK)||(UI.figK==='brn'&&FM.some(m=>m.act==='barn'))||(UI.figK==='bridge'&&FM.some(m=>m.act==='bridge'))||(['lady','spr','tower','top','toll'].includes(UI.figK)&&ex.some(m=>m.act===UI.figK))||(UI.figK==='acro'&&FM.some(m=>m.act==='acro'))||(UI.figK==='pyr'&&FM.some(m=>m.act==='pyr'))||(UI.figK==='esc'&&FM.some(m=>m.act==='esc'))||(UI.figK==='back'&&FM.some(m=>m.act==='back'));
    if(!keep){const g=FM.find(m=>m.act==='gate');UI.figK=all.length?all[0].k:g?g.k:ex.some(m=>m.act==='lady')?'lady':ex.some(m=>m.act==='spr')?'spr':ex.some(m=>m.act==='tower')?'tower':ex.some(m=>m.act==='top')?'top':ex.some(m=>m.act==='toll')?'toll':'f'}}
  const moves=UI.crown?[]:all.filter(m=>m.k===UI.figK&&!m.ab),abMoves=UI.crown?[]:all.filter(m=>m.k===UI.figK&&m.ab);   // abbot moves (ab:1) show as a pair beside the monk move, see below
  const byL={},byA={};for(const m of moves)(byL[m.l]=byL[m.l]||[]).push(m);for(const m of abMoves)(byA[m.l]=byA[m.l]||[]).push(m);
  const [tx,ty]=unkey(G.cur.k),cx=tx*100+50,cy=ty*100+50,up=innerWidth>=1024&&!UI.prot&&!UI.tun&&!UI.crown&&UI.figK!=='toll'?Math.max(1,170/(UI.view.s*100)):1;   // laptop, late game: the new tile is held up larger, so I see which road is which; the map keeps its size
  if(up>1&&UI.tl[G.cur.k]){const e=UI.tl[G.cur.k];e.classList.add('lift');e.style.scale=up;for(const id in UI.mp){const o=UI.mp[id]._o;if(o&&Math.max(Math.abs(o.wx-cx),Math.abs(o.wy-cy))<50*up+20)UI.mp[id].classList.add('under')}}
  for(const l of new Set([...Object.keys(byL),...Object.keys(byA)])){const [sx,sy]=spotWorld(G.cur.k,+l),wx=cx+(sx-cx)*up,wy=cy+(sy-cy)*up,ms=byL[l]||[],ab=byA[l]||[],pair=ms.length===1&&ab.length===1,all2=pair?[ms[0],ab[0]]:[...ms,...ab];   // an abbey priory: Monk and Abbot side by side
    all2.forEach((m,i)=>{const b=document.createElement('button');b.className='fglow'+((TSEG[T.t][+l].ty==='F'&&m.k!=='pig'&&m.k!=='shp')||m.ab?' lie':'')+(pair?' pair':'');b.style.setProperty('--c',PCOL[m.c!=null?m.c:p]);b.innerHTML=pcHtml(FIGICON[m.k],m.c!=null?m.c:p);
      b.setAttribute('aria-label',pair?(m.ab?'Abbot':'Monk'):`Place ${FIGN[m.k]} here`);{let nm='';try{nm=hintsOn()?prevFig(l):ghName(G.fd[find(T.s0+ +l)])||(FEATW[G.fd[find(T.s0+ +l)].ty]||'')}catch(e){const sg=TSEG[T.t][+l];nm=sg?FEATW[sg.ty]:''}if(prM)nm='−4';if(pair)nm=m.ab?'Abbot':'Monk';if(nm&&(pair||all2.length===1||i===0)){const lb=document.createElement('span');lb.className='flab';lb.textContent=nm;b.appendChild(lb)}}b.addEventListener('click',()=>onFig(m));
      addOv(b,wx,wy,{dx:pair?(i?26:-26):all2.length>1?(i-(all2.length-1)/2)*62:0});b._m=m;if(UI.tw&&!UI.sim)b.classList.add('wait');UI.figs.push(b)})}
  if(prM)protSpots(p,FM0);   // protect mode: glows for the protected spots and for the figures named by 'prot'
  if(UI.tun)tunSpots(p);
  if(UI.crown)crownSpots(p);
  if(ex.length)xpSpots(p);if(UI.figK==='brn')barnSpots(p);if(UI.figK==='bridge')bridgeSpots(p);if(UI.figK==='acro'||UI.figK==='pyr')acroSpots(p);if(UI.figK==='esc')escSpots(p);if(UI.figK==='back')backSpots(p);
  clearTimeout(UI.figT);UI.figT=setTimeout(figShow,700);
  if(G.step==='cap'&&myTurn('cap'))capSpots();
  placeOverlay()}
// ---------- ghost finger (first game, and chapters that give hints): points at the move the computer would pick ----------
function hintOn(){return false}   // no advice on its own: the lightbulb (hlp.js) gives it on demand, coach bubbles only the first time
function showGhost(wx,wy,vx,vy,dx){const old=$('#ghost');if(old)old.remove();if(wx==null&&vx==null)return;
  const g=document.createElement('div');g.id='ghost';g.innerHTML='<svg viewBox="0 0 48 48" width="44" height="44"><path d="M19 4c2 0 3.5 1.4 3.5 3.3V19l1.8-.8c1.3-.5 2.8.2 3.2 1.5l.3.9 2.2-.7c1.4-.4 2.8.4 3.2 1.8l.4 1.1c1.8-.4 3.4.7 3.7 2.4.8 4.4.5 8.4-1.1 11.6-1.5 3-4.2 5-8.3 5H24c-3.3 0-5.6-1.3-7.6-4.2L10.2 28c-.7-1.2-.3-2.8.9-3.5 1.1-.6 2.5-.4 3.3.6l1.1 1.3V7.3C15.5 5.4 17 4 19 4z" fill="#fff" stroke="#3a2610" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  g.style.cssText='position:fixed;left:0;top:0;z-index:20;pointer-events:none';
  if(vx!=null)g.style.transform=`translate(${vx}px,${vy}px)`;else g._w={wx,wy,dx:10+(dx||0),dy:16};
  document.body.appendChild(g);placeGhost()}
function placeGhost(){const g=$('#ghost');if(!g||!g._w)return;const b=boardEl().getBoundingClientRect(),[sx,sy]=toScreen(g._w.wx,g._w.wy);g.style.transform=`translate(${b.left+sx+g._w.dx}px,${b.top+sy+g._w.dy}px) translate(-50%,-50%)`}
function updateGhost(){const old=$('#ghost');if(old)old.remove();if(!hintOn()||!G||G.over||!myTurn())return;
  if(G.step==='place'&&UI.hint){if(UI.rot===UI.hint.r)showGhost(UI.hint.x*100+50,UI.hint.y*100+50);else{const r=$('#htile').getBoundingClientRect(),b=boardEl().getBoundingClientRect();
      // finger on the tile itself (turn it): hand is outside the board, so keep it in the board's coordinate space
      showGhost(null,null,r.left+r.width/2+10,r.top+r.height/2+10)}}
  else if(G.step==='fig'&&UI.hintFig){if(UI.hintFig.act==='skip'){const r=$('#hskip');if(r){const rb=r.getBoundingClientRect(),b=boardEl().getBoundingClientRect();r.classList.add('hintspot');showGhost(null,null,rb.left+rb.width/2+10,rb.top+rb.height/2+10)}}
    else{const [wx,wy]=spotWorld(G.cur.k,UI.hintFig.l);const b=UI.figs.find(q=>q._m.k===UI.hintFig.k&&q._m.l===UI.hintFig.l);if(b)b.classList.add('hintspot');showGhost(wx,wy,null,null,b?b._o.dx:0)}}}
// ---------- top strip, hand, status ----------
function renderTop(){const el=$('#seats'),cur=UI.step&&!myTurn()?UI.step.p:sideToAct();el.dataset.n=G.pl.length;el.innerHTML=G.pl.map(p=>{const s=p.sup,wait=UI.show?goneFrom().filter(([,e])=>e._f.p===p.i&&e._f.k==='f').length:0;   // followers whose walk home has not been shown yet
    const bd=(G.ex&&G.ex.rb?robMasks(p):'')+(G.ex&&G.ex.sc?teachMark(p):'');const frt=G.ex&&G.ex.tr?` title="Fruit: ${p.frt.reduce((a,b)=>a+b,0)}"`:G.ex&&G.ex.gi?` title="Gifts: ${p.gf.length}"`:'';return `<div class="seat${cur===p.i?' cur':''}" style="--c:${PCOL[p.i]}" data-i="${p.i}"${frt}><span class="fl" title="followers left">${fi('meeple',p.i)}<em>${s.f-wait}</em></span><span class="sl1"><span class="nm">${esc(who(p.i))}</span>${G.co?coMark(p.i):`<b>${p.score-((UI.owe||{})[p.i]||0)}</b>`}</span><span class="sl2">${s.big?fi('champ',p.i):''}${s.bld?fi('mason',p.i):''}${s.pig?fi('hog',p.i):''}${s.abb?fi('abbot',p.i):''}${p.goods.wine+p.goods.grain+p.goods.cloth?`<span class="gd" title="goods">${ico('wine')}${p.goods.wine+p.goods.grain+p.goods.cloth}</span>`:''}${xpHeld(p.i)}</span>${bd?`<span class="badges">${bd}</span>`:''}</div>`}).join('');
  $('#left').innerHTML=`<i class="pile"></i><svg class="plain" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/></svg><span class="lt"><b>${tilesLeft()}</b><small>tiles</small></span>`+(G.rules&&G.rules.peek&&nextTile()!=null?`<span class="nextt" role="img" aria-label="Next tile"><em>Next</em>${tileSvg(nextTile(),0)}</span>`:'');renderMats()}
// wide screens: a player mat on each side of the board (you left, rivals right) with the pieces still in hand and the points by kind
function renderMats(){if(innerWidth<1200||UI.show&&$('#matL').firstChild)return;const me=Math.max(0,G.pl.findIndex(p=>p.human)),n=G.pl.length-1;
  const mat=p=>{const s=p.sup,all=G.figTotal[p.i],v=k=>(p.sc[k]||0)+(G.over&&!Object.values(UI.owe||{}).some(o=>o>0)?p.end[k]||0:0),set=[['meeple','f'],['champ','big'],['mason','bld'],['hog','pig'],['abbot','abb'],['reeve','may'],['cart','car'],['granary','brn'],['shepherd','shp'],['showmaster','shw'],['shadow','ph'],['guard','grd']].map(([k,q])=>`<i>${fi(k,p.i)}</i>`.repeat(s[q]||0)+`<i class="used">${fi(k,p.i)}</i>`.repeat(Math.max(0,(all[q]||0)-(s[q]||0)))).join('');   // a faded slot = that piece is on the board
    return `<section class="mat" style="--c:${PCOL[p.i]}"><div class="mhead"><img src="${rivalPic(p)||MEDIA+'camp-garnet.webp'}" alt=""><h2>${esc(who(p.i))}</h2></div><h3>Followers</h3><div class="mset">${set}</div><dl${G.co?' hidden':''}>${[['road','Roads'],['town','Towns'],['priory','Priories']].concat(G.over?[['field','Farms']]:[],G.ex.tb&&G.over?[['goods','Goods']]:[]).concat(p.sc.extra||p.end.extra?[['extra','Extras']]:[]).concat(G.ex&&G.ex.tr?[['fr','Fruit']]:[]).map(([k,l])=>`<div><dt>${l}</dt><dd>${k==='fr'?p.frt.reduce((a,b)=>a+b,0):v(k)}</dd></div>`).join('')}</dl></section>`};
  $('#matL').innerHTML=mat(G.pl[me]);const r=$('#matR');r.dataset.n=n;r.innerHTML=G.pl.filter(p=>p.i!==me).map(mat).join('')}
// feedback: a tile lands with a thud + dust ring; a follower pops, then hops home to its owner's chip
function thud(k){const e=UI.tl[k];if(!e||UI.reduce)return;const [x,y]=unkey(k),w=$('#world');
  const d=document.createElement('div');d.className='dust';d.style.left=x*100+'px';d.style.top=y*100+'px';w.appendChild(d);setTimeout(()=>d.remove(),700);
  const b=boardEl();b.classList.remove('thud');void b.offsetWidth;b.classList.add('thud');setTimeout(()=>b.classList.remove('thud'),260)}
function flyHome(e){const chip=document.querySelector(`.seat[data-i="${e._p}"]`);if(!chip||UI.reduce||UI.sim||!e.isConnected){e.classList.add('gone');setTimeout(()=>e.remove(),520);return}
  e.classList.add('homepop','gone','homing');setTimeout(()=>{if(!e.isConnected)return;const b=boardEl().getBoundingClientRect(),c=chip.getBoundingClientRect();e._o=null;
    e.style.transition='transform .55s cubic-bezier(.5,0,.7,.4),opacity .55s';e.style.transform=`translate(${c.left+c.width/2-b.left}px,${c.top+c.height/2-b.top}px) translate(-50%,-50%) scale(.5)`;e.style.opacity='.15';
    setTimeout(()=>{bumpSeat(e._p);e.remove()},560)},300)}
function bumpSeat(i){const e=document.querySelector(`.seat[data-i="${i}"]`);if(e){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}}
function hname(t,p){return '';const mine=P(p).human;return `<div class="hname"><b>${mine?'Your tile':esc(P(p).nm)+'’s tile'}</b><span>${esc(TT[t].n)}</span></div>`}
// the walled capital's glows: step capin (a quarter's middle, for the figure kind UI.capK), capov (Here), capend (Farmer on the fields)
const CAPHELPS={castle:'towns',smithy:'roads',minster:'priories',market:'farmers'};
function capKinds(){return [...new Set(validMoves(sideToAct()).filter(m=>m.act==='capin').map(m=>m.k))]}
function capKind(){const ks=capKinds();return ks.includes(UI.capK)?UI.capK:ks.includes('f')?'f':ks[0]}
function capSpotsIn(){
  if(!G||!G.cap||!G.cur)return;
  if(G.step==='capin'&&myTurn('capin')){
    const s=sideToAct(),k=capKind();
    for(const m of validMoves(s).filter(m=>m.act==='capin'&&m.k===k)){const [wx,wy]=CAPMID[m.q];
      xpGlowBtn(m,s,wx,wy,pcHtml(FIGICON[k]||'meeple',s),CAPNM[m.q]+': '+CAPHELPS[m.q],'Put '+(/^a/.test(FIGN[m.k])?'an ':'a ')+FIGN[m.k]+' in the '+CAPNM[m.q]+', which helps '+CAPHELPS[m.q],()=>performMove(m,s))}}
  else if(G.step==='capov'&&myTurn('capov')){
    const s=sideToAct();
    for(const m of validMoves(s).filter(m=>m.act==='capov')){const [wx,wy]=CAPMID[m.q];
      xpGlowBtn(m,s,wx,wy,xpSvg('overseer'),'Here','The overseer goes to the '+CAPNM[m.q],()=>performMove(m,s))}}
  else if(G.step==='capend'&&myTurn('capend')){
    const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='capend'),k=ms.length?ms[0].k:null;
    for(const m of ms.filter(m=>m.k===k)){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
      xpGlowBtn(m,s,wx,wy,xpSvg('meeple'),'Farmer','Send a farmer to this field',()=>performMove(m,s))}}
  placeOverlay()}
// ---------- the buttons of a step lie at the tile they belong to: Turn and Place here at the chosen square, Skip under the new tile ----------
function renderHand(){const b=$('#spotbar'),h=$('#hand');if(b){const t=$('#hturn'),p=$('#hplace');if(t&&b.contains(t))$('#htile')?$('#htile').after(t):t.remove();if(p&&b.contains(p))h.appendChild(p);b.innerHTML=''}handInner();spotBar();if(UI.stg)FG.tools()}
function spotBar(){let b=$('#spotbar');if(!b){b=document.createElement('div');b.id='spotbar';boardEl().appendChild(b)}if(!plateTop()||!G||G.over||UI.show)return;
  if(myTurn('place')&&UI.sel){b._k=[UI.sel.x,UI.sel.y];for(const id of ['#hturn','#hplace']){const e=$(id);if(e)b.appendChild(e)}}
  else if(myTurn('fig')){b._k=unkey(G.cur.k);const e=$('#hskip');if(e)b.appendChild(e)}
  placeBar()}
function placeBar(){const b=$('#spotbar');if(!b||!b.firstChild||!b._k)return;const m=measure(),c=UI.view.s*100,big=UI.tl[key(...b._k)]&&UI.tl[key(...b._k)].classList.contains('lift')?Math.max(c,170):c,[x,y]=toScreen((b._k[0]+.5)*100,(b._k[1]+.5)*100),w=b.offsetWidth,h=b.offsetHeight,g=big/2+6,T=topSafe(),B=m.H-botSafe();
  const lit=[...document.querySelectorAll('#world .glow:not(.sel),#ov .fglow')].filter(e=>e.style.visibility!=='hidden').map(e=>e.getBoundingClientRect());let best=null;
  for(const [px,py] of [[x-w/2,y+g],[x-w/2,y-g-h],[x+g,y-h/2],[x-g-w,y-h/2]]){const X=Math.max(6,Math.min(m.W-w-6,px)),Y=Math.max(T,Math.min(B-h,py)),off=Math.abs(X-px)+Math.abs(Y-py);   // the side that covers the fewest lit things and least of the square itself
    const v=lit.reduce((a,r)=>a+Math.max(0,Math.min(X+w,r.right-m.L)-Math.max(X,r.left-m.L))*Math.max(0,Math.min(Y+h,r.bottom-m.T)-Math.max(Y,r.top-m.T)),0)+off*60;if(!best||v<best.v-1)best={v,X,Y}}
  b.style.transform=`translate(${Math.round(best.X)}px,${Math.round(best.Y)}px)`}
function handInner(){const h=$('#hand');
  if(UI.show&&!G.over){UI.handKey=null;h.classList.remove('hassel');h.innerHTML='<div class="slot" aria-hidden="true"></div>';return}
  if(G.over||!G.cur){h.innerHTML=`<div id="hinfo"><span class="big">Valley complete</span></div>`;return}
  const mine=myTurn(),c=PCOL[G.cur.p];
  if(G.step==='place'){const t=G.cur.t;
    if(!UI.handKey||UI.handKey!==G.turn){UI.handKey=G.turn;UI.deg=UI.rot*90;h.innerHTML=`<button id="htile" style="--c:${c}" aria-label="Turn the tile"><div class="spin">${tileSvg(t,0,illNow(t))}</div></button><button id="hturn" type="button" aria-label="Turn the tile"><i class="tarr"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.5 12a6.5 6.5 0 1 1-2-4.7M17 3.6v4.2h-4.2"/></svg></i><span>Turn</span></button>`;$('#hturn').addEventListener('click',rotate);$('#htile').classList.add('nospin');$('#htile').addEventListener('click',()=>{if(UI.dragJust&&Date.now()-UI.dragJust<450)return;if(myTurn('place'))rotate()});hookDrag($('#htile'));setTimeout(()=>$('#htile')&&$('#htile').classList.remove('nospin'),30)}
    const b=$('#htile');b.disabled=!myTurn('place');b.classList.toggle('mine',myTurn('place'));b.classList.toggle('hf',!!TT[t].half);b.style.setProperty('--c',c);$('#hturn').hidden=!(myTurn('place')&&UI.rots.length>1);
    b.querySelector('.spin').style.transform=`rotate(${UI.deg}deg)`;b.style.setProperty('--unrot',-UI.deg+'deg');giftTray(h);fleeTray(h);halfBack(h);let hp=$('#hplace');const want=!!(UI.sel&&myTurn('place'));h.classList.toggle('hassel',want);
    if(want&&!hp){hp=document.createElement('button');hp.id='hplace';hp.type='button';hp.textContent='Place here';hp.addEventListener('click',()=>{if(UI.sel)placeAt(UI.sel.x,UI.sel.y)});h.appendChild(hp)}else if(!want&&hp)hp.remove();
    if(typeof buyChip==='function')buyChip()}
  else if(G.step==='pre'){UI.handKey=null;if(myTurn())preHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='cart'){UI.handKey=null;if(myTurn())cartHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='keep'){UI.handKey=null;if(myTurn())keepHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='sign'){UI.handKey=null;if(myTurn())signHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='mage'){UI.handKey=null;if(myTurn())mageHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='ferry'||G.step==='fmove'){UI.handKey=null;if(myTurn())ferryHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='flock'){UI.handKey=null;if(myTurn())flockHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='gold'||G.step==='land'||G.step==='fruit'||G.step==='flea'){UI.handKey=null;h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(xp3Step()){UI.handKey=null;if(myTurn())xp3Hand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='wyrm'){UI.handKey=null;h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(isGiftStep()){UI.handKey=null;h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.fair&&(G.step==='throw'||G.step==='toss'||G.step==='grab')){const hk=G.step+':'+G.turn+':'+G.fair.q.length+':'+myTurn()+':'+!!UI.sling;if(UI.handKey===hk&&h.children.length)return;UI.handKey=hk;if(!myTurn())h.innerHTML='<div class="slot" aria-hidden="true"></div>';else if(G.step==='throw')slingHand(h);else meterHand(h)}
  else if(G.step==='fairk'){UI.handKey=null;h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='swapw'&&G.fair){UI.handKey=null;if(myTurn('swapw'))swapHand(h);else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='baz'||G.step==='rob'||G.step==='mark'||G.step==='msg'||G.step==='msg1'||G.step==='wplag'||G.step==='ghost'||G.step==='bet'||G.step==='betw'||G.step==='mkt'||G.step==='capout'){UI.handKey=null;h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='fig'){UI.handKey=null;
    if(myTurn()){const ab=abbotOut(G.cur.p),s=P(G.cur.p).sup,FM=figMoves(G.cur.p),can=new Set(FM.filter(m=>m.act==='fig'||m.act==='gate').map(m=>m.k));h.innerHTML=`<div class="supply" aria-label="Your followers left">${[['meeple',s.f],['champ',s.big],['mason',s.bld],['hog',s.pig],['abbot',s.abb],['reeve',s.may],['cart',s.car],['shepherd',s.shp],['showmaster',s.shw],['shadow',s.ph],['guard',s.grd]].filter(q=>q[1]).map(q=>{const k=Object.keys(FIGICON).find(x=>FIGICON[x]===q[0]);return `<button type="button" data-k="${k}" aria-pressed="${k===UI.figK}" aria-label="${FIGN[k]}, ${q[1]} left"${can.has(k)?'':' disabled'}>${fi(q[0],G.cur.p)}<b>${q[1]}</b></button>`}).join('')||'<em>None left</em>'}${FM.some(m=>m.act==='lady')?`<button type="button" data-k="lady" aria-label="Send a knight home" aria-pressed="${UI.figK==='lady'}">${xpSvg('lady')}</button>`:''}${FM.some(m=>m.act==='spr')?`<button type="button" data-k="spr" aria-label="Call the sprite" aria-pressed="${UI.figK==='spr'}">${xpSvg('sprite')}</button>`:''}${FM.some(m=>m.act==='tower')?`<button type="button" data-k="tower" aria-label="Build a tower floor" aria-pressed="${UI.figK==='tower'}">${xpSvg('tower')}<b>${P(G.cur.p).fl}</b></button>`:''}${FM.some(m=>m.act==='top')?`<button type="button" data-k="top" aria-label="Put a follower on a tower" aria-pressed="${UI.figK==='top'}">${fi('meeple',G.cur.p)}<span style="display:inline-block;width:22px;height:22px">${xpSvg('tower')}</span></button>`:''}${FM.some(m=>m.act==='toll')?`<button type="button" data-k="toll" class="tollb" aria-label="${G.toll.at[G.cur.p]?'Move your toll house':'Put your toll house'}" aria-pressed="${UI.figK==='toll'}">${tollPic(G.cur.p)}</button>`:''}${FM.some(m=>m.act==='barn')?`<button type="button" data-k="brn" aria-label="Granary" aria-pressed="${UI.figK==='brn'}">${xpPiece('brn',G.cur.p)}</button>`:''}${G.whl&&FM.some(m=>m.act==='crown')?`<button type="button" data-k="crown" aria-label="Wheel" aria-pressed="${!!UI.crown}" class="wheelb">${xpSvg('wheel')}</button>`:''}${FM.some(m=>m.act==='bridge')?`<button type="button" data-k="bridge" aria-label="Bridge, ${P(G.cur.p).brg} left" aria-pressed="${UI.figK==='bridge'}">${xpSvg('bridge')}<b>${P(G.cur.p).brg}</b></button>`:''}${FM.some(m=>m.act==='tun')?`<button type="button" data-k="tun" class="tunb" aria-label="Tunnel, ${P(G.cur.p).tun} tokens left" aria-pressed="${!!UI.tun}">${xpSvg('tunnel')}<b>${P(G.cur.p).tun}</b><span>Tunnel</span></button>`:''}${FM.some(m=>m.pr||m.act==='prot')?`<button type="button" data-k="prot" class="protb" aria-label="Protect a follower" aria-pressed="${!!UI.prot}">${xpSvg('fork')}<b>Protect</b></button>`:''}${G.ex.fl&&FM.some(m=>m.act==='fly')?`<button type="button" data-k="fly" aria-label="Send a glider off" aria-pressed="false">${xpSvg('glider')}</button>`:''}${FM.some(m=>m.act==='esc')?`<button type="button" data-k="esc" aria-label="Slip a follower out of the town" aria-pressed="${UI.figK==='esc'}">${xpSvg('esc')}</button>`:''}${FM.some(m=>m.act==='back')?`<button type="button" data-k="back" aria-label="Take a figure home" aria-pressed="${UI.figK==='back'}">${xpSvg('firework')}</button>`:''}${FM.some(m=>m.act==='acro')?`<button type="button" data-k="acro" aria-label="Acrobat" aria-pressed="${UI.figK==='acro'}">${xpSvg('acro')}</button>`:''}${FM.some(m=>m.act==='pyr')?`<button type="button" data-k="pyr" aria-label="Score a full stack" aria-pressed="${UI.figK==='pyr'}">${xpSvg('acro')}<b>15</b></button>`:''}${FM.filter(m=>m.act==='house').map(m=>`<button type="button" data-k="house-${m.b}" aria-label="Put up a ${HOUSE_KIND[m.b][1].toLowerCase()}">${xpSvg(HOUSE_KIND[m.b][0])}<b>${P(G.cur.p).bld[m.b]}</b></button>`).join('')}</div>${ab!=null?`<button id="habb"><b>Abbot home</b><span>+${nbrCount(G.fd[ab].x,G.fd[ab].y)}</span></button>`:''}<button id="hskip">Skip</button>`;if(ab!=null)$('#habb').addEventListener('click',onAbbot);$('#hskip').addEventListener('click',()=>onSkip());for(const b of h.querySelectorAll('.supply button'))b.addEventListener('click',()=>holdFig(b.dataset.k));trimTray(h)}
    else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='cap'){UI.handKey=null;
    if(myTurn()){h.innerHTML='<button id="hskip">Take nobody</button>';$('#hskip').addEventListener('click',()=>performMove({act:'nocap'},sideToAct()))}
    else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}
  else if(G.step==='capin'||G.step==='capov'||G.step==='capout'||G.step==='capend'){UI.handKey=null;
    if(!myTurn(G.step)){h.innerHTML='<div class="slot" aria-hidden="true"></div>';return}
    if(G.step==='capin'){const ks=capKinds(),s=sideToAct();
      h.innerHTML=(ks.length>1?ks.map(k=>`<button type="button" class="capk" data-k="${k}" aria-pressed="${k===capKind()}" aria-label="${FIGN[k]}">${fi(FIGICON[k]||'meeple',s)}</button>`).join(''):'')+'<button id="hskip" type="button">Not now</button>';
      h.querySelectorAll('.capk').forEach(b=>b.onclick=()=>{UI.capK=b.dataset.k;render()});
      $('#hskip').onclick=()=>performMove({act:'capno'},s)}
    else if(G.step==='capend'){h.innerHTML='<button id="hskip" type="button">Stay</button>';$('#hskip').onclick=()=>performMove({act:'capstay'},sideToAct())}
    else h.innerHTML='<div class="slot" aria-hidden="true"></div>'}}
// many extras: more than six pieces in the tray, then those that cannot be used now are left out
function trimTray(h){const B=[...h.querySelectorAll('.supply button')];if(B.length>6)for(const b of B)if(b.disabled&&b.getAttribute('aria-pressed')!=='true')b.remove();h.classList.toggle('many',h.querySelectorAll('.supply button').length>6)}
function holdFig(k){if(k==='crown'){crownTap();return}if(k==='prot'){protTap();return}if(k==='tun'){tunTap();return}if(k==='fly'){flyTap();return}if(UI.figK===k||!myTurn('fig'))return;if(k.startsWith('house-')){if(!UI.moved)performMove({act:'house',b:k.slice(6)},sideToAct());return}UI.figK=k;UI.gateR=null;if(G.wyr||G.tow)xpCam();if(k==='toll')tollCam();sfx('click');renderFigSpots();renderHand();renderStatus();updateGhost()}   // tray: choose which piece to place
// ---------- drag the real tile from the tray onto a glowing square (a tap still turns it) ----------
function glowAt(x,y){for(const g of document.querySelectorAll('#world .glow')){if(g.style.visibility==='hidden')continue;const r=g.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return g}return null}
function hookDrag(b){if(!b||b._dg)return;b._dg=1;
  b.addEventListener('pointerdown',e=>{if(!myTurn('place')||UI.drag)return;UI.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,on:false};try{b.setPointerCapture(e.pointerId)}catch(x){}});
  b.addEventListener('pointermove',e=>{const d=UI.drag;if(!d||d.id!==e.pointerId)return;
    if(!d.on){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<10)return;d.on=true;const gh=document.createElement('div');gh.id='dragtile';gh.style.setProperty('--c',PCOL[G.cur.p]);gh.innerHTML=tileSvg(G.cur.t,UI.rot,illNow(G.cur.t));document.body.appendChild(gh);d.gh=gh;b.classList.add('lifted');sfx('click')}
    const sz=Math.max(60,Math.min(120,UI.view.s*100));d.gh.style.width=d.gh.style.height=sz+'px';d.gh.style.transform=`translate(${e.clientX-sz/2}px,${e.clientY-sz/2}px)`;
    const g=glowAt(e.clientX,e.clientY);if(g!==d.over){if(d.over)d.over.classList.remove('dragover');if(g){g.classList.add('dragover');buzz(6)}d.over=g}});
  const end=e=>{const d=UI.drag;if(!d||d.id!==e.pointerId)return;UI.drag=null;b.classList.remove('lifted');if(!d.on)return;UI.dragJust=Date.now();if(d.gh)d.gh.remove();if(d.over)d.over.classList.remove('dragover');
    if(e.type==='pointerup'&&d.over&&myTurn('place')){const x=+d.over.dataset.x,y=+d.over.dataset.y;if(isLegal(placeMove(x,y,UI.rot),sideToAct()))placeAt(x,y)}};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
function renderStatus(){let t='',tn='';const c=capNow(),sc=c&&UI.cap.score;
  if(UI.why&&myTurn('place')){tn='Not this way';t=UI.why}
  else if(UI.step&&!myTurn()){tn=UI.step.tn;t=UI.step.t}
  else if(sc){tn='Scoring';t=c}
  else if(G.over){tn='Final count';t='Unfinished roads, towns and fields score.'}
  else if(G.step==='rob'){tn=shortName(sideToAct());t='Choose who the robber stands beside.'}
  else if(G.cap&&(G.step==='capin'||G.step==='capov'||G.step==='capout'||G.step==='capend')){const s=sideToAct();
    if(!myTurn()){tn=shortName(s);t='Is in the capital.'}
    else if(G.step==='capin'){tn='The capital';t=capKinds().join()==='abb'?'Only your abbot is left: he may only join the minster.':'A follower inside can help you later. Or not.'}
    else if(G.step==='capov'){tn='The overseer';t='Move him. He blocks that quarter.'}
    else if(G.step==='capout'){tn='The capital';t='Send help, or stay.'}
    else {tn='The market opens';t='Send a farmer, or stay.'}}
  else if(G.fair&&['fairk','throw','swapw','toss','grab'].includes(G.step)){const s=sideToAct(),mine=myTurn(),many=G.pl.filter(q=>q.human).length>1,nx=(s+1)%G.pl.length;
    const L={fairk:['The fair','Pick a game.'],throw:['Your throw','Tap where you aim.'],swapw:['Swap?','Pick who takes the place.'],toss:['Throw to '+shortName(nx),'Stop past the middle.'],grab:['Catch it!','Stop in the green part.']}[G.step];
    if(mine){tn=many?shortName(s):L[0];t=G.step==='throw'?slingLine():L[1]}else{tn=shortName(s);t='Plays at the fair.'}}
  else if(G.step==='bet'||G.step==='betw'){const mine=myTurn();tn=mine&&G.pl.filter(q=>q.human).length<2?'Wagers':shortName(sideToAct());t=!mine?'Thinks about a wager.':G.step==='bet'?'Lay a chip, or not now.':'Pick what the chips count for.'}
  else if(G.mkt&&G.step==='mkt'){const s=sideToAct(),many=G.pl.filter(q=>q.human).length>1;if(!myTurn()){tn=shortName(s);t='Thinks about the market.'}else{tn=many?shortName(s):'The market city';t='Score, or send a follower.'}}
  else if(G.step==='wplag'){tn=myTurn()?'The plague':shortName(sideToAct());t=myTurn()?'Pick the follower who goes home.':'Takes a follower home.';if(myTurn()&&G.pl.filter(q=>q.human).length>1)tn=shortName(sideToAct())+': the plague'}
  else if(xp3Step()){const q=xp3Say();tn=myTurn()?q[0]:shortName(sideToAct());t=myTurn()?q[1]:q[2]}
  else if(G.step==='ghost'){const mine=G.cur.ghq[0]==='m';tn=myTurn()&&G.pl.filter(q=>q.human).length<2?'A ghost':shortName(sideToAct());t=!myTurn()?'Sends a ghost.':mine?'The fog is stopped: pick your own follower for the ghost.':'The fog grows: pick a rival’s follower for the ghost.'}
  else if(G.fv&&G.step==='flea'){tn='The fever';t=myTurn()?'Tap a tile for the flea.':'The fever spreads.'}
  else if(G.ex&&G.ex.tr&&G.step==='fruit'){tn=myTurn('fruit')?'Fruit':shortName(sideToAct());t=myTurn('fruit')?'Pick one, or sell different kinds.':'Looks at the fruit.'}
  else if(G.ex&&G.ex.gi&&isGiftStep()){tn=myTurn()?'Gift':shortName(sideToAct());t=myTurn()?GIFT_LINE[G.step]:shortName(sideToAct())+' uses a gift.'}
  else if(G.ex&&G.ex.ms&&G.step==='msg1'){tn=shortName(sideToAct());t='Tap the follower to score.'}
  else if(G.ex&&G.ex.ms&&G.step==='mark'){tn=shortName(sideToAct());t='Choose which marker moves.'}
  else if(G.ex&&G.ex.ms&&G.step==='msg'){tn=shortName(sideToAct());t='A message from the king.'}
  else if(G.ex&&G.ex.sp&&G.step==='baz'){tn='The bazaar';t=!myTurn()?'Each player gets one tile.':G.baz&&G.baz.pick==null?'Pick a tile for sale.':G.baz&&G.baz.ask.length?'Bid more, or pass.':'Keep the tile, or sell it.'}
  else if(UI.tut&&UI.tutTile){tn='Learn';t='Tap the lit tile to go on.'}
  else if(G.cur){const me=myTurn();const p=P(G.step==='wyrm'?sideToAct():G.cur.p);tn=me&&G.pl.filter(q=>q.human).length<2?'Your turn':`${shortName(p.i)}’s turn`;   // several people: say who
    if(me&&c&&UI.cap.intro&&G.step==='place')t=c;
    else if(me&&G.step==='place'&&UI.prev)t=UI.prev.t;
    else if(me&&G.step==='place'&&UI.sel){let l='';try{l=prevCalc(UI.sel.x,UI.sel.y,UI.sel.r).line}catch(e){}t=(hintsOn()&&l&&!/^Nothing/.test(l)?l+' ':'')+'Place here, or turn the tile.'}
    else if(me&&G.step==='place'){const f=G.pl[G.cur.p].sup.f;t=(G.cur.half?'A half tile: continue the land, or fit another half.':G.cur.bonus?(G.cur.vil?'Village: one more tile! Place it.':'Extra turn! Place your tile.'):isRiver(G.cur.t)?'Place it to continue the river.':'Place it on a yellow square.')+(f===0?' No followers left: just the tile.':f===1?' Last follower in hand.':'')}
    else if(me&&G.step==='wyrm'){tn='The wyrm';t='Step '+(7-G.wyr.mv.left)+' of 6. Tap an arrow.'}
    else if(me&&G.step==='pre')t=validMoves(sideToAct()).some(m=>m.act==='half')?`Draw a tile, or lay one of your half tiles${validMoves(sideToAct()).some(m=>m.act==='abbey')?' or your abbey':''}.`:validMoves(sideToAct()).some(m=>m.act==='draw')?'Draw a tile, or tap a hole for your abbey.':'Place your abbey now, or pass.';
    else if(me&&G.step==='cart'){tn='Your cart';t='Tap where the cart goes on.'}
    else if(me&&G.step==='keep'){tn='Small town';t='Make it a keep, or score it.'}
    else if(G.step==='gold'){tn='Gold';t='Put the second bar on a lit tile.'}
    else if(G.step==='land'){tn='Glider';t=`You flew ${G.cur.roll}. Choose where to land.`}
    else if(G.step==='sign'){tn='Field sign';t=!G.sq||G.sq.add==null?'Choose for all players.':G.sq.add===1?'Add a second follower beside one of yours.':'Take one of these home.';if(G.pl.filter(q=>q.human).length>1&&G.sq&&G.sq.ask&&G.sq.ask.length)tn=`Field sign: ${shortName(P(G.sq.ask[0]).i)}`}
    else if(me&&G.step==='flock'){tn='Your flock';t=`${flockSum(G.cur.p)} sheep. Draw again, or drive home?`}
    else if(me&&G.step==='fig'&&UI.tun)t='Put tokens on two tunnel mouths.';
    else if(me&&G.step==='fig'&&UI.crown)t='A crown space pays 3 when the hog stops there, 6 if alone of two.';
    else if(me&&G.step==='fig'&&UI.prot&&figMoves(G.cur.p).some(m=>m.pr))t='Protected: 4 points here, 2 on the map.';
    else if(me&&G.step==='fig'&&UI.figK==='brn')t='Tap the corner for your granary.';
    else if(G.step==='mage'){tn='Mage or witch';t=me?'Place one of them.':'Places one of them.'}
    else if(G.step==='ferry'){tn='Lay the ferry';t=me?'Pick two roads.':'Lays a ferry.'}
    else if(G.step==='fmove'){tn='Move the ferry?';t=me?'Move it, or leave it.':'Thinks about the ferry.'}
    else if(me&&G.step==='fig'&&UI.figK==='bridge')t='Tap a tile for your bridge.';
    else if(me&&G.step==='fig'&&UI.figK==='lady')t='Tap the knight who goes home.';
    else if(me&&G.step==='fig'&&UI.figK==='spr')t='Tap a follower for the sprite.';
    else if(me&&G.step==='fig'&&UI.figK==='tower')t='Tap a base or tower to build on.';
    else if(me&&G.step==='fig'&&UI.figK==='top')t='Tap a tower. It closes.';
    else if(me&&G.step==='fig'&&UI.figK==='toll')t='Tap a crossroads for your toll house.';
    else if(me&&G.step==='fig'&&G.ex.ph&&G.cur.ph)t='Add your shadow helper, or Skip.';
    else if(me&&G.step==='fig'&&UI.figK==='acro')t='Tap an acrobat tile.';
    else if(me&&G.step==='fig'&&UI.figK==='esc')t='Tap a follower to slip out of the town.';
    else if(me&&G.step==='fig'&&UI.figK==='back')t='Tap a figure to take it home.';
    else if(me&&G.step==='fig'&&UI.figK==='pyr')t='Tap a full stack to score it.';
    else if(me&&G.step==='cap'){tn='The tower';t='Tap a follower to take, or nobody.'}
    else if(me&&G.step==='fig'&&figMoves(G.cur.p).some(m=>m.act==='gate'&&m.k===UI.figK))t='Add it here, or anywhere through the gate.';
    else if(me)t=!UI.figs.length?'Call your abbot home, or Skip.':UI.figK==='abb'?'Add your abbot, or Skip.':`Add a ${FIGN[UI.figK]||'follower'}, or Skip${canTrade()?' to trade markers':''}.`;
    else t=c||shortName(p.i)+' is choosing.'}
  if(UI.stg&&G&&!G.over)t=FG.line()||t;
  say(t,tn,'')}
// ---------- turn bookkeeping ----------
function syncTurn(){if(!G||G.over||!G.cur||UI.show)return;const key=G.turn+':'+G.step+(G.step==='wyrm'?G.wyr.mv.left:'')+(G.step==='wplag'?G.wq[0]:'')+(G.step==='ghost'?G.cur.ghq.join(''):'')+(G.step==='bet'?':b'+G.cur.betQ.length:'')+(G.fair&&['fairk','throw','swapw','toss','grab'].includes(G.step)?G.step+'@'+G.fair.q.length:'')+(G.step==='mark'?':m'+G.mkq.length+':'+(G.cur.msgN||0):'')+(G.step==='capout'&&G.cur.coq?':'+G.cur.coq.length:'')+(G.step==='mkt'&&G.cur.mq?':'+G.cur.mq.length:'')+(G.step==='capend'&&G.cap.eq?':'+G.cap.eq.length:'')+(G.ex.sp&&G.step==='fig'?':'+(G.cur.br||[]).length:'')+(G.ex.sp&&G.step==='baz'&&G.baz?':'+bazKey():'')+(G.cur.esc?':esc':'')+(G.cur.ph?':ph':'')+(G.cur.askN?':q'+G.cur.askN:'')+(G.step==='sign'&&G.sq?':'+G.sq.add+':'+G.sq.ask.length:'');if(key===UI.stepKey)return;UI.stepKey=key;UI.gateR=null;UI.prot=false;UI.tun=false;UI.crown=false;UI.giftOpen=false;UI.fleeOpen=false;UI.fleeS=null;
  if(G.ex.gi&&isGiftStep()){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn())UI.camDue=()=>giftCam();return}
  if(G.step==='rob'||G.ex.tr&&G.step==='fruit'||G.ex.sp&&G.step==='baz'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;return}
  if(G.step==='bet'||G.step==='betw'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn())UI.camDue=()=>betCam();return}
  if(xp3Step()){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn())UI.camDue=()=>xp3Cam();return}
  if(G.step==='ghost'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn('ghost'))UI.camDue=()=>ghostCam();return}
  if(G.step==='wplag'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn('wplag'))UI.camDue=()=>plagueCam();return}
  if(G.fair&&(G.step==='throw'||G.step==='fairk')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.fairK=G.fair.k;UI.camDue=()=>{if(G.fair)slingCam()};return}
  if(G.fair&&(G.step==='toss'||G.step==='grab')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;return}
  if(G.fair&&G.step==='swapw'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn('swapw'))UI.camDue=()=>swapCam();return}
  if(G.cap&&(G.step==='capin'||G.step==='capov'||G.step==='capout'||G.step==='capend')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn(G.step))UI.camDue=()=>capStepCam();return}
  if(G.mkt&&G.step==='mkt'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn('mkt'))UI.camDue=()=>mktStepCam();return}
  if(G.fv&&G.step==='flea'){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;if(myTurn('flea'))UI.camDue=()=>fleaCam();return}
  if(myTurn('place')){UI.legal=legalPlacements(G.cur.t);if(G.ex.sp)UI.legal=UI.legal.concat(bridgeLegal());UI.rots=[...new Set(UI.legal.map(g=>g.r))].sort();UI.hint=null;
    const cnt=r=>UI.legal.filter(g=>g.r===r).length;let best=UI.rots[0];for(const r of UI.rots)if(cnt(r)>cnt(best))best=r;UI.rot=best;
    if(hintOn()){try{const plan=aiPlan(G.cur.p,'normal');UI.hint={x:plan.place.x,y:plan.place.y,r:plan.place.r};UI.rot=plan.place.r;UI.hintFig=null}catch(e){UI.hint=null}}
    UI.deg=UI.rot*90;UI.user=false;UI.sel=null;UI.camDue=()=>camAim()}
  else if(myTurn('fig')){UI.legal=[];UI.hintFig=hintOn()?bestFigNow(G.cur.p,'normal'):null;UI.figK='f';if(!UI.user)UI.camDue=figMoves(G.cur.p).some(m=>m.act==='gate')?()=>xpCam():figMoves(G.cur.p).some(m=>m.act==='esc'||m.act==='back')?()=>festCam():!figMoves(G.cur.p).some(m=>m.act==='fig')&&figMoves(G.cur.p).some(m=>m.act==='toll')?()=>tollCam():()=>zoomTile(G.cur.k,true)}
  else if(myTurn('pre')){UI.legal=[];UI.camDue=()=>preCam()}
  else if(myTurn('cart')){UI.legal=[];UI.camDue=()=>cartCam()}
  else if(myTurn('keep')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>keepCam()}
  else if(myTurn('sign')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>signCam()}
  else if(myTurn('mage')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>mageCam()}
  else if(G.ex&&G.ex.ms&&(myTurn('msg')||myTurn('msg1')||myTurn('mark'))){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>myTurn('msg1')?msgCam():zoomTile(G.cur.k,true)}
  else if(myTurn('ferry')||myTurn('fmove')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>ferryCam()}
  else if(myTurn('gold')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>goldCam()}
  else if(myTurn('land')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>landCam()}
  else if(G.ex&&G.ex.tr&&myTurn('fruit')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>zoomTile(G.cur.k,true)}
  else if(myTurn('flock')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>flockCam()}
  else if(myTurn('cap')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>capCam()}
  else if(myTurn('wyrm')){UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null;UI.camDue=()=>{const [x,y]=unkey(G.wyr.at);if(PHONE())tweenView(frameCells([[x-1,y-1],[x+1,y+1]],GLOWMIN(),CAMMAX()),420);else camSpot(x,y)}}
  else{UI.legal=[];UI.hint=null;UI.hintFig=null;UI.sel=null}}
// ---------- the main render ----------
function render(){if(!G)return;syncTurn();slingSync();renderTop();renderTiles();renderGlows();renderMeeples();renderNeutrals();renderMapChips();renderTolls();renderCo();renderFigSpots();wyrmSpots();renderHand();ferryRing();renderStatus();bazPanel();robPanel();fairPanel();betPanel();capoutPanel();marketPanel();fruitPanel();giftPanel();msgPanel();renderSheet();if(UI.camDue){const f=UI.camDue;UI.camDue=null;f()}updateGhost();placeOverlay();ensureGlowVisible();setTimeout(ensureGlowVisible,500);hlpAfter()}
function save(){if(UI.stg){FG.save();return}if(UI.tut||UI.coach||UI.lesson)return;try{if(G&&!G.over&&G.pl.some(p=>p.human)&&!UI.camp)localStorage.setItem(SAVE,JSON.stringify(G));else localStorage.removeItem(SAVE)}catch(e){}}
function refresh(){if(UI.sim||!G)return;const mv=UI.mv,ev=UI.fx.slice(UI.fxSeen),keep=UI.step;UI.mv=null;const fl=UI.flown;stopShow();UI.flown=fl;UI.step=keep;const L=showOn()?showSteps(ev,mv):[];
  if(!L.length){settle();return}
  for(const f of ev)if(f.t==='score')for(const w of f.x.win)UI.owe[w]=(UI.owe[w]||0)+f.x.pts;if(G.over)for(const p of G.pl)UI.owe[p.i]=(UI.owe[p.i]||0)+Object.values(p.end).reduce((a,b)=>a+b,0);
  UI.show=true;UI.legal=[];render();save();playFx();runSteps(L,()=>{if(!G.over)UI.owe={};settle()})}
// nothing left to show: draw the real state and open the next turn
function settle(){if(!G.over&&P(sideToAct()).human)UI.step=null;render();save();playFx();if(UI.coach)try{coachTick()}catch(e){console.error(e)}if(UI.stg&&FG.tick())return;if(G.over)finishUp();else schedAI()}
// ---------- actions ----------
function rotate(){if(!myTurn('place')||UI.rots.length<2){return}if(!tutGate({what:'rotate'}))return;const i=UI.rots.indexOf(UI.rot),n=UI.rots[(i+1)%UI.rots.length];UI.deg+=((n-UI.rot+4)%4||4)*90;UI.rot=n;sfx('click');if(UI.sel){if(UI.legal.some(g=>g.r===n&&g.x===UI.sel.x&&g.y===UI.sel.y))UI.sel.r=n;else UI.sel=null}renderGlows();renderHand();renderStatus();if(UI.sel){try{pvHighlight(prevCalc(UI.sel.x,UI.sel.y,n).hl)}catch(e){}}else{pvHighlight(null);camAim(350)}updateGhost();placeOverlay();ensureGlowVisible();const b=$('#htile');if(b)b.querySelector('.spin').style.transform=`rotate(${UI.deg}deg)`}
function onGlow(x,y){if(UI.moved||!myTurn('place'))return;if(!isLegal(placeMove(x,y,UI.rot),sideToAct()))return;
  if((UI.lastPT==='touch'||UI.lastPT==='pen')&&!UI.tut&&!(UI.sel&&UI.sel.x===x&&UI.sel.y===y&&UI.sel.r===UI.rot)){selSpot(x,y);return}placeAt(x,y)}
function placeAt(x,y){if(!myTurn('place'))return;{const gc=$('#goal');if(gc)gc.remove()}const m=placeMove(x,y,UI.rot);if(!isLegal(m,sideToAct()))return;if(!tutGate({what:'place',x,y}))return;if(UI.stg)FG.placed();UI.sel=null;UI.hint=null;UI.humanTurns++;pvHide();buzz(14);ratingBegin(x,y,UI.rot);performMove(m,sideToAct())}
function onFig(m){if(UI.moved||!myTurn('fig'))return;if(UI.stg){if(FG.ask(m))return;FG.claimed(m)}if(!tutGate({what:'fig',k:m.k,l:m.l}))return;UI.hintFig=null;ratingFig(m);buzz(10);const k=G.cur.k;performMove(m,sideToAct());ratingEnd();markSeen();camArea(k)}
function onSkip(){if(!myTurn('fig'))return;if(!tutGate({what:'skip'}))return;UI.hintFig=null;ratingFig(null);const k=G.cur.k;performMove({act:'skip'},sideToAct());ratingEnd();markSeen();camArea(k)}
function onAbbot(){if(!myTurn('fig'))return;UI.hintFig=null;ratingFig(null);const k=G.cur.k;performMove({act:'abb'},sideToAct());ratingEnd();markSeen();camArea(k)}   // my abbot comes home early and scores what stands around him
function buzz(ms){try{if(navigator.vibrate&&!UI.sim)navigator.vibrate(ms)}catch(e){}}
function markSeen(){if(UI.first&&UI.humanTurns>=2){UI.first=false;try{localStorage.setItem('rv_seen','1')}catch(e){}}}
// ---------- computer turns: show its tile, then place, then the follower, each about half a second ----------
function aiAct(){UI.aiT=0;if(!G||G.over||UI.aiFly)return;const s=sideToAct();if(s<0||P(s).human)return;const m=UI.stg?FG.rival(s):aiMove(s);if(!m)return;
  if(showOn()){showAI(m,s);return}
  const r=performMove(m,s);if(!r.success)console.error('ai move failed',r.error)}
function schedAI(){if(UI.aiT||!G||G.over||window.GXR&&GXR.isOpen())return;const s=sideToAct();if(s<0||P(s).human)return;const on=showOn();if(on&&G.step==='place')showCap(s,G.turn===1&&G.log.some(l=>/drawn to start/.test(l.t))?`${who(s)} was drawn to start.`:`${who(s)} draws a tile.`);UI.aiT=setTimeout(aiAct,on?pace(1300):Math.max((G.step==='place'?AIDELAY:AIDELAY*1.1)/UI.speed,capRemain()))}
function aiNow(){if(hurry())return;if(UI.capQ&&UI.capQ.length)UI.capQ.length=0;if(UI.aiT){clearTimeout(UI.aiT);aiAct()}}
// ---------- effects: scores light up the feature and fly to the seat chip ----------
function playFx(){const list=UI.fx.slice(UI.fxSeen);UI.fxSeen=UI.fx.length;let n=0;
  for(const f of list){if(UI.coach)try{coachFx(f)}catch(e){console.error(e)}if(UI.stg)FG.fx(f);if(f.t==='fig'){const lf=lastFig();if(lf&&lf.p>=0&&!P(lf.p).human)UI.recap=`${lf.nm} took a ${lf.ty}.`}else if(f.t==='turn'&&!P(f.x).human)UI.recap='';try{rvTrack(f)}catch(e){console.error(e)}}
  if(G&&G.over)try{rvFlush()}catch(e){}

  for(const f of list){if(UI.show&&/^(score|home|goods|discard|turn)$/.test(f.t))continue;if(f.t==='place'){sfx('place');try{thud(f.x)}catch(e){}buzz(18)}else if(f.t==='fig')sfx('fig');else if(f.t==='home')sfx('home');else if(f.t==='goods')sfx('goods');else if(f.t==='discard')sfx('bad');else if(f.t==='turn'&&!P(f.x).human)sfx('turn');
    else if(f.t==='score'){const d=f.x,delay=n++*520;try{capSet(scoreCap(d,false),1500,true)}catch(e){}setTimeout(()=>scorePop(d),delay)}}}
// one line per rival turn: "Cobalt placed a road and a follower: +3"
function rvTrack(f){const R=UI.rv;
  if(f.t==='turn'){rvFlush();if(G&&!P(f.x).human&&human())UI.rv={p:f.x,ty:'',fig:'',pts:0};return}
  if(!R)return;
  if(f.t==='place'){const T=G.tiles[f.x];if(T){const ts=TSEG[T.t].map(q=>q.ty);R.ty=ts.includes('C')?'town':ts.includes('M')?'priory':ts.includes('R')?'road':'field'}}
  else if(f.t==='fig'){const e=G.log.slice(0,8).map(l=>l.t.match(/^(.+?) (?:sets|puts) an? (.+?)(?: \(\w+\))? on the (\w+)\.$/)).find(Boolean);if(e&&e[1]===P(R.p).nm){R.fig=e[2];R.ty=e[3]}}
  else if(f.t==='score'){const d=f.x,w=d.win&&d.win.length?d.win:[d.by];if(w.includes(R.p))R.pts+=d.pts}}
function rvFlush(){const R=UI.rv;UI.rv=null;if(!R||!R.ty||!G)return;const nm=who(R.p);   // R9: a long story name ("The Sable Baron") keeps the caption to 8 words
  const line=`${nm} placed a ${R.ty}${R.fig?' and a '+R.fig:''}${R.pts?': +'+R.pts:'.'}`;UI.rvLine=line;if(!showOn())capSet(line,3400,false,true,true)}
// r -1 (a pyr or a sprite on a stack) stands on its tile k; no k: caption only
function featCells(r,k){const F=G.fd[r];if(!F)return k!=null?[unkey(k)]:[];if(isRing(F))return [[F.x,F.y]];return (F.tiles||[]).map(unkey)}
function scorePop(d,final){if(!G)return;const cells=featCells(d.r,d.k);if(!cells.length)return;sfx('score');
  for(const [x,y] of cells){const e=UI.tl[key(x,y)];if(e){e.classList.remove('lit');void e.offsetWidth;e.classList.add('lit')}}
  const cx=cells.reduce((a,c)=>a+c[0],0)/cells.length+.5,cy=cells.reduce((a,c)=>a+c[1],0)/cells.length+.5;
  const w=d.win.length?d.win:[d.by||0];
  w.forEach((i,j)=>{const e=document.createElement('div');e.className='pop';e.style.setProperty('--c',PCOL[i]);{const F=G.fd[d.r];e.innerHTML='+'+d.pts+'<small>'+(F?FEATW[F.ty]:'')+'</small>'}let dy=-j*30;{const [px,py]=toScreen(cx*100,cy*100);for(let k=0;k<8;k++){const hit=[...$('#ov').querySelectorAll('.pop')].some(o=>{if(!o._o)return false;const [ox,oy]=toScreen(o._o.wx,o._o.wy);return Math.abs(ox+o._o.dx-px)<70&&Math.abs(oy+o._o.dy-(py+dy))<44});if(!hit)break;dy-=46}}addOv(e,cx*100,cy*100,{dy});placeOverlay();try{keepPops()}catch(x){}
    const chip=document.querySelector(`.seat[data-i="${i}"]`),b=boardEl().getBoundingClientRect();
    setTimeout(()=>{const o=e._o;if(chip&&!final){const c=chip.getBoundingClientRect();const [sx,sy]=toScreen(o.wx,o.wy);e.style.transform=`translate(${c.left+c.width/2-b.left}px,${c.top+c.height/2-b.top}px) translate(-50%,-50%) scale(.6)`;e.style.opacity='.1';e._o=null}else e.style.opacity='0';bumpSeat(i)},final?900:700);
    setTimeout(()=>{e.remove();try{placeOverlay()}catch(x){}},final?1900:1700)})}
// ---------- the end: unfinished features score one by one, then the result ----------
const FINAL0=450,FINALSTEP=240;   // end count: brisk (~3 s), whole valley in view, tap to skip
// the end count shows the whole valley, centred below the status line (smaller tiles than play allows)
function endView(){const m=measure(),f=fitCells(G.order.map(unkey),m),ts=topSafe(),bs=Math.max(70,botSafe());
  const w=f.w,h=f.h,c=Math.max(14,Math.min(MAXC,(m.W-16)/w,(m.H-ts-bs-8)/h)),sc=c/100;UI.user=true;
  tweenView({s:sc,x:m.W/2-f.cx*100*sc,y:ts+(m.H-ts-bs)/2-f.cy*100*sc},420)}
function finalPops(){if(G.co)return 0;const fs=finalScores();let n=0;const dets=fs.det.filter(d=>d.ty==='F'?d.n:true).slice(0,10);
  for(const d of dets){const pts=d.ty==='F'?d.ptsBy[d.win[0]]:d.pts;if(!pts)continue;setTimeout(()=>scorePop({r:d.r,pts,win:d.win},true),FINAL0+n*FINALSTEP);n++}
  return n}
function tutFinalPops(){if(UI.tut){if(showOn())finalShow(()=>{});else finalPops()}}
function finishUp(){if(UI.endShown)return;UI.endShown=true;UI.aiT&&clearTimeout(UI.aiT);UI.aiT=0;if(UI.coach){if(showOn()){finalShow(()=>{try{coachEnd()}catch(e){console.error(e)}});return}const n=finalPops();setTimeout(()=>{try{coachEnd()}catch(e){console.error(e)}},Math.min(8000,1400+n*700));return}if(UI.tut)return;if(UI.stg){try{endView()}catch(e){}if(showOn())finalShow(()=>beat(900,()=>FG.end()));else{const n=finalPops();setTimeout(()=>FG.end(),1400+n*FINALSTEP)}return}if(UI.lesson){try{endView()}catch(e){}if(showOn())finalShow(()=>{});else finalPops();return}sfx('win');
  try{endView()}catch(e){}const on=showOn(),n=on?0:finalPops();
  const wait=Math.min(3400,FINAL0+n*FINALSTEP+1300);let gone=false;
  const plate=document.createElement('div');plate.id='endplate';plate.setAttribute('role','status');plate.innerHTML='<b>Final count</b><small>Tap to skip</small>';$('#app').appendChild(plate);
  const go=()=>{if(gone)return;gone=true;clearTimeout(tm);stopShow();renderTop();plate.remove();document.removeEventListener('pointerdown',skip,true);if(!G||!G.over)return;if(UI.camp&&typeof campFinish==='function'){campFinish();return}showResult()};
  const skip=e=>{e.preventDefault();e.stopPropagation();go()};setTimeout(()=>document.addEventListener('pointerdown',skip,true),250);
  let tm=0;if(on)finalShow(()=>{tm=setTimeout(go,pace(1200))});else tm=setTimeout(go,UI.reduce?300:wait)}
// the result table: winner first, points per kind so a new player sees why
function resTable(){const ps=[...G.pl].sort((a,b)=>b.score-a.score),v=(p,k)=>((p.sc||{})[k]||0)+((p.end||{})[k]||0);
  const rows=[['road','Roads'],['town','Towns'],['priory','Priories'],['field','Farms']];if(G.ex.tb)rows.push(['goods','Goods']);if(G.pl.some(p=>v(p,'extra')>0))rows.push(['extra','Extras']);
  return `<table class="restab"><thead><tr><th></th>${ps.map(p=>`<th style="--c:${PCOL[p.i]}"><i></i>${esc(seatName(p))}</th>`).join('')}</tr></thead><tbody>${rows.map(([k,l])=>`<tr><th>${l}</th>${ps.map(p=>`<td>${v(p,k)}</td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th>Total</th>${ps.map(p=>`<td>${p.score}</td>`).join('')}</tr></tfoot></table>`}
function showResult(){if(G.co){coResult();return}const win=G.over.win,me=G.pl.find(p=>p.human);const iWon=me&&win.includes(me.i)&&win.length===1;const many=G.pl.filter(p=>p.human).length>1;
  const title=many?(win.length>1?'A tie!':P(win[0]).nm+' wins'):!human()?G.winText:win.length>1?'A tie!':iWon?'You win!':P(win[0]).nm+' wins';
  const rv=win.length===1&&!G.pl[win[0]].human?G.pl[win[0]]:G.pl.find(p=>!p.human),line=many||UI.camp||typeof STORY==='undefined'||!me?'':(win.length>1?STORY.quickTie:iWon?STORY.quickWin:STORY.quickLose(rv?rv.nm:'The rival'));
  $('#modal').innerHTML=`<div class="scrim"><div class="card" role="dialog" aria-label="Result"><h2>${esc(title)}</h2>${line?`<p class="sub">${esc(line)}</p>`:''}${resTable()}<div class="resbtns"><button class="btn big" data-a="again">Play again</button><button class="btn alt" data-a="menu">Menu</button></div></div></div>`;
  $('#modal').querySelector('[data-a=again]').onclick=()=>beginGame(UI.lastOpts);$('#modal').querySelector('[data-a=menu]').onclick=()=>showStart()}
// ---------- start screen, menu, rules ----------
function savedGame(){try{const g=JSON.parse(localStorage.getItem(SAVE));return g&&g.v===1&&!g.over?g:null}catch(e){return null}}
// the extras: every offered box is on from the first visit; a box not offered yet (h) stays off. The abbot belongs to today's base box.
const XTRA=Object.fromEntries([['river','River'],['ic','Taverns'],['tb','Merchants'],...XPBOX.filter(q=>!q.r).map(q=>[q.k,q.l])]),XNOTYET=[],XASK=['ms'],XSTART=['sc','wr','cp','wf','fm','gh','mp'],XDONE=Object.keys(XTRA).filter(k=>k!=='mk'&&!XNOTYET.includes(k)&&!XASK.includes(k)&&!XSTART.includes(k)&&!XPBOX.some(q=>q.k===k&&q.h));   // XNOTYET: coverage.json still has open rows; XASK: finished, but it asks at every scoring, so it is switched on by hand
// boxes with a start of their own (XSTART) forbid the rivers and each other: the rivers are on by default; switching one on switches the others off
function startPick(o,k){if(o[k]&&XTRA[k])o.co=0;if(k==='mk'&&o.mk&&!o.mp){o.mp=true;startPick(o,'mp')}if(k==='cz'&&o.cz)o.sh=o.sg=true;   // the sixth shrine belongs to these two
  if(o[k]&&XSTART.includes(k))for(const q of ['river','r2','r3',...XSTART])if(q!==k)o[q]=false;if(k==='river'&&!o.river)o.r3=false;if(k==='r3'&&o.r3)o.river=true;if(o[k]&&(k==='river'||k==='r2'||k==='r3'))for(const q of XSTART)o[q]=false}
const xOn=o=>Object.keys(XTRA).filter(k=>o[k]);
const xLine=o=>{if(o.co)return `Together against the fog, level ${o.co}`;const n=xOn(o).length;return n?`With ${n} extra${n>1?'s':''}`+(n>8?'. Tap one below to switch it off.':': '+xOn(o).map(k=>k==='mp'?'the map '+MAPS[o.map-1].nm:XTRA[k]).join(', ')):'Base box only'};
function setExtras(all){const o=UI.setup;o.co=0;for(const k in XTRA)o[k]=all&&XDONE.includes(k);setupSave()}
function setupClamp(){const o=UI.setup;if(!MAPS[o.map-1])o.map=1;if(!VILS[o.vil])o.vil=0;const co=o.co,cap=o.ic&&!co?6:5;if(o.r3)o.river=true;if(o.river||o.r2)startPick(o,o.river?'river':'r2');else{const k=XSTART.find(q=>o[q]);if(k)startPick(o,k)}if(!o.mp)o.mk=false;o.co=co;o.people=Math.max(1,Math.min(cap,o.people));o.rivals=Math.max(o.people>1||o.co?0:1,Math.min(cap-o.people,o.rivals))}
function showStart(){if(UI.stg)FG.leave();setupClamp();closeMenu();UI.endShown=false;const o=UI.setup,sv=savedGame();
  const chips=(k,vals)=>vals.map(v=>`<button class="opt" data-k="${k}" data-v="${v[0]}" aria-pressed="${o[k]===v[0]}">${v[1]}</button>`).join('');
  const tg=(k,t)=>`<button class="opt" data-t="${k}" aria-pressed="${!!o[k]}">${t}</button>`;
  const rivalVals=(o.co?[[0,'Alone'],[1,'1 helper'],[2,'2 helpers'],[3,'3 helpers']]:[[1,'1 rival'],[2,'2 rivals'],[3,'3 rivals']]).filter(v=>v[0]<=(o.ic?6:5)-o.people);
  const moreOn=[...(o.people>1?[o.people+' people']:[]),...(o.rivals>3?[o.rivals+' rivals']:[]),...XPBOX.filter(q=>q.r&&o[q.k]).map(q=>q.l)].join(', ');
  $('#modal').innerHTML=`<div class="scrim"><div class="card" role="dialog" aria-label="Start"><h1>Rampart &amp; Vine</h1><p class="sub">${STORY.quickTitle}</p>${FG.done()&&!FG.saved()?'':FG.btn()}<button class="btn ${FG.done()&&!FG.saved()?'big':'alt'}" data-a="play">${o.co?'Together, level '+o.co:o.rivals===0?'Play together':'Play vs computer'}${xOn(o).length&&!o.co?', '+xOn(o).length+' extra'+(xOn(o).length>1?'s':''):''}</button>
    <div class="bxrow"><button class="btn alt" data-a="story">Journey</button><button class="btn alt" data-a="boxes">Boxes and cards</button></div>${sv?`<button class="btn alt" data-a="cont">Continue game</button>`:''}${FG.done()&&!FG.saved()?FG.btn():''}
    <div class="opts">${chips('rivals',rivalVals)}</div>${o.co?'':`<div class="opts">${chips('lv',[['easy','Easy'],['normal','Normal'],['hard','Hard']])}</div>`}
    <div class="opts">${tg('abb','Abbot')}${tg('river','River')}${tg('ic','Taverns')}${tg('tb','Merchants')}</div>
    <button class="btn alt" data-a="more">Extras and more players${moreOn?`<small>${esc(moreOn)}</small>`:''}</button></div></div>`;
  const m=$('#modal');m.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.dataset.k)o[b.dataset.k]=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;else{o[b.dataset.t]=!o[b.dataset.t];startPick(o,b.dataset.t)}setupSave();showStart()});
  m.querySelector('[data-a=first]').onclick=()=>FG.go();m.querySelector('[data-a=play]').onclick=()=>beginGame();m.querySelector('[data-a=story]').onclick=()=>{if(typeof campOpen==='function')campOpen()};m.querySelector('[data-a=more]').onclick=()=>showMore();
  const c=m.querySelector('[data-a=cont]');if(c)c.onclick=loadSaved}
// two pages: the short menu, and behind it every switch (page==='set')
function openMenu(page){const set=page==='set',was=$('#menu');if(was){if(!set)return closeMenu();was.remove();document.removeEventListener('pointerdown',menuAway,true)}
  const d=document.createElement('div');d.id='menu';d.className='menu'+(set?' mset':'');d.setAttribute('role','dialog');d.setAttribute('aria-label',set?'Settings':'Menu');
  if(set)d.innerHTML=`<button class="opt" data-a="back">Back to the menu</button><button data-a="hints">Hints: ${UI.hints?'on':'off'}</button><button data-a="fit">Show the whole valley</button><button data-a="snd">Sound: ${SND.on?'on':'off'}</button><button data-a="mus">Music: ${SND.music?'on':'off'}</button><button data-a="musicp">Choose music</button><button data-a="paint">Pictures: ${PAINT_ON?'painted':'simple'}</button><button data-a="spd">Computer speed: ${UI.speed>1?'fast':'normal'}</button><button data-a="story">Journey</button>${typeof GXH!=='undefined'?GXH.settingsHTML({rowClass:'srow',btnClass:'opt'}):''}`;
  else d.appendChild(GXM.menuList([['How to play','rules'],['Practise one rule','prac'],['Boxes and cards','bx'],['Diary','log'],['New game','new']].concat(UI.coach?[['Leave tutorial','leave']]:[]),()=>openMenu('set'),closeMenu));
  document.body.appendChild(d);d.onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.gxh||b.hasAttribute('data-gxt-open')||!b.dataset.a)return;const a=b.dataset.a;closeMenu();if(a==='back')return openMenu();
    if(a==='leave')coachLeave();else if(a==='fit')refit(true);else if(a==='rules')showRules();else if(a==='prac')FG.practise();else if(a==='bx')BXP.open();else if(a==='log')showLog();else if(a==='hints')setHints(!UI.hints);else if(a==='snd')toggleSound();else if(a==='mus')toggleMusic();else if(a==='musicp')musicOpen();else if(a==='paint')paintToggle();else if(a==='spd'){UI.speed=UI.speed>1?1:3;try{localStorage.setItem('rv_fast',UI.speed>1?'1':'0')}catch(e){}}
    else if(a==='story'&&typeof campOpen==='function')campOpen();else if(a==='new'){UI.camp=null;showStart()};
    if(/^(hints|snd|mus|paint|spd)$/.test(a))openMenu('set')};
  setTimeout(()=>document.addEventListener('pointerdown',menuAway,true),0)}
function menuAway(e){if(!e.target.closest('#menu,#menubtn'))closeMenu()}
function closeMenu(){const d=$('#menu');if(d)d.remove();document.removeEventListener('pointerdown',menuAway,true);if(d)hlpAfter()}
function closeWin(){const m=$('#modal');if(m&&m.querySelector('.card[data-win]'))m.innerHTML=''}
function openWin(label,body){closeMenu();$('#modal').innerHTML=`<div class="scrim" data-win-scrim><div class="card drawer" data-win role="dialog" aria-label="${label}"><button type="button" class="winx" aria-label="Close ${label}" data-a="x">&times;</button><h2>${label}</h2>${body}</div></div>`;const sc=$('#modal .scrim');sc.addEventListener('click',e=>{if(e.target===sc||e.target.closest('[data-a=x]'))closeWin()})}
function showRules(){closeMenu();closeWin();GXR.open()}   // the book: rules.js
function youSay(t){const p=G.pl.filter(q=>q.human);if(p.length!==1)return t;const n=p[0].nm;return t.replace(new RegExp(n+' (draw|place|put|score|take|win)s\\b','g'),'You $1').replace(new RegExp('(^|\\. )'+n+'’s','g'),'$1Your').split(n).join('You')}
function showLog(){const L=(G&&G.log||[]).slice(0,40);openWin('Diary',L.length?`<ul class="dlog">${L.map(e=>{const p=G.pl.find(q=>e.t.startsWith(q.nm));return `<li>${p?fi('meeple',p.i):'<i></i>'}<span>${esc(youSay(e.t))}</span></li>`}).join('')}</ul>`:'<p class="raim">Nothing has happened yet.</p>')}
// ---------- new game / continue ----------
function beginGame(o){UI.stg=o&&o.stg||null;UI.lesson=!!(o&&o.lesson);UI.camp=o&&o.camp?o.camp:null;if(o&&!o.camp||!o)o=o||setupOpts();UI.lastOpts=UI.lesson?setupOpts():o;resetUI();DEFSEED=o.seed!=null?o.seed:null;newGame(o);$('#modal').innerHTML='';UI.humanTurns=0;refit(false);showGoal();}
function showGoal(){const o=$('#goal');if(o)o.remove();return;if(UI.coach||UI.tut||UI.sim||!G||!human()||/[?&]scn=/.test(location.search))return;const d=document.createElement('section');d.id='goal';d.setAttribute('aria-label','Goal');
  d.innerHTML='<h2>How you win</h2><p class="gwin">Have the most points when the last tile is laid.</p><ul><li>Put a follower on a road, town or priory.</li><li>Finish it, and you score. Towns pay double.</li><li>Farmers in fields score at the very end.</li></ul><button type="button" id="goalok">Got it, start</button>';
  $('#app').appendChild(d);$('#goalok').addEventListener('click',()=>d.remove())}
function setupOpts(){setupClamp();   // co: together against the fog, its own tiles only
  const s=UI.setup,np=s.people+s.rivals,seats=[];for(let i=0;i<np;i++)seats.push(i<s.people?'human':'ai');return {np,seats,lv:seats.map(()=>s.co?'hard':s.lv),draw:true,ex:s.co?{co:s.co}:Object.assign({river:s.river,ic:s.ic,tb:s.tb,abb:s.abb},Object.fromEntries(XPBOX.filter(q=>!q.r).map(q=>[q.k,!!s[q.k]])),s.mp?{map:s.map,...(s.vil?{vil:s.vil}:{})}:{}),...(XPBOX.some(q=>q.r&&s[q.k])?{rules:Object.fromEntries(XPBOX.filter(q=>q.r&&s[q.k]).map(q=>[q.k,true]))}:{})}}
function resetUI(){stopShow();document.querySelectorAll('.cap-svg,.cap-fig,.wheel-svg,.wheel-fig,.wheel-hog-svg').forEach(e=>e.remove());UI.mv=null;{const pi=$('#pinfo');if(pi)pi.remove()}UI.recap="";UI.rv=null;UI.rvLine="";UI.capQ=[];UI.cap=null;UI.capCur=0;clearTimeout(UI.capT);UI.fx.length=0;UI.fxSeen=0;UI.turn=-1;UI.stepKey='';UI.endShown=false;UI.handKey=null;UI.aiT&&clearTimeout(UI.aiT);UI.aiT=0;for(const k in UI.tl)UI.tl[k].remove();UI.tl={};for(const k in UI.mp)UI.mp[k].remove();UI.mp={};$('#ov').innerHTML='';UI.seenInit=false;UI.legal=[];UI.hint=null;UI.hintFig=null;closeMenu()}
function loadSaved(){const g=savedGame();if(!g)return;UI.stg=null;resetUI();G=fixSave(g);UI.camp=null;UI.fxSeen=0;UI.fx.length=0;$('#modal').innerHTML='';UI.lastOpts=setupOpts();render();refit(false);if(G.step!=='place'&&G.step!=='fig'){UI.stepKey='';render()}schedAI()}
// ---------- gestures: drag to move, pinch / wheel to zoom, tap during a computer turn to speed it up ----------
function initGestures(){const b=boardEl(),pt=new Map();let last=null;
  const dist=()=>{const a=[...pt.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};
  const mid=()=>{const a=[...pt.values()];return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}};
  function zoomAt(px,py,k){const v=UI.view,m=measure();let s=v.s*k;s=Math.max(MINC/100*.6,Math.min(2.4,s));k=s/v.s;setView({s,x:px-(px-v.x)*k,y:py-(py-v.y)*k})}
  b.addEventListener('pointerdown',e=>{UI.lastPT=e.pointerType;const r=b.getBoundingClientRect();pt.set(e.pointerId,{x:e.clientX-r.left,y:e.clientY-r.top});UI.moved=false;UI.down={x:e.clientX,y:e.clientY};UI.twPaused=UI.tw?UI.twTo:null;cancelAnimationFrame(UI.tween);UI.tw=false;
    if(pt.size===2)last={d:dist(),m:mid()};
    if(!e.target.closest('button')){aiNow();if(UI.tw)UI.twPaused=null}});
  b.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const r=b.getBoundingClientRect(),p=pt.get(e.pointerId),nx=e.clientX-r.left,ny=e.clientY-r.top;
    if(UI.down&&Math.hypot(e.clientX-UI.down.x,e.clientY-UI.down.y)>9)UI.moved=true;
    if(pt.size===1){if(UI.moved){const v=UI.view;setView({s:v.s,x:v.x+nx-p.x,y:v.y+ny-p.y});UI.user=true}pt.set(e.pointerId,{x:nx,y:ny})}
    else if(pt.size===2){pt.set(e.pointerId,{x:nx,y:ny});const d=dist(),m=mid();if(last){zoomAt(m.x,m.y,d/last.d);const v=UI.view;setView({s:v.s,x:v.x+m.x-last.m.x,y:v.y+m.y-last.m.y})}last={d,m};UI.moved=true;UI.user=true}});
  const up=e=>{if(e.type==='pointerup'&&!UI.moved&&!e.target.closest('button')){if(myTurn('throw')&&!UI.show){slingTap(e.clientX,e.clientY);if(G.fair&&G.step==='throw'){renderHand();renderStatus()}}else whyNot(e.clientX,e.clientY)}pt.delete(e.pointerId);last=null;if(!pt.size){const tp=UI.twPaused;UI.twPaused=null;if(tp&&!UI.moved&&!UI.user)tweenView(tp,220);else if(!UI.moved)setTimeout(ensureGlowVisible,0)}if(!pt.size)setTimeout(()=>{UI.moved=false},60)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')up(e)});
  b.addEventListener('wheel',e=>{e.preventDefault();const r=b.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0015));UI.user=true},{passive:false})}
// ---------- label layout (W426): no label ever overlaps another label, the turn strip or the Recentre button ----------
function rectHit(a,b,g){g=g||0;return a.left<b.right+g&&b.left<a.right+g&&a.top<b.bottom+g&&b.top<a.bottom+g}
function fixedRects(){const out=[];for(const s of ['#status','#spotbar','#recentre','#coach .cbub:not([hidden])','.gxh-bub']){const e=$(s);if(e&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden')out.push(e.getBoundingClientRect())}for(const e of document.querySelectorAll('#ov .pop'))out.push(e.getBoundingClientRect());return out}
// placement tags: on phones at most 3 (the best), the chosen spot's always; lower-ranked tags that would collide are dropped
function layoutTags(){const gl=[...document.querySelectorAll('#world .glow')];if(!gl.length)return;const lim=PHONE()?3:6,taken=fixedRects();
  const list=gl.map(g=>({g,t:g.querySelector('.pvb'),rk:(g.classList.contains('sel')?1e4:0)+(g._rk||0)})).filter(o=>o.t);for(const o of list)o.t.classList.remove('off');
  list.sort((a,b)=>b.rk-a.rk);let n=0;for(const o of list){const vis=o.g.style.visibility!=='hidden';const r=o.t.getBoundingClientRect();
    if(!vis||(n>=lim&&!o.g.classList.contains('sel'))||taken.some(q=>rectHit(r,q,3))){o.t.classList.add('off');continue}taken.push(r);n++}}
// follower-spot labels: below, above, left or right of the spot, whichever is free; else the lower-priority label is dropped
function layoutFlabs(){const fl=[...document.querySelectorAll('#ov .fglow')];if(!fl.length)return;const fixed=fixedRects(),spots=fl.map(f=>[f,f.getBoundingClientRect()]).concat([...document.querySelectorAll('#ov .mp')].map(m=>[m,m.getBoundingClientRect()])),taken=[];const pr=f=>{const t=(f.querySelector('.flab')||{}).textContent||'';return /now/.test(t)?4:/^(town|road)/.test(t)?3:/priory/.test(t)?2:1};
  const bw=boardEl().getBoundingClientRect();for(const f of fl.sort((a,b)=>pr(b)-pr(a))){const lb=f.querySelector('.flab');if(!lb)continue;lb.classList.remove('off');let ok=false;
    for(const pos of ['b','t','r','l']){lb.dataset.pos=pos;const r=lb.getBoundingClientRect();if(r.left<bw.left+4||r.right>bw.right-4||r.bottom>bw.bottom-4||r.top<bw.top+4)continue;if(fixed.some(q=>rectHit(r,q,2))||taken.some(q=>rectHit(r,q,2))||spots.some(([o,q])=>o!==f&&rectHit(r,q,0)))continue;taken.push(r);ok=true;break}
    if(!ok){lb.dataset.pos='b';lb.classList.add('off')}}}
// score pops never sit on the turn strip
function keepPops(){const st=$('#status');if(!st||!st.offsetHeight)return;const sb0=st.getBoundingClientRect().bottom-boardEl().getBoundingClientRect().top+6;for(const e of $('#ov').querySelectorAll('.pop')){const o=e._o;if(!o)continue;const sb=sb0+e.offsetHeight/2,hw=e.offsetWidth/2+6,W=boardEl().clientWidth;const [sx,sy]=toScreen(o.wx,o.wy);const x=Math.max(hw,Math.min(W-hw,sx+o.dx)),pt=plateTop(),y=pt?Math.max(e.offsetHeight/2+6,Math.min(pt-6-e.offsetHeight/2,sy+o.dy)):Math.max(sb,sy+o.dy);if(x!==sx+o.dx||y!==sy+o.dy)e.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}}
// ---------- boot ----------
function boot(){UI.reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;initGestures();$('#menubtn').addEventListener('click',()=>openMenu());{let h=false;try{h=localStorage.getItem('rv_hints')==='1'}catch(e){}setHints(h)}{const b=document.createElement('button');b.id='rulesbtn';b.type='button';b.className='tbtn';b.setAttribute('aria-label','How to play');b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>';b.addEventListener('click',()=>{closeMenu();showRules()});$('#top').insertBefore(b,$('#menubtn'))}{const b=document.createElement('button');b.id='logbtn';b.type='button';b.className='tbtn';b.setAttribute('aria-label','Diary');b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>';b.addEventListener('click',()=>{closeMenu();showLog()});$('#top').insertBefore(b,$('#menubtn'))}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeWin()}if((e.key==='r'||e.key==='R')&&myTurn('place'))rotate()});
  const camRefresh=()=>{if(!G||!G.order.length)return;if(myTurn('fig')&&!UI.user)zoomTile(G.cur.k,false);else if(myTurn('place')&&!UI.user){camAim(0);if(UI.sel)camSpot(UI.sel.x,UI.sel.y,0)}else if(!UI.user)refit(false);else placeOverlay();updateGhost()};
  let sk=document.documentElement.classList.contains('sk');new MutationObserver(()=>{const n=document.documentElement.classList.contains('sk');if(n!==sk){sk=n;setTimeout(camRefresh,60)}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});   // the painted tray can arrive after the game has started and is taller
  if(window.ResizeObserver)new ResizeObserver(()=>{if(innerWidth>=1024&&G&&!UI.show&&Math.abs(botSafe()-UI.camBot)>4)camRefresh()}).observe($('#hand'));
  if(window.ResizeObserver)new ResizeObserver(()=>{const h=$('#hand').offsetHeight;document.documentElement.style.setProperty('--hh',h+'px');document.documentElement.style.setProperty('--dock',boardEl().offsetHeight-plateTop()+'px')}).observe($('#hand'));   // desktop: the tray floats over the table, so a taller tray means a new frame
  GXV.watch(camRefresh);window.addEventListener('gxst',()=>setTimeout(camRefresh,250));   // a lesson card opening or closing changes the free band (lessonBand)
  showStart()}
for(const q of XPBOX)UI.setup[q.k]=XDONE.includes(q.k);
// new key, so everybody starts with the extras on once; an old memory keeps everything but the extras
try{let sv=JSON.parse(localStorage.getItem('rv_setup2')||'null'),skip=[];if(!sv){sv=JSON.parse(localStorage.getItem('rv_setup')||'null');skip=Object.keys(XTRA).concat('abb')}if(sv&&typeof sv==='object')for(const k in UI.setup)if(!skip.includes(k)&&k in sv&&typeof sv[k]===typeof UI.setup[k])UI.setup[k]=sv[k];if(sv&&!skip.length&&(sv.mb||sv.mc)){UI.setup.mp=true;UI.setup.map=sv.mc?3:2}}catch(e){}
boot();

// ---------- the show: every event is played one at a time, with a caption, before the next turn opens ----------
// UI.show = something is playing (myTurn() is false meanwhile). Every wait goes through beat(), so a tap on the board jumps to the next step.
// The engine is already ahead: UI.owe holds points that are in G but not on screen yet, and scored followers stay on the board until their step.
// Test speed (UI.speed >= 8), headless runs and ANIM = false skip all of it.
const STEP=1400;   // the shortest time a caption stays up
const showOn=()=>ANIM&&!UI.sim&&UI.speed<8;
const pace=ms=>Math.round(ms*Math.min(1,AIDELAY/950)/(UI.speed||1));
function beat(ms,fn){clearTimeout(UI.beatT);const g=G;UI.beatFn=()=>{UI.beatFn=null;clearTimeout(UI.beatT);if(G===g&&G)fn()};UI.beatT=setTimeout(UI.beatFn,pace(ms))}
function hurry(){if(!UI.beatFn)return false;UI.beatFn();return true}
function stopShow(){clearTimeout(UI.beatT);UI.beatFn=null;UI.show=false;UI.aiFly=false;UI.owe={};UI.step=null;UI.flown=false;
  for(const e of document.querySelectorAll('.flyer,.aim,.spotring,.pop.still'))e.remove();for(const e of document.querySelectorAll('.lit2,.mp.dim'))e.classList.remove('lit2','dim')}
// caption words: the heading says whose turn it is, the line says what they do
const shortName=p=>{const n=P(p).nm.split(' ');return n[0]==='The'?n[n.length-1]:n[0]};
const who=p=>seatName(P(p))==='You'?'You':shortName(p);
function showCap(p,t,tn){UI.step={p,t,tn:tn||`${shortName(p)}’s turn`};renderStatus();renderTop()}
function tileWord(t){const s=TSEG[t].map(q=>q.ty);return isRiver(t)?'river':s.includes('M')?'priory':s.includes('C')?'town':s.includes('R')?'road':'field'}
// ---------- things that travel: a fixed element goes from one screen box to another ----------
const boxOf=e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}};
function travel(html,cls,from,to,ms,turn){const e=document.createElement('div');e.className='flyer '+cls;e.style.width=e.style.height=to.w+'px';e.innerHTML=html;document.body.appendChild(e);
  const at=(b,s,r)=>`translate(${b.x-to.w/2}px,${b.y-to.w/2}px) scale(${s}) rotate(${r}deg)`,mid={x:(from.x+to.x)/2,y:(from.y+to.y)/2};
  e.style.transform=at(to,1,turn);
  if(e.animate)e.animate([{transform:at(from,from.w/to.w,0)},{transform:at(mid,Math.max(1,from.w/to.w)*1.12,turn/2),offset:.55},{transform:at(to,1,turn)}],{duration:pace(ms),easing:'cubic-bezier(.45,.05,.35,1)'});
  return e}
// ---------- the rival's move: it draws (schedAI), lays the tile, then sends a follower or keeps it ----------
function showAI(m,s){UI.aiFly=true;
  const end=()=>{UI.aiFly=false;if(sideToAct()!==s)return;UI.flown=!UI.reduce;const r=performMove(m,s);UI.flown=false;for(const e of document.querySelectorAll('.flyer,.aim,.spotring'))e.remove();if(!r.success)console.error('ai move failed',r.error)};
  if(m.act==='place')aiPlace(m,s,end);else if(m.act==='fig')aiFig(m,s,end);else if(m.act==='draw')beat(200,end);else if(m.act==='half'){showCap(s,`${who(s)} takes a half tile.`);beat(STEP,end)}else if(m.act==='abb'){showCap(s,`${who(s)} calls the abbot home.`);beat(STEP,end)}else if(['wyrm','lady','gate','spr','tower','top','cap','capacro','captop','nocap','buy','abbey','pass','barn','cart','bridge','keep','flock','pick','bid','nobid','take','sell','acro','pyr','sign','mage','ferry','fmove','fkeep','sadd','stake','house','gold','fly','land','rob','msg','msg1','prot','tun','fruit','sell','nofruit','gift','gcash','gsyn','gswp','glie','gtwo','flea','flee','crown','wplag','ghost','bet','betw','fairk','throw','swapw','toss','grab','capin','capov','capout','capend','mkt','mktno','mkup','isle','wine','isl','treat','peek','flip','norse','trade','cobury','coyard','cocut','comark','cohound','codog','codead'].includes(m.act))xpAI(m,s,end);else if(m.act==='toll'){showCap(s,`${who(s)} ${G.toll.at[s]?'moves the':'puts a'} toll house.`);beat(STEP,end)}else if(m.act==='arc'){showCap(s,`${who(s)} ${m.do==='swap'?'asks '+who(m.p2).replace(/^You$/,'you')+' for a swap':m.do==='bonus'?'takes the town bonus':'leaves the arcade alone'}.`,'Arcade');beat(STEP,end)}else if(m.act==='arcr')beat(200,end);else if(m.act==='capno'||m.act==='capstay')beat(STEP,end);else{showCap(s,`${who(s)} keeps the followers back.`);beat(STEP,end)}}
function aiPlace(m,s,end){const t=G.cur.t;showCap(s,m.b?`${who(s)} lays a ${tileWord(t)} tile and a bridge.`:`${who(s)} lays a ${tileWord(t)} ${TT[t].half?'half tile':'tile'}.`);if(!UI.user)camValley([[m.x,m.y]],[m.x,m.y],pace(450));
  const a=document.createElement('div');a.className='aim';a.style.left=m.x*100+'px';a.style.top=m.y*100+'px';a.style.setProperty('--pc',PCOL[s]);$('#world').appendChild(a);
  beat(750,()=>{const h=$('#htile');if(UI.reduce||!h){beat(800,end);return}
    const f=travel(tileSvg(t,0),'tile',boxOf(h),boxOf(a),1100,m.r===3?-90:m.r*90);f.style.setProperty('--c',PCOL[s]);h.classList.add('sent');sfx('turn');beat(1120,end)})}
function aiFig(m,s,end){const k=G.cur.k,ty=TSEG[G.tiles[k].t][m.l].ty,[wx,wy]=spotWorld(k,m.l);
  showCap(s,m.ab?`${who(s)} lies down as an abbot.`:`${who(s)} puts ${m.k==='abb'?'an':'a'} ${m.k==='f'?ROLE[ty]:FIGN[m.k]} on the ${FEATW[ty]}.`);
  const r=document.createElement('div');r.className='spotring';r.style.setProperty('--c',PCOL[s]);addOv(r,wx,wy);placeOverlay();
  beat(500,()=>{const c=document.querySelector(`.seat[data-i="${s}"] .fl`);if(UI.reduce||!c){beat(900,end);return}
    travel(pcHtml(FIGICON[m.k],s),'piece'+(ty==='F'&&m.k!=='pig'&&m.k!=='shp'?' lie':''),{...boxOf(c),w:30},{...boxOf(r),w:mpSize()},900,0);sfx('fig');beat(1650,end)})}
// ---------- what the move caused: each score, then the followers going home, then the next turn ----------
function showSteps(ev,mv){const L=[];
  if(mv&&mv.m.act==='place'&&!P(mv.p).human&&!(G.step==='fig'&&G.cur.p===mv.p&&G.cur.k===mv.k))L.push(n=>{showCap(mv.p,`${who(mv.p)} lays a ${tileWord(G.tiles[mv.k].t)} tile.`);beat(STEP,n)});
  for(const f of ev)if(f.t==='bazaar')L.push(n=>{showCap(f.x.by,'Each player gets one tile.','The bazaar');beat(STEP,n)});
  for(const f of ev){if(f.t==='score')L.push(n=>showScore(f.x,n));
    else if(f.t==='co')L.push(n=>{showCap(f.x.p,f.x.say,f.x.h||'The fog');sfx(f.x.h==='Ghosts'||/face down/.test(f.x.say)?'bad':'score');if(f.x.r!=null)for(const [id,e] of goneFrom(f.x.r)){delete UI.mp[id];flyHome(e)}beat(STEP,n)});
    else if(f.t==='isle'&&f.x.n)L.push(n=>{showCap(f.x.p,`${who(f.x.p)}: a set of three brings ${f.x.n} back from the isle.`,'Markers');beat(STEP,n)});
    else if(f.t==='goods')L.push(n=>{showCap(f.x,`${who(f.x)} ${who(f.x)==='You'?'take':'takes'} the goods.`,'Town finished');sfx('goods');beat(STEP,n)});
    else if(f.t==='msg'&&f.x.m)L.push(n=>{showCap(f.x.p,`${who(f.x.p)}: ${({road:'smallest road',town:'smallest town',priory:'smallest priory',pen:'banners',kn:'knights',fa:'farmers',tile:'one more tile',one:'one follower'})[f.x.m]||'message'}, +${f.x.pts}`,'Royal message');beat(STEP,n)});
    else if(f.t==='discard')L.push(n=>{showCap(G.cur?G.cur.p:0,'The first one fits nowhere.','New tile');sfx('bad');beat(STEP,n)});
    else if(f.t==='eaten')L.push(n=>{const c=f.x.fs.length;showCap(G.cur?G.cur.p:0,`The wyrm eats ${c} ${c===1?'figure':'figures'}.`,'The wyrm');sfx('bad');vanishHome(f.x.k);beat(STEP,n)});
    else if(f.t==='cap')L.push(n=>{showCap(G.cur?G.cur.p:0,'A follower is taken prisoner.','The tower');sfx('bad');vanishHome(f.x.k);beat(STEP,n)});
    else if(f.t==='ladyhome')L.push(n=>{showCap(G.cur?G.cur.p:0,'A knight goes home.','Knight');vanishHome(f.x.k);beat(STEP,n)});
    else if(f.t==='wheel'){const C=['Luck','Tax','Famine','Storm','Inquisition','Plague'][f.x.at],T=['3 points for '+(f.x.p!=null?P(f.x.p).nm:'the one who drew')+'.','Points for followers in towns.','Points for farmers.','Points for followers at home.','2 points for each monk.','Everybody takes one follower home.'][f.x.at];
      L.push(n=>{wheelCam();const w=hogWalk(f.x.at);showCap(mv?mv.p:G.cur.p,C+': '+T,'Wheel');beat(Math.max(2000,w+1200),n)})}
    else if(f.t==='fair'){UI.fairK=f.x.k}
    else if(f.t==='bet')L.push(n=>{const g=f.x.l.filter(e=>e.pts>0);showCap(G.cur?G.cur.p:0,`${f.x.n} ${f.x.n===1?'tile':'tiles'}. ${g.length?g.map(e=>P(e.p).nm+' +'+e.pts).join(', '):'No chip has that number'}.`,'Wagers');camArea(f.x.k);betShow(f.x);sfx(g.length?'goods':'bad');beat(STEP+600,n)})
    else if(f.t==='throw')L.push(n=>{const h=f.x.home||[],hm=h.length;showCap(f.x.p,f.x.kind==='aim'?`${who(f.x.p)} ${who(f.x.p)==='You'?'throw':'throws'} at the tent.`:hm?`${hm} ${hm===1?'figure goes':'figures go'} home.`:f.x.kind==='knock'?'Nobody is hit.':`${who(f.x.p)} ${who(f.x.p)==='You'?'throw':'throws'}.`,'The fair');const w=throwFx(f.x);
      setTimeout(()=>{for(const q of h){const id=Object.keys(UI.mp).find(i=>!figLive(i)&&UI.mp[i]._f.k===q.k&&UI.mp[i]._f.p===q.p);if(id){const e=UI.mp[id];delete UI.mp[id];flyHome(e)}}},w);beat(Math.max(STEP,w+700),n)});
    else if(f.t==='swapw'&&f.x.k)L.push(n=>{showCap(f.x.p,`${who(f.x.p)} ${who(f.x.p)==='You'?'take':'takes'} the place of ${P(f.x.q).nm}.`,'The fair');beat(STEP,n)});
    else if(f.t==='toss')L.push(n=>{const x=f.x;showCap(x.win,x.h==null?`Too short. 5 for ${P(x.to).nm}.`:x.win===x.to?`Caught! 5 for ${P(x.to).nm}.`:`Missed. 5 for ${P(x.p).nm}.`,'The fair');sfx(x.win===x.to?'fig':'bad');beat(STEP,n)});
    else if(f.t==='fairend')L.push(n=>{if(!f.x.win.length){fairClear();beat(50,n);return}showCap(f.x.win[0],`Nearest: ${f.x.win.map(p=>P(p).nm).join(', ')}, 5 points.`,'The fair');beat(STEP,()=>{fairClear();n()})})
    else if(f.t==='crown')L.push(n=>{const x=f.x,you=who(x.p)==='You';showCap(x.p,x.i!=null?`${who(x.p)} ${you?'put':'puts'} a ${x.k==='f'?'follower':FIGN[x.k]} on ${WHEEL_NAMES[x.i]}.`:`${who(x.p)} ${you?'take':'takes'} ${x.k==='crown'?'the crown':'the outlaw'}.`,x.i!=null?'Wheel':'Crown');beat(STEP,n)})
    else if(f.t==='arc')L.push(n=>{const x=f.x,you=who(x.q)==='You';showCap(x.q,x.yes?`${who(x.q)} ${you?'agree':'agrees'} to the swap.`:`${who(x.q)} ${you?'refuse':'refuses'} the swap and ${you?'give':'gives'} up a follower.`,'Arcade');beat(STEP,n)})
    else if(f.t==='bridge')L.push(n=>{showCap(G.cur?G.cur.p:0,'A bridge carries the road.','Bridge');beat(STEP,n)});
    else if(f.t==='esc'||f.t==='back'){const k=mv&&mv.m&&mv.m.s!=null?G.sk[mv.m.s]:null;L.push(n=>{showCap(f.x.p,f.t==='esc'?`${who(f.x.p)} slips a follower out of the town.`:`${who(f.x.p)} takes a figure home.`,f.t==='esc'?'Siege':'Festival');if(k!=null)vanishHome(k);beat(STEP,n)})}
    else if(f.t==='ghost'&&f.x.n>2)L.push(n=>{showCap(f.x.p,`The third ghost drives ${who(f.x.p)==='You'?'your':who(f.x.p)+'’s'} follower off.`,'Ghosts');sfx('bad');vanishHome(f.x.k);beat(STEP,n)});
    else if(f.t==='guard')L.push(n=>{showCap(f.x.p,`${who(f.x.p)} ${who(f.x.p)==='You'?'get':'gets'} one more guard.`,'Graveyard');sfx('goods');beat(STEP,n)});
    else if(f.t==='gift')L.push(n=>{const x=f.x;showCap(x.p,x.open?`${P(x.p).nm} opens a gift: ${GIFT_NAME[x.open]}.`:`${P(x.p).nm} gets a gift.`,'Gift');beat(STEP,n)});
    else if(f.t==='sign')L.push(n=>{showCap(f.x.p,f.x.add?`${who(f.x.p)} lets everyone add a follower.`:`${who(f.x.p)} sends one follower of each player home.`,'Field sign');beat(STEP,n)});
    else if(f.t==='flea'&&f.x.home>0)L.push(n=>{showCap(G.cur?G.cur.p:0,`The fever sends ${f.x.home} home.`,'Fever');sfx('bad');beat(STEP,n)});
    else if(f.t==='over')L.push(n=>{showCap(G.cur?G.cur.p:0,'An outbreak is over.','Fever');beat(STEP,n)});
    else if(f.t==='fly')L.push(n=>{showCap(G.cur?G.cur.p:0,`${f.x.n} ${f.x.n===1?'tile':'tiles'} far.`,'Glider');beat(STEP,n)});
    else if(f.t==='keep')L.push(n=>{showCap(f.x.p,`${who(f.x.p)} builds a keep.`,'Keep');vanishHome(f.x.ks[0]);beat(STEP,n)})
    else if(f.t==='rise')L.push(n=>{const nm=f.x.hit==null?'':P(f.x.hit).nm;showCap(G.cur?G.cur.p:0,'A rising against the '+RISEW[f.x.kind]+'.','Rising');beat(2000,()=>{showCap(G.cur?G.cur.p:0,f.x.hit==null?'Nobody is hit.':`${nm} loses ${f.x.home.length} ${f.x.home.length===1?'follower':'followers'}.`,'Rising');f.x.home.forEach(h=>{const e=Object.values(UI.mp).find(q=>q._f&&q._f.k===h.k&&q._p===h.p);if(e)flyHome(e)});beat(STEP,n)})});
    else if(f.t==='flock'&&f.x.n>0)L.push(n=>{showCap(f.x.p,`${f.x.n} sheep join the flock.`,'Shepherd');sfx('fig');beat(STEP,n)});
    else if(f.t==='flock')L.push(n=>{showCap(f.x.p,'A wolf! The flock runs off.','Wolf');sfx('bad');vanishHome(f.x.k);beat(STEP,n)})
    else if(f.t==='tent')L.push(n=>{showCap(G.cur?G.cur.p:0,'The tent moves here.','Circus');camArea(f.x.k);beat(STEP,n)})
    else if(f.t==='circus')L.push(n=>{showCap(G.cur?G.cur.p:0,`The animal is worth ${f.x.val}.`,'Circus');sfx('fig');beat(STEP,()=>circusPops(f.x,n))})}
  return L}
// the circus box (ex.ci): a pop over the tent tile for each seat that scores on the animal, in the seat's colour
function circusPops(c,next){const seats=Object.keys(c.pts||{}).map(Number).filter(i=>c.pts[i]);if(!seats.length||c.k==null){beat(100,next);return}
  const [x,y]=unkey(c.k);seats.forEach((i,j)=>{const e=document.createElement('div');e.className='pop still';e.style.setProperty('--c',PCOL[i]);e.textContent='+'+c.pts[i];addOv(e,x*100+50,y*100+50,{dy:-30-j*46});placeOverlay();setTimeout(()=>e.remove(),pace(1400)+j*pace(300))});
  beat(STEP+300+seats.length*300,next)}
// pieces that were on a tile and are gone from the engine now fly home, as in showScore
function vanishHome(k){const home=Object.entries(UI.mp).filter(([id,e])=>!figLive(id)&&G.sk[e._f.s]===k);for(const [id,e] of home){delete UI.mp[id];flyHome(e)}return home.length}
function runSteps(L,done){UI.show=true;let i=0;const run=()=>{if(i<L.length)L[i++](run);else{UI.show=false;done()}};run()}
const goneFrom=r=>Object.entries(UI.mp).filter(([id,e])=>!figLive(id)&&(r==null||find(e._f.s)===r));
function showScore(d,next,final){const cells=featCells(d.r,d.k),w=d.win.length?d.win:[d.by||0];
  const m=measure(),c=UI.view.s*100,off=([x,y])=>{const [sx,sy]=toScreen(x*100,y*100);return sx<0||sy<topSafe()||sx+c>m.W||sy+c>m.H-botSafe()};
  if(!final&&!UI.user&&cells.some(off))tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),pace(400));
  showCap(w[0],d.cap||scoreCap(d,final),'Points');sfx('score');
  const lit=cells.map(([x,y])=>UI.tl[key(x,y)]).filter(Boolean);lit.forEach(e=>e.classList.add('lit2'));
  const cx=cells.reduce((a,c)=>a+c[0],0)/(cells.length||1)+.5,cy=Math.min(...cells.map(c=>c[1]));   // the points stand above the feature, not on it
  for(const id in UI.mp)UI.mp[id].classList.toggle('dim',find(UI.mp[id]._f.s)!==d.r);
  const pops=cells.length?w.map((i,j)=>{const e=document.createElement('div');e.className='pop still';e.style.setProperty('--c',PCOL[i]);e.innerHTML=fi('meeple',i)+((d.by1?d.by1[i]:d.pts)<0?'−'+-d.pts:'+'+(d.by1?d.by1[i]:d.pts));addOv(e,cx*100,cy*100,{dy:-30-j*52});return e}):[];placeOverlay();
  beat(STEP+300,()=>{
    pops.forEach((e,j)=>{const c=document.querySelector(`.seat[data-i="${w[j]}"]`);if(!c||UI.reduce)return;const b=boardEl().getBoundingClientRect(),q=boxOf(c);e._o=null;e.style.transition=`transform ${pace(560)}ms cubic-bezier(.5,0,.7,.4)`;e.style.transform=`translate(${q.x-b.left}px,${q.y-b.top}px) translate(-50%,-50%) scale(.6)`});
    beat(pops.length?600:100,()=>{pops.forEach(e=>e.remove());lit.forEach(e=>e.classList.remove('lit2'));for(const id in UI.mp)UI.mp[id].classList.remove('dim');for(const i of w)UI.owe[i]=Math.max(0,(UI.owe[i]||0)-(d.by1?d.by1[i]:d.pts));renderTop();w.forEach(bumpSeat);
      const home=final?[]:goneFrom(d.r);if(!home.length){beat(350,next);return}
      const own=home[0][1]._p;showCap(own,home.length>1?'The followers go home.':who(own)==='You'?'Your follower comes home.':`${who(own)}’s ${FIGN[home[0][1]._f.k]} goes home.`,'Finished');sfx('home');
      for(const [id,e] of home){delete UI.mp[id];flyHome(e)}beat(STEP,next)})})}
// ---------- the end count: unfinished roads, towns and priories, then farmers, then goods ----------
function finalSteps(){const L=[];if(G.co)return L;
  for(const d of finalScores().det){let by1=null,pts=d.pts;
    if(d.ty==='F'||d.ptsBy){by1=d.ptsBy;pts=by1[d.win[0]]}
    const cap=d.ty==='S'?`${who(d.win[0])} +3: the sprite`:d.ty==='H'?`${who(d.win[0])} +${d.pts}: the showmaster`:d.ty==='A'?`${who(d.win[0])} +${d.pts}: the acrobats`:d.ty==='G$'?`${who(d.win[0])} +${d.pts}: gold bars`:d.ty==='FR'?`${who(d.win[0])} +${d.pts}: fruit`:d.ty==='MK'?`${who(d.win[0])} +${d.pts}: the tanners`:d.ty==='GO'?`${who(d.win[0])} −${-d.pts}: ghosts`:d.ty==='TL'?`${who(d.win[0])} +${d.pts}: toll house`:d.ty==='DA'?`${d.win.map(who).join(' and ')} +3: ${d.k==='hall'?'the hall':'the church'}`:d.ty==='GF'?`${who(d.win[0])} +${d.pts}: gifts`:d.ty==='K'?`${who(d.win[0])} +${d.pts}: ${d.k==='outlaw'?'the outlaw':d.k==='rob'?'the robber':'the crown'}`:d.ty==='B'?`${who(d.win[0])} +${d.pts}: granary`:undefined;
    if(pts)L.push(n=>showScore({r:d.r,pts,by1,win:d.win,n:d.n,cap},n,true))}
  for(const p of G.pl)if(p.end.goods)L.push(n=>showScore({r:-1,pts:p.end.goods,win:[p.i],cap:`${who(p.i)} +${p.end.goods}: most goods`},n,true));
  return L}
function finalShow(done){UI.owe={};for(const p of G.pl)UI.owe[p.i]=Object.values(p.end).reduce((a,b)=>a+b,0);renderTop();
  beat(600,()=>runSteps(finalSteps(),()=>{UI.owe={};renderTop();done()}))}
// ---------- tap a piece on the board: whose it is and what it does ----------
const PIECEDO={abb:'Scores 9 when eight tiles surround it. May come home early for fewer.',C:'Scores when this town is finished.',R:'Scores when this road is finished.',M:'Scores when eight tiles surround it.',F:'Scores 3 per finished town, at the end.',big:'Counts as two followers here.',bld:'Extra turn each time this grows.',pig:'Each finished town here scores one more.',may:'Counts one for each banner of his town.',car:'Moves on when this is finished.',brn:'Pays 4 for each finished town, at the end.'};
function showPiece(e){const f=e._f;if(!f)return;const ty=G.fd[find(f.s)]?G.fd[find(f.s)].ty:'R',old=$('#pinfo');if(old)old.remove();
  const d=document.createElement('button');d.type='button';d.id='pinfo';d.style.setProperty('--c',PCOL[f.p]);const nm=f.k==='f'?ROLE[ty]:FIGN[f.k];
  d.innerHTML=`${pcHtml(FIGICON[f.k],f.p)}<span><b>${esc(who(f.p)==='You'?'Your '+nm:who(f.p)+'’s '+nm)}</b><i>${PIECEDO[f.k==='f'?ty:f.k]}</i></span>`;
  d.onclick=()=>d.remove();setTimeout(()=>addEventListener('pointerdown',()=>d.remove(),{capture:true,once:true}),0);   // the next tap anywhere takes it away
  clearTimeout(UI.pinT);UI.pinT=setTimeout(()=>d.remove(),5000);boardEl().appendChild(d);
  const b=boxOf(e),m=measure();d.classList.toggle('up',b.y-m.T>m.H*.6);if(d.classList.contains('up'))d.style.top=topSafe()+'px'}
document.addEventListener('click',e=>{const p=e.target.closest('#ov .mp');if(!p||UI.moved||UI.show)return;const g=myTurn('place')&&glowAt(e.clientX,e.clientY);if(g)onGlow(+g.dataset.x,+g.dataset.y);else showPiece(p)});   // on a small view a figure leans over the open square beside it

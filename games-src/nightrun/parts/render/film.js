// PURPOSE: the film look (owner, 28 Dec 2026: "Nightrun replace with the new style"): the 3D city (film/city*.js) and the ships, shots and hits made by code (film/actor*.js) under the game's own canvas
// FLAG: Settings > Look (SET.look 'new' | 'classic'), ?look=classic|new and ?film=0..4 pin it for tests; ?fps=1 shows pictures a second and the step
//       ?sky=avenue: the avenue of the still scene behind the flight (film/avenue-game.js), a trial; without it nothing changes
// TEST: node qa/film-test.js
/* ---------- One WebGL2 canvas lies BEHIND #game; #game is cleared instead of painted, so nothing is copied or read back. Order: city, its dark edge, actors, own shots and
   hits (WebGL), then the owner's sprites, enemy shots and HUD (2D). PURL.draw asks FILMV.go(): false = classic, exactly as before. Draws only: nothing here writes to the game (e._fs is the sprite scale, read
   only by the picture code). View units: 1440 x 810 on a laptop, 402 x 715 on a phone, the sizes the models and the city were made for. ---------- */
const FILMV=window.FILMV=(()=>{
  const Q=new URLSearchParams(location.search),AVE=Q.get('sky')==='avenue'&&window.AVENUE,CITY=AVE||window.CITY,PIN=Q.has('film')?Q.get('film')|0:-1,MEM=AVE?'mnr_film_ave':'mnr_film',mem=load(MEM,{});if(mem.slow===1)mem.slow=0;if(AVE)AVE.lite=mem.lite&&Date.now()-mem.lite<2592e5?1:0;   // 1 = judged before step 4 existed: tried once more. 2 = also too slow at step 4
  const MOOD={get(di){const n=['bank','ufer','docks','messe','athens'][di];return CITY.MOODS[n]?n:null;}};   // by district; a place without a mood keeps its painted picture
  const PLAIN=/^(gtank|gturret|gwalker|efdrone|fk-crawler|fk-bait|minelayer|ebomber|bomber|ecarrier|carrier|shielder|healer)$/;   // coordinator, 28 Dec: plainer than the owner's picture, so the sprite stays until the model says rich: 1 in MODELS.TYPES
  const ACT=+(Q.get('act')||(AVE?1:0)),WARM=+(Q.get('warm')||0);   // round 2 (movement) and the warm ship: off until the owner has seen proof/film/grey-2.mp4 and warm.jpg
  const F={grey:Q.get('grey')==='1',act:ACT,no:0,t0:0,on:false,C:null,A:null,q:0,why:'',rows:[],hits:[],eb:[],pb:[],hq:0,gz:null,hurt:-9,side:[0,-1],n:0,last:-1,dts:[],mem};
  // the new flight's DASH and EMP: picture inside the page (as files they waited behind the stage's big downloads), ring without mask and filter
  if(AVE){document.documentElement.classList.add('ave');const s=document.createElement('style'),B='html.ave #touch button#';s.textContent=['Dash','Emp'].map((n,i)=>B+'b'+n+'{background-image:none;filter:none;border-radius:50%}'+B+'b'+n+'::after{inset:-3px;font-size:0;-webkit-mask:none;mask:none;background:url('+['@@DASHPIC@@','@@EMPPIC@@'][i]+') center/76% no-repeat,radial-gradient(farthest-side,#0a1420 calc(100% - 5px),transparent calc(100% - 4px)),conic-gradient(var(--rc,#19e3ff) calc(var(--f,1)*360deg),#ffffff30 0)}').join('')+B+'bDash.rgE::after,'+B+'bEmp.rgE::after{opacity:.6}html.aveF #stage{overflow:visible}html.aveF #stage.p:not(.sd) #frame{top:0;transform:translate(-50%,0);box-shadow:none}';document.head.append(s);}
  const K=new WeakMap();let c=null,gl=null,port=false,tall=false,lost=0,U=1,booting=0;
  /* ---- brakes for the graphics card (owner, 28 Dec: "on exit freezes machines even powerful ones"; proof/exit-REPORT.md) ----
     size: a new size waits until it has stood still for 200 ms (leaving full screen sends many; each used to throw away and build 226 MB); never more points than CAP; behind the menus the small MENU size.
     busy/sent: one unfinished picture on the card, never a queue; two pictures in a row over 250 ms = one step down at once, in menus too. A pinned step (?film=N, tests and recordings) draws every picture. */
  const CAP=3.7e6,MENU=.6e6;let sync=null,late=0;
  const capped=(w,h,m)=>{const k=Math.min(1,Math.sqrt((m?MENU:CAP)/(w*h)));return[Math.round(w*k),Math.round(h*k)];};
  // ?sky=avenue on a phone held upright: the picture fills the whole screen, behind the score, the buttons and the safe areas; the 9:16 frame of the HUD moves to the top. BOX = the picture in shares of that frame: left, top, width, height
  let BOX=[0,0,1,1];const lay=()=>{BOX=[0,0,1,1];const on=AVE&&port&&!AVE.OLD&&!F.lent;document.documentElement.classList.toggle('aveF',!!on);if(on){const r=frame.getBoundingClientRect(),w=innerWidth,h=innerHeight;if(r.width>2&&r.height>2)BOX=[-r.left/r.width,-r.top/r.height,w/r.width,h/r.height];}
    if(c)c.style.cssText='position:absolute;z-index:-1;left:'+BOX[0]*100+'%;top:'+BOX[1]*100+'%;width:'+BOX[2]*100+'%;height:'+BOX[3]*100+'%';if(ed)Object.assign(ed.style,{inset:'auto',left:BOX[0]*100+'%',top:BOX[1]*100+'%',width:BOX[2]*100+'%',height:BOX[3]*100+'%'});};let ed=null;
  const lite=why=>{console.warn('film look: the lighter street from now on, '+why);AVE.lite=1;mem.lite=Date.now();save(MEM,mem);};   // ?sky=live was too much for this device: tried again after three days
  const still=k=>{const n=performance.now();if(F.szk!==k){F.szk=k;F.szt=n;}return n-F.szt>=200;};
  const size=(W,H,m)=>{const[w,h]=capped(W,H,m);if(c.width===w&&c.height===h){F.szk='';F.menu=m;return;}if(F.busy()||m===F.menu&&c.width>2&&!still(w+'x'+h))return;F.menu=m;F.szk='';c.width=w;c.height=h;};
  F.busy=()=>{if(!sync)return false;if(gl.getSyncParameter(sync,gl.SYNC_STATUS)!==gl.SIGNALED)return true;gl.deleteSync(sync);sync=null;return false;};
  F.sent=down=>{if(PIN>=0)return;const s=sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();setTimeout(()=>{if(document.hidden)return;if(sync!==s||!F.busy()){late=0;return;}if(++late>1){late=0;down(250);}},250);};
  F.want=()=>Q.has('look')?Q.get('look')!=='classic':SET.look!=='classic'&&!mem.slow;
  F.load=0;if(AVE&&mem.slow){mem.slow=0;save(MEM,mem);}   // saved by an older version after ONE slow picture: the owner then saw the old game for good
  F.wants=()=>!!AVE&&!AVE.OLD&&F.want()&&!F.why&&!lost;   // is the new flight coming? (art/preload.js waits for it instead of for the flat pictures)
  const drop=why=>{F.on=F.live=false;document.documentElement.classList.remove('aveF');F.why=why||'';F.C=F.A=null;if(c)c.remove();if(gl){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}c=gl=sync=null;F.lent=0;F.lk='';late=0;};
  function boot(){booting=0;if(F.on||F.away||document.hidden||!F.want()||lost)return;port=wcv!==cv;tall=port||!!AVE;U=tall?402/H:1440/W;
    c=document.createElement('canvas');c.id='film';lay();[c.width,c.height]=capped(cv.width*BOX[2],cv.height*BOX[3]);F.menu=false;
    gl=c.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});if(!gl){c=null;lost=9;F.why='no WebGL2';return;}
    const me=c;c.addEventListener('webglcontextlost',e=>{if(me!==c)return;e.preventDefault();const k=AVE&&AVE.live();lost++;c.remove();c=gl=sync=null;F.lent=0;F.lk='';F.on=F.live=false;F.C=F.A=null;F.why='graphics lost';if(k){lite('the graphics were lost');lost--;F.why='';}});
    const o={w:tall?H*U:W*U,h:tall?W*U:H*U,portrait:tall,seed:7};F.di=G.di;
    // three parts: the city, then (?sky=avenue: spread over many short steps, F.load = 0..1 for the loading screen) programs and ships, then the actors and the trial picture
    const fail=e=>{F.C=null;console.warn('film look: '+e.message);lost=9;drop('no film look here');};
    try{F.C=CITY.make(gl,Object.assign({mood:MOOD.get(G.di)||'bank',quality:PIN>=0?PIN:mem.q||(AVE&&port?AVE.PHONE:0)},o));}catch(e){return fail(e);}if(!F.C)return fail(Error('not possible'));
    const end=()=>{if(!F.A)try{F.A=ACTORS.make(gl,Object.assign({quality:port?2:1},o));}catch(e){return fail(e);}F.q=CITY.quality();cv.after(c);if(PIN<0&&F.ms===undefined){const g=trial();if(g===2){booting=1;setTimeout(()=>{booting=0;F.ms=undefined;if(me===c)end();},1500);return;}if(!g)return;}F.load=1;F.on=true;
      F.cold=['ship',...ACTORS.types()].filter(k=>AVE||!PLAIN.test(k)||MODELS.TYPES[k].rich);};
    if(!AVE)return end();booting=1;F.load=.25;const step=()=>{if(me!==c){booting=0;return;}try{const k=AVE.load();F.load=.25+.65*k;if(k<1)return setTimeout(step,16);}catch(e){booting=0;return fail(e);}setTimeout(()=>{booting=0;if(me===c)end();},16);};setTimeout(step,16);}
  // the page tries itself once behind the title: a picture is drawn and one pixel asked for, so the time is the real one. Later (feed) it only steps down between fights
  function trial(){const px=new Uint8Array(4),one=()=>{const t=performance.now();CITY.draw(1,900,{still:1});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t;};
    for(one();;){const ms=Math.min(one(),one());F.ms=ms;if(ms<(port?24:12))break;if(F.q>=CITY.LAST){if(AVE&&ms>400&&!F.again){F.again=1;return 2;}if(ms>(AVE?400:30)){slow(ms,AVE?400:30);return false;}break;}step(ms,port?24:12);}return true;}
  const step=(ms,want)=>{F.q=CITY.quality(F.q+1);console.info('film look: step '+F.q+' of '+CITY.LAST+', a picture took '+ms.toFixed(0)+' ms, goal '+want+' ms');mem.q=F.q;save(MEM,mem);F.dts.length=0;};
  const slow=(ms,max)=>{console.warn('film look: classic look from now on, the lightest step took '+ms.toFixed(0)+' ms a picture, limit '+max+' ms (Settings > Look > New tries again)');if(!AVE){mem.slow=2;save(MEM,mem);}drop('too slow');if(typeof syncSet==='function')try{syncSet();}catch(e){}};
  function feed(){const n=performance.now(),d=n-(F.ln||n);F.ln=n;if(AVE&&!paused&&running&&!document.hidden&&(PIN<0||Q.get('weak')==='1')&&AVE.rate(n))lite('under 25 pictures a second for 5 s');if(d<=0||d>400||paused||!running)return;F.dts.push(d);if(F.dts.length>90)F.dts.shift();F.fps=1000/(F.dts.reduce((a,b)=>a+b,0)/F.dts.length);
    if(PIN>=0||F.dts.length<45||G.en.length||G.eb.length)return;   // never in the middle of a fight
    const m=F.dts.slice().sort((a,b)=>a-b)[F.dts.length>>1],want=port||SET.fps===30?33.4:16.8;if(m>want*1.2&&F.q<CITY.LAST)step(m,want);else if(F.q>=CITY.LAST&&m>36&&!AVE)slow(m,36);}
  const X=(x,y)=>tall?y*U:x*U,Y=(x,y)=>tall?(W-x)*U:y*U,push=(o,x,y,dx,dy)=>{o.x=X(x,y);o.y=Y(x,y);if(dx!==undefined){o.dx=tall?dy:dx;o.dy=tall?-dx:dy;}return o;};
  F.has=e=>{if(!F.live)return'';if(e.look3&&ACTORS.has(e.look3))return e.look3;const n=e.type==='boss'?ART.bossN[ART.artK(e)]:e.type==='gate'?'gate':FOEART.id(e);if(!AVE&&PLAIN.test(n)&&!(MODELS.TYPES[n]||{}).rich)return'';return ACTORS.has(n)?n:ACTORS.has('boss-'+n)?'boss-'+n:'';};   // the model's name (actor-fleet.js), or '' = the owner's sprite
  // is this picture drawn in the new look? (called once a picture by PURL.draw)
  F.go=()=>{const l=F.live=go();if(l!==F.skin){F.skin=l;applyTheme();}return l;};   // the new ships wear the bought colour themselves: no filter over the canvas, it would tint the enemy shots
  // STREET (film/street-game.js): on foot the one canvas lies behind #footC; the city keeps no pictures meanwhile and gets the canvas back with the next flight picture
  F.pin=PIN;F.tooSlow=ms=>{if(!AVE)slow(ms,36);};F.lend=L=>{if(!F.on&&!booting&&!F.away&&F.want()&&!lost&&!F.why)boot();if(!F.on)return null;const f=L.cv,w=f.width,h=f.height;if(!F.lent){if(F.busy())return null;F.lent=1;lay();c.hidden=false;c.width=c.height=2;F.menu=false;F.C.size(tall?H*U:W*U,tall?W*U:H*U);f.before(c);}
    size(w,h,false);const s=f.style,k=[s.left,s.top,s.width,s.height].join();if(F.lk!==k){F.lk=k;c.style.cssText='position:absolute;left:'+s.left+';top:'+s.top+';width:'+s.width+';height:'+s.height;}return{gl,c,q:AVE?Math.min(F.q,1):F.q};};
  const unlend=()=>{F.lent=0;F.lk='';if(window.STREET)STREET.free();if(window.AVST)AVST.free();lay();F.menu=undefined;cv.after(c);};
  const go=()=>{if(F.away)return false;if(!F.on){if(!booting&&!lost&&F.want()&&!F.why){booting=1;if(AVE)setTimeout(()=>requestAnimationFrame(()=>setTimeout(boot,0)),running||PRELOAD.veil?0:300);else setTimeout(boot,running?0:300);}return false;}
    if(F.lent){if(FOOT.on)return false;unlend();}
    if(!F.want()){drop();return false;}if((wcv!==cv)!==port){if(still('turned'))drop();return false;}
    if(AVE&&(F.lz=(F.lz|0)+1)%20===0)lay();size(Math.round(cv.width*BOX[2]),Math.round(cv.height*BOX[3]),!running&&PIN<0);
    const old=!MOOD.get(G.di);if(c.hidden!==old)c.hidden=old;if(old)return false;
    if(F.di!==G.di){F.di=G.di;CITY.mood(MOOD.get(G.di));}return true;};
  const wall=(x,y,k,p,t)=>{if(SET.flash)CITY.flash(x,y,k,SET.flash===2?p:p*.4,t);};   // Settings > Flash intensity
  // the rows of one enemy (fields: top of film/actor-fleet.js); a gate is two pylons, its beams stay with PB.gate
  const rows=(e,k,m,t,end)=>{const B=e.type==='boss',id=m.id,o={id,kind:k,end,hr:e.r*U,sq:!!(e.bq&&!e.bq.end&&e.bq.pay),arm:!!e.arm,act:m.now.act,to:[X(...m.now.to),Y(...m.now.to)],sh:m.sh,ldr:!!e.ldr,ph:e.ph||1,open:B&&BPL.k(e)>=1,foot:e.gnd?e.r*U:null,part:!!(e.carP||e.carC),src:e};
    if(k==='gate')return[-1,1].map(s=>push(Object.assign({},o,{id:id+(s<0?'u':'d'),up:s<0,len:ACTORS.bodyLen(k,150*U)}),e.x,e.gy+s*e.gap/2));
    const q=B?{w:e._dw||e.r*4,m:{}}:PURL.foeLen(e);o.len=ACTORS.bodyLen(k,q.w*U*(B?1:1.15));o.rot=q.m.rot?q.m.rot(e,t):0;return[push(o,e.x,e.y)];};
  // where the ship still has to go (finger, not yet there): it leans before the turn. View pixels
  const lead=()=>{if(!touch||P.dashT>0)return[0,0];const k=SENS[SET.sens-1]||1.5,x=touch.px+(touch.x-touch.sx)*k,y=touch.py+(touch.y-touch.sy)*k;return[X(x,y)-X(P.x,P.y),Y(x,y)-Y(P.x,P.y)];};
  let jn=0,jt=0;const jam=ms=>{const n=performance.now();jn=n-jt>6e3?1:jn+1;jt=n;if(jn>7)slow(ms,250);};   // a short jam is no reason to change the game in the middle of a flight
  F.draw=(t,sh)=>{if(F.busy())return;try{draw(t,sh);F.sent(ms=>AVE&&AVE.live()?lite('a picture took over '+ms+' ms'):F.q<CITY.LAST?step(ms,port?24:12):AVE?jam(ms):slow(ms,250));}catch(e){console.warn('film look: '+e.message);lost=9;drop('a drawing error');}};   // never stops the game: the next picture is classic
  const paint=(x,p,t)=>{const o=ctx;ctx=x;try{if(p.t==='pw')PW.coin(p.k,16);else pkPaint(p,t);}finally{ctx=o;}};   // one pick-up picture of the owner on another canvas
  // ?sky=avenue: the field lies in the depth of the street, up = forward on every screen. at(): where a place of the game is seen (HUD units), pick(): where on the field a finger points
  F.up=()=>!!AVE&&F.live;F.at=(x,y)=>{const f=AVE.field(x,y),q=[BOX[0]+f[0]*BOX[2],BOX[1]+f[1]*BOX[3]];return port?[q[0]*H,q[1]*W]:[q[0]*W,q[1]*H];};F.pick=(u,v)=>AVE.game((u-BOX[0])/BOX[2],(v-BOX[1])/BOX[3]);
  NR.on('hurt',()=>{F.hq=1;});NR.on('graze',()=>{let d=1e9;for(const b of G.eb){const q=Math.hypot(b.x-P.x,b.y-P.y);if(q<d&&b.g){d=q;F.gz={x:b.x,y:b.y,vx:b.vx,vy:b.vy};}}});
  // the edge of the screen on the side the shot came from glows red (Settings > Flash intensity)
  const red=t=>{const a=t-F.hurt,k=a>=0&&a<.55?(1-a/.55)**1.5*(SET.flash===0?0:SET.flash===1?.6:1):0;if(!k&&!ed)return;if(!ed){ed=document.createElement('div');ed.id='hitEdge';ed.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2';frame.append(ed);lay();}
    if(k&&ed._t!==F.hurt){ed._t=F.hurt;const m=Math.max(Math.abs(F.side[0]),Math.abs(F.side[1]))||1;{const g=(w,h,x,y)=>'radial-gradient(ellipse '+w+'% '+h+'% at '+x+'% '+y+'%,#ff2a2ad0,#ff202070 50%,transparent)',top=F.side[1]<0&&Math.abs(F.side[1])>=Math.abs(F.side[0]),old=!window.EVS||!EVS.ON;
      ed.style.background=old?g(...(Math.abs(F.side[0])>Math.abs(F.side[1])?[22,75]:[75,20]),50+50*F.side[0]/m,50+50*F.side[1]/m):top?(g(5,30,0,42)+','+g(5,30,100,42)).replace(/#ff2a2ad0/g,'#ff2a2aa0'):g(...(Math.abs(F.side[0])>Math.abs(F.side[1])?[9,60]:[70,8]),50+50*F.side[0]/m,50+50*F.side[1]/m);}}   // from the front: both side edges glow, the lines of text at the top stay free
    ed.style.opacity=k.toFixed(2);};
  const draw=(t,sh)=>{if(t<F.last){F.hits=[];F.n=0;F.eb=[];F.pb=[];F.hq=0;F.gz=null;F.hurt=-9;F.hp=P.hp;}F.last=t;const L=F.rows;L.length=0;if(F.cold.length&&!G.en.length&&!G.eb.length)F.A.warm([F.cold.shift()]);   // models are built one a picture, behind the title or between fights, not at first sight
   
    for(const e of G.en){const k=e.hid||e.al&&e.al.ph==='wait'?'':F.has(e);if(!k)continue;let m=K.get(e);if(!m)K.set(e,m={id:++F.n,hp:e.hp,t:-1,vx:0,x:e.x,u:t,ph:e.ph||1});
      if(t>m.u){m.vx=(e.x-m.x)/(t-m.u);m.x=e.x;m.u=t;}m.now=ACTORS.intent(e,m,t,P,e.type==='boss'&&BPL.k(e)>=1);
      if(e.type==='boss'&&e.ph>m.ph){m.ph=e.ph;m.pt=t;F.hits.push(push({kind:'hit',act:1,t,id:m.id,power:5},e.x-e.r*.6,e.y-e.r*.5,1,0));}   // a plate goes: the giant staggers
     if(e.type!=='boss')e._fs=0;
      L.push(...rows(e,k,m,t));
      if(e.hp<m.hp&&e.flash>0&&(t-m.t>.07||/^(rail|mine|well|wave|drone|beat|disc)$/.test(e.dw))){m.t=t;const dw=e.dw;e.dw=0;const b=!dw&&F.pb.find(b=>b.dead&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+(b.rad||0)+18),l=b&&Math.hypot(b.vx,b.vy)||1;   // where my shot really ended
        F.hits.push(b?push({kind:'hit',t,id:m.id,power:.3,foe:1,w:b.sh||b.fz?'shell':b.wid||'',gx:b.x,gy:b.y,cr:b.crit},b.x,b.y,b.vx/l,b.vy/l):push({kind:'hit',t,id:m.id,power:.3,foe:1,w:dw||e._wk||'',gx:e.x-e.r*.7,gy:e.y},e.x-e.r*.7,e.y+Math.sin(m.id*7+t*9)*e.r*.4,1,0));}m.hp=e.hp;}F.pb=G.pb.slice();
    if(window.EVS&&EVS.ally&&ACTORS.has('ally'))L.push(push({id:'ally',kind:'ally',len:60,hr:17*U,src:EVS.ally},EVS.ally.x,EVS.ally.y));
    for(const h of F.hits)if(h.end&&h.a)L.push(...h.a);
    if(!G.dead&&F.ship())L.push(push({id:'me',kind:F.ship(),len:ACTORS.shipLen(shipDef().id,PURL.pl()*U),lead:lead()},P.x,P.y));
    // my ship is hit: a row at the place where the shot ended. own 1 = the hull took it, 2 = shield or grace took it (the shot still ends and is seen), 3 = a near miss. Shots that ended on me are found by comparing with the last picture
    {const ends=!G.dead&&P.dashT<=0?F.eb.filter(b=>b.dead&&(b.hitP||Math.hypot(b.x-P.x,b.y-P.y)<(b.r||5)+16)):[],hull=(P.hp<F.hp||F.hq)&&!G.dead,me=(b,own)=>{const l=Math.hypot(b.vx,b.vy)||1;F.hits.push(push({kind:'hit',act:1,t,id:'me',power:own===1?1.6:.01,own},b.hitP?b.at[0]:b.x,b.hitP?b.at[1]:b.y,b.vx/l,b.vy/l));};
      if(hull&&!ends.length)ends.push({x:P.x+8,y:P.y+Math.sin(t*37)*6,vx:-1,vy:0});ends.forEach((b,i)=>me(b,hull&&!i?1:2));if(F.gz&&!G.dead)me(F.gz,3);
      if(hull){F.hurt=t;const l=Math.hypot(ends[0].vx,ends[0].vy)||1;F.side=[-ends[0].vy/l*(tall?1:0)-(tall?0:ends[0].vx/l),tall?ends[0].vx/l:-ends[0].vy/l];if(AVE&&!AVE.OLD)try{if(navigator.vibrate)navigator.vibrate(60);}catch(e){}}
      F.hq=0;F.gz=null;F.eb=G.eb.slice();F.hp=P.hp;if(AVE&&!AVE.OLD)red(t);}
    if(!F.grey)ACTORS.arms({G,P,WP,WS,AX,SH,TP,PW,PURL,W,U,port,bolt:!!AVE},t,push,L,wall);   // film/actor-weapons.js: every own shot, blades, mines, fields, drones, pick-up stands, shield, dash, EMP
    for(let i=ART.fx.length-1;i>=0;i--){const q=ART.fx[i];if(/muzzle/.test(q.k)?F.ship():/hit/.test(q.k)&&G.en.some(e=>F.has(e)&&Math.hypot(e.x-q.x,e.y-q.y)<e.r+40))ART.fx.splice(i,1);}   // models have their own sparks; the painted ones are partly pink
    F.hits=F.hits.filter(h=>t-h.t<2.6);for(const h of F.hits)if(F.act||!h.act)L.push(h);
    const s=G.scroll*U*(tall?6.5:4.5);const O=F.A.opt;O.act=F.act;O.skin=GA.theme;O.shake=SET.rm?0:[0,.45,1][SET.shake]??1;O.jx=sh?rnd(-sh,sh)*.4:0;O.jy=sh?rnd(-sh,sh)*.4:0;
    // the avenue is a world of its own: the actors only hand over their poses, hits and shots, then everything is drawn there at once
    if(AVE){O.world=AVE.fx;O.hull=AVE.hull;O.arm=AVE.arm;O.view=AVE.view;AVE.env({G,P,hz:BMV.on?BMV.hz:[],prims:BMV.prims,hb:B2X.on?B2X.hz:[],bp:BPL.on&&G.boss?G.boss.bp:null,bh:BPL.on?BPL.hz:[],shut:BPL.shut,walls:CTR.on?CTR.walls:[],col:MM.col,spb:BT.spb,paint,WP,WS,AX,SH,TP,PW,PWK,PURL,arms:{side:lvSide(),rear:lvRear(),tpDmg:tpDmg(),beat:PHF,mag:NR.mod.mag,homing:SH.n('hm')}});F.A.draw(L,t,AVE.light,wall);AVE.run=running&&!paused;AVE.may=F.on&&!PRELOAD.veil&&(!running||t>3);AVE.draw(t,s,O);feed();return;}
    CITY.draw(t,s,{still:1,grey:F.grey});if(!F.grey)CITY.front(t,s);
    gl.clear(gl.DEPTH_BUFFER_BIT);O.scroll=s*.004;F.A.opt.grey=F.grey?1:0;F.A.opt.warm=WARM;F.A.draw(L,t,CITY.light,wall);feed();};
  // ?grey=1: the film to talk about. Own shots thin white lines, enemy shots black lines, telegraphs dashed; a letter on every enemy; number, second and name of the moment on a black bar
  const SAY=[['dive','DIVES AT ME',6],['aim','PICKS ITS LINE',5],['open','OPENS ITS PLATE',7],['wind','DRAWS BACK TO FIRE',3],['fire','FIRES',3],['flee','IS HIT AND TURNS AWAY',4],['cover','COVERS THE OTHERS',2],['dodge','DODGES',2],['back','FALLS BACK',2],['in','COMES IN',1],['out','LEAVES',1]];
  F.moment=t=>{let b=['FLIGHT',0,-9];for(const e of G.en){const m=K.get(e);if(!m||!m.now||e.type==='gate')continue;const s=SAY.find(q=>q[0]===m.act),n=m.L=m.L||(e.type==='boss'?'BOSS':String.fromCharCode(65+(F.li=((F.li===undefined?-1:F.li)+1)%26)));
      if(s&&t-m.at<1.1&&(s[2]>b[1]||s[2]===b[1]&&m.at>b[2]))b=[n+' '+s[1],s[2],m.at];if(m.pt&&t-m.pt<1.2)b=['BOSS LOSES A PLATE',9,t];}
    if(F.kd&&t-F.kd[1]<.7&&b[1]<9&&b[1]!==6)b=[F.kd[0],8,t];if(F.hurt&&t-F.hurt<.8)b=['I AM HIT',9,t];
    if(b[0]!==F.mo&&(b[1]>=(F.mp||0)||t-F.mt>.55||t<F.mt)){F.mo=b[0];F.mp=b[1];F.mt=t;}return F.mo;};
  if(F.grey){const s=document.createElement('style');s.textContent='#stage>div:not(#frame):not(.ov):not(#touch){visibility:hidden}';document.head.append(s);}   // no words of the game over the grey film
  F.over=t=>{const k=cv.width/(port?H*U:W*U),w=cv.width/k,h=cv.height/k,ln=(c,wd,x,y,x2,y2,ds)=>{ctx.strokeStyle=c;ctx.lineWidth=wd;ctx.setLineDash(ds||[]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();};
    ctx=vctx;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(k,0,0,k,0,0);ctx.lineCap='round';
    for(const z of BMV.hz)for(const p of BMV.prims(z)){const live=!z.mk&&t>=z.on,ds=live?0:[8,8],c=live?'#000':'#222';if(p.r)for(const[a,b,d,e]of[[0,1,2,1],[0,3,2,3],[0,1,0,3],[2,1,2,3]])ln(c,live?4:1.5,X(p.r[a],p.r[b]),Y(p.r[a],p.r[b]),X(p.r[d],p.r[e]),Y(p.r[d],p.r[e]),ds);
      else if(p.g){const[x,y,a,l]=p.g;ln(c,live?6:1.5,X(x,y),Y(x,y),X(x+Math.cos(a)*l,y+Math.sin(a)*l),Y(x+Math.cos(a)*l,y+Math.sin(a)*l),ds);}else if(p.c){ctx.strokeStyle=c;ctx.lineWidth=live?4:1.5;ctx.setLineDash(ds||[]);ctx.beginPath();ctx.arc(X(p.c[0],p.c[1]),Y(p.c[0],p.c[1]),p.c[2]*U,0,7);ctx.stroke();}}
    const sh=(b,l,c,wd)=>{const v=Math.hypot(b.vx||0,b.vy||0)||1,x=b.x-(b.vx||0)/v*l,y=b.y-(b.vy||0)/v*l;ln(c,wd,X(x,y),Y(x,y),X(b.x,b.y),Y(b.x,b.y));};
    for(const b of G.pb)sh(b,20,'#fff',1.6);for(const b of G.eb){sh(b,16,'#fff',7);sh(b,16,'#000',4.5);}
    for(const p of G.pk){ctx.strokeStyle='#ddd';ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.strokeRect(X(p.x,p.y)-5,Y(p.x,p.y)-5,10,10);}
    const mo=F.moment(t),f=port?15:20,bh=f*2;ctx.textBaseline='middle';ctx.textAlign='center';ctx.font='700 '+(port?13:17)+'px monospace';for(const e of G.en){const m=K.get(e);if(!m||!m.L||m.L==='BOSS')continue;const x=X(e.x,e.y),y=Y(e.x,e.y)-e.r*U-(port?16:22);ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.setLineDash([]);ctx.strokeText(m.L,x,y);ctx.fillStyle='#fff';ctx.fillText(m.L,x,y);}
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,bh);ctx.fillStyle='#fff';ctx.textAlign='left';ctx.font='700 '+f+'px monospace';ctx.fillText(String(F.no++).padStart(4,'0')+'  '+(t-F.t0).toFixed(2)+' S  '+mo,10,bh/2+1);ctx.restore();};
  F.tone=()=>{const M=F.live&&CITY.MOODS[MOOD.get(G.di)],h=c=>'rgb('+c.map(v=>Math.round(255*Math.min(1,v)))+')';return M?[M.name,h(M.neon[0]),h(M.neon[2]),h(M.lamp)]:null;};   // the owner's sprites take the light of the place: sign colour from above, street lamps from below
  F.ship=()=>{const id=shipDef().id;return!F.live?'':id==='std'?'ship':ACTORS.has('ship-'+id)?'ship-'+id:'';};   // the player's model; '' = the owner's sprite
  // the end of an enemy: a model breaks up where it was; a sprite keeps the owner's clip and only lights up the walls
  F.end=(e,boss)=>{if(!F.live||!e)return;const t=G.t,m=K.get(e),k=F.has(e),h=push({kind:'hit',t,power:boss?2.2:e.type==='gunship'?1.5:.8,id:m?m.id:'s'+t,end:true},e.x,e.y,1,0);
    if(k&&m){h.a=rows(e,k,m,t,t);m.end=t;const f=ART.fx,l=f[f.length-1];if(boss)ART.gh=ART.gh.filter(g=>!/^boss.*defeat$/.test(g.key));else if(l&&l.x===e.x&&l.y===e.y)f.pop();F.hits.push(h);}
    else wall(h.x,h.y,[1,.55,.2],h.power,t);};
  NR.on('kill',d=>{const m=d.e&&K.get(d.e);if(m)F.kd=[(m.L||(d.boss?'BOSS':'ONE'))+(d.boss?' BREAKS UP':' IS SHOT DOWN'),G.t];F.end(d.e,d.boss);});
  F.note=()=>F.on?'':mem.slow?'This device is too slow for the new look, so the classic one is on. Tap New to try again.':F.why?'The new look does not run here: '+F.why+'.':'';
  F.set=v=>{if(v==='new'){mem.slow=0;mem.q=0;mem.lite=0;if(AVE)AVE.lite=0;save(MEM,mem);F.why='';if(lost<9)lost=0;}};
  // the page goes (tab closed, back, another page): the card gets everything back at once; a page the browser kept starts anew
  addEventListener('pagehide',()=>{F.away=true;if(F.on)drop();});addEventListener('pageshow',()=>{F.away=false;});
  if(Q.get('fps')==='1'){const d=document.createElement('div');d.style.cssText='position:absolute;left:8px;top:45%;z-index:3;font:12px/1.4 monospace;color:#cfe6ff;text-shadow:0 1px 3px #000;pointer-events:none;white-space:pre';frame.append(d);
    setInterval(()=>{d.textContent=F.on?(F.fps||0).toFixed(1)+' pictures a second\nstep '+F.q+' of 0..'+CITY.LAST:'classic '+F.why;},500);}
  F.twin=()=>{const o={w:port?H*U:W*U,h:port?W*U:H*U,portrait:port,quality:port?2:1};return ACTORS.make(gl,o);};   // qa/film-grey-rec.js: a second set of bodies, so that old and new movement are drawn from one and the same run
  return F;})();

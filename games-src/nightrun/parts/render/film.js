// PURPOSE: the film look (owner, 28 Dec 2026: "Nightrun replace with the new style"): the 3D city (film/city*.js) and the ships, shots and hits made by code (film/actor*.js) under the game's own canvas
// FLAG: Settings > Look (SET.look 'new' | 'classic'), ?look=classic|new and ?film=0..3 pin it for tests; ?fps=1 shows pictures a second and the step
// TEST: node qa/film-test.js
/* ---------- One WebGL2 canvas lies BEHIND #game; #game is cleared instead of painted, so nothing is copied or read back. Order: city, its dark edge, actors, own shots and
   hits (WebGL), then the owner's sprites, enemy shots and HUD (2D). PURL.draw asks FILMV.go(): false = classic, exactly as before. Draws only: nothing here writes to the game (e._fs is the sprite scale, read
   only by the picture code). View units: 1440 x 810 on a laptop, 402 x 715 on a phone, the sizes the models and the city were made for. ---------- */
const FILMV=window.FILMV=(()=>{
  const Q=new URLSearchParams(location.search),PIN=Q.has('film')?Q.get('film')|0:-1,MEM='mnr_film',mem=load(MEM,{});
  const MOOD={get(di){const n=['bank','ufer','docks','messe','athens'][di];return CITY.MOODS[n]?n:null;}};   // by district; a place without a mood keeps its painted picture
  const PLAIN=/^(gtank|gturret|gwalker|efdrone|fk-crawler|fk-bait|minelayer|ebomber|bomber|ecarrier|carrier|shielder|healer)$/;   // coordinator, 28 Dec: plainer than the owner's picture, so the sprite stays until the model says rich: 1 in MODELS.TYPES
  const F={on:false,C:null,A:null,q:0,why:'',rows:[],hits:[],n:0,last:-1,dts:[],mem};
  const K=new WeakMap();let c=null,gl=null,port=false,lost=0,U=1,booting=0;
  F.want=()=>Q.has('look')?Q.get('look')!=='classic':SET.look!=='classic'&&!mem.slow;
  const drop=why=>{F.on=F.live=false;F.why=why||'';F.C=F.A=null;if(c)c.remove();if(gl){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();}c=gl=null;};
  function boot(){booting=0;if(F.on||!F.want()||lost)return;port=wcv!==cv;U=port?402/H:1440/W;
    c=document.createElement('canvas');c.id='film';c.style.cssText='position:absolute;inset:0;z-index:-1';c.width=cv.width;c.height=cv.height;
    gl=c.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance'});if(!gl){c=null;lost=9;F.why='no WebGL2';return;}
    const me=c;c.addEventListener('webglcontextlost',e=>{if(me!==c)return;e.preventDefault();lost++;c.remove();c=gl=null;F.on=F.live=false;F.C=F.A=null;F.why='graphics lost';});
    const o={w:port?H*U:W*U,h:port?W*U:H*U,portrait:port,seed:7};F.di=G.di;
    try{F.C=CITY.make(gl,Object.assign({mood:MOOD.get(G.di)||'bank',quality:PIN>=0?PIN:mem.q||0},o));F.A=F.C&&ACTORS.make(gl,Object.assign({quality:port?2:1},o));}catch(e){F.C=null;console.warn('film look: '+e.message);}
    if(!F.C){lost=9;drop('no film look here');return;}
    F.q=CITY.quality();cv.after(c);if(PIN<0&&F.ms===undefined&&!trial())return;F.on=true;
    F.cold=['ship',...ACTORS.types()].filter(k=>!PLAIN.test(k)||MODELS.TYPES[k].rich);}
  // the page tries itself once behind the title: a picture is drawn and one pixel asked for, so the time is the real one. Later (feed) it only steps down between fights
  function trial(){const px=new Uint8Array(4),one=()=>{const t=performance.now();CITY.draw(1,900,{still:1});gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t;};
    for(one();;){const ms=Math.min(one(),one());F.ms=ms;if(ms<(port?24:12))break;if(F.q>=3){if(ms>30){slow();return false;}break;}step();}return true;}
  const step=()=>{F.q=CITY.quality(F.q+1);mem.q=F.q;save(MEM,mem);F.dts.length=0;};
  const slow=()=>{mem.slow=1;save(MEM,mem);drop('too slow');if(typeof syncSet==='function')try{syncSet();}catch(e){}};
  function feed(){const n=performance.now(),d=n-(F.ln||n);F.ln=n;if(d<=0||d>400||paused||!running)return;F.dts.push(d);if(F.dts.length>90)F.dts.shift();F.fps=1000/(F.dts.reduce((a,b)=>a+b,0)/F.dts.length);
    if(PIN>=0||F.dts.length<45||G.en.length||G.eb.length)return;   // never in the middle of a fight
    const m=F.dts.slice().sort((a,b)=>a-b)[F.dts.length>>1],want=port||SET.fps===30?33.4:16.8;if(m>want*1.2&&F.q<3)step();else if(F.q>=3&&m>36)slow();}
  const X=(x,y)=>port?y*U:x*U,Y=(x,y)=>port?(W-x)*U:y*U,push=(o,x,y,dx,dy)=>{o.x=X(x,y);o.y=Y(x,y);if(dx!==undefined){o.dx=port?dy:dx;o.dy=port?-dx:dy;}return o;};
  F.has=e=>{if(!F.live)return'';const n=e.type==='boss'?ART.bossN[ART.artK(e)]:e.type==='gate'?'gate':FOEART.id(e);if(PLAIN.test(n)&&!(MODELS.TYPES[n]||{}).rich)return'';return ACTORS.has(n)?n:ACTORS.has('boss-'+n)?'boss-'+n:'';};   // the model's name (actor-fleet.js), or '' = the owner's sprite
  // is this picture drawn in the new look? (called once a picture by PURL.draw)
  F.go=()=>F.live=go();
  // STREET (film/street-game.js): on foot the one canvas lies behind #footC; the city keeps no pictures meanwhile and gets the canvas back with the next flight picture
  F.pin=PIN;F.tooSlow=()=>slow();F.lend=L=>{if(!F.on&&F.want()&&!lost&&!F.why)boot();if(!F.on)return null;const f=L.cv,w=f.width,h=f.height;if(!F.lent){F.lent=1;c.hidden=false;c.width=c.height=2;F.C.size(port?H*U:W*U,port?W*U:H*U);f.before(c);}
    if(c.width!==w||c.height!==h){c.width=w;c.height=h;}const s=f.style,k=[s.left,s.top,s.width,s.height].join();if(F.lk!==k){F.lk=k;c.style.cssText='position:absolute;left:'+s.left+';top:'+s.top+';width:'+s.width+';height:'+s.height;}return{gl,c,q:F.q};};
  const unlend=()=>{F.lent=0;F.lk='';if(window.STREET)STREET.free();c.style.cssText='position:absolute;inset:0;z-index:-1';c.width=cv.width;c.height=cv.height;cv.after(c);};
  const go=()=>{if(!F.on){if(!booting&&!lost&&F.want()&&!F.why){booting=1;setTimeout(boot,running?0:300);}return false;}
    if(F.lent){if(FOOT.on)return false;unlend();}
    if(!F.want()){drop();return false;}if((wcv!==cv)!==port){drop();return false;}
    if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height;}
    const old=!MOOD.get(G.di);if(c.hidden!==old)c.hidden=old;if(old)return false;
    if(F.di!==G.di){F.di=G.di;CITY.mood(MOOD.get(G.di));}return true;};
  const wall=(x,y,k,p,t)=>{if(SET.flash)CITY.flash(x,y,k,SET.flash===2?p:p*.4,t);};   // Settings > Flash intensity
  // the rows of one enemy (fields: top of film/actor-fleet.js); a gate is two pylons, its beams stay with PB.gate
  const rows=(e,k,id,t,end)=>{const B=e.type==='boss',o={id,kind:k,end,arm:!!e.arm,ldr:!!e.ldr,ph:e.ph||1,open:B&&BPL.k(e)>=1,foot:e.gnd?e.r*U:null};
    if(k==='gate')return[-1,1].map(s=>push(Object.assign({},o,{id:id+(s<0?'u':'d'),up:s<0,len:ACTORS.bodyLen(k,150*U)}),e.x,e.gy+s*e.gap/2));
    const q=B?{w:e._dw||e.r*4,m:{}}:PURL.foeLen(e);o.len=ACTORS.bodyLen(k,q.w*U*(B?1:1.15));o.rot=q.m.rot?q.m.rot(e,t):0;return[push(o,e.x,e.y)];};
  F.draw=(t,sh)=>{try{draw(t,sh);}catch(e){console.warn('film look: '+e.message);lost=9;drop('a drawing error');}};   // never stops the game: the next picture is classic
  const draw=(t,sh)=>{if(t<F.last){F.hits=[];F.n=0;}F.last=t;const L=F.rows;L.length=0;if(F.cold.length&&!G.en.length&&!G.eb.length)F.A.warm([F.cold.shift()]);   // models are built one a picture, behind the title or between fights, not at first sight
   
    for(const e of G.en){const k=F.has(e);if(!k)continue;let m=K.get(e);if(!m)K.set(e,m={id:++F.n,hp:e.hp,t:-1});if(e.type!=='boss')e._fs=0;
      L.push(...rows(e,k,m.id,t));
      if(e.hp<m.hp&&e.flash>0&&t-m.t>.07){m.t=t;F.hits.push(push({kind:'hit',t,id:m.id,power:.3},e.x-e.r*.7,e.y+Math.sin(m.id*7+t*9)*e.r*.4,1,0));}m.hp=e.hp;}
    for(const h of F.hits)if(h.end&&h.a)L.push(...h.a);
    if(!G.dead&&F.ship())L.push(push({id:'me',kind:F.ship(),len:ACTORS.shipLen(shipDef().id,PURL.pl()*U)},P.x,P.y));
    ACTORS.arms({G,P,WP,WS,AX,SH,TP,PW,PURL,W,U,port},t,push,L,wall);   // film/actor-weapons.js: every own shot, blades, mines, fields, drones, pick-up stands, shield, dash, EMP
    for(let i=ART.fx.length-1;i>=0;i--){const q=ART.fx[i];if(/muzzle/.test(q.k)?F.ship():/hit/.test(q.k)&&G.en.some(e=>F.has(e)&&Math.hypot(e.x-q.x,e.y-q.y)<e.r+40))ART.fx.splice(i,1);}   // models have their own sparks; the painted ones are partly pink
    F.hits=F.hits.filter(h=>t-h.t<2.6);for(const h of F.hits)L.push(h);
    const s=G.scroll*U*(port?6.5:4.5);CITY.draw(t,s,{still:1});CITY.front(t,s);
    gl.clear(gl.DEPTH_BUFFER_BIT);F.A.opt.scroll=s*.004;F.A.opt.jx=sh?rnd(-sh,sh)*.4:0;F.A.opt.jy=sh?rnd(-sh,sh)*.4:0;F.A.draw(L,t,CITY.light,wall);feed();};
  F.tone=()=>{const M=F.live&&CITY.MOODS[MOOD.get(G.di)],h=c=>'rgb('+c.map(v=>Math.round(255*Math.min(1,v)))+')';return M?[M.name,h(M.neon[0]),h(M.neon[2]),h(M.lamp)]:null;};   // the owner's sprites take the light of the place: sign colour from above, street lamps from below
  F.ship=()=>{const id=shipDef().id;return!F.live?'':id==='std'?'ship':ACTORS.has('ship-'+id)?'ship-'+id:'';};   // the player's model; '' = the owner's sprite
  // the end of an enemy: a model breaks up where it was; a sprite keeps the owner's clip and only lights up the walls
  F.end=(e,boss)=>{if(!F.live||!e)return;const t=G.t,m=K.get(e),k=F.has(e),h=push({kind:'hit',t,power:boss?2.2:e.type==='gunship'?1.5:.8,id:m?m.id:'s'+t,end:true},e.x,e.y,1,0);
    if(k&&m){h.a=rows(e,k,m.id,t,t);const f=ART.fx,l=f[f.length-1];if(boss)ART.gh=ART.gh.filter(g=>!/^boss.*defeat$/.test(g.key));else if(l&&l.x===e.x&&l.y===e.y)f.pop();F.hits.push(h);}
    else wall(h.x,h.y,[1,.55,.2],h.power,t);};
  NR.on('kill',d=>F.end(d.e,d.boss));
  F.note=()=>F.on?'':mem.slow?'This device is too slow for the new look, so the classic one is on. Tap New to try again.':F.why?'The new look does not run here: '+F.why+'.':'';
  F.set=v=>{if(v==='new'){mem.slow=0;mem.q=0;save(MEM,mem);F.why='';if(lost<9)lost=0;}};
  if(Q.get('fps')==='1'){const d=document.createElement('div');d.style.cssText='position:absolute;left:8px;top:45%;z-index:3;font:12px/1.4 monospace;color:#cfe6ff;text-shadow:0 1px 3px #000;pointer-events:none;white-space:pre';frame.append(d);
    setInterval(()=>{d.textContent=F.on?(F.fps||0).toFixed(1)+' pictures a second\nstep '+F.q+' of 0..3':'classic '+F.why;},500);}
  return F;})();

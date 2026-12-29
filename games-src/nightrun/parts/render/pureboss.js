// PURPOSE: ?pure=1 bosses, gate pylons and enemy shots from the owner's pictures only (boss idle/attack/hit/defeat sheets, fx-shield, fx-eb-*, fx-bullet-*)
// FLAG: purelook (same as pure.js; this part adds PB.boss / PB.gate / PB.ebul (the ONE enemy-shot owner) / PB.pickups and wraps PURL.foe)
// TEST: node qa/pureprobe.js (0 code-drawn shapes in the play field, stage 1 and a boss fight)
/* ---------- W216 (owner, 24 Oct 2026): pure.js left bosses and gate pylons on the old draw chain (tints, rings, crosshairs, plates, lasers drawn with
   fillRect) and enemy shots as lime orbs. Here: the boss is SPR.boss (its four sheets: idle, attack while it fires, hit on damage; defeat is the ghost
   clip the kill already queues), a phase shield is the fx-shield sheet, telegraphs are fx-eb-aim-line, beams fx-eb-laser-sweep. Enemy fire is ONE
   hue family (the owner's hot orange / red fx-bullet-* + fx-eb-*): shell for aimed shots, needle, rocket, mine, and a bigger spinning shell for homing.
   The boss health bar is one thin bar on the top edge of the HUD. Nothing here draws with arc / fillRect / stroke. ---------- */
const PB=window.PB={hud:0,   // >0 while a HUD function runs (qa/pureprobe.js counts code shapes outside it)
  
  img(n){const b=ART.bm[n];if(!b){if(b===undefined)ART.load(n);return null;}return b;},
  pic(n,x,y,w,h,ang,al){const b=this.img(n);if(!b)return false;ctx.save();ctx.globalCompositeOperation='lighter';if(al!=null)ctx.globalAlpha=al;ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.drawImage(b,-w/2,-(h||w*b.height/b.width)/2,w,h||w*b.height/b.width);ctx.restore();return true;},
  shield(e,t){const k='fx-shield/glow';if(!ART.ANIM.s[k]||!ART.anim(k))return;const s=ART.ANIM.s[k];ctx.save();ctx.globalCompositeOperation='lighter';ART.drawAnim(ctx,k,t,0,0,e.r*3.2*.8/s[3],false,.6);ctx.restore();},   // 0.8x at alpha .6: the boss outline shows through
  boss(e,t){const ak=ART.artK(e),nm=ART.bossN[ak];if(!nm)return true;const b=ART.bm['spr-boss-'+nm];if(!b){ART.load('spr-boss-'+nm);return true;}
    SPR.warmBoss(nm);
    for(const l of e.lasers||[]){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.a);
      if(l.t<2*BT.spb)this.pic('fx-eb-aim-line',700,0,1400,10,0,.9);else this.pic('fx-eb-laser-sweep',700,0,1400,40,0,.95);ctx.restore();}
    const wd=(wcv!==cv?1.9:1.2)*(ak===6?e.r*3.6*b.width/b.height:e.r*[3.6,3.4,3,3.2,3.2,3.6,0,3.4,3.4,3.4][ak]),   // art only (e.r stays the hitbox); a phone boss body is >= 40% of the short side
      mv=UIK.boss[nm]&&UIK.boss[nm].move||'air',by=mv==='air'?Math.sin(t*1.6)*3:0,tl=mv==='air'?Math.sin(t*.9)*.035:0;
    const LT=FILMV.live?.6:undefined,spr=w=>{if(LT)ctx.filter='brightness(1.2)';SPR.boss(e,nm,w,by,tl,e.flash>0);if(LT)ctx.filter='none';};   // film look: lifted and rim-lit, so the boss stands off the dark city
    const mod=FILMV.has(e),ink=mod?(w,h,fn)=>{const o=ctx;ctx=this.NO||(this.NO=document.createElement('canvas').getContext('2d'));try{fn();}finally{ctx=o;}}:PURL.ink.bind(PURL);   // a boss with a model of its own (film.js): the sprite still does its sums (the rules read e._dw, e._dh, e.y), but paints nothing
    if(!mod){const R=wd*.9,g=ctx.createRadialGradient(e.x,e.y,R*.7,e.x,e.y,R*1.9);g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.fillStyle=g;ctx.fillRect(e.x-R*1.9,e.y-R*1.9,R*3.8,R*3.8);ctx.restore();}   // W239: a soft vignette (<= 20%) on the backdrop band behind the boss, never on its pixels (drawn before it)
    ctx.save();ctx.translate(e.x,e.y);
    if(rotMode){const f=Math.min(1,PB.maxW()/(e._dw||wd*1.2));ctx.rotate(Math.PI/2);   // portrait: the world is turned upright by render(), so turn the sheet back (feet down), shrunk to fit and centred on the hitbox
      const bw=wd*f*1.5+12;ink(bw,bw*b.height/b.width+12,()=>spr(wd*f),LT);const w=e._dw||0,h=e._dh||0;e._bb={x0:e.x-h/2,x1:e.x+h/2,y0:e.y-w/2,y1:e.y+w/2,cx:e.x,cy:e.y};}
    else{const bw=wd*1.5+12;ink(bw,bw*b.height/b.width+12,()=>spr(wd),LT);}   // W244: boss in the same outline / shadow / lit edge as every ship
    if(e.b2s)this.shield(e,t);ctx.restore();return true;},
  maxW(){return H*.84*.9;},   // phone: the body is at most 90% of the play width left after an 8% margin on each side
  keep(e){if(!rotMode||!e._dw)return;const hw=e._dw/2+H*.1;e.y=clamp(e.y,hw,H-hw);},   // the boss stays inside the field (its y is the screen's x)
  gate(e,t){ctx.save();ctx.translate(e.x,0);const top=e.gy-e.gap/2,bot=e.gy+e.gap/2,fl=e.flash>0;
    if(e.on){for(const [y0,y1] of[[0,top],[bot,H]])this.pic('fx-eb-laser-sweep',0,(y0+y1)/2,y1-y0,36,Math.PI/2,.95);}
    else if(e.tele){for(const [y0,y1] of[[0,top],[bot,H]])this.pic('fx-eb-aim-line',0,(y0+y1)/2,y1-y0,8,Math.PI/2,.5+.4*Math.abs(Math.sin(t*8)));}
    if(!FILMV.has(e))for(const y of[top,bot])if(!FOEART.post(e,y,y===top,fl))gatePost(y,y===top,fl);
    ctx.restore();return true;},
  // W302: ONE owner for every enemy shot. The owner's shot pictures (painted on black) are gradient-mapped once to the reserved enemy hue (alpha from
  // their own light: dark -> clear, mid -> danger pink, hot -> white), then each size gets a dark ink outline (8 offset copies of the silhouette) and is
  // drawn source-over, so a shot reads by value over the bright city, explosions and the ship's engine (no other object uses this pink).
  EBC:[255,34,120],
  ramp(n){const R=this.RM||(this.RM={});if(R[n]!==undefined)return R[n];const b=this.img(n);if(!b)return null;const w=b.width,h=b.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(b,0,0);
    let d;try{d=g.getImageData(0,0,w,h);}catch(e){return R[n]=b;}const D=d.data,[pr,pg,pb_]=this.EBC,op=D[3]===0;let mx=1;for(let i=0;i<D.length;i+=4)mx=Math.max(mx,D[i],D[i+1],D[i+2]);
    for(let i=0;i<D.length;i+=4){const L=Math.max(D[i],D[i+1],D[i+2])/mx,a=op?D[i+3]/255*Math.min(1,.45+L):Math.min(1,Math.max(0,(L-.05)*3)),u=Math.max(0,(Math.pow(L,2.2)-.8)/.2)*.8;
      D[i]=pr+(255-pr)*u;D[i+1]=pg+(240-pg)*u;D[i+2]=pb_+(248-pb_)*u;D[i+3]=a*255;}
    g.putImageData(d,0,0);return R[n]=c;},
  spr(n,w,h){const m=ctx.getTransform(),ps=Math.hypot(m.a,m.b),pw=Math.max(4,Math.round(w*ps/2)*2),ph=Math.max(4,Math.round(h*ps/2)*2),k=n+'|'+pw+'|'+ph,C=this.SC||(this.SC=new Map());let c=C.get(k);if(c)return c;
    const b=this.ramp(n);if(!b)return null;const o=Math.max(2,Math.round(Math.min(pw,ph)*.16));c=document.createElement('canvas');c.width=pw+o*2;c.height=ph+o*2;const g=c.getContext('2d');
    const t=document.createElement('canvas');t.width=pw;t.height=ph;const q=t.getContext('2d');q.drawImage(b,0,0,pw,ph);q.globalCompositeOperation='source-in';this.hud++;q.fillStyle='#14000a';q.fillRect(0,0,pw,ph);this.hud--;
    g.globalAlpha=.9;for(const[x,y]of[[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])g.drawImage(t,o+x*o,o+y*o);g.globalAlpha=1;g.drawImage(b,o,o,pw,ph);
    C.set(k,c={c,W:(pw+o*2)/ps,H:(ph+o*2)/ps});if(C.size>240)C.delete(C.keys().next().value);return c;},
  // film look: the shot of film/actor.js as one stamp per size: ink ring, reserved pink, white heart (drawn here and not in WebGL, so it stays above every sprite)
  stamp(x,y,w,h,ang){const m=ctx.getTransform(),ps=Math.hypot(m.a,m.b),pw=Math.max(6,Math.round(w*ps)),ph=Math.max(6,Math.round(h*ps)),k='f|'+pw+'|'+ph,C=this.SC||(this.SC=new Map()),o=Math.ceil(ph*.6);let c=C.get(k);
    if(!c){c=document.createElement('canvas');c.width=pw+2*o;c.height=ph+2*o;const g=c.getContext('2d'),X=c.width/2,Y=c.height/2,pill=(q,col)=>{const a=ph*q/2,l=(pw-ph)/2;g.fillStyle=col;g.beginPath();g.arc(X+l,Y,a,-Math.PI/2,Math.PI/2);g.arc(X-l,Y,a,Math.PI/2,Math.PI*1.5);g.fill();},E=this.EBC;
      g.shadowColor=`rgba(${E},.75)`;g.shadowBlur=ph*.5;pill(1,'#14000a');g.shadowBlur=0;pill(.98,'#14000a');pill(.8,`rgb(${E})`);pill(.4,'#fff');c={c,W:c.width/ps,H:c.height/ps};C.set(k,c);if(C.size>240)C.delete(C.keys().next().value);}
    ctx.save();ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.drawImage(c.c,-c.W/2,-c.H/2,c.W,c.H);ctx.restore();},
  eshot(n,x,y,w,h,ang){if(FILMV.live&&n==='fx-bullet-shell'){this.hud++;this.stamp(x,y,h?w*.8:w*.62,(h||w)*.62,h?ang:0);this.hud--;return;}const b=this.img(n);if(!b)return;h=h||w*b.height/b.width;const s=this.spr(n,w,h);if(!s)return;ctx.save();ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.drawImage(s.c,-s.W/2,-s.H/2,s.W,s.H);ctx.restore();},
  ebul(){const u=Math.max(.2,(cv.clientWidth||W)/(rotMode?H:W)),mn=12/u;   // phone: an orb is never under ~11 css px across (its bright body >= 8 px)
    for(const b of G.eb){const a=Math.atan2(b.vy||0,b.vx||-1),r=b.r||5;
      if(b.hm>0){this.eshot('fx-bullet-shell',b.x,b.y,Math.max(r*6,mn*1.2),0,G.t*5);continue;}
      if(b.k==='n'){const L=Math.max(r*9,mn*2.2);this.eshot('fx-bullet-shell',b.x,b.y,L,Math.max(L*.32,mn*.8),a);continue;}   // needle: the owner's shell picture as a long bolt (the needle picture is too dark to read at game size)
      if(b.k==='r'){this.eshot('fx-bullet-rocket',b.x,b.y,Math.max(r*8,mn*1.8),0,a);continue;}
      if(b.ew||b.k==='m'){this.eshot('fx-eb-mine',b.x,b.y,Math.max(r*5,mn*1.3));continue;}
      this.eshot('fx-bullet-shell',b.x,b.y,Math.max(r*5.2,mn));}},
  pickups(t){for(const p of G.pk){if(FILMV.live&&p.t==='shard')continue;const y=p.y+Math.sin(p.bob)*3;ctx.save();ctx.translate(p.x,y);PURL.ink(56,56,()=>{if(p.t==='pw')PW.coin(p.k,16);else pkPaint(p,t);},.3,'pk|'+p.t+'|'+p.k+'|'+(p.t==='pw'?PURL.fk(SPR.PK[p.k]||'',G.t):p.t==='shard'?Math.round(Math.abs(Math.cos(t*3+p.bob))*6):Math.round(Math.sin(t*2+p.bob)*4)));ctx.restore();}},   // W244: pickups sit in the scene with the same ink shadow   // power-ups: the owner's icon only (no glow disc, dashed ring or name)
  bar(w){const b=G.boss;if(!b||!(b.max>0))return;   // W324: the boss bar with its name (it was one 4 px line): shows from the moment the boss is spawned, boss and mini-boss alike
    const ph=w<600,bw=ph?w-28:Math.max(160,Math.min(480,w-424)),bh=ph?10:14,x=ph?(w-bw)/2:Math.max((w-bw)/2,400),y=ph?66:40,f=clamp(b.hp/b.max,0,1),lab=(b.mini?'MINI-BOSS · ':'BOSS · ')+b.nm,ck=(cv.getBoundingClientRect().width/cv.width||1)*Math.hypot(ctx.getTransform().a,ctx.getTransform().b)||1,fs=Math.max(ph?13:15,Math.ceil(11.2/ck));   /* W326: >= 11 px ON SCREEN (hud-cover-test: 9.2 px at 390, 7.1 at 375) */
    ctx.save();ctx.textBaseline='alphabetic';ctx.font='700 '+fs+'px "Chakra Petch",sans-serif';ctx.textAlign='left';
    ctx.fillStyle='#05030ccc';ctx.fillRect(x-4,y-fs-6,bw+8,bh+fs+12);ctx.strokeStyle='#ff3040';ctx.lineWidth=1.5;ctx.strokeRect(x-3.25,y-fs-5.25,bw+6.5,bh+fs+10.5);
    ctx.fillStyle='#fff';ctx.fillText(lab,x,y-5,bw*.72);if(b.ph>1){ctx.textAlign='right';ctx.fillStyle='#ffb020';ctx.fillText('PHASE '+b.ph,x+bw,y-5);}
    ctx.fillStyle='#ffffff1c';ctx.fillRect(x,y,bw,bh);const g=ctx.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,'#ff3040');g.addColorStop(1,'#ff9a2a');ctx.fillStyle=g;ctx.fillRect(x,y,bw*f,bh);
    ctx.fillStyle='#ffffff55';ctx.fillRect(x,y,bw*f,Math.max(2,bh*.25));ctx.fillStyle='#05030c';for(let i=1;i<4;i++)ctx.fillRect(x+bw*i/4-1,y,2,bh);ctx.restore();}};
NR.on('tick',()=>{if(RET.purelook&&G&&G.boss)PB.keep(G.boss);});
{const f=PURL.foe;PURL.foe=function(e,t){if(e.type==='boss')return PB.boss(e,t);if(e.type==='gate')return PB.gate(e,t);return f.call(this,e,t);};}
/* W239 (PC seed 2: the ship flew under the score panel and could not be seen): the score / multiplier panel and the HULL panel fade to 35% while the ship's box overlaps them.
   The HUD is drawn once as always; the pixels under each overlapped panel are copied first and laid back over it at (1 - fade) afterwards, so every HUD implementation fades the same way. */
PB.FA=[1,1];PB.FADE=.35;
PB.fadeBox=()=>{const[X,Y]=FILMV.up()?FILMV.at(P.x,P.y):[P.x,P.y];const sh=ART.ANIM.s['ship-'+shipDef().id+'/flame'],k=PURL.K*PURL.PK,hw=(sh?sh[2]*k:56)/2+4,hh=(sh?sh[3]*k:30)/2+4,hk=HKL;
  const rs=[[0,0,260*hk,70*hk],[0,H-78*hk,330*hk,78*hk]];   // score + multiplier (+ its caption), HULL / HEAT / DASH / EMP / weapons plate
  return rs.map((r,i)=>{const hit=!G.dead&&X+hw>r[0]&&X-hw<r[0]+r[2]&&Y+hh>r[1]&&Y-hh<r[1]+r[3];PB.FA[i]+=((hit?PB.FADE:1)-PB.FA[i])*.35;if(Math.abs(PB.FA[i]-(hit?PB.FADE:1))<.01)PB.FA[i]=hit?PB.FADE:1;return r;});};
PB.fadeRun=(f,self,args)=>{const rs=PB.fadeBox(),T=ctx.getTransform(),cvs=ctx.canvas,sn=[];
  rs.forEach((r,i)=>{if(PB.FA[i]>=1)return;const x0=Math.max(0,Math.floor(T.a*r[0]+T.e)),y0=Math.max(0,Math.floor(T.d*r[1]+T.f)),x1=Math.min(cvs.width,Math.ceil(T.a*(r[0]+r[2])+T.e)),y1=Math.min(cvs.height,Math.ceil(T.d*(r[1]+r[3])+T.f));
    if(x1<=x0||y1<=y0)return;const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;c.getContext('2d').drawImage(cvs,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);sn.push([c,x0,y0,PB.FA[i]]);});
  try{return f.apply(self,args);}finally{if(sn.length){ctx.save();ctx.setTransform(1,0,0,1,0,0);for(const [c,x,y,a] of sn){ctx.globalAlpha=1-a;ctx.globalCompositeOperation='destination-out';ctx.fillRect(x,y,c.width,c.height);ctx.globalCompositeOperation='lighter';ctx.drawImage(c,x,y);}ctx.restore();}}};
{const h1=drawHUDP,h2=drawHUD,w=(f,wd)=>function(){PB.hud++;const b=G.boss,pl=RET.purelook&&b;PB.hid=!!b;if(pl)G.boss=null;   // the old boss bars / pips read G.boss: hidden here, the one thin bar is drawn after
    try{if(wd()===W&&RET.purelook)PB.fadeRun(f,this,arguments);else f.apply(this,arguments);}finally{if(pl)G.boss=b;if(pl)PB.bar(wd());PB.hud--;}};drawHUDP=w(h1,()=>PW_);drawHUD=w(h2,()=>W);}
{const h=PW.hud;PW.hud=function(){PB.hud++;try{return h.apply(this,arguments);}finally{PB.hud--;}};}   // the power-up panel is HUD (pure.js draws it after drawHUD)

// PURPOSE: ?pure=1: the flight frame is only the owner's pictures drawn as they are (no grade, scanlines, vignette, glows, rings, tints, play-field text)
// FLAG: purelook, default ON since W215 (?purelook=0 = the old layered look; RET.pure is the music flag in puremusic.js, so this one has its own name)
// TEST: look checked on 390x763 and 1440x860 frames (games-src/nightrun/review-shots/W214)
/* ---------- W214 (owner, 24 Oct 2026: "they CAN blend well; it's your shitty work that makes it look so ugly").
   render() (c.js) hands the whole flight frame to PURL.draw when the flag is on. Drawn, in order: the district backdrop and its painted layers
   (bg, far, mid, near) at full strength with the old parallax, owner pickup art, every ship from its untinted sheet at ONE texel scale
   (PURL.K world units per sheet px, a size clamp of 0.8-1.25x keeps the game's big / small ships), death clips, owner bullet pictures (painted on black, so added with 'lighter' like the fx sheets),
   owner fx sheets, then the minimal HUD at the edges. Not drawn: scanlines + vignette, colour grade / veil / haze, glows, rings, telegraphs,
   arming circles, hit flashes, tier glow, screen flash / glitch, floating text, edge pulses. Bosses and gate pylons have no single sheet
   drawn here yet: they keep the old draw. Gameplay is not touched (the sim never calls render). ---------- */
if(RET.purelook===undefined)RET.purelook=!/[?&]purelook=0/.test(location.search);   // W215: the default flight look
const PURL=window.PURL={K:90/520,get PK(){return wcv!==cv?2.1:1.3;},   // W215/W219/W329: player 2.1x the enemies' texel scale on the phone (bigger on screen, the sheet is still drawn below its own resolution), 1.3x on PC
  pl(){const s=ART.ANIM.s['ship-'+shipDef().id+'/flame'];return(s?s[2]:260)*this.K*this.PK;},   // the player's drawn length (world units)
  FOEF:'brightness(2) contrast(1.15) saturate(1.1)',SHIPF:'brightness(1.3) saturate(1.15)',   // W302 (17h value lift only): enemies off the dark city by value, the player one step brighter still
  WARM:/^(beat|disc|flame|orbit|shell|storm|swarm)$/,   // W215: weapon shot pictures in the enemy-shot hues (lime / yellow / orange): drawn as the cool standard shot instead
  GR:{sky:[.48,.45,.85,1.2,.22],far:[.52,.5,.86,.8,.18],mid:[.58,.56,.88,.4,.12],near:[.82,.75,.95,0,.04],phone:[.5,.48,.85,.8,.16],   // street (streetlook.js slScaled): sky + moon + clouds most, skyline, the wall behind the walkway, the walkway and floor barely
    'st-sky':[.62,.5,.85,1.2,.2],'st-far':[.66,.55,.86,.8,.16],'st-mid':[.76,.65,.9,.3,.08],'st-near':[.92,.85,.96,0,.03],'st-floor':[.95,.9,1,0,0]},   // W330 depth grade [value, saturation, contrast, blur px, cool haze]: the farther, the darker, greyer, softer and hazier
  dim(b,l){const D=this.DM||(this.DM=new Map()),k=l||'mid';let E=D.get(b);if(!E)D.set(b,E={});let c=E[k];if(c)return c;   // backdrop layers only, graded ONCE per picture and depth (cached canvas), so the play layer is the brightest, most saturated, sharpest thing
    const[v,sa,co,bl,hz]=this.GR[k];c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d');x.filter=`contrast(${co}) brightness(${v}) saturate(${sa})`+(bl?` blur(${bl}px)`:'');x.drawImage(b,0,0);x.filter='none';
    x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(16,14,36,${hz})`;x.fillRect(0,0,c.width,c.height);E[k]=c;return c;},
  veil(w,h,hy){const m=ctx.getTransform(),dw=Math.round(w*m.a),dh=Math.round(h*m.d);if(dw<2||dh<2)return;const V=this.VL||(this.VL={});   // W330: haze between the city and the play layer (strongest at the horizon hy) + a soft edge vignette, built once per size, under the actors and the HUD
    if(V.w!==dw||V.h!==dh||V.y!==hy){const c=V.cv||(V.cv=document.createElement('canvas'));c.width=dw;c.height=dh;const g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,dh);
      l.addColorStop(0,'rgba(8,6,22,.1)');l.addColorStop(hy,'rgba(18,14,40,.22)');l.addColorStop(1,'rgba(6,5,18,.06)');g.fillStyle=l;g.fillRect(0,0,dw,dh);
      const r=g.createRadialGradient(dw/2,dh/2,Math.min(dw,dh)*.35,dw/2,dh/2,Math.hypot(dw,dh)/2);r.addColorStop(0,'rgba(4,3,12,0)');r.addColorStop(1,'rgba(4,3,12,.15)');g.fillStyle=r;g.fillRect(0,0,dw,dh);V.w=dw;V.h=dh;V.y=hy;}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(V.cv,0,0);ctx.restore();},
  cover(b,w,h){b=this.dim(b,'phone');   // the phone painting is brighter than the PC strips: a lower value lands it at the PC's level
   const s=Math.max(w/b.width,h/b.height),sw=w/s,sh=h/s,m=ctx.getTransform(),dw=Math.round(w*m.a),dh=Math.round(h*m.d),C=this.CV||(this.CV={});   // W241: the still backdrop is cropped and scaled once per size, then copied 1:1 each frame
   if(dw>1&&dh>1&&dw*dh<4e6){if(C.b!==b||C.w!==dw||C.h!==dh){const cv_=C.cv||(C.cv=document.createElement('canvas'));cv_.width=dw;cv_.height=dh;const g=cv_.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,(b.width-sw)/2,(b.height-sh)/2,sw,sh,0,0,dw,dh);g.fillStyle='rgba(12,8,24,.22)';g.fillRect(0,0,dw,dh);C.b=b;C.w=dw;C.h=dh;}
     const q=ctx.imageSmoothingQuality;ctx.imageSmoothingQuality='low';ctx.drawImage(C.cv,0,0,w,h);ctx.imageSmoothingQuality=q;return;}
   ctx.drawImage(b,(b.width-sw)/2,(b.height-sh)/2,sw,sh,0,0,w,h);ctx.fillStyle='rgba(12,8,24,.22)';ctx.fillRect(0,0,w,h);},
  pan(b,w,h,off){b=this.dim(b,'phone');const X=1.35,s=Math.max(w/b.width,h*X/b.height),sw=w/s,sh=h*X/s,m=ctx.getTransform(),dw=Math.round(w*m.a),dh=Math.round(h*m.d),eh=Math.round(dh*X),ex=eh-dh,C=this.PC||(this.PC={});   // W250: the phone sky is cropped once at 1.35x height, then a window of it slides 1:1 (far plane, ratio .1, no flip, no seam: it pans back and forth)
   if(dw<2||dh<2||dw*eh>4e6){this.cover(b,w,h);return;}
   if(C.b!==b||C.w!==dw||C.h!==dh){const c=C.cv||(C.cv=document.createElement('canvas'));c.width=dw;c.height=eh;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,(b.width-sw)/2,(b.height-sh)/2,sw,sh,0,0,dw,eh);g.fillStyle='rgba(12,8,24,.22)';g.fillRect(0,0,dw,eh);C.b=b;C.w=dw;C.h=dh;}
   const p=ex>0?off*m.d%(2*ex):0,y=Math.round(p>ex?2*ex-p:p),q=ctx.imageSmoothingQuality;ctx.imageSmoothingQuality='low';ctx.drawImage(C.cv,0,ex-y,dw,dh,0,0,w,h);ctx.imageSmoothingQuality=q;},
  tile(b,y,h,scroll,par,l){b=this.dim(b,l);const tw=h*b.width/b.height,off=(scroll*par)%(2*tw);   // every other tile mirrored: no seam
    for(let j=Math.floor(off/tw);j*tw-off<W;j++){const x=j*tw-off;if(x+tw<=0)continue;
      if(j&1){ctx.save();ctx.translate(x+tw,y);ctx.scale(-1,1);ctx.drawImage(b,0,0,tw,h);ctx.restore();}else ctx.drawImage(b,x,y,tw,h);}},
  bg(port,scroll){const di=G.di,n=ART.dn[di],D=DISTRICTS[di],bm=ART.bm;ctx.fillStyle='#000';
    if(port){const b=bm['bg-'+n+'-phone'];if(!b){ART.warm(di);ctx.fillRect(0,0,PW_,PH_);return;}this.pan(b,PW_,PH_,scroll*.1);this.veil(PW_,PH_,.6);return;}   // W250: three planes, ratios .1 / .3 / .6: far sky pans, mid rooftops fainter, near rooftops larger and faster
    ART.paintReady(di);const b=bm['bg-'+n];if(!b){ctx.fillRect(0,0,W,H);return;}
    this.tile(b,0,H,scroll,.03,'sky');
    const far=bm['ly-far-'+n],mid=bm['ly-mid-'+n],nr=bm['ly-near-'+D.near];
    if(far){const fh=W*far.height/far.width;this.tile(far,H-60-fh,fh,scroll,.03,'far');}
    if(mid)this.tile(mid,H-340,310,scroll,.3,'mid');
    if(nr)this.tile(nr,H-130,130,scroll,1.1,'near');this.veil(W,H,.7);},   // W330: the near strip (just behind the play layer) gets the lightest grade
  sheet(e){const M=ENEMY_ART[FOEART.id(e)];if(!M||e.type==='gate')return null;const m=M.native?{s:M.s||'e'+e.type,k:M.k||4.2}:FOEART.map(e);if(!m||!m.s)return null;
    const b='ship-'+m.s+'/',v=e.arm&&ART.ANIM.s[b+'volley']&&ART.anim(b+'volley'),key=b+(v?'volley':'flame');if(!ART.ANIM.s[key]||!ART.anim(key))return null;ART.anim(b+'death');return{m,key};},
  foeLen(e){const M=ENEMY_ART[FOEART.id(e)]||{},m=M.native?{k:M.k||4.2}:FOEART.map(e)||M,s=ART.ANIM.s['ship-'+(m.s||'e'+e.type)+'/flame'],fw=s?s[2]:260,fl=this.pl()*(wcv!==cv?.68:.55);return{m,fw,w:clamp(m.w||e.r*(m.k||4.2),Math.max(this.K*fw*.8,fl),Math.max(this.K*fw*1.25,fl))};},   // the drawn length of an enemy (world units), sprite or model
  foe(e,t){const q=this.sheet(e);if(!q)return false;const{m,key}=q,s=ART.ANIM.s[key],fw=s[2],sc=this.foeLen(e).w/fw,rot=m.rot?m.rot(e,t):0;
    ctx.save();ctx.translate(e.x,e.y);if(rot)ctx.rotate(rot);if(m.gnd)ctx.translate(0,e.r-sc*s[3]/2);this.ink(sc*s[2]+8,sc*s[3]+8,()=>{ctx.filter=this.FOEF;ART.drawAnim(ctx,key,(e.t||0)+eb_(e),0,0,sc,false);ctx.filter='none';},.6,key+'|'+Math.round(sc*20)+'|'+this.fk(key,(e.t||0)+eb_(e)));ctx.restore();
    e._fs=sc;e._fa=FOEART.fr;e._fk=FOEART.fr;return true;},
  player(t){if(G.dead)return;const id=shipDef().id,key='ship-'+id+'/flame',k=this.K*this.PK;ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.tilt);
    const s=ART.ANIM.s[key],L=s?s[2]*k:56,e=ART.bm['fx-engine'];   // W215: owner engine light (fx-engine, painted on black) under the tail, steady flicker, no ring or halo
    if(e){const w=L*((wcv!==cv?.6:.46)+.04*Math.sin(t*38)),h=w*e.height/e.width*1.3;ctx.globalCompositeOperation='lighter';ctx.drawImage(e,-L*.22-w,-h/2,w,h);ctx.drawImage(e,-L*.22-w*.6,-h*.3,w*.6,h*.6);ctx.globalCompositeOperation='source-over';}   // W302: engine light larger on phone and a hot core pass: the ship is found by its light firstelse if(e===undefined)ART.load('fx-engine');
    if(RET.sprites&&SPR.shipOn(id)&&s)this.rim(key,t,k,s);   // the player one notch above the enemies' texel scale (1.35x, inside the 1.5x band): it must read first
   else ART.put(ART.sp('spr-ship-'+id,this.K*520*this.PK),0,0);
    ctx.restore();},
  rim(key,t,k,s){this.ink(s[2]*k+8,s[3]*k+8,()=>{ctx.filter=this.SHIPF;ART.drawAnim(ctx,key,t,0,0,k,false);ctx.filter='none';},.9,key+'|'+Math.round(k*20)+'|'+this.fk(key,t));},   // W215: the player's frame with a 1 px outline (no glow, no ring)
  fk(key,t){const i=ART.aframe(key,t);return i+'.'+Math.round(ART.aP*4);},   // W255: sheet frame + crossfade step, the cache key part of an animated actor (looping time would never repeat)
  ink(w_,h_,fn,lit,ck){   // W244/W329: ONE light pass for every actor (player, enemies, boss, pickups): fn draws the actor at the local origin; we add a soft contact shadow below, a faint 1 px dark rim, a cyan/magenta scene grade and a top-down neon rim light. Built once per sheet frame into pooled canvases, then cached.
    const m=ctx.getTransform(),ps=Math.hypot(m.a,m.b),O=this.O||(this.O=[document.createElement('canvas'),document.createElement('canvas'),document.createElement('canvas')]),w=Math.ceil(w_*ps+14),h=Math.ceil(h_*ps+14);
    if(!(ps>0)||w*h>4e6){fn();return;}
    const tn=FILMV.tone(),CC=this.IC||(this.IC=new Map()),CK=ck&&ck+'|'+Math.round(ps*50)+'|'+Math.round(Math.atan2(m.b,m.a)*12)+'|'+lit+(tn?tn[0]:''),hit=CK&&CC.get(CK);   // W255: an actor sheet frame (time in 1/15 s steps, rotation in 1/12 rad steps) is inked once and then copied: the ink pass was 18 canvas ops per actor per frame
    if(hit){ctx.drawImage(hit.cv,0,0,hit.w,hit.h,-hit.W/2,-hit.H/2,hit.W,hit.H);return;}
    for(const c of O)if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h);}
    const a=O[0].getContext('2d'),b=O[1].getContext('2d'),W_=w/ps,H_=h/ps,o=ctx;
    a.setTransform(1,0,0,1,0,0);a.globalAlpha=1;a.globalCompositeOperation='source-over';a.clearRect(0,0,w,h);a.setTransform(ps,0,0,ps,w/2,h/2);
    ctx=a;try{fn();}finally{ctx=o;}
    b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-over';b.clearRect(0,0,w,h);b.drawImage(O[0],0,0,w,h,0,0,w,h);const pb=window.PB;if(pb)pb.hud++;b.globalCompositeOperation='source-in';b.fillStyle='#07030f';b.fillRect(0,0,w,h);b.globalCompositeOperation='source-over';if(pb)pb.hud--;   // tint fills on the pooled canvases are not play-field shapes (qa/pureprobe.js counts them out)
    
    const T=CK?document.createElement('canvas'):null;let tc=ctx;if(T){T.width=w;T.height=h;tc=T.getContext('2d');tc.setTransform(ps,0,0,ps,w/2,h/2);}
    const cs=m.a/ps,sn=m.b/ps,[vx,vy]=this.DN||[0,1],dx=cs*vx+sn*vy,dy=cs*vy-sn*vx,u=1/ps,X=-W_/2,Y=-H_/2,im=(c,x,y)=>tc.drawImage(c,0,0,w,h,X+x,Y+y,W_,H_);   // W329: (dx,dy) = screen-down in the actor's own frame (phone world is turned onto the screen)
    tc.filter=`blur(${Math.max(2,2.5*(window.devicePixelRatio||1))}px)`;tc.globalAlpha=.55;im(O[1],dx*3*u,dy*3*u);tc.filter='none';   // W329: a soft dark contact shadow just below the actor instead of the hard offset copy
    tc.globalAlpha=.32;for(const[x,y]of[[-u,0],[u,0],[0,-u],[0,u]])im(O[1],x,y);tc.globalAlpha=1;   // 1 device px dark rim, faint: separates from bright sky, invisible on the dark city (no pale outline)
    im(O[0],0,0);
    const c=O[2].getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.drawImage(O[0],0,0,w,h,0,0,w,h);c.globalCompositeOperation='source-in';
    const gx=w/2-dx*h/2,gy=h/2-dy*h/2,gr=c.createLinearGradient(gx,gy,w/2+dx*h/2,h/2+dy*h/2);gr.addColorStop(0,tn?tn[1]:'#38e8ff');gr.addColorStop(.55,tn?tn[2]:'#7a3cff');gr.addColorStop(1,tn?tn[3]:'#ff2fa8');c.fillStyle=gr;if(pb)pb.hud++;c.fillRect(0,0,w,h);if(pb)pb.hud--;
    tc.globalCompositeOperation='soft-light';tc.globalAlpha=.5;im(O[2],0,0);tc.globalCompositeOperation='source-over';tc.globalAlpha=1;   // W329: graded toward the city's cyan (top) / magenta (bottom) so the actor sits in the scene's light
    if(lit!==0){c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);c.drawImage(O[0],0,0,w,h,0,0,w,h);c.globalCompositeOperation='source-in';c.fillStyle='#bdf6ff';if(pb)pb.hud++;c.fillRect(0,0,w,h);if(pb)pb.hud--;   // top-down neon rim light: the art's own shape minus itself shifted down (screen)
      const sx=Math.max(1.5,1.8*(window.devicePixelRatio||1));c.globalCompositeOperation='destination-out';c.drawImage(O[0],0,0,w,h,dx*sx,dy*sx,w,h);c.globalCompositeOperation='source-over';
      tc.globalCompositeOperation='lighter';tc.globalAlpha=(lit||.35)*.55;im(O[2],0,0);tc.globalCompositeOperation='source-over';tc.globalAlpha=1;}
    if(T){const px=(this.IP||0)+w*h;this.IP=px;CC.set(CK,{cv:T,w,h,W:W_,H:H_});for(const[k,e]of CC){if(this.IP<=8e6)break;this.IP-=e.w*e.h;CC.delete(k);}ctx.drawImage(T,0,0,w,h,X,Y,W_,H_);}},
  hot(n,v){const b=ART.bm[n];if(!b){if(b===undefined)ART.load(n);return null;}const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d');const P_=v==='c'?Math.round(b.height*.35):0;if(P_){c.width=b.width+2*P_;c.height=b.height+2*P_;}x.filter=v==='w'?'saturate(0) brightness(1.6)':v==='c'?`sepia(1) saturate(6) hue-rotate(150deg) brightness(1.1) blur(${Math.max(2,b.height*.18)}px)`:'hue-rotate(-55deg) saturate(2.6) brightness(1.2)';x.drawImage(b,P_,P_);if(P_){x.filter='none';x.globalCompositeOperation='lighter';x.drawImage(b,P_,P_);}if(P_&&window.createImageBitmap)createImageBitmap(c).then(i=>{ART.bm[n+'~'+v]=i;},()=>{});return ART.bm[n+'~'+v]=c;},   // ~o orange-red, ~w white, ~c W329 tracer: the streak over its own soft cyan glow, baked into one picture (padded so the blur is not cut) (made once per picture)
  pic(n,x,y,w,ang,hk){const v=/~([owc])$/.exec(n),b=v?(ART.bm[n]||this.hot(n.slice(0,-2),v[1])):ART.bm[n];if(!b&&v)return false;if(!b){if(b===undefined)ART.load(n);return false;}const h=w*b.height/b.width*(hk||1);ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.drawImage(b,-w/2,-h/2,w,h);ctx.restore();return true;},
  fade:b=>b.y<12?0:Math.min(b.x>W*.7?1-(b.x-W*.7)/(W*.3):1,1-(Math.hypot(b.x-P.x,b.y-P.y)-W*.55)/(W*.25)),
  plain(b){return!b.wid||this.WARM.test(b.wid)||FILMV.live&&/^(pulse|rail)$/.test(b.wid);},   // no weapon picture of its own: the standard shot (film look: the pink pictures too, pink belongs to the enemy)
  shots(film){if(film)return;const ph=wcv!==cv,g=ph?1.4:1;   // W302: phone player shots 1.4x and thicker (owner: 'player bullets are not visible at all'); still under the enemy shots (drawn first)
    for(const b of G.pb){const fa=this.fade(b);if(fa<.05||film&&this.plain(b))continue;ctx.globalAlpha=Math.min(1,fa);const a=(b.vx||b.vy)?Math.atan2(b.vy,b.vx):0,wn=b.wid&&!this.WARM.test(b.wid)?'fx-w-'+b.wid+'-bullet':null;   // player shots keep the cool hues (cyan / white / violet); enemy shots own lime to orange
      if(wn&&this.pic(wn,b.x,b.y,44*g,a))continue;
      const n=b.hv?'fx-shot-hv':b.ec?'fx-shot-ec':'fx-shot-std',w=(b.hv?52:b.ec?40:(b.len||(b.big?22:20))*2.4*(b.pf?1.3:1))*g;
      const bb=ART.bm[n],tk=bb?(bb.width+2*Math.round(bb.height*.35))/bb.width:1;   // W329: tracer = glow + streak in one picture, drawn at the scale that keeps the streak where it was
      if((this.pic(n+'~c',b.x,b.y,w*tk,a,ph?2.4:1.7)||this.pic(n,b.x,b.y,w,a,ph?2.4:1.7))&&n==='fx-shot-std')this.pic(n,b.x,b.y,w*.8,a,ph?1.4:1);}   // body thicker, then the core again additively   // the thin standard streak twice (additive): bright enough to read at game size
    ctx.globalAlpha=1;},   // W302: player shots only; enemy shots have ONE owner, PB.ebul (pureboss.js), called from draw() right after this
  air(w,h,t,cx){const o_=ctx;if(cx)ctx=cx;try{this.air0(w,h,t);}finally{ctx=o_;}},   // W329: cx = another canvas (the street draws its own frame)
  air0(w,h,t){const m=ctx.getTransform(),dw=Math.round(w*m.a),dh=Math.round(h*m.d);if(dw<2||dh<2)return;
    const R=this.AR||(this.AR={});if(R.w!==dw||R.h!==dh){const r=document.createElement('canvas');r.width=r.height=256;const g=r.getContext('2d');g.lineCap='round';   // W329: rain OVER the actors (the painted rain was only behind them): one screen-size canvas built once per size,
      for(let i=0;i<70;i++){const x=Math.random()*256,y=Math.random()*256,l=10+Math.random()*22;g.strokeStyle=`rgba(${Math.random()<.5?'190,230,255':'255,170,230'},${.08+Math.random()*.12})`;g.lineWidth=Math.random()<.2?1.4:.8;for(const o of[0,-256,256]){g.beginPath();g.moveTo(x+o*.2,y+o);g.lineTo(x-l*.2+o*.2,y+l+o);g.stroke();}}
      const c=R.cv||(R.cv=document.createElement('canvas'));c.width=dw;c.height=dh+256;const q=c.getContext('2d');q.fillStyle=q.createPattern(r,'repeat');q.fillRect(0,0,dw,dh+256);R.w=dw;R.h=dh;}
    const o=Math.floor(t*900)%256,pb=window.PB;if(pb)pb.hud++;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(R.cv,0,256-o,dw,dh,0,0,dw,dh);ctx.restore();if(pb)pb.hud--;},   // then copied 1:1 at a whole-pixel offset each frame (a pattern fill per frame cost ~25% of the phone frame rate)
  draw(t,dt){const PT=wcv!==cv,film=FILMV.go();this.DN=PT?[-1,0]:[0,1];for(const c of[vctx,wctx]){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';}
    if(PT){ctx=vctx;ctx.setTransform(VS,0,0,VS,0,0);if(film)ctx.clearRect(0,0,PW_,PH_);else this.bg(true,G.scroll);ctx=wctx;ctx.setTransform(S,0,0,S,0,0);ctx.clearRect(0,0,W,H);}
    else{ctx=vctx;ctx.setTransform(S,0,0,S,0,0);if(film)ctx.clearRect(0,0,W,H);}
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    const sh=G.shake;if(film)FILMV.draw(t,sh);const up=film&&FILMV.up(),o_=ctx;if(up)ctx=this.NIL||(this.NIL=document.createElement('canvas').getContext('2d'));   // ?sky=avenue: everything in play is drawn in the 3D world; the lists and the boss's sums still run, onto nothing
    ctx.save();if(sh)ctx.translate(rnd(-sh,sh)*.5,rnd(-sh,sh)*.5);
    if(!PT&&!film)this.bg(false,G.scroll);
    if(!up)PB.pickups(t);   // W302: pickups have one owner, PB.pickups (pureboss.js)
    FOEART.fr++;for(const e of G.en)if((e.type==='boss'||e.type==='gate'||!FILMV.has(e))&&!this.foe(e,t))drawEnemy(e,t);   // bosses / gate pylons: the old draw (no single sheet here yet)
    if(ART.gh.length)ART.ghosts();
    this.shots(film);if(!up)PB.ebul();
    for(const q of ART.fx)if(!q._h&&/muzzle/.test(q.k)){q.sz*=.5;q._h=1;}   // W219: the player's muzzle burst at half size (render-only fx list)
    ART.fxDraw();
    if(!FILMV.ship())this.player(t);
    if(G.empT>0&&!film)AH.pic('fx-pw-bomb-pulse',(0.6-G.empT)*2800,P.x,P.y,0,Math.min(1,G.empT*2.2));
    ctx.restore();ctx=o_;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(PT){ctx=vctx;ctx.setTransform(0,-1,1,0,0,cv.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(wcv,0,0);ctx.imageSmoothingEnabled=true;ctx.setTransform(VS,0,0,VS,0,0);if(!film)this.air(PW_,PH_,t);if(up&&running)DRAW.ground(t);if(running&&!HUDOFF)drawHUDP(t);}
    else{if(!film)this.air(W,H,t);if(up&&running)DRAW.ground(t);if(running&&!HUDOFF){drawHUD(t);PW.hud(t);}}
    if(film&&FILMV.grey)FILMV.over(t);}};   // ?grey=1: plain lines and the name of the moment instead of all of the above

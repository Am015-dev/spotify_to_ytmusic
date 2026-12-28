/* the hint bubble: wraps to two lines and stays inside the screen (a long power-level text used to run off both edges at 390 px). cx,y = centre / last baseline, fs = font px, W = width of the drawing area, up/bh = bubble top above y and height for one line */
function hintDraw(cx,y,fs,k,W,up,bh){const txt=G.hint.txt,pad=26*k,edge=8*k;ctx.textAlign='center';ctx.font=`700 ${fs}px "Chakra Petch",sans-serif`;
  const maxW=Math.max(80,W-2*edge-2*pad);let lines=[txt];
  if(ctx.measureText(txt).width>maxW){const ws=txt.split(' ');let best=null;const co=txt.indexOf(': ');if(co>0&&Math.max(ctx.measureText(txt.slice(0,co+1)).width,ctx.measureText(txt.slice(co+2)).width)<=maxW)best={a:txt.slice(0,co+1),b:txt.slice(co+2)};   // break after the colon when both halves fit
    if(!best)for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(ctx.measureText(a).width,ctx.measureText(b).width);if(!best||m<best.m)best={a,b,m};}
    lines=best?[best.a,best.b]:[txt];}
  let tw=0;for(const l of lines)tw=Math.max(tw,ctx.measureText(l).width);
  if(tw>maxW){const f=maxW/tw;ctx.font=`700 ${fs*f}px "Chakra Petch",sans-serif`;tw=maxW;}   // one unbreakable word: shrink it instead of clipping
  const lh=fs*1.2,ex=(lines.length-1)*lh,x=clamp(cx,edge+pad+tw/2,W-edge-pad-tw/2);
  UIK.bubble(ctx,x-tw/2-pad,y-up-ex,tw+2*pad,bh+ex);ctx.fillStyle='#fff';lines.forEach((l,i)=>ctx.fillText(l,x,y-ex+i*lh));}

// the tier meter: big x1..x4, four segments (the current one fills), a thin line that runs down before the tier slips. k = size, (cx, by) = bottom-centre
function tierMeter(cx,by,k){const T=tierOf(C.n),col=TIERC[T-1],w=262*k,h=40*k,x0=cx-w/2,y0=by-h,pop=G.tpop>0&&!(RET.comfort&&SET.rm)?1+G.tpop*.4*(G.tdir>0?1:-.5):1;
  ctx.save();ctx.fillStyle='#05030ccc';ctx.fillRect(x0,y0,w,h);ctx.strokeStyle=col;ctx.globalAlpha=.5+.45*(T>1?PUL:0);ctx.lineWidth=1.5;ctx.strokeRect(x0+.5,y0+.5,w-1,h-1);ctx.globalAlpha=1;
  ctx.save();ctx.translate(x0+34*k,y0+h/2+10*k);ctx.scale(pop,pop);ctx.font=`700 ${Math.round(30*k)}px "Chakra Petch",sans-serif`;ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText('×'+T,0,0);ctx.restore();
  const sx=x0+68*k,sw=(w-80*k)/TIERS;
  for(let i=0;i<TIERS;i++){const f=i<T-1?1:i===T-1?(T===TIERS?1:(C.n-(T-1)*TS)/TS):0;ctx.fillStyle='#ffffff1c';ctx.fillRect(sx+i*sw,y0+10*k,sw-4*k,12*k);ctx.fillStyle=TIERC[i];ctx.fillRect(sx+i*sw,y0+10*k,(sw-4*k)*f,12*k);
    if(i===T-1&&T===TIERS){ctx.globalAlpha=.3+.4*PUL;ctx.fillStyle='#fff';ctx.fillRect(sx+i*sw,y0+10*k,sw-4*k,12*k);ctx.globalAlpha=1;}}
  if(C.n>0){const left=clamp(1-(G.bc-C.lb+PHF)/(8+SH.ck),0,1);ctx.fillStyle='#ffffff22';ctx.fillRect(sx,y0+27*k,sw*TIERS-4*k,3*k);ctx.fillStyle=col;ctx.fillRect(sx,y0+27*k,(sw*TIERS-4*k)*left,3*k);}
  ctx.restore();}

/* MINIMAL HUD (the default; settings > Visuals > HUD): no best score, no upgrade icon rows, no stat chips round the ship; only a small shield count and a revive count where the hull is.
   The numbers are still logged for the tests. */
const HUDMIN=()=>SET.hud!=='full';
const FPSOK0=()=>/[?&]test=1/.test(location.search)||!touchUI;const FPSOK=()=>!!SET.fpsc&&FPSOK0();   // the FPS counter: PC any time; on a phone only in test mode (?test=1)
function setRing(b,f,c,n){const key=f.toFixed(2)+'|'+n;if(!b||b._k===key)return;b._k=key;b.classList.toggle('rgR',f>=.999&&!!n);b.classList.toggle('rgE',!n);b.classList.toggle('rgC',f<.999&&!!n);b.style.setProperty('--f',f);b.style.setProperty('--rc',c);b.dataset.n=n;}   // charge ring + count on a touch button
function hudMin(c,k,x,y,t){try{Object.assign(HUDLOG,{x:HUDX.vals()});}catch(e){}
  const parts=[];if(SH.sh>0)parts.push(['#19e3ff','◆'+SH.sh]);if(TP.revLeft>0)parts.push(['#ff2d95','+'+TP.revLeft]);if(!parts.length)return;
  c.save();c.font=`700 ${13*k}px "Share Tech Mono",monospace`;c.textAlign='left';let xx=x;for(const [col,txt] of parts){c.fillStyle=col;c.fillText(txt,xx,y);xx+=c.measureText(txt).width+10*k;}c.restore();}
function drawHUD(t){const D=DISTRICTS[G.di];ctx.save();
  const ku=HKL,cn=(ax,ay,f)=>{if(ku===1){f();return;}ctx.save();ctx.translate(ax,ay);ctx.scale(ku,ku);ctx.translate(-ax,-ay);f();ctx.restore();};   // small screens: every HUD block is scaled up round its own corner so the type is 11 px or more on the glass
  const sc=String(G.score).padStart(8,'0'),mu='×'+G.mult.toFixed(1),bs=String(Math.max(best.score,G.score)).padStart(8,'0');
  const hb=Math.floor(G.bp),bi=((hb%4)+4)%4,T=tierOf(C.n);
  Object.assign(HUDLOG,{score:sc,mult:mu,best:bs,hp:P.hp,hpMax:P.max,neon:SH.neon,heat:Math.round(P.heat),emp:P.emp,wl:P.wl,combo:C.n,tier:T,district:D.name+(G.loop?' +'+G.loop:''),story:ST.on?ST.n:0,goal:ST.on?ST.label():'',boss:!!G.boss,bossHp:G.boss?Math.round(G.boss.hp):0,beat:bi,frame:HUDLOG.frame+1});
  const mn=HUDMIN();
  cn(0,0,()=>{UIK.plate(ctx,'ui-hud-mult',8,6,208,mn?48:66,20,12,33,125);     // the painted frame is 12 units thick: the text sits inside it, never on it
    ctx.font='700 22px "Chakra Petch",sans-serif';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.fillText(sc,20,37);
    ctx.font='16px "Share Tech Mono",monospace';ctx.fillStyle=D.b;ctx.fillText(mu,140,36);
    if(!mn){ctx.fillStyle='#8c86b8';ctx.font='12px "Share Tech Mono",monospace';ctx.fillText((G.daily?'DAILY ':'BEST ')+(G.daily?String(Math.max(dailyBest.score,G.score)).padStart(8,'0'):bs),20,54);}});
  cn(W,0,()=>{ctx.textAlign='right';ctx.font='700 15px "Chakra Petch",sans-serif';ctx.fillStyle=D.a;ctx.fillText(ST.on?ST.n+' · '+ST.def.name:D.name+(G.loop?' +'+G.loop:'')+(HARD?' · HARD':''),W-18,28);
    const pw=180,px=W-18-pw;ctx.fillStyle='#ffffff18';ctx.fillRect(px,36,pw,4);ctx.fillStyle=G.boss?'#ff3040':D.b;ctx.fillRect(px,36,pw*(ST.on?ST.frac():G.boss||G.bossDone?1:DIR.frac()),4);
    if(!mn||ST.on){ctx.font='11px "Share Tech Mono",monospace';ctx.fillStyle='#c9c4ec';ctx.fillText(ST.on?ST.label():G.boss?'BOSS':G.bossDone?'CLEAR':'→ '+D.bossName,W-18,54);}});
  // bottom-left: hull, heat, dash, EMP on row 1, the weapons on row 2, all inside the painted frame (inner area: 12 units in from every edge)
  cn(0,H,()=>{const y0=H-78;UIK.plate(ctx,'ui-hud-bars',8,y0,322,mn?50:74,24,12,157,197);const by=y0+36;ctx.textAlign='left';ctx.font='11px "Share Tech Mono",monospace';ctx.fillStyle='#dcd8f6';ctx.fillText('HULL',20,y0+26);
    const hw=Math.min(16,88/P.max);for(let i=0;i<P.max;i++){ctx.fillStyle=i<P.hp?(P.hp<=1?'#ff3040':'#3dffb0'):'#ffffff1a';ctx.fillRect(20+i*hw,by-8,hw-4,8);}
    ctx.fillStyle='#dcd8f6';ctx.fillText('HEAT',114,y0+26);ctx.fillStyle='#ffffff1a';ctx.fillRect(114,by-8,90,8);
    ctx.fillStyle=P.over?(SET.reduce||BK(t,10)?'#ff3040':'#ff304066'):P.heat>70?'#ffa02d':D.b;ctx.fillRect(114,by-8,90*P.heat/100,8);
    ctx.fillStyle='#dcd8f6';ctx.fillText('DASH',216,y0+26);ctx.fillStyle=P.dashCd<=0?D.a:'#ffffff1a';ctx.fillRect(216,by-8,36*(1-P.dashCd),8);
    ctx.fillStyle='#dcd8f6';ctx.fillText('EMP',264,y0+26);for(let i=0;i<3;i++){ctx.fillStyle=i<P.emp?'#ffb020':'#ffffff1a';ctx.beginPath();ctx.arc(270+i*14,by-4,4.5,0,7);ctx.fill();}
    ctx.fillStyle='#dcd8f6';WP.hud(ctx,20,y0+62,1);
    if(mn)hudMin(ctx,1,18,y0-8,t);});
  if(ku>1.25)tierMeter(W-131*ku-14,H-8,ku);else tierMeter(W/2,H-8,ku);       // big HUD on a small screen: the meter moves to the right corner, clear of the bars frame
  if(G.note.t>0&&G.note.txt&&!(touchUI&&/^\u266a/.test(G.note.txt)))cn(W,H,()=>{ctx.globalAlpha=clamp(G.note.t,0,1);ctx.textAlign='right';ctx.font='12px "Share Tech Mono",monospace';ctx.fillStyle='#c9c4ec';ctx.fillText(G.note.txt,W-18,H-12-(ku>1.25?50:0));ctx.globalAlpha=1;});
  if(window.HINT&&HINT.on()){if(!(G.banner.t>0))HINT.draw(ctx,{W,H,mode:'land',cpu:Math.max(.2,frame.clientWidth/W),top:(G.boss&&G.boss.x<W?84:76)*ku,x0:Math.min(W*.4,244*ku),x1:W-8,ship:{x:P.x,y:P.y},acc:D.a});}   // F6: the one hint style (top third, under the HUD); not while the stage banner is up (they overlapped at 844x390)
  else if(G.hint.t>0&&G.hint.txt&&G.banner.t<=0)cn(W/2,H-62,()=>{ctx.globalAlpha=clamp(G.hint.t,0,1);hintDraw(W/2,H-62,15,1,W,26,40);ctx.globalAlpha=1;});
  if(!mn){SH.hud(ctx,t,{nx:24,ny:90,dx:216,dy:H-52,sx:18,sy:H-60,ring:true});HUDX.ship(ctx,P.x,P.y,1,t);}else HUDX.ship(ctx,P.x,P.y,1,t);
  // boss bar
  if(G.boss&&G.boss.x<W){const b=G.boss;ctx.fillStyle='#00000088';ctx.fillRect(W/2-200*ku,30*ku,400*ku,8*ku);ctx.fillStyle='#ff3040';ctx.fillRect(W/2-200*ku,30*ku,400*ku*clamp(b.hp/b.max,0,1),8*ku);if(b.b2s&&window.B2X)B2X.sheen(W/2-200*ku,30*ku,400*ku*clamp(b.hp/b.max,0,1),8*ku);
    ctx.textAlign='center';ctx.font=`700 ${12*ku}px "Chakra Petch",sans-serif`;ctx.fillStyle='#fff';ctx.fillText(b.nm+(b.ph>1?'  ·  PHASE '+b.ph:''),W/2,24*ku);}
  // banner
  if(G.banner.t>0&&window.CALM&&CALM.small(G.banner))CALM.draw(G.banner,W,H,1);else if(G.banner.t>0){const k=G.banner.t,m=G.banner.m,a=Math.min(1,k*2,(m-k)*4);ctx.globalAlpha=Math.max(0,a);ctx.textAlign='center';
    if(G.banner.pic!=null)ART.portrait(G.banner.pic,W/2,H/2-58-106,100,Math.max(0,a));
    if(G.banner.ev)ART.pic(G.banner.ev,Math.min(256,W*.5),W/2,H/2-58-48,0,Math.max(0,a));ctx.globalAlpha=Math.max(0,a);   // mini-event banner art (nv-ev-*)
    ctx.fillStyle='#05030cbb';ctx.fillRect(0,H/2-58,W,96);const col=G.banner.warn?'#ff3040':D.a;
    ctx.fillStyle=col;ctx.fillRect(0,H/2-58,W,2);ctx.fillRect(0,H/2+36,W,2);
    ctx.font='700 54px "Chakra Petch",sans-serif';ctx.fillStyle=G.banner.warn&&!SET.reduce&&BK(t,6)?'#ffffff':col;ctx.fillText(G.banner.a,W/2+(1-a)*40,H/2-8);
    ctx.font=`${15*Math.min(ku,1.3)}px "Share Tech Mono",monospace`;ctx.fillStyle='#e9e6ff';ctx.fillText(G.banner.b,W/2,H/2+32);ctx.globalAlpha=1;}
  ctx.restore();}

// portrait HUD: drawn upright on the visible canvas in 540 x 960 units; k scales type for small phones
function drawHUDP(t){const D=DISTRICTS[G.di],k=HK,w=PW_,h=PH_,T=tierOf(C.n);ctx.save();
  const sc=String(G.score).padStart(8,'0'),mu='×'+G.mult.toFixed(1),bs=String(Math.max(best.score,G.score)).padStart(8,'0');
  Object.assign(HUDLOG,{score:sc,mult:mu,best:bs,hp:P.hp,hpMax:P.max,neon:SH.neon,heat:Math.round(P.heat),emp:P.emp,wl:P.wl,combo:C.n,tier:T,district:D.name+(G.loop?' +'+G.loop:''),story:ST.on?ST.n:0,goal:ST.on?ST.label():'',boss:!!G.boss,bossHp:G.boss?Math.round(G.boss.hp):0,beat:((Math.floor(G.bp)%4)+4)%4,frame:HUDLOG.frame+1});
  // PHONE HUD (owner, 13 Oct 2026: "impossible to see"): ONE slim strip on the top edge, nothing else in the middle of the screen.
  // left: score, multiplier, combo tier + a thin combo bar | right: hull pips + heat | hairline on the very top = district progress.
  // The district / boss name is only the 2 s banner when it changes. Shield / revive / power-ups are small chips under the strip. Dash + EMP charge live on their touch buttons.
  const sH=40*k,pad=10*k;ctx.fillStyle='#05030cc8';ctx.fillRect(0,0,w,sH);ctx.fillStyle=D.a+'66';ctx.fillRect(0,sH,w,1.5);
  ctx.fillStyle=G.boss?'#ff3040':D.b;ctx.fillRect(0,0,w*(ST.on?ST.frac():G.boss||G.bossDone?1:DIR.frac()),2.5*k);
  ctx.textAlign='left';ctx.font=`700 ${19*k}px "Chakra Petch",sans-serif`;ctx.fillStyle='#fff';ctx.fillText(sc,pad,19*k);
  const sw=ctx.measureText(sc).width;ctx.font=`${12*k}px "Share Tech Mono",monospace`;ctx.fillStyle=D.b;ctx.fillText(mu,pad+sw+8*k,18*k);
  {const col=TIERC[T-1],bx=pad+30*k,bw=Math.min(180*k,w*.36),sg=(bw-3*3*k)/TIERS,by=25*k,bh=6*k;
    ctx.font=`700 ${13*k}px "Chakra Petch",sans-serif`;ctx.fillStyle=col;ctx.fillText('×'+T,pad,32*k+(window.COM?COM.hy():0));
    for(let i=0;i<TIERS;i++){const f=i<T-1?1:i===T-1?(T===TIERS?1:(C.n-(T-1)*TS)/TS):0,x=bx+i*(sg+3*k);ctx.fillStyle='#ffffff1c';ctx.fillRect(x,by,sg,bh);ctx.fillStyle=TIERC[i];ctx.fillRect(x,by,sg*f,bh);
      if(i===T-1&&T===TIERS){ctx.globalAlpha=.3+.4*PUL;ctx.fillStyle='#fff';ctx.fillRect(x,by,sg,bh);ctx.globalAlpha=1;}}
    if(C.n>0){const left=clamp(1-(G.bc-C.lb+PHF)/(8+SH.ck),0,1);ctx.fillStyle='#ffffff22';ctx.fillRect(bx,by+bh+2*k,bw,2*k);ctx.fillStyle=col;ctx.fillRect(bx,by+bh+2*k,bw*left,2*k);}}
  {const hw=Math.min(11*k,70*k/P.max),hwid=P.max*(hw+3*k)-3*k,rx=w-pad;ctx.save();ctx.translate(rx-hwid-18*k,3*k);ctx.scale(.62*k,.62*k);ctx.fillStyle=P.hp<=1?'#ff3040':'#3dffb0';ctx.fill(HUDX.iHeart,'evenodd');ctx.restore();
    for(let i=0;i<P.max;i++){ctx.fillStyle=i<P.hp?(P.hp<=1?'#ff3040':'#3dffb0'):'#ffffff1a';ctx.fillRect(rx-hwid+i*(hw+3*k),6*k,hw,8*k);}
    const lb=P.over?'OVERHEAT':'HEAT',bwd=64*k;ctx.textAlign='right';ctx.font=`${11*k}px "Share Tech Mono",monospace`;ctx.fillStyle=P.over?'#ff3040':'#dcd8f6';ctx.fillText(lb,rx-bwd-5*k,32*k);
    ctx.fillStyle='#ffffff1a';ctx.fillRect(rx-bwd,25*k,bwd,7*k);ctx.fillStyle=P.over?(SET.reduce||BK(t,10)?'#ff3040':'#ff304066'):P.heat>70?'#ffa02d':D.b;ctx.fillRect(rx-bwd,25*k,bwd*P.heat/100,7*k);}
  Object.assign(HUDLOG,{x:HUDX.vals()});
  let ny=sH+6*k;
  const short=h*Math.max(.2,frame.clientWidth/w)<800;   // short phone (390x763 and below): the secondary HUD collapses to hull / score / meters + one thin boss bar, and the hint moves to the bottom band
  if(G.boss&&G.boss.x<W){const b=G.boss,bw=Math.min(330,w-120),by=short?ny+2*k:ny+12*k,bh=(short?5:6)*k;ctx.fillStyle='#00000088';ctx.fillRect((w-bw)/2,by,bw,bh);ctx.fillStyle='#ff3040';ctx.fillRect((w-bw)/2,by,bw*clamp(b.hp/b.max,0,1),bh);if(b.b2s&&window.B2X)B2X.sheen((w-bw)/2,by,bw*clamp(b.hp/b.max,0,1),bh);
    if(short)ny+=21*k;else{ctx.textAlign='center';ctx.font=`700 ${11*k}px "Chakra Petch",sans-serif`;ctx.fillStyle='#fff';ctx.fillText(b.nm+(b.ph>1?'  ·  PHASE '+b.ph:''),w/2,ny+9*k);ny+=31*k;}}
  {let cx=pad;const cy=ny+12*k;ctx.save();
    if(SH.sh>0)cx+=HUDX.chip(ctx,cx,cy,k,HUDX.iShield,'#19e3ff','×'+SH.sh);
    if(TP.revLeft>0)cx+=HUDX.chip(ctx,cx,cy,k,HUDX.iRev,'#ff2d95','×'+TP.revLeft);
    ctx.restore();PW.chips(t,cx,cy,k);}
  if(window.LEAK)LEAK.draw(ctx,w-pad-(G.boss&&G.boss.x<W&&window.__bv&&__bv.BV.on?124*k:0),ny+12*k,k,true);   // leak.js: the BREACH meter under the hull pips (left of the boss bar's phase pips + counter while a boss is up)
  HUDX.ship(ctx,P.y,PH_-P.x,k,t,true);
  if(window.ABIL&&ABIL.on)ABIL.rings();else{const v=HUDX.vals();setRing($('bDash'),Math.min(1,(v.dash+(v.dash<v.dashMax&&P.dashCd>0?1-clamp(P.dashCd,0,1):0))/v.dashMax),'#19e3ff',v.dashMax>1?v.dash:'');setRing($('bEmp'),P.emp/3,'#ffb020',P.emp>0?P.emp:'');}
  if(G.note.t>0&&G.note.txt&&!(innerHeight<600&&/^\u266a/.test(G.note.txt))){ctx.globalAlpha=clamp(G.note.t,0,1);ctx.textAlign='right';ctx.font=`${12*k}px "Share Tech Mono",monospace`;ctx.fillStyle='#c9c4ec';ctx.fillText(G.note.txt,w-14,h-70*k);ctx.globalAlpha=1;}
  if(window.HINT&&HINT.on()){if(!(G.boss&&G.boss.x<W))HINT.draw(ctx,{W:w,H:h,mode:'port',cpu:Math.max(.2,frame.clientWidth/w),top:short?h*.8+4:(G.boss&&G.boss.x<W?112:92)*k,x0:6,x1:w-6,ship:{x:P.y,y:PH_-P.x},acc:D.a});}   // F6: the one hint style; W291: not over the boss (it fills the top third)
  else if(G.hint.t>0&&G.hint.txt&&G.banner.t<=0){ctx.globalAlpha=clamp(G.hint.t,0,1);hintDraw(w/2,h-170*k,17*k,k,w,28*k,44*k);ctx.globalAlpha=1;}
  if(G.banner.t>0&&window.CALM&&CALM.small(G.banner))CALM.draw(G.banner,PW_,PH_,HK);else if(G.banner.t>0){const kk=G.banner.t,m=G.banner.m,a=Math.min(1,kk*2,(m-kk)*4);ctx.globalAlpha=Math.max(0,a);ctx.textAlign='center';
    if(G.banner.pic!=null)ART.portrait(G.banner.pic,w/2,h/2-58*k-100*k,92*k,Math.max(0,a));
    if(G.banner.ev)ART.pic(G.banner.ev,Math.min(256*k,w*.7),w/2,h/2-58*k-40*k,0,Math.max(0,a));ctx.globalAlpha=Math.max(0,a);
    ctx.fillStyle='#05030cbb';ctx.fillRect(0,h/2-58*k,w,96*k);const col=G.banner.warn?'#ff3040':D.a;
    ctx.fillStyle=col;ctx.fillRect(0,h/2-58*k,w,2);ctx.fillRect(0,h/2+36*k,w,2);
    ctx.font=`700 ${Math.min(54*k,w/Math.max(7,G.banner.a.length*.62))}px "Chakra Petch",sans-serif`;ctx.fillStyle=G.banner.warn&&!SET.reduce&&BK(t,6)?'#ffffff':col;ctx.fillText(G.banner.a,w/2+(1-a)*40,h/2-4*k);
    ctx.font=`${Math.min(15*k,w/Math.max(20,G.banner.b.length*.62))}px "Share Tech Mono",monospace`;ctx.fillStyle='#e9e6ff';ctx.fillText(G.banner.b,w/2,h/2+26*k);ctx.globalAlpha=1;}
  ctx.restore();}

let PUL=0,PHF=0,FD=0,HUDOFF=false;
function tierGlow(c){const T=tierOf(C.n);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(.012*(T-1)+.02*(T-1)*PUL*FX())*(window.COM?COM.pg_():1);c.fillStyle=TIERC[T-1];c.fillRect(0,0,W,H);c.restore();}   // each tier lifts the whole picture a little
function shotDraw(b,D){const ang=(b.vx||b.vy)?Math.atan2(b.vy,b.vx):0;let o,al=.55,sy;      // the ship's own shots stay thinner and dimmer than the lime enemy bullets
  if(b.hv){o=ART.sp('fx-shot-hv',46);al=.8;}
  else if(b.ec){o=ART.sp('fx-shot-ec',30);al=.65;}
  else if(b.pf&&!b.big){o=RET.read?ART.hue('fx-shot-perfect',32,135):ART.sp('fx-shot-perfect',32);al=.8;}
  else{const L=b.len||(b.big?22:b.pn!=null?28:20);o=ART.tint('fx-shot-std',L*(b.big?1.2:1),RET.read?READ.pc(b,D):b.col||(b.big?'#ffffff':D.b));al=b.big?.8:RET.read?.7:.55;if(o)sy=Math.max(.8,Math.min(3,(b.th||(b.big?4:3))*.7/o.h));}
  if(!o)return;const d=o.w/2-10;ART.put(o,b.x+Math.cos(ang)*d,b.y+Math.sin(ang)*d,ang,al,1,sy);
  if(b.big||b.hv)G_(b.x,b.y,b.hv?20:9,RET.read?READ.pc(b,D):b.pf?'#ffe14d':D.b,.22);}
function render(t,dt){FD=dt;ART.frame();G.tpop=Math.max(0,(G.tpop||0)-dt*1.6);const T_=tierOf(C.n);
  if(RET.purelook){PURL.draw(t,dt);return;}   // pure.js (?pure=1): the owner's pictures only
  const PT=wcv!==cv;                                     // portrait: the world is drawn on its own canvas (landscape coordinates) and turned upright afterwards
  if(PT){ctx=vctx;ctx.setTransform(VS,0,0,VS,0,0);drawBGP(bgFor(G.di),t,dt,G.scroll);if(RET.read)READ.dim(PW_,PH_);ctx=wctx;ctx.setTransform(S,0,0,S,0,0);ctx.clearRect(0,0,W,H);}
  else{ctx=vctx;ctx.setTransform(S,0,0,S,0,0);}
  const sh=G.shake;ctx.save();if(sh)ctx.translate(rnd(-sh,sh)*.5,rnd(-sh,sh)*.5);
  if(!PT){drawBG(bgFor(G.di),t,dt,G.scroll);if(RET.read)READ.dim(W,H);
  }   // (no rain, no traffic specks: the background stays calm)
  drawPickups(t);
  FOEART.fr++;FOEART.built=0;for(const e of G.en)drawEnemy(e,t);FOEART.idle();if(FOEART.cnt)FOEART.tally();if(ART.gh.length)ART.ghosts();if(RET.variants)for(const e of G.en)if(e.vz)VAR.mark(e,t);
  // player bullets
  ctx.globalCompositeOperation='lighter';const D=DISTRICTS[G.di];
  // the ship's own fire is dim and thin: the enemy bullets (bright lime, dark rim) are what must read
  const PS=ART.have('fx-shot-std');
  for(const b of G.pb){if(b.wid&&FXW.bullet(b))continue;if(PS){shotDraw(b,D);continue;}ctx.globalAlpha=RET.read?.7:.5;ctx.fillStyle=RET.read?READ.pc(b,D):b.col||(b.big?'#ffffff':b.pf?'#ffe14d':b.ec?'#c08aff':D.b);const th=(b.th||(b.big?4:3))*.6;ctx.fillRect(b.x-10,b.y-th/2,b.len||(b.big?(b.hv?46:b.bd?30:22):b.pn!=null?28:16),th);if(b.big||b.hv)G_(b.x,b.y,b.hv?20:9,RET.read?READ.pc(b,D):b.pf?'#ffe14d':D.b,.22);}
  ctx.globalAlpha=1;
  if(SET.part)for(const p of G.pt){const a=p.l/p.m;if(p.ghost){G_(p.x,p.y,p.sz*2,p.c,a*.5);}else{ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.sz,p.sz);}}
  ctx.globalAlpha=1;
  if(!RET.read)for(const b of G.eb)G_(b.x,b.y,b.r*3.2,b.gc||b.c,b.k?.5:.9);
  ctx.globalCompositeOperation='source-over';
  FXV.bullets();
  ART.fxDraw();
  if(window.BMV&&BMV.on)BMV.draw(t);if(window.BPL&&BPL.on)BPL.draw();   // bossmoves.js: boss hazards and their telegraphs
  drawPlayer(t);HUDX.drones(t);
  if(running&&!G.dead)FXV.ring(t);
  PW.draw(t);
  if(window.ABIL)ABIL.draw(t);if(window.CTR)CTR.draw();if(window.TIM&&TIM.draw)TIM.draw();
  for(const r of G.rings){const k=1-r.l/r.m;ctx.strokeStyle=r.c;ctx.globalAlpha=1-k;ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.arc(r.x,r.y,18+k*52,0,7);ctx.stroke();ctx.globalAlpha=1;}
  ctx.textAlign='center';{const tf=ctx.getTransform(),u=Math.hypot(tf.a,tf.b)*(ctx.canvas.getBoundingClientRect().width/ctx.canvas.width||1);ctx.font=`700 ${Math.max(13,11.5/Math.max(.05,u)).toFixed(1)}px "Chakra Petch",sans-serif`;}for(const f of G.fl){ctx.globalAlpha=Math.min(1,f.l*2);ctx.fillStyle=f.c;wtxt(f.txt,f.x,f.y);}ctx.globalAlpha=1;
  if(PT)SH.ring(ctx,t);
  ctx.restore();
  if(G.empT>0&&(AH.pic('fx-pw-bomb-pulse',(0.6-G.empT)*2800,P.x,P.y,0,Math.min(1,G.empT*2.2))||ART.wave(P.x,P.y,(0.6-G.empT)*1400,G.empT*2.2))){}
  else if(G.empT>0){ctx.strokeStyle='#ffb020';ctx.lineWidth=6*G.empT;ctx.beginPath();ctx.arc(P.x,P.y,(0.6-G.empT)*1400,0,7);ctx.stroke();}
  if(window.COM)COM.gate(dt);   // comfort.js: at most 3 full-screen flashes a second, capped alpha
  if(G.flash>0){ctx.fillStyle=`rgba(255,255,255,${window.COM?COM.fa():G.flash*.5})`;ctx.fillRect(0,0,W,H);}
  if(G.glitch>0){const gk=window.COM?COM.gk():1;for(let i=0;i<6;i++){const y=rnd(0,H),h=rnd(4,26);ctx.drawImage(wcv,0,y*S,wcv.width,h*S,rnd(-20,20)*gk,y,W,h);}ctx.fillStyle=`rgba(255,40,80,${window.COM?COM.ga():G.glitch*.25})`;ctx.fillRect(0,0,W,H);}
  if(running&&T_>1)tierGlow(ctx);
  if(PT){if(running)FXV.edges(t);
    ctx=vctx;ctx.setTransform(0,-1,1,0,0,cv.height);ctx.drawImage(wcv,0,0);                // world, turned so that its right is the screen's up
    ctx.setTransform(VS,0,0,VS,0,0);ctx.drawImage(scanFor(true),0,0,PW_,PH_);
    if(running&&!HUDOFF)drawHUDP(t);}
  else{ctx.drawImage(scanFor(false),0,0,W,H);
    if(running){FXV.edges(t);if(!HUDOFF){drawHUD(t);PW.hud(t);}}}}

/* ---------- menus, settings, flow ---------- */
const titleEl=$('title'),overEl=$('over'),pauseEl=$('pausem'),setEl=$('setm');
const HUDLOG={frame:0};
function showBest(){$('bestT').innerHTML=(best.score?`Best run <strong>${window.fmtN(best.score)}</strong> · ${best.dist}`:'No runs logged yet')
  +` &nbsp;·&nbsp; Daily <strong>${dailyBest.score?window.fmtN(dailyBest.score):'—'}</strong>`;if(window.RET&&RET.dailyShow)RET.dailyShow();}
showBest();
function syncUI(){$('touch').hidden=!(running&&touchUI&&!paused&&!SH.active);}
/* ---------- settings (one card, Overdrive's look): the schema drives the rows; every change is saved and applied live ---------- */
const OFFON=[[false,'Off'],[true,'On']];
const SCHEMA=[
  {g:'Gameplay',rows:[{k:'hud',l:'HUD',o:[['min','Minimal'],['full','Full']]},{k:'diff',l:'Difficulty',o:[['easy','Easy'],['normal','Normal'],['hard','Hard'],['vhard','Very hard'],['legend','Legend']]},{k:'auto',l:'Auto-fire',o:[[true,'On'],[false,'Off']]},{k:'aim',l:'Aim assist',o:OFFON}]},
  {g:'Controls',rows:[{k:'layout',l:'Touch layout',o:[['left','Left'],['right','Right']]},{k:'sens',l:'Sensitivity',s:[1,5,1],f:v=>String(v)},{k:'dsize',l:'Button size',o:[['S','Small'],['M','Medium'],['L','Large']]}]},
  {g:'Rhythm',rows:[{k:'win',l:'Timing window',o:[['tight','Tight'],['normal','Normal'],['loose','Loose']]},{k:'all',l:'Everything counts',o:OFFON},{k:'cue',l:'Beat cue',o:[['off','Off'],['S','Small'],['M','Medium'],['L','Large']]},
    {k:'sync',l:'Latency',s:[-150,150,5],f:v=>(v>0?'+':'')+v+' ms',tap:1}]},
  {g:'Audio',rows:[{k:'master',l:'Master',s:[0,100,5],p:1},{k:'music',l:'Music volume',s:[0,100,5],p:1},{k:'sfx',l:'Effects volume',s:[0,100,5],p:1},{k:'mixr',l:'Reduce repetitive sounds',o:[[true,'On'],[false,'Off']]},{k:'duck',l:'Ducking',o:[[true,'On'],[false,'Off']]},{k:'keepmus',l:'Keep music playing when paused',o:[[true,'On'],[false,'Off']]},{k:'react',l:'Music reacts',o:OFFON},{k:'mus',l:'Music mix',o:[['mix','Mix'],['classic','Classic only'],['new','New only']]},{k:'mute',l:'Mute all',o:OFFON}]},
  {g:'Visuals',rows:[{k:'part',l:'Particles',o:[[0,'Off'],[1,'Low'],[2,'Full']]},{k:'shake',l:'Screen shake',o:[[0,'Off'],[1,'Low'],[2,'Full']]},{k:'flash',l:'Flashing',o:[[0,'Off'],[1,'Reduced'],[2,'Full']]},
    {k:'look',l:'Look',o:[['new','New'],['classic','Classic']]},{k:'q',l:'Quality',o:[['L','Low'],['M','Medium'],['H','High']]},{k:'fps',l:'FPS cap',o:[[30,'30'],[60,'60']]},{k:"pal",l:"Colour theme",o:[['neon','Neon'],['cb','Blue-orange'],['term','Terminal']]},{k:'fpsc',l:'FPS counter',o:OFFON}]},
  {g:'Accessibility',rows:[{k:'rm',l:'Reduced motion',o:OFFON},{k:'hc',l:'High-contrast bullets',o:OFFON}]}];
if(window.RET&&RET.assistSchema)RET.assistSchema(SCHEMA);
if(window.COM)COM.schema(SCHEMA);   // comfort.js: the Comfort group
const PALS={neon:null,cb:{a:'#ffb020',b:'#4aa3ff'},term:{a:'#3dff7a',b:'#d6ffe0'}};
let palOn='neon';
function applyPal(){if(palOn===SET.pal)return;palOn=SET.pal;const th=PALS[SET.pal];
  for(const D of DISTRICTS){if(!D.a0){D.a0=D.a;D.b0=D.b;}D.a=th?th.a:D.a0;D.b=th?th.b:D.b0;}
  for(const k in BGC)delete BGC[k];for(const k in BGPC)delete BGPC[k];}
function applySet(){if(window.COM)COM.apply();if(window.RET&&RET.assistApply)RET.assistApply();deriveSet();AU.vol();DF=DIFFS[SET.diff]||DIFFS.normal;HARD=HARDS.includes(SET.diff);applyPal();
  stage.classList.toggle('ds-S',SET.dsize==='S');stage.classList.toggle('ds-L',SET.dsize==='L');document.documentElement.classList.toggle('hc',!!SET.hc);
  $('fpsEl').hidden=!FPSOK();fit();
  if(typeof diffDraw==='function')diffDraw();}
function setVal(k,v){SET[k]=v;if(k==='look')FILMV.set(v);if(window.COM)COM.onSet(k,v);saveSet();applySet();syncSet();}
const setRows={};
function buildSettings(){const body=$('setBody');
  for(const grp of SCHEMA){const h=document.createElement('h3');h.textContent=grp.g;body.appendChild(h);
    for(const r of grp.rows){const row=document.createElement('div');setRows[r.k]=row;
      if(r.o){row.className='seg';row.dataset.k=r.k;row.innerHTML='<span>'+r.l+'</span>';
        r.o.forEach(([v,lab],i)=>{const b=document.createElement('button');b.type='button';b.textContent=lab;b.dataset.v=i;b.addEventListener('click',()=>setVal(r.k,v));row.appendChild(b);});}
      else{row.className='sl';const id='s'+r.k[0].toUpperCase()+r.k.slice(1);row.innerHTML=`<span>${r.l}</span><input type="range" id="${id}" min="${r.s[0]}" max="${r.s[1]}" step="${r.s[2]}" aria-label="${r.l}"><output id="v${id.slice(1)}"></output>`;
        row.querySelector('input').addEventListener('input',e=>{const x=+e.target.value;setVal(r.k,r.p?x/100:x);});
        if(r.tap){const b=document.createElement('button');b.type='button';b.id='calBtn';b.className='go dim';b.style.cssText='min-height:34px;font-size:12px;padding:.3em .9em';b.textContent='TAP CHECK';b.addEventListener('click',toggleCal);row.appendChild(b);}}
      body.appendChild(row);
      if(r.tap){const cb=document.createElement('div');cb.id='calBox';cb.innerHTML='<div id="calInfo">Tap the pad on every click. 8 taps.</div><button id="calPad" type="button">TAP TO THE CLICK</button><div id="calPips">'+'<i></i>'.repeat(8)+'</div>';body.appendChild(cb);
        $('calPad').addEventListener('pointerdown',e=>{e.preventDefault();doCalTap(e.timeStamp);});}}}}
function syncSet(){{const r=setRows.look;if(r){let n=r.nextElementSibling;if(!n||n.id!=='lookNote'){n=document.createElement('p');n.className='stat';n.id='lookNote';r.after(n);}n.textContent=FILMV.note();n.hidden=!n.textContent;}}for(const grp of SCHEMA)for(const r of grp.rows){const row=setRows[r.k];if(!row)continue;
    if(r.o)row.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(SET[r.k]===r.o[i][0])));
    else{const inp=row.querySelector('input'),v=r.p?Math.round(SET[r.k]*100):SET[r.k];inp.value=v;row.querySelector('output').textContent=r.f?r.f(v):v+'%';}}}
let setFrom='title';
function openSettings(from){setFrom=from;setEl.hidden=false;titleEl.hidden=true;pauseEl.hidden=true;stopCal();syncSet();$('setBack').focus();}
function closeSettings(){stopCal();setEl.hidden=true;if(setFrom==='pause'){pauseEl.hidden=false;$('resumeBtn').focus();}else titleEl.hidden=false;}
let defArmed=0;
$('setDef').addEventListener('click',()=>{const b=$('setDef');if(!defArmed){defArmed=setTimeout(()=>{defArmed=0;b.textContent='DEFAULTS';},3000);b.textContent='TAP AGAIN TO RESET';return;}
  clearTimeout(defArmed);defArmed=0;b.textContent='DEFAULTS';Object.assign(SET,DEFS,{v3:1,afv:1});saveSet();applySet();syncSet();});
// latency test: clicks on the audio clock, 8 taps, the median lateness becomes the Audio sync
function stopCal(){calStop();$('calBox').classList.remove('on');$('calBtn').textContent='TAP CHECK';}
function toggleCal(){if($('calBox').classList.contains('on')){stopCal();return;}AU.unlock();calStart();$('calBox').classList.add('on');$('calBtn').textContent='CLOSE';calUI();}
function doCalTap(ts){if(!CAL.on)return;const d=calTap(ts);calUI();if(CAL.done!=null)syncSet();return d;}
function calUI(){const pips=$('calPips').children;for(let i=0;i<pips.length;i++)pips[i].classList.toggle('on',i<CAL.taps.length);
  $('calInfo').textContent=CAL.done!=null?'Done. Audio sync set to '+(CAL.done>0?'+':'')+CAL.done+' ms':CAL.last==='off'?'Too far from the click. Tap on the click.':CAL.last!=null?'Last tap '+(CAL.last>0?'+':'')+Math.round(CAL.last)+' ms ('+CAL.taps.length+'/'+CAL.need+')':'Tap the pad on every click. '+CAL.need+' taps.';}
addEventListener('keydown',e=>{if(CAL.on&&e.code==='Space'&&!setEl.hidden){e.preventDefault();doCalTap(e.timeStamp);}});
function calFrame(){const pad=$('calPad');if(!pad||setEl.hidden||!CAL.on)return;const ph=(calNow()-CAL.t0)/CAL.per,fr=ph-Math.floor(ph);pad.classList.toggle('beat',ph>=0&&fr<.14);}
$('setBack').addEventListener('click',closeSettings);
$('setBtn').addEventListener('click',()=>openSettings('title'));
$('pSetBtn').addEventListener('click',()=>openSettings('pause'));
buildSettings();{const d=document.createElement('details');d.id='filmCred';d.className='stat';d.innerHTML='<summary style="min-height:44px;line-height:44px;cursor:pointer">Credits and licence</summary>';const p=document.createElement('p');p.style.cssText='white-space:pre-line;user-select:text;-webkit-user-select:text';p.textContent=__LICENCE__;d.append(p);$('setBody').append(d);}
if(setRows.fpsc&&!FPSOK0())setRows.fpsc.hidden=true;   // the counter only draws on a PC or with ?test=1 (FPSOK): a phone must not be offered a switch that does nothing
if(window.RET&&RET.assistBuild)RET.assistBuild();if(window.RET&&RET.stampX)RET.stampX.build();
function setPause(on){if(!running||on===paused)return;if(!on&&window.NRF&&NRF.holdResume())return;paused=on;pauseEl.hidden=!on;
  if(on){const v=HUDX.vals();$('pStats').textContent=`Hull ${v.hp}/${v.max} · Shield ×${v.sh} · Dash ${v.dash}/${v.dashMax}`+(v.rev?` · Revive ×${v.rev}`:'')+(v.drones?` · Drones ×${v.drones}`:'');}   // the counters the phone HUD hides while you play (owner 22 Oct: perks/upgrades jargon dropped)
  if(on){if(!(window.NRF&&NRF.keepOn()))AU.suspend();touch=null;touchFire=false;for(const k in K)K[k]=false;}else{AU.resume();pressed={};}
  if(window.NRF)NRF.pauseChanged(on);syncUI();if(on)$('resumeBtn').focus();}
function start(daily){if(running)return;if(ST.on){startStory(ST.n);return;}AU.unlock();pressed={};titleEl.hidden=true;overEl.hidden=true;pauseEl.hidden=true;setEl.hidden=true;
  newGame(daily);G.live=true;running=true;paused=false;AU.resume();NR.music.rate=1;AU.startStage(stageFor(0,false));NR.emit('runStart',{daily:!!daily});
  FPS.n=0;FPS.t=0;FPS.slow=0;FPS.worst=0;syncUI();}
function restart(){if(ST.on){const n=ST.n;running=false;paused=false;startStory(n);return;}const dl=G.daily;if(G.weekly)RET.wkPending=true;running=false;paused=false;start(dl);}
function quitToTitle(){if(running)NR.emit('runEnd',{quit:true});ST.on=false;ST.over=false;selEl.hidden=true;resEl.hidden=true;$('stBtn2').hidden=true;running=false;paused=false;pauseEl.hidden=true;overEl.hidden=true;titleEl.hidden=false;newGame();G.banner.t=0;P.x=-200;AU.resume();AU.menuMusic();syncUI();showBest();}
function gameOver(){if(!running)return;if(ST.on){ST.fail();return;}running=false;NR.emit('runEnd',{score:G.score,di:G.di,kills:G.kills});const D=DISTRICTS[G.di];const dist=D.name+(G.loop?' +'+G.loop:'');let eye='Signal lost';
  const asr=RET.assistRun();
  if(asr)eye='Assist run ⓐ · no record';
  else if(G.weekly)eye=RET.weeklyEnd(G.score);
  else if(G.daily){if(G.score>dailyBest.score){dailyBest={n:todayN(),score:G.score};save('mnr_daily',dailyBest);eye='New daily best';}else eye='Daily run over';}
  else if(G.score>best.score){best={score:G.score,dist};save('mnr_best',best);eye='New best run';}
  $('overEyebrow').textContent=eye;overEl.classList.toggle('evnr',/^New (best|daily)/.test(eye)&&ART.isReal('event-new-record'));   // record splash
  $('oScore').textContent=window.fmtN(G.score);$('oDL').textContent='Reached';$('oDist').textContent=dist;$('oPerf').textContent=G.perf;
  $('oBest').innerHTML=G.weekly?RET.weeklyBestLine():G.daily?`Daily best <strong>${window.fmtN(dailyBest.score)}</strong>`:`Best <strong>${window.fmtN(best.score)}</strong> · ${best.dist}`;
  overEl.hidden=false;overlayReady=false;syncUI();AU.menuMusic();setTimeout(()=>{overlayReady=true;if(!overEl.hidden)$('againBtn').focus();},600);showBest();
  G.over=true;lastDaily=G.daily;lastWeekly=!!G.weekly;}
let lastDaily=false,lastWeekly=false;
$('startBtn').addEventListener('click',()=>start(false));
storyUI();
$('dailyBtn').addEventListener('click',()=>start(true));
$('againBtn').addEventListener('click',()=>{if(lastWeekly&&lastDaily)RET.wkPending=true;start(lastDaily);});
$('menuBtn').addEventListener('click',quitToTitle);
$('resumeBtn').addEventListener('click',()=>setPause(false));
$('restartBtn').addEventListener('click',restart);
$('quitBtn').addEventListener('click',quitToTitle);

// attract mode: demo background behind title
newGame();G.banner.t=0;P.x=-200;
let last=performance.now();
let simOn=false;
let fpsN=0,fpsT=0;
function loop(now){const raw=now-last;if(!simOn&&raw<(SET.fps===30?30:12.5)){requestAnimationFrame(loop);return;}   // FPS cap: 30 skips every other frame; 60 holds a 120/144/240 Hz screen to 60-80 draws a second (the game was drawing every refresh)
  let dt=Math.min(.25,raw/1000);last=now;if(simOn){requestAnimationFrame(loop);return;}
  if(SET.fpsc){fpsN++;if(now-fpsT>500){$('fpsEl').hidden=!FPSOK();$('fpsEl').textContent=Math.round(fpsN*1000/(now-fpsT))+' FPS';fpsN=0;fpsT=now;}}
  if(CAL.on)calFrame();
  if(!paused&&!running)fbT+=dt;   // menus: render time; in a run the beat clock moves with the stepped update (one clock)
  if(running&&!paused){for(let r=dt;r>1e-6;){const s=Math.min(r,.034);fbT+=s;update(s);r-=s;}   // slow frame: catch the clock up in <= 34 ms steps
    if(raw<1000&&!document.hidden){FPS.n++;FPS.t+=raw;if(raw>FPS.worst)FPS.worst=raw;if(raw>40)FPS.slow++;RSC.feed(raw);}}
  else if(!running){G.t+=dt;G.scroll+=60*dt;for(const p of G.pt){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;}G.pt=G.pt.filter(p=>p.l>0);}
  if(!running&&!G.dead&&!G.over){G.attract=(G.attract||0)+dt;if(G.attract>9){G.attract=0;const n=(G.di+1)%DISTRICTS.length;G.di=n;bgFor(n);}}
  const bp=bpos(),fr=bp-Math.floor(bp);PHF=fr;PUL=Math.pow(1-fr,2.5)*(((Math.floor(bp)%4)+4)%4===0?1:.65);
  if(!document.hidden&&!lagCovered(now))render(G.t,paused?0:dt);requestAnimationFrame(loop);}
applySet();syncSet();requestAnimationFrame(loop);
document.fonts&&document.fonts.ready.then(()=>{for(const k in BGC)delete BGC[k];});
        // build the other districts' skylines while the title is up
window.__mnr={SPR,RET,ARC,render,hudBusy,get hudOff(){return HUDOFF},set hudOff(v){HUDOFF=!!v},ART,FUN,DIR,RSC,UIK,get S_(){return S},STILL,DYE,get CAL(){return CAL},winMs,calNow,get DIST(){return DISTRICTS},DEFS,TIERC,calTap:doCalTap,calStart,applySet,setVal,tierOf,TS,DIFFS,get DF(){return DF},get TIP(){return TIP},get G(){return G},get P(){return P},get rotMode(){return rotMode},dashSafeDir,get C(){return C},get BT(){return BT},get TR(){return TR},get SET(){return SET},get J(){return J},get HUD(){return HUDLOG},
  get MSGS(){return MSGS},get FPS(){return FPS},get running(){return running},get paused(){return paused},get rotMode(){return rotMode},get touchUI(){return touchUI},
  get SH(){return SH},get GA(){return GA},get TP(){return TP},TP_DEF,HUDX,UBY,PWK,hurt,NR,PW,FXV,eb,get god(){return godMode},set god(v){godMode=!!v;},bpos,judge,mnow,audible,AU,
  get ST(){return ST},get TUNE(){return TUNE},get HARD(){return HARD},loadTrack,get STAGES(){return STAGES},MAIN,get K(){return K},startStory,unlockedN:unlocked,sSave,
  // test hooks: ?sim=1 has no audio clock; simOn stops the animation loop and step() advances the game by hand with the beat clock tied to game time
  simOn(v){simOn=v!==false;},step(dt){fbT+=dt;if(running&&!paused)update(dt);},press(n){pressed[n]=performance.now();},touchTo(x,y){touch={id:-1,sx:0,sy:0,px:x,py:y,x:0,y:0};touchFire=true;},
  abort(){if(running){NR.emit('runEnd',{quit:true});running=false;}ST.on=false;ST.over=false;paused=false;touch=null;touchFire=false;pressed={};},
  skipTo(i){if(!running)return;G.loop=G.loop;G.en=[];G.eb=[];enterDistrict(i);},
  killBoss(){const b=G.boss;if(b){b.floor=0;b.minBar=0;b.hp=0;}},bossNow(){if(running&&!G.boss&&!G.bossDone){G.force=true;G.en=[];}},get spawnBoss(){return spawnBoss},bossShot,BCAP,fanAngle,get PWbs(){return PW.bs},get bsMnow(){return bsM()},get diffNow(){return diff()},DIR,UPS,TUNE2,PATS,MUTS,WARN,NEW2,SHIPX,SHIPS,AX,upsCalc,lvSide,lvRear,lvPierce,lvBT,get SONGM(){return SONGM},songBars,songEnergy,ORDER,nextDi,posOf};
})();
</script>

</body></html>

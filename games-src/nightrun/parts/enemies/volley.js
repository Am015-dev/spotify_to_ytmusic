// PURPOSE: enemy fire a stranger understands: a foe that is SEEN loads .4 s at its nose, then fires one readable volley (line, pair, fan) in straight lines; what touches the core of my drawn hull hits
// FLAG: ?shots=2 together with ?sky=avenue (owner, 28 Dec 23:35: "bullets make no sense they are everywhere"); without it nothing here runs
// TEST: qa/volley-test.js (rules), qa/volley-fair.js (hits a minute), drawing: film/avenue-shots.js
/* All enemy fire of the game still asks through eb(); here an asking becomes at most one volley of the foe that asked. Fire without a foe (from the edges, from behind), rings and homing shots do not exist.
   Places are units of the field (960 x 540), x = away from me. b.x, b.y = tip of the shot; its body lies LEN behind it on the line it flies. */
const VOL=window.VOL=(()=>{
  const Q=new URLSearchParams(location.search),YES=Q.get('shots')==='2'&&Q.get('sky')==='avenue'&&!!window.AVENUE;
  const V={yes:YES,CAP:3,TELL:.4,PACE:{phone:[.32,.95,1,.5,44,64,0,.45],laptop:[.24,.85,1,.5,44,10,1,.45]},WANT:4,R:6,LEN:62,GONE:.12,MIN:250,q:[],n:0,last:-9,walls:[],flash:[],stat:{asked:0,none:0,fired:0,shots:0},
    // kind: shots, speed, seconds between two shots, sideways step at my ship
    K:{line:{n:3,v:330,dt:.13,gap:0},pair:{n:2,v:300,dt:0,gap:0},fan:{n:3,v:270,dt:0,gap:1}}};
  V.pace=()=>V.PACE[rotMode?'phone':'laptop'];   // seconds between two volleys, the rest of a foe after its own, speed, seconds of my movement the aim takes in, how far the two shots of a pair stand apart, room to spare in a fan, 1 = turrets fire a fan too, how far from the side a foe may fire (tangent): set with qa/volley-fair.js so that I am hit as often as on 28 Dec 22:00 (29 Dec: shorter pauses, because the shape that counts is now as short as the drawn hull)
  V.on=()=>YES&&!!G&&G.live!==false&&!G.lab;
  // plan of my hull from above without the outer third of the wings, [forward, half width], phone; the laptop draws it .775 as large. Measured on the model (film/plated-ships.js)
  const PLAN=[[79,3],[36,14],[24,42],[-12,47],[-23,60],[-76,59],[-84,40]];
  V.k=()=>rotMode?1:.775;
  const FW=YES&&window.AVENUE.DEEP?26/540/.13:1;   // the deep street of ?shot=1 shows a unit ahead 2.7 times as long (MZ in film/avenue-game.js): without this a shot counted, and was gone, 6 m before my drawn nose
  V.core=()=>{const k=V.k(),a=PLAN.map(([x,y])=>[P.x+x*k*FW,P.y+y*k]);return a.concat(PLAN.map(([x,y])=>[P.x+x*k*FW,P.y-y*k]).reverse());};
  const near=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,u=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1),x=ax+dx*u,y=ay+dy*u;return[Math.hypot(px-x,py-y),x,y];};
  const inside=(x,y,C)=>{let c=false;for(let i=0,j=C.length-1;i<C.length;j=i++)if((C[i][1]>y)!==(C[j][1]>y)&&x<(C[j][0]-C[i][0])*(y-C[i][1])/(C[j][1]-C[i][1])+C[i][0])c=!c;return c;};
  // distance of a piece of a line to the core, and the place on the core that is nearest
  V.dist=(ax,ay,bx,by,C=V.core())=>{let d=[1e9,ax,ay];for(let i=0,j=C.length-1;i<C.length;j=i++){const p=C[j],q=C[i];for(const[x,y]of[[ax,ay],[bx,by]]){const e=near(x,y,p[0],p[1],q[0],q[1]);if(e[0]<d[0])d=e;}const e=near(q[0],q[1],ax,ay,bx,by);if(e[0]<d[0])d=[e[0],q[0],q[1]];
      const s=(q[0]-p[0])*(by-ay)-(q[1]-p[1])*(bx-ax);if(s){const u=((ax-p[0])*(by-ay)-(ay-p[1])*(bx-ax))/s,w=((ax-p[0])*(q[1]-p[1])-(ay-p[1])*(q[0]-p[0]))/s;if(u>=0&&u<=1&&w>=0&&w<=1)return[0,ax+(bx-ax)*w,ay+(by-ay)*w];}}
    if(inside(ax,ay,C))return[0,ax,ay];return d;};
  V.tail=b=>{const v=Math.hypot(b.vx,b.vy)||1,l=Math.min(V.LEN,Math.hypot(b.x-b.x0,b.y-b.y0));return[b.x-b.vx/v*l,b.y-b.vy/v*l];};
  // for b.js: the number it compares with b.r + 3
  V.dd=b=>{const q=V.tail(b),d=V.dist(b.x,b.y,q[0],q[1]);b.at=[d[1],d[2]];if(b.out)return 1e3;if(d[0]<b.r)b.hitP=1;return d[0]+3;};
  // where on my core a shot ends if I stay where I am; null = it passes
  V.lands=b=>{const C=V.core(),v=Math.hypot(b.vx,b.vy)||1,X=b.vx/v*7,Y=b.vy/v*7;for(let x=b.x,y=b.y,i=0;i<130&&x>P.x-90;i++,x+=X,y+=Y)if(x<P.x+100&&V.dist(x,y,x,y,C)[0]<b.r)return[x,y];return null;};
  const alive=e=>!e.dead&&e.hp>0&&G.en.includes(e);
  V.nose=e=>{if(e.type==='boss')return e.r*.9;const k=window.FILMV&&FILMV.has(e);return k?ACTORS.bodyLen(k,PURL.foeLen(e).w*1.15)*(rotMode?1.22:1.62)*.47*FW:e.r*2;};
  // may it fire: on the picture, clearly in front of me, not from the side
  V.sees=e=>{if(window.FRM&&FRM.on()&&e.al&&!(/^(on|sweep)$/.test(e.al.ph)||FRM.fires(e)))return false;/* new flight: only a foe on its run or its S fires, never one that still comes out of the haze */const x=e.x-V.nose(e),dx=x-P.x,s=window.AVENUE.field(x,e.y);return e.x<W-50&&e.y>16&&e.y<H-16&&dx>V.MIN&&Math.abs(e.y-P.y)<dx*V.pace()[7]&&s[0]>.06&&s[0]<.94&&s[1]>.1;};
  V.flying=()=>{const s=new Set();for(const b of G.eb)if(b.vol&&!b.dead&&!b.out)s.add(b.vol);return s;};
  V.kind=e=>e.type==='boss'||e.type==='carrier'||e.type==='gunship'||e.ldr?'fan':e.type==='turret'&&!V.pace()[6]?'pair':'line';
  V.ask=e=>{if(/^(gun|run|pick)$/.test(e.ev))return;/* the actor of an act has only the attack its act names: the gunship of the transport fired its ordinary fans at whoever stood in the way */V.stat.asked++;e.volW=G.t+V.WANT;};   // it wants to fire: it may as soon as it stands right, within WANT seconds
  /* A boss: every shot of his patterns asks here, so he wanted to fire all the time and sent a fan (gap 180, my hull 136) every 1.35 s over his own lanes and beams, on Easy as on Hard; stages 5, 8 and 13 were won in 0 of 36 flights (29 Dec).
     Now one danger at a time: no volley while a lane, beam or barrier is lit or about to be, and BOSS seconds of rest; his nodes and escort rest as long and fire only when nothing of his is on its way */
  V.BOSS={easy:3.4,normal:2.6,hard:2.1};
  V.rest=e=>{const o=G.boss;return o&&!o.dead?(V.BOSS[SET.diff]||1.8)*(e===o?1:1.6):V.pace()[1];};
  V.busy=e=>{const o=G.boss;if(!o||o.dead)return false;const t=G.t,l=o.bp&&o.bp.arS,lit=z=>!z.mk&&!z.aim&&t<z.off&&z.on-t<.9;return BMV.hz.some(lit)||B2X.hz.some(lit)||!!(l&&l.on&&t<l.off&&l.on-t<.9)||e!==o&&V.flying().size+V.q.length>0;};
  const next=()=>{const t=G.t,np=window.NP&&NP.run;if(t-V.last<V.pace()[0]||np&&t<NP.T)return;const f=V.flying();for(const q of V.q)f.add(q.id);if(f.size>=(np?1:V.CAP))return;
    let b=null;for(const e of G.en)if(alive(e)&&e.volW>t&&!(t<e.volT)&&!V.q.some(q=>q.e===e)&&!V.busy(e)&&V.sees(e)&&!(window.FRM&&FRM.on()&&!FRM.fires(e))&&(!b||(e.volT||0)<(b.volT||0)))b=e;if(!b)return;
    V.last=t;V.q.push({id:++V.n,e:b,t0:t,at:t+V.TELL,k:V.kind(b),i:0});};
  function shot(q,ox){const e=q.e,K=V.K[q.k],x=e.x-V.nose(e),y=e.y+ox,v=Math.min(BCAP,K.v*V.pace()[2]*PW.bs*bsM());
    const dx=q.to[0]-x,l=Math.hypot(dx,q.to[1]+q.side-y)||1,b={x,y,x0:x,y0:y,vx:dx/l*v,vy:(q.to[1]+q.side-y)/l*v,r:V.R,c:BULLET,g:false,sl:PW.bs!==1,hm:0,dmg:1,vol:q.id,src:e,t0:G.t};G.eb.push(b);V.stat.shots++;V.flash.push({e,x,y,t:G.t});if(window.FYS)FYS.ev('eshot');}
  V.tick=()=>{if(!V.on()){V.q.length=0;return;}const t=G.t;if(t<V.last-1){V.last=-9;V.q.length=0;V.flash.length=0;V.walls.length=0;}
    if(!G.dead)next();
    V.q=V.q.filter(q=>{const e=q.e,K=V.K[q.k];if(!alive(e)||(!q.i&&!V.sees(e)))return false;if(t<q.at)return true;
      if(!q.to){V.stat.fired++;e.volT=t+V.rest(e);q.to=[P.x,clamp(P.y+PV.y*V.pace()[3],30,H-30)];}   // aimed once, at the moment of the first shot, with part of a lead
      const step=2*(62*V.k()+V.R)+V.pace()[5];   // my hull fits through between two shots of a fan, with this many units to spare
      if(K.dt){q.side=0;shot(q,0);q.i++;q.at=t+K.dt;return q.i<K.n;}
      for(let i=0;i<K.n;i++){const s=i-(K.n-1)/2;q.side=K.gap?s*step:s*V.pace()[4]*V.k();shot(q,K.gap?0:s*V.pace()[4]*V.k());}return false;});
    for(const b of G.eb){if(!b.vol){b.dead=1;V.stat.none++;continue;}
      if(!b.out&&!alive(b.src)&&b.x>P.x&&!(G.boss&&!G.boss.dead))for(const e of G.en)if(e.type!=='gate'&&e.type!=='mine'&&!V.q.some(q=>q.e===e)){V.ask(e);e.volT=Math.min(e.volT||0,t);}   // it took its shots along: the next one who stands right takes over, with the same .4 s of loading (else random taps won 22 of 32 flights in stages 6, 11, 12, 14 instead of 16)
      if(!b.out&&(b.x<P.x-90*V.k()*FW||!alive(b.src)))b.out=t;   // past me, or its shooter is gone: a shot ends with its ship (30 Dec: one that lived on came from nobody)
      if(b.out&&t-b.out>V.GONE)b.dead=1;
      if((b.y<-14||b.y>H+14)&&!b.dead){b.dead=1;V.walls.push({x:b.x,y:b.y,t,vx:b.vx,vy:b.vy});}}
    if(G.eb.some(b=>b.dead))G.eb=G.eb.filter(b=>!b.dead);V.flash=V.flash.filter(f=>t-f.t<.3);V.walls=V.walls.filter(f=>t-f.t<1.2);
    for(const p of G.pk){if(p.t!=='shard')continue;const dx=P.x-p.x,dy=P.y-p.y,l=Math.hypot(dx,dy);if(l<150&&l>1&&!G.dead){p.vx+=dx/l*24;p.vy+=dy/l*24;}}};   // gems near me fly to me
  if(YES){const e0=eb;eb=function(x,y){const s=eb.src;if(!V.on())return e0.apply(this,arguments);let e=s&&s.type&&G.en.includes(s)?s:null;if(!e){let d=60;for(const q of G.en){const l=Math.hypot(q.x-x,q.y-y)-(q.r||14);if(l<d){d=l;e=q;}}}if(e&&e.type!=='gate')V.ask(e);else V.stat.none++;};NR.on('tick',V.tick);}
  return V;})();

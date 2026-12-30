// What shots, blows, steps and falls do to the street on foot: ?shot=1. Called once a picture by avenue-street.js, after the people have moved.
// Reads the game, never writes it; own dice; everything goes into the street's own list of glows (no draw call, no shape of its own).
(function(){
if(new URLSearchParams(location.search).get('shot')!=='1')return;
window.STREETSHOT=1;   // avenue-street-cast.js: movement with weight
let HIT=[],GAP=new WeakMap(),NEXT=[],sd=11,S0=null,FX=[],HOLES=[],pb=[],rec=new WeakMap(),fell=new WeakSet(),lst=-1,foot=-1;
const R=(a,b)=>{sd=(sd*16807)%2147483647;return a+(b-a)*sd/2147483647;},sgn=v=>v<0?-1:1,abs=Math.abs;
window.STREETIMPACT=function(K){const{S,ME,LI,PT,OUT,last,now,dt,light,part,splash,spr,FEET,BOD,X,Y,Z,W}=K,set=window.__mnr&&__mnr.SET||{},still=!!(set.reduce||set.rm),fk=set.flash===0?.12:set.flash===1?.45:1;
 window.STREETSHOT=still?.35:1;AVST.gap=m=>GAP.get(m);
 const hero=ME.get(S.P),fwx=AVST.V?AVST.V.fw[0]:1;
 if(S!==S0)HOLES=[],HIT=[];if(S!==S0||last.gap){S0=S;FX=[];pb=S.pb.slice();lst=last.lst;foot=now;}
 const warned=S.E.filter(e=>!e.dead&&(e.tele>0||e.state==='wind'||e.boss&&e.sbT>0)).map(e=>ME.get(e)).filter(m=>m&&m.head).map(m=>[m.x+m.head[0],m.head[1]*(m.sc||1)]);
 const clear=(x,y)=>!warned.some(w=>abs(w[0]-x)<.6&&abs(w[1]-y)<.6);   // smoke never stands before a foe's warning
 const kick=k=>{if(!still){last.kick=now;last.kp=k;}};
 const drops=(x,y,z,dir,n,v,c,w=.013)=>{for(let i=0;i<n;i++)part('d',x,y,z,dir*R(.25,1)*v+R(-.6,.6),R(-.1,.75)*v*.7,R(-.5,.5)*v*.6,R(.25,.6),c,w);};
 const smoke=(x,y,z,vx,n,w,c)=>{if(!clear(x,y))return;for(let i=0;i<n;i++)part('m',x+R(-.03,.03),y,z,vx*R(.3,1),R(.15,.5),R(-.2,.2),R(.5,1.0),c,w*R(.7,1.2),-.3);};
 for(const p of PT)if(!p.i){p.i=1;if(p.k==='c'){p.w=.008;p.c=[2.2,1.35,.38];}else if(p.k==='s')p.w*=.36;else if(p.k==='f'&&p.l<.08)p.l=0;}for(const f of OUT)f.hit*=.08;
 // two who fight stand apart and beside each other, so that one sees who hits whom: the drawing gives way, place and reach stay the game's
 if(hero)for(const f of OUT){const m=f.m;if(!m||f.hero||!f.M.m.rig||f.M.m.dog)continue;let g=GAP.get(m);if(!g)GAP.set(m,g={x:0,z:0});const g0x=g.x,g0z=g.z,B_=BOD.find(b=>b.m===m);if(!m.rag&&!(m.clip&&m.clip.own)&&!(window.STREETRAG&&now-(last.mt??-9)<.42&&!/k_hit|s_hit|charge/.test(m.st0)&&!(m.k==='bigheavy'&&abs(g0x)>.9/* his charge drew him far aside: who goes on punching kept him there, outside the picture */))&&(!B_||now-B_.t<.10)){const e0=S.E.find(e=>ME.get(e)===m),e0_=e0,gd=e0?X(e0.x)-X(S.P.x):0;if(abs(gd)>.25||!g.s)g.s=sgn(gd);const rmz=now-(m.thru??-9)<.50&&hero.ram,d=m.x-hero.x+(hero.ram&&m.st0==='s_hit'?hero.sx||0:0),near=Math.max(0,1-Math.max(0,abs(d)-.9)/1.1)*(abs(m.z-hero.z)<1.2?1:0),k=last.gap?1:1-Math.exp(-dt*(near>.5?45:9)),s=/charge/.test(m.st0)?g.s:d<0?-1:1;{const lu=m.st0==='k_hit',th=window.STREETRAG&&now-(m.thru??-9)<.50&&hero.ram,rm=window.STREETRAG&&m.st0==='s_hit',to=/charge/.test(m.st0)?Math.min(2,Math.max(0,1.05*(m.sc||1)-s*d))*s:th?sgn(m.x-hero.x)*Math.max(-.35,Math.min(0,1.22-abs(m.x-hero.x))):rm?(abs(d)<1.6?s*Math.min(0,1.20-abs(d)):0):lu?s*Math.max(0,(m.two?1.95:1.68)-abs(d)):near*s*Math.max(0,1.30-abs(d));g.x+=(to-g.x)*(last.gap||abs(to)>abs(g.x)?k:1-Math.exp(-dt*7));}   /* a lunge ends with the bat AT the man, not through him */g.z+=((m.k==='guard'&&window.STREETRAG&&(rmz||m.st0==='s_hit')?hero.z-m.z+(innerWidth<innerHeight?.28:-.10)-g.z:0)||near*(m.k==='guard'?(FOOT.ROOM?.22:-.46):innerWidth<innerHeight?window.STREETRAG&&d*fwx<0?Math.max(-1.5,hero.z-m.z-.55):window.STREETRAG&&!S.E.some(e=>!e.dead&&!e._hid&&e!==e0_&&abs(X(e.x)-X(S.P.x))<abs(d))?Math.max(-.3,Math.min(1.5,hero.z-m.z+.45)):.62:.34*(1-.75*((AVST.blow||{}).w||0)))-g.z)*k;}if(AVST.blow&&abs(m.x+g.x-hero.x)<2)(AVST.blow.gap=AVST.blow.gap||[]).push(+(m.x+g.x-hero.x).toFixed(2));
   // on a phone the pistol fires by itself, so the man he punches is a struck body already: its place is its own, .75 m behind Kai's line, and Kai's back hid the blow. He comes into the open beside him before the fist goes; one at Kai's back (nearer to the camera) goes to the houses' side, else he covers Kai
   if(m.rag&&!m.rag.ko&&(m.k!=='guard'||!hero.ram&&m.st0!=='s_hit')&&innerWidth<innerHeight&&!(now-(last.mt??-9)<.42&&now-last.mt>.10)){const bx=X0=>abs(X0-hero.x),d=bx(m.rag.x[0][0]+g.x),w=Math.max(0,Math.min(1,(4.4-d)/1.4)),bk=(m.rag.x[0][0]+g.x-hero.x)*fwx<0;if(w>0&&(bk||!OUT.some(o=>o.m&&o.m!==m&&!o.hero&&!o.shot&&!(o.m.rag&&o.m.rag.ko)&&bx(o.x)<d-.3))){const v=w*(hero.z+(bk?-.55:.12)-m.rag.x[0][2])-g.z;const V_=(1.6+2.4*Math.min(1.4,abs(v)))*dt;g.z+=Math.max(-V_,Math.min(V_,v));}}
   if(!last.gap){NEXT.push([g,g.x,g.z]);g.x=g0x;g.z=g0z;}   /* what is found out here moves him in the NEXT picture, before he is posed: feet and the other man's fist know it, nobody is shoved after the pose */f.x+=g.x;f.z+=g.z;if(m.muz&&!BOD.some(b=>b.m===m)){m.muz[0]+=g.x;m.muz[2]+=g.z;}}   // so near, sparks and cases are thin
 for(const[g,x,z]of NEXT){g.x=x;g.z=z;}NEXT=[];if(AVST.plate)AVST.plate(OUT);if(AVST.land)AVST.land(OUT);
 // less movement: the camera stays, the two who fight are drawn turned, so that the blow is still seen from the side
 {const B=window.AVST&&AVST.blow;if(B&&B.still&&hero){const a=-B.swing,c=Math.cos(a),n=Math.sin(a),x0=hero.x,z0=hero.z;for(const f of OUT){if(!f.m||f.shot||abs(f.x-x0)>2.4||abs(f.z-z0)>1.6)continue;const x=f.x-x0,z=f.z-z0;f.x=x0+x*c+z*n;f.z=z0-x*n+z*c;f.fa+=a;}}}
 for(const l of LI)if(l.t===now&&!l.i){l.i=1;if(l.p===14||l.p===13)l.p*=.16;}   // the old white hit light hid the body that bends
 // a shot: for two pictures it is the lamp of the room, then case and smoke
 const muzzle=(h,d,c,big)=>{light(h[0]+d*.15,h[1]+.05,h[2]+.30,c,(big?30:21),.05);light(h[0]+d*2.4,h[1]+.25,h[2]+.5,c,big?13:9,.05);FX.push({k:'m',x:h[0]+d*.05,y:h[1],z:h[2],d,c,t:now,l:.042,a:R(0,6),b:big?1.25:1});smoke(h[0]+d*.25,h[1]+.03,h[2],d*1.2,big?3:2,.09,[.075,.07,.075]);};
 if(last.lst!==lst){lst=last.lst;if(hero&&hero.muz&&lst===now){muzzle(hero.muz,S.P.facing<0?-1:1,[1,.50,.16],S.P.w!=='pistol');}}
 for(const e of S.E){const m=ME.get(e);if(!m)continue;const r=m.rec||0;if(r>(rec.get(m)||0)+.4&&m.muz&&!e.dead)muzzle(m.muz,e.facing<0?-1:1,[1,.30,.12],0);rec.set(m,r);
  // a blow: white spikes at the point, water flies off the coat, he folds round it (cast)
  const h=e._a3;if(h&&!h.fx&&m.hit>now-.12){h.fx=1;HIT.push([e,m,h]);}}
 for(const q of HIT){const[e,m,h]=q;if(m.hit>now)continue;q.done=1;if(!last.gap){const G=GAP.get(m)||{x:0,z:0},y=h.mel?1.22:1.28,x=m.x+G.x-h.dir*.14,mz=m.z+G.z;drops(x+h.dir*.2,y,mz,h.dir,h.mel?16:10,h.mel?6:4,[.55,.62,.78],.0055);drops(x+h.dir*.2,y+.15,mz,h.dir,h.mel?8:9,4.2,[.60,.035,.03],.008);{const hd=h.mel&&m.head?1:0;FX.push({k:'b',x:hd?m.x+G.x+(m.head[0]*Math.cos(m.fa))*(m.sc||1)-h.dir*.16:x,y:hd?m.yy+m.head[1]*(m.sc||1)-.05:y,z:mz+(hd?.12:.22),d:h.dir,t:now,l:h.mel?.065:.035,a:R(0,6),b:h.mel?.30:.45});}   /* the burst is at the knuckles, small, never over the man */if(h.mel){kick(.085);const B=m.B;if(B&&!m.rag&&!window.STREETRAG&&B.fov!==undefined&&abs(B.fov)<8)B.fov=-(B.blow||-1)*10;   // the fist is at the head: it snaps back, chest and hips after it
   splash(m.x-h.dir*.1,m.z,.9,6);light(m.x-h.dir*.3,1.3,m.z+.5,[1,.82,.6],.8,.08);}}}
 HIT=HIT.filter(q=>!q.done);
 // a shot that ends: on a man (above), on a parked car behind him, else it rips up the wet road
 for(const b of pb)if(S.pb.indexOf(b)<0&&!last.gap){const x=X(b.x),y=Y(b.y)+(b._up||0),z=Z(b.z)-(b._sd||0),d=sgn(b.vx);if(S.E.some(e=>e._a3&&abs(e._a3.t-S.time)<.05&&abs(X(e.x)-x)<1.2))continue;
  const c=W.cars.find(c=>!c.siren&&abs(c.x-x)<.85&&c.z>-9);
  if(c){const q=[x,R(.45,1.05),c.z+2.3];HOLES.push([...q,R(0,9)]);if(HOLES.length>24)HOLES.shift();light(q[0],q[1],q[2]+.3,[1,.7,.35],16,.05);for(let i=0;i<16;i++)part('s',q[0],q[1],q[2],R(-2.5,2.5),R(-.5,3.5),R(1,5),R(.15,.45),[9,4.6,1.3],R(.010,.018));if(q[1]>.85)for(let i=0;i<14;i++)part('d',q[0]+R(-.2,.2),q[1],q[2],R(-1.6,1.6),R(.2,2.4),R(.4,2.4),R(.4,.8),[1.1,1.3,1.5],.012);}
  else{for(let i=0;i<10;i++)part('s',x,.03,z,d*R(1,6),R(.6,3.6),R(-1.6,1.6),R(.12,.4),[9,4.6,1.3],R(.009,.016));splash(x,z,1.1,10);smoke(x,.10,z,d*.6,2,.13,[.05,.052,.06]);}}
 pb=S.pb.slice();
 // steps: a low crown, thrown back by the run
 for(const f of FEET){if(f.t<=foot||f.t!==now)continue;for(let i=0,n=Math.round(9*f.k);i<n;i++){const a=R(0,6.283),v=R(.5,1.5)*f.k;part('d',f.x+Math.cos(a)*.07,.03,f.z+Math.sin(a)*.07,Math.cos(a)*v-(hero&&abs(hero.x-f.x)<1.2?hero.vx*.22:0),R(1.0,2.7)*f.k,Math.sin(a)*v,R(.2,.42),[.62,.70,.84],.010);}f.k*=.6;}   // water, not a mark: the drops tell the step, the ring stays faint
 foot=now;
 // a man goes down: the road answers
 for(const b of BOD)if(b.hitg&&!fell.has(b)){fell.add(b);if(last.gap)continue;const G=GAP.get(b.m)||{x:0,z:0},p=b.m.hip||[0,0,0],x=b.x+G.x+(b.f<0?-1:1)*p[0]*(b.sc||1),z=b.z+G.z+(b.dz||0)*.8;   // where his hips are, not where they were reckoned
  kick(.06);smoke(x,.12,z,b.dir*b.f,3,.26,[.05,.055,.07]);for(let i=0;i<(b.far<1?22:44);i++){const a=R(0,6.283),v=R(1,3);part('d',x+R(-.7,.7),.03,z+R(-.25,.25),Math.cos(a)*v*1.2,R(.8,2.6),Math.sin(a)*v*.7,R(.2,.4),[.42,.48,.58],.005);}FX.push({k:'r',x,z,t:now,l:.7,b:b.far<1?1.3:2.2});}
 FX=FX.filter(f=>now-f.t<f.l+1e-6&&now>=f.t);
 for(const f of FX){const u=(now-f.t)/f.l,a=1-u;
  if(f.k==='m'){const w=(.75+.5*a)*f.b,q=fk*(.5+.5*a),p=[f.x+f.d*.10,f.y,f.z],C=(k,i)=>f.c.map((v,j)=>(v*(1-i)+[1,.92,.7][j]*i)*k*q);spr(p,0,.13*w,C(7,.6),0);spr(p,0,.50*w,C(.8,0),0);spr(p,[p[0]+f.d*.62*w,p[1]+.02,p[2]],.15*w,C(8,.25),3);for(let i=0;i<7;i++){const g=(hash(f.a+i)-.5)*(i<4?.5:2.4),l=(i<4?.42+.36*hash(f.a+i*3):.22)*w;spr([p[0]+f.d*Math.cos(g)*l,p[1]+Math.sin(g)*l,p[2]+(hash(f.a+i*7)-.5)*.2],p,(i<4?.016:.010)*w,C(i<4?4:2.6,.35),1);}}
  else if(f.k==='b'){for(let i=0;i<8;i++){const g=i*.785+f.a+hash(f.a+i)*.5,l=(.20+.50*hash(f.a+i*3))*f.b*(.55+u*.7),r0=.05+u*.12;spr([f.x+Math.cos(g)*(r0+l),f.y+Math.sin(g)*(r0+l),f.z],[f.x+Math.cos(g)*r0,f.y+Math.sin(g)*r0,f.z],.009*f.b,[4.6*fk*a+.6,4.2*fk*a+.5,3.6*fk*a+.5],1);}spr([f.x,f.y,f.z],0,.10*f.b,[1.6*fk*a,1.4*fk*a,1.1*fk*a],0);}
  else for(const j of[0,.22]){const v=u-j;if(v>0)spr([f.x,.016,f.z],0,(.10+v*.75)*f.b,[.30,.36,.46].map(c=>c*(1-u)*.24),4);}}
 for(const h of HOLES)for(const k of[.045,.030])spr([h[0],h[1],h[2]],0,k,[.004,.004,.005],2,h[3]);};
const hash=x=>{x=Math.sin(x*127.1)*43758.5453;return x-Math.floor(x);};
})();

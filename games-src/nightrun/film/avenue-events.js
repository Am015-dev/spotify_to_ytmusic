// PURPOSE: ?shot=1: the bodies of the events of the flight that are no hulls (rules: parts/enemies/events.js): green rings of the chase, the mirror before a foe, the lamps of our transport
// FLAG: events; called by avenue-game.js with its own tools, all of it stands in the one street
// TEST: ../qa/events-test.js
window.AVEV={gather({t,E,S,W3,put,body,lamp,add}){const P0=S.env.P;
 const G0=[.10,2.3,.55],mul=(c,k)=>c.map(v=>v*k),rt=S.v.rt,up=S.v.up,at=(p,x,y,z=0)=>add(add(add(p,rt,x),up,y),[0,0,1],z);
 // a ring: 14 steel pieces with a tube of light inside; the next one to me burns brightest, caught it bursts open, missed it goes out
 const nx=E.rings.filter(o=>!o.got&&!o.miss).sort((a,b)=>a.x-b.x)[0];
 // one that reaches me loses its steel (it slid across my ship); missed, its light is red and goes out in half a second
 // a hoop one flies through: two steel rims .9 m apart, struts between them, a tube of light sunk between the rims; it sways, so one sees how deep it is
 for(const o of E.rings){const p=W3(o.x,o.y,.6),a=o.got?t-o.got:0,r=4.3*Math.min(1,(t-o.t)*3+.15)*(1+a*2.2),by=o.miss||o.got||o.x<P0.x+48,f=o.miss?.6*Math.max(0,1-(t-(o.gone||(o.gone=t)))*1.8):o.got?Math.max(0,1-a*2.2):o===nx?1:.45,N=20,w=.34*Math.sin((t-o.t)*1.7+o.n);if(f<=0)continue;const G0=o.miss?[2.6,.12,.08]:[.10,2.3,.55];
  const X=[rt[0]*Math.cos(w),rt[1]*Math.cos(w),rt[2]*Math.cos(w)+Math.sin(w)],Z=[-rt[0]*Math.sin(w),0,Math.cos(w)],on=(g,k,z)=>add(add(add(p,X,Math.cos(g)*k),up,Math.sin(g)*k),Z,z);
  for(let k=0;k<N;k++){const g=k/N*6.2832,h=g+6.2832/N,c=(g+h)/2;for(const[k1,z,th,col,ty]of[[r,0,.10,mul(G0,.75*f),6],[r+.16,-.45,.17,G0,8],[r+.16,.45,.17,G0,8]]){if(by&&ty===8)continue;const d=add(on(h,k1,z),on(g,k1,z),-1),l=Math.hypot(...d);body('ball',on(c,k1,z),mul(d,1/l),th,th,l*.62,col,ty,0,ty===8?0:1);}
   if(k%5===0&&!by)body('gem',on(c,r+.30,0),Z,.42,.42,.62,G0,8,0,0);}
  if(!o.miss)lamp(p,[.2,1,.45],.55*f,9);if(o===nx)for(const s of[-1,1])for(const y of[0,1.5]){put(at(p,s*1.5,r+1.2+y),at(p,0,r+.2+y),.10,mul(G0,.6),2);}}
 if(E.run&&!E.run.dead&&E.k==='run'){const p=W3(E.run.x,E.run.y,0);for(let i=0;i<5;i++)body('ball',at(p,(i-2)*1.5,4.6),rt,.26,.26,.62,i<E.run.got?G0:[.30,.32,.34],i<E.run.got?6:2);}   // rings caught, of five
 // the mirror: a steel plate as wide as the foe; shut = red rim and a cross bar; while I am out of its line its halves part more and more; open = they stand aside with green lamps and the hot core lies bare
 const e=E.mir;if(e&&!e.dead){const o=e.op=(e.op||0)+((e.open?1:0)-(e.op||0))*.35,p=W3(e.x-48,e.y,0),c=e.open?G0:[2.7,.10,.10],w=3;
  for(const s of[-1,1]){const q=at(p,s*(w*.5+o*3.6),0),fw=[-S.v.fw[0],-S.v.fw[1],-S.v.fw[2]];for(let k=-1;k<=1;k++){body('gem',at(q,0,k*1.4),rt,1.2,.5,w*.70,e.open?[.52,.56,.62]:[.06,.065,.075],2);}
   for(const y of[-2.3,2.3])body('ball',at(q,0,y,.3),rt,.20,.20,w*.52,c,6);body('ball',at(q,s*w*.55,0,.3),up,.20,.20,2.3,c,6);}
  if(!e.open)for(let i=0;i<3;i++){const l=(e.c||0)>(i+.4)*.8;body('ball',at(p,(i-1)*1.5,3.6,.3),rt,.34,.34,.5,l?G0:[.16,.03,.03],l?6:2);}   /* shut: plain steel, no cross that looks like a target; three lamps count down to green while I wait beside its line */if(o>.08){const h=e.open?1+.25*Math.sin(t*14):o,q=at(p,0,0,.6);body('ball',q,up,1.05*h,1.05*h,1.05*h,[3.4,2.3,.8],6);put(q,q,3.4*h,[1.6,.9,.25],0);lamp(q,[1,.7,.25],1.8*h,8);}
  const g=t-(e.ping||-9);if(g<.16){const q=W3(e.x-62,e.py,0);put(q,q,2.2*(1-g/.16),[3,2.6,2.6],0);lamp(q,[1,.5,.5],2*(1-g/.16),8);}}
 // its line down the street, two rails from the mirror to my wings: red = stay out of it (shut, my shots come back), green = get in (open)
 if(e&&!e.dead&&e.x<930){const o=!!e.open,c=o?mul(G0,.55):[2.2,.12,.10],z=mul(c,.10);for(const q of[-62,62])put(W3(e.x-60,e.y+q,-1.6),W3(P0.x-30,e.y+q,-1.6),.13,c,2);for(let k=0;k<7;k++){const u=(k+(t*(o?-1.6:1.6))%1+1)%7/7,x=e.x-70-u*(e.x-P0.x-40);if(o)for(const q of[-1,1])put(W3(x,e.y+q*30,-1.6),W3(x+14,e.y,-1.6),.12,mul(c,.8),2);else{const g=18+22*((t*1.5+k*.3)%1);for(const q of[-1,1])for(const j of[-1,1])put(W3(x+j*16,e.y+q*g,-1.6),W3(x,e.y+q*(g+16),-1.6),.13,mul(c,.8),2);}}   // shut: arrows out of the line to both sides
  if(!o&&Math.abs(e.y-P0.y)<62){const b=W3(e.x-66,P0.y,0);put(b,b,1.1,c,0);}}
 // the gap of a laser wall (counter.js): two green posts and a bar over and under them; nothing else in the street says where to go through; only the next wall has them
 const nw=CTR.walls.filter(w=>w.gap&&w.x>P0.x&&!w.done).sort((a,b)=>a.x-b.x)[0];for(const w of CTR.walls){if(w!==nw||w.x>930)continue;const h=(w.gap.h||96)/2,y=w.gap.y,f=w.warn>0?.5:1,A0=W3(w.x,y-h,0),B0=W3(w.x,y+h,0);for(const q of[A0,B0])body('ball',q,up,.24,.24,2.6,mul(G0,f),6);for(const j of[-2.6,2.6])put(add(A0,up,j),add(B0,up,j),.14,mul(G0,.7*f),2);lamp(W3(w.x,y,0),[.2,1,.45],1.2*f,8);}
 // THE PLACE: where to stand now (EVS.spot): four green corners on the street round the room of my ship and two arrows down into it; while I stand right they are calm
 const sp=E.k==='guard'?null:E.spot();if(sp!=null){const i=Math.abs(P0.y-sp)<56,c=mul(G0,i?.5:.8+.3*Math.sin(t*9)),q=(x,y,h=-2)=>W3(P0.x+x,sp+y,h);for(const x of[-1,1])for(const y of[-1,1]){put(q(8+x*74,y*60),q(8+x*42,y*60),.15,c,2);put(q(8+x*74,y*60),q(8+x*74,y*30),.15,c,2);}if(!i){const b=.5*Math.sin(t*9);for(const s of[-1,1])for(const y of[0,1.4])put(add(q(8,s*28,0),up,2.9+y+b),add(q(8,0,0),up,1.7+y+b),.16,c,2);}lamp(q(8,0),[.2,1,.45],.6,7);}
 // mines of the chase: a dark steel ball with steel horns; a band of red light round its middle beats, the tips of the horns glow
 for(const o of E.mines){const p=W3(o.x,o.y,.4),b=.7+.3*Math.sin((t-o.t)*14),k=Math.min(1,(t-o.t)*4);body('ball',p,[.35,.9,.25],1.15*k,1.15*k,1.15*k,[2.8*b,.12,.06],8);for(let j=0;j<8;j++){const a=j*.7854+t*.8,d=add(mul(rt,Math.cos(a)),up,Math.sin(a));body('ball',add(p,d,1.35*k),d,.20,.20,.62*k,[0,0,0],8,0,0);body('ball',add(p,d,1.95*k),d,.13,.13,.14,[2.4*b,.14,.08],6);}put(p,p,1.9*k,[.5*b,.03,.015],0);lamp(p,[1,.15,.1],1.1*b,8);}
 // the rule of the stage (stagescripts.js: mut). The flat canvas alone drew these: in this view a lane, a wall and closing sides took hull unseen
 if(window.VARY&&VARY.mutOn()){const G=S.env.G,H=540,X=VARY.X,id=VARY.st.mut,R=[2.6,.12,.08],bar=(a,b,on)=>{put(a,b,on?.55:.12,on?R:mul(R,.55+.45*Math.sin(t*18)),2);if(on){put(a,b,1.4,[.6,.03,.04],2);lamp(add(mul(a,.5),b,.5),[1,.1,.08],1,12);}};
  if(id==='laser')for(const l of X.lz||[]){const on=G.bc>=l.on;for(const q of on?[0]:[-10,10])bar(W3(-20,l.y+q,-.4),W3(930,l.y+q,-.4),on);if(!on)for(let k=0;k<6;k++){const x=900-((t*1.4+k/6)%1)*760;for(const q of[-1,1])put(W3(x,l.y+q*24,-.4),W3(x-14,l.y,-.4),.13,R,2);}}
  if(id==='beatgap'&&X.bw){const w=X.bw,g=w.g/2;for(const h of[-1.4,1.4]){bar(add(W3(w.x,0),up,h),add(W3(w.x,w.gc-g),up,h),1);bar(add(W3(w.x,w.gc+g),up,h),add(W3(w.x,H),up,h),1);}for(const q of[-g,g])body('ball',W3(w.x,w.gc+q),up,.26,.26,2.4,G0,6);}
  if(id==='shrink'&&X.m>1)for(const y of[X.m,H-X.m]){bar(W3(-20,y,-1),W3(900,y,-1),0);for(let k=0;k<6;k++){const x=60+k*140,s=y<270?1:-1;for(const q of[-1,1])put(W3(x+q*16,y-s*24,-1),W3(x,y,-1),.13,R,2);}}}
 // our transport flies beside me: two lamps at its tail = what it can still take. A gunship fires rockets round one side of it: arrows run along their way; I stand in the green place and my shield ends it
 const A=E.ally;if(A){const tall=S.W<S.H,lo=tall?-1.2:-1,big=tall?1:.62,p=W3(A.x,A.y,lo),h=t-A.t<.5,B=E.gun;for(let i=0;i<2;i++)body('ball',at(p,(i-.5)*1.5,-.7,2.6),rt,.26,.26,.62,i<A.hp?h?[2.8,.3,.1]:G0:[.10,.10,.10],i<A.hp?6:2);
  if(t-A.t<1.4)for(let k=0;k<(2-A.hp)*6;k++){const u=(t*1.6+k*.27)%1;put(at(p,Math.sin(k*2.4)*.8,1+u*2.6,1+u*7),at(p,Math.sin(k*2.4)*.8,1.4+u*2.6,1.8+u*7),.5+u*1.1,k%4?[.16,.15,.15]:[1.8*(1-u),.6*(1-u),.1],0);}
  if(h){const f=1-(t-A.t)/.5;put(p,p,4*f,[2.4*f,1.1*f,.3*f],0);lamp(p,[1,.5,.15],3*f,12);}
  const g=A.sh=(A.sh||0)+(A.on-(A.sh||0))*.3,hit=Math.max(0,1-(t-A.ct)/.6),n=W3(P0.x+58,P0.y,.4);
  if(A.aim&&B&&!B.dead){const N=9,y=A.y+A.s*E.SIDE,g=u=>{const z=E.path(B.x-46,B.y,y,A,u);return W3(z[0],z[1],lo*.5);},m=A.on?.76:.97;   /* arrows along the way of the rockets, as far as they come: to my shield, or into the transport */
   for(let k=0;k<N;k++){const u=(k+(t*2.2)%1)/N;if(u>m||u>.62&&u<.84)continue;   /* free round my place */const a=g(u),b=g(Math.max(0,u-.035)),d=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],l=Math.hypot(...d)||1,f=mul(d,1/l),w=.35+.55*u,x=[-f[2],0,f[0]];for(const q of[-1,1])put(a,add(add(a,f,-1.6*w),x,q*1.5*w),.13,[2.3,.12,.08],2);}}
  /* the shield: a blue glass dome before my ship, open to the back; not a ring one flies through */
  const gh=!A.on&&E.spot()!=null;if(g>.05||gh){const q=gh?.16+.10*Math.sin(t*8):g,C=[.16,1.0,2.5],m=add(gh?W3(P0.x,A.sy,0):W3(P0.x,P0.y,0),[0,.4,0]),dome=(a,b)=>{const x=Math.cos(b);return add(m,[Math.sin(a)*x*4.6*big,Math.sin(b)*3.6*big,-Math.cos(a)*x*7.5]);};
   for(let i=-3;i<=3;i++)for(let k=0;k<5;k++)put(dome(i*.45,-.35+k*.34),dome(i*.45,-.35+(k+1)*.34),.07*big+.22*hit,mul(C,(.5+hit)*q),2);
   if(gh)for(const s of[-1,1])for(const y of[0,1.4])put(add(add(m,rt,s*1.5),up,3.4+y),add(m,up,2.2+y),.18,C,2);   /* not there yet: the shield waits, dim, at the place where it is needed */
   for(let k=0;k<4;k++)for(let i=-3;i<3;i++)put(dome(i*.45,-.35+k*.44),dome((i+1)*.45,-.35+k*.44),.07*big+.22*hit,mul(C,(.5+hit)*q),2);
   if(hit>0){put(n,n,5*hit,[.5*hit,1.6*hit,3*hit],0);}lamp(gh?m:n,[.3,.6,1],(.5+2.6*hit)*q,10);}
  for(const s of E.gf){if(s.dead)continue;const q=W3(s.x,s.y,lo*.5),r=add(q,[0,.3,-6]);body('ball',q,[0,0,1],.75,.75,1.1,[.02,.01,.01],2);put(q,q,1.5,[3,.35,.12],0);put(q,r,.42,[2.6,.25,.08],1);lamp(q,[1,.2,.1],1,7);}}
}};

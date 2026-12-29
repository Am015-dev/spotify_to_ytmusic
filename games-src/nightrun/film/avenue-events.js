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
  for(let k=0;k<N;k++){const g=k/N*6.2832,h=g+6.2832/N,c=(g+h)/2;for(const[k1,z,th,col,ty]of[[r,0,.10,mul(G0,.75*f),6],[r+.16,-.45,.17,[.015,.017,.02],2],[r+.16,.45,.17,[.015,.017,.02],2]]){if(by&&ty===2)continue;const d=add(on(h,k1,z),on(g,k1,z),-1),l=Math.hypot(...d);body('ball',on(c,k1,z),mul(d,1/l),th,th,l*.62,col,ty);}
   if(k%5===0&&!by)body('gem',on(c,r+.30,0),Z,.42,.42,.62,[.03,.03,.03],2);}
  if(!o.miss)lamp(p,[.2,1,.45],.55*f,9);if(o===nx)for(const s of[-1,1])for(const y of[0,1.5]){put(at(p,s*1.5,r+1.2+y),at(p,0,r+.2+y),.10,mul(G0,.6),2);}}
 if(E.run&&!E.run.dead&&E.k==='run'){const p=W3(E.run.x,E.run.y,0);for(let i=0;i<5;i++)body('ball',at(p,(i-2)*1.5,4.6),rt,.26,.26,.62,i<E.run.got?G0:[.30,.32,.34],i<E.run.got?6:2);}   // rings caught, of five
 // the mirror: a steel plate as wide as the foe; shut = red rim and a cross bar; while I am out of its line its halves part more and more; open = they stand aside with green lamps and the hot core lies bare
 const e=E.mir;if(e&&!e.dead){const o=e.op=(e.op||0)+((e.open?1:Math.min(.42,(e.c||0)*.19))-(e.op||0))*.35,p=W3(e.x-48,e.y,0),c=e.open?G0:[2.7,.10,.10],w=3;
  for(const s of[-1,1]){const q=at(p,s*(w*.5+o*3.6),0),fw=[-S.v.fw[0],-S.v.fw[1],-S.v.fw[2]];for(let k=-1;k<=1;k++){body('gem',at(q,0,k*1.4),rt,1.2,.5,w*.70,[.52,.56,.62],2);}
   for(const y of[-2.3,2.3])body('ball',at(q,0,y,.3),rt,.20,.20,w*.52,c,6);body('ball',at(q,s*w*.55,0,.3),up,.20,.20,2.3,c,6);}
  if(!e.open&&o<.08)for(const s of[-1,1])put(at(p,-1.9,-1.7*s,1.2),at(p,1.9,1.7*s,1.2),.36,c,2);if(o>.08){const h=e.open?1+.25*Math.sin(t*14):o,q=at(p,0,0,.6);body('ball',q,up,1.05*h,1.05*h,1.05*h,[3.4,2.3,.8],6);put(q,q,3.4*h,[1.6,.9,.25],0);lamp(q,[1,.7,.25],1.8*h,8);}
  const g=t-(e.ping||-9);if(g<.16){const q=W3(e.x-62,e.py,0);put(q,q,2.2*(1-g/.16),[3,2.6,2.6],0);lamp(q,[1,.5,.5],2*(1-g/.16),8);}}
 // its line down the street, two rails from the mirror to my wings: red = stay out of it (shut, my shots come back), green = get in (open)
 if(e&&!e.dead&&e.x<930){const o=!!e.open,c=o?mul(G0,.55):[2.2,.12,.10],z=mul(c,.10);for(const q of[-62,62])put(W3(e.x-60,e.y+q,-1.6),W3(P0.x-30,e.y+q,-1.6),.13,c,2);for(let k=0;k<7;k++){const u=(k+(t*(o?-1.6:1.6))%1+1)%7/7,x=e.x-70-u*(e.x-P0.x-40),y=o?14:-14;for(const q of[-1,1])put(W3(x,e.y+q*30,-1.6),W3(x+y,e.y,-1.6),.12,mul(c,.8),2);}
  if(!o&&Math.abs(e.y-P0.y)<62){const b=W3(e.x-66,P0.y,0);put(b,b,1.1,c,0);}}
 // the gap of a laser wall (counter.js): two green posts and a bar over and under them; nothing else in the street says where to go through; only the next wall has them
 const nw=CTR.walls.filter(w=>w.gap&&w.x>P0.x&&!w.done).sort((a,b)=>a.x-b.x)[0];for(const w of CTR.walls){if(w!==nw||w.x>930)continue;const h=(w.gap.h||96)/2,y=w.gap.y,f=w.warn>0?.5:1,A0=W3(w.x,y-h,0),B0=W3(w.x,y+h,0);for(const q of[A0,B0])body('ball',q,up,.24,.24,2.6,mul(G0,f),6);for(const j of[-2.6,2.6])put(add(A0,up,j),add(B0,up,j),.14,mul(G0,.7*f),2);lamp(W3(w.x,y,0),[.2,1,.45],1.2*f,8);}
 // our transport limps under my ship: three lamps at its tail = what it can still take. A gunship aims at it: the red line runs from its nose to the transport; I stand in the way and it ends at the shield before my nose
 const A=E.ally;if(A){const tall=S.W<S.H,lo=tall?-4.4:-2.5,big=tall?1:.62,p=W3(A.x,A.y,lo),h=t-A.t<.5,B=E.gun;for(let i=0;i<3;i++)body('ball',at(p,(i-1)*1.3,-.7,2.6),rt,.24,.24,.55,i<A.hp?h?[2.8,.3,.1]:G0:[.10,.10,.10],i<A.hp?6:2);
  for(let k=0;k<(3-A.hp)*4;k++){const u=(t*1.6+k*.27)%1;put(at(p,Math.sin(k*2.4)*.8,1+u*2.6,1+u*7),at(p,Math.sin(k*2.4)*.8,1.4+u*2.6,1.8+u*7),.5+u*1.1,k%4?[.16,.15,.15]:[1.8*(1-u),.6*(1-u),.1],0);}
  if(h){const f=1-(t-A.t)/.5;put(p,p,4*f,[2.4*f,1.1*f,.3*f],0);lamp(p,[1,.5,.15],3*f,12);}
  const g=A.sh=(A.sh||0)+(A.on-(A.sh||0))*.3,hit=Math.max(0,1-(t-A.ct)/.35),n=W3(P0.x+58,P0.y,.4);
  if(A.aim&&B&&!B.dead){const b=W3(B.x-46,B.y,0),z=A.on?n:p;put(b,z,.13,[2.2,.12,.08],2);if(!A.on)for(let k=0;k<4;k++){const c=k*1.5708+t*2;put(at(p,Math.cos(c)*3.1,Math.sin(c)*3.1),at(p,Math.cos(c)*2,Math.sin(c)*2),.2,[2.6,.15,.1],2);}}
  /* the shield: a blue glass dome over my ship AND the transport, open to the back; not a ring one flies through */
  if(g>.05){const C=[.16,1.0,2.5],m=add(p,[P0.y===undefined?0:(n[0]-p[0])*.5,1.9,0]),dome=(a,b)=>{const x=Math.cos(b);return add(m,[Math.sin(a)*x*7.4*big,Math.sin(b)*5.6*big,-Math.cos(a)*x*9.5]);};
   for(let i=-3;i<=3;i++)for(let k=0;k<5;k++)put(dome(i*.45,-.35+k*.34),dome(i*.45,-.35+(k+1)*.34),.07*big+.22*hit,mul(C,(.5+hit)*g),2);
   for(let k=0;k<4;k++)for(let i=-3;i<3;i++)put(dome(i*.45,-.35+k*.44),dome((i+1)*.45,-.35+k*.44),.07*big+.22*hit,mul(C,(.5+hit)*g),2);
   if(hit>0){put(n,n,5*hit,[.5*hit,1.6*hit,3*hit],0);}lamp(n,[.3,.6,1],(.5+2.6*hit)*g,10);}
  for(const s of E.gf){if(s.dead)continue;const q=W3(s.x,s.y,lo*Math.max(0,1-(s.x-A.x)/520)*(A.on?0:1)),r=add(q,[0,.3,-6]);body('ball',q,[0,0,1],.75,.75,1.1,[.02,.01,.01],2);put(q,q,1.5,[3,.35,.12],0);put(q,r,.42,[2.6,.25,.08],1);lamp(q,[1,.2,.1],1,7);}}
}};

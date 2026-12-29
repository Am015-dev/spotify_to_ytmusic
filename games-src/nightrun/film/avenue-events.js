// PURPOSE: ?shot=1: the bodies of the events of the flight that are no hulls (rules: parts/enemies/events.js): green rings of the chase, the mirror before a foe, the lamps of our transport
// FLAG: events; called by avenue-game.js with its own tools, all of it stands in the one street
// TEST: ../qa/events-test.js
window.AVEV={gather({t,E,S,W3,put,body,lamp,add}){const P0=S.env.P;
 const G0=[.10,2.3,.55],mul=(c,k)=>c.map(v=>v*k),rt=S.v.rt,up=S.v.up,at=(p,x,y,z=0)=>add(add(add(p,rt,x),up,y),[0,0,1],z);
 // a ring: 14 steel pieces with a tube of light inside; the next one to me burns brightest, caught it bursts open, missed it goes out
 const nx=E.rings.filter(o=>!o.got&&!o.miss).sort((a,b)=>a.x-b.x)[0];
 // a hoop one flies through: two steel rims .9 m apart, struts between them, a tube of light sunk between the rims; it sways, so one sees how deep it is
 for(const o of E.rings){const p=W3(o.x,o.y,.6),a=o.got?t-o.got:0,r=4.3*Math.min(1,(t-o.t)*3+.15)*(1+a*2.2),f=o.miss?.10:o.got?Math.max(0,1-a*2.2):o===nx?1:.45,N=24,w=.34*Math.sin((t-o.t)*1.7+o.n);if(f<=0)continue;
  const X=[rt[0]*Math.cos(w),rt[1]*Math.cos(w),rt[2]*Math.cos(w)+Math.sin(w)],Z=[-rt[0]*Math.sin(w),0,Math.cos(w)],on=(g,k,z)=>add(add(add(p,X,Math.cos(g)*k),up,Math.sin(g)*k),Z,z);
  for(let k=0;k<N;k++){const g=k/N*6.2832,h=g+6.2832/N,c=(g+h)/2;for(const[k1,z,th,col,ty]of[[r,0,.10,mul(G0,.75*f),6],[r+.16,-.45,.17,[.015,.017,.02],2],[r+.16,.45,.17,[.015,.017,.02],2]]){const d=add(on(h,k1,z),on(g,k1,z),-1),l=Math.hypot(...d);body('ball',on(c,k1,z),mul(d,1/l),th,th,l*.62,col,ty);}
   if(k%6===0)body('gem',on(c,r+.30,0),Z,.42,.42,.62,[.03,.03,.03],2);}
  if(!o.miss)lamp(p,[.2,1,.45],.55*f,9);if(o===nx)for(const s of[-1,1])for(const y of[0,1.5]){put(at(p,s*1.5,r+1.2+y),at(p,0,r+.2+y),.10,mul(G0,.6),2);}}
 if(E.run&&!E.run.dead&&E.k==='run'){const p=W3(E.run.x,E.run.y,0);for(let i=0;i<3;i++)body('ball',at(p,(i-1)*1.7,4.6),rt,.26,.26,.62,i<E.run.got?G0:[.30,.32,.34],i<E.run.got?6:2);}   // rings caught, of three
 // the mirror: a steel plate as wide as the foe; shut = red rim and a cross bar, open = its halves stand aside, green lamps, the hull lies bare
 const e=E.mir;if(e&&!e.dead){const o=e.op=(e.op||0)+((e.open?1:0)-(e.op||0))*.35,p=W3(e.x-48,e.y,0),c=e.open?G0:[2.7,.10,.10],w=2.1;
  for(const s of[-1,1]){const q=at(p,s*(w*.5+o*3.6),0),fw=[-S.v.fw[0],-S.v.fw[1],-S.v.fw[2]];for(let k=-1;k<=1;k++){body('gem',at(q,0,k*1.0),rt,.86,.5,w*.70,[.52,.56,.62],2);}
   for(const y of[-1.7,1.7])body('ball',at(q,0,y,.3),rt,.16,.16,w*.52,c,6);body('ball',at(q,s*w*.55,0,.3),up,.16,.16,1.7,c,6);}
  if(!e.open)for(const s of[-1,1])put(at(p,-1.2,-1.1*s,1.2),at(p,1.2,1.1*s,1.2),.26,c,2);else lamp(p,[.2,1,.45],1.4,8);
  const g=t-(e.ping||-9);if(g<.16){const q=W3(e.x-62,e.py,0);put(q,q,2.2*(1-g/.16),[3,2.6,2.6],0);lamp(q,[1,.5,.5],2*(1-g/.16),8);}}
 // the line of my gun: red while the mirror is shut and I stand in it (it ends there and comes back), green when it is open
 if(e&&!e.dead&&e.x<930&&Math.abs(e.y-P0.y)<62){const o=!!e.open,b=W3(e.x-66,P0.y,0),c=o?mul(G0,.45):[1.9,.12,.10];put(W3(P0.x+60,P0.y,0),b,.10,c,2);if(!o){put(b,W3(P0.x+90,P0.y+(P0.y<e.y?-34:34),0),.10,c,2);put(b,b,1.1,c,0);}}
 // the gap of a laser wall (counter.js): two green posts and a bar over and under them; nothing else in the street says where to go through; only the next wall has them
 const nw=CTR.walls.filter(w=>w.gap&&w.x>P0.x&&!w.done).sort((a,b)=>a.x-b.x)[0];for(const w of CTR.walls){if(w!==nw||w.x>930)continue;const h=(w.gap.h||96)/2,y=w.gap.y,f=w.warn>0?.5:1,A0=W3(w.x,y-h,0),B0=W3(w.x,y+h,0);for(const q of[A0,B0])body('ball',q,up,.24,.24,2.6,mul(G0,f),6);for(const j of[-2.6,2.6])put(add(A0,up,j),add(B0,up,j),.14,mul(G0,.7*f),2);lamp(W3(w.x,y,0),[.2,1,.45],1.2*f,8);}
 // our transport: three green lamps above it = what it can still take; hit, they turn red for a moment
 const A=E.ally;if(A){const p=W3(A.x,A.y,-3),h=t-A.t<.5;for(let i=0;i<3;i++)body('ball',at(p,(i-1)*1.5,2.3),rt,.26,.26,.62,i<A.hp?h?[2.8,.3,.1]:G0:[.10,.10,.10],i<A.hp?6:2);if(h){const f=1-(t-A.t)/.5;put(p,p,4*f,[2.4*f,1.1*f,.3*f],0);lamp(p,[1,.5,.15],3*f,12);}
  // my ship feeds its shield: a green line from my nose to its tail and a shell of glass bars round it; not behind it: no line, no shell
  const g=A.sh=(A.sh||0)+(A.on-(A.sh||0))*.3,hit=Math.max(0,1-(t-A.ct)/.35);if(g>.05){put(W3(P0.x+22,P0.y,0),W3(A.x-40,A.y,0),.16*g,mul(G0,.7),2);for(let k=0;k<12;k++){const u=k/12*6.2832,h=u+.40,R=5.6+hit;put(at(p,Math.cos(u)*R,Math.sin(u)*R*.72,3),at(p,Math.cos(h)*R,Math.sin(h)*R*.72,3),.16+.3*hit,mul(G0,(.5+hit)*g),2);}lamp(p,[.2,1,.45],(.7+2*hit)*g,9);}
  for(const s of E.gf){if(s.dead)continue;const q=W3(s.x,s.y,0),r=W3(s.x+70,s.y+(s.y0-s.y1)*.08,0);body('ball',q,[0,0,1],.75,.75,.75,[.02,.01,.01],2);put(q,q,1.5,[3,.35,.12],0);put(q,r,.42,[2.6,.25,.08],1);lamp(q,[1,.2,.1],1,7);}}
}};

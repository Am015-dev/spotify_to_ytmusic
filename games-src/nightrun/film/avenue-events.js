// PURPOSE: ?shot=1: the bodies of the events of the flight that are no hulls (rules: parts/enemies/events.js): green rings of the chase, the mirror before a foe, the lamps of our transport
// FLAG: events; called by avenue-game.js with its own tools, all of it stands in the one street
// TEST: ../qa/events-test.js
window.AVEV={gather({t,E,S,W3,put,body,lamp,add}){
 const G0=[.10,2.3,.55],mul=(c,k)=>c.map(v=>v*k),rt=S.v.rt,up=S.v.up,at=(p,x,y,z=0)=>add(add(add(p,rt,x),up,y),[0,0,1],z);
 // a ring: 14 steel pieces with a tube of light inside; the next one to me burns brightest, caught it bursts open, missed it goes out
 const nx=E.rings.filter(o=>!o.got&&!o.miss).sort((a,b)=>a.x-b.x)[0];
 for(const o of E.rings){const p=W3(o.x,o.y,.6),a=o.got?t-o.got:0,r=4.3*Math.min(1,(t-o.t)*3+.15)*(1+a*2.2),f=o.miss?.12:o.got?Math.max(0,1-a*2.2):o===nx?1:.45,N=14;if(f<=0)continue;
  for(let k=0;k<N;k++){const g=k/N*6.2832,h=g+6.2832/N,c=(g+h)/2,q=at(p,Math.cos(c)*r,Math.sin(c)*r),d=add(at(p,Math.cos(h)*r,Math.sin(h)*r),at(p,Math.cos(g)*r,Math.sin(g)*r),-1),l=Math.hypot(...d);body('ball',q,mul(d,1/l),.17,.17,l*.52,mul(G0,f),6);if(k%2)body('gem',at(p,Math.cos(c)*(r+.42),Math.sin(c)*(r+.42)),mul(d,1/l),.34,.34,l*.42,[.16,.17,.18],2);}
  if(!o.miss)lamp(p,[.2,1,.45],1.6*f,9);if(o===nx)for(const s of[-1,1])for(const y of[0,1.5]){put(at(p,s*1.5,r+1.2+y),at(p,0,r+.2+y),.14,mul(G0,.8),2);}}
 if(E.run&&!E.run.dead&&E.k==='run'){const p=W3(E.run.x,E.run.y,0);for(let i=0;i<3;i++)body('ball',at(p,(i-1)*1.7,4.6),rt,.26,.26,.62,i<E.run.got?G0:[.30,.32,.34],i<E.run.got?6:2);}   // rings caught, of three
 // the mirror: a steel plate as wide as the foe; shut = red rim and a cross bar, open = its halves stand aside, green lamps, the hull lies bare
 const e=E.mir;if(e&&!e.dead){const o=e.op=(e.op||0)+((e.open?1:0)-(e.op||0))*.35,p=W3(e.x-48,e.y,0),c=e.open?G0:[2.7,.10,.10],w=2.1;
  for(const s of[-1,1]){const q=at(p,s*(w*.5+o*3.6),0),fw=[-S.v.fw[0],-S.v.fw[1],-S.v.fw[2]];for(let k=-1;k<=1;k++){body('gem',at(q,0,k*1.0),rt,.86,.5,w*.70,[.52,.56,.62],2);}
   for(const y of[-1.7,1.7])body('ball',at(q,0,y,.3),rt,.16,.16,w*.52,c,6);body('ball',at(q,s*w*.55,0,.3),up,.16,.16,1.7,c,6);}
  if(!e.open)for(const s of[-1,1])put(at(p,-1.2,-1.1*s,1.2),at(p,1.2,1.1*s,1.2),.26,c,2);else lamp(p,[.2,1,.45],1.4,8);
  const g=t-(e.ping||-9);if(g<.16){const q=W3(e.x-62,e.py,0);put(q,q,2.2*(1-g/.16),[3,2.6,2.6],0);lamp(q,[1,.5,.5],2*(1-g/.16),8);}}
 // our transport: three green lamps above it = what it can still take; hit, they turn red for a moment
 const A=E.ally;if(A){const p=W3(A.x,A.y,-3),h=t-A.t<.5;for(let i=0;i<3;i++)body('ball',at(p,(i-1)*1.5,2.3),rt,.26,.26,.62,i<A.hp?h?[2.8,.3,.1]:G0:[.10,.10,.10],i<A.hp?6:2);if(h){const f=1-(t-A.t)/.5;put(p,p,4*f,[2.4*f,1.1*f,.3*f],0);lamp(p,[1,.5,.15],3*f,12);}}
}};

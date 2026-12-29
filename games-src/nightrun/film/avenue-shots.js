// The enemy's shots of the flight in the avenue, ?shots=2 (rules: parts/enemies/volley.js). Called by avenue-game.js with its own tools, so everything here is a body or a light in the ONE street: same camera, same depth, same haze.
// loading (.4 s at the nose) | flash | straight bolt along its line, thin trail back to who fired | light on hull, road, walls, mirror | sparks and a glowing mark on a wall
window.AVSHOTS={on:()=>!!(window.VOL&&VOL.yes),
 // one more surface for the things of the street: hot heart, reserved pink skin, k = what the haze leaves of it
 pf:s=>{const a='else{vec3 K=normalize(vec3(-.58,.72,.38));e=vec3(.20,.23,.28)';if(!s.includes(a))throw Error('avenue-shots: text not found');return s.replace(a,'else if(t==5){e=mix(c,vec3(7.,5.2,5.6)*vec3(1.,k,k),smoothstep(.62,.93,f)*smoothstep(.0,.35,k))*k;}else if(t==6)e=c*k;'+a);},
 gather({t,S,HF,M,MZ,W3,put,lamp,body,add,sub,air,hulls,FILM,hsh,me}){
  const PK=[3.6,.07,.52],eye=S.v.eye,hz=p=>Math.exp(-Math.max(0,Math.hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])-30)*.009),mul=(c,k)=>c.map(v=>v*k);
  // where the nose of a foe is drawn, now
  const nose=e=>{const x=(e.y-270)*M,z=-e.x*MZ;let b=null,d=4;for(const a of hulls){if(a.a.me||a.brk)continue;const l=Math.hypot(a.p[0]-x,a.p[2]-z);if(l<d){d=l;b=a;}}const n=W3(e.x-VOL.nose(e),e.y);return b?[b.p[0]+(n[0]-x),b.p[1]+.1,b.p[2]+(n[2]-z)]:n;};
  const ray=(a,b,r,c,k)=>{const d=sub(b,a),l=Math.hypot(...d);if(l>.05)body('ball',add(a,d,.5),mul(d,1/l),r,r,l/2,c,6,0,k);};
  const u2=S.W<S.H?1.6:1;   // a phone is small: the warning is drawn larger there
  for(const q of VOL.q){if(q.i||!q.e)continue;const k=Math.min(1,Math.max(0,(t-q.t0)/VOL.TELL)),p=nose(q.e),h=hz(p);put(p,p,(.5+1.5*k)*(1+.12*Math.sin(t*70)),mul(PK,(.12+.5*k*k)*h),0);put(p,p,.25+.45*k,[5*k*h,3.4*k*h,3.8*k*h],0);
   for(let i=0;i<7;i++){const g=hsh(i,q.id)*6.283,r=(1-((k*1.6+hsh(i,3))%1))*2.6,w=[p[0]+Math.cos(g)*r,p[1]+Math.sin(g)*r*.7,p[2]+.3];put(w,add(p,sub(w,p),.72),.05,mul(PK,.55*k*h),3);}lamp(p,[1,.08,.22],1.6*k,5);}
  for(const f of VOL.flash){const a=t-f.t;if(a<0||a>.13)continue;const p=W3(f.x,f.y),k=1-a/.13,h=hz(p);put(p,p,2.6*k,mul(PK,.6*k*h),0);put(p,p,1.*k,[6*k*h,5*k*h,5*k*h],0);for(const[x,y]of[[1,0],[0,1]])put([p[0]-x*2.2*k,p[1]-y*1.6*k,p[2]],[p[0]+x*2.2*k,p[1]+y*1.6*k,p[2]],.09,mul(PK,.9*k*h),3);lamp(p,[1,.12,.25],3.2*k,8);}
  for(const b of S.env.G.eb){if(!b.vol||b.dead)continue;const o=b.out?Math.max(0,1-(t-b.out)/VOL.GONE):1,u=VOL.tail(b),p=W3(b.x,b.y),q=W3(...u),d=sub(p,q),l=Math.hypot(...d);if(o<=0)continue;const e=!b.out&&me&&VOL.lands(b),n=l>.02?mul(d,1/l):[0,0,1],h=hz(p)*o*o*(e?1:.42),r=(e?.36:.25)*(.4+.6*o);
   {const z=S.v.fw,w=add(add(p,q,1).map(v=>v/2),z,.9);body('ball',w,n,r*1.9,r*1.9,l/2+r*2.1,[.003,.003,.005],6,0,1);}   // a black shell behind it: before signs and brake lights the red keeps an edge
   body('ball',add(p,n,-Math.min(l*.2,.6)),n,r*1.15,r*1.15,Math.max(Math.min(l*.2,.6),r*1.2),PK,5,0,h);body('ball',add(q,d,.5),n,r*.5,r*.5,Math.max(l/2,r*.55),PK,5,0,h);   // head and tail: one sees which way it flies
   put(add(p,n,-r),add(p,n,-r),1.05,mul(PK,.26*h),0);
   const s=W3(b.x0,b.y0),age=t-b.t0;if(!b.out)ray(s,q,.04*u2,[1.5,.34,.6],(e?.9:.7)*(.5+.5*Math.exp(-age*1.4))*hz(p));   // its way so far, back to the nose that fired it
   // on its way to me: one red line from its head to the place on my hull where it ends, like the beam of a sight. Move aside and it is gone, the shot itself turns pale
   if(e){const w=add(W3(...e),[0,.35,0]),f=hz(p);ray(p,w,.055*u2,[2.6,.012,.05],(.8+.2*Math.sin(t*30))*f);put(w,w,.42*u2,[2.6,.10,.16],0);lamp(w,[1,.05,.1],.8,2.2);}
   lamp(p,[1,.07,.20],1.0*o,4.2);if(AVENUE.log)AVENUE.log.push({b,p,q});}
  for(const w of VOL.walls){const a=t-w.t;if(a<0||a>1.2)continue;const s=Math.sign(w.y-270),x=s*16.2,k=(Math.abs(x)-Math.abs((w.y-270)*M))/Math.max(.2,Math.abs(w.vy*M)),p=[x,HF,-(w.x+w.vx*k)*MZ+air*a],h=hz(p);if(p[2]>eye[2]-2)continue;
   if(a<.12)put(p,p,2.2*(1-a/.12),mul(PK,.7*h),0);put(p,p,.55,[2.6*h*Math.exp(-a*3),.5*h*Math.exp(-a*3),.12*h*Math.exp(-a*3)],0);lamp(p,[1,.35,.2],2*Math.exp(-a*8),6);
   for(const q of FILM.sparks({n:26,at:[0,0,0],vel:[-s*5,2,4],out:[-s*.8,.5,.2],power:.9,scale:1,scrape:.04,seed:w.x|0},a,1/26)){const c=FILM.heatColor(q[6]);put(add(p,[q[0],q[1],q[2]]),add(p,[q[3],q[4],q[5]]),.035+.03*q[7],mul(c,.42*h),3);}}
  // my lamp: light on the road before my ship
  if(me)for(let k=0;k<4;k++)lamp([me[0],me[1],me[2]-7-6*k],[.42,.62,1],.34-.06*k,3+1.6*k);}};

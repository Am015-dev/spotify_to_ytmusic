// The enemy's shots of the flight in the avenue, ?shots=2 (rules: parts/enemies/volley.js). Called by avenue-game.js with its own tools, so everything here is a body or a light in the ONE street: same camera, same depth, same haze.
// loading (.4 s at the nose) | flash at the barrel | straight bolt from the barrel as it is drawn to the place that counts | the gap to fly through, green, while one of several shots will hit me | light on hull, road, walls, mirror | sparks and a glowing mark on a wall
window.AVSHOTS={on:()=>!!(window.VOL&&VOL.yes),
 // one more surface for the things of the street: hot heart, reserved pink skin, k = what the haze leaves of it; 8 = dark steel in the light of the signs, c = a band of light round its middle
 pf:s=>{const a='else{vec3 K=normalize(vec3(-.58,.72,.38));e=vec3(.20,.23,.28)';if(!s.includes(a))throw Error('avenue-shots: text not found');return s.replace(a,'else if(t==5){e=mix(c,vec3(7.,5.2,5.6)*vec3(1.,k,k),smoothstep(.62,.93,f)*smoothstep(.0,.35,k))*k;}else if(t==6)e=c*k*mix(.5,1.12,f);else if(t==8){vec3 K=normalize(vec3(-.58,.72,.38));vec2 q=floor(L.xy*9.+L.z*7.);float g=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5),bd=smoothstep(.16,.09,abs(L.z));vec3 F=texture(FLD,vec2((W.x+20.)/40.,(10.-W.z)/90.)).rgb;e=vec3(.085,.088,.098)*(.75+.5*g)*(.22+1.9*max(dot(n,K),0.)+F*F*3.+(RA*max(-n.x,0.)+RB*max(n.x,0.))*1.5+vec3(1.,.5,.2)*max(-n.y,0.)*.35)+vec3(.8,.9,1.)*pow(max(dot(reflect(-V,n),K),0.),22.)*.45+(RA*max(-n.x,0.)+RB*max(n.x,0.))*pow(1.-f,3.)*.5;e=mix(e,c*(.25+1.*f),bd*k);}'+a);},
 gather({t,S,HF,M,MZ,W3,put,lamp,body,add,sub,air,hulls,FILM,hsh,me}){
  const PK=[3.6,.07,.52],eye=S.v.eye,hz=p=>Math.exp(-Math.max(0,Math.hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])-30)*.009),mul=(c,k)=>c.map(v=>v*k);
  // where the nose of a foe is drawn, now (a boss whose hull lies across the street fires from the place the rules name)
  const nose=e=>{const a=hulls.find(a=>a.a.src===e&&!a.a.part&&!a.brk&&(e.type!=='boss'||a.m.jet));return a?[0,1,2].map(k=>a.p[k]+a.M[k]*a.m.box[0]*a.z*.48):W3(e.x-VOL.nose(e),e.y);};
  const u2=S.W<S.H?1.6:1;   // a phone is small: the warning is drawn larger there
  for(const q of VOL.q){if(q.i||!q.e)continue;const k=Math.min(1,Math.max(0,(t-q.t0)/VOL.TELL)),p=nose(q.e),h=hz(p);put(p,p,(.5+1.5*k)*(1+.12*Math.sin(t*70)),mul(PK,(.12+.5*k*k)*h),0);put(p,p,.25+.45*k,[5*k*h,3.4*k*h,3.8*k*h],0);
   for(let i=0;i<7;i++){const g=hsh(i,q.id)*6.283,r=(1-((k*1.6+hsh(i,3))%1))*2.6,w=[p[0]+Math.cos(g)*r,p[1]+Math.sin(g)*r*.7,p[2]+.3];put(w,add(p,sub(w,p),.72),.05,mul(PK,.55*k*h),3);}lamp(p,[1,.08,.22],1.6*k,5);}
  for(const f of VOL.flash){const a=t-f.t;if(a<0||a>.13)continue;const p=VOL.q.length||S.env.G.en.includes(f.e)?nose(f.e):W3(f.x,f.y),k=1-a/.13,h=hz(p);put(p,p,2.6*k,mul(PK,.6*k*h),0);put(p,p,1.*k,[6*k*h,5*k*h,5*k*h],0);for(const[x,y]of[[1,0],[0,1]])put([p[0]-x*2.2*k,p[1]-y*1.6*k,p[2]],[p[0]+x*2.2*k,p[1]+y*1.6*k,p[2]],.09,mul(PK,.9*k*h),3);lamp(p,[1,.12,.25],3.2*k,8);}
  const X=S.env.P,G=S.env.G;for(const b of G.eb){if(!b.vol||b.dead)continue;
   // the rules fire from the level of the field, the ship is drawn a little above or beside it: the bolt leaves the drawn barrel and comes down to the true line on its way to me, still in one straight line
   if(!b.o){const v=t-b.t0<.1&&G.en.includes(b.src)?sub(nose(b.src),W3(b.x0,b.y0)):[0,0,0],l=Math.hypot(...v);b.o=l>22?mul(v,22/l):v;}const from=(x,y)=>add(W3(x,y),b.o,Math.max(0,Math.min(1,(x-X.x-100)/Math.max(b.x0-X.x-100,1))));
   const o=b.out?Math.max(0,1-(t-b.out)/VOL.GONE):1,u=VOL.tail(b),p=from(b.x,b.y),q=from(...u),d=sub(p,q),l=Math.hypot(...d);if(o<=0)continue;const e=!b.out&&me&&VOL.lands(b),n=l>.02?mul(d,1/l):[0,0,1],h=hz(p)*o*o*(e?1:.42),r=(e?.36:.25)*(.4+.6*o);
   body('ball',add(p,n,-Math.min(l*.2,.6)),n,r*1.15,r*1.15,Math.max(Math.min(l*.2,.6),r*1.2),PK,5,0,h);body('ball',add(q,d,.5),n,r*.5,r*.5,Math.max(l/2,r*.55),PK,5,0,h);   // head and tail: one sees which way it flies
   put(add(p,n,-r),add(p,n,-r),1.05,mul(PK,.26*h),0);
   // on its way to me: red light on the place of my hull where it ends. Move aside and it is gone, the shot itself turns pale. (A red line all the way to me was taken for a beam nobody fired)
   if(e){const w=add(W3(...e),[0,.35,0]);put(w,w,.42*u2,[2.6,.10,.16],0);lamp(w,[1,.05,.1],.8,2.2);}
   lamp(p,[1,.07,.20],1.0*o,4.2);if(AVENUE.log)AVENUE.log.push({b,p,q});}
  // the gap: where the shots in the air cross my place, the nearest room for my whole hull; two green arrows lie in it as long as one of them will hit me
  const C=G.eb.filter(b=>b.vol&&!b.dead&&!b.out&&b.vx<0&&b.x>X.x).map(b=>b.y+b.vy*(b.x-X.x)/-b.vx).filter(y=>y>40&&y<500),E=window.EVS;
  if(me&&C.length>1&&!(E&&E.k)&&G.eb.some(b=>b.vol&&!b.dead&&!b.out&&VOL.lands(b))){const y=[40-62,...C.sort((a,b)=>a-b),500+62],R=62*VOL.k()+VOL.R;let g=null;for(let i=1;i<y.length;i++)if(y[i]-y[i-1]>=2*R){const m=Math.max(y[i-1]+R,Math.min(y[i]-R,X.y));if(g===null||Math.abs(m-X.y)<Math.abs(g-X.y))g=m;}
   if(g!==null&&Math.abs(g-X.y)>4){const c=mul([.10,2.3,.55],.6+.25*Math.sin(t*9));for(const x of[70,96])for(const s of[-1,1])put(W3(X.x+x,g+s*26,-.6),W3(X.x+x+16,g,-.6),.10*u2,c,2);lamp(W3(X.x+60,g),[.2,1,.45],.5,6);}}
  for(const w of VOL.walls){const a=t-w.t;if(a<0||a>1.2)continue;const s=Math.sign(w.y-270),x=s*16.2,k=(Math.abs(x)-Math.abs((w.y-270)*M))/Math.max(.2,Math.abs(w.vy*M)),p=[x,HF,-(w.x+w.vx*k)*MZ+air*a],h=hz(p);if(p[2]>eye[2]-2)continue;
   if(a<.12)put(p,p,2.2*(1-a/.12),mul(PK,.7*h),0);put(p,p,.55,[2.6*h*Math.exp(-a*3),.5*h*Math.exp(-a*3),.12*h*Math.exp(-a*3)],0);lamp(p,[1,.35,.2],2*Math.exp(-a*8),6);
   for(const q of FILM.sparks({n:26,at:[0,0,0],vel:[-s*5,2,4],out:[-s*.8,.5,.2],power:.9,scale:1,scrape:.04,seed:w.x|0},a,1/26)){const c=FILM.heatColor(q[6]);put(add(p,[q[0],q[1],q[2]]),add(p,[q[3],q[4],q[5]]),.035+.03*q[7],mul(c,.42*h),3);}}
  // my lamp: light on the road before my ship
  if(me)for(let k=0;k<4;k++)lamp([me[0],me[1],me[2]-7-6*k],[.42,.62,1],.34-.06*k,3+1.6*k);}};

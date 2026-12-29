// The clean stage of the street on foot: ?shot=1 (with street=new&sky=avenue). Big calm shapes in TWO colours a stretch, one warm light, haze between the depths.
//   It puts its own build(), car() and shaders in the place of avenue-street-world.js and avenue-street-glsl.js; loaded after both, before avenue-street.js. Without shot=1 nothing changes.
// a box is the same 20 numbers as there, but its colour is [value 0..1, share of the warm colour 0..1, 0]: the two colours themselves come from STRETCH, for every point by its stretch.
// kinds here: 0 thing, 1 house (p0 = 1: dark panes on a wide grid), 2 lit window, 3 sign, 4 lamp, 5 shutter, 11 far house (p0 share lit)
(function(){
const Q=new URLSearchParams(location.search);if(Q.get('shot')!=='1'||Q.get('street')!=='new'||Q.get('sky')!=='avenue')return;
const PL0=STREETPLACE,GS=STREETGLSL,{HW,FP,BK,FK,LANE,WORDS}=PL0;
// one line a stretch: cold, warm, haze (linear light), at most two words
const STRETCH=[
 {co:[.10,.36,1.0],wa:[1,.42,.08],hz:[.010,.050,.130],w:['HOTEL','BAR']},
 {co:[.17,.20,.40],wa:[1,.13,.05],hz:[.085,.008,.012],w:['GARAGE']},
 {co:[.16,.22,1.0],wa:[1,.16,.46],hz:[.030,.030,.140],w:['KINO','RADIO']},
 {co:[.50,.20,.07],wa:[1,.50,.10],hz:[.120,.045,.010],w:['NUDELN']},
 {co:[.05,.62,.55],wa:[.86,1,.80],hz:[.008,.085,.075],w:['APOTHEKE']},
 {co:[.09,.44,.22],wa:[.90,1,.78],hz:[.010,.060,.030],w:['STATION','GLEIS 4']}];
const mix=(a,b,k)=>a+(b-a)*k,mx=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),clamp=(v,a,b)=>v<a?a:v>b?b:v;
let PP=[0],FIRE=null;
const at=x=>{let i=0;PP.forEach((p,k)=>{if(x>=p)i=k;});const a=STRETCH[i],b=STRETCH[Math.min(i+1,5)],n=PP[i+1],k=n===undefined?0:clamp((x-n+6)/6,0,1);return{co:mx(a.co,b.co,k),wa:mx(a.wa,b.wa,k),hz:mx(a.hz,b.hz,k)};};
// called once a picture: all light, haze and signs take their two colours from here; the fire is drawn here too
function light(U,cx,spr){const c=at(cx);U.CO=c.co;U.WA=c.wa;U.HZ=c.hz;U.TINT=c.co.map(v=>v*.8+.06);U.AM=c.co.map(v=>v*.085+.012);U.KC=c.co.map((v,i)=>mix(v*.75+.25,c.wa[i]*.8+.2,.26)*2.0);
 if(FIRE&&Math.abs(FIRE.x-cx)<40){const T=U.T,f=FIRE,fr=x=>x-Math.floor(x);
  for(let i=0;i<12;i++){const u=fr(T*.16+i/12);spr([f.x+u*u*2.6+.2*Math.sin(i*3+T),f.y+1.5+u*6.5,f.z-.3],0,.55+u*2.0,[.020+.10*(1-u)*(1-u),.012+.03*(1-u)*(1-u),.014],2,.3+i*.11);}
  for(let i=0;i<9;i++){const q=(i-4)/4,H=(2.5-1.5*Math.abs(q))*(.75+.25*Math.sin(T*(5+i%3)+i*2.1)),x0=f.x+q*1.0,z=f.z+(i%3-1)*.35;for(let k=0;k<7;k++){const u=k/6,w=(.40-.10*Math.abs(q))*Math.pow(1-u,.8)+.05;spr([x0*1+(f.x-x0)*.35*u+.16*u*Math.sin(T*8-u*5+i*1.7),f.y-.15+H*u,z],0,w*1.5,[2.3*(1-.5*u),1.0*(1-u)*(1-u)+.04,.34*Math.pow(1-u,4)],0);}}   // nine tongues, each seven soft lights that get smaller
  for(let i=0;i<12;i++){const u=fr(T*.55+i*.377),x=f.x+(fr(i*.53)-.5)*1.4+u*u*1.8+.15*Math.sin(T*5+i),y=f.y+.5+u*3.2;spr([x,y,f.z],[x+.05,y+.09,f.z],.012,[5*(1-u),1.8*(1-u),.3*(1-u)],1);}
  spr([f.x,f.y+.6,f.z+.3],0,3.4,[.30,.105,.02].map(v=>v*(.9+.1*Math.sin(T*13)+.08*Math.sin(T*29))),0);}}
function build(s,o){let sd=77;const r=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;let v=sd;v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return(v>>>0)/4294967296;},R=(a,b)=>a+(b-a)*r();
 const out=[],lamps=[],cars=[],P=o.places.map(v=>v/s),L=o.len/s,G=[],E=i=>i<5?P[i+1]:L+26;PP=P;
 const b=(x,y,z,k,sx,sy,sz,v,w=0,g=0,p=[0,0,0,0],ty=0,ro=.7)=>out.push(x,y+sy/2,z,k,sx,sy,sz,r(),v,w,0,g,p[0],p[1]||0,p[2]||0,p[3]||0,ty,0,ro,0);
 const lamp=(x,y,z,c,p)=>lamps.push({x,y,z,c,p});
 const wa=x=>at(x).wa,co=x=>at(x).co;
 const sign=(x,y,z,w,up)=>{const n=w.length,h=.5,wd=up?h+.12:h*.66*n+.4,ht=up?n*h*.92+.2:h+.1;b(x,y,z,3,wd,ht,.14,.03,1,3.2,[WORDS.indexOf(w),up?1:0,n,0]);b(x,y+ht*.5,z-.35,0,up?.06:wd*.7,.06,.6,.05);lamp(x,y+ht/2,z+.6,wa(x),5);};
 const post=(x,z,d)=>{b(x,0,z,0,.22,.45,.22,.05);b(x,.45,z,0,.10,4.5,.10,.05);b(x,4.9,z+d*.7,0,.08,.08,1.5,.05);b(x,4.80,z+d*1.3,0,.34,.10,.66,.04);b(x,4.76,z+d*1.3,4,.24,.05,.54,1,1,9);lamp(x,4.7,z+d*1.4,wa(x),17);};
 // one house: a calm mass, a plinth, a roof edge, now and then one deep lit window, one warm door
 const pane=(x,y,z,w,h)=>{b(x,y,z+.03,2,w,h,.06,1,1,1.15);for(const q of[-1,1])b(x+q*(w/2+.10),y-.1,z+.14,0,.20,h+.2,.42,.34);b(x,y+h,z+.16,0,w+.4,.22,.46,.36);b(x,y-.22,z+.2,0,w+.5,.20,.56,.46);lamp(x,y+h/2,z+1,wa(x),6);};
 const house=(x0,x1,i,n)=>{const w=x1-x0,x=(x0+x1)/2,set=[0,1.1,.35,.8][n%4],h=[17,25,14,30][(n*3+i)%4]+R(-1,2),z=HW-set,v=[.40,.28,.46,.33][(n+i)%4];b(x,0,z-5,1,w-.05,h,10,v,0,0,[1]);b(x,0,z-4.85,0,w+.02,1.0,10,v*.62);b(x,3.9,z-4.8,0,w+.02,.30,10,v*1.25);b(x,h,z-4.7,0,w+.25,.55,10.2,v*1.2);
  if(n%2===0)pane(x-w*.2,5.4,z,1.7,2.2);else pane(x+w*.22,8.8,z,1.7,2.2);
  // the ground floor: a wide lit front one sees people against, or a closed shutter, set deep in a heavy frame
  {const q=x-w*.16,lit=n%2===0,W2=Math.min(4.6,w*.42);b(q,.55,z+.03,lit?2:5,W2,2.35,.06,lit?1:.34,lit?1:0,lit?.95:0);for(const e of[-1,1])b(q+e*(W2/2+.16),0,z+.22,0,.32,3.0,.55,v*.9);b(q,2.9,z+.28,0,W2+.9,.34,.72,v*1.1);b(q,0,z+.22,0,W2+.3,.55,.5,v*.75);if(lit)for(const e of[-1,1])lamp(q+e*W2*.28,1.6,z+1.1,wa(q),17.5);}
  if(n%3===0){const d=x+w*.30;b(d,0,z+.03,4,1.25,2.5,.05,1,1,1.5);for(const q of[-1,1])b(d+q*.78,0,z+.2,0,.28,2.75,.5,v*.8);b(d,2.7,z+.45,0,2.1,.16,1.1,v*.9);b(d,0,z+.4,0,1.7,.14,.8,v*1.1);lamp(d,1.6,z+1.2,wa(d),14);}};
 let N=0;const row=(a,e,i)=>{const w=e-a;if(w<2)return;const n=Math.max(1,Math.round(w/13));for(let k=0;k<n;k++)house(a+w*k/n,a+w*(k+1)/n,i,N++);};
 // a side street: three depths of plain outlines, paler with the distance, and one strong light at its end
 const gap=(x,w)=>{[[-19,14],[-36,19],[-58,27]].forEach(([z,h],k)=>{for(const q of[-1,1])b(x+q*(w/2+4+(k===1?-.5:.2)),0,z-7,11,8,h+R(0,6),14+k*4,.34-.05*k,0,0,[.05,k]);});b(x-5,0,-96,11,22,40,8,.22,0,0,[.10,5]);b(x+.5,1.0,-88,4,5.5,3.6,.2,1,1,5);lamp(x,3.2,-17,wa(x),46);lamp(x,5,-60,wa(x),60);cars.push({x:x-1.6,z:HW-9,k:0,c:0,side:1});};
 row(-34,P[0],0);
 P.forEach((x0,i)=>{const x1=E(i),gw=i===4?11:7.4,gx=x0+(x1-x0)*(i===0?.60:i===2?.42:.55),K=STRETCH[i];G.push([gx,gw]);gap(gx,gw);row(x0,gx-gw/2,i);row(gx+gw/2,x1,i);
  sign(gx-gw/2-1.1,5.2,HW+.75,K.w[0],K.w[0].length<7);if(K.w[1])sign(gx+gw/2+3.4,3.2,HW+.35,K.w[1],false);
  for(const q of[.22,.80]){const x=x0+(x1-x0)*q;if(Math.abs(x-gx)>gw/2)post(x,FP-.45,1);}});
 row(L+26,L+66,5);
 // the near side of the street: dark outlines far behind the camera's back, so that the street has two sides in the depth
 for(let x=-30,i=0;x<L+60;i++){const w=R(11,17);b(x+w/2,0,16+(i%3)*1.2,11,w,R(11,22),12,.13,0,0,[.22,i]);x+=w+(i%3===1?6:.4);}
 for(let x=-22;x<L+34;x+=6)for(const[z,v]of[[BK-.15,.62],[FP-.15,.5],[FK+.15,.5]])b(x+3,-.14,z,0,5.97,.16,.30,v);
 // black shapes that pass at the edge of the picture: a post, then a low railing
 for(let x=6,i=0;x<o.goal/s;x+=13,i++){b(x,0,3.75,0,.17,4.6,.17,.02);b(x,4.5,3.2,0,.08,.08,1.2,.02,0,0,undefined,0,2);b(x,4.42,2.7,0,.36,.10,.62,.02,0,0,undefined,0,2);b(x,4.38,2.7,4,.26,.05,.5,1,1,9,undefined,0,2);lamp(x,4.3,2.5,wa(x),17);   // these lamps own the light on the lane: a cone, a pool
  if(i%3!==2){for(let q=1;q<6;q++)b(x+q*2.1,0,3.75,0,.06,.92,.06,.015);b(x+6.4,.90,3.75,0,11.2,.07,.09,.03);b(x+6.4,.46,3.75,0,11.2,.045,.05,.015);}else cars.push({x:x+6,z:5.3,yaw:0,k:i%2?2:0,c:0,park:1});}
 // the first fight has its lamp: a burning car at the kerb
 {const x=P[0]+14;FIRE={x:x+1.35,y:.95,z:-4.35};cars.push({x,z:-4.45,yaw:.22,k:0,c:0,park:1});lamp(x+1.2,1.7,-3.5,[1,.40,.08],95);lamp(x+1.2,2.4,-8,[1,.40,.08],80);}
 // what one has to jump: same place and size as ever (avenue-street-world.js), striped warm and pale
 const BAR=o.lean/s;for(const q of o.bars){const x=q/s,X=z=>x-(((z+LANE)/(2*LANE))-.5)*BAR,an=Math.atan2(BAR,2*LANE),n=9;for(const z of[-LANE-.35,-.8,.8,LANE+.35]){for(const d of[-1,1])b(X(z)+d*.17,0,z,0,.06,.80,.06,.10,0,0,undefined,-an);b(X(z),.40,z,0,.42,.05,.05,.10,0,0,undefined,-an);}
  for(const[y,h]of[[.56,.20],[.24,.14]])for(let k=0;k<n;k++){const z=((k+.5)/n-.5)*(2*LANE+1);b(X(z),y,z,0,.055,h,(2*LANE+1)/n/Math.cos(an)+.004,k%2?.62:1,k%2?1:.12,0,undefined,-an);}
  for(const z of[-LANE-.35,LANE+.35]){b(X(z),.80,z,0,.12,.05,.12,.05);b(X(z),.85,z,4,.13,.13,.13,1,1,8);lamp(X(z),1.0,z,wa(x),2.6);}}
 // the goal: the gatehouse with a lit frame; its door is moved by avenue-street.js
 {const x=o.goal/s,z=-2.62;for(const q of[-1,1]){b(x+q*1.55,0,z,0,1.15,3.3,1.15,.55);b(x+q*1.02,0,z+.60,4,.07,2.55,.05,1,1,5);b(x+q*2.05,0,z+.35,0,.5,1.0,1.9,.45);lamp(x+q*1.05,1.7,z+1.2,wa(x),5);}b(x,2.55,z,0,2.0,.75,1.15,.55);b(x,3.3,z,0,4.7,.22,1.7,.7);b(x,2.52,z+.60,4,2.1,.07,.05,1,1,5);sign(x,2.68,z+.72,'STATION');b(x,0,z-.52,0,1.95,2.55,.06,.8,1);b(x,0,z+.62,0,2.0,.05,.4,.7);}
 for(let i=0;i<out.length;i++)if(!isFinite(out[i]))throw Error('street set: a box without a place ('+Math.floor(i/20)+')');
 return{box:new Float32Array(out),n:out.length/20,lamps,cars,gaps:G,P,L,words:WORDS,own:1,lanes:[[-7.95,-6.2,24,2]]};}   // lanes: z, speed, distance, seed; the near lane is free, there stands the burning car
/* ---------- a car: two smooth skins (body, cabin), round wheels, lamps. Point: pos nrm | part as in avenue-street-world.js ---------- */
function car(k){const o=[],van=k===2,UP=.14,V=(p,n,m)=>o.push(p[0],p[1]+UP,p[2],n[0],n[1],n[2],m),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},sp=(a,e)=>{const c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.pow(Math.abs(c),2/e),Math.sign(s)*Math.pow(Math.abs(s),2/e)];};
 // a skin f(u, v) as a grid; normals from its own slope, so it is smooth everywhere
 const skin=(f,nu,nv,part,us)=>{const nr=(u,v)=>{const e=.004,a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e),p=a.map((q,i)=>q-b[i]),q=c.map((w,i)=>w-d[i]),m=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=Math.hypot(...m)||1,z=f(u,v),out=m[0]*z[0]*.3+m[1]*(z[1]-.7)+m[2]*z[2]<0?-1:1;return m.map(w=>w/l*out);};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=[us?us[i]:i/nu,us?us[i+1]:(i+1)/nu],v=[j/nv,(j+1)/nv];for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])V(f(u[a],v[b]),nr(clamp(u[a],.004,.996),v[b]),part(i,j));}};
 const top=van?x=>mix(1.05,2.08,1-ss(1.05,1.95,x))-.10*ss(-1.9,-2.35,x):x=>.90+.05*ss(.4,-1.6,x)-.12*ss(1.1,2.3,x),HL=van?2.42:2.30,W2=van?.96:.91;
 skin((u,v)=>{const t=u*2-1,e=Math.pow(Math.max(1-Math.pow(Math.abs(t),van?9:7),0),.16),x=t*HL,[c,s]=sp(v*2*Math.PI,4.6),y1=top(x),y0=.24+.10*ss(1.5,2.3,Math.abs(x)),ym=(y0+y1)/2,h=(y1-y0)/2;return[x,ym+s*h*(.55+.45*e),c*W2*(.72+.28*e)*(1-.07*Math.max(s,0)*(van?1:.4))];},26,24,()=>0);
 for(const q of[-1,1]){const n=16,x=q*(HL-.012);for(let i=0;i<n;i++){const y1=top(q*HL),ym=(.34+y1)/2,h=(y1-.34)/2*.55,g=a=>{const[c,s]=sp(a,4.6);return[x,ym+s*h,c*W2*.72];};V([x,ym,0],[q,0,0],0);V(g(i/n*6.2832),[q,0,0],0);V(g((i+1)/n*6.2832),[q,0,0],0);}}
 if(!van){const f=(h,v)=>{const a=v*2*Math.PI,[c,s]=sp(a,5),k=Math.min(h/.7,1),rf=Math.max((h-.7)/.3,0),y=.88+.52*Math.sin(k*1.5708*.86)/Math.sin(1.5708*.86)+.045*Math.sin(rf*1.5708),x0=mix(-1.72,-1.02,k),x1=mix(1.12,.30,k),w=mix(.83,.62,k),z=1-rf*.985;return[(x0+x1)/2+c*(x1-x0)/2*z,y,s*w*z];};skin(f,6,24,i=>i===1||i===2?1:0,[0,.10,.36,.62,.70,.86,1]);}
 const B=(x,y,z,a,b,c,m)=>{for(const[N,u,v]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V([x+a*(N[0]+u[0]*i+v[0]*j),y+b*(N[1]+u[1]*i+v[1]*j),z+c*(N[2]+u[2]*i+v[2]*j)],N,m);};
 for(const x of[-1.42,1.40])for(const s of[-1,1]){const n=20,ry=.33,z1=s*(W2+.005),z0=s*(W2-.24),p=(a,q,z)=>[x+Math.cos(a)*q,ry+Math.sin(a)*q,z];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[Math.cos(a),Math.sin(a),0],C=[Math.cos(b),Math.sin(b),0];for(const[q,m]of[[p(a,ry,z0),A],[p(b,ry,z0),C],[p(b,ry,z1),C],[p(a,ry,z0),A],[p(b,ry,z1),C],[p(a,ry,z1),A]])V(q,m,2);for(const q of[p(a,ry,z1),p(b,ry,z1),[x,ry,z1]])V(q,[0,0,s],2);for(const q of[p(a,.21,z1+s*.012),p(b,.21,z1+s*.012),[x,ry,z1+s*.02]])V(q,[0,0,s],7);}}
 for(const s of[-1,1]){B(HL-.04,.66,s*.58,.05,.055,.17,4);B(-HL+.035,.76,s*.60,.05,.035,.19,3);B(van?1.35:.98,van?1.25:.98,s*(W2+.05),.07,.055,.06,6);}if(k===1)B(-.35,1.50,0,.12,.07,.28,5);
 return new Float32Array(o);}
/* ---------- shaders: the old light, shadow and lamps, a painted surface ---------- */
const cut=(t,a,e)=>{const i=t.indexOf(a),j=e?t.indexOf(e,i):t.length;if(i<0||j<0)throw Error('street set: text of avenue-street-glsl.js has changed: '+a);return t.slice(i,j);},head=(t,a)=>t.slice(0,t.length-cut(t,a).length),sub=(t,a,b)=>{if(!t.includes(a))throw Error('street set: text of avenue-street-glsl.js has changed: '+a);return t.replace(a,()=>b);};
const TWO=`uniform vec3 CO,WA,HZ;
// haze: cold near, warm far down the street, thicker low down
vec3 haze(vec3 c,vec3 P){vec3 v=P-eye;float d=length(v),y=max(P.y,0.),a=1.-exp(-max(d-7.,0.)*.023*(.55+.65*exp(-y*.10)));float e=max(dot(v/d,normalize(vec3(1.,.035,-.16))),0.);vec3 h=HZ*(1.-.35*smoothstep(6.,34.,y))+WA*smoothstep(12.,75.,d)*(.07*exp(-y*.13)+.22*pow(e,14.)+.95*pow(e,160.));return mix(c,h,a);}
// every lamp gives the ONE warm colour of the stretch one stands in, and only near itself: pools, not a glow over everything
vec3 pool(vec3 l,float k){float v=dot(l,vec3(.4,.4,.2));return WA*1.5*v*v/(v+k);}
vec3 two(vec2 c){return c.x*mix(mix(vec3(.55),CO,.72),mix(vec3(.75),WA,.8),c.y);}
// orange light on blue stone would be grey: a surface leans to that one of the two colours which lights it
vec3 lean(vec3 c,vec3 D){float a=dot(D,normalize(WA)),b=dot(D,normalize(CO)),t=smoothstep(.40,.66,a/(a+b+1e-4));float v=dot(c,vec3(.30,.45,.25));return mix(c,v*mix(vec3(.6),WA,.72)*1.35,t*.85);}
`;
const BOXF=head(GS.BOXF,'in vec3 P,L,Nn;')+TWO+`in vec3 P,L,Nn;flat in vec3 Ln,S;flat in vec4 col,X,K;out vec4 o;uniform sampler2D WD;uniform float flip,low;
`+cut(GS.BOXF,'float word(','\nvoid main')+`
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),N=normalize(Nn);int k=int(K.x+.5);vec3 an=abs(Ln);vec2 uv=an.z>.5?vec2(L.x*sign(Ln.z),L.y):an.x>.5?vec2(-L.z*sign(Ln.x),L.y):L.xz,sz=an.z>.5?S.xy:an.x>.5?S.zy:S.xz;vec2 e=sz*.5-abs(uv);float ed=min(e.x,e.y);vec3 c=two(col.xy),em=vec3(0);
 if(k==4){o=vec4(haze(mix(CO,WA,col.y)*col.a+col.a*.10,P),1);return;}
 if(k==2){vec2 u=uv/sz;float bar=max(smoothstep(.035,.02,abs(uv.x)),smoothstep(.035,.02,abs(uv.y-.35)));vec3 g=(WA+.10)*col.a*(.55+.55*smoothstep(-.5,.5,u.y))*(1.-.35*smoothstep(.1,.5,abs(u.x)));o=vec4(haze(mix(g,c*.02,bar),P),1);return;}
 if(k==3){float gl=0.,a=0.;if(Ln.z>.5){vec2 u=uv/sz+.5,m=X.y>.5?vec2(.06,.05/max(X.z,1.)):vec2(.18/max(X.z,2.),.13),w=(u-m)/(1.-2.*m);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)a=word(w,X.x,X.z,X.y>.5,gl);}em=(mix(WA,vec3(1),.25)*a+WA*gl*.4)*col.a*.8;c=vec3(.02);}
 if(k==11){vec2 g=vec2(uv.x,P.y)/vec2(2.6,3.4),f=abs(fract(g)-.5);if(an.y<.5&&max(f.x*1.1,f.y)<.27&&P.y>3.){float h=hash32(g+floor(K.y*90.),3u).x;em=WA*1.3*step(h,X.x);c*=.78;}}
 if(k==5){float y=fract(uv.y/.23);c*=.55+.55*smoothstep(0.,.5,y)*smoothstep(1.,.86,y);}
 if(k==1&&X.x>.5&&an.y<.5&&P.y>4.6){vec2 cs=vec2(3.3,3.7),f=(fract(vec2(uv.x,P.y-4.6)/cs)-.5)*cs,hf=vec2(.66,1.02);vec2 w=abs(f)-hf;float ou=max(w.x,w.y);
  if(ou<0.){vec3 tx=an.z>.5?vec3(sign(Ln.z),0,0):vec3(0,0,-sign(Ln.x)),d=-V;vec3 q=vec3(dot(d,tx),d.y,max(dot(d,-N),.04));vec2 t2=(hf*sign(q.xy)-f)/q.xy;float t=min(min(t2.x,t2.y),.34/q.z);vec2 h2=f+q.xy*t;
   if(t>=.34/q.z-1e-4){float fr=max(smoothstep(.045,.03,abs(h2.x)),max(smoothstep(.04,.03,abs(h2.y-.35)),smoothstep(.09,.07,min(hf.x-abs(h2.x),hf.y-abs(h2.y)))));c=mix(two(vec2(.05,0.)),c*.55,fr);em=(HZ*.9+CO*.012)*(1.-fr)*(.4+.6*smoothstep(-1.,1.,h2.y+h2.x*.6));}
   else c*=t2.y<t2.x?(q.y<0.?1.5:.22):.50;}
  else{float sill=step(abs(f.x),hf.x+.14)*step(-hf.y-.20,f.y)*step(f.y,-hf.y);c*=1.+.55*sill;c*=mix(1.,.55,step(abs(f.x),hf.x+.12)*step(-hf.y-.42,f.y)*step(f.y,-hf.y-.20)*(1.-(-hf.y-.20-f.y)/.22));}}
 vec3 D,Sp;lights(P,N,V,.6,.30,.6,D,Sp);
 // painted: one shade side, one light side, a slow change along the height
 float up=N.y*.5+.5,wall=smoothstep(-9.,-12.5,P.z)*smoothstep(-16.,-13.5,P.z);vec3 amb=CO*(.10+.16*up)+.018+CO*.10*smoothstep(-.2,.6,-N.x);
 D+=amb+pool(wallL(P.x,P.y,1.5),.25)*wall*(an.z>.5?.34:.22)+pool(groundL(P.x,P.z,2.),.2)*.20*exp(-max(P.y,0.)*.35)*(1.-wall)+pool(groundL(P.x,P.z,3.),.1)*.5*exp(-max(P.y,0.)*.10)*smoothstep(-14.,-18.,P.z);
 if(S.x>.07)c=lean(c,D);   // thin boards (what one has to jump) keep their stripes
 vec3 r=c*D*mix(1.12,.82,smoothstep(0.,16.,P.y))*mix(.6,1.,smoothstep(0.,.9,P.y+an.y));if(min(sz.x,sz.y)>.12)r*=1.+.55*smoothstep(.05,.0,ed)*smoothstep(30.,8.,length(eye-P));
 o=vec4(haze(min(r+em,vec3(24)),P),1);}`;
const CARF=head(GS.CARF,'in vec3 P,N,Q;')+TWO+`in vec3 P,N,Q;flat in vec4 col;flat in float m;flat in vec3 U3,W3;out vec4 o;uniform float flip;
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),n=normalize(N),em=vec3(0);vec3 q=vec3(Q.x,Q.y-.14,Q.z);bool van=col.a>32.,taxi=col.r>.5;float s=max(abs(n.z),0.),v=taxi?.55:.05+.7*dot(col.rgb,vec3(.33));vec3 c=two(vec2(v,taxi?.9:0.));float gls=0.,hi=0.;
 if(m<.5){float r=min(length(q.xy-vec2(1.40,.33)),length(q.xy-vec2(-1.42,.33)));if(q.y<.72&&s>.3)c*=mix(.04,1.,smoothstep(.385,.41,r));c*=mix(.25,1.,smoothstep(.26,.46,q.y));float j=min(abs(q.x-.92),min(abs(q.x+.12),abs(q.x+1.12)));if(s>.6&&q.y>.36)c*=mix(.45,1.,smoothstep(.006,.016,j));
  float ex=abs(q.x);if(ex>(van?2.2:2.06)){c*=mix(.18,1.,smoothstep(.03,.045,abs(q.y-.46)-.05));if(q.x<0.)c=mix(c,vec3(.34),step(abs(q.z),.25)*step(abs(q.y-.63),.055));}if(!van&&n.y>.6)c*=mix(.4,1.,smoothstep(.006,.018,min(abs(q.x-1.16),abs(q.x+1.76))))*mix(.5,1.,smoothstep(.006,.018,abs(abs(q.z)-.70)+step(ex,1.15)));
  if(van){float w=max(max(q.x-.95+(q.y-1.3)*.25,.25-q.x),max(1.22-q.y,q.y-1.80));gls=s>.55?step(w,0.):step(1.12,q.x)*step(1.18,q.y)*step(abs(q.z),.80);}
  hi=exp(-pow((n.y-.55)/.16,2.))*smoothstep(.15,.5,s)*(1.-gls);}
 else if(m<1.5){gls=1.;if(s>.5&&abs(q.x+.34+.0*q.y)<.045)gls=0.;}
 else if(m<2.5)c=vec3(.012);else if(m<3.5)em=vec3(1.,.07,.02)*(.5+3.2*smoothstep(.16,.0,abs(abs(q.z)-.60)));else if(m<4.5)em=mix(WA,vec3(1),.55)*7.;else if(m<5.5)em=WA*2.4;else if(m<6.5)c=vec3(.02);else{float a=atan(q.y-.33,q.x>0.?q.x-1.40:q.x+1.42);c=two(vec2(.34,0.))*mix(.25,1.,smoothstep(-.1,.2,cos(a*5.)));}
 vec3 D,S;lights(P,n,V,.35,.25,.8,D,S);D+=CO*(.10+.20*(n.y*.5+.5))+.015+pool(groundL(P.x,P.z,2.),.2)*.16;c=lean(c,D);if(U3.x<.99&&U3.x>.95)c*=mix(.10,1.,smoothstep(.2,-1.2,q.x+.5*q.y-.6*fb(q.xz*.5)));   // only the wreck stands a little turned
 vec3 r=c*D+S*.02*step(m,.5);
 r+=hi*(CO*.35+.05+D*.26);
 if(gls>.5){vec3 rf=reflect(-V,n);float b=smoothstep(.0,.05,fract((q.x+q.y*.8)*.62)-.42)*smoothstep(.66,.60,fract((q.x+q.y*.8)*.62));r=CO*.010+(CO*.10+.02)*b+(HZ*.8+CO*.03)*smoothstep(.95,1.42,q.y+.12*q.x)+WA*.10*smoothstep(.90,1.,q.y)*smoothstep(1.06,1.,q.y)+haze(vec3(0),P+rf*40.)*.22*pow(1.-max(dot(n,V),0.),2.);}
 o=vec4(haze(min(r+em,vec3(24)),P),1);}`;
const BOXV=sub(GS.BOXV,'gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);','gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);if(E.z>1.5&&VP[0][3]==0.&&VP[2][3]==0.)gl_Position=vec4(2,2,2,1);');   // mark 2: not in the shadow picture (its view has no depth row)
let GNDF=sub(GS.GNDF,'in vec3 P;out vec4 o;',TWO+'in vec3 P;out vec4 o;');
GNDF=sub(GNDF,cut(GNDF,' if(lane){vec2 t=',' float pud='),` {c=two(vec2(lane?.50:road||side?.26:.40,0.))*(.78+.44*nA)*(.86+.28*nB)*(.94+.12*nC);
  if(lane){vec2 pc=vec2(mod(q.x+3.,31.)-15.,z);float pa=max(abs(pc.x+.25*pc.y)-3.1,abs(pc.y-.7)-.95);c*=mix(.74,1.,smoothstep(-.03,.03,pa));c*=1.-.5*smoothstep(.05,.0,abs(pa));float jt=abs(mod(q.x,9.)-4.5);c*=1.-.45*smoothstep(.03+fw,.008,jt);c*=1.-.40*smoothstep(.0035,.0,abs(fb(q*.045+.3)-.5))*smoothstep(.45,.6,nA);
   float pw=smoothstep(.40,.52,nB*.6+nC*.4+.05),dx=mod(q.x,26.)-13.,pt=smoothstep(.03,.0,abs(abs(z)-1.75)-.055)*step(abs(dx),7.),ar=max(abs(abs(z)-(2.6-(dx+3.)*.9)*.5)-.20,max(dx-2.9,-dx-2.6));pt=max(pt,smoothstep(.03,.0,ar));c=mix(c,two(vec2(.95,0.))+.04,pt*pw*.6);}
  if(road){float l=smoothstep(.08,.06,abs(z+6.35))*step(fract(q.x/6.),.45);if(abs(q.x-ZB.x)<ZB.y)l=step(fract(q.x),.5)*step(abs(z+6.4),2.9);c=mix(c,two(vec2(.75,.2)),l*.8);}h=0.;}
`);
GNDF=sub(GNDF,'vec3 N=vec3(0,1,0);','pud*=smoothstep(.50,.58,nz(q*.037+.61).y);vec3 N=vec3(0,1,0);');
GNDF=sub(GNDF,'D+=groundL(q.x,z,0.)*(lane?.34:.5)+AM;','D=D*.62+pool(groundL(q.x,z,0.),.42)*(lane?.80:.75)+CO*.17+.018;');
GNDF=sub(GNDF,'smoothstep(.50,.56,big','smoothstep(.50,.63,big');GNDF=sub(GNDF,'if(on(8.)&&nmir>.5)','{vec2 ev=eye.xz-q;float el=length(ev);ev/=el;float tr=smoothstep(.38,.62,nz(q*vec2(.31,.23)+T*.004).x)*(.35+.65*smoothstep(.42,.58,nB));for(int i=0;i<NL;i++){vec2 lv=LP[i].xz-q;float ll=length(lv);lv/=max(ll,.1);float off=abs(lv.x*ev.y-lv.y*ev.x)*min(ll,el),fr=dot(lv,-ev),w=.16+.05*ll;r+=WA*exp(-off*off/(w*w))*step(.0,fr)*tr*min(LP[i].w,24.)*.020*exp(-ll*.16)*(.25+.75*gS)*(1.-pud);}}\n if(on(8.)&&nmir>.5)'.replace(/\bNL\b/g,GS.NL));
GNDF=sub(GNDF,'m/=ws;','m/=ws;m*=m/(m+.10);');
GNDF=sub(GNDF,'*m*F*mix(.62,1.,pud)'.slice(1),'m*F*mix(.10,2.4,pud)');
GNDF=sub(GNDF,'mix(1.,.55,pud)*(on(4.)','mix(1.,.20,pud)*(on(4.)');
GNDF=sub(GNDF,'float sh=mix(.26,1.,gS);D*=sh;','c=lean(c,D);float sh=mix(.24,1.,gS);D*=sh;');
GNDF=sub(GNDF,'fog(min(r','haze(min(r');
let SKYF=head(GS.SKYF,'in vec2 v;')+TWO+cut(GS.SKYF,'in vec2 v;').replace(/\bfog\(/g,'haze(');SKYF=sub(SKYF,'mix(vec3(.010,.013,.024),vec3(.022,.026,.046),float(i)*.5)+TINT*.01','c*.60+HZ*.05');SKYF=sub(SKYF,'eye+d*300.','eye+d*95.');SKYF=sub(SKYF,'mix(vec3(1.,.62,.28),vec3(.45,.68,1.),step(.6,r.y))','WA*.4');
let FIGF=GS.FIGF;if(FIGF.includes('fog(min(r')&&FIGF.includes('centroid in vec3 P,N,Q;'))FIGF=FIGF.replace('centroid in vec3 P,N,Q;',()=>TWO+'centroid in vec3 P,N,Q;').replace(/fog\(min\(r/g,'haze(min(r');   // people sink into the same air
window.STREETPLACE={...PL0,build,car,light,STRETCH};window.STREETGLSL={...GS,BOXV,BOXF,CARF,GNDF,SKYF,FIGF};
})();

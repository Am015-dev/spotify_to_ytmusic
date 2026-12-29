// Scanned things that stand in the street (?shot=1; ?scan=0 = without): crates, rubbish, bins, hydrant, switch box, cardboard, air boxes. Models CC0, polyhaven.com (SOURCES.md), cut down by models.mjs.
//   What never moves is laid into one long list of triangles, in pieces of 16 m, so a whole pavement is one or two draw calls. Only the loot crate can be broken: it is drawn one by one.
//   They take the place of the crate (6), the rubbish (7) and the air box (10) of street-cars-solid.js; until the files are there the old ones stay. Hooks: three calls in avenue-street.js (take, draw twice).
(function(){
const A=window.SCANGROUND;if(!A||A.why||!window.STREETREAL)return;
const GS=window.STREETGLSL,PL=window.STREETPLACE,N=512,SIZE=16;let H=null,VB=null,IB=null,LIST=[],IM=[],G=null,LOOT=[],T=null;
const F=GS.CARF,cut=F.indexOf('void solids(){');if(cut<0||!GS.CARV.includes('void main(){')){console.warn('scan props: text of street-real-glsl.js has changed');return;}
GS.PROPV=GS.CARV.slice(0,GS.CARV.indexOf('layout(location=0)'))+`layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec2 t;uniform mat4 VP;uniform float flip;uniform vec4 AT;uniform vec2 HI;out vec3 P,N,Q;out vec2 uv;flat out vec4 col;flat out float m;flat out vec3 U3,W3;
void main(){float c=cos(AT.w),s=sin(AT.w);P=AT.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);N=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);Q=p;uv=vec2(t.x,1.-t.y);m=floor(n.w*127.+.5);col=vec4(HI,0,0);U3=vec3(c,0,-s);W3=vec3(s,0,c);gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);}`;
GS.PROPF=F.slice(0,cut)+`in vec2 uv;uniform sampler2DArray QC,QN;
uniform vec3 NF;void main(){if(flip<0.&&P.y<-.02)discard;if(NF.z>.01&&P.z>2.6&&P.y>.03){vec2 d=normalize(NF.xy-eye.xz),q=P.xz-eye.xz;if(dot(q,d)<distance(NF.xy,eye.xz)&&abs(q.x*d.y-q.y*d.x)<1.15&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<NF.z)discard;}vec3 V=eye-P,g=normalize(N);float dist=length(V);V/=dist;if(dot(g,V)<-.2)g=-g;vec4 c=texture(QC,vec3(uv,m)),d=texture(QN,vec3(uv,m));
 vec3 a=dFdx(P),b=dFdy(P),e=cross(b,g),f=cross(g,a);vec2 u=dFdx(uv),w=dFdy(uv);vec3 X=e*u.x+f*w.x,Y=e*u.y+f*w.y;mat2x3 K=mat2x3(X,Y)*inversesqrt(max(max(dot(X,X),dot(Y,Y)),1e-20));vec2 sl=d.xy*2.-1.;
 vec3 q=P;vec2 fl=flat2(q,g);mat2x3 FF=abs(g.y)>.6?mat2x3(1,0,0,0,0,1):abs(g.x)>abs(g.z)?mat2x3(0,0,1,0,1,0):mat2x3(1,0,0,0,1,0);at(fl);
 bool bag=m>.5&&m<1.5;float up=clamp(g.y,0.,1.),low=smoothstep(.45,.0,P.y),big=n3(q*1.3);vec3 co_=on(2.)?c.rgb*(.70+.55*big):vec3(dot(c.rgb,vec3(.33)));
 if(m>5.5&&m<6.5)co_=mix(vec3(dot(co_,vec3(.33))),co_,.7)*vec3(.62,.50,.42)*(1.-.45*smoothstep(.35,.0,P.y));if(m<.5)co_=mix(vec3(dot(co_,vec3(.33))),co_,.72)*.85;
 Su s=Su(g,g,co_,d.z,c.a,bag?1.4:mix(.40,1.,up)*mix(1.,.6,c.a),bag?.10:mix(.34,.16,up),d.w,bag?.12:0.);
 if(on(3.)){s.n=normalize(g+K*sl*1.4);s.w=normalize(g+K*sl*(bag?1.2:.7));}
 if(on(2.))s.b*=mix(1.,.42,low*smoothstep(.25,.7,n3(q*2.1)));   // splashed from the street
 if(dist<9.)drops(s,FF,fl,dist,.55);
 if(on(5.))s.ao*=mix(.30,1.,smoothstep(.0,.30,P.y+.25*max(g.y,0.)));
 vec3 r=lit(s,P,g,V,.35);r=mix(r,r*1.5+vec3(.62,.50,.36)*.5,col.x*.7);o=vec4(air(min(r,vec3(24)),P),1);}`;
/* ---------- where they stand ---------- */
const hs=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
const I={crate:0,bag:1,air:2,bin:3,hydrant:4,box:5,card:6,basket:7};
const set=(k,x,z,yaw,s=1,y=0,lean=0)=>LIST.push([I[k],x,y,z,yaw,s,lean]);
const heap=(x,z,i)=>{const n=3+Math.floor(hs(i,1)*3);for(let k=0;k<n;k++){const r=k<3?.34:.2,a=k*2.2+hs(i,k+3)*1.2;set('bag',x+Math.cos(a)*r*1.4,z+Math.sin(a)*r*.7,hs(i,k+9)*6.28,.85+.4*hs(i,k+20),k<3?0:.40,k<3?0:.35);}};
const cards=(x,z,i)=>{set('card',x,z,.3+hs(i,2),1.25);set('card',x+.56,z+.10,1.4+hs(i,3),1.05);set('card',x+.12,z-.02,2.1+hs(i,4),1.0,.42);if(hs(i,5)>.4){set('basket',x-.75,z+.05,.2+hs(i,6)*.6,1.05);set('basket',x-.73,z+.03,.5+hs(i,7)*.5,1.05,.255);}};
const build0=PL.build;PL.build=function(){const W=build0.apply(this,arguments);LIST=[];G=null;const HW=PL.HW,free=x=>!W.gaps.some(g=>Math.abs(x-g[0])<g[1]*.5+.6)&&!W.cars.some(c=>c.k===5&&Math.abs(c.x-x)<.9&&c.z<-8);
 W.cars.forEach((c,i)=>{if(c.k===7)heap(c.x,c.z+.35,i);else if(c.k===10)set('air',c.x,c.z+.24,0,1.02,c.y||0);});
 for(let i=-6;i*5.2<W.L+40;i++){const x=i*5.2+hs(i,41)*2.6,z=HW+.42,h=hs(i,42);if(!free(x))continue;if(h<.24)cards(x,z+.1,i);else if(h<.46){set('bin',x,z,hs(i,43)*6.28,1.05);if(hs(i,44)>.5)set('bag',x+.72,z+.05,hs(i,45)*6,1);}else if(h<.60)set('box',x,z-.02,0,1.15);else if(h<.72){set('crate',x,z,.12,1.1);set('crate',x+.08,z-.02,-.16,1,.385);set('basket',x+.85,z,.4,1.05);}else if(h<.80)heap(x,z+.1,i);}
 for(let i=-1;i*24<W.L+30;i++){const x=i*24+7+hs(i,51)*8;if(free(x))set('hydrant',x,PL.FP-.34,Math.PI*(hs(i,52)>.5?0:.12),1.08);}
 for(let i=0;i*17<W.L;i++){const x=i*17+9+hs(i,61)*6,h=hs(i,62);if(h<.35)cards(x,4.7,i+90);else if(h<.7)heap(x,4.75,i+90);else set('bin',x,4.6,hs(i,63)*6,1.05);}   // behind the railing on our side
 return W;};
/* ---------- files, beside the title ---------- */
const NAMES=['wooden_crate_01','trashbag','exterior_aircon_unit','metal_trash_can','fire_hydrant','utility_box_02','cardboard_box_01','plastic_crate_02'];
const load=async()=>{const r=await fetch(A.DIR+'props.bin');if(!r.ok)throw Error('props.bin '+r.status);const b=await r.arrayBuffer(),l=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),nv=Math.max(...h.map(m=>m.lo[0]+m.lo[1]));await Promise.all(NAMES.map(async(n,i)=>{IM[i]=await Promise.all([A.get('p-'+n+'-c.webp'),A.get('p-'+n+'-n.webp')]);}));VB=new DataView(b,4+l,nv*20);IB=new Uint16Array(b.slice(4+l+nv*20));H=h;};
const ready=load().then(()=>'things ready',e=>{console.warn('scan props: '+e.message);return'things: '+e.message;}),r0=A.ready;A.ready=Promise.all([r0,ready]).then(a=>a.join(', '));
/* ---------- one list of triangles for all of them ---------- */
function lay(gl,L,size){const by=new Map();for(const q of L){const k=Math.floor(q[1]/16);by.has(k)||by.set(k,[]);by.get(k).push(q);}const V=[],X=[],out=[];let v0=0,i0=0;
 for(const[k,l]of[...by].sort((a,b)=>a[0]-b[0])){const s=i0;for(const[t,x,y,z,yaw,sc,ln]of l){const[a,n,b,m]=H[t][size],c=Math.cos(yaw),d=Math.sin(yaw),e=Math.cos(ln),f=Math.sin(ln),B=new ArrayBuffer(n*20),w=new DataView(B),turn=(p,q,r)=>{const q2=q*e-r*f,r2=q*f+r*e;return[p*c+r2*d,q2,-p*d+r2*c];};
   for(let i=0;i<n;i++){const o=(a+i)*20,p=turn(VB.getFloat32(o,true),VB.getFloat32(o+4,true),VB.getFloat32(o+8,true)),u=turn(VB.getInt8(o+12),VB.getInt8(o+13),VB.getInt8(o+14));w.setFloat32(i*20,x+p[0]*sc,true);w.setFloat32(i*20+4,y+p[1]*sc,true);w.setFloat32(i*20+8,z+p[2]*sc,true);for(let j=0;j<3;j++)w.setInt8(i*20+12+j,Math.max(-127,Math.min(127,Math.round(u[j]))));w.setInt8(i*20+15,t);w.setUint32(i*20+16,VB.getUint32(o+16,true),true);}
   V.push(new Uint8Array(B));for(let i=0;i<m;i++)X.push(IB[b+i]+v0);v0+=n;i0+=m;}out.push({x0:k*16-1.5,x1:k*16+17.5,at:s,n:i0-s});}
 const all=new Uint8Array(v0*20);let o=0;for(const v of V){all.set(v,o);o+=v.length;}const va=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,20,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,20,16);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(X),gl.STATIC_DRAW);gl.bindVertexArray(null);return{va,vb,ib,out};}
function free(){if(!G)return;const gl=G.gl;for(const q of[G.hi,G.lo,G.loot,G.lootl]){gl.deleteVertexArray(q.va);gl.deleteBuffer(q.vb);gl.deleteBuffer(q.ib);}G=null;}
const LT=[[0,0,0,0,0,1.12,0],[0,.03,.392,-.01,.17,1.0,0]];   // the loot: two crates, the upper one askew
const real0=window.STREETREAL;window.STREETREAL=a=>{real0(a);const{gl,o,U,q}=a;U.QC=12;U.QN=13;if(!H)return;
 if(!T||T.gl!==gl||T.o!==o){if(T&&T.gl===gl){gl.deleteTexture(T.c);gl.deleteTexture(T.s);}T=A.start(gl,o,N,NAMES.length,4);while(T.i<T.k)A.layer(T,IM);A.bind(gl);if(G&&G.gl!==gl)G=null;}
 if(!G)G={gl,hi:lay(gl,LIST,'hi'),lo:lay(gl,LIST,'lo'),loot:lay(gl,LT,'hi'),lootl:lay(gl,LT,'lo')};};
const S=window.SCANPROPS={on:()=>!!(T&&G),free,
 // true = this thing is ours now, the old one is not drawn
 take(k,x,z,yaw,c){if(!H||!GS.PROPV||(k!==6&&k!==7&&k!==10))return false;if(k===6)LOOT.push([x,z,yaw,c&&c.length?c[0]:0]);return true;},
 draw({gl,P,V,cx,stat},u,pr){const lo=pr==='props'||u.flip<0,phone=V.tx<V.ty;if(!T||!G||T.i<T.k){if(!lo)LOOT.length=0;return;}
  gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T.c);gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T.s);gl.activeTexture(gl.TEXTURE0);
  P[pr]({...u,QC:12,QN:13,AT:[0,0,0,0],HI:[0,0]});const run=(g,l)=>{let a=-1,b=0;for(const p of l){if(a<0)a=p.at;b=p.at+p.n;}if(a<0)return;gl.bindVertexArray(g.va);gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4);stat.draws++;stat.tris+=(b-a)/3;};
  const x0=pr==='props'?cx-10:V.x0,x1=pr==='props'?cx+12:Math.min(V.x1,cx+(phone?32:60)),near=p=>p.x0<cx+13&&!phone,see=G.hi.out.map((p,i)=>i).filter(i=>G.hi.out[i].x1>x0&&G.hi.out[i].x0<x1);
  if(lo)run(G.lo,see.map(i=>G.lo.out[i]));else{run(G.hi,see.filter(i=>near(G.hi.out[i])).map(i=>G.hi.out[i]));run(G.lo,see.filter(i=>!near(G.hi.out[i])).map(i=>G.lo.out[i]));}
  for(const[x,z,yaw,h]of LOOT){if(Math.abs(x-cx)>30)continue;P[pr]({AT:[x,0,z,yaw],HI:[h,0]});const g=lo||x>cx+(phone?6:9)?G.lootl:G.loot;run(g,g.out);}
  gl.bindVertexArray(null);if(pr==='prop'&&u.flip>0)LOOT.length=0;}};
})();

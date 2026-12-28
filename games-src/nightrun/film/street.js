// The street of Mainhattan Nightrun, live in the page (WebGL2): the city's own shaders (city-glsl.js), drawn at eye level behind the fighters.
//   STREET.make(gl, {quality 0..4, seed, len, edges}) -> STREET, or null      len = metres, edges = where each place begins (metres)
//   STREET.view({x0, t0, W, H, FR, FL, yh, s, B, D0})   what the game draws, in the game's own units: left and top edge, size, back and front line of the floor, horizon, units per metre
//   STREET.draw(t, cam)      cam = metres walked (the world x that stands at the left edge of the play field)
//   STREET.flash(x, y, z, [r,g,b], power, t)   a shot or an explosion lights up walls, ground, air and figures for 0.35 s; never more than two and a half a second
//   STREET.light(x, z)       -> {c: [r,g,b], side: -1..1, k: 0..1} of the lamps at a place of the floor. Used again: copy it to keep it
// The projection: inside the walking strip (z from ZB to ZB + B) one metre is the same number of pixels everywhere, so the ground moves exactly like the feet; behind it and before it
// the usual perspective begins. A flipped copy of the scene is the mirror picture for the wet ground, as in city.js.
(function(){
const G_=typeof window!=='undefined'?window:global,GL_=G_.CITYGLSL||require('./city-glsl.js'),B_=G_.CITYBUILD||require('./city-build.js'),SB=G_.STREETBUILD||require('./street-build.js'),SC=G_.STREETCARS||require('./street-cars.js');
const STEPS=[{px:1,aa:4,rain:3,mir:2,hal:1,far:1},{px:.85,aa:4,rain:2,mir:3,hal:1,far:1},{px:.7,aa:2,rain:2,mir:4,hal:1,far:1},{px:.5,aa:0,rain:1,mir:5,hal:0,far:0},{px:.38,aa:0,rain:0,mir:12,hal:0,far:0,low:1,bl:3}],ZB=-4,ST={LAST:STEPS.length-1};
const fract=x=>x-Math.floor(x),h1=(a,b)=>fract(Math.sin(a*127.1+b*311.7)*43758.5453);
let st=null;
const put=(s,a,b)=>{if(!s.includes(a))throw Error('street: the city shader has changed: '+a);return s.split(a).join(b);};   // our few changes to the city's shaders; a miss = classic look
const PJ=`uniform vec4 vA,vB,vC;
vec4 PJ(vec3 p){float d=vA.x-p.z,B=vA.y,D0=vA.z,s=vA.w,yh=vB.x,FR=vB.y,FL=vB.z,w,g,z;p.x-=vB.w;
 if(d>0.){w=D0+d;g=yh*w+(FR-yh)*D0;z=w-D0*.5;}else if(d<-B){w=D0+d+B;g=yh*w+(FL-yh)*D0;float b=1.3/(1./.45-1./D0);z=(.3+b/D0)*w-b;}else{w=D0;g=(FR-(FL-FR)*d/B)*w;z=(.5+.2*d/B)*w;}
 float sx=p.x*s*D0,sy=g-p.y*s*D0;return vec4((sx-vC.x*w)/vC.z*2.-w,w-(sy-vC.y*w)/vC.w*2.,z,w);}
`;
const LMH='26.';   // the light map is 26 m high here (160 in the city): finer steps at eye level
const STEAMV=`#version 300 es
precision highp float;layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;uniform vec4 off;uniform float T;out vec2 q;out vec4 c;`+PJ+`void main(){q=p;c=vec4(B.xyz,A.w);c.w=B.w;vec3 w=A.xyz+off.xyz;w.x+=p.x*A.w*.62+.25*(p.y+1.)*sin(T*.35+A.x);w.y+=(p.y*.5+.5)*A.w*1.7;gl_Position=PJ(w);}`;
const STEAMF=`#version 300 es
precision highp float;in vec2 q;in vec4 c;out vec4 o;uniform sampler2D NZ;uniform float T;void main(){vec2 u=q*vec2(.10,.075)+vec2(c.w*7.,-T*.045);float n=texture(NZ,u).x*.6+texture(NZ,u*2.3+vec2(T*.013,-T*.03)).y*.4;float r=1.-smoothstep(.25,1.,length(vec2(q.x*(1.15-.35*q.y),q.y*.95)));float a=r*smoothstep(.34,.72,n+.10*(1.-q.y))*c.w*smoothstep(-1.,-.72,q.y);a*=.5;o=vec4((c.rgb*.11+vec3(.02,.022,.03))*a,a*.8);}`;
ST.make=(gl,o={})=>{
 if(!gl||!gl.drawArraysInstanced||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;gl.getExtension('OES_texture_float_linear');
 const S=st={gl,q:Math.max(0,Math.min(ST.LAST,o.quality|0)),stat:{draws:0,tris:0,flash:0},len:o.len,edges:o.edges,seed:o.seed||7,W:0,H:0,m:null};
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x)||'shader');return x;};
 const mk=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type];}
  return{p,use(vals){gl.useProgram(p);this.set(vals);},set(vals){for(const k in vals){const q=u[k];if(!q)continue;const v=vals[k];switch(q[1]){case gl.FLOAT:gl.uniform1f(q[0],v);break;case gl.INT:case gl.SAMPLER_2D:gl.uniform1i(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);}}}};};
 const wheel='vec3 q=p*B.xyz;q.xz*=1.-D.xy*p.y;';   // kind 9 = a cylinder lying down, its cap to the camera (wheels, fans)
 let bv=put(GL_.BOXV,'uniform mat4 VP;',PJ);bv=put(bv,'gl_Position=VP*vec4(W.x,W.y*flip,W.z,1);','gl_Position=PJ(vec3(W.x,W.y*flip,W.z));');bv=put(bv,wheel,wheel+'bool wh=A.w>8.5;if(wh)q=vec3(p.x*B.x,-p.z*B.y,p.y*B.z);');bv=put(bv,'uniform vec4 off;','layout(location=6)in vec2 E;layout(location=7)in vec4 F;uniform vec4 off;');bv=put(bv,'vec3 m=n;','vec3 m=n;m.x*=sign(B.x);');bv=put(bv,'col=C.rgb;K=vec4(A.w,B.w,C.w,D.w);X=vec4(D.xy,D.z,0);','col=C.rgb*mix(vec3(1),F.rgb,E.y);K=vec4(A.w+floor(E.x+.001),B.w,C.w+fract(E.x+.001),D.w);X=vec4(D.xy,D.z,step(.5,E.x)*F.w);');   // a parked car: kind, paint flag by corner; paint, rust by car
 bv=put(bv,'m=normalize(m);','m=normalize(m);if(wh)m=vec3(n.x,-n.z,n.y);');
 let gv=put(GL_.GLOWV,'uniform mat4 VP;',PJ);gv=put(gv,'gl_Position=VP*vec4(w.x,w.y*flip,w.z,1);','gl_Position=PJ(w);');gv=put(gv,'g.y/=160.;','g.y/='+LMH+';');gv=put(gv,'(g.y+40.)/80.','(g.y+20.)/32.');
 let bf=put(GL_.BOXF,'P.y/160.','P.y/'+LMH);bf=put(bf,'(P.z+40.)/80.','(P.z+20.)/32.');bf=put(bf,'pu=1.4;','pu=.4;');bf=put(bf,'if(shop)w*=1.5;','if(shop)w*=.62;');bf=put(bf,'step(.6,h.y))*.3;}','step(.6,h.y))*.05;}');
 bf=put(bf,'else if(k==2){c=col*K.z*(max(S.x,max(S.y,S.z))>6.?mix(1.,sign,.8):1.);}','else if(k==2){c=col*K.z;\n#if LOW\nif(max(S.x,S.y)>2.)c*=.3;\n#endif\n}');   // long tubes: only a hint of them in the wet ground, else a door's neon draws a hard line under the fighters
 bf=put(bf,'bc*=.55+.8*a;','bc*=.55+.8*a;if(X.w>0.){vec2 q=L.xy+seed*9.;float r=fb(q*.31)*.62+nz(vec2(q.x*1.1,q.y*.12)).y*.38+.10*smoothstep(1.1,.2,L.y),t=.80-.25*X.w;bc=mix(bc,vec3(.115,.046,.018)*(.4+1.1*nz(q*1.7).z),smoothstep(t,t+.07,r)*(k==2?0.:1.));bc*=mix(1.,.55,smoothstep(.55,.72,nz(vec2(q.x*2.3,q.y*.15)).x)*.7);}');
 S.lite=()=>mk(bv,bf.replace('__LOW__','1').replace('if(W.y<.03)discard;',''));
 S.P={box:mk(bv,bf.replace('__LOW__','0')),low:mk(bv,bf.replace('__LOW__','1')),sky:mk(GL_.FSV,GL_.SKYF),glow:mk(gv,GL_.GLOWF),down:mk(GL_.FSV,GL_.DOWNF),up:mk(GL_.FSV,GL_.UPF),fin:mk(GL_.FSV,GL_.FINF),steam:mk(STEAMV,STEAMF)};
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b;};
 const bx=[];for(const[n,a,b]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])bx.push(...[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)*.5+(k===1?.5:0)),...n);
 const cy=[],N=16;for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[Math.cos(a),Math.sin(a)],q=[Math.cos(b),Math.sin(b)],v=(r,y,n)=>cy.push(r[0]*.5,y,-r[1]*.5,...n),n=r=>[r[0],0,-r[1]];
  v(p,0,n(p));v(q,0,n(q));v(q,1,n(q));v(p,0,n(p));v(q,1,n(q));v(p,1,n(p));v([0,0],1,[0,1,0]);v(p,1,[0,1,0]);v(q,1,[0,1,0]);}
 S.nb=bx.length/6;S.nc=cy.length/6;const mb=buf(new Float32Array(bx)),mc=buf(new Float32Array(cy)),qd=buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));
 S.tri=gl.createVertexArray();gl.bindVertexArray(S.tri);buf(new Float32Array([-1,-1,3,-1,-1,3]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const vao=(mesh,ms,sizes,data)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,mesh);let of=0;const str=ms.reduce((a,c)=>a+c,0)*4;ms.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,str,of);of+=n*4;});
  const b=buf(data),tot=sizes.reduce((a,c)=>a+c,0);of=0;sizes.forEach((n,i)=>{const l=ms.length+i;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,tot*4,of);gl.vertexAttribDivisor(l,1);of+=n*4;});return{v,b,n:data.length/tot};};
 S.slot=d=>({box:vao(mb,[3,3],[4,4,4,4],d.box),cyl:vao(mc,[3,3],[4,4,4,4],d.cyl),glow:vao(qd,[2],[4,4,2],d.glow),steam:d.steam&&vao(qd,[2],[4,4],d.steam)});
 const tex=(w,h,ifm,fm,ty,d,wrap,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,ifm,w,h,0,fm,ty,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip&&d)gl.generateMipmap(gl.TEXTURE_2D);return t;};
 const cty=o.city;S.nz=cty.nz;S.gt=cty.gt;   // the city's noise and letters: made once, used by both
 S.fb=(w,h,mip)=>{const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.CLAMP_TO_EDGE,mip),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};};
 S.lm=S.fb(512,192);
 // the street itself, and the city's own far rows behind it (pushed back, so whole towers fit into the gaps)
 const d=SB.make(S.len,S.edges,S.seed,o.lamp);S.near=S.slot(d);S.pools=d.pools;S.parked=d.cars;S.lit=vao(qd,[2],[4,4,2],new Float32Array(10));S.lit.n=0;S.fl=S.next=null;S.last=-9;S.now=0;S.far=[];
 for(const[row,a,b,z]of[['mid',-2,3,12],['far',-2,3,40],['sky',-1,2,-100]])for(let i=a;i<b;i++){const c=B_.chunk(S.seed,row,i,B_.MOODS.bank,false),k=S.slot(c);k.x=c.x0;k.z=z;k.row=row;S.far.push(k);}
 // the parked cars: four shapes, each a mesh with its own colours; which car stands where, in which paint, is written new for every picture (only those near the camera)
 S.cars=SC.make({taxi:G_.STREETCARS_TRACE.taxi,minelayer:G_.MODELS.TRACE.minelayer}).map(m=>{const v=gl.createVertexArray();gl.bindVertexArray(v);buf(m.v);[[0,3,0],[1,3,12],[4,3,24],[6,2,36]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,44,o);});
  const b=buf(new Float32Array(12*12));[[2,0],[3,16],[7,32]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,o);gl.vertexAttribDivisor(l,1);});return{v,b,c:m.n,n:0};});
 const g=[];for(const[a,b]of[[ZB-900,ZB],[ZB,ZB+20]])g.push(0,-1,(a+b)/2,5,1900,1,b-a,0,.05,.05,.05,0,0,0,0,0);S.gd=new Float32Array(32);S.gd.set(g);S.ground=vao(mb,[3,3],[4,4,4,4],new Float32Array(48));
 S.fly=vao(mb,[3,3],[4,4,4,4],new Float32Array(16*64));gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);ST.stat=S.stat;return ST;};
ST.view=v=>{const S=st;S.v=v;const k=[v.B,v.s,v.FL,v.FR].join();if(k===S.vk)return;S.vk=k;   // the ground: three pieces, because the projection has three
 const a=S.gd;const seg=[[ZB-900,ZB],[ZB,ZB+v.B],[ZB+v.B,ZB+v.B+v.D0-.6]],d=new Float32Array(48);seg.forEach(([p,q],i)=>{d.set(a.subarray(0,16),i*16);d[i*16+2]=(p+q)/2;d[i*16+6]=q-p;});S.gl.bindBuffer(S.gl.ARRAY_BUFFER,S.ground.b);S.gl.bufferData(S.gl.ARRAY_BUFFER,d,S.gl.STATIC_DRAW);S.ground.n=3;};
ST.quality=q=>{if(q!==undefined&&q!==st.q){st.q=Math.max(0,Math.min(ST.LAST,q));st.W=0;}return st.q;};
ST.edges=e=>{st.edges=e;};ST.now=()=>st.m;
ST.free=()=>{const S=st;if(!S)return;const gl=S.gl;for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);if(f.t)gl.deleteTexture(f.t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}S.fbs=[];S.W=0;};
function targets(S){const gl=S.gl,q=STEPS[S.q];ST.free();S.W=gl.canvas.width;S.H=gl.canvas.height;const W=Math.max(2,Math.round(S.W*q.px)),H=Math.max(2,Math.round(S.H*q.px));
 const rb=(w,h,fmt,aa,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(aa)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,aa,fmt,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r;};
 S.rw=W;S.rh=H;S.main=S.fb(W,H);if(!q.aa)S.main.r=[rb(W,H,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT)];S.fbs.push(S.main);S.ms=null;
 if(q.aa){const aa=Math.min(q.aa,gl.getParameter(gl.MAX_SAMPLES)),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);S.ms={f,r:[rb(W,H,gl.RGBA16F,aa,gl.COLOR_ATTACHMENT0),rb(W,H,gl.DEPTH_COMPONENT24,aa,gl.DEPTH_ATTACHMENT)]};S.fbs.push(S.ms);}
 if(q.low&&!S.P.lite)S.P.lite=S.lite();
 const mw=Math.max(2,W/q.mir|0),mh=Math.max(2,H/q.mir|0);S.mir=S.fb(mw,mh,true);S.mir.r=[rb(mw,mh,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT)];S.fbs.push(S.mir);
 S.bl=[];for(let i=1,w=W>>1,h=H>>1;i<=(q.bl||6)&&Math.min(w,h)>3;i++,w>>=1,h>>=1){const f=S.fb(w,h);S.bl.push(f);S.fbs.push(f);}}
// the place at x metres: the two neighbours mixed over 5 m, so the mood never jumps
const KEYS=['fogLo','fogHi','sky','amb','low','lamp'],mixv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
ST.mood=x=>{const E=st.edges,P=SB.PLACE;let i=0;for(let k=0;k<E.length;k++)if(x>=E[k]-2.5)i=k;const a=P[Math.max(0,i-1)%P.length],b=P[i%P.length],k=i?Math.max(0,Math.min(1,(x-E[i]+2.5)/5)):1,s=k*k*(3-2*k),o={name:b.name,neon:b.neon.map((c,j)=>mixv(a.neon[j],c,s))};for(const q of KEYS)o[q]=mixv(a[q],b[q],s);return o;};
const L_={c:[1,1,1],side:0,k:0};
const LIFE=.35,GAP=.4;   // GAP = seconds between two starts: under three flashes a second, whatever happens in the fight
ST.flash=(x,y,z,c,p,t)=>{const S=st;if(!S||S.next&&S.next.p>=p&&t-S.next.t<.45)return;S.next={x,y,z,c,p,t};};
const power=(f,t)=>{const a=(t-f.t)/LIFE;return a<0||a>=1?0:f.p*(1-a)*(1-a);};
function flashes(S,t){if(t<S.now){S.fl=S.next=null;S.last=-9;}S.now=t;const n=S.next;if(n&&t-S.last>=GAP){S.next=null;if(t-n.t<=.45){n.t=S.last=t;S.fl=n;S.stat.flash++;}}if(S.fl&&!power(S.fl,t))S.fl=null;}
ST.light=(x,z)=>{let r=0,g=0,b=0,w=0,sd=0;for(const p of st.pools){const dx=p.x-x,dz=(p.z-z)*.6,a=p.p/(1+(dx*dx+dz*dz)*.55);if(a<.03)continue;r+=p.c[0]*a;g+=p.c[1]*a;b+=p.c[2]*a;w+=a;sd+=a*Math.max(-1,Math.min(1,dx*.8));}
 const f=st.fl,q=f?power(f,st.now):0;if(q){const dx=f.x-x,dz=f.z-z,a=2.4*q/(1+(dx*dx+dz*dz)*.35);r+=f.c[0]*a;g+=f.c[1]*a;b+=f.c[2]*a;w+=a;sd+=a*Math.max(-1,Math.min(1,dx*1.5));}
 const m=Math.max(r,g,b,1e-4);L_.c[0]=r/m;L_.c[1]=g/m;L_.c[2]=b/m;L_.side=w?sd/w:0;L_.k=Math.min(1,w*.85);return L_;};
ST.draw=(t,cam,o={})=>{const S=st,gl=S.gl,v=S.v;if(S.W!==gl.canvas.width||S.H!==gl.canvas.height)targets(S);const q=STEPS[S.q],P=S.P,mid=cam+(v.x0+v.W/2)/v.s,M=S.m=ST.mood(mid);flashes(S,t);S.stat.draws=S.stat.tris=0;
 const eyeH=(v.FR-v.yh)/v.s,V={vA:[ZB,v.B,v.D0,v.s],vB:[v.yh,v.FR,v.FL,0],vC:[v.x0,v.t0,v.W,v.H]};
 // PJ gets x relative to the camera, which stands before the middle of the picture: its left edge is then -W/2
 V.vC[0]=-v.W/2;const ox=-mid,eye=[0,eyeH,ZB+v.D0],lx=[-22,1/44,0,0],acc=new Float32Array(15);M.neon.forEach((c,i)=>acc.set(c,i*3));
 const bind=(i,x)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);};for(let i=0;i<8;i++)gl.bindSampler(i,null);
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.frontFace(gl.CCW);gl.disable(gl.DITHER);
 const inst=(a,n)=>{if(!a||!a.n)return;gl.bindVertexArray(a.v);gl.drawArraysInstanced(gl.TRIANGLES,0,n,a.n);S.stat.draws++;S.stat.tris+=n/3*a.n;},full=()=>{gl.bindVertexArray(S.tri);gl.drawArrays(gl.TRIANGLES,0,3);S.stat.draws++;};
 // a few flying cars between the towers, a pure function of t
 {const a=new Float32Array(16*48);let n=0;const b=(x,y,z,sx,sy,sz,k,c,e,s)=>{a.set([x,y,z,k,sx,sy,sz,s,c[0],c[1],c[2],e,.2,.2,0,0],16*n++);};for(let i=0;i<8;i++){const d=i%2?1:-1,z=-60-i*16,x=((h1(i,3)*300+d*t*(9+i)-mid*.3)%300+300)%300-150,y=13+i*3.4+Math.sin(t*.6+i)*.4;b(x,y,z,5,.9,2.1,7,[.12,.13,.16],0,.3);b(x,y-.12,z,3.6,.14,1.5,2,[.25,.62,1],1.1,.3);b(x+d*2.5,y+.3,z,.2,.25,1.3,2,[1,.93,.78],5,.3);b(x-d*2.5,y+.3,z,.2,.25,1.6,2,[1,.13,.015],4,.3);}
  gl.bindBuffer(gl.ARRAY_BUFFER,S.fly.b);gl.bufferData(gl.ARRAY_BUFFER,a.subarray(0,16*n),gl.DYNAMIC_DRAW);S.fly.n=n;}
 // two rows: one where it happens (ground, air), a wide one nearer to the house fronts, else nothing would reach walls and parked cars
 S.lit.n=S.fl?2:0;if(S.fl){const f=S.fl,k=power(f,t)*4,w=k*.42;gl.bindBuffer(gl.ARRAY_BUFFER,S.lit.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([f.x,f.y,f.z,1.6,f.c[0]*k,f.c[1]*k,f.c[2]*k,9,0,0, f.x,2,-11.5,0,f.c[0]*w,f.c[1]*w,f.c[2]*w,15,0,0]),gl.DYNAMIC_DRAW);}
 S.cars.forEach((m,i)=>{const a=[];for(const p of S.parked)if(p.k===i&&Math.abs(p.x-mid)<v.W/v.s*.95+4&&a.length<144)a.push(p.x,p.y||0,p.z,0,p.d,1,1,p.s,...p.c,p.r);m.n=a.length/12;if(m.n){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(a));}});
 const glow=(mode,e)=>{P.glow.use(Object.assign({gain:1,eye,rt:[1,0,0],upv:[0,1,0],T:t,flip:1,mode,lx},V,e));P.glow.set({off:[ox,0,0,0]});inst(S.near.glow,6);inst(S.lit,6);if(!mode&&q.far)for(const c of S.far)if(c.row!=='sky'){P.glow.set({off:[c.x-mid,0,c.z,0]});inst(c.glow,6);}};
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,S.lm.f);gl.viewport(0,0,512,192);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(const m of[1,3]){gl.viewport(0,(m-1)*64,512,64);glow(m);}gl.disable(gl.BLEND);
 const scene=(pr,flip,w,h,mir)=>{gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.cullFace(flip<0?gl.FRONT:gl.BACK);bind(0,S.nz);bind(1,S.gt);bind(2,S.lm.t);bind(3,mir?S.nz:S.mir.t);
  pr.use(Object.assign({flip,eye,T:t,NZ:0,GL:1,LM:2,MR:3,lx,fogLo:M.fogLo,fogHi:M.fogHi,amb:M.amb,low:M.low,dens:.0026,cx:mid,wet:1,litK:1,sign:o.sign||1,edge:[ZB,v.B],R:[w,h],river:[-1e6,-1e6,-1e6,-1e6],acc},V));
  pr.set({off:[ox,0,0,0]});inst(S.near.box,S.nb);inst(S.near.cyl,S.nc);gl.disable(gl.CULL_FACE);gl.vertexAttrib4f(5,0,0,0,0);for(const m of S.cars)inst(m,m.c);gl.enable(gl.CULL_FACE);if(!mir||q.far)for(const c of S.far){if(mir&&c.row==='sky')continue;pr.set({off:[c.x-mid,0,c.z,0]});inst(c.box,S.nb);inst(c.cyl,S.nc);}
  pr.set({off:[0,0,0,0]});inst(S.fly,S.nb);if(!mir)inst(S.ground,S.nb);
  gl.disable(gl.CULL_FACE);gl.depthMask(false);const k=v.s*v.D0,my=v.t0+v.H/2;P.sky.use({rx:[v.W/2/k,0,0],uy:[0,v.H/2/k,0],fw:[0,(v.yh-my)/k,-1],T:t,cx:mid*12,flip:1,NZ:0,fogLo:M.fogLo,fogHi:M.fogHi,sky:M.sky});full();};
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.mir.f);scene(P.low,-1,S.mir.w,S.mir.h,true);bind(3,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms?S.ms.f:S.main.f);scene(q.low?P.lite:P.box,1,S.rw,S.rh,false);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(0,S.nz);P.steam.use(Object.assign({off:[ox,0,0,0],T:t,NZ:0},V));inst(S.near.steam,6);
 if(q.hal){gl.blendFunc(gl.ONE,gl.ONE);glow(0);}gl.disable(gl.BLEND);
 gl.depthMask(true);gl.disable(gl.DEPTH_TEST);if(S.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.main.f);gl.blitFramebuffer(0,0,S.rw,S.rh,0,0,S.rw,S.rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);}
 let src=S.main;S.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(0,src.t);P.down.use({S:0,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(0,a.t);P.up.use({S:0,px:[1/a.w,1/a.h],k:.85});full();}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,S.W,S.H);bind(0,S.main.t);bind(1,S.bl[0].t);bind(2,S.nz);
 P.fin.use({S:0,BL:1,NZ:2,R:[S.W,S.H],nad:[0,0],T:t,flow:mid*.5,expo:o.expo||ST.expo||2.55,calm:o.calm===undefined?(ST.calm===undefined?.62:ST.calm):o.calm,grey:o.grey?1:0,port:0,rain:q.rain,band:o.band||[-.2,1.2,0,0]});full();
 gl.bindVertexArray(null);gl.useProgram(null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DITHER);};
ST.ZB=ZB;if(typeof module!=='undefined')module.exports=ST;else window.STREET=ST;})();

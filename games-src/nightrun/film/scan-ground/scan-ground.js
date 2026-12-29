// Photo surfaces for the street on foot (?shot=1; ?scan=0 = the look before): asphalt, slabs, brick, plaster, concrete, shutter, sheet metal, wood. Photographs of real places, CC0, polyhaven.com (SOURCES.md); made small by pack.py.
//   Loaded after street-real-glsl.js, before avenue-street.js: it writes the photos into the surfaces of STREETGLSL; light, water, dirt, joints and gaps stay as they are there.
//   The files load while the title shows. Until all of them are there the uniform ph is 0 and every surface is the old one, so nothing is ever white or empty.
(function(){
const Q=new URLSearchParams(location.search);if(!window.STREETREAL||Q.get('scan')==='0')return;
// name, metres one picture covers, mean colour (linear), so that a surface can keep the colour its house has; slope gain (flat photos are made as steep as the others), contrast
const LAYERS=[['asphalt_02',3,[.111,.110,.096],1.1,1.5],['asphalt_01',2.08,[.099,.078,.058],0.95,1.9],['concrete_pavement_02',1.8,[.248,.206,.163],1.1,1.35],['brick_wall_10',1.9,[.064,.038,.027],1.2,1.1],['damaged_plaster',1.85,[.307,.237,.177],1.1,1.3],['rough_plasterbrick_05',1.5,[.282,.239,.182],1.9,1.4],['concrete_wall_007',2.16,[.262,.229,.158],3.6,2.0],['rusted_shutter',1.8,[.033,.026,.033],0.8,1],['rusty_metal_02',1,[.421,.294,.135],3,1.2],['green_metal_rust',1,[.047,.071,.030],3.5,1.5],['weathered_planks',2,[.079,.055,.040],1.5,1.3]];
const N=1024,NL=LAYERS.length,arr=(f,t)=>`const ${t} ${f.n}[${NL}]=${t}[${NL}](${LAYERS.map(f.v).join(',')});`,GS=window.STREETGLSL;
const sub=(t,a,b)=>{if(!t.includes(a))throw Error('scan ground: text of street-real-glsl.js has changed: '+a.slice(0,80));return t.replace(a,()=>b);};
const LIB=`
uniform sampler2DArray PC,PN;uniform float ph;
${arr({n:'PM',v:l=>l[1].toFixed(3)},'float')}
${arr({n:'PA',v:l=>'vec3('+l[2].map(v=>v.toFixed(4))+')'},'vec3')}
${arr({n:'PG',v:l=>'vec2('+l[3].toFixed(2)+','+l[4].toFixed(2)+')'},'vec2')}
struct Ph{vec3 c;float h;vec2 g;float ro,ao;};   // colour, height, slope, rough, gaps
Ph photo(int l,vec2 q){float m=PM[l];vec3 u=vec3(q/m,float(l));vec4 a=textureGrad(PC,u,dX/m,dY/m),b=textureGrad(PN,u,dX/m,dY/m);a.rgb=on(2.)?PA[l]*pow(a.rgb/PA[l],vec3(PG[l].y)):PA[l];return Ph(a.rgb,a.a,(b.xy*2.-1.)*PG[l].x,b.z,b.w);}
Ph blend(Ph a,Ph b,float k){return Ph(mix(a.c,b.c,k),mix(a.h,b.h,k),mix(a.g,b.g,k),mix(a.ro,b.ro,k),mix(a.ao,b.ao,k));}
vec3 lean(vec3 N,mat2x3 F,vec2 g,float k){return on(3.)?normalize(N+F*g*k):N;}
void put(inout Su s,mat2x3 F,Ph p,vec3 c,float dry,float wet){vec3 N=s.n;s.b=c;s.ro=p.ro;s.ao*=p.ao;s.n=lean(N,F,p.g,dry);s.w=lean(s.w,F,p.g,wet);}
// two photographs of asphalt, turned against each other: the higher stones win where they meet, so neither a seam nor a repeat is seen
void tarP(inout Su s,mat2x3 F,vec2 q,float nB,out float hi){Ph a=photo(0,q),b=photo(1,q.yx*vec2(1.,-1.)+vec2(.7,.2));b.g=vec2(-b.g.y,b.g.x);float m=nz(q*.17+.3).w*.7+nz(q*.9).x*.3+(b.h-a.h)*.35;b.c=vec3(.105,.106,.110)*dot(b.c/PA[1],vec3(.33));a.c=mix(a.c,vec3(dot(a.c,vec3(.33))),.5);Ph p=blend(a,b,smoothstep(.44,.56,m));hi=p.h;put(s,F,p,p.c*(.50+.75*nB),1.5,.75);s.co=.8;}
void slabP(inout Su s,mat2x3 F,vec2 q,vec3 c,float wet){Ph p=photo(6,q);put(s,F,p,c*p.c/PA[6]*(.75+.5*nz(q*.6).y),1.3,.7);s.co=wet;s.cr=mix(.40,.22,wet);}
`;
try{let G=GS.GNDF,B=GS.BOXF;const MG='void main(){vec3 V=eye-P;float dist',MB='vec3 pal(vec2 c)';
G=sub(G,MG,LIB+MG);
G=sub(G,'stone(s,F,q,vec3(.150,.146,.138)*(.62+.62*h.x),.75);','if(ph>.5){if(lane)slabP(s,F,q+h.yz*9.,vec3(.20,.195,.185)*(.62+.62*h.x),.75);else{Ph p=photo(2,q);hi=p.h;put(s,F,p,p.c*(.7+.5*nB),1.2,.6);s.co=.75;s.cr=.26;sm=0.;h.x=.5;}}else stone(s,F,q,vec3(.150,.146,.138)*(.62+.62*h.x),.75);');
G=sub(G,'hi=.75-.6*sm;}','if(ph<.5||lane)hi=.75-.6*sm;}');
G=sub(G,'tar(s,F,q,nB,hi);','if(ph>.5)tarP(s,F,q,nB,hi);else tar(s,F,q,nB,hi);');
G=sub(G,'s.b*=1.-.35*smoothstep(.5,.75,nz(vec2(q.x*.03,z*.55)).y);','if(ph>.5)sm*=.25;s.b*=1.-.35*smoothstep(.5,.75,nz(vec2(q.x*.03,z*.55)).y);');   // the photograph has its own cracks
B=sub(B,MB,LIB+`
void sheetP(inout Su s,mat2x3 F,vec2 q,vec3 paint,float age,float edge,float low){Ph a=photo(9,q),r=photo(8,q+.37);float k=smoothstep(.44,.56,age+.55*(nz(q*.55).x-.5)+.5*(r.h-.5)+.35*edge+.18*low);if(!on(2.))k=0.;Ph p=blend(a,r,k);vec3 c=mix(paint*a.c/PA[9],mix(vec3(dot(r.c,vec3(.33))),r.c,.75)*vec3(.62,.36,.28),k);float bare=smoothstep(.62,.8,edge*.7+a.h*.4)*(1.-k);put(s,F,p,mix(c,vec3(.33,.32,.31),bare),.8,.35);s.me=bare*.9;s.ro=mix(.45,.85,k);s.co=mix(1.,.45,k);s.cr=mix(.13,.36,k);}
void wallP(inout Su s,mat2x3 F,vec2 q,vec3 base,float id,float off){float v=dot(base,vec3(.4,.4,.2));Ph p=photo(id<.42?3:id<.70?4:5,q+id*17.),b=photo(3,q);vec3 c=id<.70?p.c*(id<.42?1.1+3.2*v:.45+1.7*v):base*p.c/PA[5];if(id>=.70){float k=smoothstep(.35,.6,off);p=blend(p,b,k);c=mix(c,b.c*2.,k);}put(s,F,p,c,1.3,.8);s.co=.45;s.cr=.34;}
`+MB);
B=sub(B,'stone(s,F,q,base,an.y>.5?.8:.45);','if(ph<.5)stone(s,F,q,base,an.y>.5?.8:.45);else if(k!=1||an.y>.5)slabP(s,F,q+K.y*9.,base,an.y>.5?.8:.45);');
B=sub(B,'if(!on(2.))off=0.;','if(!on(2.))off=0.;if(ph>.5){wallP(s,F,q,base,fract(K.y*13.),off);off=0.;ed2=1.;}');
B=sub(B,'else if(k==7){','else if(k==7&&ph>.5){float J=.75-abs(fract(P.x/1.5)-.5)*1.5;vec3 h=hash32(vec2(P.x/1.5,3.),4u);slabP(s,F,q+h.xy*7.,vec3(.24,.235,.225)*(.7+.6*h.z),.8);s.b*=mix(.25,1.,smoothstep(.004,.014,J));s.ao*=mix(.5,1.,smoothstep(.0,.03,J));}\n else if(k==8&&ph>.5){Ph p=photo(10,q);put(s,F,p,p.c*.8,1.3,.8);s.co=.55;s.cr=.32;}\n else if(k==5&&ph>.5){Ph p=photo(7,q+K.y*3.);float r=smoothstep(.02,.10,p.c.r-p.c.b);vec3 c=mix(pal(vec2(col.x*.9,.15))*(.4+.6*dot(p.c/PA[7],vec3(.33))),p.c*vec3(1.6,1.1,.8),r);put(s,F,p,c,1.5,1.1);s.co=mix(.9,.4,r);s.cr=mix(.18,.4,r);s.me=.1;}\n else if(k==7){');
B=sub(B,'sheet(s,F,p,N,pc,strip?.27:.34,edge*(strip?1.:.8),strip?.5:low);','if(ph>.5)sheetP(s,F,q,pc,strip?.27:.34,edge*(strip?1.:.8),strip?.5:low);else sheet(s,F,p,N,pc,strip?.27:.34,edge*(strip?1.:.8),strip?.5:low);');
GS.GNDF=G;GS.BOXF=B;}catch(e){console.warn(e.message);window.SCANGROUND={ready:Promise.resolve(e.message),on:0,why:e.message};return;}   // the street then keeps the old surfaces; the picture test prints this line
/* ---------- loading: fetched and unpacked beside the title, written to the card in the first picture of the street (or one a picture if they come later) ---------- */
const DIR=window.SCANDIR||'scan-ground/',IM=[],get=async f=>{const r=await fetch(DIR+f);if(!r.ok)throw Error(f+' '+r.status);const b=await r.blob();try{return await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});}catch(e){return createImageBitmap(b);}};
const A=window.SCANGROUND={LAYERS,on:0,why:''};
A.ready=Promise.all(LAYERS.map(async([n],i)=>{IM[i]=await Promise.all([get(n+'-c.webp'),get(n+'-n.webp')]);})).then(()=>'photos ready',e=>{A.why=e.message;console.warn('scan ground: '+e.message);return'photos: '+e.message;});
const PACK=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D a,b;layout(location=0) out vec4 c;layout(location=1) out vec4 n;
void main(){vec2 u=v*.5+.5;u.y=1.-u.y;vec3 k=textureLod(a,u,0.).rgb,s=textureLod(b,vec2(u.x,u.y*.5),0.).rgb,h=textureLod(b,vec2(u.x,.5+u.y*.5),0.).rgb;c=vec4(mix(k/12.92,pow((k+.055)/1.055,vec3(2.4)),step(.04045,k)),h.r);n=vec4(s,h.g);}`;
let T=null;
function start(gl,o,q){const n=q>1?N/2:N,sh=(k,t)=>{const s=gl.createShader(k);gl.shaderSource(s,t);gl.compileShader(s);return s;},p=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,PACK),an=gl.getExtension('EXT_texture_filter_anisotropic');gl.attachShader(p,sh(gl.VERTEX_SHADER,GS.FSV));gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('scan ground: '+(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p)));
 const mk=F=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(n)+1,F,n,n,NL);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,q>1?4:8);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t;};
 T={gl,o,p,n,i:0,c:mk(gl.SRGB8_ALPHA8),s:mk(gl.RGBA8),f:gl.createFramebuffer()};}
function layer(gl){const i=T.i++,im=IM[i];gl.useProgram(T.p);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(T.o.tri);const up=im.map((m,k)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14+k);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t;});
 gl.uniform1i(gl.getUniformLocation(T.p,'a'),14);gl.uniform1i(gl.getUniformLocation(T.p,'b'),15);gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,T.n,T.n);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T.c,0,i);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,T.s,0,i);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.drawArrays(gl.TRIANGLES,0,3);for(const t of up)gl.deleteTexture(t);gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);
 if(T.i===NL){gl.deleteFramebuffer(T.f);gl.deleteProgram(T.p);for(const t of[T.c,T.s]){gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}}}
const real0=window.STREETREAL;
window.STREETREAL=function(a){real0(a);const{gl,o,U,q}=a,first=!T||T.gl!==gl||T.o!==o;A.on=0;U.ph=0;U.PC=14;U.PN=15;
 if(first){if(T&&T.gl===gl){gl.deleteTexture(T.c);gl.deleteTexture(T.s);}start(gl,o,q);}
 const all=IM.filter(Boolean).length===NL;if(all&&T.i<NL){do layer(gl);while(first&&T.i<NL);}
 gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T.c);gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T.s);gl.activeTexture(gl.TEXTURE0);if(T.i===NL){U.ph=1;A.on=1;}};
})();

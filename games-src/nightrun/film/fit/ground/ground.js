// The surfaces of the street made by code (?shot=1&ground=1): asphalt and brick so far. Nothing is loaded: two passes on the card at the start write colour, height, slope, rough, gaps into the same stack that scan-ground.js reads.
//   Pass A: what lies where (stones in tar; bricks in mortar), heights in real millimetres. Pass B: slope and gaps out of these heights.
//   The numbers in KINDS are the fit (fit.js, targets.json): means of measures of free photographs, never the photographs. No repeat: scan-ground.js throws every brick and every patch of tar anew (free(), brickP()).
(function(){
const COM=`#version 300 es
precision highp float;precision highp int;in vec2 v;uniform float M,K[24];
uint hs(uvec3 q){q=q*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return q.x^(q.y<<7)^q.z;}
ivec2 wr(ivec2 c,ivec2 n){return((c%n)+n)%n;}
vec4 h4(ivec2 c,ivec2 n,int s){uvec3 q=uvec3(wr(c,n),s)*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return vec4(uvec4(q,q.x^(q.y<<7)^(q.z>>3))>>8u)/16777216.;}
float h1(ivec2 c,ivec2 n,int s){return float(hs(uvec3(wr(c,n),s))>>8u)/16777216.;}
float vn(vec2 u,ivec2 n,int s){vec2 p=u*vec2(n),f=fract(p);ivec2 i=ivec2(floor(p));f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i,n,s),h1(i+ivec2(1,0),n,s),f.x),mix(h1(i+ivec2(0,1),n,s),h1(i+1,n,s),f.x),f.y);}
float fb(vec2 u,ivec2 n,int s,int o){float a=.5,r=0.,w=0.;for(int i=0;i<o;i++){r+=a*vn(u,n,s+i);w+=a;n*=2;a*=.55;}return r/w-.5;}   // -.5 to .5
`;
// broken stones: every cell of a grid may hold one, cut by five straight breaks; gives how deep inside (in cells) and which stone
const A=COM+`uniform int kind;layout(location=0) out vec4 c;layout(location=1) out vec4 d;
vec2 stones(vec2 u,int n,int s,float dens,out vec2 lean){vec2 p=u*float(n),f=fract(p);ivec2 i=ivec2(floor(p));float b=-1.,id=0.;lean=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=i+ivec2(x,y);vec4 r=h4(q,ivec2(n),s);if(r.w>dens)continue;vec2 e=f-vec2(x,y)-.15-.7*r.xy;float R=.30+.42*r.z*r.z;if(dot(e,e)>R*R*1.7)continue;float g=9.,a=r.x*37.;for(int k=0;k<5;k++){float t=fract(r.y*float(7+k*5)+r.z*3.1),an=a+(float(k)+.7*t)*1.2566;g=min(g,R*(.62+.55*fract(t*7.3))-dot(e,vec2(cos(an),sin(an))));}if(g>b){b=g;id=fract(r.x*13.7+r.y*5.3+r.z);lean=e*(r.xy-.5);}}return vec2(b,id);}
void tar(vec2 u){float big=fb(u,ivec2(3),1,4),mid=fb(u,ivec2(26),7,3),fine=fb(u,ivec2(int(M*210.)),11,2);
 // K0 share of stones, K1 cell of the largest in mm, K2 height of the stones mm, K3 bright, K4 spread of their brightness, K5 film of tar on them, K6 tar brightness, K7 its grain, K8 pits, K9 wear by place, K10 warm, K11 rough
 float un=1.-K[9]*clamp(big*2.2+mid*.8,-.5,.5);vec2 l1,l2,l3;vec2 w=u+vec2(mid,fb(u,ivec2(41),17,2))*.0035;
 vec2 a=stones(w,int(M*1000./K[1]),21,K[0]*un,l1),b=stones(w+.31,int(M*1000./(K[1]*.60)),31,K[0]*un*1.1,l2),e=stones(w+.67,int(M*1000./(K[1]*.36)),41,K[0]*un*1.2,l3);
 a.x*=K[1];b.x*=K[1]*.60;e.x*=K[1]*.36;vec2 s=a;vec2 ln=l1;float sz=1.;if(b.x>max(s.x,0.)){s=b;ln=l2;sz=.62;}if(e.x>0.&&s.x<=0.){s=e;ln=l3;sz=.35;}
 float in_=smoothstep(-.3,1.1,s.x),dome=1.-exp(-max(s.x,0.)*.9),hg=-K[2]+K[2]*in_*(.35+.65*dome)*(.55+.45*sz)*(.7+.6*fract(s.y*9.))+ln.x*K[2]*sz*1.4+ln.y*K[2]*sz*.9;
 float pit=smoothstep(.62,.80,vn(u,ivec2(int(M*62.)),51)*.6+vn(u,ivec2(int(M*150.)),52)*.4+big*.25);
 hg+=(fine*.9+mid*.8)*K[2]*(1.-.6*in_)-pit*K[8]*(1.-in_)+big*1.2;
 float sh=exp((fract(s.y*17.)-.5+.35*(fract(s.y*41.)-.5))*2.*K[4]),film=smoothstep(.25,.75,fract(s.y*5.)+K[5]-.5+mid*.7+big*.6);
 vec3 tarc=K[6]*vec3(1.+K[10]*.5,1.,1.-K[10])*(1.+fine*2.*K[7]+mid*.9)*(1.+big*.5);
 vec3 st=K[3]*sh*mix(vec3(.97,1.,1.03),vec3(1.12,1.,.80),fract(s.y*29.)*fract(s.y*29.)*.8+K[10]);float rare=step(.975,fract(s.y*53.));st=mix(st,K[3]*vec3(1.15,.52,.18),rare*.8);
 st*=1.+fine*1.1*K[7];st=mix(st,tarc*1.25,film);vec3 col=mix(tarc,st,in_);col*=1.-.55*pit*(1.-in_);col*=mix(1.,.72,smoothstep(1.3,-.2,abs(s.x-.15))*.6);
 float ro=K[11]+.10*(1.-in_)-.08*in_*(1.-film);float z=clamp(hg/16.+.5,0.,.99999)*255.;c=vec4(max(col,.004),1.);d=vec4(floor(z)/255.,fract(z),clamp(ro,0.,1.),1.);}
void brick(vec2 u){
 // K0 bricks across, K1 courses, K2 joint mm, K3 depth of the joint mm, K4 torn edges mm, K5 round corner mm, K6 pushed in or out mm, K7 grain mm, K8..10 colour one, K11..13 colour two, K14..16 mortar, K17 spread from brick to brick, K18 streaks, K19 pits, K20 rough, K21 lime, K22 soot at the core, K23 long ones among them
 ivec2 n=ivec2(int(K[0]),int(K[1]));vec2 pt=M*1000./vec2(n);float yy=u.y*float(n.y);int row=int(floor(yy));float xx=u.x*float(n.x)+.5*float(row&1);ivec2 id=ivec2(int(floor(xx)),row);vec4 r=h4(id,n,3),r2=h4(id,n,5);vec2 f=(vec2(fract(xx),fract(yy))-.5)*pt;
 float w1=fb(u,ivec2(int(M*17.),int(M*24.)),60,3),w2=fb(u,ivec2(int(M*90.)),64,3),fine=fb(u,ivec2(int(M*230.)),68,2),sand=fb(u+.5,ivec2(int(M*170.)),71,3),big=fb(u,ivec2(3),74,3);
 vec2 e=f+(r.xy-.5)*vec2(4.,2.6)+vec2(f.y,-f.x)*(r.z-.5)*.030;e+=vec2(0.,fb(u,ivec2(int(M*3.)),76,2)*K[4]*3.);vec2 hb=(pt-K[2]*(1.+.35*(r2.xy-.5)))*.5;vec2 q=abs(e)-hb+K[5];float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-K[5];sd+=K[4]*(w1*2.2+w2*1.8+fine*.5);
 float chip=smoothstep(.17,.25,fb(u,ivec2(int(M*24.)),80,4)+.12*(r.w-.5))*smoothstep(-13.,-1.,sd);sd+=chip*K[4]*3.;float in_=smoothstep(.9,-.9,sd);
 vec2 su=u+vec2(0.,w1*.004)+r2.xy;float lng=fb(su,ivec2(int(M*9.),int(M*66.)),83,4),str=fb(su+.2,ivec2(int(M*14.),int(M*170.)),88,3);
 float pit=smoothstep(.76,.86,vn(u,ivec2(int(M*120.)),92)*.7+vn(u,ivec2(int(M*52.)),93)*.3);float crk=smoothstep(.030,.0,abs(lng+.12))*smoothstep(.55,.75,r2.z)*.8;
 float hg=mix(-K[3]*(1.+.45*w1)+sand*1.5*K[7],(r.w-.5)*2.*K[6]+dot(e/pt,(r2.zw-.5))*2.4*K[6]+(w1*1.3+lng*1.2+str*.9+w2*.9+fine*.7)*K[7]*1.6-pit*K[19]-crk*1.8-K[3]*.45*exp(sd*.35),in_);
 vec3 mo=vec3(K[14],K[15],K[16])*(1.+sand*1.3+w1*.7+big*.5);float k=smoothstep(.22,.78,.5+(r.x-.5)*.55+(lng*1.7+w1*.9)*K[18]),core=K[22]*smoothstep(-6.,-26.,sd+lng*24.);vec3 c1=vec3(K[8],K[9],K[10]),c2=vec3(K[11],K[12],K[13]),br=mix(c1,c2,k);
 br*=exp((r.y-.5)*2.*K[17]+(str*1.1+lng*.6)*K[18]+(w2*1.5+fine*1.5)*.45);br*=1.-.75*core;br=mix(br,mo*.42,(smoothstep(.030,.004,abs(lng-.02-.10*(r2.x-.5)))*smoothstep(-.05,.15,w1)*.8+.35*smoothstep(-5.,-1.,sd)*smoothstep(-.1,.2,w1))*K[22]*1.6);br*=1.-.6*pit;br*=1.-.6*crk;float lime=K[21]*smoothstep(.08,.40,lng*.5+w2*.5+w1*.5+.22*(r2.w-.5)+.14*smoothstep(-9.,0.,sd));
 br=mix(br,mo*.9,lime);float gone=smoothstep(.02,.20,fb(u,ivec2(int(M*7.)),78,3)+.10*(abs(e.x)>hb.x?1.:0.)-.04)*(1.-in_);mo*=1.-.72*gone;hg-=gone*K[3]*.9;float lip=smoothstep(2.6,.2,abs(sd));vec3 col=mix(mo*(1.-.30*smoothstep(3.,.0,sd)),br,in_)*(1.-.18*lip);
 float ro=K[20]+.05*sand-.05*in_+.1*lng;float z=clamp(hg/32.+.5,0.,.99999)*255.;c=vec4(max(col,.004),1.);d=vec4(floor(z)/255.,fract(z),clamp(ro,0.,1.),1.);}
void main(){vec2 u=v*.5+.5;if(kind==0)tar(u);else brick(u);}`;
const B=COM+`uniform sampler2D a,b;uniform float rg,ak,lo,hi;layout(location=0) out vec4 c;layout(location=1) out vec4 n;int S;
float H(ivec2 p){vec2 t=texelFetch(b,(p+S*4)%S,0).xy;return((t.x*255.+t.y)/255.-.5)*rg;}
void main(){S=textureSize(b,0).x;ivec2 p=ivec2(gl_FragCoord.xy);float mm=M*1000./float(S),h=H(p);vec2 g=vec2(H(p-ivec2(1,0))-H(p+ivec2(1,0)),H(p-ivec2(0,1))-H(p+ivec2(0,1)))/(2.*mm);float o=0.;for(int i=0;i<12;i++){float an=float(i)*2.4,r=1.5+float(i)*.55;vec2 k=vec2(cos(an),sin(an))*r;o+=clamp((H(p+ivec2(round(k)))-h)/(r*mm),0.,1.5);}
 vec4 q=texelFetch(b,p,0);c=vec4(texelFetch(a,p,0).rgb,clamp((h-lo)/(hi-lo),0.,1.));n=vec4(g/sqrt(1.+dot(g,g))*.5+.5,q.z,1./(1.+ak*o/12.));}`;
// name of the layer in scan-ground.js -> which maker, metres of one tile, mean colour, the fit
const KINDS={
 asphalt_02:{kind:0,m:3,rg:16,ak:3,h:[-2.2,1.2],k:[.483,10.9,1.6,.234,.428,.385,.066,.623,1.6,.5,.05,.76]},
 asphalt_01:{kind:0,m:2.08,rg:16,ak:3,h:[-1.8,.8],k:[.8,11,1.4,.08,.2,.35,.08,.3,1.5,.4,.20,.76]},
 clean_asphalt:{kind:0,m:2.1,rg:16,ak:2,h:[-1,.6],k:[.45,7,.5,.085,.4,.35,.055,.8,.4,.2,-.02,.64]},
 brick_wall_10:{kind:1,m:1.9,rg:32,ak:3,h:[-6,1.5],k:[8,22,13,3.8,1.0,3.5,.8,.5,.066,.026,.021,.026,.022,.026,.20,.135,.080,.3,1.0,1.0,.78,.10,.4,0]},
 red_brick:{kind:1,m:1.4,rg:32,ak:2,h:[-6,1.5],k:[6,20,13,4,1.6,6,1,.5,.42,.12,.045,.27,.13,.07,.20,.17,.13,.2,.4,.6,.92,.2,.1,0]},
 factory_brick:{kind:1,m:1.5,rg:32,ak:2,h:[-8,2],k:[5,16,9,6,2.4,5,1.6,.9,.30,.14,.07,.22,.125,.075,.36,.31,.21,.25,.5,1.4,.85,.35,.1,0]}};
let gl0=null,pr;
const make=(gl,VS)=>{const sh=(k,t)=>{const s=gl.createShader(k);gl.shaderSource(s,t);gl.compileShader(s);return s;},V=sh(gl.VERTEX_SHADER,VS),mk=t=>{const p=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,t);gl.attachShader(p,V);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('ground: '+(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p)));return p;};pr=[mk(A),mk(B)];gl0=gl;};
// writes layer i of the two stacks (colour + height, slope + rough + gaps), n points wide; the three corners of the full picture must be bound
function bake(gl,VS,name,C,N,i,n,cut){if(gl0!==gl)make(gl,VS);const D=cut||KINDS[name],u=(p,k)=>gl.getUniformLocation(p,k),tx=[0,1].map(k=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14+k);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,k?gl.RGBA8:gl.SRGB8_ALPHA8,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t;}),fb=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,n,n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const at=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];tx.forEach((t,k)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,at[k],gl.TEXTURE_2D,t,0));gl.drawBuffers(at);
 const set=p=>{gl.useProgram(p);gl.uniform1f(u(p,'M'),D.m);gl.uniform1fv(u(p,'K[0]'),Float32Array.from({length:24},(_,j)=>D.k[j]||0));};
 gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,null);
 set(pr[0]);gl.uniform1i(u(pr[0],'kind'),D.kind);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.framebufferTextureLayer(gl.FRAMEBUFFER,at[0],C,0,i);gl.framebufferTextureLayer(gl.FRAMEBUFFER,at[1],N,0,i);tx.forEach((t,k)=>{gl.activeTexture(gl.TEXTURE14+k);gl.bindTexture(gl.TEXTURE_2D,t);});
 set(pr[1]);gl.uniform1i(u(pr[1],'a'),14);gl.uniform1i(u(pr[1],'b'),15);gl.uniform1f(u(pr[1],'rg'),D.rg);gl.uniform1f(u(pr[1],'ak'),D.ak);gl.uniform1f(u(pr[1],'lo'),D.h[0]);gl.uniform1f(u(pr[1],'hi'),D.h[1]);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);tx.forEach(t=>gl.deleteTexture(t));}
// how the surfaces are laid: tar in random patches, the higher stones win at the border; every brick is one of the 176 of the tile, changed in the middle of the mortar
// cracks where the tar tore: one family along the road every 6 m, one across every 10 m, there only in stretches, 3 to 40 mm wide, the edge eaten away by the stones; never thinner than a point of the picture, but fainter
const CRACK='float slit(float x,float w,float p){return w<.0008?0.:smoothstep(w+p,w*.4,abs(x))*min(1.,2.5*w/p);}float tear(vec2 q,float h){float p=.6*(length(dX)+length(dY));vec4 m=nz(q*.07),n=nz(q*.9),j=nz(q*4.);float a=(q.y+q.x*.06+(m.x-.5)*2.4+(n.x-.5)*.26+(j.x-.5)*.07)/6.3,b=(q.x+q.y*.25+(m.y-.5)*2.6+(n.y-.5)*.24+(j.y-.5)*.07)/9.7,ka=smoothstep(.47,.58,nz(vec2(q.x*.019,floor(a)*.37)).y),kb=smoothstep(.48,.58,nz(vec2(q.y*.03,floor(b)*.41+.2)).z);return max(slit((fract(a)-.5)*6.3,(.004+.09*max(n.z-.42,0.))*ka*(.4+h),p),slit((fract(b)-.5)*9.7,(.003+.04*max(n.w-.45,0.))*kb*(.4+h),p));}';
const FREE='float k=nz(q*.043+float(l)*.31).y*14.,i=floor(k),f=k-i;vec3 a=hash32(vec2(i,l),51u),b=hash32(vec2(i+1.,l),51u);if(f<.3)return photo(l,q+a.xy*9.);if(f>.7)return photo(l,q+b.xy*9.);Ph A=photo(l,q+a.xy*9.),B=photo(l,q+b.xy*9.);float m=smoothstep(.40,.60,f+(B.h-A.h)*.35);return Ph(mix(A.c,B.c,m),mix(A.h,B.h,m),mix(A.g,B.g,m),mix(A.ro,B.ro,m),mix(A.ao,B.ao,m));',BRICK='vec2 s=vec2(PM[3]/8.,PM[3]/22.),c=q/s;c.y=floor(c.y);c.x=floor(c.x+.5*mod(c.y,2.));vec3 h=hash32(c+vec2(300.,40.),53u);return photo(3,q+s*vec2(floor(h.x*8.),2.*floor(h.y*11.)));';
window.GROUNDFIT={KINDS,bake,CRACK,FREE,BRICK,on:new URLSearchParams(location.search).get('ground')==='1'};
})();

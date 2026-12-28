// Shaders of the 3D street (avenue-street.js). room() and ringWave() come from still-glsl.js, the glow from city-glsl.js; both and the film curve after cab-9-chase (MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase).
// st = how many of the twelve passes are on (?step=N): 1 light and film curve, 2 noise, 3 bumps, 4 rough and shiny, 5 dark corners, 6 shadow, 7 light through cloth, 8 mirror, 9 light on water, 10 rim, 11 fog, 12 glow.
(function(){
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;
`;
const cut=(a,b)=>{const s=STILLGLSL.BOXF+STILLGLSL.GNDF,i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('street: text of still-glsl.js has changed: '+a);return s.slice(i,j);};
const ROOM=cut('vec3 room(','\nvoid main').replace(/#if LOW[\s\S]*?#endif/,''),RING=cut('void ringWave(','\nvoid main');
const LIB=`
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 hash33(ivec3 p){return vec3(pcg3(uvec3(p))>>8u)*(1./16777216.);}
vec3 hash32(vec2 p,uint s){return hash33(ivec3(ivec2(floor(p)),int(s)));}
`;
// light and air for everything. LM: 0 light on the house fronts, 1 light on the ground; LP the lamps nearest to the fight; FP the flashes
const AIR=LIB+`
uniform vec3 eye,KD,KC,AM,TINT;uniform float T,st;uniform sampler2D NZ;uniform sampler2DArray LM;uniform sampler2DShadow SH;uniform mat4 SV;uniform vec4 LP[NL],FP[NF],LX;uniform vec3 LC[NL],FC[NF];
bool on(float k){return st>k-.5;}
vec4 nz(vec2 p){return texture(NZ,p);}
float fb(vec2 p){return nz(p).x*.55+nz(p*3.1+.37).y*.3+nz(p*9.7+.11).z*.15;}
vec3 wallL(float x,float y,float l){return textureLod(LM,vec3((x-LX.x)*LX.y,y/16.,0.),l).rgb;}
vec3 groundL(float x,float z,float l){return textureLod(LM,vec3((x-LX.x)*LX.y,(z+64.)/80.,1.),l).rgb;}
float shadow(vec3 P,vec3 N){if(!on(6.))return 1.;vec3 u=(SV*vec4(P+N*.035,1)).xyz*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.||u.z>1.)return 1.;float s=0.,a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.0030,b=a+float(i)*2.4;s+=texture(SH,vec3(u.xy+r*vec2(cos(b),sin(b)*1.2),u.z-.0008));}return s*.125;}
vec3 fog(vec3 c,vec3 P){if(!on(11.))return c;float d=length(P-eye);float a=1.-exp(-max(d-13.,0.)*.0155*(1.1-.45*smoothstep(0.,16.,P.y)));vec3 h=(mix(vec3(.012,.016,.032),vec3(.004,.006,.014),smoothstep(0.,20.,P.y))+TINT*.014)+groundL(P.x,clamp(P.z,-60.,2.),5.)*.030*exp(-P.y*.12);return mix(c,h,a);}
vec3 bump(vec3 n,vec3 P,float h){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,n),q=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*q);return normalize(abs(d)*n-g+n*1e-9);}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
// diffuse light D and shine S
void lights(vec3 P,vec3 N,vec3 V,float ro,float wrap,float dyn,out vec3 D,out vec3 S){ro=on(4.)?clamp(ro,.07,1.):.6;D=vec3(0);S=vec3(0);
 float k=dot(N,KD),s=(k>-wrap?shadow(P,N):0.)*mix(1.,.13,smoothstep(-2.,-9.,P.z));float pl=.5+.5*sin(P.x*.7306+P.z*.12);s*=.16+.84*smoothstep(.12,.85,pl);D+=KC*max((k+wrap)/(1.+wrap),0.)*s;S+=KC*ggx(max(dot(N,normalize(KD+V)),0.),max(ro,.22))*max(k,0.)*s*.8;
 for(int i=0;i<NL;i++){vec3 l=LP[i].xyz-P;float d2=dot(l,l);l/=sqrt(d2);float a=LP[i].w/(d2+.6),n=dot(N,l);D+=LC[i]*a*max((n+wrap)/(1.+wrap),0.)*dyn;S+=LC[i]*a*ggx(max(dot(N,normalize(l+V)),0.),max(ro,.16))*max(n,0.);}
 for(int i=0;i<NF;i++){if(FP[i].w<=0.)continue;vec3 l=FP[i].xyz-P;float d2=dot(l,l);l/=sqrt(d2);float a=FP[i].w/(d2+.35),n=dot(N,l);D+=FC[i]*a*max((n+.25)/1.25,0.);S+=FC[i]*a*ggx(max(dot(N,normalize(l+V)),0.),max(ro,.2))*max(n,0.);}}
// what a shiny thing sees round itself: dark road, a band of lit shops, haze above
vec3 around(vec3 P,vec3 r,float ro){vec3 g=groundL(P.x+r.x*4.,clamp(P.z+r.z*4.,-60.,4.),2.+ro*4.)*.05,w=wallL(P.x+r.x*9.,3.+r.y*9.,2.+ro*4.)*.12+TINT*.05;float h=smoothstep(-.25,.10,r.y)*smoothstep(1.,.15,r.y);vec3 c=mix(g,w,h)+vec3(.030,.036,.055)*smoothstep(.1,.9,r.y);float b=smoothstep(.86,1.,sin(r.x*11.+r.y*2.)*.5+.5)*h;return c*(1.+b*3.*(1.-ro));}
`;
const BOXV=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in vec4 C;layout(location=5)in vec4 D;layout(location=6)in vec4 E;
uniform mat4 VP;uniform float flip;out vec3 P,L,Nn;flat out vec3 Ln,S;flat out vec4 col,X,K;
void main(){L=p*B.xyz;Ln=n;S=B.xyz;col=C;X=D;K=vec4(A.w,B.w,E.z,E.w);float a=E.x,b=E.y;mat3 R=mat3(cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a))*mat3(1,0,0,0,cos(b),sin(b),0,-sin(b),cos(b));P=A.xyz+R*L;Nn=R*n;gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);}`;
const BOXF=HEAD+AIR+ROOM+`in vec3 P,L,Nn;flat in vec3 Ln,S;flat in vec4 col,X,K;out vec4 o;uniform sampler2D WD;uniform float flip,low;
float word(vec2 u,float w,float n,bool up,out float gl){vec2 c;if(up){float y=(1.-u.y)*n,i=floor(y);c=vec2((i+.14+u.x*.72)/n,1.-fract(y));}else c=u;c=clamp(c,0.,1.);vec2 g=vec2(mod(w,2.),floor(w/2.));vec2 t=(g+vec2(c.x,1.-c.y))/vec2(2.,16.);vec2 q=texture(WD,t).rg;gl=q.y;return q.x;}
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),N=normalize(Nn);int k=int(K.x+.5);vec3 an=abs(Ln);vec2 uv=an.z>.5?vec2(L.x*sign(Ln.z),L.y):an.x>.5?vec2(-L.z*sign(Ln.x),L.y):L.xz,sz=an.z>.5?S.xy:an.x>.5?S.zy:S.xz;float dist=length(eye-P),fw=dist*.0012;
 vec2 e=sz*.5-abs(uv);float ed=min(e.x,e.y);vec3 c=col.rgb,em=vec3(0);float ro=K.z,me=K.w,h=0.,ao=1.,wrap=.1,seed=K.y;
 vec2 q=an.y>.5?P.xz:vec2(P.x*an.z+P.z*an.x+P.x*.0,P.y);float n1=fb(q*.09+seed*3.),n2=fb(q*.45+seed*7.);
 if(k==4){float f=.94+.06*sin(T*7.+seed*50.);vec3 g=col.rgb*col.a*f;if(on(12.)==false)g=min(g,vec3(1.2));o=vec4(fog(g,P),1);return;}
 if(k==3){vec2 u=uv/sz+.5;float gl,a=0.;bool fr=Ln.z>.5;if(fr){vec2 m=X.y>.5?vec2(.06,.05/max(X.z,1.)):vec2(.18/max(X.z,2.),.13);vec2 w=(u-m)/(1.-2.*m);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)a=word(w,X.x,X.z,X.y>.5,gl);else gl=0.;}
  float fl=hash33(ivec3(int(seed*999.),int(T*3.),2)).x>.985?.5:1.;float rim=smoothstep(.055,.03,ed);
  if(X.w>.5){em=fr?mix(col.rgb*(.75+.45*u.y),vec3(.02),a)*col.a*.62*(1.-.8*rim):col.rgb*.25;}else{c=vec3(.022,.024,.03);em=fr?(mix(col.rgb,vec3(1.),.35)*a*col.a*1.25+col.rgb*gl*.55+col.rgb*rim*.9)*fl:vec3(0);}ro=.3;if(!on(12.))em=min(em,vec3(1.1));}
 else if(k==2){vec3 nn=N;vec3 d=refract(-V,nn,.75);vec3 tx=an.z>.5?vec3(1,0,0):vec3(0,0,-sign(Ln.x)),ty=vec3(0,1,0);vec3 dv=vec3(dot(d,tx),d.y,max(-dot(d,nn),.05));bool shop=X.y>.5;vec2 cs=shop?vec2(2.6,sz.y):sz;vec2 w=shop?vec2(P.x*an.z+P.z*an.x,uv.y+sz.y*.5)/cs:uv/sz+.5;
  vec3 r=room(shop?w:w+floor(vec2(seed*91.,seed*37.)),vec3(dv.xy/cs,dv.z/cs.x),shop?1.0:1.3,uint(seed*997.)+7u,X.x,false)*(shop?.62:.50);
  if(shop&&an.z>.5){float y=uv.y+sz.y*.5;vec2 gx=vec2(P.x*3.1,y*2.4);vec3 hh=hash32(gx,5u);vec2 gf=fract(gx);if(y<1.35&&hh.x<.80&&gf.x>.12&&gf.x<.88&&gf.y<.25+hh.y*.6)r=mix(r,(.12+hh.zxy*.55)*vec3(1.,.8,.55)*(.55+.5*gf.y),.85);if(abs(gf.y-.02)<.03&&y<1.4)r*=.4;}
  float f=.05+.75*pow(1.-max(dot(N,V),0.),5.);vec3 rf=reflect(-V,N);float dr=on(9.)?smoothstep(.60,.70,nz(P.xy*vec2(1.9,.55)+vec2(0,T*.02)).z):0.;em=r*(1.-f)*(1.+.5*dr)*(on(2.)?.75+.5*n2:1.)+(on(8.)?around(P,rf,.1)*f*2.2:vec3(0));c=vec3(.01);ro=.08;}
 else if(k==7){vec2 u=uv/sz+.5,g=floor(u*vec2(48.,72.))/vec2(48.,72.);float s=X.x+floor(T*.12)*.7;float a=fb(g*vec2(.22,.33)+s),b=sin(g.y*9.+T*.7+s*4.)*.5+.5;vec3 w=mix(col.rgb,col.rgb.zxy,smoothstep(.35,.65,a));em=w*(.25+b*a*1.6)*(.55+.45*step(.2,fract(u.y*72.)))*(Ln.z>.5?1.:.1)*1.1;}
 else{
  if(k==1&&on(2.)){vec2 g;float m;vec3 hh;if(X.x<.5){c*=.82+.36*n2;h=n2*.012;}else if(X.x<1.5){g=vec2(q.x/.25,q.y/.078);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);m=max(smoothstep(.44,.48,f.x),smoothstep(.36,.46,f.y));hh=hash32(g,3u);c*=.65+.7*hh.x;c=mix(c,vec3(.20,.19,.18),m*.7*smoothstep(.05,.01,fw));h=-m*.010;}else if(X.x<2.5){g=q/vec2(.46,.30);vec2 f=abs(fract(g)-.5);m=max(smoothstep(.475,.49,f.x),smoothstep(.46,.485,f.y));hh=hash32(g,4u);c*=.85+.3*hh.x;c*=1.-.6*m;h=-m*.006;ro=.35;}else{c*=.75+.5*n2;h=n2*.01+nz(q*1.7).z*.004;}}
  if(k==5){float y=fract(uv.y/.115);h=.022*sin(y*3.1416);c*=.55+.45*smoothstep(0.,.35,y);float ru=smoothstep(.55,.72,n2+.25*smoothstep(.4,-1.2,uv.y));if(on(2.)){c=mix(c,vec3(.19,.085,.035),ru*.8);ro=mix(ro,.8,ru);}}
  if(k==8&&on(2.)){vec2 g=sz.x>sz.y?uv:uv.yx;float gr=nz(vec2(g.x*.06,g.y*1.6)+seed*5.).y;c*=.62+.75*gr;h=gr*.005;ro=.65;}
  if(k==9&&on(2.)){float ru=smoothstep(.56,.68,n1*.5+n2*.55+.10*smoothstep(.15,.0,ed)+.10*smoothstep(sz.y*.5,-sz.y*.5,uv.y));c=mix(c*(.85+.3*n2),vec3(.21,.085,.03)*(.6+.8*n1),ru);ro=mix(ro,.85,ru);me*=1.-ru;h=ru*.004*n2;}
  if(k==10){vec2 g=vec2(P.x,P.z)*9.;vec3 hh=hash32(g,uint(X.x)+9u);vec2 f=fract(g)-.5;c=mix(vec3(.10,.07,.04),mix(vec3(.75,.30,.05),mix(vec3(.30,.50,.10),vec3(.70,.55,.12),step(.5,hh.y)),step(.4,hh.x)),smoothstep(.5,.3,length(f)));h=sqrt(max(.25-dot(f,f),0.))*.05;}
  if(k==11){vec2 cs=vec2(1.7,3.0),w=vec2(uv.x+floor(seed*50.)*1.7,P.y)/cs,f=fract(w);vec2 g=min(f-vec2(.17,.24),vec2(.83,.86)-f);if(min(g.x,g.y)>0.&&an.y<.5){vec2 u=(f-vec2(.17,.24))/vec2(.66,.62);vec3 tx=an.z>.5?vec3(1,0,0):vec3(0,0,-sign(Ln.x)),d=refract(-V,N,.75);vec3 dv=vec3(dot(d,tx),d.y,max(-dot(d,N),.05));vec2 z=floor(w)+vec2(floor(seed*50.),0);em=low>.5?vec3(.3,.2,.1)*step(hash32(z,3u).x,X.x):room(z+clamp(u,.002,.998),vec3(dv.xy/vec2(1.1,1.8),dv.z/1.1),1.4,uint(seed*990.)+3u,X.x,false)*.55;float fr=max(smoothstep(.05,.03,abs(u.x-.5)),max(smoothstep(.04,.02,abs(u.y-.62)),smoothstep(.06,.03,min(min(u.x,1.-u.x),min(u.y,1.-u.y)))));em*=1.-fr;c=vec3(.03);ro=mix(.1,.5,fr);}else{c*=.7+.6*n1;float b=smoothstep(.0,.05,min(g.x,g.y)+.06);ao*=mix(.6,1.,b);}}
  if(k==6){wrap=.35;if(on(2.))c*=.8+.4*n2;}
  if(on(2.)&&k!=6&&k!=10){float run=smoothstep(.50,.72,nz(vec2(q.x*.55+seed,q.y*.035)).y);c*=1.-.40*run*(1.-an.y);c*=mix(1.,.72+.5*n1,.8);c*=mix(1.,.55,smoothstep(.9,.0,P.y)*(1.-an.y)*step(P.z,-9.7));}
  float wear=smoothstep(.028,.006,ed)*(.4+.9*n2);if(on(2.)&&me>.3)c=mix(c,vec3(.40,.40,.41),wear*.55);else if(on(2.))c*=1.+.35*wear*smoothstep(4.,1.,dist*.12);
  if(on(3.)){if(dist<34.)N=bump(N,P,h);vec3 a=an.z>.5||an.y>.5?vec3(1,0,0):vec3(0,0,1),b=an.y>.5?vec3(0,0,1):vec3(0,1,0);float bv=min(.022,min(sz.x,sz.y)*.2);N=normalize(N+(a*sign(dot(P,a)*0.+uv.x)*smoothstep(bv,0.,e.x)+b*sign(uv.y)*smoothstep(bv,0.,e.y))*.55);}
  if(on(4.)){float wet=an.y>.5?.75:.35;wet*=smoothstep(.35,.65,n1+.12);ro=mix(ro,.16,wet*.6);}
 }
 if(on(5.)){float g=k==2?1.:mix(.62,1.,smoothstep(0.,.16,ed+.03));ao*=mix(1.,g,step(.3,min(sz.x,sz.y)));ao*=mix(.45,1.,smoothstep(0.,.55,P.y+an.y));}
 vec3 D,Sp;lights(P,N,V,ro,wrap,.55,D,Sp);float nw=smoothstep(-16.,-9.,P.z)*smoothstep(-6.,-12.5,P.z);float deep=smoothstep(-13.6,-16.,P.z);
 vec3 bk=mix(groundL(P.x,P.z,1.5)*(.35+.65*exp(-P.y*.22))*.42,wallL(P.x,P.y,.5)*(an.z>.5?.25:an.y>.5?.2:.13),nw);bk=mix(bk,groundL(P.x,P.z,2.)*exp(-P.y*.13)*.75,deep);D+=bk+AM*(.55+.45*N.y);
 if(k==6&&on(7.)){D+=(bk*1.5+vec3(1.,.74,.45)*.55)*vec3(1.,.92,.8);}
 vec3 f0=mix(vec3(.04),c,me);vec3 rf=on(4.)?around(P,reflect(-V,N),ro)*(f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.)*(1.-ro))*(1.2-ro):vec3(0);
 vec3 r=(c*(1.-me)*D+Sp*f0*2.2+rf*2.)*ao+em;o=vec4(fog(min(r,vec3(24)),P),1);}`;
// a figure or a thing: skin on bones, then placed in the street
const FIGV=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in vec2 C;uniform mat4 VP;uniform vec4 BN[54];uniform vec4 M;uniform vec2 TR;uniform float flip;centroid out vec3 P,N,Q;flat out vec4 mt;centroid out vec4 col;
void main(){int a=int(B.z+.5)*3,b=int(B.w+.5)*3;vec4 r0=mix(BN[b],BN[a],C.x),r1=mix(BN[b+1],BN[a+1],C.x),r2=mix(BN[b+2],BN[a+2],C.x);vec4 h=vec4(p,1);vec3 w=vec3(dot(r0,h),dot(r1,h),dot(r2,h))*M.w,k=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));w.xz=vec2(w.x*TR.x+w.z*TR.y,-w.x*TR.y+w.z*TR.x);k.xz=vec2(k.x*TR.x+k.z*TR.y,-k.x*TR.y+k.z*TR.x);P=w+M.xyz;N=k;Q=p;col=A;mt=vec4(B.xy,0,0);gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);}`;
const FIGF=HEAD+AIR+`centroid in vec3 P,N,Q;flat in vec4 mt;centroid in vec4 col;out vec4 o;uniform float flip,dang,hit,seed,dim,hero;
void main(){if(flip<0.&&P.y<0.)discard;vec3 V=normalize(eye-P),n=normalize(N);vec3 c=col.rgb;vec3 nx=dFdx(n),ny=dFdy(n);float sv=min(dot(nx,nx)+dot(ny,ny),.6),ro=col.a,me=mt.x,g=mt.y,cloth=(1.-me)*smoothstep(.36,.46,ro)*step(g,.5);
 vec3 a=abs(n);vec2 q=a.x>a.z?Q.zy:Q.xy;float n2=fb(q*.8+seed),n1=fb(q*2.7+seed*3.);
 if(on(2.)){c*=mix(1.,.78+.44*n2,.9);if(me>.3){float ru=smoothstep(.55,.70,n2*.6+n1*.45);c=mix(c,vec3(.20,.09,.04),ru*.45*(1.-hero));ro=mix(ro,.75,ru*.6);c*=.85+.3*nz(q*vec2(.4,5.)).y;}else{c*=1.-.30*smoothstep(.55,.75,fb(q*vec2(1.4,.5)+.3+seed))*(1.-smoothstep(.2,1.3,Q.y));}}
 if(on(3.)){float f=nz(vec2(q.x*.75+q.y*.55,q.y*1.55-q.x*.4)+seed).x*.7+nz(q*3.1+seed).y*.18;n=bump(n,P,cloth*f*.052+(1.-cloth)*nz(q*2.4).z*.0016);}
 float wet=on(4.)?smoothstep(.25,.9,n.y)*.8+.25:0.;if(on(4.)){float dr=smoothstep(.70,.78,nz(q*4.3+vec2(0,T*.012)).z);ro=mix(ro,ro*.74,wet*cloth);ro=mix(ro,.16,dr*.45);c*=1.-.22*wet*cloth;}ro=min(1.,sqrt(ro*ro+sv*.55));
 vec3 D,S;lights(P,n,V,ro,cloth*.25+.05,1.,D,S);float up=n.y*.5+.5;vec3 G=groundL(P.x,P.z,3.);D+=AM*(.55+.75*up)+G*(.05+.09*(1.-up))+TINT*.035*up;
 float nv=max(dot(n,V),0.);vec3 f0=mix(vec3(.045),c,me),F=f0+(1.-f0)*pow(1.-nv,5.);vec3 r=c*(1.-me)*D+min(S,vec3(9.))*mix(vec3(.034),f0*1.2,me)*(2.4-1.0*cloth);if(on(4.))r+=around(P,reflect(-V,n),ro)*F*(1.25-ro)*mix(2.4,1.1,cloth);
 if(on(10.)){float w=pow(1.-nv,2.6);vec3 b=normalize(vec3(sign(n.x)*.75,.45,-.5));float s=max(dot(n,b),0.);r+=(TINT*.55+vec3(.26,.32,.46)+(hero>.5?vec3(.55,.30,.08):vec3(0)))*w*s*1.25*mix(.7,1.3,smoothstep(.1,1.4,P.y-0.));}
 float ao=on(5.)?mix(.55,1.,smoothstep(0.,.45,P.y+.12*n.y)):1.;r*=ao;
 if(g>.5){vec3 e=vec3(0);float cap=on(12.)?1.:.35;if(g<1.45)e=(g>1.2?vec3(1.5,.10,.08):col.rgb*(hero>.5?1.15:2.4));else if(g<2.5)e=vec3(1.,.055,.02)*(1.0+5.*dang)*(.85+.15*sin(T*9.+seed*9.));else if(g<3.5)e=vec3(1.,.09,.02)*(dang*dang*3.2)*(.4+.6*smoothstep(.0,.25,fract(Q.x*3.+T)));else e=vec3(.16,.34,.52)*(.40+.35*n2)+vec3(1.,.08,.03)*dang*.9;r+=e*(1.-dim)*cap;}
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*nv),hit);r*=1.-.45*dim;o=vec4(fog(min(r,vec3(24)),P),1);}`;
const SHF=HEAD+`out vec4 o;void main(){o=vec4(0);}`;
const CARV=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;uniform mat4 VP;uniform float flip;out vec3 P,N,Q;flat out vec4 col;flat out float m;
void main(){float c=cos(A.w),s=sin(A.w);P=A.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);N=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);Q=p;m=n.w;col=B;gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);}`;
const CARF=HEAD+AIR+`in vec3 P,N,Q;flat in vec4 col;flat in float m;out vec4 o;uniform float flip;
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),n=normalize(N),c=col.rgb,em=vec3(0);float ro=.24,me=.35;vec2 q=abs(n.y)>.6?Q.xz:Q.xy;float n1=fb(q*.7+col.a),n2=fb(q*2.3+col.a*3.);
 if(m<.5){if(on(2.)){c*=.8+.4*n1;float ru=smoothstep(.56,.66,n1*.55+n2*.5+.10*smoothstep(.7,.25,Q.y));c=mix(c,vec3(.20,.085,.035),ru*.8);ro=mix(ro,.8,ru);c*=mix(1.,.45,smoothstep(.62,.30,Q.y));}float sm=min(abs(Q.x-.42),abs(Q.x+.62));if(Q.y<1.05)c*=1.-.7*smoothstep(.02,.006,sm);if(on(4.))ro=mix(ro,.10,smoothstep(.62,.68,nz(q*5.+vec2(0,-T*.03)).z)*.7);}
 else if(m<1.5){c=vec3(.006,.008,.011);ro=.22;me=0.;}else if(m<2.5){c=vec3(.02);ro=.9;me=0.;}else if(m<3.5){em=vec3(1.,.13,.03)*2.6;}else if(m<4.5){em=vec3(1.,.90,.72)*8.;}else if(m<5.5){em=vec3(1.,.72,.30)*2.2;}else if(m<6.5){c=vec3(.03);ro=.5;me=0.;}else{c=vec3(.32);ro=.3;me=1.;}
 vec3 D,S;lights(P,n,V,ro,.05,.8,D,S);D+=groundL(P.x,P.z,1.5)*(.24+.12*n.y)+AM*(.5+.5*n.y);float nv=max(dot(n,V),0.);vec3 f0=mix(vec3(.05),c,me),F=f0+(1.-f0)*pow(1.-nv,5.);vec3 r=c*(1.-me*.6)*D+S*.09;if(on(4.))r+=around(P,reflect(-V,n),ro)*(F*(m<1.5&&m>.5?.45:1.)+.03)*(1.1-ro)*2.2;if(on(5.))r*=mix(.35,1.,smoothstep(.10,.55,Q.y));if(!on(12.))em=min(em,vec3(1.2));o=vec4(fog(r+em,P),1);}`;
// the ground: paving where one plays, a road with lines, a pavement behind; wet everywhere, with the picture of the street in it
const GNDV=HEAD+`layout(location=0)in vec2 p;uniform mat4 VP;uniform float cx;out vec3 P;void main(){P=vec3(cx+p.x*150.,0.,p.y*70.-61.);gl_Position=VP*vec4(P,1);}`;
const GNDF=HEAD+AIR+RING+`in vec3 P;out vec4 o;uniform sampler2D MR;uniform vec2 R;uniform float PL[7];uniform vec4 DG[3],CR[8],FT[12],CS[24],ZB,GP[7];uniform float nmir;
void main(){vec3 V=eye-P;float dist=length(V);V/=dist;vec2 q=P.xz;float z=q.y;int pl=0;for(int i=1;i<6;i++)if(q.x>PL[i])pl=i;float nA=fb(q*.05),nB=fb(q*.21),nC=nz(q*1.9).z,big=nz(q*.031+.4).x,ro=.75,h=0.;vec3 c;
 bool lane=z>-2.9&&z<2.9,road=z<-3.2&&z>-9.6,side=false;for(int i=0;i<7;i++)if(z<-9.9&&abs(q.x-GP[i].x)<GP[i].y*.5-(z<-13.?0.:0.))side=true;float fw=dist*.0022;
 if(lane){vec2 t=pl==1?vec2(2.4,2.9):pl==2?vec2(1.7,1.45):pl==3?vec2(.30,.29):pl==4?vec2(1.2,.725):pl==5?vec2(.58,.58):vec2(1.45,.966);vec2 g=vec2(q.x+(mod(floor(z/t.y),2.)<.5?0.:t.x*.5),z)/t;vec3 hh=hash32(g,5u);vec2 f=(.5-abs(fract(g)-.5))*t;float m=smoothstep(.012+fw,.004,min(f.x,f.y));
  vec3 b=pl==1?vec3(.235,.225,.205):pl==2?vec3(.27,.245,.205):pl==3?vec3(.235,.205,.18):pl==4?vec3(.24,.25,.255):pl==5?vec3(.25,.24,.27):vec3(.235,.245,.265);c=b*vec3(.25,.29,.36);if(on(2.)){c*=.80+.26*hh.x+.30*(nB-.5);c*=.85+.30*nC;c*=1.-.35*smoothstep(.55,.72,nA);}c*=1.-.62*m*(on(2.)?1.:.3);h=-m*.0035+nC*.0016+(pl==3?sqrt(max(0.,min(f.x,f.y)))*.03:0.);if(pl==1&&on(2.))c*=1.-.45*smoothstep(.60,.70,fb(q*.13+.2));if(pl==2&&on(2.))c=mix(c,vec3(.36,.27,.16),smoothstep(.52,.62,nA*.6+nB*.4)*.7);
  if(pl==5&&abs(z+2.35)<.14)c=mix(vec3(.52,.50,.44),c,m);float ed=min(abs(z-2.55),abs(z+2.6));c=mix(c,vec3(.24,.24,.23)*(.5+.6*nB),.75*smoothstep(.055+fw*.5,.055-fw*.5,ed)*smoothstep(.36,.5,nB+.2*nC));}
 else if(road||side){c=vec3(.060,.062,.068);if(on(2.)){c*=.75+.5*nC+.3*(nB-.5);c*=mix(1.,.62,step(.66,hash32(q/vec2(3.1,2.7),7u).x));c*=1.-.5*smoothstep(.02,.0,abs(fb(q*.06+.2)-.5));}h=nC*.004;float k=0.;if(road){k=smoothstep(.07,.05,abs(z+6.35))*step(fract(q.x/3.2),.5);k=max(k,smoothstep(.06,.04,min(abs(z+3.55),abs(z+9.25))));if(abs(q.x-ZB.x)<ZB.y){k=step(fract(q.x/1.0),.5)*step(abs(z+6.4),2.9);}}c=mix(c,vec3(.40,.40,.38),k*smoothstep(.32,.55,nB+.15*nC));}
 else{vec2 g=q/vec2(.62,.62);vec2 f=(.5-abs(fract(g)-.5))*.62;float m=smoothstep(.014+fw,.004,min(f.x,f.y));c=vec3(.15,.15,.155)*(on(2.)?(.7+.5*hash32(g,6u).x+.4*(nB-.5)):1.)*(1.-.5*m);if(z>2.9){c=vec3(.050,.052,.058)*(.7+.6*nC);m=0.;}h=-m*.003;}
 float pud=on(8.)?smoothstep(.50,.56,big*.45+nA*.40+nB*.15-.075+(lane?.17*smoothstep(.75,.0,abs(abs(z)-2.55)):.16*smoothstep(1.3,.1,min(abs(z+3.3),abs(z+9.5))))):0.;vec3 N=vec3(0,1,0);if(on(3.)&&dist<40.)N=bump(N,P,h*(1.-pud));
 vec2 g1=vec2(0),g2=vec2(0);if(on(9.)&&dist<45.){ringWave(q*2.1,T,11u,g1);ringWave(q*3.4+9.,T+.37,12u,g2);g1=(g1+g2)*smoothstep(45.,20.,dist);}
 for(int i=0;i<12;i++){float a=FT[i].z;if(a<=0.||a>.55)continue;vec2 d=q-FT[i].xy;float r=length(d),e=r-a*1.5;if(on(9.))g1+=d/max(r,.01)*cos(e*34.)*exp(-e*e*90.)*(1.-a/.55)*1.6*FT[i].w;}
 vec3 D,S;lights(P,N,V,mix(.5,.13,pud),.05,.8,D,S);D+=groundL(q.x,z,0.)*(lane?.34:.5)+AM;float ao=1.;if(on(5.)){for(int i=0;i<24;i++){if(CS[i].w<=0.)continue;vec2 d=(q-CS[i].xy)/CS[i].z;ao*=1.-CS[i].w*exp(-dot(d,d)*1.6);}ao*=mix(.45,1.,smoothstep(.0,.45,abs(z+2.9)))*mix(1.,.35,smoothstep(-12.2,-13.,z)*(side?0.:1.));for(int i=0;i<8;i++){vec2 d=abs(q-CR[i].xy)-vec2(2.0,.72);if(CR[i].z>0.)ao*=mix(.10,1.,smoothstep(-.30,.45,max(d.x,d.y)));}}
 for(int i=0;i<8;i++){if(CR[i].z<=0.)continue;float w=CR[i].w;vec2 d=vec2((q.x-CR[i].x)*w-2.2,z-CR[i].y);float dx=max(d.x,0.),f=smoothstep(0.,1.2,dx)*exp(-dx*.28)*exp(-d.y*d.y/(.25+dx*.22));D+=vec3(1.,.86,.66)*f*1.5;float bx=max(-d.x-4.4,0.),b=smoothstep(0.,.8,bx)*exp(-bx*.6)*exp(-d.y*d.y);D+=vec3(1.,.13,.03)*b*.9;}
 // danger is red light thrown on the ground where the blow will land
 vec3 rd=vec3(0);for(int i=0;i<3;i++){float w=DG[i].w;if(w<=0.)continue;float a=min(DG[i].x,DG[i].y),b=max(DG[i].x,DG[i].y),f=step(a,q.x)*step(q.x,b),y=z-DG[i].z,lw=.022+fw*.5;f*=exp(-y*y/(lw*lw))*2.6;vec2 sp=vec2(q.x-DG[i].y,y-.16*sin(T*7.+float(i)));f+=exp(-dot(sp,sp)/.16)*.75+exp(-pow(length(sp)-.42,2.)/.0012)*.9;rd+=vec3(1.,.045,.02)*f*w;}
 vec3 r=c*(D*mix(1.,.55,pud)*(on(4.)?1.:1.1)*(1.-.4*min(rd.r,1.))+rd*3.)*ao+S*mix(.030,.050,pud)*ao+rd*.30;
 if(on(8.)&&nmir>.5){vec2 sc=gl_FragCoord.xy/R;float ru=mix(on(4.)?.62:.3,.05,pud);vec2 w=(nz(q*.41+T*.012).xy-.5)*mix(.020,.010,pud)+(g1)*mix(.006,.022,pud);w*=14./(dist+6.);vec3 m=vec3(0);float ws=0.;for(int i=0;i<7;i++){float a=float(i-3)*.42,k=exp(-a*a*1.1);m+=min(textureLod(MR,sc+w+vec2(0,a*ru*.085),ru*4.2).rgb,vec3(6.))*k;ws+=k;}m/=ws;float vn=max(V.y,0.),F=.02+.98*pow(1.-vn,5.);F=clamp(F*mix(2.0,3.0,pud)+mix(.09,.22,pud),0.,1.);r=r*(1.-F*.6)+m*F*mix(.62,1.,pud);}
 o=vec4(fog(min(r,vec3(24)),P),1);}`;
const FSV=HEAD+`layout(location=0)in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.99999,1.);}`;
const SKYF=HEAD+AIR+`in vec2 v;out vec4 o;uniform vec3 rx,uy,fw;void main(){vec3 d=normalize(fw+rx*v.x+uy*v.y);vec3 c=on(11.)?fog(vec3(0),eye+d*300.):vec3(.012,.016,.03);c*=.8+.5*fb(d.xy*.4+T*.001);
 // the city beyond the last house: towers in haze, their windows, the glow of the streets below
 float a=atan(d.x,-d.z),e=d.y/max(length(d.xz),.01);for(int i=0;i<3;i++){float w=.045-.011*float(i),g=a/w+float(i)*3.7,id=floor(g);vec3 k=hash33(ivec3(int(id),i,77));float H=(.05+.24*k.x*k.x)*(1.25-.3*float(i));if(e<H&&abs(fract(g)-.5)<.36+.12*k.y){vec2 q=vec2(fract(g)*13.,e/w*17.),z=floor(q);vec3 r=hash33(ivec3(int(id)*31+int(z.x),int(z.y)+500,i));vec2 f=abs(fract(q)-.5);c=mix(vec3(.010,.013,.024),vec3(.022,.026,.046),float(i)*.5)+TINT*.01;c+=step(r.x,.13+.12*k.z)*step(max(f.x,f.y),.30)*mix(vec3(1.,.62,.28),vec3(.45,.68,1.),step(.6,r.y))*(.05+.20*r.z*r.z);}}
 c+=(vec3(.10,.055,.030)+TINT*.05)*exp(-max(e,0.)*9.);o=vec4(c,1);}`;
const BAKEV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;uniform vec4 LX;uniform int m;out vec2 q;flat out vec4 a,b;
void main(){a=A;b=B;float R=14.;q=(m==0?A.xy:A.xz)+p*R;vec2 u=vec2((q.x-LX.x)*LX.y,m==0?q.y/16.:(q.y+64.)/80.);gl_Position=vec4(u*2.-1.,0,1);}`;
const BAKEF=HEAD+`in vec2 q;flat in vec4 a,b;uniform int m;out vec4 o;void main(){vec3 P=m==0?vec3(q,-13.):vec3(q.x,0,q.y),l=a.xyz-P;float d2=dot(l,l),c=(m==0?max(l.z,.35):max(l.y,.2))/sqrt(d2+.1),w=max(1.-dot(l,l)/196.,0.);o=vec4(b.rgb*b.w*c/(d2+.8)*w*w,1);}`;
// light sprites and mist. type 0 glow, 1 streak from a to b, 2 mist (covers), 3 cone of light from a down to b, 4 ring of spray lying on the ground
const GLOWV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec4 C;uniform mat4 VP;uniform vec3 eye,rt,up;uniform vec2 R;uniform float px;out vec2 q;flat out vec4 c;flat out float sd;out vec3 P;
void main(){int t=int(C.w+.5);vec3 a=A.xyz,b=B.xyz;float w=A.w;sd=B.w;c=C;vec2 e=vec2(p.x,p.y);if(t==0||t==2||t==5){q=vec2(e.x*2.-1.,e.y);P=a+(rt*q.x+up*q.y)*w;}else if(t==4){q=vec2(e.x*2.-1.,e.y);P=a+vec3(q.x*w,0,q.y*w);}else{vec3 d=b-a,v=normalize(eye-a),s=normalize(cross(d,v)+1e-6);float l=length(a-eye),mw=max(w,l*px*.75);c.rgb*=w/mw;float k=t==3?mix(.10,1.,e.x):1.;P=mix(a,b,e.x)+s*e.y*mw*k;q=vec2(e.x,e.y);}gl_Position=VP*vec4(P,1);}`;
const GLOWF=HEAD+`in vec2 q;flat in vec4 c;flat in float sd;in vec3 P;out vec4 o;uniform sampler2D NZ;uniform float T;void main(){int t=int(c.w+.5);float r=length(q);if(t==0){float g=exp(-r*r*5.)*smoothstep(1.,.7,r);o=vec4(c.rgb*g,0);}else if(t==1){float g=(1.-q.y*q.y)*smoothstep(0.,.35,q.x)*smoothstep(1.02,.94,q.x);o=vec4(c.rgb*g*(.35+q.x),0);}else if(t==2){float n=texture(NZ,q*.16+sd*7.+vec2(0,-T*.02)).x*.6+texture(NZ,q*.42+sd*3.).y*.4,a=smoothstep(1.,.25,r)*smoothstep(.30,.62,n);a*=sd<0.?.0:1.;o=vec4(c.rgb*a,a*.72);}else if(t==5){float n=texture(NZ,q*.13+sd).x*.65+texture(NZ,q*.37+sd*1.7).y*.35,a=smoothstep(1.,.1,r)*smoothstep(.36,.66,n);o=vec4(c.rgb*a,a*.30);}else if(t==3){float g=(1.-abs(q.y))*(1.-q.x)*(1.-q.x)*smoothstep(0.,.05,q.x);o=vec4(c.rgb*g*g*1.2,0);}else{float e=r-.72;o=vec4(c.rgb*exp(-e*e*70.)*smoothstep(1.,.9,r),0);}}`;
const RAINV=HEAD+LIB+`layout(location=0)in vec2 p;uniform mat4 VP;uniform vec3 eye,fw,wind;uniform float T;uniform vec2 R;uniform sampler2D BL;out vec3 c;out vec2 q;
void main(){vec3 h=hash33(ivec3(gl_InstanceID,5,9)),k=hash33(ivec3(gl_InstanceID,8,2)),bx=vec3(26,16,26),mv=wind*(.85+.3*k.x),ct=eye+fw*13.;vec3 x=(fract(h+(mv*T-ct)/bx)-.5)*bx+ct;vec4 a=VP*vec4(x-mv*.011,1),b=VP*vec4(x+mv*.011,1);if(a.w<2.5||x.y<.05){gl_Position=vec4(2,2,2,1);return;}vec2 as=vec2(R.x/R.y,1),s0=a.xy/a.w*as,s1=b.xy/b.w*as,d=s1-s0;float l=length(d);d/=max(l,1e-5);float w=clamp(R.y*.0060/a.w,.8,2.2)/R.y;vec2 s=mix(s0,s1,p.x)+vec2(-d.y,d.x)*p.y*w*2.;gl_Position=vec4(s/as,a.z/a.w,1);vec3 e=textureLod(BL,clamp((s0+s1)/as*.25+.5,0.,1.),0.).rgb;c=(e*1.1+vec3(.035,.042,.055))*(.30+.5*k.y)*smoothstep(2.5,5.,a.w);q=p;}`;
const RAINF=HEAD+`in vec3 c;in vec2 q;out vec4 o;void main(){o=vec4(c*(1.-q.y*q.y)*4.*q.x*(1.-q.x),0);}`;
// dark corners from the depth of the picture, half size
const AOF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D D;uniform vec2 nf,t;uniform vec2 R;float z(vec2 u){float d=texture(D,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
void main(){vec2 u=v*.5+.5;float c=z(u);if(c>60.){o=vec4(1);return;}vec3 P=vec3(v*t*c,c);vec2 px=1./R;float r1=z(u+vec2(px.x,0)),r2=z(u-vec2(px.x,0)),u1=z(u+vec2(0,px.y)),u2=z(u-vec2(0,px.y));vec3 dx=abs(r1-c)<abs(r2-c)?vec3((v+vec2(2.*px.x,0))*t*r1,r1)-P:P-vec3((v-vec2(2.*px.x,0))*t*r2,r2),dy=abs(u1-c)<abs(u2-c)?vec3((v+vec2(0,2.*px.y))*t*u1,u1)-P:P-vec3((v-vec2(0,2.*px.y))*t*u2,u2);vec3 N=normalize(cross(dy,dx));if(N.z>0.)N=-N;
 float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=0.,W=.34;for(int i=0;i<10;i++){float r=(float(i)+.6)/10.,b=a+float(i)*2.4;vec2 w=u+vec2(cos(b),sin(b))*r*W/(t*c)*.5;float d=z(w);vec3 Q=vec3((w*2.-1.)*t*d,d)-P;float l=length(Q);s+=max(dot(Q/max(l,1e-4),N)-.12,0.)*smoothstep(W*1.6,W*.4,l);}o=vec4(vec3(clamp(1.-s*.24,.25,1.)),1);}`;
const FINF=HEAD+LIB+`in vec2 v;out vec4 o;uniform sampler2D S,BL,AO;uniform vec2 R,Ra;uniform float T,expo,st,grey;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
float lu(vec2 u){vec3 c=texture(S,u).rgb*expo;c=c/(1.+c);return dot(c,vec3(.3,.6,.1));}
void main(){vec2 u=v*.5+.5;vec3 c=texture(S,u).rgb;{vec2 p=1./R;float a=lu(u+p*vec2(-1,-1)),b=lu(u+p*vec2(1,-1)),d=lu(u+p*vec2(-1,1)),e=lu(u+p),m=lu(u),hi=max(m,max(max(a,b),max(d,e))),lo=min(m,min(min(a,b),min(d,e)));if(hi-lo>max(.03,hi*.12)){vec2 g=vec2(d+e-a-b,a+d-b-e);g/=min(abs(g.x),abs(g.y))+max((a+b+d+e)*.03,.008);g=clamp(g,-6.,6.)*p;vec3 A=texture(S,u-g/6.).rgb,B=texture(S,u+g/6.).rgb;A/=1.+max(A.r,max(A.g,A.b));B/=1.+max(B.r,max(B.g,B.b));vec3 q=(A+B)*.5;c=q/max(1.-max(q.r,max(q.g,q.b)),.02);}}if(st>4.5){float a=0.;for(int i=0;i<4;i++)a+=texture(AO,u+(vec2(i&1,i>>1)*2.-1.)/Ra).r;a*=.25;float l=max(c.r,max(c.g,c.b));c*=mix(a,1.,smoothstep(.5,1.6,l));}
 if(st>11.5)c=c*.94+texture(BL,u).rgb*.15;c*=expo;float r2=dot(v*vec2(.55,.5),v*vec2(.55,.5));c*=1.-.42*r2*r2*3.;c*=mix(1.,.42,smoothstep(.70,1.,u.y));if(st>.5)c=aces(c);else c=clamp(c,0.,1.);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.06);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));vec3 g=hash33(ivec3(gl_FragCoord.xy,int(T*24.)));c+=(g.x+g.y-1.)*.013;o=vec4(c,1);}`;
const N=(s,l,f)=>s.replace(/\bNL\b/g,l).replace(/\bNF\b/g,f);
const api={FSV,BAKEV,BAKEF,GLOWV,GLOWF,RAINV,RAINF,AOF,FINF,SHF,BOXV,BOXF:N(BOXF,7,3),FIGV,FIGF:N(FIGF,7,3),CARV,CARF:N(CARF,7,3),GNDV,GNDF:N(GNDF,7,3),SKYF:N(SKYF,7,3),NL:7,NF:3};
window.STREETGLSL=api;
})();

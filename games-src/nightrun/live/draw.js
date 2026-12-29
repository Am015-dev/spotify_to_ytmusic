/* Nightrun live: what happens in every picture. LIVE.start(gl, world, surf, light, opt) once, then LIVE.draw(cam, movers).
   cam    { eye, at, up, fov (degrees, upright), t (seconds), blur 0..1, lamps: up to 4 moving { p, c, r }, lines: [{ a, b, w, c }] light without a body (flame, trail, halo: a = b) }
   movers [{ m: Float32Array 16, kind: name given to LIVE.mover(name, floats, 9 | 11, look), size: metres for its shade }]
   cam.cars = the cars of this picture, see cars.js; cam.only = stop at the lit street: S.b = light, S.a.d = depth, S.ex = the lens
   Order: wet mirror (half, no small things) > street and movers, 4 samples a point > haze (half, 10 steps through the points in the air) > both together, lines, rain > glow > film curve and speed lines > enlarged sharply.
   PASS[1..12] = the twelve passes of knowledge/3d-look/17: ?step=N the first N, ?pass=N all but N. */
(function () {
  const L = window.LIVE, Q = new URLSearchParams(location.search), PASS = Array.from({ length: 13 }, (_, i) => Q.get('step') !== null ? +(i <= +Q.get('step')) : +(+Q.get('pass') !== i || !i));
  const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DArray;
#define PI 3.14159265
uniform float P[13],LEN,T;uniform vec3 eye;
vec3 bulb(vec3 t){return t*t*t*24.;}float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}`;
  const AIR = `uniform sampler3D air;
// every second piece of the street is turned by half: go into its own space first
bool own(inout vec3 p){float k=floor(p.z/LEN);p.z-=k*LEN;bool t=mod(k,2.)>.5;if(t){p.x=-p.x;p.z=LEN-p.z;}return t;}
vec3 airR(vec3 p,float k){return bulb(textureLod(air,vec3((k*18.+clamp((p.x+17.)*.5,0.,17.)+.5)/126.,((p.y-.6)*.5+.5)/28.,p.z/LEN),0.).rgb);}
// beside and above the measured air: the even glow of the city, so that no colour stands in the sky as a curtain
vec3 airK(vec3 p){own(p);float q=exp(-max(abs(p.x)-15.,0.)*.055-max(p.y-34.,0.)*.05);return mix((airR(vec3(0.,14.,20.),6.)+airR(vec3(0.,14.,60.),6.)+airR(vec3(0.,14.,100.),6.))*.15*exp(-max(p.y-20.,0.)*.012),airR(p,6.),q);}vec3 airL(vec3 p,vec3 n){if(own(p))n.xz=-n.xz;vec3 a=n*n;return a.x*airR(p,n.x>0.?0.:1.)+a.y*airR(p,n.y>0.?2.:3.)+a.z*airR(p,n.z>0.?4.:5.);}
vec3 nightSky(vec3 d){float h=max(d.y,0.);return mix(vec3(.040,.046,.095),vec3(.008,.016,.046),pow(h,.45));}
const float DEN=.0046;float den(float y){return DEN*(.55+.75*exp(-max(y,0.)*.06));}`;
  const LIT = AIR + `
uniform sampler2D dice;uniform samplerCube C0,C1,C2;uniform sampler2D mir;uniform vec4 lp[4],lc[4],sh[10];uniform vec2 px;uniform float mode;   // mode 0 the picture, 1 in the wet mirror or a cube (cheaper)
vec3 cube(int i,vec3 d,float l){i=i%3;return i==0?textureLod(C0,d,l).rgb:i==1?textureLod(C1,d,l).rgb:textureLod(C2,d,l).rgb;}
// mirror pictures every 40 m, pulled straight to the walls of the street
vec3 env(vec3 p,vec3 r,float ro){if(own(p))r.xz=-r.xz;float g=clamp(p.z/40.-.5,0.,1.999),i=floor(g),f=smoothstep(.2,.8,g-i),l=6.*sqrt(ro);vec3 iv=1./(r+vec3(1e-5));float tx=max((17.-p.x)*iv.x,(-17.-p.x)*iv.x),ty=r.y>0.?(75.-p.y)*iv.y:-p.y*iv.y,t=min(max(tx,0.),max(ty,0.));vec3 h=p+r*min(t,120.);int k=int(i);return mix(cube(k,h-vec3(0.,11.,i*40.+20.),l),cube(k+1,h-vec3(0.,11.,i*40.+60.),l),f);}
float ggx(float nh,float a){a*=a;float d=nh*nh*(a-1.)+1.;return a/(PI*d*d);}
vec3 spec(vec3 n,vec3 v,vec3 l,vec3 f0,float ro){vec3 h=normalize(v+l);float a=max(ro*ro,.003),nl=max(dot(n,l),0.),nv=max(dot(n,v),.03),vh=max(dot(v,h),0.);return (f0+(1.-f0)*pow(1.-vh,5.))*ggx(max(dot(n,h),0.),a)*.25/(max(nl,.1)*max(nv,.1)*.0+max(mix(2.*nl*nv,nl+nv,a),.05))*nl*2.;}
vec3 fres(vec3 f0,float nv,float ro){return f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);}
// four lamps that move: engine, shots, whatever flies by
vec3 four(vec3 p,vec3 n,vec3 v,vec3 al,vec3 f0,float ro){vec3 s=vec3(0);for(int i=0;i<4;i++){vec3 q=lp[i].xyz-p;float d2=dot(q,q),r=lp[i].w;if(r<=0.||d2>r*r)continue;vec3 l=q/sqrt(d2);float w=1.-d2/(r*r);vec3 e=lc[i].rgb*w*w/(d2+.4);s+=e*(al/PI*max(dot(n,l),0.)+(mode<.5?spec(n,v,l,f0,max(ro,.12)):vec3(0)));}return s;}
float shade(vec3 p,vec3 n){if(P[6]<.5)return 1.;float s=1.;for(int i=0;i<10;i++){float r=sh[i].w;if(r<=0.)continue;vec3 q=sh[i].xyz-p;float d2=dot(q,q);s*=1.-clamp(max(dot(n,q),0.)*r*r/(d2*sqrt(d2)+r*r*.4),0.,.8);}return s;}
vec4 outp(vec3 c,float mv){return mode>.5?vec4(min(c,vec3(40.)),1.):vec4(min(c,vec3(60.))/(1.+min(lum(c),60.)),mv);}
vec3 airy(vec3 c,vec3 p,float d){float m=1.-exp(-d*den(p.y));return P[11]>.5?mix(c,airK(mix(eye,p,.5))*.34+nightSky(vec3(0,.1,1))*.8,m):c;}`;
  L.LAY = Object.fromEntries(L.LAYERS.map((k, i) => [k, i]));
  const NUM = `const int LAMP=${L.LAY.emit},ROOM=${L.LAY.room},GLASS=${L.LAY.glass},FAR=${L.LAY.far},CONC=${L.LAY.concrete},RUST=${L.LAY.rust},PAINT=${L.LAY.paint},SLAB=${L.LAY.slabs};\n`;
  const VS = HEAD + `layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 tn;layout(location=3)in vec2 uv;layout(location=4)in vec2 u2;layout(location=5)in float la;layout(location=6)in vec3 ti;layout(location=7)in vec3 em;
uniform mat4 VP;uniform vec2 off;out vec3 W,N,Tn,Ti;out vec2 U,U2;flat out ivec2 l;flat out vec3 E;void main(){vec3 s=off.y>.5?vec3(-1,1,-1):vec3(1);W=p*s+vec3(0,0,off.x+(off.y>.5?LEN:0.));N=n*s;Tn=tn.xyz*s;Ti=ti;U=uv;U2=abs(u2);l=ivec2(la+.5,u2.x>=0.?1:0);E=em;gl_Position=VP*vec4(W,1.);}`;
  const FS = HEAD + NUM + LIT + `uniform sampler2DArray sC,sN,sR;uniform sampler2D sum,way;uniform vec4 mean[16];uniform float far;uniform vec2 off;in vec3 W,N,Tn,Ti;in vec2 U,U2;flat in ivec2 l;flat in vec3 E;out vec4 o;
${L.SCAN?L.SCAN.LIB:''}
void main(){vec3 V=eye-W;float d=length(V);V/=d;vec3 ng=normalize(N),t=normalize(Tn),b=cross(ng,t);bool small=l.y==0,up=ng.y>.8&&W.y<.5;int la=l.x;bool pane=la==GLASS,lit=max(E.r,max(E.g,E.b))>0.;
${L.SCAN?L.SCAN.FS:` vec3 q=vec3(U,float(la)),al,rm;vec4 nh=vec4(.5,.5,1.,.5);
 vec2 wv=abs(ng.x)>.5?W.zy:abs(ng.y)>.5?W.xz:W.xy;float big=texture(dice,wv*.021).r*.5+texture(dice,wv.yx*.0067+.3).g*.5,run=texture(dice,vec2(wv.x*.13,wv.y*.007)).b;
 if(P[2]>.5)al=texture(sC,q).rgb*(.62+.76*big);else al=mean[la].rgb;al*=Ti;
 rm=P[4]>.5?texture(sR,q).rgb:vec3(.6,0.,1.);nh=texture(sN,q);bool gives=la==LAMP||la==ROOM||la==FAR;if(gives)al*=.25;
 if(!up&&P[2]>.5&&!pane&&!lit){float k=smoothstep(.42,.72,run);al*=1.-.55*k;rm.r=mix(rm.r,rm.r*.6,k);}
 float wet=0.;if(up){wet=smoothstep(.40,.60,big*.80+(1.-nh.b)*.20);al*=mix(.62,.30,wet);rm.r=mix(rm.r*.62,.03,wet);rm.g=0.;}
 vec3 n=ng;if(P[3]>.5&&mode<.5){vec2 g=(nh.xy*2.-1.)*(up?mix(.75,.03,wet):1.)*(1.-smoothstep(60.,170.,d)*.6);n=normalize(ng+t*g.x+b*g.y);}`}
 // light worked out before: how much falls here and from where
 vec3 I,D;I=bulb(textureLod(sum,U2,0.).rgb);D=textureLod(way,U2,0.).rgb*2.-1.;if(off.y>.5)D.xz=-D.xz;if(small){I=mix(I,airL(W+ng*.5,n),.62);D*=.4;}if(far>.5){I=nightSky(ng)*3.;D=vec3(0);}
 // light that runs along the front: it comes up and down the street and grazes the wall, so joints, plates and bricks show from the ship
 if(!up&&mode<.5&&far<.5&&!pane&&!lit&&abs(ng.y)<.6&&P[3]>.5){vec3 n2=normalize(ng+(n-ng)*2.4),q=W+ng*1.6;vec3 a=vec3(0);for(int i=0;i<2;i++){float z=i==0?1.:-1.;a+=airL(q,vec3(0.,0.,z))*max(dot(n2,normalize(vec3(ng.x*.42,.10,z+ng.z*.4))),0.);}a+=airL(q,vec3(0,-1,0))*max(dot(n2,normalize(ng*.5+vec3(0,-1,0))),0.)*.8;float r=(lum(airL(q,n2))+.01)/(lum(airL(q,ng))+.01);I=I*clamp(r,.4,2.2)*1.2+a*1.15;}
 if(P[1]<.5){I=vec3(.5);D=vec3(0);}
 float dl=min(length(D),.96),way2=(1.-dl+dl*4.*max(dot(n,D/max(dl,.01)),0.)*.5)/(1.-dl+dl*4.*max(dot(ng,D/max(dl,.01)),.12)*.5);way2=min(way2,2.6);float ao=P[5]>.5?rm.b:1.,sd=mode<.5?shade(W,ng):1.;
 float nv=max(dot(n,V),0.),ro=clamp(rm.r,.03,1.),me=rm.g;vec3 f0=mix(vec3(.04),al,me),dif=al*(1.-me);
 vec3 c=dif/PI*I*way2*ao*sd;vec3 F=fres(f0,nv,ro);
 vec3 r=reflect(-V,n);
 if(mode<.5){c+=I*dl*spec(n,V,normalize(D+ng*.02),f0,max(ro,.28))*ao*sd*.8;
  vec3 e;if(up&&P[8]>.5){vec2 s=gl_FragCoord.xy*px+n.xz*vec2(.10,.35)*(.25+ro);float lo=ro<.06?.6:1.+ro*4.5;e=vec3(0);/* a wet road draws lamps out into long upright bands */for(int i=-2;i<=2;i++)e+=textureLod(mir,s+vec2(0.,float(i)*(.010+.05*min(ro,.4))),lo).rgb*(i==0?.32:abs(i)==1?.22:.12);}else e=env(W,r,ro);
  c+=e*F*mix(ao,1.,.3)*(up?1.:mix(clamp(lum(I)*2.2,.25,1.),1.,.35))*(up?mix(5.,3.2,wet):1.);}
 else c+=I*.3*F;
 c+=four(W,n,V,dif,f0,ro)*ao;
 if(lit)c=c*.35+${L.SCAN?'(la==LAMP&&P[2]>.5?signC(q,E):E*texture(sC,q).rgb)':'E*(P[2]>.5?texture(sC,q).rgb:mean[la].rgb)'};
 if(mode>.5)c=airy(c,W,d);
 o=outp(c,0.);}`;
  // ships and cars: 9 floats (place, normal, material + tone, part + edge, shade) or 11 (place, normal, colour, k, takes paint)
  const MV = HEAD + `layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 a;layout(location=3)in vec2 k;uniform mat4 VP,M;uniform float form;uniform vec3 pal[12],paint;out vec3 W,N,O,On;out vec4 al;out vec3 rm;flat out vec3 E;
void main(){W=(M*vec4(p,1.)).xyz;N=mat3(M)*n;O=p;On=n;E=vec3(0);
 if(form<10.){int m=int(floor(a.x+.5));float tone=(a.x-float(m))/.4,ed=(a.y-floor(a.y+.5))/.4;al=vec4(pal[clamp(m,0,11)]*(1.+.42*tone),clamp(ed,0.,1.));rm=vec3(m==4?.08:m==3||m==9?.55:m==2||m==10?.34:.42,m==2||m==3||m==10?1.:m<2||m==8?.35:0.,a.z);if(m==5)E=pal[5];else if(m==7||m==11)E=pal[7];else if(m==6)E=pal[6]*1.01;}
 else{bool pt=k.y>.5;al=vec4(pt?paint*a*1.6:a,0.);rm=vec3(pt?.30:k.x>2.5?.07:.55,pt?.15:0.,smoothstep(-.1,.7,p.y)*.7+.3);if(k.x>1.5&&k.x<2.5)E=a;}
 gl_Position=VP*vec4(W,1.);}`;
  const MF = HEAD + NUM + LIT + `uniform sampler2DArray sC,sN,sR;uniform float rim;in vec3 W,N,O,On;in vec4 al;in vec3 rm;flat in vec3 E;out vec4 o;
void main(){vec3 V=eye-W;float d=length(V);V/=d;vec3 ng=normalize(N),n=ng,a=abs(On);vec2 q=a.x>a.y&&a.x>a.z?O.zy:a.y>a.z?O.xz:O.xy;vec4 s=texture(dice,q*.35),s2=texture(dice,q*.11+.4),sn=texture(sN,vec3(q*.45,RUST)),sm=texture(sN,vec3(q*.21+.4,PAINT));
 vec3 c=al.rgb;float ro=rm.r,me=rm.g;float wear=smoothstep(.62,.88,s2.r+al.a*.36);if(P[2]>.5){c*=.62+.76*s2.r;c=mix(c,vec3(.24,.23,.23),wear*step(.01,al.a)*.75);c*=1.-.35*smoothstep(.55,.8,s.r);vec4 g=texture(dice,vec2(O.x*.10,O.z*.9+O.y*.7)),g2=texture(dice,O.xz*.23+.7);float so=smoothstep(.42,.72,g.b*.7+g2.g*.35);c=mix(c,vec3(.022,.019,.018),so*.78);c=mix(c,vec3(.12,.055,.028),smoothstep(.62,.74,g2.r*.75+s.b*.3)*.6);ro=mix(ro,.62,so*.7);}if(P[4]>.5){ro=clamp(ro*(.65+.8*s.g)-.12*wear,.08,1.);me=mix(me,1.,wear*step(.01,al.a));}else{ro=.5;me=0.;}
 if(P[3]>.5&&mode<.5)n=normalize(ng+(sn.xyx*2.-1.)*.16+(sm.yxy*2.-1.)*.14);
 vec3 f0=mix(vec3(.045),c,me),dif=c*(1.-me),I=P[1]>.5?airL(W,n):vec3(.5);float ao=P[5]>.5?rm.b:1.,nv=max(dot(n,V),0.);vec3 F=fres(f0,nv,ro),r=reflect(-V,n);
 vec3 x=dif/PI*I*ao;if(mode<.5)x+=env(W,r,ro)*F*(.35+.65*ao)*1.3;x+=four(W,n,V,dif,f0,ro)*ao*.35;
 if(P[10]>.5&&mode<.5)x+=rim*pow(1.-nv,3.)*(airL(W,normalize(-V+vec3(0,.9,0)))*.55+vec3(.03,.05,.09))*ao;
 {vec3 g=vec3(lum(airL(W,vec3(1,0,0)))-lum(airL(W,vec3(-1,0,0))),lum(airL(W,vec3(0,1,0)))-lum(airL(W,vec3(0,-1,0))),lum(airL(W,vec3(0,0,1)))-lum(airL(W,vec3(0,0,-1))));float k=length(g);if(k>.001&&P[1]>.5&&mode<.5){g/=k;x+=(dif/PI*max(dot(n,g),0.)*1.6+spec(n,V,normalize(g+vec3(0,.15,0)),f0,max(ro,.22))*2.4)*airL(W,g)*min(1.,k*2.)*ao;}}
 if(max(E.r,max(E.g,E.b))>0.){x=E;if(E.r>9.05){vec2 h=vec2(O.y-.08,abs(O.z)-1.68);float q=dot(h,h);x=E*(.05+1.5*exp(-q*14.))*mix(vec3(1),vec3(1.,.55,.35),smoothstep(.02,.25,q));}}if(mode>.5)x=airy(x,W,d);o=outp(x,1.);}`;
  // cars: pictures baked in Blender (cars.js); normal kept in the car's own space
  const CV = HEAD + `layout(location=0)in vec4 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in mat4 M;layout(location=7)in vec4 pa;uniform mat4 VP;out vec3 W,O,Ng;out vec2 U;flat out mat3 R;flat out vec4 Pa;flat out int K;void main(){vec3 q=p.xyz/8000.;O=q;W=(M*vec4(q,1.)).xyz;R=mat3(M);Ng=n;U=uv;Pa=pa;K=int(p.w+.5);gl_Position=VP*vec4(W,1.);}`;
  const CF = HEAD + LIT + `uniform sampler2D cC,cN,cR;uniform float rim;in vec3 W,O,Ng;in vec2 U;flat in mat3 R;flat in vec4 Pa;flat in int K;out vec4 o;
void main(){vec3 V=eye-W;float d=length(V);V/=d;vec3 c=texture(cC,U).rgb,m=texture(cR,U).rgb,ng=normalize(R*Ng),n=P[3]>.5?normalize(R*(texture(cN,U).xyz*2.-1.)):ng;if(P[2]<.5)c=vec3(.4);
 float ro=P[4]>.5?m.r:.5,ao=P[5]>.5?m.g*m.g:1.,me=K==5||K==7?1.:0.;bool glass=K==1;c*=mix(vec3(1),Pa.rgb*1.7,m.b);
 // rain on the top sides: small drops that catch light
 vec4 dr=texture(dice,O.xz*3.1+Pa.xy*7.);if(ng.y>.35&&mode<.5)n=normalize(n+vec3(dr.r-.5,0.,dr.g-.5)*.10*smoothstep(60.,15.,d));
 vec3 f0=mix(vec3(.045),c,me),dif=c*(1.-me),I=P[1]>.5?airL(W+ng*.4,n):vec3(.5);float nv=max(dot(n,V),0.);vec3 F=fres(f0,nv,ro),r=reflect(-V,n);
 // under the sills the road is dark
 I*=mix(.35,1.,smoothstep(-.05,.6,O.y));
 vec3 x=dif/PI*I*ao*1.4;
 if(glass){vec3 v=V*R;float t=max(O.y-.62,0.)/max(v.y,.12);vec2 q=O.xz-v.xz*t;float s=0.;for(int i=0;i<2;i++){vec2 a=abs(vec2(q.x+.10+float(i)*.92,abs(q.y)-.37))-vec2(.17,.17);s=max(s,smoothstep(.10,-.04,length(max(a,0.))+min(max(a.x,a.y),0.)));}s=max(s,.55*smoothstep(.62,.80,q.x));vec3 up=airL(W,vec3(0,1,0));x=mix(vec3(.010),vec3(.085,.070,.055),s)*(up+I)*.30*(1.-F);}
 if(mode<.5)x+=env(W,r,ro)*F*(.25+.75*ao)*1.25;else x+=I*.25*F;x+=four(W,n,V,dif,f0,max(ro,.1))*ao;
 if(P[1]>.5&&mode<.5){vec3 g=vec3(lum(airL(W,vec3(1,0,0)))-lum(airL(W,vec3(-1,0,0))),lum(airL(W,vec3(0,1,0)))-lum(airL(W,vec3(0,-1,0))),lum(airL(W,vec3(0,0,1)))-lum(airL(W,vec3(0,0,-1))));float k=length(g);if(k>.001){g/=k;x+=spec(n,V,normalize(g+vec3(0,.2,0)),f0,max(ro,.2))*1.6*airL(W,g)*min(1.,k*2.)*ao;}}
 if(K==2)x+=vec3(7.,6.2,5.)*Pa.w*c;else if(K==3)x+=vec3(7.,.35,.16)*(Pa.w>0.?1.:0.)*m.g;else if(K==10)x+=vec3(1.2,6.,11.);else if(K==11)x+=vec3(3.,1.7,.45);
 if(mode>.5)x=airy(x,W,d);o=outp(x,1.);}`;
  const SV = HEAD + `layout(location=3)in mat4 M;uniform mat4 VP;out vec2 q;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k*vec2(3.1,1.6);vec3 w=(M*vec4(q.x,0.,q.y,1.)).xyz;if(w.y>2.)w.y=-50.;else w.y=.085-.16*abs(w.x)/11.;gl_Position=VP*vec4(w,1.);}`, SF = `#version 300 es
precision highp float;in vec2 q;out vec4 o;void main(){vec2 a=abs(q)-vec2(1.95,.62);float d=length(max(a,0.));o=vec4(vec3(1.-.90*pow(1.-smoothstep(0.,.95,d),1.4)),1.);}`;
  const FULL = HEAD + `out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,1.,1.);}`, WAY = `uniform vec3 rx,ry,rz;uniform sampler2D dep;uniform vec2 nf;vec3 ray(vec2 u){return rz+rx*(u.x*2.-1.)+ry*(u.y*2.-1.);}float far1(vec2 u){float z=textureLod(dep,u,0.).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
  const HAZE = HEAD + AIR + WAY + `uniform vec4 lp[4],lc[4];in vec2 u;out vec4 o;void main(){vec3 r=ray(u);float z=min(far1(u),420.),k=length(r),D=z*k,a=1.;vec3 s=vec3(0),w=r/k;float j=.5;float t0=0.;const int S=12;for(int i=0;i<S;i++){float f=(float(i)+1.)/float(S),t1=D*f*f,dt=t1-t0;vec3 p=eye+w*mix(t0,t1,j);t0=t1;float g=den(p.y)*dt,e=exp(-g);vec3 c=airK(p)*.34+nightSky(vec3(0,.12,1))*.8;for(int i=0;i<4;i++){vec3 q=lp[i].xyz-p;float d2=dot(q,q),R=lp[i].w;if(R>0.&&d2<R*R)c+=lc[i].rgb*.10*(1.-d2/(R*R))/(d2+2.);}s+=c*(1.-e)*a;a*=e;}o=vec4(s,a);}`;
  const MIX = HEAD + AIR + WAY + `uniform sampler2D a,h,dice;uniform vec2 hp;in vec2 u;out vec4 o;void main(){vec4 c=textureLod(a,u,0.);float d=textureLod(dep,u,0.).r;vec3 x=c.rgb/max(1.-lum(c.rgb),.012);if(d>=1.){vec3 r=normalize(ray(u));x=nightSky(r);if(r.y>.02){vec2 q=r.xz/(r.y+.12);float a=texture(dice,q*.035+T*.0004).r,b=texture(dice,q*.11+a*.12).g,k=smoothstep(.40,.66,a*.62+b*.42)*smoothstep(.02,.22,r.y);x+=k*mix(vec3(.085,.050,.095),vec3(.022,.042,.110),smoothstep(.08,.45,r.y))*(.45+1.1*b)*6.5;}c.a=0.;}
 if(P[11]>.5){float z=far1(u),w=0.;vec4 s=vec4(0);vec2 g=u/hp-.5,f=fract(g);g=floor(g);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1),q=(g+k+.5)*hp;float e=(k.x>.5?f.x:1.-f.x)*(k.y>.5?f.y:1.-f.y)/(.02+abs(far1(q)-z)/z)+1e-4;s+=textureLod(h,q,0.)*e;w+=e;}s/=w;x=x*s.a+s.rgb;}o=vec4(x,c.a);}`;
  const DOWN = HEAD + `uniform sampler2D a;uniform vec2 px;uniform float first;in vec2 u;out vec4 o;void main(){vec3 s=vec3(0);float w=0.;for(int i=0;i<5;i++){vec2 q=i==0?vec2(0):vec2(i<3?-1.:1.,(i&1)==0?-1.:1.);vec3 c=min(textureLod(a,u+q*px,0.).rgb,vec3(40.));float k=i==0?4.:1.;if(first>.5){float m=max(c.r,max(c.g,c.b));c*=smoothstep(.7,2.2,m);k/=1.+lum(c)*.25;}s+=c*k;w+=k;}o=vec4(s/w,1.);}`;
  const UP = HEAD + `uniform sampler2D a;uniform vec2 px;uniform float k;in vec2 u;out vec4 o;void main(){vec3 s=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(a,u+vec2(x,y)*px,0.).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(s/16.*k,1.);}`;
  // everything that stands still is drawn out along the way it moves in the picture; movers (a = 1) stay sharp
  const FILM = HEAD + WAY + `uniform sampler2D a,g;uniform mat4 old;uniform float blur,ex;in vec2 u;out vec4 o;
vec3 curve(vec3 x){x*=mat3(.842,.0423,.0424,.0784,.878,.0784,.0792,.0791,.879);x=clamp((log2(max(x,1e-6))+11.)/15.5,0.,1.);vec3 y=x*x,z=y*y;x=15.5*z*y-40.14*z*x+31.96*z-6.868*y*x+.4298*y+.1191*x-.00232;float l=lum(x);x=max(mix(vec3(l),x,1.62),0.);x=pow(x,vec3(1.62))*1.20;x*=mix(vec3(.74,.93,1.26),vec3(1.05,1.,.95),smoothstep(.02,.42,lum(x)));return mat3(1.1969,-.0529,-.0530,-.0980,1.1519,-.0980,-.0990,-.0990,1.1511)*x;}
void main(){vec4 c=textureLod(a,u,0.);if(c.a<.5&&blur>0.){vec4 q=old*vec4(eye+ray(u)*min(far1(u),600.),1.);vec2 v=(u-(q.xy/q.w*.5+.5))*blur;float m=length(v);v*=min(1.,.07/max(m,1e-5));if(m>.0012){vec3 s=c.rgb;float w=1.,j=h21(gl_FragCoord.xy)-.5;for(int i=0;i<7;i++){vec4 e=textureLod(a,u+v*((float(i)+.5+j)/7.-.5),0.);float k=1.-step(.5,e.a);s+=e.rgb*k;w+=k;}c.rgb=s/w;}}
 vec3 x=c.rgb;if(P[12]>.5)x=mix(x,textureLod(g,u,0.).rgb,.10)+textureLod(g,u,0.).rgb*.05;vec2 e=u-.5;x*=ex*(1.-.55*dot(e,e)*1.4);
 x=P[1]>.5?pow(max(curve(x),0.),vec3(1.)):pow(clamp(x,0.,1.),vec3(1./2.2));x+=(h21(gl_FragCoord.xy+fract(T)*91.)-.5)*.022;o=vec4(x,1.);}`;
  const SHARP = HEAD + `uniform sampler2D a;uniform vec2 px;uniform float k;in vec2 u;out vec4 o;void main(){vec2 p=u/px-.5,i=floor(p),f=p-i,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),g=w1+w2,q=w2/g;vec2 a0=(i-.5)*px,a1=(i+.5+q)*px,a2=(i+2.5)*px;
 vec3 s=textureLod(a,vec2(a1.x,a0.y),0.).rgb*g.x*w0.y+textureLod(a,vec2(a0.x,a1.y),0.).rgb*w0.x*g.y+textureLod(a,a1,0.).rgb*g.x*g.y+textureLod(a,vec2(a2.x,a1.y),0.).rgb*w3.x*g.y+textureLod(a,vec2(a1.x,a2.y),0.).rgb*g.x*w3.y;s/=g.x*w0.y+w0.x*g.y+g.x*g.y+w3.x*g.y+g.x*w3.y;
 vec3 n=textureLod(a,u+vec2(0,px.y),0.).rgb,b=textureLod(a,u-vec2(0,px.y),0.).rgb,l=textureLod(a,u-vec2(px.x,0),0.).rgb,r=textureLod(a,u+vec2(px.x,0),0.).rgb,lo=min(s,min(min(n,b),min(l,r))),hi=max(s,max(max(n,b),max(l,r)));s=clamp(s+(s-(n+b+l+r)*.25)*k,lo-.02,hi+.02);o=vec4(s,1.);}`;
  const LV = HEAD + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform mat4 VP;uniform vec2 asp;out vec2 q;out vec3 C;out float dz;flat out float jet;void main(){jet=c.w;vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 A=VP*vec4(a.xyz,1.),B=VP*vec4(b.xyz,1.);float n=.15;if(A.w<n)A=mix(B,A,(B.w-n)/(B.w-A.w));if(B.w<n)B=mix(A,B,(A.w-n)/(A.w-B.w));vec4 X=k.y<0.?A:B;vec2 d=(B.xy/B.w-A.xy/A.w)*asp;float l=length(d);d=l>1e-4?d/l:vec2(0,1);vec2 e=vec2(-d.y,d.x)*k.x+d*(jet>.5?max(k.y,0.):k.y);X.xy+=e/asp*a.w*asp.y*b.w*(jet>.5&&k.y>0.?.42:1.);q=k;C=c.rgb;dz=X.w;gl_Position=B.w<n&&A.w<n?vec4(2,2,2,1):X;}`;
  const LF = HEAD + WAY + `in vec2 q;in vec3 C;in float dz;flat in float jet;uniform vec2 px;out vec4 o;void main(){float z=far1(gl_FragCoord.xy*px),k=clamp((z-dz)*2.+.5,0.,1.),r=dot(q,q);if(jet>.5){float s=q.y*.5+.5,g=1.-q.x*q.x,n=.75+.25*sin(s*34.-T*90.)*(1.-s)+.2*(h21(floor(vec2(q.x*4.+T*70.,s*9.-T*40.)))-.5);o=vec4(C*mix(vec3(1),vec3(1.,.55,.32),s)*g*g*g*smoothstep(0.,.10,s)*(exp(-s*3.2)-.04)*n*k,0.);return;}if(r>1.)discard;float f=1.-r;o=vec4(C*f*f*(.35+.65*f)*k,0.);}`;

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const NF = [.3, 900];
  // x right, y up, z forward is left handed: the picture's right is up x forward
  function look(eye, z, up, tx, ty) { const f = unit(z), r = unit(cross(up, f)), u = cross(f, r), [n, q] = NF, a = (q + n) / (q - n), b = -2 * q * n / (q - n); return { r, u, f, tx, ty, m: new Float32Array([r[0] / tx, u[0] / ty, f[0] * a, f[0], r[1] / tx, u[1] / ty, f[1] * a, f[1], r[2] / tx, u[2] / ty, f[2] * a, f[2], -dot(r, eye) / tx, -dot(u, eye) / ty, -dot(f, eye) * a + b, -dot(f, eye)]) }; }
  let gl, S;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [k, t] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, t); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) + '\n' + t.split('\n').map((x, i) => i + 1 + ' ' + x.slice(0, 160)).join('\n').slice(0, 3000)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''); u[n] = [gl.getUniformLocation(p, a.name), a.type]; }
    return o => { gl.useProgram(p); for (const n in o) { const q = u[n], v = o[n]; if (!q || v === undefined) continue; const [l, t] = q; if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT) typeof v === 'number' ? gl.uniform1f(l, v) : gl.uniform1fv(l, v); else gl.uniform1i(l, v); } }; };
  const bind = (i, t, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k, t); };
  const buf = (loc, n, a, stride = 0, off = 0, div = 0) => { if (a) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); } gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride, off); if (div) gl.vertexAttribDivisor(loc, div); };
  const tex = (w, h, f = gl.RGBA16F, mip = 0, min = gl.LINEAR) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip || 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); S.made.push(['deleteTexture', t]); return t; };
  const fbo = (w, h, c, d) => { const f = gl.createFramebuffer(); S.made.push(['deleteFramebuffer', f]); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (d) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); return { f, w, h, t: c, d }; };
  const rb_ = (w, h, f, n) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); n ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return r; };
  const to = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : gl.canvas.width, t ? t.h : gl.canvas.height); };

  L.mover = (name, v, stride, look = {}) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = stride * 4; buf(0, 3, v, b, 0); buf(1, 3, 0, b, 12); buf(2, 3, 0, b, 24); if (stride > 9) buf(3, 2, 0, b, 36); S.kind[name] = { a, n: v.length / stride, stride, look }; };
  function size() { const c = gl.canvas, W = Math.max(64, Math.round(c.width * S.k)), H = Math.max(64, Math.round(c.height * S.k)); if (S.W === W && S.H === H) return; S.W = W; S.H = H; for (const [k, x] of S.made || []) gl[k](x); S.made = []; const h = v => Math.max(1, v >> 1), n = S.ms;
    const mf = gl.createFramebuffer(), rb = (...a) => { const r = rb_(...a); S.made.push(['deleteRenderbuffer', r]); return r; }; S.made.push(['deleteFramebuffer', mf]); gl.bindFramebuffer(gl.FRAMEBUFFER, mf); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb(W, H, gl.RGBA16F, n)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(W, H, gl.DEPTH_COMPONENT24, n)); S.ma = { f: mf, w: W, h: H };
    S.a = fbo(W, H, tex(W, H), tex(W, H, gl.DEPTH_COMPONENT24, 0, gl.NEAREST)); S.b = fbo(W, H, tex(W, H)); S.hz = fbo(h(W), h(H), tex(h(W), h(H))); S.ldr = fbo(W, H, tex(W, H, gl.RGBA8)); S.mir = fbo(h(W), h(H), tex(h(W), h(H), gl.RGBA16F, 7)); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb(h(W), h(H), gl.DEPTH_COMPONENT24));
    S.gl = []; for (let i = 0, w = h(W), q = h(H); i < 6; i++, w = h(w), q = h(q)) S.gl.push(fbo(w, q, tex(w, q))); }

  // the street and what moves in it, from one eye
  function scene(v, eye, c, o, movers) { const U = { dice: 13, P: PASS, LEN: S.len, T: c.t, eye, VP: v.m, air: 5, C0: 6, C1: 7, C2: 8, mir: 9, sC: 0, sN: 1, sR: 2, sum: 3, way: 4, lp: S.lp, lc: S.lc, sh: S.sh, px: [1 / S.W, 1 / S.H], mode: o.mode, mean: S.mean, rim: 1.2 };
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.frontFace(o.flip ? gl.CCW : gl.CW); S.over(U); S.street(U);
    const L0 = S.len, back = v.f[2] < 0 || o.mode ? o.reach : 34, k0 = Math.floor((eye[2] - back) / L0), k1 = Math.floor((eye[2] + (v.f[2] < 0 ? 34 : o.reach)) / L0), put = (m, off) => { const [lo, hi] = m.box, t = off[1], b = t ? [-hi[0], lo[1], L0 - hi[2] + off[0], -lo[0], hi[1], L0 - lo[2] + off[0]] : [lo[0], lo[1], lo[2] + off[0], hi[0], hi[1], hi[2] + off[0]]; if (hid(v.m, b)) return; (m.name === 'above' ? S.over : S.street)({ off, far: m.name === 'far' ? 1 : 0 }); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_INT, 0); S.stat.calls++; S.stat.tris += m.idx.length / 3; };
    for (let k = k0; k <= k1; k++) for (const m of S.w.meshes) { if (m.name === 'far') continue; const t = k & 1, a = k * L0 + (t ? L0 - m.z1 : m.z0), d = Math.max(a - eye[2], eye[2] - a - S.w.cell, 0); if (d < o.reach && m.lod === +(d >= (Math.min(m.cut, o.near)))) put(m, [k * L0, t]); }
    for (const m of S.w.meshes) if (m.name === 'far') put(m, [eye[2], 0]);
    gl.disable(gl.CULL_FACE); if (S.fleet) { if (!o.mode) { S.dark({ VP: v.m }); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); L.fleetDraw(120, true, S.stat); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); } S.car({ ...U, cC: 0, cN: 1, cR: 2 }); L.fleetDraw(o.mode ? 60 : 200, false, S.stat); }
    if (movers.length) { S.body(U); for (const q of movers) { const k = S.kind[q.kind]; if (!k || o.mode && q.still) continue; const x = q.m[12] - eye[0], y = q.m[13] - eye[1], z = q.m[14] - eye[2]; if (x * v.f[0] + y * v.f[1] + z * v.f[2] < -q.size) continue; S.body({ M: q.m, form: k.stride, pal: k.look.pal, paint: q.paint || [.2, .2, .2] }); gl.bindVertexArray(k.a); gl.drawArrays(gl.TRIANGLES, 0, k.n); S.stat.calls++; S.stat.tris += k.n / 3; } }
    gl.disable(gl.CULL_FACE); }
  function hid(m, b) { let a = [0, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) { const x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1], z = b[i & 4 ? 5 : 2], X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], W = m[3] * x + m[7] * y + m[11] * z + m[15]; if (X > W) a[0]++; if (X < -W) a[1]++; if (Y > W) a[2]++; if (Y < -W) a[3]++; if (W < .1) a[4]++; } return a.includes(8); }
  // somebody else draws on the same card between two pictures (game.js): everything back where the shaders look for it
  L.rebind = () => { const { surf, light } = S, A = gl.TEXTURE_2D_ARRAY; [[0, surf.colour, A], [1, surf.normal, A], [2, surf.rough, A], [3, light.sum], [4, light.way], [5, light.air, gl.TEXTURE_3D], [13, S.dice]].forEach(a => bind(...a)); light.cubes.forEach((t, i) => bind(6 + i, t, gl.TEXTURE_CUBE_MAP)); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); };
  const quad = () => { gl.bindVertexArray(S.none); gl.drawArrays(gl.TRIANGLES, 0, 3); S.stat.passes++; };

  L.start = (g, world, surf, light, opt = {}) => { gl = g; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw Error('no high range pictures'); gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
    S = L.S = { k: opt.scale || .7, ms: opt.samples ?? 4, len: world.len, kind: {}, light, surf, none: gl.createVertexArray(), stat: {}, lp: new Float32Array(16), lc: new Float32Array(16), sh: new Float32Array(40), ex: 1, old: null };
    S.street = prog(VS, FS); S.over = prog(VS, FS.replace('void main(){vec3 V=eye-W;float d=length(V);V/=d;', '$&if(mode<.5&&abs(W.x)<15.5&&h21(gl_FragCoord.xy)>smoothstep(13.,27.,d)-.01)discard;'));   /* what crosses the street gives way when it would stand between the eye and the ship */ S.body = prog(MV, MF); S.car = prog(CV, CF); S.dark = prog(SV, SF); S.haze = prog(FULL, HAZE); S.mix = prog(FULL, MIX); S.down = prog(FULL, DOWN); S.up = prog(FULL, UP); S.film = prog(FULL, FILM); S.sharp = prog(FULL, SHARP); S.line = prog(LV, LF);
    S.w = world; for (const m of world.meshes) { m.vao = gl.createVertexArray(); gl.bindVertexArray(m.vao); [['pos', 3], ['nor', 3], ['tan', 4], ['uv', 2], ['uv2', 2], ['layer', 1], ['tint', 3], ['emit', 3]].forEach(([k, n], i) => buf(i, n, m[k])); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); }
    // four calm noises without a seam, for wet and dry, dirt, wear
    { const n = 256, D = new Uint8Array(n * n * 4); let s = 5; const r = () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296, S1 = v => v * v * (3 - 2 * v); for (let c = 0; c < 4; c++) { const h = new Float32Array(n * n); for (let o = 4, a = .5; o <= 128; o *= 2, a *= .58) { const g = Float32Array.from({ length: o * o }, r); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * o / n, Y = y * o / n, i = X | 0, j = Y | 0, u = S1(X - i), v = S1(Y - j), q = (p, w) => g[(w % o) * o + p % o]; h[y * n + x] += a * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v); } } let lo = 9, hi = 0; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < n * n; i++) D[i * 4 + c] = (h[i] - lo) / (hi - lo) * 255; }
      const t = S.dice = gl.createTexture(); bind(13, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    S.mean = L.means(gl, surf.colour); S.lb = gl.createBuffer(); S.la = gl.createVertexArray(); gl.bindVertexArray(S.la); gl.bindBuffer(gl.ARRAY_BUFFER, S.lb); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
    [[0, surf.colour, gl.TEXTURE_2D_ARRAY], [1, surf.normal, gl.TEXTURE_2D_ARRAY], [2, surf.rough, gl.TEXTURE_2D_ARRAY], [3, light.sum], [4, light.way], [5, light.air, gl.TEXTURE_3D]].forEach(a => bind(...a)); size();
    // mirror pictures of the lit street itself
    const n = 128, black = () => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 8, gl.RGBA16F, n, n); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; }; for (let i = 0; i < 3; i++) light.cubes[i] = black();
    [6, 7, 8].forEach((u, i) => bind(u, null, gl.TEXTURE_CUBE_MAP)); bind(9, null); const f = gl.createFramebuffer(), d = rb_(n, n, gl.DEPTH_COMPONENT24), dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], ups = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]];
    if (light.sides) for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_CUBE_MAP, light.cubes[i]); for (let k = 0; k < 6; k++) gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + k, 0, 0, 0, n, n, gl.RGBA, gl.FLOAT, light.sides.of(i, k)); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); }
    else for (let i = 0; i < 3; i++) { const eye = [0, 11, i * 40 + 20]; for (let k = 0; k < 6; k++) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + k, light.cubes[i], 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); gl.viewport(0, 0, n, n); gl.clearColor(.024, .030, .070, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // a cube's own right is up x forward the other way round: mirror the side
      const v = look(eye, dirs[k], ups[k], 1, 1); const want = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]][k], s = dot(v.r, want) < 0 ? -1 : 1; if (s < 0) for (const j of [0, 4, 8, 12]) v.m[j] *= -1; S.stat = { calls: 0, tris: 0, passes: 0 }; scene(v, eye, { t: 0 }, { mode: 1, reach: 150, flip: s < 0, near: 0 }, []); }
      gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_CUBE_MAP, light.cubes[i]); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); }
    light.cubes.forEach((t, i) => bind(6 + i, t, gl.TEXTURE_CUBE_MAP)); S.old = null; };

  L.draw = (cam, movers = []) => { size(); S.cam = cam; S.fleet = !!cam.cars; if (cam.cars) L.fleet(cam.cars, cam.eye); const st = S.stat = { calls: 0, tris: 0, passes: 0 }, W = S.W, H = S.H, ty = Math.tan(cam.fov * Math.PI / 360), tx = ty * W / H, v = look(cam.eye, sub(cam.at, cam.eye), cam.up || [0, 1, 0], tx, ty);
    S.lp.fill(0); S.lc.fill(0); (cam.lamps || []).slice(0, 4).forEach((l, i) => { S.lp.set([...l.p, l.r], i * 4); S.lc.set(l.c, i * 4); }); S.sh.fill(0); movers.slice(0, 10).forEach((q, i) => S.sh.set([q.m[12], q.m[13], q.m[14], q.size * .42], i * 4));
    // wet mirror: the street upside down through the road
    if (PASS[8]) { const m = v.m.slice(); for (const k of [4, 5, 6, 7]) m[k] *= -1; bind(9, null); to(S.mir); gl.clearColor(.024, .030, .070, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); scene({ ...v, m }, [cam.eye[0], -cam.eye[1], cam.eye[2]], cam, { mode: 1, reach: 130, flip: true, near: 0 }, movers); bind(9, S.mir.t); gl.generateMipmap(gl.TEXTURE_2D); }
    st.mirror = st.calls; to(S.ma); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); scene(v, cam.eye, cam, { mode: 0, reach: 330, near: 62 }, movers);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.ma.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, S.a.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    const F = { P: PASS, LEN: S.len, T: cam.t, eye: cam.eye, rx: v.r.map(q => q * tx), ry: v.u.map(q => q * ty), rz: v.f, nf: NF, dep: 10, air: 5, a: 11, h: 12, g: 12, lp: S.lp, lc: S.lc }; gl.disable(gl.DEPTH_TEST); bind(10, S.a.d); bind(11, S.a.t);
    to(S.hz); S.haze(F); quad(); bind(12, S.hz.t); to(S.b); S.mix({ ...F, dice: 13, hp: [1 / S.hz.w, 1 / S.hz.h] }); quad();
    const ln = cam.lines || []; if (ln.length) { const d = new Float32Array(ln.length * 12); ln.forEach((l, i) => d.set([...l.a, l.w, ...l.b, 1 / ty, ...l.c, l.jet || 0], i * 12)); gl.bindVertexArray(S.la); gl.bindBuffer(gl.ARRAY_BUFFER, S.lb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); S.line({ ...F, VP: v.m, asp: [W / H, 1], px: [1 / W, 1 / H] }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ln.length); st.calls++; gl.disable(gl.BLEND); }
    // the lens opens slowly in the dark
    const li = S.light.at(cam.eye), lu = .2126 * li[0] + .7152 * li[1] + .0722 * li[2], want = Math.min(3.4, Math.max(1, 1.75 / Math.sqrt(lu + .10))); S.ex += (want - S.ex) * (S.old ? .03 : 1);
    if (cam.only) { S.old = v.m; gl.frontFace(gl.CCW); return st; }   // game.js: ships, shots, glow and film are drawn by the game
    if (PASS[12]) { S.gl.forEach((t, i) => { const s = i ? S.gl[i - 1] : S.b; bind(11, s.t); to(t); S.down({ a: 11, px: [1 / s.w, 1 / s.h], first: i ? 0 : 1 }); quad(); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = S.gl.length - 1; i; i--) { const s = S.gl[i]; bind(11, s.t); to(S.gl[i - 1]); S.up({ a: 11, px: [1 / s.w, 1 / s.h], k: .85 }); quad(); } gl.disable(gl.BLEND); }
    bind(11, S.b.t); bind(12, S.gl[0].t); to(S.ldr); S.film({ ...F, old: S.old || v.m, blur: cam.blur ?? .5, ex: S.ex * (L.EX || 1) }); quad(); S.old = cam.keep ? S.old : v.m;
    bind(11, S.ldr.t); to(null); S.sharp({ a: 11, px: [1 / W, 1 / H], k: .45 }); quad(); return st; };
  // mean colour of every surface: for the light program, and for ?pass=2
  L.means = (g, t) => { gl = g; const f = gl.createFramebuffer(), o = new Float32Array(64), b = new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); L.LAYERS.forEach((_, i) => { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, Math.floor(Math.log2(S.surf.n)), i); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); for (let k = 0; k < 3; k++) o[i * 4 + k] = (b[k] / 255) ** 2.2; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return o; };
})();

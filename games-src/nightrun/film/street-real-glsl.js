// One material language in metres for the whole street on foot (?shot=1, with street=new&sky=avenue): painted sheet metal, bare metal, wet asphalt, slabs, brick under plaster, wood, cloth, leather, skin, rubber, glass.
//   Every surface has two skins, as in the taxi film (materials.glsl of cab-9-chase, MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase): the dry thing (n, ro, me) and the water or varnish on it (w, co, cr). rusty() and the asphalt come from there.
//   Small grain is worked out ONCE on the card at the start (seven tiles with all their smaller copies, so nothing flickers far away); large wear is worked out from the place on the thing.
//   Loaded after street-set.js, before avenue-street.js; without shot=1 nothing changes. ?real=0: the look before. ?pass=1..12: this ONE of the twelve passes is off (knowledge/3d-look/17-twelve-passes.md); 9 (light on sunken ground) does not exist here, its number is the rings of rain.
//   The fire is a lamp with a shadow picture of its own: STREETREAL(...) is called once a picture by avenue-street.js after its own shadow pass.
(function(){
const Q=new URLSearchParams(location.search);if(Q.get('shot')!=='1'||Q.get('street')!=='new'||Q.get('sky')!=='avenue'||Q.get('real')==='0')return;
const GS=window.STREETGLSL,PL=window.STREETPLACE,OFF=+Q.get('pass')||0,NL=GS.NL,NF=GS.NF;
const bad=a=>{throw Error('street real: text of another street file has changed: '+a);},head=(t,a)=>{const i=t.indexOf(a);if(i<0)bad(a);return t.slice(0,i);},sub=(t,a,b)=>{if(!t.includes(a))bad(a);return t.replace(a,()=>b);};
const pass=t=>sub(t,'bool on(float k){return st>k-.5;}','uniform float pf;bool on(float k){return st>k-.5&&abs(k-pf)>.5;}');
/* ---------- the tiles: height, shade, slope x, slope y. 0 asphalt 1 cloth 2 leather and skin 3 scratched sheet 4 plaster 5 wood 6 drops of rain ---------- */
const TILEF=`#version 300 es
precision highp float;precision highp int;in vec2 v;out vec4 o;uniform int l;uniform float px;
uint hs(uvec3 q){q=q*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return q.x^(q.y<<7)^q.z;}
float h1(ivec2 c,ivec2 n,int s){c=((c%n)+n)%n;return float(hs(uvec3(c,s))>>8u)/16777216.;}
float vn(vec2 u,ivec2 n,int s){vec2 p=u*vec2(n),f=fract(p);ivec2 i=ivec2(floor(p));f=f*f*(3.-2.*f);return mix(mix(h1(i,n,s),h1(i+ivec2(1,0),n,s),f.x),mix(h1(i+ivec2(0,1),n,s),h1(i+1,n,s),f.x),f.y);}
float fb(vec2 u,ivec2 n,int s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(u,n,s+i);n*=2;a*=.5;}return r/.97;}
vec3 vor(vec2 u,int n,int s){vec2 p=u*float(n),f=fract(p);ivec2 i=ivec2(floor(p));float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=i+ivec2(x,y);vec2 d=vec2(x,y)+.15+.7*vec2(h1(c,ivec2(n),s),h1(c,ivec2(n),s+50))-f;float r=length(d);if(r<a){b=a;a=r;id=h1(c,ivec2(n),s+99);}else b=min(b,r);}return vec3(a,b,id);}
float line(vec2 u,int s,out float w){float r=0.;w=0.;for(int i=0;i<26;i++){vec2 a=vec2(h1(ivec2(i,1),ivec2(99),s),h1(ivec2(i,2),ivec2(99),s)),k=vec2(h1(ivec2(i,3),ivec2(99),s),h1(ivec2(i,4),ivec2(99),s));float an=(k.x-.5)*1.2+(i%4==0?1.5:0.),L=.03+.16*k.y*k.y;vec2 d=fract(u-a+.5)-.5,t=vec2(cos(an),sin(an));float x=dot(d,t),y=abs(dot(d,vec2(-t.y,t.x)));r=max(r,smoothstep(.0022,.0004,y)*smoothstep(L,L*.6,abs(x))*(.4+.6*k.x));}return r;}
vec2 H(vec2 u){float h=0.,s=.5,w;
 if(l==0){vec3 a=vor(u,84,1),b=vor(u+.37,170,2);float st=a.z<.55?smoothstep(.02,.20,a.y-a.x)*(.8+.2*a.z):0.,sm=smoothstep(.02,.25,b.y-b.x)*(.25+.45*b.z);h=max(st*(.55+.45*a.z/.62),sm)*.8+.2*fb(u,ivec2(24),3);s=st>sm?.25+.75*fract(a.z*37.):.15+.45*fract(b.z*17.);s*=.25+.75*smoothstep(.0,.45,max(st,sm));}
 else if(l==1){vec2 p=u*84.;float t=p.x+p.y,e=abs(fract(t*.5)-.5)*2.,f=abs(fract((p.x-p.y)*1.)-.5)*2.,sl=vn(u,ivec2(12,168),4);h=e*.62+f*.18+sl*.25;s=.30+.38*fb(u,ivec2(40),6)+.32*sl;s*=.72+.42*e;}
 else if(l==2){vec3 a=vor(u+.02*vec2(vn(u,ivec2(30),7),vn(u,ivec2(30),8)),34,9),b=vor(u,80,10);float c=smoothstep(.0,.30,a.y-a.x),d=smoothstep(.0,.35,b.y-b.x);h=c*.65+d*.25+.1*a.z;s=.45+.35*c+.25*fb(u,ivec2(8),11);}
 else if(l==3){float r=line(u,12,w),q=line(u.yx+.31,33,w);h=.6-.5*max(r,q*.7)+.32*fb(u,ivec2(6),13)+.05*vn(u,ivec2(256),14);s=max(r,q*.6);}
 else if(l==4){vec3 a=vor(u,26,15),b=vor(u+.5,90,16);float pt=a.z>.80?smoothstep(.34,.18,a.x):0.,p2=b.z>.7?smoothstep(.36,.2,b.x):0.;h=.55*fb(u,ivec2(9),17)+.30*fb(u,ivec2(64),18)-.45*pt-.16*p2+.2;s=fb(u,ivec2(20),19)*(1.-.45*pt)*(1.-.3*p2);}
 else if(l==5){float wv=.10*fb(u,ivec2(2,5),20),g=fb(vec2(u.x,u.y+wv),ivec2(3,72),21),r=fb(vec2(u.x,u.y+wv),ivec2(2,16),22),ck=smoothstep(.035,.0,abs(fb(vec2(u.x,u.y+wv),ivec2(2,24),24)-.5))*smoothstep(.45,.65,vn(u,ivec2(4,12),25));h=.6*g+.2-.7*ck;s=(.45*g+.55*r)*(1.-.75*ck);}
 else{vec3 a=vor(u,22,26),b=vor(u+.21,54,27);float ra=.12+.26*fract(a.z*13.),rb=.10+.2*fract(b.z*7.);float da=a.z>.45?sqrt(max(0.,1.-a.x*a.x/(ra*ra))):0.,db=b.z>.5?sqrt(max(0.,1.-b.x*b.x/(rb*rb)))*.45:0.;h=max(da,db);s=step(.02,h);}
 return vec2(h,s);}
void main(){vec2 u=v*.5+.5,a=H(u);float e=px*1.2,x=H(u+vec2(e,0)).x-H(u-vec2(e,0)).x,y=H(u+vec2(0,e)).x-H(u-vec2(0,e)).x;float k=(l==0?.012:l==1?.020:l==2?.020:l==3?.010:l==4?.010:l==5?.012:.016)/(2.*e);o=vec4(clamp(vec2(a.x,a.y),0.,1.),clamp(vec2(-x,-y)*k*.5,-.5,.5)+.5);}`;
const MAT=`
uniform sampler2DArray DT;uniform sampler2DShadow FS;uniform mat4 FV;uniform vec4 FR;
struct Su{vec3 n,w,b;float ro,me,co,cr,ao,th;};   // n dry normal, w normal of the water, b colour, ro rough, me metal, co how much water or varnish, cr how rough that is, ao gaps, th light through thin things
// the kept light of all lamps, each in its own colour
vec3 gL(float x,float z,float l){return groundL(x,z,l);}vec3 wL(float x,float y,float l){return wallL(x,y,l);}
float rch(float p,float d2){float w=max(0.,1.-d2/(9.+p*1.6));return w*w;}   // no lamp reaches farther than 4 to 10 metres: patches of light, dark between them
vec2 dX=vec2(.002,0),dY=vec2(0,.002);void at(vec2 q){dX=dFdx(q);dY=dFdy(q);}   // the slope of the place is taken once, before any branch: no dots at the borders
vec4 dt(vec2 m,float l,float size){return textureGrad(DT,vec3(m/size,l),dX/size,dY/size);}
// place in metres -> the flat piece nearest to it, and the frame in the world that belongs to it (from the slopes, so it follows every pose)
vec2 flat2(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
mat2x3 frame(vec3 N,vec3 P,vec3 p,vec3 n){vec3 a=dFdx(P),b=dFdy(P);vec2 u=flat2(dFdx(p),n),w=flat2(dFdy(p),n);dX=u;dY=w;vec3 c=cross(b,N),d=cross(N,a),T=c*u.x+d*w.x,B=c*u.y+d*w.y;float m=max(dot(T,T),dot(B,B));return mat2x3(T,B)*inversesqrt(max(m,1e-20));}
vec3 tilt(vec3 N,mat2x3 F,vec4 d,float k){return on(3.)?normalize(N+F*((d.zw-.5)*2.)*k):N;}
float n3(vec3 p){return (nz(p.xy+p.z*.37).x+nz(p.zy*1.13+p.x*.41+.3).y)*.5;}
float soft3(float x){return smoothstep(.28,.72,x);}
// light on its way through the wet air: for every lamp the sum along the line of sight up to P, so a halo hangs round it, stands before what lies behind and is hidden by what stands in front. Sheets of rain make it uneven
vec3 spill(vec3 P){vec3 v=P-eye,s=vec3(0);float d=length(v);v/=max(d,1e-3);for(int i=0;i<${NL};i++){float w=min(LP[i].w,34.);if(w<=0.)continue;vec3 q=LP[i].xyz-eye;float b=dot(q,v),h=sqrt(max(dot(q,q)-b*b,0.)+.22);s+=LC[i]*w*(atan((d-b)/h)+atan(b/h))/h/(1.+h*h*.10);}
 vec2 f=gl_FragCoord.xy;return s*.00135*(.55+.9*nz(vec2(f.x*.0021+f.y*.0007,f.y*.00022+T*.35)).x);}
vec3 air(vec3 c,vec3 P){if(!on(11.))return c;vec3 v=P-eye;float d=length(v),y=max(P.y,0.);v/=max(d,1e-3);
 float bank=.55+.9*nz(vec2(P.x*.011+P.z*.017-T*.003,P.y*.035+.2)).x*exp(-y*.16),a=1.-exp(-max(d-9.,0.)*.0165*(.35+bank));float e=max(dot(v,normalize(vec3(1.,.035,-.16))),0.);
 vec3 h=HZ*(1.-.45*smoothstep(4.,30.,y))+vec3(.95,.86,.80)*smoothstep(14.,80.,d)*(.014*exp(-y*.16)+.030*pow(e,18.));h+=pow(max(1.-abs(P.y-1.2)*.28,0.),2.)*gL(P.x,clamp(P.z,-40.,2.),3.)*.018;return mix(c,h,min(a,.94))+spill(P);}
float fireSh(vec3 P,vec3 N){if(!on(6.))return 1.;vec4 c=FV*vec4(P+N*.035,1);if(c.w<.15)return 1.;vec3 u=c.xyz/c.w*.5+.5;vec2 m=min(u.xy,1.-u.xy);float ed=min(m.x,m.y);if(ed<.002)return 1.;float s=0.,a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*.0024,b=a+float(i)*2.4;s+=texture(FS,vec3(u.xy+r*vec2(cos(b),sin(b)),u.z-.0009));}return mix(1.,s/6.,smoothstep(.002,.06,ed));}
void one(Su s,vec3 V,vec3 l,vec3 e,float back,inout vec3 D,inout vec3 S,inout vec3 C){e=mix(e,vec3(dot(e,vec3(.42,.42,.16))),.06);float n=dot(s.n,l);D+=e*(max((n+back)/(1.+back),0.)+max(s.th,0.)*max(-n,0.));vec3 h=normalize(l+V);S+=e*ggx(max(dot(s.n,h),0.),max(s.ro,.14))*max(n,0.)*.8;C+=e*ggx(max(dot(s.w,h),0.),max(s.cr,.085))*max(dot(s.w,l),0.)*.8;}
float gF=1.,eK=1.;   // gF: how much of the fire arrives here; eK: how much of env() (the ground has the real mirror instead)
// what lies round a thing: cold sky above, lit fronts in a band, the lane below
vec3 env(vec3 P,vec3 r,float ro){float u=r.y;vec3 g=gL(P.x+r.x*3.,clamp(P.z+r.z*3.,-40.,4.),2.+ro*4.)*.045,w=wL(P.x+r.x*7.,3.+u*8.,2.+ro*4.)*.15+HZ*.8,s=HZ*1.1+CO*.018;vec3 c=mix(g,w,smoothstep(-.22,.10,u));c=mix(c,s,smoothstep(.25,.8,u));float b=smoothstep(.82,1.,sin(r.x*9.+r.z*7.+u*3.)*.5+.5)*smoothstep(-.1,.1,u)*smoothstep(.7,.2,u);return c*(1.+3.*b*(1.-ro));}
uniform float gy;   // 1: the test in grey, one white light from the side, no lamps, no colour
vec3 lit(Su s,vec3 P,vec3 G,vec3 V,float body){if(gy>.5)s.b=vec3(dot(s.b,vec3(.3,.6,.1)));{vec3 a=dFdx(s.w),b=dFdy(s.w);float vr=min(dot(a,a)+dot(b,b),.6)*.35;s.cr=min(1.,sqrt(s.cr*s.cr+vr));a=dFdx(s.n);b=dFdy(s.n);vr=min(dot(a,a)+dot(b,b),.6)*.35;s.ro=min(1.,sqrt(s.ro*s.ro+vr));}if(!on(4.)){s.ro=.6;s.cr=.6;}{float a=dot(s.w,V),b=dot(s.n,V);if(a<.10)s.w=normalize(s.w+V*(.10-a));if(b<.10)s.n=normalize(s.n+V*(.10-b));}if(!on(7.))s.th=0.;vec3 D=vec3(0),S=vec3(0),C=vec3(0);float bk=.06+.10*body;
 float k=dot(G,KD);gS=k>-.12?shadow(P,G):0.;gS*=mix(1.,.13,smoothstep(-2.,-9.,P.z));if(gy>.5)gS=dot(G,KD)>-.12?shadow(P,G):0.;else if(body<.5){gS*=mix(.16,1.,exp(-dot(P.xz-POOL.xy,P.xz-POOL.xy)*POOL.z));float w=P.x*.777+P.z*.629,m=mod(w+4.,15.)-7.5,fa=.10+.035*max(P.z+9.,0.);gS*=mix(1.,.25,max(smoothstep(1.25+fa,1.25-fa,abs(m-2.6)),.8*smoothstep(.45+fa,.45-fa,abs(m+4.6)))*smoothstep(2.,.0,P.y));}one(s,V,KD,(gy>.5?vec3(4.):KC)*gS,bk,D,S,C);
 gF=FR.w>.01?fireSh(P,G):1.;
 for(int i=0;i<${NL};i++){if(gy>.5)break;vec3 l=LP[i].xyz-P;float d2=dot(l,l),rc=rch(LP[i].w,d2);if(rc<.002)continue;l/=sqrt(d2);float a=LP[i].w/(d2+.6)*rc;if(FR.w>.01){vec3 q=LP[i].xyz-FR.xyz;if(dot(q,q)<.2)a=LP[i].w*1.35*gF/(d2+5.)*rch(34.,d2);else if(LP[i].z<-7.&&LP[i].w>40.)a*=smoothstep(-3.5,-7.,P.z);}   // the second lamp of the fire is for the house fronts only
 one(s,V,l,LC[i]*a,bk,D,S,C);}
 for(int i=0;i<${NF};i++){if(FP[i].w<=0.)continue;vec3 l=FP[i].xyz-P;float d2=dot(l,l),rc=max(0.,1.-d2/(1.5+FP[i].w*.22));if(rc<=0.)continue;l/=sqrt(d2);one(s,V,l,FC[i]*FP[i].w/(d2+.35)*rc*rc,bk,D,S,C);}
 if(!on(1.))D=vec3(dot(D,vec3(.33)))*.3+.5;
 float up=s.n.y*.5+.5,nv=max(dot(s.n,V),0.),wv=max(dot(s.w,V),0.);vec3 sky=mix(CO,vec3(dot(CO,vec3(.3,.5,.2))),.45),A=sky*(.05+mix(.24,.13,min(body*3.,1.))*up*up+body*(.22+.30*up))+.008+.05*body;A+=gL(P.x,P.z,2.5)*(.035+.16*(1.-up)+.16*body*body)*exp(-max(P.y,0.)*.55);   // cold sky, warm light thrown back by the ground
 vec3 f0=mix(vec3(.04),s.b,s.me),F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-s.ro);float Fc=(.03+.97*pow(1.-wv,5.)*(1.-.85*sqrt(s.cr)))*s.co;float wet=on(4.)?mix(1.,.62,min(s.co,1.)*(1.-s.me)):1.;
 vec3 r=s.b*wet*(1.-s.me)*(D+A)*s.ao;r+=min(S,vec3(14.))*F*s.ao;r+=env(P,reflect(-V,s.n),s.ro)*F*(1.2-s.ro)*s.ao*(1.+s.me);r=r*(1.-Fc*.8);r+=min(C,vec3(40.))*Fc+env(P,reflect(-V,s.w),s.cr)*Fc*2.2*eK*mix(.4,1.,s.ao);
 if(on(10.)&&body>.5){float ed=1.-max(dot(G,V),0.),fz=smoothstep(.55,.95,s.ro),w=mix(pow(ed,5.),pow(ed,2.),fz)*mix(1.,.8,fz);vec3 q=vec3(0);   // light that grazes the outline: broad on fuzzy cloth, a narrow line on leather, nothing on rubber
  for(int i=0;i<${NL};i++){vec3 l=LP[i].xyz-P;float d2=dot(l,l),rc=rch(LP[i].w*1.6,d2);if(rc<.002)continue;l/=sqrt(d2);float a=LP[i].w*1.5/(d2+1.5)*rc;if(FR.w>.01){vec3 z=LP[i].xyz-FR.xyz;if(dot(z,z)<.2)a=LP[i].w*2.6/(d2+5.)*rc;}q+=LC[i]*a*clamp((dot(G,l)+.45)/1.45,0.,1.)*smoothstep(.35,-.5,dot(l,V));}
  q=mix(q,vec3(dot(q,vec3(.42,.42,.16))),.25);r+=(min(q,vec3(4.))*(s.b*1.8+.24)*step(.0,s.th+.5)+KC*.42*smoothstep(-.15,.6,dot(G,KD))*(s.b+.16)+CO*.10*up*(s.b+.1))*w*s.ao;}
 return r;}
// sheet metal under old paint: paint, primer, rust in steps, bare bright steel where an edge is worn; run = way of the water (rust and dirt are drawn out along it). After rusty() of the taxi
void sheet(inout Su s,mat2x3 F,vec3 p,vec3 n,vec3 paint,float age,float edge,float low){vec2 q=flat2(p,n);float big=n3(p*.42),mid=n3(p*1.75+3.1),fine=nz(q*11.5).z;float drip=abs(n.y)>.7?mid:nz(vec2(q.x*3.2,q.y*.27)).y;vec4 g=dt(q,3.,1.1),g2=dt(q+.4,4.,.45);
 float r=age+(big-.5)*1.1+(mid-.5)*.62+(drip-.5)*.55+(fine-.5)*.14+edge*.30-.5;if(!on(2.)){r=-1.;fine=mid=big=drip=.5;}
 float ru=smoothstep(0.,.05,r),pr=smoothstep(-.06,-.02,r),st=smoothstep(-.30,0.,r);vec3 rc=mix(vec3(.045,.019,.011),vec3(.24,.098,.036),clamp(mid*1.5-.25+(fine-.5)*.7,0.,1.));rc=mix(rc,vec3(.30,.155,.065),smoothstep(.62,.8,drip)*.5);
 vec3 c=paint*(.62+.55*big)*(.88+.24*g2.y);c=mix(c,c*vec3(.60,.40,.27),st*.7);c=mix(c,vec3(.19,.155,.13),pr*(1.-ru));c=mix(c,rc*(.7+.6*g2.y),ru);
 float bare=smoothstep(.52,.62,edge*.75+(fine-.5)*.7+(mid-.5)*.5)*(1.-ru*.7)+smoothstep(.35,.75,g.y)*.55*(1.-ru);if(!on(2.))bare=0.;bare=min(bare,1.);
 float gr=smoothstep(.42,.75,nz(vec2(q.x*1.9,q.y*.35)+.7).x)*(.25+.65*low);if(on(2.))c*=1.-.62*gr;
 s.b=mix(c,vec3(.33,.32,.31),bare);s.me=bare*.95;s.ro=mix(mix(mix(.40,.60,st),.88,ru),.30+.2*fine,bare);s.co=mix(1.,.40,ru);s.cr=mix(.10+.12*st+.18*gr,.34,ru);
 vec3 N=s.n;s.n=tilt(tilt(N,F,g2,.10+.75*ru),F,g,.35);s.w=tilt(tilt(N,F,g2,.02+.28*ru),F,g,.16);}
void drops(inout Su s,mat2x3 F,vec2 q,float dist,float k){if(!on(3.))return;vec4 d=dt(q+vec2(.13*nz(q*.31).x,0.),6.,.41);float on_=k*smoothstep(10.,3.,dist)*smoothstep(.34,.62,nz(q*.47+.2).x);s.w=normalize(s.w+F*((d.zw-.5)*2.)*on_*2.0);s.cr=mix(s.cr,.09,d.y*.7*min(on_,1.));}
// asphalt: stones in tar, two sizes laid over each other so that no repeat is seen
void tar(inout Su s,mat2x3 F,vec2 q,float nB,out float hi){vec4 a=dt(q,0.,.42),b=dt(q+.37,0.,.97);float m=smoothstep(.40,.60,nz(q*.33).w);vec4 d=mix(a,b,m);hi=d.x;s.b=on(2.)?mix(vec3(.046,.047,.050),vec3(.112,.110,.106),nB)*(.42+1.25*d.y):vec3(.05);s.ro=mix(.90,.70,d.x);vec3 N=s.n;s.n=tilt(N,F,d,.50);s.w=tilt(N,F,d,.12);}
void stone(inout Su s,mat2x3 F,vec2 q,vec3 c,float wet){vec4 a=dt(q,4.,1.35),b=dt(q+.3,4.,.31);float n1=fb(q*.11),n2=nz(q*.6).y;s.b=on(2.)?c*(.55+.55*n1+.35*(n2-.5))*(.62+.75*a.y)*(.85+.3*b.y):c;s.ro=.86;s.co=wet;s.cr=mix(.40,.22,wet);vec3 N=s.n;s.n=tilt(tilt(N,F,a,.8),F,b,.35);s.w=tilt(N,F,a,.30);}
void wood(inout Su s,mat2x3 F,vec2 q,vec3 c){vec4 a=dt(q,5.,1.);s.b=on(2.)?c*(.30+1.25*a.y):c;s.ro=.72;s.co=.55;s.cr=.32;vec3 N=s.n;s.n=tilt(N,F,a,.8);s.w=tilt(N,F,a,.45);}
`;
/* ---------- the ground ---------- */
const mainG='void main(){vec3 V=eye-P';
let GNDF=pass(head(GS.GNDF,mainG))+MAT+`void main(){vec3 V=eye-P;float dist=length(V);V/=dist;vec2 q=P.xz;float z=q.y,az=abs(z),fw=dist*.0016;bool lane=az<2.9,road=z<-3.2&&z>-8.6||z>3.1,side=false;for(int i=0;i<7;i++)if(z<-8.9&&abs(q.x-GP[i].x)<GP[i].y*.5)side=true;
 float nA=fb(q*.05),nB=fb(q*.23),big=nz(q*.031+.4).x,hi=.5,sm=0.;vec3 U=vec3(0,1,0);mat2x3 F=mat2x3(1,0,0,0,0,1);Su s=Su(U,U,vec3(.05),.8,0.,1.,.3,1.,0.);
 at(q);bool slab=lane?az>1.78&&az<2.42:!(road||side);
 if(slab){vec2 g=lane?vec2(q.x/.92+(z>0.?.4:0.),z>0.?1.:0.):q/vec2(.62,.62)+vec2(.5*mod(floor(q.y/.62),2.),0.);vec2 f=lane?vec2((.5-abs(fract(g.x)-.5))*.92,min(az-1.78,2.42-az)):(.5-abs(fract(g)-.5))*.62;vec3 h=hash32(g,5u);float w=.006+.010*nz(q*1.7).z,e=min(f.x,f.y);sm=smoothstep(w+fw,w*.35,e);stone(s,F,q,vec3(.150,.146,.138)*(.62+.62*h.x),.75);s.n=normalize(s.n+vec3(h.y-.5,0,h.z-.5)*.07);s.w=normalize(s.w+vec3(h.y-.5,0,h.z-.5)*.05);float chip=smoothstep(.62,.70,nz(q*1.3).x+.25*smoothstep(.05,.0,e));s.b*=1.-.55*chip;if(h.x>.86)s.b*=.55;hi=.75-.6*sm;}
 else{tar(s,F,q,nB,hi);
  if(on(2.)){vec2 pc=q/vec2(3.9,2.3);vec3 h=hash32(pc,7u);vec2 pf=(.5-abs(fract(pc)-.5))*vec2(3.9,2.3)-h.yz*vec2(.7,.35)-.02*nz(q*.9).x;float pe=min(pf.x,pf.y);if(h.x>.42){float in_=smoothstep(0.,.02+fw,pe);s.b*=mix(1.,.34+.9*h.y,in_);s.ro=mix(s.ro,.62+.3*h.z,in_);float tr=smoothstep(.028+fw,.010,abs(pe));s.b*=1.-.62*tr;s.cr=mix(s.cr,.14,tr);hi+=.16*tr;}
   float ck=abs(fb(q*.075+.3)-.5),cw=.0014+.0035*smoothstep(.5,.7,nA);sm=smoothstep(cw+fw*.05,cw*.3,ck)*smoothstep(.36,.50,nB+.12);ck=abs(fb(q*.21+.7)-.5);sm=max(sm,smoothstep(.006+fw*.1,.001,ck)*smoothstep(.58,.68,nA));s.b*=1.-.35*smoothstep(.5,.75,nz(vec2(q.x*.03,z*.55)).y);   // darker where wheels ran
   s.b*=1.+.9*smoothstep(.60,.72,nz(q*.19+.5).y)*smoothstep(.3,.7,nz(q*2.3).x);}
  hi*=1.-sm;}
 s.b*=1.-.80*sm;s.co*=1.-.5*sm;s.ao*=1.-.55*sm;
 // painted marks, worn down to the stones
 float mk=0.;if(lane){float dx=mod(q.x,26.)-13.;mk=smoothstep(.05+fw,.04,abs(az-1.62))*step(abs(dx),7.);mk=max(mk,smoothstep(.02+fw,.0,max(abs(az-(2.0-(dx+3.)*.9)*.42)-.15,max(dx-2.4,-dx-2.4))));}if(road){mk=smoothstep(.08+fw,.06,abs(z+5.9))*step(fract(q.x/6.),.45);if(abs(q.x-ZB.x)<ZB.y)mk=step(fract(q.x),.5)*step(abs(z+5.9),2.5);}
 if(!slab){mk*=on(2.)?smoothstep(.36,.52,nB*.55+hi*.30+nz(q*.9).x*.25):1.;s.b=mix(s.b,vec3(.34,.33,.30)*(.55+.5*nB),mk*.85);s.ro=mix(s.ro,.6,mk);s.n=normalize(mix(s.n,U,mk*.4));}
 // iron drains at both sides, a round lid
 {vec2 dr=vec2(mod(q.x+5.,13.)-6.5,az-2.52);float db=max(abs(dr.x)-.60,abs(dr.y)-.24);if(lane&&db<.03){float bar=step(.40,abs(fract(dr.x/.10)-.5)*2.)*step(abs(dr.x),.55)*step(abs(dr.y),.19),rim=max(step(.55,abs(dr.x)),step(.19,abs(dr.y)));float on_=max(bar,rim)*step(db,0.);s.b=mix(vec3(.004),mix(vec3(.20,.19,.18),vec3(.16,.06,.025),smoothstep(.4,.6,nz(q*1.7).x)),on_);s.me=.7*on_;s.ro=.5;s.co=on_;s.ao=mix(.25,1.,on_);sm=1.-on_;}
  vec2 m=vec2(mod(q.x+17.,29.)-14.5,z-.55);float r=length(m);if(lane&&r<.36){vec2 g=abs(fract(m/.062)-.5);float k=step(.27,max(g.x,g.y))*step(r,.30)+step(.305,r);s.b=mix(vec3(.035),vec3(.17,.16,.155),k)*(.6+.8*nz(q*2.).x)*(r>.335?.3:1.);s.me=.75;s.ro=.42;s.n=normalize(U+vec3(m.x,0,m.y)*.15);hi=k*.5;}}
 // standing water: fills what lies low first, so its edge is torn by the stones
 float lev=big*.45+nA*.40+nB*.15-.525+(lane?.15*smoothstep(.75,.0,abs(az-2.62)):.13*smoothstep(1.3,.1,min(abs(z+3.3),abs(z+8.5))));float pud=on(8.)?smoothstep(.0,.035,lev-.085*hi*smoothstep(.10,.0,lev)):0.,damp=smoothstep(-.14,.0,lev);
 s.b*=mix(1.,.62,damp);s.cr=mix(mix(.34,.20,damp),.045,pud);s.co=mix(.75,1.,damp)*min(s.co+.3,1.);
 vec2 g1=vec2(0),g2=vec2(0);if(on(9.)&&dist<40.){ringWave(q*2.6,T,11u,g1);ringWave(q*4.1+9.,T+.37,12u,g2);g1=(g1+g2)*smoothstep(40.,14.,dist);}
 for(int i=0;i<12;i++){float a=FT[i].z;if(a<=0.||a>.55)continue;vec2 d=q-FT[i].xy;float r=length(d),e=r-a*1.5;if(on(9.))g1+=d/max(r,.01)*cos(e*34.)*exp(-e*e*90.)*(1.-a/.55)*1.6*FT[i].w;}
 vec2 wv=(nz(q*.55+T*.02).xy-.5)*.030;s.w=normalize(mix(s.w,U,pud)+vec3(g1.x,0,g1.y)*mix(.14,.26,pud)+vec3(wv.x,0,wv.y)*pud);
 float cK=1.;if(on(5.)){for(int i=0;i<24;i++){if(CS[i].w<=0.)continue;vec2 d=(q-CS[i].xy)/CS[i].z;cK*=1.-CS[i].w*exp(-dot(d,d)*1.6);}s.ao*=cK;s.ao*=mix(.40,1.,smoothstep(.0,.30,abs(az-2.92)))*mix(1.,.35,smoothstep(-10.7,-11.4,z)*(side?0.:1.));for(int i=0;i<8;i++){vec2 d=abs(q-CR[i].xy)-vec2(2.0,.72);if(CR[i].z>0.)s.ao*=mix(.03,1.,smoothstep(-.25,.65,max(d.x,d.y)));}}
 eK=.2;vec3 r=lit(s,P,U,V,0.);float far=smoothstep(7.,17.,length(vec2(q.x-eye.x,z-eye.z)));vec3 D=gL(q.x,z,0.)*mix(.10,.85,far);
 for(int i=0;i<8;i++){if(CR[i].z<=0.)continue;float w=CR[i].w;vec2 d=vec2((q.x-CR[i].x)*w-2.2,z-CR[i].y);float dx=max(d.x,0.),f=smoothstep(0.,1.2,dx)*exp(-dx*.28)*exp(-d.y*d.y/(.25+dx*.22));D+=vec3(1.,.86,.66)*f*1.5;float bx=max(-d.x-4.4,0.),b=smoothstep(0.,.8,bx)*exp(-bx*.6)*exp(-d.y*d.y);D+=vec3(1.,.13,.03)*b*.9;}
 r+=s.b*D*s.ao;r*=mix(.18,1.,cK);   // the shine of the wet road ends under a sole too
 // danger is red light thrown on the ground where the blow will land
 vec3 rd=vec3(0);for(int i=0;i<3;i++){float w=DG[i].w;if(w<=0.)continue;float a=min(DG[i].x,DG[i].y),b=max(DG[i].x,DG[i].y),f=step(a,q.x)*step(q.x,b),y=z-DG[i].z,lw=.022+fw*.7;f*=exp(-y*y/(lw*lw))*2.6;vec2 sp=vec2(q.x-DG[i].y,y-.16*sin(T*7.+float(i)));f+=exp(-dot(sp,sp)/.16)*.75+exp(-pow(length(sp)-.42,2.)/.0012)*.9;rd+=vec3(1.,.045,.02)*f*w;}
 r=r*(1.-.4*min(rd.r,1.))+rd*(.30+3.*s.b);
 // wet asphalt draws every lamp out into a long torn streak towards the eye, in the lamp's own colour
 if(on(8.)){vec2 ev=eye.xz-q;float el=length(ev);ev/=el;float tr=.25+.95*smoothstep(.34,.62,nz(q*vec2(.33,.27)).x)*(.35+.65*hi);for(int i=0;i<${NL};i++){vec2 lv=LP[i].xz-q;float ll=length(lv);lv/=max(ll,.1);float off=abs(lv.x*ev.y-lv.y*ev.x)*min(ll,el),w=.13+.045*ll;r+=LC[i]*exp(-off*off/(w*w))*step(0.,-dot(lv,ev))*tr*min(LP[i].w,24.)*.0135*exp(-ll*.13)*(1.-.8*pud)*s.ao;}}
 // the street once more in the water: clear in a puddle, drawn out and broken on wet stones
 if(on(8.)&&nmir>.5){vec2 sc=gl_FragCoord.xy/R;vec2 w=s.w.xz*mix(.05,.16,pud)*(8./(dist+4.));float ru=mix(.62,.10,pud);vec3 m=vec3(0);float ws=0.;for(int i=0;i<7;i++){float a=float(i-3)*.42,k=exp(-a*a*1.1);m+=min(textureLod(MR,sc+w+vec2(0,a*ru*.11),ru*4.).rgb,vec3(8.))*k;ws+=k;}m/=ws;float Fr=.02+.98*pow(1.-max(dot(s.w,V),0.),5.);Fr=clamp(Fr*mix(.75,1.8,pud)+mix(.035,.05,pud),0.,.9)*mix((.25+.75*hi)*mix(.35,1.,max(gF*step(.01,FR.w),gS)),1.,pud)*mix(.3,1.,s.ao);r=r*(1.-Fr*mix(.3,.85,pud))+m*Fr*mix(.55,1.15,pud);}
 o=vec4(air(min(r,vec3(24)),P),0);}`;
/* ---------- houses, posts, boards, lamps ---------- */
let BOXF=pass(head(GS.BOXF,'void main(){if(flip'))+MAT+`
vec3 pal(vec2 c){return c.x*mix(vec3(.50,.49,.47),vec3(.62,.27,.07),c.y);}
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),N=normalize(Nn),G=N;int k=int(K.x+.5);vec3 an=abs(Ln);vec2 uv=an.z>.5?vec2(L.x*sign(Ln.z),L.y):an.x>.5?vec2(-L.z*sign(Ln.x),L.y):L.xz,sz=an.z>.5?S.xy:an.x>.5?S.zy:S.xz;vec2 e=sz*.5-abs(uv);float ed=min(e.x,e.y),dist=length(eye-P),mn=min(S.x,min(S.y,S.z)),wall=step(P.z,-8.);vec3 em=vec3(0);
 if(k==4&&S.x>3.){vec2 g=vec2(uv.x/1.1,uv.y/.9),f=abs(fract(g)-.5);vec3 h=hash32(g+40.,6u);float n=nz(uv*.21).x;vec3 c=mix(hue(col.z),vec3(1.,.86,.70),.45)*(.10+.75*h.x*h.x)*(.5+.9*n)*smoothstep(.47,.44,max(f.x,f.y))*(1.-.7*step(uv.y,-sz.y*.5+1.7)*step(.5,nz(vec2(uv.x*.17,.3)).y));o=vec4(air(c*(on(12.)?2.4:.8),P),1);return;}   // the lit hall at the end of a side street
 if(k==4){vec2 u=uv/sz;float r=length(u*vec2(1.,min(sz.y/sz.x,1.)*1.)),pw=on(12.)?col.a:min(col.a,1.2);vec3 h=hue(col.z);bool small=S.y>S.x*.8;float core=small?exp(-dot(u,u)*26.):exp(-pow(abs(u.y)*2.6,2.))*smoothstep(.5,.40,abs(u.x)),rib=small?.25+.75*step(.16,abs(fract(uv.y/.032)-.5)):1.,dirt=on(2.)?.55+.9*nz(uv*3.+K.y).x:1.;vec3 c=h*(.10*pw*rib*dirt)+mix(h,vec3(1.,.86,.62),.55)*core*pw*2.2*dirt;if(!small&&an.y<.5)c*=.35;if(ed<.012&&small)c=vec3(.012);o=vec4(air(c,P),1);return;}
 vec3 p=P;vec2 q=an.y>.5?P.xz:an.z>.5?P.xy:P.zy;mat2x3 F=an.y>.5?mat2x3(1,0,0,0,0,1):an.z>.5?mat2x3(1,0,0,0,1,0):mat2x3(0,0,1,0,1,0);if(S.x<.7&&abs(Nn.x)<.999&&abs(Nn.z)<.999&&an.y<.5){q=uv+K.y*7.;F=mat2x3(normalize(cross(vec3(0,1,0),N)),vec3(0,1,0));p=vec3(q,0.);}
 at(q);Su s=Su(N,N,vec3(.1),.8,0.,.5,.3,1.,0.);
 // edges are never sharp: the normal leans over the last centimetre
 if(on(3.)){float bv=min(.018,mn*.22);vec2 k2=vec2(smoothstep(bv,0.,e.x)*sign(uv.x),smoothstep(bv,0.,e.y)*sign(uv.y))*.6;vec3 a=an.z>.5?vec3(sign(Ln.z),0,0):an.x>.5?vec3(0,0,-sign(Ln.x)):vec3(1,0,0),b=an.y>.5?vec3(0,0,1):vec3(0,1,0);if(S.x<.7&&an.y<.5)a=F[0];s.n=s.w=normalize(N+a*k2.x+b*k2.y);}
 float edge=smoothstep(.020+.02*nz(q*1.1).x,.0,ed),low=smoothstep(1.1,.0,P.y);
 if(k==2){vec2 u=uv/sz;vec3 d=-V;float dn=max(dot(d,-N),.08);vec3 tx=vec3(sign(Ln.z),0,0);vec2 k2=vec2(dot(d,tx),d.y)/dn;float hh=sz.y*.5,g;
  vec3 rm,dv=refract(-V,N,.75);dv=vec3(dot(dv,tx),dv.y,max(-dot(dv,N),.05));g=1.;   // real rooms behind the glass: shelves, goods, somebody who works there, lamps (shop() and room() of the old street)
  if(X.x>.5)rm=shop(vec2(P.x*sign(Ln.z),uv.y+hh+(X.x<1.5?.75:.0)),dv,fract(K.y*7.),sz.x)*mix(vec3(1.),hue(col.z),.55)*2.4;
  else{float bar=max(smoothstep(.035,.02,abs(uv.x)),smoothstep(.035,.02,abs(uv.y-.35)));rm=room(clamp(u+.5,.002,.998)+floor(vec2(K.y*91.,K.y*37.)),vec3(dv.xy/sz,dv.z/sz.x),1.3,uint(K.y*997.)+7u,1.,false)*.75*mix(vec3(1.),hue(col.z),.3);g=1.-.97*bar;}
  float dirt=smoothstep(.20,.62,fb(vec2(q.x*.5,q.y*.16)))*.65+.35,run=smoothstep(.55,.7,nz(vec2(q.x*3.3,q.y*.22+T*.006)).y);if(on(2.))g*=dirt*(1.-.35*run)*mix(.35,1.,smoothstep(.0,.10,ed));s.b=vec3(.012);s.ro=.5;s.co=.35;s.cr=.06;drops(s,F,q,dist,.6);em=rm*g*col.a*1.7*(on(12.)?1.:.4);vec3 r=lit(s,P,G,V,0.);o=vec4(air(min(r+em,vec3(24)),P),1);return;}
 if(k==3){float gl=0.,a=0.,rim=0.;vec3 hc=hue(col.z);if(X.w>.5?an.x>.5:Ln.z>.5){rim=smoothstep(.022,.010,abs(ed-.035));vec2 u=uv/sz+.5,m=X.y>.5?vec2(.06,.05/max(X.z,1.)):vec2(.18/max(X.z,2.),.13),w=(u-m)/(1.-2.*m);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)a=word(w,X.x,X.z,X.y>.5,gl);}em=(mix(hc,vec3(1),.42*a)*a*1.5+hc*(gl*.42+rim*.9))*col.a*.8*(on(12.)?1.:.3);sheet(s,F,p,N,vec3(.03),.25,edge,0.);}
 else if(k==12){   // a drinks machine: rows of cans behind glass, buttons, a flap
  s.b=vec3(.03);s.ro=.4;s.co=1.;s.cr=.07;if(an.z>.5){vec2 u=uv/sz+.5,w=vec2(u.x/.74,(u.y-.24)/.62);em=vec3(.02,.03,.05);if(w.x<1.&&w.y>0.&&w.y<1.){vec2 g=w*vec2(6.,5.),r=fract(g);vec3 h=hash32(g+floor(K.y*50.),14u);float x=abs(r.x-.5),can=smoothstep(.36,.32,x)*smoothstep(.70,.66,r.y)*step(.10,r.y);vec3 cc=mix(mix(vec3(.75,.05,.04),vec3(.08,.28,.75),step(.35,h.x)),mix(vec3(.85,.55,.06),vec3(.10,.55,.22),h.y),step(.6,h.x));cc=mix(cc,vec3(.8),smoothstep(.10,.06,abs(r.y-.40))*step(.4,h.z));em=mix(vec3(.05,.08,.11)*(1.+2.5*smoothstep(.75,1.,r.y)),cc*(.35+.9*sqrt(max(0.,1.-x*x*7.))),can);em+=hue(2.)*.9*smoothstep(.10,.03,r.y);}
   else if(u.y>.88)em=hue(2.)*(.8+.7*step(.35,fract(u.x*7.+.5*step(.94,u.y))));else if(u.x>.76&&u.y>.24){vec2 r=fract(vec2((u.x-.78)*9.,u.y*17.))-.5;em+=vec3(.9,.95,1.)*step(max(abs(r.x),abs(r.y)),.28)*step(.45,u.y)*.55+vec3(.1,1.,.3)*step(abs(u.y-.40),.012)*step(abs(u.x-.87),.06);}else if(u.y<.17&&u.y>.06&&abs(u.x-.4)<.27)em=vec3(.002);
   em*=col.a*.62*(on(12.)?1.:.4)*(on(2.)?.7+.6*nz(uv*1.7).x:1.);drops(s,F,q,dist,1.);}}
 else if(k==13){vec2 u=uv/sz.yy;s.b=vec3(.02);s.co=.8;if(an.x>.5)for(int i=0;i<3;i++){vec2 d=u-vec2(0.,.325*float(i-1));float r=length(d);vec3 h=i==2?hue(4.):i==1?hue(9.):hue(8.);float now=i==2?step(4.,col.z)*step(col.z,4.5):i==0?step(8.,col.z)*step(col.z,8.5):0.,rib=.75+.25*cos(d.x*260.)*cos(d.y*260.);if(r<.125)em=h*(.012+now*(on(12.)?1.:.2)*(2.2+7.*exp(-r*r*300.))*rib);}}
 else if(k==11){vec2 g=vec2(uv.x,P.y)/vec2(1.75,3.1),f=abs(fract(g)-.5);stone(s,F,q,pal(vec2(col.x*.6,0.)),.3);if(an.y<.5&&max(f.x*.9,f.y)<.27&&P.y>3.){vec3 h=hash32(g+floor(K.y*90.),3u),h2=hash32(g,8u);vec2 u=(fract(g)-.5)/vec2(.30,.27);float fr=max(smoothstep(.86,.94,max(abs(u.x),abs(u.y))),max(smoothstep(.07,.03,abs(u.x)),smoothstep(.06,.03,abs(u.y-.35))));float cu=smoothstep(h2.x*.9,h2.x*.9+.08,abs(u.x)),bl=step(u.y,1.-2.*h2.z*h2.z)*.75+.25;vec3 lc=mix(mix(vec3(1.,.62,.30),vec3(1.,.86,.66),h2.z),vec3(.62,.82,1.),step(.62,h2.y));float fl_=step(.90,hash32(vec2(floor(g.y),K.y*70.),6u).x);em=lc*1.6*step(h.x,X.x+.18+.50*fl_)*(.09+1.3*h.y*h.y*h.y*h.y)*(.55+.6*smoothstep(-1.,.9,u.y)+.8*exp(-dot(u-vec2(h2.x-.5,.7),u-vec2(h2.x-.5,.7))*5.))*mix(1.,.45,cu)*bl*(1.-fr);s.b=mix(vec3(.010),s.b*.6,fr);s.co=1.-fr;s.cr=.08;em+=vec3(.010,.011,.015)*(1.-fr);}else if(an.y<.5)em=vec3(.030,.030,.036)*(.6+.6*nz(q*.05).x)*(1.-.45*step(.44,f.y))*(1.-.3*step(.42,f.x));}
 else if(k==7){float j=abs(fract(P.x/1.5)-.5)*1.5,J=.75-j;stone(s,F,q,vec3(.20,.195,.185)*(.75+.5*hash32(vec2(P.x/1.5,3.),4u).x),.8);s.b*=mix(.25,1.,smoothstep(.004,.014,J));float chip=smoothstep(.55,.68,nz(q*1.5+.2).x+.35*edge);s.b*=1.-.45*chip*edge;s.ao*=mix(.5,1.,smoothstep(.0,.03,J));}
 else if(k==8){float bw=.33,x=uv.x/bw,j=(.5-abs(fract(x)-.5))*bw;vec3 h=hash32(vec2(floor(x)+20.,2.),4u);dX=dX.yx;dY=dY.yx;wood(s,F,vec2(uv.y+h.x*3.,uv.x+h.y),vec3(.12,.085,.06)*(.6+.8*h.x));float pe=smoothstep(.42,.54,nz(vec2(uv.x*2.1,uv.y*.5)+h.xy).x);s.b=mix(s.b,vec3(.045,.075,.08)*(.7+.5*h.z),on(2.)?pe:0.);s.b*=mix(.10,1.,smoothstep(.0,.012,j));s.ao*=mix(.3,1.,smoothstep(.0,.02,j));s.b*=mix(1.,.6,step(abs(abs(uv.y)-.85),.13));}
 else if(k==5){float y=fract(uv.y/.115),a=(y-.5)*2.;sheet(s,F,p,N,pal(vec2(col.x*.55,.15)),.30+.18*low,smoothstep(.8,1.,abs(a))*.4,low);if(on(3.)){s.n=normalize(s.n+vec3(0,1,0)*a*.55);s.w=normalize(s.w+vec3(0,1,0)*a*.55);}s.b*=mix(.35,1.,smoothstep(.0,.16,y));s.ao*=mix(.5,1.,smoothstep(.0,.2,y));}
 else{bool metal=mn<.125||S.x<.23&&S.z<.23&&S.y>.7,strip=mn<.07&&S.y<.3&&S.y>.1&&S.z<.9&&S.x<.07&&P.z>-3.6;
  if(k==1||!metal){vec3 base=pal(vec2(col.x*.62,.12+.25*fract(K.y*7.)));stone(s,F,q,base,an.y>.5?.8:.45);
   if(k==1&&an.y<.5){float P0=nz(q*.042+K.y*5.).x*.55+nz(q*.17+K.y).y*.30+nz(q*.8).z*.15;float ed2=P0-(.49-.14*smoothstep(2.6,.2,P.y)),off=1.-smoothstep(.0,.012,ed2);if(!on(2.))off=0.;   // where the plaster fell off: bricks and their joints
     vec2 b=vec2(q.x/.25,q.y/.080);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);vec3 h=hash32(b,3u);float jt=max(smoothstep(.455,.475,f.x),smoothstep(.40,.45,f.y));vec3 br=mix(vec3(.125,.060,.042),vec3(.19,.105,.072),h.x)*(.5+.8*h.y)*(.6+.8*dt(q,4.,.6).y);br=mix(br*.85,vec3(.20,.19,.175),jt);s.b=mix(s.b,br,off);if(on(3.)){vec2 sl=vec2((fract(b.x)-.5)*2.*smoothstep(.40,.47,f.x),(fract(b.y)-.5)*2.*smoothstep(.32,.43,f.y));s.n=normalize(s.n+(F[0]*sl.x+F[1]*sl.y)*.6*off);float rim=exp(-ed2*ed2/.00012);s.b*=1.-.5*rim*step(ed2,.0);s.n=normalize(s.n+F[1]*rim*.5);}}
   if(on(2.)&&an.y<.5){float run=smoothstep(.45,.72,nz(vec2(q.x*.55+K.y*3.,q.y*.030)).y);s.b*=1.-.36*run;s.b*=mix(1.,.34,smoothstep(1.3,.0,P.y+.5*(nz(q*.4).x-.5)));s.co=mix(s.co,.9,smoothstep(1.2,.1,P.y));float ru=smoothstep(.66,.80,nz(vec2(q.x*.8+3.,q.y*.03)).z);s.b=mix(s.b,vec3(.16,.065,.025)*.6,ru*.45);}
   if(k==1&&X.x>.5&&an.y<.5&&P.y>4.6){vec2 cs=vec2(3.3,3.7),f=(fract(vec2(uv.x,P.y-4.6)/cs)-.5)*cs,hf=vec2(.66,1.02);vec2 w=abs(f)-hf;float ou=max(w.x,w.y);
    if(ou<0.){vec3 tx=an.z>.5?vec3(sign(Ln.z),0,0):vec3(0,0,-sign(Ln.x)),d=-V;vec3 z=vec3(dot(d,tx),d.y,max(dot(d,-N),.04));vec2 t2=(hf*sign(z.xy)-f)/z.xy;float t=min(min(t2.x,t2.y),.34/z.z);vec2 h2=f+z.xy*t;if(t>=.34/z.z-1e-4){float fr=max(smoothstep(.045,.03,abs(h2.x)),max(smoothstep(.04,.03,abs(h2.y-.35)),smoothstep(.09,.07,min(hf.x-abs(h2.x),hf.y-abs(h2.y)))));s.b=mix(vec3(.010),vec3(.16,.15,.13)*(.4+.8*dt(q,5.,.7).y),fr);s.co=mix(1.,.4,fr);s.cr=mix(.05+.10*nz(q*.6).x,.35,fr);s.n=s.w=normalize(N+(nz(floor((h2+3.)/vec2(.66,.7))*.37).xyz-.5)*.05*(1.-fr));
      vec2 id=floor(vec2(uv.x,P.y-4.6)/cs)+floor(K.y*60.);float on_=hash32(id,31u).x;if(on_<.5){vec3 dv=normalize(vec3(z.xy,z.z*1.2));em=room(clamp(h2/hf*.5+.5,.002,.998)+id,vec3(dv.xy/(hf*2.),dv.z/1.3),1.4,uint(K.y*990.)+3u,1.,false)*.95*(1.-fr)*(on(12.)?1.:.4);}}else{s.b*=t2.y<t2.x?(z.y<0.?1.2:.25):.45;s.ao*=.6;}}
    else{float sill=step(abs(f.x),hf.x+.14)*step(-hf.y-.20,f.y)*step(f.y,-hf.y);s.b*=1.+.3*sill;s.b*=mix(1.,.45,step(abs(f.x),hf.x+.12)*step(-hf.y-1.2,f.y)*step(f.y,-hf.y-.20)*(1.-(-hf.y-.20-f.y))*nz(vec2(q.x*2.6,q.y*.1)).x*1.6);}}
   s.b*=1.+.25*edge*(nz(q*1.4).x);}
  else{vec3 pc=strip?pal(vec2(col.x*.95,col.y>.5?1.:.0)):pal(vec2(max(col.x,.05)*.8,0.))*vec3(.8,.95,1.);if(strip&&col.y>.5)pc=vec3(.46,.105,.020);sheet(s,F,p,N,pc,strip?.27:.34,edge*(strip?1.:.8),strip?.5:low);
   if(strip){vec2 c=vec2(e.x-.045,abs(uv.y)-.035);float r=length(vec2(c.x,c.y));float sc=smoothstep(.013,.010,r);s.b=mix(s.b,vec3(.20,.19,.18),sc);s.me=mix(s.me,.9,sc);s.b*=1.-.6*smoothstep(.005,.0,abs(r-.014));float de=nz(q*.75+.3).x;s.n=bump(s.n,P,de*.030);s.w=bump(s.w,P,de*.030);}
   if(dist<9.)drops(s,F,q,dist,.6);}}
 if(on(5.)){s.ao*=mix(.42,1.,smoothstep(0.,.55,P.y+an.y));if(wall>.5&&an.y<.5&&k==1)s.ao*=mix(.45,1.,smoothstep(.0,.6,abs(P.y-3.55)))*mix(.5,1.,smoothstep(.0,.5,e.x));}
 vec3 r=lit(s,P,G,V,0.);float far=smoothstep(8.,17.,abs(P.x-eye.x)),nw=smoothstep(-7.4,-10.4,P.z)*smoothstep(-14.4,-12.4,P.z);r+=s.b*(wL(P.x,P.y,1.)*nw*mix(.16,.42,far)*(an.z>.5?1.:.6)+gL(P.x,P.z,2.)*(.25*exp(-max(P.y,0.)*.3)*far+.25*exp(-max(P.y,0.)*.12)*smoothstep(-12.6,-16.4,P.z)))*s.ao;
 o=vec4(air(min(r+em,vec3(24)),P),1);}`;
/* ---------- cars ---------- */
let CARF=pass(head(GS.CARF,'void main(){if(flip'))+MAT+`
// the solid things: solid() of street-set.js says what each part is made of, the light is the common one
void solids(){vec3 V=eye-P;float dist=length(V);V/=dist;float ln=length(N),w=ln-1.,ro=.6,me=0.,h=0.,ao=1.;vec3 n=N/ln,g=n,q=vec3(Q.x,Q.y-.14,Q.z),on_=normalize(vec3(dot(n,U3),n.y,dot(n,W3))),c=vec3(.1),em=vec3(0);int k=int(m+.01);if(k==16&&fract(m)>.25)k=15;if(k==21||k==20){thing();return;}
 solid(k,q,on_,w,dist,k==18||k==17?floor(q.y*3.+.2)*1.7+col.a:col.a*.37,c,ro,me,h,em,ao);if(on(3.)&&dist<24.)n=bump(n,P,h*(1.-smoothstep(12.,24.,dist)));
 float soot=k==10||k==11?smoothstep(.45,.9,ro):0.,up=clamp(on_.y,0.,1.);Su s=Su(n,n,c,max(ro,.25),me,k==14?1.5:k==12||k==24?.10:k==16?.3:mix(.9,.28,soot)*(.55+.45*up),k==14?.06:mix(.12,.36,max(soot,smoothstep(.5,.9,ro)))+.10*(1.-up),ao,0.);
 mat2x3 F=frame(g,P,Q,on_);vec2 uv=flat2(Q,on_);if(dist<9.&&(k==10||k==14||k==18||k==22||k==23))drops(s,F,uv,dist,.7*(1.-.8*soot));if(!on(5.))s.ao=1.;else s.ao*=mix(.35,1.,smoothstep(.0,.45,q.y+max(g.y,0.)));
 vec3 r=lit(s,P,g,V,.35);o=vec4(air(min(r+em*(on(12.)?1.:.3),vec3(24)),P),1);}
void main(){if(flip<0.&&P.y<-.02)discard;if(m>9.5){solids();return;}vec3 V=normalize(eye-P),n=normalize(N),em=vec3(0),q=vec3(Q.x,Q.y-.14,Q.z);bool van=col.a>32.;float dist=length(eye-P),fw=dist*.0012,burnt=U3.x<.99&&U3.x>.95?1.:0.;
 vec3 ln=vec3(dot(n,U3),n.y,dot(n,W3));float sd=abs(ln.z);mat2x3 F=frame(n,P,Q,ln);vec2 uv=flat2(Q,ln);Su s=Su(n,n,vec3(.02),.8,0.,.6,.25,1.,0.);bool gls=m>.5&&m<1.5;
 float cv=length(fwidth(n))/max(length(fwidth(P)),1e-4),edge=smoothstep(5.,16.,cv);float soot=burnt*smoothstep(-1.3,.7,q.x+.4*q.y+.8*(n3(q*.8)-.5));
 if(m<.5){float wh=min(length(q.xy-vec2(1.40,.33)),length(q.xy-vec2(-1.42,.33))),jt=0.,j=min(abs(q.x-.92),min(abs(q.x+.12),abs(q.x+1.12)));if(sd>.6&&q.y>.34)jt=smoothstep(.009+fw,.004,j);if(sd>.5)jt=max(jt,smoothstep(.007+fw,.003,abs(q.y-.36))*step(abs(q.x),1.05));if(!van&&n.y>.6){jt=max(jt,smoothstep(.009+fw,.004,min(abs(q.x-1.16),abs(q.x+1.76))));jt=max(jt,smoothstep(.009+fw,.004,abs(abs(q.z)-.70))*step(1.15,abs(q.x)));}
  float low=smoothstep(.85,.22,q.y),arch=smoothstep(.62,.40,wh);vec3 pc=col.rgb*.75;sheet(s,F,Q+col.a,ln,mix(pc,vec3(.028,.024,.022),soot),.17+.20*low+.22*arch+.34*burnt+.14*soot,edge*.7+jt*.35,low);if(soot>.01){s.co*=1.-.6*soot;s.cr=mix(s.cr,.42,soot);s.me*=1.-.7*soot;s.b*=mix(1.,.55,soot);s.b=mix(s.b,vec3(.20,.18,.165),soot*smoothstep(.62,.74,nz(uv*.7).y)*.5);}   // burnt: paint to soot, ash grey patches
  vec2 hd=vec2(abs(q.x-(q.x>-.12?.12:-.86))-.085,abs(q.y-.735)-.014);float h=max(hd.x,hd.y);if(!van&&sd>.6){s.b=mix(s.b,vec3(.30),smoothstep(.004+fw,-.002,h)*.8);s.ao*=mix(1.,.3,smoothstep(.022,.004,abs(h-.012)));}
  s.b*=1.-.92*jt;s.co*=1.-.9*jt;s.ao*=1.-.7*jt;if(q.y<.72&&sd>.3)s.b*=mix(.05,1.,smoothstep(.385,.41,wh));s.ao*=mix(.25,1.,smoothstep(.20,.46,q.y));
  float ex=abs(q.x);if(ex>(van?2.2:2.06)){float gr=smoothstep(.045,.03,abs(q.y-.46)-.05);s.b=mix(s.b,vec3(.010)+.05*step(.5,fract(q.y*46.)),gr);if(q.x<0.)s.b=mix(s.b,vec3(.34,.33,.28)*step(.3,abs(fract(q.z*13.)-.5)+step(.035,abs(q.y-.63))),step(abs(q.z),.25)*step(abs(q.y-.63),.055));}
  if(van){float w=max(max(q.x-.95+(q.y-1.3)*.25,.25-q.x),max(1.22-q.y,q.y-1.80));gls=sd>.55?w<0.:q.x>1.12&&q.y>1.18&&abs(q.z)<.80;}
  if(dist<11.)drops(s,F,uv,dist,.8*(1.-soot));}
 if(gls){float po=sd>.5?abs(q.x+.34)-.045:1.;s=Su(n,n,vec3(.008,.010,.012),.4,0.,1.6,.05,1.,0.);if(po<0.&&!van){s.b=vec3(.02);s.co=.6;s.cr=.25;}else{float cr=burnt*smoothstep(.012,.0,abs(nz(uv*.55).x-.5)*.4);s.b+=.10*cr;if(burnt>.5&&nz(uv*.45+.3).y>.52){s.co=.0;s.b=vec3(.002);}else drops(s,F,uv,dist,1.);}}
 else if(m>1.5&&m<2.5){float r=length(vec2(q.x>0.?q.x-1.40:q.x+1.42,q.y-.33));s.b=vec3(.020)*(.6+.8*nz(uv*1.5).x);s.ro=.92;s.co=.12;s.cr=.5;s.n=normalize(n+F*vec2(sin(r*300.))*.12*smoothstep(.34,.26,r));if(sd<.4)s.b*=.5+.5*step(.3,abs(fract(Q.z*22.)-.5)*2.);}
 else if(m>2.5&&m<3.5){float r=abs(abs(q.z)-.60);em=vec3(1.,.05,.015)*(.25+8.*exp(-r*r*900.))*(.5+.5*step(.3,fract(Q.z*30.)));if(!on(12.))em=min(em,vec3(1.));s.co=1.;s.cr=.06;}
 else if(m>3.5&&m<4.5){float r=abs(abs(q.z)-.58);em=mix(WA,vec3(1.,.9,.7),.6)*(2.6+26.*exp(-r*r*500.-pow((q.y-.66)*16.,2.)))*(1.-burnt);if(!on(12.))em=min(em,vec3(1.2));s.b=vec3(.2);s.co=1.;s.cr=.06;}
 else if(m>4.5&&m<5.5)em=WA*2.;
 else if(m>6.5){vec2 w=vec2(q.x>0.?q.x-1.40:q.x+1.42,q.y-.33);float a=atan(w.y,w.x),sl=smoothstep(-.1,.2,cos(a*5.));s.b=mix(vec3(.012),vec3(.30,.29,.28)*(.4+.9*nz(uv*1.7).x),sl);s.me=.85*sl;s.ro=.38;s.co=.6;s.cr=.2;float ru=smoothstep(.5,.62,nz(uv*1.1+.4).y+.25*burnt);s.b=mix(s.b,vec3(.14,.055,.022),ru*.8);s.me*=1.-ru;s.ao*=.35+.65*sl;}
 else if(m>5.5){s.b=vec3(.022);s.ro=.6;s.co=.7;s.cr=.25;}
 if(on(5.))s.ao*=mix(.35,1.,smoothstep(.05,.6,q.y+.3*n.y));
 vec3 r=lit(s,P,n,V,.3)+s.b*gL(P.x,P.z,2.)*.12*s.ao;
 o=vec4(air(min(r+em,vec3(24)),P),1);}`;
/* ---------- people and loose things: the flat colours of their makers become cloth, leather, plates, skin. bd = how far the joint here is bent (from the bones), so folds come and go with the pose ---------- */
let FIGV=sub(sub(GS.FIGV,'centroid out vec4 col;','centroid out vec4 col;centroid out float bd;centroid out vec2 mk;'),'P=w+M.xyz;','{mk=B.xy;float j=4.*C.x*(1.-C.x);bd=j*clamp(1.6*(1.-dot(normalize(BN[a+1].xyz),normalize(BN[b+1].xyz))),0.,1.)+.25*j*step(.5,abs(B.z-B.w));}P=w+M.xyz;');
let FIGF=pass(GS.FIGF);{const i=FIGF.indexOf('void clean(){'),j=FIGF.indexOf('void body(){'),k=FIGF.indexOf('if(col.a>19.)clean();else body();return;}');if(i<0||j<0||k<0)bad('street-figs-glsl.js');
 FIGF=FIGF.slice(0,i)+MAT+`centroid in float bd;centroid in vec2 mk;
float ridge(float x){return 1.-abs(2.*x-1.);}
float folds(vec3 p,float k){float a=nz(vec2(p.x*.9+p.z*.8+p.y*.35,p.y*2.1+p.x*.5+seed)).x,b=nz(vec2(p.x*2.1-p.z*1.7+seed,p.y*4.6-p.x*1.1)).y,c=nz(vec2((p.x+p.z)*1.4+.3,p.y*7.5+(p.x-p.z)*2.)).z;return pow(ridge(a),2.)*(.55+.5*k)+pow(ridge(b),2.)*(.18+.55*k)+pow(ridge(c),3.)*k*.7;}
// the slope of the folds along the two ways of the flat piece, from three looks at the height (no pixel blocks); h = the height here
vec3 crease(vec3 N,mat2x3 F,vec3 p,vec3 rn,float k,float m,out float h){vec3 a=abs(rn);bool y=a.y>a.x&&a.y>a.z,x=!y&&a.x>a.z;vec3 u=x?vec3(0,0,1):vec3(1,0,0),v=y?vec3(0,0,1):vec3(0,1,0);const float e=.006;h=folds(p,k);if(!on(3.))return N;vec2 g=vec2(folds(p+u*e,k)-h,folds(p+v*e,k)-h)/e*m;g*=min(1.,1.1/max(length(g),1e-3));return normalize(N-F*g);}
void clean(){int k=int(col.a-19.5);vec3 V=normalize(eye-P),n=normalize(N),c=col.rgb;
 if(k==7){vec3 e=c*(1.-dim)*1.25*(on(12.)?1.:.4);o=vec4(air(e+e*dang*.6,P),1);return;}
 float dist=length(eye-P);vec3 rn=normalize(cross(dFdx(Q),dFdy(Q)));mat2x3 F=frame(n,P,Q,rn);vec2 q=flat2(Q,rn);float n1=n3(Q*.9+seed),n2=n3(Q*3.1+seed),top=smoothstep(.0,.9,n.y),low=smoothstep(.75,.05,Q.y);Su s=Su(n,n,c,.8,0.,.3,.3,1.,0.);
 float gap=clamp(mk.y,0.,1.),edge=smoothstep(.45,.85,mk.x+(n2-.5)*.8+(dt(q,4.,.3).y-.5)*.5);
 if(k==0){vec4 d=dt(q,1.,.24),d2=dt(q*1.03+.2,4.,.30);float f;s.n=s.w=crease(n,F,Q,rn,bd,.016+.016*bd,f);s.n=tilt(tilt(s.n,F,d,.26),F,d2,.14);float wet=clamp(.35+.55*top+.6*(n1-.5)+.3*low,0.,1.);
  if(on(2.)){c*=(.62+.75*d.y)*(.72+.56*n1)*(.86+.28*d2.y);c=mix(c,c*1.9+vec3(.020,.018,.016),edge*.55);c*=mix(.62,1.12,smoothstep(.10,.75,f));c=mix(c,c*.35+vec3(.006,.005,.004),gap*.8);c=mix(c,vec3(.050,.042,.032)*(.6+.8*n2),low*.55*smoothstep(.3,.65,n2));}
  s.b=(c+vec3(.012,.013,.015))*mix(1.7,1.15,wet)*(.75+.5*d.y);s.ro=mix(.95,.74,wet);s.co=.22*wet*(1.-.8*gap);s.cr=mix(.66,.46,wet);s.w=tilt(s.w,F,d,.06);s.th=.9*pow(1.-max(dot(n,V),0.),2.)*(1.-gap);s.ao*=mix(.62,1.,smoothstep(.0,.5,f+.25));}
 else if(k==1||k==5){vec4 d=dt(q,2.,k==1?.17:.10);float f;s.n=crease(n,F,Q*1.3,rn,bd,.007,f);s.n=tilt(s.n,F,d,.45);s.w=tilt(s.n,F,d,.05);if(on(2.)){c*=(.55+.75*d.y)*(.7+.6*n1);c=mix(c,c*2.2+vec3(.030,.022,.015),edge*.7);c=mix(c,vec3(.045,.037,.028),low*.5*smoothstep(.35,.7,n2));}s.b=k==1?c*1.15+vec3(.006,.004,.003):vec3(dot(c,vec3(.33)))*.8+.004;s.ro=k==1?.46:.90;s.co=k==1?.95:.10;s.cr=(k==1?.21:.60)+.12*(n2-.5);s.th=k==5?-1.:0.;}
 else if(k==2||k==6){sheet(s,F,Q*1.7+seed,rn,c,k==6?.10:.15+.1*low,edge+.15,low);if(k==6){s.b=mix(s.b,vec3(.42,.41,.40)*(.6+.6*n1),.75);s.me=.92;s.ro=.24+.25*n2;}}
 else if(k==3){vec4 d=dt(q,2.,.055);s.n=tilt(n,F,d,.30);s.b=c*(on(2.)?vec3(.80,.66,.58)*(.72+.5*n1)*(.85+.3*d.y):vec3(1.));s.b.r*=1.+.12*n2;s.ro=.50;s.co=.42;s.cr=.30+.2*(1.-n1);s.w=tilt(n,F,d,.35);s.th=.35;}
 else if(k==4){float h=nz(vec2((Q.x+Q.z)*9.,Q.y*1.1)).y;s.b=c*(.45+1.1*h);s.ro=.5;s.co=.5;s.cr=.30;if(on(3.))s.n=s.w=normalize(n+F*vec2(h-.5,0.)*.8);}
 else{s.b=c;s.ro=.2;s.co=1.;s.cr=.05;}
 if(dist<6.&&(k==2||k==6||k==8))drops(s,F,q,dist,.30);
 if(k!=0&&on(2.))s.b*=1.-.65*gap;s.co*=1.-.6*gap;if(on(5.))s.ao*=mix(.45,1.,smoothstep(0.,.45,P.y+.12*n.y))*(1.-.62*gap);
 vec3 r=lit(s,P,n,V,1.);r+=(s.b*.18+.010)*CO*hero*s.ao;if(k==6)r+=vec3(1.,.09,.02)*dang*dang*1.6;if(k==8)r+=c*.05;
 r=mix(r,vec3(1.5,1.35,1.1)*(.35+.65*max(dot(n,V),0.)),hit*.6);r+=vec3(1.,.05,.02)*dang*.10*pow(1.-max(dot(n,V),0.),2.);r*=1.-.45*dim;o=vec4(air(min(r,vec3(24)),P),1);}
// crates, barrels, pick-ups: colour, rough and metal as their maker gave them
void thing(){vec3 V=normalize(eye-P),n=normalize(N),c=col.rgb;float dist=length(eye-P),me=mt.x,g=mt.y;vec3 rn=normalize(cross(dFdx(Q),dFdy(Q)));mat2x3 F=frame(n,P,Q,rn);vec2 q=flat2(Q,rn);Su s=Su(n,n,c,col.a,me,.5,.3,1.,0.);float low=smoothstep(.6,.0,Q.y);
 if(me>.3)sheet(s,F,Q*1.4+seed,rn,c*.45,.42,.30,low);else if(c.r<c.b*1.5)sheet(s,F,Q*1.4+seed,rn,c,.10,.20,low);   // only brown things are wood
 else{vec2 w=abs(rn.y)>.7?Q.xz:vec2(q.y,q.x);float pw=.17,x=q.x/pw+.5,j=(.5-abs(fract(x)-.5))*pw,hx=hash32(vec2(floor(x)+9.,3.),7u).x;dX=dX.yx;dY=dY.yx;wood(s,F,q.yx+vec2(hx*3.+seed,0.),c*.42*(.55+.9*hx));if(on(2.)){s.b*=mix(.12,1.,smoothstep(.0,.007,j));s.ao*=mix(.4,1.,smoothstep(.0,.014,j));}}
 if(on(2.))s.b*=mix(1.,.45,low*smoothstep(.3,.7,n3(Q*1.3)));if(on(5.))s.ao*=mix(.4,1.,smoothstep(0.,.35,P.y+.15*n.y));drops(s,F,q,dist,.5);
 vec3 r=lit(s,P,n,V,.4);r=mix(r,r*1.5+vec3(.62,.50,.36)*.4,min(hit*2.4,1.)*.7);r*=1.-.45*dim;o=vec4(air(min(r,vec3(24)),P),1);}
`+FIGF.slice(j,k)+'if(col.a>19.)clean();else body();return;}if(mt.y<.5){if(flip<0.&&P.y<0.)discard;thing();return;}'+FIGF.slice(k+'if(col.a>19.)clean();else body();return;}'.length);FIGF=FIGF.replace(/haze\(min\(r/g,'air(min(r');}
// the city behind the last house: four rows of towers, one paler than the other, whole lit floors and single windows, tubes along edges, red lamps on the roofs
let SKYF;{const i=GS.SKYF.indexOf('void main(){');if(i<0)bad('sky');SKYF=pass(GS.SKYF.slice(0,i)+MAT)+`void main(){vec3 d=normalize(fw+rx*v.x+uy*v.y);float a=atan(d.x,-d.z),e=d.y/max(length(d.xz),.01);vec3 gl=vec3(.105,.098,.112),c=mix(gl,HZ*.30,smoothstep(.0,.75,e+.12*fb(d.xy*.5+T*.001)));
 for(int i=3;i>=0;i--){float I=float(i),w=.085-.014*I,g=a/w+I*3.7,id=floor(g),x=fract(g);vec3 k=hash33(ivec3(int(id),i,77)),k2=hash33(ivec3(int(id),i,78));float H=(.12+.42*k.x*k.x)*(1.15-.10*I)+.05*I,hw=.34+.15*k.y;if(k2.z>.5)H*=1.-.18*step(.5,abs(x-.5)/hw);float dx=abs(x-.5);if(e>H||dx>hw)continue;
  float far=on(11.)?.22+.20*I:0.,rb=.82+.18*step(.3,fract(x*(15.-2.*I)))-.25*step(hw-.05,dx);vec3 b=mix(vec3(.012,.013,.018)*rb,gl*mix(1.1,.40,smoothstep(0.,.6,e)),far);
  if(on(12.)){vec2 q=vec2(x*(15.-2.*I),e/w*(13.-1.5*I)),z=floor(q),f=abs(fract(q)-.5);vec3 r=hash33(ivec3(int(id)*31+int(z.x),int(z.y)+500,i)),l=hash33(ivec3(int(id),int(z.y)+900,i));float lit=step(r.x,.16+.26*k.z*k.z+.6*step(.93,l.x)),px=max(fwidth(q.x),fwidth(q.y)),pane=smoothstep(.36+px*.4,.36-px*.4,f.x)*smoothstep(.30+px*.4,.30-px*.4,f.y);lit*=pane;b*=mix(1.35,.62,pane)*(1.-.35*step(.44,f.y));vec3 lc=mix(mix(vec3(1.,.60,.28),vec3(1.,.86,.66),r.y),vec3(.60,.80,1.),step(.60,mix(r.z,l.y,.6)));b+=lc*lit*(.10+1.3*r.z*r.z*r.z*r.z+.18*step(.93,l.x))*(1.-.6*far)*min(1.,1.6-px);
   if(k2.x>.70)b+=hue(4.+floor(k2.y*5.))*smoothstep(.012+px*.02,.0,abs(dx-hw+.02))*step(H*.3,e)*.9*(1.-.5*far);if(k2.x<.25){vec2 m=vec2((x-.5)*w,e-H+.006)/.0035;b+=vec3(1.,.05,.03)*exp(-dot(m,m))*2.5;}}
  c=b;}
 c=mix(c,gl*1.25,exp(-max(e,0.)*16.)*(on(11.)?.75:0.));if(on(11.))c+=spill(eye+d*70.);o=vec4(c,0);}`;}
/* ---------- the finish: the two colours of a stretch lead, but paint, rust, skin keep their own ---------- */
let FINF=sub(GS.FINF,'mix(c,t,.72*(1.-dg))','mix(c,t,.03*(1.-dg))');FINF=sub(FINF,'.035/max(length(m),1e-5)','(str>1.?.035:.0060)/max(length(m),1e-5)');FINF=sub(FINF,'*.0042*R.y','*.0036*R.y');FINF=sub(FINF,'smoothstep(.5,2.,max(c','smoothstep(1.8,6.,max(c');FINF=sub(FINF,'smoothstep(.55,.8,(c.r','smoothstep(.84,.93,(c.r');FINF=sub(FINF,'uniform float str;','uniform float str,pf;');FINF=sub(FINF,'if(st>4.5)','if(st>4.5&&abs(pf-5.)>.5)');FINF=sub(FINF,'if(st>11.5)','if(st>11.5&&abs(pf-12.)>.5)');FINF=sub(FINF,'if(st>.5)c=aces(c)','if(st>.5&&abs(pf-1.)>.5)c=aces(c)');
let GLOWF=sub(sub(GS.GLOWF,'void main(){','uniform float pf;void main(){'),'if(t==0){','if(t==0){if(abs(pf-12.)<.5){o=vec4(0);return;}');
/* ---------- the fire as a lamp: it jumps about, flickers, throws hard shadows ---------- */
let FIRE=null;const build0=PL.build;PL.build=function(){const W=build0.apply(this,arguments),l=W.lamps.find(l=>l.p===95);FIRE=l?{x:l.x,y:l.y,z:l.z}:null;return W;};
let T0=null;
function tiles(gl,q){const n=q>1?512:1024,sh=(k,t)=>{const s=gl.createShader(k);gl.shaderSource(s,t);gl.compileShader(s);return s;},p=gl.createProgram(),f=sh(gl.FRAGMENT_SHADER,TILEF);gl.attachShader(p,sh(gl.VERTEX_SHADER,GS.FSV));gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('tiles: '+(gl.getShaderInfoLog(f)||gl.getProgramInfoLog(p)));
 const c=gl.createProgram();gl.attachShader(c,sh(gl.VERTEX_SHADER,GS.CARV));gl.attachShader(c,sh(gl.FRAGMENT_SHADER,GS.SHF));gl.linkProgram(c);
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(n)+1,gl.RGBA8,n,n,7);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,q>1?2:8);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 return{t,p,n,c};}
window.STREETREAL=function({gl,o,U,P,pass,boxes,figs,cx,now,calm,st,q}){
 if(!T0||T0.gl!==gl||T0.o!==o){if(T0&&T0.gl===gl){gl.deleteTexture(T0.t);gl.deleteTexture(T0.s);gl.deleteFramebuffer(T0.f);gl.deleteProgram(T0.c);}T0={gl,o,...tiles(gl,q),fire:null};const f=gl.createFramebuffer();gl.useProgram(T0.p);gl.bindVertexArray(o.tri);gl.disable(gl.DEPTH_TEST);const d=window.__draw;for(let l=0;l<7;l++){pass(f,T0.n,T0.n);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T0.t,0,l);gl.uniform1i(gl.getUniformLocation(T0.p,'l'),l);gl.uniform1f(gl.getUniformLocation(T0.p,'px'),1/T0.n);gl.drawArrays(gl.TRIANGLES,0,3);}gl.deleteFramebuffer(f);gl.deleteProgram(T0.p);gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T0.t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.enable(gl.DEPTH_TEST);
  const s=T0.s=gl.createTexture();T0.sn=q>1?512:1024;gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,s);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,T0.sn,T0.sn);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);T0.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T0.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,s,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);}
 const solids=(M,K)=>{gl.useProgram(T0.c);gl.uniformMatrix4fv(gl.getUniformLocation(T0.c,'VP'),false,M);gl.uniform1f(gl.getUniformLocation(T0.c,'flip'),1);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);for(const k of K){const g=o.cars[k];if(!g||!g.c)continue;const n=g.lv?g.ln:g.n;gl.bindVertexArray(g.lv||g.v);gl.drawArraysInstanced(gl.TRIANGLES,0,n,g.c);AVST.stat.draws++;AVST.stat.tris+=n/3*g.c;}gl.disable(gl.POLYGON_OFFSET_FILL);};
 U.pf=AVST.off??OFF;U.gy=AVST.grey?1:0;P.fin({pf:U.pf});P.glow({pf:U.pf});U.KC=[.62,.74,1.].map(v=>v*2.4);U.DT=10;   // the hard light from down the street: pale, weak; the lamps do the rest
 U.FS=11;U.FR=[0,0,0,0];U.FV=new Float32Array(16);
 if(FIRE&&Math.abs(FIRE.x-cx)<16){const k=calm?.25:1,sn=(a,b)=>Math.sin(now*a+b),p=[FIRE.x+k*(.07*sn(7.1,1)+.04*sn(13.7,3)),FIRE.y+.35+k*(.09*sn(9.3,2)+.05*sn(19.1,0)),FIRE.z-.2+k*.05*sn(8.3,5)];
  for(let i=0;i<U.LP.length;i+=4)if(Math.hypot(U.LP[i]-FIRE.x,U.LP[i+1]-FIRE.y,U.LP[i+2]-FIRE.z)<.5){U.LP[i]=p[0];U.LP[i+1]=p[1];U.LP[i+2]=p[2];U.LP[i+3]*=.85;}   // its strength already flickers (light() of street-set.js)
  U.FR=[...p,1];
  // it looks over the lane, 134 degrees wide
  const fy=-.36,l=Math.hypot(1,fy),f=[0,fy/l,1/l],r=[-1,0,0],u=[0,f[2],-f[1]].map((v,i)=>i===1?1/l:i===2?-fy/l:0),t=2.35,n=.35,F=26,A=(F+n)/(n-F),B=2*F*n/(n-F),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],M=new Float32Array(16),row=(i,a,b)=>{for(let k=0;k<3;k++)M[k*4+i]=a[k];M[12+i]=b;};
  row(0,r.map(v=>v/t),-d(r,p)/t);row(1,u.map(v=>v/t),-d(u,p)/t);row(2,f.map(v=>-v*A),d(f,p)*A+B);row(3,f,-d(f,p));U.FV=M;
  if(st>=6){gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,null);pass(T0.f,T0.sn,T0.sn);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);boxes('boxs',0,1,M);P.figs({VP:M,flip:1});figs('figs',f=>!f.shot&&Math.abs(f.x-FIRE.x)<6);gl.disable(gl.POLYGON_OFFSET_FILL);solids(M,[4,6]);}   // barrier and crate, their coarse twins; into the lamp of the sky they are drawn by avenue-street.js
  const near=Math.max(0,1-Math.abs(FIRE.x-cx)/16);U.KC=U.KC.map(v=>v*(1-.85*near));}   // near the fire the light from down the street steps back
 P.rain({LP:U.LP,LC:U.LC});
 gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T0.t);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,T0.s);gl.activeTexture(gl.TEXTURE0);};
// rain in three depths: a few long drops close by, the middle, a veil down the street; every drop shines in the colour of the lamp it falls past
const RAINV=sub(GS.RAINV.slice(0,GS.RAINV.indexOf('void main(){')),'uniform mat4 VP;','uniform mat4 VP;uniform vec4 LP['+NL+'];uniform vec3 LC['+NL+'];')+`void main(){vec3 h=hash33(ivec3(gl_InstanceID,5,9)),k=hash33(ivec3(gl_InstanceID,8,2));int ly=gl_InstanceID%10;ly=ly<2?0:ly<6?1:2;vec3 bx=ly==0?vec3(9,7,9):ly==1?vec3(26,14,26):vec3(64,24,64),mv=wind*(.85+.3*k.x),ct=eye+fw*(ly==0?5.:ly==1?13.:32.);ct.y+=ly==2?4.:0.;vec3 x=(fract(h+(mv*T-ct)/bx)-.5)*bx+ct;float L=ly==0?.011:ly==1?.017:.030;vec4 a=VP*vec4(x-mv*L,1),b=VP*vec4(x+mv*L,1);if(a.w<1.4||b.w<1.4||x.y<.05){gl_Position=vec4(2,2,2,1);return;}
 vec2 as=vec2(R.x/R.y,1),s0=a.xy/a.w*as,s1=b.xy/b.w*as,d=s1-s0;float l=length(d);d/=max(l,1e-5);float w=clamp(R.y*.0050/a.w,.75,1.9)/R.y;vec2 s=mix(s0,s1,p.x)+vec2(-d.y,d.x)*p.y*w*1.15;gl_Position=vec4(s/as,a.z/a.w,1);
 vec3 e=min(textureLod(BL,clamp((s0+s1)/as*.25+.5,0.,1.),0.).rgb,vec3(3.))*(ly==2?.45:.7)+vec3(.040,.046,.058);for(int i=0;i<${NL};i++){vec3 q=LP[i].xyz-x;float d2=dot(q,q),r=max(0.,1.-d2/(9.+LP[i].w*1.6));e+=LC[i]*LP[i].w*r*r/(d2+1.2)*.16;}
 c=e*(.35+.6*k.y)*smoothstep(1.4,3.,a.w)*(ly==0?.55:1.);q=p;}`;
window.STREETGLSL={...GS,RAINV,MARKS:1,GNDF,BOXF,CARF,FIGV,FIGF,SKYF,FINF,GLOWF};
})();

// Shaders of the still scene (still.js). room(), rusty(), droplets(), ringWave(), aces(), pcg3() after cab-9-chase (MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase), rewritten for the browser.
// What the film traces is faked here: BAKE = light of all signs and lamps on both walls and the ground, computed once; hull lamps = the six strongest boards beside a ship;
// MR = the city drawn upside down, small, for the wet road; SMEAR = blur along the way the camera flies, before the ships are drawn.
(function(){
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
`;
const LIB=`
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 hash33(ivec3 p){return vec3(pcg3(uvec3(p))>>8u)*(1./16777216.);}
vec3 hash32(vec2 p,uint s){return hash33(ivec3(ivec2(floor(p)),int(s)));}
`;
// air and light, shared by city, cars, ground and hulls. LM layers: 0 left wall, 1 right wall, 2 ground
const AIR=`
uniform vec3 eye;uniform float T,S_;uniform sampler2D NZ;uniform sampler2DArray LM;uniform float dens,haze;
const float LL=800.,WW=17.;
vec4 nz(vec2 p){return texture(NZ,p);}
float fb(vec2 p){return nz(p).x*.55+nz(p*3.1+.37).y*.3+nz(p*9.7+.11).z*.15;}
vec3 wallL(float side,float d,float y,float lod){return textureLod(LM,vec3((d+S_)/LL,y/128.,side<0.?0.:1.),lod).rgb;}
vec3 groundL(float d,float x,float lod){return textureLod(LM,vec3((d+S_)/LL,x/64.+.5,2.),lod).rgb;}
vec3 amb(float y){return mix(vec3(.150,.112,.140),vec3(.050,.072,.155),clamp(y/110.,0.,1.));}
vec3 hazeC(float y,float d){vec3 c=mix(vec3(.128,.088,.126),vec3(.058,.056,.122),smoothstep(-5.,115.,y));
 c+=(wallL(-1.,d,max(y,4.),5.)+wallL(1.,d,max(y,4.),5.))*.075;return c*haze;}
vec3 fog(vec3 c,vec3 P,float dist){float h=mix(max(P.y,0.),eye.y,.45),k=dens*exp(-h/130.),f=1.-exp(-dist*k-dist*dist*k*.0062);float dd=-P.z;return mix(c,hazeC(P.y,min(dd*.55,320.)),min(f,.975));}
`;
const BOXV=HEAD+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in vec4 C;layout(location=5)in vec4 D;
uniform mat4 VP;uniform float off,flip;out vec3 W,L;flat out vec3 N,S,col;flat out vec4 K,X;
void main(){L=vec3(p.x*B.x,(p.y+.5)*B.y,p.z*B.z);W=vec3(A.x+L.x,A.y+L.y,-(A.z+off)+L.z);N=n;S=B.xyz;col=C.rgb;K=vec4(A.w,B.w,C.w,0);X=D;gl_Position=VP*vec4(W.x,W.y*flip,W.z,1);}`;
const BOXF=HEAD+`#define LOW __LOW__
in vec3 W,L;flat in vec3 N,S,col;flat in vec4 K,X;out vec4 o;uniform sampler2D WD;
`+LIB+AIR+`
// a room behind each window: back wall, ceiling lamps, furniture, a person, curtains or blinds
vec3 room(vec2 uv,vec3 d,float depth,uint seed,float litP,bool office){vec2 cell=floor(uv),f=fract(uv);vec3 h=hash32(cell,seed),hf=hash32(vec2(floor(cell.x/9.),cell.y),seed+77u);
 float on=office?(hf.x<litP?step(h.x,.86):step(h.x,.07)):step(h.x,litP);vec3 warm=mix(vec3(1,.56,.24),vec3(1,.76,.47),h.y),cool=mix(vec3(.72,.88,1),vec3(.85,1,.90),h.y),cc=office?mix(cool,warm,step(.72,hf.y)):mix(warm,cool,step(.80,h.z));
 float power=on*mix(.40,2.1,h.z*h.z)+.004;if(on<.5)return cc*.004;
#if LOW
 return cc*power*.35;
#endif
 d.z=max(d.z,1e-3);vec3 dd=vec3(d.xy,d.z/depth);float tx=(d.x>0.?1.-f.x:f.x)/max(abs(d.x),1e-4),ty=(d.y>0.?1.-f.y:f.y)/max(abs(d.y),1e-4),tz=1./dd.z,t=min(tx,min(ty,tz));vec3 q=vec3(f,0)+dd*t,c,wall=mix(vec3(.75),h.zxy,.25);
 if(t==tz){c=wall*.75;vec2 g=abs(fract(q.xy*vec2(2,1)+h.xy)-.5);if(g.x<.17&&abs(q.y-.55)<.16)c*=mix(vec3(.25),h.yzx,.6);if(fract(h.x*7.)>.6&&abs(q.x-h.z)<.16&&q.y<.72)c*=.15;}
 else if(t==ty)c=d.y>0.?wall*.6+step(abs(q.x-.5),.28)*step(abs(q.z-.45),.13)*5.:wall*vec3(.35,.27,.22);else c=wall*.6;c*=1.-.45*q.z;
 float tf=.45/dd.z;vec2 fp=f+d.xy*tf;if(tf<t&&fp.x>0.&&fp.x<1.){if(fp.y<.2+.16*hash33(ivec3(int(fp.x*5.),ivec2(cell))).x)c=wall*.12;vec2 pp=vec2(fp.x-.2-.6*h.x,fp.y);if(h.y>.6&&(length((pp-vec2(0,.55))*vec2(1,1.2))<.055||(abs(pp.x)<.085&&pp.y<.49)))c=vec3(.03);}
 float bl=fract(h.z*5.);if(!office&&bl<.45)c=mix(c,vec3(.55)*(.7+.3*sin(f.x*70.+3.*sin(f.x*9.))),step(.14+bl*.5,abs(f.x-.5))*.95);else if(bl>.62&&f.y>1.35-bl)c=mix(c,vec3(.5),.35+.6*step(.35,fract(f.y*26.)));
 return c*cc*power;}
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;vec3 n=N,c=vec3(0);int k=int(K.x+.5);uint sd=uint(K.y*9973.)+1u;float d=-W.z,side=W.x<0.?-1.:1.;bool face=abs(n.x)>.5;
 vec3 tw=face?vec3(0,0,1):vec3(1,0,0);float u=dot(L,tw)+(face?S.z:S.x)*.5,wd=face?S.z:S.x;vec2 wp=vec2((face?W.z-S_:W.x)+K.y*61.,W.y);
 vec3 lg=wallL(side,d,W.y,0.)*(face?1.:.5)+amb(W.y)*(.85-.35*n.y);if(n.y<-.5)lg=groundL(d,W.x,2.)*.25+vec3(.10,.07,.06);if(n.y>.5)lg=wallL(side,d,W.y+1.5,1.)*.6+amb(W.y)*.9;
 if(abs(W.x)>46.)lg=mix(vec3(.17,.11,.12),vec3(.06,.06,.11),clamp(W.y/120.,0.,1.));
 if(k==0&&abs(n.y)<.5){int st=int(X.x+.5);bool office=st==1||st==2;
  vec4 q=st==0?vec4(3.,3.4,.25,.29):st==1?vec4(2.6,3.9,.47,.40):st==2?vec4(3.2,3.8,.49,.27):vec4(2.8,3.6,.24,.35);float rec=st==1?.12:.38;bool shop=W.y<5.2&&K.z>.5&&abs(W.x)<46.;
  vec2 cs=vec2(wd/max(1.,floor(wd/q.x+.5)),q.y);float yy=W.y-5.2;if(shop){cs=vec2(wd/max(1.,floor(wd/6.4+.5)),5.2);q.zw=vec2(.46,.38);yy=W.y;rec=.5;}
  vec2 uv=vec2(u/cs.x,yy/cs.y),f=fract(uv),ctr=vec2(.5,.50);float dn=max(-dot(V,n),.02);vec3 dv=vec3(dot(V,tw),V.y,dn);
  // the wall: concrete, stone, brick, wet and streaked
  float big=fb(wp*.006),mid=fb(wp*.045),fine=nz(wp*.55).z,streak=nz(vec2(wp.x*.055,wp.y*.0026)).x*.6+nz(vec2(wp.x*.21,wp.y*.009)).y*.4;vec3 bc=col;
  if(st==0&&K.y>.35){vec2 b=wp/vec2(.5,.17);b.x+=.5*mod(floor(b.y),2.);float a=smoothstep(.35,.1,max(fwidth(b.x),fwidth(b.y)));vec2 e=abs(fract(b)-.5);bc*=mix(1.,(.6+.8*hash32(b,5u).x)*(max(e.x-.44,(e.y-.38)*.8)>0.?.7:1.),a);}
  if(st>=2){vec2 e=abs(fract(uv+vec2(.5,.02))-.5);bc*=max(e.x,e.y)>.488?.45:1.;}
  bc*=(.5+.8*big)*mix(.40,1.12,smoothstep(.34,.62,streak))*(.72+.55*mid)*(.8+.4*fine);bc=mix(bc,vec3(.20,.08,.03)*(.4+mid),smoothstep(.60,.76,nz(vec2(wp.x*.12,wp.y*.006)+.3).z)*.55);
  c=bc*lg*1.5;float F=.045+.955*pow(1.-dn,5.);vec3 r=reflect(V,n);c+=hazeC(W.y+r.y*30.,d+r.z*-20.)*F*1.3*(.5+mid)+wallL(-side,d+20.,W.y+8.*r.y,3.)*F*.35*(.4+mid);
  vec2 e2=abs(f-ctr)-q.zw;bool on=X.y>0.&&(shop||(yy>0.&&W.y<S.y-1.2+W.y-L.y));
  if(on){vec2 rr=vec2(rec)/cs,f2=f+dv.xy/dv.z*rr;bool open=max(e2.x,e2.y)<0.;
   if(open){vec2 g=abs(f2-ctr)-q.zw;if(st==2)g.x=-1.;
    if(max(g.x,g.y)<0.||rec<.13){vec2 ru=floor(uv)+clamp(rec<.13?f:f2,.002,.998);vec3 w=room(ru,vec3(dv.xy/cs,dv.z/cs.x),office?2.2:1.35,sd,shop?.93:office?X.y+.12:X.y,office)*(shop?2.6:1.15);
     if(shop){float sh=fract(ru.y*9.);if(fract(ru.y)<.55&&sh<.6)w*=.35+1.3*hash32(vec2(floor(ru.x*34.),floor(ru.y*9.)),sd);}
     vec2 fq=fract(ru);float mu=st==0?min(abs(fq.x-.5),abs(fq.y-.62)*1.3):st==1?min(abs(fq.x-.03),abs(fq.y-.12)):abs(fq.x-.5);w=mix(w,vec3(.012),step(mu,.014));w*=mix(.45,1.,smoothstep(.25,.6,fb(ru*.19+K.y*7.)));
     // wet pane: the lights of the other side of the street, broken by running water
     vec3 n2=normalize(n+vec3((nz(ru*vec2(.9,.12)+vec2(0,T*.02)).xyz-.5)*.16));vec3 r2=reflect(V,n2);float hit=max((WW*2.)/max(abs(r2.x),.08),1.);float ry=W.y+r2.y*hit,rd=d-r2.z*hit;vec3 rf=hazeC(max(ry,0.),d)+(face?wallL(-side,rd,max(ry,1.),1.)*.32:vec3(0));
     vec2 wg=vec2(rd+S_,ry)/vec2(3.,3.5);vec3 hh=hash32(wg,31u);if(face&&ry<60.&&ry>0.)rf+=step(hh.x,.30)*step(abs(fract(wg.x)-.5),.3)*step(abs(fract(wg.y)-.5),.3)*mix(vec3(1,.6,.3),vec3(.7,.9,1),step(.7,hh.y))*.55;
     c=w+rf*(st==1?1.5:1.)*(.05+.95*pow(1.-dn,4.));}
    else{c=bc*lg*(g.y>0.&&f2.y<ctr.y?1.5:.5);}}
   else if(st!=1&&-e2.y>-.05&&f.y<ctr.y&&e2.y>0.&&e2.y<.05&&e2.x<.03)c=bc*lg*2.4;}
  if(st==1&&!shop){vec2 z=abs(f-.5);if(z.y>.42)c=mix(c,vec3(.03,.034,.042)*lg*2.,.8);}
 }
 else if(k==2)c=col*K.z;
 else if(k==3){bool txt=X.y>.5?abs(n.z)>.5:face;vec2 f=vec2(u/wd,L.y/S.y);if(X.y<.5&&n.x>0.)f.x=1.-f.x;else if(X.y>.5&&n.z<0.)f.x=1.-f.x;
  if(!txt)c=col*(X.z>.5?.35:.05)+vec3(.03)*lg;else{vec2 g=X.y>.5?vec2((X.x+clamp(f.x,.01,.99))*113./2048.,(1024.+(1.-f.y)*143.*X.w)/2048.):vec2((mod(X.x,4.)+f.x)*.25,(floor(X.x/4.)+1.-f.y)*200./2048.);vec2 t=texture(WD,g).rg;
   vec2 e=min(f,1.-f)*vec2(wd,S.y);float ed=min(e.x,e.y),fl=K.y>.9?.35+.65*step(.35,nz(vec2(T*.9,K.y*7.)).x):1.,pan=.75+.5*nz(vec2(u*.03,L.y*.03)+K.y).x;
   if(X.z>.5)c=mix(col*K.z*pan,vec3(1,.97,.92)*K.z*2.1,smoothstep(.35,.65,t.r))*step(.10,ed)*fl;
   else{float fr=smoothstep(.05,.02,abs(ed-.14));c=(mix(col,vec3(1),.42*t.r)*t.r*K.z*1.15+col*t.g*K.z*.30+col*fr*K.z*.8+col*.10)*fl;}}}
 else if(k==4){vec2 z=vec2(u/wd,L.y/S.y),pc=(z-.5)*vec2(wd/S.y,1.);if(n.x>0.)pc.x=-pc.x;vec3 c2=col.brg;int m=int(K.y*3.);float r=length(pc);
  if(m==0){vec3 a=mix(vec3(.9,.25,.05),col,z.y);c=a*.6;float s=length(pc-vec2(0,.04));c=mix(c,vec3(1.5,1.2,.6),smoothstep(.30,.29,s)*step(.25,fract(pc.y*13.)+pc.y*2.+.2));if(z.y<.32)c=mix(vec3(.02,.01,.05),col*1.3,step(.86,fract(pc.x/(.36-z.y+.05)*.9))+step(.86,fract(.3/(.36-z.y)+T*.6)));}
  else if(m==1){float a=atan(pc.y+.1,pc.x);c=mix(col*.25,mix(col,c2,.4)*1.1,step(.5,fract(a*2.55+T*.08)));c=mix(c,vec3(1.5,1.4,1.2),smoothstep(.27,.26,length(pc+vec2(0,.05))));c=mix(c,vec3(.03),smoothstep(.09,.08,length(pc+vec2(0,.05))));}
  else{vec2 g=floor(pc*9.+vec2(0,T*.7));vec3 h=hash33(ivec3(g,int(sd)));c=mix(col*.25,mix(col,c2,h.y)*1.3,step(.5,h.x));}
  vec2 px=abs(fract(vec2(u,L.y)*6.)-.5);c*=mix(1.,1.4*step(max(px.x,px.y),.4),smoothstep(.5,.15,fwidth(u)*6.));vec2 e=min(vec2(u,L.y),vec2(wd,S.y)-vec2(u,L.y));c=min(e.x,e.y)<.25||!face?vec3(.02):c*K.z;}
 else if(k==6){c=mix(col,vec3(1),.12)*K.z*(.35+.65*step(.08,fract(W.y*.55)))*(.75+.5*nz(vec2(W.y*.03,K.y)).x);if(S.y<4.)c=mix(col,vec3(1),.12)*K.z;}
 else{float a=fb(wp*.05),s2=nz(vec2(wp.x*.16,wp.y*.02)).y;c=col*(.35+1.1*a)*mix(.5,1.1,smoothstep(.3,.6,s2))*lg*1.5;float dn=max(-dot(V,n),0.),F=.04+.96*pow(1.-dn,5.);if(n.y>.5)F=F*1.5+.05*smoothstep(.4,.6,a);c+=(hazeC(W.y+20.,d)+wallL(-side,d,W.y,3.)*.3)*F*(X.x>.5?1.8:1.2);}
#if LOW
 if(W.y<.02)discard;
#endif
 o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;
// cars: 10 lanes of 80 places; where a car is, is a function of time, so ground shader and car shader agree without a list
const LANES=`uniform sampler2D CARS;const int NL=10;const float SL=10.;uniform vec4 lane[NL];   // x, y, speed (+ = with us), share of filled places
float carD(int l,float i,vec4 q){return mod(i*SL+q.x*4.4+lane[l].z*T-S_+70.,LL)-70.;}
`;
const CARV=HEAD+LIB+`layout(location=0)in vec3 p;layout(location=1)in vec4 n;uniform mat4 VP;uniform float flip;uniform float T,S_;const float LL=800.;`+LANES+`out vec3 W,L,N;flat out vec4 Q;flat out float dir,big,fly,mt;out float mm;
void main(){int l=gl_InstanceID%NL;float i=float(gl_InstanceID/NL);vec4 q=texelFetch(CARS,ivec2(int(i),l),0);Q=q;big=q.y>.86?1.:0.;fly=lane[l].y>1.?1.:0.;dir=lane[l].z>=0.?1.:-1.;if(q.w>lane[l].w){gl_Position=vec4(2,2,2,1);return;}
 vec3 s=p;if(big>.5&&fly<.5){s.y*=1.55;s.z*=1.12;s.x*=1.08;}L=p;mm=n.w;vec3 m=n.xyz;if(dir<0.){s.xz=-s.xz;m.xz=-m.xz;}if(fly>.5&&n.w>3.5){gl_Position=vec4(2,2,2,1);return;}
 W=vec3(lane[l].x+(q.x-.5)*.5+s.x+fly*(q.y-.5)*5.,s.y+lane[l].y+fly*(q.z-.5)*16.,s.z-carD(l,i,q));N=m;gl_Position=VP*vec4(W.x,W.y*flip,W.z,1);}`;
const CARF=HEAD+LIB+AIR+`in vec3 W,L,N;flat in vec4 Q;flat in float dir,big,fly,mt;in float mm;out vec4 o;
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;vec3 n=normalize(N);float d=-W.z;int m=int(mm+.5);vec3 c;
 vec3 lg=mix(wallL(-1.,d,W.y+3.,3.),wallL(1.,d,W.y+3.,3.),step(0.,n.x))*.35*abs(n.x)+groundL(d,W.x,2.)*(.30+.35*max(n.y,0.))+vec3(.10,.07,.075)*(.55+.45*n.y);
 vec3 h=hash33(ivec3(Q.xyz*999.));vec3 pc=h.x<.30?vec3(.80,.40,.02):h.x<.44?vec3(.50,.035,.02):h.x<.56?vec3(.03,.13,.26):h.x<.72?vec3(.55,.52,.46):h.x<.86?vec3(.05,.05,.06):vec3(.22,.11,.05);
 if(m==0){float w=fb(L.xz*.21+Q.xy*9.)*.6+fb(L.zy*.33+Q.xy*5.)*.4;pc*=.45+.95*w;pc=mix(pc,vec3(.20,.075,.028),smoothstep(.56,.70,w+(.5-L.y)*.12)*.8);if(n.y>.5&&abs(L.z)>1.1)pc*=.9;if(abs(L.z)<.02||abs(L.z+.9)<.02)pc*=.2;}
 else if(m==1)pc=vec3(.006,.008,.012);else if(m==4)pc=vec3(.02);
 c=pc*lg*(n.y>.5?3.6:1.8)*1.25;float dn=max(-dot(V,n),0.),F=.045+.955*pow(1.-dn,5.);if(m==1)F=F*.8+.015;vec3 r=reflect(V,n);c+=(hazeC(20.+40.*r.y,d)*.7+mix(wallL(-1.,d-r.z*12.,9.,2.),wallL(1.,d-r.z*12.,9.,2.),step(0.,r.x))*.5)*F;
 
 if(m==2)c=vec3(1,.86,.62)*(Q.z>.6?vec3(.85,1.,1.35):vec3(1))*mix(3.,34.,pow(max(dot(-V,vec3(0,0,-dir)),0.),1.5));if(m==3)c=vec3(1,.045,.015)*(Q.z>.7?17.:8.);if(m==4&&fly>.5)discard;
 if(fly>.5&&n.y<-.5)c+=vec3(.25,.6,1)*2.2*step(.55,abs(L.x));
 o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;
const GNDV=HEAD+`layout(location=0)in vec2 p;uniform mat4 VP;out vec3 W;void main(){W=vec3(p.x*160.,0,p.y>0.?-900.:30.);gl_Position=VP*vec4(W,1);}`;
const GNDF=HEAD+LIB+AIR+LANES+`in vec3 W;out vec4 o;uniform sampler2D MR;uniform vec2 R;
void ringWave(vec2 p,float t,uint s,out vec2 g){vec2 c=floor(p);g=vec2(0);for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 q=c+vec2(x,y);vec3 h=hash32(q,s);float tt=t*1.7+h.z;vec3 k=hash32(q+57.,s+uint(int(floor(tt))));float age=fract(tt);vec2 d=p-q-k.xy*.6+.1;float r=length(d),e=r-age*.6,a=exp(-e*e*260.)*(1.-age)*(1.-age);g+=d/max(r,1e-3)*cos(e*48.)*a;}}
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;float d=-W.z;vec2 q=vec2(W.x,d+S_);float ax=abs(W.x),cz=abs(mod(q.y+50.,100.)-50.);bool cross_=cz<7.;float road=cross_?1.:step(ax,11.);
 float nA=fb(q*.012),nB=fb(q*.09),nC=nz(q*1.3).z,nD=nz(q*.011+.4).x;vec3 bc=mix(vec3(.020,.021,.025),vec3(.046,.046,.052),nB)*(.6+.8*nC);bc*=mix(1.,.6,step(.63,hash32(q/vec2(3.7,5.3),7u).x));bc*=1.-.6*smoothstep(.02,.0,abs(fb(q*.05+.2)-.5));
 float aw=fwidth(W.x)+.02,mark=0.,lat=ax;if(!cross_&&road>.5){mark=smoothstep(.09+aw,.09,abs(lat-.16));float ln=min(abs(lat-3.6),abs(lat-7.1));mark=max(mark,smoothstep(.08+aw,.08,ln)*step(fract(q.y/6.),.5)*step(12.,cz));mark*=step(11.,cz);if(cz>7.8&&cz<11.)mark=step(fract(lat/1.15),.52)*step(lat,10.6);if(abs(cz-12.)<.22&&lat<10.6)mark=1.;}
 vec3 mc=lat<.6&&cz>13.?vec3(.55,.34,.05):vec3(.55);bc=mix(bc,mc,mark*.8*smoothstep(.34,.54,nB+.12*nC));
 if(road<.5){vec2 t=abs(fract(q/1.5)-.5);bc=vec3(.14,.135,.13)*(.55+.4*hash32(q/1.5,5u).x+.4*nB)*(max(t.x,t.y)>.475?.45:1.);if(abs(ax-11.2)<.2)bc=vec3(.26);}
 float pud=smoothstep(.44,.56,nD*.55+nA*.45+.05*exp(-pow((ax-10.2)*.9,2.)));
 // light: baked lamps and signs, then the cars' own lamps
 vec3 l=groundL(d,W.x,0.)+vec3(.055,.04,.045);float sh=1.;vec3 hl=vec3(0);
 for(int k=0;k<6;k++){float dx=W.x-lane[k].x;if(abs(dx)>4.2)continue;float dir=lane[k].z>=0.?1.:-1.,g=mod(d-lane[k].z*T+S_,LL)/SL,i0=floor(g);for(int j=-1;j<=1;j++){float i=mod(i0+float(j),LL/SL);vec4 c=texelFetch(CARS,ivec2(int(i),k),0);if(c.w>lane[k].w)continue;
   float a=(mod(d-(i*SL+c.x*4.4+lane[k].z*T-S_)+LL*.5,LL)-LL*.5)*dir,x=dx-(c.x-.5)*.5;vec2 bx=vec2(abs(x)-.85,abs(a)-2.05);sh*=mix(.22,1.,smoothstep(-.25,.75,max(bx.x,bx.y)));
   float f=a-2.1,w=.55+f*.15;if(f>0.)hl+=vec3(1,.78,.48)*(c.z>.6?vec3(.85,1.,1.3):vec3(1))*exp(-x*x/(w*w))*smoothstep(.1,1.3,f)*exp(-f*f*.045)*17.;float b=-a-2.1;if(b>0.)hl+=vec3(1,.05,.02)*exp(-x*x*.7)*exp(-b*.45)*6.;}}
 l=l*sh+hl;
 vec2 g=vec2(0),g2;if(dist<95.){ringWave(q*1.5,T,11u,g);ringWave(q*2.3+9.,T+.37,12u,g2);g=(g+g2)*smoothstep(95.,55.,dist);}
 vec2 rip=(nz(q*.33+T*.01).xy-.5)*mix(.09,.018,pud)+(nz(q*.05).xy-.5)*.03;float vn=max(-V.y,0.),ro=mix(.75,.10,pud);vec2 sc=gl_FragCoord.xy/R,of=(rip+g*mix(.012,.03,pud))*(40./(dist+20.))*vec2(1,1.8);
 vec3 rs=vec3(0);float ws=0.;for(int i=0;i<5;i++){float a=float(i-2)*.5,w=exp(-a*a*1.4);rs+=textureLod(MR,sc+of+vec2(0,a*ro*.09*60./(dist+20.)),ro*4.).rgb*w;ws+=w;}rs/=ws;
 float F=.03+.97*pow(1.-vn,5.);F=min(1.,F*mix(2.2,3.2,pud)+mix(.10,.26,pud));vec3 c=bc*l*1.7*mix(1.,.55,pud)+min(rs,vec3(5.))*F*mix(.35,1.,sh)*.62+hl*mix(.055,.085,pud);
 o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;
const FSV=HEAD+`layout(location=0)in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,1.,1.);}`;
const SKYF=HEAD+LIB+AIR+`in vec2 v;out vec4 o;uniform vec3 rx,uy,fw;void main(){vec3 d=normalize(fw+rx*v.x+uy*v.y);float h=d.y;vec3 c=hazeC(clamp(eye.y+h*170.,0.,200.),300.)*1.15;vec2 q=d.xz/(max(h,0.)+.25)*.06;c*=.75+.7*fb(q+T*.0006);o=vec4(c,2500.);}`;
// bake: every lamp once on each wall and on the ground
const BAKEV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;uniform int m;uniform float wrap;out vec2 q;out vec3 c;out float e2;
void main(){float e=m==0?A.x+17.:m==1?17.-A.x:A.y;e=max(e,.5);float R=e*4.5+5.;e2=e*e;q=p*R;c=B.rgb*B.w*.34/(e*e+3.);float vv=m==2?A.x/64.+.5:A.y/128.;gl_Position=vec4(((A.z+wrap+q.x)/800.)*2.-1.,(vv+q.y/(m==2?64.:128.))*2.-1.,0,1);}`;
const BAKEF=HEAD+`in vec2 q;in vec3 c;in float e2;out vec4 o;void main(){float r=dot(q,q)/e2;float a=pow(1.+r,-1.5)-.0105;if(a<=0.)discard;o=vec4(c*a,1);}`;
const SMEARF=HEAD+LIB+`in vec2 v;out vec4 o;uniform sampler2D S;uniform vec3 rx,uy,fw,eye,mv;uniform mat4 VP;uniform vec2 R;uniform float amt;
void main(){vec2 u=v*.5+.5;vec4 a=texture(S,u);vec3 r=fw+rx*v.x+uy*v.y;vec3 P=eye+normalize(r)*a.a;vec4 q=VP*vec4(P+mv*amt,1.);vec2 b=q.xy/max(q.w,.5)*.5+.5,dl=b-u;float l=length(dl*R);dl*=min(1.,.085*R.x/max(l,1e-3));
 if(l<.7){o=a;return;}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec3 c=vec3(0);for(int i=0;i<24;i++)c+=min(texture(S,u+dl*((float(i)+.5+j)/24.-.5)).rgb,vec3(9.));o=vec4(c/24.,a.a);}`;
const COPYF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D S;void main(){o=vec4(texture(S,v*.5+.5).rgb,1);}`;
// the ships
const HULLV=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 a;uniform mat4 VP;uniform mat3 M;uniform vec3 pos,OP[3],OC[3];uniform float T,scale;uniform vec4 uB[32],uE[32],uJ[24],uK[24],uA[24];
out vec3 P,N,W,own;out float ao;flat out vec4 vB,vE;flat out int m;
vec3 rot(vec3 v,vec3 k,float g){float c=cos(g),s=sin(g);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void main(){m=int(a.x+.5);int pt=int(a.y+.5);vB=uB[m];vE=uE[m];ao=a.z;P=p;vec3 q=p,k=n;vec4 j=uJ[pt];if(j.w>.5&&j.w<1.5){float g=T*uK[pt].x;q=j.xyz+rot(q-j.xyz,uA[pt].xyz,g);k=rot(k,uA[pt].xyz,g);}
 own=vec3(0);for(int i=0;i<3;i++){vec3 d=OP[i]-q;float e=dot(d,d);own+=OC[i]*(.2+.8*max(dot(k,d)/sqrt(e+1e-4),0.))*(1./(.22+e)+.30/(1.+e*.22));}N=M*k;W=pos+M*q*scale;gl_Position=VP*vec4(W,1);}`;
const HULLF=HEAD+LIB+AIR+`in vec3 P,N,W,own;in float ao;flat in vec4 vB,vE;flat in int m;out vec4 o;uniform mat3 M;uniform vec3 LP[6],LC[6],LS[6],key;uniform float glass,hit,seed,hero;uniform sampler2D BL;uniform vec2 R;uniform mat4 SVP;uniform highp sampler2DShadow SH;
float shade(vec3 n){vec4 q=SVP*vec4(W+n*.07,1.);float s=0.;for(int i=0;i<5;i++){float a=float(i)*2.4;vec2 o=vec2(cos(a),sin(a))*sqrt(float(i))*vec2(.00045,.00135);s+=texture(SH,vec3(q.xy+o,q.z-.0015));}return s*.2;}
float h31(vec3 p){return hash33(ivec3(floor(p))).x;}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1)),f.x),f.y),f.z);}
float fb3(vec3 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
// what a ray from the hull sees: the two walls with their light and windows, the street, the haze
vec3 env(vec3 r,float ro){float lod=ro*6.;float tx=r.x<0.?(-WW-W.x)/min(r.x,-1e-3):(WW-W.x)/max(r.x,1e-3),ty=r.y<0.?-W.y/min(r.y,-1e-3):1e5;float t=min(tx,ty);vec3 H=W+r*min(t,220.);float d=-H.z,f=1.-exp(-min(t,900.)*.006);vec3 c;
 if(t>220.||(t==tx&&H.y>120.))c=hazeC(clamp(H.y,0.,160.),d);
 else if(t==ty){c=groundL(d,H.x,lod)*.10+vec3(.05,.035,.035);float z=abs(fract((d+S_)/SLN)-.5);c+=vec3(1,.8,.55)*1.6*exp(-ro*6.)*step(abs(H.x),10.6)*smoothstep(.12,.05,z)*step(.5,hash32(vec2(H.x*.28,(d+S_)/SLN),3u).x);}
 else{c=wallL(r.x,d,H.y,lod+.5)*mix(.62,.40,ro)+amb(H.y)*.16;if(ro<.4){vec2 g=vec2(d+S_,H.y)/vec2(3.,3.5);vec3 h=hash32(g,31u);c+=step(h.x,.34)*step(abs(fract(g.x)-.5),.32)*step(abs(fract(g.y)-.5),.3)*mix(vec3(1,.62,.32),vec3(.75,.92,1),step(.65,h.y))*1.1*(1.-ro*2.5);}}
 return mix(c,hazeC(clamp(H.y,0.,160.),d),f);}
vec3 bmp(vec3 N,vec3 X,float h){vec3 sx=dFdx(X),sy=dFdy(X),r1=cross(sy,N),r2=cross(N,sx);float d=dot(sx,r1);return normalize(abs(d)*N-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}
void main(){vec3 n=normalize(N),V=normalize(W-eye);if(!gl_FrontFacing)n=-n;float fw=length(fwidth(P)),near=1.-smoothstep(.02,.09,fw),fn=1.-smoothstep(.006,.020,fw);
 if(glass>.5){float nv=max(-dot(n,V),0.),F=.05+.95*pow(1.-nv,4.);if(m==17){float s=.5+.5*sin(P.x*3.+T*9.);vec3 k=hazeC(40.,20.)*2.+LC[0]*.0001;o=vec4(k*(.10+.10*s),.10+.08*s);return;}vec3 bd=(vec3(vn(P*34.),vn(P*34.+9.),vn(P*34.+19.))-.5)*.22*step(.55,vn(P*30.))*fn;vec3 r=reflect(V,normalize(n+bd));vec3 c=env(r,.03)*(F*2.+.10);for(int i=0;i<6;i++){vec3 l=LP[i]-W;float e=dot(l,l);l/=sqrt(e);c+=LC[i]/(e+10.)*pow(max(dot(r,l),0.),60.)*.5*F;}o=vec4(c+vE.rgb*.2,.22+.6*F);return;}
 vec3 B=vB.rgb,E=vE.rgb;float me=vB.a,panel=min(vE.a,1.),ro=.42,co=1.,cr=.06;if(m==11||m==4)co=.4;if(m==11)ro=.8;bool lit=E.r+E.g+E.b>.05;if(m==20||m==18){E*=.22*smoothstep(.45,.75,vn(P*3.));B=vec3(.012,.016,.02);cr=.02;co=2.2;ro=.1;panel=0.;}
 vec3 gn=abs(normalize(cross(dFdx(P),dFdy(P))));vec2 u=gn.y>gn.x&&gn.y>gn.z?P.xz:gn.z>gn.x?P.xy:P.zy;float hgt=0.,seam=0.,edg=9.;
 if(panel>0.){vec2 sz=vec2(1.5,.74);float row=floor(u.y/sz.y+.37);u.x+=.41*hash33(ivec3(int(row),3,1)).x;vec2 g=vec2(u.x/sz.x,u.y/sz.y+.37),id=floor(g),f=fract(g);float h=hash33(ivec3(id,int(seed*9.)+7)).x;B*=mix(1.,.55+.75*h,panel);if(h>.88)B=mix(B,vec3(.20,.17,.145),.75*panel);vec2 e=min(f,1.-f)*sz;edg=min(e.x,e.y);
  seam=smoothstep(.008+fw*.55,.002,edg)*.8*(1.-smoothstep(.03,.14,fw));hgt-=.014*fn*smoothstep(.02,.004,edg);vec2 bt=(fract(vec2(u.x,u.x)/.31)-.5)*.31;bt.y=e.y-.06;hgt+=fn*.005*smoothstep(.02,.012,length(bt));}
 if(!lit&&(panel>0.||m==3||m==4)){vec3 sp=P+seed*3.7;float big=fb3(sp*.75),mid=fb3(sp*vec3(2.2,4.,4.)+3.1),fine=vn(sp*30.),drip=fb3(vec3(sp.x*.8,sp.yz*6.));
  float r=.33+(big-.5)*1.7+(mid-.5)*.95+(drip-.5)*.16+(fine-.5)*.14-.5+.28*(1.-ao);float rust=smoothstep(.12,.30,r),prim=smoothstep(.02,.16,r)*.45,st=smoothstep(-.24,.08,r);
  vec3 rc=mix(vec3(.060,.022,.010),vec3(.42,.145,.036),clamp(mid*1.6-.3+(fine-.5)*.5,0.,1.));B=B*(.70+.5*big);B=mix(B,B*vec3(.60,.46,.36),st*.6);B=mix(B,vec3(.135,.115,.11),prim*(1.-rust)*panel);B=mix(B,rc,rust*(m==3||m==4?.5:.92));
  me*=1.-max(rust*.95,prim*.6);ro=mix(mix(ro,.62,st),.88,rust);co=mix(co,.45,rust);cr=mix(cr+.05*st,.24,rust);hgt-=fn*(prim*.006+rust*.004*fine);
  float chip=panel*smoothstep(.06,.0,edg)*smoothstep(.56,.66,fb3(sp*vec3(3.,7.,7.)+40.));B=mix(B,vec3(.44,.42,.42),chip*.5*(1.-rust));float gr=smoothstep(.45,.75,fb3(sp*vec3(.9,3.,2.)+9.));B*=1.-.6*gr*(.5+.5*smoothstep(.3,-.6,P.y));B*=mix(1.,.30,smoothstep(-1.8,-3.9,P.x)*(.4+.6*mid));}
 {float kv=length(fwidth(N));cr=max(cr,min(kv*.45,.25));ro=max(ro,min(kv*.7,.8));}B*=1.-.9*seam;co*=1.-.8*seam;n=bmp(n,W,hgt);vec3 nc=n;float bead=0.;
 if(co>.3&&(!lit||m==20)){vec3 sl=vec3(0);for(int k=0;k<2;k++){float s=k==0?9.:17.;vec3 q=P*s+float(k)*5.,i=floor(q),f=fract(q)-.5;vec3 h=hash33(ivec3(i));float r=.14+.22*h.y;vec3 dv=f-(h.yxz-.5)*.4;float d=length(dv);if(h.x<.16&&d<r){float w=smoothstep(r,r*.7,d)*fn;sl+=dv/r*w;bead=max(bead,w);}}
  float run=smoothstep(.62,.85,vn(vec3(P.x*.8+T*1.6,P.yz*5.)))*.7;nc=normalize(bmp(n,W,run*.003*fn)+M*sl*.7+(vec3(vn(P*1.7),vn(P*1.7+7.),vn(P*1.7+13.))-.5)*.05);cr=mix(cr,.03,max(bead,run*.25));}
 float nv=max(-dot(n,V),0.),aa=ao*ao*.7+ao*.3,rim=smoothstep(.02,.26,-dot(normalize(N),V));vec3 r=reflect(V,n),rc=reflect(V,nc);float F=.045+.955*pow(1.-max(-dot(nc,V),.14),5.);F*=rim;
 // soft light: both walls, street, sky; then the boards beside the ship as lamps with a size
 vec3 D=wallL(-1.,-W.z+6.,W.y,4.5)*max(-n.x*.8+.2,0.)*.17+wallL(1.,-W.z+6.,W.y,4.5)*max(n.x*.8+.2,0.)*.17+vec3(.16,.11,.085)*max(-n.y*.6+.4,0.)*.75+vec3(.055,.06,.11)*max(n.y*.6+.4,0.);float shd=shade(normalize(N));D+=key*shd*pow(max(dot(n,normalize(vec3(-.35,.8,.5))),0.),1.2);
 vec3 sp=vec3(0),ct=vec3(0),ed=vec3(0);for(int i=0;i<6;i++){vec3 l=LP[i]-W;float d2=dot(l,l);vec3 q=l/sqrt(d2);vec3 C=LC[i]/(d2+10.)*mix(.16,1.,shd);D+=C*max(dot(n,q)*.92+.08,0.);
  vec3 l2=l+clamp(dot(r,l)*r-l,-LS[i],LS[i]);sp+=C*pow(max(dot(r,normalize(l2)),0.),mix(60.,5.,ro))*mix(1.5,.35,ro);l2=l+clamp(dot(rc,l)*rc-l,-LS[i],LS[i]);ct+=C*pow(max(dot(rc,normalize(l2)),0.),mix(150.,26.,cr*4.))*22.;ct+=C*pow(max(dot(rc,normalize(l2)),0.),9.)*1.6;ed+=C*max(dot(n,q)+.25,0.);}
 B*=mix(1.,.62,co);vec3 s0=mix(vec3(.06),B*1.6,me);vec3 c=B*(1.-me*.55)*D*aa*1.5+(env(r,ro)*1.5+sp)*s0*aa;c+=min(env(rc,cr)*3.4+ct,vec3(14.))*F*co*mix(.35,1.,ao);c+=ed*pow(1.-nv,2.6)*rim*aa*.55*co;c+=B*own*mix(aa,1.,.35)*.9+own*(F*2.2+.030)*co;
 c+=hazeC(30.,60.)*pow(1.-nv,3.)*1.2*aa*rim;
 if(m==22)E=vec3(2.6,1.0,.25)*(.5+.6*vn(vec3(atan(P.y,P.z)*7.,P.x*3.,T*9.)))*hero+vec3(1.6,.5,.2);else if(m==8||m==13)E*=2.6*(.25+.75*smoothstep(-.2,.4,sin((T*1.1+seed+(m==13?.5:0.))*6.283)));else if(m==20||(m==5&&fw<0.)){}else if(lit)E*=(m==5||m==6)?.34:(.5+.5*nv)*.8;
 c=mix(min(c,vec3(2.6)),hazeC(W.y,18.),.09);c+=E+hit*(vec3(1.,.8,.55)*.5+B*2.);o=vec4(min(c,vec3(30)),1);}`;
// everything that glows or flies as a line: flames, halos, shots, sparks. a, b in the world
const GLOWV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec4 C;uniform mat4 VP;uniform vec2 R;out vec2 q;flat out vec3 c;flat out float L,ty,sd;
void main(){vec4 a=VP*vec4(A.xyz,1),b=VP*vec4(B.xyz,1);if(a.w<.3||b.w<.3){gl_Position=vec4(2,2,2,1);return;}vec2 as=vec2(R.x/R.y,1.),s0=a.xy/a.w*as,s1=b.xy/b.w*as,d=s1-s0;float l=length(d);d=l>1e-4?d/l:vec2(1,0);float w0=A.w*VPs/a.w,w1=A.w*VPs/b.w;if(C.w>2.5){w0=max(w0,1.1/R.y);w1=max(w1,1.1/R.y);}
 float x=p.x,w=mix(w0,w1,x);vec2 s=mix(s0-d*w0,s1+d*w1,x)+vec2(-d.y,d.x)*p.y*w;L=l/max(mix(w0,w1,.5),1e-5);q=vec2(mix(-1.,L+1.,x),p.y);float ww=mix(a.w,b.w,x);vec4 z=mix(a,b,x);gl_Position=vec4(s/as*ww,z.z-.02*ww,ww);c=C.rgb;ty=C.w;sd=B.w;}`.replace('uniform vec2 R;','uniform vec2 R;uniform float VPs;');
const GLOWF=HEAD+LIB+`in vec2 q;flat in vec3 c;flat in float L,ty,sd;out vec4 o;uniform float T;uniform sampler2D NZ;
void main(){float d=length(vec2(q.x-clamp(q.x,0.,L),q.y)),s=clamp(q.x/max(L,.001),0.,1.);vec3 e;
 if(ty<.5){float g=max(1.-d,0.);e=c*(g*g*g+.8*pow(g,14.));}
 else if(ty<1.5){float n=texture(NZ,vec2(s*.28-T*3.1+sd,q.y*.10+sd)).y,w=mix(.95,.42,s)*(.55+.9*n),y=abs(q.y)/w,b=smoothstep(1.,.0,y)*smoothstep(1.,.25,s+.35*(n-.5))*smoothstep(-1.,.2,q.x);e=c*b*b*(.7+1.9*n)*(1.-.55*s)+vec3(1.,.85,.75)*pow(b,5.)*3.*smoothstep(.5,.0,s);}
 else if(ty<2.5){float y=abs(q.y);e=c*smoothstep(1.,.0,y)*smoothstep(1.,.1,d)*1.2+vec3(1.)*smoothstep(.42,.12,y)*smoothstep(.0,.35,s)*2.4;}
 else{float y=abs(q.y)/(.6+.4*s);e=c*smoothstep(1.,.0,y)*s*s*2.2+vec3(1.6,1.4,1.)*c.r*.14*smoothstep(.45,.0,y)*s*s*s;}
 o=vec4(e,1);}`;
const SHF=HEAD+`out vec4 o;void main(){o=vec4(0);}`;
const RAINV=HEAD+LIB+`layout(location=0)in vec2 p;uniform mat4 VP;uniform vec3 eye,fw,wind;uniform float T,S_,shut,port;uniform vec2 R;uniform sampler2D BL;out vec3 c;out vec2 q;
void main(){vec3 h=hash33(ivec3(gl_InstanceID,5,9)),k=hash33(ivec3(gl_InstanceID,8,2)),bx=vec3(34,24,34);vec3 mv=wind*(.85+.3*k.x),ct=eye+fw*10.;vec3 w0=mv*T+vec3(0,0,S_);vec3 x=(fract(h+(w0-ct)/bx)-.5)*bx+ct;vec3 rel=mv+vec3(0,0,36);
 vec4 a=VP*vec4(x-rel*shut*.5,1),b=VP*vec4(x+rel*shut*.5,1);if(a.w<.6||b.w<.6){gl_Position=vec4(2,2,2,1);return;}vec2 as=vec2(R.x/R.y,1),s0=a.xy/a.w*as,s1=b.xy/b.w*as,d=s1-s0;float l=length(d);d/=max(l,1e-5);float wq=1.25*(.6+.9*k.y)*R.y*.0044/a.w+.3,w=clamp(wq,1.7,4.)/R.y;
 vec2 s=mix(s0,s1,p.x)+vec2(-d.y,d.x)*p.y*w;gl_Position=vec4(s/as,-.99,1);vec3 e=textureLod(BL,clamp((s0+s1)/as*.25+.5,0.,1.),0.).rgb;float px=l*R.y*.5;c=l*R.y>1100.?vec3(0):(e*1.0+vec3(.020,.024,.032))*(3.4/(3.+sqrt(px)))*2.1*min(1.,wq/1.7)*clamp((a.w-.6)*.6,0.,1.);q=p;}`;
const RAINF=HEAD+`in vec3 c;in vec2 q;out vec4 o;void main(){o=vec4(c*(1.-q.y*q.y)*(.35+2.6*q.x*(1.-q.x)),1);}`;
const FINF=HEAD+LIB+`in vec2 v;out vec4 o;uniform sampler2D S,BL;uniform vec2 R;uniform float T,expo;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 u=v*.5+.5;float r2=v.x*v.x*.25+v.y*v.y*.15;vec2 ca=v*r2*.0042;vec3 c=vec3(texture(S,u+ca).r,texture(S,u).g,texture(S,u-ca).b);c=c*.9+texture(BL,u).rgb*.125;c*=expo*(1.-1.05*r2*(.55+r2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(.9,1.,1.13),.55*exp(-l*5.));c=max(mix(vec3(l),c,1.18)-.010,0.);
 c=aces(c);l=dot(c,vec3(.3,.6,.1));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));vec3 g=hash33(ivec3(gl_FragCoord.xy,int(T*24.)));c+=(g.x+g.y-1.)*(.013+.012*(1.-l));o=vec4(c,1);}`;
const api={BOXV,BOXF,CARV,CARF,GNDV,GNDF,FSV,SKYF,BAKEV,BAKEF,SMEARF,COPYF,HULLV,HULLF:HULLF.replace(/SLN/g,'10.'),GLOWV,GLOWF,SHF,RAINV,RAINF,FINF};
if(typeof module!=='undefined')module.exports=api;else window.STILLGLSL=api;})();

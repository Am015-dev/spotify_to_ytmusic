/* Clockwork Cadets by night: the shaders. Rooms behind windows, worn paint, rings of rain and the film curve after cab-9-chase (MIT, 2026 Ez Jones, .claude/skills/film-look/code/LICENSE-cab-9-chase), rewritten. window.CCN */
window.CCN = { NL: 17 };
(function (N) { 'use strict';
  N.vert = `precision highp float;precision highp int;
in vec3 position,normal,color;in vec4 mat;in vec2 uv;in float bone;
#ifdef INST
in mat4 instanceMatrix;in float hot;out float vH;
#endif
#ifdef BONES
uniform mat4 uB[7];
#endif
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform mat4 uSM;uniform float uShadowPass;
out vec3 vP,vN,vO,vC;out vec4 vM;out vec2 vU;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vO=position;
#ifdef BONES
mat4 b=uB[int(bone+.5)];p=b*p;n=mat3(b)*n;
#endif
#ifdef INST
vH=hot;vO+=instanceMatrix[3].xyz*3.7;p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;vP=p.xyz;vN=normalize(mat3(modelMatrix)*n);vC=color;vM=mat;vU=uv;gl_Position=uShadowPass>.5?uSM*p:projectionMatrix*viewMatrix*p;}`;

  var common = `precision highp float;precision highp int;precision highp sampler2DShadow;
#define NL ${N.NL}
uniform vec3 uCam,uTint;uniform float uT,uMir,uShadowPass,uQ,uStep;uniform vec4 uL[NL*3];uniform sampler2D uNoise,uIcons;uniform sampler2DShadow uShadow;uniform mat4 uSM;uniform vec3 uKeyD,uKeyC;uniform vec2 uRes;
in vec3 vP,vN,vO,vC;in vec4 vM;in vec2 vU;layout(location=0) out vec4 o;
uniform float uMe;
#ifdef INST
in float vH;
#endif
#define ON(n) (uStep>n-.5)   /* the twelve passes, ?step=N */
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 h23(vec2 p){float n=h21(p);return vec3(n,fract(n*57.31+p.x*.37),fract(n*113.7+p.y*.71));}
float shadow(vec3 P,vec3 N){if(!ON(6.))return 1.;vec4 s=uSM*vec4(P+N*.045+uKeyD*.03,1.);vec3 q=s.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;float a=0.;vec2 e=vec2(2.4)/vec2(textureSize(uShadow,0));for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)a+=texture(uShadow,vec3(q.xy+vec2(x,y)*e,q.z-.0012));return a/9.;}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d);}
struct S{vec3 N,Nc,base,emit;float rough,metal,coat,cr,ao;};
vec3 env(vec3 r,float ro){float up=r.y*.5+.5;vec3 c=mix(vec3(.020,.018,.022),vec3(.10,.135,.21),smoothstep(.35,1.,up));   /* clouds lit by the town, houses round the yard with lamps in some windows */
  float el=r.y,az=atan(r.x,r.z)*3.2;vec4 n=textureLod(uNoise,vec2(az*.07,.31),ro*7.);float band=smoothstep(.02,.16,el)*smoothstep(.85,.4,el);float w=smoothstep(.5-.3*ro,.62+.35*ro,n.g)*mix(smoothstep(.25,.5,abs(fract(az*1.6)-.5))*smoothstep(.2,.5,abs(fract(el*5.)-.5)),.35,smoothstep(.05,.4,ro));return c+band*w*vec3(1.,.6,.28)*.85;}
vec3 light(S s,vec3 P,vec3 V){
  if(!ON(3.))s.N=s.Nc=normalize(vN);if(!ON(4.)){s.rough=.6;s.metal=0.;s.coat=0.;}if(!ON(5.))s.ao=1.;if(!ON(1.))return s.base*(1.5+.5*s.N.y+.35*max(0.,dot(s.N,uKeyD)))+min(s.emit,vec3(1.));
  vec3 F0=mix(vec3(.04),s.base,s.metal),df=s.base*(1.-s.metal),c=vec3(0);float nv=max(dot(s.N,V),.08),cv=max(dot(s.Nc,V),.08),a0=max(s.rough*s.rough,.003),c0=max(s.cr*s.cr,.0015);float fc=.04+.96*pow(1.-cv,5.);
  for(int i=0;i<NL;i++){vec4 A=uL[i*3],B=uL[i*3+1],D=uL[i*3+2];if(B.x+B.y+B.z<=0.)continue;vec3 L=A.xyz-P;float d2=dot(L,L),d=sqrt(d2);L/=d;float at=1./(d2+B.w*B.w);
    if(A.w>1.5){
#ifdef GROUND
    at*=.30;
#endif
    float k=dot(-L,D.xyz);at*=smoothstep(D.w,mix(D.w,1.,.45),k);}else if(A.w>.5)at*=max(0.,dot(-L,D.xyz)*.7+.3);
    if(at<.0004)continue;float w=.18*(1.-s.metal),nl=max(0.,(dot(s.N,L)+w)/(1.+w)),cl=max(0.,dot(s.Nc,L));vec3 H=normalize(L+V);float wd=clamp(B.w/(d*2.2),0.,.6),a=min(1.,a0+wd*.5),ca=min(1.,c0+wd*.35);
    vec3 sp=F0*ggx(max(dot(s.N,H),0.),a)*(a0/a)*(a0/a)*.25/max(nv*.6+.4,.1)*nl;float cs=s.coat*fc*ggx(max(dot(s.Nc,H),0.),ca)*(c0/ca)*(c0/ca)*.3*cl/cv*3.;if(A.w>1.5){sp*=.12;cs*=.06;}
#ifdef GROUND
    if(ON(8.))cs*=.22;   /* the mirror shows the lamp itself */
#endif
    c+=B.xyz*at*(df*.32*nl*s.ao+min(sp,vec3(14.))+min(cs,16.));}
  float nl=max(0.,dot(s.N,uKeyD));if(nl>0.||s.coat>0.){float sh=shadow(P,s.N);vec3 H=normalize(uKeyD+V);
#ifdef GROUND
  float kc=.35;
#else
  float kc=1.;
#endif
  c+=uKeyC*sh*(df*.32*nl+F0*min(ggx(max(dot(s.N,H),0.),max(a0,.02)),40.)*.25*nl+kc*s.coat*fc*min(ggx(max(dot(s.Nc,H),0.),max(c0,.03)),7.)*.3*max(0.,dot(s.Nc,uKeyD)));}
  c+=df*s.ao*mix(vec3(.062,.047,.042),vec3(.085,.11,.17),s.N.y*.5+.5)*1.05;vec3 r=reflect(-V,s.N);c+=env(r,s.rough)*F0*s.ao*1.6*(.6+2.2*s.metal);
#ifndef GROUND
  c+=env(reflect(-V,s.Nc),s.cr)*fc*s.coat*s.ao*2.2;
#endif
  return c+s.emit;}
vec3 air(vec3 c,vec3 P){if(!ON(11.))return c;vec3 D=P-uCam;float T=length(D);D/=T;vec3 g=vec3(0);   /* damp air: what every lamp puts into it between eye and thing */
  for(int i=0;i<NL;i++){vec4 A=uL[i*3];if(A.w>1.5||uL[i*3+2].w<=0.)continue;vec3 q=A.xyz-uCam;float b=dot(q,D),h=sqrt(max(dot(q,q)-b*b,.14));g+=uL[i*3+1].xyz*(atan((T-b)/h)+atan(b/h))/h*uL[i*3+2].w;}
  float f=1.-exp(-max(0.,T-uCam.y*1.42)*.075*exp(-max(P.y,0.)*.12));return mix(c,vec3(.050,.066,.110)+g*.0014,f)+g*.0009;}
void done(vec3 c){if(!ON(12.))c=min(c,vec3(1.));if(uMir<.5)c=air(c,vP);o=vec4(min(c,vec3(40.)),1.);}
vec2 flatp(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
void drops(inout S s,vec3 p,float k){vec2 q=flatp(p,vN)*26.;vec3 h=h23(floor(q));vec2 d=fract(q)-.5-(h.xy-.5)*.4;if(h.z<.5&&length(d)<.34)s.Nc=normalize(s.Nc+vec3(d.x,length(d)-.2,d.y)*1.5*k);}
void worn(inout S s,vec3 p,vec3 paint,float metal,float rough,float amount){   /* layers of dirt: paint, brown stain, bare iron at the edges, rust, drips */
  if(!ON(2.)){s.base=paint;s.metal=metal;s.rough=rough;s.coat=1.;s.cr=.1;return;}
  vec2 q=flatp(p,vN);vec4 A=texture(uNoise,q*.31+.13),B=texture(uNoise,q*1.07+.37);float dr=texture(uNoise,vec2((p.x+p.z)*1.1,p.y*.11)).a,fine=texture(uNoise,q*4.3).b,low=smoothstep(.8,0.,vP.y);
  float r=amount+.13*low+(A.r-.5)*1.15+(B.g-.5)*.85+(dr-.5)*.55+(fine-.5)*.16-.42;float rust=smoothstep(.06,.13,r),bare=smoothstep(-.02,.03,r)*(1.-rust),stain=smoothstep(-.38,.02,r);
  vec3 rc=mix(vec3(.05,.018,.008),vec3(.34,.115,.03),clamp(B.r*1.5-.25+(fine-.5)*.6,0.,1.));
  if(metal>.5){vec3 t=mix(paint,paint*vec3(.30,.27,.20),stain*.85);t=mix(t,vec3(.055,.075,.05),smoothstep(.02,.2,r)*.75);s.base=t*(.75+.5*A.g);s.metal=mix(1.,.45,smoothstep(.02,.2,r));s.rough=clamp(rough+stain*.22+(fine-.5)*.22,.1,1.);s.coat=.8;s.cr=.12+.2*stain;}
  else{vec3 c=paint*(.8+.45*A.r);c=mix(c,c*vec3(.5,.4,.34),stain*.6);c=mix(c,vec3(.36,.35,.34),bare);s.base=mix(c,rc,rust);s.metal=bare*.9;s.rough=mix(mix(rough,.55,stain),.85,rust);s.coat=mix(1.,.3,rust);s.cr=mix(.09,.3,max(rust,stain*.6));}
  s.N=normalize(s.N+(vec3(B.b,fine,A.b)-.5)*(.05+.5*rust+.12*stain));s.Nc=normalize(mix(s.Nc,s.N,.55*rust+.12));}
`;
  N.fig = common + `
void main(){if(uShadowPass>.5){o=vec4(1);return;}if(uMir>.5&&vP.y<.02)discard;vec3 V=normalize(uCam-vP);
  float hot=1.;
#ifdef INST
  hot=mix(.16,1.5,vH);
#endif
  if(vM.x>3.5){done(hot*vC*vM.y*(.3+.7*pow(max(0.,dot(normalize(vN),V)),1.6)));return;}
  S s;s.N=s.Nc=normalize(vN);s.emit=vec3(0);s.ao=.5+.5*smoothstep(0.,.55,vP.y);worn(s,vO,vC,vM.z,vM.y,vM.w);if(uQ>1.5)drops(s,vO,.55);
#ifdef BONES
  s.base*=mix(vM.z>.5?.62:1.,1.12,uMe);   /* one star: the partners stay darker */
  if(vM.z<.5&&ON(2.)&&length(vO.xz)>.17&&vO.y<1.22&&vO.y>.42){float a=atan(vO.x,vO.z)*.9549+.5,y=vO.y*2.6+.24,ex=abs(fract(a)-.5),ey=abs(fract(y)-.5);float R=max(length(vO.xz),.12);float sx=(.5-ex)*R*1.047,sy=(.5-ey)*.3846,sm=min(sx,sy);   /* sheets of tin: a dark joint, a worn bright lip beside it, a row of rivets */
    float j=smoothstep(.011,.004,sm),lip=smoothstep(.028,.014,sm)*(1.-j);s.base=mix(s.base,vec3(.012,.010,.012),j*.92);s.base=mix(s.base,vec3(.42,.36,.28),lip*.38);s.metal=max(s.metal,lip*.4);s.coat*=1.-j;
    vec2 rv=vec2((fract(a*3.)-.5)*R*.349,(fract(y)-.5)*.3846);rv.y=abs(rv.y)-.142;float r=length(rv);if(r<.017&&uQ>1.5){s.base=mix(vec3(.55,.36,.14),vec3(.05),smoothstep(.011,.017,r));s.metal=.9;s.rough=.35;s.N=normalize(s.N+vec3(rv.x,rv.y,rv.x)*24.);}}
float rim=pow(1.-max(dot(normalize(vN),V),0.),2.6);if(ON(10.)){s.emit+=uTint*pow(rim,1.4)*mix(.16,.40,uMe);float ed=pow(1.-max(dot(normalize(vN),V),0.),1.7)*smoothstep(-.05,.55,dot(normalize(vN),normalize(uKeyD*vec3(1.,.35,1.))));s.emit+=vec3(.55,.78,1.25)*ed*mix(.65,1.7,uMe)*step(.42,vP.y);}   /* own colour at the edge, whatever lamp is near */
#endif
#ifdef INST
if(ON(10.))s.emit+=vec3(.55,.68,.9)*pow(1.-max(dot(normalize(vN),V),0.),3.)*mix(.22,.5,vH)*step(vM.x,.5);
#endif
done(light(s,vP,V));}`;

  N.set = common + `
vec3 room(vec2 cell,vec2 f,vec3 d,float lit){vec3 h=h23(cell+3.1);float on=step(h.x,lit);vec3 warm=mix(vec3(1,.5,.18),vec3(1,.72,.4),h.y),col=mix(warm,vec3(.6,.82,1),step(.86,h.z));float pw=on*mix(.7,2.3,h.z*h.z)+.012;d.z=max(d.z,1e-3);
  float tx=(d.x>0.?1.-f.x:f.x)/max(abs(d.x),1e-4),ty=(d.y>0.?1.-f.y:f.y)/max(abs(d.y),1e-4),tz=1.1/d.z,t=min(tx,min(ty,tz));vec3 q=vec3(f,0)+d*t,wall=mix(vec3(.75),h.zxy,.3),c;
  if(t==tz){c=wall*.75;vec2 g=abs(fract(q.xy*vec2(2,1)+h.xy)-.5);if(g.x<.17&&abs(q.y-.55)<.16)c*=mix(vec3(.25),h.yzx,.6);}else if(t==ty)c=d.y>0.?wall*.6+step(abs(q.x-.5),.25)*3.:wall*vec3(.35,.27,.22);else c=wall*.55*(1.-.4*q.z);
  float tf=.4/d.z;vec2 fp=f+d.xy*tf;if(tf<t&&fp.x>0.&&fp.x<1.){if(fp.y<.22+.16*h21(vec2(floor(fp.x*5.),cell.x+cell.y)))c=wall*.1;vec2 pp=vec2(fp.x-.25-.5*h.x,fp.y);if(h.y>.55&&(length((pp-vec2(0,.55))*vec2(1,1.2))<.07||(abs(pp.x)<.11&&pp.y<.48)))c=vec3(.03);}
  float b=fract(h.z*5.);if(b<.35)c=mix(c,vec3(.5)*(.7+.3*sin(f.x*60.)),step(.16+b*.6,abs(f.x-.5))*.95);else if(b>.7&&f.y>1.4-b)c=mix(c,vec3(.45),.5+.4*step(.35,fract(f.y*18.)));return c*col*pw;}
void main(){if(uShadowPass>.5){o=vec4(1);return;}if(uMir>.5&&vP.y<.02)discard;vec3 V=normalize(uCam-vP),N=normalize(vN);float k=vM.x;
  if(k>5.5){vec4 A=texture(uNoise,vO.xz*.5+vO.y),B=texture(uNoise,vO.xz*vec2(7.,1.3));vec3 b=vC*(ON(2.)?(.62+.5*A.r)*(.8+.35*B.g):1.);S s;s.N=s.Nc=N.y<0.?-N:N;s.base=b;s.emit=vec3(0);s.rough=.8;s.metal=0.;s.coat=.5;s.cr=.3;s.ao=1.;   /* cloth of the blinds: the shop light comes through, the folds stay */
    if(ON(7.))s.emit=b*vec3(1.,.55,.24)*(.55+.6*smoothstep(1.2,1.6,vP.y))*(.55+.9*B.g);done(light(s,vP,V));return;}
  if(k>4.5){float m=texture(uIcons,vU).r;vec2 e=abs(vec2(fract(vU.x*4.),vU.y)-.5);float edge=smoothstep(.5,.44,max(e.x,e.y));done((mix(vC*(.20+.34*smoothstep(.62,.1,length(e))),mix(vC,vec3(1.,.93,.78),.42)*3.0,m))*vM.y*mix(.3,1.,edge));return;}
  if(k>3.5){done(vC*vM.y);return;}
  S s;s.N=s.Nc=N;s.emit=vec3(0);s.ao=.55+.45*smoothstep(0.,1.2,vP.y);
  if(k<.5)worn(s,vO,vC,vM.z,vM.y,vM.w);
  else if(k<1.5){   /* brick or plaster, wet streaks, soot */
    vec2 q=flatp(vP,N);vec4 A=texture(uNoise,q*.16),B=texture(uNoise,q*.9);float dr=texture(uNoise,vec2(q.x*.9,q.y*.05)).a;vec3 c=vC;s.rough=.8;if(!ON(2.)){s.base=c;s.metal=0.;s.coat=.5;s.cr=.22;done(light(s,vP,V));return;}
    if(vM.z>.5){vec2 b=q*vec2(3.6,9.);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);vec3 h=h23(floor(b));float j=smoothstep(.0,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(0.,.16,f.y)*smoothstep(1.,.84,f.y);c=mix(vec3(.05,.047,.045),c*(.55+.8*h.x)*mix(vec3(1),vec3(1.1,.85,.75),h.y),j);s.N=normalize(N+vec3((h.x-.5)*.12,(f.y-.5)*.35*(1.-j)+(h.y-.5)*.1,(h.z-.5)*.12));}
    else{float sc=smoothstep(.66,.70,A.r*.45+B.r*.55);c=mix(c*(.7+.5*A.g),vec3(.13,.05,.032)*(.6+.8*B.g),sc);s.N=normalize(N+(B.rgb-.5)*.2);}
    c*=mix(.42,1.,smoothstep(.28,.66,dr))*(.55+.6*A.b);s.base=c;s.metal=0.;s.coat=.55+.6*smoothstep(.5,.3,dr);s.cr=.22;s.Nc=normalize(mix(N,s.N,.7));}
  else if(k<2.5){vec3 T=normalize(cross(vec3(0,1,0),N));vec3 d=vec3(dot(-V,T),-V.y,dot(-V,-N));vec2 c0=floor(vU),f=fract(vU);vec4 A=texture(uNoise,vU*.7);s.emit=room(c0,f,d,vM.y)*vC*vM.z*(.55+.6*A.r);s.base=vec3(.01);s.rough=.1;s.metal=0.;s.coat=1.6;s.cr=.06;s.Nc=normalize(N+(texture(uNoise,vU*.2).rgb-.5)*.06);}
  else{vec2 q=vec2(dot(vP.xz,normalize(vec2(N.z,-N.x)+1e-4)),vP.y)*vec2(3.,6.);q.x+=.5*mod(floor(q.y),2.);vec3 h=h23(floor(q));vec2 f=fract(q);s.base=ON(2.)?vC*(.5+.9*h.x)*smoothstep(0.,.12,f.y):vC;s.N=normalize(N+(h-.5)*.16);s.rough=.6;s.metal=0.;s.coat=1.5;s.cr=.16;s.Nc=s.N;}
  done(light(s,vP,V));}`;

  N.ground = common.replace('#define NL', '#define GROUND\n#define NL') + `
uniform sampler2D uCells,uMirror;uniform vec2 uSize,uRt,uUp;uniform float uMirOn;uniform vec3 uEl[4];uniform float uOn[4];uniform vec4 uBase[4];uniform vec3 uBaseC[4];uniform vec4 uOcc[12];uniform vec4 uBite[10];
void ring(vec2 p,float sd,inout vec2 g){vec2 c=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=c+vec2(x,y);vec3 h=h23(q+sd);float tt=uT*1.6+h.z*9.;vec3 k=h23(q+floor(tt)*1.7+sd);float a=fract(tt);vec2 d=p-q-k.xy;float r=length(d),e=r-a*.8;g+=d/max(r,1e-3)*cos(e*42.)*exp(-e*e*220.)*(1.-a)*(1.-a);}}
/* one stone: distance to its edge, its own number */
float stone(vec2 f,vec2 n,out vec2 id,out vec2 gr){float row=floor(f.y*n.y);float x=f.x*n.x+(mod(row,2.)>.5?.5:0.);id=vec2(floor(x),row);float x0=max(id.x-(mod(row,2.)>.5?.5:0.),0.)/n.x,x1=min((id.x+1.-(mod(row,2.)>.5?.5:0.))/n.x,1.);vec2 a=vec2(f.x-x0,f.y-row/n.y),b=vec2(x1-f.x,(row+1.)/n.y-f.y),m=min(a,b);gr=vec2(a.x<b.x?-1.:1.,a.y<b.y?-1.:1.)*smoothstep(.075,0.,m);return min(m.x,m.y);}
void main(){vec3 V=normalize(uCam-vP);vec2 q=vP.xz;S s;s.emit=vec3(0);s.metal=0.;s.ao=1.;s.N=s.Nc=vec3(0,1,0);
  bool in_=q.x>0.&&q.y>0.&&q.x<uSize.x&&q.y<uSize.y;vec4 C=in_?texelFetch(uCells,ivec2(q),0):vec4(0);float t=floor(C.r*255.+.5);vec2 cell=floor(q),f=fract(q),id,gr;
  vec4 A=texture(uNoise,q*.055),B=texture(uNoise,q*.33),D=texture(uNoise,q*2.1);
  float d;vec3 c;float e;vec2 off=f-.5;vec2 sc=vec2(dot(off,uRt),dot(off,uUp));
  if(t>.5){d=stone(f,vec2(1.,1.),id,gr);id=cell;float w=d;e=0.;gr*=smoothstep(.05,.0,d);
    if(t<1.5||t>7.5){float ch=mod(cell.x+cell.y,2.);c=mix(vec3(.052,.056,.068),vec3(.100,.101,.108),ch);}else c=vec3(.07,.072,.082);
    if(t>1.5&&t<2.5){float ch=mod(cell.x+cell.y,2.);c=mix(vec3(.125,.036,.026),vec3(.135,.118,.095),ch);}}
  else{vec2 g=q*2.1+vec2(0.,0.);g+=(texture(uNoise,q*.02).rg-.5)*.8;d=stone(fract(g*.5),vec2(2.,2.),id,gr)*.6;id+=floor(g*.5)*5.;c=vec3(.034,.037,.048);e=0.;}
  vec3 h=h23(id),c0=c;float top=smoothstep(.004,.030,d);
  if(t>.5){c*=(.80+.36*h.x)*mix(vec3(1),vec3(1.10,.97,.84),h.y)*(.62+.42*B.r+.34*D.r);c=mix(c,vec3(.030,.032,.024),smoothstep(.10,.0,d)*.75*A.b);}   /* one slab a square: grime from the joints, moss */
  else c*=(.6+.75*h.x)*mix(vec3(1),vec3(1.12,.97,.82),h.y)*(.7+.6*D.r);c=mix(vec3(.010,.010,.011),c,top);if(!ON(2.))c=c0*mix(.35,1.,top);
  s.N=normalize(vec3(gr.x*1.2+(h.x-.5)*.16,1.,gr.y*1.2+(h.y-.5)*.16)+(D.rgb-.5)*(t>.5?.46:.30)+(B.rgb-.5)*.42);
  float pud=smoothstep(.46,.56,A.r*.62+B.r*.38+(t<.5?.05:0.)+.07*(1.-smoothstep(0.,.10,d)));float wet=.55+.45*B.g;
  if(e>0.){c=mix(c,vec3(.30,.27,.22)*(.6+.6*D.g),e);s.N=normalize(mix(s.N,vec3(0,1,0),e));}
  s.Nc=normalize(mix(s.N,vec3(0,1,0),mix(t>.5?.74:.54,.965,pud)));float cr=mix(.20+.12*D.b,.035,pud);s.rough=.72;s.coat=2.4;
  if(uQ>.5){vec2 g=vec2(0);ring(q*2.6,1.,g);if(uQ>1.5)ring(q*4.1+7.,5.,g);s.Nc=normalize(s.Nc+vec3(g.x,0.,g.y)*mix(.05,.13,pud));}
  c*=mix(1.,.55,pud);
  if(t>2.5&&t<6.5){int i=int(t-3.+.5);float on=uOn[i];vec2 g=sc/.8;float r=length(sc),in2=smoothstep(.435,.42,r),rim=smoothstep(.485,.47,r)*(1.-in2);float m=texture(uIcons,vec2((float(i)+clamp(g.x+.5,.02,.98))/4.,clamp(g.y+.5,.02,.98))).r*step(max(abs(g.x),abs(g.y)),.5);
    vec2 pr=abs(fract(sc*7.)-.5);float gl=smoothstep(.5,.40,max(pr.x,pr.y));   /* thick glass in an iron ring, lit from below */
    c=mix(c,vec3(.03),in2);c=mix(c,vec3(.10,.065,.03),rim);s.metal=rim*.6;s.rough=mix(s.rough,.7,rim);s.N=normalize(mix(s.N,vec3(0,1,0),max(in2,rim)));s.Nc=normalize(mix(s.Nc,vec3(0,1,0),in2*.8));vec3 k=uEl[i];s.emit+=in2*on*(mix(k*(.09+.17*gl)*(1.15-r),mix(k,vec3(1.,.92,.75),.5)*.55,m));if(on<.5)s.base*=1.;c=mix(c,vec3(.09)*(.4+m),in2*(1.-on));}
  if(t>6.5&&t<7.5){float r=length(off),pl=.75+.25*sin(uT*2.4),rg=smoothstep(.04,.02,abs(r-.40))+smoothstep(.03,.012,abs(r-.27))*.6,cs=step(min(abs(off.x),abs(off.y)),.035)*step(r,.18);c=mix(c,vec3(.12,.13,.13),smoothstep(.47,.45,r));s.emit+=vec3(.35,1.,.86)*(rg+cs)*2.3*pl+vec3(.05,.2,.17)*smoothstep(.47,.1,r)*pl;}
  if(t>7.5&&t<8.5){float r=length(off*vec2(1.,1.08))+(B.r-.5)*.16;float m=smoothstep(.47,.44,r);c=mix(c,vec3(.004),m);cr=mix(cr,.02,m);s.Nc=normalize(mix(s.Nc,vec3((A.g-.5)*.1,1.,(A.b-.5)*.1),m));vec3 ir=.5+.5*cos(6.28*(vec3(0.,.33,.67)+r*2.2));float ed=smoothstep(.30,.40,r)*m;s.emit+=ed*ir*vec3(.10,.06,.13)+vec3(.20,.17,.13)*smoothstep(.030,.0,abs(r-.445));s.rough=mix(s.rough,.2,m);s.coat*=1.-.6*m;}
  if(t>8.5&&t<9.5){float n=texture(uNoise,q*.4+vec2(uT*.012,0)).r*.6+texture(uNoise,q*1.1-vec2(0,uT*.02)).g*.4;s.emit+=mix(vec3(2.6,.55,.06),vec3(.12,.015,.006),smoothstep(.42,.56,n))*1.6;c=vec3(.03);}
  float occ=1.;for(int i=0;i<12;i++){vec4 k=uOcc[i];if(k.w>0.){float r=length(q-k.xy)/k.z;occ*=1.-k.w*exp(-r*r*2.2);}}if(t>2.5&&t<6.5){float r=length(sc);s.coat*=1.-.85*smoothstep(.41,.43,r)*smoothstep(.49,.47,r);}s.emit*=t>2.5&&t<6.5?mix(.22,1.,occ):1.;s.ao=occ*mix(.6,1.,top);if(!ON(5.))occ=1.;
  for(int i=0;i<4;i++){vec4 b=uBase[i];if(b.w<=0.)continue;vec2 r=q-b.xy;float l=length(r);if(l>1.05)continue;vec2 u=vec2(sin(b.z),-cos(b.z));float a=dot(r,u),x=abs(dot(r,vec2(-u.y,u.x)));   /* the ring under a suit; the point shows where it looks */
    float me=step(1.,b.w),rg=max(smoothstep(.028+.02*me,.012+.02*me,abs(l-.43)),0.),ar=step(.47,a)*step(x,(.70-a)*.95);float m=max(rg,ar);c=mix(c,vec3(.03),max(smoothstep(.62,.5,l)*.55,ar*.8));s.emit+=uBaseC[i]*max(rg*b.w,ar*min(b.w*1.4,1.5));}
  for(int i=0;i<10;i++){vec4 k=uBite[i];vec2 g=k.zw-k.xy;float L=length(g);if(L<.1)continue;g/=L;vec2 r=q-k.xy;float a=dot(r,g),x=abs(dot(r,vec2(-g.y,g.x)));float run=fract(a*3.-uT*1.6);float m=step(.16,a)*step(a,.52)*step(x,.085)*(.45+.55*run)+step(.52,a)*step(x,(.80-a)*.85);c=mix(c,vec3(.01),min(m,1.));s.emit+=vec3(3.4,.16,.04)*m*(.7+.3*sin(uT*5.));}   /* a beetle beside its prey: the arrow runs to whom it bites */
  if(ON(6.))s.ao*=mix(.42,1.,shadow(vP,vec3(0,1,0)));s.base=c*.74;s.cr=cr;s.coat*=mix(wet,1.,pud);vec3 col=light(s,vP,V);
  float fr=.045+.955*pow(1.-max(dot(s.Nc,V),0.),5.);vec3 R=vec3(0);
  if(uMirOn>.5){vec2 uv=gl_FragCoord.xy/uRes;uv.x=1.-uv.x;vec2 n=s.Nc.xz;vec2 sl=vec2(-dot(n,uRt),dot(n,uUp))*vec2(.10,.16);float bl=cr*.30;vec2 u=uv+sl;
    R=vec3(0);float ws=0.;for(int i=0;i<8;i++){float t=float(i)/7.,w=1.-.75*t;R+=textureLod(uMirror,u+vec2(0.,t*t*mix(.30,.10,pud)-bl*.5),mix(2.6,1.2,pud)+t*2.2).rgb*w;ws+=w;}R/=ws;}
  else R=env(reflect(-V,s.Nc),cr);
  col+=R*fr*mix(7.5,10.5,pud)*mix(wet,1.,pud)*mix(.35,1.,occ);done(col);}`;

  N.quad = `in vec3 position;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
  N.down = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uCut;void main(){vec3 c=vec3(0);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 a=texture(uA,v+(vec2(x,y)-.5)*uPx*2.).rgb;if(uCut>0.){float l=max(a.r,max(a.g,a.b));a*=max(0.,l-uCut)/max(l,.001);a=min(a,vec3(12.));}c+=a;}o=vec4(c*.25,1.);}`;
  N.up = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec2 uPx;uniform float uK;void main(){vec3 c=texture(uA,v).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i%2==0?-1.:1.);c+=texture(uA,v+d*uPx).rgb*2.+texture(uA,v+vec2(d.x*1.6,0.)*uPx).rgb*.5+texture(uA,v+vec2(0.,d.y*1.6)*uPx).rgb*.5;}o=vec4(c/16.*uK,1.);}`;
  N.finish = `precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA,uBloom,uBlur,uAO;uniform vec2 uRes,uAOs;uniform float uT,uRain,uExp,uStep;uniform sampler2D uD;uniform vec4 uFoc;uniform vec2 uZ;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 u=v-.5,ca=u*dot(u,u)*.006;vec3 c=vec3(texture(uA,v+ca).r,texture(uA,v).g,texture(uA,v-ca).b);
  if(uFoc.w>0.&&uStep>10.5){float z=uZ.y/(texture(uD,v).r*2.-1.+uZ.x),k=max(smoothstep(uFoc.y,uFoc.y+uFoc.z,z),smoothstep(uFoc.x,uFoc.x-uFoc.z*.6,z));if(k>.02){vec3 s=c;float n=1.,g=h21(v*uRes)*6.28;for(int i=0;i<14;i++){float t=sqrt((float(i)+.5)/14.),w=g+float(i)*2.4;vec2 d=vec2(cos(w),sin(w))*t*k*uFoc.w;d.x*=uRes.y/uRes.x;vec3 q=min(texture(uA,v+d).rgb,vec3(6.));s+=q;n+=1.;}c=s/n;}}
  c+=texture(uBloom,v).rgb*(uStep>11.5?.36:0.);
  if(uAOs.x>0.){float a=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++)a+=texture(uAO,v+(vec2(x,y)*2.-1.)*uAOs).r;a*=.25;c*=mix(a,1.,smoothstep(.5,1.8,max(c.r,max(c.g,c.b))));}
  if(uStep<.5){c=clamp(c,0.,1.);o=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);return;}
  if(uRain>0.){vec3 bg=texture(uBlur,v).rgb;float a=0.;vec2 p=vec2(u.x*uRes.x/uRes.y,u.y);for(int i=0;i<3;i++){float k=float(i),z=9.+k*8.;vec2 q=vec2(p.x+p.y*(.10+.02*k),p.y)*vec2(z*3.4,z*.42);float cx=floor(q.x);q.y+=uT*(3.4-.5*k)*(.8+.4*h21(vec2(cx,k)))+h21(vec2(cx,k+9.))*17.;vec2 id=vec2(cx,floor(q.y)),f=fract(q);float h=h21(id+k*31.);if(h>.72)a+=smoothstep(.16,.0,abs(f.x-.5))*smoothstep(0.,.75,f.y)*smoothstep(1.,.9,f.y)*(.9-.22*k)*fract(h*7.3);}
    c+=(bg*2.6+vec3(.05,.06,.08))*a*uRain;}
  float r2=u.x*u.x*.8+u.y*u.y*.7;c*=uExp*(1.-2.3*r2*(.45+r2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(.9,1.,1.13),.5*exp(-l*5.));c=aces(max(mix(vec3(l),c,1.1),0.));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));o=vec4(c+(h21(v*uRes+fract(uT)*61.)-.5)*(.016+.018*max(0.,1.-l)),1.);}`;

  /* dark corners: how much of the near half sphere is full. Small radius, half size, only from the depth picture */
  N.ao = `precision highp float;precision highp int;in vec2 v;out vec4 o;uniform sampler2D uA;uniform vec4 uP;uniform vec2 uZ,uPx;vec3 at(vec2 u){float z=-uZ.y/(textureLod(uA,u,0.).r*2.-1.+uZ.x);return vec3(-z*(u*2.-1.+uP.zw)/uP.xy,z);}
void main(){vec2 v=v+uPx*.5;vec3 p=at(v),a=at(v+vec2(uPx.x,0.))-p,b=p-at(v-vec2(uPx.x,0.)),c=at(v+vec2(0.,uPx.y))-p,d=p-at(v-vec2(0.,uPx.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float R=.26,s=0.,g=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))*6.283;vec2 k=R*uP.xy*.5/-p.z;
  for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,w=g+float(i)*2.4;vec3 q=at(v+vec2(cos(w),sin(w))*k*t)-p;float l=dot(q,q);s+=max(0.,dot(q,n)-.02)/(l+.004)*max(0.,1.-l/(R*R))*R;}
  o=vec4(clamp(1.-s*.52,.10,1.));}`;

  /* steam: soft lumps lit by the lamps near by. sparks: straight from the row of a hit, nothing is added up */
  N.steamV = `precision highp float;in vec3 position;in vec4 iP;in vec4 iA;uniform mat4 viewMatrix,projectionMatrix;uniform vec4 uL[${N.NL * 3}];out vec2 v;out vec4 a;out vec3 c;void main(){v=position.xy;a=iA;c=vec3(.05,.06,.085);for(int i=0;i<${N.NL};i++){vec3 d=uL[i*3].xyz-iP.xyz;c+=uL[i*3+1].xyz*.05/(dot(d,d)+.6+uL[i*3+1].w)*(uL[i*3].w>1.5?.0:1.);}vec4 p=viewMatrix*vec4(iP.xyz,1.);p.xy+=position.xy*iP.w;gl_Position=projectionMatrix*p;}`;
  N.steamF = `precision highp float;in vec2 v;in vec4 a;in vec3 c;out vec4 o;uniform sampler2D uNoise;void main(){float w=a.w,r=length(v);if(r>1.)discard;float n=texture(uNoise,v*.16+a.yz).r*.6+texture(uNoise,v*.4+a.zy).g*.4;float k=smoothstep(1.,.15,r)*smoothstep(.3,.68,n)*a.x;if(w>1.5){o=vec4(vec3(.3,.62,1.)*k*5.,0.);return;}if(w>.5){float h=smoothstep(.25,.75,n)*(1.-r*.6);o=vec4(mix(vec3(1.,.16,.02),vec3(1.,.72,.25),h)*k*7.,k*.3);return;}o=vec4(c*k,k*.75);}`;
  N.sparkV = `precision highp float;in vec3 position;in float iI;uniform mat4 viewMatrix,projectionMatrix;uniform vec4 uH[3],uHd[3];out vec2 v;out vec3 c;float h(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 at(vec3 p,vec3 w,float t){float dr=(1.-exp(-t*1.6))/1.6;vec3 q=p+w*dr;q.y-=4.6*t*t;if(q.y<.05)q.y=.05+abs(sin(q.y*9.))*.12*exp(-t*3.);return q;}
void main(){int s=int(iI/200.);vec4 H=uH[s],D=uHd[s];float n=iI,life=.25+.8*h(n+3.)*h(n+5.),t=H.w-h(n+9.)*.05;v=position.xy;c=vec3(0);if(H.w<0.||t<0.||t>life||h(n+1.)>D.w){gl_Position=vec4(2);return;}float a=h(n)*6.283,e=h(n+2.)*1.45;vec3 w=vec3(cos(a)*cos(e),sin(e)*1.05,sin(a)*cos(e))*(1.6+5.2*h(n+4.))+D.xyz*3.2;vec3 p0=at(H.xyz,w,t),p1=at(H.xyz,w,max(0.,t-.032));
vec4 A=viewMatrix*vec4(p0,1.),B=viewMatrix*vec4(p1,1.);vec2 d=A.xy-B.xy;d=length(d)>1e-4?normalize(d):vec2(0,1);vec4 q=mix(B,A,position.y*.5+.5);q.xy+=vec2(-d.y,d.x)*position.x*.016;float k=t/life;c=mix(mix(vec3(1.,.85,.5),vec3(1.,.42,.08),smoothstep(0.,.5,k)),vec3(.7,.08,.02),smoothstep(.5,1.,k))*7.*(1.-k*k);gl_Position=projectionMatrix*q;}`;
  N.sparkF = `precision highp float;in vec2 v;in vec3 c;out vec4 o;void main(){o=vec4(c*smoothstep(1.,.2,abs(v.x)),0.);}`;
  N.throughF = `precision highp float;in vec3 vP,vN,vC;in vec4 vM;out vec4 o;void main(){o=vec4(vC*vM.y*.30,0.);}`;   /* what stands behind a figure still glows through it */
  N.chalkF = `precision highp float;in vec3 vP,vN;out vec4 o;uniform vec3 uCam;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(uCam-vP))),1.5);o=vec4(vec3(.62,.8,1.)*(.25+1.5*f),.35+.4*f);}`;
})(window.CCN);

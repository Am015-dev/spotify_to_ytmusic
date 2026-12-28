// Shaders of the Nightrun city. room(), neon(), ringWave(), finish(), aces(), pcg3() after cab-9-chase (MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase), rewritten for the browser.
(function(){
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const LIB=`
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 hash33(ivec3 p){return vec3(pcg3(uvec3(p))>>8u)*(1./16777216.);}
vec3 hash32(vec2 p,uint s){return hash33(ivec3(ivec2(floor(p)),int(s)));}
`;
const BOXV=HEAD+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in vec4 C;layout(location=5)in vec4 D;
uniform mat4 VP;uniform vec4 off;uniform float flip;
out vec3 W,L,N,Nl;out vec3 col;flat out vec4 K;flat out vec4 X;flat out vec3 S;
void main(){vec3 q=p*B.xyz;q.xz*=1.-D.xy*p.y;vec3 m=n;m.y+=(abs(n.x)*D.x*B.x+abs(n.z)*D.y*B.z)*.5/B.y*(1.-abs(n.y));m=normalize(m);
 float c=cos(D.z),s=sin(D.z);mat3 r=mat3(c,0,-s,0,1,0,s,0,c);W=r*q+A.xyz+off.xyz;L=q;N=r*m;Nl=n;col=C.rgb;K=vec4(A.w,B.w,C.w,D.w);X=vec4(D.xy,D.z,0);S=B.xyz;
 gl_Position=VP*vec4(W.x,W.y*flip,W.z,1);}`;
const BOXF=HEAD+`#define LOW __LOW__
in vec3 W,L,N,Nl;in vec3 col;flat in vec4 K;flat in vec4 X;flat in vec3 S;out vec4 o;
uniform vec3 eye;uniform float T;uniform sampler2D NZ,GL,LM,MR;uniform vec4 lx;uniform vec3 fogLo,fogHi,amb,low;uniform float dens,cx,wet,litK,sign;uniform vec2 R;uniform vec4 river;uniform vec3 acc[5];uniform float grey;
`+LIB+`
vec4 nz(vec2 p){return texture(NZ,p);}
float fb(vec2 p){return nz(p).x*.55+nz(p*3.1+.37).y*.3+nz(p*9.7+.11).z*.15;}
void ringWave(vec2 p,float t,uint s,out vec2 g){vec2 c=floor(p);g=vec2(0);for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 q=c+vec2(x,y);vec3 h=hash32(q,s);float tt=t*1.7+h.z;vec3 k=hash32(q+57.,s+uint(int(floor(tt))));float age=fract(tt);
  vec2 d=p-q-k.xy*.6+.1;float r=length(d),e=r-age*.6,a=exp(-e*e*260.)*(1.-age)*(1.-age);g+=d/max(r,1e-3)*cos(e*48.)*a;}}
vec3 room(vec2 uv,vec3 d,float depth,uint seed,float lit){vec2 cell=floor(uv),f=fract(uv);vec3 h=hash32(cell,seed);float on=step(h.x,lit);vec3 warm=mix(vec3(1,.50,.19),vec3(1,.72,.42),h.y),cool=mix(vec3(.55,.82,1),vec3(.75,1,.92),h.y),c0=mix(warm,cool,step(.74,h.z));
  float power=on*mix(.25,1.5,h.z*h.z)+.004;d.z=max(d.z,1e-3);vec3 dd=vec3(d.xy,d.z/depth);float tx=(d.x>0.?1.-f.x:f.x)/max(abs(d.x),1e-4),ty=(d.y>0.?1.-f.y:f.y)/max(abs(d.y),1e-4),tz=1./dd.z,t=min(tx,min(ty,tz));vec3 q=vec3(f,0)+dd*t,c,wall=mix(vec3(.75),h.zxy,.25);
  if(t==tz){c=wall*.75;vec2 g=abs(fract(q.xy*vec2(2,1)+h.xy)-.5);if(g.x<.17&&abs(q.y-.55)<.16)c*=mix(vec3(.25),h.yzx,.6);}
  else if(t==ty)c=d.y>0.?wall*.6+step(abs(q.x-.5),.28)*step(abs(q.z-.45),.13)*4.:wall*vec3(.35,.27,.22);else c=wall*.6;c*=1.-.45*q.z;
  float tf=.45/dd.z;vec2 fp=f+d.xy*tf;if(tf<t&&fp.x>0.&&fp.x<1.){if(fp.y<.2+.16*hash33(ivec3(int(fp.x*5.),ivec2(cell))).x)c=wall*.12;vec2 pp=vec2(fp.x-.2-.6*h.x,fp.y);if(h.y>.6&&(length((pp-vec2(0,.55))*vec2(1,1.2))<.055||(abs(pp.x)<.085&&pp.y<.49)))c=vec3(.03);}
  float bl=fract(h.z*5.);if(bl<.3)c=mix(c,vec3(.55)*(.7+.3*sin(f.x*70.+3.*sin(f.x*9.))),step(.14+bl*.6,abs(f.x-.5))*.95);else if(bl>.62&&f.y>1.35-bl)c=mix(c,vec3(.5),.35+.6*step(.35,fract(f.y*26.)));
  return c*c0*power;}
vec3 fog(vec3 c,vec3 P,vec3 V,float dist){float h=max(P.y,0.),k=dens*mix(1.35,.75,smoothstep(0.,130.,h)),f=1.-exp(-dist*k*(1.+dist*.0006));vec3 fc=mix(fogLo,fogHi,smoothstep(-10.,120.,h));fc*=.8+.4*nz(vec2(P.x+cx,P.z*.5+P.y)*.0016+T*.002).y;return mix(c,fc,min(f,.80));}
vec3 lights(vec3 P,vec3 n){vec3 l=amb*(.75+.25*n.y)+low*exp(-max(P.y,0.)/24.)*(abs(P.z)<60.?.55:1.3);if(abs(P.z)>=60.){vec2 a=vec2((P.x+cx)*.0035,P.z*.004);vec3 q=nz(a).xyz;vec3 cc=mix(acc[0],mix(acc[1],acc[2],step(.5,q.y)),smoothstep(.42,.58,q.x));l+=cc*(.10+.42*q.z)*exp(-P.y/38.)*(.4+.6*abs(n.z));}
 if(abs(P.z)<60.){float u=(P.x-lx.x)*lx.y;if(u>0.&&u<1.){float v=clamp(P.y/160.,.01,.99)/3.+(P.z<0.?0.:1./3.);l+=texture(LM,vec2(u,v)).rgb*(n.y>.7?.4:.3+.7*abs(n.z));}}return l;}
vec3 env(vec3 r,vec3 P){vec3 c=mix(fogLo*1.5,fogHi*.8,smoothstep(-.1,.45,r.y));vec2 q=vec2(atan(r.x,abs(r.z)+.001)*14.+P.x*.05,r.y*26.+P.y*.04);vec3 h=hash32(q*vec2(1.,2.),9u);float s=hash32(vec2(floor(q.x*.25),3),4u).x*.55;
 return c+step(h.x,.22)*step(r.y,s)*mix(vec3(1,.6,.3),vec3(.4,.7,1),step(.6,h.y))*.3;}
float gly(float g,vec2 f){return texture(GL,vec2((g+clamp(f.x,.02,.98))/27.,f.y)).x*2.;}
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;vec3 n=normalize(N);if(grey>.5){o=vec4(vec3(mix(int(K.x+.5)==5?.30:.36+.15*max(n.y,0.)+.07*n.x+.05*n.z+.03*step(.5,fract(W.y/7.)),.60,1.-exp(-dist*.0016))),1);return;}int k=int(K.x+.5);vec3 c;float seed=K.y;vec3 P=W;
#if LOW
 if(W.y<.03)discard;
#endif
 vec3 up=vec3(0,1,0);bool roof=Nl.y>.5;
 vec3 tl=vec3(Nl.z,0,-Nl.x);vec3 tw=normalize(vec3(n.z,0,-n.x)+1e-5);vec3 nw=normalize(vec3(n.x,0,n.z)+1e-5);
 float u=dot(L,tl),wd=abs(tl.x)>.5?S.x:S.z;bool cyl=abs(Nl.x)>.01&&abs(Nl.z)>.01;if(cyl){float a=atan(Nl.z,-Nl.x);u=a*S.x*.5;wd=6.2832*S.x*.5;}
 vec2 wp=vec2(u+seed*61.7,L.y);
 if(k==0&&!roof){int st=int(K.w+.5);
  vec4 s1=st==0?vec4(3.,3.6,.475,.45):st==1?vec4(3.3,3.5,.33,.33):st==2?vec4(3.2,3.6,.5,.27):st==3?vec4(2.7,3.9,.23,.33):st==4?vec4(2.1,3.6,.31,.47):vec4(5.,4.6,.36,.15);
  float rec=st==0?.10:st==1?.5:st==2?.35:st==3?.4:st==4?.65:.2,lit=(st==0?.40:st==1?.44:st==2?.5:st==3?.42:st==4?.42:.22)*litK;
  vec2 cs=vec2(wd/max(1.,floor(wd/s1.x+.5)),s1.y);bool shop=K.z>.5&&K.z<1.5&&P.y<5.2;float yy=L.y;if(shop){cs=vec2(wd/max(1.,floor(wd/6.2+.5)),5.2);s1.zw=vec2(.44,.36);rec=.7;lit=.85;}
  vec2 uv=vec2((u+wd*.5)/cs.x,yy/cs.y),f=fract(uv),id=floor(uv);float fw=max(fwidth(u)/cs.x,fwidth(yy)/cs.y);
  float dn=max(-dot(V,nw),.03);vec3 d=vec3(dot(V,tw),V.y,dn);vec2 ctr=vec2(.5,.52);
  float b1=fb(wp*.021),drip=nz(vec2(wp.x*.19,wp.y*.013)).y,fine=nz(wp*.37).z,mid=nz(wp*.11).x;
  // the wall itself
  vec3 bc=col;float gr=1.;if(st==3){vec2 b=wp/vec2(.5,.17);b.x+=.5*mod(floor(b.y),2.);float a=smoothstep(.10,.03,max(fwidth(b.x),fwidth(b.y))*.12);vec3 hb=hash32(b,5u);vec2 e=abs(fract(b)-.5);gr=mix(1.,(.6+.8*hb.x)*(max(e.x-.44,(e.y-.38)*.8)>0.?1.5:1.),a);}
  else if(st==5){float rib=abs(fract(wp.x*1.6)-.5)*2.;gr=mix(.8+.4*rib,1.,smoothstep(.2,.7,fwidth(wp.x)*1.6));}
  else if(st==1||st==2){vec2 e=abs(fract(uv+vec2(.5,.02))-.5);gr=max(e.x,e.y)>.488?.45:1.;}
  bc*=gr*(.65+.7*b1)*mix(.62,1.08,smoothstep(.2,.7,drip*.65+mid*.35))*(.85+.3*fine);
  bc=mix(bc,vec3(.17,.075,.03)*(.5+fine),smoothstep(.55,.78,drip*.6+mid*.4)*(st==5?.8:.22));
  vec3 lg=lights(P,n);if(K.z>1.5)lg+=mix(vec3(1.,.62,.34),vec3(.45,.68,1.),K.z-2.)*(.4+1.7*smoothstep(.4,1.,L.y/S.y)+.5*smoothstep(.12,.0,L.y/S.y));vec2 e2=abs(f-ctr);float under=smoothstep(.0,.3,ctr.y-s1.w-f.y)*step(f.y,ctr.y-s1.w);bc*=1.-.35*under*step(e2.x,s1.z);
  // near lit windows the reveals and sills glow a little
  vec3 h=hash32(id+.5,uint(seed*997.)+1u);vec3 wc=mix(mix(vec3(1,.50,.19),vec3(1,.72,.42),h.y),mix(vec3(.55,.82,1),vec3(.75,1,.92),h.y),step(.74,h.z))*step(h.x,lit)*mix(.25,1.5,h.z*h.z);
  c=bc*lg;float cw=(st==0?.9:.5)*wet;vec3 rf=reflect(V,n);float F=.04+.96*pow(1.-dn,5.);c+=env(rf,P)*(F+.03)*cw*(.45+.55*smoothstep(.3,.7,b1));
  float av=s1.z*s1.w*4.*.33;float blend=smoothstep(.22,.55,fw);vec3 far_=mix(c,wc*av*1.15+c*.5,1.-.35*blend*0.);
  if(blend<1.){vec2 rr=max(vec2(0),vec2(rec)/cs);vec2 f2=f+d.xy/d.z*rr;bool open=e2.x<s1.z&&e2.y<s1.w;if(st==2)open=e2.y<s1.w;
   if(open){vec2 g=abs(f2-ctr)-s1.zw;bool ins=st==2?g.y<0.:max(g.x,g.y)<0.;vec3 w;if(ins){vec2 ru=id+f2;
#if LOW
     w=wc*.35;
#else
     w=room(ru,vec3(d.xy/cs,d.z/cs.x),1.4,uint(seed*997.)+1u,lit);if(shop)w*=1.5;
#endif
     vec2 fq=fract(ru);float mull=st==0?min(abs(fq.x-.5),abs(fq.y-.28)*1.2):st==3?min(abs(fq.x-.5),abs(fq.y-.62)*1.4):abs(fq.x-.5);w=mix(w,vec3(.012),step(mull,.013));w*=.62+.38*smoothstep(.2,.8,fb((ru+seed*9.)*.31));
     vec3 n2=normalize(n+vec3((nz(ru*.23).xy-.5)*.05,0).xyy*(st==0?1.:.4));vec3 r2=reflect(V,n2);c=w+env(r2,P)*(.10+.9*pow(1.-dn,4.));}
    else {bool sill=g.y>0.&&f2.y<ctr.y;c=bc*lg*(sill?1.5:.45)+wc*bc*(sill?1.3:.8);}}
   else if(st!=0&&st!=4){float si=ctr.y-s1.w-f.y;if(si>0.&&si<.045&&e2.x<s1.z+.05)c=(bc*1.9+.02)*lg+env(vec3(0,1,0),P)*.10;}
   if(st==4&&e2.x>.40)c*=1.35;
  }
  c=mix(c,far_,blend);}
 else if(k==2){c=col*K.z*(max(S.x,max(S.y,S.z))>6.?mix(1.,sign,.8):1.);}
 else if(k==3){vec2 f=vec2((u+wd*.5)/wd,L.y/S.y);float fc=abs(Nl.z)>.5&&X.w<.5?1.:0.;if(fc<.5&&!roof)c=col*.03;else{vec2 g=(f-.5)*1.22+.5;float in01=step(abs(g.x-.5),.5)*step(abs(g.y-.5),.5);float dd=in01>.5?gly(K.w,g):1.2;
   float fl=seed>.93?.35+.65*step(.35,nz(vec2(T*.9,seed*7.)).x):1.;float aa=max(fwidth(dd),.02);float core=smoothstep(.16+aa,.16-aa,dd),halo=exp(-dd*5.)*.42;c=(mix(col,vec3(1),.10*core)*core*K.z*.62+col*halo*K.z*.35+col*.03)*fl*sign+vec3(.006);}c+=vec3(.01)*lights(P,n);}
 else if(k==4){vec2 q=vec2((u+wd*.5),L.y);vec2 z=q/vec2(wd,S.y);vec3 sc=vec3(0);float t=T*.4+seed*20.;vec2 pc=(z-.5)*vec2(wd/S.y,1.);int m=int(K.w+.5);vec3 c1=col,c2=acc[int(seed*4.99)];
   if(m==0){float a=atan(pc.y+.35,pc.x);sc=mix(c1*.12,c2,smoothstep(.4,.6,sin(a*16.+t*2.)*.5+.5))*(.35+.65*z.y);sc=mix(sc,vec3(1),smoothstep(.26,.24,length(pc+vec2(0,.12))));}
   else if(m==1){float e=length(pc*vec2(.55,1.)*(1.+.8*abs(pc.x)));sc=c1*.18;float op=smoothstep(.36,.34,length(vec2(pc.x*.55,abs(pc.y)+.22))-.12);float r=length(pc-vec2(.12*sin(t*.7),0));sc=mix(sc,vec3(.75),op);sc=mix(sc,c2*(.5+.5*sin(atan(pc.y,pc.x)*30.)),op*smoothstep(.21,.20,r));sc=mix(sc,vec3(.01),op*smoothstep(.10,.09,r));}
   else if(m==2){sc=mix(c1*.5,vec3(.02,.01,.05),z.y);float r=length(pc-vec2(0,.05));if(r<.32)sc=mix(vec3(1,.35,.08),vec3(1,.85,.35),z.y)*step(.0,sin((pc.y+.02)*46.)+.3+pc.y*4.);if(z.y<.34){float y=.36-z.y;vec2 g=vec2(pc.x/y,1./y+t*2.);sc=c2*(.08+smoothstep(.10,.0,min(abs(fract(g.x*.8)-.5),abs(fract(g.y*.6)-.5))));}}
   else{vec2 g=floor(z*vec2(12,7));vec3 h=hash33(ivec3(g,int(floor(t+hash33(ivec3(g,7)).x))));sc=mix(c1,c2,step(.5,h.y))*step(.45,h.x)*(.3+.7*h.z);}
   if(z.y<.17){float gx=z.x*wd/(S.y*.13)+t*2.2;vec3 h=hash33(ivec3(int(floor(gx)),int(seed*99.),3));sc=vec3(.01)+smoothstep(.22,.12,gly(floor(h.x*25.99),(vec2(fract(gx),z.y/.17)-.5)*1.3+.5))*vec3(1.,.75,.35)*step(.12,h.y);}
   vec2 px=abs(fract(q*5.)-.5);float a=smoothstep(.5,.15,fwidth(q.x)*5.);sc*=mix(1.,1.45*step(max(px.x,px.y),.41),a*.8);vec2 ed=min(q,vec2(wd,S.y)-q);bool fr=min(ed.x,ed.y)<.22||abs(Nl.z)<.5;c=fr?vec3(.012):sc*K.z*mix(1.,sign,.6);}
 else if(k==5){ // ground: avenue, kerbs, pavement, river
   float ax=P.x+cx;bool riv=(ax>river.x&&ax<river.y)||(ax>river.z&&ax<river.w);bool onAve=abs(P.z)<15.;vec2 q=vec2(ax,P.z);bool water=riv&&!onAve;
   float az=abs(P.z),road=smoothstep(9.6,9.4,az);float nA=fb(q*.013),nB=nz(q*.12).y,nC=nz(q*1.3).z;float pud=smoothstep(.46,.60,nz(q*vec2(.018,.03)).x*.65+nA*.35+.09*exp(-pow(az-9.,2.)*.8));vec3 bc=mix(vec3(.028),vec3(.06),nB)*(.6+.8*nC);float ro=mix(.55,.06,pud);
   if(road<.5&&az<60.){vec2 t2=abs(fract(q/1.2)-.5);bc=vec3(.09,.085,.08)*(.6+.8*nB)*(max(t2.x,t2.y)>.475?.5:1.);ro=mix(.6,.12,pud);}
   if(!riv&&az<9.4){float aa=fwidth(P.z);float ln=smoothstep(.12+aa,.12,abs(az-3.1))*step(.55,fract(ax/9.))+smoothstep(.10+aa,.10,abs(az-.22))*.9+smoothstep(.1+aa,.1,abs(az-8.9))*.7;float cr=mod(ax,72.);if(cr>12.6&&cr<16.&&fract(P.z/1.25)>.5)ln=1.;bc=mix(bc,vec3(.42,.40,.36)*(.35+.65*smoothstep(.35,.55,nB)),ln*.75);}
   vec2 g=vec2(0),g2;float rd=0.;
#if !LOW
   if(dist<150.){float a=smoothstep(150.,70.,dist);ringWave(q*1.5,T,11u,g);ringWave(q*2.3+9.,T+.37,12u,g2);g=(g+g2)*a;}
#endif
   vec2 rip=(nz(q*.33+T*.01).xy-.5)*mix(.05,.012,pud);if(water){rip=(nz(q*vec2(.045,.02)+vec2(T*.012,T*.02)).xy-.5)*.11+(nz(q*.17-T*.03).yz-.5)*.05;ro=.18;bc=vec3(.004,.008,.012);}float gl=water?smoothstep(.62,.95,nz(q*vec2(.9,.34)+rip*3.+T*.015).x)*smoothstep(.45,.7,nz(q*.021).x)*.35:0.;
   vec2 sc=gl_FragCoord.xy/R;float br=1./(1.+dist*.02);vec2 o2=(rip+g*.03)*br*vec2(.8,1.7);vec3 rs=vec3(0);float ws=0.;float sp=(ro*.12+(water?.03:.0))*(80./max(dist,60.));for(int i=0;i<7;i++){float a=(float(i)-3.)/3.,w=exp(-a*a*1.6);rs+=textureLod(MR,sc+o2+vec2(0,a*sp),ro*3.6).rgb*w;ws+=w;}rs/=ws;
   float vn=max(-V.y,0.);float F=(.035+.965*pow(1.-vn,5.));F=min(1.,F*(water?2.6:mix(2.9,3.8,pud))+(water?.16:mix(.15,.34,pud)));
   vec3 l=amb+low*.8;float uu=(P.x-lx.x)*lx.y;if(uu>0.&&uu<1.&&az<40.)l+=texture(LM,vec2(uu,(2.+clamp((P.z+40.)/80.,.01,.99))/3.)).rgb;
   c=bc*l*(1.-F)+rs*F*1.35;c+=gl*(low*.5+acc[0]*.05);}
 else { // plain things: ledges, pipes, clutter, car paint, mast
   vec3 bc=col;float a=nz(wp*.13).x,b=nz(vec2(wp.x*.3,wp.y*.05)+seed).y;if(k==8)bc=mod(floor(P.y/7.),2.)<.5?vec3(.50,.05,.02):vec3(.5,.48,.45);
   vec2 rp=(P.xz+vec2(cx,0));if(roof){float r1=fb(rp*.03);bc*=.55+.7*r1;}bc*=.55+.8*a;if(k==1&&col.r<1.&&K.z<.1)bc=mix(bc,vec3(.16,.065,.025),smoothstep(.55,.7,b)*.55);
   vec3 lg=lights(P,n);if(k==1)lg+=vec3(1.,.62,.32)*K.z*.55;c=bc*lg;float dn=max(-dot(V,n),0.);float F=.04+.96*pow(1.-dn,5.);float pu=roof?.35+.65*smoothstep(.42,.55,fb(rp*.02+.3)):.6;if(k==7){F=.09+.9*pow(1.-dn,4.);pu=1.4;}c+=env(reflect(V,n),P)*F*pu*wet*1.2;
   if(k==0){vec2 e=min(S.xz*.5-abs(L.xz),vec2(9.));if(min(e.x,e.y)<.5)c*=1.5;}
 }
 c=fog(c,P,V,dist);o=vec4(min(c,vec3(24)),1);}`;
const SKYF=HEAD+`in vec2 v;out vec4 o;uniform vec3 rx,uy,fw;uniform float T,cx,flip;uniform sampler2D NZ;uniform vec3 fogLo,fogHi,sky;
void main(){vec3 d=normalize(fw+rx*v.x+uy*v.y*flip);float h=max(d.y,0.);vec2 q=d.xz/(h+.22)*.10+vec2(cx*.000016+T*.0012,0);float n=texture(NZ,q).x*.55+texture(NZ,q*2.3+.3).y*.3+texture(NZ,q*5.1).z*.15;float cl=smoothstep(.36,.70,n);
 vec3 c=mix(mix(fogLo,fogHi,smoothstep(-.02,.10,d.y)),sky,smoothstep(.02,.5,h));c+=mix(fogLo,fogHi,.45)*cl*1.1*exp(-h*2.6);c*=.62+.75*cl;o=vec4(c,1);}`;
const FSV=HEAD+`layout(location=0)in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,1.,1.);}`;
// one list of lamps, used three times: halo in the damp air, light on the walls, light on the ground
const GLOWV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec2 C;
uniform mat4 VP;uniform vec4 off;uniform vec3 eye,rt,upv;uniform float T,flip;uniform int mode;uniform float gain;uniform vec4 lx;out vec2 q;out vec3 c;out float fz;
void main(){q=p;c=B.rgb;if(C.x>.5&&C.x<1.5)c*=.12+.88*smoothstep(.2,.9,sin(T*2.6+C.y*6.28)*.5+.5);if(C.x>1.5)c*=.6+.4*step(.4,fract(sin(floor(T*9.)*12.9+C.y*78.)*437.));vec3 w=A.xyz+off.xyz;fz=0.;
 if(mode==0){vec3 e=eye-w;float d=length(e);w+=e/d*min(A.w*.6,d*.3);w+=(rt*p.x+upv*p.y)*A.w;c*=.055*exp(-d*.0022);gl_Position=VP*vec4(w.x,w.y*flip,w.z,1);if(A.w<=0.)gl_Position=vec4(2,2,2,1);}
 else{float Rr=B.w;vec2 g;if(mode==3){c*=gain;g=vec2(w.x,w.z)+p*Rr;c*=1./(1.+w.y*w.y/(Rr*Rr*.16));g.y=(g.y+40.)/80.;}else{g=w.xy+p*Rr;float z=abs(w.z-(mode==1?-17.:17.));c*=1./(1.+z*z/(Rr*Rr*.12));g.y/=160.;}
  gl_Position=vec4((g.x-lx.x)*lx.y*2.-1.,g.y*2.-1.,0,1);if(Rr<=0.)gl_Position=vec4(2,2,2,1);}}`;
const GLOWF=HEAD+`in vec2 q;in vec3 c;out vec4 o;uniform int mode;void main(){float r=dot(q,q);if(r>1.)discard;float a=(1.-r)*(1.-r);o=vec4(c*(mode==0?a*a*(.35+.65/(1.+30.*r)):a/(1.+9.*r)),1);}`;
const DOWNF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D S;uniform vec2 px;uniform float first;void main(){vec2 u=v*.5+.5;vec3 c=vec3(0);for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2){vec3 a=texture(S,u+vec2(x,y)*px).rgb;if(first>.5)a/=1.+.10*max(a.r,max(a.g,a.b));c+=a;}o=vec4(c*.25,1);}`;
const UPF=HEAD+`in vec2 v;out vec4 o;uniform sampler2D S;uniform vec2 px;uniform float k;void main(){vec2 u=v*.5+.5;vec3 c=texture(S,u).rgb*4.;for(int i=0;i<4;i++){vec2 a=i<2?vec2(i*2-1,0):vec2(0,i*2-5);c+=texture(S,u+a*px).rgb*2.;}for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2)c+=texture(S,u+vec2(x,y)*px).rgb;o=vec4(c/16.*k,1);}`;
const FINF=HEAD+LIB+`in vec2 v;out vec4 o;uniform sampler2D S,BL,NZ;uniform vec2 R,nad;uniform float T,flow,expo,calm,grey,port;uniform int rain;uniform vec4 band;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec2 u=v*.5+.5,p=v*vec2(R.x/R.y,1.);if(grey>.5){o=vec4(texture(S,u).rgb,1);return;}vec2 ca=v*dot(v,v)*.0011;vec3 c=vec3(texture(S,u+ca).r,texture(S,u).g,texture(S,u-ca).b),b=texture(BL,u).rgb;c=c*.92+b*.13;
 // rain: stripes in three depths, coloured by the blurred picture behind them
 float x=0.;for(int i=0;i<rain;i++){float z=float(i)+1.;vec2 a;if(port>.5){vec2 e=p-nad;a=vec2(atan(e.x,e.y)*(30.+z*22.),length(e)*z*1.1+T*(7.5-z));}else a=vec2((p.x+p.y*(.10+.03*z))*z*17.+flow*(.9-.2*z),p.y*z*1.05+T*(7.5-z*1.3));
  a.y+=hash32(vec2(a.x,3),uint(i)).x*9.;vec3 h=hash32(a,uint(40+i));vec2 f=fract(a);float w=.035+.014*z,ln=.35+.5*h.z;x+=step(port>.5?.80:.66,h.x)*smoothstep(w,0.,abs(f.x-.1-.8*h.y))*smoothstep(0.,ln*.7,f.y)*smoothstep(ln,ln*.7,f.y)*(1.35-.25*z);}
 float lane=port*calm*smoothstep(.44,.27,abs(u.x-.5));c+=x*(b*.62+vec3(.010,.012,.018))*(1.-.8*lane);   // lane: where the phone's play happens; colour and rain stay at the edges
 // calm: where the play happens the city is a little darker and softer
 float pl=smoothstep(band.x,band.x+.16,u.y)*smoothstep(band.y,band.y-.12,u.y);c*=1.-calm*(.46+.12*(1.-port)+.12*smoothstep(.45,.1,u.y)*(1.-port))*pl;
 float r2=v.x*v.x*.25+v.y*v.y*.15;c*=expo*(1.-1.05*r2*(.55+r2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(.9,1.,1.13),.55*exp(-l*5.));c=aces(max(mix(vec3(l),c,1.16-.16*calm*pl)-.006,0.));
 float m=max(c.r,max(c.g,c.b));c*=1.-port*calm*.38*smoothstep(.62,.2,u.y)*smoothstep(.16,.5,m);m=max(c.r,max(c.g,c.b));  // phone: signs beside the player's half are dimmed
 c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.5*lane)*(1.-lane*(.2+.62*smoothstep(.02,.14,m)));m=max(c.r,max(c.g,c.b));
 c*=mix(1.,min(1.,(.33+.30*m)/max(m,.001)),calm*step(.52,m));  // ceiling: nothing behind the play is as bright as a shot
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float g=hash33(ivec3(gl_FragCoord.xy,int(T*24.))).x;c+=(g-.5)*(.018+.018*(1.-l));if(grey>.5)c=vec3(dot(c,vec3(.299,.587,.114)));o=vec4(c,1);}`;
// something dark and out of focus right before the camera, only at the very edge; drawn over the actors
const FRONTF=HEAD+LIB+`in vec2 v;out vec4 o;uniform vec2 R;uniform float s,port;void main(){vec2 p=port>.5?vec2(-v.y*R.y/R.x,v.x):vec2(v.x*R.x/R.y,v.y);float a=0.;for(int i=0;i<2;i++){float sp=9.+4.*float(i),X=p.x+s*(i==0?1.:1.35),id=floor(X/sp);vec3 h=hash33(ivec3(int(id),i,77));float x=X-(id+.5)*sp,side=h.y>.5?1.:-1.;if(h.x>.26)continue;
  float e=p.y*side;float w=.5+1.1*h.z;float slab=smoothstep(w+.14,w-.14,abs(x))*smoothstep(.80,.97,e+.03*sin(x*7.+h.z*9.));float bar=smoothstep(w*2.2,w*1.6,abs(x))*smoothstep(.05,.0,abs(e-.93+.02*x)-.018);a=max(a,max(slab,bar));}o=vec4(vec3(.004,.005,.010)*a*.9,a*.9);}`;
const api={BOXV,BOXF,SKYF,FSV,GLOWV,GLOWF,DOWNF,UPF,FINF,FRONTF};
if(typeof module!=='undefined')module.exports=api;else window.CITYGLSL=api;})();

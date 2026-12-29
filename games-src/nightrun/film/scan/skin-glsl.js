// The material of scanned people (colour, normal and gloss map of the library, MIT): skin, hair, eye, mouth, cloth, leather, rubber, hard plastic, metal; dry or in the rain, sweat. No pass of its own, no copy of the picture.
// Any shader takes it over so (WebGL2, fragment part):
//   text:  SCANSKIN.GLSL after `precision highp float;`. Picture to bind once: SCANSKIN.tile(gl) on `uniform highp sampler2DArray SKT`.
//   Sk s=skHead(colourMap,normalMap,uv,N,T,B,V,thin,open,gaze,rain,sweat,dist);   // every head of the library has the same map: eyes, mouth, brow, nose are found by their place in it
//   Sk s=skBody(kind,colourMap,normalMap,uv,N,T,B,V,thin,open,rain,dist);          // kind as in street-people-*.js: 0 cloth 1 leather 2 hard 3 skin 5 rubber 6 metal
//   Sk s=skCard(texture(hair,uv),uv,N,T,B,V,open,rain);                               // hair cards; give s.a to the picture's alpha with SAMPLE_ALPHA_TO_COVERAGE, no blending, no sorting
//   Sk s=skShell(colourMap,uv,N,T,B,layer,curl,open);                              // hair in layers over the skull, instead of cards
//   SkL a=skL0();  for every lamp: skLamp(s,V,l,light,sh,sb,a);   (sh = shadow 0..1 at P, sb = shadow at P+l*.022, only worth asking when s.th>.02: free means the lamp stands right behind an ear, not behind the whole head)     then  vec3 c=skSum(s,V,a,skyLight,groundLight,mirror(reflect(-V,s.w)),mirror(reflect(-V,s.n)));
//   T, B = the way of the map on the body, from the mesh or skFrame(N,P,uv). thin and open come from the bake (skin-bake.mjs), else thin=skThin(uv) for heads and open=1.
// `#define SKLOW` on a line of its own before the text (phone): one normal for all colours, no lines of hair relief, no second grain.
(function(){
const GLSL=`
uniform highp sampler2DArray SKT;   // 0 pores 1 weave 2 leather 3 drops 4 curls: slope x, slope y, height, fine shade
struct Sk{vec3 n,g,w,t,b,tr;float k,ro,r2,f0,me,ao,th,fz,co,cr,a;};   // n fine normal, g soft normal (light spreads in skin), w normal of the water on it, t way of the hair, b colour, tr colour of light that comes through, k kind, ro rough, r2 second gloss, f0, me metal, ao gaps, th thin, fz fuzz, co water, cr its roughness, a cover
struct SkL{vec3 D,S,C;float best;};
SkL skL0(){return SkL(vec3(0),vec3(0),vec3(0),0.);}
float skLu(vec3 c){return dot(c,vec3(.3,.59,.11));}
mat2x3 skFrame(vec3 N,vec3 P,vec2 u){vec3 a=dFdx(P),b=dFdy(P),c=cross(b,N),d=cross(N,a);vec2 x=dFdx(u),y=dFdy(u);vec3 T=c*x.x+d*y.x,B=c*x.y+d*y.y;float m=max(dot(T,T),dot(B,B));return mat2x3(T,B)*inversesqrt(max(m,1e-20));}
float skBlob(vec2 u,vec2 c,vec2 r){vec2 d=(u-c)/r;return exp(-dot(d,d));}
float skThin(vec2 u){return max(max(skBlob(u,vec2(.243,.36),vec2(.035,.06)),skBlob(u,vec2(.757,.36),vec2(.035,.06))),.6*skBlob(u,vec2(.5,.345),vec2(.035,.02)));}
vec3 skBump(vec3 n,vec3 T,vec3 B,vec2 s){return normalize(n-T*s.x-B*s.y);}
Sk skBase(float k,vec3 c,vec3 N,vec3 T,float ao){return Sk(N,N,N,T,c,vec3(0),k,.7,.7,.04,0.,ao,0.,0.,0.,.2,1.);}
// rain on what looks up, running down in lines; drops stand on skin and leather, cloth drinks them
void skRain(inout Sk s,vec2 u,float size,vec3 T,vec3 B,float rain,float sweat){float up=smoothstep(-.15,.75,s.g.y),run=texture(SKT,vec3(u*vec2(size*.35,size*.05),3.)).a;
 if(s.k<.5){float wet=rain*smoothstep(.10,.60,up*.85+(run-.5)*.7);s.b*=mix(1.,.32,wet);s.ro=mix(s.ro,.44,wet);s.r2=s.ro;s.f0=mix(s.f0,.05,wet);s.fz*=1.-.75*wet;s.co=wet*.30;s.cr=.36;s.w=normalize(mix(s.g,s.n,.6));return;}
 vec4 d=texture(SKT,vec3(u*size,3.));float on=smoothstep(.10,.5,d.b)*clamp(rain*(.12+.30*up)*(s.k>2.5&&s.k<3.5?.5:1.)+sweat*.25,0.,1.);s.w=skBump(s.w,T,B,(d.rg-.5)*1.5*on);s.co=max(s.co,on*.9);s.cr=mix(s.cr,.10,on);s.b*=1.-.12*rain*up;}
// hair with depth: the head once more in ONE instanced draw, layer h = (gl_InstanceID+1)/number, point moved out by normal*length*h (18 mm curls; on short or shaved hair it looks like a wig: there cards or paint are better); x > 0 = curls
float skHairAt(sampler2D C,vec2 u,float lod){float fx=length((u-vec2(.5,.33))/vec2(.175,.165));return smoothstep(.055,.016,skLu(pow(textureLod(C,u,lod).rgb,vec3(2.2))))*smoothstep(.85,1.05,fx)*smoothstep(.50,.45,u.y);}   // the scalp only: a beard in layers turned to foam, painted it holds
Sk skShell(sampler2D C,vec2 u,vec3 N,vec3 T,vec3 B,float h,float curl,float open){float m=skHairAt(C,u,3.),soft=m*mix(.15,1.,smoothstep(.25,.95,skHairAt(C,u,6.)));vec4 w=texture(SKT,vec3(u*mix(9.,5.,curl),4.));vec2 q=u+(w.rg-.5)*h*mix(.004,.022,curl);
 float st=texture(SKT,vec3(q*mix(17.,11.,curl),0.)).b,big=w.b,len=soft*mix(.75+.5*st,.45+.75*big,curl);vec3 c=min(pow(textureLod(C,q,1.).rgb,vec3(2.2)),vec3(.050,.036,.028));
 Sk s=skBase(4.,(c+.003)*(.45+1.5*h)*(.7+.6*st),normalize(N+(T*(w.r-.5)+B*(w.g-.5))*1.3),T,open*(.35+.65*h));s.t=normalize(N+(T*(w.r-.5)+B*(w.g-.5))*mix(1.2,3.,curl)+B*.5);s.ro=.6;s.r2=.45;s.f0=.03;s.fz=.5;s.th=.35*h;s.tr=(c+.006)*2.;
 float al=st*smoothstep(0.,.25,len-h)-mix(.30,.46,h);s.a=clamp(al/max(fwidth(al),.02)+.5,0.,1.)*step(.03,m);return s;}
Sk skHead(sampler2D C,sampler2D M,vec2 u,vec3 N,vec3 T,vec3 B,vec3 V,float thin,float open,vec2 gaze,float rain,float sweat,float dist){
 float near=1.-smoothstep(1.2,5.,dist);vec2 e=u-vec2(.2632,.9318);
 if(length(e)<.088&&u.y>.84){   // the eye: a wet ball, a clear bulge over a sunken iris, shade under the lid
  float r=length(e-gaze);vec3 vt=vec3(dot(V,T),dot(V,B),dot(V,N));vec2 q=u-gaze;if(r<.026)q-=vt.xy/max(vt.z,.35)*.0035*(1.-r/.026);vec3 c=pow(texture(C,q).rgb,vec3(2.2));
  if(r<.0235)c=min(c,pow(texture(C,2.*vec2(.2632,.9318)-q).rgb,vec3(2.2))*1.15);   // the map has a white window painted into the eye: the same place opposite has none; the lamp makes the catch light
  float iris=smoothstep(.0245,.0215,r),lid=smoothstep(-.050,-.012,e.y+.004)*mix(.45,1.,smoothstep(.055,.018,abs(e.x)));c=mix(c*vec3(.27,.23,.22),c*1.05,iris);c*=mix(1.,.45,smoothstep(.0035,.0,abs(r-.0225)));
  Sk s=skBase(8.,c*mix(.22,1.,lid),N,T,open*mix(.45,1.,lid));s.ro=s.r2=.5;s.f0=.02;s.n=normalize(N-(T*(e.x-gaze.x)+B*(e.y-gaze.y))*iris*9.);s.w=normalize(N+(T*(e.x-gaze.x)+B*(e.y-gaze.y))*smoothstep(.030,.018,r)*21.);s.co=1.;s.cr=mix(.07,.17,smoothstep(.4,3.,dist));s.g=N;return s;}
 vec3 c=pow(texture(C,u).rgb,vec3(2.2)),m=texture(M,u).rgb;vec2 nm=m.rg*2.-1.;float gl=m.b;
 float mouth=smoothstep(.235,.225,u.x)*smoothstep(.60,.62,u.y);
 vec3 g=normalize(N+T*nm.x*.55+B*nm.y*-.55),n=normalize(N+T*nm.x*1.25-B*nm.y*1.25);
 if(mouth>.5){Sk s=skBase(3.,c*.55,n,T,open*open);s.g=g;s.ro=.35;s.r2=.25;s.f0=.03;s.w=n;s.co=.5;s.cr=.16;return s;}
 // hair and beard are painted on the map: grey or dark without the red of skin
 vec3 h=pow(textureLod(C,u,3.).rgb,vec3(2.2));float mx=max(h.r,1e-3),sat=(mx-h.b)/mx,lum=skLu(h),fx=length((u-vec2(.5,.33))/vec2(.175,.165)),beard=smoothstep(.36,.42,u.y)*smoothstep(.60,.52,u.y)*(1.-smoothstep(.60,.70,sat)),
  hair=max(smoothstep(.050,.022,lum)*smoothstep(.85,1.05,fx)*smoothstep(.52,.47,u.y),beard)*(1.-skBlob(u,vec2(.5,.405),vec2(.055,.018)));   // measured on three maps: scalp under .025 bright, skin over .034; a grey beard only by its weak red
 {float hb=smoothstep(.075,.020,skLu(pow(textureLod(C,u,5.).rgb,vec3(2.2))))*smoothstep(.80,1.0,fx)*smoothstep(.52,.47,u.y);vec4 q=texture(SKT,vec3(u*vec2(95.,17.),0.)),q2=texture(SKT,vec3(u*vec2(17.,9.)+.4,4.));c*=1.-.85*hb*(1.-hair)*smoothstep(.40,.58,q.b*.55+q2.b*.45);}   // hairline: single hairs run out over the skin
 Sk s=skBase(3.,c,n,T,open);s.g=g;
 float oily=skBlob(u,vec2(.5,.215),vec2(.13,.045))+.9*skBlob(u,vec2(.5,.33),vec2(.028,.055))+.55*(skBlob(u,vec2(.40,.325),vec2(.05,.03))+skBlob(u,vec2(.60,.325),vec2(.05,.03))),lip=skBlob(u,vec2(.5,.405),vec2(.05,.017));oily=min(oily,1.);
 float cav=1.;
#ifndef SKLOW
 vec2 px=vec2(1./2048.,0);float l0=skLu(texture(C,u).rgb),lx=skLu(texture(C,u+px).rgb)-l0,ly=skLu(texture(C,u+px.yx).rgb)-l0;s.n=skBump(s.n,T,B,vec2(lx,ly)*mix(1.6,4.2,hair)*near);   // what is drawn dark lies deep: wrinkles, single hairs
 vec4 p=texture(SKT,vec3(u*24.,0.)),p2=texture(SKT,vec3(u.yx*41.,0.));vec2 ps=(p.rg-.5)+(p2.rg-.5)*.7;s.n=skBump(s.n,T,B,ps*mix(.62,.0,hair)*(1.-.6*lip)*near);cav=mix(1.,.55+.6*p.b,near*(1.-hair));
#endif
 s.b=c*mix(1.,.90+.12*cav,1.-hair);s.fz=.30;s.ro=clamp(.60-gl*.70-.08*oily,.38,.64);s.r2=s.ro*.66;s.f0=.028*cav*mix(.75,1.6,smoothstep(.02,.30,gl));s.tr=vec3(1.,.16,.055)*(.35+.65*sqrt(c));s.th=min(thin,1.)*smoothstep(.02,.35,skThin(u))*(1.-hair);   // eyelids and lips measure thin because of the hollow behind them: only ear and nose let light through

 s.w=normalize(mix(g,s.n,.55));s.co=(.10*oily+sweat*(.06+.34*oily)+rain*.10)*(1.-hair)*cav+lip*.18;s.cr=mix(.46,.36,max(sweat,rain));
 if(hair>.02){vec4 f=texture(SKT,vec3(u*vec2(9.,12.),4.)),f2=texture(SKT,vec3(u.yx*vec2(21.,17.),4.));float lock=f.b*.6+f2.b*.6;s.b*=mix(1.,mix(.35+1.3*lock,.80+.5*lock,beard),hair*near);s.n=skBump(s.n,T,B,((f.rg-.5)*2.2+(f2.rg-.5)*1.6)*hair*near);s.ao*=mix(1.,.55+.6*lock,hair*near*(1.-.7*beard));   // tufts: painted hair is a smooth cap without them
  s.t=normalize(B+T*(texture(SKT,vec3(u*vec2(30.,6.),0.)).r-.5)*1.2);s.k=mix(3.,4.,step(.5,hair));s.f0*=1.-.85*hair;s.ro=mix(s.ro,.75,hair);s.r2=mix(s.r2,.62,hair);s.b*=mix(1.,.80,hair);s.co*=1.-hair;s.fz=mix(s.fz,.35,hair);s.ao*=mix(1.,.85,hair);}
 skRain(s,u,7.,T,B,rain*(1.-hair),sweat*.45*oily*(1.-hair));return s;}
Sk skBody(float k,sampler2D C,sampler2D M,vec2 u,vec3 N,vec3 T,vec3 B,vec3 V,float thin,float open,float rain,float dist){
 float near=1.-smoothstep(1.6,7.,dist);vec3 c=pow(texture(C,u).rgb,vec3(2.2)),m=texture(M,u).rgb;vec2 nm=m.rg*2.-1.;float gl=m.b;Sk s=skBase(k,c,normalize(N+T*nm.x*1.3-B*nm.y*1.3),T,open);s.g=normalize(N+T*nm.x*.7-B*nm.y*.7);s.w=s.g;
 if(k<.5){vec4 w=texture(SKT,vec3(u*58.,1.));vec2 q=w.rg-.5;
#ifndef SKLOW
  vec4 w2=texture(SKT,vec3(u*7.+.3,0.));s.n=skBump(s.n,T,B,q*1.5*near+(w2.rg-.5)*.25);
#endif
  s.b=c*mix(1.,.50+.85*w.b,near)*(.9+.2*w.a);s.ro=s.r2=.86;s.f0=.03;s.fz=1.;s.th=.0;}
 else if(k<1.5){vec4 w=texture(SKT,vec3(u*21.,2.));s.n=skBump(s.n,T,B,(w.rg-.5)*1.1*near);s.w=normalize(mix(s.g,s.n,.7));s.b=c*mix(1.,.55+.6*w.b,near);s.ro=.46-.12*gl;s.r2=.28;s.f0=.045;s.co=.22;s.cr=.24;}
 else if(k<2.5){vec4 w=texture(SKT,vec3(u*9.,2.));s.n=skBump(s.n,T,B,(w.rg-.5)*.18*near);s.ro=.42;s.r2=.25;s.f0=.045;s.co=.35;s.cr=.14+.10*w.a;}
 else if(k<3.5){vec4 p=texture(SKT,vec3(u*46.,0.));s.n=skBump(s.n,T,B,(p.rg-.5)*.8*near);float cv=mix(1.,.55+.6*p.b,near);s.ro=clamp(.54-gl*.6,.34,.6);s.r2=s.ro*.6;s.f0=.028*cv;s.th=thin;s.tr=vec3(1.,.16,.055)*(.35+.65*sqrt(c));s.co=.06+.25*rain;s.cr=.26;}
 else if(k<5.5){vec4 w=texture(SKT,vec3(u*13.,2.));s.n=skBump(s.n,T,B,(w.rg-.5)*.35*near);s.ro=.78;s.r2=.6;s.f0=.035;s.b=c*(.7+.4*w.a);s.co=.10;s.cr=.32;}
 else{vec4 w=texture(SKT,vec3(u*vec2(4.,30.),0.));s.n=skBump(s.n,T,B,(w.rg-.5)*.25*near);s.me=1.;s.ro=.24+.22*w.a;s.r2=s.ro;s.f0=.6;s.b=max(c,vec3(.06))*1.2;s.co=.15;s.cr=.10;}
 skRain(s,u,k<3.5&&k>2.5?14.:11.,T,B,rain,0.);return s;}
Sk skCard(vec4 h,vec2 u,vec3 N,vec3 T,vec3 B,vec3 V,float open,float rain){if(dot(N,V)<0.)N=-N;vec3 c=pow(h.rgb,vec3(2.2));vec4 k=texture(SKT,vec3(u*5.,4.)),k2=texture(SKT,vec3(u.yx*11.,4.));float lock=k.b*.6+k2.b*.4;Sk s=skBase(4.,(c+.004)*(.5+2.8*lock*lock)*mix(.35,1.,open),normalize(N+T*(k.r-.5)*1.4+B*(k.g-.5)*1.4),T,open*(.45+.8*lock));s.t=normalize(B+T*((k.r-.5)*2.4+(h.g-.3)*.8));s.ro=.55;s.r2=.38;s.f0=.03;s.fz=.45;s.th=.6;s.tr=(c+.01)*3.;s.b*=1.-.35*rain;s.co=0.;
 float al=h.a-(1.-lock)*.45*smoothstep(1.,.45,h.a);s.a=clamp((al-.36)/max(fwidth(al),.0001)*.45+.5,0.,1.);return s;}   // the edge is one point of the picture wide at any distance, so neither hard steps nor halos
float skD(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float skG(float nl,float nv,float r){float k=r*r*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
void skLamp(Sk s,vec3 V,vec3 l,vec3 e,float sh,float sb,inout SkL a){
 vec3 H=normalize(l+V);float nl=dot(s.n,l),gl=dot(s.g,l),nv=max(dot(s.n,V),.05),vh=max(dot(V,H),0.),F5=pow(1.-vh,5.);bool sk=s.k>2.5&&s.k<3.5,hr=s.k>3.5&&s.k<4.5,ey=s.k>7.5;
 if(sk){   // red travels far under the skin, blue hardly: each colour has its own normal, its own wrap and its own edge of shadow
#ifdef SKLOW
  vec3 q=vec3(mix(gl,nl,.4));
#else
  vec3 q=vec3(mix(gl,nl,.25),mix(gl,nl,.65),mix(gl,nl,.85));
#endif
  const vec3 w=vec3(.34,.11,.05);vec3 d=clamp((q+w)/((1.+w)*(1.+w)),0.,1.),so=vec3(pow(sh,.55),pow(sh,.9),sh)*mix(.45+.55*s.ao,1.,.25);a.D+=e*d*so;
  a.D+=e*s.tr*s.th*(smoothstep(-.1,.7,-dot(s.g,l))*1.1+pow(max(dot(-l,V),0.),4.)*1.2)*sb/max(s.b,vec3(.03));}   // light through ear, nose wing, finger
 else if(hr)a.D+=e*sh*max((gl+.35)/1.82,0.);else a.D+=e*sh*(s.fz>.3?max((nl+.12)/1.25,0.):max(nl,0.));
 if(hr&&s.th>.01)a.D+=e*s.tr*s.th*pow(max(dot(-l,V),0.),4.)*sh/max(s.b,vec3(.03));
 float p=max(nl,0.),nh=max(dot(s.n,H),0.);vec3 F=mix(vec3(s.f0),s.b*.9+.1,s.me);F+=(1.-F)*F5*(1.-s.ro*.6);
 if(hr){float th=dot(s.t,H),k1=sqrt(max(1.-(th+.10)*(th+.10),0.)),k2=sqrt(max(1.-(th-.12)*(th-.12),0.));float on=smoothstep(-.15,.45,gl)*sh;a.S+=e*on*s.ao*(.007*pow(k1,50.)+pow(k2,14.)*.22*s.b);}
 else if(!ey)a.S+=e*sh*p*F*mix(skD(nh,s.ro)*skG(p,nv,s.ro),skD(nh,s.r2)*skG(p,nv,s.r2),.30);
 if(s.fz>0.){float sn=sqrt(max(1.-nh*nh,0.));a.S+=e*sh*max((gl+.25)/1.25,0.)*s.fz*(.35*pow(sn,3.2))*(.04+s.b*.8)*pow(1.-nv,1.2);}   // fibres that stand off catch light at the outline
 if(s.fz>0.)a.S+=e*sh*max((gl+.3)/1.3,0.)*smoothstep(.45,-.4,dot(l,V))*pow(1.-max(dot(s.g,V),0.),2.5)*(.05+s.b*.9)*(.35+.65*s.fz)*.9;   // a lamp behind draws the outline
 if(s.co>.004){float wl=max(dot(s.w,l),0.),wh=max(dot(s.w,H),0.);float c=wl*skD(wh,s.cr)*skG(wl,max(dot(s.w,V),.05),s.cr)*(.02+.98*F5)*s.co;vec3 L=e*mix(sh,1.,ey?.35:0.)*min(c,6.);
  if(ey){float b=skLu(L);if(b>a.best){a.best=b;a.C=min(L*5.,vec3(9.));}}else a.C+=L;}}   // an eye shows one lamp, the strongest
vec3 skSum(Sk s,vec3 V,SkL a,vec3 sky,vec3 ground,vec3 mw,vec3 mn){
 float up=s.g.y*.5+.5,nv=max(dot(s.n,V),0.),wv=max(dot(s.w,V),0.),e5=pow(1.-nv,5.);bool sk=s.k>2.5&&s.k<3.5;vec3 A=mix(ground,sky,up);
 vec3 ao=sk?pow(vec3(s.ao),vec3(.65,1.,1.15)):vec3(s.ao);float so=clamp(pow(nv+s.ao,1.6)-1.+s.ao,0.,1.);
 vec3 c=s.b*(1.-s.me)*(a.D*mix(ao,vec3(1),.15)+A*ao),F=mix(vec3(s.f0),s.b*.9+.1,s.me);F+=(max(vec3(1.-s.ro),F)-F)*e5;
 c+=a.S*mix(so,1.,.35)+mn*F*so*(1.-.55*s.ro);c+=A*s.fz*pow(1.-nv,3.)*(.05+s.b*.7)*s.ao;
 float W=(.02+.98*pow(1.-wv,5.)*(1.-.8*sqrt(s.cr)))*s.co;return c*(1.-W)+a.C*mix(so,1.,.4)+mw*W*so;}
`;
// five tiles, 256 points each, without seams, worked out once (about 60 ms)
function tile(gl){const n=256,L=5,all=new Uint8Array(n*n*4*L),hs=(x,y,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296;},w=(a,m)=>(a%m+m)%m;
 const cells=(u,v,m,s)=>{const x=u*m,y=v*m,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const cx=w(i+p,m),cy=w(j+q,m),dx=i+p+.1+.8*hs(cx,cy,s)-x,dy=j+q+.1+.8*hs(cx,cy,s+9)-y,d=Math.hypot(dx,dy);if(d<a){b=a;a=d;id=hs(cx,cy,s+5);}else if(d<b)b=d;}return[a,b,id];};
 const vn=(u,v,m,s)=>{const x=u*m,y=v*m,i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,F=f*f*(3-2*f),G=g*g*(3-2*g),h=(a,b)=>hs(w(a,m),w(b,m),s);return(h(i,j)*(1-F)+h(i+1,j)*F)*(1-G)+(h(i,j+1)*(1-F)+h(i+1,j+1)*F)*G;},st=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
 const H=[(u,v)=>{const a=cells(u,v,22,1),b=cells(u,v,37,2);return[.25+.45*st(.0,.35,a[1]-a[0])+.30*st(0,.4,b[1]-b[0])-(a[2]>.7?.4*st(.3,.08,a[0]):0),vn(u,v,9,3)];},
  (u,v)=>{const m=16,x=u*m,y=v*m,o=(Math.floor(x)+Math.floor(y))&1,a=Math.abs(x%1-.5)*2,b=Math.abs(y%1-.5)*2,t=o?1-a*a:1-b*b,l=o?1-b*b*.55:1-a*a*.55;return[t*l*(.85+.15*vn(u,v,64,4)),vn(u,v,24,5)];},
  (u,v)=>{const a=cells(u,v,17,6),b=cells(u,v,41,7);return[.7*st(0,.30,a[1]-a[0])*(.75+.25*a[2])+.3*st(0,.4,b[1]-b[0]),.5*a[2]+.5*vn(u,v,12,8)];},
  (u,v)=>{const a=cells(u,v,9,9),b=cells(u,v,23,10),d=(c,r)=>c[0]<r?Math.sqrt(1-c[0]*c[0]/r/r):0;return[Math.max(a[2]>.55?d(a,.14+.16*(a[2]*7%1)):0,b[2]>.6?.5*d(b,.24):0),.6*vn(u,v,6,11)+.4*vn(u,v,19,12)];},
  (u,v)=>{const f=(m,k,s)=>{const x=vn(u,v,m,s)*k+vn(u,v,m*3,s+3)*.5;return 1-Math.abs(2*(x-Math.floor(x))-1);},a=f(9,7,13),b=f(17,6,14);return[Math.max(st(.2,.95,a),.8*st(.25,.95,b))*(.6+.4*vn(u,v,7,15)),vn(u,v,5,16)];}],K=[3.2,4.2,4.,5.,2.6];
 for(let l=0;l<L;l++){const h=new Float32Array(n*n),q=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=H[l]((x+.5)/n,(y+.5)/n);h[y*n+x]=r[0];q[y*n+x]=r[1];}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(l*n*n+y*n+x)*4,g=(a,b)=>h[w(y+b,n)*n+w(x+a,n)];all[o]=Math.max(0,Math.min(255,127.5+(g(1,0)-g(-1,0))*K[l]*32));all[o+1]=Math.max(0,Math.min(255,127.5+(g(0,1)-g(0,-1))*K[l]*32));all[o+2]=Math.max(0,Math.min(1,g(0,0)))*255;all[o+3]=q[y*n+x]*255;}}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,n,n,L,0,gl.RGBA,gl.UNSIGNED_BYTE,all);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D_ARRAY,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}
window.SCANSKIN={GLSL,tile};
})();

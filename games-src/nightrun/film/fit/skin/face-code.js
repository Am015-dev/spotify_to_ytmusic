// The skin of a head, worked out by code once at the start: no photo, no scan. Two pictures of 2048 (phone 1024) for the material in skin-glsl.js:
//   const m=FACECODE.make(gl,{...one of FACECODE.MEN, or own numbers});  ->  m.c colour (alpha = 1 minus the share of hair), m.n slope of the relief in r, g and gloss in b. Bind them where the maps stood.
// Places are in millimetres on the flat face: x from the middle, y from the top of the skull, 560 mm = the whole picture (table PLACE in README.md). Numbers fitted with measure.py to three heads; only means and spreads are kept.
(function(){
const LIB=`precision highp float;precision highp int;
uniform float seed,age,rough,grain,curl;uniform vec3 base,blood,lipc,hairc,irisc;uniform vec4 hl;   // hl: hairline back mm, temples back mm, ragged mm, unused
uniform vec4 bd;   // beard: thick on chin, cheek, moustache, grey share
const float MM=560.;
vec2 h2(vec2 p){uvec2 v=uvec2(ivec2(floor(p))+4096)+uint(seed)*77u;v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return vec2(v)*(1./4294967296.);}
vec2 vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y)-.5;}
vec3 cell(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=vec2(x,y),h=h2(i+c),d=c+.1+.8*h-f;float l=dot(d,d);if(l<a){b=a;a=l;id=h.x;}else b=min(b,l);}return vec3(sqrt(a),sqrt(b),id);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float g(float d,float w){d/=w;return exp(-d*d);}
float el(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}
// height of the hairline in mm for a distance x from the middle: mean of three heads
float line(float x){const int N=14;const float X[14]=float[14](0.,28.,55.,82.,92.,99.,107.,118.,131.,150.,160.,168.,235.,281.),Y[14]=float[14](59.,64.,77.,87.,112.,140.,162.,166.,160.,168.,195.,228.,236.,232.);x=max(x,0.);float r=Y[13];for(int i=0;i<13;i++)if(x>=X[i]&&x<X[i+1]){float t=(x-X[i])/(X[i+1]-X[i]);t=t*t*(3.-2.*t)*.5+t*.5;r=mix(Y[i],Y[i+1],t);}return r;}
float scalp(vec2 q){float x=abs(q.x);vec2 n=vn(q*.10+7.)*hl.z*2.+vn(q*.33)*hl.z;float l=line(x+n.x+hl.y*g(x-85.,25.))-hl.x*ss(80.,20.,x);return l-q.y+n.y;}   // mm inside the hair
float beard(vec2 q){float x=abs(q.x),y=q.y+vn(q*.12+3.).x*7.;float chk=ss(-5.,9.,y-mix(238.,172.,ss(38.,100.,x)))*ss(300.+vn(q*.2).y*20.,268.,y+max(x-40.,0.)*.12)*ss(112.,100.,x),
 mou=ss(200.,206.,y)*ss(48.,42.,x)*ss(224.+x*.35,219.,y-x*.16),goat=ss(48.,41.,x)*ss(24.,31.,x)*ss(214.,224.,y),bare=ss(6.,10.,x)*ss(32.,26.,x)*ss(250.,244.,y),
 lipz=ss(1.12,1.0,length(vec2(x/27.,(y-227.)/11.5)));return clamp(max(max(chk*mix(bd.x,bd.y,ss(30.,62.,x)),mou*bd.z),goat*bd.x*.9)*(1.-lipz)*(1.-bare*ss(236.,239.,y)*.93),0.,1.);}
float browy(float x){float t=(x-9.)/50.;return 146.-31.*t*(1.-t)*1.28-1.*t;}
float brow(vec2 q){float x=abs(q.x),t=(x-9.)/50.,w=mix(4.6,2.0,ss(.35,1.,t));return ss(-.04,.12,t)*ss(1.04,.80,t)*ss(1.25,.35,abs(q.y-browy(x))/w);}
`;
const QUAD='#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0,1);}';
// 1. skin: colour zones, blood, moles, folds, relief, eye, mouth
const SKIN='#version 300 es\n'+LIB+`uniform float size;layout(location=0)out vec4 oc;layout(location=1)out vec4 oh;
void eye(vec2 e){float r=length(e),a=atan(e.y,e.x);vec2 w=vn(e*900.)*.004;float vein=0.;for(int i=0;i<3;i++){float f=float(i);vec2 n=vn(e*vec2(95.,150.)*(1.+f*.7)+f*9.+w*300.);vein=max(vein,ss(.030,.0,abs(n.x))*ss(.05,.25,n.y+.25)*(1.-.25*f));}
 vec3 c=mix(vec3(.62,.56,.53),vec3(.50,.27,.20),ss(.030,.085,r));c=mix(c,vec3(.42,.07,.05),vein*ss(.022,.060,r)*.55);c*=1.+vn(e*260.).x*.12;c=mix(c,vec3(.10,.012,.004),ss(.090,.108,r));
 float k=r/.0172,f1=vn(vec2(a*13.+vn(e*500.).x*1.2,k*2.1)).x,f2=vn(vec2(a*34.,k*4.)).x,fib=.5+f1*.9+f2*.8,col=g(k-.52-.05*f1,.13);
 vec3 ir=irisc*(.35+1.5*fib*fib)*mix(1.,1.7,col);ir=mix(ir,ir*vec3(1.5,1.05,.55),ss(.62,.40,k));ir*=mix(1.,.10,ss(.80,1.02,k));ir*=ss(.30,.38,k+f2*.03);
 c=mix(ir,c,ss(.96,1.06,k));oc=vec4(pow(c,vec3(1./2.2)),0);oh=vec4(0.,.3,0,0);}
void mouth(vec2 u){vec2 q=u-vec2(.068,.812);float n=vn(u*60.).x+vn(u*170.).y*.5;vec3 c=vec3(.085,.012,.014)*(1.+n);float s=length(q/vec2(.052,.082)),a=q.y/.082,t=ss(.20,.10,abs(s-1.))*ss(.80,.62,abs(a));float gap=abs(fract(a*7.)-.5);
 c=mix(c,vec3(.50,.40,.27)*(.75+.5*ss(.5,.3,gap)),t*ss(.5,.42,gap));oc=vec4(pow(c,vec3(1./2.2)),0);oh=vec4(t*.8*ss(.5,.3,gap),.35,0,0);}
void main(){vec2 u=gl_FragCoord.xy/size;vec2 e=u-vec2(.2637,.9326);if(length(e)<.11&&u.y>.82){eye(e);return;}if(u.y>.60&&u.x<.235-.5*max(0.,.64-u.y)&&u.y>.59+u.x*.12){mouth(u);return;}
 vec2 q=(u-vec2(.4997,0))*MM,o=q;q+=vn(q*.045+31.)*2.4+vn(q*.13+5.)*.8;float x=abs(q.x),y=q.y;
 vec2 n1=vn(o*.035+2.),n2=vn(o*.09+4.),n3=vn(o*.23+6.),n4=vn(o*.55),n5=vn(o*1.25+8.);
 float h=0.,shade=0.;vec3 z=vec3(1);   // z: colour against the forehead, measured, mean of three heads
 float hs=scalp(o),be=beard(o),nose=el(q,vec2(0,182),vec2(13,24)),tip=el(q,vec2(0,192),vec2(16,11)),chk=el(vec2(x,y),vec2(44,190),vec2(24,17));
 z=mix(z,vec3(.76,.74,.70),ss(48.,82.,x)*ss(190.,150.,y));z=mix(z,vec3(1.03,.98,.945),chk);z=mix(z,vec3(1.01,.88,.83),max(nose,tip));z=mix(z,vec3(.80,.78,.75),ss(60.,95.,x)*ss(170.,200.,y));
 z=mix(z,vec3(.62,.58,.54),ss(272.,300.,y+x*.10));z=mix(z,vec3(.80,.82,.79),ss(205.,235.,y)*ss(275.,255.,y)*ss(50.,20.,x)*.7);
 // sockets, lids
 vec2 E=vec2(x-38.8,y-158.6);float ex=E.x/18.,open=length(vec2(E.x/13.6,(E.y+.0)/mix(5.7,4.6,step(0.,E.y)))),socket=el(vec2(x,y),vec2(37,155),vec2(25,12)),inner=el(vec2(x,y),vec2(19,156),vec2(8,11));
 z=mix(z,vec3(.80,.74,.69),socket*.75);z=mix(z,vec3(.70,.60,.55),inner*.7);z=mix(z,vec3(.86,.86,.80),el(vec2(x,y),vec2(36,170),vec2(17,5)));
 float crY=151.2+E.x*E.x*.021+(E.x>0.?E.x*.10:0.),lidw=ss(17.,11.,E.x)*ss(-23.,-15.,E.x),cr=g(y-crY,.85)*lidw,lid=ss(crY-.5,crY+1.,y)*ss(1.05,1.25,open)*step(E.y,0.)*lidw;
 z=mix(z,vec3(.56,.47,.43),lid*.8);h-=cr*(.55+.3*age);shade+=cr*1.3+g(y-crY+2.,2.)*lidw*.35;float rim=g(open-1.05,.12);shade+=rim*ss(2.,-3.,E.y)*1.5+rim*.4;shade+=(socket*.30+inner*.35)*(1.-.5*age);h+=rim*.35;h+=lid*.5;
 z=mix(z,vec3(.95,.55,.50),g(open-1.02,.07)*step(0.,E.y)*.6);z=mix(z,vec3(1.02,.50,.46),el(vec2(x,y),vec2(21.5,160.),vec2(3.,1.8)));
 // under the eye: two folds and the edge of the bag
 {float yb=x<36.?176.-pow((36.-x)/19.,2.)*11.:176.-pow((x-36.)/15.,2.)*4.,on=ss(14.,20.,x)*ss(56.,46.,x),b1=g(y-yb,1.5),b2=g(y-yb+5.5-n3.x*2.,.8),b3=g(y-yb+8.6-n3.y*2.,.6);h-=on*(b1*.42*age+b2*.16+b3*.10)*(.6+n4.x+.4);h+=on*g(y-yb+5.,4.)*.7*age;shade+=on*(b1*.30*age+b2*.18*age+b3*.10);}
 // crow's feet, between the brows, forehead lines
 {vec2 c=vec2(x-56.,y-160.);float a=atan(c.y,c.x),r=length(c),f=pow(.5+.5*cos(a*9.+n3.x*3.),9.)*ss(3.,8.,r)*ss(26.,13.,r)*ss(1.1,.6,abs(a));h-=f*.16*age;shade+=f*.22*age;
  float gl=g(x-5.5-n3.x*2.,.7)*ss(134.,140.,y)*ss(154.,147.,y);h-=gl*.22*age;shade+=gl*.25*age;
  float w=0.;for(int i=0;i<4;i++){float f=float(i),yy=91.+f*11.5+n2.x*7.+sin(x*.05+f)*2.-x*.05;w+=g(y-yy,1.0+.6*n4.x)*ss(-.25,.2,vn(vec2(o.x*.045+f*5.,f*3.)).x+.06)*ss(58.,40.,x);}h-=w*.30*age;shade+=w*.10*age;}
 // brow ridge, nose, cheeks, lips, chin
 h+=1.5*g(y-141.+(x-34.)*(x-34.)*.007,7.5)*ss(66.,48.,x)*ss(3.,14.,x);h-=1.0*inner;
 {vec2 w=vec2((x-10.)/9.4,(y-191.5)/9.);float d=(length(w)-1.)*9.,on=ss(9.,14.5,x)*ss(203.,196.,y)*ss(180.,188.,y);h-=g(d,1.1)*on*1.0;h+=ss(1.5,-4.,d)*on*1.1;shade+=(d>0.?exp(-d*.30):g(d,1.2))*on*(.62+n3.x*.3);shade+=ss(9.,17.,x)*ss(34.,18.,x)*ss(150.,166.,y)*ss(200.,180.,y)*.38;
  float no=length((vec2(x,y)-vec2(8.2,197.6+.12*(8.2-x)))/vec2(5.2,2.5));h-=ss(1.3,.5,no)*1.6;shade+=ss(1.35,.75,no)*3.4+g(y-201.5,1.8)*ss(19.,10.,x)*.55;}
 {float xn=y<216.?22.+17.*pow(clamp((y-187.)/29.,0.,1.),.8):39.+3.5*ss(216.,232.,y),d=x-xn,on=ss(185.,193.,y)*ss(246.,228.,y);on*=.8+n2.y*.9;h-=g(d,2.2)*on*.55*(.4+age*.6);h+=ss(0.,3.,d)*ss(13.,3.,d)*on*.75*age;shade+=g(d-.8,3.2)*on*.40*(.10+.90*age);}
 float yt=x<4.5?218.4-.33*x:mix(216.9,226.4,pow((x-4.5)/21.,1.6)),yb=237.4-11.*pow(min(x/25.5,1.),2.3),ym=226.4-.7*g(x,4.)+.5*g(x-12.,6.),lm=ss(yt-.6,yt+.9,y)*ss(yb+1.4,yb-.9,y)*ss(27.,25.,x),ml=g(y-ym,.55)*ss(28.,25.,x);
 {float up=step(y,ym),v=vn(vec2(o.x*1.15+n4.x,o.y*.16+up*9.)).x+vn(vec2(o.x*2.6,o.y*.3)).y*.6;h+=lm*(1.1-up*.3)*ss(0.,4.,abs(y-ym))+lm*v*.22;shade+=ml*2.6+lm*max(-v,0.)*.9+lm*ss(3.,0.,abs(y-ym))*.45;h-=ml*.9;z=mix(z,lipc*mix(1.12,.82,up)*(1.+.12*v),lm*.92);
  h+=g(x-4.,1.6)*ss(204.,207.,y)*ss(218.,214.,y)*.35;shade+=g(y-yb-3.2,2.8)*ss(20.,8.,x)*.42+el(vec2(x,y),vec2(26.5,226.6),vec2(2.6,2.))*.8;}
 h-=g(y-245.+x*x*.006,3.4)*ss(26.,12.,x)*.8;h+=el(q,vec2(0,257),vec2(17,10))*1.4;
 // ear: rim, inner ridge, bowl, shade behind it
 {vec2 a=vec2(x-137.4,y-200.);a.x+=a.y*.26;float r=length(a/vec2(13.,24.5)),on=ss(1.9,1.2,r),back=ss(-4.,6.,a.x+a.y*-.1);float rim2=g(r-1.02,.11)*ss(-8.,2.,a.x+8.*ss(8.,-10.,a.y)),gr=g(r-.80,.085)*ss(-6.,1.,a.x+6.*ss(0.,-10.,a.y))*ss(18.,8.,a.y),anti=g(r-.56,.12)*ss(-7.,-1.,a.x)*ss(17.,9.,a.y),bowl=el(a,vec2(-4.5,2.),vec2(4.6,8.5)),hole=el(a,vec2(-8.6,1.),vec2(1.9,4.6)),fos=el(a,vec2(-3.,-10.),vec2(5.,2.6));
  h+=rim2*1.5-gr*1.0+anti*1.2-bowl*2.4-fos*.8;z=mix(z,vec3(.92,.66,.60),on);shade+=on*(gr*.85+bowl*1.0+hole*2.6+fos*.7)+g(r-1.52,.20)*back*1.5+on*ss(1.05,1.3,r)*back*.5;}
 // neck: tendons and rings
 {float t=g(x-(28.+(330.-y)*.55),5.)*ss(280.,300.,y);h+=t*1.2;float w=0.;for(int i=0;i<3;i++){float f=float(i);w+=g(y-(296.+f*17.+x*x*-.0016+n1.x*8.+n2.y*3.),.9)*ss(-.3,.2,n1.y+n2.x);}h-=w*.3*age;shade+=w*.22*age;h+=(n1.x+n2.x*.5)*1.4*ss(270.,300.,y);}
 // relief of the skin: cells of the fine lines (drawn out sideways on the brow), pores
 float hair=ss(-2.,mix(6.,2.5,min(curl,1.)),hs+n4.x*3.),fore=ss(150.,125.,y),lat=ss(48.,80.,x);vec2 p=o+n4*.9;p=mix(p*vec2(1.,1.),p*vec2(.62,1.25),fore);p=mix(p,vec2(p.x*.8+p.y*.45,p.y*.8-p.x*.45),lat*(1.-fore));
 vec3 c1=cell(p*1.05),c2=cell(p*2.3+9.);float ln=1.-ss(0.,.30,c1.y-c1.x),l2=1.-ss(0.,.42,c2.y-c2.x),amp=rough*(1.-lm)*(.65+n2.y*.9)*mix(1.,.55,max(nose,tip));h-=(ln*.040+l2*.024)*amp;h+=(n5.x*.05+n4.y*.05)*amp;
 vec3 po=cell(o*vec2(1.02,.90)+n4*.9+vec2(40.,3.));float pz=max(max(tip,nose)*1.2,chk)*(1.-lm)+.10,pore=ss(.28*po.z+.05,.03,po.x)*pz;h-=pore*.05*(.4+rough);shade+=pore*.24+(ln*.55+l2*.45)*grain*(1.-lm*.6);h+=(n2.x*.28+n1.y*1.0)*(1.-lm)*ss(40.,60.,x+max(y-200.,0.));
 // colour: brown in clouds, blood where it is thin, spots
 vec3 c=base*z;float mel=n1.x*.17+n2.x*.12+n3.x*.09+n4.x*.075+n5.x*.10,bl=n1.y*.5+n2.y*.55+n3.y*.35+n4.y*.3;float red=(max(tip,chk*.9)+.30)*(1.-lm)*(1.-hair);
 c*=exp2(vec3(.75,1.05,1.30)*mel*1.25);c*=exp2(-vec3(.05,.55,.42)*(bl*1.0+red*.32)*blood);
 {vec3 m=cell(o*.105+17.);float sp=ss(.13,.03,m.x*(1.+1.4*n4.x))*step(.90,m.z);c*=mix(vec3(1),vec3(.55,.45,.42),sp*(1.-lm)*h2(o*.105+17.).y);h+=sp*.06;vec3 f=cell(o*.42+3.);float fr=ss(.24,.08,f.x)*step(.62,f.z)*ss(-.1,.3,n1.x+.15);c*=mix(vec3(1),vec3(.86,.78,.74),fr*(1.-lm));
  vec2 v=vn(o*vec2(.5,.7)+n4*1.4+50.);float cap=ss(.030,0.,abs(v.x))*ss(.0,.25,v.y)*max(tip,chk);c*=mix(vec3(1),vec3(1.,.74,.74),cap*.5*blood);}
 {vec2 n6=vn(o*3.1),n7=vn(o*vec2(1.9,1.7)+7.);c*=exp2((n6.x*1.7+n7.x*1.2)*grain*vec3(.9,1.,1.1));h+=n6.y*.030*amp;}
 float in2=ss(1.02,.93,open);c=mix(c,vec3(.10,.020,.012)*(.35+base.r*.6)*(.55+.6*ss(-5.,5.,E.y)),in2);h*=1.-in2;shade*=1.-in2;
 c*=exp2(-shade*vec3(.80,1.06,1.14));
 // under hair the skin is dark; shaved beard shines through blue
 float bs=be*(1.-lm);vec3 hc=hairc;c=mix(c,hc*.42,hair*.96);c=mix(c,mix(c*vec3(.62,.66,.72),hc*1.1,.35),clamp(bs*.9,0.,1.)*(1.-bd.w*.6));
 {float bw=brow(o);c=mix(c,hc*1.5+c*.18,bw*.55);}
 float oil=max(max(el(q,vec2(0,112),vec2(52,24)),tip),el(vec2(x,y),vec2(38,166),vec2(20,7))*1.2),gl=(.06+.12*oil+.05*chk+lm*.10+n4.x*.05+n5.y*.05-ln*.03-pore*.05)*(1.-hair)*(1.-bs*.7)*(1.-.5*min(shade,1.));
 oc=vec4(pow(max(c,0.),vec3(1./2.2)),max(hair,bs*.6));oh=vec4(h,gl+.02,0,0);}`;
// 2. hairs, one by one: kind 0 scalp, 1 beard, 2 brows, 3 lashes, 4 loose ones at the hairline
const HV='#version 300 es\n'+LIB+`uniform float size,count;uniform int kind;out vec2 k;flat out vec4 col;flat out float up;
void main(){int id=gl_InstanceID,row=gl_VertexID/2;float t=float(row)/5.,sd=float(gl_VertexID%2)*2.-1.;vec2 r=h2(vec2(id,3+kind*50)),r2=h2(vec2(id,9+kind*50)),r3=h2(vec2(id,21+kind*50));vec2 q;float den,len,w=1.,a,crl=curl*(r3.y-.5)*2.,dark=1.;vec2 d;
 float sg=r.x<.5?-1.:1.,rx=fract(r.x*2.);
 if(kind==0||kind==4){q=vec2(rx*281.,r.y*240.);float s=scalp(vec2(q.x*sg,q.y));den=kind==0?ss(-1.5,3.,s):ss(-7.,0.,s)*ss(3.,0.,s)*.6;vec2 n=vn(q*.05+sg*9.),n2=vn(q*.16+sg*5.);float an=mix(.45,1.25,ss(60.,190.,q.x))+n.x*1.5+n2.x*1.5+(r2.x-.5)*.55;d=vec2(cos(an),sin(an));len=mix(15.,8.,min(curl,1.))*(.5+r2.y);
  if(kind==4){len*=.45;w=.8;}dark=exp2(n2.y*3.4+(r3.x-.5)*2.6+.3);}
 else if(kind==1){q=vec2(rx*114.,196.+r.y*112.);den=beard(vec2(q.x*sg,q.y));vec2 n=vn(q*.10+sg*7.);d=normalize(vec2(mix(.15,.85,ss(8.,60.,q.x))+n.x*1.3,1.)+(r2-.5)*.9);len=mix(3.,8.,ss(.45,.95,max(bd.x,bd.y)))*(.5+r2.y)*mix(1.,.65,ss(222.,212.,q.y));dark=exp2((r3.x-.5)*1.4);}
 else if(kind==2){float x=6.+rx*56.;q=vec2(x,browy(x)+(r.y-.5)*11.);den=brow(vec2(q.x*sg,q.y));float t2=(x-9.)/50.;d=normalize(vec2(1.,mix(-1.1,.42,ss(-.1,.55,t2))+(q.y-browy(x))*-.10+(r2.x-.5)*.5));len=(4.+3.*r2.y)*mix(.8,1.,t2);crl=(r3.y-.5)*.3+.12;dark=exp2((r3.x-.5)*1.2);}
 else{float a2=rx*2.-1.;bool top=r.y<.68;q=vec2(38.8+a2*13.8,158.6+(top?-5.6:4.6)*sqrt(max(1.-a2*a2,0.)));den=1.;d=normalize(vec2(a2*.8+.25+(r2.x-.5)*.4,top?-1.:1.));len=(top?2.6:1.5)*(.6+.6*r2.y);crl=0.;dark=.35;w=top?1.:.7;}
 if(sg<0.){q.x=-q.x;d.x=-d.x;crl=-crl;}
 float an=0.;vec2 p=q,dd=d;for(int i=0;i<row;i++){p+=dd*len/5.;an=crl*1.15;dd=mat2(cos(an),sin(an),-sin(an),cos(an))*dd;}
 float px=size/MM,wd=max(w*(.05+.05*r3.x)*px,.12);vec2 e=vec2(-dd.y,dd.x)*sd*(wd+.5)/px;
 float gr=step(h2(vec2(id,77)).x,kind==1?bd.w:kind==2?bd.w*.15:bd.w*.22);vec3 hc=kind==3?vec3(.012,.008,.007):mix(hairc*dark*1.25,vec3(.52,.44,.36)*(.55+.7*r3.x),gr);
 k=vec2(sd*(wd+.5),t);up=wd;col=vec4(hc,kind==4?.8:kind==3?.8:.95);vec2 c=(p+e)/MM+vec2(.4997,0);gl_Position=r2.x*.999+.0005<den*1.0?vec4(c*2.-1.,0,1):vec4(3,3,3,1);}`;
const HF=`#version 300 es
precision highp float;in vec2 k;flat in vec4 col;flat in float up;layout(location=0)out vec4 oc;layout(location=1)out vec4 oh;void main(){float a=clamp(up+.5-abs(k.x),0.,1.)*min(up*2.6,1.)*col.a*smoothstep(1.02,.55,k.y)*smoothstep(-.05,.12,k.y);vec3 c=pow(col.rgb*(.75+.5*(1.-abs(k.x)/(up+.5))),vec3(1./2.2));oc=vec4(c*a,a);oh=vec4(a*.055,0,0,0);}`;
// 3. slope of the relief, and hollows darker by their depth
const FIN=`#version 300 es
precision highp float;uniform sampler2D A,B;uniform float size;layout(location=0)out vec4 oc;layout(location=1)out vec4 on;void main(){ivec2 i=ivec2(gl_FragCoord.xy),m=ivec2(size)-1;vec2 u=gl_FragCoord.xy/size;
#define H(a,b) texelFetch(B,clamp(i+ivec2(a,b),ivec2(0),m),0).r
float mm=560./size,h=H(0,0);vec2 d=(vec2(H(1,0)-H(-1,0),H(0,1)-H(0,-1))*.75+vec2(H(1,1)-H(-1,1),H(1,1)-H(1,-1))*.125+vec2(H(1,-1)-H(-1,-1),H(-1,1)-H(-1,-1))*.125)/(2.*mm);vec4 c=texelFetch(A,i,0);
float cav=(h-textureLod(B,u,2.).r)*1.6+(h-textureLod(B,u,4.).r)*.25;c.rgb*=exp2(clamp(cav,-.6,.25)*(1.-c.a)*.45);d=d/sqrt(1.+dot(d,d));oc=vec4(c.rgb,1.-c.a);on=vec4(.5-d.x*.5,.5+d.y*.5,texelFetch(B,i,0).g,1);}`;
const progs=new WeakMap();
function make(gl,o){const S=o.size||2048;if(!gl.getExtension('EXT_color_buffer_float'))gl.getExtension('EXT_color_buffer_half_float');
 let P=progs.get(gl);if(!P){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;},pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p;};P=[pr(QUAD,SKIN),pr(HV,HF),pr(QUAD,FIN)];for(const p of P)if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('face-code: '+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('')+gl.getProgramInfoLog(p));progs.set(gl,P);}
 const tx=(f,l)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,l,f,S,S);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,l>1?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);return t;},lv=Math.log2(S)+1,fb=(a,b)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,a,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,b,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);return f;};
 gl.activeTexture(gl.TEXTURE0);const A=tx(gl.RGBA8,1),B=tx(gl.RG16F,lv),c=tx(gl.RGBA8,lv),n=tx(gl.RGBA8,lv),F=fb(A,B),G=fb(c,n),va=gl.createVertexArray();gl.bindVertexArray(va);gl.viewport(0,0,S,S);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
 const set=p=>{gl.useProgram(p);for(const[k,v]of Object.entries({seed:1,age:.3,rough:.5,grain:.1,curl:0,size:S,base:[.4,.2,.1],blood:1,lipc:[.72,.58,.68],hairc:[.012,.008,.006],irisc:[.06,.03,.012],hl:[0,0,2,0],bd:[0,0,0,0],...o,size:S})){const l=gl.getUniformLocation(p,k);if(l&&k!=='blood')Array.isArray(v)?gl['uniform'+v.length+'fv'](l,v):gl.uniform1f(l,v);if(l&&k==='blood')gl.uniform3f(l,v,v,v);}};
 gl.bindFramebuffer(gl.FRAMEBUFFER,F);set(P[0]);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);set(P[1]);const K=gl.getUniformLocation(P[1],'kind');[[0,90000],[1,o.bd&&Math.max(...o.bd.slice(0,3))>.02?42000:0],[2,3200],[3,420],[4,12000]].forEach(([k,m])=>{if(m){gl.uniform1i(K,k);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,12,m*(S<2048?.6:1)|0);}});gl.disable(gl.BLEND);
 gl.bindTexture(gl.TEXTURE_2D,B);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,G);set(P[2]);gl.uniform1i(gl.getUniformLocation(P[2],'A'),0);gl.uniform1i(gl.getUniformLocation(P[2],'B'),1);gl.bindTexture(gl.TEXTURE_2D,A);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,B);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);const x=gl.getExtension('EXT_texture_filter_anisotropic');for(const t of[c,n]){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);gl.deleteVertexArray(va);gl.deleteFramebuffer(F);gl.deleteFramebuffer(G);gl.deleteTexture(A);gl.deleteTexture(B);return{c,n};}
// three kinds of men the numbers were fitted on; age 0..1 = depth of folds, rough = fine relief, blood = red in the skin
const MEN={
 a:{seed:1,age:1,rough:1.7,grain:.09,base:[.765,.363,.234],blood:1,lipc:[.76,.70,.76],hairc:[.026,.017,.012],irisc:[.10,.11,.07],hl:[0,0,1.6,0],bd:[.85,.62,.8,.72],curl:.12},
 b:{seed:2,age:.35,rough:.45,grain:.26,base:[.170,.069,.034],blood:.7,lipc:[.72,.78,.95],hairc:[.008,.0055,.004],irisc:[.055,.022,.008],hl:[4,-6,4.5,0],bd:[0,0,0,0],curl:1.3},
 c:{seed:3,age:.2,rough:.36,grain:.055,base:[.385,.172,.084],blood:.8,lipc:[.62,.42,.58],hairc:[.012,.0075,.005],irisc:[.055,.022,.008],hl:[-3,-3,2,0],bd:[.95,.42,.55,0],curl:.9}};
window.FACECODE={make,MEN};
})();

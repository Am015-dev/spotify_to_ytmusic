// The real flight as ONE 3D world inside the avenue of the still scene (still*.js). Only with ?sky=avenue (parts/render/film.js); without it nothing here runs.
//   The play field is a level plane HF metres above the road, between the houses, going away from the camera: the game's x = depth, its y = left and right, laptop and phone.
//   Only the picture is projected: places, hit boxes, speeds, dice stay the game's. A level plane under one camera keeps straight lines straight, so what hits in the picture hits in the game.
//   Order: small mirrored city | shape of all hulls from above (their shadow) | city, cars, road, sky | short blur | veil: road under the field calmer, haze, depth of the city | rain | smoke | hulls, shots, things (solid, depth tested against the city) | flames, glow | bloom | film curve.
//   Interface as before: make, draw, light, flash, quality, size, mood, at; new: hull, fx, arm (lists handed over by actor*.js), field(x, y) = game to picture, game(u, v) = picture to game.
(function(){
// px share of the pixels of the street (hulls and shots are always drawn in full), low = simple walls, mir = mirror picture 1/n (0 = none), n = samples of the blur, bl = sizes of glow, rain = drops, sh = hulls with a shadow on themselves, aa = samples at the edges, puff = smoke
const STEPS=[{px:1,low:0,mir:4,n:12,bl:6,rain:7000,sh:16,aa:4,puff:260},{px:.75,low:0,mir:4,n:8,bl:5,rain:5000,sh:8,aa:4,puff:200},{px:.6,low:1,mir:6,n:6,bl:4,rain:3000,sh:4,aa:4,puff:140},{px:.45,low:1,mir:0,n:4,bl:3,rain:1000,sh:0,aa:0,puff:80}];
const AV={LAST:STEPS.length-1,PHONE:2,stat:{}},Q=Math.PI/180,TILE=512,GW=960,GH=540,VW=402,U=VW/GH,VH=GW*U,HF=17,M=26/GH,MP=M/U,MPS=.085;let S=null;   // M: metres for one unit of the game, MP: for one view pixel (402 x 715, the size the models were made for)
// ?step=0..12: the twelve passes of knowledge/3d-look/17-twelve-passes.md up to N, the rest left out (qa/avenue-passes.js); without it all of them
const STEP=new URLSearchParams(location.search),N12=STEP.has('step')?+STEP.get('step'):12,has=n=>N12>=n,off=(n,a,b)=>has(n)?[]:[[a,b]];
const LOOK={name:'avenue',neon:[[.62,.84,1],[1,.66,.26],[.52,.60,.70]],lamp:[1,.80,.58]};
AV.MOODS={};for(const k of['bank','ufer','docks','messe','athens'])AV.MOODS[k]=LOOK;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],app=(m,p,k)=>[0,1,2].map(i=>(m[i]*p[0]+m[3+i]*p[1]+m[6+i]*p[2])*k),add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const fr=x=>x-Math.floor(x),hsh=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const swap=(s,list,who)=>list.reduce((s,[a,b])=>{const r=s.replace(a,b);if(r===s)throw Error('avenue: '+who+' text not found: '+a);return r;},s);   // each change must find its text, otherwise the avenue does not start
const HEAD=`#version 300 es
precision highp float;`,FSQ=HEAD+`in vec2 v;out vec4 o;uniform sampler2D S;`;
/* ---- what the flight does to the city: FLD = light of engines, shots and explosions over the field (1 texel = 1 m, x -20..20, d -10..80), TOP = shape of all hulls from above ---- */
const FIELD=`uniform sampler2D FLD,TOP;
vec2 fuv(vec3 W){return vec2((W.x+20.)/40.,(10.-W.z)/90.);}
float inF(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
vec3 fieldL(vec3 W){vec2 u=fuv(W);u.x=clamp(u.x,.06,.94);vec3 c=texture(FLD,u).rgb;return c*c*6.*inF(vec2(.5,u.y));}
uniform vec2 SK;float under(vec3 W){SHADE float h=max(${HF.toFixed(1)}-W.y,0.);vec2 u=fuv(W+vec3(SK.x,0.,SK.y)*h);float k=0.;for(int i=0;i<5;i++){float a=float(i)*2.4;k+=textureLod(TOP,u+vec2(cos(a)/40.,sin(a)/90.)*sqrt(float(i))*.8,2.).a;}return mix(1.,.07,smoothstep(.0,.6,k*.2)*inF(u));}
`.replace('SHADE',has(6)?'':'return 1.;');
const ROAD3=`{vec2 pt=floor(q/vec2(3.6,17.)),pf=fract(q/vec2(3.6,17.));vec3 ph=hash32(pt,41u);float pe=min(min(pf.x,1.-pf.x)*3.6,min(pf.y,1.-pf.y)*17.),on=step(.55,ph.x)*road;c*=mix(1.,.72+.5*ph.y,on);c+=vec3(.05,.055,.07)*on*smoothstep(.16+aw,.05,pe)*step(.5,pf.y+pf.x*.3);
 vec2 mh=vec2(mod(W.x+1.8,7.2)-3.6,mod(q.y+floor((W.x+1.8)/7.2)*13.,31.)-15.);float mr=length(mh);c*=mix(1.,.35,smoothstep(.62+aw,.52,mr)*road);c+=vec3(.09,.10,.12)*road*smoothstep(.09+aw,.0,abs(mr-.62))*(.5+.5*mh.y/.6);
 float tr=smoothstep(.55,.2,abs(abs(mod(ax,3.55)-1.8)-.85));c*=1.-.22*tr*road;vec2 gr=vec2(nz(q*.9).x-nz(q*.9+vec2(.0,.012)).x,nz(q*2.7).y-nz(q*2.7+vec2(0.,.02)).y);c*=1.+clamp((gr.x*3.+gr.y*2.),-.45,.6);}`,
 ROAD8=`{float br=smoothstep(.30,.72,nz(vec2(q.x*.42,q.y*.035+T*.003)).x*.65+nz(vec2(q.x*1.9,q.y*.12)).y*.35),wt=mix(.35,1.,pud)*br;vec3 nl=wallL(-1.,d+7.,9.,2.)+wallL(-1.,d+15.,15.,3.)*.6,nr=wallL(1.,d+7.,9.,2.)+wallL(1.,d+15.,15.,3.)*.6;c+=(nl*exp(-(W.x+13.)*.13)+nr*exp((W.x-13.)*.13))*wt*.27*mix(.4,1.,sh);}`;
const AMB=['mix(vec3(.150,.112,.140),vec3(.050,.072,.155)','mix(vec3(.046,.036,.050),vec3(.014,.022,.056)'];   // the night outside the lamps is black
const city=()=>({
 FINF:swap(STILLGLSL.FINF,[['texture(BL,u).rgb*.125','texture(BL,u).rgb*.20'],['c=aces(c);','c=aces(max(c*1.12-.010,0.));']],'film'),
 GNDF:swap(STILLGLSL.GNDF,[AMB,['uniform sampler2D MR;','uniform sampler2D MR;'+FIELD],['l=l*sh+hl;','sh*=1.;l=l*sh+hl;float sd=under(W);l=l+fieldL(W)*1.7;rfl=sd;'],['*mix(.35,1.,sh)*.62','*mix(.35,1.,sh)*1.25'],['bc*l*1.7*','bc*l*1.05*'],['ro*.09*60.','ro*.11*60.'],['*vec2(1,1.8);','*vec2(.22,1.8);'],...off(5,'sh*=mix(.22,1.,smoothstep(-.25,.75,max(bx.x,bx.y)));',''),...off(3,'g=(g+g2)*smoothstep(95.,55.,dist);','g=vec2(0);'),...off(4,'ro=mix(.75,.10,pud)','ro=.5'),['float sh=1.;','float sh=1.,rfl=1.;'],['o=vec4(min(fog(c,W,dist)',(has(3)?ROAD3:'')+(has(8)?ROAD8:'')+'c=(c+vec3(.016,.020,.032)*(.55+.9*nB)*mix(.45,1.,sh))*mix(.05,1.,rfl);o=vec4(min(fog(c,W,dist)']],'road'),
 CARF:swap(STILLGLSL.CARF,[AMB,['vec3 n=normalize(N);','vec3 n=normalize(normalize(N)+vec3(L.x*.55,(L.y-.75)*.5,L.z*.16*dir));'],['if(m==3)c=vec3(1,.045,.015)*(Q.z>.7?17.:8.);','if(m==3)c=vec3(1,.03,.01)*(Q.z>.7?26.:15.);'],['in float mm;out vec4 o;','in float mm;out vec4 o;'+FIELD],['c=pc*lg*','lg=lg*mix(.12,1.,under(W))+fieldL(W)*(.4+.6*max(n.y,0.));c=pc*lg*'],['if(m==2)c=vec3(1,.86,.62)','if(m<2){vec3 k=normalize(vec3(-.58,.72,.38));float kd=max(dot(n,k),0.),ks=pow(max(dot(r,k),0.),28.);pc=max(mix(vec3(dot(pc,vec3(.33))),pc,1.7),0.);if(m==0)pc*=mix(.25,1.,smoothstep(.25,.75,L.y))*(.55+.75*fb(L.xz*.35+Q.xy*7.));if(L.y<.62&&length(vec2(L.y-.32,abs(L.z)-1.35))<.42)pc*=.06;c=c*(m==1?.05:.20)+(wallL(-1.,d+r.z*9.,6.+16.*max(r.y,0.),2.)*max(-r.x,0.)+wallL(1.,d+r.z*9.,6.+16.*max(r.y,0.),2.)*max(r.x,0.))*(m==1?.45:.09)*under(W)+(pc*(m==1?.02:.24)*kd+vec3(.20,.23,.30)*ks+vec3(.05,.06,.085)*F*3.)*under(W);if(n.y>.6&&m==0){float e=min(.86-abs(L.x),1.)/.86;c*=.72+.4*smoothstep(.0,.25,e);if(Q.x>.62&&abs(L.z-.25)<.16&&abs(L.x)<.34)c=vec3(1.5,1.05,.35);}}if(m==2)c=vec3(1,.86,.62)']],'car'),
 BOXF:swap(STILLGLSL.BOXF,[AMB,['uniform sampler2D WD;','uniform sampler2D WD;'+FIELD],...(has(5)?[['if(k==0&&abs(n.y)<.5){','if(k==0&&face){float ge=min(u,wd-u);lg*=mix(.45,1.,smoothstep(.0,2.6,W.y))*mix(.5,1.,smoothstep(.0,1.3,ge))*mix(.6,1.,smoothstep(.0,2.2,S.y-L.y));}if(k==0&&abs(n.y)<.5){']]:[]),
  // awnings are cloth: the light of the shop comes through
  ...(has(7)?[['*(X.x>.5?1.8:1.2);}','*(X.x>.5?1.8:1.2);if(S.x>1.9&&S.y<.2&&S.z>5.)c+=pow(col*3.2,vec3(1.3))*1.7*(wallL(side,d,3.,1.)*.5+vec3(.62,.40,.20))*(1.7+.9*nz(vec2(wp.x*.2,L.x)).x);}']]:[]),['if(abs(W.x)>46.)lg','lg+=fieldL(W-n*0.)*exp(-abs(W.y-'+HF.toFixed(1)+')*.09)*(face?2.4:1.2);if(abs(W.x)>46.)lg']],'house')});
const BLUR=FSQ+`uniform vec3 rx,uy,fw,eye;uniform mat4 VP;uniform vec2 R;uniform float amt;
void main(){vec2 u=v*.5+.5;vec4 a=texture(S,u);vec3 P=eye+normalize(fw+rx*v.x+uy*v.y)*a.a;vec4 q=VP*vec4(P-vec3(0,0,amt),1);vec2 dl=q.xy/max(q.w,.5)*.5+.5-u;float l=length(dl*R);dl*=min(1.,.03*max(R.x,R.y)/max(l,1e-3));
 if(l<.7){o=a;return;}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0);for(int i=0;i<N;i++)c+=min(texture(S,u+dl*((float(i)+j)/float(N)-.5)).rgb,vec3(9.));o=vec4(c/float(N),a.a);}`;
// VEIL: the finished street becomes the ground of the flight: calmer under the field (by place, not by picture), haze between road and field that takes the light of the fight, and the depth of every house for what flies
const VEIL=FSQ+`uniform sampler2D FLD;uniform vec3 rx,uy,fw,eye,fc;uniform vec4 fl;uniform mat4 VP;uniform float hf,calm,lay;
void main(){vec2 u=v*.5+.5;vec4 a=texture(S,u);vec3 r=normalize(fw+rx*v.x+uy*v.y),P=eye+r*a.a,c=a.rgb;float rd=clamp((c.r-max(c.g,c.b))/max(c.r,.02),0.,1.);c.g+=c.r*.10*rd;c.b*=1.-.5*rd;
 float k=smoothstep(17.6,13.5,abs(P.x))*smoothstep(hf+8.,hf-2.,P.y)*smoothstep(120.,62.,-P.z);k=max(k,.55*smoothstep(110.,30.,-P.z)*smoothstep(26.,14.,abs(P.x)))*calm;
 float m=max(c.r,max(c.g,c.b));c*=mix(vec3(1.),vec3(.44,.52,.66)/(1.+1.3*m),k);float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.84,.96,1.20),.42*k*smoothstep(.22,.03,m));
 for(int i=0;i<3;i++){float t=(hf-2.-float(i)*5.-eye.y)/min(r.y,-.02);if(t<a.a&&t>0.){vec3 q=eye+r*t;vec2 w=vec2((q.x+20.)/40.,(10.-q.z)/90.);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec3 f=texture(FLD,w).rgb;c+=f*f*.16;}c=mix(c,vec3(.012,.016,.030),lay*(.03*k+.07*smoothstep(60.,150.,t)));}}
 vec3 d=P-fl.xyz;c+=fc*fl.w*(.25+c*3.)*40./(40.+dot(d,d));
 vec4 z=VP*vec4(P,1.);gl_FragDepth=clamp(z.z/z.w*.5+.5,0.,.999999);o=vec4(c,1);}`;
/* ---- hulls: shader of the still scene for every model of the game: turning, swinging and waving parts, plates lost by a boss, lamps that flare before a shot, breaking up ---- */
const HV=swap(STILLGLSL.HULLV,[['uniform mat4 VP;','uniform mat4 VP;uniform vec3 Cc[24];uniform float ph,arm,sd,brk;'],['vE=uE[m];','vE=uE[m];vE.rgb*=(1.+arm*.9)*(1.-min(brk*3.,1.));'],
 [/if\(j\.w>\.5&&j\.w<1\.5\)\{.*?k=rot\(k,uA\[pt\]\.xyz,g\);\}/,`vec4 kk=uK[pt];vec3 ax=uA[pt].xyz;if(j.w>.5){float s=T*kk.x+kk.z+sd*6.283;if(j.w<2.5){float g=j.w<1.5?s:kk.y*sin(s);q=j.xyz+rot(q-j.xyz,ax,g);k=rot(k,ax,g);}else{float d=length(q-j.xyz);q+=ax*kk.y*d*sin(s-d*uA[pt].w+dot(p,vec3(2.1,0.,1.7)));}}
 if(kk.w>.5&&floor(ph)>=kk.w){float b=floor(ph)>kk.w?9.:fract(ph)*2.;if(b>1.35){gl_Position=vec4(2,2,2,1);return;}vec3 c=Cc[pt],z=normalize(vec3(.4,.7,.3));q=c+rot(q-c,z,b*4.)+vec3(-c.x*.35*b,1.6*b-4.6*b*b,2.*b);k=rot(k,z,b*4.);}
 if(brk>0.){float id=a.y+floor(sd*31.);vec3 h=fract(sin(vec3(id,id+1.7,id+3.1)*127.1)*43758.5),c=Cc[pt],z=normalize(h-.48);float g=brk*(1.+5.*h.x);q=c+rot(q-c,z,g);k=rot(k,z,g);q+=(normalize(c+vec3(.01,.02,.01))*(1.5+3.*h.y)+(h-.5)*3.)*(1.-exp(-1.7*brk))*1.2;}`]],'hull');
const cen=s=>s.replace(/(^|\n)(out|in) vec3 P,N,W,own;/,'$1centroid $2 vec3 P,N,W,own;');   // sampled inside the triangle: without it bright dots run along every edge
const HF_=()=>swap(STILLGLSL.HULLF,[['uniform mat3 M;','uniform mat3 M;uniform float scale,lift,brk,sq;'+FIELD],
 ['B*=mix(1.,.62,co);','B*=mix(1.,.62,co)*lift;'],['float nv=max(-dot(n,V),0.),aa=','co*=mix(.30,.8,hero);float nv=max(-dot(n,V),0.),aa='],['c=mix(min(c,vec3(2.6)),hazeC(W.y,18.),.09);','c=c/(1.+max(max(c.r,max(c.g,c.b))-.75,0.)*.75);'],
 ...off(2,'float vn(vec3 p){','float vn(vec3 p){return .5;'),...off(3,'vec3 bmp(vec3 N,vec3 X,float h){','vec3 bmp(vec3 N,vec3 X,float h){return N;'),...off(4,'float nv=max(-dot(n,V),0.),aa=','ro=.5;cr=.3;co=.5;float nv=max(-dot(n,V),0.),aa='),...off(5,'aa=ao*ao*.7+ao*.3','aa=1.'),
 ['min(env(rc,cr)*3.4+ct,vec3(14.))','min(env(rc,cr)*1.15+ct*.7,vec3(9.))'],['(env(r,ro)*1.5+sp)','(env(r,ro)*.9+sp)'],
 ['B*=1.-.9*seam;','{float sm=smoothstep(.03,.11,fw);vec3 b0=vB.rgb;b0=max(mix(vec3(dot(b0,vec3(.33))),b0,1.5),0.);if(!lit)B=mix(B,b0*(.8+.35*ao),sm*.75);}B*=1.-.9*seam;'],
 // the key light comes from above and behind the camera: the upper side of every hull is clearly brighter than the road, its under side falls dark
 ['float shd=shade(normalize(N));D+=key*shd*pow(max(dot(n,normalize(vec3(-.35,.8,.5))),0.),1.2);','float shd=shade(normalize(N));D*=.34;D+=key*1.25*mix(.06,1.,shd)*pow(max(dot(n,normalize(vec3(-.58,.72,.38))),0.),1.1)+fieldL(W)*(.35+.5*max(-n.y,0.));'],
 ['pow(1.-nv,3.)*1.2*aa*rim','pow(1.-nv,5.)*mix(.8,1.1,hero)*aa*rim*'+(has(10)?'1.':'0.')+'+'+(has(10)?'1.':'0.')+'*mix(mix(vec3(1.5,.55,.14),vec3(2.6,1.5,.15),sq),vec3(.6,.95,1.4),hero)*pow(1.-nv,4.)*1.3*smoothstep(-.4,.6,n.y)*aa*rim*(1.-smoothstep(.25,.9,length(fwidth(N))))'],
 ['vec4(k*(.10+.10*s),.10+.08*s);return','vec4(k*.02*s,.03+.05*s);return'],
 ['c+=E+hit*(vec3(1.,.8,.55)*.5+B*2.);o=vec4(min(c,vec3(30)),1);','if(brk>0.){float n1=vn(P*3.+seed*9.);c=mix(c,c*vec3(.10,.085,.08)+vec3(.012),min(brk*5.,.96));float n2=vn(P*9.+seed*5.);float ez=(n1*.7+n2*.3-.62)/.035;c+=vec3(2.6,.62,.07)*exp(-ez*ez)*exp(-brk*1.6);if(!gl_FrontFacing)c=vec3(.02)+vec3(2.4,.6,.08)*exp(-brk*1.6)*n1*n1*2.;}c+=E+hit*(vec3(1.,.8,.55)*.9+B*2.);o=vec4(clamp(c,0.,1.9),1);'],
 ['float chip=panel*','float chip=near*panel*'],['nc=normalize(bmp(n,W,run','nc=normalize(bmp(n,W,near*run'],[/bmp\(n,W,/g,'bmp(n,W/scale,'],['W+n*.07','W+n*.07*scale'],['vec2(.00045,.00135)','vec2(.0005)']],'hull');
/* ---- shots, pick-ups, mines, beams: real bodies. One buffer of three shapes (ball, crystal, puck), drawn by instances ---- */
const PV=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 A;layout(location=3)in vec4 B;layout(location=4)in vec4 C;layout(location=5)in vec4 D;uniform mat4 VP;uniform float T;out vec3 W,N,L;flat out vec3 c;flat out float ty,k,ic;flat out vec3 ax;
void main(){vec3 d=normalize(B.xyz+vec3(0,0,1e-5)),x=normalize(cross(abs(d.y)>.95?vec3(1,0,0):vec3(0,1,0),d)),y=cross(d,x);float g=D.w,cg=cos(g),sg=sin(g);
 vec3 q=p*D.xyz,m=n/D.xyz;if(D.z>D.x&&D.x>0.)q.z=p.z*D.x+sign(p.z)*(D.z-D.x)*step(.001,abs(p.z));q.xy=vec2(q.x*cg-q.y*sg,q.x*sg+q.y*cg);m.xy=vec2(m.x*cg-m.y*sg,m.x*sg+m.y*cg);
 if(D.z>D.x)m=n;L=p;N=normalize(x*m.x+y*m.y+d*m.z);W=A.xyz+x*q.x+y*q.y+d*q.z;ax=d;c=C.rgb;ty=B.w;k=C.w;ic=A.w;gl_Position=VP*vec4(W,1);}`;
const PF=HEAD+`in vec3 W,N,L;flat in vec3 c;flat in float ty,k,ic;flat in vec3 ax;uniform vec3 eye;uniform float T;uniform sampler2D IC,FLD;out vec4 o;
void main(){vec3 n=normalize(N),V=normalize(eye-W);float f=max(dot(n,V),0.),aw=fwidth(f)*.8+.01;vec3 e;int t=int(ty+.5);
 if(t==0){float nd=dot(n,ax);vec3 vp=V-ax*dot(V,ax);f=max(f,dot(n-ax*nd,vp)/max(length(vp),.05));aw=fwidth(f)*.8+.01;float g=max(dot(n,normalize(V+vec3(-.58,.72,.38)*.55)),0.),sh=.45+.75*max(dot(n,vec3(-.58,.72,.38)),0.);e=mix(vec3(.018,.0,.012),c*(.55+1.1*g)*sh,smoothstep(.60-aw,.60+aw,f));e=mix(e,vec3(6.,3.6,3.4),smoothstep(.84,.99,f));e+=vec3(.5,.35,.42)*pow(1.-f,3.)*max(n.y,0.);}                  // the enemy's: dark shell, reserved pink, white heart
 else if(t==1){e=mix(c*1.6,vec3(3.4,4.,4.4),smoothstep(.45,.85,f));}                                                                                     // mine: white bolt with a cold skin, no shell
 else if(t==2){vec3 K=normalize(vec3(-.58,.72,.38));float s=pow(max(dot(reflect(-V,n),K),0.),24.);vec3 F=texture(FLD,vec2((W.x+20.)/40.,(10.-W.z)/90.)).rgb;e=vec3(.34,.40,.50)*(.12+.95*max(dot(n,K),0.))+s*.9+F*F*2.+c*1.8*smoothstep(.12,.05,abs(L.z))*k+c*.5*pow(1.-f,2.);}   // steel with a ring of light
 else if(t==3){vec3 g=normalize(cross(dFdx(W),dFdy(W)));float a=abs(dot(g,normalize(vec3(-.58,.72,.38)))),b=.35*step(.5,fract(L.z*2.+a*3.))*a+pow(max(dot(reflect(-V,g),vec3(0,1,0)),0.),6.);e=c*(.35+1.5*a)+vec3(.8,1.,.95)*b;}                             // crystal
 else{vec3 K=normalize(vec3(-.58,.72,.38));e=vec3(.20,.23,.28)*(.25+1.1*max(dot(n,K),0.))+c*.8*smoothstep(.25,.5,abs(L.z))*step(length(L.xy),2.)*0.;float r=length(L.xy);
  if(L.z>.3&&n.y>.2){vec2 u=vec2(L.x,L.y)*.5/.80+.5;vec4 i=texture(IC,(vec2(mod(ic,8.),floor(ic/8.))+clamp(vec2(u.x,1.-u.y),.02,.98))/vec2(8.,4.));vec3 b=vec3(.05,.07,.10);b=mix(b,pow(i.rgb/max(i.a,.01),vec3(2.2))*1.9+.02,i.a*step(r,.82));b=mix(b,c*2.2,smoothstep(.82,.85,r)*smoothstep(.98,.95,r));e=b;}else e=mix(e,c*1.3,step(abs(L.z),.12));}   // puck: metal, ring of light, the owner's picture on top
 o=vec4(e,1);}`;
/* ---- smoke and fire: soft balls, lit by the street, from far to near ---- */
const SV=HEAD+`layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec4 C;uniform mat4 VP;uniform vec3 rt,up;out vec2 q;flat out vec4 b,cc;out vec3 W;void main(){q=p;b=B;cc=C;W=A.xyz+(rt*p.x+up*p.y)*A.w;gl_Position=VP*vec4(W,1);}`;
const SF=HEAD+`in vec2 q;flat in vec4 b,cc;in vec3 W;uniform sampler2D LB,FLD;out vec4 o;   // b: seed, age 0..1, heat, density
void main(){float r=length(q),a0=b.x*6.283+b.y*.5,ca=cos(a0),sa=sin(a0);vec2 u=mat2(ca,sa,-sa,ca)*q;vec4 k=texture(LB,u*(.19+.10*fract(b.x*17.3))+b.x*vec2(3.7,7.1));vec2 g=mat2(ca,-sa,sa,ca)*(k.yz*2.-1.);float H=k.x;
 float ed=1.-r+(H-.55)*.6-b.y*b.y*.8,m=smoothstep(0.,.09+.25*b.y,ed);if(m<.01)discard;vec3 N=normalize(vec3(q*.75+g*1.25,.30+sqrt(max(1.-r*r,0.))*.7));float li=max(dot(N,normalize(vec3(-.58,.72,.38))),0.),ao=mix(.10,1.,smoothstep(.05,.75,H));vec3 F=texture(FLD,vec2((W.x+20.)/40.,(10.-W.z)/90.)).rgb;
 vec3 e=(vec3(.010,.009,.011)+vec3(.17,.150,.140)*li*li+F*F*(.10+.55*li)+cc.rgb*max(-N.x*.4+.4,0.)*.05)*ao;float h=b.z*smoothstep(.30,.72,texture(LB,u*.055+b.x*vec2(1.3,2.9)).x+.25*b.z),cr=smoothstep(.38+.30*h,.10,H)*smoothstep(1.15,.35,r);e+=vec3(5.5,1.15,.10)*cr*h*h+vec3(5.,3.4,1.5)*cr*cr*smoothstep(.75,1.2,h)*1.4;float a=m*b.w*smoothstep(.1,2.6,W.y);o=vec4(e*a,a);}`;
// weapon shapes that ARE light (fields, rings, lightning, flame, shield): the table of actor-weapons.js, laid on the plane of the field
const flatV=()=>swap(ACTORS.ARM.VS,[['uniform vec2 R,J;','uniform vec2 R,J;uniform mat4 VP;'],['x=(x+J)/R*2.-1.;gl_Position=vec4(x.x,-x.y,1.-i1.z*2.,1);',`gl_Position=VP*vec4((x.x-201.)*${MP.toFixed(6)},${HF.toFixed(1)}+(i1.z-.6)*2.4,(x.y-${VH.toFixed(3)})*${MP.toFixed(6)},1.);`]],'weapon');
const flatF=()=>swap(ACTORS.ARM.FS,[['o=vec4(e,a)*A*ed.x*ed.y;','o=vec4(pow(max(e,0.),vec3(1.9))*1.7,a)*A*ed.x*ed.y;']],'weapon');
/* ---- camera: close behind and a little above my ship (follows it on a spring, sideways and in depth, but never out of the field when it flies in or away), looks down the street to the horizon. dist = metres to the middle of my places (x = AT), fit = share of the picture's width that the near edge fills, low = height of my ship in the picture ---- */
const AT=170,CAM={wide:{pitch:21,dist:26,fit:1.16,low:-.36},tall:{pitch:33,dist:33,fit:1.06,low:-.42}};
function camera(w,h,lean,sk,at=AT){const asp=w/h,C=asp<1?CAM.tall:CAM.wide,p=C.pitch*Q,dn=C.dist,c={};c.tx=13/(dn-AT*M*Math.cos(p))/C.fit;c.ty=c.tx/asp;const yn=C.low*c.ty*dn,k=lean||0,b=k*.03+clamp(S&&S.lean?S.lean[1]:0,-1.2,1.2)*.05;
 // the eye goes along with me to the side, so I may be large and both edges can still be reached
 const ex=k*4.6,yaw=Math.atan2(ex*.35,dn+16);c.fw=[-Math.sin(yaw)*Math.cos(p),-Math.sin(p),-Math.cos(yaw)*Math.cos(p)];const r=cross(c.fw,[0,1,0]),l=Math.hypot(...r);let rt=r.map(k=>k/l),up=cross(rt,c.fw);const cr=Math.cos(b),sr=Math.sin(b);c.rt=rt.map((v,i)=>v*cr+up[i]*sr);c.up=up.map((v,i)=>v*cr-rt[i]*sr);
 const f0=[0,-Math.sin(p),-Math.cos(p)],u0=[0,Math.cos(p),-Math.sin(p)];c.eye=[0,1,2].map(i=>-f0[i]*dn-u0[i]*yn);c.eye[0]=ex;c.eye[1]+=HF;c.eye[2]-=at*M;if(sk)c.eye=add(add(c.eye,c.rt,sk[0]),c.up,sk[1]);
 const n=1,f=2700,A=(f+n)/(n-f),B=2*f*n/(n-f),m=c.VP=new Float32Array(16),row=(i,a,b)=>{for(let k=0;k<3;k++)m[k*4+i]=a[k];m[12+i]=b;};
 row(0,c.rt.map(k=>k/c.tx),-dot(c.rt,c.eye)/c.tx);row(1,c.up.map(k=>k/c.ty),-dot(c.up,c.eye)/c.ty);row(2,c.fw.map(k=>-k*A),dot(c.fw,c.eye)*A+B);row(3,c.fw,-dot(c.fw,c.eye));return c;}
// view pixel (402 x 715, up = forward) to the world; outside the far edge the way is stretched, so that they come from far down the street
const pos=(x,y,h=0)=>[(x-VW/2)*MP,HF+h,(y-VH)*MP];
const place=(x,y,h,age)=>{const p=pos(x,y,h),gx=(VH-y)/U,o=Math.abs(p[0])-13.4;if(gx>GW)p[2]-=(gx-GW)*M*5;if(gx>930)p[2]-=(1-ss(0,.5,age))*45*ss(930,970,gx);if(o>0)p[1]-=o*2.6;return p;};
AV.field=(x,y)=>{const c=S?S.v:null;if(!c)return[.5,.5];const p=[(y-GH/2)*M,HF,-x*M],m=c.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5,.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5];};   // shares of the picture, from the upper left
AV.game=(u,v)=>{const c=S.v,X=(u*2-1)*c.tx,Y=(1-v*2)*c.ty,r=[0,1,2].map(i=>c.fw[i]+c.rt[i]*X+c.up[i]*Y),t=(HF-c.eye[1])/Math.min(r[1],-.05);return[-(c.eye[2]+r[2]*t)/M,(c.eye[0]+r[0]*t)/M+GH/2];};   // the finger: where on the field it points
AV.make=(gl,o)=>{const B=STILLWORLD.build,K=STILLGLSL,old={FINF:K.FINF,BOXF:K.BOXF,CARF:K.CARF,GNDF:K.GNDF};let s;try{STILLWORLD.build=n=>quiet(B(n));Object.assign(K,city());s=STILL.make(gl,{w:o.w,h:o.h,portrait:true,seed:23,bg:1});}finally{STILLWORLD.build=B;Object.assign(K,old);}if(!s)return null;
 S={gl,s,q:clamp(o.quality|0,0,AV.LAST),near:[],fl:{t:-9,k:0,p:[0,HF,0],c:[0,0,0]},blur:{},hulls:[],hits:[],shots:[],arms:[],env:null,seen:new Map(),lean:[0,0],go:[AT,0],lt:-1,v0:0,vs:36,ic:new Map()};
 S.veil=s.mk('veil',K.FSV,VEIL);S.hull=s.mk('ghull',cen(HV),cen(HF_()));S.plated=s.mk('plated',PLATED.VS,swap(PLATED.FS,[['smoothstep(.60,.76,z+.10*exp(-brk*4.))*exp(-brk*.9)','exp(-(z-.55)*(z-.55)*900.)*1.5*exp(-brk*1.6)'],['vn(P*8.+seed*5.).g*.3+vn(P*21.).b*.2','vn(P*6.+seed*5.).g*.42+vn(P*13.).b*.08'],['if(brk>0.){float z=','c+=mix(vec3(1.5,.55,.12)*.8,vec3(.40,.80,1.6),hero)*pow(1.-nv,mix(3.5,7.,hero))*smoothstep(-.2,.6,n.y)*ao*'+(has(10)?'1.1':'0.')+';if(brk>0.){float z=']],'plated'));for(const k of PLATED.KINDS)PLATED.get(gl,k);S.shad=s.mk('gshad',HV,K.SHF);S.top=s.mk('gtop',HV,HEAD+'out vec4 o;void main(){o=vec4(1);}');S.prop=s.mk('prop',PV,PF);S.puff=s.mk('puff',SV,SF);const H3='#version 300 es\nprecision highp float;precision highp int;\n';S.flat=s.mk('flat',H3+flatV(),H3+flatF());
 for(const n of new Set(STEPS.map(q=>q.n)))S.blur[n]=s.mk('blur'+n,K.FSV,BLUR.replace(/\bN\b/g,n));
 S.sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,S.sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,TILE*4,TILE*4);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);S.sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,S.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,S.sm,0);
 const one=(...c)=>{const x=tex2(1,1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c));return x;};S.grey=one(128,128,128,128);S.black=one(0,0,0,255);S.lb=lobes();if(!has(1))S.raw=s.mk('raw',K.FSV,FSQ+'void main(){o=vec4(pow(clamp(texture(S,v*.5+.5).rgb,0.,1.),vec3(1./2.2)),1);}');S.tp=s.fb(160,360,true);S.fld=new Uint8Array(40*90*4);S.ft=tex2(40,90);S.ia=document.createElement('canvas');S.ia.width=1024;S.ia.height=512;S.ix=S.ia.getContext('2d');S.it=tex2(1024,512);bodiesOf();S.v=camera(gl.canvas.width,gl.canvas.height,0);targets();return AV;};
const tex2=(w,h)=>{const gl=S.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t;};
// cauliflower: round lobes in two sizes, once worked out. r = height, g b = slope; low height = the cracks between them
function lobes(){const gl=S.gl,n=256,h=new Float32Array(n*n),o=new Uint8Array(n*n*4),w=(x,y,c,sd)=>{const X=x*c,Y=y*c,i=Math.floor(X),j=Math.floor(Y);let d=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=(i+a+c)%c,q=(j+b+c)%c;d=Math.min(d,Math.hypot(i+a+.15+.7*hsh(p+sd,q)-X,j+b+.15+.7*hsh(q+sd,p+7)-Y));}return Math.sqrt(Math.max(0,1-d*d*1.35));};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n+.010*Math.sin(y/n*25.13),v=y/n+.010*Math.sin(x/n*18.85+1);h[y*n+x]=w(u,v,5,3)*.52+w(u,v,12,11)*.33+w(u,v,31,5)*.15;}
 const q=Array.from(h).sort((a,b)=>a-b),lo=q[n*n*.02|0],hi=q[n*n*.99|0];for(let i=0;i<n*n;i++)h[i]=clamp((h[i]-lo)/(hi-lo),0,1);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,s=(a,b)=>h[(b&255)*n+(a&255)],c=v=>clamp(128+v*127,0,255);o.set([h[i]*255,c((s(x-1,y)-s(x+1,y))*4),c((s(x,y-1)-s(x,y+1))*4),255],i*4);}
 const t=tex2(n,n);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,o);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);return t;}
// changed before the light is baked, so walls and signs agree: cyan and teal to blue (teal belongs to the crystals), video walls quieter; boards that stand out from the wall end below the field: nothing may hide a danger
// x y d kind | sx sy sd seed | r g b k | p0..p3
function quiet(wd){const b=wd.box,blue=c=>c[1]>.7&&c[0]<.3?[.10,.50,1]:c,TOP=HF-2.7;for(let i=0;i<b.length;i+=16){const k=b[i+3];if(k===4)b[i+7]*=.66;if(k===1&&b[i+1]===0&&b[i+5]<1.9&&Math.abs(b[i])>12.3&&Math.abs(b[i])<15.7){b[i+4]*=.4;b[i+6]*=.4;b[i+5]=.7+b[i+5]*.25;for(let j=8;j<11;j++)b[i+j]*=1.8;}if(k===3||k===6)b.set(blue([b[i+8],b[i+9],b[i+10]]),i+8);else if(k===4)b[i+11]*=.5;
  if(k===3&&b[i+13]>.5&&Math.abs(b[i])<17&&b[i+1]+b[i+5]>TOP){const h=Math.min(b[i+5],TOP-5.8),f=h/b[i+5];b[i+5]=h;b[i+4]*=f;b[i]=Math.sign(b[i])*(17-b[i+4]/2-.5);b[i+1]=TOP-h;}}
 for(const l of wd.lamps){l.c=blue(l.c);if(Math.abs(l.x)<16.2&&l.y>TOP&&l.p>18)l.y=TOP-(l.y%9);}return wd;}
function bodiesOf(){const gl=S.gl,v=[],R={},tri=(a,b,c,na,nb,nc)=>v.push(...a,...na,...b,...nb,...c,...nc),n0=(a,b,c)=>{const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n)||1;return n.map(x=>x/l);};
 let at=0;const end=k=>{const n=v.length/6;R[k]=[at,n-at];at=n;};
 const P=(i,j)=>{const a=i/8*Math.PI,b=j/14*2*Math.PI;return[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)];};for(let i=0;i<8;i++)for(let j=0;j<14;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);tri(a,b,c,a,b,c);tri(a,c,d,a,c,d);}end('ball');
 for(const z of[1,-1])for(let j=0;j<4;j++){const a=j*Math.PI/2,b=a+Math.PI/2,p=[Math.cos(a),Math.sin(a),0],q=[Math.cos(b),Math.sin(b),0],t=[0,0,z],n=n0(p,q,t).map(x=>x*z);z>0?tri(p,q,t,n,n,n):tri(q,p,t,n,n,n);}end('gem');
 for(let j=0;j<24;j++){const a=j*Math.PI/12,b=a+Math.PI/12,p=[Math.cos(a),Math.sin(a)],q=[Math.cos(b),Math.sin(b)],up=[0,0,1],na=[...p,0],nb=[...q,0];tri([0,0,.5],[...p,.5],[...q,.5],up,up,up);tri([...p,.5],[...p,-.5],[...q,-.5],na,na,nb);tri([...p,.5],[...q,-.5],[...q,.5],na,nb,nb);}end('puck');
 S.rng=R;const mb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);S.pa=new Float32Array(16*600);S.pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,S.pb);gl.bufferData(gl.ARRAY_BUFFER,S.pa.byteLength,gl.DYNAMIC_DRAW);
 S.pv={};for(const k in R){const a=S.pv[k]=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,mb);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}gl.bindBuffer(gl.ARRAY_BUFFER,S.pb);for(let i=0;i<4;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribDivisor(2+i,1);}}
 const inst=(quad,n,fl)=>{const a=gl.createVertexArray(),q=gl.createBuffer(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(quad),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,n*fl*16,gl.DYNAMIC_DRAW);for(let i=0;i<fl;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,fl*16,i*16);gl.vertexAttribDivisor(1+i,1);}return{a,b,d:new Float32Array(n*fl*4)};};
 S.sq=inst([-1,-1,1,-1,-1,1,1,1],280,3);S.fq=inst([0,0,1,0,0,1,1,1],200,4);gl.bindVertexArray(null);}
function targets(){const{gl,s}=S,q=STEPS[S.q],W=S.W=gl.canvas.width,H=S.H=gl.canvas.height,w=Math.max(8,W*q.px|0),h=Math.max(8,H*q.px|0),aa=Math.min(q.aa,gl.getParameter(gl.MAX_SAMPLES));
 const rb=(f,w,h,k,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,k,at===gl.DEPTH_ATTACHMENT?gl.DEPTH_COMPONENT24:gl.RGBA16F,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);(f.r=f.r||[]).push(r);return f;},dep=f=>rb(f,f.w,f.h,0,gl.DEPTH_ATTACHMENT);
 for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);if(f.t)gl.deleteTexture(f.t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}
 S.A=dep(s.fb(w,h));S.B=s.fb(w,h);S.C=s.fb(W,H);S.ms={f:gl.createFramebuffer(),w:W,h:H};rb(S.ms,W,H,aa,gl.COLOR_ATTACHMENT0);rb(S.ms,W,H,aa,gl.DEPTH_ATTACHMENT);
 S.mir=dep(s.fb(q.mir?Math.max(2,w/q.mir|0):2,q.mir?Math.max(2,h/q.mir|0):2,true));S.bl=[];for(let i=1,a=W>>1,b=H>>1;i<=q.bl&&Math.min(a,b)>6;i++,a>>=1,b>>=1){const f=s.fb(a,b);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);S.bl.push(f);}S.fbs=[S.A,S.B,S.C,S.ms,S.mir,...S.bl];gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
AV.size=()=>{S.v=camera(S.gl.canvas.width,S.gl.canvas.height,S.lean[0],null,S.go[0]);targets();};
AV.quality=q=>{if(q!==undefined&&q!==S.q){S.q=clamp(q,0,AV.LAST);targets();}return S.q;};
AV.mood=()=>{};AV.front=()=>{};AV.at=(x,y)=>pos(x,y);
const glowOf=t=>{const a=t-S.fl.t;return a<0||a>.4?0:S.fl.k*(1-a/.4)**2;};
AV.flash=(x,y,c,k,t)=>{const f=S.fl;if(t-f.t<.36&&t>=f.t)return;S.fl={t,k,c,p:pos(x,y)};};   // never three a second
AV.light=()=>[.2,.2,.2,1];   // the bodies take their light in the world itself
// lists of one picture, filled before draw: hulls (actor.js, actor-fleet.js), hits and simple shots (actor.js), weapon rows (actor-weapons.js), the game itself (film.js)
AV.hull=a=>{S.hulls.push(PLATED.row(S.gl,a.D?{...a,kind:a.D.m}:a));};   // plated-ships.js has my ship, dart, drone and gunship; all others keep their model
AV.fx=(hits,shots)=>{S.hits=hits.slice();S.shots=shots.slice();};AV.arm=l=>{S.arms=l;};AV.env=e=>{S.env=e;};
// models with their nose down the street, seen as they lie in the world: view right = right, view up = down the street, towards the reader = up
AV.view=[0,1,0,0,0,1,1,0,0];
// a boss shows its broad side: turned across the street and leaned back towards the eye, as far as its body is thin
const across=(R,m)=>{const thin=1-Math.min(1,m.box[2]/m.box[0]),y=-thin*1.25,x=.25+.3*thin,c=Math.cos(y),s=Math.sin(y),q=Math.cos(x),r=Math.sin(x),o=[];for(let i=0;i<9;i+=3){const a=R[i]*c-R[i+1]*s,b=R[i]*s+R[i+1]*c;o.push(a,b*q+R[i+2]*r,-b*r+R[i+2]*q);}return o;};
const LOGO={pal:{HULL:[.17,.125,.64,.25,1],ORANGE:[.85,.30,.03,.2,1],CYAN:[.10,.75,1.05],MAG:[.55,.22,1.5]}},SK={};   // my ship's paint; a bought colour brings its own four
const mine=(m,skin)=>{const k=(ACTORS.SKINS||{})[skin],p=k?k.pal:m.pal;if(!p)return{pt:MODELS.paint(LOGO),fc:[2.4,.85,.16],own:[11,4.2,.9]};const id=skin+m.len;if(!SK[id]){const c=i=>[p[i*4],p[i*4+1],p[i*4+2]],f=(k||m).fcol;SK[id]={pt:MODELS.paint({pal:{HULL:[...c(0),.25,1],CYAN:c(1),MAG:c(2),ORANGE:[...c(3),.2,1]}}),fc:f,own:f.map(v=>v*4.5)};}return SK[id];};
const calm=p=>{if(!p.q)p.q={B:p.B,E:p.E.map((v,i)=>i%4===3?v:v*.45)};return p.q;};   // a boss is large: its lamps would drown its form in the glow
// violet is my ship, pink is danger: an enemy in these colours gets slate and amber instead
const slate=p=>{if(p.s)return p.s;const B=p.B.slice(),E=p.E.slice();for(let i=0;i<B.length;i+=4){const[r,g,b]=[B[i],B[i+1],B[i+2]];if(b>g*1.3&&r>g*1.02&&b>.03){const l=(r+g+b)/3;B[i]=l*.55;B[i+1]=l*1.0;B[i+2]=l*1.35;}const[x,y,z]=[E[i],E[i+1],E[i+2]];if(z>y*1.6&&x>y*1.6&&x+z>.3){E[i]=x+z*.5;E[i+1]=(x+z)*.33;E[i+2]=.06;}}return p.s={B,E};};
const PINK=[2.7,.07,.30],Z96=new Float32Array(96),big=()=>S.W<S.H?1.22:1.62;
// quickness (rad/s), damping below 1 = leans late, goes past, settles; roll and nose: how much real push (m/s2) adds
const FEEL={me:[7.5,.36,.010,.006],foe:[6,.30,.016,.012],big:[3.4,.34,.010,.008]};
function heavy(b,R,t,p,[w,z,kr,kn],still){if(!b.m||t<b.mt||t-b.mt>.5){b.m=R.slice();b.d=new Array(9).fill(0);b.p=p.slice();b.u=[0,0];b.g=[0,0];b.mt=t;return R;}const dt=t-b.mt;if(dt>0){const u=[(p[0]-b.p[0])/dt,(p[2]-b.p[2])/dt],q=Math.min(1,dt*9);for(let i=0;i<2;i++){const a=clamp((u[i]-b.u[i])/dt,-60,60);b.g[i]+=(a-b.g[i])*q;b.u[i]+=(u[i]-b.u[i])*Math.min(1,dt*14);}b.p=p.slice();b.mt=t;
 const ro=still?0:clamp(b.g[0]*kr,-.45,.45),no=still?0:clamp(b.g[1]*kn,-.35,.35),cr=Math.cos(ro),sr=Math.sin(ro),cn=Math.cos(no),sn=Math.sin(no),G=[];   // R rows... view right, view up (= down the street), towards the reader (= up)
 for(let i=0;i<9;i+=3){const x=R[i]*cr+R[i+2]*sr,k=R[i+2]*cr-R[i]*sr;G.push(x,R[i+1]*cn-k*sn,k*cn+R[i+1]*sn);}
 const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let k=0;k<n;k++)for(let i=0;i<9;i++){b.d[i]+=(w*w*(G[i]-b.m[i])-2*z*w*b.d[i])*h;b.m[i]+=b.d[i]*h;}}
 let x=b.m.slice(0,3),y=b.m.slice(3,6);const un=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};x=un(x);y=un(add(y,x,-dot(x,y)));return[...x,...y,...cross(x,y)];}
// ---- everything of one picture, in metres: glow lines G, bodies B, smoke F, lamps D ----
function gather(t,o){const{gl,s}=S,G=s.ga,B={ball:[],gem:[],puck:[]},F=[],D=[],e=S.env;let n=0;
 const put=(a,b,w,c,ty,sd=0)=>{if(n<G.length/12)G.set([...a,w,...b,sd,...c,ty],n++*12);},lamp=(p,c,k,r)=>D.push([p,c,k,r]),puff=(p,r,sd,age,heat,al,c)=>F.push([p[0],p[1],p[2],r,sd,age,heat,al,...(c||[0,0,0]),0]);
 // body: place, direction, half sizes, colour, type
 const body=(k,p,d,x,y,z,c,ty,spin=0,q=1,ic=0)=>B[k].push([...p,ic,...d,ty,...c,q,x,y,z,spin]);
 const air=S.vs,L=[];   // the city passes at this speed: what is left behind stays with it
 // hulls
 S.hulls.forEach((a,i)=>{const m=a.m,boss=a.D&&a.D.boss,key=a.id;let b=S.seen.get(key);if(!b||t<b.t0)S.seen.set(key,b={t0:t});b.t=t;let brk=a.brk||0;let z=(1-.28*Math.min(1,(a.brk||0)/1.4))*a.sc*MP*(a.me?S.W<S.H?1:1.27:boss||a.D&&a.D.still?1:big());if(boss&&a.hr){const th=1-Math.min(1,m.box[2]/m.box[0]);z=3.5*a.hr*MP/(m.box[2]+(m.box[0]-m.box[2])*Math.sin(th*1.25));};const p=place(a.x,a.y,0,t-b.t0);if(boss)p[1]+=.6;
  const R=heavy(b,boss?across(a.R,m):a.R,t,p,a.me?FEEL.me:boss||m.len*z>7?FEEL.big:FEEL.foe,boss),Mx=[];for(let c=0;c<3;c++)Mx.push(R[c*3],R[c*3+2],-R[c*3+1]);   // view right, view up, towards the reader -> x, -z, y
  if(brk>0){const f=brk,side=(hsh(a.sd,5)-.5)*7;p[0]+=side*f;p[1]-=4*f+15*f*f;p[2]+=Math.min(air*.45,18)*f*f*.55;b.w={p,z,m};
   if(p[1]<1.2){const q=Math.min(1,(1.2-p[1])/9);if(q>=1)return;for(let k=0;k<5;k++)puff([p[0]+(hsh(k,a.sd)-.5)*5,1.5+3*q*hsh(k,2),p[2]+(hsh(k,3)-.5)*5],2.5+4*q,hsh(k,a.sd*9),q,1.1*(1-q),.75*(1-q));lamp([p[0],3,p[2]],[1,.45,.12],4.5*(1-q),13);p[1]=1.2;if(q>.25)return;}
   // it falls burning, its smoke stays in the air it fell through
   for(let k=0;k<8;k++){const g=f-k*.05;if(g<0)break;const u=k*.05,at=[a0(a.x)+side*g,HF-4*g-15*g*g+u*1.5,(a.y-VH)*MP+Math.min(air*.45,18)*g*g*.55+air*.35*u];puff(at,.5+z*m.len*.07+u*2.4,hsh(k,a.sd*7),u/.4,Math.max(0,1.1-u*2.6),.8*(1-u/.4));}
   lamp(p,[1,.45,.12],1.5*Math.exp(-f),7);}
  const sk=a.me&&m.plated&&(ACTORS.SKINS||{})[o.skin],P=a.me?mine(m,o.skin):{pt:boss?calm(MODELS.paint(a.D,a.ldr)):slate(MODELS.paint(a.D,a.ldr)),fc:m.fcol[2]>m.fcol[1]*1.4?[2.3,.8,.16]:m.fcol};L.push({a,m,p,z,M:Mx,P,boss,brk,i,own:sk?{c0:sk.pal.slice(0,3),g0:sk.pal.slice(4,7),c2:sk.pal.slice(12,15),g1:sk.fcol}:null});});
 for(const[k,b]of S.seen)if(t-b.t>4||t<b.t0)S.seen.delete(k);
 for(const a of L){const{m,p,z,P,boss,brk}=a,sd=a.a.sd,w=q=>add(p,app(a.M,q,z));if(brk>0)continue;const ph=Math.floor(a.a.ph||1),me=a.a.me;let fk=0;
  for(const[k,f]of m.flames.entries()){if(f[6]&&ph<f[6])continue;const d=f[5]||[-1,0,0],l=f[4]*(me?1.5:1.1)*a.a.thr*(.9+.2*hsh(Math.floor(t*24),k+sd)),c=f[6]?[1.7,.55,.1]:P.fc.map(x=>x*1.25),q=w([f[0]-d[0]*.3,f[1]-d[1]*.3,f[2]-d[2]*.3]),r=w([f[0]+d[0]*l,f[1]+d[1]*l,f[2]+d[2]*l]);put(q,r,f[3]*z*1.15,c,1,k*.3+sd);put(q,q,f[3]*z*2.6,c.map(x=>x*.14),0);if(!fk++)lamp(r,P.fc.map(x=>Math.min(1,x*.5)),me?1.1:.45,me?5:3.5);}
  for(const l of m.lamps){if(l[8]&&ph>=l[8])continue;const on=l[7]===3?(a.a.open?1.6:.35):l[7]?ss(-.2,.4,Math.sin((t*1.1+sd+(l[7]===2?.5:0))*6.28318)):a.a.arm?2.2:1,q=w(l);put(q,q,l[6]*z*(l[7]?.9:.8),[l[3],!me&&l[3]>2*l[4]?l[3]*.38:l[4],l[5]].map(c=>c*(l[7]?.8:.4)*on),0);}
  if(me&&!S.env.G.dead){const q=add(p,[0,z*1.1,0]);put(q,q,.62,[.5,1.6,1.9],0);put(q,q,.20,[3,4,4],0);}   // where a shot would hit me: a small light on the back of the ship
  if(a.a.sq)lamp(add(p,[0,1,0]),[1,.66,.10],.42,3.5);   // the squad that counts for GOLD: golden edge (hull shader) and a golden light
  if(a.a.arm)lamp(add(p,[0,0,2]),[1,.55,.2],.9,4);
  if(!me)for(const c of[0,1]){const k=Math.max(0,Math.sin((t+sd+c*.5)*6.283))**.7,C=c?[.10,.22,1]:[1,.04,.05],q=w([0,m.box[1]*.3,(c-.5)*m.box[2]*.35]);if(k<=0)continue;lamp(add(q,[(c-.5)*5,1.5,1]),C,1.5*k,8);put(q,q,.55+.5*k,C.map(v=>v*3.2*k),0);}   // sirens: red, blue, once a second, on walls, road and my hull
  if(S.q<3){const X=m.len*.8,N=me?24:4;for(let k=0;k<N;k++){const life=.12+.2*hsh(k,11+a.i),e=t/life+hsh(k,12),q=fr(e)*life,g=Math.floor(e)%997,o=w([(hsh(k,g)-.5)*X,m.len*.05,(hsh(k,g+3)-.5)*X*.6]),c=(1-q/life)*.35,at=q=>add(o,[(hsh(k,g+7)-.5)*14*q*2,(3+5*hsh(k,g+6))*q-9*q*q,(6+16*hsh(k,g+8))*q]);put(at(q),at(q+.024),.010,[.42*c,.46*c,.60*c],3);}}}   // rain that breaks on the hull
 if(has(11))for(let v=0;v<7;v++){const d0=((v*117+31-S.v0%800)%800+800)%800;if(d0>95)continue;const x=(hsh(v,3)-.5)*17;for(let k=0;k<6;k++){const u=fr(t*.16+k/6+hsh(v,k));puff([x+u*3.2*(hsh(v,9)-.3),1.4+u*8.5,-d0+u*2],1.3+u*2.6,hsh(k,v+40),u,0,.16*Math.sin(u*3.14)*(1-u*.4),[5,3.6,2.4]);}}
 const f0=glowOf(t);if(f0)lamp(S.fl.p,S.fl.c,3.2*f0,13);
 // hits: light first, then fire, then smoke that stays behind, sparks that fall
 for(const h of S.hits){const a=t-h.t,pw=h.power||.3,p=pos(h.x,h.y),sd=Math.round(h.t*997)%1009,dl=Math.hypot(h.dx,h.dy)||1;if(a<0||a>2.6)continue;
  if(h.end){const r=1.5+1.5*Math.sqrt(pw);if(a<.10)put(add(p,[0,1,0]),add(p,[0,1,0]),r*2.1*(1-a*3),[3,2,1.1].map(c=>c*(1-a/.10)),0);lamp(p,[1,.52,.16],4.2*Math.sqrt(pw)*Math.exp(-a*3.8),14);
   if(a>.02&&a<.75)for(let k=0;k<11;k++){const g=hsh(k,sd)*6.283,u=hsh(k,sd+3),f=r*(.35+1.1*u)*(1-Math.exp(-a*6)),life=.38+.34*hsh(k,sd+7),q=a/life;if(q>=1)continue;puff([p[0]+Math.cos(g)*f,p[1]-1.1-2*q+(hsh(k,sd+1)-.5)*r*.7,p[2]+Math.sin(g)*f+air*.30*a*a],r*(.42+.45*u)*(.55+1.3*(1-Math.exp(-a*2.4))),hsh(k,sd+2),q,Math.max(0,1.3-a*(1.1+.9*u)),Math.min(1,(1-q)*2.6));}}
  else if(a<.14)put(add(p,[0,.6,0]),add(p,[0,.6,0]),(.5+.5*pw)*1.3,[2.6,1.7,.8].map(c=>c*(1-a/.14)),0);
  if(a<1.3)for(const q of FILM.sparks({n:h.end?70:h.id==='me'?48:13,at:[0,0,0],vel:[h.dx/dl*4,1,h.dy/dl*4+4],out:h.end?[0,.5,0]:[-h.dx/dl*.9,.4,-h.dy/dl*.9],power:h.end?Math.min(1.4,pw):1,scale:h.end?1.5:.9,scrape:h.end?.1:.03,seed:sd},a,1/26)){const c=FILM.heatColor(q[6]);put(add(p,[q[0],q[1],q[2]]),add(p,[q[3],q[4],q[5]]),.032+.034*q[7],c.map(v=>v*.42),3);}}
 // my shots: long white bolts with a cold skin, one shape per weapon. All of them solid
 const bolt=(r,a,b,c,al=1)=>{const l=Math.hypot(r.dx,r.dy)||1,d=[r.dx/l,0,r.dy/l],p=pos(r.x,r.y);body('ball',p,d,b,b,Math.max(a,b*1.01),c,1);put(add(p,d,-a*2.6),p,b*1.5,c.map(v=>v*.55*al),2);D.push([p,c,.30,3]);};
 for(const r of S.shots)bolt(r,r.big?.95:.8,r.big?.15:.12,[.10,.62,1.5]);
 const FL=S.flats=[];let muz=0;
 for(const r of S.arms){const a=r.a*MP,b=r.b*MP,p=pos(r.x,r.y),l=Math.hypot(r.dx,r.dy)||1,d=[r.dx/l,0,r.dy/l],c=r.c;
  switch(r.s){case'pulse':case'laser':case'swarm':case'beat':case'frost':case'shell':case'heavy':case'ghost':bolt(r,Math.max(a,.42)*1.1,clamp(b*.42,.10,.24),c,r.al);break;
   case'shard':body('gem',p,d,b*.5,b*.5,a*.9,c.map(v=>v*1.4),3,t*14+r.k*6);break;
   case'disc':case'blade':body('puck',p,[0,1,0],a,a,a*.3,c,2,t*17);lamp(p,c,.25,3);break;case'mine':body('ball',p,[0,1,0],a*.7,a*.7,a*.6,c,2,0,.4+r.k);body('gem',p,[0,1,0],a,a,a*.5,c,2,t*.8);break;
   case'drone':case'echo':body('ball',p,d,b*.45,b*.45,a,c,2);body('ball',add(p,d,-a*.2),[d[2],0,-d[0]],b*.2,b*.2,b*1.1,c,2);put(add(p,d,-a),add(p,d,-a*2.1),b*.35,c,1);break;
   case'neon':body('gem',add(p,[0,.2,0]),[0,.94,-.34],a*1.5,a*1.5,b*1.45,[.08,1.15,.85],3,r.k);{const q=add(p,S.v.fw,.8);put(q,q,b*3.6,[.03,.30,.23],0);const g=Math.max(0,Math.sin(t*3+r.k*2)-.86)*7;if(g>0)put(add(p,[a*.4,.9,0]),add(p,[a*.4,.9,0]),.55*g,[1.2,2.2,2],0);}D.push([p,[.08,.95,.7],.5,3.2]);break;case'stand':break;   // the ring stands on the puck itself
   default:FL.push(r);}}
 if(e){const{G:g,P}=e,X=y=>(y-GH/2)*M,W3=(x,y,h=0)=>[X(y),HF+h,-x*M];
  // enemy shots: balls and bolts with a white heart in a dark shell, never smaller than one can see
  const mn=S.W<S.H?.52:.40;for(const b of g.eb){const v=Math.hypot(b.vx||0,b.vy||0)||1,d=[(b.vy||0)/v,0,-(b.vx||-1)/v],r=Math.max((b.r||5)*M*(b.hm>0?2.1:1.7),mn),p=W3(b.x,b.y);if(b.k==='n')body('ball',p,d,r*.8,r*.8,r*2.1,PINK,0);else if(b.k==='r'){body('ball',p,d,r*.95,r*.95,r*1.9,PINK,0);put(add(p,d,-r*1.6),add(p,d,-r*4.5),r*.7,[2.2,.6,.2],1,b.x);}
    else if(b.ew||b.k==='m'){body('ball',p,d,r*1.1,r*1.1,r*1.12,PINK,0);for(let k=0;k<3;k++){const q=t*.9+k*1.047;body('ball',p,[Math.cos(q),0,Math.sin(q)],r*.2,r*.2,r*1.9,[.16,.05,.10],2,0,0);}}else {const l=r*clamp(v/70,2.6,6);body('ball',p,d,r*.46,r*.46,l,PINK,0);put(add(p,d,-l-r*5),add(p,d,-l*.7),r*.42,[1.5,.06,.12],3);}
    {const q=add(p,S.v.fw,r*1.3);}D.push([p,[1,.10,.08],.8,3.4]);}
  for(const p of g.pk){if(p.t==='shard')continue;const q=W3(p.x,p.y+Math.sin(p.bob)*3,.3),k=p.t+(p.k||'')+'';body('puck',q,[Math.sin(t*1.3+p.bob)*.16,.86,.5],S.W<S.H?1.42:1.25,S.W<S.H?1.42:1.25,.42,[.62,.92,1],4,0,1,icon(k,p,t));lamp(q,[.6,.8,.9],.4,3.4);}
  // what burns across the field: beams of gates and bosses. Before they burn: thin lines at the same place
  const hot=(a,b,r)=>{const d=sub(b,a),l=Math.hypot(...d);if(l<.2)return;body('ball',a.map((v,i)=>(v+b[i])/2),d.map(v=>v/l),r,r,l/2,PINK,0);put(a,b,r*2.2,[.5,.03,.18],2);for(let k=0;k<=l;k+=3)D.push([add(a,d,k/l),[1,.08,.32],.5,3.5]);},warn=(a,b,k=1)=>{const f=.55+.45*Math.sin(t*18);put(a,b,.10,[1.5*f*k,.45*f*k,.25*f*k],2);};
  const rect=(a,b,c,d,on)=>{a=clamp(a,-20,1000);c=clamp(c,-20,1000);b=clamp(b,-20,560);d=clamp(d,-20,560);if(on){const w=Math.min(c-a,d-b),lng=c-a>d-b,k=Math.max(1,Math.min(5,Math.round(w/26)));for(let i=0;i<k;i++){const u=(i+.5)/k;lng?hot(W3(a,b+(d-b)*u),W3(c,b+(d-b)*u),w*M/k*.42):hot(W3(a+(c-a)*u,b),W3(a+(c-a)*u,d),w*M/k*.42);}}else{warn(W3(a,b),W3(c,b));warn(W3(a,d),W3(c,d));warn(W3(a,b),W3(a,d));warn(W3(c,b),W3(c,d));}};
  const ring=(x,y,r,on)=>{for(let k=0;k<20;k++){const a=k*.314,b=a+.314;on?put(W3(x+Math.cos(a)*r,y+Math.sin(a)*r),W3(x+Math.cos(b)*r,y+Math.sin(b)*r),.22,PINK,2):warn(W3(x+Math.cos(a)*r,y+Math.sin(a)*r),W3(x+Math.cos(b)*r,y+Math.sin(b)*r));}if(on)body('ball',W3(x,y),[0,1,0],r*M*.92,r*M*.92,r*M*.35,PINK,0);};
  for(const q of g.en){if(q.type==='gate')for(const[a,b]of[[0,q.gy-q.gap/2],[q.gy+q.gap/2,GH]]){if(q.on)hot(W3(q.x,a),W3(q.x,b),.30);else if(q.tele)warn(W3(q.x,a),W3(q.x,b));}
   for(const l of q.lasers||[]){const a=W3(l.x,l.y),b=W3(l.x+Math.cos(l.a)*1300,l.y+Math.sin(l.a)*1300);l.t<2*e.spb?warn(a,b):hot(a,b,.34);}
   if(q.aimL)warn(W3(q.x,q.y),W3(q.x-900,q.y),.7);}
  if(g.boss)for(const z of e.hz){const on=!z.mk&&t>=z.on;for(const p of e.prims(z)){if(p.r)rect(...p.r,on);else if(p.c)ring(...p.c,on);else{const[x,y,a,l,w]=p.g,b=W3(x+Math.cos(a)*l,y+Math.sin(a)*l);on?hot(W3(x,y),b,Math.max(w*M*.42,.2)):warn(W3(x,y),b);}}}
  if(g.boss)for(const z of e.hb)rect(0,z.y-z.h/2,g.boss.x-g.boss.r,z.y+z.h/2,t>=z.on);
  for(const w of e.walls){if(w.warn>0)warn(W3(w.x,0),W3(w.x,GH));else if(w.gap){hot(W3(w.x,0),W3(w.x,w.gap.y-(w.gap.h||96)/2),.28);hot(W3(w.x,w.gap.y+(w.gap.h||96)/2),W3(w.x,GH),.28);}else hot(W3(w.x,0),W3(w.x,GH),.28);}
  if(e.col)rect(e.col.x-(e.col.w||30),0,e.col.x+(e.col.w||30),GH,e.col.fire>0);
  // light of my guns at the nose
  if(!g.dead)for(const b of g.pb)if(Math.abs(b.y-P.y)<16&&b.x-P.x>0&&b.x-P.x<62)muz=1;if(muz){const q=W3(P.x+48,P.y);put(q,q,.9,[.5,1.1,1.7],0);lamp(q,[.35,.75,1],.9,4.5);}}
 return{L,B,F,D,n};}
const a0=x=>(x-VW/2)*MP;
// the owner's pictures of the pick-ups, each once in one texture
function icon(k,p,t){let i=S.ic.get(k);if(!i)S.ic.set(k,i={n:S.ic.size%32,k:0,t:-9});if(i.k<6&&t-i.t>.4||t<i.t){i.k++;i.t=t;const x=S.ix,X=i.n%8*128,Y=(i.n>>3)*128;x.save();x.clearRect(X,Y,128,128);x.beginPath();x.rect(X,Y,128,128);x.clip();x.translate(X+64,Y+64);x.scale(2.9,2.9);try{S.env.paint(x,p,t);}catch(e){}x.restore();S.idirty=1;}return i.n;}
// light of the fight over the field, 1 texel = 1 m; square root, so that the small lights keep their steps
function field(D){const md=S.fld;const f=S.ff||(S.ff=new Float32Array(40*90*3));f.fill(0);for(const[p,c,k,r]of D){const X=p[0]+19.5,Y=9.5-p[2];for(let j=Math.max(0,Math.ceil(Y-r));j<=Math.min(89,Y+r);j++)for(let i=Math.max(0,Math.ceil(X-r));i<=Math.min(39,X+r);i++){const e=1-((i-X)**2+(j-Y)**2)/(r*r);if(e<=0)continue;const o=(j*40+i)*3,g=e*e*k;f[o]+=c[0]*g;f[o+1]+=c[1]*g;f[o+2]+=c[2]*g;}}
 for(let i=0;i<3600;i++)for(let c=0;c<3;c++)md[i*4+c]=Math.min(255,Math.sqrt(f[i*3+c]/6*1.5)*255);}
// uniforms of one hull: the strongest boards beside it, the two strongest lights of the fight, its own shadow
function dress(a,D){const{p,z,m,P,boss,brk}=a,h=a.a,C=[];for(const l of S.near){if(l.y<6||l.p<20)continue;const q=[l.x-p[0],l.y-p[1],l.z-p[2]];C.push([l.p/(dot(q,q)+30),[l.x,l.y,l.z],l.c,l.p]);}C.sort((a,b)=>b[0]-a[0]);
 const E=[];for(const[q,c,k,r]of D){const d=sub(q,p),e=dot(d,d);if(e<(z*m.len*.3)**2&&k>.43||e>150)continue;E.push([k/(e+4),add(q,[0,1.2,0]),c,k*(k<.45?20:46)]);}E.sort((a,b)=>b[0]-a[0]);
 const LP=[],LC=[],LS=[],base=C[4]?C[4][0]:0,dir=[0,.6,.2];for(let k=0;k<4;k++){const l=C[k]||[0,[0,99,0],[0,0,0],0],e=l[0]?(1-base/l[0])*l[3]*(h.me?6.:3.):0,c=l[2];LP.push(...l[1]);LC.push((c[0]*.8+.14)*e,(c[1]*.8+.16)*e,(c[2]*.8+.14)*e);LS.push(1.2,5,1.2);const d=sub(l[1],p),q=Math.hypot(...d)||1;for(let j=0;j<3;j++)dir[j]+=d[j]/q*(l[0]-base)*3;}
 for(let k=0;k<2;k++){const l=E[k]||[0,[0,99,0],[0,0,0],0];LP.push(...l[1]);LC.push(...l[2].map(c=>c*l[3]));LS.push(.6,.6,.6);}
 const OC=Array.from(m.OC);if(P.own)for(let k=0;k<3;k++)OC[k]=P.own[k];else for(let k=0;k<9;k+=3)if(OC[k+2]>1.6*OC[k+1]&&OC[k]>1.2*OC[k+1]){OC[k]+=OC[k+2]*.5;OC[k+1]=OC[k]*.4;OC[k+2]=OC[k]*.06;}else if(OC[k]>2*OC[k+1])OC[k+1]=OC[k]*.38;if(!h.me)for(let k=0;k<9;k++)OC[k]*=.45;if(h.open||h.arm)for(let k=0;k<9;k++)OC[k]*=2;
 const u={M:a.M,pos:p,scale:z,OP:m.OP,OC,uB:P.pt.B,uE:P.pt.E,uJ:m.J||Z96,uK:m.K||Z96,uA:m.A||Z96,Cc:m.Cf,LP,LC,LS,seed:h.sd,sd:h.sd,hero:h.me?1:0,lift:h.me?S.W<S.H?1.7:1.15:boss?1.7:.62,hit:h.hit*.6,key:h.me?[1.45,1.40,1.42]:boss?[1.6,1.55,1.55]:[1.35,1.30,1.24],ph:h.ph||1,arm:h.arm,brk,sq:h.sq?1:0};
 const l=Math.hypot(...dir),f=[-.58,.72,.38],x0=cross([0,1,0],f),q=Math.hypot(...x0),x=x0.map(k=>k/q),y=cross(f,x),hh=m.len*z*.72,A=new Float32Array(16),B=new Float32Array(16),tx=a.i%4,ty=a.i>>2&3;[x,y,f].forEach((e,r)=>{const g=r===2?-1:1,w=-dot(e,p);for(let j=0;j<3;j++)A[j*4+r]=g*e[j]/hh;A[12+r]=g*w/hh;});A[15]=B[15]=1;
 for(let c=0;c<4;c++){B[c*4]=A[c*4]/8;B[c*4+1]=A[c*4+1]/8;B[c*4+2]=A[c*4+2]/2;}B[12]+=(tx+.5)/4;B[13]+=(ty+.5)/4;B[14]+=.5;u.SVP=B;u.LVP=A;u.tile=[tx,ty];return u;}
const own=m=>{const gl=S.gl;gl.bindVertexArray(m.vao);const b=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);m.street=gl.createVertexArray();gl.bindVertexArray(m.street);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}return m.street;};   // the models' own arrays also carry the old look's rows per ship
const TOPM=(()=>{const m=new Float32Array(16);m[0]=1/20;m[9]=-1/45;m[6]=-1/60;m[13]=-(35/45);m[14]=.3;m[15]=1;return m;})();   // from above: x -20..20, d -10..80
// shots, pick-ups, beams by instances; top = 1: only their shape from above, for the shadow on the road
function things(X,v,t,top){const gl=S.gl,st=AV.stat,PR=['ball','gem','puck'];let at=0;gl.bindBuffer(gl.ARRAY_BUFFER,S.pb);if(top){for(const k of PR){X.B[k].length=Math.min(X.B[k].length,600-at);for(const r of X.B[k])S.pa.set(r,at++*16);}if(at)gl.bufferSubData(gl.ARRAY_BUFFER,0,S.pa,0,at*16);}else if(AV.bare)return;
 at=0;S.prop({VP:top?TOPM:v.VP,eye:v.eye,T:t,IC:10,FLD:8});for(const k of PR){const n=X.B[k].length;if(n){gl.bindVertexArray(S.pv[k]);gl.bindBuffer(gl.ARRAY_BUFFER,S.pb);for(let i=0;i<4;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,64,at*64+i*16);gl.drawArraysInstanced(gl.TRIANGLES,S.rng[k][0],S.rng[k][1],n);st.draws++;st.tris+=S.rng[k][1]/3*n;}at+=n;}}
// the camera goes after my ship (x, y of the game) on a spring; kick = a hit pushes it for a third of a second
AV.follow=(x,y,dt,sk)=>{const w=clamp((y-GH/2)/(GH/2),-1,1),z=AT+(clamp(x,40,480)-AT)*.6,n=Math.max(1,Math.ceil(dt*120)),h=dt/n;for(let i=0;i<n;i++){S.lean[1]+=(16*(w-S.lean[0])-7.2*S.lean[1])*h;S.lean[0]+=S.lean[1]*h;S.go[1]+=(16*(z-S.go[0])-7.2*S.go[1])*h;S.go[0]+=S.go[1]*h;}return S.v=camera(S.W,S.H,S.lean[0],sk||null,S.go[0]);};
const kick=(t,on)=>{const k=[0,0];if(on)for(const h of S.hits){const a=t-h.t,e=h.id==='me'&&!h.end?1:h.end?.38*Math.min(2,h.power||.5):0;if(!e||a<0||a>.45)continue;const g=on*e*.42*Math.exp(-a*9);k[0]+=g*Math.sin(a*62+h.t);k[1]+=g*Math.cos(a*51+h.t*3);}return k;};
AV.draw=(t,scroll,o={})=>{const{gl,s}=S,P=s.P;if(S.W!==gl.canvas.width||S.H!==gl.canvas.height)targets();const q=STEPS[S.q],A=S.A,ms=S.ms,R=[A.w,A.h],RF=[S.W,S.H],met=scroll*MPS,sc=(met%800+800)%800,st=AV.stat={draws:0,tris:0,passes:0,ships:0};
 const dt=t-S.lt;if(dt<0||dt>.5){S.lean=[0,0];S.go=[AT,0];S.vs=36;}else if(dt>0){const v=(met-S.v0)/dt;if(v>=0&&v<200)S.vs+=(v-S.vs)*Math.min(1,dt*6);}S.lt=t;S.v0=met;
 const me=S.hulls.find(a=>a.me),kk=kick(t,o.shake??1),v=AV.follow(me?(VH-me.y)/U:AT,me?me.x/U:GH/2,dt>0&&dt<=.5?dt:0,[(o.jx||0)*.02+kk[0],(o.jy||0)*.02+kk[1]]);
 S.near=[];for(const l of s.lamps){if(l.p<9)continue;const z=-(((l.d-sc+40)%800+800)%800-40);if(z>-90)S.near.push({x:l.x,y:l.y,z,c:l.c,p:l.p});}
 const bind=(i,x,ar)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(ar?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,x);},to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:S.W,f?f.h:S.H);st.passes++;},full=()=>{gl.bindVertexArray(s.tri);gl.drawArrays(gl.TRIANGLES,0,3);st.draws++;st.tris++;};
 const inst=(va,n,c)=>{gl.bindVertexArray(va);gl.drawArraysInstanced(gl.TRIANGLES,0,n,c);st.draws++;st.tris+=n/3*c;},tri=(m,k)=>{gl.bindVertexArray(m.street||own(m));gl.drawArrays(gl.TRIANGLES,k[0],k[1]);st.draws++;st.tris+=k[1]/3;},rays={rx:v.rt.map(k=>k*v.tx),uy:v.up.map(k=>k*v.ty),fw:v.fw};
 const X=gather(t,o);field(X.D);const L=X.L;st.ships=L.length;st.shots=X.B.ball.length;st.glow=X.n;st.puffs=X.F.length;L.forEach(a=>{a.u=dress(a,X.D);});
 const airU={eye:v.eye,T:t,S_:sc,NZ:0,LM:1,WD:2,CARS:3,MR:4,BL:5,FLD:8,TOP:9,IC:10,dens:has(11)?.0038:0,haze:has(11)?.5:.2,SK:[-.12,.18],VP:v.VP,R,lane:LANES,flip:1};
 const cityDraw=(pr,flip)=>{for(const k of[0,1])if(k?sc>60:1){P[pr]({...airU,flip,off:k*800-sc});inst(s.city,36,s.nBox);}P.car({...airU,flip});inst(s.car,s.nCar,800);};
 for(let i=0;i<11;i++){gl.bindSampler(i,null);bind(i,s.nz);}if(!has(2))bind(0,S.grey);bind(1,s.lm,1);bind(2,s.wd);bind(3,s.cars);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);bind(8,S.ft);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,40,90,gl.RGBA,gl.UNSIGNED_BYTE,S.fld);bind(10,S.it);if(S.idirty){S.idirty=0;gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,S.ia);}
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DITHER);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearDepth(1);
 // the shape of all hulls from above
 gl.disable(gl.DEPTH_TEST);to(S.tp);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const a of L){S.top({...a.u,VP:TOPM,T:t,scale:a.u.scale*1.45});tri(a.m,a.m.solid);}things(X,v,t,1);bind(9,S.tp.t);gl.generateMipmap(gl.TEXTURE_2D);gl.enable(gl.DEPTH_TEST);gl.clearColor(.06,.05,.08,1);
 to(S.mir);bind(4,s.nz);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(q.mir&&has(8))cityDraw('low',-1);if(q.mir&&has(8)&&S.q<2&&L.length){gl.disable(gl.CULL_FACE);bind(7,S.sm);const V=new Float32Array(v.VP);for(let i=4;i<8;i++)V[i]=-V[i];for(const a of L){(a.m.plated?S.plated:S.hull)({...airU,R:[S.mir.w,S.mir.h],SH:7,...a.u,...a.m.look,...a.own,kd:PLATED.KD,VP:V,lift:a.u.lift*1.6,glass:0});tri(a.m,a.m.solid);}}bind(4,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 to(A);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);cityDraw(q.low?'low':'box',1);P.gnd(airU);inst(s.sq,6,1);P.sky({...airU,...rays});gl.depthMask(false);full();gl.disable(gl.DEPTH_TEST);
 to(S.B);bind(6,A.t);S.blur[q.n]({S:6,amt:.26,...rays,eye:v.eye,VP:v.VP,R});full();
 const F={...airU,R:RF,SH:7};gl.enable(gl.DEPTH_TEST);gl.depthMask(true);bind(7,s.nz);gl.bindFramebuffer(gl.FRAMEBUFFER,S.sf);gl.viewport(0,0,TILE*4,TILE*4);gl.clear(gl.DEPTH_BUFFER_BIT);if(q.sh&&has(6)&&L.length){st.passes++;L.forEach((a,i)=>{if(i>=q.sh)return;const[x,y]=a.u.tile;gl.viewport(x*TILE,y*TILE,TILE,TILE);S.shad({...F,...a.u,VP:a.u.LVP});tri(a.m,a.m.solid);});}
 // the ground of the flight, with the depth of the city
 to(ms);gl.depthFunc(gl.ALWAYS);bind(6,S.B.t);const f=glowOf(t);S.veil({S:6,FLD:8,...rays,eye:v.eye,VP:v.VP,hf:HF,calm:.6,lay:has(11)?1:0,fl:[...S.fl.p,f*.55],fc:S.fl.c});full();gl.depthFunc(gl.LEQUAL);
 // rain: behind everything that flies here, so that no hull looks like glass
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);bind(5,S.bl[Math.min(4,S.bl.length-1)].t);P.rain({...F,fw:v.fw,wind:[3,-14,1],shut:1/70});inst(s.rain,6,S.W<S.H?q.rain*.55|0:q.rain);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
 // smoke first: it never hides a hull or a shot
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(X.F.length){const l=X.F.sort((a,b)=>(b[0]-a[0])*v.fw[0]+(b[1]-a[1])*v.fw[1]+(b[2]-a[2])*v.fw[2]).slice(0,q.puff);l.forEach((r,i)=>S.sq.d.set(r,i*12));gl.bindBuffer(gl.ARRAY_BUFFER,S.sq.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.sq.d,0,l.length*12);S.puff({VP:v.VP,rt:v.rt,up:v.up,LB:6,FLD:8});bind(6,S.lb);gl.bindVertexArray(S.sq.a);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,l.length);st.draws++;}
 gl.disable(gl.BLEND);gl.depthMask(true);
 bind(7,S.sm);if(!AV.bare)for(const a of L){(a.m.plated?S.plated:S.hull)({...F,...a.u,...a.m.look,...a.own,kd:PLATED.KD,glass:0});tri(a.m,a.m.solid);}
 things(X,v,t,0);
 // smoke, glass, light
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 for(const a of L)if(a.m.glass[1]&&!a.brk&&!AV.bare){S.hull({...F,...a.u,glass:1});tri(a.m,a.m.glass);}
 const FT=S.flats.slice(0,200);if(FT.length){FT.sort((a,b)=>(a.z||.92)-(b.z||.92));FT.forEach((r,i)=>{const l=Math.hypot(r.dx,r.dy)||1;S.fq.d.set([r.x,r.y,r.dx/l||(r.dy?0:1),r.dy/l||0,r.a,r.b,r.z||.92,ACTORS.ARM.SH[r.s],...r.c,r.k||0,.3,.35,.4,r.al==null?1:r.al],i*16);});gl.bindBuffer(gl.ARRAY_BUFFER,S.fq.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.fq.d,0,FT.length*16);S.flat({VP:v.VP,T:t});gl.bindVertexArray(S.fq.a);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,FT.length);st.draws++;}
 gl.bindBuffer(gl.ARRAY_BUFFER,s.gb);gl.bufferSubData(gl.ARRAY_BUFFER,0,s.ga.subarray(0,X.n*12));gl.blendFunc(gl.ONE,gl.ONE);if(X.n&&!AV.bare){P.glow({...F,VPs:1/v.ty});inst(s.glow,6,X.n);}gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.C.f);gl.blitFramebuffer(0,0,S.W,S.H,0,0,S.W,S.H,gl.COLOR_BUFFER_BIT,gl.NEAREST);bind(5,s.nz);
 let src=S.C;S.bl.forEach((b,i)=>{to(b);bind(6,src.t);P.down({S:6,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendColor(0,0,0,.55);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];to(b);bind(6,a.t);P.up({S:6,px:[1/a.w,1/a.h],k:.62});full();}gl.disable(gl.BLEND);
 to(null);bind(5,has(12)?S.bl[0].t:S.black);bind(6,S.C.t);(has(1)?P.fin:S.raw)({S:6,BL:5,R:RF,T:t,expo:1.06});full();
 st.at=L.filter(a=>!a.brk).map(a=>{const m=v.VP,p=a.p,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[a.a.me?'me':a.a.D?a.a.D.m||'foe':'foe',((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*S.W,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*S.H,a.m.len*a.z*.5/w/v.ty*S.H*.5].map(q=>q.toFixed?+q.toFixed(1):q);});   // where the hulls stand in the picture (qa/avenue-light.js)
 S.hulls=[];S.hits=[];S.shots=[];S.arms=[];
 for(let i=1;i<11;i++)bind(i,null);bind(1,null,1);gl.bindVertexArray(null);gl.useProgram(null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DITHER);gl.depthMask(true);};
// the scene's lanes on the road; its flying cars stay away (a player takes them for enemies)
const LANES=[[1.9,.02,13,.55],[5.35,.02,11,.55],[8.9,.02,6,.45],[-1.9,.02,-12,.55],[-5.35,.02,-10,.55],[-8.9,.02,-6,.45],[7,20,20,-1],[-10,24,-22,-1],[-12,14,16,-1],[10,17,-18,-1]].flat();
window.AVENUE=AV;})();

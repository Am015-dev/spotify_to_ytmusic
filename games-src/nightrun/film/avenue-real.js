// The avenue of ?shot=1 with real surfaces (&real=0 = without them). Called by avenue-game.js: WALL = shader of everything that is a box, world() = what stands out from the house fronts.
// Method after cab-9-chase (rooms behind panes, streaked walls, fire escapes, pipes with clamps) and space-battle (worn edges, plates), both MIT, (c) 2026 Ez Jones, rewritten for the browser.
// All sizes in metres. Colour is only in the light: walls, metal and road are grey, brown and dirty.
(function(){
const R={};
R.STRETCH=[{len:400,rule:'b',a:[1,.36,.09],b:[.10,.40,1],fog:[[.034,.036,.050],[.013,.016,.030]]},{len:400,rule:'b',a:[1,.15,.06],b:[.24,.72,.92],fog:[[.036,.038,.048],[.014,.017,.030]]}];
// ---- boxes. K: kind, seed, strength; X: kind 0 (style, share lit, 0, 0), kind 1 (metal, 1 = round pipe, 2 = slatted, 3 = cloth), 3 sign, 4 screen, 6 tube; ax = the box's own x (the street bends, W.x does not say the side)
R.WALL=`
float lum(vec3 c){return dot(c,vec3(.3,.55,.15));}
// a room in metres behind each pane: lamp under the ceiling, things on the walls, somebody, blinds, curtains, a screen that flickers; most are dark
vec3 roomR(vec2 ci,vec2 f,vec3 dv,vec2 cs,uint sd,float litP,bool off){
 vec3 h=hash32(ci,sd),g=hash32(ci,sd+40u);float on=off?step(hash32(vec2(floor(ci.x/6.),ci.y),sd+77u).x,litP)*step(h.x,.86):step(h.x,litP);
 vec3 lc=mix(mix(vec3(1.,.47,.17),vec3(1.,.74,.43),h.y),mix(vec3(.60,.80,1.),vec3(.84,1.,.93),h.y),step(off?.30:.80,h.z));float pw=.10+2.5*g.x*g.x*g.x;bool tv=h.x>.945&&!off;
 if(tv){on=1.;lc=vec3(.20,.40,1.);pw=.45*(.5+nz(vec2(T*.7,h.y)).x);}
 vec3 bl=vec3(.0);float b=fract(g.z*7.);
 if(on<.5)return vec3(.0035,.0045,.007)*(b>.5&&f.y>1.3-b?5.*step(.3,fract(f.y*22.)):1.);
#if LOW
 return lc*pw*.30;
#endif
 dv.z=max(dv.z,.02);vec3 p=vec3(f*cs,0.),B=vec3(cs,off?7.:4.);vec3 tt=vec3((dv.x>0.?B.x-p.x:-p.x)/(abs(dv.x)<1e-4?1e-4:dv.x),(dv.y>0.?B.y-p.y:-p.y)/(abs(dv.y)<1e-4?1e-4:dv.y),B.z/dv.z);float t=min(tt.x,min(tt.y,tt.z));vec3 q=p+dv*t,lp=vec3(B.x*.5,B.y-.35,1.9);
 vec3 w=mix(vec3(.55,.50,.44),vec3(.35,.42,.46)+.3*g,g.y),c=w;float fall=1./(1.+dot(q-lp,q-lp)*.30);
 if(t==tt.z){vec2 a=q.xy-vec2(B.x*(.25+.5*h.y),1.5);if(abs(a.x)<.45&&abs(a.y)<.32)c=g*.35;if(abs(q.x-B.x*h.z)<.42&&q.y<2.05)c*=.22;if(g.y>.55&&q.y<2.2&&q.x<B.x*.45)c*=.25+.8*hash32(vec2(floor(q.x*9.),floor(q.y*2.6)),sd+9u).x;}
 else if(t==tt.y)c=dv.y>0.?w*.8+step(abs(q.x-lp.x),off?.75:.22)*step(abs(q.z-lp.z),off?.16:.22)*7.:w*vec3(.30,.22,.17);
 c*=fall*1.5;
 float s=1.25/dv.z;vec2 m=p.xy+dv.xy*s;if(s<t&&m.x>0.&&m.x<B.x){if(m.y<.75+.35*step(.5,fract(m.x*.9+h.y)))c=w*.05;if(g.z>.55){vec2 a=m-vec2(B.x*(.2+.6*g.x),0.);if(length((a-vec2(0.,1.62))*vec2(1.15,1.))<.13||(abs(a.x)<.25-.08*smoothstep(1.2,1.5,a.y)&&a.y<1.48))c=vec3(.02,.018,.016);}}
 float side=abs(f.x-.5);
 if(!off&&b<.34)c=mix(c,vec3(.50,.40,.32)*(.55+.45*sin(f.x*95.+3.*sin(f.x*11.)))*.55,step(.10+b*.85,side)*.95);
 else if(b>.52&&f.y>1.42-b)c=mix(c,vec3(.62,.58,.50)*(.35+.65*smoothstep(.0,.6,fract(f.y*24.))),.90-.55*step(.80,fract(f.y*24.)));
 return c*lc*pw;}
// light on a box: the baked light of the street, taken where the face looks; the way it falls comes from its slope, so that every ledge, joint and pipe has a bright and a dark side
vec3 lampL(float side,float d,vec3 n){return wallL(side,d-n.z*1.6,max(W.y+n.y*1.6,.2),.6);}
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;vec3 n=N,c=vec3(0);int k=int(K.x+.5);uint sd=uint(K.y*9973.)+1u;float d=-W.z,side=ax<0.?-1.:1.;bool face=abs(n.x)>.5,flatY=abs(n.y)>.5;
 vec3 tw=face?vec3(0,0,1):vec3(1,0,0);float u=dot(L,tw)+(face?S.z:S.x)*.5,wd=face?S.z:S.x;vec2 wp=flatY?vec2(W.z-S_,W.x):vec2((face?W.z-S_:W.x)+K.y*61.,W.y);float px=max(fwidth(wp.x),fwidth(wp.y)),nearK=1.-smoothstep(.04,.16,px),fineK=1.-smoothstep(.012,.05,px);
 bool far=abs(ax)>46.;
 vec3 g0=lampL(side,d,n);g0=mix(vec3(lum(g0)),g0,.72);float a1=lum(wallL(side,d+2.,W.y,1.)),a2=lum(wallL(side,d-2.,W.y,1.)),b1=lum(wallL(side,d,W.y+2.,1.)),b2=lum(wallL(side,d,max(W.y-2.,.1),1.)),am=a1+a2+b1+b2+.02;
 vec3 Ld=normalize(vec3(-side*.34,(b1-b2)*2.6/am+.10,(a2-a1)*2.6/am));   // where the light on this place comes from
 vec3 sky=amb(W.y)*vec3(.95,1.05,1.12)*(1.25+.45*n.y),low=groundL(d,side*12.,3.)*.22*exp(-W.y*.055)*(1.-.6*n.y),fl=fieldL(W)*exp(-abs(W.y-FH)*.075)*(.25+.75*max(-side*n.x,abs(n.z)*.6));if(far){g0=vec3(0);sky=mix(vec3(.10,.085,.095),vec3(.035,.04,.07),clamp(W.y/120.,0.,1.));low=vec3(0);}
 vec3 bc=col,nb=n,E=vec3(0);float wet=.35,ao=1.,rough=.5,spec=1.;
 float big=fb(wp*.006),mid=fb(wp*.05),fine=nz(wp*.61).z,run=nz(vec2(wp.x*.06,wp.y*.0032)).x*.55+nz(vec2(wp.x*.23,wp.y*.010)).y*.45;
 if(k==0&&!flatY){int st=int(X.x+.5);bool off=st==1||st==2;vec4 q=st==0?vec4(2.9,3.4,.24,.29):st==1?vec4(2.4,3.9,.46,.41):st==2?vec4(3.1,3.8,.47,.27):vec4(2.8,3.6,.25,.33);float rec=st==1?.10:st==3?.55:.34;bool shop=W.y<5.2&&K.z>.5&&!far&&S.y>30.;
  vec2 cs=vec2(wd/max(1.,floor(wd/q.x+.5)),q.y);float yy=shop?W.y:L.y+(K.z>.5&&S.y>30.?-5.2:0.);if(shop){cs=vec2(wd/max(1.,floor(wd/6.4+.5)),5.2);q.zw=vec2(.44,.36);rec=.55;}
  vec2 uv=vec2(u/cs.x,yy/cs.y),ci=floor(uv),f=fract(uv);vec3 ch=hash32(ci,sd+3u);float dn=max(-dot(V,n),.02);vec3 dv=vec3(dot(V,tw),V.y,dn);
  // the wall
  float ht=0.;vec3 jn=vec3(0);
  if(st==0){vec2 b=wp/vec2(.42,.14);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);vec3 bh=hash32(b,5u);float pl=smoothstep(.50,.56,nz(wp*vec2(.013,.011)+K.y).y+.10*fine);   // bricks where the plaster fell off
   vec3 br=mix(vec3(.21,.105,.075),vec3(.16,.13,.115),step(.55,K.y))*(.55+.9*bh.x);float j=max(e.x-.455,(e.y-.40)*.8);br=mix(br,vec3(.15,.14,.13),step(0.,j)*fineK);bc=mix(col*1.15,mix(br,vec3(.17,.10,.08)*.9,1.-nearK),pl);jn+=tw*(fract(b.x)-.5>0.?1.:-1.)*step(.42,e.x)*.5*fineK*pl+vec3(0,1,0)*sign(fract(b.y)-.5)*step(.34,e.y)*.7*fineK*pl;bc*=1.-.5*smoothstep(.05,.0,abs(pl-.5)-.3)*nearK*.6;}
  else{vec2 sz=st==1?cs:vec2(cs.x*.5,cs.y*.5),b=vec2(u,yy)/sz,e=min(fract(b),1.-fract(b))*sz;vec3 bh=hash32(b,sd);bc*=.72+.56*bh.x;float w=max(.018,px*.8),j=1.-smoothstep(w,w*2.2,min(e.x,e.y));bc*=1.-.72*j*min(1.,.03/w+.25);jn+=(tw*(fract(b.x)>.5?1.:-1.)*step(e.x,.05)+vec3(0,1,0)*(fract(b.y)>.5?1.:-1.)*step(e.y,.05))*.8*nearK;nb+=(bh-.5)*.10;if(st==1){rough=.3;spec=1.6;}}
  float crack=smoothstep(.012,.0,abs(nz(wp*.045+K.y).x-.5))*nearK*step(.5,big+.1*mid);bc*=1.-.6*crack;
  bc*=(.42+.85*big)*mix(.30,1.12,smoothstep(.32,.62,run))*(.60+.75*mid)*(.72+.5*fine);
  bc=mix(bc,vec3(.21,.085,.030)*(.4+mid),smoothstep(.58,.74,nz(vec2(wp.x*.13,wp.y*.007)+.3).z)*.7);bc*=mix(.35,1.,smoothstep(-.5,3.5,W.y+2.*mid));
  nb+=jn+(nz(wp*.35).xyz-.5)*vec3(.3,.45,.45)*nearK+(nz(wp*2.3).xyz-.5)*.5*fineK;
  // windows
  vec2 ctr=vec2(.5,shop?.46:.52),e2=abs(f-ctr)-q.zw;bool on=X.y>0.&&(shop||(yy>0.&&L.y<S.y-1.4))&&ch.x<.955;
  vec2 m2=e2*cs;ao*=mix(.62,1.,smoothstep(.0,.5,max(m2.x,m2.y)));
  if(on){vec2 rr=vec2(rec)/cs,f2=f+dv.xy/dv.z*rr;bool open=max(e2.x,e2.y)<0.;
   if(open){vec2 g=abs(f2-ctr)-q.zw;
    if(max(g.x,g.y)<0.||rec<.13){f2=rec<.13?f:f2;vec2 pf=(f2-ctr)/(2.*q.zw)+.5;bool shut=shop?ch.y<.28:ch.y<.07;
     vec3 dn3=normalize(n+vec3((nz(f2*vec2(.9,.12)+ci*.37+vec2(0,T*.02)).xyz-.5)*.12)+(hash32(ci,sd+8u)-.5)*.035);vec3 w;
     if(shut){float s=fract(f2.y*cs.y/.11);bc=vec3(.17,.165,.16)*(.5+.6*mid)*mix(vec3(1),vec3(1.1,.55,.30),smoothstep(.45,.65,nz(wp*vec2(.2,.05)).y));if(shop){float gr=nz(vec2(pf.x*.21+ch.z,pf.y*.09)).x;bc=mix(bc,mix(vec3(.30,.06,.05),vec3(.06,.13,.26),step(.5,ch.z)),smoothstep(.05,.0,abs(gr-.5)-.012)*.8);}nb=normalize(n+vec3(0,(s-.5)*1.5,0));ao=.75;}
     else{w=roomR(ci,pf,dv,2.*q.zw*cs,sd,shop?.80:X.y,off)*(shop?1.5:1.);if(shop){float sh=fract(pf.y*6.);if(pf.y<.62)w*=mix(.25+1.5*hash32(vec2(floor(pf.x*22.),floor(pf.y*6.)),sd+uint(int(ci.x)+50)).x,.25,step(.86,sh));}
      float mu=shop?min(abs(pf.x-.36),abs(pf.x-.66)):st==0?min(abs(pf.x-.5),abs(pf.y-.62)*1.4):st==1?min(abs(pf.x-.02),abs(pf.y-.20)):abs(pf.x-.5);float fw=smoothstep(.030,.018,mu);
      float dirt=fb(f2*.21+ci*.13+K.y*7.),rim=min(pf.x,min(1.-pf.x,min(pf.y,1.-pf.y)*1.3));w*=mix(.25,1.,smoothstep(.22,.58,dirt+rim*.5));
      vec3 r=reflect(V,dn3);float hit=max(34./max(abs(r.x),.08),1.),ry=W.y+r.y*hit,rd=d-r.z*hit;vec3 rf=hazeC(max(ry,0.),d)*.8+(face&&!far?wallL(-side,rd,max(ry,1.),2.)*.30:vec3(0));vec2 wg=vec2(rd+S_,ry)/vec2(3.,3.5);vec3 hh=hash32(wg,31u);if(face&&ry<70.&&ry>0.)rf+=step(hh.x,.24)*step(abs(fract(wg.x)-.5),.28)*step(abs(fract(wg.y)-.5),.27)*mix(vec3(1.,.58,.28),vec3(.7,.88,1.),step(.7,hh.y))*.5;
      vec3 r0=n;float gl=pow(max(dot(r,Ld),0.),40.);w+=(rf+g0*gl*3.)*(.05+.95*pow(1.-dn,4.))*(st==1?1.7:1.2)+vec3(.010,.012,.016)*lum(g0);w=mix(w,vec3(.018,.017,.016)*(.3+lum(g0)),fw);c=fog(w+(fl*.03),W,dist);o=vec4(min(c,vec3(30)),dist);return;}}
    else{bc*=g.y>0.&&f2.y<ctr.y?1.7:.55;nb=g.x>0.?tw*(f2.x>ctr.x?-1.:1.):vec3(0,f2.y<ctr.y?1.:-1.,0);g0*=.75;ao=.8;}}
   else{ // frame, sill with a wet edge, dirt that runs down under it, dark under the lintel
    if(st!=1&&m2.x<.14&&f.y<ctr.y&&m2.y<.16){bc=col*1.5*(.6+.6*fine);nb=normalize(n+vec3(0,m2.y<.07?1.6:-.8,0));ao=1.;}
    else if(m2.x<.09&&m2.y<.09&&st!=1){bc*=.55;}
    if(f.y<ctr.y&&m2.x<.05&&m2.y>.15)bc*=mix(1.,.38,smoothstep(.42,.70,nz(vec2(wp.x*.55,ci.y*.31)).x)*exp(-(m2.y-.15)*1.1));}}
  ao*=mix(.45,1.,smoothstep(.0,1.8,S.y-L.y))*mix(.6,1.,smoothstep(.0,.9,min(u,wd-u)));}
 else if(k==2){vec3 a=abs(L-vec3(0,S.y*.5,0))/max(S*.5,vec3(.01));float e=face?max(a.y,a.z):flatY?max(a.x,a.z):max(a.x,a.y);E=mix(mix(col,vec3(1.),.55)*K.z*1.5,col*K.z*.45,smoothstep(.25,.95,e));}
 else if(k==3){bool txt=X.y>.5?abs(n.z)>.5:face;vec2 f=vec2(u/wd,L.y/S.y);if(X.y<.5&&n.x>0.)f.x=1.-f.x;else if(X.y>.5&&n.z<0.)f.x=1.-f.x;bc=vec3(.075,.072,.070);
  if(txt){vec2 g=X.y>.5?vec2((X.x+clamp(f.x,.01,.99))*113./2048.,(1024.+(1.-f.y)*143.*X.w)/2048.):vec2((mod(X.x,4.)+f.x)*.25,(floor(X.x/4.)+1.-f.y)*200./2048.);vec2 t=texture(WD,g).rg;vec3 lh=hash32(vec2(X.y>.5?floor(f.y*X.w):floor(f.x*6.),3.),sd);
   vec2 e=min(f,1.-f)*vec2(wd,S.y);float ed=min(e.x,e.y),dirt=mix(.30,1.,smoothstep(.30,.60,run+.12*fine))*(.65+.6*mid),bad=lh.x<.13?.05:lh.x>.95?.3+.7*step(.45,nz(vec2(T*.9,lh.y)).x):1.;
   if(X.z>.5){float tb=.60+.40*pow(abs(sin(f.y*S.y*3.1416/.62)),.5);E=mix(mix(col,vec3(1.),.10)*K.z*.80*tb,vec3(.02),smoothstep(.35,.65,t.r))*dirt*mix(1.,.12,step(lh.z,.10));if(ed<.09){E*=.03;bc=vec3(.10);nb=n;}}   // box of dirty plastic, tubes behind it seen as bands, one dead
   else{float o2=smoothstep(.20,.45,t.r)*(1.-smoothstep(.62,.86,t.g)),wall=t.g;bc=mix(vec3(.05,.05,.052),vec3(.16,.15,.14),smoothstep(.4,.7,t.r))*(.5+.7*mid);E=(mix(col,vec3(1.),.55*o2)*o2*K.z*2.1+col*wall*K.z*.16)*bad*(.8+.3*dirt);float fr=smoothstep(.030+px,.010,abs(ed-.13));E+=mix(col,vec3(1.),.35)*fr*K.z*.9*step(.12,hash32(vec2(floor(f.y*S.y/1.4),face?1.:2.),sd).x)*step(K.y,.62);}}   // glass tubes round each letter, some dead, a frame that is broken here and there
  else{vec2 b=vec2(u,L.y)/.6;bc*=(.6+.8*mid)*(max(abs(fract(b.x)-.5),abs(fract(b.y)-.5))>.47?.5:1.);bc=mix(bc,vec3(.20,.08,.03),smoothstep(.5,.7,run)*.6);E=col*(X.z>.5?.05:.012);}}
 else if(k==4){vec2 z=vec2(u/wd,L.y/S.y),pc=(z-.5)*vec2(wd/S.y,1.);if(n.x>0.)pc.x=-pc.x;vec3 c2=mix(col.brg,vec3(.6),.5);int m=int(K.y*3.);float r=length(pc);
  if(m==0){vec2 e=pc*vec2(1.,1.4);float lid=.30-.55*pc.x*pc.x;E=col*.16;if(abs(pc.y)<lid){E=vec3(.72,.74,.76)*(.6+.5*z.y);if(r<.25)E=col*(.35+.9*nz(vec2(atan(pc.y,pc.x)*.6,r)).y);if(r<.11)E=vec3(.01);if(length(pc-vec2(.07,.08))<.03)E=vec3(1.4);}}
  else if(m==1){float a=nz(pc*.23+vec2(T*.010,0.)).x;E=mix(col*.10,mix(col,vec3(1.),.35)*.9,smoothstep(.42,.66,a+.25*pc.y));E*=1.-.8*smoothstep(.15,.13,length((pc-vec2(.2,-.12))*vec2(1.,.8)))*1.;if(pc.y<-.28)E=vec3(.7)*step(.35,hash32(vec2(floor(pc.x*13.),floor(pc.y*16.)),sd).x)*step(.25,fract(pc.y*16.));}
  else{float s=length(pc-vec2(0,.05));E=mix(col*.20,c2*.5,z.y);E=mix(E,vec3(1.3,1.05,.7),smoothstep(.27,.26,s));if(z.y<.30)E=mix(vec3(.01),col*.6,step(.9,fract(.35/(.34-z.y)+T*.4)));}
  vec2 p2=vec2(u,L.y),px2=abs(fract(p2/.16)-.5);E*=mix(1.,1.7*step(max(px2.x,px2.y),.36),1.-smoothstep(.04,.10,px));vec2 md=p2/1.25;vec3 mh=hash32(md,sd);E*=.8+.3*mh.x;if(mh.y<.035)E*=.03;E*=smoothstep(.0,.03,min(fract(md.x),fract(md.y)))*.35+.65;   // panels of 1.25 m, one is dead
  vec2 e=min(p2,vec2(wd,S.y)-p2);if(min(e.x,e.y)<.22||!face){E=vec3(0);bc=vec3(.05);}E*=K.z;}
 else if(k==6){vec3 a=(L-vec3(0,S.y*.5,0))/max(S,vec3(.01));bool up=S.y>max(S.x,S.z);float al=up?W.y:S.z>S.x?W.z-S_:W.x,ac=up?(face?a.z:a.x):flatY?(S.z>S.x?a.x:a.z):a.y,sg=al/2.4,sf=fract(sg);vec3 hh=hash32(vec2(floor(sg),K.y*91.),6u);
  float on=hh.x<.13?.0:hh.x>.95?step(.4,nz(vec2(T*1.1,hh.y)).x):1.,gp=smoothstep(.03,.045,sf)*smoothstep(.97,.955,sf);bc=vec3(.09)*(.5+mid);E=mix(col,vec3(1.),.45)*K.z*1.9*smoothstep(.17,.10,abs(ac))*on*gp+col*K.z*.13*on;}   // glass tube of 2.4 m in a tray, holders between, some dead
 else if(!flatY||k!=0){ // ledges, pipes, vents, balconies, posts
  int sh=int(X.y+.5);vec3 e3=S*.5-abs(L-vec3(0,S.y*.5,0));float e=face?min(e3.y,e3.z):flatY?min(e3.x,e3.z):min(e3.x,e3.y);
  if(sh==1){vec3 r=(L-vec3(0,S.y*.5,0))/max(S,vec3(.001));int ax3=S.y>max(S.x,S.z)?1:S.z>S.x?2:0;r[ax3]=0.;nb=normalize(r+n*.25);float al=ax3==1?W.y:ax3==2?W.z-S_:W.x,j=abs(fract(al/3.)-.5);bc*=j>.475?.45:1.;if(j>.44&&j<.475)bc*=1.35;}
  else if(sh==2){float s=fract((flatY?u:L.y)/.13);nb=normalize(n+vec3(0,(s-.45)*1.7*nearK,0));bc*=mix(1.,.35+.9*s,nearK);}
  else if(sh==3){E+=col*(g0*.9+vec3(.10,.07,.05)*step(W.y,5.))*.8;nb+=vec3(0,0,sin(wp.x*7.)*.3);}
  float ed=smoothstep(.035+px,.008,e)*min(1.,.05/px);bc*=(.40+1.*mid)*mix(.42,1.1,smoothstep(.34,.60,run))*(.7+.55*fine);bc=mix(bc,mix(vec3(.10,.035,.014),vec3(.33,.125,.040),mid),smoothstep(.50,.66,nz(wp*vec2(.19,.06)+K.y*3.).y+.12*(fine-.5))*(X.x>.5?.85:.35));bc=mix(bc,vec3(.36,.35,.33),ed*(.35+.4*mid)*step(.42,fine+.2*mid));
  rough=X.x>.5?.35:.6;spec=X.x>.5?1.9:.8;nb+=(nz(wp*.9).xyz-.5)*.25*nearK;ao*=n.y<-.5?.45:1.;}
 nb=normalize(nb);float di=max(dot(nb,Ld),0.)/max(dot(n,Ld),.30);di=mix(1.,min(di,2.6),.80);if(flatY||!face)di=mix(1.,max(dot(nb,n),0.),.6);
 vec3 lit=g0*(face?1.:.8)*di*1.45+sky*(.55+.6*max(nb.y,0.)+.25*abs(n.x))+low+fl*(.6+.8*max(dot(nb,normalize(vec3(-side,.15,.25))),0.));
 vec3 r=reflect(V,nb);float dn2=max(-dot(V,nb),.03),F=.04+.96*pow(1.-dn2,5.);if(n.y>.5)F=F*1.5+.06*smoothstep(.4,.6,mid);
 vec3 mir=(hazeC(W.y+r.y*30.,d-r.z*20.)*.55+(far?vec3(0):wallL(-side,d-r.z*20.,max(W.y+9.*r.y,.5),2.5)*.42))*(.35+.9*mid);
 c=bc*lit*ao*1.9+mir*F*spec*ao+(g0*pow(max(dot(r,Ld),0.),mix(34.,8.,rough))*.38+fl*pow(max(dot(r,normalize(vec3(-side,0.,-.2))),0.),12.)*.35)*spec*wet*ao*(.4+mid)+E;
#if LOW
 if(W.y<.02)discard;
#endif
 o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;
// the end of the street: a mast tower far off in the haze, a few windows, three red lamps for planes; the air glows a little in the colour of the stretch
R.END=` {float z=max(-r.z,.05),x=abs(r.x/z-BD*324.),y=r.y/z,fa=smoothstep(230.,380.,a.a);if(r.z<0.){vec3 hz=mix(gA,vec3(.8,.85,1.),.55);c+=hz*.085*exp(-length(vec2(x*.8,y))*5.)*smoothstep(60.,380.,a.a);
  float w=y<.13?.034:y<.21?.026:y<.27?.016:.0022,tw=smoothstep(w+.0015,w,x)*step(-.02,y)*step(y,.345)*fa;c=mix(c,c*.42+vec3(.006,.007,.012),tw*.85);vec2 g=vec2(r.x/z-BD*324.,y)*vec2(210.,150.);vec2 q=floor(g);float h=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);c+=tw*step(y,.26)*step(.80,h)*step(.3,fract(g.x))*step(.35,fract(g.y))*mix(vec3(1.,.6,.3),vec3(.7,.88,1.),step(.93,h))*.35;
  for(int i=0;i<3;i++){float e=length(vec2(x,y-(i==0?.345:i==1?.272:.21)));c+=vec3(1.,.05,.03)*fa*(3.*exp(-e*900.)+.35*exp(-e*130.));}}}`;
// text = the shader of the still scene with fields and air already put in; everything behind the tools is ours
R.boxF=(text,HF)=>{const i=text.indexOf('// a room behind each window');if(i<0)throw Error('avenue-real: text not found');return text.slice(0,i).replace('flat in vec4 K,X;','flat in vec4 K,X;flat in float ax;')+R.WALL.replace(/FH/g,HF.toFixed(1));};
R.boxV=t=>t.replace('flat out vec4 K,X;','flat out vec4 K,X;flat out float ax;').replace('{L=vec3','{ax=A.x;L=vec3');

/* ---- what stands out from the house fronts: near = the small things, drawn only close by; big = the rest. Nothing reaches nearer than 14.4 m to the middle below the eye: no foe can be hidden ---- */
const fr=x=>x-Math.floor(x),hsh=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453);
R.world=(wd,HF,stretch)=>{const o=[],nr=[],W=17,b=wd.box;let q=0,to=nr;const r=()=>hsh(++q*.731,57),rr=(a,b)=>a+(b-a)*r();
 const box=(x,y,d,k,sx,sy,sd,c,kk=0,p=[0,0,0,0])=>to.push(x,y,d,k,sx,sy,sd,r(),c[0],c[1],c[2],kk,...p),MET=[.13,.135,.14],DK=[.055,.056,.06],RST=[.17,.13,.11],CON=[.26,.25,.235],ONE=[1,0,0,0],PIPE=[1,1,0,0],SLAT=[1,2,0,0];
 const lamp=(x,y,d,c,p)=>wd.lamps.push({x,y,d,c,p});
 const houses=[],warm=[1,.66,.34],cold=[.66,.84,1];
 for(let i=0;i<b.length;i+=16){const k=b[i+3],x=b[i],ax=Math.abs(x),y=b[i+1],v=Array.from(b.slice(i,i+16)),h=hsh(i,9);
  if(k===3){if(h<.30)continue;if(ax<17){const up=v[13]>.5,f=up?Math.min(1.3,v[4])*(.62+.38*hsh(i,2))/v[4]:.80;if(up){v[4]*=f;v[5]*=f;v[6]=.34;v[0]=Math.sign(x)*(W-v[4]/2-.45);}else{v[5]*=f;v[6]*=f;}v[11]*=.80;}}
  if(k===6){if(h<.45&&ax<18)continue;v[4]=v[6]=Math.min(.24,v[4]);v[11]=3.6;}
  if(k===4){v[7]=hsh(i,4);v[11]*=.8;}
  if(k===1&&ax>12.3&&ax<15.7&&y===0&&v[5]<1.9&&h<.5)continue;
  if(k===0){v[13]=ax<46?[.10,.20,.30,.16][i/16&3]+.10*hsh(i,3):.14;if(ax<46&&v[1]===0)houses.push(v);v[8]=v[8]*.55+.10;v[9]=v[9]*.55+.095;v[10]=v[10]*.55+.088;}
  o.push(...v);}
 for(const v of houses){const s=Math.sign(v[0]),d0=v[2]-v[6]/2,w=v[6],h=v[5],st=v[12],F=st===1?3.9:st===2?3.8:st===3?3.6:3.4,top=Math.min(h-3,46),at=(x,y,d,k,sx,sy,sd,c,kk,p)=>box(s*(W-x),y,d,k,sx,sy,sd,c,kk,p),nw=Math.max(1,Math.floor(w/2.9+.5)),cw=w/nw,col=[v[8],v[9],v[10]],nf=Math.floor((top-5.2)/F),wall=col.map(c=>c*.9);
  // large: a bay or a shaft of 1.2 to 2.4 m, sometimes a box of rooms hung on the front
  to=o;const bays=[];if(w>15)for(let j=0;j<(w>24?2:1);j++){const bw=rr(4.5,7.5),z=d0+w*(j+.5)/(w>24?2:1)+rr(-2,2),dp=rr(1.1,2.4),y0=5.8+F*Math.floor(rr(0,2)),bh=Math.min(F*Math.floor(rr(3,9)),h-y0-2);if(bh<6)continue;bays.push([z-bw/2,z+bw/2]);at(dp/2-.1,y0,z,0,dp+.2,bh,bw,wall,0,[r()<.5?st:3,v[13]*1.6,0,0]);at(dp/2,y0-.35,z,1,dp+.35,.35,bw+.3,CON);at(dp/2,y0+bh,z,1,dp+.45,.30,bw+.4,CON);to=nr;for(const e of[-1,1])at(dp-.05,y0+.3,z+e*bw*.30,1,.10,.18,.5,DK,0,ONE);at(dp*.6,y0-.6,z,1,.12,.25,bw*.8,DK,0,PIPE);to=o;}
  const free=z=>!bays.some(b=>z>b[0]-.9&&z<b[1]+.9);
  if(r()<.8){const z=d0+rr(1.5,w-1.5);if(free(z)){const g=rr(.7,1.25),y1=rr(top*.6,top);at(g/2+.15,5.7,z,1,g,y1-5.7,g*1.15,MET,0,[1,0,0,0]);to=nr;for(let y=7;y<y1;y+=3.1)at(g/2+.15,y,z,1,g+.16,.18,g*1.15+.16,DK,0,ONE);at(g/2+.15,y1,z,1,g+.5,.55,g+.5,MET,0,SLAT);}}   // air shaft
  to=nr;
  // every window has a chance: machine with fan and drip, hood, box with plants, shutter, dish, small balcony
  for(let f=0;f<nf;f++)for(let i=0;i<nw;i++){const z=d0+w-(i+.5)*cw,y=5.2+f*F,t=r();if(!free(z))continue;
   if(t<.15&&st!==1){const e=rr(-.4,.4);at(.36,y+.55,z+e,1,.72,.62,.95,[.30,.29,.27]);at(.735,y+.62,z+e-.12,1,.05,.48,.55,DK,0,SLAT);at(.3,y+.42,z+e,1,.6,.07,1.05,DK,0,ONE);}
   else if(t<.23&&st!==1){at(.55,y+.5,z,1,1.1,.12,cw*.92,CON);for(const e of[0,1])at(1.07,y+1.05+e*-.35,z,1,.05,.05,cw*.92,DK,0,ONE);for(let e=-3;e<=3;e++)at(1.07,y+.6,z+e*cw*.145,1,.035,.5,.035,DK,0,ONE);if(r()<.5)at(.6,y+.62,z+rr(-.6,.6),1,.5,rr(.4,.9),.5,[.20,.12,.08]);}
   else if(t<.29)at(.28,y+.75,z,1,.55,.30,1.5,r()<.5?[.16,.09,.05]:[.05,.09,.04]);
   else if(t<.33){at(.45,y+2.0,z+cw*.35,1,.06,.62,.62,[.42,.42,.40]);at(.2,y+2.2,z+cw*.35,1,.45,.06,.06,DK,0,ONE);}
   else if(t<.37&&st===0){at(.5,y+2.75,z,1,1.0,.08,1.7,[.24,.07,.05],0,[0,3,0,0]);}}
  // fire escape: landings, rails, posts, ladders on the slant
  if((st===0||st===3)&&r()<.75&&w>13){const z=d0+rr(4,w-4);if(free(z)&&free(z+2)&&free(z-2)){for(let f=1;f<nf;f++){const y=5.2+f*F;at(.68,y,z,1,1.25,.07,4.6,RST,0,ONE);for(const e of[.5,1])at(1.27,y+e,z,1,.045,.045,4.6,RST,0,ONE);for(let e=0;e<=6;e++)at(1.27,y,z-2.25+e*.75,1,.035,1,.035,RST,0,ONE);const g=f&1?1:-1;for(let e=1;e<8;e++)at(.62,y+F*e/8,z+g*(-1.5+3*e/8),1,.55,.045,.24,RST,0,ONE);}for(const e of[-2.25,2.25])at(1.27,5.2,z+e,1,.06,nf*F,.06,RST,0,ONE);}}
  // pipes and cables, clamps on the way, elbows
  for(let j=0,n=2+Math.floor(r()*4);j<n;j++){const z=d0+Math.round(rr(0,nw))*cw+rr(-.12,.12);if(z<d0+.2||z>d0+w-.2||!free(z))continue;const g=[.07,.12,.18,.30][Math.floor(r()*4)],y1=rr(top*.45,top),c=r()<.5?RST:MET;at(g*.5+.08,3.2,z,1,g,y1-3.2,g,c,0,PIPE);for(let y=5;y<y1;y+=3.4)at(g*.5+.05,y,z,1,g+.10,.09,g*1.7,DK,0,ONE);if(r()<.6)at(g*.5+.08,y1,z+1.1,1,g,g,2.3,c,0,PIPE);}
  for(let j=0;j<2;j++){const y=5.2+F*Math.floor(rr(1,nf))-.28,l=rr(.4,.9)*w;at(.16,y,d0+rr(l/2,w-l/2),1,.10,.10,l,DK,0,PIPE);at(.10,y+.16,d0+rr(l/2,w-l/2),1,.06,.06,l,[.03,.03,.035],0,PIPE);}
  for(let j=0;j<5;j++){const z=d0+rr(1,w-1),y=5.2+F*Math.floor(rr(0,nf))+.1;if(free(z))at(.10,y,z,1,.20,.55,.7,r()<.5?MET:[.24,.20,.12],0,r()<.6?SLAT:ONE);}   // vents, meters
  // small lamps with a hood over the ledge: they pass by and rake over everything that stands out
  for(let z=d0+3;z<d0+w-2;z+=rr(7,13)){const y=HF+rr(-2.5,3.2),c=r()<.6?warm:cold;if(!free(z))continue;at(.45,y+.16,z,1,.9,.08,.10,DK,0,ONE);at(.92,y+.05,z,1,.42,.16,.42,DK,0,ONE);at(.92,y-.05,z,2,.24,.10,.24,c,9);if(r()<.8)lamp(s*(W-1.1),y-.3,z,c,16);}}
 // over the street: girders of lattice, wires that sag, clear of the eye
 for(let i=0,d=24;d<780;i++,d+=33){const k=i%6,y=26+9*hsh(i,1);if(k===1||k===3)continue;to=o;if(k===0){box(0,y,d,1,34,2.6,4.4,CON,0,ONE);box(0,y+2.6,d,1,34,.35,5.2,MET,0,ONE);box(0,y-.3,d,1,34,.3,1.2,MET,0,ONE);to=nr;for(let x=-14;x<=14;x+=4){box(x,y-.35,d-1.9,1,1.3,.14,.3,DK,0,ONE);box(x,y-.42,d-1.9,2,1.1,.07,.16,cold,7);}for(let x=-16;x<=16;x+=2)box(x,y+3,d-2.3,1,.05,1.1,.05,DK,0,ONE);box(0,y+4,d-2.3,1,34,.06,.06,DK,0,ONE);box(0,y-.75,d+.9,1,34,.3,.3,RST,0,PIPE);}
  else if(k===4){for(const e of[0,2.2]){box(0,y+e,d,1,34,.22,.30,MET,0,ONE);box(0,y+e,d+1.6,1,34,.22,.30,MET,0,ONE);}to=nr;for(let x=-16;x<16;x+=2.2)for(const e of[0,1.6])box(x,y,d+e,1,.10,2.3,.12,RST,0,ONE);}
  else{to=nr;for(let j=0;j<4;j++)for(let x=-6;x<6;x++){const f=q=>((q/6)**2-1)*(1.2+.5*j);box((x+.5)*17/6,y+j*.9+(f(x)+f(x+1))/2,d+j*1.9,1,17/6+.05,.06,.06,[.025,.025,.03],0,PIPE);}}}
 to=o;for(let i=0,d=60;d<770;i++,d+=52){const s=hsh(i,11)<.5?-1:1,sd=16+14*hsh(i,12),w=5+5*hsh(i,13),y=27+9*hsh(i,14),t=9+16*hsh(i,15);if(d%100<8||hsh(i,16)<.25)continue;box(s*(17-w/2),y,d,0,w,t,sd,[.17,.165,.16],0,[1+Math.floor(hsh(i,17)*2),.24,0,0]);box(s*(17-w/2),y-.5,d,1,w+.5,.5,sd+.5,CON);for(let j=0;j<4;j++)box(s*(17-w/2),y-.9,d+(j-1.5)*sd/4,1,w,.4,.35,MET,0,ONE);}
 for(let i=0,d=40;d<780;i++,d+=88){const s=i%2?1:-1,sd=13+5*hsh(i,4);if(d%100+sd/2>94||d%100<sd/2+6)continue;const y=14+4*hsh(i,2),t=7+3*hsh(i,5);box(s*16.5,y,d,4,.5,t,sd,[1,1,1],.9);lamp(s*14.6,y+t/2,d-3,'S',90);lamp(s*14.6,y+t/2,d+3,'S',90);to=nr;for(let e=0;e<5;e++)box(s*16.75,y-.6,d+(e-2)*sd/5,1,.5,t+1.2,.16,DK,0,ONE);box(s*16.1,y-.75,d,1,1.4,.08,sd,DK,0,ONE);to=o;}
 // light: two colours a stretch for signs, tubes and screens; lamps and windows stay the white of real lamps, warm or cold
 const two=(c,d)=>{const z=stretch(d);return hsh(Math.round(d*3),7)<.62?z[z.rule]:z[z.rule==='a'?'b':'a'];};
 for(let i=0;i<o.length;i+=16){const k=o[i+3];if(k===3||k===4||k===6){const c=two(0,o[i+2]);o[i+8]=c[0];o[i+9]=c[1];o[i+10]=c[2];}else if(k===2&&Math.abs(o[i])>9){const c=hsh(i,8)<.5?warm:cold;o[i+8]=c[0];o[i+9]=c[1];o[i+10]=c[2];}}
 for(const l of wd.lamps)if(l.c==='S')l.c=two(0,l.d);else if(l.c!==warm&&l.c!==cold)l.c=l.y<3?(hsh(l.d,3)<.55?warm:cold):l.p>=70?(hsh(l.d,5)<.45?warm:cold):two(l.c,l.d);
 R.bins=[];const sorted=a=>{const n=a.length/16,id=Array.from({length:n},(_,i)=>i).sort((x,y)=>a[x*16+2]-a[y*16+2]),v=new Float32Array(a.length);id.forEach((i,j)=>{for(let c=0;c<16;c++)v[j*16+c]=a[i*16+c];});return{v,n,reach:0};};
 R.near=sorted(nr);const B=sorted(o);R.big=B;wd.box=B.v;wd.n=B.n;return wd;};
// from the first to the last box that stands between d0 and d1 (sorted by the way along the street)
R.range=(l,d0,d1)=>{const f=d=>{let a=0,b=l.n;while(a<b){const m=a+b>>1;l.v[m*16+2]<d?a=m+1:b=m;}return a;};const a=f(d0);return[a,f(d1)-a];};
window.AVREAL=R;})();

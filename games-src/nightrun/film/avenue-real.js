// The avenue of ?shot=1 with real surfaces (&real=0 = without them). Called by avenue-game.js: WALL = shader of everything that is a box, world() = what stands out from the house fronts.
// Method after cab-9-chase (rooms behind panes, streaked walls, fire escapes, pipes with clamps) and space-battle (worn edges, plates), both MIT, (c) 2026 Ez Jones, rewritten for the browser.
// All sizes in metres. Colour is only in the light: walls, metal and road are grey, brown and dirty.
(function(){
const R={};
R.STRETCH=[{len:400,rule:'b',a:[1,.36,.09],b:[.10,.40,1],fog:[[.062,.060,.080],[.026,.027,.046]]},{len:400,rule:'b',a:[1,.15,.06],b:[.09,.50,.80],fog:[[.066,.059,.074],[.028,.026,.042]]}];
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
 vec3 g0=lampL(side,d,n);g0=mix(vec3(lum(g0))*vec3(.97,.98,1.08),g0,.62);float a1=lum(wallL(side,d+2.,W.y,1.)),a2=lum(wallL(side,d-2.,W.y,1.)),b1=lum(wallL(side,d,W.y+2.,1.)),b2=lum(wallL(side,d,max(W.y-2.,.1),1.)),am=a1+a2+b1+b2+.02;
 vec3 Ld=normalize(vec3(-side*.34,(b1-b2)*2.6/am+.10,(a2-a1)*2.6/am));   // where the light on this place comes from
 vec3 sky=amb(W.y)*vec3(.95,1.05,1.12)*(1.25+.45*n.y),low=groundL(d,side*12.,3.)*.22*exp(-W.y*.055)*(1.-.6*n.y),fl=fieldL(W)*1.9*exp(-abs(W.y-FH)*.085)*(.25+.75*max(-side*n.x,abs(n.z)*.6));if(far){g0=vec3(0);sky=mix(vec3(.10,.085,.095),vec3(.035,.04,.07),clamp(W.y/120.,0.,1.));low=vec3(0);}
 float f1=lum(fieldL(W-vec3(0,0,2.5))),f2=lum(fieldL(W+vec3(0,0,2.5))),fz=(f2-f1)/(f1+f2+.05);
 vec3 bc=col,nb=n,E=vec3(0);float wet=.35,ao=1.,rough=.5,spec=1.;
 if(k==4||k==2)bc=vec3(.02);float big=fb(wp*.006),mid=fb(wp*.05),fine=nz(wp*.61).z,run=nz(vec2(wp.x*.06,wp.y*.0032)).x*.55+nz(vec2(wp.x*.23,wp.y*.010)).y*.45;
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
      vec3 r0=n;float gl=pow(max(dot(r,Ld),0.),40.);w+=(rf+g0*gl*3.)*(.05+.95*pow(1.-dn,4.))*(st==1?1.7:1.2)+vec3(.010,.012,.016)*lum(g0);w=mix(w,vec3(.018,.017,.016)*(.3+lum(g0)),fw)*(1.+3.2*smoothstep(70.,330.,dist));c=fog(w+(fl*.03),W,dist);o=vec4(min(c,vec3(30)),dist);return;}}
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
   if(X.z>.5){float tb=.60+.40*pow(abs(sin(f.y*S.y*3.1416/.62)),.5);E=mix(mix(col,vec3(1.),.03)*K.z*.60*tb,vec3(.02),smoothstep(.35,.65,t.r))*dirt*mix(1.,.12,step(lh.z,.10));if(ed<.09){E*=.03;bc=vec3(.10);nb=n;}}   // box of dirty plastic, tubes behind it seen as bands, one dead
   else{float o2=smoothstep(.20,.45,t.r)*(1.-smoothstep(.62,.86,t.g)),wall=t.g;bc=mix(vec3(.05,.05,.052),vec3(.16,.15,.14),smoothstep(.4,.7,t.r))*(.5+.7*mid);E=(mix(col,vec3(1.),.20*o2)*o2*K.z*2.6+col*wall*K.z*.22)*bad*(.8+.3*dirt);float fr=smoothstep(.030+px,.010,abs(ed-.13));E+=mix(col,vec3(1.),.12)*fr*K.z*.9*step(.12,hash32(vec2(floor(f.y*S.y/1.4),face?1.:2.),sd).x)*step(K.y,.62);}}   // glass tubes round each letter, some dead, a frame that is broken here and there
  else{vec2 b=vec2(u,L.y)/.6;bc*=(.6+.8*mid)*(max(abs(fract(b.x)-.5),abs(fract(b.y)-.5))>.47?.5:1.);bc=mix(bc,vec3(.20,.08,.03),smoothstep(.5,.7,run)*.6);E=col*(X.z>.5?.05:.012);}}
 else if(k==4){vec2 z=vec2(u/wd,L.y/S.y),pc=(z-.5)*vec2(wd/S.y,1.);if(n.x>0.)pc.x=-pc.x;vec3 c2=mix(col.brg,vec3(.6),.5);int m=int(K.y*3.);float r=length(pc);
  if(m==0){vec2 e=pc*vec2(1.,1.4);float lid=.30-.55*pc.x*pc.x;E=col*.16;if(abs(pc.y)<lid){E=mix(col,vec3(.8),.35)*.42*(.5+.6*z.y);if(r<.25)E=col*(.35+.9*nz(vec2(atan(pc.y,pc.x)*.6,r)).y);if(r<.11)E=vec3(.01);if(length(pc-vec2(.07,.08))<.03)E=vec3(1.4);}}
  else if(m==1){float a=nz(pc*.23+vec2(T*.010,0.)).x;E=mix(col*.10,mix(col,vec3(1.),.18)*.62,smoothstep(.42,.66,a+.25*pc.y));E*=1.-.8*smoothstep(.15,.13,length((pc-vec2(.2,-.12))*vec2(1.,.8)))*1.;if(pc.y<-.28)E=vec3(.40)*step(.35,hash32(vec2(floor(pc.x*13.),floor(pc.y*16.)),sd).x)*step(.25,fract(pc.y*16.));}
  else{float s=length(pc-vec2(0,.05));E=mix(col*.20,c2*.5,z.y);E=mix(E,vec3(.9,.62,.34),smoothstep(.27,.26,s));if(z.y<.30)E=mix(vec3(.01),col*.6,step(.9,fract(.35/(.34-z.y)+T*.4)));}
  if(z.y<.40&&z.y>.06){float w0=floor(K.y*31.);vec2 tf=vec2(face&&n.x>0.?1.-z.x:z.x,(z.y-.06)/.34),g=vec2((mod(w0,4.)+tf.x)*.25,(floor(w0/4.)+1.-tf.y)*200./2048.);float t=texture(WD,g).r;E=mix(E*.10,vec3(1.5,1.45,1.35),t);}
  vec2 p2=vec2(u,L.y),px2=abs(fract(p2/.16)-.5);E*=mix(1.,1.7*step(max(px2.x,px2.y),.36),1.-smoothstep(.04,.10,px));vec2 md=p2/1.25;vec3 mh=hash32(md,sd);E*=.8+.3*mh.x;if(mh.y<.035)E*=.03;E*=smoothstep(.0,.03,min(fract(md.x),fract(md.y)))*.35+.65;   // panels of 1.25 m, one is dead
  vec2 e=min(p2,vec2(wd,S.y)-p2);if(min(e.x,e.y)<.22||!face){E=vec3(0);bc=vec3(.05);}E*=K.z*1.0*mix(.14,1.,smoothstep(.40,.50,nz(pc*.30+K.y*3.+vec2(T*.004,0.)).y));}
 else if(k==6){vec3 a=(L-vec3(0,S.y*.5,0))/max(S,vec3(.01));bool up=S.y>max(S.x,S.z);float al=up?W.y:S.z>S.x?W.z-S_:W.x,ac=up?(face?a.z:a.x):flatY?(S.z>S.x?a.x:a.z):a.y,sg=al/2.4,sf=fract(sg);vec3 hh=hash32(vec2(floor(sg),K.y*91.),6u);
  float on=hh.x<.13?.0:hh.x>.95?step(.4,nz(vec2(T*1.1,hh.y)).x):1.,gp=smoothstep(.03,.045,sf)*smoothstep(.97,.955,sf);bc=vec3(.09)*(.5+mid);E=mix(col,vec3(1.),.14)*K.z*2.1*smoothstep(.17,.10,abs(ac))*on*gp+col*K.z*.13*on;}   // glass tube of 2.4 m in a tray, holders between, some dead
 else if(!flatY||k!=0){ // ledges, pipes, vents, balconies, posts
  int sh=int(X.y+.5);vec3 e3=S*.5-abs(L-vec3(0,S.y*.5,0));float e=face?min(e3.y,e3.z):flatY?min(e3.x,e3.z):min(e3.x,e3.y);
  if(sh==1){vec3 r=(L-vec3(0,S.y*.5,0))/max(S,vec3(.001));int ax3=S.y>max(S.x,S.z)?1:S.z>S.x?2:0;r[ax3]=0.;nb=normalize(r+n*.25);float al=ax3==1?W.y:ax3==2?W.z-S_:W.x,j=abs(fract(al/3.)-.5);bc*=j>.475?.45:1.;if(j>.44&&j<.475)bc*=1.35;}
  else if(sh==2){float s=fract((flatY?u:L.y)/.13);nb=normalize(n+vec3(0,(s-.45)*1.7*nearK,0));bc*=mix(1.,.35+.9*s,nearK);}
  else if(sh==3){E+=col*(g0*.9+vec3(.10,.07,.05)*step(W.y,5.))*.8;nb+=vec3(0,0,sin(wp.x*7.)*.3);}
  float ed=smoothstep(.035+px,.008,e)*min(1.,.05/px);bc*=(.40+1.*mid)*mix(.42,1.1,smoothstep(.34,.60,run))*(.7+.55*fine);bc=mix(bc,mix(vec3(.10,.035,.014),vec3(.33,.125,.040),mid),smoothstep(.50,.66,nz(wp*vec2(.19,.06)+K.y*3.).y+.12*(fine-.5))*(X.x>.5?.85:.35));bc=mix(bc,vec3(.36,.35,.33),ed*(.35+.4*mid)*step(.42,fine+.2*mid));
  rough=X.x>.5?.35:.6;spec=X.x>.5?1.9:.8;nb+=(nz(wp*.9).xyz-.5)*.25*nearK;ao*=n.y<-.5?.45:1.;}
 nb=normalize(nb);float di=max(dot(nb,Ld),0.)/max(dot(n,Ld),.30);di=mix(1.,min(di,2.6),.80);if(flatY||!face)di=mix(1.,max(dot(nb,n),0.),.6);
 vec3 lit=g0*(face?1.:.8)*di*1.45+sky*(.55+.6*max(nb.y,0.)+.25*abs(n.x))+low+fl*(.6+.8*max(dot(nb,normalize(vec3(-side,.15,.25))),0.))*clamp(1.+fz*(nb.z*2.2+(nz(wp*vec2(.9,.6)).z-.5)*1.2),.25,2.2);
 vec3 r=reflect(V,nb);float dn2=max(-dot(V,nb),.03),F=.04+.96*pow(1.-dn2,5.);if(n.y>.5)F=F*1.5+.06*smoothstep(.4,.6,mid);
 vec3 mir=(hazeC(W.y+r.y*30.,d-r.z*20.)*.55+(far?vec3(0):wallL(-side,d-r.z*20.,max(W.y+9.*r.y,.5),2.5)*.42))*(.35+.9*mid);
 c=bc*lit*ao*1.9+mir*F*spec*ao+(g0*pow(max(dot(r,Ld),0.),mix(34.,8.,rough))*.38+fl*pow(max(dot(r,normalize(vec3(-side,0.,-.2))),0.),12.)*.35)*spec*wet*ao*(.4+mid)+E;
#if LOW
 if(W.y<.02)discard;
#endif
 o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;
// the end of the street: a mast tower far off in the haze, a few windows, three red lamps for planes; the air glows a little in the colour of the stretch
R.END=` {float z=max(-r.z,.05),x=abs(r.x/z-BD*324.),y=r.y/z,fa=smoothstep(230.,380.,a.a);if(r.z<0.){vec3 hz=mix(gA,vec3(.8,.85,1.),.55);c+=hz*.085*exp(-length(vec2(x*.8,y))*5.)*smoothstep(60.,380.,a.a);
  float w=y<.13?.034:y<.21?.026:y<.27?.016:.0022,tw=smoothstep(w+.0015,w,x)*smoothstep(-.01,.16,y)*step(y,.345)*fa*.75;c=mix(c,c*.42+vec3(.006,.007,.012),tw*.85);vec2 g=vec2(r.x/z-BD*324.,y)*vec2(210.,150.);vec2 q=floor(g);float h=fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);c+=tw*step(y,.26)*step(.80,h)*step(.3,fract(g.x))*step(.35,fract(g.y))*mix(vec3(1.,.6,.3),vec3(.7,.88,1.),step(.93,h))*.16;
  for(int i=0;i<3;i++){float e=length(vec2(x,y-(i==0?.345:i==1?.272:.21)));c+=vec3(1.,.05,.03)*fa*(3.*exp(-e*900.)+.35*exp(-e*130.));}}}`;
// text = the shader of the still scene with fields and air already put in; everything behind the tools is ours
R.boxF=(text,HF,has)=>{const g=(n,a)=>has(n)?'':a;const i=text.indexOf('// a room behind each window');if(i<0)throw Error('avenue-real: text not found');return text.slice(0,i).replace('flat in vec4 K,X;','flat in vec4 K,X;flat in float ax;')+R.WALL.replace(/FH/g,HF.toFixed(1)).replace('nb=normalize(nb);float di',g(3,'nb=n;')+g(4,'rough=.5;spec=.8;')+g(5,'ao=1.;')+'nb=normalize(nb);float di').replace('else if(sh==3){',g(7,'else if(sh==3){}')+'else if(sh==3){');};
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
  if(k===4){v[7]=hsh(i,4);v[11]*=.5;}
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
 for(let i=0,d=24;d<780;i++,d+=33){const k=i%6,y=(/[?&]dist=0/.test(location.search)?26:50)+9*hsh(i,1);if(k===1||k===3)continue;to=o;if(k===0){box(0,y,d,1,34,2.6,4.4,CON,0,ONE);box(0,y+2.6,d,1,34,.35,5.2,MET,0,ONE);box(0,y-.3,d,1,34,.3,1.2,MET,0,ONE);to=nr;for(let x=-14;x<=14;x+=4){box(x,y-.35,d-1.9,1,1.3,.14,.3,DK,0,ONE);box(x,y-.42,d-1.9,2,1.1,.07,.16,cold,7);}for(let x=-16;x<=16;x+=2)box(x,y+3,d-2.3,1,.05,1.1,.05,DK,0,ONE);box(0,y+4,d-2.3,1,34,.06,.06,DK,0,ONE);box(0,y-.75,d+.9,1,34,.3,.3,RST,0,PIPE);}
  else if(k===4){for(const e of[0,2.2]){box(0,y+e,d,1,34,.22,.30,MET,0,ONE);box(0,y+e,d+1.6,1,34,.22,.30,MET,0,ONE);}to=nr;for(let x=-16;x<16;x+=2.2)for(const e of[0,1.6])box(x,y,d+e,1,.10,2.3,.12,RST,0,ONE);}
  else{to=nr;for(let j=0;j<4;j++)for(let x=-6;x<6;x++){const f=q=>((q/6)**2-1)*(1.2+.5*j);box((x+.5)*17/6,y+j*.9+(f(x)+f(x+1))/2,d+j*1.9,1,17/6+.05,.06,.06,[.025,.025,.03],0,PIPE);}}}
 to=o;for(let i=0,d=60;d<770;i++,d+=52){const s=hsh(i,11)<.5?-1:1,sd=16+14*hsh(i,12),w=5+5*hsh(i,13),y=27+9*hsh(i,14),t=9+16*hsh(i,15);if(d%100<8||hsh(i,16)<.25)continue;box(s*(17-w/2),y,d,0,w,t,sd,[.17,.165,.16],0,[1+Math.floor(hsh(i,17)*2),.24,0,0]);box(s*(17-w/2),y-.5,d,1,w+.5,.5,sd+.5,CON);for(let j=0;j<4;j++)box(s*(17-w/2),y-.9,d+(j-1.5)*sd/4,1,w,.4,.35,MET,0,ONE);}
 for(let i=0,d=40;d<780;i++,d+=88){const s=i%2?1:-1,sd=13+5*hsh(i,4);if(d%100+sd/2>94||d%100<sd/2+6)continue;const y=14+4*hsh(i,2),t=7+3*hsh(i,5);box(s*16.5,y,d,4,.5,t,sd,[1,1,1],.72);lamp(s*14.6,y+t/2,d-3,'S',60);lamp(s*14.6,y+t/2,d+3,'S',60);to=nr;for(let e=0;e<5;e++)box(s*16.75,y-.6,d+(e-2)*sd/5,1,.5,t+1.2,.16,DK,0,ONE);box(s*16.1,y-.75,d,1,1.4,.08,sd,DK,0,ONE);to=o;}
 // light: two colours a stretch for signs, tubes and screens; lamps and windows stay the white of real lamps, warm or cold
 const two=(c,d)=>{const z=stretch(d);return hsh(Math.round(d*3),7)<.62?z[z.rule]:z[z.rule==='a'?'b':'a'];};
 for(let i=0;i<o.length;i+=16){const k=o[i+3];if(k===3||k===4||k===6){const c=two(0,o[i+2]);o[i+8]=c[0];o[i+9]=c[1];o[i+10]=c[2];}else if(k===2&&Math.abs(o[i])>9){const c=hsh(i,8)<.5?warm:cold;o[i+8]=c[0];o[i+9]=c[1];o[i+10]=c[2];}}
 for(const l of wd.lamps)if(l.c==='S')l.c=two(0,l.d);else if(l.c!==warm&&l.c!==cold)l.c=l.y<3?(hsh(l.d,3)<.55?warm:cold):two(l.c,l.d);
 R.bins=[];const sorted=a=>{const n=a.length/16,id=Array.from({length:n},(_,i)=>i).sort((x,y)=>a[x*16+2]-a[y*16+2]),v=new Float32Array(a.length);id.forEach((i,j)=>{for(let c=0;c<16;c++)v[j*16+c]=a[i*16+c];});return{v,n,reach:0};};
 // the far view: foes fly 40 m high at the end of their field, so nothing above 11 m may stand further in than 14.6 m from the middle: it would hide the foe behind it. Bridges (34 m wide) stay
 if(!/[?&]dist=0/.test(location.search)){R.pushed=0;for(const l of[o,nr])for(let i=0;i<l.length;i+=16){const x=Math.abs(l[i]),w=l[i+4];if(w<30&&x>4&&x-w/2<14.6&&l[i+1]+l[i+5]>11){l[i]=Math.sign(l[i])*(14.6+w/2);R.pushed++;}}}
 R.near=sorted(nr);const B=sorted(o);R.big=B;wd.box=B.v;wd.n=B.n;return wd;};
// from the first to the last box that stands between d0 and d1 (sorted by the way along the street)
R.range=(l,d0,d1)=>{const f=d=>{let a=0,b=l.n;while(a<b){const m=a+b>>1;l.v[m*16+2]<d?a=m+1:b=m;}return a;};const a=f(d0);return[a,f(d1)-a];};
/* ---- road: old asphalt, patches with tar round them, joints, worn paint, polished tracks, skid marks, drains; the mirror is whole only in puddles, everywhere else it is torn and drawn long ---- */
R.gndF=(t,has)=>{const i=t.indexOf('void main(){'),a=t.indexOf('for(int k=0;k<6;k++)'),b=t.indexOf('sh*=1.;l=l*sh+hl;');if(i<0||a<0||b<0)throw Error('avenue-real: road text not found');
 const loop=t.slice(a,b).replace('float a=(mod(d-(','float a=(mod(d+lagK(d,lane[k].z)-(').replace('x=dx-(c.x-.5)*.5;','x=dx-(c.x-.5)*.5-swK(d,lane[k].x);');
 return t.slice(0,i)+R.SWERVE+`void main(){W=W_;W.x-=bend(W.z);vec3 V=W-eye;float dist=length(V);V/=dist;float d=-W.z;vec2 q=vec2(W.x,d+S_);float ax=abs(W.x),cz=abs(mod(q.y+50.,100.)-50.);bool cr=cz<7.;float road=cr?1.:step(ax,11.),px=max(fwidth(q.x),fwidth(q.y)*.5),nk=1.-smoothstep(.03,.14,px);
 float nA=fb(q*.012),nB=fb(q*.09),nC=nz(q*1.3).z,nG=nz(q*4.1).x,nD=nz(q*.011+.4).x;vec3 bc=mix(vec3(.017,.017,.019),vec3(.056,.054,.054),nB)*(.45+1.1*mix(.5,nC,nk))*(.75+.5*mix(.5,nG,nk));
 vec2 pc=vec2(floor((q.x+1.8)/3.6),floor(q.y/13.)),pf=vec2(fract((q.x+1.8)/3.6)*3.6,fract(q.y/13.)*13.);vec3 ph=hash32(pc,41u);vec4 pr=vec4(.3+ph.y*1.2,1.+5.*ph.z,2.2+1.2*ph.z,7.+5.*ph.y);float in_=step(.50,ph.x)*road*step(pr.x,pf.x)*step(pf.x,pr.z)*step(pr.y,pf.y)*step(pf.y,pr.w),pe=min(min(abs(pf.x-pr.x),abs(pf.x-pr.z)),min(abs(pf.y-pr.y),abs(pf.y-pr.w)));
 bc*=mix(1.,.50+.7*ph.y,in_);float tar=in_*smoothstep(.075+px,.03,pe+.05*(nC-.5));
 float jt=min(abs(fract(q.y/17.)-.5)*17.,abs(mod(q.x,3.6)-1.8)+.02);tar=max(tar,smoothstep(.045+px,.012,jt+.05*(nB-.5))*road*min(1.,.05/px+.2));tar=max(tar,smoothstep(.022,.004,abs(fb(q*.041+.2)-.5))*nk*.8);
 float lat=mod(ax,3.55),trk=smoothstep(.42,.12,abs(abs(lat-1.8)-.78))*road;bc*=1.-.30*trk*(.5+nA);bc*=1.-.45*smoothstep(.55,.1,abs(lat-1.8))*smoothstep(.45,.7,nz(vec2(q.x*.2,q.y*.006)).x)*road;
 for(int i=0;i<2;i++){vec2 g=vec2(floor(q.y/46.),float(i));vec3 h=hash32(g,77u);float y=fract(q.y/46.)*46.,x0=(h.x-.5)*17.+sin(y*.10+h.y*6.)*(.5+1.3*h.z);if(y>6.&&y<14.+26.*h.y&&h.z>.35)bc*=1.-.62*smoothstep(.17,.09,abs(abs(q.x-x0)-.78))*smoothstep(.25,.55,nz(vec2(q.x*.9,q.y*.07)).y)*road;}
 float aw=px+.015,mark=0.;if(!cr&&road>.5){mark=smoothstep(.07+aw,.07,abs(abs(q.x)-.17));float ln=min(abs(ax-3.6),abs(ax-7.1));mark=max(mark,smoothstep(.07+aw,.07,ln)*step(fract(q.y/9.),.38)*step(12.,cz));mark*=step(13.,cz);if(cz>7.8&&cz<11.)mark=smoothstep(.0,.05,min(fract(ax/1.15),.52-fract(ax/1.15)))*step(ax,10.6);if(abs(cz-12.4)<.22&&ax<10.6)mark=1.;}
 float worn=smoothstep(.40,.60,nB*.6+.35*nC+.25*nz(q*.21).y-.22*trk);bc=mix(bc,(ax<.6&&cz>13.?vec3(.40,.27,.06):vec3(.36,.35,.33))*(.55+.6*nC),mark*.88*worn);
 vec2 mh=vec2(mod(q.x+1.8,7.2)-3.6,mod(q.y+floor((q.x+1.8)/7.2)*13.,31.)-15.);float mr=length(mh),hole=smoothstep(.42+aw,.38,mr)*road;bc=mix(bc,vec3(.075)*(.5+.8*step(.5,fract(mh.x*7.))*step(.5,fract(mh.y*7.))),hole);tar=max(tar,smoothstep(.09,.02,abs(mr-.46))*road);
 vec2 dr=vec2(ax-10.55,abs(mod(q.y,25.)-12.5));if(abs(dr.x)<.26&&dr.y<.5&&!cr){bc=vec3(.09,.08,.07)*step(.45,fract(q.y*7.));tar=0.;}
 float kerb=1.;if(road<.5){vec2 t=abs(fract(q/vec2(1.2,1.8))-.5);vec3 sh3=hash32(q/vec2(1.2,1.8),5u);bc=vec3(.115,.11,.105)*(.45+.55*sh3.x+.5*nB)*(.6+.8*mix(.5,nC,nk))*(max(t.x,t.y)>.480?.35:1.);bc*=1.-.6*step(.93,hash32(q*3.,8u).x)*nk;if(abs(ax-11.2)<.2)bc=vec3(.20)*(.4+.9*nB);kerb=.45+.55*smoothstep(.0,.8,abs(ax-11.));}
 bc=mix(bc,vec3(.010),tar*.8);
 float rut=exp(-pow((lat-1.8)*1.3,2.))*0.+exp(-pow((ax-10.3)*.8,2.)),pud=smoothstep(.455,.56,nD*.55+nA*.42+.10*rut-.035*trk+.02*nB)*mix(.55,1.,road);
 vec3 l=groundL(d,W.x,0.);l=mix(vec3(dot(l,vec3(.3,.55,.15)))*vec3(.96,.98,1.08),l,.52)*.80+vec3(.060,.062,.074);float sh=1.;vec3 hl=vec3(0);
 `+loop+`${has(5)?'':'sh=1.;kerb=1.;'}l=l*sh*kerb+hl*.85;float sd=under(W);l=l*.80+fieldL(W)*3.4;
 vec2 g=vec2(0),g2;if(dist<95.){ringWave(q*1.7,T,11u,g);ringWave(q*2.9+9.,T+.37,12u,g2);g=(g+g2)*smoothstep(95.,45.,dist);}
 vec2 n1=nz(q*.33+T*.01).xy-.5,n2=nz(q*1.9).xy-.5,n3=nz(q*.05).xy-.5;float wet=mix(.55,1.,trk*.0+smoothstep(.35,.65,nz(vec2(q.x*.35,q.y*.028)).x)),ro=mix(.80,.07,pud);ro=mix(ro,.35,max(tar,hole)*(1.-pud));vec2 rip=n1*mix(.10,.012,pud)+n2*mix(.11,.006,pud)+n3*.03;
 ${has(3)?'':'rip=vec2(0.);g=vec2(0.);'}${has(4)?'':'ro=.5;'}float vn=max(-V.y,0.);vec2 sc=gl_FragCoord.xy/R,of=(rip+g*mix(.010,.034,pud))*(40./(dist+20.))*vec2(.42,1.9);vec3 rs=vec3(0);float ws=0.;for(int i=0;i<7;i++){float a=float(i-3)*.36,w=exp(-a*a*1.1);vec3 m=textureLod(MR,sc+of+vec2(n2.x*ro*.010,(a+.25*ro)*ro*.15*60./(dist+20.)),ro*3.4).rgb;rs+=min(m,vec3(6.))*w;ws+=w;}rs/=ws;
 float F=.024+.976*pow(1.-vn,5.),kf=min(1.,F*mix(2.0,2.6,pud)+mix(.075,.26,pud)*wet);vec3 c=bc*l*2.1*mix(1.,.45,pud)+rs*kf*mix(.35,1.,sh)*2.5*kerb+fieldL(W)*wet*mix(.05,.16,pud)+hl*mix(.030,.085,pud)*wet;
 vec3 nl=wallL(-1.,d+8.,9.,2.),nr=wallL(1.,d+8.,9.,2.);float br=smoothstep(.40,.66,nz(vec2(q.x*.55,q.y*.040)).x*.6+nz(vec2(q.x*2.1,q.y*.16)).y*.4);c+=(nl*exp(-(W.x+12.)*.15)+nr*exp((W.x-12.)*.15))*br*wet*mix(.10,.22,pud)*sh;   // lamps drawn long on the wet stones
 c*=mix(.10,1.,sd);o=vec4(min(fog(c,W,dist),vec3(30)),dist);}`;};
// a kill that falls among the cars: those near it swing to the side, those behind it brake. KP: way, seconds since, strength
R.SWERVE=`uniform vec4 KP;float swK(float d,float x){float e=d-KP.x;return KP.z*sign(x)*1.15*exp(-e*e*.004)*smoothstep(.05,.45,KP.y)*smoothstep(2.6,1.5,KP.y);}float lagK(float d,float v){float e=KP.x-d;return v>0.?KP.z*3.4*exp(-e*e*.0016)*step(0.,e+4.)*smoothstep(.1,.9,KP.y)*smoothstep(2.6,1.5,KP.y):0.;}
`;
/* ---- cars: one body of about 300 triangles: shoulders, sunk glass, round wheels in dark arches, bumpers, mirrors, lamps in housings, a roof sign on the cabs. Only those one can see are drawn: 6 lanes of 46 places ---- */
R.PER=46;
R.carV=t=>{const i=t.indexOf('void main(){');return t.slice(0,i)+R.SWERVE+`flat out float br;
void main(){int l=gl_InstanceID%6;float i=mod(floor((S_-lane[l].z*T-26.)/SL)+float(gl_InstanceID/6),80.);vec4 q=texelFetch(CARS,ivec2(int(i),l),0);Q=q;big=q.y>.86?1.:0.;fly=0.;mt=0.;dir=lane[l].z>=0.?1.:-1.;if(q.w>lane[l].w){gl_Position=vec4(2,2,2,1);return;}
 vec3 h=hash33(ivec3(q.xyz*999.));bool cab=h.x<.22&&big<.5;if(n.w>4.5&&n.w<5.5&&!cab){gl_Position=vec4(2,2,2,1);return;}vec3 s=p;if(big>.5){s.y*=1.42;s.z*=1.14;s.x*=1.08;if(p.y>1.1)s.z=mix(s.z,s.z*1.9+.35,1.);}else if(q.x<.3)s.y*=1.10;L=p;mm=n.w;vec3 m=n.xyz;if(dir<0.){s.xz=-s.xz;m.xz=-m.xz;}
 float D=carD(l,i,q);br=dir>0.?lagK(D,1.)*.5:0.;float sw=swK(D,lane[l].x),yw=sw*.16*dir;s.xz=vec2(s.x+s.z*yw,s.z-s.x*yw);W=vec3(lane[l].x+(q.x-.5)*.5+s.x+sw,s.y+lane[l].y,s.z-(D-lagK(D,lane[l].z)));N=m;gl_Position=VP*vec4(W.x+bend(W.z),W.y*flip,W.z,1);}`;};
R.carF=t=>{const i=t.indexOf('void main(){');return t.slice(0,i)+`flat in float br;
void main(){vec3 V=W-eye;float dist=length(V);V/=dist;vec3 n=normalize(N);float d=-W.z;int m=int(mm+.5);vec3 h=hash33(ivec3(Q.xyz*999.));bool cab=h.x<.22&&big<.5;float side=step(.5,abs(n.x)),nk=1.-smoothstep(.01,.06,fwidth(L.x)+fwidth(L.z));
 vec3 pc=cab?vec3(.46,.25,.020):h.x<.44?vec3(.21,.025,.018):h.x<.58?vec3(.045,.060,.085):h.x<.72?vec3(.24,.235,.22):h.x<.88?vec3(.024,.024,.027):vec3(.075,.095,.080);
 float w=fb(L.xz*.21+Q.xy*9.)*.6+fb(L.zy*.33+Q.xy*5.)*.4,gr=nz(L.zy*vec2(.9,.35)+Q.xy).z;float co=1.,ro=.25;vec3 E=vec3(0);
 if(m==0){pc*=.55+.75*w;pc=mix(pc,vec3(.15,.052,.020)*(.5+w),smoothstep(.54,.66,w+(.55-L.y)*.16)*.85);if(side>.5&&(abs(L.z-.02)<.014||abs(L.z+.98)<.014||abs(L.z-1.05)<.014)&&L.y>.36)pc*=.10;if(cab&&side>.5&&abs(L.y-.80)<.07){vec2 k=floor(vec2(L.z,L.y-.73)/.07);pc=mod(k.x+k.y,2.)<1.?vec3(.012):vec3(.36,.35,.32);}
  if(n.y>.5&&(abs(L.z-1.42)<.015||abs(L.z+.98)<.015))pc*=.15;pc*=mix(.30,1.,smoothstep(.28,.80,L.y+.25*(gr-.5)));pc=mix(pc,vec3(.05,.047,.043),smoothstep(.62,.36,L.y)*.75);}
 else if(m==1){pc=vec3(.006,.008,.010);ro=.05;co=1.7;E=vec3(.9,.55,.25)*.02*step(.75,h.y)*side;}
 else if(m==4){pc=vec3(.013)*(.6+gr);co=.25;ro=.7;}
 else if(m==6){pc=vec3(.12,.12,.125)*(.4+w);co=1.3;ro=.2;}
 n=normalize(n+(nz(L.xz*.9+Q.xy).xyz-.5)*.10+(nz(L.zy*3.3+Q.yx).xyz-.5)*.22*nk*(m==0||m==1?1.:0.));
 float us=under(W);vec3 wl=mix(wallL(-1.,d,W.y+4.,2.5),wallL(1.,d,W.y+4.,2.5),step(0.,n.x));vec3 up=(wallL(-1.,d,14.,4.)+wallL(1.,d,14.,4.))*.35;vec3 lg=wl*.45*abs(n.x)+groundL(d,W.x,1.)*(.18+.50*max(n.y,0.))+up*(.3+.7*max(n.y,0.))+vec3(.055,.058,.075)*(.6+.7*n.y);lg=mix(vec3(dot(lg,vec3(.33))),lg,.75)*mix(.12,1.,us)+fieldL(W)*(.4+.8*max(n.y,0.));
 vec3 c=pc*lg*2.5;float dn=max(-dot(V,n),.02),F=.045+.955*pow(1.-dn,5.);vec3 r=reflect(V,n);vec3 mir=hazeC(20.+40.*r.y,d)*.8+mix(wallL(-1.,d-r.z*12.,6.+14.*max(r.y,0.),ro*5.),wallL(1.,d-r.z*12.,6.+14.*max(r.y,0.),ro*5.),step(0.,r.x))*.75;vec2 wg=vec2(d-r.z*14.+S_,6.+16.*r.y)/vec2(3.,3.4);vec3 wh=hash32(wg,31u);mir+=step(wh.x,.25)*step(.25,fract(wg.x))*step(.3,fract(wg.y))*mix(vec3(1.,.6,.3),vec3(.7,.88,1.),step(.7,wh.y))*.7*(1.-ro*2.)*step(-.1,r.y);
 c+=mir*F*co*1.5*us;
 if(m==2)E=(h.z>.55?vec3(.80,.90,1.):vec3(1.,.80,.52))*smoothstep(1.25,.1,length((vec2(abs(L.x)-.60,L.y-.635))/vec2(.19,.065)))*(1.6+mix(2.2,46.,pow(max(dot(-V,vec3(0,0,-dir)),0.),1.5)));
 if(m==3)E=vec3(1.,.032,.010)*(.55+.45*step(.35,fract(L.x*14.)))*((Q.z>.7?4.5:1.8)+14.*min(br,1.));
 if(m==5)E=mix(vec3(1.,.62,.18)*1.9,vec3(.03),step(abs(L.x),.17)*step(.30,fract(L.x*9.))*step(abs(L.y-1.555),.045))*(abs(n.z)>.5?1.:.35)*step(.2,h.y);
 o=vec4(min(fog(c+E,W,dist),vec3(30)),dist);}`;};
R.carMesh=()=>{const v=[],sub=(a,b)=>a.map((x,i)=>x-b[i]),q=(a,b,c,d,m,out)=>{const e=sub(c,a),f=sub(d,b);let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1,g=[0,1,2].map(i=>(a[i]+c[i])/2-out[i]);n=n.map(x=>x/l);if(n[0]*g[0]+n[1]*g[1]+n[2]*g[2]<0)n=n.map(x=>-x);for(const p of[a,b,c,a,c,d])v.push(...p,...n,m);};
 const box=(x0,x1,y0,y1,z0,z1,m)=>{const o=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];for(const x of[x0,x1])q([x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1],m,o);for(const z of[z0,z1])q([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,o);q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],m,o);};
 // z, half width at the sill, at the shoulder, height of the shoulder, of the lid in the middle, front (-) to back (+)
 const B=[[-2.16,.78,.76,.62,.66],[-2.05,.87,.86,.72,.77],[-1.2,.90,.89,.84,.92],[-.95,.90,.89,.88,.96],[1.42,.90,.88,.92,.98],[1.55,.90,.88,.92,.97],[2.08,.88,.85,.86,.90],[2.18,.80,.77,.72,.76]],mid=[0,.6,0];
 for(let i=0;i+1<B.length;i++){const a=B[i],b=B[i+1];for(const s of[-1,1]){const P=c=>[[s*c[1]*.96,.30,c[0]],[s*c[1],.52,c[0]],[s*c[2],c[3],c[0]],[s*c[2]*.86,c[4],c[0]],[0,c[4]+.02,c[0]]],A=P(a),D=P(b);for(let k=0;k<4;k++)q(A[k],A[k+1],D[k+1],D[k],0,mid);}}
 for(const e of[0,B.length-1]){const c=B[e];q([-c[1],.30,c[0]],[c[1],.30,c[0]],[c[2],c[3],c[0]],[-c[2],c[3],c[0]],0,mid);}
 // cabin: glass set into a frame, roof with rounded edges
 const C=[[-.95,.80,.95],[-.22,.64,1.40],[.86,.63,1.42],[1.46,.78,.97]];for(let i=0;i<3;i++){const a=C[i],b=C[i+1],g=i===1?0:1,o=[0,.8,.3];q([-a[1]*.94,a[2],a[0]],[a[1]*.94,a[2],a[0]],[b[1]*.94,b[2],b[0]],[-b[1]*.94,b[2],b[0]],g,o);for(const s of[-1,1]){q([s*a[1]*.94,a[2],a[0]],[s*a[1],a[2]-.05,a[0]],[s*b[1],b[2]-.05,b[0]],[s*b[1]*.94,b[2],b[0]],0,o);}}
 for(const s of[-1,1]){const T=[[-.95,.80,.90],[-.22,.64,1.35],[.86,.63,1.37],[1.46,.78,.92]];q([s*.845,.94,-.80],[s*.655,1.33,-.18],[s*.655,1.34,.20],[s*.845,.94,.24],1,[0,1,.2]);q([s*.845,.94,.31],[s*.655,1.34,.29],[s*.645,1.35,.80],[s*.835,.94,1.28],1,[0,1,.2]);q([s*.845,.92,-.95],[s*.64,1.36,-.25],[s*.64,1.37,.88],[s*.835,.92,1.46],0,[0,1,.2]);
  for(const z of[-1.34,1.36]){const R=.33,N=10,x=s*.915,x1=s*.70;for(let k=0;k<N;k++){const a=k/N*6.2832,b=(k+1)/N*6.2832,p=(g,r,x)=>[x,.34+Math.sin(g)*r,z+Math.cos(g)*r];q(p(a,R,x),p(b,R,x),p(b,R,x1),p(a,R,x1),4,[x,.34,z]);q([x,.34,z],p(a,.20,x+.004*s),p(b,.20,x+.004*s),[x,.34,z],6,[0,.34,z]);q(p(a,.20,x),p(b,.20,x),p(b,R*1.24,x-.006*s),p(a,R*1.24,x-.006*s),4,[0,.34,z]);}}
  box(s*.98-.07,s*.98+.07,.93,1.04,-.66,-.56,4);box(s*.60-.19,s*.60+.19,.57,.70,-2.21,-2.10,2);box(s*.62-.20,s*.62+.20,.62,.76,2.12,2.225,3);}
 box(-.84,.84,.34,.47,-2.27,-2.10,6);box(-.84,.84,.36,.50,2.12,2.29,6);box(-.30,.30,.56,.68,-2.20,-2.12,4);box(-.27,.27,.53,.64,2.19,2.235,6);box(-.36,.36,1.44,1.66,.18,.38,5);
 return new Float32Array(v);};
/* ---- ships: worn plates again; what they mirror is the street itself: the baked light of the two walls, windows, the lamps under the bridges, the road. Wet skin, drops drawn back by the wind ---- */
R.SHIP=[['uniform vec4 SCO;','uniform highp sampler2DArray LM;uniform sampler2D FLD;uniform float S_;uniform vec4 SCO;'],
 ['vec3 env(vec3 r,float ro){',`vec3 LMs(float s,vec3 H,float l){return textureLod(LM,vec3((-H.z+S_)/800.,clamp(H.y,.5,126.)/128.,s<0.?0.:1.),l).rgb;}
vec3 env(vec3 r,float ro){float sx=r.x<0.?-17.:17.,t=(sx-W.x)/(abs(r.x)<.03?.03*sign(sx):r.x),tg=r.y<0.?-W.y/min(r.y,-.001):1e4;vec3 hz=mix(vec3(.050,.054,.074),vec3(.022,.026,.046),smoothstep(0.,.8,r.y)),c;
 if(tg<t){vec3 H=W+r*tg;vec3 g=textureLod(LM,vec3((-H.z+S_)/800.,H.x/64.+.5,2.),1.+ro*5.).rgb;c=mix(g*.16+vec3(.018),hz,1.-exp(-tg*.012));}
 else{vec3 H=W+r*min(t,200.);c=LMs(sx,H,.5+ro*6.)*.55+vec3(.018,.018,.022);vec2 g=vec2(-H.z+S_,H.y)/vec2(3.,3.4);vec3 h=h33(ivec3(ivec2(floor(g)),31));float k=1.-smoothstep(.10,.40,ro);c+=step(h.x,.24)*smoothstep(.0,.12,min(fract(g.x)-.2,fract(g.y)-.25))*mix(vec3(1.,.58,.28),vec3(.68,.86,1.),step(.62,h.y))*(.4+1.8*h.z*h.z)*mix(.24,1.,k)*step(H.y,95.);c=mix(c,hz,max(1.-exp(-min(t,200.)*.010),smoothstep(70.,110.,H.y)));}
 if(r.y>.05){float u=(26.-W.y)/r.y;vec3 H=W+r*u;float z=abs(fract((-H.z+S_-20.)/33.+.5)-.5)*33.;c+=vec3(.75,.88,1.)*1.9*smoothstep(1.1+ro*7.,.2,z)*smoothstep(16.,13.,abs(H.x))*exp(-u*.012)/(1.+ro*5.);}
 return c;}
vec3 env0(vec3 r,float ro){`],
 ['col*=mix(1.,.58+.80*id.x,1.-.45*far)','col=mix(col,vec3(dot(col,vec3(.33)))*vec3(1.05,1.,1.08),hero*.30)*mix(1.,.34,hero);col*=mix(1.,.58+.80*id.x,1.-.45*far)'],
 ['base=mix(base,tmp,.45*hot);','base=mix(base,tmp,.45*hot);base*=mix(1.,.50,hero);'],
 ['vec3 r=reflect(-V,n);float F1',`vec3 lw=LMs(-1.,W+vec3(0,2.,0),3.5),rw0=LMs(1.,W+vec3(0,2.,0),3.5);lw=mix(vec3(dot(lw,vec3(.33))),lw,mix(1.,.50,hero));rw0=mix(vec3(dot(rw0,vec3(.33))),rw0,mix(1.,.50,hero));lw*=lw/(lw+.22)*1.5;rw0*=rw0/(rw0+.22)*1.5;${window.LIVEGAME?'/* ?sky=live is another street: my ship takes the signs it really passes (LIVEGAME.side), not the walls of the old avenue */if(hero>.5){lw=RA;rw0=RB;}':''}c*=mix(1.,.42+.58*smoothstep(-.1,.9,n.y),hero);{float a=dot(lw,vec3(.33)),b=dot(rw0,vec3(.33)),q=clamp((b-a)/(a+b+.03)*1.6,-1.,1.);vec3 dc=b>a?rw0:lw;dc=dc/max(max(dc.r,max(dc.g,dc.b)),.02);dc*=dc;float sd=n.x*q;c*=mix(vec3(1.),(sd>0.?mix(vec3(1.),dc,min(.55,.18+.5*sd))*(1.+1.1*sd):vec3(1.+.85*sd)*vec3(.85,.92,1.)),hero)*mix(1.,.62,hero);c+=(lw*max(-n.x,0.)+rw0*max(n.x,0.))*dc*pow(1.-nv,3.)*2.4*hero*aa;}{vec2 fu=vec2((W.x+n.x*1.6+20.)/40.,(10.-W.z-n.z*2.2)/90.);vec3 f=texture(FLD,clamp(fu,.01,.99)).rgb;f*=f;c+=f*(df*mix(3.,5.,hero)+f0*mix(.7,.8,hero))*(.45+.55*max(-n.y,0.)+.5*max(-n.z,0.))*aa*mix(.8,1.5,hero);}{float z=abs(fract((-W.z+S_-20.)/33.+.5)-.5)*33.;c+=df*vec3(.75,.88,1.)*1.1*smoothstep(6.5,.5,z)*max(n.y,0.)*aa;}c+=(df*mix(2.6,2.4,hero)+f0*mix(.65,.55,hero))*(lw*max(-n.x*.75+.25,0.)+rw0*max(n.x*.75+.25,0.))*aa;
 vec3 nw=n;float be=0.;if(m!=5&&m!=6&&m!=7){vec3 a=vn(vec3(P.x*2.6+T*7.,P.yz*19.))-.5,b2=vn(vec3(P.x*.8+T*2.4,P.yz*7.)+5.)-.5;be=smoothstep(.12,.34,a.r)*fine;nw=normalize(n+M*(a*.42*fine*step(.02,a.r)+b2*.16));}
 vec3 rw=reflect(-V,nw);for(int i=0;i<4;i++){vec3 l=LP[i]-W;float q=dot(l,l);c+=LC[i]/(q+10.)*(pow(max(dot(rw,l/sqrt(q)),0.),110.)*5.5*(.4+.6*hero)+pow(max(dot(rw,l/sqrt(q)),0.),14.)*.14)*aa*(m==9?.2:1.);}
 vec3 r=reflect(-V,n);float F1`],
 ['env(r,cr)*co*(.05+.95*F1)*.8*aa','env(rw,cr*.45)*max(co,.55*hero)*(mix(.055,.125,hero)+.875*pow(1.-max(dot(nw,V),.04),5.))*mix(1.,3.1,hero)*aa*mix(1.,.3+.7*smoothstep(.0,.5,B.g*.6+A.b*.5),hero)+env(rw,.04)*be*.22*hero'],
 ['c=c/(1.+max(max(c.r,max(c.g,c.b))-.9,0.)*.6);','{float q=length(eye-W);c=mix(c,vec3(.075,.074,.098),1.-exp(-max(q-6.,0.)*.0075));}c=c/(1.+max(max(c.r,max(c.g,c.b))-.9,0.)*.6);'],
 ['vec3(.50,.68,1.),hero)*rim*(.42+.3*hero)','vec3(.62,.74,.95),hero)*rim*mix(.62,.14,hero)']];
// the passes a hull can do without, one by one (?pass=N)
R.ship=has=>[...R.SHIP.map(([a,b])=>[a,a.startsWith('vec3 r=reflect')&&!has(10)?b.replace('*2.4*hero*aa','*0.'):a.startsWith('vec3(.50')&&!has(10)?'vec3(.62,.74,.95),hero)*0.':b]),...(has(3)?[]:[['n=normalize(n+M*bump);','n=normalize(n);']]),...(has(4)?[]:[['n=normalize(n+M*bump);','ro=.5;cr=.3;co=.3;n=normalize(n+M*bump);']]),...(has(5)?[]:[['aa=ao*(.15+.85*ao)*(1.-.75*jo)','aa=1.']])];
/* ---- smoke and fire: lobes that turn over, dark outside, fire only where the skin tears open. b: seed, age, heat, density ---- */
R.SF=`void main(){float r=length(q),a0=b.x*6.283+b.y*.7,ca=cos(a0),sa=sin(a0);vec2 u=mat2(ca,sa,-sa,ca)*q;vec2 o0=b.x*vec2(3.7,7.1);vec4 k=texture(LB,u*(.17+.09*fract(b.x*17.3))*(1.-.18*b.y)+o0),k2=texture(LB,u*.47+o0.yx+k.yz*.05-vec2(0.,b.y*.10));vec2 g=mat2(ca,-sa,sa,ca)*((k.yz*2.-1.)+.6*(k2.yz*2.-1.));float H=k.x*.66+k2.x*.34;
 float ed=1.-r+(H-.55)*.85-b.y*b.y*.55,m=smoothstep(0.,.34+.50*b.y,ed);if(m<.01)discard;vec3 N=normalize(vec3(q*.8+g*1.35,.28+sqrt(max(1.-r*r,0.))*.65));float li=max(dot(N,normalize(vec3(-.35,.85,.30))),0.),ao=mix(.16,1.,smoothstep(.10,.72,H));vec3 F=texture(FLD,vec2((W.x+20.)/40.,(10.-W.z)/90.)).rgb;F*=F;
 float al=mix(.030,.085,fract(b.x*7.7));vec3 e=(vec3(al)*vec3(1.,.93,.87)*(.18+1.1*li)*vec3(.50,.54,.64)+al*F*(1.6+3.2*max(-N.y*.5+.5,0.))+cc.rgb*(.25+.75*li)*al*.55)*ao;
 float t=b.z*1.08-r*r*.62-H*1.02+(k2.x-.5)*.75+.12;e*=1.-.7*smoothstep(.0,.4,t);e+=vec3(3.6,.62,.050)*smoothstep(.0,.42,t)*(.35+.65*smoothstep(.1,.5,t))+vec3(2.4,1.75,.38)*smoothstep(.40,.88,t)+vec3(2.6,3.4,3.4)*smoothstep(.85,1.35,t);
 float a=m*b.w*smoothstep(.1,2.2,W.y);o=vec4(e*a,a);}`;
R.puffF=t=>{const i=t.indexOf('void main(){');return t.slice(0,i)+R.SF;};
/* ---- a kill: a hard flash of a tenth of a second, then a ball that cools from the outside: fire only in its cracks, dark smoke that rolls up and is left behind; pieces of plate that drag smoke, strike walls and road and burn on there; its light runs down the street ---- */
R.blast=({a,pw,p,q0,r,sd,rc,fl,go,put,lamp,puff,air,S,add,FILM})=>{const h=k=>j=>hsh(k,sd+j);
 if(a<.11){const f=(1-a/.11)*fl;put(q0,q0,r*(1.5+a*9),[2.6*f,1.5*f,.7*f],0);put(q0,q0,r*.55,[6*f,5.2*f,4.2*f],0);for(let k=0;k<7;k++){const g=h(k)(0)*6.283,l=r*(.8+1.5*h(k)(1))*(.5+a*7);put(q0,[q0[0]+Math.cos(g)*l,q0[1]+Math.sin(g)*l*.7,q0[2]],.09,[2.6*f,1.5*f,.6*f],3);}}
 const L=8.5*Math.sqrt(pw)*fl;lamp(q0,[1,.42,.16],L*.45*Math.exp(-a*15),10);lamp(q0,[1,.30,.06],L*.07*Math.exp(-a*2.6),5.5);   // the street is lit once, for a quarter of a second; after that only what stands beside the fire
 const n=S.q<2?34:20;for(let k=0;k<n;k++){const u=h(k)(3),g=h(k)(0)*6.283,e=Math.asin(2*h(k)(9)-1),late=k%4===0,life=(late?1.35:.60)+.80*h(k)(7)*h(k)(7),q=a/life;if(q>=1)continue;const lob=.45+1.15*hsh(Math.floor(g*.9),sd+31),f=r*(.10+1.25*u)*lob*(1-Math.exp(-a*(late?3.2:7.5))),R0=r*(.18+.40*h(k)(5)*h(k)(6)+.10*(1-u))*(.45+1.35*(1-Math.exp(-a*3.4)));
  puff([q0[0]+Math.cos(g)*Math.cos(e)*f,q0[1]+Math.sin(e)*f*.72+a*(1.1+1.8*u),q0[2]+Math.sin(g)*Math.cos(e)*f],R0,h(k)(2),q,k%3===1&&u>.3?Math.max(0,.75*Math.exp(-a*5)):Math.max(0,2.35*(1-.45*u)*Math.exp(-a*(1.7+2.4*u))-.10),Math.min(1,(1-q)*1.35)*Math.min(1,.5+a*9)*Math.min(1,Math.max(0,(S.v.eye[2]-14-q0[2])/12))*(1-.45*q),[.6+rc[0],.6+rc[1],.7+rc[2]]);}
 for(let k=0;k<11;k++){const g=h(k)(20)*6.283,v=9+15*h(k)(21),vx=Math.cos(g)*v,vy=2+8*h(k)(22),vz=Math.sin(g)*v*.6,Wl=16.1,at=t=>{let x=p[0]+vx*t*(1-.18*t),y=p[1]+vy*t-11*t*t,hit=0;if(Math.abs(x)>Wl){x=Math.sign(x)*(Wl-(Math.abs(x)-Wl)*.22);hit=1;}if(y<.25){y=.25;hit=2;}return[x,y,p[2]+vz*t+air*.42*t*t/(t+.25),hit];};
  const A=at(a),B=at(Math.max(0,a-.05)),f=Math.max(0,1-a/1.7),d=[hsh(k,1)-.5,hsh(k,2)-.5,hsh(k,3)-.5],w=A[3]===2?a*2:a*(9+9*hsh(k,4));if(a<2){S.bits.push([A.slice(0,3),[Math.cos(w)+d[0],Math.sin(w),d[1]],(.20+.40*hsh(k,5))*Math.sqrt(pw)*1.1,f*.30,w]);
   if(A[3]!==2)put(B.slice(0,3),A.slice(0,3),.07,[2.1*f,.55*f,.07*f],3);
   if(k<7)for(let j=1;j<7;j++){const t=a-j*.055;if(t>0&&t<1.1){const c=at(t);if(c[3]!==2)puff([c[0],c[1]+j*.10,c[2]+air*.02*j],.20+j*.13+.25*a,hsh(k*7+j,sd),Math.min(.95,j*.13+a*.35),Math.max(0,1.05-a*1.5-j*.16),.85*f*(1-j/8),[1.2,1.2,1.3]);}}
   // struck: a burst of sparks at the wall, then it lies there and burns
   let th=0;for(let t=.05;t<a;t+=.05)if(at(t)[3]){th=t;break;}if(th&&k<8){const c=at(th),s=a-th,z=c[2]+air*(.42*(a*a/(a+.25)-th*th/(th+.25))),P=[c[0],c[1]+(at(a)[1]-c[1])*.0,z];if(s<.16){put(P,P,1.1*(1-s/.16),[2.2*fl,1.1*fl,.35*fl],0);for(let j=0;j<8;j++){const g=hsh(j,k+sd)*6.283,l=2.6*(.3+hsh(j,k));put(P,[P[0]-Math.sign(P[0])*l*.5*s/.16,P[1]+Math.sin(g)*l*s/.16,P[2]+Math.cos(g)*l*s/.16],.035,[1.8,.8,.2],3);}}
    if(s<1.5){const e=1-s/1.5,j2=.75+.25*Math.sin(a*31+k);puff([P[0],P[1]+.35,P[2]],.55*e+.2,hsh(k,3),s*.4,.95*e*j2,.9*e);puff([P[0],P[1]+.9+s,P[2]],.6+s*.9,hsh(k,8),Math.min(.95,.2+s*.5),.12*e,.6*e,[1,1,1.1]);lamp([P[0],3,P[2]],[1,.36,.08],.40*e*j2,3.5);}}}}
 if(a<1.3)for(const q of FILM.sparks({n:64,at:[0,0,0],vel:[0,2,3],out:[0,.5,0],power:Math.min(2,pw*1.7),scale:1.7,scrape:.1,seed:sd},a,1/40)){const c=FILM.heatColor(q[6]);put(add(q0,[q[0],q[1],q[2]]),add(q0,[q[3],q[4],q[5]]),.026+.028*q[7],c.map(v=>v*.55*fl),3);}};
// the wet road under my ship: its wash tears spray off it, which drifts back; thin breath of the engines
R.spray=({t,p,puff,air,calm})=>{if(calm)return;for(let k=0;k<12;k++){const u=fr(t*2.1+k/12+.37*hsh(k,3)),g=Math.floor(t*2.1+k/12+.37*hsh(k,3)),s=k%2?1:-1;puff([p[0]+s*(1.5+u*2.4)+hsh(k,g)*.8,.8+u*2.2,p[2]+1.5+u*7],.7+u*2.1,hsh(k,g+5),.25+u*.7,0,.17*Math.sin(u*3.14),[14,14.5,16]);}
 for(const s of[-1,1])for(let k=0;k<5;k++){const u=fr(t*5+k/5);puff([p[0]+s*2.1,p[1]-.2+u*.5,p[2]+5.6+u*4.5],.30+u*.75,hsh(k,s+4),.3+u*.65,0,.13*(1-u),[6,5,4.5]);}};
R.finF=t=>{const a='vec3 c=vec3(texture(S,u+ca).r,texture(S,u).g,texture(S,u-ca).b);';if(!t.includes(a))throw Error('avenue-real: film text not found');
 return t.replace('uniform float T,expo;','uniform float T,expo,shut_;uniform vec2 VPT;').replace(a,`vec2 w=u-VPT;float k=smoothstep(.20,.75,length(w*vec2(1.,.8)))*.026*shut_,j=hash33(ivec3(gl_FragCoord.xy,3)).x-.5;vec3 c=vec3(0);for(int i=0;i<6;i++){vec2 q=u-w*k*((float(i)+.5+j)/6.-.5);c+=vec3(texture(S,q+ca).r,texture(S,q).g,texture(S,q-ca).b);}c/=6.;`);};
// crystals: dark wet glass with an inner light and thin bright edges, their colour kept
R.propF=t=>{const a='e=c*(.35+1.5*a)+vec3(.8,1.,.95)*b;}';if(!t.includes(a))throw Error('avenue-real: crystal text not found');
 return t.replace(a,`vec3 q3=abs(L);float eg=min(min(max(q3.x,q3.y)<.02?1.:min(q3.x,q3.y),q3.z+.02),1.),ln=smoothstep(.055,.012,eg);vec3 rr=reflect(-V,g);float up=smoothstep(.55,.95,rr.y),sd=smoothstep(.6,.95,abs(rr.x));vec3 F=texture(FLD,vec2((W.x+20.)/40.,(10.-W.z)/90.)).rgb;e=c*(.10+.42*a*a)+c*1.5*exp(-dot(L.xy,L.xy)*9.)*(1.-abs(L.z)*.6)+c*ln*1.3+vec3(.75,.9,1.)*(up*.55+sd*.22)*(.4+a)+F*F*.5*a+vec3(1.6,1.9,1.9)*pow(max(dot(rr,normalize(vec3(-.3,.9,.3))),0.),40.);}`);};
window.AVREAL=R;})();

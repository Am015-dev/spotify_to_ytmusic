/* The plastic: one shader for every brick, one for the road, the sky, dust and the finish. Units are studs (one stud = 1).
   Each brick is an instance: place + rounding, turn, size + kind, colour + seed, taper. Rounding stays the same size however long the brick is. */
var GL = {};
GL.vert = `
attribute vec4 iA,iQ,iS,iC,iT; uniform vec3 uEye;
varying vec3 vW,vN,vL,vLn,vLv; varying vec4 vC,vS;
vec3 turn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 place(out vec3 n){ vec3 h=iS.xyz*.5; float r=min(iA.w,min(h.x,min(h.y,h.z))*.9); vec3 p=position*(h-r)+normal*r; n=normal;
  float v=p.y/iS.y+.5; vL=p; p.xz=p.xz*mix(vec2(1.),iT.xy,v)+iT.zw*v; n.y+=(abs(n.x)*(1.-iT.x)*h.x-n.x*iT.z+abs(n.z)*(1.-iT.y)*h.z-n.z*iT.w)/iS.y; return p; }
void main(){ vec3 n; vec3 p=place(n); vLn=normal; vN=turn(iQ,normalize(n)); vW=turn(iQ,p)+iA.xyz; vC=iC; vS=iS; vLv=turn(vec4(-iQ.xyz,iQ.w),vW-uEye); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
GL.common = `
precision highp float; precision highp sampler2D;
uniform vec3 uEye,uSun,uSunC,uSky,uSkyC,uGround,uFog; uniform float uNight,uAdd,uSeed,uTaps,uFar,uFocus,uTime,uGrey; uniform vec4 uLampP[8],uLampC[8],uHeadP,uHeadD;
uniform sampler2D tSunS,tSunD,tSkyS,tSkyD,tMir; uniform mat4 mSunS,mSunD,mSkyS,mSkyD,mMir; uniform vec4 uTexel; uniform samplerCube tEnv; uniform float uEnv,uMir;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.13+7.)*.28+vn(p*4.7+3.)*.15+vn(p*9.9)*.07;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float look(sampler2D t,mat4 m,vec3 w,float rad,float bias){ vec4 q=m*vec4(w,1.); vec3 s=q.xyz/q.w*.5+.5; if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;
  float a=ign(gl_FragCoord.xy+uSeed*5.3)*6.283,l=0.; for(int i=0;i<12;i++){ if(float(i)>=uTaps)break; float r=sqrt((float(i)+.5)/uTaps)*rad,b=a+float(i)*2.4; l+=step(s.z-bias,texture2D(t,s.xy+vec2(cos(b),sin(b))*r).r);} return l/uTaps; }
/* sun: the kept map of the set and the small live map of car and loose bricks */
float sunAt(vec3 w,vec3 n){ vec3 p=w+n*.07; return look(tSunS,mSunS,p,uTexel.x,.0007)*look(tSunD,mSunD,p,uTexel.y,.0009); }
float skyAt(vec3 w,vec3 n){ vec3 p=w+n*.1; return look(tSkyS,mSkyS,p,uTexel.z,.0009)*look(tSkyD,mSkyD,p,uTexel.w,.0012); }
float ggx(vec3 N,vec3 V,vec3 L,float r){ vec3 H=normalize(V+L); float a=r*r,a2=a*a,nh=max(dot(N,H),0.),d=nh*nh*(a2-1.)+1.,nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),k=(r+1.)*(r+1.)/8.,vh=max(dot(V,H),0.); float F=.04+.96*pow(1.-vh,5.); return F*a2/(3.1416*d*d)*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)); }
vec3 lampLight(vec3 w,vec3 N,vec3 V,vec3 alb,float r){ vec3 o=vec3(0.); for(int i=0;i<8;i++){ if(uLampC[i].w<=0.)continue; vec3 d=uLampP[i].xyz-w; float l=length(d),a=uLampC[i].w*max(0.,1.-l/uLampP[i].w); a*=a/(6.+l*l*.35); d/=l; o+=uLampC[i].rgb*a*(alb*max(dot(N,d),0.)+3.*ggx(N,V,d,max(r,.18))); }
  if(uHeadP.w>0.){ vec3 d=w-uHeadP.xyz; float l=length(d); d/=l; float c=smoothstep(.80,.97,dot(d,uHeadD.xyz)); o+=vec3(1.,.9,.7)*uHeadP.w*c/(20.+l*l*.12)*(alb*max(dot(N,-d),0.)+2.*ggx(N,V,-d,max(r,.2))); } return o; }
/* everything a surface gives back. thin = light that comes through coloured plastic */
vec3 lit(vec3 w,vec3 N,vec3 G,vec3 alb,float rough,float metal,float thin,out float sun){ vec3 V=normalize(uEye-w); float nl=dot(N,uSun),nv=max(dot(N,V),.02); sun=dot(G,uSun)>0.?sunAt(w,G):0.;
  float vis=skyAt(w,G); vec3 dif=alb*(1.-metal);
  float wrap=max(0.,(nl+.12)/1.12); vec3 c=dif*uSunC*(wrap*sun);
  c+=pow(dif,vec3(.75))*uSunC*thin*(max(0.,-nl)*.55+.12)*(dot(G,uSun)>0.?sun:.8);
  vec3 sk=uAdd>.5?uSkyC*2.*max(dot(N,uSky),0.)*(dot(G,uSky)>0.?vis:0.):uSkyC*(.5+.5*N.y)*mix(.30,1.,N.y>.3?vis:mix(1.,vis,.5));
  float low=mix(.55,1.,smoothstep(0.,7.,w.y)); c+=dif*(sk+uGround*(.62-.38*N.y)*low);
  c+=uSunC*sun*min(ggx(N,V,uSun,max(rough,.12)),12.)*mix(vec3(1.),alb*12.,metal);
  float F=.04+(max(1.-rough,.04)-.04)*pow(1.-nv,5.); vec3 R=reflect(-V,N); vec3 e=uEnv>.5?textureLod(tEnv,R,rough*6.5).rgb:mix(uGround,uSkyC,smoothstep(-.2,.3,R.y));
  c+=e*mix(vec3(F),alb,metal)*mix(.35,1.,uAdd>.5?1.:vis)*mix(1.,.45+.55*sun,.4);
  if(uNight>0.)c+=lampLight(w,N,V,alb,rough); return c; }
vec3 air(vec3 c,vec3 w){ if(!(dot(c,c)<4e4))c=vec3(.4); float d=length(w-uEye),f=1.-exp(-d*uFar); vec3 v=(w-uEye)/d; vec3 col=uFog*(1.+1.1*pow(max(dot(v,uSun),0.),6.)*(1.-uNight)); return mix(c,col,f*.92); }
float coc(vec3 w){ float d=length(w-uEye); return clamp((d-uFocus*2.6)/(uFocus*9.),0.,1.)+0.001; }
/* moulded plastic seen close: slow waves, hair scratches, a finger mark here and there. Fades out before it can shimmer */
float gWear=0.;
void skin(vec2 u,float seed,float keep,inout vec2 b,inout float r){ u+=seed*vec2(17.3,9.1); vec2 e=vec2(.22,0.); float px=max(length(dFdx(u)),length(dFdy(u)));
  float f0=smoothstep(.5,.1,px); if(f0>0.){ float a=vn(u*1.3); b+=vec2(vn((u+e)*1.3)-a,vn((u+e.yx)*1.3)-a)*.055*f0; }
  float f=smoothstep(.05,.008,px)*keep; if(f<=0.)return;
  for(int i=0;i<3;i++){ float t=float(i)*1.17+.35+seed*3.; mat2 m=mat2(cos(t),sin(t),-sin(t),cos(t)); vec2 q=m*u; float s=vn(vec2(q.x*.9+float(i)*31.,q.y*26.)),g=smoothstep(.86,.93,s)*smoothstep(.45,.7,vn(q*vec2(.7,1.9)+float(i)*9.)); r+=g*.34*f; gWear+=g*f; b+=m[1]*g*.05*f; }
  vec2 c=floor(u/2.6),l=fract(u/2.6)-.5; float k=h1(c+3.7); if(k>.72){ l=(l-(vec2(h1(c),h1(c+9.))-.5)*.5)*2.6; float t=k*40.; l=mat2(cos(t),sin(t),-sin(t),cos(t))*l; float d=length(l*vec2(1.,.72)); float w=smoothstep(.40,.26,d)*(.55+.45*sin(d*78.+3.*vn(l*5.))); r+=w*.26*f; gWear+=w*.35*f; } }
`;
GL.frag = GL.common + `
varying vec3 vW,vN,vL,vLn,vLv; varying vec4 vC,vS;
/* bricks laid in rows: returns distance to the joint, tilts and tints each brick a little */
void laid(vec2 u,vec2 s,float bond,inout vec2 b,inout vec3 c,inout float r,float seed){ float row=floor(u.y/s.y); float x=u.x+mod(row,2.)*bond; vec2 id=vec2(floor(x/s.x),row); vec2 q=vec2(x-id.x*s.x,u.y-row*s.y),o=q-s*.5,d=s*.5-abs(o); float px=max(fwidth(u.x),fwidth(u.y)),f=smoothstep(.55,.12,px);
  float k=h1(id+seed*51.); c*=mix(1.,.90+.20*k,.85); if(k>.93)c*=.86; b+=(vec2(h1(id+4.),h1(id+8.))-.5)*.05*f;
  vec2 bev=smoothstep(.13,.0,d); b+=sign(o)*bev*.75*f; float g=smoothstep(.045+px*.6,.0,min(d.x,d.y)); c*=1.-g*.80*mix(.35,1.,f); r=mix(r,.9,g); }
vec3 room(vec3 p,vec3 v,vec2 cell,float id,out float glow){ vec3 s=vec3(cell,3.4); vec3 q=vec3(fract(p.xy/cell)*cell,0.),iv=1./(v+vec3(1e-4)); vec3 t=(step(vec3(0.),v)*s-q)*iv; t.z=s.z/max(-v.z,1e-3); float m=min(t.x,min(t.y,t.z)); vec3 h=q+v*m; h.z=-h.z; float k=h1(vec2(id,7.)); vec3 w=mix(vec3(.70,.52,.34),vec3(.40,.56,.62),step(.6,k));
  vec3 c=m==t.y?(v.y>0.?vec3(.8):vec3(.35,.22,.13)):w*(m==t.z?1.:.72); if(m==t.z){ float a=step(abs(h.x-cell.x*.62),cell.x*.14)*step(abs(h.y-cell.y*.62),cell.y*.13); c=mix(c,vec3(.75,.2,.15),a); if(h.y<cell.y*.30&&h.x<cell.x*.55)c=vec3(.12,.28,.42); }
  glow=step(.42,h1(vec2(id,3.))); return c*(1.-.16*h.z/1.); }
void main(){ float kind=floor(vS.w+.5),seed=vC.w; vec3 G=normalize(vN),N=G,alb=vC.rgb; float rough=.19,metal=0.,thin=0.; vec3 emi=vec3(0.); vec2 b=vec2(0.);
  vec3 a=abs(vLn); vec2 u; vec3 T,B; vec3 lo=vL+vS.xyz*.5; if(a.y>a.x&&a.y>a.z){u=lo.xz;}else if(a.x>a.z){u=lo.zy;}else{u=lo.xy;}
  vec3 dx=dFdx(vW),dy=dFdy(vW); vec2 ux=dFdx(u),uy=dFdy(u); float det=ux.x*uy.y-ux.y*uy.x; T=(dx*uy.y-dy*ux.y)*(det<0.?-1.:1.); B=(dy*ux.x-dx*uy.x)*(det<0.?-1.:1.);
  if(kind==1.){ if(a.y<.5)laid(u,vec2(4.,1.2),2.,b,alb,rough,seed); else laid(vW.xz,vec2(4.,2.),2.,b,alb,rough,seed); skin(u,seed,.6,b,rough); }
  else if(kind==0.){ alb*=.95+.1*fract(seed*7.7); skin(u,seed,1.,b,rough); }
  else if(kind==2.){ alb=mix(alb,vec3(.055),.6); rough=.62; float g=smoothstep(.12,.05,abs(fract(u.x*1.6)-.5)); if(a.y<.5)b.x+=g*.2; alb*=.8+.5*vn(u*9.); }                /* rubber */
  else if(kind==3.){ float gl; vec3 v=normalize(vLv); vec3 vv=a.x>a.z?vec3(v.z*1.,v.y,-abs(v.x)):vec3(v.x,v.y,-abs(v.z)); vec2 cell=vS.w>0.?vec2(a.x>a.z?vS.z:vS.x,vS.y):vec2(1.); vec3 rm=room(vec3(u,0.),vv,cell,seed*91.,gl); float cur=h1(vec2(seed*33.,1.)); if(cur>.6){ float w=(cur-.6)*1.1*cell.x; if(u.x<w||u.x>cell.x-w)rm=vec3(.85,.80,.70)*(.8+.2*sin(u.x*24.)); } alb=vec3(.012); rough=.05; emi=rm*mix(vec3(.16,.17,.18)*1.3,vec3(1.9,1.25,.62)*gl+.03,uNight); }       /* window with a room behind it */
  else if(kind==4.){ rough=.3; emi=alb*mix(.12,1.,uNight)*(uNight>0.?3.2:1.); thin=.6; }                                                                                /* lamp, neon brick */
  else if(kind==5.){ metal=1.; rough=.22; alb=mix(alb,vec3(.62),.5); }                                                                                                   /* chrome */
  else if(kind==6.){ thin=.85; skin(u,seed,1.,b,rough); }                                                                                                                /* thin coloured plastic: awnings, leaves */
  else if(kind==7.){ rough=.07; thin=.5; emi=alb*.05; }                                                                                                                  /* clear dark plastic: windscreen */
  else if(kind==8.){ if(a.y<.5){ vec2 c=vec2(3.,3.6); vec2 i=floor(u/c),q=fract(u/c)*c; float px=max(fwidth(u.x),fwidth(u.y)),f=smoothstep(1.4,.3,px); vec2 d=min(q,c-q); float w=smoothstep(.45,.45+px,min(d.x,d.y-.15)); vec3 wall=alb; laid(u,vec2(3.,1.2),1.5,b,wall,rough,seed); float k=h1(i+seed*77.); vec3 gl=mix(vec3(.05,.13,.22),vec3(.10,.24,.33),k); b*=1.-w; b+=(vec2(h1(i),h1(i+5.))-.5)*.05*w*f; alb=mix(wall,gl,w); rough=mix(rough,.06,w); emi=w*step(.52,k)*uNight*mix(vec3(1.5,.95,.42),vec3(.65,.95,1.3),step(.88,k))*(.5+k*.6); } }   /* tower front */
  else if(kind==9.){ vec2 w=vW.xz; vec2 e=abs(w); float edge=min(e.x,e.y); if(a.y>.5){ if(edge<32.){ alb=vec3(.50,.46,.39); laid(w,vec2(4.,4.),0.,b,alb,rough,.3); alb*=.86+.24*fbm(w*.35); rough=.42; skin(w,.2,.8,b,rough); } else { laid(w,vec2(16.,16.),0.,b,alb,rough,.7); vec2 q=fract(w)-.5; float d=length(q),px=max(fwidth(w.x),fwidth(w.y)),f=smoothstep(.5,.1,px); float rim=smoothstep(.36,.30,d)*smoothstep(.20,.28,d); b+=q/max(d,.01)*rim*.8*f; vec2 s=q+uSun.xz*.28; alb*=1.-.45*smoothstep(.36,.30,length(s))*smoothstep(.29,.33,d)*f*(1.-uNight); skin(w,.4,.7,b,rough); } } }
  else if(kind==10.){ rough=.5; alb*=.92+.12*vn(vW.xz*.2); }                                                                                                            /* cloud */
  alb=mix(alb,alb*.8+.13,min(gWear,1.)*.30); float dirt=smoothstep(3.2,.0,vW.y)*.22*fbm(vW.xz*1.1+vW.y*.8); if(kind<2.)alb=mix(alb,vec3(.20,.17,.13),dirt);
  if(dot(b,b)>0.&&dot(T,T)>1e-20)N=normalize(G-normalize(T)*b.x*-1.*1.-normalize(B)*b.y*-1.*1.);
  if(uGrey>.5){alb=vec3(dot(vC.rgb,vec3(.3,.5,.2)))*.0+(uGrey>1.5?.9:.5);emi=vec3(0.);rough=.7;thin=0.;}
  float sun; vec3 c=lit(vW,N,G,alb,rough,metal,thin,sun)+emi; gl_FragColor=vec4(air(c,vW),coc(vW)); }`;
/* the road: smooth dark tiles, worn; inlaid lines; puddles after a shower that hold the real mirror picture */
GL.roadV = `varying vec3 vW; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
GL.road = GL.common + `
varying vec3 vW; uniform float uWet;
float bar(float d,float w,float px){return 1.-smoothstep(w-px,w+px,abs(d));}
void main(){ vec2 w=vW.xz; vec3 V=normalize(uEye-vW); float px=max(length(dFdx(w)),length(dFdy(w))),f=smoothstep(.7,.15,px); vec2 s=vec2(4.); vec2 id=floor(w/s),q=w-id*s-s*.5,d=s*.5-abs(q); float k=h1(id),big=fbm(w*.09+3.),mid=fbm(w*.8);
  vec3 alb=vec3(.088,.084,.082)*(.78+.42*k)*(.80+.45*mid); if(k>.94)alb*=1.45; vec2 b=(vec2(h1(id+3.),h1(id+6.))-.5)*.030; float rough=.36+.16*mid;
  /* tyre wear: two tracks a lane, paler and smoother */
  bool ns=abs(w.y)>20.; float ac=ns?w.x:w.y,al=ns?w.y:w.x; bool cross_=abs(w.x)<20.&&abs(w.y)<20.; float lane=abs(abs(ac)-10.); float rut=exp(-pow((lane-3.2)*.8,2.)); alb*=1.+.25*rut; rough-=.05*rut;
  /* lines are tiles let into the road */
  float p2=px*.7+.02; if(!cross_){ float y=bar(abs(ac)-.75,.36,p2)*step(24.,abs(al)); float wh=bar(abs(ac)-18.2,.3,p2)*step(28.,abs(al)); float stop_=bar(abs(al)-23.,.8,p2)*step(1.6,abs(ac))*step(abs(ac),18.4); float z=0.; if(abs(al)>25.5&&abs(al)<31.)z=step(.5,fract(ac/4.+.25))*step(abs(ac),18.)*step(26.,abs(al)); wh=max(max(wh,stop_),z*.9);
    float wear=smoothstep(.72,.40,fbm(w*1.7+11.)-.10*rut); alb=mix(alb,vec3(.86,.52,.03)*(.85+.25*mid),y*wear); alb=mix(alb,vec3(.72,.70,.64)*(.85+.25*mid),wh*wear); rough=mix(rough,.30,max(y,wh)*wear); }
  skin(w,.6,1.,b,rough);
  vec2 bev=smoothstep(.12,0.,d); b+=sign(q)*bev*.6*f; float g=smoothstep(.05+px*.6,0.,min(d.x,d.y)); alb*=1.-g*.75*mix(.4,1.,f);
  /* water stands where the road is low: big noise, the ruts, the kerb */
  float kerb=smoothstep(12.,19.5,abs(ac))*(cross_?0.:1.); float wat=big*1.02+rut*.055+kerb*.10+(k-.5)*.05+(vn(w*1.9)-.5)*.05; float pud=smoothstep(.605,.635,wat)*uWet,damp=smoothstep(.45,.62,wat)*uWet;
  alb*=1.-.45*damp; rough=mix(rough,.17,damp*.7); vec3 N=normalize(vec3(b.x*-1.,1.,b.y*-1.)*vec3(-1.,1.,-1.)); vec2 rip=(vec2(vn(w*1.1+uTime*.35),vn(w*1.1+9.-uTime*.3))-.5)*.010; N=normalize(mix(N,vec3(rip.x,1.,rip.y),pud)); rough=mix(rough,.02,pud); alb=mix(alb,alb*.45,pud);
  if(uGrey>.5){alb=vec3(.2);rough=.8;pud=0.;damp=0.;N=vec3(0.,1.,0.);}
  float vis=skyAt(vW,vec3(0.,1.,0.)),sun=sunAt(vW,vec3(0.,1.,0.)),nv=max(dot(N,V),.02); vec3 sk=uAdd>.5?uSkyC*2.*uSky.y*vis:uSkyC*mix(.25,1.,vis);
  vec3 c=alb*(uSunC*max(dot(N,uSun),0.)*sun+sk+uGround*.3*mix(.5,1.,vis)); c+=uSunC*sun*min(ggx(N,V,uSun,max(rough,.10)),9.);
  float F=mix(.04,.055,pud)+(max(1.-rough,.04)-.04)*pow(1.-nv,mix(5.,4.,pud)); vec3 R=reflect(-V,N); vec3 e; if(uMir>.5){ vec4 m=mMir*vec4(vW,1.); vec2 uv=m.xy/m.w*.5+.5; uv+=N.xz*vec2(.55,.9)/(1.+.02*length(uEye-vW)); e=textureLod(tMir,uv,rough*7.5).rgb; } else e=uEnv>.5?textureLod(tEnv,R,rough*6.5).rgb:uSkyC;
  c+=e*F*.85*(uGrey>.5?0.:1.); if(uNight>0.)c+=lampLight(vW,N,V,alb,rough); gl_FragColor=vec4(air(c,vW),coc(vW)); }`;
GL.skyV = `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`;
GL.sky = GL.common + `varying vec3 vD; uniform vec3 uTop,uMid; void main(){ vec3 v=normalize(vD); float h=max(v.y,0.); vec3 c=mix(uFog,uMid,smoothstep(0.,.16,h)); c=mix(c,uTop,smoothstep(.10,.75,h)); float s=max(dot(v,uSun),0.); c+=uSunC*(pow(s,10.)*.05+pow(s,120.)*.12+smoothstep(.9994,.9998,s)*3.)*(1.-uNight*.7); if(uGrey>.5)c=vec3(.75); gl_FragColor=vec4(c,1.); }`;
/* dust: soft discs, lit by the sun, never fire */
GL.dustV = `attribute vec4 iD; attribute vec2 iE; varying vec2 vU; varying float vK; varying vec3 vW; void main(){ vU=position.xy; vK=iE.x; vec4 v=viewMatrix*vec4(iD.xyz,1.); vW=iD.xyz; float s=iE.y,c=cos(s),n=sin(s); v.xy+=mat2(c,n,-n,c)*position.xy*iD.w; gl_Position=projectionMatrix*v; }`;
GL.dust = GL.common + `varying vec2 vU; varying float vK; varying vec3 vW; void main(){ float d=length(vU),n=fbm(vU*2.2+vK*37.+vW.xz*.05); float a=smoothstep(1.,.15,d+ (n-.5)*.9)*vK; a*=smoothstep(9.,24.,length(vW-uEye)); if(a<.004)discard; vec3 c=vec3(.62,.55,.45)*(uSunC*.42*mix(.6,1.,vU.y*.5+.5)+uSkyC*.75+uGround*.4); gl_FragColor=vec4(air(c,vW),a); }`;
GL.full = `varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
/* half-size copies: rgb = far picture weighted by how far, second target = what shines */
GL.down = `precision highp float; varying vec2 vU; uniform sampler2D t; uniform vec2 uPx; uniform float uMode; vec4 g(vec2 o){ vec4 c=texture2D(t,vU+o*uPx); if(uMode<.5){ float w=clamp(c.a,0.,1.); return vec4(min(c.rgb,vec3(20.))*w,w);} if(uMode<1.5){ float l=max(c.r,max(c.g,c.b)); return vec4(min(c.rgb,vec3(14.))*smoothstep(1.1,2.6,l),1.);} return c; } void main(){ gl_FragColor=(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25; }`;
GL.blur = `precision highp float; varying vec2 vU; uniform sampler2D t; uniform vec2 uPx; void main(){ vec4 c=texture2D(t,vU)*.227; c+=(texture2D(t,vU+uPx*1.385)+texture2D(t,vU-uPx*1.385))*.316; c+=(texture2D(t,vU+uPx*3.231)+texture2D(t,vU-uPx*3.231))*.0703; gl_FragColor=c; }`;
GL.finish = `precision highp float; varying vec2 vU; uniform sampler2D t,tFar,tGlow,tGlow2; uniform float uDof,uBloom,uExp,uGrain,uSeed,uNight,uGrey; uniform vec2 uAsp;
vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec4 a=texture2D(t,vU); vec3 c=a.rgb; if(uDof>0.){ vec4 f=texture2D(tFar,vU); c=mix(c,f.rgb/max(f.a,1e-3),smoothstep(.04,.5,a.a)*uDof*step(1e-3,f.a)); } if(uBloom>0.)c+=(texture2D(tGlow,vU).rgb*.5+texture2D(tGlow2,vU).rgb*.5)*uBloom;
  vec2 q=(vU-.5)*uAsp; c*=1.-.30*dot(q,q); c*=uExp; c=mix(c*vec3(.97,1.,1.05),c,smoothstep(0.,.25,dot(c,vec3(.33)))); c=film(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uGrey>.5?1.:1.16); c=pow(max(c,0.),vec3(1./2.2)); float g=fract(sin(dot(gl_FragCoord.xy+uSeed,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*uGrain*(1.2-l); gl_FragColor=vec4(c,1.); }`;
GL.add = `precision highp float; varying vec2 vU; uniform sampler2D t; uniform float uK; void main(){ vec4 c=texture2D(t,vU); gl_FragColor=vec4(min(c.rgb,vec3(30.)),c.a)*uK; }`;

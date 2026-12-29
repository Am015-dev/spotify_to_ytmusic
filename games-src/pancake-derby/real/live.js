/* Pancake Derby: the live picture (PDLive). Table, slices, napkins, cup, dice and runners are drawn into ONE buffer of plain light, then one lens (softness by distance), one air (dust beams, veil) and one
   film curve go over all of it. The table comes as its light with and without sun (real/part.py), before any film curve. Skins and paint of the runners come from real/mesh.cpp, lamps as in real/trace.h.
   The sun throws one shadow map: runner on slice, on neighbour, on itself. Slice and neighbours take sky away and give their colour back. */
window.PDLive = (function () { 'use strict';
  var SUN = [-.7379, .527, -.4216], R0 = .655, H = .29, PI = Math.PI, gl, cv, prog, dep, M = {}, D, tex = {}, w = {}, noCmp, tab, flat, lens, none, side0, OFF = +new URLSearchParams(location.search).get('pass') || 0, calls = 0, tris = 0;
  var pale = ['b4c6ff', 'bfe060', 'ffa3aa', 'ffe58a', 'a868d8', '7d4b2c', 'f8dfa2'].map(hex), fried = ['4668d8', '6f9020', 'c9484a', 'd98a18', '64288c', '3a1c0d', 'c47a26'].map(hex), limb = ['2f3f9a', '4d7a20', 'a81f34', 'a8620c', '5c2388', '331609', '96591c'].map(hex), shoe = ['f2b632', 'd8502a', 'f6ead8', '23857e', 'e89a34', 'df90ac', '3f68c0'].map(hex);
  function hex(h) { return [0, 2, 4].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  /* ---- matrices: columns, as the card wants them ---- */
  function mul(a, b) { var o = new Float32Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; }
  function T(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; } function S(x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; }
  function RX(r) { var c = Math.cos(r), s = Math.sin(r); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; } function RY(r) { var c = Math.cos(r), s = Math.sin(r); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; } function RZ(r) { var c = Math.cos(r), s = Math.sin(r); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  function chain() { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = mul(m, arguments[i]); return m; } function pt(m, p) { return [0, 1, 2].map(function (i) { return m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]; }); }
  function back(m, d) { return [0, 4, 8].map(function (i) { return m[i] * d[0] + m[i + 1] * d[1] + m[i + 2] * d[2]; }); } function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  var VS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec4 aP; layout(location=1) in vec4 aN; layout(location=2) in vec4 aC;   // place + light let through, direction + own shade, colour + rough and shiny
uniform mat4 V, G; uniform int kind, self, OFF; uniform vec3 ns, tint, A, B, C, e; uniform float rad, top; uniform vec2 pool; uniform vec4 O[7]; uniform vec3 Oc[7]; uniform vec3 SUN;
out vec3 P, N, Q, alb, occl, bounce; out vec4 m; out float gob;
uint hs(ivec3 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(p.z)*2147483647u+1274126177u;h=(h^h>>13)*1274126177u;h^=h>>16;h*=2246822519u;return h^h>>15;}
float h1(ivec3 p){return float(hs(p))*2.3283064e-10;}
float noise(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 float a=mix(mix(h1(i),h1(i+ivec3(1,0,0)),f.x),mix(h1(i+ivec3(0,1,0)),h1(i+ivec3(1,1,0)),f.x),f.y),b=mix(mix(h1(i+ivec3(0,0,1)),h1(i+ivec3(1,0,1)),f.x),mix(h1(i+ivec3(0,1,1)),h1(i+ivec3(1,1,1)),f.x),f.y);return mix(a,b,f.z)*2.-1.;}
void main(){
 vec3 p=aP.xyz*8.19175,n=aN.xyz; float ao=aN.w; Q=p; alb=aC.rgb*aC.rgb*tint; float rc=floor(aC.a*255.+.5); m=vec4(floor(rc/16.)/15.,mod(rc,16.)/15.,aP.w,1.);
 if(kind==1){ float t=aP.x*32767./4000.,g=aP.y*32767./4000.; vec3 b=B*2.-(A+C)*.5,q=mix(mix(A,b,t),mix(b,C,t),t),d=normalize(mix(b-A,C-b,t)),s=normalize(cross(abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0),d)),r=cross(d,s); n=s*cos(g)+r*sin(g); p=q+n*rad*(1.+.12*noise(q*14.)); Q=p; alb=tint*(.8+.35*noise(p*9.)); m=vec4(.55,.15,.05,1.); ao=mix(.35,1.,smoothstep(0.,.35,t)); }
 if(kind==2){ n=normalize(p); p=n; Q=n; float l=dot(e,e)>.5?smoothstep(-.02,.02,dot(n,e)):0.; p*=1.+.085*l; ao=1.; m=vec4(.62,.16,.10,1.); }
 vec4 x=G*vec4(p,1.); P=x.xyz; N=normalize(mat3(G)*(n*ns));
 float occ=0.; vec3 bo=vec3(0);
 for(int j=0;j<7;j++){ if(j==self||O[j].w==0.)continue; vec3 d=O[j].xyz-P; float F; vec3 dn=normalize(d); float r=abs(O[j].w);
  if(O[j].w>0.) F=max(0.,dot(N,dn)*.85+.15)*r*r/max(dot(d,d),r*r);
  else { float dh=max(abs(d.y)-.29,.02),cv=1.-smoothstep(r-dh*.4,r+dh*1.3,length(d.xz)); cv*=1./(1.+dh*dh*1.4); F=max(cv*clamp(.45+.55*N.y*sign(d.y),0.,1.),.55*max(0.,dot(N,dn))*r*r/max(dot(d,d),r*r)*(1.-cv)); }
  occ+=F; bo+=F*Oc[j]*(.30+1.5*max(0.,dot(-dn,SUN))); }
 float h=max(0.,P.y-top),sl=1./(1.+h*h*1.6),dn=.5-.5*N.y; bo+=dn*mix(vec3(.05,.03,.02),vec3(.62,.27,.085),sl)*(1.-min(occ,.9)*.6);
 if(OFF==5){occ=0.;bo=vec3(.09);ao=1.;}
 occl=vec3(clamp(1.-occ,.06,1.),ao,h); gl_Position=V*x; 
 vec3 q=P-SUN*(P.y/SUN.y); float nn=.16*noise(q*.5)+.05*noise(q*1.7),ee=length(vec2(q.x/pool.x,(q.z-.25)/pool.y))+nn,b1=abs(q.z-.30*q.x-pool.y*.66),c1=abs(q.z-.30*q.x+pool.y*.98); gob=mix(1.,.05,smoothstep(.90,1.22,ee))*mix(.30,1.,smoothstep(.10,.34,b1))*mix(.30,1.,smoothstep(.10,.34,c1));
 bounce=bo*ao*mix(.22,1.,gob)*.78; }`   /* bread in the dark gives no light back */;
  var SHADOW = `uniform mat4 L; uniform highp sampler2DShadow sm; uniform sampler2D sr; uniform vec3 SUN; uniform int OFF;
float rnd(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
float sun(vec3 p,float lo,float k){ if(OFF==6)return 1.; vec3 s=(L*vec4(p,1.)).xyz*.5+.5; if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998))))return 1.; float a=rnd()*6.2832,r=lo;
 if(k>0.){ float z=0.,c=0.; for(int i=0;i<6;i++){float g=float(i)*2.4+a;float t=texture(sr,s.xy+vec2(cos(g),sin(g))*sqrt((float(i)+.5)/6.)*.0075).r;if(t<s.z-.0006){z+=t;c++;}} if(c>0.)r=clamp((s.z-z/c)*k,lo,.0045); }
 float v=0.; for(int i=0;i<16;i++){float g=float(i)*2.4+a; v+=texture(sm,vec3(s.xy+vec2(cos(g),sin(g))*sqrt((float(i)+.5)/16.)*r,s.z-.0004));} return v*.0625; }\n`;
  var ENC = `vec3 enc(vec3 c){c=max(c,0.);return pow(c/(1.+c),vec3(1./2.2));} vec3 dec(vec3 e){e=pow(e,vec3(2.2));return e/max(1.-e,vec3(.015));}\n`;
  var FILM = `vec3 film(vec3 c){ if(OFF==1)return pow(clamp(c*.95,0.,1.),vec3(1./2.2)); vec3 x=max(c,0.)*1.25,y=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); y=pow(y,vec3(1./2.2)); float a=dot(y,vec3(1./3.)); y=a+(y-a)*1.02; return clamp(y+pow(1.-a,3.)*vec3(-.006,.002,.022),0.,1.); }\n`;
  var FS = `#version 300 es
precision highp float; precision highp int; in vec3 P,N,Q,alb,occl,bounce; in vec4 m; in float gob; out vec4 o;
uniform int kind, self; uniform vec3 eye, look, e, up, side, tint, zf; uniform vec4 frame; uniform float far, skin; uniform mat4 cake; uniform sampler2D cr_;
` + SHADOW + ENC + `
const float KS=.80, KB=.90;   // the paint of the runners: as strong and as bright as toast and wood beside them (proof/live/match.js)
vec4 crust(vec3 q,float w,float lod){ int i=self; vec2 a=(vec2(float(i%4),float(i/4))+clamp(q.xz/1.44+.5,.01,.99))*256.,b=vec2((atan(q.z,q.x)/6.28319+.5)*1024.,512.+72.*(float(i)+clamp(.5-q.y/.64,.04,.96))); a/=vec2(1024.,2048.); b/=vec2(1024.,2048.);
 return vec4(mix(textureLod(cr_,b,lod).rgb,textureLod(cr_,a,lod).rgb,w),mix(textureLod(cr_,b+vec2(0.,.5),lod).r,textureLod(cr_,a+vec2(0.,.5),lod).r,w)); }   // skin of this body: face and rim, colour and relief (real/blend/bodies.py)
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.;}
vec3 sky(vec3 d){ if(OFF==1)return vec3(.35); vec3 c=mix(vec3(.085,.070,.060),vec3(.16,.15,.16),ss(-.1,.9,d.y)); c+=vec3(.10,.16,.27)*ss(-.3,.9,d.x)*.9; c+=vec3(.24,.14,.07)*ss(.2,1.,-d.x)*.8; return c*.33; }
vec3 panes(vec3 d,float r){ vec3 z=normalize(vec3(-.62,.70,.42)),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x); float c=dot(d,z); if(c<.3)return vec3(0); float a=dot(d,x)/c,b=dot(d,y)/c,w=.02+r*.5; return vec3(7.,6.1,4.7)*(ss(.42+w,.42-w,abs(a))*ss(.62+w,.62-w,abs(b))*mix(ss(.025,.025+w,abs(a))*ss(.02,.02+w,abs(abs(b)-.2)),.85,min(1.,r*3.)))/(1.+r*9.); }
float D(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);} float g1(float nx,float a){return 2.*nx/(nx+sqrt(a*a+(1.-a*a)*nx*nx));}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P),c=mix(vec3(dot(alb,vec3(.35,.5,.15))),alb,KS)*vec3(1.,.95,.86)*KB; float rough=m.x,coat=m.y,tr=m.z,cr=.10+.25*rough*rough,ao=occl.y; if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.02);
 if(kind==2){ vec3 q=normalize(Q); float k=dot(q,look),fw=fwidth(k)*.8; c=vec3(.40,.345,.265); c=mix(c,vec3(.16,.055,.018),ss(.835-fw,.835+fw,k)); c=mix(c,vec3(.008,.005,.004),ss(.90-fw,.90+fw,k)); cr=.16; float l=dot(q,e); if(dot(e,e)>.5&&l>0.){ c=tint*(1.+.3*noise(Q*9.)); coat=.15; rough=.6; cr=.3; } ao=mix(.30,1.,ss(-.15,.55,dot(q,zf)))*(dot(e,e)>.5?mix(1.,.55,ss(-.30,0.,l)*step(l,0.)):1.); }
 else { float b=noise(Q*46.); c*=1.+.10*b*(1.-coat); if(OFF!=3){ vec3 g=vec3(noise(Q*46.+3.),b,noise(Q*46.+7.)); n=normalize(n+(g-n*dot(g,n))*.10*(1.-coat*.8)); } else n=normalize(cross(dFdx(P),dFdy(P))); }
 if(skin>0.&&OFF!=3){ vec3 q=(cake*vec4(Q,1.)).xyz; float w=ss(.14,.26,abs(q.y)),lod=max(0.,log2(length(fwidth(q))*150.)-.3); float dry=skin*(1.-ss(.42,.75,coat))*(1.-ss(.12,.19,tr)); dry*=max(ss(.205,.245,abs(q.y)),self>4?ss(.50,.57,max(abs(q.x),abs(q.z))):ss(.50,.58,length(q.xz))); vec2 mo=abs(cake[1][1]-1.)>.01?vec2(q.x/.25,(q.z-.24)/.25+(q.y<0.?9.:0.)):vec2(q.x/.25,(q.y+.11)/.085+(q.z<.3?9.:0.)); dry*=ss(.92,1.08,length(mo)); vec4 k=crust(q,w,lod); vec3 sx=dFdx(P),sy=dFdy(P),r1=cross(sy,n),r2=cross(n,sx); float h=k.a,dt=dot(sx,r1),hx=crust(q+dFdx(q),w,lod).a-h,hy=crust(q+dFdy(q),w,lod).a-h; n=normalize(abs(dt)*n-sign(dt)*.05*dry*(hx*r1+hy*r2)); vec3 t=pow(k.rgb,vec3(2.2)); t=mix(vec3(dot(t,vec3(.35,.5,.15))),t,KS)*vec3(1.,.95,.86)*KB; c=mix(c,t,dry); rough=mix(rough,.90,.7*dry); }
 if(OFF==2&&kind!=2)c=mix(vec3(.5,.3,.12),c,.25); if(OFF==4){rough=.55;coat=0.;} if(OFF==7)tr=0.; if(OFF==8){coat=0.;rough=.8;}
 float nv=max(.03,dot(n,v)),vis=dot(n,SUN)>-.2||tr>0.?sun(P+n*.022,.0011,.05):0.,a1=max(.05,rough*rough),a2=max(.012,cr*cr),fc=coat*(.04+.96*pow(1.-nv,5.)),fs=.04+(max(1.-rough,.04)-.04)*pow(1.-nv,5.); vec3 r=vec3(0);
 vec3 ld[4],lc[4]; ld[0]=SUN;lc[0]=vec3(4.4,2.816,1.496)*gob*vis; ld[1]=normalize(vec3(.62,.60,-.50));lc[1]=vec3(.17,.26,.42)*occl.x; ld[2]=normalize(vec3(-.30,.42,-.86));lc[2]=vec3(1.35,.74,.32)*occl.x; ld[3]=normalize(vec3(.35,.62,.75));lc[3]=vec3(.225,.165,.115)*mix(.30,1.,occl.x);
 if(OFF==10){lc[1]=lc[2]=vec3(0);} if(OFF==12)lc[2]*=.15;
 for(int i=0;i<4;i++){ float nd=dot(n,ld[i]); float w=tr*.8+.05; r+=c*lc[i]*max(0.,(nd+w)/(1.+w))*(i==0?1.:mix(ao,1.,.4)); if(tr>0.&&nd<0.)r+=c*vec3(1.,.8,.5)*tr*min(1.,.2-nd)*lc[i]*.35; if(nd<=0.)continue; vec3 h=normalize(ld[i]+v); float nh=max(0.,dot(n,h)); r+=lc[i]*(fs*D(nh,a1)*g1(nd,a1)*g1(nv,a1)*(1.-fc)+fc*min(16.,D(nh,a2)*g1(nd,a2)*g1(nv,a2)))/(4.*nv)*3.14159*.8; }
 if(tr>0.)r+=c*vec3(4.4,3.1,2.)*gob*tr*(.10+.16*max(0.,dot(-v,SUN)+.6))*ao*occl.x*(OFF==6?1.:.4+.6*sun(P+n*.05+SUN*.5,.004,.05));   /* the low sun from behind glows in syrup, cream and fruit */
 vec3 am=sky(n)*(.62+.38*n.y)*occl.x*ao*1.2+bounce; r+=c*am*(1.-fc);
 vec3 rd=reflect(-v,n); float so=clamp(ao*occl.x*1.2,0.,1.); if(OFF!=8){ vec3 en=mix(vec3(.10,.055,.025),sky(rd),ss(-.25,.15,rd.y)); r+=en*(fc+fs*.5)*so+panes(rd,cr)*fc*so; }
 if(OFF>99){o=vec4(float(self+1)/8.,0,0,1);return;} vec2 s=(gl_FragCoord.xy*frame.zw+frame.xy); s.y=1.-s.y; float dd=pow(clamp((length(eye-P)-far)/14.,0.,1.),1.1); if(OFF!=11)r=r*(1.-.5*dd)+dd*vec3(.06,.0375,.0225);
 if(OFF!=1)r*=.98+.36*dot(n,vec3(-.77,.60,.21));   // the window side of a body light, the other in the room's shade, eyes too
 r/=1.+.16*max(r.r,max(r.g,r.b)); o=vec4(enc(r),1.); }`;   // share 1: here the lens has to soften, the table is soft already
  /* what lies under the runners: shadow (the table picture without sun shows through), the dark at the foot, and the runner's colour thrown on the bread */
  var GV = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 V; out vec3 P; void main(){P=p;gl_Position=V*vec4(p,1.);}`, GF = `#version 300 es
precision highp float; precision highp int; in vec3 P; out vec4 o; uniform vec4 O[7]; uniform vec3 Oc[7]; uniform vec4 foot[7]; uniform sampler2D ta, tb, tm; uniform vec2 px; uniform vec4 frame;
` + SHADOW + ENC + `
void main(){ float near=9.; for(int j=0;j<7;j++)if(O[j].w!=0.){ vec3 d=P-O[j].xyz; float t=clamp(-dot(d.xz,SUN.xz)/dot(SUN.xz,SUN.xz),0.,2.4); near=min(near,length(d.xz+SUN.xz*t)); } if(near>1.5)discard;
 float s=1.-sun(P+vec3(0,.012,0),.0010,.045),oc=0.; vec3 bo=vec3(0);
 for(int j=0;j<7;j++){ float r=abs(O[j].w); if(r==0.)continue; vec3 d=O[j].xyz-P; float l=length(d.xz),F; if(d.y<0.)continue; if(O[j].w>0.)F=.75*d.y*r*r/pow(max(dot(d,d),r*r),1.5); else { float dh=max(d.y-.29,.02); F=(1.-smoothstep(r-.05-dh*.4,r+.10+dh*1.3,l))/(1.+dh*dh*2.); } oc+=F; bo+=Oc[j]*F*(1.-smoothstep(.0,1.5,l)); 
  vec3 f=foot[j].xyz; if(foot[j].w>0.)for(int k=-1;k<2;k+=2){ vec2 q=P.xz-f.xz-vec2(float(k)*.25,.05); float e=dot(q,q); oc+=foot[j].w*(1.5*exp(-e/.045)+1.6*exp(-e/.014)); } }
 float ed=1.-smoothstep(.8,1.5,near); oc*=ed; bo*=ed; s*=1.-smoothstep(1.3,1.5,near); if(OFF==5){oc=0.;bo=vec3(0);} oc=clamp(oc*1.25,0.,.92); float k=1.-oc*.86; vec2 q=gl_FragCoord.xy*frame.zw+frame.xy; q.y=1.-q.y; vec2 y=gl_FragCoord.xy*px; o=vec4(enc(mix(dec(texture(ta,q).rgb),dec(texture(tb,q).rgb),max(s,texture(tm,vec2(y.x,1.-y.y)).a))*k+bo*vec3(.34,.20,.10)*.55),0.); }`;
  /* whole pages: the table, the flat things on it (made for the film curve, so it is taken off them first), and the lens with the film */
  var PV = `#version 300 es
out vec2 u; void main(){ u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(u*2.-1.,0.,1.); }`, TF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D ta, tb, tm; uniform vec4 frame;
` + ENC + `void main(){ vec2 q=gl_FragCoord.xy*frame.zw+frame.xy; q.y=1.-q.y; float m=texture(tm,vec2(u.x,1.-u.y)).a; vec3 a=dec(texture(ta,q).rgb); if(m>.003)a=mix(a,dec(texture(tb,q).rgb),m); o=vec4(enc(a),0.); }`, UF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D tu, ta; uniform vec4 frame;
` + ENC + `void main(){ vec4 t=texture(tu,vec2(u.x,1.-u.y)); if(t.a<.004)discard; vec3 w=t.rgb/t.a; vec2 q=gl_FragCoord.xy*frame.zw+frame.xy; q.y=1.-q.y;
 if(w.r>.45&&w.g<.35*w.r&&abs(w.r-w.b)<.16){ vec3 b=dec(texture(ta,q).rgb); o=vec4(enc(b*vec3(.115,.060,.034)+.004)*t.a,t.a); return; }   // burnt in: the crumb of the toast stays to be seen
 if(w.g>.45&&w.r<.35*w.g&&abs(w.g-w.b)<.16){ vec3 b=dec(texture(ta,q).rgb); float l=smoothstep(.01,.16,dot(b,vec3(.4))); o=vec4(enc(b+vec3(.62,.46,.28)*(.70+.30*l))*t.a,t.a); return; }   // chalk: only the raised iron takes it
 vec3 y=pow(min(t.rgb/t.a,vec3(.985)),vec3(2.2)),A=2.51-2.43*y,B=.03-.59*y,x=(-B+sqrt(B*B+.56*A*y))/(2.*A); o=vec4(enc(x/1.25)*t.a,t.a); }`, LF = `#version 300 es
precision highp float; precision highp int; in vec2 u; out vec4 o; uniform sampler2D ts; uniform vec2 px; uniform vec4 frame; uniform vec3 lens; uniform int OFF;
` + ENC + FILM + `void main(){ vec2 s=gl_FragCoord.xy*frame.zw+frame.xy; s.y=1.-s.y; vec4 c=textureLod(ts,u,0.),b=c;
 float z=lens.x/max(lens.y+s.y,.05),R=lens.z*(.34+2.2*abs(1.-z)); for(int i=0;i<8;i++){ float g=float(i)*2.4+.4; b+=textureLod(ts,u+vec2(cos(g),sin(g))*sqrt((float(i)+.7)/8.)*R*px,0.); } b/=9.; vec3 k=mix(c.rgb,b.rgb,smoothstep(0.,.35,max(b.a,c.a))),a=vec3(0); for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px*.9*lens.z;a+=textureLod(ts,u+d,0.).rgb;} k+=clamp((c.rgb-a*.25)*.5,-.09,.09); vec3 r=dec(clamp(k,0.,.99));   // the same sharpening for bread, iron and runners
 if(OFF!=12)r=mix(r,dec(textureLod(ts,u,4.5).rgb),.045);
 if(OFF!=11){ float t=s.y*.9-s.x*.42; vec3 q=(t-vec3(.02,.17,.31))/vec3(.05,.035,.05); r+=(1.-.7*max(b.a,c.a))*dot(exp(-q*q),vec3(1.,.8,.7))*pow(clamp(1.05-s.x*.8-s.y*.95,0.,1.),1.5)*vec3(.20,.125,.065); }
 vec2 v=s-vec2(.5,.47); r*=1.-.30*pow(clamp((v.x*v.x*1.2+v.y*v.y)/.5,0.,1.),1.3); r=film(r); float n=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5; o=vec4(r+n*.022*(1.-r*.6),1.); }`;
  var DV = VS.replace(/float occ=0\.[\s\S]*?gl_Position=V\*x;[\s\S]*$/, 'alb=vec3(0);occl=vec3(0);gob=0.;bounce=vec3(0);gl_Position=V*x;}'), DF = `#version 300 es
precision mediump float; void main(){}`;
  function make(v, f) { var p = gl.createProgram(); [[v, gl.VERTEX_SHADER], [f, gl.FRAGMENT_SHADER]].forEach(function (s) { var h = gl.createShader(s[1]); gl.shaderSource(h, s[0]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('shader ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link ' + gl.getProgramInfoLog(p)); var o = { p: p, u: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; o.u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return o; }

  /* ---- the skins ---- */
  function mesh(P4, B, I) { var a = gl.createVertexArray(); gl.bindVertexArray(a); function buf(t, d) { var b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); } buf(gl.ARRAY_BUFFER, P4); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, true, 8, 0); buf(gl.ARRAY_BUFFER, B); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 8, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 8, 4); buf(gl.ELEMENT_ARRAY_BUFFER, I); gl.bindVertexArray(null); return { a: a, n: I.length, t: I.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; }
  function unpack(buf, J) {
    var b = new Uint8Array(buf), at = 0;
    Object.keys(J).forEach(function (name) { var m = J[name][0], f = J[name][1], p = new Int16Array(m * 4), c = new Uint8Array(m * 8), s = new Int8Array(c.buffer), k, j, v, x = [0, 0, 0], hi = 0;
      for (k = 0; k < 3; k++) { v = 0; for (j = 0; j < m; j++) { v = (v + b[at + j] + (b[at + m + j] << 8)) << 16 >> 16; p[j * 4 + k] = v; if (k === 1 && v > hi) hi = v; } at += 2 * m; }
      if (!J[name][2]) for (k = 0; k < 9; k++) { v = 0; for (j = 0; j < m; j++) { v = v + b[at + j] & 255; if (k === 8) p[j * 4 + 3] = v * 128; else if (k === 3) s[j * 8 + 3] = v >> 1; else c[j * 8 + k] = v; } at += m; }
      var I = m < 65536 ? new Uint16Array(f) : new Uint32Array(f); v = 0; for (j = 0; j < f; j++) { k = b[at + j] | b[at + f + j] << 8 | b[at + 2 * f + j] << 16; v += k >>> 1 ^ -(k & 1); I[j] = v; } at += 3 * f; M[name] = mesh(p, c, I); M[name].hi = hi / 4000; });
    grid('tube', 12, 10, function (a, b) { return [a, b * 2 * PI, 0]; }); grid('ball', 18, 24, function (a, b) { var t = a * PI, f = -b * 2 * PI; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; });
  }
  function grid(name, n, m, f) { var p = new Int16Array((n + 1) * (m + 1) * 4), c = new Uint8Array((n + 1) * (m + 1) * 8), I = [], i, j; for (i = 0; i <= n; i++) for (j = 0; j <= m; j++) { var q = f(i / n, j / m), k = (i * (m + 1) + j) * 4; p[k] = q[0] * 4000; p[k + 1] = q[1] * 4000; p[k + 2] = q[2] * 4000; if (i < n && j < m) { k /= 4; I.push(k, k + 1, k + m + 2, k, k + m + 2, k + m + 1); } } M[name] = mesh(p, c, new Uint16Array(I)); }
  function load(url, J) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('no unpacker'));
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, depth: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !/[?&]q=/.test(location.search) }); if (!gl) return Promise.reject(new Error('no 3D'));   // drawn by the processor alone it would crawl: then the painted runners; ?q=1 is for the tests
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); PDLive.ready = false; if (PDLive.lost) PDLive.lost(); });
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('runners ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { pic('crust', i, 1); ok(b); }; i.onerror = function () { no(new Error('crust')); }; i.src = url.replace('runners.bin', 'cakes.webp'); }); }).then(function (b) {
      unpack(b, J); prog = make(VS, FS); dep = make(DV, DF); D = make(GV, GF); tab = make(PV, TF); flat = make(PV, UF); lens = make(PV, LF); none = gl.createVertexArray(); tex.fs = gl.createFramebuffer(); tex.fr = gl.createFramebuffer(); tex.rc = gl.createRenderbuffer(); tex.rd = gl.createRenderbuffer();
      tex.sm = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.sm); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      noCmp = gl.createSampler(); gl.samplerParameteri(noCmp, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(noCmp, gl.TEXTURE_MAG_FILTER, gl.NEAREST); tex.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      PDLive.ready = true; });
  }

  /* ---- the place: lens, sun, the slices as plain blocks that only catch shadow ---- */
  function pic(k, src, mip) { if (!tex[k]) { tex[k] = gl.createTexture(); } gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D); wrap(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); }
  function wrap(f) { [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); }
  /* the buffer of light: four samples a point, then the plain picture with smaller copies of itself */
  function room(W, H) {
    if (w.W === W && w.H === H) return; w.W = W; w.H = H; var n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); gl.bindRenderbuffer(gl.RENDERBUFFER, tex.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, W, H); gl.bindRenderbuffer(gl.RENDERBUFFER, tex.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fs); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, tex.rc); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, tex.rd);
    if (tex.ts) gl.deleteTexture(tex.ts); tex.ts = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.ts); gl.texStorage2D(gl.TEXTURE_2D, 6, gl.RGBA8, W, H); wrap(gl.LINEAR_MIPMAP_LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fr); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.ts, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function stage(P, v, WW, HH, dpr, sun, shade, slices, wide) {
    cv.width = Math.round(WW * dpr); cv.height = Math.round(HH * dpr); var C = P.cam, n = 2, f = 60, ax = 2 / WW, ay = -2 / HH, x0 = ax * (C.cx * v.k + v.x) - 1, y0 = 1 + ay * (C.cy * v.k + v.y), F = C.f * v.k, Z = (f + n) / (f - n), z1 = -2 * f * n / (f - n);
    var view = [1, C.y[0], -C.z[0], 0, 0, C.y[1], -C.z[1], 0, 0, C.y[2], -C.z[2], 0, -C.o[0], -(C.y[1] * C.o[1] + C.y[2] * C.o[2]), C.z[1] * C.o[1] + C.z[2] * C.o[2], 1];   // third row: distance in front of the lens
    w.V = mul([ax * F, 0, 0, 0, 0, -ay * F, 0, 0, x0, y0, Z, 1, 0, 0, z1, 0], view); w.eye = C.o; w.pool = wide ? [7.0, 5.3] : [4.6, 7.2]; w.top = P.top; w.far = P.far || 15.1; w.frame = [-v.x / v.k / C.w, 1 - (HH - v.y) / v.k / C.h, 1 / dpr / v.k / C.w, 1 / dpr / v.k / C.h];
    var b = nrm([SUN[2], 0, -SUN[0]]), up = [SUN[1] * b[2] - SUN[2] * b[1], SUN[2] * b[0] - SUN[0] * b[2], SUN[0] * b[1] - SUN[1] * b[0]], h = Math.max(P.rx, P.rz) + 1.9, c = [0, 1, 0], q = 1 / h, d = 1 / 16; function dt(a) { return a[0] * c[0] + a[1] * c[1] + a[2] * c[2]; }
    w.L = [b[0] * q, up[0] * q, -SUN[0] * d, 0, b[1] * q, up[1] * q, -SUN[1] * d, 0, b[2] * q, up[2] * q, -SUN[2] * d, 0, -dt(b) * q, -dt(up) * q, dt(SUN) * d, 1];
    var g = [], X = 14; function quad(a, b, c, d) { g.push.apply(g, [].concat(a, b, c, a, c, d)); } quad([-X, .02, X], [X, .02, X], [X, .02, -X / 2 - 1], [-X, .02, -X / 2 - 1]);
    slices.forEach(function (s, i) { var c = Math.cos(s.yaw), n = Math.sin(s.yaw), K = P.slabs ? P.slabs[i] : [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(function (e) { var x = e[0] * .72, z = e[1] * .72; return [s.x + x * c + z * n, s.z - x * n + z * c]; }), N = K.length; K.forEach(function (a, k) { var b = K[(k + 1) % N]; g.push(s.x, P.top, s.z, a[0], P.top, a[1], b[0], P.top, b[1]); quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], P.top, b[1]], [a[0], P.top, a[1]]); }); });
    if (!w.g) { w.g = gl.createVertexArray(); w.gb = gl.createBuffer(); } gl.bindVertexArray(w.g); gl.bindBuffer(gl.ARRAY_BUFFER, w.gb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); w.gn = g.length / 3;
    if (side0 !== sun.src) { side0 = sun.src; pic('ta', sun, 1); pic('tb', shade, 1); } room(cv.width, cv.height);
    /* the lens: how deep the table is at a height of the picture (a little above it, where the runners are), and a softness in points of this screen */
    w.lens = [0, 0, dpr * v.k * C.w / 524 * (wide ? .45 : 1)]; (function () { var g = C.y[1], j = C.z[1], yc = C.cy / C.h;   /* depth at height s: (o.y - .9) / (j + g * (s - yc) * h / f) */
      var m = g * C.h / C.f, F = C.o[1] / j - .4; w.lens[1] = j / m - yc; w.lens[0] = (C.o[1] - .9) / m / F; })();
  }

  /* ---- one runner as a list of parts. Own space as in figs.h: y up, the face looks along +z ---- */
  function body(o, t) {
    var L = [], id = o.id, wa = id > 4, G = chain(T(o.x + o.dx, o.y, o.z), S(o.s * (1 + o.sq * .55), o.s * (1 - o.sq), o.s * (1 + o.sq * .55)), RZ(-o.r), RX(-(o.lean || 0)), RY(o.yaw || 0)), upr = /stand|run|up/.test(o.p), J, i, a, r;
    function add(m, g, q) { q = q || {}; q.m = m; q.G = g; q.id = id; L.push(q); } function tube(a, b, c, r) { add('tube', G, { kind: 1, A: a, B: b, C: c, rad: r, tint: limb[id] }); }
    function hand(p, i) { add('hand', chain(G, T(p[0], p[1], p[2]), S(i > 0 ? -1 : 1, 1, 1)), { tint: limb[id] }); } function foot(p, yaw, pitch) { add('shoe', chain(G, T(p[0], p[1], p[2]), RY(yaw), RX(pitch)), { tint: shoe[id] }); }
    function eyes(at, r, up, out, lid) { var g = back(mul(G, J), o.look), side = [up[1] * out[2] - up[2] * out[1], up[2] * out[0] - up[0] * out[2], up[0] * out[1] - up[1] * out[0]], f = function (k) { return g[0] * k[0] + g[1] * k[1] + g[2] * k[2]; }, l = Math.hypot(g[0], g[1], g[2]), x = Math.max(-.30, Math.min(.30, f(side) / l)), y = Math.max(-.34, Math.min(.62, f(up) / l)), a = 1.25 - 1.55 * lid, d = nrm([0, 1, 2].map(function (k) { return out[k] + side[k] * x + up[k] * y; })), e = [0, 1, 2].map(function (k) { return up[k] * Math.cos(a) - out[k] * Math.sin(a); });
      for (var i = -1; i < 2; i += 2) add('lid', chain(G, J, T(i * at[0], at[1], at[2]), S(i * r, r, r), out[1] ? RX(-PI / 2) : T(0, 0, 0)), { tint: pale[id].map(function (v, k) { return v * .55 + fried[id][k] * .35; }) }), add('ball', chain(G, J, T(i * at[0], at[1], at[2]), S(r, r, r)), { kind: 2, look: d, e: lid > 0 ? e : null, zf: out, tint: pale[id].map(function (v, k) { return (v + fried[id][k]) / 2; }) }); }
    if (upr) {
      var cy = .55 + R0 * .93, run = /run/.test(o.p), hi = o.p === 'up', ph = o.ph || 0, br = o.br || 0; J = chain(T(0, cy + br * .012, -.10), RX(1.5708 - .56 + (run ? .20 : 0) + br * .012)); add(id + 'U', chain(G, J, INV)); add(id + 'T', chain(G, J, T(0, H * .30, -R0 * .93), RX(-1.0708)));
      eyes([.185, H + .085, -.12], .172, [0, 0, -1], [0, 1, 0], o.lid);
      for (i = -1; i < 2; i += 2) { a = pt(J, [i * R0 * .95, 0, .05]); var sw = Math.sin(ph) * i, b, c;
        if (run) { b = [a[0] + i * .20, a[1] - .12, a[2] + .16 * sw]; c = [a[0] + i * .12, a[1] - .02 + .12 * sw, a[2] + .36 * sw]; } else if (hi) { b = [a[0] + i * .24, a[1] + .16, a[2] + .06]; c = [a[0] + i * (.20 + .06 * Math.sin(t * 9)), a[1] + .46, a[2] + .10]; } else { b = [a[0] + i * .10, a[1] - .18 + br * .01, a[2] + .12]; c = [a[0] + i * .02, a[1] - .36 + br * .02, a[2] + .26]; }
        tube(a, b, c, .058); hand(c, i); r = pt(J, [i * .22, 0, R0 * .90]);
        if (run) { var fz = -.36 * sw, fy = Math.max(0, Math.cos(ph) * i) * .24 + .03, q = [i * .22, fy, fz]; tube(r, [(r[0] + q[0]) / 2 + i * .03, Math.max(.16, (r[1] + q[1]) / 2 + .05), (r[2] + q[2]) / 2 + .12], [q[0], q[1] + .09, q[2]], .062); foot(q, i * .1, fy > .06 ? .55 : -.1); }
        else { var x = i * (hi ? .30 : .25); tube(r, [x + i * .02, .21, .02], [x, .10, .02], .062); foot([x, 0, .04], i * .35, 0); } }
    } else {
      var du = o.duck || 0, tp = M[id + 'T'].hi, sy = 1 + (Math.min(1, .56 / tp) - 1) * du, car = /car/.test(o.p), load = car || o.p === 'load', y0 = (car ? .3 : 0) + H, whee = o.p === 'whee', zf = R0 * (wa ? .96 : 1), x1 = R0 * .95, wob = Math.sin(t * 7 + id) * .03; J = chain(T(0, y0, 0), S(1 + .03 * du, 1 - .03 * du, 1 + .03 * du)); add(id + (load ? 'L' : 'F'), chain(G, T(0, y0 - H, 0)));
      add(id + 'T', chain(G, T(0, y0 + H * (.98 - .18 * du), -.12 + .06 * du), S(1 + .18 * du, sy, 1 + .06 * du)), { ns: [1 / (1 + .39 * du), 1 / sy / sy, 1 / (1 + .12 * du)] });
      eyes([.205, load ? .09 : .125, zf * .96], load ? .150 : .165, [0, 1, 0], [0, 0, 1], Math.max(o.lid, .26 * du));
      for (i = -1; i < 2; i += 2) { a = [i * x1, y0, .05]; if (whee) { b = [i * (R0 + .20), y0 + .22, .14]; c = [i * (R0 + .12 + wob), y0 + .52, .16]; } else if (load) { b = [i * (R0 + .23), y0 + .10, .16]; c = [i * (R0 + .10), y0 + .36, .22]; } else { b = [i * (R0 + .17), y0 - .02, .20]; c = [i * (R0 + .02), y0 - .14, .36]; }
        tube(a, b, c, .058); hand(c, i); if (car) { var s2 = Math.sin(o.ph) * i, e2 = [i * .30 + .10 * s2 * (o.yaw < 0 ? -1 : 1), .02 + Math.max(0, Math.cos(o.ph) * i) * .13, .20 * s2]; tube([i * .30, y0 - .15, .05], [i * .33, .24, e2[2] * .5 + .08], [e2[0], e2[1] + .09, e2[2]], .066); foot(e2, i * .1, 0); } }
    }
    o.c = pt(G, [0, upr ? 1.0 : (car ? .3 : 0) + H, 0]); o.rad = upr ? .62 * o.s : -R0 * o.s; o.foot = upr ? (/run/.test(o.p) ? .4 : 1) : 0; return L;
  }
  var INV;   // the skins of standing runners are kept in the pose they were made in
  (function () { var cy = .3 + R0 * .93; INV = chain(RX(-(1.5708 - .36)), T(0, -cy, 0)); })();

  function parts(p, L, light) {
    L.forEach(function (q) { if (!light && (q.kind === 2 || q.m === 'hand' || q.m === 'lid')) return; var m = !light && M[q.m + 's'] || M[q.m], U = p.u; gl.uniform1i(U.kind, q.kind || 0); gl.uniformMatrix4fv(U.G, false, q.G); gl.uniform3fv(U.ns, q.ns || [1, 1, 1]); gl.uniform3fv(U.tint, q.tint || [1, 1, 1]); gl.uniform3fv(U.e, q.e || [0, 0, 0]);
      if (q.kind === 1) { gl.uniform3fv(U.A, q.A); gl.uniform3fv(U.B, q.B); gl.uniform3fv(U.C, q.C); gl.uniform1f(U.rad, q.rad); } if (light) { gl.uniform1i(U.self, q.id); if (q.kind === 2) { gl.uniform3fv(U.look, q.look); gl.uniform3fv(U.zf, q.zf); } }
      if (light && U.skin) { var sk = /^\d[UFL]$/.test(q.m); gl.uniform1f(U.skin, sk ? 1 : 0); if (sk) gl.uniformMatrix4fv(U.cake, false, q.m[1] === 'U' ? INV : T(0, q.m[1] === 'F' || q.m[1] === 'L' ? -H : 0, 0)); } gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, m.t, 0); calls++; tris += m.n / 3; });
  }
  function common(p) { var U = p.u; gl.useProgram(p.p); gl.uniform3fv(U.SUN, SUN); if (U.OFF) gl.uniform1i(U.OFF, OFF); if (U.L) gl.uniformMatrix4fv(U.L, false, w.L); if (U.sm) { gl.uniform1i(U.sm, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.sm); } if (U.sr) { gl.uniform1i(U.sr, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.sm); gl.bindSampler(1, noCmp); } if (U.O) { gl.uniform4fv(U.O, w.O); gl.uniform3fv(U.Oc, w.Oc); } }
  function bind(p, L) { L.forEach(function (n, i) { gl.uniform1i(p.u[n], 2 + i); gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n]); }); if (p.u.frame) gl.uniform4fv(p.u.frame, w.frame); if (p.u.px) gl.uniform2f(p.u.px, 1 / cv.width, 1 / cv.height); if (p.u.OFF) gl.uniform1i(p.u.OFF, OFF); }
  function page(p, L) { gl.useProgram(p.p); bind(p, L); gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); calls++; }
  /* one picture. under: the flat things on the table, mask: shadow of cup and dice; fresh: they changed */
  var L = [];
  function draw(R, t, under, mask, fresh) {
    calls = tris = 0; L = []; w.O = new Float32Array(28); w.Oc = new Float32Array(21); w.F = new Float32Array(28); R.forEach(function (o) { L = L.concat(body(o, t)); w.O.set([o.c[0], o.c[1], o.c[2], o.rad], o.id * 4); w.F.set([o.x + o.dx, o.y, o.z, Math.max(0, o.foot * (1 - (o.y - w.top) * 3))], o.id * 4); w.Oc.set(pale[o.id].map(function (v, i) { return (v * .5 + fried[o.id][i] * .5) * [1, .72, .5][i]; }), o.id * 3); });
    if (fresh || !tex.tu) { gl.activeTexture(gl.TEXTURE0); pic('tu', under); pic('tm', mask); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fb); gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.useProgram(dep.p); gl.uniformMatrix4fv(dep.u.V, false, w.L); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); parts(dep, L); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fs); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); page(tab, ['ta', 'tb', 'tm']);
    gl.enable(gl.DEPTH_TEST); common(D); bind(D, ['ta', 'tb', 'tm']); gl.uniformMatrix4fv(D.u.V, false, w.V); gl.uniform4fv(D.u.foot, w.F); gl.bindVertexArray(w.g); gl.drawArrays(gl.TRIANGLES, 0, w.gn); calls++;
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); page(flat, ['tu', 'ta']); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); runners(); solve();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.ts); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.useProgram(lens.p); gl.uniform3fv(lens.u.lens, w.lens); page(lens, ['ts']); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); return cv;
  }
  function solve() { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, tex.fs); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, tex.fr); gl.blitFramebuffer(0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
  function runners() { common(prog); var U = prog.u; gl.uniformMatrix4fv(U.V, false, w.V); gl.uniform3fv(U.eye, w.eye); gl.uniform1f(U.top, w.top); gl.uniform1f(U.far, w.far); gl.uniform2fv(U.pool, w.pool); gl.uniform4fv(U.frame, w.frame); gl.uniform1i(U.cr_, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.crust); parts(prog, L, 1); }
  /* for the checks: every body in one flat colour of its own */
  function ids(only, head) { var l = L, f = OFF, a; OFF = 100; if (only !== undefined) L = L.filter(function (q) { return q.id === only && !(head && (q.kind === 1 || q.m === 'hand' || q.m === 'shoe')); }); gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fs); gl.viewport(0, 0, cv.width, cv.height); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); runners(); solve(); gl.bindFramebuffer(gl.FRAMEBUFFER, tex.fr); a = new Uint8Array(cv.width * cv.height * 4); gl.readPixels(0, 0, cv.width, cv.height, gl.RGBA, gl.UNSIGNED_BYTE, a); L = l; OFF = f; return { w: cv.width, h: cv.height, a: a }; }
  return { hi: function (id) { return M[id + 'T'].hi; }, load: load, ids: ids, lose: function () { gl.getExtension('WEBGL_lose_context').loseContext(); }, stage: stage, draw: draw, ready: false, info: function () { return { calls: calls, tris: tris }; } };
})();

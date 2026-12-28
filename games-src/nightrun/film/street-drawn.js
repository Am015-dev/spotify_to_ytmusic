// ?men=drawn (with ?street=new&sky=avenue): the owner's own drawings stand in the 3D street instead of the built bodies. Draws only: rules, boxes and clock are read, never written.
//   Each person = one picture of his sheet on an upright board with its feet on the ground, turned to the camera about the upright axis only; bumps, edge and glowing lines are worked out from the drawing once a sheet (bake).
//   Light, shadow, mirror, fog: those of the street (GS.FIGF). Which sheet: the rules of footart / purefoot / people-new. One picture at a time, never two mixed.
//   Hook: one line in avenue-street.js figs(). A sheet that is still loading: the nearest one that is there, else the built body. TEST: qa/street-drawn-shots.js
(function(){
const Q=new URLSearchParams(location.search);if(Q.get('men')!=='drawn'||!window.AVST||!AVST.cams)return;
// nearly square to the side, so a side drawing is not seen from a wrong angle; the phone keeps some depth, else the next enemy is outside the picture
Object.assign(AVST.cams.wide,{yaw:13,back:5,pit:6});Object.assign(AVST.cams.tall,{yaw:30,back:10,H:6.2,u:-.5});
const GS=STREETGLSL,abs=Math.abs,clamp=(v,a,b)=>v<a?a:v>b?b:v,PAD=12;
const WHO={rusher:'knife',knife:'knife',grunt:'grunt',gunner:'gunman',gunman:'gunman',guard:'shield',shield:'shield',heavy:'bruiser',bruiser:'bruiser',bigheavy:'bruiser',sninja:'ninja',ninja:'ninja',shound:'hound',hound:'hound'};   // the same ids as KIND in avenue-street.js
const WIND={knife:'melee',grunt:'melee',gunman:'shoot',shield:'melee',bruiser:'melee',ninja:'dash',hound:'bite'},REST={knife:'jump',gunman:'shoot'};
const HEAD=GS.FIGF.slice(0,GS.FIGF.indexOf('centroid in vec3 P,N,Q')).replace('shadow(P,N)','shadow(P+KD*.5,N)');   // the board stands in its own shadow otherwise
const QV=`#version 300 es
precision highp float;layout(location=0)in vec2 p;uniform mat4 VP;uniform vec4 at,cell,sz;uniform vec2 R,ln;uniform float flip;out vec2 uv;out vec3 P;
void main(){vec2 q=p*.5+.5,px=vec2(q.x,1.-q.y)*cell.zw;uv=(cell.xy+px)/sz.xy;vec2 l=vec2((px.x-sz.z)*at.w*ln.y,(sz.w-px.y)*abs(at.w));float c=cos(ln.x),s=sin(ln.x);l=vec2(l.x*c+l.y*s,l.y*c-l.x*s);P=at.xyz+vec3(R.x*l.x,l.y,R.y*l.x);gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);}`;
const SF=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D A;void main(){if(texture(A,uv).a<.5)discard;o=vec4(0);}`;
// bumps: his black lines part the body into pieces, each piece is round, the whole is round too. xy = slope, z = how near the edge, w = glowing line
const BV=`#version 300 es
layout(location=0)in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const BF=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D A;uniform vec2 px;
float L(vec4 c){return max(c.r,max(c.g,c.b));}
void main(){vec2 g=vec2(0);float e=0.,m=0.;for(int k=0;k<5;k++){float r=k==0?1.2:k==1?3.:k==2?6.:k==3?12.:24.,w=k==0?.18:k==1?.32:k==2?.42:k==3?.58:.80;for(int i=0;i<14;i++){float a=(float(i)+.5*float(k&1))*.44880;vec2 d=vec2(cos(a),sin(a));vec4 t=textureLod(A,uv+d*r*px,0.);float h=t.a*(k<3?mix(.25,1.,smoothstep(.02,.17,L(t))):1.);g+=d*h*w/7.;if(k==1||k==2){e+=1.-t.a;m+=1.;}}}
 vec4 t=textureLod(A,uv,0.);vec3 c=t.rgb/max(t.a,.02);float te=min(c.g,c.b)-c.r,mg=min(c.r,c.b)-c.g,mx=L(vec4(c,1)),mn=min(c.r,min(c.g,c.b));
 float em=max(smoothstep(.20,.42,te)*smoothstep(.42,.62,c.g),max(smoothstep(.28,.48,mg)*smoothstep(.5,.7,c.b),smoothstep(.55,.7,mx-mn)*smoothstep(.90,.98,c.r)));
 o=vec4(clamp(vec2(-g.x,g.y),-1.,1.)*.5+.5,clamp(e/m*2.2,0.,1.),em*t.a);}`;
const DF=HEAD+`in vec2 uv;in vec3 P;out vec4 o;uniform sampler2D A,B;uniform vec4 sz;uniform vec2 R,ln;uniform vec4 at;uniform float flip,dang,hit,dim,hero,msaa;
vec4 cub(vec2 u){vec2 s=u*sz.xy,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/sz.xy,b=(c+w2/w)/sz.xy,d=(c+2.)/sz.xy;vec4 r=texture(A,vec2(b.x,a.y))*w.x*w0.y+texture(A,vec2(a.x,b.y))*w0.x*w.y+texture(A,b)*w.x*w.y+texture(A,vec2(d.x,b.y))*w3.x*w.y+texture(A,vec2(b.x,d.y))*w.x*w3.y;return max(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.);}
void main(){if(flip<0.&&P.y<0.)discard;float mag=length(fwidth(uv)*sz.xy);vec4 t=mag<1.2?cub(uv):texture(A,uv);float a=clamp((t.a-.5)/max(fwidth(t.a),.02)+.5,0.,1.);if(a<(msaa>.5?.06:.5))discard;vec4 b=texture(B,uv);
 vec3 c=min(t.rgb/max(t.a,.05),1.),V=normalize(eye-P);c=pow(c,vec3(2.2));float lu=dot(c,vec3(.3,.6,.1));vec3 Z=normalize(vec3(-R.y,0,R.x));if(dot(Z,V)<0.)Z=-Z;
 vec2 s=(b.xy*2.-1.)*vec2(sign(at.w)*1.,1.)*1.25;float z=sqrt(max(1.-dot(s,s)*.8,.10));vec3 n=normalize(vec3(R.x,0,R.y)*s.x+vec3(0,s.y,0)+Z*z);
 float ro=mix(.62,.34,smoothstep(.02,.25,lu));if(on(4.)){float dr=smoothstep(.70,.78,nz(uv*sz.xy*.016+vec2(0,T*.012)).z);ro=mix(ro,.16,dr*.5);}
 vec3 D,S;lights(P+n*.12,n,V,ro,.10,1.,D,S);float up=n.y*.5+.5;vec3 G=groundL(P.x,P.z,3.);D+=AM*(.8+.9*up)+G*(.07+.10*(1.-up))+TINT*(.05+.05*up);
 vec3 k=c*1.55+.006;float nv=max(dot(n,V),0.);vec3 r=k*D*mix(.55,1.22,smoothstep(-.55,.75,dot(n,KD)));float ink=1.-.92*smoothstep(.42,.78,b.z);r+=min(S,vec3(9.))*(.024+.17*lu)*ink;if(on(4.))r+=around(P,reflect(-V,n),ro)*(.05+.16*pow(1.-nv,4.))*(1.2-ro)*ink;
 if(on(10.)){float ed=smoothstep(.04,.26,b.z)*ink,l=dot(n,KD);vec3 cool=TINT*.5+vec3(.20,.27,.40);r+=(KC*.9*smoothstep(.30,.95,l)*gS+cool*1.6*smoothstep(.35,1.,n.y)+cool*.7*smoothstep(.5,.95,-l))*(k*1.5+.010)*ed*(hero>.5?1.15:.8);r+=vec3(1.,.05,.02)*ed*dang*(.25+.75*smoothstep(-.2,.8,l));}
 r*=on(5.)?mix(.42,1.,smoothstep(0.,.42,P.y)):1.;r+=c*b.w*(hero>.5?2.6:1.9)*(1.-dim)*(on(12.)?1.:.4);
 r+=(c*2.+vec3(1.,.8,.55)*(.03+b.z*b.z*.8))*hit;r*=1.-.45*dim;if(flip<0.)r*=3.2;o=vec4(fog(min(r,vec3(24)),P),msaa>.5?a:1.);}`;
/* ---------- card: programs, one pair of pictures a sheet ---------- */
let gl=null,G=null,ART=null;const SH=window.STREETDRAWN={n:0,ms:0};
function program(v,f){const mk=(k,t)=>{const x=gl.createShader(k);gl.shaderSource(x,t);gl.compileShader(x);return x;},p=gl.createProgram(),a=mk(gl.VERTEX_SHADER,v),b=mk(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('drawn: '+(gl.getShaderInfoLog(a)||gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p)));
 const u={};for(let i=0,c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<c;i++){const q=gl.getActiveUniform(p,i);u[q.name.replace('[0]','')]=[gl.getUniformLocation(p,q.name),q.type,q.size];}
 return vals=>{gl.useProgram(p);for(const k in vals){const q=u[k],v=vals[k];if(!q||v===undefined)continue;switch(q[1]){case gl.FLOAT:q[2]>1?gl.uniform1fv(q[0],v):gl.uniform1f(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q[0],false,v);break;default:gl.uniform1i(q[0],v);}}};}
function open(g){gl=g;G={T:new Map(),d:program(QV,DF),s:program(QV,SF),b:program(BV,BF),v:gl.createVertexArray()};gl.bindVertexArray(G.v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}
const raw=key=>{const n='anim/'+key+'-strip';if(!ART.ANIM.s[key]||!ART.rd||!ART.rd.has(n+'.webp'))return null;const b=ART.bm[n];if(!b&&!(n in ART.bm))ART.load(n);return b&&b.width?b:null;};   // his picture as it is, not the recoloured copy of people-new.js
function sheet(key){const m=ART.ANIM.s[key],im=raw(key);if(!im)return null;const[n,,w,h]=m,cw=w+2*PAD,W=cw*n,H=h+2*PAD,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),sx=im.width/(w*n);for(let i=0;i<n;i++)x.drawImage(im,i*w*sx,0,w*sx,im.height,i*cw+PAD,PAD,w,h);
 const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),dt=gl.isEnabled(gl.DEPTH_TEST),po=gl.isEnabled(gl.POLYGON_OFFSET_FILL),an=gl.getExtension('EXT_texture_filter_anisotropic');
 const tex=(u,s)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);if(s){gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);}else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,2);return t;};
 const B=tex(8),A=tex(7,c);gl.generateMipmap(gl.TEXTURE_2D);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,B,0);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.POLYGON_OFFSET_FILL);G.b({A:7,px:[1/W,1/H]});gl.bindVertexArray(G.v);gl.drawArrays(gl.TRIANGLES,0,6);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.deleteFramebuffer(f);gl.viewport(...vp);if(dt)gl.enable(gl.DEPTH_TEST);if(po)gl.enable(gl.POLYGON_OFFSET_FILL);gl.activeTexture(gl.TEXTURE8);gl.generateMipmap(gl.TEXTURE_2D);
 SH.n++;return{A,B,m,cw,W,H};}
const have=key=>{let t=G.T.get(key);if(!t&&raw(key)){t=sheet(key);if(t)G.T.set(key,t);}return t;};
/* ---------- which picture: the state of a person, by the game's clock ---------- */
let S0=null,ST=new WeakMap(),now=0,dt=0;
const FB=who=>ART.FM[who]._all,near=(who,act)=>[act,...(ART.FB[act]||[]),...ART.FB._any,...FB(who)].find(a=>ART.ANIM.s[who+'/'+a]);
const PXM=who=>(who==='hound'?1.0:1.8)/256;   // his sheets: 256 px = the standing height
function choose(e,s,who,act,x,sc,o={}){act=near(who,act);const key=who+'/'+act,R=ART.aS(key),fall=o.fall&&act==='jump',kp=key+(fall?'F':'');if(s.k!==kp||o.again){s.k=kp;s.f0=now;}
 const dx=s.x==null||abs(x-s.x)>1.2?0:x-s.x,v=dt>0?dx/dt:s.v||0;if(dt>0){const ac=(v-(s.v||0))/dt;s.ln=(s.ln||0)+(clamp(ac/130,-.12,.12)*(abs(v)>.4||abs(ac)>8?1:0)-(s.ln||0))*Math.min(1,dt*10);}s.v=v;s.x=x;s.d=(s.d||0)+abs(dx);
 let tt=o.tt!=null?o.tt:now-s.f0,i,bob=0,sq=1;if(act==='jump'&&!o.tt)tt=fall?R.cum[1]+tt:Math.min(tt,R.cum[1]-.001);
 if(/^(run|runshoot|walk)$/.test(act)&&abs(v)>.15){const st=F().FEEL&&F().FEEL.ST||{},step=(st[key]||st[who+'/run']||R.m[2]*.8)*PXM(who)*sc,ph=(s.d/(2*step))%1;i=Math.min(R.m[0]-1,Math.floor(ph*R.m[0]));bob=abs(Math.sin(ph*6.2832))*.045*sc;}
 else{i=ART.aframe(key,tt);const q=ART.ANIM.sm.squash.frames[act];if(q&&q.includes(i)&&ART.aT<.125&&!o.tt)sq=1-.07*(1-ART.aT/.125);}
 s.o={key,who,act,i,bob,sq,ln:(s.ln||0)+(/^(run|runshoot|walk)$/.test(act)?.07:0)*(e.facing<0?-1:1)};}
const F=()=>FOOT,danger=e=>e.boss&&e.sbT>0||e.tele>0||e.wind>0||e.state==='wind';
// kaiX (foot.js) keeps its clocks on the player, and the rules read some of them (combo): they live here instead, the player is given back as he was
function ask(S,P,s){const K=s.K||(s.K={}),b={},n=S.fx.length;for(const k in K)if(P[k]===K[k][0])P[k]=K[k][1];for(const k in P)b[k]=P[k];const r=FOOT._in.kaiX(P);S.fx.length=Math.min(n,S.fx.length);
 const N={};for(const k in P)if(k in K&&P[k]===K[k][1])N[k]=K[k];else if(P[k]!==b[k])N[k]=[k in K&&b[k]===K[k][1]?K[k][0]:b[k],P[k]];for(const k in N)if(N[k][0]===undefined)delete P[k];else P[k]=N[k][0];s.K=N;return r;}
SH.think=S=>{ART=__mnr.ART;const F=FOOT,IN=F._in,P=S.P,SC=F.look.VV/8;if(S!==S0||S.time<now){S0=S;ST=new WeakMap();now=S.time;for(const w of['kai','knife','gunman','shield','bruiser'])for(const a of FB(w))raw(w+'/'+a);}dt=S.time-now;if(dt>.3)dt=0;now=S.time;
 const get=e=>{let s=ST.get(e);if(!s)ST.set(e,s={});return s;};
 {const s=get(P),xa=ask(S,P,s);let pose=IN.ppose(P),act=xa||ART.FM.kai[pose]||'idle',o={};if(P.shotT>(s.st||0)+1e-4){s.ls=now;if(/^(shoot|aimup|aimdiag)$/.test((s.o||{}).act))o.again=1;}s.st=P.shotT;
  if(now-(s.ls==null?-9:s.ls)<.45&&P.onGround&&!P.crouch&&!xa&&/^(idle|run-a|run-b|shoot)$/.test(pose))act=abs(P.vx)>5?'runshoot':'shoot';   // the pistol stays up between two shots
  if(P._gd&&!(P.hurtT>0)&&P.hp>0){act='melee';o.tt=9;}const blow=P.mel>(s.ml||0)+1e-6;if(blow){o.again=1;s.mt=now;}s.ml=P.mel;if(/^(melee|combo2|combo3)$/.test(act)&&o.tt==null)o.tt=Math.max(1e-3,now-(s.mt==null?now:s.mt)+ART.aS('kai/'+act).cum[0]);   // the rules hit at once: so the arm is out at once
  if(pose==='fall')o.fall=1;choose(P,s,'kai',act,P.x/SC,1,o);const u=now-(s.mt==null?-9:s.mt);if(blow)s.to=Math.min(...S.E.filter(e=>WHO[e.id]&&(!e.dead||!s.seen||s.seen.has(e))&&(e.x-P.x)*P.facing>0).map(e=>abs(e.x-P.x)/SC),9);s.seen=new Set(S.E.filter(e=>!e.dead));
  s.o.step=u<.26&&/^(melee|combo2|combo3)$/.test(act)&&s.to<2.2?P.facing*clamp(s.to-.80,0,1.1)*clamp(1-(u-.12)/.14,0,1):0;}   // the picture steps in until the fist is on him, the place in the game stays
 for(const e of S.E){const who=WHO[e.id];if(!who||e.dead)continue;const s=get(e),sc=who==='hound'?1.18:clamp(e.h/64,.94,1.52)*(e.id==='bigheavy'?1.02:1);s.who=who;let pose='idle',o={};try{pose=e.def.pose?e.def.pose(e):'idle';}catch(x){}let act=ART.FM[who][pose]||'idle';const w=WIND[who];
  if(danger(e)){act=w;o.tt=0;s.wd=1;s.s0=null;}   // winding up: the first picture of the blow, held
  else{if(s.wd){s.wd=0;s.s0=now;s.sd=e.state==='lunge'?.66:.40;}
   if(s.s0!=null&&now-s.s0<s.sd&&!(who==='ninja'||who==='hound')){act=w;o.tt=ART.aS(who+'/'+near(who,w)).cum[0]+(now-s.s0);}   // then the blow itself, at his speed
   else if(pose==='idle'&&REST[who]){act=REST[who];o.tt=1e-6;}else if(who==='bruiser'&&e.state==='charge')act='melee';}
  choose(e,s,who,act,e.x/SC,sc,o);}};
/* ---------- one person in one pass; true = drawn here ---------- */
let V0=null,IT=new Map();
function plan(S,V,OUT){IT.clear();SH.think(S);const h=Math.hypot(V.rt[0],V.rt[2]),R=[V.rt[0]/h,V.rt[2]/h],A=S.E.filter(e=>!e.dead&&WHO[e.id]),L=OUT.filter(f=>f.m&&!f.hero);let kai=0;
 const add=(f,o,face,x,push=0)=>{let t=have(o.key);if(!t){const a=[near(o.who,'idle'),...FB(o.who)].find(a=>G.T.has(o.who+'/'+a));if(!a)return;o={...o,key:o.who+'/'+a,i:0};t=G.T.get(o.key);}
  const s=PXM(o.who)*f.sc,sd=face<0?-1:1,m=t.m,turn=Math.max(.72,abs(Math.cos(f.fa))),b=f.hero?.10:.02*(IT.size%5),toC=[-R[1]*b,R[0]*b];if(f.z+toC[1]<f.z){toC[0]*=-1;toC[1]*=-1;}
  IT.set(f,{t,R,at:[x+toC[0],f.y+o.bob,f.z+toC[1],s*sd],cell:[o.i*t.cw,0,t.cw,t.H],sz:[t.W,t.H,m[4]+PAD,m[5]+PAD],ln:[o.ln+push,turn],sq:o.sq});
  const z=F().FEEL&&F().FEEL.MZ,q=z&&(F().FEEL.MZB[o.key]||z[o.key]),j=q&&q[Math.min(o.i,q.length-1)];if(j&&!f.dead)f.m.muz=[x+R[0]*j[0]*s*sd,f.y-j[1]*s,f.z+R[1]*j[0]*s*sd];};   // flash and sparks come from the pistol he drew
 for(const f of OUT)if(f.hero&&f.m){if(!kai){kai=1;add(f,ST.get(S.P).o,S.P.facing,f.x+(ST.get(S.P).o.step||0));}else if(f.M.m===STREETCAST.build('gun'))IT.set(f,null);}   // his drawing holds the pistol itself
 L.forEach((f,i)=>{const e=A[i];if(e){const o=ST.get(e).o,k=clamp(1-(now-(f.m.hit==null?-9:f.m.hit))/.22,0,1),d=f.m.hd||0;ST.set(f.m,{who:o.who,face:e.facing});add(f,o,e.facing,f.x+d*.16*k,d*.16*k);}
  else{const q=ST.get(f.m)||{who:WHO[f.m.k],face:Math.cos(f.fa)<0?-1:1};if(!q.who)return;if(q.t0==null){q.t0=now;q.d=f.x<S.P.x/(F().look.VV/8)?-1:1;ST.set(f.m,q);}const u=now-q.t0,key=q.who+'/die',w=clamp((u-.05)/.4,0,1);add(f,{key,who:q.who,act:'die',i:ART.aframe(key,u),bob:0,sq:1,ln:0},q.face,f.x+q.d*.55*(1-(1-w)*(1-w)));}});}
SH.fig=(pr,f,g,U,V,S,OUT,mir)=>{if(!f.m||SH.why)return false;try{if(g!==gl)open(g);if(V!==V0){V0=V;plan(S,V,OUT);}}catch(e){console.warn(SH.why='street-drawn: '+e.message.slice(0,500));return false;}
 const q=IT.get(f);if(q===undefined)return false;if(!q||mir&&SH.nomir)return true;const sh=pr==='figs',aa=!sh&&!mir&&AVST.q<AVST.LAST;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,q.t.A);if(!sh){gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,q.t.B);}
 // the shadow board is turned half way to the lamp: edge-on it would throw only a line
 const K=U.KD,a=Math.hypot(K[0],K[2]),p=[-K[2]/a,K[0]/a],s=p[0]*q.R[0]+p[1]*q.R[1]<0?-1:1,r=[q.R[0]*1.5+p[0]*s,q.R[1]*1.5+p[1]*s],l=Math.hypot(...r);
 const own={A:7,B:8,at:q.at,cell:q.cell,sz:q.sz,ln:q.ln,R:sh?[r[0]/l,r[1]/l]:q.R};
 if(sh)G.s({...own,VP:U.SV,flip:1});else G.d({...U,...own,flip:mir?-1:1,msaa:aa?1:0,dang:f.dang,hit:f.hit,dim:f.dim,hero:f.hero});
 gl.bindVertexArray(G.v);if(aa)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.drawArrays(gl.TRIANGLES,0,6);if(aa)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);AVST.stat.draws++;AVST.stat.tris+=2;return true;};
})();

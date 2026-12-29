// ---------- Film look, LAMPS: light that comes from play. Every engine, shot and hit is a lamp that falls on hulls, rocks and dust; far below the battle goes on round a broken cruiser. ?lamps=0, ?far=0, ?cut=0 leave a part out. ----------
// Only a look: reads G and V3, moves nothing. Loaded right behind film-space.js.
//   XWF.lit(material)    a standard material that answers to the lamps      XWF.LU / XWF.LG   the uniforms and the GLSL for a shader of one's own (lampW: on the sheet, in mat units)
//   XWF.lamps(t)         once a picture, after ACT: gathers the lamps       XWF.recut(m,o)    the owner's rock model -> the same form and colours with faults, chipped faces and bowls
(function(X){
if(!X.on)return;
const N=10,on=X.opt('lamps')&&X.pass(12),V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h),v4=()=>new THREE.Vector4(0,0,0,1);
const LU=X.LU={lpV:{value:[...Array(N)].map(v4)},lpW:{value:[...Array(N)].map(v4)},lpC:{value:[...Array(N)].map(()=>C(0))},lpN:{value:0}};
X.LG=`uniform vec4 lpV[${N}],lpW[${N}];uniform vec3 lpC[${N}];uniform int lpN;\n`;
// a lamp has a size (w = its radius squared): close by it is bright, never endless; half round the edge, as light of a flame is; metal answers with a glint
const ADD=`{vec3 lE=normalize(vViewPosition),lS=vec3(0.),lD=vec3(0.);for(int i=0;i<${N};i++){if(i>=lpN)break;vec3 l=lpV[i].xyz+vViewPosition;float d2=dot(l,l);l*=inversesqrt(d2+.01);float f=lpV[i].w/(lpV[i].w+d2);f*=f;float nl=max(0.,dot(normal,l)*.82+.18);lD+=lpC[i]*f*nl;lS+=lpC[i]*f*pow(max(0.,dot(normal,normalize(l+lE))),mix(60.,8.,roughnessFactor))*step(.18,nl);}
  totalEmissiveRadiance+=diffuseColor.rgb*(1.-.5*metalnessFactor)*lD*4.5+lS*mix(vec3(.05),diffuseColor.rgb*1.6+.05,metalnessFactor)*(1.-roughnessFactor*.7)*1.6;}\n`;
X.lit=(m,dim)=>{if(!on)return m;const f=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=function(sh,r){f.call(m,sh,r);Object.assign(sh.uniforms,LU);sh.fragmentShader=X.LG+sh.fragmentShader.replace('#include <lights_fragment_begin>',(dim?ADD.replace('float f=','float f='+dim+'*'):ADD)+'#include <lights_fragment_begin>')};const key=k===THREE.Material.prototype.customProgramCacheKey?f.toString():k.call(m);m.customProgramCacheKey=()=>key+'+lit';return m};
const _p=V(0,0,0),L=[],sm3=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};const put=(x,y,z,r,c,k,dr)=>{if(k>.01)L.push({x,y,z,r,c,k,dr:dr||r})};/* dr = how far the dust shows it */
const beat=t=>{const a=t%8.5;return a<.12?a/.12:Math.exp(-(a-.12)*1.5)};// the cruiser burns through once in 8.5 s
X.lamps=function(t){if(!on||!V3.scene)return;const nk=X.near?X.near.k:0;L.length=0;const now=performance.now(),calm=reduceMotion();
  for(const id in V3.ships){const m=V3.ships[id],g=m.userData.mdl;if(!m.visible||!g||!g.engines||!g.engines.length||!g.visible)continue;const s=m.userData.half*(g.scale.x/(m.userData.mk0||g.scale.x));g.updateWorldMatrix(true,false);_p.set(0,0,0);let r=0;for(const e of g.engines){_p.add(e.position);r=Math.max(r,e.userData.r)}_p.divideScalar(g.engines.length);_p.x-=r*2.2;_p.y+=r*.6;g.localToWorld(_p);
    const p=(g.power?g.power():1)*(calm?1:.92+.08*Math.sin(t*23+s*9)+.05*Math.sin(t*41));put(_p.x,_p.y,_p.z,s*1.5,C(g.glowC||0xffffff),3.2*p*(1-.9*(X.near?X.near.k:0))/* near by the paint must show */,s*(g.glowC===0xff3a30?1.0:1.35))}
  const R=X.act&&X.act.R;if(R)for(const a of R.shots){const g=(now-a.t-(a.n-1)*a.gap*.5)/a.dur;if(g<0||g>1)continue;const q=a.mz[0];put(q[0]+(a.p1[0]-q[0])*g,4.4,q[2]+(a.p1[2]-q[2])*g,a.ra*(1.5-.6*nk),a.col,5.5*(1-nk*(1-.75*sm3(g*1.6-.3))))}
  if(R)for(const h of R.hits){if(h.near||h.miss||!(h.hull||h.crit||h.dead))continue;const g=(now-h.t)/1000;if(g<0||g>2)continue;put(h.at[0],h.at[1]+1.2,h.at[2],h.R*(h.dead?5.2:1.5),C(0xff7a2c),(h.dead?(g<.36?1.6:9*Math.exp(-(g-.36)*1.9)):1.5*Math.exp(-g*3))*(calm?.4:1))}/* the fire lights every hull and rock round it */
  if(X.fl)for(const f of X.fl(t))put(f.x,5,f.z,9,f.c,f.k*3.2);
  if(cruiser&&cruiser.at)put(cruiser.at[0],-4,cruiser.at[1],62,C(0xff6a24),(calm?.6:.62+1.3*beat(t))*(1-.88*nk)/* its place on the sheet is worked out for the high view */,13);/* the great fire reaches every hull and rock on the side that looks at it */
  L.sort((a,b)=>b.k*b.r-a.k*a.r);const n=Math.min(N,L.length),cam=V3.camera;cam.updateMatrixWorld();LU.lpN.value=n;
  for(let i=0;i<n;i++){const l=L[i];_p.set(l.x,l.y,l.z).applyMatrix4(cam.matrixWorldInverse);LU.lpV.value[i].set(_p.x,_p.y,_p.z,l.r*l.r);LU.lpW.value[i].set(l.x,91.4-l.z,l.y,l.dr*l.dr);LU.lpC.value[i].copy(l.c).multiplyScalar(l.k)}
  if(cruiser){cruiser.u.t.value=calm?3:t;cruiser.u.b.value=(calm?.2:beat(t))*(1-nk)-.18*nk/* near by the fire of the shot is the only big one */}};
// ---- rocks: the owner's model gives the outline and the colours; it is cut again as stone breaks: flat faces, one slipped fault, layers, a few large bowls
const FORM=new Map();
function form(m){let key=null;m.traverse(o=>{if(o.isMesh&&!key)key=o.geometry});if(FORM.has(key))return FORM.get(key);const A=24,B=12,r=new Float32Array(A*B),col=new Float32Array(A*B*3),cnt=new Float32Array(A*B);m.updateMatrixWorld(true);const inv=m.matrixWorld.clone().invert(),p=V(0,0,0),bx=new THREE.Box3();const all=[];
  m.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,U=o.geometry.attributes.uv,M=inv.clone().multiply(o.matrixWorld),im=o.material.map&&o.material.map.image;let px=null;if(im&&U)try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);px=x.getImageData(0,0,64,64).data}catch(e){}
    for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(M);bx.expandByPoint(p);let c=[.5,.45,.4];if(px){const u=((U.getX(i)%1)+1)%1,v=((U.getY(i)%1)+1)%1,k=(Math.min(63,v*64|0)*64+Math.min(63,u*64|0))*4;c=[px[k]/255,px[k+1]/255,px[k+2]/255]}all.push([p.x,p.y,p.z,c])}});
  const c=bx.getCenter(V(0,0,0)),h=bx.getSize(V(0,0,0)).multiplyScalar(.5);for(const [x,y,z,q] of all){const a=(x-c.x)/h.x,b=(y-c.y)/h.y,d=(z-c.z)/h.z,l=Math.hypot(a,b,d)||1,i=Math.floor((Math.atan2(d,a)/6.28319+1)%1*A)%A,j=Math.min(B-1,Math.floor(Math.acos(b/l)/3.14160*B)),k=j*A+i;r[k]=Math.max(r[k],l);cnt[k]++;for(let e=0;e<3;e++)col[k*3+e]+=q[e]}
  const f={A,B,r,col:col.map((v,i)=>cnt[i/3|0]?v/cnt[i/3|0]:.42),h};for(let k=0;k<A*B;k++)if(!r[k])r[k]=1;FORM.set(key,f);return f}
const grid=(f,a,s,x,y,z,e)=>{const u=(Math.atan2(z,x)/6.28319+1)%1*f.A-.5,v=Math.acos(Math.max(-1,Math.min(1,y)))/3.14160*f.B-.5,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,g=(q,w)=>a[(Math.max(0,Math.min(f.B-1,w))*f.A+((q%f.A)+f.A)%f.A)*s+e];return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv};
X.recut=function(m,o){if(!X.opt('cut'))return m;let mat=null;m.traverse(q=>{if(q.isMesh&&!mat)mat=q.material});const R=rng(Math.round(o.x*13+o.y*7+o.r)|1),f=form(m),g=new THREE.IcosahedronGeometry(1,V3.q==='low'?8:V3.q==='high'?17:13),P=g.attributes.position,n=P.count,col=new Float32Array(n*3),dir=()=>V(R()*2-1,R()*2-1,R()*2-1).normalize(),sd=R()*50;
  const cuts=[...Array(15)].map((_,i)=>[i<4?V(R()*1.6-.8,.35+R()*.6,R()*1.6-.8).normalize():dir(),.60+R()*.28]),fault=[V(R()-.5,(R()-.5)*.5,R()-.5).normalize(),(R()-.5)*.5,.07+R()*.05],bowls=[...Array(3)].map((_,i)=>[V(R()*1.8-.9,.3+R()*.7,R()*1.8-.9).normalize(),(i?.22:.42)+R()*.14]),lay=dir(),v=V(0,0,0),memo=new Map();
  const rad=(x,y,z)=>{v.set(x,y,z);let r=.55+.45*grid(f,f.r,1,x,y,z,0);r*=.92+.30*(fbm3(x*1.7+sd,y*1.7,z*1.7,3)-.45);let cut=0;for(const [q,d] of cuts){const k=v.dot(q);if(k>.2){const e=d/k;if(e<r){r=e;cut=1}}}
    const s=v.dot(fault[0])*r-fault[1]+(fbm3(x*4+sd,y*4,z*4,2)-.45)*.16,e=Math.max(0,Math.min(1,.5-s*4));r*=1-fault[2]*e*e*(3-2*e);if(Math.abs(s)<.07)r*=1-.05*(1-Math.abs(s)/.07);/* one half slipped, a gap between */
    const w=v.dot(lay)*r*7+fbm3(x*2+sd,y*2,z*2,2)*2.4;r*=1+.007*fbm3(x*3-sd,y*3,z*3,2)*(Math.abs(w-Math.floor(w)-.5)<.33?1:-1);/* layers, here and there */
    for(const [q,a] of bowls){const d=Math.acos(Math.min(1,v.dot(q)))/a;if(d<1.5)r+=d<1?-.20*a*(1-d*d)*1.7+.05*a*d:.11*a*Math.max(0,1-(d-1)*2)}
    return r*(.985+.05*fbm3(x*7+sd,y*7,z*7,2))};
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.round(x*4e3)+','+Math.round(y*4e3)+','+Math.round(z*4e3);let q=memo.get(k);if(!q){const l=Math.hypot(x,y,z),a=x/l,b=y/l,c=z/l,r=rad(a,b,c);q=[a*r*f.h.x,b*r*f.h.y,c*r*f.h.z,...[0,1,2].map(e=>grid(f,f.col,3,a,b,c,e))];memo.set(k,q)}P.setXYZ(i,q[0],q[1],q[2]);col.set(q.slice(3),i*3)}
  // round where stone is worn, sharp where it broke: neighbours share a direction only when they nearly agree
  g.computeVertexNormals();const F=g.attributes.normal,sum=new Map(),K=i=>Math.round(P.getX(i)*3e3)+','+Math.round(P.getY(i)*3e3)+','+Math.round(P.getZ(i)*3e3);for(let i=0;i<n;i++){const k=K(i);(sum.get(k)||sum.set(k,[]).get(k)).push([F.getX(i),F.getY(i),F.getZ(i)])}
  const O=new Float32Array(n*3);for(let i=0;i<n;i++){const a=[F.getX(i),F.getY(i),F.getZ(i)];let x=0,y=0,z=0;for(const b of sum.get(K(i)))if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.86){x+=b[0];y+=b[1];z+=b[2]}const l=Math.hypot(x,y,z)||1;O.set([x/l,y/l,z/l],i*3)}g.setAttribute('normal',new THREE.BufferAttribute(O,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.deleteAttribute('uv');
  let c=X.cutM;if(!c){c=X.cutM=mat.clone();c.map=null;c.vertexColors=true}const q=new THREE.Mesh(g,c);q.scale.copy(m.scale);const w=new THREE.Group();w.add(q);return w};
// ---- the broken cruiser and the far battle: one mesh of plates, one of flying light and smoke. Kilometres long, far below the sheet, in the haze: it gives the ships their size
let cruiser=null;
function hull(){const p=[],nn=[],k=[],R=rng(4711),a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);const tri=(A,B,D,tone,kind)=>{a.set(...A);b.set(...B).sub(a);c.set(...D).sub(a);b.cross(c).normalize();for(const q of [A,B,D]){p.push(...q);nn.push(b.x,b.y,b.z);k.push(tone,kind)}},quad=(A,B,D,E,t,q)=>{tri(A,B,D,t,q);tri(A,D,E,t,q)};
  // a beam from A to B, w wide and h high at each end, pointed or blunt
  const beam=(A,B,w0,h0,w1,h1,tone,kind)=>{const d=V(...B).sub(V(...A)).normalize(),s=V(0,1,0).cross(d).normalize(),u=d.clone().cross(s),pt=(Q,w,h,i)=>{const e=[[1,0],[0,1],[-1,0],[0,-1]][i];return [Q[0]+s.x*w*e[0]+u.x*h*e[1],Q[1]+s.y*w*e[0]+u.y*h*e[1],Q[2]+s.z*w*e[0]+u.z*h*e[1]]};for(let i=0;i<4;i++){const j=(i+1)%4;quad(pt(A,w0,h0,i),pt(A,w0,h0,j),pt(B,w1,h1,j),pt(B,w1,h1,i),tone,kind)}};
  const box=(x,y,z,l,h,w,tone,kind)=>{const q=(i,j,e)=>[x+i*l/2,y+j*h/2,z+e*w/2];quad(q(-1,1,-1),q(-1,1,1),q(1,1,1),q(1,1,-1),tone,kind);quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),tone,kind);quad(q(1,-1,-1),q(-1,-1,-1),q(-1,1,-1),q(1,1,-1),tone,kind);quad(q(1,-1,1),q(1,-1,-1),q(1,1,-1),q(1,1,1),tone,kind);quad(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1),tone,kind)};
  const W=x=>x<-.7?.068+.017*(x+1)/.3:x<.1?.085+.017*Math.sin((x+.7)*2):.102*Math.pow(Math.max(0,1-(x-.1)/.9),.62),H=x=>W(x)*.62;// half width, half height
  // the dark body under it, then plates in rings, each lifted a little: torn away round the break at x = .06 .. .2
  for(const [x0,x1] of [[-.98,-.02],[.24,.98]])for(let i=0;i<8;i++){const u=x0+(x1-x0)*i/8,v=x0+(x1-x0)*(i+1)/8;for(let j=0;j<8;j++){const t0=j/8*6.2832,t1=(j+1)/8*6.2832,q=(x,t)=>[x,Math.sin(t)*H(x)*.9,Math.cos(t)*W(x)*.9];quad(q(u,t0),q(u,t1),q(v,t1),q(v,t0),.35,0)}}
  for(let i=0;i<22;i++)for(let j=0;j<8;j++){const u=-1+i*2/22,v=u+2/22*.955,m=(u+v)/2,near=Math.abs(m-.11);if(near<.09+.05*R()||near<.22&&R()<.45||R()<.03||j===6)continue;const t0=(j+.03)/8*6.2832,t1=(j+.97)/8*6.2832,o=1+.05*R(),tilt=near<.24?.06*R():0,q=(x,t,e)=>[x,Math.sin(t)*H(x)*o+e*Math.sin(t),Math.cos(t)*W(x)*o+e*Math.cos(t)];quad(q(u,t0,tilt),q(u,t1,tilt),q(v,t1,0),q(v,t0,0),.7+.6*R(),0)}
  // ribs and girders in the break
  for(let i=0;i<9;i++){const x=-.03+i*.035;beam([x,-.05,-.075+R()*.04],[x+.02*R(),.05,.07-R()*.04],.004,.004,.004,.004,.4,3)}for(let i=0;i<5;i++){const z=(R()-.5)*.12,y=(R()-.5)*.08;beam([-.06,y,z],[.12+R()*.16,y+(R()-.5)*.05,z+(R()-.5)*.05],.005,.005,.003,.003,.4,3)}
  // long blades fore and aft, in three lengths each, some broken off: the outline
  for(const [x0,z0,x1,z1,y1,w,cutAt] of [[.30,.10,1.42,.30,.05,.030,1],[.34,-.10,1.50,-.24,.10,.032,1],[.36,.05,1.18,.12,.20,.022,1],[-.35,.11,-1.35,.34,.04,.034,1],[-.30,-.11,-1.28,-.36,.08,.034,.55],[-.45,-.05,-1.12,-.13,.20,.022,1]]){let A=[x0,.03,z0],wa=w*.55;for(let i=1;i<=6;i++){break;/* the long blades read as loose planks */const t=i/6;const B=[x0+(x1-x0)*t,.03+y1*Math.pow(t,1.6),z0+(z1-z0)*t],wb=w*(t<.35?.55+t*1.3:1.05*(1-t)/.65+.02);beam(A,B,wa,wa*.55,wb,wb*.55,.8+.5*R(),1);A=B;wa=wb}}
  // tower, engine block with two dead bells and one alive, masts, dressing on the back
  box(.42,.085,0,.20,.05,.075,.9,0);box(.44,.125,0,.11,.045,.05,1.1,0);box(.45,.155,0,.05,.02,.075,1.2,0);beam([.47,.16,0],[.50,.27,.01],.003,.003,.001,.001,1,1);beam([.43,.16,.02],[.42,.23,.03],.002,.002,.001,.001,1,1);
  box(-.93,.0,0,.16,.11,.21,.8,0);for(const z of [-.07,0,.07])beam([-1.0,0,z],[-1.07,0,z],.022,.022,.030,.030,.6,0);
  for(let i=0;i<46;i++){const e=i%2,x=-1.0+R()*.14,z=(R()*2-1)*.10;box(x,e?.055+R()*.012:(R()-.5)*.10,e?z:.105,.01+R()*.05,.006+R()*.02,.008+R()*.03,.5+R()*.8,i%15===0?2:0)}
  for(let i=0;i<130;i++){const x=-.9+R()*1.75;if(Math.abs(x-.11)<.12)continue;const z=(R()*2-1)*W(x)*.72,y=H(x)*Math.sqrt(Math.max(0,1-Math.pow(z/W(x),2)));const lit=R()<.06;box(x,y,z,lit?.008:.012+R()*R()*.09,.008+R()*.022,lit?.006:.008+R()*.026,.5+R()*.9,lit?2:0)}
  for(let i=0;i<14;i++){const x=.10+(R()-.5)*.4,s=.006+R()*R()*.03;box(x,(R()-.3)*.22,(R()-.5)*.42,s*1.6,s*.4,s,.22,3)}// pieces that drift off
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('k',new THREE.Float32BufferAttribute(k,2));return g}
const NS=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
X.farBegin=function(sc){if(!X.opt('far')||!X.pass(11))return;const u={t:{value:0},b:{value:0},sun:{value:V(0,1,0)},sunC:{value:C(0xffd3a0)},cold:{value:C(0x3f6fd0)},hz:{value:C(0x0a1c38)},px:{value:1},nk:X.nearK};
  const ship=new THREE.Mesh(hull(),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,vertexShader:'attribute vec2 k;varying vec3 vL,vN,vV;varying vec2 vK;varying vec3 vO;void main(){vL=position;vO=normal;vN=normalize(mat3(modelMatrix)*normal);vK=k;vec4 w=modelMatrix*vec4(position,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vL,vN,vV,vO;varying vec2 vK;uniform float t,b,nk;uniform vec3 sun,sunC,cold,hz;${NS}
    void main(){vec3 N=normalize(vN),O=normalize(vO);vec3 E=normalize(vV);if(dot(N,E)<0.){N=-N;O=-O;}vec2 q=(abs(O.y)>.5?vL.xz:vL.xy);float fw=max(fwidth(q.x),fwidth(q.y));
      // plates in two sizes, dark joints, dirt along the hull, a stripe of old paint
      vec2 q1=q*vec2(9.,21.);float row=floor(q1.y);q1.x+=h2(vec2(row,3.))*5.;q1.x*=.6+h2(vec2(row,9.));vec2 c=vec2(floor(q1.x),row);float cut=step(.45,h2(c+5.));q1.y=mix(q1.y,q1.y*2.,cut);c.y=floor(q1.y)+cut*97.;vec2 f=.5-abs(fract(q1)-.5);float big=h2(floor(q*vec2(3.,6.))+3.),sm=h2(c+7.),seam=(1.-smoothstep(0.,.03+fw*14.,min(f.x*1.6,f.y)))*(1.-smoothstep(.003,.011,fw)),dirt=n2(vec2(q.x*9.,q.y*70.));N=normalize(N+(vec3(h2(c),h2(c+31.),h2(c+53.))-.5)*.34);
      vec3 a=vec3(.105,.115,.135)*vK.x*(.55+.6*big)*(.75+.5*sm)*(.6+.65*dirt)*(1.-.6*seam);a=mix(a,vec3(.17,.12,.06)*(.6+.6*sm),step(.86,h2(floor(q*vec2(3.,9.))+21.))*.4*step(vK.y,1.5));
      float d=distance(vL,vec3(.11,0.,0.)),burn=smoothstep(.36,.08,d+(n2(q*30.)-.5)*.16);a*=1.-.8*burn;
      float nl=max(0.,dot(N,sun)),rim=pow(1.-abs(dot(N,E)),3.);vec3 o=a*(sunC*nl*nl*2.9+cold*(.16+.22*max(0.,N.y))+cold*rim*1.1)+sunC*pow(max(0.,dot(N,normalize(sun+E))),24.)*.10*sm;
      // its own fire lights the walls of the break and the blades beside it
      vec3 fl=vec3(.11,.02,0.)-vL;float k=(.75+.25*sin(t*7.)*sin(t*3.1)+3.*b)*max(0.,dot(O,normalize(fl))*.65+.35)*.045/(.045+dot(fl,fl));o+=min((a+.030)*vec3(1.,.33,.08)*k*k*(18.+60.*k),vec3(.62,.20,.045))*(1.-.7*nk);
      o+=vec3(1.,.30,.06)*burn*pow(n2(q*190.+t*.2)*.6+n2(q*70.)*.5,7.)*(5.+9.*b)*(1.-.75*nk);
      if(vK.y>1.5&&vK.y<2.5)o+=vec3(1.,.40,.16)*.8;
      // rows of windows, dark towards the break
      vec2 w=q*vec2(150.,90.),wi=floor(w);float win=step(.90,h2(wi))*step(.78,h2(floor(q*vec2(7.,22.))+5.))*step(vK.y,.5)*(1.-smoothstep(.15,.4,burn))*(1.-smoothstep(.006,.012,fw));vec2 wf=abs(fract(w)-.5);o+=vec3(1.,.72,.40)*win*step(max(wf.x*.8,wf.y*1.6),.3)*1.3;
      o=mix(o,hz,.42*(1.-.7*burn));gl_FragColor=vec4(o,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));
  // k: kind 0 bolt, 1 burst, 2 smoke and fire of the break; a = place, d = way or size, s = seed
  const A=[],D=[],K=[],U=[],R=rng(88),add=(a,d,k)=>{for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){A.push(...a);D.push(...d);K.push(...k);U.push(x,y)}};
  for(let i=0;i<16;i++){const s=R();add([.06+R()*.12,.02+R()*.03,(R()-.5)*.08],[-.10-.22*R(),.20+R()*.16,(R()-.5)*.24],[2,s,9+R()*4,.055+R()*.05])}
  for(let i=0;i<9;i++)add([.03+R()*.17,-.01+R()*.03,(R()-.5)*.10],[(R()-.5)*.05,.05+R()*.05,(R()-.5)*.04],[3,R(),1.6+R()*1.6,.028+R()*.034]);/* flames in the break: they swell when it burns through */
  add([.11,0,0],[0,0,0],[1,.0,-1,.62]);/* the glow of the break in the haze */
  for(let i=0;i<0/* the far bursts were read as lamps of the game */;i++){const near=i<3;add(near?[-.8+i*.62,.06,(R()-.5)*.14]:[(R()-.5)*2.9,(R()-.5)*.8,(R()-.5)*1.9],[0,0,0],[1,R(),8+R()*6,near?.06:.03+R()*.045])}
  for(let i=0;i<0/* the far shots looked like marks of the game that mean nothing */;i++){const s=[(R()-.5)*3,(R()-.4)*.8,(R()-.5)*2.4],w=R()*6.283,l=.6+R()*.7,red=R()<.55?1:0,T=5+R()*6,ph=R();for(let j=0;j<3;j++)add(s,[Math.cos(w)*l,(R()-.5)*.1,Math.sin(w)*l],[red?0:.4,ph-j*.018,T,.022])}
  const fg=new THREE.BufferGeometry();for(const [n,a,s] of [['position',A,3],['d',D,3],['k',K,4],['uv',U,2]])fg.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
  const fx=new THREE.Mesh(fg,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec3 d;attribute vec4 k;uniform float t,b;varying vec2 vU;varying vec4 vC;varying float vS;void main(){vU=uv;float u=fract(t/k.z+k.y),S=length(modelMatrix[0].xyz);vS=k.x>2.5?3.:k.x>1.5?2.+k.y*.9:k.x>.5?1.:0.;vec4 p;
      if(k.x<.5){vec4 a=viewMatrix*modelMatrix*vec4(position+d*(u*3.-1.),1.),b=viewMatrix*modelMatrix*vec4(position+d*(u*3.-1.+k.w*2.),1.);vec2 w=normalize(b.xy-a.xy+1e-5);p=mix(a,b,uv.x*.5+.5);p.xy+=vec2(-w.y,w.x)*uv.y*.0038*S;vC=vec4(k.x<.2?vec3(1.,.10,.05):vec3(.10,.42,1.),smoothstep(0.,.15,u)*smoothstep(1.,.85,u));}
      else if(k.x<1.5){float a=u*k.z,e=smoothstep(0.,.18,a)*exp(-max(0.,a-.18)*2.4);p=viewMatrix*modelMatrix*vec4(position,1.);if(k.z<0.){e=.20+.03*sin(t*7.)*sin(t*3.1)+.55*b;a=.5;}p.xy+=uv*k.w*S*(.7+.6*min(a,1.6));vC=k.z<0.?vec4(1.,.36,.10,e):vec4(1.,.62,.30,e);}
      else if(k.x>2.5){p=viewMatrix*modelMatrix*vec4(position+d*u,1.);p.xy+=uv*k.w*S*(.55+.9*u+.55*b);vC=vec4(u,k.y,1.,smoothstep(0.,.15,u)*(1.-u*u));}
      else{p=viewMatrix*modelMatrix*vec4(position+d*u,1.);p.xy+=uv*k.w*S*(.45+1.7*u);vC=vec4(u,k.y,1.,smoothstep(0.,.06,u)*(1.-u)*(1.-u)*1.25);}
      if(k.x>.5)p.z+=.30*S;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 vU;varying vec4 vC;varying float vS;uniform float t,b,nk;uniform vec3 hz,cold,sunC;${NS}
    void main(){float r=length(vU);vec4 o;if(vS<.5){float a=vC.a*exp(-vU.y*vU.y*3.)*smoothstep(1.,.5,abs(vU.x));o=vec4(mix(vC.rgb,vec3(1.),exp(-vU.y*vU.y*22.)*.25)*a*1.4,0.);}
      else if(vS<1.7){float a=max(0.,1.-r),n=n2(vU*3.+7.);o=vec4((vC.rgb*pow(a,2.2)*1.1+vec3(1.,.9,.7)*pow(a,9.)*(vC.g<.5?0.:3.))*(.6+.8*n)*vC.a,0.);}
      else if(vS>2.99){vec2 q=vU*2.3+vC.y*31.;float n=n2(q)*.5+n2(q*2.3+t*.4)*.3+n2(q*6.)*.2,h=1.-r+(n-.5)*1.15;float a=smoothstep(.08,.42,h)*vC.a,g=smoothstep(.10,.95,h*.8+(n-.45)*1.1);vec3 c=mix(vec3(.16,.025,.006),vec3(1.,.30,.045),smoothstep(0.,.45,g));c=mix(c,vec3(1.,.80,.42),smoothstep(.40,.85,g));o=vec4(c*a*(.88+.5*b),a);}
      else{vec2 q=vU*1.5+vC.y*40.;float n=n2(q*1.6)*.6+n2(q*4.)*.3+n2(q*9.)*.1,a=smoothstep(1.,.25,r+(n-.5)*1.1)*vC.a;float hot=exp(-vC.x*9.)*(1.+2.*b);vec3 c=vec3(.040,.040,.050)*(.4+1.5*n)+cold*.10*n*n+sunC*.30*n*max(0.,-vU.x*.6+vU.y*.5+(n-.5)*2.);c+=vec3(1.,.36,.08)*hot*(.5+9.*pow(n,3.));c=mix(c,hz,.15);o=vec4(c*a,a*.85);}
      gl_FragColor=vec4(min(o.rgb,vec3(1.)),o.a)*(1.-.78*nk);/* near by the shot is the brightest thing */
      #include <colorspace_fragment>
    }`}));
  const g=new THREE.Group();g.add(ship,fx);ship.renderOrder=-7;fx.renderOrder=-6;ship.frustumCulled=fx.frustumCulled=false;sc.add(g);cruiser={g,u,at:null};X.cruiser=cruiser};
// where it lies: in the empty middle between the two sides, given on the picture of the first view (right, up, -1..1), so it is the same on every screen
X.farPlace=function(M,up){if(!cruiser)return;const c=V3.cam,cp=Math.cos(c.pitch),eye=V(c.tx+Math.sin(c.yaw)*cp*c.dist,Math.sin(c.pitch)*c.dist,c.tz+Math.cos(c.yaw)*cp*c.dist),f=V(c.tx,0,c.tz).sub(eye).normalize(),r=V(0,1,0).cross(f).negate().normalize(),w=r.clone().cross(f),as=V3.camera.aspect,h=Math.tan(V3.camera.fov*Math.PI/360),[x,y,d,s,turn]=up?[.06,.27,c.dist*2.1,.88,.26]:[.06,.0,c.dist*2.3,.64,.17];
  const g=cruiser.g;g.position.copy(eye).addScaledVector(f,d).addScaledVector(r,x*h*as*d).addScaledVector(w,y*h*d);g.scale.setScalar(s*h*as*d);
  // its back turned to us and to the star, its length across the picture, a little into the depth
  const ax=r.clone().multiplyScalar(Math.cos(turn)).addScaledVector(w,Math.sin(turn)).addScaledVector(f,.28).normalize(),n=f.clone().negate().addScaledVector(w,.55),z=ax.clone().cross(n).normalize(),yy=z.clone().cross(ax);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax,yy,z));
  const u=cruiser.u;u.sun.value.copy(X.sun.dir);u.sunC.value.set(M.sun);u.cold.value.set(M.cold);u.hz.value.set(M.sky).lerp(C(M.far),.18);
  const q=g.position.clone().sub(eye),k=-eye.y/q.y;cruiser.at=[eye.x+q.x*k,eye.z+q.z*k]};
})(window.XWF);

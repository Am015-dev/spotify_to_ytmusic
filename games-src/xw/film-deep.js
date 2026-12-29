// ---------- Film look, DEEP: what the battle hangs over. A broken dockyard kilometres long with its lamps still on, a second one far behind it, both in the same sun and haze: the measure for how small the ships are. ----------
// One instanced mesh of boxes, one draw call; plates, windows, deck lamps and embers are worked out in the shader. Never casts, never catches a click, never touches G. ?yard=0 leaves it out.
(function(X){
if(!X.on||!/[?&]yard=1/.test(location.search))return;/* since 29 Dec a dark world lies below instead (film-space.js): the yard read as black holes in the board */
const v3d=(x,y,z)=>new THREE.Vector3(x,y,z);let mesh=null;
const vs=`attribute vec4 k;varying vec3 vN,vW,vL,vS;varying vec4 vK;varying vec2 vF;
void main(){mat4 im=instanceMatrix;vec3 s=vec3(length(im[0].xyz),length(im[1].xyz),length(im[2].xyz));vL=position*s;vS=s;vK=k;
  vec3 n=im[0].xyz/s.x*normal.x+im[1].xyz/s.y*normal.y+im[2].xyz/s.z*normal.z;vN=normalize(mat3(modelMatrix)*n);
  vF=abs(normal.y)>.5?vL.xz:abs(normal.x)>.5?vL.zy:vL.xy;vec4 w=modelMatrix*im*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// k: x tone 0..1, y kind of lamps (0 none, 1 windows, 2 deck lamps, 3 lit bay), z seed, w heat of the break
const fs=()=>`varying vec3 vN,vW,vL,vS;varying vec4 vK;varying vec2 vF;uniform vec3 sun,sunC,cold,hz,hw,core,mid;uniform sampler2D c;uniform float two,drift,pw,tight;${X.MAP}${X.SHELL}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+vK.z*7.13);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=normalize(vN);float top=step(.5,abs(N.y)),px=max(fwidth(vF.x),fwidth(vF.y));
  // behind the board the yard steps back: darker, softer, more haze, so that nothing there looks like a thing in play
  vec3 r=normalize(vW-cameraPosition);vec2 b=(cameraPosition-r*cameraPosition.y/min(-1e-4,r.y)).xz;vec2 bd=abs(b-mid.xz)-vec2(mid.x,45.7);float ib=smoothstep(3.,-6.,max(bd.x,bd.y));px+=ib*1.1;vec2 a=vF;
  // plates of two sizes, seams, streaks, patches that do not match
  vec2 g=vec2(7.,5.),p0=floor(a/g),q=abs(fract(a/g)-.5)*g;float t0=h2(p0),t1=h2(floor(a/vec2(2.3,3.1))+91.);float seam=smoothstep(.35+px,.35,min(g.x*.5-q.x,g.y*.5-q.y));
  float wear=n2(a*.21)*.6+n2(a*.9)*.4,st=n2(vec2(a.x*1.7,a.y*.16));vec3 al=mix(vec3(.045,.055,.075),vec3(.15,.155,.165),vK.x*.6+t0*.4);al*=.7+.4*t1*t0+.2*t0;al=mix(al,vec3(.085,.045,.028),smoothstep(.62,.85,wear)*.7);al*=1.-.45*smoothstep(.55,.9,st);al*=1.-.45*seam;
  float shade=smoothstep(.40,.62,n2(vW.xz*.013+7.)*.75+n2(vW.xz*.05)*.25);float l=max(0.,dot(N,sun))*(.06+.94*shade),edge=min(vS.x*.5-abs(vL.x),vS.z*.5-abs(vL.z));float low=top>.5?1.:smoothstep(-.5,.45,vL.y/vS.y);
  vec3 col=al*(sunC*l*1.5*(top>.5?.55+.45*smoothstep(.0,.9,n2(a*.05+3.)*1.6):1.)+cold*(.05+.10*max(0.,dot(N,normalize(vec3(.8,.3,.5)))))*low);
  // the long edges catch the sun
  col+=sunC*al*top*shade*smoothstep(1.1+px,.2,edge)*1.1*step(6.,min(vS.x,vS.z));
  vec3 warm=vec3(1.,.62,.28),ice=vec3(.55,.8,1.);float lampA=0.;vec3 lc=mix(warm,ice,step(.86,fract(vK.z*3.7)));
  if(vK.y>.5&&vK.y<1.5){vec2 w=vec2(2.1,2.6),i=floor(a/w),f=abs(fract(a/w)-.5);float on=step(.62,h2(i+5.))*step(.56,h2(vec2(floor(i.x/5.),i.y)+17.));float s=smoothstep(.36+px*.5,.36-px*.25,f.x)*smoothstep(.27+px*.4,.27-px*.2,f.y);lampA=on*s*(1.-top*.85)*(.4+.9*h2(i+31.));}
  else if(vK.y>1.5&&vK.y<2.5&&top>.5){float u=vS.x>vS.z?a.x:a.y,o=vS.x>vS.z?vS.z*.5-abs(a.y):vS.x*.5-abs(a.x);float d=length(vec2((fract(u/13.)-.5)*13.,o-1.6));float al2=step(.35,h2(vec2(floor(u/13.),7.)));lampA=al2*1.3*smoothstep(.6+px*.8,.15,d);col+=al2*al*lc*pw*2.2*exp(-d*d*.07);}
  else if(vK.y>2.5){float f=smoothstep(.5,.2,abs(vL.y/vS.y))*(.55+.45*step(.3,fract(a.x*.11)));lampA=f*1.1*(1.-top)+top*.10;}
  lampA*=1.-.72*ib;col+=lc*lampA*pw*2.1;
  if(vK.w>0.){float e=pow(n2(a*.55+9.)*.6+n2(a*1.9)*.4,3.);col*=1.-.7*vK.w;col+=vec3(1.,.27,.05)*e*vK.w*2.6;}
  // haze: thicker with distance and in banks, warm on the side of the star, then the near cloud lies over it
  float D=length(vW-cameraPosition),bank=.55+.9*n2(vW.xz*.006+vK.z*0.+4.);float side=smoothstep(.55,.0,tight*acos(clamp(dot(r,core),-1.,1.)));
  float f=1.-exp(-max(0.,D-250.)*.0021*bank);f=mix(f,1.,ib*(tight>1.1?.80:.62));col=mix(col,mix(hz,hw,side),f);
  if(two>.5){vec4 m=texture2D(c,mp(tu(at(cameraPosition-mid,r,430.),drift*2.2)));m*=1.-.45*step(1.5,tight);m.a*=.8;col=col*(1.-m.a)+m.rgb*m.rgb*1.6;}
  gl_FragColor=vec4(col*(1.-.36*ib),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function yard(R,put){// one yard, 560 long along x, deck at 0; put(x,y,z,a,b,c,tone,lamps,heat,rx,ry,rz)
  const W=x=>{const u=(x+280)/560;return u<.16?30+u*230:u>.86?62-(u-.86)*150:66+7*Math.sin(u*9)},gap=x=>Math.exp(-Math.pow((x+62)/20,2));
  for(let x=-280;x<280;){const n=16+R()*26,cx=x+n/2,w=W(cx),b=gap(cx);x+=n;if(b>.62){for(let j=0;j<5;j++){const z=(R()-.5)*w*1.5;put(cx+(R()-.5)*8,-12-R()*22,z,2+R()*2,2+R()*3,18+R()*26,.1,0,.9,R()*.5-.25,R()*.9-.45,R()*.5)}for(let j=0;j<4;j++)put(cx,-26,(j-1.5)*w*.42,n*1.5,2.5,3,.15,0,.7,0,R()*.3-.15,0);continue}
    put(cx,-24,0,n*.985,34,w*1.7,.25,1,b*.9);put(cx,-15,0,n*.6,10,w*1.98,.35,R()<.3?3:1,b*.6);
    for(let z=-w;z<w-3;){const m=Math.min(w-z,9+R()*24),cz=z+m/2;z+=m;if(R()<.12)continue;const h=R()<.2?7+R()*15:2+R()*5;put(cx,-7+h/2,cz,n*(.72+R()*.24),h,m*.9,.2+R()*.8,R()<.42?1:R()<.2?2:0,b*.8);
      if(R()<.5)put(cx+(R()-.5)*n*.5,-7+h+1.4,cz+(R()-.5)*m*.4,2+R()*7,2.8+R()*2,2+R()*5,R(),R()<.35?1:0,0)}}
  // the spine, the command tower, the landing deck
  put(60,3,0,300,7,13,.45,2,0);put(-190,1,-6,130,6,11,.4,2,0);
  for(const [x,y,z,a,b,c,l] of [[118,16,-20,62,26,38,1],[124,36,-20,40,18,26,1],[132,50,-20,20,12,16,1],[106,48,-26,3,30,3,2],[140,64,-20,2,30,2,0],[92,12,24,34,16,20,1],[196,10,10,40,14,30,1]])put(x,y,z,a,b,c,.7,l,0);
  put(20,-3,58,150,4,30,.15,2,0);put(20,-6,41,150,8,6,.6,3,0);
  // arms with berths
  for(const [x,s,l] of [[-140,1,70],[-20,-1,92],[70,-1,64],[170,1,80],[232,-1,58]]){put(x,-10,s*(60+l/2),9,8,l,.5,2,0);put(x,-9,s*(62+l),44,11,13,.55,1,0);put(x+15,-9,s*(62+l*.55),20,5,7,.8,1,0)}
  // cold drives
  for(let j=-1;j<2;j++){put(286,-20,j*24,26,20,17,.3,0,0);put(302,-20,j*24,12,15,13,.1,0,0)}
  // loose plates round the break
  for(let j=0;j<46;j++){const a=R()*6.28,r=18+R()*R()*110;put(-62+Math.cos(a)*r*.9,20+R()*50-r*.2,Math.sin(a)*r,1.5+R()*9,.8+R(),1.5+R()*6,R(),0,R()<.25?.8:0,R()*3,R()*3,R()*3)}}
function make(){const R=rng(2024),L=[],E=new THREE.Euler(),Q=new THREE.Quaternion(),one=(T,cut)=>yard(R,(x,y,z,a,b,c,t,l,h,rx,ry,rz)=>{const s=R();if(cut&&Math.min(a,c)<4)return;L.push([new THREE.Matrix4().compose(v3d(x,y,z),Q.setFromEuler(E.set(rx||0,ry||0,rz||0)),v3d(a,b,c)).premultiply(T),t,l,s,h||0])});
  one(new THREE.Matrix4(),0);one(new THREE.Matrix4().compose(v3d(330,-520,-420),new THREE.Quaternion().setFromEuler(new THREE.Euler(.1,1.1,.05)),v3d(1.05,1.05,1.05)),1);
  const g=new THREE.BoxGeometry(1,1,1),k=new Float32Array(L.length*4),U={};for(const [n,v] of Object.entries({sun:X.sun.dir,sunC:new THREE.Color(),cold:new THREE.Color(),hz:new THREE.Color(),hw:new THREE.Color(),core:v3d(0,-1,0),mid:v3d(45.7,0,45.7),c:null,two:1,drift:0,pw:1,tight:1}))U[n]={value:v};
  const m=mesh=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs(),extensions:{derivatives:true}}),L.length);L.forEach(([M,t,l,s,h],i)=>{m.setMatrixAt(i,M);k.set([t,l,s,h],i*4)});g.setAttribute('k',new THREE.InstancedBufferAttribute(k,4));m.frustumCulled=false;m.renderOrder=-7;m.raycast=()=>{};V3.scene.add(m)}
// after every new sky: same star, same colours; laptop: across the picture, phone: along it
X.yard=function(M,up,core,tex,two){if(!mesh)make();const u=mesh.material.uniforms;u.sunC.value.set(M.sun).multiplyScalar(1.5);u.cold.value.set(M.cold);u.hz.value.set(M.far).multiplyScalar(.055).add(new THREE.Color(M.sky).multiplyScalar(.9));u.hw.value.set(M.ramp[2]).multiplyScalar(up?.20:.24);u.core.value.copy(core);u.mid.value.x=MATX/20;u.c.value=tex;u.two.value=two;u.pw.value=V3.post?1.3:1.9;u.tight.value=up?1.25:1;
  const f=v3d(0,-.909,-.418);mesh.position.set(47,0,51).addScaledVector(f,up?640:560).add(up?v3d(26,0,-30):v3d(30,0,-18));mesh.rotation.set(.05,up?1.12:.42,-.06,'YXZ');mesh.updateMatrixWorld()};
X.yardDrift=d=>{if(mesh)mesh.material.uniforms.drift.value=d};
})(window.XWF);

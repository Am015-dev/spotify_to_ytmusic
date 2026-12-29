// GARAGE in the film look: a brick workshop at evening light. Only the picture, the camera and the page around the choices are new:
// every price, effect, unlock and save still runs through the game's own buttons and functions (hidden #gbBody, GAR_select, G9C_equip, GB_enter, SB_open, gbClose).
// The brick editor and the build guide keep their own pages and their plain studio.
const W={sec:'cars',chip:{cars:'car',parts:'nose',paint:'a',perks:'0',driver:'pre',team:'team'},sel:null,all:false,ev:null,rot:.72,pit:.2,wipe:null,pv:null,base:null,mats:new Map(),kits:[],q:Promise.resolve(),
 still:matchMedia('(prefers-reduced-motion:reduce)').matches};
const on=()=>!$('#gbx').hidden&&!GB_.bk&&!SB.on;
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const num=n=>Number(n).toLocaleString('en-US');
const clean=t=>String(t||'').replace(/^[^\p{L}\p{N}#+−-]+/u,'').replace(/\s*\(\d{3,6}(-\d)?\)\s*$/,'').replace(/LEGO /g,'').trim();
const snd=n=>{try{AU.sfx(n)}catch(e){}};
const HK={top:'SPEED',acc:'BOOST',han:'GRIP',hull:'HULL'};

/* ---------- plastic: the game's own brick materials with small waves, scratches and finger marks; can be uncovered brick by brick ---------- */
const NOI=`float wsH(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float wsN(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(wsH(i),wsH(i+vec3(1,0,0)),f.x),mix(wsH(i+vec3(0,1,0)),wsH(i+vec3(1,1,0)),f.x),f.y),mix(mix(wsH(i+vec3(0,0,1)),wsH(i+vec3(1,0,1)),f.x),mix(wsH(i+vec3(0,1,1)),wsH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const U={inv:{value:new THREE.Matrix4()}};
function skin(s,o){ // o.side: 0 no uncovering, 1 the new coat, -1 the old coat
 s.uniforms.wsInv=o.fix?{value:new THREE.Matrix4()}:U.inv;s.uniforms.wsK=o.k;s.uniforms.wsSide={value:o.side||0};
 s.vertexShader='uniform mat4 wsInv;varying vec3 wsP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;
 #endif
 wsP=(wsInv*modelMatrix*q).xyz;}`);
 s.fragmentShader='uniform float wsK,wsSide;varying vec3 wsP;float wsEdge;\n'+NOI+'\n'+s.fragmentShader
 .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 wsEdge=0.;if(wsSide!=0.){vec3 c=floor(wsP/vec3(.6,.36,.6));float k=clamp((c.z*.6+3.6)/7.4,0.,1.)*.8+wsH(c+7.)*.2,d=wsK*1.12-k;if(wsSide>0.?d<0.:d>=0.)discard;wsEdge=wsSide>0.?smoothstep(.13,0.,d)*step(wsK,.999):0.;}`)
 .replace('#include <roughnessmap_fragment>',o.fix?`#include <roughnessmap_fragment>
 float wsS=wsN(wsP*1.9);roughnessFactor=clamp(roughnessFactor+(wsS-.5)*.22,.03,1.);`:`#include <roughnessmap_fragment>
 float wsS=smoothstep(.80,.93,wsN(wsP*vec3(3.,34.,5.)))*smoothstep(.42,.7,wsN(wsP*1.7)),wsF=smoothstep(.62,.8,wsN(wsP*2.6+9.));
 roughnessFactor=clamp(roughnessFactor+wsS*.30+wsF*.12,.03,1.);`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float n0=wsN(wsP*1.9+5.)-.5;normal=normalize(normal+vec3(n0,-n0,n0*.6)*${(o.wave==null?.05:o.wave).toFixed(3)}${o.fix?'':'+vec3(wsS*.05)'});}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(o.dull?'totalEmissiveRadiance*=.2;':'')+'totalEmissiveRadiance+=(diffuseColor.rgb*.7+vec3(1.,.72,.4)*.5)*wsEdge;')}
const ONE={value:1},RUN={value:1};
function coat(m,side){ // same shader for both coats, so paint never waits for a compile
 const key=m.uuid+side;if(W.mats.has(key))return W.mats.get(key);const c=m.clone();c.userData=Object.assign({},m.userData,{r2:(m.userData&&m.userData.r2)||'ws',ws:1});
 c.onBeforeCompile=(s,r)=>{if(m.onBeforeCompile)m.onBeforeCompile.call(c,s,r);skin(s,{dull:1,side:side||1,k:side<0?RUN:side>0?RUN:ONE})};
 const ck=m.customProgramCacheKey?m.customProgramCacheKey():'';c.customProgramCacheKey=()=>'ws2'+ck;W.mats.set(key,c);c.wsOf=m;return c}
const isBrick=m=>m&&(m===GB_MAT||(m.userData&&m.userData.r2));
function dress(o,side){o.traverse(x=>{if(!x.isMesh||Array.isArray(x.material))return;let m=x.material;if(!isBrick(m))return;if(m.wsOf)m=m.wsOf;x.material=coat(m,side);x.castShadow=true;x.receiveShadow=true})}
function stuff(o){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.5},o));const w=o.wave;if('wave' in o)delete m.wave;m.onBeforeCompile=s=>skin(s,{side:0,k:ONE,fix:1,wave:w});m.customProgramCacheKey=()=>'wsr'+w;return m}

/* ---------- the room ---------- */
function tex(w,h,f){const t=GS_tex(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function room(){const R=W.room=new THREE.Group();R.name='wsRoom';GB.sc.add(R);const rnd=mul(41),q=new THREE.Object3D(),C=new THREE.Color();
 const merge=(P,m,o)=>{const x=new THREE.Mesh(mergeGeometries(P),m);x.castShadow=!(o&&o.flat);x.receiveShadow=true;(o&&o.to||R).add(x);return x};
 const plast=stuff({vertexColors:true,roughness:.34,wave:.04}),iron=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.75});
 // floor: big worn tiles, a drain line, oil, one yellow bay line
 const ft=tex(1024,1024,(g,w,h)=>{const r=mul(9);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const k=50+r()*16|0;g.fillStyle=`rgb(${k+14},${k+4},${k-3})`;g.fillRect(x*256,y*256,256,256);for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'255,225,190':'20,12,8'},${r()*.07})`;g.fillRect(x*256+r()*250,y*256+r()*250,1+r()*16,1+r()*3)}}
  g.strokeStyle='#2c221d';g.lineWidth=7;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,h);g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke()}g.strokeStyle='rgba(255,220,180,.18)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256+5,0);g.lineTo(i*256+5,h);g.moveTo(0,i*256+5);g.lineTo(w,i*256+5);g.stroke()}
  for(let i=0;i<5;i++){const x=r()*w,y=r()*h,a=30+r()*80,s=g.createRadialGradient(x,y,2,x,y,a);s.addColorStop(0,'rgba(14,9,8,.5)');s.addColorStop(.7,'rgba(14,9,8,.22)');s.addColorStop(1,'rgba(14,9,8,0)');g.fillStyle=s;g.fillRect(x-a,y-a,a*2,a*2)}});
 ft.repeat.set(5,5);const fm=stuff({map:ft,roughness:.36,metalness:0,wave:.03});const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),fm);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;R.add(fl);
 // walls of real single bricks; the back wall has a wide window to the evening city
 const bg=(()=>{const w=1.56,h=.56,d=.5,b=.04,g=new THREE.BoxGeometry(w,h,d,3,3,1),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);x=Math.abs(x)<w/2-.01?Math.sign(x)*(w/2-b):x;y=Math.abs(y)<h/2-.01?Math.sign(y)*(h/2-b):y;if(z>0&&(Math.abs(x)>w/2-.01||Math.abs(y)>h/2-.01))z-=b;p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g})();
 const wall=(len,rows,hole,place)=>{const L=[];for(let r=0;r<rows;r++)for(let i=-1;i<len;i++){const x=(i+(r%2?.5:0))*1.6-len*.8+.8,y=r*.6+.3;if(hole&&hole(x,y))continue;L.push([x,y])}
  const im=new THREE.InstancedMesh(bg,stuff({roughness:.42,wave:.03}),L.length),cs=['#84301f','#933a25','#762a1a','#9c4429','#6c2618','#a85034'];
  L.forEach(([x,y],i)=>{q.position.set(x,y,(rnd()-.5)*.09);q.rotation.set((rnd()-.5)*.012,(rnd()-.5)*.012,0);q.updateMatrix();im.setMatrixAt(i,q.matrix);im.setColorAt(i,C.set(cs[rnd()*cs.length|0]))});
  im.receiveShadow=true;const G=new THREE.Group();G.add(im);const mo=new THREE.Mesh(new THREE.PlaneGeometry(len*1.6+2,rows*.6),new THREE.MeshStandardMaterial({color:'#4b3a31',roughness:1}));mo.position.set(0,rows*.3,.17);if(!hole)G.add(mo);place(G);R.add(G);return G};
 const win=(x,y)=>x>-11.4&&x<-1.2&&y>2.6&&y<8.6;
 W.back=wall(22,18,win,G=>G.position.set(0,0,-9.5));W.left=wall(16,18,null,G=>{G.position.set(-15,0,1);G.rotation.y=Math.PI/2});W.right=wall(16,18,null,G=>{G.position.set(15,0,1);G.rotation.y=-Math.PI/2});
 {const m=new THREE.MeshStandardMaterial({color:'#4b3a31',roughness:1}),pl=(x0,x1,y0,y1)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0),m);o.position.set((x0+x1)/2,(y0+y1)/2,.17);W.back.add(o)};pl(-18,-10.6,0,11);pl(-2,18,0,11);pl(-10.6,-2,0,2.4);pl(-10.6,-2,8.8,11)}
 const sky=tex(1024,640,(g,w,h)=>{const s=g.createLinearGradient(0,0,0,h);s.addColorStop(0,'#5d6fb0');s.addColorStop(.35,'#d98a86');s.addColorStop(.62,'#ffb35e');s.addColorStop(.8,'#ffd98c');g.fillStyle=s;g.fillRect(0,0,w,h);const u=g.createRadialGradient(660,420,12,660,420,330);u.addColorStop(0,'#fffbe0');u.addColorStop(.12,'#fff0b8');u.addColorStop(.3,'rgba(255,205,120,.65)');u.addColorStop(1,'rgba(255,180,90,0)');g.fillStyle=u;g.fillRect(0,0,w,h);
  const r=mul(5);for(const[lay,c,lit]of[[.30,'#c77f72',0],[.20,'#7d5363',1]])for(let x=-20;x<w;){const bw=34+r()*60,bh=h*lay*(.5+r());g.fillStyle=c;g.fillRect(x,h-bh,bw,bh);for(let a=0;a<bw-8;a+=11)g.fillRect(x+a+2,h-bh-4,6,4);if(lit){g.fillStyle='#ffdf9a';for(let a=6;a<bw-8;a+=12)for(let b=8;b<bh;b+=15)if(r()<.4)g.fillRect(x+a,h-bh+b,6,8)}x+=bw+2}
  g.fillStyle='#8a5a66';g.fillRect(470,170,70,470);g.beginPath();g.moveTo(470,170);g.lineTo(505,90);g.lineTo(540,170);g.fill();g.fillRect(780,200,58,440);g.fillRect(846,240,40,400);g.fillStyle='#ffdf9a';for(const[x,y0]of[[478,190],[788,215],[852,255]])for(let y=y0;y<640;y+=17)for(let a=0;a<3;a++)if(r()<.45)g.fillRect(x+a*16,y,7,8)});
 const sm=new THREE.Mesh(new THREE.PlaneGeometry(16,10),new THREE.MeshBasicMaterial({map:sky,toneMapped:false,color:0xf2f2f2}));sm.position.set(-6.3,5.4,-12.5);W.back.add(sm);sm.position.z=-3;
 {const P=[],b=(x0,x1,y0,y1,z0,z1,c)=>P.push(GB_box(x0,x1,y0,y1,z0,z1,c)),K='#27343a';b(-10.9,-1.7,2.35,2.75,-.1,.6,'#e9d9bd');b(-10.9,-1.7,8.4,8.75,-.1,.45,K);for(const x of[-10.9,-7.95,-4.95,-2])b(x,x+.24,2.6,8.6,0,.3,K);for(const y of[4.6,6.6])b(-10.9,-1.7,y,y+.16,.03,.24,K);
  // sill: plants and paint pots
  for(const[x,c]of[[-10,'#3f8f3f'],[-3.2,'#2f7d3a']]){P.push(GB_cyl(.34,.5,x,2.75,.35,'#b5532f',10));for(let i=0;i<5;i++)P.push(GB_cyl(.24-.03*i,.2,x+Math.sin(i*2)*.12,3.25+i*.17,.35+Math.cos(i*2)*.1,c,8))}
  const pots=['#e01e2b','#ff7a1c','#ffd12c','#36d17a','#2f7bff','#8c55ff'];pots.forEach((c,i)=>{const x=-8.6+i*.82;P.push(GB_cyl(.29,.5,x,2.75,.32,'#d9dde2',14));P.push(GB_cyl(.25,.05,x,3.25,.32,c,14))});merge(P,plast,{to:W.back})}
 // tool wall
 {const P=[],I=[],b=(x0,x1,y0,y1,z0,z1,c)=>P.push(GB_box(x0,x1,y0,y1,z0,z1,c)),ib=(x0,x1,y0,y1,c,a,cx,cy)=>{const g=GB_box(x0,x1,y0,y1,.62,.76,c);if(a){g.translate(-cx,-cy,0);g.rotateZ(a);g.translate(cx,cy,0)}return g};
  b(.2,10.4,3.5,8.7,.25,.5,'#2f6f78');b(.05,10.55,3.35,3.52,.2,.62,'#ffd12c');b(.05,10.55,8.68,8.85,.2,.62,'#ffd12c');for(let x=.7;x<10.3;x+=.6)for(let y=3.95;y<8.6;y+=.6){P.push(GB_col(new THREE.CylinderGeometry(.13,.13,.08,8).rotateX(Math.PI/2).translate(x,y,.53),'#3a818b'))}
  const S='#d5dbe1',wr=(x,y,l,a)=>{const A=[GB_box(-.1,.1,-l/2,l/2,-.07,.07,S),GB_col(new THREE.TorusGeometry(.24,.09,6,12,5).rotateZ(1.1).translate(0,l/2+.2,0),S),GB_col(new THREE.TorusGeometry(.19,.08,6,12).translate(0,-l/2-.15,0),S)];for(const g of A){g.rotateZ(a||0);g.translate(x,y,.7);I.push(g)}};
  for(let i=0;i<5;i++)wr(1+i*.72,7.2-i*.09,1.9-i*.2,0);
  const ham=(x,y,c)=>{b(x-.09,x+.09,y-1.1,y+.5,.6,.78,c);I.push(GB_box(x-.42,x+.42,y+.45,y+.8,.55,.85,S))};ham(5.2,7.2,'#e01e2b');ham(6.3,7.2,'#ffb02c');
  for(const[i,c]of['#ffd12c','#e01e2b','#36d17a','#2f7bff','#ff7a1c'].entries()){const x=7.4+i*.56;b(x-.13,x+.13,7.3,8,.58,.84,c);I.push(GB_cyl(.055,1.1,x,6.2,.7,S,6))}
  // saw, tape, spray guns, hoses
  I.push(GB_shape(GB_box(1,3.5,4.6,5.4,.62,.68,S),(x,y,z)=>y<5?[x,y+(x-1)*.2,z]:null));b(3.4,4.1,4.75,5.5,.58,.76,'#e01e2b');
  for(const[x,c]of[[5.1,'#36d17a'],[6.6,'#ff2d95']]){P.push(GB_cyl(.26,.62,x,4.4,.8,'#e8ecef',12));P.push(GB_cyl(.27,.2,x,4.6,.8,c,12));b(x-.12,x+.5,5.05,5.3,.68,.92,c);b(x+.12,x+.32,4.45,5.1,.72,.88,'#24272c')}
  for(let i=0;i<3;i++)P.push(GB_col(new THREE.TorusGeometry(.62-i*.05,.075,6,20).translate(8.9,4.9,.68+i*.1),'#ff7a1c'));merge(P,plast,{to:W.back});merge(I,iron,{to:W.back})}
 // bench, drawers, part bins, tyres, engine on a stand, jerry can, cones
 {const P=[],I=[],b=(x0,x1,y0,y1,z0,z1,c)=>P.push(GB_box(x0,x1,y0,y1,z0,z1,c)),c=(r,h,x,y,z,k,n)=>P.push(GB_cyl(r,h,x,y,z,k,n||14));
  b(.4,10.2,2,2.3,-9.2,-7.2,'#c98a4a');for(const x of[.6,9.7])for(const z of[-9,-7.6])b(x,x+.3,0,2,z,z+.3,'#6b4a2f');b(.7,10,.5,.7,-9,-7.5,'#a87038');
  const bin=['#d01712','#0055bf','#fac80a','#00852b','#fe8a18','#8a12a8'];for(let i=0;i<8;i++){const x=.95+i*1.12;b(x,x+.95,2.3,2.95,-9,-8.2,bin[i%6]);for(let k=0;k<4;k++)b(x+.08+k*.2,x+.24+k*.2,2.9,3.06+.1*(k%2),-8.9,-8.5,bin[(i+k+2)%6])}
  for(let i=0;i<5;i++){const x=1+i*1.8;b(x,x+1.5,.7,1.5,-8.9,-7.7,bin[(i+3)%6])}
  I.push(GB_box(8.6,9.6,2.3,2.7,-8.1,-7.4,'#7f8a94'),GB_box(8.7,9,2.7,3.2,-8,-7.5,'#7f8a94'),GB_box(9.2,9.5,2.7,3.2,-8,-7.5,'#7f8a94'),GB_col(new THREE.CylinderGeometry(.07,.07,1.3,6).rotateX(Math.PI/2).translate(9.1,2.85,-7),'#c9ced6'));
  b(-13.8,-11.4,0,3.6,-8.7,-6.9,'#c4281c');for(let y=.35;y<3.4;y+=.55){b(-13.65,-11.55,y,y+.46,-6.92,-6.8,'#dd3527');I.push(GB_box(-13,-12.2,y+.3,y+.38,-6.8,-6.68,'#dfe4ea'))}b(-13.9,-11.3,3.6,3.72,-8.8,-6.8,'#3a3f46');b(-13.4,-12.2,3.72,4.5,-8.3,-7.4,'#ffd12c');
  const ty=(x,y,z,r)=>{P.push(GB_col(new THREE.TorusGeometry(r*.72,r*.32,8,18).rotateX(Math.PI/2).translate(x,y+r*.32,z),'#1c1f23'));P.push(GB_cyl(r*.46,r*.4,x,y+.1,z,'#c9ced6',12))};
  for(let i=0;i<4;i++)ty(11.7+Math.sin(i*3)*.08,i*.68,-6.6,1.05);for(let i=0;i<3;i++)ty(-9.6+Math.sin(i*2)*.07,i*.62,-8.2,.95);
  for(const[x,z]of[[-8.2,-6.4],[12.4,-3.4]]){b(x-.45,x+.45,0,.12,z-.45,z+.45,'#ff7a1c');P.push(GB_col(new THREE.CylinderGeometry(.08,.36,1.1,14).translate(x,.66,z),'#ff7a1c'));c(.27,.18,x,.55,z,'#f4f4f4')}
  b(11.2,12.3,0,1.3,-1.4,-.8,'#36802f');b(11.4,12.1,1.3,1.5,-1.25,-.95,'#2b6626');
  b(-14,-12.6,0,1.1,-2.6,-1.2,'#2f7bff');for(const x of[-13.7,-13.1])for(const z of[-2.3,-1.6])c(.18,.12,x+.1,1.1,z,'#2f7bff');b(-13.9,-12.9,1.1,2,-2.4,-1.4,'#ffd12c');
  merge(P,plast);merge(I,iron)}
 // beams, lamps, light in the dust
 {const P=[],b=(x0,x1,y0,y1,z0,z1,c)=>P.push(GB_box(x0,x1,y0,y1,z0,z1,c));for(const z of[-7,-1,5])b(-15,15,9.7,10.3,z-.25,z+.25,'#4f3524');for(const x of[-9,0,9])b(x-.2,x+.2,10.3,10.7,-10,8,'#402a1d');merge(P,plast,{flat:1})}
 const bulb=new THREE.MeshBasicMaterial({color:'#fff0c4',toneMapped:false}),shade=new THREE.MeshStandardMaterial({color:'#1f6b52',roughness:.28,side:THREE.DoubleSide,metalness:.1}),cone=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:.13}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a;varying vec2 u;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.78,.46)*a*pow(u.y,1.7)*f*f,1.);}'});
 for(const[x,y,z,s]of[[-4.9,5.1,-6,.9],[2.2,5.2,-6.3,.9],[8.2,5.4,-6,.9],[-11,5.4,-5.6,.9]]){const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(s);const a=new THREE.Mesh(new THREE.CylinderGeometry(.22,1.05,.72,22,1,true),shade),k=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),bulb),r=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3,5),shade),c=new THREE.Mesh(new THREE.CylinderGeometry(.9,3.7,7,24,1,true),cone);k.position.y=-.22;r.position.y=1.8;c.position.y=-3.8;G.add(a,k,r,c);R.add(G)}
 {const n=26,im=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,8,6),bulb,n),P=[];for(let i=0;i<n;i++){const x=-14+i*1.12,y=9.35-Math.abs(Math.sin(i/n*Math.PI*5))*.62;q.position.set(x,y,-8.7);q.rotation.set(0,0,0);q.updateMatrix();im.setMatrixAt(i,q.matrix)}R.add(im)}
 // turntable
 {const T=W.table=new THREE.Group();R.add(T);const P=[GB_cyl(4.75,.3,0,.03,0,'#30343a',56),GB_cyl(4.5,.06,0,.32,0,'#3d434b',56)];for(let i=0;i<40;i++){const a=i/40*Math.PI*2,g=GB_box(-.34,.34,.05,.31,4.62,4.82,i%2?'#ffd12c':'#1d1f23');g.rotateY(a);P.push(g)}
  merge(P,plast,{to:T});const st=new THREE.InstancedMesh(new THREE.CylinderGeometry(.17,.18,.1,12),stuff({color:'#4d545d',roughness:.3,wave:.03}),48);for(let i=0;i<48;i++){const a=i/48*Math.PI*2;q.position.set(Math.sin(a)*4.2,.42,Math.cos(a)*4.2);q.rotation.set(0,0,0);q.updateMatrix();st.setMatrixAt(i,q.matrix)}st.receiveShadow=true;T.add(st);
  const dt=GS_tex(128,128,(g,w,h)=>{const i=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)},a=f(x/22)*f((w-1-x)/22)*f(y/22)*f((h-1-y)/22);i.data[(y*w+x)*4+3]=a*205}g.putImageData(i,0,0)});
  W.dark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:dt,transparent:true,depthWrite:false,color:'#120905'}));W.dark.rotation.x=-Math.PI/2;W.dark.position.y=.392;T.add(W.dark)}
 W.H=.38;
 // light: low sun through the window, two warm lamps, a cool breath from the open door behind the camera
 const L=W.L={};const spot=(c,i,x,y,z,tx,ty,tz,a,p,sh)=>{const s=new THREE.SpotLight(c,i,60,a,p,1.1);s.position.set(x,y,z);s.target.position.set(tx,ty,tz);if(sh){s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0008;s.shadow.normalBias=.03;s.shadow.camera.near=2;s.shadow.camera.far=30;s.shadow.radius=5}R.add(s,s.target);return s};
 L.key=spot('#ffeedd',125,4.5,11,8.5,0,.6,0,.52,.7,1);L.sun=spot('#ff8f3c',300,-13,9,-6.4,.5,.8,.6,.5,.6,0);L.bench=spot('#ffcf90',44,5.2,8.4,-4.6,5.2,3,-9.2,.95,.8,0);
 L.hemi=new THREE.HemisphereLight('#ffd9b8','#4a2f26',.46);R.add(L.hemi);L.cool=new THREE.DirectionalLight('#8fb0ff',.55);L.cool.position.set(8,5,10);R.add(L.cool);
 L.flash=new THREE.PointLight('#ffd890',0,16,1.5);GB.sc.add(L.flash);
 // sparks: one set of small bricks, places worked out from the time since the click
 W.sp=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.13,.2),new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false}),26);W.sp.frustumCulled=false;W.sp.visible=false;GB.sc.add(W.sp);for(let i=0;i<26;i++)W.sp.setColorAt(i,C.set(['#ffe9a8','#ffb347','#ffffff','#ff7a2c'][i%4]));
 // what the plastic mirrors
 const cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();try{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene(),bx=(c,k,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);es.add(m)};
  es.background=new THREE.Color('#3a2219');bx('#5b3a2a',.8,0,-3,0,40,.1,40);bx('#ffb866',5.5,-7,4.5,-10,9,5.5,.1);bx('#2a1a14',1,-7,4.5,-9.8,.3,5.5,.1);bx('#2a1a14',1,-4,4.5,-9.8,.3,5.5,.1);bx('#2a1a14',1,-7,4.8,-9.8,9,.2,.1);bx('#fff0d0',9,-3.4,7.5,0,2.2,.1,2.2);bx('#fff0d0',9,3.4,7.5,0,2.2,.1,2.2);bx('#fff4e2',4,3,8,8,7,.1,1.1);bx('#a9c4ff',1.8,10,4,9,.1,5,7);
  W.env=pm.fromScene(es,.02).texture;pm.dispose()}catch(e){console.warn('ws env',e)}renderer.setClearColor(cc,ca)}
function light(on){const S=GB.sc;if(!W.old)W.old={bg:S.background,fog:S.fog,env:S.environment,ei:S.environmentIntensity,ex:GB.r.toneMappingExposure,l:S.children.filter(o=>o.isLight&&o!==W.L.flash).map(o=>[o,o.intensity])};
 if(on){S.background=W.bg||(W.bg=new THREE.Color('#1d120e'));S.fog=W.fog||(W.fog=new THREE.Fog('#5a3524',26,75));if(W.env)S.environment=W.env;S.environmentIntensity=.85;GB.r.toneMappingExposure=1.02;for(const[o]of W.old.l)o.intensity=0;if(GS.g)GS.g.visible=false;W.room.visible=true}
 else{Object.assign(S,{background:W.old.bg,fog:W.old.fog,environment:W.old.env,environmentIntensity:W.old.ei});GB.r.toneMappingExposure=W.old.ex;for(const[o,i]of W.old.l)o.intensity=i;if(GS.g)GS.g.visible=true;W.room.visible=false}}

/* ---------- numbers: before and after ---------- */
const form=()=>GB.tab==='veh'&&W.sec==='cars'?GAR_.pv:'car';
const upg=()=>{const u=season().up||{};return{top:1+.03*(u.eng||0),acc:1+.06*(u.thr||0),han:1+.04*(u.han||0),hull:1+.1*(u.arm||0)}};
function vals(o={}){const S=o.set||GAR_frm2(o.form||form()),L=(S.load||{})[o.form||form()]||CR_LOAD[o.form||form()],d=o.d||GB.d,t=gbTeam(o.team||TEAMS[teamIdx],d),u=upg(),r={};for(const k in HK)r[k]=Math.round(t[k]*L.st[k]*u[k]*(o.mul&&o.mul[k]||1)*100);
 if(o.set&&!o.form0){const a=GAR_ups(),b=GAR_ups(o.set.id);for(const k in HK)r[k]=Math.round(r[k]/GAR_upMul(a,k)*GAR_upMul(b,k))}return r}
const GAR_frm2=f=>f==='car'?GAR_set():GAR_frm(f==='4x4'?'off':'boat');

/* ---------- what can be chosen: every entry ends in the game's own button ---------- */
const B=()=>$('#gbBody'),hid=s=>B().querySelector(s);
const I={car:'M3 15v-3l2.5-1 2-4h7l3 4 3.5 1v3h-2a2.4 2.4 0 0 1-4.8 0H9.8A2.4 2.4 0 0 1 5 15zM9 8.8 8 11h4V8.8z',part:'M14.5 3a5 5 0 0 0-4.6 6.8L3 16.7 7.3 21l6.9-6.9A5 5 0 0 0 20.700 7.500L17.500 10.700 13.300 6.500 16.500 3.300A5 5 0 0 0 14.500 3z',paint:'M9 9h7v12H9zM10 6h5v2h-5zM11 3h3v2h-3zM17 4h2v1.500h-2zM20 2h2v1.500h-2zM20 5.500h2V7h-2z',perk:'M13 2 5 13.500h5.500L9.500 22 19 9.500h-6z',driver:'M12 3a8 8 0 0 0-8 8v7h5v-3h6v3h5v-7a8 8 0 0 0-8-8zm-5 8.500h10v2H7z',team:'M5 2h2v20H5zM8 3h11l-3 4 3 4H8z',lock:'M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2.500 0h5V7a2.500 2.500 0 0 0-5 0z',back:'M15 4 7 12l8 8 2-2-6-6 6-6z',star:'m12 2 3 6.700 7.200.8-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z',brick:'M3 9h2V6h5v3h4V6h5v3h2v10H3z',guide:'M4 4h7v16H4zM13 4h7v16h-7zM15 8v2h3V8zM15 12v2h3v-2z',plus:'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',minus:'M4 10h16v4H4z',grid:'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',horn:'M3 10v4l3 .6V18h2.500v-3l11.500 3V6L6 9.500z',check:'M4 12.500 7 9.500l3.500 3.500L17.500 6l3 3L10.500 19z',go:'M6 3l14 9-14 9z',reset:'M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3l6-4.500L12 1z',
 shield:'M12 2 4 5v7c0 5 3.500 8.500 8 10 4.500-1.500 8-5 8-10V5z',fuel:'M5 3h9v18H5zM7 6v4h5V6zM15 8l4 3v7h-2v-6l-2-1.500z',drift:'M4 18c8 0 4-10 12-10V4l6 6-6 6v-4c-5 0-2 10-12 10z',target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',box:'M3 8l9-5 9 5v8l-9 5-9-5zM11 12.500v6l2 0v-6l6-3.300-1-1.700-6 3.300-6-3.300-1 1.700z',wind:'M3 8h11a2 2 0 1 0-2-2h-2.500a4.500 4.500 0 1 1 4.500 4.500H3zM3 12.500h14a4 4 0 1 1-4 4h2.500a1.500 1.500 0 1 0 1.500-1.500H3z',luck:'M12 11C7 9 7 3 10 3c2 0 2 2 2 3 0-1 0-3 2-3 3 0 3 6-2 8zm0 1c5 2 9 0 9 3s-6 4-9-3zm0 0c-5 2-9 0-9 3s6 4 9-3zM11 13h2v9h-2z',crown:'M3 7l5 4 4-7 4 7 5-4-2 12H5z',gem:'M6 4h12l4 6-10 11L2 10z',sweep:'M13 2h2.500l-3 9 5 3-3 8H4l4-11 2 .8z'};
const PI={refill:'fuel',shield:'shield',drift:'drift',heal:'part',armor:'brick',mines:'sweep',empwreck:'perk',rail:'target',start:'box',slip:'wind',luck:'luck',crown:'crown',tank:'shield',glass:'gem'};
const ic=(k,c)=>`<svg viewBox="0 0 24 24" aria-hidden="true"${c?` class="${c}"`:''}><path fill-rule="evenodd" d="${I[k]||I.brick}"/></svg>`;
const SECS=[['cars','car','Cars'],['parts','part','Parts'],['paint','paint','Paint'],['perks','perk','Perks'],['driver','driver','Driver'],['team','team','Team']];
const quest=r=>clean((QUESTS.find(q=>q.id===r.quest)||{}).name||'');
function need(r,cost){if(!r)return'';const st=totStars();if(r.pack!=null)return'Find Brick Pack '+(r.pack+1)+' in the city';if(r.flag)return r.flag==='SKYCUP'?'Win the Sky Cup':'Beat '+PD[r.flag].full;if(r.quest)return'Finish the job “'+quest(r)+'”';if(r.stars&&st<r.stars)return`Win ${r.stars} stars, you have ${st}`;return''}
const short=c=>season().cr<c?`You need ${num(c-season().cr)} more studs`:'';
const fx=m=>Object.entries(m||{}).map(([k,v])=>`${HK[k].toLowerCase()} ${v>1?'+':'−'}${Math.abs(Math.round((v-1)*100))}%`).join(', ');
const tab=(t,pk)=>{if(GB.tab!==t||!!R2.pk!==!!pk){GB.tab=t;R2.pk=pk?1:0;if(pk&&GPK_.pk==null)GPK_.pk=R2_slot();gbRender()}};
const press=s=>{const b=hid(s);if(b&&!b.disabled){b.click();return true}return false};
const CH={parts:[['nose','Nose'],['wing','Wings'],['rear','Rear'],['side','Sides'],['roof','Roof'],['up','Upgrades'],['horn','Horn'],['bricks','Bricks']],paint:[['a','Body'],['b','Second'],['c','Trim'],['pat','Pattern'],['fin','Finish'],['num','Number'],['glow','Glow'],['trail','Trail']],driver:[['pre','People'],['h','Face'],['x','Hair'],['t','Top'],['l','Legs'],['c','Colour']],team:[['team','Team'],['eng','Workshop']]};
function chips(){if(W.sec==='cars')return G9C_TY.map(([k,,n])=>{const L=G9C_list(k);return[k,{car:'Street',off:'Off-road',boat:'Water'}[k],k===W.chip.cars?L.own+'/'+L.all:'']});if(W.sec==='perks'){const n=perkSlots(),e=perkEq0();return[0,1,2].map(i=>[String(i),i<n?(e[i]?PERKS.find(p=>p.id===e[i]).name:'Free slot'):'Level '+(i===1?8:16),'',i>=n])}return CH[W.sec]}
function tabFor(){const c=W.chip[W.sec];if(W.sec==='cars'){G9C.type=c;GAR_.pv=c==='off'?'4x4':c;return['veh',0]}if(W.sec==='perks')return['veh',1];if(W.sec==='parts')return[c==='horn'?'horn':c==='up'?'veh':'parts',0];if(W.sec==='paint')return['paint',0];if(W.sec==='driver')return['driver',0];return['parts',0]}
const TN={c:'Neat',r:'Cool',e:'Awesome',l:'Super'};
function cards(){const c=W.chip[W.sec],out=[],add=o=>out.push(o),d=GB.d;
 if(W.sec==='cars'){const{A}=G9C_list(c),eq=G9C_eq(c);if(c==='car')add({k:'new',t:'Build your own',s:'from a bare chassis',i:'plus',go:()=>{const b=hid('.gnbGo');if(b)b.click()}});
  for(const e of A){const S=e.S,cost=!e.own&&S.req&&S.req.cost,lk=!e.own&&!cost?need(S.req):'';add({k:S.id,t:clean(G9C_name(S,c)),s:S.id===eq?'You drive it':cost?num(cost):lk?'':TN[S.tier],on:S.id===eq,car:[S.id,c],tc:GAR_TIER[S.tier][1],fav:e.fav,cost,lk,
   go:()=>{W.pop=1;G9C_equip(S,c)},buy:()=>{const s=season();if(GAR_owned(S)||s.cr<cost)return;s.cr-=cost;saveSeason(s);const G=GAR_get();G.own.push(S.id);GAR_put(G);G9C_equip(S,c)},see:()=>carSee(S,c,lk),aft:()=>{const f=c==='off'?'4x4':c;return vals({set:S,form:f,d:c==='car'?Object.assign({},d,{bricks:G9C_bricks(S,'car')}):d})}})}}
 else if(W.sec==='parts'){const P=GB_PARTS[c];
  if(P)for(const[id,nm,req,mod]of P){const own=gbReq(req,id),lk=own?'':need(req),cost=!own&&!lk&&req.cost,cur=P.find(x=>x[0]===(d.parts||{})[c])||P[0],mul={};for(const k in HK)mul[k]=(mod[k]||1)/((cur[3]||{})[k]||1);
    add({k:id,t:nm,s:cost?num(cost):lk?'':fx(mod)||(id==='none'?'as built':'for looks'),on:(d.parts||{})[c]===id||(id==='none'&&!(d.parts||{})[c]),kit:id==='none'?'':id,i:'minus',cost,lk,go:()=>{W.kick=c;press(`[data-cat="${c}"][data-id="${id}"]`)},see:()=>kitSee(c,id,lk),aft:()=>vals({mul})})}
  else if(c==='up'){const u=GAR_ups();for(const[k,n,s,sn]of GAR_UP){const l=u[k],cost=l<3?GAR_UPC[l]:0,mul={};mul[s]=GAR_upMul({[k]:l+1},s)/GAR_upMul({[k]:l},s);add({k,t:n[0]+n.slice(1).toLowerCase(),s:l<3?num(cost):'Full',pip:[l,3],on:l>=3,i:{sp:'wind',ex:'fuel',wh:'target',bo:'perk'}[k],cost,go:()=>{},buy:()=>{W.snap=1;press(`[data-gup="${k}"]`)},see:()=>{},aft:()=>vals({mul})})}}
  else if(c==='horn')for(const[id,nm,req]of GB_HORNS){const own=gbReq(req,'horn_'+id),lk=own?'':need(req),cost=!own&&!lk&&req.cost;add({k:id,t:nm,s:cost?num(cost):lk?'':d.horn===id?'On your car':'Tap to hear',on:d.horn===id,i:'horn',cost,lk,go:()=>{press(`[data-horn="${id}"]`);draw()}})}
  else add({k:'ed',t:'Open the brick table',s:GB_list().length+' of '+GB_MAX+' bricks',i:'brick',wide:1,go:()=>GB_enter()},add({k:'gd',t:'Watch it being built',s:'step by step',i:'guide',wide:1,go:()=>SB_open('rides')}))}
 else if(W.sec==='paint'){if(['a','b','c','glow','trail'].includes(c))for(const v of(c==='glow'||c==='trail'?GB_NEON:GB_COLS)){const b=hid(`[data-k="${c}"][data-v="${v}"]`),lk=b&&b.disabled?`Win 25 stars, you have ${totStars()}`:'';add({k:v,sw:v,t:CN[v]||v,on:d[c]===v,lk,go:()=>{W.coat=1;press(`[data-k="${c}"][data-v="${v}"]`)}})}
  else if(c==='pat')for(const[id,nm,req]of GB_PATS){const own=gbReq(req,'pat_'+id),lk=own?'':need(req),cost=!own&&!lk&&req.cost;add({k:id,t:clean(nm),s:cost?num(cost):'',on:d.pat===id,img:R2_patTh(id),cost,lk,go:()=>{W.coat=1;press(`[data-pat="${id}"]`)}})}
  else if(c==='fin'){for(const[k,,n]of R2_FN)add({k,t:n[0]+n.slice(1).toLowerCase(),on:R2_fin()===k,fin:k,go:()=>{W.coat=1;GP_save('fin',k);snd('pick');gbRender()}});add({k:'stock',t:'Factory look',s:'own bricks and paint go',i:'reset',ask:'Reset everything on this car',go:()=>{},buy:()=>$('#gbStock').click()})}
  else{add({k:'m',t:'One down',i:'minus',go:()=>press('[data-num="-1"]')});add({k:'n',t:'Number '+d.num,big:d.num,on:1,go:()=>{}});add({k:'p',t:'One up',i:'plus',go:()=>press('[data-num="1"]')})}}
 else if(W.sec==='perks'){const e=perkEq0(),auto=(CR_LOAD[form()]||{}).perk;for(const p of PERKS){const own=perkUnlocked(p),i=e.indexOf(p.id);add({k:p.id,t:p.name,s:own?(i>=0?'In slot '+(i+1):p.id===auto?'Comes with this car':''):'',d:p.d,on:i>=0,i:PI[p.id]||'perk',lk:own?'':cap(clean(perkReq(p))),go:()=>press(`[data-gpk="${p.id}"]`)})}}
 else if(W.sec==='driver'){if(c==='pre')GAR_PRE.forEach(([n,F],i)=>{const b=hid(`[data-gpre="${i}"]`);if(b)add({k:n,t:n,on:b.classList.contains('on'),img:GB_portrait(F),lk:b.disabled?figNeed(F):'',go:()=>press(`[data-gpre="${i}"]`)})});
  else B().querySelectorAll(`[data-fc="${c}"]`).forEach(b=>{const v=b.dataset.fv,s=c==='l'||c==='c';add({k:v,t:clean(b.querySelector('b').textContent),on:b.classList.contains('on'),sw:s?v:'',fig:s?null:[c,v],lk:b.disabled?figTxt((b.querySelector('small')||{}).textContent):'',go:()=>press(`[data-fc="${c}"][data-fv="${v}"]`)})})}
 else if(c==='team')TEAMS.forEach((t,i)=>{const own=garOwned().includes(t.id),can=t.cost&&!own&&t.unlock<=medalPts(),lock=teamLocked(t)&&!can;add({k:t.id,t:t.name,s:can?num(t.cost):'',d:t.desc,on:i===teamIdx,duo:[t.a,t.b,t.c],cost:can?t.cost:0,lk:lock?(t.own?(t.own==='SKYCUP'?'Win the Sky Cup':'Beat '+PD[t.own].full):`Win ${t.unlock} medal points, you have ${medalPts()}`):'',go:()=>teamGo(i),buy:()=>{const s=season();if(s.cr<t.cost||own)return;s.cr-=t.cost;saveSeason(s);const o=garOwned();o.push(t.id);store.set('mho_garage',o);teamGo(i)},aft:()=>vals({team:t})})});
 else UPG.forEach(u=>{const lv=season().up[u.k]||0,cost=UPC[lv],ns=UPS[lv]||0,lk=lv<5&&totStars()<ns?`Win ${ns} stars, you have ${totStars()}`:'',k={eng:'top',thr:'acc',han:'han',arm:'hull'}[u.k],s={eng:.03,thr:.06,han:.04,arm:.1}[u.k];add({k:u.k,t:u.name,s:lv>=5?'Full':lk?'':num(cost),d:u.fx.replace('acceleration','boost').replace('top speed','speed')+' a step',pip:[lv,5],on:lv>=5,i:{eng:'part',thr:'perk',han:'drift',arm:'shield'}[u.k],cost:lk?0:cost||0,lk,go:()=>{},buy:()=>{const S=season();if(S.cr<cost||lv>=5||totStars()<ns)return;S.cr-=cost;S.up[u.k]=lv+1;saveSeason(S);snd('brick');W.kick='nose';run('snap');draw()},aft:()=>vals({mul:{[k]:(1+s*(lv+1))/(1+s*lv)}})})});
 return out}
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const figTxt=t=>{t=clean(t);const m=/^(\d+)/.exec(t);return m?`Win ${m[1]} stars, you have ${totStars()}`:/^find/.test(t)?cap(t)+' in the city':cap(t)};
function figNeed(F){for(const k in F)if(!GB_figOk(k,F[k])){const L=GB_FIG[k]||[],r=L.find(x=>x[0]===F[k]);return r&&r[2]?figTxt(gbReqTxt(r[2])):'Unlock its parts first'}return''}
function teamGo(i){teamIdx=i;store.set('mho_team',i);snd('pick');gbRender()}
const CN={'#e01e2b':'Red','#ff7a1c':'Orange','#ffd12c':'Yellow','#36d17a':'Green','#22c5e4':'Sky','#2f7bff':'Blue','#8c55ff':'Purple','#ff2d95':'Pink','#ffffff':'White','#9aa3b0':'Grey','#2a2f38':'Slate','#111111':'Black','#f5c20c':'Gold','#d8dde4':'Silver','#22e4ff':'Ice','#5dffb0':'Mint','#c46bff':'Violet','#ff5a2d':'Ember'};

/* ---------- moments ---------- */
const host=()=>{const u=GB.mesh&&GB.mesh.userData;return u&&(u.carG||u.m)};
function run(k,at){W.ev={k,t0:performance.now(),hit:0,at:at||null}}
function dressNow(){if(GB.mesh)dress(GB.mesh,1)}
function endWipe(){RUN.value=1;if(W.wipe){GB.sc.remove(W.wipe);W.wipe=null}}
const FIT={nose:[0,.32,-1,.62,'z'],wing:[0,.52,.12,1.5,'x'],rear:[0,.62,.86,.6,'x'],side:[0,.3,0,1.16,'x'],roof:[0,1,.05,.4,'x']};
function kitMake(cat,id,grey){const g=new THREE.Group(),d=GB.d,hue=GP_rank(GB_list())[0]||d.a,G=new THREE.Group();try{kitParts(id,G,kitMat(hue),kitMat('#d8dde4'),kitMat('#2a2f38'),{glow:d.glow,a:d.a,b:d.b,c:d.c})}catch(e){return null}if(!G.children.length)return null;
 if(grey)G.traverse(o=>{if(o.isMesh)o.material=kitMat('#a7a49c')});const bb=new THREE.Box3().setFromObject(G),s=bb.getSize(new THREE.Vector3()),c=bb.getCenter(new THREE.Vector3()),box=carBox(),z=box.getSize(new THREE.Vector3()),m=box.getCenter(new THREE.Vector3()),f=FIT[cat];
 const k=Math.min(z.x*f[3]/Math.max(.2,s.x),cat==='nose'?1.5/Math.max(.2,s.z):cat==='roof'?1.5/Math.max(.2,s.z,s.y):2.6/Math.max(.2,s.z),1);G.scale.setScalar(k);if(cat==='side'){const e=Math.min(z.z*.55/Math.max(.2,s.z),z.y*.42/Math.max(.2,s.y),1);G.scale.set(z.x*1.1/Math.max(.2,s.x),e,e)}G.position.copy(c).multiply(G.scale).negate();g.add(G);
 g.position.set(m.x,box.min.y+z.y*f[1]+(cat==='roof'?s.y*k/2-.02:0),cat==='nose'?box.min.z-s.z*k*.32:cat==='rear'?box.max.z-s.z*k*.25:m.z+z.z*f[2]);G.traverse(o=>{o.castShadow=true;o.userData.gbG=1});g.userData.cat=cat;g.userData.home=g.position.clone();return g}
const KM=new Map();function kitMat(c){if(!KM.has(c)){const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:.8,clearcoatRoughness:.1});m.onBeforeCompile=s=>skin(s,{side:0,k:ONE});m.customProgramCacheKey=()=>'wsk';KM.set(c,m)}return KM.get(c)}
function whole(f){const sw=[];if(BA.on){for(const o of BA.hid)if(!o.visible){o.visible=true;sw.push([o,false])}for(const d of BA.G)if(d.g.visible){d.g.visible=false;sw.push([d.g,true])}}try{return f()}finally{for(const[o,v]of sw)o.visible=v}}
const carBox=()=>whole(carBox0);
function carBox0(){const b=new THREE.Box3(),m=GB.mesh;if(!m)return b.set(V3(-2,0,-3),V3(2,2,3));const r=m.rotation.y,y=m.position.y;m.rotation.y=0;m.position.y=0;m.updateMatrixWorld(true);const t=new THREE.Box3();m.traverseVisible(o=>{if(!o.isMesh||!o.userData.gb||o.userData.gbG)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b.union(t.copy(g.boundingBox).applyMatrix4(o.matrixWorld))});m.rotation.y=r;m.position.y=y;m.updateMatrixWorld(true);if(b.isEmpty())b.set(V3(-2,-.3,-3.2),V3(2,2.2,3.2));return b}
function kits(){for(const g of W.kits)g.parent&&g.parent.remove(g);W.kits=[];if(!GB.mesh||form()!=='car'||W.pv)return;const p=GB.d.parts||{};for(const c in FIT)if(p[c]&&p[c]!=='none'){const g=kitMake(c,p[c]);if(g){GB.mesh.add(g);W.kits.push(g)}}}
function clearSee(){if(!W.pv)return;const{g,hid}=W.pv;g.parent&&g.parent.remove(g);for(const o of hid)o.visible=true;W.pv=null}
const GREY=new THREE.MeshPhysicalMaterial({color:'#9d9a93',roughness:.42,clearcoat:.4,clearcoatRoughness:.25});
function carSee(S,f,lk){clearSee();const need=LD_probe(()=>G9C_bricks(S,f)),go=()=>{if(!on()||W.sel!==S.id||!GB.mesh)return;try{BA_stop()}catch(e){}clearSee();const h=host(),g=new THREE.Group(),hidL=[];g.userData.m=g;GB_attach(g,G9C_bricks(S,f),null,false,false);g.traverse(o=>{if(o.isMesh){if(lk)o.material=GREY;o.castShadow=true}});if(!lk)dress(g,1);
  for(const o of h.children.slice())if(o.visible){o.visible=false;hidL.push(o)}for(const k of W.kits)if(k.visible){k.visible=false;hidL.push(k)}h.add(g);W.pv={g,hid:hidL};W.fit=null;run('pop')};
 if(need.length)LD_need(need).then(go);else go()}
function kitSee(c,id,lk){clearSee();const g=kitMake(c,id,!!lk);if(!g)return;const hidL=W.kits.filter(k=>k.userData.cat===c);hidL.forEach(k=>k.visible=false);g.userData.float=1;GB.mesh.add(g);W.pv={g,hid:hidL,float:1}}
// new bricks of an upgrade fall into place one after the other
function brickSnap(old){const t=gbTeam(TEAMS[teamIdx],GB.d),L=(t&&t.gbB)||[],k=b=>b.t+'|'+b.x+'|'+b.z+'|'+b.y+'|'+b.r+'|'+b.c,S=new Set(old),add=L.filter(b=>!S.has(k(b)));if(!add.length||W.still)return;const h=host(),U=GB.mesh.userData,keep=new THREE.Group(),drop=new THREE.Group();keep.userData.m=keep;drop.userData.m=drop;
 GB_attach(keep,L.filter(b=>S.has(k(b))),GB_figGet(),false,false);GB_attach(drop,add,null,false,false);dress(keep,1);dress(drop,1);const hd=(U.gbM||[]).filter(o=>o.visible);hd.forEach(o=>o.visible=false);h.add(keep,drop);W.drop={keep,drop,hd};run('snap')}
const listKeys=()=>{const t=gbTeam(TEAMS[teamIdx],GB.d);return((t&&t.gbB)||[]).map(b=>b.t+'|'+b.x+'|'+b.z+'|'+b.y+'|'+b.r+'|'+b.c)};
function endDrop(){if(!W.drop)return;const{keep,drop,hd}=W.drop;for(const g of[keep,drop])g.parent&&g.parent.remove(g);hd.forEach(o=>o.visible=true);W.drop=null}
const SV=Array.from({length:26},(_,i)=>{const r=mul(i+3),a=r()*6.28;return[Math.cos(a)*(3+r()*4),2.4+r()*4.4,Math.sin(a)*(3+r()*4),r()*6]}),Q=new THREE.Object3D(),AT=new THREE.Vector3();
function moment(now){const E=W.ev;W.shake=W.dip=0;W.L.flash.intensity=0;if(!E){W.sp.visible=false;return}const t=(now-E.t0)/1000,T0=W.still?0:.3;
 if(E.k==='wipe'){const k=W.still?1:Math.min(1,t/.95);RUN.value=k;if(k>=1){endWipe();W.ev=null}else{GB.r.shadowMap.needsUpdate=true;if(((t*9)|0)!==E.hit){E.hit=(t*9)|0;if(E.hit%2)snd('pick')}}return}
 if(E.k==='pop'){if(t>.34){W.ev=null;if(W.pv&&!W.pv.float)W.pv.g.scale.setScalar(1);return}const k=t/.34,s=1-.12*Math.pow(1-k,2)*Math.cos(k*7);if(W.pv&&!W.pv.float&&!W.still)W.pv.g.scale.setScalar(s);return}
 // snap: comes in fast, sits, one small shake, sparks
 const u=Math.min(1,t/T0||1),e=1-u*u*u,g=W.drop?W.drop.drop:E.g;if(g){const h=g.userData.home,o=E.off||[0,1.7,0];g.position.set((h?h.x:0)+o[0]*e,(h?h.y:0)+o[1]*e,(h?h.z:0)+o[2]*e)}
 if(u<1)return;if(!E.hit){E.hit=1;snd('brick')}const s=t-T0;if(s>.85){endDrop();W.sp.visible=false;W.ev=null;return}
 if(W.still)return;W.shake=Math.exp(-s*16)*Math.sin(s*70)*.085;W.dip=.05*Math.sin(Math.min(1,s/.2)*Math.PI);
 AT.set(0,1.2,0);if(g){const b=new THREE.Box3().setFromObject(g);if(!b.isEmpty()){b.getCenter(AT);AT.y=Math.max(b.max.y,1.5)}}W.L.flash.position.copy(AT).y+=1.3;W.L.flash.intensity=70*Math.exp(-s*9);W.sp.visible=true;
 SV.forEach((v,i)=>{Q.position.set(AT.x+v[0]*s,AT.y+v[1]*s-6*s*s,AT.z+v[2]*s);Q.rotation.set(v[3]+s*9,v[3]*2,s*6);Q.scale.setScalar(Math.max(0,1-s/.7));Q.updateMatrix();W.sp.setMatrixAt(i,Q.matrix)});W.sp.instanceMatrix.needsUpdate=true}

/* ---------- camera and loop ---------- */
let t0=0;const CT=new THREE.Vector3(0,1,0),CD={d:14};
function frame(){const now=performance.now(),dt=Math.min(.05,t0?(now-t0)/1000:.016);t0=now;const cv=$('#gbC'),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||!GB.mesh)return;const C=GB.cam;
 if(cv.width!==Math.round(w*DPR2())||cv.height!==Math.round(h*DPR2())){GB.r.setPixelRatio(DPR2());GB.r.setSize(w,h,false);W.area=null}
 try{BA_step();GS_step(dt)}catch(e){}
 const drv=W.sec==='driver',y=-(W.gy==null?.33:-W.gy);W.room.position.y=0;const lift=W.H-(W.gy==null?-.33:W.gy);if(GB.drag==null&&!W.still&&!drv)GB.rot+=dt*.22;
 GB.mesh.position.y=lift;moment(now);GB.mesh.position.y=lift-W.dip;
 GB.mesh.rotation.y=GB.rot;W.table.rotation.y=GB.rot;if(W.wipe){W.wipe.position.copy(GB.mesh.position);W.wipe.rotation.copy(GB.mesh.rotation);W.wipe.visible=true}
 if(W.pv&&W.pv.float){const g=W.pv.g,H=g.userData.home,k=.42+.08*Math.sin(now/420);g.position.set(H.x*(1+k*.5),H.y+k,H.z*(1+k*.18))}
 if(GB_.stand){GB_.stand.position.set(1.9,0,3.7);GB_.stand.rotation.y=Math.PI+.12;GB_.stand.scale.setScalar(2.35);GB_.stand.traverse(o=>{if(o.isMesh)o.castShadow=true})}
 if(!W.fit)W.fit=whole(fit);if(!W.area)W.area=area(w,h);const A=W.area,vf=C.fov*Math.PI/360,tv=Math.tan(vf)*(A.b-A.t)/h,th=Math.tan(vf)*(w/h)*(A.r-A.l)/w,z=GZ.k.s||1,F=W.fit;
 const D=drv?Math.max(1.75/tv,1.9/th):Math.max((F.h*.62+1.15)/tv,F.r/th)*(w>h*1.5?1.16:1.02),k=1-Math.exp(-dt*6);CT.lerp(AT.set(drv?1.15:0,drv?1.75:W.H+F.h*.46,drv?3.2:0),W.cut?1:k);CD.d+=(D/z-CD.d)*(W.cut?1:k);W.cut=0;
 C.aspect=w/h;C.zoom=1;C.position.set(CT.x,CT.y+Math.sin(W.pit)*CD.d+(W.shake||0),CT.z+Math.cos(W.pit)*CD.d);C.lookAt(CT.x+(W.shake||0)*.4,CT.y,CT.z);C.setViewOffset(w,h,Math.round(w/2-(A.l+A.r)/2),Math.round(h/2-(A.t+A.b)/2),w,h);C.updateProjectionMatrix();C.updateMatrixWorld();
 GB.mesh.updateMatrixWorld(true);U.inv.value.copy(GB.mesh.matrixWorld).invert();W.right.visible=W.left.visible=true;GB.r.shadowMap.needsUpdate=true;GB.r.render(GB.sc,C);W.n=(W.n||0)+1}
function fit(){let b;if(W.pv&&!W.pv.float){const g=W.pv.g,r=GB.mesh.rotation.y;GB.mesh.rotation.y=0;GB.mesh.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(g);GB.mesh.rotation.y=r;b.translate(V3(0,-GB.mesh.position.y,0))}else if(form()!=='car'){const r=GB.mesh.rotation.y;GB.mesh.rotation.y=0;GB.mesh.updateMatrixWorld(true);b=new THREE.Box3();const v=GB.mesh.userData.gbV||{};for(const k in v)if(v[k].visible)b.expandByObject(v[k]);GB.mesh.rotation.y=r;if(b.isEmpty())b=carBox();else b.translate(V3(0,-GB.mesh.position.y,0))}else b=carBox();
 const s=b.getSize(new THREE.Vector3());W.gy=b.min.y;W.dark.scale.set(s.x*1.02,s.z*1.0,1);W.dark.position.set((b.min.x+b.max.x)/2,.392,(b.min.z+b.max.z)/2);return{r:clamp(Math.hypot(Math.max(Math.abs(b.min.x),b.max.x),Math.max(Math.abs(b.min.z),b.max.z))*.93,2.6,9),h:clamp(s.y,1.4,6)}}
function area(w,h){const p=$('#wsP'),r=p.getBoundingClientRect(),c=$('#gbC').getBoundingClientRect(),wide=innerWidth>innerHeight;return wide?{l:0,r:r.left-c.left,t:60,b:h-76}:{l:0,r:w,t:46,b:h-54}}
gbLoop=(f=>function(){if(!on()||!W.dom)return f.apply(this,arguments);if(!GS.on)GS_build();try{if(!W.room){room()}light(1);if(W.cls!==1){W.cls=1;$('#gbx').classList.add('ws');W.area=null;W.cut=1;if(GZ.el)GZ.el.style.display='none'}frame()}catch(e){if(!W.er){W.er=1;console.error('ws',e)}}GB.raf=requestAnimationFrame(gbLoop)})(gbLoop);
// brick editor and guide keep the plain studio: their camera goes all the way round, walls would hide the bricks; the car stands still and straight
const plain=()=>{endWipe();endDrop();clearSee();W.ev=null;for(const g of W.kits)g.parent&&g.parent.remove(g);W.kits=[];if(W.L)W.L.flash.intensity=0;if(W.sp)W.sp.visible=false;if(GB.mesh){GB.mesh.position.y=0;GB.mesh.rotation.y=0}if(GB.cam&&GB.cam.view)GB.cam.clearViewOffset();W.cls=0;$('#gbx').classList.remove('ws');if(W.room&&W.room.visible)light(0)};
GB_enter=(f=>function(){if(!on()||!W.dom)return f.apply(this,arguments);const a=arguments;if(LDL.wait.size){W.hold=1;note('Fetching the bricks');Promise.all([...LDL.wait.values()].map(w=>w.p)).then(()=>{if(on())GB_enter(...a);W.hold=0});return}W.hold=0;plain();R2.area=null;return f.apply(this,a)})(GB_enter);
SB_open=(f=>function(){if(on())plain();return f.apply(this,arguments)})(SB_open);
for(const n of['GB_exit','SB_close']){const f=n==='GB_exit'?GB_exit:SB_close,g=function(){const r=f.apply(this,arguments);if(on()){W.cut=1;W.fit=null;setTimeout(()=>{if(on())sec({rides:'cars',paint:'paint',perks:'perks',driver:'driver',build:'parts'}[n==='GB_exit'&&!W.stay?R2_cur()[0]:'']||W.sec);W.stay=0},0)}return r};if(n==='GB_exit')GB_exit=g;else SB_close=g}
gbRender=(f=>function(){if(!W.dom||!on())return f.apply(this,arguments);const paint=W.coat&&!W.still,old=GB.mesh;endDrop();clearSee();if(paint)endWipe();const r=f.apply(this,arguments);if(!GB.mesh)return r;
 for(const im of B().querySelectorAll('#g9Col img[data-k]'))im.removeAttribute('data-k'); // the old list must not draw 150 hidden pictures
 dressNow();W.fit=null;kits();
 if(paint&&old&&old!==GB.mesh){dress(old,-1);W.wipe=old;RUN.value=0;GB.sc.add(old);run('wipe')}
 else if(W.kick&&W.kits.length){const g=W.kits.find(k=>k.userData.cat===W.kick);if(g){run('snap');W.ev.g=g;W.ev.off={nose:[0,.3,-2.4],rear:[0,.5,2.4],wing:[0,1.9,0],side:[0,1.6,0],roof:[0,2,0]}[W.kick]}}
 else if(W.kick)snd('brick');
 if(W.snap&&W.keys)brickSnap(W.keys);W.coat=W.kick=W.snap=0;W.keys=null;draw();return r})(gbRender);

/* ---------- page ---------- */
function dom(){const X=$('#gbx'),d=document.createElement('div');d.id='wsG';d.innerHTML=`<header><button data-w="back" aria-label="Leave the workshop without saving">${ic('back')}</button><div><h2 id="wsN"></h2><p id="wsL"></p></div><b id="wsC" aria-label="studs"></b></header>
 <div id="wsZ"><button data-w="zi" aria-label="Closer">${ic('plus')}</button><button data-w="zo" aria-label="Further away">${ic('minus')}</button></div><div id="wsS" role="group" aria-label="What the car can do"></div>
 <section id="wsP"><div id="wsT"></div><div id="wsK"></div><div id="wsA"></div><nav id="wsV">${SECS.map(([k,i,n])=>`<button data-sec="${k}">${ic(i)}<span>${n}</span></button>`).join('')}</nav></section><div id="wsM" role="status"></div>`;X.appendChild(d);
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);d.addEventListener('click',tap);d.addEventListener('pointerdown',e=>e.stopPropagation());
 $('#wsK').addEventListener('scroll',()=>pump(),{passive:true});
 const c=$('#gbC');let py=null;c.addEventListener('pointerdown',e=>{py=e.clientY});c.addEventListener('pointermove',e=>{if(py!=null&&on()&&GZ.ptr.size<2){W.pit=clamp(W.pit+(e.clientY-py)*.005,.05,.85);py=e.clientY}});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{py=null;GB.drag=null});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&on()&&W.dom&&$('#gbx').classList.contains('ws')){e.preventDefault();e.stopImmediatePropagation();if(W.all){W.all=false;draw()}else if(W.sel){pickOff()}else $('#gbBack').click()}},true);addEventListener('resize',()=>{W.area=null});W.dom=1}
function pickOff(){W.sel=null;W.cost=null;clearSee();W.fit=null;kits();draw()}
function sec(s){W.sec=s;W.sel=null;W.base=null;W.all=false;clearSee();const[t,pk]=tabFor();GB.tab=t;R2.pk=pk;if(pk&&GPK_.pk==null)GPK_.pk=R2_slot();if(pk)W.chip.perks=String(GPK_.pk);W.fresh=1;gbRender()}
let L=[];
function draw(){if(!W.dom||!on())return;L=cards();const c=W.chip[W.sec],K=$('#wsK'),X=$('#wsG'),sx=K.scrollLeft,sy=K.scrollTop,nm=clean(FB.s?'':G9C_name(GAR_frm2(form()),form()==='4x4'?'off':form()));
 X.className='s-'+W.sec+' c-'+c+(W.all?' all':'');$('#wsN').textContent=nm;const n=GB_list().length;$('#wsL').textContent=form()==='car'?`${n} bricks, ${R1_weight(n).toLowerCase()}`:(CR_LOAD[form()].k||'');$('#wsC').innerHTML=`<i></i>${num(season().cr)}`;
 $('#wsV').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sec===W.sec));
 const ctl=W.sec==='cars'?`<button data-w="all" class="ph">${W.all?'Close':'See all'}</button><button data-w="sort">${{rar:'Best first',az:'A to Z',new:'Newest'}[G9C.sort]}</button><button data-w="filt">${{all:'All',own:'Owned',fav:'Favourites',rac:'Racers'}[G9C.filt]}</button>`:'';
 $('#wsT').innerHTML=chips().map(([k,n,s,dis])=>`<button data-chip="${k}" aria-pressed="${k===c}" ${dis?'disabled':''}>${dis?ic('lock'):''}${esc(n)}${s?`<small>${s}</small>`:''}</button>`).join('')+ctl;
 K.innerHTML=L.map((o,i)=>{return`<button data-i="${i}" class="wsC${o.sw?' sw':''}${o.wide?' wide':''}${o.lk?' lk':''}${o.k===W.sel?' sel':''}" aria-pressed="${!!o.on}" aria-label="${esc(o.t+(o.lk?', locked: '+o.lk:o.cost?', '+num(o.cost)+' studs':o.on?', chosen':''))}">${pic(o)}${o.on?ic('check','ok'):''}${o.lk?ic('lock','lo'):''}${o.fav?ic('star','fa'):''}<b>${esc(o.t)}</b>${o.pip?`<span class="pip">${Array.from({length:o.pip[1]},(_,j)=>`<i class="${j<o.pip[0]?'on':''}"></i>`).join('')}</span>`:''}${o.s?`<small class="${o.cost?'pr':''}">${esc(o.s)}</small>`:''}</button>`}).join('')||'<p class="none">Nothing here yet. Tap the star of a car to keep it here.</p>';
 if(W.fresh){W.fresh=0;K.scrollLeft=K.scrollTop=0;const e=K.querySelector('[aria-pressed=true]');if(e){K.scrollLeft=Math.max(0,e.offsetLeft-K.clientWidth/2+e.offsetWidth/2);K.scrollTop=Math.max(0,e.offsetTop-K.clientHeight/2+e.offsetHeight/2)}}else{K.scrollLeft=sx;K.scrollTop=sy}
 act();bars();pump()}
const FS={gloss:'linear-gradient(135deg,#fff 6%,#e2342c 22%,#b3130f 60%,#ff8a7a 78%,#a50f0c)',matte:'#b8322c',metal:'linear-gradient(135deg,#8b1d1a,#e98078 40%,#7d1512 60%,#d4554d)',chrome:'linear-gradient(180deg,#f6fbff,#8fa3b5 46%,#2b323b 52%,#c5d2de)',pearl:'linear-gradient(135deg,#ffd6e8,#c86bff 40%,#5fc7ff 70%,#fff)'};
function pic(o){const s=o.car?`<img alt="" data-car="${o.car.join('|')}">`:o.kit?`<img alt="" data-kit="${o.kit}">`:o.fig?`<img alt="" class="po" data-fig="${o.fig.join('|')}">`:o.img?`<img alt="" class="${W.sec==='driver'?'po':''}" src="${o.img}">`:o.sw?`<i style="background:${o.sw}"></i>`:o.fin?`<i class="fi" style="background:${FS[o.fin]}"></i>`:o.duo?`<i class="duo" style="background:linear-gradient(115deg,${o.duo[0]} 55%,${o.duo[1]} 55% 82%,${o.duo[2]} 82%)"></i>`:o.big!=null?`<em>${o.big}</em>`:ic(o.i||'brick','big');return`<span class="im"${o.tc?` style="--tc:${o.tc}"`:''}>${s}</span>`}
function act(){const o=L.find(x=>x.k===W.sel),A=$('#wsA');let h='';
 if(o&&o.lk)h=`<p class="msg">${ic('lock')}<span><b>${esc(o.t)}</b>${esc(o.lk)}</span></p>`;
 else if(o&&(o.cost||o.ask)){const s=o.cost?short(o.cost):'';h=s?`<p class="msg"><i class="stud"></i><span><b>${esc(o.t)}</b>${s}</span></p>`:`<button class="buy" data-w="buy">${o.ask?ic('reset')+`<span>${esc(o.ask)}</span>`:`<span>Buy ${esc(o.t)}</span><b><i class="stud"></i>${num(o.cost)}</b>`}</button>`}
 else if(W.sec==='cars'){const c=W.chip.cars,id=G9C_eq(c),fav=(GAR_get().fav||[]).includes(id+'|'+c);h=`<button data-w="edit">${ic('brick')}<span>Build</span></button><button data-w="guide">${ic('guide')}<span>Guide</span></button><button data-w="fav" aria-pressed="${fav}" aria-label="Favourite">${ic('star')}</button>`}
 else{const q=o||L.find(x=>x.on);let t='',b='';if(W.sec==='perks'){const Lv=carStat().lvl;t=q&&q.d||'Pick a slot, then a perk.';b=q?q.t:'Driver level '+Lv}else if(W.sec==='driver'){const F=flags(),nf=RIVAL_EV.filter(e=>F[e.p]).length;b='Driver level '+carStat().lvl;t=`${nf} of 8 flags won, class ${GPK_cls(carStat().lvl)}`}else if(W.sec==='paint'){b=q?q.t:'Your colour';t='Also on your off-road car and boat'}else if(q){b=q.t;t=q.d||(q.s&&!/^[\d,]+$/.test(q.s)?q.s:'')}else{b='Tap to try';t='The bars show what changes'}h=`<p class="msg"><span><b>${esc(b)}</b>${esc(t)}</span></p>`}
 A.innerHTML=h+`<button class="go" data-w="go">${ic('go')}<span>Drive</span></button>`}
function bars(){const S=$('#wsS');let a=vals(),b=null;const o=L.find(x=>x.k===W.sel);if(o&&!o.on&&o.aft)b=o.aft();else if(W.base){b=a;a=W.base}const p=v=>clamp((v-80)/60,.03,1)*100;
 S.innerHTML=Object.keys(HK).map(k=>{const x=a[k],y=b?b[k]:x,d=y-x;return`<div class="${d>0?'up':d<0?'dn':''}"><span>${HK[k]}</span><i><u style="width:${p(Math.min(x,y))}%"></u><s style="left:${p(Math.min(x,y))}%;width:${Math.abs(p(y)-p(x))}%"></s></i><b>${y}</b><em>${d?(d>0?'+':'−')+Math.abs(d):''}</em></div>`}).join('')}
function tap(e){const b=e.target.closest('button');if(!b||b.disabled)return;e.stopPropagation();const D=b.dataset;
 if(D.sec){snd('pick');if(D.sec!==W.sec)sec(D.sec);return}
 if(D.chip!=null){snd('pick');if(W.sec==='perks')GPK_.pk=+D.chip;W.chip[W.sec]=D.chip;sec(W.sec);return}
 if(D.i!=null){const o=L[+D.i];if(!o)return;const stay=o.k!==W.sel;W.base=vals();
  if(o.lk){W.sel=stay?o.k:null;snd('bump');if(stay&&o.see)o.see();else{clearSee();W.fit=null;kits()}draw();return}
  if(o.cost||o.ask){W.sel=stay?o.k:null;snd('pick');clearSee();W.fit=null;if(stay&&o.see)o.see();else kits();W.base=null;draw();return}
  W.sel=null;clearSee();if(o.on&&!['p','m'].includes(o.k)&&W.sec!=='perks'&&W.chip[W.sec]!=='horn'){W.base=null;draw();return}if(W.all)W.all=false;o.go();if(on()&&W.sec!=='cars')draw();return}
 const c=W.chip.cars;switch(D.w){case'back':$('#gbBack').click();break;case'go':$('#gbSave').click();break;
  case'zi':GZ_step(1);break;case'zo':GZ_step(-1);break;
  case'buy':{const o=L.find(x=>x.k===W.sel);if(!o)return;W.base=vals();W.sel=null;clearSee();if(W.sec==='parts')W.keys=listKeys();const s0=season().cr;if(o.buy)o.buy();else o.go();if(o.cost&&season().cr<s0)note('Bought: '+o.t);if(on())draw();break}
  case'sort':G9C.sort={rar:'az',az:'new',new:'rar'}[G9C.sort];W.fresh=1;snd('pick');draw();break;case'filt':G9C.filt={all:'own',own:'fav',fav:'rac',rac:'all'}[G9C.filt];W.fresh=1;snd('pick');draw();break;case'all':W.all=!W.all;W.fresh=1;snd('pick');draw();break;
  case'fav':G9C_favT(GAR_set(G9C_eq(c)),c);draw();break;
  case'edit':case'guide':{const S=GAR_set(G9C_eq(c));if(c!=='car'){GAR_.pv=c==='off'?'4x4':'boat';plain();FB_begin(S,c)}if(D.w==='edit')GB_enter();else SB_open('rides')}}}
let nt=0;function note(t){const e=$('#wsM');e.textContent=t;e.classList.add('on');clearTimeout(nt);nt=setTimeout(()=>e.classList.remove('on'),2200)}
// pictures one at a time, only those in view
let pb=0;function pump(){if(pb)return;pb=1;const step=()=>{if(!on()||W.hold){pb=0;return}const K=$('#wsK').getBoundingClientRect(),im=[...document.querySelectorAll('#wsK img:not([src])')].find(i=>{if(i.dataset.no)return 0;const r=i.getBoundingClientRect();return r.right>K.left-60&&r.left<K.right+160&&r.bottom>K.top-60&&r.top<K.bottom+160});if(!im){pb=0;return}
  let u=null;try{const D=im.dataset;if(D.car){const[s,f]=D.car.split('|');u=G9C_render(GAR_set(s),f)}else if(D.kit)u=R2_kitTh(D.kit);else{const[c,v]=D.fig.split('|');u=GB_portrait(Object.assign({},GB_figGet(),{[c]:v}))}}catch(e){}
  if(u)im.src=u;else{im.dataset.no=1;if(im.dataset.car)setTimeout(()=>{delete im.dataset.no;pump()},700)}setTimeout(step,16)};setTimeout(step,20)}
const CSS=`#wsG{display:none}#gbx.ws #wsG{display:block;position:absolute;inset:0;z-index:20;pointer-events:none;color:#fff3df;font:600 15px/1.2 var(--hud,system-ui);--ink:#1f1611;--bench:#2b1d16;--card:#f7ead2;--y:#ffcb2e;--g:#37b45c;-webkit-user-select:none;user-select:none}
#gbx.ws>*:not(.gbw):not(#wsG):not(.r3Up){display:none!important}#gbx.ws .gbp,#gbx.ws #gbStats,#gbx.ws .gbHint,#gbx.ws #gsBar,#gbx.ws #gsBr,#gbx.ws #gsTip{visibility:hidden!important;pointer-events:none!important}
#gbx.ws{--tray:286px;background:#1d120e!important}#gbx.ws .gbv{bottom:var(--tray)!important}
#wsG button{pointer-events:auto;border:0;margin:0;cursor:pointer;color:inherit;font:inherit;background:none;padding:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#wsG button:focus-visible{outline:3px solid #fff;outline-offset:2px}#wsG svg{width:22px;height:22px;fill:currentColor;flex:none;display:block}#wsG h2,#wsG p{margin:0}
#wsG header{position:absolute;left:0;right:0;top:0;height:56px;padding:0 12px 0 6px;padding-top:env(safe-area-inset-top,0px);display:flex;align-items:center;gap:6px;background:linear-gradient(#1d120ee0,#1d120e00)}#wsG header button{width:44px;height:44px;display:grid;place-items:center}#wsG header div{flex:1;min-width:0}
#wsG h2{font:italic 900 20px/1.1 var(--hud,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #0009}#wsL{font-size:15px;color:#f0d3ae;text-shadow:0 1px 3px #000b}#wsC{font:900 17px var(--hud,system-ui);display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #0009}
#wsC i,#wsG .stud{width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 50% 42%,#ffe88a 0 38%,#d99a0c 42% 50%,#ffcb2e 54%);box-shadow:0 2px 2px #0006;display:inline-block;flex:none}
#wsZ{position:absolute;right:8px;top:60px;display:flex;flex-direction:row-reverse;gap:6px}#wsZ button{width:44px;height:44px;border-radius:10px;background:#2b1d16b8;display:grid;place-items:center}
#wsS{position:absolute;left:0;right:0;bottom:var(--tray);padding:22px 12px 6px;background:linear-gradient(#1d120e00,#1d120ecc 45%);display:grid;grid-template-columns:1fr 1fr;gap:3px 16px}#wsS div{display:grid;grid-template-columns:52px 1fr 31px 26px;gap:5px;align-items:center;font-size:15px;text-shadow:0 1px 3px #000c}#wsS span{font:900 15px var(--hud,system-ui);letter-spacing:-.03em}
#wsS i{position:relative;height:10px;border-radius:3px;background:#0d0806c4;overflow:hidden}#wsS u{position:absolute;inset:0 auto 0 0;background:#f7ead2}#wsS s{position:absolute;top:0;bottom:0;background:var(--g);animation:wsB .5s cubic-bezier(.16,1,.3,1)}#wsS .dn s{background:#ff5a42}@keyframes wsB{from{width:0}}#wsS b{text-align:right;font-variant-numeric:tabular-nums}#wsS em{font:900 15px var(--hud,system-ui);font-variant-numeric:tabular-nums}#wsS .up em{color:#7df09b}#wsS .dn em{color:#ff9a86}
#wsP{position:absolute;left:0;right:0;bottom:0;height:var(--tray);background:var(--bench);box-shadow:0 -10px 24px #0007,inset 0 2px 0 #7a5136;display:flex;flex-direction:column;pointer-events:auto;box-sizing:border-box;padding-bottom:env(safe-area-inset-bottom,0px)}
#wsT{display:flex;gap:4px;overflow-x:auto;padding:4px 8px 0;flex:none;scrollbar-width:none}#wsT::-webkit-scrollbar,#wsK::-webkit-scrollbar{display:none}#wsT button{height:44px;padding:0 11px;border-radius:8px;white-space:nowrap;font-weight:800;color:#e9c9a2;display:flex;align-items:center;gap:5px}#wsT button[aria-pressed=true]{color:#fff;box-shadow:inset 0 -4px 0 var(--y);border-radius:8px 8px 0 0}#wsT small{font-size:15px;font-weight:600;opacity:.8}#wsT [data-w]{background:#3f2b20}#wsT button:disabled{opacity:.65}#wsT svg{width:16px;height:16px}
#wsK{flex:1;min-height:0;display:flex;gap:8px;overflow-x:auto;overflow-y:hidden;padding:6px 10px;scrollbar-width:none;align-items:stretch}
.wsC{position:relative;flex:0 0 112px;border-radius:10px!important;background:var(--card)!important;color:var(--ink)!important;display:flex;flex-direction:column;align-items:stretch;text-align:left;overflow:hidden;box-shadow:0 3px 0 #b89a73;transition:transform .12s cubic-bezier(.16,1,.3,1)}.wsC:active{transform:translateY(2px);box-shadow:0 1px 0 #b89a73}
.wsC .im{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;background:linear-gradient(#fff6e2,#e8d3b0)}.wsC img{width:100%;height:100%;object-fit:contain;display:block}.wsC .im:has(img[data-car]){border-bottom:3px solid var(--tc,#c9b28c)}.wsC img:not([src]){visibility:hidden}.wsC img.po{width:auto;border-radius:8px}
.wsC b{font:800 15px/1.12 var(--hud,system-ui);padding:3px 7px 1px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;letter-spacing:-.01em}.wsC small{font:600 15px/1.15 var(--hud,system-ui);padding:0 7px 4px;color:#6a4b33;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wsC small.pr{font-weight:900;color:#8a4a00}.wsC b:last-child{padding-bottom:5px}
.wsC[aria-pressed=true]{background:var(--y)!important;box-shadow:0 3px 0 #b8860b}.wsC.sel{outline:4px solid #fff;outline-offset:-4px}.wsC svg.big{width:38px!important;height:38px!important;color:#7a5136}.wsC .ok,.wsC .lo,.wsC .fa{position:absolute;right:5px;top:5px;padding:3px;border-radius:50%;background:var(--ink);color:var(--y);width:16px!important;height:16px!important}.wsC .fa{right:auto;left:5px}
.wsC.lk{background:#8f867b!important;box-shadow:0 3px 0 #5b544c;color:#fff!important}.wsC.lk .im{background:#b3aa9d}.wsC.lk img{filter:grayscale(1) contrast(.55) brightness(1.02)}.wsC.lk b{color:#fff;text-shadow:0 1px 1px #0008}.wsC.lk .lo{color:#fff}.wsC.lk svg.big{color:#6d655b}
.wsC.sw{flex-basis:76px}.wsC.sw .im{background:none;padding:6px 6px 0}.wsC.sw i,.wsC .fi,.wsC .duo{display:block;width:100%;height:100%;border-radius:7px;box-shadow:inset 0 3px 0 #ffffff70,inset 0 -5px 0 #0000002e}.wsC.wide{flex:1 0 170px}.wsC em{font:italic 900 40px var(--hud,system-ui)}.pip{display:flex;gap:3px;padding:3px 7px}.pip i{width:14px;height:8px;border-radius:2px;background:#c8ad86}.pip i.on{background:#d3411f}#wsK .none{padding:20px;font-size:16px}
#wsA{flex:none;height:54px;display:flex;gap:8px;padding:0 10px 4px;align-items:stretch}#wsA button{border-radius:10px;background:#4a3224;padding:0 12px;display:flex;align-items:center;justify-content:center;gap:7px;font-weight:800;font-size:16px}#wsA [aria-pressed=true]{color:var(--y)}#wsA .go{margin-left:auto;background:var(--g);color:#0b2211;font:italic 900 18px var(--hud,system-ui);padding:0 16px;box-shadow:inset 0 -4px 0 #1f7a3b}#wsA .buy{flex:1;background:var(--y);color:var(--ink);justify-content:space-between;box-shadow:inset 0 -4px 0 #b8860b;min-width:0}#wsA .buy span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wsA .buy b{display:flex;gap:5px;align-items:center;font-weight:900}
#wsA .msg{flex:1;min-width:0;display:flex;align-items:center;gap:9px;font-size:15px;line-height:1.16;color:#f0d3ae}#wsA .msg span{min-width:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}#wsA .msg b{display:block;color:#fff;font-weight:900}
#wsV{flex:none;height:56px;display:flex;background:#1f140f}#wsV button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:800;font-size:15px;color:#d8b48c}#wsV button[aria-pressed=true]{color:var(--ink);background:var(--y)}
#wsM{position:absolute;left:50%;top:70px;transform:translate(-50%,-14px);opacity:0;background:var(--y);color:var(--ink);font:900 17px var(--hud,system-ui);padding:9px 16px;border-radius:10px;transition:.25s cubic-bezier(.16,1,.3,1);white-space:nowrap}#wsM.on{opacity:1;transform:translate(-50%,0)}
#wsG.all #wsP{height:calc(100% - 60px)}#wsG.all #wsK{flex-wrap:wrap;overflow-y:auto;overflow-x:hidden;align-content:flex-start}#wsG.all .wsC{flex:1 0 30%;height:128px}#wsG.all #wsS,#wsG.all #wsZ{display:none}
@media (orientation:landscape){#gbx.ws{--tray:0px}#wsP{left:auto;top:0;height:auto;width:clamp(300px,33vw,460px);box-shadow:-10px 0 26px #0008,inset 2px 0 0 #7a5136}#wsG header{right:clamp(300px,33vw,460px)}#wsZ{right:calc(clamp(300px,33vw,460px) + 12px)}#wsS{right:clamp(300px,33vw,460px);bottom:0;gap:6px 34px;padding:34px 24px 18px}#wsS i{height:13px}#wsT{flex-wrap:wrap;padding-top:8px}#wsT .ph{display:none!important}#wsV{order:-1}#wsK{display:grid;grid-template-columns:repeat(auto-fill,minmax(124px,1fr));grid-auto-rows:136px;overflow-y:auto;overflow-x:hidden;align-content:start;gap:10px;padding:8px 12px 14px;scrollbar-width:thin;scrollbar-color:#7a5136 #2b1d16}#wsK::-webkit-scrollbar{display:block;width:10px}.wsC{flex:none}.wsC.wide{grid-column:1/-1}.s-paint #wsK{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));grid-auto-rows:92px}.s-paint.c-pat #wsK,.s-paint.c-fin #wsK,.s-paint.c-num #wsK{grid-template-columns:repeat(auto-fill,minmax(124px,1fr));grid-auto-rows:124px}#wsA{height:66px;padding:6px 12px 10px}#wsG h2{font-size:28px}#wsG header{height:72px;padding-left:12px}}
@media (orientation:landscape) and (max-height:480px){#wsV{height:44px}#wsV svg{display:none}#wsA{height:54px;padding:2px 8px 6px}#wsK{grid-auto-rows:104px;grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}#wsG h2{font-size:20px}#wsT{flex-wrap:nowrap;padding-top:0}#wsS{padding:14px 16px 6px}}
/* brick editor and guide on a phone: undo, save and back were outside the screen */
@media (orientation:portrait) and (max-width:520px){#gbx.gbBk #r2H :is(.r2Rib,.r2W,.r2Cr,.r2Sp,.r2Bud>span,.r2Bud>i),#gbx.gbBk #r2H>:is(.r2W,.r2Cr,.r2Sp){display:none!important}#gbx.gbBk #r2H{gap:5px!important;padding:0 6px!important}#gbx.gbBk #r2H .r2Nm{flex:1;min-width:0;overflow:hidden}#gbx.gbBk #r2H button{padding:0 8px!important;white-space:nowrap}#gbx.gbBk #r2H #gbSave i,#gbx.gbBk #r2H #gbBack i{display:none}#gbx.sbOn #sbG .sbBar{gap:4px;padding:0 6px}#gbx.sbOn #sbG .sbBar button{padding:0 7px}#gbx.sbOn #sbG .sbPl{min-width:88px}}
@media (prefers-reduced-motion:reduce){#wsG *{animation:none!important;transition:none!important}}`;
gbOpen=(f=>function(){if(!W.dom)dom();Object.assign(W,{sec:'cars',sel:null,base:null,all:false,fresh:1,cut:1,fit:null,area:null});W.chip.cars='car';G9C.type='car';GAR_.pv='car';const r=f.apply(this,arguments);GB.rot=W.rot;draw();return r})(gbOpen);
gbClose=(f=>function(){if(W.dom)plain();return f.apply(this,arguments)})(gbClose);
// the garage card on the map: everything it held (team, workshop steps, perks) is inside now
garageUI=function(X){const b=document.createElement('button');b.className='go';b.style.cssText='width:100%;min-height:52px;font-size:18px';b.textContent='OPEN THE WORKSHOP';b.onclick=()=>gbOpen();X.appendChild(b)};
// the brick table said "Build limit full" for every brick that does not fit, at 45 of 250 bricks: it says the real reason
GS_tip=(f=>function(t,...a){return f.call(this,t==='Build limit full'&&GB_list().length<GB_MAX?B25.why||'It does not fit here':t,...a)})(GS_tip);
FILM.garage={W,draw,sec,vals,cards:()=>L};

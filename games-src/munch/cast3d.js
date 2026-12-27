/* The figures of the 3D room (?look=3d, with room3d.js). A monster is its own card picture: cut out along a ready-made outline (cut3d.webp, one small
   mask per picture), rounded like a cushion and stood on a stone base. Heroes are the game's own models (models/hero-*-lite.glb); a hero without a
   model stands as a rounded portrait. Worn gear hangs on the hero as its card picture. A picture with neither outline nor clear background stands as a small arched panel. */
window.CAST3D=(function(){'use strict';
const T=THREE,INK=0x1c0f0a,cuts=window.CUT3D||{cell:1,cols:1,keys:[]};
const cache=new Map(),shared={};let sheet=null,sheetP=null;
const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ready=()=>sheetP||(sheetP=img(cuts.src).then(i=>{sheet=i}));
function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
/* white = keep: the picture's own outline; a drawn figure without a background is its own outline (its pale rays and shadow go); else the arch of a doorway */
function maskOf(key,im){const c=canvas(128,128),x=c.getContext('2d'),i=cuts.keys.indexOf(key),C=cuts.cell;c.cut=true;
  if(i>=0&&sheet){x.drawImage(sheet,i%cuts.cols*C,Math.floor(i/cuts.cols)*C,C,C,0,0,128,128);const d=x.getImageData(0,0,128,128),a=d.data;for(let k=0;k<a.length;k+=4){const v=a[k];a[k]=a[k+1]=a[k+2]=255;a[k+3]=Math.max(0,Math.min(255,(v-70)*2.1))}x.putImageData(d,0,0);return c}
  x.drawImage(im,0,0,128,128);const d=x.getImageData(0,0,128,128),a=d.data;
  if(a[3]<40&&a[127*4+3]<40){for(let k=0;k<a.length;k+=4){a[k]=a[k+1]=a[k+2]=255;a[k+3]=Math.max(0,Math.min(255,(a[k+3]-170)*4))}x.putImageData(d,0,0)}
  else{c.cut=false;x.clearRect(0,0,128,128);x.fillStyle='#fff';x.beginPath();x.moveTo(12,124);x.lineTo(12,56);x.arc(64,56,52,Math.PI,0);x.lineTo(116,124);x.closePath();x.fill()}
  return c}
/* one picture -> a texture with a dark rim, and a cushion of triangles under it. size 1 = the picture's full height */
function build(key,im){const S=256,m=maskOf(key,im),c=canvas(S,S),x=c.getContext('2d'),rim=canvas(S,S),q=rim.getContext('2d');
  x.drawImage(m,0,0,S,S);x.globalCompositeOperation='source-in';x.drawImage(im,0,0,S,S);
  for(let i=0;i<12;i++)q.drawImage(m,Math.cos(i*Math.PI/6)*3.2,Math.sin(i*Math.PI/6)*3.2,S,S);q.globalCompositeOperation='source-in';q.fillStyle='#1c0f0a';q.fillRect(0,0,S,S);q.globalCompositeOperation='source-over';q.drawImage(c,0,0);
  const N=40,sm=canvas(N+1,N+1),y=sm.getContext('2d',{willReadFrequently:true});y.drawImage(rim,0,0,N+1,N+1);const a=y.getImageData(0,0,N+1,N+1).data,W=N+1,D=new Float32Array(W*W),on=k=>a[k*4+3]>60;
  let x0=N,x1=0,y0=N,y1=0;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i;if(on(k)){D[k]=99;x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j)}}
  const near=(k,i,j,di,dj,w)=>{const u=i+di,v=j+dj;D[k]=Math.min(D[k],(u<0||v<0||u>N||v>N?0:D[v*W+u])+w)};
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i;if(D[k]){near(k,i,j,-1,0,1);near(k,i,j,0,-1,1);near(k,i,j,-1,-1,1.4);near(k,i,j,1,-1,1.4)}}
  for(let j=N;j>=0;j--)for(let i=N;i>=0;i--){const k=j*W+i;if(D[k]){near(k,i,j,1,0,1);near(k,i,j,0,1,1);near(k,i,j,1,1,1.4);near(k,i,j,-1,1,1.4)}}
  const H=new Float32Array(W*W);for(let k=0;k<H.length;k++){const t=Math.min(1,D[k]/7);H[k]=.13*Math.sqrt(1-(1-t)*(1-t))}
  for(let r=0;r<2;r++){const o=H.slice();for(let j=1;j<N;j++)for(let i=1;i<N;i++){const k=j*W+i;H[k]=(o[k]*2+o[k-1]+o[k+1]+o[k-W]+o[k+W])/6}}
  const flat=m.cut?1:.35,P=[],U=[],C=[],I=[],mid=(x0+x1)/2/N;
  [1,-.7].forEach((s,b)=>{const at=P.length/3;for(let j=0;j<W;j++)for(let i=0;i<W;i++){const k=j*W+i;P.push(i/N-mid,(y1-j)/N,s*(H[k]*flat+.012));U.push(i/N,1-j/N);const v=b?.42:1;C.push(v,v,v)}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*W+i;if(!(D[k]||D[k+1]||D[k+W]||D[k+W+1]))continue;const p=at+k;b?I.push(p,p+1,p+W,p+1,p+W+1,p+W):I.push(p,p+W,p+1,p+1,p+W,p+W+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const t=tex(rim);return {geo:g,mat:new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xb0a69c,vertexColors:true,alphaTest:.5}),w:(x1-x0)/N,h:(y1-y0)/N}}
function puff(key,src){const k=key||src;if(!cache.has(k))cache.set(k,Promise.all([img(src),ready()]).then(r=>r[0]?build(key,r[0]):null));return cache.get(k)}
/* the picture a card shows on its face, and the name of its outline */
function faceOf(c){const m=/src="([^"]+)"/.exec(svgArt(c,c.k)),k=[c.k,c.pic].find(q=>q&&DK_ART[q]);return [k||'~'+c.k,m?m[1]:DK_ART.title]}
function basis(){if(shared.base)return shared;shared.base=new T.CylinderGeometry(.5,.56,.12,28);shared.stone=new T.MeshLambertMaterial({color:0x6b5a4c});
  const c=canvas(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(8,3,1,.72)');g.addColorStop(.6,'rgba(8,3,1,.4)');g.addColorStop(1,'rgba(8,3,1,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  shared.shade=new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false});shared.disc=new T.PlaneGeometry(1,1);shared.disc.rotateX(-Math.PI/2);return shared}
/* an actor: g = where it stands, tilt = the body that leans, hops and falls */
function actor(kind){const b=basis(),g=new T.Group(),tilt=new T.Group(),sh=new T.Mesh(b.disc,b.shade);sh.position.y=.012;sh.renderOrder=1;g.add(sh,tilt);return {kind,g,tilt,sh,h:1.6,w:1,gone:false,seed:Math.random()*9}}
function onBase(A,mesh,w){const b=basis(),m=new T.Mesh(b.base,b.stone),s=Math.max(.62,Math.min(1.5,w));m.scale.set(s,1,s*.8);m.position.y=.06;A.tilt.add(m,mesh);A.sh.scale.set(s*1.7,1,s*1.25);A.w=w}
function monster(c,h){const A=actor('m'),f=faceOf(c);A.h=h;A.ready=puff(f[0],f[1]).then(p=>{if(!p||A.gone)return;const k=h/Math.max(p.h,p.w*.82),m=new T.Mesh(p.geo,p.mat);m.scale.setScalar(k);m.position.y=.1;A.h=p.h*k;onBase(A,m,p.w*k)});return A}
const first=p=>String(p.nm||'').split(/[ ,]/)[0].toLowerCase(),models=new Map();
function hero(p,h){const A=actor('h'),n=first(p);A.h=h;A.seat=p.i;A.gear=new T.Group();A.gear.rotation.y=-.5;A.key='';   // the pieces face the table
  const bust=()=>{const u=DK_PORT.has(n)?n:'hobb';return puff('camp-'+u,'media/camp-'+u+'.webp').then(q=>{if(!q||A.gone)return;const k=h*.86/q.h,m=new T.Mesh(q.geo,q.mat);m.scale.setScalar(k);m.position.y=.1;A.bust=1;onBase(A,m,q.w*k*.8);A.tilt.add(A.gear)})};
  if(!DK_3D.has(n)){A.ready=bust();return A}
  if(!models.has(n))models.set(n,GXGLB.load('models/hero-'+n+'-lite.glb').then(o=>{o.traverse(b=>{if(b.isMesh){const t=b.material.map;b.material=new T.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffeedd})}});return o}));
  A.ready=models.get(n).then(o=>{if(A.gone)return;const m=GXGLB.prep(o,{h,ground:true});A.tilt.add(m,A.gear);A.sh.scale.set(1.25,1,1.1);A.w=.8},bust);return A}
/* the gear he wears, each piece where it belongs: [across, height, before him, size], in parts of his height */
const SPOT={head:[0,.94,.04,.32],armor:[0,.15,.36,.33],foot:[.3,.04,.36,.24],'2h':[-.46,.12,.2,.62],'1h':[-.43,.18,.22,.46],'1h2':[.44,.22,.16,.42],misc:[.52,.04,-.04,.32]};
function dress(A,p){const own=[];let one=0;p.eq.filter(e=>e.on&&e.to==null).forEach(e=>{const c=cd(e.id);if(c.t!=='item'||c.steed||c.gear)return;const s=c.slot==='1h'?one++?'1h2':'1h':SPOT[c.slot]?c.slot:'misc';if(s==='misc'&&own.some(o=>o[1]==='misc')||own.length>5)return;own.push([c,s])});
  const key=own.map(o=>o[0].k+o[1]).join();if(key===A.key)return false;const had=A.key;A.key=key;A.gear.clear();
  own.forEach(([c,s])=>{const f=faceOf(c),q=SPOT[s];puff(f[0],f[1]).then(u=>{if(!u||A.gone||A.key!==key)return;const m=new T.Mesh(u.geo,u.mat),k=A.h*q[3]/Math.max(u.w,u.h);m.scale.setScalar(k);m.position.set(q[0]*A.h,q[1]*A.h,q[2]*A.h);if(s==='1h'||s==='2h')m.rotation.z=.12;A.gear.add(m)})});return !!had||own.length>0}
function release(){cache.forEach(q=>q.then(p=>{if(p){p.geo.dispose();p.mat.map.dispose();p.mat.dispose()}}));cache.clear();models.forEach(q=>q.then(o=>o.traverse(b=>{if(b.isMesh){b.geometry.dispose();if(b.material.map)b.material.map.dispose();b.material.dispose()}}),()=>0));models.clear();
  if(shared.base){shared.base.dispose();shared.stone.dispose();shared.shade.map.dispose();shared.shade.dispose();shared.disc.dispose();delete shared.base}}
return {monster,hero,dress,release,puff,tex,canvas,basis,first,faceOf};
})();

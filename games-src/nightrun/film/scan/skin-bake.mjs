// One library man (FBX with 81 bones) -> a bust in a quiet stance for skin-test.html. Run outside the repository, where `npm i three` was done:
//   node skin-bake.mjs <man_facial.fbx> <out.bin> [turn of the head in degrees] [raise=1: right hand beside the face] [fine=1: each triangle in four, laid on the round of its normals: no corners in the outline] [tilt,nod of the head] [face: name=share,...]
// Point, 32 bytes: place 3 f32, map 2 f32, normal 4 i8, way of the map (tangent) 3 i8 + side, then u8: open (1 = nothing near), thin (1 = light comes through), part (0 body 1 head 2 hair cards), 0.  File: u32 points, u32 corners, points, corners u16.
import fs from 'fs';import {createRequire} from 'module';import path from 'path';import {pathToFileURL} from 'url';
const req=createRequire(path.join(process.cwd(),'x.js')),im=n=>import(pathToFileURL(req.resolve(n)).href);
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){}})};console.warn=()=>{};
const THREE=await im('three'),{FBXLoader}=await im('three/examples/jsm/loaders/FBXLoader.js');
const [src,out,turn='0',raise='0',fine='0',lean='0,0',face='BrowDownLeft=.35,BrowDownRight=.35']=process.argv.slice(2),buf=fs.readFileSync(src),g=new FBXLoader().parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'');
let m;g.traverse(o=>{if(o.isSkinnedMesh)m=o;});const bone=n=>m.skeleton.bones.find(b=>b.name==='Bip01_'+n);
g.updateMatrixWorld(true);
const rot=(n,axis,deg)=>{const b=bone(n),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis),deg*Math.PI/180),p=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));g.updateMatrixWorld(true);};   // about an axis of the world
rot('L_UpperArm',[0,0,1],-38);rot('R_UpperArm',[0,0,1],38);
if(+raise){rot('R_UpperArm',[1,0,0],-28);rot('R_Forearm',[1,0,0],-118);}
rot('Neck',[0,1,0],+turn*.4);rot('Head',[0,1,0],+turn*.6);{const[t,n]=lean.split(',').map(Number);rot('Head',[0,0,1],t);rot('Head',[1,0,0],n);rot('Neck',[1,0,0],n*.4);}
const D=m.morphTargetDictionary,set=(k,v)=>{for(const n in D)if(n.endsWith(k))m.morphTargetInfluences[D[n]]=v;};for(const f of face.split(',')){const[k,v]=f.split('=');set(k,+v);}
const G=m.geometry,uv=G.attributes.uv,P=[],U=[],K=[],I=[],at=new Map(),v=new THREE.Vector3(),n0=G.attributes.position.count,names=m.material.map(x=>x.name);
const part=new Uint8Array(n0);for(const r of G.groups){const n=names[r.materialIndex],k=/opacity/.test(n)?2:/head/.test(n)?1:0;part.fill(k,r.start,r.start+r.count);}
m.updateMatrixWorld(true);m.skeleton.update();const W=[];for(let i=0;i<n0;i++){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);W.push([v.x/100,v.y/100,v.z/100]);}
let top=-9;for(const w of W)top=Math.max(top,w[1]);const cut=top-.78;
for(let i=0;i<n0;i+=3){if(W[i][1]<cut&&W[i+1][1]<cut&&W[i+2][1]<cut)continue;for(let e=i;e<i+3;e++){const k=W[e].map(x=>Math.round(x*2e4))+'|'+Math.round(uv.getX(e)*8192)+','+Math.round(uv.getY(e)*8192)+'|'+part[e];let j=at.get(k);if(j===undefined){at.set(k,j=P.length);P.push(W[e]);U.push([uv.getX(e),1-uv.getY(e)]);K.push(part[e]);}I.push(j);}}
const nv=P.length,nt=I.length/3,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nor=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
// normals over the seams of the map: points at the same place share one
const key=P.map((p,i)=>p.map(x=>Math.round(x*2e4))+(K[i]===2?'h':'')),Ns=new Map(),T=P.map(()=>[0,0,0]),B=P.map(()=>[0,0,0]);
for(let t=0;t<nt;t++){const q=[I[t*3],I[t*3+1],I[t*3+2]],e1=sub(P[q[1]],P[q[0]]),e2=sub(P[q[2]],P[q[0]]),n=cr(e1,e2),a=[U[q[1]][0]-U[q[0]][0],U[q[1]][1]-U[q[0]][1]],b=[U[q[2]][0]-U[q[0]][0],U[q[2]][1]-U[q[0]][1]],d=a[0]*b[1]-a[1]*b[0],s=d<0?-1:1;
 for(const i of q){const N=Ns.get(key[i])||[0,0,0];for(let k=0;k<3;k++){N[k]+=n[k];T[i][k]+=(e1[k]*b[1]-e2[k]*a[1])*s;B[i][k]+=(e2[k]*a[0]-e1[k]*b[0])*s;}Ns.set(key[i],N);}}
const N=key.map(k=>nor(Ns.get(k)));
// hair cards stand for a ball of hair: their light comes from the ball, not from each card
{const c=[0,0,0];let w=0;P.forEach((p,i)=>{if(K[i]===2){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];w++;}});if(w){c.forEach((x,k)=>c[k]=x/w);c[1]-=.03;P.forEach((p,i)=>{if(K[i]===2){const b=nor(sub(p,c)),s=dot(b,N[i])<0?-1:1;N[i]=nor(b.map((x,k)=>x+N[i][k]*s*.25));}});}}
// rays through a grid of 4 cm
const C=.04,grid=new Map(),cell=x=>Math.floor(x/C);for(let t=0;t<nt;t++){if(K[I[t*3]]===2)continue;const q=[0,1,2].map(e=>P[I[t*3+e]]),lo=[0,1,2].map(k=>cell(Math.min(q[0][k],q[1][k],q[2][k]))),hi=[0,1,2].map(k=>cell(Math.max(q[0][k],q[1][k],q[2][k])));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=x+','+y+','+z;(grid.get(k)||grid.set(k,[]).get(k)).push(t);}}
const ray=(o,d,far)=>{let best=far;const seen=new Set();for(let s=0;s<=far+C*.5;s+=C*.5){const list=grid.get([0,1,2].map(k=>cell(o[k]+d[k]*s))+'');if(list)for(const t of list){if(seen.has(t))continue;seen.add(t);const a=P[I[t*3]],e1=sub(P[I[t*3+1]],a),e2=sub(P[I[t*3+2]],a),h=cr(d,e2),q=dot(e1,h);if(Math.abs(q)<1e-14)continue;const s0=sub(o,a),u=dot(s0,h)/q;if(u<0||u>1)continue;const c=cr(s0,e1),w=dot(d,c)/q;if(w<0||u+w>1)continue;const r=dot(e2,c)/q;if(r>1e-4&&r<best)best=r;}if(best<s-C)break;}return best;};
const dirs=[];for(let i=0;i<40;i++){const z=1-(i+.5)/40,r=Math.sqrt(1-z*z),a=i*2.39996;dirs.push([Math.cos(a)*r,Math.sin(a)*r,z]);}
const off=P.map((p,i)=>{if(K[i]!==2)return 0;let q=9;for(let j=0;j<nv;j++)if(K[j]===1){const d=sub(p,P[j]);q=Math.min(q,dot(d,d));}return Math.sqrt(q);}),long=off.filter(x=>x>0).sort((a,b)=>a-b).at(-Math.ceil(off.filter(x=>x>0).length*.35))||1;let thinMax=0;const A=[];
for(let i=0;i<nv;i++){const n=N[i],p=P[i],x=nor(cr(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),y=cr(n,x),at3=(d,s)=>[0,1,2].map(k=>(x[k]*d[0]+y[k]*d[1]+n[k]*d[2])*s);
 let op=0,w=0;for(const d of dirs){const r=ray(p.map((c,k)=>c+n[k]*.0012),at3(d,1),.16);op+=d[2]*Math.min(1,r/.16);w+=d[2];}
 if(K[i]===2)op=w*(.08+.92*Math.min(1,off[i]/long));   // hair cards: dark at the root, open at the tip, so no edge of a card is seen on the skull
 let th=0;if(K[i]===1||K[i]===0){for(let j=0;j<8;j++){const r=ray(p.map((c,k)=>c-n[k]*.0006),at3([Math.cos(j*.785)*.45,Math.sin(j*.785)*.45,.89],-1),.05);th+=Math.exp(-Math.max(r-.003,0)/.0065)/8;}thinMax=Math.max(thinMax,th);}
 let t=T[i];const f=dot(t,n);t=nor(t.map((c,k)=>c-n[k]*f));A.push([op/w,th,dot(cr(n,t),B[i])<0?-1:1]);T[i]=t;}
let J=I;if(+fine){J=[];const mid=new Map(),half=(a,b)=>{const k=a<b?a+'|'+b:b+'|'+a;let j=mid.get(k);if(j!==undefined)return j;const m=P[a].map((x,i)=>(x+P[b][i])/2),on=v=>{const d=dot(sub(m,P[v]),N[v]);return m.map((x,i)=>x-N[v][i]*d);},p=on(a),q=on(b);
  mid.set(k,j=P.length);P.push(m.map((x,i)=>x*.3+(p[i]+q[i])*.35));N.push(nor(N[a].map((x,i)=>x+N[b][i])));U.push([(U[a][0]+U[b][0])/2,(U[a][1]+U[b][1])/2]);T.push(nor(T[a].map((x,i)=>x+T[b][i])));K.push(K[a]);A.push([(A[a][0]+A[b][0])/2,(A[a][1]+A[b][1])/2,A[a][2]]);return j;};
 for(let t=0;t<nt;t++){const[a,b,c]=[I[t*3],I[t*3+1],I[t*3+2]];if(K[a]===2){J.push(a,b,c);continue;}const x=half(a,b),y=half(b,c),z=half(c,a);J.push(a,x,z,x,b,y,z,y,c,x,y,z);}}
const np=P.length,O=new ArrayBuffer(8+np*32+J.length*2),dv=new DataView(O);dv.setUint32(0,np,true);dv.setUint32(4,J.length,true);const b8=x=>Math.round(Math.max(0,Math.min(1,x))*255),i8=x=>Math.round(x*127);
for(let i=0;i<np;i++){const o=8+i*32;P[i].forEach((c,k)=>dv.setFloat32(o+k*4,c,true));U[i].forEach((c,k)=>dv.setFloat32(o+12+k*4,c,true));N[i].forEach((c,k)=>dv.setInt8(o+20+k,i8(c)));T[i].forEach((c,k)=>dv.setInt8(o+24+k,i8(c)));dv.setInt8(o+27,A[i][2]*127);dv.setUint8(o+28,b8(A[i][0]));dv.setUint8(o+29,b8(A[i][1]));dv.setUint8(o+30,K[i]);}
J.forEach((c,k)=>dv.setUint16(8+np*32+k*2,c,true));fs.writeFileSync(out,Buffer.from(O));
const he=P.filter((p,i)=>K[i]===1&&p[1]>top-.25),mid=k=>(Math.max(...he.map(p=>p[k]))+Math.min(...he.map(p=>p[k])))/2;console.log(path.basename(out),'points',np,'triangles',J.length/3,'top',top.toFixed(3),'head',mid(0).toFixed(3),mid(1).toFixed(3),mid(2).toFixed(3),'thinnest',thinMax.toFixed(2),(O.byteLength/1024|0)+' KB');

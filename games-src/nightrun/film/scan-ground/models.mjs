// Scanned things for the street: gltf originals (1k, OUTSIDE the repo, one folder a model with m.gltf) -> props.bin (two sizes each) and, through pack.py's form, their pictures.
//   node models.mjs <folder of models> <folder with node_modules/meshoptimizer>     then: python3 models-pics.py <folder of models>
// props.bin: u32 length of the JSON, JSON [{n, hi:[firstVertex, vertices, firstIndex, indices], lo:[...]}], padding to 4, vertices (pos 3 x f32, normal 4 x i8, uv 2 x u16 of 1/65535), indices u16
import fs from 'fs';import path from 'path';import {pathToFileURL,fileURLToPath} from 'url';
const [,,SRC,MO,OUT,ONE]=process.argv,{MeshoptSimplifier:MS}=await import(pathToFileURL(path.resolve(MO,'node_modules/meshoptimizer/index.js')));await MS.ready;
// name, which nodes, triangles near and far
// with <out file> and '<name> <near> <far>': only that thing, into that file (used by ../../live/things.js)
export const M=ONE?[ONE.split(' ')].map(([n,a,b])=>[n,/./,+a,+b]):[['wooden_crate_01',/./,2400,420],['trashbag',/./,1900,420],['exterior_aircon_unit',/_rusted$/,1500,300],['metal_trash_can',/_rust/,2000,420],['fire_hydrant',/_aged/,2200,420],['utility_box_02',/./,1500,320],['cardboard_box_01',/./,1300,260],['plastic_crate_02',/./,2600,700]];
const mul=(q,v)=>{const[x,y,z,w]=q,t=[2*(y*v[2]-z*v[1]),2*(z*v[0]-x*v[2]),2*(x*v[1]-y*v[0])];return[v[0]+w*t[0]+y*t[2]-z*t[1],v[1]+w*t[1]+z*t[0]-x*t[2],v[2]+w*t[2]+x*t[1]-y*t[0]];};
const VB=[],IB=[],H=[];let nv=0,ni=0;
for(const[n,re,hi,lo]of M){const d=path.join(SRC,n),g=JSON.parse(fs.readFileSync(d+'/m.gltf')),bins=g.buffers.map(b=>fs.readFileSync(d+'/'+b.uri)),P=[],N=[],U=[],I=[];
 const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],c={SCALAR:1,VEC2:2,VEC3:3}[a.type],s=v.byteStride||c*T.BYTES_PER_ELEMENT,o=(v.byteOffset||0)+(a.byteOffset||0),b=bins[v.buffer],r=[];if(!T||!c)throw Error(n+': form '+a.componentType+a.type);for(let k=0;k<a.count;k++)for(let j=0;j<c;j++){const at=o+k*s+j*T.BYTES_PER_ELEMENT;r.push(T===Float32Array?b.readFloatLE(at):T===Uint16Array?b.readUInt16LE(at):b.readUInt32LE(at));}return r;};
 for(const nd of g.nodes){if(nd.mesh===undefined||!re.test(nd.name))continue;const t=nd.translation||[0,0,0],r=nd.rotation||[0,0,0,1],s=nd.scale||[1,1,1];for(const p of g.meshes[nd.mesh].primitives){if(g.materials[p.material].alphaMode==='BLEND'&&g.materials.length>1)continue;const b=P.length/3,a=p.attributes,pp=acc(a.POSITION),nn=acc(a.NORMAL),uu=acc(a.TEXCOORD_0);for(let i=0;i<pp.length;i+=3){P.push(...mul(r,[pp[i]*s[0],pp[i+1]*s[1],pp[i+2]*s[2]]).map((v,k)=>v+t[k]));N.push(...mul(r,[nn[i],nn[i+1],nn[i+2]]));}U.push(...uu);for(const i of acc(p.indices))I.push(b+i);}}
 // stands on the ground, its middle at 0
 const mn=[9,9,9],mx=[-9,-9,-9];for(let i=0;i<P.length;i++){mn[i%3]=Math.min(mn[i%3],P[i]);mx[i%3]=Math.max(mx[i%3],P[i]);}for(let i=0;i<P.length;i+=3){P[i]-=(mn[0]+mx[0])/2;P[i+1]-=mn[1];P[i+2]-=(mn[2]+mx[2])/2;}
 const h={n,size:mx.map((v,i)=>+(v-mn[i]).toFixed(2))};
 for(const[k,want]of[['hi',hi],['lo',lo]]){const at=new Float32Array(P.length/3*5);for(let i=0;i<P.length/3;i++)at.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2],U[i*2+1]],i*5);
  let idx=new Uint32Array(I),r=MS.simplifyWithAttributes(idx,new Float32Array(P),3,at,5,[.3,.3,.3,.6,.6],null,want*3,.05,[]);if(r[0].length>want*3*1.15)r=MS.simplifySloppy(idx,new Float32Array(P),3,null,want*3,.1);
  const mp=new Map(),o=[],ind=[];for(const i of r[0]){if(!mp.has(i)){mp.set(i,o.length);o.push(i);}ind.push(mp.get(i));}
  const v=Buffer.alloc(o.length*20);o.forEach((i,j)=>{for(let c=0;c<3;c++){v.writeFloatLE(P[i*3+c],j*20+c*4);v.writeInt8(Math.round(Math.max(-1,Math.min(1,N[i*3+c]))*127),j*20+12+c);}const w=x=>Math.round((x-Math.floor(Math.min(x,.99999)))*65535);v.writeUInt16LE(w(U[i*2]),j*20+16);v.writeUInt16LE(w(U[i*2+1]),j*20+18);});
  const ib=Buffer.alloc(ind.length*2);ind.forEach((x,j)=>ib.writeUInt16LE(x,j*2));VB.push(v);IB.push(ib);h[k]=[nv,o.length,ni,ind.length];nv+=o.length;ni+=ind.length;}
 H.push(h);console.log(n,h.size.join(' x '),'near',h.hi[3]/3,'far',h.lo[3]/3);}
let j=Buffer.from(JSON.stringify(H));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const l=Buffer.alloc(4);l.writeUInt32LE(j.length);const out=Buffer.concat([l,j,...VB,...IB]);fs.writeFileSync(OUT||path.join(path.dirname(fileURLToPath(import.meta.url)),'props.bin'),out);console.log('props.bin',out.length>>10,'KB');

// Scanned things that stand in the avenue (?mat=scan): bins, rubbish, cardboard, crates, switch boxes, hydrants, air units, a row of concrete barriers in the middle of the road.
//   LIVE.things(world) before LIVE.start: adds meshes 'things' to world.meshes, in the same data shape, one for each 30 m; far away only bins and barriers. From the air the small size of each model is enough (the large one: 260,000 triangles more; the small switch box has torn pictures, so it keeps the large one). Models CC0 (data/SOURCES.md, ../film/scan-ground/SOURCES.md).
//   world.spots, if the world gives them: [{ k: 'air', p: [x, y, z], yaw }] = more places, for example air units on the fronts.
(function(){
const L=window.LIVE,SC=L.SCAN;if(!SC)return;const NAME=['bin','bag','air','hydrant','box','card','crate','barrier'],FILE=SC.things.map(t=>t[1]),X=17,ROAD=11;
const open=async f=>{const r=await fetch(f,{priority:'low'});if(!r.ok)throw Error(f+' '+r.status);const b=await r.arrayBuffer(),l=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),nv=Math.max(...h.map(m=>m.lo[0]+m.lo[1])),v=new DataView(b,4+l,nv*20),x=new Uint16Array(b.slice(4+l+nv*20));return h.map(m=>({...m,v,x}));};
function spots(open,bars,seed){let s=77+seed*131;const R=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296,o=[],put=(k,x,z,yaw,y=.055,sc=1)=>o.push({k,p:[x,y,z],yaw,sc});
 const heap=(x,z)=>{for(let i=0;i<4+R()*4;i++)put('bag',x+(R()-.5)*1.1,z+(R()-.5)*1.7,R()*6.28,.055+(i>4?.38:0),1.1+.5*R());};
 for(const d of[-1,1])for(let z=2.5;z<118;z+=3.6+R()*3.4){if(z>37&&z<48||open.some(([q,a,b])=>q===d&&z>a-2&&z<b+2))continue;const wall=R()<.55,x=d*(wall?X-1.5:ROAD+.75),yaw=-d*Math.PI/2,h=R();if(!wall&&Math.abs((z-9+170)%17-0)<1.2)continue;
  if(h<.26){put('bin',x,z,yaw+R()-.5,.055,1.15);if(R()<.6)put('bag',x,z+.8,R()*6,.055,1.2);}else if(h<.50)heap(x,z);else if(h<.66)put('box',x,z,yaw,.055,1.2);else if(h<.84){for(let i=0;i<5;i++)put('card',x+(R()-.5)*.8,z+(R()-.5)*1.4,R()*6,.055+(i>3?.34:0),1.1+.5*R());}else{put('crate',x,z,yaw+.1,.055,1.2);put('crate',x,z+.03,yaw-.12,.475,1.15);}}
 for(const d of[-1,1])for(let z=14;z<120;z+=31)if(!open.some(([q,a,b])=>q===d&&z>a-5&&z<b+5))put('hydrant',d*(ROAD+.62),z+d*3,d>0?Math.PI/2:-Math.PI/2,.055,1.15);
 if(bars)for(let z=bars[0];z<bars[1];z+=1.62){put('barrier',(R()-.5)*.10,z,Math.PI/2+(R()-.5)*.07,.05);}
 return o;}
L.things=async w=>{const H=(await Promise.all([(L.GROUND||'../film/scan-ground/')+'props.bin',(L.DIR||'')+'data/barrier.bin'].map(open))).flat(),M=FILE.map(n=>H.find(h=>h.n===n)),at=SC.names.indexOf('props1'),asph=L.LAYERS.indexOf('asphalt'),slab=L.LAYERS.indexOf('slabs'),all=[...w.open.flatMap((o,k)=>spots(o,w.bars[k],k).map(q=>({...q,p:[q.p[0],q.p[1],q.p[2]+k*120]}))),...w.spots||[]];
 // the place in the atlas of the ground under it
 const flat=w.charts.filter(c=>Math.abs(c.n[1])>.99&&Math.abs(c.o[1])<.3&&c.w*c.h>200),light=(x,z)=>{for(const c of flat){const u=(x-c.o[0])/c.U[0],v=(z-c.o[2])/c.V[2];if(u>=0&&u<=1&&v>=0&&v<=1)return[-(c.x+.5+u*(c.w-1))/w.atlas,(c.y+.5+v*(c.h-1))/w.atlas];}return null;};
 for(let cell=0;cell<w.len/30;cell++)for(let lod=0;lod<2;lod++){const Q=all.filter(q=>Math.max(0,Math.min(w.len/30-1,Math.floor(q.p[2]/30)))===cell&&(!lod||!/bag|card|crate|box|hydrant|air/.test(q.k))),A={pos:[],nor:[],tan:[],uv:[],uv2:[],layer:[],tint:[],emit:[]},idx=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  const vert=(p,n,t,uv,u2,l,c)=>{A.pos.push(...p);A.nor.push(...n);A.tan.push(...t,1);A.uv.push(...uv);A.uv2.push(...u2);A.layer.push(l);A.tint.push(c,c,c);A.emit.push(0,0,0);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}};
  for(const q of Q){const t=NAME.indexOf(q.k),m=M[t],[a,n,b,k]=q.k==='box'?m.hi:m.lo,c=Math.cos(q.yaw),d=Math.sin(q.yaw),s=q.sc||1,turn=v=>[v[0]*c+v[2]*d,v[1],-v[0]*d+v[2]*c],v0=A.layer.length,u2=light(q.p[0],q.p[2])||[-.5/w.atlas,.5/w.atlas],P=[],UV=[],T=[];
   for(let i=0;i<n;i++){const o=(a+i)*20;P.push([0,4,8].map(j=>m.v.getFloat32(o+j,true)));UV.push([((t&1)+m.v.getUint16(o+16,true)/65535)/2,1-((t>>1&1)+m.v.getUint16(o+18,true)/65535)/2]);T.push([0,0,0]);}
   for(let i=0;i<k;i+=3){const f=[0,1,2].map(j=>m.x[b+i+j]),[p,e,g]=f.map(j=>P[j]),[x,y,z]=f.map(j=>UV[j]),dv1=y[1]-x[1],dv2=z[1]-x[1],D=(y[0]-x[0])*dv2-(z[0]-x[0])*dv1;if(Math.abs(D)>1e-12)for(const j of f)for(let h=0;h<3;h++)T[j][h]+=((e[h]-p[h])*dv2-(g[h]-p[h])*dv1)/D;idx.push(...f.map(j=>j+v0));}
   for(let i=0;i<n;i++){const o=(a+i)*20,p=turn(P[i]),l=Math.hypot(...T[i])||1;vert(p.map((v,j)=>v*s+q.p[j]),turn([12,13,14].map(j=>m.v.getInt8(o+j)/127)),turn(l===1?[1,0,0]:T[i].map(v=>v/l)),UV[i],u2,at+(t>>2),1);}
   // dark ground close under it: two pieces of the same ground, darker towards the thing
   if(q.p[1]<.2&&!lod&&u2[0]<-.6/w.atlas){const road=q.k==='barrier',W=m.size[0]*s/2,Z=m.size[2]*s/2;for(const[g,y,k2]of[[.30,.010,.62],[.10,.016,.28]]){const v=A.layer.length;for(const[i,j]of[[-1,-1],[-1,1],[1,1],[1,-1]]){const r=turn([i*(W+g),0,j*(Z+g)]);vert([q.p[0]+r[0],(road?.06:.055)+y,q.p[2]+r[2]],[0,1,0],[1,0,0],[(q.p[0]+r[0])/3,(q.p[2]+r[2])/3],u2,road?asph:slab,k2);}idx.push(v,v+1,v+2,v,v+2,v+3);}}}
  if(idx.length)w.meshes.push({name:'things',lod,z0:cell*30,z1:(cell+1)*30,cut:28,box:[lo,hi],...Object.fromEntries(Object.entries(A).map(([k,v])=>[k,new Float32Array(v)])),idx:new Uint32Array(idx)});}
 return all.length;};
})();

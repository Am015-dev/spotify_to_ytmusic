// Runs inside the page (last argument of space-shot.js): how far hulls, arcs, squares, rocks stand off from what is behind them. L = lightness 0..100, E = colour distance (Lab). Same places in both looks.
const gl=V3.r.getContext(),W0=gl.drawingBufferWidth,H0=gl.drawingBufferHeight;V3.camera.updateMatrixWorld();
const snap=()=>{renderFrame();const a=new Uint8Array(W0*H0*4);gl.readPixels(0,0,W0,H0,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
const lin=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
const lab=(a,i)=>{const r=lin[a[i]],g=lin[a[i+1]],b=lin[a[i+2]],x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return [116*y-16,500*(x-y),200*(y-z)]};
const cmp=(A,B,th)=>{let n=0,l=0,e=0,sa=0,sb=0;for(let i=0;i<A.length;i+=4){if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])<th)continue;const p=lab(A,i),q=lab(B,i);n++;l+=Math.abs(p[0]-q[0]);e+=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);sa+=p[0];sb+=q[0]}return {L:+(l/n).toFixed(1),E:+(e/n).toFixed(1),own:+(sa/n).toFixed(1),behind:+(sb/n).toFixed(1),px:n}};
const st=V3.on;V3.on=false;const full=snap(),out={};
for(const s of G.ships){const m=V3.ships[s.id].userData.mdl;m.visible=false;const bare=snap();out[s.pilot]=cmp(full,bare,24);m.visible=true;
  // the hull alone, without its halo and shadow: painted white, then black, where the picture turns over
  {const o=[],paint=c=>o.forEach(([x])=>{x.material=new THREE.MeshBasicMaterial({color:c,toneMapped:false})});m.traverse(x=>{if(x.isMesh&&!x.material.isShaderMaterial&&!x.material.transparent&&x.material.blending!==THREE.AdditiveBlending)o.push([x,x.material])});paint(0xffffff);const w=snap();paint(0);const b=snap();o.forEach(([x,k])=>{x.material=k});let n=0,l=0;for(let i=0;i<w.length;i+=4)if(w[i]+w[i+1]+w[i+2]-b[i]-b[i+1]-b[i+2]>330){n++;l+=Math.abs(lab(full,i)[0]-lab(bare,i)[0])}out[s.pilot].hull=+(l/n).toFixed(1);out[s.pilot].hpx=n}}
V3.guide.visible=false;out.arcs=cmp(full,snap(),6);V3.guide.visible=true;
V3.rocks.forEach(r=>r.visible=false);out.rocks=cmp(full,snap(),24);V3.rocks.forEach(r=>r.visible=true);
{const m=V3.gridMat;if(XWF.on){const k=XWF.dm.x;XWF.dm.x=0;out.squares=cmp(full,snap(),12);XWF.dm.x=k}else{const o=[];V3.mat.traverse(x=>{if(x.material===m){o.push(x);x.visible=false}});out.squares=cmp(full,snap(),12);o.forEach(x=>x.visible=true)}}
{Object.values(V3.ships).forEach(s=>s.visible=false);V3.guide.visible=false;const a=snap(),v=[];for(let i=0;i<a.length;i+=404)v.push(lab(a,i)[0]);v.sort((x,y)=>x-y);out.plate={dark10:+v[v.length*.1|0].toFixed(1),half:+v[v.length>>1].toFixed(1),bright:+v[v.length*.99|0].toFixed(1)};Object.values(V3.ships).forEach(s=>s.visible=true);V3.guide.visible=true}
V3.on=st;window.__out=out;

// ---------- the owner 3D followers (games/rampart-and-vine/models/piece-*.glb) ----------
// Each follower model is rendered once per player colour (the plain wooden follower is painted in that colour) into a small sprite, so the board shows real 3D pieces standing on a
// coloured base without a live WebGL scene. The *-lite.glb files load first (fast sprites), then the full models replace them.
// The bake yields between sprites (one sprite per task, encoded with toBlob), so the page never freezes on a slow phone.
// No WebGL, no THREE or a missing file: the painted pictures (paint.js) stay. Needs three.min.js + gx-glb.js (build.py).
const M3={ok:false,r:null,scene:null,cam:null,src:{},spr:{},q:0,busy:false,chain:null,old:[]};
const M3K=['meeple','champ','mason','hog'];
function m3Init(){if(M3.r)return M3.ok;try{if(typeof THREE==='undefined'||typeof GXGLB==='undefined')return false;const T=THREE;
  M3.r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});M3.r.setClearColor(0,0);M3.scene=new T.Scene();
  M3.scene.add(new T.HemisphereLight(0xfff2d8,0x5a4028,1.2));const d=new T.DirectionalLight(0xffffff,1.8);d.position.set(2.5,5,4);M3.scene.add(d);
  M3.cam=new T.PerspectiveCamera(28,1,.1,50);M3.cam.position.set(0,2.05,4.7);M3.cam.lookAt(0,.8,0);M3.ok=true}catch(e){M3.ok=false}return M3.ok}
// one sprite drawn into the renderer's canvas: the model (meeples are dyed in the player colour, the others keep their paint) on a player-coloured round base
function m3Draw(n,col,px){const T=THREE,src=M3.src[n];if(!src)return false;
  const g=GXGLB.prep(src,{h:n==='hog'?1.35:2.15,yaw:n==='hog'?Math.PI*.5+.6:n==='meeple'?-.45:Math.PI+.3,ground:true}),c=new T.Color(col);
  g.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();if(n==='meeple'){o.material.map=null;o.material.color.copy(c).multiplyScalar(1.15);o.material.roughness=.62;o.material.needsUpdate=true}}});
  const base=new T.Mesh(new T.CylinderGeometry(1.02,1.08,.2,40),new T.MeshStandardMaterial({color:c,roughness:.5}));base.position.y=-.1;
  M3.scene.add(base);M3.scene.add(g);M3.r.setSize(px,px,false);M3.r.render(M3.scene,M3.cam);M3.scene.remove(g);M3.scene.remove(base);
  base.geometry.dispose();base.material.dispose();g.traverse(o=>{if(o.isMesh&&o.material)o.material.dispose()});
  return true}
// the frame just drawn -> an object URL (toBlob takes its copy of the canvas at the call; the next sprite is drawn only after this resolves)
function m3Url(){const cv=M3.r.domElement;return new Promise(res=>{if(!cv.toBlob){res(cv.toDataURL('image/png'));return}cv.toBlob(b=>res(b?URL.createObjectURL(b):null),'image/png')})}
const m3Tick=()=>new Promise(res=>setTimeout(res,0));   // gives the page a task between two sprites
// the rounds run one after another: a full-model round never starts while the lite round is still running. M3.busy is true while a round is in progress
function m3Bake(px){M3.chain=(M3.chain||Promise.resolve()).then(()=>m3Run(px)).catch(()=>{});return M3.chain}
async function m3Run(px){if(!M3.ok)return;M3.busy=true;const old=[];
  try{for(const n of M3K){if(!M3.src[n])continue;
    for(let i=0;i<PCOL.length;i++){await m3Tick();let u=null;
      try{if(m3Draw(n,PCOL[i],px))u=await m3Url()}catch(e){}
      if(u){if(M3.spr[n+i])old.push(M3.spr[n+i]);M3.spr[n+i]=u}}}
  }finally{M3.busy=false}
  if(Object.keys(M3.spr).length){HR.classList.add('g3d');m3Refresh();document.querySelectorAll('.endart').forEach(m3Band)}
  m3Free(old)}
// an old sprite URL is revoked only when no element still shows it; otherwise it is kept in M3.old and checked again after the next round
function m3Free(list){const all=M3.old.concat(list);M3.old=[];for(const u of all){if(!/^blob:/.test(u))continue;
  if(document.querySelector('img[src="'+u+'"]'))M3.old.push(u);else URL.revokeObjectURL(u)}}
// swap the pictures already on the board for the new sprites
function m3Refresh(){try{if(typeof G==='undefined'||!G||typeof UI==='undefined')return;for(const id in UI.mp){const e=UI.mp[id],f=G.figs.find(q=>q.s+q.k+q.p===id);if(f)e.innerHTML=pcHtml(FIGICON[f.k],f.p)}for(const b of document.querySelectorAll('#ov .fglow')){const m=b._m,f=b.firstElementChild;if(m&&f&&!f.classList.contains('flab')){const t=document.createElement('span');t.innerHTML=pcHtml(FIGICON[m.k],sideToAct());if(t.firstElementChild)b.replaceChild(t.firstElementChild,f)}}}catch(e){}}
async function m3Load(){if(typeof THREE==='undefined'||typeof GXGLB==='undefined')return;m3Init();   // the files load even without WebGL (the pictures then stay)
  await Promise.all(M3K.map(n=>GXGLB.load('models/piece-'+n+'-lite.glb').then(s=>{M3.src[n]=s}).catch(()=>{})));await m3Bake(160);
  const full={};await Promise.all(M3K.map(n=>GXGLB.load('models/piece-'+n+'.glb').then(s=>{full[n]=s}).catch(()=>{})));
  for(const n in full)M3.src[n]=full[n];if(Object.keys(full).length)await m3Bake(224)}
// one look for a follower everywhere (board, score strip, tray, help): the painting in the player's colour. The 3D sprite is the fallback, and the winner's four 3D pieces stand on the result picture.
(function(){const o=pcHtml;pcHtml=function(n,seat){const u=PAINT_ON&&seat!==undefined&&M3.spr[n+seat];const h=o(n,seat);return u&&!/pc pp/.test(h)?`<span class="pc g3"><img src="${u}" alt="" draggable="false"></span>`:h}})();
if(document.readyState==='complete')setTimeout(m3Load,300);else addEventListener('load',()=>setTimeout(m3Load,300));
// the winner's four 3D pieces on the result picture (the sprites of the winner that exist now)
function m3Band(a){if(!a||a.querySelector('.band')||!G||!G.over)return;const w=G.over.win[0],u=M3K.map(n=>M3.spr[n+w]).filter(Boolean);if(!u.length)return;
  const d=document.createElement('div');d.className='band';d.innerHTML=u.map(s=>`<img src="${s}" alt="">`).join('');a.appendChild(d)}
// while a bake round runs the winner's sprites are still arriving: the band is added when the round ends (m3Run)
(function(){const o=endBanner;endBanner=function(box,won){o(box,won);if(!M3.busy)m3Band(box&&box.querySelector('.endart'))}})();

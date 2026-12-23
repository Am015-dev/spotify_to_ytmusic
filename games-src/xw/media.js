// ---------- painted extras: table skin, title and end art, endArt on the story result, music per screen + the Music picker ----------
// Files live in media/ next to index.html. Everything is optional: a missing file leaves the old look (dark plate, CSS panels).
(function(){
const MEDIA='media/',R=document.documentElement,IMG_OK={};
const unl=t=>{try{const u=GXC.unlocked().filter(x=>x.type===t);return u.length?u[u.length-1].id:null}catch(e){return null}};
const pre=(f,cb)=>{if(IMG_OK[f]!==undefined){cb&&IMG_OK[f]&&cb();return}IMG_OK[f]=0;const i=new Image();i.onload=()=>{IMG_OK[f]=1;cb&&cb()};i.src=MEDIA+f+'.webp'};
const phone=()=>!!(window.matchMedia&&matchMedia('(max-width:700px)').matches);
// ---- title / end art as CSS variables (the start and debrief panels paint a banner from them)
function artVars(){const set=(k,f)=>pre(f,()=>R.style.setProperty(k,'url('+MEDIA+f+'.webp)'));
  {const u=unl('cardback'),bf=u==='rift-crown'?'back-rift-crown':'back-default';pre(bf,()=>{R.style.setProperty('--na-back','url('+MEDIA+bf+'.webp)');R.dataset.naback='1'})}
  set('--na-title',phone()?'title-phone':'title');set('--na-end-win','end-win');set('--na-end-lose','end-lose');
  const t=unl('table')==='nebula7'?'table-nebula7':'arena-floor';pre(t,()=>{R.style.setProperty('--tbl-img','url('+MEDIA+t+'.webp)');if(tblWant!==t){tblWant=t;skin()}});
  pre(phone()?'table-default-phone':'table-default',()=>R.style.setProperty('--tbl-flat','url('+MEDIA+(phone()?'table-default-phone':'table-default')+'.webp)'))}
// ---- 3D mat: the painting is a faint print on the light mat (the unlock Nebula-7 dust swaps it)
let tblWant='',skinPl=null,skinFile='';
function skin(){if(typeof V3==='undefined'||!V3.mat||typeof THREE==='undefined')return;const f=tblWant||'arena-floor';
  if(skinFile!==f&&IMG_OK[f]){skinFile=f;new THREE.TextureLoader().load(MEDIA+f+'.webp',tx=>{try{tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
      if(!skinPl){const M=91.4,g=new THREE.PlaneGeometry(M,M).translate(M/2,M/2,0);skinPl=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.16,depthWrite:false,toneMapped:false}));
        skinPl.rotation.x=-Math.PI/2;skinPl.position.set(0,.01,M);skinPl.renderOrder=-2;V3.mat.add(skinPl)}else{if(skinPl.material.map)skinPl.material.map.dispose();skinPl.material.map=tx;skinPl.material.needsUpdate=true}}catch(e){}})}}
// ---- end banner class on the debrief panel (win / lose)
function endMark(){const d=document.querySelector('#modal .dlg.debrief');if(!d)return;const me=typeof soloSide==='function'?soloSide():-1,w=G&&G.winner;d.dataset.end=(me<0||w==='P'+(me+1)||!w)?'win':'lose'}
// ---- music: five slots, two songs each
const SLOTS=[['tavern','Menu'],['main','Battle'],['fight','Boss fight'],['victory','Victory'],['defeat','Defeat']];
function slot(){
  if(!G||UI.info)return['tavern',0];
  if(G.winner&&G.winner!=='draw'){const me=soloSide();return[(me<0||G.winner==='P'+(me+1))?'victory':'defeat',1]}
  if(!UI.tut&&UI.camp&&UI.camp.boss)return['fight',0];
  return['main',0]}
const HULLART=['lancer','talon','anvil','needle','razor','warden','maul','herald','hauler','keel','kestrel'];   // every hull shows its own picture, ship-<type>.webp; lancer and talon are pictures of the very models on the mat (cut from models/na-*.webp)
const BORROW={envoy:'herald'};   // the envoy shuttle has its own empty slot (ship-envoy.webp, prompt in the inbox README); until it is filled it shows the picture of the closest hull. Move it to HULLART when the file is there
const EXPART={adder:'x10',gnat:'x10',reaver:'x10',barge:'x12',jackal:'x12',mule:'x12',bulwark:'x12',lancer2:'x13',talon2:'x13',homestead:'x14',skiff:'x14',scow:'x14',lurker:'x14',seed:'x14',steadfast:'x17',talonops:'x17',duelist:'x17',prowler:'x17',tallsh:'x19',grappler:'x19',hatchet:'x19',dropship:'x19',bulldog:'x21',brute:'x21',raptor:'x21',harbinger:'x23',stinger:'x23',cradle:'x23',whisper:'x24',fortress:'x24',ferry:'x25',oxen:'x5',longf:'x6',longa:'x6',marf:'x11',mara:'x11',brood:'x15',trader:'x20'};   // hulls of later boxes: exp-<box>-<type>.webp when the picture is there (prompts in next-wave/flow-2d/nebula-aces), else the drawn model
window.paintedShip=s=>{if(EXPART[s.type]){const f='exp-'+EXPART[s.type]+'-'+s.type;return IMG_OK[f]===1?MEDIA+f+'.webp':null}if(BORROW[s.type]&&!HULLART.includes(s.type))s={type:BORROW[s.type]};try{return HULLART.includes(s.type)&&IMG_OK['ship-'+s.type]===1?MEDIA+'ship-'+s.type+'.webp':null}catch(e){return null}};
function boot(){
  try{GXSK.init({dark:true,sets:{'sk-ico':['focus','evade','lock','shield','hull'].map(k=>'icon-'+k),'sk-cards':['white','green','red'].map(k=>'ui-move-card-'+k),'sk-tail':['ui-bubble-tail']}})}catch(e){}
  HULLART.forEach(f=>pre('ship-'+f));
  try{GXMUS.init({key:'na',slots:SLOTS,slot,on:()=>SND.music,toggle:()=>toggleMusic()})}catch(e){}
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="musicpick"]');if(b){e.stopPropagation();GXMUS.open()}},true);
  artVars();setInterval(()=>{try{artVars();skin();endMark()}catch(e){}},800);
  new MutationObserver(()=>{try{endMark()}catch(e){}}).observe(document.getElementById('modal'),{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

// ---------- Sunglaze Journey: map, level card, market, trophies (windows). Rules live in quest-core.js ----------
(function(){if(typeof QUEST==='undefined')return;const Q=QUEST;if(window.QUEST_TABLE)Q.setTable(window.QUEST_TABLE);
const KEY='sgz_quest1';let st=Q.fresh();try{st=Q.load(localStorage.getItem(KEY)||'')}catch(e){}
const saveSt=()=>{try{localStorage.setItem(KEY,Q.save(st))}catch(e){}};
let hintsLeft=0,L0=null,sel=null,win=null,lastRes=null;const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const host=()=>{let h=document.getElementById('qx');if(!h){h=document.createElement('div');h.id='qx';h.hidden=true;document.body.appendChild(h);
  h.addEventListener('click',ev=>{if(ev.target===h){close();return}const b=ev.target.closest('[data-q]');if(b)act(b.dataset.q,b.dataset.v)})}return h};
const MECH={first:'Rival takes first',head:'Rival head start',prism:'Prism tiles',np3:'Two rivals',glaze:'Rival set tiles',gray:'Unmarked wall',colb:'Rival column bonus',np4:'Three rivals',hard:'Deep-thinking masters'};
function stars(n){return '<span class="qs">'+[1,2,3].map(k=>'<i class="'+(k<=n?'on':'')+'">&#9733;</i>').join('')+'</span>'}
function frame(title,body,dock){return '<div class="qwin" role="dialog" aria-label="'+esc(title)+'"><header><h2>'+esc(title)+'</h2><span class="qcoin">'+st.coins+' coins &middot; '+Q.totalStars(st)+' &#9733;</span><button class="qx" data-q="close" aria-label="Close">&times;</button></header><div class="qbody">'+body+'</div>'+(dock||'')+'</div>'}
const DOCK='<nav class="qdock"><button data-q="market">Market</button><button data-q="trophies">Trophies</button><button data-q="quick">Quick play</button></nav>';
function mapHtml(){let h='';Q.AREAS.forEach((A,a)=>{const rows=Q.table().filter(R=>R.a===a);const open=a<Q.OPEN;const as=Q.areaStars(st,a);
  h+='<section class="qarea" style="--tint:'+A.tint+'"><div class="qahead" style="background-image:url(media/'+A.bg+'.webp)"><b>'+(a+1)+'. '+esc(A.n)+'</b><small>'+(open?esc(A.intro)+' &middot; '+as+'/75 &#9733; (boss at '+Q.GATE+')':'Coming soon')+'</small></div><div class="qnodes">';
  for(const R of rows){const u=open&&Q.unlocked(st,R.id),s=st.stars[R.id]||0;h+='<button class="qn'+(R.boss?' boss':'')+(u?'':' lock')+(s?' done':'')+'" data-q="lvl" data-v="'+R.id+'"'+(u?'':' disabled')+' aria-label="Level '+R.id+'">'+(R.boss?'Boss':R.i+1)+(s?stars(s):'')+'</button>'}
  h+='</div>'+(open&&!Q.unlocked(st,(a+1)+'-B')&&st.stars[(a+1)+'-25']?'<p class="qnote">Boss opens at '+Q.GATE+' stars in this area.</p>':'')+'</section>'});return frame('Journey',h,DOCK)}
function lvlHtml(id){const R=Q.table()[Q.idx(id)],d=Q.level(R),f=Q.applyMods(d,Q.mods(st));const riv=d.np-1;
  const lv=d.ai.lv==='easy'?(d.ai.slip>.6?'Gentle':d.ai.slip>.3?'Steady':'Sharp'):d.ai.lv==='normal'?'Skilled':'Master';
  const extra=[];if(f.first===1)extra.push('Rival takes first');if(f.head)extra.push('Rival starts with '+f.head+' points');if(f.glaze)extra.push('Rival starts with '+f.glaze+' set tile'+(f.glaze>1?'s':''));if(f.colb)extra.push('Rival +'+f.colb+' per full column');if(d.ex.prism)extra.push('Prism tiles');if(d.ex.gray)extra.push('Unmarked wall');
  const cons=Object.keys(st.cons).map(k=>'<button class="qchip'+(st.armed.indexOf(k)>=0?' on':'')+'" data-q="arm" data-v="'+k+'">'+esc(Q.SKI[k].name)+' x'+st.cons[k]+'</button>').join('');
  const b='<p class="qbig">'+(d.boss?'Boss of ':'')+esc(Q.AREAS[d.a].n)+'</p><p>'+riv+' '+lv+' rival'+(riv>1?'s':'')+(extra.length?' &middot; '+extra.join(' &middot; '):'')+'</p>'+
   (typeof Q.intro==='function'&&Q.intro(R)?'<div class="qintro"><b>New here</b><p>'+esc(Q.intro(R))+'</p></div>':'')+'<ul class="qrules"><li>'+stars(1)+' Win'+(d.min?' with '+d.min+'+ points':'')+'</li><li>'+stars(2)+' Win with '+f.s2+'+ points</li><li>'+stars(3)+' Win by '+f.m3+'+ points</li></ul>'+
   '<p>Best: '+(st.best[id]||'-')+' &middot; '+stars(st.stars[id]||0)+' &middot; reward up to '+Q.coins(d,3,0,f)+' coins'+(f.hints?' &middot; '+f.hints+' coach hint'+(f.hints>1?'s':''):'')+'</p>'+(cons?'<p class="qlab">Use once:</p><div class="qchips">'+cons+'</div>':'')+
   '<div class="qacts"><button class="btn go" data-q="play" data-v="'+id+'">Play</button><button class="btn" data-q="map">Map</button></div>';return frame('Level '+id,b)}
function marketHtml(){let h='<p>Equipped '+st.equip.length+'/'+st.slots+'. Tap an owned skill to equip or remove it (free).</p>'+(st.equip.length?'<div class="qacts"><button class="btn" data-q="respec">Clear all slots (free)</button></div>':'');for(let t=1;t<=5;t++){const op=Q.tierOpen(st,t);h+='<h3>Tier '+t+(op?'':' &middot; opens after '+Q.TIER_AT[t-1]+(Q.TIER_AT[t-1]>1?' bosses':' boss'))+'</h3><div class="qgrid">';
  for(const s of Q.SK.filter(s=>s.tier===t)){const own=!!st.own[s.id],eq=st.equip.indexOf(s.id)>=0;let btn;
    if(s.kind==='perm'&&own)btn='<button data-q="eq" data-v="'+s.id+'" class="'+(eq?'on':'')+'">'+(eq?'Equipped':'Equip')+'</button>';else if(own)btn='<span class="qown">Owned</span>';
    else btn='<button data-q="buy" data-v="'+s.id+'"'+(op&&st.coins>=s.price?'':' disabled')+'>'+s.price+'</button>';
    h+='<div class="qsk'+(op?'':' lock')+'"><b>'+esc(s.name)+'</b><small>'+esc(s.text)+(s.kind==='cons'?' (one use'+(st.cons[s.id]?', have '+st.cons[s.id]:'')+')':'')+'</small>'+btn+'</div>'}h+='</div>'}return frame('Market',h)}
function trophHtml(){let h='<h3>Area chests</h3><div class="qgrid">';Q.AREAS.forEach((A,a)=>{h+='<div class="qsk'+(st.chests[a]?'':' lock')+'"><b>'+esc(A.n)+'</b><small>'+(st.chests[a]?'Chest opened: '+(500+600*a)+' coins':'Beat the boss')+'</small></div>'});
  h+='</div><h3>Milestones</h3><div class="qgrid">';for(const [n,name] of Q.MILE)h+='<div class="qsk'+(st.unl.indexOf(name)>=0?'':' lock')+'"><b>'+esc(name)+'</b><small>'+n+' stars'+(st.unl.indexOf(name)>=0?' &middot; unlocked':'')+'</small></div>';
  h+='</div>';if(st.unl.length&&typeof Q.setPal==='function'){h+='<h3>Palette</h3><div class="qchips"><button class="qchip'+(st.pal<0?' on':'')+'" data-q="pal" data-v="-1">Default</button>';
   Q.MILE.forEach(([n,name],i)=>{if(st.unl.indexOf(name)>=0)h+='<button class="qchip'+(st.pal===i?' on':'')+'" data-q="pal" data-v="'+i+'">'+esc(name)+'</button>'});h+='</div>'}
  h+='<p>Played '+st.plays+' &middot; won '+st.wins+'</p>';return frame('Trophies',h)}
function resHtml(){const r=lastRes;const b='<p class="qbig">'+(r.res.won?'Level won':'Not this time')+'</p><p>'+stars(r.res.stars)+'</p><p>Score '+r.res.score+' &middot; margin '+(r.res.margin>0?'+':'')+r.res.margin+'</p><p>+'+r.out.coins+' coins'+(r.out.chest?' &middot; chest +'+r.out.chest:'')+(r.out.unl.length?' &middot; unlocked '+esc(r.out.unl.join(', ')):'')+'</p>'+
  '<div class="qacts">'+(r.next?'<button class="btn go" data-q="lvl" data-v="'+r.next+'">Next level</button>':'')+'<button class="btn" data-q="play" data-v="'+r.id+'">Replay</button><button class="btn" data-q="map">Map</button></div>';return frame('Level '+r.id,b)}
function show(w,v){win=w;sel=v;const h=host();h.innerHTML=w==='map'?mapHtml():w==='lvl'?lvlHtml(v):w==='market'?marketHtml():w==='trophies'?trophHtml():resHtml();h.hidden=false;document.body.classList.add('qopen')}
function close(){const h=host();h.hidden=true;h.innerHTML='';win=null;document.body.classList.remove('qopen')}
function act(a,v){if(a==='close'){close();if(!G)openStart();return}if(a==='map'||a==='market'||a==='trophies'||a==='lvl')return show(a,v);
  if(a==='quick'){close();openStart();return}if(a==='buy'){Q.buy(st,v);if(Q.SKI[v].kind==='perm')Q.equip(st,v);saveSt();return show('market')}
  if(a==='eq'){if(!Q.unequip(st,v))Q.equip(st,v);saveSt();return show('market')}if(a==='arm'){if(st.armed.indexOf(v)>=0)st.armed.splice(st.armed.indexOf(v),1);else Q.arm(st,v);saveSt();return show('lvl',sel)}
  if(a==='respec'){if(typeof Q.respec==='function')Q.respec(st);saveSt();return show('market')}
  if(a==='pal'){if(typeof Q.setPal==='function'&&Q.setPal(st,+v)){saveSt();wearPal()}return show('trophies')}
  if(a==='play')return play(v)}
function wearPal(){try{document.body.dataset.qpal=String(st.pal)}catch(e){}}
function play(id){const d=Q.level(Q.table()[Q.idx(id)]);const m=Q.mods(st),f=Q.applyMods(d,m);close();
  if(!L0)L0={slip:LVL.easy.slip,k:LVL.easy.k};const RO=typeof sgRoster==='function'?sgRoster():[];
  setSeed((d.seed^(st.plays*7919))>>>0);UI.setup&&(UI.modal=null);
  newGame({np:d.np,ex:d.ex,seats:['human'].concat(Array(d.np-1).fill('ai')),names:[PNAMES[0]].concat(RO.slice((d.a*2)%Math.max(1,RO.length)).concat(RO).slice(0,d.np-1).map(r=>r.nm)),lv:['normal'].concat(Array(d.np-1).fill(d.ai.lv))});
  DEFSEED=null;Q.applyLevel({G,P,WALLCOL,LVL},f);G.qf=f;G.qarm=st.armed.slice();hintsLeft=f.hints;UI.coach=hintsLeft>0;document.body.classList.add('quest');
  lg('Journey level '+id+': '+Q.AREAS[d.a].n+'.','big');UI.modal=null;resetScene();refresh();try{schedule()}catch(e){}}
function restore(){if(L0){LVL.easy.slip=L0.slip;LVL.easy.k=L0.k}if(typeof campLvlReset==='function')campLvlReset();document.body.classList.remove('quest')}
setInterval(()=>{if(!G||!G.quest||!G.over||G.qdone)return;G.qdone=1;const k=Q.idx(G.quest),d=Q.level(Q.table()[k]);const f=G.qf||Q.applyMods(d);const res=Q.result(d,G,f);
  st.armed=(G.qarm||[]).filter(x=>st.cons[x]>0);const out=Q.record(st,d,res,f);saveSt();restore();const nx=Q.table()[k+1];lastRes={id:d.id,res,out,next:res.won&&nx&&Q.unlocked(st,nx.id)?nx.id:null};setTimeout(()=>show('res'),1600)},400);
if(typeof performMove==='function'){const pm=performMove;performMove=function(m,s){const q=G&&G.quest&&!G.over&&m&&m.act==='take'&&(s===undefined?sideToAct():s)===0&&UI.coach;const r=pm.apply(this,arguments);
  if(q&&r&&r.success){hintsLeft--;if(hintsLeft<=0)UI.coach=false}return r}}
if(st.pal===0&&st.unl.indexOf('Sun palette')<0)st.pal=-1;wearPal();window.questOpen=()=>show('map');window.questState=()=>st;
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ui="journey"]');if(b){ev.stopPropagation();show('map')}},true);
try{const u=new URLSearchParams(location.search);if(u.get('journey')!=null)setTimeout(()=>show(u.get('journey')||'map'),300)}catch(e){}})();

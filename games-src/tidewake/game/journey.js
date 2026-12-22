// ===================== Tidewake: the Journey (page, rules of progress, rewards). Voyages and texts: src/voyages.js. Story: ../STORY.md =====================
// One screen per water: a drawn sea with five stops and your own junk on the route. Text only ever stands on plain paper.
// Progress (localStorage tw_journey): L level 0-2, ex expansions on, v {id:{full:L, base:L, lost:n}}, met {leviathan id:1}, got [gift ids], look {chart,wood,sail,back}
window.JR=(function(){
'use strict';
const LV=['Easy','Medium','Hard'],LVT=['Clumsy rivals, and two charms.','Careful rivals, and one charm.','Sharp rivals, and no charm.'];
const FACE=['osk','wick','harrow','osk','harrow','wick','wick','sabel','wick','sabel','sabel','wick','sabel','wick','harrow','ysolde','sabel','harrow','osk','ysolde'];
const P=Object.assign({L:0,ex:1,v:{},met:{},got:[],look:{}},lsGet('tw_journey',{})),save=()=>lsSet('tw_journey',P);
let sel=null,water=null,view='map',ease=false;
const index=id=>VOYAGES.findIndex(v=>v.id===id),byId=id=>VOYAGES[index(id)],rec=id=>P.v[id]||{},won=id=>rec(id).full!=null||rec(id).base!=null;
const open=i=>i<=0||won(VOYAGES[i-1].id)||(rec(VOYAGES[i-1].id).lost||0)>=2||won(VOYAGES[i].id);   // two losses open the next voyage: losing never blocks
const next=()=>{const i=VOYAGES.findIndex((v,k)=>!won(v.id)&&open(k)&&!(open(k+1)&&k<19&&(rec(v.id).lost||0)>=2));return i<0?VOYAGES.findIndex(v=>!won(v.id)):i};
const cur=()=>{const n=next();return n<0?19:n};
function line(){const n=next();return n<0?'The Far Light burns':n===0&&!rec('v1').lost?'Carry the flame to the Far Light':`Voyage ${n+1} of 20`}
const goalOf=(v,o)=>v.alone?`Stay afloat for ${o.goalTurns} turns.`:v.team?'Be the last team afloat.':'Be the last junk afloat.';
const COLN=['Red','Yellow','Green','Blue','Violet','Orange','Pink','Ivory'];
function crew(v){const mine=(UI.setup||defaultSetup()).seats[0].col,free=[3,2,1,4,5,6,7,0].filter(c=>c!==mine);return v.who.map((w,i)=>({col:free[i],nm:v.who.filter(x=>x===w).length>1?COLN[free[i]]+' '+w.toLowerCase():w}))}
const PIECE={cannon:'Deck Cannon',rift:'Rift Gate',wave:'Rogue Wave',maelstrom:'Maelstrom'},on=v=>!!(v.ex&&P.ex),has=v=>Object.keys(v.ex||{});

// ---------------------------------------------------------------- the sea of one water, drawn at the size of the screen
const SEA=[['#bfe0d4','#a8d1c5','#ecd49b','#b88a45'],['#a3cdca','#8bbcba','#cdb487','#7c6843'],['#86b4c0','#6f9fae','#bdab8a','#6b6150'],['#3a5b72','#2d4a5e','#6a6260','#38343a']];
const STOPS={p:[[[0.26,0.84],[0.7,0.7],[0.3,0.53],[0.7,0.36],[0.34,0.15]],[[0.7,0.84],[0.28,0.69],[0.68,0.52],[0.3,0.35],[0.66,0.15]],[[0.32,0.84],[0.7,0.71],[0.46,0.53],[0.26,0.35],[0.68,0.15]],[[0.68,0.84],[0.3,0.7],[0.7,0.54],[0.32,0.37],[0.58,0.17]]],
 l:[[[.12,.76],[.3,.46],[.5,.7],[.67,.36],[.88,.56]],[[.1,.4],[.28,.7],[.47,.38],[.66,.7],[.87,.4]],[[.11,.72],[.31,.42],[.5,.66],[.7,.8],[.86,.36]],[[.1,.36],[.27,.68],[.47,.44],[.66,.72],[.86,.42]]]};
const rnd=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
function blob(x,y,r,sd,k){const R=rnd(sd*97+11),n=11,p=[];for(let i=0;i<n;i++){const a=i/n*6.2832,q=r*(.72+R()*.42);p.push([x+Math.cos(a)*q*1.25,y+Math.sin(a)*q*(k||.8)])}
  let d='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=(i?'Q'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' ':'M')+(i?m:[(p[0][0]+p[n-1][0])/2,(p[0][1]+p[n-1][1])/2]).map(v=>v.toFixed(1)).join(' ')+(i?'':`Q${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)} ${m.map(v=>v.toFixed(1)).join(' ')}`)}return d+'Z'}
function isle(x,y,r,sd,c){const R=rnd(sd*31+5);let h='';for(const [k,o] of [[1.75,.35],[1.38,.6]])h+=`<path d="${blob(x,y,r*k,sd)}" fill="${c[1]}" fill-opacity="${o}"/>`;
  h+=`<path d="${blob(x,y,r,sd)}" fill="${c[2]}" stroke="#10262d" stroke-width="2.5" stroke-linejoin="round"/>`;
  for(let i=0;i<3;i++){const a=x-r*.6+i*r*.55,b=y-r*.05+R()*r*.2,w=r*(.34+R()*.16);h+=`<path d="M${a.toFixed(1)} ${b.toFixed(1)}l${(w*.55).toFixed(1)} ${(-w*1.25).toFixed(1)} ${(w*.6).toFixed(1)} ${(w*1.25).toFixed(1)}" fill="${c[3]}" stroke="#10262d" stroke-width="2.2" stroke-linejoin="round"/>`}return h}
const lampHouse=(x,y,s,lit)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#10262d" stroke-width="2.5" stroke-linejoin="round">${lit?'<defs><radialGradient id="beam" gradientUnits="userSpaceOnUse" cx="0" cy="-72" r="330"><stop offset="0" stop-color="#ffe49a" stop-opacity=".95"/><stop offset="1" stop-color="#ffe49a" stop-opacity="0"/></radialGradient></defs><g stroke="none" fill="url(#beam)"><path d="M0-72L-330-190V46ZM0-72L330-190V46Z"/><circle cy="-72" r="60"/></g>':''}<path d="M-13 0L-8-60H8L13 0Z" fill="${lit===false?'#1d1a22':'#fff4d8'}"/><path d="M-11-22H11M-9.500-42H9.500" stroke-width="7" stroke="${lit===false?'#38343f':'#c8432f'}"/><path d="M-13 0L-8-60H8L13 0Z" fill="none"/><rect x="-10" y="-80" width="20" height="20" fill="${lit===false?'#0c0b10':'#ffc53d'}"/><path d="M-13-80L0-94L13-80Z" fill="${lit===false?'#1d1a22':'#7a2f1c'}"/></g>`;
function landmarks(w,s,k,W,H){const a=i=>[s[i][0],s[i][1]],R=(i,dx,dy)=>[a(i)[0]+dx*k,a(i)[1]+dy*k];let h='';const at=(p,z,t)=>`<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${(z*k).toFixed(3)})">${t}</g>`;
  const wv='<path d="M-60 40C-46-20-12-56 24-48C52-42 56-10 32 0C35-18 17-24 8-8C-3 16 22 34 62 40Z" fill="#2f7fc4" stroke="#10262d" stroke-width="4" stroke-linejoin="round"/><path d="M-38 24C-28-10-6-32 18-34" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
    pool='<circle r="50" fill="#0d3f4c" stroke="#10262d" stroke-width="3"/><g fill="none" stroke-linecap="round" class="spin"><path d="M42 0A42 42 0 0 0-5-42M-42 0A42 42 0 0 0 5 42" stroke="#fff" stroke-width="6"/><path d="M0-27A27 27 0 0 0-27 4M0 27A27 27 0 0 0 27-4" stroke="#8fd6d0" stroke-width="6"/></g>',
    ring='<circle r="34" fill="#3a1f6b" fill-opacity=".85" stroke="#d9a441" stroke-width="9"/><circle r="39" fill="none" stroke="#10262d" stroke-width="2.5"/><circle r="29" fill="none" stroke="#10262d" stroke-width="2.5"/><path d="M0-19A19 19 0 0 1 19 0M0 19A19 19 0 0 1-19 0" stroke="#d6bcff" stroke-width="5" fill="none" stroke-linecap="round"/>',
    rock='<path d="M-34 14L-20-26L-6-6L6-40L20-8L36 14Z" fill="#4a4549" stroke="#10262d" stroke-width="3" stroke-linejoin="round"/><path d="M-42 16Q-28 8-14 16T14 16T42 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    lev=id=>`<g transform="scale(74)">${TWLOOK.levArt(id)}</g>`;
  if(w===0)h+=lampHouse(...R(0,-62,-6),.95*k)+at(R(1,74,14),.9,lev(1))+at(R(3,-86,34),.9,lev(8))+lampHouse(...R(4,74,2),.62*k);
  if(w===1)h+=at(R(0,-76,-10),.7,rock)+at(R(2,-92,-8),.95,ring)+at(R(3,80,4),.85,lev(4))+at(R(4,-88,6),.95,ring)+at(R(1,78,18),.6,rock);
  if(w===2)h+=at(R(0,92,4),1.05,wv)+at(R(1,-94,0),.8,wv)+at(R(2,-92,22),1.05,pool)+at(R(3,96,6),.85,lev(6))+at(R(4,-90,-4),.7,rock);
  if(w===3)h+=at(R(0,-84,0),.8,rock)+at(R(1,88,0),.9,ring)+at(R(2,-90,10),.95,lev(9))+at(R(3,92,8),.85,pool)+at(R(4,-70,18),.7,rock)+lampHouse(...R(4,78,14),1.25*k,won('v20'));
  return h}
function mapSVG(w,W,H,land){const c=SEA[w],ps=STOPS[land?'l':'p'][w].map(p=>[p[0]*W,p[1]*H]),k=land?Math.min(W/1450,H/900)*1.25:Math.min(1,H/560)*.86,R=rnd(w*777+13);let h=`<rect width="${W}" height="${H}" fill="${c[0]}"/>`;
  for(let i=0;i<5;i++)h+=`<path d="${blob(R()*W,R()*H,(land?H:W)*(.2+R()*.16),i+w*9+40,.6)}" fill="${c[1]}" fill-opacity=".4"/>`;
  const near=(x,y,d)=>ps.some(p=>Math.hypot(p[0]-x,p[1]-y)<d);
  for(let i=0;i<(land?46:26);i++){const x=R()*W,y=R()*H;if(near(x,y,64*k))continue;h+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)}q6-7 12 0t12 0" fill="none" stroke="${w===3?'#6f92a8':'#5b8e90'}" stroke-width="2" stroke-linecap="round"/>`}
  // the chart's own lines: a compass rose and the bearings that run from it
  const cx=land?W*.5:W*.52,cy=land?H*.52:H*.46,cr=land?H*.3:W*.36;for(let i=0;i<16;i++){const a=i/16*6.2832;h+=`<path d="M${(cx+Math.cos(a)*cr).toFixed(0)} ${(cy+Math.sin(a)*cr).toFixed(0)}L${(cx+Math.cos(a)*W*1.2).toFixed(0)} ${(cy+Math.sin(a)*W*1.2).toFixed(0)}" stroke="${w===3?'#8fb0c4':'#3f7478'}" stroke-opacity="${i%2?.16:.3}" stroke-width="1.5"/>`}
  h+=`<image href="media/compass-rose.webp" x="${cx-cr}" y="${cy-cr}" width="${cr*2}" height="${cr*2}" opacity="${w===3?.22:.26}"/>`;
  for(let i=0,n=0;i<60&&n<(land?9:4);i++){const x=R()*W,y=(.12+R()*.8)*H;if(near(x,y,(land?150:88)*k)||Math.hypot(x-cx,y-cy)<cr*.8)continue;n++;h+=isle(x,y,(14+R()*20)*k*(land?1.25:1),i+w*13+200,c)}
  // coasts at the rim of the sheet, more in the first two waters, bare rock at the end
  const rim=land?[[.02,.06,.15],[.98,.96,.17],[.42,.02,.1],[.2,.98,.1],[.98,.04,.09]]:[[.02,.03,.2],[.99,.97,.22],[.99,.52,.13],[.01,.66,.12]];rim.forEach((q,i)=>{if(w===2&&i%2)return;h+=isle(q[0]*W,q[1]*H,q[2]*(land?H*1.1:W),i+w*7+3,c)});
  h+=landmarks(w,ps,k,W,H);
  const path=(a,b,i)=>{const dx=b[0]-a[0],dy=b[1]-a[1],s=i%2?-.16:.16;return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0]+b[0])/2-dy*s).toFixed(1)} ${((a[1]+b[1])/2+dx*s).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`};
  for(let i=0;i<4;i++){const g=w*5+i,done=open(g+1),d=path(ps[i],ps[i+1],i);h+=`<path d="${d}" fill="none" stroke="#10262d" stroke-width="${done?11:4}" stroke-linecap="round" ${done?'':'stroke-dasharray="2 13"'}/>${done?`<path d="${d}" fill="none" stroke="#ffc53d" stroke-width="5.500" stroke-linecap="round"/>`:''}`}
  const n=cur(),me=(UI.setup||defaultSetup()).seats[0].col;if((n/5|0)===w){const p=ps[n%5],z=74*Math.max(.85,k);h+=`<g transform="translate(${p[0].toFixed(1)} ${(p[1]-(n%5===4?land?92:62:land?74:50)).toFixed(1)}) scale(${z})"><g class="bob">${TWLOOK.junkArt(me,{me:1,wood:TWLOOK.wood,sail:TWLOOK.sail,uid:'map'})}</g></g>`}
  return [`<svg class="seamap" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${h}</svg>`,ps]}
const FLAME='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1C11 6 16 8 16 13A6 6 0 0 1 4 13C4 10 6 9 7 6C8 8 9 8 10 1Z" fill="FILL" stroke="#10262d" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const mark=(t,L)=>`<i class="mk" title="${t==='full'?'Won with expansions':'Won with the base game'}, ${LV[L]}">${FLAME.replace('FILL',t==='full'?'#ffb21f':'#dfe7ea')}<em>${'EMH'[L]}</em></i>`;
const marks=id=>{const r=rec(id);return (r.full!=null?mark('full',r.full):'')+(r.base!=null?mark('base',r.base):'')};
// a voyage without expansion pieces has one kind of win: the gold flame
function stopsHTML(w,ps){return ps.map((p,i)=>{const g=w*5+i,v=VOYAGES[g],o=open(g),me=g===cur();
  return `<button type="button" class="stop${won(v.id)?' won':''}${o?'':' shut'}${me?' cur':''}${v.boss?' boss':''}${v.id===sel?' sel':''}" style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px" data-j="stop" data-id="${v.id}" aria-label="Voyage ${g+1}, ${esc(v.nm)}${won(v.id)?', won':o?'':', not open yet'}"><span class="d">${v.boss?`<img alt="" src="media/camp-${v.boss.toLowerCase()}.webp">`:''}<b>${g+1}</b></span><span class="n">${esc(v.nm)}${marks(v.id)}</span></button>`}).join('')}

// ---------------------------------------------------------------- the briefing: goal, what is new, who sails
function brief(v){const i=index(v.id),e=on(v),o=voyageGame(v,P.L,e,ease),r=rec(v.id),me=(UI.setup||defaultSetup()).seats[0].col,ch=charmsFor();
  if(!open(i))return `<div class="brf"><h2>${i+1}. ${esc(v.nm)}</h2><p>This voyage opens when you have sailed the one before it.</p></div>`;
  return `<div class="brf"><h2>${i+1}. ${esc(v.nm)}</h2><div class="say"><img alt="" src="media/camp-${FACE[i]}.webp"><p>${esc(!e&&v.off||v.say)}</p></div>
   <dl><dt>Goal</dt><dd>${goalOf(v,o)}</dd><dt>New</dt><dd>${esc(!e&&v.nwOff||(!e&&v.ex&&pieceLine(v)?'The base game: no extra pieces.':v.nw))}</dd><dt>Sailing</dt><dd class="cr"><span><i class="tok">${tokSVG(me)}</i>You</span>${crew(v).map(c=>`<span><i class="tok">${tokSVG(c.col)}</i>${esc(c.nm)}</span>`).join('')}</dd>
   ${v.calm?'':`<dt>Sea</dt><dd>${o.startLev||o.soloLev?(o.startLev||o.soloLev)-(o.early.length)+' leviathans':''}${e?', '+has(v).map(k=>PIECE[k]).join(', '):''}</dd>`}<dt>Charms</dt><dd>${ch?`${ch}. Osk's charm undoes one sinking.`:'None at Hard.'}</dd></dl>
   ${v.ex?sw(e,'data-j="ex"','Expansions',e?'On: '+has(v).map(k=>PIECE[k]).join(', '):'Off: the base game. A win still counts, with a silver flame.'):''}
   ${r.lost&&!won(v.id)?sw(ease,'data-j="ease"','Easier this time','One more charm and clumsier rivals'):''}</div>`}
const pieceLine=v=>/Cannon|Rift|Wave|wave|Maelstrom|cannons|pieces/.test(v.nw)&&!v.nwOff;
const charmsFor=()=>CHARMS[P.L]+(ease?1:0);

// ---------------------------------------------------------------- the pages
const isLand=()=>innerWidth>innerHeight&&innerWidth>=1000;
function levelRow(){return `<div class="lvl"><span>Difficulty of the journey</span>${ch('data-j="L"',P.L,LV.map((t,i)=>[i,t]),'Difficulty of the journey')}<small>${LVT[P.L]}</small></div>`}
function html(){if(water==null)water=cur()/5|0;if(!sel||view==='map'&&(index(sel)/5|0)!==water)sel=VOYAGES[(cur()/5|0)===water?cur():water*5].id;
  if(view==='cabin')return cabin();const v=byId(sel),i=index(sel);
  const head=`<header class="jh"><button type="button" class="bn bk" data-pg="home"><span>Back</span></button><div class="wn"><button type="button" data-j="water" data-d="-1" aria-label="The water before"${water?'':' disabled'}><svg viewBox="0 0 24 24"><path d="M15 4L7 12L15 20"/></svg></button><h1>${WATERS[water].nm}</h1><button type="button" data-j="water" data-d="1" aria-label="The next water"${water<3?'':' disabled'}><svg viewBox="0 0 24 24"><path d="M9 4L17 12L9 20"/></svg></button></div><button type="button" class="bn bk" data-j="cabin"><span>Cabin</span></button></header>`;
  const go=open(i)?bt('Start voyage '+(i+1),'data-j="sail"',{go:1}):bt('Start voyage '+(i+1),'disabled',{go:1});
  if(isLand())return head+`<div class="sea"></div><aside class="jp">${levelRow()}<div class="jb">${brief(v)}</div>${go}</aside>`;
  if(view==='brief')return `<div class="pg"><header><button type="button" class="bn bk" data-j="map"><span>Back</span></button><h1>${WATERS[i/5|0].nm}</h1></header><div class="pgb">${brief(v)}</div><footer>${go}</footer></div>`;
  return head+`<div class="sea"></div><footer class="jf">${levelRow()}${bt(`${won(v.id)?'Sail again':'Voyage '+(i+1)}: ${esc(v.nm)}`,'data-j="brief"',{go:1})}</footer>`}
function after(){const e=$('#start .sea'),st=$('#start');st.classList.toggle('jr',view!=='brief'&&view!=='cabin'||isLand()&&view!=='cabin');if(!e)return;const r=e.getBoundingClientRect(),[m,ps]=mapSVG(water,Math.round(r.width),Math.round(r.height),isLand());e.innerHTML=m+stopsHTML(water,ps)}
let tm=0;addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(UI.page==='journey'&&!$('#start').hidden)renderStart()},150)});

// ---------------------------------------------------------------- my cabin: what I won, and the log of leviathans met
const DEF={sail:[['plain','Plain sail']],wood:[['oak','Oak hull']],chart:[['old','Old chart']],back:[['default','Lantern tile backs']]};
const gifts=k=>DEF[k].map(g=>[g[0],g[1],0]).concat(VOYAGES.map((v,i)=>v.gift&&v.gift[0]===k?[v.gift[1],v.gift[2],i+1]:null).filter(Boolean)),mineIs=(k,id,n)=>!n||P.got.includes(k+':'+id);
function giftArt(k,id){const c=(UI.setup||defaultSetup()).seats[0].col;return k==='sail'?`<img alt="" src="${junkURL(c,{me:1,wood:TWLOOK.wood,sail:id,uid:'g'+id})}">`:k==='wood'?`<img alt="" src="${junkURL(c,{me:1,wood:id,sail:TWLOOK.sail,uid:'w'+id})}">`:k==='chart'?`<img class="wide" alt="" src="media/table-${id==='old'?'default':id}.webp">`:k==='back'?`<img class="tall" alt="" src="media/back-${id}.webp">`:'<img alt="" src="media/ui-node-done.webp">'}
function cabin(){const pick=(k,t)=>`<section><h2>${t}</h2><div class="gf ${k}">${gifts(k).map(([id,nm,n])=>{const ok=mineIs(k,id,n),is=(k==='back'?P.look.back||'default':TWLOOK[k])===id;return `<button type="button" ${ok?`data-j="look" data-k="${k}" data-v="${id}"`:'disabled'} aria-pressed="${is}">${giftArt(k,id)}<span>${ok?nm:'Voyage '+n}</span></button>`}).join('')}</div></section>`;
  const met=LEV.filter(l=>P.met[l.id]).length;
  return `<div class="pg cab"><header><button type="button" class="bn bk" data-j="map"><span>Back</span></button><h1>My cabin</h1></header><div class="pgb">${pick('sail','Sails')}${pick('wood','Hulls')}${pick('chart','Charts')}${pick('back','Tile backs')}
   <section><h2>Leviathans met: ${met} of 10</h2><div class="mdl"><img alt="" src="models/leviathan.webp"><p>Every leviathan that rises on your chart is written down here.</p></div><div class="lg">${LEV.map(l=>P.met[l.id]?`<figure><img alt="" src="${l.id===8?'media/camp-saltshade.webp':l.id===9?'media/camp-crown.webp':levURL(l.id,140)}"><figcaption>${l.nm}</figcaption></figure>`:`<figure class="un"><img alt="" src="${levURL(l.id,140)}"><figcaption>Not met yet</figcaption></figure>`).join('')}</div></section></div></div>`}
function wear(k,id){P.look[k]=id;save();dress()}
function dress(){const l=P.look;window.TWBACK='back-'+(l.back||'default');TWLOOK.apply({chart:l.chart||'old',wood:l.wood||'oak',sail:l.sail||'plain'})}

// ---------------------------------------------------------------- sailing
function sail(id){const v=byId(id||UI.jr&&UI.jr.id||sel),e=on(v),g=voyageGame(v,P.L,e,ease),cr=crew(v),s=defaultSetup();
  g.names=['You'].concat(cr.map(c=>c.nm));s.np=v.np;s.variant=g.variant;s.noMon=g.noMon;s.exp=g.exp;s.seats.forEach((x,i)=>{x.h=i===0;if(i&&cr[i-1])x.col=cr[i-1].col;x.lv=g.lv[i]||'normal'});
  startGame(JSON.parse(JSON.stringify(s)),{game:g,jr:{id:v.id,L:P.L,on:e,ease,charms:charmsFor(),push:g.push}})}
function meet(){if(!G||typeof lessonOn==='function'&&lessonOn())return;let n=0;for(const m of G.mons)if(m.k==='L'&&!P.met[m.id]){P.met[m.id]=1;n=1}if(n)save()}
// a sinking with a charm left: hold everything and ask
function check(){const j=UI.jr;UI.charmAsk=!!(j&&j.charms>0&&UI.snap&&G&&!G.ships[0].alive&&!(G.over&&(G.over.win||[]).includes(0)))}
function charmHTML(){const j=UI.jr,c=causeOf(G.ships[0].out);return `<div class="prompt" data-charm="1"><h4>Osk's charm glows</h4><p>Your junk sank: ${esc(c.t)}</p><p>Take back your last move? The dice will fall differently.</p><div class="row"><button class="btn pri" data-j="charm">Use the charm (${j.charms} left)</button><button class="btn" data-j="sink">Let it sink</button></div></div>`}
function useCharm(yes){const j=UI.jr;UI.charmAsk=false;if(!yes){j.charms=0;overCheck();render();schedule();return}
  const n=--j.charms;rewindLast();G.rng=(G.rng^0x9E3779B9*(n+1))|0;saveAll();sfx('confirm')}
// the end of a voyage
const HINT={edge:'Turn inwards early: keep two squares between you and the edge.',mon:'Look where the gold line ends. A leviathan on that square is the end.',crush:'Do not stop next to a leviathan: it swims one square when it wakes.',block:'Keep one empty square between your bow and every leviathan.',collision:'Do not end on a line another junk is waiting on.',wave:'Stay out of the blue row, or cross it early while its number is low.',maelstrom:'The Maelstrom moves on calm rolls. Keep two squares away.',rift:'Lay the gate far from the edge.'};
function finish(){const j=UI.jr;if(!j||j.done)return;const v=byId(j.id),r=P.v[j.id]=P.v[j.id]||{},w=(G.over.win||[]).includes(0);j.done=w?'won':'lost';j.first=!won(j.id);
  if(w){const k=j.on||!v.ex?'full':'base';r[k]=Math.max(r[k]==null?-1:r[k],j.L);r.lost=0;ease=false;if(v.gift){const id=v.gift[0]+':'+v.gift[1];if(!P.got.includes(id)){P.got.push(id);j.gift=v.gift;if(v.gift[0]!=='title')P.look[v.gift[0]]=v.gift[1]}}}
  else{r.lost=(r.lost||0)+1}save();if(j.gift)dress()}
function overHTML(){finish();const j=UI.jr,v=byId(j.id),i=index(j.id),w=j.done==='won',r=rec(j.id),c=w?null:causeOf(G.ships[0].out);
  const g=j.gift?`<div class="gift">${giftArt(j.gift[0],j.gift[1])}<p><b>${j.gift[0]==='title'?'You are the '+j.gift[2]:'New: '+j.gift[2]}</b><br>${j.gift[0]==='title'?'The journey is complete.':'It is on your table now. More in your cabin.'}</p></div>`:'';
  const nx=i<19?`<button class="btn pri" data-j="nextv">${(i+1)%5?'Next voyage':'On to '+WATERS[(i+1)/5|0].nm}</button>`:'<button class="btn pri" data-j="chart">See the Far Light</button>';
  return `<div class="prompt jo" data-over="1"><div class="tw-endart ${w?'win':'lose'}" aria-hidden="true"></div><h4>${w?(j.on||!v.ex?'':'')+'Voyage '+(i+1)+' won':'You sank'} ${w?mark(j.on||!v.ex?'full':'base',j.L):''}</h4>
   ${w?`<p>${esc(v.end)}</p>${g}`:`<p class="why"><b>Why:</b> ${esc(c.t.replace(/^./,x=>x.toUpperCase()))}</p><p>${HINT[c.k]||'Every captain sinks now and then.'}${r.lost>=2&&i<19?' <b>The next voyage is open too.</b>':''}</p>`}
   <div class="row">${w?nx:'<button class="btn pri" data-j="easier">Again, but easier</button><button class="btn" data-j="again">Try again</button>'}<button class="btn" data-j="chart">Sea chart</button></div></div>`}
function toMap(id){view='map';sel=id||null;water=id?index(id)/5|0:null;showStart();goPage('journey')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-j]');if(!b||b.disabled)return;const a=b.dataset.j,D=b.dataset;e.stopPropagation();sfx(a==='sail'?'confirm':'click');
  switch(a){
  case 'stop':if(sel!==D.id){ease=false}sel=D.id;if(!isLand())view='brief';break;
  case 'brief':view='brief';break;case 'map':view='map';break;case 'cabin':view='cabin';break;
  case 'water':water=Math.max(0,Math.min(3,water+ +D.d));view='map';sel=null;break;
  case 'L':P.L=+D.v;save();break;case 'ex':P.ex=P.ex?0:1;save();break;case 'ease':ease=!ease;break;
  case 'look':wear(D.k,D.v);break;
  case 'sail':sail(sel);return;
  case 'charm':useCharm(true);return;case 'sink':useCharm(false);return;
  case 'again':ease=false;sail(UI.jr.id);return;case 'easier':ease=true;sail(UI.jr.id);return;
  case 'nextv':{const n=VOYAGES[index(UI.jr.id)+1].id;toMap(n);if(!isLand()){view='brief';renderStart()}return}
  case 'chart':toMap();return}
  const y=($('#start .pgb,#start .jb')||{}).scrollTop||0;renderStart();const p=$('#start .pgb,#start .jb');if(p&&(a==='look'||a==='ex'||a==='ease'))p.scrollTop=y},true);
// ---------------------------------------------------------------- joins to the table
{const _sg=startGame;startGame=function(s,o){UI.charmAsk=false;UI.jr=o&&o.jr||null;CAMP_PUSH=UI.jr&&UI.jr.push||null;return _sg.apply(this,arguments)};
 const _rs=resumeSaved;resumeSaved=function(){UI.charmAsk=false;UI.jr=lsGet('tw_ui1',{}).jr||null;CAMP_PUSH=UI.jr&&UI.jr.push||null;return _rs.apply(this,arguments)};
 const _ks=kitSync;kitSync=function(){const r=_ks.apply(this,arguments);try{meet()}catch(e){}return r};
 const _ss=showStart;showStart=function(){UI.charmAsk=false;UI.jr=null;view='map';sel=null;water=null;return _ss.apply(this,arguments)}}
dress();
return {html,after,line,byId,index,sail,check,charmHTML,overHTML,finish,progress:P,won};
})();

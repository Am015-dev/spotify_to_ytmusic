// ---------- title, quick game with orders, the journey (map, stop card, Market), tools in play, the lines and buttons on the result ----------
// Words: ../../journey.json. Progress, coins, orders, surprise: journey-core.js. The palace: journey-map.js. The rules themselves: engine.js.
var JY=(function(){
const J=window.JOURNEY,C=SGJ,N=J.stops.length,KEY='sgz_journey2',LV=['Easy','Medium','Hard'];C.init(J);
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}},rnd=n=>Math.floor(Math.random()*n);
function first(){const own=ls(KEY);if(own)return C.load(own);   // the old Story and the old 208 levels count: stops, coins and what was bought come along (their saves stay untouched)
  let q=null,s=[];try{q=JSON.parse(ls('sgz_quest1'))}catch(e){}
  try{const ch=JSON.parse(ls('gns-campaign-sunglaze')).ch;s=Object.keys(ch).filter(c=>ch[c]&&ch[c].beaten)}catch(e){}
  return C.convert(q,s)||C.fresh()}
let st=first();const keep=()=>{try{localStorage.setItem(KEY,C.save(st))}catch(e){}};
const cast=id=>J.cast[id],pic=id=>'media/'+cast(id).portrait,fn=id=>id==='guide'?cast(id).name:cast(id).name.replace(/^(Master|The) /,'').split(' ')[0];
const face=(id,c)=>`<img class="jy-face${c?' '+c:''}" src="${pic(id)}" alt="">`,tool=id=>J.tools.find(t=>t.id===id),order=id=>J.orders.find(o=>o.id===id),theirs=t=>t.replace('tiles you do not take','tiles not taken').replace('one of your racks','one rack').replace('your first','the first').replace('costs you','costs').replace('pay you','pay');   // a tool in a rival's hands
const jbtn=(act,t,c)=>`<button type="button" class="jy-b${c?' '+c:''}" data-jy="${act}">${t}</button>`;
const X='<button type="button" class="jy-x" data-jy="shut" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
// ---- starting a game: o = the engine's options, meta = what the page remembers about it (stop, rule texts, rivals)
function start(o,meta,seed,last){UI.guideNote=null;UI.fx.length=0;UI.fxSeen=0;UI.recap=[];UI.sel=null;UI.tgt=null;UI.adv=null;UI.lastHuman=null;UI.toolm=null;UI.glove=false;UI.modal=null;
  const was=DEFSEED;if(seed!=null)DEFSEED=seed>>>0;newGame(o);DEFSEED=was;Object.assign(G,meta);G.cfg={o,meta};if(last)G.last=last;UI.modal=null;shut(true);resetScene();refresh();try{schedule()}catch(e){}}
const styleOf=nm=>{const r=sgRoster().find(x=>x.nm===nm);return r?r.style:null};
// ---- quick game
function begin(ord){const o=UI.setup,seats=o.seats.slice(0,o.np),RO=sgRoster(),ri=Math.max(0,RO.findIndex(r=>r.id===(o.rival||'tamsin')));let k=0;const ids=[];
  const names=seats.map((s,i)=>{if(s!=='ai'||!RO.length)return PNAMES[i];const r=RO[(ri+(k++))%RO.length];ids.push(r.id);return r.nm});
  start({np:o.np,seats,names,lv:o.lv.slice(0,o.np),ex:Object.assign({},o.ex),mode:seats.every(s=>s==='ai')?'ai':'x',style:names.map((n,i)=>seats[i]==='ai'?styleOf(n):null),order:ord||null},{riv:ids})}
function rivals(){const o=UI.setup,RO=sgRoster(),ri=Math.max(0,RO.findIndex(r=>r.id===(o.rival||'tamsin')));return o.seats.slice(1,o.np).filter(s=>s==='ai').map((s,i)=>RO[(ri+i)%RO.length].id)}
const pay=o=>({id:o.id,pay:o.pay});
function orders(stop){const riv=stop!=null?J.stops[stop].rivals:rivals();if(stop==null&&(NET.on||UI.setup.seats.slice(0,UI.setup.np).filter(s=>s==='human').length!==1||!riv.length))return begin();
  const d=C.drawOrders(rnd,3+riv.length);UI.ord={stop:stop==null?null:stop,mine:d.slice(0,3),riv:d.slice(3),ids:riv};UI.modal='orders';sfx('click');render()}
function rec(id){const r=st.rec.riv[id];return r?`You ${r[0]}, ${fn(id)} ${r[1]}`:'Not played yet'}
function ordersHtml(){const o=UI.ord;if(!o)return '';const s=id=>J.styles[cast(id).style];
  return `<div class="mbox jy-ord"><div class="jy-hd"><h2>Choose your order</h2><button type="button" class="jy-back" data-jy="${o.stop!=null?'map':'quick'}">Back</button></div><p class="jy-p">An extra goal that pays at the end.</p>
   <div class="jy-os">${o.mine.map((q,i)=>`<button type="button" class="jy-o" data-jy="ord:${i}">${mini(q.id)}<span><b>${q.name}</b><span>${q.text}</span></span><em>+${q.pay}</em></button>`).join('')}</div>
   <div class="jy-rv">${o.ids.map((id,i)=>`<div>${face(id)}<span><b>${fn(id)}</b><span>${o.stop!=null?'':s(id).does+' '}Order: ${o.riv[i].name.toLowerCase()}, +${o.riv[i].pay}.</span>${o.stop!=null?'':`<small>${rec(id)}</small>`}</span></div>`).join('')}</div>
   ${o.stop!=null?'':`<button type="button" class="jy-b" data-ui="story-ok">Play without a secret goal</button>`}</div>`}
// a small wall that shows an order; orders that are not a pattern get a sign of their own
function mini(id){const c=(r,k)=>{if(PAT[id])return PAT[id].some(q=>q[0]===r&&q[1]===k);if(OCOL[id]!=null)return WALLC(r,k)===OCOL[id];return {col1:k===1,rows2:r===1||r===3,many:r<3||(r===3&&k===0),big:(r===2||k===2),trios:WALLC(r,k)<4&&r<3}[id]};
  if(['clean','nosun','suns'].includes(id))return `<svg class="jy-mi" viewBox="0 0 50 50" aria-hidden="true">${id==='clean'?'<rect x="3" y="3" width="44" height="44" rx="5" fill="#fbe9e4" stroke="#a0493a" stroke-width="2"/><path d="M14 26l8 9 15-19" fill="none" stroke="#2f7d46" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':`<use href="#gzsun" x="5" y="5" width="40" height="40"/>${id==='nosun'?'<path d="M8 42L42 8" stroke="#a0302a" stroke-width="5" stroke-linecap="round"/>':''}`}</svg>`;
  let h='';for(let r=0;r<5;r++)for(let k=0;k<5;k++)h+=c(r,k)?`<use href="#gz${WALLC(r,k)}" x="${k*10+.4}" y="${r*10+.4}" width="9.2" height="9.2"/>`:`<rect x="${k*10+.8}" y="${r*10+.8}" width="8.4" height="8.4" rx="1.4" fill="#e6d5ae"/>`;
  return `<svg class="jy-mi" viewBox="0 0 50 50" aria-hidden="true">${h}</svg>`}
function titleHtml(){let sv=null;try{sv=JSON.parse(localStorage.getItem(SAVE))}catch(e){}if(sv&&(!sv.v||sv.over))sv=null;const nx=C.next(st),o=UI.setup,lv={easy:'easy',normal:'medium',hard:'hard'}[o.lv[1]]||'easy';
  if(NET.on)return `<div class="mbox start sg-title"><h2>Sunglaze</h2><div class="acts"><button class="btn go bigb" data-a="netopen">Back to the online lobby</button></div></div>`;
  return `<div class="mbox start jy-title"><h2>Sunglaze</h2><p class="lede">Take tiles, fill your wall. Most points wins.</p>
   ${sv?`<button type="button" class="jy-b go bigb" data-ui="continue">Continue ${sv.jy?'stop '+(sv.jy.i+1):'your game'}</button>`:''}
   <div class="jy-two"><button type="button" class="jy-b lg${sv?'':' go bigb'}" data-ui="start"><b>Play</b><span>${o.np===2?'Against '+fn(rivals()[0]||'tamsin'):o.np+' players'}, ${lv}, ${(n=>n?n+' extra'+(n>1?'s':''):'base box')(exNames(o.ex).length)}</span></button><button type="button" class="jy-b" data-jy="quick">Change</button></div>
   <button type="button" class="jy-b lg" data-ui="journey"><b>Journey</b><span>${nx<0?'The sun is set. Play any stop again':nx===0?'Build the great sun, in 24 games':`Stop ${nx+1} of ${N}: ${J.stops[nx].name}`}</span></button>
   <div class="jy-go2"><button type="button" class="jy-b" data-a="tutorial">Practise one rule</button><button type="button" class="jy-b" data-a="boxes">Boxes and cards</button></div></div>`}
const EXNAME={odd:'Odd kilns',gold:'Gold kilns',mix:'Mixed kiln',big:'Big kiln'},GLASSNAME={x2:'Glass doubling',bonus:'Glass bonus'};
// the extras of a player's ex: prism, one special kiln, a glass board (the unmarked wall is part of the base box)
const exNames=ex=>[ex.prism&&'Prism tiles',ex.kilns&&EXNAME[ex.kilns],GLASSNAME[ex.glass]].filter(Boolean);
function exBlock(ex){const names=exNames(ex),n=names.length;
  const sw=(k,t,d,on)=>`<button type="button" class="jy-sw${on?' on':''}" aria-pressed="${on?'true':'false'}" data-jy="sw:${k}"><b>${t}</b><span>${d}</span></button>`;
  return `<section class="jy-ex" aria-label="Extras"><p class="jy-exh">${n?`With ${n} extra${n>1?'s':''}: ${names.join(', ')}`:'Base box only'}</p>
    <div class="jy-exq">${jbtn('base','Base box only',n?'':'on')}${jbtn('allx','All extras',ex.prism&&ex.kilns==='odd'?'on':'')}</div>
    <div class="jy-sws">${sw('prism','Prism tiles','A prism tile stands for any colour.',!!ex.prism)}${sw('odd','Odd kilns','Two kilns: one keeps, one shares.',ex.kilns==='odd')}${sw('gold','Gold kilns','Kilns that pull and add tiles.',ex.kilns==='gold')}${sw('mix','Mixed kiln','One tile of each colour.',ex.kilns==='mix')}${sw('big','Big kiln','Six tiles, and it opens last.',ex.kilns==='big')}</div>
    <p class="jy-exn">One special kiln set at a time.</p></section>`}
function quickHtml(){const o=UI.setup,RO=sgRoster(),cur=o.rival||'tamsin',s=J.styles[cast(cur).style],R=st.rec,seg=(n,v,c)=>`<div class="qrow"${c||''}><span>${n}</span><div class="seg">${v.map(([a,t,on])=>`<button type="button" class="${on?'on':''}" ${a}>${t}</button>`).join('')}</div></div>`;
  return `<div class="mbox start jy-quick"><div class="jy-hd"><h2>Your game</h2><button type="button" class="jy-back" data-jy="title">Back</button></div>
   <div class="sg-rivals" role="radiogroup" aria-label="Rival">${RO.map(r=>`<button type="button" class="sg-rv${r.id===cur?' on':''}" data-rival="${r.id}" role="radio" aria-checked="${r.id===cur}" aria-label="${r.nm}"><img src="media/${r.pic}" alt=""></button>`).join('')}</div>
   <div class="jy-st">${face(cur,'l')}<div><b>${fn(cur)}: ${s.name.toLowerCase()}</b><p>${s.does}</p><p class="b">To win: ${s.beat.charAt(0).toLowerCase()+s.beat.slice(1)}</p><small>${rec(cur)}</small></div></div>
   ${seg('Players',[2,3,4].map(n=>[`data-np="${n}"`,n,o.np===n]))}${seg('Strength',['easy','normal','hard'].map(l=>[`data-alv="${l}"`,l==='normal'?'medium':l,(o.lv[1]||'easy')===l]))}
       ${seg('Wall',(w=>[['painted','Painted'],['unmarked','Unmarked'],['x2','Glass ×2'],['bonus','Glass bonus']].map(([k,t])=>[`data-jy="wall:${k}"`,t,w===k]))(o.ex.glass||(o.ex.gray?'unmarked':'painted')),' data-wall')}
   ${exBlock(o.ex)}
   <div class="jy-go2"><button type="button" class="jy-b go" data-ui="start">Play</button>${jbtn('sur','Surprise me')}</div>
   ${UI.setup.seats.slice(0,o.np).filter(s=>s==='human').length===1?`<button type="button" class="jy-b jy-sg" data-jy="ords"><b>With a secret goal</b><span>Our own idea, not from the box: everybody gets an extra goal.</span></button>`:''}
   ${R.best?`<p class="jy-rec">Your records: best score ${R.best}, biggest win ${R.margin}, best tile +${R.big}${R.clean!=null?`, cleanest win ${R.clean} broken`:''}.</p>`:''}
      <details class="more"><summary>More options</summary>${looks()}
   <div class="seats">${Array.from({length:o.np},(_,i)=>`<div class="seat" style="--pc:${PCOL[i]}"><i></i><b>${PNAMES[i]}</b><button class="btn sm" data-seat="${i}">${o.seats[i]==='human'?IC('person')+' you / a friend':IC('cpu')+' computer'}</button></div>`).join('')}</div>
   <div class="exs"><label class="chk"><input type="checkbox" data-coach="1" ${UI.coach?'checked':''}> <b>Guided game</b> <small>the panel explains each step</small></label></div>${onlineBlock()}</details></div>`}
function looks(){const o=UI.setup,row=(n,v,a,cur,p)=>`<div class="qrow sg-look"><span>${n}</span><div class="sg-thumbs">${v.map(([k,t])=>`<button class="sg-th${a==='back'?' sq':''}${k===cur?' on':''}" data-${a}="${k}" aria-pressed="${k===cur}" aria-label="${t}" title="${t}"><img src="media/${p}-${k}.webp" alt=""></button>`).join('')}</div></div>`;
  return row('Table',[['default','Workshop'],['prism-light','Prism light'],['unmarked-slate','Slate'],['sun-palace','Sun palace']],'tbl',o.table||'default','table')+row('Tile back',[['default','Clay'],['guild-seal','Guild seal'],['lamplight','Lamplight']],'back',o.back||'default','back')}
// ---- surprise me: a fair mix of the stop rules, shown before it is played
function mixUp(){UI.sur=C.surprise(rnd,UI.setup.ex);UI.modal='orders';UI.ord=null;render()}
function surHtml(){const s=UI.sur;return `<div class="mbox jy-ord"><div class="jy-hd"><h2>A surprise mix</h2><button type="button" class="jy-back" data-jy="quick">Back</button></div><div class="jy-rv">${s.rivals.map(id=>`<div>${face(id)}<span><b>${fn(id)}</b><span>${J.styles[cast(id).style].does}</span></span></div>`).join('')}</div>
   <div class="jy-neu"><b>For everyone</b>${s.text.map(t=>`<p>${t}</p>`).join('')}</div><div class="jy-go2">${jbtn('surgo','Play this','go')}${jbtn('sur','Another mix')}</div></div>`}
function surGo(){const s=UI.sur,L=UI.setup.lv[1]||'easy',ai=v=>[null].concat(s.rivals.map(v));start({np:s.np,seats:['human'].concat(s.rivals.map(()=>'ai')),names:['You'].concat(s.rivals.map(fn)),lv:['normal'].concat(s.rivals.map(()=>L)),ex:Object.assign({},s.ex),rule:s.rule,style:ai(id=>cast(id).style)},{sur:1,riv:s.rivals,rtext:s.text})}
// ---- the map and the windows over it
const el=()=>{let e=$('#jy');if(!e){e=document.createElement('div');e.id='jy';e.hidden=true;document.body.appendChild(e);e.addEventListener('keydown',v=>{if((v.key==='Enter'||v.key===' ')&&v.target.closest('.jstop')){v.preventDefault();act(v.target.closest('[data-jy]').dataset.jy)}if(v.key==='Escape')act('shut')})}return e};
let pop=-1;
function shut(all){const e=$('#jy');if(!e)return;const o=e.querySelector('.jy-over');if(o)o.remove();if(all){e.hidden=true;e.innerHTML=''}}
function panel(){const nx=C.next(st);
  if(st.conv&&st.told<1)return `<div class="jy-say"><p>Your old journey came along: ${st.conv.stops} stops are done and you have ${st.conv.coins} coins.</p></div>${jbtn('told','Go on','go')}`;
  if(st.told<1)return `<div class="jy-say"><p>${J.wish}</p></div>${jbtn('told','Begin','go')}`;
  if(st.end&&st.told<3){return `<div class="jy-say">${C.ending(st).map(t=>`<p>${t}</p>`).join('')}</div>${jbtn('told3','The end','go')}`}
  const s=nx<0?null:J.stops[nx],br=C.shards(st);
  return `<div class="jy-nx"><div><b>${s?`Stop ${nx+1}: ${s.name}`:'The great sun is set'}</b><p>${br?`${br} tiles broken so far. Ochre keeps them all.`:s?'Against '+s.rivals.map(fn).join(' and ')+'.':'Play any stop again.'}</p></div>${s?jbtn('card:'+nx,'Play','go'):''}</div>
   <div class="jy-low"><div class="seg" role="group" aria-label="How well the rivals play">${LV.map((l,i)=>`<button type="button" class="${st.lvl===i?'on':''}" data-jy="lvl:${i}" aria-pressed="${st.lvl===i}">${l}</button>`).join('')}</div>${jbtn('market',`Market <i class="jy-c">${st.coins}</i>`)}</div>`}
function map(p){if(p!=null)pop=p;const e=el();UI.modal=null;const m=$('#modal');if(m){m.hidden=true;m.innerHTML='';m.dataset.h=''}e.hidden=false;e.className='';
  e.innerHTML=`<header class="jy-h"><button type="button" class="jy-x" data-jy="title" aria-label="Back to the title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>The Sun Palace</h2><span>${C.count(st)} of ${N} stops</span></header><div class="jy-map"></div><div class="jy-p2">${panel()}</div>`;paint()}
function paint(){const m=$('#jy .jy-map');if(!m)return;const w=m.clientWidth,h=m.clientHeight;if(!w||!h)return;m.innerHTML=JYMAP.svg(w,h,{done:st.done,next:C.next(st),pop,end:st.end,face:i=>pic(J.stops[i].rivals[0]),names:J.stops.map(s=>s.name),places:J.places.map(p=>p.name)});if(pop>=0)setTimeout(()=>{pop=-1},1500)}
addEventListener('resize',()=>{const e=$('#jy');if(e&&!e.hidden&&e.querySelector('.jy-map'))paint()});
function over(h,c){shut();const o=document.createElement('div');o.className='jy-over';o.innerHTML=`<div class="jy-card ${c||''}" role="dialog" aria-modal="true" tabindex="-1">${h}</div>`;el().appendChild(o);try{o.firstChild.focus({preventScroll:true})}catch(e){}}
const says=(who,t)=>who?`<div class="jy-sp">${face(who,'l')}<div><b>${fn(who)}</b><p>${t}</p></div></div>`:`<p class="jy-nar">${t}</p>`;
function card(i){const s=J.stops[i],d=st.done[i],ok=C.open(st,i),sk=s.rivals.map((id,k)=>{const y=s.rstyle&&s.rstyle[k]!=null?s.rstyle[k]:cast(id).style,t=s.rtool&&s.rtool[k];return `<li>${s.who===id?'':face(id)}<span><b>${fn(id)}:</b> ${y?J.styles[y].does.charAt(0).toLowerCase()+J.styles[y].does.slice(1):'plays every way there is.'}${t?` Brings the ${tool(t).name.toLowerCase()}: ${theirs(tool(t).good.charAt(0).toLowerCase()+tool(t).good.slice(1)+' '+tool(t).cost)}`:''}</span></li>`}).join('');
  const own=J.tools.filter(t=>st.own[t.id]),free=!(s.rule&&s.rule.tool),my=st.tool&&tool(st.tool);
  over(`<header><h2>${i+1}. ${s.name}</h2>${X}</header><div class="jy-body">${says(s.who,s.say)}<div class="jy-neu"><b>${s.rule||s.ex||s.orders?'For everyone':'This game'}</b><p>${s.neu}</p></div><ul class="jy-ri">${sk}</ul>
   ${free&&own.length?`<div class="jy-my"><b>Your tool</b><div class="jy-chips">${jbtn('use:','None',st.tool?'':'on')}${own.map(t=>jbtn('use:'+t.id,t.name,st.tool===t.id?'on':'')).join('')}</div>${my?`<p>${my.good} ${my.cost}</p>`:''}</div>`:''}
   ${d?`<p class="jy-was">${d.old?'Done in your old journey.':(d.w>=0?'Won on '+LV[d.w]+'. ':'Played, not won yet. ')+`Fewest broken tiles: ${d.br}.`}</p>`:''}</div>
   <footer>${ok?jbtn('play:'+i,`Play on ${LV[st.lvl]}`,'go')+(d&&!d.old?jbtn('tale:'+i,'Story'):''):`<p>Play stop ${i} first.</p>`}</footer>`)}
function play(i){SGTALE.before(i,()=>{const s=J.stops[i];if(s.orders)return shut(true),orders(i);go2(i)})}
function go2(i,ord){const s=J.stops[i],o=C.setup(i,C.LEVELS[st.lvl],st.tool);if(ord)o.order=ord;const t=[];if(s.rule||s.ex||s.orders||s.rivals.length>1)t.push(s.neu);start(o,{jy:{i,lvl:st.lvl},riv:s.rivals,rtext:s.rule||s.ex?t:[]})}
// ---- the Market: looks and tools with a trade-off
const ICON={tongs:'<path d="M20 8c2 14 4 20 9 27l-7 19M44 8c-2 14-4 20-9 27l7 19" /><circle cx="32" cy="33" r="4"/>',glove:'<path d="M20 56V34l-8-9c-2-4 3-7 6-4l5 5V12c0-5 7-5 7 0v11M30 22V9c0-5 7-5 7 0v14M37 23V12c0-5 7-5 7 0v14c4-3 8 0 6 4l-4 9v17z"/><path d="M20 48h26"/>',sponge:'<path d="M12 26c0-8 8-10 20-10s20 2 20 10v16c0 7-8 8-20 8s-20-1-20-8z"/><circle cx="24" cy="29" r="3"/><circle cx="38" cy="27" r="4"/><circle cx="31" cy="40" r="3"/><circle cx="43" cy="39" r="2.4"/>',plumb:'<path d="M32 6v28"/><path d="M24 34h16l-3 13-5 9-5-9z"/><path d="M22 6h20"/>',wheel:'<circle cx="32" cy="32" r="23"/><path d="M32 9v46M12 21l40 22M12 43l40-22"/><circle cx="32" cy="32" r="6"/>',apron:'<path d="M23 10c0 8 18 8 18 0M23 10l-1 14c-2 4-8 4-8 4v26h36V28s-6 0-8-4l-1-14"/><path d="M24 38h16v9H24z"/>'};
function shot(it){if(!it.kind)return `<svg class="jy-ic" viewBox="0 0 64 64" aria-hidden="true">${ICON[it.id]}</svg>`;const v=it.id.split('-')[1];
  if(it.kind==='tile')return `<svg class="jy-ic pic" viewBox="0 0 64 64" aria-hidden="true">${[0,1,2,3].map(k=>`<svg x="${(k%2)*32+1}" y="${(k>>1)*32+1}" width="30" height="30" viewBox="0 0 100 100">${tileArt(v,k)}</svg>`).join('')}</svg>`;
  return `<i class="jy-ic ${it.kind==='board'?'jb-':'jt-'}${v}"></i>`}
function market(){const e=el();e.hidden=false;const it=i=>{const own=st.own[i.id],on=i.kind?st.look[i.kind]===i.id:st.tool===i.id;
    return `<div class="jy-it${on?' on':''}">${shot(i)}<div><b>${i.name}</b>${i.kind?`<p>${{tile:'New drawings, the same five colours.',board:'A frame for your board.',table:'A new table to play on.'}[i.kind]}</p>`:`<p>${i.good}</p><p class="c">${i.cost}</p>`}</div><span>${own?jbtn('use:'+i.id,on?(i.kind?'On the table':'With you'):'Use',on?'on':'')+jbtn('back:'+i.id,'Give back'):jbtn('buy:'+i.id,`${i.price} <i class="jy-c"></i>`,st.coins<i.price?'no':'')}</span></div>`};
  over(`<header><h2>Market</h2><span class="jy-coins">${st.coins} coins</span>${X}</header><div class="jy-body"><p>Every stop pays 5 coins the first time, won or lost. That buys everything here, and you get the full price back for what you return.</p><h3>Tools</h3><p>Take one along to a stop. Each gives something and costs something, so it changes how you play, not how strong you are.</p><div class="jy-its">${J.tools.map(it).join('')}</div><h3>Looks</h3><div class="jy-its">${J.looks.map(it).join('')}</div></div>`,'mk')}
// ---- looks on the table. The tile sets keep the five colours and the names, only the drawing changes
const M0=MOTIF.slice(),SET={
 garden:[[{d:petals(50,50,6,4,38,13,0),f:'#f5ecd6'},{d:circ(50,50,10),f:'#f0b429'},{d:petals(0,0,5,0,30,8,.2)+petals(100,100,5,0,30,8,3.3),f:'#6fa3e6'}],[{d:petals(50,50,12,8,42,7,0),f:'#fff6d8'},{d:circ(50,50,14),f:'#8a4a10'},{d:circ(50,50,7),f:'#c2471b'}],
  [{d:circ(50,50,36),f:'#f0b27a'},{d:circ(50,50,28),f:'#b8322c'},{d:circ(44,46,18),f:'#f6dcb3'},{d:circ(47,48,12),f:'#8f2420'},{d:circ(49,49,5),f:'#f6dcb3'}],[{d:'M47 92Q44 50 50 8Q56 50 53 92Z',f:'#d9a441'},{d:petals(50,70,2,2,34,9,-.7)+petals(50,70,2,2,34,9,-2.44)+petals(50,42,2,2,30,8,-.7)+petals(50,42,2,2,30,8,-2.44),f:'#f3d27c'}],
  [{d:petals(50,50,6,8,42,7,Math.PI/6),f:'#1f7482'},{d:petals(50,50,6,8,26,5,0),f:'#5fa9b0'},{d:circ(50,50,7),f:'#1f7482'}]],
 sea:[[{d:'M0 30Q12 14 25 30T50 30T75 30T100 30V44Q88 28 75 44T50 44T25 44T0 44ZM0 62Q12 46 25 62T50 62T75 62T100 62V76Q88 60 75 76T50 76T25 76T0 76Z',f:'#f5ecd6'},{d:'M0 46Q12 30 25 46T50 46T75 46T100 46V52Q88 36 75 52T50 52T25 52T0 52Z',f:'#6fa3e6'}],[{d:'M50 88C10 66 8 24 50 12C92 24 90 66 50 88Z',f:'#fff1c2'},{d:'M48 84L22 34L28 30ZM49 84L38 20L45 18ZM51 84L55 18L62 20ZM52 84L72 30L78 34Z',f:'#c2471b'}],
  [{d:starPath(50,52,5,42,17,-Math.PI/2),f:'#f6dcb3'},{d:circ(50,52,6)+circ(50,30,3.5)+circ(70,46,3.5)+circ(30,46,3.5)+circ(62,70,3.5)+circ(38,70,3.5),f:'#8f2420'}],[{d:circ(25,32,20)+circ(75,32,20)+circ(50,66,20)+circ(0,66,20)+circ(100,66,20),f:'#d9a441'},{d:circ(25,37,16)+circ(75,37,16)+circ(50,71,16)+circ(0,71,16)+circ(100,71,16),f:'#222429'},{d:circ(25,38,6)+circ(75,38,6)+circ(50,72,6),f:'#f3d27c'}],
  [{d:snow(50,50,36),f:'#1f7482'},{d:circ(16,18,8)+circ(84,82,8)+circ(84,18,5)+circ(16,82,5),f:'#7fc0c6'},{d:circ(50,50,5),f:'#e9f7f6'}]],
 weave:[[{d:'M10 10H46V24H10ZM10 30H46V44H10ZM54 10H68V46H54ZM74 10H88V46H74ZM10 54H24V90H10ZM30 54H44V90H30ZM54 54H90V68H54ZM54 74H90V88H54Z',f:'#f5ecd6'}],[{d:'M0 20L20 0H34L0 34ZM0 70L70 0H84L0 84ZM16 100L100 16V30L30 100ZM66 100L100 66V80L80 100Z',f:'#fff1c2'},{d:'M42 100L100 42V48L48 100ZM0 48L48 0H54L0 54Z',f:'#c2471b'}],
  [{d:'M50 6L94 50L50 94L6 50Z',f:'#f6dcb3'},{d:'M50 20L80 50L50 80L20 50Z',f:'#8f2420'},{d:'M50 34L66 50L50 66L34 50Z',f:'#f6dcb3'}],[{d:'M12 12H88V88H26V38H62V62H50V50H38V76H76V24H12Z',f:'#d9a441'}],
  [{d:'M46 8H54V92H46ZM8 46H92V54H8Z',f:'#1f7482'},{d:'M18 24L24 18L82 76L76 82ZM76 18L82 24L24 82L18 76Z',f:'#5fa9b0'},{d:starPath(50,50,4,20,9,0),f:'#1f7482'}]]};
function tileArt(v,k){return `<rect width="100" height="100" rx="12" fill="${TBASE[k]}"/>${(SET[v]||M0)[k].map(p=>`<path d="${p.d}" fill="${p.f}"/>`).join('')}<rect x="3" y="3" width="94" height="94" rx="10" fill="none" stroke="${TRIM[k]}" stroke-width="5"/>`}
function dress(){const v=st.look.tile?st.look.tile.split('-')[1]:'',H=document.documentElement;if(dress.v!==v){dress.v=v;for(let k=0;k<5;k++)MOTIF[k]=v?SET[v][k]:M0[k];const d=$('#defs');if(d)d.innerHTML=glazeDefs()}
  for(const k of ['board','table'])H.dataset['jy'+k]=st.look[k]?st.look[k].split('-')[1]:'';if(G)try{render()}catch(e){}}
// ---- every tap on the new screens
function act(a){const [k,v]=a.split(':'),i=+v;if(k!=='tool')sfx('click');
  if(k==='title'){shut(true);return openStart()}if(k==='map')return map();if(k==='quick'){UI.modal='quick';return render()}
  if(k==='wall'||k==='sw'||k==='base'||k==='allx'){const e=UI.setup.ex;   // the extras: every change is saved
    if(k==='base'){e.prism=false;delete e.kilns;delete e.glass;e.gray=false}
    else if(k==='allx'){e.prism=true;e.kilns='odd'}
    else if(k==='wall'){delete e.glass;e.gray=v==='unmarked';if(v==='x2'||v==='bonus'){e.glass=v;e.gray=true}}
    else if(v==='prism')e.prism=!e.prism;
    else if(e.kilns===v)delete e.kilns;else e.kilns=v;   // one special kiln at a time: tapping the on one turns it off
    saveExtras();const q=()=>$('.jy-quick'),y=q()?q().scrollTop:0;render();if(q())q().scrollTop=y;return}if(k==='ords')return orders();if(k==='sur')return mixUp();if(k==='surgo')return surGo();
  if(k==='ord'){const o=UI.ord,L=[pay(o.mine[i])].concat(o.riv.map(pay));return o.stop!=null?go2(o.stop,L):begin(L)}
  if(k==='shut'){if($('#jy .jy-over')){shut();return $('#jy .jy-map')?map():null}return act('title')}
  if(k==='card')return card(i);if(k==='tale')return SGTALE.again(i,st.done[i],st.end);if(k==='play')return play(i);if(k==='market')return market();
  if(k==='lvl'){st.lvl=i;keep();$('#jy .jy-p2').innerHTML=panel();return}if(k==='told'){st.told=1;delete st.conv;keep();map();return C.next(st)===0?card(0):undefined}if(k==='told3'){st.told=3;keep();return map()}
  if(k==='buy'){if(C.buy(st,v)){C.wear(st,v);sfx('place')}else sfx('bad');keep();dress();return re(market)}if(k==='back'){C.refund(st,v);keep();dress();return re(market)}
  if(k==='use'){const c=$('#jy .jy-card.mk');if(!v)st.tool=null;else if(c||st.tool!==v)C.wear(st,v);keep();dress();if(c)return re(market);const m=$('#jy .jy-card footer [data-jy^="play"]');return re(()=>card(+m.dataset.jy.split(':')[1]))}
  if(k==='tool')return toolBtn();if(k==='same'){const g=G,p=g.pl[0];return start(g.cfg.o,g.cfg.meta,g.seed,{score:p.score,won:g.over.win.includes(0)})}
  if(k==='again'){if(G.jy)return go2(G.jy.i,G.cfg.o.order);if(G.sur)return start(G.cfg.o,G.cfg.meta)}if(k==='on'){const j=G.jy.i;if(j===N-1&&st.told<3&&st.end)return SGTALE.end(st.end,()=>map(j));return map(j)}}
function re(f){const b=$('#jy .jy-body'),y=b?b.scrollTop:0;f();const c=$('#jy .jy-body');if(c)c.scrollTop=y}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jy]');if(b){e.stopPropagation();return act(b.dataset.jy)}
  const u=e.target.closest&&e.target.closest('[data-ui="journey"]');if(u){e.stopPropagation();sfx('click');return map()}
  if(UI.modal==='orders'&&e.target.closest('[data-ui="story-ok"]')){e.stopPropagation();return begin()}
  if(e.target.classList&&e.target.classList.contains('jy-over'))act('shut')},true);
// ---- in play: the rule chip, the tool, their window
const act1=p=>p&&p.tool&&TOOLS[p.tool].act&&!p.tu;
function chip(S,hp){let h='';const p=G.pl.find(q=>q.human);if(!p||UI.tut||NET.on)return '';
  if(hp&&act1(hp)&&G.phase==='offer'){const g=hp.tool==='glove',can=g?UI.sel&&UI.sel.src>=0&&gloveOk(UI.sel,hp.i):hp.tool==='tongs'?!UI.sel&&toolMoves(hp.i).length:!UI.sel&&toolMoves(hp.i).length;if(can)h+=`<button class="bf-bossb${UI.toolm||(g&&UI.glove)?' on':''}" data-gxh-avoid data-jy="tool">${UI.toolm?'Cancel':g?(UI.glove?'Glove on':'Glove'):hp.tool==='tongs'?'Tongs':'Sponge'}</button>`}
  if(p.order||(G.rtext&&G.rtext.length)||G.pl.some(q=>q.tool)||G.last){let t='Rule';if(p.order){const [a,b]=orderState(Object.assign({},p,{wall:S.pl[p.i].wall}),p.order.id);t=p.order.id==='big'?(a>=b?'Order kept':'Order'):b>1?`Order ${a}/${b}`:a?'Order kept':['clean','nosun'].includes(p.order.id)?'Order lost':'Order'}else if(!(G.rtext&&G.rtext.length))t=G.pl.some(q=>q.tool)?'Tools':'Same tiles';h+=`<button class="bf-bossb" data-gxh-avoid data-bf="boss" aria-label="Rules, orders and tools of this game">${t}</button>`}
  return h}
function rulesCard(){const li=(a,b)=>`<div class="jy-r"><b>${a}</b><p>${b}</p></div>`;let h='';if(G.rtext&&G.rtext.length)h+=li('For everyone',G.rtext.join(' '));
  for(const p of G.pl){const nm=p.human?'Your':esc(p.nm)+"'s";if(p.order){const o=order(p.order.id),[a,b]=orderState(p,p.order.id);h+=li(`${nm} order: ${o.name}, +${p.order.pay}`,o.text+(p.order.id==='big'?` Best so far: ${p.tr.big}.`:b>1?` Now ${a} of ${b}.`:''))}if(p.tool&&!(G.rule&&G.rule.tool)){const t=tool(p.tool);h+=li(`${nm} tool: ${t.name}`,(p.human?t.good+' '+t.cost:theirs(t.good+' '+t.cost))+(act1(p)||!TOOLS[p.tool].act?'':' Used.'))}}
  if(G.last)h+=li('The same tiles again',`Last time you had ${G.last.score} points.`);return `<div class="bf-card bf-bosscard jy-rc" role="dialog" aria-modal="true" aria-label="Rules of this game">${h}<button class="bf-go" data-bf="close">Close</button></div>`}
const line=t=>{clearTimeout(BF.tipT);BF.tip=t;bfHintSet()};
function toolBtn(){const p=me();if(!p||!act1(p))return;if(p.tool==='glove'){UI.glove=!UI.glove;sfx('select');return bfDraw()}if(UI.toolm){UI.toolm=null;line(null);return bfDraw()}UI.toolm={};sfx('select');line(p.tool==='tongs'?'Tap a tile on a kiln':'Tap the rack to empty')}
function toolTap(t,p){const m=UI.toolm;if(!m)return false;const say=x=>{sfx('bad');line(x)};
  if(p.tool==='sponge'){const r=t.closest('[data-bfrow]');const q=r&&toolMoves(p.i).find(z=>z.line===+r.dataset.bfrow);if(!q)say('That rack is empty: tap another');else{UI.toolm=null;line(null);go(q)}return true}
  const el=t.closest('.bf-table [data-k]'),k=el&&el.dataset.k;if(!k||k==='sun')return say(m.f==null?'Tap a tile on a kiln':'Tap a tile in the middle'),true;
  if(k[0]==='f'){const [f,i]=k.slice(1).split('_').map(Number);m.f=f;m.a=G.fac[f][i];m.k=k;sfx('select');bfDraw();const u=bfEl(k);if(u)u.classList.add('up');line('Now one in the middle');return true}
  if(m.f==null)return say('First a tile on a kiln'),true;const b=G.ctr[+k.slice(2)];if(b===m.a)return say('Same colour: tap another one'),true;UI.toolm=null;line(null);go({act:'tool',t:'tongs',f:m.f,a:m.a,b});return true}
{const _go=go;go=function(m){if(UI.glove&&m&&m.act==='take'){const p=me();if(p&&gloveOk(m,p.i))m=Object.assign({},m,{gl:1});UI.glove=false}return _go.call(this,m)}}
// ---- the end of a game: progress, records, what decided it, what to try
{const _f=finish;finish=function(){const had=G.over;_f.apply(this,arguments);if(had||!G.over||UI.sim||G.out||NET.on||UI.tut||window.__lessons)return;const p=G.pl[0];if(!p.human||G.pl.filter(q=>q.human).length!==1)return;
  const won=G.over.win.includes(0),riv=Math.max(...G.pl.slice(1).map(q=>q.score)),r={won,score:p.score,margin:p.score-riv,broke:p.tr.broke,big:p.tr.big,rivals:G.riv||[]},old=Object.assign({},st.rec);G.out={rec:C.record(st,r),old};
  if(G.jy){if(st.done[G.jy.i]&&st.done[G.jy.i].old)delete st.done[G.jy.i].old;Object.assign(G.out,C.finish(st,G.jy.i,C.LEVELS[G.jy.lvl],r));if(G.jy.i===N-1&&st.told<3)st.told=2;if(!SGTALE.off())scene(G,won,r)}keep()}}
// after the last move is played out the people speak, then the result card opens
function scene(g,won,r){BF.resHide=true;const t=setInterval(()=>{if(G!==g)return clearInterval(t);if(BF.busy||BF.q.length)return;clearInterval(t);setTimeout(()=>{if(G===g)SGTALE.after(g.jy.i,won,won?r.margin<=3?'close':r.margin>=25?'big':'':'',()=>{if(G===g){BF.resHide=false;bfDraw()}})},700)},150)}
const CAT={place:'wall tiles',rows:'full rows',cols:'full columns',colours:'whole colours',extra:'the rule of this game',order:'orders',floor:'the floor'};
const TRY={floor:'Count the spaces on a rack before you take. Extra tiles go to the floor.',place:'Build next to tiles you have. Every neighbour adds a point.',rows:'Short racks 1 and 2 fill fast: use them every round.',cols:'Pick one column early and keep feeding it.',colours:'Four tiles of one colour? Then hunt the fifth.',extra:'Read the rule of this game once more: it is worth points.',order:'Start your order in the first rounds. Late is too late.'};
function why(L,you){const mine=L.find(r=>isYou(r.p))||L[0],rv=L.filter(r=>r!==mine).sort((x,y)=>y.s.total-x.s.total)[0];if(!rv)return {why:'',tip:''};const rn=P(rv.p).nm,gap=Math.abs(mine.s.total-rv.s.total),d=k=>(mine.s[k]||0)-(rv.s[k]||0),ks=Object.keys(CAT);
  const p=P(mine.p),sty=P(rv.p).style,o=p.order&&!mine.s.order;
  if(you){const b=ks.slice().sort((x,y)=>d(y)-d(x))[0],w=mine.s.floor<=-8?'floor':o?'order':mine.s.cols?'colours':'cols';return {why:gap?b==='floor'?`What decided it: the floor. ${rn} lost ${d(b)} more there.`:`What decided it: ${CAT[b]}, ${d(b)} more than ${rn}.`:'As even as it gets.',tip:'Next time: '+TRY[w].charAt(0).toLowerCase()+TRY[w].slice(1)}}
  if(o&&p.order.pay>=gap){const [a,b]=orderState(p,p.order.id);return {why:`What decided it: your order. Its ${p.order.pay} points were enough${b>1&&p.order.id!=='big'?`, and you had ${a} of ${b}`:''}.`,tip:'Next time: '+TRY.order.charAt(0).toLowerCase()+TRY.order.slice(1)}}
  const w=ks.slice().sort((x,y)=>d(x)-d(y))[0];const t=sty&&w!=='floor'&&w!=='extra'?J.styles[sty].beat:TRY[w];return {why:gap?w==='floor'?`What decided it: the floor. You lost ${-d(w)} more there.`:`What decided it: ${CAT[w]}. ${rn} got ${-d(w)} more.`:`Level on points, but ${rn} had more full rows.`,tip:'Next time: '+t.charAt(0).toLowerCase()+t.slice(1)}}
function after(you){let h='';const u=G.out;if(!u)return '';if(G.jy){const s=J.stops[G.jy.i],[who,t]=you?s.won:s.lost;h+=says(who,t.replace('{n}',C.shards(st)))+(u.coins?`<p class="jy-pay">+${u.coins} <i class="jy-c"></i> for a new stop</p>`:'')}
  const p=G.pl[0],nm={best:`Your best score: ${p.score}, before ${u.old.best}.`,margin:`Your biggest win, before ${u.old.margin} points.`,big:`Your best single tile: +${p.tr.big}.`,clean:`Your cleanest win: ${p.tr.broke} broken.`};
  if(G.last)h+=`<p class="jy-pay">Same tiles: ${G.last.score} points last time, ${p.score} now.</p>`;else if(u.rec.length)h+=`<p class="jy-pay">${nm[u.rec[0]]}</p>`;return h}
function buttons(you){const b=(a,t,g)=>`<button class="bf-go${g?' ghost':''}" ${a}>${t}</button>`,see=b('data-bf="close"','See boards',1);if(isClient())return `<div class="bf-btns">${see}</div>`;if(!G.cfg)return `<div class="bf-btns">${b('data-a="new"','Play again')}${see}</div>`;
  const same=G.out?b('data-jy="same"','Same tiles',1):'';if(G.jy)return `<div class="bf-btns">${you?b('data-jy="on"','Go on'):b('data-jy="again"','Try again')+b('data-jy="on"','Go on',1)}${same}${see}</div>`;
  if(G.sur)return `<div class="bf-btns">${b('data-jy="again"','Play again')}${same}${b('data-jy="sur"','New mix',1)}${see}</div>`;const up=bfLvUp();
  return `<div class="bf-btns">${up&&you?b('data-bf="lvup"','Try '+up.to):''}${b('data-ui="start"','Play again',up&&you)}${same}${see}</div>`}
// games saved before today: give them the new fields (an old level goes on as a quick game)
function fix(g){g.rule=g.rule||null;for(const p of g.pl){p.tr=p.tr||{broke:0,suns:0,big:0,ended:0};p.st.extra=p.st.extra||0;p.st.order=p.st.order||0;p.tu=p.tu||0}delete g.quest;delete g.camp;delete g.campId;return g}
window.startHtml=titleHtml;window.quickHtml=quickHtml;window.ordersHtml=()=>UI.ord?ordersHtml():surHtml();window.beginGame=begin;window.jyOrders=()=>orders();window.jyOpen=map;window.jyFix=fix;window.jyChip=chip;window.jyRules=rulesCard;window.jyToolTap=toolTap;window.jyWhy=why;window.jyAfter=after;window.jyButtons=buttons;
document.addEventListener('DOMContentLoaded',()=>setTimeout(dress,0));if(document.readyState!=='loading')setTimeout(dress,0);
try{const j=new URLSearchParams(location.search).get('journey');if(j!=null)setTimeout(()=>{map();if(j==='market')market();else if(+j>0)card(+j-1)},400)}catch(e){}
return {map,card,market,play:go2,state:()=>st,set:s=>{st=s;keep();dress()},begin,orders,surprise:mixUp}})();

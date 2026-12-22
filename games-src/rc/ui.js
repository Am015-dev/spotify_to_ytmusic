// ---------- the frame around the table: title, windows, menu, settings, start of a game, taps ----------
const $=s=>document.querySelector(s);const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SCEN_ORDER=['marooned','hexed','stranded','settlers'];
// one die: an ivory cube, a drawn sign and the word for it
const DSYM={tick:'<path d="M13 25l8 8 15-18" stroke="#2c7a36" stroke-width="6"/>',cross:'<path d="M15 15l18 18M33 15L15 33" stroke="#b3271c" stroke-width="6"/>',drop:'<path d="M24 9c-6 9-10 14-10 19a10 10 0 0 0 20 0c0-5-4-10-10-19z" fill="#b3271c"/>',ask:'<path d="M17 18c0-9 15-9 15 0 0 6-8 5-8 12M24 37v.5" stroke="#8a5200" stroke-width="5"/>',dot:'<circle cx="24" cy="24" r="4" fill="#6b5a3c"/>',
 cloud:'<path d="M14 28a6 6 0 0 1 2-11 9 9 0 0 1 17 2 5 5 0 0 1 0 9z" fill="#4c7ba3"/><path d="M17 33l-2 5M25 33l-2 5M33 33l-2 5" stroke="#4c7ba3" stroke-width="3"/>',snow:'<path d="M24 10v28M12 17l24 14M36 17L12 31" stroke="#3d7fb5" stroke-width="4"/>',paw:'<ellipse cx="24" cy="30" rx="8" ry="6.500" fill="#5a3a1c"/><circle cx="14" cy="22" r="3.500" fill="#5a3a1c"/><circle cx="21" cy="16" r="3.500" fill="#5a3a1c"/><circle cx="28" cy="16" r="3.500" fill="#5a3a1c"/><circle cx="35" cy="22" r="3.500" fill="#5a3a1c"/>'};
const DFACE=s=>`<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="42" height="42" rx="9" fill="#fffaf0" stroke="#5a4320" stroke-width="2.500"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${DSYM[s]}</g></svg>`;
function cardsHtml(){const t=UI.ctab||'events';const q=(UI.cq||'').toLowerCase();const tabs=[['events','Events'],['adv','Adventures'],['mys','Mysteries'],['beasts','Beasts'],['inv','Inventions'],['items','Items'],['tokens','Discovery tokens'],['tiles','Island tiles'],['scen','Scenarios']];
  let list=[];
  if(t==='events')list=EVENTS.concat(WRECKS).map(c=>({n:c.n,tag:c.k==='crates'||WRECKS.includes(c)?'wreckage':c.icon==='book'?'book event':c.icon+' event',cp:c.cp||1,x:cardText(c)}));
  if(t==='adv')list=ADVENTURES.map(c=>({n:c.n,tag:c.deck+' adventure',cp:c.cp||1,x:cardText(c)}));
  if(t==='mys')list=MYSTERIES.map(c=>({n:c.n,tag:c.type,cp:c.cp||1,x:cardText(c)}));
  if(t==='beasts')list=BEASTS.map(b=>({art:'beast-'+b.k,n:b.n,tag:'beast',cp:1,x:`Strength ${b.str} · weapon −${b.wl} · gives ${b.food} food${b.fur?' and '+b.fur+' fur':''}${BEAST_SP[b.k]?' · '+({disc:'draw a discovery token after the fight',wound1:'1 extra wound whatever your weapon',nomed2:'2 more wounds unless you have Medicine'}[BEAST_SP[b.k]]):''}`}));
  if(t==='inv')list=Object.entries(INVENTIONS).map(([k,I])=>({art:'inv-'+k,n:I.n,tag:I.kind==='start'?'starting invention':I.kind==='personal'?'own invention of the '+CHARS[I.owner].n+' (only they can make it)':'invention',cp:1,x:`Needs: ${invNeedPlain(I)}. ${I.x}`})).concat(SCEN_ORDER.flatMap(s=>Object.values(SCENARIOS[s].invs).map(I=>({n:I.n,tag:'scenario: '+SCENARIOS[s].n,cp:1,x:`Needs: ${invNeedPlain(I)}. ${I.x}`}))));
  if(t==='items')list=Object.entries(ITEMS).map(([k,I])=>({art:'item-'+k,n:I.n,tag:'starting item (2 uses)',cp:1,x:I.x}));
  if(t==='tokens')list=Object.entries(DISCS).filter(([k,d])=>d.sc==null).map(([k,d])=>({n:d.n,tag:'discovery token',cp:d.cp,x:d.x+(d.pot?' (only with the Pot)':'')})).concat(SCEN_ORDER.flatMap(s=>SCENARIOS[s].finds.map(f=>({n:f.n,tag:'scenario find: '+SCENARIOS[s].n,cp:1,x:f.x}))));
  if(t==='tiles')list=TILES.map(ti=>({n:`Tile ${ti.no}: ${ti.terr}`,tag:'island tile',cp:1,x:`Sources: ${ti.src.join(', ')||'none'}${ti.beast?' · animal tracks (a beast joins the hunt)':''}${ti.disc?' · '+ti.disc+' discovery token'+(ti.disc>1?'s':''):''}${ti.totem?' · totem':''}${ti.shelter?' · natural shelter':''}${ti.no===START_TILE?' · the starting beach':''}`}));
  if(t==='scen')list=SCEN_ORDER.map(k=>{const S=SCENARIOS[k];return {n:`${S.no}. ${S.n}`,tag:`${S.rounds} rounds`,cp:1,x:`${esc(S.x)}<br><b>Weather:</b> ${Object.keys(S.wx).length?Object.entries(S.wx).map(([r,d])=>`R${r} ${d.join('+')}`).join(', '):'none'}`}});
  const total=list.reduce((a,c)=>a+c.cp,0);list=list.filter(c=>!q||(c.n+' '+c.tag+' '+c.x).toLowerCase().includes(q));
  return `<div class="cards"><div class="ctabs">${tabs.map(([k,n])=>`<button class="${t===k?'on':''}" data-ctab="${k}">${n}</button>`).join('')}</div>
   <input class="cq" type="search" placeholder="Search cards…" value="${esc(UI.cq||'')}" data-cq><p class="dim">${pl(list.length,'different card')}, ${total} in all.</p>
   <div class="cgrid">${list.map(c=>`<div class="card">${c.art?artImg(...c.art.split('-'),'big'):''}<h4>${esc(c.n)}${c.cp>1?` <small>×${c.cp}</small>`:''}</h4><div class="tag">${esc(c.tag)}</div><p>${plain2(c.x)}</p></div>`).join('')}</div></div>`}
function invNeedPlain(I){const p=[];if(I.t)p.push(I.t);for(const it of I.it||[])p.push((INVENTIONS[it]||{}).n||it);const r=I.alt?I.alt.map(o=>Object.entries(o).map(([k,n])=>n+' '+RNAME[k]).join('+')).join(' or '):Object.entries(I.r||{}).map(([k,n])=>n+' '+RNAME[k]).join(' + ');if(r)p.push(r);return p.join(', ')||'nothing'}
function lossCauses(){const by={};let dies=null;for(const l of G.log){let m=/takes (\d+) wounds? \(([^)]*)\)/.exec(l.t);if(m){const k=m[2];by[k]=(by[k]||0)+(+m[1])}m=/ (.+) dies(?: \(([^)]*)\))?/.exec(l.t);if(m){dies={who:m[1],why:m[2]||''};by[m[2]||'?']=(by[m[2]||'?']||0)+1}}
  return {by:Object.entries(by).sort((a,b)=>b[1]-a[1]),dies}}
function pawnLabel(p){if(p.c!=null){const c=P(p.c);return c.nm}if(p.f)return 'Friday';return p.n||'Helper'}
const LOSS_TIP={hunger:'Look at Tonight before you start the day: it says how much food we need.','sleeping in the open':'Build a shelter on day 1 or 2 (2 wood).','soaked and cold':'Raise the roof before the rain. Tap Goal to see the weather of every day.','no palisade left':'Build a palisade before storms; each level soaks up one hit.','the cold':'Keep 1 wood for each snow cloud.','low morale':'Tidy the camp when morale falls below 0.','not enough determination':'Tidy the camp: it gives determination, and low morale takes it every morning.','a mishap':'Put a second pawn on a job: then no dice, and nobody gets hurt.','hungry animals':'A better weapon and a palisade help against hungry animals.'};
const plain2=t=>String(t).split('<br>').map(x=>{const b=/^<b>(.*?)<\/b>/.exec(x);return b?`<b>${esc(plain(b[1]))}</b> ${esc(plain(x.slice(b[0].length)))}`:esc(plain(x))}).join('<br>');
UI.guide={on:false,seen:{}};UI.sugWhy={};
// ---------- saving and repainting: every change of the game ends here ----------
function refresh(){if(UI.recBusy||UI.sim)return;if(!G)return;
  if(G.first3){if(G.round<=4)G.lesson=G.round;else{delete G.lesson;delete G.first3}}
  const B=UI.beats;if(B.length){B[B.length-1].snap=null;B[B.length-1].obj=null}
  if(G.over&&(!B.length||B[B.length-1].kind!=='over')){beat('over');UI.overSeen=false}
  if(!(typeof NET!=='undefined'&&NET.on)&&!G.watch){try{if(!G.over)localStorage.setItem(SAVE,JSON.stringify(G));else localStorage.removeItem(SAVE)}catch(e){}}
  if(UI.open&&!planOpen())UI.open=null;UI.fx.length=0;
  const k=T.poke;T.poke=null;if(k)k();if(!T.busy)paint();tabs();playDay();if(!T.busy)schedule();
  if(UI.sheet)drawSheet();if(typeof netPill==='function')netPill();try{audioMood()}catch(e){}if(isHost())netPush()}
function render(){if(typeof netPill==='function')netPill();renderModal();if(G){if(!T.busy)paint();else paintSay();tabs();playDay()}}
function toast(t){const e=$('#toast');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(UI.tt);UI.tt=setTimeout(()=>e.hidden=true,3400)}
// ---------- windows: one at a time, closed by the cross, Esc or a tap outside ----------
function openSheet(k,arg){UI.sheet=k;UI.sheetArg=arg;const s=$('#sheet');s.hidden=false;s.querySelector('.shb').scrollTop=0;drawSheet();const x=s.querySelector('.shx');if(x)x.focus({preventScroll:true})}
function closeSheet(){const s=$('#sheet');if(s.hidden)return false;s.hidden=true;const was=UI.sheet;UI.sheet=null;if(was==='work'&&UI.hold){UI.hold=null;paint()}if(was==='music')musicPreviewStop();return true}
function drawSheet(){const s=$('#sheet');const f=SHEETS[UI.sheet];if(!f)return;const [t,h]=f(UI.sheetArg);const b=s.querySelector('.shb'),y=b.scrollTop;s.querySelector('h2').textContent=t;s.dataset.k=UI.sheet;b.innerHTML=h;b.scrollTop=y;if(UI.sheet==='music')renderMusic()}
function workIds(){const all=G.inv.board.concat(Object.keys(INVENTIONS).filter(k=>INVENTIONS[k].kind==='personal'&&G.chars.some(c=>c.k===INVENTIONS[k].owner&&!c.dead)),Object.keys(SCENARIOS[G.scen].invs).filter(k=>k!=='cross'));return [...new Set(all)].filter(k=>!campIds().includes('b_'+k)&&(!has(k)||invReq(k).multi))}
const invPic=k=>artOk('inv-'+k)?ART_DIR+'inv-'+k+'.webp':'media/icon-act-build.webp';
const SHEETS={
  menu:()=>['Menu',`<div class="menu"><button data-a="shutsheet">Continue</button><button data-open="rules">Rules</button><button data-a="lesson">First game (three days)</button><button data-open="settings">Settings</button><button data-a="new">New game</button><button data-a="leave">Leave</button></div>`],
  rules:()=>['Rules',`<div class="bt"><button class="b2" data-open="cards">All cards</button>${G?'<button class="b2" data-open="log">What happened so far</button>':''}</div><div class="rules">${RULES_HTML}</div>`],
  log:()=>['What happened so far',`<ol class="log">${G.log.filter(MEANINGFUL).slice(0,200).map(l=>`<li class="${l.c}"><b>Day ${l.r}</b> ${esc(plain(l.t))}</li>`).join('')}</ol>`],
  cards:()=>['All cards',cardsHtml()],
  settings:()=>['Settings',`<div class="set"><h3>How fast the day plays</h3><div class="seg">${[['calm','Calm'],['fast','Fast'],['tap','Wait for my tap']].map(([k,n])=>`<button class="sg ${UI.pace===k?'on':''}" data-pace="${k}" aria-pressed="${UI.pace===k}">${n}</button>`).join('')}</div><h3>Sound</h3><div class="seg"><button class="sg ${SND.on?'on':''}" data-a="snd" aria-pressed="${SND.on}">Sound ${SND.on?'on':'off'}</button><button class="sg ${SND.music?'on':''}" data-a="mus" aria-pressed="${SND.music}">Music ${SND.music?'on':'off'}</button><button class="sg" data-open="music">Choose songs</button></div></div>`],
  music:()=>['Music','<div id="musicbody"></div>'],
  story:()=>['Story',campListHtml()],
  goal:()=>[SCENARIOS[G.scen].n,`<div class="scard"><img src="${GOALP[G.scen]}" alt=""><div><p class="big">${esc(GOAL1[G.scen])}</p><p>${esc(goalWords())} Day ${G.round} of ${G.rounds}.</p>${G.scen==='settlers'?`<ul class="chk">${G.sc.goals.map(k=>`<li class="${has(k)?'ok':''}">${esc(INVENTIONS[k].n)}${has(k)?': made':''}</li>`).join('')}</ul>`:''}<p class="dim">If one of us dies, all lose.</p></div></div><h3>Weather, day by day</h3><ol class="wx">${Array.from({length:G.rounds},(_,i)=>{const w=wxTab()[i+1]||[];return `<li class="${i+1===G.round?'now':i+1<G.round?'past':''}"><b>${i+1}</b>${w.length?w.map(d=>({rain:'rain',snow:'snow',animals:'animals'})[d]).join(', '):'calm'}</li>`}).join('')}</ol><p class="dim">A card can bring rain or snow on any day.</p>`],
  tonight:()=>['Tonight, with this plan',`<ul class="tl">${tonight().items.map(x=>`<li class="${x.st}"><p>${esc(x.t)}</p>${x.st!=='ok'&&x.id&&planning()&&(x.id!=='food')&&campIds().concat(MAP.map(m=>'x'+m.id)).includes(x.id)?`<button class="b2" data-go="${x.id}">Show me the place</button>`:''}</li>`).join('')}</ul><p class="dim">This changes with every pawn you put down.</p>`],
  soon:()=>['Soon',`<p class="big">${esc(soon())}</p><p>${esc(({marooned:'Fire needs mountains. The pile takes five days: 1, 2, 3, 4 and 5 wood.',hexed:'Each cross needs its own place and 2 wood.',stranded:'The raft needs rope and 2 wood. The lifeboat needs rope, a knife, 6 wood and 4 fur.',settlers:'Every tool on the list must be made.'})[G.scen])}</p>`],
  store:()=>['What we have',`<ul class="tl"><li><p><b>Food ${G.res.food}.</b> Each of us eats 1 at night. What is left spoils.</p></li><li><p><b>Dry food ${G.res.pfood}.</b> Eaten like food, but it keeps.</p></li><li><p><b>Wood ${G.res.wood}.</b> For building, for the fire when it snows, and for our goal.</p></li><li><p><b>Fur ${G.res.fur}.</b> Can pay for shelter, roof and palisade instead of wood.</p></li></ul><p class="dim">A small +1 is on its way: it arrives in the evening.</p>`],
  work:()=>{const h=UI.hold&&pawnInfo(UI.hold);const L=workIds().map(k=>({k,w:jobWords('build',{k}),p:h?placeWhy(UI.hold,'build',{k}):null})).sort((a,b)=>!!a.w.why-!!b.w.why);
    return ['Workshop',`<p>${h?`Which tool should the ${esc(pawnLabel(h))} make?`:'Tools stay with us for good. Send a pawn to make one.'}</p><p class="dim">${esc(cap(jobWords('build',{k:workIds().find(k=>!jobWords('build',{k}).why)||'shovel'}).lines.join(' ')))}</p><div class="tools">${L.map(({k,w,p})=>{const a=w.act,no=w.why||p&&whyWords(p,'build',{k});return `<div class="tool ${no?'no':''}"><img src="${invPic(k)}" alt=""><div><h3>${esc(invReq(k).n)}</h3><p>${esc(plain(invReq(k).x))}</p><p class="${no?'why':'dim'}">${esc(no?(w.why&&w.why||no):w.cost?'Costs '+w.cost+'.':'Costs nothing.')}</p>${a?`<div class="bt">${a.pw.map(x=>pawnBtn(pawnInfo(x))).join('')}<small>${esc(riskOf('build',{k},a.pw.length,a).text)}</small></div>`:''}${planning()&&!no?`<div class="bt">${(h?[h]:freeFor('b_'+k).slice(0,5)).map(x=>`<button class="pw sd" data-send="${x.id}" data-to="b_${k}" aria-label="Send ${esc(pawnLabel(x))}" title="${esc(pawnLabel(x))}">${pawnSvg(x)}</button>`).join('')}</div>`:''}</div></div>`}).join('')}${G.kept.m_tmap?`<div class="tool"><img src="art/inv-map.webp" alt=""><div><h3>The pirate’s map</h3><p>Two pawns follow it: up to 2 treasures.</p>${planning()?`<div class="bt">${freeFor('tmap').slice(0,5).map(x=>`<button class="pw sd" data-send="${x.id}" data-to="tmap" aria-label="Send ${esc(pawnLabel(x))}">${pawnSvg(x)}</button>`).join('')}</div>`:''}</div></div>`:''}</div>`]},
  who:i=>{if(i==='fri')return ['Friday',`<div class="scard"><img src="media/camp-friday.webp" alt=""><div><p class="big">Friday knows the island and helps.</p><p>${G.fri.dead?'He is dead.':`${FRIDAY.die-G.fri.w} of ${FRIDAY.die} life. He needs no food and no shelter.`}</p><p>He has ${G.fri.det} determination. For 2 he throws one die again.</p></div></div>`];
    const c=P(+i),C=CHARS[c.k],nn=netOn()&&c.i!==NET.lens;return [c.nm,`<div class="scard"><img src="media/camp-${c.k}.webp" alt=""><div><p class="big">${c.dead?'Dead.':`${C.die-c.w} of ${C.die} life left.`}</p><div class="life" aria-hidden="true">${Array.from({length:C.die},(_,k)=>`<i class="${k<c.w?'hurt':''} ${C.arrows.includes(k+1)&&!c.cov.includes(k+1)?'ar':''}"></i>`).join('')}</div>${C.arrows.length?'<p class="dim">At a marked point morale falls by 1.</p>':''}<p>${c.det} determination. It comes from tidying the camp and from work that fails. It pays for skills.</p>${c.i===G.first?'<p>First castaway today: pays when morale is below 0.</p>':''}</div></div>${C.skills.length?`<h3>Skills, once a day</h3><div class="tools">${C.skills.map(s=>{const w=skillWhy(c.i,s.k);return `<div class="tool ${w?'no':''}"><div><h3>${esc(s.n)}: ${s.c} determination</h3><p>${esc(plain(s.x))}</p>${w?`<p class="why">${esc(cap(w))}.</p>`:nn?'':`<div class="bt"><button class="b2" data-skill="${c.i}:${s.k}">Use it</button></div>`}</div></div>`}).join('')}</div>`:''}`]},
  bag:()=>{const row=(n,x,btn,pic)=>`<div class="tool">${pic?`<img src="${pic}" alt="">`:''}<div><h3>${esc(n)}</h3><p>${esc(plain(x))}</p>${btn||''}</div></div>`;const use=(a,v,w)=>w?`<p class="why">${esc(cap(w))}.</p>`:`<div class="bt"><button class="b2" data-${a}="${v}">Use it</button></div>`;const L=[];
    G.items.forEach(i=>L.push(row(`${ITEMS[i.k].n} (${pl(i.uses,'use')})`,ITEMS[i.k].x,use('item',i.k,itemWhy(i.k)),artOk('item-'+i.k)?ART_DIR+'item-'+i.k+'.webp':'')));G.own.forEach((o,i)=>L.push(row(discName(o.k),discText(o.k),use('disc',i,discWhy(i)))));
    Object.keys(G.kept).forEach(k=>CARD[k]&&L.push(row(cname(k),opsText(CARD[k].ops)||'Kept from a card.')));Object.keys(G.inv.built).forEach(k=>L.push(row(invReq(k).n,invReq(k).x,'',invPic(k))));return ['Our things',L.length?`<div class="tools">${L.join('')}</div>`:'<p>Nothing yet. New land and the workshop bring things.</p>']}};
// ---------- the title: one clear way to learn, one to play, one story ----------
UI.setup={scen:'marooned',chars:['carpenter','cook'],ai:{},friday:true,dog:true,items:4,diff:'easy'};UI.more=false;UI.opts=false;
const firstDone=()=>{try{return localStorage.getItem('swi_first')==='1'}catch(e){return true}};
const DIFFW={easy:'easy',standard:'normal',hard:'hard',real:'full rules'};
function startHtml(){const o=UI.setup;let saved=null;try{saved=localStorage.getItem(SAVE)}catch(e){}const nf=!firstDone();
  const seg=(l,it)=>`<div class="qrow"><h3>${l}</h3><div class="seg">${it.map(([a,v,t,on])=>`<button class="sg ${on?'on':''}" data-${a}="${v}" aria-pressed="${!!on}">${esc(t)}</button>`).join('')}</div></div>`;
  return `<div class="box title"><div class="tp"></div><h1>Shipwreck Isle</h1><p class="lede">You are washed ashore. Stay alive together until help comes.</p>
   ${saved?'<button class="b1" data-a="continue">Go on with the last game</button>':''}
   <button class="${nf&&!saved?'b1':'b2'}" data-a="lesson">First game: learn it in three days</button>
   <button class="${!nf&&!saved?'b1':'b2'}" data-a="start">Play</button><button class="b2" data-a="story">Story</button>
   <button class="lnk" data-a="opts" aria-expanded="${UI.opts}">${esc(SCENARIOS[o.scen].n)}, ${pl(o.chars.length,'castaway')}, ${DIFFW[o.diff]}. Change</button>
   ${UI.opts?`<div class="ops">${seg('Which story',SCEN_ORDER.map(k=>['scen',k,SCENARIOS[k].n,o.scen===k]))}<p>${esc(GOAL1[o.scen])}</p>${seg('Castaways you lead',[1,2,3,4].map(n=>['np',n,String(n),o.chars.length===n]))}${seg('How hard',Object.entries(DIFFW).map(([k,n])=>['diff',k,cap(n),o.diff===k]))}${onlineBlock()}</div>`:''}</div>`}
function introHtml(){return `<div class="box title"><img class="tp2" src="${GOALP[G.scen]}" alt=""><h2>${esc(SCENARIOS[G.scen].n)}</h2><p class="lede">${esc(G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom'?plain(G.cmp.goal.text):GOAL1[G.scen])}</p><p>If one of us dies, all lose. This card lies on the table: tap Goal to read it again.</p><button class="b1" data-a="begin" autofocus>Begin day ${G.round}</button></div>`}
function overHtml(){const w=G.over.win,st=G.stats,lc=w?null:lossCauses(),top=lc?lc.by.filter(([k])=>k!=='?').slice(0,3):[];const tip=top.map(([k])=>LOSS_TIP[k]).filter(Boolean)[0];
  return `<div class="box title"><img class="tp2 wide" src="media/end-${w?'win':'lose'}.webp" alt=""><h2>${w?'Rescued':'Lost on the island'}</h2><p class="lede">${esc(plain(G.over.why))}</p>${top.length?`<p>Life lost to: ${esc(top.map(([k,n])=>`${plain(k)} ${n}`).join(', '))}.</p>`:''}${tip?`<p><b>Next time:</b> ${esc(tip)}</p>`:''}<p class="dim">${pl(G.round,'day')}, ${pl(st.explored,'place')} found, ${pl(st.built,'tool')} made.</p>${netOn()?`<button class="b1" data-a="new">${isHost()?'New game':'Leave the room'}</button>`:`<button class="b1" data-a="${w?'new':'retry'}">${w?'New game':'Try the same island again'}</button>${w?'':'<button class="b2" data-a="new">New game</button>'}`}<button class="b2" data-a="overok">Look at the island</button></div>`}
function renderModal(){const m=$('#modal');if(!m)return;let h='';
  if(NET.gone)h=goneHTML();else if(NET.on&&NET.inLobby&&UI.modal!=='start')h=lobbyHTML();else if(UI.modal==='start')h=startHtml();else if(UI.modal==='intro'&&G)h=introHtml();else if(G&&G.over&&!UI.overSeen&&!T.busy&&!storyActive())h=campOver()?'':overHtml();
  m.hidden=!h;document.body.classList.toggle('modal',!!h);document.body.classList.toggle('intro',!!h&&UI.modal==='intro');if(m.dataset.h!==h){m.innerHTML=h;m.dataset.h=h;const f=m.querySelector('[autofocus]');if(f)f.focus()}}
function openStart(){UI.modal='start';UI.overSeen=false;closeSheet();dayReset(1e9);renderModal()}
// ---------- the deal ----------
// the kind start (easy island and the first game): the same rules, mountains second in the pile of land, the mildest cards first, weak animals first
function tutDeal(){G.learn=1;G.res.food=Math.max(3,G.res.food);G.res.wood=Math.max(3,G.res.wood);if(G.scen==='marooned')G.tileDeck=[4,5,10,6,3,1,2,7,9,11];G.ev.threat=[null,null];G.wxT={};
  const harm=k=>{try{return opsValue(CARD[k].ev||[])+opsValue(CARD[k].te||[])}catch(e){return 0}};const mild=[...new Set(EVENTS.map(e=>e.k))].filter(k=>k!=='chillrain').sort((a,b)=>harm(b)-harm(a)).slice(0,14);
  G.ev.deck=['chillrain'].concat(shuffle(mild)).slice(0,G.ev.deck.length);G.beast.sort((a,b)=>BEAST[a].str-BEAST[b].str)}
// the ladder on Marooned: the kind start with the real event cards, and weather from day wxFrom (0 = only from cards). Sims (gauntlet.js), good and random play: easy 78/28, normal 60/8, hard 20/0
const TIERS={easy:{wx:0},standard:{wx:10},hard:{wx:8}};
function kindDeal(wxFrom){const wx=JSON.stringify(wxTab()),ev=G.ev.deck.slice(),th=G.ev.threat.slice();tutDeal();G.ev.deck=ev;G.ev.threat=th;G.wxT={};if(wxFrom){const w=JSON.parse(wx);for(const r in w)if(+r>=wxFrom)G.wxT[r]=w[r]}G.wxFrom=wxFrom||0}
function clearTable(){UI.modal=null;UI.overSeen=false;UI.hold=UI.open=UI.idea=null;UI.fx.length=0;UI.cmpDone=false;UI.pg='isle';UI.ideaMemo=null;closeSheet();dayReset()}
function beginGame(){const s=UI.setup;clearTable();const all=s.chars.every(k=>s.ai[k]);const tier=!UI.cmpDef&&s.scen==='marooned'&&TIERS[s.diff];
  UI.recBusy=1;try{newGame({scen:s.scen,chars:s.chars.slice(),humans:s.chars.map(k=>!s.ai[k]),mode:all?'ai':'solo',friday:tier?true:s.friday,dog:tier?true:s.dog,items:tier?4:s.items,diff:tier?'easy':s.diff==='real'?'standard':s.diff,cmp:UI.cmpDef?{id:UI.cmpDef.id,goal:UI.cmpDef.goal,twist:UI.cmpDef.twist}:null,noIntro:true});if(tier)kindDeal(tier.wx)}finally{UI.recBusy=0}UI.beats.splice(0,UI.beats.length-1);   // day 1 begins at the plan: the picture told the story, nothing has happened yet
  UI.modal='intro';renderModal();refresh();page('isle')}
// the first game: Marooned, Carpenter and Cook and Friday; day 1 three jobs, day 2 weather, day 3 building, then the full game goes on
function firstGame(){UI.cmpDef=null;clearTable();const keep=DEFSEED;DEFSEED=7;UI.recBusy=1;try{newGame({scen:'marooned',chars:['carpenter','cook'],humans:[true,true],mode:'solo',friday:true,dog:false,items:0,diff:'easy',noIntro:true,tutorial:true});G.ev.threat=[null,'crates'];G.first3=1;G.lesson=1}finally{DEFSEED=keep;UI.recBusy=0}UI.beats.splice(0,UI.beats.length-1);
  try{localStorage.setItem('swi_first','1')}catch(e){}UI.modal='intro';renderModal();refresh();page('isle')}
function retryGame(){const o=G,s=UI.setup,old=DEFSEED;s.scen=o.scen;s.chars=o.chars.filter(c=>!c.npc).map(c=>c.k);DEFSEED=o.seed;try{beginGame()}finally{DEFSEED=old}}
function loadSaved(){let g=null;try{g=JSON.parse(localStorage.getItem(SAVE))}catch(e){}if(!g||!g.v){toast('No saved game found.');openStart();return}
  clearTable();G=g;UI.beats.length=0;beat(G.phase==='plan'?'plan':'dawn',{round:G.round});renderModal();refresh();if(!G.q&&!G.over&&G.stk.length&&G.phase!=='plan'){run();refresh()}}
// ---------- taps ----------
document.addEventListener('click',e=>{if(UI.noClick&&Date.now()-UI.noClick<250){UI.noClick=0;return}
  if(e.target.id==='sheet'){closeSheet();return}
  const b=e.target.closest('button,input[type=checkbox]');if(!b){if(G&&!T.busy&&(UI.hold||UI.open||UI.idea)&&e.target.closest('#board')){UI.hold=UI.open=UI.idea=null;paint()}return}
  const d=b.dataset;if(netClick(b,d,e))return;
  if(d.send){closeSheet();UI.hold=null;send(d.send,d.to);return}
  if(d.pawn){tapPawn(d.pawn);return}if(d.id){tapPlace(d.id);return}
  if(d.go){closeSheet();UI.hold=null;UI.idea=null;UI.open=d.go;page(placeArea(d.go));paint();return}
  if(d.idea){UI.idea=UI.idea===d.idea?null:d.idea;UI.open=null;sfx('click');paint();const i=ideas().find(x=>x.k===UI.idea);if(i&&phone()&&!i.acts.some(a=>placeArea(placeOfAct(a))===pageNow()))page(pageNow()==='isle'?'camp':'isle');return}
  if(d.open){if(!G&&!['rules','settings','cards','music'].includes(d.open))return;if(UI.sheet==='music'&&d.open!=='music')musicPreviewStop();openSheet(d.open);return}if(d.who!=null){openSheet('who',d.who);return}
  if(d.page){page(d.page);return}if(d.ans!=null){sfx('click');act({t:'ans',i:+d.ans,q:G.logN});return}
  if(d.pay){const a=G.plan.acts.find(x=>x.id===+d.pay);if(a)act({t:'pay',id:a.id,pay:a.pay==='fur'?'wood':'fur'});return}
  if(d.skill){const [ci,k]=d.skill.split(':');closeSheet();act({t:'skill',ci:+ci,k});return}if(d.item){act({t:'item',k:d.item});return}if(d.disc!=null){act({t:'disc',i:+d.disc});return}
  if(d.chapter){closeSheet();UI.modal=null;renderModal();GXC.play(d.chapter);return}
  if(d.scen){UI.setup.scen=d.scen;renderModal();return}
  if(d.np){const s=UI.setup,n=+d.np;s.chars=Object.keys(CHARS).filter(k=>!CHARS[k].npc).slice(0,n);s.friday=n<=2;s.dog=n===1||s.diff==='easy';renderModal();return}
  if(d.diff){const s=UI.setup;s.diff=d.diff;s.items={easy:4,standard:2,hard:1,real:2}[d.diff];s.dog=d.diff==='easy'||s.chars.length===1;s.friday=d.diff==='easy'||s.chars.length<=2;renderModal();return}
  if(d.pace){UI.pace=d.pace;try{localStorage.setItem('swi_pace',d.pace)}catch(x){}drawSheet();return}
  if(d.ctab){UI.ctab=d.ctab;drawSheet();return}
  switch(d.a){
  case 'start-day':startDay();return;case 'nextday':{const n=T.next;if(n)n();return}case 'more':UI.more=!UI.more;paintSay();return;
  case 'skip':T.skip=true;if(T.wake)T.wake();return;case 'tapon':if(T.wake)T.wake();return;
  case 'shut':UI.open=UI.idea=UI.hold=null;paint();return;case 'take':takeIdea();return;case 'clear':UI.hold=null;act({t:'clear'});return;
  case 'pile':act({t:'pile',n:1});sfx('place');return;case 'unpile':act({t:'unpile'});return;case 'moveask':act({t:'moveask',v:b.checked?1:0});return;
  case 'menu':openSheet('menu');return;case 'shutsheet':closeSheet();return;
  case 'begin':UI.modal=null;renderModal();audioInit();sfx('round');paint();playDay();return;
  case 'lesson':firstGame();return;case 'start':UI.cmpDef=null;beginGame();return;case 'continue':loadSaved();return;case 'story':campOpen();return;case 'opts':UI.opts=!UI.opts;renderModal();return;
  case 'retry':retryGame();return;case 'new':case 'leave':openStart();return;case 'overok':UI.overSeen=true;renderModal();paint();return;
  case 'snd':toggleSound();drawSheet();return;case 'mus':toggleMusic();drawSheet();return}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.cq!=null){UI.cq=t.value;const p=t.selectionStart;drawSheet();const i=$('#sheet [data-cq]');if(i){i.focus();i.setSelectionRange(p,p)}}});
document.addEventListener('keydown',e=>{if(netKey(e))return;if(e.key==='Escape'){if(closeSheet())return;if(G&&(UI.hold||UI.open||UI.idea)){UI.hold=UI.open=UI.idea=null;paint()}return}
  if(/^(INPUT|SELECT|BUTTON)$/.test(e.target.tagName)||!G||UI.modal||UI.sheet)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();if(T.next)T.next();else if(T.wake)T.wake();else if(e.key==='Enter')startDay()}});
let fitT=0;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>{if(G){paint();const b=$('#board');if(phone())b.scrollLeft=UI.pg==='camp'?b.clientWidth:0}},120)});
function boot(){const b=$('#board');b.addEventListener('scroll',()=>{clearTimeout(UI.st);UI.st=setTimeout(()=>{if(!phone())return;const p=pageNow();if(p!==UI.pg){UI.pg=p;tabs()}},90)},{passive:true});openStart()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

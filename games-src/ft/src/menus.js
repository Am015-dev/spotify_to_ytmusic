// ---------- the ways in and out: title, new game, menu, settings, result. Closing any of them leads back to the running game. ----------
const wbtn=(a,l,c,x)=>`<button type="button" class="btn ${c||''}" data-ui="${a}" ${x||''}>${l}</button>`;
const backBtn=()=>G&&!G.over?wbtn('close','Back to the game','go'):'';
const EXN=[['promos','Three more djinns','promo cards'],['artisans','The Crafters','a sixth tribe, items, tents and mountains'],['thieves','Cutpurses','hire them at a Shrine, send them at your rivals'],['sultan','Wonder Cities','wish cards that pay, cities that score together, a lake']];
const need5=o=>o.np===5&&!o.ex.artisans;   // five players need a box that adds tiles
const exText=ex=>EXN.filter(([k])=>ex[k]).map(x=>x[1].replace(/^The |^Three/,m=>m.toLowerCase())).join(', ');
const exRows=(o,small)=>EXN.map(([k,n,x])=>{const must=k==='sultan'&&need5(o);return `<label class="chk"><input type="checkbox" data-ex="${k}" ${o.ex[k]||must?'checked':''} ${must?'disabled':''}><span><b>${n}</b>${small?'':' '+x}</span></label>`}).join('');
const exN=o=>EXN.filter(([k])=>o.ex[k]).length;
const exLine=o=>exN(o)?`With ${exN(o)} extra${exN(o)===1?'':'s'}: ${exText(o.ex)}.`:'Base box only.';
const playSays=o=>exN(o)===EXN.length?'with all extras':exN(o)?`with ${exN(o)} extra${exN(o)===1?'':'s'}`:'base box only';
function keepSetup(){const o=UI.setup;try{localStorage.setItem('soq_table',JSON.stringify({v:2,np:o.np,seats:o.seats,lv:o.lv,ex:o.ex}))}catch(e){}}
function recallSetup(){try{const o=JSON.parse(localStorage.getItem('soq_table'));if(o&&o.ex&&o.np>=2&&o.np<=5&&Array.isArray(o.seats)&&o.seats.length===5&&Array.isArray(o.lv)&&o.lv.length===5){UI.setup.np=o.np;UI.setup.seats=o.seats;UI.setup.lv=o.lv;if(o.v===2)for(const [k] of EXN)UI.setup.ex[k]=!!o.ex[k]}}catch(e){}}
function startHtml(){const run=savedGame(),firstBtn=wbtn('first','First game: learn in 4 stages',run||stDone()?'':'go');return `<div class="mbox start"><div class="lamp3d" id="lamp3d"></div><h1>Sands of Qamar</h1><p>You and a rival lead the desert tribes across the sands. Claim land, keep people, summon djinns. Most points win.</p>
  <div class="acts">${run?wbtn('continue','Continue the game','go'):''}${stDone()?'':firstBtn}${wbtn('play',(run?'Play a new game':'Play')+` <small>${playSays(UI.setup)}</small>`,run||!stDone()?'':'go')}${stDone()?firstBtn:''}${wbtn('journey','Journey')}</div>
  <div class="small2">${wbtn('setup','More players, expansions, online','quiet')}<button type="button" class="btn quiet" data-bx-open>Boxes and cards</button>${wbtn('drawer','Settings','quiet','data-v="setd"')}${wbtn('learn','Practise: a full game with tips','quiet')}</div><p class="exon">${exLine(UI.setup)}${UI.setup.np!==2?` Your table has ${UI.setup.np} players. ${wbtn('start','Play it','quiet')}`:''}</p></div>`}
function setupHtml(){const o=UI.setup;const seg=(a,L)=>`<div class="seg">${L.map(([v,l,on])=>`<button type="button" class="${on?'on':''}" ${a}="${v}" aria-pressed="${!!on}">${l}</button>`).join('')}</div>`;
  return `<div class="mbox setup"><h2>New game</h2><p class="exon">${exLine(o)}</p><div class="acts">${wbtn('exbase','Base box only')}${wbtn('exall','All extras')}</div><h3>Players</h3>${seg('data-np',[2,3,4,5].map(n=>[n,n,o.np===n]))}
  <div class="seats">${Array.from({length:o.np},(_,i)=>`<div class="seatrow">${pic('token-camel-'+i)}${seg(`data-seat-set="${i}" data-v`,[['human','Person',o.seats[i]==='human'],['ai','Computer',o.seats[i]==='ai']])}${o.seats[i]==='ai'?seg(`data-lv="${i}" data-v`,['easy','normal','hard'].map(v=>[v,v[0].toUpperCase()+v.slice(1),o.lv[i]===v])):''}</div>`).join('')}</div>
  <h3>Expansions</h3><div class="exs">${exRows(o)}</div>
  <div class="acts">${wbtn('start','Start','go')}${wbtn('title','Back')}</div>${onlineBlock()}</div>`}
const SCN=[['tiles','Tiles'],['palms','Palms'],['palaces','Palaces'],['coins','Coins'],['goods','Goods'],['djinns','Djinns'],['advisors','Advisors'],['sages','Sages'],['crafters','Crafters'],['items','Items'],['cities','Wonder Cities'],['total','Total']];
function scoreTable(why){const R=G.over.scores,ks=SCN.filter(([k])=>R.some(r=>r.s[k]));return `<table class="score"><thead><tr><th></th>${R.map(r=>`<th>${face(P(r.p))}<br>${esc(P(r.p).nm)}</th>`).join('')}</tr></thead><tbody>${ks.map(([k,n])=>`<tr class="s-${k}"><th>${n}${why&&why[k]?`<small class="why">${why[k]}</small>`:''}</th>${R.map(r=>`<td class="${r.s[k]===Math.max(...R.map(x=>x.s[k]))&&r.s[k]?'best':''}">${r.s[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function decided(){const w=G.over.scores[0],l=G.over.scores[1];if(!l)return '';const d=SCN.filter(([k])=>k!=='total').map(([k,n])=>[w.s[k]-l.s[k],n]).sort((a,b)=>b[0]-a[0])[0];return d[0]>0?`${d[1]} decided it: ${esc(P(w.p).nm)} had ${d[0]} more than ${P(l.p).nm==='You'?'you':esc(P(l.p).nm)}.`:''}
function overHtml(){if(JR.on&&G.jst)return jEndCard();if(G.first)return firstOver();const mp=viewP(),won=mp&&G.over.win.includes(mp.i),multi=G.pl.filter(p=>p.human).length!==1;
  return `<div class="mbox over"><img class="endart" src="media/${won||multi?'end-win':'end-lose'}.webp" alt=""><h2>${multi?esc(G.winText):won?(G.over.win.length>1?'You share the win!':'You win!'):`You lose. ${esc(G.winner)} wins.`}</h2><p>${decided()}</p>${scoreTable()}<div class="acts">${online()?wbtn('lobby','Back to the lobby','go'):wbtn('again2','Play again','go')+wbtn('same','Same table again')+wbtn('title','Title')}${wbtn('close','Look at the table','quiet')}</div></div>`}
function chooseHtml(){const q=G.q;if(!q||!me()){UI.modal=null;return ''}
  return `<div class="mbox"><h2>${esc(q.title)}</h2>${q.kind==='horn'?`<p class="hrow" aria-label="The row now">${G.market.map(r=>pic('good-'+r)).join('')}</p>`:''}${q.cards?`<div class="djs">${q.cards.map((k,i)=>djCard(k,{a:'disabled',btn:`<div class="pay">${doBtn({act:'q',i},q.verb||'Keep this one','go')}</div>`})).join('')}</div>`:`<div class="optl">${q.opts.map((o,i)=>doBtn({act:'q',i},(o.d&&o.d.g?pic(o.d.g.kind==='item'?'item-'+o.d.g.k:'good-'+o.d.g.r):o.d&&o.d.drawn?pic('item-'+o.d.drawn[o.d.keep]):o.h==='ring'?pic('item-'+o.d.k):o.h==='horn'?pic('good-'+o.d.r):'')+`<span>${esc(o.l)}</span>`)).join('')}</div>`}<div class="acts">${wbtn('close','Look at the table first','quiet')}</div></div>`}
const MODALS={start:startHtml,setup:setupHtml,over:overHtml,lobby:()=>lobbyHtml(),journey:()=>'',choose:chooseHtml};
function renderModal(){const m=$('#modal');if(!G&&!UI.modal)UI.modal='start';const f=MODALS[UI.modal],h=f?f():'';m.dataset.k=UI.modal||'';if(m._h!==h){const y=m.scrollTop,k=m.dataset.was===UI.modal;m.innerHTML=h;m._h=h;m.dataset.was=UI.modal||'';if(k)m.scrollTop=y;if(h&&UI.modal==='start'&&typeof m3Show==='function')m3Show($('#lamp3d'),'lamp',160)}m.hidden=!h;
  document.body.classList.toggle('modal',!!h);const a=$('#app');if(a)a.inert=!!h||UI.modal==='journey'}
function closeModal(){UI.modal=G&&G.first&&G.first.card?'stage':null;render();if(G){schedule()}}
function fillMenu(){$('#menubody').innerHTML=`${wbtn('drawer','Continue','go','data-v=""')}${wbtn('drawer','Rules','','data-v="rulesd"')}${wbtn('drawer','Cards and pieces','','data-v="refd"')}<button type="button" class="btn" data-bx-open>Boxes and cards</button>${wbtn('drawer','Settings','','data-v="setd"')}${wbtn('drawer','What happened so far','','data-v="logd"')}${wbtn('leave',JR.on?'Leave to the title':'Title and new game')}${G&&!JR.on&&exText(G.ex)?`<p class="exon">On this table: ${exText(G.ex)}.</p>`:''}`}
const segS=(a,L)=>`<div class="seg">${L.map(([v,l,on])=>`<button type="button" class="${on?'on':''}" data-ui="${a}" data-v="${v}" aria-pressed="${!!on}">${l}</button>`).join('')}</div>`;
function fillSettings(){$('#setbody').innerHTML=`<h3>Rival’s pace</h3>${segS('speed',[[.6,'Slow',UI.speed===.6],[1,'Calm',UI.speed===1],[2.5,'Fast',UI.speed===2.5]])}<h3>Sound</h3>${segS('snd',[[1,'On',SND.on],[0,'Off',!SND.on]])}<h3>Music</h3>${segS('mus',[[1,'On',SND.music],[0,'Off',!SND.music]])}<div class="acts">${wbtn('drawer','Choose the music','','data-v="musicd"')}${wbtn('drawer',G&&!G.over?'Back to the game':'Done','go','data-v=""')}</div>`}
function fillLog(){$('#logbody').innerHTML=G?`<ol class="log">${G.log.slice(0,120).map(l=>l.c==='round'||l.c==='turn'?`<li class="hd">${esc(l.t.replace(/—/g,'').trim())}</li>`:`<li>${esc(l.t)}</li>`).join('')}</ol>`:''}
const TILEOF={workshop:'artisans',exchange:'artisans',ravine:'artisans',lake:'sultan',city:'sultan'};
// the boxes in play: of the game on the table, on the title the ones switched on
function mixEx(){if(G&&!['start','setup'].includes(UI.modal))return G.ex||{};const o=UI.setup;return need5(o)?Object.assign({},o.ex,{sultan:true}):o.ex}
function fillRef(){const ex=mixEx(),on=k=>!TILEOF[k]||ex[TILEOF[k]];$('#refbody').innerHTML=`<h3>Tribes</h3><div class="ref">${TRIBES.filter(c=>c!=='artisan'||ex.artisans).map(c=>`<p>${pawn(c)}<span><b>${MPLUR[c]}</b> ${MHELP[c]}</span></p>`).join('')}</div><h3>Tiles</h3><div class="ref">${Object.keys(TILEDEF).filter(on).map(k=>`<p><img src="media/tile-${k}.webp" alt=""><span><b>${TILEDEF[k].n}</b> ${TILEDEF[k].x}</span></p>`).join('')}</div><h3>All djinns</h3><div class="djs">${DJINNS_FOR(ex).map(d=>djCard(d.k)).join('')}</div>
  <h3>Goods</h3><div class="ref">${Object.keys(RNAME).map(r=>`<p>${pic('good-'+r)}<span><b>${RNAME[r]}</b> ${RESOURCE_COUNT[r]} cards</span></p>`).join('')}</div>${ex.artisans?`<h3>Items of the Crafters</h3><div class="ref">${Object.keys(ITEMS).map(k=>`<p>${pic('item-'+k)}<span><b>${ITEMS[k].n}</b> ${ITEMS[k].x}</span></p>`).join('')}</div>`:''}${ex.thieves?`<h3>Cutpurses</h3><div class="ref">${Object.keys(THIEVES).filter(k=>k!=='artisan'||ex.artisans).map(k=>`<p>${pic('thief-'+k)}<span><b>${THIEVES[k].n}</b> ${THIEVES[k].x}</span></p>`).join('')}</div>`:''}${ex.sultan?`<h3>Wish cards of the Wonder Cities</h3><div class="wcs">${Object.keys(WISHES).filter(k=>!WISHES[k].art||ex.artisans).map(k=>wishCard(k)).join('')}</div>`:''}<h3>The pieces</h3><div class="ref m3" id="ref3d"></div>`;if(typeof m3Gallery==='function')m3Gallery($('#ref3d'))}
function menuDo(a,v){if(stageDo(a))return;switch(a){
  case 'drawer':if(!v)return GX.close();return GX.show(v);
  case 'continue':return loadSaved();
  case 'play':return beginGame({seats:['human','ai'],lv:['normal','normal']});
  case 'exbase':case 'exall':for(const [k] of EXN)UI.setup.ex[k]=a==='exall';keepSetup();return render();
  case 'learn':return learnStart();
  case 'journey':case 'map':GX.close();return jOpen();
  case 'setup':UI.modal='setup';return render();
  case 'start':keepSetup();return beginGame();
  case 'title':UI.modal='start';return render();
  case 'leave':GX.close();if(online())return netLeave();save();UI.modal='start';return render();
  case 'close':return closeModal();
  case 'lobby':UI.modal='lobby';return render();
  case 'again2':case 'same':{const g=G,sd=g.seed;const o={seats:g.pl.map(p=>p.human?'human':'ai'),lv:g.pl.map(p=>p.lv),ex:g.ex,learn:!!g.learn&&a==='same'};const d0=DEFSEED;if(a==='same')DEFSEED=sd;beginGame(o);DEFSEED=d0;return}
  case 'speed':UI.speed=+v;try{localStorage.setItem('soq_speed',v)}catch(e){}return fillSettings();
  case 'snd':if((v==='1')!==SND.on)toggleSound();return fillSettings();
  case 'mus':if((v==='1')!==SND.music)toggleMusic();return fillSettings()}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-np],[data-seat-set],[data-lv]');if(!b)return;const d=b.dataset,o=UI.setup;if(d.np)o.np=+d.np;else if(d.seatSet)o.seats[+d.seatSet]=d.v;else o.lv[+d.lv]=d.v;keepSetup();render()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ex){UI.setup.ex[e.target.dataset.ex]=e.target.checked;keepSetup();render()}});
function boot(){recallSetup();try{UI.speed=+localStorage.getItem('soq_speed')||1}catch(e){}
  GX.init({key:'soq'});GX.noKeys=false;GX.onShow=id=>{({menud:fillMenu,setd:fillSettings,logd:fillLog,refd:fillRef,musicd:()=>{$('#musicbody')._sig=null;renderMusic()}}[id]||(()=>{}))()};
  const c=GX.close;GX.close=function(){const was=GX.open;c.apply(GX,arguments);if(was&&G){schedule();autoStep()}};
  addEventListener('resize',()=>{UI.lkey=null;if(G)render()});if(window.GXV)GXV.watch(()=>{if(G){UI.lkey=null;render()}});
  // pictures of the table come first, in small groups, so nothing pops in during a turn
  const L=ASSET_FILES.filter(f=>/^(djinn|good|tile|token|meeple|icon|camp|back)-/.test(f));const next=()=>{L.splice(0,8).forEach(f=>{new Image().src='media/'+f});if(L.length)setTimeout(next,150)};setTimeout(next,600);
  musicInit();UI.modal=UI.netOpen?'setup':'start';render()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

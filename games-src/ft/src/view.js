// ---------- The table: everything on screen is drawn from G by render(); control.js decides what a touch does. ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PCOL=['#33302e','#0f827c','#c93f7e','#83502a','#5b6b80'];
Object.assign(UI,{modal:null,setup:{np:2,seats:['human','ai','ai','ai','ai'],lv:['normal','normal','normal','normal','normal'],ex:{artisans:true,sultan:true,thieves:true,promos:true}},fxSeen:0,
  dropAt:null,pend:null,mk:[],sell:null,shot:null,sheet:null,say:'',rings:[],rep:[],rest:0,undo:null,last:null,overFor:null,mine:[],holdLine:null,hint:null,mode:''});
// ---------- signs: one shape, one colour and one sign per tribe, the same everywhere ----------
const SIGN={vizier:'M4 19h16l1.500-11-5.500 4L12 4l-4 8-5.500-4z',elder:'M3 5c3.500-1.200 7-.8 9 1.200C14 4.200 17.500 3.800 21 5v14c-3.500-1.200-7-.8-9 1.200C10 18.200 6.500 17.800 3 19z',merchant:'M9 3h6l-1.600 3.600C18 9 20.500 13 20.500 16.500 20.500 20 18 21 12 21s-8.500-1-8.500-4.500C3.500 13 6 9 10.600 6.600z',
  builder:'M4 3h13l4 4-4 3h-3v12h-4V10H4z',assassin:'M12 1l3.200 11H20v3h-6v7h-4v-7H4v-3h4.800z',artisan:'M12 2l8 7-8 13L4 9z'};
const pawn=(c,x)=>`<i class="pw${x?' '+x:''}" data-c="${c}"><img src="media/meeple-${c}.webp" alt=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SIGN[c]}"/></svg></i>`;
const pic=(f,x)=>`<img class="pc${x?' '+x:''}" src="media/${f}.webp" alt="">`;
const TRIBES=['vizier','elder','merchant','builder','assassin','artisan'];
const nPeople=(n,c)=>`${n} ${n===1?MNAME[c]:MPLUR[c]}`;
const the=t=>`the ${TILEDEF[t.k].n}`;
const FACE=['farid','hadiya','layla','marwan','nimr','qadira','qays','sabah','tahir','yusra','zubaida'];
const face=p=>{const n=String(p.nm).toLowerCase();return `<img class="face" src="media/${p.nm==='You'||(p.human&&!FACE.includes(n))?'camp-you':FACE.includes(n)?'camp-'+n:'token-camel-'+p.i}.webp" alt="">`};
// ---------- who looks at the table ----------
const online=()=>typeof NET!=='undefined'&&NET.on;
const me=()=>{if(!G||UI.replaying||(G.first&&G.first.card))return null;const s=sideToAct();if(online()&&s!==NET.mySeat)return null;return s>=0&&P(s).human?P(s):null};
const human=()=>!!(G&&G.pl.some(p=>p.human));
function viewP(){if(!G)return null;if(online())return P(NET.mySeat)||G.pl[0];return me()||G.pl.find(p=>p.human)||G.pl[0]}
function shownTotal(p){const s=scoreOf(p);return online()&&!G.over&&p.i!==NET.mySeat?s.total-s.items:s.total}   // online a rival's items are face down
const seatName=p=>p.nm;
const T=ms=>ANIM?ms/(UI.speed||1):0;
// ---------- wish cards: one mark (violet card, gold number) on the city, on the mat and in the windows ----------
const TICK='<svg viewBox="0 0 24 24" class="tick" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>',GRID=on=>`<svg viewBox="0 0 24 24" class="pc" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${1+i%3*8}" y="${1+Math.floor(i/3)*8}" width="6" height="6" rx="1" fill="${on.includes(i)?'#a83c28':'#d9c49c'}"/>`).join('')}</svg>`;
const WICON={markets:[()=>pic('tile-small'),()=>pic('tile-large')],palaces:()=>pic('token-palace'),palms:()=>pic('token-palm'),line:()=>GRID([3,4,5]),corner:()=>GRID([2]),twice:()=>pic('icon-star'),djinns:()=>pic('icon-djinn'),mason:()=>pawn('builder'),advisors:()=>pawn('vizier'),sages:()=>pawn('elder'),shrines:()=>pic('tile-sacred'),workshop:()=>pic('tile-workshop'),precious:()=>pic('item-gem7')};
const WTIMES={palaces:2,palms:2,twice:2,djinns:3,advisors:4,sages:3,shrines:2,precious:3};
function wishIcons(k){const W=WISHES[k];if(W.res)return pic('good-'+W.res).repeat(2);if(W.ev&&W.ev!=='mason')return pawn('assassin')+'<em>→</em>'+pawn(W.ev.slice(5));const f=WICON[k];return Array.isArray(f)?f.map(x=>x()).join(''):f().repeat(WTIMES[k]||1)}
function wishIcon(k){const W=WISHES[k];return W.res?pic('good-'+W.res):W.ev&&W.ev!=='mason'?pawn(W.ev.slice(5),'gone'):Array.isArray(WICON[k])?WICON[k][1]():WICON[k]()}
const wishCard=(k,x)=>`<article class="wcard" data-wish="${k}"><h3>${esc(WISHES[k].n)}</h3><div class="wi">${wishIcons(k)}</div><p>${esc(WISHES[k].x)}</p><b class="gold">${pic('icon-coin')}${WISHES[k].g}</b>${x||''}</article>`;
const wishMini=(k,done)=>`<button type="button" class="mini wm${done?' done':''}" data-info="wish:${k}" aria-label="Wish ${esc(WISHES[k].n)}${done?', granted':''}: ${esc(WISHES[k].x)} ${WISHES[k].g} coins">${wishIcon(k)}${done?TICK:`<b>${WISHES[k].g}</b>`}</button>`;
// ---------- the land ----------
const SIGNS={oasis:()=>pic('token-palm'),village:()=>pic('token-palace'),sacred:()=>pic('icon-djinn'),small:()=>pic('icon-basket'),large:()=>pic('icon-basket')+pic('icon-basket'),workshop:()=>pic('glyph-workshop'),exchange:()=>pic('glyph-exchange'),city:()=>pic('glyph-city')};
function people(m,hand){const n={};for(const c of m)n[c]=(n[c]||0)+1;const tot=m.length+hand.length;
  const some=tot<=6?m.map(c=>pawn(c)).join(''):TRIBES.filter(c=>n[c]).map(c=>`<span class="pn">${pawn(c)}${n[c]>1?`<b>${n[c]}</b>`:''}</span>`).join('');
  return some+hand.map(c=>pawn(c,'up')).join('')}
const sortP=a=>a.slice().sort((x,y)=>TRIBES.indexOf(x)-TRIBES.indexOf(y));
function tileIn(t,L){const own=owner(t),mv=G.move,hand=mv&&mv.at===t.i?mv.hand:[];const s=SIGNS[t.k];
  const built=pic('token-palace').repeat(t.pal>2?1:t.pal)+(t.pal>2?`<b>${t.pal}</b>`:'')+pic('token-palm').repeat(t.palm>2?1:t.palm)+(t.palm>2?`<b>${t.palm}</b>`:'');
  // the way on the screen from the tile the move starts on to this one: only direct neighbours get an arrow
  let arr='';if(mv&&mv.at!=null&&mv.at!==t.i&&me()&&L.lit.has(t.i)&&(L.sel==null||L.sel===t.i)){const o=slots(),C=cols(),pos=i=>[o.indexOf(i)%C,Math.floor(o.indexOf(i)/C)];const [fx,fy]=pos(mv.at),[tx,ty]=pos(t.i),dx=tx-fx,dy=ty-fy;
    const d=Math.abs(dx)+Math.abs(dy)!==1?'':dx===1?'r':dx===-1?'l':dy===1?'d':'u';if(d)arr=`<svg class="arr arr-${d}" viewBox="0 0 128 128" aria-hidden="true"><path d="M64 10L116 70H84V116H44V70H12Z"/></svg>`}
  return `<img class="land" src="media/tile-${t.k}.webp" alt="">${t.wish?`<span class="does wish">${wishIcon(t.wish)}<b>${WISHES[t.wish].g}</b></span>`:s?`<span class="does">${s()}</span>`:''}${t.block?'':`<b class="val">${t.v}</b>`}
   <span class="ppl" data-n="${Math.min(7,t.m.length+hand.length)}">${people(sortP(t.m),sortP(hand))}</span>
   ${own!=null&&t.tent==null&&!t.m.length&&!hand.length?`<i class="own cam" aria-hidden="true"><i></i></i>`:own!=null?`<img class="own" src="media/token-${t.tent!=null?'tent':'camel'}-${own}.webp" alt="">`:''}${built?`<span class="built">${built}</span>`:''}${arr}`}
function tileSay(t){const o=owner(t),n=handCounts(t.m);return `${TILEDEF[t.k].n}, ${t.v} points. ${Object.keys(n).map(c=>nPeople(n[c],c)).join(', ')||'Nobody here'}.${o!=null?' Held by '+P(o).nm+'.':''}${t.wish?` Wish card ${WISHES[t.wish].n}: ${WISHES[t.wish].x} ${WISHES[t.wish].g} coins.`:''}`}
function cols(){const a=Math.max(G.W,G.H),b=Math.min(G.W,G.H);return UI.mode==='ph'?b:a}
// the engine's grid is W wide; a tall screen shows it turned, neighbours stay neighbours
function slots(){const C=cols(),turn=C!==G.W,o=[];if(!turn){for(let i=0;i<G.W*G.H;i++)o.push(i);return o}for(let c=0;c<G.W;c++)for(let r=0;r<G.H;r++)o.push(r*G.W+c);return o}
// the line stands in the middle of the land: as near as can be to every tile. These rows lie below it
const cutRow=()=>UI.mode==='side'?99:Math.ceil(G.W*G.H/cols()/2),lo=k=>k>=cutRow()*cols();
function renderGrid(L){const g=$('#grid'),order=slots();g.style.setProperty('--C',cols());g.style.setProperty('--R',order.length/cols());
  if(g.children.length!==order.length||g.dataset.o!==order.join()){g.innerHTML=order.map(i=>`<div class="tile" data-tile="${i}" role="button" tabindex="0"></div>`).join('');g.dataset.o=order.join()}
  for(const e of g.children){const t=G.board[+e.dataset.tile],own=owner(t);
    const cls=['tile',t.block?'blk':t.blue?'blue':'red','k-'+t.k,own!=null?'held':'',L.lit.has(t.i)?(L.soft?'soft':'lit'):L.dim?'dim':'',L.point===t.i?'hint':'',lo(order.indexOf(t.i))?'lo':'',L.sel===t.i?'sel':'',UI.rings.includes(t.i)?'ring':UI.mine.includes(t.i)?'ring me':'',G.move&&G.move.at===t.i?'at':''].filter(Boolean).join(' ');
    if(e.className!==cls)e.className=cls;const oc=own!=null?PCOL[own]:'';if(e.style.getPropertyValue('--oc')!==oc)e.style.setProperty('--oc',oc);
    const h=tileIn(t,L);if(e._h!==h){e.innerHTML=h;e._h=h;e.setAttribute('aria-label',tileSay(t));e.title=tileSay(t)}}
  // mountains (Crafters) stand between two tiles
  for(const e of g.children)e.classList.remove('wr','wb');for(const k in G.walls){let [a,b]=k.split('_').map(Number);const turn=cols()!==G.W;const e=g.querySelector(`[data-tile="${a}"]`);if(e)e.classList.add((b-a===1)!==turn?'wr':'wb')}
  drawStay()}
// who stays on the touched tile, or whom my Shadows take there: the people themselves, above it, so its own people stay in sight
const stayBtns=i=>sortP(dropsOn(i)).map(c=>`<button type="button" class="hp${firstDrop(i)===c?' on':''}" data-drop="${c}" aria-label="${MNAME[c]} stays">${pawn(c)}</button>`).join('');
function drawStay(){const s=$('#stay'),i=G.move?UI.dropAt:UI.shot?UI.shot[0].kill.tile:null,e=i!=null&&$(`#grid [data-tile="${i}"]`);s.hidden=!e;if(!e)return;s.innerHTML=!G.move?shotBtns():stayBtns(i);
  const w=s.offsetWidth,h=s.offsetHeight,g=$('#grid');s.style.left=Math.max(0,Math.min(g.offsetWidth-w,e.offsetLeft+e.offsetWidth/2-w/2))+'px';s.style.top=(e.offsetTop>=h&&Math.floor([...g.children].indexOf(e)/cols())!==cutRow()?e.offsetTop-h+4:e.offsetTop+e.offsetHeight-4)+'px'}
// ---------- the bid path ----------
// places of one price: the last to come stands first, exactly as on the real track
function track(){const st=G.track.map((t,s)=>({s,cost:t.cost,b:G.bids.find(b=>b.spot===s)||null}));for(const c of new Set(st.map(x=>x.cost))){const z=st.filter(x=>x.cost===c),zb=z.map(x=>x.b).filter(Boolean).sort((a,b)=>b.n-a.n);z.forEach((x,i)=>{x.b=zb[i]||null})}
  if(G.phase==='turn'&&!G.over){const gone=new Set(G.order.slice(0,G.turnIdx).map(m=>m.p+':'+m.k)),now=G.order[G.turnIdx];for(const x of st)if(x.b){const k=x.b.mk.p+':'+x.b.mk.k;x.done=gone.has(k);x.now=now&&k===now.p+':'+now.k}}return st}
function stones(L){return track().map(x=>{const can=L.spots.filter(m=>G.track[m.spot].cost===x.cost),m=can.find(m=>!m.fk),open=!x.b&&(x.cost>0||can.length>0);
  const c=x.b?`<img class="mk" src="media/token-camel-${x.b.mk.p}.webp" alt="${esc(P(x.b.mk.p).nm)}">`:'';
  return `<button type="button" class="stone${x.b?' has':''}${x.done?' done':''}${x.now?' now':''}${m&&open?' lit':''}" ${m&&open?`data-do='${esc(JSON.stringify(m))}'`:`data-info="spot:${x.s}"`} data-spot="${x.s}" aria-label="${x.cost?x.cost+' coins':'free'}${x.b?', '+esc(P(x.b.mk.p).nm):''}"><b>${x.cost}</b>${c}</button>`}).join('')}
const orderNow=()=>track().filter(x=>x.b).map(x=>x);
function bidsHtml(L){const nx=G.phase==='turn'?G.nextBid.concat(G.order.slice(G.turnIdx+1)):G.bidQueue;
  return head('Bid path','bids')+`<div class="path">${stones(L)}</div><p class="note"><b>Highest plays first.</b> You pay the number.</p><div class="q"><span>${G.phase==='bid'?'Still to bid':'Next round bids'}</span>${nx.map(m=>`<img class="mk" src="media/token-camel-${m.p}.webp" alt="${esc(P(m.p).nm)}">`).join('')}</div>`}
const head=(t,k,x)=>`<header><h2>${t}</h2>${x||''}<button type="button" class="back" data-sheet="${k}">Back to the board</button></header>`;
// ---------- the market ----------
function goodCard(r,a,cls,at){return `<button type="button" class="good ${cls||''}" data-r="${r}" ${a} aria-label="${esc(RNAME[r])}${at?`, place ${at} in the row`:''}">${pic('good-'+r)}<span>${esc(RNAME[r])}</span></button>`}
function marketHtml(L){let h='';for(let j=0;j<9;j++){const r=G.market[j];const c=(L.cards.has(j)&&UI.mode!=='pc'?'lit ':'')+(UI.mk.includes(j)?'on ':'')+(j<3?'g3 ':j<6?'g6 ':'');
    h+=r?goodCard(r,L.cards.has(j)?`data-card="${j}"`:`data-info="good:${r}"`,c,j+1):`<span class="good none ${c}"></span>`}
  const n=G.rdeck.length;
  return head('Market','market',`<span class="deck">${pic('back-default')}<b>${n}</b></span>`)+`<div class="goods"><span class="band b3">A Stall sells 1 of these 3 for 3 coins</span>${h}<span class="band b6">A Grand Bazaar sells 2 of the first 6 for 6 coins</span></div>`}
// ---------- the djinns ----------
const COST={EF:'1 Sage or 1 Mystic',EEF:'2 Sages, or 1 Sage and 1 Mystic',F:'1 Mystic','F+':'Mystics'};
const payHtml=c=>{const s=pawn('elder'),f=pic('good-fakir');return {EF:s+'<em>or</em>'+f,EEF:s+s+'<em>or</em>'+s+f,F:f,'F+':f}[c]||''};
// no Crafters in the game, no Crafters in a djinn's words
const djX=s=>mixEx().artisans?s:s.replace(', Sages or Crafters',' or Sages').replace(', a Crafter joins you with an item','');
function djCard(k,x){const d=DJ[k];x=x||{};return `<article class="dj ${x.cls||''}" data-dj="${k}"><button type="button" class="djp" ${x.a||`data-info="dj:${k}"`} title="${esc(djX(d.x))}" aria-label="${esc(d.n)}, ${d.vp} points. ${esc(d.x)}"><img src="media/djinn-${k}.webp" alt=""></button>
  <div class="djt"><h3>${esc(d.n)}<b class="vp">${d.vp}<i>&nbsp;points</i></b></h3><p>${esc(djX(d.s||d.x))}</p>${x.btn||(d.cost?`<div class="use">Use: ${payHtml(d.cost)}</div>`:'<div class="use">Always works</div>')}</div></article>`}
const thCard=(k,x)=>`<article class="dj th ${x.cls||''}"><button type="button" class="djp" data-info="th:${k}" aria-label="${esc(THIEVES[k].n)}"><img src="media/thief-${k}.webp" alt=""></button><div class="djt"><h3>${esc(THIEVES[k].n)}<b class="vp">${THIEFVP}<i>&nbsp;points</i></b></h3><p>${esc(THIEVES[k].x)}</p>${x.btn||''}</div></article>`;
const payTxt=p=>[p.el?`${p.el} Sage${p.el>1?'s':''}`:'',p.fk?`${p.fk} Mystic${p.fk>1?'s':''}`:''].filter(Boolean).join(' + ');
const doBtn=(m,l,c)=>`<button type="button" class="btn ${c||''}" data-do='${esc(JSON.stringify(m))}'>${l}</button>`;
function djinnsHtml(L){const pays=(f)=>{const ms=L.dj.filter(f);return ms.length&&bigTray()?' ':ms.length?`<div class="pay">${ms.map(m=>doBtn(m,m.act==='item'?'Take it free':`Summon <span class="pp" role="img" aria-label="for ${payTxt(m.pay)}">${pawn('elder').repeat(m.pay.el)}${pic('good-fakir').repeat(m.pay.fk)}</span>`,'go')).join('')}</div>`:''};
  return head('Djinns','djinns',`<span class="deck">${pic('back-lamp')}<b>${G.djDeck.length}</b></span>`)+`<p class="note">Summon one at a Shrine for 2 Sages, or 1 Sage and 1 Mystic.</p><div class="djs">${G.djRow.map(k=>{const b=pays(m=>m.dj===k);return djCard(k,{cls:b.trim()?'lit':'',btn:b})}).join('')}${G.djRow.length<3?`<p class="gap">New djinns come when everyone has played.</p>`:''}${(G.thRow||[]).map(k=>{const b=pays(m=>m.thief===k);return thCard(k,{cls:b.trim()?'lit':'',btn:b})}).join('')}</div>`}
function pilesHtml(){const s=SUP();return `<button type="button" class="pile" data-info="palm">${pic('token-palm')}<b>${s.palm}</b><span>palms<em>, 3 points each</em></span></button><button type="button" class="pile" data-info="palace">${pic('token-palace')}<b>${s.pal}</b><span>palaces<em>, 5 points each</em></span></button>${G.ex.artisans?`<button type="button" class="pile" data-info="items">${pic('back-copper')}<b>${G.items.length}</b><span>items</span></button>`:''}${G.ex.sultan&&G.wishDeck?`<button type="button" class="pile" data-info="wishes"><span class="wback">${pic('icon-star')}</span><b>${G.wishDeck.length}</b><span>wishes</span></button>`:''}`}
// ---------- mats ----------
function sets(res){const c={};for(const r of res)c[r]=(c[r]||0)+1;const o=[];while(true){const k=Object.keys(c).filter(x=>c[x]>0);if(!k.length)return o;o.push(k);k.forEach(x=>c[x]--)}}
const cnt=(ic,n,l,k)=>`<span class="cnt" data-k="${k}">${ic}<b>${n}</b>${l?`<em>${l}</em>`:''}</span>`;
function kept(p,L){const kill=L.foe.filter(m=>m.kill.pl===p.i);return [['vizier',p.vz],['elder',p.el],['artisan',p.art]].filter(x=>x[1]||x[0]!=='artisan').map(([c,n])=>{const k=kill.some(m=>m.kill.c===c);
  return `<${k?'button type="button"':'span'} class="cnt${n?'':' zero'}${k?' lit':''}" data-k="${c}" ${k?`data-foe="${p.i}:${c}"`:''}>${pawn(c)}<b>${n}</b></${k?'button':'span'}>`}).join('')+cnt(pic('good-fakir'),p.fk,'','fakir')}
function matHtml(p,L,big){const act=sideToAct()===p.i&&!G.over,tot=`<b class="tot" data-k="tot">${shownTotal(p)}<em> points</em></b>`;
  const base=cnt(pic('icon-coin'),p.coins,big?'coins':'','coin')+cnt(pic('token-camel-'+p.i),p.camels,big?'camels':'','camel')+(p.tent?cnt(pic('token-tent-'+p.i),1,'','tent'):'')+kept(p,L);
  const who=`<button type="button" class="who" data-info="mat:${p.i}" aria-label="${esc(p.nm)}, ${shownTotal(p)} points">${face(p)}<span><strong>${esc(p.nm)}</strong>${tot}</span></button>`;
  const ss=sets(p.res);const goods=big?ss.map(s=>`<span class="set${ss.length>1||s.length>5?' many':''}">${s.map(r=>`<button type="button" class="sg${UI.sell&&s===ss[0]&&UI.sell.includes(r)?' on':''}" data-good="${r}" aria-label="${esc(RNAME[r])}">${pic('good-'+r)}</button>`).join('')}<b><i>${s.length} kind${s.length>1?'s':''} = </i>${sellValue(s.length)}</b></span>`).join(''):ss.length?`<span class="set sm">${Object.entries(p.res.reduce((a,r)=>(a[r]=(a[r]||0)+1,a),{})).map(([r,n])=>pic('good-'+r)+(n>1?`<b>${n}</b>`:'')).join('')}</span>`:'';
  const tight=p.dj.length*300+((p.items||[]).length+(p.thieves||[]).length+(p.wish||[]).length+(p.wdone||[]).length)*(innerWidth<1700?56:84)+ss.reduce((a,s)=>a+s.length*(innerWidth<1700?30:36)+(innerWidth<1700?140:110),0)>innerWidth-(innerWidth<1700?560:640);
  const djs=p.dj.map(k=>{const u=big?L.pow.find(m=>m.act==='djinn'&&m.k===k):null;const d=DJ[k];return big?`<span class="mdj${u?' lit':''}${tight?' tight':''}"><button type="button" class="djp" data-info="dj:${k}" title="${esc(d.n)}: ${esc(d.x)}"><img src="media/djinn-${k}.webp" alt=""></button><span><strong><span class="nm">${esc(d.n)}</span> <b class="vp">${d.vp}</b></strong>${u?`<button type="button" class="btn go sm" data-pow="${k}">Use: ${esc(d.u||'power')}</button>`:`<small>${esc(d.s||d.x)}</small>`}</span></span>`:`<button type="button" class="mini" data-info="dj:${k}" title="${esc(d.n)}, ${d.vp} points: ${esc(d.x)}"><img src="media/djinn-${k}.webp" alt="${esc(d.n)}"></button>`}).join('');
  const it=(p.items||[]).map(k=>{const hid=online()&&p.i!==NET.mySeat&&!G.over,u=big&&L.pow.some(m=>m.act==='item'&&m.k===k);return hid?pic('back-copper','it'):`<button type="button" class="mini${u?' lit':''}" ${u?`data-item="${k}"`:`data-info="item:${k}"`} aria-label="${esc(ITEMS[k].n)}">${pic('item-'+k)}</button>`}).join('')+(p.thieves||[]).map(t=>`<button type="button" class="mini" data-info="th:${t.k}">${pic('thief-'+t.k)}</button>`).join('')+(p.wish||[]).map(k=>wishMini(k)).join('')+(p.wdone||[]).map(k=>wishMini(k,1)).join('');
  if(UI.mode!=='pc'&&!big){const n=p.res.length,d=p.dj.length+(p.items||[]).length+(p.thieves||[]).length+(p.wish||[]).length;return `<div class="mat${G.ex.artisans?' six':''}${act?' act':''}${UI.hot===p.i?' hot':''}" data-seat="${p.i}" style="--pc:${PCOL[p.i]}">${who}<span class="base">${base}</span><button type="button" class="gs has${p===viewP()&&L.pow.length?' lit':''}" data-info="mat:${p.i}" aria-label="${n} goods, ${d} djinns, items and other cards">${pic('icon-basket')}<b>${n}</b>${pic('icon-djinn')}<b>${d}</b></button></div>`}
  const empty=big&&!p.res.length&&!p.dj.length&&!it?'<span class="hint">Goods and djinns you win lie here.</span>':'';
  return `<div class="mat${big?' big':''}${G.ex.artisans?' six':''}${big&&tight&&p.dj.length>2?' crowd':''}${act?' act':''}${UI.hot===p.i?' hot':''}" data-seat="${p.i}" style="--pc:${PCOL[p.i]}">${who}<span class="base">${base}</span>${goods?`<span class="gs">${goods}</span>`:''}${djs||it?`<span class="ds">${djs}${it}</span>`:''}${empty}</div>`}
// ---------- phone: three clear edges with the live state as small pictures ----------
function edgesHtml(L){const b=track().filter(x=>x.b);
  return `<button type="button" data-sheet="bids"><span>${b.length?b.map(x=>`<img class="mk${x.done?' done':''}${x.now?' now':''}" src="media/token-camel-${x.b.mk.p}.webp" alt="">`).join(''):G.bidQueue.map(m=>`<img class="mk done" src="media/token-camel-${m.p}.webp" alt="">`).join('')}</span><b>Bids</b></button>
   <button type="button" data-sheet="market"><span>${G.market.slice(0,3).map(r=>pic('good-'+r)).join('')}</span><b>Market</b></button>
   <button type="button" data-sheet="djinns" class="${L.dj.some(m=>m.act==='item')?'lit':''}"><span>${G.djRow.map(k=>`<img class="por" src="media/djinn-${k}.webp" alt="">`).join('')}</span><b>Djinns</b></button>`}
// ---------- put it on screen ----------
function put(s,h){const e=$(s);if(e&&e._h!==h){e.innerHTML=h;e._h=h}}
function render(){if(G&&!UI.modal)document.documentElement.setAttribute('data-gx-wide','off');else document.documentElement.removeAttribute('data-gx-wide');   // the table fills a wide screen by itself
  if(!G){document.body.classList.add('nogame');renderModal();return}document.body.classList.remove('nogame');layout();const L=lights(),mp=viewP();
  put('#round',`Round ${G.round}${JR.on&&JR.st&&JR.st.tw.limit?' of '+JR.st.tw.limit:''}${G.endTrig&&!G.over?' <b>last round</b>':''}`);put('#goal',JR.on&&JR.st?`<b>${jName(JR.st)}</b> ${esc(jGoalShort(JR.st))}`:firstOn()?stageBar():'');document.body.dataset.first=firstOn()?G.first.stage:'';
  $('#foes').dataset.n=G.pl.length-1;put('#foes',G.pl.filter(p=>p!==mp).map(p=>matHtml(p,L)).join(''));put('#mine',matHtml(mp,L,UI.mode==='pc'));
  put('#bids',bidsHtml(L));put('#market',marketHtml(L));put('#djinns',djinnsHtml(L));put('#piles',pilesHtml());put('#edges',edgesHtml(L));renderGrid(L);if(window.BOARD3)BOARD3.sync(L);renderTray(L);
  document.body.dataset.sheet=UI.mode==='pc'?'':UI.sheet||'';document.body.classList.toggle('jr',JR.on);document.body.dataset.frame=JR.on?jS().skin:'';renderModal();animate();UI.last=capture();overCheck();autoStep()}
function renderTray(L){const t=tray(L||lights()),home=$(UI.mode==='side'||(UI.mode==='ph'&&UI.sheet)?'#tbl':'#brd');if($('#tray').parentNode!==home)home.append($('#tray'));   // under an open sheet the line goes below it
  $('#tray').classList.toggle('two',!!t.two);$('#tray').classList.toggle('col',t.two===2);put('#tray',`<div class="say${t.cls?' '+t.cls:''}${UI.mode==='ph'&&UI.sheet?' low':''}">${t.who||''}<p>${t.text}</p>${t.pts!=null?`<b class="pts${t.pts<0?' less':''}">${t.pts>=0?'+':'−'}${Math.abs(t.pts)}<small> point${Math.abs(t.pts)===1?'':'s'}</small></b>`:''}${t.ok||''}</div>${t.btns?`<div class="btns">${t.pre||''}${t.btns}</div>`:''}`)}
// tile size from the room that is left; it only changes when the window does
function layout(){const W=innerWidth,H=document.documentElement.clientHeight||innerHeight,m=W>=1200&&H>=640?'pc':W>H?'side':'ph';UI.mode=m;const R=document.documentElement;if(R.dataset.mode!==m)R.dataset.mode=m;const key=[W,H,m,G.W,G.H].join();if(UI.lkey===key)return;UI.lkey=key;
  const C=cols(),Rw=G.W*G.H/C;const gap=m==='pc'?6:3,th0=m==='pc'?(W>=1700?78:H<=900?72:66):H<=690?92:98,band=m==='side'?0:th0+gap;R.style.setProperty('--trh',th0+'px');R.style.setProperty('--band',band+'px');R.style.setProperty('--cut',m==='side'?0:cutRow());
  const b=$('#bwrap');const w=b.clientWidth,h=b.clientHeight-band;R.style.setProperty('--trw',w+'px');let tw=(w-gap*(C-1))/C,th=(h-gap*(Rw-1))/Rw;
  if(m!=='ph'){const s=Math.min(tw,th);tw=Math.min(tw,s*1.12);th=s}else th=Math.min(th,tw*1.25);
  if(m==='pc'){R.style.setProperty('--bw',Math.floor(tw*C+gap*(C-1))+'px')}
  R.style.setProperty('--tw',Math.floor(tw)+'px');R.style.setProperty('--th',Math.floor(th)+'px')}
// ---------- motion: things travel from where they were to where they are ----------
const rc=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width?{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}:null};
function capture(){const o={seed:G.seed,mk:{},dj:{},market:G.market.slice(),djRow:G.djRow.slice()};
  G.market.forEach((r,j)=>{o.mk[j]=rc($$('#market .good')[j])||rc($('#edges [data-sheet=market]'))});for(const k of G.djRow)o.dj[k]=rc($(`#djinns [data-dj="${k}"] .djp`))||rc($('#edges [data-sheet=djinns]'));return o}
const seatEl=(i,k)=>rc($(`.mat[data-seat="${i}"] [data-k="${k}"]`))||rc($(`.mat[data-seat="${i}"] .who`));
function fly(html,a,b,o){o=o||{};if(!a||!b||!ANIM||document.hidden)return;const e=document.createElement('div');e.className='fly '+(o.cls||'');e.innerHTML=html;const s=o.size||44;e.style.cssText=`left:${a.x-s/2}px;top:${a.y-s/2}px;width:${s}px;height:${s}px`;$('#fx').appendChild(e);
  const dx=b.x-a.x,dy=b.y-a.y,d=T(o.ms||600);const an=e.animate([{transform:'none',opacity:1},{transform:`translate(${dx/2}px,${dy/2-30}px) scale(1.25)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(${o.end||.8})`,opacity:o.gone?0:1}],{duration:d,delay:o.delay||0,easing:'cubic-bezier(.3,.1,.2,1)',fill:'both'});an.onfinish=()=>e.remove();setTimeout(()=>e.remove(),d+(o.delay||0)+400)}
const hideTill=(e,ms)=>{if(e&&ANIM)e.animate([{opacity:0},{opacity:0,offset:.95},{opacity:1}],{duration:T(ms||600)})};
const FXS={pick:'pick',drop:'drop',take:'take',camel:'camel',coins:'coins',res:'take',kill:'kill',djinn:'djinn',build:'build',bid:'bid',round:'round',win:'win',thief:'kill',item:'djinn',wish:'djinn',grant:'coins'};
function animate(){const L=UI.last,ev=UI.fx.slice(UI.fxSeen);UI.fxSeen=UI.fx.length;if(UI.fx.length>60){UI.fx.splice(0,40);UI.fxSeen=UI.fx.length}
  const was=UI.act0;UI.act0=G.act?{c:G.act.color,n:G.act.n,e:G.act.tile}:UI.act0;
  for(const f of ev){if(FXS[f.t]&&typeof sfx==='function')sfx(FXS[f.t]);if(!L||L.seed!==G.seed||UI.replaying)continue;const tile=i=>rc($(`#grid [data-tile="${i}"]`)),S=UI.mode==='pc'?56:40;
    if(f.t==='bid'){const x=G.bids.length?G.bids[G.bids.length-1]:G.order.length&&UI.lastBid;const s=track().find(q=>q.b&&x&&q.b.n===x.n);const e=s&&$(`${UI.mode==='pc'?'#bids':UI.sheet==='bids'?'#bids':'#tray'} [data-spot="${s.s}"] .mk`)||$('#edges .mk');if(e){fly(pic('token-camel-'+f.x),seatEl(f.x,'camel'),rc(e),{size:S,end:1});hideTill(e)}}
    else if(f.t==='drop'&&G.board[f.x]){const p=UI.prevAt!=null?tile(UI.prevAt):null,c=UI.dropC;if(p&&c){fly(pawn(c),p,tile(f.x),{size:S,ms:420,end:1,cls:'walk'})}}
    else if(f.t==='take'&&UI.act0){const a=UI.act0,at=tile(f.x),to=seatEl(G.cur,a.c),off=()=>{for(let i=0;i<a.n;i++)fly(pawn(a.c),at,to,{size:S,delay:T(200+i*120),gone:!['vizier','elder','artisan'].includes(a.c)})};if(window.BOARD3&&BOARD3.on)setTimeout(off,T(430));else off()}
    else if(f.t==='camel'){const e=$(`#grid [data-tile="${f.x}"] .own`);fly(pic(`token-${f.w==='tent'?'tent':'camel'}-${f.p}`),seatEl(f.p,'camel'),tile(f.x),{size:S,delay:T(300),end:1});hideTill(e,900)}
    else if(f.t==='build'){const e=$(`#grid [data-tile="${f.x}"] .built`);fly(pic(f.w==='pal'?'token-palace':'token-palm'),rc($(`#piles [data-info="${f.w==='pal'?'palace':'palm'}"]`))||seatEl(G.cur,'coin'),tile(f.x),{size:S,end:1});hideTill(e)}
    else if(f.t==='coins')for(let i=0;i<4;i++)fly(pic('icon-coin'),was||UI.act0?tile((UI.act0||was).e):null,seatEl(G.cur,'coin'),{size:34,delay:T(i*90)});
    else if(f.t==='res'){const now=G.market.slice(),gone=[];L.market.forEach((r,j)=>{const k=now.indexOf(r);if(k>=0)now.splice(k,1);else gone.push(j)});gone.forEach((j,i)=>fly(pic('good-'+L.market[j]),L.mk[j],rc($(`.mat[data-seat="${G.cur}"] .gs`))||seatEl(G.cur,'fakir'),{size:S+10,delay:T(i*130)}))}
    else if(f.t==='kill'&&f.x!=null&&UI.killC)fly(pawn(UI.killC),tile(f.x),{x:tile(f.x).x,y:tile(f.x).y-90},{size:S,gone:1,ms:800});
    else if(f.t==='summon'&&L.dj[f.x])fly(`<img class="fdj" src="media/djinn-${f.x}.webp" alt="">`,L.dj[f.x],rc($(`.mat[data-seat="${G.cur}"] .ds`))||seatEl(G.cur,'tot'),{size:120,ms:900,end:.5})}
  // a total that changed says by how much
  for(const p of G.pl){const t=shownTotal(p),k='t'+p.i;if(L&&L.seed===G.seed&&UI[k]!=null&&UI[k]!==t&&!UI.replaying&&ANIM){const at=rc($(`.mat[data-seat="${p.i}"] .tot`));if(at){const e=document.createElement('div'),d=t-UI[k];e.className='pop '+(d>0?'up':'down');e.textContent=(d>0?'+':'−')+Math.abs(d);e.style.cssText=`left:${at.x+at.w/2+4}px;top:${at.y-16}px`;$('#fx').appendChild(e);setTimeout(()=>e.remove(),T(1800)+200)}}UI[k]=t}}

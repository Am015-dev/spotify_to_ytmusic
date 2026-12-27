// "Boxes and cards": one page to choose the base box and the expansions, and to look at every card of each box. Opened from the title and the menu.
// A box here is a box as it was sold; k = the switches of the set-up it turns (exp.js, saved by saveSetup). BOOK = its number of printed cards (coverage.json), the page counts ours against it.
const BXP=(function(){
  let el=null,box='base',kind='all',big=null,list=true,from=null;
  const TOK={beetle:{n:'The Brass Beetle',ty:'Curse pack card',x:'Its holder is safe from some curses. The Omen Die and the curse cards decide who takes it.'},
    darling:{n:'The Darling',ty:'Cragback’s card',x:'While you have it you roll 1 extra die. A monster that wounds its holder takes it.'},
    form:{n:'Two Forms',ty:'Sabervolt’s card, two sides',x:'Upright: it buys cards as usual, and before buying it may pay 1 energy to drop to all fours. On all fours: once a turn it may reroll one die more, but it cannot buy cards.'}};
  const BOX=[
   {b:'base',n:'Base box',d:'The whole game. Always on the table.',cards:()=>BASEDECK,mon:[0,1,2,3,4,5],p:'6 black dice, 2 green dice, 12 shrink tokens, 12 poison tokens, 3 smoke counters, 1 copy token'},
   {b:'xp',n:'Brainjack',k:['xp'],d:'Take over the dice of another monster. Cards you save for the right moment.',cards:()=>MBDECK,mon:[6,7,8],evo:1,p:'8 Brainjack tokens'},
   {b:'evo',n:'Secret powers',k:['evo','m2'],off:['draft'],d:'Every monster gets its own 8 cards. Three hearts bring another one.',cards:()=>[],mon:[9,10,11],evo:[0,1,2,3,4,5,9,10,11],p:'8 tokens'},
   {b:'cost',n:'Costume Party',k:['cost','m3'],d:'Everyone starts in a costume with a power. Two monsters of the night.',cards:()=>Object.keys(COSTUMES),mon:[12,13],evo:1,p:'6 orange dice'},
   {b:'cult',n:'Cultists',k:['cult','m4'],d:'Four of a kind gains a cultist. Dreadmurk hands out madness.',cards:()=>[],mon:[14],evo:1,p:'15 cultist tiles, 16 madness tokens'},
   {b:'tower',n:'The Spire',k:['tower','m5'],d:'Climb three levels with four 1s. The top wins at once.',cards:()=>['t:darling'],mon:[15],evo:1,p:'the Spire with 3 levels'},
   {b:'curse',n:'Curses',k:['curse','m6'],d:'A curse changes the rules for everyone.',cards:()=>['t:beetle'].concat(Object.keys(CURSES)),mon:[16],evo:1,p:'the Omen Die'},
   {b:'bers',n:'Rampage',k:['bers','m7'],d:'Four claws start a rampage and bring one die more.',cards:()=>['t:form'],mon:[17],evo:1,p:'the rampage die, 6 rampage tokens'},
   {b:'baby',n:'Emberling',k:['m8'],d:'A small lava crab that is hard to hit.',cards:()=>[],mon:[18],evo:1,p:''},
   {b:'wick',n:'Menace gauge',k:['wick'],off:['wick2','wmix'],d:'Sets of 1s and 2s raise your menace. Take a tile at 3, 6 and 10.',cards:()=>Object.keys(WTILES).concat(Object.keys(WTILES2)),mon:[],what:'tile sides',p:'10 tiles with two sides, the gauge, one counter for each monster. The second sides are a choice under Options'},
   {b:'mask',n:'Masks and challenges',k:['mask'],d:'Challenge the monster that stays in the city for its mask.',cards:()=>CHAL.map(c=>'x:'+c.k),mon:[],p:'6 masks'},
   {b:'ring',n:'Suplexor',k:['m10'],d:'The four-armed star of the ring.',cards:()=>[],mon:[19],evo:1,p:''},
   {b:'late',n:'Eight more monsters',k:['m11'],d:'Sicklehop, Brickbite, Redrock, Ampbot and four more, each with 8 secret powers.',cards:()=>[],mon:[20,21,22,23,24,25,26,27],evo:1,p:''},
   {b:'gift',n:'Gift cards',k:['gift'],d:'Eleven more power cards of the first year.',cards:()=>GIFTDECK,mon:[],p:''},
   {b:'orig',n:'Origin cards',k:['orig'],d:'Fourteen power cards marked with a ringed star.',cards:()=>ORIGDECK,mon:[],p:''},
   {b:'tour',n:'Later single cards',k:['tour'],d:'Four power cards, each given away on its own.',cards:()=>TOURDECK,mon:[],p:''},
   {b:'stray',n:'Stray gifts',k:['gift3','gift2'],d:'Eight single power cards, each once given away. Wild Mutation needs Secret powers.',cards:()=>GIFTDECK3.concat('gf_draw'),mon:[],p:''}];
  const BOOK={base:66,xp:48,evo:72,cost:28,cult:8,tower:9,curse:33,bers:9,baby:8,wick:20,mask:18,orig:14,tour:4,ring:8,late:64,gift:11,stray:8};
  const B=k=>BOX.find(b=>b.b===k),EXB=BOX.slice(1);
  const evoMons=b=>b.evo===1?b.mon:b.evo||[];
  const evos=m=>evoDeckOf(m).filter(e=>EVO[e]&&!EVO[e].own);
  const total=k=>B(k).cards().length+evoMons(B(k)).reduce((s,m)=>s+evos(m).length,0);
  const of=k=>B(k).no?'Not in the game':`${total(k)} of ${BOOK[k]} printed ${B(k).what||'cards'}`;
  const get=s=>s==='xp'?UI.xp!=='base':s==='evo'?!!UI.evo:!!UI.ex[s];
  const put=(s,v)=>{if(s==='xp')UI.xp=v?'trial':'base';else if(s==='evo')UI.evo=v;else UI.ex[s]=v};
  const on=b=>!b.no&&(!b.k||b.k.some(get)),part=b=>on(b)&&!!b.k&&!b.k.every(get);
  const set=(b,v)=>{if(!b.k)return;b.k.forEach(s=>put(s,v));if(!v)(b.off||[]).forEach(s=>put(s,false))};
  const n=()=>EXB.filter(on).length;
  const sum=()=>n()?`Base box + ${n()} expansion${n()>1?'s':''}`:'Base box only';
  const EK={P:'Secret power, permanent',T:'Secret power, one-shot',G:'Secret power, a gift'},CK={K:'Permanent',D:'One-shot',C:'Save for later',U:'Costume',W:'Menace tile'};
  /* one shape for every kind of card: name, kind, cost, text, picture */
  function info(id){
    if(typeof id==='string'&&id.startsWith('t:'))return Object.assign({pic:id==='t:beetle'?'<img class="cpic" src="media/back-brass-beetle.webp" loading="lazy" alt="" draggable="false">':id==='t:form'?monFace(17):monFace(15)},TOK[id.slice(2)]);
    if(typeof id==='string'&&id.startsWith('x:')){const c=CHAL[+id.slice(2)];return {n:c.n,ty:'Challenge',big:c.s,pic:cardPic(id),x:`Strength ${c.s}. If you win: ${gainText(c.r)}.`,y:[['As an ally: '+c.m,`adds ${c.b}. If your side wins: ${gainText(c.a)}.`]],own:c.k>0}}
    if(CURSES[id]){const c=CURSES[id];return {n:c.n,ty:'Curse',x:c.x,y:[['Ankh',c.a],['Snake',c.s]]}}
    if(EVO[id]){const c=EVO[id];return {n:c.n,ty:EK[c.t]+(c.kw?', '+c.kw:''),x:c.x,kws:c.kws,own:c.own,pic:cardPic(+id)}}
    const c=CARDS[base(id)];return {n:c.n,ty:c.lv?`Menace tile, level ${c.lv}`:CK[c.t]+(c.kw?', '+c.kw:''),c:c.lv?null:c.c,x:c.x,kws:c.kws,own:c.own,pic:cardPic(id)||cardIcon(id)}}
  const body=c=>`${c.pic?`<span class="bpp">${c.pic}</span>`:c.big?`<span class="bpp bpn"><i>${c.big}</i></span>`:''}<span class="bpt"><b>${esc(c.n)}</b><em>${esc(c.ty)}${c.c!=null?` · costs ${c.c} energy`:''}</em><span>${esc(c.x)}</span>${(c.y||[]).map(([a,t])=>`<span><strong>${esc(a)}:</strong> ${esc(t)}</span>`).join('')}</span>`;
  const card=(id,m)=>`<button class="bpc" data-bpcard="${esc(id)}">${body(info(id))}${m>1?`<span class="bpx">${m} times</span>`:''}</button>`;
  /* the cards of a box in groups; the chips above them show one group */
  function groups(b){const g=[],add=(k,l,ids)=>{if(ids.length)g.push({k,l,ids})},cs=b.cards(),t=x=>cs.filter(id=>CARDS[base(id)]&&CARDS[base(id)].t===x&&!CARDS[base(id)].lv);
    add('sp','Special card',cs.filter(id=>id.startsWith('t:')));add('K','Permanent',t('K'));add('D','One-shot',t('D'));add('C','Save for later',t('C'));add('U','Costumes',t('U'));
    add('W','First sides',cs.filter(id=>WTILES[id]));add('W2','Second sides',cs.filter(id=>WTILES2[id]));add('cu','Curses',cs.filter(id=>CURSES[id]));add('ch','Challenges',cs.filter(id=>id.startsWith('x:')));
    evoMons(b).forEach(m=>add('m'+m,'Powers of '+MONS[m].n,evos(m)));return g}
  const mons=b=>`<div class="bpm">${b.mon.map(m=>`<div style="--mc:${MONS[m].c}">${monFace(m)}<span><b>${esc(MONS[m].n)}</b><span>${esc(MONS[m].d)}</span></span></div>`).join('')}</div>`;
  function cardsOf(ids){const m={};ids.forEach(id=>{const k=typeof id==='number'?id:base(id);m[k]=(m[k]||0)+1});return `<div class="bpg">${[...new Set(ids.map(id=>typeof id==='number'?id:base(id)))].map(k=>card(k,m[k])).join('')}</div>`}
  function row(b){const o=on(b);return `<div class="bpr${o?' on':''}${box===b.b?' cur':''}"><button class="bpo" data-bpbox="${b.b}" aria-label="See the cards: ${esc(b.n)}"><b>${esc(b.n)}</b><span>${esc(b.no||b.d)}</span><em>${of(b.b)}${b.mon.length?`, ${b.mon.length} monster${b.mon.length>1?'s':''}`:''}. See them ›</em></button>${b.k?`<button class="bps" role="switch" aria-checked="${o}" data-bpsw="${b.b}" aria-label="Play with ${esc(b.n)}"><i></i><span>${part(b)?'Partly':o?'On':'Off'}</span></button>`:`<span class="bpin">${b.no?'left out':'always in'}</span>`}</div>`}
  function draw(keep){if(!el)return;const y=s=>{const e=keep&&el.querySelector(s);return e?e.scrollTop:0},yc=y('.bpcards'),e0=el.querySelector('.bplist'),yl=e0?e0.scrollTop:0,b=B(box),o=on(b),gs=groups(b);
    if(kind!=='all'&&kind!=='mon'&&!gs.some(g=>g.k===kind))kind='all';
    const chip=(k,l,c)=>`<button data-bpkind="${k}" aria-pressed="${kind===k}">${esc(l)} <i>${c}</i></button>`;
    el.className=list?'list':'cards';
    el.innerHTML=`<header><button class="pb" data-bpback>‹ Back</button><h2>${list?'Boxes and cards':esc(b.n)}</h2><span class="bpsum" role="status">${sum()}</span>${UI.info?'<button class="pb" data-bpplay>Play</button>':''}</header>
     <div class="bplist"><div class="bpq"><button class="pb" data-bpall="base">Base box only</button><button class="pb" data-bpall="on">All expansions</button></div>${UI.info?'':'<p>Your choice counts from the next game.</p>'}${BOX.map(row).join('')}</div>
     <div class="bpcards"><div class="bph"><div><h2>${esc(b.n)}</h2><p>${b.no||of(box)}${b.no?'':b.k?o?part(b)?', partly in the game':', in the game':', not in the game':', always on the table'}</p></div>${b.k?`<button class="pb${o?'':' go'}" data-bpsw="${box}">${o?'Leave it out':'Play with it'}</button>`:''}</div>
      <div class="bpk" role="group" aria-label="Kind of card">${chip('all','All cards',total(box))}${b.mon.length?chip('mon','Monsters',b.mon.length):''}${gs.length>1?gs.map(g=>chip(g.k,g.l,g.ids.length)).join(''):''}</div>
      ${b.mon.length&&(kind==='all'||kind==='mon')?`<h3>Monsters</h3>${mons(b)}`:''}
      ${gs.filter(g=>kind==='all'||g.k===kind).map(g=>`<h3>${esc(g.l)}: ${g.ids.length}</h3>${cardsOf(g.ids)}`).join('')}
      ${b.p&&kind==='all'?`<h3>Also in this box</h3><p>${esc(b.p[0].toUpperCase()+b.p.slice(1))}.</p>`:''}</div>
     ${big!=null?(c=>`<div class="bpbig" role="dialog" aria-modal="true" aria-label="${esc(c.n)}"><div>${body(c)}${(c.kws||[]).map(w=>`<p><strong>${KWN[w]}:</strong> ${esc(KWHELP[w])}</p>`).join('')}<p>From: ${esc(b.n)}${''}</p><button class="pb go" data-bpclose>Close</button></div></div>`)(info(big)):''}`;
    el.querySelector('.bpcards').scrollTop=yc;el.querySelector('.bplist').scrollTop=yl}
  function close(){if(!el)return;el.remove();el=null;big=null;render();const f=document.querySelector('.dlg.start [data-a="boxes"]')||from;if(f&&f.isConnected)f.focus({preventScroll:true})}
  function shut(){const id=big;big=null;draw(1);const c=el.querySelector(`[data-bpcard="${id}"]`);if(c)c.focus({preventScroll:true})}
  function click(e){e.stopPropagation();const t=e.target.closest('button');if(big!=null){if(t&&t.dataset.bpclose!=null||!e.target.closest('.bpbig>div'))shut();return}if(!t)return;const d=t.dataset;
    if(d.bpback!=null){if(!list&&innerWidth<900){list=true;return draw()}return close()}
    if(d.bpplay!=null){close();const p=document.querySelector('.dlg.start [data-start="solo"]');if(p)p.click();return}
    if(d.bpbox){box=d.bpbox;kind='all';list=false;return draw()}
    if(d.bpkind){kind=d.bpkind;return draw()}
    if(d.bpsw){const b=B(d.bpsw);set(b,!on(b));saveSetup();return draw(1)}
    if(d.bpall){EXB.forEach(b=>set(b,d.bpall==='on'));saveSetup();return draw(1)}
    if(d.bpcard){big=d.bpcard;draw(1);el.querySelector('[data-bpclose]').focus()}}
  function open(k){if(el)return;from=document.activeElement;if(GX.open)GX.close();list=innerWidth<900;kind='all';if(k)box=k;el=document.createElement('section');el.id='ccBoxes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Boxes and cards');
    ['pointerdown','pointerup','pointermove','touchstart','touchend','mousedown'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation(),{passive:true}));el.addEventListener('click',click);document.body.appendChild(el);draw();el.querySelector('[data-bpback]').focus()}
  document.addEventListener('keydown',e=>{if(!el||e.key!=='Escape')return;e.stopImmediatePropagation();if(big!=null)shut();else close()},true);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-a="boxes"]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();open()},true);
  return {open,close,sum,total,BOOK,on:k=>on(B(k))};
})();

/* "Boxes and cards": one page to choose the base box and the expansions and to look at every card of each box. Shared; a game gives its data:
   GXBOX({boxes:[{b,n,d,k,off,book,print,tiles,tilesN,groups,p}],get,put,save,card,render,title,play,tilesL})
   b id, n name, d one line, k the switches it turns (none = base box), off switches that go off with it, book the number of different cards in the published box,
   groups() -> [{k,l,ids,extra}] (extra: shown, not counted), card(id) -> {n,ty,x,y:[[head,text]],face (the game's own card) or pic or big,html (ready html under the kind),foot}. what: 'cards' in other words; inL, inT: the words of a box without a switch. say: words instead of the count. C.one: a sentence, only one expansion at a time (no "All expansions", the first focus is Play). C.head: another heading. b.img: a small picture (html) beside its name. Any [data-a="boxes"] (or C.open, a selector) opens it. Colours: --bx-* in the game's css. */
function GXBOX(C){
  let el=null,box=C.boxes[0].b,kind='all',big=null,list=true,from=null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const B=k=>C.boxes.find(b=>b.b===k),EX=C.boxes.filter(b=>b.k),TL=C.tilesL||'Monsters';
  const total=k=>B(k).groups().reduce((s,g)=>s+(g.extra?0:g.ids.length),0);
  const of=b=>b.say||`${total(b.b)} of ${b.book} ${b.what||'cards'}`;
  const on=b=>!b.k||b.k.some(C.get),part=b=>on(b)&&!!b.k&&!b.k.every(C.get);
  const set=(b,v)=>{b.k.forEach(s=>C.put(s,v));if(!v)(b.off||[]).forEach(s=>C.put(s,false))};
  const sum=()=>{const n=EX.filter(on).length;return n?`Base box + ${n} expansion${n>1?'s':''}`:'Base box only'};
  const body=c=>`${c.face?`<span class="bpp bpf">${c.face}</span>`:c.pic?`<span class="bpp">${c.pic}</span>`:c.big?`<span class="bpp bpn"><i>${esc(c.big)}</i></span>`:''}<span class="bpt"><b>${esc(c.n)}</b><em>${esc(c.ty)}</em>${c.html||''}${c.x?`<span>${esc(c.x)}</span>`:''}${(c.y||[]).map(([a,t])=>`<span><strong>${esc(a)}:</strong> ${esc(t)}</span>`).join('')}</span>`;
  function cardsOf(ids){const m={};ids.forEach(i=>m[i]=(m[i]||0)+1);return `<div class="bpg">${Object.keys(m).map(i=>`<button class="bpc" data-bpcard="${esc(i)}">${body(C.card(i))}${m[i]>1?`<span class="bpx">${m[i]} times</span>`:''}</button>`).join('')}</div>`}
  function row(b){const o=on(b);return `<div class="bpr${o?' on':''}${box===b.b?' cur':''}"><button class="bpo" data-bpbox="${b.b}" aria-label="See the cards: ${esc(b.n)}">${b.img?`<i class="bpimg">${b.img}</i>`:''}<b>${esc(b.n)}</b><span>${esc(b.d)}</span><em>${of(b)}. See\u00a0them\u00a0›</em></button>${b.k?`<button class="bps" role="switch" aria-checked="${o}" data-bpsw="${b.b}" aria-label="Play with ${esc(b.n)}"><i></i><span>${part(b)?'Partly':o?'On':'Off'}</span></button>`:`<span class="bpin">${esc(b.inL||'always in')}</span>`}</div>`}
  function draw(keep){if(!el)return;const y=s=>{const e=el.querySelector(s);return e?e.scrollTop:0},yc=keep?y('.bpcards'):0,yk=el.querySelector('.bpk')?el.querySelector('.bpk').scrollLeft:0,yl=y('.bplist'),b=B(box),o=on(b),gs=b.groups().filter(g=>g.ids.length),title=C.title();
    if(kind!=='all'&&kind!=='tiles'&&!gs.some(g=>g.k===kind))kind='all';
    const chip=(k,l,c)=>`<button data-bpkind="${k}" aria-pressed="${kind===k}">${esc(l)} <i>${c}</i></button>`,all=kind==='all';
    el.className=list?'list':'cards';
    el.innerHTML=`<header><button class="bpb" data-bpback>‹ Back</button><h2>${list?esc(C.head||'Boxes and cards'):esc(b.n)}</h2><span class="bpsum" role="status">${sum()}</span>${title&&C.play?'<button class="bpb go" data-bpplay>Play</button>':''}</header>
     <div class="bplist">${EX.length&&(!C.one||EX.some(on))?'<div class="bpq"><button class="bpb" data-bpall="base">Base box only</button>'+(C.one?'':'<button class="bpb" data-bpall="on">All expansions</button>')+'</div>':''}${C.one?`<p>${esc(C.one)}</p>`:''}${title?'':'<p>Your choice counts from the next game.</p>'}${C.boxes.map(row).join('')}</div>
     <div class="bpcards"><div class="bph"><div><h2>${esc(b.n)}</h2><p>${of(b)}${b.k?o?part(b)?', partly in the game':', in the game':', not in the game':', '+esc(b.inT||'always on the table')}</p>${b.print?`<p>${esc(b.print)}</p>`:''}</div>${b.k?`<button class="bpb${o?'':' go'}" data-bpsw="${box}">${o?'Leave it out':'Play with it'}</button>`:''}</div>
      <div class="bpk" role="group" aria-label="Kind of card">${chip('all','All cards',total(box))}${b.tilesN?chip('tiles',TL,b.tilesN):''}${gs.length>1?gs.map(g=>chip(g.k,g.l,g.ids.length)).join(''):''}</div>
      ${b.tilesN&&(all||kind==='tiles')?`<h3>${esc(TL)}</h3><div class="bpm">${b.tiles()}</div>`:''}
      ${gs.filter(g=>all||g.k===kind).map(g=>`<h3>${esc(g.l)}: ${g.ids.length}</h3>${g.note?`<p class="bpnote">${esc(g.note)}</p>`:''}${cardsOf(g.ids)}`).join('')}
      ${b.p&&all?`<h3>Also in this box</h3><p>${esc(b.p)}</p>`:''}</div>
     ${big!=null?(c=>`<div class="bpbig" role="dialog" aria-modal="true" aria-label="${esc(c.n)}"><div>${body(c)}${(c.foot||[]).map(t=>`<p>${esc(t)}</p>`).join('')}<p>From: ${esc(b.n)}</p><button class="bpb go" data-bpclose>Close</button></div></div>`)(C.card(big)):''}`;
    el.querySelector('.bpcards').scrollTop=yc;el.querySelector('.bplist').scrollTop=yl;el.querySelector('.bpk').scrollLeft=yk}
  function close(){if(!el)return;el.remove();el=null;big=null;C.render();const f=from&&from.isConnected?from:document.querySelector('.dlg [data-a="boxes"]');if(f)f.focus({preventScroll:true})}
  function shut(){const id=big;big=null;draw(1);const c=[...el.querySelectorAll('[data-bpcard]')].find(x=>x.dataset.bpcard===id);if(c)c.focus({preventScroll:true})}
  function click(e){e.stopPropagation();const t=e.target.closest('button');if(big!=null){if(t&&t.dataset.bpclose!=null||!e.target.closest('.bpbig>div'))shut();return}if(!t)return;const d=t.dataset;
    if(d.bpback!=null){if(!list&&innerWidth<900){list=true;return draw()}return close()}
    if(d.bpplay!=null){close();C.play();return}
    if(d.bpbox){box=d.bpbox;kind='all';list=false;return draw()}
    if(d.bpkind){kind=d.bpkind;return draw()}
    if(d.bpsw){const b=B(d.bpsw);set(b,!on(b));C.save();return draw(1)}
    if(d.bpall){EX.forEach(b=>set(b,d.bpall==='on'));C.save();return draw(1)}
    if(d.bpcard){big=d.bpcard;draw(1);el.querySelector('[data-bpclose]').focus()}}
  function open(k){if(el)return;from=document.activeElement;try{if(GX.open)GX.close()}catch(e){}list=innerWidth<900;kind='all';if(k)box=k;el=document.createElement('section');el.id='gxBoxes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Boxes and cards');
    ['pointerdown','pointerup','pointermove','touchstart','touchend','mousedown','wheel'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation(),{passive:true}));el.addEventListener('click',click);document.body.appendChild(el);draw();(C.one&&el.querySelector('[data-bpplay]')||el.querySelector('[data-bpback]')).focus()}
  document.addEventListener('keydown',e=>{if(!el)return;if(e.key!=='Escape'){e.stopPropagation();return}e.stopImmediatePropagation();if(big!=null)shut();else close()},true);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest(C.open||'[data-a="boxes"]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();open()},true);
  return {open,close,sum,total,isOpen:()=>!!el,on:k=>on(B(k)),missing:()=>C.boxes.filter(b=>!b.say&&total(b.b)!==b.book).map(b=>`${b.n} ${of(b)}`)};
}

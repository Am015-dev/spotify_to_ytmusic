// "Boxes and cards": one page to choose the base box and the expansions, and to look at every card of each box. Opened from the title, the set-up and the menu.
// The switches are the ones of the set-up (DEFEX, saved in dkd_ex2). Cards are drawn by cardHTML, so they look exactly as on the table.
const BX=(function(){
  let el=null,box='base',kind='all',big=null,list=true,from=null;
  const KIND=[['all','All'],['monster','Monsters'],['curse','Curses'],['who','Races and classes'],['gear','Gear'],['shot','One-shots'],['more','Other cards'],['dun','Dungeons']];
  const kindOf=c=>c.t==='monster'?'monster':c.t==='curse'?'curse':c.t==='race'||c.t==='class'?'who':c.t==='item'?'gear':c.t==='oneshot'||c.t==='level'?'shot':'more';
  const cards=k=>CARDS.filter(c=>k==='base'?!c.x3:c.x3===k&&!c.own),copies=c=>c.cp||1;
  const duns=k=>k==='base'?[]:DUNS.filter(d=>(d.box||'e')===k&&!d.own&&d.only!=='short');
  const again=k=>{const m={};(XCOPY[k]||[]).forEach(q=>{const n=Array.isArray(q)?q[0]:q;m[n]=(m[n]||0)+1});return Object.entries(m)};
  const total=k=>cards(k).reduce((s,c)=>s+copies(c),0)+(XCOPY[k]||[]).length+duns(k).length;
  const BOOK={base:168,a:108,b:112,c:112,d:112,e:36,f:112,g:112,h:36,i:112};   // (the first box: 108 printed cards and 4 blanks) the number of cards in the published box; the page counts ours against it
  // as printed: kind, numbers and effect are the published ones (pub:2, and the copies of base cards). The rest of a box is our own design, and the page says so.
  const printed=k=>k==='base'?total(k):cards(k).filter(c=>c.pub===2).reduce((s,c)=>s+copies(c),0)+(XCOPY[k]||[]).length+duns(k).filter(d=>d.pub===2).length;
  const of=k=>{const p=printed(k),r=total(k)-p;return `${p} of ${BOOK[k]} cards as printed${r?`, ${r} of our own`:''}`};
  const name=k=>k==='base'?'Base box':EXPS.concat(XOUT).find(e=>e.k===k).n;
  // cardHTML reads its card from the running game: lend it a table with this one card
  function face(c,o){const g=G;try{G=Object.assign({},g||{},{C:{0:c.k}});return cardHTML(0,Object.assign({notitle:1},o||{})).replace(' data-card="0"',` data-bx="${esc(c.k)}"`)}finally{G=g}}
  const n=()=>EXPS.filter(e=>DEFEX[e.k]).length;
  const sum=()=>n()?`Base box + ${n()} expansion${n()>1?'s':''}`:'Base box only';
  function row(k){const e=k==='base'?null:EXPS.find(x=>x.k===k),on=!e||DEFEX[k];
    return `<div class="bxr x-${k}${on?' on':''}${box===k?' cur':''}"><button class="bxn" data-bxbox="${k}" aria-label="See the cards: ${esc(name(k))}"><b>${esc(name(k))}</b><span>${esc(e?e.d:'The whole game. Always on the table.')}</span><em>${of(k)}. See them ›</em></button>${e?`<button class="exr bxsw x-${k}${on?' on':''}" role="switch" aria-checked="${!!on}" data-bxsw="${k}" aria-label="Play with ${esc(e.n)}"><span class="sw" aria-hidden="true"></span></button>`:'<span class="bxin">always in</span>'}</div>`}
  function grid(){const cs=cards(box),ds=duns(box),ks=KIND.filter(([k])=>k==='all'||(k==='dun'?ds.length:cs.some(c=>kindOf(c)===k)));if(!ks.some(([k])=>k===kind))kind='all';
    const num=k=>k==='all'?total(box)-(XCOPY[box]||[]).length:k==='dun'?ds.length:cs.filter(c=>kindOf(c)===k).reduce((s,c)=>s+copies(c),0);
    const show=kind==='dun'?[]:KIND.slice(1,-1).flatMap(([k])=>kind==='all'||kind===k?cs.filter(c=>kindOf(c)===k):[]),re=kind==='all'?again(box):[];
    return `<div class="bxk" role="group" aria-label="Kind of card">${ks.map(([k,l])=>`<button class="${kind===k?'on':''}" data-bxkind="${k}" aria-pressed="${kind===k}">${l} <i>${num(k)}</i></button>`).join('')}</div>
      <div class="bxg">${show.map(c=>`<div class="bxc">${face(c)}${copies(c)>1?`<span class="bxx">${copies(c)} times</span>`:''}</div>`).join('')}</div>
      ${ds.length&&(kind==='all'||kind==='dun')?`<h3>Dungeons</h3><div class="bxd">${ds.map(d=>`<div class="dung"><span class="dpic">${svgArt({k:d.slot,pic:d.pic,t:'special',n:d.n},d.slot)}</span><span class="dtx"><b>${esc(d.n)}</b><span>${esc(d.x)}</span></span></div>`).join('')}</div>`:''}
      ${re.length?`<h3>More copies of cards you know</h3><p class="bxre">${(XCOPY[box]||[]).length} in this box: ${re.map(([k,m])=>`${m} ${esc(DEF[k].n)}`).join(', ')}</p>`:''}`}
  function draw(keep){if(!el)return;const g=el.querySelector('.bxcards'),y=keep&&g?g.scrollTop:0,l=el.querySelector('.bxlist'),ly=l?l.scrollTop:0,on=box==='base'||DEFEX[box];
    el.className=list?'list':'cards';
    el.innerHTML=emo(`<header><button class="bxb" data-bxback aria-label="Back">‹ Back</button><b>${list?'Boxes and cards':esc(name(box))}</b><span class="bxs" role="status">${sum()}</span>${G?'':'<button class="bxp" data-bxplay>Play</button>'}</header>
      <div class="bxlist"><div class="bxq"><button data-bxall="base">Base box only</button><button data-bxall="on">All expansions</button></div>${G?'<p class="bxnote">Your choice counts from the next game.</p>':''}${['base'].concat(EXPS.map(e=>e.k)).map(row).join('')}<div class="bxno"><b>Not in the game yet</b><span>We are building these boxes from the printed cards. Nothing is made up.</span><ul>${XOUT.map(e=>`<li>${esc(e.n)} <i>${BOOK[e.k]} cards</i></li>`).join('')}</ul></div></div>
      <div class="bxcards"><div class="bxh"><div><h2>${esc(name(box))}</h2><p>${of(box)}${box==='base'?', always on the table':on?', in the game':', not in the game'}</p></div>${box==='base'?'':`<button class="bxuse${on?' on':''}" data-bxsw="${box}">${on?'Leave it out':'Play with it'}</button>`}</div>${grid()}</div>
      ${big?`<div class="bxbig" role="dialog" aria-modal="true" aria-label="${esc(DEF[big].n)}"><div class="zoom"><div class="zgrid">${face(DEF[big])}<div>${infoHTML(DEF[big])}<p class="bxfrom">From: ${esc(name(DEF[big].x3||'base'))}</p><button class="bxb" data-bxclose>Close</button></div></div></div></div>`:''}`);
    const g2=el.querySelector('.bxcards');if(g2)g2.scrollTop=y;el.querySelector('.bxlist').scrollTop=ly}
  const save=()=>{try{localStorage.setItem('dkd_ex2',JSON.stringify(DEFEX))}catch(e){}UI.exNote=''};
  function close(){if(!el)return;el.remove();el=null;big=null;render();if(from&&from.isConnected)from.focus()}
  function click(e){e.stopPropagation();const t=e.target.closest('button');if(big&&(!t||t.dataset.bxclose!=null||t.dataset.bx)){big=null;return draw(1)}if(!t)return;const d=t.dataset;
    if(d.bxback!=null){if(!list&&innerWidth<900){list=true;return draw()}return close()}
    if(d.bxplay!=null){close();UI.quick=true;return render()}
    if(d.bxbox){box=d.bxbox;kind='all';list=false;return draw()}
    if(d.bxkind){kind=d.bxkind;return draw()}
    if(d.bxsw){DEFEX[d.bxsw]=!DEFEX[d.bxsw];save();return draw(1)}
    if(d.bxall){EXPS.forEach(x=>DEFEX[x.k]=d.bxall==='on');save();return draw(1)}
    if(d.bx){big=d.bx;draw(1);const c=el.querySelector('[data-bxclose]');if(c)c.focus()}}
  function open(k){if(el)return;from=document.activeElement;if(GX.open)GX.close();list=innerWidth<900;if(k)box=k;el=document.createElement('section');el.id='dkBoxes';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Boxes and cards');
    ['pointerdown','pointerup','pointermove','touchstart','touchend','mousedown'].forEach(n=>el.addEventListener(n,e=>e.stopPropagation(),{passive:true}));el.addEventListener('click',click);document.body.appendChild(el);draw();const b=el.querySelector('.bxb');if(b)b.focus()}
  document.addEventListener('keydown',e=>{if(!el||e.key!=='Escape')return;e.stopImmediatePropagation();if(big){big=null;draw(1)}else close()},true);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-a="boxes"]');if(!t)return;e.stopImmediatePropagation();e.preventDefault();open()},true);
  return {open,close,sum,isOpen:()=>!!el,total,printed,BOOK};
})();

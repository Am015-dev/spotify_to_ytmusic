// ---------- What a touch does, what each move would give, and the pace of the table. ----------
// ---------- foresee: play a walk on a copy of the table and read what it gives ----------
function walkDrop(o,k,hand){const nx=o.path[k];if(k===o.path.length-1)return o.c;const n=hand.filter(x=>x===o.c).length;if(nx===o.e&&n>1)return o.c;return hand.find(x=>x!==o.c)||o.c}
function onCopy(f){const keep=G,sim=UI.sim;const lg0=keep.log;keep.log=[];const s=JSON.stringify(keep);keep.log=lg0;UI.sim=1;G=JSON.parse(s);try{return f()}finally{G=keep;UI.sim=sim}}
function foresee(o){return onCopy(()=>{const me0=G.cur,p=P(me0),t0=scoreOf(p).total,r={s:o.s,e:o.e,c:o.c,path:o.path,vz0:p.vz,sure:true};const free=owner(G.board[o.e])==null;const own0=owner(G.board[o.e]),tent=p.tent&&p.camels>0;
  if(!G.move){if(!performMove({act:'start',tile:o.s}).success)return null;for(let k=1;k<o.path.length-1;k++)if(!performMove({act:'step',tile:o.path[k],c:walkDrop(o,k,G.move.hand)}).success)return null}
  if(!performMove({act:'step',tile:o.e,c:o.c}).success)return null;
  const a=G.act,t=G.board[o.e];r.n=a.n;r.k=t.k;r.claim=free&&owner(t)===me0;r.mine=owner(t)===me0;r.v=t.v;r.wish=t.wish;r.other=own0!=null&&own0!==me0;const c0=p.coins,tr=validMoves(me0).filter(m=>m.act==='tribe');
  r.kill=!!(tr[0]&&tr[0].kill);if(r.kill||tr.length>1||o.c==='artisan'||(r.claim&&tent))r.sure=false;   // points still hang on a choice or on a card: no number is shown
  if(r.kill){a.tribeDone=true;G.bag.push(...Array(a.n).fill('assassin'));G.step='tile'}else performMove(tr[0]);if(G.step==='thief')performMove({act:'thief',skip:1});
  if(r.wish)performMove({act:'tile',wish:1});r.goods=o.c==='merchant'?Math.min(a.n,G.market.length+a.n):0;r.coins=o.c==='builder'?p.coins-c0:0;
  if(validMoves(me0).filter(m=>m.act==='tile'&&m.place!=null).length>1)r.sure=false;
  if(t.k==='oasis'&&SUP().palm){performMove({act:'tile',place:t.i});r.built='palm'}else if(t.k==='village'&&SUP().pal){performMove({act:'tile',place:t.i});r.built='palace'}
  r.dj=t.k==='sacred'&&G.djRow.length>0&&summonPays(p).length>0;const b=r.dj?bestSummon(p):null;r.djv=b&&b.b?b.v:-99;r.djk=b&&b.b?b.b.k:null;
  r.buy=t.k==='small'&&p.coins>=3?1:t.k==='large'&&p.coins>=6?2:t.k==='exchange'&&p.coins>=4?1:0;r.lead=o.c==='vizier'&&G.pl.some(q=>q.i!==me0&&q.vz<p.vz&&q.vz>=r.vz0);
  r.pts=scoreOf(p).total-t0;return r})}
function tellWalk(r){const n=r.n,w=[];
  w.push({vizier:r.lead?`+10 for passing ${G.pl.length>2?'a rival':P(1).nm}`:`keep ${n===1?'it':'them'}`,elder:`keep ${n===1?'it':'them'}`,merchant:`take ${r.goods} good${r.goods===1?'':'s'}`,builder:`earn ${r.coins} coin${r.coins===1?'':'s'}${G.first?` (${n} × ${r.coins/n} blue tiles)`:''}`,assassin:r.kill?`remove one person within ${n} step${n===1?'':'s'}; empty a tile and it is yours`:'nobody is in reach',artisan:`draw ${n} item${n===1?'':'s'}, keep one`}[r.c]);
  const T0=TILEDEF[r.k].n;if(r.claim)w.push(`claim the ${T0}`);
  if(r.built)w.push(r.mine?`${r.built==='palm'?'grow a palm':'build a palace'}`:r.other?`but the ${r.built} there helps a rival`:G.first?`leave a ${r.built} for whoever claims it`:`leave a ${r.built} there`);
  if(r.dj)w.push('you may summon a djinn');if(r.buy)w.push(`you may buy ${r.buy===1?'a good':'2 goods'}`);if(r.k==='workshop')w.push('you may get an item');if(r.wish)w.push(`take the wish card (${WISHES[r.wish].g} coins once it is met)`);
  return `<b>${nPeople(n,r.c)}:</b> ${w.join(', ')}.`}
// every walk from tile s, best colour first; one entry per end tile and colour
function walks(s){const key=G.logN+'|'+G.step+'|'+G.board.map(t=>t.m.length).join('');if(UI.wk!==key){UI.wk=key;UI.wc={}}if(!UI.wc[s]){const L=outcomes(s,G.board[s].m.length>6?4000:20000);UI.wc[s]=L.map(foresee).filter(Boolean).sort((a,b)=>b.pts-a.pts||worth(b)-worth(a))}return UI.wc[s]}
const worth=r=>r.pts+(r.dj?Math.max(0,r.djv):0)+(r.buy?1.5*r.buy:0)+(r.goods?r.goods*1.2:0)+(r.c==='assassin'?3:0)+(r.wish?3:0)+(r.other&&r.built?-4:0);
// Hint is one gentle pointer to a tile worth a look: no number, no way, no end. In Learn it is there until the first walk
const hintKey=()=>G.seed+':'+G.turn+':'+G.cur;
const hinted=()=>UI.hint===hintKey()||!!(G.learn&&!G.learn.seen.hand);
function ideas(){if(!hinted()||G.over)return [];const key=G.logN+'|'+G.cur;if(UI.ik===key)return UI.iv;const all=[];for(const s of legalStarts())all.push(...walks(s));UI.ik=key;return UI.iv=all.sort((x,y)=>worth(y)-worth(x)).slice(0,1)}
// ---------- what is lit ----------
function lights(){const L={lit:new Set(),soft:false,dim:false,point:null,sel:null,spots:[],cards:new Set(),dj:[],foe:[],pow:[]};const p=me();if(!p||G.over){return L}const vm=validMoves(p.i);
  if(G.phase==='bid'){L.spots=vm.filter(m=>m.act==='bid');return L}
  L.pow=vm.filter(m=>m.act==='djinn'||m.act==='item');
  if(G.q){for(const o of G.q.opts){const t=qTile(o);if(t!=null)L.lit.add(t)}if(qHere().length)L.sel=UI.qt;return L}
  if(UI.pend){for(const m of pendMoves(vm)){if(m.t!=null&&m.t>=0)L.lit.add(m.t);if(m.from!=null)L.lit.add(UI.pend.from==null?m.from:m.to);if(m.dj)L.dj.push(m)}L.dim=L.lit.size>0;return L}
  if(G.step==='move'){
    if(G.move){for(const m of vm)if(m.act==='step')L.lit.add(m.tile);L.sel=UI.dropAt;L.dim=true;return firstLight(L)}
    for(const m of vm)if(m.act==='start')L.lit.add(m.tile);L.soft=L.dim=true;const h=ideas()[0];if(h)L.point=h.s;return firstLight(L)}
  if(G.step==='tribe'&&G.act.color==='assassin'){for(const m of vm)if(m.act==='tribe'&&m.kill){if(m.kill.tile!=null)L.lit.add(m.kill.tile);else L.foe.push(m)}L.dim=true;if(UI.shot)L.sel=UI.shot[0].kill.tile;return L}
  if(G.step==='tile'){const tm=vm.filter(m=>m.act==='tile');const pl=tm.filter(m=>m.place!=null);if(pl.length>1){pl.forEach(m=>L.lit.add(m.place));L.dim=true}L.dj=tm.filter(m=>m.dj||m.thief);
    for(const m of tm)if(m.take&&UI.mk.every(j=>m.take.includes(j)))m.take.forEach(j=>L.cards.add(j))}
  return L}
const qTile=o=>o.h==='flute'?o.d.j:o.h==='scim'?o.d.tile:o.h==='thGive'||(o.h==='thTake'&&o.d.g.kind==='tile')?(o.d.g.i!=null?o.d.g.i:null):o.h==='thTake'?(o.d.t!=null?o.d.t:null):null;
// several answers on one touched tile (two colours, a palm and a palace) are shown as buttons
const qHere=()=>UI.qt==null||!G.q?[]:G.q.opts.map((o,i)=>({o,i})).filter(x=>qTile(x.o)===UI.qt);
const qShort=o=>o.d.c?pawn(o.d.c)+esc(MNAME[o.d.c]):o.d.g&&o.d.g.kind==='palm'?pic('token-palm')+'Palm':o.d.g&&o.d.g.kind==='pal'?pic('token-palace')+'Palace':esc(o.l);
function pendMoves(vm){const q=UI.pend;return vm.filter(m=>q.item?m.act==='item'&&m.k===q.item&&(q.from==null||m.from===q.from):m.act==='djinn'&&m.k===q.k&&(!q.pay||same(m.pay,q.pay)))}
// ---------- the one line and its buttons ----------
const ui=(a,l,c,x)=>`<button type="button" class="btn ${c||''}" data-ui="${a}" ${x||''}>${l}</button>`;
function tray(L){const p=me();
  if(G.over)return {text:esc(G.winText),btns:ui('result','See the result','go')};
  if(UI.replaying)return {cls:'foe',who:'<span class="tag">Again</span>',text:esc(UI.say),btns:ui('stoprep','Stop','')};
  if(!p&&firstOn()&&G.first.card)return {text:esc(UI.say)};
  if(!p){const s=sideToAct(),q=s>=0?P(s):null;const wait=online()&&q&&q.human;const by=UI.say&&UI.sayBy!=null&&G.pl[UI.sayBy]||q;return {cls:'foe',who:by?face(by):'',text:esc(UI.say||(q?`${q.nm} is thinking.`:'')),btns:wait||!human()?'':ui('hurry','Faster','')+ui('skip','Skip to my turn','')}}
  const t=myTray(p,L);const h=typeof learnLine==='function'?learnLine(t,p,L):null;if(h){t.text=h;t.who=pic('camp-hadiya','face');t.cls='help';if(UI.holdLine&&autoMove())t.btns=ui('read','Go on','go')+(t.btns||'')}else if(!t.who)t.who='';
  const nl=newLine();if(nl)t.text='Bid: higher plays earlier.'+nl;
  if(UI.rep.length&&!G.move&&!UI.pend&&!online()&&((G.phase==='bid'&&UI.mode==='pc')||G.step==='move'))t.btns=(t.btns||'')+ui('again','Show again','quiet');return t}
function undoBtn(){return UI.undo&&!online()&&UI.undo.h===hiddenKey()?ui('undo','Undo',''):''}
const hiddenKey=()=>[G.rng,G.rdeck.length,G.djDeck.length,G.items.length,G.turn].join();
function myTray(p,L){const vm=validMoves(p.i),by=a=>vm.filter(m=>m.act===a);
  if(G.q)return {text:esc(G.q.title)+(/[.?:]$/.test(G.q.title)?'':'.')+(G.q.opts.some(o=>qTile(o)!=null)?(qHere().length?' Which one?':' Touch a lit tile.'):''),two:UI.mode==='pc'&&qHere().length>2?2:0,btns:qBtns()};
  if(UI.pend){const q=UI.pend;if(q.k&&!q.pay){const pays=[];for(const m of pendMoves(vm))if(!pays.some(x=>same(x,m.pay)))pays.push(m.pay);return {text:`Pay for ${esc(DJ[q.k].n)} with:`,btns:pays.map(x=>ui('pay',payTxt(x),'go',`data-v='${esc(JSON.stringify(x))}'`)).join('')+ui('cancel','Cancel','')}}
    return {text:q.item==='lamp'?'Take a face-up djinn, or the top one of the deck unseen.':q.item==='talisman'?(q.from==null?'Touch the camel to move.':'Touch its new tile: any without a camel.'):`${esc(q.k?DJ[q.k].n:ITEMS[q.item].n)}: touch a lit tile.`,btns:(q.item==='lamp'&&G.djDeck.length?doBtn({act:'item',k:'lamp',dj:'deck'},'Top of the deck','go'):'')+ui('cancel','Cancel','')}}
  if(G.phase==='bid'){const two=p.markers>1,left=G.bidQueue.filter(m=>m.p===p.i).length;return {cls:'bid',text:`Bid${two?(left===2?' 1 of 2':' 2 of 2'):''}: higher plays earlier.`,two:UI.mode==='pc'&&dalil(L)?2:1,btns:`<div class="path">${stones(L)}</div>`+dalil(L)}}
  switch(G.step){
  case 'move':
    if(G.move){const mv=G.move,h=sortP(mv.hand),st=by('step'),last=h.length===1&&st.length===1?foresee({s:mv.start,e:st[0].tile,c:h[0],path:mv.path.concat(st[0].tile)}):null;
      return {text:last?`Touch it to end there.<small>${tellWalk(last)}</small>`:h.length===1?`Last one: it joins another ${MNAME[h[0]]}. Touch a lit tile.`:UI.dropAt!=null?`Choose who stays on ${the(G.board[UI.dropAt])}.`:'Touch the next tile.',pts:last&&last.sure?last.pts:null,ok:last&&UI.mode==='ph'?undoBtn():'',btns:last&&UI.mode==='ph'?'':(UI.dropAt!=null?'':`<span class="hand" aria-label="In your hand">${h.map(c=>pawn(c)).join('')}</span>`)+(mv.drops.length?undoBtn():doBtn({act:'undo'},'Put back',''))}}
    const hint=UI.hint===hintKey()||firstPlan()?'':ui('hint','Hint','quiet'),pt=ideas()[0];
    {const again=p.markers>1&&G.order.slice(0,G.turnIdx).some(k=>k.p===p.i);return {text:pt?`Look at ${the(G.board[pt.s])}: its people can end among ${MPLUR[pt.c]}.`:(UI.sayLog===G.logN?esc(UI.say)+' ':again?'Second turn. ':'')+'Touch a tile to lift its people.',btns:hint+(UI.mode==='pc'?'':powBtns(L))}}
  case 'tribe':{const a=G.act,tr=by('tribe');
    if(a.color==='assassin'){if(UI.shot){const ks=shotBtns();return {text:'Choose whom your Shadows remove.',btns:(UI.shot[0].kill.tile!=null?'':ks)+ui('cancel','Back','')}}
      if(tr[0]&&tr[0].none)return {text:'Nobody is in reach of your Shadows.',btns:doBtn(tr[0],'Go on','go')};return {text:`Your ${a.n===1?'Shadow removes':'Shadows remove'} one person: touch a lit tile${L.foe.length?', or a rival’s Advisor or Sage':''}.`,btns:(UI.mode!=='pc'?L.foe.map(m=>doBtn(m,pawn(m.kill.c)+`<small>${esc(P(m.kill.pl).nm)}</small>`,'pick')).join(''):'')+undoBtn()}}
    if(a.color==='builder'&&tr.length>1){const b=AROUND(a.tile).filter(i=>G.board[i].blue&&!G.board[i].block).length*(G.turnFx.qirsh?2:1);return {text:`Choose: Masons earn ${b} each, a Mystic adds one.`,btns:tr.slice(0,3).map((m,i)=>doBtn(m,`Earn ${(a.n+(m.fk||0))*b}${m.fk?`<small>uses ${m.fk} Mystic${m.fk>1?'s':''}</small>`:''}`,i?'':'go')).join('')}}
    if(autoMove())return {text:esc(UI.say)};return {text:esc(UI.say||'Your people do their work.'),btns:(tr[0]?doBtn(tr[0],'Go on','go'):'')+(UI.mode!=='pc'?powBtns(L):'')}}
  case 'thief':{const th=by('thief')[0],T=THIEVES[th.k];return {text:`Send the ${esc(T.n)}? Each rival gives up ${{assassin:'a camel, you claim one of those tiles',builder:'a palm or palace, you place one',merchant:'2 goods cards, you take 2',vizier:'an Advisor, you keep one',elder:'a djinn, you take one',artisan:'an item, you take one'}[th.k]}. Kept: ${THIEFVP} points.`,btns:doBtn(th,`${pic('thief-'+th.k)}Send`,'go')+doBtn({act:'thief',skip:1},'Keep it','')+(UI.mode!=='pc'?powBtns(L):'')}}
  case 'tile':{const t=G.board[G.act.tile],tm=by('tile'),skip=tm.find(m=>m.skip);const pl=tm.filter(m=>m.place!=null);
    if(L.dj.length&&UI.mode!=='pc')return djChoice(L,skip);
    if(L.dj.length)return {text:(L.dj.some(m=>m.thief)?'Summon a djinn or hire the cutpurse?':'Summon a djinn?')+(bigTray()?' Touch its price here, or none.':' Touch Summon on its card.'),two:2,btns:(bigTray()?[...new Set(L.dj.map(m=>m.dj||m.thief))].map(k=>`<span class="dsum" title="${esc((DJ[k]||THIEVES[k]).n)}"><img class="dface" src="media/${DJ[k]?'djinn':'thief'}-${k}.webp" alt="">`+L.dj.filter(m=>(m.dj||m.thief)===k).map(m=>doBtn(m,`<span class="pp" role="img" aria-label="${esc((DJ[k]||THIEVES[k]).n)} for ${payTxt(m.pay)}">${pawn('elder').repeat(m.pay.el)}${pic('good-fakir').repeat(m.pay.fk)}</span>`,'')).join('')+'</span>').join(''):'')+doBtn(skip,'No djinn','')+undoBtn()};
    if(L.cards.size||UI.mk.length){const need=t.k==='large'?Math.min(2,G.market.length):1,cost=t.k==='small'?3:t.k==='large'?6:4,m=tm.find(m=>m.take&&m.take.length===need&&UI.mk.length===need&&UI.mk.every(j=>m.take.includes(j)));
      if(m){const set=Math.round(goodsBest(Object.assign({},p,{res:p.res.concat(m.take.map(j=>G.market[j]).filter(r=>r!=='fakir'))}))-goodsBest(p)),g=set-cost;return {text:`Buy ${m.take.map(j=>RNAME[G.market[j]]).join(' and ')}?<small>Coins −${cost}, goods +${set}.${m.take.some(j=>G.market[j]==='fakir')?' A Mystic stands for a Sage.':g<0?' 5 kinds are worth 21.':''}</small>`,pts:UI.mode==='pc'?g:null,two:2,ok:UI.mode==='pc'?'':doBtn(m,'Buy','go'),btns:shopRow(tm)+(UI.mode==='pc'?doBtn(m,`Buy for ${cost}`,'go'):'')+doBtn(skip,UI.mode==='pc'?'Buy nothing':'None','')}}
      return {text:need===2?`Pick 2 of the first 6 goods for 6 coins${UI.mk.length?': one more':''}.`:`Pick one good for ${cost} coins.`,two:2,btns:shopRow(tm)+doBtn(skip,UI.mode==='pc'?'Buy nothing':'None','')+(UI.mode==='pc'?undoBtn():'')}}
    const wk=tm.filter(m=>m.work);if(wk.length)return {text:'Get an item from the Workshop?',btns:wk.map(m=>doBtn(m,m.work==='art'?'Pay 1 Crafter':'Pay 2 Mystics','go')).join('')+doBtn(skip,'No item','')};
    if(pl.length>1)return {text:`Touch the tile for the ${t.k==='village'?'palace':'palm'}.`};
    if(autoMove())return {text:esc(UI.say)};return {text:esc(UI.say),btns:doBtn(pl[0]||skip,'Go on','go')+(UI.mode!=='pc'?powBtns(L):'')}}
  case 'sell':{const kinds=[...new Set(p.res)],end=by('end')[0];
    if(UI.sell){const n=UI.sell.length;return {text:`Sell ${n} different good${n===1?'':'s'} for ${sellValue(n)||0} coins. Touch goods to change.`,two:2,[UI.mode==='pc'?'pre':'ok']:n?doBtn({act:'sell',kinds:UI.sell.slice().sort()},UI.mode==='pc'?`Sell for ${sellValue(n)}`:'Sell','go'):'',btns:(`<span class="hand shop">${kinds.map(r=>`<button type="button" class="hp${UI.sell.includes(r)?' on':''}" data-good="${r}" aria-label="${RNAME[r]}">${pic('good-'+r)}</button>`).join('')}</span>`)+ui('cancel','Keep them','')}}
    if(autoMove())return {text:esc(UI.say)};
    return {text:'End your turn.'+(gainLine()?`<small>${esc(gainLine())}</small>`:''),two:UI.mode==='ph'?2:0,btns:doBtn(end,'End turn','go')+(kinds.length?ui('sell','Sell goods',''):'')+(UI.mode!=='pc'?powBtns(L):'')+undoBtn()}}}
  return {text:''}}
const bigTray=()=>UI.mode==='pc'&&innerWidth>=1700;   // room for the djinns' prices beside the line
// phone: the faces lie in the line's own slip; the touched one says what it does and shows its price beside the words
const djChoice=(L,skip)=>{const ks=[...new Set(L.dj.map(m=>m.dj||m.thief))],k=ks.includes(UI.djp)?UI.djp:null,d=k&&(DJ[k]||THIEVES[k]);return {two:2,text:k?`Pay for ${esc(d.n)}: ${DJ[k]?d.vp:THIEFVP} points.<small>${esc(DJ[k]?djX(d.s||d.x):d.x)}</small>`:L.dj.some(m=>m.thief)?'Summon a djinn or hire the cutpurse? Touch one.':'Summon a djinn? Touch one.',
  btns:`<span class="hand shop">${ks.map(x=>`<button type="button" class="hp dj1${x===k?' on':''}" data-ui="pickdj" data-v="${x}" aria-label="${esc((DJ[x]||THIEVES[x]).n)}"><img class="dface" src="media/${DJ[x]?'djinn':'thief'}-${x}.webp" alt=""></button>`).join('')}</span>`+(k?L.dj.filter(m=>(m.dj||m.thief)===k).map(m=>doBtn(m,`<span class="pp" role="img" aria-label="${payTxt(m.pay)}">${pawn('elder').repeat(m.pay.el)}${pic('good-fakir').repeat(m.pay.fk)}</span>`,'go')).join(''):'')+doBtn(skip,'None','')+(k?'':undoBtn())}};
const shopRow=tm=>`<span class="hand shop">${[...new Set(tm.flatMap(m=>m.take||[]))].sort((a,b)=>a-b).map(j=>`<button type="button" class="hp${UI.mk.includes(j)?' on':''}" data-card="${j}" aria-label="${esc(RNAME[G.market[j]])}, place ${j+1} in the row">${pic('good-'+G.market[j])}</button>`).join('')}</span>`;
function dalil(L){const f=L.spots.filter(m=>m.fk);return f.length?`<div class="fkb">${f.slice(0,6).map(m=>doBtn(m,`${G.track[m.spot].cost} for ${bidPrice(me(),m.spot,m.fk)}<small>${m.fk} Mystic${m.fk>1?'s':''}</small>`,'')).join('')}</div>`:''}
function qBtns(){const q=G.q,here=qHere();if(here.length)return here.map(x=>doBtn({act:'q',i:x.i},qShort(x.o),'pick')).join('')+ui('cancel','Another tile','');return q.opts.map((o,i)=>qTile(o)!=null?'':cardQ(q)?'':doBtn({act:'q',i},esc(o.l),o.h==='noop'?'go':'')).join('')+(cardQ(q)?ui('choose','Choose','go'):'')}
const cardQ=q=>['djinn','item','horn'].includes(q.kind)||(['thGive','thTake'].includes(q.kind)&&qTile(q.opts[0])==null);
function powBtns(L){const seen=new Set();return L.pow.filter(m=>!seen.has(m.act+m.k)&&seen.add(m.act+m.k)).map(m=>m.act==='djinn'?`<button type="button" class="btn" data-pow="${m.k}">${esc(DJ[m.k].n)}: ${esc(DJ[m.k].u||'use')}</button>`:`<button type="button" class="btn" data-item="${m.k}">${esc(ITEMS[m.k].n)}</button>`).join('')}
// ---------- my own turn: steps without a choice run by themselves ----------
function autoMove(){const p=me();if(!p||G.over||G.q||UI.pend||G.phase!=='turn')return null;const vm=validMoves(p.i);
  if(G.step==='move')return null;const has=(...k)=>vm.some(m=>m.act==='djinn'&&k.includes(m.k));
  if(G.step==='tribe'){const tr=vm.filter(m=>m.act==='tribe');if(has('qirsh','ghulam')||G.act.color==='assassin'||tr.length!==1)return null;return tr[0]}
  if(G.step==='tile'){const tm=vm.filter(m=>m.act==='tile'),pl=tm.filter(m=>m.place!=null),k=G.board[G.act.tile].k;if(pl.length>1||(pl.length&&((k==='village'&&has('burhan'))||(k==='oasis'&&has('rawda')))))return null;if(pl.length)return pl[0];return tm.length===1?tm[0]:null}
  if(G.step==='sell')return vm.length===1&&!(UI.turn0&&UI.turn0.keep)?vm[0]:null;return null}
const held=()=>!!((G&&G.first&&G.first.card)||(UI.modal&&UI.modal!=='lobby')||(typeof GX!=='undefined'&&GX.open)||(window.GXR&&GXR.isOpen())||UI.info||UI.replaying||(UI.sheet&&UI.sheetBy==='me'&&!me()));
function autoStep(){clearTimeout(UI.autoT);if(!G||G.over||held())return;const p=me();if(!p)return;const key=()=>G.logN+'|'+G.step+'|'+(G.move?G.move.path.length:'');
  const m=autoMove();if(!m||(G.learn&&UI.holdLine))return;const k1=key();UI.autoT=setTimeout(()=>{if(key()!==k1||held()||!me())return;go(m)},Math.max(0,UI.rest-Date.now()))}
// ---------- one move ----------
function hold(p){return {nm:p.nm,i:p.i,total:scoreOf(p).total,coins:p.coins,camels:p.camels,vz:p.vz,el:p.el,art:p.art,fk:p.fk,res:p.res.length,dj:p.dj.length,wish:(p.wish||[]).length+(p.wdone||[]).length,palm:G.sup.palm,pal:G.sup.pal,held:G.board.filter(t=>owner(t)===p.i).map(t=>t.i)}}
function clearPick(){UI.djp=null;UI.dropAt=null;UI.pend=null;UI.mk=[];UI.sell=null;UI.shot=null;UI.qt=null}
function go(m){const s=sideToAct();if(s<0)return;if(UI.modal==='choose')UI.modal=null;const hu=P(s).human;clearTimeout(UI.autoT);clearPick();
  if(online()&&isClient()){netSend(m);render();return}
  if(hu&&(online()?s===NET.mySeat:true)){if(m.act==='start'){if(!UI.undo||UI.undo.turn!==G.turn){UI.undo={turn:G.turn,g:JSON.stringify(G),h:hiddenKey()}}UI.rings=[];UI.rep=[]}if(!UI.turn0||UI.turn0.turn!==G.turn||UI.turn0.i!==s)UI.turn0=Object.assign({turn:G.turn},hold(P(s)))}
  step(m,s)}
function step(m,s){const p=P(s),b=hold(p),n0=G.logN,act0=G.act;UI.prevAt=G.move?G.move.at:null;UI.dropC=m.act==='step'?m.c:null;UI.killC=m.kill?m.kill.c:null;UI.stepping=1;const fx0=UI.fx.length;if(!p.human&&!UI.rep.length)UI.rings=[];
  let r;try{r=performMove(m,s)}finally{UI.stepping=0}if(!r.success){console.error(r.error);render();return}
  if(m.act==='bid')UI.lastBid=G.bids[G.bids.length-1]||G.order[G.order.length-1];
  const said=narrate(m,b,n0,act0);if(said){UI.say=said;UI.sayBy=s}UI.sayLog=p.human&&['djinn','item'].includes(m.act)?G.logN:-1;
  if(p.human&&!G.over&&G.step==='sell'&&G.cur===s&&(m.act==='tile'||m.act==='tribe')){const g=gainLine();if(g)UI.say=g}   // everything I won, counted once in one line
  if(p.human){if(m.act==='start')UI.mine=[];for(const f of UI.fx.slice(fx0))if(['pick','take','camel','build'].includes(f.t)&&typeof f.x==='number'&&!UI.mine.includes(f.x))UI.mine.push(f.x)}
  if(!p.human){for(const f of UI.fx.slice(fx0))if(['pick','take','camel','build','kill'].includes(f.t)&&typeof f.x==='number'&&!UI.rings.includes(f.x))UI.rings.push(f.x);UI.hot=s}else UI.hot=null;
  UI.rest=Date.now()+T(restFor(m,b,p));
  if(!p.human&&human()&&said&&!online()){const lg0=G.log;G.log=[];UI.rep.push({g:JSON.stringify(G),say:said,rings:UI.rings.slice()});G.log=lg0;if(UI.rep.length>40)UI.rep.shift()}
  if(G.first)firstAfter(m,b,s);
  // on a phone a sheet lies over the land: it closes when its choice is made
  if(UI.mode!=='pc'&&(UI.sheetBy==='game'||(p.human&&m.act==='bid')))closeSheet(true)
  if(G.q&&me()&&cardQ(G.q))UI.modal='choose';
  save();render();if(typeof NET!=='undefined'&&NET.on){if(isHost())netPush();netTurnCheck()}schedule()}
// refresh() is what the engine and the online code call after a change made elsewhere
function refresh(){if(UI.stepping||!G)return;save();render();schedule();if(typeof NET!=='undefined'&&NET.on){if(isHost())netPush();netTurnCheck()}}
function restFor(m,b,p){const gain=scoreOf(p).total!==b.total;const slow=G.learn||(G.first&&G.first.stage<3)?1.5:1;switch(m.act){case 'bid':return p.human?700:1500;case 'start':return p.human?450:1000;case 'step':return G.step==='move'?(p.human?0:560):(p.human?1100:1700)*slow;case 'tribe':return (['vizier','elder'].includes((G.act||{}).color)&&!gain?300:p.human?1100:1700)*slow;case 'tile':return (p.human?1700:m.skip?300:1800)*slow;case 'end':return p.human?500:350;case 'djinn':case 'item':case 'thief':case 'q':return 1700;case 'sell':return 1500}return 300}
// the turn of my hand, in words
function narrate(m,b,n0,act0){const p=P(b.i),nm=p.nm,you=nm==='You',v=(a,c)=>you?a:c,d=scoreOf(p).total-b.total,pts=d?`: ${d>0?'+':'−'}${Math.abs(d)} point${Math.abs(d)===1?'':'s'}`:'';
  const news=()=>G.log.slice(0,Math.max(0,G.logN-n0)).filter(l=>l.c!=='turn'&&l.c!=='round').map(l=>l.t.replace(/\.$/,'')).reverse();
  switch(m.act){
  case 'bid':{const c=b.coins-p.coins;return `${nm} ${v('bid','bids')} ${c?c+' coin'+(c>1?'s':''):'nothing'}.`}
  case 'start':return `${nm} ${v('lift','lifts')} ${G.move.hand.length} ${G.move.hand.length>1?'people':'person'} from ${the(G.board[m.tile])}.`;
  case 'undo':return '';
  case 'step':if(!G.act||act0===G.act)return '';{const t=G.board[G.act.tile],cl=owner(t)===p.i&&!b.held.includes(t.i);return `${nm} ${v('take','takes')} ${nPeople(G.act.n,G.act.color)}${cl?` and ${v('claim','claims')} ${the(t)}`:` on ${the(t)}`}${pts}.`}
  case 'tile':if(m.skip){const t=G.board[act0.tile];if(you&&t.k==='sacred'&&!summonPays(p).length)return 'No djinn: it costs 2 Sages, or 1 Sage and 1 Mystic.';if(you&&['small','large'].includes(t.k)&&p.coins<3)return 'Not enough coins for the market.';return ''}
  default:if(m.act==='end')return '';return (news().slice(-2).join('. ')||'')+pts+(news().length||pts?'.':'')}}
function gainLine(){const b=UI.turn0,p=me();if(!b||!p||b.turn!==G.turn||b.i!==p.i)return '';const o=[],a=(n,s,pl)=>{if(n>0)o.push(`${n} ${n===1?s:pl||s+'s'}`)};
  a(p.vz-b.vz,'Advisor');a(p.el-b.el,'Sage');a(p.res.length-b.res,'good');a(p.fk-b.fk,'Mystic');a(p.dj.length-b.dj,'djinn');a((p.wish||[]).length+(p.wdone||[]).length-(b.wish||0),'wish card');a(p.coins-b.coins,'coin');for(const t of G.board)if(owner(t)===p.i&&!b.held.includes(t.i))o.push(the(t));a(b.palm-G.sup.palm,'palm');a(b.pal-G.sup.pal,'palace');
  const d=scoreOf(p).total-b.total;return o.length?`This turn: ${o.length>1?o.slice(0,-1).join(', ')+' and '+o[o.length-1]:o[0]}. ${d>=0?'+':'−'}${Math.abs(d)} point${Math.abs(d)===1?'':'s'}.`:''}
// ---------- the computer: one move, then a rest ----------
let aiTimer=null;function schedule(){if(online()&&isClient())return;if(aiTimer||!G||G.over||UI.pause||held())return;const s=sideToAct();if(s<0||P(s).human)return;
  const w=UI.skip?20:Math.max(UI.hurry?0:0,UI.rest-Date.now(),ANIM?60:0);
  aiTimer=setTimeout(()=>{aiTimer=null;if(!G||G.over||held()||(online()&&isClient()))return;const s2=sideToAct();if(s2<0||P(s2).human)return;const m=aiMove(s2);if(!m){console.error('AI has no move in '+G.phase+'/'+G.step);return}step(m,s2);if(me())UI.skip=false},w)}
function kick(){clearTimeout(aiTimer);aiTimer=null;schedule()}
// Show again: the rival's moves once more, then exactly the same table
async function showAgain(){if(UI.replaying||!UI.rep.length)return;const keep=G,say=UI.say,rings=UI.rings,rep=UI.rep.slice();clearTimeout(UI.autoT);UI.replaying=true;const z=ms=>new Promise(r=>setTimeout(r,ms));
  for(const f of rep){if(!UI.replaying)break;G=JSON.parse(f.g);G.log=keep.log;UI.say=f.say;UI.rings=f.rings;render();await z(T(1300))}
  G=keep;UI.say=say;UI.rings=rings;UI.replaying=false;UI.last=null;for(const p of G.pl)UI['t'+p.i]=shownTotal(p);render();schedule()}
// ---------- keep the game ----------
function save(){if(!G||online()||UI.replaying)return;try{if(!G.over&&human())localStorage.setItem(SAVE,JSON.stringify(G));else if(G.over)localStorage.removeItem(SAVE)}catch(e){}}
function savedGame(){if(G&&!G.over)return true;try{const g=JSON.parse(localStorage.getItem(SAVE));return !!(g&&g.v&&g.pl)}catch(e){return false}}
function resetScene(){clearPick();clearTimeout(UI.autoT);clearTimeout(aiTimer);aiTimer=null;Object.assign(UI,{undo:null,turn0:null,rings:[],rep:[],say:'',rest:0,last:null,act0:null,sheet:null,sheetBy:null,skip:false,hot:null,info:null,wk:null,ik:null,overFor:null,replaying:false,holdLine:null,mine:[]});UI.fx.length=0;UI.fxSeen=0;for(let i=0;i<5;i++)delete UI['t'+i];hideInfo()}
const RIVALS=['Farid','Layla','Yusra','Tahir'];
function beginGame(o){o=o||{};if(JR.on)jExit();const s=UI.setup;resetScene();UI.modal=null;const seats=o.seats||s.seats.slice(0,s.np),np=seats.length;let r=0,h=0;const many=seats.filter(x=>x==='human').length>1;
  newGame({np,seats,names:seats.map(x=>x==='human'?(many?PNAMES[h++]:'You'):RIVALS[r++]),lv:o.lv||s.lv.slice(0,np),ex:Object.assign({},o.ex||s.ex),mode:'x'});if(o.learn){G.learn={seen:{}}}refresh()}
function loadSaved(){if(!(G&&!G.over)){try{const g=JSON.parse(localStorage.getItem(SAVE));if(!g||!g.v)throw 0;resetScene();G=fixSave(g);if(g.jst){JR.on=true;JR.st=J_STAGES[g.jst-1];JR.res=null}else JR.on=false}catch(e){openStart();return}}UI.modal=G.first&&G.first.card?'stage':null;refresh()}
function openStart(){UI.modal='start';render()}
function toast(t,at){UI.say=t;const e=$('#toast');e.textContent=t;e.hidden=false;e.style.cssText='';if(at){e.classList.add('near');beside(e,at,e.offsetWidth,e.offsetHeight)}else e.classList.remove('near');clearTimeout(UI.tt);UI.tt=setTimeout(()=>{e.hidden=true},3200)}
const renderChip=()=>{};
// ---------- sheets (phone) and the explanation of any piece ----------
function openSheet(k,by){UI.sheet=k;UI.sheetBy=by||'me'}
function closeSheet(q){UI.sheet=null;UI.sheetBy=null;if(!q){render();schedule()}}
function hideInfo(){UI.info=null;const e=$('#info');if(e)e.hidden=true}
function beside(e,at,w,h){const r=at.getBoundingClientRect(),W=innerWidth,H=innerHeight,side=W>700,x=side?(r.right+w+10<W?r.right+8:r.left-w-8):r.left+r.width/2-w/2,y=side?r.top+r.height/2-h/2:r.top-h-8>4?r.top-h-8:r.bottom+8;e.style.left=Math.max(8,Math.min(W-w-8,x))+'px';e.style.top=Math.max(8,Math.min(H-h-8,y))+'px'}
function showInfo(k){const h=infoHtml(k);if(!h)return;UI.info=k;const e=$('#info');e.innerHTML=`<div class="card" role="dialog" aria-label="What is this"><button type="button" class="x" data-ui="noinfo" aria-label="Close">×</button>${h}</div>`;e.hidden=false;const [a,b]=k.split(':'),at=a==='tile'?$(`#grid [data-tile="${b}"]`):a==='spot'?[...$$(`[data-spot="${b}"]`)].reverse().find(x=>x.offsetWidth):null;e.classList.toggle('near',!!at);if(at){const c=e.firstChild;beside(c,at,c.offsetWidth,c.offsetHeight)}}
// a box I play for the first time says what is new, once: one line under the first bids, the list one tap away (no window over the first move)
function newLine(){if(G.round!==1||G.phase!=='bid'||online()||G.learn)return '';
  if(UI.newSeed!==G.seed){let seen=[];try{seen=JSON.parse(localStorage.getItem('soq_new'))||[]}catch(e){}UI.newSeed=G.seed;UI.newN=['artisans','thieves','sultan'].filter(k=>G.ex[k]&&!seen.includes(k));try{localStorage.setItem('soq_new',JSON.stringify(seen.concat(UI.newN)))}catch(e){}}
  const n=UI.newN;if(!n.length)return '';const N={artisans:'Crafters',thieves:'cutpurses',sultan:'cities'};
  return `<button type="button" class="newl" data-info="new:${n.join()}">New: ${n.map(k=>N[k]).join(', ')} ›</button>`}
const NEWS={artisans:()=>[[pawn('artisan'),'Crafters',MHELP.artisan],['<i class="wallpic"></i>','Mountains','Nobody walks across a brown bar.'],[pic('tile-ravine'),'Ravine','Nobody can stand here.'],[pic('glyph-workshop'),'Workshop',TILEDEF.workshop.x],[pic('glyph-exchange'),'Spice Exchange',TILEDEF.exchange.x],[pic('token-tent-0'),'Your tent','Claims one tile like a camel, and is worth 1 for each red tile around it.']],
  thieves:()=>[[pic('thief-'+Object.keys(THIEVES)[0]),'Cutpurses',`They lie beside the djinns. Hire one at a Shrine for the same price and send it on a later turn, or keep it: ${THIEFVP} points.`]],
  sultan:()=>[[pic('tile-city'),'Wonder Cities',TILEDEF.city.x],[pic('tile-lake'),'Great Lake','Nobody can stand here. Palms and palaces beside it score double.']]};
const isTurn=()=>me()&&G.phase==='turn';
function infoHtml(key){const [k,a]=key.split(':'),mp=viewP();const box=(img,t,ls,c)=>`${img?`<div class="ip ${c||''}">${img}</div>`:''}<div><h2>${t}</h2>${ls.filter(Boolean).map(l=>`<p>${l}</p>`).join('')}</div>`;
  if(k==='dj'){const d=DJ[a],row=G.djRow.includes(a),own=G.pl.find(p=>p.dj.includes(a)),can=summonPays(mp).length;return box(`<img src="media/djinn-${a}.webp" alt="">`,`${esc(d.n)} <b class="vp">${d.vp} points</b>`,[esc(djX(d.x)),d.cost?`Using it costs ${COST[d.cost]}, once per turn.`:'It always works, you do nothing.',row?`To summon: end a walk on a Shrine and pay 2 Sages, or 1 Sage and 1 Mystic. You have ${mp.el} Sage${mp.el===1?'':'s'} and ${mp.fk} Mystic${mp.fk===1?'':'s'}${can?': enough':': not enough yet'}.`:own?`${esc(own.nm)} ${own.nm==='You'?'hold':'holds'} this djinn.${own===mp&&d.cost&&!L0pow(a)?' '+whyNot(a,mp):''}`:''],'wide')}
  if(k==='th')return box(`<img src="media/thief-${a}.webp" alt="">`,esc(THIEVES[a].n),[esc(THIEVES[a].x),`Hire it at a Shrine instead of a djinn, for the same price. From your next turn on: send it right after your ${MPLUR[a]} did their work. Then it leaves the game.`,`Not sent, it is worth ${THIEFVP} points at the end.`]);
  if(k==='item')return box(`<img src="media/item-${a}.webp" alt="">`,esc(ITEMS[a].n),[esc(ITEMS[a].x)]);
  if(k==='wish')return `<div class="ip w">${wishCard(a)}</div><div><h2>A wish card</h2><p>${mp.wdone&&mp.wdone.includes(a)?'Granted and paid.':mp.wish&&mp.wish.includes(a)?'In your hand. It is paid the moment it is met.':'End a walk on its city and it is yours.'}</p><p>Not met at the end: no points, no loss.</p></div>`;
  if(k==='wishes')return box('<span class="wback">'+pic('icon-star')+'</span>','Wish cards',['One lies on each Wonder City. End a walk there and take it.','It pays its coins once, the moment it is met.','Empty cities get a new card when everyone has played.']);
  if(k==='good')return a==='fakir'?box(pic('good-fakir'),'Mystic',['Not a good: it gives no points.','Spend it as one more Mason, one more step for Shadows, or in place of a Sage for djinns.']):box(pic('good-'+a),esc(RNAME[a]),[`${RESOURCE_COUNT[a]} in the deck.`,'Different goods make a set: 1, 3, 7, 13, 21, 30, 40, 50, 60 points for 1 to 9 kinds.','Traders take goods from the front. A Stall sells one of the first 3, a Grand Bazaar two of the first 6.']);
  if(k==='spot'){const c=G.track[+a].cost;return box(pic('icon-coin'),G.bids.some(b=>b.spot===+a)?'A taken place':c?`Place for ${c} coin${c===1?'':'s'}`:'A free place',['The highest number plays first.',c&&G.track.filter(t=>t.cost===c).length<2?'':'On places of the same price the last to come plays first of them.',G.phase==='bid'?(G.bids.some(b=>b.spot===+a)?`${P(G.bids.find(b=>b.spot===+a).mk.p).nm==='You'?'Your own camel stands':esc(P(G.bids.find(b=>b.spot===+a).mk.p).nm)+' stands'} here already.`:me()&&c>mp.coins?`It costs ${c} coins, you have ${mp.coins}.`:me()?'':'Wait for your turn to bid.'):'Bids are made at the start of each round.'])}
  if(k==='palm')return box(pic('token-palm'),`${SUP().palm} palms left`,['End a walk on an Oasis and a palm grows there: 3 points for whoever holds the tile.']);
  if(k==='palace')return box(pic('token-palace'),`${SUP().pal} palaces left`,['End a walk on a Hamlet and a palace is built there: 5 points for whoever holds the tile.']);
  if(k==='items')return box(pic('back-copper'),'Items',['Crafters draw items. Some are points, some are one-time powers.']);
  if(k==='goal'&&JR.st)return box(pic('ui-trophy'),jName(JR.st),[esc(jGoalText(JR.st)),...jTwistText(JR.st).map(esc),`Two stars: win by ${JR.st.m2} or more. Three stars: ${JR.st.m3} or more.`]);
  if(k==='tile'){const t=G.board[+a],n=handCounts(t.m),o=owner(t);return box(`<img src="media/tile-${t.k}.webp" alt="">`,`${esc(TILEDEF[t.k].n)}${t.block?'':` <b class="vp">${t.v} points</b>`}`,[Object.keys(n).length?`<span class="row">${sortP(t.m).map(c=>pawn(c)).join('')}</span> ${sortP(Object.keys(n)).map(c=>nPeople(n[c],c)).join(', ')}`:t.block?'':'Nobody stands here.',esc(TILEDEF[t.k].x),t.wish?`<b>The wish here:</b> ${esc(WISHES[t.wish].n)}. ${esc(WISHES[t.wish].x)} ${WISHES[t.wish].g} coins.`:'',o!=null?`${esc(P(o).nm)} ${P(o).nm==='You'?'hold':'holds'} it, to the end of the game.`:t.block?'':'Empty it and it is yours.',isTurn()&&G.step==='move'&&!G.move&&!legalStarts().includes(t.i)&&t.m.length?'<b>Not now:</b> these people cannot end on their own colour.':''])}
  if(k==='new')return `<div class="news"><h2>New on the table</h2>${a.split(',').flatMap(x=>NEWS[x]()).map(([i,t,x])=>`<p>${i}<span><b>${t}.</b> ${esc(x)}</span></p>`).join('')}<div class="acts"><button type="button" class="btn go" data-ui="noinfo">Go to the bids</button></div></div>`;
  if(k==='pw')return box(pawn(a),MPLUR[a],[MHELP[a]]);
  if(k==='mat'){const p=P(+a),s=scoreOf(p);const rows=[['Coins',s.coins],['Advisors',s.advisors],['Sages',s.sages],['Tiles',s.tiles],['Palms',s.palms],['Palaces',s.palaces],['Goods',s.goods],['Djinns',s.djinns],['Crafters',s.crafters],['Items',s.items],['Wonder Cities',s.cities]].filter(r=>r[1]);
    return `<div class="fullmat">${matHtml(p,Object.assign(lights(),p===mp?{}:{pow:[]}),true)}<h2>${esc(p.nm)}: ${shownTotal(p)} points now</h2><div class="sum">${rows.map(r=>`<span>${r[0]} <b>${r[1]}</b></span>`).join('')}</div><p>${s.advisors>p.vz?'':`Advisors: 1 point each, and 10 for every rival with fewer.`} ${p.wish&&p.wish.length?`Wishes in the hand: ${p.wish.map(k=>`<b>${esc(WISHES[k].n)}</b> ${esc(WISHES[k].x)} ${WISHES[k].g} coins`).join('; ')}.`:''} ${p.camels} camels left. When someone places the last one, the round is the last.</p></div>`}
  return ''}
const L0pow=k=>{const p=me();return p&&validMoves(p.i).some(m=>m.act==='djinn'&&m.k===k)};
function whyNot(k,p){if(!isTurn())return 'Not now: it works on your turn.';if(p.used[k])return 'Not now: already used this turn.';if(!costOpts(p,DJ[k].cost).length)return `Not now: you need ${COST[DJ[k].cost]}.`;return {qirsh:'Not now: use it when you have just taken Masons.',ghulam:'Not now: use it when you have just taken Shadows.'}[k]||'Not now: there is no tile for it.'}
// ---------- touches ----------
const shotBtns=()=>UI.shot.map(m=>doBtn(m,[m.kill.c,m.kill.c2].filter(Boolean).map(c=>pawn(c)).join('')+(m.kill.fk?`<small>−${m.kill.fk}</small>${pic('good-fakir')}`:''),'pick')).join('');
const dropsOn=i=>validMoves(G.cur).filter(m=>m.act==='step'&&m.tile===i).map(m=>m.c);
function onTile(i){const p=me();const info=()=>showInfo('tile:'+i);if(UI.replaying)return;if(!p||G.over||G.phase==='bid')return info();const vm=validMoves(p.i);
  if(G.q){const o=G.q.opts.map((o,k)=>({o,k})).filter(x=>qTile(x.o)===i);if(!o.length)return info();if(o.length>1){UI.qt=UI.qt===i?null:i;return render()}return go({act:'q',i:o[0].k})}
  if(UI.pend){const ms=pendMoves(vm).filter(m=>m.t===i||(m.from!=null&&(UI.pend.from==null?m.from:m.to)===i));if(!ms.length)return info();if(UI.pend.item==='talisman'&&UI.pend.from==null){UI.pend.from=i;return render()}return go(ms[0])}
  if(G.step==='move'){
    if(G.move){const cs=dropsOn(i);if(!cs.length)return bump(i,i===G.move.prev?'Not straight back.':ADJ(G.move.at).includes(i)?'From there nobody could end on their own colour.':'Only to a neighbour tile, never slantwise.');if(cs.length===1)return go({act:'step',tile:i,c:cs[0]});UI.dropAt=UI.dropAt===i?null:i;return render()}
    if(vm.some(m=>m.act==='start'&&m.tile===i))return go({act:'start',tile:i});
    return info()}
  if(G.step==='tribe'&&G.act.color==='assassin'){const ks=vm.filter(m=>m.act==='tribe'&&m.kill&&m.kill.tile===i);if(!ks.length)return bump(i,G.board[i].m.length?'Too far for your Shadows.':'Nobody stands there.');if(ks.length===1)return go(ks[0]);UI.shot=UI.shot&&UI.shot[0].kill.tile===i?null:ks;return render()}
  if(G.step==='tile'){const m=vm.find(m=>m.act==='tile'&&m.place===i);if(m&&vm.filter(m=>m.place!=null).length>1)return go(m)}
  info()}
function bump(i,t){const e=$(`#grid [data-tile="${i}"]`);if(e&&ANIM)e.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:220});toast(t,e);if(typeof sfx==='function')sfx('bad')}
function usePower(k){const p=me();if(!p)return;if(UI.pend&&UI.pend.k===k){clearPick();return render()}const ms=validMoves(p.i).filter(m=>m.act==='djinn'&&m.k===k);if(!ms.length)return showInfo('dj:'+k);clearPick();const pays=[];for(const m of ms)if(!pays.some(x=>same(x,m.pay)))pays.push(m.pay);UI.info&&hideInfo();
  if(pays.length>1){UI.pend={k};return render()}if(ms[0].t<0)return go(ms[0]);UI.pend={k,pay:pays[0]};render()}
function useItemUI(k){const p=me();if(!p)return;if(UI.pend&&UI.pend.item===k){clearPick();return render()}const ms=validMoves(p.i).filter(m=>m.act==='item'&&m.k===k);if(!ms.length)return showInfo('item:'+k);clearPick();hideInfo();if(ms.length===1&&!['flute','talisman'].includes(k))return go(ms[0]);UI.pend={item:k};if(k==='lamp'&&UI.mode!=='pc')openSheet('djinns','game');render()}
document.addEventListener('click',e=>{const was=UI.info,nr=was&&$('#info').classList.contains('near')&&!e.target.closest('#info');if(nr){hideInfo();schedule();autoStep()}
  const b=e.target.closest&&e.target.closest('[data-do],[data-ui],[data-sheet],[data-info],[data-tile],[data-card],[data-pow],[data-item],[data-good],[data-drop],[data-foe]');
  if(UI.holdLine&&G&&G.learn){G.learn.seen.ok=UI.holdLine;UI.holdLine=null;UI.rest=0;if(!b||b.dataset.ui==='read')return render()}
  if(!b||b.tagName==='BODY'){if(e.target.id==='info'){hideInfo();schedule();autoStep()}return}if(b.disabled)return;const d=b.dataset,inf=e.target.closest('#info');if(firstTouch(b))return;
  if(d.do){if(inf)hideInfo();if(!me())return;return go(JSON.parse(d.do))}
  if(d.pow)return usePower(d.pow);if(d.item)return useItemUI(d.item);
  if(nr&&(d.info===was||'tile:'+d.tile===was))return;if(d.info)return showInfo(d.info);
  if(d.sheet){if(UI.sheet===d.sheet)return closeSheet();openSheet(d.sheet,'me');return render()}
  if(d.tile!=null&&d.tile!=='')return onTile(+d.tile);
  if(d.card){const j=+d.card,i=UI.mk.indexOf(j);if(i>=0)UI.mk.splice(i,1);else{UI.mk.push(j);const n=G.board[G.act.tile].k==='large'?Math.min(2,G.market.length):1;while(UI.mk.length>n)UI.mk.shift()}return render()}
  if(d.good){if(UI.sell){const i=UI.sell.indexOf(d.good);if(i>=0)UI.sell.splice(i,1);else UI.sell.push(d.good);return render()}return showInfo('good:'+d.good)}
  if(d.drop)return UI.dropAt==null?null:go({act:'step',tile:UI.dropAt,c:d.drop});
  if(d.foe){const [pl,c]=d.foe.split(':');const p=me();if(!p)return;const ks=validMoves(p.i).filter(m=>m.act==='tribe'&&m.kill&&m.kill.pl===+pl&&m.kill.c===c);if(ks.length===1)return go(ks[0]);if(ks.length){UI.shot=UI.shot&&same(UI.shot,ks)?null:ks;return render()}return}
  uiDo(d.ui,d.v,b)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(UI.info){hideInfo();schedule();autoStep()}else if(UI.dropAt!=null||UI.pend||UI.sell){clearPick();render()}else if(UI.sheet)closeSheet()}});
function uiDo(a,v){switch(a){
  case 'noinfo':hideInfo();schedule();autoStep();return;
  case 'hint':UI.hint=hintKey();UI.ik=null;return render();
  case 'pickdj':UI.djp=UI.djp===v?null:v;return render();
  case 'cancel':clearPick();return render();
  case 'pay':UI.pend.pay=JSON.parse(v);{const m=pendMoves(validMoves(me().i));if(m.length&&m[0].t<0)return go(m[0])}return render();
  case 'sell':UI.sell=[...new Set(me().res)];return render();
  case 'sheet':openSheet(v,'game');return render();
  case 'undo':{const u=UI.undo;if(!u)return;const lgN=G.logN;G=JSON.parse(u.g);resetScene();UI.wk=UI.ik=null;return refresh()}
  case 'again':return showAgain();case 'stoprep':UI.replaying=false;return;
  case 'hurry':UI.rest=0;return kick();
  case 'skip':UI.skip=true;UI.rest=0;return kick();
  case 'choose':UI.modal='choose';return render();
  case 'result':UI.modal='over';return render();
  default:return menuDo(a,v)}}
function overCheck(){if(!G||!G.over||UI.replaying||UI.overFor===G.seed+':'+G.logN)return;UI.overFor=G.seed+':'+G.logN;clearTimeout(UI.autoT);setTimeout(()=>{if(G&&G.over&&!UI.modal){UI.modal='over';render()}},T(1900))}

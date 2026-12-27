// ===================== part 4: hand, rivals, pop-ups, one-at-a-time cards =====================
const emb=(s,w)=>{const t=TBKit.token('influence',{faction:fk(s)},w||26).outerHTML;return '<span class="embw e-'+fk(s)+'" style="--ew:'+(w||26)+'px">'+t+'</span>'};
function isPassing(){return !!(UI.card&&UI.card.kind==='pass')}
// ---------------------------------------------------------------- hand: a fanned strip along the bottom (tap = lift, tap again or drag onto the glowing spot = play; hold = read)
function cssPx(n,d){try{const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n));return v>0?v:d}catch(e){return d}}
function renderHand(){const el=$('#handw');if(!el)return;const s=vs();
  if(!G||s<0||isPassing()||G.over){el.innerHTML='';el._h='';el.hidden=true;return}
  if(UI.dragging)return;
  el.hidden=false;const V=UI.V,P=V.pl[s];const M=UI.bf;
  if(M&&M.kind==='bidRes'&&!UI.desk){const h=roadRowHTML(s,M);el.classList.add('road');if(el._h!==h){el._h=h;el.innerHTML=h}return}
  el.classList.remove('road');
  const ids0=P.hand.filter(id=>id>=0).sort((a,b)=>cinfo(b).strength-cinfo(a).strength||a-b);
  // cards keep their slot while the hand only shrinks (no reflow under the next tap); a new card or a new round lays the hand out again
  let HS=UI.handSlots;if(!HS||HS.round!==G.round||HS.seat!==s||ids0.some(id=>!HS.order.includes(id))||!ids0.length)HS=UI.handSlots={round:G.round,seat:s,order:ids0.slice()};
  const ids=HS.order;const inHand=new Set(ids0);
  const use=M&&M.use?M.use:new Set();const rcId=M&&M.rec&&M.rec.id!=null?M.rec.id:null;
  // hints on and the suggestion is a button (Done, Pass, Keep...): the cards stay tappable but don't glow, so the glow always shows the suggestion
  const quiet=!!(M&&M.rec&&M.rec.id==null);
  // one helper at a time: with a card selected only its target (region / bid spot) glows; with a suggested card only that card pulses
  const selH=UI.hand!=null&&ids0.includes(UI.hand);
  const PAD=UI.desk?32:(UI.land?8:5);const W=Math.max(160,(el.clientWidth||innerWidth)-8-2*PAD);
  const n=ids.length,GAP=UI.desk?12:3;let cw=cssPx('--cw',50);
  if(n>1&&!UI.land)cw=Math.max(40,Math.min(cw,Math.floor((W-(n-1)*GAP)/n)));
  else if(n>1&&UI.land&&!UI.desk)cw=Math.max(34,Math.min(cw,Math.floor(W-24*(n-1))));   // landscape phone: a narrow column, but every card keeps >= 24 px of itself visible   // the hand never overlaps: every card is as wide as the row allows (tap a card to see it enlarged)
  const ch=Math.round(cw*1.4308);
  const step=n>1?Math.min(cw+GAP,(W-cw)/(n-1)):0;const tot=n>1?cw+step*(n-1):cw;const off=Math.max(0,(W-tot)/2);
  let h='<div class="hand" role="list" aria-label="Your hand" style="height:'+(ch+(UI.land?24:12))+'px">';
  ids.forEach((id,i)=>{if(!inHand.has(id))return;const on=UI.hand===id,pl=use.has(id);const mid=(n-1)/2,rot=n>1&&UI.desk?(i-mid)*Math.min(3.6,22/n):0,ty=n>1&&UI.desk?Math.round(Math.pow(Math.abs(i-mid)/Math.max(1,mid),2)*4):0;   // a flat row on phones: no card overlaps its neighbour, not even by a tilted corner
    h+='<button class="hc'+(on?' on':'')+(pl?((quiet||selH||(rcId!=null&&rcId!==id))?' pl':' glow pl'):'')+(rcId===id&&!selH?' rg':'')+(use.size&&!pl?' dim':'')+'" role="listitem" data-a="hand" data-id="'+id+'" data-owner="'+s+'" data-up="1" style="left:'+Math.round(PAD+off+i*step)+'px;width:'+cw+'px;height:'+ch+'px;z-index:'+(on?50:i+1)+';--rot:'+rot.toFixed(1)+'deg;--ty:'+ty+'px" aria-label="'+esc(cinfo(id).name)+', strength '+cinfo(id).strength+'. '+esc(cardLine(id))+'">'+cardEl(id,UI.desk?Math.min(cw,110):cw).outerHTML+cardBand(id)+'</button>'});
  h+='</div>';if(el._h!==h){el._h=h;el.innerHTML=h}}
// bid resolution: the Great Road lies where the hand was; tap a glowing Kingdom Card to take it (a steal asks first)
const roadX=()=>{const x=innerHeight<820?0:40;document.documentElement.style.setProperty('--roadx',x+'px');return x}; // extra height the kingdom-card row gets on a portrait phone, so the paintings and names can be read
// a Kingdom Card on the Great Road: its picture, its Council and its name
const kcTile=n=>{const k=TB.kingdomInfo(n);return '<span class="kt" style="background-image:url('+kcImg(n)+')"><i class="ks s-'+k.suit+'">'+SUIT_N[k.suit]+'</i></span><span class="kn">'+esc(k.name)+'</span><span class="ke">'+esc(kcShort(n))+'</span>'};
const kcShort=n=>n>51?XKC[n]:(TBSTORY.kc||{})[n]||'',kcImg=n=>n>51?xkcImg(n):(typeof PA!=='undefined'&&PA['kc'+String(n).padStart(2,'0')])||'';
// moves I can make right now with a Kingdom Card I hold (they act from the card on the table)
const kcMoves=n=>{const s=viewSeatForQ();return s==null||UI.card||!G.q||G.q.t!=='menu'?[]:visibleActs(legal(s)).filter(m=>m.t==='act'&&new RegExp('^kc'+n+'(\\D|$)').test(m.a))};
// a seat's place on the table: the cards it took lie open there. big = picture tiles (laptop, two players), else a small picture beside the words
function placeHTML(s,big,K){const P=UI.V.pl[s],me=s===vs(),L=P.ks.filter(Boolean).map(T=>T.kc).concat(P.sup,xCards(s));
  const t=n=>{const on=me&&kcMoves(n).length,cls='mk'+(big?' big':'')+(on?' use':'')+(K&&K.kc.includes(n)?' nw':'');return '<button class="'+cls+'" data-a="kc" data-n="'+n+'" style="--fc:'+fcol(s)+'" aria-label="'+esc(TB.kingdomInfo(n).name)+': '+esc(kcShort(n))+(on?'. Tap to use it':'')+'"><span class="kt" style="background-image:url('+kcImg(n)+')"></span><span class="mt"><b>'+esc(TB.kingdomInfo(n).name)+'</b><span>'+esc(kcShort(n))+'</span></span></button>'};
  const xc=xChip(s);return L.length||xc?L.map(t).join('')+xc:'<span class="mk0">'+(me?'Road cards you take lie here and work for you':'No road card yet')+'</span>'}
// phone: my place lies between the board and my hand; while the road lies there (bids) my cards show as small pictures on my plate
const roadTime=()=>!!(G&&(G.q&&(G.q.kind==='bid'||G.q.kind==='bidRes')&&viewSeatForQ()!=null&&!UI.card||bidRoadHTML()));
function renderMine(){const el=$('#mine');if(!el)return;const on=!!(G&&UI.V&&!UI.desk&&!UI.land&&vs()>=0&&!isPassing()&&!G.over),rt=on&&(roadTime()||innerHeight<620);document.documentElement.classList.toggle('tb-road',rt);el.hidden=!on||rt;
  const h=el.hidden?'':placeHTML(vs());if(el._h!==h){el._h=h;el.innerHTML=h}}
// phone: the four cards everyone bids for lie on the table while you bid
function bidRoadHTML(){if(!(G&&UI.V&&!UI.land&&!UI.desk&&((G.q&&G.q.kind==='bid')||(UI.card&&UI.card.kind==='event'&&UI.card.ev.t==='bids'))))return '';
  return '<div class="bidroad" role="list" aria-label="You bid for these cards">'+UI.V.road.map(n=>n?'<button class="brc" role="listitem" data-a="kc" data-n="'+n+'" aria-label="'+esc(TB.kingdomInfo(n).name)+'"><span class="kt" style="background-image:url('+kcImg(n)+')"></span><span class="mt"><b>'+esc(TB.kingdomInfo(n).name)+'</b><span>'+esc(kcShort(n))+'</span></span></button>':'').join('')+'</div>'}
// desktop: a Great Road card has one width while you bid and while you take (two per row; more rows only when there are cards to steal)
const deskKcW=n=>Math.max(64,Math.min(168,Math.floor((innerHeight-560)/Math.max(2,Math.ceil(n/2))/1.25)));
const kcGone=n=>'<span class="kcb gone" aria-hidden="true" style="width:'+deskKcW(n)+'px"></span>';   // a taken card leaves its place empty: the others do not move
function roadRowHTML(s,M){const mv=M.mv;const take=mv.filter(m=>m.t==='take'),steal=mv.filter(m=>m.t==='steal');const V=UI.V;const items=[];
  for(let i=0;i<V.road.length;i++){const kc=V.road[i];if(!kc){if(UI.desk)items.push({gone:1});continue}items.push({kc,m:take.find(x=>x.kc===kc&&x.i===i)||null})}
  for(const m of take)if(m.dk!=null)items.push({kc:m.kc,m,deck:1});
  for(const m of steal)items.push({kc:m.kc,m,steal:1});
  if(!items.length)return '<div class="hand roadrow"></div>';
  const W=Math.max(180,((UI.land?(($('#handw')||{}).clientWidth||innerWidth*.38):innerWidth))-12);const shortP=!UI.land&&!UI.desk&&innerHeight<620&&!(($('#act')||{}).childElementCount);const zone=cssPx('--ch',72)+12+(UI.land?0:roadX())+(shortP?44:0);let w=Math.max(34,Math.min(UI.land?60:72,Math.floor((zone-(shortP?60:innerHeight<600?40:34))/1.4308),Math.floor(W/items.length)-8));const rk=recK();
  return '<div class="hand roadrow" role="list" aria-label="The Great Road">'+items.map(it=>{if(it.gone)return kcGone(items.length);const m=it.m;const rec=m&&rk===m.k;const col=it.steal?fcol(m.s2):'';
    const att=m?(!(typeof tutOn==='function'&&tutOn())?'data-a="confirm" data-k="'+esc(m.k)+'"':'data-a="mv" data-k="'+esc(m.k)+'"'):'data-a="kc" data-n="'+it.kc+'"';
    return '<button class="kcb'+(m?((rk&&!rec)?'':' glow'):' dim')+(rec?' rg':'')+(it.steal?' steal':'')+'" role="listitem" '+att+' data-n="'+it.kc+'" style="width:'+(UI.desk?deskKcW(items.length):Math.min(104,Math.floor(W/items.length)-6))+'px'+(col?';--fc:'+col:'')+'"'+' aria-label="'+esc((it.steal?'Steal ':m?'Take ':'')+TB.kingdomInfo(it.kc).name)+'">'+kcTile(it.kc)+''+(it.steal?'<i class="stl">'+ico('x')+'</i>':'')+'</button>'}).join('')+'</div>'}
// desktop: the Great Road stays on the table above the hand (taking a card, when it is your turn, happens here)
function renderDeskRoad(){const el=$('#road');if(!el)return;
  if(!UI.desk||!G||!UI.V||isPassing()||G.over){if(UI.desk){el.hidden=true;el.innerHTML='';el._h=''}return}
  el.hidden=false;const s=vs(),M=UI.bf;const st=$('#barstat .st-t');const ins=st?st.textContent:'';
  let row;if(M&&M.kind==='bidRes')row=roadRowHTML(s,M);
  else{const V=UI.V;const w=deskKcW(4);
    row='<div class="hand roadrow" role="list" aria-label="The Great Road">'+V.road.map(n=>n?'<button class="kcb" role="listitem" data-a="kc" data-n="'+n+'" style="width:'+w+'px" aria-label="'+esc(TB.kingdomInfo(n).name)+'">'+kcTile(n)+'</button>':kcGone(4)).join('')+'</div>'}
  const h='<h4 class="dk-h">The Great Road</h4>'+row;if(el._h!==h){el._h=h;el.innerHTML=h}}
// ---------------------------------------------------------------- the seats: score, hand and the face-down bid, along the top
function renderRivals(){const el=$('#rivals');if(!el)return;if(!G||!UI.V)return;const V=UI.V;
  const K=rivalMarks();const act=G.q?new Set(G.q.seats):new Set();const me=vs();const n=G.np;
  const top=Math.max(...V.pl.map(p=>p.inf));const lead=V.pl.filter(p=>p.inf===top).length===1&&top>0;
  const ev=UI.card&&UI.card.kind==='event'&&UI.card.ev.t==='bids'?UI.card:null;
  const bidNow=G.q&&G.q.kind==='bid';UI._bidSeen=UI._bidSeen||{};if(UI._bidRound!==G.round){UI._bidRound=G.round;UI._bidSeen={}}
  const chips=G.pl.map(p=>{const s=p.seat,P=V.pl[s];const kfac=TBKit.FACTIONS[FK[P.fac]];const nw=UI.card&&UI.card.kind==='news'&&UI.card.items[0];const turn=nw?nw.s===s:act.has(s)&&!ev;
    const favs=V.fav.h===s?'<span class="rv-f" title="Holds the Favour, '+V.fav.u+' uses left">\u2605'+V.fav.u+'</span>':'';
    let bc='';const b=P.bid;
    if(b!=null&&b!==false){let up=b>=0&&G.bidRev;let flip='';
      if(ev){const rk=ev.rank?ev.rank.indexOf(s):-1;up=rk>=0&&rk<(ev.revN||0);flip=up&&rk===(ev.revN||0)-1?' flip':''}
      else if(s===me&&!G.bidRev)up=false;
      const isNew=!UI._bidSeen[s]&&bidNow&&s!==me;UI._bidSeen[s]=1;
      if(s===me&&!G.bidRev&&!ev)bc='';
      else if(up){const v=(G.bstr&&G.bstr[s]!=null&&G.bstr[s]>=0)?G.bstr[s]:(b>=0?cinfo(b).strength:'?');bc='<span class="bidc up'+flip+'" aria-label="Bid '+v+'"><b>'+v+'</b></span>'}
      else bc='<span class="bidc back'+(isNew?' new':'')+'" data-b="'+FK[P.fac]+'" aria-label="Face-down bid"></span>'}
    const sb=P.supp&&P.supp.b?'<span class="rv-s" title="Supporters at home" aria-label="'+P.supp.b+' Supporters at home">'+pawnSVG(fcol(s),P.supp.b,34)+'</span>':'';
    return '<button class="rv'+(s===me?' me':'')+(turn?' turn':'')+'" data-a="rival" data-s="'+s+'" style="--fc:'+kfac.main+'" aria-label="'+esc(P.name)+': '+P.inf+' influence, '+P.hand.length+' cards in hand. Tap for details">'+
      '<span class="rv-e">'+TBKit.tokenSVG('influence',{faction:fk(s)},34)+'</span><span class="rv-t"><b>'+(s===me&&(NET.on||humans().length===1)?'You':esc(shortName(s).replace(' (you)','')))+(lead&&P.inf===top?' <span class="rv-l" title="In the lead">'+(UI.lowGfx?ico('crown'):'<img class="rv-crown" src="models/crown'+(innerWidth<700?'@512':'')+'.webp" alt="" draggable="false" onerror="this.remove()">')+'</span>':'')+'</b></span>'+(UI.desk?'':UI.V.pl[s].ks.filter(x=>x&&(s!==me||roadTime()||innerHeight<620)).map(x=>'<span class="rv-k'+(K.kc.includes(x.kc)?' nw':'')+'" role="button" data-a="kc" data-n="'+x.kc+'" aria-label="'+esc(TB.kingdomInfo(x.kc).name)+'" style="background-image:url('+kcImg(x.kc)+')"></span>').join(''))+(bc||sb)+(K.inf[s]?'<span class="rv-d">'+(K.inf[s]>0?'+':'\u2212')+Math.abs(K.inf[s])+'</span>':'')+'<span class="rv-n" data-s="'+s+'">'+P.inf+'</span>'+favs+'</button>'+(UI.desk?'<div class="mat'+(n>2?'':' big')+'">'+placeHTML(s,n<3,K)+'</div>':'')}).join('');
  const h='<div class="race-c'+(n>2?' many':'')+(n>3?' four':'')+'">'+chips+'</div>';if(el._h!==h){el._h=h;el.innerHTML=h}}
// ---------------------------------------------------------------- pop-ups (live in the dock zone, never over the board)
function openPop(kind,arg){if(!G)return;if(typeof hideGloss==='function')hideGloss();UI.pop=kind;UI.popArg=arg||{};renderPop();applyHl();if(typeof bfFinger==='function')bfFinger();if(typeof sfx==='function')sfx('tap')}
function closePop(quiet){if(!UI.pop)return;UI.pop=null;UI.popArg=null;UI.hand=null;const p=$('#ppop');if(p){p.hidden=true;p.innerHTML=''}applyHl();if(typeof bfFinger==='function')bfFinger();if(!quiet)renderAll()}
function optsFor(s,id){if(s==null||s<0||!G.q||!G.q.seats.includes(s))return [];return legal(s).filter(m=>m.id===id||(typeof m.v==='number'&&m.v===id))}
function actLabel(m){if(m.t==='bid')return 'Bid with this card';if(m.t==='place')return 'Play face-down at '+REG[m.r];if(G.q.kind==='tie'&&m.id!=null)return 'Play face-down into the tied clash';if(m.t==='sel')return 'Choose this card';return m.label}
function popShell(title,body,cls){return '<div class="pp-h"><b>'+title+'</b><button class="pp-x" data-a="pclose" aria-label="Close">'+ico('x')+'</button></div><div class="pp-b '+(cls||'')+'">'+body+'</div>'}
function renderPop(){const el=$('#ppop');if(!el)return;
  if(!UI.pop||!G||(UI.card&&UI.card.kind!=='tip')){el.hidden=true;el.innerHTML='';return}
  const a=UI.popArg||{};let html='';
  try{switch(UI.pop){case 'confirm':html=confirmHTML(a.k);break;case 'card':html=popCard(a.id,a.read);break;case 'loc':html=popLoc(a.l);break;case 'region':html=popRegion(a.r);break;case 'rival':html=popRival(a.s);break;case 'kingdom':html=popKingdom();break;case 'kc':html=popKC(a.n);break;default:html=''}}catch(e){console.warn('pop',e.message);html=''}
  if(!html){el.hidden=true;return}
  const first=el.hidden;el.hidden=false;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.innerHTML=html;if(first)el.classList.add('in');else el.classList.remove('in');
  el.dataset.kind=UI.pop;el.dataset.read=a.read?'1':'';
  sizePopCard()}
function sizePopCard(){const el=$('#ppop');const c=el&&el.querySelector('.pp-card');if(!c)return;const W=el.clientWidth,H=el.clientHeight;
  const big=c.dataset.kc!=null||el.dataset.kind==='card';const w=big?Math.max(120,Math.min(c.dataset.kc!=null?300:(innerWidth>=1024?340:270),W*.74,(innerHeight*.86-(c.dataset.kc!=null?130:190))/1.4308)):Math.max(96,Math.min(260,W*.42,(H-150)/1.4308));c.innerHTML='';c.appendChild(c.dataset.kc!=null?kcEl(+c.dataset.kc,w):cardEl(+c.dataset.cid,w))}
function popCard(id,read){const s=vs();const i=cinfo(id);const mine=!read&&ownerOf(id)===s;const acts=mine?optsFor(s,id):[];const rec=mine&&UI._rec&&G.q?UI._rec:null;let h='';
  if(acts.length){h+='<div class="pp-act">';for(const m of acts.slice(0,10)){const isRec=UI._recShown&&rec&&rec.k===m.k;h+='<button class="btn'+(isRec?' pri':'')+'" data-a="mv" data-k="'+esc(m.k)+'">'+esc(actLabel(m))+(isRec?' (suggested)':'')+'</button>'}
    h+='</div>'}
  else if(mine&&UI.guide!=='off')h+='<p class="hint">You can\u2019t play this card now.</p>';
  h+='<div class="pp-row"><div class="pp-card" data-cid="'+id+'" data-owner="'+ownerOf(id)+'"'+(mine?' data-up="1"':'')+'></div><div class="pp-info"><h4>'+esc(cardTitle(i))+'</h4>'+cardDetail(id)+'</div></div>';
  if(i.kind==='hq')h+='<p class="pp-note">'+gloss('An HQ card is not for your hand. Once bought, it stays in front of you as a permanent power.')+'</p>';
  return popShell(esc(cardTitle(i)),h,'pc-b')}
function popKC(n){const use=kcMoves(n);const k=TB.kingdomInfo(n);let who='';for(const P of G.pl){P.ks.forEach((T,j)=>{if(T&&T.kc===n)who='Held by '+P.name+(T.occ!=null&&UI.V.pl[P.seat].ks[j].occ>=0&&false?'':'')+'.'});if(P.sup.includes(n))who='In '+P.name+'\'s Supply.'}
  if(G.road.includes(n))who='On the Great Road.';
  return popShell(esc(k.name),(use.length?'<div class="pp-act">'+use.slice(0,8).map(m=>'<button class="btn pri" data-a="mv" data-k="'+esc(m.k)+'">'+esc(plain(m.label).replace(/^[^:]*:\s*/,'').replace(/^./,c=>c.toUpperCase()))+'</button>').join('')+'</div>':'')+'<div class="pp-row"><div class="pp-card" data-kc="'+n+'"></div><div class="pp-info"><h4>'+esc(k.name)+'</h4><p class="cd-tx">'+gloss(k.text)+'</p><p class="cd-stat">'+gloss(SUIT_N[k.suit]+' suit · '+({board:'sits on your board over one of your cards',supply:'goes to your Supply',region:'placed on a region',loc:'placed on a location','none':'one-shot'}[k.place]||k.place))+'</p><p class="pp-note">'+who+'</p></div></div>')}
function heraldChips(l){const o=G.pl.filter(p=>p.herald===l);return o.length?o.map(p=>'<span class="hchip" style="--fc:'+fcol(p.seat)+'">'+esc(shortName(p.seat))+'</span>').join(' '):'<em>none yet</em>'}
function popLoc(l){const s=vs();const L=DD.LOCS[LK(l)],V=UI.V;const q=G.q;let h='';
  h+='<p class="lc-r">'+esc(REG[l>>1])+' · reward <b>+'+L[2]+' Influence</b></p>';
  h+='<p class="lc-x">'+(L[3]&&!taught(['govern','lore','favour'][LK(l)]||'kc')?'Its extra gift comes with '+(LK(l)===2?'Tactics and Favour':'Autumn')+'.':L[3]?gloss(L[3]):'Plain Influence only')+'</p>';
  h+=xLoc(l);
  h+='<p class="lc-h"><b>Heralds here:</b> '+heraldChips(l)+'</p>';
  const mk=V.pl.map((p,i)=>p.mk[l]?esc(shortName(i))+' '+p.mk[l]:'').filter(Boolean);if(mk.length)h+='<p class="lc-h"><b>Veil Council markers:</b> '+mk.join(', ')+'</p>';
  if(V.loc[l].kc.length)h+='<p class="lc-h"><b>Kingdom Cards here:</b> '+V.loc[l].kc.map(k=>esc(TB.kingdomInfo(k.n).name)+' ('+esc(nameOf(k.o))+')').join(', ')+'</p>';
  if(LK(l)===2)h+='<p class="lc-h"><b>Favour:</b> '+(V.fav.h>=0?esc(nameOf(V.fav.h))+' holds it ('+V.fav.u+' uses left)':'on the board')+'</p>';
  const mv=s>=0&&q&&q.seats.includes(s)&&!G.pl[s].ai?legal(s):[];const info=h;h='';
  if(q&&q.kind==='herald'){const m=mv.find(x=>x.loc===l);if(m){const rec=recK()===m.k;h+='<div class="pp-act"><button class="btn pri" data-a="mv" data-k="'+esc(m.k)+'">Place my Herald here'+(rec?' (recommended)':'')+'</button></div>';h+='<p class="why">'+ico('star')+'<span><b>'+(rec?'Why this one':'Think about it')+':</b> '+gloss(whyFor(s,m))+'</span></p>'}}
  else if(q&&q.kind==='location'){const m=mv.find(x=>x.loc===l);if(m){const rec=recK()===m.k;h+='<div class="pp-act"><button class="btn pri" data-a="mv" data-k="'+esc(m.k)+'">Claim '+esc(LOCN[LK(l)])+(rec?' (recommended)':'')+'</button></div>'}}
  else if(q&&(q.kind==='place'||q.kind==='tie')&&mv.some(x=>x.r===l>>1)){h+='<p class="lc-h"><b>Play a face-down card in '+esc(REG[l>>1])+':</b></p>'+cardPicker(s,mv.filter(x=>x.r===l>>1||q.kind==='tie'))}
  return popShell(esc(LOCN[LK(l)]),h+info,'loc-b')}
function cardPicker(s,mv){const ids=[...new Set(mv.filter(m=>m.id!=null).map(m=>m.id))];return '<div class="picker">'+ids.map(id=>'<button class="hc pk" data-a="hand" data-id="'+id+'" data-owner="'+s+'" data-up="1" aria-label="'+esc(cinfo(id).name)+'">'+cardEl(id,52).outerHTML+'</button>').join('')+'</div>'}
function popRegion(r){const s=vs(),V=UI.V,q=G.q;let h='';
  h+='<p class="lc-r">Locations: <button class="lk" data-a="loc" data-l="'+2*r+'">'+esc(LOCN[LK(2*r)])+'</button> and <button class="lk" data-a="loc" data-l="'+(2*r+1)+'">'+esc(LOCN[LK(2*r+1)])+'</button></p>';
  if(V.sim&&V.sim.briar[r])h+='<p class="lc-h"><b>A Briar lies here:</b></p>'+briarThorns(V.sim).map(t=>'<p class="lc-x"><b>'+esc(t.nm)+'.</b> '+esc(t.txt)+'</p>').join('');
  h+=xRegion(r);
  const ci=V.cord.indexOf(r);h+='<p class="lc-h">'+(ci>=0?'Clash marker '+['I','II','III'][ci]+(V.reg[r].done?' (resolved)':''):'Clash order not set yet')+'</p>';
  h+='<div class="rg">';for(const p of V.pl){const t=p.seat;const up=V.reg[r].up.filter(id=>ownerOf(id)===t),dn=V.reg[r].down.filter(id=>ownerOf(id)===t);const sp=p.supp.r[r]+p.supp.x[r];
    h+='<div class="rg-r" style="--fc:'+fcol(t)+'"><b>'+esc(shortName(t))+'</b><span class="rg-c">'+up.map(id=>'<span class="th">'+cardEl(id,40).outerHTML+'</span>').join('')+
      dn.map(id=>id>=0?'<span class="th dn"'+(t===s?' data-owner="'+t+'" data-up="1"':'')+' title="A face-down card you may see">'+cardEl(id,40).outerHTML+'</span>':'<span class="th dn" title="Face-down card">'+TBKit.cardBack(FK[p.fac],40).outerHTML+'</span>').join('')+(!up.length&&!dn.length?'<em>no cards</em>':'')+'</span>'+(sp?'<span class="rg-s">'+sp+' supporter'+(sp>1?'s':'')+'</span>':'')+'</div>'}
  h+='</div>';const mv=s>=0&&q&&q.seats.includes(s)&&!G.pl[s].ai?legal(s):[];
  if(q&&(q.kind==='place'||q.kind==='tie')&&mv.some(x=>x.r===r||q.kind==='tie'))h+='<p class="lc-h"><b>Play a face-down card here:</b></p>'+cardPicker(s,mv.filter(x=>x.r===r||q.kind==='tie'));
  return popShell(esc(REG[r]),h,'reg-b')}
// the Bramble (solo opponent): its open Will and Root cards, Thorns, tokens and Kingdom Cards. Words kept short for phones.
const TIER_N=['','Twig (weak, 1 dot)','Leaf (2 dots)','Bloom (strong, 3 dots)'],shortReg=r=>esc(REG[r].replace(/^The /,''));
function briarThorns(S){const T=TB.SOLO.THORNS,out=[];if(S.main>0)out.push(T[S.main-1]);for(const n of S.side)if(n>0&&T[n-1])out.push(T[n-1]);return out}
function seedNo(id){return id!=null&&id>=0&&id%100>=50?String(id%100-50):'?'}
function popBramble(s){const V=UI.V,P=V.pl[s],S=V.sim,W=S.cw>=0?TB.SOLO.WILL[S.cw]:null,R=S.cr>=0?TB.SOLO.ROOT[S.cr]:null;let h='';
  const sup=P.supp.r.reduce((a,b)=>a+b,0)+P.supp.x.reduce((a,b)=>a+b,0);
  h+='<ul class="kv"><li class="ki ki-influence"><b>Influence</b> '+P.inf+'</li>'+
    '<li class="ki ki-lore"><b>Lore</b> '+P.lore+' (3 Lore buy a card; '+P.site.length+' Site cards left)</li>'+
    '<li class="ki ki-supporter"><b>Supporters</b> '+P.supp.b+' at home, '+sup+' on the map, '+P.supp.l+' lost</li>'+
    '<li><b>Bid seeds left</b> '+S.seeds.length+'</li></ul>';
  if(W)h+='<p class="lc-h"><b>This round it wants:</b> '+W.r.map(shortReg).join(', ')+' ('+(W.a==='L'?'left':'right')+')'+(W.st?'. It will try to steal':'')+'</p>';
  else h+='<p class="lc-h">'+(S.nextWill?'<b>Next wish:</b> '+esc(REG[S.nextWill.r]):'<b>Next wish:</b> hidden')+'</p>';
  if(R)h+='<p class="lc-h"><b>It spreads:</b> '+R.r.map(shortReg).join(', then ')+'</p>';
  else h+='<p class="lc-h">'+(S.nextRoot!=null?'<b>It spreads:</b> next root points to '+esc(REG[S.nextRoot])+' (it may lie)':'<b>It spreads:</b> hidden')+'</p>';
  const nt=S.tiers.next[0];
  h+='<p class="lc-h"><b>Next card:</b> '+(nt?'<span class="tier t'+nt+'">'+TIER_N[nt]+'</span>':'hidden')+'</p>';
  const th=briarThorns(S);h+='<p class="lc-h"><b>Thorns:</b></p>'+(th.length?th.map(t=>'<p class="lc-x"><b>'+esc(t.nm)+'.</b> '+esc(t.txt)+'</p>').join(''):'<p class="lc-x"><em>none yet</em></p>');
  h+='<p class="lc-h"><b>Council tokens:</b> '+S.co.relics+' Purse · '+S.co.secrets+' Veil · '+S.co.oaths+' Bond</p>';
  const ks=P.ks.filter(T=>T);h+='<p class="lc-h"><b>Kingdom Cards:</b></p><div class="rv-kc">'+(ks.length?ks.map(T=>'<span class="kcs">'+esc(TB.kingdomInfo(T.kc).name)+' <small>'+esc(SUIT_N[TB.kingdomInfo(T.kc).suit])+'<br>seed '+seedNo(T.occ)+'</small></span>').join(''):'<em>none</em>')+'</div>';
  h+='<p class="hint">Its Kingdom Cards have no text, only their suit counts.</p>';
  return popShell(esc(P.name),h,'rv-b')}
// one short line, the whole rule one tap below it
function tbShortTac(txt){const all=txt.replace(/^SETUP[^.]*\.\s*/,''),one=all.split(/(?<=\.)\s+/)[0];return one===all?gloss(all):gloss(one)+'<details><summary>All of it</summary>'+gloss(all)+'</details>'}
function popRival(s){if(G&&G.sim&&G.sim.s===s&&UI.V.sim)return popBramble(s);const V=UI.V,P=V.pl[s],f=TBKit.FACTIONS[FK[P.fac]];let h='';
  h+='<div class="rv-top" style="--fc:'+f.main+'"><span>'+emb(s,40)+'</span><div><b>'+esc(f.name)+'</b><br><small>'+esc(DD.FBLURB[P.fac])+'</small></div></div>';
  h+='<ul class="kv"><li class="ki ki-influence"><b>Influence</b> '+P.inf+'</li><li><b>Cards in hand</b> '+P.hand.length+' (limit '+P.hs+')</li><li><b>Deck / Discard / Lost</b> '+P.deck.length+' / '+P.disc.length+' / '+V.lost.filter(id=>ownerOf(id)===s).length+'</li><li class="ki ki-lore"><b>Lore</b> '+P.lore+'</li><li class="ki ki-supporter"><b>Supporters</b> '+P.supp.b+' at home, '+(P.supp.r.reduce((a,b)=>a+b,0)+P.supp.x.reduce((a,b)=>a+b,0))+' on the map, '+P.supp.l+' lost</li>'+(V.fav.h===s?'<li><b>Kingdom\'s Favour</b> '+V.fav.u+' uses left</li>':'')+'</ul>';
  const ks=P.ks.map((T,j)=>T?'<button class="lk" data-a="kc" data-n="'+T.kc+'">'+esc(TB.kingdomInfo(T.kc).name)+'</button>':'').filter(Boolean).concat(P.sup.map(n=>'<button class="lk" data-a="kc" data-n="'+n+'">'+esc(TB.kingdomInfo(n).name)+' (Supply)</button>'));
  h+='<p class="lc-h"><b>Kingdom Cards:</b> '+(ks.join(', ')||'<em>none</em>')+'</p>';
  h+=xRival(s);h+='<p class="lc-h ki ki-pledge"><b>Councils (votes):</b> '+DD.COUNCILS.map(c=>SUIT_N[c]+' '+TB.votes(G,s,c)).join(' · ')+'</p>';
  const top=h.length;h+='<p class="lc-h"><b>'+gloss('Tactics')+':</b></p><ul class="tacl">'+TB.tacs(G,s).map((t,i)=>P.tac[i].gone?'':'<li class="tac'+(P.tac[i].burn?' burn':P.tac[i].ex?' ex':'')+'"><b>'+esc(t.nm)+'</b> <small>'+(P.tac[i].burn?'burned':P.tac[i].ex?'used up':t.mk>0?P.tac[i].mk+' use'+(P.tac[i].mk===1?'':'s')+' left, once a round':'once per game')+'</small><br>'+(s===vs()?tbShortTac(t.txt):gloss(t.txt.replace(/^SETUP[^.]*\.\s*/,'')))+'</li>').join('')+'</ul>';
  if(s===vs()){const tac=h.slice(top);h=tac+h.slice(0,top)}
  h+='<p class="lc-h"><b>Site of Power:</b> '+(P.site.length?P.site.map(id=>esc(TB.cardName(G,id))+' ('+cinfo(id).cost+')').join(', '):'<em>empty</em>')+(P.hq.length?'. HQ: '+P.hq.map(id=>esc(TB.cardName(G,id))).join(', '):'')+'</p>';
  h+='<p class="lc-h"><b>'+gloss('Favour')+' power:</b> '+esc(DD.FAVOUR[P.fac].nm)+': '+gloss(DD.FAVOUR[P.fac].txt)+'</p>';
  return popShell(esc(P.name),h,'rv-b')}
function popKingdom(){const V=UI.V;let h='';
  if(!UI.lowGfx)h+='<img class="thr3" src="models/throne'+(innerWidth<700?'@512':'')+'.webp" alt="" width="110" height="110" draggable="false" decoding="async" aria-hidden="true" onerror="this.remove()">'; // 3D throne render (models/throne), the hero of the Kingdom sheet
  h+='<h5>The Great Road</h5><div class="road4">'+V.road.map(n=>n?'<button class="kcth" data-a="kc" data-n="'+n+'" aria-label="'+esc(TB.kingdomInfo(n).name)+'">'+kcEl(n,52).outerHTML+'</button>':'<span class="kcth empty"></span>').join('')+'</div><p class="hint">Kingdom Card deck: '+V.kdeck.length+' left. Tap a card to read it.</p>';
  h+=xKingdom();h+='<h5>Councils</h5>';for(const c of DD.COUNCILS){const ids=V.council[c];h+='<p class="lc-h"><b>'+esc(DD.COUNCIL_NAMES[c])+'</b>: '+(ids.length?ids.map(id=>esc(TB.cardName(G,id))+' ('+esc(shortName(ownerOf(id)))+', '+cinfo(id).votes+')').join(', '):'<em>empty</em>')+'</p><p class="small">'+esc(DD.COUNCIL_TXT[c])+'</p>'}
  h+='<h5>Favour and order</h5><p class="lc-h">Favour: '+(V.fav.h>=0?esc(nameOf(V.fav.h))+' ('+V.fav.u+' uses left)':'on the Market Cross')+'</p><p class="lc-h">Order this round: '+V.order.map((s,i)=>(i+1)+'. '+esc(shortName(s))).join(', ')+'</p><p class="lc-h">Lost Pile: '+V.lost.length+' card'+(V.lost.length===1?'':'s')+'.</p>';
  return popShell('The Kingdom',h,'kg-b')}
// ---------------------------------------------------------------- the one card (events, pass the device, coach tips, game over)
function shouldShowEvent(ev){if(ev.t==='clash')return true;if(ev.t==='bids')return true;if(ev.t==='summary')return true;if(ev.t==='news')return wantNews();return false}
function showEvent(ev){if(ev.t==='news'){showNews(ev);return}UI.card={kind:'event',ev};if(ev.t==='clash'){UI.noAnim=true}}
function showOver(){if(UI.cfg&&UI.cfg.tutorial)return;try{if(!UI.camp&&UI.mode==='me')localStorage.setItem('tb_fin','1')}catch(e){}if(UI.card&&UI.card.kind==='over')return;if(UI.cfg&&UI.cfg.first)firstDone();UI.card={kind:'over'};clearSave();if(typeof campOver==='function')campOver()}
const TIPS={bid:['Bids','Every round starts with a secret bid. The highest bid picks a Kingdom Card first. The card you bid then sits under it and cannot fight.'],
  herald:['Heralds','Your Herald is public. Win a region and claim the location where your Herald stands. You gain +1 Influence and take 1 from every rival Herald there.'],
  place:['Hidden cards','You hide one card at each of the three regions. Put big cards where the prize matters and cheap ones elsewhere.'],
  menu:['Actions','Supporters add +1 Strength each in a region\'s first Clash. Open the list for other actions, or finish the step.'],
  clashOrder:['Clash order','The player with least Influence picks the order of the three Clashes.'],
  location:['Winning','The winner claims one of the region\'s two locations. That gives its Influence and its bonus.'],
  bidRes:['Your bid','Take a Kingdom Card from the Great Road. Or steal a rival\'s, if your bid beats the card under it. Or take your card back.']};
function maybeTip(){return typeof coachGate==='function'&&coachGate()}
function renderCard(){const el=$('#pc');if(!el)return;const c=UI.card;
  // events, news and bids are played on the board itself (see bfEvent); only the pass screen and the final result use the card layer
  if(c&&(c.kind==='event'||c.kind==='news')){el.hidden=true;el.innerHTML='';UI._cardKey=null;if(!c._st){c._st=1;if(c.kind==='event')bfEvent(c);else bfNews(c)}return}
  if(!c){el.hidden=true;el.innerHTML='';UI._cardKey=null;return}
  const key=JSON.stringify([c.kind,c.seat,c.k]);
  if(UI._cardKey===key&&!el.hidden)return;UI._cardKey=key;
  el.hidden=false;el.classList.remove('in');void el.offsetWidth;el.classList.add('in');el.dataset.kind=c.kind;
  let h='';
  if(c.kind==='pass'){const s=c.seat;h='<div class="cd cd-pass" style="--fc:'+fcol(s)+'"><div class="cd-sc"><div class="cd-e">'+emb(s,56)+'</div><h3>Pass the device to '+esc(nameOf(s))+'</h3><p>Everyone else look away.</p></div><div class="cd-ft"><button class="btn pri big" data-a="take" data-s="'+s+'">I am '+esc(shortName(s))+': show my cards</button></div></div>'}
  else if(c.kind==='over'){h=overHTML()}
  el.innerHTML=h;el.style.overflowAnchor='none';for(const x of [el,...el.querySelectorAll('*')])x.scrollTop=0;
  const b=el.querySelector('.btn.pri');if(b)try{b.focus({preventScroll:true})}catch(e){}}
function cdWrap(cls,body,foot){return '<div class="cd '+cls+'"><div class="cd-sc">'+body+'</div><div class="cd-ft">'+foot+'</div></div>'}
function bidWhy(b){const pr=cinfo(b.id).strength;if(b.str===pr)return '';const ed=G.log.filter(e=>e.r===G.round&&/Royal Audit/.test(e.t)&&/plays/.test(e.t));
  if(b.str===0&&pr>0&&ed.length)return 'printed '+pr+', set to 0 by '+plain(ed[ed.length-1].t.replace(/ plays .*$/,''))+'\'s Royal Audit';if(b.str===pr+5)return 'printed '+pr+', +5 from Ward Towers';return 'printed '+pr}
// the strength breakdown of one side of a Clash: every part is labelled and the parts add up to the total
function brkHTML(ev,s){const B=(ev.brk&&ev.brk[s])||null;const dead=(ev.dead&&ev.dead[s])||[];let h='<ul class="bk">';
  if(B){for(const x of B)h+='<li><span>'+gloss(x.l)+'</span><i>'+(x.n<0?'−'+(-x.n):'+'+x.n)+'</i></li>';if(!B.length)h+='<li><span>no cards, no Supporters</span><i>0</i></li>'}
  else{for(const id of (ev.cardsF&&ev.cardsF[s])||[])h+='<li><span>'+esc(TB.cardName(G,id))+'</span><i>+'+cinfo(id).strength+'</i></li>';if(ev.supp&&ev.supp[s])h+='<li><span>'+ev.supp[s]+' Supporters</span><i>+'+ev.supp[s]+'</i></li>'}
  for(const id of dead)h+='<li class="dead"><span>'+esc(TB.cardName(G,id))+' (eliminated)</span><i>0</i></li>';
  return h+'<li class="tot"><span>Total</span><i>'+ev.tot[s]+'</i></li></ul>'}
function eventHTML(ev){const note=typeof coachEvent==='function'?coachEvent(ev):'';const cn=note?'<p class="coach">'+gloss(note)+'</p>':'';const me=vs();
  if(ev.t==='bids'){const rows=ev.bids.slice().sort((a,b)=>b.str-a.str||ev.order.indexOf(a.seat)-ev.order.indexOf(b.seat));
    return cdWrap('cd-bids','<h3>Bids revealed</h3>'+(cn?'':'<p class="sub">'+gloss('Highest bid chooses first')+'</p>')+'<div class="bidrow">'+rows.map((b,i)=>{const w=bidWhy(b);return '<div class="bd" style="--fc:'+fcol(b.seat)+'"><span class="bd-n">'+(i+1)+'</span><span class="bd-c">'+TBKit.card(cardSpec(b.id),UI.phone?(UI.short?40:52):64).outerHTML+'</span><span class="bd-t"><b>'+esc(b.seat===me?'You':shortName(b.seat))+'</b><small>'+esc(TB.cardName(G,b.id))+'</small><i>'+b.str+'</i>'+(w?'<small class="bd-w">'+gloss(w)+'</small>':'')+'</span></div>'}).join('')+'</div>'+cn,'<button class="btn pri" data-a="evok">Continue</button>')}
  if(ev.t==='clash'){const w=ev.winner,tie=w<0;const parts=youFirst(ev.parts);
    const names=parts.map(s=>'<b>'+esc(s===me?'You':sideName(s))+'</b> '+ev.tot[s]).join(' · ');
    const res=tie?'A tie: '+names+'. Nobody wins here yet.':(w===me?'<b>You win</b> '+esc(REG[ev.r])+': '+names+'.':'<b>'+esc(sideName(w))+'</b> wins '+esc(REG[ev.r])+': '+names+'.');
    const night=(ev.logs||[]).filter(t=>!/^(.* reveals |Strength in |Clash [IV]+: |.* wins the Clash|Tie in |Added cards are revealed)/.test(t)).slice(0,10).map(t=>'<li class="'+(/[Ee]liminat/.test(t)&&!/Invulnerable/.test(t)?'warn':'')+'">'+gloss(plain(t))+'</li>').join('');
    return cdWrap('cd-clash','<h3>Clash '+(ev.idx>=0?['I','II','III'][ev.idx]:'')+': '+esc(REG[ev.r])+(ev.n>1?' (replay)':'')+'</h3><div class="cl-panel" id="clp"></div><p class="cl-res" id="clres" hidden>'+res+'</p>'+
      '<div class="bkg'+(parts.length>2?' stack':'')+'" id="clbk" hidden>'+parts.map(s=>'<div class="bks'+(w===s?' win':'')+'" style="--fc:'+fcol(s)+'"><b>'+esc(s===me?'You':sideName(s))+'</b>'+brkHTML(ev,s)+'</div>').join('')+'</div>'+
      (night?'<ul class="cl-log" id="cllog" hidden><li class="cl-h">In this Clash</li>'+night+'</ul>':'<ul id="cllog" hidden></ul>')+cn+'<div class="cl-inf" id="clinf" hidden>'+infChips(ev.inf0,ev.inf1)+'</div>','<button class="btn pri" data-a="evok" id="clok" hidden>Continue</button>')}
  if(ev.t==='summary'){const why=ev.why||[];const order=youFirst(ev.inf1.map((_,s)=>s));
    return cdWrap('cd-sum','<h3>End of round '+ev.round+' of '+ev.rounds+'</h3>'+regsWhy(ev)+'<table class="sumt"><thead><tr><th></th><th>This round</th><th>Total</th></tr></thead><tbody>'+order.map(s=>{const v=ev.inf1[s];const L=why[s]||[];return '<tr style="--fc:'+fcol(s)+'"><td><b>'+esc(s===me?'You':sideName(s))+'</b></td><td>'+sgn(v-ev.inf0[s])+'</td><td><b>'+v+'</b></td></tr>'+(L.length?'<tr class="sw"><td colspan="3">'+L.map(x=>gloss(x[0])+' '+(x[1]>0?'+':'−')+Math.abs(x[1])).join(', ')+'</td></tr>':'')}).join('')+'</tbody></table>'+cn+
      ((ev.winter&&ev.winter.length)||ev.warns.length?'<ul class="cl-log warn">'+ev.warns.concat(ev.winter||[]).filter(t=>!/Winter: .* played cards/.test(t)||true).map(t=>'<li>'+gloss(plain(t))+'</li>').join('')+'</ul>':'')+
      '<p class="sub">'+(ev.last?'That was the last round: the final count follows.':gloss('Next round everyone refills their hand. The leader on the Order Track acts first. '+(ev.rounds-ev.round)+' round'+(ev.rounds-ev.round>1?'s':'')+' left.'))+'</p>','<button class="btn pri" data-a="evok">'+(ev.last?'See the result':'Start round '+(ev.round+1))+'</button>')}
  return ''}
// F16b: why each Region went the way it did (who won, the Strength on each side)
function regsWhy(ev){const R=ev.regs||{},me=vs();const rows=[0,1,2].filter(r=>R[r]).map(r=>{const x=R[r],t=x.tot||{},w=x.w;const others=(x.parts||[]).filter(s=>s!==w);const best=Math.max(0,...others.map(s=>t[s]||0));let h;
    if(w==null||w<0)h='Nobody won: '+(x.parts||[]).map(s=>(s===me?'you':shortName(s))+' '+(t[s]||0)).join(', ')+' (tied)';
    else if(w===me)h='<b>You won</b>: your '+(t[me]||0)+' beat '+(others.length?others.map(s=>shortName(s)+"'s "+(t[s]||0)).join(', '):'nobody')+(others.length&&(t[me]||0)-best<=1?' (just)':'');
    else{const mine=(x.parts||[]).includes(me);h='<b>'+esc(shortName(w))+' won</b> with '+(t[w]||0)+(mine?((t[me]||0)?(': your '+(t[me]||0)+' was '+Math.max(0,(t[w]||0)-(t[me]||0))+' short'):': you had nothing there'):': you had no cards there')}
    return '<li><span class="rg-n">'+esc(REG[r])+'</span> '+(h.indexOf('<b>')>=0?h:esc(h))+'</li>'}).join('');
  return rows?'<ul class="regs">'+rows+'</ul>':''}
function infChips(a,b){return a.map((v,s)=>b[s]!==v?'<span style="--fc:'+fcol(s)+'">'+esc(shortName(s))+' '+sgn(b[s]-v)+'</span>':'').join('')}
function playClash(ev,root){const panel=root.querySelector('#clp');if(!panel)return;const w=ev.winner;
  const items=youFirst(ev.parts).map(s=>{const ids=(ev.cardsF&&ev.cardsF[s])||ev.cards[s]||[];const best=ids.slice().sort((a,b)=>cinfo(b).strength-cinfo(a).strength)[0];
    const spec=best!=null?cardSpec(best):{faction:FK[G.pl[s].fac],title:'No card',value:0,type:'ploy',art:'banner',text:'No card fights here: only Supporters count.'};
    const dead=(ev.dead&&ev.dead[s])||[];const spec2=best==null&&dead.length?Object.assign(cardSpec(dead[0]),{text:'Eliminated at Night.'}):spec;
    return {faction:FK[G.pl[s].fac],name:(s===vs()?'You':sideName(s))+(ids.length>1?' · '+ids.length+' cards':'')+(best==null&&!dead.length?' · no card':best==null?' · card eliminated':''),card:best==null&&dead.length?spec2:spec,strength:ev.tot[s],winner:w===s}});
  const sc=root.querySelector('.cd-sc')||root;const hid=[...sc.children].filter(c=>c.hidden&&c.id!=='clok');hid.forEach(c=>c.hidden=false);let rest=0;for(const c of sc.children)if(c!==panel)rest+=c.offsetHeight+8;hid.forEach(c=>c.hidden=true);const sz=Math.max(62,Math.min(110,Math.floor((root.clientWidth-30)/Math.max(2,items.length))-14,Math.floor((sc.clientHeight-rest-30-50)/1.43/1.08)));
  const cp=TBKit.clashPanel(panel,items,{size:sz,tie:w<0});UI._cp=cp;
  const fin=()=>{['#clres','#clbk','#cllog','#clinf','#clok'].forEach(q=>{const e=root.querySelector(q);if(e)e.hidden=false});UI.clashRes[ev.r]={winner:w,tot:ev.tot};
    const b=root.querySelector('#clok');if(b)try{b.focus({preventScroll:true})}catch(e){}if(typeof sfx==='function')sfx(w<0?'tie':'win')};
  if(!ANIM){cp.el.querySelectorAll('.tb-flipcard').forEach(f=>f.classList.add('tb-up'));cp.el.querySelectorAll('.tb-clash-col').forEach(c=>c.classList.add('tb-shown'));fin();return}
  mapReveal(ev);
  setTimeout(()=>{const key=UI._cardKey;cp.play().then(()=>{if(UI._cardKey===key)fin()})},350)}
// solo: trophy, lead, score and extra aim; the best result stays on this device
function soloEnd(r){let best=null;try{best=JSON.parse(localStorage.getItem('tb_trophies')||'null')}catch(e){}const cap=w=>w?w[0].toUpperCase()+w.slice(1):'',t=r.trophy?cap(r.metal)+' '+r.trophy:'';
  const pr=TB.SOLO.PRESETS.find(p=>p.id===(G.sim&&G.sim.preset)),val=x=>x.bite*1000+x.lead;
  if(r.win&&(!best||val(r)>val(best))){best={t,bite:r.bite,lead:r.lead,score:r.score};try{localStorage.setItem('tb_trophies',JSON.stringify(best))}catch(e){}}
  const L=r.win?['<b>'+esc(t)+'</b>','You lead by '+r.lead+' at Bite '+r.bite+'.']:['It leads by '+(-r.lead)+' at Bite '+r.bite+'.'];
  if(r.score>0)L.push('Score '+r.score+(r.word?': '+esc(r.word):'')+'.');
  if(r.win&&pr&&pr.aim)L.push((r.aim?'Extra aim reached: ':'Extra aim missed: ')+esc(pr.aim));
  if(!r.win&&r.bite>-13)L.push('Try the Practice Hedge, or add easier Grafts.');
  if(best)L.push('Your best: '+esc(best.t)+', '+best.lead+' ahead at Bite '+best.bite+'.');
  return '<div class="soloend">'+L.map(x=>'<p>'+x+'</p>').join('')+'</div>'}
function overHTML(){const o=G.over;const rk=o.ranking;const win=o.winner;const me=vs();const iWon=(NET.on||humans().length===1)&&win===me;
  const md=G.sim?G.sim.mode:'',solo=md==='duel'?o.solo||null:null;const head=md==='coop'?(o.coop.won?'Together you beat the Bramble!':'The Bramble grows over the throne'):solo?(iWon?'You beat the Bramble!':'The Bramble grows over the throne'):iWon?'You win the throne!':esc(nameOf(win).replace(/^You$/,'You'))+' takes the throne';const nmS=s=>(s===me&&(NET.on||humans().length===1))?'You ('+sideName(s)+')':shortName(s);
  const endImg='<img class="endart" src="media/end-'+((iWon||(!NET.on&&humans().length!==1))?'win':'lose')+'.webp" alt="" draggable="false" onerror="this.remove()">';
  const crown=UI.lowGfx?'':'<div class="crownrow" aria-hidden="true"><img class="crown3" src="models/crown'+(innerWidth<700?'@512':'')+'.webp" alt="" draggable="false" decoding="async" onerror="this.parentNode.remove()"></div>';
  const por=s=>'<img class="ovp" src="media/'+(TB_LEAD[FK[G.pl[s].fac]]||'camp-ysolde')+'.webp" alt="" draggable="false" onerror="this.style.visibility=\'hidden\'">';
  const card='<div class="ovcard">'+endImg+'<div class="ovwin" style="--fc:'+fcol(win)+'">'+crown+por(win)+'</div></div>';
  const body=card+'<h3>'+head+'</h3><p class="sub">'+esc(DD.FNAME[G.pl[win].fac])+' ends with <b>'+G.pl[win].inf+'</b> Influence'+(o.tieBreak?'. Tie broken by '+(o.tieBreak==='favour'?'the Kingdom\'s Favour':'turn order'):'')+'.</p>'+(solo?soloEnd(solo):md==='coop'&&!o.coop.won?'<div class="soloend"><p>Everybody had to end ahead of it.</p></div>':'')+'<ol class="rank pic">'+rk.map((s,i)=>'<li style="--fc:'+fcol(s)+'"'+(s===win?' class="w"':'')+'>'+por(s)+'<b>'+esc(nmS(s))+'</b><span class="rn">'+G.pl[s].inf+'</span>'+(o.bonus&&o.bonus[s]?'<small>+'+o.bonus[s]+' from the emptied Site of Power</small>':'')+'</li>').join('')+'</ol>'+(typeof overTip==='function'?overTip():'')+(typeof overBreakdown==='function'?'<details class="ovwhy" ontoggle="if(this.open)this.scrollIntoView({block:&#39;start&#39;})"><summary>Where the Influence came from</summary>'+overBreakdown()+'</details>':'');
  const foot=NET.on?(isHost()?'<button class="btn pri" data-a="again">Play again</button><button class="btn" data-a="netopen">Lobby</button>':'<button class="btn" data-a="netleave">Leave</button>'):'<button class="btn pri" data-a="again">Play again</button><button class="btn" data-a="menu">Main menu</button>';
  const gnote=typeof isGuided==='function'&&isGuided()?'<p class="coach">'+gloss('You have played a whole game. Next time, try a full game from Play. Choose the faction whose story you like. Pick 3 players, 5 rounds. Suggestions show in rounds 1 and 2. After that, tap Suggest a move when you want one.')+'</p>':'';
  return cdWrap('cd-over',body+gnote+(NET.on&&!isHost()?'<p class="sub">The host can start another game.</p>':''),foot)}

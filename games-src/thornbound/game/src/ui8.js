// ===================== part 8: cause and effect (news events), suggestions you can trust, teaching layers, previews =====================
// ---------------------------------------------------------------- teaching layers (guided game only; normal games show the full rules)
// round 1: cards, bids, Herald, hidden cards, Supporters, clashes, claiming. round 2 adds Lore, Sites of Power, Autumn and card abilities.
// round 3 adds Tactics, the Favour, Councils (Govern) and Kingdom Card powers.
// Govern and Journey (Autumn) are the table game's core loop, so they are taught from round 1 (the tutorial teaches Journey)
const LAYER={1:{lore:1,autumn:1,govern:1},2:{lore:1,site:1,autumn:1,cmd:1,govern:1},3:{lore:1,site:1,autumn:1,cmd:1,tactic:1,favour:1,council:1,govern:1,kc:1}};
// The extras: groups that come on one by one in the first game (round 2, 3, 4) and are switches in the set-up of a normal game. [id, name, kinds, what it brings]
const EXTRAS=[['cmd','Card tricks',['cmd'],'Some cards can do more than fight. When the cards are face up, tap Powers to change region or to save a card.'],
  ['autumn','Autumn',['lore','autumn','govern','council','site'],'After the Clashes a card left in your hand can earn Lore for stronger cards, or votes in a Council.'],
  ['tactic','Tactics and Favour',['tactic','favour'],'Your faction has four strong powers, once per game each. The star at Market Cross is a fifth.']];
const layerOf=on=>{const L={kc:1};for(const x of EXTRAS)if(on.includes(x[0]))for(const k of x[2])L[k]=1;return L};
function extrasOn(){const c=UI.cfg;if(!c||NET.on)return null;if(c.first&&!c.known)return EXTRAS.slice(0,Math.max(0,G?G.round-1:0)).map(x=>x[0]);return c.extras||null}
function layer(){if(!G)return null;const on=extrasOn();if(on)return layerOf(on);if(!isGuided())return null;return LAYER[Math.min(3,Math.max(1,G.round))]}
// questions that belong to an extra that is not on the table answer themselves: nothing of it is shown
const EXQ={castle:'govern',wilderness:'lore',siteBuy:'site',edict:'tactic'};
function offAnswer(L){if(!G||!G.q||!EXQ[G.q.kind]||taught(EXQ[G.q.kind]))return null;return L.find(x=>x.skip||x.t==='seldone'||x.yes===0)||null}
function taught(kind){const L=layer();return !L||kind==='supp'||!!L[kind]}
function actKind(a){a=a||'';if(a==='supp')return 'supp';if(a==='journey')return 'lore';if(a==='govern')return 'govern';const p=a.split(':')[0];
  if(p==='t')return 'tactic';if(p==='fav')return 'favour';if(p==='council')return 'council';if(p==='cmd'||p==='card')return 'cmd';return 'kc'}
// options that cannot do anything useful right now are not shown (they stay legal for the engine)
function uselessAct(m){if(!G||!G.clash)return false;const open=[0,1,2].filter(r=>r!==G.clash.r&&!G.reg[r].done).length;
  if(m.a==='t:cln_t2'&&!open)return true;  // Flank for the Round, but no region is left to move to
  return false}
function visibleActs(mv){return mv.filter(m=>m.t!=='act'||(taught(actKind(m.a))&&!uselessAct(m)))}
// the guided Court plays the same layers: no Tactics, Favour or Kingdom Card powers (all optional) before round 3, so nothing appears that was not taught
(function(){const o=aiChoose;aiChoose=function(seat,level){const m=o(seat,level);try{if(layer()&&G.pl[seat].ai&&G.q&&(!isGuided()||G.round<3)){const k=G.q.kind,L=legal(seat),off=offAnswer(L);if(off)return off;
      if(k==='edict'&&!taught('tactic')){const n=L.find(x=>x.yes===0);if(n)return n}
      if(G.q.t==='menu'&&m&&m.t==='act'&&!taught(actKind(m.a))){const ok=L.filter(x=>x.t==='act'&&taught(actKind(x.a)));const d=L.find(x=>x.t==='done');return (m.a==='supp'?m:null)||ok.find(x=>x.a==='supp')||d||m}}}catch(e){}return m}})();
// ---------------------------------------------------------------- news: every engine log line becomes a short narrated event (computer moves) or an
// event card (anything that touches you: Influence, eliminations, steals, rivals' Tactics). The sentence is the log sentence, so the log matches.
function wantNews(){return !!ANIM&&!UI.noNews}
function touchesMe(e,me){if(me<0)return false;const m=e.m;if(!m)return e.s===me;if(m.s===me||m.v===me)return true;if(m.ids&&m.ids.some(id=>ownerOf(id)===me))return true;return false}
const BIGK=['inf','steal','elim','kcsteal','rm','inv','tac','fav'];
// Royal Audit sets every other bid to 0: say what the numbers became
function auditLine(s){const me=vs();return (s===me?'You play':sideName(s)+' plays')+' Royal Audit. '+G.pl.map((p,i)=>i===s||p.bid==null?'':(i===me?'Your ':sideName(i)+'\u2019s ')+cinfo(p.bid).strength+' counts as '+G.bstr[i]).filter(Boolean).join(', ')+'.'}
// your revealed bid counts differently from the number printed on it (Royal Audit sets it to 0, Ward Towers adds 5)
function bidNote(){const me=vs();if(me<0||!G||!G.bidRev||!G.bstr)return null;const b=G.pl[me].bid;if(b==null||b<0)return null;const pr=cinfo(b).strength,v=G.bstr[me];return v==null||v<0||v===pr?null:{pr,v,why:v>pr?'Towers':'Audit'}}
// cards turned up for a Clash: one caption with every side's card and its number
function flipItem(l0){const L=G.log.filter(e=>e.i>l0&&/ reveals .*\(\d+\)/.test(e.t)&&!/reveals their hand/.test(e.t));if(!L.length||!G.clash)return null;const me=vs(),nums=e=>(e.t.match(/\((\d+)\)/g)||[]).map(x=>+x.slice(1,-1)),vals={};for(const e of L)vals[e.s]=nums(e);
  const r=G.clash.r,sup=s=>G.pl[s].supp.r[r]*(G.rm.masonry.includes(s)?2:1),sum=e=>nums(e).reduce((a,b)=>a+b,0)+sup(e.s),how=e=>sup(e.s)?' ('+nums(e).join('+')+' and '+sup(e.s)+' from Supporters)':nums(e).length>1?' ('+nums(e).join('+')+')':'';
  return {t:'news',at:L[0].i,s:null,lab:'Flip',flip:1,vals,text:REG[r].replace(/^The /,'')+': '+L.sort((a,b)=>(b.s===me)-(a.s===me)).map(e=>(e.s===me?'you ':sideName(e.s)+' ')+sum(e)+(L.length<3?how(e):'')).join(', ')+'.',k:'flip',big:false,keep:true,mine:true,m:{k:'flip',r:G.clash.r}}}
function newsItem(e,human,me){const t=e.t,m=e.m||{};
  if(/^(Strength in |Clash [IV]+: |The Thornbound Throne begins|Round \d+ of \d+ begins)/.test(t)||/ reveals /.test(t)||/ bids .*\(Strength/.test(t)||/ wins the Clash in |^Tie in /.test(t))return null;   // the flip and the Clash itself tell these
  if(m.k==='rm'&&m.why==='Winter'||m.k==='supp')return null;            // listed on the end-of-round card
  if(m.k==='tally'||/ takes their bidding card back\.$| occupies .* with |^Great Road discards /.test(t))return null;   // housekeeping: seen on the table, not told
  const mine=touchesMe(e,me);
  if(human&&e.s===me&&!['inf','steal','elim','kcsteal','inv'].includes(m.k))return null;   // your own plain choices are not narrated back to you
  const big=me>=0&&(mine&&BIGK.includes(m.k)||(m.k==='tac'||m.k==='fav'||m.k==='kcsteal')&&e.s!==me)||m.k==='elim'&&UI.mode==='watch';
  if(/ plays Royal Audit:/.test(t)&&G.bstr)return {t:'news',at:e.i,s:e.s,text:auditLine(e.s),k:'tac',big:true,keep:false,mine,m:e.m||null};
  return {t:'news',at:e.i,s:e.s,text:t,k:m.k||'',big:!!big,keep:!big&&(m.k==='inf'||m.k==='steal'||((m.k==='move'||m.k==='elim')&&inMyClash())),mine,m:e.m||null}}
// a rival's move inside a Clash you fight in is never skipped by a tap
function inMyClash(){const me=vs();try{return me>=0&&!!G.clash&&!!(G.clash.cards[me]||[]).length}catch(e){return false}}
function newsSince(l0,seat){const me=vs();const human=seat!=null&&G.pl[seat]&&!G.pl[seat].ai;const out=[];for(const e of G.log){if(e.i<=l0)continue;const it=newsItem(e,human,me);if(it)out.push(it)}return out}
(function(){const o=doMove;doMove=function(mv){const q=G&&G.q?{kind:G.q.kind,t:G.q.t,title:G.q.title}:null;const l0=G?G.logN:0,e0=UI.evq.length,seat=mv&&mv.seat;
  const ok=o(mv);if(!ok||!G)return ok;
  const added=UI.evq.splice(e0);let news=[];
  if(wantNews()){news=newsSince(l0,seat);const fl=flipItem(l0);if(fl)news.push(fl)}
  // eliminations inside a Clash are told on the Clash card itself (with the breakdown), not twice
  const cl=added.filter(e=>e.t==='clash').map(e=>e.r);news=news.filter(n=>!((n.k==='elim'||n.k==='inv')&&n.m&&cl.includes(n.m.r)));
  const all=added.concat(news).sort((a,b)=>(a.at||0)-(b.at||0));UI.evq.push(...all);return ok}})();
// news on an online client: the host sends only state, so the client narrates the new log lines it receives
function netNews(l0){if(!wantNews()||!G)return;const me=vs();for(const e of G.log){if(e.i<=l0)continue;const it=newsItem(e,false,me);if(it&&!(it.s===me&&!it.big))UI.evq.push(it)}}
function infK(it){return it.m&&(it.m.k==='inf'||it.m.k==='steal')}
function showNews(first){const items=[first];if(first.big&&infK(first)){while(UI.evq.length&&items.length<4){const n=UI.evq[0];if(n.t!=='news'||!n.big||!infK(n))break;items.push(UI.evq.shift())}}
  const c={kind:'news',items,big:first.big,lab:first.lab,id:(UI._nid=(UI._nid||0)+1)};UI.card=c;
  const s0=first.s;if(!NET.on&&vs()>=0&&s0!==vs()&&(s0!=null&&s0>=0||first.lab==='Rivals'))UI.turnLog.push({items:items.slice(),G:JSON.parse(JSON.stringify(G))});
  try{if(ANIM)for(const x of items){const m=x.m;if(m&&m.k==='inf'&&m.n){const r=seatPopRect(m.s);if(r)bfPopAt(r,(m.n>0?'+':'\u2212')+Math.abs(m.n),fcol(m.s),m.s)}}}catch(e){}
  const dur=newsDur(c);
  clearTimeout(UI._nt);if(!holdRival(c))UI._nt=setTimeout(()=>{if(UI.card===c&&!(typeof tutHold==='function'&&tutHold(c))){UI.card=null;pump()}},dur)}
// Menu > Rival's moves > Wait for my tap: a rival's step (a news card whose actor is a computer) stays until the player taps. Calm and Fast run on the timer.
function holdRival(c){try{if(!ANIM||UI.rush||!c||c.kind!=='news'||!c.items||!c.items.length)return false;const me=vs();if(me<0)return false;   // watch mode has no player to tap: its timer stays
  if(UI.pace!=='tap')return false;if(c.items.some(x=>x.flip||x.k==='flip'))return false;const s=c.items[0].s;return s!=null&&s>=0&&s!==me}catch(e){return false}}
// how long a news card stays (only used when it is not a rival's step): short for plain moves, longer when it changes Influence or your Clash (a tap always skips)
function newsDur(c){const sp=Math.max(1,Math.min(UI.speed||1,4))*(UI.rush?3:1);if(c.big)return 1800/sp;const k=c.items.some(x=>x.keep);return Math.max(k?1300:1200,900+200*c.items.length)/sp}   // one readable step is about 1.2 s; a tap on 'Skip all' plays the rest at once
function newsOk(){const c=UI.card;if(!c||c.kind!=='news')return;clearTimeout(UI._nt);UI.card=null;
  if(!c.big){UI.evq=UI.evq.filter(e=>!(e.t==='news'&&!e.big&&!e.keep))}   // a tap skips the rest of the narration (cards that touch you, Influence changes and moves in your Clash still come)
  pump()}
const NEWSHEAD={inf:'Influence',steal:'Influence stolen',elim:'Eliminated',kcsteal:'Kingdom Card stolen',rm:'A card leaves play',inv:'Saved by Invulnerable',tac:'A Tactic',fav:'The Kingdom\'s Favour'};
function newsHead(it,items){const me=vs();if(items&&items.length>1&&items.every(infK)){const d={};for(const x of items){const m=x.m;if(m.k==='inf')d[m.s]=(d[m.s]||0)+m.n;else{d[m.s]=(d[m.s]||0)+m.n;d[m.v]=(d[m.v]||0)-m.n}}
    return Object.keys(d).filter(s=>d[s]).sort((a,b)=>(b==me)-(a==me)).map(s=>(+s===me?'You':sideName(+s))+' '+(d[s]>0?'+':'\u2212')+Math.abs(d[s])).join(' \u00b7 ')+' Influence'}
  const m=it.m||{};if(m.k==='inf')return (m.n>0?'+':'−')+Math.abs(m.n)+' Influence';if(m.k==='steal')return m.v===me?'−'+m.n+' Influence: stolen':'+'+m.n+' Influence: stolen';return NEWSHEAD[m.k]||'What happened'}
// every score change is told with its cause, one short line: "Court +4: claims Broken Shield +2, Herald on Ash Heap +1, ..."
function infWhy(m){const w=String(m.why||''),d=String(m.detail||'');if(LOCN.includes(w))return 'claims '+w;if(w==='Herald Reward')return d?d.replace(/^their Herald stands on /,'Herald on '):'its Herald’s location';
  if(w==='Purse Council')return 'Council votes turned into Influence';if(/^Big Crowd/.test(w))return 'most Supporters in '+(d.replace(/^most Supporters in /,'')||'a region');if(/Leftover Lore/.test(w))return 'leftover Lore';
  return plain(w)+(d?' ('+d+')':'')}
function infLine(items){const by={},order=[];const me=vs();let any=false;
  for(const x of items){const m=x.m;if(!m)continue;if(m.k==='inf'){any=true;const s=m.s;if(!by[s]){by[s]=[];order.push(s)}by[s].push({n:m.n,w:infWhy(m)})}
    else if(m.k==='steal'){any=true;const s=m.s;if(!by[s]){by[s]=[];order.push(s)}by[s].push({n:m.n,w:'steals from '+(m.v===me?'you':sideName(m.v))})}}
  if(!any)return null;order.sort((a,b)=>(b===me)-(a===me));
  return order.map(s=>{const L=by[s],tot=L.reduce((a,b)=>a+b.n,0);const nm=s===me?'You':sideName(s);
    const sh=w=>w.replace(/^claims /,'').replace(/^Herald on .*/,'Herald').replace(/^most Supporters in .*/,'most Supporters');const why=L.length===1?L[0].w:L.map(y=>sh(y.w)).join(', ');
    return nm+' '+(tot>=0?'+':'−')+Math.abs(tot)+': '+why}).join(' · ')+'.'}
// ---------------------------------------------------------------- the rival's turn stays readable: what he changed is ringed until my next move, and "Show again" plays it once more on a copy of the table
function turnMark(){UI.turnLog=[];UI.turnBase=G&&!NET.on?JSON.parse(JSON.stringify(G)):null}
const canReplay=()=>!!(G&&!G.over&&!NET.on&&!UI.card&&!UI.replay&&UI.turnBase&&UI.turnLog.length&&viewSeatForQ()!=null);
const replayTable=X=>{G=JSON.parse(JSON.stringify(X));UI.clashRes={};for(const r in UI.replay.cr)if(G.reg[r].done)UI.clashRes[r]=UI.replay.cr[r]};
function replayTurn(){if(!canReplay())return;closePop(true);UI.hand=null;UI.replay={live:G,list:UI.turnLog.slice(),i:0,cr:UI.clashRes};replayTable(UI.turnBase);renderAll();clearTimeout(UI._nt);UI._nt=setTimeout(replayNext,ANIM?700:0)}
function replayNext(){const R=UI.replay;if(!R)return;clearTimeout(UI._nt);if(R.i>=R.list.length){replayEnd();return}
  const e=R.list[R.i++],c={kind:'news',items:e.items,big:false,again:1,id:(UI._nid=(UI._nid||0)+1)};replayTable(e.G);UI.card=c;renderAll();
  if(!holdRival(c))UI._nt=setTimeout(()=>{if(UI.card===c)replayNext()},ANIM?tbReadMs(e.items[0].text):0)}
function replayEnd(quiet){const R=UI.replay;if(!R)return;clearTimeout(UI._nt);G=R.live;UI.clashRes=R.cr;UI.replay=null;UI.card=null;MAP.slotDirty=true;if(!quiet)pump()}
// what the rivals changed since my last move: {loc:[[place,seat]],slot:[[region,seat]],kc:[cards],inf:{seat:change}}
function rivalMarks(){const o={loc:[],slot:[],kc:[],inf:{}},B=UI.turnBase,me=vs();if(!B||!G||NET.on||me<0||UI.card||UI.replay||viewSeatForQ()==null||B.round!==G.round)return o;
  const n=(X,r,s)=>X.reg[r].down.concat(X.reg[r].up).filter(id=>ownerOf(id)===s).length+X.pl[s].supp.r[r]+X.pl[s].supp.x[r];
  G.pl.forEach((p,s)=>{const b=B.pl[s],d=p.inf-b.inf;if(s===me){if(d<0)o.inf[s]=d;return}if(d)o.inf[s]=d;if(p.herald>=0&&p.herald!==b.herald)o.loc.push([p.herald,s]);
    for(let r=0;r<3;r++)if(n(G,r,s)>n(B,r,s))o.slot.push([r,s]);
    for(const k of p.ks)if(k&&!b.ks.some(x=>x&&x.kc===k.kc))o.kc.push(k.kc)});return o}
function renderNews(){const el=$('#news');if(el&&!el.hidden){el.hidden=true;el.innerHTML=''}}
// ---------------------------------------------------------------- previews: what the Night step and the tally give if nobody else acts
function preview(V){try{return TB.clashPreview(V||UI.V)}catch(e){return null}}
function sideName(s){return shortName(s).replace(' (you)','')}
function youFirst(parts){const me=vs();return parts.slice().sort((a,b)=>(b===me)-(a===me))}
function scoreLine(P){if(!P)return '';return youFirst(Object.keys(P.tot).map(Number)).map(s=>esc(s===vs()?'You':sideName(s))+' <b>'+P.tot[s]+'</b>').join(' · ')}
function previewHTML(P,title){if(!P)return '';const me=vs();let h='<div class="pv" aria-label="Clash preview">'+(title===''?'':'<p class="pv-t">'+esc(title||('Clash in '+REG[P.r]))+(P.skip?' (no Day or Night steps here)':'')+'</p>');
  h+='<div class="pv-g'+(Object.keys(P.tot).length>2?' stack':'')+'">'+youFirst(Object.keys(P.tot).map(Number)).map(s=>'<div class="pv-s'+((P.win.length===1||P.ally)&&P.win.includes(s)?' win':'')+'" style="--fc:'+fcol(s)+'"><b>'+esc(s===me?'You':sideName(s))+'</b><ul>'+(P.brk[s]||[]).map(x=>'<li><span>'+gloss(x.l)+'</span><i>'+(x.n<0?'−'+(-x.n):(x.n>0?'+':'')+x.n)+'</i></li>').join('')+
    P.dead.filter(d=>ownerOf(d.id)===s).map(d=>'<li class="dead"><span>'+esc(TB.cardName(G,d.id))+'</span><small class="dn">dies at Night</small><i>'+TB.cardInfo(G,d.id).strength+'</i></li>').join('')+'</ul><p class="pv-tot">= '+P.tot[s]+'</p></div>').join('')+'</div>';
  for(const d of P.dead)h+='<p class="pv-n warn">'+ico('eye')+'<span>At Night: '+gloss(plain(d.t))+'.</span></p>';
  for(const d of P.saved)h+='<p class="pv-n">'+ico('eye')+'<span>'+gloss(plain(TB.cardName(G,d.id)+' is Invulnerable: it survives the Night'))+'.</span></p>';
  if(P.hidden)h+='<p class="pv-n">'+P.hidden+' face-down card'+(P.hidden>1?'s':'')+' added by Ambush will be revealed before the Night.</p>';
  if(P.watcher)h+='<p class="pv-n">'+gloss('A Vow of Smallness is in this Clash. The lowest Strength above 0 wins.')+'</p>';
  const w=P.win;h+='<p class="pv-r">'+(P.ally?'As it stands: <b>'+esc(P.ally.map(s=>s===me?'you':sideName(s)).join(' and '))+'</b> win together with '+P.tot[w[0]]+'.':w.length>1?'As it stands: a tie.':w[0]===me?'As it stands: <b>you win</b> this Clash.':'As it stands: <b>'+esc(sideName(w[0]))+'</b> wins this Clash.')+(G.q&&G.q.t==='menu'?' Rivals may still act.':'')+'</p>';
  return h+'</div>'}
function outcome(P,me){if(!P)return 0;if(P.ally&&P.ally.includes(me))return 2;return P.win.length===1?(P.win[0]===me?2:0):(P.win.includes(me)?1:0)}
// try one Day move on a copy of my own view: the resulting preview (sub-questions are tried option by option, one level deep)
function simDay(m){const me=vs();const tryOne=(V,mv)=>{const r=TB.apply(V,Object.assign({},mv,{seat:me}));if(!r.ok)return null;return V};
  let V=JSON.parse(JSON.stringify(UI.V));if(!tryOne(V,m))return null;
  if(V.q&&V.q.seats.includes(me)&&V.q.t!=='menu'){const subs=(V.q.o[me]||[]);let best=null;
    for(const sm of subs){if(sm.skip||sm.pass)continue;const W=JSON.parse(JSON.stringify(V));if(!tryOne(W,sm))continue;if(W.clash&&W.clash.added&&W.clash.added.length){for(const id of W.clash.added)if(id>=0&&ownerOf(id)===me){(W.clash.cards[me]=W.clash.cards[me]||[]).push(id)}}
      const P=preview(W);if(!P)continue;const sc=outcome(P,me)*100+(P.tot[me]-Math.max(0,...Object.keys(P.tot).filter(s=>+s!==me).map(s=>P.tot[s])));if(!best||sc>best.sc)best={sc,P,sub:sm}}return best}
  const P=preview(V);if(!P)return null;return {sc:outcome(P,me)*100+(P.tot[me]-Math.max(0,...Object.keys(P.tot).filter(s=>+s!==me).map(s=>P.tot[s]))),P}}
// ---------------------------------------------------------------- the advisor: a suggestion always comes with the reason that produced it
function advise(s,mv){if(!G||!G.q||!mv||!mv.length)return null;const q=G.q,k=q.kind;
  const coach=typeof coachRec==='function'?coachRec(s,mv):null;if(coach)return {m:coach,why:whyFor(s,coach)};
  if(q.t==='menu'){const ph=menuPhase(q);return ph==='Day'?adviseDay(s,mv):adviseMenu(s,mv,ph)}
  if(k==='occupier'){const ids=mv.filter(m=>m.id!=null).map(m=>m.id);if(!ids.length)return null;const sc=id=>{const i=cinfo(id);return i.strength*10+i.votes+i.lore};const w=ids.slice().sort((a,b)=>sc(a)-sc(b))[0];const m=mv.find(x=>x.id===w);
    return {m,why:cinfo(w).name+' ('+cinfo(w).strength+') is your weakest card. A card under a Kingdom Card cannot fight. (A stronger one would make the Kingdom Card harder to steal.)'}}
  if(k==='clashOrder')return adviseOrder(s,mv);
  const m=suggest(s);if(!m)return null;const why=reasonFor(s,m);return {m,why:why||genericWhy(s,m)}}
// every decision gets a suggestion (owner, Nov 2026): when no specific reason applies, a plain one
function genericWhy(s,m){const k=G.q.kind;if(m.t==='seldone'||m.t==='done')return 'Nothing here helps you more than keeping what you have.';if(m.skip)return 'Keep what you have: this bonus is worth less.';
  if(k==='discardDown'||k==='discardPick')return 'Let go of the card you need least.';if(k==='steal'||m.t==='steal')return 'Take it: you gain its power and they lose it.';if(m.t==='return')return 'Keep your card: nothing on offer is worth it.';
  return 'A safe choice for this moment.'}
function reasonFor(s,m){const q=G.q,k=q.kind;
  if(['bid','herald','place','tie','bidRes','location'].includes(k))return whyFor(s,m);
  if(k==='siteBuy'){if(m.t==='seldone')return 'Keep your Lore: '+(q.chosen&&q.chosen.length?'you have bought enough for now.':'nothing here is worth it yet.');const i=cinfo(m.v);return i.kind==='hq'?i.name+' is an HQ. It is a permanent power in front of you. It never goes to your hand. '+lcFirst(i.text)+'.':i.name+' goes to your hand: Strength '+i.strength+(i.text?', and '+lcFirst(i.text):'')+'.'}
  if(k==='castle'||k==='wilderness'){if(m.skip)return 'Keep the card. It is worth more in your hand than this bonus.';return whyFor(s,m)}
  if(k==='harvest')return m.yes?'The Favour lets you use '+DD.FAVOUR[G.pl[s].fac].nm+' up to three times. It also breaks a tie at the end.':'';
  if(k==='helm')return m.yes?'Your eliminated card comes back to your hand instead of staying lost.':'';
  if(k==='placeLoc')return 'Whenever anyone claims '+LOCN[LK(m.loc)]+', you gain 1 Influence.';
  if(k==='flank'){const r=m.r;return 'The card moves to '+REG[r]+'. It has not fought yet. Its Strength still counts there.'}
  if(q.t==='sel'&&(k==='rally'||k==='brine')){if(m.t==='seldone')return 'That is enough cards back in your hand.';return cinfo(m.v).name+' ('+cinfo(m.v).strength+') returns to your hand now, not the discard pile.'}
  if(q.t==='sel'&&(k==='shrine'||k==='ossuary')&&m.t==='seldone')return 'Keep your cards: nothing here needs to go.';
  if(k==='councilOut')return m.to==='hand'?'Back in your hand, the card can fight again next round.':'';
  return ''}   // not sure: no suggestion
function adviseOrder(s,mv){const me=s,V=UI.V;const known=r=>{let t=0;for(const id of V.reg[r].down)if(id>=0&&ownerOf(id)===me)t+=cinfo(id).strength;for(const id of V.reg[r].up)if(ownerOf(id)===me)t+=cinfo(id).strength;return t+V.pl[me].supp.r[r]};
  const rs=[0,1,2].sort((a,b)=>known(b)-known(a));const m=mv.find(x=>x.order&&x.order.join()===rs.join());if(!m)return null;
  return {m,why:'Your strongest region fights first ('+rs.map(r=>REG[r].replace('The ','')+' '+known(r)).join(', then ')+'), so a win there comes before rivals can move cards.'}}
function tacUses(seat,id){const i=TB.tacs(G,seat).findIndex((t,i)=>t.id===id&&!G.pl[seat].tac[i].gone);if(i<0)return '';const def=TB.tacs(G,seat)[i],t=G.pl[seat].tac[i];return def.mk>0?t.mk+' use'+(t.mk===1?'':'s')+' left, once a round':'once per game'}
// one short line per Council for the Govern rows (<= 8 words)
const CSHORT={relics:'Its votes become Influence at a Herald Reward.',secrets:'Its votes place markers that claim location bonuses.',oaths:'Its votes bring Supporters home in Autumn.'};
const CPLAIN={relics:'claim your Herald Reward to cash in your cards here. You get 1 Influence per vote, at most 3.',secrets:'in Autumn you place markers on locations. Five on one location claim its bonus.',oaths:'in Autumn you bring Supporters back to your board, one per vote, at least two.'};
function adviseMenu(s,mv,ph){const m=suggest(s);if(!m)return null;if(m.t==='act'&&!taught(actKind(m.a))){const mm=mv.find(x=>x.k===m.k);return mm?{m:mm,why:(typeof actWhy==='function'?actWhy(s,mm):'')||genericWhy(s,mm)}:null}const a=m.a||'';
  // the last Autumn: only Influence still counts
  if(ph==='Autumn'&&G.round>=G.rounds&&m.t==='act'&&!/Influence/.test(m.label||'')&&!(a==='journey'&&!G.pl[s].site.length)){const d=mv.find(x=>x.t==='done');const inf=mv.find(x=>x.t==='act'&&/Influence/.test(x.label||'')&&taught(actKind(x.a)));
    if(inf)return {m:inf,why:'This is the last round: only Influence counts now. '+actWhy(s,inf)};return d?{m:d,why:'This is the last round. Only Influence counts now, and nothing here gives Influence.'}:null}
  if(m.t==='done')return {m,why:ph==='Spring'?'Nothing here is worth spending this round.':'Nothing here gains you more than it costs.'};
  if(a==='supp'){const r=m.p.r,n=m.p.n;const mine=UI.V.reg[r].down.filter(id=>id>=0&&ownerOf(id)===s).map(id=>cinfo(id).strength);
    return {m,why:'Send '+n+' Supporter'+(n>1?'s':'')+' to '+REG[r]+': +'+n+' Strength in its first Clash'+(mine.length?' (your hidden card there has Strength '+mine.join('+')+')':'')+'. Supporters on the map go to the Lost Pile in Winter.'}}
  return {m,why:actWhy(s,m)}}
function actWhy(s,m){const a=m.a||'',L=(m.label||'').replace(/^[^:]*:\s*/,'');
  if(a.startsWith('t:'))return 'A Tactic ('+tacUses(s,a.slice(2))+'): '+lcFirst(L)+'.';
  if(a.startsWith('fav:'))return 'Your Favour ('+(G.fav.h===s?G.fav.u+' uses left':'')+'): '+lcFirst(L)+'.';
  if(a==='journey'){const id=m.p.id,l=cinfo(id).lore,P=G.pl[s];const mn=P.site.length?Math.min(...P.site.map(x=>cinfo(x).cost)):0;return '+'+l+' Lore (you would have '+(P.lore+l)+')'+(P.site.length?'; your cheapest Site of Power card costs '+mn+'.':'.')}
  if(a==='govern'){const c=m.p.c;return cinfo(m.p.id).votes+' vote'+(cinfo(m.p.id).votes>1?'s':'')+' into the '+DD.COUNCIL_NAMES[c]+': '+CPLAIN[c]}
  if(a==='cmd:rally')return 'Rally: your chosen Active cards return to hand now, not the discard pile.';
  if(a==='cmd:deploy')return 'Deploy: a hand card goes face-up next to a region and stays Active through Winter.';
  if(a==='council:oaths')return 'Bond Council: Supporters come back to your board for next round.';
  return lcFirst(L)?L.replace(/^./,c=>c.toUpperCase()).replace(/\.?$/,'.'):''}
function adviseDay(s,mv){const me=s;const P0=preview();if(!P0)return null;const o0=outcome(P0,me);const done=mv.find(m=>m.t==='done');
  const vsTxt=P=>youFirst(Object.keys(P.tot).map(Number)).map(x=>(x===me?'you ':sideName(x)+' ')+P.tot[x]).join(' vs ');
  if(o0===2)return done?{m:done,why:'You win this Clash as it stands ('+vsTxt(P0)+'). Keep your powers for later.'}:null;
  const acts=visibleActs(mv).filter(m=>m.t==='act');let best=null;
  for(const m of acts){if(/^fav:/.test(m.a)&&G.pl[me].fac==='clans')continue;const r=simDay(m);if(!r)continue;const o=outcome(r.P,me);if(o<=o0)continue;
    const cost=/discard|Discard/.test(m.label)?1:0;const sc=o*100-cost*5+(r.P.tot[me]||0)/100;if(!best||sc>best.sc)best={sc,m,P:r.P,sub:r.sub}}
  if(best){const name=(best.m.label||'').replace(/:.*$/,'');return {m:best.m,why:name+' changes this Clash: '+vsTxt(P0)+' now, '+vsTxt(best.P)+' after it'+(outcome(best.P,me)===2?' (you would win)':' (a tie)')+(best.sub&&best.sub.label?' ('+best.sub.label.replace(/^Move to /,'move to ')+')':'')+'.',P:best.P}}
  const dead=P0.dead.filter(d=>ownerOf(d.id)===me);
  const ret=acts.find(m=>m.a==='cmd:retreat');if(ret&&dead.length)return {m:ret,why:'You lose this Clash as it stands ('+vsTxt(P0)+').'+' '+TB.cardName(G,dead[0].id)+' would be eliminated. Retreat takes cards back to your hand.'};
  const fl=acts.find(m=>m.a==='cmd:flank'||m.a==='t:cln_t2');if(fl&&o0===0&&[0,1,2].some(r=>r!==G.clash.r&&!G.reg[r].done))return {m:fl,why:'You cannot win here ('+vsTxt(P0)+'). Flank moves the card to a region yet to fight. It still counts there.'};
  return done?{m:done,why:'Nothing you can do here changes the result ('+vsTxt(P0)+').',P:P0}:null}
// ---------------------------------------------------------------- confirm sheet: anything that resolves at once and can hurt shows "your N vs their M" first
function stealPreview(s,m){const P=G.pl[s],V=G.pl[m.s2],T=V.ks[m.j];if(!T)return '';const bid=G.bstr[s],crew=G.pl[s].ks.some(x=>x&&x.kc===9)?3:0;const theirs=cinfo(T.occ).strength+(V.ks.some(x=>x&&x.kc===5)?5:0);
  const zero=P.bid!=null&&(cinfo(P.bid).fx||[]).includes('steal0');
  return 'Your bid '+bid+(crew?' + 3 (Knife Guild) = '+(bid+crew):'')+' vs their '+esc(cinfo(T.occ).name)+' '+(zero?'0 (your card ignores it)':theirs)+': you take '+esc(TB.kingdomInfo(T.kc).name)+'. Their '+esc(cinfo(T.occ).name)+' goes back to their hand. Your bid card is tucked under it.'}
function confirmHTML(k){const s=viewSeatForQ();if(s==null)return '';const m=legal(s).find(x=>x.k===k);if(!m)return '';let body='';
  if(m.t==='take'){const K=TB.kingdomInfo(m.kc);return popShell(esc(K.name),'<div class="cf"><p class="cf-p">'+gloss(K.text)+'</p><div class="pp-act"><button class="btn pri" data-a="mv" data-k="'+esc(k)+'">Take this card</button><button class="btn" data-a="pclose">Look at others</button></div></div>','cf-b')}
  if(m.t==='steal')body='<p class="cf-p">'+stealPreview(s,m)+'</p>';
  else if(m.a==='t:cln_t3'){const T=G.pl[m.p.s2].ks[m.p.j];body='<p class="cf-p">'+gloss('Reed Ambush is a Tactic, once per game. Take '+TB.kingdomInfo(T.kc).name+' from '+sideName(m.p.s2)+' with no Strength check. Their '+cinfo(T.occ).name+' goes back to their hand. You tuck a card from your hand under it.')+'</p>'}
  else body='<p class="cf-p">'+esc(m.label)+'</p>';
  return popShell('Before you do it','<div class="cf">'+body+'<div class="pp-act"><button class="btn pri" data-a="mv" data-k="'+esc(k)+'">'+esc(m.t==='steal'?'Steal it':'Do it')+'</button><button class="btn" data-a="pclose">Not now</button></div></div>','cf-b')}
// hints On (the first game): every decision gets a suggestion and its finger, also the small choices (slot, order, discard) the advisor above skips
(function(){const o=advise;advise=function(s,mv){const r=o(s,mv);if(r||!UI||UI.guide!=='full'||isGuided())return r;const m=suggest(s);return m?{m,why:'A strong choice right now.'}:null}})();

// ---------------------------------------------------------------- the first game: a window between the rounds says where I stand, why, and what the next round adds
function firstWhy(s){const L=G.infl&&G.infl[s]||{},k=Object.keys(L).filter(x=>L[x]>0).sort((a,b)=>L[b]-L[a])[0];return k?(k==='Herald Reward'?'its Herald':k.replace(/: taken from rivals$/,'')):''}
function firstCard(){const c=UI.cfg;if(!c||!c.first||c.known||!G||G.over||NET.on||c.stage>=G.round||document.getElementById('tbgoal'))return;c.stage=G.round;const n=G.round,x=EXTRAS[n-2];saveGame();
  const me=vs(),a=G.pl[me].inf,o=G.pl[1-me].inf,rv=sideName(1-me),w=a>=o?me:1-me,y=firstWhy(w).replace(/^its Herald$/,w===me?'your Herald':'its Herald'),hi=Math.max(a,o),lo=Math.min(a,o);
  const head=n===1?'Have the most Influence after '+G.rounds+' rounds.':a===o?'It is level at '+a+'.':(w===me?'You lead ':rv+' leads ')+hi+' to '+lo+(y?', most of it from '+y:'')+'.';
  const li=n===1?['You lead the Reedfolk. '+rv+' plays against you.','Win a Clash in a region: its place pays you Influence.','One thing more comes with every round. Play, on the title, has all of it at once.']:x?['New: '+x[1]+'. '+x[3],n===4?'This is the full game now.':'Round '+n+' of '+G.rounds+'. You choose freely.']:['Round '+n+' of '+G.rounds+(n>=G.rounds?', the last one.':'.'),'You choose freely.'];
  if(n===1)li.push('Sent Supporters do not come back. Votes count in Councils, later. The Order Track is the turn order.');
  else{const sp=G.pl[me].supp;if(sp.l&&!sp.b)li.push('All your Supporters are lost, so that step is skipped now.')}
  tbCard(head,li,n===1?'Play':'Go on',n<4?'I know this: play with everything':'',()=>{c.known=1;saveGame();renderAll()})}
function firstDone(){try{localStorage.setItem('tb_first','done')}catch(e){}}

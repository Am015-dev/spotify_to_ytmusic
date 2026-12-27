// ===================== turnstrip.js: the turn strip (banner + ONE instruction line + story voice), rival step captions, tutorial story, result line =====================
(function(){
const ST=()=>window.TBSTORY||{};
const cast=id=>{const c=(window.CAMPAIGN&&window.CAMPAIGN.cast&&window.CAMPAIGN.cast[id])||{};return {name:(c.name||id||'').split(/[ ,]/).slice(0,2).join(' ').replace(/^Old /,'Old '),emoji:c.emoji||'',color:c.color||'#8e5bb5'}};
const css=document.createElement('style');css.textContent=`
#tbturn{grid-area:tb;display:flex;align-items:center;gap:10px;height:72px;box-sizing:border-box;overflow:hidden;padding:6px 12px;background:#2a1712;border-bottom:1px solid rgba(232,200,120,.35);z-index:3;cursor:default}
#tbturn[hidden]{display:none!important}
body.in-start #pc,body.in-start #ppop,body.in-start #tbturn{visibility:hidden!important}
#tbturn .tbt-chip{flex:0 0 auto;font-weight:700;font-size:15px;line-height:1.1;padding:7px 10px;border-radius:8px;background:#f0c860;color:#2a1a05;border:2px solid #f0c860;max-width:132px;text-align:center}
#tbturn .tbt-chip.rv{background:var(--c,#7c1b2c);color:#fff;border-color:#fff3c4}
#tbturn .tbt-chip.wt{background:#4a3020;color:#f6ecd2;border-color:#b98a3a}
#tbturn .tbt-line{flex:1 1 auto;min-width:0;max-height:60px;overflow:hidden;color:#f8efd6;font-weight:600;font-size:17px;line-height:1.25}
#tbturn .tbt-line.sm{font-size:14px;line-height:1.2}
#tbturn .tbt-line.xs{font-size:14px;line-height:1.12;max-height:64px}
/* F14: a long line on a short phone gets the room: the chip wraps to two short lines and the Goal button narrows (all text stays 14 px) */
@media (max-height:620px){html:not(.bf-w) body #tbturn.tbxs{gap:6px;padding-left:8px;padding-right:8px}html:not(.bf-w) body #tbturn.tbxs .tbt-chip{max-width:60px;white-space:normal;line-height:1;padding:1px 5px;letter-spacing:0}html:not(.bf-w) body #tbturn.tbxs .tbt-line.xs{line-height:1.1;max-height:52px;letter-spacing:-.01em}html:not(.bf-w) body #tbturn.tbxs .tbt-goal{min-width:46px;padding:0 4px}}
html.bf-w #tbturn{height:auto;min-height:72px}
@media (max-height:620px){html:not(.bf-w) #tbturn{height:58px;padding:3px 8px}#tbturn .tbt-line{max-height:42px;font-size:15px;line-height:1.2}#tbturn .tbt-line.sm{font-size:14px;line-height:1.2}#tbturn .tbt-line.xs{max-height:52px;font-size:14px;line-height:1.1;letter-spacing:-.01em}#tbturn .tbt-chip{padding:5px 8px}}
#tbturn .tbt-skip2{flex:0 0 auto;min-height:44px;min-width:52px;padding:0 7px;border-radius:8px;border:2px solid #b98a3a;background:rgba(255,255,255,.08);color:#f6ecd2;font-weight:700;font-size:15px;cursor:pointer}
#tbturn .tbt-line{max-height:none}
#tbturn .tbt-term{display:inline-block;box-sizing:border-box;min-height:44px;min-width:44px;padding:13px 7px;margin:-13px -7px;text-align:center;vertical-align:baseline;line-height:inherit;border:0;background:none;color:inherit;font:inherit;text-decoration:underline dotted #f0c860 2px;text-underline-offset:3px;cursor:help}
#tbturn .tbt-term:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:3px}
#tbturn .tbt-info{flex:0 0 auto;width:44px;height:44px;border-radius:50%;border:2px solid #f0c860;background:transparent;color:#f0c860;font:700 italic 18px Georgia,serif}
#tbturn .tbt-goal{flex:0 0 auto;min-height:44px;min-width:56px;padding:0 10px;border-radius:8px;border:2px solid #f0c860;background:transparent;color:#f0c860;font:700 14px Cinzel,Georgia,serif}
#tbturn .tbt-again{flex:0 0 auto;width:62px;min-height:44px;padding:0 6px;border-radius:8px;border:2px solid #b98a3a;background:#4a3020;color:#f6ecd2;font:700 14px/1.1 'Alegreya Sans',system-ui,sans-serif;cursor:pointer}
html.desk #tbturn .tbt-again{width:auto;padding:0 12px;font-size:16px}
#tbgoal{position:fixed;inset:0;z-index:9998;display:grid;place-items:center;background:rgba(16,8,4,.8);padding:16px}
#tbgoal .gc{box-sizing:border-box;max-width:420px;width:100%;background:#2a1712;border:2px solid #f0c860;border-radius:14px;padding:22px 20px 18px;color:#f8efd6;font-weight:500;font-size:17px;line-height:1.4;box-shadow:0 12px 40px rgba(0,0,0,.6)}
#tbgoal .win{margin:0 0 16px;font-weight:700;font-size:24px;line-height:1.25;color:#fff;text-wrap:balance}
#tbgoal ul{margin:0 0 18px;padding:0;list-style:none}#tbgoal li{position:relative;padding:0 0 10px 32px}
#tbgoal li b{position:absolute;left:6px;top:8px;width:10px;height:10px;background:#f0c860;transform:rotate(45deg)}
#tbgoal button{width:100%;min-height:52px;border-radius:10px;border:0;background:#f0c860;color:#2a1a05;font-weight:700;font-size:18px;cursor:pointer}
#tbgoal button.alt{margin-top:8px;min-height:44px;background:none;color:#f0c860;font-size:16px;text-decoration:underline}
#tbgoal button:focus-visible,#tbturn button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){#tbgoal .gc{animation:tbgin .3s ease-out}@keyframes tbgin{from{transform:translateY(12px);opacity:0}to{transform:none;opacity:1}}}
#tbturn .tbt-face{flex:0 0 auto;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:22px;background:var(--c,#8e5bb5);border:2px solid #f0c860}
#tbturn .tbt-skip{flex:0 0 auto;min-height:44px;padding:0 10px;border-radius:8px;border:1px solid #b98a3a;background:transparent;color:#f6ecd2;font:700 14px 'TB Body','EB Garamond',Georgia,serif}
#tbturn.voice{background:#2a1838}
#tbturn.pulse .tbt-chip{animation:tbtp .45s ease-out}
@keyframes tbtp{0%{transform:scale(.8);opacity:.3}100%{transform:scale(1);opacity:1}}
#tbturn .tbt-sub{display:block;font-weight:500;font-size:.86em;color:#d9c8a2}
/* the line stands between the board and the hand, beside the buttons that answer it */
html:not(.bf-w) .gx-main{grid-template-rows:auto minmax(0,1fr) auto auto!important;grid-template-areas:"rv" "bd" "tb" "dk"!important}
html.bf-w .gx-main{grid-template-rows:auto auto minmax(0,1fr)!important;grid-template-areas:"bd rv" "bd tb" "bd dk"!important}
html:not(.bf-w) #board{margin-bottom:0!important}
body:has(.gxh-bub.on) #tbturn:not(.voice) .tbt-line{display:none}
html.tb-dim .tb-loc:not(.glow){opacity:.45;transition:opacity .25s}
@media (prefers-reduced-motion:reduce){#tbturn.pulse .tbt-chip{animation:none}}
`;document.head.appendChild(css);
let el=null;const strip=()=>{if(el&&el.isConnected)return el;const rv=document.getElementById('rivals');if(!rv)return null;el=document.createElement('div');el.id='tbturn';el.setAttribute('role','status');el.setAttribute('aria-live','polite');rv.parentNode.insertBefore(el,rv.nextSibling);
  el.addEventListener('click',ev=>{if(ev.target.closest&&ev.target.closest('.tbt-skip2')){if(UI.replay){replayEnd();return}try{window.tbRush();window.tbTapAhead()}catch(x){}return;}const jt=ev.target.closest&&ev.target.closest('.tbt-term');if(jt){showTerm(jt.dataset.tbterm);return}const ib=ev.target.closest&&ev.target.closest('.tbt-info');if(ib){const id=+ib.dataset.tbinfo;UI.hand=null;openPop('card',{id,read:1});return}if(ev.target.closest&&ev.target.closest('[data-tbagain]')){replayTurn();return}if(ev.target.closest&&ev.target.closest('.tbt-goal')){showGoal(false,true);return}if(ev.target.closest&&ev.target.closest('.tbt-skip')){skipTut();return}if(vNow){nextVoice();return}if(UI._tbHold){UI._tbHold=0;paint();try{pump()}catch(x){}return}if(UI.card&&UI.card.kind!=='pass'&&!(typeof tutHold==='function'&&tutHold(UI.card))){if(bfSkip())return}speedUp()});return el};
function skipTut(){try{GXT.markDone('thornbound')}catch(e){}const pro=UI.coachPro;UI.coachOn=0;clearVoice();tutLeave();if(pro&&typeof GXC!=='undefined'){showStart();GXC.open()}else{UI.sv='setup';UI.cfgOpen=false;showStart();renderStart()}}
function speedUp(){if(!G||G.over)return;if(window.tbTapAhead)window.tbTapAhead()}
// read time (owner, 20 Nov 2026): one rival step shows ~1.2-1.5 s, then the next one starts by itself; a tap on Skip plays the rest of the rivals' turn at once
const readMs=t=>{const w=String(t||'').trim().split(/\s+/).filter(Boolean).length;return Math.min(3200,1500+120*w)/Math.max(1,Math.min(UI.speed||1,4))/(UI.rush?3:1)};   // one step rests 1.6 to 3.2 s by its length; 'Skip' plays the rest 3x faster
window.tbReadMs=readMs;
const poss=n=>String(n)+(/s$/i.test(n)?'\u2019':'\u2019s');
const esc2=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---- voice beats (a character speaks for ~2.4 s; never blocks a tap)
let vq=[],vNow=null,vT=0;
function voice(who,text,ms,tag){if(!text)return;const tx=typeof text==='function'?text():text;vq.push({who,text:tx,ms:Math.max(ms||0,readMs(tx)),tag:tag||''});if(!vNow)nextVoice()}
function nextVoice(){clearTimeout(vT);vNow=vq.shift()||null;paint();if(vNow)vT=setTimeout(nextVoice,window.ANIM?vNow.ms:0)}
function clearVoice(){vq=[];vNow=null;clearTimeout(vT)}
// ---- what the strip says right now
const covered=()=>{try{const st=document.getElementById('start');return !!(st&&!st.hidden)||!!document.querySelector('.gxc-map-on:not([hidden]),.gxc-scene-on:not([hidden]),#tbcend')}catch(x){return false}};
function paint(){const e=strip();if(!e)return;if(!G||!UI.started||UI.card&&UI.card.kind==='over'||covered()){e.hidden=true;return}e.hidden=false;
  let html='',cls='',key='';
  if(vNow){const c=cast(vNow.who);key='v'+vNow.text;cls='voice';e.style.setProperty('--c',c.color);html='<span class="tbt-face" aria-hidden="true">'+esc2(c.emoji)+'</span><span class="tbt-line"><span class="sr">'+esc2(c.name)+': </span>'+esc2(vNow.text)+'</span>'}
  else if(false){const s=UI._tbCap.s;key='c'+UI._tbCap.t;e.style.setProperty('--c',fcol(s));html='<span class="tbt-chip rv">'+esc2(poss(shortName(s)))+' turn</span><span class="tbt-line">'+esc2(UI._tbCap.t)+'</span>'}
  else if(UI.card&&UI.card.kind!=='pass'){const cm=cardMsg(UI.card);key='card'+cm.t;const hold=typeof tutHold==='function'&&tutHold(UI.card);const cs=(cm.s!=null&&cm.s>=0&&G.pl[cm.s])?cm.s:null;if(cs!=null)e.style.setProperty('--c',fcol(cs));const lab=hold?'Look':cs!=null?(cs===vs()?'You':shortName(cs)):UI.card.kind==='event'?({bids:'Bids',clash:'Clash',summary:'Round'}[UI.card.ev.t]||'Update'):UI.card.lab||'Table';
    html='<span class="tbt-chip '+(cs!=null?'rv':'wt')+'">'+esc2(lab)+'</span><span class="tbt-line">'+jargon(esc2(cm.t))+'</span>'+(hold?'':'<button class="tbt-skip2" data-tbskip type="button" aria-label="Skip the rest of the rivals\u2019 turn">Skip</button>')}
  else if(G.over){key='over';html='<span class="tbt-chip">Game over</span><span class="tbt-line">The last round is done.</span>'}
  else if(G.q){const s=viewSeatForQ();
    if(s!=null){const k=G.q.kind;const ask=(ST().ask||{});const mph=(k==='menu'||G.q.t==='menu')?menuPhase(G.q):'';key='me'+k+(G.q.t||'')+mph+(UI.autCard!=null?'c':'');const line=mph?(UI.autCard!=null&&ask.menuAutumnCard?ask.menuAutumnCard:(ask['menu'+mph]||ask.menu)):ask[k];
      const bn=k==='bidRes'?bidNote():null;const t=bn?bn.why+': your '+bn.pr+' is '+bn.v+'. Take or keep.':(typeof line==='function'?line():line)||(typeof promptText==='function'?(t0=>t0.replace(/[.!?…]+$/,'')+'.')(String(promptText(G.q,s)).trim()):'Make your move.');const [t1,t2]=String(t).split('\n');key+=t;const say=(a,b)=>'<span class="tbt-chip">Your turn</span><span class="tbt-line">'+jargon(esc2(eight(a,14)))+(b&&b.trim()?'<small class="tbt-sub">'+b+'</small>':'')+'</span>';html=say(t1,t2&&esc2(eight(t2,14)));
      if(UI.hand!=null&&typeof cardLine==='function'){try{const ci=cinfo(UI.hand),tt=cardTitle(ci);key+='h'+UI.hand;const sd=typeof cardDriven==='function'&&cardDriven(UI.bf);html=say(k==='bid'?'Bid it: tap the lit spot.':sd?'Place it: tap a lit region.':t1,'<b>'+esc2(tt)+'</b>: '+esc2(cardSay(UI.hand)))+'<button class="tbt-info" data-tbinfo="'+UI.hand+'" type="button" aria-label="Full text of '+esc2(tt)+'">i</button>'}catch(x){}}}
    else{const w=whoActs();const a=w.ai[0];if(a!=null){if(UI._aiAt!==G.logN){UI._aiAt=G.logN;UI._aiT=Date.now();setTimeout(paint,600)}if(e.dataset.key&&Date.now()-UI._aiT<550)return;
      key='ai'+a;e.style.setProperty('--c',fcol(a));html='<span class="tbt-chip rv">'+esc2(shortName(a))+'</span><span class="tbt-line">'+esc2(shortName(a))+' is thinking\u2026</span><button class="tbt-skip2" data-tbskip type="button" aria-label="Skip the rest of the rivals\u2019 turn">Skip</button>'}
      else{key='w';html='<span class="tbt-chip wt">Wait</span><span class="tbt-line">Waiting for the other players.</span>'}}}
  if(!coachOn()&&UI.hand==null&&canReplay()){key+='again';html+='<button class="tbt-again" data-tbagain type="button" aria-label="Show the rival\u2019s last moves again">Show again</button>'}
  else if(!G.over&&!coachOn()&&UI.hand==null&&!/tbt-skip2/.test(html))html+='<button class="tbt-goal" data-tbgoal type="button" aria-label="Show the goal">Goal</button>';
  if(coachOn()&&!G.over)html+='<button class="tbt-skip" data-gxt-skip type="button" aria-label="Skip tutorial">Skip tutorial</button>';
  if(e.dataset.key!==key&&/^me/.test(key)&&UI.pop&&UI._popRival){try{closePop(true)}catch(x){}}   // an info card opened during the rival's turn must not cover your own move
  if(cls==='voice')e.removeAttribute('data-fa-skip');else e.setAttribute('data-fa-skip','');
  if(e.dataset.key!==key)UI._jgKey=key;
  if(e.dataset.key!==key){e.dataset.key=key;e.className=cls+(cls==='voice'?' pulse':'');e.innerHTML=html;document.documentElement.style.setProperty('--tbh',e.offsetHeight+'px');try{const ln=e.querySelector('.tbt-line');if(ln&&tbLineOver(ln))ln.classList.add('sm');if(ln&&tbLineOver(ln)){ln.classList.add('xs');e.classList.add('tbxs')}}catch(x){}try{document.documentElement.classList.toggle('tb-dim',!!(UI.bf&&(UI.bf.kind==='herald'||UI.bf.kind==='location')&&!UI.card))}catch(x){}}
  else{try{document.documentElement.classList.toggle('tb-dim',!!(UI.bf&&(UI.bf.kind==='herald'||UI.bf.kind==='location')&&!UI.card))}catch(x){}}}
// the full text of the message on screen (news, clash, bids, round end): shown whole in the strip, timed by its length
const one=t=>{t=String(t||'').trim();const m=t.match(/^.+?[.!?](?=\s|$)/);t=m?m[0]:t;
  if(t.length>66)t=t.replace(/\s*\([^()]*(\([^()]*\)[^()]*)*\)\.?$/,'.');   // a long line drops its closing bracket note (the Log keeps it)
  if(t.length>84){const i=t.lastIndexOf(': ');if(i>30)t=t.slice(0,i)+'.'}return t.replace(/ Flanks from .+ to /,' Flanks to ').replace(/place the Clash Markers: /,'set the Clash order: ').replace(/, then /g,', ').replace(/\bThe (North Reach|Crossroads|South Weald)\b/g,'$1')};window.tbOne=one;
// a strip line is at most 8 words (owner rule): faction names go short, then the line is cut at its last clause or preposition (never an ellipsis); the Log keeps the full sentence
const eight=(t,N)=>{N=N||8;t=String(t||'').trim().replace(/ face-up next to /,' to ').replace(/ \(tokens?: \d+\)/,'');const wc=x=>x.replace(/[^a-zA-Z0-9'\u2019]+/g,' ').trim().split(' ').filter(Boolean).length;
  try{G.pl.forEach((p,s)=>{const f=DD.FNAME&&DD.FNAME[p.fac];if(f&&t.indexOf(f)>=0)t=t.split(f).join(sideName(s))})}catch(e){}
  if(wc(t)<=N)return t;t=t.replace(/ from the Great Road/,'').replace(/ the Tactic /,' Tactic ').replace(/\s*\([^()]*\)/g,'');if(wc(t)<=N)return t;
  const w=t.split(/\s+/);let k=w.length-1;while(k>3&&wc(w.slice(0,k).join(' '))>N)k--;
  for(let j=k;j>=3;j--){if(/^(to|into|from|in|on|at|with|for|and|or|then|while|but|so|because|after|before|of|by)$/i.test(w[j])||/[.!?,;:]$/.test(w[j-1]))return w.slice(0,j).join(' ').replace(/[,;:]$/,'')+(/[.!?]$/.test(w[j-1])?'':'.')}
  while(k>3&&/^(this|the|a|an|your|their|its|to|of|in|on|at|with|from|and|or)$/i.test(w[k-1]))k--;
  return w.slice(0,k).join(' ').replace(/[,;:]$/,'')+'.'};window.tbEight=eight;
// the chip already names the seat: the line starts with what happened
const noName=(t,s)=>{if(s==null||s<0)return t;const f=DD.FNAME&&DD.FNAME[G.pl[s].fac];const n=[s===vs()?'You':sideName(s),f,shortName(s),G.pl[s].name].find(x=>x&&t.indexOf(x+' ')===0);if(!n||t.indexOf(n+' and ')===0)return t;t=t.slice(n.length+1);return /^[+\u2212]/.test(t)?t.replace(/^([+\u2212]\d+):/,'$1 Influence:'):t.charAt(0).toUpperCase()+t.slice(1)};   // a step is told in its first sentence (the log has the rest)
const bidsLine=e=>{const me=vs(),b=e.bids.slice().sort((x,y)=>y.str-x.str||e.order.indexOf(x.seat)-e.order.indexOf(y.seat)),n=x=>x.seat===me?'you':sideName(x.seat),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);if(!b.length)return 'Nobody bid.';
  const bn=bidNote();if(bn)return bn.why+': your '+bn.pr+' is '+bn.v+'. '+cap(n(b[0]))+' first.';
  return cap(n(b[0]))+(b[0].seat===me?' pick':' picks')+' first with '+b[0].str+'.'};
function cardMsg(c){try{if(c.kind==='news'&&c.items&&c.items.length){if(c.items.every(infK)){const il=infLine(c.items);if(il)return {t:eight(noName(il,c.items[0].s)),s:c.items[0].s}}
    const s0=c.items[0].s;const it=c.items.slice(0,1).map(x=>capWhole(x)||eight(noName(infK(x)?(infLine([x])||one(plain(x.text))):one(plain(x.text)),x.s))).join(' ');return {t:it,s:c.items[0].s}}
  if(c.kind==='event'){const e=c.ev;if(e.t==='bids')return {t:c.done?bidsLine(e):'Bids flip. The highest bid picks first.',s:null};if(e.t==='clash')return {t:UI._clashLine||('Fight for '+REG[e.r].replace(/^The /,'')+'. Highest total wins.'),s:null};if(e.t==='summary')return {t:e.last?'The last round is over.':'Round '+e.round+' is over.'+(vs()>=0&&G.pl[vs()].supp.l?' Sent Supporters are lost.':''),s:null}}}catch(x){}
  return {t:'Tap anywhere to go on.',s:null}}
// one line per game word, shown when the word is tapped (the first time it appears in a game)
const JARGON={clash:['Clash','The fight in one region. Highest total Strength wins.'],herald:['Herald','Your envoy. Win its region to score its location, plus 1.'],
  govern:['Govern','An Autumn action: move a card with votes into a Council.'],council:['Council','Three Councils give a lasting bonus for the votes there.'],
  favour:['Favour','A disc from the Meadow. It unlocks your faction\u2019s power.'],
  lore:['Lore','A second currency from Journey. It buys your faction\u2019s Site of Power cards.'],journey:['Journey','An Autumn action: send a hand card away to gain its Lore.'],
  pledges:['Bond','A Council. Cards Governed there bring your spent Supporters back.'],tactic:['Tactics','Your faction\u2019s special powers, mostly one use each.'],
  active:['Active','A card of yours that is face up on the map this round.']};
const JRE=/\b(Clash(?:es)?|Heralds?|Govern|Councils?|Lore|Journey|Bond|Tactics?|Active|(?:Kingdom\u2019s |Kingdom's )?Favour)\b/g;
function jkey(w){w=w.toLowerCase();if(w==='bond')return 'pledges';for(const k of ['clash','herald','govern','council','lore','journey','pledges','tactic','active'])if(w.indexOf(k)===0)return k;return 'favour'}
function jargon(h){UI._jg=UI._jg||{};if(UI._jgG!==G){UI._jgG=G;UI._jg={}}const used={};
  return h.replace(JRE,w=>{const k=jkey(w);if(used[k]||(UI._jg[k]&&UI._jg[k]!==UI._jgKey))return w;used[k]=1;if(!UI._jg[k])UI._jg[k]=UI._jgKey;return '<button type="button" class="tbt-term" data-tbterm="'+k+'">'+w+'</button>'})}
function showTerm(k){const j=JARGON[k],el=document.getElementById('gdef');if(!j||!el)return;el.innerHTML='<p><b>'+esc2(j[0])+'</b>: '+esc2(j[1])+'</p><button class="pp-x" data-a="gclose" aria-label="Close">'+(typeof ico==='function'?ico('x'):'x')+'</button>';el.hidden=false;el.setAttribute('role','dialog');try{sfx('tap')}catch(x){}}
window.tbPaint=paint;
(function(){const o=openPop;openPop=function(){UI._popRival=!!(G&&G.q&&viewSeatForQ()==null);const r=o.apply(this,arguments);
  // the zoomed card face is a picture: its printed words repeat the readable text beside it (name, effect, suit), so the face is decoration
  return r}})();
(function(){const mark=()=>{try{document.querySelectorAll('#ppop .pp-card,#ppop [data-kc]').forEach(e=>{if(!e.hasAttribute('data-fa-skip')){e.setAttribute('data-fa-skip','');e.setAttribute('aria-hidden','true')}})}catch(x){}};
  const go=()=>{const pp=document.getElementById('ppop');if(!pp){setTimeout(go,200);return}new MutationObserver(mark).observe(pp,{childList:true,subtree:true});mark()};go()})();window.tbVoice=voice;
(function(){const o=renderAll;renderAll=function(){const r=o.apply(this,arguments);try{paint()}catch(e){console.error('tbturn '+e.message)}try{if(window.tbCoachCheck)window.tbCoachCheck()}catch(e){}return r}})();
// ---- the rival's step is announced in one plain caption, then held ~1.3 s so it can be read (tap the strip to skip)
(function(){const o=aiStep;aiStep=function(w){const s=w.ai[0],l0=G.logN;const r=o.apply(this,arguments);
  try{let t=null;for(let i=G.log.length-1;i>=0&&G.log[i].i>l0;i--){if(G.log[i].s===s||G.log[i].s==null||G.log[i].s===undefined){t=G.log[i].t;break}}
    if(!t&&UI.nowT&&UI.nowT.at===G.logN)t=UI.nowT.t;if(!t&&G.log.length&&G.logN>l0)t=G.log[G.log.length-1].t;
    if(t){t=plain(t);if(/ bids /.test(t)&&G.q&&(G.q.kind==='bid'||G.q.kind==='bidRes'))t=t.replace(/ bids .*$/,' bids in secret.');const w2=t.split(/\s+/);UI._tbCap={s,t};UI._tbCapT=Date.now();const hm=readMs(t);UI._tbHold=0;
      if(viewSeatForQ()!=null||UI.evq&&UI.evq.some(x=>x.t==='news'||x.t==='event')){UI._tbHold=0}else paint();   // your own decision is open, or a news card follows: no caption hold   // a news card follows: it carries the message (one message at a time)
      if(window.ANIM)setTimeout(()=>{if(UI._tbHold&&UI._tbHold<=Date.now()){UI._tbHold=0;paint()}},hm+50)}}catch(e){}
  return r}})();
// ---- tutorial: story text replaces the plain lines; a chapter beat opens each chapter; the guide reacts after each action
(function(){const o=tutSteps;tutSteps=function(){const L=o.apply(this,arguments);const T=(ST().tut)||{};
  for(const s of L){const t=T[s.id];if(t&&t.say)s.say=t.say}return L}})();
let lastId=null;
setInterval(()=>{try{if(typeof GXT==='undefined')return;const st=GXT.active()?GXT.state():null;
  if(!st||!st.active){if(lastId!==null){lastId=null;clearVoice();paint()}return}
  const id=st.id;if(id===lastId)return;const prev=lastId;lastId=id;
  const S=ST(),g=S.guide||'ysolde',T=(S.tut||{}),chs=S.chapters||[];
  if(prev&&T[prev]&&T[prev].react)voice(g,T[prev].react,2200,'react');
  const ci=chs.findIndex(c=>c.at===id);
  if(ci>0&&chs[ci-1].pay)voice(g,chs[ci-1].pay,2200,'pay');
  if(ci>=0)voice(g,'Chapter '+(ci+1)+', '+chs[ci].title+'. '+chs[ci].open,3200,'open');
  if(id==='end'&&T.end&&T.end.react)voice(g,typeof T.end.react==='function'?T.end.react():T.end.react,4200,'end');
}catch(e){}},120);
// the result line comes from the ONE source of truth the result panel uses (G.over.winner / G.over.ranking): it can never name a different winner
function resultLine(){const Q=ST().quick||{};const o=G&&G.over;if(!o)return '';const me=vs(),w=o.winner;const top=G.pl[w].inf;
  const tied=G.pl.some((p,s)=>s!==w&&p.inf===top);if(w===me)return tied?Q.tie||Q.win:Q.win;
  return String(Q.lose||'').replace('{W}',G.sim&&w===G.sim.s?'The Bramble and its thorns':(typeof DD!=='undefined'&&DD.FNAME?DD.FNAME[G.pl[w].fac]:shortName(w)))}
window.tbResultLine=resultLine;
// ---- quick game: a one-line flavour intro; the result line in the game's voice on the result card
(function(){const o=newGame;newGame=function(mode,opt){const r=o.apply(this,arguments);
  try{clearVoice();if(mode==='first')firstCard();else if(mode!=='tutorial'&&!(UI.camp)&&!(UI.cfg&&UI.cfg.tutorial)&&UI.mode==='me'&&window.ANIM&&!NET.on)showGoal()}catch(e){}return r}})();
(function(){const o=renderCard;renderCard=function(){const r=o.apply(this,arguments);
  try{const c=UI.card,pc=document.getElementById('pc');if(c&&c.kind==='over'&&pc&&!pc.querySelector('.tbq')&&!(UI.camp)){const t=resultLine();const sc=pc.querySelector('.cd-sc');if(t&&sc){const p=document.createElement('p');p.className='tbq';p.style.cssText='font:700 16px/1.3 "TB Body","EB Garamond",Georgia,serif;margin:6px 0 10px;color:inherit';p.textContent=t;sc.insertBefore(p,sc.firstChild)}}}catch(e){}
  return r}})();

// ---- coached first game (replaces the forced tap steps): real game, free moves, the guide speaks when a rule first matters
window.TBCOACH={seen:[]};
const coachOn=()=>!!(UI.cfg&&UI.cfg.tutorial&&UI.coachOn&&G&&UI.started);
function say(id,force){const C=(ST().coach)||{};let t=C[id];if(typeof t==='function')t=t();if(!t)return;if(!force&&TBCOACH.seen.indexOf(id)>=0)return;if(TBCOACH.seen.indexOf(id)<0)TBCOACH.seen.push(id);
  if(vq.length>1)vq.splice(0,vq.length-1);voice(ST().guide||'ysolde',t,0,'coach')}
window.tbCoachSay=say;
let lastSig='';
function coachCheck(){try{if(!coachOn())return;if(G.over){if(!UI._tbEnd)tbEnd();return}
  const c=UI.card;let sig='';
  if(c&&c.kind==='event'){sig='ev'+c.ev.t+(c.ev.r!=null?c.ev.r:'');if(c.ev.t==='bids'&&!(c.rank&&c.revN>=c.rank.length))return}
  else if(c&&c.kind==='news'&&c.big&&c.items&&c.items.some(infK))sig='news'
  else if(!c&&G.q&&viewSeatForQ()!=null){const k=G.q.kind;sig='q'+k+(G.q.t==='menu'?menuPhase(G.q):'')}
  if(!sig||sig===lastSig)return;lastSig=sig;
  if(sig==='qbid'){if(document.getElementById('tbgoal')){lastSig='';return}say('bid')}
  else if(sig==='evbids')say('bids',true);
  else if(sig==='qbidRes')say('kc');
  else if(sig==='qherald')say('herald');
  else if(sig==='qplace')say('place');
  else if(/^qmenu/.test(sig)&&/Spring/.test(sig))say('supp');
  else if(sig==='qclashOrder')say('order');
  else if(/^evclash/.test(sig))say('clash',true);
  else if(sig==='qlocation')say('claim');
  else if(sig==='news')say('score',true);
  else if(sig==='evsummary')say('round');
}catch(e){}}
setInterval(coachCheck,220);
// a menu, the chapter map or a story scene on top: the strip (and any coach line) is hidden, never shown under it
setInterval(()=>{try{const e=el&&el.isConnected?el:null;if(!e)return;const c=covered();if(c&&!e.hidden)e.hidden=true;else if(!c&&e.hidden&&G&&UI.started)paint()}catch(x){}},250);window.tbCoachCheck=coachCheck;
function tbEnd(){UI._tbEnd=1;if(TBCOACH.seen.indexOf('round')<0)TBCOACH.seen.push('round');try{GXT.markDone('thornbound')}catch(e){}
  const C=(ST().coach)||{};let over='';try{over=overHTML()}catch(e){}
  const box=document.createElement('div');box.id='tbcend';box.style.cssText='position:fixed;inset:0;z-index:9999;background:#140c1a;color:#f6ecd2;overflow:auto;padding:16px;font:600 16px/1.35 "EB Garamond",Georgia,serif';
  const first=window.CAMPAIGN&&window.CAMPAIGN.chapters&&window.CAMPAIGN.chapters[0];
  box.innerHTML='<div style="max-width:560px;margin:0 auto"><h2 style="font:700 22px Cinzel,Georgia,serif;color:#f0c860;margin:0 0 8px">'+esc2(cast(ST().guide).name)+': you know the road</h2><p>'+esc2(resultLine())+'</p>'+'<p>'+esc2(C.round||'')+'</p>'+over+
   '<h3 style="color:#f0c860">Things you will meet later</h3><ul>'+(C.later||[]).map(x=>'<li>'+esc2(x)+'</li>').join('')+'</ul><p style="display:flex;gap:10px;flex-wrap:wrap">'+(first?'<button class="btn pri" data-e="chapter" style="min-height:48px;padding:0 18px;font:700 16px inherit">Start the journey</button>':'')+'<button class="btn" data-e="menu" style="min-height:48px;padding:0 18px;font:700 16px inherit">Back to the menu</button></p></div>';
  document.body.appendChild(box);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;box.remove();tutLeave();UI.coachOn=0;if(b.dataset.e==='chapter'&&first&&typeof GXC!=='undefined'){showStart();GXC.play(first.id)}else{UI.sv='setup';UI.cfgOpen=false;showStart();renderStart()}})}
// start of the coached game (called by tutStart in ui12.js)
window.tbCoachStart=function(o){const pro=!!(o&&o.prologue);TBCOACH.seen=[];lastSig='';UI._tbEnd=0;const old=document.getElementById('tbcend');if(old)old.remove();
  try{GX.close()}catch(e){}hideStart();hideGloss();closePop(true);newGame('tutorial');UI.coachOn=1;UI.coachPro=pro;clearVoice();showGoal(true);renderAll()};
// for qa-bot: the coached game's state
window.GXCOACH={get running(){try{return coachOn()&&!G.over&&!UI._tbEnd}catch(e){return false}},get explained(){return TBCOACH.seen.slice()},get done(){try{return !!UI._tbEnd||GXT.isDone('thornbound')}catch(e){return false}}};
// ---- the Goal card: the first screen of Learn to play, the start of a quick game, and the Goal button. One sentence, three bullets; stays until tapped.
const scnOn=()=>{try{return /[?&]scn=/.test(location.search)}catch(e){return false}};
function showGoal(first,asked){if(document.getElementById('tbgoal'))return;if(!asked&&scnOn())return;const g=ST().goalCard||{};const b=document.createElement('div');b.id='tbgoal';
  b.innerHTML='<div class="gc" role="dialog" aria-modal="true" aria-label="'+(first?'Learn to play: the goal':'The goal')+'"><h2 class="win">'+esc2(g.win||'')+'</h2><ul>'+(g.how||[]).map(x=>'<li><b aria-hidden="true"></b>'+esc2(x)+'</li>').join('')+'</ul><button type="button">'+(first?'Let’s play':'Got it')+'</button></div>';
  const side=UI.desk&&document.querySelector('.gx-main');   // on a PC the card lies beside the board, never over it
  if(side){b.className='side';b.firstChild.removeAttribute('aria-modal')}
  clearVoice();TBCOACH.seen=TBCOACH.seen.filter(x=>x!=='bid');(side||document.body).appendChild(b);const bt=b.querySelector('button');try{bt.focus({preventScroll:true})}catch(e){}
  const close=()=>{if(!b.isConnected)return;b.remove();document.removeEventListener('keydown',kd,true);lastSig='';try{coachCheck()}catch(e){}try{paint()}catch(e){}};
  const kd=e=>{if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();close()}};document.addEventListener('keydown',kd,true);
  b.addEventListener('click',e=>{if(e.target===b||e.target.closest('button'))close()})}
window.tbShowGoal=showGoal;
// the same card with other words (the first game's window between two rounds): head, points, button, second button
window.tbCard=function(head,li,ok,alt,onAlt){const old=document.getElementById('tbgoal');if(old)old.remove();const b=document.createElement('div');b.id='tbgoal';
  b.innerHTML='<div class="gc" role="dialog" aria-modal="true" aria-label="'+esc2(head)+'"><h2 class="win">'+esc2(head)+'</h2><ul>'+li.map(x=>'<li><b aria-hidden="true"></b>'+esc2(x)+'</li>').join('')+'</ul><button type="button">'+esc2(ok)+'</button>'+(alt?'<button type="button" class="alt" data-alt>'+esc2(alt)+'</button>':'')+'</div>';
  document.body.appendChild(b);try{b.querySelector('button').focus({preventScroll:true})}catch(e){}b.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;b.remove();if(t.hasAttribute('data-alt'))onAlt();try{renderAll();pump()}catch(x){}})};
// a new round of the first game opens its window before anything else happens
(function(){const o=pump;pump=function(){try{if(G&&UI.started&&!UI.card&&!UI.replay&&!UI.evq.some(e=>e.t==='event')){firstCard();xIntro()}}catch(e){}return o.apply(this,arguments)}})();
(function(){const o=humanMove;humanMove=function(){const g=document.getElementById('tbgoal'),r=o.apply(this,arguments);if(r&&g)g.remove();return r}})();   // your first move puts the Goal card away
// ---- every message rests for its read time, then the next one starts; a tap hurries it. Menu > Rival's moves > Wait for my tap holds a rival's step (holdRival)
(function(){const o=showNews;showNews=function(first){const r=o.apply(this,arguments);const c=UI.card;
  if(window.ANIM&&c&&c.kind==='news'&&!holdRival(c))setTimeout(()=>{if(UI.card!==c)return;const tx=cardMsg(c).t;
    clearTimeout(UI._nt);UI._nt=setTimeout(()=>{if(UI.card===c&&!(typeof tutHold==='function'&&tutHold(c))){UI.card=null;pump()}},readMs(tx))},0);return r}})();
// the table-edge hint: a small "Tap to go on" under the board felt while a rival's step waits for the player (pointer-events off, so the tap reaches the board)
(function(){let h=null;const css=document.createElement('style');css.textContent='#tbgo-hint{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);z-index:4;pointer-events:none;padding:2px 10px;border-radius:10px;background:rgba(42,23,18,.82);color:#f6ecd2;font:700 13px/1.3 "EB Garamond",Georgia,serif;white-space:nowrap}#tbgo-hint[hidden]{display:none}';document.head.appendChild(css);
  window.tbEdgeHint=function(){try{const bd=document.getElementById('board');if(!bd)return;const c=UI.card,want=!!(G&&UI.started&&!G.over&&holdRival(c)&&!(typeof tutHold==='function'&&tutHold(c))&&!covered());
    if(!want){if(h)h.hidden=true;return}
    if(!h||!h.isConnected){h=document.createElement('div');h.id='tbgo-hint';h.setAttribute('data-fa-skip','');h.setAttribute('aria-hidden','true');h.textContent='Tap to go on';bd.appendChild(h)}
    h.hidden=false}catch(e){}}})();
(function(){const o=renderAll;renderAll=function(){const r=o.apply(this,arguments);try{if(window.tbEdgeHint)window.tbEdgeHint()}catch(e){}return r}})();
// a tap anywhere on the table goes on from a rival's step (the step stays until then). Controls keep their own job: buttons, the Skip button and the panels are left alone.
document.addEventListener('pointerdown',e=>{try{const c=UI.card;if(!G||!UI.started||!c||!holdRival(c))return;if(typeof tutHold==='function'&&tutHold(c))return;
  const tg=e.target;if(!tg||!tg.closest)return;
  // the table areas are already handled by the board's own tap rule (ui10.js), so this one only covers what is left: the rest of the page, outside the controls
  if(tg.closest('#board,.gx-bar #barstat,#rivals,#tbturn,#main,#handw,#cstrip,#spots,#mapbox,.gx-main'))return;
  if(tg.closest('#ppop,.gx-drawer,#start,#netbox,#tbgoal,#tbcend,.gxh-bub,.gxt-top,.gxt-end,button,[data-a],a,input,select,textarea,label'))return;
  if(bfSkip()){UI._nc=1;tapRing(e.clientX,e.clientY)}}catch(x){}},true);
(function(){const o=bfAuto;bfAuto=function(c,ms){if(window.ANIM&&c&&c.ev&&/^(clash|summary|bids)$/.test(c.ev.t)){const tx=cardMsg(c).t;
    ms=Math.max(ms,readMs(tx)*(typeof spd==='function'?spd():1))}return o.call(this,c,ms)}})();
// ---- the rival's next step waits until its caption has been read (tap the strip to go on)
(function(){const o=pump;pump=function(){try{if(document.querySelector('#tbgoal:not(.side)')&&G&&UI.started&&viewSeatForQ()==null){clearTimeout(_pumpT);_pumpT=setTimeout(pump,250);return}if(window.ANIM&&G&&UI.started&&!UI.card&&UI._tbHold&&UI._tbHold>Date.now()&&viewSeatForQ()==null&&!(typeof NET!=='undefined'&&NET.on)){clearTimeout(_pumpT);if(UI._tbHeldAt!==UI._tbHold){UI._tbHeldAt=UI._tbHold;try{renderAll()}catch(x){}}_pumpT=setTimeout(pump,Math.max(30,UI._tbHold-Date.now()+30));return}}catch(e){}return o.apply(this,arguments)}})();
// ---- the header status stays steady: it names whose turn it is, never the rival's play-by-play (that is on the board)
(function(){const o=statusText;statusText=function(){const t=o.apply(this,arguments);try{if(G&&!G.over&&innerWidth<700&&UI.started)return {text:'Round '+shownRound()+' of '+G.rounds,seat:-1}}catch(e){}try{const c=UI.card;if(G&&!G.over&&c&&(c.kind==='news'||c.kind==='event'))return {text:'Round '+shownRound()+' of '+G.rounds,seat:-1};if(G&&!G.over&&!c&&G.q&&viewSeatForQ()==null){const w=whoActs();if(w.ai&&w.ai.length)return {text:poss(shortName(w.ai[0]))+' turn',seat:w.ai[0]}}}catch(e){}return t}})();
(function(){const o=renderBar;renderBar=function(){const r=o.apply(this,arguments);try{const b=document.getElementById('barstat');if(b)b.setAttribute('data-fa-skip','')}catch(e){}return r}})();
// ---- Learn to play is the coached free-play game (no spotlight steps): report it to the shared tutor API as a running tutor whose steps are done
(function(){if(typeof GXT==='undefined')return;const run=()=>{try{return coachOn()&&!G.over&&!UI._tbEnd}catch(e){return false}};
  const r=GXT.running,st=GXT.state;GXT.running=function(){return r.apply(GXT,arguments)||run()};
  GXT.state=function(){if(!r.call(GXT)&&run())return {active:false,phase:'end',coach:true};return st.apply(GXT,arguments)}})();
// ---- leaving Learn for the main menu ends the coached game (nothing keeps playing under the title); any real game clears the coach
(function(){const o=showStart;showStart=function(){try{if(coachOn()||UI.coachOn){UI.coachOn=0;clearVoice();const c=document.getElementById('tbcend');if(c)c.remove();if(UI.cfg&&UI.cfg.tutorial){tutLeave();UI.card=null}}}catch(e){}return o.apply(this,arguments)}})();
(function(){const o=newGame;newGame=function(mode){if(mode!=='tutorial'){try{UI.coachOn=0;clearVoice();const c=document.getElementById('tbcend');if(c)c.remove()}catch(e){}}return o.apply(this,arguments)}})();
// ---- a news card carries the round it happened in (the header and the board's round marker show that one round)
(function(){const o=newsItem;newsItem=function(e){const it=o.apply(this,arguments);try{if(it&&e&&e.r)it.round=e.r}catch(x){}return it}})();
// ---- "Watch the board. Tap to go on": one tap goes on at once, also while the tutorial waits between steps (its wait layer eats every tap)
(function(){const go=e=>{try{if(!G||!UI.started)return;const c=UI.card;if(!c||c.kind==='pass'||c.kind==='tip')return;
  if(typeof GXT==='undefined'||!GXT.active())return;const st=GXT.state();if(!st||st.phase==='show')return;   // a shown step has its own Next / spotlight
  if(typeof tutHold==='function'&&tutHold(c))return;if(e.target.closest&&e.target.closest('.gxt-skip,[data-gxt-skip],.tbt-skip'))return;
  if(bfSkip()){e.preventDefault();e.stopPropagation();try{paint()}catch(x){}}}catch(x){}};
  document.addEventListener('pointerdown',go,true)})();
// the tutorial can start holding a message that is already on screen: keep the strip's words true (repaints only when they change)
window.tbStripPaint=()=>{try{paint()}catch(x){}};setInterval(()=>{try{if(G&&UI.started&&UI.card&&typeof GXT!=='undefined'&&GXT.active())paint()}catch(x){}},200);
})();
// does the strip's line hide any of its text? (judged by the text's own boxes: a glossary term's 44 px tap area may overhang on purpose)
window.tbLineOver=function(ln){try{const L=ln.getBoundingClientRect(),w=document.createTreeWalker(ln,NodeFilter.SHOW_TEXT,null),rg=document.createRange();let n;
  while((n=w.nextNode())){if(!/\S/.test(n.nodeValue))continue;rg.selectNodeContents(n);for(const r of rg.getClientRects())if(r.width&&(r.bottom>L.bottom+1||r.top<L.top-1))return true}return false}catch(e){return ln.scrollHeight>ln.clientHeight+1}};
// ---- tap guard (R64): a fast second tap must not fall through to the panel under an overlay that just closed.
// For 450 ms after a tap closes any overlay (Goal card, message card, pop-up, glossary, a modal, or a hint bubble), a tap near that same spot
// (a double-tap) is swallowed. Taps elsewhere on the screen still work at once. A tap on a tutorial's dim cell is never swallowed: the cell already
// eats it and answers with a shake and a hint (F15).
(function(){const MS=450,R=40,D=document,OV='#tbgoal,[aria-modal="true"],.gx-goal,.gxh-bub,#pc,#ppop,#gdef,#start';let until=0,at=null,down={t:-1e9,x:0,y:0};
  const gone=e=>!e.isConnected||e.hidden||(e.closest&&e.closest('[hidden]'))||(e.classList&&e.classList.contains('gxh-bub')&&!e.classList.contains('on'));
  const arm=()=>{const now=performance.now();if(now-down.t>600)return;until=now+MS;at={x:down.x,y:down.y}};
  let eaten=0;window.TBTAPGUARD={get eaten(){return eaten},get until(){return until},get at(){return at},arm,ms:MS,radius:R,get on(){return performance.now()<until}};
  const pt=e=>{const t=e.changedTouches&&e.changedTouches[0]||e.touches&&e.touches[0]||e;return {x:t.clientX,y:t.clientY}};
  // decided once per gesture, at its pointerdown: only a NEW tap that starts inside the window near the closing tap is swallowed (all of its events);
  // the rest of the tap that closed the overlay is never touched
  let gest=false;const kill=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();e.stopPropagation()};
  window.addEventListener('pointerdown',e=>{if(e.isTrusted===false)return;const q=pt(e),now=performance.now();
    gest=!!(at&&now<until&&q.x!=null&&Math.hypot(q.x-at.x,q.y-at.y)<=R)&&!(e.target&&e.target.closest&&e.target.closest('.gxt-cell'));if(gest){eaten++;kill(e);return}down={t:now,x:q.x,y:q.y}},{capture:true,passive:false});
  for(const t of ['pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick'])window.addEventListener(t,e=>{if(gest&&e.isTrusted!==false)kill(e)},{capture:true,passive:false});
  // a tap inside an overlay that closes it (checked right after the tap's own handlers ran)
  window.addEventListener('click',e=>{const o=e.target&&e.target.closest&&e.target.closest(OV);if(!o)return;setTimeout(()=>{if(gone(o))arm()},0)},true);
  // overlays closed from code during a tap (removed modal cards or hint bubbles (gx-help removes them at the tap's pointerdown), a bubble losing its 'on' class, or the message/pop-up panels getting hidden)
  const OVR='#tbgoal,[aria-modal="true"],.gx-goal,.gxh-bub';const isOv=n=>n.nodeType===1&&n.matches&&(n.matches(OVR)||!!n.querySelector(OVR));
  // (armed on the next task: gx-help removes its bubble in its own pointerdown listener, and this observer can run before ours has recorded the tap)
  const armSoon=()=>setTimeout(arm,0);
  const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList'){for(const n of m.removedNodes)if(isOv(n)){armSoon();return}}
    else if(m.type==='attributes'&&m.attributeName==='class'){const t=m.target;if(t.classList&&t.classList.contains('gxh-bub')&&!t.classList.contains('on')&&/(^|\s)on(\s|$)/.test(m.oldValue||'')){armSoon();return}}
    else if(m.type==='attributes'&&m.target.hidden&&m.oldValue===null&&/^(pc|ppop|gdef|start)$/.test(m.target.id)){armSoon();return}}});
  const go=()=>mo.observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class'],attributeOldValue:true});
  if(D.body)go();else D.addEventListener('DOMContentLoaded',go)})();

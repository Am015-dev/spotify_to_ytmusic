// ===================== playable.js: a turn you can follow, one thing at a time =====================
// One always-visible line (#say): whose turn it is and what to do, or a caption. A crewmate plays in steps, each with its caption: thinking,
// pointing (the wire is ringed, the number flies to it), result ("Match! Your 4 and Teal's 4 are cut.", both wires ringed). A tap ends a step.
const PL={pt:0};
const plSeat=()=>{const v=UI.V;return v&&v.seat>=0?v.seat:-1};
const plEsc=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// job 25: no number is spoken, the crew shows it with its hands
const signs=()=>!!G&&(hasRule(G.mission,'speech')||{}).what==='numbers';
// "Amber" (the viewer) becomes "you"/"your": the log is written for everyone, the caption for the person holding the phone
function plain(t){const me=plSeat();t=String(t||'');
  t=t.replace(/All four (\S+)s are cut: validation token \S+ goes on the track\./,'All $1s are done.').replace(/solo-cuts 2 × (\S+)\./,'cuts both $1s alone.').replace(/solo-cuts 4 × (\S+)\./,'cuts all four $1s alone.')
    .replace(/(\d+) wires of (\w+)\b/g,"$1 of $2's wires").replace(/a wire of (\w+)\b/g,"one of $1's wires").replace(/says "([^"]+)"/,(signs()?'signs':'says')+' $1');
  if(me<0)return t;const n=plEsc(nm(me));
  return t.replace(new RegExp("one of "+n+"'s wires",'g'),'one of your wires').replace(new RegExp("of "+n+"'s wires",'g'),'of your wires')
    .replace(new RegExp('^'+n+' (points|cuts|uses)','g'),(m,a)=>'You '+({points:'point',cuts:'cut',uses:'use'})[a]).replace(new RegExp('(; |, )'+n+' cuts','g'),'$1you cut')
    .replace(/^You point(.*) and (say|sign)s/,'You point$1 and $2').replace(new RegExp('^'+n+"'s",'g'),'Your').replace(new RegExp(n+"'s",'g'),'your').replace(new RegExp('\\b'+n+'\\b','g'),'you')}
// ---------- reading time: every step of the crew stays on show long enough to read; a tap on the table ends the step on show ----------
function plLines(n0){const out=[];for(const e of G.log){if(e.i<=n0)break;if(e.c!=='turn'&&!/opening token|fuse is lit/i.test(e.t))out.unshift(e)}return out}   // the log lines a move just wrote (coach.js)
function plRead(t){const w=String(t||'').trim().split(/\s+/).filter(Boolean).length;return Math.min(4000,Math.max(2200,1000+w*220))/(UI.speed||1)}
function plTick(ms){try{if(navigator.vibrate)navigator.vibrate(ms||12)}catch(e){}}
function plWait(){if(!ANIM||!TBL.sayT)return;UI.aiNotBefore=Math.max(UI.aiNotBefore||0,TBL.sayT);clearTimeout(PL.rt);PL.rt=setTimeout(()=>{try{if(Date.now()>=TBL.sayT)refresh()}catch(e){}},TBL.sayT-Date.now()+40);
  if(UI.aiT){clearTimeout(UI.aiT);UI.aiT=null;schedule()}}
function plSkip(){if(!TBL.sayT||Date.now()>=TBL.sayT)return false;TBL.sayT=0;UI.aiNotBefore=0;
  const s=decider();if(s>=0&&isHuman(s)){setSay(sayText(UI.V));return true}   // your own turn: the tap goes on to the wire
  if(UI.aiT){clearTimeout(UI.aiT);UI.aiT=null}try{refresh();schedule()}catch(e){}return true}
// a short vibrate tick when you pick up or drop a piece (phones that support it)
(function(){if(typeof sfx!=='function')return;const o=sfx;sfx=function(k){try{if(k==='select'||k==='click')plTick(k==='select'?8:14)}catch(e){}return o.apply(this,arguments)}})();
function plCut(){return G?wires(x=>x.cut):0}
// ---------- captions: what a crewmate is about to do (announce) and what came of it, in words (from the log lines just written) ----------
const plOf=(n)=>/^your$/i.test(n)?'Your':n+"'s";
// what a sweep brought out, in words; it stays on the line for the rest of the turn
function plSweep(){const a=G.ann.filter(x=>x.k==='sweep'&&x.turn===G.turn).pop();if(!a)return '';const by=new Map();for(const r of a.res){const o=ownerOf(r.st);(by.get(o)||by.set(o,[]).get(o)).push(r)}
  return `Who holds a ${a.v}? `+[...by].map(([o,rs])=>{const y=rs.filter(r=>r.yes),me=o===plSeat();return (me?'You':nm(o))+(!y.length?' no':' yes'+(rs.length>1?` (stand ${y.map(r=>seatStands(o).indexOf(r.st)+1).join(' and ')})`:''))}).join(', ')+'.'}
function plWords(L){if(L.some(t=>/^Sweep for/.test(t))){const s=plSweep();if(s)return s}const res=L.some(t=>/^(Hit|Miss)/.test(t));let out=L.filter(t=>!(res&&/ points? at /.test(t))).map(plain).map(t=>t
    .replace(/^Hit! (\w+)(?:'s)? wire is (\S+); (\w+) cuts? a matching \S+ too\./,(m,a,v,b)=>`Match! ${plOf(a)} ${v} and ${/^you$/i.test(b)?'your':b+"'s"} ${v} are cut.`)
    .replace(/^Miss: none of those is ([^.]+)\./,'Miss! That wire is not $1.').replace(/^The fuse burns (\d+) steps?.*$/,(m,n)=>`The fuse burns ${n} step${n>1?'s':''}.`)
    .replace(/^The fuse turns back .*$/,'The fuse grows back a step.'));
  let t=out.slice(0,2).join(' ');if(t.length>96)t=out[0];return t}
const plA=v=>(/^8|^11/.test(String(v))?'an ':'a ')+v;
// why a shown wire helps: the stand is sorted, so it bounds its neighbours (the side it tells more about)
function plShown(w,k){if(k.t==='y'||k.v==='Y')return 'a yellow wire: only a yellow matches it.';const st=G.st.find(s=>s.w.includes(w)),i=st.w.indexOf(w),n=st.w.length,max=MISSIONS[G.mission].blue||12;
  const left=i>0&&(i===n-1||k.v<=max+1-k.v);return `${plA(k.v)}: wires ${left?'left':'right'} of it are ${k.v} or ${left?'lower':'higher'}.`}
function plResult(log,newTok,kind){if(crUp()&&!UI.crIn)return crResult(log,newTok,kind);if(G&&G.over)TBL.sayT=0;if(!G||UI.tut||G.over||(typeof NET!=='undefined'&&NET.on&&!UI.V))return;
  const L=log.filter(l=>l.c!=='turn'&&!/fuse is lit|^Job /.test(l.t)).map(l=>l.t);if(!L.length)return;let t='';
  const op=L.map(x=>/^(\w+) places? an opening token\.$/.exec(x)).find(Boolean);
  if(op){const w=newTok.map(u=>{for(const s of G.st)for(const x of s.w)if(x.u===u)return x}).find(Boolean);const k=w&&w.tok[w.tok.length-1];const you=plain(op[1])==='you';
    t=k&&(k.t==='n'||k.t==='y')?`${you?'You show':op[1]+' shows'} ${plShown(w,k)}`:plain(op[0])}
  else t=plWords(L);
  // a miss tells the truth the new token shows
  const ms=kind==='miss'&&/none of those is ([^.]+)\./.exec(L.join(' '));if(ms){const b=L.map(x=>/^The fuse burns (\d+) step/.exec(x)).find(Boolean),fz=b?` The fuse burns ${b[1]==='1'?'a step':b[1]+' steps'}.`:'';
    const w=newTok.map(u=>{for(const s of G.st)for(const x of s.w)if(x.u===u)return x}).find(Boolean),k=w&&w.tok[w.tok.length-1],many=L.some(x=>/points at \d+ wires/.test(x));
    t=(k&&k.t==='n'&&!many&&G.tokFam==='num'?`Miss! That wire is ${k.v==='Y'?'yellow':plA(k.v)}, not ${/^\d/.test(ms[1])?plA(ms[1]):ms[1]}.`:`Miss! No ${ms[1]} there.`)+fz}
  if(ms&&newTok.some(u=>G.st.some(s=>s.w.some(x=>x.u===u&&x.tok.some(k=>k.t==='w')))))t=t.replace(/^Miss! No (.+?) there\./,'Miss! That is an end wire, not $1.');
  if(!t)return;t=t.replace(/end-wire/g,'end wire');t=t[0].toUpperCase()+t.slice(1);{const a=G.seats.find(q=>q.nm===L[0].split(/[ ':]/)[0]);TBL.capSeat=a?a.i:-1}TBL.cap=kind==='miss'?'bad':kind==='hit'||kind==='solo'?'good':'';setSay(t,plRead(t));plWait()}
(function(){const o=applyMove;applyMove=function(m,seat){if(!G||G.over)return o(m,seat);const c0=plCut(),d0=G.dial;const r=o(m,seat);
  try{if(r&&r.success!==false&&G){const dc=plCut()-c0;if(dc>0)plPop('+'+dc,'good');else if(G.dial!=null&&d0!=null&&G.dial<d0)plPop('Miss','bad')}}catch(e){console.error(e)}return r}})();
// ---------- the count pop: "+2" sits on the wires-cut counter while the caption tells the result ----------
function plPop(big,cls){const c=document.getElementById('strip');if(!c)return;let p=document.getElementById('spop');if(p)p.remove();p=document.createElement('div');p.id='spop';p.setAttribute('aria-hidden','true');p.setAttribute('data-help','');
  p.innerHTML='<b>'+esc(big)+'</b>';const q=document.getElementById('cutc');if(q)p.style.left=(q.offsetLeft+q.offsetWidth/2)+'px';c.appendChild(p);if(cls==='good')plTick(18);void p.offsetWidth;p.className='on '+cls;clearTimeout(PL.pt);PL.pt=setTimeout(()=>p.remove(),1600/(UI.speed||1))}
// ---------- (b) the one instruction line, in plain words ----------
(function(){const o=sayText;sayText=function(V){const t=o(V);if(!G||G.over||UI.brief||!V)return t;if(crUp()){const c=crSayText(V);if(c)return c}if(V.seat<0)return t;const me=V.seat,s=decider();if(UI.tut)return t;
  if(V.q&&V.q.who===me&&V.q.kind==='infoStd')return 'Tap one of your own wires to show it to the crew.';
  if(V.legal&&s===me&&!(V.q&&V.q.who===me)){const sel=UI.sel;
    if(sel&&sel.mode==='dual'&&!sel.tool&&!sel.two){if(sel.tg.length&&sel.v==null)return 'Now tap the number you think it has.';if(sel.v!=null&&!sel.tg.length)return 'Now tap the crew wire that matches.'}
    if(!sel&&t==='Tap a glowing wire')return plSweep()?'Your turn. '+plSweep():V.legal.solo.length?'Guess a crew wire, or cut a number only you still hold.':'Your turn: tap a crew wire you can guess.';
    if(!sel&&t==='Tap your glowing wires')return 'You hold them all: tap to cut.'}
  if(V.q&&V.q.who===me&&V.q.kind==='tickBox'&&G.ms.sheet&&G.ms.sheet.k==='dialGrid')return 'Tick a pair. Full: red burns a step, green gives one back.';
  if(V.legal&&s===me&&!UI.sel&&V.legal.other.some(m=>m.a==='cup'))return 'Tap a crew wire, or the cup to pass.';
  if(s>=0&&s!==me&&!isHuman(s)&&!G.q)return nm(s)+' is thinking… tap to skip';return t}})();
// a tap on the table ends the step on show (a caption, a crewmate's thinking or pointing) and starts the next one
document.addEventListener('pointerdown',e=>{if(!G||!UI.started||G.over||UI.brief||UI.tut||!e.target.closest||!e.target.closest('#tb')||CL.noting||e.target.closest('.plate,.eqk,.jc,.chip,#npad,#over,#cover'))return;
  if(plSkip())return;const s=decider();if(s>=0&&!isHuman(s))aiNow()},true);
// drawer text that is scrolled completely out of view is hidden (it is not visible anyway): nothing is left "under" the painted frame
function plClip(){document.querySelectorAll('.gx-drawer.open .gx-drawer-body,.gx-drawer.on .gx-drawer-body,.gx-drawer-body').forEach(body=>{const r=body.getBoundingClientRect();if(!r.height)return;
  body.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect();if(!q.height)return;const out=q.top>=r.bottom-1||q.bottom<=r.top+1;const h=e.style.visibility==='hidden';if(out&&!h)e.style.visibility='hidden';else if(!out&&h)e.style.visibility=''})})}
document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('gx-drawer-body'))plClip()},true);
setInterval(plClip,300);
// ---------- the middle of the table: the rig and the race (cut / total), in the biggest empty gap between the stands ----------
function plCenter(){const tb=document.getElementById('tb');if(!tb)return;let c=document.getElementById('midc');
  const off=()=>{if(c)c.hidden=true};if(!G||!UI.started||G.over||UI.brief)return off();
  const b=tb.getBoundingClientRect();if(!b.height)return off();
  const rows=[...tb.querySelectorAll('#crew .sg,#gear,#say,#mine,#tray.on')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>4).sort((x,y)=>x.top-y.top);
  const strip=document.getElementById('strip');let top=strip?strip.getBoundingClientRect().bottom:b.top,best=null;
  let k=0;for(const r of rows){const g=r.top-top;const w=g+(k>0&&g>=120?1000:0);if(w>(best?best.w:0))best={y:top,h:g,w};top=Math.max(top,r.bottom);k++}
  let side=null;if(!best||best.h<120){best=null;const cr=[...tb.querySelectorAll('#crew .sg')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>4).sort((x,y)=>x.left-y.left);
    for(let i=1;i<cr.length;i++){const p=cr[i-1],q=cr[i];if(Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)<20)continue;const w=q.left-p.right;if(w>=200&&(!side||w>side.w))side={x:p.right,w,y:Math.max(p.top,q.top),h:Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)}}
    if(!side)return off()}
  if(side){const h=Math.min(side.h,side.w*.42,180),tot=wires(),cut=plCut();
    if(!c){c=document.createElement('div');c.id='midc';c.setAttribute('aria-hidden','true');c.innerHTML='<i></i><div><b></b><span>wires cut</span></div>';tb.appendChild(c)}
    c.hidden=false;c.style.left=(side.x-b.left+12)+'px';c.style.right=(b.right-side.x-side.w+12)+'px';c.style.top=(side.y-b.top+(side.h-h)/2)+'px';c.style.height=h+'px';c.style.setProperty('--mh',h+'px');
    const t=cut+' / '+tot;if(c.querySelector('b').textContent!==t){c.querySelector('b').textContent=t;c.classList.remove('bump');void c.offsetWidth;if(cut)c.classList.add('bump')}return}
  const h=Math.min(best.h-16,Math.max(120,b.width>900?230:170)),tot=wires(),cut=plCut();
  if(!c){c=document.createElement('div');c.id='midc';c.setAttribute('aria-hidden','true');c.innerHTML='<i></i><div><b></b><span>wires cut</span></div>';tb.appendChild(c)}
  c.hidden=false;c.style.left='0';c.style.right='0';c.style.top=(best.y-b.top+(best.h-h)/2)+'px';c.style.height=h+'px';c.style.setProperty('--mh',h+'px');
  const t=cut+' / '+tot;if(c.querySelector('b').textContent!==t){c.querySelector('b').textContent=t;c.classList.remove('bump');void c.offsetWidth;if(cut)c.classList.add('bump')}}
(function(){const o=refresh;refresh=function(){o();try{plCenter()}catch(e){console.error(e)}}})();
setInterval(()=>{try{plCenter()}catch(e){}},700);

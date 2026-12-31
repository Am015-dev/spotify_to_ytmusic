// ---------- board-first play: pick up a card, the legal targets glow, drop it there; the door kick is the big moment ----------
// Rules, engine and AI are untouched. Every drop runs exactly one move from validMoves(), the same move the card pop-up offers.
// Tap a playable card = pick it up (tap it again for its details); drag it = same, with the card under your finger.
const BF={pick:null,drag:null,eat:0,snap:null,rev:null,kicking:false,fing:null,
  motion(){if(typeof ANIM!=='undefined'&&!ANIM)return false;if(/jsdom/i.test(navigator.userAgent||'')||typeof Element==='undefined'||typeof Element.prototype.animate!=='function')return false;try{return !matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return true}}};
// where a move lands on the board: hero / fight sides / one monster / a rival / the door / the discard
function bfZone(m,me){const c=m.card!=null?cd(m.card):null;const cb=G.cb;const inMine=cb&&(cb.who===me||cb.help===me);if(c&&c.dk){const z=DKF.zone(m,me);if(z)return z}
  switch(m.act){
    case 'equip':case 'unequip':case 'use':case 'cheat':return 'hero';
    case 'arrow':return m.tgt==='p'?'fh':'ms';case 'shadow':return 'p'+m.tgt;
    case 'berserk':case 'turn':case 'flight':case 'phantom':case 'pitch':return cb?'fh':'hero';
    case 'enthrall':return 'p'+m.tgt;
    case 'trouble':case 'resurrect':return 'door';
    case 'toss':case 'drop':return 'disc';
    case 'give':return 'p'+m.tgt;
    case 'backstab':case 'steal':return m.tgt===me?'hero':'p'+m.tgt;
    case 'join':return 'ms';
    case 'bribe':return 'm'+m.tgt;
    case 'play':
      if(isB(c)||c.sp==='cheat'||c.sp==='rank')return 'hero';if(c.sp==='portal')return 'door';if(c.sp==='coward')return 'fh';if(m.tgt==='p')return 'fh';if(m.tgt==='m')return 'ms';if(c.sp==='wander')return 'ms';
      if(typeof m.tgt==='number'){if(cb&&cb.mons[m.tgt]&&(c.t==='enh'||c.t==='oneshot'||['illusion','mate','garlic'].includes(c.sp)))return 'm'+m.tgt;return m.tgt===me?'hero':'p'+m.tgt}
      return 'hero'}
  return null}
// self-harm moves (curse yourself, boost your own monster) never glow; they stay in the card's details pop-up
const bfHarm=m=>/yourself!|against yourself|helps a rival/.test(moveLabel(m));
const BFSIDE=['lift','pitch','berserk','turn','flight','toss','drop'];
function bfMoves(me,id){if(me<0||!G||G.winner)return [];return cardMoves(me,id).filter(m=>m.act!=='sell'&&!bfHarm(m)).map(m=>({m,z:bfZone(m,me)})).filter(x=>x.z&&!(x.z[0]==='p'&&+x.z.slice(1)>=G.pl.length)).sort((a,b)=>BFSIDE.includes(a.m.act)-BFSIDE.includes(b.m.act))}
function bfEls(z){const q=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length);   // only targets on screen (the readable layout hides the duplicate fight badges)
  if(z==='hero')return q('.bfbig,.mine .top,.mine .gear');if(z==='fh'){const me=viewSeat();const cb=G.cb;return q('.arena .score.hero'+(cb&&(cb.who===me||cb.help===me)?',.mine .top,.mine .gear':''))}if(z==='ms')return q('.arena .score.mons,.arena .row.mons .mon');
  if(z[0]==='m')return q(`.arena .row.mons .mon:nth-child(${+z.slice(1)+1})`);
  if(z[0]==='p')return q(`#phopps [data-opp="${z.slice(1)}"],#app .opps [data-opp="${z.slice(1)}"]`);
  if(z==='door')return q('.pile.pl,.bfdoor,.arena:not(:has(.vs))');if(z==='disc')return q('.pile.pr');return []}
// a hyphenated name counts as two words (the 8-word rule counts "Off-Key" as two)
const bfCap=(t,n)=>{const w=String(t).split(/\s+/),k=x=>x.split(/[-–—]+/).filter(Boolean).length||1;let tot=0;w.forEach(x=>tot+=k(x));if(tot<=n)return String(t);let c=0,i=0;while(i<w.length&&c+k(w[i])<=n-1){c+=k(w[i]);i++}return w.slice(0,i).join(' ')+'…'};
const bfShort=t=>{t=String(t).replace(/<[^>]+>/g,'').replace(/ \(.*\)$/,'');return t.length>26?t.slice(0,25)+'…':t};
function bfMark(){document.querySelectorAll('.askf').forEach(x=>x.remove());if(typeof rdLift==='function')setTimeout(rdLift,0);document.querySelectorAll('[data-bfz]').forEach(e=>{e.removeAttribute('data-bfz');e.removeAttribute('data-bfl');e.classList.remove('bf-tgt','bf-over')});
  document.querySelectorAll('.bf-picked').forEach(e=>e.classList.remove('bf-picked','dk-armed'));document.documentElement.classList.remove('bf-holding');
  if(BF.ask){const me=viewSeat();const asks=me>=0&&!G.q?validMoves(me).filter(m=>m.act===askAct()):[];if(!asks.length){BF.ask=null;UI.askFirst=false}else{document.documentElement.classList.add('bf-holding');
    const offs=helpOffers(me,askAct());BF.askN={};for(const o of offs){const ns=asks.filter(m=>m.tgt===o.i).map(m=>m.opt);BF.askN[o.i]=o.yes!=null?o.yes:Math.max(...ns);
      const lab=o.yes!=null?`+${o.str} ✓ yes`:o.wins?`+${o.str} (will say no)`:`+${o.str} not enough`;
      bfEls('p'+o.i).forEach(e=>{e.dataset.bfz='ask'+o.i;e.classList.add('bf-tgt');e.dataset.bfl=lab})}
    bfSay('Tap a rival to ask for help');const row=document.querySelector('#prompt .fbtns')||document.querySelector('#prompt');if(row&&validMoves(me).some(m=>m.act==='ask2'))row.insertAdjacentHTML('beforeend',`<div class="acts askf">${firstBtn()}</div>`);return}}
  {const me=viewSeat();if(UI.arm!=null&&!dkThrow(me,UI.arm))UI.arm=null;if(UI.arm!=null&&!BF.drag){document.documentElement.classList.add('bf-holding');document.querySelectorAll(`.mine .hand [data-card="${UI.arm}"]`).forEach(e=>e.classList.add('bf-picked','dk-armed'));bfSay(`Tap it again to ${dkThrowVerb().toLowerCase()} it`);return}}
  const id=BF.drag?BF.drag.id:BF.pick;const back=()=>{const t=bfNow(viewSeat());if(t)bfSay(t)};if(id==null){back();return}const me=viewSeat();const ms=bfMoves(me,id);if(!ms.length){BF.pick=null;back();return}
  document.documentElement.classList.add('bf-holding');document.querySelectorAll(`.mine [data-card="${id}"]`).forEach(e=>e.classList.add('bf-picked'));
  const seen={};for(const x of ms){if(seen[x.z])continue;seen[x.z]=1;const lab=x.m.act==='trouble'?'Fight it':x.m.card!=null&&cd(x.m.card).sp==='portal'?'Open it':ms.filter(y=>y.z===x.z).length>1?bfShort(moveLabel(x.m)).replace(/ .*/,'')+'…':bfShort(moveLabel(x.m));
    bfEls(x.z).forEach((e,k)=>{if(e.dataset.bfz)return;e.dataset.bfz=x.z;e.classList.add('bf-tgt');if(!k)e.dataset.bfl=lab})}
  const [to,why]=bfAim(id,ms);bfSay(BF.drag?`Drop it on ${to} to ${why}`:`Tap ${to} to ${why}`)}
// where the picked card goes and what that does, in whole words
function bfAim(id,ms){const c=cd(id),m=ms[0].m,z=ms[0].z;
  if(ms.some(x=>x.z!==z&&!BFSIDE.includes(x.m.act))&&z[0]!=='p')return ['the side','help it'];
  if(isB(c))return ['your hero','fix it to a card'];if(m.act==='arrow')return ['a side','shoot an arrow'];if(m.act==='shadow')return ['a rival','steal a card'];if(m.act==='trouble')return ['the door','fight it'];if(m.act==='resurrect')return ['the door','use the last discard'];if(c.sp==='portal')return ['the door','open the portal'];if(m.act==='phantom')return ['your hero',`add its level (+${c.lvl})`];if(m.act==='enthrall')return ['a rival','sing for help'];if(c.steed){const o=steedIds(P(viewSeat()))[0];return ['your hero',o!=null?`swap steeds: ${cname(o)} is thrown away`:'ride it']}if(c.sp==='poach')return ['a rival','take their hireling'];
  if(z==='hero')return ['your hero',c.t==='item'?'wear it':c.t==='race'||c.t==='class'?'become '+c.n:c.t==='level'?'go up a level':'use it'];
  if(z[0]==='p')return ['a rival',c.t==='curse'?'curse them':m.act==='give'?'give it':m.act==='backstab'?'backstab them':m.act==='steal'?'steal it':c.t==='level'?'give a level':'use it'];
  if(z==='disc')return ['the discard pile','throw it away'];return [z==='fh'?'the heroes':'the monster',m.act==='toss'?'throw it away':'use it']}
function bfSay(t){const l=document.querySelector('#prompt .bfline:not(.p2t)');if(l)l.textContent=t}
// run the move for a drop on zone z; several moves on one spot (e.g. which item to borrow) open the card's own choice pop-up
function bfDrop(id,z,at){const me=viewSeat();const ms=bfMoves(me,id).filter(x=>x.z===z);BF.pick=null;BF.drag=null;
  if(!ms.length){bfMark();return false}
  bfLearn('drag');if(ms.length>1){UI.menu={card:id};render();return true}
  const from=at||null;const el=bfEls(z)[0];if(from&&el&&BF.motion())bfFly(id,from,el.getBoundingClientRect(),true);
  if(typeof sfx==='function')sfx('whoosh');uiAct(ms[0].m);return true}
// ---- the door kick: shake, crack, burst, then the reveal ----
function bfKick(){const me=viewSeat();if(BF.kicking||!G||me<0||!validMoves(me).some(m=>m.act==='kick'))return;bfLearn('kick');
  if(!BF.motion()){uiAct({act:'kick'});return}
  BF.kicking=true;const d=document.querySelector('.bfdoor')||document.querySelector('.pile.pl');const tb=document.querySelector('.table');
  if(typeof sfx==='function')sfx('smash');try{navigator.vibrate&&navigator.vibrate([25,40,60])}catch(e){}
  if(d)d.classList.add('bf-kicking');if(tb)tb.classList.add('bf-shake');
  setTimeout(()=>{if(typeof sfx==='function')sfx('door');if(tb)tb.classList.remove('bf-shake');BF.kicking=false;BF.mine=1;uiAct({act:'kick'})},520)}
// the board's own copy of the drawn card stays hidden until the 3D door has finished opening (class bf-rev on <html>)
function bfHold(on){const h=document.documentElement;clearTimeout(BF.holdT);if(on){h.classList.add('bf-rev');BF.holdT=setTimeout(()=>h.classList.remove('bf-rev'),9000)}else h.classList.remove('bf-rev')}
function bfReveal(id,who){bfHold(1);BF.ev={door0:0,door1:0,card:0};if(cd(id).t==='monster'&&bfBossClip(id,who))return;bfRevealCard(id,who)}
function bfRevealCard(id,who){const c=cd(id);const me=viewSeat();const mine=who===me&&G.mode!=='ai';if(!mine){bfHold(0);return}const kind=c.t==='monster'?'mon':c.t==='curse'?'curse':'other';
  const ban=c.asMon&&G.q&&G.q.kind==='wild'?'A WILD STEED!':c.sp==='portal'?'It opens at once!':c.sp==='divine'?'It works at once!':kind==='mon'?'A MONSTER!':kind==='curse'?'CURSED!':mine?'Into your hand':'Into '+P(who).nm+'’s hand';
  const sub=c.sp==='portal'||c.sp==='divine'?esc(c.x):kind==='mon'?`Level ${c.lvl}`+(G.cb&&!mine?` · ${P(who).nm} must fight`:G.cb?` · you: ${sideStr(G.cb)}`:''):kind==='curse'?esc(c.x||'').slice(0,60):c.asMon&&G.q&&G.q.kind==='wild'?'Ride it, or fight it?':'No monster this time';
  let o=document.getElementById('bfrev');if(o)o.remove();o=document.createElement('div');o.id='bfrev';o.className=`bfrev k-${kind}${mine?' own':''}`;o.setAttribute('role','status');
  o.innerHTML=`<div class="bfburst"></div><div class="bfd3"><img src="models/door${innerWidth<700?'@512':''}.webp" alt="" draggable="false" onerror="this.remove()"><i class="bfdust" style="--dx:-90px;--dy:-10px"></i><i class="bfdust" style="--dx:90px;--dy:-24px"></i><i class="bfdust" style="--dx:-50px;--dy:-60px"></i><i class="bfdust" style="--dx:60px;--dy:-70px"></i><i class="bfdust" style="--dx:0px;--dy:-96px"></i></div><div class="bfwho">${p2Wait()?'':'Just watch: '}${mine?'you kick':esc(P(who).nm)+' kicks'} the door…</div><div class="bfrc">${cardHTML(id,{attr:'tabindex="-1"',notitle:1})}</div><div class="bfban">${ban}</div><div class="bfsub">${sub}</div>`;
  document.body.appendChild(o);const tut=typeof tutOn==='function'&&tutOn();const dur=tut?(mine?1700:1000):kind==='curse'?3400:2600;let opened=false;
  const E=BF.ev=BF.ev||{door0:0,door1:0,card:0};const dimg=o.querySelector('.bfd3 img');
  const open=()=>{if(opened||!o.isConnected)return;opened=true;E.door1=E.door1||performance.now();E.card=performance.now();o.classList.add('open');
    if(typeof sfx==='function')sfx(kind==='mon'?'roar':kind==='curse'?'curse':'click');
    const close=()=>{if(!o.isConnected)return;o.classList.add('out');bfHold(0);setTimeout(()=>o.remove(),260)};BF.revClose=close;if(p2Wait()&&!tut)o.insertAdjacentHTML('beforeend','<div class="bfgo" data-law="line"><span data-law="go">Tap to continue</span></div>');else setTimeout(close,dur);
    if(!mine&&typeof UI!=='undefined')UI.hold=Math.max(UI.hold||0,Date.now()+dur)};
  BF.revClose=()=>{if(!o.isConnected)return;o.remove();bfHold(0)};
  E.door0=performance.now();o.classList.add('door');
  if(dimg){dimg.addEventListener('animationend',()=>{E.door1=performance.now();open()},{once:true});setTimeout(()=>{if(!opened&&dimg.isConnected&&!E.door1)open()},1400)}else{E.door1=performance.now();open()}
  if(!mine&&typeof UI!=='undefined')UI.hold=Math.max(UI.hold||0,Date.now()+dur+800);
}
// ---- boss reveal clip: six big monsters get a 6 s painted clip the first time they are kicked open in a game ----
// The clip IS the reveal: the door card opens into the video, which fills the table (soft vignette edges, no box), the monster's name and level
// show over it, then the video shrinks into the monster's card spot. The computer waits (UI.hold) and any tap/Esc/Space skips to the landed card.
// No motion (reduced-motion, jsdom), a clip that fails to load, or no first frame within 700 ms: nothing is shown and the normal card reveal runs.
const BOSS_CLIPS={wyrm:1,inferno:1,tentacles:1,pharaoh:1,skygrif:1,dread:1};let bossSeen={gid:null,k:{}};
function bfResched(){try{if(typeof aiTimer!=='undefined'&&aiTimer){clearTimeout(aiTimer);aiTimer=null}if(typeof schedule==='function')schedule()}catch(e){}}
function bfBossClip(id,who){const c=cd(id),k=c.k;if(!k||!BOSS_CLIPS[k]||!BF.motion()||!G||typeof document==='undefined'||!document.body||document.getElementById('bfclip'))return false;
  const tb=document.querySelector('.table');const T=tb&&tb.getBoundingClientRect();if(!T||T.width<150||T.height<150)return false;
  if(bossSeen.gid!==G.gid)bossSeen={gid:G.gid,k:{}};if(bossSeen.k[k])return false;
  const mine=who===viewSeat()&&G.mode!=='ai';const door=document.querySelector('.bfdoor')||document.querySelector('.pile.pl');const D=door&&door.getBoundingClientRect();
  let box,v,dim,nm,fin=false,live=false,t1,t2,t3,swallow=0,loud=false;
  const unduck=()=>{if(loud){loud=false;try{if(window.GA)GA.duckTo(1,.6)}catch(e){}}};
  const px=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const cleanup=()=>{clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);document.removeEventListener('keydown',key,true);document.removeEventListener('pointerdown',tap,true);
    try{v.pause();v.removeAttribute('src');v.load()}catch(e){}unduck();document.documentElement.classList.remove('bf-clipping');if(box.parentNode)box.parentNode.removeChild(box);BF.clip=false;UI.hold=0;bfHold(0);bfResched()};
  // fly the clip into the monster card's spot (FLIP), then it is the card
  const end=()=>{if(fin)return;fin=true;clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);nm.classList.remove('on');
    const m=document.querySelector('.arena .row.mons .mon .card')||document.querySelector('.arena .row.mons .mon');const M=m&&m.getBoundingClientRect();
    if(!live||!M||!M.width||!BF.motion()){cleanup();return}
    try{const cur=box.getBoundingClientRect();const a=box.animate([{...px(cur),borderRadius:'0px',opacity:1},{...px(M),borderRadius:'6px',opacity:1,offset:.8},{...px(M),borderRadius:'6px',opacity:0}],{duration:460,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
      box.classList.add('fly');setTimeout(()=>{document.documentElement.classList.remove('bf-clipping');unduck()},Math.round(460*.7));a.onfinish=cleanup;setTimeout(cleanup,700)}catch(e){cleanup()}};
  const key=e=>{if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();end()}};
  const tap=e=>{e.stopPropagation();e.preventDefault();swallow=Date.now()+400;end()};
  const eat=e=>{if(Date.now()<swallow){e.stopPropagation();e.preventDefault()}};
  try{box=document.createElement('div');box.id='bfclip';box.setAttribute('aria-hidden','true');box.style.opacity='0';Object.assign(box.style,px(T));
    dim=document.createElement('div');dim.className='bfc-dim';v=document.createElement('video');const sndOn=typeof SND==='undefined'||SND.on;v.muted=!sndOn;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.autoplay=true;
    nm=document.createElement('div');nm.className='bfc-name';nm.textContent=(c.n||'').toUpperCase()+' · LV '+c.lvl;box.append(dim,v,nm);
    bossSeen.k[k]=1;BF.clip=true;document.documentElement.classList.add('bf-clipping');UI.hold=Date.now()+7400;bfResched();
    // no first frame in time / any error: silently drop it and show the normal card reveal
    const bail=()=>{if(fin||live)return;fin=true;cleanup();bfRevealCard(id,who)};
    v.addEventListener('error',()=>{if(live)end();else bail()});v.addEventListener('ended',end);
    v.addEventListener('playing',()=>{if(live||fin)return;live=true;clearTimeout(t1);
      box.style.opacity='1';if(D&&D.width){try{box.animate([{...px(D),borderRadius:'10px'},{...px(T),borderRadius:'0px'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}
        if(door.classList.contains('bfdoor'))try{door.animate([{transform:'perspective(500px) rotateY(0) scale(1)',opacity:1},{transform:'perspective(500px) rotateY(-75deg) scale(1.25)',opacity:0}],{duration:420,easing:'ease-in'})}catch(e){}}
      // the clip has its own roar: duck the music under it and skip the synth one; muted clip (sfx off) = silence, rejected unmuted play() = muted + synth roar
      loud=!v.muted;if(loud){try{if(window.GA)GA.duckTo(.25,.3)}catch(e){}}
      try{if(typeof sfx==='function'){if(!mine)sfx('door');if(!loud)setTimeout(()=>{try{sfx('roar')}catch(e){}},mine?0:200)}}catch(e){}
      t3=setTimeout(()=>nm.classList.add('on'),900);
      t2=setTimeout(end,6200);UI.hold=Date.now()+6600});
    t1=setTimeout(bail,700);
    document.addEventListener('keydown',key,true);document.addEventListener('pointerdown',tap,true);document.addEventListener('click',eat,true);
    document.body.appendChild(box);v.src='media/doorkick-'+k+'-boss.mp4';const p=v.play();if(p&&p.catch)p.catch(()=>{if(live){end();return}if(!v.muted&&!fin){v.muted=true;const q=v.play();if(q&&q.catch)q.catch(()=>{if(live)end();else bail()})}else bail()});
    return true}catch(e){fin=true;try{cleanup()}catch(_){}return false}}
// ---- cause and effect: cards fly from the rival who played them, numbers float up where they changed ----
function bfFly(id,fr,to,quick){if(!BF.motion())return;const e=document.createElement('div');e.className='bffly';e.innerHTML=cardHTML(id,{attr:'tabindex="-1"',notitle:1});document.body.appendChild(e);
  const w=innerWidth<700?104:140,hh=Math.round(w*.7);const cc=e.firstElementChild;if(cc){cc.style.setProperty('--w',w+'px');cc.style.width=w+'px'}const sx=fr.left+fr.width/2-w/2,sy=fr.top+fr.height/2-hh,tx=to.left+to.width/2-w/2,ty=to.top+to.height/2-hh;   // a rival's played card is big enough to read in flight
  const a=e.animate([{transform:`translate(${sx}px,${sy}px) scale(${quick?1:.6}) rotate(-8deg)`,opacity:1},{transform:`translate(${(sx+tx)/2}px,${Math.min(sy,ty)-60}px) scale(1.15) rotate(4deg)`,opacity:1,offset:.55},{transform:`translate(${tx}px,${ty}px) scale(.5)`,opacity:0}],{duration:quick?450:1000,easing:'cubic-bezier(.3,.7,.3,1)'});a.onfinish=()=>e.remove()}
function bfFloat(el,txt,cls){if(!el||!BF.motion()||(G&&G.winner))return;requestAnimationFrame(()=>bfFloatAt(el,txt,cls))}
// placed one frame later: during render the hand and table are still settling, so the hero is not yet where it will sit (review r2 #8)
function bfFloatAt(el,txt,cls){if(!el.isConnected)return;const r=el.getBoundingClientRect();if(!r.width)return;const f=document.createElement('div');f.className='bffloat '+(cls||'');if(PB.cur)f.dataset.ev=PB.cur.t;f.textContent=txt;f.style.left=(r.left+r.width/2)+'px';const onTrk=el.closest('.trk');const bb=document.querySelector('.gx-bar');f.style.top=Math.max((bb?bb.getBoundingClientRect().bottom:0)+56,onTrk?r.bottom+34:r.top-16)+'px';document.body.appendChild(f);const hw=f.offsetWidth/2+8;f.style.left=Math.max(hw,Math.min(innerWidth-hw,r.left+r.width/2))+'px';setTimeout(()=>f.remove(),4100)}
function bfRead(t){return 4000+Math.ceil(String(t).split(/\s+/).length/10)*1000}
function bfOne(){document.querySelectorAll('.bfbub').forEach(x=>x.remove())}
function bfBubble(s,txt){if(!UI.hints&&!(typeof tutOn==='function'&&tutOn()))return;const el=document.querySelector(`#phopps [data-opp="${s}"],#app .opps [data-opp="${s}"]`);if(!el||!BF.motion())return;const r=el.getBoundingClientRect();const b=document.createElement('div');b.className='bfbub';b.style.setProperty('--c',PCOL[s]);b.textContent=txt;b.style.left=Math.max(8,Math.min(innerWidth-208,r.left))+'px';b.style.top=(r.bottom+4)+'px';bfOne();document.body.appendChild(b);setTimeout(()=>b.remove(),bfRead(txt))}
function bfNote(el,txt,cls){if(!el||!BF.motion())return;const r=el.getBoundingClientRect();if(!r.width)return;const b=document.createElement('div');b.className='bfbub note '+(cls||'');b.style.setProperty('--c',cls==='bad'?'#c0392b':'#2e9e5b');b.textContent=txt;const tb=document.querySelector('.table');const t=tb?tb.getBoundingClientRect():r;b.style.left='50%';b.style.translate='-50% 0';b.style.top=(t.top+6)+'px';bfOne();document.body.appendChild(b);b.addEventListener('click',()=>b.remove());setTimeout(()=>b.remove(),bfRead(txt))}
function bfSnap(){if(!G)return null;const cb=G.cb;const me=viewSeat();const mp=me>=0&&G.pl[me]?P(me):null;return {gid:G.gid,turn:G.turn,dun:G.dun,kick:G.kicked,me,eq:mp?mp.eq.map(e=>e.id+':'+(e.on?1:0)):[],lvl:G.pl.map(p=>p.lvl),str:G.pl.map(p=>pStr(p)),
  cb:cb?{k:G.turn+':'+cb.who,enh:cb.mons.map(m=>m.enh.length),n:cb.mons.length,os:cb.os.length,help:cb.help,a:sideStr(cb),b:monStr(cb)}:null,ln:G.ln}}
// the reason for a level change: the card that went up, the items sold, or the monster beaten (the first such log line after the snapshot)
function bfLvWhy(i,S){const l=G.log.find(l=>l.n>S.ln&&l.s===i&&/plays (.+?): go(?:es)? up|sells .*level|defeats (.+?)(?: with | \(|!)/.test(l.t));if(!l)return '';let m;
  if(m=l.t.match(/plays (.+?): go(?:es)? up/))return m[1];if(/sells .*level/.test(l.t))return 'sold items';m=l.t.match(/defeats (.+?)(?: with | \(|!)/);return m?'beat '+m[1]:''}
function bfDiff(S,N){if(!S||!N||S.gid!==N.gid)return;const me=viewSeat();const actor=G.log[0]?G.log[0].s:-1;const chip=s=>document.querySelector(`#phopps [data-opp="${s}"],#app .opps [data-opp="${s}"]`);
  const fromRect=s=>{const c=s>=0&&s!==me?chip(s):null;return c?c.getBoundingClientRect():null};
  if(N.kick!=null&&(N.kick!==S.kick||N.turn!==S.turn)&&BF.motion()){bfReveal(N.kick,G.active);BF.mine=0}
  N.lvl.forEach((l,i)=>{const d=l-S.lvl[i];if(!d)return;const el=document.querySelector(`.trk [data-pawn="${i}"]`)||chip(i);const w=bfLvWhy(i,S);bfFloat(el,(d>0?'+':'')+d+' level'+(w?': '+w:''),d>0?'up':'down')});
  if(me>=0&&N.me===S.me){const hero=document.querySelector('.mine .bfhero');const was=new Map(S.eq.map(x=>x.split(':')).map(([i,o])=>[+i,o==='1']));const now=new Map(N.eq.map(x=>x.split(':')).map(([i,o])=>[+i,o==='1']));
    const lost=[...was.keys()].filter(i=>!now.has(i));if(lost.length){const t=G.log.filter(l=>l.n>S.ln).map(l=>l.t).join(' '),w=/ sells /.test(t)?'Sold':/ agrees: | gives .+ to /.test(t)?'Handed over':'Lost';bfNote(hero,bfCap(w+': '+lost.map(cname).join(', '),7),w==='Lost'?'bad':'good')}
    const off=[...now.keys()].filter(i=>!cd(i).gear&&!now.get(i)&&(!was.has(i)||was.get(i)));if(off.length){const p=P(me);const w=equipWhy(p,off[0])||bigWhy(p,off[0])||'';bfNote(hero,`Not worn: ${w||'no free slot'}`,'bad')}}
  if(me>=0&&!N.cb&&N.str[me]!==S.str[me]&&N.lvl[me]===S.lvl[me]){const d=N.str[me]-S.str[me];bfFloat(document.querySelector('.mine .bfhero'),(d>0?'+':'')+d+' ⚔',d>0?'up':'down')}
  if(N.dun!==S.dun&&N.dun)bfFloat(document.querySelector('.dung'),'New dungeon!','up');
  const a=S.cb,b=N.cb;if(!a||!b||a.k!==b.k)return;const cb=G.cb;
  b.enh.forEach((n,j)=>{if(n>(a.enh[j]||0)&&j<a.n){const id=cb.mons[j].enh[n-1];const to=document.querySelector(`.arena .row.mons .mon:nth-child(${j+1})`);const fr=fromRect(actor);if(fr&&to)bfFly(id,fr,to.getBoundingClientRect());if(actor>=0&&actor!==me)bfBubble(actor,cd(id).b>0?'Boost the monster!':'Weaken it!')}});
  if(b.os>a.os){const o=cb.os[b.os-1];const to=document.querySelector(o.side==='p'?'.arena .score.hero':'.arena .score.mons');const fr=fromRect(actor);if(fr&&to)bfFly(o.id,fr,to.getBoundingClientRect());if(actor>=0&&actor!==me)bfBubble(actor,o.side==='p'?'Here, take this!':'Get them!')}
  if(b.n>a.n){const id=cb.mons[b.n-1].like!=null?cb.mons[b.n-1].like:cb.mons[b.n-1].id;const to=document.querySelector(`.arena .row.mons .mon:nth-child(${b.n})`);const fr=fromRect(actor);if(fr&&to)bfFly(id,fr,to.getBoundingClientRect());if(actor>=0&&actor!==me)bfBubble(actor,'Another monster!')}
  if(b.help!==a.help&&b.help>=0){const fr=fromRect(b.help);const to=document.querySelector('.arena .score.hero');if(fr&&to)bfFly(cb.mons[0].id,fr,to.getBoundingClientRect())}
  if(b.a!==a.a){const d=b.a-a.a;bfFloat(document.querySelector('.arena .score.hero'),(d>0?'+':'')+d,d>0?'up':'down')}
  if(b.b!==a.b){const d=b.b-a.b;bfFloat(document.querySelector('.arena .score.mons'),(d>0?'+':'')+d,d>0?'bad':'up')}}
// ---- the ghost finger: shows one move the first time (teach-me games only), until the player copies it ----
function bfLearned(){try{return new Set(JSON.parse(localStorage.getItem('dkd_bf')||'[]'))}catch(e){return new Set(BF.mem||[])}}
function bfLearn(k){const s=bfLearned();if(s.has(k))return;s.add(k);BF.mem=[...s];try{localStorage.setItem('dkd_bf',JSON.stringify([...s]))}catch(e){}bfFinger(null)}
function bfFinger(spec){const old=document.getElementById('bffing');const key=spec?spec.k+':'+spec.a+':'+spec.b:'';if(old&&old.dataset.key===key)return;if(old)old.remove();BF.fing=null;if(!spec||!BF.motion())return;
  const A=spec.ea&&spec.ea.getBoundingClientRect(),B=spec.eb&&spec.eb.getBoundingClientRect();if(!A||!A.width)return;
  const f=document.createElement('div');f.id='bffing';f.dataset.key=key;f.setAttribute('aria-hidden','true');f.innerHTML='<span>👆</span>';document.body.appendChild(f);
  const ax=A.left+A.width/2,ay=A.top+A.height/2,bx=B&&B.width?B.left+B.width/2:ax,by=B&&B.width?B.top+B.height/2:ay;
  const fr=B&&B.width&&spec.eb!==spec.ea?[{transform:`translate(${ax}px,${ay}px) scale(1)`,opacity:0},{transform:`translate(${ax}px,${ay}px) scale(.85)`,opacity:1,offset:.15},{transform:`translate(${bx}px,${by}px) scale(.85)`,opacity:1,offset:.7},{transform:`translate(${bx}px,${by}px) scale(1)`,opacity:0}]
    :[{transform:`translate(${ax}px,${ay+30}px) scale(1)`,opacity:0},{transform:`translate(${ax}px,${ay}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${ax}px,${ay}px) scale(.8)`,opacity:1,offset:.55},{transform:`translate(${ax}px,${ay}px) scale(1)`,opacity:0}];
  f.animate(fr,{duration:2200,iterations:Infinity,delay:400})}
function bfTeach(me){bfFinger(null);return;if(!G||!G.learn||me<0||G.winner||sideToAct()!==me||G.q||BF.pick!=null||BF.drag||UI.menu||UI.pass!=null){bfFinger(null);return}
  const L=bfLearned();const q=s=>document.querySelector(s);
  if(G.phase==='main'&&!L.has('kick')&&!(['setup','post'].includes(G.phase))){const d=q('.bfdoor');if(d){const co=coach(me);if(!autoN(me,co)){bfFinger({k:'kick',a:'d',b:'d',ea:d,eb:d});return}}}
  if(!L.has('drag')){const co=coach(me);const id=co.card;if(id!=null&&!co.disc){const ms=bfMoves(me,id);if(ms.length){const ea=q(`.mine .hand [data-card="${id}"]`),eb=bfEls(ms[0].z)[0];if(ea&&eb){bfFinger({k:'drag',a:id,b:ms[0].z,ea,eb});return}}}}
  if(G.phase==='main'&&!L.has('kick')){const d=q('.bfdoor');if(d){bfFinger({k:'kick',a:'d',b:'d',ea:d,eb:d});return}}
  bfFinger(null)}
// ---- one short line for "what to do now" (≤ 8 words) ----
// the first time a new kind of card is in your hand, the one guidance line explains it (while you have a legal move with it)
const XTELL={orc:'Play the Orc: trade curses for a level.',gnome:'Play the Gnome: monster cards add their level.',bard:'Play the Bard: roll high, get free help.',ranger:'Play the Ranger: pay cards, ride a monster.',steed:'Tap the steed card, then your hero.',gear:'Tap the booster card, then your steed.',boost:'Tap the booster card, then an item.',hire:'Play the hireling: he falls for you once.',centaur:'Play the Centaur: ride every steed you find.',scale:'Play the Scalefolk: no armor gives you +2.',rank:'Tap the title card, then your hero.',junior:'Play the epic card: new powers for you.',portal:'Tap the glowing portal card, then the door.'};
const xKind=c=>!c.x3?'':c.t==='race'?c.race:c.t==='class'?c.cls:c.steed?'steed':c.gear?'gear':c.att?'boost':c.sp==='hire'?'hire':['portal','rank','junior'].includes(c.sp)?c.sp:'';
function xTell(me){if(!UI.xk||UI.xk.gid!==G.gid)UI.xk={gid:G.gid,told:{},cur:null};const K=UI.xk;if(K.cur&&K.cur.ln!==G.ln){K.told[K.cur.k]=1;K.cur=null}
  const live=!!G&&!G.winner&&['setup','main','post'].includes(G.phase)&&me>=0&&sideToAct()===me&&P(me).human&&!G.q&&!PB.cur&&!G.les&&!G.tut&&!(typeof tutOn==='function'&&tutOn());
  if(!live)return null;if(K.cur)return K.cur;const vm=validMoves(me);let k=null,x3=null;
  for(const id of P(me).hand){const c=cd(id),kk=xKind(c);if(kk&&XTELL[kk]&&!K.told[kk]&&vm.some(m=>m.card===id)){k=kk;x3=c.x3;break}}
  if(!k)return null;K.cur={k,x3,ln:G.ln};return K.cur}
function bfNow(me){const xt=xTell(me);return xt&&BF.pick==null?XTELL[xt.k]:bfLine(me)}
// a question: the order itself (the card's own text stands below it on a laptop)
function qLine(me){const q=G.q;switch(q.kind){
  case 'help':return `Help ${P(q.from).nm.split(/[ ,]/)[0]} for ${q.item!=null?cname(q.item):`${q.n} treasure${q.n===1?'':'s'}`}?`;
  case 'now':return `Play ${cname(q.card)} right now?`;case 'dodge':return 'Pay a card to outrun the curse?';case 'eat':return `Eat ${cname(q.card)}, or fight it?`;
  case 'stray':return 'Give your whole hand for this steed?';case 'trade':return `Swap your ${cname(q.get)} for ${cname(q.give)}?`;case 'rescue':return 'Caught! Use an escape card, or take it?';
  case 'pick':return String(q.text||'Choose one.').replace(/<[^>]+>/g,'');case 'ward':return `Use ${cname(q.ring)} against the curse?`;case 'orc':return `${cname(q.curse)}: take it, or lose a level?`;
  case 'wild':return `${cname(q.card)}: ride it or fight it?`;case 'shed':return 'Your steed is slow. Leave it?';case 'fall':return `Let ${cname(P(me).hire)} take the fall?`;
  case 'glue':return 'Make them roll again?';case 'lawyer':return 'Swap 2 treasures for 2 new?';case 'fetch':return 'Throw it to escape?'}return 'Choose one.'}
function bfLine(me){const s=sideToAct();if(!G||G.winner)return '';if(s<0)return '';const p=P(s);const mine=me>=0&&s===me&&P(me).human;
  if(!mine){if(p.human)return 'Waiting for '+p.nm+'…';const cb=G.cb;if(cb&&cb.who!==s&&cb.help!==s)return p.nm+' may meddle in the fight…';return p.nm+'’s turn…'}
  if(bfHandPick(me))return /give/i.test(G.q.text||'')?'Too many cards: tap one to give away':'Too many cards: tap one to discard';
  if(G.q)return qLine(me);const vm=validMoves(me);const ls=window.DKLS&&DKLS();if(ls&&ls.say&&G.phase===ls.at)return ls.say;const cardy=vm.some(m=>m.card!=null&&m.act!=='sell'&&!bfHarm(m)&&bfZone(m,me));const cb=G.cb;
  switch(G.phase){
    case 'setup':return vm.some(m=>m.card!=null&&!bfHarm(m)&&bfZone(m,me)==='hero')?(vm.some(m=>m.card!=null&&cd(m.card).t==='curse')?'Tap or drag items here, curses onto rivals':'Tap or drag glowing cards onto your hero'):cardy?'Tap or drag a curse onto a rival':'All set? Tap Ready';
    case 'window':return cardy?'Curse '+curPl().nm+'? Drag a card on them':curPl().nm+' is about to kick the door';
    case 'main':return cardy?'Play glowing cards, then kick the door':'Tap the door to kick it';
    case 'after':return vm.some(m=>m.act==='trouble'&&!bfHarm(m))?'Empty room: loot, or drag a monster in':'Empty room: tap Loot';
    case 'post':return cardy?'Play glowing cards, then end your turn':'End your turn';
    case 'charity':{const t=charityTargets(P(me));const x=Math.max(0,P(me).hand.length-handLimit(P(me)));const k=`Keep ${handLimit(P(me))}: `;return t.length?k+`give ${x} to `+P(t[0]).nm:k+`discard ${x}`}   // the limit and the count, on every screen (review r2 #10)
    case 'combat':if(cb.stage==='act'&&(cb.who===me)){if(winning(cb))return 'You’re winning! Tap Fight';if(vm.some(m=>m.act==='run'))return 'Losing! Add cards, get help, or run';
        const n=new Set(vm.filter(m=>m.act==='ask').map(m=>m.tgt)).size;return n?`Ask ${n===1?'the last rival':n===2?'both rivals':'every rival'} first, then you may run`:'Losing! Add cards'}
      return cardy?(cb.who===me?'Drag a card onto the fight':P(cb.who).nm+'’s fight: drag a card to meddle'):'Let the fight go on'}
  return ''}
// ---- hooks into the existing screens ----
function bfAv(p,cls){const kind=classes(p)[0]||(races(p)[0]==='halfling'?'half':races(p)[0]);return typeof svgArt==='function'?svgArt({t:'race',art:kind,n:''},'hero'+p.i+kind,cls):''}
(function(){
  const _arena=arenaHTML;arenaHTML=function(){const st=storyArena();if(st)return st;const me=viewSeat();
    if(G&&!G.cb&&G.phase==='main'&&me>=0&&sideToAct()===me&&G.active===me&&P(me).human&&validMoves(me).some(m=>m.act==='kick')){UI.arRes=40;
      return `<button class="bfdoor" data-a="bfkick" aria-label="Kick open the door"><span class="bfdi">${typeof cardBack==='function'?cardBack('door'):''}</span><span class="bfkick">KICK!</span><span class="bfboot" aria-hidden="true">🥾</span></button>`}
    if(G&&!G.cb&&G.phase==='setup'&&(me>=0&&P(me).human||G.mode==='ai'||me<0||curPl().i!==me)){const mineS=me>=0&&P(me).human&&sideToAct()===me;const p=mineS?P(me):curPl();UI.arRes=40;return `<div class="bfstage"><div class="bfbig" style="--c:${PCOL[p.i]}">${bfAv(p,'bfbav')}<b class="bfbstr">${pStr(p)}</b><span class="bfblv">${p.lvl}</span></div>${mineS?'':`<div class="bfcap">${esc(p.nm.split(/[ ,]/)[0])} gears up…</div>`}</div>`}
    if(G&&!G.cb&&G.kicked!=null&&G.phase!=='main'&&!(G.out&&G.out.turn===G.turn&&['after','post','charity'].includes(G.phase))){const c=cd(G.kicked);const a=curPl();const y=isMe(a.i);UI.arRes=132;
      return `<div class="bfstage"><div class="bfcap">${y?'You':esc(a.nm)} found:</div><div class="row">${cardHTML(G.kicked,{})}${G.kick2!=null?cardHTML(G.kick2,{}):''}</div><div class="bfcap sm">${G.q&&G.q.kind==='wild'?'Ride it, or fight it?':c.sp==='portal'?'A portal! It opened at once':c.sp==='divine'?'It worked at once':c.t==='curse'?'A curse! It hit '+(y?'you':esc(a.nm)):'It went into '+(y?'your':esc(a.nm)+'’s')+' hand'}</div></div>${rollHTML()}`}
    if(G&&!G.cb&&(G.phase==='main'||G.phase==='window')&&G.kicked==null){const a=curPl();UI.arRes=40;return `<div class="bfstage"><div class="bfdoor small" aria-hidden="true"><span class="bfdi">${typeof cardBack==='function'?cardBack('door'):''}</span></div><div class="bfcap">${isMe(a.i)?'Your':esc(a.nm)+'’s'} door</div></div>${rollHTML()}`}
    return _arena.apply(this,arguments)};
  const _mine=mineHTML;mineHTML=function(me){const h=_mine(me);if(me<0||!G.pl[me])return h;const p=P(me);const av=bfAv(p,'bfav');
    return h.replace('<div class="top">',`<div class="top"><span class="bfhero" data-opp="${p.i}" role="button" tabindex="0" aria-label="Your gear and cards" style="--c:${PCOL[p.i]}">${av}<b class="bfstr" aria-label="strength ${pStr(p)}">${pStr(p)}</b></span>`)};
  const _prompt=promptHTML;promptHTML=function(me){const sp=storyPrompt(me);if(sp)return sp;let h=_prompt(me);const line=bfNow(me),xt=xTell(me),xs=!!xt&&BF.pick==null;
    if(G&&G.cb&&G.phase==='combat'&&G.cb.stage==='act'&&!G.q&&me>=0&&sideToAct()===me&&P(me).human){h=h.replace(/<button class="btn[^"]*" data-mv='\{&quot;act&quot;:&quot;(?:fight|run)&quot;\}'>.*?<\/button>/g,'').replace(/<button class="btn[^"]*" data-a="askmenu">.*?<\/button>/g,'').replace(/<div class="acts main">\s*<\/div>/,'')}
    h=h.replace('<div id="prompt">',`<div id="prompt" class="${G&&G.q&&!bfHandPick(me)?'bfq':''}">`+(/autonote/.test(h)?'':autoNoteHTML()));
    h=h.replace(/✨ Play suggested cards? \((\d+)\)/,'✨ Auto ($1)').replace(/🏃 Run away \((?:need \d\+: )?([^)]*)\)/,'🏃 Run ($1)').replace('🏃 Run (this monster can’t be escaped)','🏃 Run (no chance)').replace('🙋 Ask for help','🙋 Get help').replace('🚪 Kick open the door','🚪 Kick!').replace('💰 Sell items','💰 Sell');
    const am=UI.arm!=null?dkThrow(me,UI.arm):null;if(am){h=h.replace(/<button class="btn[^"]*" data-a="autocharity">.*?<\/button>/,'');const b=`<div class="acts armed"><button class="btn primary" data-mv='${esc(JSON.stringify(am))}'>${dkThrowVerb()} ${esc(cname(UI.arm))}</button></div>`,k=h.lastIndexOf('</div>');h=h.slice(0,k)+b+h.slice(k)}
    const i=h.indexOf('<p class="say">');const tag=`<p class="bfline${xs?' xtell x-'+xt.x3:''}">${esc(line)}</p>`;
    if(i>=0)h=h.slice(0,i)+tag+h.slice(i);else h=h.replace(/(<div class="who">.*?<\/div>)/,'$1'+tag);return h};
  const _render=render;render=function(){const S=BF.snap;const r=_render.apply(this,arguments);try{bfAfter(S)}catch(e){UI.lastErr='bf '+e}return r}})();
function bfNoGlow(me,id){const ls=window.DKLS&&DKLS();if(ls&&ls.no&&ls.no(id))return true;const c=cd(id);return !!c.steed&&steedIds(P(me)).some(o=>o!==id&&(cd(o).b||0)>=(c.b||0))}
const bfHandPick=me=>{const q=G&&G.q;return !!(q&&q.kind==='pick'&&me>=0&&sideToAct()===me&&P(me).human&&q.opts.length&&q.opts.every(v=>P(me).hand.includes(v)))};
// the move that throws away (or hands over) this card of my hand, if that is what the game asks for right now
function dkThrow(me,id){if(me<0||!G||sideToAct()!==me||!P(me).human)return null;if(bfHandPick(me)){const i=G.q.opts.indexOf(id);return i<0?null:{act:'pick',opt:i}}
  return G.phase==='charity'&&!G.q?validMoves(me).find(m=>m.act==='toss'&&m.card===id)||null:null}
const dkThrowVerb=()=>G.q&&/\b(give|gets?)\b/i.test(G.q.text)&&!/discard/i.test(G.q.text)?'Give':'Discard';
function bfAfter(S){if(!G){BF.snap=null;BF.pick=null;bfFinger(null);return}
  {const me=viewSeat();const mine=me>=0&&sideToAct()===me&&!G.winner;document.documentElement.classList.toggle('bf-wait',!mine);
    document.querySelectorAll('.mine .hand .card.play').forEach(c=>{const id=+c.dataset.card,ms=mine&&!bfNoGlow(me,id)?bfMoves(me,id):[];if(!ms.length){c.classList.remove('play','sug');c.classList.add('bf-no');return}
      const cb=G.cb,myF=cb&&(cb.who===me||cb.help===me);const mean=ms.every(x=>x.z[0]==='p'||(!myF&&(x.z==='ms'||x.z[0]==='m'))||(!myF&&x.z==='fh'&&false));c.classList.toggle('bf-mean',mean)})
    const hp=bfHandPick(me);document.documentElement.classList.toggle('bf-handpick',hp);
    document.documentElement.classList.toggle('bf-toss',!hp&&mine&&G.phase==='charity'&&!G.q&&validMoves(me).some(m=>m.act==='toss'));if(hp){const l=G.q.opts.map(id=>document.querySelector(`.mine .hand [data-card="${id}"]`)).filter(Boolean);l.forEach(c=>{c.classList.add('play');c.classList.remove('bf-no')})}
    // the lit card is brought into view by the hand itself
    const hd=document.querySelector('.mine .hand'),lit=hd&&[...hd.querySelectorAll('.card.play')];if(lit&&lit.length&&hd.scrollWidth>hd.clientWidth+1){const R=hd.getBoundingClientRect();if(!lit.some(c=>{const r=c.getBoundingClientRect();return r.left>=R.left-4&&r.right<=R.right+4}))dkReveal(lit[0])}}
  document.querySelectorAll('.mine .gear .gchip.eqoff').forEach(c=>{if(!c.querySelector('.bfx'))c.insertAdjacentHTML('beforeend','<span class="bfx" aria-hidden="true">✗ not worn</span>')});const N=bfSnap();BF.snap=N;bfMark();bfDiff(S,N);const me=viewSeat();setTimeout(()=>{try{bfTeach(me)}catch(e){}},30)}
// ---- input: tap to pick up / tap a glowing spot; or drag with a finger or mouse ----
document.addEventListener('click',e=>{if(Date.now()<BF.eat){e.stopPropagation();e.preventDefault();return}
  const t=e.target;if(!G)return;{const c=t.closest('.mine .hand [data-card]'),m=c&&!UI.sell?dkThrow(viewSeat(),+c.dataset.card):null;if(m){e.stopPropagation();e.preventDefault();BF.pick=null;
    if(UI.arm===+c.dataset.card){UI.arm=null;uiAct(m)}else{UI.arm=+c.dataset.card;if(typeof sfx==='function')sfx('click');render()}return}}
  const k=t.closest('[data-a="bfkick"]')||(()=>{const b=t.closest('[data-mv]');try{return b&&JSON.parse(b.dataset.mv).act==='kick'?b:null}catch(x){return null}})();
  if(k){e.stopPropagation();e.preventDefault();if(BF.pick!=null&&bfMoves(viewSeat(),BF.pick).some(x=>x.z==='door')){bfDrop(BF.pick,'door',null);return}BF.pick=null;bfKick();return}
  if(BF.ask&&t.closest('[data-a="askfirst"]')){e.stopPropagation();e.preventDefault();UI.askFirst=!UI.askFirst;bfMark();return}
  if(BF.ask&&!t.closest('#bulbbtn')){const z=t.closest('[data-bfz^="ask"]');e.stopPropagation();e.preventDefault();BF.ask=null;
    if(z){const i=+z.dataset.bfz.slice(3);const n=BF.askN&&BF.askN[i];if(n!=null){const a=askAct();UI.askFirst=false;uiAct({act:a,tgt:i,opt:n});return}}bfMark();return}
  const am=t.closest('[data-a="askmenu"]');if(am){const me=viewSeat();const asks=me>=0?validMoves(me).filter(m=>m.act==='ask'):[];
    if(asks.length&&!asks.some(m=>P(m.tgt).human)){e.stopPropagation();e.preventDefault();BF.pick=null;BF.ask=true;bfFinger(null);bfMark();return}}
  if(BF.pick!=null&&!t.closest('#bulbbtn')){const z=t.closest('[data-bfz]');if(z){e.stopPropagation();e.preventDefault();bfDrop(BF.pick,z.dataset.bfz,null);return}
    const c=t.closest('.mine [data-card]');if(c&&+c.dataset.card===BF.pick){BF.pick=null;bfMark();return}  // second tap: details / choices pop-up (ui.js)
    if(!c){BF.pick=null;bfMark();if(!t.closest('button,[data-a],[data-mv],[data-opp]')){e.stopPropagation();return}}}
  const c=t.closest('.mine .hand [data-card],.mine .gear [data-card]');if(!c||UI.sell||t.closest('.dlg')||c.classList.contains('carry'))return;const id=+c.dataset.card;const me=viewSeat();
  const ms=bfMoves(me,id);if(!ms.length)return;if(c.closest('.gear')&&!ms.some(x=>x.m.act==='equip'))return;
  e.stopPropagation();e.preventDefault();BF.pick=id;if(typeof sfx==='function')sfx('click');bfFinger(null);bfMark()},true);
document.addEventListener('pointerdown',e=>{if(BF.revClose){if(document.getElementById('bfrev'))BF.eat=Date.now()+350;BF.revClose();BF.revClose=null}if(!G||e.button>0)return;const c=e.target.closest('.mine .hand [data-card],.mine .gear [data-card]');if(!c||UI.sell||c.classList.contains('carry'))return;const id=+c.dataset.card;
  if(!bfMoves(viewSeat(),id).length)return;BF.down={id,x:e.clientX,y:e.clientY,el:c,pid:e.pointerId}},{passive:true});
document.addEventListener('pointermove',e=>{const d=BF.down;if(!d||d.pid!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!BF.drag){if(Math.hypot(dx,dy)<10)return;if(e.pointerType==='touch'&&Math.abs(dx)>Math.abs(dy)*1.2&&(d.el.closest('.gear')||d.el.closest('.hand.scrolls'))){BF.down=null;return}
    const r=d.el.getBoundingClientRect();const g=d.el.cloneNode(true);g.className+=' bfghost';g.removeAttribute('data-card');g.style.width=r.width+'px';document.body.appendChild(g);
    BF.drag={id:d.id,g,ox:d.x-r.left,oy:d.y-r.top,w:r.width,h:r.height};BF.pick=null;bfFinger(null);bfMark();d.el.classList.add('bf-lift')}
  const D=BF.drag;D.g.style.transform=`translate(${e.clientX-D.w/2}px,${e.clientY-D.h*.75}px) scale(1.12) rotate(${Math.max(-10,Math.min(10,dx/12))}deg)`;
  D.g.style.visibility='hidden';const u=document.elementFromPoint(e.clientX,e.clientY);D.g.style.visibility='';const z=u&&u.closest('[data-bfz]');
  document.querySelectorAll('.bf-over').forEach(x=>{if(x!==z)x.classList.remove('bf-over')});if(z)z.classList.add('bf-over');D.over=z;if(e.cancelable)e.preventDefault()},{passive:false});
function bfEnd(e,cancel){const D=BF.drag;BF.down=null;if(!D)return;BF.drag=null;BF.eat=Date.now()+350;
  // the board may have re-rendered during the drag (a computer move): find the target again under the finger
  let z=null;if(!cancel){g0:{D.g.style.visibility='hidden';const u=e&&e.clientX!=null?document.elementFromPoint(e.clientX,e.clientY):null;D.g.style.visibility='';const t=u&&u.closest('[data-bfz]');if(t){z=t.dataset.bfz;break g0}if(D.over&&D.over.isConnected)z=D.over.dataset.bfz}}const g=D.g;
  if(z){const r=g.getBoundingClientRect();g.remove();document.querySelectorAll('.bf-lift').forEach(x=>x.classList.remove('bf-lift'));bfDrop(D.id,z,r)}
  else{const src=document.querySelector(`.mine [data-card="${D.id}"]`);const r=src&&src.getBoundingClientRect();
    if(r&&BF.motion()){const a=g.animate([{transform:g.style.transform},{transform:`translate(${r.left}px,${r.top}px) scale(1)`}],{duration:220,easing:'ease-out'});a.onfinish=()=>g.remove()}else g.remove();
    document.querySelectorAll('.bf-lift').forEach(x=>x.classList.remove('bf-lift'));bfMark();if(!cancel){bfSay('Not there: drop it on a glow');const l=document.querySelector('#prompt .bfline');if(l&&BF.motion())l.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:240,iterations:2})}}}
document.addEventListener('pointerup',e=>bfEnd(e,false));document.addEventListener('pointercancel',e=>bfEnd(e,true));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(BF.pick!=null||BF.ask)){BF.pick=null;BF.ask=null;bfMark()}});

// a rival's door or fight: if none of your cards could change anything, don't ask (the card-less "Let it be" was a chore)
(function(){const _ap=autoPass;autoPass=function(){_ap();if(!G||G.mode==='net')return;
  for(let k=0;k<12&&G&&!G.winner;k++){const s=sideToAct();if(s<0||!P(s).human||G.q)return;if(!(G.phase==='window'||(G.phase==='combat'&&G.cb&&G.cb.stage==='others')))return;if(G.cb&&winThreat(G.cb))return;
    const vm=validMoves(s);const pass=vm.find(m=>m.act==='pass');if(!pass)return;
    // before a trailing rival's door (lower level than you, not near the win) don't stop for curses either
    const calm=G.phase==='window'&&P(G.active).lvl<P(s).lvl&&P(G.active).lvl<8;if(!calm&&vm.some(m=>m!==pass&&(m.card==null||(!bfHarm(m)&&bfZone(m,s)))))return;
    const r=performMove(pass,s);if(!r||!r.success)return}}})();
// the "You gave away…" note stays for a few seconds even when skipped prompts move the game on at once
autoNoteHTML=function(){const a=UI.autoNote;if(!a||!G)return '';if(!a.at)a.at=Date.now();return a.ln===G.ln||Date.now()-a.at<8000?`<div class="since autonote" role="status">${a.t}</div>`:''};

// the status chip: during a rival's fight it is their fight, not "your move"
(function(){const _dt=dockTitle;dockTitle=function(me){const cb=G&&G.cb;const s=G?sideToAct():-1;if(cb&&!G.winner&&s===me&&me>=0&&cb.who!==me&&cb.help!==me)return P(cb.who).nm+'’s fight: meddle?';if(G&&!G.winner&&G.phase==='window'&&s===me&&G.active!==me)return curPl().nm+'’s door: curse?';return _dt(me)}})();
// the first game with "teach me" starts against Easy computers (still changeable on the start screen)
(function(){if(UI.lvl||/jsdom/i.test(navigator.userAgent||''))return;let first=true;try{first=!localStorage.getItem('dkd_learned')&&!localStorage.getItem('dkd_bf')}catch(e){}if(first){UI.lvl='easy';if(!G)render()}})();
// ---------------------------------------------------------------- the Goal card: one sentence on how to win, three on how to climb.
// Opens at the start of the first game on this device and whenever the level strip at the top is tapped. Any tap closes it (it never times out).
const GOAL_TXT={get win(){return `Be the first hero to reach level ${R.WIN}.`},get pts(){return ['Beat a monster: go up a level (big ones give 2).',`Sell ${sellMin().toLocaleString('en')} gold of items: go up a level.`,ep()?`Levels ${R.CAPL+1} and ${R.WIN} only come from beating monsters.`:`Level ${R.WIN} only comes from beating a monster.`]}};
function dkGoal(){if(document.getElementById('dkgoal'))return;const o=document.createElement('div');o.id='dkgoal';o.setAttribute('role','dialog');o.setAttribute('aria-label','How to win');
  const me=typeof viewSeat==='function'&&G?viewSeat():-1;const lv=me>=0&&G.pl[me]?G.pl[me].lvl:1;
  o.innerHTML=`<div class="dkg paper"><p class="dkgk">How to win</p><p class="dkgw">${GOAL_TXT.win}</p><ul>${GOAL_TXT.pts.map(t=>`<li>${t}</li>`).join('')}</ul><p class="dkgy">You are level <b>${lv}</b> of ${R.WIN}</p><button class="btn primary" type="button">Got it</button></div>`;
  document.body.appendChild(o);UI.goalAt=Date.now();const gb=o.querySelector('button');if(gb){gb.addEventListener('click',()=>dkGoalClose());try{gb.focus({preventScroll:true})}catch(e){}}}   // keyboard and Enter close it too, not only a finger
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('dkgoal'))dkGoalClose()});
function dkGoalClose(){const o=document.getElementById('dkgoal');if(o)o.remove()}
if(typeof uiAct==='function'){const _ug=uiAct;uiAct=function(){dkGoalClose();return _ug.apply(this,arguments)}}   // a move made by keyboard closes it too
document.addEventListener('pointerdown',e=>{const o=document.getElementById('dkgoal');if(o&&Date.now()-(UI.goalAt||0)>250){e.preventDefault();e.stopPropagation();setTimeout(dkGoalClose,0);return}
  if(e.target.closest&&e.target.closest(document.documentElement.classList.contains('ph')?'#phchip':'#phchip,#docktitle')&&!PB.cur&&!document.querySelector('.gxh-bub,.gxh-card,#bfrev')&&typeof G!=='undefined'&&G)dkGoal()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')dkGoalClose()});
(function(){const r0=render;render=function(){const x=r0.apply(this,arguments);try{if(G&&!G.tut&&!(typeof tutOn==='function'&&tutOn())&&G.mode!=='ai'&&G.mode!=='net'&&UI.goalGid!==G.gid&&G.turn<=1&&G.phase==='setup'&&!/[?&]scn=/.test(location.search)){UI.goalGid=G.gid;setTimeout(()=>{if(!G||G.tut||(typeof tutOn==='function'&&tutOn())||(typeof TUTG!=='undefined'&&TUTG))return;let seen=0;try{seen=localStorage.getItem('dkd_goal');localStorage.setItem('dkd_goal','1')}catch(e){}if(!seen)dkGoal()},600)}}catch(e){}return x}})();
// a coach bubble or lesson card just closed: the finger that tapped "Got it" may tap again on the card that was under it; swallow that for a moment (review r2 #7)
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(!b||b.closest('#prompt,.gx-bar,#gxr'))return;if(/^(Got it|OK|Next|Close|Done)\b/i.test((b.textContent||'').trim()))setTimeout(()=>{BF.eat=Math.max(BF.eat||0,Date.now()+350)},0)},true);

// ===================== part 14: music per screen + the Music picker =====================
// Slots: tavern = title/menu, main = the game, fight = the last round, victory / defeat = the end card. Each has a saved choice: a, b, shuffle or off.
const MSLOTS=[['tavern','Menu'],['main','Game'],['fight','Final round'],['victory','Victory'],['defeat','Defeat']];
const MTITLE={'tavern-a':'The Gilded Hall at Midnight','tavern-b':'Whispers Beneath the Throne','tavern-short-a':'Short menu loop A','tavern-short-b':'Short menu loop B','main-a':'The Quiet Ledger','main-b':'Velvet Daggers','fight-a':'Siege of the Glass Kingdom','fight-b':'Thornfield Advance','victory-a':'All Hail the Victor','victory-b':'Fanfare for a New King','defeat-a':'Lanterns in the Frostwood','defeat-b':'A Lullaby for Empty Halls'};
const MDEF={tavern:'all',main:'all',fight:'all',victory:'a',defeat:'a'};
const MS={pick:Object.assign({},MDEF),res:{},sh:{},want:null,wslot:null,prev:null,prevT:0,last:null,since:0};
// 'all' = shuffle through every looping song (menu, game and final-round tracks), a new one every ~2.5 min
const MLOOPS=['tavern','main','fight'],MALL=Object.keys(MTITLE).filter(k=>MLOOPS.includes(k.split('-')[0])),MALL_MS=150000;
try{Object.assign(MS.pick,JSON.parse(localStorage.getItem('tb_mpick')||'{}'))}catch(e){}
function musicWant(){const st=$('#start');if(!G||!UI.started||(st&&!st.hidden))return ['tavern',0];
  if(G.over){const me=vs(),single=NET.on||humans().length===1,won=single?G.over.winner===me:humans().length!==0;return [won?'victory':'defeat',1]}
  return [G.round>=G.rounds?'fight':'main',0]}
function musicName(slot){const c=MS.pick[slot]||MDEF[slot];if(c==='off')return '-';
  if(c==='all'){if(!MS.res[slot]){const pool=MALL.filter(k=>k!==MS.last);MS.res[slot]=pool[Math.floor(Math.random()*pool.length)]}return MS.res[slot]}
  if(c==='shuffle'){if(!MS.res[slot]){MS.sh[slot]=MS.sh[slot]===undefined?(Math.random()<.5?0:1):1-MS.sh[slot];MS.res[slot]=slot+'-'+'ab'[MS.sh[slot]]}return MS.res[slot]}
  return slot+'-'+(c==='b'?'b':'a')}
function musicPick(slot,c){MS.pick[slot]=c;MS.res[slot]=null;try{localStorage.setItem('tb_mpick',JSON.stringify(MS.pick))}catch(e){}
  if(window.GA&&c!=='off'&&c!=='shuffle'&&c!=='all')try{GA.preload(musicName(slot))}catch(e){}
  if(MS.wslot===slot&&!MS.prev){MS.want=null;musicSync()}}
// one cross-faded track at a time; called from a slow tick, the first tap, and after the music button or a pick
function musicSync(){try{PX.tick()}catch(e){}
  if(!window.GA||!UI.music||MS.prev)return;const w=musicWant();if(MS.wslot!==w[0]){MS.wslot=w[0];MS.res[w[0]]=null}
  else if(MS.pick[w[0]]==='all'&&!w[1]&&MS.since&&Date.now()-MS.since>MALL_MS)MS.res[w[0]]=null;
  const n=musicName(w[0]);if(MS.want===n)return;MS.want=n;MS.since=Date.now();if(n!=='-')MS.last=n;
  if(n==='-'){GA.music(null,{fade:1});return}
  GA.music(n,{fade:w[1]?.6:1,once:!!w[1]});
  if(w[0]==='tavern'||w[0]==='main'){setTimeout(()=>{try{const nx=w[0]==='tavern'?'main':'fight',c=MS.pick[nx];if(c!=='off'&&c!=='shuffle'&&c!=='all')GA.preload(musicName(nx))}catch(e){}},4000)}}
function musicPreview(slot){if(!window.GA||!UI.music||MS.wslot===slot)return;try{GA.unlock()}catch(e){}const n=musicName(slot);if(n==='-')return;
  clearTimeout(MS.prevT);MS.prev=slot;MS.want=null;GA.music(n,{fade:.5,once:true});
  MS.prevT=setTimeout(()=>{MS.prev=null;MS.want=null;musicSync();renderMusic()},8000)}
function musicPreviewStop(){if(!MS.prev)return;clearTimeout(MS.prevT);MS.prev=null;MS.want=null;musicSync()}
function renderMusic(){const b=$('#musbody');if(!b)return;const on=UI.music;let vol=.5;try{vol=GA.state().musVol}catch(e){}
  const rows=MSLOTS.map(([k,nm])=>{const cur=MS.pick[k],act=MS.wslot===k&&on&&cur!=='off';
    const ch=['a','b'].map(v=>'<button class="mchip'+(cur===v?' on':'')+'" data-a="mpick" data-s="'+k+'" data-c="'+v+'">'+esc(MTITLE[k+'-'+v])+'</button>');
    ch.push('<button class="mchip'+(cur==='shuffle'?' on':'')+'" data-a="mpick" data-s="'+k+'" data-c="shuffle">⇄ Shuffle</button>',(MLOOPS.includes(k)?'<button class="mchip'+(cur==='all'?' on':'')+'" data-a="mpick" data-s="'+k+'" data-c="all">⇄ All songs</button>':''),'<button class="mchip'+(cur==='off'?' on':'')+'" data-a="mpick" data-s="'+k+'" data-c="off">Off</button>');
    const pv=MS.prev===k?'<button class="mchip prev" data-a="mprevx" data-s="'+k+'">■ Stop preview</button>':(!act&&cur!=='off'&&on?'<button class="mchip prev" data-a="mprev" data-s="'+k+'">▶ Preview</button>':'');
    return '<div class="mrow2"><h5>'+nm+(act?' <small>playing now</small>':'')+'</h5><div class="mchips">'+ch.join('')+pv+'</div></div>'}).join('');
  const h='<div class="music"><div class="mtop"><button class="mchip'+(on?' on':'')+'" data-a="mmus">Music: '+(on?'on':'off')+'</button><label class="mvol">Volume <input type="range" id="mvol" min="0" max="1" step="0.05" value="'+vol+'" aria-label="Music volume"></label></div><div class="mtop"><button class="mchip'+(MLOOPS.every(k=>MS.pick[k]==='all')?' on':'')+'" data-a="mall">⇄ Shuffle all songs</button></div>'+rows+'</div>';
  if(b._h!==h){b._h=h;b.innerHTML=h}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mvol'&&window.GA)GA.setVolume('music',+e.target.value)});
// ---- a tap on the tutorial's Next button is never dropped: the kit ignores taps in the first 600 ms of a new bubble (gesture tail); this keeps the
// tap and presses Next as soon as the bubble can take it (within ~0.6 s), and the button shows it was pressed at once.
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.gxt-next');if(!b||typeof GXT==='undefined'||!GXT.active())return;
  const i0=GXT.index();b.classList.add('gxt-pressed');b.style.transform='scale(.94)';b.style.filter='brightness(1.25)';
  const bub=b.closest('.gxt-bub');clearInterval(UI._nextQ);
  setTimeout(()=>{if(!GXT.active()||GXT.index()!==i0||GXT.state().phase!=='show')return;   // the kit took the tap itself: nothing to keep
    const t0=Date.now();clearInterval(UI._nextQ);UI._nextQ=setInterval(()=>{if(!GXT.active()||GXT.index()!==i0||!bub||!bub.isConnected||Date.now()-t0>900){clearInterval(UI._nextQ);return}try{GXT.next()}catch(x){}},110)},0)},true);
document.addEventListener('pointerdown',e=>{if(UI._nextQ&&!(e.target&&e.target.closest&&e.target.closest('.gxt-next'))){clearInterval(UI._nextQ);UI._nextQ=0}},true);
// ---- an info sheet never swallows a tap: a tap on its body (not on one of its buttons) closes it, so the board under it is back at once
document.addEventListener('click',e=>{if(!UI.pop||!G||!UI.started)return;const t=e.target;if(!t||!t.closest||!t.closest('#ppop'))return;
  if(t.closest('button,a,input,select,[data-a],[data-kc],.pp-scroll,[role=button]'))return;closePop();e.stopPropagation()},true);

// A coach bubble sits over the seat chips on short phones: when its OK tap removes it on pointerup, the browser's click can land on the chip underneath (opening a rival sheet).
// The first click after a press on a bubble is swallowed unless it is on the bubble itself. (Separate from the ui5 click-replay logic.)
document.addEventListener('pointerdown',e=>{UI._bubT=(e.target&&e.target.closest&&e.target.closest('.gxh-bub'))?Date.now()+700:0},true);
document.addEventListener('click',e=>{const t=UI._bubT;if(!t)return;UI._bubT=0;if(Date.now()<t&&!(e.target&&e.target.closest&&e.target.closest('.gxh-bub'))){e.stopPropagation();e.preventDefault()}},true);

// ---- F16: a tap on a region always answers. The region lights up as SELECTED for a moment (a tap that cannot act yet also says why), and in the fight order the picked regions stay marked.
(function(){const st=document.createElement('style');st.textContent='.tbx-pan g.rsel rect{stroke:#fff!important;stroke-width:9!important;stroke-opacity:1!important;stroke-dasharray:none!important;fill:#ffe9a0!important;fill-opacity:.4!important;animation:none!important}';document.head.appendChild(st);
  const flash=(r,ms)=>{try{const g=MAP.pan&&MAP.pan.querySelector('[data-reg="'+r+'"]');if(!g)return;g.classList.add('rsel');clearTimeout(g._sT);g._sT=setTimeout(()=>{if(!(UI.ord||[]).includes(r))g.classList.remove('rsel')},ms||900)}catch(e){}};
  const why=r=>{const M=UI.bf;if(!M||!M.kind)return 'Not now.';if(M.kind==='place'||M.kind==='tie'){if(UI.hand==null)return 'First tap a card in your hand, then tap a region.';if(M.kind==='place'){const rs=[...new Set((M.mv||[]).filter(x=>x.r!=null).map(x=>x.r))];if(rs.length===1&&rs[0]!==r)return REG[rs[0]].replace(/^The /,'')+' first: fill from top to bottom.'}return 'That card cannot go to '+REG[r]+'.'}if(M.kind==='menu')return 'Pick a Supporter button first.';return 'Not now: finish the step above first.'};
  const rt=regionTap;regionTap=function(r){const ok=rt.apply(this,arguments);flash(r);if(ok===false&&G&&UI.started&&!UI.card){try{const M=UI.bf;if(M&&M.kind&&viewSeatForQ()!=null)bfMsg(why(r))}catch(e){}}return ok};
  const ah=applyHl;applyHl=function(){ah.apply(this,arguments);try{if(MAP.pan)MAP.pan.querySelectorAll('[data-reg]').forEach(g=>{g.classList.toggle('rsel',(UI.ord||[]).includes(+g.getAttribute('data-reg')))})}catch(e){}}})();

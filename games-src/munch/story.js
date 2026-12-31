// ---------- the table you can follow: a level track with pawns, one token family, and rivals' turns told one event at a time ----------
// Rules, engine and AI are untouched. performMove() still changes G at once; each log line also keeps a snapshot, and render() shows those
// snapshots in order (PB) before the live game: one event, one caption, source and target lit. Events play by themselves (a tap hurries them);
// a rival's turn ends with one summary that waits for Continue at normal speed (Menu: Rivals' turns).
const PB={tn:null,q:[],cur:null,last:null,rec:null,gid:null,me:0,t:0};
const p2Anim=()=>typeof ANIM!=='undefined'&&!!ANIM&&!/jsdom/i.test(navigator.userAgent||'')&&AIDELAY>0;
// normal speed waits for the player at each summary; slow and fast play on by themselves (so do watching the computer, lessons and tests with a short AIDELAY)
const p2Wait=()=>!!G&&G.mode!=='ai'&&(UI.speed||1)===1&&AIDELAY>=600;
// ---- one die: the same ivory face with dark pips in the tray (3D), the caption and the diary (flat) ----
const P2PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const p2Die=v=>`<span class="p2die" role="img" aria-label="die showing ${v}">${[0,1,2,3,4,5,6,7,8].map(k=>P2PIP[v]&&P2PIP[v].includes(k)?'<i></i>':'<s></s>').join('')}</span>`;
// ---- captions: who did what, in at most 12 words ----
const P2SHORT=[[/^— (.+?)'s turn.*$/,"$1's turn"],[/ is hit by a curse: ([^.]+)\..*$/,' is cursed: $1'],[/^(.+? curses .+?: [^.]+)\..*$/,'$1'],
  [/ sells (.+?) for (\d+) gold.*?\. \+(\d+) level.*$/,' sells $1: level +$3'],[/ kicks the door and finds (.+?)\. It goes to hand\.$/,' finds $1 behind the door'],[/ kicks open the door and finds a portal: (.+?)\.$/,' finds a portal: $1'],[/^(You are out of the dungeon)\. .*$/,'$1'],
  [/ kicks open the door and finds (.+?) \(level (\d+)\)\.$/,' finds $1, strength $2'],[/ goes looking for trouble with (.+?) \(level (\d+)\)\.$/,' picks a fight: $1, strength $2'],
  [/ is ready to fight\. .*$/,' is ready to fight'],[/ makes (.+?) (tougher|weaker) with (.+?) \((.+?)\)\.$/,' makes $1 $2: $4'],[/ rolls (\d)( \+?-?\d+)? to escape .+?: (.*)$/,' rolls $1$2: $3'],
  [/ loots the room and draws .*$/,' loots the room: 1 door card'],[/^(New dungeon: [^.]+)\. .*$/,'$1'],[/ conjures an illusion of (.+?): \+(\d+)\.$/,' adds an illusion: $1, +$2'],[/ sings for (.+?): (\d) against (\d)\. (.*)$/,' sings, $2 to $3: $4'],[/ can't pay .*? Loses (.*)$/,' can’t pay: loses $1'],[/^💀 (.+? dies).*$/,'$1!'],[/^Mishap from [^.]+\. /,'Mishap: '],[/ won't sue a fellow Thief.*$/,' won’t sue a Thief and leave'],[/loses all items and a level/,'loses items and a level'],[/ \((charity|tax|to make room)\)/,''],[/ \(Halfling double price\)/,''],[/ finds a loophole: (.+?) is worn .*$/,' cheats: wears $1'],[/ plays (.+?): go(?:es)? up a level\.$/,' plays $1: level +1'],[/ plays (.+?): (.+?) brings a date!$/,' plays $1: a second $2 joins'],[/ plays (.+?): (.+?) goes up a level\.$/,' gives $2 a level'],[/ rolls (\d) and gets caught stealing .*$/,' rolls $1: caught stealing, level −1'],[/ rolls (\d) and steals (.+?) from .*$/,' rolls $1: steals $2'],[/ carries (.+?)\. Not worn.*$/,' carries $1, not worn'],[/, offering (\d)/,': offers $1'],[/ and gives? .* treasures?\.$/,'']];
function p2You(t,nm){const e=nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const base=v=>({is:'are',has:'have',goes:'go',does:'do',"can't":'can’t'}[v]||(/ies$/.test(v)?v.slice(0,-3)+'y':/(ss|sh|ch|x)es$/.test(v)?v.slice(0,-2):/[^s]s$/.test(v)?v.slice(0,-1):v));
  return t.replace(new RegExp(`${e}['’]s`,'g'),'your').replace(new RegExp(`^${e} (\\S+)`),(m,v)=>'You '+base(v)).replace(/^(You .*? and )(\w+s)\b/,(m,a,v)=>a+base(v)).replace(new RegExp(`\\b${e}\\b`,'g'),'you').replace(/^(You .*): gets away!/,'$1: you get away!').replace(/\byou gets\b/gi,m=>m[0]+'ou get').replace(/([.!] )you\b/g,'$1You').replace(/^./,x=>x.toUpperCase())}
function p2Cap(l){let t=l.t;for(const [r,x] of P2SHORT)t=t.replace(r,x);if(bfCap(t,12)!==t)t=t.split(/(?<=[.!])\s/)[0];const me=PB.me;if(me>=0&&G.pl[me]&&P(me).human&&G.mode!=='ai')t=p2You(t,P(me).nm);return bfCap(t.replace(/\.$/,''),12)}
// the card an event is about: the longest card name in the line
let p2Names=null;function p2Card(t){if(!p2Names||p2Names.gid!==G.gid){const m={};Object.keys(G.C).forEach(i=>{const n=cd(+i).n;if(!(n in m))m[n]=+i});p2Names={gid:G.gid,l:Object.entries(m).sort((a,b)=>b[0].length-a[0].length)}}
  if(/^—|discards \d|charity|loots the room|^New dungeon/.test(t))return null;for(const [n,i] of p2Names.l){const k=t.indexOf(n);if(k>=0&&!/\w/.test(t[k-1]||' ')&&!/\w/.test(t[k+n.length]||' '))return i}return null}
const p2Who=l=>l.s>=0?l.s:(G?G.active:-1);
const p2Tgt=l=>{if(l.tgt!==undefined)return l.tgt;const s=p2Who(l);const o=G.pl.find(p=>p.i!==s&&!p.gone&&new RegExp(`\\b${p.nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`).test(l.t));return o?o.i:-1};
// ---- recording: one snapshot per log line ----
function storyLog(s,t){if(PB.rec)PB.rec.push({s,t,g:JSON.stringify(G),fx:UI.fx.length?UI.fx[UI.fx.length-1].at:0})}
function storyRec(act,seat){if(PB.rec||PB.sim||PB.skip||!p2Anim()||!G||G.mode==='net')return act();
  if(!PB.q.length&&!PB.cur)PB.me=mySeat();const s=seat===undefined?sideToAct():seat;PB.rec=[];let r;try{r=act()}finally{let fr=PB.rec;PB.rec=null;
    if(r&&r.success&&fr.length){fr[fr.length-1].g=JSON.stringify(G);fr.forEach((f,i)=>f.fx=i<fr.length-1?fr[i+1].fx-.0001:1e18);const own=s===PB.me&&P(s).human;
      if(own&&fr.length===1&&!/^— /.test(fr[0].t)&&!PB.q.length&&!PB.cur&&!PB.tn)return r;   // your own single event is the live table
      fr=p2Cut(fr,own);if(fr.length){fr[fr.length-1].fx=1e18;PB.gid=G.gid;PB.q.push(...fr);UI.busy=1}}}
  return r}
// ---- a rival's turn: up to three key events play by themselves, the rest is only counted, then ONE summary waits (f.w) ----
const P2KEY=/ kicks open two doors: | finds .+\(level \d+\)\.$| goes looking for trouble | is hit by a curse| defeats | sees off | gets away| caught!$|^💀|^New dungeon: | tames | agrees: | says no and keeps /;
const P2HURT=/ curses | backstabs | steals | borrows | now has to fight| tougher with | for the monsters\./,P2LOSS=/ loses | is left without | becomes | is now | drops to | trampled|^💀/;
const p2Named=(t,i)=>i>=0&&new RegExp(`(^|[^\\w])${G.pl[i].nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?!\\w)`).test(t);
// did this line do something to the player? (a rival's card on them, or what they lost by it)
const p2Hit=(f,me)=>me>=0&&(f.s!==me&&P2HURT.test(f.t)&&(p2Named(f.t,me)||/ tougher with | for the monsters\./.test(f.t)&&!!G.cb&&G.cb.who===me)||f.s===me&&P2LOSS.test(f.t));
function p2Cut(fr,own){const me=PB.me;if(me<0||!P(me).human)return fr;const out=[];
  for(const f of fr){const T=PB.tn;
    if(/^— /.test(f.t)){if(T)out.push(p2Sum(T,f));const g=f.s>=0&&f.s!==me&&!P(f.s).human?JSON.parse(f.g).pl:null;PB.tn=g?{s:f.s,lv:g[f.s].lvl,hits:[],did:[],n:0}:null;continue}
    if(!T){if(own&&/ is hit by a curse/.test(f.t))continue;if(own||p2Hit(f,me)||P2KEY.test(f.t))out.push(f);if(!own&&p2Hit(f,me)){out.forEach(x=>x.w=0);f.w=1}continue}
    const hit=p2Hit(f,me);if(hit)T.hits.push(f);p2Did(T,f);if(hit||T.n<3&&P2KEY.test(f.t)){out.push(f);T.n++}}
  return out}
// what the rival did, in words for the summary
function p2Did(T,f){if(f.s!==T.s)return;const t=f.t;let m;if(/ finds .+\(level \d+\)\.$| goes looking for trouble /.test(t))T.met=1;const add=x=>{if(!T.did.includes(x))T.did.push(x)};
  if(/ sells .*level/.test(t))add('sells items');else if(m=t.match(/ plays (.+?): goe?s? up a level/))add('plays '+m[1]);else if(m=t.match(/ defeats (.+?)(?: with .+ help)?(?: \(.*\))?!$/))add('beats '+m[1]);
  else if(m=t.match(/ to escape (.+?): (gets away|caught)/))add((m[2]==='caught'?'is caught by ':'runs from ')+m[1]);else if(m=t.match(/ is hit by a curse: ([^.]+)\./))add('hits a curse');else if(m=t.match(/ tames (.+?) and rides/))add('tames '+m[1]);else if(/^💀/.test(t))add('dies')}
// what happened to the player: who, what, and the loss (a lasting curse has no loss line: its own words say what it does)
function p2Hurt(hits){const w=hits.map(p2Cap),c=hits.find(f=>/ curses /.test(f.t)),i=c?p2Card(c.t):null;if(i!=null&&!hits.some(f=>P2LOSS.test(f.t)))w.push(cd(i).x.split(/(?<=\.)\s/)[0].replace(/\.$/,''));return w.join('. ')+'.'}
function p2Sum(T,f){const p=JSON.parse(f.g).pl[T.s],h=T.hits,key=h.find(x=>x.s!==PB.me&&p2Card(x.t)!=null)||h.find(x=>p2Card(x.t)!=null);
  const did=T.did.slice(-2).join(' and ')||(T.met?'gets out of a fight':'finds no fight'),lv=p.lvl===T.lv?`still level ${p.lvl}`:`level ${T.lv} to ${p.lvl}`;
  return {s:T.s,t:`${P(T.s).nm} ends the turn.`,g:f.g,fx:f.fx,w:1,hurt:h.length?p2Hurt(h):'',sum:h.length?`${P(T.s).nm}: ${lv}.`:`${P(T.s).nm} ${did}: ${lv}, strength ${pStr(p)}.`,card:key?p2Card(key.t):null,tgt:h.length?PB.me:-1}}
// set-up: all rivals gear up at once, so the first thing after Ready is your own door. Only what they did to you stops the game.
function storyGear(){if(G.phase!=='setup'||G.mode==='net'||!p2Anim()||PB.skip)return false;const me=PB.me=mySeat();PB.sim=1;const n0=G.ln||0;let n=0;
  try{for(;n<200&&G.phase==='setup'&&!P(sideToAct()).human;n++){const s=sideToAct(),m=aiMove(s);if(!m||!performMove(m,s).success)break}}finally{PB.sim=0}
  if(!n)return false;const h=G.log.filter(l=>l.n>n0&&p2Hit(l,me)).reverse();
  // rivals who gained a level unseen: up to two, oldest first, shown without waiting
  const up=G.log.filter(l=>l.n>n0&&l.s>=0&&l.s!==me&&/plays .+?: go(?:es)? up a level|sells .*level/.test(l.t)).reverse().slice(0,2);
  if(up.length){up.forEach(l=>PB.q.push({s:l.s,t:l.t,g:JSON.stringify(G),fx:1e18}));PB.gid=G.gid;UI.busy=1}
  if(h.length){const a=h.find(l=>l.s!==me)||h[0];PB.gid=G.gid;PB.q.push({s:a.s,t:`${P(a.s).nm} gears up.`,g:JSON.stringify(G),fx:1e18,w:1,hurt:p2Hurt(h),sum:'',card:p2Card(a.t),tgt:me});UI.busy=1}
  return true}
function p2Reset(){clearTimeout(PB.t);PB.tn=null;PB.q=[];PB.cur=null;PB.last=null;UI.busy=0}
// back to the live game: draw the table afresh (the fight buttons were moved off it, so an unchanged table would leave them lost)
function p2Live(){PB.cur=null;UI.busy=0;const a=$('#app');if(a)a._h=null;if(G)render()}
function p2Flush(){if(!PB.cur&&!PB.q.length)return;clearTimeout(PB.t);PB.q=[];p2Live()}
// skip: the rivals finish unseen (the diary has it all) and the table stops at the player's next decision
function p2Skip(){if(!G)return;PB.skip=1;PB.tn=null;PB.last=null;p2Flush();schedule()}
// how long an event stays (when it does not wait): time to read it, never under 1.2 s at normal speed; a die needs its tumble first. AIDELAY (600) is the pace knob.
function p2Dwell(l){const w=(l.w&&l.sum!==undefined?l.hurt+' '+l.sum:p2Cap(l)).split(/\s+/).length;const ms=Math.max(1500,900+190*w)+(/ rolls \d/.test(l.t)?1000:0)+(p2Card(l.t)!=null?500:0);return ms/(G&&G.les?1:UI.speed||1)*Math.min(1,AIDELAY/600)}
function p2Next(){clearTimeout(PB.t);if(!G||PB.gid!==G.gid){p2Reset();return}
  if(PB.q.length){PB.cur=PB.q.shift();PB.last={...PB.cur,g:0};render();sounds();document.querySelectorAll('.bffloat').forEach((e,i)=>{if(e.dataset.ev&&e.dataset.ev!==PB.cur.t)e.remove()});if(!(PB.cur.w&&p2Wait()))PB.t=setTimeout(p2Tick,p2Dwell(PB.cur))}
  else{p2Live();sounds();schedule()}}
// a door reveal, a boss clip or an open panel holds the story until it is gone
function p2Tick(){if(document.getElementById('bfrev')||BF.clip||BF.kicking||GX.open||window.GXR&&GXR.isOpen()){PB.t=setTimeout(p2Tick,200*Math.min(1,AIDELAY/600));return}p2Next()}
// taps while an event is on show: a card tells what it is, the bars and panels work, anything else shows the next event
function p2Tap(e){if(!PB.cur||!G||!e.isTrusted)return;const t=e.target;
  if(document.getElementById('bfrev')){e.stopPropagation();e.preventDefault();if(e.type==='click'&&BF.revClose){BF.revClose();BF.revClose=null;p2Next()}return}   // the tap closes the door reveal first; what it told is not told again
  if(!t.closest||t.closest('#gxr,.dung,[data-a="trademode"],.gx-bar,.gx-drawer,.gx-scrim,#modal,.dlg,#dkgoal,#bfrev,#bfclip,.opps,.trk,.mine .top,[class*=gxst],[class*=gxh],[class*=gxdev],[id^=gxdev]'))return;
  e.stopPropagation();if(e.type!=='click')return;e.preventDefault();const c=t.closest('[data-card]');if(c){UI.zoom=+c.dataset.card;render();return}p2Next()}
addEventListener('pointerdown',p2Tap,true);addEventListener('click',p2Tap,true);

// ---- the level track: ten steps, one pawn per hero ----
// the epic game has 20 steps: the first ten until somebody stands on level 10, then level 10 (and below) to 20
function trackHTML(me){const seats=G.pl.filter(p=>!p.gone),up=ep()&&seats.some(p=>p.lvl>=10),lo=up?10:1,hi=ep()&&!up?10:R.WIN;const at=n=>seats.filter(p=>Math.max(lo,Math.min(p.lvl,hi))===n).sort((a,b)=>(a.i===me)-(b.i===me));
  let h='';for(let n=lo;n<=hi;n++){const a=at(n);const who=a.map(p=>p.i===me?'you':p.nm).join(', ');
    h+=`<button class="sp${n===R.WIN?' goal':''}" data-sp="${n}" aria-label="Level ${n}${up&&n===lo?' and below':''}: ${who?esc(who):'nobody here'}"><span class="pw" style="--k:${a.length}">${a.map((p,k)=>`<span class="pawn" data-pawn="${p.i}" style="--c:${PCOL[p.i]};--i:${k}">${bfAv(p,'pwi')}</span>`).join('')}${a.length>1?`<b class="pn">${a.length}</b>`:''}</span><span class="sn">${n===R.WIN?ic('trophy'):''}${up&&n===lo?'≤':''}${n}</span></button>`}
  return `<div class="trk"${hi-lo!==9?` style="--n:${hi-lo+1}"`:''} aria-label="Level track: first to ${R.WIN} wins">${h}</div>`}
const p2Pawns=()=>{const m={};document.querySelectorAll('.trk [data-pawn]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)m[e.dataset.pawn]={x:r.left,y:r.top}});return m};
// a pawn walks from its old step to the new one, never jumps there
function p2Walk(was,w0){if(!BF.motion()||w0!==innerWidth)return;const now=p2Pawns();for(const k in now){const a=was[k];if(!a||Math.abs(a.x-now[k].x)<24)continue;const dx=a.x-now[k].x,n=Math.max(1,Math.round(Math.abs(dx)/(innerWidth/11)));const f=[];
    for(let i=0;i<=n*2;i++)f.push({transform:`translate(${(dx*(1-i/(n*2))).toFixed(1)}px,${i%2?-14:0}px)`});const e=document.querySelector(`.trk [data-pawn="${k}"]`);e.parentElement.style.zIndex=5;e.animate(f,{duration:Math.min(1100,650+n*100),easing:'ease-in-out'})}}

// ---- the stage while nobody fights: the hero who acts, the card, and who it hits ----
const p2Hero=i=>{const p=P(i);return `<div class="bfbig p2h" style="--c:${PCOL[i]}">${bfAv(p,'bfbav')}<b class="bfbstr">${pStr(p)}</b><span class="bfblv">${p.lvl}</span><span class="p2n">${isMe(i)&&p.human?'You':esc(p.nm.split(/[ ,]/)[0])}</span></div>`};
function p2Stage(l){const s=p2Who(l);if(s<0||!G.pl[s])return '';const roll=/ rolls \d/.test(l.t)?rollHTML():'',c=roll?null:l.card!==undefined?l.card:p2Card(l.t),t=roll?-1:p2Tgt(l);UI.arRes=40;
  return `<div class="p2st${c!=null&&t>=0?' three':''}">${p2Hero(s)}${c!=null?`<div class="row p2c">${cardHTML(c,{})}</div>`:''}${roll}${t>=0?p2Hero(t):''}</div>`}
// the stage replaces the empty table while an event is on show, or while a rival is about to act
function storyArena(){if(!G||G.cb&&(G.cb.mons.length||!PB.cur)||G.winner||G.mode==='net')return '';const me=viewSeat(),l=PB.cur||(me>=0&&sideToAct()!==me&&p2Anim()?PB.last:null);return l?p2Stage(l):''}
// between two events the live game may allow a trade on a rival's turn (the page shows an older picture of it)
let p2G=null;const liveTrade=()=>{const g=G;try{if(p2G)G=p2G;return canTrade(PB.me)&&!G.les&&!(window.GXST&&GXST.active())}finally{G=g}};
// the caption takes the dock at the same moments
function storyPrompt(me){if(!G||G.winner||G.mode==='net')return '';const l=PB.cur||(me>=0&&sideToAct()!==me&&p2Anim()?PB.last:null);if(!l)return '';
  const s=p2Who(l),rm=/ rolls \d/.test(l.t);return `<div id="prompt" class="p2cap${rm?' roll':''}${l.w?' sum':''}${l.hurt?' hurt':''}">${s>=0?`<span class="p2av" style="--c:${PCOL[s]}">${bfAv(P(s),'pwi')}</span>`:''}<p class="p2t bfline">${l===PB.cur&&l.w&&p2Wait()?'':'Just watch: '}${l.w?`${l.hurt?`<b class="p2hurt">${esc(l.hurt)}</b> `:''}${esc(l.sum===undefined?p2Cap(l):l.sum)}`:esc(p2Cap(l))}</p>${l===PB.cur&&l.w&&p2Wait()?'<button class="btn primary p2next" data-a="p2next">Continue</button>'+(PB.me>=0&&liveTrade()?'<button class="btn" data-a="trademode">✋ Trade</button>':''):''}</div>`}
// a snapshot taken in the middle of a move may name nobody to act: it then shows the fighter
// draw the page: the event on show if there is one, else the live game (called by the last render wrapper, hlp.js)
function storyRender(draw,args){if(PB.skip&&(!G||G.winner||P(sideToAct()).human))PB.skip=0;if(!G||PB.gid!==null&&PB.gid!==G.gid)p2Reset();if(!PB.cur&&PB.q.length){p2Next();return}
  const was=p2Pawns(),w0=innerWidth,l=PB.cur,live=G,ls=UI.lastSeat,ps=UI.pass;let x;
  p2G=live;if(l){if(!l.o)l.o=JSON.parse(l.g);G=l.o;let s=sideToAct();if(s!==-1&&!G.pl[s]&&G.cb){G.cb.stage='act';s=sideToAct()}if(s>=0)UI.lastSeat=s;BF.pick=null;BF.ask=null}
  try{x=draw.apply(this,args);p2After(l)}finally{if(l){G=live;UI.lastSeat=ls;UI.pass=ps}}
  p2Walk(was,w0);return x}
function p2After(l){const H=document.documentElement;H.classList.toggle('p2-play',!!l);document.querySelectorAll('.p2-src,.p2-tgt').forEach(e=>e.classList.remove('p2-src','p2-tgt'));if(!G)return;
  const el=i=>i===viewSeat()?document.querySelector('.mine .bfhero'):document.querySelector(`#app .opps [data-opp="${i}"]`);
  if(l){const s=el(p2Who(l)),t=p2Tgt(l),e=t>=0&&el(t);if(s)s.classList.add('p2-src');if(e)e.classList.add('p2-tgt');
    if(PB.seen!==l){PB.seen=l;const c=document.querySelector('.p2st .p2c');if(c&&s&&BF.motion()){const a=s.getBoundingClientRect(),b=c.getBoundingClientRect();
      c.animate([{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(.25)`,opacity:.4},{transform:'none',opacity:1}],{duration:650,easing:'cubic-bezier(.2,.8,.3,1)'})}}}
  // a fight on a short phone table needs the room: the track steps aside until it is over
  H.classList.remove('p2-notrk');if(G.cb){const t=document.querySelector('.table');if(t&&t.getBoundingClientRect().height<330)H.classList.add('p2-notrk')}}
// ---- every piece answers a tap: the coin, the shield and the steps of the track ----
document.addEventListener('click',e=>{if(!G||!e.target.closest)return;if(e.target.closest('[data-a="p2next"]')){p2Next();return}if(PB.cur&&e.target.closest('#phchip')){p2Skip();return}if(BF.pick!=null||BF.ask||typeof rdTip!=='function')return;const me=viewSeat();const sp=e.target.closest('.trk .sp');
  if(sp){const n=+sp.dataset.sp;const who=G.pl.filter(p=>!p.gone&&(p.lvl===n||ep()&&n===10&&p.lvl<10&&G.pl.some(q=>q.lvl>=10))).map(p=>p.i===me?'You':p.nm+(p.lvl<n?` (${p.lvl})`:''));rdTip(sp,n===R.WIN?`Level ${R.WIN}: the first hero here wins.`:`Level ${n}: ${who.length?who.join(', ')+'.':'nobody here.'}`);return}
  if(me<0||!P(me))return;const m=e.target.closest('.mine .lv,.mine .bfstr');if(m)rdTip(m,m.classList.contains('lv')?`Gold coin: you are level ${P(me).lvl} of ${R.WIN}.`:`Blue shield: strength ${pStr(P(me))} = level ${P(me).lvl} + items ${itemBonus(P(me))}.`)});
// ---- the rivals' worn cards lie on the table in front of them (laptop only: on a phone the rivals' panels show them) ----
function matHTML(p){const sid=steedId(p),rs=races(p),tr=rs.filter(r=>r!=='human'||rs.length>1).concat(classes(p)),T=[];const add=(id,on)=>{if(id!=null)T.push({id,on})};
  p.race.forEach(id=>add(id,true));p.cls.forEach(id=>add(id,true));heroCards(p).forEach(id=>add(id,true));add(sid,(p.eq.find(e=>e.id===sid)||{on:true}).on);add(p.hire,true);add(p.hire2,true);add(p.pet,true);p.eq.filter(e=>e.id!==sid).forEach(e=>add(e.id,e.on));p.curse.forEach(id=>add(id,true));
  const tile=({id,on})=>{const c=cd(id),b=(c.t==='monster'?c.tr:c.b)||0,off=on===false;return `<button class="rmt${c.x3?' x3 x-'+c.x3:''}${off?' off':''}" data-card="${id}" title="${esc(c.n)}: ${esc(c.x||'')}" aria-label="${esc(c.n)}${b>0?', strength +'+b:''}${off?', not worn':''}"><span class="gth">${svgArt(c,c.k)}</span>${b>0?`<b>+${b}</b>`:''}<i>${esc(c.n)}</i></button>`};
  return `<section class="rmat${T.length>4?' many':''}" data-opp="${p.i}" role="button" tabindex="0" style="--c:${PCOL[p.i]}" aria-label="${esc(p.nm)}, level ${p.lvl}, ${T.length} in play. Tap for their panel.">`+
    `<div class="rmh"><b>${esc(p.nm.split(/[ ,]/)[0])}</b> <span>Level ${p.lvl}${tr.map(r=>' · '+esc(TRAITNAME[r]||r)).join('')}</span></div>`+
    `<div class="rmc">${T.length?T.map(tile).join(''):'<span class="rme">Nothing in play yet</span>'}</div></section>`}
function matsHTML(me){if(!G||phOn())return '';const cols={l:[],r:[]};G.pl.filter(p=>p.i!==me&&!p.gone).forEach((p,k,a)=>cols[(k+(a.length>4?1:0))%2?'r':'l'].push(matHTML(p)));
  return `<div class="rmats l${cols.l.length>1?' two':''}">${cols.l.join('')}</div><div class="rmats r${cols.r.length>1?' two':''}">${cols.r.join('')}</div>`}

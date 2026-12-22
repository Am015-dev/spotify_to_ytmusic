// ---------- the table you can follow: a level track with pawns, one token family, and rivals' turns told one event at a time ----------
// Rules, engine and AI are untouched. performMove() still changes G at once; each log line also keeps a snapshot, and render() shows those
// snapshots in order (PB) before the live game: one event, one caption, source and target lit. By default each event waits for Continue
// (Menu: Rivals' turns); any tap on the table does the same.
const PB={q:[],cur:null,last:null,rec:null,gid:null,me:0,t:0};
const p2Anim=()=>typeof ANIM!=='undefined'&&!!ANIM&&!/jsdom/i.test(navigator.userAgent||'')&&AIDELAY>0;
// normal speed waits for the player; slow and fast play on by themselves (so do watching the computer, lessons and tests with a short AIDELAY)
const p2Wait=()=>!!G&&G.mode!=='ai'&&(UI.speed||1)===1&&AIDELAY>=600;
// ---- one die: the same ivory face with dark pips in the tray (3D), the caption and the diary (flat) ----
const P2PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const p2Die=v=>`<span class="p2die" role="img" aria-label="die showing ${v}">${[0,1,2,3,4,5,6,7,8].map(k=>P2PIP[v]&&P2PIP[v].includes(k)?'<i></i>':'<s></s>').join('')}</span>`;
// ---- captions: who did what, in at most 12 words ----
const P2SHORT=[[/^— (.+?)'s turn.*$/,"$1's turn"],[/ is hit by a curse: ([^.]+)\..*$/,' is cursed: $1'],[/^(.+? curses .+?: [^.]+)\..*$/,'$1'],
  [/ sells (.+?) for (\d+) gold.*?\. \+(\d+) level.*$/,' sells $1: level +$3'],[/ kicks the door and finds (.+?)\. It goes to hand\.$/,' finds $1 behind the door'],
  [/ kicks open the door and finds (.+?) \(level (\d+)\)\.$/,' finds $1, strength $2'],[/ goes looking for trouble with (.+?) \(level (\d+)\)\.$/,' picks a fight: $1, strength $2'],
  [/ is ready to fight\. .*$/,' is ready to fight'],[/ makes (.+?) (tougher|weaker) with (.+?) \((.+?)\)\.$/,' makes $1 $2: $4'],[/ rolls (\d)( \+?-?\d+)? to escape .+?: (.*)$/,' rolls $1$2: $3'],
  [/ loots the room and draws .*$/,' loots the room: 1 door card'],[/ can't pay .*? Loses (.*)$/,' can’t pay: loses $1'],[/^💀 (.+? dies).*$/,'$1!'],[/^Mishap from [^.]+\. /,'Mishap: '],[/ won't sue a fellow Thief.*$/,' won’t sue a Thief and leave'],[/loses all items and a level/,'loses items and a level'],[/ \((charity|tax|to make room)\)/,''],[/ \(Halfling double price\)/,''],[/ finds a loophole: (.+?) is worn .*$/,' cheats: wears $1'],[/ plays (.+?): go(?:es)? up a level\.$/,' plays $1: level +1'],[/ plays (.+?): (.+?) brings a date!$/,' plays $1: a second $2 joins'],[/ plays (.+?): (.+?) goes up a level\.$/,' gives $2 a level'],[/ rolls (\d) and gets caught stealing .*$/,' rolls $1: caught stealing, level −1'],[/ rolls (\d) and steals (.+?) from .*$/,' rolls $1: steals $2'],[/ carries (.+?)\. Not worn.*$/,' carries $1, not worn'],[/, offering (\d)/,': offers $1'],[/ and gives? .* treasures?\.$/,'']];
function p2You(t,nm){const e=nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const base=v=>({is:'are',has:'have',goes:'go',does:'do',"can't":'can’t'}[v]||(/ies$/.test(v)?v.slice(0,-3)+'y':/(ss|sh|ch|x)es$/.test(v)?v.slice(0,-2):/[^s]s$/.test(v)?v.slice(0,-1):v));
  return t.replace(new RegExp(`${e}['’]s`,'g'),'your').replace(new RegExp(`^${e} (\\S+)`),(m,v)=>'You '+base(v)).replace(/^(You .*? and )(\w+s)\b/,(m,a,v)=>a+base(v)).replace(new RegExp(`\\b${e}\\b`,'g'),'you').replace(/^(You .*): gets away!/,'$1: you get away!').replace(/^./,x=>x.toUpperCase())}
function p2Cap(l){let t=l.t;for(const [r,x] of P2SHORT)t=t.replace(r,x);if(bfCap(t,12)!==t)t=t.split(/(?<=[.!])\s/)[0];const me=PB.me;if(me>=0&&G.pl[me]&&P(me).human&&G.mode!=='ai')t=p2You(t,P(me).nm);return bfCap(t.replace(/\.$/,''),12)}
// the card an event is about: the longest card name in the line
let p2Names=null;function p2Card(t){if(!p2Names||p2Names.gid!==G.gid){const m={};Object.keys(G.C).forEach(i=>{const n=cd(+i).n;if(!(n in m))m[n]=+i});p2Names={gid:G.gid,l:Object.entries(m).sort((a,b)=>b[0].length-a[0].length)}}
  if(/^—|discards \d|charity|loots the room/.test(t))return null;for(const [n,i] of p2Names.l){const k=t.indexOf(n);if(k>=0&&!/\w/.test(t[k-1]||' ')&&!/\w/.test(t[k+n.length]||' '))return i}return null}
const p2Who=l=>l.s>=0?l.s:(G?G.active:-1);
const p2Tgt=l=>{const s=p2Who(l);const o=G.pl.find(p=>p.i!==s&&!p.gone&&new RegExp(`\\b${p.nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`).test(l.t));return o?o.i:-1};
// ---- recording: one snapshot per log line ----
function storyLog(s,t){if(PB.rec)PB.rec.push({s,t,g:JSON.stringify(G),fx:UI.fx.length?UI.fx[UI.fx.length-1].at:0})}
function storyRec(act,seat){if(PB.rec||PB.sim||PB.skip||!p2Anim()||!G||G.mode==='net')return act();
  if(!PB.q.length&&!PB.cur)PB.me=mySeat();const s=seat===undefined?sideToAct():seat;PB.rec=[];let r;try{r=act()}finally{const fr=PB.rec;PB.rec=null;
    if(r&&r.success&&fr.length){fr[fr.length-1].g=JSON.stringify(G);fr.forEach((f,i)=>f.fx=i<fr.length-1?fr[i+1].fx-.0001:1e18);const own=s===PB.me&&P(s).human;
      const L=fr[fr.length-1];if(fr.length>1&&PB.me>=0&&L.s===PB.me&&/^— /.test(L.t)){fr.pop();fr[fr.length-1].fx=1e18}   // your own turn needs no announcement: the table is yours again
      else if(fr.length===1&&L.s===PB.me&&/^— /.test(L.t))return r;
      if(!own||fr.length>1||PB.q.length||PB.cur){PB.gid=G.gid;PB.q.push(...fr);UI.busy=1}}}
  return r}
// before the first door each rival's set-up is one event, not one per card: nobody should tap ten times before their own first choice
function storyGear(s){if(G.phase!=='setup'||G.mode==='net'||!p2Anim()||PB.skip)return false;PB.me=mySeat();PB.sim=1;let n=0;const l0=P(s).lvl,n0=G.ln||0;
  try{for(;n<40&&G.phase==='setup'&&sideToAct()===s;n++){const m=aiMove(s);if(!m||!performMove(m,s).success)break}}finally{PB.sim=0}
  if(!n)return false;// a level gained during set-up names the card that gave it
  const up=P(s).lvl-l0,by=G.log.filter(l=>l.n>n0).map(l=>(l.t.match(/ plays (.+?): go(?:es)? up a level/)||[])[1]).filter(Boolean);
  const what=up>0&&by.length?`plays ${by.length>1?by.length+' cards':by[0]}: level +${up}`:`gears up: strength ${pStr(P(s))}`;
  PB.gid=G.gid;PB.q.push({s,t:`${P(s).nm} ${what}.`,g:JSON.stringify(G),fx:1e18});UI.busy=1;return true}
function p2Reset(){clearTimeout(PB.t);PB.q=[];PB.cur=null;PB.last=null;UI.busy=0}
// back to the live game: draw the table afresh (the fight buttons were moved off it, so an unchanged table would leave them lost)
function p2Live(){PB.cur=null;UI.busy=0;const a=$('#app');if(a)a._h=null;if(G)render()}
function p2Flush(){if(!PB.cur&&!PB.q.length)return;clearTimeout(PB.t);PB.q=[];p2Live()}
// skip: the rivals finish unseen (the diary has it all) and the table stops at the player's next decision
function p2Skip(){if(!G)return;PB.skip=1;PB.last=null;p2Flush();schedule()}
// how long an event stays (when it does not wait): time to read it, never under 1.2 s at normal speed; a die needs its tumble first. AIDELAY (600) is the pace knob.
function p2Dwell(l){const w=p2Cap(l).split(/\s+/).length;const ms=Math.max(1500,900+190*w)+(/ rolls \d/.test(l.t)?1000:0)+(p2Card(l.t)!=null?500:0);return ms/(G&&G.les?1:UI.speed||1)*Math.min(1,AIDELAY/600)}
function p2Next(){clearTimeout(PB.t);if(!G||PB.gid!==G.gid){p2Reset();return}
  if(PB.q.length){PB.cur=PB.q.shift();PB.last={s:PB.cur.s,t:PB.cur.t};render();sounds();document.querySelectorAll('.bffloat').forEach((e,i)=>{if(e.dataset.ev&&e.dataset.ev!==PB.cur.t)e.remove()});if(!p2Wait())PB.t=setTimeout(p2Tick,p2Dwell(PB.cur))}
  else{p2Live();sounds();schedule()}}
// a door reveal, a boss clip or an open panel holds the story until it is gone
function p2Tick(){if(document.getElementById('bfrev')||BF.clip||BF.kicking||GX.open){PB.t=setTimeout(p2Tick,200*Math.min(1,AIDELAY/600));return}p2Next()}
// taps while an event is on show: a card tells what it is, the bars and panels work, anything else shows the next event
function p2Tap(e){if(!PB.cur||!G||!e.isTrusted)return;const t=e.target;if(!t.closest||t.closest('.gx-bar,.gx-drawer,.gx-scrim,#modal,.dlg,#dkgoal,#bfrev,#bfclip,.opps,.trk,.mine .top,[class*=gxst],[class*=gxh],[class*=gxdev],[id^=gxdev]'))return;
  e.stopPropagation();if(e.type!=='click')return;e.preventDefault();const c=t.closest('[data-card]');if(c){UI.zoom=+c.dataset.card;render();return}p2Next()}
addEventListener('pointerdown',p2Tap,true);addEventListener('click',p2Tap,true);

// ---- the level track: ten steps, one pawn per hero ----
function trackHTML(me){const seats=G.pl.filter(p=>!p.gone);const at=n=>seats.filter(p=>Math.min(p.lvl,R.WIN)===n).sort((a,b)=>(a.i===me)-(b.i===me));
  let h='';for(let n=1;n<=R.WIN;n++){const a=at(n);const who=a.map(p=>p.i===me?'you':p.nm).join(', ');
    h+=`<button class="sp${n===R.WIN?' goal':''}" data-sp="${n}" aria-label="Level ${n}: ${who?esc(who):'nobody here'}"><span class="pw" style="--k:${a.length}">${a.map((p,k)=>`<span class="pawn" data-pawn="${p.i}" style="--c:${PCOL[p.i]};--i:${k}">${bfAv(p,'pwi')}</span>`).join('')}${a.length>1?`<b class="pn">${a.length}</b>`:''}</span><span class="sn">${n===R.WIN?ic('trophy'):''}${n}</span></button>`}
  return `<div class="trk" aria-label="Level track: first to ${R.WIN} wins">${h}</div>`}
const p2Pawns=()=>{const m={};document.querySelectorAll('.trk [data-pawn]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)m[e.dataset.pawn]={x:r.left,y:r.top}});return m};
// a pawn walks from its old step to the new one, never jumps there
function p2Walk(was,w0){if(!BF.motion()||w0!==innerWidth)return;const now=p2Pawns();for(const k in now){const a=was[k];if(!a||Math.abs(a.x-now[k].x)<24)continue;const dx=a.x-now[k].x,n=Math.max(1,Math.round(Math.abs(dx)/(innerWidth/11)));const f=[];
    for(let i=0;i<=n*2;i++)f.push({transform:`translate(${(dx*(1-i/(n*2))).toFixed(1)}px,${i%2?-14:0}px)`});const e=document.querySelector(`.trk [data-pawn="${k}"]`);e.parentElement.style.zIndex=5;e.animate(f,{duration:Math.min(1100,650+n*100),easing:'ease-in-out'})}}

// ---- the stage while nobody fights: the hero who acts, the card, and who it hits ----
const p2Hero=i=>{const p=P(i);return `<div class="bfbig p2h" style="--c:${PCOL[i]}">${bfAv(p,'bfbav')}<b class="bfbstr">${pStr(p)}</b><span class="bfblv">${p.lvl}</span><span class="p2n">${isMe(i)&&p.human?'You':esc(p.nm.split(/[ ,]/)[0])}</span></div>`};
function p2Stage(l){const s=p2Who(l);if(s<0||!G.pl[s])return '';const roll=/ rolls \d/.test(l.t)?rollHTML():'',c=roll?null:p2Card(l.t),t=roll?-1:p2Tgt(l);UI.arRes=40;
  return `<div class="p2st${c!=null&&t>=0?' three':''}">${p2Hero(s)}${c!=null?`<div class="row p2c">${cardHTML(c,{})}</div>`:''}${roll}${t>=0?p2Hero(t):''}</div>`}
// the stage replaces the empty table while an event is on show, or while a rival is about to act
function storyArena(){if(!G||G.cb&&(G.cb.mons.length||!PB.cur)||G.winner||G.mode==='net')return '';const me=viewSeat(),l=PB.cur||(me>=0&&sideToAct()!==me&&p2Anim()?PB.last:null);return l?p2Stage(l):''}
// the caption takes the dock at the same moments
function storyPrompt(me){if(!G||G.winner||G.mode==='net')return '';const l=PB.cur||(me>=0&&sideToAct()!==me&&p2Anim()?PB.last:null);if(!l)return '';
  const s=p2Who(l),rm=/ rolls \d/.test(l.t);return `<div id="prompt" class="p2cap${rm?' roll':''}">${s>=0?`<span class="p2av" style="--c:${PCOL[s]}">${bfAv(P(s),'pwi')}</span>`:''}<p class="p2t bfline">${esc(p2Cap(l))}</p><button class="btn primary p2next" data-a="p2next" >Continue</button></div>`}
// a snapshot taken in the middle of a move may name nobody to act: it then shows the fighter
// draw the page: the event on show if there is one, else the live game (called by the last render wrapper, hlp.js)
function storyRender(draw,args){if(PB.skip&&(!G||G.winner||P(sideToAct()).human))PB.skip=0;if(!G||PB.gid!==null&&PB.gid!==G.gid)p2Reset();if(!PB.cur&&PB.q.length){p2Next();return}
  const was=p2Pawns(),w0=innerWidth,l=PB.cur,live=G,ls=UI.lastSeat,ps=UI.pass;let x;
  if(l){if(!l.o)l.o=JSON.parse(l.g);G=l.o;let s=sideToAct();if(s!==-1&&!G.pl[s]&&G.cb){G.cb.stage='act';s=sideToAct()}if(s>=0)UI.lastSeat=s;BF.pick=null;BF.ask=null}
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
  if(sp){const n=+sp.dataset.sp;const who=G.pl.filter(p=>!p.gone&&p.lvl===n).map(p=>p.i===me?'You':p.nm);rdTip(sp,n===R.WIN?`Level ${R.WIN}: the first hero here wins.`:`Level ${n}: ${who.length?who.join(', ')+'.':'nobody here.'}`);return}
  if(me<0||!P(me))return;const m=e.target.closest('.mine .lv,.mine .bfstr');if(m)rdTip(m,m.classList.contains('lv')?`Gold coin: you are level ${P(me).lvl} of ${R.WIN}.`:`Blue shield: strength ${pStr(P(me))} = level ${P(me).lvl} + items ${itemBonus(P(me))}.`)});
// ---- the same pieces, explained at the top of the rules ----
const p2Legend=()=>`<h3>The pieces</h3><ul class="p2leg"><li><b class="tkc">3</b><span>Gold coin: a hero’s level.</span></li><li><b class="tks">5</b><span>Blue shield: a hero’s strength, or what an item adds to it.</span></li><li><b class="tks mon">8</b><span>Red shield: a monster’s strength, or what a boost adds.</span></li><li>${p2Die(5)}<span>Die: roll 5 or more to run away.</span></li></ul>`;

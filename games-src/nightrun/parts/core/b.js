
/* ---------- input ---------- */
const K={};let pressed={};
let HK=1,HKL=1;                                         // HUD type scale on small screens: portrait (drawHUDP) / landscape (drawHUD); set by fit()
const RSC={k:1,min:.55,buf:[],cool:0,hist:0,off:false,t0:0,steps:0,log:[]};   // render scale: the adaptive part of the backing-store budget (lagfix.js lowers it when frames are slow because of fill rate)
let touch=null,touchFire=false;
const stampOf=e=>(e&&e.timeStamp>0?e.timeStamp:performance.now());
const QD={L:1,M:1.5,H:2};
const PXB={L:.93e6,M:2.1e6,H:3.7e6};                   // backing-store budget in pixels (1280x720 / 1920x1080 / 2560x1440): a 4K or DPR-2 screen is not drawn at its full size, the browser scales the canvas up                              // quality setting -> highest pixel ratio
// a phone is a phone from the first frame: waiting for the first touch to switch to the touch layout moved the buttons under the finger and the first tap was lost
if(!touchUI&&(/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)))touchUI=true;
function fit(){
  const st=stage.getBoundingClientRect();if(st.width<2||st.height<2)return;
  const was=rotMode;rotMode=touchUI&&st.height>st.width*1.05;   // portrait: a vertical play area, ship at the bottom
  document.documentElement.classList.toggle('touch',touchUI);
  const aw=st.width,ah=st.height;let w,h,strip=0,side=0;
  if(rotMode){const LY=typeof RET!=='undefined'&&RET.layout&&RET.layoutStrip,SB=LY?68:84,sA=Math.min(aw/H,(ah-SB)/W),sB=Math.min((aw-80)/H,ah/W);   // buttons in a strip below, or in a column beside the play area, whichever leaves the bigger screen
    if(sB>sA*1.04&&!LY){side=80;w=H*sB;h=W*sB;}else{strip=SB;w=H*sA;h=W*sA;}}
  else{w=aw;h=w*9/16;if(h>ah){h=ah;w=h*16/9;}}
  {const cpu=rotMode?w/PW_:w/W;HK=rotMode?Math.min(2,Math.max(1,11.6/(11*cpu))):1;HKL=rotMode?1:Math.min(2,Math.max(1,11.6/(11*cpu)));}   // CSS px per world unit: below 11 px of type the HUD is scaled up
  const left=SET.layout==='left';
  stage.classList.toggle('p',rotMode);stage.classList.toggle('sd',side>0);stage.classList.toggle('tl',left);
  stage.style.setProperty('--strip',strip+'px');stage.style.setProperty('--shift',side?(left?40:-40)+'px':'0px');
  frame.style.width=w+'px';frame.style.height=h+'px';
  const dpr=window.RET&&RET.purelook?Math.min(touchUI?1.5:3,window.devicePixelRatio||1,touchUI?Math.sqrt(1.6e6/(w*h)):9)*Math.min(1,(QD[SET.q]||QD.M)/QD.M):Math.max(.4,Math.min(QD[SET.q]||1.5,window.devicePixelRatio||1,Math.sqrt((PXB[SET.q]||PXB.M)/(w*h)))*RSC.k),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
  if(rotMode){                                           // the world keeps its landscape coordinates on its own canvas; render() turns it upright
    if(wcv===cv){wcv=document.createElement('canvas');wctx=wcv.getContext('2d');}
    const ww=ch,wh=cw;if(wcv.width!==ww||wcv.height!==wh){wcv.width=ww;wcv.height=wh;}
    S=wcv.width/W;VS=cv.width/H;}
  else{wcv=cv;wctx=vctx;S=cv.width/W;VS=S;}
  if(was!==rotMode){touch=null;touchFire=false;}
}
// iOS reports the old size right after a rotation: one debounced relayout, fed by every signal, measured again after ~400 ms
let fitT=0;function relayout(){fit();clearTimeout(fitT);fitT=setTimeout(()=>{fit();fitT=setTimeout(fit,300);},120);}
addEventListener('resize',relayout);addEventListener('orientationchange',relayout);
if(window.visualViewport)visualViewport.addEventListener('resize',relayout);
if(window.ResizeObserver)new ResizeObserver(()=>fit()).observe(stage);

function toGame(t){const r=frame.getBoundingClientRect();                  // portrait: the screen's up is the world's right
  if(window.FILMV&&FILMV.up())return FILMV.pick((t.clientX-r.left)/r.width,(t.clientY-r.top)/r.height);   // ?sky=avenue: the picture has depth
  return rotMode?[(r.bottom-t.clientY)/r.height*W,(t.clientX-r.left)/r.width*H]:[(t.clientX-r.left)/r.width*W,(t.clientY-r.top)/r.height*H];}
addEventListener('keydown',e=>{const k=e.code;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k)&&!(e.target&&e.target.tagName==='INPUT')&&!(k==='Space'&&window.RET&&RET.title&&!running&&e.target&&e.target.tagName==='BUTTON'))e.preventDefault();   // RET.title: Space presses a focused menu button
  if(!K[k]){pressed[k]=stampOf(e);if(k==='Space'||k==='KeyJ')pressed.Fire=pressed[k];}
  K[k]=true;AU.unlock();
  if(k==='KeyM'&&!(e.target&&e.target.tagName==='INPUT'))toggleMute();
  if(k==='KeyP'||k==='Escape'){if(!$('setm').hidden)closeSettings();else if(running)setPause(!paused);}
  if((k==='Enter'||k==='Space')&&!running&&overlayReady&&$('setm').hidden){const ae=document.activeElement;
    if(!ae||ae===document.body||ae.id==='startBtn'||ae.id==='againBtn'){if(!$('over').hidden)start(lastDaily);else if(!$('title').hidden)start(false);}}});
addEventListener('keyup',e=>{K[e.code]=false;});
addEventListener('blur',()=>{for(const k in K)K[k]=false;touch=null;touchFire=false;if(running&&!paused)setPause(true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(running&&!paused)setPause(true);}else if(!paused)AU.resume();});
addEventListener('pageshow',()=>{if(!paused&&!document.hidden)AU.resume();});
for(const ev of['pointerdown','touchstart','touchend','mouseup','click'])addEventListener(ev,()=>AU.unlock(),true);
addEventListener('touchstart',()=>{if(!touchUI){touchUI=true;relayout();syncUI();}},{capture:true,passive:true});
stage.addEventListener('touchstart',e=>{if(e.target.closest('button,.ov,input,label,#touch,#labP,#taleCard'))return;if(e.cancelable)e.preventDefault();   // a second finger during a drag/scroll arrives non-cancelable: preventDefault there logs a console notice
  if(!running||paused||touch)return;const t=e.changedTouches[0],[x,y]=toGame(t);
  touch={id:t.identifier,sx:x,sy:y,px:P.x,py:P.y,x,y};touchFire=true;pressed.Fire=stampOf(e);},{passive:false});
stage.addEventListener('touchmove',e=>{if(!touch)return;if(e.cancelable)e.preventDefault();for(const t of e.changedTouches)if(t.identifier===touch.id){const[x,y]=toGame(t);touch.x=x;touch.y=y;}},{passive:false});
const tEnd=e=>{for(const t of e.changedTouches)if(touch&&t.identifier===touch.id){touch=null;touchFire=false;}};
stage.addEventListener('touchend',tEnd);stage.addEventListener('touchcancel',tEnd);
const btn=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();AU.unlock();fn(e);});
btn('bDash',e=>{if(running&&!paused)pressed.Dash=stampOf(e);});
btn('bEmp',e=>{if(running&&!paused)pressed.Emp=stampOf(e);});
btn('bPause',()=>{if(running)setPause(true);});

/* ---------- game state ---------- */
let running=false,paused=false,overlayReady=true,godMode=false;
let P,G,C;
const J={n:0,ok:0,last:null};
const MSGS=[];
const TIP={done:!!load('mnr_tipdone',false)};
const FPS={n:0,t:0,worst:0,slow:0};
const SENS=[1,1.25,1.5,1.9,2.4];                        // touch sensitivity 1..5: ship travel per finger travel
const say=s=>{s=String(s);if(MSGS.length<500)MSGS.push(s);return s;};
const hintShow=(txt,t,col)=>{if(window.HINT)return HINT.show(txt,{t,col});G.hint={t:t||3,txt:String(txt)};return true;};window.hintShow=hintShow;   // F6: every in-stage hint goes through here (HINT in uikit.js; the old bubble when it is missing)
function banner(a,b,warn,t){t=t||3.2;G.banner={t,m:t,a:say(a),b:say(b),warn:!!warn};}
function newGame(daily){
  GR=daily?mul(todayN()):Math.random;GX=daily?mul(todayN()+7919):Math.random;
  P={x:140,y:H/2,hp:5,max:5,inv:2,dashT:0,dashCd:0,dx:1,dy:0,mvT:-9,heat:0,over:false,wl:1,emp:2,fg:-1e9,dq:null,tilt:0,dashPf:false};
  C={n:0,best:0,last:-999,lb:0};
  G={spawnB:[],t:0,scroll:0,di:0,pos:0,d0:0,dprog:0,force:false,loop:0,dt:0,waveT:3.5,waveWait:false,en:[],eb:[],pb:[],pk:[],pt:[],fl:[],rings:[],delayed:[],score:0,mult:1,kills:0,boss:null,bossDone:false,
     banner:{t:0,m:3.2,a:'',b:'',warn:false},shake:0,glitch:0,flash:0,slow:1,dead:false,deadT:0,transT:-1,empT:0,
     daily:!!daily,live:false,spawns:[],perf:0,bc:0,lq:0,rev:-1,bp:0,note:{t:0,txt:''},hint:{t:0,txt:''},hint2:false,preload:false,over:false};
  SH.reset();AU.tier=1;DIR.reset();enterDistrict(0);}
// Easy / Normal / Hard (settings > Gameplay), tuned with d-sim.js. Endless: d = enemy pace and fire rate, bs = bullet speed, fr = fire rate, xw = extra waves joining each wave once the run is warm.
// Story has its own ramp (ST.*, see story.js): sd, sbs, sfr scale it. fan = bullets added to every fan and ring, heal = hull drops, el = elite share.
const DIFFS={easy:{d:.85,bs:.9,fr:.85,dn:.75,sd:.85,sbs:.92,sfr:.9,fan:-1,heal:1.5,el:0},
  normal:{d:1.9,bs:1.25,fr:1.45,dn:1,sd:1,sbs:1,sfr:1,fan:0,heal:1,el:0},
  hard:{d:3.6,bs:2,fr:5.6,dn:1.45,sd:1.3,sbs:1.1,sfr:1,fan:3,heal:.35,el:1.3,aq:3},
  vhard:{d:4,bs:2.15,fr:5.8,dn:1.6,sd:1.7,sbs:1.35,sfr:1.5,fan:4,heal:.3,el:1.5,aq:4},       // VERY HARD: faster, denser, more elites, almost no repairs
  legend:{d:4.7,bs:2.4,fr:6.6,dn:1.8,sd:2,sbs:1.5,sfr:1.7,fan:5,heal:.15,el:1.9,aq:6}};         // LEGEND: the full set of smart enemy tricks from the start
const HARDS=['hard','vhard','legend'];
let DF=DIFFS.normal;
const STILL={t:0,k:0,fk:1,bk:1,sk:1,ax:0,ay:0,beam:null,nb:0,said:false};   // AFK pressure (h.js): a ship that stops moving is hunted harder and scores less
const DYE={cur:1,q:1};                                     // dying slows the song (h.js)
const FIRE_K=.62;                                          // enemy fire cadence: about 40% fewer bullets than before, each one aimed and telegraphed
const frK=()=>(ST.on?DF.sfr:DF.fr)*FIRE_K*STILL.fk*AI.fk()*(DMG.on?DMG.fk*DMG.lf()*(SET.diff==='easy'?.8:1)*(ST.on?1:DMG.fkE):1);   // DMG.fk: enemies live longer now (BALANCE.md), so each fires a little less often
function diff(){if(ST.on)return ST.d*DF.sd*UPS.d;const ease=G.loop||G.pos?1:clamp(.8+.2*G.t/150,.8,1);return(1+.17*(G.pos+G.dprog)+TUNE2.loopD*G.loop)*ease*DF.d*UPS.d;}   // endless: a smooth ramp over the districts and loops, a gentle first minutes; UPS.d = soft scaling with the player's upgrades
const bossX=()=>rotMode?Math.min(690,W-92*HK-1.8*(G&&G.boss?G.boss.r:46)-4):window.PFAR&&PFAR()?700:790;                          // where a boss stops: portrait keeps it clear of the HUD at the top
const bossStage=k=>(window.RET&&RET.dpool&&RET.DP.boss(k))||(k===3?'boss2':k===6?'boss3':'boss');   // final boss gets its own song
// Mini-bosses and the first boss (SEK-ADLER) keep the stage song and get a drum layer; the district bosses switch to the boss song, the final boss to boss2.
const bossSong=(k,mini)=>mini||(k===0&&!(window.RET&&RET.dpool))?null:bossStage(k);
const ORDER=[0,1,2,4,3];                                  // endless cycle: Bank, Main, Ostend, Athens, then the final-boss district (Messe)
const posOf=i=>Math.max(0,ORDER.indexOf(i));
const nextDi=i=>{const p=posOf(i)+1;return p>=ORDER.length?{di:ORDER[0],wrap:true}:{di:ORDER[p],wrap:false};};
const songFor=(i,loop)=>{const p=posOf(i);if(window.RET&&RET.dpool)return RET.DP.endless(i,loop|0);return loop?['endless','endless2'][p%2]:DISTRICTS[i]&&DISTRICTS[i].song||['stage1','stage2','stage3'][p%3];};
const stageFor=(i,boss)=>ST.on?ST.def.song:boss?bossStage(DISTRICTS[i%DISTRICTS.length].boss):songFor(i,G.loop);
function enterDistrict(i){G.di=i;G.pos=posOf(i);G.dt=0;G.d0=G.bc;G.dprog=0;G.force=false;G.boss=null;G.bossDone=false;G.waveT=3.2;G.waveWait=false;G.preload=false;const D=DISTRICTS[i];bgFor(i);DIR.begin(i);
  if(!(typeof TUT!=='undefined'&&(TUT.on||TUT.D)))banner(D.name,D.sub+(G.loop?`  ·  LOOP ${G.loop+1}`:'')+DIR.tag(),false,3.2);AU.root=D.root;AU.boss=false;   // review 9 #12: drills show no district banner
  if(G.live)AU.switchTo(stageFor(i,false));}

/* ---------- the damage model: enemies are seen and fought (BALANCE.md) ----------
   One pass after all damage of a frame (bullets, chain, orbit, mines, blasts, dash...):
   1. entry grace: an enemy still entering (x > W-40) takes no damage; bullets fly through it (e.gr);
   2. soft cap: a single shot's damage above 2 counts at half, ceiling 8 (DMG.hit); the measured-DPS cap (soft) is off, it fed back on itself;
   3. on-screen floor: a normal enemy cannot lose its hull faster than its minimum life on screen (ml), so it gets to move and shoot.
   A ramming enemy (e.rk) and the EMP (G.empT) ignore the floor. DMG.on=false switches the whole model off. */
const DMG={on:true,soft:false,fk:.45,fkE:.5,cv:400,cvMax:470,ref:25,half:.5,ceil:4,dps:0,k:1,easyK:.9,hk:2,hc:8,
  hit(d){return !this.on||d<=this.hk?d:Math.min(this.hc,this.hk+(d-this.hk)*this.half);},   // one shot: damage above x2 counts at half, never more than 8 (crits, sharp beat and damage perks stacked)

  // late stages: several enemies overlap, so each stays a little shorter and fires a little less (level L from story.js; 1 up to lvA, then falls by lvK a level to a floor)
  lvA:3,lvK:.13,mlFloor:.65,fkFloor:.4,
  lf(){return ST.on?Math.max(this.fkFloor,1-this.lvK*Math.max(0,ST.lvl-this.lvA)):1;},
  lm(){return ST.on?Math.max(this.mlFloor,1-1.5*this.lvK*Math.max(0,ST.lvl-this.lvA)):1;},
  ml:{drone:1.2,flank:1.2,turret:1.3,charger:1.3,gunship:2.6,gate:1.4,mine:.6,swarm:0},elMl:4,
  minLife(e){if(window.VIS&&VIS.on)return VIS.life(e);const b=e.el?(e.type==='charger'?2:Math.max(this.elMl,this.ml[e.type]||0)):(this.ml[e.type]||0);return b*this.lm()*(SET.diff==='easy'?this.easyK:1);},
  pass(dt){if(!this.on)return;let raw=0;
    for(const e of G.en){if(e.dead)continue;
      if(e.hq==null)e.hq=e.max||e.hp;
      if(e.type!=='boss'&&(e.x>W-40||(window.VIS&&VIS.on&&!VIS.ok(e)))&&!e.rk){e.hp=e.hq;e.gr=1;continue;}       // entry grace
      if(e.gr){e.gr=0;e.tin=G.t;e.bf=Math.min(e.bf,window.SC?SC.firstShot():2);}                       // fully inside: hittable, and it gets its shot in soon
      if(e.tin==null)e.tin=G.t;
      const loss=e.hq-e.hp;if(loss>0&&!e.rk){const real=Math.min(loss,Math.max(0,e.hq));raw+=real;if(this.soft)e.hp=e.hq-real*this.k;}
      if(e.type!=='boss'&&!e.rk&&!(G.empT>0)){const ml=this.minLife(e);if(ml>0){const fl=e.max*(1-(G.t-e.tin)/ml);if(e.hp<fl)e.hp=Math.max(e.hp,Math.min(e.hq,fl));}}
      e.hq=e.hp;}
    const a=Math.min(1,dt/2);this.dps+=(raw/Math.max(dt,1e-3)-this.dps)*a;
    const m=this.dps/this.ref;this.k=m<=1?1:Math.min((1+(m-1)*this.half)/m,this.ceil/m);}};
hookable('DMG.pass',()=>DMG.pass,f=>DMG.pass=f);   // layers (build order): hard, armour, fleet, endramp, then leak at its first runStart (outermost)
hookable('DMG.hit',()=>DMG.hit,f=>DMG.hit=f);   // layers (build order): hard, react, reward, choices, grit, anticamp, pacing, fleet, arsenal; arsenal runs first (outermost)
window.__dmg=DMG;
NR.on('runStart',()=>{DMG.dps=0;DMG.k=1;});
/* ---------- spawning ---------- */
function enBase(type){const z=window.ZOO&&ZOO.T&&ZOO.T[type],f=window.FLEET&&FLEET.K&&FLEET.K[type],r=z||f;return r?{r:r.r||14,hp:r.hp||2,score:r.score||100}:{r:14,hp:2,score:100};}   // base row for kinds defined outside this table (zoo.js / fleet.js), so a plain en(kind) clone gets real stats
function en(type,o){if(window.ROSTER)type=ROSTER.sub(type,o);const d=diff();const base={drone:{r:14,hp:2,score:100},turret:{r:20,hp:8,score:300},charger:{r:13,hp:2,score:150},
  gunship:{r:36,hp:34,score:1200},gate:{r:12,hp:16,score:600},flank:{r:13,hp:3,score:180},swarm:{r:9,hp:1,score:60},mine:{r:15,hp:5,score:200}}[type]||enBase(type);
  const e=Object.assign({type,t:0,flash:0,bf:fireIn(gx(.6,1.6)),bn:0,x:W+40,y:H/2,gr:DMG.on?1:0},base,o);e.hp=Math.max(1,Math.round(e.hp*(type==='swarm'?1:(1+TUNE2.hpD*(d-1))*(ST.on?ST.eh:1)*UPS.hp*AI.hpK()*(window.SC?SC.hpK():1))));
  if(!o.mini&&(type==='drone'||type==='charger'||type==='turret'||type==='flank')&&GX()<eliteP()){e.el=1;e.hp=Math.round(e.hp*2);e.r=Math.round(e.r*1.25);e.score*=2;}   // elites: tougher, gold ring, shoot more
  e.arm=e.bf===1&&type!=='charger';DIR.safe(e);if(window.VAR)VAR.apply(e,o);   // variants.js: class / orientation / tint
  if(!isFinite(e.hp)||!isFinite(e.r)){const f=enBase(type);if(!isFinite(e.r))e.r=f.r;if(!isFinite(e.score))e.score=f.score;if(!isFinite(e.hp))e.hp=f.hp;if(!enBase.warned){enBase.warned=1;try{console.warn('nightrun: NaN enemy stats repaired for',type);}catch(_){}}}   // 22 Oct simhunt: clones of zoo/fleet kinds had NaN hp and could never die
  e.max=e.hp;e.by=e.y;G.en.push(e);if(DMG.on&&type!=='swarm'&&G.rings.length<24)G.rings.push({x:W-14,y:e.gy||e.y,l:.5,m:.5,c:'#ff3d6a'});   // spawn telegraph at the edge it comes in from
if(G.spawnB.length<80)G.spawnB.push(bpos());if(G.spawns.length<60)G.spawns.push([type,Math.round(e.by),Math.round(e.stop||e.gy||0)]);NR.emit('spawn',e);if(window.VAR&&VAR.pack)VAR.after(e,o);return e;}
const WAVES={
  droneLine(){const y=gr(80,H-150);for(let i=0;i<5;i++)en('drone',{x:W+30+i*55,y,amp:0});return 2.6;},
  droneSine(){const y=gr(130,H-170);for(let i=0;i<6;i++)en('drone',{x:W+30+i*46,y,amp:70,ph:i*.6});return 3;},
  droneV(){const y=gr(150,H-190);for(let i=-2;i<=2;i++)en('drone',{x:W+30+Math.abs(i)*50,y:y+i*46,amp:0});return 3;},
  turret(){en('turret',{y:gr(90,H-160),stop:gr(690,820)});if(G.di>1)en('turret',{y:gr(90,H-160),stop:gr(690,820),x:W+120});return 3.8;},
  chargers(){for(let i=0;i<3;i++)en('charger',{x:W+30+i*110,y:gr(60,H-110)});return 2.6;},
  gunship(){en('gunship',{x:W+90,y:gr(160,H-220)});return 5.5;},
  gate(){en('gate',{x:W+30,gy:gr(150,H-200),gap:130});return 3.8;}
};
const eliteP=()=>ST.on?ST.el:Math.min(.55,Math.max(DF.el?.2+.1*G.pos:0,.09*Math.max(0,DIR.tierv()-2.2))+(DIR.has('guard')?.25:0));   // elites: from the third district on, more every district, plus the Elite Guard mutator
const bsM=()=>ST.on?ST.bs*DF.sbs*UPS.bs:DF.bs*DIR.bsK*UPS.bs*STILL.bk*(1+TUNE2.loopSpd*Math.min(3,G.loop));                    // bullet speed: rises stage by stage in Story; Easy -12%, Hard +20%
const ebCap=()=>(touchUI||rotMode?18:HARD?35:25)+(G.boss&&G.boss.x<=bossX()?5:0);   // most enemy bullets alive at once; a fan or ring that does not fit is made smaller (odd, still aimed), never cut off                                // most enemy bullets alive at once: a fan or ring that does not fit is thinned, never faster
const BCAP=400;                                            // no enemy bullet is faster than this (the ship flies 300 to 520)
function eb(x,y,a,s,c,r=5){const k=Math.min(PW.bs*bsM(),BCAP/Math.max(60,s));if(NR.watch)NR.watch.shots.push({by:eb.src||null,armed:eb.src?!!eb.src.arm:null,bar:(G.bc-G.d0)/4,t:G.t});if(G.eb.length>=ebCap())return;if(window.FYS)FYS.ev('eshot');if(eb.src&&eb.src.vz){const q=VAR.shot(eb.src,x,y,a,s,c,r);if(!q)return;r=q.r;s=q.s;}G.eb.push(AI.kind({x,y,vx:Math.cos(a)*s*k,vy:Math.sin(a)*s*k,r,c:BULLET,g:false,sl:PW.bs!==1,hm:0},eb.src));}
const PV={x:0,y:0,px:0,py:0};   // the ship's smoothed velocity (h.js), for Hard's lead shots
const aim=e=>{if((HARD||AIQ()>=4)&&e.type!=='boss'){const t=Math.min(.8,Math.hypot(P.x-e.x,P.y-e.y)/260)*.75;return Math.atan2(P.y+PV.y*t-e.y,P.x+PV.x*t-e.x);}return Math.atan2(P.y-e.y,P.x-e.x);};
const minShot=s=>Math.max(MINSHOT,Math.min(BCAP,s*PW.bs*bsM())*.9);   // s = the bullet's speed before the global factors
const odd=x=>{const f=Math.floor(x);return f%2?f:f-1;};   // fans are odd so the middle bullet is aimed at the ship
const fanN=n=>{const m=Math.max(2,n+(ST.on?2*Math.floor(ST.lvl/4):0)+DF.fan+(ST.on?0:Math.floor(TUNE2.loopFan*Math.min(3,G.loop))));return m<=3?3:Math.max(3,odd(m*.72+.5));};
const ringN=n=>Math.max(6,Math.round((n+(ST.on?Math.floor(ST.lvl/2):0)+DF.fan+(ST.on?0:Math.floor(2*TUNE2.loopFan*Math.min(3,G.loop))))*.62));
const FANSTEP=.19;                                         // adjacent bullets of a fan are never closer than this angle: about 60 px apart at the ship, a gap you can see and fly through
const fanAngle=(n,sp,i)=>{if(n<2)return 0;const st=Math.max(sp/(n-1),FANSTEP);return-st*(n-1)/2+st*i;};
function fan(e,n,sp,s,c){n=fanN(n);const room=ebCap()-G.eb.length;if(room<n)n=room>=3?odd(room):room>=1?1:0;if(n<1)return;const a=aim(e);for(let i=0;i<n;i++)eb(e.x-20,e.y+(e.my||0),a+fanAngle(n,sp,i),s,c);}
function ring(e,n,s,off,c){n=ringN(n);n=Math.min(n,Math.max(0,ebCap()-G.eb.length));if(n<4)return;for(let i=0;i<n;i++)eb(e.x,e.y,off+i*Math.PI*2/n,s,c,6);}
function spawnBoss(o){o=o||{};const D=DISTRICTS[G.di],k=o.k!=null?o.k:D.boss,mini=!!o.mini;
  const tab=[['fan5','summon','fan7','ring'],['spiral','ring','fan5','spiral','summon'],['laser','ring','laser','fan7','spiral'],['spiral','laser','ring','fan9','summon','laser','fan7']];
  const pats=o.pats||tab[k]||ATAB[k];
  const hp=o.hp||Math.round((340+110*Math.min(k,4))*(1+.35*G.loop)*(G.loop||G.pos?1:.85)*(DF.el?1.25:1)*(mini?.5:1)*UPS.hp);
  const nm=o.nm||D.bossName;
  G.boss={type:'boss',k,mini,nm,lbl:o.lbl,x:W+120,y:H/2,r:o.r||(k===3?54:46),hp,max:hp,t:0,flash:0,lists:[pats.slice(0,Math.max(2,Math.ceil(pats.length/2))),pats,pats],ph:1,pi:0,pc:-2,bt:0,cnt:0,sa:0,lasers:[],score:o.score||5000*(k+1),
    col:o.col||[D.a,D.b,D.a,D.a][k]||D.a,p2:mini?6:14,p3:mini?11:26,minBar:mini?14:BOSS_MIN_BAR,floor:Math.ceil(hp*.62)};
  UIK.portraitSwap(G.boss);G.en.push(G.boss);banner('WARNING',G.boss.nm+' · '+(o.sub||D.bossSub),true,3);AU.boss=true;AU.sfx('warn');NR.emit('bossIn',{mini});
  if(G.live){const sg=bossSong(k,mini);if(sg){AU.switchTo(sg);AU.intense(false);}else AU.intense(true);}
  return G.boss;}

/* ---------- effects + scoring ---------- */
function burst(x,y,col,n=18,sp=260,life=.6){if(!SET.part)return;if(SET.calm){if(FXV.near(x,y))return;n=Math.ceil(n*.25);life*=.45;}for(let i=0;i<n;i++){const a=rnd(0,7),s=rnd(40,sp);G.pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(life*.5,life),m:life,c:col,sz:rnd(1.5,3.5)});}}
function floater(x,y,txt,c='#ffffff'){G.fl.push({x,y,txt:say(txt),c,l:1});}
const shake=v=>{v=v*[0,.45,1][SET.shake]*(SET.rm?.3:1);G.shake=Math.max(G.shake,window.COM?COM.sk(v):v);};   // comfort.js caps the amplitude (and 0 in reduced motion)
const TS=6,TIERS=4;                                      // power points per tier, number of tiers
const tierOf=n=>Math.min(TIERS,1+Math.floor(n/TS));
const comboK=()=>tierOf(C.n)*(window.RET&&RET.fever&&RET.fv.on?RET.fv.k:1);                            // score multiplier = tier (x1..x4)
const TIERC=['#b9b3e6','#19e3ff','#ffe14d','#ff2d95'];  // meter colour per tier
function tierSet(n,why,x,y){const t0=tierOf(C.n);C.n=clamp(n,0,TIERS*TS-1);const t1=tierOf(C.n);AU.tier=t1;
  if(t1!==t0){G.tpop=.7;G.tdir=t1>t0?1:-1;
    if(t1>t0){floater(x==null?P.x:x,(y==null?P.y:y)-52,'TIER ×'+t1,TIERC[t1-1]);AU.sfx('tier');G.rings.push({x:P.x,y:P.y,l:.6,m:.6,c:TIERC[t1-1]});G.flash=Math.max(G.flash,.1*FX());
      NR.emit('tier',{tier:t1,why});try{if(navigator.vibrate)navigator.vibrate(20);}catch(e){}}
    else{floater(P.x,P.y-40,'TIER ×'+t1,'#ff6a7a');NR.emit('tier',{tier:t1,why});}}}
function tierGain(pts,beat,kind,x,y){if(C.last===beat&&kind!=='dash')return false;C.last=beat;G.perf++;C.lb=G.bc;C.best=Math.max(C.best,C.n+pts);tierSet(C.n+pts,kind,x,y);return true;}
function tierDrop(why){if(C.n<=0)return;if(window.FYS)FYS.ev('multbreak');tierSet(C.n-TS,why);C.lb=G.bc;}
function onPerfect(kind,j,x,y){J.ok++;G.rings.push({x,y,l:.5,m:.5,c:kind==='dash'?'#19e3ff':'#ffe14d'});
  floater(x,y-30,kind==='dash'?'ON BEAT':'PERFECT','#ffe14d');AU.sfx('perfect');
  tierGain(kind==='dash'?3:1,j.beat,kind,x,y);NR.emit('perfect',{kind,x,y,combo:C.n});
  try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}}
// a graze is judged against the beat grid; the dash is judged and snapped in update()
function tryPerfect(kind,ts,x,y){const j=judge(ts);J.n++;J.last={kind,ok:j.ok,dt:Math.round(j.dt),beat:j.beat,at:performance.now()};
  if(j.ok&&(kind!=='graze'||C.last!==j.beat))onPerfect(kind,j,x,y);return j.ok;}
const healK=()=>(ST.on?ST.heal*TUNE2.stHeal:1)*DF.heal;
function kill(e){const D=DISTRICTS[G.di];G.kills++;NR.emit('kill',{e,boss:false});const m=e.pf?2:1,pts=Math.max(1,Math.round(e.score*G.mult*comboK()*m*STILL.sk));G.score+=pts;floater(e.x,e.y-10,'+'+pts,m>1?'#ffe14d':D.b);if(e.pf)tierGain(1,Math.round(bpos()),'kill',e.x,e.y);
  burst(e.x,e.y,D.a,e.type==='gunship'?50:22,e.type==='gunship'?380:260);burst(e.x,e.y,'#ffffff',8,160,.3);if(SET.calm)G.rings.push({x:e.x,y:e.y,l:.35,m:.35,c:D.a});if(window.FYS)FYS.ev('kill',e);AU.sfx('boom');
  const drop=(t,dx=0,dy=0)=>G.pk.push({t,x:e.x+dx,y:e.y+dy,vx:rnd(-40,20),vy:rnd(-60,60),bob:rnd(0,7)});
  if(e.type==='drone'||e.type==='charger'||e.type==='flank'){if(GX()<.6+(SH.lk||0)*3||e.el)drop('shard');if(WP.canGain()&&GX()<.04)drop('up',10,-10);}
  else if(e.type==='swarm'){if(GX()<.25)drop('shard');}
  else if(e.type==='mine'){drop('shard');if(GX()<.2)drop('shard',6,6);}
  else if(e.type==='turret'){drop('shard',-8);drop('shard',8);if(GX()<.22)drop(WP.canGain()?'up':'emp');}
  else if(e.type==='gunship'){drop(WP.canGain()&&GX()<.6?'up':'emp');for(let i=0;i<4;i++)drop('shard',rnd(-20,20),rnd(-20,20));}
  else if(e.type==='gate'){for(let i=0;i<3;i++)drop('shard',0,rnd(-30,30));}
  if(GX()<(.009+(SH.lk||0)*.3)*healK()&&P.hp<P.max)drop('hp');}   // a district has 300+ kills now: one hull drop in about 110
// a dash waiting for its beat already protects the ship (P.dq)
/* DASH direction with no input (and no move in the last 0.3 s): never a stale heading. Picks the 8-way direction whose landing spot has the most free space,
   away from bullets and foes (predicted .25 s ahead) and from walls; ties go up the screen (world right, the way the ship faces). */
function dashSafeDir(){const L=210,x0=P.x,y0=P.y,x1=rotMode?64:24,x2=window.PMAXX?PMAXX():W-60,y1=36,y2=H-54;let best=[1,0],bs=-1e9;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.round(Math.cos(a)),dy=Math.round(Math.sin(a)),n=Math.hypot(dx,dy);const ux=dx/n,uy=dy/n;
    const ex=clamp(x0+ux*L,x1,x2),ey=clamp(y0+uy*L,y1,y2);let sc=ux*.15-Math.hypot(x0+ux*L-ex,y0+uy*L-ey)/L*2;
    for(const b of G.eb){const d=Math.hypot(b.x+b.vx*.25-ex,b.y+b.vy*.25-ey);if(d<150)sc-=(150-d)/150;}
    for(const e of G.en){const d=Math.hypot(e.x-ex,e.y-ey);if(d<120)sc-=(120-d)/240;}
    if(sc>bs+1e-9){bs=sc;best=[ux,uy];}}
  return best;}
function hurt(n){n=n>1?n:1;if(P.inv>0||P.dashT>(P.dashSh||0)||P.dq||G.dead||godMode||ST.over)return;if(SH.absorb())return;P.hp=Math.max(0,P.hp-n);if(n>1){shake(12);G.flash=Math.max(G.flash,.3*FX());}   // a heavy shell takes 2 hull
  ST.hits++;P.inv=1.5;G.mult=Math.max(1,Math.floor(G.mult*5)/10);tierDrop('hit');G.glitch=.45*FX();G.flash=.25*FX();AU.sfx('hurt');NR.emit('hurt');
  burst(P.x,P.y,'#ff3050',24,300);if(P.hp<=0)die();}
function die(){G.dead=true;G.deadT=0;G.slow=.3;shake(16);burst(P.x,P.y,'#ffffff',40,420,1);burst(P.x,P.y,DISTRICTS[G.di].a,60,500,1.2);AU.sfx('big');}

/* ---------- beat events: waves, enemy fire, boss phases ---------- */
function beatPump(){const p=bpos(),q=Math.floor(p*4);G.bp=p;
  if(G.rev!==BT.rev){G.rev=BT.rev;G.lq=q-1;}
  if(q-G.lq>8)G.lq=q-1;                                  // after a stall, skip instead of firing a burst
  for(let i=G.lq+1;i<=q;i++){onTick(i);if(((i%4)+4)%4===0)onBeat(Math.floor(i/4));}
  G.lq=q;}
function onTick(i){const e=G.boss;if(e&&((i%4)+4)%4===0&&e.x<=bossX()&&e.pc>=0&&e.lists[e.ph-1][e.pi%e.lists[e.ph-1].length]==='spiral'&&!G.dead){
  const sp=e.ph===3?1.1:1;e.sa+=.9;const arms=3+(ST.on?(ST.lvl>=6)+(ST.lvl>=10):0)+(DF.el?1:0);eb.src=e;for(let j=0;j<arms;j++)eb(e.x,e.y,e.sa+j*6.2832/arms,(150+10*diff())*sp,'#ff3dbb',5);eb.src=null;}}
function onBeat(i){G.bc++;const d=diff();NR.emit('beat',{i});if(i%4===0)NR.emit('bar',{i,bar:i/4});
  if(C.n>0&&G.bc-C.lb>8+SH.ck-(window.HEAT?HEAT.td:0))tierDrop('idle');                    // the tier slips one step after 8 beats without a gain
  if(!G.dead&&!ST.over)DIR.beat(i);                     // the director spawns the waves (phrases of the song, density follows its loudness)
  if(G.dead)return;
  for(const e of G.en){
    if(e.type==='boss'){bossBeat(e,d);continue;}
    // every shooter glows for the whole beat before it fires (e.arm); a shot without that beat of warning is never fired
    if(e.type==='drone'||e.type==='flank'){const ir=()=>e.x<W-30&&e.x>P.x+60&&e.y>14&&e.y<H-14&&Math.hypot(e.x-P.x,e.y-P.y)>minShot(150+22*d);
      if(--e.bf<=0){if(e.arm&&ir()){eb.src=e;if(e.el)fan(e,3,.42,150+22*d,'#ffd23d');else eb(e.x,e.y,aim(e),150+22*d);eb.src=null;}e.bf=fireIn(gx(1.8,3)/d/frK()/(e.el?1.3:1));}
      e.arm=e.bf===1&&ir();}
    else if(e.type==='turret'){const on=e.t<6.5&&e.x<=e.stop,far=()=>Math.hypot(e.x-P.x,e.y-P.y)>minShot(170+15*d);
      if(on){if(--e.bf<=0){if(e.arm&&far()){eb.src=e;fan(e,3+(d>1.4||e.el?2:0),.5,170+15*d,e.el?'#ffd23d':'#ffa02d');eb.src=null;}e.bf=fireIn(1.5/d/frK());}e.arm=e.bf===1;}else e.arm=false;}
    else if(e.type==='gunship'){const on=e.x<W-100,far=()=>Math.hypot(e.x-P.x,e.y-P.y)>minShot(210);
      if(on){if(--e.bf<=0){if(e.arm&&far()){eb.src=e;e.bn++;if(e.bn%2)ring(e,12+2*G.pos,120+12*d,e.t,'#ff3dbb');else fan(e,3,.3,210,'#ffa02d');eb.src=null;}e.bf=fireIn(1.4/d);}e.arm=e.bf===1;}else e.arm=false;}
  }}
function bossBeat(e,d){if(e.bm===undefined&&window.BMV)BMV.init(e);e.bt++;const bar=Math.floor(e.bt/4),ph=bar>=e.p3?3:bar>=e.p2?2:1;     // phases change on bar p2 and p3; the boss cannot fall earlier than minBar (armour holds its HP at a floor)
  e.floor=bar>=e.minBar?0:bar>=e.p3?Math.max(1,Math.ceil(e.max*.04)):bar>=e.p2?Math.ceil(e.max*.3):Math.ceil(e.max*.62);e.minBar_=e.minBar;
  if(ph!==e.ph){e.ph=ph;e.pi=0;e.pc=-2;e.cnt=0;G.eb=[];e.lasers=[];e.arm=false;banner(ph===2?'PHASE 2':'FINAL PHASE',e.nm,true,2.2);G.flash=Math.max(G.flash,.25*FX());shake(10);AU.sfx('phase');NR.emit('bossPhase',{ph});
    if(P.hp<P.max||!e.mini)G.pk.push({t:'hp',x:Math.min(e.x,W-80),y:e.y,vx:-150,vy:rnd(-50,50),bob:0});   // a broken armour plate drops a repair
    return;}
  if(e.x>bossX()||G.dead){e.arm=false;return;}
  const list=e.lists[e.ph-1];e.pc++;if(e.pc<0){e.arm=bossNext(e);return;}if(e.pc>=8){e.pc=0;e.pi=(e.pi+1)%list.length;e.cnt=0;}
  const c=e.pc,cad=e.ph===3?1:2,sp=e.ph===3?1.1:1,c2='#ffa02d',wasArm=e.arm;if(wasArm)e.fireT=.42;eb.src=wasArm?e:{arm:false};
  if(e.bm)BMV.beat(e,list[e.pi%list.length],c,d);else switch(list[e.pi%list.length]){
    case'fan5':if(c%cad===0)fan(e,5,.9,(190+15*d)*sp,c2);break;
    case'fan7':if(c%cad===0)fan(e,7,1.2,(180+15*d)*sp,c2);break;
    case'fan9':if(c%cad===0)fan(e,9,1.5,(190+15*d)*sp,c2);break;
    case'ring':if(c%cad===0){ring(e,14+2*Math.min(e.k,3),(140+10*d)*sp,e.cnt*.21,'#ff3dbb');e.cnt++;}break;
    case'summon':if(c===0||c===4||(e.ph===3&&(c===2||c===6))){en('drone',{x:W+20,y:gx(60,H-100),amp:40,ph:gx(0,6)});en('charger',{x:W+60,y:gx(60,H-100)});}break;
    case'laser':if(c%(ST.on&&ST.lvl>=8&&!(window.RET&&RET.walls)||DF.el?2:3)===0)e.lasers.push({x:e.x-30,y:e.y,a:aim(e),t:0});break;}
  eb.src=null;e.arm=bossNext(e);}
// what the boss fires on the beat k beats from now (k>=1): {t:'fan',n,sp,spd} / {t:'ring',n,spd,off} / {t:'spiral'} / null. bossBeat fires exactly this; the safe-path check plans against it.
function bossShot(e,k){if(e.bm)return null;let pc=e.pc+k,pi=e.pi;const list=e.lists[e.ph-1];if(pc<0)return null;while(pc>=8){pc-=8;pi=(pi+1)%list.length;}
  const d=diff(),cad=e.ph===3?1:2,sp=e.ph===3?1.1:1,c=pc;
  switch(list[pi%list.length]){
    case'fan5':return c%cad===0?{t:'fan',n:fanN(5),sp:.9,spd:(190+15*d)*sp}:null;
    case'fan7':return c%cad===0?{t:'fan',n:fanN(7),sp:1.2,spd:(180+15*d)*sp}:null;
    case'fan9':return c%cad===0?{t:'fan',n:fanN(9),sp:1.5,spd:(190+15*d)*sp}:null;
    case'ring':return c%cad===0?{t:'ring',n:ringN(14+2*Math.min(e.k,3)),spd:(140+10*d)*sp,off:(pc===c&&pi===e.pi?e.cnt:0)*.21}:null;
    case'spiral':return{t:'spiral',spd:(150+10*d)*sp};}
  return null;}
// will the boss fire on the next beat? (the glow and the closing ring show it for the whole beat before)
function bossNext(e){if(e.x>bossX()||G.dead)return false;if(e.bm)return BMV.next(e);const list=e.lists[e.ph-1];let pc=e.pc+1,pi=e.pi;if(pc<0)return false;if(pc>=8){pc=0;pi=(pi+1)%list.length;}
  const cad=e.ph===3?1:2;switch(list[pi%list.length]){
    case'fan5':case'fan7':case'fan9':case'ring':return pc%cad===0;
    case'summon':return pc===0||pc===4||(e.ph===3&&(pc===2||pc===6));
    case'laser':return pc%(ST.on&&ST.lvl>=8&&!(window.RET&&RET.walls)||DF.el?2:3)===0;
    case'spiral':return true;}
  return false;}

/* ---------- update ---------- */
function update(dt){
  if(SH.active){SH.tick(dt);return;}                      // pit stop: the world waits
  G.t+=dt;const D=DISTRICTS[G.di],d=diff();
  const btk=G.bt>0?(G.btk||.5):1,jk=RET.juice&&RET.JU&&!G.dead?RET.JU.k:1,sdt=dt*G.slow*btk*PW.wk*RET.asW()*jk,pdt=dt*G.slow*jk;if(G.bt>0)G.bt-=dt;const spT=(G.boss?.63:1)*52*BT.bpm/60;if(!G.spd)G.spd=spT;G.spd+=(spT-G.spd)*Math.min(1,dt*3/(4*BT.spb));G.scroll+=G.spd*sdt;   // scroll = 52 px per beat, glides over a bar when the song changes
  
  if(G.banner.t>0)G.banner.t-=dt;if(G.note.t>0)G.note.t-=dt;if(G.hint.t>0)G.hint.t-=dt;if(window.HINT)HINT.tick(dt);
  G.shake=Math.max(0,G.shake-40*dt);G.glitch=Math.max(0,G.glitch-dt);G.flash=Math.max(0,G.flash-dt);G.empT=Math.max(0,G.empT-dt);
  for(const x of G.delayed){x.t-=dt;if(x.t<=0){x.dead=1;x.f();}}G.delayed=G.delayed.filter(x=>!x.dead);
  if(G.dead){G.deadT+=dt;if(G.deadT>2.2)gameOver();}
  if(!G.dead){beatPump();
    if(G.t>1.5&&!G.hint.txt&&!TIP.done&&!G.lab&&!G.tut){hintShow(say('Dash through fire; on the pulse for more'),6);}}   // the one hint, until the first on-beat dash
  else G.bp=bpos();

  /* player */
  if(!G.dead){
    let mx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),my=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(window.FILMV&&FILMV.up())[mx,my]=[-my,mx];   // ?sky=avenue: up = forward
    if(mx||my){const l=Math.hypot(mx,my);P.dx=mx/l;P.dy=my/l;P.mvT=G.t;}
    const dashTs=pressed.ShiftLeft||pressed.ShiftRight||pressed.KeyK||pressed.Dash;
    if(window.ABIL&&ABIL.on)ABIL.dashIn(dashTs,mx,my,pdt);else{   // abilities.js: dash charges + power-up traits (?abil=0 = this old dash)
    const canDash=()=>P.dashCd<=0||SH.spare>0;
    // DASH is snapped to the beat: a press inside the window waits for the beat (at most the window), then counts as on-beat. Outside the window it dashes at once, off-beat, and the tier drops.
    const goDash=(on,j)=>{if(P.dashCd>0)SH.spare--;P.dashT=.2;P.dashCd=1;if(!(mx||my)&&G.t-P.mvT>.3){const d=dashSafeDir();P.dx=d[0];P.dy=d[1];}AU.sfx('dash');
      P.dashPf=on;
      if(on){P.dashCd=.5;G.score+=Math.round(200*G.mult*comboK());J.n++;J.last={kind:'dash',ok:true,dt:Math.round(j.dt),beat:j.beat,at:performance.now()};onPerfect('dash',j,P.x,P.y);
        if(!TIP.done){TIP.done=true;save('mnr_tipdone',true);}}
      else{J.n++;J.last={kind:'dash',ok:false,dt:Math.round(j.dt),beat:j.beat,at:performance.now()};tierDrop('late');floater(P.x,P.y-30,'OFF BEAT','#ff6a7a');}};
    if(dashTs&&!P.dq&&canDash()){const j=judge(dashTs);
      if(!j.ok)goDash(false,j);
      else{const rem=(j.beat-bpos())*BT.spb;if(rem>.006&&!SET.all)P.dq={beat:j.beat,j,t:.3};else goDash(true,j);}}
    else if(P.dq){P.dq.t-=dt;if(bpos()>=P.dq.beat-.002||P.dq.t<=0){const q=P.dq;P.dq=null;if(canDash())goDash(true,q.j);}}}
    if(P.dashT===.2&&window.CTR)CTR.dash();   // counter.js: parry / vent on the frame a dash starts
    P.dashT=Math.max(0,P.dashT-pdt);P.dashCd=Math.max(0,P.dashCd-pdt);P.inv=Math.max(0,P.inv-pdt);if(P.dashT<=0)P.dashPf=false;
    const py0=P.y;
    if(P.dashT>0){P.x+=P.dx*1050*pdt;P.y+=P.dy*1050*pdt;if(!SET.calm&&Math.random()<.9)G.pt.push({x:P.x,y:P.y,vx:0,vy:0,l:.25,m:.25,c:D.b,sz:10,ghost:1});}
    else if(touch){const sk=SENS[SET.sens-1]||1.5,tx=touch.px+(touch.x-touch.sx)*sk,ty=touch.py+(touch.y-touch.sy)*sk;const ddx=tx-P.x,ddy=ty-P.y,l=Math.hypot(ddx,ddy);
      if(l>3){P.dx=ddx/l;P.dy=ddy/l;P.mvT=G.t;}const s=Math.min(l,520*pdt);if(l>0){P.x+=ddx/l*s;P.y+=ddy/l*s;}}
    else{const l=Math.hypot(mx,my)||1;P.x+=mx/l*300*pdt;P.y+=my/l*300*pdt;}
    const cx=clamp(P.x,rotMode?64:(RET.bossfix!==false?44:24),window.PMAXX?PMAXX():W-60),cy=clamp(P.y,36,H-54);   // portrait keeps the ship above the tier meter
    if(touch){if(cx!==P.x||P.dashT>0){touch.sx=touch.x;touch.px=cx;}if(cy!==P.y||P.dashT>0){touch.sy=touch.y;touch.py=cy;}}   // finger past the edge: re-anchor, no dead zone
    P.x=cx;P.y=cy;
    P.tilt+=(clamp((P.y-py0)/(pdt*300||1),-1,1)*.25-P.tilt)*Math.min(1,dt*10);
    if((pressed.KeyX||pressed.KeyL||pressed.Emp)&&P.emp>0&&window.CTR)CTR.emp();   // counter.js: shield strip, good EMP, combo (before the clear)
    if(pressed.KeyX||pressed.KeyL||pressed.Emp){if(window.ABIL&&ABIL.on)ABIL.emp();else if(P.emp>0){P.emp--;G.empT=.6;G.flash=Math.max(G.flash,.3*FX());shake(9);AU.sfx('emp');
      for(const b of G.eb){burst(b.x,b.y,D.b,2,80,.4);G.score+=5;}G.eb=[];G.en.forEach(e=>{if(e.type!=='boss')e.hp-=10;else e.hp-=25;e.flash=.2;});if(G.boss)G.boss.lasers=[];}}
    // the ship shoots itself on a grid of the beat (a 16th note for the Courier): one shot per grid cell, shots on the beat itself are gold pulse shots
    const firing=SET.auto||K.Space||K.KeyJ||touchFire;
    const gs=SH.gridStep(),cell=Math.floor(G.bp/gs+1e-6),fresh=cell>P.fg;P.fg=cell;
    if(P.over){P.heat-=48*pdt;if(P.heat<=25)P.over=false;}
    else if(firing&&fresh&&SH.cellOn(cell)){const fr=SH.shot(),x=P.x+22,y=P.y+2,pf=Math.abs(cell*gs-Math.round(cell*gs))<.01?1:0;P.heat+=fr.heat;
      SH.volley(x,y,pf);NR.emit('fire',{x,y,pf});SH.extra(cell,gs);
      AU.sfx('shot');if(P.heat>=100){P.heat=100;P.over=true;AU.sfx('heat');if(!rotMode)floater(P.x,P.y-24,'OVERHEAT','#ff5050');}}
    if(firing&&!P.over)P.heat=Math.max(0,P.heat-4*pdt);else if(!firing)P.heat=Math.max(0,P.heat-34*pdt);
    if(!SET.calm&&Math.random()<.7)G.pt.push({x:P.x-18,y:P.y+rnd(-2,2)+2,vx:rnd(-220,-120),vy:rnd(-15,15),l:.3,m:.3,c:D.a,sz:rnd(2,4)});
  }
  pressed={};

  /* waves & boss trigger */
  if(ST.on){ST.tick(dt);}
  else if(G.lab||G.tut){}                                        // the LAB stage: no waves, no district clock, no boss timer; the LAB panel decides what appears (lab.js)
  else if(!G.dead&&!G.boss&&!G.bossDone){G.dt+=dt;DIR.tick(dt);                 // the director schedules the waves on bar lines; it also decides when the boss comes
    if(!G.preload&&G.dt>10){G.preload=true;const n=nextDi(G.di).di;loadTrack(stageFor(G.di,true));loadTrack(stageFor(n,false));}}
  else if(!G.dead&&G.boss&&G.boss.mini&&!ST.on){G.dt+=dt;DIR.tick(dt);}
  if(G.transT>=0&&!ST.on){G.transT-=dt;if(G.transT<0){NR.emit('districtEnd',{di:G.di});const nx=nextDi(G.di);if(nx.wrap)G.loop++;SH.pit(()=>enterDistrict(nx.di));}}

  /* enemies */
  const sdtA=sdt;
  for(const e of G.en){const sdt=e.gnd||!window.LEAK||!RET.leak?sdtA:sdtA*LEAK.es(e);e.t+=sdt;e.flash=Math.max(0,e.flash-dt);   // leak.js: flyers are calmer (LEAK.es), ground enemies keep their own pace
    switch(e.fp&&window.FM&&FM.mv(e,sdt,d)||window.ZOO&&RET.zoo&&ZOO.mv(e,sdt,d)?'_z':e.type){   // formations.js: units on a path (RET.vary); zoo.js: hovering flyers + the new kinds move themselves
      case'drone':e.x-=(120+15*d)*sdt;e.y=e.by+Math.sin(G.bp*Math.PI/2+(e.ph||0))*(e.amp||0);break;
      case'turret':if(e.t<6.5){if(e.x>e.stop)e.x-=150*sdt;}else{e.x-=180*sdt;e.y-=40*sdt;}break;
      case'charger':{const aw=Math.max(.55,BT.spb*1.05);if(DMG.on&&e.x>W-70&&e.t<3){e.x-=Math.max(130,(e.x-W+70)*2.2)*sdt;e.t=Math.min(e.t,.35);}else if(e.t<.7)e.x-=130*sdt;else if(e.t<.7+aw){e.y+=(P.y-e.y)*Math.min(1,sdt*5);e.aimL=1;}else{e.aimL=0;e.x-=(DMG.on?Math.min(DMG.cvMax,DMG.cv+40*d):600+60*d)*sdt*(e.el?1.2:1);}}break;
      case'gunship':if(e.x>W-170)e.x-=60*sdt;else e.y=e.by+Math.sin(e.t*.8)*60;
        if(e.t>13)e.x-=90*sdt;break;
      case'gate':e.x-=95*sdt;if(G.di>=3||G.loop)e.gy+=Math.sin(e.t*1.4)*40*sdt;{const tl=Math.max(.45,BT.spb*1.05),cyc=e.t%(2.8+tl),on0=tl+.4;e.on=cyc>on0;e.tele=cyc>on0-tl&&cyc<=on0;}
        if(e.on&&!G.dead&&Math.abs(P.x-e.x)<9&&(P.y<e.gy-e.gap/2+4||P.y>e.gy+e.gap/2-4))hurt();break;
      case'flank':DIR.moveFlank(e,sdt,d);break;
      case'swarm':DIR.moveSwarm(e,sdt,d);break;
      case'mine':DIR.moveMine(e,sdt,d);break;
      case'boss':bossUpdate(e,sdt,d);break;
      case'gtank':case'gturret':case'gwalker':if(window.LEAK)LEAK.move(e,sdt);break;}
    if(e.vz)VAR.pace(e,sdt,d);   // variants.js: mini / large pace, medic link
    if(e.type!=='gate'&&e.type!=='boss'&&!G.dead&&e.x<W-2&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+(HARD?8:5)){hurt();if(e.type!=='gunship'&&e.type!=='carrier'&&!e.noRam){e.hp=0;e.rk=1;}}
    if(e.type==='boss'&&!G.dead&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+6)hurt();
  }
  /* player bullets */
  for(const b of G.pb){const hk=Math.min(3,Math.max(b.hk||0,SH.hm||(SET.aim?.6:0)));if(hk)SH.steer(b,sdt,hk);b.x+=b.vx*sdt;b.y+=b.vy*sdt;
    for(const e of G.en){if(e.hp<=0||e.dying||e.gr)continue;let hit=false;
      if(e.type==='gate'){hit=Math.abs(b.x-e.x)<14&&(Math.abs(b.y-(e.gy-e.gap/2))<16||Math.abs(b.y-(e.gy+e.gap/2))<16);}
      else hit=(b.x-e.x)**2+(e.hy?Math.max(0,Math.abs(b.y-e.y)-e.hy):b.y-e.y)**2<(e.r+4+(b.rad||0))**2;   // hy (forms.js): the wings one sees count too
      if(hit&&b.px&&b.px.has(e))continue;
      if(hit&&e.zt&&window.ZOO&&ZOO.block(b,e)){b.dead=1;if(Math.random()<.5)burst(b.x,b.y,'#4ad1ff',3,120,.25);AU.sfx('hit');break;}   // zoo.js: a shield absorbs the shot
      if(hit&&(e.type!=='boss'||e.x<W-20)){e.hp-=DMG.hit(b.dm*(b.pf?SH.sharp:1),b,e)*(e.shl?.45:1);e.flash=.06;e.pf=b.pf;if(b.tm)e.dk=G.t;if(b.wid)e._wk=b.wid;if(b.px){b.px.add(e);if(b.pn!=null&&--b.pn<0)b.dead=1;}else b.dead=1;G.score+=2;if(b.sp||b.zp||b.cl||b.ax||b.sh||b.fg)WP.hit(b,e);if(Math.random()<.1)burst(b.x,b.y,'#ffffff',2,120,.2);if(G.t-(e.sk||0)>.1&&ART.fx.length<14){e.sk=G.t;ART.boom(FXW.hk(b,'hit-spark'),b.x,b.y,30,.16);if(e.type==='boss'&&RET.sprites&&FXW.has('hitconfirm'))ART.boom('hitconfirm',b.x,b.y,44,.4);}if(e.type==='boss'&&window.FYS)FYS.ev('bosshit');AU.sfx('hit');break;}}
    if(b.rc>0&&(b.y<2&&b.vy<0||b.y>H-2&&b.vy>0)){b.vy=-b.vy;b.rc--;b.y=clamp(b.y,3,H-3);if(b.px)b.px.clear();}
    else if(b.rc>0&&b.x>W-4&&b.vx>0){b.vx=-b.vx*.9;b.rc--;if(b.px)b.px.clear();}
    if(b.x>W+30||b.x<-30||b.y<-20||b.y>H+20)b.dead=1;}
  G.pb=G.pb.filter(b=>!b.dead);
  {const cap=touchUI||rotMode?44:64;let over=G.pb.length-cap;if(over>0)for(const b of G.pb){if(over<=0)break;if(!b.big&&!b.pf){b.dead=1;over--;}}G.pb=G.pb.filter(b=>!b.dead);}   // player bullets alive at once: the oldest side/spray shots go first (aimed, big and on-beat shots stay), so no weapon fills the screen
  if(G.pb.length>pbCap())G.pb.splice(0,G.pb.length-pbCap());   // player-bullet cap (g.js): the oldest shots go first
  DMG.pass(dt);
  for(const e of G.en){if(e.type==='boss'&&e.floor>0&&e.hp<e.floor){e.hp=e.floor;if(!(e.lk>0)){e.lk=.35;if(!e.armN||G.t-e.armN>6){e.armN=G.t;floater(e.x,e.y-e.r-18,'ARMOUR','#19e3ff');}}}
    if(e.lk>0)e.lk-=dt;
    if(DMG.on&&e.gr&&e.hq!=null&&e.hp<e.hq)e.hp=e.hq;   // a kill's own blast (earlier in this loop) must not finish an enemy still entering
    if(e.hp<=0&&!e.dead){e.dead=1;if(e.type==='boss')bossDown(e);else kill(e);}
    if(e.x<-120||e.y<-120)e.dead=1;}
  G.en=G.en.filter(e=>!e.dead);

  /* enemy bullets */
  for(const b of G.eb){const bdt=sdt*RET.asB();b.x+=b.vx*bdt;b.y+=b.vy*bdt;if(b.x<-30||b.x>W+30||b.y<-30||b.y>H+30){b.dead=1;continue;}
    if(G.dead)continue;const dd=b.vol?VOL.dd(b):Math.hypot(b.x-P.x,b.y-P.y);
    if(P.dashT>(P.dashSh||0)&&dd<26){b.dead=1;G.score+=Math.round(25*G.mult*(P.dashPf?2:1));P.heat=Math.max(0,P.heat-6);burst(b.x,b.y,D.b,4,120,.3);continue;}
    if(dd<b.r+3){b.dead=1;hurt(b.dmg);continue;}
    if(!b.g&&dd<24+Math.max(0,b.r-6)){b.g=1;const pf=tryPerfect('graze',null,P.x,P.y);G.score+=Math.round(10*G.mult*(pf?2:1));P.heat=Math.max(0,P.heat-4);G.mult=Math.min(9.9,G.mult+.02);
      if(!SET.calm)G.pt.push({x:(b.x+P.x)/2,y:(b.y+P.y)/2,vx:0,vy:-30,l:.3,m:.3,c:'#ffffff',sz:2});AU.sfx('graze');NR.emit('graze',{pf:!!pf});}}
  G.eb=G.eb.filter(b=>!b.dead);

  /* pickups */
  for(const p of G.pk){p.bob+=dt*4;const dx=P.x-p.x,dy=P.y-p.y,l=Math.hypot(dx,dy);
    if(l<NR.mod.mag&&!G.dead){p.vx+=dx/l*1400*sdt;p.vy+=dy/l*1400*sdt;}else{p.vx+=(-70-p.vx)*sdt*2;p.vy*=1-sdt*2;}
    p.x+=p.vx*sdt;p.y+=p.vy*sdt;
    if(l<22&&!G.dead){p.dead=1;AU.sfx('pick');if(window.RWD)RWD.pick(p);
      if(p.t==='shard'){const sk=SH.smk||1;G.mult=Math.min(9.9,+(G.mult+.1*sk).toFixed(2));G.score+=Math.round(50*G.mult*sk);}
      if(p.t==='hp'){P.hp=Math.min(P.max,P.hp+1);floater(P.x,P.y-24,'HULL +1','#3dffb0');}
      if(p.t==='up'){WP.gain();AU.sfx('up');NR.emit('weaponUp');}
      if(p.t==='emp'){P.emp=Math.min(3,P.emp+1);floater(P.x,P.y-24,'EMP +1','#ffb020');}
      if(p.t==='pw')NR.emit('pickup',p);if(p.t!=='shard')NR.emit('took',p);}
    if(p.x<-30)p.dead=1;}
  G.pk=G.pk.filter(p=>!p.dead);
  for(const p of G.pt){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.l-=dt;}G.pt=G.pt.filter(p=>p.l>0);
  const ptCap=[0,60,300][SET.part];if(G.pt.length>ptCap)G.pt.splice(0,G.pt.length-ptCap);
  for(const f of G.fl){f.y-=30*dt;f.l-=dt;}G.fl=G.fl.filter(f=>f.l>0);
  for(const r of G.rings)r.l-=dt;G.rings=G.rings.filter(r=>r.l>0);
  if(!G.dead&&G.slow<1)G.slow=Math.min(1,G.slow+dt);
  NR.emit('tick',dt);
  SH.upd(sdt);
}

function bossUpdate(e,dt,d){
  if(rotMode&&!e.sub)UIK.portraitSwap(e);                // turned to portrait during the fight: a boss without a road changes to its flyer
  const mv=rotMode?'air':UIK.moveOf(e);if(mv!=='air')UIK.bossMove(e,dt,mv);
  else if(e.x>bossX()){e.x-=110*dt;e.y=H/2-20;return;}
  else if(window.FRM&&FRM.on()&&EVS.ON)FRM.berth(e,dt);   // new view: three places to fight from
  else e.y=H/2-20+Math.sin(e.t*.7)*(window.RET&&RET.first30?55:150);   // first30: the boss stays in the centre lane
  for(const l of e.lasers){l.t+=dt;if(l.t>2*BT.spb&&l.t<3.1*BT.spb&&!G.dead){const vx=Math.cos(l.a),vy=Math.sin(l.a),px=P.x-l.x,py=P.y-l.y,pr=px*vx+py*vy;
      if(pr>0&&Math.abs(px*vy-py*vx)<9)hurt();}}
  e.lasers=e.lasers.filter(l=>l.t<3.1*BT.spb);}
function bossDown(e){const D=DISTRICTS[G.di];G.kills++;NR.emit('kill',{e,boss:true});const m=e.pf?2:1,pts=Math.round(e.score*G.mult*comboK()*m);G.score+=pts;floater(e.x,e.y-40,'+'+pts,D.b);
  for(let i=0;i<5;i++){const bx=e.x,by=e.y;G.delayed.push({t:i*.16,f:()=>{burst(bx+rnd(-40,40),by+rnd(-40,40),i%2?D.a:'#ffffff',40,420,1);if(window.FYS)FYS.ev('bossboom');AU.sfx('boom');}});}
  if(window.FYS)FYS.ev('bossdown');AU.sfx('big');shake(22);G.flash=Math.max(G.flash,.4*FX());G.eb=[];G.boss=null;G.bossDone=true;AU.boss=false;AU.intense(false);
  if(e.mini&&!ST.on){G.bossDone=false;DIR.miniDown();banner('MINI-BOSS DOWN','+'+pts,false,2.4);bossLoot(e);return;}   // a mini-boss inside a district: the district goes on
  if(!ST.on){const nx=nextDi(G.di),L=nx.wrap?G.loop+1:G.loop;if(G.live)AU.switchTo(songFor(nx.di,L));}   // back to a stage song on the next bar line
  bossLoot(e);
  if(ST.on){ST.bossDown(e,pts);return;}
  banner('SECTOR CLEAR',D.name+' cleared · +'+pts,false,3);G.transT=4.5;}
function bossLoot(e){if(!ST.on||GX()<ST.heal)G.pk.push({t:'hp',x:e.x,y:e.y,vx:-80,vy:-40,bob:0});
  G.pk.push({t:WP.canGain()?'up':'emp',x:e.x,y:e.y,vx:-80,vy:40,bob:0});
  for(let i=0;i<8;i++)G.pk.push({t:'shard',x:e.x+rnd(-30,30),y:e.y+rnd(-30,30),vx:rnd(-160,-40),vy:rnd(-90,90),bob:0});}
hookable('spawnBoss',()=>spawnBoss,f=>spawnBoss=f);   // layers (build order): athens, fair, hard, armour, density, endramp; endramp runs outermost
hookable('hurt',()=>hurt,f=>hurt=f);   // layers (build order): upgrades, up2, g, grit, legend, classes (outermost)

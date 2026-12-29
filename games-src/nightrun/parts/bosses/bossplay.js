// PURPOSE: boss encounter mechanics (gates, ignoring a boss costs)
// FLAG: bossplay (?bossplay=0)
// TEST: bossplay-test.js
/* ---------- boss ENCOUNTER MECHANICS = parts/bossplay.js (flag RET.bossplay, default ON; ?bossplay=0 = off, ?bossplay=0 / off = the fights before it, exactly). Test: nightrun/bossplay-test.js.
   Owner, 20 Oct 2026: "the enemies, bosses are also very predictable and repeatable; I beat the game very easy on normal ... the game needs to be more creative".
   Every boss had its own moveset (bossmoves.js) but every fight was still "dodge while shooting the bar". Now each boss brings three MECHANICS that change how
   you play, built from placeholder shapes (circles, triangles, squares; real art can replace BPL.draw later):
     GATES (the boss's shield; while a gate is up its armour lets nothing through, B2X room x 0; resolve it and the boss is OPEN for OPEN s, then the next gate rises)
       nodes  : shield nodes orbit the boss; shoot every node (they fire at you while they live)
       medic  : a medic drone holds a link beam on the boss; kill the medic or DASH through the beam
       emp    : an armour plate locks the core; only an EMP strips it
       parry  : a slow signal orb is the only thing that can crack the shell; DASH as it reaches you to send it back
       back   : the shield turns to face you; flank (get above / below) for FLANK s to reach the back
     ARENA rules (the battlefield changes; ignoring them costs hull)
       slab (barrier rises / falls), conveyor (deck pushes you into the boss), grid (laser columns on the bar line), ghost (a mirrored ship hunts you),
       gravity (lanes pull you up / down), blackout (only the beat-lit lane can be seen), zone (a safe ring shrinks)
   Each fight picks 2 of its 3 mechanics per phase (each boss has two gates and one arena rule, so a gate is always up) and shuffles its attack order with a
   seed per attempt (signature verb kept first). A gate that is ignored overloads by itself after FB s, so no fight can lock; armour.js still owns HP, the cap,
   the phase lines and the last stand (EXPOSED = always open). Hooks: armour.js room x BPL.k(e); bossmoves.js BMV.init -> BPL.init; c.js draw; stats.js sheet. */
if(RET.bossplay===undefined)RET.bossplay=!/[?&]bossplay=(0|off)/.test(location.search);   // ON by default; ?bossplay=0 = the fights before it, exactly
if(RET.bossplay)RET.sioKeys.push('mnr_bpcodex');
if(RET.bossfit===undefined)RET.bossfit=!/[?&]bossfit=(0|off)/.test(location.search);   // W87 boss fit: ON by default; ?bossfit=0 = the fights before it, exactly
const BPT={
  tresor:  {m:['nodes','emp','slab'],     line:'BREAK THE BOLTS, EMP THE PLATE'},
  bruecke: {m:['medic','back','conveyor'],line:'CUT THE LINK, FLANK THE SHIELD'},
  schranke:{m:['parry','nodes','grid'],   line:'PARRY THE SIGNAL, SHOOT NODES'},
  messe:   {m:['back','medic','ghost'],   line:'FLANK IT, KILL THE MEDIC'},
  hoplite: {m:['back','parry','slab'],    line:'GET BEHIND IT, PARRY THE SPEAR'},
  adler:   {m:['nodes','medic','blackout'],line:'SHOOT THE DRONES, CUT THE LINK'},
  krake:   {m:['medic','nodes','gravity'],line:'KILL THE MEDIC, RIDE THE PULL'},
  ice:     {m:['emp','parry','blackout'], line:'EMP THE FIREWALL, PARRY THE PACKET'},
  kronos:  {m:['nodes','emp','zone'],     line:'SHOOT THE COINS, STAY IN THE RING'},
  talos:   {m:['back','parry','grid'],    line:'FLANK THE GIANT, PARRY THE SPEAR'}};
/* W40: the 3-line teach, shown once per boss (codex flag t). Each line <= 8 words (HINT diet). */
const BPTEACH={
  tresor:  ['Shielded: your shots barely scratch it','Fly to the bolt row and shoot it','Then it is OPEN and silent: unload'],
  bruecke: ['A green link heals the bridge','Kill the medic or DASH through the link','Flank the shield: get above or below'],
  schranke:['Only its own signal cracks the barrier','DASH as the yellow orb reaches you','Nodes open only to a ship in line'],
  messe:   ['The shield turns to face you','Slip above or below it to break it','A ghost mirrors you: keep moving'],
  hoplite: ['Spear wall faces you: get behind it','DASH the spear orb back at it','Two breaks in a row open it'],
  adler:   ['Drones shield the eagle','Fly to each drone row, shoot it','Then cut the link: three breaks open'],
  krake:   ['The medic feeds every arm','Ride the pull lanes to the medic row','Kill it, then the nodes: it opens'],
  ice:     ['A firewall plate locks the core','EMP strips the plate, then parry','Read the lit lane in the blackout'],
  kronos:  ['Gold coins hold the clock shut','Shoot coins, EMP the plate, stay inside','Three breaks open it: then strike'],
  talos:   ['The giant guards with shield and spear','Flank, parry, flank: three breaks','Grid lasers flash first: stand between']};
const BPN={nodes:'SHIELD NODES',medic:'MEDIC LINK',emp:'ARMOUR PLATE',parry:'PARRY ORB',back:'TURNING SHIELD',slab:'MOVING BARRIER',conveyor:'CONVEYOR DECK',
  grid:'LASER GRID',ghost:'MIRROR GHOST',gravity:'GRAVITY LANES',blackout:'BLACKOUT',zone:'SHRINKING RING'};
const BPH={nodes:'SHOOT THE NODES',medic:'KILL THE MEDIC OR DASH THE LINK',emp:'EMP OR DASH-RAM THE PLATE',parry:'DASH TO PARRY THE ORB',back:'FLANK: GET ABOVE OR BELOW'};
const BP_GATES=['nodes','medic','emp','parry','back'];
const BPL=window.BPL={get on(){return!!RET.bossplay&&!!RET.bossmoves;},T:BPT,N:BPN,BREATH:10,OPEN:18,FB:7,FBW:9,LEAK:.25,LEAKH:.45,LEAKT:40,PT:{easy:0,normal:70,hard:95,vhard:95,legend:0},OPENE:14,EASYN:12,RF:3,RF2:3,GR:3,GRP:4.5,PIN:.75,RB:.35,OPENQ:4,QK:.5,FLANK:.8,TEL:.8,GAP:96,auto:/[?&]bpauto=1/.test(location.search)?1.5:0,seed:null,
  st:null,hz:[]};
/* W87 BOSS FIT (flag RET.bossfit; review 7 task 2): bosses ran 60-200 s and ignoring the gate only cost 1.4-1.9x hull. Playing the mechanic now pays in TIME (a real break
   opens a SURGE window: the armour cap x SG for its length; armour.js caps untouched, only the bossplay multiplier on them) and ignoring pays in HULL (a shorter overload FB,
   a phase timeout PT so no shielded phase drags, denser enraged volleys VK and wider bursts BN). Per-boss rows: SGB (surge) override the tier default. ?bossfit=0 = W53 numbers. */
BPL.FIT={SG:[1.8,1.9,1.9],SGD:{easy:[1.2,1.2,1.2],hard:[1.6,1.8,1.9],vhard:[1.6,1.8,1.9]},SGB:{},FB:7,FBD:{normal:4,hard:5,vhard:5},FBW:9,FBWD:{normal:12},LK:{},PT:{normal:30,hard:60},VK:[2,2,1],BN:5,RM:2,LD:1,RH:1,RHD:{hard:9,vhard:9},SL:5};   // RH: the enrage tier from which every hit takes +1 hull (Hard: off, its enrage already costs 2x+ and the beat bot must still clear Hard stage 5)
Object.defineProperty(BPL,'fit',{get(){return!!RET.bossfit;}});
BPL.sg=e=>{const v=BPL.FIT.SGB[e.bp.id];return v!=null?v:(BPL.FIT.SGD[SET.diff]||BPL.FIT.SG)[BPL.tier()];};
/* W87 moveset density: a phase with 4+ verbs runs SL-beat slots (b.js runs 8; the verbs act on beats 0 / 2 / 4), and a verb a phase never reached opens the next phase, so the shorter fights still show every verb; queued telegraphed hits still fire */
if(typeof bossBeat==='function'){const bb=bossBeat;bossBeat=function(e,d){const ph0=e.ph;bb(e,d);const b=e.bp;if(!BPL.on||!BPL.fit||!b||!e.lists)return;
  if(ph0&&e.ph!==ph0&&e.lists[e.ph-1]){const vs=(BMV.st&&BMV.st.verbs)||{},l=e.lists[e.ph-1],all=(e.lists[ph0-1]||[]).filter(v=>!vs[v]&&!l.includes(v)).concat(l);
    e.lists[e.ph-1]=all.filter(v=>!vs[v]).concat(all.filter(v=>vs[v]));}   // verbs this fight has not run yet open the new phase (a verb the last phase never reached included)
  const l=e.lists[e.ph-1];
  if(BPL.FIT.SL&&e.pc===BPL.FIT.SL-1&&l&&l.length>=4)e.pc=7;};}
/* The deep field (?shot=1): my ship stays in the front third, a shot needs .6 s to a node and the two rows lie the whole street apart. In 4 s the robot opened 3 of 29 shields of nodes and medic in stage 8 (29 Dec). There the shield stands longer, working on it calms the rage for longer, a node keeps its damage when one has to dodge, and a hit while he rages costs one hull, as on Hard (Easy and Normal paid two, so stage 13 was harder on Normal than on Hard) */
BPL.far=()=>!!(window.PFAR&&PFAR());
BPL.fb=()=>BPL.far()?SET.diff==='easy'?10:8:BPL.fit?BPL.FIT.FBD[SET.diff]||BPL.FIT.FB:BPL.FB;
BPL.RFD={hard:[3,3]};   // enrage fill seconds [to tier 1, to tier 2] per difficulty (Hard has its own row)
BPL.LKN=[BPL.LEAK,BPL.LEAKH,BPL.LEAKT];BPL.LK={hard:[.25,.45,40]};   // shield leak [base, after LEAKT s shielded, LEAKT] per difficulty; Hard has its own row (a beat-timed bot died 30-60 s into the t=126 boss)
/* W53 ENRAGE: ignoring a gate is DANGEROUS, not slow. While a gate is up and you are not working on it, the meter b.rg fills (RF s to the first tier, RF2 s to the next);
   each fill fires one bounded BURST (three aimed fans, telegraphed >= 0.6 s, gaps >= GAP px) and raises the tier b.rt (stage <= 12: tier 1 at most). Enraged shots (red) hit for 2 hull and break through the last .75 s of the hit shield.
   Tier 1: an aimed 3-shot volley every 2 beats (stage <= 12: every bar, and no shield break-through); tier 2 (stage 13+): every beat plus one extra bullet verb from the boss's own moveset layered half a slot later; verb telegraphs
   one beat tighter where the tempo allows (never below 0.6 s). The tier holds through an overload window (no silence there). A real break resets the meter and the tier;
   a QUICK break (meter < QK, stage 13+) adds OPENQ s to the open window. Caps: every bullet goes through eb() (ebCap, BCAP). Hull is the payoff, the time ratio follows. */
BPL.rmax=()=>BPL.tier()||BPL.fit&&BPL.FIT.RM>1?2:1;   // W87: with bossfit the early bosses reach tier 2 too (FIT.RM)
BPL.busy=(e,g)=>{if(g.m==='nodes'||g.m==='medic')return g.tg.some(x=>!x.dead&&x.bpOpen);if(g.m==='back')return g.sy!=null&&Math.abs(P.y-g.sy)>110;if(g.m==='parry')return!!(g.orb&&(g.orb.back||!g.orb.near));return false;};   // working on the gate: in a node / medic row, flanking, or the orb still on its way (not yet passed you); this pauses the meter for at most GR s per gate (GRP for the slow parry orb)
BPL.vol=(e,n,sp,v,tl)=>{const sb=BT.spb||.5;tl=Math.max(.6,tl||sb*Math.ceil(.6/sb));const s=BPL.stat();s.tel=Math.min(s.tel,tl);BPL.hz.push({aim:1,x:e.x-e.r*.6,y:e.y,on:G.t+tl,off:G.t+tl+.05,t0:G.t,v,n,sp,rage:1});};
BPL.RE=!/[?&]bprage=0/.test(location.search);   // stage <= 12: ?bprage=0 turns the enrage off there (W53: humanbot stage 8 varies 8-17% human / 25-58% oracle between identical builds at n=12, so it cannot judge this)
BPL.rage=(e,b,g,dt,sb)=>{const s=BPL.stat();if(!BPL.tier()&&!BPL.RE){b.rg=0;b.rt=0;return;}if(BPL.tier()>0&&P.inv>0&&P.inv<BPL.PIN)for(const x of G.eb)if(x.bpR&&!x.dead&&Math.hypot(x.x-P.x,x.y-P.y)<x.r+10){P.inv=0;break;}   // an enraged shot breaks through the hit shield after its first PIN s
  if(e.b2&&e.b2.ls>0){b.rg=0;b.rt=0;return;}
  const bz=g&&g.up&&BPL.busy(e,g);if(bz)g.gr=(g.gr||0)+dt;const ign=g&&g.up&&(!bz||g.gr>(BPL.far()?6:g.m==='parry'?BPL.GRP:BPL.GR)),fbw=g&&!g.up&&g.open&&G.t<g.open&&g.fbw;
  const rf=BPL.RFD[SET.diff]||[BPL.RF,BPL.RF2];if(ign)b.rg=(b.rg||0)+dt/(b.rt?rf[1]:rf[0]);else if(!fbw&&!(g&&g.up))b.rg=Math.max(0,(b.rg||0)-dt/rf[0]);
  if(b.rg>=1){b.rg=BPL.RB;b.rt=Math.min(BPL.rmax(),(b.rt|0)+1);s.bursts=(s.bursts|0)+1;s.rt=Math.max(s.rt|0,b.rt);const v=250+15*diff();
    for(let i=0;i<3;i++)BPL.vol(e,BPL.fit?BPL.FIT.BN:5,0,v,Math.max(.6,sb*Math.ceil(.6/sb))+i*.3);AU.sfx('warn');}
  if(!(b.rt>0)||!(ign||fbw)||e.bmS>e.bt)return;const k=b.rt>1?1:BPL.fit?BPL.FIT.VK[BPL.tier()]:BPL.tier()?2:4;if((e.bt|0)!==b.rb&&(e.bt|0)%k===0){b.rb=e.bt|0;BPL.vol(e,3,0,220+15*diff());s.vol=(s.vol|0)+1;}};
/* tier 2 layers one bullet verb from the boss's own moveset (aimed / ring verbs only: no walls, so the free gap rules of each verb hold) */
BPL.LAY=['tri_burst','split_shot','homing_orb','bounce_orbs','pulse_ring'];   // stateless verbs only (spiral_rev / spokes keep a spin state per slot)
BPL.lay=e=>{if(e.bp.lay!==undefined)return e.bp.lay;const all=[].concat(...e.lists);return e.bp.lay=BPL.LAY.find(v=>all.includes(v))||null;};
if(window.BMV){const bt0=BMV.beat;BMV.beat=(e,v,c,d)=>{bt0(e,v,c,d);const b=e.bp;if(!BPL.on||!b||!(b.rt>1)||e.bmS>e.bt||e.bmG||!(b.g&&(b.g.up||b.g.fbw&&G.t<b.g.open)))return;
    const lv=BPL.lay(e),V=BMV.VB&&BMV.VB[lv];if(!V||lv===v)return;const c2=(c+4)%8;BMV.cur=lv;try{V.f(e,c2,BMX(e),e.bm.P[lv]||{});}catch(x){}BMV.cur=null;eb.src=null;BPL.stat().lay=(BPL.stat().lay|0)+1;};
  const tl0=BMV.tel;BMV.tel=()=>{const n=tl0(),e=G.boss,sb=BT.spb||.5;return BPL.on&&e&&e.bp&&e.bp.rt>0?Math.min(n,Math.max(Math.ceil(.6/sb-1e-6),n-1)):n;};}   /* W52: an ignored gate overloads by itself after FB=7 s and opens a FBW=9 s window (no silence); LEAK rises to LEAKH after LEAKT s shielded; PT = phase timeout (s, 0 = none) after which the shield stays open. Soft cap: a bot that only dodges still wins in about 1.4x the time (the armour floor is untouchable) */
/* W40 tier: how many gates must be broken IN A ROW to open the boss, and how long it stays open. First bosses 1 gate / 14 s, district 5 three gates / 10 s */
BPL.tier=()=>{const n=ST.on?ST.n:20;return n<=12?0:n<40?1:2;};
BPL.chain=()=>[1,2,3][BPL.tier()];
BPL.easy=()=>ST.on&&ST.n<=BPL.EASYN&&!HARDS.includes(SET.diff);
BPL.opn=()=>[BPL.OPENE,16,16][BPL.tier()];
BPL.stat=()=>BPL.st||(BPL.st={boss:null,seed:0,pick:[],order:[],seen:{},res:{},how:{},fb:0,open:0,closed:0,tel:9,gap:1e9,hits:0,eb:0,maxV:0,cap:0,maxEb:0,hints:[]});
NR.on('runStart',()=>{BPL.st=null;BPL.hz=[];});
/* a small seeded generator per attempt (the attack order and the picks; the game's own random stays untouched) */
BPL.rng=s=>{let a=s>>>0||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
BPL.k=e=>{const b=e&&e.bp;if(!BPL.on||!b)return 1;if(e.b2&&e.b2.ls>0)return 1;if(BPL.fit&&b.g&&b.g.open&&G.t<b.g.open&&!b.g.fbw)return BPL.sg(e);   /* W87: a real break surges */if(e.bmS>e.bt)return 1;   /* the last stand and a bossmoves STUN are always open */if(b.g&&b.g.open&&G.t<b.g.open)return 1;const pt=(BPL.fit?BPL.FIT.PT:BPL.PT)[SET.diff]||0;if(pt&&G.t-(b.p0||0)>pt)return 1;const L=BPL.fit&&BPL.FIT.LK[SET.diff]||BPL.LK[SET.diff]||BPL.LKN;return(b.sh||0)>L[2]?L[1]:L[0];};   // W40: outside the OPEN window (gate up, rising, between chained gates or phases) only LEAK of the damage gets through
/* called at the end of BMV.init (the movesets are set): the seed, the picks per phase, the shuffled order */
BPL.init=e=>{e.bp=null;if(!BPL.on||!e.bm)return;const T=BPT[e.bm.id];if(!T)return;
  const seed=BPL.seed!=null?BPL.seed:(Math.random()*4294967295)>>>0,R=BPL.rng(seed),sig=e.bm.T.sig;
  const L0=e.lists.map(l=>l.slice());
  e.lists=L0.map((l,i)=>{const a=l.slice(),lo=i===2?1:0;for(let j=a.length-1;j>lo;j--){const k=lo+Math.floor(R()*(j-lo+1));[a[j],a[k]]=[a[k],a[j]];}
    if(i===2){const own=l.filter(v=>!L0[0].includes(v)&&!L0[1].includes(v));a.sort((x,y)=>(own.includes(y)?1:0)-(own.includes(x)?1:0));}   // phase 3 is short: the verbs only it has come first (shuffled among themselves), the rest follow in shuffled order
    if(i>0&&a.includes(sig)&&!(BPL.fit&&i===2&&a[0]!==sig&&!L0[0].concat(L0[1]).includes(a[0]))){a.splice(a.indexOf(sig),1);a.splice(BPL.fit&&i===2?1:0,0,sig);}return a;});           // phases 2-3 still open with the signature verb (W87 bossfit: phase 3 opens with its own new verb, the signature second)
  const pick=[0,1,2].map(()=>{const drop=Math.floor(R()*3);return T.m.filter((_,j)=>j!==drop);});
  e.bp={id:e.bm.id,T,seed,R,pick,g:null,gi:0,ar:null,cy:0};
  const s=BPL.stat();s.boss=e.bm.id;s.seed=seed;s.pick=pick.map(p=>p.slice());s.order=e.lists.map(l=>l.slice());
  BPL.phase(e,1);BPL.say(e.nm+': '+T.line,5);BPL.teach(e);};
BPL.say=(t,d)=>{BPL.stat().hints.push(t);try{hintShow(t,d||3.5);}catch(x){}};
BPL.codex=()=>{try{return JSON.parse(localStorage.getItem('mnr_bpcodex')||'{}')||{};}catch(x){return{};}};
BPL.seen=(e,m)=>{const s=BPL.stat();s.seen[m]=1;const c=BPL.codex(),id=e.bp.id,o=c[id]||(c[id]={nm:String(e.nm||id),m:[]});if(!o.m.includes(m)){o.m.push(m);try{localStorage.setItem('mnr_bpcodex',JSON.stringify(c));}catch(x){}}};
BPL.sheet=()=>{const c=BPL.codex(),ids=Object.keys(BPT).filter(id=>c[id]);if(!ids.length)return'';
  const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  return'<h3>BOSS CODEX <span>'+ids.length+'/'+Object.keys(BPT).length+'</span></h3><div class="stParts">'+ids.map(id=>'<div><span>'+esc(c[id].nm)+'</span><em>'+c[id].m.map(m=>esc(BPN[m]||m)).join(' · ')+'</em></div>').join('')+'</div>';};
/* a phase: its two mechanics (gates take turns; an arena rule runs the whole phase) */
BPL.phase=(e,ph)=>{const b=e.bp;if(!b)return;b.p0=G.t;b.sh=0;const p=b.pick[ph-1]||b.pick[0];b.gs=p.filter(m=>BP_GATES.includes(m));if(!b.gs.length)b.gs=b.T.m.filter(m=>BP_GATES.includes(m)).slice(0,1);b.ch=0;   // chained gates take turns (W40)
  b.ar=p.find(m=>!BP_GATES.includes(m))||null;b.gi=0;if(BPL.fit){const c=b.gn||{};b.gs.forEach((m,i)=>{if((c[m]|0)<(c[b.gs[b.gi]]|0))b.gi=i;});}b.arS={};   // W87: each phase starts on its least-seen gate (shorter fights still show both)
  const keep=b.g&&b.g.open>G.t?b.g.open:0;if(keep&&e.bm&&e.bmS>e.bt)e.bmS=e.bt;   /* a new phase ends the silence (its verbs run) but keeps the OPEN window the player earned */
  BPL.drop(e);BPL.hz=[];if(b.ar)BPL.seen(e,b.ar);BPL.gate(e,G.t+(ph===1?1.5:2*(BT.spb||.5)*4));if(keep){b.g.open=keep;if(BPL.fit)b.gi--;}   /* W87: the carried window does not skip this phase's first gate */
  if(ph>1)BPL.say('PHASE '+ph+': '+p.map(m=>BPN[m]).join(' + '),3.5);};
BPL.drop=e=>{const g=e.bp&&e.bp.g;if(!g)return;for(const t of g.tg||[])if(!t.dead&&G.en.includes(t)){t.dead=1;G.en.splice(G.en.indexOf(t),1);}e.bp.g=null;};
/* a gate rises at time t0 (telegraphed TEL s: shapes fade in, damage still counts), then holds until it is resolved or overloads after FB s */
BPL.gate=(e,t0)=>{const b=e.bp,m=b.gs[b.gi%b.gs.length];b.gi++;BPL.drop(e);b.g={m,t0,up:0,tg:[],ct:0,fl:0,orb:null,ob:0,sa:Math.PI,shot:0,open:0};};
BPL.raise=(e,g)=>{g.up=1;g.tu=G.t;const gn=e.bp.gn||(e.bp.gn={});gn[g.m]=(gn[g.m]|0)+1;BPL.seen(e,g.m);const ph=e.ph||1,s=BPL.stat();s.closed++;
  if(g.m==='nodes'){const n=BPL.easy()?2:ph===3?4:3;for(let i=0;i<n;i++)g.tg.push(BPL.add(e,{fx:clamp(e.x-60-i*90,120,W-40),fy:i%2?H-80:80,hk:.010,role:'node'}));}   // out of the centre line: fly up / down to reach them
  if(g.m==='medic')g.tg.push(BPL.add(e,{fx:clamp(e.x+30,0,W-30),fy:e.y>H/2?80:H-80,hk:.022,role:'medic'}));
  BPL.say(BPH[g.m],3);AU.sfx('warn');};
BPL.teach=e=>{const L=BPTEACH[e.bp.id],c=BPL.codex(),id=e.bp.id,o=c[id]||(c[id]={nm:String(e.nm||id),m:[]});if(!L||o.t)return;for(const x of L)BPL.say(x,3.5);o.t=1;try{localStorage.setItem('mnr_bpcodex',JSON.stringify(c));}catch(x){}};
BPL.add=(e,o)=>{const t=en('mine',{x:e.x,y:e.y,wpt:1,bpRole:o.role});t.hp=t.max=t.hq=Math.max(4,Math.round(e.max*o.hk));t.gr=0;if(BPL.far())t.hy=o.role==='medic'?80:60;/* the row that opens it is the row that hits it */t.bpAt=Object.assign({e},o);t.score=0;return t;};
BPL.resolve=(e,how)=>{const b=e.bp,g=b&&b.g;if(!g||!g.up)return;const s=BPL.stat(),k=g.m+':'+how;s.how[k]=(s.how[k]||0)+1;if(how!=='fb'&&how!=='ls'&&how!=='auto')s.res[g.m]=(s.res[g.m]||0)+1;if(how==='fb')s.fb++;else s.open++;
  for(const t of g.tg)if(!t.dead){t.dead=1;burst(t.x,t.y,'#19e3ff',10,200,.4);}g.up=0;
  const real=how!=='fb'&&how!=='ls';if(real){b.ch=(b.ch|0)+1;b.rg=0;b.rt=0;}
  if(real&&b.ch<BPL.chain()&&!(e.b2&&e.b2.ls>0)){floater(e.x,BOSSFY(e.y-e.r-34),'BREAK '+b.ch+'/'+BPL.chain(),'#19e3ff');AU.sfx('tier');BPL.gate(e,G.t);return;}   // W40: chained gates, the next one rises at once
  const q=real&&BPL.tier()>0&&(b.rg||0)<BPL.QK&&!(b.rt>0);if(real){b.rg=0;b.rt=0;}if(q)BPL.stat().quick=(BPL.stat().quick|0)+1;
  b.ch=0;g.fbw=how==='fb';g.open=G.t+(how==='fb'?(BPL.fit?BPL.FIT.FBWD[SET.diff]||BPL.FIT.FBW:BPL.FBW):BPL.opn()+(q?BPL.OPENQ:0));   // an overload only flickers FBW s; a real break opens the window, and the boss stays silent for all of it (playing the mechanic is the safe way)
  if(real&&e.bm){e.bmS=Math.max(e.bmS|0,e.bt+Math.max(BPL.BREATH,Math.ceil(BPL.opn()/(BT.spb||.5))));BMV.q=BMV.q.filter(q=>q.e!==e);BMV.tq=[];BMV.hz=BMV.hz.filter(z=>z.mk||G.t>=z.on);}   // a gate that is really resolved: the boss is silent for BREATH beats (pending shots and unlit warnings go)
  
  floater(e.x,e.y-e.r-34,how==='fb'?'SHIELD OVERLOAD':'OPEN!','#ffe14d');if(how!=='fb'){shake(6);AU.sfx('tier');G.score+=Math.round(800*(1+G.pos));}
  G.rings.push({x:e.x,y:e.y,l:.6,m:.6,c:'#ffe14d'});NR.emit('bpOpen',{m:g.m,how});};
/* test / assist hook: a player that does the thing (?bpauto=1 or BPL.auto = seconds of reaction) */
BPL.solve=e=>BPL.resolve(e,'auto');
/* where a player should be: the live node / medic (its row), or the far side of the turning shield (for bots and the aim assist) */
BPL.target=()=>{const e=BPL.e(),g=e&&e.bp&&e.bp.g;if(!g||!g.up)return null;const x=g.tg.find(q=>!q.dead&&q.hp>0&&G.en.includes(q));if(x)return x;
  if(g.m==='back'&&g.sy!=null){if(g.go==null||Math.abs(P.y-g.go)<30&&Math.abs(P.y-g.sy)<=110)g.go=g.sy<H/2?H-50:50;return{x:P.x,y:g.go};}return null;};   // one side until the shield has followed there, then across (it flipped at every crossing of the middle: nobody got past it)
/* the word under a shielded boss in the deep view: what opens him, and which way */
BPL.e=()=>G.boss||G.en.find(e=>e.type==='boss')||null;   // G.boss is hidden while the bars and words are drawn (pureboss.js)
BPL.shut=y=>{const b=(BPL.e()||{}).bp||{},s=b.ar==='slab'&&b.arS;return!!(s&&s.on-G.t<.9&&G.t<s.off&&(s.top?y<s.h+20:y>H-s.h-20));};   // the barrier burns, or is about to, where I would have to go
BPL.word=e=>{const g=e&&e.bp&&e.bp.g;if(!g||!g.up)return'';const go=y=>y<P.y?'\u25c4 GO LEFT':'GO RIGHT \u25ba';
  if(g.m==='emp')return P.emp>0?'PRESS EMP: BREAKS HIS SHIELD':'DASH AT HIS SHIELD';if(g.m==='parry')return'DASH WHEN THE ORB IS AT YOU';if(g.m==='back'){const t=BPL.target();return!t||Math.abs(P.y-t.y)<30?'STAY HERE: HIS SHIELD OPENS':go(t.y)+' ROUND THE RED SHIELD';}
  const x=g.tg.find(q=>!q.dead&&q.hp>0);if(x&&BPL.shut(x.y))return x.y<H/2?'BARRIER: WAIT RIGHT \u25ba':'\u25c4 BARRIER: WAIT LEFT';return!x?'':x.bpOpen?'NOW SHOOT IT':go(x.y)+(g.m==='medic'?': SHOOT HIS REPAIR DRONE':': SHOOT THE NODE');};
BPL.front=()=>!!(window.PFAR&&PFAR()&&P.x>PMAXX()-60);   // deep field: the boss stands past where the ship can fly, a dash from the front edge at its height counts
/* ---- every frame ---- */
NR.on('tick',dt=>{if(!BPL.on)return;const e=G.boss;if(!e||!e.bp||e.dead){if(BPL.hz.length)BPL.hz=[];return;}const b=e.bp,g=b.g,t=G.t,s=BPL.stat(),sb=BT.spb||.5;
  if(e.x>bossX())return;
  const dash=P.dashT>0&&!b.dw;b.dw=P.dashT>0;
  if(e.b2&&e.b2.ls>0){if(g&&g.up)BPL.resolve(e,'ls');}
  else if(g){
    if(!g.up&&!g.open&&t>=g.t0+BPL.TEL)BPL.raise(e,g);
    if(g.up){s.tel=Math.min(s.tel,g.tu-g.t0);
      for(const x of g.tg){const A=x.bpAt;if(A.orb){A.a+=A.w*dt;x.x=A.e.x+Math.cos(A.a)*A.orb;x.y=clamp(A.e.y+Math.sin(A.a)*A.orb,30,H-30);}else{x.x=A.fx;x.y=A.fy+Math.sin(t*1.3+A.fx)*(A.role==='node'?18:30);}}
      const live=g.tg.filter(x=>!x.dead&&x.hp>0&&G.en.includes(x));
      for(const x of live){x.bpOpen=Math.abs(P.y-x.y)<(x.bpRole==='medic'?80:60);   // W40: rows at the edges (80 px), so weaving through the middle never opens one by accident
       if(BPL.far()){if(x.bpOpen)x.bpH=x.hp;else x.hp=x.hq=x.bpH||x.max;}else if(!x.bpOpen)x.hp=x.hq=x.max;}   // closing weak points: a node / the medic only opens to a ship in its row (stray and homing fire does nothing)
      if((g.m==='nodes'||g.m==='medic')&&g.tg.length&&!live.length)BPL.resolve(e,'shot');
      if(g.m==='medic'&&dash&&live.length){const m=live[0];if(BPL.segD(P.x,P.y,e.x,e.y,m.x,m.y)<34||BPL.front()&&(P.y-e.y)*(P.y-m.y)<=0){s.cut=(s.cut|0)+1;BPL.resolve(e,'dash');}}
      if(g.m==='emp'&&(G.empT>0||dash&&(Math.hypot(P.x-(e.x-e.r*.9),P.y-e.y)<e.r*.5+70||BPL.front()&&Math.abs(P.y-e.y)<e.r*.5+70)))BPL.resolve(e,G.empT>0?'emp':'ram');   // W40: no EMP charge (or timing blocks it)? a dash into the plate breaks it too, up close
      if(g.m==='back'){const w=(e.ph===3?220:160)*dt;if(g.sy==null)g.sy=P.y;g.sy+=clamp(P.y-g.sy,-w,w);g.sa=Math.atan2(g.sy-e.y,-(e.r+80));   // the shield follows your height, slower than you fly
        if(Math.abs(P.y-g.sy)>110){g.fl+=dt;if(g.fl>=BPL.FLANK)BPL.resolve(e,'flank');}else g.fl=Math.max(0,g.fl-dt*.5);}
      if(g.m==='parry')BPL.orb(e,g,dash,sb);
      if(g.m==='nodes'&&live.length&&(e.bt|0)!==g.shot&&(e.bt|0)%(HARDS.includes(SET.diff)?2:4)===0){g.shot=e.bt|0;BPL.aim(live[(e.bt>>2)%live.length],sb);}   // one node shoots back each bar (each 2 beats on the hard tiers): tell .6 s, then one aimed shot
      if(g.up&&BPL.auto&&t-g.tu>=BPL.auto)BPL.solve(e);
      if(g.up&&t-g.tu>=BPL.fb())BPL.resolve(e,'fb');}
    else if(g.open&&t>=g.open)BPL.gate(e,t);}
  if(dt>0){const k=Math.min(1,dt*6);b.vx=(b.vx||0)+(((P.x-(b.px??P.x))/dt)-(b.vx||0))*k;b.vy=(b.vy||0)+(((P.y-(b.py??P.y))/dt)-(b.vy||0))*k;b.px=P.x;b.py=P.y;}   // W87: the ship's smoothed velocity (enraged volleys lead it)
  BPL.rage(e,b,b.g,dt,sb);
  if(BPL.k(e)<1)b.sh=(b.sh||0)+dt;   // W52: shielded seconds in this phase
  BPL.arena(e,b,t,sb,dt);
  for(const z of BPL.hz)if(z.aim&&t>=z.on&&!z.done){z.done=1;let ax=P.x,ay=P.y;if(z.rage&&BPL.fit&&BPL.FIT.LD){const f=Math.hypot(P.x-z.x,P.y-z.y)/(z.v||250)*BPL.FIT.LD;ax=clamp(P.x+(b.vx||0)*f,20,W-20);ay=clamp(P.y+(b.vy||0)*f,20,H-20);}   // W87: an enraged volley aims where the ship is going (a steady line gets hit; a turn dodges it)
    const a0=Math.atan2(ay-z.y,ax-z.x),d=Math.max(1,Math.hypot(P.x-z.x,P.y-z.y)),k=z.n||1,sp=Math.max(.3,(BPL.GAP+16)/d);   // fans: neighbours at least GAP px apart where they reach you
    if(k>1)s.gap=Math.min(s.gap,Math.round(d*sp-12));eb.src=BPSRC;for(let i=0;i<k;i++){const n=G.eb.length;eb(z.x,z.y,a0+(i-(k-1)/2)*sp,z.v,z.rage?'#ff3d6e':'#19e3ff',6);if(G.eb.length>n){G.eb[n].bpl=1;if(z.rage)G.eb[n].bpR=1;s.eb++;}}eb.src=null;}
  BPL.hz=BPL.hz.filter(z=>t<z.off);
  let nl=0;for(const x of G.eb)if(!x.dead)nl++;s.maxEb=Math.max(s.maxEb,nl);s.cap=Math.max(s.cap,ebCap());for(const x of G.eb)if(x.bpl)s.maxV=Math.max(s.maxV,Math.hypot(x.vx,x.vy));});
const BPSRC={type:'bossmv',arm:true};
BPL.ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
BPL.segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,u=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-ax-u*dx,py-ay-u*dy);};
BPL.aim=(x,sb)=>{const tl=Math.max(.6,sb*Math.ceil(.6/sb));BPL.hz.push({aim:1,x:x.x,y:x.y,on:G.t+tl,off:G.t+tl+.05,t0:G.t,v:150+20*diff()});BPL.stat().tel=Math.min(BPL.stat().tel,tl);};
/* the parry orb: launched on a bar (tell TEL s), flies slow at the ship; a dash while it is within 110 px sends it back and cracks the shell; touching it hurts */
BPL.orb=(e,g,dash,sb)=>{const t=G.t,s=BPL.stat();let o=g.orb;
  if(!o&&t>=g.ob){g.orb=o={x:e.x-e.r,y:e.y,t0:t,on:t+BPL.TEL,v:240+15*diff(),back:0};s.tel=Math.min(s.tel,BPL.TEL);return;}
  if(!o||t<o.on)return;const dt=1/60,tx=o.back?e.x:P.x,ty=o.back?e.y:P.y,a=Math.atan2(ty-o.y,tx-o.x),v=o.back?520:o.v;o.x+=Math.cos(a)*v*dt;o.y+=Math.sin(a)*v*dt;
  const d=Math.hypot(P.x-o.x,P.y-o.y);
  if(d<110)o.near=1;if(!o.back&&dash&&d<110){o.back=1;s.parry=(s.parry|0)+1;floater(P.x,P.y-30,'PARRY!','#19e3ff');AU.sfx('perfect');}
  else if(!o.back&&d<20){hurt(1);s.hits++;g.orb=null;g.ob=t+2*sb*4/2;}
  else if(o.back&&Math.hypot(e.x-o.x,e.y-o.y)<e.r){g.orb=null;BPL.resolve(e,'parry');}
  else if(t-o.t0>9){g.orb=null;g.ob=t+sb*2;}};
/* ---- arena rules ---- */
BPL.arena=(e,b,t,sb,dt)=>{const m=b.ar;if(!m)return;const S=b.arS,s=BPL.stat(),bar=4*sb,x1=e.x-e.r-10;
  if(m==='slab'){if(!S.n||t>=S.n){S.top=!S.top;S.h=Math.round(H*.32);S.t0=t;S.on=t+Math.max(BPL.TEL,bar*.5);S.off=S.on+bar*1.5;S.n=S.off+bar*.5;s.tel=Math.min(s.tel,S.on-S.t0);s.gap=Math.min(s.gap,H-S.h);}
    if(t>=S.on&&t<S.off&&P.x<x1&&(S.top?P.y<S.h:P.y>H-S.h))BPL.hit();}
  if(m==='conveyor'){const lane=P.y<H/2?1:-1;P.x=clamp(P.x+(lane>0?110:-70)*dt,20,W-20);}
  if(m==='gravity'){const k=Math.floor(P.y/(H/3)),dir=(k+Math.floor(t/(bar*2)))%2?1:-1;P.y=clamp(P.y+dir*85*dt,20,H-20);}
  if(m==='grid'){if(!S.n||t>=S.n){const n=e.ph===3?4:3,sp=Math.max(150,(x1-60)/n),o=Math.random()*40;S.c=[];for(let i=0;i<n;i++){const x=60+o+i*sp;if(x<x1-30)S.c.push(x);}
      S.t0=t;S.on=t+Math.max(BPL.TEL,bar*.5);S.off=S.on+.45;S.n=t+bar*2;s.tel=Math.min(s.tel,S.on-S.t0);s.gap=Math.min(s.gap,sp-18);}
    if(t>=S.on&&t<S.off&&S.c.some(x=>Math.abs(P.x-x)<9+10))BPL.hit();}
  if(m==='ghost'){S.tr=S.tr||[];S.tr.push([t,P.x,H-P.y]);while(S.tr.length&&S.tr[0][0]<t-1.2)S.tr.shift();const q=S.tr[0];S.gx=q[1];S.gy=q[2];
    if(t-(S.t0||(S.t0=t))>BPL.TEL&&Math.hypot(P.x-S.gx,P.y-S.gy)<26)BPL.hit();s.tel=Math.min(s.tel,BPL.TEL);}
  if(m==='blackout'){S.lane=Math.floor((e.bt|0)/2)%3;}
  if(m==='zone'){if(!S.n||t>=S.n){S.cx=clamp(P.x,140,x1-140);S.cy=clamp(P.y,140,H-140);S.t0=t;S.n=t+bar*2;}
    S.r=Math.max(130,260-(t-S.t0)/(bar*2)*150);s.gap=Math.min(s.gap,2*S.r);
    if(t-S.t0>BPL.TEL&&Math.hypot(P.x-S.cx,P.y-S.cy)>S.r){S.out=(S.out||0)+dt;if(S.out>.8){S.out=0;BPL.hit();}}else S.out=0;s.tel=Math.min(s.tel,BPL.TEL);}};
BPL.AM={hard:.9};   // share of arena hits absorbed per difficulty (hull restored, short grace); Hard only
BPL.hit=()=>{const h=P.hp,s=BPL.stat();hurt(1);if(P.hp<h){s.hits++;const am=BPL.AM[SET.diff]||0;if(am&&h>1&&!G.dead){s.am=(s.am||0)+am;if(s.am>=1){s.am-=1;P.hp=h;P.inv=Math.max(P.inv||0,.6);s.absorbed=(s.absorbed|0)+1;}}}};
/* ---- placeholder shapes (circles / triangles / squares); drawn after the boss hazards ---- */
BPL.draw=()=>{const e=G.boss;if(!BPL.on||!e||!e.bp||e.x>W+40)return;const b=e.bp,g=b.g,t=G.t,rm=!!SET.reduce,pul=rm?.5:.5+.5*Math.sin(t*8);ctx.save();
  const S=b.arS||{},x1=e.x-e.r-10,m=b.ar,xv=RET.bossfix===false?x1:Math.max(0,Math.min(x1,e.x-(e._dw||0)/2));   // xv: bossfix keeps the strips off the boss's wings (they were drawn over its art, so the boss looked see-through)
  if(m==='blackout'){const lh=H/3;ctx.globalAlpha=rm?.55:.72;ctx.fillStyle='#02030a';for(let i=0;i<3;i++)if(i!==S.lane&&!BPL.band('bp-blackout',0,i*lh,xv,lh))ctx.fillRect(0,i*lh,x1,lh);
    ctx.globalAlpha=.35;ctx.strokeStyle='#19e3ff';ctx.lineWidth=2;ctx.strokeRect(2,S.lane*lh+2,xv-4,lh-4);}
  if(m==='slab'&&S.t0!=null&&t<S.off){const live=t>=S.on,y0=S.top?0:H-S.h;ctx.globalAlpha=live?.8:.18+.15*pul;ctx.fillStyle=live?'#ff3d6e':'#ff9a3d';if(!BPL.band('bp-slab',0,y0,xv,S.h))ctx.fillRect(0,y0,x1,S.h);
    if(!live){ctx.globalAlpha=.9;ctx.fillStyle='#ffe14d';for(let x=40;x<x1;x+=90)BPL.tri(x,S.top?S.h+12:H-S.h-12,9,S.top?Math.PI/2:-Math.PI/2);}}
  if(m==='conveyor'){ctx.globalAlpha=.22;ctx.fillStyle='#ffb020';const o=(t*110)%60;if(!BPL.band('bp-conveyor',0,H*.25-22,xv,44,0,-t*110)){for(let x=-60+o;x<x1;x+=60){BPL.tri(x,H*.25,10,0);}}ctx.fillStyle='#19e3ff';for(let x=x1-(t*70)%60;x>0;x-=60)BPL.tri(x,H*.75,10,Math.PI);}
  if(m==='gravity'){ctx.globalAlpha=.2;for(let k=0;k<3;k++){const dir=(k+Math.floor(t/((BT.spb||.5)*8)))%2?1:-1;ctx.fillStyle=dir>0?'#ff7ad9':'#7ad9ff';if(!BPL.band('fx-w34-bp-gravity',0,k*H/3,xv,H/3,dir>0?0:Math.PI,dir*t*60)){for(let x=50;x<x1;x+=110)BPL.tri(x,(k+.5)*H/3,11,dir*Math.PI/2);}}}
  if(m==='grid'&&S.c&&t<S.off){const live=t>=S.on;for(const x of S.c){ctx.globalAlpha=live?(RET.first30?F30.A:.85):.2+.2*pul;ctx.fillStyle=live?'#ff3d6e':'#ff9a3d';if(!ART.pic('fx-w34-bp-grid',live?18:4,x,H/2))ctx.fillRect(x-(live?9:2),0,live?18:4,H);}}
  if(m==='ghost'&&S.gx!=null){ctx.globalAlpha=.55;ctx.strokeStyle='#c78cff';ctx.lineWidth=3;if(!ART.pic('bp-ghost',36,S.gx,S.gy)){ctx.beginPath();ctx.moveTo(S.gx+16,S.gy);ctx.lineTo(S.gx-12,S.gy-12);ctx.lineTo(S.gx-12,S.gy+12);ctx.closePath();ctx.stroke();}}
  if(m==='zone'&&S.r){ctx.globalAlpha=.6;ctx.strokeStyle='#ffe14d';ctx.lineWidth=4;ctx.setLineDash([14,10]);if(!ART.pic('fx-w34-bp-zone',S.r*2,S.cx,S.cy)){ctx.beginPath();ctx.arc(S.cx,S.cy,S.r,0,7);ctx.stroke();}ctx.setLineDash([]);}
  if(g){const rise=g.up?1:clamp((t-g.t0)/BPL.TEL,0,1);ctx.globalAlpha=g.up?.9:.4*rise;
    if(g.up&&g.m!=='back'){ctx.strokeStyle='#19e3ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+12+2*pul,0,7);ctx.stroke();}
    if(g.m==='back'&&!ART.pic('bp-back',e.r*1.6,e.x+Math.cos(g.sa)*(e.r+16),e.y+Math.sin(g.sa)*(e.r+16),g.sa)){ctx.strokeStyle='#19e3ff';ctx.lineWidth=8;ctx.beginPath();ctx.arc(e.x,e.y,e.r+16,g.sa-.8,g.sa+.8);ctx.stroke();ctx.fillStyle='#ffe14d';BPL.tri(e.x+Math.cos(g.sa+Math.PI)*(e.r+22),e.y+Math.sin(g.sa+Math.PI)*(e.r+22),9,g.sa);}
    if(g.m==='emp'&&(g.up||rise)&&!ART.pic('bp-plate-emp',40,e.x-e.r*.9,e.y)){ctx.fillStyle='#8a96a8';ctx.fillRect(e.x-e.r*.9-14,e.y-22,28,44);ctx.strokeStyle='#ffb020';ctx.lineWidth=2;ctx.strokeRect(e.x-e.r*.9-14,e.y-22,28,44);}
    for(const x of g.tg)if(!x.dead){if(x.bpRole==='medic'){ctx.strokeStyle='#4dff9a';ctx.lineWidth=4;ctx.globalAlpha=.5+.3*pul;if(!ART.pic('fx-w34-bp-medlink',Math.hypot(x.x-e.x,x.y-e.y),(e.x+x.x)/2,(e.y+x.y)/2,Math.atan2(x.y-e.y,x.x-e.x))){ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(x.x,x.y);ctx.stroke();}ctx.globalAlpha=1;
        if(!ART.pic('bp-medic',44,x.x,x.y)){ctx.fillStyle='#4dff9a';ctx.beginPath();ctx.arc(x.x,x.y,18,0,7);ctx.fill();ctx.fillStyle='#0b1a10';ctx.fillRect(x.x-3,x.y-10,6,20);ctx.fillRect(x.x-10,x.y-3,20,6);}}
      else if(ART.pic('bp-node',36,x.x,x.y)){}else{ctx.globalAlpha=1;ctx.strokeStyle='#19e3ff';ctx.lineWidth=3;if(x.bpOpen){ctx.beginPath();ctx.arc(x.x,x.y,18,0,7);ctx.stroke();}else{ctx.fillStyle='#19e3ff55';ctx.fillRect(x.x-15,x.y-15,30,30);ctx.strokeRect(x.x-15,x.y-15,30,30);}}}
    if(g.orb&&!ART.pic('bp-parry-orb',34,g.orb.x,g.orb.y)){const o=g.orb,live=t>=o.on;ctx.globalAlpha=live?1:.4+.3*pul;ctx.strokeStyle=o.back?'#19e3ff':'#ffe14d';ctx.lineWidth=4;ctx.beginPath();ctx.arc(o.x,o.y,16,0,7);ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(o.x,o.y,6,0,7);ctx.fill();}}
  for(const z of BPL.hz)if(z.aim){ctx.globalAlpha=.6;ctx.strokeStyle='#19e3ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(z.x,z.y,10+12*clamp((z.on-t)/.6,0,1),0,7);ctx.stroke();}
  ctx.restore();};
BPL.tri=(x,y,r,a)=>{ctx.beginPath();for(let i=0;i<3;i++){const q=a+i*2.094;ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*r,y+Math.sin(q)*r);}ctx.closePath();ctx.fill();};
/* an enraged shot hits for 2 hull (the hurt() wrappers pass no damage, so the second point is taken here; never the killing point) */
NR.on('hurt',()=>{if(!BPL.on||!G.boss||!G.boss.bp)return;let x2=0;for(const b of G.eb)if(b.bpR&&b.dead&&!b.bpX&&Math.hypot(b.x-P.x,b.y-P.y)<b.r+14){b.bpX=1;x2=1;if(P.hp>1){P.hp--;BPL.stat().rageHull=(BPL.stat().rageHull|0)+1;}break;}
  if(!x2&&BPL.fit&&BPL.FIT.RH&&!BPL.far()&&G.boss.bp.rt>=(BPL.FIT.RHD[SET.diff]||BPL.FIT.RH)&&P.hp>1){P.hp--;BPL.stat().rageHull=(BPL.stat().rageHull|0)+1;}});   // W87: while it is ENRAGED (a gate ignored) every hit takes one more hull (never the last point)
NR.on('bossPhase',({ph})=>{const e=G.boss;if(BPL.on&&e&&e.bp)BPL.phase(e,ph);});
NR.on('kill',({e,boss})=>{if(!boss||!e||!e.bp)return;BPL.drop(e);BPL.hz=[];const c=BPL.codex()[e.bp.id];BPL.say(e.nm+' DOWN · CODEX '+((c&&c.m)||[]).length+' MECHANICS',4);});
window.__bpl={BPT,BPL};

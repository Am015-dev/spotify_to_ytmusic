// ===================== Short Fuse: the big crowd job (72). Several tables play at once round one shared dial =====================
// The engine still plays ONE table: G. Table 0 is mine; the other tables are whole engine states inside mine (G.cr.others), so a save holds them all.
// Everything the tables share lives in G.cr of table 0 and is changed here only: the dial, the twelve fuses, the two-number cards, the count of explosions.
// Rules and source: ../content/x4.json, ../EXPANSION-RULES.md (x4). Turn order (ours, the sheet says "all at once"): when a turn at my table ends, every other table plays one turn.
const CR_JOB=72,CR_END=4,CR_BACK=-2;   // the printed dial: four steps on or two steps back from the start to an end mark
const CR_PAIRS=[[1,2],[2,3],[2,5],[3,4],[3,6],[4,5],[4,7],[5,6],[5,8],[6,7],[6,9],[7,8],[7,10],[8,9],[8,11],[9,10],[10,11],[11,12]];
const CR_BANDS=[[4,'Best','The best crowd in town.'],[10,'Good','Well done, all of you.'],[15,'Fair','You kept your good name. There is more in you.'],[1e9,'Poor','Too many bangs. Time for a quieter job?']];
const CR_LV=['','First time','Practised','Expert'];
const CR_NAMES=[['Bo','Ida','Otto','Pia','Lars'],['Mina','Jule','Hugo','Wim','Tess'],['Rolf','Gus','Lotte','Nell','Kai'],['Edda','Finn','Oda','Max','Runa'],['Sven','Lia','Arno','Greta','Nico']];
const crFits=(n,np)=>n>=3&&n<=6&&np>=3&&np<=5&&n*np>=12&&n*np<=30;
const crBand=n=>CR_BANDS.find(b=>n<=b[0]);
XBOX.splice(3,0,{id:'x4',nm:'Big crowd',jobs:[CR_JOB],tx:'Three or more tables, one shared dial, twelve fuses. You sit at one table.'});
xJob(CR_JOB,{pl:[3,4,5],red:{m:'exact',n:1},dial:null,eq:{ex:['eq6','eq9']}},{nm:'Big Crowd',rules:[{k:'crowd'}],
  text:'Three or more tables play at once, 12 to 30 people. One dial for everybody: a wrong guess at any table moves it on. Twelve fuses lie at the tables. Cut all four of a number at the table that holds its fuse first: the dial goes back a step. Any other table that finishes the number earlier moves the dial on. A red wire, or the dial at an end mark, is one explosion. Nobody stops: count them at the end.'});
Object.defineProperty(MISSIONS[CR_JOB],'yel',{get(){return G&&G.opts&&G.opts.crowd&&G.opts.crowd.level===3?{m:'exact',n:2}:null}});
let CRM=null,CRB=0;   // CRM: my table while another one is in G; CRB: the number of the table being set up
const crMe=()=>CRM||G,crOf=()=>crMe().cr;
const crT=t=>t?'Table '+(t+1):crMe().seats.some(q=>q.human)?'Your table':'Table 1';
// runs f with table t in G
function crOn(t,f){const me=crMe(),g=G,m=CRM,s=UI.sim;CRM=me;G=t?me.cr.others[t-1]:me;if(t)UI.sim=1;try{return f()}finally{G=g;CRM=m;UI.sim=s}}
// a call-out everybody hears: k = safe, early, miss, card, bang, red, clear
function crSay(k,x,c){const cr=crOf(),t=G.crT;cr.ev.push({i:++cr.evN,k,t,x,d:cr.dial});if(cr.ev.length>40)cr.ev.shift();const g=G;G=crMe();try{lg(x,c)}finally{G=g}}
// the shared dial, one step at a time. Ruling: it stays on an end mark, and a step that would pass the mark counts again (the sheet counts "reached, or should have gone past")
function crDial(s){const cr=crOf(),d=cr.dial+s;cr.dial=Math.max(CR_BACK,Math.min(CR_END,d));if(d>=CR_END||d<=CR_BACK){cr.bang++;crSay('bang',`The shared dial is at the ${s>0?'red':'black'} end mark: explosion ${cr.bang+cr.red}.`,'bad')}}
function crDeal(){const cr=crOf();cr.dealt=1;const g=G;G=crMe();try{lg(`The special cards are dealt: ${G.np} to each table, face up.`)}finally{G=g}}
const crReady=c=>!c.used&&cutCount(c.a)>=2&&cutCount(c.b)>=2;   // a card opens like gear: a cut pair of each of its numbers, at its own table
RH.crowd={
  setup(){if(CRB){G.crT=CRB;return}
    const o=Object.assign({tables:3,level:1},G.opts.crowd),np=G.np,n=o.tables;if(!crFits(n,np))throw new Error('12 to 30 people, not '+n+' x '+np);
    const cr=G.cr={n,level:o.level,dial:0,fuse:{},pairs:[],red:0,bang:0,ev:[],evN:0,due:null,began:0,dealt:0,clear:[],others:[]};G.crT=0;G.opts.crowd=o;
    const deck=shuffle(NUMS.map(v=>({v})).concat(shuffle(CR_PAIRS.map(p=>({a:p[0],b:p[1]}))).slice(0,n*np-12)));
    deck.forEach((c,i)=>{const t=Math.floor(i/np);if(c.v)cr.fuse[c.v]={t,done:0};else cr.pairs.push(Object.assign(c,{t,used:0}))});
    if(o.level===1)crDeal();   // before the opening tokens; the other levels deal after them
    const me=G,lv=(G.seats.find(q=>!q.human)||{lv:'normal'}).lv,seeds=[];for(let t=1;t<n;t++)seeds.push(rnd(2**31));
    for(let t=1;t<n;t++){const s=UI.sim;CRM=me;CRB=t;UI.sim=1;try{newGame({np,mission:CR_JOB,mode:'ai',level:lv,seed:seeds[t-1],captain:seeds[t-1]%np,names:CR_NAMES[t-1],crowd:o});cr.others.push(G);CRB=0;crPlay()}finally{G=me;CRM=null;CRB=0;UI.sim=s}}
    lg(`${n} tables of ${np}: ${n*np} people round one dial.`,'big')},
  start(){G.tfx.wait=1},   // every turn waits here until the other tables have had theirs (crStep)
  nextTurn(){if(!crOf().clear[G.crT])return null;G.tfx.wait=1;G.step='clear';return 'wait'},
  tableClear(){const cr=crOf();if(!cr.clear[G.crT]){cr.clear[G.crT]=1;crSay('clear',`${crT(G.crT)}: every wire is cut.`,'good')}return true},
  dialAdv(r,n,ctx){for(let i=0;i<n;i++){crSay('miss',`${crT(G.crT)}: ${ctx.miss?'a wrong guess':'a lost turn'}. The dial goes on 1.`,'bad');crDial(1)}return true},
  redHit(r,x){const cr=crOf();cr.red++;G.reds=(G.reds||0)+1;cutSlot(x.sl);G.stats.miss++;crSay('red',`${crT(G.crT)} cuts the red wire: explosion ${cr.bang+cr.red}. Play goes on.`,'bad');
    afterCut({seat:x.seat,v:x.v,n:1,kind:'dual',ok:0});endAction();return true},
  finish(r,v){const cr=crOf(),f=cr.fuse[v];if(!f||f.done)return;
    if(f.t===G.crT){f.done=1;crSay('safe',`${crT(G.crT)} makes fuse ${v} safe. The dial goes back 1.`,'good');crDial(-1)}
    else{crSay('early',`${crT(G.crT)} finishes the ${v}s before fuse ${v} is safe. The dial goes on 1.`,'bad');crDial(1)}},
  // the two-number cards belong to the table: at a table with people the people play them
  offMoves(r,seat){const cr=crOf(),o=[];if(!cr.dealt||G.over||!SP(seat).human&&G.seats.some(q=>q.human))return o;cr.pairs.forEach((c,i)=>{if(c.t===G.crT&&crReady(c))for(const d of [-1,1])o.push({a:'shift',c:i,d})});return o},
  acts:['shift'],legalX(r,m,seat){return RH.crowd.offMoves(r,seat).some(x=>x.c===m.c&&x.d===m.d)?'':'that card is not open'},
  doX(r,m,seat){const c=crOf().pairs[m.c];c.used=1;crSay('card',`${crT(G.crT)} plays card ${c.a}-${c.b}: the dial goes ${m.d>0?'on':'back'} 1.`,m.d>0?'':'good');crDial(m.d)},
  // what a table may know: the shared dial, the fuses (they lie face up and are called out), the count, and its own cards
  pub(){const cr=crOf(),t=G.crT;return {t,n:cr.n,level:cr.level,dial:cr.dial,red:cr.red,bang:cr.bang,dealt:cr.dealt,clear:cr.clear.map(x=>x?1:0),
    fuse:cr.dealt?clone(cr.fuse):{},pairs:cr.dealt?cr.pairs.map((c,i)=>({i,t:c.t,a:c.a,b:c.b,used:c.used,open:c.t===t&&crReady(c)?1:0})):[]}}};
// the computer crews play the table in G until its next turn waits (or it has nothing left to do)
function crPlay(){for(let k=0;k<200&&!G.over;k++){const s=aiStep();if(!s)break;const r=performMove(s.m,s.seat);if(!r.success)throw new Error('crowd: '+r.error)}if(G.log.length>30)G.log.length=30}
function crRelease(){G.tfx.wait=0;later('ready');flow()}
// one thing between two turns of my table: another table plays one whole turn, or my table's next turn begins, or the job ends. null = my table is playing
function crStep(){const cr=G&&G.cr;if(!cr||G.over||G.q||!G.tfx.wait)return null;const i0=cr.evN,out=t=>({t,ev:cr.ev.filter(e=>e.i>i0)});
  if(!cr.dealt)crDeal();if(!cr.began){cr.began=1;cr.due=[]}
  const all=[...Array(cr.n).keys()];if(all.every(t=>cr.clear[t])){crEnd();return out(-1)}
  if(!cr.due)cr.due=all.filter(t=>t&&(!cr.clear[t]||cr.pairs.some(c=>c.t===t&&!c.used)));
  if(cr.due.length){const t=cr.due.shift();crOn(t,()=>{if(!cr.clear[t])crRelease();crPlay();if(G.over)throw new Error('crowd: a side table stopped: '+G.over.why)});return out(t)}
  cr.due=null;if(!cr.clear[0])crRelease();return out(0)}
function crEnd(){const cr=G.cr,n=cr.red+cr.bang,b=crBand(n),win=n<=4;   // ruling: only the best printed band ticks the job off (the sheet has four ratings and no winning line)
  G.over={win,why:`${n} explosion${n===1?'':'s'}: ${b[1].toLowerCase()}`,crowd:1};G.winText=`${n} explosions. ${b[2]}`;G.phase='over';G.q=null;G.ag=[];lg(G.winText,'big')}
// ---------- the computer crews: what a step of the shared dial costs (own table's facts and the call-outs only) ----------
const CR_BANG=5,CR_PHI={'-2':2,'-1':.6,0:0,1:.1,2:.5,3:1.6,4:2.6};
function crCost(d,s){const n=d+s,e=Math.max(CR_BACK,Math.min(CR_END,n));return (n>=CR_END||n<=CR_BACK?CR_BANG:0)+CR_PHI[e]-CR_PHI[d]}
const crMissCost=K=>1+crCost(K.ms.crowd.dial,1);
function crBonus(K,v,n){const C=K.ms.crowd,f=C.fuse[v];if(!f||f.done)return 0;const last=(K.tot[v]||0)-(K.cut[v]||0)<=(n||2);
  return f.t===C.t?(last?.8-crCost(C.dial,-1):.4):last?-crCost(C.dial,1):0}
// the crews play as ordinary people do, not as calculators. No rule, no wire is touched: only which legal cut looks best to them this turn.
//   look: a cut that cannot fail is overlooked now and then (one with its number on a token far less often)   hunch: how far a fair guess is misjudged
//   fair: nobody guesses below these odds while something better is there   mine: guesses at a person's wires are left to that person   fuse: how often they forget whose fuse a number is
//   care: the more tables hang on one dial, the harder everybody looks (all lapses times (3/tables)^care; less so at first time, where everybody is new)
const CR_FOLK={look:.4,seen:.15,hunch:.5,fair:.3,mine:1,fuse:.4,care:[0,.5,1.6,1.6]};
function crPeople(K,cand,rnd){if(K.seats[K.seat].lv==='easy')return;   // easy computers are careless enough already
  const F=CR_FOLK,few=(3/K.ms.crowd.n)**F.care[K.ms.crowd.level],forgot={};
  for(const c of cand){const m=c.m;if(m.a!=='dual'&&m.a!=='solo')continue;
    if(forgot[m.v]==null)forgot[m.v]=rnd()<F.fuse*few;if(forgot[m.v])c.ev-=c.p*crBonus(K,m.v,m.a==='solo'?m.n:0);
    if(c.p>=.985){const x=m.a==='dual'&&K.stands[m.st].slots[m.ks[0]];if(rnd()<(x&&x.tok.some(t=>t.t==='n')?F.seen:F.look)*few)c.lost=1}
    else if(c.p>=F.fair){c.ev+=(rnd()-.5)*2*F.hunch*few;if(m.a==='dual'&&K.seats[K.stands[m.st].owner].human)c.ev-=F.mine}}
  if(!cand.some(c=>!c.lost&&c.p>=F.fair))return;
  // an overlooked cut comes last, not never: whoever fears a red at the guess looks again and finds it
  const left=cand.filter(c=>c.m.a!=='dual'||c.p>=F.fair);for(const c of left)if(c.lost)c.ev-=20;cand.length=0;cand.push(...left)}
function crOffTurn(K){const d=K.ms.crowd.dial,s=d>=3?-1:d<=-1?1:0;return s&&K.off.find(m=>m.a==='shift'&&m.d===s)||null}
// the opening token: a number the others hold; with the special cards on the table first (level 1) rather one of this table's own fuses
function crToken(K,rnd,held,pick){const C=K.ms.crowd;if(!C.dealt)return null;return pick(d=>{for(const st of K.stands){const k=st.slots.findIndex(x=>x.u===d.u);if(k<0)continue;const v=st.slots[k].v,f=C.fuse[v];
  return (K.tot[v]||0)-(held[v]||0)+(k>0&&k<st.slots.length-1?.5:0)+(f&&f.t===C.t?1.5:0)+rnd()*.4}return -1})}

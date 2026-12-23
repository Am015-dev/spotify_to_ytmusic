// ===================== The Thornbound Throne: solo rules (the Bramble) =====================
// Pure functions over the data in solo-data.js (loaded first, fills TB.SOLO). No engine access.
(function(g){const TB=g.TB=g.TB||{};const S=TB.SOLO;

// Set up the Bramble for a seat. shuffle(array) shuffles in place and returns it.
// The set-up object: a preset gives its grafts, Thorns and advanced cards; {random:n} draws n different Grafts with a random side.
function options(o,shuffle){
  if(!o)return {};
  if(o.preset){
    const p=S.PRESETS.find(x=>x.id===o.preset);
    if(!p)return {};
    return {preset:p.id,grafts:(p.grafts||[]).slice(),thorns:p.thorns?p.thorns.slice():o.thorns,adv:p.adv?p.adv.slice():o.adv,x4:o.x4,sab:o.sab,board:o.board};
  }
  if(o.random){
    const nums=[];
    for(let i=1;i<=30;i++)nums.push(i);
    shuffle(nums);
    const grafts=nums.slice(0,o.random).sort((a,b)=>a-b).map(n=>n+shuffle(['a','b'])[0]);
    return {grafts,thorns:o.thorns,adv:o.adv,x4:o.x4,sab:o.sab,board:o.board};
  }
  return o;
}

// The Bramble's Bite: the sum of its Grafts, Thorns and advanced cards (a preset: its printed Bite).
function bite(o){
  if(o.preset){const p=S.PRESETS.find(x=>x.id===o.preset);return p?p.bite:0;}
  let b=0;
  const grafts=o.grafts||[];
  for(const t of grafts){
    const m=/^(\d+)([ab])$/.exec(t);
    if(!m)continue;
    const n=+m[1],side=m[2];
    if(n===4)b+=side==='a'?-(o.x4||0):(o.x4||0);
    else b+=S.GRAFTS[n-1][side].bite+(n===16&&side==='b'?2*(o.sab||0):0);
  }
  if(Array.isArray(o.thorns)){
    const k=o.thorns.length;   // more than 6 Thorns: +1 each, at most 4; fewer: -1 each
    b+=k>6?Math.min(4,k-6):k-6;
  }
  if(Array.isArray(o.adv)&&!grafts.some(t=>t==='29a'||t==='29b')){
    const k=o.adv.length;
    if(k>3)b+=Math.min(2,k-3);
    else if(k<3)b-=2*(3-k);
  }
  return b;
}

function setup(seat,shuffle,o){
  const mode=o&&(o.mode==='rival'||o.mode==='coop')?o.mode:'duel';
  o=options(o||{},shuffle);
  const g={};
  for(const t of (o.grafts||[])){const m=/^(\d+)([ab])$/.exec(t);if(m)g[+m[1]]=m[2];}
  const advList=Array.isArray(o.adv)?o.adv:null;
  const advCount=g[29]==='a'?1:g[29]==='b'?5:(advList?advList.length:(o.advCount??3));
  const thornList=Array.isArray(o.thorns)?o.thorns:null,thorns=thornList?thornList.length:(o.thorns??6);
  const board=g[1]==='a'?1:g[1]==='b'?5:(o.board??3);
  const deck=[];
  for(let k=0;k<12;k++)deck.push(seat*100+k);
  shuffle(deck);
  while(S.CARDS[deck[0]%100].tier!==3)deck.push(deck.shift());
  const adv=[];
  for(let k=12;k<20;k++)adv.push(seat*100+k);
  shuffle(adv);
  const want=(advList||[]).map(k=>seat*100+k).filter(id=>adv.includes(id)).slice(0,advCount);
  const site=want.concat(adv.filter(id=>!want.includes(id)).slice(0,advCount-want.length));
  const burned=adv.filter(id=>!site.includes(id));
  const will=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]);
  const root=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]);
  const nums=[];
  for(let i=1;i<=24;i++)nums.push(i);
  shuffle(nums);
  const sdeck=thornList?shuffle(thornList.slice()):nums.slice(0,thorns);
  const seeds=shuffle(S.SEEDS.slice()),mark=seeds.shift();
  const sim={s:seat,mode,g,x4:o.x4||0,cache:0,sab:o.sab||0,bite:bite(o),preset:o.preset||'',will,root,cw:-1,cr:-1,
    deck:sdeck,main:0,side:[],briar:[0,0,0],seeds,used:[],mark,
    co:{relics:0,secrets:0,oaths:0},gates:[],site:advCount};
  sim.main=sim.deck.shift();
  if(sim.main===22&&sim.deck.length)sim.side.push(sim.deck.shift());   // Double Growth
  return {sim,deck,site,burned,board};
}

// New array, sorted by tier from 3 to 1; equal tiers keep their order.
function sortTier(ids){
  return ids.map((id,i)=>({id,i}))
    .sort((a,b)=>(S.CARDS[b.id%100].tier-S.CARDS[a.id%100].tier)||(a.i-b.i))
    .map(x=>x.id);
}

// The next Will card: its first Region and that Region's suit.
function next(sim){
  if(!sim.will.length)return null;
  const r=S.WILL[sim.will[0]].r[0];
  return {r,suit:S.SUIT_OF_REGION[r]};
}

// The Region named on the back of the top Root card.
function back(sim){
  return S.ROOT[sim.root[0]].back;
}

// ---- Spring procedures. Each reads the engine through TB.internal at call time.

// Top card of the Bramble's deck; reshuffles its discard when the deck is empty.
function draw(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(!P.deck.length){
    if(!P.disc.length)return null;
    if(has(11,'a')||has(11,'b')){
      const tier=(id)=>S.CARDS[id%100].tier;
      let pool=P.disc.filter(id=>tier(id)===(has(11,'a')?3:1));
      if(has(11,'b')&&!pool.length)pool=P.disc.filter(id=>tier(id)===2);
      if(pool.length)I.toLost(pool[I.rnd(pool.length)]);
    }
    P.deck=I.shuffle(P.disc.splice(0));
    I.lg('The Bramble shuffles its cards into a new deck.',s);
  }
  return P.deck.shift();
}

// Lore gained; each 3 Lore buys the top card of the Site of Power onto the deck.
function lore(n){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  P.lore+=n;
  I.lg('The Bramble gains '+n+' Lore.',s);
  const need=has(6,'a')?4:has(6,'b')?2:3;
  while(P.site.length&&P.lore>=need){
    P.lore-=need;
    P.deck.unshift(P.site.shift());
    sim.site-=1;
    I.lg('The Bramble pays '+need+' Lore. A new card lies on its deck.',s);
  }
}

// Reveal the top Thorn: the first one becomes the main Thorn, later ones go to the side. Thorn 22 reveals again.
function reveal(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  const n=sim.deck.shift();
  if(n===undefined)return;
  if(sim.main===0)sim.main=n;
  else sim.side.push(n);
  I.lg('A Thorn: '+S.THORNS[n-1].nm+'.',s);
  if(n===22)reveal();
}

// Start of the Year: one Thorn, and one more if the Bramble holds the Favour.
function year(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  reveal();
  if(G.fav.h===s)reveal();
  if(has(8,'b'))reveal();
}

// A bid seed: refill from the used seeds when empty, then take the top one.
function seed(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  if(!sim.seeds.length)sim.seeds=I.shuffle(sim.used.splice(0));
  return s*100+50+sim.seeds.shift();
}

// Open the Will card (and the Root card with graft 14a) when they are not open yet. Called at the start of the bidding (graft 13a) or by bid().
function open(){
  const sim=TB.internal.G.sim;
  if(!sim)return;
  if(sim.cw<0)sim.cw=takeWill();
  if(has(14,'a')&&sim.cr<0)sim.cr=takeRoot();
}

// The next Will card comes from the end of the pile with graft 13b, else from the front.
function takeWill(){const sim=TB.internal.G.sim;return has(13,'b')?sim.will.pop():sim.will.shift();}
// The next Root card comes from the end of the pile with graft 14b, else from the front.
function takeRoot(){const sim=TB.internal.G.sim;return has(14,'b')?sim.root.pop():sim.root.shift();}

// The bid: take a Kingdom Card by steal (Will cards with st) or from the road, then place it or use the seed.
function bid(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(sim.cw<0)open();
  const W=S.WILL[sim.cw];
  const suits=W.r.map(r=>S.SUIT_OF_REGION[r]);
  const str=G.bstr[s];
  let kc=null;
  const steal=has(25,'b')||(W.st&&!has(25,'a'));
  if(steal){
    outer:for(const suit of suits){
      for(const q of G.order){
        if(q===s)continue;
        const Q=G.pl[q];
        const hit=[];
        Q.ks.forEach((x,j)=>{
          if(x&&x.occ!=null&&I.KCD(x.kc).suit===suit&&str>I.strOf(x.occ)+(I.holds(q,5)?5:0))hit.push(j);
        });
        if(!hit.length)continue;
        const j=W.a==='L'?hit[0]:hit[hit.length-1];
        const old=Q.ks[j];
        kc=old.kc;
        Q.ks[j]=null;
        if(I.kcLeave)I.kcLeave(q,kc);
        I.toHand(q,old.occ);
        const holder=kc===9?s:G.order.find(x=>I.holds(x,9));
        if(holder!==undefined){
          I.gainInf(holder,1,'Knife Guild');
          I.lg(I.kname(9)+': the Knife Guild gives 1 Influence.',holder);
        }
        I.lg('The Bramble steals '+I.kname(kc)+' from '+G.pl[q].name+'.',s);
        break outer;
      }
    }
  }
  if(kc===null){
    outer2:for(const suit of suits){
      const idx=[];
      G.road.forEach((n,i)=>{if(n&&I.KCD(n).suit===suit)idx.push(i);});
      if(!idx.length)continue;
      const i=W.a==='L'?idx[0]:idx[idx.length-1];
      kc=G.road[i];
      G.road[i]=0;
      G.taken=true;
      I.lg('The Bramble takes '+I.kname(kc)+' from the road.',s);
      break outer2;
    }
  }
  if(kc===null){
    I.seedUsed(P.bid);
    I.lg('The Bramble finds nothing to take.',s);
    bonus();
    return;
  }
  let j;
  const e0=!P.ks[0],e1=!P.ks[1];
  if(e0!==e1)j=e0?0:1;
  else j=W.a==='L'?0:1;
  if(P.ks[j]){
    const old=P.ks[j];
    G.kdisc.push(old.kc);
    I.seedUsed(old.occ);
    P.ks[j]=null;
  }
  P.ks[j]={kc,occ:P.bid};
  P.bid=null;
  bonus();
}

// Bonuses of the filled slots: relics give Influence, secrets give a token and Lore, oaths return a Supporter.
function bonus(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  const W=S.WILL[sim.cw];
  const suits=W.r.map(r=>S.SUIT_OF_REGION[r]);
  const times=has(7,'a')?0:has(7,'b')?2:1;
  for(let t=0;t<times;t++)for(let j=0;j<3;j++){
    const x=P.ks[j];
    if(!x)continue;
    const suit=I.KCD(x.kc).suit;
    if(suit==='relics')I.gainInf(s,1,'its Kingdom Cards');
    else if(suit==='secrets'){
      sim.co[suits[0]]+=1;
      lore(1);
    }
    else if(suit==='oaths'&&P.supp.l>0){
      P.supp.l-=1;
      P.supp.b+=1;
      I.lg('The Bramble brings a Supporter back from the Lost Pile.',s);
    }
  }
}

// The Herald goes to the first Region of the Will card, on its arrow's side.
function herald(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(has(21,'a')){
    // Fair Wind: the player last on the Order Track places the Herald.
    const q=G.order.filter(x=>x!==s).pop();
    if(q===undefined)return;
    const opts=[];
    for(let l=0;l<6;l++)opts.push({k:'l'+l,loc:l,label:I.locName(l)});
    I.askPick(q,'sol21','Fair Wind: where does its Herald go?',opts,'sol21',{});
    return;
  }
  const W=S.WILL[sim.cw];
  P.herald=2*W.r[0]+(W.a==='R'?1:0);
  I.lg('The Bramble\'s Herald goes to '+I.locName(P.herald)+'.',s);
}

// Three draws; sorted by tier, the i-th card lies face-down in the i-th Region of the Will card.
function place(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  const W=S.WILL[sim.cw];
  const got=[draw(),draw(),draw()].filter(x=>x!=null);
  const sorted=sortTier(got);
  sorted.forEach((id,i)=>{G.reg[W.r[i]].down.push(id);});
  I.lg('The Bramble places '+sorted.length+' cards face-down.',s);
}

// Spring: Briars grow in the Root card's Regions, then Supporters move to the board's Regions.
function spring(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(sim.cr<0)sim.cr=takeRoot();
  const R=S.ROOT[sim.cr];
  let n=S.THORNS[sim.main-1].briars;
  if(has(2,'a'))n=Math.min(n,Math.max(1,n-1));
  else if(has(2,'b'))n=Math.min(3,n+1);
  for(let i=0;i<n;i++)addBriar(R.r[i]);
  if(R.all){
    const k=P.supp.b;
    P.supp.r[R.r[0]]+=k;
    P.supp.b=0;
    I.lg('The Bramble moves '+k+' Supporters to '+I.regionName(R.r[0])+'.',s);
  }else{
    let i=0;
    while(P.supp.b>0){
      const r=R.r[i%3];
      P.supp.b-=1;
      P.supp.r[r]+=1;
      I.lg('The Bramble moves a Supporter to '+I.regionName(r)+'.',s);
      i+=1;
    }
  }
  // Fair Wind (21b): the Herald goes to the first Region of the Root card, on the open Will card's arrow side.
  if(has(21,'b')){
    P.herald=2*R.r[0]+(S.WILL[sim.cw].a==='R'?1:0);
    I.lg('Fair Wind: the Bramble\'s Herald goes to '+I.locName(P.herald)+'.',s);
  }
}

// A Briar takes the top Thorn of the deck in Region r. A Region already holding one puts the Thorn back on the deck.
function addBriar(r){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  const n=sim.deck.shift();
  if(n===undefined)return;
  if(sim.briar[r]){
    sim.deck.push(n);
    I.lg('A Briar cannot grow in '+I.regionName(r)+' again.',s);
  }else{
    sim.briar[r]=n;
    I.lg('A Briar grows in '+I.regionName(r)+'.',s);
  }
}

// The Regions of the current Root card, in order.
function order(){
  const G=TB.internal.G,sim=G.sim;
  return S.ROOT[sim.cr].r.slice();
}

// ---- Summer procedures (a Clash of the Bramble's cards).

// Day: the Bramble's cards in the Clash (only those in restrict, when it is an array) act.
// Briar-log cards reveal a Thorn and may grow a Briar; then Rustle cards draw two and keep the better one.
function day(restrict){
  init();
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r;
  let cards=(G.clash.cards[s]||[]);
  if(Array.isArray(restrict))cards=cards.filter(id=>restrict.includes(id));
  const fx=id=>S.CARDS[id%100].fx||[];
  for(const id of cards){
    if(!fx(id).includes('brLog'))continue;
    reveal();
    if(!sim.briar[r])addBriar(r);
  }
  for(const id of cards){
    if(!fx(id).includes('brRustle'))continue;
    const got=[draw(),draw()].filter(x=>x!=null);
    if(!got.length)continue;
    const sorted=sortTier(got);
    G.reg[r].down.push(sorted[0]);
    G.clash.added.push(sorted[0]);
    for(const x of sorted.slice(1))I.toDisc(x);
  }
  if(!Array.isArray(restrict))dayThorns();
}

// Thorns that act in the Day of a Clash in the Region r of the Clash (only after the whole Day, not a restricted one).
// Swallowed (20): the players' Clash cards of Strength 4 or less go to the Lost Pile. Fresh Shoots (6): with no Active Bloom in the Region, the top Deck card becomes Active. Torn Coats (9): each player's Torn Coats step.
function dayThorns(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r;
  const players=G.order.filter(q=>q!==s);
  if(on(20,r)){
    const hit=[];
    for(const q of players)for(const id of (G.clash.cards[q]||[]))if(I.strOf(id)<=4)hit.push(id);
    if(hit.length){
      for(const id of hit)I.toLost(id);
      I.lg('Swallowed: '+hit.map(id=>I.cname(id)).join(', ')+' go to the Lost Pile.',s);
    }
  }
  if(on(6,r)&&!G.reg[r].up.some(id=>I.own(id)===s&&S.CARDS[id%100].tier===3)){
    const id=draw();
    if(id!=null){
      G.reg[r].up.push(id);
      (G.clash.cards[s]=G.clash.cards[s]||[]).push(id);
      I.lg('Fresh Shoots: the Bramble adds '+I.cname(id)+' to '+I.regionName(r)+'.',s);
      day([id]);   // it is Active at once: its own Day text works too
    }
  }
  if(on(9,r))for(const q of players)I.now('solTorn',{seat:q});
}

// A tie in the Clash: the Bramble draws a card face-down here, which counts as a tie point.
function tie(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r;
  const id=draw();
  if(id==null)return;
  G.reg[r].down.push(id);
  G.clash.tp++;
  I.lg('The Bramble ties and adds a card face-down to '+I.regionName(r)+'.',s);
}

// A win in the Clash: the Herald reward and the Location reward, then the region ends.
function win(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r;
  const l=2*r+(S.WILL[sim.cw].a==='R'?1:0);
  I.lg('The Bramble wins in '+I.regionName(r)+'. Its reward is at '+I.locName(l)+'.',s);
  I.now('heraldRw',{seat:s,l});
  I.now('solLoc',{l});
  I.now('regionDone');
}

// Herald reward at Location l, only when the Bramble's Herald stands there. Thorn 12 doubles it in the Region of l.
function heraldReward(l){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(P.herald!==l)return;
  if(has(23,'a'))return;
  const m=mult(l>>1)*(has(23,'b')?2:1);
  I.gainInf(s,m,'Herald Reward');
  for(const o of G.order){
    if(o===s)continue;
    if(I.standsAt(o,l))I.stealInf(s,o,m,'Herald Reward');
  }
  if(sim.co.relics>0){
    I.gainInf(s,sim.co.relics*m,'its Council tokens');
    sim.co.relics-=1;
  }
}

// ---- Thorn effects. A Thorn is open when it is the main Thorn or a side Thorn; a Briar in Region r turns it on there.
// These read the live game through TB.internal and are all false or neutral when no Bramble is in play.

// Thorn n is open and a Briar stands in Region r.
function on(n,r){
  const sim=TB.internal.G.sim;
  if(!sim)return false;
  return (sim.main===n||sim.side.includes(n))&&sim.briar[r]!==0;
}

// The Location side for the open Will card's top wish: 2*Region + (arrow R ? 1 : 0).
function side(){
  const sim=TB.internal.G.sim;
  return 2*wish().r+(S.WILL[sim.cw].a==='R'?1:0);
}

// Thorn traits and commands on a Bramble card in Region r (id is the card): Bare Spikes gives Deadly, Thick Bark gives Invulnerable.
function mods(id,r,tr,addCm,cmd){
  if(on(1,r))addCm({n:'deadly'});
  if(on(2,r))tr.add('inv');
  const heir=S.CARDS[id%100].ar==='heir';
  if(has(18,'b')&&heir)tr.add('inv');
  if(has(19,'b')&&heir)addCm({n:'deadly'});
  if(has(22,'a'))tr.delete('res');
  if(has(22,'b')&&cmd&&cmd.deadly)tr.add('inv');
}

// Extra Strength for the Bramble in Region r: Tall Growth +3, Wall of Green +5.
function strength(r){return (on(5,r)?3:0)+(on(10,r)?5:0);}

// Graft 15: a tie of a player and the Bramble goes to the first tied player on the Order Track (a) or to the Bramble (b).
function tie15(w){
  const sim=TB.internal.G.sim;
  if(!sim||w.length<2||!w.includes(sim.s))return w;
  if(has(15,'b'))return [sim.s];
  if(!has(15,'a'))return w;
  const first=TB.internal.G.order.find(q=>w.includes(q)&&q!==sim.s);
  return first===undefined?w:[first];
}

// Graft 15 on equal Influence in the ranking: a player ranks above the Bramble (a) or the Bramble above a player (b). 0 = no rule.
function rank15(a,b){
  const sim=TB.internal.G.sim;
  if(!sim||(a!==sim.s&&b!==sim.s))return 0;
  if(!has(15,'a')&&!has(15,'b'))return 0;
  const playerFirst=has(15,'a');
  if(a===sim.s)return playerFirst?1:-1;
  return playerFirst?-1:1;
}

// Whether seat may use command name with card p. Tangled Feet forbids Rally and Retreat, No Way Through forbids Ambush and Flank, only where the card is Active next to a Briar.
function allows(seat,name,p){
  const I=TB.internal;
  const r=I.regOf(p.card);
  if(r>=0){
    if(on(7,r)&&(name==='cmd:rally'||name==='cmd:retreat'))return false;
    if(on(19,r)&&(name==='cmd:ambush'||name==='cmd:flank'))return false;
  }
  return true;
}

// Overgrown Paths: a player gets no Location Reward on the side of the open Will card's arrow (L even, R odd) in a Region with a Briar.
function blocked(seat,l){
  const I=TB.internal,G=I.G,sim=G.sim;
  if(!sim||seat===sim.s||!(sim.cw>=0))return false;
  const side=l%2===0?'L':'R';
  return on(21,l>>1)&&S.WILL[sim.cw].a===side;
}

// Herald reward multiplier in Region r: Heavy Hearts doubles it.
function mult(r){return on(12,r)?2:1;}

// Looking Down (Thorn 23): after Night, the Bramble's cards stronger than every player card in the Clash steal Influence from each player there.
function afterNight(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r;
  if(!on(23,r))return;
  const players=G.clash.parts.filter(q=>q!==s);
  const pc=[];
  for(const q of players)for(const id of (G.clash.cards[q]||[]))pc.push(id);
  if(!pc.length)return;
  const top=Math.max(...pc.map(id=>I.strOf(id)));
  const n=(G.clash.cards[s]||[]).filter(id=>I.strOf(id)>top).length;
  if(n<=0)return;
  for(const q of players)I.stealInf(s,q,n,'Looking Down');
}

// Slow Hours (Thorn 18): the first Clash of a Region with a Briar, won by a player, counts as a tie of everybody in it.
function tied18(w){
  const G=TB.internal.G,sim=G.sim;
  if(!sim||!G.clash)return false;
  if(!on(18,G.clash.r)||G.clash.n!==1)return false;
  return w!==sim.s&&G.order.includes(w);
}

// Before any reward of a Clash won by w (or tied, w = -1): the Bramble's own Thorns pay out, or a player's Thorns act against the Bramble.
function decided(w){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,r=G.clash.r,c=wish().suit;
  if(w===s){
    if(on(4,r)&&sim.co[c]>0)I.gainInf(s,sim.co[c],'Sweet Scent');
    if(on(8,r))I.gainInf(s,1,'Creeping Gain');
    if(on(24,r))I.gainInf(s,1,'All of Them');
    if(on(17,r)){I.gainInf(s,3,'The Great Tree');lore(3);}
    return;
  }
  if(!G.order.includes(w)||w===s)return;
  if(on(4,r)){
    sim.co[c]+=1;
    I.lg('The Bramble\'s Thorn adds a token to the '+I.councilName(c)+'.',s);
  }
  if(on(13,r)){
    for(const q of G.order){
      if(q===s)continue;
      const P=G.pl[q];
      if(P.site.length){
        const id=P.site.splice(I.rnd(P.site.length),1)[0];
        I.toBurn(id);
        I.lg(P.name+' burns a Site card.',q);
      }else{
        P.lore=0;
        I.lg(P.name+' has no Site card left: its Lore becomes 0.',q);
      }
    }
  }
}

// ---- Autumn, Winter, Cleanup procedures.

// Location reward for l: Influence, then the Toll Bridges, then the Location's own effect.
function loc(l){
  if(gate(l,true))return;
  if(TB.internal.G.x&&TB.x){TB.x.lying(TB.internal.G.sim.s,l);if(TB.internal.G.x.out&&TB.x.dark(l))return}
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  const k=I.lt(l);   // the kind of place l: what the Location does
  I.gainInf(s,S.LOC[k][0],I.locName(l));
  for(const e of G.loc[l].kc)if(e.n===11)I.gainInf(e.o,1,'Toll Bridge');
  switch(k){
    case 0: {
      const order=S.WILL[sim.cw].r.map(r=>S.SUIT_OF_REGION[r]);
      const players=G.order.filter(q=>q!==s);
      let best=null,bv=-1;
      for(const c of order){
        const v=players.reduce((a,q)=>a+I.cvotes(q,c),0);
        if(v>bv){bv=v;best=c;}
      }
      const ids=(G.council[best]||[]).slice();
      if(ids.length)I.leaveCouncil(ids,'the Bramble clears the '+I.councilName(best));
      if(!G.cmk[best])G.cmk[best]={};
      for(const q of players)G.cmk[best][q]=[0,0];
      sim.co[best]+=2;
      break;
    }
    case 1:
      lore(2);
      break;
    case 2:
      if(has(8,'a')){I.gainInf(s,1,'Graft 8');break;}
      if(G.fav.h===s)I.gainInf(s,1,'the Favour');
      else{G.fav.h=s;G.fav.u=3;I.lg('The Bramble takes the Favour.',s);}
      break;
    case 3:
      break;
    case 4:
      init();
      for(const o of G.order)if(o!==s)I.now('solWell',{seat:o,left:2});
      break;
    case 5: {
      const top=P.deck.splice(0,3);
      P.disc.push(...top);
      P.disc=I.shuffle(P.disc);
      const t3=P.disc.filter(id=>S.CARDS[id%100].tier===3);
      P.disc=P.disc.filter(id=>S.CARDS[id%100].tier!==3);
      P.deck=t3.concat(P.deck);
      break;
    }
  }
}

// Registers the Wishing Well step and answer with the engine. Idempotent.
function init(){
  const I=TB.internal;
  I.PICKH.sol21=(seat,opt)=>{
    const s=TB.internal.G.sim.s,P=TB.internal.G.pl[s];
    P.herald=opt.loc;
    I.lg('Fair Wind: the Bramble\'s Herald goes to '+I.locName(opt.loc)+'.',s);
  };
  I.AG.solWell=d=>wellStep(d);
  I.PICKH.solWell=(seat,opt,ctx)=>wellPick(seat,opt,ctx);
  I.AG.solTorn=d=>tornStep(d);
  I.SELH.solTorn=(seat,vals,ctx)=>tornPick(seat,vals,ctx);
  I.AG.solTorn2=d=>torn2Step(d);
  I.SELH.solTorn2=(seat,vals)=>{for(const id of vals)I.toDisc(id)};
  I.AG.sol15=d=>sol15Step(d);
  I.PICKH.sol15=(seat,opt)=>I.toLost(opt.id);
  I.AG.sol11=d=>sol11Step(d);
  I.PICKH.sol11=(seat,opt)=>{if(opt.lost)I.toLost(opt.id);else I.leaveCouncil([opt.id],'Whispering Leaves');};
  I.AG.solGovern=()=>{heirReturn();govern();secrets();oaths();lore(has(26,'a')?0:has(26,'b')?2:1);};
  I.AG.solFallen=()=>solFallen();
  I.AG.sol28=d=>sol28Step(d);
  I.PICKH.sol28=(seat,opt)=>{
    if(opt.k==='inf')I.gainInf(seat,1,'Graft 28');
    else if(opt.k==='lore')I.gainLore(seat,1,'Graft 28');
    else I.moveSupporters(seat,1);
  };
}

// Graft 18b / 19b: the Bramble's Active Heirs without a token go on top of its deck first.
function heirReturn(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  if(!has(18,'b')&&!has(19,'b'))return;
  for(let r=0;r<3;r++)for(const id of G.reg[r].up.slice()){
    if(I.own(id)!==s||I.cdef(id).ar!=='heir')continue;
    if(G.cmod[id]&&G.cmod[id].tok)continue;
    I.lg(I.cname(id)+' has no token and goes on top of the Bramble\'s deck.',s);
    I.toHand(s,id);
  }
}

// Graft 28: after a Night in which a card was Eliminated. a: each player takes 1 Influence, 1 Lore or 1 Supporter home; b: by the top wish's suit.
function solFallen(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  if(has(28,'a')){
    for(const q of G.order)if(q!==s)I.now('sol28',{seat:q});
    return;
  }
  if(has(28,'b')){
    const suit=wish().suit;
    if(suit==='relics'||suit==='oaths')I.gainInf(s,1,'Graft 28');
    if(suit==='secrets'||suit==='oaths')lore(1);
  }
}

// Graft 28, one player's choice (side a).
function sol28Step(d){
  const I=TB.internal;
  I.askPick(d.seat,'sol28','Graft 28: take 1 Influence, 1 Lore or 1 Supporter back home.',[{k:'inf',label:'1 Influence'},{k:'lore',label:'1 Lore'},{k:'sup',label:'1 Supporter home'}],'sol28',{});
}

// Torn Coats step for a player in the Clash's Region: the player discards as many hand cards as they have Active cards there; the rest come from those cards.
function tornStep(d){
  const I=TB.internal,G=I.G,seat=d.seat,P=G.pl[seat],r=G.clash.r;
  const need=G.reg[r].up.filter(id=>I.own(id)===seat).length;
  if(need<=0)return;
  const a=Math.min(need,P.hand.length);
  if(a>0)I.askSel(seat,'solTorn','Torn Coats: discard '+a+' hand card'+(a>1?'s':'')+'.',P.hand.map(id=>({v:id,label:I.cname(id)})),'solTorn',{seat,need},{min:a,max:a});
  else I.now('solTorn2',{seat,n:need});
}

// Torn Coats answer: discard the chosen hand cards; the rest of the Active cards are chosen in the Region.
function tornPick(seat,vals,ctx){
  const I=TB.internal;
  for(const id of vals)I.toDisc(id);
  const rest=ctx.need-vals.length;
  if(rest>0)I.now('solTorn2',{seat,n:rest});
}

// Torn Coats, second part: the player discards n of its own Active cards in the Clash's Region (never more than there are).
function torn2Step(d){
  const I=TB.internal,G=I.G,seat=d.seat,r=G.clash.r;
  const here=G.reg[r].up.filter(id=>I.own(id)===seat);
  const n=Math.min(d.n,here.length);
  if(n<=0)return;
  I.askSel(seat,'solTorn2','Torn Coats: discard '+n+' Active card'+(n>1?'s':'')+' here.',here.map(id=>({v:id,label:I.cname(id)})),'solTorn2',{},{min:n,max:n});
}

// Black Night: the player sends one of its Active cards in Region r to the Lost Pile (nothing when it has none there).
function sol15Step(d){
  const I=TB.internal,G=I.G,seat=d.seat;
  const mine=G.reg[d.r].up.filter(id=>I.own(id)===seat);
  if(!mine.length)return;
  I.askPick(seat,'sol15','Black Night: which card goes to the Lost Pile?',mine.map(id=>({k:'c'+id,id,label:I.cname(id)})),'sol15',{});
}

// Whispering Leaves: the player sends one of its Active cards in Region r to the Lost Pile, or discards one of its Council cards. With no choice, the Bramble gains 2 Influence.
function sol11Step(d){
  const I=TB.internal,G=I.G,seat=d.seat;
  const opts=[];
  for(const id of G.reg[d.r].up)if(I.own(id)===seat)opts.push({k:'a'+id,id,lost:1,label:'Send '+I.cname(id)+' to the Lost Pile'});
  for(const c of ['relics','secrets','oaths'])for(const id of (G.council[c]||[]))if(I.own(id)===seat)opts.push({k:'k'+id,id,lost:0,label:'Discard '+I.cname(id)+' from the Council'});
  if(!opts.length){I.gainInf(G.sim.s,2,'Whispering Leaves');return;}
  I.askPick(seat,'sol11','Whispering Leaves: choose a card to remove.',opts,'sol11',{});
}

// Wishing Well step: a player with fewer cards than left to discard is attrited and redrawn; else asks.
function wellStep(d){
  const I=TB.internal,G=I.G,seat=d.seat,P=G.pl[seat];
  const n=P.hand.length+P.deck.length;
  const opts=[];
  if(P.deck.length)opts.push({k:'deck',label:'The top card of my deck'});
  for(const id of P.hand)opts.push({k:'c'+id,id,label:I.cname(id)});
  if((d.left===2&&n<2)||!opts.length){
    I.attrition(seat);
    I.drawUp(seat);
    return;
  }
  I.askPick(seat,'solWell','Wishing Well: discard a card ('+d.left+' left).',opts,'solWell',{left:d.left});
}

// Wishing Well answer: discard the chosen card, then ask again with one less left.
function wellPick(seat,opt,ctx){
  const I=TB.internal,G=I.G,P=G.pl[seat];
  let id;
  if(opt.k==='deck')id=P.deck.shift();
  else{
    const i=P.hand.indexOf(opt.id);
    if(i<0)return;
    P.hand.splice(i,1);
    id=opt.id;
  }
  if(id===undefined)return;
  I.toDisc(id);
  if(ctx.left-1>0)I.now('solWell',{seat,left:ctx.left-1});
}

// Autumn: the Bramble's Rams advance, Governing, Secrets, Oaths, then 1 Lore.
function autumn(){
  init();
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  ram();
  // Deep Roots (3): the strongest Bramble card Active next to each Briar gets a token.
  for(let r=0;r<3;r++){
    if(!on(3,r))continue;
    const ids=G.reg[r].up.filter(id=>I.own(id)===s);
    if(!ids.length)continue;
    const top=ids.reduce((a,b)=>I.strOf(b)>I.strOf(a)?b:a);
    const m=I.cm(top);m.tok=(m.tok||0)+1;
  }
  // Morning Dew (14): with an Active card next to a Briar, the Bramble gains 3 Lore, once in all.
  let lored=false;
  for(let r=0;r<3;r++){
    if(!lored&&on(14,r)&&G.reg[r].up.some(id=>I.own(id)===s)){lore(3);lored=true;}
  }
  // Black Night (15) and Whispering Leaves (11): each player, each Region with a Briar.
  const players=G.order.filter(q=>q!==s);
  for(let r=0;r<3;r++)for(const seat of players){
    if(on(15,r))I.now('sol15',{seat,r});
    if(on(11,r))I.now('sol11',{seat,r});
  }
  I.now('solGovern',{});
}

// Clear the Bramble's Votes at Council c (a Council that a player governed or purged).
function clear(c){
  const I=TB.internal,sim=I.G.sim;
  if(sim.co[c]>0){
    sim.co[c]=0;
    I.lg('The Bramble\'s tokens leave the '+I.councilName(c)+'.',sim.s);
  }
}

// The top wish of the open Will card.
function wish(){const r=S.WILL[TB.internal.G.sim.cw].r[0];return {r,suit:S.SUIT_OF_REGION[r]};}

// Ram: a Region where the Bramble has exactly one Active card with brRam gets a token; it moves to the top wish's Region.
function ram(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  const top=wish();
  const plan=[];
  for(let r=0;r<3;r++){
    const mine=G.reg[r].up.filter(id=>Math.floor(id/100)===s);
    if(mine.length!==1)continue;
    const id=mine[0];
    if(!(S.CARDS[id%100].fx||[]).includes('brRam'))continue;
    plan.push({r,id});
  }
  for(const {r,id} of plan){
    I.cm(id);
    const m=G.cmod[id];
    m.tok=(m.tok||0)+1;
    if(top&&top.r!==r){
      const ups=G.reg[r].up;
      ups.splice(ups.indexOf(id),1);
      G.reg[top.r].up.push(id);
    }
  }
}

// Governing: the top wish's suit gets a Council token.
function govern(){
  const I=TB.internal,sim=I.G.sim,top=wish();
  const times=has(20,'a')?0:has(20,'b')?2:1;
  for(let t=0;t<times;t++){
    sim.co[top.suit]+=1;
    I.lg('The Bramble puts a token on the '+I.councilName(top.suit)+'.',sim.s);
  }
}

// Secrets: the Secret markers go to the lowest Location with a marker, else the Herald; a fourth marker sends the rest to the Herald.
function secrets(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  let full=false;
  for(let i=0;i<sim.co.secrets;i++){
    let l=full?-1:P.mk.findIndex(n=>n>0);
    if(l<0)l=P.herald;
    if(l<0)break;
    P.mk[l]+=1;
    I.lg('The Bramble puts a marker on '+I.locName(l)+'.',s);
    if(P.mk[l]>=4)full=true;
  }
  for(let l=0;l<6;l++)if(P.mk[l]>=4){
    P.mk[l]-=4;
    I.lg('The Bramble claims '+I.locName(l)+' with 4 markers.',s);
    loc(l);
  }
}

// Oaths: one Supporter for each token comes back from the Lost Pile, then the Map (the book gives it no extra one).
function oaths(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  const n=sim.co.oaths;
  if(!(n>0))return;
  let left=n;
  let got=0,m;
  m=Math.min(left,P.supp.l);P.supp.l-=m;left-=m;got+=m;
  for(const zone of [P.supp.x,P.supp.r])for(let r=0;r<3;r++){m=Math.min(left,zone[r]);zone[r]-=m;left-=m;got+=m;}
  P.supp.b+=got;
  if(got)I.lg('The Bramble brings '+got+' Supporter'+(got>1?'s':'')+' home.',s);
}

// Winter: with the Site of Power empty, every 2 Lore becomes 1 Influence.
function winter(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  if(P.site.length)return;
  const rate=has(24,'a')?3:has(24,'b')?1:2;
  while(P.lore>=rate){
    P.lore-=rate;
    I.gainInf(s,1,'the Root Cellar');
  }
}

// Cleanup: Supporters on the Map leave it (3 to the board, rest lost); Thorns and Briars are shuffled into the deck; the Will and Root cards are used.
function cleanup(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  P.herald=-1;
  let onMap=0;
  for(let r=0;r<3;r++){onMap+=P.supp.r[r]+P.supp.x[r];P.supp.r[r]=0;P.supp.x[r]=0;}
  const toB=Math.min(has(1,'a')?1:has(1,'b')?5:3,onMap);
  P.supp.b+=toB;
  P.supp.l+=onMap-toB;
  const group=[];
  if(sim.main)group.push(sim.main);
  group.push(...sim.side);
  for(const x of sim.briar)if(x)group.push(x);
  sim.deck.push(...I.shuffle(group));
  sim.main=0;
  sim.side=[];
  sim.briar=[0,0,0];
  // Graft 13b / 14b: the used card goes back to the front of its pile (it was taken from the end).
  if(has(13,'b'))sim.will.unshift(sim.cw);else sim.will.push(sim.cw);
  sim.cw=-1;
  if(has(14,'b'))sim.root.unshift(sim.cr);else sim.root.push(sim.cr);
  sim.cr=-1;
}

// ---- Grafts (difficulty cards): sim.g[number] is 'a' or 'b'. Nothing changes without a Bramble.

// Graft n is on side: false when there is no Bramble.
function has(n,side){const G=TB.internal.G;return !!(G&&G.sim&&G.sim.g[n]===side);}

// Graft 12: three Locations are gates. gate(l,own): true when l is a gate and the Location reward is blocked for this owner
// (12a: the Bramble's own claim; 12b: a player's claim). A gate that opens is removed and gives no reward.
function gate(l,own){
  const I=TB.internal,G=I.G,sim=G.sim;
  if(!sim||!sim.gates||!sim.gates.includes(l))return false;
  if(!((has(12,'a')&&own)||(has(12,'b')&&!own)))return false;
  sim.gates.splice(sim.gates.indexOf(l),1);
  I.lg('The gate at '+I.locName(l)+' opens. No Location Reward.',sim.s);
  return true;
}

// Graft 27: the first bid of a round. 27a: each player gets 1 Influence (Found Coins); 27b: the Bramble gets 1 (Broken Vaults).
function first(seat){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  if(has(27,'a')&&seat!==s)I.gainInf(seat,1,'Found Coins');
  if(has(27,'b')&&seat===s)I.gainInf(s,1,'Broken Vaults');
}

// The Order Track with the Bramble first (graft 9a) or last (graft 9b).
function sortOrder(){
  const G=TB.internal.G,sim=G&&G.sim;
  if(!sim)return;
  const s=sim.s,rest=G.order.filter(q=>q!==s);
  if(has(9,'a'))G.order=[s].concat(rest);
  else if(has(9,'b'))G.order=rest.concat([s]);
}

// Start of the game (after the set-up): the grafts that change the players and the Bramble's cards.
function start(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  const seats=G.order.filter(q=>q!==s);
  for(const q of seats){
    const Q=G.pl[q];
    if(has(3,'a')){
      Q.hs=7;
      if(Q.deck.length)Q.hand.push(Q.deck.shift());
    }else if(has(3,'b')){
      Q.hs=5;
      let j=Q.hand.length-1;
      while(j>=0&&Q.hand[j]%100===13)j--;
      if(j>=0)Q.deck.unshift(Q.hand.splice(j,1)[0]);
    }
  }
  if(has(4,'a')&&sim.x4)for(const q of seats)I.gainInf(q,sim.x4,'Head Start');
  if(has(4,'b')&&sim.x4)I.gainInf(s,2*sim.x4,'Head Start');
  sortOrder();
  if(has(10,'a')&&P.deck.length)P.site.unshift(P.deck.shift());
  if(has(10,'b')&&P.site.length)P.deck.unshift(P.site.shift());
  sim.site=P.site.length;
  if(has(8,'b'))reveal();   // two in all: the main one is open since the set-up
  if(has(16,'b')){
    for(const q of seats){
      const T=G.pl[q].tac;
      for(const i of I.shuffle(T.map((_,k)=>k)).slice(0,sim.sab))T[i].ex=true;
    }
  }
  // Graft 12: three different random Locations are gates.
  if(has(12,'a')||has(12,'b'))sim.gates=I.shuffle([0,1,2,3,4,5]).slice(0,3);
}

// Seed value with graft 30: 3 less (at least 1, side a) or 3 more (side b). The printed value is kept for seedUsed.
function seedValue(v){
  if(has(30,'a'))return Math.max(1,v-3);
  if(has(30,'b'))return v+3;
  return v;
}

// Site of Power cost with graft 5: 1 less (at least 1, side a) or 1 more (side b); free cards (cost 0) are unchanged.
function cost(c){
  if(!(c>0))return c;
  if(has(5,'a'))return Math.max(1,c-1);
  if(has(5,'b'))return c+1;
  return c;
}

// Placeholder answers for the Bramble's questions until its rules are wired in: null means "use the default".
function pick(d,G){return null}
function sel(d,G){return null}
function menu(d,G){
  if(d.step==='spring')spring();
  else if(d.step==='day')day(d.restrict);
  else if(d.step==='autumn')autumn();
}

// What a seat may see of the Bramble: order-only copies, no hidden ids, no seed values, no mark.
function view(sim,deck,downs){
  const z=a=>a.map(()=>0);
  const J=JSON.parse(JSON.stringify(sim));
  J.will=z(sim.will);J.root=z(sim.root);J.seeds=z(sim.seeds);J.deck=z(sim.deck);J.mark=0;
  J.briar=sim.briar.map(x=>x?1:0);
  J.nextWill=has(13,'b')?null:next(sim);J.nextRoot=has(14,'b')?null:back(sim);
  const tier=id=>S.CARDS[id%100].tier;
  J.tiers={next:deck.slice(0,1).map(tier),down:downs.map(a=>a.map(tier))};
  return J;
}

// TB.poison for the Bramble's seat: mixes what nobody sees and keeps what the backs show (tier of the top card and of its face-down cards, first wish, Root back). map gets old id -> new id.
function scramble(P,sh,map){
  const sim=P.sim,Q=P.pl[sim.s],s=sim.s,mine=id=>Math.floor(id/100)===s&&id%100<50,tier=id=>S.CARDS[id%100].tier;
  const slots=[];                                                        // [list, index, back is seen]
  for(const R of P.reg)R.down.forEach((id,i)=>{if(mine(id))slots.push([R.down,i,true]);});
  P.limbo.forEach((id,i)=>{if(mine(id))slots.push([P.limbo,i,true]);});
  Q.deck.forEach((id,i)=>slots.push([Q.deck,i,i===0]));
  const pool=sh(slots.map(([a,i])=>a[i]).sort((x,y)=>x-y)),olds=slots.map(([a,i])=>a[i]);
  slots.forEach(([a,i,seen],n)=>{                                        // seen backs come first in slots or are matched before the rest of the Deck
    const j=seen?pool.findIndex(id=>tier(id)===tier(olds[n])):0;
    const id=pool.splice(j,1)[0];map[olds[n]]=id;a[i]=id;
  });
  const adv=Q.site.concat(P.burned.filter(id=>mine(id)&&id%100>=12)).sort((x,y)=>x-y);sh(adv);
  let k=0;Q.site=Q.site.map(()=>adv[k++]);P.burned=P.burned.map(id=>mine(id)&&id%100>=12?adv[k++]:id);
  const hid=Q.bid!=null&&!P.bidRev;                                      // a seed lies face-down: in the pile, as the bid, as the mark on the Order Track
  const seeds=sh(sim.seeds.concat(sim.mark,hid?[Q.bid%100-50]:[]).sort((x,y)=>x-y));
  sim.seeds=sim.seeds.map(()=>seeds.pop());sim.mark=seeds.pop();if(hid)Q.bid=s*100+50+seeds.pop();
  const back=(a,f,keep)=>{const at=keep==='last'?a.length-1:0,want=f(a[at]);sh(a.sort((x,y)=>x-y));if(keep==='first'){const j=a.findIndex(x=>f(x)===want);[a[0],a[j]]=[a[j],a[0]];}};
  if(sim.will.length)back(sim.will,x=>S.WILL[x].r[0],has(13,'b')?'':'first');
  if(sim.root.length)back(sim.root,x=>S.ROOT[x].back,has(14,'b')?'':'first');
  sh(sim.deck.sort((x,y)=>x-y));
}

// The result against the Bramble, at the end of the game (null without a Bramble). Stored by the engine as G.over.solo.
function result(){
  const I=TB.internal,G=I.G,sim=G&&G.sim;
  if(!sim||!G.over)return null;
  const s=sim.s,win=G.over.winner!==s&&G.order.includes(G.over.winner);
  const bite=sim.bite-sim.cache;
  let best=-Infinity;
  for(const q of G.order)if(q!==s)best=Math.max(best,G.pl[q].inf);
  const lead=best-G.pl[s].inf;
  const out={win,bite,lead,trophy:null,metal:null,score:0,word:null,aim:false};
  if(!win)return out;
  const w=G.over.winner,P=G.pl[w];
  const tr=S.TROPHIES.find(([n])=>bite>=n);
  out.trophy=tr?tr[1]:null;
  out.metal=lead===0?'wooden':(S.METALS.find(([n])=>lead>=n)||[null,null])[1];
  out.score=bite>=1?lead*bite:0;
  const wd=S.SCORES.find(([n])=>out.score>=n);
  out.word=out.score>0&&wd?wd[1]:null;
  const p=sim.preset;
  const C=['relics','secrets','oaths'],shade=C.reduce((t,c)=>t+I.cvotes(w,c),0)>C.reduce((t,c)=>t+sim.co[c],0);
  out.aim=p==='hedge'?lead>=20:p==='weed'?sim.cache===0:p==='oak'?P.site.length>0:p==='shade'?shade:p==='seed'?lead>=10:false;
  return out;
}

TB.solo={scramble,setup,has,start,options,bite,result,sortOrder,sortTier,next,back,pick,sel,menu,view,draw,lore,reveal,year,seed,open,bid,bonus,herald,place,spring,addBriar,order,seedValue,cost,
  day,dayThorns,tie,win,heraldReward,loc,init,wellStep,wellPick,autumn,ram,govern,secrets,oaths,winter,cleanup,
  on,mods,strength,allows,blocked,mult,afterNight,tied18,decided,clear,side,tie15,rank15,heirReturn,solFallen,gate,first};
if(TB.internal)init();   // a saved game may be loaded in the middle of one of these questions
if(typeof module!=='undefined')module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

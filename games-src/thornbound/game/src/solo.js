// ===================== The Thornbound Throne: solo rules (the Bramble) =====================
// Pure functions over the data in solo-data.js (loaded first, fills TB.SOLO). No engine access.
(function(g){const TB=g.TB=g.TB||{};const S=TB.SOLO;

// Set up the Bramble for a seat. shuffle(array) shuffles in place and returns it.
function setup(seat,shuffle,o){
  const advCount=o.advCount,thorns=o.thorns;
  const deck=[];
  for(let k=0;k<12;k++)deck.push(seat*100+k);
  shuffle(deck);
  while(S.CARDS[deck[0]%100].tier!==3)deck.push(deck.shift());
  const adv=[];
  for(let k=12;k<20;k++)adv.push(seat*100+k);
  shuffle(adv);
  const site=adv.slice(0,advCount);
  const burned=adv.slice(advCount);
  const will=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]);
  const root=shuffle([0,1,2,3,4,5,6,7,8,9,10,11]);
  const nums=[];
  for(let i=1;i<=24;i++)nums.push(i);
  shuffle(nums);
  const sdeck=nums.slice(0,thorns);
  const seeds=shuffle(S.SEEDS.slice()),mark=seeds.shift();
  const sim={s:seat,mode:'duel',g:{},x4:0,cache:0,sab:0,bite:0,preset:'',will,root,cw:-1,cr:-1,
    deck:sdeck,main:0,side:[],briar:[0,0,0],seeds,used:[],mark,
    co:{relics:0,secrets:0,oaths:0},gates:[],site:advCount};
  sim.main=sim.deck.shift();
  if(sim.main===22&&sim.deck.length)sim.side.push(sim.deck.shift());   // Double Growth
  return {sim,deck,site,burned};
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
  while(P.site.length&&P.lore>=3){
    P.lore-=3;
    P.deck.unshift(P.site.shift());
    sim.site-=1;
    I.lg('The Bramble pays 3 Lore. A new card lies on its deck.',s);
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
}

// A bid seed: refill from the used seeds when empty, then take the top one.
function seed(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s;
  if(!sim.seeds.length)sim.seeds=I.shuffle(sim.used.splice(0));
  return s*100+50+sim.seeds.shift();
}

// The bid: take a Kingdom Card by steal (Will cards with st) or from the road, then place it or use the seed.
function bid(){
  const I=TB.internal,G=I.G,sim=G.sim,s=sim.s,P=G.pl[s];
  const W=S.WILL[sim.cw=sim.will.shift()];
  const suits=W.r.map(r=>S.SUIT_OF_REGION[r]);
  const str=G.bstr[s];
  let kc=null;
  if(W.st){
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
  for(let j=0;j<3;j++){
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
  const R=S.ROOT[sim.cr=sim.root.shift()];
  const n=S.THORNS[sim.main-1].briars;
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

// Placeholder answers for the Bramble's questions until its rules are wired in: null means "use the default".
function pick(d,G){return null}
function sel(d,G){return null}
function menu(d,G){if(d.step==='spring')spring();}

// What a seat may see of the Bramble: order-only copies, no hidden ids, no seed values, no mark.
function view(sim,deck,downs){
  const z=a=>a.map(()=>0);
  const J=JSON.parse(JSON.stringify(sim));
  J.will=z(sim.will);J.root=z(sim.root);J.seeds=z(sim.seeds);J.deck=z(sim.deck);J.mark=0;
  J.briar=sim.briar.map(x=>x?1:0);
  J.nextWill=next(sim);J.nextRoot=back(sim);
  const tier=id=>S.CARDS[id%100].tier;
  J.tiers={next:deck.slice(0,3).map(tier),down:downs.map(a=>a.map(tier))};
  return J;
}

TB.solo={setup,sortTier,next,back,pick,sel,menu,view,draw,lore,reveal,year,seed,bid,bonus,herald,place,spring,addBriar,order};
if(typeof module!=='undefined')module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

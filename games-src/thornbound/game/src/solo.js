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

// Placeholder answers for the Bramble's questions until its rules are wired in: null means "use the default".
function pick(d,G){return null}
function sel(d,G){return null}
function menu(d,G){}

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

TB.solo={setup,sortTier,next,back,pick,sel,menu,view};
if(typeof module!=='undefined')module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

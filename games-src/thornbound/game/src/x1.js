// ===================== The Thornbound Throne: first expansion rules (Strange Season) =====================
// The Walking Market. Data in x1-data.js. engine.js calls TB.x only behind G.x&&TB.x; solo.js loc() calls TB.x.lying.
(function(g){const TB=g.TB=g.TB||{};

// the Region after l, going down from the South to the North (Locations 0..5, two per Region, left even, right odd)
const travel=l=>((l>>1)+1)%3*2+(1-(l&1));

// Start places for the parts that are on: chips=shuffle([0..5]); ferry first, then light, then market
function setup(o){const I=TB.internal,G=I.G;
  if(o.beasts){(G.x=G.x||{}).beasts=1;for(const P of G.pl)if(!I.isSim(P.seat)){P.b=-1;P.sup2=[P.seat*100+20]}}
  if(!o.ferry&&!o.light&&!o.market&&!o.table)return;
  const chips=[0,1,2,3,4,5];I.shuffle(chips);
  G.x=G.x||{};const X=G.x;X.at=X.at||{};for(const p of ['ferry','light','market'])if(o[p])X[p]=1;
  if(o.ferry)X.at.ferry=chips.shift();
  if(o.light)X.at.light=chips.shift();
  if(o.table&&G.np>2&&!G.sim){X.table=1;TB.x.tableSetup()}
  if(o.ferry)TB.x.ferrySetup();
  if(o.light)TB.x.lightSetup();
  if(o.market){X.at.market=chips.shift();X.mkInf=0;X.mk=[null,null];X.mkV=false;X.li=[0,0,0,0,0,0]}
}

// Influence lying on Location l goes to the first player who claims it
function lying(seat,l){const I=TB.internal,G=I.G,X=G.x;
  if(X&&X.pr)TB.x.broken(seat,l);
  if(X&&X.out)TB.x.caravan(seat,l);   // the Gold Caravan pays at every claim
  if(!X||!X.li||!X.li[l])return;
  const n=X.li[l];X.li[l]=0;I.gainInf(seat,n,'left by the Market');
}

// A claim of Location l. true = a visit (or the question for one) replaces the reward; false = the normal reward runs now.
// Must comes before may (the Light), one visit for each claim, the solo opponent never visits.
function claim(d){const I=TB.internal,G=I.G,X=G.x,T=TB.x;
  lying(d.seat,d.l);
  if(I.isSim(d.seat))return false;
  if(X.ch&&T.lightAt(d.l)){I.toll(d.l);I.now('lightVisit',{seat:d.seat});return true}
  const o=[];
  if(X.mk&&X.at.market===d.l&&G.road.some(Boolean))o.push({k:'visit',label:'Visit the Walking Market'});
  if(X.crew&&T.ferryAt(d.l))o.push({k:'ferry',label:'Visit the Sky Ferry'});
  if(!o.length)return false;
  o.push({k:'reward',label:'Take the Location Reward'});
  I.askPick(d.seat,'visit',(o.length>2?'Market and Ferry stand':o[0].k==='ferry'?'The Sky Ferry stands':'The Walking Market stands')+' here. Visit, or take the Location Reward?',o,'visit',Object.assign({},d));
  return true;
}

// the Influence on the card, then one Great Road card for the visitor
function visit(seat,l){const I=TB.internal,G=I.G,X=G.x;
  const n=X.mkInf;X.mkInf=0;I.gainInf(seat,n,'the Walking Market');
  X.mkV=true;I.toll(l);
  const opts=[];G.road.forEach((kc,i)=>{if(kc)opts.push({k:'r'+i,i,kc,label:'Take '+I.kname(kc)})});
  I.askPick(seat,'market','Choose a Kingdom Card from the Great Road for the Walking Market.',opts,'market',{seat});
}

// a Market space gets the card (kc 17 raises the Hand Size, as on the board)
function putMk(seat,i,kc){const I=TB.internal,G=I.G;
  G.klimbo.splice(G.klimbo.indexOf(kc),1);G.x.mk[i]={kc,o:seat};I.lg(I.nm(seat)+' places '+I.kname(kc)+' in the Walking Market.',seat);
  if(kc===17)I.setHS(seat,G.pl[seat].hs+1);
}

// Winter: the Market gets Influence and a Location, then travels on
function winter(){const I=TB.internal,G=I.G,X=G.x;
  if(X.out)TB.x.strangeWinter();
  if(X.crew)TB.x.ferryWinter();
  if(X.ch)TB.x.charmWinter();
  if(!X.li)return;
  const add=X.mkV?1:2;X.mkInf+=add;
  const from=X.at.market;X.li[from]+=1;X.at.market=travel(from);X.mkV=false;
  I.lg('The Walking Market: '+add+' Influence ('+(add===2?'two':'one')+' on its card), 1 Influence on '+I.locName(from)+'. It moves on to '+I.locName(X.at.market)+'.');
}

// ---- what others may see of the charms. V = the view of `seat`, Gx = the real state. Charms on Active cards are open.
function openCard(Gx,id){return Gx.reg.some(R=>R.up.includes(id))}
function charmHide(V,Gx,seat){const c=V.x.ch,z=a=>a.map(()=>0),own=id=>Math.floor(id/100);
  c.pile=z(c.pile);c.fl=c.fl.map(z);c.own=c.own.map((a,s)=>s===seat?a:z(a));
  const q=V.q;if(q&&q.seats.includes(seat)&&q.kind==='lightKeep')c.fl[1]=Gx.x.ch.fl[1].slice();
  V.x.onDown=[0,1,2].map(()=>Gx.pl.map(()=>0));                       // how many charms lie on the face-down cards of each seat in each Region
  for(const id of Object.keys(V.x.on||{}).map(Number)){if(own(id)===seat||openCard(Gx,id))continue;
    const r=Gx.reg.findIndex(R=>R.down.includes(id));if(r>=0)V.x.onDown[r][own(id)]+=V.x.on[id].length;delete V.x.on[id]}}
// TB.poison: mixes the hidden charms among each other; map = old card id -> new card id of the hidden cards
function charmMix(P,seat,map,sh){const c=P.x.ch,own=id=>Math.floor(id/100),on={},slots=[];
  for(const k of Object.keys(P.x.on||{})){const id=+k,hid=own(id)!==seat&&!openCard(P,id);on[hid&&map[id]!=null?map[id]:id]=P.x.on[k].slice()}
  P.x.on=on;
  const take=a=>a.forEach((n,i)=>slots.push([a,i]));
  take(c.pile);c.fl.forEach(take);c.own.forEach((a,s)=>{if(s!==seat)take(a)});for(const k in on)if(own(+k)!==seat&&!openCard(P,+k))take(on[k]);
  const pool=sh(slots.map(([a,i])=>a[i]).sort((x,y)=>x-y));slots.forEach(([a,i],n)=>{a[i]=pool[n]})}
function charmCheck(Gx){const c=Gx.x.ch,all=c.pile.concat(c.used,...c.fl,...c.own,...Object.values(Gx.x.on||{})).sort((a,b)=>a-b),E=[];
  if(all.join()!==Array.from({length:20},(_,i)=>i+1).join())E.push('charms: '+all.join());
  for(const k in Gx.x.on||{}){if(Gx.x.on[k].length>2)E.push('more than 2 charms on '+k);if(!Gx.reg.some(R=>R.up.includes(+k)||R.down.includes(+k)))E.push('charm on a card outside the Regions: '+k)}
  return E}

function init(){const I=TB.internal;
  I.PICKH.visit=(seat,opt,d)=>{
    if(opt.k==='reward'){I.now('locReward',Object.assign({},d,{plain:true}));return}
    if(opt.k==='ferry'){I.toll(d.l);TB.x.visitFerry(seat);return}
    visit(seat,d.l);
  };
  I.PICKH.market=(seat,opt)=>{const G=I.G,X=G.x;
    const kc=G.road[opt.i];if(!kc)return;
    G.road[opt.i]=0;I.refillRoad(0);G.klimbo.push(kc);
    if(I.KCD(kc).place==='board'){
      const free=[0,1].filter(i=>!X.mk[i]);
      if(free.length)putMk(seat,free[0],kc);
      else I.askPick(seat,'marketSlot','Which card does '+I.kname(kc)+' replace in the Walking Market? A replaced card is discarded.',
        [0,1].map(i=>({k:'m'+i,i,label:'Replace '+I.kname(X.mk[i].kc)})),'marketSlot',{seat,kc});
    }else{I.now('kcBold',{seat,kc,occ:null})}
  };
  I.PICKH.marketSlot=(seat,opt,d)=>{const G=I.G,X=G.x;
    const old=X.mk[opt.i];X.mk[opt.i]=null;
    if(old){G.kdisc.push(old.kc);I.kcLeave(old.o,old.kc);I.lg(I.nm(old.o)+'\'s '+I.kname(old.kc)+' is discarded from the Walking Market.',old.o)}
    putMk(d.seat,opt.i,d.kc);
  };
}

Object.assign(TB.x=TB.x||{},{setup,travel,claim,lying,winter,visit,charmHide,charmMix,charmCheck});
if(TB.internal)init();
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

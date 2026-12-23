// ===================== The Thornbound Throne: first expansion rules (Strange Season) =====================
// The Walking Market. Data in x1-data.js. engine.js calls TB.x only behind G.x&&TB.x; solo.js loc() calls TB.x.lying.
(function(g){const TB=g.TB=g.TB||{};

// the Region after l, going down from the South to the North (Locations 0..5, two per Region, left even, right odd)
const travel=l=>((l>>1)+1)%3*2+(1-(l&1));

// Start places for the parts that are on: chips=shuffle([0..5]); ferry first, then light, then market
function setup(o){const I=TB.internal,G=I.G;
  if(o.beasts){(G.x=G.x||{}).beasts=1;for(const P of G.pl)if(!I.isSim(P.seat)){P.b=-1;P.sup2=[P.seat*100+20]}}
  if(!o.ferry&&!o.light&&!o.market)return;
  const chips=[0,1,2,3,4,5];I.shuffle(chips);
  G.x=G.x||{};const X=G.x;X.at=X.at||{};for(const p of ['ferry','light','market'])if(o[p])X[p]=1;
  if(o.ferry)X.at.ferry=chips.shift();
  if(o.light)X.at.light=chips.shift();
  if(o.ferry)TB.x.ferrySetup();
  if(o.light)TB.x.lightSetup();
  if(o.market){X.at.market=chips.shift();X.mkInf=1;X.mk=[null,null];X.mkV=false;X.li=[0,0,0,0,0,0]}
}

// Influence lying on Location l goes to the first player who claims it
function lying(seat,l){const I=TB.internal,G=I.G,X=G.x;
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
  if(X.crew)TB.x.ferryWinter();
  if(!X.li)return;
  const add=X.mkV?1:2;X.mkInf+=add;
  const from=X.at.market;X.li[from]+=1;X.at.market=travel(from);X.mkV=false;
  I.lg('The Walking Market: '+add+' Influence ('+(add===2?'two':'one')+' on its card), 1 Influence on '+I.locName(from)+'. It moves on to '+I.locName(X.at.market)+'.');
}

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

Object.assign(TB.x=TB.x||{},{setup,travel,claim,lying,winter,visit});
if(TB.internal)init();
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

// ===================== The Sky Ferry and its crew (first expansion, part 'ferry') =====================
// The ship at its Location: a visit takes Influence or Lore and one crew card; the last visit claims it. Data in x1-data.js.
// engine.js calls TB.x only behind G.x&&TB.x; init() registers the questions and the acts. Load x1.js before this file.
(function(g){const TB=g.TB=g.TB||{};

// removes id from the list a; true when it was there
function takeOut(a,id){const i=a.indexOf(id);if(i<0)return false;a.splice(i,1);return true}

// a new Ally of seat from src ({c:i} crew or {f,k}); ids seat*100+k for k from 21 on, never reused
function ally(seat,src){const I=TB.internal,G=I.G,X=G.x;
  X.nk=X.nk||{};const k=X.nk[seat]||21;X.nk[seat]=k+1;const id=seat*100+k;
  (G.al=G.al||{})[id]=src;return id;
}

// the crew deck: four cards, one leaves the game unseen
function ferrySetup(){const I=TB.internal,G=I.G;
  G.x=G.x||{};const X=G.x;
  X.crew=I.shuffle([0,1,2,3]);X.crew.shift();
  X.ship=-1;X.shipR=-1;X.shipU=false;
}

// true while the ferry lies at Location l and nobody has claimed it
function ferryAt(l){const X=TB.internal.G.x;return !!X&&!!X.at&&X.at.ferry===l&&X.ship===-1}

// the ship is claimed: its owner, and nobody can visit it any more
function claimFerry(seat){const I=TB.internal,G=I.G,X=G.x;
  X.ship=seat;if(X.at)X.at.ferry=-1;
  I.lg(I.nm(seat)+' takes the Sky Ferry.',seat);
}

// after the crew pick: the visit ends with a claim only when no crew is left
function ferryTacOrClaim(seat){const I=TB.internal,G=I.G,P=G.pl[seat];
  const opts=[];
  P.tac.forEach((t,i)=>{if(t.ex&&!t.burn){const def=TB.DATA.TACTICS[P.fac]&&TB.DATA.TACTICS[P.fac][i];opts.push({k:'t'+i,i,label:'Ready '+(def?def.nm:'Tactic')})}});
  if(!opts.length)return claimFerry(seat);
  opts.push({k:'none',label:'Ready none'});
  I.askPick(seat,'ferryTac','The Sky Ferry: ready one of your used Tactics, or none.',opts,'ferryTac',{seat});
}

// Visit: 1 Influence or 1 Lore, then one crew card while any is left
function visitFerry(seat){const I=TB.internal;
  I.askPick(seat,'ferryGift','The Sky Ferry: take 1 Influence or 1 Lore.',
    [{k:'inf',label:'Take 1 Influence'},{k:'lore',label:'Take 1 Lore'}],'ferryGift',{seat});
}

// The claimed Ferry is a Supporter: supOn, dropSupp (to the Lost Pile) and shiftSupp (to another Region, -1 = the board) in engine.js count it, always last.
// the Ferry's Supporter strength: 3 on its Region until it is tallied
function shipStr(seat,r){const X=TB.internal.G.x;return X&&X.ship===seat&&X.shipR===r&&!X.shipU?3:0}

// the Region r was tallied: the ship has counted there
function shipTally(r){const X=TB.internal.G.x;if(X&&X.shipR===r)X.shipU=true}

// Winter: an unclaimed ferry travels on; a claimed one comes home
function ferryWinter(){const I=TB.internal,G=I.G,X=G.x;
  if(!X||X.ship===undefined)return;
  if(X.ship===-1){
    if(!X.at||typeof X.at.ferry!=='number'||X.at.ferry<0)return;
    const from=X.at.ferry;X.at.ferry=TB.x.travel(from);
    I.lg('The Sky Ferry moves on to '+I.locName(X.at.ferry)+'.');
  }else{X.shipR=-1;X.shipU=false}
}

// Rivet's Flank: any own Active cards and own Supporters of Region from may go to Region to
function rivet(seat,from,to){const I=TB.internal,G=I.G,P=G.pl[seat];
  const items=[];
  for(const id of G.reg[from].up)if(I.own(id)===seat)items.push({v:id,label:I.cname(id)});
  for(let k=1;k<=P.supp.r[from];k++)items.push({v:'s'+k,label:'Supporter '+k});
  if(G.x.ship===seat&&G.x.shipR===from)items.push({v:'y',label:'The Sky Ferry'});
  if(!items.length)return;
  I.askSel(seat,'rivet','Rivet: send any of your Supporters and Active cards along.',items,'rivet',{from,to},{min:0});
}

// the Captain Ostra of seat (Active or in a Council), or -1
function ostraOf(seat){const I=TB.internal,G=I.G;
  for(let r=0;r<3;r++)for(const id of G.reg[r].up)if(I.own(id)===seat&&I.eff(id).fx.has('ostra'))return id;
  for(const c of ['relics','secrets','oaths'])for(const id of G.council[c])if(I.own(id)===seat&&I.eff(id).fx.has('ostra'))return id;
  return -1;
}

// the cards in dead would be Eliminated: the player may discard Ostra instead; the answer goes on to h
function ostraAsk(seat,dead,h){const I=TB.internal;
  const ost=ostraOf(seat);
  if(!dead.length||ost<0){I.now(h,{seat,saved:[]});return}
  I.askYN(seat,'ostra','Discard Captain Ostra instead of losing '+dead.length+' cards?','Discard Captain Ostra','Lose the cards','ostra',{seat,dead,ost,h});
}

function init(){const I=TB.internal;
  I.PICKH.ferryGift=(seat,opt)=>{
    if(opt.k==='inf')I.gainInf(seat,1,'the Sky Ferry');else I.gainLore(seat,1,'the Sky Ferry');
    const X=I.G.x;
    if(X.crew.length)I.askPick(seat,'crew','The Sky Ferry: take one of its crew.',
      X.crew.map(c=>({k:'c'+c,c,label:TB.X1.CREW[c].nm+' ('+TB.X1.CREW[c].s+'): '+TB.X1.CREW[c].txt})),'crew',{seat});
    else ferryTacOrClaim(seat);
  };
  I.PICKH.crew=(seat,opt)=>{const G=I.G,X=G.x,P=G.pl[seat];
    takeOut(X.crew,opt.c);
    const id=ally(seat,{c:opt.c});
    if(P.hand.length<P.hs)P.hand.push(id);else P.deck.unshift(id);
    I.lg(I.nm(seat)+' takes '+TB.X1.CREW[opt.c].nm+' from the Sky Ferry.',seat);
  };
  I.PICKH.ferryTac=(seat,opt)=>{const P=I.G.pl[seat];
    if(typeof opt.i==='number'&&P.tac[opt.i])P.tac[opt.i].ex=false;
    claimFerry(seat);
  };

  // Spring: the owner sends the ship to a Region, once
  I.act('ferry','spring',seat=>{const X=I.G.x;
    if(!X||X.ship!==seat||X.shipR!==-1)return[];
    return [0,1,2].map(r=>({id:'r'+r,p:{r},label:'Send the Sky Ferry to '+I.regionName(r)}));
  },(seat,p)=>{const X=I.G.x;X.shipR=p.r;I.lg(I.nm(seat)+' sends the Sky Ferry to '+I.regionName(p.r)+'.',seat)});

  // Day: Longeye, once a Round per card
  I.act('card:longeye','day',seat=>{const G=I.G,X=G.x,c=G.clash;
    if(!X||!c)return[];const o=[];
    for(const id of c.cards[seat]||[]){
      if(!I.eff(id).fx.has('longeye')||I.usedK(seat,'longeye:'+id))continue;
      o.push({id:'d'+id,p:{card:id,mode:'deadly'},label:'Deadly this Round'});
      for(let r=0;r<3;r++)if(r!==c.r)for(const t of G.reg[r].up)
        o.push({id:'s'+id+'_'+t,p:{card:id,mode:'send',t},label:'Send '+I.cname(t)+' to its owner\'s Discard'});
    }
    return o;
  },(seat,p)=>{const X=I.G.x;
    I.useK(seat,'longeye:'+p.card);
    if(p.mode==='deadly'){const m=I.cm(p.card);m.gc=(m.gc||[]).concat([{n:'deadly',u:'round'}]);I.lg(I.cname(p.card)+' is Deadly this Round.',seat)}
    else{I.lg(I.cname(p.card)+' sends '+I.cname(p.t)+' to its owner\'s Discard.',seat);I.toDisc(p.t)}
    X.noRet=X.noRet||[];X.noRet.push(p.card);
  },true);

  // Autumn: Sister Balm, up to three Discard cards to the deck bottom, once a Round per card
  I.SELH.balm=(seat,vals)=>{const P=I.G.pl[seat];
    for(const id of vals)if(P.disc.includes(id))I.toDeckBottom(id);
    if(vals.length)I.lg(I.nm(seat)+' moves '+vals.length+' cards to the bottom of the deck.',seat);
  };
  I.act('card:balm','autumn',seat=>{const G=I.G,X=G.x,P=G.pl[seat];
    if(!X||!P.disc.length)return[];const o=[];
    for(let r=0;r<3;r++)for(const id of G.reg[r].up)
      if(I.own(id)===seat&&I.eff(id).fx.has('balm')&&!I.usedK(seat,'balm:'+id))
        o.push({id:'b'+id,p:{card:id},label:'Move up to three Discard cards to your deck bottom'});
    return o;
  },(seat,p)=>{const G=I.G,X=G.x,P=G.pl[seat];
    I.useK(seat,'balm:'+p.card);
    X.noRally=X.noRally||[];X.noRally.push(p.card);
    const items=P.disc.map(id=>({v:id,label:I.cname(id)}));
    I.askSel(seat,'balm','Sister Balm: move up to three cards from your Discard to your deck bottom.',items,'balm',{card:p.card},{min:0,max:Math.min(3,items.length)});
  });

  // Rivet's answer: move the chosen cards and Supporters from one Region to the other
  I.SELH.rivet=(seat,vals,ctx)=>{const G=I.G,P=G.pl[seat],from=ctx.from,to=ctx.to;
    let sup=0;
    for(const v of vals){
      if(v==='y'){G.x.shipR=to;continue}
      if(typeof v==='string'){sup++;continue}
      if(v>=0)I.moveActive(v,to);
    }
    if(sup){P.supp.r[from]-=sup;P.supp.r[to]+=sup}
    I.lg(I.nm(seat)+' moves Rivet\'s company to '+I.regionName(to)+'.',seat);
  };

  // Captain Ostra's answer: yes discards it and saves the dead cards; no loses them
  I.PICKH.ostra=(seat,opt,ctx)=>{
    if(opt.yes){I.toDisc(ctx.ost);I.now(ctx.h,{seat,saved:ctx.dead})}
    else I.now(ctx.h,{seat,saved:[]});
  };
}

Object.assign(TB.x=TB.x||{},{ally,ferrySetup,ferryAt,visitFerry,shipStr,shipTally,ferryWinter,ferryRound:()=>{const G=TB.internal.G;if(!G.x)return;G.x.noRet=[];G.x.noRally=[]},rivet,ostraOf,ostraAsk});
if(TB.internal)init();
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

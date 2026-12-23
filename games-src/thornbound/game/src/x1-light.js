// ===================== The Leaning Light and its charms (first expansion, part 'light') =====================
// Three floors of secret charms (Door 1, Stairs 2, Top 3), the visit that must be made, and the charms put on own face-down cards. Data in x1-data.js.
// engine.js calls TB.x only behind G.x&&TB.x; init() registers the questions and the acts. Load x1.js before this file.
(function(g){const TB=g.TB=g.TB||{};

// the charm n (1..20) as printed
const cdata=n=>TB.X1.CHARMS[n-1];
const cnm=n=>cdata(n).nm;
// the charm state of the Light (X.ch), or null when the Light is not in this game
function chOf(){const G=TB.internal.G;return G.x&&G.x.ch||null}
// the charm list of card id (X.on), [] when none
function listOf(id){const X=TB.internal.G.x;return X&&X.on&&X.on[id]||[]}

// one charm from the pile; an empty pile takes the used charms back, shuffled (L4); null when both are empty
function draw(){const I=TB.internal,C=chOf();
  if(!C.pile.length&&C.used.length)C.pile=I.shuffle(C.used.splice(0));
  return C.pile.length?C.pile.shift():null;
}

// every floor up to 1, 2 and 3 charms; a short pile leaves a floor short
function fill(){const C=chOf();if(!C)return;
  for(let f=0;f<3;f++)while(C.fl[f].length<f+1){const n=draw();if(n==null)break;C.fl[f].push(n)}
}

// the Light is set up: shuffled pile of 1..20, floors filled, nothing used
function lightSetup(){const I=TB.internal,G=I.G;G.x=G.x||{};const X=G.x;
  const pile=[];for(let n=1;n<=20;n++)pile.push(n);
  X.ch={pile:I.shuffle(pile),used:[],fl:[[],[],[]],own:G.pl.map(()=>[])};
  X.on={};fill();
}

// true when the Light stands at Location l
function lightAt(l){const X=TB.internal.G.x;return !!(X&&X.at)&&X.at.light===l}

// the charm n goes from card id to the used charms (a charm is used once)
function useCharm(id,n){const I=TB.internal,C=chOf(),X=I.G.x;
  const l=X.on[id]||[];const i=l.indexOf(n);
  if(i>=0){l.splice(i,1);C.used.push(n)}
  if(!l.length)delete X.on[id];
}

// the visit is over, however far he went: the floors are filled, then he moves the Light to another Region
function endVisit(seat){const I=TB.internal,G=I.G;
  fill();
  const opts=[];for(let l=0;l<6;l++)if((l>>1)!==(G.x.at.light>>1))opts.push({k:'l'+l,l,loc:l,label:'Move the Light to '+I.locName(l)+' ('+I.regionName(l>>1)+')'});
  I.askPick(seat,'lightMove','Move the Leaning Light to a Location in another Region.',opts,'lightMove',{seat});
}

// the rival who gets a charm: the solo opponent never does; with no rival the charm goes to the used charms
function giveCharm(seat,n){const I=TB.internal,G=I.G,C=chOf();
  const rivals=G.order.filter(s=>s!==seat&&!I.isSim(s));
  if(!rivals.length){offStairs(n);C.used.push(n);top(seat);return}
  if(rivals.length===1){offStairs(n);C.own[rivals[0]].push(n);I.lg(I.nm(rivals[0])+' gets the other charm.',seat);top(seat);return}
  I.askPick(seat,'lightGive','Give the other charm, '+cnm(n)+', to a rival.',
    rivals.map(s=>({k:'r'+s,s,label:'Give it to '+I.nm(s)})),'lightGive',{seat,n});
}

// the charm n leaves floor 1 (it lies there until somebody has it)
function offStairs(n){const f=chOf().fl[1],i=f.indexOf(n);if(i>=0)f.splice(i,1)}

// the stairs: the two charms of floor 1, he keeps one and gives the other
function stairs(seat){const I=TB.internal,C=chOf();
  const two=C.fl[1].slice(0,2);
  if(two.length===2){
    I.askPick(seat,'lightKeep','Keep one of the two charms. The other goes to a rival.',
      two.map((n,i)=>({k:'k'+i,i,label:'Keep '+cnm(n)+': '+cdata(n).txt})),'lightKeep',{seat,two});
    return;
  }
  if(two.length===1){offStairs(two[0]);C.own[seat].push(two[0]);I.lg(I.nm(seat)+' takes one more charm.',seat)}
  top(seat);
}

// the top: pay 1 Lore for the three charms of floor 2, then discard two of his charms
function top(seat){const I=TB.internal,P=I.G.pl[seat];
  if(P.lore>=1)I.askYN(seat,'lightTop','Pay 1 Lore and climb to the top?','Pay 1 Lore and climb','Stay on the stairs','lightTop',{seat});
  else endVisit(seat);
}

// Visit (must): the charm of floor 0, then the stairs and the top if he goes on
function visitLight(seat){const I=TB.internal,C=chOf();if(!C)return;
  const c=C.fl[0].shift();
  if(c!=null){C.own[seat].push(c);I.lg(I.nm(seat)+' visits the Leaning Light and takes a charm.',seat)}
  I.askYN(seat,'lightUp','Climb the stairs?','Climb the stairs','Stay by the door','lightUp',{seat});
}

// a charm of Active card id with number n
function onCard(id,n){const I=TB.internal;return I.regOf(id)>=0&&listOf(id).includes(n)}

// the effects of the charms on an Active card, or null (no charms, or not Active)
function charmEff(id){const I=TB.internal;
  const list=listOf(id);if(!list.length||I.regOf(id)<0)return null;
  const e={s:0,cm:[],inv:false};
  for(const n of list)switch(n){
    case 2:e.s+=5;break;
    case 7:e.s+=10;break;
    case 8:e.cm.push({n:'flank'});break;
    case 11:e.cm.push({n:'deadly'});break;
    case 12:e.cm.push({n:'ambush'});break;
    case 15:e.cm.push({n:'rally',x:2});break;
    case 13:e.inv=true;break;
  }
  return e;
}

// a rival of seat has an Active charm 4 (Wax Seal) in the current Clash: no Commands for the others
function charmBlocks(seat){const I=TB.internal,c=I.G.clash;if(!c)return false;
  for(const s of c.parts){if(s===seat)continue;
    for(const id of c.cards[s]||[])if(onCard(id,4))return true}
  return false;
}

// cards just turned up with charm 19 (Lost Whistle): every Supporter of every seat in their Region goes to the Lost Pile
function charmReveal(ids){const I=TB.internal,G=I.G;
  const regs=[];
  for(const id of ids){if(!onCard(id,19))continue;const r=I.regOf(id);if(r>=0&&!regs.includes(r))regs.push(r)}
  for(const r of regs){let n=0;
    for(const P of G.pl){const k=P.supp.r[r];if(k){n+=k;P.supp.l+=k;P.supp.r[r]=0}}
    if(G.x.shipR===r){n++;G.x.shipR=-1}   // the claimed Ferry is a Supporter too; it comes home in Winter anyway
    if(n)I.lg('The Lost Whistle: '+n+' Supporter'+(n>1?'s':'')+' in '+I.regionName(r)+' go to the Lost Pile.');
  }
}

// Region r is decided, winner is a seat or -1: the winner's charms, then the burns, then the tidy
function charmDone(r,winner){const I=TB.internal,G=I.G,C=chOf();if(!C)return;
  const alive=id=>G.reg[r].up.includes(id);
  if(winner>=0&&!I.isSim(winner)){
    for(const id of G.reg[r].up.slice()){
      if(I.own(id)!==winner)continue;
      for(const n of listOf(id).slice()){
        if(!alive(id))break;
        switch(n){
          case 1:I.gainInf(winner,1,'Lucky Penny');I.gainLore(winner,1,'Lucky Penny');break;
          case 14:I.gainInf(winner,2,'Golden Farewell');I.gainLore(winner,2,'Golden Farewell');I.toBurn(id);break;
          case 17:I.setHS(winner,G.pl[winner].hs+1);break;
          case 9:I.now('lightNow',{seat:winner});break;
          case 10:I.now('charmCouncils',{seat:winner});break;
          case 16:I.now('charmPlace',{seat:winner,r});break;
        }
      }
    }
  }
  // Black Thorn and Giant's Tooth: burned after the Clash, for everybody
  for(const id of G.reg[r].up.slice()){
    if(!alive(id))continue;
    if(onCard(id,7)||onCard(id,11))I.toBurn(id);
  }
  charmTidy();
}

// Winter: the charms leave every card, also one that stays Active
function charmWinter(){const X=TB.internal.G.x;for(const k in X.on)X.ch.used.push(...X.on[k]);X.on={}}

// the charms on cards that are no longer on the map go to the used charms
function charmTidy(){const I=TB.internal,G=I.G,C=chOf();if(!C)return;
  const X=G.x;if(!X.on)return;
  const on=new Set();
  for(let r=0;r<3;r++){for(const id of G.reg[r].down)on.add(id);for(const id of G.reg[r].up)on.add(id)}
  for(const k of Object.keys(X.on)){
    if(on.has(+k))continue;
    C.used.push(...X.on[k]);delete X.on[k];
  }
}

function init(){const I=TB.internal;
  // the questions of the visit
  I.PICKH.lightUp=(seat,opt)=>{if(opt.yes)stairs(seat);else endVisit(seat)};
  I.PICKH.lightKeep=(seat,opt,ctx)=>{const C=chOf();
    const keep=ctx.two[opt.i],give=ctx.two[1-opt.i];
    offStairs(keep);C.own[seat].push(keep);I.lg(I.nm(seat)+' climbs the stairs and keeps one of two charms.',seat);
    giveCharm(seat,give);
  };
  I.PICKH.lightGive=(seat,opt,ctx)=>{const C=chOf();
    offStairs(ctx.n);C.own[opt.s].push(ctx.n);I.lg(I.nm(opt.s)+' gets the other charm.',seat);
    top(seat);
  };
  I.PICKH.lightTop=(seat,opt)=>{const G=I.G,C=chOf(),P=G.pl[seat];
    if(!opt.yes){endVisit(seat);return}
    P.lore-=1;I.lg(I.nm(seat)+' pays 1 Lore and climbs to the top of the Leaning Light.',seat);
    C.own[seat].push(...C.fl[2].splice(0));
    const k=Math.min(2,C.own[seat].length);
    if(k>0)I.askSel(seat,'lightDrop','Leaning Light: discard two of your charms.',
      C.own[seat].map(n=>({v:'ch'+n,label:cnm(n)+': '+cdata(n).txt})),'lightDrop'  /* a word, not a number: numbers are card ids */,{seat},{min:k,max:k});
    else endVisit(seat);
  };
  I.SELH.lightDrop=(seat,vals)=>{const C=chOf();vals=vals.map(v=>+String(v).replace('ch',''));
    for(const n of vals){const i=C.own[seat].indexOf(n);if(i>=0)C.own[seat].splice(i,1);C.used.push(n)}
    if(vals.length)I.lg(I.nm(seat)+' discards '+vals.length+' charm'+(vals.length>1?'s':'')+'.',seat);
    endVisit(seat);
  };
  I.PICKH.lightMove=(seat,opt)=>{const X=I.G.x;
    X.at.light=opt.l;I.lg('The Leaning Light moves to '+I.locName(opt.l)+'.',seat);
  };
  // a Light visit or a charm place queued by charmDone
  if(!I.AG.lightVisit)I.AG.lightVisit=d=>visitLight(d.seat);
  I.AG.lightNow=d=>I.askYN(d.seat,'lightNow','Lamp Key: visit the Leaning Light now?','Visit it','No','lightNow',d);
  I.PICKH.lightNow=(seat,opt)=>{if(opt.yes)visitLight(seat)};
  // Whispered Names: both Councils work once more, as in Autumn, without using up their Autumn action
  I.AG.charmCouncils=d=>{const s=d.seat,a=I.cvotes(s,'secrets'),v=I.cvotes(s,'oaths');
    if(a>0)I.now('secPlace',{seat:s,n:a});
    if(v>0){const strict=I.G.order.every(o=>o===s||I.cvotes(o,'oaths')<v);I.moveSupporters(s,v+(strict?1:0))}};
  I.AG.charmPlace=d=>{const l=[2*d.r,2*d.r+1];
    I.askPick(d.seat,'charmPlace','Second Key: claim one more Location Reward here.',
      l.map(x=>({k:'l'+x,l:x,loc:x,label:'Claim the Reward of '+I.locName(x)})),'charmPlace',{seat:d.seat});
  };
  I.PICKH.charmPlace=(seat,opt)=>{I.now('locReward',{seat,l:opt.l,noInf:false})};

  // Spring: any charms face-down onto own face-down cards, at most two on a card
  I.act('charm','spring',seat=>{const G=I.G,C=chOf();if(!C)return[];const o=[];
    const ns=[...new Set(C.own[seat])];
    const cards=[];
    for(let r=0;r<3;r++)for(const id of G.reg[r].down)if(I.own(id)===seat&&listOf(id).length<2)cards.push({id,r});
    for(const n of ns)for(const c of cards)o.push({id:'c'+n+'_'+c.id,p:{n,id:c.id},label:'Put '+cnm(n)+' on '+I.cname(c.id)+' in '+I.regionName(c.r)});
    return o;
  },(seat,p)=>{const G=I.G,C=chOf();
    const i=C.own[seat].indexOf(p.n);if(i>=0)C.own[seat].splice(i,1);
    (G.x.on[p.id]=G.x.on[p.id]||[]).push(p.n);
    I.lg(I.nm(seat)+' puts a charm on a face-down card.',seat);
  });

  // Day: Grave Lantern (3) swaps the card with an own card of the Lost Pile, in the Clash
  I.act('charm:3','day',seat=>{const G=I.G,C=chOf(),c=G.clash;if(!C||!c)return[];const o=[];
    for(const id of c.cards[seat]||[])if(onCard(id,3))
      for(const l of G.lost)if(I.own(l)===seat)o.push({id:'x'+id+'_'+l,p:{card:id,lost:l},label:'Swap '+I.cname(id)+' with '+I.cname(l)+' from the Lost Pile'});
    return o;
  },(seat,p)=>{const G=I.G,c=G.clash,up=G.reg[c.r].up,idx=up.indexOf(p.card);
    useCharm(p.card,3);
    I.detach(p.lost);
    I.toLost(p.card);
    up.splice(idx,0,p.lost);c.cards[seat].push(p.lost);
    I.lg(I.nm(seat)+' swaps '+I.cname(p.card)+' for '+I.cname(p.lost)+' from the Lost Pile.',seat);
  });

  // Day: Two-faced Coin (20) swaps the card with a card of the hand, in the Clash
  I.act('charm:20','day',seat=>{const G=I.G,C=chOf(),c=G.clash;if(!C||!c)return[];const o=[];
    for(const id of c.cards[seat]||[])if(onCard(id,20))
      for(const h of G.pl[seat].hand)o.push({id:'y'+id+'_'+h,p:{card:id,hand:h},label:'Swap '+I.cname(id)+' with '+I.cname(h)+' from your hand'});
    return o;
  },(seat,p)=>{const G=I.G,c=G.clash,up=G.reg[c.r].up,idx=up.indexOf(p.card);
    useCharm(p.card,20);
    I.detach(p.hand);
    I.toHand(seat,p.card);
    up.splice(idx,0,p.hand);c.cards[seat].push(p.hand);
    I.lg(I.nm(seat)+' swaps '+I.cname(p.card)+' for '+I.cname(p.hand)+' from the hand.',seat);
  });

  // Day: Strong Wind (5) discards all cards of the Clash with Strength 3 or less
  I.act('charm:5','day',seat=>{const G=I.G,C=chOf(),c=G.clash;if(!C||!c)return[];const o=[];
    for(const id of c.cards[seat]||[])if(onCard(id,5)&&!I.usedK(seat,'charm5:'+id))o.push({id:'w'+id,p:{card:id},label:'Discard all cards here with Strength 3 or less'});
    return o;
  },(seat,p)=>{const G=I.G,c=G.clash;
    I.useK(seat,'charm5:'+p.card);
    const list=[];
    for(const s in c.cards)for(const id of c.cards[s]||[])if(I.strOf(id)<=3)list.push(id);
    for(const id of list)I.toDisc(id);
    I.lg('Strong Wind: '+list.length+' card'+(list.length===1?'':'s')+' with Strength 3 or less are discarded.',seat);
  });

  // Autumn: Honey Drop (18) puts 1 Influence token on the card
  I.act('charm:18','autumn',seat=>{const G=I.G,C=chOf();if(!C)return[];const o=[];
    for(let r=0;r<3;r++)for(const id of G.reg[r].up)if(I.own(id)===seat&&onCard(id,18)&&!I.usedK(seat,'charm18:'+id))
      o.push({id:'t'+id,p:{card:id},label:'Place 1 Influence token on '+I.cname(id)});
    return o;
  },(seat,p)=>{
    const m=I.cm(p.card);m.tok=(m.tok||0)+1;
    I.useK(seat,'charm18:'+p.card);
    I.lg(I.nm(seat)+' places 1 Influence token on '+I.cname(p.card)+'.',seat);
  });

  // Autumn: Folded Letter (6) is Journey or Govern with the card; the charm is used
  I.act('charm:6','autumn',seat=>{const G=I.G,C=chOf();if(!C)return[];const o=[];
    for(let r=0;r<3;r++)for(const id of G.reg[r].up){
      if(I.own(id)!==seat||!onCard(id,6))continue;
      const e=I.eff(id);
      if(e.l>0)o.push({id:'j'+id,p:{card:id},label:'Journey with '+I.cname(id)});
      if(e.v>0)for(const c of TB.DATA.COUNCILS)o.push({id:'g'+id+c,p:{card:id,c},label:'Govern '+I.cname(id)+' into the '+I.councilName(c)});
    }
    return o;
  },(seat,p)=>{
    useCharm(p.card,6);
    if(p.c)I.toCouncil(seat,p.card,p.c);else I.doJourney(seat,p.card);
  });
}

Object.assign(TB.x=TB.x||{},{lightSetup,fill,lightAt,visitLight,charmTidy,onCard,charmWinter,charmEff,charmBlocks,charmReveal,charmDone});
if(TB.internal)init();
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

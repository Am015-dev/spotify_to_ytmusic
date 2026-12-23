// ===================== The strange Kingdom Cards 52..66 (first expansion, part 'strange') =====================
// Data in x1-data.js (TB.X1.KC). engine.js calls these behind G.x.out; init() registers the questions and the actions. Load x1.js and x1-ferry.js (Allies) before this file.
(function(g){const TB=g.TB=g.TB||{};
const rm=(a,v)=>{const i=a.indexOf(v);if(i<0)return false;a.splice(i,1);return true};
const CO=['relics','secrets','oaths'];

// 30 cards: n strange ones and 30-n of the known 51; X.out = what stays in the box
function strangeDeck(n){const I=TB.internal,G=I.G;n=Math.max(1,Math.min(15,n|0));
  const A=I.shuffle(Array.from({length:15},(_,i)=>52+i)),B=I.shuffle(Array.from({length:51},(_,i)=>1+i));
  G.x.out=A.slice(n).concat(B.slice(30-n)).sort((a,b)=>a-b);return I.shuffle(A.slice(0,n).concat(B.slice(0,30-n)))}

// cards that never lie on a board space; bid may be null (Walking Market)
function kcBoldX(seat,kc,bid){const I=TB.internal,G=I.G,P=G.pl[seat],off=()=>rm(G.klimbo,kc);
  if(bid!=null){if(kc===53||kc===56)I.toBurn(bid);else I.toDisc(bid);I.lg(I.nm(seat)+'\'s bidding card '+I.cname(bid)+(kc===53||kc===56?' is burned.':' goes to the Discard Pile.'),seat)}
  if(kc===53){off();G.kdisc.push(53);I.setHS(seat,P.hs+2);I.lg('Parting Gift: the Hand Size of '+I.nm(seat)+' is '+P.hs+' now.',seat,'big');return true}
  if(kc===56){off();G.kdisc.push(56);I.gainInf(seat,Math.max(0,7-G.round),'Sun Cellar');return true}
  if(kc===57){off();P.sup.push(57);P.gd=P.gd||[];I.lg(I.nm(seat)+' plants the Cloud Garden in their Supply.',seat);return true}
  if(kc===54)return I.askPick(seat,'placeLoc','Place the Gold Caravan on a Location.',[0,1,2,3,4,5].map(l=>({k:'l'+l,loc:l,label:I.locName(l)+' ('+I.regionName(l>>1)+')'})),'placeLoc',{seat,kc});
  if(kc===65)return I.askPick(seat,'placeRegion','Place Black Noon on a Region.',[0,1,2].map(r=>({k:'r'+r,r,label:I.regionName(r)})),'placeRegion',{seat,kc});
  return false}

// 54: every claim of its Location pays; its owner's claim also moves it on
function caravan(seat,l){const I=TB.internal,G=I.G,e=G.loc[l].kc.find(k=>k.n===54);if(!e)return;
  if(e.o!==seat){I.gainInf(seat,1,'Gold Caravan');return}
  I.gainInf(seat,2,'Gold Caravan');const to=TB.x.travel(l);rm(G.loc[l].kc,e);G.loc[to].kc.push(e);I.lg('The Gold Caravan moves on to '+I.locName(to)+'.',seat)}

function strangeWinter(){const I=TB.internal,G=I.G;
  for(const s of G.order){if(I.isSim(s))continue;const P=G.pl[s];
    if(I.holds(s,55)){const L=G.lost.filter(id=>I.own(id)===s);if(L.length){for(const id of L)I.toBurn(id);I.lg('Dark Bargain burns '+L.length+' Lost card'+(L.length>1?'s':'')+' of '+I.nm(s)+'.',s);I.gainLore(s,2,'Dark Bargain')}
      else{I.lg('Dark Bargain finds no Lost card and is discarded.',s);I.dropKC(s,I.slotOf(s,55),'hand','kdisc')}}
    if(I.holds(s,62)){let n=0;for(let r=0;r<3;r++){n+=P.supp.r[r]+P.supp.x[r];P.supp.r[r]=P.supp.x[r]=0}const y=G.x.ship===s&&G.x.shipR>=0;if(y){G.x.ship=-2;G.x.shipR=-1;I.lg('The Long Worm eats the Sky Ferry too.',s,'warn')}if(n){P.supp.u=(P.supp.u||0)+n;I.lg('The Long Worm eats '+n+' Supporter'+(n>1?'s':'')+' of '+I.nm(s)+'. They are gone for good.',s,'warn')}}}
  for(const R of G.reg){const e=R.kc.find(k=>k.n===65);if(e){rm(R.kc,e);G.kdisc.push(65);I.lg('Black Noon is over. The card is discarded.')}}}

function strangeEnd(){const I=TB.internal;for(const s of I.G.order)if(I.holds(s,52))I.gainInf(s,3,'The Lost Crown')}
const strangeTie=(a,b)=>TB.internal.holds(a,52)?-1:TB.internal.holds(b,52)?1:0;
// 62: +5 in the first Clash of the Region where the holder's Herald (or creature) stands
function worm(seat,r){const I=TB.internal,G=I.G;return I.holds(seat,62)&&!!G.clash&&!!G.clash.first&&I.pieces(seat).some(p=>(p.l>>1)===r)?5:0}
// 65: the Location Rewards of its Region are blank until Autumn
const dark=l=>{const G=TB.internal.G;return !['autumn','winter'].includes(G.phase)&&G.reg[l>>1].kc.some(k=>k.n===65)};

// 60: Site cards of rivals that can be bought; a bought one becomes an Ally in the hand, a headquarters goes to the Supply
function rivalSites(seat){const I=TB.internal,G=I.G;return G.order.filter(s=>s!==seat&&!I.isSim(s)).flatMap(s=>G.pl[s].site)}
function buyRival(seat,id){const I=TB.internal,G=I.G,P=G.pl[seat],from=I.own(id),n=I.cname(id);P.lore-=I.cdef(id).lc;const a=owned(id,seat);if(I.cdef(a).kind==='hq'){P.hq.push(a);if(I.cdef(a).id==='gth_hq')P.gate=3}else I.toHand(seat,a);
  I.lg(I.nm(seat)+' buys '+n+' from the Site of Power of '+I.nm(from)+' (Tether Stone).',seat,'big');if(I.cdef(a).fx.includes('acqGovern3'))I.now('acqGovern',{seat,id:a,i:0})}
// what The Still may take: a rival's creature stays with its faction (it goes home in Winter)
const stillList=s=>{const I=TB.internal;return I.G.lost.filter(id=>I.own(id)===s||I.isSim(I.own(id))||id%100!==20)};
const gone=id=>{const X=TB.internal.G.x;(X.gone=X.gone||[]).push(id)};
// the card id now belongs to `to`: an own card keeps its number, any other becomes an Ally (its old number leaves the game)
function owned(id,to){const I=TB.internal,G=I.G,was=I.own(id);I.detach(id);if(was===to)return id;
  const src=(G.al&&G.al[id])||(I.isSim(was)?{b:id%100}:{f:G.pl[was].fac,k:id%100});if(G.al&&G.al[id])delete G.al[id];else gone(id);
  if(src.f===G.pl[to].fac){const own=to*100+src.k;rm(G.x.gone,own);return own}return TB.x.ally(to,src)}

function init(){const I=TB.internal,has=(s,n)=>!!(I.G.x&&I.G.x.out)&&I.holds(s,n);
  I.act('kc58','spring',s=>has(s,58)?[{label:'Too Much of Everything: every gain of Influence is doubled this Round, but no Herald Rewards'}]:[],
    s=>{I.G.rm.plenty=true;I.dropKC(s,I.slotOf(s,58),'hand','kdisc');I.lg('Too Much of Everything: this Round there are no Herald Rewards, and every other Influence gain is doubled.',s,'big')});
  I.act('kc64','spring',s=>has(s,64)&&!I.usedK(s,'kc64')?[{label:'True Arrows: Invulnerable counts for nobody this Round'}]:[],
    s=>{I.useK(s,'kc64');I.G.rm.arrows=true;I.lg('True Arrows: this Round nobody is Invulnerable.',s,'big')});
  // 59: move pieces between Councils, as many as the holder likes
  const pieces=()=>{const G=I.G,o=[];for(const c of CO){for(const id of G.council[c])o.push({k:'c'+id,c,id,label:I.cname(id)+' ('+I.nm(I.own(id))+') in the '+I.councilName(c)});
      G.pl.forEach((P,s)=>(G.cmk[c][s]||[]).forEach((n,i)=>{if(n>0)o.push({k:'m'+c+s+'_'+i,c,s,i,label:'A marker of '+I.nm(s)+' in the '+I.councilName(c)})}));
      if(G.sim&&G.sim.co[c]>0)o.push({k:'t'+c,c,tok:1,label:'A token of '+I.nm(G.sim.s)+' in the '+I.councilName(c)})}return o};
  I.act('kc59','spring',s=>has(s,59)&&!I.usedK(s,'kc59')&&pieces().length?[{label:'Upside-down Court: move pieces between the Councils'}]:[],s=>{I.useK(s,'kc59');I.now('court',{seat:s})});
  I.AG.court=d=>{const o=pieces();if(o.length)I.askPick(d.seat,'court','Upside-down Court: which piece moves?',o.concat([{k:'done',done:1,label:'Done'}]),'court',d)};
  I.PICKH.court=(s,opt,d)=>{if(opt.done)return;I.askPick(s,'courtTo','Where does it go?',CO.filter(c=>c!==opt.c).map(c=>({k:'to_'+c,c,label:I.councilName(c)})),'courtTo',{seat:s,p:opt,n:d.n})};
  I.PICKH.courtTo=(s,opt,d)=>{const G=I.G,p=d.p;
    if(p.id!=null){rm(G.council[p.c],p.id);G.council[opt.c].push(p.id)}else if(p.tok){G.sim.co[p.c]--;G.sim.co[opt.c]++}else{G.cmk[p.c][p.s][p.i]--;G.cmk[opt.c][p.s][p.i]++}
    I.lg(I.nm(s)+' moves '+(p.id!=null?I.cname(p.id):p.tok?'a token':'a marker')+' from the '+I.councilName(p.c)+' to the '+I.councilName(opt.c)+'.',s);I.now('court',{seat:s,n:(d.n||0)+1})};
  // 61: any card of the Lost Pile
  I.act('kc61','autumn',s=>has(s,61)&&!I.usedK(s,'kc61')&&stillList(s).length?[{label:'The Still: take any card of the Lost Pile into your hand'}]:[],
    s=>{I.useK(s,'kc61');I.askPick(s,'still','The Still: which Lost card becomes yours?',stillList(s).map(id=>({k:'c'+id,id,label:I.cname(id)+' ('+I.cdef(id).s+')'+(I.own(id)!==s?' of '+I.nm(I.own(id)):'')})),'still',{})});
  I.PICKH.still=(s,opt)=>{const n=I.cname(opt.id);I.toHand(s,owned(opt.id,s));I.lg(I.nm(s)+' distils '+n+' from the Lost Pile.',s,'big')};
  // 65: the owner's claim in Autumn
  I.act('kc65a','autumn',s=>{const G=I.G;if(!G.x||!G.x.out||I.usedK(s,'kc65a'))return[];const o=[];G.reg.forEach((R,r)=>{if(R.kc.some(k=>k.n===65&&k.o===s))for(const l of [2*r,2*r+1])o.push({id:'l'+l,p:{l},label:'Black Noon: claim '+I.locName(l)})});return o},
    (s,p)=>{I.useK(s,'kc65a');I.now('locReward',{seat:s,l:p.l,noInf:false,dark:true})});
  // 66: buy a used Tactic from a rival
  I.act('kc66','autumn',s=>{const G=I.G,P=G.pl[s];if(!has(s,66)||I.usedK(s,'kc66')||P.inf<1||P.lore<1)return[];const o=[];
      for(const q of I.foes(s))if(!I.isSim(q))G.pl[q].tac.forEach((t,i)=>{if(t.ex&&!t.burn&&!t.gone)o.push({id:q+'t'+i,p:{q,i},label:'Velvet Room: pay '+I.nm(q)+' 1 Influence and 1 Lore for '+I.tacs(q)[i].nm})});return o},
    (s,p)=>{const G=I.G,P=G.pl[s],Q=G.pl[p.q],t=Q.tac[p.i],def=I.tacs(p.q)[p.i],f=t.f||Q.fac,i=t.f?t.i:p.i;I.useK(s,'kc66');P.inf--;P.lore--;Q.inf++;Q.lore++;I.now('siteBuy',{seat:p.q});
      Q.tac[p.i]={gone:true,f:t.f,i:t.i,ex:true,burn:true,mk:0};P.tac.push({ex:false,burn:false,mk:def.mk,f,i});I.lg(I.nm(s)+' pays '+I.nm(p.q)+' 1 Influence and 1 Lore and takes '+def.nm+', ready to use.',s,'big')});
}
Object.assign(TB.x=TB.x||{},{strangeDeck,kcBoldX,caravan,strangeWinter,strangeEnd,strangeTie,rivalSites,buyRival,gone,worm,dark});
if(TB.internal)init();
if(typeof module!=='undefined')module.exports=TB;
})(typeof globalThis!=='undefined'?globalThis:this);

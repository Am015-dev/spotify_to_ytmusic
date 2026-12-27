// ===================== The Long Table (first expansion, part 'table') =====================
// Three or four players speak in turn, trade and make alliances before the Heralds. Data in x1-data.js.
// engine.js calls TB.x only behind G.x&&TB.x; init() registers the questions and the agenda step. Load x1.js before this file.
(function(g){const TB=g.TB=g.TB||{};

// removes v from the list a; true when it was there
function rm(a,v){const i=a.indexOf(v);if(i<0)return false;a.splice(i,1);return true}

const tacName=(P,i)=>TB.internal.tacs(P.seat)[i].nm;
// a card changes its owner: another faction's card becomes an Ally of `to`, a card that comes home gets its own number back; returns the new id
function pass(id,to){const I=TB.internal,G=I.G,X=G.x,was=I.own(id);
  I.detach(id);const src=(G.al&&G.al[id])||{f:G.pl[was].fac,k:id%100};
  if(G.al&&G.al[id])delete G.al[id];else (X.gone=X.gone||[]).push(id);
  if(src.f&&src.f===G.pl[to].fac){const nid=to*100+src.k;rm(X.gone||[],nid);return nid}
  return TB.x.ally(to,src)}
// Kingdom Cards on the map that belong to seat
function mapKC(seat){const G=TB.internal.G,o=[];for(const A of [G.reg,G.loc])for(const z of A)for(const k of z.kc)if(k.o===seat)o.push(k);return o}

// the deal cards of every seat: two each, the first two own ones without marker
function tableSetup(){const G=TB.internal.G;G.x=G.x||{};const X=G.x;
  X.dc=G.pl.map((P,s)=>[{o:s,m:-1},{o:s,m:-1}]);
  X.al=[];X.pr=[];
}

// a new Long Table: alliances end, their markers come off, everybody speaks twice
function tableRound(){const I=TB.internal,G=I.G,X=G.x;
  X.al=[];X.pr=[];                       // promises were for one Round: kept, the markers go home
  for(const list of X.dc)for(const c of list)c.m=-1;
  I.now('table',{i:0,left:G.pl.map(()=>2)});
}

// true when a and b are allied until the next Long Table
function allied(a,b){const X=TB.internal.G.x;
  return !!X&&(X.al||[]).some(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a));
}

// Influence at the end for the deal cards of seat
function dealScore(seat){const X=TB.internal.G.x;const n=(X.dc[seat]||[]).length;return TB.X1.DEALS[Math.min(4,n)]}

// index of a deal card of seat without marker, -1 when none
function freeDeal(seat){const X=TB.internal.G.x;return X.dc[seat].findIndex(c=>c.m===-1)}

// a seat may offer an alliance when it has a free deal card and some other human seat has one too
function canAlly(seat){const I=TB.internal,G=I.G;
  if(freeDeal(seat)<0)return false;
  return G.pl.some((P,s)=>s!==seat&&!I.isSim(s)&&freeDeal(s)>=0&&!allied(seat,s));
}

// the list of {v,label} of what can change hands; own: the hand cards are the giver's own, else the partner's are hidden
function tradables(seat,own){const I=TB.internal,G=I.G,X=G.x,P=G.pl[seat],L=[];
  for(const n of [1,2,4,8])if(P.inf>=n)L.push({v:'i'+n,label:n+' Influence'});          // several of them add up
  for(const n of [1,2,4])if(P.lore>=n)L.push({v:'l'+n,label:n+' Lore'});
  const H=P.hand.filter(id=>id%100!==20);   // the creature card stays with its faction
  if(own){for(const id of H)L.push({v:'c'+id,label:I.cname(id)+' ('+I.cdef(id).s+')'})}
  else{if(H.length>=1)L.push({v:'h1',label:'1 hand card'});if(H.length>=2)L.push({v:'h2',label:'2 hand cards'})}
  for(const id of P.site)L.push({v:'a'+id,label:I.cname(id)+' (Site, cost '+I.cdef(id).lc+')'});
  P.tac.forEach((t,i)=>{if(!t.gone&&!t.burn)L.push({v:'t'+i,label:tacName(P,i)+(t.ex?' (used)':'')})});
  P.ks.forEach((s,j)=>{if(s)L.push({v:'k'+j,label:I.kname(s.kc)})});
  for(const n of P.sup)L.push({v:'u'+n,label:I.kname(n)});
  for(const k of mapKC(seat))L.push({v:'m'+k.n,label:I.kname(k.n)+' (on the map)'});
  (X.mk||[]).forEach((m,j)=>{if(m&&m.o===seat)L.push({v:'w'+j,label:I.kname(m.kc)+' (on the Market)'})});
  for(let n=1;n<=Math.min(4,P.supp.b);n*=2)L.push({v:'s'+n,label:n+(n>1?' Supporters':' Supporter')});
  P.mk.forEach((n,l)=>{if(n>0)L.push({v:'v'+l,label:'1 Veil marker at '+I.locName(l)})});
  if(G.fav.h===seat)L.push({v:'f',label:'the Kingdom\'s Favour'});
  for(const n of ((X.ch&&X.ch.own&&X.ch.own[seat])||[]))L.push(own?{v:'x'+n,label:'Charm '+TB.X1.CHARMS[n-1].nm}:{v:'y1',label:'1 charm'});
  X.dc[seat].forEach((c,j)=>{if(c.m===-1)L.push({v:'d'+j,label:'a deal card (Influence at the end)'})});
  return L.filter((x,i)=>L.findIndex(y=>y.v===x.v)===i);
}

// Influence, Lore and Supporters chosen in parts add up, never more than the giver has
function normalize(vals,seat){const P=TB.internal.G.pl[seat],out=[],sum={i:0,l:0,s:0},cap={i:P.inf,l:P.lore,s:P.supp.b};
  for(const v of vals){if(v[0] in sum)sum[v[0]]+=+v.slice(1);else out.push(v)}
  for(const p of ['i','l','s'])if(sum[p])out.unshift(p+Math.min(sum[p],cap[p]));
  return out;
}

// the label of v in the list of seat (own or partner side)
function lab(seat,own,v){const n=v.slice(1);if(v[0]==='i')return n+' Influence';if(v[0]==='l')return n+' Lore';if(v[0]==='s')return n+(+n>1?' Supporters':' Supporter');const f=tradables(seat,own).find(x=>x.v===v);return f?f.label:v}

// moves v from one seat to the other; Influence and Lore changes are not gains
function give(from,to,v){const I=TB.internal,G=I.G,X=G.x,A=G.pl[from],B=G.pl[to],k=v[0],n=+v.slice(1);
  if(k==='i'){const m=Math.min(n,A.inf);A.inf-=m;B.inf+=m;I.lg(I.nm(from)+' gives '+m+' Influence to '+I.nm(to)+'.',to);return}
  if(k==='l'){const m=Math.min(n,A.lore);A.lore-=m;B.lore+=m;I.lg(I.nm(from)+' gives '+m+' Lore to '+I.nm(to)+'.',to);I.now('siteBuy',{seat:to});return}
  if(k==='s'){A.supp.b-=n;B.supp.b+=n;A.supp.g=(A.supp.g||0)-n;B.supp.g=(B.supp.g||0)+n;I.lg(I.nm(from)+' gives '+n+' Supporter'+(n>1?'s':'')+' to '+I.nm(to)+'.',to);return}
  if(k==='f'){G.fav.h=to;G.fav.u=3;I.lg(I.nm(from)+' gives the Kingdom\'s Favour to '+I.nm(to)+'.',to);return}
  if(k==='x'){rm(X.ch.own[from],n);(X.ch.own[to]=X.ch.own[to]||[]).push(n);I.lg(I.nm(from)+' gives a charm to '+I.nm(to)+'.',to);return}
  if(k==='d'){const c=X.dc[from].splice(n,1)[0];if(c)X.dc[to].push(c);return}
  if(k==='t'){const t=A.tac[n];if(!t||t.gone)return;
    B.tac.push({ex:t.ex,mk:t.mk,burn:false,f:t.f||A.fac,i:t.f?t.i:n});A.tac[n]={gone:true,f:t.f,i:t.i,ex:true,burn:true,mk:0};
    I.lg(I.nm(from)+' gives a Tactic to '+I.nm(to)+'.',to);return}
  if(k==='k'){const T=I.pullKC(from,n);if(!T)return;
    if(T.occ!=null)I.toHand(from,T.occ);G.klimbo.push(T.kc);
    I.lg(I.nm(from)+' gives '+I.kname(T.kc)+' to '+I.nm(to)+'.',to);
    I.now('acquireX',{seat:to,kc:T.kc});return}
  if(k==='c'){const nm=I.cname(n),id=pass(n,to);I.lg(I.nm(from)+' gives a hand card to '+I.nm(to)+'.',to);if(B.hand.length<B.hs)B.hand.push(id);else B.deck.unshift(id);void nm;return}
  if(k==='a'){const nm=I.cname(n),id=pass(n,to);B.site.push(id);I.lg(I.nm(from)+' gives '+nm+' to the Site of Power of '+I.nm(to)+'.',to);return}
  if(k==='u'){rm(A.sup,n);B.sup.push(n);if(n===57){B.gd=(B.gd||[]).concat(A.gd||[]);A.gd=[]}I.lg(I.nm(from)+' gives '+I.kname(n)+' to '+I.nm(to)+'.',to);return}
  if(k==='m'){const e=mapKC(from).find(x=>x.n===n);if(e)e.o=to;I.lg(I.kname(n)+' on the map belongs to '+I.nm(to)+' now.',to);return}
  if(k==='w'){const m=X.mk[n];if(!m)return;m.o=to;if(m.kc===17){I.kcLeave(from,17);I.setHS(to,B.hs+1)}I.lg(I.kname(m.kc)+' on the Market belongs to '+I.nm(to)+' now.',to);return}
  if(k==='v'){A.mk[n]--;B.mk[n]++;I.lg(I.nm(from)+' gives a Veil marker at '+I.locName(n)+' to '+I.nm(to)+'.',to);return}
}

// the values of the partner side are resolved to the hand cards he chose, then both sides move
function apply(c,picked){const I=TB.internal,X=I.G.x;let pk=0;
  const sub=list=>{const out=[];for(const v of list){if(v==='h1'||v==='h2'){const m=+v[1];for(const id of picked.slice(pk,pk+m))out.push('c'+id);pk+=m}else if(v==='y1'){const o=X.ch.own[c.to];if(o.length)out.push('x'+o[I.rnd(o.length)])}else out.push(v)}return out};
  const ordered=list=>{const d=list.filter(v=>v[0]==='d').sort((a,b)=>+b.slice(1)-+a.slice(1));return list.filter(v=>v[0]!=='d').concat(d)};
  const mine=ordered(c.give.slice()),theirs=ordered(sub(c.want.slice()));
  for(const v of mine)give(c.from,c.to,v);
  for(const v of theirs)give(c.to,c.from,v);
  I.lg(I.nm(c.from)+' and '+I.nm(c.to)+' close a trade.',c.from);
}

// AI value of a list of trade values (what it gets or gives)
function worthOf(list){const I=TB.internal;let w=0;
  for(const v of list){const k=v[0],n=+v.slice(1);
    if(k==='i')w+=n;else if(k==='l')w+=0.8*n;else if(k==='s')w+=0.6*n;
    else if(k==='c')w+=0.25*I.cdef(n).s+0.5;
    else if(k==='h')w+=n*(0.25*3+0.5);
    else if(k==='t')w+=1.5;else if(k==='k')w+=3;else if(k==='f')w+=2;else if(k==='x'||k==='y')w+=1;else if(k==='a')w+=1.2;else if(k==='u'||k==='m'||k==='w')w+=2.5;else if(k==='v')w+=0.7;else if(k==='d')w+=3;
  }
  return w;
}

// the computer player at the table: allies with another weak player against the leader, buys missing Lore, answers by worth
const top=G=>{let l=0;G.pl.forEach((P,s)=>{if(P.inf>G.pl[l].inf)l=s});return l};
// Lore the seat still needs for its cheapest Site card (0 = nothing to buy)
function short(G,seat){const P=G.pl[seat];if(!P.site.length)return 0;const m=Math.min(...P.site.map(id=>TB.internal.cdef(id).lc))-P.lore;return m>0&&m<=2&&P.inf>m+1?m:0}
function tableAI(S,seat,q,mv){const G=S,c=(q&&q.ctx)||{},yes=y=>mv.find(m=>!!m.yes===!!y)||mv[0],lead=top(G);
  if(q.kind==='deal')return yes(worthOf(c.give||[])>=worthOf(c.want||[])+0.5);
  if(q.kind==='promise')return yes(c.pay>=2||G.pl[seat].herald!==c.l&&c.pay>=1&&(c.l&1));
  if(q.kind==='alliance')return yes(c.a!==lead&&seat!==lead);
  if(q.kind==='table'){
    if(c.left[seat]===2&&seat!==lead&&G.round>1&&G.pl[lead].inf-G.pl[seat].inf>=4&&mv.some(m=>m.k==='ally')&&G.order.some(s=>s!==seat&&s!==lead))return mv.find(m=>m.k==='ally');
    const n=short(G,seat);if(n&&c.left[seat]===2&&G.order.some(s=>s!==seat&&G.pl[s].lore>=n))return mv.find(m=>m.k==='trade');
    return mv.find(m=>m.k==='pass')}
  if(q.kind==='tablePartner'){const n=short(G,seat),v=m=>c.mode==='ally'?(m.s===lead?-9:-G.pl[m.s].inf):G.pl[m.s].lore>=n?5-G.pl[m.s].inf*0.1:-9;return mv.slice().sort((a,b)=>v(b)-v(a))[0]}
  return mv[0];
}
// what the computer puts on the table: need+1 Influence for the Lore it needs
function tableSel(S,seat,q){const n=short(S,seat);if(!n)return [];const parts=(p,k)=>[1,2,4].filter(b=>k&b).map(b=>p+b);
  if(q.kind==='give')return S.pl[q.ctx.to].lore>=n?parts('i',n+1):[];
  if(q.kind==='want')return parts('l',n).filter(v=>q.items.some(it=>it.v===v));
  return q.items.slice().sort((a,b)=>TB.internal.cdef(a.v).s-TB.internal.cdef(b.v).s).map(it=>it.v).slice(0,q.min)}

// a binding promise: `by` does not claim Location l this Round; claiming it breaks the deal: the marked deal card goes to `to`
function broken(seat,l){const I=TB.internal,X=I.G.x;if(!X||!X.pr)return;
  for(const p of X.pr.filter(p=>p.by===seat&&p.l===l)){rm(X.pr,p);const L=X.dc[seat],j=L.findIndex(c=>c.m===p.to);if(j>=0){const c=L.splice(j,1)[0];c.m=-1;X.dc[p.to].push(c)}
    const k=X.dc[p.to].findIndex(c=>c.m===seat);if(k>=0)X.dc[p.to][k].m=-1;
    I.lg(I.nm(seat)+' breaks the promise about '+I.locName(l)+'. The deal card goes to '+I.nm(p.to)+'.',seat,'big')}}
const promised=(X,seat,l)=>!!(X&&X.pr)&&X.pr.some(p=>p.by===seat&&p.l===l);

function init(){const I=TB.internal;

  // a seat's turn at the table: trade, alliance or pass
  I.AG.table=d=>{const G=I.G,n=G.order.length;
    for(let t=0;t<n;t++){const k=(d.i+t)%n,s=G.order[k];
      if(d.left[s]<=0||I.isSim(s))continue;
      const opts=[{k:'trade',label:'Offer a trade'}];
      if(canAlly(s)){opts.push({k:'ally',label:'Offer an alliance'});if(G.pl[s].inf>0)opts.push({k:'deal',label:'Pay for a promise'})}
      opts.push({k:'pass',label:'Pass'});
      I.askPick(s,'table','Speak at the Long Table: trade, ally or pass.',opts,'table',{seat:s,i:(k+1)%n,left:d.left});
      return;
    }
  };
  I.PICKH.table=(seat,opt,ctx)=>{const {i,left}=ctx;
    if(opt.k==='pass'){left[seat]=0;I.now('table',{i,left});return}
    left[seat]-=1;
    const partners=I.G.order.filter(s=>s!==seat&&!I.isSim(s)&&(opt.k==='trade'||(freeDeal(s)>=0&&!allied(seat,s))));
    const opts=partners.map(s=>({k:'p'+s,s,label:({trade:'Trade with ',ally:'Ally with ',deal:'Ask '})[opt.k]+I.nm(s)}));
    if(!opts.length){I.now('table',{i,left});return}
    I.askPick(seat,'tablePartner','Who do you speak to?',opts,'tablePartner',{mode:opt.k,left,i,seat});
  };
  I.PICKH.tablePartner=(seat,opt,ctx)=>{const I2=TB.internal,to=opt.s;
    if(ctx.mode==='ally'){
      I2.askYN(to,'alliance',I2.nm(seat)+' offers an alliance until the next Long Table. Agree?','Ally','Refuse','alliance',{a:seat,b:to,left:ctx.left,i:ctx.i});
      return;
    }
    const c={from:seat,to,left:ctx.left,i:ctx.i};
    if(ctx.mode==='deal'){I2.askPick(seat,'promiseLoc','Which Location shall '+I2.nm(to)+' not claim this Round?',[0,1,2,3,4,5].map(l=>({k:'l'+l,loc:l,label:I2.locName(l)})),'promiseLoc',c);return}
    if(!tradables(seat,true).length&&I.SELH.give(seat,[],c)!==0)return;
    I2.askSel(seat,'give','What do you give '+I2.nm(to)+'?',tradables(seat,true),'give',c,{min:0});
  };
  I.SELH.give=(seat,vals,c)=>{const I2=TB.internal;
    c.give=normalize(vals,c.from);
    if(!tradables(c.to,false).length){I.SELH.want(seat,[],c);return}
    I2.askSel(seat,'want','What do you want from '+I2.nm(c.to)+'?',tradables(c.to,false),'want',c,{min:0});
  };
  I.SELH.want=(seat,vals,c)=>{const I2=TB.internal,X=I2.G.x;
    c.want=normalize(vals,c.to);
    if(!c.give.length&&!c.want.length){I2.now('table',{i:c.i,left:c.left});return}
    const gl=c.give.map(v=>lab(c.from,true,v)),wl=c.want.map(v=>lab(c.to,false,v));
    const who=I2.nm(c.from);
    I2.askYN(c.to,'deal',who+' gives '+(gl.join(', ')||'nothing')+'. '+who+' wants '+(wl.join(', ')||'nothing')+'. Agree?','Agree','Refuse','deal',c);
  };
  I.PICKH.deal=(seat,opt,c)=>{const I2=TB.internal,G=I2.G;
    if(!opt.yes){I2.now('table',{i:c.i,left:c.left});return}
    const hn=c.want.filter(v=>v[0]==='h').reduce((a,v)=>a+(+v[1]),0);
    const items=G.pl[seat].hand.filter(id=>id%100!==20).map(id=>({v:id,label:I2.cname(id)}));
    const m=Math.min(hn,items.length);
    if(m>0){I2.askSel(seat,'dealHand','Which hand cards do you give?',items,'dealHand',c,{min:m,max:m});return}
    apply(c,[]);I2.now('table',{i:c.i,left:c.left});
  };
  I.SELH.dealHand=(seat,vals,c)=>{const I2=TB.internal;
    apply(c,vals);I2.now('table',{i:c.i,left:c.left});
  };

  // pay for a promise: Location, price, yes or no; both lay a marker on the other's deal card
  I.PICKH.promiseLoc=(seat,opt,c)=>{const I2=TB.internal,n=Math.min(3,I2.G.pl[seat].inf);
    I2.askPick(seat,'promisePay','What do you pay now?',Array.from({length:n},(_,k)=>({k:'n'+(k+1),n:k+1,label:(k+1)+' Influence'})),'promisePay',Object.assign({},c,{l:opt.loc}))};
  I.PICKH.promisePay=(seat,opt,c)=>{const I2=TB.internal;
    I2.askYN(c.to,'promise',I2.nm(seat)+' pays you '+opt.n+' Influence. You do not claim '+I2.locName(c.l)+' this Round. Agree?','Promise it','Refuse','promise',Object.assign({},c,{pay:opt.n}))};
  I.PICKH.promise=(seat,opt,c)=>{const I2=TB.internal,X=I2.G.x;
    if(opt.yes){give(c.from,seat,'i'+c.pay);X.dc[seat][freeDeal(seat)].m=c.from;X.dc[c.from][freeDeal(c.from)].m=seat;X.pr.push({by:seat,to:c.from,l:c.l});I2.lg(I2.nm(seat)+' promises not to claim '+I2.locName(c.l)+' this Round.',seat,'big')}
    I2.now('table',{i:c.i,left:c.left})};

  // the alliance: a deal card of each side gets the other one's marker
  I.PICKH.alliance=(seat,opt,c)=>{const I2=TB.internal,G=I2.G,X=G.x;
    if(opt.yes){
      X.al.push([c.a,c.b]);
      const fa=X.dc[c.a].findIndex(x=>x.m===-1),fb=X.dc[c.b].findIndex(x=>x.m===-1);
      if(fa>=0&&fb>=0){X.dc[c.a][fa].m=c.b;X.dc[c.b][fb].m=c.a}
      I2.lg(I2.nm(c.a)+' and '+I2.nm(c.b)+' are allied until the next Long Table.',c.a);
    }
    I2.now('table',{i:c.i,left:c.left});
  };

  // a Kingdom Card taken from a rival: a hand card of the receiver occupies it, or it is discarded
  I.AG.acquireX=d=>{const I2=TB.internal,P=I2.G.pl[d.seat];
    const opts=P.hand.map(id=>({k:'h'+id,id,label:I2.cname(id)+' ('+I2.cdef(id).s+')'}));
    if(!opts.length)opts.push({k:'none',label:'Discard '+I2.kname(d.kc)});   // it must be occupied at once
    I2.askPick(d.seat,'acquireX','Which hand card occupies '+I2.kname(d.kc)+'?',opts,'acquireX',{seat:d.seat,kc:d.kc});
  };
  I.PICKH.acquireX=(seat,opt,c)=>{const I2=TB.internal,G=I2.G;
    if(opt.k==='none'){rm(G.klimbo,c.kc);G.kdisc.push(c.kc);I2.lg(I2.kname(c.kc)+' is discarded.',seat);return}
    I2.acquireKC(seat,c.kc,opt.id);
  };
}

// Night marks that do not count: allies never remove each other's cards; Wax Seal stops rival Commands, Deadly included
function liveMarks(E){const I=TB.internal,X=I.G.x;
  if(X.al)for(const id in E){E[id]=E[id].filter(x=>!allied(I.own(x.src),I.own(+id)));if(!E[id].length)delete E[id]}
  if(X.ch)for(const id in E){E[id]=E[id].filter(x=>x.why!=='deadly'||!TB.x.charmBlocks(I.own(x.src)));if(!E[id].length)delete E[id]}
  return E}
// allies in one Clash add their Strength: both of each pair get the sum; returns the pairs
function allyTotals(tot,parts){const pairs=(TB.internal.G.x.al||[]).filter(p=>parts.includes(p[0])&&parts.includes(p[1])),ot=Object.assign({},tot);for(const [a,b] of pairs)tot[a]=tot[b]=ot[a]+ot[b];return pairs}

Object.assign(TB.x=TB.x||{},{liveMarks,allyTotals,tableSetup,tableRound,tradables,give,allied,dealScore,tableAI,tableSel,broken,promised,passCard:pass});
if(TB.internal)init();
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);

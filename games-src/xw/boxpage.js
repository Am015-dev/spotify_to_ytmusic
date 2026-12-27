// "Boxes and cards" (shell/gx-boxes.js) for this game. book = the different pilot, upgrade and condition cards of each box, print = with reprints and copies (coverage.json).
const BXP=(function(){
  const BOOK={base:[15,18],w1:[23,35],w2:[42,52],w3:[34,44],x4:[9,20],x5:[27,31],x6:[17,26],x7:[27,36],x8:[11,21],x9:[25,34],x10:[53,77],x11:[17,40],x12:[34,53],x13:[14,18],x14:[60,83],x15:[19,39],x16:[11,21],x17:[35,46],x18:[20,28],x19:[53,69],x20:[19,40],x21:[26,35],x22:[12,22],x23:[27,35],x24:[17,35],x25:[27,44]};
  const COND={omen:'x19',faith:'x19',pinned:'x19',debt:'x19',copyps:'x22',copyab:'x22',barb:'x22',rattled:'x24',scrambled:'x25',protogun:'x25'};
  const exOf=c=>c.ex||'base',facOf=P=>P.fac!=null?P.fac:SHIPS[P.ship].fac!=null?SHIPS[P.ship].fac:P.ship==='lancer'?0:1;
  const stern=t=>/_a$/.test(t);   // the stern half of a one-card ship is no card of its own
  const ships=b=>Object.keys(SHIPS).filter(t=>exOf(SHIPS[t])===b&&t!=='envoy'&&!stern(t));
  const art=(t,f)=>{let u=null;try{u=paintedShip({type:t})||V3.art&&(V3.art[t+':'+FACTIONS[f].col]||V3.art[t+':0'])}catch(e){}return u?`<img src="${u}" alt="" draggable="false">`:''};
  const stats=T=>`Attack ${T.atk}, agility ${T.agi}, hull ${T.hull}, shields ${T.sh}`;
  function groups(b){const P=Object.keys(PILOTS).filter(k=>exOf(PILOTS[k])===b&&!PILOTS[k].tk&&!PILOTS[k].hid&&!stern(PILOTS[k].ship)),U=Object.keys(UPGRADES).filter(k=>exOf(UPGRADES[k])===b),g=[];
    [...new Set(P.map(k=>PILOTS[k].ship))].forEach(t=>g.push({k:'p'+t,l:SHIPS[t].n,ids:P.filter(k=>PILOTS[k].ship===t).sort((x,y)=>PILOTS[y].ps-PILOTS[x].ps).map(k=>'p:'+k)}));
    Object.keys(SLOTN).forEach(s=>g.push({k:'u'+s,l:s==='Tp'?'Torpedoes':SLOTN[s]+(s==='M'||s==='Ms'||s==='SM'||s==='T'||s==='Ti'||s==='Tp'||s==='Tu'||s==='Ca'||s==='Bo'||s==='Sy'||s==='Mo'||s==='Hp'||s==='Tm'?'s':' cards'),ids:U.filter(k=>UPGRADES[k].slot===s).map(k=>'u:'+k)}));
    g.push({k:'cond',l:'Conditions',ids:Object.keys(COND).filter(k=>COND[k]===b).map(k=>'c:'+k)});
    const dmg=b==='base'?'x':b==='x13'?'x2':'',deck=[];if(dmg)for(const k in DAMAGE)for(let i=0;i<(DAMAGE[k][dmg]||0);i++)deck.push('d:'+k);
    for(const t of ships(b))if(HDECK[t])for(const q in HDECK[t])HDECK[t][q].split(' ').forEach(c=>deck.push('d:h_'+c));
    g.push({k:'dmg',l:'Damage cards',ids:deck,extra:1,note:dmg?'The published deck has 33 cards, too.':'The printed decks, card for card.'});
    return g.filter(x=>x.ids.length)}
  function card(id){const k=id.slice(2),t=id[0];
    if(t==='p'){const P=PILOTS[k],T=SHIPS[P.ship],s=[...new Set(P.u)].map(x=>(SLOTN[x]||x).toLowerCase());return {n:P.n,ty:`${T.n}, ${FACTIONS[facOf(P)].n}`,pic:art(P.ship,facOf(P)),x:P.t||'No ability of its own.',y:[['Pilot skill',`${P.ps}, costs ${P.pts} points`]],foot:[stats(T)+'.',s.length?'Room for: '+s.join(', ')+'.':'No upgrade cards.',P.uniq?'Only one of this pilot in a squadron.':'You may fly several of these.']}}
    if(t==='u'){const U=UPGRADES[k],sh=U.ships||(U.ship?[U.ship]:[]);return {n:U.n,ty:`${SLOTN[U.slot]||U.slot}, costs ${U.pts} points`,x:U.t,foot:[sh.length?'Only for: '+sh.map(x=>SHIPS[x].n).join(', ')+'.':'',U.fac!=null?'Only for the '+FACTIONS[U.fac].n+'.':'',U.facs?'Only for the '+U.facs.map(f=>FACTIONS[f].n).join(' and the ')+'.':'',U.takes?`Takes ${U.takes} slots of its kind.`:'',U.uniq?'Only one in a squadron.':''].filter(Boolean)}}
    if(t==='c')return {n:CONDN[k].n,ty:'Condition, lies beside a ship',x:CONDN[k].t};
    const D=DAMAGE[k];return {n:D.n,ty:'Damage, '+D.tr.toLowerCase(),x:D.t}}
  const tile=t=>{const T=SHIPS[t],f=T.fac!=null?T.fac:t==='lancer'?0:1;return `<div style="--mc:var(--c${FACTIONS[f].col})">${art(t,f)||'<i class="bpnone" aria-hidden="true">✦</i>'}<span><b>${esc(T.n)}</b><span>${FACTIONS[f].n}</span><span>${stats(T)}</span></span></div>`};
  const num=k=>k[0]==='w'?+k[1]:+k.slice(1),mk=(b,n,d,k)=>({b,n,d,k,book:BOOK[b][0],print:BOOK[b][1]?`All different cards. With reprints and copies the printed box holds ${BOOK[b][1]}.`:'',tiles:()=>ships(b).map(tile).join(''),tilesN:ships(b).length,groups:()=>groups(b)});
  const boxes=[mk('base','Base box','Two ship classes, 10 pilots, 5 upgrades and the damage deck. Always on the table.')].concat(EXPS.filter(e=>e.k!=='wreck').slice().sort((a,b)=>(a.k[0]==='w'?0:1)-(b.k[0]==='w'?0:1)||num(a.k)-num(b.k)).map(e=>mk(e.k,e.n,e.d,e.k==='x5'?['x5','wreck']:[e.k])));
  const also=(b,t)=>{boxes.find(x=>x.b===b).p=t};
  also('x5','One huge wreck that drifts among the rocks instead of 3 asteroids. A mission and a campaign of 3 missions: tap Missions on the title.');
  also('x6','A campaign of 6 missions with branches: tap Missions on the title.');also('x11','A mission and a campaign of 5 missions with branches: tap Missions on the title.');also('x15','A campaign of 4 missions with branches: tap Missions on the title.');
  also('x20','Not in the game yet: the campaign of this box (4 missions). It needs three sides and two tables at once.');also('x10','Not in the game yet: the mission for exactly three players.');
  return GXBOX({boxes,tilesL:'New ships',card,get:k=>!!UI.ex[k],put:(k,v)=>{UI.ex[k]=v},save:()=>saveSetup(),render:()=>render(),title:()=>!!UI.info,
    play:()=>{const p=document.querySelector('.launchbar [data-start]:not([data-first])');if(p)p.click()}});
})();

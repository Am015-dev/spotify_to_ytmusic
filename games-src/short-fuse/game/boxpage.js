// ===================== boxpage.js: "Boxes and cards" (shell/gx-boxes.js): every box, its pieces and every card =====================
// Ids come from the game's own tables, so each count is a real count; book = the printed number (../coverage.json).
// The switches are the start page's own (xGet, key sf_boxes2). The kit jobs (x5) and the big crowd job (x4) are said as missing.
const BXP=(()=>{
  const job=n=>'j:'+n,jobs=b=>XBOX.find(x=>x.id===b).jobs.map(job);
  const g=(k,l,ids,extra,note)=>({k,l,ids,extra,note});
  const eq=p=>EQ_IDS.filter(k=>EQUIP[k].pool===p).map(k=>'e:'+k);
  const base=()=>[g('eq','Gear cards',eq('base')),g('eqy','Yellow-pair gear card',eq('yellow')),g('eqd','Double-number gear cards',eq('double')),
    g('crew','Crew cards, open box',BASE_CHARS.map(k=>'c:'+k)),g('crew2','Crew cards from a sealed box',Object.keys(CHARS).filter(k=>CHARS[k].newc).map(k=>'c:'+k)),
    g('con','Restriction cards',CON_IDS.map(k=>'con:'+k)),g('dare','Dare cards',Object.keys(CHALLENGES).map(k=>'dare:'+k)),g('num','Number cards',NUMS.map(n=>'n:'+n)),
    g('order','Order card',Object.keys(RULE_DOC).filter(k=>k==='gate').map(()=>'order')),g('bk','Bunker card',[BUNKER].map(()=>'bunker')),
    ...BOXES.map(([a,b,l],i)=>g('j'+i,'Job cards, '+l,Object.keys(MISSIONS).map(Number).filter(n=>n>=a&&n<=b).map(job)))];
  // the wire tiles, drawn as on the table
  const COL={b:['#2f86ff','Blue wires','1 to 12, four of each'],r:['#ef3b2d','Red wires','1.5 to 11.5'],y:['#ffc928','Yellow wires','1.1 to 11.1'],e:['#8f5bff','End wires','one sorts as 0, one as 13']};
  const wire=w=>`<i class="bxw ${w.c}">${w.c==='b'?w.v:w.c==='e'?(w.s?13:0):w.s}</i>`;
  const tiles=cs=>()=>cs.map(c=>{const l=WIRES.filter(w=>w.c===c);return `<div style="--mc:${COL[c][0]}"><span class="bxbig">${wire(l[0])}</span><span><b>${COL[c][1]}: ${l.length}</b><span>${COL[c][2]}</span><span class="bxws">${l.map(wire).join('')}</span></span></div>`}).join('');
  const nW=cs=>WIRES.filter(w=>cs.includes(w.c)).length;
  const box=(b,n,d,k,book,groups,o)=>Object.assign({b,n,d,k,book,groups:()=>groups()},o);
  const x=id=>XBOX.find(q=>q.id===id);
  const B=[
    box('base','The base game','Wires, gear, crew and jobs 1 to 66.',null,129,base,{tilesN:nW(['b','r','y']),tiles:tiles(['b','r','y']),
      p:`Also in the box: the board with its fuse dial, five wire stands, info, validation, red and yellow markers, the equal and not-equal tags, the robot and hero standees and three rule stickers. The rule book is our own rules pages. The five sound jobs are told in our own words. Unsorted-wire, even/odd, count and oxygen tokens work in the game; their printed number is not known. Five sealed surprise boxes and eight bags are packing only: their cards arrive by job number.`}),
    box('x1','Marked reds',x('x1').tx,['x1'],1,()=>[g('j','Job cards',jobs('x1'))],{what:'job card',p:'It uses only base box pieces.'}),
    box('x2','Pencil sheets',x('x2').tx,['x2'],3,()=>[g('j','Job cards',jobs('x2')),g('sh','Pencil sheets',Object.keys(SHEETS).map(k=>'sh:'+k),true,'Our own grids with the printed counts.')],{what:'job cards',p:'The pencil is yours: you tap the boxes on the screen.'}),
    box('x3','Two hearts',x('x3').tx,['x3'],1,()=>[g('j','Job cards',jobs('x3'))],{what:'job card',p:'Also two heart-shaped position tokens.'}),
    box('x4','Big crowd job','A print-and-play job for 12 to 30 people.',null,48,()=>[],{say:'missing: 0 of 48 pieces',inL:'missing',inT:'not in the game',
      p:'Missing: instruction sheets, job cards, value fuse cards, two-value wire cards, a shared dial and markers. It needs several tables and a coordinator; this game seats five.'}),
    box('x5',x('x5').nm,'Wires stand up; two end wires can join. Its jobs are missing.',['x5'],11,()=>[],{say:`0 of 11 job cards, ${nW(['b','r','y','e'])} of 72 wire tiles`,tilesN:nW(['b','r','y','e']),tiles:tiles(['b','r','y','e']),
      p:'Missing: the 11 kit job cards are sealed and their rules are not public, so this box is not finished. Its booklet and score sheet go with them (the start page ticks jobs you win), and the page deals, so there are no draw bags. Pick upright wires, end wires or live ends under More on the start page.'})];
  // ---- one card
  const face=(cls,h)=>`<span class="bxf ${cls}">${h}</span>`;
  const pic=id=>typeof SF_ART!=='undefined'&&SF_ART[id]?`<img src="${SF_ART[id]}" alt="">`:'';
  function card(id){const [t,k]=id.split(':');
    if(t==='e'){const e=EQUIP[k];return {n:e.n,ty:`Gear card ${e.v==='Y'?'yellow':e.v}: unlocks at ${e.need===4?'four':'two'} of them`,x:e.text,pic:pic(k)}}
    if(t==='c'){const c=CHARS[k],it=ITEMS[c.item];return {n:c.n,ty:'Crew card'+(c.newc?', from job 31':''),x:c.text,y:[[it.n,it.text]],pic:pic(k)}}
    if(t==='con'){const c=CONSTRAINTS[k];return {n:c.n,ty:'Restriction card '+k,x:c.text,face:face('con',k)}}
    if(t==='dare'){const c=CHALLENGES[k];return {n:c.n,ty:'Dare card '+k,x:c.text,face:face('dare',k)}}
    if(t==='n')return {n:'Number '+k,ty:'Number card',x:'Jobs use it as an order to follow, a called value, a secret prediction or a value that acts as red.',face:face('num',k)};
    if(id==='order')return {n:RULE_DOC.gate[1],ty:'Order card, two sides: two cuts or four',x:RULE_DOC.gate[2],face:face('order',ico(RULE_DOC.gate[0]))};
    if(id==='bunker')return {n:'The bunker',ty:'Two-floor map for job 66',x:'Walls block moves. The door and the laser open with their objectives.',y:BUNKER.floors.map(f=>[f.name,[...new Set(Object.values(f.squares))].join(', ')]),
      face:face('bk',BUNKER.floors.map(f=>`<span>${[0,1,2,3].map(r=>[0,1,2].map(c=>`<i class="${f.squares[r+','+c]?'on':''}"></i>`).join('')).join('')}</span>`).join(''))};
    if(t==='sh'){const D=SHEETS[k],n={dialGrid:68,leftRight:69,linkMap:70}[k];return {n:MISSIONS[n].nm+' sheet',ty:'Pencil sheet for job '+n,x:MISSIONS[n].text,
      face:face('sh '+k,D.cells.map(r=>`<b>${r.map(v=>`<i>${v}</i>`).join('')}</b>`).join(''))}}
    const M=MISSIONS[k],chips=ruleChips(+k);return {n:k+'. '+M.nm,ty:'Job card'+(M.audio||hasRule(+k,'timer')?', timed':''),x:M.text,y:chips.map(c=>[c[1],c[2]]),
      face:face('job',`<b>${k}</b>${(chips.length?chips:[['check']]).slice(0,3).map(c=>ico(c[0])).join('')}`)}}
  let was=Object.assign({},xGet());
  return GXBOX({boxes:B,card,tilesL:'Wires',get:k=>xOn(k),put:(k,v)=>{const o=xGet();if(!v)delete o[k];else if(!o[k])o[k]=1},
    save:()=>{lsSet(X_KEY,xGet());const fresh=XBOX.filter(b=>b.jobs&&xOn(b.id)&&!was[b.id]);if(fresh.length===1&&UI.setup)UI.setup.job=fresh[0].jobs[0];was=Object.assign({},xGet());if(UI.setup)fixSetup()},
    title:()=>!$('#start').hidden,render:()=>{if(!$('#start').hidden)renderStart()},play:()=>{const b=$('#start [data-a="start"]');if(b)b.click()}})})();

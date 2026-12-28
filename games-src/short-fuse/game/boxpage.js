// ===================== boxpage.js: "Boxes and cards" (shell/gx-boxes.js): every box, its pieces and every card =====================
// Ids come from the game's own tables, so each count is a real count; book = the printed number (../coverage.json).
// The switches are the start page's own (xGet, key sf_boxes2). The kit jobs (x5) are said as missing.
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
      p:`Also in the box: the board with its fuse dial, five wire stands, info, validation, red and yellow markers, the equal and not-equal tags, the robot and hero standees and three rule stickers. The rule book is our own rules pages. The five sound jobs are told in our own words. Unsorted-wire, even/odd, count and oxygen tokens work in the game; there is always one more when a job needs it. Five sealed surprise boxes and eight bags are packing only: their cards arrive by job number.`}),
    box('x1','Marked reds',x('x1').tx,['x1'],1,()=>[g('j','Job cards',jobs('x1'))],{what:'job card',p:'It uses only base box pieces.'}),
    box('x2','Pencil sheets',x('x2').tx,['x2'],3,()=>[g('j','Job cards',jobs('x2')),g('sh','Pencil sheets',Object.keys(SHEETS).map(k=>'sh:'+k),true,'The printed numbers. Y is the yellow pair.')],{what:'job cards',p:'The pencil is yours: you tap the boxes on the screen.'}),
    box('x3','Two hearts',x('x3').tx,['x3'],1,()=>[g('j','Job cards',jobs('x3'))],{what:'job card',p:'Also two heart-shaped position tokens.'}),
    box('x4','Big crowd job',x('x4').tx,['x4'],31,()=>[g('j','Job card',jobs('x4')),g('fz','Fuse cards',NUMS.map(v=>'fz:'+v)),g('tw','Two-number cards',CR_PAIRS.map((p,i)=>'tw:'+i))],{what:'job, fuse and two-number cards',
      p:'The printed job card comes four times, one for each table; here one is enough. The page does the work of the coordinator: it deals, moves the shared dial, calls out the fuses and counts the explosions. The markers on the numbers are the lit and green fuses at the tables. You sit at one table, computer crews fill the others.'}),
    box('x5',x('x5').nm,'Two end wires for jobs 1 to 66. The kit\'s own 11 jobs are not in yet.',['x5'],11,()=>[],{say:`${nW(['b','r','y','e'])} of 72 wire tiles, 0 of 11 job cards`,tilesN:nW(['b','r','y','e']),tiles:tiles(['b','r','y','e']),
      p:'In: standing wires, both end wires and their two levels. Pick the level under More on the start page. Not in the game yet: the 11 kit jobs, because their cards are not public. The page deals, so there are no draw bags.'})];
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
    if(t==='fz')return {n:'Fuse '+k,ty:'Fuse card, opens with a cut pair of '+k,x:`When its own table has cut all four ${k}s, the fuse is safe for everybody and the shared dial goes back 1. Until then a table without this card that finishes its ${k}s moves the dial on 1.`,face:face('num',k)};
    if(t==='tw'){const p=CR_PAIRS[k];return {n:p[0]+' and '+p[1],ty:'Two-number card, opens with a cut pair of each number',x:'Play it at any time, once: the shared dial goes 1 on or 1 back, as you like.',face:face('num',p[0]+'·'+p[1])}}
    if(t==='sh'){const D=SHEETS[k],n={dialGrid:68,leftRight:69,linkMap:70}[k];return {n:MISSIONS[n].nm+' sheet',ty:'Pencil sheet for job '+n,x:MISSIONS[n].text,
      face:face('sh '+k,D.cells.map(r=>`<b>${r.map(v=>`<i>${v}</i>`).join('')}</b>`).join(''))}}
    const M=MISSIONS[k],chips=ruleChips(+k);return {n:k+'. '+M.nm,ty:'Job card'+(M.audio||hasRule(+k,'timer')?', timed':''),x:M.text,y:chips.map(c=>[c[1],c[2]]),
      face:face('job',`<b>${k}</b>${(chips.length?chips:[['check']]).slice(0,3).map(c=>ico(c[0])).join('')}`)}}
  let was=Object.assign({},xGet());
  return GXBOX({boxes:B,card,tilesL:'Wires',get:k=>xOn(k),put:(k,v)=>{const o=xGet();if(!v)delete o[k];else if(!o[k])o[k]=k==='x5'?2:1},
    save:()=>{lsSet(X_KEY,xGet());const fresh=XBOX.filter(b=>b.jobs&&xOn(b.id)&&!was[b.id]);if(fresh.length===1&&UI.setup)UI.setup.job=fresh[0].jobs[0];was=Object.assign({},xGet());if(UI.setup)fixSetup()},
    title:()=>!$('#start').hidden,render:()=>{if(!$('#start').hidden)renderStart()},play:()=>{const b=$('#start [data-a="start"]');if(b)b.click()}})})();

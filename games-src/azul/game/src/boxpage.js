// ===================== "Boxes and cards" (shell/gx-boxes.js): every printed piece, box by box =====================
// book = different pieces in the published box (../../coverage.json). ids come from the game's own tables (TNAME, REF, GLASSBOX, KILNBOX, KMARK).
// The switches are the set-up's own (UI.setup.ex, saved by saveExtras). One special kiln set at a time.
const SGBX=(()=>{
  const cols=[...Array(NC).keys()],ref=n=>REF.find(e=>e.n===n),ids=(t,L)=>L.map(x=>t+':'+x);
  const marks=Object.keys(KMARK),fest=Object.keys(KILNBOX).filter(k=>k!=='odd'&&k!=='gold'),gold=marks.filter(k=>!fest.includes(k));
  const svg=(vb,x)=>`<svg viewBox="${vb}">${x}</svg>`,face=h=>`<span class="sgface">${h}</span>`,tile=k=>svg('0 0 100 100',tileSVG(k,0,0,100));
  const img=f=>`<image href="media/${f}.webp" width="224" height="224"/>`,wall=()=>cols.map(()=>cols.map(()=>-1));
  const disc=(tiles,mark,ring)=>{const n=tiles.length>4?[[40,28],[112,28],[16,86],[136,86],[40,144],[112,144]]:[[52,52],[116,52],[52,116],[116,116]];
    return svg('0 0 224 224',img('kiln-disc')+(ring?`<circle cx="112" cy="112" r="103" fill="none" stroke="${ring}" stroke-width="13"/>`:'')+tiles.map((t,i)=>tileSVG(t,n[i][0],n[i][1],tiles.length>4?70:56)).join('')+(mark?`<circle cx="180" cy="44" r="42" fill="#7a3b20" stroke="#fff1c8" stroke-width="4"/><svg x="146" y="10" width="68" height="68" viewBox="0 0 40 40">${KMARK[mark].s}</svg>`:''))};
  const goldDisc=k=>disc([0,1,2,3],k,'#d9a441');
  // the game has no flat picture of the sack and the shard box (they stand on the 3D table), so they are drawn here with its own tiles
  const sack=()=>svg('0 0 224 224','<path d="M78 58Q22 110 34 176Q46 208 112 208T190 176Q202 110 146 58Z" fill="#b98a55" stroke="#6e4a26" stroke-width="6"/><path d="M74 24L94 58H130L150 24Q112 40 74 24Z" fill="#cfa671" stroke="#6e4a26" stroke-width="6" stroke-linejoin="round"/><path d="M76 60H148" stroke="#a83c18" stroke-width="11" stroke-linecap="round"/>'+tileSVG(0,62,112,48)+tileSVG(1,114,132,48));
  const lid=()=>svg('0 0 224 224','<rect x="18" y="46" width="188" height="132" rx="14" fill="#23407a"/><rect x="34" y="62" width="156" height="100" rx="8" fill="#e6d5ae"/>'+[[2,44,76],[4,92,104],[3,138,72],[0,140,116]].map(([k,x,y])=>tileSVG(k,x,y,44)).join(''));
  const onBoard=(ex,f)=>{const g=G;G={ex};try{return f({nm:'You',lines:[[],[],[],[],[]],wall:wall(),floor:[]})}finally{G=g}};
  const COMP={Kiln:()=>disc([0,2,0,3]),'Sun token':()=>tile(SUN),'Clay sack':sack,'Shard box':lid,'Player board':()=>onBoard({gray:false},phBoardSVG)};
  const copies=e=>e.c+' in the box';
  function card(id){
    const t=id[0],k=id.slice(2);
    if(t==='l'){const n=TNAME[k]+' tile, second look';return {n,ty:'A look, not a rule',face:face(svg('0 0 100 100',`<rect width="100" height="100" rx="12" fill="${TBASE[k]}"/>`+motifSVG(LOOK2[k])+`<rect x="3" y="3" width="94" height="94" rx="10" fill="none" stroke="${TRIM[k]}" stroke-width="5"/>`)),x:'With this box in, the '+TNAME[k].toLowerCase()+' tiles wear this pattern. They score as before.'}}
    if(t==='t'){const e=ref(TNAME[k]);return {n:TNAME[k]+' tile',ty:copies(e),face:face(tile(+k)),x:e.t}}
    if(t==='p'){const e=ref(k);return {n:k,ty:'Piece, '+copies(e),face:face(COMP[k]()),x:e.t,y:(e.sub||[]).map((s,i)=>[i?'Also':'Note',s]).concat(k==='Player board'?[['Printed wall','each colour has its own space in every row'],['Unmarked wall',ref('Unmarked wall').t.replace('Grey wall: s','S')],['Floor line',FLOOR.join(', ')]]:[])}}
    if(t==='w'){const e=ref('Prism tile');return {n:e.n,ty:'Wild tile, '+copies(e),face:face(tile(PRISM)),x:e.t,y:(e.sub||[]).map(s=>{const [a,...b]=s.split(': ');return [a,b.join(': ')]})}}
    if(t==='o'){const e=ref(k==='keep'?'Walled kiln':'Sharing kiln');return {n:e.n,ty:'Special kiln',face:face(disc([0,0,3,3],k)),x:e.t}}
    if(t==='c'){const e=ref('Doubling chip');return {n:TNAME[k]+' doubling chip',ty:'Chip, one of '+e.c,face:face(svg('0 0 100 100','<circle cx="50" cy="50" r="47" fill="#f6c84c" stroke="#a8661a" stroke-width="5"/>'+tileSVG(+k,24,14,52)+'<text x="50" y="88" text-anchor="middle" font-size="22" font-weight="900" fill="#5a2c08">×2</text>')),x:e.t}}
    if(t==='g'){const x2=k==='x2';return {n:GLASSBOX[k]+' of the glass board',ty:'Board side, one for each player',face:face(onBoard({gray:true,glass:k},phWallSVG)),x:ref('Glass board').t,y:[['This side',x2?'A tile on a printed space scores double. Bonuses stay +'+BONUS.row+', +'+BONUS.col+' and +'+BONUS.colour+'.':'Nothing doubles. A full row pays +'+BONUS3.row+', a column +'+BONUS3.col+', a whole colour +'+BONUS3.colour+'.'],['Floor line',FLOOR3.join(', ')]]}}
    if(t==='k'){const pull=/^pull/.test(k),same=k==='keep'?ref('Walled kiln').t:k==='share'?ref('Sharing kiln').t:'';
      const x=same||KMARK[k].t.replace(/^[^:]+: /,'').replace(/^./,c=>c.toUpperCase())+'.';
      return {n:'Gold kiln: '+(pull?'pulls '+TNAME[+k.slice(4)].toLowerCase():{extra:'one tile more',keep:'keeps',share:'shares',spare:'spare floor space'}[k]),ty:'Gold side of a two-sided kiln',face:face(goldDisc(k)),x,y:k==='spare'?[['Then','The kiln goes back at the end of the round. The Sun token counts as a floor tile, so it may lie there.']]:[]}}
    if(t==='f'){const e=ref(k==='mix'?'Mixed kiln':'Big kiln');return {n:e.n,ty:'Festival kiln',face:face(disc(k==='mix'?[0,1,2,3]:[0,0,1,2,3,3],k)),x:e.t}}
  }
  const G1=(k,l,L)=>({k,l,ids:L});
  const box=(b,n,d,k,book,groups,o)=>Object.assign({b,n,d,k,book,groups,what:'pieces'},o||{});
  const B=[
    box('base','The base game','Five colours of tiles, kilns and a board for each player.',null,11,()=>[G1('t','Tiles',ids('t',cols)),G1('p','Pieces',ids('p',REF.filter(e=>e.s==='Components'&&e.n!=='Middle').map(e=>e.n)))],
      {print:'Printed box: 100 tiles, 9 kilns, 4 two-sided boards, 4 score markers.',p:'Missing: the 4 score markers and the score track on each board. Scores are shown as numbers. The unmarked wall is chosen under Wall in Quick game, Change.'}),
    box('x1','Prism tiles','A wild tile that stands for any colour.',['prism'],1,()=>[G1('w','Wild tile',['w:prism'])],{print:'10 wild tiles for 3 or 4 players, 5 for 2.'}),
    box('x2','Odd kilns','Two special kilns and doubling chips.',['odd'],7,()=>[G1('o','Kilns',ids('o',['Walled','Sharing'].map(n=>marks.find(m=>KMARK[m].t.startsWith(n))))),G1('c','Doubling chips',ids('c',cols))],{p:'One special kiln set at a time.'}),
    box('x3','Glass-frame boards','New two-sided boards with a free wall.',['glass'],3,()=>[G1('g','Board sides',ids('g',Object.keys(GLASSBOX)))],
      {print:'4 two-sided boards and the clear frames for them.',p:'Missing: the 4 clear frames. Tiles cannot slip on a screen, so the board has a glass rim. Choose the side under Wall in Quick game, Change.'}),
    box('x4','Gold kilns','Kilns with a gold side and five kinds of effect.',['gold'],9,()=>[G1('k','Gold sides',ids('k',gold))],{print:'9 two-sided kilns: 1 adds a tile, 5 pull a colour, 1 keeps, 1 shares, 1 is a spare floor.',p:'One special kiln set at a time.'}),
    box('x5','Festival kilns','The mixed kiln and the big kiln.',['fest'],2,()=>[G1('f','Kilns',ids('f',fest))],{p:'One of the two is in a game. Choose which in Quick game, Change.'}),
    box('x6','Other tile looks','New patterns for two colours. A look, not a rule.',['looks'],6,()=>[G1('l','Tile looks',ids('l',Object.keys(LOOK2))),Object.assign(G1('p','Solid first-player marker',['p:Sun token']),{extra:true})],{what:'tile sets',p:'Not in the game yet: 4 other tile sets. Their looks are not public. The solid first-player marker is our Sun token.'})];
  const ex=()=>UI.setup.ex,one={odd:'kilns',gold:'kilns'};
  let bulk=false;   // "All expansions" turns every switch in one go: the first kiln set keeps the place
  return GXBOX({boxes:B,card,
    get:k=>k==='looks'?sgLook:k==='prism'?!!ex().prism:k==='glass'?!!ex().glass:k==='fest'?fest.includes(ex().kilns):ex().kilns===k,
    put:(k,v)=>{const e=ex();if(k==='looks')sgSetLook(v);else if(k==='prism')e.prism=v;else if(k==='glass')e.glass=v?e.glass||'x2':'';else{const now=k==='fest'?fest.includes(e.kilns):e.kilns===k;
        if(!v){if(now)e.kilns=''}else if(!bulk){if(!now)e.kilns=k==='fest'?fest[0]:k;bulk=true;queueMicrotask(()=>bulk=false)}}},
    save:saveExtras,title:()=>UI.modal==='start'||UI.modal==='quick',render:()=>{BF.menu=false;render()},play:()=>{const b=$('#modal [data-ui="start"]');if(b)b.click()}});
})();

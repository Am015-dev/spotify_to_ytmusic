// ===== The rules book (shell/gx-rules.js). Content follows RULES-CHECKLIST.md and the engine; at most 90 words a page. =====
(function(){
const S=(vb,x)=>`<svg viewBox="${vb}">${x}</svg>`,T=k=>()=>S('0 0 100 100',tileSVG(k,0,0,100));
const img=(f,x,y,w,h)=>`<image href="media/${f}.webp" x="${x}" y="${y}" width="${w}" height="${h||w}" preserveAspectRatio="xMidYMid meet"/>`;
const at=(a,s)=>a.map(([k,x,y])=>tileSVG(k,x,y,s)).join('');
const kiln=()=>S('0 0 224 224',img('kiln-disc',0,0,224)+at([[0,28,28],[2,108,28],[0,28,108],[3,108,108]],88));
const middle=()=>S('0 0 224 224',img('pool-oval',0,0,224)+at([[2,42,48],[3,120,48],[2,42,122],[SUN,120,122]],64));
// the game's own board drawings read the current game; before one has started they get a plain printed wall
const own=f=>{const g=G;G=g&&!g.ex.gray?g:{ex:{gray:false}};try{return f()}finally{G=g}};
const wall=(cells)=>{const w=[0,1,2,3,4].map(()=>[-1,-1,-1,-1,-1]);for(const [r,c] of cells||[])w[r][c]=WALLC(r,c);return w};
// cut out a piece of a drawing; the inner svg clips whatever lies outside the piece
const cut=(h,box)=>{const [x,y,w,hh]=box.split(' ');return S(box,h.replace(/viewBox="[^"]*"/,'x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" viewBox="'+box+'"'))};
// a piece of the game's own board: racks fill from the right, row r of the wall starts at x 580
const board=(p,box)=>own(()=>cut(phBoardSVG(Object.assign({nm:'You',lines:[[],[],[],[],[]],wall:wall(),floor:[]},p)),box));
const lines=(n,a)=>[0,1,2,3,4].map(i=>i===n-1?a:[]);
const rack=(n,k)=>()=>board({lines:lines(n,Array(k).fill(n===4?2:n===2?1:0))},(544-n*100)+' '+(n-1)*100+' '+n*100+' 100');
const tooMany=()=>S('0 0 340 100',at([[1,0,4],[1,100,4]],92)+'<path d="M206 36l26 14-26 14z" fill="#8a5a2b"/><rect x="244" y="4" width="92" height="92" rx="12" fill="#e3cfc4" stroke="#a0493a" stroke-width="4"/>'+tileSVG(1,246,6,88));
const BEFORE=[[1,2],[2,0],[2,1]],ex=extra=>({nm:'You',lines:[[],[],[0,0,0],[],[]],wall:wall(BEFORE.concat(extra||[])),floor:[SUN,2]});
const floorRow=()=>board({floor:[SUN,2,2]},'40 522 720 112');
const wallPic=(cells,marks,box)=>()=>{const h=own(()=>phWallSVG({nm:'You',wall:wall(cells)},{marks}));return box?cut(h,box):h};
const nest=(h,y,w,hh)=>h.replace('<svg ','<svg x="0" y="'+y+'" width="'+w+'" height="'+hh+'" ');
const exBoard=()=>S('0 0 850 236',nest(board(ex(),'240 200 850 100'),0,850,100)+nest(board(ex(),'40 522 720 112'),124,720,112));
// a page or list entry of an extra shows only while it is in play: the running game's set, else the set-up's
const exNow=()=>(typeof G!=='undefined'&&G&&!G.over&&G.ex)||UI.setup.ex;
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Have the <b>most points</b> when the game ends.'],
  ['row',T(0),'Draft tiles','Take coloured tiles from the kilns and the middle.'],
  ['row',rack(3,3),'Fill racks','A full rack sends one tile to your wall.'],
  ['row',wallPic([[2,0],[2,1],[2,2]]),'Build your wall','Tiles that touch score more.'],
  ['line','The game ends after a round in which someone fills a whole wall row. Then finished rows, columns and colours pay a [[end|bonus]].'],
  ['note','You are a glazier at the Sun King\'s summer palace.']],size:[104,96]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','<b>Tap a colour</b> on a kiln or in the middle. You [[take|take]] every tile of it.'],
  ['step','<b>Tap a glowing rack.</b> All your tiles go on that [[racks|one rack]].'],
  ['step','Extra tiles fall to your [[floor|floor]].'],
  ['step','When every kiln and the middle are empty, [[scoring|scoring]] begins.'],
  ['line','Turns go round the table. You must take something: there is no passing.'],
  ['note','The bulb button gives a hint.']]},
 {id:'take',title:'Taking tiles',blocks:[
  ['row',kiln,'From a kiln','Take every tile of one colour. The other tiles on that kiln slide to the middle.'],
  ['row',middle,'From the middle','Take every tile of one colour. The others stay.'],
  ['row',T(SUN),'The Sun token','The first to take from the middle each round gets it. It goes on your floor and costs that space. You start the next round.'],
  ['table',[['Players','2','3','4'],['Kilns','5','7','9']]],
  ['line','Each kiln starts a round with 4 tiles.']],size:[96,96]},
 {id:'racks',title:'Filling a rack',blocks:[
  ['line','You have 5 racks. Rack 1 holds 1 tile, rack 5 holds 5. They fill from the right.'],
  ['row',rack(4,3),'Same colour','A rack holds only one colour. You may add to it in later turns.'],
  ['row',tooMany,'Too many','Tiles that do not fit drop to the floor.'],
  ['example',()=>board({wall:wall([[2,2]])},'240 200 850 100'),'Not twice: this wall row already has Blue, so rack 3 cannot take Blue again.'],
  ['note','You may also send all your tiles to the floor on purpose.']],size:[124,72]},
 {id:'floor',title:'The floor',blocks:[
  ['example',floorRow,'The Sun token and two Red tiles fill three floor spaces.'],
  ['table',[['Space','1','2','3','4','5','6','7'],['Points','−1','−1','−2','−2','−2','−3','−3']]],
  ['line','At the end of each round you lose those points. So 3 tiles cost 4 points, and a full floor costs 14.'],
  ['line','Your score never drops below 0.'],
  ['line','Tiles past the seventh space go to the shard box and cost nothing extra.']]},
 {id:'scoring',title:'Setting and scoring',blocks:[
  ['step','Work down your racks from the top.'],
  ['step','Each <b>full</b> rack sends one tile to its colour in that wall row. The rest go to the shard box.'],
  ['step','Score the new tile at once.'],
  ['row',wallPic([[1,1]],[{r:1,c:1,pts:1}],'-6 -6 312 212'),'On its own','1 point.'],
  ['row',wallPic([[1,0],[1,1],[1,2]],[{r:1,c:1,pts:3}],'-6 -6 312 212'),'In a line','1 point for each tile in the unbroken line, across or down.'],
  ['row',wallPic([[0,1],[1,0],[1,1],[1,2]],[{r:1,c:1,pts:5}],'-6 -6 312 212'),'In both','Add both lines. Here 3 across and 2 down: 5.'],
  ['note','Racks that are not full keep their tiles.']],size:[120,82]},
 {id:'example',title:'One round, worked out',blocks:[
  ['example',exBoard,'You have 4 points. Rack 3 is full of Blue. The floor holds the Sun token and one Red tile.'],
  ['example',wallPic(BEFORE.concat([[2,2]]),[{r:2,c:2,pts:5}],'-6 94 512 212'),'Blue goes to the middle of row 3.'],
  ['step','Across it makes a line of 3: <b>+3</b>.'],
  ['step','Up and down it makes a line of 2: <b>+2</b>.'],
  ['step','Two floor spaces: <b>−2</b>.'],
  ['step','4 + 5 − 2 = <b>7 points</b>.']]},
 {id:'end',title:'End of the game',blocks:[
  ['line','A <b>full wall row</b> ends the game. Everyone finishes that round\'s scoring first. Then add the bonuses.'],
  ['row',wallPic([0,1,2,3,4].map(c=>[2,c])),'Full row','+2 for each.'],
  ['row',wallPic([0,1,2,3,4].map(r=>[r,2])),'Full column','+7 for each.'],
  ['row',wallPic([0,1,2,3,4].map(r=>[r,WALLCOL(0,r)])),'Whole colour','All 5 tiles of one colour: +10.'],
  ['line','Most points wins. On a tie, more full rows wins. Still tied: you share the win.'],
  ['note','A full column alone does not end the game.']],size:[104,104]},
 {id:'setup',title:'Setting up and new rounds',blocks:[
  ['row',()=>S('0 0 500 100',[0,1,2,3,4].map(k=>tileSVG(k,k*100+4,4,92)).join('')),'100 tiles','20 each of Blue, Yellow, Red, Black and Snowflake.'],
  ['row',kiln,'Kilns','Each gets 4 tiles from the clay sack at the start of a round.'],
  ['row',T(SUN),'Sun token','It starts each round in the middle. Its last holder starts.'],
  ['line','Scores start at 0, walls empty. The first player is picked at random.'],
  ['line','When the sack is empty, the shard box is poured back into it. If both are empty, some kilns stay short.']],size:[124,72]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Nobody takes from the middle'],['line','The Sun token stays there, and the same player starts again.'],
  ['heading','Sun token and a full floor'],['line','You still take the token and start next round. It pushes the last floor tile into the shard box.'],
  ['heading','Only the Sun token left'],['line','It cannot be taken on its own. The middle counts as empty.'],
  ['heading','No tile fits any rack'],['line','Tap the floor. Your tiles go there.']]},
 {id:'gray',title:'Unmarked wall',blocks:[
  ['line','Choose <b>Unmarked</b> in Quick game. The wall has no printed colours.'],
  ['step','A full rack may go to any empty space in its row. Tap a glowing space.'],
  ['step','No colour may appear twice in a row or a column.'],
  ['step','With no legal space, the whole rack drops to the floor.'],
  ['note','If nobody sets a tile for two rounds in a row, the game ends. This is our own rule, so a blocked game cannot go on for ever.']]},
 {id:'prism',on:()=>!!exNow().prism,title:'Prism tiles',blocks:[
  ['row',T(PRISM),'Wild tiles','Take all the prisms from a kiln or the middle. You may also take all of one other colour there, on the same rack.'],
  ['line','A rack may hold one colour plus prisms. If it is full and has a prism, a prism goes to the wall, on that colour\'s space.'],
  ['line','A rack of only prisms may use any empty space in its row.'],
  ['line','A prism blocks that colour in its row. It counts for rows and columns, never for the +10.']]},
 {id:'mix',on:()=>!!exNow().prism,title:'Sets and counts',blocks:[
  ['line','Switch <b>Prism tiles</b> on or off in Quick game, Change.'],
  ['table',[['Players','Taken out','Added'],['2','1 of each colour','5 prisms'],['3 or 4','2 of each colour','10 prisms']]],
  ['line','Prism tiles, a wall or glass board, and one kiln box can all be on at once.'],
  ['line','<b>Tile list</b> in the menu shows every tile, token and score, and the colours of the printed wall.']]},
  {id:'odd',on:()=>exNow().kilns==='odd',title:'Odd pair of kilns',blocks:[
   ['line','Switch <b>Odd kilns</b> on or off in Quick game, Change. Two kilns are swapped for special ones.'],
   ['heading','Walled kiln'],['line','The tiles you leave stay on it. It is empty only when all are taken.'],
   ['heading','Sharing kiln'],['line','You send the tiles you leave to the kiln on its left or right. You may split them, but one colour stays together.'],
   ['heading','Doubling chips'],['line','There is one chip for each colour. Once a game, when a tile goes to your wall, you may take the chip of its colour. That tile scores double.'],
       ['note','A chip never doubles end bonuses or the floor.']]},
    {id:'gold',on:()=>exNow().kilns==='gold',title:'Gold kilns',blocks:[
     ['line','Switch <b>Gold kilns</b> on in Quick game, Change. Each round as many kilns turn gold as there are players, drawn at random.'],
     ['table',[['Mark','What it does'],['+1','Starts with one tile more'],['Colour','Pulls one tile of that colour from both neighbours'],['Wall','The tiles you leave stay on it'],['Arrows','You send the tiles you leave left or right'],['0','You keep the kiln: your next floor tile is free']]],
     ['note','The kiln with the 0 goes back at the end of the round. The Sun token never goes on it.']]},
    {id:'fest',on:()=>/mix|big/.test(exNow().kilns||''),title:'Mixed kiln and Big kiln',blocks:[
     ['line','Switch one of them on in Quick game, Change. It takes the place of a normal kiln.'],
     ['heading','Mixed kiln'],['line','You take one tile of each colour on it. The rest go to the middle. Place your tiles one by one, on any racks they fit or on the floor.'],
     ['heading','Big kiln'],['line','It holds 6 tiles. Nobody may take from it while another kiln has tiles. The middle does not matter.'],
     ['note','Only one kiln box can be on at a time.']]},
    {id:'glass',on:()=>!!exNow().glass,title:'Glass boards',blocks:[
    ['line','Choose a glass side under <b>Wall</b> in Quick game, Change. Everyone plays the same side.'],
    ['line','The wall is free: a tile may go to any empty space in its row. No colour twice in a row or column.'],
    ['line','Five spaces are printed. Only their own colour may go there.'],
    ['table',[['Floor space','1','2','3','4','5','6','7'],['Points','−1','0','−1','−2','−1','−2','−3']]],
    ['heading','Doubling side'],['line','A tile on a printed space scores double. Bonuses stay +2, +7 and +10.'],
    ['heading','Bonus side'],['line','Nothing doubles. A full row pays +3, a column +10, a whole colour +12.']]},
  {id:'ours',title:'Journey, orders and surprise',blocks:[
  ['line','These are our own additions.'],
  ['line','A <b>Journey</b> stop or a <b>Surprise me</b> game may change what pays or when the game ends. The card says so before you play.'],
  ['line','Every change holds for everyone at the table. Nobody starts ahead.'],
  ['line','An <b>order</b> is an extra goal. It pays its owner at the end.'],
  ['line','A <b>tool</b> gives one thing and costs another.'],
  ['note','The button above your board shows them during the game. A plain Quick game has none.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','The rules follow the published game. Names, card text and art are our own.'],
  ['line','There is no solo mode.']]}];
GXR.init({key:'sunglaze',title:'Rules',pages:PAGES,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fdf6e6',ink:'#2a1608',soft:'#5a4330',line:'#dcc79a',head:'#23407a',headInk:'#fff6dc',go:'#e0a53a',goInk:'#2a1608'}});
})();

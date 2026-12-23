// ===== The rules book (shell/gx-rules.js). Content follows rules-notes.md and src/engine.js; at most 90 words a page. =====
(function(){
const J=(c)=>()=>junkURL(c,{},112),lev=id=>()=>TWKit.leviathanURL(levArrows(id),{id,size:112,uid:'gxr'+id});
const tile=(n,r)=>()=>TWKit.cardSVG(BASE_PATHS[n],{rot:r||0,size:112,uid:'gxr'+n});
const die=(v,k)=>()=>dieHTML(v,k);
// one real turn: the first current that leads from port `a` to port `b`
const fit=(a,b)=>{for(let t=0;t<35;t++)for(let r=0;r<4;r++)if(ROTP[t][r][a]===b)return[t,r];return[0,0]};
const example=()=>{const sq=(p,x,y)=>TWKit.cardSVG(BASE_PATHS[p[0]],{rot:p[1],size:90,uid:'gxre'+x}).replace('<svg ',`<svg x="${x}" y="${y}" `);
  const boat=(x,y,o)=>`<image href="${junkURL(1,{},112)}" x="${x-23}" y="${y-23}" width="46" height="46" opacity="${o}"/>`;
  const route='M10 70C55 70 55 40 100 40C145 40 160 55 160 100';
  return `<svg viewBox="-30 0 240 196">${sq(fit(6,2),10,10)}${sq(fit(7,4),100,10)}<rect x="103" y="103" width="84" height="84" rx="7" fill="#b4d8cf" stroke="#10262d" stroke-width="2" stroke-dasharray="7 5"/><path d="${route}" fill="none" stroke="#10262d" stroke-width="10" stroke-linecap="round"/><path d="${route}" fill="none" stroke="#ffd24a" stroke-width="5" stroke-linecap="round"/>${boat(2,70,.55)}${boat(160,112,1)}</svg>`};
const on=(...k)=>()=>k.some(xplays),when=(k,...b)=>xplays(k)?b:[],both=()=>[['wave','Rogue Wave'],['maelstrom','Maelstrom']].filter(x=>xplays(x[0]));
// pages follow the mix: an extra that is off has no page and no word
const PAGES=()=>{const W=both(),names=W.map(x=>`the [[${x[0]==='wave'?'wave':'mael'}|${x[1]}]]`).join(' and '),plain=W.map(x=>x[1]).join(' and '),C=xplays('cannon'),R=xplays('rift');return [
 {id:'win',title:'How you win',blocks:[
  ['line','Be the <b>last junk afloat</b>. The last one wins the lantern.'],
  ['row',J(1),'Your junk','You never steer it. You lay current tiles, and the wake lines carry it.'],
  ['row',HP.edge,'The edge','Sail off the chart and you sink.'],
  ['row',HP.crash,'Other junks','Two junks ending on one wake can sink each other.'],
  ['row',lev(4),'Leviathans','They wander the chart and sink junks.'],
  ['line','If the last junks sink together, they share the win.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','<b>Roll</b> the gold and blue dice. A total of 6, 7 or 8 [[roll|wakes the leviathans]].'],
  ['step','<b>Place</b> one [[place|current]] on the square in front of your junk.'],
  ['step','<b>Sail.</b> Your junk follows the wake line to its open end.'],
  ['step','<b>Draw</b> back up to three tiles. The next captain plays.'],
  ['note','Before the first turn, every captain picks a gold start mark on the edge.']]},
 {id:'place',title:'Laying a current',blocks:[
  ['row',tile(0),'A current','Four wake lines on one tile. Your junk rides the line it enters.'],
  ['row',HP.rot,'Turn it','Any of four ways. A laid tile stays where it is.'],
  ['row',HP.tile,'Place it','Only on the square in front of your junk.'],
  ['line','You may not lay a tile that sinks you, loops forever, or puts two junks on one wake going the same way. If every tile does, you must take one.']]},
 {id:'sail',title:'Sailing',blocks:[
  ['row',HP.line,'Follow the wake','Your junk rides every tile already laid, up to an open end.'],
  ['row',HP.junk,'Other junks move too','If your tile extends their wake, they sail it in the same turn.'],
  ['row',J(0),'Passing is safe','Two junks may cross the same tile on different lines.'],
  ['row',HP.swap,'Elimination bonus','If your tile sinks someone, you may swap tiles from your hand for theirs. The rest go to the bottom of the pile.'],
  ['note','In teams you get no bonus for sinking a teammate.']]},
 {id:'sink',title:'What sinks a junk',blocks:[
  ['row',HP.edge,'The edge','Its wake runs off the chart.'],
  ['row',HP.lev,'A leviathan square','Its wake ends in one, or a leviathan lands on its tile.'],
  ['row',lev(2),'In front of you','A leviathan there sinks you at once on your turn, otherwise when your turn starts.'],
  ['row',HP.crash,'Two junks','Both end on one wake heading the same way, or meet head on.'],
  ...(W.length?[['line',`T${names.slice(1)} can sink you too.`]]:[])]},
 {id:'roll',title:'When leviathans wake',blocks:[
  ['row',HP.dice,'6, 7 or 8','Gold plus blue. Every leviathan then moves. Any other total is calm.'],
  ['line','They move one at a time, lowest number on the tile first. The gold arrow wins a tie.'],
  ['row',lev(0),'Each rolls one die','It does what its arrow for that number shows.'],
  ['line','If fewer than three are left, the next captain skips the roll and new ones rise.'+(W.length?` The ${plain} ${W.length>1?'do':'does'} not count.`:'')]]},
 {id:'levs',title:'How leviathans move',blocks:[
  ['row',die(2,'r'),'1 to 5','Swim one square north, east, south or west, or make a quarter turn.'],
  ['row',die(6,'r'),'6','It stays, and a new leviathan rises.'],
  ['row',lev(9),'Onto a current','The tile goes to the bottom of the pile. Junks on it sink.'],
  ['row',HP.crash,'Onto a leviathan','The one standing still is destroyed.'],
  ['row',HP.edge,'Off the chart','It is gone for good.'],
  ['note','Tap a leviathan on the chart to read its arrows.']]},
 {id:'example',title:'One turn',blocks:[
  ['example',example,'You roll gold 3 and blue 4. That is 7, so the leviathans move first. You still float.'],
  ['step','You lay a current at your bow.'],
  ['step','Your junk sails in from the left and crosses it.'],
  ['step','It rides on over the current there, and turns south.'],
  ['step','The square below is empty. You stop and draw one tile.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',HP.tile,'Three tiles each','From a pile of 56 currents.'],
  ['table',[['Captains','Leviathans'],['2 to 4','6'],['5 or 6','5'],['7 or 8','4']]],
  ['row',HP.dice,'Where they rise','Gold die is the column, blue die the row. Column 7 and row 7 have no number. A taken square is rolled again.'],
  ['row',HP.mark,'Start marks','All junks take a mark before the first tile. A new game starts with the first captain.'],
  ['line','If a leviathan blocks your start, you may move to another mark on that edge.']],size:[64,64]},
 {id:'interrupt',on:on('cannon','rift'),title:[C&&'Deck Cannon',R&&'Rift Gate'].filter(Boolean).join(' and '),blocks:[
  ...when('cannon',['row',cannonArt,'Deck Cannon (5)','Fire it when a leviathan is about to sink you, even out of turn. Or, instead of a tile, shoot one beside your junk\'s tile or its front square.'],
  ['line','It goes to the bottom of its pile. You may show a new cannon and draw again. Hold two at most.']),
  ...when('rift',['row',gateArt,'Rift Gate (1)','Play it instead of a current, or to escape a sinking.']),
  ['note','Out of turn you have a short timer. Then the computer picks its best advice.']]},
 {id:'gate',on:on('rift'),title:'Through the Rift Gate',blocks:[
  ['row',gateArt,'It stays','On its square for the whole game.'],
  ['row',HP.dice,'Thrown','Junks and leviathans that touch it go to a square rolled on the dice.'],
  ['row',HP.line,'Ride on','On a current, choose a wake and a direction. On an empty square, lay a current from your hand first.'],
  ['line','Junks move one at a time, the captain on turn last. Rescued out of turn, your gate lies at your bow. No room there? Beside your junk.']]},
 {id:'wave',on:on('wave'),title:'Rogue Wave',blocks:[
  ['row',()=>expArt('wave'),'A wave across the chart','It sweeps the whole row or column across its heading.'],
  ['row',die(4,'r'),'Roll to stay afloat','A junk in its line, by sailing or because the wave moved, rolls one die. It must reach the strength, or it capsizes.'],
  ['table',[['The wave','Strength'],['New','2'],['After one or two moves','3'],['Later','4']]],
  ['line','It moves one square each round, spares the tiles, and is gone when it leaves the chart.']]},
 {id:'mael',on:on('maelstrom'),title:'Maelstrom',blocks:[
  ['row',()=>expArt('mael'),'A whirlpool','It moves only on calm rolls, when the leviathans stay still.'],
  ['table',[['Die','It goes'],['1','East'],['2','South'],['3','West'],['4','North'],['5 or 6','Nowhere']]],
  ['line','It destroys whatever it enters, leviathans and junks too. A current it destroys leaves the game. Off the chart, it is gone.']]},
 {id:'modes',title:'Other ways to play',blocks:[
  ['row',J(2),'Teams','4, 6 or 8 captains in two teams, every other seat. You may lay a tile for a teammate. The last team afloat wins.'],
  ['row',J(3),'Solo','Six leviathans. Outlast all ten. The top bar shows how many are still to rise.'],
  ['row',J(4),'Easy solo','Destroyed tiles are thrown away. Four leviathans. Stay afloat 24 turns, or through the whole pile.'],
  ['line','<b>Calm sea:</b> only three leviathans at the start. <b>None:</b> no leviathans.']]},
 {id:'keys',title:'Taps and keys',blocks:[
  ['table',[['To do this','Use'],['Choose a tile','Tap it, or 1 2 3'],['Turn it','Turn buttons, R or Q'],['Lay it','Place, or Enter'],['Start','Tap a gold mark'],['Close a popup','Esc']]],
  ['line','<b>Hint</b> explains a danger. It never picks your tile.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Every tile, piece and rule of the box and its expansion is in. Names, pictures and texts are ours.'],
  ['line','No public list shows which 21 of the 35 currents come twice, or how the arrows lie on the leviathans. Both are our own spread.'],
  ['line','Calm sea and None are choices we added.'+(W.length?` The ${plain} ${W.length>1?'count':'counts'} toward the leviathans at the start.`:'')]]},
 {id:'guess',title:'Our own choices',blocks:[
  ['line','Where the published rules did not say, we chose.'],
  ['line','The chart is 7 by 7. The dice numbers run over columns and rows 1 to 6.'],
  ['line','Head on wakes sink both junks.'],
  ['line','Easy solo starts with four leviathans and ends after 24 turns, because the dice squares cannot hold the whole pile.'],
  ...when('wave',['line','The Rogue Wave rises to strength 3, then 4.'])]}]};
GXR.init({key:'tidewake',title:'How to play',pages:PAGES,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fbf6e8',ink:'#10262d',soft:'#3c545b',line:'#d9ceb2',head:'#0f3f49',headInk:'#fff3d6',go:'#e3b24b',goInk:'#10262d',tile:'#b4d8cf'}});
})();

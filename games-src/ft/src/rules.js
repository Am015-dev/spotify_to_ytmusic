// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function(){
const M=f=>'media/'+f+'.webp',pw=c=>()=>pawn(c).replace('class="pw"','class="pw" style="--pw:46px"');
// a board tile as the table shows it: the game's painting, its value, a blue or red rim, and the people on it
const tile=(k,v,extra)=>`<span style="position:relative;display:block;aspect-ratio:1;border:4px solid var(${TILEDEF[k].blue?'--blue':'--red'});border-radius:9px;overflow:hidden;background:#f7ecd0"><img src="${M('tile-'+k)}" alt="" style="width:100%;height:100%;object-fit:cover">${v?`<b style="position:absolute;left:3px;top:3px;min-width:22px;padding:0 3px;border-radius:11px;background:#fffaf0;color:#33291c;font-size:14px;line-height:22px;text-align:center">${v}</b>`:''}${extra?`<span style="position:absolute;left:0;right:0;bottom:2px;display:flex;justify-content:center;gap:1px">${extra}</span>`:''}</span>`;
const exMasons=()=>{const three=Array(3).fill(pawn('builder').replace('class="pw"','class="pw" style="--pw:22px"')).join('');
  return `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:320px;margin:0 auto;padding:10px">${[['village',5],['oasis',8],['sacred',6],['small',6],['village',5,three],['large',4],['sacred',6],['oasis',8],['village',5]].map(t=>tile(...t)).join('')}</div>`};
// the book follows the boxes on the table; on the title, the ones switched on (mixEx, menus.js): no page and no word of a box that is off
const PAGES=()=>{const x=mixEx(),A=x.artisans,S=x.sultan,T=x.thieves,big=A||S,size=A&&S?'6 by 7':big?'6 by 6':'6 by 5';return [
 {id:'win',title:'How you win',blocks:[
  ['line','Have the most points when the game ends.'],
  ['row',M('icon-coin'),'Coins','1 point each.'],
  ['row',pw('vizier'),'People you keep','Advisors and Sages.'],
  ['row',M('token-palm'),'Your land','Your tiles, with their palms and palaces.'],
  ['row',M('djinn-'+DJINNS[0].k),'Djinns','Each has points printed on it.'],
  ['row',M('good-silk'),'Goods','Your best sets of different goods.'],
  ['note','Equal scores share the win.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','<b>[[bid|Bid]]</b> coins for a place in the turn order.'],
  ['step','<b>[[walk|Lift]]</b> everyone from one tile and drop them, one per step.'],
  ['step','<b>Take</b> every person of the last colour from the last tile. [[claim|Claim it]] if it is empty.'],
  ['step','<b>Use</b> the [[tribes|tribe]], then the [[tiles|tile]].'],
  ['step','<b>[[goods|Sell]]</b> goods, if you like.'],
  ['note','You may use a [[djinns|djinn]] during your own turn.']]},
 {id:'bid',title:'Bid for turn order',blocks:[
  ['row',M('token-camel-0'),'Take a spot','Each round, put a marker on a free spot and pay its price.'],
  ['row',M('icon-coin'),'Dearer plays first','Same price? The later bidder plays first.'],
  ['row',M('token-camel-1'),'Free spots','Only three markers fit on 0. After that you must pay.'],
  ['line','The next round, you bid in the order you played.'],
  ['note','Prices: 18, 12, 8, 5, 3, 1, then three free spots.']]},
 {id:'walk',title:'Walking the people',blocks:[
  ['row',pw('elder'),'Lift','Take everyone from one tile into your hand.'],
  ['row',pw('merchant'),'Drop','Drop one on each next tile: up, down, left or right. Never step straight back.'],
  ['row',pw('vizier'),'The last one','Must land on a tile that already has its colour.'],
  big&&['row',()=>tile(A?'ravine':'lake'),'Blocked',`${A&&S?'Mountains, the Ravine and the Great Lake block':A?'Mountains and the Ravine block':'The Great Lake blocks'} the way.`],
  ['note','You must move if you can. You may pass through empty tiles, but never end on one.']]},
 {id:'claim',title:'Claiming land',blocks:[
  ['row',M('token-camel-0'),'Your camel','If you leave the last tile empty, it is yours. Put a camel there.'],
  A&&['row',M('token-tent-0'),'Or your tent','Your one tent can claim it instead: see [[crafters|the Crafters]].'],
  ['line','A camel never leaves its tile. If you empty a tile somebody owns, you take the people, not the land.'],
  ['line',`With no camels${A?' and no tent':''} left, you claim nothing.`]]},
 {id:'tribes',title:'The tribes',blocks:[
  ['row',pw('vizier'),'Advisors (yellow)','Keep them. 1 point each, plus 10 for every rival with fewer.'],
  ['row',pw('elder'),'Sages (white)','Keep them. 2 points each. Spend them on [[djinns|djinns]].'],
  ['row',pw('merchant'),'Traders (green)','Take that many goods from the front of the market row.'],
  ['row',pw('builder'),'Masons (blue)','Earn coins: see [[masons|Masons and Shadows]].'],
  ['row',pw('assassin'),'Shadows (red)','Remove a person.'],
  ['note','Traders, Masons and Shadows go back to the bag.']]},
 {id:'masons',title:'Masons and Shadows',blocks:[
  ['row',pw('builder'),'Masons','Coins = Masons × blue tiles around the tile you stopped on, itself included.'],
  ['row',pw('assassin'),'Shadows',`Remove one person within as many steps as you have Shadows. Or one ${A?'Advisor, Sage or Crafter':'Advisor or Sage'} a rival keeps, at any distance.`],
  ['row',M('good-fakir'),'Mystics help','Each Mystic spent adds one Mason, or one step.'],
  ['note','Shadow steps may turn a corner. A tile your Shadow empties is yours, but you do not use it.']]},
 {id:'tiles',title:'The tiles',blocks:[
  ['row',()=>tile('village'),'Hamlet','You must place a palace: 5 points.'],
  ['row',()=>tile('oasis'),'Oasis','You must plant a palm: 3 points.'],
  ['row',()=>tile('sacred'),'Shrine','May summon a face-up djinn: 2 Sages, or 1 Sage and 1 Mystic.'],
  ['row',()=>tile('small'),'Bazaar Stall','May pay 3 coins for 1 of the first 3 goods.'],
  ['row',()=>tile('large'),'Grand Bazaar','May pay 6 coins for 2 of the first 6. One left still costs 6.'],
  ['note','Palms and palaces score for whoever holds the tile. No pieces left, none built.']]},
 {id:'goods',title:'Goods and Mystics',blocks:[
  ['row',M('good-ivory'),'Sets','A set holds different goods. More kinds are worth much more.'],
  ['table',[['Kinds','1','2','3','4','5','6','7','8','9'],['Points','1','3','7','13','21','30','40','50','60']]],
  ['line','You may sell one or more sets at the end of your turn, for that many coins. At the end of the game, goods score as your best sets.'],
  ['row',M('good-fakir'),'Mystics','Never score or sell. They help Masons and Shadows, or replace a Sage.']]},
 {id:'djinns',title:'Djinns',blocks:[
  ['row',M('djinn-'+DJINNS[1].k),'Summon','At a Shrine, pay and take a face-up djinn.'],
  ['row',M('djinn-'+DJINNS[2].k),'Use','From the turn you get it. A power with a price works once a turn, on your own turn.'],
  ['row',M('djinn-'+DJINNS[3].k),'Refill','Goods and djinns are filled up after everyone has played.'],
  ['line',`${DJINNS_FOR(x).length} djinns are in this game. Read them all in the Menu under Cards and pieces.`]]},
 {id:'end',title:'The end and the score',blocks:[
  ['line',`When someone has placed ${A?'all their camels and the tent':'their last camel'}, the round is finished and the game ends. It also ends if no walk is possible.`],
  ['table',[['You score','Points'],['Coins','1 each'],['Advisors','1 each, and 10 per rival with fewer'],['Sages','2 each'],['Palm, palace','3 and 5'],['Tiles you hold','the number on each'],['Djinns','as printed'+(T?'; an unsent [[thieves|cutpurse]] adds 6':'')],['Goods','your best sets']]],
  big&&['note',`${A&&S?'Items, [[crafters|Crafters]] and [[cities|Wonder Cities]]':A?'Items and [[crafters|Crafters]]':'[[cities|Wonder Cities]]'} score too.`]]},
 {id:'example',title:'A Mason turn',blocks:[
  ['example',exMasons,'You stop in the middle with 3 Masons. Blue rims mark blue tiles.'],
  ['step','Count the blue tiles in the 3 by 3 square: <b>5</b>.'],
  ['step','3 Masons × 5 = <b>15 coins</b>.'],
  ['step','Spend 1 Mystic: 4 × 5 = <b>20 coins</b>.'],
  ['step','Then use the tile: this Hamlet gets a palace.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',()=>tile('oasis',8,pawn('vizier')+pawn('elder')+pawn('builder')),'The board',`${A&&S?42:big?36:30} tiles in a ${size} field, with 3 people on each.`],
  ['row',M('icon-coin'),'Coins','Everyone starts with 50.'],
  ['row',M('good-spice'),'Market','9 goods face up.'],
  ['row',M('djinn-'+DJINNS[4].k),'Djinns','3 face up.'],
  ['row',M('token-camel-0'),'Camels','8 each. With 2 players, 11 each.']]},
 {id:'players',title:'Two and five players',blocks:[
  ['row',M('token-camel-1'),'2 players','11 camels and two markers each, so you play twice a round.'],
  ['row',M('token-camel-2'),'3 or 4 players','8 camels and one marker each.'],
  ['row',M('token-camel-4'),'5 players','They need a box with more tiles, for the bigger board. 8 camels each.'],
  ['line','Five-player track: 18, 12, 8, 5, 5, 3, 3, 1, 1, 0, 0, 0. Two may bid 5, 3 or 1: the later one plays first.'],
  ['note','Other people can be computer players, people on this screen, or online.']]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Cannot pay'],['line','A bidder who can pay for no free spot takes the cheapest one and pays what is left.'],
  ['heading','Open coins'],['line','Everyone can see everyone\'s coins.'],
  ['heading','Claimed tiles'],['line','A claimed tile never changes owner.'],
  ['heading','Journey stops'],['line','Some change the start, like extra coins or fewer camels. Each stop says so.']]},
 A&&{id:'crafters',title:'Expansion: The Crafters',blocks:[
  ['row',pw('artisan'),'Crafters (purple)','Keep them and draw that many items: keep one.'],
  ['row',()=>tile('workshop',5),'Workshop','Pay 1 Crafter or 2 Mystics for an item.'],
  ['row',()=>tile('exchange',10),'Spice Exchange','Pay 4 coins for any face-up good.'],
  ['row',M('token-tent-0'),'Tent','Its tile also scores 1 per red tile around it.'],
  ['line','The most Crafters: 3 points each. Everyone else: 2 each. The new tiles lie in the middle of the board. Nobody may enter the Ravine.']]},
 A&&{id:'crafters2',title:'Items',blocks:[
  ['line','18 items. 11 are precious and score points: 6 worth 5, 3 worth 7, 2 worth 9.'],
  ['line','7 are magic: use one at any time in your turn, at most one a turn. Then it is gone.'],
  ...['carpet','lamp','flute'].map(k=>['row',M('item-'+k),ITEMS[k].n,ITEMS[k].x]),
  ['note','The game ends once all camels and the tent are placed.']]},
 A&&{id:'crafters3',title:'More magic items',blocks:[
  ...['scimitar','talisman','horn','ring'].map(k=>['row',M('item-'+k),ITEMS[k].n,ITEMS[k].x]),
  ['line','Mountains stand above and left of each Workshop. They stop people who walk, not Shadows, Masons or the tent.']]},
 S&&{id:'cities',title:'Expansion: Wonder Cities',blocks:[
  ['row',()=>tile('city',5),'Wonder Cities','Holding 1 to 5 cities scores 5, 20, 45, 80 or 125 in all. The 5 on the tile is part of it.'],
  ['row',()=>tile('lake'),'Great Lake','Palms and palaces beside it score double.'],
  ['line',`The board is ${size}. 15 more people join. A fifth player may, too.`],
  ['row',M('djinn-dafa'),'Dafa','1 coin when you push a rival back on the bid path, 2 when one pushes you.'],
  ['row',M('djinn-amani'),'Amani','1 coin when you take a wish card, 2 when a rival does.']]},
 S&&{id:'wishes',title:'Wish cards',blocks:[
  ['line','One lies face up on every Wonder City. End your walk there and take it, after the tribe did its work.'],
  ['step','<b>Met already?</b> You get its coins at once.'],
  ['step','<b>Not yet?</b> Keep it. It pays the moment you meet it.'],
  ['line',`You show goods ${A?'and items ':''}for it, you never lose them. Not met at the end: no points, no loss.`],
  ['line','Cities without a card get a new one when everyone has played.'],
  ['note','A person your Shadows remove counts, even when Sirra lets you keep them.']]},
 T&&{id:'thieves',title:'Expansion: Cutpurses',blocks:[
  ['line','At a Shrine you may hire the face-up cutpurse instead of a djinn, for the same price. From your next turn on: send it right after the tribe of its colour did its work. Rivals choose what to give up; you take one.'],
  ['table',[['Cutpurse','Rivals give up'],['Red','a camel on a tile'],['Blue','a palm or palace'],['Green','2 goods; you take 2'],['Gold','an Advisor'],['White','a djinn']].concat(A?[['Purple','an item']]:[])],
  ['line','A cutpurse you never send adds 6 points. Hafiz (9 points) protects you from the others.'],
  ['note','Whoever lacks something gives what there is. The last camel stays the last, even if a red one sends it back.']]},
 x.promos&&{id:'promos',title:'Expansion: three djinns',blocks:[
  ...['amir','majlis','dukkan'].map(k=>['row',M('djinn-'+k),DJ[k].n,DJ[k].x]),
  ['note','They are shuffled into the djinn deck.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','The rules and numbers follow the published game. Names, card text and pictures are our own.'],
  ['line',`Changes: coins${S?' and wish cards in the hand':''} are open for all to see.`],
  (x.promos||S)&&['line',`Not printed anywhere public, so ours: ${[x.promos&&'the card points of Majlis (0)',S&&`the coins for removing a Mason${A?' or a Crafter':''} (5)`].filter(Boolean).join(' and ')}.`],
  ['line','Tip: touch anything on the table to read what it is.'],
  ['note','Art and music by Am015-dev. All sounds were trimmed, loudness-normalised and converted to MP3 for this game.']]}].filter(Boolean).map(p=>Object.assign(p,{blocks:p.blocks.filter(Boolean)}))};
GXR.init({key:'soq',title:'Rules',pages:PAGES,drawer:'rulesd',onClose:()=>{if(G){schedule();autoStep()}},
  colors:{paper:'#fffaf0',ink:'#33291c',soft:'#54452f',line:'#d9c49c',head:'#4a2a17',headInk:'#fff3d6',go:'#a83c28',goInk:'#fff',tile:'#ecdcb9'}});
})();

// ===== The rules book (shell/gx-rules.js). Content follows engine.js and rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function(){
const chip=(k,n)=>()=>chipHTML(k,n||64),I=(k,f)=>()=>KIT.icon(k,56,f),card=id=>'media/fortune-'+id+'.webp';
const x2=()=>boxShown('aunts');
const setOf=c=>c==='O'?(x2()?1:0):c==='K'?(x2()&&G&&G.sets&&G.sets.K)||0:(typeof G!=='undefined'&&G&&G.sets&&G.sets[c])||1;
const book=c=>{const b=D.BOOKS[c][setOf(c)];return ['row',chip(c+'1'),D.COLORS[c].name+': '+b.title,b.text];};
const priceLine=c=>{const b=D.BOOKS[c][setOf(c)];return ['line',b.price.length>1?'A 1, 2 or 4 costs <b>'+b.price.join(', ')+'</b> coins.':'It costs <b>'+b.price[0]+'</b> coins.'];};
const bookPage=(c,id,when)=>({id,title:D.COLORS[c].name,blocks:[book(c),priceLine(c),['note',when]]});
/* one real pot: whites 6 of 7, last chip on space 12, so it scores space 13 (13 coins, 2 points, a ruby). The chips in order, each over the space it sits on */
const exPot=()=>{const at=(x,n)=>`<span style="display:grid;justify-items:center;gap:2px;width:44px;font-weight:700">${x}<span>${n}</span></span>`;
  return `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px 6px;padding:14px 8px">${[['W1',1],['O1',2],['W2',4],['G2',6],['O1',7],['W3',10],['G2',12]].map(([k,n])=>at(chipHTML(k,44),n)).join('')}${at('<span style="display:block;width:44px;height:44px;box-sizing:border-box;border:5px solid #f2c230;border-radius:50%"></span>',13)}</div>`;};
const tubes=()=>{const t=D.TUBES.slice(1).map(CF.tubeText);return [['Glass','Gives','Glass','Gives']].concat(t.slice(0,6).map((x,i)=>[i+1,x,i+7,t[i+6]]));};
const PAGES=()=>[
 {id:'win',title:'How you win',blocks:[
  ['line','Brew potions at the village fair. <b>Most victory points after day 9 wins.</b>'],
  ['row',I('vp'),'Points','They decide the game.'],
  ['row',I('coin'),'Coins','They buy better chips for your bag.'],
  ['row',I('ruby'),'Rubies','They move your droplet or refill your flask.'],
  ['line','Draw chips from your bag, and stop before your pot explodes.']]},
 {id:'turn',title:'A day at the fair',blocks:[
  ['step','A [[fortune|fortune card]] is drawn.'],
  ['step','From day 2, players behind get a [[rats|rat stone]].'],
  ['step','<b>[[draw|Brew]].</b> Draw chips one by one until you stop.'],
  ['step','The day is [[count|counted]]: bonus die, chip powers, rubies, points.'],
  ['step','<b>[[shop|Shop]]</b> with your coins, then [[rubies|spend rubies]].'],
  ['step','All chips go back in your bag. A new day starts.']]},
 {id:'draw',title:'Draw or stop',blocks:[
  ['row',I('bag'),'Draw','Pull one chip from your bag. You never look inside.'],
  ['row',chip('R2'),'Move','The chip lands as many spaces on as its number. Empty spaces stay empty.'],
  ['row',I('check'),'Stop','Keep what you have. You must draw at least one chip first.'],
  ['line','You brew, then each rival brews. Blue, red and yellow chips act as soon as they land.']]},
 {id:'boom',title:'Explosions',blocks:[
  ['row',chip('W1'),'Fizzpods','Only white chips are dangerous.'],
  ['row',I('boom'),'Over 7','Your white numbers add up to more than 7, and your cauldron explodes.'],
  ['line','The last chip stays. You must stop. Chip powers still work, and a ruby on your space is still yours.'],
  ['line','You get no bonus die. You take your points <b>or</b> shop with your coins, not both.']]},
 {id:'flask',title:'The flask',blocks:[
  ['row',()=>KIT.icon('flask',56,true),'Full','Your last chip is white? Put it back in the bag and go on.'],
  ['row',()=>KIT.icon('flask',56,false),'Empty','Once used, it stays empty. 2 rubies fill it again.'],
  ['line','Once a day. It cannot undo an explosion.']]},
 {id:'spiral',title:'Where you score',blocks:[
  ['line','You score the space <b>right after your last chip</b>. The gold ring shows it.'],
  ['row',I('coin'),'Big number','Coins to shop with.'],
  ['row',I('vp'),'Small number','Victory points.'],
  ['row',I('ruby'),'Ruby','Take 1 ruby.'],
  ['line','Chips stop at space 52. Past that you score the spoon: 15 points and 35 coins.']]},
 {id:'count',title:'Counting the day',blocks:[
  ['step','<b>[[die|Bonus die]].</b> The best safe pot rolls it.'],
  ['step','<b>Chip powers.</b> Green, purple and black chips act now.'],
  ['step','<b>Rubies.</b> A ruby on your scoring space gives 1 ruby.'],
  ['step','<b>Points.</b> Score the points of your space.'],
  ['step','<b>Shop.</b> Spend its coins.'],
  ['note','If you exploded, choose points or shopping.']]},
 {id:'die',title:'The bonus die',blocks:[
  ['line','Among pots that did not explode, the one with the most coins rolls. On a tie the one further along wins. Still tied: they all roll.'],
  ...[...new Set(D.DIE)].map(f=>['row',I('die',f),D.DIE_TEXT[f].replace(/^[a-z]/,x=>x.toUpperCase()),D.DIE.filter(x=>x===f).length>1?'Two faces.':'One face.'])],size:[56,56]},
 {id:'shop',title:'Shopping',blocks:[
  ['line','Buy <b>one or two</b> chips of different colours. They go into your bag.'],
  ['row',I('coin'),'Coins','What you do not spend is lost.'],
  ['row',chip('Y1'),'Sunroot opens on day 2','So it can first be bought that day.'],
  ['row',chip('P1'),'Dusk Sigh opens on day 3',''],
  ['line','The box is limited. A sold-out chip is gone.']]},
 {id:'rubies',title:'Spending rubies',blocks:[
  ['row',I('drop'),'2 rubies: move the droplet','One space on, as often as you like. Your chips start after the droplet.'],
  ['row',()=>KIT.icon('flask',56,true),'2 rubies: fill the flask','Ready to use again.'],
  ['line','Rubies you keep stay with you.']]},
 {id:'rats',title:'The rat stone',blocks:[
  ['row',I('rat'),'A head start','From day 2, if you are behind the leader.'],
  ['line','Rat tails are drawn on the score track, about one every second point. Count the tails between you and the leader.'],
  ['line','Your first chip starts that many spaces beyond the droplet. Tap the rat to use fewer.']]},
 {id:'fortune',title:'Fortune cards',blocks:[
  ['row',card('thick'),'Blue cards','They last the whole day. There are 11.'],
  ['row',card('slide'),'Purple cards','They happen at once. There are 13.'],
  ['line','Some cards ask you to choose. A choice with a yellow or purple chip needs that stall open.'],
  ['line','Every card is listed under <b>Chips and cards</b> in the menu.']],size:[96,96]},
 {id:'example',title:'One pot',blocks:[
  ['example',exPot,'Each chip with the space it sits on. The gold ring is where you score.'],
  ['line','Your whites add to 1 + 2 + 3 = 6. A white 2 more would explode the pot.'],
  ['line','You stop. The last chip is on space 12, so you score space 13: <b>13 coins, 2 points, 1 ruby</b>.'],
  ['line','With Ruby moss, the green chip among your last two gives 1 more ruby.'],
  ['line','13 coins buy a Cinder Moth (10) and a Marrow (3).']]},
 {id:'end',title:'The last day',blocks:[
  ['row',I('bag'),'Stir!','Everyone picks Draw or Stop in secret. Then all picks are shown.'],
  ['row',I('coin'),'No shop','Every 5 coins make 1 point.'],
  ['row',I('ruby'),'Rubies','Every 2 rubies make 1 point.'],
  ['line','Most points wins. On a tie, the pot that got furthest on day 9 wins.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','Each maker starts with a full flask, 1 ruby and this bag:'],
  ['row',chip('W1'),'White','Four 1s, two 2s and one 3.'],
  ['row',chip('O1'),'Marrow','One.'],
  ['row',chip('G1'),'Mossback','One.'],
  ['line','Before day 6 everyone adds one more white 1.']]},
 {id:'ok',title:'Orange and black',blocks:[
  book('O'),priceLine('O'),book('K'),priceLine('K'),['note','These two are in every game.']]},
 bookPage('G','green','Green acts after the brew. It follows the book set of this game.'),
 bookPage('B','blue','Blue acts when it is drawn.'),
 bookPage('R','red','Red acts when it is drawn.'),
 bookPage('Y','yellow','Yellow acts when it is drawn. It can be bought from day 2.'),
 bookPage('P','purple','Purple acts after the brew. It can be bought from day 3.'),
 {id:'sets',title:'Book sets',blocks:[
  ['line','Green, blue, red, yellow and purple have '+(x2()?'six':'four')+' books each. You choose a set or your own mix before the game. The pages before this one show the books in play.'],
  ['line','<b>Chips and cards</b> in the menu lists all '+(x2()?'six':'four')+' sets, the chip supply and every space of the spiral.'],
  ['row',chip('B4'),'Bigger chips','1, 2 and 4 move that far and cost more.']]},
 {id:'tubes',title:'The test tubes',on:()=>boxShown('tubes'),blocks:[
  ['line','A choice before the game. A second droplet waits on a rack. When a droplet may move, you pick which. The tube droplet gives its glass at once.'],
  ['table',tubes()],
  ['note','White chips can still explode the pot.']]},
 {id:'rack',title:'The Exchange Rack',on:()=>boxShown('rack'),blocks:[
  ['line','A box you switch on before the game. Every maker has a second droplet. It starts on the glass with 15.'],
  ['line','<b>Any droplet step</b> may go to your pot or to the rack. On the rack it moves one glass to the right.'],
  ['table',[['Glass','1','2','3','4','5','6','7'],['Number'].concat(D.RACK.slice(0,7)),['Glass','8','9','10','11','12','13',''],['Number'].concat(D.RACK.slice(7),'')]],
  ['step','At the end, add the numbers of all your chips. White counts too.'],
  ['step','Divide by the number of your glass and round down. That is your extra score.'],
  ['note','60 on the first glass is 4 points. 60 on the last glass is 30.'],
  ['line','<b>Second side</b> (choose "Buy points"): no score from chips at the end. Instead, whenever you shop you may also buy points. One point costs the number at your glass: '+D.RACK2.join(', ')+'.']]},
 {id:'aunts',title:'The Hedge Aunts',on:x2,blocks:[
  ['line','A box you switch on before the game. Up to five makers can play.'],
  ['row',()=>auntSVG('s',56),'Silver aunt','She helps while you brew, or after an explosion.'],
  ['row',()=>auntSVG('b',56),'Bronze aunt','She helps at the shop.'],
  ['row',()=>auntSVG('g',56),'Gold aunt','She helps when the day is counted.'],
  ['line','Three aunts stand at the fair each game. You have one penny for each. One penny pays one visit, on any day.'],
  ['note','A penny you never spend is 2 points at the end.']]},
 {id:'aunts2',title:'Aunts: chips and bowls',on:x2,blocks:[
  ['row',chip('O6'),'Marrow 6','It fills six spaces and costs 22. An orange chip is never upgraded.'],
  ['row',chip('T1'),'Moonbell','It has no number. Its book says how far it moves. It counts as its own colour.'],
  ['line','<b>The bowl.</b> Is your pot full? More chips go into the bowl. They have no power, but white still counts. The bowl scores half its numbers.'],
  ['line','A power for the next chip is lost when the pot fills up.'],
  ['line','Book sets 5 and 6 each have their own black book.']]},
 {id:'still',title:'The Night Distillers',on:()=>boxShown('still'),blocks:[
  ['line','A box you switch on before the game. Each maker picks one of three patients.'],
  ['step','After the brew your essence starts at 0, even if your pot exploded.'],
  ['step','1 for each colour in your pot. White does not count.'],
  ['step','1 more if your whites are exactly 7.'],
  ['step','1 more for each neighbour whose pot exploded.'],
  ['line','Your patient\'s glass at that number is your prize. You may take a lower glass.'],
  ['note','On day 9 there is no prize. Each essence is 1 point.']]},
 {id:'patients',title:'Patients and essence',on:()=>boxShown('still'),blocks:[
  ['row',()=>patSVG('goose',56),'Prizes tonight','Some patients pay at once: Stuck Tune, Goose Stare, Long Tooth.'],
  ['row',()=>patSVG('kite',56),'Help tomorrow','Others keep your essence for the next brew: The Jitters, Root Nose, Kite Ears, Camel Back, Lost Thread.'],
  ['row',I('rat'),'A rat in the glass','Your first chip starts one space further tomorrow.'],
  ['line','Tap the distilling board to read your patient and all ten glasses.'],
  ['note','The Moonbell has four more books here. They go with any set.']]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Empty bag'],['line','You stop. Your last chip still picks your space.'],
  ['heading','Chip powers'],['line','You may turn a power down or take a smaller reward where the game asks.'],
  ['heading','Two players and black'],['line','The black book has its own rule for two.']]},
 {id:'ways',title:'Ways to play',blocks:[
  ['row',()=>avHTML(0,56),'Against the computer','2 to '+(x2()?5:4)+' makers. Rivals are easy, normal or hard.'],
  ['row',()=>avHTML(1,56),'Friends','Hot-seat passes one device. Online, each uses their own.'],
  ['row',()=>avHTML(2,56),'Journey','20 stops, one new thing at each.'],
  ['line','Tap a rival’s small cauldron to watch it. The lightbulb gives a hint. “Practise one rule” is in the menu.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','The rules follow a published push-your-luck bag game. Names, card text and art are ours.'],
  ['line','One face of the bonus die is our guess: a second face with 1 point.'],
  ['line','On the last day nobody shops, so coins turn into points at 5 to 1, also with the buying side of the rack.'],
  ['line','Art and music by Am015-dev. Painted table: PixiJS (MIT licence).']]}];
GXR.init({key:'cauldron-fair',title:'How to play',pages:PAGES,drawer:'rulesd',onClose:()=>schedule(),
  colors:{paper:'#fff8e6',ink:'#3a2616',soft:'#634a35',line:'#e3d2ac',head:'#4a2a22',headInk:'#fff8e6',go:'#f2c230',goInk:'#3a2616'}});
})();

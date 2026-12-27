// ===== The rules book (shell/gx-rules.js): the rules as this game applies them, at most 90 words a page. Pictures are the game's own drawings. =====
(function(){
const rbFood=f=>()=>foodSVG(f),rbEgg=()=>eggSVG(),rbCards=()=>actIcon('cards'),rbBird=id=>()=>artHTML('bird-'+id),rbBack=()=>artHTML('card-back'),rbNest=n=>()=>nestPic(n,0),rbNested=(n,k)=>()=>nestPic(n,k,EGGC[0]),rbCube=()=>cube(0).match(/<svg.*<\/svg>/)[0];
const rbSize=(s,px)=>s.replace('<svg ',`<svg style="width:${px}px;height:${px}px;flex:none" `);
/* one turn: a forest with one bird, a die, the trade, then the bird */
const rbTurn=()=>`<div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;padding:14px 8px;background:#cfe8bd;font-weight:700;font-size:22px"><span style="display:block;width:64px">${artHTML('bird-sun-kinglet')}</span>${rbSize(foodSVG('seed'),34)}+ ${rbSize(foodSVG('fish'),34)}+ ${rbSize(foodSVG('grub'),34)}= 3</div>`;
// a page about a box is there only while that box is on the table: in the running game, or in the choice before it
const on=k=>()=>boxOn(k);
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Draw birds to your forest, grassland and wetland. <b>Most points after 4 rounds wins.</b>'],
  ['row',rbBird('sun-kinglet'),'Birds','Each shows its points.'],
  ['row',rbEgg,'Eggs','1 point each.'],
  ['row',rbFood('any'),'Stored food','1 point each.'],
  ['row',rbBack,'Tucked cards','1 point each.'],
  ['line','Plus your bonus card and the [[goals|round goals]]. Ties go to the most leftover food.']]},
 {id:'turn',title:'Your turn',blocks:[
  ['line','A turn is one cube. Do <b>one</b> thing with it.'],
  ['step','<b>[[play|Play a bird]]</b> from your hand.'],
  ['step','Or <b>use a row</b>: [[forest|forest]], [[grassland|grassland]] or [[wetland|wetland]].'],
  ['step','The cube walks left, and each bird there with a [[powers|brown power]] does its work.'],
  ['row',rbCube,'Cubes','8 turns in round 1, then 7, 6 and 5.']]},
 {id:'forest',title:'Forest: gain food',blocks:[
  ['row',rbFood('any'),'Take food dice','From the birdfeeder. More birds in your forest, more food.'],
  ['row',rbFood('gs'),'Grub or seed','You choose which the die gives.'],
  ['line','An empty feeder: all 5 dice are rolled again. If all dice show the same face, you may throw them all again.'],
  ['line','If a power then wants a food that is not there, the dice are rolled for you.']]},
 {id:'grassland',title:'Grassland: lay eggs',blocks:[
  ['row',rbEgg,'Lay eggs','Put eggs on your birds. More birds in your grassland, more eggs.'],
  ['row',rbNested('bowl',2),'Room in the nest','A bird holds only as many eggs as its card shows.'],
  ['line','Each egg is 1 point. Eggs also pay to play birds further right.']]},
 {id:'wetland',title:'Wetland: draw cards',blocks:[
  ['row',rbCards,'Draw birds','From the tray of 3 face-up birds, or from the deck.'],
  ['row',rbBack,'The tray','It refills at the end of the turn. At the end of a round it is cleared and refilled.'],
  ['line','More birds in your wetland, more cards.']]},
 {id:'rows',title:'What a row gives',blocks:[
  ['table',[['Birds in row','Food','Eggs','Cards'],['0','1','2','1'],['1','1 + trade','2 + trade','1 + trade'],['2','2','3','2'],['3','2 + trade','3 + trade','2 + trade'],['4','3','4','3'],['5','3 + trade','4 + trade','3 + trade']]],
  ['row',rbFood('fish'),'A trade, if you like','A card for 1 more food, a food for 1 more egg, or an egg for 1 more card.'],
  ['line','The trade is offered after the row’s gain, once.']]},
 {id:'play',title:'Play a bird',blocks:[
  ['step','Pay the food on its card. Any 2 food can stand in for 1.'],
  ['step','Pay the eggs its space costs.'],
  ['step','Put it in the leftmost empty space of a habitat it lives in.'],
  ['table',[['Space','1','2','3','4','5'],['Eggs','free','1','1','2','2']]],
  ['line','You choose which food pays, and which of your birds the eggs come from.']]},
 {id:'powers',title:'Bird powers',blocks:[
  ['row',()=>kindIcon('brown'),'Brown: when its row is used','One by one, from right to left.'],
  ['row',()=>kindIcon('white'),'White: when played','Once.'],
  ['row',()=>kindIcon('pink'),'Pink: on other turns','It answers what another player does.'],
  ['line','Every power is your choice: you are asked, bird by bird. <b>Use all</b> says yes for the rest of the row.']]},
 {id:'example',title:'One turn',blocks:[
  ['example',rbTurn,'Your forest has one bird, the Sun Kinglet.'],
  ['step','Use the forest. One bird means <b>1 food die</b>: you take seed.'],
  ['step','That space has a trade: you may now discard a card for <b>1 more</b> die, fish.'],
  ['step','Then the Kinglet’s brown power: <b>1 grub</b> from the supply.'],
  ['step','You end with 3 more food.']]},
 {id:'goals',title:'Round goals',blocks:[
  ['line','Each round ends with a goal. It counts only what its name says.'],
  ['table',[['Round','1st','2nd','3rd'],['1','4','1','0'],['2','5','2','1'],['3','6','3','2'],['4','7','4','3']]],
  ['line','Ties add the tied places and share them, rounded down. Nothing counted scores nothing.'],
  ['line','Friendlier goal board, chosen before you start: 1 point per item, at most 5.'],
  ['line','Then the tray is refreshed and the first player passes on.']]},
 {id:'end',title:'End of the year',blocks:[
  ['line','After round 4, add up:'],
  ['row',rbBird('mist-dove'),'Bird points','And your bonus card.'],
  ['row',rbCube,'Round goals',''],
  ['row',rbEgg,'Eggs','1 point each.'],
  ['row',rbFood('berry'),'Stored food','1 point each.'],
  ['row',rbBack,'Tucked cards','1 point each.'],
  ['line','A tie goes to the most leftover food.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','You get 5 birds, 1 of each food and 2 bonus cards.'],
  ['row',rbBird('moss-quail'),'Keep 5 things','Any mix of birds and food that makes 5.'],
  ['row',rbBack,'Keep 1 bonus card','It scores at the end.'],
  ['line','The <b>First game</b>, in the menu, shows you the way.']]},
 {id:'nests',title:'The five nests',blocks:[
  ['row',rbNest('bowl'),'Bowl nest',''],['row',rbNest('cavity'),'Hole nest',''],['row',rbNest('ground'),'Ground nest',''],['row',rbNest('platform'),'Platform nest',''],['row',rbNest('star'),'Any nest','Counts as each of the four.']],size:[56,56]},
 {id:'food',title:'The five foods',blocks:[
  ['row',rbFood('grub'),'Grub',''],['row',rbFood('seed'),'Seed',''],['row',rbFood('fish'),'Fish',''],['row',rbFood('berry'),'Berry',''],['row',rbFood('rodent'),'Rodent','']],size:[56,56]},
 {id:'solo',title:'Solo: the Rival Flock',blocks:[
  ['line','You always go first. Each Flock turn turns one card. Only this round’s part counts.'],
  ['row',rbBird('slate-jay'),'Play','It keeps the best tray bird that fits its bonus card, or a hidden bird.'],
  ['row',rbCards,'Draw','It clears the tray and keeps a hidden bird.'],
  ['row',rbFood('any'),'Food','It removes every die of one food.'],
  ['row',rbEgg,'Eggs','1 point each.']]},
 {id:'solo2',title:'The Flock’s score',blocks:[
  ['line','For each round goal it has a set count that grows by round.'],
  ['line','Its pink icon fires all your pink powers.'],
  ['line','Its hidden birds score 3, 4 or 5 points: easy, normal, hard.'],
  ['line','Its bonus card scores nothing. A tie with you counts it as having 2 leftover food.'],
  ['line','It has no food or hand, so powers for everyone, or for who has fewest birds, leave it out. You cannot copy its power.']]},
 {id:'box',title:'What is in the box',blocks:[
  ['table',[['Cards','How many'],['Birds','180, of them 10 for quick first games'],['Bonus cards','26'],['Round goals','16, on 8 double tiles']]],
  ['row',rbBird('tidal-warbler'),'All cards','In the menu, under Read, you can look at each one.']]},
 {id:'x1',on:on('x1'),title:'Extra box: Old World birds',blocks:[
  ['line','81 birds, 5 bonus cards and 10 round goals join the piles.'],
  ['row',()=>kindIcon('teal'),'Hourglass: when a round ends','These birds work after the last cube, before the round goal is scored.'],
  ['row',rbBird('amber-heron'),'Wide birds','Lie over 2 spaces of a row for the price of 1.'],
  ['row',rbBird('storm-harrier'),'On top','Four hunters may be laid free on a bird of yours. It becomes a tucked card, its eggs and food go away.'],
  ['line','Some goals give points for nothing: read what they count.']]},
 {id:'x2',on:on('x2'),title:'Extra box: Southern Isles',blocks:[
  ['line','95 birds, 5 bonus cards, 8 round goals, new dice and new mats.'],
  ['row',rbFood('nectar'),'Nectar','Pays for any 1 food. You start with 1. All you still have is lost when a round ends.'],
  ['row',rbCube,'Spent nectar','Lies by the row it paid in. At the end, for each row: most spent 5 points, second 2.'],
  ['line','Solo: the Flock starts with 3, 4 or 5 spent nectar in each row (easy, normal, hard). When a round ends, two of its cards are turned: a goal cube adds 1 to the row beside it, a crossed cube takes 1 away.'],
  ['line','Solo: your brown powers also pay the Flock in tokens. What it would gain: 1 for a food or a die, 2 for a nectar or a card, 3 for an egg. Food you give it: 2, a nectar 3. At the end 5, 4 or 3 tokens make an egg, by level.'],
  ['row',()=>kindIcon('yellow'),'Yellow: at the end of the game','Works once, after round 4.'],
  ['line','Birds that cannot fly have no wings to measure: they fit where a power asks for any wing size.']]},
 {id:'x2mats',on:()=>boxOn('x2')||boxOn('mats'),title:'The new mats',blocks:[
  ['table',[['Birds in row','You gain','Trades'],['0','1','1'],['1','2','0'],['2','2','1'],['3','2','1, grassland 2'],['4','3','1'],['5','4','0']]],
  ['row',rbFood('any'),'New dice, new birds','With 1 or 3 birds in the forest or wetland, you may first pay 1 food to throw all dice again, or to renew the birds for sale.'],
  ['line','Trades: a card for food. A card or a food for an egg. An egg or a nectar for a card.'],
  ['line','You can also play with these mats alone.']]},
 {id:'x3',on:on('x3'),title:'Extra box: Eastern birds',get blocks(){return [
  ['line','90 birds and 11 bonus cards, enough for a game of 1 or 2 without any others. The bonus card for names from the sky stays out.'],
  ['row',rbBird('dapper-weaver'),'New powers','Push your luck with dice or cards, give a card away, use a neighbour’s power, score a bonus card early.'],
  (boxOn('x2')||boxOn('x6'))&&['row',rbFood('nectar'),'With nectar','A bird that stores any food may store nectar too: then it is not lost.'],
  !boxOn('x2')&&['line','Solo: when a power of yours gives something away, the Flock stores 2 tokens for it (1 if it would have to pay). At the end 5, 4 or 3 tokens make an egg, by level.']].filter(Boolean)}},
 {id:'x5',on:on('x5'),title:'Extra box: Regional birds',blocks:[
  ['line','150 birds, 25 from each of six parts of the world. They join the bird deck; nothing else changes.'],
  ['row',rbFood('any'),'Food that pays later','Some birds store food that you may spend: to play a bird, for a power, or any time. The card says when.'],
  ['row',rbCards,'Discarded cards count','Some birds look at the last discarded bird, or bring old birds and bonus cards back.'],
  ['row',()=>kindIcon('yellow'),'Counts twice','One bird counts twice for each bonus card that it fits.'],
  ['line','A bonus card laid open scores for every player at the end.']]},
 {id:'x6',on:on('x6'),title:'Extra box: Hummingbird Garden',blocks:[
  ['line','111 birds, 8 bonus cards, 8 round goals, 40 small hummingbirds and nectar, which pays for any food. Here nectar is not lost.'],
  ['row',rbBird('larch-hermit'),'After you use a row','Its birds work first. Then, if the place at its left end is empty, attract a hummingbird from the garden and get its gift. If the place is full, return that hummingbird to the garden.'],
  ['row',()=>groupIcon('mango'),'Return one','Its group goes 1 step up on your board. Lay it on another hummingbird and you may move that one’s group instead.'],
  ['row',rbCube,'The five tokens','Each starts at −3 and can climb to 10 points. A marked step gives one more hummingbird action. A full group passes its step to any other.'],
  ['line','When a turn ends the garden is filled up. When a round ends all five are new.'],
  ['line','Solo: after each Flock turn one of its ten garden cards moves a hummingbird, and that group’s token goes up. Or it rains and nothing moves.'],
  ['line','Solo: the goals of this box come only in rounds 1 and 3. What the Flock counts in rounds 2 and 4 is not known.'],
  ['line','Hummingbirds count as birds for goals and bonus cards that look at beaks. A place without one never counts as the next free space.'],
  ['line','You can play with the birds alone, or one turn shorter each round. With 6 or 7 players the hummingbirds stay in the box.']]},
 {id:'pair',on:on('pair'),title:'The pair map (2 players)',blocks:[
  ['line','Each bird you play also puts a token on the map: on a free space of that habitat that fits the bird.'],
  ['row',rbNest('ground'),'It fits by','its nest, a food you paid, its wings (50 cm or more, or under), or the way it looks.'],
  ['row',rbCube,'Gifts','9 spaces give a food, an egg or a card.'],
  ['line','No space, or none you like? Keep the token. Later it buys new dice or new birds, once.'],
  ['line','Goals count tokens: only the leader scores, 2, 3, 4 and 5 points. The other one starts the next round.'],
  ['line','At the end: 1 point for each token in your largest group.'],
  ['line','Solo: the Flock puts a token down after a bird or a draw. The marks of the other rounds on its card say in which corner it starts to look and, after a draw, for what. Nothing fits: no token.']]},
 {id:'big',on:on('big'),title:'The big table (6 or 7 players)',blocks:[
  ['line','Two groups, each with its own birds for sale, deck and feeder. You see the ones of your group.'],
  ['line','Two players are at work at a time, one of each side. A power that gives something to the other one works when that turn is over.'],
  ['row',()=>kindIcon('pink'),'Pink birds','Never work for a player who is at work.'],
  ['table',[['Round','1st','2nd','3rd','4th','5th'],['1','5','2','1','',''],['2','6','3','2','1',''],['3','7','4','3','2','1'],['4','8','5','4','3','2']]],
  ['line','Ties are friendly: all get the full points, and the next place is still paid.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Numbers and powers follow a published bird card game, counted card by card.'],
  ['line','The birds, names, pictures and wing widths are ours, and so are the words the four name cards look for, and the Flock’s cards.'],
  ['line','Food, egg and cube icons: game-icons.net by Lorc and Delapouite, CC BY 3.0.']]}];
GXR.init({key:'perch-and-plume',title:'How to play',pages:PAGES,drawer:'rulesd',
  colors:{paper:'#fffdf6',ink:'#2b2135',soft:'#5b4f66',line:'#e6dcc4',head:'#2b2135',headInk:'#fffdf6',go:'#ffcf3f',goInk:'#2b2135'}});
})();

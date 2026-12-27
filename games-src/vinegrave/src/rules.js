// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and data.js; at most 90 words a page. =====
(function(){
const res=k=>()=>PIC.res(k),trav=k=>()=>PIC.trav(k),card=id=>()=>PIC.obj(id),site=t=>()=>PIC.site(t),guard=id=>()=>PIC.guard(id),idol=id=>()=>PIC.idol(id);
const pawn=()=>PIC.pawn(HEX[0]),glass=()=>PIC.glass('#f2bb3b'),note=()=>PIC.note('#f2bb3b');
// one real discovery: Fern Steps with the Sun Idol on it, and the Ash Jaguar that wakes
const example=()=>{const box=(pic,w,name)=>`<span style="display:flex;flex-direction:column;align-items:center;gap:4px;width:${w}%"><span style="display:block;width:100%;aspect-ratio:5/4">${pic}</span><b style="font-size:15px;text-align:center">${name}</b></span>`;
  return `<div style="display:flex;width:100%;min-width:300px;gap:3%;justify-content:center;align-items:flex-end;padding:12px 8px;box-sizing:border-box">${box(PIC.idol('idol-sun'),26,'Sun Idol')}${box(PIC.site('fern-steps'),40,'Fern Steps')}${box(PIC.guard('ash-jaguar'),28,'Ash Jaguar')}</div>`};
// what lies on the table: the running game, or the choice on the title. A page or a line about a box that is off is not shown
const on=k=>{const st=document.getElementById('start'),run=typeof G!=='undefined'&&G&&st&&st.hidden,b=BOXES(),any=(...L)=>L.some(on);
  if(k==='climb4')return any('mimic','ember');if(k==='climb5')return any('cascade','root');if(k==='climb7')return any('night','day');if(k==='second')return any('x5','lead5','climb5');
  if(run){const x=G.x||{},lead=L=>G.p.some(p=>p.lead&&L.includes(p.lead));return k==='lead'?lead(V.LEADS):k==='lead5'?lead(V.LEADS5):k==='goals'?!!G.goals:k==='fierce'?!!(G.rival&&G.rival.fierce):k==='tale'||k==='saga1'?!!VG.ST.on(G)&&(VG.ST.on(G).ch>10)===(k==='saga1'):['x4','x5','x7','x8','red','swap'].includes(k)?!!x[k]||(k==='x5'&&!!VG.ST.on(G)&&VG.ST.on(G).ch<11):G.track===k}
  if(k==='swap')k='lead';
  if(k==='saga1')return alone()&&s1On();return k==='goals'||k==='fierce'||k==='tale'?alone():V.CLIMBS[k]?b.track===k||b.track==='any':!!b[k]};
window.tableHas=on;const pair=(a,b,both)=>on(a)&&on(b)?both:V.CLIMBS[on(a)?a:b].name;const lines=L=>L.filter(Boolean);
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Have the <b>most points</b> after 5 rounds.'],
  ['row',()=>PIC.temple(),'The temple','Climb to it. Temple tiles score too.'],
  ['row',idol('idol-sun'),'Idols','Found on hidden places.'],
  ['row',guard('ash-jaguar'),'Guardians','Beat them for 5 points each.'],
  ['row',card('gold-mask'),'Your cards','Most are worth points.'],
  ['row',card('dread'),'Dread','Costs points.'],
  ['note','A tie goes to whoever reached the temple first, then to the higher climb.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','Take as many [[free|free actions]] as you like.'],
  ['step','Take <b>one</b> main action: [[dig|dig, discover]], [[guard|beat a guardian]], [[buy|buy or play a card]], or [[climb|climb]].'],
  ['step','The next player goes.'],
  ['line','<b>Pass</b> when nothing good is left. The round [[round|ends]] when all have passed.'],
  ['note','On the screen, the game suggests which cards pay a trip. Touch a card to change it.']]},
 {id:'dig',title:'Dig and discover',blocks:[
  ['row',pawn,'Dig','Put an explorer on a free place, pay the trip, take its goods.'],
  ['row',site('c-road'),'Camp sites','Always open: 2 coins, 2 compasses, 2 tablets, 1 arrowhead, or a jewel for using up a card.'],
  ['row',()=>PIC.hidden(1,1),'Discover','Pay 3 compasses for a ruin, 6 for a deep one, and the trip.'],
  ['line','You take the idol and its gift, then the goods. A guardian wakes.']]},
 {id:'guard',title:'Guardians',blocks:[
  ['row',guard('ash-jaguar'),'Beat it','Your explorer must stand beside it. Pay its price.'],
  ['row',trav('boot'),'Some ask more','A trip sign, or a card from your hand.'],
  ['row',idol('idol-star'),'You get','5 points and a gift you can use once, when you like.'],
  ['line','If your explorer still stands beside a guardian when the round ends, you get a Dread card.']]},
 {id:'buy',title:'Buy and play cards',blocks:[
  ['row',card('journal'),'Items','Cost coins and go under your deck.'],
  ['row',card('gold-mask'),'Artifacts','Cost compasses and work at once. From your hand one costs a tablet.'],
  ['row',card('grant'),'Play a card','Use its effect, or pay a trip with its sign. Never both.'],
  ['row',res('coin'),'Stall','Open the Stall to see what is for sale.']]},
 {id:'free',title:'Free actions',blocks:[
  ['row',card('grant'),'Lightning cards','Patron Letter gains a coin and Trail Notes a compass. Some items are free too.'],
  ['row',()=>PIC.help('digger'),'Helpers','Once a round. The Buyer is a main action.'],
  ['row',idol('idol-moon'),'Idol in a shrine','Gives one of five gifts: a coin for a jewel, an arrowhead, 2 tablets, a coin and compass, or a card.'],
  ['row',guard('moss-golem'),'Guardian gift','From a guardian you beat.']]},
 {id:'trips',title:'Trips and signs',blocks:[
  ['row',trav('boot'),'Boot','Any sign pays it.'],
  ['row',trav('car'),'Jeep','Only a Jeep or a Plane.'],
  ['row',trav('ship'),'Boat','Only a Boat or a Plane.'],
  ['row',trav('plane'),'Plane','Pays any trip. 2 coins hire one.'],
  ['line','Some cards show two signs. Signs from helpers and gifts last until your turn ends.']]},
 {id:'climb',title:'The climb',blocks:[
  ['row',glass,'Magnifier','A coin or a compass on each step, a card on step 6.'],
  ['row',note,'Notebook','Helpers on steps 1 and 2, gold training on 3 and 4, then 3 compasses, a free artifact, a guardian beaten for nothing.'],
  ['line','Move one of them a step and pay that bridge. The notebook never passes the magnifier. Seven steps, then the temple.'],
  ['line','The first marker on a stone takes its extra. In the temple each climb buys a tile.']]},
 {id:'round',title:'End of a round',blocks:[
  ['step','Explorers come home. One beside a guardian brings a Dread card.'],
  ['step','Cards you laid down are shuffled and go under your deck. Your deck is never shuffled inside a round.'],
  ['step','Helpers are ready again. You draw up to 5.'],
  ['step','At the stall the two cards beside the moon leave, and there is one more artifact.'],
  ['note','When you pass, you choose which cards in hand to keep.']]},
 {id:'words',title:'Words on the cards',blocks:[
  ['table',[['Words','Meaning'],['Go','Dig or discover now. The signs beside it are paid.'],['Use a camp or ruin','Get what it gives without going there.'],['Tablet › arrowhead › jewel','Change one of yours one step up.'],['Once','The card leaves the game when played.'],['Drop 1','A card from your hand or played leaves the game.'],['Pass','You get more, and your round ends.']]]]},
 {id:'score',title:'Points',blocks:[
  ['table',[['Where','Points'],['Magnifier steps 1 to 7','1, 2, 4, 6, 9, 12, 16'],['In the temple, by arrival','23, 21, 20, 19'],['Notebook steps 1 to 7','0, 1, 2, 4, 6, 8, 10'],['Temple tiles','2, 6 or 11'],['Each idol','3'],['Each guardian','5'],['Empty shrines','1, 2, 3, 4'],['Dread card / fear tile','−1 / −2']]],
  ['line','Cards score as printed.']]},
 {id:'example',title:'One discovery',blocks:[
  ['example',example,'You have 4 compasses and an arrowhead.'],
  ['step','Pay 3 compasses and a Jeep. Your explorer finds Fern Steps.'],
  ['step','Sun Idol: 1 tablet. Then 1 coin, 1 tablet and a card.'],
  ['step','Ash Jaguar wakes. Next turn pay 1 compass and your arrowhead.'],
  ['line','Idol 3 and guardian 5: <b>8 points</b>.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',pawn,'Two explorers','Each player has two.'],
  ['row',card('dread'),'Your deck','Patron Letter and Trail Notes, two of each, and 2 Dread cards. You hold 5.'],
  ['row',res('coin'),'Start goods','Who starts is drawn. First: 2 coins. Second: 1 coin, 1 compass. Third: 2 coins, 1 compass. Fourth: 1 coin, 2 compasses.'],
  ['row',idol('idol-owl'),'Shrines','Four, all empty: 10 points at the start.'],
  ['line','Hidden places wait with their idols face up.']]},
 {id:'far',title:'The far shore',blocks:[
  ['line','The island\'s second side: pick it under <b>Rivals and island</b> on the title. Other trips and another climb.'],
  ['line','Step 4 costs an idol not in a shrine. The magnifier rescues a lost explorer: a helper, tired this round.'],
  ['line','Magnifier steps 6 and 7 give a Dread card. On 7, pick an extra.'],
  ['table',[['','Steps 1 to 7'],['Magnifier','1, 2, 3, 4, 5, 10, 15'],['Notebook','0, 3, 4, 5, 8, 12, 15']]],
  ['line','Temple tiles: a compass and 2 tablets, a jewel, or a coin and arrowhead.']]},
 {id:'many',title:'More or fewer players',blocks:[
  ['row',site('c-spring'),'3 and 4 players','Camps get a second space for two Boots: two camps with 3, all five with 4.'],
  ['heading','Alone'],
  ['line','You are second. A rival crew plays 10 tiles a round, one after each of your main actions. 5 block a place. 5 discover, climb, hunt and buy.'],
  ['line','Its level, 0 to 5, is the number of <b>bold</b> tiles: they buy the best card and still act in round 5. An arrow on the next tile settles every tie.']]},
 {id:'alone',on:()=>on('goals')||on('fierce'),title:'Alone: two add-ons',blocks:[
  ['line','Pick <b>Alone</b> on the title: they lie right below it.'],
  ['heading','Goals of the crew'],
  ['line','Each round 2, 3 or 4 of five goals lie open. If the crew is first, it takes 2 points. If you are first, nobody does.'],
  ['heading','Fierce crew'],
  ['line','Levels 6 to 10 bring fierce tiles. They buy two cards, climb twice in round 5, and make each idol worth 1 more. A fierce hunt also moves a notebook, never above the magnifier.']]},
 {id:'boxes',title:'More for the table',on:()=>['x4','x5','x7','x8','lead','lead5','red','climb4','climb5','climb7'].some(on),get blocks(){return lines([
  ['line','Pick them on the title: <b>Rivals and island</b>, then <b>More for the table</b>. Your first game is without them, and any mix works.'],
  on('x4')&&['row',card('balloon'),'New finds','18 items, 11 artifacts, 5 guardians, 8 ruins, 4 idols and 3 helpers join the stacks.'],
  on('lead')&&['row',()=>PIC.leader('hawker'),'[[leaders|Leaders]]','Own cards, own shrines, one special power.'],
  on('climb4')&&['row',()=>PIC.temple(),'[[temples|'+pair('mimic','ember','Two climbs')+']]','Laid over either shore.'],
  on('red')&&['row',card('almanac'),'Red moon','Each round, two items and two artifacts beside the moon leave the stall, not one of each.'],
  on('x7')&&['row',()=>PIC.lantern('#2bb3a6'),'New pieces','Guardians, ruins, helpers and idols of the night and day box.'],
  on('x8')&&['row',card('two-face'),'[[later|Later cards]]','20 items, 30 artifacts and 2 deep ruins join the stacks.'],
  on('climb7')&&['row',()=>PIC.lantern('#2bb3a6'),'[[temples3|'+pair('night','day','Night and day temples')+']]','An island of its own.'],
  on('second')&&['line','More in [[second|the second story box]].']])}},
 {id:'leaders',on:()=>on('lead'),title:'Leaders',blocks:[
  ['line','You get your leader\'s four cards and two Dread. Fill shrines in any order. The five gifts fit in each; your own gift only in a <b>blue</b> one.'],
  ['row',()=>PIC.leader('marshal'),'Marshal','Three explorers. Main action, once a round: one stays in camp and uses a waiting helper\'s silver skill.'],
  ['row',()=>PIC.leader('hawker'),'Hawker','The hawk flies one place each round. Call it back for that gift or an earlier one.'],
  ['row',()=>PIC.leader('patron'),'Patron','A coin in rounds 2 to 5. Parcel Post brings a bought item to your hand.']]},
 {id:'leaders2',on:()=>on('lead'),title:'Three more leaders',blocks:[
  ['row',()=>PIC.leader('scholar'),'Scholar','Buys artifacts from the shelf too; empty, it fills once more. Goods in the case only buy and use artifacts.'],
  ['row',()=>PIC.leader('rambler'),'Rambler','One explorer. A snack sends her from place to place: one free, one for a coin, from round 3 one for a compass. No way back this round, no Dread left behind.'],
  ['row',()=>PIC.leader('seer'),'Seer','One Dread more each round. Dropped Dread burns: 2 give a coin and a compass, 3 an artifact for 3 less, 4 beat a guardian.']]},
 {id:'temples',on:()=>on('climb4'),get title(){return pair('mimic','ember','Two climbs')},get blocks(){return lines([
  ['line','Some bridges also cost a trip sign or a hand card. One step below the temple you may buy a 6 or a 2, two steps below a 2.'],
  on('mimic')&&['heading','Ape stairs'],
  on('mimic')&&['line','The magnifier uses an artifact on its way; the notebook goes around in two steps. Extras are hidden stacks: look and pick one.'],
  on('ember')&&['heading','Fire mountain'],
  on('ember')&&['line','A guardian bars step 4. Nobody passes until it is beaten, and each marker beside it brings a Dread card at night. Step 6: the notebook uses a free ruin, then the volcano takes it.']])}},
 {id:'second',title:'The second story box',on:()=>on('second'),get blocks(){return lines([
  on('x5')&&['row',card('motorbike'),'More finds','21 items, 13 artifacts, 3 guardians, 5 ruins, 8 idols and 4 helpers join the stacks.'],
  on('x5')&&['row',()=>PIC.encBack(2),'[[enc|Encounters]]','Five new ruins make you draw one.'],
  on('lead5')&&['row',()=>PIC.leader('reporter'),'[[leaders3|Reporter and tinkerer]]','Two more leaders, and two simple ones.'],
  on('climb5')&&['row',()=>PIC.temple(),'[[temples2|'+pair('cascade','root','Two more climbs')+']]','Laid over either shore.'],
  on('tale')&&['row',card('patched-plane'),'[[tale|The second story]]','Six chapters, alone or two together against a crew.']])}},
 {id:'tale',on:()=>on('tale'),title:'The second story',blocks:[
  ['line','Each chapter has a <b>goal</b>. Miss it and you play again, or go on with −10 and a handicap.'],
  ['line','<b>Three tasks</b> bring cards on top of your deck. Tasks and encounters bring signs for your paths; a gold ring there is a card for the next chapter.'],
  ['line','Your score minus the crew\'s is the chapter score. Paths and total decide one of twelve endings.'],
  ['line','You start rounds 1, 3 and 5. The chapter card beside your finds shows the goal, the tasks and the rules.'],
  ['heading','Two players together'],
  ['line','Two people on one screen, or you and a computer partner. Goals and tasks are for both. The chapter score is <b>half of your points together</b> minus the crew\'s.'],
  ['line','A <b>message bird</b> brings your partner 1 of your goods, free. It stays there until the next round. The partner button beside your finds shows it.'],
  ['line','Either of you may use a kept meeting and take the card of a task. The start goes round: first player, second player, crew.']]},
 {id:'saga1',on:()=>on('saga1'),title:'The lost scholar',blocks:[
  ['line','Four chapters alone against a crew, with the pieces of the base box. The crew starts every round.'],
  ['line','Reach <b>every goal</b> of a chapter within 5 rounds to go on, also with fewer points. Else play it again.'],
  ['line','Your points and tasks minus the crew\'s are the chapter score. The sum of four decides the ending.'],
  ['line','The chapter card beside your finds shows goals, tasks and the rules. What you carry over depends on your tasks.']]},
 {id:'enc',on:()=>on('x5'),title:'Encounters',blocks:[
  ['line','An encounter has two sides. Take the left one <b>now</b>, and the card is gone.'],
  ['line','Or <b>keep it</b>: it lies among your finds. With a bolt it is free, even at once. Without one it is your main action. Then it is gone.'],
  ['line','Goods on a marker come to you when it climbs. Goods kept for one use pay only for that.']]},
 {id:'leaders3',on:()=>on('lead5'),title:'Reporter and tinkerer',blocks:[
  ['row',()=>PIC.leader('reporter'),'Reporter','Stand at a ruin and pay one of its trip signs: an article, free, once a place. Print it on a paper for a gift, once each, rows from the top. His notebook may be one step ahead.'],
  ['row',()=>PIC.leader('tinkerer'),'Tinkerer','A turn moves the wheel a quarter. Silver: one of the two silver cogs on the right. Gold: the gold cog there, or both silver ones. A new gold cog in rounds 1, 3 and 5; a monkey from round 3.']]},
 {id:'temples2',on:()=>on('climb5'),get title(){return pair('cascade','root','Two more climbs')},get blocks(){return lines([
  on('cascade')&&['heading','Water stairs'],
  on('cascade')&&['line','Water covers one price on steps 3 and 7 and slides when somebody climbs there. Behind it lie ruins: a magnifier uses one. From step 7 an arrowhead, a jewel and an idol lead straight to the temple.'],
  on('root')&&['heading','Root caves'],
  on('root')&&['line','A notebook picks a hidden idol on steps 3 and 5. A magnifier may give an unused idol to a pedestal there for its gift; each pedestal takes one. Step 6 costs an artifact.']])}},
 {id:'temples3',on:()=>on('climb7'),get title(){return pair('night','day','Night and day temples')},get blocks(){return lines([
  ['line','An island of its own: other camps, other trips, another climb.'],
  on('night')&&['heading','Night'],
  on('night')&&['line','Dark tablets pay like tablets. With one of them and a marker higher up you use an <b>altar</b>: lay an artifact there or use the one that lies there. The most tablets on an altar win its points, but each one costs points at the end.'],
  on('day')&&['heading','Day'],
  on('day')&&['line','Buy day tiles where your markers stand; two make one more shrine. A <b>way into the rock</b> keeps your magnifier for good, and a lantern climbs from the bottom.']])}},
 {id:'later',on:()=>on('x8'),title:'Later cards',blocks:[
  ['row',card('river-fins'),'+1 action','After it you take one more main action this turn.'],
  ['row',card('grief-coins'),'Per Dread','Cards in hand and play area count, at most 3. No Dread cards left: you take a fear tile. It counts too.'],
  ['row',card('dark-goblet'),'Dark things','They cost points, and bring Dread when they are dropped for good.'],
  ['row',card('altar-jewel'),'Offering rings','Pay in any mix of coins and compasses.'],
  ['line','"This round" works as often as you like. The <b>Tea Service</b> wins a tie for its owner, played or not.']]},
 {id:'signs2',on:()=>on('x4')||on('x5')||on('x7')||on('x8')||on('lead')||on('lead5'),title:'Signs of the new finds',blocks:[
  ['table',[['Words','Meaning'],['Stall −1','One card of the stall leaves the game.'],['Ready','A used guardian gift works once more.'],['Gift off','Turn down an unused gift as a price.'],['Look 4','Drop up to two of your next four cards, or keep one.'],['See 2','On a discovery this turn, draw two and keep one.'],['0+, 1+, 3+','What you have reached: pick one of those.']]],
  ['line','A gift that says \"instead\" may be used either way.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Names, words and pictures are ours.'],
  ['line','Cards, places, guardians, idols and helpers do what the published ones do, at the same price and for the same points.'],
  ['note','<b>All cards</b>, in Settings, shows every card, guardian and place.']]}];
GXR.init({key:'vinegrave',title:'Rules',pages:PAGES,drawer:'rulesd',
  colors:{paper:'#fff8e8',ink:'#3a2a1c',soft:'#5c4a3a',line:'#e6d3a8',head:'#24493a',headInk:'#fff3d6',go:'#f2bb3b',goInk:'#3a2a1c',tile:'#f6e6bd'}});
})();

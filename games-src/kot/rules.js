// ===== The rules book (shell/gx-rules.js). An expansion has its page only when it is in play (before a game: when it is switched on). =====
(function(){
const ruleOn=k=>k==='xp'?(G&&!UI.info?G.xp:UI.xp)!=='base':G&&!UI.info?(k==='evo'?!!G.evoOn:exOn(k)):k==='evo'?UI.evo:!!UI.ex[k]&&(k!=='duo'||UI.n===2);
const rlDie=f=>()=>`<svg viewBox="-10 -10 80 80"><rect x="-6" y="-6" width="72" height="72" rx="13" fill="#fff" stroke="#1a1320" stroke-width="4"/><svg width="60" height="60">${faceSVG(f)}</svg></svg>`,rlIc=k=>()=>pnIcon(k),rlCard=id=>`media/pc-${id}.webp`,L=t=>['line',t],H=t=>['heading',t];
const rlEx={
  cult:[['row',rlDie('E'),'Four of a kind','Resolve four of a kind to gain a cultist. You can gain one for each face.'],['row',rlIc('H'),'Spend a cultist','On your turn it gives a heart, an energy or an extra reroll.']],
  tower:[['row',rlDie('1'),'Climb','Be in the city already, then resolve four 1s to climb one level of the Spire.'],['row',rlIc('H'),'Levels 1 and 2','They give hearts and energy each turn.'],['row',rlIc('crown'),'The top','Reaching it wins at once.']],
  bers:[['row',rlDie('C'),'Four claws','You go on a rampage. You then roll the rampage die as well.'],['row',rlDie('H'),'Calm down','Healing with hearts ends the rampage.']],
  wick:[['row',rlDie('1'),'Three 1s','Each set gives 2 menace.'],['row',rlDie('2'),'Three 2s','Each set gives 1 menace.'],L('The gauge stops at 10. At 3, 6 and 10 menace you take a menace tile.')],
  cost:[['row',rlCard('c_pirate'),'A costume','Everyone starts in a costume with a power.'],['row',rlDie('C'),'Take one','Smash a monster with three or more claws to buy its costume off its back.']],
  curse:[L('A curse changes the rules for everyone.'),['row','media/back-brass-beetle.webp','The Brass Beetle','It protects its holder from some curses.'],L('<b>The Omen Die</b> can swap the curse, punish you or bless you.')],
  duo:[L('With only two monsters the city pays energy, not stars.'),['row',rlIc('E'),'Moving in','1 energy instead of 1 star.'],['row',rlIc('E'),'Starting your turn there','1 energy instead of 2 stars.']],
  evo:[L('Each monster has 8 evolutions of its own. You start with one of two, and only you can see it.'),['row',rlDie('H'),'A new one','Whenever you resolve three or more hearts, even in the city, look at two more and keep one.'],
    ['row',rlCard('evo11'),'Permanent','It stays in play.'],['row',rlCard('evo12'),'Temporary','It is used once.'],L('Some are played from your hand at a special moment. You are asked when you can.')]};
const RULE_PAGES=()=>{const goal=G&&!UI.info?GOAL():20;return [
 {id:'win',title:'How you win',blocks:[L(`Be the first to <b>${goal} stars</b> and survive your turn, or be the last monster standing.`),L('If everyone falls at once, nobody wins.'),
  ['row',rlIc('star'),'Stars','You get them from the [[dice|dice]] and from [[city|the city]].'],['row',rlIc('H'),'Hearts','You start with 10. At 0 you are out.'],['row',rlIc('E'),'Energy','It buys [[cards|power cards]].']]},
 {id:'turn',title:'Your turn',blocks:[
  ['step','<b>Roll.</b> Throw all six dice. Tap the ones you want to keep and roll the rest again, up to twice. You may reroll dice you kept earlier.'],['step','<b>Smash.</b> Tap SMASH! to use the dice: stars, energy, hearts and claws.'],
  ['step','<b>The city.</b> If Downtown is empty, you must move in. That gives 1 star.'],['step','<b>Buy.</b> Spend energy on power cards, or save it for later.'],['step','<b>End.</b> Tap End turn. Then the next monster goes.']]},
 {id:'dice',title:'What the dice give you',blocks:[
  ['row',rlDie('1'),'Three 1s: 1 star','Each extra 1 adds 1 star.'],['row',rlDie('2'),'Three 2s: 2 stars','Each extra 2 adds 1 star.'],['row',rlDie('3'),'Three 3s: 3 stars','Each extra 3 adds 1 star.'],
  ['row',rlDie('E'),'Energy: 1 each','You buy power cards with it.'],['row',rlDie('C'),'Claw: 1 damage each','From the city you hit everyone outside. From outside you hit the city.'],['row',rlDie('H'),'Heart: heals 1 each','Up to 10 hearts, and not while you are in the city.']]},
 {id:'example',title:'One roll, step by step',blocks:[
  ['example',()=>`<svg viewBox="-6 0 432 74">${['3','3','3','3','E','C'].map((f,i)=>`<svg x="${i*70}" y="4" width="66" height="66" viewBox="-10 -10 80 80"><rect x="-6" y="-6" width="72" height="72" rx="13" fill="#fff" stroke="#1a1320" stroke-width="4"/><svg width="60" height="60">${faceSVG(f)}</svg></svg>`).join('')}</svg>`,'You are outside the city and keep these six dice.'],
  ['step','Three 3s give 3 stars. The fourth 3 adds 1. You gain <b>4 stars</b>.'],['step','You gain <b>1 energy</b>.'],['step','The claw does <b>1 damage</b> to the monster in the city. It may stay or [[city|yield]].']]},
 {id:'city',title:'The city',blocks:[
  ['row',rlIc('crown'),'The crown','It marks the monster in Downtown.'],['row',rlIc('star'),'Why go in','Moving in gives 1 star. Starting your turn there gives 2. Your claws hit every monster outside.'],
  ['row',rlIc('ko'),'Why get out','Hearts do not heal you there, and everyone outside is hitting you.'],['row',rlIc('out'),'Yield','When claw dice hit you in the city, you may leave. You still take the damage, and the monster that hit you moves in.']]},
 {id:'harbor',title:'The Harbor',blocks:[L('With 5 or 6 monsters the Harbor is a second place in the city.'),L('You move there when Downtown is taken and the Harbor is empty.'),L('It closes when only four monsters are left.')]},
 {id:'cards',title:'Power cards',blocks:[L('Three cards are for sale. Pay their price in energy after you use your dice.'),['row',rlCard('acid'),'Permanent','It stays with you.'],['row',rlCard('carpet'),'One-shot','It happens at once.'],['row',rlIc('card'),'Save for later','It waits for its moment.'],
  H('New cards'),L('For 2 energy, throw away the three cards for sale and deal three fresh ones.')]},
 {id:'xp',title:'Brainjack',on:'xp',blocks:[L('Every monster starts with 1 Brainjack token.'),H('Steal a roll'),L('When another monster finishes rolling, you may spend a token and use its dice as if they were yours. You then move and buy as usual. The other monster rolls again from the start.'),
  H('Two ways to play'),L('The Taster mixes the 24 new cards into the classic deck. The Full Set uses only the new cards.')]},
 {id:'xpk',title:'Brainjack cards',on:'xp',blocks:[L('You keep these until their moment, use them once, then discard them. You are asked when you can.'),['table',[['Word','What it does'],...Object.entries(KWHELP).map(([k,v])=>[KWN[k],esc(v)])]]]},
 ...EXPS.map(e=>({id:e.k,title:e.n,on:e.k,blocks:rlEx[e.k]||[L(esc(e.d))]})),
 {id:'cases',title:'Special cases',blocks:[H('Who starts'),L('The first player is picked at random, not by a dice roll-off.'),H('When the win counts'),L('The stars are checked when the active monster ends its turn. It must survive the turn.'),
  H('Order of the dice'),L('Stars and energy come first. When a monster you hit can strike back, you are asked whether hearts or claws come next. Settings can ask you every time.'),H('Unclear cards'),L('Where the text of an expansion card was unclear, one reading is used for everybody.')]},
 {id:'online',title:'Play online',blocks:[['step','Open Options on the start screen and press <b>Host a game</b>.'],['step','Share the invite code.'],['step','Friends open the same page, type the code and press <b>Join a game</b>.'],
  L('The page of the host runs the game. If the host leaves, the player in the lowest seat takes over. At worst the current roll is played again.'),L('The computer fills empty seats and plays for anyone who drops out until they come back.')]},
 {id:'keys',title:'Keys',blocks:[['table',[['Key','What it does'],['R','Reroll'],['Space','Use the dice, or end the turn'],['1 to 8','Keep a die'],['H','Suggest dice'],['P','Pause the computer']]]]},
 {id:'about',title:'About this version',blocks:[L('All 66 classic cards, the 24 Brainjack cards, 72 evolutions, 12 costumes, 24 curses and 10 menace tiles follow the published cards.'),
  L('Names, pictures, card wording and the Journey are ours. A Journey stop may add its own rule. The card of the stop says so.'),L('Extra monsters sold on their own and promo cards are left out.')]}
 ].filter(p=>!p.on||ruleOn(p.on)).map(({on,...p})=>p)};
GXR.init({key:'crown-city-smash',title:'Rules',pages:RULE_PAGES,drawer:'dr-rules',opens:'[data-a="rules"]',onOpen:()=>{UI.rules=true},onClose:()=>{UI.rules=false;if(typeof schedule==='function')schedule()},
  colors:{paper:'#fff6e0',ink:'#1f1730',soft:'#3d3352',line:'#d9cba6',head:'#ffd23f',headInk:'#1f1730',go:'#ffd23f',goInk:'#1f1730'}});
})();

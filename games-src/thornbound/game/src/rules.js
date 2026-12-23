// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function(){
const m=f=>'media/'+f+'.webp';
const me=()=>G&&vs()>=0?fk(vs()):'heath';
// a basic card as the hand shows it, without a game running
const card=(f,k,w)=>{const b=DD.BASIC[k],fac=Object.keys(FK).find(x=>FK[x]===f);
  return TBKit.card({faction:f,title:DD.BASICNAMES[fac][k],value:b.s,cost:null,type:ARCH_TYPE[b.ar]||'unit',typeLabel:ARCH_LBL[b.ar]||'Card',art:'c_'+f+'_'+k,img:'c_'+f+'_'+k,text:b.txt,tag:[b.v&&b.v+' vote'+(b.v>1?'s':''),b.l&&b.l+' lore'].filter(Boolean).join(' · ')||undefined},w||64)};
const C=(k,f)=>()=>card(f||me(),k),road=n=>()=>TBKit.card(kcSpec(n),64),back=()=>TBKit.cardBack(me(),64),H=(k,a)=>()=>HP[k](a);
const places=[0,1,2,3,4,5];
const X=k=>()=>'<svg width="56" height="56" viewBox="-30 -30 60 60">'+XICON[k]+'</svg>';
const exClash=()=>{const pawn=(col,t)=>pawnSVG(col,t,56),num=(n,l)=>`<div style="text-align:center;font-weight:700;font-size:15px;color:#231a10">${l}<br><span style="font-size:34px;line-height:1.1">${n}</span></div>`,F=TBKit.FACTIONS;
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:12px;line-height:1.2"><div style="display:flex;align-items:center;gap:2px">${card('heath',7,84).outerHTML}<div>${pawn(F.heath.main,'+1')}<br>${pawn(F.heath.main,'+1')}</div></div>${num(7,'You')}${num(6,'Rival')}${card('lantern',9,84).outerHTML}</div>`};
// what is on: the running game, else the choice in the set-up
const on=p=>{const st=document.getElementById('start'),L=G&&(!st||st.hidden)?xParts():xOn().concat(sv.np===1||joinMode()!=='off'?['solo']:[]);return L.includes(p)},lines=L=>L.filter(Boolean);
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','Four factions compete for the throne over a fixed number of rounds.'],
  ['row',m('icon-influence'),'Influence','Your score. The most Influence after the last round wins.'],
  ['row',H('star'),'A tie','The holder of the Kingdom\'s Favour wins. If none of the tied players holds it, the one higher on the Order Track wins.'],
  ['row',m('throne'),'Game length','Short is 4 rounds, standard is 5, extended is 6.'],
  ['line','Reaching a score early does not end the game.']]},
 {id:'round',title:'A round in steps',blocks:[
  ['step','<b>New year.</b> Refill your hand. The Order Track is set. Skipped in round 1.'],
  ['step','<b>[[bid|Bid]].</b> Everyone bids one hidden card.'],
  ['step','<b>[[herald|Herald and cards]].</b> Place your Herald, then hide a card at each region.'],
  ['step','<b>[[spring|Spring]].</b> Send Supporters and use Spring powers.'],
  ['step','<b>[[clash|Clashes]].</b> Fight the three regions one by one.'],
  ['step','<b>Autumn.</b> [[govern|Govern]] and [[journey|Journey]].'],
  ['step','<b>[[winter|Winter]].</b> Clean up. A new round starts.']]},
 {id:'bid',title:'Bidding',blocks:[
  ['line','Everyone picks one hand card in secret. Its Strength is the bid. Highest first, each player does one of these:'],
  ['row',road(1),'Take a Kingdom Card','Pick one of the four on the Great Road.'],
  ['row',back,'Steal one','Only if your bid beats the Strength of the card under it. Its owner gets that card back.'],
  ['row',C(3),'Keep your card','Take your bid back to your hand.'],
  ['note','On a tie, the player higher on the Order Track goes first.']],size:[64,92]},
 {id:'kingdom',title:'Kingdom Cards',blocks:[
  ['row',road(1),'On your board','Your bid card is tucked under it. That card cannot fight. You may hold two.'],
  ['row',road(2),'A third one','Replaces one you hold. The old one is thrown away and its card returns to you.'],
  ['row',road(18),'Some go elsewhere','To your supply, a region or a place. The card says so.'],
  ['line','Cards nobody takes slide along the Great Road. The oldest is thrown away, or two if nobody took one. Then new cards come.'],
  ['note','There are 51: Purse, Veil and Bond.']],size:[64,92]},
 {id:'herald',title:'Herald and hidden cards',blocks:[
  ['row',H('herald'),'Your Herald','In turn order, put it on one of the six [[places|places]]. Everyone sees it, so it can bluff. Any number may share a place.'],
  ['row',back,'Three hidden cards','Everyone secretly places one card at each region. You may look at your own.'],
  ['row',H('hand'),'Short of cards','With fewer than three cards, you place yours before the others.'],
  ['line','Your Herald pays only if you win its region and claim its place.']],size:[64,92]},
 {id:'spring',title:'Supporters and Spring',blocks:[
  ['row',H('supp'),'Supporters','You have five. In Spring, send any number to any regions.'],
  ['row',H('swords'),'One strong Clash','Each adds 1 Strength in your first Clash in that region.'],
  ['row',H('pass'),'Lost in Winter','Supporters on the map go to the Lost Pile. A [[govern|Bond Council]] can bring them back.'],
  ['row',H('star'),'Powers','Spring is also the time for Spring [[factions|Tactics and Favour]] powers.']]},
 {id:'clash',title:'A Clash',blocks:[
  ['line','The player last on the Order Track sets which region fights first, second and third. Then, in each region:'],
  ['step','<b>Reveal.</b> The hidden cards there turn face up. They are now Active.'],
  ['step','<b>Day.</b> In turn order, use [[powers|Ambush, Retreat or Flank]].'],
  ['step','<b>Night.</b> [[powers|Deadly]] cards strike.'],
  ['step','<b>Count.</b> Card Strength, plus 1 per Supporter, plus bonuses.'],
  ['step','<b>Claim.</b> The highest total wins and claims a [[places|place]].'],
  ['note','See [[example|a worked Clash]] and [[tie|ties]].']]},
 {id:'powers',title:'Day and Night powers',blocks:[
  ['row',C(0),'Ambush','Add a hidden card from your hand to this Clash.'],
  ['row',C(0),'Retreat','Take your cards here back to hand, and your Herald or Supporters back to your board.'],
  ['row',C(7),'Flank','Move this card to a region that has not fought yet.'],
  ['row',C(6),'Deadly','At Night, every rival Active card here is Eliminated. Two Deadly cards eliminate each other.'],
  ['note','Eliminated cards go to the shared Lost Pile. Resilient ones go to your discard pile. Invulnerable ones stay.']],size:[64,92]},
 {id:'tie',title:'A tied Clash',blocks:[
  ['row',H('card','+1'),'One more card','Each tied player, in turn order, may add one hidden card or pass.'],
  ['row',H('swords'),'A new Clash','If anyone adds a card, the tied players fight again. Only the new cards count.'],
  ['row',H('pass'),'Nobody wins','If all pass, the region gives no reward this round.'],
  ['note','Those who passed still take part in the new Clash. Earlier Supporters do not count again.']]},
 {id:'places',title:'The six places',blocks:[
  ['line','Two places each: North Reach, Crossroads, South Weald.'],
  ['line','Win a region and pick one of its places. Take its Influence; the extra is optional.'],
  ['table',[['Place','Pays','Extra'],
    ['Bell Tower','+1','Govern with an Active or hand card. Other cards in that Council are discarded.'],
    ['Standing Stones','+1','Journey with an Active or hand card.'],
    ['Market Cross','+1','Claim the Favour disc.'],
    ['Broken Shield','+2','Nothing else.'],
    ['Wishing Well','+1','Up to three cards under your deck.'],
    ['Ash Heap','+1','Draw up to three discards, then discard any.']]]]},
 {id:'herald2',title:'The Herald reward',blocks:[
  ['row',H('herald'),'Your Herald stands there','Claim that place and gain 1 extra Influence.'],
  ['row',H('loc','1'),'Take from rivals','Also take 1 Influence from each rival whose Herald stands there.'],
  ['row',H('pass'),'Not there','No Herald reward. A rival\'s Herald is safe if you claim the other place.'],
  ['note','You can only take Influence a rival has. Nobody goes below zero.']]},
 {id:'example',title:'One Clash',blocks:[
  ['example',exClash,'The Crossroads. Your Otter Riders (5) and two Supporters. The rival has a Furnace Boss (6).'],
  ['step','Your total is 5 + 1 + 1 = <b>7</b>. Theirs is 6. You win.'],
  ['step','You claim the Broken Shield: <b>+2</b> Influence.'],
  ['step','Your Herald is there: <b>+1</b>.'],
  ['step','The rival Herald is there too: you take <b>1</b> from them.'],
  ['line','You are 4 Influence richer. They are 1 poorer.']]},
 {id:'govern',title:'Govern and Councils',blocks:[
  ['line','Once each Autumn, move a hand card with votes into a Council. It stays there.'],
  ['row',road(1),'Purse','With a Herald reward, you may remove your cards here: 1 Influence per vote.'],
  ['row',road(18),'Veil','In Autumn, place one marker per vote on places. Four on one place: clear them and take its extra, without Influence.'],
  ['row',road(35),'Bond','In Autumn, bring back one Supporter per vote from the map or Lost Pile. One more if you have most votes.']],size:[64,92]},
 {id:'journey',title:'Journey and Lore',blocks:[
  ['row',m('icon-lore'),'Journey','Once each Autumn, send away a hand card that shows Lore. Gain that much Lore.'],
  ['row',C(9),'Where it goes','The Lost Pile. A Pathfinder card goes to your discard pile instead.'],
  ['row',H('kc'),'Site of Power','Then buy your faction\'s cards with Lore. Cards with Strength go to your hand. HQ cards stay in front of you.'],
  ['line','Lore you keep can be spent only when you next gain Lore. Bought them all? At the end, every 2 Lore becomes 1 Influence.']],size:[64,92]},
 {id:'winter',title:'Rally, Deploy and Winter',blocks:[
  ['row',C(1),'Rally (Autumn)','Return Active cards to your hand.'],
  ['row',C(8),'Deploy (Autumn)','Put a hand card face up at any region, with that many tokens. It stays Active.'],
  ['row',H('herald'),'Winter','Heralds go home. Supporters on the map go to the Lost Pile.'],
  ['row',H('back'),'Active cards','They go to your discard pile. A card with tokens loses one and stays instead.'],
  ['note','After the last round, the game ends and Influence is counted.']],size:[64,92]},
 {id:'cards',title:'Reading your cards',blocks:[
  ['example',()=>`<div style="padding:12px;display:flex;gap:12px;justify-content:center">${card(me(),7,120).outerHTML}${card(me(),13,120).outerHTML}</div>`,'Strength is top left. Votes and Lore are on the bottom line. Site of Power cards show their Lore cost top right.'],
  ['table',[['Word','It means'],['Invulnerable','Cannot be Eliminated.'],['Resilient','If Eliminated, goes to your discard pile.'],['Pathfinder','Goes to your discard pile after a Journey.']]]]},
 {id:'deck',title:'Your 14 basic cards',blocks:[
  ['line','Every faction starts with the same 14, under its own names.'],
  ['table',[['Card','Strength','Power'],['Ruse','0','Ambush or Retreat'],['Trader','0','Rally two cards'],['Four Followers','1 to 4','Invulnerable'],['Agent','5','Deadly, but a rival Follower Eliminates it'],['Cavalry','5','Flank'],['War machine','5','Deploy (1)'],['Four Captains','6 to 9','Pathfinder'],['Heir','10','Rallies itself. Starts in your hand']]]]},
 {id:'hand',title:'Hand size and turn order',blocks:[
  ['row',H('hand'),'Hand size','It starts at 6, and stays between 3 and 8. Extra cards go on top of your deck.'],
  ['row',H('back'),'Empty deck','When you must draw, shuffle your discard pile into a new deck. Your hand size drops by one.'],
  ['row',H('crown'),'Order Track','Each new year, most Influence goes first. Tied players swap their old places.'],
  ['row',H('region','1st'),'Last place','Sets the order of the Clashes.'],
  ['note','Cards in the Lost Pile are not shuffled back.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','Two to four players. Choose a faction and a game length.'],
  ['row',H('herald'),'Your pieces','One Herald and five Supporters.'],
  ['row',C(13),'Your hand','The Heir and five cards from your deck.'],
  ['row',H('kc'),'Your Site of Power','Five cards you can buy with Lore.'],
  ['row',road(1),'The Great Road','Four Kingdom Cards, face up.'],
  ['row',H('star'),'Favour disc','It waits on the Market Cross.'],
  ['note','The first Order Track is random. Clear the first game with the guide.']],size:[64,92]},
 {id:'special',title:'Special cases',blocks:[
  ['heading','Card text wins'],['line','If a card says otherwise, follow the card.'],
  ['heading','Same moment'],['line','Effects that clash are used in turn order.'],
  ['heading','Who is Active'],['line','Only face-up cards at a region. Cards in hand, under Kingdom Cards or in Councils are not.'],
  ['heading','Story mode'],['line','A stop may change a rule. The stop tells you before you start.']]},
 {id:'factions',title:'The four factions',size:[72,72],blocks:[
  ...FIDS.map(f=>['row',m('emblem-'+f),DD.FNAME[f],DD.FAVOUR[f].nm+': '+DD.FAVOUR[f].txt])]},
 {id:'favour',title:'Tactics and Favour',blocks:[
  ['line','Every faction has its own [[factions|Favour power]], four Tactics and Site of Power cards.'],
  ['row',H('star'),'Kingdom\'s Favour','Claim the disc at the Market Cross, even from a rival. While you hold it, use your faction\'s Favour power.'],
  ['row',H('loc','3'),'Three uses','Then it returns to the Market Cross. Claiming it again restores three.'],
  ['row',m('icon-pledge'),'Tactics','Your four special powers. Most work once a game. Tap Powers to see which can act now.']]},
 {id:'screen',title:'On this screen',blocks:[
  ['row',H('tap'),'Details','Tap a place or a region\'s card slots.'],
  ['row',road(1),'Great Road and Councils','Tap a Council or the Favour chip.'],
  ['row',C(13),'Your cards','Tap a card in your hand for a large view and its actions.'],
  ['row',H('crown'),'Seven steps','The dots in the top bar show where the round is.'],
  ['row',H('star'),'Suggestion','The gold button is what a strong computer player would do. The line above says why.'],
  ['note','Underlined words explain themselves when tapped.']],size:[56,80]},
 {id:'advanced',title:'Advanced start',blocks:[
  ['line','A choice in the set-up, for players who know the cards.'],
  ['step','<b>New hand.</b> Once, you may shuffle your hand back and draw again. Your Heir stays.'],
  ['step','<b>Five cards.</b> Look at five Kingdom Cards. Keep one.'],
  ['step','<b>Tuck.</b> One hand card goes under it, as after a bid.'],
  ['step','<b>Refill.</b> Draw back to your hand size. Round 1 starts.']]},
 {id:'solo',on:()=>on('solo'),title:'Solo: the Bramble',blocks:[
  ['line','Play alone against the Bramble. It has no hand. Cards decide what it does.'],
  ['row',m('camp-stag'),'Beat it','End with more Influence than the Bramble.'],
  ['row',back,'Its card backs','Dots show how strong a hidden card is: 3 is strong, 1 is weak.'],
  ['row',H('herald'),'Its wish','Each Spring it wants three regions in order. Its Herald and best card go to the first.'],
  ['row',H('supp'),'Its Supporters','They go to one region, or one by one to all three.'],
  ['note','Tap its name at the top to read its plans. In the advanced start it gets one unknown Kingdom Card.']],size:[56,80]},
 {id:'solothorns',on:()=>on('solo'),title:'Solo: Thorns and Briars',blocks:[
  ['line','Every round one Thorn opens. It is a rule that hurts you.'],
  ['line','It works only in regions with a <b>Briar</b>, the green sign beside the name. Tap the sign to read it.'],
  ['line','With the Kingdom\'s Favour the Bramble opens one more Thorn. Take the Favour from it.'],
  ['line','In a tied Clash it always plays the top card of its deck.'],
  ['line','It Governs with tokens. Each is one Vote. What clears a Council clears them too.'],
  ['line','With 3 Lore it buys a strong card from its cellar.']]},
 {id:'solobite',on:()=>on('solo'),title:'Solo: Bite and trophies',blocks:[
  ['line','<b>Bite</b> says how hard it is. The Practice Hedge has -13, the First Seed 15.'],
  ['line','Build your own: 30 Grafts, each with an easier and a harder side.'],
  ['line','Win, and you get a trophy. The Bite sets its kind. Your lead sets its metal: 10 bronze, 15 silver, 20 gold.'],
  ['line','Score: your lead times the Bite, when the Bite is 1 or more.'],
  ['line','With 2 or 3 players it can join as a rival. Or all play against it: then everybody must end ahead of it.']]},
 {id:'season',title:'Strange Season: new pieces',on:()=>on('market')||on('ferry')||on('night'),get blocks(){const mk=on('market'),fe=on('ferry'),go=mk||fe,both=mk&&fe;return lines([
  go&&['row',X(mk?'market':'ferry'),'Visit',(both?'The Market and the Ferry stand':mk?'The Market stands':'The Ferry stands')+' on a place. Claim it, and you may visit '+(both?'them':'it')+' instead of the normal reward.'],
  go&&['line','The Herald bonus is paid in any case. Only one visit for each claim.'],
  go&&['line','In Winter '+(both?'they move':'it moves')+' on: one region down, to the other side. From the South to the North.'],
  on('night')&&['line','<b>The Night Map.</b> The six places stand in new spots, two in each region. Everything else stays.'],
  go&&on('solo')&&['line','The Bramble never visits. It takes the normal reward.']])},size:[56,64]},
 {id:'market',on:()=>on('market'),title:'The Walking Market',blocks:[
  ['row',X('market'),'Visit it','Take all Influence on its card. Then take one road card.'],
  ['row',road(1),'It works for you','The card lies on the Market. It needs no card under it. Nobody can steal it.'],
  ['line','The Market has two spaces for all players. Both full? Your card replaces one of them.'],
  ['line','A card with a <b>Bold</b> text works at once. It needs no bid card.'],
  ['line','Winter: 1 Influence more on its card, 2 if nobody came. And 1 on the place it leaves: whoever claims that place takes it.']],size:[60,86]},
 {id:'ferry',on:()=>on('ferry'),title:'The Sky Ferry',blocks:[
  ['row',X('ferry'),'Visit it','Take 1 Influence or 1 Lore. Then choose one of its crew: the card goes to your hand.'],
  ['line','A crew card is an <b>Ally</b>. It is yours for the rest of the game, like your own cards.'],
  ['line','Three of the four crew members are on board. Nobody knows who is missing.'],
  ['row',X('ferry'),'The ship itself','No crew left? The next visitor gets the ship. You may also ready one used Tactic.'],
  ['line','The ship is a Supporter with 3 Strength. In Spring you send it to a region. In Winter it always comes home.']],size:[56,64]},
 {id:'light',on:()=>on('light'),title:'The Leaning Light',blocks:[
  ['row',X('light'),'You must climb it','Claim its place, and you get charms instead of the normal reward.'],
  ['step','<b>Door.</b> Take one secret charm. Stop here, or go on.'],
  ['step','<b>Stairs.</b> Look at two. Keep one, give the other to a rival.'],
  ['step','<b>Top.</b> Pay 1 Lore. Take three. Then discard two of your charms.'],
  ['step','<b>Move it.</b> Put the Light on a place in another region.'],
  ['line','<b>Charms</b> go on your own hidden cards in Spring, at most two on a card. They work when the card is turned up, and leave with it.']],size:[56,64]},
 {id:'strange',on:()=>on('strange'),title:'Strange Kingdom Cards',blocks:[
  ['row',road(57),'A new deck','30 cards: 5, 10 or 15 strange ones, the rest from the 51 you know. All shuffled.'],
  ['row',road(52),'Stronger, wilder','They change rules: more road cards, burned bids, blank regions. Read a card before you bid for it.'],
  ['line','More strange cards make a wilder game. Start with 5.'],
  ['line','A card you take from a rival with them becomes your <b>Ally</b>: it is yours for the rest of the game.']],size:[60,86]},
 {id:'beasts',on:()=>on('beasts'),title:'Great Creatures',blocks:[
  ['row',X('nobility'),'A second Herald','Place it after your Herald, on another place. It earns and loses like a Herald.'],
  ['row',X('uprising'),'Its card','Lose a Clash where it stands, and its card comes to your hand. Strength 13.'],
  ['row',X('gathering'),'Win with it','Card and piece in the same region, and you win: 1 Influence and 1 Lore more.'],
  ['line','In Winter the card goes back, unless it is still in your hand.']],size:[56,64]},
 {id:'table',on:()=>on('table'),title:'The Long Table',blocks:[
  ['line','For 3 or 4 players. After the bids everybody may talk: twice each, in turn order.'],
  ['row',H('hand'),'Trade','Influence, Lore, Supporters, hand cards, Site cards, Tactics, Kingdom Cards, the Favour, markers, deal cards. It happens at once.'],
  ['row',H('star'),'Pay for a promise','Your partner does not claim a place this round. Who breaks a promise loses a deal card to you.'],
  ['row',H('swords'),'Alliance','Until the next table your Strength counts together. One of you takes the reward. You never remove each other\'s cards.']],size:[52,60]},
 {id:'deals',on:()=>on('table'),title:'Deal cards',blocks:[
  ['line','Everybody starts with two. A promise or an alliance uses one for this round.'],
  ['line','At the end of the game they count:'],
  ['line','None: 6 Influence less. One: 3 less. Two: nothing. Three: 3 more. Four or more: 6 more.'],
  ['line','A card you get from another faction is your <b>Ally</b> for the rest of the game.'],
  ['note','Our own reading: a promise is always about one place and one round, so the game can check it.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Every place, Council, faction card and Kingdom Card has the published function and numbers.'],
  ['line','The names, sentences and pictures are our own.'],
  ['line','Our own reading, where nothing is public: a starting hand of 6 and what the trait icons mean. The Bramble\'s wish and root cards are spread evenly.'],
  ['note','Credits for fonts, art and music are in the Menu.']]}];
GXR.init({key:'thornbound',title:'How to play',pages:PAGES,opens:'[data-a="rules"]',drawer:'rulesd',onClose:()=>pump(),
  colors:{paper:'#fbf4df',ink:'#231a10',soft:'#55412a',line:'#d8c596',head:'#5a1626',headInk:'#fff3c4',go:'#e8c867',goInk:'#231a10',tile:'#eadcb4'}});
})();

// The rules book (shell/gx-rules.js). Follows rules-notes.md, engine.js and cards.js. Pictures are the game's own card art, pieces and help icons.
(function(){
const def=f=>CARDS.find(f),art=k=>()=>{const c=def(c=>c.k===k)||def(c=>c.race===k||c.cls===k);return c?svgArt(c,c.k):''};
const back=k=>()=>cardBack(k),H=(k,a)=>()=>HP[k](a),coin=n=>()=>HP.coin(String(n)),sh=(n,m)=>`<b class="tks${m?' mon':''}">${n}</b>`;
// the worked example: a real fight with real cards
const exFight=()=>{const one=(k,t)=>`<span style="display:grid;justify-items:center;gap:4px;width:74px"><span style="width:74px;height:74px">${art(k)().replace('<img','<img style="width:74px;height:74px;object-fit:contain"')}</span><span style="font-size:13px;font-weight:700;text-align:center;line-height:1.2">${t}</span></span>`;
  return `<div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center;gap:8px;padding:10px">${one('stompy','Stompy Boots +2')}${one('bucket','Brave Bucket +1')}${one('fizz','Doom Potion +5')}<b style="align-self:center">vs</b>${one('troll','Forum Troll, level 10')}</div>`};
// the book follows the switches: at the table those of the running game, on the title those that are on now. x('ab') = with set a or b; sets b, c and d hold races and classes of the sets before them
const ON=()=>typeof G!=='undefined'&&G?G.ex||{}:DEFEX,x=k=>()=>k.split('').some(e=>ON()[e==='z'?'ep':e]),no=k=>()=>!x(k)(),w=(on,...b)=>Object.assign(b,{on});
const PAGES=[
 {id:'win',size:[88,88],title:'How you win',blocks:[
  w(no('z'),'row',coin(10),'Reach level 10','Be the first hero there.'),
  w(no('z'),'row',art('troll'),'Kill for the last level','You can only gain level 10 by killing a monster. A few special cards are exceptions.'),
  w(no('z'),'row',art('favor'),'Heavenly Favor','It may also give Clerics the last level.'),
  w(no('z'),'line','Selling items and go-up-a-level cards stop at level 9.'),
  w(x('z'),'row',coin(20),'Reach level 20','Be the first hero there. See [[epic|Beyond Level Ten]].'),
  w(x('z'),'row',art('troll'),'Kill for the last two levels','You can only gain levels 19 and 20 by killing a monster. Selling and cards stop at level 18.')]},
 {id:'pieces',title:'The pieces',blocks:[
  ['row',coin(3),'Gold coin','A hero’s level.'],
  ['row',sh(5),'Blue shield','A hero’s strength, or what an item adds to it.'],
  ['row',sh(8,1),'Red shield','A monster’s strength, or what a boost adds.'],
  ['row',H('die',5),'Die','Roll 5 or more to run away.'],
  ['row',back('door'),'Door cards','Monsters, curses, races, classes and more.'],
  ['row',back('tr'),'Treasure cards','Items, one-shot potions and level cards.']]},
 {id:'turn',title:'Your turn in steps',blocks:[
  ['step','<b>Get ready.</b> [[ready|Play, wear, sell or trade]].'],
  ['step','<b>Kick open the door.</b> See [[door|what is behind it]].'],
  ['step','<b>No monster?</b> [[nofight|Look for trouble or loot]].'],
  ['step','<b>Tidy up</b> and tap <b>End turn</b>.'],
  ['step','<b>Charity.</b> [[nofight|Give away extra cards.]]'],
  ['note','A lightbulb button suggests a move when you want help.']]},
 {id:'ready',size:[88,88],title:'Get ready',blocks:[
  ['row',art('elf'),'Play cards','Play races, classes and items from your hand.'],
  ['row',art('stompy'),'Change what you wear','Only on your own turn, outside a fight.'],
  ['row',H('coin','1000'),'Sell items','Items worth 1,000 gold in one go buy one level. No change is given. Never to the winning level.'],
  ['row',H('gift'),'Trade','Swap or give an item on the table: tap <b>Trade</b>. Rivals can say no. It also works on their turn, outside a fight.'],
  ['note','Then tap <b>Kick open the door</b>.']]},
 {id:'door',size:[88,88],title:'Kick open the door',blocks:[
  ['line','Turn over the top door card.'],
  ['row',art('horde'),'A monster','You must [[fight|fight it]].'],
  ['row',art('hexlvl'),'A curse','It hits you at once.'],
  ['row',art('elf'),'Anything else','It goes into your hand.']]},
 {id:'nofight',size:[88,88],title:'No fight? And charity',blocks:[
  ['line','If you did not fight a monster, choose one:'],
  ['row',art('inferno'),'Look for trouble','Fight a monster from your own hand.'],
  ['row',back('door'),'Loot the room','Draw a door card face down, into your hand.'],
  ['heading','Charity'],
  ['row',H('hand'),'More than 5 cards','Dwarves may hold 6. Extras go to the lowest-level player. If that is you, discard them.']]},
 {id:'fight',title:'Fighting',blocks:[
  ['row',sh(9),'Your strength','Your level plus the bonuses of the items you wear, plus anything you play.'],
  ['row',sh(8,1),'Monster strength','Its level plus any boosts. Several monsters are fought together.'],
  ['line','You win if your strength is <b>higher</b>. A tie goes to the monster, unless you are a Warrior.'],
  ['line','Leading? Tap <b>Fight!</b> Every other player then gets one more chance to play something.'],
  ['note','Behind? [[join|Play a card]], [[help|ask for help]] or [[run|run away]].']]},
 {id:'join',size:[88,88],title:'Anyone can join in',blocks:[
  ['row',art('fizz'),'One-shot items','Potions and the like. They add to either side.'],
  ['row',art('primordial'),'Monster boosts','They make a monster tougher or weaker.'],
  ['row',art('uninvited'),'Wandering monsters','They add another monster to the fight.'],
  ['row',art('hexlvl'),'Curses','They can be played on anyone: on your turn, during fights, or when someone else’s turn starts.'],
  ['note','Watching a rival fight? Play a glowing card, or tap <b>Let it be</b>.']]},
 {id:'help',title:'Asking for help',blocks:[
  ['row',H('help'),'One helper','Ask one player, and promise them some of the treasure.'],
  ['row',sh(14),'Strengths add up','Their strength is added to yours.'],
  ['row',H('chest'),'Sharing','You gain the levels, the helper gets the promised treasures and may put them on at once. Tap <b>First pick</b> to change who chooses first.'],
  ['line','An Elf helper also gains a level per monster killed, but never the winning level.'],
  ['note','If you run away, your helper has to run too.']]},
 {id:'example',title:'One fight',blocks:[
  ['example',exFight,'You are level 4. You wear Stompy Boots and the Brave Bucket. A Forum Troll is behind the door.'],
  ['step','Your strength: 4 + 2 + 1 = <b>7</b>. The Troll has 10, so you are losing.'],
  ['step','You play the Fizzing Doom Potion: 7 + 5 = <b>12</b>.'],
  ['step','12 beats 10. You win.'],
  ['step','You go up to level 5 and draw the Troll’s 3 treasures.']]},
 {id:'run',title:'Winning and running',blocks:[
  ['row',H('level'),'You win','Gain a level per monster (some big ones give 2) and draw the treasures shown.'],
  ['row',H('die',5),'You run away','Roll a die for each monster. On 5 or 6 you get away.'],
  ['row',H('curse'),'You are caught','That monster’s <b>Mishap</b> happens to you.'],
  ['line','Some monsters will not chase low levels. Items, powers and curses can change the roll.'],
  ['note','Fleeing gives no reward.']]},
 {id:'death',title:'Death',blocks:[
  ['row',coin(5),'You keep','Your level, race, class and curses.'],
  ['row',H('chest'),'You lose','Everything else. Starting with the highest level, the other players each take one card from your body. The rest is discarded.'],
  ['row',back('door'),'You come back','On your next turn, with 4 new cards from each deck.']]},
 {id:'items',size:[88,88],title:'Items',blocks:[
  ['row',art('bucket'),'Headgear','Wear 1.'],
  ['row',art('jerkin'),'Armor','Wear 1.'],
  ['row',art('stompy'),'Footgear','Wear 1.'],
  ['row',art('rascal'),'Two hands','Items that need hands share your 2.'],
  ['row',art('buzzsaw'),'Big items','Only 1 at a time. Dwarves can have any number.'],
  ['line','Items you cannot use are carried and give no bonus.'],
  ['note','You can only change what you wear on your own turn, outside a fight.']]},
 {id:'races',size:[88,88],title:'Races',blocks:[
  ['line','You start as a human with no class. A race or class card may be thrown away at any time.'],
  ['row',art('elf'),'Elf','+1 to run away. +1 level for each monster you help someone kill.'],
  ['row',art('dwarf'),'Dwarf','Any number of Big items, and a 6-card hand.'],
  ['row',art('halfling'),'Halfling','Once a turn, sell one item for double. If your first roll to run away fails, discard a card and roll again.'],
  ['row',art('mixed'),'Mixed Heritage','Two races. With one race you get its perks and no drawbacks.']]},
 {id:'classes',size:[88,88],title:'Warrior and Wizard',blocks:[
  ['row',art('warrior'),'Warrior','You win ties. In a fight, discard up to 3 cards for +1 each.'],
  ['row',art('wizard'),'Wizard','Discard up to 3 cards for +1 each to run away. Or discard your whole hand (3 cards or more) to charm one monster away and keep its treasure.'],
  ['row',art('double'),'Double Major','Two classes. With one class you get its perks and no drawbacks.']]},
 {id:'classes2',size:[88,88],title:'Thief and Cleric',blocks:[
  ['row',art('thief'),'Thief','Discard a card to give a fighter -2, once per victim per fight. Or discard one to steal a small item: roll 4 or more, else lose a level.'],
  ['row',art('cleric'),'Cleric','Discard up to 3 cards for +3 each against undead. Or, instead of kicking the door, take the top discarded door card, then discard one. The same goes for treasure you win with a helper.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['row',coin(1),'Everyone starts','A level 1 human with no class.'],
  ['row',back('door'),'4 door cards','Dealt to each hero.'],
  ['row',back('tr'),'4 treasure cards','Dealt to each hero.'],
  ['line','Before the first turn you may play any races, classes and items from your hand. Then tap <b>Ready</b>.'],
  ['note','3 to 6 heroes. Choose computer skill and expansions under <b>Play</b>.']]},
 {id:'exp',on:x('abcdefghi'),title:'Expansions',blocks:[
  ['line','Each one is a switch under Play. Their cards carry a coloured letter.'],
  ['table',[['Expansion','Letter','Brings']].concat([w(x('a'),'Orcs at the Door','O','[[orc|Orcs]], monsters, items'),w(x('b'),'Songs and Small Folk','S','[[orc|Gnomes, Bards]]'),w(x('c'),'Saddle Up','U','[[ride|Steeds, hirelings]]'),w(x('d'),'Wild Things','W','[[ride|Rangers]], steeds'),w(x('e'),'Shifting Cellars','C','[[dungeon|Dungeons, portals]]'),w(x('f'),'Stacked Decks','D','[[stacked|More of everything]]'),w(x('g'),'Hooves and Scales','H','[[hooves|Centaurs, Scalefolk, upgrades]]'),w(x('h'),'Deeper Cellars','P','[[dungeon|More dungeons, portals]]'),w(x('i'),'Tooth and Fossil','T','[[ride|Steeds, hirelings, old monsters]]')])],
  ['line','With a switch on, every hero starts with at least one new door card. The first doors (two for each hero) hold new cards from every expansion that is on.'],
  ['note','Rivals get the same deal. After that the deck is an ordinary shuffle.']]},
 {id:'orc',on:x('abcdi'),size:[88,88],title:'Added races and classes',blocks:[
  ['row',art('orc'),'Orc (O)','When a curse hits you, you may lose a level instead, but not at level 1. Beat a monster alone by more than 10 for one extra level.'],
  w(x('bcdi'),'row',art('gnome'),'Gnome (S)','Alone in a fight, play a monster from your hand as an illusion and add its level. Items starting with G or N give +1. Monsters take you for a Halfling. The Sniffer never catches you.'),
  w(x('bci'),'row',art('bard'),'Bard (S)','See [[bard|the Bard’s song]].')]},
 {id:'bard',on:x('bci'),size:[88,88],title:'The Bard',blocks:[
  ['row',art('bard'),'Charm a helper','In your own fight, discard a card and pick a rival. Both roll. Roll higher and they must help for free, but never for the winning level.'],
  ['row',H('chest'),'Lucky treasure','When you win on your turn, draw 1 extra treasure, then throw one back.']]},
 {id:'ride',on:x('cdgi'),size:[88,88],title:'Steeds and hirelings',blocks:[
  ['row',def(c=>c.steed)?()=>svgArt(def(c=>c.steed),def(c=>c.steed).k):H('run'),'Steeds (U, W)','One each. A Big item that carries itself. Its run bonus replaces yours. Behind a door you may fight it instead: level twice its bonus, 1 level, 1 treasure.'],
  ['row',art('porter'),'Hirelings (U, W)','One each, played any time. Lose a fight, and one can take the fall: you get away. Some [[hire|hold an item]].'],
  w(x('di'),'row',art('ranger'),'Ranger (W)','Discard as many cards as a monster has treasures. It becomes your steed, with that bonus. No level, no treasure.')]},
 {id:'hire',on:x('cdgi'),size:[88,88],title:'More on hirelings and steeds',blocks:[
  ['row',art('xc-guide'),'They hold an item','Some hold one item that their own race or class may use. It counts for you and leaves with them. If they are fired, you keep it.'],
  ['row',art('horde'),'Monsters see them','A plus or minus against a race, class or sex also counts for your hireling. Send him away and it stops. A Mishap ignores him.'],
  ['row',art('loophole'),'Loophole','It may also give you a second steed or hireling, or let a hireling hold a forbidden item. Never the Budget Goblin.'],
  w(x('i'),'row',art('xi-p-tyrant'),'Tiny-Arm Tyrant','When you get it, choose: ride it as a steed, or hire it. Hired, it cannot be sold.'),
  w(x('i'),'row',art('xi-p-brusher'),'Paleontologists','Three hirelings are paleontologists: +1 more against a monster with Dino or Saur in its name.')]},
 {id:'boost',on:x('abcdfgi'),title:'Boosters',blocks:[
  w(x('abcdfi'),'line','Fix one to an item you have in play. It stays there for good and is sold, stolen, looted or lost with it.'),
  w(x('cdgi'),'line','Some go on the steed you ride, in the same way.'),
  w(x('adgi'),'heading','Lasting curses (O, W)'),
  w(x('adgi'),'line','A few curses stay on you. The Ring of Undoing takes them off.')]},
 {id:'dungeon',on:x('eh'),title:'Dungeons and portals',blocks:[
  ['line','The big card beside the door is a rule for everybody.'],
  ['line','A portal behind a door works at once, then you draw another door. A portal in your hand: once on your turn, outside a fight.'],
  ['line','Some portals open a second dungeon beside the first. All open ones count. Where two say different things, the newer one wins.'],
  w(x('e'),'line','Squeeze Through Crack lets only you in. The others follow at the start of their own turn. Until then each place has its own rules, with no help and no trade between them.'),
  w(x('h'),'line','Deeper Cellars adds 20 dungeons and 8 more kinds of portal. With both cellars on there are 40 dungeons in one pile.'),
  ['line','Four cards from your hand also open a new dungeon. You may leave an old one behind.']]},
 {id:'stacked',on:x('f'),title:'Stacked Decks',blocks:[
  ['line','Your deck holds a third of its doors, or half when another expansion is on. Which ones changes every game.'],
  ['row',art('xf-p-mutt'),'More races and classes','Three at once, or any number. One such card at a time. You may swap it for another.'],
  ['row',art('xf-p-jaw'),'Boosts on boosts','Only on a monster that has a boost. It pushes that boost further, and its treasures with it.'],
  ['row',art('xf-p-party'),'Several guests','Send in any number of monsters from your hand, or let every player add one.'],
  ['row',art('xf-p-fib'),'Cheats','One cheat covers two items. Another counts all your items for one fight.'],
  ['row',art('xf-p-rerun'),'Asked at the moment','The pendant, the coin and the rerun ask you when their time comes.']]},
 {id:'hooves',on:x('gi'),size:[88,88],title:'Centaurs and Scalefolk',blocks:[
  w(no('g'),'row',art('centaur'),'Centaur','Any number of steeds, all at once. +1 to run away while you have none. Your race goes? You keep the best steed.'),
  w(no('g'),'row',art('scale'),'Scalefolk','No armor on: +2. Caught while running, once a fight: leave an item behind and get away.'),
  w(x('g'),'row',art('centaur'),'Centaur','Two footgears and any number of steeds. Your race goes? You keep the best steed.'),
  w(x('g'),'row',art('scale'),'Scalefolk','Your single-use cards for the monsters count double. Running from level 10 to 15: +1, from 16 up: +2.'),
  w(x('g'),'row',art('xg-p-oldtimer'),'Upgrades','Put one on a race or class you have. It leaves with it. Never two with the same name.'),
  w(x('g'),'note','With few expansions on, some Centaur and Scalefolk cards stay in the box.')]},
 {id:'epic',on:x('z'),title:'Beyond Level Ten',blocks:[
  ['line','A switch of its own under Play, off at first. Play to <b>level 20</b>. Level 10 needs no kill, levels 19 and 20 do.'],
  ['step','From level 10 on you kick open <b>two doors</b>.'],
  ['step','Curses first, then all other cards. A class or race may be played at once.'],
  ['step','Then the monsters, all together. A boost goes on the monster.'],
  ['line','From level 10 on your race and class can do more: [[epic1|races]], [[epic2|classes]]. Fall below 10 and it is gone.'],
  w(x('cdgi'),'line','Your steed carries one more Big item.')]},
 {id:'epic1',on:x('zf'),size:[88,88],title:'Epic races',blocks:[
  ['row',H('hero'),'Human','Keep a monster of level 5 or less as a pet instead of fighting it. Use it once: its level for a hero, or as a guest monster.'],
  ['row',art('elf'),'Elf','Two arrows a turn into a fight of others: pay a card, -2 for either side.'],
  ['row',art('dwarf'),'Dwarf','No hand limit.'],
  ['row',art('halfling'),'Halfling','Two items a turn for double.'],
  w(x('abcdi'),'row',art('orc'),'Orc (O)','Eat a monster of level 1. It counts as a kill.'),
  w(x('bcdi'),'row',art('gnome'),'Gnome (S)','Two treasures when you get away from a fight.')]},
 {id:'epic2',on:x('zf'),size:[88,88],title:'Epic classes',blocks:[
  ['row',art('warrior'),'Warrior','Two-handed things need one hand. Two Big items.'],
  ['row',art('wizard'),'Wizard','Pay a card and roll to outrun a curse, again and again.'],
  ['row',art('thief'),'Thief','Once on your turn: pay a card, take a random card from a rival’s hand. No roll.'],
  ['row',art('cleric'),'Cleric','Any time: two cards from hand or table for the top treasure.'],
  w(x('bci'),'row',art('bard'),'Bard (S)','Draw 2 extra treasures, then throw 2 back.'),
  w(x('di'),'row',art('ranger'),'Ranger (W)','A monster is thrown away? Give up your whole hand (3 cards or more) and ride it.')]},
 {id:'about',title:'About this version',blocks:[
  ['line','Names, card texts and art are our own. The rules follow the card game it is based on.'],
  w(x('abcdefghi'),'line','Expansion rules follow the public rule sheets. Many expansion card numbers are our own.'),
  ['line','Out of turn you play in set moments: fights, and before a rival kicks the door.'],
  ['line','Left out: listening at the door and shared victory.']]}];
GXR.init({key:'doorkick-dungeon',title:'How to play',pages:()=>PAGES.filter(p=>!p.on||p.on()).map(p=>Object.assign({},p,{blocks:p.blocks.filter(b=>!b.on||b.on()).map(b=>b[0]==='table'?['table',b[1].filter(r=>!r.on||r.on())]:b)})),drawer:'dkRules',opens:'[data-a="rules"]',onClose:()=>schedule(),
  colors:{paper:'#f8f0dc',ink:'#2a1a0a',soft:'#553d22',line:'#d8c49a',head:'#3a2210',headInk:'#fbf1d2',go:'#7a1f31',goInk:'#fff6dc',tile:'#efe0bd'}});
})();

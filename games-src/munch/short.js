// short rule text for the small card faces (hand): the whole point of the card in at most 50 characters, so no power is ever cut with "...".
// A card without an entry shows its full text (c.x). The full text always opens at a tap.
const LVUP='Go up a level. Never the winning one.';
const SHORT={
warrior:'Wins ties. Discard up to 3: +1 each.',wizard:'Discard up to 3: +1 each to run. Or charm.',thief:'Discard 1: a fighter gets -2, or try to steal.',cleric:'Discard up to 3: +3 each against undead.',
elf:'+1 to run. Helping a kill: +1 level.',halfling:'Sell one item a turn for double. Failed to run? Discard, roll again.',mixed:'Have two races. With one: only its perks.',double:'Have two classes. With one: only its perks.',
amazon:'A woman need not fight: she gets 1 treasure.',sniffer:'Bribe it with an item worth 200+ gold.',gnawers:'Only your level counts. No items, no bonuses.',pitchman:'Your level doesn’t count, only bonuses.',
pharaoh:'Undead. From level 4, fleeing costs 2 levels.',twins:'Undead. From level 4, fleeing costs 2 levels.',rooster:'Beat it with fire: one extra level.',lizards:'Never attack a Thief.',rattle:'Undead. Flee and you lose a level.',
hound:'Drop a pole or staff and you get away.',barfabunny:'Beat it alone, no bonuses: one extra level.',tentacles:'+4 against Elves. Leaves level 4 or lower alone.',boulder:'You may walk past. Halflings must fight.',
slobber:'+4 against Clerics. First discard one item.',poser:'A Cleric shoos him off and takes the treasure.',primordial:'+10 to a monster, and 2 more treasures.',gargantuan:'+10 to a monster, and 2 more treasures.',
tiny:'-5 to a monster, and 1 less treasure.',plusone:'The monster comes twice. Double reward.',uninvited:'A monster from your hand joins any fight.',loophole:'Wear one item the rules forbid you.',favor:'Every Cleric goes up a level. Can win!',
borrow:'Losing? Take a rival’s item, if you then win.',mirrors:'Swap a monster for one from your hand.',fishing:'All monsters leave. The fighter gets 2 treasures.',
hexcls:'Lose your class. Take a discarded one, if any.',hexrace:'Lose your race. Take a discarded one, if any.',hexsex:'Your sex changes. -5 in your next fight.',hexhen:'-1 to your die rolls until you lose your hat.',
hextax:'Discard an item. The others must match its worth.',hexgrab:'Both neighbours take a random card from you.',hexcrisis:'Discard a class. With none, lose a level.',hexmirror:'Next fight: weapons give you no bonus.',
l1:LVUP,l2:LVUP,l3:LVUP,l4:LVUP,l5:LVUP,l6:LVUP,l7:'Level up, if a Porter is in play. He leaves.',l8:'Level up, right after any fight.',l9:'Level up, unless you are the highest.',
porter:'+1. Holds one extra item. Can take the fall.',pile:'Draw 3 more treasures at once.',heist:'A player goes down a level, you go up one.',kneepads:'Not for Clerics. Higher levels must help for free.',
snackstick:'Discard: escape a monster of level 8 or lower.',flipflops:'Curses behind the door don’t affect you.',garlic:'+2 to either side. Or it kills the Sniffer.',paste:'Someone got away? They must roll again.',
wall:'Running away works, for your helper too.',lantern:'One monster vanishes, even if it caught you.',parrot:'One monster flies off, its treasure stays.',notmine:'Another player takes over the fight.',undoring:'Cancel any curse, any time.',
'xa-orc':'Cursed? Lose a level instead. Big win: +1 level.','xa-sleepy':'-5 to a monster, and 1 less treasure.','xa-gifts':'Each rival takes one of your treasure cards.','xa-boots':'Lose your footgear. With none, lose a level.',
'xa-ghost':'The fighters must run, even if they are winning.','xa-gold':LVUP,'xa-crown':LVUP,
'xb-gnome':'Alone, add the level of a monster in your hand.','xb-bard':'Discard 1, roll higher: a rival helps for free.','xb-rich':'+5 to a monster, and 2 more treasures.','xb-knees':'Lose all you wear below the waist, or a level.',
'xb-backpack':'Roll a die, discard that many random cards.','xb-scroll':'The last discarded monster’s Mishap hits you.','xb-spring':'You may backstab like a Thief.','xb-apathy':'The helper leaves. Another may be asked.','xb-shout':LVUP,'xb-count':LVUP,
'xc-rooster':'A steed. You always get away, if anyone can.','xc-burglar':'A hireling. Win on your turn: +1 treasure.','xc-budget':'A hireling. He takes the fall for you.','xc-bolt':'Your steed runs off. With none, lose a level.',
'xc-hooves':'For your steed. +1 to run away.','xc-pepper':'For your steed. Fire and flame.','xc-steps':'For your steed.','xd-stripes':'For your steed.','xc-print':LVUP,'xc-party':LVUP,
'xd-ranger':'Pay cards to ride the monster, not fight it.','xd-laugh':'Undead. Weak to fire, Wizards and Bards.','xd-costume':'Discard a class. With none, lose a level.','xd-swagger':LVUP,'xd-rich':LVUP,
'xe-tunnel':'The lowest go up a level. Then a new dungeon.','xe-sign':'The dungeon stays. Draw a treasure.','xe-light':'Out of the dungeon: no rule until a portal.'};
if(typeof SHORTY!=='undefined'){Object.assign(SHORT,SHORTY);CARDS.forEach(c=>{if(c.y&&c.t==='level'&&!c.sp)SHORT[c.k]=LVUP})}   // cards-y.js

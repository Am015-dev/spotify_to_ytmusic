// the in-game rules, written in our own words
const RULES_HTML=`
<p><b>Goal.</b> Be the first hero to reach <b>level 10</b>. You can only gain that last level by killing a monster (a few special cards are exceptions).</p>
<p><b>Start.</b> Everyone is a level 1 human with no class and gets 4 door cards and 4 treasure cards. Before the first turn you may play any races, classes and items from your hand.</p>
<h3>Your turn</h3>
<ol>
<li><b>Get ready.</b> Play races, classes and items, change what you wear, and sell items worth 1,000 gold for one level. You can't sell your way to level 10. You may also <b>trade</b> an item on the table with a rival, or give it away: tap Trade. They can say no.</li>
<li><b>Kick open the door.</b> Turn over the top door card.
 <ul><li>A <b>monster</b>: you must fight it.</li><li>A <b>curse</b>: it hits you at once.</li><li>Anything else goes into your hand.</li></ul></li>
<li><b>If you didn't fight a monster:</b> either <b style="white-space:nowrap">look for trouble</b> (fight a monster from your own hand) or <b>loot the room</b> (draw a door card face down).</li>
<li><b>Charity.</b> If you hold more than 5 cards (6 for dwarves), give the extras to the lowest-level player. If that's you, discard them.</li>
</ol>
<h3>Fighting</h3>
<ul>
<li>Your <b>combat strength</b> is your level plus the bonuses of the items you wear. The monster's strength is its level plus any boosts.</li>
<li>You win if your strength is <b>higher</b>. Ties go to the monster, unless you are a warrior.</li>
<li>Anyone can join in: <b style="white-space:nowrap">one-shot</b> items (potions and so on) add to either side, and <b style="white-space:nowrap">monster boosts</b> make a monster tougher or weaker. <b style="white-space:nowrap">Wandering monsters</b> add another monster to the fight.</li>
<li>You may <b>ask one player for help</b> and promise them some of the treasure. Their strength adds to yours. You gain the levels; they get what you promised.</li>
<li><b>Winning:</b> gain a level per monster (some big monsters give 2) and draw the treasures shown.</li>
<li><b>Running away:</b> roll a die for each monster. On 5 or 6 you get away. Otherwise that monster's <b>Mishap</b> happens to you. A helper has to run too.</li>
<li><b>Death:</b> you keep your level, race and class, but lose everything else. Starting with the highest level, the other players each take one card from your body. On your next turn you come back with 4 new cards from each deck.</li>
</ul>
<h3>Items</h3>
<ul>
<li>You can wear 1 headgear, 1 armor and 1 footgear, plus items for your 2 hands.</li>
<li>You can have only 1 <b>Big</b> item at a time (dwarves can have any number).</li>
<li>Items you can't use are carried and give no bonus.</li>
<li>You can only change what you wear on your own turn, outside a fight.</li>
</ul>
<h3>Races and classes</h3>
<ul>
<li><b>Elf:</b> +1 to run away, and +1 level for each monster you help kill.</li>
<li><b>Dwarf:</b> any number of Big items, and a 6-card hand.</li>
<li><b>Halfling:</b> sell one item a turn for double. If you fail to run away, discard a card to roll again.</li>
<li><b>Warrior:</b> win ties. Discard up to 3 cards in a fight for +1 each.</li>
<li><b>Wizard:</b> discard up to 3 cards for +1 each to run away. Discard your whole hand (3+ cards) to charm a single monster away and keep its treasure.</li>
<li><b>Thief:</b> discard a card to give a player in a fight −2 (once per victim per fight). Discard a card to try to steal a small item: roll 4+ or lose a level.</li>
<li><b>Cleric:</b> discard up to 3 cards for +3 each against undead.</li>
</ul>
<h3>Expansions</h3>
<p>Each one is a switch under Play. Their cards carry a coloured letter. The rules follow the public rule sheets; many card numbers are our own.</p>
<p>New cards come early. With a switch on, every hero starts with at least one new door card, and the first doors (two for each hero) hold new cards from every switched-on expansion. The same deal for you and the rivals. After that the deck is an ordinary shuffle.</p>
<ul>
<li><b>Orc</b> (O): when a curse hits you, you may lose a level instead, but not at level 1. Beat a monster alone by more than 10 and gain one extra level.</li>
<li><b>Gnome</b> (S): when you fight alone, play one monster from your hand as an illusion and add its level. Your items starting with G or N give +1. Monsters take you for a Halfling. The Sniffer never catches you.</li>
<li><b>Bard</b> (S): in your own fight, discard a card and pick a rival. Both roll. Roll higher and they must help for free, but never for the winning level. When you win on your turn, draw 1 extra treasure, then throw one back.</li>
<li><b>Steeds</b> (U, W): one each. A steed is a Big item that carries itself. Its run bonus replaces yours. Behind a door you may fight it instead: level twice its bonus, 1 level, 1 treasure.</li>
<li><b>Hirelings</b> (U, W): one each, played any time. If you lose a fight, a hireling can take the fall: discard it and you get away.</li>
<li><b>Ranger</b> (W): instead of fighting a monster, discard as many cards as it has treasures. It becomes your steed, with that number as its bonus. No level, no treasure.</li>
<li><b>Boosters</b> (O, S, U, W): names that start with “…”. They count only while you wear a weapon, armor or headgear, whichever the card says. Change it, and the booster moves on to the new one.</li>
<li><b>Dungeons</b> (C): the big card beside the door is a rule for everybody. A portal behind a door works at once, then you draw another door. A portal in your hand: once on your turn, outside a fight. Four cards from your hand also buy a new dungeon.</li>
</ul>
<p class="small muted">Left out: more than one dungeon at a time, and hirelings who carry items themselves.</p>
<p class="small muted">A half-blood card lets you have two races, and a double-class card two classes. Curses can be played on anyone: here that's on your turn, during fights, or when someone else's turn starts. Names, card texts and art in this game are original. The rules follow the real card game.</p>
`;

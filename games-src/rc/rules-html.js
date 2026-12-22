// ---------- How to play (an original summary of the rules as this game applies them) ----------
const RULES_HTML=`<h2>How to play</h2>
<h3>A day in five steps</h3>
<ol class="turn5"><li><b>Morning.</b> The camp gives food and wood. A new card comes: it does something now, and stays until you deal with it.</li>
<li><b>You plan.</b> Take a pawn and put it on a lit place. Take it back as often as you like.</li>
<li><b>One pawn throws dice, two are sure.</b> One pawn can fail, get hurt or meet a surprise.</li>
<li><b>Start the day.</b> The jobs are done one after the other.</li>
<li><b>Evening and night.</b> Rain or snow comes, everyone eats 1 food, and without a shelter each loses 1 life.</li></ol>
<h3>What Play starts</h3>
<p>Scenario 1 by the book: all piles shuffled, 2 starting items, Friday with 1 or 2 castaways, the dog only when you are alone, the rain die on days 4 to 6 and all three weather dice from day 7. “With help” and “Hard” are the rule book’s own easier and harder game. “Late storms” and “Gentle island” are ours. It is a hard game: most games by the book are lost.</p>
<h3>Different here</h3>
<ul><li>Scenarios 4, 5 and 7 are not offered (they need lava, village fights and a bonus sheet).</li><li>The first wreckage is always the food crates; the random-wreckage variant is not offered.</li><li>The castaways come in a fixed order: Carpenter, Cook, Explorer, Soldier. In the board game you draw or choose them.</li><li>Two treasures, Fortune Tea and Warding Charm, have no use here yet.</li><li>Healing and moving camp at night are optional prompts; skills are used by tapping a castaway. The rules timing is the same.</li></ul>
<p>You are castaways on a wild island. Everyone wins or loses together. Finish the scenario's goal before the last round ends, and keep every castaway alive: if anyone dies (Friday aside), you all lose.</p>
<h3>A round, in six phases</h3>
<ol><li><b>Event</b> (not in round 1). Draw an event card: its effect happens now, and the card becomes a <b>threat</b> in the right-hand slot. The older threat slides left; a threat pushed off the left slot fires its <i>if ignored</i> effect. Cards with a book icon trigger the scenario's book effect; the others put a "?" marker on the build, gather or explore action.</li>
<li><b>Morale</b>. The first player gains or loses determination to match morale (−3 to +2; at +3 choose 2 determination or 1 heal). Solo: morale rises by 1 first.</li>
<li><b>Production</b>. Each unused source on the camp tile gives 1: wood gives wood, fish and birds give food.</li>
<li><b>Actions</b>. Place every character pawn (2 each), then resolve in order: threats, hunting, building, gathering, exploring, arranging the camp, resting. Resources you gain arrive only after all actions.</li>
<li><b>Weather</b>. Roll the dice the scenario shows for this round, plus any cloud markers. Each snow cloud burns 1 wood for heating. Every cloud (rain or snow) above your roof level ruins 1 food and 1 wood. The animals die can take food, knock down the palisade or attack (strength 3 against your weapon). A storm lowers the palisade.</li>
<li><b>Night</b>. Each castaway eats 1 food or takes 2 wounds. Without a shelter everyone takes 1 wound. Normal food spoils; dry food keeps. You may move the camp to a neighbouring tile (roof and palisade are halved, or lost without a built shelter). The first player passes on.</li></ol>
<h3>Actions and pawns</h3>
<table><tr><th>Action</th><th>Pawns</th><th>What it does</th></tr>
<tr><td>Threat</td><td>as printed</td><td>Meet its needs (item, weapon, resources) to take the reward and remove the card.</td></tr>
<tr><td>Hunt</td><td>2</td><td>Fight the top beast of the hunting deck: 1 wound per point its strength beats your weapon, the weapon drops by its loss value, then take its food and fur.</td></tr>
<tr><td>Build</td><td>1 rolls, 2 sure</td><td>Shelter, roof, palisade (wood <i>or</i> fur; 2/1 for 1–2 castaways, 3/2 for three, 4/3 for four), weapon +1 (1 wood), or an invention whose terrain and items you have.</td></tr>
<tr><td>Gather</td><td>1 rolls, 2 sure</td><td>Take 1 resource from one source on a tile off the camp. Two tiles away needs one more pawn.</td></tr>
<tr><td>Explore</td><td>1 rolls, 2 sure</td><td>Reveal a new tile next to explored land (up to two tiles from camp, one more pawn when far). New terrain unlocks inventions; icons add beasts, discovery tokens or totems.</td></tr>
<tr><td>Arrange the camp</td><td>1</td><td>+2 determination and morale +1 (four castaways: one or the other).</td></tr>
<tr><td>Rest</td><td>1</td><td>Heal 1 wound.</td></tr></table>
<p><b>Dice.</b> With one pawn fewer than a sure success you roll three dice. The wound die may hurt the actor. The success die decides the action; on a failure the actor gains 2 determination. The "?" die draws an adventure card from that action's deck. Some adventures have a second half that is shuffled into the event deck and comes back later.</p>
<p><b>Helpers.</b> Friday and extra pawns from items (Map, Belts, Lantern, Raft, Shield), the dog, finds and skills can join actions; only a character or Friday can lead. Friday can act alone: an adventure die only wounds him.</p>
<h3>Wounds, morale and determination</h3>
<p>Each character has a life track. Some spaces carry a morale-down arrow: filling one lowers morale. Anything you are forced to pay but can't costs 1 wound per missing unit. Determination pays for skills (once each a round). Resting, the Pot, the Fireplace and a few cards heal.</p>
<h3>Scenarios</h3>
<p><b>1. Marooned</b> (12 rounds): build Fire and a 15-wood signal pile (stages of 1–5 wood, one stage a round, added before the actions); have both in round 10, 11 or 12. <b>2. The Hexed Isle</b> (10 rounds): raise a Cross on five different tiles; book cards bring fog (+1 pawn, terrain hidden); the first totem is a temple to search, the second hurts, later ones bring fog. <b>3. Stranded Friend</b> (8 rounds): build the Rescue Raft, row out to rescue Ada before her wounds kill her, then build the Lifeboat. <b>6. Settlers</b> (12 rounds): shelter, roof, palisade and weapon at 1 or more plus all 9 dealt inventions; children arrive in rounds 7, 9 and 11 and must be fed.</p>
<p class="muted small">Names, card text and art in this game are original. Its rules and numbers follow a published co-operative survival board game. Details that the sources left open are listed in the game's rules notes.</p>
`;

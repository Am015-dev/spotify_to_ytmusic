# Spec: box "keepers", Keepers of the lamps (coverage.json x2). Rules engine only; needs the switchboard (plans/box-smithy.md)

XBOX.keepers = { n: 'Keepers of the lamps', year: 2012 }. Option key `council` in G.x (part 5). Everything in this file only with `G.x.keepers`. New code in src/x-keepers.js (loaded after effects.js), small hooks elsewhere.
"Unconquered" = held by its first owner, also when besieged with his army inside.

## Part 1: special dice
- `G.sp = { D: null, G: null, out: {} }`. A special die: ids lychnia, argyra, third (Empire), thing, vardas (Court). Faces (one string for each of six faces; `-` after a letter = the die leaves the game after use, see below; Q = draw a card, Y = Watch, B = use the thing):
  lychnia: A-, M, E, Q, Q, Y-  ·  argyra: C-, M, E, Q, Q, Y-  ·  third: C, A, M, E, Q, Y  ·  thing: C-, B, B, M, Q, Y-  ·  vardas: A-, A, M, M, Q, Y-
- In the pool from the round after its champion entered (part 2, 3), rolled with the action dice in rollDice. More than one special die on a side: one result is chosen, pend `{h:'spdie', side, d:{r:[{die, f}], back}}`, moves `{t:'sp', die}`; the others rest this round.
  If a Watch face is among them, only Watch faces may be chosen. When both sides must choose: the side that rolled more dice in all chooses first, on a tie the Empire.
- The chosen result: Y goes into the watch box (`G.hb.g++`, also for an Empire die, and it is no action); any other joins G.dice[side] as one more action die, `G.sp[side] = {die, f, i: its index}`. It counts for passing and may pay for "any die". A Lamp never changes it.
- Face Q: action `{a:'drawany', d: deck}` draws one card from an own deck (or the die is set aside). Face B: part 3. The letters C A M E work as on other dice.
- Leaving: when the next round begins and the chosen result of last round has `-`: that die is out for good (`G.sp.out[die]=1`) if kindled is on the map (Empire dice) or the marshal in either form (Court dice). A die is also out when its champion has fallen.
- `G.retrieved` counts only standard Empire dice taken back from the box, never a special die with Y.
- diceCount is for standard dice only, limits 6 and 10 stay; G.hb.g may exceed 10.

## Part 2: the keepers and the three Lamps
- G.lampOf = {lychnia:'D', argyra:'D', third:'D'} ('D' Empire, 'G' Court, 'x' used up). G.lamps stays the count of each side. The Empire's lamp move names the Lamp: `{t:'lamp', i, f, k}`; the Court's needs no name (take any it holds).
- CHARS `abbot: Ilarion, Abbot of Lychnia` (lv 0, ld 2, nat gr, region lanternvale) and `abbess: Eudokia, Mother of Argyra` (lv 0, ld 2, nat gr, region silverbough), x:'keepers'. Entry: Levy die (`a:'hero'`), when pt or gr is at war and the region is unconquered, also under siege (they stand with the garrison).
  They bring the dice lychnia / argyra from the next round on. They never move. They fall when their stronghold is held by the Court. For battle halves and card conditions they count as companions of level 3.
- Abbot: while in play each gr cataphract in lanternvale counts as a leader too (leadership in battle, like cv with vael). His Lamp: after an action with a standard Empire die that did not show Any, before the turn passes: pend `{h:'keepdie'}`: keep that die (it is unused again and does not lie in the watch box) for the Lamp lychnia, or not.
  Ask only when the Lamp is at D and the abbot is in play.
- Abbess: the Empire may raise gr troops in silverbough by Levy also when it is besieged. Her Lamp: when a standard Watch tile is drawn (hunt, road, card), tileq `{k:'mother'}`: give the Lamp argyra, the tile leaves the game for good (not in drawn, not in pool: `G.gone`), another tile is drawn in its place.
- `G.form.orrin = 'third'` (chosen before the start, o.x.third): Kosmas in his other form. His gift as guide is replaced: if he is the guide when the round begins and at least one standard Empire die came back from the watch box, the die `third` is rolled this round. In round 1 it is rolled if he is the guide at the start.
  Instead of drawing a card. His Lamp: when he stands on the map in an unconquered Empire settlement (town, city, stronghold), any die plus the Lamp third (`{a:'third'}`): that nation wakes and goes to war at once. Everything else (levels, kindled) as before.
- These Lamp gifts do not count for "one Lamp a round". After each the Lamp goes to the Court (G.lamps, G.lampOf).
- At the start of the game the first guide may be orrin or kestrel (it already may).

## Part 3: the lesser champions and the other forms
- CHARS `below: The Thing Below` (lv 0, ld 3, side G, x) region hollowdeep, `vardas: Vardas, Lieutenant of the Pass` (lv 3, ld 1, side G, x). They bring the dice thing / vardas. minionSeen and the entry of kindled ignore them, and ignore the marshal in the form 'chief'. They walk like the voice (not like riders).
- below enters by Levy at any time in hollowdeep; if hollowdeep is unconquered and not besieged, the Court raises one pt unit of either kind there (question). gr and df go one step toward war each.
  `G.below = 'asleep'` at first: level 0, never leaves. Face B or card gc17 of this box wakes it: level 2, walks. Awake and B again: one of: move an army with it, attack with an army with it, move it alone.
  In a battle +2 combat strength for its army. The Empire puts it to sleep with an Any die, or with a hero die when orrin or kindled stands in its region (`{a:'lull'}`): in hollowdeep it sleeps again; anywhere else it falls.
  When the relic is declared or found and its way leads into, out of or through its region, or it stays there: one more tile, reveal mark ignored; a Watch tile does nothing but kills both below and the guide (if the guide is the wretch, nobody).
- vardas enters by Levy in wraithpass when pt is at war, wraithpass is unconquered and the marshal is not in play in his black form. With a Court army in a free region, Levy: raise one pt skutatos there or turn one pt skutatos there into a cataphract. His die leaves when the marshal enters in his black form.
- voice, other form (`G.form.voice = 'old'`): may enter instead of the first when the Empire has 1 point or more, or the relic is on the last road; in a region with an unconquered pt stronghold. Same level, leadership, die. Gifts instead of his Levy-as-March: at a siege he may go on for one more round once an action without stepping an elite down;
  once a round a Levy die works as a hero die for the army he is with (move or attack). If one form was played or fell, the other never comes.
- marshal, other form (`G.form.marshal = 'chief'`, leadership 1): enters by Levy in the region of the relic (its figure) when the relic is not in a region with an unconquered Empire stronghold; or takes the place of the black form where he stands. The black form may take his place where he stands, under its usual condition. Such a change happens once in a game.
  Coming as chief does not wake the Empire's nations. Gifts: when the Court plays a hero-deck event card while he is in the relic's region, it may draw another hero-deck card (not together with the draw of 'seer'). When the relic is declared in a region without unconquered Empire stronghold, he may move there at once without a die (question).
  The first-round battle card gift belongs only to the black form. All cards that name the marshal work with both.

## Part 4: the tame wretch and the thirteen cards
- Four wretch tiles `{sp:'tame', v:0}`; two in the cup at the start. HUNT_SPECIAL.tame side D without entering specIn.
- Drawn by the hunt, the road, a stronghold or a card: damage 0, that tile leaves the game. If neither wretch nor tame is or was in play: CHARS `tame: The Tame Wretch` joins the relic as guide: G.C.tame='F', always the guide, level = highest level among the other companions there (as damage cut), ld 0. Otherwise the tile is put away and another one drawn.
- He counts as a companion for watch dice and random losses and may be taken as a loss. If he leaves, falls, or the relic is declared in an unconquered Empire city or stronghold: he is gone (never on the map) and the Court card `back` lies on the table. If he is the only companion left: he is replaced by the wretch, and `back` does not come.
- `back` (It Comes Back; not in a deck, tab 'back'): while the wretch guides, after a tile was drawn and before anything else, the Court may discard it: the first tile goes back into the cup, another is drawn and counts.
- Cards, XK('keepers', rep, no, ...), cb = battle halves that exist in CB:
  - DC25 C "He Knows a Way" cb blade: two more wretch tiles into the cup.
  - DC26 C "Safe in the Dark" cb shine: heal 1. Then `back` or `noreturn` leave the table without effect.
  - DC27 C "West Wind" cb withdraw: one Court card on the table is discarded (choice). None there: look at the Court's hand and discard one card of it (choice).
  - DS25 M "Every Man Counts" cb wall: 1 au skutatos in each of brinemouth, mossdale, lampfield; draw one from DS.
  - DS26 A "Rangers of the North Road" cb ground: choose a Court army in or next to a region of hl; 3 dice, 5+ hits; then 1 hl unit of either kind and 1 hl leader in one free region of hl next to the region attacked.
  - DC28 C "Three Lamps Again" cb withdraw: 3 dice; for each 5+ one Lamp comes back to the Empire: first those used up, then those the Court holds (choice which).
  - GC25 C "No Way Back" (tab noreturn) cb masters: pre: tame guides. Stays: when a wretch tile is drawn in the hunt, the Court may discard a hero-deck card from its hand, or this card: +2 corruption, nothing lowers it.
  - GC26 C "The Lore of the Lamps" (tab lore) cb masters: stays: after the roll, if an Empire special die shows Watch, the Court may turn one of its rolled dice to any face it likes. The Empire ends it with an Any die, or any die and a Lamp.
  - GC27 C "The Gates Are Shut" (tab gates) cb words: stays: relic declared or found into, out of, through, or staying at an unconquered Court stronghold: discard it for one more tile (Watch: nothing; reveal mark ignored). The Empire ends it with an Any die, or a hero die while orrin or the wretch guides.
  - GC28 C "Captain of Despair" (tab despair) cb servant: pre: marshal in play and the wretch does not guide. Stays: from the next action on every hero die the Court uses goes into the watch box as a Watch die after its action. Ends when the relic is declared in an unconquered Empire stronghold, or the wretch guides.
  - GS25 A "Shadow of the Black Wood" cb beasts: pre: riders or marshal in gallowmere. Raise pt skutatoi there: as many as the rider leadership there, 5 at most, 10 in the region; then this army may move or attack.
  - GS26 A "Madness and Horror" cb bats: pre: pt at war. Choose an Empire army in or next to a pt stronghold's region: 3 dice, 5+ hits; then raise 2 pt skutatoi: in that region if the Empire army is besieged there, otherwise in a free region next to it.
  - GC17 C replaces gc17: "It Is Awake" cb bane2: pre: below in play. Wake it. If awake: move an army with it, attack with an army with it, or move it alone.
- New battle halves in CB (and cbNeed, cbOp, CBEST, cbWorth):
  - withdraw, i 6: needs an Empire leader or companion in a field battle or sortie. Cancel 1 hit; then at the end of the round the Empire must stop (attacker) or retreat (defender) if it can.
  - masters, i 3: needs a champion of the Court. All Court leadership rests this round: +2 to the Court's combat roll; each unmodified 6 of the Empire's combat roll or roll again brings 1 more hit on the Court.
  - servant, i 3: needs a champion. The leadership of one champion rests: the Empire rolls 1 die less for each point, at least 1.
  - bane2, i 2: like bane, also allowed when below is in the battle.

## Part 5: the council (G.x.council)
- Other forms of six companions, chosen before the start, `o.x.council = {darian:{alt:1, home:1}, ...}`. All: level 1, ld 1, wake nobody by arriving (kestrel: as before). Kept in G.form; the levels are read through one function so that base games do not change.
  - darian: home citadel. Guide: may leave the relic for 1 damage less (like pell). +1 strength when the defender stands in a region of au or in crossing. In an au city or stronghold any die wakes au and moves it one step. Level 2 for walking.
  - brokk: home hammerdeep (smithy: ironreach or westdelve). The same with df: +1 when the defender stands in df; in hammerdeep any die wakes df and one step. Level 2 for walking.
  - sylwen: home oakthrone. The same with gr: any gr stronghold, one step. Level 2 for walking. She can still wake gr.
  - pell, hobb: home thistledown. Guide: both must be there in this form; both fall: a standard tile is cancelled. +1 when the defender stands in hl. Falling in a battle they return in a region next to it. In an hl city any die wakes hl and one step.
  - kestrel: Guide: if the relic's track is at 1 or more, the first die used to move it in a round does not go into the watch box (`G.F.aside`), it comes back next round. On the map as before.
- home:1 in round 1, relic phase: `{t:'home', c}` for each such companion places him in his home, not beside the relic. One so placed: the Court chooses one token, two or more: both: `G.tok = {fly:1, step:1}`; a token is an action instead of a die, one a round: fly = the riders and champions move (nzmove), step = one Court nation one step. It never counts as a die for passing.

## Tests
keepers-test.js in the style of heroes-test.js: one line for every sentence above, every card played twice, every new battle half fought twice; 12 computer games with the box, 6 of them with council, checkInvariants empty after every move. Computer players use the new things: enter champions when allowed, choose dice by worth, use the Lamp gifts.

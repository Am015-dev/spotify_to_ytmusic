# Shipwreck Isle: the expansions, rule by rule

Written before any code (BRIEF-COMPLETE step 4). Functions and numbers as published, words ours. Boxes in order of year: x1 (2013), x2 (2019), x3 (2020), x4 (2024).
"det" = determination, "pw" = pawns, E = book, B / G / X = brown / grey / green question mark.

## x1, The Survey Ship (2013)

Five linked scenarios and pieces for every scenario. Same castaways and same number of players in all five; a lost scenario is repeated, not the whole campaign.

**For every scenario**
- *Distance*: a job on the camp's place or next to it needs the normal pawns; each place walked over 1 more; the way must be explored. (Also the base rule of the second edition.)
- *14 event cards* (card: top / threat action / threat effect)
  | Card | Mark | Top | Action | Effect |
  |---|---|---|---|---|
  | old letter | G | morale -1, all -1 det, trap token on Explore | 1 pw + shovel: 3 det | nothing |
  | awful weather | X | no Rest, no Tidy this round | 1 pw + 1 food: 1 det | morale -2 |
  | bad fate | X | if possible: draw event cards until an adventure card, do it without "draw another", shuffle the others back | 2 pw: 1 det | as a book card |
  | blood marks | B | if possible: discard the top hunting card for 1 fur and 1 food | 1 pw + fire: 1 det | all 1 wound |
  | disturbing howl | G | if possible: reroll token on 3 places next to the camp | 2 pw: discard those tokens | all -1 det |
  | exhausted | G | exhaust one source of the camp's place | 1 pw + shovel: 1 det | palisade -1 or roof -1 |
  | good luck | G | one treasure, trap and monster token, mixed, face down on 3 places next to the camp | 1 pw: look at 2 mystery tokens | nothing |
  | morning cloudburst | B | resolve a rain cloud now | 1 pw + shovel: 1 det | palisade -1 |
  | mysterious traces | X | trap token on Explore | 1 pw: discard the trap token | monster token on Gather |
  | mystery awaits | G | random mystery token face down on Explore | 1 pw: discard the token | random token face down on Gather |
  | startled awake | B | roll the animal die now | 1 pw + knife + 1 wood: 1 det | roll the animal die now |
  | strange marks | X | the next new land gives no finds | 1 pw + weapon 2: 1 det | the next 2 new lands give no finds |
  | terrifying squeal | B | monster token on Explore | 1 pw + weapon 2: 1 det | monster token on Gather |
  | troubles in camp | X | random token face down on Gather | 1 pw: discard the token | random token face down on Explore |
- *6 mystery tokens* (2 treasure, 2 monster, 2 trap): after the next job of that kind (or on that place), whatever its result, draw one mystery card of that kind and do it; then discard the token.
- *5 crew cards*, never counted as players: Boy (1 helping pawn, 5 life, dies on the 6th wound, weather hurts him, does not eat), Horse (1 helping pawn, any land counts as next to the camp, nothing hurts it), Parrot (first player +2 det in the morale phase, before morale), Lookout (the land pile lies face up), Surgeon (own pawn: one day picks a herb, a later day uses it: anybody heals 1; nothing hurts him).
- *Missionary*, a castaway for any scenario, not advised alone. Life: 4 hearts, morale UP arrow, 5 hearts, morale down arrow, 1 heart (10 hearts, dies on the 11th wound). Own idea: Diary. Skills: 2 det no food spoils tonight; 1 det one castaway gives any number of det to another; 3 det discard any threat card without action or effect; 2 det no adventure card for a "?" just rolled.

Built (`ship.js`, tests X1-1 to X1-35): the 14 cards, the marks, the 5 crew members, the Missionary. The Surgeon's pawn has nothing else to do, so he works by himself: herb one day, healing the next time somebody is hurt.

**Campaign** (the goals of its five scenarios stand on a page that no public source shows, so the goals are OURS; islands 1 and 2 are built: `survey.js`, `survey-ship.js`, tests X1-40 to X1-86; islands 3 to 5 are not, see their open points below)
- *The Naturalist* always plays, extra: 1 pawn, collects det, can be first player, eats, sleeps outside like all; not counted for costs or "number of players". Life 4 hearts, down arrow, 4 hearts (scenario 2 with bonus: 6, arrow, 4). Skills: 3 det cover a morale arrow on any sheet until the end of the scenario; 2 det when hunting: beast strength -1; own pawn + 2 det: remove a black marker from a place next to the camp (usable after the action phase).
- *Crew* cards drawn per scenario: easy 2, standard 1, hard 0.
- *6 event cards* only with him: no job today / action 1 pw + 1 det: morale -1, effect no job today; 2 wounds / 1 pw: he loses 1 det, effect 2 wounds; no skills today / 1 pw: 1 det, effect morale -1 and all -1 det; only Rest today / 1 pw + pot-herbs (medicine): 1 det, effect 2 wounds; must eat 1 more tonight or 2 wounds / 1 pw + 1 wood: 1 det, effect all 1 wound; if possible lose 1 find of any kind / 1 pw + 1 det: 1 fossil, effect he loses 2 det.
- *Cabin board*: plants 5 points each (6), rare beasts 5 (6), sets 4 (5), fossils 1 (9), soundings (5) and tribe secrets (4) without points.
- *Bonus*: whole campaign in one sitting with no repeat +10 points.

**Scenario 1, 10 days** weather: day 5-7 rain; 8-10 rain + animals; day 10 also a storm token.
- Collection chests 3 wood: 3 chest tokens. Cages 2 wood + rope: 2 cages, again and again, never more than 4. Totem on a new land: a plant place. Beast lair on a new land: the hunting card as always AND a rare beast on the land.
- Capture a rare beast: 2 pw + empty cage; fight the top card of the BEAST pile; no food, no fur; 5 points. Fossils: gather on mountains or hills, 1/2 pw, also at the camp. Find plants: explore, 1/2 pw + pot; draw a plant card, do its top, it goes to the right threat space. Place chests: 1 pw, up to 2 chests on sources, no dice; a covered source gives nothing any more. Book mark: all three kinds of source (wood, fish, parrot) under chests make 1 set (4 points).
- 7 plant cards (top / action / effect): 3 wounds / 1 pw + medicine: 1 det / all 1 wound; night in the wild / 1 pw: 1 det / the first player spends the night in the wild; morale -2 / 1 pw: 1 det / discard 2 ideas; lose all det / 2 pw + medicine: all 1 det / all -1 det; 1 food or the plant is lost / 1 pw + 1 food: 1 det / end of production 2 food or lose 1 plant; all sources of that land exhausted / 1 pw + shovel: 1 det / exhaust one source at the camp; weapon -2 / 1 pw: 1 det / that castaway keeps a reroll token to the end.
- Special finds: 1 fur; weapon +1; ignore 1 rain cloud; 2 wood.
- Points: 0-15 campaign over, 16-30 nothing, 31-36 naturalist +2 det and all +1 det, 37-43 also morale +1, 44-50 also he starts with 2 life more, 51+ also one treasure.

Our goal for island 1 (OURS): 16 points on the evening of day 10. Our readings where the text is short: a caught animal leaves its cage, so "never more than 4 cages" counts the empty ones; chests may stand on our land and the next ones, one more pawn for each land walked over; the plant goes to the right space and pushes the other cards on like a morning card; the night in the wild of the Moonflower left alone is the next night.
Built as its own island in the choice of islands (`survey1`). The Naturalist is a castaway with `nat:1`: `G.np` does not count him.

**Scenario 2, 8 days** weather: 1-2 rain, 3-5 rain + animals, 6-8 also a storm token. Goes on from the end of scenario 1.
- Storm before it: roof -1, palisade -1, treasures and starting items away, all tokens away, token-making tools away, of the other tools half (rounded up) stay, hunting pile away, lasting food stays and other food goes, a big tree on each open land with totem and wood. The ship comes: morale +1 if below 0, all heal 6, lasting food = castaways + naturalist. No wreck card, no starting items; day 1 draws an event.
- Repair 6 parts, small or best: mast 1 tree + 1 fur / 2 trees + 1 fur (2 finds); cabin 1 wood / 2 wood + 1 fur (naturalist heals 2); cannons 1 wood / 2 wood + fire (weapon +2); rudder 1 wood / 2 wood + rope (morale +2); main hold 1 wood / 2 wood + 2 fur + medicine (all heal 1); fore hold 2 wood + 1 fur / 2 wood + 2 fur + rope (food lasts).
- Barrel 1 wood, many times, holds 2 water. Big trees: gather 1/2 pw. Search for beasts: explore 1/2 pw at a lair, then the lair is exhausted: 1 beast card into the hunting pile. Fill barrels: 1 pw at a river, no dice, one barrel per river and day; a camp on a river fills one in production.
- Book: all -1 det. Special finds: 1 fur; 1 build pawn; weapon +1; 2 det.

Our goal for island 2 (OURS): all 6 parts repaired, small or best, and a full barrel for each of us and one for the Naturalist, in the evening of any day up to day 8. Our readings: one big tree on each land with a totem and wood, also on land we find later; one search for animals on each land; the 2 life more of the best bonus are two wounds that do not count; the ship brings its lasting food also when the island is played alone; the harder starts put lands, used-up spots, ideas and tools down at random.
Going on from island 1: `carryOut()` keeps it in `swi_survey` on the device, `storm2()` applies the storm, the ship and the bonus.

**Open before islands 3 to 5 can be built**: 3 needs the effects and numbers of the 11 encounters, 6 shoals and 3 risk cards and the prices of its tools; 4 needs the tribe table (how far gifts, trade and enticing move the mood, where each mood begins); 5 needs the 5 diseases and the 9 beach cards. This file names them, but not what they do.

**Scenario 3, 12 days** at sea: no island. Weather: 2 ship dice each day, days 9-12 also the animal die.
- Board: 12 sea places, start and goal, 14 encounters, 6 shoals, 3 islets. Hull 10 wood and 5 rope (rope is counted here). Each part starts at damage I (best) or II (small). Repair I step 1/2 pw: from IV 1 wood, from V 2 wood; then a reroll token on it. Damage beyond V: the ship is lost.
- Day: event by its mark (E turn token; B rope or wood from the hull; X another encounter here; G 1 resource or the first player is hurt), the encounter here, every threat card that is up; morale; 1 food; jobs; weather; eat; the ship sails 1 place ahead. Food does not spoil.
- V effects: mast no sailing; cabin morale -2; cannons no hunting; rudder no turning; main hold each day 1 barrel with what lives of it; fore hold 1 set.
- Fight: roll 3 wound dice, wounds minus weapon; then weapon -1. Hunting 2 pw: fight, 2 food. Islet: tree, 2 wood, 3 food, then a special find. Hull: gather 1 wood. Remove an encounter, turn the ship: explore. Sound a shoal: naturalist, 1 pw.
- 11 encounters, each stopped for 2 det by one castaway; 6 shoals; 3 risk cards rolled with a die; turn token; 2 oars; 3 protection tokens.

**Scenario 4, 10 days** animal die each day, for the tribes. Tribes by players: 1-2: 2, 3: 3, 4: 4; wants wood / food / fur / weapon. Mood 11 or fewer boxes, start in the middle. A tribe moves by a die each day (off the edge: comes back at the other side). Brainstorm: det = castaways + naturalist: draw 2 ideas, keep 1. Entice a tribe: 1 pw + its want (not lost). Secret: explore 1/2 pw. Night: the camp moves 1 place towards a tribe; trade 3 finds against 3 tools or ideas; gifts; reaction: worst palisade -1 and all -1 det; bad all -1 det; good 1 culture point; best 1 culture point and the secret.
Book: every mood -1. Finds: 2 fur with a knife; weapon +2 with a knife; 1 food and a beast card; a gift for any tribe.

**Scenario 5, 8 days** a die each day (first player 1 pawn less tomorrow; morale -1; all 1 wound; rain now; 1 food or a rare beast; an old disease back), day 4 also 1 plant, days 5-8 also 1 plant and 1 beast. A herb stops the die. 5 diseases in the event pile (one per castaway and the naturalist). Start: knife, rope, pot, morale -1 / -2 / -3 / -3 and a wound, 4 wounds each. Naturalist: heal beasts (1 pw + herb: 2, then 5 points each), fossils (mountains 1, hills 2), mend a set, feed plants (food: 2, then 5). Herbs: gather on plains. Beach: 1 pw, turn 2 of 9 cards, find pairs. Culture points give 1 / 2 / 3 single-use pawns.

**Single scenarios**: tables for easy / normal / hard (finds 2 / 3 and 4 / 5; weapon 3 / 2 / 1; pawns 3 / 2 / 1; scenario 2 with 5 / 6 / 7 lands, 3 / 4 / 5 exhausted, 3 / 2 / 1 random ideas, 5 / 4 / 3 tools, 0 / 1 / 2 wounds, 5 / 3 / 2 roof and palisade, morale +1 / 0 / -1, 3 / 1 / 0 wood and fur).

**Together with others**: x3's Moaner cannot be used with x1's campaign (printed on the card).

## x2, The Whispering Dark (2019)

Not built. CORRECTION (23 Dec 2026): the older line "all cards can be read in public pictures" is wrong. A page-by-page look found one French article that shows the box: about 3 cards of every pile, not all. What can be read is listed under "Read from the pictures" below. The rest (about 170 of 250 cards) needs photos of the box or cards of our own marked "ours". Work order for whoever builds it:
1. *Horror mode* for the islands of the base box: sanity track, magic weapon, stone, the 9 castaways as cards with helper sides, new die sides, 60 surprise cards, 27 madness cards, 48 mornings, 24 mystery cards, 10 cultists, 8 conditions, 3 wrecks, local guide. One switch, not together with the other boxes (the book advises against it).
2. The two single scenarios (convicts; five lairs).
3. The campaign of five with its diary, 34 mornings, 17 pieces of equipment, new lands.
Useful from the other boxes: `XPARTS` with `b` (box), marks on jobs and lands (`ship.js`), `story()` and the branching leaflet (`driftwood-letters.js`), rules of an island as flags of `SCENARIOS[k]` and hooks of `SCEN[k]` (`driftwood-isles.js`).


The book advises against using it with any other expansion.
- 9 castaways as cards (2 skills; the other side is a helper: 1 skill once a day for 1 sanity). Dead or mad: go on as a helper; no helper left: lost. Dead: morale -2. Mad: the 3 madness cards of that castaway go into the adventure piles.
- *Sanity* track beside life; its arrow puts a breakdown token on the night: before eating lose 2 resources or tokens, else all lose sanity. Stickers: 5 new die sides (1 sanity; 1 white paint stops it). Madness tokens on the adventure piles, delusion tokens (each sanity loss +1), 8 condition cards, one each.
- *Magic weapon* beside the weapon; magic fights cost sanity instead of life. 10 cultist cards. Magic danger token.
- *Stone*, a third building stuff. Stone amulet, magic spear, white paint as new ideas. Traps tile: fish and parrots give nothing until learned. Scouting hunt: 3 pw, draw 2, choose 1.
- 4 new mystery kinds: curse, magic beast, spell, clue, 6 each. 60 adventure cards (20 each), 27 madness cards, 34 + 48 events, 17 equipment, 2 natives, local guide for 1-3 players (like Friday; more pawns on the side for two).
- *Campaign* of 5 scenarios with a diary, 19 special lands, 5 lairs; everything is carried over; first event phase is not skipped except scenario 1. *Horror mode* for the base scenarios. Scenarios 12 (convicts, 11 days) and 13 (5 lairs, horror only).

### Read from the pictures (functions, names ours; san = sanity, mad = madness token on a castaway)
- *Helpers* (each: 1 san for the skill, 3 san, then mad): heiress +1 use on an equipment card, never above its start; thug +3 weapon for one fight of anybody; doctor heals 1 life of anybody; antiquary 2 ideas, 1 on the board, the other back; psychologist 1 san back for anybody; priest turns food into lasting food (number hidden); reporter 1 reroll of any job die; officer 1 single-use extra pawn (kind hard to read); writer the top beast into the hunting pile, unseen.
- *Player sides*: officer 2 det weapon +1; reporter 2 det 1 find; priest 1 det before exploring, if it works and the land has a totem 1 life or 1 san; and 2 det the weapon also counts as magic today; psychologist 2 det + 1 san takes a mad token off anybody; and 3 det anybody discards a condition; doctor 2 det 1 life for anybody; thug 2 det weapon +3 for this job; heiress 2 det 1 san for a helper; and 3 det 1 equipment card; antiquary 2 det when gathering on a totem land +1 (kind hard to read). Hidden: both of the writer, second of officer, reporter, doctor, thug, antiquary.
- *Local guide* (side for 3): a reroll of any job die for 2 det; 3 life; a ? costs him 1 life, lost san 1 life; no shelter, no food, no weather.
- *Natives*: priest 1 san: a spell is discarded in place of going into the event pile; 1 san + 1 stone: 1 amulet or 1 paint. Warrior 1 san: ignore the land an idea needs; with a magic beast 1 san: name one side before the throw and ignore it in all throws.
- *Ideas*, each can be built again and again: magic spear (mountains + 1 stone) magic weapon +1; stone amulet (1 stone) 1 amulet; white paint (beach) 1 paint.
- *Cultists* (strength / weapon after / extra / gain): disciple magic 3 / magic -1 / breakdown on the night / 1 stone; shaman magic 4 / none / 1 curse / 1 amulet; warrior 5 / -2 / -1 det / 1 stone.
- *Mystery*: clue, an idea that needs the beach: put any 3 tokens on it, later discard one of them in place of its effect; magic beast, throw the animal die: one side beats it, one costs 1 life and again, one 1 det and again, empty again; curse: 2 different sources next to the camp used up; spell, keep it: do the effect of your skill twice, then 1 life and into the event pile, there: the first castaway may only build, tidy or rest today, draw another.
- *Conditions*: each loss of san also costs 1 life; whoever must pay det pays all of it; each book sign costs 1 life.
- *Mornings, horror mode*: X-type, brown wound sign: below morale 0 the first castaway gets a mad token / 1 pw: 1 det / everyone with a mad token 1 life. G: the first castaway 2 san / 1 pw: 2 det / 2 san.
- *Mornings, campaign* (one for each island): 1 X: morale -1/-2/-3 costs anybody 1/2/3 san / 2 pw: 1 san back / throw the three wound dice for san; 2 B: first castaway mad, 1 wood for every mad token / 1 pw + 1 paint: the token goes / snow cloud tonight; 3 G: first castaway mad, 2 cultists into the hunting pile / 1 pw + 1 wood: 1 san for a helper, look at 1 hunting card, a cultist goes away / animal die tonight; 4 E: throw the grey surprise die: ? each helper 1 san, else one helper 2 / 2 pw + 1 amulet: each 1 san back / green wound die for each helper; 5 E: first castaway mad and a magic beast / 2 pw: 3 san back / a magic beast.
- *Surprises*: gather: leave it, or a reroll on this land and into the event pile (breakdown on the night, draw another); 1 mystery card, only trap or curse. Build: a reroll on building; if mad a condition, else -1 det. Explore: 1 amulet and a danger marker on exploring, else a breakdown on the night; if mad fight a cultist, else 1 life. *Madness*: gather: if possible 1 stone or 1 amulet; build: each castaway -1 det; explore: the night in the wild. All three are shuffled back.
- *Equipment*: rifle +5 for a fight, 2 uses go each time (starts at 2); tins 1 lasting food, 6 uses; kit: rope, shovel, knife, pot. *Convicts*: nobody, 1 equipment card; strength 4, then each day 1 food for a single-use pawn (that food does not feed the convicts); strength 3, weapon -1, without medicine 1 life.

## x3, The Driftwood Box (2020)

Fourteen small modules, each its own part; "All of the box" and single parts can be chosen.
1. *13 finds in two sets*, mixed with the others. Set 1: bandage (ignore the wound die), rum (3 det to camp), tracks (1 beast card into the hunting pile), biscuits (1 lasting food), sail (roof +2 for today), rope (the rope is built, free). Seventh of set 1 and set 2: coconuts (weapon -1: 2 food), salt (2 food: 1 lasting food), cross map (with the Map: 5 det), tiny totem (with the shovel: counts as a totem), vodka (a failure is a success, without 2 det), sling (1 wood: weapon +2, it stays), pistol (weapon +3 for one fight).
2. *7 beasts*: strength / weapon / food / fur: llama 3/0/3/2; tortoise 2/0/3/0, roof +1 with a shelter; sea lion 7/-3/5/2, 2 build candles; finches 1/0/2/0 and 1 lasting food; dodo 3/-1/3/0, all -1 det; condor 3/-1/3/0, no medicine: all 1 wound; howler 5/-2/4/2, one treasure.
3. *14 hunting adventures* in the beast pile (a card that needs a beast skips them and the beast pile is shuffled again; an empty hunting pile: take from the beast pile): lake: 3 food, or 2 food and 3 beast cards into hunting; viper: 1 food, 1 beast card into hunting, keep: weapon +3 once; trace: a green adventure, then 2 hunting cards, fight one; surrounded: 2 hunting cards, fight the stronger, or night in the wild; ram: 3 food and weapon halved (down), or fight the top hunting card; prints: 3 beast cards, fight one; cottage: a monster and 3 food, or a trap and 1 food and 1 treasure; lost: 1 wound, then 2 hunting cards, fight one and night in the wild, or 2 food and -2 det if possible; hunger: 1 food, or fight the top hunting card with strength +2 and fur +1; dead pig: 3 food, of 3 beast cards the strongest on top of hunting; dam: gather success die: success 2 food, else 1, or fight 4/-1/3/1; dance: fight the top beast card and +1 strength on hunting to the end, or 1 food; calf: 2 food, or 3 food and morale -1; alpha: nothing, or fight the top beast card, food and wounds doubled.
4. *7 events*: birds E: no Tidy today / 2 pw: all 1 det / no Tidy; weak E: 2 skills of each castaway off today / 1 pw: 1 det / 3 skills; old chests E: 10 treasures out of the mystery pile / 1 pw: 3 mystery cards, only 1 monster or 1 treasure / nothing; deluge E: if possible -1 find / 1 pw + 1 wood: 1 det / if possible -1 find and weapon -1; torrent B: wood made today comes tomorrow / 1 pw: 1 wood / no wood made today; quiet night G: if possible 1 card off the hunting pile / 1 pw + weapon 2: 2 food / nothing; night surprise X: 1 mystery card / 1 pw: 1 mystery card / 1 beast card on top of hunting.
5. *12 mysteries*: pistol (2 uses, weapon +4 for a fight); oil lamp (2 uses, ignore a trap); very old map (black marker on the land pile, goes to the next land; there one Explore job, success: 3 treasures; marker away either way); rusty machete (weapon +2 or 2 wood). Traps: dust (draw another trap); slime (3 wounds if you have a special wound); pit (night in the wild); snare (if possible weapon -1). Monsters: wild dog (2 wounds if weapon below 4); monkey (if possible weapon -1); maggots (3 markers on Rest: no Rest while one lies there, one off each night, from tomorrow); rats (2 food, also from tomorrow's).
6. *Hunting dog*: 1 pawn for Hunt only, weapon +1 and 1 wound less. Not with the other dog (advice).
7. *6 crew*, choose 1: Artist (pawn, 4 life, first player +1 det), Old Cook (pawn, 5 life, each beast +1 food +1 fur, weather hurts him) both "?" = 1 wound and need a shelter; Pilgrim (one reroll of any job die a day); Quartermaster (each starting item 4 uses); Sawbones (3 life, no pawn, weather hurts him; healing over a morale arrow gives morale +1); Tribesman (hunting pile face up).
8. *Beach search*, once a day: gather on land 8 in place of wood or fish: 1 of 9 cards: 4 nothing (shuffled back), starting item, rope built, knife built, 3 lasting food, 1 fur and a beast card into hunting.
9. *10 traits*, one each at random: Child (never hunts; wounds of the animal die never), Bull (eats 2 if possible; palisade +1 at the start, also without a shelter), Old one (never explores; twice a game: weather dice before the jobs), Moaner (morale starts at -2; each morale phase someone else +1 det), Pirate (camp never on the first explored land; if he takes the first exploring job, also when it fails: 1 treasure), Lazy (1 pawn a job; Rest twice: 1 more life), Rough one (never det from morale; no morale arrows), Leader (last to eat when food is short; +1 det before morale), Drunk (2 pawns on one job of build, gather, explore: an adventure card; 1 more food: heal 1), Pessimist (no reroll skills; a failed first job may be done again instead of the second).
10. *9 secret traits*, one each: 1 pawn until the first totem, then a treasure; 1 pawn until the first book card, then lose all det; 1 pawn until the first mountains are found, then a starting item (both come at the start of the next night); always a wound until the own idea / the shelter / 1 more food eaten; +1 det each morale phase until the own idea; until the first morale arrow, which then costs 2; to the end.
11. *9 glass ideas*: glass (beach; 1 find; put out with the 9 fixed ideas), glass + fire: one reroll per Explore job; + mountains: 1 find more each time; + hills: morale +2; + pot: one weather die before the jobs; + 1 fur: heal 1 each night; + 1 wood: an explore pawn; + rope: weapon +3, the first "weapon -1" flips it back for -3; + 1 food: 3 lasting food. After setting it out the other 8 go into the ideas, 5 are drawn.
12. *Herb garden*: after a gather job on plains a marker at I; each production 1 step; at III heal 1, then round again. *Pen*: a gather job on parrots may put 1 marker instead of the food; with 2 markers 1 food each production.
13. *4 shelter upgrades* by the camp's land, one build job after the shelter: mountains: food lasts; plains: rain die in production; river: 1 food each production; hills: each palisade gain +1. Lost when the camp moves to other land.
14. *3 spyglasses*: once each 5 det (break it). *Volcano trail*: on the volcano scenario, days 1-3, once a day an Explore job on the volcano: 2 mystery cards (1 treasure), weapon +2, or 2 starting items, each once.
- *Gamer*: life 4, down, 3, down, 2, down, 3. No own idea. 3 det: a free build or gather pawn once this round; 2 det: 1 wound less hunting; 3 det: an adventure card done is discarded, not shuffled in; 3 det: 2 mystery cards, only the first treasure.
- *Sailor*: life 2, down, 8. Own idea Raft: rope + 2 wood: a gather or explore pawn. 2 det: river lands do not count as distance for explore or gather; 3 det: special gather on a totem land, once per land: 1 mystery card, only trap or treasure; 2 det: 1 food into lasting food; 1 det: reroll any wound die.
- *Blank cards* (3 events, 6 adventures) and *food pieces*: no rules.
- *5 scenarios*: treasure chart (6 days), poachers (10), two times (10), the boy's island (6, for children too), the lost doctor (10). Sheets read; rules in `coverage.json`.
  Built: *The Cage Thieves* (sheet 10), *Yesterday and Today* (sheet 11), *The Clock and the Crocodile* (extra sheet). `driftwood-isles.js`, tests X3-180 to X3-214. *The Missing Surgeon* (sheet 8) and *The Old Captain’s Chart* (sheet 9): `driftwood-letters.js`, tests X3-220 to X3-278. Our readings where the sheets are silent: several slow markers all count for the next exploring job; the roof stops snow before rain; an ending that only says when we win counts as lost otherwise. The food for luring is paid even when the throw fails; a cage finished today is used from tomorrow on (hunts come before building).

## x4, The Thick Logbook (2024)

A book of separate stories sold on its own. No official public rule text or card list found: every value stays "not public". It is not built from scans.

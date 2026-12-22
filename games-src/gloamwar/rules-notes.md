# Gloamwar: rules notes

Gloamwar copies the rules and component structure of the top-ranked two-player epic fantasy war game (second edition). Names, sentences and pictures are our own. Since 22 Dec the 96 event cards, the companions and the minions do what the published ones do (CARDS.md lists each with its source); before that their functions were our inventions. Sources: the official second-edition rulebook text and the official action-dice reference sheet (read for mechanics only; nothing copied). Marks: **[unverified]** = could not be confirmed from text, chosen from memory and logged here.

## Sides and goal
- Two sides: the **Dawn League** (5 nations) against **the Gloam** (3 nations).
- Dawn wins at once when the Company takes the 5th step of the Ashen Road with taint below 12, or at the end of a turn holding Gloam cities/strongholds worth **4 VP**.
- Gloam wins at once when taint reaches **12**, or at the end of a turn holding Dawn cities/strongholds worth **10 VP**. City 1 VP, stronghold 2 VP, towns and fortifications 0.

## Turn
1. Recover dice (the Dawn takes back dice in the hunt box; record how many) and each side draws one card from each of its two decks. Hand limit 6.
2. Company phase (Dawn): declare the Company (move it up to its unseen steps; in a Dawn-held city or stronghold heal 1 taint and wake that nation), change the guide, or enter the Ashen Road from Blackgate or Wraithpass.
3. Hunt allocation (Gloam): 0 to (companions in the Company) dice into the hunt box; at least 1 if the Dawn took dice back this turn; always may put 1.
4. Roll: Dawn rolls all its dice; Gloam rolls the rest; every Gaze result goes to the hunt box.
5. Actions: Dawn first, then alternate one die each. A side with fewer dice left may pass. When one side is out, the other uses the rest. Lamps: once per turn change a die to another face (Dawn: not to Will and not to a plain Army face; the used Lamp passes to the Gloam, who may change one die to any face, the Gaze included (that die goes to the hunt box), once per turn, then discards it).
6. On the Ashen Road, if the Company neither moved nor hid this turn: +1 taint. Then the military victory check.

## Dice
- Dawn faces: Character ×2, Muster, Muster/Army, Event, Will of the Dawn. Starts with 4 dice, +1 for Kestrel Crowned, +1 for Orrin the Kindled (max 6).
- Gloam faces: Character, Army, Muster, Muster/Army, Event, the Gaze, one of each (verified 11 Dec: only the Dawn die repeats a face, Character, and has Army only on the Muster/Army face). Starts with 7, +1 per minion in play (max 10).
- Character: move the Company (+1 step, hunt, die into hunt box), hide it, separate companions, move companions (Dawn); fly all Gloamriders and move minions (Gloam); move or attack with one army that has a leader or character; play a character card.
- Army: move up to two armies one region each, or attack with one army (siege and sortie included), or play an army card.
- Muster: stir one friendly nation one step (sleeping Dawn nations stop one short of war), or raise troops in free settlements of nations at war (1 elite, or 2 regulars, or 2 leaders, or 1 regular + 1 leader, each in a different settlement; Gloamriders only in Pale Throne strongholds), or bring a minion in (Gloam), or play a muster card.
- Event: draw a card from either deck, or play any card. Will of the Dawn: any face, or bring Kestrel Crowned / Orrin the Kindled into play.

## Politics
- Track of 4 boxes (3, 2, 1 steps, At War). Start: Greenhold, Deepforge, Hearthlands, Varrn 3 steps; Aurelmont 2; Pale Throne and Corvel 1; Sundered Hosts 2. Greenhold and all Gloam nations start awake.
- +1 step each time an army of the nation is attacked and each time one of its settlements is captured. Woken by: an attack, an enemy army entering its land, the Company declared in its city/stronghold, a companion who can wake it arriving there (Orrin, Kestrel, Pell, Hobb wake any nation; Darian, Sylwen, Brokk their own).
- Nations not at war cannot attack, cannot muster with dice, and their units cannot enter another nation's region.

## Armies and battle
- Stack limit 10 units; behind stronghold walls 5. Dawn losses are gone for good; Gloam losses return to reserves.
- Battle dice: one per unit up to 5, hit on 5+ (natural 1 misses, natural 6 hits). Leaders and character leadership re-roll misses up to 5. Each round both sides may play one card for its combat half, if its condition holds. The halves work in the order of their initiative number (0 to 7, low first, defender first on ties), each at its own moment: before the roll, at the roll, the re-roll, the losses or after them.
- Cities and fortifications: attacker needs 6s in round 1. A stronghold's defenders may fall back behind the walls before a round (the attack ends; the attacker may move in and lay siege). Storming the walls: attacker hits on 6, one round only unless the attacker turns an elite into a regular to press on. Sortie: the garrison attacks the besiegers as a field battle.
- Each side chooses its casualties, attacker first: one hit removes a regular or turns an elite into a regular; two hits may remove an elite (loss tokens beside the battle; offered only when the army has both regulars and elites). Leaders and characters die with their last unit. After each round the attacker may stop; if not, the defender may retreat to a free neighbour. A winner may advance; entering an enemy settlement captures it.

## The Company and the Hunt
- Starts at Lanternvale, hidden, progress 0, taint 0, guide Orrin, seven companions.
- Moving: +1 step, then the Gloam rolls its hunt dice (max 5): each 6 succeeds, with +1 per Dawn die already in the box this turn. One re-roll each for a Gloam-held stronghold, a Gloam army, Gloamriders in the Company's region. Success draws a hunt tile.
- Tiles: number = taint; the Gaze = number of successes (on the Ashen Road: every die in the hunt box). Reveal marks reveal the Company: it moves up to its steps (not into a Dawn city/stronghold) and must hide before moving again; one extra tile for each Gloam-held stronghold it leaves, passes or enters (the engine takes the path with the fewest). Damage may be cut by letting the guide or a random companion fall (cut = level).
- Hunt pool: 16 standard tiles (Gaze ×4, 3 ×3, 2 ×2, 2+reveal, 1 ×2, 1+reveal ×2, 0+reveal ×2; verified 11 Dec, was 0 ×2 without reveal and 2+reveal ×2). Drawn tiles stay out; Gaze and special tiles return when the Company enters the Ashen Road; an empty pool refills with standard tiles. plus 8 special tiles (4 Dawn, 4 Gloam; every Gloam special tile stops a road step) added by cards and entering the pool on the Ashen Road.
- Ashen Road: no hunt roll, every move draws a tile, a stop tile blocks the step, 5 steps to the Kiln. Companions cannot leave there.
- When no companions remain the Hollow Wretch joins as guide.

## Characters (published levels, leadership, guide gifts and entry rules; names ours; heroes-test.js; CARDS.md has each gift)
- Orrin (3/1), Kestrel (3/1), Darian (2/1), Sylwen (2/1), Brokk (2/1), Pell (1/1), Hobb (1/1); Kestrel Crowned (3/2), Orrin the Kindled (3/1), the Hollow Wretch (0/0).
- Minions: Vael the Brass Magus (never leaves Corvel Tower), the Wraith-Marshal (flies like a Gloamrider), the Voice of the Throne (moves 3). Each adds a Gloam die. The entry conditions are the published ones, moved to our places.

## Cards and heroes: published, before, now (22 Dec 2026)
| What | Published | Before | Now | Source |
|---|---|---|---|---|
| Functions of the 96 cards | 4 decks of 24 | 12 had a published function, 84 were inventions | 96 published functions | full text list of the special edition, checked against the second edition's rule book and questions and answers where they speak |
| Types in the strategy decks | Empire side 8 army, 16 muster; other side 11 army, 13 muster | 12 and 12 in both | 8 and 16; 11 and 13 | same list |
| Battle halves | initiative 0 to 7, own conditions, own moment in the round | initiative 1 to 9, ours | published | same list |
| Cards that stay on the table | 14 | 9 | 14 (4 + 3 + 5 + 2) | same list |
| Watch tiles from cards | 4 + 4 with their own numbers | our numbers | published | list and rule book |
| Companions, two upgrades, last guide, minions | levels, leadership, guide gift, own gift, entry | levels right, gifts ours | published | one-page overview of the second edition, rule book |

Not verified: no public list of the second edition itself with all card texts was found, so single words may differ from it. Where a card names a place, the region with the same role on our board stands in (table `AT` in src/cards.js).

## Simplified on purpose (each one checked against the original in REAL-GAME-DIFF.md, 11 Dec)
- Casualty choice is per kind (regular / elite steps down / elite for two hits); the nation that loses the figure is the one with most of that kind. The kind is the real decision; the nation rarely matters and asking would add a token per nation.
- Army splits offer three sizes (all, all but one, half; regulars stay behind first, leaders march). The original allows any split; three tokens keep the table to one row of choices.
- An attacking army attacks with all its units of nations at war (no rearguard split at the moment of attack); march part of the army away first to keep a garrison. A winner advances with the whole army.
- Event decks never reshuffle (as in the original); played cards are discarded face up.
- Online and hot-seat play are not built; you play either side against the computer.

## Balance of the full war (22 Dec 2026, tools/war-sim.js, computer against computer, no turn limit, 638 games)
- Empire wins, Normal against Normal: relic plan 53 of 100 (89 games), war plan 51 (88), mixed plan 49 (88). The three plans lie within 4 points of each other.
- Always taking the game's own hint: 59 of 100 (mixed plan without noise, 71 games). Target: under 60. A player who also looks ahead (Hard) wins 66 (159 games).
- Length: relic plan 8 rounds (6 to 11), war plan 15 (6 to 25), mixed 12 (7 to 18). Every game ended by a published victory condition.
- Nothing was tuned: no rule and no computer player changed. Not measured for the full war: random play.
- Run it again: `node tools/war-sim.js --war long --n 200 --from 101 --secs 90 --procs 4 [--d expert]`.

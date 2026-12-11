# Eternal Decks: design (original roguelike deckbuilder)

**Pitch.** The Archivist tore the Eternal Deck apart and wrote a loop under the old library. Each run you climb it with a small deck. Whatever happens,
one card from your deck becomes **Eternal**: it starts every later run of that hero. The loop gets stronger with you.

**Run.** Pick a hero, start with 8 cards (+ your Eternal cards). Each act is a map of 10 floors + a boss: fights, elites, rests, shops, events, chests.
Fights: 3 Energy and 5 cards a turn; cards cost Energy; foes show their next move (intent icon + number). Win a fight: gold + pick 1 of 3 cards (or skip),
elites and bosses also drop a relic. Rest: heal 30% or upgrade a card. HP 0 ends the run. Beat the last boss of the acts you have open to win.

**Full rule set.** Every rule is listed in `RULES-CHECKLIST.md`. Besides the turn loop: potions (3 slots, drink or throw, from fights, chests and shops), cards that make you pick a card (discard, exhaust, upgrade), Innate / Retain / Ethereal, an exhaust pile you can view, the boss relic choice after each act boss (energy relics with drawbacks), Old Morwen's opening blessing, upgrade preview at rest.

**Teaching.** The first fight is a scripted lesson. After that, each of the 31 rules is shown once in a bubble beside the thing it is about, the first time it matters (no OK buttons: your next real tap marks it learned). How to play lists every rule with a star for the ones already shown. Proof: `node teach-walk.js`.

**Meta.** Embers per run (floors, elites, bosses, a win) raise your level. Features arrive one at a time so the first runs stay simple:
L0 fights and rests, 1 hero, 1 act; beat a boss to open the next act; L1 relics, L2 upgrades, L3 shop, L4 events, L5 Ranger, L6 2 Eternal slots,
L8 Ember Mage, L10 3 slots, L12 Cutpurse, L15 4 slots. A full 3-act win raises that hero's Ascension (1-10, one new rule each). 22 achievements, stats.

**Heroes and keywords.** Bram the Vowknight (Might, Guard: big hits, block that stays), Sylra the Ranger (Venom, Volley: poison and many hits),
Oswin the Ember Mage (Burn, Focus: burn that spreads and lingers), Nix the Cutpurse (Shivs, Combo: free knives, cards that scale with cards played).
35-37 cards each (Knight 37) + 18 neutral + 8 tokens and curses = 168.

**Statuses.** Might, Grit, Guard, Armor, Spikes, Regen, Fury, Focus, Pyre, Kindle, Miasma, Envenom, Nightshade, Insight, Surge, Echo, Quiver, Flow, Edge,
Cuts, Afterimage, Juggernaut, Shell, Enrage; Dazed (deal 25% less), Exposed (take 50% more), Frail (25% less block), Venom (lose HP each turn, then 1 less),
Burn (damage at turn end, then loses a third).

**Story shell.** Villain: the Archivist (act 3 boss). Recurring cast: Old Morwen (guide), Pip (shop), Wrenna (rest), Tansy, Hobb, Grub, Bodkin (events).
Scenes at the first run, each new act, each boss; 9 story chapters in `campaign.json` (Menu > Story chapters).

**Files.** `src/data.js` all content, `src/engine.js` DOM-free rules (seeded), `src/bot.js` combat + run AI, `src/ui.js` page, `src/scn.js` scenarios,
`rules-test.js`, `sim.js` (balance), `hours.js` (HOURS.md), `blind.js` (blind tester), `tools-art.py` + `art-map.js` (art copy + ART-MAP.md).

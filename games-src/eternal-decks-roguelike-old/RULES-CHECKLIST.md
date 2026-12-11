# Eternal Decks: rules checklist

Every rule of the game, where the engine does it (src/engine.js), the test that proves it (rules-test.js unless a ?scn= is named) and where the player is taught it.
Teaching proof: `node teach-walk.js` plays fresh-profile runs in the real page and records each rule bubble shown (31 of 31).

| # | Rule | What the player learns | Engine | Proof | Taught |
|---|---|---|---|---|---|
| 1 | Energy | Cards cost Energy, shown in the gem. You get 3 each turn. | playerTurn, canPlay | Strike deals 6 for 1 energy; cannot play without energy | tutorial step 1 / coach on the gem |
| 2 | Playing cards | Tap a card, then a foe. Or drag it onto the foe. | playCard | Strike deals 6; ?scn=ed-play | tutorial / coach on a lit card |
| 3 | Intents | The icon over a foe is its next move. A sword is an attack. | intent, endTurn | foe attack intent 10 minus 4 block; ?scn=ed-intent | tutorial step 5 / coach on the intent |
| 4 | Block | Block soaks damage. It is lost at the start of your turn. | gainBlock, hitPlayer | Guard gives 5 block; block soaks first | tutorial step 6 / coach on a Skill when a foe attacks |
| 5 | End turn | Unplayed cards are discarded. Foes then act. | endTurn | foe block intent; your block clears | tutorial step 5 / coach on lit End turn |
| 6 | Draw and discard | You draw 5 each turn. Played cards go to the discard pile. | drawN | War Cry draws 2 | coach on Draw pile, turn 2 |
| 7 | Reshuffle | When the draw pile is empty, the discard pile is shuffled in. | drawN (reshuffle) | fuzz runs (decks cycle every fight) | coach on Draw pile when it is nearly empty |
| 8 | Card types | Attacks hit, Skills help, Powers stay all fight. | playCard (type rules) | powers stay in play, not in discard | coach on a Skill/Power card |
| 9 | Exhaust | Exhausted cards are gone until the fight ends. | playCard, X.exhausts | War Cry exhausts; Shiv exhausts | coach on the Gone pile |
| 10 | Powers | A Power leaves your hand and works for the rest of the fight. | playCard | powers stay in play | coach on a Power card |
| 11 | Statuses | Tap a status chip to read it. Most fade each turn. | addSt, tickDown | Exposed +50%, Dazed -25%, Frail, Venom, Burn ticks | coach on a status chip (tap shows the rule) |
| 12 | Choosing a card | Some cards ask you to pick a card in your hand. | runOps pend, X.choose | Burning Pact, Steady Aim, Armaments picks; ?scn=ed-choose | coach on the pickable cards |
| 13 | Keywords | Innate starts in hand. Retain stays. Ethereal fades. | startCombat (Innate), endTurn (Retain, Ethereal) | Innate, Retain, Ethereal tests | coach on a card with a keyword |
| 14 | Hand size | You can hold 10 cards. Extra draws are lost. | drawN (10 max) | hand holds at most 10 | coach when the hand reaches 9 |
| 15 | Rewards | Take one card or skip. A thin deck draws its best cards. | winCombat, pickCard | reward: 3 cards + gold; ?scn=ed-reward | coach on the reward cards |
| 16 | Gold | Gold buys cards, relics, potions and removals in shops. | takeGold, buy | reward gold; shop buys | coach on the gold chip |
| 17 | The map | Climb one room per floor along the paths. The boss waits on top. | genMap, choices, goNode | every room leads on / is reachable; ?scn=ed-map | coach on a reachable room; ?scn=ed-coach |
| 18 | Rooms | Fight, Elite, Rest, Shop, Event, Chest. Plan your path. | genMap node types | first run: all room types (rules-spec-test A3) | coach on a special room |
| 19 | Rest | Heal 30% of your HP, or upgrade one card. | rest | Sand Glass: rest cannot heal | coach on Rest button |
| 20 | Upgrades | An upgraded card is stronger. Its name turns green. | canUpgrade, rest up | Armaments upgrade; upgrade preview in the rest picker | coach on Upgrade button or a green card |
| 21 | Shop | Buy cards, relics, potions. Removing a card costs more each time. | openShop, buy | shop sells potions; ?scn=ed-shop | coach on a shop card |
| 22 | Events | Strangers offer deals. Read the choices. | eventOpt, runRunOps | ?scn=ed-event (Hot Spring heals 20) | coach on an event choice |
| 23 | Relics | Relics work on their own, all run long. | gainRelic, relicHook | ?scn=ed-relic; Cracked Crown passives | coach on the Relics button |
| 24 | Potions | Tap a potion to drink or throw it. You hold 3. | usePotion, gainPotion, dropPotion | Fire Flask, Iron Tonic, Healing Tea; belt holds 3; ?scn=ed-potion | coach on a full potion slot |
| 25 | Elites | Elites are tough but drop a relic. | startCombat kind e, winCombat relic | fuzz runs | coach on an Elite room |
| 26 | Bosses | Beat the boss to finish the act and pick a boss relic. | winCombat boss, takeBossRelic | act boss: choose 1 of 3 boss relics; ?scn=ed-bossrelic | coach on the boss room |
| 27 | HP | HP carries between fights. At 0 the run ends. | hitPlayer, loseRun | HP 0 ends the run | coach on HP in the top bar when hurt |
| 28 | The Eternal card | When a run ends, one card stays in your deck forever. | finishRun vault | Eternal card saved and starts the next run; ?scn=ed-end | coach on the kept card |
| 29 | Embers | Runs earn Embers. Levels unlock heroes and Eternal slots. | embersFor, levelOf, feats | embers earned; level unlocks | coach on the level line on the title |
| 30 | Ascension | Win all 3 acts to unlock a harder level with one new rule. | asc rules in startCombat, newRun | Ascension 6/8 test | coach on the Ascension picker |
| 31 | Blessing | Each run starts with a gift. Pick one. | newRun bless, X.bless | run starts with 3 blessings; ?scn=ed-bless | coach on a blessing |

## Content rules
| Rule | Proof |
|---|---|
| 168 cards, 4 heroes x 37, 18 neutral, tokens and curses | rules-test counts |
| 47 enemies with intents, 3 acts, elites and bosses | rules-test counts |
| 39 relics incl. 7 boss relics with drawbacks | rules-test counts, Crown/Glass tests |
| 14 potions, 3 slots, shop and reward drops | potion tests |
| 16 events, 8 blessings | ?scn=ed-event, ?scn=ed-bless |
| Ascension 1-10, one new rule each | Ascension test, sim.js |
